import { audio, type Entity, math, physics, rng, world } from 'retro32';
import type { Body } from './body';
import type { Blow } from './moves';

interface Piece {
  readonly entity: Entity;
  left: number;
  seconds: number;
  from: number;
}

/** So deep under the street lies what is not needed. */
const DEEP = -80;
/** How it sounds when something of a kind falls down: a sound, how high, how loud. */
const NOISE: Readonly<Record<string, readonly [string, number, number]>> = {
  Chair: ['clang', 1.25, 0.34],
  Table: ['clang', 0.8, 0.5],
  Barrier: ['clang', 0.7, 0.7],
  Cone: ['thud', 1.5, 0.35],
  Box: ['thud', 1.1, 0.45],
  Splinter: ['hit-glass', 1.7, 0.16],
  Lump: ['splash', 0.7, 0.22],
};

/** What is loose in a place: what the enemies break into, and what stands about and is thrown over. The engine lets it fall and roll. */
export class Pieces {
  private readonly splinters = Pieces.all('Splinter');
  private readonly lumps = Pieces.all('Lump');
  private quiet = 0;

  private static all(name: string): Piece[] {
    const out: Piece[] = [];
    for (let i = 1; i < 80; i += 1) {
      const entity = world.find(`${name} ${i}`);
      if (!entity) break;
      out.push({ entity, left: 0, seconds: 1, from: 1 });
    }
    return out;
  }

  /** The one that has been lying about the longest. */
  private static next(all: Piece[]): Piece | undefined {
    let best = all[0];
    for (const p of all) if (best && p.left < best.left) best = p;
    return best;
  }

  private throws(all: Piece[], x: number, y: number, z: number, way: readonly [number, number, number], spin: number, seconds: number, size: number): void {
    const p = Pieces.next(all);
    const t = p?.entity.transform3D;
    if (!p || !t) return;
    [t.scaleX, t.scaleY, t.scaleZ] = [size, size, size];
    t.yaw = rng.range(-3, 3);
    p.entity.teleport(x, y, z);
    p.entity.body3D?.push({ x: way[0], y: way[1], z: way[2] }, { x: rng.range(-spin, spin), y: rng.range(-spin, spin), z: rng.range(-spin, spin) });
    [p.left, p.seconds, p.from] = [seconds, seconds, size];
  }

  /** Somebody of glass breaks. `x` and `z` say which way the blow went, and how hard. */
  glass(of: Body, wayX: number, wayZ: number): void {
    for (let i = 0; i < 14; i += 1) {
      const [a, up] = [rng.range(0, 6.28), rng.range(0.25, 1.65)];
      const [ox, oz] = [math.sin(a) * rng.range(0.05, 0.28), math.cos(a) * rng.range(0.05, 0.28)];
      const out = rng.range(1.2, 3.6);
      const way = [wayX * rng.range(0.4, 1.1) + math.sin(a) * out, rng.range(0.8, 4.2), wayZ * rng.range(0.4, 1.1) + math.cos(a) * out] as const;
      this.throws(this.splinters, of.x + ox, of.y + up, of.z + oz, way, 14, rng.range(4.5, 7), rng.range(0.75, 1.15));
    }
  }

  /** Somebody of mud falls to pieces, from the head down. */
  mud(of: Body, wayX: number, wayZ: number): void {
    const parts = [1.6, 1.4, 1.25, 1.2, 1, 0.85, 0.7, 0.5, 0.35, 0.2];
    for (const [i, up] of parts.entries()) {
      const a = i * 2.4 + rng.range(-0.4, 0.4);
      const off = up > 0.9 && up < 1.5 ? 0.26 : 0.12;
      const k = 0.35 + up * 0.45;
      const way = [wayX * k + math.sin(a) * rng.range(0.3, 1.5), rng.range(0.2, 1.4) + up * 0.6, wayZ * k + math.cos(a) * rng.range(0.3, 1.5)] as const;
      this.throws(this.lumps, of.x + math.sin(a) * off, of.y + up, of.z + math.cos(a) * off, way, 6, rng.range(3.2, 5), rng.range(0.6, 1.05));
    }
  }

  /** What stands before somebody who strikes flies away with the blow. */
  blow(by: Body, kind: Blow['kind']): void {
    const hard = kind === 'light' ? 3.2 : kind === 'slam' ? 8 : 6;
    const at = { x: by.x + by.aheadX * 0.55, y: by.y + 0.55, z: by.z + by.aheadZ * 0.55 };
    physics.blast(at, kind === 'slam' ? 3.4 : 1.9, hard, 0.45);
  }

  update(dt: number): void {
    for (const all of [this.splinters, this.lumps])
      for (const p of all) {
        if (p.left <= 0) continue;
        p.left -= dt;
        const t = p.entity.transform3D;
        if (!t) continue;
        if (p.left <= 0) p.entity.teleport(p.entity.id % 9, DEEP, 0);
        else if (p.left < 0.8) {
          // Glass and mud are water in the end: they go back into it.
          const much = Math.max(0.02, p.from * (p.left / 0.8));
          [t.scaleX, t.scaleY, t.scaleZ] = [much, much * 0.6, much];
        }
      }
    this.quiet -= dt;
    if (this.quiet > 0) return;
    let loudest: { name: string; speed: number; at: Entity } | undefined;
    for (const k of physics.knocks()) {
      const name = k.entity.name.split(' ')[0] ?? '';
      const [, , loud] = NOISE[name] ?? ['', 1, 0];
      if (loud > 0 && k.speed * loud > (loudest?.speed ?? 0.6)) loudest = { name, speed: k.speed * loud, at: k.entity };
    }
    const noise = loudest && NOISE[loudest.name];
    if (!loudest || !noise) return;
    audio.play(noise[0], { at: loudest.at, volume: math.clamp(loudest.speed / 5, 0.08, 0.7) * 0.9, pitch: noise[1] * rng.range(0.9, 1.12) });
    this.quiet = 0.07;
  }
}
