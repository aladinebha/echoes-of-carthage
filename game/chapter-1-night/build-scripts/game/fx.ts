import { type Entity, math, world } from 'retro32';
import { smooth } from './kit';
import type { Blow } from './moves';

/** All things of a kind that the scene keeps ready: `Spark 1`, `Spark 2` and so on. */
function some(name: string): Entity[] {
  const all: Entity[] = [];
  for (let i = 1; i < 20; i += 1) {
    const e = world.find(`${name} ${i}`);
    if (!e) break;
    all.push(e);
  }
  return all;
}

interface Lasting {
  readonly entity: Entity;
  t: number;
  long: number;
  size: number;
  strength: number;
  tint: number;
}

const AWAY = -80;

/** What is seen when something lands: sparks, silt, rings on the ground, a flash. Everything is there from the beginning and is only used again. */
export class Effects {
  private readonly pools = new Map<string, { all: Entity[]; next: number }>();
  private readonly rings: Lasting[] = [];
  private readonly lamps: Lasting[] = [];
  private readonly tail = world.find('Streak');
  /** Which way the camera looks: cards of light turn to it. */
  face = 0;

  private take(name: string): Entity | undefined {
    let p = this.pools.get(name);
    if (!p) {
      p = { all: some(name), next: 0 };
      this.pools.set(name, p);
    }
    const e = p.all[p.next];
    p.next = p.all.length ? (p.next + 1) % p.all.length : 0;
    return e;
  }

  private burst(name: string, x: number, y: number, z: number, count: number): void {
    const e = this.take(name);
    e?.teleport(x, y, z);
    e?.burst(count);
  }

  /** Iron on iron, iron on glass. */
  sparks(x: number, y: number, z: number, count: number): void {
    this.burst('Spark', x, y, z, count);
    this.flash(x, y, z, 0xffd9a0ff, 1.8, 0.12);
  }

  /** What comes out of a figure of silt: water and mud. */
  silt(x: number, y: number, z: number, count: number): void {
    this.burst('Silt', x, y, z, count);
  }

  /** Splinters of an echo. */
  glass(x: number, y: number, z: number, count: number): void {
    this.burst('Glass', x, y, z, count);
  }

  dust(x: number, y: number, z: number, count: number): void {
    this.burst('Dust', x, y + 0.05, z, count);
  }

  water(x: number, y: number, z: number, count: number): void {
    this.burst('Water', x, y, z, count);
    if (count > 20) this.splash(x, y, z, count > 28 ? 1.5 : 1);
  }

  hurt(x: number, y: number, z: number): void {
    this.burst('Spark', x, y, z, 10);
    this.flash(x, y, z, 0xff9a80ff, 0.9, 0.14);
  }

  /** The mark of a blow that has landed: a short star of light. */
  star(x: number, y: number, z: number, size: number, tint: number): void {
    const e = this.take('Star');
    if (!e) return;
    this.last(this.rings, e, x, y, z, 0.17, size, 1, tint);
    const t = e.transform3D;
    if (t) t.yaw = this.face;
  }

  /** The lamp in the hand of mud burns for the next second and a half. */
  lamp(x: number, y: number, z: number): void {
    world.effect('fx-lamp', { x, y, z });
  }

  /** It goes out for good. */
  outs(x: number, y: number, z: number): void {
    world.effect('fx-lights-out', { x, y, z });
    this.flash(x, y, z, 0xff9a50ff, 2.4, 0.35);
  }

  /** Somebody pulls himself out over the edge of a hole. */
  climbs(x: number, y: number, z: number): void {
    world.effect('fx-climb', { x, y, z });
  }

  /** Electricity that jumps. */
  arc(x: number, y: number, z: number, size = 1): void {
    world.effect('fx-volt', { x, y, z }, { size });
    this.flash(x, y, z, 0x9cc8ffff, 2.6, 0.16);
  }

  /** Water that something falls into. */
  splash(x: number, y: number, z: number, size = 1): void {
    world.effect('fx-splash', { x, y, z }, { size });
  }

  /** Feet that push off hard, or land. */
  kicks(x: number, y: number, z: number, size = 1): void {
    world.effect('fx-kick-up', { x, y: y + 0.05, z }, { size });
  }

  /** The chamber wakes round him. */
  awakens(x: number, y: number, z: number, size = 1): void {
    world.effect('fx-awakens', { x, y, z }, { size });
  }

  /** A blow that lands, in the colour of what it meets. */
  hit(x: number, y: number, z: number, heavy: boolean, color: string): void {
    world.effect(heavy ? 'fx-hit-heavy' : 'fx-hit-light', { x, y, z }, { color, size: heavy ? 0.85 : 1 });
    this.flash(x, y, z, 0xffe0b0ff, heavy ? 0.8 : 0.4, heavy ? 0.12 : 0.08);
  }

  /** The arc of light of a heavy blow, turned as the bar goes. */
  slash(x: number, y: number, z: number, yaw: number, pitch: number, roll: number, size: number, color: string): void {
    world.effect('fx-slash', { x, y, z }, { yaw, pitch, roll, size, color });
  }

  /** The spear of light of a thrust. */
  pierce(x: number, y: number, z: number, yaw: number, color: string): void {
    world.effect('fx-pierce', { x, y, z }, { yaw, color });
  }

