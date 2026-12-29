import { audio, type Effect, type Entity, math, rng, world } from 'retro32';
import type { Body } from './body';
import type { Field } from './field';
import { Foe, type Harm, type Struck } from './foe';
import { bearing, long, smooth, turned } from './kit';
import type { Blow } from './moves';
import type { Ripples } from './ripples';
import type { Channel } from './works';

/** Two blows, one after the other, with a step. Pale: they can be turned aside. */
const TWO: Harm = {
  name: 'two',
  clip: 'two',
  from: 0.02,
  hold: 0.33,
  warn: 0.72,
  quick: 0.95,
  hits: [
    [0.42, 0.54],
    [0.95, 1.08],
  ],
  end: 1.65,
  rest: 0.8,
  reach: 3,
  arc: 1.05,
  high: 3,
  harm: 13,
  push: 5,
  throws: false,
  pale: true,
  step: 0,
  turn: 3.4,
};
/** From above. It is raised quickly, and then it waits. How long, nobody knows. */
const WAIT: Harm = {
  name: 'wait',
  clip: 'wait',
  from: 0.3,
  hold: 1.28,
  warn: 1.3,
  up: 0.62,
  quick: 1.3,
  hits: [[1.5, 1.68]],
  end: 1.86,
  rest: 1.15,
  reach: 3,
  arc: 0.62,
  high: 3.4,
  harm: 24,
  push: 6,
  throws: true,
  pale: false,
  step: 1.3,
  turn: 2.6,
};
/** Into the ground. Three short knocks while it raises the plate, and the long one is the wave. */
const WAVE: Harm = {
  name: 'wave',
  clip: 'wave',
  from: 0.1,
  hold: 1.4,
  warn: 1.62,
  up: 0.7,
  quick: 1.15,
  hits: [[1.66, 1.8]],
  end: 2.5,
  rest: 0.75,
  reach: 2.5,
  arc: 1.2,
  high: 2.4,
  harm: 18,
  push: 6,
  throws: true,
  pale: false,
  step: 0,
  turn: 2,
};
/** Out of the crouch straight ahead. Only the moment before it is written here: the rest is in `runs`. */
const CHARGE: Harm = {
  name: 'charge',
  clip: 'slash',
  from: 0.1,
  hold: 0.72,
  warn: 0.85,
  up: 0.5,
  quick: 1,
  hits: [],
  end: 9,
  rest: 1.7,
  reach: 1.15,
  arc: 0.95,
  high: 2.4,
  harm: 20,
  push: 9,
  throws: true,
  pale: false,
  step: 0,
  turn: 4.5,
};
const LEAP: Harm = {
  name: 'leap',
  clip: 'leap',
  from: 0.05,
  hold: 0.4,
  warn: 0.6,
  quick: 0.95,
  hits: [[0.8, 1.05]],
  end: 1.95,
  rest: 0.95,
  reach: 2.6,
  arc: 1.4,
  high: 2.6,
  harm: 20,
  push: 7,
  throws: true,
  pale: false,
  step: 4,
  turn: 6,
};
/** All round. It is low enough to jump over. */
const SWEEP: Harm = {
  name: 'sweep',
  clip: 'sweep',
  from: 0.15,
  hold: 0.72,
  warn: 0.68,
  quick: 1.15,
  hits: [[0.9, 1.06]],
  end: 1.8,
  rest: 0.85,
  reach: 3.2,
  arc: 2.7,
  high: 0.95,
  harm: 15,
  push: 7,
  throws: false,
  pale: true,
  step: 1.1,
  turn: 3.4,
};
const SLASH: Harm = {
  name: 'slash',
  clip: 'slash',
  from: 0.12,
  hold: 0.8,
  warn: 0.62,
  quick: 1.2,
  hits: [[1.1, 1.27]],
  end: 1.7,
  rest: 0.6,
  reach: 3,
  arc: 1.15,
  high: 3,
  harm: 14,
  push: 5,
  throws: false,
  pale: true,
  step: 2.4,
  turn: 4,
};
const THRUST: Harm = {
  name: 'thrust',
  clip: 'thrust',
  from: 0.02,
  hold: 0.33,
  warn: 0.5,
  quick: 1,
  hits: [[0.5, 0.66]],
  end: 1.35,
  rest: 0.8,
  reach: 3.5,
  arc: 0.36,
  high: 3,
  harm: 15,
  push: 8,
  throws: false,
  pale: true,
  step: 2.6,
  turn: 4.4,
};

