import { audio, vars, world } from 'retro32';
import { Friend } from './friend';
import { bearing, long, smooth, type Tale, until, wait } from './kit';
import { Page } from './page';
import { Stage } from './stage';
import { VOICES } from './voices-surface';

/** The way from the gate of the building site to the taxi. */
const WAY = [
  [27.8, 158.6],
  [23.0, 151.2],
  [15.6, 138.6],
  [13.1, 133.5],
] as const;
const TAXI = { x: 13.4, z: 131, r: 2.0 } as const;

/** F: the avenue again, and somebody in a puddle. After it the page with what was reached. */
export default class Surface extends Stage {
  protected override readonly voices = VOICES;
  private rania!: Friend;
  private leads = 0;
  private ended = false;
  private tram = 0;

  protected ready(): void {
    this.can = { launch: true, echo: true, climb: false };
    const r = world.find('Rania');
    if (!r) throw new Error('Rania is not here');
    this.rania = new Friend(r);
    this.rania.look = this.hero;
    audio.ambience('air-street', { fade: 2, volume: 0.6 });
  }

  override inside(x: number, z: number, radius: number): readonly [number, number] {
    let [ax, az] = [Math.min(33.6 - radius, Math.max(10.2 + radius, x)), Math.min(170.6 - radius, Math.max(132.2 + radius, z))];
    // Through the gate, or not at all: the fence of the building site.
    if (ax > 26.8 && ax < 29.2 && az > 159 && az < 163.8) return [Math.min(29.2 - radius, Math.max(26.8 + radius, ax)), az];
    if (ax > 23.5 - radius && az > 159.5 - radius) {
      if (ax - 23.5 < az - 159.5) ax = 23.5 - radius;
      else az = 159.5 - radius;
    }
    const [dx, dz] = [ax - TAXI.x, az - TAXI.z];
    const far = Math.max(0.01, long(dx, dz));
    if (far < TAXI.r + radius) [ax, az] = [TAXI.x + (dx / far) * (TAXI.r + radius), TAXI.z + (dz / far) * (TAXI.r + radius)];
    return [ax, az];
  }

  override onCinematicEvent(name: string): void {
    // The sign on the shard answers the drawing for a moment.
    const m = name.startsWith('shine') ? world.find('Shard clay')?.mesh : undefined;
    if (m) m.glowStrength = Number(name.slice(6)) / 10;
  }

  protected override always(dt: number): void {
    const { rania } = this;
    // The night goes on, and so does the rain.
    this.air.rain = this.ended ? 'none' : 'falls';
    this.air.has(...(this.ended ? [] : ['fx-leaves']));
    const to = WAY[this.leads];
    // She goes ahead, and waits when he does not come.
    if (to && rania.there && (this.leads < 1 || long(this.hero.x - rania.x, this.hero.z - rania.z) < 6.5)) {
      rania.goes(to[0], to[1]);
      this.leads += 1;
      if (this.leads === WAY.length) this.run(this.opens2());
    }
    rania.update(dt, this.eye);
    this.tram += dt;
    const t = world.find('Metro')?.transform3D;
    if (t) t.x = 60 - Math.min(120, this.tram * 5.5);
  }

  /** She lays the notebook on the bonnet. */
  private *opens2(): Tale {
    yield* until(() => this.rania.there);
    this.rania.look = { x: TAXI.x, z: TAXI.z };
    this.rania.act('bend', 1.6);
    yield* wait(0.7);
    for (const m of ['page', 'dark']) world.find(`Notebook ${m}`)?.teleport(12.843, 0.921, 132.14);
    audio.play('page-turn', { volume: 0.8 });
  }

  protected *tale(): Tale {
    const { hero, rania, hud } = this;
    hero.put(28, 0.06, 163.2, 0);
    hero.carry(false);
    rania.put(29, 0, 161.4, bearing(-1, 1.8));
    this.leads = 9;
    // From the side: the frame over the shaft would stand between him and the eye.
    this.eye.settle(0.95, 0.12);
    this.run(this.dawn(1.6));
    audio.play('tram', { volume: 0.35 });
    yield* wait(1.7);
    this.chat(
      ['Youssef', 'The last metro. As if nothing happened.'],
      ['Rania', 'Come on. I want to check something.'],
      ['Youssef', 'We walked the whole avenue. Underneath it.'],
    );
    yield* wait(1.4);
    this.leads = 0;
    this.offers.push({
      ...{ x: 19.4, y: 0, z: 151.4, near: 1.6, prompt: 'Listen', found: true },
      *does(this: void): Tale {
        yield* listens();
      },
    });
    const listens = this.listens.bind(this);
    hud.task('Go with Rania', 5);
    yield* this.reach({ x: 12.0, y: 0, z: 133.3, near: 1.2, prompt: 'Lay the shard down' });
    hero.hold('calm', 0.2);
    this.faces(12.84, 132.1);
    yield* until(() => rania.there);
    yield* this.talk(
      ['Youssef', "That's Mum's notebook."],
      ['Rania', 'This is the last thing she drew.'],
      ['Youssef', 'Six rings. Six letters. Tunis is the H.'],
      ['Rania', "It's late, Youssef."],
    );
    yield* this.talk(['Youssef', 'That thing had a key. With a blue ribbon.'], ['Rania', 'Lots of keys have a ribbon.'], ['Youssef', 'Ours is blue.']);
    yield* this.scene('cin-ch01-06');
    yield* this.end();
  }

  /** What is left in the crack. */
  private *listens(): Tale {
    this.hero.hold('kneel', 0.2);
    yield* wait(0.6);
    for (const after of [0.32, 0.32, 0.55, 0.9]) {
      audio.play('drum', { volume: after > 0.8 ? 0.3 : 0.18, pitch: after > 0.8 ? 0.6 : 0.8 });
      yield* wait(after);
    }
    yield* this.talk(['Youssef', "It's still knocking. Just further away."]);
  }

  /** The page at the end. */
  private *end(): Tale {
    const page = new Page();
    this.ended = true;
    this.hud.shown = false;
    this.hero.hold();
    this.count();
    page.night(1);
    world.look.fade = 0;
    Page.over();
    audio.ambience(undefined, { fade: 3 });
    const { rows, mark } = Page.results();
    for (let t = 0; t < 1; t += 1 / 80) {
      page.heading('CHAPTER I COMPLETE', 'The Night That Never Ended', smooth(t));
      yield;
    }
    audio.play('toll', { volume: 0.4 });
    yield* wait(0.6);
    for (let i = 1; i <= rows.length; i += 1) {
      page.rows(rows.slice(0, i), 1);
      audio.play('lock', { volume: 0.3 });
      yield* wait(i === rows.length ? 0.7 : 0.28);
    }
    page.mark(mark, 1);
    audio.play('toll', { volume: 0.5, pitch: 1.3 });
    yield* wait(0.8);
    vars.set('check', 'over');
    if (this.number('bot') > 0) return;
    for (;;) {
      const at = yield* page.choose(['Play it again', 'Choose a part'], 446);
      if (at === 0) {
        page.fresh();
        vars.set('check', 'begin');
        world.loadScene('avenue');
        yield* wait(9);
      }
      page.heading('', '', 0);
      page.rows([], 0);
      page.mark('', 0);
      yield* page.parts(140);
      page.heading('CHAPTER I COMPLETE', 'The Night That Never Ended', 1);
      page.rows(rows, 1);
      page.mark(mark, 1);
    }
  }
}
