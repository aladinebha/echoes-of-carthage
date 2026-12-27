import { audio, Behavior, type Entity, math, vars, world } from 'retro32';

/** Which slabs of a row are gone before he comes: row, and the columns from left to right. */
const HOLES: Record<number, readonly number[]> = { 4: [0, 1], 5: [0, 1], 7: [2, 3], 8: [2, 3], 11: [0, 3], 12: [0, 3], 14: [1, 2, 3], 15: [1, 2, 3], 16: [2, 3], 19: [0, 1], 20: [0, 1] };
/** What lies on the street and is gone with it. */
const WATER = ['Puddle', 'Crack 1', 'Crack 2', 'Crack 3', 'Crack 4', 'Crack 5', 'Crack 6'];
const ROWS = 25;
const SIZE = 2.2;
const FIRST = 32.2;

/** The pavement of the promenade: slabs that lie still until the street breaks. Then it falls behind him, and here and there before him. */
export default class Ground extends Behavior<{
  /** How fast the edge comes after him, in metres a second. @min 0 @max 10 */
  pace?: number;
}> {
  slabs: { thing: Entity; row: number; column: number; falls: number; down: number }[] = [];
  edge = 41;
  since = 0;
  rumble = 0;

  onStart(): void {
    for (let row = 0; row < ROWS; row++)
      for (let column = 0; column < 4; column++) {
        const thing = world.find(`Slab ${row} ${column}`);
        if (thing) this.slabs.push({ thing, row, column, falls: -1, down: 0 });
      }
  }

  onUpdate(dt: number): void {
    const act = Number(vars.get('act'));
    const hero = world.find('Youssef')?.transform3D;
    if (act === 0 || !hero) return;
    if (this.since === 0) {
      const [whole, deep] = [world.find('Promenade')?.mesh, world.find('Below')?.mesh];
      if (whole) whole.visible = false;
      if (deep) deep.visible = true;
      for (const s of this.slabs) if (s.thing.mesh) s.thing.mesh.visible = true;
    }
    this.since += dt;
    // The edge waits a moment, then it is a little slower than he is; whoever stands still is caught.
    if (this.since > 0.7) this.edge -= (this.props.pace ?? 3.4) * dt;
    if (this.edge > hero.z + 8) this.edge = hero.z + 8;
    if (this.edge < 38.5) for (const name of WATER) {
      const mesh = world.find(name)?.mesh;
      if (mesh) mesh.visible = false;
    }
    this.rumble -= dt;
    if (this.rumble < 0) {
      this.rumble = 0.42;
      world.shake(0.035, 0.42);
      audio.play('break', { volume: 0.5 });
    }
    let under = act === 2;
    for (const s of this.slabs) {
      const [z, x] = [FIRST - s.row * SIZE, (s.column - 1.5) * SIZE];
      const hole = HOLES[s.row]?.includes(s.column) === true;
      if (s.falls < 0 && (z > this.edge + s.column * 0.35 || (hole && hero.z - z < 15) || (act === 2 && z > hero.z - 4))) {
        s.falls = 0;
        if (hole && s.column % 2 === 0) audio.play('slam', { at: s.thing, volume: 0.6 });
      }
      if (s.falls < 0) continue;
      s.falls += dt;
      // It trembles first: that is the warning.
      const t = s.falls - 0.35;
      const at = s.thing.transform3D;
      s.down = t < 0 ? math.sin(s.falls * 70) * 0.025 : -7 * t * t;
      if (at) {
        at.y = -0.2 + s.down;
        if (t > 0) at.yaw = (s.column - 1.5) * t * 0.35;
      }
      if (s.down < -12 && s.thing.mesh) s.thing.mesh.visible = false;
      const [ax, az] = [hero.x - x, hero.z - z];
      if (s.down < -0.5 && ax < SIZE / 2 && ax > -SIZE / 2 && az < SIZE / 2 && az > -SIZE / 2) under = true;
    }
    if (under && act === 1) {
      vars.set('act', 2);
      vars.set('caught', true);
      audio.play('hurt');
    }
    if (Number(vars.get('act')) === 2 && this.since > 0) world.find('Floor')?.teleport(0, -30, 0);
    const shine = world.find('Deep light');
    if (shine?.transform3D) {
      shine.transform3D.z = math.clamp(this.edge + 1, hero.z + 2, hero.z + 9);
      if (shine.light) shine.light.intensity = 1.6;
    }
  }
}
