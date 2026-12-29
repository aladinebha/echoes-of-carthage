import { audio, world } from 'retro32';
import { Friend } from './friend';
import { GlassEcho } from './glass';
import { bearing, long, type Tale, until, wait } from './kit';
import { Jet, Pressure, Valve } from './pressure';
import { Silt } from './silt';
import { Stage } from './stage';
import { VOICES } from './voices-beneath';
import { type Shot, shotsOf, Wisp } from './wisp';

/** The floor of everything behind the broken well. */
const HIGH = 2.4;
/** The way over the broken well, for the test player: down, and up again over what has fallen. */
const OVER = [
  { x: -3.9, z: -41.8, y: -9 },
  { x: -4.2, z: -43.4, y: -1.15 },
  { x: -4.5, z: -46.2, y: 0.55 },
  { x: -4.5, z: -50.4, y: HIGH },
  { x: -1.9, z: -50.8, y: HIGH },
  { x: 2.4, z: -51.9, y: HIGH },
] as const;
const STEPS = ['', 'well', 'pumps', 'valves', 'still'] as const;

/** C: the road beneath. The way down, what the pipes say, and the first echo. */
export default class Beneath extends Stage {
  protected override readonly voices = VOICES;
  private rania!: Friend;
  private shots: Shot[] = [];
  private jets: Jet[] = [];
  private valves: Valve[] = [];
  private gutter = 0;
  private over = 0;

  protected ready(): void {
    this.can = { launch: false, echo: false, climb: true };
    this.shots = shotsOf(this);
    for (let i = 1; i < 6; i += 1) {
      const [s, g, w, j, v] = [
        world.find(`Siltbound ${i}`),
        world.find(`Glass Echo ${i}`),
        world.find(`Echo Wisp ${i}`),
        world.find(`Jet ${i}`),
        world.find(`Valve ${i}`),
      ];
      if (s) this.foes.push(new Silt(s, this));
      if (g) this.foes.push(new GlassEcho(g, this));
      if (w) this.foes.push(new Wisp(w, this, this.shots));
      if (j) this.jets.push(new Jet(j, this, i * 1.5));
      if (v) this.valves.push(new Valve(v, i));
    }
    this.things = [...this.shots];
    const r = world.find('Rania');
    if (!r) throw new Error('Rania is not here');
    this.rania = new Friend(r);
    this.rania.look = this.hero;
    this.eye.back = -0.7;
    this.air.has('fx-motes');
    this.air.drips = 0.9;
    audio.ambience('air-under', { fade: 2, volume: 0.8 });
  }

  /** While somebody fights, everybody stays in the hall of the pumps. */
  override inside(x: number, z: number, radius: number): readonly [number, number] {
    return this.fighting ? this.room(x, z, radius) : [x, z];
  }

  protected override room(x: number, z: number, radius: number): readonly [number, number] {
    return [Math.min(7.6 - radius, Math.max(-7.4 + radius, x)), Math.min(-60.6 - radius, Math.max(-75 + radius, z))];
  }

  protected override always(dt: number): void {
    for (const s of this.shots) s.update(dt);
    for (const j of this.jets) j.update(dt);
    this.rania.update(dt, this.eye);
    // The water in the gutter runs, and it runs the wrong way: towards the avenue.
    this.gutter = (this.gutter + dt * 0.5) % 6;
    for (let i = 1; i < 3; i += 1) {
      const t = world.find(`Gutter ${i}`)?.transform3D;
      if (t) t.z = -20.2 + this.gutter * (i === 1 ? 1 : 0.5) - 3;
    }
  }

  override route(): { x: number; z: number; hop: boolean } | undefined {
    const { hero } = this;
    // Before a jet he waits until it has said its long word.
    if (hero.z < -25 && hero.z > -38) {
      const next = [-28, -32, -36].findIndex((z) => hero.z > z - 0.7 && hero.z < z + 2.2);
      const j = this.jets[next];
      if (j && hero.z > [-28, -32, -36][next]! + 0.9 && j.free < 0.7) return { x: hero.x, z: hero.z, hop: false };
      return { x: 0.2, z: hero.z - 2, hop: false };
    }
    if (hero.z > -40.6 || hero.z < -52.6 || this.check === 'pumps') return undefined;
    const to = OVER[this.over];
    if (!to) return undefined;
    if (hero.ground && long(hero.x - to.x, hero.z - to.z) < 0.7 && hero.y > to.y - 0.2) this.over += 1;
    return { x: to.x, z: to.z, hop: this.over > 0 && hero.ground };
  }

