import { audio, type Entity, math, rng } from 'retro32';
import type { Field } from './field';
import { floorAt } from './floor';
import { Foe, type Harm } from './foe';
import { bearing, long, smooth } from './kit';
import type { Blow } from './moves';
import { Way } from './way';

/** It runs straight through him. No bar stops glass: only a step to the side helps, and then it stands there and has to catch its breath. */
const DASH: Harm = {
  name: 'dash',
  clip: 'thrust',
  from: 0.1,
  hold: 0.3,
  warn: 0.62,
  quick: 1,
  hits: [[0.3, 0.76]],
  end: 0.8,
  rest: 1.25,
  reach: 0.95,
  arc: 1.4,
  high: 2,
  harm: 13,
  push: 5,
  throws: true,
  pale: false,
  step: 0,
  turn: 9,
};
const CUT: Harm = {
  name: 'cut',
  clip: 'l1',
  from: 0.05,
  hold: 0.2,
  warn: 0.42,
  quick: 1.3,
  hits: [[0.29, 0.43]],
  end: 0.75,
  rest: 0.55,
  reach: 1.7,
  arc: 1.2,
  high: 2,
  harm: 8,
  push: 3,
  throws: false,
  pale: true,
  step: 1.3,
  turn: 5,
};
const FAST = 17;
/** How fast its feet go in the run as it was made. */
const NATURAL = 4.84;
/** It has his shape, and so his movements. */
const AS: Readonly<Record<string, string>> = { idle: 'ready', shock: 'hurt', hit: 'hurt', flinch: 'hurt', thrown: 'fall' };
const PALE = 0x9fe6ff;
const RED = 0xff6a58;

/** A Glass Echo: what the water saw last, and that is Youssef. Quick and thin. It does not stand where the blow comes down. */
export class GlassEcho extends Foe {
  readonly letter = 'g';
  private side = 1;
  private next = 1;
  private slipped = 9;
  private readonly path = new Way();
  private wayX = 0;
  private wayZ = 0;
  private tint = 0;

  override get wide(): number {
    return this.harm === DASH ? 8 : super.wide;
  }

  constructor(entity: Entity, field: Field, life = 44) {
    super(entity, field, 'youssef', 1.0032, 0.34, 1.75, life);
    this.quietGlow = 1.1;
    this.away();
    this.doing = 'asleep';
  }

  wake(x: number, z: number): void {
    const { hero, fx } = this.field;
    [this.life, this.row, this.side] = [this.most, 0, rng.chance(0.5) ? 1 : -1];
    this.put(x, floorAt(x, z, hero), z, bearing(hero.x - x, hero.z - z));
    this.begin('rises');
    this.play('run', 0.4, 0);
    this.show(0);
    fx.glass(x, this.y + 1, z, 24);
    audio.play('hit-glass', { at: this.entity, volume: 0.6, pitch: 0.7 });
    this.next = rng.range(0.7, 1.6);
  }

  override play(clip: string, rate = 1, blend = 0.12, from = 0): void {
    super.play(AS[clip] ?? clip, rate, blend, from);
  }

  override go(clip: string, rate = 1, blend = 0.16): void {
    super.go(AS[clip] ?? clip, rate, blend);
  }

  /** How solid the glass is, and in which colour it stands there. */
  private show(much: number, ink = PALE): void {
    const c = ((ink << 8) | Math.round(math.clamp(much, 0, 1) * 0xa8)) >>> 0;
    if (c === this.tint) return;
    this.tint = c;
    const m = this.body?.mesh;
    if (m) m.tint = c;
  }

