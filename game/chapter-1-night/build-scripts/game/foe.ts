import { audio, type Entity, math, rng } from 'retro32';
import { Body } from './body';
import type { Field } from './field';
import { bearing, long, soft, turned } from './kit';
import type { Blow } from './moves';

/** A blow of somebody who fights against him. The moments are seconds of its movement. */
export interface Harm {
  readonly name: string;
  readonly clip: string;
  readonly from: number;
  /** Up to where it raises itself, and how many seconds that takes: the warning. */
  readonly hold: number;
  readonly warn: number;
  /** How fast it plays from there on, when it strikes, and when it is over. */
  readonly quick: number;
  readonly hits: readonly (readonly [number, number])[];
  readonly end: number;
  /** Seconds in which it does nothing afterwards: the moment for an answer. */
  readonly rest: number;
  readonly reach: number;
  readonly arc: number;
  readonly high: number;
  readonly harm: number;
  readonly push: number;
  /** Whether it throws him down. */
  readonly throws: boolean;
  /** Pale ones can be turned aside with the bar, red ones only be dodged. */
  readonly pale: boolean;
  /** How far it comes while it strikes. */
  readonly step: number;
  /** How quickly it goes on turning to him while it raises itself. */
  readonly turn: number;
  /** Seconds until it is raised. It then holds still until the warning is over: a blow that waits. */
  readonly up?: number;
}

export type FoeDoing =
  | 'asleep'
  | 'rises'
  | 'comes'
  | 'warns'
  | 'strikes'
  | 'rests'
  | 'flinches'
  | 'flies'
  | 'lies'
  | 'gets up'
  | 'dazed'
  | 'dies'
  | 'gone'
  | 'held'
  | 'runs'
  | 'sinks'
  | 'hangs'
  | 'open';
export type Struck = 'hit' | 'missed' | 'turned';

/** What all have in common who fight against him: they warn, strike, rest, flinch, fly, fall, and end. */
export abstract class Foe extends Body {
  doing: FoeDoing = 'asleep';
  since = 0;
  life: number;
  harm: Harm | undefined;
  /** Blows that it took without a pause. */
  protected row = 0;
  protected calm = 0;
  protected readonly body: Entity | undefined;
  private readonly met = new Set<number>();
  /** Which of its hits it strikes with now. */
  private flown = 0;
  protected glow = 0;
  protected quietGlow = 0;
  private shown = -1;
  protected glinted = false;
  protected stunned = 0;

  constructor(
    entity: Entity,
    protected readonly field: Field,
    figure: string,
    size: number,
    radius: number,
    tall: number,
    readonly most: number,
  ) {
    super(entity, figure, size, radius, tall);
    this.life = most;
    this.body = entity.find('Body');
    this.gravity = 22;
  }

  /** Nobody sees it before it wakes. */
  protected readonly waits: boolean = true;

  /** The letter by which a fight calls it. */
  abstract readonly letter: string;

  /** Whether it can be struck and looked at. */
  get solid(): boolean {
    return this.doing !== 'asleep' && this.doing !== 'gone' && this.doing !== 'dies' && this.doing !== 'rises' && this.doing !== 'held';
  }

  get over(): boolean {
    return this.doing === 'gone';
  }

  get lies(): boolean {
    return this.doing === 'lies';
  }

  /** It raises itself or strikes. */
  get threat(): boolean {
    return this.doing === 'warns' || this.doing === 'strikes';
  }

  /** Seconds until its blow lands: large when none is coming. For whoever plays by themselves. */
  get soon(): number {
    const h = this.harm;
    if (!h || !this.threat) return 9;
    if (this.doing === 'warns') return h.warn - this.since + ((h.hits[0]?.[0] ?? h.hold) - h.hold) / h.quick;
    const next = h.hits.find(([, b]) => b > this.at);
    return next ? Math.max(0, (next[0] - this.at) / h.quick) : 9;
  }

  /** How far away its blow can still be felt. */
  get wide(): number {
    return (this.harm?.reach ?? 1) + (this.harm?.step ?? 0) + 1.2;
  }

