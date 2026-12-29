import { audio, math, world } from 'retro32';
import { CARDS } from './cards';
import { Friend } from './friend';
import { GlassEcho } from './glass';
import { Herald } from './herald';
import { bearing, before, long, PI, smooth, type Tale, until, wait } from './kit';
import { Mouth } from './mouth';
import { Ripples } from './ripples';
import { Silt } from './silt';
import { Stage } from './stage';
import { Waters } from './street';
import { VOICES } from './voices-gate';
import { type Shot, shotsOf, Wisp } from './wisp';

/** Bab el Bhar on the map: the middle of its passage, and how it is turned. The avenue lies before it, towards smaller z. */
const BAB = { x: -10.1, z: 610.5, yaw: -0.2513, sin: -0.2487, cos: 0.9686 } as const;
/** A place in the metres of the gate: u goes to the south, v to the west. */
const gate = (u: number, v: number): readonly [number, number] => [BAB.x + u * BAB.cos + v * BAB.sin, BAB.z - u * BAB.sin + v * BAB.cos];
/** The middle of the black water in the square behind it. */
const WATER = gate(0, 17.2);
/** The piece of Avenue de France that the water closes, and the square in front of the gate. */
const STREET = { west: -18.2, east: 6, north: 436.6, south: 497.4 } as const;
const SQUARE = { west: -18.6, east: 7.4, north: 574, south: 603.8 } as const;
const CHECKS = ['', 'france', 'gate'] as const;
const LIFE = 1500;

/** Past the cathedral, through the arcades, to the gate of the sea. Somebody stands in it, and knocks. */
export default class Gate extends Stage {
  protected override readonly voices = VOICES;
  private rania!: Friend;
  private herald!: Herald;
  private ripples!: Ripples;
  private mouths: Mouth[] = [];
  private shots: Shot[] = [];
  private water!: Waters;
  private where: 'open' | 'street' | 'square' = 'open';
  /** How much more the light in the arch burns, after a stroke. */
  private stroke = 0;

  protected ready(): void {
    this.can = { launch: false, echo: false, climb: false };
    this.shots = shotsOf(this);
    const [r, h] = [world.find('Rania'), world.find('The Crimson Herald')];
    if (!r || !h) throw new Error('Rania or the Herald is not here');
    this.rania = new Friend(r);
    this.rania.look = this.hero;
    this.ripples = new Ripples(this);
    this.herald = new Herald(h, this, { channels: [], ripples: this.ripples, spared: this.rania }, LIFE);
    for (let i = 1; i < 8; i += 1) {
      const [s, g, w, m] = [world.find(`Siltbound ${i}`), world.find(`Glass Echo ${i}`), world.find(`Echo Wisp ${i}`), world.find(`Mouth ${i}`)];
      if (s) this.foes.push(new Silt(s, this));
      if (g) this.foes.push(new GlassEcho(g, this));
      if (w) this.foes.push(new Wisp(w, this, this.shots));
      if (m) this.mouths.push(new Mouth(m, this, POOLS));
    }
    this.foes.push(this.herald);
    this.things = [...this.shots, ...this.mouths];
    this.water = new Waters('Water wall');
    this.water.much = 0;
    audio.ambience('air-street', { fade: 2, volume: 0.5 });
  }

  override inside(x: number, z: number, radius: number): readonly [number, number] {
    const keep = (v: number, a: number, b: number): number => Math.min(b - radius, Math.max(a + radius, v));
    if (this.where === 'street') return [keep(x, STREET.west, STREET.east), keep(z, STREET.north, STREET.south)];
    if (this.where === 'square') return [keep(x, SQUARE.west, SQUARE.east), keep(z, SQUARE.north, SQUARE.south)];
    if (z < 346) return [keep(x, -33, 24), keep(z, 206, 700)];
    if (z < 504.6) return [keep(x, -21.4, 9.2), keep(z, 206, 604)];
    return [keep(x, -24.6, z > 507 && z < 535.6 ? 6.8 : 12.2), keep(z, 206, 610)]; // the houses stand further back here
  }

