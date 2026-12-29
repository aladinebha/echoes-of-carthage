import { audio, type Effect, type Entity, math, rng, world } from 'retro32';
import type { Field } from './field';
import { long, smooth } from './kit';

/** The rhythm of everything here: three short, one long, and then nothing for a while. In seconds from its beginning. */
const SHORT = 0.34;
const GAP = 0.3;
const LONG = 1.35;
const ALL = 3 * (SHORT + GAP) + LONG + 1.7;

/** A pipe that blows across the way, three times short and once long. Whoever has listened knows when to go. */
export class Jet {
  private t: number;
  private on = false;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  private readonly light: Entity | undefined;
  private blows: Effect | undefined;

  constructor(
    private readonly entity: Entity,
    private readonly field: Field,
    late: number,
  ) {
    const p = entity.transform3D;
    [this.x, this.y, this.z, this.t] = [p?.x ?? 0, p?.y ?? 0, p?.z ?? 0, ALL - late];
    this.light = world.find(entity.name.replace('Jet', 'Jet light'));
  }

  /** Whether it blows now, and how long it will be quiet when it does not. */
  get free(): number {
    const t = this.t % ALL;
    const long3 = 3 * (SHORT + GAP);
    return t > long3 + LONG ? ALL - t : 0;
  }

  update(dt: number): void {
    this.t += dt;
    const t = this.t % ALL;
    const part = 3 * (SHORT + GAP);
    const long1 = t >= part && t < part + LONG;
    const on = long1 || (t < part && t % (SHORT + GAP) < SHORT);
    if (on !== this.on) {
      this.on = on;
      this.blows?.end();
      this.blows = on ? world.effect('fx-jet', this, { yaw: -math.PI / 2 }) : undefined;
      if (on) audio.play('hiss', { at: this.entity, volume: long1 ? 0.9 : 0.6, pitch: long1 ? 0.8 : 1.15, near: 3, far: 26 });
    }
    const m = this.light?.mesh;
    if (m) [m.visible, m.tint] = [on, (0xbfe0f000 + (on ? Math.round(rng.range(50, 110)) : 0)) >>> 0];
    const { hero } = this.field;
    if (!on || Math.abs(hero.z - this.z) > 0.62 || hero.x < this.x - 0.4 || hero.x > this.x + 4 || hero.y > this.y + 0.75) return;
    hero.stung(8, hero.x, this.z + (hero.vz <= 0 ? -0.5 : 0.5), 7);
  }
}

/** One of the three valves: a wheel, a needle that shows the pressure, a lamp, and steam when there is too much of it. */
export class Valve {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** How far it is closed: 1 is all the way. */
  turned = 0;
  loaded = false;
  private press = 0;
  private readonly wheel: Entity;
  private readonly needle: Entity | undefined;
  private readonly lamp: Entity | undefined;
  private readonly bulb: Entity | undefined;
  private steam: Effect | undefined;
  private click = 0;

  constructor(wheel: Entity, n: number) {
    const t = wheel.transform3D;
    [this.wheel, this.x, this.y, this.z] = [wheel, t?.x ?? 0, t?.y ?? 0, t?.z ?? 0];
    [this.needle, this.lamp, this.bulb] = [world.find(`Needle ${n}`), world.find(`Signal ${n}`), world.find(`Signal bulb ${n}`)];
  }

  get done(): boolean {
    return this.turned >= 1;
  }

  /** Somebody turns it: for so many seconds of a step. */
  turn(dt: number, seconds: number): void {
    this.turned = Math.min(1, this.turned + dt / seconds);
    this.click -= dt;
    if (this.click <= 0) {
      this.click = 0.42;
      audio.play('creak', { at: this.wheel, volume: 0.45, pitch: 0.9 + this.turned * 0.5 });
    }
  }

  /** `beats`: whether the pipes knock just now, `turning`: whether somebody has his hands on it. */
  update(dt: number, turning: boolean, alarm: number): void {
    const want = this.done ? 0 : this.loaded ? 0.86 : 0.14 + alarm * 0.5;
    this.press += (want - this.press) * Math.min(1, dt * 7);
    const [w, n, l, b] = [this.wheel.animation, this.needle?.animation, this.lamp?.light, this.bulb?.mesh];
    if (w) w.speed = turning ? 1 : 0;
    if (n) {
      n.speed = 0;
      n.time = math.clamp(this.press + (this.loaded ? rng.range(-0.05, 0.05) : 0), 0.01, 0.99);
    }
    const color = this.done ? 0xcfe0ea : this.loaded ? 0xff4630 : 0x5fffc0;
    if (l) [l.color, l.intensity] = [color, this.done ? 0.35 : this.loaded ? 1.05 : 0.8];
    if (b) b.tint = ((color << 8) | 0xff) >>> 0;
    const much = this.loaded && !this.done;
    if (much && !this.steam) this.steam = world.effect('fx-leak', { x: this.x, y: 4.9, z: -75.1 }, { yaw: math.PI });
    if (!much && this.steam) {
      this.steam.end();
      this.steam = undefined;
    }
    const t = this.wheel.transform3D;
    if (t) t.x = this.x + (this.loaded && !this.done ? rng.range(-0.02, 0.02) : 0);
  }

  near(x: number, z: number): number {
    return long(x - this.x, z - this.z);
  }
}

/** The pressure goes from pipe to pipe. Three short knocks say that it is about to, and with the long one it has. */
export class Pressure {
  /** The valve that is quiet now. */
  quiet = 0;
  private t = 0;
  private knocks = 0;
  /** Seconds in which it stays, before the knocks. */
  private stay = 4.4;

  constructor(readonly valves: readonly Valve[]) {
    this.share();
  }

  private share(): void {
    this.valves.forEach((v, i) => {
      v.loaded = i !== this.quiet;
    });
  }

  /** How near the next change is: 0 far away, 1 now. */
  get alarm(): number {
    return smooth((this.t - this.stay) / 1.1);
  }

  /** True in the moment in which it moves. */
  update(dt: number): boolean {
    this.t += dt;
    const into = this.t - this.stay;
    if (into >= this.knocks * 0.36 && this.knocks < 3) {
      this.knocks += 1;
      audio.play('drum', { volume: 0.7, pitch: 1.15 });
    }
    if (into < 1.2) return false;
    audio.play('drum', { volume: 1, pitch: 0.72 });
    const left = this.valves.map((v, i) => (v.done || i === this.quiet ? -1 : i)).filter((i) => i >= 0);
    // The last one has to be quiet now and then, too: then it is loaded in between.
    const last = this.valves[this.quiet]?.done !== true && left.length === 0;
    if (last) {
      const v = this.valves[this.quiet];
      if (v) v.loaded = !v.loaded;
    } else {
      this.quiet = left[Math.floor(rng.range(0, left.length - 0.001))] ?? this.quiet;
      this.share();
    }
    [this.t, this.knocks] = [0, 0];
    this.stay = rng.range(3.4, 5);
    if (last && this.valves[this.quiet]?.loaded) this.stay = 1.4;
    return true;
  }
}
