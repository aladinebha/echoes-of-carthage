import { audio, type Effect, type Entity, math, type PlayingSound, rng, vars, world } from 'retro32';
import type { Body } from './body';
import { Friend } from './friend';
import { GlassEcho } from './glass';
import { Herald } from './herald';
import { bearing, before, long, smooth, type Tale, until, wait } from './kit';
import { HIGH, LOW, Ripples } from './ripples';
import { Silt } from './silt';
import { Stage } from './stage';
import { Waters } from './street';
import { VOICES } from './voices-chamber';
import { type Shot, shotsOf, Wisp } from './wisp';
import { Beat, Channel, Knot, Sluice } from './works';

/** How far the hall goes, and where the water stands around the platform. */
const ROOM = 22.3;
const ROUND = 7;
/** The ring of stone in the middle, and the water in it: the round eye of the roof is right above. */
const RING = 2.3;
const EYE = { x: 0, y: 0.5, z: 0 } as const;
/** The doorway in the west, and the water in it. */
const DOOR = { x: -19.6, from: -13, to: -10.6 } as const;
const EAST = { x0: 13.9, x1: 20.1, z0: -7.6, z1: 5.9, y: 3 } as const;
const WEST = { x0: -19.9, x1: -13.7, z0: -6.2, z1: 7.7, y: 4.2 } as const;
/** The ways up to the two sluices, for the test player. */
const UP_EAST = [
  { x: 12.6, z: 7.2, y: -9 },
  { x: 12.7, z: 4.6, y: 1.2 },
  { x: 15, z: 4, y: EAST.y },
] as const;
const UP_WEST = [
  { x: -9.6, z: -4.9, y: -9 },
  { x: -11.9, z: -4.8, y: 1.2 },
  { x: -12.6, z: -2.4, y: 2.7 },
  { x: -15, z: -2, y: WEST.y },
] as const;
const STEPS = ['', 'basin', 'wheels', 'shard', 'echo', 'herald', 'second', 'third'] as const;
/** What is left of the Herald at the end of each part. */
const LIFE = 2600;
const AFTER = [LIFE * 0.66, LIFE * 0.32, 0] as const;

/** D and E: the forgotten chamber, what the ring gives him, and who comes for it. */
export default class Chamber extends Stage {
  protected override readonly voices = VOICES;
  private rania!: Friend;
  private shots: Shot[] = [];
  private channels: Channel[] = [];
  private sluices: Sluice[] = [];
  private knots: Knot[] = [];
  private ripples!: Ripples;
  private beat!: Beat;
  private herald!: Herald;
  private round!: Waters;
  private side!: Waters;
  private wheel: Entity | undefined;
  private spin = 0;
  /** Where everybody has to stay for now. */
  private pen: { readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number } | undefined;
  private climbs = 0;

  protected ready(): void {
    const from = STEPS.indexOf(this.check as (typeof STEPS)[number]);
    this.can = { launch: true, echo: from >= 4, climb: true };
    this.shots = shotsOf(this);
    this.ripples = new Ripples(this);
    this.beat = new Beat();
    this.channels = [0, 1, 2].map((i) => new Channel(i));
    this.knots = this.channels.map((c) => new Knot(c, this));
    for (let i = 1; i < 7; i += 1) {
      const [s, g, w] = [world.find(`Siltbound ${i}`), world.find(`Glass Echo ${i}`), world.find(`Echo Wisp ${i}`)];
      if (s) this.foes.push(new Silt(s, this));
      if (g) this.foes.push(new GlassEcho(g, this));
      if (w) this.foes.push(new Wisp(w, this, this.shots));
      const q = world.find(`Sluice ${i}`);
      if (q) this.sluices.push(new Sluice(q, this, i, i === 1 ? EAST.y : WEST.y, () => this.opened(i)));
    }
    const [r, h] = [world.find('Rania'), world.find('The Crimson Herald')];
    if (!r || !h) throw new Error('Rania or the Herald is not here');
    this.rania = new Friend(r);
    this.rania.look = this.hero;
    this.herald = new Herald(h, this, { channels: this.channels, ripples: this.ripples, spared: this.rania }, LIFE);
    this.foes.push(this.herald);
    this.things = [...this.shots, ...this.sluices, ...this.knots];
    [this.round, this.side] = [new Waters('Round water'), new Waters('Side water')];
    this.round.much = 0;
    this.wheel = world.find('Great wheel');
    this.eye.within(0, 0, ROOM);
    this.beat.struck = (long1) => this.beats(long1);
    this.air.has('fx-motes');
    this.air.drips = 1.3;
    this.pours(from >= 6 ? 'hangs' : 'falls');
    // The water in the ring is not quite at rest.
    world.effect('fx-glimmer', { x: 0, y: 0.5, z: 0 }, { size: 0.42 });
    audio.ambience('air-cave', { fade: 2, volume: 0.7 });
  }

  // ---- where one can stand ----

  /** Never behind the wall of the hall, where the way to the doorway would be free. */
  protected override room(x: number, z: number, radius: number): readonly [number, number] {
    const most = ROOM - radius;
    const far = long(x, z);
    return this.pen || far <= most ? this.inside(x, z, radius) : this.inside((x / far) * most, (z / far) * most, radius);
  }

