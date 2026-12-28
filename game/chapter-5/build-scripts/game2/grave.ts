import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

const DIALOGUE = 'ch2-s2-grave';
const WELL = { x: 6.4, z: 0.2 };
const BASIN = { x: 0, z: -10.13 };
/** Where the birds come down, and how high it is there. */
const PLACES = [
  { x: 0.2, y: 0.36, z: -10.1 },
  { x: -0.21, y: 0.36, z: -10.2 },
  { x: 0.3, y: 0.89, z: -12.5 },
  { x: 0.72, y: 0.02, z: -9.35 },
];

/** Water for the basin on the grave: carried in a cup, and spilled by whoever runs. Then the cup is put on the ground, for the bird that does not fly. */
export default class Grave extends Behavior {
  since = 0;
  /** How full the basin is, and since when it has been full. */
  level = 0;
  shown = 0;
  full = -1;
  given = -1;
  drip = 0;
  told = false;

  onStart(): void {
    vars.set('holding', 0);
    vars.set('water', 0);
    if (vars.get('grave_done') === true) [this.level, this.shown, this.full, this.given] = [1, 1, 9, 20];
  }

  onUpdate(dt: number): void {
    const [hero, talk, body, surface, cup] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue, world.find('Youssef')?.controller3D, world.find('Water in the basin')?.transform3D, world.find('Cup on the ground')?.transform3D];
    if (!hero || !talk || !body || !surface || !cup) return;
    this.since += dt;
    const near = (x: number, z: number) => math.sqrt((hero.x - x) * (hero.x - x) + (hero.z - z) * (hero.z - z));
    const use = input.pressed('use') && !talk.playing;
    let water = Number(vars.get('water'));
    const pace = math.sqrt(body.velocityX * body.velocityX + body.velocityZ * body.velocityZ);
    if (vars.get('heard_grave') === true && !talk.playing && this.given < 0) vars.set('holding', 1);

    // Whoever runs spills.
    if (water > 0 && pace > 2.4) {
      water = math.clamp(water - dt * 0.3, 0, 1);
      this.drip += dt;
      if (this.drip > 0.4) {
        this.drip = 0;
        audio.play('drop', { volume: 0.35, pitch: 1.4 });
        world.find('Splash')?.teleport(hero.x, 0.9, hero.z);
        world.find('Splash')?.burst(7);
      }
      if (!this.told) {
        this.told = true;
        this.say('spills');
      }
    }
    let hint = '';
    if (vars.get('heard_grave') === true && this.full < 0) {
      if (near(WELL.x, WELL.z) < 1.9 && water < 0.95) {
        hint = 'fill';
        if (use) {
          water = 1;
          this.told = false;
          audio.play('spring', { volume: 0.5 });
        }
      } else if (near(BASIN.x, BASIN.z) < 2.3 && water > 0.05) {
        hint = 'pour';
        if (use) {
          this.level += water * 0.55;
          const first = this.level < 1 && water < 0.75 && vars.get('heard_ran') !== true;
          water = 0;
          audio.play('drop');
          audio.play('spring', { volume: 0.35, pitch: 1.3 });
          if (this.level >= 1) {
            this.full = 0;
            audio.play('birds', { volume: 0.5 });
          } else if (first) {
            vars.set('heard_ran', true);
            talk.play(DIALOGUE, 'first');
          }
        }
      } else if (water < 0.05) hint = this.level > 0 ? 'again_well' : 'to_well';
      else hint = 'carry';
    }
    this.shown += math.clamp(math.clamp(this.level, 0, 1) - this.shown, -dt, dt * 0.5);
    surface.y = 0.3 + 0.055 * this.shown;

    if (this.full >= 0) {
      const was = this.full;
      this.full += dt;
      if (was < 2.6 && this.full >= 2.6 && this.given < 0) talk.play(DIALOGUE, 'full');
      if (this.full > 3 && this.given < 0 && !talk.playing) {
        hint = near(BASIN.x, BASIN.z) < 2.6 ? 'cup_down' : '';
        if (hint && use) {
          this.given = 0;
          vars.set('holding', 0);
          [cup.x, cup.y, cup.z] = [0.62, 0.01, -9.62];
          audio.play('take', { volume: 0.4, pitch: 1.5 });
        }
      }
    }
    if (this.given >= 0) {
      const was = this.given;
      this.given += dt;
      if (was < 4.5 && this.given >= 4.5) talk.play(DIALOGUE, 'drinks');
    }
    this.birds(dt);
    if (hint && !talk.playing) {
      vars.set('prompt', texts.get(hint));
      vars.set('prompted', 3);
    }
    vars.set('water', water);
  }

  say(name: string): void {
    vars.set('caption', texts.get(name));
    vars.set('captioned', 150);
  }

  birds(dt: number): void {
    for (const [i, place] of PLACES.entries()) {
      const bird = world.find(`Bird ${i + 1}`)?.transform3D;
      if (!bird) continue;
      const lame = i === 3;
      if (lame) {
        // It was there the whole time, a little further off, and hops.
        const t = this.given < 1 ? 0 : math.clamp((this.given - 1) / 2.4, 0, 1);
        const hop = t > 0 && t < 1 ? math.sin(t * math.PI * 7) : 0;
        [bird.x, bird.z] = [math.lerp(2.3, place.x, t), math.lerp(-8.2, place.z, t)];
        bird.y = place.y + (hop > 0 ? hop : 0) * 0.05;
        bird.yaw = t < 1 ? 1.0 : 0.35 + math.sin(this.since * 0.9) * 0.05;
        continue;
      }
      const t = this.full < 0 ? 0 : math.clamp((this.full - i * 0.5) / 1.8, 0, 1);
      const away = 1 - t * t * (3 - 2 * t);
      [bird.x, bird.y, bird.z] = [place.x + away * (6 - 4 * i), place.y + away * 5 + (this.full < 0 ? 40 : 0), place.z - away * 7];
      bird.yaw = i * 2 + 0.6 * math.sin(this.since * 0.7 + i * 2);
    }
  }
}
