import { input } from 'retro32';

export type Button = 'light' | 'heavy' | 'jump' | 'dodge' | 'lock' | 'next' | 'use' | 'guard' | 'echo';

const BUTTONS: readonly Button[] = ['light', 'heavy', 'jump', 'dodge', 'lock', 'next', 'use', 'guard', 'echo'];
/** What the buttons are called in the list of keys that the player reads. */
const CALLED: Readonly<Partial<Record<Button, string>>> = {
  light: 'strike',
  heavy: 'heavyBlow',
  lock: 'lockOn',
  next: 'nextEnemy',
  use: 'interact',
  echo: 'echoStep',
};

/** Whether it was pressed in this step, and whether it is held. */
export const pressed = (b: Button): boolean => input.pressed(CALLED[b] ?? b);
export const held = (b: Button): boolean => input.down(CALLED[b] ?? b);
const LONG_AGO = 999;

/** Somebody else who plays: the test player says what it holds and where it goes. */
export interface Pilot {
  readonly holds: ReadonlySet<Button>;
  readonly moveX: number;
  readonly moveY: number;
  readonly lookX: number;
  readonly lookY: number;
}

/**
 * What the player wants. A press is kept for a fifth of a second: one that comes a moment too early, in the middle of a blow, is not lost but done as
 * soon as it can be done.
 */
export class Pad {
  moveX = 0;
  moveY = 0;
  /** How far to turn the view in this step, in degrees. */
  lookX = 0;
  lookY = 0;
  pilot: Pilot | undefined;
  private readonly age = new Map<Button, number>();
  private readonly holds = new Set<Button>();
  private readonly free = new Set<Button>();

  read(): void {
    const by = this.pilot;
    const [move, look] = [input.axis('move'), input.axis('look')];
    [this.moveX, this.moveY] = by ? [by.moveX, by.moveY] : [move.x, move.y];
    [this.lookX, this.lookY] = by ? [by.lookX, by.lookY] : [look.x * 12, look.y * 12];
    this.free.clear();
    for (const b of BUTTONS) {
      const was = this.holds.has(b);
      const is = by ? by.holds.has(b) : held(b);
      const fresh = by ? is && !was : pressed(b);
      this.age.set(b, fresh ? 0 : (this.age.get(b) ?? LONG_AGO) + 1);
      if (is) this.holds.add(b);
      else this.holds.delete(b);
      if (was && !is) this.free.add(b);
    }
  }

  /** Whether it was pressed just now or a moment ago. The press is used up by asking. */
  want(button: Button, steps = 12): boolean {
    if ((this.age.get(button) ?? LONG_AGO) > steps) return false;
    this.age.set(button, LONG_AGO);
    return true;
  }

  /** The same without using it up. */
  soon(button: Button, steps = 12): boolean {
    return (this.age.get(button) ?? LONG_AGO) <= steps;
  }

  down(button: Button): boolean {
    return this.holds.has(button);
  }

  let(button: Button): boolean {
    return this.free.has(button);
  }

  /** Forgets everything that was pressed: after a scene, for example. */
  forget(): void {
    this.age.clear();
  }
}
