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

// project:scripts/held.ts
var Held = class extends Behavior {
  onUpdate() {
    const seen = Number(vars.get("holding")) === this.props.is;
    const [mesh, light] = [this.entity.mesh, this.entity.light];
    if (mesh && mesh.visible !== seen) mesh.visible = seen;
    if (light) light.intensity = seen ? 0.8 : 0;
    if (this.entity.particles) this.entity.particles.playing = seen;
  }
};
export {
  Held as default
};
