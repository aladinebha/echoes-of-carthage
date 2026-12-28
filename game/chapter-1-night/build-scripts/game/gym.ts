import { vars, world } from 'retro32';
import { type Tale, until, wait } from './kit';
import { GlassEcho } from './glass';
import { Silt } from './silt';
import { Stage } from './stage';
import { type Shot, shotsOf, Wisp } from './wisp';

/** A floor and some of them, to try the fight. Not a part of the game. */
export default class Gym extends Stage {
  private shots: readonly Shot[] = [];

  protected ready(): void {
    const kind = String(vars.get('kind'));
    const shots = shotsOf(this);
    this.things.push(...shots);
    this.shots = shots;
    for (let i = 1; i < 9; i += 1) {
      const [silt, glass, wisp] = [world.find(`Siltbound ${i}`), world.find(`Glass Echo ${i}`), world.find(`Echo Wisp ${i}`)];
      if (silt && kind !== 'glass' && kind !== 'wisp') this.foes.push(new Silt(silt, this));
      if (glass && (kind === 'glass' || kind === 'all')) this.foes.push(new GlassEcho(glass, this));
      if (wisp && (kind === 'wisp' || kind === 'all')) this.foes.push(new Wisp(wisp, this, shots));
    }
  }

  protected *tale(): Tale {
    const many = this.number('many');
    yield* wait(0.3);
    for (;;) {
      this.foes.slice(0, many).forEach((f, i) => {
        const [x, z] = many === 1 ? [0, -3.2] : this.around(4, 6);
        f.wake(x + i * 0.01, z);
      });
      if (many === 0) yield* until(() => false);
      yield* until(() => this.standing === 0);
      vars.set('won', this.number('won') + 1);
      yield* wait(1);
    }
  }

  protected override always(dt: number): void {
    const { hero } = this;
    for (const s of this.shots) s.update(dt);
    vars.set('foe', this.foes.find((f) => f.doing !== 'asleep' && f.doing !== 'gone')?.doing ?? 'none');
    vars.set('state', `${hero.doing} ${hero.name ?? ''} ${hero.clip} ${hero.at.toFixed(2)} life ${Math.round(hero.life)} style ${this.style.rank}`);
  }
}
