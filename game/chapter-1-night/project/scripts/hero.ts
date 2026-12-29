import { audio, type Entity, math, physics, rng } from 'retro32';
import { Body } from './body';
import type { Field } from './field';
import type { Foe, Harm } from './foe';
import { bearing, long, soft, turned, wrap } from './kit';
import { type Blow, MOVES, type Move, type MoveName } from './moves';

const WALK = 1.7;
const RUN = 5.9;
const SPRINT = 7.4;
const JUMP = 8.7;
const GRAVITY = 24;
/** The dodge: how long, how fast it begins, and when nothing touches him. */
const DODGE = { long: 0.48, speed: 11, from: 0.03, to: 0.34 } as const;
/** Echo Step: how far, in how many seconds, how many of them, and how long one takes to come back. */
export const STEP = { far: 5.6, seconds: 0.17, charges: 2, back: 4 } as const;
const PARRY = 0.18;
const WALLS = 1;

export type Doing = 'free' | 'blow' | 'air' | 'plunge' | 'dodge' | 'guard' | 'hurt' | 'down' | 'step' | 'climb' | 'held' | 'dead';

/** What follows on what: a light blow, and a heavy one. */
const LIGHT: Readonly<Partial<Record<MoveName, MoveName>>> = { one: 'two', two: 'three', sweep: 'two', thrust: 'two', counter: 'two', leap: 'one' };
const HEAVY: Readonly<Partial<Record<MoveName, MoveName>>> = {
  one: 'sweep',
  two: 'launch',
  three: 'leap',
  chop: 'leap',
  sweep: 'chop',
  thrust: 'sweep',
  counter: 'chop',
};

/** Youssef. He is new to this, but he does what the player says at once. */
export class Hero extends Body {
  doing: Doing = 'free';
  /** Seconds in what he does. */
  since = 0;
  life = 100;
  readonly most = 100;
  charges: number = STEP.charges;
  /** Has the bar. Without it he can only run and dodge. */
  armed = true;
  name: MoveName | undefined;
  /** Seconds since the last blow ended: the next one may follow it for a moment. */
  private late = 9;
  private aim: Foe | undefined;
  private readonly met = new Set<object>();
  private wayX = 0;
  private wayZ = 0;
  /** Seconds in which nothing touches him. */
  safe = 0;
  /** Seconds in which he can answer a blow that he has turned aside. */
  answer = 0;
  private charge = 0;
  private airBlows = 0;
  private running = 0;
  private falling = 0;
  private readonly bar: Entity | undefined;
  private readonly body: Entity | undefined;

  constructor(
    entity: Entity,
    private readonly field: Field,
  ) {
    super(entity, 'youssef', 1.0032, 0.34, 1.78);
    this.bar = entity.find('Bar');
    this.body = entity.find('Body');
    this.gravity = GRAVITY;
  }

  /** Nothing else can be begun before this is over. */
  get busy(): boolean {
    return this.doing !== 'free' && this.doing !== 'guard';
  }

  get up(): boolean {
    return this.doing !== 'dead' && this.doing !== 'down';
  }

  update(dt: number): void {
    this.read();
    this.since += dt;
    this.late += dt;
    this.safe -= dt;
    this.answer -= dt;
    if (this.charges < STEP.charges) this.charges = Math.min(STEP.charges, this.charges + dt / STEP.back);
    this.shine(dt);
    if (this.still > 0) {
      this.move(dt);
      return;
    }
    switch (this.doing) {
      case 'free':
        this.free(dt);
        break;
      case 'blow':
        this.blow(dt);
        break;
      case 'air':
        this.air(dt);
        break;
      case 'plunge':
        this.plunge();
        break;
      case 'dodge':
        this.dodging();
        break;
      case 'guard':
        this.guard(dt);
        break;
      case 'step':
        this.stepping();
        break;
      case 'climb':
        this.climbing();
        break;
      case 'hurt':
        this.vx = this.vz = 0;
        if (this.since > 0.42 && (this.field.pad.soon('dodge') || this.wish()[2] > 0.3)) this.begin('free');
        if (this.since > 0.62) this.begin('free');
        break;
      case 'down':
        this.lies();
        break;
      default:
        break;
    }
    this.move(dt);
  }

  begin(doing: Doing): void {
    [this.doing, this.since] = [doing, 0];
    if (doing !== 'blow') this.trail(false);
    this.gravity = GRAVITY;
  }

  /** For scenes: he stands still, and somebody else says what he does. */
  hold(clip = 'calm', blend = 0.2): void {
    this.begin('held');
    [this.vx, this.vz] = [0, 0];
    this.go(clip, 1, blend);
  }

  release(): void {
    if (this.doing === 'held') this.begin('free');
  }

  /** Where the stick points in the world, and how far it is pushed. */
  private wish(): readonly [number, number, number] {
    const [p, yaw] = [this.field.pad, this.field.eye.yaw];
    const [s, k] = [math.sin(yaw), math.cos(yaw)];
    const [x, z] = [k * p.moveX - s * p.moveY, -s * p.moveX - k * p.moveY];
    const most = long(x, z);
    return most < 0.15 ? [0, 0, 0] : [x / most, z / most, Math.min(1, most)];
  }

