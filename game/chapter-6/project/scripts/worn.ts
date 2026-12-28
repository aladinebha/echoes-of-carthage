import { Behavior, vars } from 'retro32';

/** Something that is only seen while a variable is true: the jasmine behind his ear, and the one on the rim. */
export default class Worn extends Behavior<{ when: string }> {
  onUpdate(): void {
    const mesh = this.entity.mesh;
    const seen = vars.get(this.props.when) === true;
    if (mesh && mesh.visible !== seen) mesh.visible = seen;
  }
}
