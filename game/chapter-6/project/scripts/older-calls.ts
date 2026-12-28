import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch6-s3-chamber';
const CALLS = ['in-1', 'in-2', 'in-3'];
const ANSWERS = ['answer-1', 'answer-2', 'answer-3'];
const AGAIN = ['again_1', 'again_2', 'again_3'];

/** The older Youssef in the chamber. Nobody strikes back at him: one steps aside, stays out of the water, and says her name. */
export default class Calls extends Behavior {
  doing: 'away' | 'comes' | 'talks' | 'walk' | 'slash' | 'wades' | 'calls' | 'out' | 'listens' | 'rim' | 'sits' = 'away';
  since = 0;
  done = false;
  yaw = 0;
  rest = 0;
  /** How often he has struck in this round. */
  struck = 0;
  round = 0;
  hurts = 0;
  tries = 0;
  /** Seconds since he has called. */
  quiet = 0;
  wet = 0;
  push = 0;
  /** The round in which he has said how it begins. */
  warned = -1;
  told = false;
  began = false;

  onDialogueEvent(name: string): void {
    if (name === 'duel') {
      vars.set('bout', 2);
      vars.set('holding', 0);
      vars.set('hands', 4);
      audio.music('battle', { fade: 1, volume: 0.36 });
      this.begin('walk', 'walk', 1, 0.3);
    }
    if (name === 'quiet') audio.music(undefined, { fade: 2 });
    if (name === 'sits') this.begin('rim', 'walk', 0.8, 0.4);
  }

  begin(doing: Calls['doing'], clip: string, speed: number, blend: number): void {
    const a = this.entity.animation;
    if (!a) return;
    [this.doing, this.since, this.done] = [doing, 0, false];
    a.blend = blend;
    a.play(clip);
    a.time = 0;
    a.speed = speed;
  }

  face(x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }

  /** Towards a place, on the ground as it is there. True when he is there. */
  goes(x: number, z: number, pace: number, dt: number, near = 0.2): boolean {
    const at = this.entity.transform3D;
    if (!at) return true;
    const [dx, dz] = [x - at.x, z - at.z];
    const far = math.sqrt(dx * dx + dz * dz);
    if (far < near) return true;
    at.x += (dx / far) * pace * dt;
    at.z += (dz / far) * pace * dt;
    this.face(dx, dz, dt * 5);
    return false;
  }