  // ---- on the feet ----

  private free(dt: number): void {
    const { pad, fighting } = this.field;
    const [wx, wz, want] = this.wish();
    this.falling = this.ground ? 0 : this.falling + 1;
    if (this.falling > 7) {
      this.begin('air');
      this.play('fall', 1, 0.15);
      return;
    }
    if (this.cancel(wx, wz, want)) return;
    if (this.armed && pad.down('guard')) {
      this.begin('guard');
      this.play('guard', 1, 0.06);
      return;
    }
    if (this.armed && this.next(wx, wz, want)) return;
    const foe = this.field.locked;
    this.running = want > 0.8 ? this.running + dt : 0;
    const top = want < 0.55 ? WALK : !fighting && this.running > 1.3 ? SPRINT : RUN;
    const quick = want > 0 ? 42 : 52;
    const [dx, dz] = [wx * top * (want > 0 ? 1 : 0) - this.vx, wz * top * (want > 0 ? 1 : 0) - this.vz];
    const far = long(dx, dz);
    const by = far > 0 ? Math.min(1, (quick * dt) / far) : 0;
    this.vx += dx * by;
    this.vz += dz * by;
    const speed = long(this.vx, this.vz);
    if (want > 0) this.yaw = turned(this.yaw, bearing(wx, wz), dt * (speed > 6.5 ? 11 : 17));
    else if (foe) this.yaw = turned(this.yaw, bearing(foe.x - this.x, foe.z - this.z), dt * 11);
    if (speed < 0.35) this.go(fighting ? 'ready' : 'calm', 1, 0.18);
    else if (speed < 2.7) this.go('walk', math.clamp(speed / 1.41, 0.7, 1.9), 0.18);
    else if (speed < 6.6) this.go('run', speed / 4.84, 0.12);
    else this.go('sprint', speed / 4.6, 0.2);
  }

  /** What gets him out of nearly everything: a dodge, Echo Step, a jump. */
  private cancel(wx: number, wz: number, want: number, jump = true): boolean {
    const pad = this.field.pad;
    if (pad.want('dodge')) {
      this.dodge(wx, wz, want);
      return true;
    }
    if (this.field.can.echo && pad.soon('echo') && this.charges >= 1) {
      pad.want('echo');
      this.echoStep(wx, wz, want);
      return true;
    }
    if (jump && pad.soon('jump') && this.ground && this.climb(wx, wz, want, 1.25)) {
      pad.want('jump');
      return true;
    }
    if (jump && pad.want('jump')) {
      this.jump();
      return true;
    }
    return false;
  }

  /**
   * Something to climb on stands before him: a hand on its edge, and he is up. It looks for a wall in the way that he goes, and then from above for its
   * top; so everything solid can be climbed that is low enough and has room for him on it.
   */
  private climb(wx: number, wz: number, want: number, most: number): boolean {
    if (!this.field.can.climb || want < 0.3) return false;
    let wall: { distance: number; normal: { x: number; z: number } } | undefined;
    for (const h of [0.35, 1, 1.6]) {
      wall ??= physics.raycast3D({ x: this.x, y: this.y + h, z: this.z }, { x: wx, y: 0, z: wz }, { maxDistance: 0.8, mask: WALLS });
    }
    if (!wall || Math.abs(wall.normal.x) + Math.abs(wall.normal.z) < 0.5) return false;
    const [nx, nz] = [-wall.normal.x, -wall.normal.z];
    // Not along a wall, but at it.
    if (nx * wx + nz * wz < 0.5) return false;
    const on = this.radius + 0.42;
    const over = this.y + most + 0.5;
    const top = physics.raycast3D({ x: this.x + nx * on, y: over, z: this.z + nz * on }, { x: 0, y: -1, z: 0 }, { maxDistance: most + 0.2, mask: WALLS });
    if (!top || top.distance < 0.05) return false;
    const y = over - top.distance;
    if (
      y - this.y < 0.42 ||
      physics.raycast3D({ x: this.x + nx * on, y: y + 0.1, z: this.z + nz * on }, { x: 0, y: 1, z: 0 }, { maxDistance: 1.55, mask: WALLS })
    )
      return false;
    const high = y - this.y;
    this.begin('climb');
    [this.wayX, this.wayZ, this.toY] = [nx, nz, y];
    this.climbs = high > 1.2 ? 0.52 : 0.34;
    [this.vx, this.vz, this.kx, this.kz] = [0, 0, 0, 0];
    this.yaw = bearing(nx, nz);
    this.play(high > 1.35 ? 'hang' : 'vault', high > 1.35 ? 1 : 1.9, 0.07, high > 1.35 ? 0 : 0.05);
    audio.play('step', { at: this.entity, volume: 0.6, pitch: 0.9 });
    return true;
  }

  private toY = 0;
  /** Seconds that this climb takes. */
  private climbs = 0.5;

