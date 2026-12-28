import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

/** The flat sea in the evening, and the lamp that is only in the water. */
export default class Beach extends Behavior<{
  x: number;
  z: number;
}> {
  gone = -1;

  onUpdate(dt: number): void {
    const [hero, talk] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!hero || !talk) return;
    const [dx, dz] = [hero.x - this.props.x, hero.z - this.props.z];
    if (this.gone < 0 && vars.get('may_dive') === true && !talk.playing && dx * dx + dz * dz < 7) {
      vars.set('prompt', texts.get('dive'));
      vars.set('prompted', 3);
      if (input.pressed('use')) {
        this.gone = 0;
        vars.set('busy', 1);
        audio.play('sink');
        audio.play('spring');
      }
    }
    if (this.gone >= 0) {
      this.gone += dt;
      hero.x = math.lerp(hero.x, this.props.x, math.clamp(dt * 2, 0, 1));
      hero.z = math.lerp(hero.z, this.props.z, math.clamp(dt * 2, 0, 1));
      if (this.gone > 1.2 && this.gone - dt <= 1.2) world.loadScene('night');
    }
  }
}