/** The arcs of light that its blows leave, as its weapon goes in the movement: yaw, pitch and roll, how high, and how large. One for every hit. */
const ARCS: Readonly<Record<string, readonly (readonly [number, number, number, number, number])[]>> = {
  two: [
    [-0.39, 0.58, -2.43, 1.6, 1.42],
    [0.39, -0.4, 0.88, 2.2, 1.5],
  ],
  wait: [[-0.19, 0.33, -1.68, 1.4, 1.6]],
  wave: [[0.41, 0.23, -1.15, 1.2, 1.3]],
  leap: [[0.26, -0.3, -0.3, 1.7, 1.45]],
  sweep: [[0.5, 0.06, -0.2, 0.75, 1.55]],
  slash: [[0.91, 0.04, 0.05, 1.7, 1.45]],
};

const BLOWS = { two: TWO, wait: WAIT, wave: WAVE, charge: CHARGE, leap: LEAP, sweep: SWEEP, slash: SLASH, thrust: THRUST } as const;
type BlowName = keyof typeof BLOWS;
type Choice = BlowName | 'sink';

/** How fast its feet go in the walk and in the run as they were made. */
const WALK = 0.55;
const RUN = 7.53;
const FAST = 12;
/** What its balance can take. */
const STEADY = 100;

/** The hall in which it fights: the channels out of which it can come, the waves that it sends, and whom it spares. */
export interface Hall {
  readonly channels: readonly Channel[];
  readonly ripples: Ripples;
  /** Where Rania is. It never strikes towards her. */
  readonly spared: { readonly x: number; readonly z: number };
}

/**
 * The Crimson Herald. It fights in the rhythm of a knock. First with its weapon alone, then out of the water, wherever that turns red. Small blows do
 * not move it, but they cost it its balance: when that is gone, it stands open for some seconds.
 */
export class Herald extends Foe {
  /** It stands there in the films, before the fight. */
  protected override readonly waits = false;
  readonly letter = 'h';
  /** 1: Awakening. 2: Displacement. 3: The Pulse, when it is not tied. */
  phase = 1;
  /** What its balance has taken already: at a hundred it is gone. */
  daze = 0;
  /** How far its life can go down now: then somebody else says how it goes on. */
  floor = 0;
  /** Test: only this, again and again. */
  only: Choice | 'nothing' | '' = '';
  private next = 1.2;
  private readonly done: Choice[] = [];
  private chain: Harm[] = [];
  private sent = false;
  private knocks = 0;
  /** How many arcs of light this blow has left. */
  private arcs = 0;
  /** What lasts as long as it runs, and as long as the water boils over it. */
  private rush: Effect | undefined;
  private boils: Effect | undefined;
  private caught = 0;
  private blocked = 0;
  private wasX = 0;
  private wasZ = 0;
  private from: Channel | undefined;
  private outX = 0;
  private outZ = 0;
  private grows = 1;
  private pressed = 0;
  private wasLocked = false;
  private readonly weapon: Entity | undefined;

  constructor(
    entity: Entity,
    field: Field,
    private readonly hall: Hall,
    life = 1500,
  ) {
    super(entity, field, 'herald', 2.7, 0.55, 2.7, life);
    this.quietGlow = 0.35;
    this.weapon = entity.find('The Crimson Herald holds');
    this.away();
    this.doing = 'asleep';
  }

  override get solid(): boolean {
    return super.solid && !(this.doing === 'sinks' && this.since > 0.25);
  }

  override get threat(): boolean {
    return super.threat || this.doing === 'runs';
  }

  override get soon(): number {
    if (this.doing !== 'runs') return this.harm === CHARGE && this.doing === 'warns' ? 9 : super.soon;
    return Math.max(0, (this.gap(this.field.hero) - 0.6) / FAST);
  }

