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

// project:scripts/ball-rolls.ts
var Ball = class extends Behavior {
  doing = "waits";
  since = 0;
  onUpdate(dt) {
    const [me, hero, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!me || !hero || !talk) return;
    this.since += dt;
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    if (this.doing === "waits" && dz < 8) [this.doing, this.since] = ["rolls", 0];
    else if (this.doing === "rolls") {
      const pace = math.clamp(3.4 - this.since * 1.5, 0, 9);
      me.x -= pace * dt;
      if (pace === 0) this.doing = "lies";
    } else if (this.doing === "lies" && dx * dx + dz * dz < 2.6 && !talk.playing) {
      vars.set("prompt", texts.get("kick"));
      vars.set("prompted", 3);
      if (input.pressed("use")) {
        [this.doing, this.since] = ["flies", 0];
        audio.play("thud", { at: this.entity, volume: 0.6 });
      }
    } else if (this.doing === "flies") {
      me.x += 7.5 * dt;
      me.z -= 5 * dt;
      me.y = 0.11 + math.clamp(4.6 * this.since - 5 * this.since * this.since, 0, 9);
      if (this.since > 1.1 && this.since - dt <= 1.1) talk.play("ch1-s1-saturday", "ball");
      if (this.since > 1.6) me.y = -9;
    }
  }
};
export {
  Ball as default
};
