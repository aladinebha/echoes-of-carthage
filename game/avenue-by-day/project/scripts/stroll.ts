import { Behavior, math, vars, world } from 'retro32';

/** How far before Youssef and behind him the avenue is alive (metres). The camera always looks down the avenue, so nobody is missed behind it. */
const AHEAD = 78;
const BEHIND = 13;

/** Somebody who walks along the avenue, or a car. Whoever is left behind, or comes past, begins again at the other end. */
export default class Stroll extends Behavior<{
  /** Who has a higher number than `crowd` stays at home. */
  rank?: number;
  /** Metres a second, below zero against the way that Youssef walks. */
  pace?: number;
  lane?: number;
  car?: boolean;
}> {
  aside = 0;

  onUpdate(dt: number): void {
    const [me, hero, a] = [this.entity.transform3D, world.find('Youssef')?.transform3D, this.entity.animation];
    if (!me || !hero) return;
    const { rank = 0, pace = 1.3, lane = 0, car = false } = this.props;
    const here = rank < Number(vars.get(car ? 'traffic' : 'crowd'));
    if (!here) {
      if (me.y > -40) me.y = car ? me.y - 60 : -60;
      if (a) a.speed = 0;
      return;
    }
    if (me.y < -40) me.y += 60;
    const [ahead, behind] = car ? [170, 60] : [AHEAD, BEHIND];
    let z = me.z - pace * dt;
    if (z > hero.z + behind) z = hero.z - ahead + 0.5;
    else if (z < hero.z - ahead) z = hero.z + behind - 0.5;
    const jumps = (z - me.z) * (z - me.z) > 4;
    // One makes way for the two, on the side on which one is.
    if (!car) {
      const [dx, dz] = [lane - hero.x, me.z - hero.z];
      const wants = dx * dx < 2.25 && dz < 3.5 && dz > -7 ? (dx < 0 ? -1.5 - dx : 1.5 - dx) : 0;
      this.aside += math.clamp(wants - this.aside, -dt * 0.9, dt * 0.9);
      if (a) {
        a.speed = (pace < 0 ? -pace : pace) / 1.35;
        a.play('walk');
      }
    }
    if (jumps) this.entity.teleport(lane, me.y, z);
    else [me.x, me.z] = [lane + this.aside, z];
  }
}
