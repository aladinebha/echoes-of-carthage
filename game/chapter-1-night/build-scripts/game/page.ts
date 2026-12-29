import { audio, input, math, saves, vars, world } from 'retro32';
import { smooth, type Tale, wait } from './kit';
import { pressed } from './pad';
import { RANKS } from './style';

const INK = 0xf2efe8;
const QUIET = 0xb8c4d0;
const GOLD = 0xf0d8a8;

/** A part of the chapter that can be played by itself: what it is called, in which place it is, and from where on. */
interface Part {
  readonly name: string;
  readonly scene: string;
  readonly check: string;
}

export const PARTS: readonly Part[] = [
  { name: 'The evening walk', scene: 'avenue', check: 'begin' },
  { name: 'The metro stop', scene: 'avenue', check: 'stop' },
  { name: 'The steps of the theatre', scene: 'avenue', check: 'steps' },
  { name: 'The cathedral, and Avenue de France', scene: 'gate', check: '' },
  { name: 'The gate of the sea', scene: 'gate', check: 'gate' },
  { name: 'The road beneath', scene: 'beneath', check: '' },
  { name: 'The forgotten chamber', scene: 'chamber', check: '' },
  { name: 'Echo Step', scene: 'chamber', check: 'echo' },
  { name: 'The Herald, first part: awakening', scene: 'chamber', check: 'herald' },
  { name: 'The Herald, second part: displacement', scene: 'chamber', check: 'second' },
  { name: 'The Herald, third part: the pulse', scene: 'chamber', check: 'third' },
  { name: 'The reflection', scene: 'surface', check: '' },
];

/** What stands in the middle of the picture before the chapter begins and when it is over: a name, what was reached, and what can be chosen. */
export class Page {
  private much = 0;
  private held = 0;
  private mouse = 0;

  private text(name: string, text: string, color: number, much: number): void {
    const t = world.find(name)?.text2D;
    if (!t) return;
    t.visible = much > 0.01 && text !== '';
    if (!t.visible) return;
    if (t.text !== text) t.text = text;
    t.tint = ((color << 8) | Math.round(math.clamp(much, 0, 1) * 255)) >>> 0;
    t.shadow = (0x05060c00 | Math.round(math.clamp(much, 0, 1) * 220)) >>> 0;
  }

  /** Black behind the words. */
  night(much: number): void {
    const s = world.find('Night')?.sprite;
    if (!s) return;
    s.visible = much > 0.01;
    s.tint = (0x04060c00 | Math.round(math.clamp(much, 0, 1) * 255)) >>> 0;
  }

  /** The name of the chapter, big, and a line below it. */
  heading(title: string, below: string, much: number): void {
    this.text('Title', title, INK, much);
    this.text('Title below', below, GOLD, much);
  }

  /** Lines to read, one below the other. */
  body(lines: readonly string[], much: number): void {
    this.text('Note text', lines.join('\n'), INK, much);
  }

  /** All of it in one word. */
  mark(text: string, much: number): void {
    this.text('Mark', text, GOLD, much);
  }

  /** What was reached: names on the left, values on the right. */
  rows(rows: readonly (readonly [string, string])[], much: number): void {
    this.text('Rows', rows.map((r) => r[0]).join('\n'), QUIET, much);
    this.text('Values', rows.map((r) => r[1]).join('\n'), INK, much);
  }

  private list(entries: readonly string[], at: number, y: number, much: number): void {
    for (let i = 0; i < 10; i += 1) {
      const t = world.find(`Choice ${i + 1}`)?.transform2D;
      if (t) t.y = y + i * 27;
      this.text(`Choice ${i + 1}`, entries[i] ?? '', i === at ? INK : QUIET, i === at ? much : much * 0.85);
    }
    const [s, t] = [world.find('Chosen')?.sprite, world.find('Chosen')?.transform2D];
    if (!s || !t) return;
    s.visible = much > 0.01 && entries.length > 0;
    s.tint = (0x5fb8e800 | Math.round(much * 70)) >>> 0;
    t.y = y + at * 27;
  }

