import { audio, Behavior, math, vars, world } from 'retro32';

const DIALOGUE = 'ch3-s7-colossus';

/** The older Youssef steps between him and the Colossus. He knows every blow before it comes, and in the end he lets one through. */
export default class Older extends Behavior {
  doing: 'away' | 'talks' | 'walk' | 'slash' | 'dodge' | 'hurt' | 'opens' | 'after' | 'goes' = 'away';
  since = 0;
  done = false;
  yaw = 0;
  rest = 0;
  hits = 0;
  met = 0;
  tries = 0;
  wayX = 0;
  wayZ = 0;

  onDialogueEvent(name: string): void {
    if (name === 'duel') {
      vars.set('iron', 3);
      this.begin('walk', 'walk', 1, 0.3);
      audio.music('battle', { fade: 1, volume: 0.42 });
    }
    if (name === 'goes') {
      this.begin('goes', 'walk', 0.8, 0.5);
      vars.set('iron', 4);
    }
  }

  begin(doing: Older['doing'], clip: string, speed: number, blend: number): void {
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
    this.since += dt;
    at.yaw = this.yaw;
    if (this.doing === 'away') {
      if (iron !== 2 || talk.playing) return;
      this.met += dt;
      if (this.met < 0.8) return;
      // Out of the ground, three steps before him.
      const big = world.find('Iron Colossus')?.transform3D;
      const [bx, bz] = [(big?.x ?? 0) - hero.x, (big?.z ?? -12) - hero.z];
      const l = math.clamp(math.sqrt(bx * bx + bz * bz), 0.1, 99);
      const out = math.clamp(l * 0.55, 1.6, 2.6);
      [at.x, at.y, at.z] = [hero.x + (bx / l) * out, 0.02, hero.z + (bz / l) * out];
      this.yaw = math.atan2(-(hero.x - at.x), -(hero.z - at.z));
      world.find('Splash')?.teleport(at.x, 0.1, at.z);
      world.find('Splash')?.burst(50);
      audio.play('spring');
      this.begin('talks', 'idle', 1, 0.1);
      talk.play(DIALOGUE, 'older');
      return;
    }
    if (this.doing === 'talks' || this.doing === 'after') {
      a.play(talk.playing && talk.who === 'older-youssef' ? 'talk' : 'idle');
      this.face(toX, toZ, dt * 3);
      return;
    }
    if (this.doing === 'goes') {
      this.face(-toX, -toZ, dt * 2.5);
      if (this.since > 0.8) [at.x, at.z] = [at.x - math.sin(this.yaw) * 1.1 * dt, at.z - math.cos(this.yaw) * 1.1 * dt];
      if (this.since > 2.4) at.y -= dt * 1.1;
      if (this.since > 2.4 && this.since - dt <= 2.4) audio.play('sink', { volume: 0.6 });
      if (this.since > 4.6) [at.y, this.since] = [-60, 9];
      return;
    }
    if (talk.playing) {
      a.speed = 0.3;
      return;
    }
    if (this.tries !== Number(vars.get('tries'))) {
      this.tries = Number(vars.get('tries'));
      this.hits = 0;
      [at.x, at.z] = [0, -10];
      this.begin('walk', 'walk', 1, 0.2);
    }
    this.rest += dt;
    if (Number(vars.get('struck')) === 6) {
      vars.set('struck', 0);
      const open = this.doing === 'opens' || (this.doing === 'slash' && this.done);
      if (open) {
        this.hits += 1;
        audio.play('thud', { at: this.entity });
        world.shake(0.06, 0.25);
        this.begin('hurt', 'hit', 1.15, 0.06);
        if (this.hits >= 4) {
          audio.music(undefined, { fade: 3 });
          this.begin('after', 'idle', 1, 0.5);
          talk.play(DIALOGUE, 'better');
        }
        return;
      }
      audio.play('clang', { at: this.entity });
      this.dodges(toX, toZ, far);
    }
    if (this.doing === 'walk') {
      this.face(toX, toZ, dt * 5);
      const pace = 2.1;
      a.play(far > 2 ? 'walk' : 'idle');
      a.speed = far > 2 ? 1.7 : 1;
      if (far > 1.9) [at.x, at.z] = [math.clamp(at.x + (toX / far) * pace * dt, -11, 11), math.clamp(at.z + (toZ / far) * pace * dt, -20, 6)];
      // After three blows he lowers his arms and waits.
      if (this.hits >= 3 && this.rest > 1.2 && far < 2.6) this.begin('opens', 'idle', 0.8, 0.3);
      else if (this.rest > 1 && far < 2.4) {
        this.begin('slash', 'slash', 1.25, 0.15);
        audio.play('grunt', { at: this.entity, pitch: 0.85 });
      }
    } else if (this.doing === 'slash') {
      if (a.time < 0.9) this.face(toX, toZ, dt * 4);
      if (!this.done && a.time > 1.15) {
        this.done = true;
        audio.play('slash', { at: this.entity });
        if (far < 2.5 && vars.get('safe') !== true) vars.set('blow', 1);
      }
      // Afterwards he stands open for a moment.
      if (a.time > 1.3) a.speed = 0.55;
      if (!a.playing || a.time > 2.4) this.back();
    } else if (this.doing === 'dodge') {
      const left = math.clamp(1 - this.since / 0.45, 0, 1);
      [at.x, at.z] = [math.clamp(at.x + this.wayX * 6 * left * dt, -11, 11), math.clamp(at.z + this.wayZ * 6 * left * dt, -20, 6)];
      this.face(toX, toZ, dt * 6);
      if (this.since > 0.6) {
        this.back();
        this.rest = 0.5;
      }
    } else if (this.doing === 'hurt' && this.since > 0.8) this.back();
    else if (this.doing === 'opens') {
      this.face(toX, toZ, dt * 4);
      if (this.since > 6) this.back();
    }
  }

  dodges(x: number, z: number, far: number): void {
    const l = math.clamp(far, 0.1, 99);
    const side = this.hits % 2 ? 1 : -1;
    [this.wayX, this.wayZ] = [(-x / l) * 0.6 + (z / l) * 0.8 * side, (-z / l) * 0.6 - (x / l) * 0.8 * side];
    this.begin('dodge', 'dodge', 1.5, 0.08);
    this.entity.animation && (this.entity.animation.time = 0.22);
    audio.play('rush', { at: this.entity });
  }

  back(): void {
    this.rest = 0;
    this.begin('walk', 'walk', 1, 0.3);
  }

  face(x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }
}
