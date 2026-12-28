import { audio, Behavior, math, saves, vars, world } from 'retro32';

/** The puddle that should not be there. */
const PUDDLE = { x: 0.9, z: 176 };

/** The evening after the rain: they quarrel, a drum beats under the water, and the ground gives way. */
export default class Evening extends Behavior {
  /** Seconds between two beats of the drum, or 0. */
  drum = 0;
  beat = 0;
  /** Seconds since the ground has given way, or -1. */
  broke = -1;
  /** Seconds since he has let go, or -1. */
  gone = -1;
  x = 0;
  z = 0;
  near = 0;

  onStart(): void {
    vars.set('busy', 0);
    vars.set('crowd', 24);
    vars.set('traffic', 4);
    saves.save();
    audio.ambience('air-street', { volume: 0.35 });
    audio.music(undefined, { fade: 3 });
    audio.echo(0.9, 0.1);
  }

  onDialogueEvent(name: string): void {
    if (name === 'drum') this.drum = 1.15;
    if (name === 'let-go') {
      this.gone = 0;
      world.find('Youssef in the water')?.animation?.play('fall');
      audio.play('spring', { volume: 0.9 });
      audio.music('under', { fade: 2, volume: 0.4 });
    }
  }

  onUpdate(dt: number): void {
    const [me, hero, camera, talk] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Camera')?.camera3D, world.find('Talk')?.dialogue];
    if (!me || !hero || !camera || !talk) return;
    if (this.drum > 0 && this.gone < 0) {
      this.beat += dt;
      if (this.beat > this.drum) {
        this.beat = 0;
        audio.play('drum', { volume: this.broke < 0 ? 0.5 : 0.8 });
      }
    }
    const double = world.find('Youssef in the water')?.transform3D;
    if (this.broke < 0) {
      this.near = math.clamp(this.near + (talk.playing ? dt * 0.7 : -dt * 0.9), 0, 1);
      const n = this.near * this.near * (3 - 2 * this.near);
      me.x = math.lerp(me.x, hero.x * 0.8, math.clamp(dt * 4, 0, 1));
      me.z = math.lerp(me.z, hero.z, math.clamp(dt * 6, 0, 1));
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.55 + 0.3 * n, 1.35 + 0.1 * n, 3.7 - 0.8 * n];
      // The drum has called them, and they stand at the water.
      if (vars.get('heard_drum') === true && !talk.playing && hero.z < PUDDLE.z + 2.6) {
        this.broke = 0;
        vars.set('busy', 1);
        audio.play('crack');
        world.shake(0.22, 1.3);
        [this.x, this.z] = [me.x, me.z];
      }
      return;
    }
    const before = this.broke;
    this.broke += dt;
    const sister = world.find('Rania');
    if (before < 0.55 && this.broke >= 0.55) {
      world.find('Youssef')?.teleport(0, 0.06, 214);
      audio.play('spring');
      world.find('Drops')?.burst(60);
    }
    if (double && this.gone < 0 && this.broke >= 0.55) {
      const u = math.clamp((this.broke - 0.55) / 0.35, 0, 1);
      double.y = math.lerp(0, -1.38, u) + 0.03 * math.sin(this.broke * 2.2) - 0.05 * math.clamp((this.broke - 1.5) / 6, 0, 1);
    }
    if (sister?.transform3D && sister.animation) {
      const [at, a] = [sister.transform3D, sister.animation];
      const k = math.clamp(dt * 4.5, 0, 1);
      [at.x, at.z] = [math.lerp(at.x, PUDDLE.x + 0.05, k), math.lerp(at.z, PUDDLE.z - 0.85, k)];
      at.yaw = math.PI;
      a.blend = 0.35;
      a.speed = 1;
      a.play('bend');
    }
    // The camera goes round to her side: one sees his face, her back, and the dark water.
    const t = math.clamp(this.broke / 1.8, 0, 1);
    const u = t * t * (3 - 2 * t);
    const lean = this.gone < 0 ? 0 : math.clamp(this.gone / 2.4, 0, 1);
    const v = lean * lean * (3 - 2 * lean);
    // The aim lies 0.25 to the side, 1.25 above and 0.6 before this figure.
    [me.x, me.y, me.z] = [math.lerp(this.x, PUDDLE.x - 0.25, u), math.lerp(-0.72 * u, -1.35, v), math.lerp(this.z, PUDDLE.z + 0.6, u)];
    const [ex, ey, ez] = [math.lerp(math.lerp(0.55, 1.9, u), 0.25, v), math.lerp(math.lerp(1.35, 1.75, u), 0.55, v), math.lerp(math.lerp(3.7, 1.5, u), -0.35, v)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [ex, ey - me.y, ez];
    if (this.broke > 1.9 && before <= 1.9) talk.play('ch1-s3-fall', 'hand');
    if (this.gone >= 0) {
      const was = this.gone;
      this.gone += dt;
      if (double) double.y = -1.43 - this.gone * this.gone * 6;
      if (was < 2.4 && this.gone >= 2.4) world.loadScene('reflection');
    }
  }
}
