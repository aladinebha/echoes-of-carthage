import { math, physics } from 'retro32';
import type { Body } from './body';
import { long } from './kit';

/** Where the ground is at a place near somebody who may be in the air just now, or on top of a machine. Nobody comes up above the ceiling. */
export function floorAt(x: number, z: number, near: Body): number {
  const from = near.y + 0.9;
  const hit = physics.raycast3D({ x, y: from, z }, { x: 0, y: -1, z: 0 }, { maxDistance: 9, mask: 1 });
  if (hit && hit.distance > 0.02) return Math.max(from - hit.distance, 0.05);
  return near.y > 0.5 && near.ground ? near.y : 0.05;
}

/** Which ways are tried, one after the other: the wanted one first, then further and further to both sides. */
const TURNS = [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, 2.2, -2.2, 3.1] as const;

/** How far a body could go from somebody straight to a place, before a wall is in the way. */
function reach(near: Body, x: number, z: number, wide: number): number {
  const [dx, dz] = [x - near.x, z - near.z];
  const far = long(dx, dz);
  if (far < 0.01) return 0;
  const [ux, uz] = [dx / far, dz / far];
  let is = far;
  for (const side of [0, 0.3, -0.3]) {
    const from = { x: near.x - uz * side, y: near.y + 0.9, z: near.z + ux * side };
    const hit = physics.raycast3D(from, { x: ux, y: 0, z: uz }, { maxDistance: far + wide, mask: 1 });
    if (hit && hit.distance > 0.02) is = Math.min(is, hit.distance - wide);
  }
  return Math.max(0, is);
}

/**
 * A place beside somebody where another one can come up: as near to this direction and as far as can be, never inside a wall, a car or the metro, and
 * never behind one. `keeps` holds it in the room of the fight.
 */
export function clearPlace(
  near: Body,
  yaw: number,
  far: number,
  wide: number,
  keeps: (x: number, z: number) => readonly [number, number],
): readonly [number, number] {
  let best: readonly [number, number] = [near.x, near.z];
  let most = 0;
  for (const turn of TURNS) {
    const [x, z] = keeps(near.x - math.sin(yaw + turn) * far, near.z - math.cos(yaw + turn) * far);
    const want = long(x - near.x, z - near.z);
    const is = reach(near, x, z, wide);
    if (is >= want && want > far * 0.7) return [x, z];
    if (is > most) [most, best] = [is, [near.x + ((x - near.x) / want) * is, near.z + ((z - near.z) / want) * is]];
  }
  return best;
}
