import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch3-s5-cup';

/** The hall in Cirta. A cup has to be carried to a curtain. He may pour it out as often as he likes: it has already happened. */
export default class Hall extends Behavior<{
  basinX: number;
  basinZ: number;
  /** Where the curtain hangs. */
  curtain: number;
}> {
  since = 0;
  full = 1;
  /** Seconds since he has poured it out, or -1. */
  out = -1;
  poured = 0;
  /** How far the curtain is open, and how far it shall be. */
  open = 0;
  to = 0;
  given = -1;
  heard = false;
  last = -1;

  onStart(): void {
    vars.set('holding', 0);
    vars.set('has_cup', false);
    vars.set('cup_done', false);
  }

  onDialogueEvent(name: string): void {
    if (name === 'cup') {
      vars.set('holding', 1);
      audio.play('take', { volume: 0.4, pitch: 1.6 });
    }
    if (name === 'takes') {
      vars.set('holding', 0);
      audio.play('take', { volume: 0.25, pitch: 1.3 });
    }
    if (name === 'curtain') {
      this.to = 0;
      this.given = 0;
      audio.music(undefined, { fade: 4 });
    }
    if (name === 'kneels') world.find('Masinissa')?.animation?.play('knelt');
  }

  onUpdate(dt: number): void {
    const [hero, talk] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    const { basinX, basinZ, curtain } = this.props;
    const near = (x: number, z: number) => math.sqrt((hero.x - x) * (hero.x - x) + (hero.z - z) * (hero.z - z));
    if (this.since > 1.8 && vars.get('heard_hall') !== true) {
      vars.set('heard_hall', true);
      talk.play(DIALOGUE, 'arrive');
    }
    const carries = vars.get('has_cup') === true && this.given < 0 && !talk.playing;
    let hint = '';
    if (carries) {
      if (near(basinX, basinZ) < 1.7 && this.full > 0.9 && this.poured < 3) {
        hint = 'pour_out';
        if (input.pressed('use')) {
          [this.full, this.out] = [0, 0];
          this.poured += 1;
          audio.play('spring', { volume: 0.5 });
          audio.play('drop');
          if (this.poured < 3) talk.play(DIALOGUE, this.poured === 1 ? 'poured' : 'poured-2');
        }
      } else if (near(0, curtain) < 2.1) {
        hint = 'call_her';
        if (input.pressed('use')) {
          this.to = 1;
          audio.play('breath', { volume: 0.4 });
          talk.play(DIALOGUE, 'queen');
        }
      } else hint = this.poured === 0 ? 'cup_or_basin' : 'to_curtain';
    }
    if (this.out >= 0) {
      this.out += dt;
      if (this.out > 0.7) {
        // Nobody has filled it.
        [this.full, this.out] = [1, -1];
        audio.play('drop', { volume: 0.5, pitch: 0.7 });
      }
    }
    this.open += math.clamp(this.to - this.open, -dt * 0.7, dt * 0.9);
    const t = this.open * this.open * (3 - 2 * this.open);
    const [left, right, her] = [world.find('Curtain left')?.transform3D, world.find('Curtain right')?.transform3D, world.find('Sophonisba')?.transform3D];
    if (left) left.scaleX = 1 - 0.66 * t;
    if (right) right.scaleX = 1 - 0.66 * t;
    if (her) her.y = this.open > 0.02 ? 0.02 : -60;
    if (this.to === 1 && talk.playing) [vars.set('aim_x', 0), vars.set('aim_z', curtain), vars.set('aim', 3)];

    if (this.given >= 0) {
      const was = this.given;
      if (!talk.playing || this.given < 1) this.given += dt;
      const lamp = world.find('Lamp behind the curtain')?.light;
      if (lamp) lamp.intensity = 1.5 * math.clamp(1 - (this.given - 2.5) / 2.5, 0, 1);
      const cup = world.find('Cup on the step')?.transform3D;
      if (was < 6 && this.given >= 6) {
        // It comes back empty. That is all that is seen.
        if (cup) [cup.x, cup.y, cup.z] = [0.5, 0.15, curtain + 0.55];
        audio.play('take', { volume: 0.3, pitch: 1.1 });
      }
      if (this.given > 8 && !this.heard && !talk.playing) {
        this.heard = true;
        talk.play(DIALOGUE, 'empty');
      }
      if (this.heard && !talk.playing && this.last < 0 && vars.get('cup_done') !== true) {
        const king = world.find('Masinissa')?.transform3D;
        hint = 'to_king';
        if (king && near(king.x, king.z) < 2.6) {
          hint = 'talk';
          if (input.pressed('use')) {
            this.last = 0;
            talk.play(DIALOGUE, 'king-last');
          }
        }
        if (king && hint === 'talk') [vars.set('aim_x', king.x), vars.set('aim_z', king.z)];
      }
      if (this.last >= 0) {
        const king = world.find('Masinissa')?.transform3D;
        if (king && talk.playing) [vars.set('aim_x', king.x), vars.set('aim_z', king.z), vars.set('aim', 3)];
      }
      if (vars.get('cup_done') === true && !talk.playing) {
        this.last += dt;
        vars.set('busy', 1);
        const flood = world.find('Water on the floor')?.transform3D;
        if (flood) flood.y = math.clamp(-0.2 + this.last * 0.35, -0.2, 0.75);
        if (this.last - dt <= 0) audio.play('spring');
        world.look.fade = math.clamp((this.last - 1.4) / 1.2, 0, 1);
        if (this.last > 2.8 && this.last - dt <= 2.8) world.loadScene('measure');
      }
    }
    if (hint && !talk.playing) {
      vars.set('prompt', texts.get(hint));
      vars.set('prompted', 2);
    }
  }
}
