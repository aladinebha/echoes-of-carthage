import { audio, Behavior, math, saves, vars, world } from 'retro32';

/** What the camera follows in a room or a lane: it stays behind him, between the walls, and comes nearer while somebody talks. */
export default class Follow extends Behavior<{
  /** Metres behind him, above the ground, and to the side. */
  back?: number;
  high?: number;
  side?: number;
  /** How far the camera may go. */
  left?: number;
  right?: number;
  first?: number;
  last?: number;
  /** What sounds here. */
  air?: string;
  music?: string;
  loud?: number;
  /** Seconds and strength of the echo. */
  echo?: number;
  wet?: number;
  /** Keeps the game when he comes in. */
  keep?: boolean;
}> {
  near = 0;
  since = 0;
  /** How far it has turned to the one who speaks, and where he is. */
  turned = 0;
  aimX = 0;
  aimZ = 0;
  /** Metres behind him: with 6 as aim it goes beside him, so that he hides nothing. */
  behind = 1.7;

  onStart(): void {
    const { air, music, loud = 0.35, echo = 0.7, wet = 0.08, keep = true } = this.props;
    vars.set('busy', 0);
    vars.set('view', 0);
    vars.set('prompted', 0);
    if (keep) saves.save(world.entered || undefined);
    if (air) audio.ambience(air, { volume: 0.22 });
    audio.music(music, { fade: 3, volume: loud });
    audio.echo(echo, wet);
  }

  onUpdate(dt: number): void {
    const [me, hero, camera] = [this.entity.transform3D, world.find(String(vars.get('player')))?.transform3D, world.find('Camera')?.camera3D];
    if (!me || !hero || !camera) return;
    const { back = 3.7, high = 1.35, side = 0.5, left = -99, right = 99, first = 999, last = -999 } = this.props;
    const talks = world.find('Talk')?.dialogue?.playing === true;
    this.near += math.clamp((talks ? 1 : 0) - this.near, -dt * 0.9, dt * 0.7);
    const n = this.near * this.near * (3 - 2 * this.near);
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 5, 0, 1);
    this.since += dt;
    [me.x, me.y, me.z] = [math.lerp(me.x, hero.x, k), math.lerp(me.y, hero.y, k), math.lerp(me.z, hero.z, k)];
    const aim = Number(vars.get('aim'));
    if (aim > 0) {
      vars.set('aim', aim - 1);
      this.behind = aim > 5 ? -0.1 : 1.7;
      [this.aimX, this.aimZ] = [Number(vars.get('aim_x')), Number(vars.get('aim_z'))];
    }
    this.turned += math.clamp(((talks || aim > 3) && aim > 0 ? 1 : 0) - this.turned, -dt * 1.1, dt * 0.9);
    const t = this.turned * this.turned * (3 - 2 * this.turned);
    const [dx, dz] = [this.aimX - hero.x, this.aimZ - hero.z];
    const far = math.clamp(math.sqrt(dx * dx + dz * dz), 0.5, 9);
    // Over his shoulder to the other one; the shoulder that is nearer to the lane.
    const s = dx > 0 ? -1 : 1;
    const [ox, oz] = [hero.x - (dx / far) * this.behind - (dz / far) * 0.75 * s, hero.z - (dz / far) * this.behind + (dx / far) * 0.75 * s + 0.5];
    const x = math.clamp(math.lerp(me.x + side + 0.35 * n, ox, t), left, right);
    const z = math.clamp(math.lerp(me.z + back - 0.9 * n, oz, t), last, first);
    const y = high + 0.12 * n + math.clamp(back - (z - me.z), 0, 3) * 0.22 * (1 - t) + 0.12 * t;
    // What it looks at: him, and then the middle between the two.
    const [ax, az] = [math.lerp(hero.x, this.aimX, 0.62 * t), math.lerp(hero.z, this.aimZ, 0.62 * t)];
    [me.x, me.z] = [math.lerp(me.x, ax, t), math.lerp(me.z, az + t, t)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [x - me.x, y, z - me.z];
  }
}
