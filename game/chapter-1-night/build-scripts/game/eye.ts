import { type Entity, math, physics, world } from 'retro32';
import type { Field } from './field';
import { bearing, long, PI, soft, turned, wrap } from './kit';
import { ThinThings } from './thin';

const WALLS = 1;
/** How far the view may go up and down. */
const LOWEST = -0.5;
const HIGHEST = 1.05;
/** With a wall behind, it may look down as steeply as this. */
const STEEP = 1.1;
/** Nearer than this he fills the picture, and nothing else is seen. */
const TIGHT = 2.8;
/** How far it goes to the side of him in a fight, to have room. */
const LEANS = [0.2, 0.5, 0.8, 1.1, 1.4] as const;

export interface Still {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
  readonly pitch: number;
  readonly fov: number;
}
type Place = readonly [number, number, number];

/** A view from one place to another; between two of them when `much` says so. */
export function view(from: Place, to: Place, fov: number, then?: readonly [Place, Place, number], much = 0): Still {
  const mix = (a: number, b: number | undefined): number => a + ((b ?? a) - a) * much;
  const [x, y, z] = [mix(from[0], then?.[0][0]), mix(from[1], then?.[0][1]), mix(from[2], then?.[0][2])];
  const [tx, ty, tz] = [mix(to[0], then?.[1][0]), mix(to[1], then?.[1][1]), mix(to[2], then?.[1][2])];
  return { x, y, z, yaw: bearing(tx - x, tz - z), pitch: math.atan2(y - ty, long(tx - x, tz - z)), fov: mix(fov, then?.[2]) };
}

/**
 * The camera behind him. The player turns it; when they do not, it helps: it looks along the way that he goes, and in a fight it keeps in view who
 * wants something from him. It never goes through a wall.
 */
export class Eye {
  yaw = 0;
  pitch = 0.2;
  /** How far it is away, and how far it wants to be. */
  far = 4.4;
  /** Set by a scene: a place that it should look at, and how much. */
  watch: { x: number; y: number; z: number; much: number } | undefined;
  /** Something that is about to happen: it turns there by itself, unless the player turns it. */
  glance: { readonly x: number; readonly z: number } | undefined;
  /** A view that stands still, behind a page: where it is, and which way it looks. */
  still: Still | undefined;
  /** A street between two rows of houses along x: from this z to that one it stays in it, and does not go under their arches. */
  street: readonly [number, number] | undefined;
  /** Added to the distance: a boss is big. */
  back = 0;
  /** The opening of the view, in radians. */
  fov = 0.9;
  private wide = 0;
  /** With a wall at his back it goes up and looks down on him, instead of into his neck. */
  private lift = 0;
  /** Beside which of his shoulders it stands in a fight, in radians, so that no wall is behind it. */
  private lean = 0.2;
  private asked = 0;
  private x = 0;
  private y = 0;
  private z = 0;
  /** Seconds since the player turned it by hand. */
  private idle = 9;
  private lockSide = 1;
  private round: { x: number; z: number; r: number } | undefined;
  private readonly light = world.find('Light of the eye');
  private readonly thin = new ThinThings();

  constructor(
    private readonly entity: Entity | undefined,
    private readonly camera: Entity | undefined,
    private readonly field: Field,
  ) {}

  /** The room is round: it stays inside the circle. */
  within(x: number, z: number, r: number): void {
    this.round = { x, z, r };
  }

  /** Behind him at once, for the beginning and after a scene. */
  settle(yaw: number, pitch = 0.18): void {
    const h = this.field.hero;
    [this.yaw, this.pitch, this.x, this.y, this.z, this.idle] = [yaw, pitch, h.x, h.y + 1.5, h.z, 9];
    this.show(this.far);
  }

  /** The view opens for a moment, as if the air were pulled away. */
  push(much: number): void {
    this.wide = Math.max(this.wide, much);
  }

  /** Whether something can be seen in the picture, and on which side it is when it cannot: -1 left, 1 right, 0 in view. */
  side(x: number, z: number): number {
    const back = this.far;
    const [cx, cz] = [this.x + math.sin(this.yaw) * back, this.z + math.cos(this.yaw) * back];
    const off = wrap(bearing(x - cx, z - cz) - this.yaw);
    return Math.abs(off) < 0.62 ? 0 : off > 0 ? -1 : 1;
  }

