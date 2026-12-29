import { audio, type Entity, math, vars, world } from 'retro32';
import { CARDS } from './cards';
import { Crowd, Runner, Traffic } from './crowd';
import { view } from './eye';
import { Friend } from './friend';
import { GlassEcho } from './glass';
import { bearing, before, long, PI, smooth, type Tale, until, wait } from './kit';
import { Mouth } from './mouth';
import { Page } from './page';
import { Silt } from './silt';
import { type Line, Stage } from './stage';
import { Barrier, Cabinet, Mast, Waters } from './street';
import { VOICES } from './voices-avenue';
import { type Shot, shotsOf, Wisp } from './wisp';

/** The piece of Avenue de Paris with the stop Ibn Rachiq, and the piece in front of the theatre with the corner where the building site is. */
const STOP = { west: -146, east: -100, north: 84.2, south: 100 } as const;
const STEPS = { west: 10.2, east: 33.6, north: 135, south: 170.6, siteX: 23.5, siteZ: 159.5 } as const;
/** How high the platforms are. */
const HIGH = 0.28;
/** Where the metro does not get any further. */
const TRAM = { x: -93.65, z: 90.6, from: 70, door: -14.55, half: 1.21, long: 20.95 } as const;
const CHECKS = ['', 'begin', 'stop', 'bar', 'door', 'steps', 'last', 'after'] as const;
type Where = 'walk' | 'stop' | 'steps' | 'open';

/** A and B: the avenue at night. An evening walk, the knock under the rails, and the first blood. */
export default class Avenue extends Stage {
  protected override readonly voices = VOICES;
  private rania!: Friend;
  private mouths: Mouth[] = [];
  private shots: Shot[] = [];
  private street: { update(dt: number, from?: { x: number; z: number }, to?: { x: number; z: number }): void }[] = [];
  private runners: Runner[] = [];
  private crowd2!: Crowd;
  private traffic!: Traffic;
  private stopWater!: Waters;
  private stepWater!: Waters;
  private where: Where = 'walk';
  private tram: Entity | undefined;
  private metro: Entity | undefined;
  private metroX = -460;
  private metroRuns = false;
  private opened = 0;
  /** Seconds until the pump strikes again; none when it stands still. */
  private stroke = -1;
  protected override saves = false;

  protected ready(): void {
    this.can = { launch: false, echo: false, climb: false };
    const every = <T>(name: string, make: (e: Entity) => T): T[] => {
      const all: T[] = [];
      for (let i = 1; i < 12; i += 1) {
        const e = world.find(`${name} ${i}`);
        if (e) all.push(make(e));
      }
      return all;
    };
    this.shots = shotsOf(this);
    this.foes = [
      ...every('Siltbound', (e) => new Silt(e, this)),
      ...every('Glass Echo', (e) => new GlassEcho(e, this)),
      ...every('Echo Wisp', (e) => new Wisp(e, this, this.shots)),
    ];
    const pools = [
      [-128.5, 94.4],
      [-120, 90],
      [-137, 92.6],
      [15, 149.6],
      [21, 143],
      [27, 152],
    ] as const;
    this.mouths = every('Mouth', (e) => new Mouth(e, this, pools));
    const things = [
      ...every('Barrier', (e) => new Barrier(e, this)),
      ...every('Floodlight', (e) => new Mast(e, this)),
      ...every('Cabinet', (e) => new Cabinet(e, this)),
      ...this.shots,
      ...this.mouths,
    ];
    this.things = things;
    [this.stopWater, this.stepWater] = [new Waters('Metro water'), new Waters('Water wall')];
    [this.stopWater.much, this.stepWater.much] = [0, 0];
    this.street = [...things, this.stopWater, this.stepWater];
    [this.tram, this.metro] = [world.find('Tram'), world.find('Metro')];
    const r = world.find('Rania');
    if (!r) throw new Error('Rania is not here');
    this.rania = new Friend(r);
    this.rania.look = this.hero;
    [this.crowd2, this.traffic] = [new Crowd(this.hero), new Traffic(this.hero)];
    audio.ambience('air-street', { fade: 2, volume: 0.6 });
  }

  override inside(x: number, z: number, radius: number): readonly [number, number] {
    const [ax, az] = this.within(x, z, radius);
    // Nobody walks through the metro that passes: it pushes whoever stands on its rails to the side.
    const wide = TRAM.half + radius;
    if (this.metroRuns && Math.abs(ax - this.metroX) < TRAM.long + 2 && Math.abs(az - 93.9) < wide) return [ax, az < 93.9 ? 93.9 - wide : 93.9 + wide];
    return [ax, az];
  }

