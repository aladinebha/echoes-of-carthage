import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

const DIALOGUE = 'end-s3-january';
const TABLE = { x: 2.55, z: 219.2 };

/** January. She goes, he stays, a ball rolls to his foot, and this time he looks up. */
export default class January extends Behavior {
  doing: 'table' | 'leaves' | 'gone' | 'ball' | 'looks' | 'ends' = 'table';
  since = 0;
  beat = 0;
  yaw = 0;
  up = 0;
  asked = false;
  /** The camera stands beside the two who talk. */
  shot = false;

  onStart(): void {
    for (const name of ['busy', 'view', 'aim', 'holding']) vars.set(name, 0);
    for (const name of ['had_coffee', 'met_dancer', 'the_end']) vars.set(name, false);
    vars.set('crowd', 18);
    vars.set('traffic', 6);
  }

  onDialogueEvent(name: string): void {
    if (name === 'leaves') this.go('leaves');
    if (name === 'end') this.go('ends');
  }

  go(doing: January['doing']): void {
    [this.doing, this.since] = [doing, 0];
  }

  onUpdate(dt: number): void {
    const [hero, talk, rania, sits, walks, bag] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue, world.find('Rania at the table')?.transform3D, world.find('Rania at the table')?.animation, world.find('Rania'), world.find('Suitcase')?.transform3D];
    if (!hero || !talk || !rania || !sits || !walks || !bag) return;
    this.since += dt;
    this.drum(dt);
    this.shots(dt, hero, talk.playing, rania);
    if (this.doing === 'table') {
      const [dx, dz] = [hero.x - TABLE.x, hero.z - TABLE.z];
      if (dx * dx + dz * dz < 6.2 && !talk.playing) {
        const time = vars.get('had_coffee') === true && vars.get('met_dancer') === true;
        this.hint(time ? 'say_goodbye' : 'talk');
        if (input.pressed('use')) {
          this.asked = time;
          talk.play(DIALOGUE, time ? 'go' : 'table');
        }
      } else if (!talk.playing) this.hint(vars.get('had_coffee') !== true ? 'to_table' : vars.get('met_dancer') === true ? 'back_to_table' : 'to_dancer');
      sits.blend = 0.4;
      sits.play(this.asked && talk.playing ? 'idle' : 'sit');
      if (this.asked && talk.playing) {
        // She has got up for this.
        [rania.x, rania.z] = [math.lerp(rania.x, TABLE.x - 0.2, dt * 2), math.lerp(rania.z, TABLE.z - 1.35, dt * 2)];
        this.turn(rania, hero.x - rania.x, hero.z - rania.z, dt * 3);
      }
    } else if (this.doing === 'leaves') this.leaves(dt, hero, rania, walks, bag);
    if (this.doing === 'gone' || this.doing === 'ball') this.ball(dt, hero);
    if (this.doing === 'looks' || this.doing === 'ends') this.looks(dt, talk);
  }

  /** She walks off between the others, and the suitcase rolls behind her. */
  leaves(dt: number, hero: { x: number; z: number }, sat: { x: number; y: number; z: number; yaw: number }, walks: { transform3D?: { x: number; y: number; z: number; yaw: number }; animation?: { play(c: string): void; blend: number; speed: number } }, bag: { x: number; y: number; z: number; yaw: number }): void {
    const [at, a] = [walks.transform3D, walks.animation];
    if (!at || !a) return;
    if (sat.y > -1) [at.x, at.y, at.z, this.yaw, sat.y] = [sat.x, 0, sat.z, sat.yaw, -30];
    const to = at.z > 214 ? 0.35 : 0.1;
    const [dx, dz] = [to - at.x, -2.2];
    const by = math.atan2(-dx, -dz) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -dt * 2.6, dt * 2.6);
    at.yaw = this.yaw;
    a.blend = 0.3;
    const pace = math.clamp(this.since - 0.7, 0, 1) * 1.42;
    a.speed = pace < 0.2 ? 1 : pace / 1.4;
    a.play(pace < 0.2 ? 'idle' : 'walk');
    [at.x, at.z] = [at.x - math.sin(this.yaw) * pace * dt, at.z - math.cos(this.yaw) * pace * dt];
    // The suitcase comes after her hand, a step behind.
    const k = math.clamp(dt * 5, 0, 1);
    [bag.x, bag.z] = [math.lerp(bag.x, at.x + math.sin(this.yaw) * 0.62 + 0.3, k), math.lerp(bag.z, at.z + math.cos(this.yaw) * 0.62, k)];
    bag.yaw += math.atan2(math.sin(this.yaw - bag.yaw), math.cos(this.yaw - bag.yaw)) * k;
    this.beat += pace * dt;
    if (this.beat > 0.74) {
      this.beat = 0;
      audio.play('step', { at: this.entity, volume: 0.4 });
    }
    const body = world.find('Youssef')?.controller3D;
    if (this.since < 9) {
      // He looks after her; nobody has to press anything.
      vars.set('busy', 3);
      this.see(dt, 1.5, hero.x - 1.5, 1.5, hero.z + 3.0, hero.x - 1.2, 1.15, hero.z - 6);
      if (body) {
        const turn = math.atan2(-(at.x - hero.x), -(at.z - hero.z)) - body.yaw;
        body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 2, dt * 2);
      }
    } else if (vars.get('busy') === 3) vars.set('busy', 0);
    if (this.since > 14) {
      at.y = -30;
      bag.y = -30;
      this.go('gone');
    }
  }

  ball(dt: number, hero: { x: number; y: number; z: number }): void {
    const ball = world.find('Ball')?.transform3D;
    if (!ball) return;
    if (this.doing === 'gone') {
      [ball.x, ball.y, ball.z] = [hero.x - 3.2, 0.11, hero.z - 11];
      this.go('ball');
      audio.play('thud', { volume: 0.3, pitch: 1.5 });
      return;
    }
    // It comes to his foot, wherever he stands.
    const [dx, dz] = [hero.x - 0.72 - ball.x, hero.z - 0.5 - ball.z];
    const far = math.sqrt(dx * dx + dz * dz);
    const pace = math.clamp(far * 1.1, 0, 3.2);
    if (far > 0.04) [ball.x, ball.z] = [ball.x + (dx / far) * pace * dt, ball.z + (dz / far) * pace * dt];
    if (far > 0.3) return;
    vars.set('busy', 3);
    this.hint('look_up');
    this.look(dt, hero, 0);
    if (input.pressed('use')) {
      this.go('looks');
      this.asked = false;
    }
  }

  looks(dt: number, talk: { playing: boolean; play(d: string, p: string): void }): void {
    const [hero, line] = [world.find('Youssef')?.transform3D, world.find('Title')?.text2D];
    if (!hero || !line) return;
    vars.set('busy', 3);
    this.look(dt, hero, 1);
    if (this.doing === 'looks') {
      if (this.since > 2.6 && !this.asked) {
        this.asked = true;
        audio.music('day', { fade: 5, volume: 0.4 });
        talk.play(DIALOGUE, 'ball');
      }
      return;
    }
    world.look.fade = math.clamp((this.since - 3.4) / 3, 0, 1) * 0.12;
    if (this.since < 6) return;
    const say = texts.get('the_title');
    if (line.text !== say) line.text = say;
    const under = world.find('Under the title')?.text2D;
    if (under) under.text = texts.get('the_end');
    if (this.since < 8) return;
    if (vars.get('the_end') !== true) vars.set('the_end', true);
    this.hint('begin_again');
    if (input.pressed('use')) {
      saves.forget();
      world.newGame();
    }
  }

  /** First down at the ball and his shoes, then up, into the light, to whoever has kicked it. */
  look(dt: number, hero: { x: number; y: number; z: number }, up: number): void {
    const body = world.find('Youssef')?.controller3D;
    if (!body) return;
    this.up += math.clamp(up - this.up, -dt * 0.6, dt * 0.45);
    const t = this.up * this.up * (3 - 2 * this.up);
    const turn = 0.2 - body.yaw;
    if (up > 0) body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 1.8, dt * 1.8);
    // From behind his shoulder; the look goes from the ball up, along the avenue and into the sky.
    this.see(dt, 3, hero.x + math.lerp(0.35, -0.95, t), math.lerp(1.9, 1.25, t), hero.z + math.lerp(1.9, 2.3, t), hero.x + math.lerp(-0.3, 0.1, t), math.lerp(0.25, 2.35, t), hero.z + math.lerp(-0.6, -5, t));
  }

  /** While they talk one sees both of them, from the side. */
  shots(dt: number, hero: { x: number; z: number }, talks: boolean, rania: { x: number; z: number }): void {
    if (this.doing !== 'table') return;
    if (!talks) {
      if (this.shot) vars.set('busy', 0);
      this.shot = false;
      return;
    }
    this.shot = true;
    vars.set('busy', 3);
    const dancer = hero.x < -0.6 ? world.find('Dancer')?.transform3D : undefined;
    const to = dancer ?? rania;
    const body = world.find('Youssef')?.controller3D;
    if (body) this.turn(body, to.x - hero.x, to.z - hero.z, dt * 3);
    const [mx, mz] = [(hero.x + to.x) / 2, (hero.z + to.z) / 2];
    if (dancer) this.see(dt, 2, mx + 0.9, 1.5, mz + 3.3, mx, 1.12, mz);
    else this.see(dt, 2, mx - 0.7, 1.5, mz + (this.asked ? 2.5 : 3.0), mx, this.asked ? 1.2 : 1.0, mz);
  }

  /** The camera goes from where it is to a place, and looks at another one. */
  see(dt: number, quick: number, cx: number, cy: number, cz: number, tx: number, ty: number, tz: number): void {
    const [eye, camera] = [world.find('Eye')?.transform3D, world.find('Camera')?.camera3D];
    if (!eye || !camera) return;
    const k = math.clamp(dt * quick, 0, 1);
    const [x, y, z] = [math.lerp(eye.x + camera.offsetX, cx, k), math.lerp(eye.y + camera.offsetY, cy, k), math.lerp(eye.z + camera.offsetZ, cz, k)];
    [eye.x, eye.y, eye.z] = [math.lerp(eye.x, tx - 0.1, k), math.lerp(eye.y, ty - 1.22, k), math.lerp(eye.z, tz + 1, k)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [x - eye.x, y - eye.y, z - eye.z];
  }

  /** The new drummer is only heard: steady, and a little faster than her father dances. */
  drum(dt: number): void {
    const was = math.sin(this.since * 9.4);
    const now = math.sin((this.since + dt) * 9.4);
    if (was < 0.2 && now >= 0.2) audio.play('drum', { at: world.find('Drum that is heard'), volume: 0.42 });
    else if (was < -0.7 && now >= -0.7 && math.sin(this.since * 2.35) > 0) audio.play('drum', { at: world.find('Drum that is heard'), volume: 0.26, pitch: 1.35 });
  }

  turn(who: { yaw: number }, x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - who.yaw;
    who.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }

  hint(id: string): void {
    if (Number(vars.get('prompted')) > 1) return;
    vars.set('prompt', texts.get(id));
    vars.set('prompted', 2);
  }
}