  protected *tale(): Tale {
    const { hero, hud, rania } = this;
    const from = Math.max(0, STEPS.indexOf(this.check as (typeof STEPS)[number]));
    if (from === 0) {
      hero.put(0, 0.05, -0.2, 0);
      rania.put(0.6, 0, 0.95, 0);
      this.run(this.arrive('The road beneath'));
      yield* this.landed();
      yield* this.tunnel();
      this.keep('well');
    }
    if (from <= 1) {
      if (from === 1) {
        hero.put(0.4, 0.05, -39.6, 0);
        rania.put(-0.9, 0, -39.2, 0);
        yield* this.arrive('');
      }
      yield* this.well();
      this.keep('pumps');
    }
    if (from <= 2) {
      if (from === 2) {
        hero.put(2.8, HIGH + 0.05, -54, 0);
        yield* this.arrive('');
      }
      yield* this.pumps();
      this.keep('valves');
    }
    if (from <= 3) {
      if (from === 3) {
        hero.put(0, HIGH + 0.05, -68, 0);
        yield* this.arrive('');
      }
      rania.put(-6.4, HIGH, -72.4, 0);
      yield* this.puzzle();
      this.keep('still');
    } else {
      hero.put(6, HIGH + 0.05, -70, bearing(1, 0));
      rania.put(5, HIGH, -71, bearing(1, 0));
      yield* this.arrive('');
      yield* this.drains(true);
    }
    yield* this.water();
    hud.task('', 0);
    yield* this.leave('chamber');
  }

  /** Out of the dark, and the name of the place when he is here for the first time. */
  private *arrive(name: string): Tale {
    this.eye.settle(this.hero.yaw);
    if (name) this.hud.task(name, 5);
    yield* this.dawn(1);
  }

  /** He has come through the paving, and she comes after him. */
  private *landed(): Tale {
    const { hero, rania } = this;
    hero.hold('kneel', 0);
    rania.put(0, -40, 0, 0);
    audio.play('thud', { volume: 0.8 });
    this.fx.dust(0, 0.3, -0.4, 24);
    yield* wait(1.2);
    yield* this.talk(['Rania', 'Youssef! Say something!'], ['Youssef', 'Something.']);
    hero.release();
    rania.put(0.6, 0, 0.95, 0);
    this.fx.dust(0.6, 0.2, 0.95, 10);
    audio.play('step', { at: rania.entity, volume: 0.7 });
    this.chat(['Rania', 'It could have hit you. It hit the ground instead.'], ['Youssef', "I'll thank it later."]);
  }

  private *tunnel(): Tale {
    const { hero, rania, hud } = this;
    rania.follows(hero);
    const talk = this.talk.bind(this);
    this.offers.push({
      ...{ x: -1.0, y: 0, z: -7.8, near: 1.3, prompt: 'Listen' },
      *does(): Tale {
        audio.play('ticks', { at: { x: -1.6, y: 1, z: -7.8 }, volume: 0.6 });
        yield* talk(
          ['The radio', "Rania. There's a wall down there that isn't on the plans."],
          ['The radio', "If something knocks behind it, don't knock back."],
          ['Youssef', 'He sounds relaxed.'],
        );
      },
    });
    yield* this.reach({ x: -4.2, y: 0, z: -13.7, near: 1.4, prompt: 'Look' });
    hero.hold('calm', 0.3);
    this.faces(-4.95, -13.7);
    rania.goes(-3.1, -12.6);
    rania.look = { x: -4.9, z: -13.7 };
    this.eye.watch = { x: -4.95, y: 1.7, z: -13.7, much: 0.9 };
    yield* this.talk(['Youssef', "H. B. S. That's Dad."], ['Rania', 'October 2016.'], ['Youssef', "That's the week he died."]);
    yield* this.talk(['Rania', 'He built this wall. From our side.'], ['Youssef', 'And tonight someone broke it. From the other side.']);
    yield* this.talk(
      ['Youssef', 'You knew about the knocking.'],
      ['Rania', 'I heard it on Tuesday. I wanted you to hear it too.'],
      ['Youssef', 'You could have called me.'],
      ['Rania', "You'd have told me it was the pipes."],
    );
    this.eye.watch = undefined;
    hero.release();
    rania.look = hero;
    rania.follows(hero);
    hud.hint('Climb:  {jump},  at something that is not higher than you can reach', 7);
    yield* this.reach({ x: 0, y: 0, z: -24.6, near: 2.2, prompt: '', passed: () => hero.z < -23.6 });
    this.chat(['Rania', 'Listen. Three short, one long.'], ['Youssef', 'And then it breathes in.'], ['Rania', "That's when you go."]);
    yield* this.reach({ x: 0, y: 0, z: -39.4, near: 1.8, prompt: '', passed: () => hero.z < -38.4 });
  }

