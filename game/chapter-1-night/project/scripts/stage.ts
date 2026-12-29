import { audio, Behavior, cinematics, type Entity, input, math, type PlayingSound, physics, rng, saves, vars, world } from 'retro32';
import { Air } from './air';
import { apart, type Body } from './body';
import { type Card, owned, shows } from './cards';
import { Eye, view } from './eye';
import type { Field, Thing } from './field';
import { clearPlace, floorAt } from './floor';
import type { Foe } from './foe';
import { Effects } from './fx';
import { Ghost, Hero } from './hero';
import { Hud } from './hud';
import { bearing, long, smooth, type Tale, wait } from './kit';
import { notebook } from './notebook';
import { Pad, pressed } from './pad';
import { Page } from './page';
import { Pieces } from './pieces';
import { Bot } from './pilot';
import { Style } from './style';

/** Somebody says something: who, in which colour, what, and for how many seconds. */
export type Line = readonly [who: Who, words: string, seconds?: number];
export type Who = '' | 'Youssef' | 'Rania' | 'A passenger' | 'The Herald' | 'The Keeper' | 'Voices' | 'The radio' | 'The older Youssef';
const VOICE: Readonly<Record<Who, number>> = {
  '': 0xf2efe8,
  'A passenger': 0xd8d0c0,
  Youssef: 0x9fcbff,
  Rania: 0xffc68a,
  'The Herald': 0xff7a66,
  'The Keeper': 0xa8f0dc,
  Voices: 0x9fe8ff,
  'The radio': 0xb8b8b0,
  'The older Youssef': 0xc9b8ff,
};

/** The recording of a line and its seconds: in English, and in Tunisian. */
export type Spoken = readonly [en: string, seconds: number, tn: string, seconds: number];

/** A place where something is to be done: the light there shows the player, and the test player, where to go. */
export interface Goal {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly near: number;
  /** What can be done there. Empty: it is enough to come. */
  readonly prompt: string;
  /** Something stands there that has to be struck. */
  readonly strike?: boolean;
  /** Whoever comes along beside it has been there as well. */
  readonly passed?: () => boolean;
}

/** Something that can be done at a place by whoever wants to: it is offered as long as nobody has done it. */
export interface Offer extends Goal {
  /** What happens then. He stands still for it. */
  does(): Tale;
  /** Counts for the page at the end: something that not everybody finds. */
  readonly found?: boolean;
  /** Stays there afterwards, and can be done again. */
  readonly again?: boolean;
}

/** A view of a piece of film: from where, at what, for how long; `ends` is where it has gone at its end. */
export interface Shot3 {
  readonly from: readonly [number, number, number];
  readonly to: readonly [number, number, number];
  readonly fov?: number;
  readonly seconds: number;
  readonly ends?: readonly [readonly [number, number, number], readonly [number, number, number], number];
}

/** How far away somebody can be and still be locked on. */
const SIGHT = 16;

/**
 * A place of the chapter with everything that lives in it. One script drives it all, in the same order in every step: what the player wants, the hero,
 * who fights against him, the camera, what lies over the picture. What happens there is told in `tale`, from top to bottom.
 */
export abstract class Stage extends Behavior implements Field {
  hero!: Hero;
  ghost!: Ghost;
  pad!: Pad;
  eye!: Eye;
  fx!: Effects;
  /** Rain, leaves, dust: what is in the air here. */
  readonly air = new Air();
  private ground = 0;
  pieces!: Pieces;
  style!: Style;
  hud!: Hud;
  foes: Foe[] = [];
  things: Thing[] = [];
  locked: Foe | undefined;
  mercy = 1;
  can = { launch: true, echo: true, climb: true };
  /** Seconds that have been played here. */
  clock = 0;
  private tales: Tale[] = [];
  private strikers: Foe[] = [];
  private lastStrike = -9;
  /** How many may strike at the same time. */
  crowd = 2;
  private slow = 0;
  goal: Goal | undefined;
  /** Something here is held, not pressed: 0 when it is safe to hold it, 1 when it is time to let go. */
  holding: number | undefined;
  offers: Offer[] = [];
  /** Where he has just pressed the button. */
  private chosen: Goal | undefined;
  /** Something is being done at a place, and nothing else can be begun. */
  private doing = false;
  private bot: Bot | undefined;
  private beam: Entity | undefined;
  private beamRing: Entity | undefined;
  private dying = 0;
  /** Counts for the end of the chapter: how often he was struck, and what has been written down already. */
  private struck = 0;
  private counted = { clock: 0, sum: 0, struck: 0 };
  /** Whoever comes here for the first time can go on here another day. */
  protected saves = true;

