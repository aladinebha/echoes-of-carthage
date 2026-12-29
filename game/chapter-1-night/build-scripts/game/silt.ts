import { audio, type Entity, math, rng } from 'retro32';
import type { Body } from './body';
import type { Field } from './field';
import { clearPlace, floorAt } from './floor';
import { Foe, type Harm, type Struck } from './foe';
import { bearing, long, smooth, wrap } from './kit';
import type { Blow } from './moves';
import { RISE } from './roots';
import { Way } from './way';

/** Its three blows: from above, twice with the hands, and a throw of the whole body. */
const SLAM: Harm = {
  name: 'slam',
  clip: 'slam',
  from: 0.1,
  hold: 1.45,
  warn: 0.95,
  quick: 1.15,
  hits: [[1.58, 1.78]],
  end: 2.2,
  rest: 0.9,
  reach: 1.75,
  arc: 0.8,
  high: 2.2,
  harm: 14,
  push: 4,
  throws: true,
  pale: true,
  step: 0.5,
  turn: 2.6,
};
const SWIPE: Harm = {
  name: 'swipe',
  clip: 'swipe',
  from: 0.05,
  hold: 0.27,
  warn: 0.62,
  quick: 0.95,
  hits: [
    [0.42, 0.62],
    [0.9, 1.1],
  ],
  end: 1.4,
  rest: 0.7,
  reach: 1.6,
  arc: 1.2,
  high: 2.2,
  harm: 9,
  push: 3,
  throws: false,
  pale: true,
  step: 0.5,
  turn: 3,
};
const LURCH: Harm = {
  name: 'lurch',
  clip: 'wild',
  from: 1.05,
  hold: 2.05,
  warn: 0.85,
  quick: 1.2,
  hits: [[2.2, 2.44]],
  end: 2.75,
  rest: 1.1,
  reach: 1.7,
  arc: 0.9,
  high: 2.2,
  harm: 12,
  push: 4,
  throws: false,
  pale: true,
  step: 2.4,
  turn: 2.2,
};

/** How fast its feet go in the movement as it was made. */
const NATURAL = 0.37;

/** A Siltbound: slow and heavy, easy to read, easy to interrupt. Alone it is nothing. They are never alone. */
export class Silt extends Foe {
  readonly letter = 's';
  private side = 1;
  private readonly path = new Way();
  private under = 0;
  /** Whether it is in pieces, and which way the last blow went. */
  private fallen = false;
  private wayX = 0;
  private wayZ = 0;
  private toX = 0;
  private toZ = 0;
  private next = 0;

  constructor(entity: Entity, field: Field, life = 58) {
    super(entity, field, 'silt', 0.9918, 0.42, 1.85, life);
    this.quietGlow = 0.4;
    this.shape = entity.find('Body');
    this.away();
    this.doing = 'asleep';
  }

  wake(x: number, z: number): void {
    const { hero, fx } = this.field;
    [this.life, this.row, this.side] = [this.most, 0, rng.chance(0.5) ? 1 : -1];
    this.put(x, floorAt(x, z, hero), z, bearing(hero.x - x, hero.z - z));
    this.begin('rises');
    this.play('idle', 1, 0);
    this.tall3(0.03);
    fx.silt(x, this.y + 0.1, z, 30);
    fx.ring(x, this.y + 0.05, z, 1.8, 0x4a5c6cc0, 0.6);
    audio.play('rise', { at: this.entity, volume: 0.7, pitch: rng.range(0.85, 1.1) });
    this.next = rng.range(0.4, 1.4);
  }

  private climbing = false;
  private readonly shape: Entity | undefined;

  /** Climbs out of a hole in the ground, hands first. */
  climbs(x: number, z: number, yaw: number, out = 0): void {
    const { hero, fx } = this.field;
    [this.life, this.row, this.side, this.climbing] = [this.most, 0, rng.chance(0.5) ? 1 : -1, true];
    // `yaw` is the way it looks: it comes up at the rim of the hole, and never where the arm with the lamp stands.
    this.put(x - math.sin(yaw) * out, floorAt(x, z, hero), z - math.cos(yaw) * out, yaw);
    this.begin('rises');
    this.tall3(1);
    this.play('climb', rng.range(1.25, 1.5), 0);
    this.rooted = true;
    this.deep(0);
    fx.silt(x, this.y + 0.15, z, 10);
    fx.climbs(this.x, this.y + 0.05, this.z);
    audio.play('rise', { at: this.entity, volume: 0.7, pitch: rng.range(0.8, 1) });
    this.next = rng.range(0.3, 1.2);
  }

  /** How far below the ground its body still is at this moment of the climb. */
  private deep(at: number): void {
    const [way, t] = [RISE.silt?.climb, this.shape?.transform3D];
    if (!way || !t) return;
    const f = math.clamp(at * 30, 0, way.length - 1.001);
    const i = Math.floor(f);
    t.y = math.lerp(way[i] ?? 0, way[i + 1] ?? 0, f - i);
  }

  /** It can be struck as soon as its chest is out. Then it falls back to where it came from. */
  override get solid(): boolean {
    return super.solid || (this.climbing && this.doing === 'rises' && this.at > 1);
  }

  override take(b: Blow, by: Body, fromX = by.x, fromZ = by.z): Struck {
    if (this.climbing && this.doing === 'rises') {
      if (this.at <= 1) return 'missed';
      this.life = 0;
      this.bleeds(b, this.x, this.y + 0.8, this.z);
      this.field.style.add('Back down', 30);
      audio.play(b.sound, { at: this.entity, volume: 0.85 });
      this.still = b.stop + 1;
      this.ends();
      return 'hit';
    }
    return super.take(b, by, fromX, fromZ);
  }

