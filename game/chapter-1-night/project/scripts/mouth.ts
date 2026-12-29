import { audio, type Entity, math, rng } from 'retro32';
import type { Body } from './body';
import type { Field, Thing } from './field';
import type { Foe } from './foe';
import { bearing, long, smooth, type Tale } from './kit';
import type { Blow } from './moves';
import type { Silt } from './silt';

/** What the lamp stands. A light blow has about 10, a heavy one about 30. */
const LAMP = 34;

/**
 * Where they come out of the ground: a broken hole, and in it an arm of mud that holds up a burning lamp from Carthage. As long as the lamp burns, one after
 * the other climbs out towards it. Without the light they do not find the way, and what is still in the hole sinks back.
 */
export class Mouth implements Thing {
  readonly x: number;
  readonly z: number;
  readonly radius = 0.85;
  doing: 'shut' | 'opens' | 'burns' | 'ducks' | 'broken' = 'shut';
  private since = 0;
  private life = LAMP;
  private who = '';
  private most = 2;
  private quiet = 0;
  /** How often the lamp has to be struck down until it breaks. Before that the arm pulls it back into the hole for a while. */
  private stages = 1;
  private shaken = 0;
  /** Until the flame is lit anew: one of its effects is a second and a half long. */
  private flares = 0;
  /** They come only when somebody lets them: with a stroke of the pump, say. */
  paced = false;
  private readonly arm: Entity | undefined;
  private readonly lamp: Entity | undefined;
  private readonly flame: Entity | undefined;
  private readonly light: Entity | undefined;
  private readonly smoke: Entity | undefined;

  constructor(
    readonly entity: Entity,
    private readonly field: Field & { readonly standing: number },
    /** Water that stands near it: the ones of glass get up out of that. */
    private readonly pools: readonly (readonly [number, number])[] = [],
  ) {
    const t = entity.transform3D;
    [this.x, this.z] = [t?.x ?? 0, t?.z ?? 0];
    [this.arm, this.lamp, this.flame] = [entity.find('Arm'), entity.find('Lamp'), entity.find('Flame')];
    [this.light, this.smoke] = [entity.find('Mouth light'), entity.find('Mouth smoke')];
    this.shows(0);
    this.burns(0);
    if (t) t.y = -3;
  }

  /** The lamp can be struck. */
  get ready(): boolean {
    return this.doing === 'burns';
  }

  /** Its lamp burns, or is about to: around it the night stands still. */
  get holds(): boolean {
    return this.doing !== 'shut' && this.doing !== 'broken';
  }

  /** Nothing comes out of it any more. */
  get over(): boolean {
    return this.doing === 'broken';
  }

  /** How many are still down there. */
  get left(): number {
    return this.who.length;
  }

  /** The ground breaks here. The letters say who is down there, in the order in which they come. */
  opens(who: string, most: number, stages = 1): void {
    const { fx } = this.field;
    [this.doing, this.since, this.who, this.most, this.life, this.quiet, this.stages] = ['opens', 0, who, most, LAMP, 0.7, stages];
    const t = this.entity.transform3D;
    if (t) t.y = 0;
    fx.shake(0.14, 0.5);
    fx.opens(this.x, 0.02, this.z);
    fx.silt(this.x, 0.2, this.z, 24);
    audio.play('crash', { at: { x: this.x, y: 0.5, z: this.z }, volume: 0.8, pitch: 0.85 });
  }

  /** It lies there, dark and empty, from the beginning: he has been here before. */
  lies(): void {
    const t = this.entity.transform3D;
    if (t) t.y = 0;
    [this.doing, this.who] = ['broken', ''];
    this.shows(0);
    this.burns(0);
  }

  private shows(much: number): void {
    for (const e of [this.arm, this.lamp, this.flame]) if (e?.mesh) e.mesh.visible = much > 0.02;
    const t = this.arm?.transform3D;
    if (t) t.scaleY = Math.max(0.02, much);
    const l = this.lamp?.transform3D;
    if (l) l.y = 1.27 * much;
    const f = this.flame?.transform3D;
    if (f) f.y = 1.27 * much;
  }

  private burns(much: number): void {
    const l = this.light?.light;
    if (l) l.intensity = much * 0.85;
    const m = this.flame?.mesh;
    if (m) m.glowStrength = much * 1.8;
    const p = this.smoke?.particles;
    if (p) p.playing = false;
  }

  struck(blow: Blow, by: Body): void {
    const { fx, style } = this.field;
    this.life -= blow.harm;
    this.shaken = 0.3;
    fx.sparks(this.x, 1.35, this.z, 12);
    fx.silt(this.x, 0.9, this.z, 12);
    audio.play('hit-heavy', { at: this.entity, volume: 0.7, pitch: 1.3 });
    if (this.life > 0) return;
    if (this.stages > 1) {
      // It is only pulled down, and whoever is next to the hole comes out at once.
      [this.stages, this.life, this.doing, this.since] = [this.stages - 1, LAMP, 'ducks', 0];
      fx.ring(this.x, 0.1, this.z, 3.4, 0xffb060c0, 0.4);
      audio.play('sink', { at: this.entity, volume: 0.7 });
      style.add('Lamp down', 25);
      return;
    }
    this.breaks();
    style.add('Lights out', 55);
    fx.shake(0.12, 0.35);
    fx.ring(this.x, 0.1, this.z, 5, 0xffb060d0, 0.5);
    // Whoever stands next to it when the light goes out loses the ground under the feet.
    for (const f of this.field.foes) if (f.solid && long(f.x - this.x, f.z - this.z) < 3.6 && by) f.stun(1.6);
  }

