import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

const DIALOGUE = 'end-s2-rim';
const FLOOR = -8.67;
/** The middle of the basin, the boy at its edge, and where Youssef kneels in front of him. */
const POOL = { x: 4.6, z: -82.54 };
const BOY = { x: 4.7, z: -78.29 };
const KNEELS = { x: 4.72, z: -76.95 };
/** Who has waited in the dark, one after the other. The others are only heard in the water. */
const LINE = [
  { who: 'Stonemason', x: 8.6, z: -76.4 },
  { who: 'Woman from Bizerte', x: 0.3, z: -79.2 },
  { who: 'Net Mender', x: 9.7, z: -80.4 },
];
/** Seconds until somebody who has knelt stands. */
const UP = 2.5;
const COLD = 0x56666eff;

/** The basin of the first night. Where he stands and what he does there is the ending. */
export default class Rim extends Behavior {
  doing: 'free' | 'calls' | 'stays' | 'kneels' | 'asks' | 'rises' | 'names' | 'home' | 'comes' | 'goes' | 'ended' = 'free';
  since = 0;
  step = 0;
  told = false;
  idle = 0;
  asked = 0;
  waits = false;
  parting = false;
  /** He talks to the older one. */
  beside = false;
  /** Seconds since the answer, since the boy drinks, and since he runs; below zero: not yet. */
  writes = -1;
  drinks = -1;
  runs = -1;
  way = 0;
  end = '';
  warm = 0;
  high = 0;
  lit: number[] = [0, 0, 0];

  onStart(): void {
    for (const name of ['busy', 'view', 'aim', 'beat', 'kneels', 'names_said']) vars.set(name, 0);
    vars.set('hands', 3);
    vars.set('holding', 1);
    vars.set('older_said', false);
    vars.set('names_known', false);
  }

  onDialogueEvent(name: string): void {
    if (name === 'comes') {
      this.go('calls');
      audio.play('spring', { pitch: 1.2 });
    } else if (name === 'stay') {
      this.runs = 0;
      this.step = 1;
      audio.play('scrape', { pitch: 0.7 });
    } else if (name === 'tragic') this.finish('end_call');
    else if (name === 'sacrifice') this.finish('end_stay');
    else if (name === 'answer') {
      this.writes = 0;
      audio.music(undefined, { fade: 1.5 });
    } else if (name === 'drink') this.drinks = 0;
    else if (name === 'runs') {
      this.runs = 0;
      audio.music('boy', { fade: 4, volume: 0.34 });
    } else if (name === 'others') this.go('rises');
    else if (name === 'full') {
      vars.set('names_known', true);
      this.go('home');
    }
    else if (name === 'back') this.go('comes');
    else if (name === 'goes') this.go('goes');
  }

  go(doing: Rim['doing']): void {
    [this.doing, this.since] = [doing, 0];
  }

  finish(end: string): void {
    this.end = end;
    this.go('ended');
    audio.music('deep', { fade: 5, volume: 0.3 });
  }

  onUpdate(dt: number): void {
    const [hero, body, talk, boy] = [world.find('Youssef')?.transform3D, world.find('Youssef')?.controller3D, world.find('Talk')?.dialogue, world.find('Boy')?.transform3D];
    if (!hero || !body || !talk || !boy) return;
    this.since += dt;
    this.sounds(dt, boy);
    this.lights(dt);
    this.others(dt, hero, talk);
    if (this.doing === 'free') this.free(dt, hero, talk);
    else if (this.doing === 'calls') this.calls(dt, hero, body, talk);
    else if (this.doing === 'stays') this.stays(dt, hero, body);
    else if (this.doing === 'kneels') this.kneels(dt, hero, body, talk);
    else if (this.doing === 'asks') this.watch(dt);
    else if (this.doing === 'rises') this.rises();
    else if (this.doing === 'names') this.names(dt, hero, talk);
    else if (this.doing === 'home') {
      const near = (hero.x - BOY.x) * (hero.x - BOY.x) + (hero.z - BOY.z) * (hero.z - BOY.z) < 2.6;
      if (talk.playing) return;
      vars.set('busy', 0);
      this.hint(near ? 'say_her_name' : 'to_his_place');
      if (near && input.pressed('use')) talk.play(DIALOGUE, 'home');
    } else if (this.doing === 'comes') this.comes(dt, hero, body, talk);
    else if (this.doing === 'goes') this.leaves(dt);
    else this.ended(dt);
  }

