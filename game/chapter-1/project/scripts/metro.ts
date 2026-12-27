import { Behavior, world } from 'retro32';

/** The metro crosses the avenue, and waits before it while somebody is on the rails. */
export default class Metro extends Behavior<{ pace?: number }> {
  wait = 0;
  go = 0;

  onUpdate(dt: number): void {
    const [me, hero] = [this.entity.transform3D, world.find('Youssef')?.transform3D];
    if (!me || !hero) return;
    const [near, top] = [hero.z - me.z < 9 && hero.z - me.z > -7, this.props.pace ?? 7];
    const stops = near && me.x < -20 && me.x > -34;
    this.go += ((stops ? 0 : top) - this.go) * (dt * (stops ? 2.4 : 0.7));
    if (this.wait > 0) {
      this.wait -= dt;
      return;
    }
    if (me.x > 95) {
      this.entity.teleport(-95, me.y, me.z);
      this.wait = 9;
    } else me.x += this.go * dt;
  }
}
