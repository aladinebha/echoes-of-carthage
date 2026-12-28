import { Behavior, math, vars, world } from 'retro32';

/** The older Youssef between the two: he turns to whoever speaks, and holds his cup of clay. */
export default class Waits extends Behavior {
  yaw = 0;

  onStart(): void {
    this.yaw = this.entity.transform3D?.yaw ?? 0;
  }

  onUpdate(dt: number): void {
    const [me, a, hero, talk] = [this.entity.transform3D, this.entity.animation, world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!me || !a || !hero || !talk) return;
    a.blend = 0.4;
    a.play(talk.playing && talk.who === 'older-youssef' ? 'talk' : 'idle');
    const [x, z] = talk.playing || Number(vars.get('chase')) > 0 ? [hero.x - me.x, hero.z - me.z] : [1.55 - me.x, 6 - me.z];
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -dt * 2.4, dt * 2.4);
    me.yaw = this.yaw;
  }
}
