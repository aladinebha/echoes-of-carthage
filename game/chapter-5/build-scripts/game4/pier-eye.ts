import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch4-s4-admiral';
const TRIES = 5;
const START = { x: 0, z: 5 };
const POSTS = [
  { x: -6, z: -3.4 },
  { x: 6, z: -3.4 },
  { x: 0, z: -1.2 },
];
const PILGRIM = { x: 8.2, z: 2.6 };
/** Where the deep water is: far below the pier, in its own dark. */
const DEEP = -80;

/** The pier on the lake: the camera, the chain in his hands, the fall into the water, and the lamps that go out. */
export default class PierEye extends Behavior {
  since = 0;
  wide = 0;
  low = 0;
  under = -1;
  named = false;
  /** Seconds since the Admiral has landed, and since the way home is open. */
  lands = -1;
  home = -1;

  onStart(): void {
    for (const name of ['busy', 'hurts', 'blow', 'tries', 'view', 'lake', 'caught', 'posts', 'held_chain', 'talk_chain', 'holding', 'beat']) vars.set(name, 0);
    for (const name of ['post_1', 'post_2', 'post_3', 'safe']) vars.set(name, false);
    vars.set('hands', 4);
    saves.save();
    audio.ambience('air-sea', { volume: 0.4 });
    audio.music('deep', { fade: 2, volume: 0.35 });
    audio.echo(2, 0.2);
  }

  onDialogueEvent(name: string): void {
    if (name === 'under') {
      this.under = 0;
      vars.set('lake', 2);
      vars.set('busy', 1);
      audio.play('horn');
      audio.music(undefined, { fade: 1 });
    }
    if (name === 'names') this.named = true;
    if (name === 'horn') {
      audio.play('horn');
      world.shake(0.05, 1.6);
    }
    if (name === 'lands') {
      this.lands = 0;
      audio.music('day', { fade: 5, volume: 0.2 });
    }
    if (name === 'bowl') {
      vars.set('holding', 6);
      vars.set('lake', 9);
      audio.play('take', { volume: 0.4, pitch: 0.6 });
    }
    if (name === 'home') this.home = 0;
  }

  onUpdate(dt: number): void {
    const [me, hero, camera, line, big, talk] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Camera')?.camera3D, world.find('Words')?.text2D, world.find('Abyssal Admiral')?.transform3D, world.find('Talk')?.dialogue];
    if (!me || !hero || !camera || !line || !big || !talk) return;
    this.since += dt;
    if (this.under >= 0) {
      this.deep(dt, me, hero, camera, line, talk);
      return;
    }
    const lake = Number(vars.get('lake'));
    const near = (x: number, z: number) => math.sqrt((hero.x - x) * (hero.x - x) + (hero.z - z) * (hero.z - z));
    if (lake === 0 && hero.z < 2.2 && !talk.playing && this.since > 1) talk.play(DIALOGUE, 'meet');
    if (this.named && !talk.playing) {
      this.named = false;
      talk.play(DIALOGUE, 'names');
    }
    const caught = Number(vars.get('caught'));
    // The bollard that is still free: there the last one goes.
    const free = vars.get('post_1') !== true ? 0 : vars.get('post_2') !== true ? 1 : 2;
    const p = POSTS[caught - 1];
    const lays = !!p && near(p.x, p.z) < 2.3;
    const [end, last] = [lake === 5, POSTS[free] ?? { x: 0, z: 0 }];
    const takes = end && near(Number(vars.get('chain_x')), Number(vars.get('chain_z'))) < 2.6;
    const puts = lake === 6 && near(last.x, last.z) < 2.2;
    const speaks = lake === 8 && this.lands > 9 && near(PILGRIM.x, PILGRIM.z) < 2.8;
    if (input.pressed('use') && !talk.playing) {
      if (lays && lake === 1) {
        vars.set('caught', 0);
        vars.set(`post_${caught}`, true);
        const n = Number(vars.get('posts')) + 1;
        vars.set('posts', n);
        vars.set('talk_chain', n);
        audio.play('clang');
        audio.play('chain');
        world.shake(0.1, 0.4);
      } else if (takes) {
        vars.set('lake', 6);
        audio.play('take');
      } else if (puts) {
        vars.set('lake', 7);
        vars.set('last_post', free + 1);
        vars.set(`post_${free + 1}`, true);
        vars.set('admiral_lands', true);
        audio.play('clang');
        audio.play('chain');
        talk.play(DIALOGUE, 'lands');
      } else if (speaks) talk.play(DIALOGUE, 'pilgrim');
    }
    if (this.lands >= 0) this.lamps(dt);
    const pilgrim = world.find('Pilgrim')?.transform3D;
    if (pilgrim) {
      pilgrim.y = this.lands > 8 ? 0 : -60;
      if (talk.playing && this.lands > 8) pilgrim.yaw = math.atan2(-(hero.x - pilgrim.x), -(hero.z - pilgrim.z));
      world.find('Pilgrim')?.animation?.play(talk.playing && talk.who === 'pilgrim' ? 'talk' : 'idle');
    }
    const waiter = world.find('Man on the Quay');
    if (waiter?.transform3D) {
      waiter.transform3D.y = lake >= 3 ? 0 : -60;
      waiter.animation?.play(talk.playing && talk.who === 'man-on-the-quay' ? 'talk' : 'idle');
    }

    // Both of them in the picture; at the end only he.
    const two = lake < 8 || this.lands < 6;
    const wide = two ? 2.6 + math.clamp(hero.z + 6, 0, 10) * 0.1 : 0;
    this.wide = math.lerp(this.wide, wide, math.clamp(dt * 1.4, 0, 1));
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 4.5, 0, 1);
    const x = two ? math.lerp(hero.x, big.x, 0.22) : hero.x;
    [me.x, me.y, me.z] = [math.lerp(me.x, x, k), 0.22 * this.wide, math.lerp(me.z, hero.z, k)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.4, 1.45 + this.wide * 0.3, 3.7 + this.wide];
    vars.set('hands', 4);

