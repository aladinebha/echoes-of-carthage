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

// project:scripts/prompt.ts
var Prompt = class extends Behavior {
  onUpdate() {
    const line = this.entity.text2D;
    if (!line) return;
    const left = Number(vars.get("prompted"));
    if (left > 0) vars.set("prompted", left - 1);
    const say = left > 0 && !world.find("Talk")?.dialogue?.playing ? String(vars.get("prompt")) : " ";
    if (line.text !== say) line.text = say;
  }
};
export {
  Prompt as default
};