  /** It grows out of the wet ground, and sinks back into it. */
  private tall3(much: number): void {
    const t = this.entity.transform3D;
    if (t) [t.scaleX, t.scaleY, t.scaleZ] = [1 + (1 - much) * 0.35, Math.max(0.02, much), 1 + (1 - much) * 0.35];
  }

  protected override act(dt: number): void {
    if (this.climbing && this.doing === 'rises') {
      this.stop(dt);
      this.deep(this.at);
      if (this.at > 2.5) {
        [this.climbing, this.rooted] = [false, false];
        this.deep(9);
        this.begin('comes');
      }
      return;
    }
    if (this.doing === 'rises') {
      this.tall3(smooth(this.since / 0.75));
      if (this.since > 0.75) this.begin('comes');
      return;
    }
    if (this.under > 0) {
      this.sinks(dt);
      return;
    }
    super.act(dt);
  }

  protected think(dt: number): void {
    const { hero, turns } = this.field;
    const [x, z] = [hero.x - this.x, hero.z - this.z];
    const far = long(x, z);
    const gap = far - this.radius - hero.radius;
    this.next -= dt;
    if (gap > 7.5 && this.since > 0.6) {
      this.under = 0.01;
      return;
    }
    const ready = this.next <= 0 && Math.abs(this.off(hero.x, hero.z)) < 0.5;
    if (ready && gap < 3.1 && gap > 1.7 && turns.ask(this)) this.raise(LURCH);
    else if (ready && gap < 1.15 && turns.ask(this)) this.raise(rng.chance(0.5) ? SLAM : SWIPE);
    else if (ready || gap > 2.6) {
      const [wx, wz] = this.path.toward(this.x, this.y, this.z, hero.x, hero.y, hero.z, dt);
      this.goes(wx, wz, gap > 0.8 ? 1.15 : 0, dt, 'walk', NATURAL);
    } else {
      // It waits for its turn, and goes round him slowly.
      const [sx, sz] = [(-z / far) * this.side, (x / far) * this.side];
      const away = gap < 1.7 ? -0.9 : 0;
      this.goes(sx + (x / far) * away, sz + (z / far) * away, 0.7, dt, 'walk', NATURAL);
      if (this.since > 3) [this.since, this.side] = [0, -this.side];
    }
    if (this.threat) this.next = rng.range(1.1, 2.4);
  }

  /** Too far to walk: it runs through the ground and comes up nearer. */
  private sinks(dt: number): void {
    const { hero, fx, inside } = { hero: this.field.hero, fx: this.field.fx, inside: this.field.inside.bind(this.field) };
    const was = this.under;
    this.under += dt;
    [this.vx, this.vz] = [0, 0];
    if (was < 0.02) fx.silt(this.x, this.y + 0.1, this.z, 14);
    if (this.under < 0.55) this.tall3(1 - smooth(this.under / 0.5));
    else if (was < 0.55) {
      const to = wrap(this.field.eye.yaw + rng.range(-0.9, 0.9));
      [this.toX, this.toZ] = clearPlace(hero, to, 3.6, 0.6, (x, z) => inside(x, z, 0.8));
      fx.silt(this.toX, hero.y + 0.1, this.toZ, 16);
      audio.play('rise', { at: { x: this.toX, y: 1, z: this.toZ }, volume: 0.6 });
    } else if (this.under > 0.95 && was <= 0.95) this.put(this.toX, floorAt(this.toX, this.toZ, hero), this.toZ, bearing(hero.x - this.toX, hero.z - this.toZ));
    else if (this.under > 0.95) this.tall3(smooth((this.under - 0.95) / 0.5));
    if (this.under > 1.5) {
      this.under = 0;
      this.tall3(1);
      this.begin('comes');
    }
  }

  protected bleeds(b: Blow, x: number, y: number, z: number): void {
    const { fx } = this.field;
    fx.silt(x, y, z, b.kind === 'light' ? 12 : 24);
    fx.hit(x, y, z, b.kind !== 'light', '#ffe2b8');
    fx.sprays(x, y, z, this.beyond, b, '#aea294');
  }

  protected override ends(): void {
    const flat = this.lies || this.doing === 'flies';
    [this.wayX, this.wayZ] = [this.kx, this.kz];
    super.ends();
    this.under = 0;
    this.fallen = false;
    if (!flat) this.play('down', 2.2, 0.06, 0.35);
    audio.play('sink', { at: this.entity, volume: 0.7, pitch: rng.range(0.9, 1.1) });
  }

  /** Somebody else has struck it down. */
  breaks(): void {
    this.life = 0;
    this.climbing = false;
    this.deep(9);
    this.ends();
  }

  protected dies(dt: number): void {
    this.stop(dt);
    const { fx } = this.field;
    // For a moment it stands there as a figure. Then nothing holds the mud together any more.
    if (this.since > 0.16 && !this.fallen) {
      this.fallen = true;
      fx.apart(this.x, this.y, this.z);
      fx.silt(this.x, this.y + 0.8, this.z, 24);
      this.field.pieces.mud(this, this.wayX, this.wayZ);
      this.climbing = false;
      this.deep(9);
      this.tall3(1);
      this.away();
    }
  }
}