  onUpdate(dt: number): void {
    const [at, a, hero, talk] = [this.entity.transform3D, this.entity.animation, world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!at || !a || !hero || !talk) return;
    const [toX, toZ] = [hero.x - at.x, hero.z - at.z];
    const far = math.sqrt(toX * toX + toZ * toZ);
    const out = math.sqrt(hero.x * hero.x + hero.z * hero.z);
    this.since += dt;
    at.yaw = this.yaw;
    if (this.doing === 'away') {
      if (Number(vars.get('bout')) !== 1) return;
      [at.x, at.y, at.z] = [0, 0, 8.2];
      this.yaw = 0;
      audio.play('step', { at: this.entity });
      this.begin('comes', 'walk', 1, 0.1);
      return;
    }
    if (this.doing !== 'sits') {
      const r = math.sqrt(at.x * at.x + at.z * at.z);
      const ground = r > 4.3 ? 0 : r > 3.8 ? -0.26 : -0.55;
      at.y += math.clamp(ground - at.y, -dt * 1.6, dt * 1.6);
    }
    if (this.doing === 'comes') {
      // Round the pool to him, while the last words are still being said.
      const side = hero.x < 0 ? -1 : 1;
      if (this.since < 1.6) this.goes(side * 2.6, 6.2, 1.3, dt);
      else if (at.z > 0.5 || far > 3.2) {
        const angle = math.atan2(at.x, at.z) + side * 0.35;
        this.goes(6.1 * math.sin(angle), 6.1 * math.cos(angle), 2.6, dt);
        a.speed = 1.6;
      } else if (!talk.playing) {
        this.begin('talks', 'idle', 1, 0.3);
        talk.play(DIALOGUE, 'meets');
      } else {
        a.play('idle');
        this.face(toX, toZ, dt * 4);
      }
      return;
    }
    if (this.doing === 'talks' || this.doing === 'listens') {
      a.speed = 1;
      a.play(talk.playing && talk.who === 'older-youssef' ? 'talk' : 'idle');
      this.face(toX, toZ, dt * 3);
      if (this.doing === 'listens' && !talk.playing && !this.told) {
        this.told = true;
        talk.play(DIALOGUE, 'seventeen');
      }
      return;
    }
    if (this.doing === 'rim') {
      a.play('walk');
      if (this.goes(-3.0, 3.0, 1.0, dt)) {
        [at.x, at.z] = [-3.12, 3.12];
        this.yaw = math.atan2(-3, 3);
        this.begin('sits', 'sit', 1, 0.6);
      }
      return;
    }
    if (this.doing === 'sits') {
      at.y += math.clamp(-0.5 - at.y, -dt * 0.5, dt * 0.5);
      if (!talk.playing && this.since > 1.2) vars.set('duel_over', true);
      return;
    }
    // Every blow that hits him washes a letter from his hand.
    const hurts = Number(vars.get('hurts'));
    if (hurts > this.hurts) vars.set('letters', math.clamp(Number(vars.get('letters')) - (hurts - this.hurts), 0, 5));
    this.hurts = hurts;
    if (this.tries !== Number(vars.get('tries'))) {
      this.tries = Number(vars.get('tries'));
      this.struck = 0;
      this.wet = 0;
      vars.set('bout', 2);
      [at.x, at.z] = [0, -6];
      this.begin('walk', 'walk', 1, 0.2);
      return;
    }
    if (this.push > 0) {
      // The water carries him back to the edge.
      this.push -= dt;
      const r = math.clamp(out, 0.4, 99);
      if (out < 5) [hero.x, hero.z] = [hero.x + (hero.x / r) * 6 * dt, hero.z + (out < 0.4 ? 1 : hero.z / r) * 6 * dt];
    }
    if (talk.playing) {
      if (this.doing === 'calls') a.play(talk.who === 'older-youssef' ? 'talk' : 'idle');
      else a.speed = 0.3;
      return;
    }
    if (Number(vars.get('letters')) <= 0) {
      a.play('idle');
      return;
    }
    this.rest += dt;
    if (this.doing === 'walk') {
      this.hint('step_aside');
      a.play(far > 2 ? 'walk' : 'idle');
      a.speed = far > 2 ? 1.7 : 1;
      if (far > 1.9) this.goes(hero.x, hero.z, 2.2 + 0.2 * this.round, dt);
      else this.face(toX, toZ, dt * 5);
      if (this.rest > 1 && far < 2.4) {
        this.begin('slash', 'slash', 1.2 + 0.08 * this.round, 0.15);
        audio.play('grunt', { at: this.entity, pitch: 0.85 });
      }
    } else if (this.doing === 'slash') {
      this.hint('step_aside');
      if (a.time < 0.85) this.face(toX, toZ, dt * 4);
      if (!this.done && a.time > 1.15) {
        this.done = true;
        audio.play('slash', { at: this.entity });
        if (far < 2.5 && vars.get('safe') !== true) vars.set('blow', 1);
        else this.struck += 1;
      }
      if (a.time > 1.3) a.speed = 0.6;
      if (!a.playing || a.time > 2.3) {
        this.rest = 0;
        this.begin(this.struck > this.round ? 'wades' : 'walk', 'walk', 1, 0.3);
      }
    } else if (this.doing === 'wades') {
      // He has struck past him often enough: now he goes in himself and calls.
      vars.set('bout', 3);
      a.speed = 1.1;
      if (this.goes(0, 0, 1.7, dt)) {
        this.begin('calls', 'idle', 1, 0.4);
        this.quiet = 0;
        this.began = false;
      }
      if (at.y < -0.2 && this.since - dt < 0.02) audio.play('drop');
      this.hint('stay_out');
      this.throws(dt, out, talk);
    } else if (this.doing === 'calls') {
      this.face(toX, toZ, dt * 3);
      a.play('idle');
      if (!this.began) {
        this.began = true;
        talk.play(DIALOGUE, CALLS[this.round] ?? 'in-1');
        return;
      }
      this.quiet += dt;
      if (this.quiet > 8) {
        this.quiet = 0;
        vars.set('caption', texts.get(AGAIN[this.round] ?? 'again_1'));
        vars.set('captioned', 170);
        a.play('talk');
      }
      if (this.throws(dt, out, talk)) return;
      const near = out < 6;
      this.hint(near ? 'say_at_rim' : 'to_the_rim');
      if (near && this.wet <= 0 && input.pressed('use')) {
        vars.set('letters', 5);
        audio.play('spring', { volume: 0.7 });
        audio.play('breath');
        world.find('Splash')?.teleport(hero.x * 0.7, -0.2, hero.z * 0.7);
        world.find('Splash')?.burst(24);
        talk.play(DIALOGUE, ANSWERS[this.round] ?? 'answer-1');
        this.round += 1;
        vars.set('round', this.round);
        this.struck = 0;
        if (this.round >= 3) {
          vars.set('bout', 4);
          vars.set('hands', 3);
          this.begin('listens', 'idle', 1, 0.4);
        } else {
          vars.set('bout', 2);
          this.rest = 0;
          this.begin('walk', 'walk', 1, 0.3);
        }
      }
    }
  }

  /** Whoever goes in after her is where he has been for seventeen years: the water throws him out. */
  throws(dt: number, out: number, talk: { play(dialogue: string, passage: string): void }): boolean {
    if (this.wet > 0) {
      this.wet -= dt;
      return true;
    }
    if (out > 3.95) return false;
    this.wet = 1.2;
    this.push = 1;
    vars.set('blow', 1);
    audio.play('sink');
    world.shake(0.08, 0.4);
    if (this.warned !== this.round) {
      this.warned = this.round;
      talk.play(DIALOGUE, 'followed');
    }
    return true;
  }

  hint(id: string): void {
    if (Number(vars.get('prompted')) > 1) return;
    vars.set('prompt', texts.get(id));
    vars.set('prompted', 2);
  }
}