  get pale(): boolean {
    return this.harm?.pale ?? true;
  }

  protected begin(doing: FoeDoing): void {
    if (this.threat && doing !== 'strikes') this.field.turns.give(this);
    [this.doing, this.since] = [doing, 0];
  }

  /** Comes into the fight at a place. */
  abstract wake(x: number, z: number): void;
  /** What it does when nothing holds it back. */
  protected abstract think(dt: number): void;
  /** What is seen when a blow lands. */
  protected abstract bleeds(b: Blow, x: number, y: number, z: number): void;

  update(dt: number): void {
    const away = this.doing === 'asleep' || this.doing === 'gone';
    // Whoever waits far below the street is still in the picture, behind the ground: that would cost as much as if it stood here.
    const m = this.waits ? this.body?.mesh : undefined;
    if (m && m.visible === away) m.visible = !away;
    if (away) return;
    this.read();
    this.since += dt;
    this.calm += dt;
    if (this.calm > 1.4) this.row = 0;
    if (this.still > 0) {
      this.move(dt);
      return;
    }
    this.act(dt);
    if (this.over) return;
    this.shine(dt);
    this.move(dt);
  }

  protected act(dt: number): void {
    switch (this.doing) {
      case 'warns':
        this.warns(dt);
        break;
      case 'strikes':
        this.strikes();
        break;
      case 'rests':
        this.stop(dt);
        if (this.since > (this.harm?.rest ?? 0.6)) this.begin('comes');
        break;
      case 'flinches':
        this.stop(dt);
        if (this.since > this.sore) this.begin('comes');
        break;
      case 'flies':
        this.flies(dt);
        break;
      case 'lies':
        this.stop(dt);
        if (this.since > 0.95) {
          this.begin('gets up');
          this.play('up', 2.3, 0.15, 0.3);
        }
        break;
      case 'gets up':
        this.stop(dt);
        if (this.at > 2.5) this.begin('comes');
        break;
      case 'dies':
        this.dies(dt);
        break;
      case 'dazed':
        this.stop(dt);
        if (this.since > this.stunned) this.begin('comes');
        break;
      case 'comes':
        this.think(dt);
        break;
      default:
        this.stop(dt);
    }
  }

  protected stop(dt: number): void {
    const less = 1 - soft(12, dt);
    this.vx *= less;
    this.vz *= less;
  }

  /** Walks that way and looks at him. */
  protected goes(x: number, z: number, speed: number, dt: number, clip: string, natural: number, turn = 6): void {
    const far = long(x, z);
    const [gx, gz] = far > 0.01 ? [(x / far) * speed, (z / far) * speed] : [0, 0];
    const by = soft(8, dt);
    this.vx += (gx - this.vx) * by;
    this.vz += (gz - this.vz) * by;
    this.looks(dt, turn);
    const now = long(this.vx, this.vz);
    if (now < 0.12) this.go('idle', 1, 0.25);
    else this.go(clip, math.clamp(now / natural, 0.4, 3.4), 0.25);
  }

  protected looks(dt: number, turn: number): void {
    const [x, z] = this.target();
    this.yaw = turned(this.yaw, bearing(x - this.x, z - this.z), dt * turn);
  }

  /** Where it thinks he is: the echo that he left can take a blow for him. */
  protected target(): readonly [number, number] {
    const { hero, ghost } = this.field;
    if (this.doing === 'warns' && ghost.there && this.fooled) return ghost.place;
    return [hero.x, hero.z];
  }

  private fooled = false;

  // ---- its blows ----

  protected raise(h: Harm): void {
    this.harm = h;
    this.met.clear();
    [this.glinted, this.fooled] = [false, false];
    this.begin('warns');
    this.play(h.clip, (h.hold - h.from) / Math.min(h.up ?? h.warn, h.warn), 0.18, h.from);
  }

