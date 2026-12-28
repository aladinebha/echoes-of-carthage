import { audio, Behavior, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch4-s4-admiral';
/** The bollards of the pier. */
const POSTS = [
  { x: -6, z: -3.4 },
  { x: 6, z: -3.4 },
  { x: 0, z: -1.2 },
];
const LINKS = 18;

/**
 * The Abyssal Admiral stands in the lake and throws his chain. Whoever stands behind a bollard makes the chain catch on it, and then it can be laid round.
 * `lake`: 0 they talk, 1 the fight, 2 he is under water, 3 the names, 4 the last throw, 5 the chain lies on the ground, 6 he carries it, 7 landed, 8 gone, 9 the bowl is taken.
 */
export default class Admiral extends Behavior {
  doing: 'waits' | 'drifts' | 'aims' | 'flies' | 'caught' | 'back' | 'ram' | 'still' = 'waits';
  since = 0;
  yaw = math.PI;
  tries = 0;
  round = 0;
  /** Where the chain goes to, and how far it is out, 0 to 1. */
  toX = 0;
  toZ = 0;
  out = 0;
  post = -1;
  hit = false;
  /** The wave: its lane, from which side, and whether it has hit. */
  lane = 0;
  side = 1;
  down = 0;

  onDialogueEvent(name: string): void {
    if (name === 'begin') {
      vars.set('lake', 1);
      this.begin('drifts', 'idle');
      audio.music('battle', { fade: 1.5, volume: 0.42 });
    }
    if (name === 'last') {
      vars.set('lake', 4);
      this.begin('drifts', 'idle');
    }
    if (name === 'sinks') {
      vars.set('lake', 8);
      this.down = 0.01;
      audio.play('sink', { at: this.entity });
    }
  }

  begin(doing: Admiral['doing'], clip: string, at = 0, speed = 1): void {
    [this.doing, this.since] = [doing, 0];
    const a = this.entity.animation;
    if (!a) return;
    a.blend = 0.4;
    a.play(clip);
    if (at) a.time = at;
    a.speed = speed;
  }

  onUpdate(dt: number): void {
    const [me, hero, talk, a] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue, this.entity.animation];
    if (!me || !hero || !talk || !a) return;
    const lake = Number(vars.get('lake'));
    this.since += dt;
    const by = math.atan2(-(hero.x - me.x), -(hero.z - me.z)) - this.yaw;
    if (lake < 7) this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -dt * 1.4, dt * 1.4);
    me.yaw = this.yaw;
    if (this.down > 0) {
      this.down += dt;
      me.y = -1.5 - this.down * this.down * 0.35;
      const light = this.entity.find('Light of his head')?.light;
      if (light) light.intensity = math.clamp(2.2 - this.down, 0, 2.2);
      if (me.y < -40) me.y = -40;
      this.draw(-1, 0, 0, 0);
      return;
    }
    if (this.tries !== Number(vars.get('tries'))) {
      this.tries = Number(vars.get('tries'));
      this.out = 0;
      vars.set('caught', 0);
      this.begin('drifts', 'idle');
    }
    const [handX, handY, handZ] = [me.x - math.sin(this.yaw) * 1.6, me.y + 3.9, me.z - math.cos(this.yaw) * 1.6];
    const held = Number(vars.get('held_chain'));
    if (talk.playing || lake === 0 || lake === 2 || lake === 3) {
      this.out = math.clamp(this.out - dt * 2, 0, 1);
      this.draw(this.out, handX, handY, handZ);
      return;
    }
    if (lake === 5 || lake === 6 || lake === 7) {
      if (this.doing !== 'still') this.begin('still', lake === 7 ? 'kneel' : 'idle');
      this.out = 1;
      if (lake === 6) [this.toX, this.toZ] = [hero.x, hero.z - 0.3];
      if (lake === 7) {
        const p = POSTS[Number(vars.get('last_post')) - 1];
        if (p) [this.toX, this.toZ] = [p.x, p.z];
        // He comes nearer, hand over hand, and then he kneels.
        me.z = math.lerp(me.z, -11.2, math.clamp(dt * 0.5, 0, 1));
        if (a.clip !== 'kneel') this.begin('still', 'kneel', 0, 0.6);
        if (a.time > 1.05) a.speed = 0;
      }
      this.draw(1, handX, handY, handZ, lake === 5 ? 0.12 : 1.0);
      return;
    }
    if (this.doing === 'waits' || this.doing === 'still') this.begin('drifts', 'idle');
    const count = Number(vars.get('posts'));
    if (this.doing === 'drifts') {
      me.x = math.clamp(me.x + math.clamp(hero.x * 0.8 - me.x, -dt * 1.7, dt * 1.7), -7, 7);
      a.play('walk');
      this.out = math.clamp(this.out - dt * 2, 0, 1);
      if (this.since > (lake === 4 ? 1.4 : 2.1 - 0.4 * count)) {
        this.round += 1;
        if (lake === 1 && this.round % 3 === 2) {
          // A ship comes: its horn, and a light along the lane.
          this.lane = math.clamp(hero.z, -7, 6);
          this.side = hero.x > 0 ? 1 : -1;
          this.hit = false;
          this.begin('ram', 'swing', 0, 0.8);
          audio.play('horn', { volume: 0.8 });
          vars.set('caption', texts.get('ship_comes'));
          vars.set('captioned', 150);
        } else {
          this.begin('aims', 'throw', 2.2, 1.35);
          audio.play('creak', { at: this.entity, pitch: 0.7 });
        }
      }
    } else if (this.doing === 'aims') {
      if (this.since < 0.95) {
        const [dx, dz] = [hero.x - me.x, hero.z - me.z];
        const l = math.clamp(math.sqrt(dx * dx + dz * dz), 1, 99);
        const more = lake === 4 ? -1.2 : 1.6;
        [this.toX, this.toZ] = [hero.x + (dx / l) * more, hero.z + (dz / l) * more];
      }
      if (this.since > 1.35) {
        this.begin('flies', 'throw', 4.4, 1.2);
        this.hit = false;
        this.post = -1;
        audio.play('chain');
        if (lake === 1) {
          // Does a free bollard stand in its way, nearer than he does?
          const [dx, dz] = [this.toX - me.x, this.toZ - me.z];
          const l = math.sqrt(dx * dx + dz * dz);
          const his = ((hero.x - me.x) * dx + (hero.z - me.z) * dz) / l;
          for (const [i, p] of POSTS.entries()) {
            if (vars.get(`post_${i + 1}`) === true) continue;
            const along = ((p.x - me.x) * dx + (p.z - me.z) * dz) / l;
            const off = ((p.x - me.x) * dz - (p.z - me.z) * dx) / l;
            if (off < 1.15 && off > -1.15 && along < his + 0.4) {
              this.post = i;
              [this.toX, this.toZ] = [p.x, p.z];
            }
          }
        }
      }
    } else if (this.doing === 'flies') {
      this.out = math.clamp(this.out + dt * 4.2, 0, 1);
      if (this.out >= 1 && !this.hit) {
        this.hit = true;
        world.shake(0.08, 0.3);
        audio.play(this.post >= 0 ? 'clang' : 'slam', { volume: 0.8 });
        world.find('Sparks')?.teleport(this.toX, this.post >= 0 ? 1.1 : 0.1, this.toZ);
        world.find('Sparks')?.burst(this.post >= 0 ? 40 : 20);
        if (lake === 4) {
          [vars.set('chain_x', this.toX), vars.set('chain_z', this.toZ)];
          vars.set('lake', 5);
          return;
        }
        if (this.post >= 0) {
          vars.set('caught', this.post + 1);
          this.begin('caught', 'pull', 0, 1);
          return;
        }
        const [dx, dz] = [this.toX - me.x, this.toZ - me.z];
        const l = math.sqrt(dx * dx + dz * dz);
        const off = ((hero.x - me.x) * dz - (hero.z - me.z) * dx) / l;
        if (off < 0.75 && off > -0.75 && vars.get('safe') !== true) vars.set('blow', 1);
      }
      if (this.since > 0.75) this.begin('back', 'idle');
    } else if (this.doing === 'caught') {
      a.speed = 1.2;
      if (a.time > 3.2) a.time = 1.2;
      if (Number(vars.get('caught')) === 0) this.begin('back', 'hit');
      else if (this.since > 7) {
        // It has slipped off again.
        vars.set('caught', 0);
        audio.play('chain');
        this.begin('back', 'idle');
      }
    } else if (this.doing === 'back') {
      this.out = math.clamp(this.out - dt * 1.4, 0, 1);
      if (this.since > 1.1) this.begin('drifts', 'walk');
    } else if (this.doing === 'ram') {
      this.wave(hero);
      if (this.since > 4.2) this.begin('drifts', 'walk');
    }
    if (this.doing !== 'ram') this.wave();
    this.aim(this.doing === 'aims' ? this.since : -1, me.x, me.z);
    this.draw(held > 0 ? 1 : this.out, handX, handY, handZ);
  }

  /** The line on the ground that says where the chain will go. */
  aim(t: number, x: number, z: number): void {
    const line = world.find('Line of the chain');
    if (!line?.transform3D) return;
    if (t < 0) {
      line.transform3D.y = -9;
      return;
    }
    const [dx, dz] = [this.toX - x, this.toZ - z];
    [line.transform3D.x, line.transform3D.y, line.transform3D.z] = [(x + this.toX) / 2, 0.05, (z + this.toZ) / 2];
    line.transform3D.yaw = math.atan2(-dx, -dz);
    line.transform3D.scaleZ = math.sqrt(dx * dx + dz * dz);
// It grows broader until he throws.
    line.transform3D.scaleX = 0.04 + 0.16 * math.clamp(t, 0, 1) * (t > 0.95 ? 0.7 + 0.3 * math.sin(t * 40) : 1);
  }

  /** The bow wave of a ship runs across the pier. */
  wave(hero?: { x: number; z: number }): void {
    const [wave, lane, ship] = [world.find('Bow wave')?.transform3D, world.find('Lane')?.transform3D, world.find('Ramming ship')?.transform3D];
    if (!wave || !lane || !ship) return;
    if (!hero) {
      [wave.y, lane.y, ship.y] = [-9, -9, -60];
      return;
    }
    const t = this.since;
    [lane.y, lane.z] = [t < 1.9 ? 0.025 : -9, this.lane];
    [ship.x, ship.y, ship.z] = [this.side * (26 - 7.5 * math.clamp((t - 0.6) / 1.3, 0, 1) + 5 * math.clamp((t - 2.6) / 1.6, 0, 1)), -1.6, this.lane];
    ship.yaw = this.side > 0 ? 0 : math.PI;
    if (t < 1.75) {
      wave.y = -9;
      return;
    }
    const x = this.side * (12 - 24 * ((t - 1.75) / 1.35));
    wave.yaw = this.side > 0 ? 0 : math.PI;
    [wave.x, wave.y, wave.z] = [x, x * this.side > -11 ? 0 : -9, this.lane];
    if (t - 1.75 < 0.03) [audio.play('slam'), audio.play('rush'), world.shake(0.14, 0.7)];
    const [ax, az] = [hero.x - x, hero.z - this.lane];
    if (!this.hit && wave.y > -1 && ax < 0.9 && ax > -0.9 && az < 1.5 && az > -1.5 && vars.get('safe') !== true) {
      this.hit = true;
      vars.set('blow', 1);
    }
  }

  /** The chain itself: links on a bow between his hand and its end. */
  draw(out: number, x: number, y: number, z: number, high = 0.12): void {
    const caught = Number(vars.get('caught')) > 0 || Number(vars.get('lake')) === 7;
    const end = caught ? 1.05 : high;
    const [tx, ty, tz] = [math.lerp(x, this.toX, out), math.lerp(y, end, out), math.lerp(z, this.toZ, out)];
    const sag = caught && this.doing === 'caught' ? 0.15 : 1.1 * out;
    let [px, py, pz] = [x, y, z];
    for (let i = 1; i <= LINKS; i++) {
      const link = world.find(`Link ${i}`)?.transform3D;
      if (!link) continue;
      if (out <= 0.02) {
        link.y = -90;
        continue;
      }
      const u = i / LINKS;
      const [nx, nz] = [math.lerp(x, tx, u), math.lerp(z, tz, u)];
      let ny = math.lerp(y, ty, u) - sag * 4 * u * (1 - u);
      if (nz > -8.9 && nx < 10.9 && nx > -10.9 && ny < 0.1) ny = 0.1;
      const [dx, dy, dz] = [nx - px, ny - py, nz - pz];
      const flat = math.sqrt(dx * dx + dz * dz);
      [link.x, link.y, link.z] = [px, py, pz];
      link.yaw = math.atan2(-dx, -dz);
      const [tilt, piece] = [world.find(`Link ${i} tilt`)?.transform3D, world.find(`Link ${i} itself`)?.transform3D];
      if (tilt) tilt.yaw = math.atan2(dy, flat);
      if (piece) piece.scaleZ = math.sqrt(flat * flat + dy * dy);
      [px, py, pz] = [nx, ny, nz];
    }
    // The posts that have been taken keep a piece of chain round them.
    for (let i = 0; i < 3; i++) {
      const turn = world.find(`Chain round post ${i + 1}`)?.transform3D;
      if (turn) turn.y = vars.get(`post_${i + 1}`) === true ? 0 : -9;
    }
    if (Number(vars.get('talk_chain')) > 0) {
      const n = Number(vars.get('talk_chain'));
      vars.set('talk_chain', 0);
      world.find('Talk')?.dialogue?.play(DIALOGUE, `chain-${n}`);
    }
  }
}
