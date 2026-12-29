import { math, physics, rng } from 'retro32';
import { long } from './kit';

/** How often somebody looks for the way anew, in seconds. */
const AGAIN = 0.4;

/** Somebody's way to somewhere, round whatever stands there. It is looked for a few times a second, and never by everybody in the same step. */
export class Way {
  private corners: readonly { readonly x: number; readonly z: number }[] = [];
  private next = 1;
  private left = 0;
  private toX = 0;
  private toZ = 0;
  /** The scene has no surface to walk on: then everybody goes straight on. */
  private none = false;

  constructor() {
    this.left = rng.range(0, AGAIN);
  }

  /** In which direction to go now, one metre long, and whether something stands in between. */
  toward(x: number, y: number, z: number, tx: number, ty: number, tz: number, dt: number): readonly [x: number, z: number, bent: boolean] {
    this.left -= dt;
    if (!this.none && (this.left <= 0 || long(tx - this.toX, tz - this.toZ) > 2.5)) {
      [this.left, this.toX, this.toZ] = [AGAIN, tx, tz];
      try {
        this.corners = physics.path3D({ x, y, z }, { x: tx, y: ty, z: tz })?.points ?? [];
      } catch {
        this.none = true;
        this.corners = [];
      }
      this.next = 1;
    }
    let c = this.corners[this.next];
    // The last corner is where he was when it looked; he himself is the better place to go to.
    while (c && this.next < this.corners.length - 1 && long(c.x - x, c.z - z) < 0.45) c = this.corners[++this.next];
    const bent = c !== undefined && this.next < this.corners.length - 1;
    const [dx, dz] = bent && c ? [c.x - x, c.z - z] : [tx - x, tz - z];
    const far = Math.max(0.001, math.sqrt(dx * dx + dz * dz));
    return [dx / far, dz / far, bent];
  }
}