  private climbing(): void {
    const t = this.since / this.climbs;
    const rises = 0.68;
    if (t < 0.22 && this.clip === 'hang') this.leap(0.01);
    else if (this.y < this.toY + 0.03 && t < 1.6) {
      if (this.clip === 'hang') this.play('vault', 1.7, 0.08, 0.08);
      const left = Math.max(0.03, (rises - Math.min(t, rises - 0.05)) * this.climbs);
      this.leap(math.clamp((this.toY + 0.06 - this.y) / left, 2.2, 9));
    } else {
      this.leap(0);
      [this.vx, this.vz] = [this.wayX * 4.2, this.wayZ * 4.2];
    }
    this.gravity = 0;
    if (t < 1.02 && (this.y < this.toY || t < rises)) return;
    if (t < rises + 0.3) return;
    this.begin('free');
    [this.ground, this.falling] = [true, 0];
    [this.vx, this.vz] = [this.wayX * 2.4, this.wayZ * 2.4];
  }

  private jump(): void {
    this.begin('air');
    this.airBlows = 0;
    this.leap(JUMP);
    this.play('jump', 1.3, 0.06);
    audio.play('step', { at: this.entity, volume: 0.5, pitch: 0.8 });
  }

  // ---- blows ----

  /** Begins the blow that the player asks for, if there is one. */
  private next(wx: number, wz: number, want: number): boolean {
    const { pad, locked, can } = this.field;
    const heavy = pad.soon('heavy');
    if (!heavy && !pad.soon('light')) return false;
    pad.want(heavy ? 'heavy' : 'light');
    const before = this.late < 0.32 ? this.name : undefined;
    let name: MoveName = heavy ? 'chop' : 'one';
    const near = this.pick(wx, wz, want, 6.5);
    if (this.answer > 0) name = 'counter';
    else if (heavy && this.field.foes.some((f) => f.lies && this.gap(f) < 1.9 && Math.abs(this.off(f.x, f.z)) < 1.4)) name = 'finish';
    else if (before && (heavy ? HEAVY : LIGHT)[before]) name = (heavy ? HEAVY : LIGHT)[before] as MoveName;
    else if (heavy && locked && want > 0.5) {
      const [x, z] = [locked.x - this.x, locked.z - this.z];
      const on = (x * wx + z * wz) / Math.max(0.01, long(x, z));
      if (on > 0.6) name = 'thrust';
      else if (on < -0.5) name = 'launch';
    } else if (!heavy && long(this.vx, this.vz) > 4.6 && near && this.gap(near) > 1.7) name = 'thrust';
    if (name === 'launch' && !can.launch) name = 'chop';
    this.strike(name, near, wx, wz, want);
    return true;
  }

  /** Whom he means: the one that he looks at, or the nearest one in the way that he goes. */
  private pick(wx: number, wz: number, want: number, most: number): Foe | undefined {
    const { locked, foes } = this.field;
    if (locked && this.gap(locked) < most + 2) return locked;
    const face = want > 0.2 ? bearing(wx, wz) : this.yaw;
    let [best, found]: [number, Foe | undefined] = [99, undefined];
    for (const f of foes) {
      if (!f.solid) continue;
      const gap = this.gap(f);
      const off = Math.abs(wrap(bearing(f.x - this.x, f.z - this.z) - face));
      if (gap > most || (off > 1.7 && gap > 0.9)) continue;
      const much = gap + off * 1.9 + (f.lies ? 2.5 : 0);
      if (much < best) [best, found] = [much, f];
    }
    return found;
  }

  private strike(name: MoveName, aim: Foe | undefined, wx: number, wz: number, want: number): void {
    const m: Move = MOVES[name];
    this.begin('blow');
    [this.name, this.aim, this.charge] = [name, aim, 0];
    this.met.clear();
    [this.wayX, this.wayZ] = want > 0.2 ? [wx, wz] : [this.aheadX, this.aheadZ];
    if (!aim) this.means();
    this.play(m.clip, m.quick, name === 'one' || name === 'chop' ? 0.06 : 0.09, m.from);
    this.answer = 0;
    audio.play('swing', { at: this.entity, volume: m.kind === 'light' ? 0.5 : 0.75, pitch: (m.kind === 'light' ? 1.15 : 0.85) * rng.range(0.94, 1.06) });
  }

  /** How far he can go for a blow that means nobody. */
  private room = 9;

  /** Nobody is near, but something stands there that can be struck: then he means that. */
  private means(): void {
    let best = 2.7;
    this.room = 9;
    for (const t of this.field.things) {
      const [x, z] = [t.x - this.x, t.z - this.z];
      const far = long(x, z) - t.radius;
      if (far > best || !t.ready || Math.abs(wrap(bearing(x, z) - bearing(this.wayX, this.wayZ))) > 1.4) continue;
      best = far;
      this.room = Math.max(0, far - 0.8);
      [this.wayX, this.wayZ] = [x / Math.max(0.1, long(x, z)), z / Math.max(0.1, long(x, z))];
    }
  }