  /** What a blow knocks out of somebody flies on the way that the blow went. */
  sprays(x: number, y: number, z: number, yaw: number, blow: Blow, color: string): void {
    const pitch = blow.kind === 'launch' ? 0.95 : blow.kind === 'slam' ? -0.7 : 0;
    world.effect('fx-spray', { x, y, z }, { yaw, pitch, color, size: blow.kind === 'light' ? 0.8 : 1.25 });
  }

  /** Somebody is about to strike. Pale: it can be turned aside. Red: it cannot. */
  warns(x: number, y: number, z: number, pale: boolean): void {
    world.effect('fx-warn', { x, y, z }, { color: pale ? '#e8f4ff' : '#ff4a34', size: pale ? 0.8 : 1.15 });
    this.flash(x, y, z, pale ? 0xdcecffff : 0xff4a30ff, pale ? 0.7 : 1.6, 0.3);
  }

  /** Iron that is met by iron in the right moment. */
  parry(x: number, y: number, z: number): void {
    world.effect('fx-parry', { x, y, z });
    this.flash(x, y, z, 0xffe0a0ff, 1.8, 0.18);
  }

  /** Nothing holds the mud together any more. */
  apart(x: number, y: number, z: number, size = 1): void {
    world.effect('fx-fall-apart', { x, y, z }, { size });
  }

  shatters(x: number, y: number, z: number): void {
    world.effect('fx-shatter', { x, y, z });
    this.flash(x, y, z, 0xa8ecffff, 2, 0.25);
  }

  /** What stays where he was when he steps out of a moment, and where he comes back. */
  steps(x: number, y: number, z: number, size = 1): void {
    world.effect('fx-echo-step', { x, y: y + 0.02, z }, { size });
  }

  /** The ground breaks open. */
  opens(x: number, y: number, z: number): void {
    world.effect('fx-mouth', { x, y, z });
    this.flash(x, y + 1, z, 0xff5a30ff, 2, 0.7);
  }

  /** Something very heavy comes down. */
  quake(x: number, y: number, z: number, size = 1): void {
    world.effect('fx-quake', { x, y, z }, { size });
  }

  /** A ring that runs over the ground. */
  ring(x: number, y: number, z: number, size: number, tint: number, seconds: number): void {
    const e = this.take('Ring');
    if (e) this.last(this.rings, e, x, y, z, seconds, size, 1, tint);
  }

  /** Light for a moment. */
  flash(x: number, y: number, z: number, color: number, strength: number, seconds: number): void {
    const e = this.take('Flash');
    if (!e) return;
    this.last(this.lamps, e, x, y, z, seconds, 1, strength, color);
    const l = e.light;
    if (l) l.color = color;
  }

  private last(list: Lasting[], entity: Entity, x: number, y: number, z: number, long: number, size: number, strength: number, tint: number): void {
    entity.teleport(x, y, z);
    const had = list.find((l) => l.entity.equals(entity));
    if (had) [had.t, had.long, had.size, had.strength, had.tint] = [0, long, size, strength, tint];
    else list.push({ entity, t: 0, long, size, strength, tint });
  }

  /** Time stretches: for a moment the picture is colder, and dark at the edges. */
  stretch(): void {
    this.cold = 1;
  }

  private cold = 0;
  private wasCold = 0;
  private edges = -1;

  private chill(dt: number): void {
    if (this.edges < 0) this.edges = world.look.vignette;
    this.cold = Math.max(0, this.cold - dt * 6);
    const c = smooth(this.cold);
    if (c === this.wasCold) return;
    this.wasCold = c;
    const look = world.look;
    look.vignette = this.edges + (0.7 - this.edges) * c;
    look.fadeColor = 0x3f8fd0ff;
    look.fade = c * 0.07;
  }

  shake(strength: number, seconds: number): void {
    world.shake(strength, seconds);
  }

  /** The line of light that he draws when he steps out of a moment. */
  streak(on: boolean): void {
    const t = this.tail?.trail;
    if (t) t.playing = on;
  }

  /** The streak goes where he goes. */
  follow(x: number, y: number, z: number): void {
    const t = this.tail?.transform3D;
    if (t) [t.x, t.y, t.z] = [x, y, z];
  }

  update(dt: number): void {
    this.chill(dt);
    for (const r of this.rings) {
      if (r.t >= r.long) continue;
      r.t += dt;
      const [t, m] = [r.entity.transform3D, r.entity.mesh];
      if (!t || !m) continue;
      if (r.t >= r.long) {
        r.entity.teleport(0, AWAY, 0);
        continue;
      }
      const on = r.t / r.long;
      const s = r.size * (0.25 + 0.75 * math.sqrt(on));
      [t.scaleX, t.scaleY, t.scaleZ] = [s, s, s];
      m.tint = ((r.tint & 0xffffff00) | Math.round((r.tint & 0xff) * (1 - smooth(on)))) >>> 0;
    }
    for (const l of this.lamps) {
      if (l.t >= l.long) continue;
      l.t += dt;
      const lamp = l.entity.light;
      if (lamp) lamp.intensity = l.t >= l.long ? 0 : l.strength * (1 - l.t / l.long);
      if (l.t >= l.long) l.entity.teleport(0, AWAY, 0);
    }
  }
}
