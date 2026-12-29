import { audio, type Entity, math, physics, rng, world } from 'retro32';
import type { Body } from './body';
import type { Field, Thing } from './field';
import { floorAt } from './floor';
import { Foe, type Harm, type Struck } from './foe';
import { bearing, long, smooth, soft } from './kit';
import type { Blow } from './moves';

const DROP: Harm = {
  name: 'drop',
  clip: '',
  from: 0,
  hold: 0,
  warn: 0,
  quick: 1,
  hits: [],
  end: 0,
  rest: 0,
  reach: 0.5,
  arc: 4,
  high: 2,
  harm: 9,
  push: 3,
  throws: false,
  pale: true,
  step: 0,
  turn: 0,
};
const SPEED = 9.5;

/** A drop that flies. Whoever strikes it at the right moment sends it back to where it came from. */
export class Shot implements Thing {
  x = 0;
  y = -90;
  z = 0;
  private vx = 0;
  private vy = 0;
  private vz = 0;
  private left = 0;
  private back = false;
  private from: Wisp | undefined;
  /** Steps until it leaves its line of light: not from where it lay before. */
  private fresh = 0;

  constructor(
    private readonly entity: Entity,
    private readonly field: Field,
  ) {}

  get ready(): boolean {
    return this.left > 0 && !this.back;
  }

  readonly radius = 0.35;

  get free(): boolean {
    return this.left <= 0;
  }

  fly(from: Wisp, x: number, y: number, z: number): void {
    const { hero } = this.field;
    [this.x, this.y, this.z, this.left, this.back, this.from] = [x, y, z, 3.2, false, from];
    // A little ahead of him, not enough to meet somebody who changes his way.
    const far = Math.max(0.5, long(hero.x - x, hero.z - z));
    const lead = (far / SPEED) * 0.55;
    const [tx, ty, tz] = [hero.x + hero.vx * lead - x, hero.y + 1 - y, hero.z + hero.vz * lead - z];
    const all = math.sqrt(tx * tx + ty * ty + tz * tz);
    [this.vx, this.vy, this.vz] = [(tx / all) * SPEED, (ty / all) * SPEED, (tz / all) * SPEED];
    this.entity.teleport(x, y, z);
    this.fresh = 2;
  }

  /** The bar meets it. */
  struck(_blow: Blow | undefined, by: Body): void {
    const to = this.from;
    this.back = true;
    this.left = 2;
    const [tx, ty, tz] = to?.solid ? [to.x - this.x, to.y + 0.3 - this.y, to.z - this.z] : [by.aheadX, 0, by.aheadZ];
    const all = Math.max(0.1, math.sqrt(tx * tx + ty * ty + tz * tz));
    [this.vx, this.vy, this.vz] = [(tx / all) * 24, (ty / all) * 24, (tz / all) * 24];
    const { fx, style } = this.field;
    fx.star(this.x, this.y, this.z, 1.4, 0xbff0ffff);
    audio.play('parry', { at: this.entity, volume: 0.6, pitch: 1.3 });
    style.add('Back to you', 42);
  }

  update(dt: number): void {
    if (this.left <= 0) return;
    this.left -= dt;
    const { hero, fx, foes } = this.field;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;
    const t = this.entity.transform3D;
    if (t) [t.x, t.y, t.z, t.yaw] = [this.x, this.y, this.z, fx.face];
    if (this.fresh > 0) {
      this.fresh -= 1;
      if (this.fresh === 0) this.line(true);
    }
    if (this.back) {
      const to = foes.find(
        (f) => f.solid && Math.abs(f.x - this.x) + Math.abs(f.z - this.z) < f.radius + 0.7 && this.y > f.y - 0.4 && this.y < f.y + f.tall + 0.4,
      );
      if (to) {
        to.take(
          { name: 'Back to you', harm: 40, daze: 20, push: 6, lift: 2.6, stop: 5, kind: 'heavy', sound: 'hit-glass' },
          hero,
          this.x - this.vx,
          this.z - this.vz,
        );
        this.burst();
      }
    } else if (long(hero.x - this.x, hero.z - this.z) < 0.55 && this.y > hero.y && this.y < hero.y + hero.tall && this.from) {
      const was = hero.take(DROP, this.from);
      if (was === 'turned' && hero.answer > 0) this.struck(undefined, hero);
      else if (was !== 'missed') this.burst();
    }
    if (this.left > 0 && (this.y < 0.12 || this.wall(dt))) this.burst();
    if (this.left > 0 && this.left < 0.05) this.burst();
  }