  readonly turns = {
    ask: (foe: Foe): boolean => {
      const { hero } = this;
      if (!hero.up || hero.doing === 'held') return false;
      const most = hero.doing === 'hurt' ? 1 : this.crowd;
      if (this.strikers.length >= most || this.clock - this.lastStrike < 0.55) return false;
      // Whoever cannot be seen waits longer than the others.
      if (this.eye.side(foe.x, foe.z) !== 0 && this.clock - this.lastStrike < 1.5) return false;
      this.strikers.push(foe);
      this.lastStrike = this.clock;
      return true;
    },
    give: (foe: Foe): void => {
      this.strikers = this.strikers.filter((f) => f !== foe);
    },
  };

  /** Sets the place up. */
  protected abstract ready(): void;
  /** What happens here. */
  protected abstract tale(): Tale;

  onStart(): void {
    const at = world.find('Youssef');
    if (!at) throw new Error('nobody here is called Youssef');
    this.pad = new Pad();
    this.fx = new Effects();
    this.pieces = new Pieces();
    this.style = new Style();
    this.hud = new Hud(this);
    this.hero = new Hero(at, this);
    this.ghost = new Ghost(world.find('Echo of Youssef'), this);
    this.eye = new Eye(world.find('Eye'), world.find('Camera'), this);
    [this.beam, this.beamRing] = [world.find('Goal light'), world.find('Goal ring')];
    const tries = this.number('tries');
    const bot = this.number('bot');
    if (bot > 0) this.pad.pilot = this.bot = new Bot(this, bot);
    this.mercy = tries > 3 ? 0.5 : tries > 1 ? 0.7 : 1;
    this.ready();
    for (const b of [this.hero, ...this.foes]) b.keeps = (x, z) => this.inside(x, z, b.radius, b);
    this.eye.settle(this.hero.yaw);
    if (this.saves && !this.check) saves.save();
    const film = String(vars.get('test'));
    this.run(film.startsWith('cin-') ? this.scene(film) : this.tale());
  }

  /** Where the player goes on: what the last place to save has written down. Empty at the beginning. */
  get check(): string {
    return String(vars.get('check'));
  }

  /** From here on he goes on when he has died. */
  keep(check: string): void {
    this.count();
    vars.set('check', check);
    vars.set('tries', 0);
    saves.save();
  }

  // ---- what can be told in a tale ----

  /** Somebody speaks while the game goes on, one line after the other. */
  *talk(...lines: readonly Line[]): Tale {
    this.talks += 1;
    this.chats += 1;
    yield* this.speaks(lines);
    this.talks -= 1;
  }

  /** How many talks are going on, and which chat was the last one. */
  private talks = 0;
  private chats = 0;

  private *speaks(lines: readonly Line[], may = (): boolean => true): Tale {
    for (const [who, words, seconds] of lines) {
      if (!may()) return;
      const spoken = this.voices[`${who}: ${words}`];
      const tunisian = vars.get('speech') !== 'en';
      const s = Math.max(seconds ?? 0, spoken ? Math.max(0.8, spoken[tunisian ? 3 : 1] + 0.1) : 1.1 + words.length * 0.052);
      this.voice?.stop(0.08);
      this.voice = spoken && audio.play(spoken[tunisian ? 2 : 0]);
      this.hud.say(who, words, VOICE[who], s);
      yield* wait(s + 0.12);
    }
  }

  /** What is said in this place: the recording of every line and how long it takes, in English and in Tunisian. */
  protected readonly voices: Readonly<Record<string, Spoken>> = {};
  private voice: PlayingSound | undefined;
  private hushed = false;

  /** While somebody speaks, the music steps back. */
  private softens(): void {
    const now = this.voice?.playing === true;
    if (now === this.hushed) return;
    this.hushed = now;
    audio.volume('music', now ? 0.45 : 1, now ? 0.25 : 0.9);
    audio.volume('ambience', now ? 0.65 : 1, now ? 0.25 : 0.9);
  }

