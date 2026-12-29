import { type Entity, world } from 'retro32';

interface Thin {
  readonly parts: Entity[];
  readonly x: number;
  readonly z: number;
  /** Half of how wide and how deep it is. */
  readonly w: number;
  readonly d: number;
  away: boolean;
}

/**
 * Lamp posts, trunks, shelters and signs: things that are too thin to stop the camera, and hide him all the same when they stand right before it. As long as one
 * is between the camera and him it is not drawn.
 */
export class ThinThings {
  private readonly all: Thin[] = [];

  constructor() {
    for (const e of world.withTag('thin')) {
      const t = e.transform3D;
      if (!t) continue;
      const [x, z] = [t.x, t.z];
      const had = this.all.find((o) => Math.abs(o.x - x) < 0.01 && Math.abs(o.z - z) < 0.01);
      if (had) had.parts.push(e);
      else {
        const [w, d] = e.name.startsWith('Shelter')
          ? [3.3, 1.1]
          : e.name.startsWith('Stop name')
            ? [1, 0.05]
            : e.name.startsWith('Clipped') || e.name.startsWith('Palm')
              ? [0.28, 0.28]
              : [0.1, 0.1];
        this.all.push({ parts: [e], x, z, w, d, away: false });
      }
    }
  }

  /** From the camera to him, and to whom he means. */
  update(x: number, z: number, toX: number, toZ: number, foe: { readonly x: number; readonly z: number } | undefined): void {
    for (const o of this.all) {
      const near = Math.abs(o.x - x) < 12 && Math.abs(o.z - z) < 12;
      if (!near && !o.away) continue;
      const room = o.away ? 0.55 : 0.3;
      const away = near && (this.between(o, x, z, toX, toZ, room) || (foe !== undefined && this.between(o, x, z, foe.x, foe.z, room)));
      if (away === o.away) continue;
      o.away = away;
      for (const e of o.parts) if (e.mesh) e.mesh.visible = !away;
    }
  }

  /** Whether the line meets the thing, with so much room round it. The last part of the line is his own place. */
  private between(o: Thin, x: number, z: number, toX: number, toZ: number, room: number): boolean {
    let [from, to] = [0, 0.86];
    for (const [a, b, half] of [
      [x - o.x, toX - x, o.w + room],
      [z - o.z, toZ - z, o.d + room],
    ] as const) {
      if (Math.abs(b) < 0.0001) {
        if (Math.abs(a) > half) return false;
        continue;
      }
      const [p, q] = [(-half - a) / b, (half - a) / b];
      from = Math.max(from, Math.min(p, q));
      to = Math.min(to, Math.max(p, q));
    }
    return from < to;
  }
}