  private wall(dt: number): boolean {
    const v = math.sqrt(this.vx * this.vx + this.vy * this.vy + this.vz * this.vz);
    return physics.raycast3D({ x: this.x, y: this.y, z: this.z }, { x: this.vx, y: this.vy, z: this.vz }, { maxDistance: v * dt + 0.1, mask: 1 }) !== undefined;
  }

  private line(on: boolean): void {
    const t = this.entity.trail;
    if (t) t.playing = on;
  }

  private burst(): void {
    this.left = 0;
    this.line(false);
    const { fx } = this.field;
    fx.water(this.x, this.y, this.z, 14);
    audio.play('splash', { at: { x: this.x, y: this.y, z: this.z }, volume: 0.5, pitch: 1.3 });
    this.entity.teleport(0, -90, 0);
  }
}

/** An Echo Wisp: a light in a drop of water. It keeps away, gathers itself, and throws. It always shows before it does. */
export class Wisp extends Foe {
  readonly letter = 'w';
  private wantX = 0;
  private wantZ = 0;
  private high = 1.9;
  /** Where the ground is, where it came up. */
  private floor = 0;
  private next = 1.5;
  private t = 0;
  private readonly lamp: Entity | undefined;
  private readonly shots: readonly Shot[];

  constructor(entity: Entity, field: Field, shots: readonly Shot[], life = 18) {
    super(entity, field, 'wisp', 1, 0.34, 0.7, life);
    this.shots = shots;
    this.lamp = entity.find('Light');
    this.quietGlow = 1.2;
    this.away();
    this.doing = 'asleep';
  }

  wake(x: number, z: number): void {
    [this.life, this.row, this.next, this.t] = [this.most, 0, rng.range(1.2, 2.4), rng.range(0, 6)];
    this.high = rng.range(1.35, 2.1);
    this.floor = floorAt(x, z, this.field.hero);
    this.put(x, this.floor + 0.2, z, 0);
    [this.wantX, this.wantZ] = [x, z];
    this.begin('rises');
    this.field.fx.water(x, this.y, z, 22);
    audio.play('rise', { at: this.entity, volume: 0.5, pitch: 1.6 });
  }

  /** It floats: nobody keeps it on the ground, and no wall stops it. */
  override read(): void {
    this.ground = false;
  }

  override play(): void {}
  override go(): void {}

  override move(dt: number): void {
    const me = this.entity.transform3D;
    if (!me || this.over) return;
    if (this.still > 0) {
      this.still -= 1;
      return;
    }
    this.t += dt;
    const less = 1 - soft(5, dt);
    this.kx *= less;
    this.kz *= less;
    this.x += (this.vx + this.kx) * dt;
    this.z += (this.vz + this.kz) * dt;
    if (this.doing !== 'dies') {
      const y = this.floor + this.high + math.sin(this.t * 1.7) * 0.16;
      this.y += (y - this.y) * soft(3, dt);
    }
    [this.x, this.z] = this.field.inside(this.x, this.z, this.radius);
    [me.x, me.y, me.z, me.yaw] = [this.x, this.y, this.z, this.field.fx.face];
    const s = 1 + math.sin(this.t * 5.3) * 0.05;
    const swell = this.doing === 'warns' ? 1 + smooth(this.since / 1) * 0.55 : 1;
    const small = this.doing === 'rises' ? smooth(this.since / 0.6) : this.doing === 'dies' ? 1 - smooth(this.since / 0.15) : 1;
    [me.scaleX, me.scaleY, me.scaleZ] = [s * swell * small, ((2 - s) * swell + 0.1) * small, s * swell * small];
    if (this.lamp?.light) this.lamp.light.intensity = (this.doing === 'warns' ? 0.8 + this.since * 2.2 : 0.8) * small;
  }

