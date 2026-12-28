import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

/** A ball that comes out of the crowd. He may kick it back; nobody sees to whom. */
export default class Ball extends Behavior {
  doing: 'waits' | 'rolls' | 'lies' | 'flies' = 'waits';
  since = 0;

  onUpdate(dt: number): void {
    const [me, hero, talk] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!me || !hero || !talk) return;
    this.since += dt;
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    if (this.doing === 'waits' && dz < 8) [this.doing, this.since] = ['rolls', 0];
    else if (this.doing === 'rolls') {
      const pace = math.clamp(3.4 - this.since * 1.5, 0, 9);
      me.x -= pace * dt;
      if (pace === 0) this.doing = 'lies';
    } else if (this.doing === 'lies' && dx * dx + dz * dz < 2.6 && !talk.playing) {
      vars.set('prompt', texts.get('kick'));
      vars.set('prompted', 3);
      if (input.pressed('use')) {
        [this.doing, this.since] = ['flies', 0];
        audio.play('thud', { at: this.entity, volume: 0.6 });
      }
    } else if (this.doing === 'flies') {
      me.x += 7.5 * dt;
      me.z -= 5 * dt;
      me.y = 0.11 + math.clamp(4.6 * this.since - 5 * this.since * this.since, 0, 9);
      if (this.since > 1.1 && this.since - dt <= 1.1) talk.play('ch1-s1-saturday', 'ball');
      if (this.since > 1.6) me.y = -9;
    }
  }
}
