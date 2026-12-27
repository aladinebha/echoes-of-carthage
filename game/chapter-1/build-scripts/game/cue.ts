import { Behavior, vars, world } from 'retro32';

/** A talk that begins by itself, once, when he comes by. */
export default class Cue extends Behavior<{
  /** The dialogue and its passage, for example "ch1-s1-saturday/pump". */
  says: string;
  /** Metres to the sides and along the way. @min 0.1 @max 200 */
  wide?: number;
  deep?: number;
  /** Is remembered under this name, so that it comes only once. */
  once: string;
  /** The thing that the camera looks at meanwhile. */
  who?: string;
  /** Only when this variable is true. */
  after?: string;
}> {
  mine = false;

  onDialogueEnd(): void {
    this.mine = false;
  }

  onUpdate(): void {
    const seen = this.mine && this.props.who ? world.find(this.props.who)?.transform3D : undefined;
    if (seen) [vars.set('aim_x', seen.x), vars.set('aim_z', seen.z), vars.set('aim', 3)];
    const { says, wide = 4, deep = 1.5, once, after = '' } = this.props;
    if (vars.get(once) === true || (after && vars.get(after) !== true)) return;
    const [me, hero, talk] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!me || !hero || !talk || talk.playing || Number(vars.get('busy')) > 0) return;
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    if (dx > wide || dx < -wide || dz > deep || dz < -deep) return;
    vars.set(once, true);
    this.mine = true;
    const [dialogue, passage] = says.split('/');
    talk.play(dialogue, passage);
  }
}
