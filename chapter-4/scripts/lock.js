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

// project:scripts/lock.ts
var DIALOGUE = "ch4-s3-quay";
var SIGNS = [
  { id: "lamp", x: -2.9, z: -7 },
  { id: "bell", x: 2.9, z: -11 },
  { id: "horn", x: -2.9, z: -15 }
];
var WAY = -24.3;
var Lock = class extends Behavior {
  since = 0;
  given = 0;
  lit = 0;
  rung = 0;
  /** How far the way has come up, or -1. */
  up = -1;
  wrong = 0;
  onStart() {
    if (vars.get("way_up") === true) [this.given, this.up] = [3, 1];
  }
  onDialogueEvent(name) {
    if (name !== "way") return;
    this.up = 0;
    vars.set("way_up", true);
    audio.play("wake", { volume: 0.7 });
    world.shake(0.08, 2.4);
  }
  onUpdate(dt) {
    const [hero, talk] = [world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    if (this.since > 2 && vars.get("heard_ships") !== true && !talk.playing) {
      vars.set("heard_ships", true);
      talk.play(DIALOGUE, "ships");
    }
    const met = vars.get("met_waiter") === true;
    if (met && vars.get("heard_lock") !== true && hero.z < -3.6 && !talk.playing) {
      vars.set("heard_lock", true);
      talk.play(DIALOGUE, "lock");
    }
    const level = this.given >= 3 ? 0 : math.sin(this.since * 0.52);
    const [left, right, mark, fixed] = [world.find("Water left")?.transform3D, world.find("Water right")?.transform3D, world.find("Float left")?.transform3D, world.find("Float right")?.transform3D];
    if (left) left.y = math.lerp(left.y, 1.05 + 0.55 * level, math.clamp(dt * 3, 0, 1));
    if (right) right.y = 1.05;
    if (mark) mark.y = math.lerp(mark.y, 3.7 + 1.1 * level, math.clamp(dt * 3, 0, 1));
    if (fixed) fixed.y = 3.7;
    const is = level < -0.55 ? 0 : level > 0.55 ? 2 : level > -0.36 && level < 0.36 ? 1 : -1;
    const glow = world.find("Light of the floats")?.light;
    if (glow) glow.intensity = is < 0 ? 0.5 : 1.3;
    let hint = "";
    const open = vars.get("heard_lock") === true && !talk.playing && this.given < 3;
    for (const [i, sign] of SIGNS.entries()) {
      const [dx, dz] = [hero.x - sign.x, hero.z - sign.z];
      if (!open || dx * dx + dz * dz > 3.4) continue;
      hint = ["sign_lamp", "sign_bell", "sign_horn"][i] ?? "";
      if (!input.pressed("use")) continue;
      if (i === 0) this.lit = 1;
      if (i === 1) this.rung = 1;
      audio.play(["spark", "bell", "horn"][i] ?? "spark", { volume: i === 2 ? 0.8 : 0.7 });
      if (i === this.given && is === i) {
        this.given += 1;
        talk.play(DIALOGUE, sign.id);
      } else {
        this.given = 0;
        this.wrong += 1;
        audio.play("sink", { volume: 0.6 });
        if (this.wrong % 2 === 1) talk.play(DIALOGUE, "wrong");
        else {
          vars.set("caption", texts.get("signs_wrong"));
          vars.set("captioned", 160);
        }
      }
    }
    if (this.given === 0) this.lit = math.clamp(this.lit - dt * 0.5, 0, 1);
    const lamp = world.find("Light of the lamp")?.light;
    if (lamp) lamp.intensity = 2.4 * this.lit;
    const flame = world.find("Glass of the lamp")?.mesh;
    if (flame) flame.visible = this.lit > 0.05;
    this.rung = math.clamp(this.rung - dt * 0.28, 0, 1);
    const bell = world.find("Bell tilt")?.transform3D;
    if (bell) bell.yaw = 0.6 * this.rung * math.sin(this.since * 6);
    if (this.up >= 0) this.up = math.clamp(this.up + dt * 0.3, 0, 1);
    const u = math.clamp(this.up, 0, 1);
    for (let i = 0; i < 5; i++) {
      const part = world.find(`Way ${i + 1}`)?.transform3D;
      const t = math.clamp(u * 2 - i * 0.2, 0, 1);
      if (part) part.y = -2.6 + 2.6 * t * t * (3 - 2 * t);
    }
    if (this.up < 1 && hero.z < WAY) hero.z = WAY;
    if (talk.playing || Number(vars.get("prompted")) > 1) return;
    if (!hint) hint = !met ? "" : this.given >= 3 ? "to_admiral" : vars.get("heard_lock") === true ? ["next_lamp", "next_bell", "next_horn"][this.given] ?? "" : "";
    if (!hint) return;
    vars.set("prompt", texts.get(hint));
    vars.set("prompted", 2);
  }
};
export {
  Lock as default
};
