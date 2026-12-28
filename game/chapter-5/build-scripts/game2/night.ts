import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch2-s4-night';
const FIRES = [
  { x: 5.2, z: -18.6 },
  { x: 4.4, z: -30.6 },
  { x: 3.6, z: -42.2 },
];
const LAMP = { x: 5.2, z: -6.9 };
/** Seconds from one wave to the next. */
const TIDE = 9;

/** The night on the shore: a flame that must not be run with, waves that come up to the ends of the walls, and three fires. */
export default class Night extends Behavior {
  since = 0;
  /** How much of the flame is left, from 0 to 1. */
  flame = 0;
  wet = 0;
  told = false;
  /** Seconds since the ship has turned away. */
  sails = 0;
  over = false;

  onStart(): void {
    vars.set('holding', 0);
    vars.set('flame', 0);
  }

  onDialogueEvent(name: string): void {
    if (name === 'voice') audio.play('breath', { volume: 0.7 });
    if (name === 'ship') audio.play('toll', { volume: 0.25, pitch: 0.7 });
  }

  /** How far up the beach the water is now (x; the sea lies to the left). */
  edge(): number {
    const t = this.since / TIDE;
    const wave = 0.5 - 0.5 * math.cos(t * math.TAU);
    return -3 + 5.6 * wave * wave * wave;
  }

  onUpdate(dt: number): void {
    const [hero, talk, body, wave, foam] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue, world.find('Youssef')?.controller3D, world.find('Wave')?.transform3D, world.find('Foam')?.transform3D];
    if (!hero || !talk || !body || !wave || !foam) return;
    this.since += dt;
    const edge = this.edge();
    wave.x = edge - 9;
    foam.x = edge;
    foam.y = 0.018 + 0.012 * math.sin(this.since * 7);
    if ((this.since % TIDE) - dt < 0) audio.play('rush', { volume: 0.22, pitch: 0.45 });
    const near = (p: { x: number; z: number }) => (hero.x - p.x) * (hero.x - p.x) + (hero.z - p.z) * (hero.z - p.z);
    const pace = math.sqrt(body.velocityX * body.velocityX + body.velocityZ * body.velocityZ);
    const lit = FIRES.map((_, i) => vars.get(`fire_${i + 1}`) === true);
    const all = lit.every((q) => q);
    const met = vars.get('met_monica') === true;
    const done = vars.get('monica_done') === true;
    const has = Number(vars.get('holding')) === 2;
    let hint = '';

    if (has) {
      // Running costs the flame, standing still gives it back.
      this.flame = math.clamp(this.flame + (pace > 2.4 ? -dt * 0.75 : dt * 0.35), 0, 1);
      if (pace > 2.4 && !this.told) {
        this.told = true;
        this.say('flame_low');
      }
      const drowned = hero.x < edge - 0.15;
      if (this.flame <= 0 || drowned) {
        vars.set('holding', 0);
        this.say(drowned ? 'flame_wet' : 'flame_out');
        audio.play(drowned ? 'drop' : 'breath', { volume: 0.8 });
        this.told = false;
      }
    }
    if (hero.x < edge - 0.15 && this.wet <= 0) {
      this.wet = 1.2;
      audio.play('drop', { volume: 0.8 });
      world.find('Splash')?.teleport(hero.x, 0.1, hero.z);
      world.find('Splash')?.burst(24);
    }
    this.wet -= dt;

    const take = near(LAMP) < 3.2 || FIRES.some((p, i) => lit[i] && near(p) < 5);
    if (met && !all && Number(vars.get('holding')) !== 2 && take) {
      hint = 'take_flame';
      if (input.pressed('use') && !talk.playing) {
        vars.set('holding', 2);
        this.flame = 1;
        audio.play('spark');
      }
    } else if (has)
      for (const [i, p] of FIRES.entries())
        if (!lit[i] && near(p) < 5) {
          hint = 'light_fire';
          if (input.pressed('use') && !talk.playing) {
            vars.set(`fire_${i + 1}`, true);
            audio.play('spark');
            audio.play('burn', { volume: 0.6 });
            const count = lit.filter((q) => q).length + 1;
            if (count === 3) vars.set('holding', 0);
            talk.play(DIALOGUE, `fire-${count}`);
          }
        }
    if (!hint && met && !all) hint = has ? 'to_fire' : 'no_flame';
    if (!hint && all && !done) hint = 'to_monica';
    if (all && !done && near(LAMP) < 6 && !talk.playing) {
      hint = 'talk';
      if (input.pressed('use')) talk.play(DIALOGUE, 'away');
    }
    if (done && vars.get('heard_mother') !== true) {
      hint = 'to_water';
      if (hero.x < 0.6 && !talk.playing) talk.play(DIALOGUE, 'mother');
    }
    // Then it burns on the hill, and the way goes up there.
    const burns = vars.get('heard_mother') === true;
    const glow = world.find('Glow on the hill')?.light;
    if (glow) glow.intensity = math.lerp(glow.intensity, burns ? 1.5 : 0, math.clamp(dt, 0, 1));
    const smoke = world.find('Fire on the hill')?.particles;
    if (smoke) smoke.playing = burns;
    if (burns && !talk.playing && !this.over) {
      hint = hero.z > 1.5 ? 'up_hill' : 'to_hill';
      if (hero.z > 1.5 && input.pressed('use')) {
        this.over = true;
        vars.set('busy', 1);
        world.loadScene('temple');
      }
    }
    if (hint && !talk.playing) {
      vars.set('prompt', texts.get(hint));
      vars.set('prompted', 3);
    }

    // The three fires, and the ship that does not come nearer.
    for (const [i] of FIRES.entries()) {
      const [fire, light] = [world.find(`Fire ${i + 1}`)?.particles, world.find(`Light of fire ${i + 1}`)?.light];
      if (fire) fire.playing = lit[i] === true;
      if (light) light.intensity = lit[i] ? 1.1 + 0.18 * math.sin(this.since * 9 + i * 2) * math.sin(this.since * 5.3) : 0;
    }
    if (lit.some((q) => q)) this.sails += dt;
    const ship = world.find('Ship')?.transform3D;
    if (ship) {
      [ship.x, ship.z] = [-46 - this.sails * 0.55, -52 - this.sails * 0.4];
      ship.y = -0.25 + 0.12 * math.sin(this.since * 0.8);
    }
    const lamp = world.find('Lamp of the ship')?.transform3D;
    if (ship && lamp) [lamp.x, lamp.y, lamp.z] = [ship.x + 1.5, ship.y + 3.2, ship.z + 1];
  }

  say(name: string): void {
    vars.set('caption', texts.get(name));
    vars.set('captioned', 170);
  }
}