  private within(x: number, z: number, radius: number): readonly [number, number] {
    const keep = (v: number, a: number, b: number): number => Math.min(b - radius, Math.max(a + radius, v));
    if (this.where === 'stop') return [keep(x, STOP.west, STOP.east), keep(z, STOP.north, STOP.south)];
    if (this.where === 'steps') {
      let [ax, az] = [keep(x, STEPS.west, STEPS.east), keep(z, STEPS.north, STEPS.south)];
      if (ax > STEPS.siteX - radius && az > STEPS.siteZ - radius) {
        // Out of the corner of the building site, the short way.
        if (ax - STEPS.siteX < az - STEPS.siteZ) ax = STEPS.siteX - radius;
        else az = STEPS.siteZ - radius;
      }
      return [ax, az];
    }
    // The avenue from the clock to the theatre, and the piece of Avenue de Paris up to the stop.
    if (x < -29 + radius && (this.hero.x < -28 || (z > STOP.north && z < STOP.south))) return [keep(x, STOP.west, 40), keep(z, STOP.north, STOP.south)];
    return [keep(x, -29, 33.6), keep(z, -262, 212)];
  }

  protected override always(dt: number): void {
    const { place } = this.eye;
    for (const s of this.street) s.update(dt, place, this.hero);
    this.eye.street = this.hero.x < -44 ? [STOP.north + 1.4, STOP.south - 1.4] : undefined;
    for (const r of this.runners) r.update(dt);
    this.crowd2.update(dt);
    this.traffic.update(dt);
    this.rania.update(dt, this.eye);
    this.pumps(dt);
    // Where a lamp of Carthage burns, time does not go on: the rain stands in the air. When the last one is out, all of it comes down.
    const held = this.mouths.some((m) => m.holds);
    this.air.rain = held ? 'hangs' : 'falls';
    this.air.has(...(!held && this.hero.x > -22 ? ['fx-leaves'] : []));
    if (this.metroRuns) {
      this.metroX += 9 * dt;
      const t = this.metro?.transform3D;
      if (t) t.x = this.metroX;
      if (this.metroX > 120) this.metroRuns = false;
    }
  }

  private puts(e: Entity | undefined, x: number): void {
    const t = e?.transform3D;
    if (t) t.x = x;
    if (e !== this.tram) return;
    for (const [name, off] of [
      ['Tram wall', 0],
      ['Tram light', TRAM.door],
    ] as const) {
      const w = world.find(name)?.transform3D;
      if (w) w.x = x + off;
    }
  }

  /** The two leaves of the door, from shut (0) to open (1). */
  private leaves2(much: number): void {
    for (const [name, way] of [
      ['a', 1],
      ['b', -1],
    ] as const) {
      const t = world.find(`Tram leaf ${name}`)?.transform3D;
      if (t) [t.x, t.z] = [-8.05 + way * 0.37 * much, much > 0.02 ? 0.035 : 0];
    }
    const l = world.find('Tram light')?.light;
    if (l) l.intensity = much * 0.9;
  }

  protected *tale(): Tale {
    const { hero, rania } = this;
    const from = Math.max(0, CHECKS.indexOf(this.check as (typeof CHECKS)[number]));
    if (from > 4) this.leaves2(1);
    if (from <= 1) {
      hero.carry(false);
      this.puts(this.tram, TRAM.from);
      yield* this.evening(from === 0 && this.number('bot') === 0);
      yield* this.rails();
    } else {
      this.crowd2.empty();
      this.traffic.empty();
      this.puts(this.tram, TRAM.x);
      this.lampsOut();
      for (let i = 1; i < 5; i += 1) world.find(`Waiting ${i}`)?.teleport(0, -40, 0);
    }
    if (from <= 4) {
      if (from > 1) {
        this.where = 'stop';
        // On the platform before the metro has stopped there, and on its open side when the door is what matters.
        if (from === 4) hero.put(-117.5, 0.05, 93.6, bearing(9, -1));
        else hero.put(-109, HIGH + 0.04, 87, bearing(-10, 4));
        rania.put(-107.4, HIGH, 86.2, bearing(-10, 4));
        this.stopWater.much = 1;
        if (from === 2) this.mouths[0]?.opens('sss', 1);
        hero.carry(from > 2);
        this.eye.settle(hero.yaw);
        this.run(this.dawn(0.8));
        yield* wait(0.8);
      }
      if (from <= 2) yield* this.unarmed();
      this.take();
      audio.music('battle', { fade: 1.5, volume: 0.55 });
      if (from <= 3) yield* this.light();
      if (from <= 4) yield* this.doors();
      yield* this.leaves();
    } else {
      this.take();
      hero.put(13, 0.06, 137, PI);
      rania.put(14.4, 0, 136.2, PI);
      hero.carry(true);
      this.eye.settle(hero.yaw);
      this.run(this.dawn(0.8));
    }
    if (from <= 6) yield* this.steps(from === 6);
    this.keep('after');
    yield* this.quiet();
  }

