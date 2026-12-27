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

// project:scripts/tells.ts
var Tells = class extends Behavior {
  from;
  onUpdate() {
    const { first } = this.props;
    const hero = world.find("Youssef")?.transform3D;
    if (!first || !hero) return;
    this.from ??= hero.z;
    if (hero.z > this.from - 5 && Number(vars.get("prompted")) < 1) {
      vars.set("prompt", texts.get(first));
      vars.set("prompted", 3);
    }
  }
  onDialogueEvent(name) {
    if (name === "jasmine") vars.set("jasmine", true);
    else if (name === "breath") {
      audio.play("breath", { at: world.find("Dancer") ?? this.entity });
      world.find("Dancer")?.animation?.play("breath");
    } else if (name === "evening") world.loadScene("evening");
  }
};
export {
  Tells as default
};
