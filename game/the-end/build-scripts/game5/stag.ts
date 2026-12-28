import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch5-s4-stag';
/** The dry places on the way. There she is safe, and there she comes to when he has driven her back. */
const DRY = [-1, -15, -29, -43];
/** Where he stands while she is on her way to the next dry place. */
const STANDS = [
  { x: 1.6, z: -13 },
  { x: -2.2, z: -27 },
  { x: 2.0, z: -41 },
  { x: 0, z: -51.5 },
];

/** The Hollow Stag. He is not fought: while he looks, one stands still, and at the end one stands still before his antlers. */
export default class Stag extends Behavior {
  /** 0 he grazes, 1 he lifts his head, 2 he looks, 3 he runs at her, 4 he goes back, 5 he comes near, 6 he stands before her, 7 he steps aside, 8 he is gone. */
  does = 0;
  since = 0;
  round = 0;
  yaw = 0;
  /** The last dry place she has reached. */
  dry = -1;
  /** Seconds that she has stood still before him. */
  still = 0;
  said = false;
  told = false;
  writes = -1;
  push = 0;
  drives = 0;
  walked = 0;

  onStart(): void {
    this.dry = Number(vars.get('stag_dry'));
    this.yaw = this.entity.transform3D?.yaw ?? 0;
    const hero = world.find('Rania');
    if (this.dry >= 0) hero?.teleport(0, 0.06, DRY[this.dry] ?? 5);
  }

  onDialogueEvent(name: string): void {
    if (name === 'counted') vars.set('stag_counted', true);
    if (name === 'writes') {
      this.writes = 0;
      vars.set('busy', 1);
      audio.play('pencil');
    }
  }

  turns(want: number, most: number): void {
    const by = want - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }

  goes(x: number, z: number, pace: number, dt: number): boolean {
    const me = this.entity.transform3D;
    if (!me) return true;
    const [dx, dz] = [x - me.x, z - me.z];
    const far = math.sqrt(dx * dx + dz * dz);
    if (far < 0.25) return true;
    me.x += (dx / far) * pace * dt;
    me.z += (dz / far) * pace * dt;
    this.turns(math.atan2(-dx, -dz), dt * 3);
    this.walked += pace * dt;
    if (this.walked > 2.4) {
      this.walked = 0;
      audio.play('hoofs', { at: this.entity, volume: pace > 3 ? 0.9 : 0.5 });
    }
    return false;
  }

  begin(does: number): void {
    this.does = does;
    this.since = 0;
  }

