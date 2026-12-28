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

// project:scripts/worn.ts
var Worn = class extends Behavior {
  onUpdate() {
    const mesh = this.entity.mesh;
    const seen = vars.get(this.props.when) === true;
    if (mesh && mesh.visible !== seen) mesh.visible = seen;
  }
};
export {
  Worn as default
};
