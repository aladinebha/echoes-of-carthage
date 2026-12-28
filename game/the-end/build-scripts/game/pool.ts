import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch1-s6-below';

/** The boy at the pool. Whatever Youssef tries, the rim gives way to nobody: it rises with the boy, the water runs out of the hands, and it sinks with the stone. */
export default class Pool extends Behavior {
  doing: '' | 'lift' | 'hands' | 'stone' | 'face' | 'leaves' = '';
  since = 0;
  y = 0;
  rim = 0;
  water = 0;
  yaw = 0;

  onStart(): void {
    this.y = this.entity.transform3D?.y ?? 0;
    this.rim = world.find('Rim that rises')?.transform3D?.y ?? 0;
    this.water = world.find('Water of the pool')?.transform3D?.y ?? 0;
  }

  onDialogueEvent(name: string): void {
    if (name === 'lift' || name === 'hands' || name === 'stone') [this.doing, this.since] = [name, 0];
    if (name === 'lift' || name === 'stone') audio.play('scrape', { at: this.entity });
    if (name === 'hands') audio.play('drop', { at: this.entity });
    if (name === 'her-face') [this.doing, this.since] = ['face', 0];
    if (name === 'breath') for (const pitch of [0.7, 0.85, 1, 1.2]) audio.play('breath', { pitch });
    if (name === 'jasmine' && vars.get('met_boy') === true) {
      vars.set('jasmine', false);
      vars.set('jasmine_left', true);
      this.doing = '';
    }
  }

  onUpdate(dt: number): void {
    const [me, hero, talk, a] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue, this.entity.animation];
    const [rim, water, stone] = [world.find('Rim that rises')?.transform3D, world.find('Water of the pool')?.transform3D, world.find('Loose stone')?.transform3D];
    if (!me || !hero || !talk || !rim || !water || !stone) return;
    this.since += dt;
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    const done = vars.get('boy_done') === true;
    if (vars.get('met_boy') === true && dx * dx + dz * dz < 3.4 && !talk.playing) {
      vars.set('prompt', texts.get(done ? 'look_back' : 'help'));
      vars.set('prompted', 3);
      if (input.pressed('use')) talk.play(DIALOGUE, 'try');
    }
    if (talk.playing && this.doing !== 'face' && dx * dx + dz * dz < 9) [vars.set('aim_x', me.x), vars.set('aim_z', me.z), vars.set('aim', 3)];
    // Each of them goes there in a second and a half, stays while they talk, and comes back.
    const hold = this.doing && talk.playing ? 1 : 0;
    const to = (from: number, goal: number, pace: number): number => from + math.clamp(goal - from, -pace * dt, pace * dt);
    rim.y = to(rim.y, this.rim + (hold && this.doing === 'lift' ? 0.62 : hold && this.doing === 'stone' ? -0.3 : 0), 0.5);
    me.y = to(me.y, this.y + (hold && this.doing === 'lift' ? 0.62 : 0), 0.5);
    water.y = to(water.y, this.water + (hold && this.doing === 'stone' ? -0.34 : 0), 0.3);
    stone.y = to(stone.y, hold && this.doing === 'stone' ? this.y + 0.14 : -40, hold && this.doing === 'stone' ? 60 : 1e4);
    // She looks down into the water of the street, and is seen in the pool.
    const light = world.find('Light of her face')?.light;
    if (light) light.intensity = to(light.intensity, this.doing === 'face' && hold ? 1.6 : 0, 1.2);
    vars.set('view', this.doing === 'face' && hold ? 1 : 0);
    if (a) {
      a.blend = 0.5;
      a.play('idle');
      const by = (dx * dx + dz * dz < 6 && this.doing !== 'face' && talk.playing && talk.who === 'boy' ? math.atan2(-dx, -dz) : 0) - this.yaw;
      this.yaw += math.atan2(math.sin(by), math.cos(by)) * math.clamp(dt * 1.6, 0, 1);
      me.yaw = this.yaw;
    }
  }
}
