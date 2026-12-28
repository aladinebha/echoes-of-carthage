import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

const DIALOGUE = 'end-s1-cups';
/** Where the ring lies on the water, where Youssef stands, and where the camera looks from. */
const RING = { x: 1.55, y: 0.33, z: 6.6 };
const PLACE = { x: 0.75, z: 8.75 };
const FROM = { x: -1.7, y: 2.6, z: 8.9 };
const COUNTS = ['count_1', 'count_2', 'count_3'];
/** The ring closes from this size to the small one, in so many seconds. */
const WIDE = 1.55;
const SMALL = 0.42;

/** Three cups from one spring at once; then a fight that nobody can win. When Youssef stops, it becomes quiet. */
export default class Cups extends Behavior {
  doing: 'starts' | 'free' | 'fills' | 'full' | 'fights' | 'stills' | 'over' = 'starts';
  since = 0;
  ring = 0;
  filled = 0;
  rest = 0;
  /** Seconds in which he has not struck. */
  still = 0;
  said = 0;
  told = false;

  onStart(): void {
    for (const name of ['busy', 'hurts', 'blow', 'struck', 'tries', 'view', 'beat', 'chase', 'downs', 'calm', 'aim']) vars.set(name, 0);
    vars.set('hands', 3);
    vars.set('holding', 1);
    vars.set('safe', false);
    vars.set('cups_filled', false);
    vars.set('stopped', false);
  }

  onDialogueEvent(name: string): void {
    if (name === 'rise') {
      this.go('fights');
      vars.set('holding', 0);
      vars.set('beat', 5);
      vars.set('hands', 2);
      vars.set('chase', 1);
      audio.play('take');
      audio.music('battle', { fade: 1.5, volume: 0.36 });
    }
    if (name === 'bar') {
      vars.set('beat', 0);
      vars.set('hands', 3);
      audio.play('clang', { volume: 0.5, pitch: 0.7 });
      audio.play('drop', { pitch: 0.6 });
    }
    if (name === 'over') this.go('over');
  }

  go(doing: Cups['doing']): void {
    [this.doing, this.since] = [doing, 0];
  }

  onUpdate(dt: number): void {
    const [hero, talk] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    this.water(dt);
    if (this.doing === 'starts') {
      if (!this.told && this.since > 1.2) {
        this.told = true;
        talk.play(DIALOGUE, 'begins');
      } else if (this.told && !talk.playing && this.since > 1.6) this.go('free');
    } else if (this.doing === 'free') {
      const [dx, dz] = [hero.x - PLACE.x, hero.z - PLACE.z];
      const near = dx * dx + dz * dz < 2.6;
      this.hint(near ? 'hold_cup' : 'to_spring');
      if (near && input.pressed('use')) {
        this.go('fills');
        vars.set('busy', 3);
        audio.play('spring', { volume: 0.5 });
      }
    } else if (this.doing === 'fills') this.fills(dt, hero, talk);
    else if (this.doing === 'full') {
      if (!talk.playing && this.since > 1) this.go('fights');
    } else if (this.doing === 'fights') this.fights(dt);
    else if (this.doing === 'stills') {
      if (this.since > 5.5 && !this.told) {
        this.told = true;
        talk.play(DIALOGUE, 'quiet');
      }
    } else {
      vars.set('busy', 1);
      world.look.fade = math.clamp((this.since - 1) / 2.4, 0, 1);
      if (this.since > 3.8) world.loadScene('rim');
    }
  }

