import { math, vars } from 'retro32';
import type { Foe } from './foe';
import { bearing, long, wrap } from './kit';
import type { Button, Pilot } from './pad';
import type { Goal, Stage } from './stage';

/**
 * Somebody who plays by themselves, so that a whole chapter can be tried from its beginning to its end again and again. They see what a player sees:
 * the lights that show where to go, who raises a hand, what can be done here. They are neither good nor bad at it.
 */
export class Bot implements Pilot {
  readonly holds = new Set<Button>();
  moveX = 0;
  moveY = 0;
  lookX = 0;
  lookY = 0;
  private t = 0;
  private press = 0;
  private swing = 0;
  private side = 1;
  private stuck = 0;
  private wasX = 0;
  private wasZ = 0;
  private around = 0;

  constructor(
    private readonly stage: Stage,
    /** 0: steps out of nothing. 1: out of nearly everything. */
    private readonly skill: number,
  ) {}

  update(dt: number): void {
    this.t += dt;
    this.holds.clear();
    [this.moveX, this.moveY, this.lookX, this.lookY] = [0, 0, 0, 0];
    this.press -= 1;
    const { hero, goal } = this.stage;
    if (!hero.up) return;
    const { holding, hud } = this.stage;
    if (holding !== undefined && holding < 0.3 && (hero.doing === 'held' || hud.prompt.endsWith('Hold to turn'))) this.holds.add('use');
    if (hero.doing === 'held') return;
    const way = this.stage.route();
    // Somebody who looks at everything on the way.
    const offer = this.skill > 0.4 ? this.stage.offers.find((o) => !o.again) : undefined;
    const wave = this.stage.comes();
    if (
      wave &&
      wave.soon < (wave.high ? 0.1 : 0.2) &&
      wave.soon > -0.04 &&
      hero.ground &&
      this.press <= 0 &&
      math.sin(this.t * 53.3) * 0.5 + 0.5 < this.skill + 0.2
    ) {
      this.tap(wave.high ? 'dodge' : 'jump', 20);
      return;
    }
    if (way) this.travels(way.x, way.z, way.hop, dt);
    else if (goal?.strike && !this.threatened()) {
      this.travels(goal.x, goal.z, false, dt);
      if (long(goal.x - hero.x, goal.z - hero.z) < 1.1 && this.press <= 0) this.tap('heavy', 26);
    } else if (this.stage.fighting) this.fights();
    else if (goal ?? offer) {
      const to = offer ?? this.beside(goal as Goal);
      this.travels(to.x, to.z, false, dt);
      if (this.stage.hud.prompt && this.press <= 0) this.tap('use', 20);
    }
  }

  /** What there is to see, in one line, for whoever reads along. */
  report(): void {
    const { hero, foes, goal, hud, check, clock } = this.stage;
    const there = foes
      .filter((f) => f.doing !== 'asleep' && f.doing !== 'gone')
      .map((f) => `${f.figure[0]}${Math.round(f.life)}${f.doing} ${Math.round(f.x)} ${f.y.toFixed(1)} ${Math.round(f.z)}`);
    const { eye } = this.stage;
    const [head, feet] = [eye.spot(hero.x, hero.y + 1.6, hero.z), eye.spot(hero.x, hero.y + 0.1, hero.z)];
    vars.set('view', `${eye.far.toFixed(1)} m, head ${head.map((v) => Math.round(v)).join(' ')}, feet ${feet.map((v) => Math.round(v)).join(' ')}`);
    vars.set(
      'state',
      `${clock.toFixed(1)} s, ${check || 'beginning'}: at ${hero.x.toFixed(1)} ${hero.y.toFixed(1)} ${hero.z.toFixed(1)}, ${hero.doing}, life ${Math.round(hero.life)}, ${there.join(' ') || (goal ? `goal ${goal.x} ${goal.z} ${hud.prompt}` : 'nothing')}`.slice(
        0,
        127,
      ),
    );
  }

  /** For `test=wander`: somebody who walks on to the theatre first, and later past every place instead of into it. */
  private beside(g: Goal): { x: number; z: number } {
    const { hero, check } = this.stage;
    if (String(vars.get('test')) !== 'wander' || g.prompt || g.strike) return g;
    if (check === 'begin' && !this.been) {
      this.been = hero.z > 149;
      return { x: 14, z: 152 };
    }
    if (this.for !== g) {
      this.for = g;
      this.lostSince = this.t;
      const [x, z] = [g.x - hero.x, g.z - hero.z];
      const far = Math.max(0.1, long(x, z));
      this.wrong = { x: g.x + (x * 6 - z * 7) / far, z: g.z + (z * 6 + x * 7) / far };
    }
    // After a while everybody looks where the mark is.
    return this.t - this.lostSince > 12 ? g : this.wrong;
  }

