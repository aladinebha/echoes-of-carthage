import { Behavior, vars } from 'retro32';

/** Somebody who is only there from the moment when a variable is true. */
export default class Appears extends Behavior<{ when: string }> {
  y = 0;

  onStart(): void {
    this.y = this.entity.transform3D?.y ?? 0;
  }

  onUpdate(): void {
    const me = this.entity.transform3D;
    if (me) me.y = vars.get(this.props.when) === true ? this.y : -60;
    this.entity.animation?.play('idle');
  }
}