  override inside(x: number, z: number, radius: number, who?: Body): readonly [number, number] {
    let [ax, az] = [x, z];
    const p = this.pen;
    if (p) return [math.clamp(x, p.x0 + radius, p.x1 - radius), math.clamp(z, p.z0 + radius, p.z1 - radius)];
    const { hero } = this;
    // The doorway in the west, and the room behind it.
    if (ax < DOOR.x + 1.5 && az > DOOR.from - 0.6 && az < DOOR.to + 0.6) {
      if (this.side.much > 0.5 && hero.doing !== 'step' && Math.abs(ax - DOOR.x) < 0.6) ax = ax > DOOR.x ? DOOR.x + 0.6 : DOOR.x - 0.6;
      return [ax, az];
    }
    if (ax < -23.4) return [ax, az];
    const far = long(ax, az);
    const most = ROOM - radius;
    if (far > most) [ax, az] = [(ax / far) * most, (az / far) * most];
    if (this.round.much > 0.5 && hero.doing !== 'step' && far > 0.1) {
      const to = far < ROUND ? Math.min(far, ROUND - 0.55) : Math.max(far, ROUND + 0.55);
      if (to !== far) [ax, az] = [(ax / far) * to, (az / far) * to];
    }
    // Nobody stands in the ring. Whoever jumps gets over it.
    if (who && who !== this.herald && who.y < 1 && far < RING + radius) {
      const [k, to] = [Math.max(0.05, far), RING + radius];
      return far < 0.05 ? [0, to] : [(ax / k) * to, (az / k) * to];
    }
    return [ax, az];
  }

  /** An Echo Step goes through the water, and it never ends inside it. */
  override lands(x: number, z: number, radius: number): readonly [number, number] {
    const { hero } = this;
    const [was, far] = [long(hero.x, hero.z), long(x, z)];
    let [ax, az] = [x, z];
    if (this.round.much > 0.5 && !this.pen) {
      const out = was < ROUND;
      // Nearly through is through.
      if (out ? far > ROUND - 1.6 && far < ROUND + 1.2 : far < ROUND + 1.6 && far > ROUND - 1.2) {
        const to = out ? ROUND + 1.3 : ROUND - 1.3;
        [ax, az] = [(x / Math.max(far, 0.1)) * to, (z / Math.max(far, 0.1)) * to];
      }
    }
    if (this.side.much > 0.5 && az > DOOR.from && az < DOOR.to && hero.x > DOOR.x && hero.x < DOOR.x + 4.5 && ax < DOOR.x + 1) ax = Math.min(ax, DOOR.x - 1.6);
    const most = ROOM - radius;
    const f = long(ax, az);
    const door = ax < -18 && az > DOOR.from - 0.3 && az < DOOR.to + 0.3;
    return f > most && !door && hero.x > -22.5 ? [(ax / f) * most, (az / f) * most] : [ax, az];
  }

  override comes(): { readonly soon: number; readonly high: boolean } | undefined {
    return this.ripples.next;
  }

  override route(): { x: number; z: number; hop: boolean } | undefined {
    const { hero, goal } = this;
    if (!goal || this.fighting) return undefined;
    // Through the doorway in the west, there and back.
    const middle = (DOOR.from + DOOR.to) / 2;
    const away = this.offers.some((o) => o.x < DOOR.x);
    if (away && hero.x > DOOR.x - 1.4)
      return { x: hero.x > DOOR.x + 1.9 || Math.abs(hero.z - middle) > 0.7 ? DOOR.x + 1.6 : DOOR.x - 2, z: middle, hop: false };
    if (!away && hero.x < DOOR.x + 0.2) return { x: Math.abs(hero.z - middle) > 0.6 ? DOOR.x - 2.4 : DOOR.x + 2, z: middle, hop: false };
    // Down from the terrace first, and up to the sluices over what has fallen.
    const up = goal.strike && goal.y > 2 ? (goal.x > 0 ? UP_EAST : UP_WEST) : undefined;
    if (!up || Math.abs(hero.y - goal.y) < 1) {
      this.climbs = 0;
      // Not through the high ring of stone in the middle.
      return undefined;
    }
    const to = up[this.climbs];
    if (!to) return undefined;
    if (hero.ground && long(hero.x - to.x, hero.z - to.z) < 0.8 && hero.y > to.y - 0.2) this.climbs += 1;
    return { x: to.x, z: to.z, hop: this.climbs > 0 && hero.ground };
  }

  protected override always(dt: number): void {
    const { hero, herald, hud, eye } = this;
    for (const s of this.shots) s.update(dt);
    for (const c of this.channels) c.update(dt);
    for (const k of this.knots) k.update(dt);
    this.ripples.update(dt);
    this.beat.update(dt);
    this.round.update(dt, this.eye.place, this.hero);
    this.side.update(dt, this.eye.place, this.hero);
    this.rania.update(dt, this.eye);
    const a = this.wheel?.animation;
    if (a) a.speed = this.spin;
    // So many blows at once that it had to make room: it begins again.
    if (this.column && !this.column.exists) this.column = world.effect(this.rains === 'hangs' ? 'fx-pours-hangs' : 'fx-pours', EYE);
    // Behind the doorway the hall is not round any more.
    eye.within(0, 0, hero.x < -18.4 && hero.z < -9.9 ? 99 : ROOM);
    eye.glance = herald.rises;
    if (!hud.boss) return;
    [hud.bossLife, hud.bossDaze] = [herald.life / herald.most, Math.min(1, herald.daze / 100)];
    eye.back = herald.doing === 'hangs' ? 1.4 : 0.8;
  }