  /** Which stroke of the blow is under way, so that each throws what is loose once. */
  private swept = -1;

  private blow(dt: number): void {
    const m: Move = MOVES[this.name ?? 'one'];
    const { pad, fx, can } = this.field;
    const [first, last] = [m.hits[0]?.[0] ?? 0, m.hits[m.hits.length - 1]?.[1] ?? 0];
    const [wx, wz, want] = this.wish();
    const high = !this.ground;
    // A heavy blow that is held gathers strength.
    if (this.name === 'chop' && this.at >= first - 0.1 && this.at < first && pad.down('heavy') && this.charge < 0.75) {
      this.charge += dt;
      this.rate = 0;
      this.glow = Math.min(1.3, this.charge * 2);
    } else this.rate = this.at < last ? m.quick : m.after;
    // Up to the blow he turns to whom he means and goes there.
    const aim = this.aim?.solid ? this.aim : undefined;
    if (this.at < first + 0.03) {
      const face = aim ? bearing(aim.x - this.x, aim.z - this.z) : bearing(this.wayX, this.wayZ);
      this.yaw = turned(this.yaw, face, dt * 22);
      const left = Math.max(dt, (first - this.at) / Math.max(0.4, m.quick));
      // With nobody before him it is only a step, as long as the way up to the blow lasts.
      const speed = aim
        ? Math.min(math.clamp(this.gap(aim) - (aim.lies ? 0.75 : 0.62), -0.15, m.step) / left, 26)
        : Math.min(m.step * 0.35, this.room) / Math.max(0.05, (first - m.from) / m.quick);
      [this.vx, this.vz] = [this.aheadX * speed, this.aheadZ * speed];
      if (high && aim) this.vy = math.clamp((aim.y - this.y) / Math.max(left, 0.08), -4, 5);
    } else {
      const less = 1 - soft(this.at < last ? 9 : 16, dt);
      this.vx *= less;
      this.vz *= less;
      if (high) this.vy = Math.max(this.vy, -1.2);
    }
    this.gravity = high ? 6 : GRAVITY;
    this.trail(this.at > first - 0.1 && this.at < last + 0.06);
    const now = m.hits.findIndex(([a, b]) => this.at >= a && this.at <= b);
    if (now >= 0 && now !== this.swept) {
      this.field.pieces.blow(this, m.kind);
      this.lights(m);
    }
    this.swept = now;
    if (now >= 0) {
      this.hit(m, this.charge > 0.55 ? 1.9 : 1);
      if (this.name === 'launch' && pad.down('heavy') && this.at > last - 0.05 && this.met.size > 0 && can.launch) {
        // He goes up with them.
        this.begin('air');
        this.airBlows = 0;
        this.leap(9.6);
        this.play('jump', 1, 0.12);
        return;
      }
    }
    if (this.at > last) this.glow = 0;
    // What it can turn into.
    const over = this.at >= m.end;
    const loose = this.at < first - 0.06 || this.at > last + 0.02;
    if (loose && this.charge === 0 && this.cancel(wx, wz, want, this.at > last && !high)) return;
    if (!loose && can.echo && pad.soon('echo') && this.charges >= 1) {
      pad.want('echo');
      this.echoStep(wx, wz, want);
      return;
    }
    if (high) {
      if (this.at >= m.chain && this.inAir(wx, wz, want)) return;
      if (over) {
        this.begin('air');
        this.play('fall', 1, 0.2);
      }
      return;
    }
    if (m.clip.startsWith('air')) {
      // The ground came before the end of it.
      this.ended();
      return;
    }
    if (this.at >= m.chain) {
      this.late = 0;
      if (this.next(wx, wz, want)) return;
    }
    if (this.at >= m.free && (want > 0.3 || pad.down('guard'))) this.ended();
    else if (over) this.ended();
    if (this.doing === 'free') fx.dust(this.x, this.y, this.z, 2);
  }

  /** The light that a heavy blow leaves in the air, and what it does to the ground. */
  private lights(m: Move): void {
    const { fx } = this.field;
    const full = this.charge > 0.55;
    const color = full ? '#a4e6ff' : '#ffe6c8';
    const [x, z] = [this.x + this.aheadX * 0.25, this.z + this.aheadZ * 0.25];
    if (m.light) fx.slash(x, this.y + m.light[3], z, this.yaw + m.light[0], m.light[1], m.light[2], full ? 1.2 : 0.95, color);
    else if (this.name === 'thrust') fx.pierce(x, this.y + 1.05, z, this.yaw, color);
    if (this.ground && (this.name === 'chop' || this.name === 'finish'))
      fx.kicks(this.x + this.aheadX * 1.4, this.y, this.z + this.aheadZ * 1.4, full ? 2 : 1.3);
  }

  private ended(): void {
    this.late = 0;
    this.begin('free');
  }

