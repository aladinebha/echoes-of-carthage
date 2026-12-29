import { type Entity, math, rng, world } from 'retro32';
import type { Body } from './body';
import { bearing, long, turned } from './kit';

/** How fast their feet go in the movement as it was made. */
const NATURAL = 1.3;
const [WEST, EAST] = [205, -236];
/** Where the story begins, the middle of the avenue belongs to the two of them: the others turn round before it. */
const FIRST = -206;
const end = (lane: number): number => (Math.abs(lane) < 5 ? FIRST : EAST);

interface Passer {
  readonly e: Entity;
  x: number;
  z: number;
  /** 1 walks to the west, -1 to the east. */
  way: number;
  readonly lane: number;
  readonly speed: number;
  yaw: number;
  aside: number;
  gone: boolean;
}

/** Everybody who is out this evening and has nothing to do with the story: they walk up and down the avenue, step aside, and run when there is a reason. */
export class Crowd {
  private readonly all: Passer[] = [];
  /** Where they run from. */
  private fear: { x: number; z: number } | undefined;

  constructor(private readonly hero: Body) {
    for (let i = 1; i < 60; i += 1) {
      const e = world.find(`Passer ${i}`);
      const t = e?.transform3D;
      if (!e || !t) break;
      const p: Passer = {
        e,
        x: t.x,
        z: t.z < end(t.x) ? 2 * end(t.x) - t.z : t.z,
        way: i % 2 ? -1 : 1,
        lane: t.x,
        speed: rng.range(1.05, 1.5),
        yaw: t.yaw,
        aside: 0,
        gone: false,
      };
      this.all.push(p);
      if (e.animation) e.animation.speed = p.speed / NATURAL;
    }
  }

  /** Something has happened there: whoever can see it runs away from it. */
  flee(x: number, z: number): void {
    this.fear = { x, z };
    for (const p of this.all) if (p.e.animation) p.e.animation.speed = 2.5;
  }

  /** Nobody is out any more. */
  empty(): void {
    for (const p of this.all) this.away(p);
  }

  private away(p: Passer): void {
    p.gone = true;
    p.e.teleport(p.x, -30, p.z);
  }

  update(dt: number): void {
    const { hero, fear } = this;
    for (const p of this.all) {
      if (p.gone) continue;
      const [hx, hz] = [p.x - hero.x, p.z - hero.z];
      const near = long(hx, hz);
      let speed = p.speed;
      if (fear) {
        speed = 3.6;
        p.way = p.z > fear.z ? 1 : -1;
        if (near > 46) {
          this.away(p);
          continue;
        }
      } else if (p.z > WEST) p.way = -1;
      else if (p.z < end(p.lane)) p.way = 1;
      // They go round him, and do not walk through him.
      const ahead = (hero.z - p.z) * p.way;
      const want = ahead > -0.4 && ahead < 3 && Math.abs(hero.x - p.lane) < 0.9 ? (p.lane >= hero.x ? 0.95 : -0.95) : 0;
      p.aside += math.clamp(want - p.aside, -1.6 * dt, 1.6 * dt);
      const x = p.lane + p.aside;
      const dx = x - p.x;
      [p.x, p.z] = [x, p.z + p.way * speed * dt];
      if (near < 0.55 && near > 0.01) [p.x, p.z] = [p.x + (hx / near) * (0.55 - near), p.z + (hz / near) * (0.55 - near)];
      p.yaw = turned(p.yaw, bearing(dx / Math.max(dt, 0.001), p.way * speed), dt * 5);
      const t = p.e.transform3D;
      if (t) [t.x, t.z, t.yaw] = [p.x, p.z, p.yaw];
    }
  }
}

/** Somebody who leaves in a hurry, one place after the other. */
export class Runner {
  private at = 0;

  constructor(
    private readonly e: Entity,
    private readonly way: readonly (readonly [number, number])[],
    private readonly speed = 3.8,
  ) {
    const [x, z] = way[0] ?? [0, 0];
    e.teleport(x, 0.05, z);
    if (e.animation) e.animation.speed = 2.6;
    e.playAnimation('walk');
  }

  update(dt: number): void {
    const [t, to] = [this.e.transform3D, this.way[this.at]];
    if (!t || !to) return;
    const [x, z] = [to[0] - t.x, to[1] - t.z];
    const far = long(x, z);
    if (far < 0.2) {
      this.at += 1;
      if (this.at >= this.way.length) this.e.teleport(t.x, -30, t.z);
      return;
    }
    const step = Math.min(far, this.speed * dt);
    [t.x, t.z, t.yaw] = [t.x + (x / far) * step, t.z + (z / far) * step, turned(t.yaw, bearing(x, z), dt * 9)];
  }
}

interface Car {
  readonly e: Entity;
  readonly lane: number;
  readonly way: number;
  z: number;
  speed: number;
}

/** The cars on both roads of the avenue. They brake for him, and for each other. */
export class Traffic {
  private readonly all: Car[] = [];
  /** They stand still: the road is closed. */
  closed = false;

  constructor(private readonly hero: Body) {
    for (let i = 1; i < 40; i += 1) {
      const e = world.find(`Car ${i}`);
      const t = e?.transform3D;
      if (e && t) this.all.push({ e, lane: t.x, way: t.x < 0 ? 1 : -1, z: t.z, speed: 0 });
    }
  }

  update(dt: number): void {
    const { hero } = this;
    for (const c of this.all) {
      let free = this.closed ? 0 : 40;
      const front = c.z + c.way * 2.4;
      const him = (hero.z - front) * c.way;
      if (Math.abs(hero.x - c.lane) < 1.7 && him > -4 && him < 16) free = Math.min(free, him - 2);
      for (const o of this.all) {
        const gap = (o.z - c.z) * c.way;
        if (o !== c && o.lane === c.lane && gap > 0) free = Math.min(free, gap - 7);
      }
      const want = math.clamp(free * 0.9, 0, 8.5);
      c.speed += math.clamp(want - c.speed, -9 * dt, 2.6 * dt);
      c.z += c.way * c.speed * dt;
      if (c.way > 0 && c.z > 235) c.z = -262;
      if (c.way < 0 && c.z < -262) c.z = 235;
      const t = c.e.transform3D;
      if (t) t.z = c.z;
      // Nobody walks into a car.
      const [x, z] = [hero.x - c.lane, hero.z - c.z];
      if (Math.abs(x) < 1.2 && Math.abs(z) < 2.4 && hero.y < 1.2) hero.asideX += (x < 0 ? -1 : 1) * (1.2 - Math.abs(x)) * 0.5;
    }
  }

  /** Nobody drives here any more. */
  empty(): void {
    this.closed = true;
    for (const c of this.all) if (c.z > 60 && c.z < 215) [c.z, c.speed] = [-300, 0];
  }
}