  private take(): void {
    const m = world.find('Points iron')?.mesh;
    if (m) m.visible = false;
  }

  // ---- the walk ----

  private *evening(title: boolean): Tale {
    const { hero, rania, eye, hud } = this;
    hero.put(-0.95, 0.06, -240, 0);
    rania.put(0.95, 0, -240.3, 0);
    rania.look = { x: 2, z: -340 };
    hero.hold('calm');
    const first = [[0.5, 1.5, -231.5], [0.6, 4.6, -300], 0.86] as const;
    eye.still = view(first[0], first[1], first[2]);
    if (title) yield* this.title();
    else this.run(this.dawn(1));
    hud.shown = false;
    this.run(
      this.talk(
        ['Youssef', 'You said ten minutes.'],
        ['Rania', 'And?'],
        ['Youssef', "It's been forty."],
        ['Rania', "You're getting good at counting."],
        ['Youssef', "I'm getting good at regretting things."],
      ),
    );
    yield* this.film([
      { from: first[0], to: first[1], fov: first[2], seconds: 2.6, ends: [[0.4, 1.55, -234.4], [0.2, 2.6, -262], 0.8] },
      { from: [-3.2, 1.55, -243.4], to: [0.1, 1.35, -240.1], fov: 0.72, seconds: 3.4, ends: [[-2.6, 1.5, -243.6], [0.2, 1.4, -240.1], 0.66] },
    ]);
    hero.yaw = PI;
    eye.settle(PI, 0.1);
    this.keep('begin');
    rania.look = hero;
    rania.walksWith(hero);
    hud.task('Walk with Rania to the metro', 8);
    hud.hint('Walk:  W A S D,  the arrows,  or the left stick.   Look:  the mouse or the right stick', 8);
    for (const c of CARDS.slice(0, 4)) this.card(c);
    this.run(this.walks());
    yield* this.reach({ x: 0, y: 0, z: 88, near: 5, prompt: '', passed: () => hero.z > 82 });
    // Whoever walks on, because the theatre can be seen already, is called back.
    this.run(this.calls());
    this.metroRuns = true;
    this.metroX = -150;
    yield* this.reach({ x: -34, y: 0, z: 95, near: 5, prompt: '', passed: () => hero.x < -30 });
    yield* this.reach({ x: -108.6, y: HIGH, z: 86.9, near: 1.6, prompt: '', passed: () => hero.x < -103 });
  }

  /** He has walked past the metro. She says so, again and again, but not all the time. */
  private *calls(): Tale {
    const { hero, hud } = this;
    const lines: readonly Line[] = [
      ['Rania', "Youssef! Your metro's back there!"],
      ['Rania', "Not that way. The stop's down the side street."],
    ];
    for (let i = 0; this.where === 'walk' && this.check === 'begin'; i += 1) {
      if (hero.x > -30 && hero.z > 112 && !hud.talking && this.goal) {
        this.chat(lines[i % 2] as Line);
        hud.task('Go back to the metro stop, in the side street', 8);
        yield* wait(9);
      }
      yield;
    }
  }

  /** What they talk about on the way. Each talk belongs to a place. */
  private *walks(): Tale {
    const { hero } = this;
    const at: readonly (readonly [number, readonly Line[]])[] = [
      [
        -212,
        [
          ['Rania', 'Dad walked this way every evening. Clock tower to cathedral.'],
          ['Youssef', 'I know. I could never keep up with him.'],
          ['Rania', 'Ten years ago tonight.'],
        ],
      ],
      [
        -128,
        [
          ['Youssef', 'Three days of rain. Where does all that water go?'],
          ['Rania', "Into the cellars. They've been pumping out the theatre since this morning."],
        ],
      ],
      [
        -52,
        [
          ['Rania', 'You live here, and you never look up.'],
          ['Youssef', 'I look. Mostly for my metro.'],
        ],
      ],
      [
        28,
        [
          ['Rania', 'You know the lake used to reach all the way here?'],
          ['Youssef', 'And now?'],
          ['Rania', "Now it's a metro stop."],
        ],
      ],
    ];
    for (const [z, lines] of at) {
      yield* until(() => hero.z > z);
      yield* until(() => !this.hud.talking);
      this.chat(...lines);
    }
  }