  // ---- what happens here ----

  protected *tale(): Tale {
    const { hero, rania, herald } = this;
    const from = Math.max(0, STEPS.indexOf(this.check as (typeof STEPS)[number]));
    if (from >= 3) this.runsAlready();
    if (from === 0) {
      hero.put(0, 3.46, 18.9, 0);
      rania.put(1.5, 3.4, 19.3, 0);
      yield* this.arrive();
      yield* this.first();
      this.keep('basin');
    }
    if (from <= 1) {
      if (from === 1) yield* this.again(-3, 11.6);
      yield* this.upwards();
      this.keep('wheels');
    }
    if (from <= 2) {
      if (from === 2) yield* this.again(-1, 10.5);
      yield* this.wheels();
      this.keep('shard');
    }
    if (from <= 3) {
      if (from === 3) yield* this.again(0, 10);
      yield* this.shard();
      this.keep('echo');
    }
    if (from <= 4) {
      if (from === 4) {
        this.taken();
        yield* this.again(0, 9.5);
      }
      yield* this.lesson();
      this.keep('herald');
    }
    if (from >= 5) this.taken();
    const test = String(vars.get('test') ?? '');
    if (from <= 5) {
      if (from === 5) yield* this.again(0, 9.5);
      if (!test) yield* this.wakes();
      yield* this.awakening(test);
      this.keep('second');
    }
    if (from <= 6) {
      if (from === 6) yield* this.again(0, 9.5);
      herald.life = Math.min(herald.life, AFTER[0]);
      yield* this.displacement(test);
      this.keep('third');
    }
    if (from === 7) yield* this.again(4, 9.5);
    herald.life = Math.min(herald.life, AFTER[1]);
    yield* this.breaks(from === 7);
    if (test === 'end') herald.stands(0, 0.5, 4.6);
    else yield* this.pulse();
    yield* this.last();
    yield* this.leave('surface');
  }

  private *arrive(): Tale {
    const { eye, hud, rania } = this;
    eye.settle(0);
    this.run(this.dawn(1.4));
    // The hall first, then the two of them, small on their terrace, and then what stands between the columns.
    yield* this.film(
      [
        { from: [4.4, 6.6, 17.6], to: [-1.5, 1.6, -4], fov: 0.95, seconds: 4.4, ends: [[2.4, 5.4, 13.4], [1.5, 1.4, -6], 0.86] },
        { from: [-3.4, 1.1, 9.2], to: [0.7, 4.6, 18.9], fov: 0.72, seconds: 2.8, ends: [[-2.6, 1.3, 9.6], [0.7, 4.7, 18.9], 0.62] },
        { from: [2.2, 1.5, -9.4], to: [10.4, 2.6, -18.6], fov: 0.86, seconds: 4.8, ends: [[4.4, 1.7, -10.2], [11.2, 2.4, -18.4], 0.8] },
      ],
      (shot, t, was) => {
        if (shot === 0 && was < 1.6 && t >= 1.6)
          this.chat(['Youssef', 'People eat ice cream right above us.'], ['Rania', "It's on Dad's plan. He crossed it out."]);
        if (shot === 2 && was < 0.4 && t >= 0.4)
          this.chat(
            ['Rania', 'Look between the columns. Those are ships.'],
            ['Youssef', 'Ships. Under the avenue.'],
            ['Rania', 'Half of them were never finished.'],
          );
      },
    );
    hud.task('A basin with water: look into it', 6);
    rania.goes(3.6, 18.6);
  }

  /** Here again, after he has fallen. */
  private *again(x: number, z: number): Tale {
    this.hero.put(x, 0.05, z, 0);
    this.rania.put(x + 2.2, 0, z + 1.6, 0);
    this.eye.settle(0);
    yield* this.dawn(0.9);
  }

  /** The first basin, and a voice in it that wants to know their names. */
  private *first(): Tale {
    const { hero, rania, hud } = this;
    this.run(this.follow());
    yield* this.reach({ x: -4.6, y: 0, z: 12.2, near: 1.9, prompt: 'Look into the water' });
    hero.hold('calm');
    this.faces(-4.6, 13.4);
    rania.look = { x: 0, z: 0 };
    const water = world.effect('fx-speaks', { x: -4.6, y: 0.82, z: 13.4 });
    yield* this.talk(['The Keeper', 'Your name?'], ['Youssef', 'Youssef.'], ['The Keeper', 'And who is with you?'], ['Youssef', 'Rania.']);
    audio.play('pencil', { at: { x: -4.6, y: 1, z: 13.4 }, volume: 0.9 });
    yield* wait(1.8);
    yield* this.talk(['The Keeper', 'Good. Last time, nobody wrote the names down.']);
    water.end();
    hero.release();
    this.mend(100);
    rania.look = hero;
    this.chat(['Rania', 'Who are you talking to?'], ['Youssef', "A pool of water. It's very polite."]);
    hud.hint('', 0);
    yield* wait(1.2);
  }