  protected override act(dt: number): void {
    if (this.doing === 'rises') {
      if (this.since > 0.7) this.begin('comes');
      return;
    }
    if (this.doing === 'warns') {
      this.stop(dt);
      this.glow = 1.2 + this.since * 2;
      if (this.since < 1) return;
      const shot = this.shots.find((s) => s.free);
      shot?.fly(this, this.x, this.y + 0.35, this.z);
      audio.play('shot', { at: this.entity, volume: 0.7 });
      this.begin('comes');
      this.next = rng.range(1.8, 3.2);
      this.moves();
      return;
    }
    if (this.doing === 'flinches') {
      this.stop(dt);
      if (this.since > 0.35) this.begin('comes');
      return;
    }
    if (this.doing === 'dies') {
      this.dies(dt);
      return;
    }
    if (this.doing !== 'comes') this.begin('comes');
    this.think(dt);
  }

  /** Another place around him, neither near nor far. */
  private moves(): void {
    const { hero } = this.field;
    const a = bearing(this.x - hero.x, this.z - hero.z) + rng.range(-1.1, 1.1);
    const r = rng.range(5.5, 8);
    [this.wantX, this.wantZ] = this.field.inside(hero.x - math.sin(a) * r, hero.z - math.cos(a) * r, 0.5);
  }

  protected think(dt: number): void {
    const { hero, turns, eye } = this.field;
    this.next -= dt;
    const gap = this.gap(hero);
    if (gap < 3 || gap > 10 || this.since > 5) {
      if (this.since > 0.8) {
        this.moves();
        this.since = 0;
      }
    }
    const [x, z] = [this.wantX - this.x, this.wantZ - this.z];
    const far = long(x, z);
    const speed = Math.min(far * 1.6, gap < 3 ? 4.4 : 2.6);
    const by = soft(4, dt);
    this.vx += ((far > 0.05 ? x / far : 0) * speed - this.vx) * by;
    this.vz += ((far > 0.05 ? z / far : 0) * speed - this.vz) * by;
    if (this.next <= 0 && gap < 12 && gap > 1.8 && eye.side(this.x, this.z) === 0 && turns.ask(this)) {
      this.begin('warns');
      this.glow = 1.2;
      audio.play('charge', { at: this.entity, volume: 0.55, far: 40 });
    }
  }

  override take(b: Blow, by: Body, fromX = by.x, fromZ = by.z): Struck {
    if (!this.solid) return 'missed';
    const { fx, style } = this.field;
    const [x, z] = [this.x - fromX, this.z - fromZ];
    const far = Math.max(0.1, long(x, z));
    if (this.doing === 'warns') style.add('Not today', 16);
    this.life -= b.harm;
    this.still = b.stop;
    [this.kx, this.kz] = [(x / far) * (b.push + 3), (z / far) * (b.push + 3)];
    fx.water(this.x, this.y + 0.3, this.z, 12);
    fx.star(this.x, this.y + 0.35, this.z, 1.1, 0xbff0ffff);
    audio.play('hit-glass', { at: this.entity, volume: 0.6, pitch: 1.3 });
    if (this.life <= 0) this.ends();
    else this.begin('flinches');
    return 'hit';
  }

  protected bleeds(): void {}

  protected override ends(): void {
    super.ends();
    const { fx } = this.field;
    fx.water(this.x, this.y + 0.35, this.z, 30);
    fx.flash(this.x, this.y + 0.4, this.z, 0x9fe8ffff, 2.2, 0.3);
    audio.play('splash', { at: this.entity, volume: 0.8 });
  }

  protected dies(_dt: number): void {
    if (this.since > 0.16) this.away();
  }
}

/** The drops that the scene keeps ready. */
export function shotsOf(field: Field): Shot[] {
  const all: Shot[] = [];
  for (let i = 1; i < 9; i += 1) {
    const e = world.find(`Shot ${i}`);
    if (e) all.push(new Shot(e, field));
  }
  return all;
}