  /** Where the water boils, because it is about to come out of it. */
  get rises(): { readonly x: number; readonly z: number } | undefined {
    return this.doing === 'sinks' && this.from ? { x: this.outX, z: this.outZ } : undefined;
  }

  /** It cannot be harmed any more in this part of the fight. */
  get beaten(): boolean {
    return this.life <= this.floor;
  }

  wake(x: number, z: number): void {
    this.stands(x, 0.05, z);
    this.begin('comes');
    this.next = 1;
  }

  /** Stands at a place and does nothing, until somebody says so. */
  stands(x: number, y: number, z: number): void {
    this.halts();
    this.boils?.end();
    this.boils = undefined;
    const { hero } = this.field;
    this.put(x, y, z, bearing(hero.x - x, hero.z - z));
    this.tall3(1);
    [this.gravity, this.chain, this.pressed] = [22, [], 0];
    this.begin('held');
    this.play('idle', 1, 0.2);
  }

  /** Begins to fight, in one of its ways. */
  fights(phase: number, floor: number): void {
    [this.phase, this.floor, this.next, this.daze] = [phase, floor, 0.9, 0];
    this.begin('comes');
  }

  /** Test: does this one thing now. */
  now(what: Choice): void {
    this.does(what);
  }

  protected think(dt: number): void {
    const { hero, turns } = this.field;
    const [x, z] = [hero.x - this.x, hero.z - this.z];
    const far = long(x, z);
    const gap = far - this.radius - hero.radius;
    this.next -= dt;
    if (this.only === 'nothing') {
      this.goes(x, z, 0, dt, 'walk', WALK);
      return;
    }
    if (this.chain.length > 0 && this.since > 0.06) {
      const h = this.chain.shift();
      if (h && turns.ask(this)) {
        this.strike(h);
        return;
      }
    }
    if (this.next <= 0 && Math.abs(this.off(hero.x, hero.z)) < 0.6) {
      const what = this.only || this.choose(gap);
      if (what && turns.ask(this)) {
        this.does(what as Choice);
        return;
      }
    }
    // Slowly towards him, and it never lets him out of its sight. Too near is not good for it, either.
    const speed = gap > 2.1 ? (this.phase > 1 ? 1.7 : 1.35) : gap < 0.7 ? -0.9 : 0;
    this.goes(x * Math.sign(speed || 1), z * Math.sign(speed || 1), Math.abs(speed), dt, 'walk', WALK, 3.2);
  }

  private choose(gap: number): Choice | undefined {
    const near = gap < 2.5;
    const can: [Choice, number][] =
      this.phase === 1
        ? [
            ['two', near ? 3 : 0],
            ['wait', near ? 2.4 : 0],
            ['wave', gap < 8 ? 1.7 : 0.8],
            ['charge', gap > 3.4 && !this.spares() ? 3 : 0],
          ]
        : [
            ['slash', gap < 3.8 ? 2.4 : 0],
            ['thrust', gap < 4.8 ? 2 : 0],
            ['sweep', near ? 1.6 : 0],
            ['two', near ? 1.4 : 0],
            ['wait', near ? 1.2 : 0],
            ['wave', gap > 3 ? 1 : 0.4],
            ['sink', this.pressed > 3 || gap > 5 ? 5 : 2],
          ];
    // Not the same thing twice, if there is something else.
    const all = can.filter(([c, much]) => much > 0 && c !== this.done[0]);
    let sum = 0;
    for (const [c, much] of all) sum += c === this.done[1] ? much * 0.5 : much;
    let r = rng.range(0, sum);
    for (const [c, much] of all) {
      r -= c === this.done[1] ? much * 0.5 : much;
      if (r <= 0) return c;
    }
    return all[0]?.[0];
  }

