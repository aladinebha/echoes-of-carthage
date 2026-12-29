import { physics } from 'retro32';
import type { Body } from './body';

/** Where the ground is at a place near somebody who may be in the air just now, or on top of a machine. Nobody comes up above the ceiling. */
export function floorAt(x: number, z: number, near: Body): number {
  const from = near.y + 0.9;
  const hit = physics.raycast3D({ x, y: from, z }, { x: 0, y: -1, z: 0 }, { maxDistance: 9, mask: 1 });
  if (hit && hit.distance > 0.02) return Math.max(from - hit.distance, 0.05);
  return near.y > 0.5 && near.ground ? near.y : 0.05;
}
