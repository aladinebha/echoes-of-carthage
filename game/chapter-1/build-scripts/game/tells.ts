import { audio, Behavior, texts, vars, world } from 'retro32';

/** What the talks of the first scene set in motion. */
export default class Tells extends Behavior<{
  /** The text that says how to walk, until he has gone some metres. */
  first?: string;
}> {
  from?: number;

  onUpdate(): void {
    const { first } = this.props;
    const hero = world.find('Youssef')?.transform3D;
    if (!first || !hero) return;
    this.from ??= hero.z;
    if (hero.z > this.from - 5 && Number(vars.get('prompted')) < 1) {
      vars.set('prompt', texts.get(first));
      vars.set('prompted', 3);
    }
  }

  onDialogueEvent(name: string): void {
    if (name === 'jasmine') vars.set('jasmine', true);
    else if (name === 'breath') {
      audio.play('breath', { at: world.find('Dancer') ?? this.entity });
      world.find('Dancer')?.animation?.play('breath');
    } else if (name === 'evening') world.loadScene('evening');
  }
}