  /** Whether Rania stands in the line in which it would run. */
  private spares(): boolean {
    const { hero } = this.field;
    const s = this.hall.spared;
    const [x, z] = [hero.x - this.x, hero.z - this.z];
    const far = Math.max(0.1, long(x, z));
    const on = ((s.x - this.x) * x + (s.z - this.z) * z) / far;
    return on > 0 && on < far + 5 && Math.abs((s.x - this.x) * z - (s.z - this.z) * x) / far < 1.8;
  }

  private does(what: Choice): void {
    this.done.unshift(what);
    if (this.done.length > 3) this.done.pop();
    if (what === 'sink') {
      this.sinks();
      return;
    }
    const h = BLOWS[what];
    if (what === 'wait') this.strike({ ...WAIT, warn: rng.pick([0.95, 1.35, 1.85]) });
    else if (what === 'leap') this.strike({ ...LEAP, step: math.clamp(this.gap(this.field.hero) - 0.6, 0.2, 6.5) });
    else this.strike(h);
    // From the second part on one blow follows another.
    if (this.phase > 1 && !this.only) {
      if (what === 'slash' && rng.chance(0.65)) this.chain = [{ ...THRUST, warn: 0.42 }];
      else if (what === 'thrust' && rng.chance(0.5)) this.chain = [{ ...SWEEP, warn: 0.5 }];
      else if (what === 'sweep' && rng.chance(0.4)) this.chain = [{ ...WAIT, warn: 1.2 }];
    }
  }

  private strike(h: Harm): void {
    [this.sent, this.knocks, this.caught, this.blocked, this.arcs] = [false, 0, 0, 0, 0];
    // Another blow follows: hardly a pause between the two.
    this.raise(h);
    this.edge(true);
  }

  /** The light that its weapon leaves. */
  private edge(on: boolean): void {
    const t = this.weapon?.trail;
    if (t && t.playing !== on) t.playing = on;
  }

  protected override act(dt: number): void {
    this.daze = Math.max(0, this.daze - (this.calm > 2.5 ? 5 : 0) * dt);
    if (this.grows < 1) {
      this.grows = Math.min(1, this.grows + dt / 0.28);
      this.tall3(smooth(this.grows));
    }
    const before = this.doing;
    switch (this.doing) {
      case 'held':
      case 'open':
        this.stop(dt);
        return;
      case 'hangs':
        this.hangs(dt);
        return;
      case 'sinks':
        this.under(dt);
        return;
      case 'runs':
        this.runs(dt);
        return;
      case 'warns':
        this.knock();
        if (this.harm === CHARGE && this.harm.warn - this.since <= 0) {
          this.begin('runs');
          this.play('charge', FAST / RUN, 0.12);
          [this.wasX, this.wasZ] = [this.x, this.z];
          audio.play('growl', { at: this.entity, volume: 0.9 });
          this.rush = world.effect('fx-rush', this, { yaw: this.yaw });
          return;
        }
        break;
      case 'strikes':
        this.leaves();
        this.sends();
        break;
      case 'rests':
        // Only the last blow of a row is followed by a real pause.
        if (this.chain.length > 0 && this.since > 0.12) {
          this.begin('comes');
          return;
        }
        this.edge(false);
        break;
      default:
        break;
    }
    super.act(dt);
    if (before === 'rests' && (this.doing as string) === 'comes')
      this.next = this.chain.length > 0 ? 0 : this.phase === 1 ? rng.range(0.5, 1.4) : rng.range(0.35, 1);
    if (before === 'dazed' && (this.doing as string) === 'comes') [this.daze, this.next] = [0, 0.2];
  }

  /** Every blow leaves light, where the weapon goes. Pale: it could have been turned aside. */
  private leaves(): void {
    const h = this.harm;
    const hit = h?.hits[this.arcs];
    if (!h || !hit || this.at < hit[0] - 0.02) return;
    const { fx } = this.field;
    const color = h.pale ? '#ffcfae' : '#ff6238';
    const arc = ARCS[h.name]?.[this.arcs];
    this.arcs += 1;
    if (arc) fx.slash(this.x, this.y + arc[3], this.z, this.yaw + arc[0], arc[1], arc[2], arc[4], color);
    else if (h.name === 'thrust') fx.pierce(this.x + this.aheadX * 0.8, this.y + 1.7, this.z + this.aheadZ * 0.8, this.yaw, color);
  }