  /** The same beside everything else. It waits for the end of a talk. A new chat, or a talk, takes the place of the last one. */
  chat(...lines: readonly Line[]): void {
    this.chats += 1;
    this.run(this.beside(this.chats, lines));
  }

  private *beside(chat: number, lines: readonly Line[]): Tale {
    while (this.talks > 0) yield;
    yield* this.speaks(lines, () => chat === this.chats);
  }

  /**
   * One of the scenes that play by themselves. The game waits for it, and goes on where `after` says: the same place whether somebody has watched it or
   * skipped it.
   */
  *scene(id: string, after?: () => void): Tale {
    this.hero.hold();
    this.hud.shown = false;
    this.goal = undefined;
    this.hud.prompt = '';
    // The mark of whom he means has no place in it.
    this.locked = undefined;
    const mark = world.find('Lock mark')?.mesh;
    if (mark) mark.visible = false;
    this.opens = id;
    yield;
    yield* this.till(() => cinematics.playing === undefined);
    this.pad.forget();
    this.hero.read();
    this.hero.clip = '';
    after?.();
    this.hud.shown = true;
    this.hero.release();
    this.eye.settle(this.hero.yaw);
  }

  /**
   * A piece of film made of views, played here and now: each says from where, at what, how wide, and for how long, and where the camera is then. `beat`
   * is asked in every step, with the number of the view and its seconds. Two presses skip it; what it changes in the world has to be done by `beat` or after it.
   */
  *film(shots: readonly Shot3[], beat?: (shot: number, t: number, before: number) => void): Tale {
    const { hud, hero, eye, pad } = this;
    hero.hold(hero.clip === 'ready' ? 'ready' : 'calm');
    [hud.shown, this.goal, hud.prompt] = [false, undefined, ''];
    let asked = 0;
    const bot = this.number('bot') > 0;
    film: for (const [i, s] of shots.entries()) {
      for (let t = 0; t < s.seconds; t += 1 / 60) {
        eye.still = view(s.from, s.to, s.fov ?? 0.85, s.ends, smooth(t / s.seconds));
        beat?.(i, t, t - 1 / 60);
        asked -= 1 / 60;
        if (pad.want('use', 1) || pad.want('jump', 1) || (bot && t > 1)) {
          if (asked > 0 || bot) break film;
          asked = 3;
        }
        this.asks(asked);
        yield;
      }
    }
    this.asks(0);
    eye.still = undefined;
    hud.shown = true;
    pad.forget();
    hero.release();
    eye.settle(hero.yaw);
  }

  private asks(much: number): void {
    const t = world.find('Skip hint')?.text2D;
    if (t) t.visible = much > 0;
  }

  /** A real place that can be looked at like a postcard. */
  card(c: Card): void {
    if (owned().includes(c)) return;
    const stage = this;
    this.offers.push({
      ...{ x: c.x, y: 0, z: c.z, near: 2.2, prompt: 'Look around', found: false },
      *does(): Tale {
        stage.hud.shown = false;
        yield* shows(c, stage.eye, (words) => stage.hud.say('', words, 0xf2efe8, 5));
        stage.hud.say('', '', 0, 0);
        stage.hud.shown = true;
        stage.eye.settle(stage.hero.yaw);
        if (owned().length === 1) stage.hud.hint('Your notebook keeps it:  {book}', 7);
      },
    });
  }

  /** A scene that begins when everything else of this step is done: what somebody does in the same step would otherwise lie over it. */
  private opens = '';

  private *till(what: () => boolean): Tale {
    while (!what()) yield;
  }

  /** Until he stands at a place and does what can be done there. */
  *reach(goal: Goal): Tale {
    [this.goal, this.chosen] = [goal, undefined];
    for (;;) {
      yield;
      if (this.doing || this.hero.busy) continue;
      if (goal.prompt ? this.chosen === goal : this.at(goal) || goal.passed?.()) break;
    }
    [this.goal, this.chosen] = [undefined, undefined];
  }

  private at(g: Goal): boolean {
    const { hero } = this;
    return long(hero.x - g.x, hero.z - g.z) < g.near && Math.abs(hero.y - g.y) < 1.6;
  }

