import type { Body } from './body';
import type { Eye } from './eye';
import type { Foe } from './foe';
import type { Effects } from './fx';
import type { Ghost, Hero } from './hero';
import type { Hud } from './hud';
import type { Blow } from './moves';
import type { Pad } from './pad';
import type { Pieces } from './pieces';
import type { Style } from './style';

/** Something in the street that can be struck, and may help. */
export interface Thing {
  readonly x: number;
  readonly z: number;
  readonly radius: number;
  /** Whether a blow does anything to it now. */
  readonly ready: boolean;
  struck(blow: Blow, by: Body): void;
}

/** Who may strike now. Never everybody at once, and never two in the same moment. */
export interface Turns {
  ask(foe: Foe): boolean;
  give(foe: Foe): void;
}

/** Everything that somebody who fights has to know of the place and of the others. */
export interface Field {
  readonly hero: Hero;
  readonly ghost: Ghost;
  readonly foes: readonly Foe[];
  readonly things: readonly Thing[];
  readonly pad: Pad;
  readonly eye: Eye;
  readonly fx: Effects;
  readonly pieces: Pieces;
  readonly style: Style;
  readonly hud: Hud;
  readonly turns: Turns;
  locked: Foe | undefined;
  /** Whether somebody is there who wants to fight. */
  readonly fighting: boolean;
  /** What is left of the harm for whoever has died here more than once. */
  readonly mercy: number;
  /** What the hero has learnt. */
  readonly can: { readonly launch: boolean; readonly echo: boolean; readonly climb: boolean };
  /** Keeps a place inside the part where the fight is. */
  inside(x: number, z: number, radius: number, who?: Body): readonly [number, number];
  /** Where an Echo Step ends that would end at a place. It may go through what stops everybody who walks. */
  lands(x: number, z: number, radius: number): readonly [number, number];
  /** Somebody has struck him: for the count at the end. */
  wasStruck(): void;
  /** A well timed step: time stretches. */
  wellTimed(of: 'dodge' | 'guard', foe: Foe): void;
}