    const say = talk.playing
      ? ' '
      : texts.get(
          lays && lake === 1 ? 'lay_chain' : caught > 0 && lake === 1 ? 'chain_caught' : takes ? 'take_chain' : end ? 'chain_lies' : puts ? 'lay_last' : lake === 6 ? 'to_last_post' : lake === 4 ? 'no_step' : speaks ? 'talk' : lake === 8 && this.lands > 9 ? 'to_pilgrim' : lake === 1 ? 'behind_post' : 'nothing',
        );
    if (line.text !== say) line.text = say;
    this.fall(dt);
    if (this.home >= 0 && !talk.playing) {
      this.home += dt;
      vars.set('busy', 1);
      world.look.fade = math.clamp(this.home / 1.4, 0, 1);
      if (this.home > 1.6 && this.home - dt <= 1.6) world.loadScene('bridge');
    }
  }

  /** One ship after the other puts its lamps out. */
  lamps(dt: number): void {
    const was = this.lands;
    this.lands += dt;
    for (let i = 0; i < 12; i++) {
      const at = 1.5 + i * 0.75;
      const light = world.find(`Lamp of ship ${i + 1}`)?.light;
      if (light && this.lands > at) light.intensity = math.clamp(1 - (this.lands - at) / 0.8, 0, light.intensity);
      if (was < at && this.lands >= at) audio.play('bell', { volume: 0.18, pitch: 0.8 + 0.05 * (i % 4) });
      const people = world.find(`On ship ${i + 1}`)?.transform3D;
      if (people && this.lands > at + 1.2) people.y -= dt * 1.2;
    }
  }

  /** Under the water: dark, a light above, a hand, and a voice that calls him. */
  deep(dt: number, me: any, hero: any, camera: any, line: any, talk: any): void {
    const was = this.under;
    this.under += dt;
    const u = this.under;
    if (line.text !== ' ') line.text = ' ';
    world.look.fade = u < 1 ? u : u < 2 ? 2 - u : u < 9.4 ? 0 : u < 10.4 ? u - 9.4 : math.clamp(11.6 - u, 0, 1);
    if (was < 0.4 && u >= 0.4) [audio.play('slam'), audio.play('sink')];
    const [body, hand] = [world.find('Youssef under water'), world.find('Somebody above')];
    if (u >= 1 && u < 10.4) {
      const t = math.clamp((u - 1) / 9, 0, 1);
      // He sinks, slower and slower; from above somebody reaches down.
      const y = DEEP - 1.2 * math.sin(math.clamp((u - 1) / 5, 0, 1) * math.PI * 0.5) + (u > 7.6 ? 0.8 * (u - 7.6) * (u - 7.6) * 0.4 : 0);
      if (body?.transform3D) [body.transform3D.y, body.transform3D.yaw] = [y, 0.4 + 0.12 * math.sin(u * 0.7)];
      if (hand?.transform3D) hand.transform3D.y = u > 4.4 ? DEEP + 3.3 - 1.0 * math.clamp((u - 4.4) / 2.6, 0, 1) : DEEP + 30;
      [me.x, me.y, me.z] = [0, DEEP + 0.4, 0];
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [1.7 - 0.9 * t, -1.5 + 0.5 * t, 3.9 - 1.2 * t];
    }
    if (was < 1.4 && u >= 1.4) audio.play('breath', { pitch: 0.7, volume: 0.6 });
    if (was < 5 && u >= 5) audio.music('boy', { fade: 1, volume: 0.35 });
    if (was < 6.6 && u >= 6.6) {
      vars.set('caption', texts.get('voice_calls'));
      vars.set('captioned', 170);
      audio.play('drop', { pitch: 0.6 });
    }
    if (was < 10.4 && u >= 10.4) {
      world.find('Youssef')?.teleport(START.x, 0.06, START.z);
      [me.x, me.z] = [START.x, START.z];
      vars.set('hurts', 0);
      audio.play('spring');
      audio.music('deep', { fade: 3, volume: 0.3 });
    }
    if (u >= 11.7) {
      this.under = -1;
      vars.set('lake', 3);
      vars.set('busy', 0);
      world.look.fade = 0;
      talk.play(DIALOGUE, 'breath');
    }
  }

  /** Too many blows: it goes dark, and he stands at the beginning of the pier. The posts that are taken stay taken. */
  fall(dt: number): void {
    if (Number(vars.get('hurts')) < TRIES) return;
    this.low += dt;
    vars.set('busy', 1);
    world.look.fade = this.low < 1.8 ? math.clamp((this.low - 0.4) / 1.1, 0, 1) : math.clamp((3.2 - this.low) / 1.1, 0, 1);
    if (this.low - dt < 1.8 && this.low >= 1.8) {
      world.find('Youssef')?.teleport(START.x, 0.06, START.z);
      vars.set('tries', Number(vars.get('tries')) + 1);
    }
    if (this.low > 3.2) {
      world.look.fade = 0;
      this.low = 0;
      vars.set('hurts', 0);
      vars.set('busy', 0);
    }
  }
}
