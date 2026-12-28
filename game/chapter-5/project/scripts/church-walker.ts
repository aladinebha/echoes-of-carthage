import { audio, Behavior, input, math, vars } from 'retro32';

/** Youssef in the church and below it: he walks where the stick points. The camera always looks towards the altar, so up is up. */
export default class Walker extends Behavior<{
  /** Metres a second: walking, and in a hurry. @min 0 @max 10 */
  walk?: number;
  hurry?: number;
}> {
  foot = 0;

  onStart(): void {
    const bar = this.entity.find('Bar')?.mesh;
    if (bar) bar.visible = false;
  }

  onUpdate(dt: number): void {
    const [body, a] = [this.entity.controller3D, this.entity.animation];
    if (!body || !a) return;
    // He stands still while he does something, for example with both hands at the basin.
    const busy = Number(vars.get('busy')) > 0;
    body.enabled = false;
    if (Number(vars.get('busy')) === 2) {
      // Something else moves her just now.
      [body.velocityX, body.velocityZ] = [0, 0];
      return;
    }
    const stick = input.axis('move');
    const push = busy ? 0 : math.clamp(math.sqrt(stick.x * stick.x + stick.y * stick.y), 0, 1);
    const top = input.down('faster') ? (this.props.hurry ?? 3.9) : (this.props.walk ?? 1.75);
    let pace = 0;
    if (push > 0.12) {
      [body.velocityX, body.velocityZ] = [stick.x * top, -stick.y * top];
      pace = push * top;
      const turn = math.atan2(-stick.x, stick.y) - body.yaw;
      body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 9, dt * 9);
    } else [body.velocityX, body.velocityZ] = [0, 0];
    a.blend = 0.2;
    a.speed = pace < 0.15 ? 1 : pace > 2.5 ? pace / 4 : pace / 1.45;
    a.play(pace < 0.15 ? 'calm' : pace > 2.5 ? 'run' : 'walk');
    this.foot += pace * dt;
    if (this.foot > (pace > 2.5 ? 1.2 : 0.74)) {
      this.foot = 0;
      audio.play('step', { at: this.entity, volume: pace > 2.5 ? 0.9 : 0.55 });
    }
  }
}