  /** What can be done here now: the nearest of all things, shown with its button. While somebody fights, only what has to be done. */
  private prompts(): void {
    const { hero, hud, pad } = this;
    hud.prompt = '';
    if (hero.busy || this.doing || !hud.shown) return;
    let [best, what]: [number, Goal | undefined] = [99, undefined];
    for (const g of [this.goal, ...(this.fighting ? [] : this.offers)]) {
      if (!g?.prompt || !this.at(g)) continue;
      const far = long(hero.x - g.x, hero.z - g.z);
      if (far < best) [best, what] = [far, g];
    }
    // A screen that is touched has no button for the notebook: there it opens where nothing else is to be done.
    const opens = input.pressed('notebook') || (!what && input.device === 'touch' && pressed('use'));
    if (opens && !this.fighting && hero.ground) {
      this.reading = notebook(new Page(), world.scene);
      [hud.shown, hud.covered] = [false, true];
      hero.hold();
      return;
    }
    if (!what) return;
    hud.prompt = `{do}   ${what.prompt}`;
    if (!pad.want('use')) return;
    hud.prompt = '';
    if (what === this.goal) {
      this.chosen = what;
      return;
    }
    const o = what as Offer;
    if (!o.again) this.offers = this.offers.filter((q) => q !== o);
    this.run(this.does(o));
  }

  private *does(o: Offer): Tale {
    this.doing = true;
    this.hero.hold();
    this.faces(o.x, o.z);
    if (o.found) {
      vars.set('found', this.number('found') + 1);
      audio.play('take', { volume: 0.5 });
    }
    yield* o.does();
    this.hero.release();
    this.doing = false;
  }

  /** The light at the place where he should go. */
  private guide(): void {
    const [b, r] = [this.beam?.mesh, this.beamRing?.mesh];
    const g = this.hud.shown ? this.goal : undefined;
    if (b) b.visible = g !== undefined;
    if (r) r.visible = g !== undefined;
    const gone = g ? long(this.hero.x - g.x, this.hero.z - g.z) : 0;
    this.hud.goal = g && gone > (g.prompt ? 1.5 : 3) ? { ...this.eye.picture(g.x, g.y + 1.7, g.z), far: gone } : undefined;
    if (!g || !b || !r) return;
    const [t, q] = [this.beam?.transform3D, this.beamRing?.transform3D];
    const near = smooth((long(this.hero.x - g.x, this.hero.z - g.z) - g.near) / 4);
    const beat = 0.75 + math.sin(this.clock * 3) * 0.25;
    if (t) [t.x, t.y, t.z] = [g.x, g.y, g.z];
    if (q) [q.x, q.y, q.z, q.scaleX, q.scaleZ] = [g.x, g.y + 0.05, g.z, 1.5 + beat * 0.3, 1.5 + beat * 0.3];
    b.tint = (0xffd89a00 + Math.round(90 * beat * near)) >>> 0;
    r.tint = (0xffd89a00 + Math.round(200 * beat)) >>> 0;
  }

  /** He has fallen: the picture goes, and he begins again at the last place to save. */
  private falls(dt: number): void {
    if (this.dying === 0) {
      world.pace(0.35, 0.9);
      audio.play('heart', { volume: 0.8 });
      audio.music(undefined, { fade: 1.2 });
      vars.set('tries', this.number('tries') + 1);
      vars.set('falls', this.number('falls') + 1);
      this.count();
      this.locked = undefined;
    }
    this.dying += dt;
    world.look.fadeColor = 0x04060cff;
    world.look.fade = smooth((this.dying - 0.7) / 0.9);
    if (this.dying > 1.9) world.reloadScene();
  }

  /** Where he last stood on firm ground, and for how long he has done so. */
  private readonly lost = new Map<Foe, { since: number; x: number; z: number; behind: boolean }>();
  private firm = { x: 0, y: 0, z: 0, since: 0 };

