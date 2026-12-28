import { audio, Behavior, math, vars, world } from 'retro32';

const OFF = ['pump_1', 'pump_2', 'pump_3', 'pump_4'];

/** A pump: it knocks, shakes and smokes until somebody switches it off. `pumps` says how fast all of them run. */
export default class Pump extends Behavior<{ n: number }> {
  since = 0;
  y = 0;

  onStart(): void {
    this.y = this.entity.transform3D?.y ?? 0;
    this.since = this.props.n * 0.11;
  }

  onUpdate(dt: number): void {
    const me = this.entity.transform3D;
    if (!me) return;
    const off = vars.get(OFF[this.props.n - 1] ?? 'pump_1') === true;
    const smoke = world.find(`Smoke ${this.props.n}`)?.particles;
    if (smoke) smoke.playing = !off;
    if (off) {
      me.y = this.y;
      return;
    }
    const pace = Number(vars.get('pumps'));
    this.since += dt * pace;
    me.y = this.y + 0.012 * math.sin(this.since * 34) * pace;
    if (this.since > 0.46) {
      this.since -= 0.46;
      audio.play('chug', { at: this.entity, volume: 0.32 * pace, pitch: 0.9 + 0.05 * this.props.n + 0.12 * (pace - 1) });
    }
  }
}
