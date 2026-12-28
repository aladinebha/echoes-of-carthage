import { audio, Behavior, input, texts, vars, world } from 'retro32';

/** A way into another scene: by itself, or with a press when it has a hint. */
export default class Way extends Behavior<{
  to: string;
  /** The thing in the other scene at which he comes in. */
  at?: string;
  hint?: string;
  /** Metres. @min 0.2 @max 60 */
  wide?: number;
  deep?: number;
  /** Is only open when this variable is true. */
  after?: string;
  /** What is shown as long as it is not. */
  shut?: string;
  sound?: string;
}> {
  gone = false;

  onUpdate(): void {
    const { to, at, hint, wide = 2, deep = 1.2, after = '', shut, sound } = this.props;
    const [me, hero] = [this.entity.transform3D, world.find(String(vars.get('player')))?.transform3D];
    if (this.gone || !me || !hero || world.find('Talk')?.dialogue?.playing) return;
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    if (dx > wide || dx < -wide || dz > deep || dz < -deep) return;
    const open = !after || vars.get(after) === true;
    const words = open ? hint : shut;
    if (words) {
      vars.set('prompt', texts.get(words));
      vars.set('prompted', 3);
    }
    if (!open || (hint && !input.pressed('use'))) return;
    this.gone = true;
    if (sound) audio.play(sound);
    if (at) world.loadScene(to, at);
    else world.loadScene(to);
  }
}
