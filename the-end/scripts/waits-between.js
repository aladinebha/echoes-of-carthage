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

// project:scripts/waits-between.ts
var Waits = class extends Behavior {
  yaw = 0;
  onStart() {
    this.yaw = this.entity.transform3D?.yaw ?? 0;
  }
  onUpdate(dt) {
    const [me, a, hero, talk] = [this.entity.transform3D, this.entity.animation, world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!me || !a || !hero || !talk) return;
    a.blend = 0.4;
    a.play(talk.playing && talk.who === "older-youssef" ? "talk" : "idle");
    const [x, z] = talk.playing || Number(vars.get("chase")) > 0 ? [hero.x - me.x, hero.z - me.z] : [1.55 - me.x, 6 - me.z];
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -dt * 2.4, dt * 2.4);
    me.yaw = this.yaw;
  }
};
export {
  Waits as default
};