  atWater(hero: { x: number; z: number }): boolean {
    const [dx, dz] = [hero.x - POOL.x, hero.z - POOL.z];
    return dx * dx + dz * dz < 24;
  }

  free(dt: number, hero: { x: number; z: number }, talk: { playing: boolean; play(d: string, p: string): void }): void {
    if (!this.told && this.since > 1.4 && hero.z < -75.4) {
      this.told = true;
      talk.play(DIALOGUE, 'there');
    }
    const [dx, dz] = [hero.x - BOY.x, hero.z - BOY.z];
    const far = dx * dx + dz * dz;
    if (talk.playing) {
      const older = world.find('Older Youssef')?.transform3D;
      if (this.beside && older) [vars.set('aim_x', older.x), vars.set('aim_z', older.z), vars.set('aim', 3)];
      else if (far < 30) [vars.set('aim_x', BOY.x), vars.set('aim_z', BOY.z), vars.set('aim', 3)];
      this.idle = 0;
      return;
    }
    if (!this.told) return;
    const older = world.find('Older Youssef')?.transform3D;
    if (older && (hero.x - older.x) * (hero.x - older.x) + (hero.z - older.z) * (hero.z - older.z) < 3) {
      this.hint('talk');
      if (input.pressed('use')) {
        this.beside = true;
        talk.play(DIALOGUE, 'older');
      }
      return;
    }
    this.beside = false;
    this.idle += dt;
    if (this.idle > 28) {
      this.idle = -30;
      vars.set('caption', texts.get('i_can_wait'));
      vars.set('captioned', 200);
    }
    // At the edge beside him is his place; in front of him one can kneel down; and anywhere else at the edge is the water.
    const edge = hero.z < BOY.z + 0.35;
    if (far < 3.2 && edge) {
      this.hint('his_place');
      if (input.pressed('use')) {
        this.go('stays');
        this.step = 0;
        talk.play(DIALOGUE, 'stay');
      }
    } else if (far < 4.4) {
      this.hint('kneel_down');
      if (input.pressed('use')) {
        this.go('kneels');
        this.step = 0;
        vars.set('kneels', 1);
        vars.set('busy', 3);
      }
    } else if (this.atWater(hero)) {
      this.hint('call_rania');
      if (input.pressed('use')) talk.play(DIALOGUE, 'call');
    }
  }

  /** She comes. But the light on her is that of the water, and she has left no wet steps. */
  calls(dt: number, hero: { x: number; z: number }, body: { yaw: number }, talk: { playing: boolean; who: string }): void {
    vars.set('busy', 3);
    const [at, a, skin] = [world.find('Rania')?.transform3D, world.find('Rania')?.animation, world.find('Rania')?.find('Body')?.mesh];
    if (!at || !a || !skin) return;
    if (this.since > 1.2 && at.y < -20) {
      const long = math.sqrt((hero.x - POOL.x) * (hero.x - POOL.x) + (hero.z - POOL.z) * (hero.z - POOL.z));
      const [ox, oz] = [(hero.x - POOL.x) / long, (hero.z - POOL.z) / long];
      [at.x, at.y, at.z] = [hero.x + oz * 1.25 + ox * 0.35, FLOOR, hero.z - ox * 1.25 + oz * 0.35];
      skin.tint = 0x7fb0c4ff;
      audio.play('drop', { pitch: 0.7 });
    }
    if (at.y < -20) return;
    at.yaw = math.atan2(-(hero.x - at.x), -(hero.z - at.z));
    a.blend = 0.4;
    a.play(talk.playing && talk.who === 'rania' ? 'talk' : 'idle');
    this.turn(body, at.x - hero.x, at.z - hero.z, dt * 2.5);
    if (this.since > 1.2) this.both(dt, hero.x, hero.z, at.x, at.z);
  }

