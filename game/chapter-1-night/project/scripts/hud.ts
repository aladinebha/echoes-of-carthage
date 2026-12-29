import { type Entity, math, world } from 'retro32';
import type { Field } from './field';
import { named } from './keys';
import { smooth, soft } from './kit';
import { RANKS } from './style';

const INK = 0xf2efe8;
/** The colours of the marks, from the first drop to the storm. */
const RANK_INK = [0, 0x9fb8c4, 0x8fd4e4, 0x7fe8d8, 0xffe08a, 0xffa860, 0xff5a4a] as const;

function shade(color: number, much: number): number {
  return ((color << 8) | Math.round(math.clamp(much, 0, 1) * 255)) >>> 0;
}

/** Everything that lies over the picture: what he has left, whom he fights, what somebody says, what can be done here. */
export class Hud {
  private readonly parts = new Map<string, Entity | undefined>();
  /** How wide each bar is when it is full. */
  private readonly wide = new Map<string, number>();
  private hurt = 0;
  private loss = 1;
  private bossLoss = 1;
  private styleIn = 0;
  private rank = 0;
  private left = 0;
  private right = 0;
  private wordsLeft = 0;
  private hintLeft = 0;
  private taskLeft = 0;
  /** The name of a boss, and how much it still has: shown as long as there is a name. */
  boss = '';
  bossLife = 1;
  bossDaze = 0;
  /** What can be done here now. */
  prompt = '';
  /** Something lies over all of it, like the notebook: words that were being said wait until it is gone. */
  covered = false;
  /** All of it can be put away, for a scene. */
  shown = true;
  private seen = 1;

  constructor(private readonly field: Field) {}

  private part(name: string): Entity | undefined {
    if (!this.parts.has(name)) this.parts.set(name, world.find(name));
    return this.parts.get(name);
  }

  private text(name: string, text: string, color: number, much: number): void {
    const t = this.part(name)?.text2D;
    if (!t) return;
    const on = much > 0.02 && text !== '';
    if (t.visible !== on) t.visible = on;
    if (!on) return;
    if (t.text !== text) t.text = text;
    t.tint = shade(color, much);
    t.shadow = shade(0x05060c, much * 0.85);
  }

  private bar(name: string, full: number, color: number, much: number): void {
    const [s, t] = [this.part(name)?.sprite, this.part(name)?.transform2D];
    if (!s || !t) return;
    let whole = this.wide.get(name);
    if (whole === undefined) {
      whole = t.scaleX;
      this.wide.set(name, whole);
    }
    s.visible = much > 0.02;
    t.scaleX = Math.max(0.0005, full) * whole;
    s.tint = shade(color, much);
  }

  private picture(name: string, color: number, much: number): void {
    const s = this.part(name)?.sprite;
    if (!s) return;
    s.visible = much > 0.02;
    s.tint = shade(color, much);
  }

  /** Somebody says something while the game goes on. */
  say(who: string, words: string, color: number, seconds: number): void {
    this.wordsLeft = seconds;
    this.speaker = who;
    this.words = words;
    this.speakerInk = color;
  }

  private speaker = '';
  private words = '';
  private speakerInk = INK;

  get talking(): boolean {
    return this.wordsLeft > 0;
  }

  /** How something is done, for a moment or until it is done. */
  hint(text: string, seconds: number): void {
    [this.hintText, this.hintLeft] = [text, seconds];
  }

  private hintText = '';

  task(text: string, seconds = 6): void {
    [this.taskText, this.taskLeft] = [text, seconds];
  }

  private taskText = '';
  /** There is a place to go to: then what is to be done can be read all the time, and a mark says where and how far. */
  goal: { readonly x: number; readonly y: number; readonly far: number; readonly out: boolean } | undefined;
  private goalIn = 0;

  private mark(dt: number, all: number): void {
    const g = this.goal;
    this.goalIn = g ? Math.min(1, this.goalIn + dt * 2.5) : 0;
    const much = this.goalIn * all;
    const [p, w] = [this.part('Goal mark')?.transform2D, this.part('Goal far')?.transform2D];
    if (g && p) [p.x, p.y] = [g.x, g.y - 8];
    if (g && w) [w.x, w.y] = [g.x, g.y + 20];
    this.picture('Goal mark', 0xffd89a, much * (g?.out ? 1 : 0.85));
    this.text('Goal far', g ? `${Math.round(g.far)} m` : '', 0xffe6bc, much * 0.95);
  }

