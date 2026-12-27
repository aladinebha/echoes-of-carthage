import { audio, Behavior, math, texts, vars, world } from 'retro32';

/** Where she stops on the way, on which side, and what she says there. */
const STOPS = [
  { z: 72, x: 1.4, say: 'rania_1' },
  { z: 50.4, x: -0.6, say: 'rania_2' },
  { z: 40, x: 1.3, say: 'rania_3' },
];
/** What she shouts when he comes past here. */
const SHOUTS = [
  { z: 40, say: 'run_1' },
  { z: 21.4, say: 'run_2' },
  { z: 12.6, say: 'run_3' },
  { z: 6.4, say: 'run_4' },
  { z: -3.6, say: 'run_5' },
];
/** The way over the breaking street, from the puddle to the end. */
const FLIGHT = [[1.1, 27], [2.2, 24.5], [2.2, 20.5], [-2.2, 17.5], [-2.2, 12], [0, 9.5], [0, 5.5], [-3.3, 3.2], [-3.3, -4], [2.2, -7.6], [2.2, -13], [0.9, -19], [0.9, -25]] as const;

/** Rania: she walks beside her brother, waits when he looks at something, and runs before him when the street breaks. */
export default class Rania extends Behavior<{
  /** Metres beside him. @min 0 @max 5 */
  beside?: number;
}> {
  yaw = 0;
  since = 9;
  foot = 0;
  stop = 0;
  way = 0;
  shouts = 0;
  side = 1;
  still = 0;

  onUpdate(dt: number): void {
    const [me, hero, a] = [this.entity.transform3D, world.find('Youssef')?.transform3D, this.entity.animation];
    if (!me || !hero || !a) return;
    const act = Number(vars.get('act'));
    this.since += dt;
    if (act > 0) return this.flee(dt, hero.z);

    // Beside him and half a step before him: she knows the way, he does not.
    const [side, talks] = [this.props.beside ?? 1.15, world.find('Talk')?.dialogue?.playing === true];
    if (hero.x > 0.8) this.side = -1;
    else if (hero.x < -0.6) this.side = 1;
    let [x, z] = [hero.x + side * this.side, hero.z - 0.55];
    const next = STOPS[this.stop];
    if (next && hero.z < next.z + 2) {
      this.stop += 1;
      this.say(next.say);
    }
    x = math.clamp(x, -4, 3.9);
    const [dx, dz] = [x - me.x, z - me.z];
    const far = math.sqrt(dx * dx + dz * dz);
    // She starts later than he does and stops later, as people do.
    const pace = talks ? 0 : far > 6 ? 4.4 : far > 0.35 ? math.clamp(far * 1.9, 0, 4.2) : 0;
    this.still = pace < 0.3 ? this.still + dt : 0;
    if (pace >= 0.3) this.go(dx / far, dz / far, pace, dt);
    else {
      this.turn(hero.x - me.x, hero.z - me.z, dt * 3);
      a.speed = 1;
      a.blend = 0.3;
      const speaks = this.since < 3 || (talks && world.find('Talk')?.dialogue?.who === 'rania');
      a.play(speaks ? 'talk' : this.still > 6 ? 'look' : 'idle');
    }
    me.yaw = this.yaw;
  }

  /** She runs ahead and waits for nobody for long, but never so far that he loses her. */
  flee(dt: number, hero: number): void {
    const [me, a] = [this.entity.transform3D, this.entity.animation];
    const [to, shout] = [FLIGHT[this.way], SHOUTS[this.shouts]];
    if (!me || !a) return;
    if (shout && hero < shout.z) {
      this.shouts += 1;
      this.say(shout.say);
    }
    if (!to) {
      a.play('idle');
      return;
    }
    const [dx, dz] = [to[0] - me.x, to[1] - me.z];
    const far = math.sqrt(dx * dx + dz * dz);
    if (far < 0.4) {
      this.way += 1;
      return;
    }
    const lead = hero - me.z;
    this.go(dx / far, dz / far, lead > 8 ? 3.4 : lead < 4 ? 6.2 : 4.9, dt);
    me.yaw = this.yaw;
  }

  go(x: number, z: number, pace: number, dt: number): void {
    const [me, a] = [this.entity.transform3D, this.entity.animation];
    if (!me || !a) return;
    me.x += x * pace * dt;
    me.z += z * pace * dt;
    this.turn(x, z, dt * 8);
    a.blend = 0.22;
    a.speed = pace > 2.6 ? pace / 4 : pace / 1.4;
    a.play(pace > 2.6 ? 'run' : 'walk');
    this.foot += pace * dt;
    if (this.foot > (pace > 2.6 ? 1.2 : 0.72)) {
      this.foot = 0;
      audio.play('step', { at: this.entity, volume: 0.35 });
    }
  }

  turn(x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }

  say(text: string): void {
    const [line, who] = [world.find('Words')?.text2D, world.find('Who')?.text2D];
    if (line) line.text = texts.get(text);
    if (who) who.text = texts.get('rania');
    vars.set('said', 3.2);
    this.since = 0;
    audio.play('voice-r', { at: this.entity });
  }
}