  protected warns(dt: number): void {
    const h = this.harm;
    if (!h) return;
    this.stop(dt);
    if (this.at >= h.hold) this.rate = 0;
    const { ghost, fx } = this.field;
    if (ghost.there && !this.fooled) this.fooled = true;
    const left = h.warn - this.since;
    if (left > 0.12) this.looks(dt, h.turn);
    this.glow = Math.max(this.quietGlow, 0.95 * math.clamp(1 - left / 0.45, 0, 1));
    if (left < 0.36 && !this.glinted) {
      this.glinted = true;
      const at = this.hand();
      fx.warns(at[0], at[1], at[2], h.pale);
      audio.play(h.pale ? 'warn' : 'warn-red', { at: this.entity, volume: this.field.eye.side(this.x, this.z) === 0 ? 0.5 : 0.95, far: 40 });
      if (this.field.eye.side(this.x, this.z) !== 0) this.field.hud.beside(this.field.eye.side(this.x, this.z), h.pale);
    }
    if (left <= 0) {
      this.begin('strikes');
      this.rate = h.quick;
      if (h.step === 0) this.rooted = true;
      audio.play('swing', { at: this.entity, volume: 0.6, pitch: 0.7 });
    }
  }

  /** Which way a blow of his goes on when it has met this one. */
  protected get beyond(): number {
    const { hero } = this.field;
    return bearing(this.x - hero.x, this.z - hero.z);
  }

  /** Where the blow comes from, for the glint. */
  protected hand(): readonly [number, number, number] {
    return [this.x + this.aheadX * 0.45, this.y + this.tall * 0.9, this.z + this.aheadZ * 0.45];
  }

  private swept = -1;

  protected strikes(): void {
    const h = this.harm;
    if (!h) return;
    const first = h.hits[0]?.[0] ?? 0;
    if (h.step > 0) {
      const time = Math.max(0.05, (first - h.hold) / h.quick);
      const speed = this.at < first + 0.05 ? h.step / time : 0;
      [this.vx, this.vz] = [this.aheadX * speed, this.aheadZ * speed];
      if (this.gap(this.field.hero) < 0.25) [this.vx, this.vz] = [this.vx * 0.2, this.vz * 0.2];
    }
    const now = h.hits.findIndex(([a, b]) => this.at >= a && this.at <= b);
    if (now >= 0 && now !== this.swept) this.field.pieces.blow(this, h.throws ? 'heavy' : 'light');
    this.swept = now;
    h.hits.forEach(([a, b], i) => {
      if (this.at >= a && this.at <= b && !this.met.has(i) && this.reaches(h)) {
        const was = this.field.hero.take(h, this);
        if (was === 'missed') return;
        this.met.add(i);
        this.still = was === 'turned' ? 6 : 4;
      }
    });
    if (this.at >= h.end) {
      this.glow = this.quietGlow;
      this.begin('rests');
    }
  }

  protected reaches(h: Harm): boolean {
    const { hero } = this.field;
    if (hero.y > this.y + h.high || hero.y + hero.tall < this.y) return false;
    const far = long(hero.x - this.x, hero.z - this.z) - hero.radius;
    return far <= h.reach && (far < 0.3 || Math.abs(this.off(hero.x, hero.z)) <= h.arc);
  }

  // ---- struck ----

  /** How long it holds itself after a small blow. */
  protected sore = 0.4;

  /** Whether it is not there any more when the blow comes. */
  protected slips(_b: Blow): boolean {
    return false;
  }

  /** Turned aside: the hero stood against its blow. */
  turnedAside(): void {
    this.stun(1.1, 'hit');
  }

  /** Cannot do anything for a while. */
  stun(seconds: number, clip = 'shock'): void {
    if (!this.solid) return;
    this.glow = this.quietGlow;
    if (this.doing !== 'dazed' || clip !== this.clip) this.play(clip, 1.1, 0.08);
    this.begin('dazed');
    this.stunned = seconds;
  }