  /** He stands where the boy has stood, and the rim rises with him. */
  stays(dt: number, hero: { x: number; z: number }, body: { yaw: number }): void {
    vars.set('busy', 3);
    const boy = world.find('Boy')?.transform3D;
    const rim = world.find('Rim that rises')?.transform3D;
    if (!boy || !rim) return;
    const k = math.clamp(dt * 2.2, 0, 1);
    if (this.runs > 0.9) [hero.x, hero.z] = [math.lerp(hero.x, BOY.x, k), math.lerp(hero.z, BOY.z - 0.1, k)];
    this.turn(body, this.runs > 0.9 ? POOL.x - hero.x : boy.x - hero.x, this.runs > 0.9 ? POOL.z - hero.z : boy.z - hero.z, dt * 2.5);
    if (this.runs > 1.6) rim.y += math.clamp(-7.346 + 0.66 - rim.y, -dt * 0.24, dt * 0.24);
    const t = math.clamp((this.runs - 1) / 9, 0, 1);
    this.look(dt, 1.6, 7.0 - 1.4 * t, FLOOR + 1.6 + 1.3 * t, -74.9 + 1.7 * t, 4.7, FLOOR + 1.05, -78.9);
  }

  kneels(dt: number, hero: { x: number; z: number }, body: { yaw: number }, talk: { play(d: string, p: string): void }): void {
    const a = world.find('Youssef')?.animation;
    const cup = world.find('Cup on the ground')?.transform3D;
    if (!a || !cup) return;
    const k = math.clamp(dt * 3, 0, 1);
    [hero.x, hero.z] = [math.lerp(hero.x, KNEELS.x, k), math.lerp(hero.z, KNEELS.z, k)];
    this.turn(body, BOY.x - hero.x, BOY.z - hero.z, dt * 3);
    this.hold(a);
    this.watch(dt);
    if (this.since < 2.8) return;
    if (this.step === 0) {
      this.hint('put_cup');
      if (!input.pressed('use')) return;
      this.step = 1;
      this.since = 1.4;
      vars.set('holding', 0);
      [cup.x, cup.y, cup.z] = [4.74, FLOOR, -77.62];
      audio.play('take', { pitch: 1.3, volume: 0.5 });
      return;
    }
    this.hint('ask_him');
    if (!input.pressed('use')) return;
    this.go('asks');
    talk.play(DIALOGUE, 'ask');
  }

  hold(a: { play(c: string): void; blend: number; time: number; speed: number }): void {
    // The move is of somebody who gets up; backwards he kneels down.
    a.blend = 0.3;
    a.play('kneel');
    a.speed = 0;
    a.time = math.clamp(UP - this.since * 1.15 - this.step * 9, 0.03, UP);
  }

  /** From the side, as low as the two of them are now. */
  watch(dt: number): void {
    vars.set('busy', 3);
    if (this.runs > 1.2) this.look(dt, 1.2, 6.7, FLOOR + 1.35, -75.0, 5.0, FLOOR + 0.7, -78.4);
    else if (this.drinks >= 0) this.look(dt, 0.9, 5.9, FLOOR + 0.5, -76.8, 4.72, FLOOR + 0.42, -77.75);
    else this.look(dt, 1.6, 7.35, FLOOR + 0.95, -76.7, 4.55, FLOOR + 0.72, -77.7);
  }

  rises(): void {
    const a = world.find('Youssef')?.animation;
    if (!a) return;
    a.speed = 0;
    a.time = math.clamp(this.since * 1.35, 0.03, UP);
    if (this.since < 1.9) return;
    vars.set('kneels', 0);
    vars.set('busy', 0);
    saves.save();
    this.go('names');
  }

  /** Now he asks everybody. Three stand in the dark, the others are in the water. */
  names(dt: number, hero: { x: number; z: number }, talk: { playing: boolean; who: string; play(d: string, p: string): void }): void {
    const n = this.asked;
    const next = LINE[n];
    if (talk.playing) {
      const now = LINE[n - 1];
      vars.set('busy', 3);
      if (this.waits && now && n <= 3) {
        this.both(dt, hero.x, hero.z, now.x, now.z);
        const body = world.find('Youssef')?.controller3D;
        if (body) this.turn(body, now.x - hero.x, now.z - hero.z, dt * 3);
      } else if (n === 6) this.look(dt, 0.9, 4.7, FLOOR + 3.5, -77.9, 4.62, FLOOR + 0.6, -80.9);
      else this.both(dt, hero.x, hero.z, POOL.x, POOL.z);
      return;
    }
    vars.set('busy', 0);
    if (n >= 7) {
      if (this.told) talk.play(DIALOGUE, 'line');
      this.told = false;
      return;
    }
    if (n === 3 && this.waits) audio.play('spring', { volume: 0.4, pitch: 1.2 });
    this.waits = false;
    const near = next ? (hero.x - next.x) * (hero.x - next.x) + (hero.z - next.z) * (hero.z - next.z) < 5.5 : this.atWater(hero);
    this.hint(near ? 'ask_name' : next ? 'to_next' : 'to_the_water');
    if (!near || !input.pressed('use')) return;
    this.asked = n + 1;
    this.waits = true;
    this.told = true;
    vars.set('names_said', this.asked);
    talk.play(DIALOGUE, `name-${this.asked}`);
  }

