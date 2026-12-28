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

// project:scripts/lid-signs.ts
var Signs = class extends Behavior {
  since = 0;
  onUpdate(dt) {
    const [talk, hero] = [world.find("Talk")?.dialogue, world.find("Youssef")?.transform3D];
    if (!talk || !hero) return;
    this.since += dt;
    if (this.since > 1.6 && vars.get("heard_lid") !== true) {
      vars.set("heard_lid", true);
      talk.play("ch2-s1-village", "lid");
    }
    if (hero.z > -1 && Number(vars.get("prompted")) < 1) {
      vars.set("prompt", texts.get("day_walk"));
      vars.set("prompted", 3);
    }
    if (hero.z < -44 && vars.get("bird_door") !== true && Number(vars.get("prompted")) < 1) {
      vars.set("prompt", texts.get("find_bird"));
      vars.set("prompted", 3);
    }
  }
};
export {
  Signs as default
};