  /** She takes the stairs, as far as there are any. */
  private *follow(): Tale {
    const { hero, rania } = this;
    yield* until(() => hero.y < 2.6);
    rania.put(7.2, 1.4, 19.6, 0);
    rania.follows(hero);
  }

  /** The launcher: whoever is in the air has no ground to melt into. */
  private *upwards(): Tale {
    const { hud, rania } = this;
    yield* this.knocks();
    rania.follows(undefined);
    rania.goes(3.4, 16, true);
    audio.music('battle', { fade: 1.2, volume: 0.55 });
    this.run(this.flood('ss', 2, 3.6, 5.5));
    this.chat(['Rania', "They're healing in the mud! Get them off it!"], ['Youssef', 'Up there. Naturally.']);
    yield* wait(1.4);
    hud.hint('Upwards:   strike, strike, heavy blow.   Hold the heavy one, and you go up with them', 10);
    yield* until(() => this.standing === 0);
    yield* wait(0.8);
    this.run(this.flood('sgswsg', 3, 4, 7.5));
    yield* wait(3);
    hud.hint('In the air:  strikes keep them up,  a heavy blow brings both of you down', 8);
    yield* until(() => this.standing === 0);
    audio.music(undefined, { fade: 2.5 });
    this.mend(40);
    yield* wait(1);
  }

  /** Two wheels, high up on both sides. */
  private *wheels(): Tale {
    const { hud, eye, hero, rania, sluices } = this;
    rania.goes(1.5, 9.2);
    eye.watch = { x: 9.5, y: 4, z: -14.5, much: 1 };
    yield* this.talk(['Rania', 'Those channels should be full. Only one still runs.'], ['Rania', 'There are two more wheels. Both of them up there.']);
    eye.watch = undefined;
    this.chat(
      ['Youssef', 'Why is it always up there?'],
      ['Rania', 'Rome blocked the harbour. So Carthage built a fleet in secret.'],
      ['Rania', 'The Romans heard hammering, day and night. Nobody knew why.'],
      ['Youssef', 'Hammering from below, all night. Sounds familiar.'],
    );
    hud.task('Open the two sluices', 7);
    const done = this.number('sluices');
    for (const [i, s] of sluices.entries())
      if (Math.floor(done / (i + 1)) % 2 === 1 || done === 3) {
        s.open();
        this.water(i);
      }
    while (sluices.some((s) => !s.loose)) {
      yield;
      if (this.fighting) {
        this.goal = undefined;
        continue;
      }
      // The nearer one of those that are still shut.
      const next = sluices.filter((s) => !s.loose).sort((a, b) => long(a.x - hero.x, a.z - hero.z) - long(b.x - hero.x, b.z - hero.z))[0];
      if (!next) break;
      const near = long(next.x - hero.x, next.z - hero.z) < 4 && hero.y > next.y - 0.6;
      this.goal = { x: next.x + (next.x > 0 ? -1.1 : 1.1), y: next.y, z: next.z, near: 0.6, prompt: '', strike: true };
      if (near) hud.hint('Rust.   Strike the wheel', 0.4);
    }
    this.goal = undefined;
    yield* until(() => this.standing === 0);
    this.pen = undefined;
    yield* wait(0.6);
    yield* this.starts();
  }

  /** One of the wheels has given way. Somebody has heard it. */
  private opened(i: number): void {
    vars.set('sluices', Math.min(3, this.number('sluices') + i));
    this.water(i - 1);
    this.fx.shake(0.08, 0.8);
    audio.play('rush', { volume: 0.8 });
    if (i === 1) this.chat(['Rania', "It's turning! That's the first one!"], ['Youssef', "I hit it. That's all I did."]);
    else this.chat(['Youssef', 'Water!'], ['Rania', "That's engineering!"]);
    const p = i === 1 ? EAST : WEST;
    this.pen = p;
    this.run(this.ambush(i === 1 ? 'sgs' : 'gwsg'));
  }

  private *ambush(who: string): Tale {
    yield* wait(1.2);
    audio.music('battle', { fade: 0.8, volume: 0.5 });
    yield* this.flood(who, 2, 2.6, 4.5);
    audio.music(undefined, { fade: 2 });
    this.pen = undefined;
    this.mend(25);
  }

  /** Sluice 1 fills the channel in the south-east, sluice 2 the one in the south-west. The one in the north has always run. */
  private water(i: number): void {
    const c = this.channels[i === 0 ? 0 : 2];
    if (c) c.full = 1;
  }

  private runsAlready(): void {
    for (const s of this.sluices) s.open();
    for (const c of this.channels) [c.full, c.much] = [1, 1];
    [this.spin, this.beat.much] = [1, 1];
  }

