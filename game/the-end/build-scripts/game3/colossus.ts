import { audio, Behavior, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch3-s7-colossus';

/**
 * The Iron Colossus: nobody is inside. As it is, broken, no blow goes through. While the water remembers it whole it kneels down and opens its chest to look at her, and only then it can be reached.
 * `iron`: 0 it stands there, 1 the fight, 2 three times open and still, 3 the older Youssef, 4 he has gone, 5 the hand is open, 6 the cup is taken.
 */
export default class Colossus extends Behavior {
  doing: 'waits' | 'walk' | 'slam' | 'swing' | 'kneels' | 'rises' | 'still' = 'waits';
  since = 0;
  done = false;
  yaw = math.PI;
  rest = 0;
  tries = 0;
  opens = 0;
  homeX = 0;
  homeZ = 0;
  foot = 0;

  onStart(): void {
    const at = this.entity.transform3D;
    if (at) [this.homeX, this.homeZ] = [at.x, at.z];
    vars.set('iron', 0);
    vars.set('whole', 0);
  }

  onDialogueEvent(name: string): void {
    if (name === 'begin') {
      vars.set('iron', 1);
      this.begin('walk', 'walk', 1, 0.6);
      audio.music('battle', { fade: 1.5, volume: 0.42 });
    }
  }

  begin(doing: Colossus['doing'], clip: string, speed: number, blend: number): void {
    const a = this.entity.animation;
    if (!a) return;
    [this.doing, this.since, this.done] = [doing, 0, false];
    a.blend = blend;
    a.play(clip);
    a.time = 0;
    a.speed = speed;
  }

  onUpdate(dt: number): void {
    const [at, a, hero, talk] = [this.entity.transform3D, this.entity.animation, world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!at || !a || !hero || !talk) return;
    const iron = Number(vars.get('iron'));
    const [toX, toZ] = [hero.x - at.x, hero.z - at.z];
    const far = math.sqrt(toX * toX + toZ * toZ);
    at.yaw = this.yaw;
    this.since += dt;
    const whole = Number(vars.get('whole'));
    this.chest(dt, whole > 0 || iron >= 2);
    if (this.doing === 'waits') {
      a.play('idle');
      a.speed = 0.4;
      return;
    }
    if (iron >= 2) {
      if (this.doing !== 'still') this.begin('still', 'down', 1, 0.8);
      return;
    }
    if (talk.playing) {
      a.speed = 0.25;
      return;
    }
    if (whole > 0) vars.set('whole', math.clamp(whole - dt, 0, 99));
    this.rest += dt;
    if (this.tries !== Number(vars.get('tries'))) {
      this.tries = Number(vars.get('tries'));
      [at.x, at.z] = [this.homeX, this.homeZ];
      vars.set('whole', 0);
      this.begin('walk', 'walk', 1, 0.2);
    }
    if (Number(vars.get('struck')) === 5) {
      vars.set('struck', 0);
      world.find('Sparks')?.burst(30);
      if (this.doing === 'kneels' && this.since > 0.7) {
        this.opens += 1;
        audio.play('slam', { at: this.entity });
        world.shake(0.12, 0.4);
        vars.set('whole', 0);
        vars.set('opens', this.opens);
        talk.play(DIALOGUE, `opens-${this.opens}`);
        if (this.opens >= 3) {
          vars.set('iron', 2);
          audio.music(undefined, { fade: 3 });
        } else this.begin('rises', 'idle', 1, 0.9);
        return;
      }
      audio.play('clang', { at: this.entity });
      vars.set('caption', texts.get('iron_sings'));
      vars.set('captioned', 130);
    }
    const quick = 1 + 0.16 * this.opens;
    if (whole > 0 && this.doing !== 'kneels' && this.doing !== 'rises') {
      this.begin('kneels', 'down', 1, 0.7);
      audio.play('creak', { at: this.entity, volume: 0.8 });
      audio.play('growl', { at: this.entity, volume: 0.4 });
    }
    if (this.doing === 'kneels') {
      this.face(toX, toZ, dt * 0.9);
      if (whole <= 0) this.begin('rises', 'idle', 1, 0.9);
    } else if (this.doing === 'rises') {
      if (this.since > 1.3) this.back();
    } else if (this.doing === 'walk') {
      this.face(toX, toZ, dt * 1.3 * quick);
      const pace = 1.25 * quick;
      a.speed = 0.75 * quick;
      if (far > 3.1) {
        at.x = math.clamp(at.x + (toX / far) * pace * dt, -9.5, 9.5);
        at.z = math.clamp(at.z + (toZ / far) * pace * dt, -17, -4);
        this.foot += pace * dt;
        if (this.foot > 1.5) {
          this.foot = 0;
          audio.play('thud', { at: this.entity, volume: 0.8, pitch: 0.7 });
          world.shake(0.03, 0.2);
        }
      } else a.speed = 0.3;
      if (this.rest > 2 / quick && far < 5.4) {
        this.begin(far < 3.6 ? 'swing' : 'slam', far < 3.6 ? 'swing' : 'slam', 0.85 * quick, 0.3);
        audio.play('creak', { at: this.entity, pitch: 0.6 });
      }
    } else if (this.doing === 'slam' || this.doing === 'swing') {
      const slam = this.doing === 'slam';
      const when = slam ? 1.5 : 1.25;
      if (a.time < when - 0.35) this.face(toX, toZ, dt * 1.6);
      if (!this.done && a.time > when) {
        this.done = true;
        audio.play('slam', { at: this.entity });
        world.shake(0.16, 0.4);
        const [fx, fz] = [-math.sin(this.yaw), -math.cos(this.yaw)];
        const reach = slam ? 3.3 : 1.9;
        const [hx, hz] = [at.x + fx * reach, at.z + fz * reach];
        world.find('Sparks')?.teleport(hx, 0.1, hz);
        world.find('Sparks')?.burst(60);
        const hit = math.sqrt((hero.x - hx) * (hero.x - hx) + (hero.z - hz) * (hero.z - hz));
        if (hit < (slam ? 2.3 : 2.5) && vars.get('safe') !== true) vars.set('blow', 1);
      }
      if (!a.playing || a.time > when + 1.2) this.back();
    }
  }

  back(): void {
    this.rest = 0;
    this.begin('walk', 'walk', 1, 0.4);
  }

  /** Whole is dark and blue in the chest, broken is rust; the doors before the chair go up. */
  chest(dt: number, open: boolean): void {
    const [mesh, light, bars] = [this.entity.find('Body')?.mesh, this.entity.find('Light of the chest')?.light, this.entity.find('Bars')?.transform3D];
    const t = math.clamp((this.glow += math.clamp((open ? 1 : 0) - this.glow, -dt, dt * 1.6)), 0, 1);
    if (light) light.intensity = 1.8 * t;
    if (bars) bars.y = this.barsAt + 0.36 * t;
    if (mesh) mesh.tint = t > 0.5 ? 0x9fc4ffff : 0xffffffff;
  }
  glow = 0;
  barsAt = 0;

  face(x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }
}
