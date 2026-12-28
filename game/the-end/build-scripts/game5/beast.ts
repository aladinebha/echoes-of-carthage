import { Behavior, vars } from 'retro32';

/** An animal of the lake: it feeds, looks up, and walks when its group walks. */
export default class Beast extends Behavior<{
  /** The number of its group. @min 0 @max 9 */
  flock?: number;
  /** So that not all of them do the same. @min 0 @max 99 */
  rank?: number;
}> {
  since = 0;
  home = 0;

  onStart(): void {
    this.home = this.entity.transform3D?.yaw ?? 0;
    this.since = (this.props.rank ?? 0) * 1.7;
  }

  onUpdate(dt: number): void {
    const [a, me] = [this.entity.animation, this.entity.transform3D];
    if (!a || !me) return;
    this.since += dt;
    const goes = this.props.flock ? Number(vars.get(['flock_1', 'flock_2', 'flock_3'][this.props.flock - 1] ?? 'flock_1')) : 0;
    a.blend = 0.5;
    a.speed = goes < 0 ? 2.2 : 0.85 + 0.1 * ((this.props.rank ?? 0) % 4);
    me.yaw = goes < 0 ? this.home + 3.1 : this.home;
    a.play(goes !== 0 ? 'walk' : this.since % 11 < 6.5 ? 'feed' : 'idle');
  }
}