  update(dt: number): void {
    const { hero, locked, pad, foes, fighting } = this.field;
    if (this.still) {
      const s = this.still;
      [this.yaw, this.pitch, this.fov, this.wide] = [s.yaw, s.pitch, s.fov, 0];
      this.lift = 0;
      const k = math.cos(s.pitch);
      [this.x, this.y, this.z] = [s.x - math.sin(s.yaw) * k, s.y - math.sin(s.pitch), s.z - math.cos(s.yaw) * k];
      this.show(1);
      return;
    }
    const looked = Math.abs(pad.lookX) + Math.abs(pad.lookY) > 0.02;
    this.idle = looked ? 0 : this.idle + dt;
    this.yaw = wrap(this.yaw - (pad.lookX * PI) / 180);
    this.pitch = math.clamp(this.pitch - (pad.lookY * PI) / 180, LOWEST, HIGHEST);
    const speed = long(hero.vx, hero.vz);

    // Where it looks: over his shoulder, or between him and whom he means.
    let [tx, ty, tz] = [hero.x + math.cos(this.yaw) * 0.22, hero.y + 1.5, hero.z - math.sin(this.yaw) * 0.22];
    let want = 4.2;
    if (locked) {
      const [x, z] = [locked.x - hero.x, locked.z - hero.z];
      const gap = Math.max(0.1, long(x, z));
      // The nearer it has to come, the more it looks at him alone: otherwise he falls out of the picture.
      const on = Math.min(gap * 0.42, 2.6) * math.clamp((this.far - 1.5) / 2.7, 0, 1);
      tx += (x / gap) * on;
      tz += (z / gap) * on;
      ty = math.lerp(ty, (hero.y + locked.y) / 2 + locked.tall * 0.62, 0.5);
      want = math.clamp(4.3 + gap * 0.3 + locked.tall * 0.35, 4.6, 8.2);
      const to = bearing(x, z);
      const off = wrap(this.yaw - to);
      if (Math.abs(off) > 0.12) this.lockSide = off > 0 ? 1 : -1;
      const pull = this.idle > 0.5 ? soft(gap < 1.6 ? 2 : 4.6, dt) : 0;
      this.asked -= 1;
      if (this.asked <= 0) [this.asked, this.lean] = [8, this.open(to, want)];
      this.yaw = wrap(this.yaw + wrap(to + this.lean - this.yaw) * pull);
      const down = math.clamp(0.24 - (locked.y - hero.y) * 0.09, -0.1, 0.4);
      if (this.idle > 0.9) this.pitch += (down - this.pitch) * soft(2.2, dt);
    } else if (fighting) {
      // How far they stand apart says how much has to be in the picture.
      let [sx, sz, all, widest] = [0, 0, 0, 0];
      for (const f of foes) {
        if (!f.solid) continue;
        const gap = hero.gap(f);
        if (gap > 14) continue;
        const heavy = (f.threat ? 3 : 1) / (1.5 + gap);
        sx += (f.x - hero.x) * heavy;
        sz += (f.z - hero.z) * heavy;
        all += heavy;
        widest = Math.max(widest, Math.min(gap, 9));
      }
      want = 4.7 + widest * 0.16;
      if (all > 0 && this.idle > 1.6 && long(sx, sz) > 0.3) {
        const off = wrap(bearing(sx, sz) - this.yaw);
        if (Math.abs(off) > 0.5) this.yaw = wrap(this.yaw + (off - Math.sign(off) * 0.5) * soft(1.5, dt));
      }
      if (this.idle > 2) this.pitch += (0.26 - this.pitch) * soft(0.8, dt);
      // A wall is at its back: it goes to the side on which there is room.
      if (this.idle > 1.2 && this.far < TIGHT + 0.6) {
        const [one, other] = [this.room(want, this.pitch, this.yaw + 0.5), this.room(want, this.pitch, this.yaw - 0.5)];
        if (Math.abs(one - other) > 0.2) this.yaw = wrap(this.yaw + Math.sign(one - other) * soft(1.3, dt) * 0.8);
      }
    } else if (this.idle > 1 && speed > 1) {
      const off = wrap(bearing(hero.vx, hero.vz) - this.yaw);
      this.yaw = wrap(this.yaw + math.sin(off) * dt * 1.15 * Math.min(1, speed / 5));
      if (this.idle > 2.5) this.pitch += (0.17 - this.pitch) * soft(0.7, dt);
    }
    if (this.glance && this.idle > 0.5) {
      const off = wrap(bearing(this.glance.x - hero.x, this.glance.z - hero.z) - this.yaw);
      if (Math.abs(off) > 0.3) this.yaw = wrap(this.yaw + (off - Math.sign(off) * 0.3) * soft(4.2, dt));
    }
    if (this.watch) {
      const w = this.watch;
      const off = wrap(bearing(w.x - hero.x, w.z - hero.z) - this.yaw);
      this.yaw = wrap(this.yaw + off * soft(3 * w.much, dt));
      ty += (w.y - ty) * 0.3 * w.much;
    }
    want += this.back;
    // Between two rows of houses it never stands under their arches, also when he does.
    if (this.street) tz = math.clamp(tz, this.street[0], this.street[1]);
    const near = hero.doing === 'step' ? 24 : 15;
    this.x += (tx - this.x) * soft(near, dt);
    this.z += (tz - this.z) * soft(near, dt);
    this.y += (ty - this.y) * soft(hero.ground ? 9 : 5, dt);
    // Nothing may stand between it and him.
    let free = this.room(want, this.pitch + this.lift);
    let most = 0;
    if (this.room(want, this.pitch) < TIGHT) {
      // The lowest place above from which he can be seen whole; if there is none, the best of them.
      let best = 0;
      for (const up of [0.25, 0.5, 0.75, 1]) {
        if (this.pitch + up > STEEP) break;
        const is = this.room(want, this.pitch + up);
        if (is > best + 0.15) [best, most] = [is, up];
        if (is >= TIGHT) break;
      }
    }
    this.lift += (most - this.lift) * soft(most > this.lift ? 7 : 2.5, dt);
    free = Math.min(free, this.room(want, this.pitch + this.lift));
    // What the distance lacks, the opening of the view gives.
    this.wide = Math.max(this.wide, math.clamp((TIGHT - this.far) * 0.16, 0, 0.26));
    if (free < this.far) this.far += (free - this.far) * soft(26, dt);
    else this.far += (Math.min(free, want) - this.far) * soft(3.2, dt);
    this.wide += (0 - this.wide) * soft(5, dt);
    this.show(this.far);
    const [bx, , bz] = this.back3();
    this.thin.update(this.x + bx * this.far, this.z + bz * this.far, hero.x, hero.z, locked ?? foes.find((f) => f.solid && hero.gap(f) < 4));
  }

