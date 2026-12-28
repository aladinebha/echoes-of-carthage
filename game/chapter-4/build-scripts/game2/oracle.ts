import { audio, Behavior, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch2-s5-temple';
/** How long the ground glows before the fire comes out of it. */
const GLOWS = 1.05;
const EMBERS = 4;

/**
 * The Ashen Oracle. No blow ends this fight. She stands between him and three small fires; a blow only makes her stop for a moment.
 * `ash`: 0 she waits, 1 the fight, 2 the last fire is out, 3 she has the cup, 4 she is gone.
 */
export default class Oracle extends Behavior {
  doing: 'waits' | 'walk' | 'cast' | 'ring' | 'slam' | 'hurt' | 'dazed' | 'still' | 'goes' = 'waits';
  since = 0;
  done = false;
  yaw = math.PI;
  rest = 0;
  hits = 0;
  turn = 0;
  tries = 0;
  homeX = 0;
  homeZ = 0;
  /** The fires in the ground: seconds since each began to glow, or -1. */
  embers = [-1, -1, -1, -1];
  /** The ring of fire: how wide it is, or -1. */
  ring = -1;
  burnt = false;

  onStart(): void {
    const at = this.entity.transform3D;
    if (at) [this.homeX, this.homeZ] = [at.x, at.z];
    vars.set('ash', 0);
  }

  onDialogueEvent(name: string): void {
    if (name === 'begin') {
      vars.set('ash', 1);
      this.begin('walk', 'walk', 1, 0.4);
      audio.music('battle', { fade: 1.5, volume: 0.42 });
    }
    if (name === 'lets-go') {
      vars.set('ash', 4);
      this.begin('goes', 'idle', 0.4, 0.8);
      audio.play('sink', { volume: 0.5 });
    }
  }

  begin(doing: Oracle['doing'], clip: string, speed: number, blend: number): void {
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
    const ash = Number(vars.get('ash'));
    const [toX, toZ] = [hero.x - at.x, hero.z - at.z];
    const far = math.sqrt(toX * toX + toZ * toZ);
    at.yaw = this.yaw;
    this.since += dt;
    this.fires(dt, hero.x, hero.z, ash === 1 && !talk.playing);
    if (this.doing === 'waits') {
      a.play('idle');
      a.speed = 0.7;
      return;
    }
    if (this.doing === 'goes') {
      // She becomes ash, and the ash rises.
      const body = this.entity.find('Body')?.mesh;
      const t = math.clamp((this.since - 1) / 4, 0, 1);
      if (body) body.glowStrength = 1.6 * (1 - t);
      at.y = -2.6 * t * t;
      const dust = world.find('Ash of her')?.particles;
      if (dust) dust.playing = this.since > 0.6 && this.since < 5;
      if (this.since > 6) at.y = -60;
      return;
    }
    if (ash >= 2) {
      if (this.doing !== 'still') this.begin('still', 'idle', 0.6, 0.8);
      this.face(toX, toZ, dt * 0.8);
      return;
    }
    if (talk.playing) {
      a.speed = 0.35;
      return;
    }
    this.rest += dt;
    if (this.tries !== Number(vars.get('tries'))) {
      this.tries = Number(vars.get('tries'));
      [at.x, at.z, this.ring, this.hits] = [this.homeX, this.homeZ, -1, 0];
      this.embers = this.embers.map(() => -1);
      this.begin('walk', 'walk', 1, 0.2);
    }
    const out = Number(vars.get('quenched'));
    if (Number(vars.get('struck')) === 6) {
      vars.set('struck', 0);
      this.hits += 1;
      audio.play('thud', { at: this.entity });
      world.shake(0.08, 0.25);
      if (this.hits >= 3) {
        // Three blows, and for a while she only holds her head: time to carry water.
        this.hits = 0;
        this.begin('dazed', 'hit', 0.45, 0.1);
        vars.set('caption', texts.get('dazed'));
        vars.set('captioned', 150);
      } else if (this.doing !== 'dazed') this.begin('hurt', 'hit', 1.1, 0.08);
    }
    const quick = 1 + 0.14 * out;
    if (this.doing === 'dazed') {
      if (this.since > 2.4) a.speed = 0;
      if (this.since > 7.5) this.begin('walk', 'walk', 1, 0.5);
      return;
    }
    if (this.doing === 'walk') {
      this.face(toX, toZ, dt * 2);
      // She does not go far from the fires.
      const pace = 1.05 * quick;
      a.speed = 1.3 * quick;
      if (far > 2.2) {
        at.x = math.clamp(at.x + (toX / far) * pace * dt, -7, 7);
        at.z = math.clamp(at.z + (toZ / far) * pace * dt, -16, -5);
      } else a.speed = 0.5;
      if (this.rest > 2.6 / quick) {
        this.turn += 1;
        if (far < 3) this.begin('slam', 'slam', 1.15 * quick, 0.2);
        else if (this.turn % 3 === 0) this.begin('ring', 'cast2', 1.2 * quick, 0.25);
        else this.begin('cast', 'cast', quick, 0.25);
        audio.play('burn', { at: this.entity, volume: 0.7 });
      }
    } else if (this.doing === 'cast') {
      if (a.time < 1.2) this.face(toX, toZ, dt * 2.5);
      if (!this.done && a.time > 1.4) {
        this.done = true;
        // Where he stands, and on both sides of where he goes.
        const spots = [[hero.x, hero.z], [hero.x + 2.2, hero.z - 1], [hero.x - 2.1, hero.z + 0.8], [(hero.x + at.x) / 2, (hero.z + at.z) / 2]];
        for (const [i, [x = 0, z = 0]] of spots.entries()) {
          if (i > 1 + out) break;
          world.find(`Ember ${i + 1}`)?.teleport(x, 0.03, z);
        }
        this.embers = this.embers.map((v, i) => (i > 1 + out ? v : -0.16 * i - 0.001));
      }
      if (!a.playing || a.time > 2.6) this.back();
    } else if (this.doing === 'ring') {
      if (!this.done && a.time > 1.7) {
        this.done = true;
        [this.ring, this.burnt] = [0.8, false];
        audio.play('slam', { at: this.entity, volume: 0.7 });
      }
      if (!a.playing || a.time > 3) this.back();
    } else if (this.doing === 'slam') {
      if (a.time < 1) this.face(toX, toZ, dt * 1.6);
      if (!this.done && a.time > 1.45) {
        this.done = true;
        audio.play('slam', { at: this.entity });
        world.shake(0.12, 0.3);
        world.find('Sparks')?.teleport(at.x - math.sin(this.yaw) * 1.4, 0.1, at.z - math.cos(this.yaw) * 1.4);
        world.find('Sparks')?.burst(40);
        if (far < 3) this.burns();
      }
      if (!a.playing || a.time > 2.7) this.back();
    } else if (this.doing === 'hurt' && this.since > 0.7) this.begin('walk', 'walk', 1, 0.25);
  }

  back(): void {
    this.rest = 0;
    this.begin('walk', 'walk', 1, 0.35);
  }

  burns(): void {
    if (vars.get('safe') !== true) vars.set('blow', 1);
  }

  /** The fires in the ground, and the ring that runs outwards. */
  fires(dt: number, x: number, z: number, live: boolean): void {
    for (let i = 0; i < EMBERS; i++) {
      const e = world.find(`Ember ${i + 1}`);
      const [at, light, fire] = [e?.transform3D, e?.light, e?.particles];
      let t = this.embers[i] ?? -1;
      if (!at || !light || !fire) continue;
      if (t === -1 || !live) {
        light.intensity = 0;
        fire.playing = false;
        const spot = world.find(`Glow ${i + 1}`)?.transform3D;
        if (spot) spot.y = -9;
        this.embers[i] = -1;
        continue;
      }
      const was = t;
      t += dt;
      const spot = world.find(`Glow ${i + 1}`)?.transform3D;
      if (spot) [spot.x, spot.y, spot.z] = [at.x, t < GLOWS + 0.7 ? 0.02 : -9, at.z];
      light.intensity = t < GLOWS ? math.clamp(t, 0, 1) * 1.3 : 2.6 * math.clamp(1 - (t - GLOWS) / 0.8, 0, 1);
      fire.playing = t > GLOWS && t < GLOWS + 0.55;
      if (was < GLOWS && t >= GLOWS) {
        audio.play('burn', { at: e, volume: 0.9 });
        if ((at.x - x) * (at.x - x) + (at.z - z) * (at.z - z) < 1.55) this.burns();
      }
      this.embers[i] = t > GLOWS + 1.1 ? -1 : t;
    }
    const ring = world.find('Ring of fire')?.transform3D;
    const me = this.entity.transform3D;
    if (!ring || !me) return;
    if (this.ring < 0 || !live) {
      ring.y = -9;
      this.ring = -1;
      return;
    }
    const was = this.ring;
    this.ring += dt * 5.2;
    [ring.x, ring.y, ring.z] = [me.x, 0.05, me.z];
    [ring.scaleX, ring.scaleY, ring.scaleZ] = [this.ring, 1 - this.ring / 16, this.ring];
    const far = math.sqrt((x - me.x) * (x - me.x) + (z - me.z) * (z - me.z));
    if (!this.burnt && was <= far && this.ring > far) {
      this.burnt = true;
      this.burns();
    }
    if (this.ring > 11) this.ring = -1;
  }

  face(x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }
}