  /** Somebody who cannot be seen raises itself, on this side. */
  beside(side: number, pale: boolean): void {
    if (side < 0) this.left = pale ? 0.8 : -0.8;
    else if (side > 0) this.right = pale ? 0.8 : -0.8;
  }

  pain(harm: number): void {
    this.hurt = Math.min(1, this.hurt + 0.35 + harm / 40);
  }

  update(dt: number): void {
    const { hero, style, can } = this.field;
    this.seen += ((this.shown ? 1 : 0) - this.seen) * soft(7, dt);
    const all = this.seen;
    const life = hero.life / hero.most;
    this.loss = life > this.loss ? life : this.loss + (life - this.loss) * soft(this.hurt > 0.3 ? 0.5 : 4, dt);
    this.hurt = Math.max(0, this.hurt - dt * 1.5);
    this.picture('Life frame', INK, all);
    this.bar('Life loss', this.loss, 0xd8604a, all);
    this.bar('Life', life, life < 0.3 ? 0xff7a5a : 0xe9f6f2, all);
    for (const i of [0, 1]) {
      const full = math.clamp(hero.charges - i, 0, 1);
      this.picture(`Echo ${i + 1}`, full >= 1 ? 0x8feaff : 0x4a6a78, can.echo ? all * (full >= 1 ? 1 : 0.35 + full * 0.4) : 0);
    }
    this.picture('Pain', 0xff3020, Math.max(this.hurt * 0.5, life < 0.3 ? 0.2 : 0) * all);

    const rank = style.rank;
    if (rank !== this.rank) [this.rank, this.styleIn] = [rank, 1];
    this.styleIn = Math.max(0, this.styleIn - dt * 2.6);
    const ink = RANK_INK[rank] ?? INK;
    const st = this.part('Style')?.transform2D;
    const big = 0.62 + smooth(this.styleIn) * 0.3;
    if (st) [st.scaleX, st.scaleY] = [big, big];
    this.text('Style', RANKS[rank] ?? '', ink, rank > 0 ? all : 0);
    this.bar('Style bar', style.full, ink, rank > 0 ? all * 0.9 : 0);
    this.picture('Style back', 0x0a0c14, rank > 0 ? all * 0.55 : 0);
    this.text('Style said', style.said.join('\n'), INK, all * 0.8);

    this.bossLoss = this.bossLife > this.bossLoss ? this.bossLife : this.bossLoss + (this.bossLife - this.bossLoss) * soft(1.6, dt);
    const b = this.boss ? all : 0;
    this.text('Boss name', this.boss, INK, b);
    this.picture('Boss frame', INK, b);
    this.bar('Boss loss', this.bossLoss, 0xe8c8a0, b);
    this.bar('Boss life', this.bossLife, 0xc8302a, b);
    this.bar('Boss daze', this.bossDaze, 0xffd890, b * 0.9);

    if (!this.covered) this.wordsLeft -= dt;
    const w = this.covered ? 0 : math.clamp(this.wordsLeft * 4, 0, 1);
    this.text('Speaker', this.speaker, this.speakerInk, w);
    this.text('Words', this.words, INK, w);
    this.picture('Words back', 0x05060c, w * 0.5);

    this.hintLeft -= dt;
    const h = math.clamp(this.hintLeft * 3, 0, 1) * all;
    this.text('Hint', named(this.hintText), INK, h);
    this.picture('Hint back', 0x05060c, h * 0.55);
    this.taskLeft -= dt;
    this.text('Task', this.taskText, 0xf0d8a8, Math.max(math.clamp(this.taskLeft * 2, 0, 1), this.goal ? 0.8 : 0) * all);
    this.mark(dt, all);
    this.text('Prompt', named(this.prompt), INK, this.prompt ? all : 0);
    this.picture('Prompt back', 0x05060c, this.prompt ? all * 0.6 : 0);

    for (const [name, v] of [
      ['Aim left', this.left],
      ['Aim right', this.right],
    ] as const)
      this.picture(name, v < 0 ? 0xff4a38 : 0xe8f4ff, Math.min(1, Math.abs(v) * 1.6) * all);
    this.left = less(this.left, dt);
    this.right = less(this.right, dt);
  }
}

function less(v: number, dt: number): number {
  return Math.sign(v) * Math.max(0, Math.abs(v) - dt * 1.2);
}
