import { audio, Behavior, input, math, vars, world } from 'retro32';

/** Youssef on the avenue. `act` says how far the evening is: 0 the walk, 1 the street breaks and he runs, 2 he falls. */
export default class Walker extends Behavior<{
  /** Metres a second: walking, in a hurry, and for his life. @min 0 @max 10 */
  walk?: number;
  hurry?: number;
  flee?: number;
}> {
  foot = 0;

  onStart(): void {
    vars.set('act', world.entered === 'Run start' ? 1 : 0);
    const bar = this.entity.find('Bar')?.mesh;
    if (bar) bar.visible = false;
  }

  onUpdate(dt: number): void {
    const [body, a, me] = [this.entity.controller3D, this.entity.animation, this.entity.transform3D];
    if (!body || !a || !me) return;
    body.enabled = false;
    const act = Number(vars.get('act'));
    if (act === 2) {
      body.velocityX = 0;
      body.velocityZ = 0;
      return;
    }
    const talks = world.find('Talk')?.dialogue?.playing === true;
    const stick = talks ? { x: 0, y: 0 } : input.axis('move');
    const push = math.clamp(math.sqrt(stick.x * stick.x + stick.y * stick.y), 0, 1);
    const top = act === 1 ? (this.props.flee ?? 4.7) : input.down('step') ? (this.props.hurry ?? 3.7) : (this.props.walk ?? 2);
    let pace = 0;
    if (push > 0.12) {
      [body.velocityX, body.velocityZ] = [stick.x * top, -stick.y * top];
      pace = push * top;
      const turn = math.atan2(-stick.x, stick.y) - body.yaw;
      body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 9, dt * 9);
    } else {
      [body.velocityX, body.velocityZ] = [0, 0];
      const other = talks ? world.find(String(vars.get('partner')))?.transform3D : undefined;
      if (other) {
        const turn = math.atan2(me.x - other.x, me.z - other.z) - body.yaw;
        body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 5, dt * 5);
      }
    }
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
