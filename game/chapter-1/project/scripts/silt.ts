import { audio, Behavior, math, vars, world } from 'retro32';

/** Where the light of the door begins (x). None of them goes past it. */
const LIGHT = -20.6;

/**
 * The Siltbound: it climbs out of the water, comes slowly, lifts both arms long before it strikes, and stays down for a moment afterwards. Three blows end it.
 * The first one waits for the bar (`beat`), the others for the square (`chase`). At the steps of the church they stop and only look.
 */
export default class Siltbound extends Behavior<{
  /** Metres a second. @min 0 @max 5 */
  pace?: number;
  /** 1 is the one of the first fight. @min 1 @max 4 */
  number?: number;
}> {
  doing: 'under' | 'rise' | 'walk' | 'slam' | 'hurt' | 'fall' | 'gone' | 'stop' = 'under';
  since = 0;
  done = false;
  yaw = 0;
  wayX = 0;
  wayZ = 0;
  foot = 0;
  lives = 3;
  tries = 0;
  homeX = 0;
  homeZ = 0;

  onStart(): void {
    const at = this.entity.transform3D;
    if (at) [at.y, this.homeX, this.homeZ] = [-3, at.x, at.z];
  }

  begin(doing: Siltbound['doing'], clip: string, at: number, speed: number, blend: number): void {
    const a = this.entity.animation;
    if (!a) return;
    this.doing = doing;
    this.since = 0;
    this.done = false;
    a.blend = blend;
    a.play(clip);
    a.time = at;
    a.speed = speed;
  }

  splash(count: number): void {
    const [at, drops] = [this.entity.transform3D, world.find('Drops')];
    if (!at || !drops) return;
    drops.teleport(at.x, 0.1, at.z);
    drops.burst(count);
  }

  onUpdate(dt: number): void {
    const [at, a, hero] = [this.entity.transform3D, this.entity.animation, world.find('Youssef')?.transform3D];
    if (!at || !a || !hero) return;
    this.since += dt;
    const [toX, toZ] = [hero.x - at.x, hero.z - at.z];
    const far = math.sqrt(toX * toX + toZ * toZ);
    const n = this.props.number ?? 1;
    const calls = n === 1 ? Number(vars.get('beat')) === 2 : Number(vars.get('chase')) === 1;
    // He fell and begins again: so do they.
    if (this.tries !== Number(vars.get('tries'))) {
      this.tries = Number(vars.get('tries'));
      if (n > 1 || Number(vars.get('beat')) < 4) {
        [this.doing, this.lives] = ['under', 3];
        [at.x, at.z] = [this.homeX, this.homeZ];
      }
    }
    const eye = this.entity.find('Mask light')?.light;
    let shine = 0.5 + 0.12 * math.sin(this.since * 5);

    if (Number(vars.get('struck')) === n) {
      vars.set('struck', 0);
      this.lives -= 1;
      const left = this.lives;
      audio.play('thud', { at: this.entity });
      world.shake(left > 0 ? 0.09 : 0.16, 0.35);
      this.splash(26);
      [this.wayX, this.wayZ] = far > 0.01 ? [-toX / far, -toZ / far] : [0, -1];
      if (this.doing === 'fall' || this.doing === 'gone') this.lives = 0;
      else if (left > 0) this.begin('hurt', 'hit', 0.1, 1, 0.07);
      else {
        this.begin('fall', 'fall', 0, 0.9, 0.12);
        audio.play('sink', { at: this.entity });
        if (n === 1) vars.set('beat', 4);
      }
    }

    if (this.doing === 'under') {
      at.y = -3;
      if (calls) {
        this.begin('rise', 'chop', 1.7, 0.95, 0);
        audio.play('wake', { at: this.entity });
        this.splash(40);
        this.yaw = math.atan2(-toX, -toZ);
      }
    } else if (this.doing === 'rise') {
      const t = math.clamp(this.since / 2.1, 0, 1);
      at.y = -1.9 * (1 - t) * (1 - t);
      if (this.since < 1.7 && math.sin(this.since * 24) > 0.8) this.splash(5);
      if (this.since > 2.7) {
        if (n === 1) vars.set('beat', 3);
        this.begin('walk', 'walk', 0, 1, 0.35);
      }
    } else if (this.doing === 'walk') {
      this.face(toX, toZ, dt * 1.6);
      const pace = this.props.pace ?? 1.05;
      a.speed = pace / 1.05;
      if (n > 1 && at.x < LIGHT + 0.1 && hero.x < LIGHT) this.begin('stop', 'idle', 0, 0.7, 0.6);
      else if (far > 1.75) {
        at.x += (toX / far) * pace * dt;
        // They come side by side, not one inside the other.
        at.z += (toZ / far) * pace * dt + this.apart(at.x, at.z) * dt;
        if (n > 1 && at.x < LIGHT) at.x = LIGHT;
        this.foot += dt;
        if (this.foot > 0.95) {
          this.foot = 0;
          audio.play('stomp', { at: this.entity, volume: 0.6 });
        }
      }
      if (this.doing === 'walk' && far < 2.1 && this.since > 0.9) {
        this.begin('slam', 'slam', 0.12, 1, 0.2);
        audio.play('growl', { at: this.entity });
      }
    } else if (this.doing === 'stop') {
      this.face(toX, toZ, dt);
      // They stand to the left and the right of the way that he has gone.
      const aside = toZ < 1.5 && toZ > -1.5 ? (toZ > 0 ? -0.7 : 0.7) : this.apart(at.x, at.z);
      at.z += aside * dt * 0.6;
      shine = 0.35 + 0.1 * math.sin(this.since * 1.3);
      if (hero.x > LIGHT + 1.5) this.begin('walk', 'walk', 0, 1, 0.4);
    } else if (this.doing === 'slam') {
      const t = a.time;
      // It turns after him while it lifts its arms, and not any more when they come down: that is when to step aside.
      if (t < 1.15) this.face(toX, toZ, dt * 1.5);
      shine = t < 1.45 ? 0.5 + t * 2.2 : 0.4;
      a.speed = t < 1.4 ? 0.95 : t < 2 ? 1.25 : 0.72;
      if (!this.done && t > 1.86) {
        this.done = true;
        audio.play('slam', { at: this.entity });
        world.shake(0.12, 0.4);
        this.splash(34);
        const ahead = far > 0.01 ? (-math.sin(this.yaw) * toX - math.cos(this.yaw) * toZ) / far : 1;
        if (far < 2.3 && ahead > 0.72 && vars.get('safe') !== true) vars.set('blow', 1);
      }
      if (t > 2.9) this.begin('walk', 'walk', 0, 1, 0.3);
    } else if (this.doing === 'hurt') {
      const left = math.clamp(1 - this.since / 0.35, 0, 1);
      at.x += this.wayX * 2.4 * left * dt;
      at.z += this.wayZ * 2.4 * left * dt;
      shine = 0.2;
      if (this.since > 0.95) this.begin('walk', 'walk', 0, 1, 0.25);
    } else if (this.doing === 'fall') {
      shine = math.clamp(0.5 - this.since * 0.3, 0, 1);
      if (this.since > 2.2) at.y = -(this.since - 2.2) * 0.55;
      if (this.since > 2.2 && this.since < 4 && math.sin(this.since * 20) > 0.85) this.splash(3);
      if (this.since > 4.6) this.doing = 'gone';
    } else at.y = -3;
    at.yaw = this.yaw;
    if (eye) eye.intensity = this.doing === 'under' || this.doing === 'gone' ? 0 : shine;
    const body = this.entity.find('Body')?.mesh;
    if (body) body.glowStrength = math.clamp(shine * 1.6, 0, 4);
  }

  /** How it gives way to the others, sideways (metres a second). */
  apart(x: number, z: number): number {
    let by = 0;
    for (const i of [2, 3, 4]) {
      const other = i === (this.props.number ?? 1) ? undefined : world.find(`Siltbound ${i}`)?.transform3D;
      if (!other || other.y < -1) continue;
      const [dx, dz] = [other.x - x, other.z - z];
      if (dx * dx + dz * dz < 5.3) by += dz > 0 || (dz === 0 && i > (this.props.number ?? 1)) ? -0.9 : 0.9;
    }
    return by;
  }

  face(x: number, z: number, most: number): void {
    let by = math.atan2(-x, -z) - this.yaw;
    while (by > math.PI) by -= math.TAU;
    while (by < -math.PI) by += math.TAU;
    this.yaw += math.clamp(by, -most, most);
  }
}
