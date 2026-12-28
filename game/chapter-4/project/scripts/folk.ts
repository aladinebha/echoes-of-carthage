import { Behavior, input, math, texts, vars, world } from 'retro32';

/** Somebody who has something to say, or something to look at: who comes near reads it, and a press begins the talk. */
export default class Folk extends Behavior<{
  /** The dialogue and its passage, for example "ch1-s1-saturday/jasmine". */
  says?: string;
  /** The name of the text that is shown when he is near. */
  hint?: string;
  /** Metres. @min 0.5 @max 8 */
  near?: number;
  /** The moves while waiting and while talking. */
  waits?: string;
  talks?: string;
  /** Stays as it is and does not turn round. */
  still?: boolean;
  /** Only from the moment when this variable is true, and only until that one is. */
  after?: string;
  until?: string;
  /** Something else to say from the moment when another variable is true. */
  says2?: string;
  when2?: string;
}> {
  yaw = 0;
  home = 0;
  mine = false;
  /** Seconds since the last talk. */
  quiet = 9;

  onStart(): void {
    this.home = this.entity.transform3D?.yaw ?? 0;
    this.yaw = this.home;
  }

  onDialogueEnd(): void {
    this.mine = false;
  }

  onUpdate(dt: number): void {
    const [me, hero, a, talk] = [this.entity.transform3D, world.find('Youssef')?.transform3D, this.entity.animation, world.find('Talk')?.dialogue];
    if (!me || !hero || !talk) return;
    const { near = 2.2, waits = 'idle', talks = 'talk', still = false, after = '', until = '', when2 = '' } = this.props;
    const says = (when2 && vars.get(when2) === true ? this.props.says2 : this.props.says) ?? '';
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    this.quiet = talk.playing ? 0 : this.quiet + dt;
    if (!talk.playing) this.mine = false;
    // Where the camera looks while he speaks.
    if (this.mine) [vars.set('aim_x', me.x), vars.set('aim_z', me.z), vars.set('aim', 3)];
    if (a) {
      a.blend = 0.35;
      a.play(this.mine && talk.who !== 'youssef' && talk.who !== 'rania' ? talks : waits);
      if (!still) {
        const by = (this.mine ? math.atan2(-dx, -dz) : this.home) - this.yaw;
        this.yaw += math.atan2(math.sin(by), math.cos(by)) * math.clamp(dt * 4, 0, 1);
        me.yaw = this.yaw;
      }
    }
    if (dx * dx + dz * dz > near * near || talk.playing || this.quiet < 0.5 || !says || Number(vars.get('busy')) > 0) return;
    if ((after && vars.get(after) !== true) || (until && vars.get(until) === true)) return;
    vars.set('prompt', texts.get(this.props.hint ?? 'talk'));
    vars.set('prompted', 3);
    if (input.pressed('use')) {
      this.mine = true;
      const [dialogue, passage] = says.split('/');
      talk.play(dialogue, passage);
    }
  }
}