  /** Three short knocks before the long one. */
  private knock(): void {
    if (this.harm?.name !== 'wave') return;
    const at = [0.3, 0.72, 1.14][this.knocks];
    if (at === undefined || this.since < at) return;
    this.knocks += 1;
    audio.play('drum', { at: this.entity, volume: 0.9, pitch: 1.05, near: 8, far: 50 });
    this.field.fx.ring(this.x, this.y + 0.06, this.z, 2.6, 0xff9070c0, 0.35);
  }

  /** The moment when the plate meets the ground. */
  private sends(): void {
    const h = this.harm;
    const { fx } = this.field;
    if (!h || this.sent) return;
    const [ax, az] = [this.x + this.aheadX * 1.7, this.z + this.aheadZ * 1.7];
    if (h.name === 'wave' && this.at >= 1.68) {
      this.hall.ripples.send(
        ax,
        this.y,
        az,
        this.phase === 1 ? { speed: 8.5, far: 20, high: 0.6, harm: 12, red: false } : { speed: 9.5, far: 22, high: 0.6, harm: 13, red: false },
      );
      if (this.phase > 1) this.field.fx.flash(ax, 1, az, 0xff6a40ff, 3, 0.4);
    } else if (h.name === 'leap' && this.at >= 0.98) this.hall.ripples.send(this.x, this.y, this.z, { speed: 9, far: 6, high: 0.5, harm: 8, red: false });
    else if (h.name !== 'wait' || this.at < 1.6) return;
    this.sent = true;
    fx.quake(ax, this.y, az);
    fx.sparks(ax, this.y + 0.2, az, 14);
    fx.shake(0.13, 0.35);
    audio.play('slam', { at: this.entity, volume: 1, near: 6, far: 50 });
  }

  /** Straight ahead, until it has run past him or into something. */
  private runs(dt: number): void {
    const { hero, fx, style } = this.field;
    this.rush?.move(this, this.yaw);
    const t = this.since;
    const [mx, mz] = [this.x - this.wasX, this.z - this.wasZ];
    [this.wasX, this.wasZ] = [this.x, this.z];
    if (t < 0.3) this.looks(dt, 1.6);
    const speed = FAST * smooth(t / 0.18);
    [this.vx, this.vz] = [this.aheadX * speed, this.aheadZ * speed];
    if (t > 0.22 && long(mx, mz) < speed * dt * 0.45) this.blocked += 1;
    if (this.caught === 0 && this.reaches(CHARGE)) {
      const was = hero.take(CHARGE, this);
      if (was !== 'missed') {
        this.caught = 1;
        this.still = 5;
      }
    }
    if (this.blocked > 3) {
      // Into the wall, with all its weight.
      fx.dust(this.x + this.aheadX, this.y + 1, this.z + this.aheadZ, 30);
      fx.shake(0.2, 0.6);
      audio.play('crash', { at: this.entity, volume: 1 });
      if (this.caught === 0) style.add('Into the wall', 45);
      this.edge(false);
      this.halts();
      this.staggers(3);
      return;
    }
    const past = (hero.x - this.x) * this.aheadX + (hero.z - this.z) * this.aheadZ < -2.6;
    if ((past && t > 0.35) || t > 1.25) {
      this.edge(false);
      this.halts();
      this.play('thrust', 1, 0.14, 0.55);
      this.begin('rests');
      this.kx += this.vx * 0.5;
      this.kz += this.vz * 0.5;
    }
  }

  private halts(): void {
    this.rush?.end();
    this.rush = undefined;
  }

  // ---- out of the water ----

  private tall3(much: number): void {
    const t = this.entity.transform3D;
    if (t) [t.scaleX, t.scaleY, t.scaleZ] = [1 + (1 - much) * 0.3, Math.max(0.015, much), 1 + (1 - much) * 0.3];
  }

