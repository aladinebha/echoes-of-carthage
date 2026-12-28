import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch3-s4-camp';
const FIRES = [
  { x: -14, z: -13 },
  { x: 1, z: -28 },
  { x: 15, z: -13 },
];
const PENS = [
  { x: -17, z: -27 },
  { x: 3, z: -46 },
  { x: 18, z: -29 },
];
const HOME = { x: 0, z: 3 };
const RIVER = -57;

/**
 * Riding without reins: she runs by herself. Whoever pulls (back) makes her stop, left and right are asked for with the knees.
 * First round three fires, then through the burning camp from pen to pen.
 */
export default class Ride extends Behavior<{
  /** The huts, as "x,z x,z …". */
  huts: string;
}> {
  since = 0;
  rides = false;
  /** Seconds since he has mounted. */
  up = 0;
  speed = 0;
  yaw = 0;
  /** How far the ground has gone by, for the hooves. */
  foot = 0;
  x = 3;
  z = -1;
  pulls = 0;
  pulling = false;
  seen = [false, false, false];
  opened = [-1, -1, -1];
  /** Seconds since the fire, or -1. */
  fire = -1;
  over = false;
  leaves = -1;
  camX = 0;
  camZ = 0;

  onStart(): void {
    this.show(false);
  }

  onDialogueEvent(name: string): void {
    if (name === 'fire') this.fire = 0;
    if (name === 'leaves') this.leaves = 0;
  }

  /** On her back, or on foot. */
  show(up: boolean): void {
    const [walks, rides] = [world.find('Youssef')?.find('Body')?.mesh, world.find('Youssef on the horse')?.find('Body')?.mesh];
    if (walks) walks.visible = !up;
    if (rides) rides.visible = up;
  }

  say(name: string): void {
    vars.set('caption', texts.get(name));
    vars.set('captioned', 170);
  }

  onUpdate(dt: number): void {
    const [hero, talk, horse, rider, eye, camera] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue, world.find('Mare'), world.find('Youssef on the horse')?.transform3D, world.find('Eye')?.transform3D, world.find('Camera')?.camera3D];
    const [at, a] = [horse?.transform3D, horse?.animation];
    if (!hero || !talk || !at || !a || !rider || !eye || !camera) return;
    this.since += dt;
    const night = vars.get('night_ride') === true && !talk.playing;
    const lesson = vars.get('may_ride') === true && vars.get('can_ride') !== true && !talk.playing;
    let hint = '';
    if (!this.rides) {
      const [dx, dz] = [hero.x - this.x, hero.z - this.z];
      const all = this.seen.every((q) => q);
      if (((lesson && !all) || (night && !this.over)) && this.leaves < 0) {
        hint = dx * dx + dz * dz < 6 ? 'mount' : 'to_mare';
        if (hint === 'mount' && input.pressed('use')) {
          [this.rides, this.up, this.speed] = [true, 0, 0];
          [this.camX, this.camZ] = [eye.x + camera.offsetX, eye.z + camera.offsetZ];
          vars.set('busy', 1);
          this.show(true);
          audio.play('step');
          audio.play('breath', { volume: 0.6, pitch: 1.6 });
        }
      }
      a.play('idle');
      a.speed = 1;
    } else this.ride(dt, hero, talk, at, a, rider, eye, camera, night);
    [at.x, at.z, at.yaw] = [this.x, this.z, this.yaw];
    this.burns(dt, talk);
    this.runs(dt);
    if (hint && !talk.playing) {
      vars.set('prompt', texts.get(hint));
      vars.set('prompted', 2);
    }
    if (this.leaves >= 0) {
      this.leaves += dt;
      vars.set('busy', 1);
      world.look.fade = math.clamp(this.leaves / 1.6, 0, 1);
      if (this.leaves > 1.8 && this.leaves - dt <= 1.8) world.loadScene('hall');
    }
  }

  ride(dt: number, hero: any, talk: any, at: any, a: any, rider: any, eye: any, camera: any, night: boolean): void {
    this.up += dt;
    const stick = input.axis('move');
    const talks = talk.playing;
    const pull = stick.y < -0.35;
    if (pull && !this.pulling && this.speed > 2) {
      this.pulls += 1;
      if (this.pulls === 1) this.say('rider_pull');
      if (this.pulls > 3) vars.set('pulled_much', true);
      audio.play('breath', { volume: 0.5, pitch: 1.5 });
    }
    this.pulling = pull;
    const top = this.up < 0.9 || talks || pull ? 0 : input.down('faster') ? 8.6 : 6.6;
    this.speed += math.clamp(top - this.speed, -dt * 11, dt * 3.6);
    if (!talks) this.yaw -= math.clamp(stick.x, -1, 1) * dt * (1.15 + 0.12 * this.speed);
    let [x, z] = [this.x - math.sin(this.yaw) * this.speed * dt, this.z - math.cos(this.yaw) * this.speed * dt];
    // Huts and pens: she goes round them.
    const round = [...this.props.huts.split(' ').map((q) => [...q.split(',').map(Number), 2.75]), ...PENS.map((p) => [p.x, p.z, 3.8])];
    for (const [hx = 0, hz = 0, r = 2.75] of round) {
      const [dx, dz] = [x - hx, z - hz];
      const far = math.sqrt(dx * dx + dz * dz);
      if (far < r && far > 0.01) {
        [x, z] = [hx + (dx / far) * r, hz + (dz / far) * r];
        // She turns along the wall by herself.
        const side = -math.sin(this.yaw) * dz + math.cos(this.yaw) * dx > 0 ? -1 : 1;
        this.yaw += side * dt * 2.2;
        this.speed *= 1 - dt * 1.4;
      }
    }
    const last = night ? RIVER - 1.5 : -52;
    if (x < -28 || x > 28 || z > 8 || z < last) {
      // At the edge of the camp she comes round again.
      const by = math.atan2(x, z + 24) - this.yaw;
      this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -dt * 2.6, dt * 2.6);
      [x, z] = [math.clamp(x, -28.3, 28.3), math.clamp(z, last - 0.3, 8.3)];
    }
    [this.x, this.z] = [x, z];
    a.blend = 0.25;
    a.play(this.speed < 0.4 ? 'idle' : this.speed < 3.4 ? 'walk' : 'run');
    a.speed = this.speed < 0.4 ? 1 : this.speed < 3.4 ? this.speed / 1.7 : this.speed / 7.2;
    this.foot += this.speed * dt;
    if (this.foot > (this.speed > 3.4 ? 1.15 : 0.8)) {
      this.foot = 0;
      audio.play('step', { volume: 0.7, pitch: 0.7 });
    }
    const bob = this.speed > 3.4 ? 0.05 * math.sin(this.since * 11) : 0;
    [rider.x, rider.y, rider.z, rider.yaw] = [x, bob, z, this.yaw];
    [hero.x, hero.y, hero.z] = [x, 0.05, z];

    // The camera is behind her, low, and swings after her.
    const back = 5.4 + this.speed * 0.12;
    const [bx, bz] = [x + math.sin(this.yaw) * back, z + math.cos(this.yaw) * back];
    const k = math.clamp(dt * 3.2, 0, 1);
    [this.camX, this.camZ] = [math.lerp(this.camX, bx, k), math.lerp(this.camZ, bz, k)];
    [eye.x, eye.y, eye.z] = [x - math.sin(this.yaw) * 1.5, 0.75, z - math.cos(this.yaw) * 1.5];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [this.camX - eye.x, 1.75, this.camZ - eye.z];

    let hint = this.up < 6 ? 'knees' : '';
    const near = (p: { x: number; z: number }) => (x - p.x) * (x - p.x) + (z - p.z) * (z - p.z);
    if (!night && vars.get('night_ride') !== true) {
      for (const [i, p] of FIRES.entries())
        if (!this.seen[i] && near(p) < 49) {
          this.seen[i] = true;
          audio.play('spark');
          const left = this.seen.filter((q) => !q).length;
          this.say(left === 2 ? 'fires_2' : left === 1 ? 'fires_1' : 'fires_0');
        }
      if (this.seen.every((q) => q)) {
        hint = 'ride_back';
        if (near(HOME) < 30) this.down(hero, 'back', talk);
      } else if (!hint) hint = 'round_fires';
    } else if (night) {
      for (const [i, p] of PENS.entries())
        if ((this.opened[i] ?? 0) < 0 && near(p) < 58) {
          hint = 'open_pen';
          if (input.pressed('use')) {
            this.opened[i] = 0;
            audio.play('creak');
            const n = this.opened.filter((q) => q >= 0).length;
            this.say(n === 1 ? 'free_1' : n === 2 ? 'free_2' : 'free_3');
          }
        }
      if (this.opened.every((q) => q >= 0)) {
        if (hint !== 'open_pen') hint = 'to_river';
        if (z < RIVER + 3) {
          this.over = true;
          this.down(hero, 'river', talk);
        }
      } else if (!hint) hint = 'to_pens';
    }
    if (hint && !talks) {
      vars.set('prompt', texts.get(hint));
      vars.set('prompted', 2);
    }
  }

  /** He gets down, and somebody has something to say. */
  down(hero: any, passage: string, talk: any): void {
    this.rides = false;
    this.speed = 0;
    this.show(false);
    vars.set('busy', 0);
    const side = 1.3;
    world.find('Youssef')?.teleport(this.x + math.cos(this.yaw) * side, 0.06, this.z - math.sin(this.yaw) * side);
    const him = world.find('Rider')?.transform3D;
    if (him) {
      if (passage === 'river') [him.x, him.z] = [this.x + math.cos(this.yaw) * 2.6 - 0.6, this.z - math.sin(this.yaw) * 2.6 - 1.2];
      [him.yaw] = [math.atan2(him.x - this.x, him.z - this.z)];
    }
    talk.play(DIALOGUE, passage);
  }

  /** The camp catches fire, hut after hut. */
  burns(dt: number, talk: any): void {
    if (this.fire < 0) return;
    const was = this.fire;
    this.fire += dt;
    const t = math.clamp(this.fire / 3.5, 0, 1);
    const sun = world.find('Sun')?.light;
    if (sun) sun.intensity = 1 - 0.72 * t;
    const [dusk, dark] = [world.find('Sky')?.transform3D, world.find('Sky at night')?.transform3D];
    if (was < 1.6 && this.fire >= 1.6) {
      if (dusk) dusk.y = -4000;
      if (dark) dark.y = -20;
      audio.music('battle', { fade: 2, volume: 0.4 });
    }
    world.look.fade = this.fire < 1.6 ? math.clamp((this.fire - 0.8) / 0.7, 0, 1) : math.clamp((2.6 - this.fire) / 0.9, 0, 1);
    const huts = this.props.huts.split(' ').length;
    for (let i = 0; i < huts; i++) {
      const on = this.fire > 1.7 + i * 0.12;
      const flames = world.find(`Fire of hut ${i + 1}`)?.particles;
      if (flames && !flames.playing && on) flames.playing = true;
    }
    for (let i = 0; i < 6; i++) {
      const light = world.find(`Glow of the camp ${i + 1}`)?.light;
      if (light) light.intensity = this.fire > 1.7 ? 2.1 + 0.5 * math.sin(this.since * 9 + i * 2) * math.sin(this.since * 5 + i) : 0;
    }
    if (this.fire > 3 && vars.get('heard_fire') !== true && !talk.playing) {
      vars.set('heard_fire', true);
      talk.play(DIALOGUE, 'fire');
    }
  }

  /** The horses from the opened pens run to the river. */
  runs(dt: number): void {
    for (const [i, p] of PENS.entries()) {
      const since = this.opened[i] ?? -1;
      const bar = world.find(`Bar of pen ${i + 1}`)?.transform3D;
      if (since < 0) continue;
      this.opened[i] = since + dt;
      if (bar) bar.y = math.clamp(0.9 - since * 2, 0.08, 0.9);
      for (let k = 0; k < 2; k++) {
        const horse = world.find(`Horse ${i * 2 + k + 1}`);
        const [at, a] = [horse?.transform3D, horse?.animation];
        const t = since - 0.4 - k * 0.5;
        if (!at || !a || t < 0) continue;
        a.blend = 0.2;
        const still = at.z < -66;
        a.play(still ? 'idle' : 'run');
        a.speed = still ? 1 : 1.15;
        if (still) continue;
        // First out at the front of the pen, then down to the water.
        const [gx, gz] = [p.x - 8 + k * 2, p.z + 6];
        const to = t < 1.1 ? math.atan2(-(p.x + 0.4 * k - at.x), -(gz - at.z)) : at.z > p.z - 1 && t < 3 ? math.atan2(-(gx - at.x), -(p.z - 4 - at.z)) : math.atan2(-(p.x * 0.4 - at.x) * 0.3, 40);
        const by = to - at.yaw;
        at.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -dt * 4, dt * 4);
        at.x -= math.sin(at.yaw) * 8 * dt;
        at.z -= math.cos(at.yaw) * 8 * dt;
      }
    }
  }
}
