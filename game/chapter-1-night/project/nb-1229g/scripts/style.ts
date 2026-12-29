import { math } from 'retro32';

/** What the marks are called, and from how many points on. */
export const RANKS = ['', 'Drop', 'Ripple', 'Stream', 'Torrent', 'Flood', 'Tempest'] as const;
const FROM = [0, 40, 120, 220, 340, 480, 640, 760] as const;

/**
 * How well he fights, not how often he strikes. A blow that was not used a moment ago gives the most, the same one again hardly anything. A dodge at the
 * last moment, a blow turned aside, an echo, the street itself: all that gives more than any blow. Who is struck loses two marks.
 */
export class Style {
  points = 0;
  best = 0;
  /** For the end of the chapter: all that was won. */
  sum = 0;
  /** What was done last, newest first. */
  readonly said: string[] = [];
  private quiet = 0;
  private readonly recent: string[] = [];

  get rank(): number {
    let r = 0;
    while (r < RANKS.length - 1 && this.points >= (FROM[r + 1] ?? 0)) r += 1;
    return r;
  }

  /** How full the bar of this mark is. */
  get full(): number {
    const r = this.rank;
    const [a, b] = [FROM[r] ?? 0, FROM[r + 1] ?? 1];
    return math.clamp((this.points - a) / (b - a), 0, 1);
  }

  add(name: string, worth: number): void {
    const again = this.recent.indexOf(name);
    const much = again < 0 ? 1.4 : again < 2 ? 0.3 : again < 4 ? 0.7 : 1;
    this.recent.unshift(name);
    if (this.recent.length > 7) this.recent.pop();
    this.points = Math.min(760, this.points + worth * much);
    this.sum += worth * much;
    this.quiet = 0;
    this.best = Math.max(this.best, this.rank);
    if (this.said[0] !== name) {
      this.said.unshift(name);
      if (this.said.length > 3) this.said.pop();
    }
  }

  struck(): void {
    this.points = Math.max(0, FROM[Math.max(0, this.rank - 2)] ?? 0);
    this.said.length = 0;
  }

  update(dt: number): void {
    this.quiet += dt;
    if (this.quiet > 1.6) this.points = Math.max(0, this.points - dt * (16 + this.rank * 9));
    if (this.quiet > 3.5) this.said.length = 0;
  }
}
