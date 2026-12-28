import { Behavior, vars, world } from 'retro32';

/** The line at the bottom that says what a press does here. Whoever wants it shown sets `prompt`, and `prompted` for some steps. */
export default class Prompt extends Behavior {
  onUpdate(): void {
    const line = this.entity.text2D;
    if (!line) return;
    const left = Number(vars.get('prompted'));
    if (left > 0) vars.set('prompted', left - 1);
    const say = left > 0 && !world.find('Talk')?.dialogue?.playing ? String(vars.get('prompt')) : ' ';
    if (line.text !== say) line.text = say;
  }
}
