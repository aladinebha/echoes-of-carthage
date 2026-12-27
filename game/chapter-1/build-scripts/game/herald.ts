import { audio, Behavior, math, texts, vars, world } from 'retro32';

/** How many blows each part takes, and its three parts: the clock, the echoes, the watch. */
const LIVES = 11;
const DIALOGUE = 'ch1-s8-herald';

/**
 * The Crimson Herald. It strikes like a clock: a bell, then the blow. In the second part each of its blows comes twice, the second time from where it
 * stood before. In the third no blow reaches it until the watch lies in the puddle by the tower; then it stands still for a while.
 * `dread`: 0 it waits, 1 the clock, 2 the echoes, 3 the watch, 4 it stands still, 5 it is gone.
 */
export default class Herald extends Behavior {
  doing: 'waits' | 'walk' | 'slam' | 'slash' | 'sweep' | 'hurt' | 'fall' | 'gone' = 'waits';
  since = 0;
  done = false;
  yaw = 0;
  lives = LIVES;
  rest = 0;
  tick = 0;
  blows = 0;
  tries = 0;
  foot = 0;
  /** Seconds that it still stands. */
  stands = 0;
  homeX = 0;
  homeZ = 0;
  /** The second blow: seconds until it falls, or -1, and which one it is. */
  echo = -1;
  again: 'slam' | 'slash' | 'sweep' = 'slam';

  onStart(): void {
    const at = this.entity.transform3D;
    if (at) [this.homeX, this.homeZ, this.yaw] = [at.x, at.z, math.PI];
    vars.set('dread', 0);
    this.ghost(false);
  }

  ghost(seen: boolean): void {
    const at = world.find('Echo of the Herald')?.transform3D;
    if (at) at.y = seen ? 0 : -60;
  }

  onDialogueEvent(name: string): void {
    if (name === 'begin') {
      vars.set('dread', 1);
      this.begin('walk', 'walk', 1, 0.5);
      audio.music('battle', { fade: 1.5, volume: 0.5 });
    }
    if (name === 'gone') {
      this.begin('fall', 'fall', 0.8, 0.3);
      vars.set('dread', 5);
      audio.play('sink');
    }
  }

  begin(doing: Herald['doing'], clip: string, speed: number, blend: number): void {
    const a = this.entity.animation;
    if (!a) return;
    [this.doing, this.since, this.done] = [doing, 0, false];
    a.blend = blend;
    a.play(clip);
    a.time = 0;
    a.speed = speed;
  }

  say(name: string, steps: number): void {
    vars.set('caption', texts.get(name));
    vars.set('captioned', steps);
  }

