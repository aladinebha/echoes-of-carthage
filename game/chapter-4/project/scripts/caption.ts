import { Behavior, vars, world } from 'retro32';

/** What somebody calls while the game goes on. Whoever calls sets `caption`, and `captioned` for some steps. */
export default class Caption extends Behavior {
  onUpdate(): void {
    const line = this.entity.text2D;
    if (!line) return;
    const left = Number(vars.get('captioned'));
    if (left > 0) vars.set('captioned', left - 1);
    const say = left > 0 && !world.find('Talk')?.dialogue?.playing ? String(vars.get('caption')) : ' ';
    if (line.text !== say) line.text = say;
  }
}
