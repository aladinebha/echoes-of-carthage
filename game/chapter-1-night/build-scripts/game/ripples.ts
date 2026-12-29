import { type Effect, type Entity, math, physics, world } from 'retro32';
import type { Field } from './field';
import { long, smooth } from './kit';

/** A wave over the floor: how fast it runs, how far, how high it is, and what it does to him. */
export interface Ripple {
  readonly speed: number;
  readonly far: number;
  readonly high: number;
  readonly harm: number;
  /** Red ones are too high to jump. */
  readonly red: boolean;
}

interface Running {
  readonly entity: Entity;
  readonly as: Ripple;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  r: number;
  met: boolean;
  readonly spray: Effect | undefined;
}

/** The low wave: whoever jumps is over it. The high one: only a dodge or Echo Step gets through. */
export const LOW: Ripple = { speed: 9, far: 21, high: 0.55, harm: 9, red: false };
export const HIGH: Ripple = { speed: 8, far: 22, high: 2.1, harm: 16, red: true };

/** Waves that run away from a place in rings, one after the other. */
export class Ripples {
  private readonly free: Entity[] = [];
  private all: Running[] = [];

  constructor(private readonly field: Field) {
    for (let i = 1; i < 12; i += 1) {
      const e = world.find(`Wave ${i} light`);
      if (e) this.free.push(e);
    }
  }

  send(x: number, y: number, z: number, as: Ripple, from = 0.4): void {
    const entity = this.free.pop();
    if (!entity) return;
    physics.blast({ x, y: y + 0.1, z }, 6, as.red ? 9 : 6, 0.6);
    // What stands up over it: foam, or fire.
    const spray =
      as.far > 12 ? world.effect(as.red ? 'fx-wave-high' : 'fx-wave', { x, y, z }, { speed: as.speed / 9, color: as.red ? '#ff6a44' : '#a4dcff' }) : undefined;
    this.all.push({ entity, as, x, y, z, r: from, met: false, spray });
  }

  /** Ends them all at once. */
  clear(): void {
    for (const w of this.all) {
      this.rests(w.entity);
      w.spray?.stop();
    }
    this.all = [];
  }

  /** The next one that reaches him. */
  get next(): { readonly soon: number; readonly high: boolean } | undefined {
    const { hero } = this.field;
    let best: { soon: number; high: boolean } | undefined;
    for (const w of this.all) {
      if (w.met || hero.y > w.y + w.as.high) continue;
      const soon = (long(hero.x - w.x, hero.z - w.z) - w.r) / w.as.speed;
      if (soon > -0.05 && (!best || soon < best.soon)) best = { soon, high: w.as.red };
    }
    return best;
  }

  private rests(e: Entity): void {
    const m = e.mesh;
    if (m) m.visible = false;
    e.teleport(0, -80, 0);
    this.free.push(e);
  }

  update(dt: number): void {
    if (this.all.length === 0) return;
    const { hero } = this.field;
    for (const w of this.all) {
      const { as } = w;
      const was = w.r;
      w.r += as.speed * dt;
      const [t, m] = [w.entity.transform3D, w.entity.mesh];
      const much = Math.min(1, w.r / 1.4) * (1 - smooth((w.r - as.far + 3) / 3));
      if (t) [t.x, t.y, t.z, t.scaleX, t.scaleY, t.scaleZ] = [w.x, w.y, w.z, w.r, as.high * (0.6 + 0.4 * much) * 1.25, w.r];
      if (m) [m.visible, m.tint] = [true, ((as.red ? 0xff553800 : 0x8fdcff00) + Math.round(math.clamp(much, 0, 1) * 235)) >>> 0];
      if (w.met) continue;
      const far = long(hero.x - w.x, hero.z - w.z);
      if (far > w.r + 0.3 || far < was - 0.3) continue;
      // It is where he is. Whoever is over it, or not quite here, is not met.
      if (hero.y > w.y + as.high * 0.85) {
        if (!hero.ground) this.passed(w, 'Over it', 10);
        continue;
      }
      if (hero.doing === 'step' || hero.doing === 'dodge') {
        this.passed(w, hero.doing === 'step' ? 'Through the wave' : 'Under the wave', hero.doing === 'step' ? 30 : 18);
        continue;
      }
      w.met = true;
      if (hero.up) hero.stung(as.harm, w.x, w.z, as.red ? 9 : 5);
    }
    for (const w of this.all) if (w.r >= w.as.far) this.rests(w.entity);
    this.all = this.all.filter((w) => w.r < w.as.far);
  }

  /** He has got past it. */
  private passed(w: Running, how: string, worth: number): void {
    w.met = true;
    this.field.style.add(how, worth);
  }
}
