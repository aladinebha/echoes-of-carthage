import { input } from 'retro32';

/** What has to be pressed for each thing: with a keyboard and a mouse, with a gamepad, and on a screen that is touched. */
const KEYS = {
  walk: ['W A S D  or the arrows', 'the left stick', 'a thumb on the left half'],
  look: ['the mouse', 'the right stick', 'a thumb on the right half'],
  strike: ['left mouse button  or  J', 'X', 'the button Strike'],
  heavy: ['right mouse button  or  K', 'Y', 'the button Heavy blow'],
  jump: ['Space', 'A', 'the button Jump'],
  dodge: ['Shift', 'B', 'the button Dodge'],
  guard: ['F', 'LB', 'the button Guard'],
  echo: ['R', 'RT', 'the button Echo step'],
  lock: ['Q', 'RB', 'the button Lock on'],
  another: ['   The wheel picks another', '   Press the right stick for another', ''],
  use: ['E', 'LT', 'the button Interact'],
  book: ['N', 'View,  left of the middle', 'the button Interact,  where nothing else is to be done'],
  /** The same as `use`, short: in front of what can be done here. */
  do: ['E', 'LT', 'Interact'],
} as const;
const PLACE = { keyboard: 0, gamepad: 1, touch: 2 } as const;

/** Puts the names of the keys into a line, for what the player holds in the hands now: `{jump}` is Space, A or a button on the screen. */
export const named = (line: string): string => line.replace(/\{(\w+)\}/g, (all, what: string) => KEYS[what as keyof typeof KEYS]?.[PLACE[input.device]] ?? all);
