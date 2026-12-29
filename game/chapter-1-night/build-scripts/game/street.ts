import { audio, type Effect, type Entity, math, rng, world } from 'retro32';
import type { Body } from './body';
import type { Field, Thing } from './field';
import { bearing, long, smooth } from './kit';
import type { Blow } from './moves';

const SLIDE: Blow = { name: 'The street helps', harm: 30, daze: 20, push: 9, lift: 3.4, stop: 6, kind: 'heavy', sound: 'hit-heavy' };
const FALL: Blow = { name: 'Timber', harm: 80, daze: 60, push: 5, lift: 3, stop: 8, kind: 'heavy', sound: 'hit-heavy' };
const CURRENT: Blow = { name: 'Live wire', harm: 7, daze: 4, push: 0, lift: 0, stop: 2, kind: 'light', sound: 'sparks' };

/** A barrier of the site. Struck, it flies over the street and takes everybody with it who stands in its way. */
export class Barrier implements Thing {
  readonly radius = 0.75;
  private readonly met = new Set<object>();
  private since = 9;

  constructor(
    private readonly entity: Entity,
    private readonly field: Field,
  ) {}

  get x(): number {
    return this.entity.transform3D?.x ?? 0;
  }

  get z(): number {
    return this.entity.transform3D?.z ?? 0;
  }

  get ready(): boolean {
    return this.since > 0.6;
  }

  struck(blow: Blow, by: Body): void {
    const [x, z] = [this.x - by.x, this.z - by.z];
    const far = Math.max(0.1, long(x, z));
    // Mostly the way in which he looks, a little the way in which it stands.
    const [wx, wz] = [by.aheadX * 0.75 + (x / far) * 0.25, by.aheadZ * 0.75 + (z / far) * 0.25];
    const speed = blow.kind === 'light' ? 8 : 12.5;
    this.entity.body3D?.push({ x: wx * speed, y: blow.kind === 'light' ? 1.6 : 3.2, z: wz * speed }, { x: wz * 4, y: rng.range(-3, 3), z: -wx * 4 });
    this.since = 0;
    this.met.clear();
    const { fx } = this.field;
    fx.sparks(this.x - (x / far) * 0.5, 0.9, this.z - (z / far) * 0.5, 12);
    audio.play('clang', { at: this.entity, volume: 0.7, pitch: 0.8 });
    audio.play('scrape', { at: this.entity, volume: 0.5 });
  }

  update(dt: number): void {
    this.since += dt;
    const b = this.entity.body3D;
    if (this.since > 3 || !b?.awake) return;
    const { hero, foes, inside } = { hero: this.field.hero, foes: this.field.foes, inside: this.field.inside.bind(this.field) };
    const [px, pz, v] = [this.x, this.z, b.velocity];
    const speed = long(v.x, v.z);
    const [x, z] = inside(px, pz, 0.5);
    // The walls of water throw it back.
    if (this.since < 2 && long(x - px, z - pz) > 0.05) b.push({ x: (x - px) * 6, y: 0, z: (z - pz) * 6 });
    if (speed < 3.5) return;
    for (const f of foes) {
      if (this.met.has(f) || !f.solid || long(f.x - px, f.z - pz) > this.radius + f.radius + 0.15) continue;
      this.met.add(f);
      if (f.take(SLIDE, hero, px - v.x, pz - v.z) === 'hit') this.field.style.add('The street helps', 38);
      b.push({ x: -v.x * 0.25, y: 0, z: -v.z * 0.25 });
    }
  }
}

/** The mast with the floodlights: two blows bring it down, along the line that lights up. */
export class Mast implements Thing {
  readonly x: number;
  readonly z: number;
  readonly radius = 0.6;
  private blows = 0;
  private t = -1;
  private readonly yaw: number;
  private readonly arm: Entity | undefined;
  private readonly line: Entity | undefined;
  private readonly lamp: Entity | undefined;
  private readonly met = new Set<object>();

  constructor(
    private readonly entity: Entity,
    private readonly field: Field,
    /** Seconds until it lies there. The movement of the thing itself takes as long. */
    private readonly falls = 1.05,
    private readonly long = 6.6,
  ) {
    const t = entity.transform3D;
    [this.x, this.z, this.yaw] = [t?.x ?? 0, t?.z ?? 0, t?.yaw ?? 0];
    this.arm = entity.find('Mast arm');
    this.line = world.find('Mast line');
    this.lamp = world.find('Light of the site');
  }

  get ready(): boolean {
    return this.blows < 2;
  }

  /** Lies there already: he has been here before. */
  get fallen(): boolean {
    return this.blows >= 2;
  }

