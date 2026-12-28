import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch5-s2-hut';
/** Boards that creak, however softly one steps. */
const CREAK = [
  { x: 0.55, z: -0.55 },
  { x: -0.6, z: 1.55 },
  { x: 0.2, z: -2.2 },
];
const THINGS = [
  { x: 1.75, z: -2.05, set: 'wrote_letter', hint: 'write_letter', say: 'letter' },
  { x: -1.35, z: 0.85, set: 'set_cup', hint: 'put_cup', say: 'bowl' },
  { x: -1.35, z: -0.6, set: 'gave_jacket', hint: 'put_jacket', say: 'jacket' },
];

/** The hut at night: she leaves three things for him and goes, and he must not wake up. */
export default class Hut extends Behavior {
  noise = 0;
  stirs = 0;
  times = 0;
  creaked = -1;
  since = 0;
  told = false;
  dark = -1;
  leaves = -1;

  onDialogueEnd(): void {
    if (this.leaves < 0) return;
    this.leaves = 0.01;
    vars.set('busy', 2);
  }

  onUpdate(dt: number): void {
    const [hero, body, talk, brother, a] = [world.find('Rania')?.transform3D, world.find('Rania')?.controller3D, world.find('Talk')?.dialogue, world.find('Youssef'), world.find('Rania')?.animation];
    if (!hero || !body || !talk || !brother || !a) return;
    this.since += dt;
    if (brother.animation) {
      brother.animation.speed = this.stirs > 0 ? 1 : 0.55;
      brother.animation.play('sleep');
    }
    if (!this.told && this.since > 1.4) {
      this.told = true;
      talk.play(DIALOGUE, 'wakes');
    }
    const lamp = world.find('Lamp on the table')?.light;
    if (lamp) lamp.intensity = 1.1 + 0.05 * math.sin(this.since * 7) + 0.04 * math.sin(this.since * 17);
    // The door is shut until she lifts it.
    if (this.leaves <= 0) hero.z = math.clamp(hero.z, -3.2, 9);
    if (this.leaves > 0) {
      this.goes(dt, hero);
      return;
    }
    if (this.dark >= 0) {
      this.back(dt, hero);
      return;
    }
    if (talk.playing) return;
    const pace = math.sqrt(body.velocityX * body.velocityX + body.velocityZ * body.velocityZ);
    // A board that creaks does so once, until she has left it.
    let on = -1;
    for (const [i, c] of CREAK.entries()) if ((hero.x - c.x) * (hero.x - c.x) + (hero.z - c.z) * (hero.z - c.z) < 0.3) on = i;
    if (on >= 0 && on !== this.creaked && pace > 0.3) {
      audio.play('creak', { pitch: 1.1 + 0.15 * on });
      this.noise += 0.45;
    }
    this.creaked = on;
    this.noise = math.clamp(this.noise + (pace > 2 ? dt * 1.1 : -dt * 0.16), 0, 1.4);
    if (this.stirs > 0) {
      this.stirs -= dt;
      if (pace > 0.3 && this.stirs < 2.6) {
        this.dark = 0;
        vars.set('busy', 1);
        audio.play('creak', { pitch: 0.8 });
        return;
      }
      if (this.stirs <= 0) this.noise = 0;
    } else if (this.noise > 0.8) {
      this.stirs = 3.4;
      this.times += 1;
      vars.set('caption', texts.get(['he_says_1', 'he_says_2', 'he_says_3'][(this.times - 1) % 3] ?? 'he_says_1'));
      vars.set('captioned', 170);
    }
    const all = THINGS.every((t) => vars.get(t.set) === true);
    let hint = this.stirs > 0 ? 'dont_move' : all ? 'to_door' : 'three_things';
    if (this.stirs <= 0) {
      for (const t of THINGS) {
        if (vars.get(t.set) === true || (hero.x - t.x) * (hero.x - t.x) + (hero.z - t.z) * (hero.z - t.z) > 0.75) continue;
        hint = t.hint;
        if (!input.pressed('use')) continue;
        vars.set(t.set, true);
        audio.play('step', { pitch: 1.5, volume: 0.4 });
        if (t.set === 'wrote_letter') audio.play('pencil', { volume: 0.7 });
        talk.play(DIALOGUE, t.say);
        return;
      }
      if (all && hero.z < -2.7 && hero.x > -0.8 && hero.x < 0.8) {
        hint = 'lift_door';
        if (input.pressed('use')) {
          this.leaves = 0;
          audio.play('creak', { pitch: 0.7, volume: 0.5 });
          talk.play(DIALOGUE, 'door');
          return;
        }
      }
    }
    this.lay();
    if (Number(vars.get('prompted')) <= 1) {
      vars.set('prompt', texts.get(hint));
      vars.set('prompted', 2);
    }
  }

  /** What she has put down is seen from then on. */
  lay(): void {
    const [letter, cup, jacket] = [world.find('Letter')?.transform3D, world.find('Tin cup')?.transform3D, world.find('Jacket over him')?.transform3D];
    if (letter) letter.y = vars.get('wrote_letter') === true ? 0.775 : -9;
    if (cup) cup.y = vars.get('set_cup') === true ? 0.0 : -9;
    if (jacket) jacket.y = vars.get('gave_jacket') === true ? 0 : -9;
  }

  /** He has woken up: it goes dark, and she lies down again and waits. */
  back(dt: number, hero: { x: number; z: number }): void {
    this.dark += dt;
    world.look.fade = this.dark < 2 ? math.clamp(this.dark / 0.9, 0, 1) : math.clamp((3.2 - this.dark) / 1.1, 0, 1);
    if (this.dark - dt < 1 && this.dark >= 1) {
      world.find('Rania')?.teleport(1.1, 0.06, 1.7);
      vars.set('caption', texts.get('he_woke'));
      vars.set('captioned', 150);
    }
    if (this.dark < 3.2) return;
    this.dark = -1;
    this.noise = 0;
    this.stirs = 0;
    world.look.fade = 0;
    vars.set('busy', 0);
  }

  /** The door opens on the moonlight, and she goes. */
  goes(dt: number, hero: { x: number; z: number }): void {
    this.leaves += dt;
    const door = world.find('Door')?.transform3D;
    if (door) door.yaw = 1.5 * math.clamp(this.leaves / 1.6, 0, 1);
    const moon = world.find('Moon through the door')?.light;
    if (moon) moon.intensity = 2.2 * math.clamp(this.leaves / 1.6, 0, 1);
    if (this.leaves > 1.4 && hero.z > -5.4) {
      hero.z -= dt * 0.9;
      hero.x = math.lerp(hero.x, 0, math.clamp(dt * 3, 0, 1));
      const [a, body] = [world.find('Rania')?.animation, world.find('Rania')?.controller3D];
      if (a) {
        a.speed = 0.8;
        a.play('walk');
      }
      if (body) body.yaw = 0;
    }
    world.look.fade = math.clamp((this.leaves - 3) / 1.6, 0, 1);
    if (this.leaves > 4.4 && this.leaves - dt <= 4.4) audio.play('sink');
    if (this.leaves > 5.8 && this.leaves - dt <= 5.8) {
      vars.set('busy', 0);
      world.loadScene('hall');
    }
  }
}