  private *well(): Tale {
    const { hero, rania } = this;
    this.over = 0;
    yield* wait(0.2);
    this.chat(['Youssef', 'Your plan said there was a floor here.'], ['Rania', "There's a crawlspace. I can fit. You can't."], ['Youssef', 'Lucky me.']);
    rania.goes(-1.7, -38.4);
    this.run(this.gone());
    this.offers.push();
    yield* this.reach({ x: 2.8, y: HIGH, z: -52.4, near: 1.6, prompt: '', passed: () => hero.z < -51.6 && hero.ground && hero.y > -0.4 });
    hero.life = Math.max(hero.life, 60);
  }

  /** She crawls away as soon as nobody looks. */
  private *gone(): Tale {
    const { hero, rania } = this;
    yield* until(() => hero.z < -44);
    rania.put(0, -40, -38, 0);
  }

  private *pumps(): Tale {
    const { hud, eye, rania } = this;
    yield* this.reach({ x: 1.6, y: HIGH, z: -63.4, near: 2.4, prompt: '', passed: () => this.hero.z < -62 && this.hero.ground });
    audio.music('battle', { fade: 1.2, volume: 0.5 });
    eye.back = 0;
    this.chat(['Youssef', 'You again.']);
    this.run(this.flood('sswsgsw', 3, 4, 6.5));
    yield* wait(2);
    yield* until(() => this.standing === 0);
    audio.music(undefined, { fade: 2.5 });
    this.mend(40);
    hud.hint('', 0);
    yield* wait(1);
    rania.put(-6.6, HIGH, -74.4, 0.4);
    audio.play('creak', { at: { x: -6.6, y: 3, z: -74 }, volume: 0.8 });
    rania.goes(-6.2, -72.4);
    yield* this.talk(['Rania', 'What was that noise?'], ['Youssef', 'Plumbing.']);
  }