  /** The ring closes over the spring. All three have to fill at the same moment. */
  fills(dt: number, hero: { x: number; z: number }, talk: { playing: boolean; play(d: string, p: string): void }): void {
    const [eye, camera, wide, small, body] = [world.find('Eye')?.transform3D, world.find('Camera')?.camera3D, world.find('Ring that closes')?.transform3D, world.find('Ring that waits')?.transform3D, world.find('Youssef')?.controller3D];
    if (!eye || !camera || !wide || !small || !body) return;
    const k = math.clamp(dt * 3, 0, 1);
    [hero.x, hero.z] = [math.lerp(hero.x, PLACE.x, k), math.lerp(hero.z, PLACE.z, k)];
    body.yaw += math.clamp(math.atan2(math.sin(-0.36 - body.yaw), math.cos(-0.36 - body.yaw)), -dt * 4, dt * 4);
    [eye.x, eye.y, eye.z] = [math.lerp(eye.x, RING.x - 0.25, k), math.lerp(eye.y, -0.75, k), math.lerp(eye.z, RING.z + 1.2, k)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [math.lerp(camera.offsetX, FROM.x - RING.x, k), math.lerp(camera.offsetY, FROM.y + 0.75, k), math.lerp(camera.offsetZ, FROM.z - RING.z - 1.2, k)];
    if (this.since < 1.2) return;
    [small.x, small.y, small.z, small.scaleX, small.scaleZ] = [RING.x, RING.y, RING.z, SMALL, SMALL];
    if (this.rest > 0) {
      this.rest -= dt;
      wide.y = -20;
      if (this.rest <= 0) this.ring = 0;
      return;
    }
    const long = 2.7 - 0.35 * this.filled;
    this.ring += dt / long;
    const size = math.lerp(WIDE, 0.12, this.ring);
    [wide.x, wide.y, wide.z, wide.scaleX, wide.scaleZ] = [RING.x, RING.y + 0.012, RING.z, size, size];
    const off = size - SMALL;
    this.hint('fill_now');
    const pressed = input.pressed('use');
    if (pressed && off < 0.17 && off > -0.17) {
      this.filled += 1;
      vars.set('caption', texts.get(COUNTS[this.filled - 1] ?? 'count_3'));
      audio.play('spring', { volume: 0.7, pitch: 0.9 + 0.12 * this.filled });
      audio.play('drop', { pitch: 1.1 });
      const drops = world.find('Splash');
      drops?.teleport(RING.x, RING.y, RING.z);
      drops?.burst(26);
      this.rest = 1.7;
    } else if (pressed || this.ring >= 1) {
      vars.set('caption', texts.get(pressed && off > 0 ? 'too_early' : 'too_late'));
      audio.play('drop', { pitch: 0.6 });
      this.rest = 1.3;
    } else return;
    vars.set('captioned', 110);
    if (this.filled < 3) return;
    vars.set('cups_filled', true);
    saves.save();
    [wide.y, small.y] = [-20, -20];
    vars.set('busy', 0);
    audio.play('breath');
    this.go('full');
    this.since = -99;
    talk.play(DIALOGUE, 'full');
  }

  /** What is struck down comes up again twice. The bar cannot end this; leaving it can. */
  fights(dt: number): void {
    const hero = world.find('Youssef')?.transform3D;
    if (!hero) return;
    const downs = Number(vars.get('downs'));
    this.still = input.pressed('use') ? 0 : this.still + dt;
    // From the third second on they grow slower. Whoever strikes wakes them again.
    const calm = this.since < 6 ? 0 : math.clamp((this.still - 2.5) / 5, 0, 1);
    vars.set('calm', calm);
    if (calm >= 1) {
      vars.set('chase', 2);
      vars.set('hands', 3);
      vars.set('stopped', true);
      audio.music(undefined, { fade: 3 });
      this.told = false;
      this.go('stills');
      return;
    }
    const say = downs >= 1 && this.said === 0 ? 'more_1' : downs >= 3 && this.said === 1 ? 'more_2' : downs >= 5 && this.said === 2 ? 'more_3' : Number(vars.get('hurts')) >= 3 && this.said < 3 ? 'more_3' : '';
    if (say) {
      this.said = say === 'more_3' ? 3 : this.said + 1;
      vars.set('caption', texts.get(say));
      vars.set('captioned', 230);
    }
    this.hint(calm > 0.15 ? 'nothing' : this.said >= 2 ? 'strike_or_not' : 'strike');
  }

  /** The hill gives its water back: the court stands ankle-deep. */
  water(dt: number): void {
    const court = world.find('Water in the court')?.transform3D;
    if (court) court.y = 0.13 + 0.012 * math.sin(this.since * 0.7) + dt * 0;
  }

  hint(id: string): void {
    if (Number(vars.get('prompted')) > 1) return;
    vars.set('prompt', texts.get(id));
    vars.set('prompted', 2);
  }
}