  struck(_blow: Blow, _by: Body): void {
    this.blows += 1;
    const { fx } = this.field;
    fx.sparks(this.x, 0.9, this.z, 16);
    audio.play('clang', { at: this.entity, volume: 0.8, pitch: 0.6 });
    if (this.blows === 1) {
      this.arm?.playAnimation('shakes');
      audio.play('creak', { at: this.entity, volume: 0.6 });
      return;
    }
    this.t = 0;
    this.arm?.playAnimation('falls');
    audio.play('creak', { at: this.entity, volume: 0.9, pitch: 0.8 });
  }

  update(dt: number): void {
    const l = this.lamp?.light;
    if (l && this.blows === 1) l.intensity = rng.chance(0.12) ? 0.4 : 1.5;
    if (this.t < 0) return;
    this.t += dt;
    const m = this.line?.mesh;
    const [ax, az] = [-math.sin(this.yaw), -math.cos(this.yaw)];
    if (this.t < this.falls) {
      if (m) [m.visible, m.tint] = [true, (0xff6a4000 + Math.round(170 * (0.6 + 0.4 * math.sin(this.t * 24)))) >>> 0];
      return;
    }
    if (m) m.visible = false;
    if (this.t - dt >= this.falls) return;
    const { hero, foes, fx, style } = this.field;
    if (l) l.intensity = 0;
    audio.play('crash', { at: { x: this.x + ax * 4, y: 0.5, z: this.z + az * 4 }, volume: 1 });
    fx.shake(0.2, 0.55);
    for (let i = 1; i < 5; i += 1) fx.dust(this.x + ax * i * 1.4, 0.05, this.z + az * i * 1.4, 10);
    fx.sparks(this.x + ax * 6, 0.4, this.z + az * 6, 30);
    let many = 0;
    const under = (b: Body): boolean => {
      const [x, z] = [b.x - this.x, b.z - this.z];
      const on = x * ax + z * az;
      return on > -0.3 && on < this.long + 0.5 && Math.abs(x * az - z * ax) < 1.15 + b.radius;
    };
    for (const f of foes) {
      if (!f.solid || this.met.has(f) || !under(f)) continue;
      this.met.add(f);
      const [x, z] = [f.x - this.x, f.z - this.z];
      const on = x * ax + z * az;
      if (f.take(FALL, hero, this.x + ax * on, this.z + az * on) === 'hit') many += 1;
    }
    if (many > 0) style.add(many > 1 ? 'Timber, more than one' : 'Timber', 50 + many * 20);
  }
}

/** A cabinet full of current with a puddle in front of it. Struck, the puddle is live for some seconds: whoever stands in it can do nothing but shake. */
export class Cabinet implements Thing {
  readonly x: number;
  readonly z: number;
  readonly radius = 0.55;
  /** Where the puddle is, and how large. */
  private readonly px: number;
  private readonly pz: number;
  private readonly r = 3.1;
  private live = 0;
  private rest = 0;
  private tick = 0;
  private bite = 0;
  private t = 0;
  private readonly puddle: Entity | undefined;
  private readonly glow: Entity | undefined;

  constructor(
    private readonly entity: Entity,
    private readonly field: Field,
  ) {
    const t = entity.transform3D;
    [this.x, this.z] = [t?.x ?? 0, t?.z ?? 0];
    this.puddle = world.find('Live puddle');
    this.glow = world.find('Light of the cabinet');
    const p = this.puddle?.transform3D;
    [this.px, this.pz] = [p?.x ?? this.x, p?.z ?? this.z];
  }

  get ready(): boolean {
    return this.live <= 0 && this.rest <= 0;
  }

  struck(_blow: Blow, _by: Body): void {
    [this.live, this.rest, this.tick, this.bite] = [4.2, 15, 0, 0];
    this.field.fx.sparks(this.x, 1.1, this.z - 0.3, 26);
    audio.play('sparks', { at: this.entity, volume: 1 });
  }

  update(dt: number): void {
    const { fx, foes, hero, style } = this.field;
    const [m, l] = [this.puddle?.mesh, this.glow?.light];
    if (this.live <= 0) {
      this.rest -= dt;
      if (m) m.tint = this.rest <= 0 ? 0x4fb8ff30 : 0x4fb8ff00;
      this.t += dt;
      if (l) l.intensity = this.rest <= 0 ? 0.6 + 0.15 * math.sin(this.t * 4) : 0;
      return;
    }
    this.live -= dt;
    this.tick -= dt;
    this.bite -= dt;
    if (m) m.tint = (0x9fdcff00 + Math.round(rng.range(110, 230) * smooth(this.live * 2))) >>> 0;
    if (l) l.intensity = rng.range(0.6, 3);
    if (this.tick <= 0) {
      this.tick = rng.range(0.05, 0.14);
      const [a, d] = [rng.range(0, 6.28), rng.range(0.3, this.r)];
      fx.sparks(this.px + math.sin(a) * d, 0.1, this.pz + math.cos(a) * d, 5);
      if (rng.chance(0.35)) audio.play('spark', { at: this.puddle ?? this.entity, volume: 0.5, pitch: rng.range(0.8, 1.3) });
    }
    if (this.bite > 0) return;
    this.bite = 0.5;
    let many = 0;
    for (const f of foes) {
      if (!f.solid || !f.ground || long(f.x - this.px, f.z - this.pz) > this.r) continue;
      if (f.take(CURRENT, hero, this.px, this.pz) === 'hit') {
        many += 1;
        f.stun(1.4);
      }
    }
    if (many > 0) style.add('Live wire', 22 + many * 6);
    if (long(hero.x - this.px, hero.z - this.pz) < this.r - 0.2 && hero.ground && hero.safe <= 0 && hero.doing !== 'dodge' && hero.doing !== 'step') {
      hero.stung(6, this.px, this.pz);
    }
  }
}

