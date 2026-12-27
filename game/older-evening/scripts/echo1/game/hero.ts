import { audio, Behavior, input, math, vars, world } from 'retro32';

/** Youssef: he walks, takes the bar, swings it slowly and steps aside. `beat` says how far the scene is: 0 the street, 1 the bar, 2 the enemy comes, 3 the fight, 4 won, 5 over. */
export default class Hero extends Behavior<{
  /** Metres a second without the bar, and with it. @min 0 @max 10 */
  walk?: number;
  run?: number;
}> {
  doing: 'free' | 'take' | 'swing' | 'step' | 'hurt' = 'free';
  since = 0;
  landed = false;
  wayX = 0;
  wayZ = 0;
  foot = 0;

  onStart(): void {
    const body = this.entity.controller3D;
    if (body) body.enabled = false;
    if (world.entered === 'Second try') vars.set('beat', 1);
    else vars.set('beat', 0);
    vars.set('act', 0);
    vars.set('foe', 3);
    vars.set('hurts', 0);
    vars.set('safe', false);
    vars.set('blow', 0);
    this.show(Number(vars.get('beat')) >= 1);
  }

  /** The bar in his hand, and the one that stands at the shaft. */
  show(taken: boolean): void {
    const [held, there] = [this.entity.find('Bar'), world.find('Bar at the shaft')];
    if (held?.mesh) held.mesh.visible = taken;
    if (there?.mesh) there.mesh.visible = !taken;
  }

  turnTo(x: number, z: number, most: number): void {
    const body = this.entity.controller3D;
    if (!body) return;
    let by = math.atan2(-x, -z) - body.yaw;
    while (by > math.PI) by -= math.TAU;
    while (by < -math.PI) by += math.TAU;
    body.yaw += math.clamp(by, -most, most);
  }

  begin(doing: Hero['doing'], clip: string, at: number, speed: number, blend = 0.12): void {
    const a = this.entity.animation;
    if (!a) return;
    this.doing = doing;
    this.since = 0;
    this.landed = false;
    a.blend = blend;
    a.play(clip);
    a.time = at;
    a.speed = speed;
  }

  onUpdate(dt: number): void {
    const [me, body, a] = [this.entity.transform3D, this.entity.controller3D, this.entity.animation];
    if (!me || !body || !a) return;
    const beat = Number(vars.get('beat'));
    const foe = world.find('Siltbound')?.transform3D;
    const [toX, toZ] = foe ? [foe.x - me.x, foe.z - me.z] : [0, -9];
    const far = math.sqrt(toX * toX + toZ * toZ);
    const stick = beat >= 5 ? { x: 0, y: 0 } : input.axis('move');
    const push = math.clamp(math.sqrt(stick.x * stick.x + stick.y * stick.y), 0, 1);
    this.since += dt;
    let [vx, vz] = [0, 0];

    // Somebody was hit: the enemy says so by counting `blow` up.
    if (Number(vars.get('blow')) > 0) {
      vars.set('blow', 0);
      vars.set('hurts', Number(vars.get('hurts')) + 1);
      this.begin('hurt', 'hit', 0.12, 1.1, 0.06);
      [this.wayX, this.wayZ] = far > 0.01 ? [-toX / far, -toZ / far] : [0, 1];
      audio.play('hurt');
      this.trail(false);
    }

    if (this.doing === 'free') {
      if (push > 0.12) {
        const top = beat < 1 ? (this.props.walk ?? 1.9) : (this.props.run ?? 3.1);
        [vx, vz] = [stick.x * top, -stick.y * top];
        this.turnTo(stick.x, -stick.y, dt * 9);
      }
      const pace = math.sqrt(vx * vx + vz * vz);
      a.blend = 0.18;
      if (pace < 0.15) {
        a.speed = 1;
        a.play(beat >= 1 && beat < 4 ? 'idle' : 'calm');
      } else if (pace > 2.3) {
        a.speed = pace / 3.7;
        a.play('run');
      } else {
        a.speed = pace / 1.45;
        a.play('walk');
      }
      this.foot += pace * dt;
      if (this.foot > (pace > 2.3 ? 1.15 : 0.74)) {
        this.foot = 0;
        audio.play('step', { at: this.entity, volume: pace > 2.3 ? 0.9 : 0.6 });
      }
      const act = input.pressed('attack');
      const bar = world.find('Bar at the shaft')?.transform3D;
      if (beat === 0 && bar && act) {
        const [bx, bz] = [bar.x - me.x, bar.z - me.z];
        if (bx * bx + bz * bz < 4) {
          this.begin('take', 'pick', 0.5, 1.25, 0.2);
          [this.wayX, this.wayZ] = [bx, bz];
        }
      } else if (act && beat >= 1 && beat < 5) {
        this.begin('swing', 'heavy', 0.42, 1.12, 0.14);
        [this.wayX, this.wayZ] = far < 4.5 && beat === 3 ? [toX, toZ] : [-math.sin(body.yaw), -math.cos(body.yaw)];
        audio.play('grunt', { at: this.entity });
      } else if (input.pressed('step') && beat >= 1 && beat < 5) {
        // To where the stick says; without it to the right of where he looks.
        const [x, z] = push > 0.2 ? [stick.x / push, -stick.y / push] : [math.cos(body.yaw), -math.sin(body.yaw)];
        [this.wayX, this.wayZ] = [x, z];
        this.begin('step', 'dodge', 0.22, 1.5, 0.08);
        audio.play('rush', { at: this.entity });
      }
    } else if (this.doing === 'take') {
      this.turnTo(this.wayX, this.wayZ, dt * 6);
      if (!this.landed && a.time > 1.6) {
        this.landed = true;
        this.show(true);
        audio.play('take', { at: this.entity });
      }
      if (a.time > 2.55) {
        vars.set('beat', 1);
        this.doing = 'free';
      }
    } else if (this.doing === 'swing') {
      const t = a.time;
      if (t < 1.2) this.turnTo(this.wayX, this.wayZ, dt * 5);
      // Slow up, quick down: the weight is in the difference.
      a.speed = t < 1.12 ? 1.12 : t < 1.62 ? 1.35 : 0.7;
      if (t > 1.05 && t < 1.42 && far > 1.5) [vx, vz] = [-math.sin(body.yaw) * 2.6, -math.cos(body.yaw) * 2.6];
      this.trail(t > 1.08 && t < 1.66);
      if (!this.landed && t > 1.2) {
        this.landed = true;
        audio.play('slash', { at: this.entity });
        vars.set('swing', 1);
      }
      if (t > 1.52 && Number(vars.get('swing')) === 1) {
        vars.set('swing', 0);
        const ahead = far > 0.01 ? (-math.sin(body.yaw) * toX - math.cos(body.yaw) * toZ) / far : 0;
        if (beat === 3 && far < 2.35 && ahead > 0.35) vars.set('struck', 1);
        else {
          audio.play('clang', { at: this.entity });
          world.shake(0.03, 0.2);
        }
        world.find('Sparks')?.teleport(me.x - math.sin(body.yaw) * 1.15, 0.15, me.z - math.cos(body.yaw) * 1.15);
        world.find('Sparks')?.burst(14);
      }
      if (!a.playing || t > 1.8) this.free();
    } else if (this.doing === 'step') {
      const left = math.clamp(1 - this.since / 0.42, 0, 1);
      [vx, vz] = [this.wayX * 6.2 * left, this.wayZ * 6.2 * left];
      if (foe && beat === 3) this.turnTo(toX, toZ, dt * 8);
      if (this.since > 0.5) this.free();
    } else {
      const left = math.clamp(1 - this.since / 0.4, 0, 1);
      [vx, vz] = [this.wayX * 3.4 * left, this.wayZ * 3.4 * left];
      if (this.since > 0.8) this.free();
    }
    vars.set('safe', (this.doing === 'step' && this.since < 0.45) || this.doing === 'hurt');
    body.velocityX = vx;
    body.velocityZ = vz;
  }

  free(): void {
    this.doing = 'free';
    vars.set('swing', 0);
    this.trail(false);
  }

  trail(on: boolean): void {
    const trail = this.entity.find('Bar')?.trail;
    if (trail) trail.playing = on;
  }
}