  /** Whom the bar meets now. */
  private hit(m: Move, much: number): void {
    const { foes, things, fx, style } = this.field;
    for (const f of foes) {
      if (this.met.has(f) || !f.solid) continue;
      const far = long(f.x - this.x, f.z - this.z) - f.radius;
      if (far > m.reach || (far > 0.35 && Math.abs(this.off(f.x, f.z)) > m.arc)) continue;
      if (f.y > this.y + m.high || f.y + f.tall < this.y - 0.3) continue;
      this.met.add(f);
      const was = f.take(much > 1 ? { ...m, harm: m.harm * much, daze: m.daze * much, name: 'With all he has' } : m, this);
      if (was === 'missed') continue;
      this.still = Math.max(this.still, was === 'turned' ? 5 : m.stop);
      if (was === 'hit') style.add(much > 1 ? 'With all he has' : m.name, m.kind === 'light' ? 10 : 18);
      fx.shake(m.kind === 'light' ? 0.03 : 0.07, m.kind === 'light' ? 0.12 : 0.22);
    }
    for (const t of things) {
      if (this.met.has(t) || !t.ready) continue;
      const far = long(t.x - this.x, t.z - this.z) - t.radius;
      if (far > m.reach || Math.abs(this.off(t.x, t.z)) > m.arc + 0.3) continue;
      this.met.add(t);
      t.struck(m, this);
      this.still = Math.max(this.still, m.stop);
      fx.shake(0.04, 0.15);
    }
  }

  // ---- in the air ----

  private air(dt: number): void {
    const [wx, wz, want] = this.wish();
    if (this.ground && this.since > 0.08) {
      this.lands(want);
      return;
    }
    if (this.vy < 5 && this.climb(wx, wz, want, 2.1)) return;
    if (this.inAir(wx, wz, want)) return;
    const [dx, dz] = [wx * want * RUN * 0.9 - this.vx, wz * want * RUN * 0.9 - this.vz];
    const far = long(dx, dz);
    if (far > 0) {
      const by = Math.min(1, ((want > 0 ? 22 : 5) * dt) / far);
      this.vx += dx * by;
      this.vz += dz * by;
    }
    if (want > 0.2) this.yaw = turned(this.yaw, bearing(wx, wz), dt * 8);
    if (this.vy < 1 && this.clip !== 'fall') this.play('fall', 1, 0.25);
    this.gravity = this.vy > 0 && !this.field.pad.down('jump') ? GRAVITY * 1.35 : GRAVITY;
  }

  private inAir(wx: number, wz: number, want: number): boolean {
    const { pad } = this.field;
    if (this.field.can.echo && pad.soon('echo') && this.charges >= 1) {
      pad.want('echo');
      this.echoStep(wx, wz, want);
      return true;
    }
    if (!this.armed) return false;
    if (pad.want('heavy')) {
      this.begin('plunge');
      this.name = 'plunge';
      this.met.clear();
      this.play('plunge', 1.3, 0.08, MOVES.plunge.from);
      [this.vx, this.vz] = [this.vx * 0.3, this.vz * 0.3];
      this.aim = this.pick(wx, wz, want, 2.5);
      this.vy = 3.4;
      return true;
    }
    if (this.airBlows < 4 && pad.want('light')) {
      this.strike(this.airBlows % 2 === 0 ? 'air one' : 'air two', this.pick(wx, wz, want, 3.2), wx, wz, want);
      this.airBlows += 1;
      return true;
    }
    return false;
  }

  /** Straight down, with everything he has. */
  private plunge(): void {
    const m: Move = MOVES.plunge;
    if (this.since < 0.14 && !this.ground) {
      this.gravity = 12;
      return;
    }
    if (!this.ground) {
      this.gravity = 60;
      this.vy = Math.min(this.vy, -17);
      this.trail(true);
      if (this.at >= 0.31) this.rate = 0;
      // Whoever is in the air with him comes down with him.
      for (const f of this.field.foes) {
        if (this.met.has(f) || !f.solid || f.ground || this.gap(f) > 0.9 || f.y > this.y + 1.6 || f.y < this.y - 1.4) continue;
        this.met.add(f);
        if (f.take({ ...m, kind: 'slam', harm: 14, stop: 4, name: 'Down with you' }, this) === 'hit') {
          this.field.style.add('Down with you', 24);
          this.still = 4;
        }
      }
      if (this.aim?.solid) {
        const [x, z] = [this.aim.x - this.x, this.aim.z - this.z];
        const far = long(x, z);
        const speed = far > 0.9 ? 7 : 0;
        [this.vx, this.vz] = [(x / Math.max(far, 0.1)) * speed, (z / Math.max(far, 0.1)) * speed];
      }
      return;
    }
    if (this.rate === 0 || !this.met.has(this)) {
      [this.rate, this.vx, this.vz] = [m.after, 0, 0];
    }
    if (this.at < 0.33) this.at = 0.33;
    if (!this.met.has(this)) {
      this.met.add(this);
      const { fx } = this.field;
      const [x, z] = [this.x + this.aheadX * 0.9, this.z + this.aheadZ * 0.9];
      fx.ring(x, this.y + 0.06, z, 3.2, 0xffe2b8ff, 0.32);
      fx.kicks(x, this.y, z, 1.9);
      fx.shake(0.12, 0.3);
      audio.play('slam', { at: this.entity, volume: 0.8 });
    }
    if (this.at < 0.55) this.hit(m, 1);
    if (this.at > 0.55) this.trail(false);
    const [wx, wz, want] = this.wish();
    if (this.at > 0.6 && this.cancel(wx, wz, want)) return;
    if (this.at > m.chain && this.next(wx, wz, want)) return;
    if (this.at > m.end || (this.at > m.free && want > 0.3)) this.ended();
  }