  /** The name of the game over the clock tower, before anything has happened. */
  private *title(): Tale {
    const [page, { eye, hud }] = [new Page(), this];
    hud.shown = false;
    world.look.fadeColor = 0x04060cff;
    const lines = [
      'In the spring of 146 BC, Carthage burned for seventeen days.',
      'Those who could not flee hid under the ground.',
      'Nobody came back to open the door.',
      'Tunis, tonight.',
    ];
    const drift = (t: number): void => {
      eye.still = view([0.5 + math.sin(t * 0.1) * 0.25, 1.5, -231.5], [0.6, 4.6, -300], 0.86);
    };
    let all = 0;
    for (let t = 0; ; t += 1 / 60) {
      drift(t);
      world.look.fade = 1 - smooth(t / 1.6);
      page.heading('ECHOES OF CARTHAGE', 'Chapter I:  The Night That Never Ended', smooth((t - 0.6) / 1.2));
      if (t > 1.8) break;
      yield;
    }
    let first = 0;
    for (;;) {
      const at = yield* page.choose(['Begin', Page.speech(), 'Choose a part'], 400, first);
      if (at === 0) break;
      first = at;
      if (at === 1) {
        Page.speaks();
        const [en, , tn] = this.voices['Rania: And?'] ?? ['', 0, '', 0];
        const v = vars.get('speech') === 'en' ? en : tn;
        if (v) audio.play(v);
        continue;
      }
      page.heading('', '', 0);
      yield* page.parts(140);
      page.heading('ECHOES OF CARTHAGE', 'Chapter I:  The Night That Never Ended', 1);
    }
    page.fresh();
    for (let t = 0; t < 1; t += 1 / 50) {
      world.look.fade = smooth(t);
      page.heading('ECHOES OF CARTHAGE', 'Chapter I:  The Night That Never Ended', 1 - smooth(t));
      yield;
    }
    page.heading('', '', 0);
    // What happened once, white on black. Any button goes on.
    for (const words of lines) {
      for (let t = 0; t < 3.6; t += 1 / 60) {
        // The sheet lies behind the words, and the fade of the picture would lie on them.
        page.night(1);
        world.look.fade = 0;
        page.heading('', words, smooth(t / 0.6) * (1 - smooth((t - 3) / 0.6)));
        all += 1 / 60;
        yield;
        if (t > 0.4 && (this.pad.want('use', 1) || this.pad.want('light', 1) || this.pad.want('jump', 1))) break;
      }
    }
    page.heading('', '', 0);
    page.night(0);
    world.look.fade = 1;
    drift(all * 0);
    this.run(this.dawn(1.4));
  }

  // ---- the stop ----

  private lampsOut(): void {
    for (let i = 1; i < 200; i += 1) {
      const e = world.find(`Light ${i}`);
      const t = e?.transform3D;
      if (e?.light && t && t.x < -34) e.light.intensity = 0.25;
    }
  }

