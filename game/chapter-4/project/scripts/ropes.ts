import { audio, Behavior, input, math, texts, vars, world } from 'retro32';

/** The bollards, where the boats lie, and how long the ropes are. */
const Z = [-8, -15, -22];
const QUAY = 3.12;
const BOAT = 5.35;

/** The old harbour: the water jumps because of the pump, and three ropes have to be loosened while they hang. */
export default class Ropes extends Behavior {
  since = 0;
  /** How wild the water is, 0 to 1. */
  wild = 0;
  loose = [0, 0, 0];
  pulled = 0;

  onStart(): void {
    if (vars.get('ropes_done') === true) this.loose = [1, 1, 1];
  }

  onDialogueEvent(name: string): void {
    if (name === 'swell') {
      this.wild = 0.4;
      audio.play('creak');
      world.shake(0.03, 0.5);
    }
  }

  /** Turns a thing round the line of sight: the part in its middle carries the angle. */
  tilt(name: string, by: number): void {
    const part = world.find(`${name} tilt`)?.transform3D;
    if (part) part.yaw = by;
  }

  onUpdate(dt: number): void {
    const [hero, talk] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    this.pulled = math.clamp(this.pulled - dt, 0, 9);
    if (this.since > 1.8 && vars.get('heard_port') !== true && !talk.playing) {
      vars.set('heard_port', true);
      talk.play('ch4-s1-port', 'arrive');
    }
    const met = vars.get('met_fisher') === true;
    const done = vars.get('ropes_done') === true;
    this.wild += math.clamp((met && !done ? 1 : this.wild > 0.1 && !done ? 0.4 : 0.12) - this.wild, -dt * 0.25, dt * 0.6);
    const level = math.sin(this.since * 0.95);
    const sea = world.find('Sea')?.transform3D;
    if (sea) sea.y = -1.3 + 0.62 * this.wild * level;
    const near = world.find('Harbour water')?.transform3D;
    if (near) near.y = -1.27 + 0.62 * this.wild * level;
    let hint = '';
    for (const [i, z] of Z.entries()) {
      const free = this.loose[i] ?? 0;
      if (free > 0) this.loose[i] = math.clamp(free + dt * 0.7, 0, 1);
      const own = math.sin(this.since * 0.95 - 0.12 * i);
      const [boat, rope] = [world.find(`Boat ${i + 1}`)?.transform3D, world.find(`Rope ${i + 1}`)?.transform3D];
      // A rope that is still tied holds the boat down when the water rises, and lets it hang when it falls.
      const y = -1.05 + 0.62 * this.wild * own * (free > 0 ? 1 : own < 0 ? 0.72 : 1);
      if (boat) {
        [boat.x, boat.y] = [BOAT + 0.5 * free + 0.12 * math.sin(this.since * 0.6 + i), y];
        this.tilt(`Boat ${i + 1}`, 0.03 * math.sin(this.since * 1.3 + i) - (free > 0 || own > -0.2 ? 0 : 0.12 * this.wild * -own));
      }
      if (rope && boat) {
        const [dx, dy] = [boat.x - 0.95 - QUAY, boat.y + 0.62 - 0.46];
        [rope.x, rope.y, rope.z] = [QUAY, 0.46 - 1.6 * free, z];
        this.tilt(`Rope ${i + 1}`, math.atan2(dy, dx));
        const line = world.find(`Rope ${i + 1} itself`)?.transform3D;
        if (line) [line.scaleX, line.scaleY] = [math.sqrt(dx * dx + dy * dy), free > 0 ? 0.9 : math.clamp(0.04 + 0.42 * (own + 0.35) * this.wild, 0.02, 0.6)];
      }
      if (!met || done || free > 0 || talk.playing) continue;
      const [ax, az] = [hero.x - QUAY, hero.z - z];
      if (ax * ax + az * az > 3.2) continue;
      hint = own > 0.25 ? 'rope_hangs' : 'rope_tight';
      if (!input.pressed('use') || this.pulled > 0) continue;
      if (own > 0.25) {
        this.loose[i] = 0.01;
        audio.play('scrape', { pitch: 1.5 });
        audio.play('drop');
        const left = this.loose.filter((q) => q === 0).length;
        vars.set('caption', texts.get(left === 2 ? 'ropes_2' : left === 1 ? 'ropes_1' : 'ropes_0'));
        vars.set('captioned', 150);
        if (left === 0) {
          vars.set('ropes_done', true);
          vars.set('has_boots', true);
          audio.play('horn', { volume: 0.25 });
        }
      } else {
        this.pulled = 0.9;
        audio.play('crack', { pitch: 1.8, volume: 0.5 });
        world.shake(0.04, 0.25);
        vars.set('caption', texts.get('rope_bites'));
        vars.set('captioned', 120);
      }
    }
    const boots = world.find('Boots')?.transform3D;
    if (boots) boots.y = vars.get('has_note') === true ? -30 : 0.36;
    if (talk.playing || Number(vars.get('prompted')) > 1) return;
    if (!hint && vars.get('has_note') === true && hero.z > -43) hint = 'to_house_4';
    else if (!hint && done && vars.get('has_note') !== true && hero.z < -6) hint = 'to_fisher';
    else if (!hint && met && !done) hint = 'to_ropes';
    if (!hint) return;
    vars.set('prompt', texts.get(hint));
    vars.set('prompted', 2);
  }
}