  /** Whoever falls out of the world is put back to where he last stood. It should never be needed. */
  private net(dt: number): void {
    const { hero, firm } = this;
    if (hero.ground && hero.doing === 'free') {
      firm.since += dt;
      if (firm.since > 0.5) this.firm = { x: hero.x, y: hero.y, z: hero.z, since: 0 };
    } else firm.since = 0;
    // Whoever cannot be reached any more, above a ceiling or below the floor, comes back to him. Otherwise a fight would never end.
    // The same for whoever stands behind a wall and finds no way round it.
    for (const f of this.foes) {
      const was = this.lost.get(f);
      const here = was && long(f.x - was.x, f.z - was.z) < 1.5 ? was : { since: 0, x: f.x, z: f.z, behind: false };
      this.lost.set(f, here);
      const far = f.solid && (f.y > this.firm.y + 5.2 || f.y < this.firm.y - 7);
      if (Math.floor(this.clock * 4) !== Math.floor((this.clock - dt) * 4)) here.behind = f.solid && this.walled(f);
      here.since = far ? here.since + dt * 2 : here.behind ? here.since + dt : 0;
      if (here.since < 8) continue;
      const [x, z] = this.open(2, 4);
      f.put(x, floorAt(x, z, hero) + 0.05, z, bearing(hero.x - x, hero.z - z));
      here.since = 0;
    }
    if (hero.y > this.firm.y - 14 || hero.doing === 'held') return;
    hero.put(this.firm.x, this.firm.y + 0.1, this.firm.z, hero.yaw);
    hero.life = Math.max(1, hero.life - 10);
    this.eye.settle(hero.yaw);
  }

  /** There is a wall between the two of them. */
  private walled(at: { readonly x: number; readonly y: number; readonly z: number }): boolean {
    const { hero } = this;
    const [x, y, z] = [at.x - hero.x, at.y - hero.y, at.z - hero.z];
    const far = long(x, z);
    if (far < 1 || far > 18) return false;
    return physics.raycast3D({ x: hero.x, y: hero.y + 1.3, z: hero.z }, { x: x / far, y: y / far, z: z / far }, { maxDistance: far, mask: 1 }) !== undefined;
  }

  /** A place near him with nothing between; right beside him when there is none. */
  private open(near: number, far: number): readonly [number, number] {
    const { hero } = this;
    for (let i = 0; i < 12; i += 1) {
      const [x, z] = this.around(near, far);
      if (!this.walled({ x, y: hero.y, z })) return [x, z];
    }
    return [hero.x + math.sin(hero.yaw), hero.z + math.cos(hero.yaw)];
  }

  /** Beginning of a place: out of the dark. */
  *dawn(seconds: number): Tale {
    for (let t = 0; t < seconds; t += 1 / 60) {
      world.look.fadeColor = 0x04060cff;
      world.look.fade = 1 - smooth(t / seconds);
      yield;
    }
    world.look.fade = 0;
  }

  /** And the end of one: everything goes dark, then the next place begins. */
  *leave(scene: string, at?: string): Tale {
    this.hero.hold('calm');
    this.hud.shown = false;
    for (let t = 0; t < 1.1; t += 1 / 60) {
      world.look.fadeColor = 0x04060cff;
      world.look.fade = smooth(t / 1);
      yield;
    }
    this.count();
    vars.set('check', '');
    vars.set('tries', 0);
    world.loadScene(scene, at);
    yield* wait(9);
  }

  /** Writes down what the page at the end of the chapter shows. */
  protected count(): void {
    const { counted, clock, style, struck } = this;
    vars.set('time', this.number('time') + clock - counted.clock);
    vars.set('best', Math.max(this.number('best'), style.best));
    vars.set('style', this.number('style') + style.sum - counted.sum);
    vars.set('struck', this.number('struck') + struck - counted.struck);
    this.counted = { clock, sum: style.sum, struck };
  }

  /** Something heals him. */
  mend(much: number): void {
    const { hero, fx } = this;
    if (hero.life >= hero.most) return;
    hero.life = Math.min(hero.most, hero.life + much);
    hero.glow = 1.2;
    fx.water(hero.x, hero.y + 0.6, hero.z, 10);
    audio.play('take', { at: hero.entity, volume: 0.5 });
  }

  /** They come up, one after the other, and the tale goes on when none of them is left. */
  *wave(foes: readonly Foe[], near = 3.6, far = 6.5): Tale {
    for (const f of foes) {
      f.wake(...this.around(near, far));
      yield* wait(0.35);
    }
    while (this.standing > 0) yield;
  }

