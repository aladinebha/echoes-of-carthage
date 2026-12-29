import { audio, world } from 'retro32';
import { Friend } from './friend';
import { GlassEcho } from './glass';
import { bearing, before, PI, smooth, type Tale, until, wait } from './kit';
import { Page } from './page';
import { Silt } from './silt';
import { type Line, Stage } from './stage';
import { Barrier, Cabinet, Mast, Waters } from './street';
import { type Shot, shotsOf, Wisp } from './wisp';

/** The piece of the avenue that the water has closed, and the corner of it where the building site is. */
const AREA = { west: 10.2, east: 33.6, north: 135, south: 170.6, siteX: 23.5, siteZ: 159.5 } as const;
/** The gate in the fence, and the shaft behind it. */
const GATE = { x: 28, z: 160.2 } as const;
const STEPS = ['', 'bar', 'three', 'echoes', 'wisps', 'last', 'after'] as const;

/** A and B: the avenue at night. The invitation, and the first blood. */
export default class Avenue extends Stage {
  private rania!: Friend;
  private silts: Silt[] = [];
  private echoes: GlassEcho[] = [];
  private wisps: Wisp[] = [];
  private shots: Shot[] = [];
  private street: { update(dt: number): void }[] = [];
  private waters!: Waters;
  private open = false;
  /** The page with the name comes first: nothing to save before it. */
  protected override saves = false;

  protected ready(): void {
    this.can = { launch: false, echo: false, climb: false };
    const every = <T>(name: string, make: (e: NonNullable<ReturnType<typeof world.find>>) => T): T[] => {
      const all: T[] = [];
      for (let i = 1; i < 12; i += 1) {
        const e = world.find(`${name} ${i}`);
        if (e) all.push(make(e));
      }
      return all;
    };
    this.shots = shotsOf(this);
    this.silts = every('Siltbound', (e) => new Silt(e, this));
    this.echoes = every('Glass Echo', (e) => new GlassEcho(e, this));
    this.wisps = every('Echo Wisp', (e) => new Wisp(e, this, this.shots));
    this.foes = [...this.silts, ...this.echoes, ...this.wisps];
    const barriers = every('Barrier', (e) => new Barrier(e, this));
    const mast = every('Floodlight', (e) => new Mast(e, this));
    const box = every('Cabinet', (e) => new Cabinet(e, this));
    this.things = [...barriers, ...mast, ...box, ...this.shots];
    this.street = [...barriers, ...mast, ...box, ...this.shots];
    this.waters = new Waters();
    this.street.push(this.waters);
    // They come up in the scene at the beginning.
    this.waters.much = this.check ? 1 : 0;
    const r = world.find('Rania');
    if (!r) throw new Error('Rania is not here');
    this.rania = new Friend(r);
    this.rania.look = this.hero;
    audio.ambience('air-street', { fade: 2, volume: 0.6 });
  }

  override inside(x: number, z: number, radius: number): readonly [number, number] {
    const { west, east, north, south, siteX, siteZ } = AREA;
    let [ax, az] = [Math.min(east - radius, Math.max(west + radius, x)), Math.min(south - radius, Math.max(north + radius, z))];
    if (this.open && ax > GATE.x - 1.2 && ax < GATE.x + 1.2 && az < 163.7) return [Math.min(GATE.x + 1.2 - radius, Math.max(GATE.x - 1.2 + radius, ax)), az];
    if (ax > siteX - radius && az > siteZ - radius) {
      // Out of the corner of the building site, the short way.
      if (ax - siteX < az - siteZ) ax = siteX - radius;
      else az = siteZ - radius;
    }
    return [ax, az];
  }

  /** What happens in the street while the scene at the beginning plays by itself. */
  onCinematicEvent(name: string): void {
    if (name === 'cracks') {
      this.fx.shake(0.12, 0.6);
      for (const [x, z] of [
        [12.6, 143.6],
        [17.9, 149.9],
        [23.4, 156.8],
      ] as const)
        this.fx.dust(x, 0.1, z, 14);
    }
    if (name !== 'rise' && name !== 'fall') return;
    for (const i of [1, 2]) {
      const drops = world.find(`Drops going up ${i}`)?.particles;
      if (drops) drops.playing = name === 'rise';
    }
  }

  protected override always(dt: number): void {
    for (const s of this.street) s.update(dt);
    this.rania.update(dt);
  }

  protected *tale(): Tale {
    const { hero, hud, rania } = this;
    const from = Math.max(0, STEPS.indexOf(this.check as (typeof STEPS)[number]));
    rania.put(30.2, 0, 162.9, bearing(-8, -8));
    if (from === 0) {
      hero.carry(false);
      if (!this.check && this.number('bot') === 0) yield* this.title();
      yield* this.scene('cin-ch01-01', () => {
        hero.put(20, 0.06, 154, bearing(-4, -8));
        rania.put(30.2, 0, 162.9, bearing(-8, -8));
        this.waters.much = 1;
      });
      yield* this.unarmed();
    } else {
      hero.put(20, 0.06, 154, bearing(-4, -8));
      this.eye.settle(hero.yaw);
      this.run(this.dawn(0.8));
      yield* wait(0.8);
    }
    audio.music('battle', { fade: 1.5, volume: 0.55 });
    if (from <= 1) yield* this.first();
    if (from <= 2) yield* this.three();
    if (from <= 3) yield* this.mirrors();
    if (from <= 4) yield* this.drops();
    if (from <= 5) yield* this.all();
    this.keep('after');
    hud.hint('', 0);
    yield* this.quiet();
  }