  /** A knock from below, the lamps, the metro, and what comes up between the rails. */
  private *rails(): Tale {
    const { hero, rania, fx } = this;
    this.offers = [];
    rania.goes(-107, 86.6);
    hero.hold('calm');
    this.faces(-108.6, 95);
    yield* this.talk(['Youssef', "That's my metro. Goodnight, Rania."], ['Rania', 'Wait. Listen.']);
    yield* this.knocks();
    yield* wait(0.5);
    yield* this.talk(
      ['Youssef', 'Dad knocked like that. When he forgot his keys.'],
      ['Rania', 'Every single evening.'],
      ['Youssef', "Rania. Dad's been dead for ten years."],
      ['Rania', "I know. So who's knocking?"],
    );
    const lamps: { e: Entity; x: number; was: number }[] = [];
    for (let i = 1; i < 200; i += 1) {
      const e = world.find(`Light ${i}`);
      const t = e?.transform3D;
      if (e?.light && t && t.x < -34) lamps.push({ e, x: t.x, was: e.light.intensity });
    }
    const mouth = this.mouths[0];
    hero.put(-108.6, HIGH + 0.04, 86.9, hero.yaw);
    const once = (t: number, was: number, at: number, what: () => void): void => {
      if (was < at && t >= at) what();
    };
    this.puts(this.tram, TRAM.from);
    yield* this.film(
      [
        { from: [-103.5, 1.5, 95.6], to: [-60, 3.2, 90], fov: 0.8, seconds: 3.4, ends: [[-104.5, 1.4, 95.2], [-60, 2.6, 91], 0.72] },
        { from: [-121.5, 0.55, 93.6], to: [-100, 1.6, 90.6], fov: 0.95, seconds: 2.6, ends: [[-122, 0.5, 93.9], [-104, 1.5, 90.8], 0.85] },
        { from: [-116.4, 0.7, 94.6], to: [-124, 0.6, 92.2], fov: 0.8, seconds: 4.2, ends: [[-117.4, 1, 94.4], [-124, 1.25, 92.2], 0.62] },
        { from: [-112.6, 1.6, 89.6], to: [-108.6, 1.5, 86.9], fov: 0.72, seconds: 2.4, ends: [[-112.2, 1.6, 89.4], [-108.6, 1.55, 86.9], 0.66] },
      ],
      (shot, t, was) => {
        if (shot === 0) {
          for (const l of lamps) if (l.e.light) l.e.light.intensity = t * 34 > l.x + 140 ? 0.25 : l.was;
          this.puts(this.tram, math.lerp(TRAM.from, 0, t / 3.4));
          once(t, was, 0.5, () => {
            audio.play('spark', { volume: 0.7 });
            fx.arc(-84, 5.4, 90.6, 1.8);
          });
          once(t, was, 1.6, () => audio.play('sparks', { volume: 0.6 }));
        } else if (shot === 1) {
          this.lampsOut();
          this.puts(this.tram, math.lerp(-4, TRAM.x, 1 - (1 - t / 2.6) * (1 - t / 2.6)));
          once(t, was, 0.3, () => audio.play('scrape', { volume: 1 }));
          for (const at of [0.5, 1.15, 1.7]) once(t, was, at, () => fx.arc(-112.4 + at, 0.2, 91.8, 0.8));
          if (t < 2.2) fx.sparks(-112.5, 0.15, 89.9, 2);
        } else {
          this.puts(this.tram, TRAM.x);
          if (shot === 2) {
            once(t, was, 0.4, () => mouth?.opens('sss', 1));
            once(t, was, 0.05, () => audio.play('drum', { volume: 1, pitch: 0.75 }));
          } else once(t, was, 0.4, () => this.chat(['Youssef', 'No. No, no. Absolutely not.']));
        }
      },
    );
    this.lampsOut();
    this.puts(this.tram, TRAM.x);
    if (mouth?.doing === 'shut') mouth.opens('sss', 1);
    this.crowd2.flee(-122, 92);
    this.traffic.closed = true;
    this.waiters();
    this.where = 'stop';
    this.run(this.rises(this.stopWater));
    rania.look = hero;
    this.keep('stop');
  }

  /** Whoever stood at the stop runs, straight through the water. It lets them. */
  private waiters(): void {
    for (let i = 1; i < 5; i += 1) {
      const e = world.find(`Waiting ${i}`);
      const t = e?.transform3D;
      if (e && t)
        this.runners.push(
          new Runner(e, [
            [t.x, t.z],
            [-104, t.z < 92 ? 86 : 97.4],
            [-60, t.z < 92 ? 88 : 97],
          ]),
        );
    }
  }

  private *rises(w: Waters): Tale {
    audio.play('splash', { volume: 0.9 });
    for (let t = 0; t < 1.4; t += 1 / 60) {
      w.much = smooth(t / 1.4);
      yield;
    }
    w.much = 1;
  }

  private *falls2(w: Waters): Tale {
    for (let t = 0; t < 1.6; t += 1 / 60) {
      w.much = 1 - smooth(t / 1.6);
      yield;
    }
    w.much = 0;
  }

  /** The first of them, and nothing in his hands: he can only step aside, until he has something. */
  private *unarmed(): Tale {
    const { hero, hud, rania } = this;
    yield* until(() => this.fighting);
    yield* wait(0.6);
    this.chat(['Youssef', 'They walked right past you!'], ['Rania', "It's you they want!"], ['Youssef', "I'm flattered!"]);
    rania.goes(-105.4, 86);
    hud.hint('Dodge:  Shift  or  B,  and the way you want to go', 8);
    let stepped = 0;
    let was = '';
    yield* before(9, () => {
      if (hero.doing === 'dodge' && was !== 'dodge') stepped += 1;
      was = hero.doing;
      return stepped >= 2;
    });
    this.chat(['Rania', 'There! An iron bar, on the other platform!']);
    hud.hint('Interact:  E,  Enter  or  LT,  where something can be done', 9);
    yield* this.reach({ x: -113.2, y: HIGH, z: 96.8, near: 1.6, prompt: 'Take the iron bar' });
    hero.hold('pick', 0.1);
    hero.safe = 2;
    yield* wait(0.45);
    this.take();
    hero.carry(true);
    this.fx.sparks(-113.2, 1, 96.2, 12);
    audio.play('clang', { at: hero.entity, volume: 0.7, pitch: 1.1 });
    yield* wait(0.35);
    hero.release();
    this.chat(['Youssef', "What's this thing for?"], ['Rania', 'Switching the tracks.'], ['Youssef', 'Not tonight.']);
    this.keep('bar');
  }

