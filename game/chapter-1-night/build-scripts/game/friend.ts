import { type Entity, math, physics } from 'retro32';
import { bearing, long, soft, turned } from './kit';
import { Way } from './way';

/** Whom she follows. `ground`: whether he stands on it just now. */
interface Leader {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly ground?: boolean;
}

/** Somebody who is with him and does not fight: she stands, looks, walks to a place, or comes along behind him, always on the way that he went himself. */
export class Friend {
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  /** Whom or what she looks at when she stands. */
  look: { readonly x: number; readonly z: number } | undefined;
  /** What she does when she has nothing to do. */
  rest = 'idle';
  private to: { x: number; z: number; run: boolean } | undefined;
  private leader: Leader | undefined;
  private readonly crumbs: { x: number; y: number; z: number }[] = [];
  private speed = 0;
  private readonly way = new Way();
  private acting = 0;

  private hidden = false;
  private readonly body: Entity | undefined;

  constructor(readonly entity: Entity) {
    this.body = entity.find('Body');
    const t = entity.transform3D;
    if (t) [this.x, this.y, this.z, this.yaw] = [t.x, t.y, t.z, t.yaw];
  }

  put(x: number, y: number, z: number, yaw: number): void {
    [this.x, this.y, this.z, this.yaw, this.to, this.speed] = [x, y, z, yaw, undefined, 0];
    this.crumbs.length = 0;
    this.entity.teleport(x, y, z);
    const t = this.entity.transform3D;
    if (t) t.yaw = yaw;
  }

  goes(x: number, z: number, run = false): void {
    this.at = undefined;
    this.to = { x, z, run };
    this.leader = undefined;
  }

  follows(leader: Leader | undefined): void {
    [this.leader, this.at] = [leader, undefined];
    this.crumbs.length = 0;
    this.to = undefined;
  }

