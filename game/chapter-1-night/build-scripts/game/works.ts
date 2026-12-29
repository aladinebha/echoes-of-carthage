import { audio, type Entity, math, world } from 'retro32';
import type { Body } from './body';
import type { Field, Thing } from './field';
import { long, smooth, soft } from './kit';
import type { Blow } from './moves';

/** Where the three channels come in, in radians: south-east, north, south-west. (hall.py has the same numbers.) */
const WAYS = [0.95993, 3.14159, 5.32325] as const;
/** From where to where a channel can be used, from the middle of the hall. */
const FIRST = 8.6;
const LAST = 19.5;

/** One of the three channels: how much water it has, and how red it is. */
export class Channel {
  /** Which way it goes from the middle. */
  readonly wayX: number;
  readonly wayZ: number;
  /** 0: dry. 1: full. */
  much = 0;
  /** What it shall come to. */
  full = 0;
  red = 0;
  private t = 0;
  private readonly water: Entity | undefined;
  private readonly light: Entity | undefined;
  private readonly lamp: Entity | undefined;

  constructor(readonly i: number) {
    const a = WAYS[i] ?? 0;
    [this.wayX, this.wayZ, this.t] = [math.sin(a), math.cos(a), i * 2];
    this.water = world.find(`Channel ${i + 1}`);
    this.light = world.find(`Channel light ${i + 1}`);
    this.lamp = world.find(`Channel lamp ${i + 1}`);
  }

  /** The place on it that is nearest to another place. */
  near(x: number, z: number): readonly [number, number] {
    const on = math.clamp(x * this.wayX + z * this.wayZ, FIRST, LAST);
    return [this.wayX * on, this.wayZ * on];
  }

  update(dt: number): void {
    this.t += dt;
    this.much += (this.full - this.much) * soft(0.9, dt);
    const [w, l, p] = [this.water?.transform3D, this.light, this.lamp?.light];
    const y = -0.42 + this.much * 0.36;
    if (w) w.y = y;
    const [t, m] = [l?.transform3D, l?.mesh];
    if (t) t.y = y + 0.03;
    const beat = 0.75 + 0.25 * math.sin(this.t * 2.1);
    const r = this.red;
    if (m) m.tint = (((r > 0.02 ? 0xff3a20 : 0x4fb0e8) << 8) | Math.round(math.clamp(Math.max(r * 235, this.much * 90 * beat), 0, 255))) >>> 0;
    if (p) [p.color, p.intensity] = [r > 0.02 ? 0xff4a30ff : 0x5fc0ffff, Math.max(r * 2.2, this.much * 0.7 * beat)];
  }
}

/** A wheel that has rusted in its place: three light blows loosen it, or a light one and a heavy one. */
export class Sluice implements Thing {
  readonly x: number;
  readonly z: number;
  readonly radius = 0.45;
  loose = false;
  private blows = 0;
  private readonly wheel: Entity | undefined;

  constructor(
    readonly entity: Entity,
    private readonly field: Field,
    i: number,
    /** The height of the floor on which it stands. */
    readonly y: number,
    private readonly opens: () => void,
  ) {
    const t = entity.transform3D;
    [this.x, this.z] = [t?.x ?? 0, t?.z ?? 0];
    this.wheel = world.find(`Sluice turn ${i}`);
    const a = this.wheel?.animation;
    if (a) a.speed = 0;
  }

  get ready(): boolean {
    return !this.loose && this.field.hero.y > this.y - 0.6;
  }

  struck(blow: Blow, _by: Body): void {
    this.blows += blow.kind === 'light' ? 1 : 2;
    const { fx } = this.field;
    fx.sparks(this.x, this.y + 1.1, this.z, 18);
    fx.dust(this.x, this.y + 0.9, this.z, 5);
    audio.play('clang', { at: this.entity, volume: 0.9, pitch: 0.7 + this.blows * 0.08 });
    if (this.blows < 3) {
      const a = this.wheel?.animation;
      if (a) a.speed = 1;
      this.wheel?.playAnimation('shakes');
      return;
    }
    this.open();
    this.opens();
  }

  /** Turns, from now on. */
  open(): void {
    this.loose = true;
    const a = this.wheel?.animation;
    if (!a) return;
    a.speed = 1;
    a.play('turns');
  }
}

/** What holds the Herald: a knot of red light at the head of a channel, and a line from it to the ring. */
export class Knot implements Thing {
  readonly x: number;
  readonly z: number;
  readonly radius = 0.6;
  /** It is there, and holds. */
  tied = false;
  private life = 0;
  private t = 0;
  private hurt = 0;
  private readonly glow: Entity | undefined;
  private readonly tie: Entity | undefined;

