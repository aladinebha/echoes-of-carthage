import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const NAME = 'RANIA';

/** Her name on his hand. The letters go one by one; whoever says her name near water gets them back, because she answers. */
export default class NameOnHand extends Behavior<{
  /** Seconds until the next letter goes; 0: they do not go by themselves. @min 0 @max 120 */
  lasts?: number;
  /** The talk that begins when only one letter is left. */
  thin?: string;
}> {
  since = 0;
  shown = 0;
  told = false;

  onUpdate(dt: number): void {
    const [line, talk] = [this.entity.text2D, world.find('Talk')?.dialogue];
    if (!line || !talk) return;
    const { lasts = 0, thin = '' } = this.props;
    const near = Number(vars.get('near_water'));
    if (near > 0) vars.set('near_water', near - 1);
    let letters = Number(vars.get('letters'));
    const free = !talk.playing && !(Number(vars.get('busy')) > 0);
    if (free && lasts > 0) {
      this.since += dt;
      if (this.since > lasts && letters > 1) {
        this.since = 0;
        letters -= 1;
        audio.play('drop', { volume: 0.5, pitch: 0.7 });
      }
    }
    if (free && letters <= 1 && thin && !this.told) {
      this.told = true;
      const [dialogue, passage] = thin.split('/');
      talk.play(dialogue, passage);
      letters = 3;
    }
    if (free && near > 0 && letters < 5 && Number(vars.get('prompted')) <= 1) {
      vars.set('prompt', texts.get('say_her_name'));
      vars.set('prompted', 2);
      if (input.pressed('use')) {
        letters = 5;
        this.since = 0;
        audio.play('breath', { volume: 0.7 });
        audio.play('drop');
        vars.set('caption', texts.get('she_answers'));
        vars.set('captioned', 150);
      }
    }
    vars.set('letters', letters);
    // One after the other they come back, but they go at once.
    this.shown = letters < this.shown ? letters : math.clamp(this.shown + dt * 5, 0, letters);
    let say = talk.playing ? ' ' : texts.get('on_your_hand') + ' ';
    if (!talk.playing) for (let i = 0; i < 5; i++) say += ` ${i < this.shown - 0.01 ? NAME[i] : '.'}`;
    if (line.text !== say) line.text = say;
  }
}
