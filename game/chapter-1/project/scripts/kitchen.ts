import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch1-s9-morning';

/** Sunday morning in the kitchen, the film without the dancer, and somebody across the street. Then the chapter is over. */
export default class Kitchen extends Behavior {
  since = 0;
  /** Seconds since the camera has gone out into the street, or -1. */
  out = -1;
  said = false;
  dark = 0;

  onStart(): void {
    vars.set('busy', 0);
    vars.set('view', 0);
    vars.set('beat', 0);
    saves.save();
    audio.ambience('air-village', { volume: 0.12 });
    audio.music('day', { fade: 4, volume: 0.18 });
    audio.echo(0.3, 0.04);
  }

  onDialogueEvent(name: string): void {
    if (name === 'water') audio.play('drop', { volume: 0.6 });
    if (name === 'film') audio.play('drum', { volume: 0.25 });
    if (name === 'street') {
      this.out = 0;
      vars.set('busy', 1);
      audio.music(undefined, { fade: 2.5 });
    }
  }

  onUpdate(dt: number): void {
    const [me, hero, camera, talk, line, title] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Camera')?.camera3D, world.find('Talk')?.dialogue, world.find('Words')?.text2D, world.find('Title')?.text2D];
    if (!me || !hero || !camera || !talk || !line || !title) return;
    this.since += dt;
    if (this.since > 2 && vars.get('heard_coffee') !== true) {
      vars.set('heard_coffee', true);
      talk.play(DIALOGUE, 'coffee');
    }
    const [bx, bz] = [hero.x + 0.55, hero.z + 1.5];
    const basil = bx * bx + bz * bz < 0.8;
    const sister = world.find('Rania')?.transform3D;
    const [rx, rz] = [hero.x - (sister?.x ?? 0), hero.z - (sister?.z ?? 0)];
    const nearHer = rx * rx + rz * rz < 1.9;
    const [coffee, watered, film] = [vars.get('had_coffee') === true, vars.get('watered') === true, vars.get('saw_film') === true];
    let say = ' ';
    if (!talk.playing && this.out < 0) {
      if (basil && !watered) say = texts.get('water_basil');
      else if (nearHer && coffee && watered && !film) say = texts.get('see_film');
      else if (coffee && !watered) say = texts.get('go_basil');
      else if (watered && !film) say = texts.get('go_her');
      if (input.pressed('use')) {
        if (basil && !watered) talk.play(DIALOGUE, 'basil');
        else if (nearHer && coffee && watered && !film) talk.play(DIALOGUE, 'film');
        else if (nearHer && coffee) talk.play(DIALOGUE, 'coffee-again');
      }
    }
    if (this.out < 0) {
      // It stands in the corner and turns after him.
      const k = this.since < 0.1 ? 1 : math.clamp(dt * 3, 0, 1);
      const n = talk.playing ? 1 : 0;
      [me.x, me.y, me.z] = [math.lerp(me.x, hero.x * 0.6, k), 0, math.lerp(me.z, hero.z * 0.6 - 0.2, k)];
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [math.lerp(camera.offsetX, 1.75 - 0.45 * n - me.x, k), 1.75 - 0.2 * n, math.lerp(camera.offsetZ, 2.1 - 0.35 * n - me.z, k)];
      if (this.since < 0.1) [camera.offsetX, camera.offsetZ] = [1.75 - me.x, 2.1 - me.z];
    } else {
      const before = this.out;
      this.out += dt;
      // Out through the window, across the lane, to somebody who looks up at it.
      const t = math.clamp(this.out / 4.5, 0, 1);
      const u = t * t * (3 - 2 * t);
      [me.x, me.y, me.z] = [math.lerp(me.x, 1.1, u), math.lerp(0, -2.55, u), math.lerp(me.z, -12.4, u)];
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [math.lerp(1.2, -1.4, u) - me.x * (1 - u), math.lerp(1.75, 1.35, u), math.lerp(1.9 - me.z, 3.1, u)];
      if (before < 5.6 && this.out >= 5.6 && !this.said) {
        this.said = true;
        talk.play(DIALOGUE, 'street');
      }
      if (this.said && !talk.playing && this.out > 7) {
        // It goes dark, and it stays dark: the last picture is a black room with two lines.
        this.dark += dt;
        world.look.fade = this.dark < 1.6 ? math.clamp(this.dark / 1.3, 0, 1) : math.clamp(1 - (this.dark - 1.6) / 1.2, 0, 1);
        if (this.dark > 1.4) {
          [me.x, me.y, me.z] = [0, -300, 0];
          title.text = texts.get('chapter_over');
          say = texts.get('begin_again');
          vars.set('chapter_1', true);
          if (this.dark > 2.8 && input.pressed('use')) {
            saves.forget();
            world.newGame();
          }
        }
      } else this.out = this.said ? this.out : math.clamp(this.out, 0, 5.7);
    }
    if (line.text !== say) line.text = say;
  }
}
