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

// project:scripts/appears.ts
var Appears = class extends Behavior {
  y = 0;
  onStart() {
    this.y = this.entity.transform3D?.y ?? 0;
  }
  onUpdate() {
    const me = this.entity.transform3D;
    if (me) me.y = vars.get(this.props.when) === true ? this.y : -60;
    this.entity.animation?.play("idle");
  }
};
export {
  Appears as default
};
