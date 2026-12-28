import { audio, Behavior, math, texts, vars, world } from 'retro32';

/** The field: the farmer lifts the anchor from the gate, a bucket goes along, and water comes from the man with the drill. */
export default class Field extends Behavior<{
  /** The gate, and where the water is. */
  gate: number;
  drillX: number;
  drillZ: number;
}> {
  since = 0;
  open = 0;

  onStart(): void {
    vars.set('holding', 0);
    if (vars.get('met_farmer') === true) this.open = 1;
  }

  onUpdate(dt: number): void {
    const [hero, talk] = [world.find('Youssef')?.transform3D, world.find('Talk')?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    const { gate, drillX, drillZ } = this.props;
    if (this.since > 1.8 && vars.get('heard_field') !== true && !talk.playing) {
      vars.set('heard_field', true);
      talk.play('ch3-s1-field', 'lid');
    }
    const met = vars.get('met_farmer') === true && (this.open > 0 || !talk.playing);
    if (met && this.open === 0) audio.play('creak');
    if (met) this.open = math.clamp(this.open + dt * 0.6, 0.001, 1);
    else if (hero.z < gate + 0.75) hero.z = gate + 0.75;
    const t = this.open * this.open * (3 - 2 * this.open);
    const [left, right, anchor] = [world.find('Gate left')?.transform3D, world.find('Gate right')?.transform3D, world.find('Anchor')?.transform3D];
    if (left) left.yaw = 1.75 * t;
    if (right) right.yaw = math.PI - 1.75 * t;
    if (anchor) [anchor.x, anchor.y] = [math.lerp(0.1, -2.5, t), 0.25 * math.sin(t * math.PI)];
    if (vars.get('met_farmer') === true && !talk.playing) vars.set('holding', 4);
    if (talk.playing || Number(vars.get('prompted')) > 1) return;
    let hint = '';
    if (!met && hero.z < gate + 1.6) hint = 'gate_shut';
    else if (met && vars.get('has_water') !== true && hero.z < gate - 1) {
      const [dx, dz] = [hero.x - drillX, hero.z - drillZ];
      if (dx * dx + dz * dz > 30) hint = 'to_drill';
    } else if (vars.get('has_water') === true && hero.z > gate - 25) hint = 'to_house';
    if (!hint) return;
    vars.set('prompt', texts.get(hint));
    vars.set('prompted', 2);
  }
}