  /** The great wheel turns, and the ring begins to beat. */
  private *starts(): Tale {
    const { eye, hero } = this;
    eye.watch = { x: 9.5, y: 4, z: -14.5, much: 1 };
    audio.play('creak', { at: { x: 9.5, y: 4, z: -14.5 }, volume: 1, near: 8, far: 60 });
    for (let t = 0; t < 1; t += 1 / 150) {
      this.spin = smooth(t);
      yield;
    }
    eye.watch = { x: 0, y: 0.6, z: 0, much: 1 };
    for (let t = 0; t < 1; t += 1 / 90) {
      this.beat.much = smooth(t);
      yield;
    }
    this.chat(['Youssef', "That's Dad's knock. Written on a wall."], ['Rania', 'Now you know where he got it from.']);
    yield* wait(1.6);
    eye.watch = undefined;
    if (hero.y > 2) this.rania.goes(1.5, 9.2);
  }

  /** What stood on the island of the real harbour. He hears it on the way to the ring. */
  private *island(): Tale {
    yield* wait(this.check === 'shard' ? 0.6 : 3.6);
    if (this.can.echo) return;
    this.chat(
      ['Rania', 'A round harbour, an island in the middle. Just like Carthage.'],
      ['Youssef', 'What was the island for?'],
      ['Rania', 'The herald stood there. He called the ships out, one by one.'],
      ['Youssef', 'And these?'],
      ['Rania', 'Nobody ever called them.'],
    );
  }

  /** What lies in the ring. */
  private *shard(): Tale {
    const { hero, rania, fx, eye, hud } = this;
    hud.task('Something lies in the ring', 6);
    rania.goes(1.6, 8.8);
    this.run(this.island());
    yield* this.reach({ x: 0, y: 0.44, z: 2.9, near: 1.5, prompt: 'Take it' });
    this.faces(0, 0);
    hero.hold('pick', 0.15);
    this.chat(['Rania', "Wait, don't!"]);
    yield* wait(1.15);
    this.taken();
    fx.flash(0, 1.4, 0, 0xc8f4ffff, 6, 0.7);
    fx.ring(0, 0.5, 0, 9, 0xbfeaffff, 0.7);
    fx.shake(0.16, 0.9);
    audio.play('echo-step', { volume: 1, pitch: 0.6 });
    world.pace(0.3, 0.8);
    yield* wait(0.5);
    yield* this.talk(['Youssef', 'Too late?'], ['Voices', 'Hinge.'], ['Youssef', 'Wrong number.']);
    // For the first time he is in two places, without having done anything for it.
    this.ghost.stay(hero, undefined);
    const [x, z] = [hero.x - 1.6, hero.z + 1.1];
    fx.streak(true);
    hero.put(x, hero.y + 0.02, z, bearing(-x, -z));
    fx.flash(x, 1.5, z, 0x9fe8ffff, 3, 0.4);
    audio.play('echo-step', { at: hero.entity, volume: 0.9 });
    yield* wait(0.25);
    fx.streak(false);
    yield* this.talk(['Youssef', 'I was standing over there a second ago.'], ['Rania', 'You still are.']);
    hero.release();
    // The water around the platform rises.
    audio.play('rush', { volume: 1, pitch: 0.9 });
    fx.shake(0.1, 1.6);
    for (let t = 0; t < 1; t += 1 / 70) {
      this.round.much = smooth(t);
      yield;
    }
    eye.watch = undefined;
    this.chat(['Rania', "Youssef! It's closing!"], ['Youssef', 'I noticed!']);
  }

  /** He has the shard, and with it the step. */
  private taken(): void {
    this.can = { ...this.can, echo: true };
    const s = world.find('Shard of clay')?.mesh;
    if (s) s.visible = false;
  }

  /** Through the water, and then through everybody. */
  private *lesson(): Tale {
    const { hero, hud, rania } = this;
    if (long(hero.x, hero.z) < ROUND) {
      this.round.much = 1;
      hud.hint('Echo Step:  R,  O  or  RT,  and the way you want to go.   Water does not stop it', 30);
      this.goal = { x: 0, y: 0, z: 9.6, near: 1.2, prompt: '' };
      let was = true;
      yield* until(() => {
        const inside = long(hero.x, hero.z) < ROUND;
        if (was && !inside) this.fx.water(hero.x, 0.8, hero.z, 24);
        was = inside;
        return !inside;
      });
      this.goal = undefined;
      audio.play('splash', { at: hero.entity, volume: 0.8 });
      hud.hint('', 0);
      this.style.add('Through the water', 30);
    }
    audio.music('battle', { fade: 1, volume: 0.6 });
    this.run(this.falls2());
    rania.goes(3.6, 16.5, true);
    yield* wait(0.8);
    this.run(this.flood('gsgswgsg', 4, 4.5, 8));
    yield* wait(2.4);
    hud.hint('In the middle of a blow, too:   the echo of you ends it', 9);
    yield* until(() => this.standing === 0);
    world.pace(0.3, 0.7);
    audio.music(undefined, { fade: 2.5 });
    this.mend(100);
    yield* wait(1.4);
    yield* this.talk(
      ['Youssef', 'It called me the Hinge.'],
      ['Rania', "That's in Mum's notes. Someone who went behind the door and came back."],
      ['Rania', 'Without him, it stays shut.'],
      ['Youssef', "I've never been behind any door."],
    );
    yield* this.talk(['Rania', "That's all she wrote."]);
    // For whoever wants to know what is behind the other water.
    this.offers.push(this.high());
    this.chat(['Rania', "There's water in that doorway too."], ['Youssef', 'Later. Or now.']);
    hud.task('Go to the ring', 8);
    yield* this.reach({ x: 0, y: 0.44, z: 3.2, near: 2, prompt: '' });
    this.offers = [];
  }

