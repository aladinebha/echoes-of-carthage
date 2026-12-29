/** What a blow does to whom it meets. */
export interface Blow {
  /** What the style mark calls it. */
  readonly name: string;
  readonly harm: number;
  /** How much it takes out of the balance of somebody big. */
  readonly daze: number;
  /** How hard it pushes, in metres a second, and how high it throws. */
  readonly push: number;
  readonly lift: number;
  /** Steps for which both stand still when it lands. */
  readonly stop: number;
  /** light: they flinch. heavy: they are thrown back. launch: they go up. slam: they go down. */
  readonly kind: 'light' | 'heavy' | 'launch' | 'slam';
  readonly sound: string;
}

/**
 * A blow of the hero. All moments are seconds of its movement, as it was made; `quick` and `after` say how fast it plays before the blow lands and
 * after it. So the hand is quick and the body still has its weight.
 */
export interface Move extends Blow {
  readonly clip: string;
  readonly from: number;
  readonly quick: number;
  readonly after: number;
  /** From when to when the bar strikes. */
  readonly hits: readonly (readonly [number, number])[];
  /** From when on the next blow begins, and from when on the feet are free. */
  readonly chain: number;
  readonly free: number;
  readonly end: number;
  /** How far it reaches from the middle of the body, how far to both sides (in radians), and how high above the ground. */
  readonly reach: number;
  readonly arc: number;
  readonly high: number;
  /** How far he goes towards somebody for it. */
  readonly step: number;
  /**
   * The arc of light that a heavy blow leaves: how it is turned against him (yaw, pitch and roll) and how high its middle is. Measured on the way that the
   * bar takes in this movement. A light blow has only the trail of the bar.
   */
  readonly light?: readonly [number, number, number, number];
}

const LIGHT = { kind: 'light', harm: 10, daze: 6, push: 2.2, lift: 0, stop: 4, sound: 'hit-light' } as const;
const HEAVY = { kind: 'heavy', harm: 24, daze: 18, push: 7, lift: 3.2, stop: 7, sound: 'hit-heavy' } as const;

