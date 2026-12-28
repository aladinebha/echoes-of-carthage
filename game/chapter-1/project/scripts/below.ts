import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

/** Heights and places come from the program that shaped the rock (`below.py`), in metres. */
const Y1 = -4.08;
const Y2 = -8.67;
const LAMP = { x: 1.35, z: -8.6 };
const GATES = [-3.5, 0, 3.5] as const;
const GATE = -49.17;
const HEAD = -50.64;
const BOWL = -43.54;
const STONE = { x: 4.6, z: -55.84 };
const POOL = { x: 4.6, z: -82.54 };
const least = (a: number, b: number): number => (a < b ? a : b);
const most = (a: number, b: number): number => (a > b ? a : b);
const LADDER = { x: 10, z: -88.94 };
/** Rooms: where they begin and end, how far the camera may go to the sides, and where the way in is. */
const ROOMS = [
  { from: -7.2, to: -28.2, left: -4.9, right: 4.9, door: 0 },
  { from: -39.14, to: -56.14, left: -6.4, right: 6.4, door: 0 },
  { from: -60.14, to: -68.14, left: 2.3, right: 6.9, door: 4.6 },
  { from: -72.14, to: -92.14, left: -3.8, right: 13, door: 4.6 },
] as const;

/** How high the ground is on the way down. */
const ground = (z: number): number =>
  z > 0 ? 0 : z > -7.2 ? (z / 7.2) * -Y1 : z > -29.4 ? Y1 : z > -38.04 ? Y1 + ((z + 29.4) / -8.64) * (Y2 - Y1) : Y2;

/**
 * Below the church: the vaults, where he takes a lamp, and the caves.
 * The riddle: one spring, three channels. Whoever closes one so that more runs in the others finds all three dry. It runs when all are open.
 */
export default class Below extends Behavior {
  since = 0;
  /** Each gate, from 0 (closed) to 1 (up). */
  up = [0, 1, 0];
  flow = 0;
  stone = 0;
  told = 0;
  glad = 0;
  face = 0;
  turned = 0;
  aimX = 0;
  aimZ = 0;

  onStart(): void {
    saves.save();
    audio.ambience('air-cave', { volume: 0.12 });
    audio.music(undefined, { fade: 5 });
    audio.echo(3.6, 0.5);
    vars.set('busy', 0);
    vars.set('view', 0);
    vars.set('prompted', 0);
    if (vars.get('spring')) [this.flow, this.stone] = [this.all() ? 1 : 0, 1];
    this.up = GATES.map((_, i) => (vars.get(`gate_${i + 1}`) ? 1 : 0));
    this.show();
  }

  all(): boolean {
    return GATES.every((_, i) => vars.get(`gate_${i + 1}`) === true);
  }

  /** Puts everything where the water and the gates say. */
  show(): void {
    for (const [i] of GATES.entries()) {
      const slab = world.find(`Gate ${i + 1}`)?.transform3D;
      if (slab) slab.y = Y2 + 0.42 + (this.up[i] ?? 0) * 0.95;
    }
    // It fills the basin, falls over its lip, goes along the wall, down the channels and into the bowls: one after the other.
    const part = (from: number, to: number): number => math.clamp((this.flow - from) / (to - from), 0, 1);
    const [fall, basin, lip, side, run, bowl] = [part(0, 0.05), part(0.03, 0.2), part(0.2, 0.24), part(0.24, 0.42), part(0.4, 0.75), part(0.72, 1)];
    this.water('Water from the rock', fall > 0);
    this.water('Water over the lip', lip > 0);
    const spring = world.find('Water of the spring')?.transform3D;
    if (spring) spring.y = Y2 + 0.76 + basin * 0.15;
    const along = world.find('Water along the wall');
    this.water('Water along the wall', side > 0);
    if (along?.transform3D) along.transform3D.scaleX = 0.02 + 7.4 * side;
    for (const [i] of GATES.entries()) {
      const [strip, disc, light] = [world.find(`Water ${i + 1}`), world.find(`Bowl ${i + 1}`), world.find(`Light of bowl ${i + 1}`)?.light];
      const long = (BOWL - 0.8 - HEAD) * run;
      this.water(`Water ${i + 1}`, run > 0);
      if (strip?.transform3D) [strip.transform3D.scaleZ, strip.transform3D.z] = [0.02 + long, HEAD + long / 2];
      if (disc?.transform3D) disc.transform3D.y = Y2 + 0.2 + bowl * 0.21;
      this.water(`Bowl ${i + 1}`, bowl > 0);
      if (light) light.intensity = bowl * 1.5;
    }
    const glow = world.find('Light of the spring')?.light;
    if (glow) glow.intensity = 0.35 + 1.5 * basin;
    const door = world.find('Stone in the way')?.transform3D;
    if (door) door.y = Y2 + 1.1 - this.stone * 2.3;
  }