  /** They come where a light burns. So the light has to go out. */
  private *light(): Tale {
    const { hud } = this;
    const mouth = this.mouths[0];
    if (!mouth) return;
    if (mouth.doing === 'shut') mouth.opens('sss', 1);
    hud.hint('Strike:  left mouse button,  J  or  X.   Three in a row belong together', 9);
    yield* before(16, () => this.standing === 0 && mouth.left < 2);
    this.chat(['Rania', 'That lamp! They keep coming as long as it burns!'], ['Youssef', "Then I'll put it out."]);
    hud.task('Put out the lamp', 10);
    this.goal = { x: mouth.x, y: 0, z: mouth.z, near: 1, prompt: '', strike: true };
    yield* until(() => mouth.over);
    this.goal = undefined;
    yield* until(() => this.standing === 0);
    yield* wait(0.6);
    yield* this.talk(
      ['Rania', "The rain. It's falling again."],
      ['Youssef', 'It never stopped.'],
      ['Rania', 'It did. It was standing still.'],
      ['Rania', "That lamp is Punic. It's over two thousand years old."],
      ['Youssef', 'So?'],
      ['Rania', 'So why is it still warm?'],
    );
    this.keep('door');
    this.mend(25);
  }

  /** People are shut in the metro. Then two more holes, and the second kind. */
  private *doors(): Tale {
    const { hero, hud } = this;
    this.chat(['A passenger', 'The door! Please, open the door!']);
    hud.task('Pry the metro door open', 10);
    yield* this.reach({ x: -108.2, y: 0, z: 92.6, near: 1.5, prompt: 'Pry the door open' });
    this.faces(-108.2, 90);
    hero.hold('pick', 0.1);
    // It gives way by a hand first, and then all at once.
    for (const [to, seconds, pitch] of [
      [0.12, 0.3, 1],
      [0.24, 0.35, 0.9],
      [1, 0.45, 0.75],
    ] as const) {
      const from = this.opened;
      audio.play('creak', { at: hero.entity, volume: 0.9, pitch });
      this.fx.sparks(-108.2, 1.2 + this.opened, 91.9, 12);
      for (let t = 0; t < seconds; t += 1 / 60) {
        this.opened = math.lerp(from, to, smooth(t / seconds));
        this.leaves2(this.opened);
        yield;
      }
      if (to < 1) yield* wait(0.25);
    }
    this.leaves2(1);
    this.fx.arc(-108.2, 2.5, 91.95);
    audio.play('clang', { at: hero.entity, volume: 0.6, pitch: 0.8 });
    hero.release();
    for (let i = 1; i < 4; i += 1) {
      const e = world.find(`Passenger ${i}`);
      if (!e) continue;
      this.runners.push(
        new Runner(e, [
          [-108.2, 91.8],
          [-106.5, 94 + i * 0.6],
          [-99, 95 + i * 0.5],
          [-55, 96],
        ]),
      );
      if (i === 2) this.chat(['A passenger', "Your sister! She's still out there!"], ['Youssef', "I know. She won't leave."]);
      yield* wait(0.8);
    }
    yield* this.knocks();
    const [, b, c] = this.mouths;
    hud.task('Put out the lamps', 8);
    b?.opens('sssgs', 3, 2);
    yield* wait(1.5);
    hud.hint('Lock on:  Q,  middle mouse button  or  RB.   It keeps one of them in view', 8);
    yield* before(20, () => (b?.left ?? 0) < 2 && this.standing < 2);
    c?.opens('gsgsg', 3, 2);
    this.eye.watch = { x: c?.x ?? 0, y: 1.2, z: c?.z ?? 0, much: 1 };
    yield* wait(1.2);
    this.eye.watch = undefined;
    this.chat(['Youssef', 'That one looks like me.'], ['Rania', "It's faster than you."]);
    hud.hint('Red light:  no bar stops that.   Dodge to the side at the last moment', 9);
    yield* this.out([b, c]);
    yield* wait(1);
    this.mend(40);
  }