  protected override act(dt: number): void {
    this.slipped += dt;
    if (this.doing === 'rises') {
      this.show(this.since / 0.4);
      if (this.since > 0.45) this.begin('comes');
      return;
    }
    if (this.doing === 'strikes' && this.harm === DASH) {
      // All the way through, in the line in which it began.
      const speed = FAST * (1 - smooth((this.since - 0.32) / 0.16));
      [this.vx, this.vz] = [this.wayX * speed, this.wayZ * speed];
    }
    const before = this.doing;
    super.act(dt);
    const red = this.threat && this.harm === DASH;
    this.show(1, red ? RED : PALE);
    if (before === 'warns' && this.doing === 'strikes' && this.harm === DASH) {
      [this.wayX, this.wayZ, this.rooted] = [this.aheadX, this.aheadZ, false];
      this.rate = 1;
      audio.play('rush', { at: this.entity, volume: 0.6, pitch: 1.4 });
    }
  }

  protected think(dt: number): void {
    const { hero, turns } = this.field;
    const [x, z] = [hero.x - this.x, hero.z - this.z];
    const far = Math.max(0.1, long(x, z));
    const gap = far - this.radius - hero.radius;
    this.next -= dt;
    if (this.next <= 0 && gap < 7 && gap > 2.4 && turns.ask(this)) this.raise(DASH);
    else if (this.next <= 0 && gap < 1.6 && turns.ask(this)) this.raise(CUT);
    if (this.threat) {
      this.next = rng.range(1.2, 2.6);
      return;
    }
    // It runs around him, nearer and farther, and never stands still for long.
    const want = this.next < 0.4 ? 3.6 : 5.2;
    const on = math.clamp((gap - want) * 0.8, -1, 1);
    let [sx, sz] = [(-z / far) * this.side + (x / far) * on, (x / far) * this.side + (z / far) * on];
    const [wx, wz, bent] = this.path.toward(this.x, this.y, this.z, hero.x, hero.y, hero.z, dt);
    // Something stands between them: first round it.
    if (bent && gap > want) [sx, sz] = [wx, wz];
    this.goes(sx, sz, gap > 9 ? 7 : 4.6, dt, 'run', NATURAL, 9);
    if (this.since > 1.9) [this.since, this.side] = [0, rng.chance(0.65) ? -this.side : this.side];
  }

  /** A blow that it sees coming finds nothing; not twice in a row, and not when it catches its breath. */
  protected override slips(_b: Blow): boolean {
    const free = this.doing === 'comes' || (this.doing === 'warns' && this.since < 0.2);
    if (!free || this.slipped < 2.2 || !this.ground || !rng.chance(0.55)) return false;
    this.slipped = 0;
    const { fx, hero } = this.field;
    fx.glass(this.x, this.y + 1, this.z, 14);
    const [x, z] = [this.x - hero.x, this.z - hero.z];
    const far = Math.max(0.1, long(x, z));
    const [kx, kz] = [(-z / far) * this.side * 0.8 + (x / far) * 0.5, (x / far) * this.side * 0.8 + (z / far) * 0.5];
    [this.kx, this.kz] = [kx * 17, kz * 17];
    audio.play('dodge', { at: this.entity, volume: 0.6, pitch: 1.5 });
    this.begin('comes');
    this.next = Math.min(this.next, 0.5);
    return true;
  }

  protected bleeds(b: Blow, x: number, y: number, z: number): void {
    const { fx } = this.field;
    fx.glass(x, y, z, b.kind === 'light' ? 12 : 22);
    fx.hit(x, y, z, b.kind !== 'light', '#c4efff');
    fx.sprays(x, y, z, this.beyond, b, '#a8e2ff');
    audio.play('hit-glass', { at: this.entity, volume: 0.6, pitch: rng.range(0.9, 1.15) });
  }

  protected override ends(): void {
    super.ends();
    const { fx } = this.field;
    fx.shatters(this.x, this.y + 1, this.z);
    this.field.pieces.glass(this, this.kx * 0.5, this.kz * 0.5);
    audio.play('shatter', { at: this.entity, volume: 0.8, pitch: rng.range(0.92, 1.1) });
    this.show(0);
  }

  protected dies(): void {
    [this.vx, this.vz] = [0, 0];
    if (this.since > 0.1) this.away();
  }
}
