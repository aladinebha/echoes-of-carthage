import { audio, Behavior, math, vars, world } from 'retro32';

/** After the fight the puddles in the street dry up, and with them the way to her voice. Only the church has water that stays. */
export default class Dry extends Behavior {
  part = 0;

  onUpdate(dt: number): void {
    if (vars.get('heard_dry') !== true || world.find('Talk')?.dialogue?.playing) return;
    if (this.part === 0) audio.play('sink', { volume: 0.6 });
    if (this.part >= 1) return;
    this.part = math.clamp(this.part + dt / 5, 0.001, 1);
    for (const i of [3, 4, 5]) {
      const at = world.find(`Puddle ${i}`)?.transform3D;
      if (!at) continue;
      const size = 7 * (1 - this.part * this.part);
      [at.scaleX, at.scaleZ] = [size + 0.01, size + 0.01];
      if (this.part >= 1) at.y = -3;
    }
    if (this.part >= 1) vars.set('dry', true);
  }
}
