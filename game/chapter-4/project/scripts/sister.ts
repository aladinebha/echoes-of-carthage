import { Behavior, math, vars, world } from 'retro32';

/** Rania beside her brother. She starts a little later than he does and stops a little later, as people do. */
export default class Sister extends Behavior<{
  /** Metres beside him. @min 0 @max 5 */
  beside?: number;
  /** How far to the sides there is room. @min 0 @max 9 */
  room?: number;
}> {
  yaw = 0;
  side = 1;
  still = 0;

  onUpdate(dt: number): void {
    const [me, hero, a] = [this.entity.transform3D, world.find('Youssef')?.transform3D, this.entity.animation];
    if (!me || !hero || !a || Number(vars.get('busy')) > 0) return;
    if (vars.get('alone') === true) {
      // She stays where she is, and looks after him.
      this.turn(hero.x - me.x, hero.z - me.z, dt * 2);
      me.yaw = this.yaw;
      a.speed = 1;
      a.play('idle');
      return;
    }
    if (hero.x > 1.6) this.side = -1;
    else if (hero.x < -1.6) this.side = 1;
    const [x, z] = [math.clamp(hero.x + (this.props.beside ?? 1.1) * this.side, -(this.props.room ?? 3.3), this.props.room ?? 3.3), hero.z - 0.35];
    const [dx, dz] = [x - me.x, z - me.z];
    const far = math.sqrt(dx * dx + dz * dz);
    const pace = far > 0.3 ? math.clamp(far * 2.4, 0, 4.4) : 0;
    this.still = pace < 0.3 ? this.still + dt : 0;
    if (pace >= 0.3) {
      me.x += (dx / far) * pace * dt;
      me.z += (dz / far) * pace * dt;
      this.turn(dx, dz, dt * 7);
    } else this.turn(hero.x - me.x, hero.z - me.z - 1.2, dt * 2.5);
    a.blend = 0.25;
    a.speed = pace > 2.6 ? pace / 4 : pace >= 0.3 ? pace / 1.4 : 1;
    a.play(pace > 2.6 ? 'run' : pace >= 0.3 ? 'walk' : this.still > 5 ? 'look' : 'idle');
    me.yaw = this.yaw;
  }

  turn(x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }
}