  /** The water around the platform falls again. */
  private *falls2(): Tale {
    for (let t = 1; t > 0; t -= 1 / 60) {
      this.round.much = smooth(t);
      yield;
    }
    this.round.much = 0;
  }

  /** The basin with the high rim. Neither of them finds anything to say about it. */
  private high(): Stage['offers'][number] {
    const { eye, hero } = this;
    return {
      ...{ x: -26.5, y: 0, z: -12.3, near: 1.3, prompt: 'Look', found: true },
      *does(): Tale {
        hero.hold('calm', 0.4);
        eye.watch = { x: -28.6, y: 0.4, z: -12.3, much: 1 };
        yield* wait(1.2);
        audio.play('drop', { at: { x: -28.6, y: 1.3, z: -12.3 }, volume: 0.9 });
        yield* wait(2.6);
        eye.watch = undefined;
      },
    };
  }

  /** Three short, one long. */
  private *knocks(): Tale {
    for (const after of [0.32, 0.32, 0.55, 0.9]) {
      audio.play('drum', { volume: after > 0.8 ? 1 : 0.75, pitch: after > 0.8 ? 0.75 : 1 });
      this.fx.shake(after > 0.8 ? 0.08 : 0.04, after);
      yield* wait(after);
    }
  }

  // ---- the Crimson Herald ----

  /** CIN-CH01-03. */
  private *wakes(): Tale {
    yield* this.knocks();
    yield* this.scene('cin-ch01-03', () => this.places());
  }

  /** What happens in the hall while a scene plays by itself. */
  onCinematicEvent(name: string): void {
    const { fx, beat, knots } = this;
    const [lamp, floor] = [world.find('Light of the ring')?.light, world.find('Hall round')?.mesh];
    if (name === 'red') {
      beat.red = true;
      this.pours('hangs');
    }
    if (name === 'beat' || name === 'long') {
      if (floor) floor.glowStrength = name === 'long' ? 1.6 : 0.9;
      if (lamp) [lamp.color, lamp.intensity] = [beat.red ? 0xff6a4cff : 0x7fd8ffff, name === 'long' ? 0.95 : 0.65];
    }
    if (name === 'long') fx.awakens(0, 0.45, 0, beat.red ? 0.8 : 1.2);
    if (name === 'bursts') {
      fx.water(0, 0.5, 0, 34);
      fx.silt(0, 0.6, 0, 26);
    }
    if (name === 'slams') {
      fx.sparks(0, 0.6, -1.6, 24);
      fx.dust(0, 0.5, -1.6, 20);
    }
    if (name === 'breaks') {
      fx.arc(0, 2.1, 2.2, 2);
      fx.star(0, 2.1, 2.2, 3, 0xffe8c0ff);
    }
    if (name === 'ties') {
      for (const k of knots) {
        k.ties(56);
        k.update(1 / 60);
      }
    }
    if (name === 'cracks') {
      fx.glass(0, 2.4, 3.4, 8);
      fx.flash(0, 2.3, 3.8, 0xffb080ff, 1.6, 0.3);
    }
    if (name === 'dissolves') {
      world.effect('fx-dissolves', { x: 0, y: 0.5, z: 3.4 });
      this.pours('falls');
    }
    if (name === 'falls') {
      fx.silt(0, 1.6, 3.4, 40);
      fx.dust(0, 0.6, 3.4, 24);
    }
  }

  /** Where everybody stands when the fight begins. */
  private places(): void {
    const { hero, rania, herald } = this;
    hero.put(0, 0.5, 5.2, 0);
    rania.put(6.4, 0, 12.4, 0.4);
    rania.look = hero;
    herald.stands(0, 0.5, -3.4);
  }

  private begins(phase: number, floor: number): void {
    const { herald, hud, beat } = this;
    hud.boss = 'The Crimson Herald';
    beat.red = true;
    audio.music('battle', { fade: 0.6, volume: 0.75 });
    herald.fights(phase, floor);
    if (!this.locked) this.locked = herald;
  }

  /** First part: only its weapon, and the rhythm. */
  private *awakening(test: string): Tale {
    const { herald, hud } = this;
    this.places();
    this.pours('hangs');
    herald.only = test as Herald['only'];
    this.begins(1, test ? 0 : AFTER[0]);
    this.run(this.advice());
    yield* until(() => herald.beaten);
    hud.hint('', 0);
    if (test) {
      yield* wait(99);
      return;
    }
    world.pace(0.3, 0.6);
    herald.staggers(1.6);
    this.mend(45);
    yield* wait(1.2);
  }

  private *advice(): Tale {
    const { herald, hud } = this;
    yield* wait(4);
    hud.hint('It knocks before the wave comes.   Three short, one long.   Then jump', 9);
    this.chat(['Rania', 'It moves in time with the knocking!']);
    yield* before(40, () => herald.beaten || herald.daze > 45);
    if (herald.beaten) return;
    hud.hint('The thin line under its name:   its balance.   When it is full, it stands open', 9);
  }