/** The effects that move in a wall of water, by how wide a piece of it is. */
const FALLS = [
  ['fx-water-wall', 9.2],
  ['fx-water-round', 5.9],
  ['fx-water-door', 2.4],
] as const;

interface Wall {
  readonly e: Entity;
  readonly high: number;
  readonly at: number;
  /** What moves in it. */
  runs: Effect[];
  /** 0 while it is between the camera and him: then one looks past it. */
  seen: number;
}
type Spot = { readonly x: number; readonly z: number };

/** Walls of water that stand where the street should go on. They breathe, and what runs in them runs upwards. */
export class Waters {
  private t = 0;
  private readonly all: Wall[] = [];
  /** 1: they stand. 0: there are none. */
  much = 1;

  constructor(name = 'Water wall') {
    for (let i = 1; i < 40; i += 1) {
      const e = world.find(`${name} ${i}`);
      if (!e) break;
      this.all.push({ e, high: e.transform3D?.scaleY ?? 1, at: i * 1.7, runs: [], seen: 1 });
    }
  }

  /** What moves in a wall. A long one has several pieces next to each other. */
  private flows(w: Wall): void {
    const t = w.e.transform3D;
    if (!t) return;
    const [name, wide] = FALLS.find(([, v]) => t.scaleX >= v * 0.98) ?? FALLS[2];
    const n = Math.ceil(t.scaleX / (wide * 1.04));
    for (let i = 0; i < n; i += 1) {
      const along = (t.scaleX * (i + 0.5)) / n - t.scaleX / 2;
      w.runs.push(world.effect(name, { x: t.x + math.cos(t.yaw) * along, y: t.y, z: t.z - math.sin(t.yaw) * along }, { yaw: t.yaw }));
    }
  }

  /** Whether a wall is between two places, or right before the first of them. */
  private between(w: Wall, from: Spot, to: Spot): boolean {
    const t = w.e.transform3D;
    if (!t) return false;
    const [s, k] = [math.sin(t.yaw), math.cos(t.yaw)];
    const off = (p: Spot): number => (p.x - t.x) * s + (p.z - t.z) * k;
    const along = (p: Spot): number => (p.x - t.x) * k - (p.z - t.z) * s;
    const [a, b, half] = [off(from), off(to), t.scaleX / 2 + 0.6];
    if (a * b > 0) return Math.abs(a) < 0.4 && Math.abs(along(from)) < half;
    const q = Math.abs(a) / Math.max(0.01, Math.abs(a) + Math.abs(b));
    return Math.abs(math.lerp(along(from), along(to), q)) < half;
  }

  /** `from`: where the camera is, `to`: at whom it looks. */
  update(dt: number, from?: Spot, to?: Spot): void {
    this.t += dt;
    for (const w of this.all) {
      const [t, m] = [w.e.transform3D, w.e.mesh];
      if (!t || !m) continue;
      const past = from !== undefined && to !== undefined && this.between(w, from, to);
      w.seen = math.clamp(w.seen + (past ? -dt / 0.12 : dt / 0.35), 0, 1);
      if (this.much > 0.45 && w.seen > 0.6 && w.runs.length === 0) this.flows(w);
      if ((this.much < 0.4 || w.seen < 0.4) && w.runs.length > 0) {
        for (const r of w.runs)
          if (past) r.stop();
          else r.end();
        w.runs = [];
      }
      const a = math.sin(this.t * 0.9 + w.at) * 0.5 + math.sin(this.t * 2.3 + w.at * 2.1) * 0.3;
      t.scaleY = Math.max(0.01, w.high * this.much * (1 + a * 0.05));
      m.tint = (0xffffff00 + Math.round(math.clamp((225 + a * 26) * this.much * w.seen, 0, 255))) >>> 0;
      m.visible = this.much * w.seen > 0.01;
    }
  }
}

/** Which way somebody has to look to see somebody else. */
export const towards = (from: { x: number; z: number }, to: { x: number; z: number }): number => bearing(to.x - from.x, to.z - from.z);