  protected override always(dt: number): void {
    for (const m of this.mouths) m.update(dt);
    for (const s of this.shots) s.update(dt);
    this.water.update(dt, this.eye.place, this.hero);
    this.air.rain = 'rises';
    this.ripples.update(dt);
    this.rania.update(dt, this.eye);
    const l = world.find('Red light of the gate')?.light;
    this.stroke = Math.max(0, this.stroke - dt * 2.6);
    if (l) l.intensity = 1.7 + 0.3 * math.sin(this.clock * 1.7) + 0.18 * math.sin(this.clock * 5.1) + this.stroke;
  }

  protected *tale(): Tale {
    const { hero, rania } = this;
    const from = Math.max(0, CHECKS.indexOf(this.check as (typeof CHECKS)[number]));
    const [x, z] = (
      [
        [-1, 214],
        [-4, 352],
        [-7, 540],
      ] as const
    )[from] ?? [-1, 214];
    hero.carry(true);
    hero.put(x, 0.06, z, PI);
    rania.put(x + 1.3, 0, z - 0.6, PI);
    rania.follows(hero);
    this.eye.settle(PI, 0.1);
    this.run(this.dawn(1));
    yield* wait(0.6);
    if (from === 0) yield* this.square();
    if (from <= 1) yield* this.france();
    yield* this.gate();
  }

  /** Where nothing comes out of the ground, one can look at what stands there. */
  private *square(): Tale {
    const { hero, rania, hud } = this;
    const card = CARDS.find((c) => c.id === 'cathedral');
    if (card) this.card(card);
    hud.task('Follow the knocking to the old gate', 8);
    this.chat(
      ['Rania', 'Look at the sky.'],
      ['Youssef', "That's not the sun. It set hours ago."],
      ['Rania', "It's right above Bab el Bhar."],
      ['Youssef', "And the rain's falling up."],
      ['Rania', 'I noticed.'],
    );
    yield* until(() => hero.z > 276);
    yield* until(() => !hud.talking);
    this.chat(
      ['Rania', 'Ibn Khaldun. Born right here in Tunis, in 1332.'],
      ['Youssef', 'Did he write anything about nights like this?'],
      ['Rania', 'He wrote that past and future are like two drops of water.'],
      ['Youssef', "That's comforting."],
    );
    hud.task('A radio on the building site: answer it', 8);
    yield* this.reach({ x: -28.9, y: 0, z: 296.2, near: 1.7, prompt: 'Answer the radio' });
    this.faces(-29.8, 297.4);
    hero.hold('calm');
    rania.goes(-27.4, 295.2);
    rania.look = { x: -29.8, z: 297.4 };
    audio.play('spark', { volume: 0.4, pitch: 1.4 });
    yield* this.talk(
      ['The radio', 'Site four! Who switched off the pump?'],
      ['Youssef', "You should've seen what it was pumping!"],
      ['The radio', 'Who is this?'],
      ['Rania', "Nader? It's Rania. Hatem's daughter."],
    );
    yield* this.talk(
      ['The radio', 'Rania. Go home. Is your brother with you?'],
      ['Rania', 'Why?'],
      ['The radio', 'Keep the boy away from it. Whatever happens.'],
    );
    audio.play('lock', { volume: 0.5 });
    yield* this.talk(
      ['Youssef', 'The boy is eighteen. And he can hear you.'],
      ['Rania', 'He was with Dad that night. He ran away.'],
      ['Youssef', 'From what?'],
      ['Rania', "From the place we're going to."],
    );
    rania.look = hero;
    hero.release();
    rania.follows(hero);
    this.offers = this.offers.filter((o) => o.prompt !== 'Look around');
    hud.task('Through Avenue de France, to the gate', 8);
    yield* this.reach({ x: -5, y: 0, z: 352, near: 7, prompt: '', passed: () => hero.z > 346 });
    this.keep('france');
  }

