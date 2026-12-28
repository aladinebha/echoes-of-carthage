import { audio, Behavior, math, world } from 'retro32';

/** Where the camera looks, seen from the thing that it follows. The same numbers stand in its settings. */
const LOOK = { x: 0.1, y: 1.22, z: -1 };

/** A photograph that a talk holds up before the eyes for a while. */
export default class Held extends Behavior<{
  /** The event of the talk that shows it. */
  on?: string;
  /** What is heard then. */
  sound?: string;
  /** Seconds. @min 1 @max 12 */
  long?: number;
}> {
  since = -1;

  onDialogueEvent(name: string): void {
    if (name !== this.props.on) return;
    this.since = 0;
    if (this.props.sound) audio.play(this.props.sound, { pitch: 1.6 });
  }

  onUpdate(dt: number): void {
    const [me, cam, by] = [this.entity.transform3D, world.find('Camera')?.camera3D, world.find('Eye')?.transform3D];
    if (this.since < 0 || !me || !cam || !by) return;
    const { long = 5 } = this.props;
    this.since += dt;
    if (this.since > long) {
      this.since = -1;
      me.y = -30;
      return;
    }
    const up = math.clamp(this.since / 0.5, 0, 1) * math.clamp((long - this.since) / 0.4, 0, 1);
    const [dx, dy, dz] = [LOOK.x - cam.offsetX, LOOK.y - cam.offsetY, LOOK.z - cam.offsetZ];
    const far = math.sqrt(dx * dx + dy * dy + dz * dz) / 0.78;
    [me.x, me.y, me.z] = [by.x + cam.offsetX + dx / far, by.y + cam.offsetY + dy / far + 0.1 - 0.7 * (1 - up) * (1 - up), by.z + cam.offsetZ + dz / far];
    me.yaw = math.atan2(-dx, -dz) + math.PI;
  }
}
