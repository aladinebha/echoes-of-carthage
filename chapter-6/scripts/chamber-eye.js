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

// project:scripts/chamber-eye.ts
var DIALOGUE = "ch6-s3-chamber";
var Chamber = class extends Behavior {
  since = 0;
  wide = 0;
  lookX = 0;
  lookZ = 4;
  camX = 0;
  camZ = 11;
  /** Seconds of the way out, and of the dark after her name has gone from his hand. */
  leaves = -1;
  low = 0;
  onStart() {
    for (const name of ["busy", "hurts", "blow", "struck", "tries", "view", "bout", "round", "beat"]) vars.set(name, 0);
    vars.set("hands", 3);
    vars.set("safe", false);
    vars.set("letters", 5);
    vars.set("holding", 2);
    vars.set("duel_over", false);
    saves.save(world.entered || void 0);
    audio.ambience("air-cave", { volume: 0.3 });
    audio.music("deep", { fade: 2, volume: 0.28 });
    audio.echo(2.4, 0.28);
  }
  onDialogueEvent(name) {
    if (name === "steps") vars.set("bout", 1);
  }
  onUpdate(dt) {
    const [me, hero, camera, other, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Camera")?.camera3D, world.find("Older Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!me || !hero || !camera || !other || !talk) return;
    this.since += dt;
    const bout = Number(vars.get("bout"));
    const water = world.find("Water in the pool")?.transform3D;
    if (water) {
      const want = -0.42 + 0.1 * Number(vars.get("round"));
      water.y += math.clamp(want - water.y, -dt * 0.05, dt * 0.05);
    }
    if (bout === 0 && !talk.playing && !(Number(vars.get("busy")) > 0)) {
      const near = hero.z < -5.9 && hero.x < 2 && hero.x > -2;
      if (vars.get("saw_gate") !== true || this.since > 1) {
        vars.set("prompt", texts.get(near ? "look_gate" : "to_gate"));
        vars.set("prompted", 2);
      }
      if (near && input.pressed("use")) {
        vars.set("saw_gate", true);
        talk.play(DIALOGUE, "gate");
      }
    }
    const two = bout >= 1 && bout < 5;
    const [dx, dz] = two ? [other.x - hero.x, other.z - hero.z] : [0, 0];
    const far = math.sqrt(dx * dx + dz * dz);
    const talks = talk.playing ? 1 : 0;
    this.wide += math.clamp((two ? 0.7 + far * 0.26 : 0) - talks * 0.8 - this.wide, -dt * 1.6, dt * 1.6);
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 4, 0, 1);
    const gate = bout === 0 && hero.z < -5 && talk.playing;
    this.lookX = math.lerp(this.lookX, hero.x + dx * 0.4, k);
    this.lookZ = math.lerp(this.lookZ, hero.z + dz * 0.4 - (gate ? 1.2 : 0), k);
    const [cx, back] = [this.lookX + 0.45, 3.7 + this.wide + (dz > 0 ? math.clamp(dz * 0.6, 0, 5) : 0)];
    const room = cx < 0.95 && cx > -0.95 && this.lookZ > 2 ? 12.6 : math.sqrt(math.clamp(56 - cx * cx, 4, 56));
    const cz = math.clamp(this.lookZ + back, -7, room);
    const c = this.since < 0.1 ? 1 : math.clamp(dt * 3.4, 0, 1);
    this.camX = math.lerp(this.camX, math.clamp(cx, -6.2, 6.2), c);
    this.camZ = math.lerp(this.camZ, cz, c);
    const up = math.clamp(this.lookZ + back - this.camZ, 0, 6) * 0.5;
    [me.x, me.y, me.z] = [this.lookX, 0, this.lookZ];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [this.camX - me.x, math.clamp(1.5 + this.wide * 0.16 + up, 1.2, this.camZ > 8.2 ? 2.2 : 4.6), this.camZ - me.z];
    if (vars.get("duel_over") === true && !talk.playing && this.leaves < 0) {
      this.leaves = 0;
      vars.set("busy", 1);
    }
    if (this.leaves >= 0) {
      this.leaves += dt;
      world.look.fade = math.clamp((this.leaves - 1) / 1.6, 0, 1);
      if (this.leaves > 2.8) {
        vars.set("busy", 0);
        world.loadScene("flood");
      }
      return;
    }
    this.fall(dt);
  }
  /** No letter is left. It goes dark, he says her name, and stands at the way in again. What she has answered stays. */
  fall(dt) {
    if (this.low === 0 && (Number(vars.get("letters")) > 0 || Number(vars.get("bout")) < 2)) return;
    this.low += dt;
    vars.set("busy", 1);
    vars.set("caption", texts.get("what_was_her_name"));
    vars.set("captioned", 2);
    world.look.fade = this.low < 1.8 ? math.clamp((this.low - 0.3) / 1.1, 0, 1) : math.clamp((3.6 - this.low) / 1.1, 0, 1);
    if (this.low - dt < 1.8 && this.low >= 1.8) {
      world.find("Youssef")?.teleport(0, 0.06, 6.6);
      vars.set("tries", Number(vars.get("tries")) + 1);
    }
    if (this.low > 3.6) {
      world.look.fade = 0;
      this.low = 0;
      vars.set("letters", 5);
      vars.set("busy", 0);
    }
  }
};
export {
  Chamber as default
};