  /** One of several things: up and down, and then a button. -1 when somebody goes back. */
  *choose(entries: readonly string[], y: number, first = 0, back = false): Generator<undefined, number, undefined> {
    let at = first;
    for (;;) {
      yield;
      this.much = Math.min(1, this.much + 0.06);
      const move = input.axis('move');
      // Up is plus on every stick, and one less in the list.
      const way = Math.abs(move.y) > 0.5 ? -Math.sign(move.y) : 0;
      this.mouse = way ? 0 : this.mouse - input.axis('look').y;
      const pushed = Math.abs(this.mouse) > 2.2 ? Math.sign(this.mouse) : 0;
      if (pushed) this.mouse = 0;
      const step = pushed || (way && (this.held === 0 || (this.held > 24 && this.held % 7 === 0)) ? way : 0);
      this.held = way ? this.held + 1 : 0;
      if (step) {
        at = (at + step + entries.length) % entries.length;
        audio.play('lock', { volume: 0.25, pitch: 1.2 });
      }
      this.list(entries, at, y, smooth(this.much));
      if (pressed('use') || pressed('light') || pressed('jump')) break;
      if (back && (pressed('dodge') || pressed('heavy'))) {
        at = -1;
        break;
      }
    }
    audio.play('take', { volume: 0.4, pitch: at < 0 ? 0.8 : 1.1 });
    this.much = 0;
    this.list([], 0, y, 0);
    return at;
  }

  /** The parts of the chapter, one below the other. Goes there, or comes back when nobody wants to. */
  *parts(y: number): Tale {
    const names = PARTS.map((p) => p.name);
    const was = world.find('Night')?.sprite?.visible ?? false;
    if (!was) this.night(0.62);
    const at = yield* this.choose([...names, 'Back'], y, 0, true);
    if (!was) this.night(0);
    const p = PARTS[at];
    if (!p) return;
    this.fresh();
    vars.set('check', p.check);
    world.loadScene(p.scene);
    yield* wait(9);
  }

  /** In which language they speak; the words below the picture stay English. */
  static speech(): string {
    const so = String(vars.get('tunisian') ?? '');
    if (vars.get('speech') === 'en') return 'Voices:  English   (change)';
    return so ? `Voices:  Tunisian,  ${so} lines so far   (change)` : 'Voices:  Tunisian   (change)';
  }

  static speaks(): void {
    vars.set('speech', vars.get('speech') === 'en' ? 'tn' : 'en');
  }

  /** Nothing has been reached yet. */
  fresh(): void {
    for (const name of ['time', 'best', 'style', 'struck', 'found', 'tries', 'falls']) vars.set(name, 0);
    vars.set('health', 100);
    vars.set('sluices', 0);
    vars.set('check', '');
  }

  /** What stands on the page at the end. */
  static results(): { rows: readonly (readonly [string, string])[]; mark: string } {
    const n = (name: string): number => Number(vars.get(name) ?? 0);
    const seconds = Math.round(n('time'));
    const [m, s] = [Math.floor(seconds / 60), seconds % 60];
    const best = math.clamp(n('best'), 0, RANKS.length - 1);
    // All together: how well he fought, how often he was struck, how often he fell, and what he found.
    const all = best - Math.min(2, n('struck') / 40) - Math.min(2, n('falls') * 0.5) + (n('found') >= FINDS ? 0.5 : 0);
    const mark = RANKS[Math.round(math.clamp(all, 1, RANKS.length - 1))] ?? '';
    return {
      rows: [
        ['Time', `${m}:${String(s).padStart(2, '0')}`],
        ['Best mark', RANKS[best] || 'None'],
        ['Struck', `${n('struck')} times`],
        ['Fallen', `${n('falls')} times`],
        ['Found', `${n('found')} of ${FINDS}`],
      ],
      mark,
    };
  }

  /** The chapter is over: nobody goes on with it from the last place to save. */
  static over(): void {
    if (saves.exists) saves.forget();
  }
}

/** How many things there are to find that not everybody finds. */
const FINDS = 6;