  /** On her own feet, round the basin, and wet. */
  comes(dt: number, hero: { x: number; z: number }, body: { yaw: number }, talk: { playing: boolean; who: string; play(d: string, p: string): void }): void {
    const [at, a, older, moves] = [world.find('Rania')?.transform3D, world.find('Rania')?.animation, world.find('Older Youssef')?.transform3D, world.find('Older Youssef')?.animation];
    if (!at || !a || !older || !moves) return;
    vars.set('busy', 3);
    const from = 2.5;
    const goal = math.atan2(hero.x - POOL.x, hero.z - POOL.z) + 0.34;
    if (at.y < -20) this.way = from;
    const there = this.way <= goal;
    if (!there) this.way -= (dt * 1.45) / 4.15;
    [at.x, at.y, at.z] = [POOL.x + 4.15 * math.sin(this.way), FLOOR, POOL.z + 4.15 * math.cos(this.way)];
    a.blend = 0.3;
    if (there) {
      at.yaw += math.clamp(math.atan2(math.sin(math.atan2(-(hero.x - at.x), -(hero.z - at.z)) - at.yaw), math.cos(math.atan2(-(hero.x - at.x), -(hero.z - at.z)) - at.yaw)), -dt * 3, dt * 3);
      a.speed = 1;
      a.play(talk.playing && talk.who === 'rania' ? 'talk' : 'idle');
    } else {
      at.yaw = math.atan2(math.cos(this.way), -math.sin(this.way));
      a.speed = 1.02;
      a.play('walk');
      if (math.sin(this.since * 8.6) > 0 && math.sin((this.since - dt) * 8.6) <= 0) {
        audio.play('drop', { at: world.find('Rania'), volume: 0.5, pitch: 1.2 });
        audio.play('step', { at: world.find('Rania'), volume: 0.6 });
      }
    }
    this.turn(body, at.x - hero.x, at.z - hero.z, dt * 2.5);
    // The older one has come nearer meanwhile.
    const [gx, gz] = [hero.x - 1.55, hero.z + 1.0];
    const [ox, oz] = [gx - older.x, gz - older.z];
    const far = math.sqrt(ox * ox + oz * oz);
    moves.blend = 0.4;
    if (far > 0.3) {
      [older.x, older.z] = [older.x + (ox / far) * 1.1 * dt, older.z + (oz / far) * 1.1 * dt];
      older.yaw = math.atan2(-ox, -oz);
      moves.play('walk');
    } else {
      older.yaw = math.atan2(-(hero.x - older.x), -(hero.z - older.z));
      moves.play(talk.playing && talk.who === 'older-youssef' ? 'talk' : 'idle');
    }
    if (talk.playing) {
      // From "Who calls you?" on it is only about the two who are one.
      if (talk.who === 'older-youssef') this.parting = true;
      if (this.parting) this.both(dt, hero.x, hero.z, older.x, older.z);
      else this.look(dt, 1.4, 6.3, FLOOR + 1.6, -73.9, 5.1, FLOOR + 1.05, -78.2);
    } else if (!there) this.look(dt, 1.1, 5.0, FLOOR + 1.9, -73.3, 6.2, FLOOR + 1.0, -79);
    if (there && far <= 0.3 && !this.told) {
      this.told = true;
      talk.play(DIALOGUE, 'back');
    }
  }