  /** Walks at somebody's side, a little ahead, wherever they go. */
  walksWith(leader: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number } | undefined): void {
    [this.at, this.leader, this.to] = [leader, undefined, undefined];
  }

  private at: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number } | undefined;

  get there(): boolean {
    return this.to === undefined;
  }

  /** Something she does once, for so many seconds. */
  act(clip: string, seconds: number, blend = 0.25): void {
    this.acting = seconds;
    this.play(clip, blend);
  }

  private play(clip: string, blend: number, speed = 1): void {
    const a = this.entity.animation;
    if (!a) return;
    a.speed = speed;
    if (a.clip === clip) return;
    a.blend = blend;
    a.play(clip);
  }

  /** Out of the way of the camera: to the side of the line from it to him, where there is room. */
  private aside(from: { readonly x: number; readonly z: number }, to: { readonly x: number; readonly z: number }): [number, number, number] {
    const [x, z] = [to.x - from.x, to.z - from.z];
    const far = Math.max(0.1, long(x, z));
    const [ux, uz] = [x / far, z / far];
    const on = (this.x - from.x) * ux + (this.z - from.z) * uz;
    const off = (this.x - from.x) * uz - (this.z - from.z) * ux;
    if (on < 0 || on > far + 0.4 || Math.abs(off) > 0.95) return [this.x, this.z, 0];
    for (const side of off >= 0 ? [1, -1] : [-1, 1]) {
      const [wx, wz] = [uz * side, -ux * side];
      const hit = physics.raycast3D({ x: this.x, y: this.y + 0.9, z: this.z }, { x: wx, y: 0, z: wz }, { maxDistance: 1.9, mask: 1 });
      const down = physics.raycast3D({ x: this.x + wx * 1.3, y: this.y + 0.9, z: this.z + wz * 1.3 }, { x: 0, y: -1, z: 0 }, { maxDistance: 1.3, mask: 1 });
      if (!hit && down) return [this.x + wx * 1.3, this.z + wz * 1.3, 1.9];
    }
    return [this.x, this.z, 0];
  }

  /** `eye`: the camera. Right before it she would be all that one sees, so she is not drawn there. */
  update(dt: number, eye?: { readonly place: { readonly x: number; readonly z: number }; readonly still: unknown }): void {
    if (eye) {
      const near = long(eye.place.x - this.x, eye.place.z - this.z) < (this.hidden ? 1.25 : 1.05) && eye.still === undefined;
      const m = this.body?.mesh;
      if (m && near !== this.hidden) [m.visible, this.hidden] = [!near, near];
    }
    this.acting -= dt;
    let [tx, tz, ty, want] = [this.x, this.z, this.y, 0];
    const l = this.leader;
    if (this.at) {
      const { x, y, z, yaw } = this.at;
      const [s, k] = [math.sin(yaw), math.cos(yaw)];
      // On the side on which she is already.
      const side = (this.x - x) * k - (this.z - z) * s >= 0 ? 1.15 : -1.15;
      [tx, tz, ty] = [x + k * side - s * 0.5, z - s * side - k * 0.5, y];
      const left = long(tx - this.x, tz - this.z);
      want = left > 0.35 ? Math.min(7.6, left * 3.2) : 0;
    } else if (l) {
      const last = this.crumbs[this.crumbs.length - 1];
      const far = !last || long(l.x - last.x, l.z - last.z) > 0.35 || Math.abs(l.y - last.y) > 0.3;
      if (far && l.ground !== false) this.crumbs.push({ x: l.x, y: l.y, z: l.z });
      while (this.crumbs.length > 1 && this.crumbs[0] && long(this.crumbs[0].x - this.x, this.crumbs[0].z - this.z) < 0.4) this.crumbs.shift();
      const [next, left] = [this.crumbs[0], long(l.x - this.x, l.z - this.z)];
      if (next && left > 2.1) [tx, tz, ty, want] = [next.x, next.z, next.y, left > 4.5 ? 5.2 : 1.6 + (left - 2.1) * 1.2];
      else if (eye && left < 4) [tx, tz, want] = this.aside(eye.place, l);
    } else if (this.to) {
      [tx, tz, want] = [this.to.x, this.to.z, this.to.run ? 4.6 : 1.5];
      const left = long(tx - this.x, tz - this.z);
      if (left < 0.15) [this.to, want] = [undefined, 0];
      else if (left > 1) {
        const [wx, wz, bent] = this.way.toward(this.x, this.y, this.z, tx, this.y, tz, dt);
        if (bent) [tx, tz] = [this.x + wx, this.z + wz];
      }
    }
    this.speed += (want - this.speed) * soft(8, dt);
    const [x, z] = [tx - this.x, tz - this.z];
    const far = long(x, z);
    if (want > 0 && far > 0.02) {
      const step = Math.min(far, this.speed * dt);
      this.x += (x / far) * step;
      this.z += (z / far) * step;
      this.yaw = turned(this.yaw, bearing(x, z), dt * 9);
    } else if (this.look) this.yaw = turned(this.yaw, bearing(this.look.x - this.x, this.look.z - this.z), dt * 4);
    // Her feet are on the ground, unless she climbs after him.
    if (ty < this.y + 0.5) {
      const under = physics.raycast3D({ x: this.x, y: this.y + 0.6, z: this.z }, { x: 0, y: -1, z: 0 }, { maxDistance: 6, mask: 1 });
      if (under && under.distance > 0.02) ty = this.y + 0.6 - under.distance;
    }
    this.y += math.clamp(ty - this.y, -5 * dt, 4 * dt);
    const t = this.entity.transform3D;
    if (t) [t.x, t.y, t.z, t.yaw] = [this.x, this.y, this.z, this.yaw];
    if (this.speed > 3) this.play('run', 0.2, this.speed / 4.2);
    else if (this.speed > 0.3) this.play('walk', 0.2, math.clamp(this.speed / 1.35, 0.7, 1.8));
    else if (this.acting <= 0) this.play(this.rest, 0.35);
  }
}