  onUpdate(dt: number): void {
    const [me, a, hero, body, talk] = [this.entity.transform3D, this.entity.animation, world.find('Rania')?.transform3D, world.find('Rania')?.controller3D, world.find('Talk')?.dialogue];
    if (!me || !a || !hero || !body || !talk) return;
    this.since += dt;
    a.blend = 0.45;
    me.yaw = this.yaw;
    if (this.writes >= 0) {
      this.writes += dt;
      world.look.fade = math.clamp((this.writes - 1.6) / 2.2, 0, 1);
      if (this.writes > 2 && this.writes - dt <= 2) audio.play('pencil');
      if (this.writes > 5.2 && this.writes - dt <= 5.2) {
        vars.set('busy', 0);
        world.loadScene('morning');
      }
      return;
    }
    // Over her shoulder, so that both of them are seen.
    if (this.does === 5 || this.does === 6) [vars.set('aim_x', me.x), vars.set('aim_z', me.z), vars.set('aim', 5)];
    const pace = math.sqrt(body.velocityX * body.velocityX + body.velocityZ * body.velocityZ);
    if (!this.told && !talk.playing && hero.z < 5) {
      this.told = true;
      if (this.dry < 0) talk.play(DIALOGUE, 'reeds');
    }
    const next = this.dry + 1;
    if (this.does < 5 && next < 4 && hero.z < (DRY[next] ?? -99) + 1.4) {
      this.dry = next;
      vars.set('stag_dry', next);
      audio.play('drop');
      if (next === 0) talk.play(DIALOGUE, 'first');
      if (next === 2) talk.play(DIALOGUE, 'nest');
      if (next === 3) talk.play(DIALOGUE, 'blades');
      this.begin(4);
    }
    const eyes = world.find('Light in his chest')?.light;
    if (eyes) eyes.intensity = math.clamp(eyes.intensity + (this.does === 2 || this.does === 3 ? dt * 6 : -dt * 3), 0.35, 2.4);
    this.hint(hero, talk.playing);
    if (this.push > 0) {
      this.back(dt, hero);
      return;
    }
    if (talk.playing && this.does < 7) {
      if (this.does !== 4) a.play(this.does === 6 ? 'lower' : 'idle');
      return;
    }
    const by = math.atan2(-(hero.x - me.x), -(hero.z - me.z));
    const stand = STANDS[math.clamp(this.dry + 1, 0, 3)] ?? { x: 0, z: -51 };
    const near = (hero.x - me.x) * (hero.x - me.x) + (hero.z - me.z) * (hero.z - me.z);
    if (this.does === 0) {
      a.speed = 1;
      a.play('graze');
      this.turns(this.round % 2 ? 1.2 : -1.4, dt * 0.8);
      if (this.dry === 3 && hero.z < -45.2) {
        this.begin(5);
        audio.play('snort', { at: this.entity });
      } else if (this.since > 2.6 + 0.9 * ((this.round * 5) % 4) * 0.6) {
        this.begin(1);
        audio.play('snort', { at: this.entity });
      }
    } else if (this.does === 1) {
      a.play('look');
      this.turns(by, dt * 5);
      if (this.since > 0.85) this.begin(2);
    } else if (this.does === 2) {
      a.play('look');
      this.turns(by, dt * 5);
      const safe = DRY.some((z) => hero.z < z + 1.5 && hero.z > z - 1.5 && hero.x < 1.9 && hero.x > -1.9);
      if (pace > 0.35 && !safe) {
        this.begin(3);
        audio.play('growl', { pitch: 1.3 });
      } else if (this.since > 2.3) {
        this.round += 1;
        this.begin(0);
      }
    } else if (this.does === 3) {
      a.speed = 1.1;
      a.play('charge');
      this.goes(hero.x, hero.z, 11, dt);
      if (near < 3.6) this.hits(hero);
    } else if (this.does === 4) {
      a.speed = 1;
      a.play('walk');
      if (this.goes(stand.x, stand.z, 2.6, dt)) this.begin(0);
    } else if (this.does === 5) {
      a.speed = 0.8;
      a.play('walk');
      if (pace > 0.35 && this.since > 1.2) this.hits(hero);
      else if (near < 7.4 || this.goes(hero.x, hero.z, 1.5, dt)) {
        this.begin(6);
        this.still = 0;
      }
    } else if (this.does === 6) {
      a.speed = 1;
      a.play('lower');
      this.turns(by, dt * 2);
      if (pace > 0.35) {
        this.hits(hero);
        return;
      }
      this.still += dt;
      if (!this.said && this.still > 2.4) {
        this.said = true;
        talk.play(DIALOGUE, 'close');
      } else if (this.said && this.still > 5.4) {
        this.begin(7);
        audio.play('snort', { at: this.entity, pitch: 0.8 });
        audio.music('boy', { fade: 2, volume: 0.35 });
      }
    } else if (this.does === 7) {
      a.speed = 1;
      if (vars.get('stag_counted') !== true && !talk.playing && this.since > 1.8) talk.play(DIALOGUE, 'count');
      if (this.goes(3.9, -52, 1.6, dt)) {
        a.play('graze');
        this.turns(0.6, dt);
      } else a.play('walk');
      if (vars.get('stag_counted') === true && hero.z < -52.6 && !talk.playing) {
        this.does = 8;
        talk.play(DIALOGUE, 'voices');
        audio.play('breath');
      }
    }
  }

  /** He does not wound her. He pushes her away. */
  hits(hero: { x: number; z: number }): void {
    this.push = 0.01;
    this.drives += 1;
    this.said = false;
    vars.set('busy', 2);
    audio.play('thud');
    world.shake(0.1, 0.35);
    world.find('Rania')?.animation?.play('hit');
    vars.set('stag_drives', this.drives);
  }

  back(dt: number, hero: { x: number; z: number }): void {
    const t = this.push;
    this.push += dt;
    if (t < 0.5) hero.z += dt * 5 * (1 - t * 1.6);
    world.look.fade = t < 1.2 ? math.clamp((t - 0.45) / 0.6, 0, 1) : math.clamp((2.3 - t) / 0.9, 0, 1);
    if (t < 1.2 && this.push >= 1.2) {
      world.find('Rania')?.teleport(0, 0.06, this.dry < 0 ? 5 : (DRY[this.dry] ?? 5) + 0.4);
      const [me, stand] = [this.entity.transform3D, STANDS[math.clamp(this.dry + 1, 0, 3)]];
      if (me && stand) [me.x, me.z] = [stand.x, stand.z];
    }
    if (t < 2.3) return;
    this.push = 0;
    world.look.fade = 0;
    vars.set('busy', 0);
    this.begin(0);
    if (this.drives % 3 === 1) world.find('Talk')?.dialogue?.play(DIALOGUE, 'pushed');
  }

  hint(hero: { z: number }, talks: boolean): void {
    if (talks || this.push > 0 || Number(vars.get('prompted')) > 1) return;
    const say = this.does === 1 || this.does === 2 ? 'be_a_reed' : this.does === 5 || this.does === 6 ? 'dont_move' : this.does === 7 && vars.get('stag_counted') === true ? 'to_voices' : this.does === 0 || this.does === 4 ? 'he_grazes' : '';
    if (!say) return;
    vars.set('prompt', texts.get(say));
    vars.set('prompted', 2);
  }
}
