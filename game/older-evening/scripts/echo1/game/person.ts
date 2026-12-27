import { Behavior, input, math, texts, vars, world } from 'retro32';

/** Somebody or something on the avenue that has something to tell: who comes near sees it, and a press begins the talk. */
export default class Person extends Behavior<{
  /** The passage of the dialogue "evening". */
  says?: string;
  /** What it does while it waits, and while it talks. */
  waits?: string;
  talks?: string;
  /** The text of the hint. */
  hint?: string;
  /** Metres. @min 0.5 @max 6 */
  near?: number;
}> {
  yaw = 0;
  home = 0;

  onStart(): void {
    this.yaw = this.entity.transform3D?.yaw ?? 0;
    this.home = this.yaw;
  }

  onUpdate(dt: number): void {
    const [me, hero, a, talk] = [this.entity.transform3D, world.find('Youssef')?.transform3D, this.entity.animation, world.find('Talk')?.dialogue];
    if (!me || !hero || !talk) return;
    if (Number(vars.get('act')) > 0) {
      me.y = -50;
      return;
    }
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    const [far, near] = [math.sqrt(dx * dx + dz * dz), this.props.near ?? 2.2];
    const mine = talk.playing && vars.get('partner') === this.entity.name;
    if (a) {
      a.blend = 0.35;
      a.play(mine && talk.who !== 'rania' && talk.who !== 'youssef' ? (this.props.talks ?? 'talk') : mine ? 'idle' : (this.props.waits ?? 'idle'));
      const by = (mine ? math.atan2(-dx, -dz) : this.home) - this.yaw;
      this.yaw += math.atan2(math.sin(by), math.cos(by)) * math.clamp(dt * 4, 0, 1);
      me.yaw = this.yaw;
    }
    if (far > near || talk.playing) return;
    vars.set('hint', texts.get(this.props.hint ?? 'talk'));
    vars.set('hinted', 2);
    if (input.pressed('attack')) {
      vars.set('partner', this.entity.name);
      talk.play('evening', this.props.says ?? 'vendor');
    }
  }
}