  /** The name of the game over the empty walk, before anything has happened. */
  private *title(): Tale {
    const [page, { eye, hud }] = [new Page(), this];
    hud.shown = false;
    this.hero.hold();
    world.look.fadeColor = 0x04060cff;
    for (let t = 0; ; t += 1 / 60) {
      eye.still = { x: -1.6, y: 1.5, z: 196, yaw: PI, pitch: -0.06, fov: 0.86 };
      world.look.fade = 1 - smooth(t / 1.6);
      page.heading('ECHOES OF CARTHAGE', 'Chapter I:  The Night That Never Ended', smooth((t - 0.6) / 1.2));
      if (t > 1.8) break;
      yield;
    }
    for (;;) {
      const at = yield* page.choose(['Begin', 'Choose a part'], 400);
      if (at === 0) break;
      page.heading('', '', 0);
      yield* page.parts(140);
      page.heading('ECHOES OF CARTHAGE', 'Chapter I:  The Night That Never Ended', 1);
    }
    page.fresh();
    this.keep('begin');
    for (let t = 0; t < 1; t += 1 / 50) {
      world.look.fade = smooth(t);
      page.heading('ECHOES OF CARTHAGE', 'Chapter I:  The Night That Never Ended', 1 - smooth(t));
      yield;
    }
    page.heading('', '', 0);
    eye.still = undefined;
  }

  /** The first of them, and nothing in his hands: he can only step aside, until he has something. */
  private *unarmed(): Tale {
    const { hero, hud, rania } = this;
    const [one] = this.silts;
    if (!one) return;
    one.wake(17.5, 148.5);
    this.chat(['Rania', "Don't let it touch you!"], ['Youssef', 'That was the plan!']);
    rania.act('look', 2);
    yield* wait(0.8);
    hud.hint('Dodge:  Shift  or  B,  and the way you want to go', 8);
    let stepped = 0;
    let was = '';
    yield* before(9, () => {
      if (hero.doing === 'dodge' && was !== 'dodge') stepped += 1;
      was = hero.doing;
      return stepped >= 2;
    });
    this.chat(['Rania', 'The fence! There is a loose bar!'], ['Youssef', 'A loose bar. Of course.']);
    hud.hint('Interact:  E,  Enter  or  LT,  where something can be done', 9);
    yield* this.reach({ x: 25.2, y: 0, z: 159.2, near: 1.5, prompt: 'Take the bar' });
    hero.hold('pick', 0.1);
    hero.safe = 2;
    yield* wait(0.45);
    const loose = world.find('Loose bar')?.mesh;
    if (loose) loose.visible = false;
    hero.carry(true);
    this.fx.sparks(25.2, 1, 159.6, 12);
    audio.play('clang', { at: hero.entity, volume: 0.7, pitch: 1.1 });
    yield* wait(0.35);
    hero.release();
    this.keep('bar');
  }

  private *first(): Tale {
    const { hud } = this;
    const [one] = this.silts;
    const loose = world.find('Loose bar')?.mesh;
    if (loose) loose.visible = false;
    if (one && one.doing === 'asleep') one.wake(17.5, 148.5);
    hud.hint('Strike:  left mouse button,  J  or  X.   Three in a row belong together', 9);
    yield* until(() => this.standing === 0);
    this.chat(['Youssef', "It's mud. I hit mud."], ['Rania', 'It hit back.']);
    yield* wait(1.4);
    hud.hint('Lock on:  Q,  middle mouse button  or  RB.   It keeps one of them in view', 8);
    yield* this.flood('ss', 2);
    this.keep('three');
    this.mend(25);
    yield* wait(1.2);
  }

  /** Many of them, and what stands in the street helps. */
  private *three(): Tale {
    const { hud } = this;
    this.run(this.flood('sssss', 3));
    yield* wait(1.2);
    hud.hint('Heavy blow:  right mouse button,  K  or  Y.   Hold it, and it gets heavier', 8);
    yield* wait(5);
    this.chat(['Rania', 'The barriers have wheels! Push one into them!'], ['Youssef', 'You could have said that earlier.']);
    yield* until(() => this.standing === 0);
    yield* wait(1);
    this.keep('echoes');
    this.mend(30);
  }

