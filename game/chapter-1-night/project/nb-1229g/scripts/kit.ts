import { math } from 'retro32';

/** Half a turn. (Shared code cannot ask the engine for it while it loads.) */
export const PI = 3.141592653589793;

/** An angle as the shortest turn, from minus a half to a half. */
export function wrap(angle: number): number {
  return math.atan2(math.sin(angle), math.cos(angle));
}

/** From one value to another, by `most` at the most. */
export function toward(from: number, to: number, most: number): number {
  return from + math.clamp(to - from, -most, most);
}

/** The same for angles, the short way round. */
export function turned(from: number, to: number, most: number): number {
  return from + math.clamp(wrap(to - from), -most, most);
}

/** How much of the way something soft goes in a step: the same for every length of a step. */
export function soft(speed: number, dt: number): number {
  const x = speed * dt;
  return 1 - 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
}

/** Which way somebody has to look to see a place that is so far to the side and to the back. */
export function bearing(x: number, z: number): number {
  return math.atan2(-x, -z);
}

export function long(x: number, z: number): number {
  return math.sqrt(x * x + z * z);
}

/** Slow at both ends. */
export function smooth(t: number): number {
  const x = math.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/**
 * A story in steps: a function that does something and says `yield` when it wants to go on in the next step. `yield* wait(1)` waits a second,
 * `yield* until(() => …)` until something is so.
 */
export type Tale = Generator<undefined, void, undefined>;

export function* wait(seconds: number): Tale {
  for (let left = seconds; left > 0; left -= 1 / 60) yield;
}

export function* until(what: () => boolean): Tale {
  while (!what()) yield;
}

/** Until something is so, but no longer than that many seconds. */
export function* before(seconds: number, what: () => boolean): Tale {
  for (let left = seconds; left > 0 && !what(); left -= 1 / 60) yield;
}