  /** He goes back round the water, to where it is light. */
  leaves(dt: number): void {
    const [older, moves, light] = [world.find('Older Youssef')?.transform3D, world.find('Older Youssef')?.animation, world.find('Light at the end')?.light];
    if (!older || !moves || !light) return;
    vars.set('busy', 3);
    const goals = [{ x: -0.6, z: -80 }, { x: 0.4, z: -86.5 }, { x: 4.6, z: -91 }];
    const goal = goals[this.step] ?? { x: 4.6, z: -91 };
    if (this.since < dt * 2) this.step = 0;
    const [dx, dz] = [goal.x - older.x, goal.z - older.z];
    const far = math.sqrt(dx * dx + dz * dz);
    if (far < 0.4 && this.step < 2) this.step += 1;
    [older.x, older.z] = [older.x + (dx / far) * 1.35 * dt, older.z + (dz / far) * 1.35 * dt];
    older.yaw += math.atan2(math.sin(math.atan2(-dx, -dz) - older.yaw), math.cos(math.atan2(-dx, -dz) - older.yaw)) * math.clamp(dt * 3, 0, 1);
    moves.play('walk');
    light.intensity = math.clamp(this.since / 6, 0, 1) * 0.6;
    this.look(dt, 0.9, 6.4, FLOOR + 2.3, -74.2, 2.6, FLOOR + 0.9, -83);
    world.look.fade = math.clamp((this.since - 9) / 3, 0, 1);
    if (this.since > 12.4) world.loadScene('january');
  }

  ended(dt: number): void {
    const line = world.find('Title')?.text2D;
    if (!line) return;
    if (this.end === 'end_stay') this.look(dt, 0.5, 4.4, FLOOR + 3.3, -73.1, 4.7, FLOOR + 1.0, -79);
    world.look.fade = math.clamp((this.since - 2.5) / 3.5, 0, 1) * 0.42;
    if (this.since < 5.5) return;
    const say = texts.get(this.end);
    if (line.text !== say) line.text = say;
    this.hint('back_to_basin');
    if (input.pressed('use')) world.loadScene('rim');
  }

  sounds(dt: number, boy: { y: number }): void {
    if (this.writes >= 0) {
      const was = this.writes;
      this.writes += dt;
      // Her pencil. Nothing else is heard.
      for (const at of [0.9, 1.15, 1.5, 1.7, 2.1, 2.55, 2.8]) if (was < at && this.writes >= at) audio.play('pencil', { pitch: 1 + 0.1 * math.sin(at * 9) });
      if (this.writes > 3.4) this.writes = -1;
    }
    if (this.drinks >= 0) {
      const was = this.drinks;
      this.drinks += dt;
      for (const at of [0.8, 1.4, 2.0]) if (was < at && this.drinks >= at) audio.play('drop', { pitch: 1.6 - at * 0.2, volume: 0.5 });
      if (was < 2.7 && this.drinks >= 2.7) audio.play('breath', { pitch: 1.4 });
      const water = world.find('Water in the cup')?.mesh;
      if (water && this.drinks > 2.3 && water.visible) water.visible = false;
    }
    if (this.runs >= 0) {
      const was = this.runs;
      this.runs += dt;
      // Dark for a moment, small steps that run away; then the place is empty.
      if (this.doing === 'asks' || this.doing === 'stays') world.look.fade = math.clamp(1 - math.sqrt((this.runs - 0.7) * (this.runs - 0.7)) / 0.7, 0, 1);
      if (was < 0.7 && this.runs >= 0.7) {
        boy.y = -60;
        for (const kind of ['plaster', 'wood']) {
          const twig = world.find(`Jasmine on the rim ${kind}`)?.transform3D;
          if (twig) twig.y = -60;
        }
      }
      for (let i = 0; i < 14; i++) {
        const at = 0.5 + i * 0.22;
        if (was < at && this.runs >= at) audio.play('step', { pitch: 1.7 + 0.1 * math.sin(i * 5), volume: 0.7 - i * 0.045 });
      }
    }
  }

  /** Who speaks moves, and who listens looks at him. */
  others(dt: number, hero: { x: number; z: number }, talk: { playing: boolean; who: string }): void {
    const speaks = ['stonemason', 'woman-from-bizerte', 'net-mender'];
    for (const [i, one] of LINE.entries()) {
      const a = world.find(one.who)?.animation;
      if (a) [a.blend, a.speed] = [0.4, 1];
      a?.play(talk.playing && talk.who === speaks[i] ? 'talk' : 'idle');
    }
    if (this.doing === 'comes' || this.doing === 'goes') return;
    const [at, a] = [world.find('Older Youssef')?.transform3D, world.find('Older Youssef')?.animation];
    if (!at || !a) return;
    a.blend = 0.4;
    a.play(talk.playing && talk.who === 'older-youssef' ? 'talk' : 'idle');
    this.turn(at, this.beside ? hero.x - at.x : BOY.x - at.x, this.beside ? hero.z - at.z : BOY.z - at.z, dt * 2);
  }