  /** The light is gone. */
  breaks(): void {
    if (this.doing === 'broken' || this.doing === 'shut') return;
    [this.doing, this.since, this.who] = ['broken', 0, ''];
    this.field.fx.outs(this.x, 1.4, this.z);
    audio.play('shatter', { at: this.entity, volume: 0.9, pitch: 0.8 });
    audio.play('sink', { at: this.entity, volume: 0.8, pitch: 0.7 });
    if (this.lamp?.mesh) this.lamp.mesh.visible = false;
    if (this.flame?.mesh) this.flame.mesh.visible = false;
    this.burns(0);
  }

  private forced(): void {
    const was = this.doing;
    this.doing = 'burns';
    this.lets();
    this.doing = was;
  }

  /** The side of the hole on which nobody stands, as near as can be to the way to him. */
  private free(yaw: number): number {
    let best = yaw;
    let most = -9;
    for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
      const to = yaw + turn + rng.range(-0.2, 0.2);
      const [x, z] = [this.x - math.sin(to) * 1.3, this.z - math.cos(to) * 1.3];
      let room = 1.6;
      for (const b of [this.field.hero, ...this.field.foes])
        if (b === this.field.hero || ('solid' in b && b.solid)) room = Math.min(room, long(b.x - x, b.z - z));
      const worth = room - Math.abs(turn) * 0.3;
      if (worth > most) [best, most] = [to, worth];
    }
    return best;
  }

  /** The next one comes out now, if there is room. */
  lets(): boolean {
    const { foes, hero, fx } = this.field;
    const kind = this.who[0];
    if (this.doing !== 'burns' || !kind || this.field.standing >= this.most) return false;
    const f = foes.find((q: Foe) => (q.doing === 'asleep' || q.doing === 'gone') && q.letter === kind);
    if (!f) return false;
    this.who = this.who.slice(1);
    const yaw = bearing(hero.x - this.x, hero.z - this.z);
    if (kind === 's') (f as Silt).climbs(this.x, this.z, this.free(yaw), 0.95);
    else if (kind === 'w') {
      // A flame of the lamp that flies off by itself.
      f.wake(this.x - math.sin(yaw) * 0.9, this.z - math.cos(yaw) * 0.9);
      fx.sparks(this.x, 1.5, this.z, 20);
    } else {
      const p = [...this.pools].sort((a, b) => long(a[0] - this.x, a[1] - this.z) - long(b[0] - this.x, b[1] - this.z));
      const at = p.find(([x, z]) => long(x - hero.x, z - hero.z) > 2.4) ?? [this.x - math.sin(yaw) * 1.6, this.z - math.cos(yaw) * 1.6];
      f.wake(at[0], at[1]);
    }
    return true;
  }

  update(dt: number): void {
    if (this.doing === 'shut') return;
    this.since += dt;
    this.shaken = Math.max(0, this.shaken - dt);
    if (this.doing === 'opens') {
      this.shows(smooth((this.since - 0.35) / 0.8));
      this.burns(smooth((this.since - 0.7) / 0.5));
      if (this.since > 1.2) [this.doing, this.since] = ['burns', 0];
    } else if (this.doing === 'burns') {
      this.burns(0.85 + 0.12 * math.sin(this.since * 11) + 0.08 * math.sin(this.since * 23));
      this.quiet -= dt;
      if (!this.paced && this.quiet <= 0 && this.lets()) this.quiet = rng.range(1.6, 2.4);
      // Nobody is left down there: it burns down, and the arm falls apart.
      if (this.who === '' && this.field.standing === 0 && this.since > 2) this.breaks();
    } else if (this.doing === 'ducks') {
      const back = this.since > 5 || (this.since > 2.2 && this.field.standing < 1);
      this.shows(1 - smooth(this.since / 0.45));
      this.burns(0.35 * (0.7 + 0.3 * math.sin(this.since * 9)));
      if (this.since > 0.6 && this.since - dt <= 0.6) this.forced();
      if (this.since > 1.5 && this.since - dt <= 1.5) this.forced();
      if (back) [this.doing, this.since] = ['opens', 0.35];
    } else if (this.since < 1.2) {
      const m = this.arm?.mesh;
      if (m) m.visible = this.since < 0.9;
      const t = this.arm?.transform3D;
      if (t) t.scaleY = Math.max(0.02, 1 - smooth(this.since / 0.9));
    }
    this.flares -= dt;
    if (this.flares <= 0 && this.doing === 'burns' && long(this.field.hero.x - this.x, this.field.hero.z - this.z) < 38) {
      this.flares = 1.35;
      const yaw = this.entity.transform3D?.yaw ?? 0;
      this.field.fx.lamp(this.x + 0.16 * math.cos(yaw), 1.44, this.z - 0.16 * math.sin(yaw));
    }
    const a = this.arm?.transform3D;
    if (a) a.x = this.shaken > 0 ? math.sin(this.since * 60) * 0.05 * (this.shaken / 0.3) : 0;
    if (this.doing === 'broken') return;
    // Nobody walks through it.
    for (const b of [this.field.hero, ...this.field.foes]) {
      if ('solid' in b && !b.solid) continue;
      const [x, z] = [b.x - this.x, b.z - this.z];
      const [far, want] = [long(x, z), this.radius + b.radius - (b === this.field.hero ? 0.2 : 0)];
      if (far < want && far > 0.01 && b.y < 1.2) {
        b.asideX += (x / far) * (want - far) * 0.8;
        b.asideZ += (z / far) * (want - far) * 0.8;
      }
    }
  }
}

/** Until all of these are out and nobody of them is left. */
export function* shut(stage: { readonly standing: number }, mouths: readonly Mouth[]): Tale {
  while (mouths.some((m) => !m.over) || stage.standing > 0) yield;
}
