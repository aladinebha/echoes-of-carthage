import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch6-s2-gallery';
const WHEELS = [-12, -29, -46];
const TALKS = ['wheel-1', 'wheel-2', 'wheel-3'];
/** How high the water stands in the groove after no, one, two, three wheels. */
const HIGH = [-0.9, -0.55, -0.36, -0.2];

/** The gallery behind the temple. It is dry, and she cannot hear him; with every wheel he shuts some water comes back, and with it her voice. */
export default class Gallery extends Behavior {
  since = 0;
  told = false;
  /** The wheel he is turning, and for how long. */
  turns = -1;
  time = 0;

  onStart(): void {
    vars.set('holding', 2);
    const shut = Number(vars.get('wheels_shut'));
    const water = world.find('Water in the groove')?.transform3D;
    if (water) water.y = HIGH[shut] ?? -0.9;
    if (shut > 0) this.told = true;
  }

  onUpdate(dt: number): void {
    const [hero, body, talk, water] = [world.find('Youssef')?.transform3D, world.find('Youssef')?.controller3D, world.find('Talk')?.dialogue, world.find('Water in the groove')?.transform3D];
    if (!hero || !body || !talk || !water) return;
    this.since += dt;
    if (!this.told && this.since > 1.8) {
      this.told = true;
      talk.play(DIALOGUE, 'dark');
    }
    const shut = Number(vars.get('wheels_shut'));
    const want = HIGH[shut] ?? -0.2;
    water.y += math.clamp(want - water.y, -dt * 0.2, dt * 0.2);
    if (shut > 0 && hero.z > (WHEELS[shut] ?? -99) - 1) vars.set('near_water', 3);
    if (this.turns >= 0) {
      this.time += dt;
      const wheel = world.find(`Wheel ${this.turns + 1}`)?.transform3D;
      if (wheel) wheel.yaw += dt * 2.6;
      if (this.time > 0.9 && this.time - dt <= 0.9) audio.play('creak', { pitch: 0.62 });
      if (this.time > 1.9) {
        const n = this.turns;
        this.turns = -1;
        vars.set('busy', 0);
        vars.set('wheels_shut', n + 1);
        vars.set('letters', 5);
        audio.play('knock', { pitch: 0.6 });
        audio.play('spring');
        talk.play(DIALOGUE, TALKS[n] ?? 'wheel-1');
      }
      return;
    }
    if (talk.playing) return;
    let hint = shut < 3 ? 'to_wheel' : 'to_light';
    const z = WHEELS[shut];
    if (z !== undefined && (hero.x + 1.5) * (hero.x + 1.5) + (hero.z - z) * (hero.z - z) < 4) {
      hint = 'shut_wheel';
      if (input.pressed('use')) {
        this.turns = shut;
        this.time = 0;
        vars.set('busy', 1);
        body.yaw = math.atan2(-(-1.75 - hero.x), -(z - hero.z));
        audio.play('creak', { pitch: 0.7 });
        return;
      }
    }
    if (hero.z < -56.5) {
      if (shut >= 3) world.loadScene('chamber');
      else hint = 'wheel_open';
    }
    if (Number(vars.get('prompted')) <= 1) {
      vars.set('prompt', texts.get(hint));
      vars.set('prompted', 2);
    }
  }
}
