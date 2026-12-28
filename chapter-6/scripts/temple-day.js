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

// project:scripts/temple-day.ts
var DIALOGUE = "ch6-s1-temple";
var Temple = class extends Behavior {
  since = 0;
  told = false;
  called = false;
  drink = 0;
  louder = -1;
  goes = false;
  onStart() {
    vars.set("player", "Youssef");
    vars.set("holding", 0);
    vars.set("pumps", 1);
  }
  onDialogueEvent(name) {
    if (name === "drinks") {
      this.drink = 2.6;
      audio.play("drop");
    }
    if (name === "louder") this.louder = 0;
  }
  onUpdate(dt) {
    const [hero, talk] = [world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    if (!this.told && this.since > 1.6) {
      this.told = true;
      talk.play(DIALOGUE, "arrive");
    }
    if (this.drink > 0) {
      this.drink -= dt;
      vars.set("holding", this.drink > 0 ? 1 : 0);
    }
    if (this.louder >= 0) {
      const was = this.louder;
      this.louder += dt;
      vars.set("pumps", 1 + 0.75 * math.clamp(this.louder / 1.5, 0, 1));
      if (was < 0.1 && this.louder >= 0.1) {
        audio.play("growl", { pitch: 0.5, volume: 0.6 });
        world.shake(0.03, 1.6);
      }
      const water = world.find("Water in the basin")?.transform3D;
      if (water) water.y = math.lerp(-0.22, -0.8, math.clamp(this.louder / 9, 0, 1));
    }
    if (this.goes) {
      if (!talk.playing) world.loadScene("gallery");
      return;
    }
    const heard = vars.get("heard_basin") === true;
    const met = vars.get("met_nader") === true;
    const [bx, bz] = [hero.x / 5.2, (hero.z - 6.2) / 3.9];
    const near = bx * bx + bz * bz < 1 && hero.y < 0.6;
    if (near && heard) vars.set("near_water", 3);
    if (talk.playing) {
      if (this.called) [vars.set("aim_x", 0), vars.set("aim_z", 6.2), vars.set("aim", 3)];
      return;
    }
    this.called = false;
    let hint = !heard ? "to_basin" : !met ? "to_nader" : "to_altar";
    if (near && !heard) {
      hint = "call_her";
      if (input.pressed("use")) {
        this.called = true;
        audio.play("drop");
        talk.play(DIALOGUE, "basin");
        return;
      }
    }
    if (met && hero.z < -20.9) {
      hint = "go_down";
      if (input.pressed("use")) {
        this.goes = true;
        audio.play("creak");
        talk.play(DIALOGUE, "door");
        return;
      }
    }
    if (hint && Number(vars.get("prompted")) <= 1) {
      vars.set("prompt", texts.get(hint));
      vars.set("prompted", 2);
    }
  }
};
export {
  Temple as default
};