  private lands(want: number): void {
    this.begin('free');
    this.field.fx.kicks(this.x, this.y, this.z, 1.1);
    audio.play('step', { at: this.entity, volume: 0.7, pitch: 0.7 });
    if (want < 0.3) {
      this.play('land', 2, 0.06, 0.05);
      [this.vx, this.vz] = [0, 0];
    }
  }

  // ---- out of the way ----

  private dodge(wx: number, wz: number, want: number): void {
    const foe = this.field.locked;
    const [x, z] =
      want > 0.2
        ? [wx, wz]
        : foe
          ? [(this.x - foe.x) / Math.max(0.1, long(this.x - foe.x, this.z - foe.z)), (this.z - foe.z) / Math.max(0.1, long(this.x - foe.x, this.z - foe.z))]
          : [-this.aheadX, -this.aheadZ];
    const to = bearing(x, z);
    const off = wrap(to - this.yaw);
    this.begin('dodge');
    [this.wayX, this.wayZ] = [x, z];
    if (Math.abs(off) > 2.2 && (foe || want <= 0.2)) this.play('hop', 1.9, 0.05, 0.04);
    else if (foe && Math.abs(off) > 0.8) {
      // Its way goes forward and to the left: turned by an eighth, it goes where he wants.
      this.yaw = wrap(to - 0.8);
      this.play('spin', 2.2, 0.06, 0.08);
    } else {
      this.yaw = to;
      this.play('roll', 2.5, 0.05, 0.12);
    }
    audio.play('dodge', { at: this.entity, volume: 0.6, pitch: rng.range(0.95, 1.05) });
    this.field.fx.kicks(this.x, this.y, this.z);
  }

  private dodging(): void {
    const t = this.since / DODGE.long;
    const speed = DODGE.speed * Math.max(0, 1 - t * t);
    [this.vx, this.vz] = [this.wayX * speed, this.wayZ * speed];
    const [wx, wz, want] = this.wish();
    if (this.since > 0.3 && this.armed && this.field.pad.soon('light')) {
      this.late = 9;
      if (this.next(wx, wz, want)) return;
    }
    if (this.since > 0.3 && this.cancel(wx, wz, want)) return;
    if (this.since > DODGE.long * 0.86) this.begin('free');
  }

  /** Whether a blow goes through him now, and whether he stepped aside at the last moment. */
  private get away(): boolean {
    return this.safe > 0 || this.doing === 'step' || (this.doing === 'dodge' && this.since >= DODGE.from && this.since <= DODGE.to);
  }

  private guard(dt: number): void {
    const { pad, locked } = this.field;
    const [wx, wz, want] = this.wish();
    if (this.cancel(wx, wz, want)) return;
    if (this.answer > 0 && this.next(wx, wz, want)) return;
    if (!pad.down('guard') && this.since > 0.16) {
      this.begin('free');
      return;
    }
    if (locked) this.yaw = turned(this.yaw, bearing(locked.x - this.x, locked.z - this.z), dt * 12);
    [this.vx, this.vz] = [wx * want * 1.3, wz * want * 1.3];
    if (this.since > 0.3 && this.next(wx, wz, want)) return;
  }

  // ---- Echo Step ----

  /** For a moment he is in two places: he goes on over there, and somebody of him stays and ends what he had begun. */
  private echoStep(wx: number, wz: number, want: number): void {
    const { ghost, fx, eye } = this.field;
    const aim = this.pick(wx, wz, want, 7);
    let [x, z] = want > 0.2 ? [wx, wz] : [this.aheadX, this.aheadZ];
    let far: number = STEP.far;
    if (aim) {
      const [ax, az] = [aim.x - this.x, aim.z - this.z];
      const gap = long(ax, az);
      if (want <= 0.2 || Math.abs(wrap(bearing(ax, az) - bearing(x, z))) < 0.5) {
        // Through whom he means, and out behind them.
        [x, z] = [ax / Math.max(gap, 0.1), az / Math.max(gap, 0.1)];
        if (gap + aim.radius + 1.3 < STEP.far + 1.5) far = gap + aim.radius + 1.25;
      }
    }
    ghost.stay(this, this.doing === 'blow' ? this.name : undefined);
    this.charges -= 1;
    const wall = physics.raycast3D({ x: this.x, y: this.y + 0.9, z: this.z }, { x, y: 0, z }, { maxDistance: far + 0.5, mask: WALLS });
    if (wall) far = Math.max(0.3, wall.distance - 0.5);
    const [toX, toZ] = this.field.lands(this.x + x * far, this.z + z * far, this.radius);
    this.begin('step');
    [this.wayX, this.wayZ] = [(toX - this.x) / STEP.seconds, (toZ - this.z) / STEP.seconds];
    this.aim = aim;
    this.yaw = bearing(x, z);
    this.airBlows = 0;
    this.play(this.ground ? 'sprint' : 'fall', 1.5, 0.03);
    const seen = this.body?.mesh;
    if (seen) seen.visible = false;
    fx.streak(true);
    fx.steps(this.x, this.y, this.z);
    fx.flash(this.x, this.y + 1.1, this.z, 0x9fe8ffff, 2.4, 0.22);
    eye.push(0.11);
    audio.play('echo-step', { at: this.entity, volume: 0.8 });
  }

