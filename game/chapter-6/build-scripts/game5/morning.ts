import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch5-s5-morning';

/** The morning after: nobody knows that he has a sister, and he says her name at the water. */
export default class Morning extends Behavior {
  since = 0;
  told = false;
  called = 0;
  rests = 0;
  dark = -1;
  rings = -1;

  onStart(): void {
    vars.set('player', 'Youssef');
    vars.set('holding', 0);
  }

  onDialogueEvent(name: string): void {
    if (name === 'answer') this.rings = 0;
    if (name === 'over') this.dark = 0;
  }

  onUpdate(dt: number): void {
    const [hero, talk, line] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue, world.find('Title')?.text2D];
    if (!hero || !talk || !line) return;
    this.since += dt;
    if (!this.told && this.since > 1.6) {
      this.told = true;
      talk.play(DIALOGUE, 'wakes');
    }
    this.water(dt);
    if (this.dark >= 0) {
      this.ends(dt, line);
      return;
    }
    if (talk.playing) {
      this.rests = 0;
      return;
    }
    this.rests += dt;
    const read = vars.get('read_letter') === true;
    const empty = vars.get('saw_empty') === true;
    const wrote = vars.get('wrote_hand') === true;
    let hint = !read ? 'find_letter' : !empty ? 'ask_warden' : !wrote ? 'write_hand' : 'to_water';
    if (read && empty && !wrote && this.rests > 0.6 && input.pressed('use')) {
      const other = world.find('Warden')?.transform3D;
      if (!other || (other.x - hero.x) * (other.x - hero.x) + (other.z - hero.z) * (other.z - hero.z) > 6.5) {
        audio.play('pencil', { pitch: 0.85 });
        talk.play(DIALOGUE, 'hand');
        return;
      }
    }
    if (wrote && hero.z < -44.6) {
      hint = this.rests < 1.1 ? '' : 'say_name';
      if (hint && input.pressed('use') && this.called < 3) {
        this.called += 1;
        audio.play('drop');
        talk.play(DIALOGUE, ['say-1', 'say-2', 'say-3'][this.called - 1] ?? 'say-1');
      }
    }
    if (this.called >= 3) hint = '';
    if (hint && Number(vars.get('prompted')) <= 1) {
      vars.set('prompt', texts.get(hint));
      vars.set('prompted', 2);
    }
  }

  /** After the third time: rings on the water, and a pencil. */
  water(dt: number): void {
    if (this.rings < 0) return;
    this.rings += dt;
    if (this.rings > 2.6 && this.rings - dt <= 2.6) audio.play('pencil');
    if (this.rings > 5.4 && this.rings - dt <= 5.4) {
      audio.play('pencil', { pitch: 1.05 });
      world.find('Talk')?.dialogue?.play(DIALOGUE, 'after');
    }
    for (let i = 0; i < 4; i++) {
      const ring = world.find(`Ring ${i + 1}`)?.transform3D;
      const t = (this.rings * 0.22 + i / 4) % 1;
      if (!ring) continue;
      ring.scaleX = ring.scaleZ = 0.3 + 3.2 * t;
      ring.y = this.rings > 2.4 + i * 0.4 ? -0.53 : -9;
    }
  }

  ends(dt: number, line: { text: string }): void {
    this.dark += dt;
    world.look.fade = math.clamp((this.dark - 1.5) / 3, 0, 1) * 0.86;
    if (this.dark < 4) return;
    const say = texts.get('chapter_over');
    if (line.text !== say) line.text = say;
    vars.set('busy', 1);
    vars.set('prompt', texts.get('begin_again'));
    vars.set('prompted', 2);
    if (vars.get('chapter_5') !== true) vars.set('chapter_5', true);
    else if (input.pressed('use')) {
      saves.forget();
      world.newGame();
    }
  }
}