  /** Beside the line to whom he means: as near to it as there is room for a whole picture. Stays where it is as long as that is good. */
  private open(to: number, want: number): number {
    const enough = Math.min(want, 4);
    if (this.room(want, this.pitch, to + this.lean) >= enough && Math.sign(this.lean) === this.lockSide) return this.lean;
    let [best, most] = [this.lockSide * 0.2, 0];
    for (const off of LEANS) {
      for (const side of [this.lockSide, -this.lockSide]) {
        const is = this.room(want, this.pitch, to + side * off);
        if (is >= enough) return side * off;
        if (is > most + 0.4) [best, most] = [side * off, is];
      }
    }
    return best;
  }

  /** How far it can go back from where it looks at. */
  private room(want: number, pitch: number, yaw = this.yaw): number {
    const [cx, cy, cz] = this.back3(pitch, yaw);
    let free = want;
    const from = { x: this.x, y: this.y, z: this.z };
    for (const lean of [0, 0.09, -0.09]) {
      const [s, k] = [math.sin(lean), math.cos(lean)];
      const way = { x: cx * k + cz * s, y: cy, z: cz * k - cx * s };
      const hit = physics.raycast3D(from, way, { maxDistance: want + 0.4, mask: WALLS });
      if (hit) free = Math.min(free, Math.max(0.7, hit.distance - 0.35));
    }
    const s = this.street;
    if (s) {
      if (cz > 0.01) free = Math.min(free, Math.max(0.9, (s[1] + 0.15 - this.z) / cz));
      else if (cz < -0.01) free = Math.min(free, Math.max(0.9, (s[0] - 0.15 - this.z) / cz));
    }
    const r = this.round;
    if (r) {
      // Where the line leaves the circle.
      const [px, pz] = [this.x - r.x, this.z - r.z];
      const [a, b, c] = [cx * cx + cz * cz, px * cx + pz * cz, px * px + pz * pz - r.r * r.r];
      const d = b * b - a * c;
      if (a > 0.0001 && d > 0) free = Math.min(free, Math.max(0.7, (-b + math.sqrt(d)) / a));
    }
    return free;
  }