  water(name: string, seen: boolean): void {
    const mesh = world.find(name)?.mesh;
    if (mesh && mesh.visible !== seen) mesh.visible = seen;
  }

  onUpdate(dt: number): void {
    const [me, hero, camera, light] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Camera')?.camera3D, world.find('Light of the lamp')];
    if (!me || !hero || !camera) return;
    this.since += dt;
    this.told = math.clamp(this.told - dt, 0, 9);
    const far = (x: number, z: number): number => math.sqrt((hero.x - x) * (hero.x - x) + (hero.z - z) * (hero.z - z));
    const use = input.pressed('use');
    let say = ' ';

    // The lamp.
    const has = vars.get('lamp') === true;
    if (!has && far(LAMP.x, LAMP.z) < 1.9) {
      say = texts.get('church_take');
      if (use) {
        vars.set('lamp', true);
        audio.play('spark', { at: this.entity });
      }
    }
    this.water('Lamp on the pillar', !has);
    this.water('Lamp in his hand', has);
    if (light?.transform3D && light.light) {
      const k = math.clamp(dt * 7, 0, 1);
      const [x, y, z] = has ? [hero.x + 0.75, hero.y + 1.3, hero.z + 0.25] : [LAMP.x - 0.3, Y1 + 1.55, LAMP.z];
      [light.transform3D.x, light.transform3D.y, light.transform3D.z] = has
        ? [math.lerp(light.transform3D.x, x, k), math.lerp(light.transform3D.y, y, k), math.lerp(light.transform3D.z, z, k)]
        : [x, y, z];
      // A flame is never quite still.
      light.light.intensity = 1.1 + 0.1 * math.sin(this.since * 9.1) + 0.07 * math.sin(this.since * 14.7);
    }
    // The quiet of the church ends at the wall without names.
    // At the pool a single flute has the tune.
    const small = vars.get('met_boy') === true && vars.get('boy_done') !== true;
    if (small && !audio.playing('boy')) audio.music('boy', { fade: 2, volume: 0.45 });
    if (!small && hero.z < -17 && !audio.playing('deep')) audio.music('deep', { fade: 6, volume: 0.4 });

    // The gates.
    let nearest = -1;
    for (const [i, x] of GATES.entries()) if (far(x, GATE) < 1.7 && (nearest < 0 || far(x, GATE) < far(GATES[nearest] ?? 0, GATE))) nearest = i;
    if (nearest >= 0) {
      const name = `gate_${nearest + 1}`;
      say = vars.get(name) ? texts.get('church_close') : texts.get('church_raise');
      if (use) {
        vars.set(name, vars.get(name) !== true);
        audio.play('scrape', { at: world.find(`Gate ${nearest + 1}`) ?? this.entity });
        this.told = vars.get(name) ? 0 : 6;
      }
    }
    const all = this.all();
    this.up = this.up.map((u, i) => math.clamp(u + (vars.get(`gate_${i + 1}`) ? dt : -dt) * 1.4, 0, 1));
    // It comes slowly, and is gone at once.
    const before = this.flow;
    this.flow = math.clamp(this.flow + (all ? dt / 7 : -dt / 1.6), 0, 1);
    if (before === 0 && this.flow > 0) audio.play('spring', { at: world.find('Water of the spring') ?? this.entity, far: 40 });
    if (this.flow >= 1 && !vars.get('spring')) {
      vars.set('spring', true);
      vars.set('word_done', true);
      this.glad = 2.5;
      audio.play('scrape', { at: world.find('Stone in the way') ?? this.entity, far: 40 });
    }
    // The way that the water has opened stays open.
    if (vars.get('spring')) this.stone = math.clamp(this.stone + dt * 0.45, 0, 1);
    if (hero.z < -28 && hero.z > -58) this.show();
    if (say === ' ' && far(STONE.x, STONE.z) < 2 && this.stone < 0.5) say = texts.get('church_shut');
    if (this.told > 0 && !all && nearest < 0) say = texts.get('church_dry');

    // The writer has seen it too.
    if (this.glad > 0) {
      this.glad -= dt;
      if (this.glad <= 0 && vars.get('met_writer') === true) world.find('Talk')?.dialogue?.play('ch1-s6-below', 'word-after');
    }
    if (far(LADDER.x, LADDER.z) < 1.8) {
      const done = vars.get('boy_done') === true;
      say = texts.get(done ? 'to_ladder' : 'not_yet');
      if (use && done) world.loadScene('ladder');
    }
    if (hero.z > 1.6 && this.since > 1) world.loadScene('church', 'At the low door');
    if (say === ' ' && this.since < 6) say = texts.get('church_walk');

    // The camera stays in the room: it does not go through a wall, and on stairs it looks down over his head.
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 5, 0, 1);
    [me.x, me.y, me.z] = [math.lerp(me.x, hero.x, k), math.lerp(me.y, hero.y, k), math.lerp(me.z, hero.z, this.since < 0.1 ? 1 : math.clamp(dt * 6, 0, 1))];
    const room = ROOMS.find((r) => me.z <= r.from && me.z > r.to);
    let [x, z] = [me.x + (room ? 0.35 : 0), least(me.z + 3.4, 1.8)];
    if (room) {
      // Between the pillars it keeps to the middle of a nave.
      if (room === ROOMS[0]) x = me.x > 1.9 ? 3.6 : me.x < -1.9 ? -3.6 : 0.2;
      x = math.clamp(x, room.left, room.right);
      // Close to the way in it looks through the opening.
      x = math.lerp(room.door, x, math.clamp((room.from - me.z - 1.6) / 1.6, 0, 1));
      if ((x - room.door) * (x - room.door) > 0.6) z = least(z, room.from - 0.5);
    }
    const high = most(me.y, ground(z)) + 1.62 + (3.4 - (z - me.z)) * 0.18;
    const s = this.since < 0.1 ? 1 : math.clamp(dt * 7, 0, 1);
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [math.lerp(camera.offsetX, x - me.x, s), math.lerp(camera.offsetY, high - me.y, s), math.lerp(camera.offsetZ, z - me.z, s)];
    // Over his shoulder to whoever speaks.
    const aim = Number(vars.get('aim'));
    const talks = world.find('Talk')?.dialogue?.playing === true;
    if (aim > 0) {
      vars.set('aim', aim - 1);
      [this.aimX, this.aimZ] = [Number(vars.get('aim_x')), Number(vars.get('aim_z'))];
    }
    this.turned += math.clamp((talks && aim > 0 ? 1 : 0) - this.turned, -dt * 1.1, dt * 0.8);
    if (this.turned > 0) {
      const t = this.turned * this.turned * (3 - 2 * this.turned);
      const [dx, dz] = [this.aimX - hero.x, this.aimZ - hero.z];
      const long = most(math.sqrt(dx * dx + dz * dz), 0.5);
      const side = dx > 0 ? -1 : 1;
      const [ox, oz] = [hero.x - (dx / long) * 1.8 - (dz / long) * 0.8 * side, hero.z - (dz / long) * 1.8 + (dx / long) * 0.8 * side];
      const [cx, cy, cz] = [math.lerp(me.x + camera.offsetX, ox, t), math.lerp(me.y + camera.offsetY, hero.y + 1.62, t), math.lerp(me.z + camera.offsetZ, oz, t)];
      [me.x, me.y, me.z] = [math.lerp(me.x, math.lerp(hero.x, this.aimX, 0.7), t), math.lerp(me.y, hero.y - 0.1, t), math.lerp(me.z, math.lerp(hero.z, this.aimZ, 0.7), t)];
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [cx - me.x, cy - me.y, cz - me.z];
    }
    // When she is seen in the pool, one looks down into it.
    this.face += math.clamp((Number(vars.get('view')) > 0 ? 1 : 0) - this.face, -dt * 0.8, dt * 0.6);
    if (this.face > 0) {
      const n = this.face * this.face * (3 - 2 * this.face);
      [me.y, me.z] = [math.lerp(me.y, Y2 - 0.6, n * 0.5), math.lerp(me.z, POOL.z + 2.2, n * 0.5)];
      camera.offsetY += 1.5 * n * 0.5;
    }
    if (world.find('Talk')?.dialogue?.playing || (say === ' ' && Number(vars.get('prompted')) > 0)) say = ' ';
    const line = world.find('Words')?.text2D;
    if (line && line.text !== say) line.text = say;
  }
}