  private lostSince = 0;
  private been = false;
  private for: Goal | undefined;
  private wrong = { x: 0, z: 0 };

  /** Somebody stands so near that he has to see to them first. */
  private threatened(): boolean {
    const { hero, foes } = this.stage;
    return foes.some((f) => f.solid && f.doing !== 'hangs' && long(f.x - hero.x, f.z - hero.z) < 5);
  }

  private tap(b: Button, every: number): void {
    this.holds.add(b);
    this.press = every;
  }

  /** Pushes the stick towards a place, as the camera stands now. */
  private go(x: number, z: number, much = 1): void {
    const yaw = this.stage.eye.yaw;
    const far = Math.max(0.01, long(x, z));
    const [s, k] = [math.sin(yaw), math.cos(yaw)];
    this.moveX = ((x * k - z * s) / far) * much;
    this.moveY = ((-x * s - z * k) / far) * much;
  }

  private travels(tx: number, tz: number, hop: boolean, dt: number): void {
    const { hero, eye } = this.stage;
    let [x, z] = [tx - hero.x, tz - hero.z];
    const far = long(x, z);
    // Something is in the way: go round it for a moment.
    if (long(hero.x - this.wasX, hero.z - this.wasZ) < 0.6 * dt) this.stuck += dt;
    else this.stuck = Math.max(0, this.stuck - dt * 2);
    [this.wasX, this.wasZ] = [hero.x, hero.z];
    const climbs = this.stage.can.climb;
    // Water stands there: only an Echo Step gets through.
    if (this.stage.can.echo && this.stuck > 0.25 && this.stuck < 0.5 && hero.charges >= 1 && this.press <= 0) this.tap('echo', 12);
    // Over it, if it can be climbed; round it, if not.
    if (climbs && this.stuck > 0.25 && far > 0.6 && this.around <= 0 && this.press <= 0) this.tap('jump', 24);
    if (this.stuck > (climbs ? 1.5 : 0.5) && far > 0.6) [this.around, this.stuck, this.side] = [0.7, 0, -this.side];
    this.around -= dt;
    if (this.around > 0) [x, z] = [x * 0.3 - z * this.side, z * 0.3 + x * this.side];
    if (far > 0.35) this.go(x, z, far < 1.2 ? 0.5 : 1);
    this.lookX = math.clamp((-wrap(bearing(x, z) - eye.yaw) * 180) / 3.14159, -4, 4) * 0.6;
    if (hop && this.press <= 0) this.tap('jump', 30);
  }

  private fights(): void {
    const { hero, foes, locked } = this.stage;
    const there = foes.filter((f) => f.solid);
    const near = (f: Foe): number => long(f.x - hero.x, f.z - hero.z);
    const foe = locked ?? there.sort((a, b) => near(a) - near(b))[0];
    if (!foe) return;
    if (!locked && this.t > 1 && this.press <= 0) this.tap('lock', 30);
    // Somebody strikes: step aside, or hold the bar against it.
    const danger = there.find((f) => f.soon < 0.2 && near(f) < f.wide);
    if (danger && this.press <= 0 && math.sin(this.t * 91.7) * 0.5 + 0.5 < this.skill) {
      const [x, z] = [danger.x - hero.x, danger.z - hero.z];
      if (danger.pale && this.skill > 0.6 && math.sin(this.t * 37) > 0.3 && hero.armed) {
        this.holds.add('guard');
        return;
      }
      this.go(-z * this.side, x * this.side);
      this.tap('dodge', 26);
      this.side = -this.side;
      return;
    }
    const [x, z] = [foe.x - hero.x, foe.z - hero.z];
    const gap = near(foe) - foe.radius - hero.radius;
    if (!hero.armed) {
      const g = this.stage.goal;
      if (g) this.travels(g.x, g.z, false, 1 / 60);
      if (this.stage.hud.prompt && this.press <= 0) this.tap('use', 20);
      return;
    }
    if (gap > 1.5) this.go(x, z);
    if (gap < 2.2 && this.press <= 0) {
      this.swing += 1;
      const heavy = this.swing % 7 === 5 || (this.swing % 7 === 3 && this.stage.can.launch);
      this.tap(this.stage.can.echo && this.swing % 11 === 9 ? 'echo' : foe.y > hero.y + 1.4 && hero.ground ? 'jump' : heavy ? 'heavy' : 'light', 15);
    }
  }
}