  /** Second part: it goes into the water, and comes out where it turns red. */
  private *displacement(test: string): Tale {
    const { herald, hud, channels } = this;
    if (herald.doing === 'asleep' || herald.doing === 'gone') this.places();
    for (const c of channels) c.full = 1;
    herald.only = test as Herald['only'];
    this.begins(2, test ? 0 : AFTER[1]);
    yield* wait(0.3);
    herald.now('sink');
    yield* wait(0.9);
    this.chat(['Rania', 'The water turns red where it comes out!'], ['Youssef', 'Then tell it to stay in!']);
    hud.hint('Watch the three channels', 6);
    yield* until(() => herald.beaten);
    if (test) {
      yield* wait(99);
      return;
    }
    world.pace(0.3, 0.6);
    herald.staggers(1.4);
    yield* wait(1);
  }

  /** CIN-CH01-04: the bar breaks, and Rania runs to the controls. */
  private *breaks(again: boolean): Tale {
    const { hero, rania, herald, hud } = this;
    hud.boss = '';
    if (!again) yield* this.scene('cin-ch01-04');
    hero.breaks();
    this.mend(60);
    hero.put(4, 0.05, 9.6, bearing(-4, -9.6));
    rania.put(6.4, 0, -13.6, bearing(3, -1));
    rania.look = { x: 9.5, z: -14.5 };
    herald.stands(0, 0.95, 0);
  }

  private beats(long1: boolean): void {
    if (this.herald?.doing !== 'hangs') return;
    this.herald.beat();
    this.ripples.send(0, 0.05, 0, long1 ? HIGH : LOW, 1.8);
  }

  /** Third part: it is tied to the three channels. Cut what holds it, and it has to come down. */
  private *pulse(): Tale {
    const { herald, hud, beat, knots, channels, hero } = this;
    this.begins(3, 0);
    herald.hang();
    [this.spin, beat.pause] = [3, 2.4];
    for (const c of channels) c.full = 1;
    for (const k of knots) k.ties(56);
    this.chat(['Rania', 'The water is holding it up! Cut it loose!'], ['Youssef', 'With what? Half a bar?'], ['Rania', "You've still got the other half!"]);
    hud.task('Cut the three ties', 8);
    hud.hint('Jump over the low waves.   The high red one:  dodge,  or  Echo Step', 10);
    const share = (AFTER[1] - 0) / 4;
    for (let cut = 0; cut < 3; cut += 1) {
      // The nearest one of those that still hold.
      while (knots.filter((k) => !k.tied).length <= cut) {
        const k = knots.filter((q) => q.tied).sort((a, b) => long(a.x - hero.x, a.z - hero.z) - long(b.x - hero.x, b.z - hero.z))[0];
        if (k) this.goal = { x: k.x * 0.93, y: 0, z: k.z * 0.93, near: 0.8, prompt: '', strike: true };
        yield;
      }
      this.goal = undefined;
      for (const [i, k] of knots.entries()) if (!k.tied && channels[i]) channels[i].red = 0;
      this.ripples.clear();
      // The water of that channel runs clear again, and it does him good.
      this.mend(25);
      // It falls out of the ring, and comes for him.
      herald.life = Math.min(herald.life, AFTER[1] - share * cut);
      if (cut < 2) {
        herald.stands(0, 0.95, 0);
        herald.fights(3, AFTER[1] - share * (cut + 1));
        herald.staggers(2.2);
        this.chat(cut === 0 ? ['Youssef', "That's one."] : ['Rania', 'One more, Youssef!']);
        yield* before(cut === 0 ? 26 : 30, () => herald.beaten);
        world.pace(0.4, 0.4);
        herald.staggers(0.9);
        yield* wait(0.7);
        yield* this.back();
        beat.pause = cut === 0 ? 1.9 : 1.4;
      }
    }
    // Nothing holds it any more.
    herald.stands(0, 0.95, 0);
    herald.fights(3, 0);
    herald.staggers(6.5);
    beat.much = 0;
    this.spin = 0.2;
    this.chat(['Rania', 'Now!']);
    yield* until(() => herald.beaten);
  }

  /** Through the water back into the ring. */
  private *back(): Tale {
    const { herald, fx } = this;
    world.effect('fx-bursts', { x: herald.x, y: 0.05, z: herald.z });
    fx.flash(herald.x, 1.4, herald.z, 0xff5a40ff, 3, 0.4);
    audio.play('splash', { at: herald.entity, volume: 0.9, pitch: 0.7 });
    herald.stands(0, 0.95, 0);
    fx.flash(0, 2, 0, 0xff5a40ff, 5, 0.5);
    herald.hang();
    yield* wait(0.4);
  }