export const MOVES = {
  one: {
    ...LIGHT,
    name: 'Strike',
    clip: 'l1',
    from: 0.15,
    quick: 1.7,
    after: 1.25,
    hits: [[0.29, 0.43]],
    chain: 0.5,
    free: 0.62,
    end: 0.8,
    reach: 1.95,
    arc: 1.5,
    high: 2.2,
    step: 1.6,
  },
  two: {
    ...LIGHT,
    name: 'Backhand',
    harm: 11,
    clip: 'l2',
    from: 0.1,
    quick: 1.9,
    after: 1.25,
    hits: [[0.34, 0.5]],
    chain: 0.56,
    free: 0.66,
    end: 0.8,
    reach: 1.95,
    arc: 1.5,
    high: 2.2,
    step: 1.5,
  },
  three: {
    ...LIGHT,
    name: 'Rising end',
    harm: 18,
    daze: 14,
    push: 6.5,
    lift: 2.4,
    stop: 7,
    kind: 'heavy',
    sound: 'hit-heavy',
    clip: 'l3',
    from: 0.08,
    quick: 1.45,
    after: 1.2,
    hits: [[0.28, 0.4]],
    chain: 0.62,
    free: 0.68,
    end: 1.0,
    reach: 2.05,
    arc: 1.4,
    high: 2.6,
    step: 1.5,
    light: [0.13, 0.18, 0.45, 1.5],
  },
  launch: {
    ...HEAVY,
    name: 'Upwards',
    harm: 16,
    daze: 16,
    push: 0.6,
    lift: 9.2,
    kind: 'launch',
    clip: 'launch',
    from: 0.06,
    quick: 1.35,
    after: 1.35,
    hits: [[0.23, 0.36]],
    chain: 0.46,
    free: 0.6,
    end: 0.72,
    reach: 2,
    arc: 1.1,
    high: 3,
    step: 1.6,
    light: [0.31, -0.19, 0.93, 1.6],
  },
  sweep: {
    ...HEAVY,
    name: 'Wide sweep',
    harm: 17,
    daze: 14,
    push: 5.5,
    lift: 2.2,
    clip: 'sweep',
    from: 0.58,
    quick: 1.35,
    after: 1.3,
    hits: [[0.75, 0.93]],
    chain: 1.02,
    free: 1.12,
    end: 1.4,
    reach: 2.3,
    arc: 2.5,
    high: 2,
    step: 0.9,
    light: [0.36, 0.13, 0.02, 1.3],
  },
  chop: {
    ...HEAVY,
    name: 'From above',
    harm: 30,
    daze: 26,
    push: 3.5,
    lift: 0,
    stop: 9,
    kind: 'slam',
    clip: 'chop',
    from: 0.3,
    quick: 1.25,
    after: 1.6,
    hits: [[0.72, 0.84]],
    chain: 0.98,
    free: 1.2,
    end: 1.7,
    reach: 2.05,
    arc: 0.9,
    high: 2.6,
    step: 1.5,
    light: [0.1, 0.53, -1.84, 0.9],
  },
  leap: {
    ...HEAVY,
    name: 'Second blow',
    harm: 26,
    daze: 20,
    clip: 'leap',
    from: 0.12,
    quick: 1.4,
    after: 1.4,
    hits: [[0.53, 0.7]],
    chain: 0.82,
    free: 0.92,
    end: 1.3,
    reach: 2.2,
    arc: 1.4,
    high: 2.4,
    step: 1.8,
    light: [0.78, -0.34, -0.58, 1.5],
  },
  thrust: {
    ...HEAVY,
    name: 'Thrust',
    harm: 20,
    daze: 18,
    push: 8.5,
    lift: 2,
    clip: 'thrust',
    from: 0.28,
    quick: 1.3,
    after: 1.2,
    hits: [[0.44, 0.62]],
    chain: 0.7,
    free: 0.74,
    end: 0.84,
    reach: 2.2,
    arc: 0.7,
    high: 2.2,
    step: 5.2,
  },
  counter: {
    ...HEAVY,
    name: 'Answer',
    harm: 34,
    daze: 40,
    stop: 10,
    clip: 'counter',
    from: 0.18,
    quick: 1.6,
    after: 1.2,
    hits: [[0.34, 0.52]],
    chain: 0.64,
    free: 0.72,
    end: 1.05,
    reach: 2.4,
    arc: 2.2,
    high: 2.4,
    step: 2.2,
    light: [-0.61, -0.45, 3.02, 0.9],
  },
  finish: {
    ...HEAVY,
    name: 'The end of it',
    harm: 60,
    daze: 40,
    push: 2,
    lift: 0,
    stop: 12,
    kind: 'slam',
    clip: 'finish',
    from: 0.5,
    quick: 1.15,
    after: 1.5,
    hits: [[0.79, 0.92]],
    chain: 1.35,
    free: 1.5,
    end: 2,
    reach: 2.3,
    arc: 1.3,
    high: 2.2,
    step: 2.6,
    light: [0.92, -0.16, -0.63, 1.6],
  },
  'air one': {
    ...LIGHT,
    name: 'In the air',
    clip: 'air1',
    from: 0.27,
    quick: 1.55,
    after: 1.3,
    hits: [[0.45, 0.6]],
    chain: 0.64,
    free: 0.68,
    end: 0.7,
    reach: 2.1,
    arc: 1.5,
    high: 2.4,
    step: 1.8,
    light: [0.92, -0.16, -0.63, 1.6],
  },
  'air two': {
    ...LIGHT,
    name: 'In the air again',
    harm: 12,
    clip: 'air2',
    from: 0.3,
    quick: 1.5,
    after: 1.3,
    hits: [[0.5, 0.63]],
    chain: 0.68,
    free: 0.72,
    end: 0.86,
    reach: 2.1,
    arc: 1.5,
    high: 2.4,
    step: 1.8,
    light: [0.92, -0.16, -0.63, 1.6],
  },
  plunge: {
    ...HEAVY,
    name: 'Out of the air',
    harm: 30,
    daze: 26,
    push: 6,
    lift: 3,
    stop: 8,
    clip: 'plunge',
    from: 0.12,
    quick: 1.2,
    after: 1.6,
    hits: [[0.34, 0.5]],
    chain: 0.85,
    free: 0.92,
    end: 1.08,
    reach: 2.6,
    arc: 3.2,
    high: 2,
    step: 0,
    light: [0.48, -0.39, -0.33, 1.6],
  },
} as const satisfies Readonly<Record<string, Move>>;

export type MoveName = keyof typeof MOVES;
