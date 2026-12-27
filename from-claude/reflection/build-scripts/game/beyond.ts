import { Behavior, math, world } from 'retro32';

/** Where the puddles are through which the two see each other, in the order in which he comes past them: x, z, and the way from him to her. */
const PUDDLES: readonly (readonly [number, number, number])[] = [
  [-1.7, 411, 0],
  [1.7, 393, 0],
  [-1.7, 373, 0],
  [1.7, 353, 0],
  [-1.6, 334, 0],
  [-16.5, 306.5, 1.45],
];

/** Rania at the water in the real street. She is at the next puddle before he is, and bends over it when he comes. */
export default class Beyond extends Behavior {
  at = 0;

  onUpdate(): void {
    const [me, hero, a] = [this.entity.transform3D, world.find('Youssef')?.transform3D, this.entity.animation];
    if (!me || !hero || !a) return;
    const lamp = world.find('Her light')?.transform3D;
    let [best, near] = [this.at, 1e9];
    for (const [i, [x, z, way]] of PUDDLES.entries()) {
      // How far it lies before him; one that he has walked past does not count.
      const on = -math.sin(way) * (x - hero.x) - math.cos(way) * (z - hero.z);
      const far = (x - hero.x) * (x - hero.x) + (z - hero.z) * (z - hero.z);
      if (on > -0.6 && far < near) [best, near] = [i, far];
    }
    const [x, z, way] = PUDDLES[best] ?? [0, 0, 0];
    [me.x, me.y, me.z] = [x - math.sin(way) * 2.3, 0, z - math.cos(way) * 2.3];
    // She looks back at him.
    me.yaw = way + 3.14159;
    this.at = best;
    a.blend = 0.4;
    a.play(near < 60 ? 'talk' : 'look');
    if (lamp) [lamp.x, lamp.z] = [x, z];
  }
}