  private stepping(): void {
    [this.vx, this.vz, this.vy, this.gravity] = [this.wayX, this.wayZ, 0, 0];
    if (this.since < STEP.seconds) return;
    const { fx } = this.field;
    if (this.body?.mesh) this.body.mesh.visible = true;
    fx.streak(false);
    fx.steps(this.x, this.y, this.z, 0.7);
    this.safe = 0.12;
    this.glow = 1.4;
    [this.vx, this.vz] = [this.vx * 0.12, this.vz * 0.12];
    if (this.aim?.solid) this.yaw = bearing(this.aim.x - this.x, this.aim.z - this.z);
    if (this.ground) this.begin('free');
    else {
      this.begin('air');
      this.vy = 1.5;
      this.play('fall', 1, 0.05);
    }
    this.late = 9;
  }

  // ---- struck ----

  /** Somebody strikes him. */
  take(h: Harm, by: Foe): 'hit' | 'missed' | 'turned' {
    const { fx, style, mercy, hud } = this.field;
    if (this.doing === 'dead' || this.doing === 'held') return 'missed';
    if (this.away) {
      if (this.doing === 'dodge' && this.since < 0.24) this.field.wellTimed('dodge', by);
      return 'missed';
    }
    const face = Math.abs(this.off(by.x, by.z)) < 1.9;
    if (this.doing === 'guard' && face && h.pale) {
      const [x, z] = [this.x + this.aheadX * 0.6, this.z + this.aheadZ * 0.6];
      if (this.since < PARRY) fx.parry(x, this.y + 1.25, z);
      else fx.sparks(x, this.y + 1.25, z, 16);
      audio.play('clang', { at: this.entity, volume: 0.8, pitch: rng.range(0.95, 1.1) });
      if (this.since < PARRY) {
        this.answer = 0.9;
        this.still = 6;
        this.field.wellTimed('guard', by);
        return 'turned';
      }
      [this.still, this.kx, this.kz] = [4, -this.aheadX * 5, -this.aheadZ * 5];
      this.life = Math.max(1, this.life - h.harm * 0.12 * mercy);
      fx.shake(0.04, 0.15);
      return 'turned';
    }
    this.life -= h.harm * mercy;
    this.field.wasStruck();
    this.glow = 0;
    if (this.body?.mesh) this.body.mesh.visible = true;
    fx.streak(false);
    const [x, z] = [this.x - by.x, this.z - by.z];
    const far = Math.max(0.1, long(x, z));
    this.yaw = bearing(-x, -z);
    fx.hurt(this.x, this.y + 1.2, this.z);
    fx.shake(h.throws ? 0.14 : 0.08, h.throws ? 0.4 : 0.25);
    hud.pain(h.harm);
    style.struck();
    audio.play('hurt', { at: this.entity, volume: 0.8, pitch: rng.range(0.95, 1.05) });
    this.still = h.throws ? 7 : 4;
    if (this.life <= 0) {
      this.life = 0;
      this.begin('dead');
      [this.vx, this.vz, this.kx, this.kz] = [0, 0, (x / far) * 3, (z / far) * 3];
      this.play('down', 1.1, 0.08);
      return 'hit';
    }
    [this.vx, this.vz] = [0, 0];
    [this.kx, this.kz] = [(x / far) * h.push, (z / far) * h.push];
    if (h.throws) {
      this.begin('down');
      this.play('down', 1.7, 0.06);
      if (!this.ground) this.vy = Math.min(this.vy, 0);
    } else {
      this.begin('hurt');
      this.play('hurt', 1.7, 0.05);
      this.safe = 0.35;
    }
    return 'hit';
  }

  /** Something that is nobody's blow hurts him: current, a jet of steam. */
  stung(harm: number, fromX: number, fromZ: number, push = 5): void {
    if (this.doing === 'dead' || this.doing === 'held' || this.away) return;
    const { fx, hud, mercy } = this.field;
    const [x, z] = [this.x - fromX, this.z - fromZ];
    const far = Math.max(0.1, long(x, z));
    this.life -= harm * mercy;
    this.field.wasStruck();
    fx.hurt(this.x, this.y + 1, this.z);
    fx.shake(0.06, 0.2);
    hud.pain(harm);
    audio.play('hurt', { at: this.entity, volume: 0.7 });
    [this.vx, this.vz, this.kx, this.kz] = [0, 0, (x / far) * push, (z / far) * push];
    if (this.life <= 0) {
      this.life = 0;
      this.begin('dead');
      this.play('down', 1.1, 0.08);
      return;
    }
    this.begin('hurt');
    this.play('hurt', 1.7, 0.05);
    this.safe = 0.6;
  }