  /** Until these lamps are out and nobody is left. The light of the goal stands on the nearest one that still burns. */
  private *out(mouths: readonly (Mouth | undefined)[]): Tale {
    for (;;) {
      const left = mouths.filter((m): m is Mouth => m !== undefined && !m.over);
      if (left.length === 0 && this.standing === 0) break;
      const { hero } = this;
      const far = (m: Mouth): number => long(m.x - hero.x, m.z - hero.z);
      const near = left.filter((m) => m.ready).sort((p, q) => far(p) - far(q))[0];
      this.goal = near ? { x: near.x, y: 0, z: near.z, near: 1, prompt: '', strike: true } : undefined;
      yield;
    }
    this.goal = undefined;
  }

  /** It comes where he is. So they go where nobody is. */
  private *leaves(): Tale {
    const { hero, rania, hud } = this;
    audio.music(undefined, { fade: 3 });
    yield* this.talk(
      ['Youssef', 'They follow me. Wherever I go.'],
      ['Rania', 'Yes.'],
      ['Youssef', 'There are people everywhere here.'],
      ['Rania', "Then we go where there's nobody."],
    );
    this.run(this.falls2(this.stopWater));
    this.where = 'open';
    this.crowd2.empty();
    this.traffic.empty();
    yield* this.knocks(0.55);
    rania.follows(hero);
    this.chat(['Rania', 'The pump at the theatre. Three short, one long.'], ['Youssef', 'Somebody should switch that off.']);
    hud.task('Go to the theatre', 10);
    yield* this.reach({ x: -60, y: 0, z: 97, near: 6, prompt: '', passed: () => hero.x > -64 });
    yield* this.reach({ x: -16, y: 0, z: 98.4, near: 6, prompt: '', passed: () => hero.x > -24 });
    // The place where they fight, from whatever side he comes into it.
    const into = (): boolean => hero.x > STEPS.west + 0.6 && hero.z > STEPS.north + 0.6 && hero.z < STEPS.south;
    yield* this.reach({ x: 14, y: 0, z: 139, near: 2.5, prompt: '', passed: into });
  }

  // ---- the theatre ----

  /** The pump beats three times short, once long. With the long one, whoever is in the holes is pushed out. */
  private pumps(dt: number): void {
    if (this.stroke < 0) return;
    this.stroke += dt;
    const beat = [0, 0.34, 0.68, 1.3] as const;
    for (const [i, at] of beat.entries()) {
      if (!(this.stroke >= at && this.stroke - dt < at)) continue;
      const long = i === 3;
      audio.play('drum', { at: { x: 31.6, y: 1, z: 163.8 }, volume: long ? 1 : 0.7, pitch: long ? 0.75 : 1, far: 60 });
      if (!long) continue;
      this.fx.shake(0.06, 0.4);
      this.fx.water(31.6, 0.6, 163.8, 10);
      for (const m of this.mouths.slice(3)) if (m.lets()) break;
    }
    if (this.stroke > (this.standing < 2 ? 2.6 : 4.4)) this.stroke = 0;
  }

  private *steps(late: boolean): Tale {
    const { hero, rania, hud } = this;
    const [a, b, c] = this.mouths.slice(3);
    hud.task('Keep them away from Rania, and put out their lamps', 9);
    this.keep(late ? 'last' : 'steps');
    this.where = 'steps';
    hero.x = Math.max(hero.x, STEPS.west + 0.5);
    this.run(this.rises(this.stepWater));
    rania.goes(27.9, 158.8, true);
    this.gates();
    audio.music('battle', { fade: 1.5, volume: 0.6 });
    for (const m of [a, b, c]) if (m) m.paced = true;
    if (!late) {
      a?.opens('ssgsss', 3, 2);
      this.starlings();
      this.stroke = 0;
      this.chat(['Rania', "The pump is waking them! I'll switch it off!"], ['Youssef', 'Take your time!']);
      hud.hint('Heavy blow:  right mouse button,  K  or  Y.   Hold it, and it gets heavier', 8);
      yield* wait(5);
      rania.goes(30.2, 164.9);
      yield* before(26, () => (a?.over ?? true) && this.standing < 2);
      b?.opens('wsgwsg', 3, 2);
      this.chat(['Rania', "It's stuck! Keep them away from me!"], ['Youssef', "I'm the one they're after!"]);
      hud.hint('Guard:  F  or  LB.   Hold it early.   Press it at the last moment, and a pale blow is turned aside', 8);
      yield* before(30, () => (b?.over ?? true) && this.standing < 2);
      this.chat(['Rania', 'Those barriers have wheels! Push one into them!'], ['Youssef', "You could've told me that sooner!"]);
      yield* this.out([a, b]);
      this.keep('last');
      this.mend(35);
      yield* wait(1);
    } else {
      for (const m of [a, b]) m?.lies();
      this.stroke = 0;
    }
    c?.opens('sgwssgsgs', 4, 3);
    yield* wait(3);
    this.chat(['Rania', "The mast! It's about to fall!"], ['Youssef', 'So am I!']);
    hud.hint('Two blows bring the mast down.   Mind where it falls', 7);
    yield* before(120, () => c?.over ?? true);
    // She gets it off: what is still down there stays there, and what is up here has nothing left that drives it.
    this.goal = undefined;
    this.stroke = -1;
    this.chat(['Rania', 'Got it!']);
    audio.play('sink', { volume: 1, pitch: 0.5 });
    c?.breaks();
    for (const f of this.foes) if (f.solid) f.life = Math.min(f.life, 1);
    yield* until(() => this.standing === 0);
    world.pace(0.3, 0.7);
  }