  /** Lets itself fall into the wet floor, and comes out where a channel turns red. */
  private sinks(): void {
    this.wasLocked = this.field.locked === this || this.field.locked === undefined;
    this.begin('sinks');
    [this.vx, this.vz, this.pressed, this.from, this.grows] = [0, 0, 0, undefined, 1];
    this.edge(false);
    this.play('down', 2.2, 0.1, 0.2);
    audio.play('sink', { at: this.entity, volume: 1, pitch: 0.8 });
    this.field.fx.water(this.x, this.y + 0.2, this.z, 24);
  }

  private under(dt: number): void {
    const { hero, fx } = this.field;
    const t = this.since;
    [this.vx, this.vz] = [0, 0];
    if (t < 0.42) {
      this.tall3(1 - smooth(t / 0.4));
      return;
    }
    if (!this.from) {
      this.tall3(0.015);
      this.entity.teleport(0, -40, 0);
      fx.silt(this.x, 0.15, this.z, 24);
      // Not out of the same channel again, and as near to him as it can.
      const last = this.last;
      const all = this.hall.channels
        .filter((c) => c !== last)
        .map((c) => {
          const [x, z] = c.near(hero.x + hero.vx * 0.6, hero.z + hero.vz * 0.6);
          return { c, x, z, far: Math.abs(long(x - hero.x, z - hero.z) - 3.5) };
        })
        .sort((a, b) => a.far - b.far);
      const to = all[0];
      if (!to) return;
      [this.from, this.last, this.outX, this.outZ] = [to.c, to.c, to.x, to.z];
      audio.play('deep', { at: { x: to.x, y: 1, z: to.z }, volume: 1, near: 8, far: 50 });
      this.boils = world.effect('fx-boils', { x: to.x, y: 0.05, z: to.z });
    }
    const wait = this.phase > 2 ? 0.95 : 1.15;
    this.from.red = smooth((t - 0.42) / 0.3);
    if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) fx.ring(this.outX, 0.08, this.outZ, 3.4, 0xff4a30ff, 0.42);
    if (t < 0.42 + wait) return;
    // Out, and the blow comes with it.
    const [x, z, c] = [this.outX, this.outZ, this.from];
    this.from = undefined;
    this.boils?.end();
    this.boils = undefined;
    this.fades.push(c);
    this.put(x, 0.05, z, bearing(hero.x - x, hero.z - z));
    [this.grows, this.ground] = [0, true];
    world.effect('fx-bursts', { x, y: 0.05, z });
    fx.flash(x, 1.4, z, 0xff5a40ff, 4, 0.4);
    fx.shake(0.1, 0.3);
    audio.play('splash', { at: this.entity, volume: 1, pitch: 0.7 });
    if (this.wasLocked) this.field.locked = this;
    const gap = this.gap(hero);
    if (gap < 1.6) this.strike({ ...SWEEP, warn: 0.62 });
    else this.strike({ ...LEAP, step: math.clamp(gap - 0.5, 0.2, 7.5) });
    if (!this.only && this.phase > 1 && rng.chance(0.45)) this.chain = [{ ...SLASH, warn: 0.5 }];
  }

  private last: Channel | undefined;
  private readonly fades: Channel[] = [];

  override update(dt: number): void {
    // The red goes out of the water when it has come out of it.
    for (const c of [...this.fades]) {
      c.red = Math.max(0, c.red - dt * 1.6);
      if (c.red <= 0) this.fades.splice(this.fades.indexOf(c), 1);
    }
    if (this.doing === 'sinks' && this.from) {
      // Its body is not there: nothing of it is moved.
      this.since += dt;
      this.under(dt);
      return;
    }
    super.update(dt);
  }

  // ---- tied to the three channels ----

  /** Hangs in the ring. Nothing that he does harms it there. */
  hang(): void {
    this.put(0, 0.95, 0, this.yaw);
    [this.gravity, this.chain] = [0, []];
    this.tall3(1);
    this.edge(false);
    this.begin('hangs');
    this.play('cast', 0.6, 0.3);
  }

  private hangs(dt: number): void {
    [this.vx, this.vz, this.vy, this.gravity, this.ground] = [0, 0, math.sin(this.since * 1.7) * 0.12, 0, false];
    this.looks(dt, 1.2);
  }

  /** At every long beat it lifts its arms. */
  beat(): void {
    if (this.doing === 'hangs') this.play('cast', 1.1, 0.2, 0.3);
  }

  // ---- struck ----

  /** Its balance is gone: it stands open. */
  staggers(seconds: number): void {
    this.halts();
    [this.daze, this.chain, this.grows] = [STEADY, [], 1];
    this.tall3(1);
    this.edge(false);
    this.stun(seconds, 'shock');
    audio.play('grunt', { at: this.entity, volume: 1, pitch: 0.6 });
    this.field.fx.flash(this.x, this.y + 2, this.z, 0xffe0a0ff, 3, 0.4);
    this.field.fx.star(this.x, this.y + 2.1, this.z, 2.4, 0xffe8b0ff);
  }

  override turnedAside(): void {
    // One blow turned aside does not throw it over, but it feels it.
    this.daze += 34;
    this.chain = [];
    if (this.daze >= STEADY) this.staggers(3.4);
    else {
      this.stun(0.75, 'hit');
      this.next = 0.6;
    }
  }

  override take(b: Blow, by: Body, fromX = by.x, fromZ = by.z): Struck {
    if (!this.solid || this.doing === 'held') return 'missed';
    if (this.doing === 'hangs') {
      const { fx } = this.field;
      fx.sparks(this.x, this.y + 0.8, this.z, 14);
      audio.play('clang', { at: this.entity, volume: 0.8, pitch: 0.6 });
      this.glances += 1;
      return 'turned';
    }
    const open = this.doing === 'dazed' && this.daze >= STEADY;
    const was = super.take({ ...b, harm: b.harm * (open ? 1.5 : 1), kind: 'light' }, by, fromX, fromZ);
    if (was !== 'hit') return was;
    this.pressed += 1;
    if (!open && this.daze < STEADY) {
      this.daze += b.daze * (this.doing === 'rests' ? 1.25 : 0.85);
      if (this.daze >= STEADY && this.life > this.floor) {
        this.staggers(3.4);
        this.field.style.add('Off its feet', 40);
      }
    }
    this.life = Math.max(this.floor, this.life);
    return was;
  }

  /** Blows that glanced off, as long as it was tied. */
  glances = 0;

  protected override reels(b: Blow, x: number, z: number, _high: boolean): void {
    // It is not thrown by anything. It shows that it felt it, when it has the time.
    [this.kx, this.kz] = [x * Math.min(b.push, 4) * 0.3, z * Math.min(b.push, 4) * 0.3];
    if (this.doing === 'rests' && b.harm > 14 && this.since > 0.15) this.play('hit', 1.6, 0.06, 0.1);
    else if (this.doing === 'dazed' && this.at > 1.6) this.play('shock', 1, 0.1, 0.5);
  }

  protected bleeds(b: Blow, x: number, y: number, z: number): void {
    const { fx } = this.field;
    fx.sparks(x, y, z, b.harm > 14 ? 16 : 8);
    fx.silt(x, y, z, b.harm > 14 ? 14 : 7);
    fx.hit(x, y, z, b.harm > 14, '#ffc8a4');
    fx.sprays(x, y, z, this.beyond, b, '#c0987e');
  }

  protected override hand(): readonly [number, number, number] {
    return [this.x + this.aheadX * 0.4 + this.aheadZ * -0.6, this.y + 2.6, this.z + this.aheadZ * 0.4 + this.aheadX * 0.6];
  }

  // ---- the end ----

  /** On its knees. It does not fight any more. */
  kneels(): void {
    this.halts();
    [this.gravity, this.daze, this.chain] = [22, 0, []];
    this.tall3(1);
    this.edge(false);
    this.begin('open');
    this.play('pain', 0.5, 0.25);
  }

  protected dies(dt: number): void {
    this.stop(dt);
  }

  protected override looks(dt: number, turn: number): void {
    const { hero } = this.field;
    this.yaw = turned(this.yaw, bearing(hero.x - this.x, hero.z - this.z), dt * turn);
  }
}