  /** The arcades. They are waited for. */
  private *france(): Tale {
    const { hero, rania, hud } = this;
    const [a, b, c] = this.mouths;
    this.chat(['Rania', 'Avenue de France. The gate is right after this.'], ['Youssef', 'And the shops are still open. Of course they are.']);
    yield* this.reach({ x: -6, y: 0, z: 446, near: 6, prompt: '', passed: () => hero.z > 441 });
    this.where = 'street';
    rania.goes(-19.6, 449, true);
    this.run(this.flows(1));
    audio.music('battle', { fade: 1.2, volume: 0.6 });
    a?.opens('ssgsw', 3, 2);
    yield* wait(1.4);
    this.chat(['Youssef', "There's no pump this time!"], ['Rania', "It doesn't need one! It's close!"]);
    yield* before(24, () => (a?.over ?? true) || (a?.left ?? 0) < 2);
    b?.opens('gsgss', 3, 2);
    yield* before(24, () => (b?.over ?? true) || (b?.left ?? 0) < 2);
    c?.opens('wsswgs', 4, 2);
    hud.hint('Break one lamp after the other.   Next to a lamp that breaks they stumble', 8);
    yield* this.out([a, b, c]);
    world.pace(0.3, 0.6);
    audio.music(undefined, { fade: 2.5 });
    this.run(this.flows(0));
    this.where = 'open';
    this.mend(60);
    yield* wait(1.2);
    this.chat(['Youssef', 'They all looked at me. Every single one.'], ['Rania', 'Not at you. Past you. At the gate.']);
    rania.follows(hero);
    yield* this.reach({ x: -7, y: 0, z: 540, near: 7, prompt: '', passed: () => hero.z > 534 });
    this.keep('gate');
  }

  private *flows(to: number): Tale {
    const from = this.water.much;
    if (to > from) audio.play('splash', { volume: 0.9 });
    for (let t = 0; t < 1.4; t += 1 / 60) {
      this.water.much = from + (to - from) * smooth(t / 1.4);
      yield;
    }
    this.water.much = to;
  }

  private *out(mouths: readonly (Mouth | undefined)[]): Tale {
    const { hero } = this;
    const far = (m: Mouth): number => long(m.x - hero.x, m.z - hero.z);
    for (;;) {
      const left = mouths.filter((m): m is Mouth => m !== undefined && !m.over);
      if (left.length === 0 && this.standing === 0) break;
      const near = left.filter((m) => m.ready).sort((p, q) => far(p) - far(q))[0];
      this.goal = near ? { x: near.x, y: 0, z: near.z, near: 1, prompt: '', strike: true } : undefined;
      yield;
    }
    this.goal = undefined;
  }

  /** He strikes the ground with his staff: three times short, once long. */
  private strikes(loud: number): void {
    const { herald, fx } = this;
    this.stroke = loud * 2.6;
    audio.play('slam', { at: herald.entity, volume: loud, far: 90 });
    audio.play('drum', { volume: loud, pitch: loud > 0.9 ? 0.7 : 0.9 });
    fx.shake(loud * 0.12, 0.4);
    fx.ring(herald.x, 0.08, herald.z, loud > 0.9 ? 9 : 4, 0xff5040c0, 0.8);
    fx.ring(WATER[0], 0.06, WATER[1], loud > 0.9 ? 6 : 3.4, 0xff6048b0, 1.1); // and the water behind the gate feels it
  }