  constructor(
    private readonly channel: Channel,
    private readonly field: Field,
  ) {
    const n = channel.i + 1;
    [this.x, this.z] = [channel.wayX * 21.3, channel.wayZ * 21.3];
    this.glow = world.find(`Knot of ${n} lamp`);
    this.tie = world.find(`Tie ${n}`);
  }

  get ready(): boolean {
    return this.tied;
  }

  ties(life: number): void {
    [this.tied, this.life, this.hurt] = [true, life, 0];
    this.channel.full = 1;
  }

  struck(blow: Blow, _by: Body): void {
    const { fx } = this.field;
    this.life -= blow.harm;
    this.hurt = 1;
    fx.star(this.x * 0.97, 1.5, this.z * 0.97, 1.5, 0xff8a70ff);
    fx.sparks(this.x * 0.97, 1.5, this.z * 0.97, 12);
    audio.play('hit-glass', { at: { x: this.x, y: 1.5, z: this.z }, volume: 0.9, pitch: 0.8 });
    if (this.life > 0) return;
    this.cut();
  }

  cut(): void {
    this.tied = false;
    const { fx, style } = this.field;
    world.effect('fx-snaps', { x: this.x * 0.95, y: 1.5, z: this.z * 0.95 });
    fx.glass(this.x * 0.95, 1.4, this.z * 0.95, 40);
    fx.flash(this.x * 0.9, 1.6, this.z * 0.9, 0xff6a50ff, 4, 0.5);
    fx.shake(0.14, 0.5);
    audio.play('shatter', { volume: 1, pitch: 0.8 });
    style.add('Cut loose', 45);
  }

  update(dt: number): void {
    this.t += dt;
    this.hurt = Math.max(0, this.hurt - dt * 5);
    const [g, m, t] = [this.glow?.mesh, this.tie?.mesh, this.tie?.transform3D];
    if (g) [g.visible, g.glowStrength] = [this.tied, Math.min(4, 1.2 + this.hurt * 2 + 0.3 * math.sin(this.t * 7))];
    if (!m || !t) return;
    m.visible = this.tied;
    if (!this.tied) return;
    // A line of light flat over the water: from the knot to the ring.
    const c = this.channel;
    [t.x, t.y, t.z, t.yaw] = [c.wayX * 11, 1.2, c.wayZ * 11, math.atan2(c.wayX, c.wayZ)];
    [t.scaleX, t.scaleY, t.scaleZ] = [0.16 + 0.05 * math.sin(this.t * 13), 0.16 + 0.05 * math.sin(this.t * 13), 20];
    m.tint = (0xff4a3000 + Math.round(170 + 60 * math.sin(this.t * 9))) >>> 0;
  }
}

/** The rhythm of the ring in the middle: three short, one long. It can be seen, heard, and later felt. */
export class Beat {
  /** How strong it beats: 0 not at all. */
  much = 0;
  private t = 0;
  private flash = 0;
  private readonly floor = world.find('Hall round');
  private readonly glow = world.find('Ring glow');
  private readonly lamp = world.find('Light of the ring');
  /** Red when somebody else holds the rhythm. */
  red = false;
  /** Called at every beat; true for the long one. */
  struck: ((long: boolean) => void) | undefined;
  /** Seconds between two rounds of it. */
  pause = 3.2;

  update(dt: number): void {
    const was = this.t;
    const all = 1.5 + 0.9 + this.pause;
    this.t = (this.t + dt) % all;
    for (const [i, at] of [0, 0.5, 1, 1.5].entries()) {
      if (!(was <= at && this.t > at) && !(at === 0 && this.t < was)) continue;
      if (this.much <= 0.02) continue;
      this.flash = i === 3 ? 1.5 : 0.8;
      audio.play('drum', { at: { x: 0, y: 1, z: 0 }, near: 6, far: 45, volume: (i === 3 ? 0.75 : 0.45) * this.much, pitch: i === 3 ? 0.7 : 1 });
      this.struck?.(i === 3);
    }
    this.flash = Math.max(0, this.flash - dt * (this.flash > 0.8 ? 1.4 : 2.6));
    const s = smooth(this.flash) * this.much;
    const [f, g, l] = [this.floor?.mesh, this.glow?.mesh, this.lamp?.light];
    if (f) f.glowStrength = this.much * 0.25 + s * 1.3;
    if (g) g.tint = (((this.red ? 0xff5a40 : 0x5fd0ff) << 8) | Math.round(math.clamp(48 + s * 200, 0, 255))) >>> 0;
    if (l) [l.color, l.intensity] = [this.red ? 0xff6a4cff : 0x7fd8ffff, 0.7 + this.much * 0.3 + s * 1.1];
  }
}

/** Whether something is in a rectangle on the floor. */
export const within = (x: number, z: number, x0: number, x1: number, z0: number, z1: number): boolean => x > x0 && x < x1 && z > z0 && z < z1;

/** How far away from the middle of the hall. */
export const out = (x: number, z: number): number => long(x, z);