  /**
   * A fight that goes on: as many as `most` at the same time, and when one falls the next one comes, until all of them have been there. The letters say
   * who: s a Siltbound, g a Glass Echo, w a wisp.
   */
  *flood(who: string, most: number, near = 4, far = 7): Tale {
    let [next, quiet] = [0, 0];
    while (next < who.length || this.standing > 0) {
      quiet -= 1 / 60;
      if (next < who.length && quiet <= 0 && this.standing < most) {
        const kind = who[next];
        const f = this.foes.find((q) => (q.doing === 'asleep' || q.doing === 'gone') && q.letter === kind);
        if (f) {
          f.wake(...this.around(near, far));
          next += 1;
          quiet = next < most ? 0.4 : 0.9;
        }
      }
      yield;
    }
  }

  /** Tells something beside everything else. */
  run(tale: Tale): void {
    this.tales.push(tale);
  }

  get fighting(): boolean {
    return this.foes.some((f) => f.solid);
  }

  /** How many are still there or still to come up. */
  get standing(): number {
    return this.foes.filter((f) => f.doing !== 'asleep' && f.doing !== 'gone').length;
  }

  inside(x: number, z: number, _radius: number, _who?: Body): readonly [number, number] {
    return [x, z];
  }

  lands(x: number, z: number, radius: number): readonly [number, number] {
    return this.inside(x, z, radius);
  }

  /** For the test player: a wave over the floor that reaches him in so many seconds, and whether it is too high to jump. */
  comes(): { readonly soon: number; readonly high: boolean } | undefined {
    return undefined;
  }

  wellTimed(of: 'dodge' | 'guard', foe: Foe): void {
    if (this.clock - this.slow < 0.5) return;
    this.slow = this.clock;
    world.pace(0.28, 0.42);
    this.style.add(of === 'dodge' ? 'At the last moment' : 'Turned aside', 45);
    this.hero.charges = Math.min(2, this.hero.charges + 1);
    audio.play('stretch', { volume: 0.7 });
    this.fx.flash(this.hero.x, this.hero.y + 1.2, this.hero.z, 0xbfeaffff, 0.6, 0.3);
    this.fx.stretch();
    if (of === 'guard') foe.turnedAside();
    else this.hero.answer = 0.7;
  }

  /** The notebook is open: nothing else goes on. */
  private reading: Tale | undefined;

  onUpdate(dt: number): void {
    const { hero, foes, pad } = this;
    if (this.reading) {
      this.hud.update(dt);
      if (!this.reading.next().done) return;
      this.reading = undefined;
      [this.hud.shown, this.hud.covered] = [true, false];
      pad.forget();
      hero.release();
    }
    this.clock += dt;
    this.bot?.update(dt);
    pad.read();
    if (hero.doing === 'dead') this.falls(dt);
    this.net(dt);
    this.aim();
    this.prompts();
    hero.update(dt);
    this.ghost.update(dt);
    for (const f of foes) f.update(dt);
    // Nobody stands inside somebody else.
    for (let i = 0; i < foes.length; i += 1) {
      const a = foes[i];
      if (!a?.solid) continue;
      if (hero.doing !== 'dodge' && hero.doing !== 'step' && hero.up && !a.lies) apart(hero, a, 0.35);
      for (let k = i + 1; k < foes.length; k += 1) {
        const b = foes[k];
        if (b?.solid) apart(a, b, 0.5);
      }
    }
    this.style.update(dt);
    for (const t of [...this.tales]) if (t.next().done) this.tales = this.tales.filter((o) => o !== t);
    this.softens();
    this.always(dt);
    this.eye.update(dt);
    if (hero.ground) this.ground = hero.y;
    const { x, z } = this.eye.middle;
    this.air.update(dt, x, this.ground, z);
    this.fx.face = this.eye.yaw;
    this.fx.follow(hero.x, hero.y, hero.z);
    this.fx.update(dt);
    this.pieces.update(dt);
    this.mark();
    this.guide();
    this.hud.update(dt);
    this.bot?.report();
    if (!this.opens) return;
    // The same scene is there twice: with English voices, and with Tunisian ones.
    if (!cinematics.play(vars.get('speech') === 'en' ? this.opens : `${this.opens}-tn`)) throw new Error(`there is no scene ${this.opens} here`);
    this.opens = '';
  }