  /** The second kind: fast, and what is red cannot be stopped with a bar. */
  private *mirrors(): Tale {
    const { hud, echoes } = this;
    yield* this.knocks();
    echoes[0]?.wake(11.2, 146);
    this.eye.watch = { x: 11.2, y: 1.2, z: 146, much: 1 };
    yield* wait(1.1);
    this.eye.watch = undefined;
    this.chat(['Youssef', 'That one looks like me.'], ['Rania', 'It runs better.']);
    hud.hint('Red light:  no bar stops that.   Dodge to the side at the last moment', 9);
    yield* until(() => this.standing === 0);
    yield* wait(0.8);
    this.run(this.flood('gsgs', 3, 5, 8));
    yield* wait(2.5);
    hud.hint('Guard:  F  or  LB.   Hold it early.   Press it at the last moment, and a pale blow is turned aside', 8);
    yield* until(() => this.standing === 0);
    yield* wait(1);
    this.keep('wisps');
    this.mend(30);
  }

  /** The third: out of reach, until he comes to them, or sends back what they throw. */
  private *drops(): Tale {
    const { hud } = this;
    this.run(this.flood('wswsws', 4, 5, 8));
    yield* wait(1.4);
    this.chat(['Rania', "Above you! It's gathering something!"], ['Youssef', 'They throw things now?']);
    hud.hint('Meet a drop with the bar, and it flies back', 8);
    yield* before(9, () => this.standing === 0);
    if (this.standing > 0) {
      this.chat(['Rania', 'That box is live! Get them close to it!'], ['Youssef', 'Now you tell me.']);
      hud.hint('Strike the cabinet when they stand in the puddle', 7);
    }
    yield* until(() => this.standing === 0);
    yield* wait(1);
    this.keep('last');
    this.mend(35);
  }

  /** Everybody. */
  private *all(): Tale {
    const { hud } = this;
    yield* this.knocks();
    this.run(this.flood('ssgswsgws', 4, 4, 8));
    yield* wait(6);
    this.chat(['Rania', "The mast! It won't stand much longer!"], ['Youssef', 'Neither will I!']);
    hud.hint('Two blows bring the mast down.   Mind where it falls', 7);
    yield* until(() => this.standing === 0);
    world.pace(0.3, 0.7);
  }

  /** Three short, one long. */
  private *knocks(): Tale {
    for (const after of [0.32, 0.32, 0.55, 0.9]) {
      audio.play('drum', { volume: after > 0.8 ? 1 : 0.75, pitch: after > 0.8 ? 0.75 : 1 });
      this.fx.shake(after > 0.8 ? 0.08 : 0.04, after);
      yield* wait(after);
    }
  }

  /** Nobody is left. What lies in the mud, and then the way down. */
  private *quiet(): Tale {
    const { hero, rania } = this;
    audio.music(undefined, { fade: 3 });
    this.mend(100);
    yield* wait(1.6);
    this.left('Lost shoe', 1.3, ['Youssef', 'A shoe. Somebody walked home on one foot.']);
    this.left('Lost glasses', 1.3, ['Youssef', 'Glasses. Not even broken.']);
    this.left('Lost ticket', 1.3, ['Youssef', 'A tram ticket. Punched in October 2016.']);
    this.chat(['Youssef', 'Is that all?']);
    yield* wait(2.4);
    yield* this.knocks();
    this.chat(['Youssef', 'I take it back.']);
    yield* wait(0.8);
    yield* this.gate();
    yield* this.reach({ x: 28, y: 0, z: 161.6, near: 1.6, prompt: '' });
    rania.goes(29.7, 163.2);
    this.faces(28, 165);
    hero.hold('calm');
    yield* this.talk(['Youssef', 'Tell me you saw that.'], ['Rania', 'I saw that.'], ['Youssef', 'Good. I was hoping it was only me.']);
    rania.look = { x: 28, z: 165.5 };
    rania.act('bend', 3);
    yield* this.talk(['Rania', 'It comes from down there.'], ['Youssef', 'Then we go the other way.']);
    rania.look = hero;
    yield* this.talk(['Rania', "Youssef. It's Mum's signal."]);
    hero.release();
    yield* this.reach({ x: 28, y: 0, z: 163.4, near: 1.5, prompt: 'Climb down' });
    this.chat(['Youssef', 'Ten minutes.']);
    yield* wait(0.7);
    yield* this.leave('beneath');
  }

  /** Something that one of them has left in the mud. */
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

  /** She gets the gate open, and the plate slides off the shaft. */
  private *gate(): Tale {
    const [gate, lid, wall] = [world.find('Gate')?.transform3D, world.find('Lid')?.transform3D, world.find('Gate wall')];
    audio.play('creak', { at: { x: 28, y: 1, z: 160 }, volume: 0.9 });
    this.rania.goes(29.4, 161.4);
    const [turn, x] = [gate?.yaw ?? 0, lid?.x ?? 0];
    this.eye.watch = { x: 28, y: 1.2, z: 161, much: 1 };
    for (let t = 0; t < 1; t += 1 / 80) {
      if (gate) gate.yaw = turn + 1.9 * t * t * (3 - 2 * t);
      if (lid) lid.x = x - 2.1 * t;
      yield;
    }
    wall?.destroy();
    this.open = true;
    this.eye.watch = undefined;
    this.chat(['Rania', 'Youssef! Over here!']);
  }
}