  /** The emergency valve: turn the one that is quiet, and let go when it shakes. */
  private *puzzle(): Tale {
    const { hero, hud, rania, valves, fx } = this;
    const p = new Pressure(valves);
    let words = 0;
    let shocks = 0;
    this.chat(
      ['Rania', 'The way out is flooded. These three valves drain it.'],
      ['Rania', 'Turn the quiet one. When it shakes, let go.'],
      ['Youssef', "And if I don't?"],
      ['Rania', "Then you'll find out why."],
    );
    hud.task('Close the three valves', 8);
    hud.hint('Hold  {use}  at a valve whose lamp is green', 9);
    yield* wait(0.5);
    let turning: Valve | undefined;
    while (valves.some((v) => !v.done)) {
      yield;
      const dt = 1 / 60;
      const moved = p.update(dt);
      this.holding = p.alarm;
      const here = valves.find((v) => !v.done && v.near(hero.x, hero.z) < 1.45);
      // Where to go is where it is quiet.
      const best = valves.find((v) => !v.done && !v.loaded);
      this.goal = best && best !== here ? { x: best.x, y: HIGH, z: best.z + 1, near: 0.5, prompt: '' } : undefined;
      const holds = here !== undefined && this.pad.down('use') && (hero.doing === 'free' || turning === here);
      if (here && !turning) hud.prompt = here.loaded ? 'It shakes. Wait' : '{do}   Hold to turn';
      if (turning && (!holds || turning.done)) {
        turning = undefined;
        hero.release();
      }
      if (holds && here && !turning && !here.done) {
        turning = here;
        hero.hold('guard', 0.12);
        this.faces(here.x, here.z);
      }
      if (turning?.loaded) {
        // Too late: it throws him back, and a part of the work is lost.
        const v = turning;
        [turning, v.turned] = [undefined, Math.max(0, v.turned - 0.2)];
        hero.release();
        hero.stung(9, v.x, v.z - 0.5, 8);
        fx.dust(v.x, HIGH + 0.8, v.z + 0.4, 14);
        audio.play('hiss', { at: hero.entity, volume: 1 });
        shocks += 1;
        if (shocks === 1) this.chat(['Youssef', "It's shaking!"], ['Rania', 'I said let go!']);
      }
      turning?.turn(dt, 4.6);
      for (const v of valves) v.update(dt, v === turning, v.loaded ? 0 : p.alarm);
      const done = valves.filter((v) => v.done).length;
      if (done > words) {
        words = done;
        audio.play('thud', { volume: 0.9 });
        if (done === 1) this.chat(['Rania', "That's one. Two to go."]);
        if (done === 2) this.chat(['Youssef', "It's knocking harder now."], ['Rania', "I don't think it likes you."]);
      }
      if (moved) fx.shake(0.05, 0.3);
    }
    [this.goal, this.holding, hud.prompt] = [undefined, undefined, ''];
    hero.release();
    for (const v of valves) v.update(1 / 60, false, 0);
    rania.look = hero;
    yield* this.drains(false);
    yield* this.talk(['Rania', "You've got Dad's hands."], ['Youssef', 'Did he close these too?'], ['Rania', 'Every one of them.']);
    hero.hold('calm', 0.3);
    yield* wait(1.4);
    hero.release();
  }

  /** The water runs off the stairs. */
  private *drains(quick: boolean): Tale {
    for (const v of this.valves) {
      v.turned = 1;
      v.update(1 / 60, false, 0);
    }
    const all = [world.find('Water on the stairs'), world.find('Light on the stairs')];
    if (!quick) {
      audio.play('rush', { at: { x: 9, y: 2, z: -70 }, volume: 1 });
      this.eye.watch = { x: 9, y: 2.2, z: -70, much: 1 };
      this.fx.shake(0.05, 2.5);
      for (let t = 0; t < 1; t += 1 / 210) {
        for (const w of all) {
          const p = w?.transform3D;
          if (p) p.y = 2.36 - 2.7 * t * t;
        }
        yield;
      }
      this.eye.watch = undefined;
    }
    for (const w of all) w?.destroy();
    world.find('Too deep')?.destroy();
  }

  /** The room with the still water, and the scene there. */
  private *water(): Tale {
    const { hero, rania, eye } = this;
    rania.follows(hero);
    eye.back = -0.5;
    yield* this.reach({ x: 17.4, y: 0, z: -70, near: 1.9, prompt: '', passed: () => hero.x > 16.2 });
    yield* this.talk(
      ['Rania', 'When Carthage burned, thousands of people hid down here.'],
      ['Rania', "They had a knock. Three short, one long. Open, it's us."],
      ['Youssef', 'So?'],
      ['Rania', 'Someone locked the door behind them. And never came back.'],
    );
    yield* this.talk(
      ['Youssef', 'So those things are them?'],
      ['Rania', 'No. Those people are gone. This is only mud.'],
      ['Rania', 'It lay beside them and learned one thing. Knock until someone opens.'],
    );
    yield* this.reach({ x: 23.6, y: 0, z: -71.4, near: 1.9, prompt: '', passed: () => hero.x > 22.4 });
    rania.follows(undefined);
    yield* this.scene('cin-ch01-02', () => {
      hero.put(24, 0.05, -71.2, bearing(1, 0.2));
      rania.put(23.3, 0, -69.2, bearing(1, -0.2));
    });
    rania.follows(hero);
    yield* wait(0.4);
    this.chat(['Rania', 'Youssef?'], ['Youssef', "It's nothing. Come on."]);
    yield* this.reach({ x: 29.6, y: 0, z: -70, near: 2.3, prompt: '' });
  }
}