  take(b: Blow, _by: Body, fromX = _by.x, fromZ = _by.z): Struck {
    if (!this.solid) return 'missed';
    if (this.slips(b)) return 'missed';
    const { style } = this.field;
    const [x, z] = [this.x - fromX, this.z - fromZ];
    const far = Math.max(0.1, long(x, z));
    if (this.doing === 'warns') style.add('Not today', 16);
    this.life -= b.harm;
    this.row += 1;
    this.calm = 0;
    this.still = b.stop + 1;
    this.glow = b.kind === 'light' ? 0.9 : 1.3;
    const high = !this.ground || this.doing === 'flies';
    this.bleeds(b, this.x - (x / far) * this.radius * 0.7, this.y + this.tall * (high ? 0.45 : 0.62), this.z - (z / far) * this.radius * 0.7);
    audio.play(b.sound, { at: this.entity, volume: 0.85, pitch: rng.range(0.92, 1.08) });
    this.reels(b, x / far, z / far, high);
    return 'hit';
  }

  /** How a blow moves it. */
  protected reels(b: Blow, x: number, z: number, high: boolean): void {
    [this.vx, this.vz] = [0, 0];
    const dead = this.life <= 0;
    if (!dead && b.kind !== 'slam') this.yaw = bearing(-x, -z);
    if (high) {
      this.begin('flies');
      this.flown += 1;
      if (b.kind === 'slam') {
        [this.vy, this.kx, this.kz] = [-20, x, z];
        this.play('down', 1.6, 0.05, 0.3);
      } else {
        // As long as he strikes, it does not fall; but not for ever.
        this.vy = b.kind === 'launch' ? b.lift * 0.6 : Math.max(0.4, 3.2 - this.flown * 0.32);
        [this.kx, this.kz] = [x * b.push * 0.35, z * b.push * 0.35];
        this.play('thrown', 1.4, 0.05, 0.25);
      }
      return;
    }
    if (this.doing === 'lies' && b.kind === 'light') {
      this.since = Math.max(0, this.since - 0.25);
      return;
    }
    [this.kx, this.kz] = [x * b.push, z * b.push];
    if (b.kind === 'launch' || (b.kind === 'heavy' && b.lift > 0)) {
      this.flown = 0;
      this.leap(b.lift);
      this.begin('flies');
      this.play('thrown', b.kind === 'launch' ? 0.9 : 1.4, 0.05, 0.1);
    } else if (b.kind === 'slam' || dead) {
      this.falls(b.kind === 'slam' ? 2 : 1.4);
    } else {
      this.begin('flinches');
      this.sore = b.kind === 'light' ? 0.42 : 0.7;
      this.play(this.row % 2 === 0 ? 'flinch' : 'hit', b.kind === 'light' ? 2.1 : 1.5, 0.04, 0.12);
    }
  }

  private falls(rate: number): void {
    if (this.life <= 0) {
      this.ends();
      return;
    }
    this.begin('lies');
    this.play('down', rate, 0.06, 0.45);
  }

  private flies(dt: number): void {
    this.stop(dt);
    this.gravity = this.vy > -2 ? 15 : 22;
    if (!this.ground || this.since < 0.08) return;
    this.field.fx.dust(this.x, this.y, this.z, 8);
    audio.play('thud', { at: this.entity, volume: 0.6, pitch: 0.8 });
    this.flown = 0;
    this.gravity = 22;
    if (this.life <= 0) this.ends();
    else {
      this.begin('lies');
      this.play('down', 1.4, 0.1, 1.35);
    }
  }

  // ---- the end ----

  protected ends(): void {
    this.begin('dies');
    this.glow = 0;
    if (this.field.locked === this) this.field.locked = undefined;
  }

  protected abstract dies(dt: number): void;

  protected away(): void {
    this.begin('gone');
    this.entity.teleport(0, -60 - (this.entity.id % 30), 0);
  }

  private shine(dt: number): void {
    if (this.doing !== 'warns') this.glow += (this.quietGlow - this.glow) * soft(14, dt);
    const m = this.body?.mesh;
    if (m && Math.abs(this.shown - this.glow) > 0.02) {
      this.shown = this.glow;
      m.glowStrength = math.clamp(this.glow, 0, 4);
    }
  }
}
