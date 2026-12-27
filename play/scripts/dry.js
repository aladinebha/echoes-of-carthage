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

// project:scripts/dry.ts
var Dry = class extends Behavior {
  part = 0;
  onUpdate(dt) {
    if (vars.get("heard_dry") !== true || world.find("Talk")?.dialogue?.playing) return;
    if (this.part === 0) audio.play("sink", { volume: 0.6 });
    if (this.part >= 1) return;
    this.part = math.clamp(this.part + dt / 5, 1e-3, 1);
    for (const i of [3, 4, 5]) {
      const at = world.find(`Puddle ${i}`)?.transform3D;
      if (!at) continue;
      const size = 7 * (1 - this.part * this.part);
      [at.scaleX, at.scaleZ] = [size + 0.01, size + 0.01];
      if (this.part >= 1) at.y = -3;
    }
    if (this.part >= 1) vars.set("dry", true);
  }
};
export {
  Dry as default
};