  /** Every evening the starlings come to sleep in the trees of the avenue. The street breaks open below them. */
  private starlings(): void {
    for (const z of [112, 150, 188]) world.effect('fx-birds', { x: 6, y: 0, z });
    audio.play('flock', { volume: 0.9 });
  }

  /** Three short, one long. */
  private *knocks(loud = 1): Tale {
    for (const after of [0.32, 0.32, 0.55, 0.9]) {
      audio.play('drum', { volume: (after > 0.8 ? 1 : 0.75) * loud, pitch: after > 0.8 ? 0.75 : 1 });
      audio.play('knock', { volume: 0.8 * loud, pitch: after > 0.8 ? 0.8 : 1 });
      this.fx.shake((after > 0.8 ? 0.08 : 0.04) * loud, after);
      yield* wait(after);
    }
  }

  /** Nobody is left, the pump stands still, and it knocks all the same. */
  private *quiet(): Tale {
    const { hero, rania, hud } = this;
    this.where = 'steps';
    this.gates();
    for (const m of this.mouths) m.lies();
    audio.music(undefined, { fade: 3 });
    this.mend(100);
    rania.goes(24.6, 157.8);
    this.run(this.falls2(this.stepWater));
    yield* wait(1.6);
    this.left(
      'Lost bead',
      1.4,
      ['Youssef', 'A bead. With a face on it.'],
      ['Rania', 'Glass, from Carthage. People wore them for luck.'],
      ['Youssef', "Didn't work."],
    );
    this.left('Lost key', 1.4, ['Youssef', 'A key.'], ['Rania', "They locked their doors. They thought they'd come back."]);
    const theatre = CARDS.find((c) => c.id === 'theatre');
    if (theatre) this.card(theatre);
    this.chat(['Youssef', "It's off. So it's over."]);
    yield* wait(3.2);
    yield* this.knocks(0.7);
    yield* this.talk(
      ['Youssef', 'I take that back.'],
      ['Rania', "That wasn't the pump."],
      ['Youssef', "Where's it coming from?"],
      ['Rania', 'Further up. By the old gate.'],
    );
    this.where = 'open';
    rania.follows(hero);
    this.chat(['Youssef', 'Ten minutes?'], ['Rania', 'Ten minutes.']);
    hud.task('Go west, to the cathedral and the old gate', 10);
    yield* this.reach({ x: 0, y: 0, z: 200, near: 6, prompt: '', passed: () => hero.z > 193 });
    yield* this.leave(String(vars.get('test')) === 'old' ? 'beneath' : 'gate');
  }

  /** Something that lies in the mud. */
  private left(name: string, near: number, ...lines: Line[]): void {
    const [t, m] = [world.find(name)?.transform3D, world.find(name)?.mesh];
    if (!t || !m) return;
    m.visible = true;
    this.fx.star(t.x, 0.3, t.z, 0.8, 0xcfefffff);
    const { hero } = this;
    const look = this.talk.bind(this);
    this.offers.push({
      ...{ x: t.x, y: 0, z: t.z, near, prompt: 'Look', found: true },
      *does(): Tale {
        hero.hold('kneel', 0.2);
        yield* look(...lines);
      },
    });
  }

  /** The gate of the site stands open for her. */
  private gates(): void {
    const g = world.find('Gate')?.transform3D;
    if (g) g.yaw = 1.9;
  }
}
