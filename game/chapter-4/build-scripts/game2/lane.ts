import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch2-s6-lane';

/** The village at night. She stays behind for her lace, and somebody sees her face in a puddle. Then the chapter is over. */
export default class Lane extends Behavior<{
  /** Where the puddle lies. */
  x: number;
  z: number;
}> {
  /** Seconds since she has bent down, or -1. */
  out = -1;
  said = false;
  dark = 0;

  onDialogueEvent(name: string): void {
    if (name !== 'leans') return;
    this.out = 0;
    vars.set('busy', 1);
    audio.music(undefined, { fade: 2 });
  }

  onUpdate(dt: number): void {
    const [me, camera, talk, title, line] = [world.find('Eye')?.transform3D, world.find('Camera')?.camera3D, world.find('Talk')?.dialogue, world.find('Title')?.text2D, world.find('Words')?.text2D];
    if (!me || !camera || !talk || !title || !line || this.out < 0) return;
    const before = this.out;
    this.out += dt;
    const { x, z } = this.props;
    const [older, sister, face] = [world.find('Older Youssef')?.transform3D, world.find('Rania')?.transform3D, world.find('Rania in the puddle')?.transform3D];
    // First her, from the side, bent over the lace.
    if (this.out < 3.4) world.look.fade = this.out < 0.6 ? this.out / 0.6 : math.clamp((1.2 - this.out) / 0.6, 0, 1);
    if (before < 0.6 && this.out >= 0.6) {
      const hero = world.find('Youssef')?.transform3D;
      if (hero) hero.z = z - 14;
      if (sister) [sister.x, sister.z, sister.yaw] = [x, z - 1.15, math.PI];
      world.find('Rania')?.animation?.play('bend');
      if (older) older.y = -60;
    }
    if (this.out >= 0.6 && this.out < 4) {
      [me.x, me.y, me.z] = [x, 0, z - 0.6];
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [2.0, 1.0, 1.7];
    }
    // Then the same puddle from the other side: he stands there, and she is only in the water.
    if (this.out >= 4 && this.out < 5.4) world.look.fade = this.out < 4.6 ? (this.out - 4) / 0.6 : math.clamp((5.3 - this.out) / 0.6, 0, 1);
    if (before < 4.6 && this.out >= 4.6) {
      if (sister) sister.y = -60;
      if (face) face.y = 0;
      if (older) [older.x, older.y, older.z, older.yaw] = [x + 0.15, 0, z + 1.0, 0];
      audio.play('drop', { volume: 0.7 });
    }
    if (this.out >= 4.6) {
      const t = math.clamp((this.out - 5) / 6, 0, 1);
      const u = t * t * (3 - 2 * t);
      [me.x, me.y, me.z] = [math.lerp(x + 0.1, x, u), 0, math.lerp(z + 0.4, z, u)];
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [math.lerp(1.7, 0.9, u), math.lerp(1.75, 1.95, u), math.lerp(2.9, 2.2, u)];
    }
    if (before < 7.5 && this.out >= 7.5 && !this.said) {
      this.said = true;
      talk.play(DIALOGUE, 'alive');
    }
    if (this.said && !talk.playing && this.out > 9) {
      this.dark += dt;
      world.look.fade = this.dark < 1.6 ? math.clamp(this.dark / 1.3, 0, 1) : math.clamp(1 - (this.dark - 1.6) / 1.2, 0, 1);
      if (this.dark > 1.4) {
        [me.x, me.y, me.z] = [0, -300, 0];
        title.text = texts.get('chapter_over');
        const say = texts.get('begin_again');
        if (line.text !== say) line.text = say;
        vars.set('chapter_2', true);
        if (this.dark > 2.8 && input.pressed('use')) {
          saves.forget();
          world.newGame();
        }
      }
    }
  }
}
