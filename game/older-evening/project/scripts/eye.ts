import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

/** What the camera follows, and what happens in the scene from one part to the next. */
export default class Eye extends Behavior {
  since = 0;
  last = -1;
  low = 0;
  near = 0;

  onStart(): void {
    const [me, hero] = [this.entity.transform3D, world.find('Youssef')?.transform3D];
    if (me && hero) this.entity.teleport(hero.x, 0, hero.z);
    world.look.fade = 1;
    audio.ambience('night', { volume: 0.5 });
    audio.music(undefined);
    audio.echo(1.6, 0.22);
  }

  onUpdate(dt: number): void {
    const [me, hero, foe, lens] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Siltbound')?.transform3D, world.find('Camera')?.camera3D];
    if (!me || !hero || !lens) return;
    const beat = Number(vars.get('beat'));
    if (beat !== this.last) {
      this.since = 0;
      this.last = beat;
      if (beat === 1) audio.music('mystery', { fade: 3, volume: 0.6 });
      if (beat === 3) audio.music('battle', { fade: 1.2, volume: 0.65 });
      if (beat === 4) audio.music(undefined, { fade: 2.5 });
    }
    this.since += dt;

    // Behind him; in the fight a little towards the enemy, so that both are in the picture.
    let [x, z, high, back] = [hero.x, hero.z, 1.15, 3.3];
    if (foe && (beat === 2 || beat === 3)) {
      const [dx, dz] = [foe.x - hero.x, foe.z - hero.z];
      const far = math.sqrt(dx * dx + dz * dz);
      x += math.clamp(dx, -5, 5) * 0.4;
      // When he has gone round it, the camera steps back so that nobody stands before the lens.
      if (dz > 0) z += math.clamp(dz, 0, 5);
      high = 1.3;
      back = 3.6 + math.clamp(far - 2, 0, 5) * 0.12 + math.clamp(dx < 0 ? -dx : dx, 0, 5) * 0.25;
    }
    if (beat >= 4) {
      back = 4.2;
      high = 1.25;
      const gate = world.find('Sign')?.transform3D;
      if (gate) x = math.lerp(hero.x, gate.x, 0.4 * math.clamp(this.since / 4, 0, 1));
    }
    const soft = (rate: number): number => math.clamp(dt * rate, 0, 1);
    me.x = math.lerp(me.x, x, soft(4));
    me.z = math.lerp(me.z, z, soft(6));
    lens.offsetY = math.lerp(lens.offsetY, high, soft(1.6));
    lens.offsetZ = math.lerp(lens.offsetZ, back, soft(1.8));

    // The bar lies there: he only has to come by.
    if (beat === 1 && this.since > 1.6) vars.set('beat', 2);

    // The sign wakes when the water has taken the enemy back.
    const [sign, blue] = [world.find('Sign')?.mesh, world.find('Sign light')?.light];
    const lit = beat < 4 ? 0.12 + 0.05 * math.sin(this.since * 1.7) : 0.12 + 2.1 * math.clamp((this.since - 3.2) / 2.4, 0, 1) + (this.since > 5.6 ? 0.35 * math.sin((this.since - 5.6) * 2.2) : 0);
    if (sign) sign.glowStrength = lit;
    if (blue) blue.intensity = 0.15 + lit * 1.5;
    if (beat === 4 && this.near === 0 && this.since > 3.2) {
      this.near = 1;
      audio.play('toll');
    }
    if (beat === 4 && this.since > 9) vars.set('beat', 5);

    let dark = math.clamp(1 - this.since / 1.8, 0, 1) * (beat <= 1 ? 1 : 0);
    if (Number(vars.get('hurts')) >= 4) {
      this.low += dt;
      dark = math.clamp((this.low - 0.5) / 1.1, 0, 1);
      if (this.low > 1.9) world.loadScene(world.scene, 'Second try');
    }
    if (beat === 5) {
      dark = math.clamp((this.since - 2.5) / 2, 0, 0.5);
      if (this.since > 1 && (input.pressed('attack') || input.pressed('step'))) world.loadScene('avenue');
    }
    world.look.fade = dark;
    this.words(beat, hero.x, hero.z);
  }

  words(beat: number, x: number, z: number): void {
    const line = world.find('Words')?.text2D;
    if (!line) return;
    let say = '';
    if (beat === 0) {
      const bar = world.find('Bar at the shaft')?.transform3D;
      if (bar && (bar.x - x) * (bar.x - x) + (bar.z - z) * (bar.z - z) < 4) say = texts.get('take');
      else if (this.since > 1.6 && this.since < 4) say = texts.get('alone');
      else if (this.since > 4.6 && this.since < 8.5) say = texts.get('silence');
    } else if (beat === 3 && this.since < 9) say = texts.get('fight');
    else if (beat === 5 && this.since > 3.5) say = texts.get('again');
    if (line.text !== say) line.text = say;
  }
}