  private back3(pitch = this.pitch + this.lift, yaw = this.yaw): readonly [number, number, number] {
    const k = math.cos(pitch);
    return [math.sin(yaw) * k, math.sin(pitch), math.cos(yaw) * k];
  }

  private show(far: number): void {
    const [me, cam] = [this.entity?.transform3D, this.camera?.camera3D];
    if (!me || !cam) return;
    const [x, y, z] = this.back3();
    [me.x, me.y, me.z] = [this.x, this.y, this.z];
    [cam.offsetX, cam.offsetY, cam.offsetZ] = [x * far, Math.max(y * far, 0.25 - this.y), z * far];
    cam.fovY = math.clamp(this.fov + this.wide, 0.3, 1.8);
    // A light that goes with the view, so that whoever is near can be read against the dark.
    const l = this.light?.transform3D;
    if (l) [l.x, l.y, l.z] = [this.x + x * 1.6, this.y + 1.5, this.z + z * 1.6];
  }

  /** Where the camera itself is. */
  get place(): { x: number; z: number } {
    const [x, , z] = this.back3();
    return { x: this.x + x * (this.still ? 1 : this.far), z: this.z + z * (this.still ? 1 : this.far) };
  }

  /** The place at which it looks, for what is in the air there. */
  get middle(): { x: number; z: number } {
    const on = this.still ? 4 : 0.5;
    return { x: this.x - math.sin(this.yaw) * on, z: this.z - math.cos(this.yaw) * on };
  }

  /** Where a place of the world is in the picture, which is 960 wide and 540 high. What is not in it is put at the edge where one has to turn to. */
  picture(x: number, y: number, z: number): { x: number; y: number; out: boolean } {
    const [px, py, deep] = this.spot(x, y, z);
    if (deep < 0.3) return { x: px < 480 ? 40 : 920, y: 300, out: true };
    const at = { x: math.clamp(px, 40, 920), y: math.clamp(py, 124, 380) };
    return { ...at, out: at.x !== px };
  }

  /** The same without the edge, and how far before the camera it is. */
  spot(x: number, y: number, z: number): readonly [number, number, number] {
    const [bx, by, bz] = this.back3();
    const [dx, dy, dz] = [x - this.x - bx * this.far, y - this.y - by * this.far, z - this.z - bz * this.far];
    const [s, k] = [math.sin(this.yaw), math.cos(this.yaw)];
    const deep = -(dx * bx + dy * by + dz * bz);
    const right = dx * k - dz * s;
    const up = -(dx * s + dz * k) * math.sin(this.pitch + this.lift) + dy * math.cos(this.pitch + this.lift);
    const half = math.clamp(this.fov + this.wide, 0.3, 1.8) / 2;
    const size = (270 * math.cos(half)) / math.sin(half) / Math.max(0.3, Math.abs(deep));
    return [480 + right * size, 270 - up * size, deep];
  }

  /** Turns by itself towards somebody who has just been locked on. */
  meet(x: number, z: number): void {
    const h = this.field.hero;
    this.lockSide = wrap(this.yaw - bearing(x - h.x, z - h.z)) >= 0 ? 1 : -1;
    this.idle = 9;
    this.yaw = turned(this.yaw, bearing(x - h.x, z - h.z), 0.12);
  }
}
