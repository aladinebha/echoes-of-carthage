import { Behavior, texts, vars, world } from 'retro32';

/** The first look into the lid of the watch, and how one walks. */
export default class Signs extends Behavior {
  since = 0;

  onUpdate(dt: number): void {
    const [talk, hero] = [world.find('Talk')?.dialogue, world.find('Youssef')?.transform3D];
    if (!talk || !hero) return;
    this.since += dt;
    if (this.since > 1.6 && vars.get('heard_lid') !== true) {
      vars.set('heard_lid', true);
      talk.play('ch2-s1-village', 'lid');
    }
    if (hero.z > -1 && Number(vars.get('prompted')) < 1) {
      vars.set('prompt', texts.get('day_walk'));
      vars.set('prompted', 3);
    }
    if (hero.z < -44 && vars.get('bird_door') !== true && Number(vars.get('prompted')) < 1) {
      vars.set('prompt', texts.get('find_bird'));
      vars.set('prompted', 3);
    }
  }
}