  private lies(): void {
    [this.vx, this.vz] = [0, 0];
    this.safe = 0.3;
    if (this.clip === 'down') {
      const [wx, wz, want] = this.wish();
      // A quick player is up again at once.
      if (this.since > 0.5 && this.field.pad.want('dodge')) {
        this.dodge(wx, wz, want);
        this.safe = 0.45;
      } else if (this.since > 1.15) this.play('up', 2.6, 0.12, 0.35);
      return;
    }
    if (this.at > 2.4) {
      this.begin('free');
      this.safe = 0.7;
    }
  }

  // ---- how he looks ----

  /** How much he shines at the edge: gathered strength, or the moment after Echo Step. */
  glow = 0;
  private shown = 0;

  private shine(dt: number): void {
    if (this.doing !== 'blow' && this.glow > 0) this.glow = Math.max(0, this.glow - dt * 4);
    const m = this.body?.mesh;
    if (m && Math.abs(this.shown - this.glow) > 0.01) {
      this.shown = this.glow;
      m.glowStrength = this.glow;
    }
  }

  private swung = false;

  private trail(on: boolean): void {
    if (this.swung === on) return;
    this.swung = on;
    const t = this.bar?.trail;
    if (t) t.playing = on;
  }

  /** Shows or hides the bar in his hand. */
  carry(bar: boolean): void {
    this.armed = bar;
    const m = this.bar?.mesh;
    if (m) m.visible = bar;
  }

  /** The bar has broken. He holds one half of it, and the echo of the other half is still there. */
  breaks(): void {
    for (const [name, on] of [
      ['Bar', false],
      ['Half bar', true],
      ['Echo of the bar', true],
    ] as const) {
      const m = this.entity.find(name)?.mesh;
      if (m) m.visible = on;
    }
  }
}

/** What stays of him when he steps out of a moment: it stands there like glass, and ends the blow that he had begun. */
export class Ghost {
  private left = 0;
  private name: MoveName | undefined;
  private at = 0;
  private x = 0;
  private y = 0;
  private z = 0;
  private yaw = 0;
  private readonly met = new Set<object>();

  constructor(
    private readonly entity: Entity | undefined,
    private readonly field: Field,
  ) {}

  /** Where it stands, as long as somebody could take it for him. */
  get there(): boolean {
    return this.left > 0.35;
  }

  get place(): readonly [number, number] {
    return [this.x, this.z];
  }

  stay(hero: Hero, name: MoveName | undefined): void {
    const [e, a] = [this.entity, this.entity?.animation];
    if (!e || !a) return;
    [this.x, this.y, this.z, this.yaw] = [hero.x, hero.y, hero.z, hero.yaw];
    [this.left, this.name, this.at] = [name ? 0.75 : 0.95, name, hero.at];
    this.met.clear();
    e.teleport(this.x, this.y, this.z);
    const me = e.transform3D;
    if (me) me.yaw = this.yaw;
    a.blend = 0;
    if (a.clip === hero.clip) e.playAnimation(hero.clip);
    else a.play(hero.clip);
    a.time = hero.at;
    a.speed = name ? 1.1 : 0;
    const m = e.find('Body')?.mesh;
    if (m) m.visible = true;
  }

  update(dt: number): void {
    if (this.left <= 0) return;
    this.left -= dt;
    const e = this.entity;
    const m = e?.find('Body')?.mesh;
    if (m) m.tint = (0x8fe4ff00 + Math.round(math.clamp(this.left * 1.6, 0, 1) * 200)) >>> 0;
    if (this.left <= 0) {
      if (m) m.visible = false;
      e?.teleport(0, -80, 0);
      return;
    }
    if (!this.name) return;
    this.at += dt * 1.1;
    const move: Move = MOVES[this.name];
    if (!move.hits.some(([a, b]) => this.at >= a - 0.02 && this.at <= b + 0.02)) return;
    const { foes, fx, style, hero } = this.field;
    const blow: Blow = { ...move, name: 'The echo of it', harm: move.harm * 0.8, stop: 3 };
    for (const f of foes) {
      if (this.met.has(f) || !f.solid) continue;
      const [x, z] = [f.x - this.x, f.z - this.z];
      if (long(x, z) - f.radius > move.reach + 0.3 || Math.abs(wrap(bearing(x, z) - this.yaw)) > move.arc + 0.4) continue;
      this.met.add(f);
      if (f.take(blow, hero, this.x, this.z) === 'hit') {
        style.add('The echo of it', 26);
        fx.shake(0.05, 0.16);
      }
    }
  }
}