  onUpdate(dt: number): void {
    const [at, a, hero, talk] = [this.entity.transform3D, this.entity.animation, world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!at || !a || !hero || !talk) return;
    const dread = Number(vars.get('dread'));
    const [toX, toZ] = [hero.x - at.x, hero.z - at.z];
    const far = math.sqrt(toX * toX + toZ * toZ);
    at.yaw = this.yaw;
    if (this.doing === 'waits') {
      a.play('idle');
      a.speed = 0.8;
      return;
    }
    if (this.doing === 'fall') {
      this.since += dt;
      if (this.since > 2) at.y -= dt * 0.7;
      if (this.since > 6) [this.doing, at.y] = ['gone', -60];
      this.ghost(false);
      return;
    }
    // While somebody speaks it stands there and listens.
    if (this.doing === 'gone' || talk.playing) {
      if (this.doing !== 'gone') a.speed = 0;
      return;
    }
    this.since += dt;
    this.rest += dt;
    if (this.tries !== Number(vars.get('tries'))) {
      // He begins again, but not from the very beginning.
      this.tries = Number(vars.get('tries'));
      this.lives = this.lives > 7 ? LIVES : this.lives > 3 ? 7 : 3;
      [at.x, at.z, this.echo, this.stands] = [this.homeX, this.homeZ, -1, 0];
      if (dread === 4) vars.set('dread', 3);
      this.ghost(false);
      this.begin('walk', 'walk', 1, 0.2);
    }
    this.time(dt);
    this.echoes(dt, hero.x, hero.z);

    if (Number(vars.get('struck')) === 5) {
      vars.set('struck', 0);
      audio.play(dread === 3 ? 'clang' : 'thud', { at: this.entity });
      world.shake(0.1, 0.3);
      if (dread === 3) this.say('no_use', 150);
      else {
        this.lives -= 1;
        if (this.lives <= 0) {
          audio.play('clang');
          world.shake(0.3, 0.9);
          audio.music(undefined, { fade: 2 });
          this.stands = 0;
          a.speed = 0;
          vars.set('beat', 0);
          talk.play(DIALOGUE, 'last');
          return;
        }
        if (this.lives === 7) {
          vars.set('dread', 2);
          this.say('twice', 300);
        }
        if (this.lives === 3) {
          vars.set('dread', 3);
          talk.play(DIALOGUE, 'watch');
        }
        if (dread !== 4) this.begin('hurt', 'hit', 1, 0.08);
      }
    }
    if (dread === 4) {
      // The watch lies in the water: it stands.
      if (this.stands <= 0) this.stands = 9;
      a.speed = 0;
      this.stands -= dt;
      if (this.stands <= 0) {
        vars.set('dread', 3);
        this.say('runs_again', 180);
        this.begin('walk', 'walk', 1.2, 0.3);
      }
      return;
    }

    const quick = dread === 3 ? 1.25 : 1;
    if (this.doing === 'walk') {
      this.face(toX, toZ, dt * 2.2);
      const pace = far > 7 ? 2.4 : 1.35 * quick;
      a.speed = pace / 1.35;
      if (far > 2.5) {
        at.x += (toX / far) * pace * dt;
        at.z += (toZ / far) * pace * dt;
        this.foot += dt * pace;
        if (this.foot > 1.1) {
          this.foot = 0;
          audio.play('stomp', { at: this.entity, volume: 0.7 });
        }
      }
      if (far < 3.2 && this.rest > 1.5 / quick) {
        this.blows += 1;
        const next = this.blows % 3 === 0 ? 'sweep' : this.blows % 2 === 0 ? 'slash' : 'slam';
        this.begin(next, next, quick, 0.2);
        // The bell always comes before the blow.
        audio.play('toll', { volume: 0.7 });
      }
    } else if (this.doing === 'slam' || this.doing === 'slash' || this.doing === 'sweep') {
      const hits = this.hits(this.doing);
      const t = a.time;
      if (t < hits - 0.35) this.face(toX, toZ, dt * 1.7);
      if (!this.done && t >= hits) {
        this.done = true;
        this.lands(at.x, at.z, this.yaw, hero.x, hero.z, this.doing);
        if (dread === 2) {
          [this.echo, this.again] = [1.35, this.doing];
          const other = world.find('Echo of the Herald');
          other?.teleport(at.x, 0, at.z);
          if (other?.transform3D) other.transform3D.yaw = this.yaw;
          const b = other?.animation;
          if (b) {
            b.blend = 0;
            b.play(this.doing);
            b.time = 0;
            b.speed = this.hits(this.doing) / 1.35;
          }
        }
      }
      if (t > hits + 0.9 || !a.playing) {
        this.rest = 0;
        this.begin('walk', 'walk', 1, 0.35);
      }
    } else if (this.doing === 'hurt' && this.since > 0.8) this.begin('walk', 'walk', 1, 0.25);
    this.shine(dread);
  }

  /** At which moment of its movement a blow lands (seconds). */
  hits(blow: 'slam' | 'slash' | 'sweep'): number {
    return blow === 'slam' ? 1.5 : blow === 'slash' ? 1.2 : 1.3;
  }

  /** The clock over the square: it ticks as long as it fights. */
  time(dt: number): void {
    this.tick += dt;
    if (this.tick < 1) return;
    this.tick -= 1;
    audio.play('ticks', { volume: 0.5 });
  }

  echoes(dt: number, x: number, z: number): void {
    if (this.echo < 0) return;
    const at = world.find('Echo of the Herald')?.transform3D;
    this.echo -= dt;
    if (at && this.echo <= 0) {
      this.lands(at.x, at.z, at.yaw, x, z, this.again);
      this.echo = -1;
      this.ghost(false);
    }
  }

  lands(x: number, z: number, yaw: number, heroX: number, heroZ: number, blow: string): void {
    audio.play(blow === 'slam' ? 'slam' : 'slash', { volume: 0.9 });
    world.shake(blow === 'slam' ? 0.16 : 0.07, 0.35);
    world.find('Drops')?.teleport(x - math.sin(yaw) * 1.8, 0.1, z - math.cos(yaw) * 1.8);
    world.find('Drops')?.burst(30);
    const [dx, dz] = [heroX - x, heroZ - z];
    const far = math.sqrt(dx * dx + dz * dz);
    const ahead = far > 0.01 ? (-math.sin(yaw) * dx - math.cos(yaw) * dz) / far : 1;
    // One that sweeps reaches to the sides, one from above only what stands before it.
    if (far < 3.2 && ahead > (blow === 'slam' ? 0.75 : 0.25) && vars.get('safe') !== true) vars.set('blow', 1);
  }

  shine(dread: number): void {
    const mesh = this.entity.find('Body')?.mesh;
    const light = this.entity.find('Light of the Herald')?.light;
    const swings = this.doing === 'slam' || this.doing === 'slash' || this.doing === 'sweep';
    const k = swings && !this.done ? 1 : 0.35;
    if (mesh) mesh.glowStrength = 0.15 + k * 0.6;
    if (light) light.intensity = 0.6 + k * (dread === 3 ? 1.8 : 1.2);
  }

  face(x: number, z: number, most: number): void {
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }
}
