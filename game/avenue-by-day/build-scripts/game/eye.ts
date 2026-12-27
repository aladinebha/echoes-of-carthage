import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

/** How many people there can be, for judging: the key C goes from one to the next. */
const CROWDS = [12, 24, 36, 0];

/** What the camera follows, and the words at the bottom. */
export default class Eye extends Behavior {
  since = 0;
  said = 0;

  onStart(): void {
    audio.ambience('air', { volume: 0.3 });
    audio.music('day', { fade: 3, volume: 0.35 });
    audio.echo(0.7, 0.06);
  }

  onUpdate(dt: number): void {
    const [me, hero, line] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Words')?.text2D];
    if (!me || !hero || !line) return;
    this.since += dt;
    this.said -= dt;
    me.x = math.lerp(me.x, hero.x * 0.8, math.clamp(dt * 4, 0, 1));
    me.z = math.lerp(me.z, hero.z, math.clamp(dt * 6, 0, 1));
    if (input.pressed('people')) {
      const now = CROWDS.indexOf(Number(vars.get('crowd')));
      vars.set('crowd', CROWDS[(now + 1) % CROWDS.length] ?? 24);
      this.said = 2.5;
    }
    const say = this.said > 0 ? texts.get('people', { n: Number(vars.get('crowd')) }) : this.since < 6 ? texts.get('walk') : this.since < 11 ? texts.get('more') : ' ';
    if (line.text !== say) line.text = say;
  }
}
