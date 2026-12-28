import { Behavior, vars } from 'retro32';

/** A thing in his hand: it is only seen while `holding` has its number (1 the cup, 2 a flame). */
export default class Held extends Behavior<{ is: number }> {
  onUpdate(): void {
    const seen = Number(vars.get('holding')) === this.props.is;
    const [mesh, light] = [this.entity.mesh, this.entity.light];
    if (mesh && mesh.visible !== seen) mesh.visible = seen;
    if (light) light.intensity = seen ? 0.8 : 0;
    if (this.entity.particles) this.entity.particles.playing = seen;
  }
}
