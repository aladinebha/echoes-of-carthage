import { Behavior, math, world } from 'retro32';

/** Rania in the city overhead: she walks above him, stops when he stops, and kneels down to the water. */
export default class Above extends Behavior<{
  /** Metres before him, so that he sees her when he looks up. @min 0 @max 30 */
  before?: number;
}> {
  still = 0;

  onUpdate(dt: number): void {
    const [me, hero, a] = [this.entity.transform3D, world.find('Youssef')?.transform3D, this.entity.animation];
    if (!me || !hero || !a) return;
    const [dx, dz] = [hero.x - me.x, hero.z - (this.props.before ?? 26) - me.z];
    const far = math.sqrt(dx * dx + dz * dz);
    const pace = far > 0.35 ? math.clamp(far * 2.2, 0, 4.4) : 0;
    this.still = pace > 0 ? 0 : this.still + dt;
    if (pace > 0) {
      me.x += (dx / far) * pace * dt;
      me.z += (dz / far) * pace * dt;
      me.yaw = math.atan2(-dx, -dz);
    }
    a.blend = 0.3;
    a.speed = pace > 2.6 ? pace / 4 : pace > 0 ? pace / 1.4 : 1;
    a.play(pace > 2.6 ? 'run' : pace > 0 ? 'walk' : this.still > 0.6 ? 'bend' : 'idle');
    const lamp = world.find('Her lamp overhead')?.transform3D;
    if (lamp) [lamp.x, lamp.z] = [me.x + 1, me.z];
  }
}