  /** Somebody is there already. */
  private *gate(): Tale {
    const { hero, rania, hud, herald, fx } = this;
    const card = CARDS.find((c) => c.id === 'gate');
    if (card) this.card(card);
    const [hx, hz] = gate(0, -2.2);
    herald.stands(hx, 0.05, hz);
    herald.yaw = BAB.yaw;
    this.chat(['Rania', 'Bab el Bhar. The Sea Gate.'], ['Youssef', "There's no sea here."], ['Rania', 'There used to be.']);
    yield* this.reach({ x: -8, y: 0, z: 588, near: 4.5, prompt: '', passed: () => hero.z > 584 });
    this.offers = [];
    rania.goes(-13.8, 582);
    hero.put(-7.4, 0.06, 588.6, bearing(BAB.x + 7.4, BAB.z - 588.6));
    const [s1, s2] = this.foes.filter((f): f is Silt => f instanceof Silt);
    const beat = [0.7, 1.1, 1.5, 2.3] as const;
    let done = false;
    yield* this.film(
      [
        // from the roofs of the Medina, over the square with the black water
        { from: [-18.7, 16.7, 644], to: [-12, 3.6, 618], fov: 1.1, seconds: 4.4, ends: [[-17.3, 11.4, 637.6], [-11.4, 3.4, 615.4], 0.98] },
        { from: [-7.1, 0.8, 600.6], to: [hx, 1.9, hz], fov: 0.8, seconds: 4.4, ends: [[-7.7, 0.9, 601.3], [hx, 2.1, hz], 0.7] },
        { from: [-9.6, 1.6, 592], to: [-7.4, 1.5, 588.6], fov: 0.7, seconds: 2.4, ends: [[-9.3, 1.6, 591.6], [-7.4, 1.55, 588.6], 0.62] },
      ],
      (shot, t, was) => {
        if (shot === 0) for (const [i, at] of beat.entries()) if (was < at && t >= at) this.strikes(i === 3 ? 1 : 0.6);
        if (shot !== 1) return;
        if (was < 0.1 && t >= 0.1) {
          s1?.climbs(-11.7, 603.6, bearing(3, 3));
          s2?.climbs(-5.7, 604.9, bearing(-3, 3));
        }
        if (!done && t > 2.6) {
          done = true;
          herald.play('sweep', 1.2, 0.1, 0.3);
          this.sweeps();
        }
        if (was < 3.2 && t >= 3.2) this.chat(['Rania', "It's hitting the others too!"], ['Youssef', 'At least we agree on something!']);
      },
    );
    if (!done) this.sweeps();
    // He comes out of the gate, and he wants him away from it.
    this.where = 'square';
    herald.stands(-8.2, 0.05, 602.4);
    audio.music('battle', { fade: 0.8, volume: 0.7 });
    [hud.boss, hud.bossLife] = ['Something in the gate', 1];
    hud.hint('What is pale can be turned aside.   What is red cannot', 8);
    herald.fights(1, LIFE * 0.78);
    this.locked = herald;
    this.eye.back = 1;
    this.chat(['Youssef', "That's a big one!"], ['Rania', "It won't let anyone near the gate!"]);
    for (let t = 0; t < 150 && !herald.beaten; t += 1 / 60) {
      hud.bossLife = math.clamp((herald.life / LIFE - 0.78) / 0.22, 0, 1);
      hud.bossDaze = Math.min(1, herald.daze / 100);
      yield;
    }
    // His own blow opens what he was to be kept from.
    this.locked = undefined;
    [hud.boss, this.eye.back] = ['', 0];
    this.ripples.clear();
    audio.music(undefined, { fade: 1 });
    herald.stands(-9.6, 0.05, 599.4);
    hero.put(-8, 0.06, 595.6, bearing(-1.6, 4));
    rania.put(-13.2, 0, 588, bearing(3, 8));
    const hole = world.find('Broken paving')?.mesh;
    let fell = false;
    yield* this.film(
      [
        { from: [-5.6, 1.1, 592.6], to: [-9.2, 1.9, 598.6], fov: 0.85, seconds: 2.5, ends: [[-5.8, 1.2, 592.9], [-9.2, 1.7, 598], 0.78] },
        { from: [-3.4, 5.4, 592.2], to: [-8, 0, 596.6], fov: 0.85, seconds: 2.2, ends: [[-3.6, 6, 592], [-8, -0.6, 596.8], 0.8] },
      ],
      (shot, t, was) => {
        if (shot === 0) {
          if (was < 0.05 && t >= 0.05) herald.play('leap', 1.05, 0.15, 0.2);
          return;
        }
        if (fell) {
          const y = hero.y;
          hero.put(-7.4, y - ((0.4 + t * 7) / 60) * 1.6, 597.4, hero.yaw);
          return;
        }
        fell = true;
        if (hole) hole.visible = true;
        audio.play('crash', { volume: 1 });
        fx.shake(0.35, 1);
        for (const [x, z] of [
          [-7.4, 597.4],
          [-9, 596],
          [-5.8, 598.6],
          [-8, 599],
        ] as const)
          fx.dust(x, 0.2, z, 26);
        hero.play('fall', 1, 0.1);
        this.chat(['Rania', 'Youssef!']);
      },
    );
    yield* this.leave('beneath');
  }

  /** One blow, and those who climbed out beside him lie there. He does not know friends. */
  private sweeps(): void {
    const { fx } = this;
    audio.play('swing', { volume: 0.9, pitch: 0.6 });
    for (const f of this.foes)
      if (f instanceof Silt && f.doing !== 'asleep' && f.doing !== 'gone') {
        fx.silt(f.x, 1.1, f.z, 40);
        f.breaks();
      }
    fx.shake(0.16, 0.4);
  }
}

/** Water that stands in the street: the ones of glass get up out of it. */
const POOLS: readonly (readonly [number, number])[] = [
  [-10, 446],
  [-3, 460],
  [-11, 474],
  [-3.6, 487],
];
