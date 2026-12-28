import { audio, Behavior, cinematics, input, math, saves, texts, vars, world } from 'retro32';

/** How far the camera stands behind him, and how high above the ground (metres). */
const BACK = 3.7;
const HIGH = 1.3;
const DOOR = { x: -31.5, z: 305.5 };
/** The fence across the promenade, and where the key lies in the end. */
const FENCE = 383;
const TRIES = 4;

/** What the camera follows. It turns to the church on the square, looks up while the button is held, and shows the words at the top. */
export default class Eye extends Behavior {
  since = 0;
  up = 0;
  view = 0;
  last = -1;
  /** Seconds in this part. */
  part = 0;
  low = 0;
  /** They have stopped at the steps, and the music with them. */
  calm = false;
  wide = 0;
  opened = false;

  onStart(): void {
    vars.set('crowd', 40);
    vars.set('busy', 0);
    vars.set('traffic', 8);
    vars.set('prompted', 0);
    for (const name of ['hands', 'hurts', 'blow', 'struck', 'chase', 'tries']) vars.set(name, 0);
    vars.set('safe', false);
    vars.set('view', 0);
    if (world.entered === 'After the fight') {
      vars.set('beat', 5);
      [this.since, this.last, this.part] = [20, 5, 9];
      vars.set('dry', false);
      vars.set('heard_dry', false);
      this.open(true);
    } else {
      vars.set('beat', 0);
      vars.set('key', false);
      saves.save();
      cinematics.play('under');
    }
    audio.ambience('air-under', { volume: 0.22 });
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
    const goal = Number(vars.get('hands')) === 0 && input.down('use') ? 1 : 0;
    this.up += math.clamp(goal - this.up, -dt * 1.1, dt * 0.8);
    const u = this.up * this.up * (3 - 2 * this.up);
    const beat = Number(vars.get('beat'));
    this.goOn(dt, beat, hero.x, hero.z);
    // In the fight it stands a little further back and looks a little towards the enemy, so that both are in the picture.
    const foe = beat === 2 || beat === 3 ? world.find('Siltbound 1')?.transform3D : undefined;
    const chased = Number(vars.get('chase')) === 1 && hero.x > -20;
    let [x, z, wide] = [hero.x * 0.9, hero.z, chased ? 1.5 : 0];
    if (foe) {
      const [dx, dz] = [foe.x - hero.x, foe.z - hero.z];
      x += math.clamp(dx, -5, 5) * 0.35;
      // When he has gone round it, the camera steps back so that nobody stands before the lens.
      if (dz > 0) z += math.clamp(dz, 0, 5);
      wide = 0.6 + math.clamp(dx < 0 ? -dx : dx, 0, 5) * 0.25;
    }
    this.wide = math.lerp(this.wide, wide, math.clamp(dt * 1.8, 0, 1));
    me.x = math.lerp(me.x, x, math.clamp(dt * 4, 0, 1));
    me.z = math.lerp(me.z, z, math.clamp(dt * 6, 0, 1));
    // The camera stays where it is; what it looks at rises, up to Rania's street.
    const lift = u * 6.9;
    me.y = lift;
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [math.sin(this.view) * (BACK + this.wide) + 0.4 * (1 - u), HIGH - lift - 0.5 * u + this.wide * 0.16, math.cos(this.view) * (BACK + this.wide)];
    camera.fovY = 0.96 - 0.76 * u;
    // The only lit door.
    const door = hero.x < DOOR.x + 6.5 && hero.z > DOOR.z - 5 && hero.z < DOOR.z + 5;
    const loose = beat === 0 && hero.z > FENCE && hero.z < FENCE + 2.4 && hero.x > -1.5 && hero.x < 1.5;
    const at = world.find('Key')?.transform3D;
    const key = beat === 4 && at !== undefined && at.y > 0 && (at.x - hero.x) * (at.x - hero.x) + (at.z - hero.z) * (at.z - hero.z) < 2.6;
    const fights = beat === 1 || beat === 2 || beat === 3 || chased;
    vars.set('hands', door || key ? 3 : loose ? 1 : fights ? 2 : 0);
    if (door && input.pressed('use')) {
      audio.play('creak');
      world.loadScene('church');
    }
    if (key && at && input.pressed('use')) {
      audio.play('take');
      vars.set('key', true);
      vars.set('beat', 5);
      saves.save('After the fight');
    }
    const say = world.find('Talk')?.dialogue?.playing ? ' ' : door ? texts.get('ref_enter') : loose ? texts.get('ref_loose') : key ? texts.get('ref_key') : (beat === 3 && this.part < 12) || (chased && this.part < 200 && this.low === 0 && Number(vars.get('hurts')) > 0) ? texts.get('ref_fight') : beat > 0 ? ' ' : this.since < 7 ? texts.get('ref_walk') : this.since < 14 ? texts.get('ref_up') : ' ';
    if (line.text !== say) line.text = say;
  }

