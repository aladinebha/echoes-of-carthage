// retro32-api:retro32
var api = globalThis.__r32;
var Behavior = api.Behavior;
var world = api.world;
var input = api.input;
var time = api.time;
var rng = api.rng;
var math = api.math;
var physics = api.physics;
var audio = api.audio;
var vars = api.vars;
var saves = api.saves;
var progress = api.progress;
var texts = api.texts;
var cinematics = api.cinematics;
var log = api.log;

// project:scripts/held-photo.ts
var LOOK = { x: 0.1, y: 1.22, z: -1 };
var Held = class extends Behavior {
  since = -1;
  onDialogueEvent(name) {
    if (name !== this.props.on) return;
    this.since = 0;
    if (this.props.sound) audio.play(this.props.sound, { pitch: 1.6 });
  }
  onUpdate(dt) {
    const [me, cam, by] = [this.entity.transform3D, world.find("Camera")?.camera3D, world.find("Eye")?.transform3D];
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
};
export {
  Held as default
};
