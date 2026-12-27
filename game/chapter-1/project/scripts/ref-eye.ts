import { audio, Behavior, input, math, saves, texts, vars, world } from 'retro32';

/** How far the camera stands behind him, and how high above the ground (metres). */
const BACK = 3.7;
const HIGH = 1.3;
const DOOR = { x: -31.5, z: 305.5 };

/** What the camera follows. It turns to the church on the square, looks up while the button is held, and shows the words at the top. */
export default class Eye extends Behavior {
  since = 0;
  up = 0;
  view = 0;

  onStart(): void {
    vars.set('crowd', 40);
    vars.set('busy', 0);
    vars.set('traffic', 8);
    saves.save();
    audio.ambience('air', { volume: 0.22 });
    audio.music('under', { fade: 4, volume: 0.4 });
    audio.echo(2.6, 0.32);
  }

  onUpdate(dt: number): void {
    const [me, hero, line, camera] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Words')?.text2D, world.find('Camera')?.camera3D];
    if (!me || !hero || !line || !camera) return;
    this.since += dt;
    // On the avenue one looks along it, on the square to the cathedral.
    const wants = hero.z < 326 ? math.clamp((-hero.x - 1) / 7, 0, 1) * 1.45 : 0;
    this.view += (wants - this.view) * math.clamp(dt * 1.6, 0, 1);
    vars.set('view', this.view);
    const goal = input.down('use') && !(hero.x < DOOR.x + 6.5) ? 1 : 0;
    this.up += math.clamp(goal - this.up, -dt * 1.1, dt * 0.8);
    const u = this.up * this.up * (3 - 2 * this.up);
    me.x = math.lerp(me.x, hero.x * 0.9, math.clamp(dt * 4, 0, 1));
    me.z = math.lerp(me.z, hero.z, math.clamp(dt * 6, 0, 1));
    // The camera stays where it is; what it looks at rises, up to Rania's street.
    const lift = u * 6.9;
    me.y = lift;
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [math.sin(this.view) * BACK + 0.4 * (1 - u), HIGH - lift - 0.5 * u, math.cos(this.view) * BACK];
    camera.fovY = 0.96 - 0.76 * u;
    // The only lit door.
    const door = hero.x < DOOR.x + 6.5 && hero.z > DOOR.z - 5 && hero.z < DOOR.z + 5;
    if (door && input.pressed('use')) {
      audio.play('creak');
      world.loadScene('church');
    }
    const say = door ? texts.get('ref_enter') : this.since < 7 ? texts.get('ref_walk') : this.since < 14 ? texts.get('ref_up') : ' ';
    if (line.text !== say) line.text = say;
  }
}
