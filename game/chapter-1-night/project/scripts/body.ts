import { type Entity, math } from 'retro32';
import { long, PI, soft, wrap } from './kit';
import { WAY } from './roots';

/** How often a second the way of a movement over the ground is written down. */
const RATE = 30;

/**
 * Somebody who stands in the world, moves and is struck. The scripts say how fast; the engine keeps them out of walls. Blows stop both sides for a few
 * steps, so that they are felt.
 */
export class Body {
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  /** What it walks with. */
  vx = 0;
  vz = 0;
  /** What a blow gave it. That dies away. */
  kx = 0;
  kz = 0;
  /** How fast it rises. */
  vy = 0;
  gravity = 24;
  ground = true;
  /** The movement that plays, how far it is in it, and how fast. */
  clip = '';
  at = 0;
  rate = 1;
  /** Whether the movement itself carries it over the ground. */
  rooted = false;
  /** Steps for which it stands still because a blow landed. */
  still = 0;
  /** Pressed aside by somebody who stands too near, in metres. */
  asideX = 0;
  asideZ = 0;
  /** Steps in which the floor is not asked: it has just jumped. */
  private rising = 0;

  constructor(
    readonly entity: Entity,
    readonly figure: string,
    readonly size: number,
    readonly radius: number,
    readonly tall: number,
  ) {
    const c = entity.controller3D;
    if (c) [c.enabled, c.acceleration, c.gravity, c.maxFallSpeed] = [false, 0, 0, 60];
    this.read();
    this.yaw = entity.transform3D?.yaw ?? 0;
  }

  /** Where it is after the last step. */
  read(): void {
    const [me, c] = [this.entity.transform3D, this.entity.controller3D];
    if (!me) return;
    [this.x, this.y, this.z] = [me.x, me.y, me.z];
    if (this.rising > 0) {
      if (this.still <= 0) this.rising -= 1;
    } else if (c) this.ground = c.grounded;
    if (this.ground && this.vy < 0) this.vy = 0;
  }

  put(x: number, y: number, z: number, yaw: number): void {
    this.entity.teleport(x, y, z);
    [this.x, this.y, this.z, this.yaw] = [x, y, z, yaw];
    [this.vx, this.vz, this.kx, this.kz, this.vy] = [0, 0, 0, 0, 0];
    const me = this.entity.transform3D;
    if (me) me.yaw = yaw;
  }

  /** Goes over to a movement and starts it from `from` seconds, also when it is that one already. */
  play(clip: string, rate = 1, blend = 0.12, from = 0): void {
    const a = this.entity.animation;
    if (!a) return;
    a.blend = blend;
    if (a.clip === clip) this.entity.playAnimation(clip);
    else a.play(clip);
    a.time = from;
    [this.clip, this.at, this.rate, this.rooted] = [clip, from, rate, false];
    a.speed = rate;
  }

  /** The same for walking and standing: goes on when it plays already. */
  go(clip: string, rate = 1, blend = 0.16): void {
    this.rate = rate;
    if (this.clip === clip) return;
    const a = this.entity.animation;
    if (!a) return;
    a.blend = blend;
    a.play(clip);
    [this.clip, this.at, this.rooted] = [clip, 0, false];
  }

  leap(speed: number): void {
    [this.vy, this.ground, this.rising] = [speed, false, 4];
  }

  /** Forward and to the right, as it stands. */
  get aheadX(): number {
    return -math.sin(this.yaw);
  }

  get aheadZ(): number {
    return -math.cos(this.yaw);
  }

  /** How far it is to somebody, from skin to skin. */
  gap(other: Body): number {
    const [x, z] = [other.x - this.x, other.z - this.z];
    return math.sqrt(x * x + z * z) - this.radius - other.radius;
  }

  /** How far it would have to turn to look at a place. */
  off(x: number, z: number): number {
    return wrap(math.atan2(this.x - x, this.z - z) - this.yaw);
  }

  /** The way that the movement goes between two of its moments, in metres to the right and ahead. */
  way(from: number, to: number): readonly [number, number] {
    const w = WAY[this.figure]?.[this.clip];
    if (!w) return [0, 0];
    const read = (t: number, k: number): number => {
      const last = w.length / 2 - 1;
      const f = math.clamp(t * RATE, 0, last);
      const i = Math.min(Math.floor(f), last - 1);
      return math.lerp(w[i * 2 + k] ?? 0, w[i * 2 + 2 + k] ?? 0, f - i) * this.size;
    };
    return [-(read(to, 0) - read(from, 0)), read(to, 1) - read(from, 1)];
  }

  /** Where it may be, as the place sees it: asked for every step before it is done, so that nobody trembles at a border. */
  keeps: ((x: number, z: number) => readonly [number, number]) | undefined;

  /** Does the step: called once, after everything that this body decided. */
  move(dt: number): void {
    const [c, a, me] = [this.entity.controller3D, this.entity.animation, this.entity.transform3D];
    if (!c || !a || !me) return;
    me.yaw = this.yaw;
    if (this.still > 0) {
      this.still -= 1;
      a.speed = 0;
      [c.velocityX, c.velocityY, c.velocityZ] = [0, 0, 0];
      return;
    }
    a.speed = this.rate;
    let [x, z] = [this.vx + this.kx, this.vz + this.kz];
    if (this.rooted) {
      const [side, on] = this.way(this.at, this.at + this.rate * dt);
      const [s, k] = [math.sin(this.yaw), math.cos(this.yaw)];
      x += (k * side - s * on) / dt;
      z += (-s * side - k * on) / dt;
    }
    this.at += this.rate * dt;
    const press = 0.3 / dt;
    x += this.asideX * press;
    z += this.asideZ * press;
    [this.asideX, this.asideZ] = [0, 0];
    if (this.keeps) {
      const own = long(x, z) * dt;
      const [tx, tz] = this.keeps(this.x + x * dt, this.z + z * dt);
      const [ox, oz] = [tx - this.x, tz - this.z];
      // Whoever has got far out comes back quickly, and does not jump.
      const far = long(ox, oz);
      const much = Math.min(1, Math.max(own, 0.12) / Math.max(far, 0.0001)) / dt;
      [x, z] = [ox * much, oz * much];
    }
    if (this.ground) this.vy = 0;
    else this.vy = Math.max(this.vy - this.gravity * dt, -26);
    [c.velocityX, c.velocityY, c.velocityZ] = [x, this.ground ? -4 : this.vy, z];
    const less = 1 - soft(7, dt);
    this.kx *= less;
    this.kz *= less;
  }
}

/** Nobody stands inside somebody else: both give way, the lighter one more. */
export function apart(a: Body, b: Body, share: number): void {
  if (a.y > b.y + b.tall * 0.8 || b.y > a.y + a.tall * 0.8) return;
  let [x, z] = [b.x - a.x, b.z - a.z];
  let far = math.sqrt(x * x + z * z);
  const want = a.radius + b.radius;
  if (far >= want) return;
  if (far < 0.01) [x, z, far] = [math.sin(a.yaw + PI / 2), math.cos(a.yaw + PI / 2), 1];
  const by = want - far;
  a.asideX -= (x / far) * by * share;
  a.asideZ -= (z / far) * by * share;
  b.asideX += (x / far) * by * (1 - share);
  b.asideZ += (z / far) * by * (1 - share);
}