  /** Called by the hero when somebody has struck him. */
  wasStruck(): void {
    this.struck += 1;
  }

  /** Lets him look somewhere, for scenes and prompts. */
  protected faces(x: number, z: number): void {
    this.hero.yaw = bearing(x - this.hero.x, z - this.hero.z);
  }

  /** For the test player: a place on the way, when the light of the goal cannot be reached straight on. */
  route(): { x: number; z: number; hop: boolean } | undefined {
    return undefined;
  }

  /** Something that this place does in every step. */
  protected always(_dt: number): void {}

  // ---- whom he means ----

  private aim(): void {
    const { pad, hero } = this;
    if (this.locked && (!this.locked.solid || long(this.locked.x - hero.x, this.locked.z - hero.z) > SIGHT + 4)) {
      // The next one, without being asked: a fight does not stop because one of them has fallen.
      this.locked = this.nearest(undefined, 0);
    }
    if (pad.want('lock', 0)) {
      this.locked = this.locked ? undefined : this.nearest(undefined, 0);
      if (this.locked) {
        this.eye.meet(this.locked.x, this.locked.z);
        audio.play('lock', { volume: 0.4 });
      }
    }
    if (this.locked && pad.want('next', 0)) {
      const next = this.nearest(this.locked, 1);
      if (next) {
        this.locked = next;
        this.eye.meet(next.x, next.z);
        audio.play('lock', { volume: 0.4, pitch: 1.2 });
      }
    }
  }

  /** The best one in view; with `after`, the next one to the right of it, and at the end the first one again. */
  private nearest(after: Foe | undefined, _side: number): Foe | undefined {
    const { hero, eye } = this;
    const seen = this.foes
      .filter((f) => f.solid && f !== after && long(f.x - hero.x, f.z - hero.z) < SIGHT)
      .map((f) => {
        const off = math.atan2(math.sin(math.atan2(hero.x - f.x, hero.z - f.z) - eye.yaw), math.cos(math.atan2(hero.x - f.x, hero.z - f.z) - eye.yaw));
        return { f, off: -off, much: long(f.x - hero.x, f.z - hero.z) + Math.abs(off) * 5 };
      });
    if (!after) return seen.sort((a, b) => a.much - b.much)[0]?.f;
    const was = -math.atan2(
      math.sin(math.atan2(hero.x - after.x, hero.z - after.z) - eye.yaw),
      math.cos(math.atan2(hero.x - after.x, hero.z - after.z) - eye.yaw),
    );
    const right = seen.filter((s) => s.off > was).sort((a, b) => a.off - b.off);
    return (right[0] ?? seen.sort((a, b) => a.off - b.off)[0])?.f;
  }

  /** The small light on whom he means; its colour says how much is left of them. */
  private mark(): void {
    const e = world.find('Lock mark');
    const [t, m] = [e?.transform3D, e?.mesh];
    if (!t || !m) return;
    const f = this.locked;
    m.visible = f !== undefined;
    if (!f) return;
    const [x, z] = [math.sin(this.eye.yaw), math.cos(this.eye.yaw)];
    const out = f.radius + 0.25;
    [t.x, t.y, t.z, t.yaw] = [f.x + x * out, f.y + f.tall * 0.66, f.z + z * out, this.clock * 2.5];
    const left = math.clamp(f.life / f.most, 0, 1);
    m.tint = left > 0.6 ? 0xeaf6ffff : left > 0.3 ? 0xffc860ff : 0xff5038ff;
  }

  /** A place around him from which somebody can come up. */
  around(near: number, far: number): readonly [number, number] {
    const a = this.eye.yaw + rng.range(-1.2, 1.2);
    const r = rng.range(near, far);
    return clearPlace(this.hero, a, r, 0.6, (x, z) => this.room(x, z, 0.8));
  }

  /** Where somebody may come up: inside the room of the fight, also when the fight has not begun yet. */
  protected room(x: number, z: number, radius: number): readonly [number, number] {
    return this.inside(x, z, radius);
  }

  protected number(name: string): number {
    return Number(vars.get(name) ?? 0);
  }
}