  /** The boy gets warm colours when he drinks; whoever says a name steps into the light; and the water rises to the rim. */
  lights(dt: number): void {
    const [skin, water, pool, face] = [world.find('Boy')?.find('Body')?.mesh, world.find('Water of the pool')?.transform3D, world.find('Light of the pool')?.light, world.find('Light of her face')?.light];
    this.warm += math.clamp((this.drinks > 1 ? 1 : 0) - this.warm, 0, dt * 0.4);
    if (skin) skin.tint = this.warm > 0.02 ? mix(this.warm) : COLD;
    const names = Number(vars.get('names_said'));
    this.high += math.clamp(names / 7 - this.high, -dt, dt * 0.12);
    if (water) water.y = -7.57 + 0.2 * this.high;
    if (pool) pool.intensity = 2 + 0.35 * this.high;
    const heard = this.doing === 'names' || this.doing === 'home' || this.writes >= 0 || this.doing === 'calls';
    if (face) face.intensity += math.clamp((heard ? 1.7 : 0.7) - face.intensity, -dt, dt);
    for (const [i, one] of LINE.entries()) {
      const open = this.doing !== 'free' && this.runs > 2 && this.doing !== 'stays' && this.doing !== 'ended' && this.asked >= i;
      const lit = math.clamp((this.lit[i] ?? 0) + (open ? dt * 0.6 : -dt), 0, 1);
      this.lit[i] = lit;
      const [who, light] = [world.find(one.who), world.find(`Light on the ${one.who}`)?.light];
      const at = who?.transform3D;
      if (light) light.intensity = 1.5 * lit;
      if (at) at.y = open || lit > 0 ? FLOOR : -60;
    }
    const seen = this.asked >= 6 && this.doing === 'names' ? 1 : 0;
    for (const name of ['Leila in the water', 'Hatem in the water']) {
      const at = world.find(name)?.transform3D;
      if (at) at.y = seen ? FLOOR - 0.9 : -60;
    }
  }

  /** Both of them from the side, on the side where the room is. */
  both(dt: number, ax: number, az: number, bx: number, bz: number): void {
    const [dx, dz] = [bx - ax, bz - az];
    const far = math.clamp(math.sqrt(dx * dx + dz * dz), 0.5, 5);
    const [mx, mz] = [(ax + bx) / 2, (az + bz) / 2];
    const s = dx > 0 ? 1 : -1;
    const back = 1.9 + far * 0.45;
    // A little from behind him, so that one sees the face of the other.
    const [cx, cz] = [mx - (dz / far) * s * back - (dx / far) * 1.1, mz + (dx / far) * s * back - (dz / far) * 1.1];
    this.look(dt, 2.2, math.clamp(cx, -3.7, 12.8), FLOOR + 1.5, math.clamp(cz, -90, -72.8), mx, FLOOR + 1.12, mz);
  }

  turn(who: { yaw: number }, x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - who.yaw;
    who.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }

  /** The camera goes from where it is to a place, and looks at another one. */
  look(dt: number, quick: number, cx: number, cy: number, cz: number, tx: number, ty: number, tz: number): void {
    const [eye, camera] = [world.find('Eye')?.transform3D, world.find('Camera')?.camera3D];
    if (!eye || !camera) return;
    const k = math.clamp(dt * quick, 0, 1);
    const [x, y, z] = [math.lerp(eye.x + camera.offsetX, cx, k), math.lerp(eye.y + camera.offsetY, cy, k), math.lerp(eye.z + camera.offsetZ, cz, k)];
    [eye.x, eye.y, eye.z] = [math.lerp(eye.x, tx - 0.1, k), math.lerp(eye.y, ty - 1.22, k), math.lerp(eye.z, tz + 1, k)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [x - eye.x, y - eye.y, z - eye.z];
  }

  hint(id: string): void {
    if (Number(vars.get('prompted')) > 1) return;
    vars.set('prompt', texts.get(id));
    vars.set('prompted', 2);
  }
}

/** From the cold colour of the water to his own. */
function mix(t: number): number {
  const part = (from: number): number => {
    const v = from + (255 - from) * math.clamp(t, 0, 1);
    return v - (v % 1);
  };
  return part(0x56) * 16777216 + part(0x66) * 65536 + part(0x6e) * 256 + 255;
}
