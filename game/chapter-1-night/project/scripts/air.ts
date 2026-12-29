import { audio, type Effect, math, type PlayingSound, rng, type Vec3, world } from 'retro32';
import { long } from './kit';

/** What the rain does. It falls. Where a lamp of Carthage burns it stands still. Where the night is wrong altogether it goes back up. */
export type Rain = 'falls' | 'hangs' | 'rises' | 'none';

const RAIN = { falls: 'fx-rain', hangs: '', rises: 'fx-rain-rises', none: '' } as const;
/** Drops that stand in the air stay where they are: every eight metres of the ground have their own. */
const TILE = 8;

/**
 * What is in the air wherever he goes. It comes into being around the place that the camera looks at and stays where it came into being, so that one walks
 * through it.
 */
export class Air {
  private readonly all = new Map<string, Effect>();
  private readonly still = new Map<string, Effect>();
  private rains: Rain = 'none';
  private others: readonly string[] = [];
  private sound: PlayingSound | undefined;
  /** Seconds between two drops from the ceiling, about. 0: it is dry. */
  drips = 0;
  private nextDrip = 1;
  private readonly lands: { at: Vec3; soon: number }[] = [];
  x = 0;
  y = 0;
  z = 0;

  /** Everything but the rain, by the names of the effects. */
  has(...names: readonly string[]): void {
    this.others = names;
  }

  get rain(): Rain {
    return this.rains;
  }

  set rain(how: Rain) {
    if (how === this.rains) return;
    const was = this.rains;
    this.rains = how;
    // Time stops, and goes on, between two pictures. Nothing fades.
    this.drops(RAIN[was]);
    this.stands();
    this.sound?.stop(how === 'hangs' ? 0.04 : 0.6);
    this.sound = undefined;
    if (how === 'falls') this.sound = audio.play('rain', { loop: true, volume: 0.42, fade: was === 'none' ? 2 : 0.9 });
    if (was === 'hangs' && how === 'falls') {
      world.effect('fx-rain-falls', this);
      audio.play('rain-falls', { volume: 0.9 });
    }
  }

  private drops(name: string): void {
    this.all.get(name)?.stop();
    this.all.delete(name);
  }

  /** Water finds its way through every ceiling. One hears where it lands. */
  private drop(dt: number): void {
    this.nextDrip -= dt;
    if (this.nextDrip <= 0) {
      this.nextDrip = this.drips * rng.range(0.5, 1.5);
      const [far, way] = [rng.range(1.2, 6.5), rng.range(-math.PI, math.PI)];
      const at = { x: this.x + math.sin(way) * far, y: this.y, z: this.z + math.cos(way) * far };
      world.effect('fx-drip', at);
      this.lands.push({ at, soon: 0.6 });
    }
    for (const d of [...this.lands]) {
      d.soon -= dt;
      if (d.soon > 0) continue;
      this.lands.splice(this.lands.indexOf(d), 1);
      audio.play('drip', { at: d.at, volume: rng.range(0.25, 0.6), pitch: rng.range(0.85, 1.25), near: 2, far: 14 });
    }
  }

  /** (x, y, z) is the ground at which the camera looks. */
  update(dt: number, x: number, y: number, z: number): void {
    // The camera looks at another place from one picture to the next: there it is full, too.
    const cut = long(x - this.x, z - this.z) > 5;
    [this.x, this.y, this.z] = [x, y, z];
    const wanted = [RAIN[this.rains], ...this.others].filter((n) => n !== '');
    for (const [name, e] of this.all) {
      // So many blows at once that it had to make room: it begins again.
      if (!e.exists) {
        this.all.delete(name);
        continue;
      }
      if (wanted.includes(name) && !cut) e.move(this);
      else if (cut) this.drops(name);
      else {
        e.end();
        this.all.delete(name);
      }
    }
    for (const name of wanted) if (!this.all.has(name)) this.all.set(name, world.effect(name, this));
    this.stands();
    if (this.drips > 0) this.drop(dt);
  }

  /** The drops that stand still, around the place at which the camera looks. */
  private stands(): void {
    const on = this.rains === 'hangs';
    const [i, j] = [Math.floor(this.x / TILE), Math.floor(this.z / TILE)];
    const near = new Set<string>();
    for (let a = i - 1; on && a <= i + 1; a += 1) {
      for (let b = j - 1; b <= j + 1; b += 1) {
        const k = `${a} ${b}`;
        near.add(k);
        if (!this.still.get(k)?.exists) this.still.set(k, world.effect('fx-rain-hangs', { x: (a + 0.5) * TILE, y: this.y, z: (b + 0.5) * TILE }));
      }
    }
    for (const [k, e] of this.still) {
      if (near.has(k)) continue;
      e.stop();
      this.still.delete(k);
    }
  }
}