  say(name: string, steps: number): void {
    vars.set('caption', texts.get(name));
    vars.set('captioned', steps);
  }

  /** The panel of the fence whose bar he has pulled out: it falls, and the way is open. */
  open(already: boolean): void {
    if (this.opened) return;
    this.opened = true;
    const panel = world.find('Loose panel')?.animation;
    if (panel) {
      panel.play('fall');
      if (already) panel.time = 0.9;
    }
    const bar = world.find('Bar in the fence')?.mesh;
    if (bar) bar.visible = false;
    world.find('Fence wall')?.teleport(0, -30, FENCE);
    if (already) return;
    audio.play('clang', { at: world.find('Loose panel') ?? this.entity });
    world.shake(0.06, 0.4);
  }

  /** What follows what. */
  goOn(dt: number, beat: number, x: number, z: number): void {
    if (beat !== this.last) {
      [this.part, this.last] = [0, beat];
      if (beat === 1) {
        this.open(false);
        audio.music(undefined, { fade: 2 });
      }
      if (beat === 3) audio.music('battle', { fade: 1.2, volume: 0.55 });
      if (beat === 4) {
        audio.music('under', { fade: 5, volume: 0.4 });
        vars.set('hurts', 0);
      }
    }
    this.part += dt;
    if (beat === 1 && this.part > 1.6) vars.set('beat', 2);
    // What she calls, and what he answers, while it goes on.
    const was = this.part - dt;
    if (beat === 2 && was < 0.6 && this.part >= 0.6) this.say('call_rises', 150);
    if (beat === 2 && was < 3 && this.part >= 3) this.say('call_what', 130);
    if (beat === 3 && was < 6 && this.part >= 6) this.say('call_behind', 120);
    if (beat === 5 && was < 4.2 && this.part >= 4.2) world.find('Talk')?.dialogue?.play('ch1-s4-siltbound', 'key');
    // What is left of it when it has sunk away.
    if (beat === 4 && this.part > 3.4) {
      const [key, foe] = [world.find('Key')?.transform3D, world.find('Siltbound 1')?.transform3D];
      if (key && foe && key.y < 0 && this.part < 3.6) {
        [key.x, key.y, key.z] = [math.clamp(foe.x, -2.9, 2.9), 0.01, foe.z];
        // Not behind his legs.
        const aside = key.x - x;
        if (aside * aside < 0.5) key.x = x + (x > 1.5 ? -0.8 : 0.8);
        audio.play('toll', { volume: 0.5 });
      }
    }
    // He holds it up and looks at it.
    if (beat === 5 && this.part < 4) {
      const key = world.find('Key')?.transform3D;
      if (key) {
        const t = math.clamp(this.part / 0.7, 0, 1);
        const gone = this.part > 3.4;
        [key.x, key.z] = [math.lerp(key.x, x + 0.62, t), math.lerp(key.z, z, t)];
        key.y = gone ? -5 : math.lerp(key.y, 1.28 + 0.02 * math.sin(this.part * 2), t);
        key.yaw = 0.5 * math.sin(this.part * 1.6);
      }
    }
    // On the square the others come out.
    if (Number(vars.get('chase')) === 0 && this.low === 0 && z < 326 && x < -4.5) {
      vars.set('chase', 1);
      audio.music('battle', { fade: 1.5, volume: 0.5 });
    }
    if (Number(vars.get('chase')) === 1 && !this.calm && x < -22.5) {
      this.calm = true;
      audio.music('under', { fade: 2.5, volume: 0.4 });
    }
    // Four blows are too many. It goes dark, and he stands there again.
    if (Number(vars.get('hurts')) < TRIES) return;
    this.low += dt;
    vars.set('busy', 1);
    world.look.fade = this.low < 1.8 ? math.clamp((this.low - 0.4) / 1.1, 0, 1) : math.clamp((3.2 - this.low) / 1.1, 0, 1);
    if (this.low - dt < 1.8 && this.low >= 1.8) {
      const again = beat < 4;
      world.find('Youssef')?.teleport(0, 0.06, again ? 385.5 : 328);
      const eye = this.entity.transform3D;
      if (eye) [eye.x, eye.z] = [0, again ? 385.5 : 328];
      vars.set('chase', 0);
      vars.set('tries', Number(vars.get('tries')) + 1);
      if (again) vars.set('beat', 1);
      audio.music('under', { fade: 2, volume: 0.4 });
    }
    if (this.low > 3.2) {
      world.look.fade = 0;
      this.low = 0;
      vars.set('hurts', 0);
      vars.set('busy', 0);
    }
  }
}