  /** The last combination: it is on its knees, and he strikes three times. */
  private *last(): Tale {
    const { herald, hero, hud, eye } = this;
    hud.boss = '';
    hud.hint('', 0);
    this.ripples.clear();
    audio.music(undefined, { fade: 1 });
    herald.kneels();
    hero.safe = 99;
    world.pace(0.25, 0.9);
    this.locked = herald;
    eye.back = -0.8;
    let [struck, was] = [0, herald.life];
    herald.floor = -999;
    herald.life = was = 0;
    this.goal = undefined;
    while (struck < 3) {
      yield;
      hud.hint(struck === 0 ? 'End it' : struck === 1 ? 'Again' : 'Once more', 0.4);
      if (herald.doing !== 'open') herald.kneels();
      if (herald.life < was) {
        was = herald.life;
        struck += 1;
        world.pace(struck === 3 ? 0.12 : 0.25, struck === 3 ? 1.1 : 0.45);
        this.fx.shake(0.1 + struck * 0.05, 0.5);
        this.fx.flash(herald.x, 1.8, herald.z, 0xfff0d0ff, 3 + struck, 0.5);
        world.effect('fx-snaps', { x: herald.x, y: herald.y + 1.7, z: herald.z }, { size: 0.6 + struck * 0.25 });
        audio.play('toll', { volume: 0.5 + struck * 0.15, pitch: 0.7 + struck * 0.15 });
      }
    }
    hud.hint('', 0);
    yield* wait(0.8);
    this.count();
    yield* this.scene('cin-ch01-05', () => {
      herald.stands(0, -60, 0);
      hero.put(0, 0.5, 3.4, 0);
    });
    yield* this.shuts();
  }

  /** He is gone, and now one hears whom he has kept from coming up. They shut the door again. */
  private *shuts(): Tale {
    const { hero, rania, hud, fx, beat } = this;
    this.pours('falls');
    hero.safe = 0;
    this.locked = undefined;
    this.eye.back = 0;
    hero.release();
    rania.put(1.6, 0.5, 5, bearing(-1.6, -2));
    rania.look = hero;
    [beat.much, beat.red, beat.pause, this.spin] = [1, true, 0.9, 1.6];
    const round = this.many();
    this.run(round);
    yield* wait(1.5);
    this.chat(['Youssef', "He wasn't keeping us out."], ['Rania', 'He was keeping them in!'], ['Rania', 'The wheel! We have to stop it!']);
    rania.goes(4.2, -11.2, true);
    hud.task('Stop the great wheel', 8);
    yield* this.reach({ x: 5.8, y: 0, z: -12.6, near: 1.8, prompt: 'Throw yourself against the wheel' });
    this.faces(9.5, -14.5);
    hero.hold('guard', 0.12);
    this.eye.watch = { x: 9.5, y: 4, z: -14.5, much: 0.8 };
    audio.play('creak', { at: { x: 9.5, y: 4, z: -14.5 }, volume: 1, near: 8, far: 60 });
    const from = this.spin;
    for (let t = 0; t < 1; t += 1 / 170) {
      this.spin = from * (1 - smooth(t));
      beat.much = 1 - smooth(t);
      if (t > 0.3) this.calm = true;
      yield;
    }
    [this.spin, beat.much, this.calm] = [0, 0, true];
    audio.play('thud', { volume: 1, pitch: 0.6 });
    fx.shake(0.14, 0.6);
    yield* wait(1.4);
    hero.release();
    this.eye.watch = undefined;
    rania.look = hero;
    yield* this.talk(
      ['Youssef', 'They knocked. And we shut the door on them again.'],
      ['Rania', "There's nobody left in there. Only mud."],
      ['Youssef', 'You keep saying that.'],
    );
    yield* wait(0.6);
  }

  private calm = false;

  /** What the rain does that falls through the round eye of the roof into the ring. As long as the Herald is awake it stands still in the air. */
  private rains: 'falls' | 'hangs' | undefined;
  private column: Effect | undefined;
  private patter: PlayingSound | undefined;

  private pours(how: 'falls' | 'hangs'): void {
    if (how === this.rains) return;
    const was = this.rains;
    this.rains = how;
    this.column?.stop();
    this.column = world.effect(how === 'falls' ? 'fx-pours' : 'fx-pours-hangs', EYE);
    this.patter?.stop(how === 'hangs' ? 0.04 : 0.5);
    this.patter = how === 'falls' ? audio.play('rain', { at: { x: 0, y: 1, z: 0 }, near: 3, far: 26, loop: true, volume: 0.6, fade: 1 }) : undefined;
    if (was !== 'hangs') return;
    world.effect('fx-pours-falls', EYE);
    audio.play('rain-falls', { at: { x: 0, y: 1, z: 0 }, near: 8, far: 60, volume: 1 });
  }

  /** The knock, and hundreds that answer it, nearer every time. */
  private *many(): Tale {
    let n = 0;
    while (!this.calm) {
      for (const after of [0.3, 0.3, 0.5, 0.6]) {
        if (this.calm) return;
        const long1 = after === 0.6;
        audio.play('drum', { volume: Math.min(1, 0.4 + n * 0.14), pitch: long1 ? 0.7 : 0.95 });
        if (n > 0) audio.play('knock', { volume: Math.min(0.9, n * 0.2), pitch: rng.range(0.7, 1.3) });
        this.fx.shake(Math.min(0.1, 0.02 + n * 0.015), 0.25);
        yield* wait(after);
      }
      n += 1;
    }
  }
}
