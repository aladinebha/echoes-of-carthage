import { Behavior, vars, world } from 'retro32';

/** Goes up and down the avenue: a passer-by, the tram, a taxi. */
export default class Passer extends Behavior<{
  /** Metres a second. @min 0 @max 20 */
  pace?: number;
  /** Along x instead of z. */
  across?: boolean;
  from?: number;
  to?: number;
  /** Turns round at the end instead of beginning again. */
  back?: boolean;
}> {
  way = 1;

  onStart(): void {
    const { from = 0, to = 0 } = this.props;
    this.way = to > from ? 1 : -1;
    const a = this.entity.animation;
    if (!a) return;
    a.play('walk');
    a.speed = (this.props.pace ?? 1.2) / 1.4;
  }

  onUpdate(dt: number): void {
    const me = this.entity.transform3D;
    if (!me) return;
    if (Number(vars.get('act')) > 0) {
      me.y = -50;
      return;
    }
    const { from = 0, to = 0, across = false, back = false } = this.props;
    const [low, high] = from < to ? [from, to] : [to, from];
    let at = (across ? me.x : me.z) + this.way * (this.props.pace ?? 1.2) * dt;
    if (at < low || at > high) {
      if (back) {
        this.way = -this.way;
        me.yaw += 3.14159;
        at = at < low ? low : high;
      } else at = this.way > 0 ? low : high;
      if (across) this.entity.teleport(at, me.y, me.z);
      else this.entity.teleport(me.x, me.y, at);
      return;
    }
    if (across) me.x = at;
    else me.z = at;
    void world;
  }
}
