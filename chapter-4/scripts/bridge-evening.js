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

// project:scripts/bridge-evening.ts
var DIALOGUE = "ch4-s5-bridge";
var Bridge = class extends Behavior {
  since = 0;
  yaw = 0;
  /** Seconds since he has turned to her, since they talk, since the younger one walks. */
  looks = -1;
  waits = -1;
  walks = -1;
  dark = -1;
  told = false;
  onStart() {
    vars.set("alone", false);
    vars.set("holding", 0);
    this.yaw = world.find("Older Youssef")?.transform3D?.yaw ?? 0;
  }
  onDialogueEvent(name) {
    if (name === "looks") this.looks = 0;
    if (name === "walks") {
      this.walks = 0;
      vars.set("alone", true);
      audio.music("deep", { fade: 4, volume: 0.25 });
    }
  }
  onUpdate(dt) {
    const [hero, sister, older, talk, line] = [world.find("Youssef")?.transform3D, world.find("Rania")?.transform3D, world.find("Older Youssef"), world.find("Talk")?.dialogue, world.find("Title")?.text2D];
    if (!hero || !sister || !older?.transform3D || !talk || !line) return;
    this.since += dt;
    const at = older.transform3D;
    const open = this.waits < 0 ? 1 : math.clamp(1 - this.waits / 22, 0, 1);
    const t = open * open * (3 - 2 * open);
    const [left, right] = [world.find("Leaf left tilt")?.transform3D, world.find("Leaf right tilt")?.transform3D];
    if (left) left.yaw = 1.05 * t;
    if (right) right.yaw = 1.05 * t;
    const ship = world.find("Ship in the canal")?.transform3D;
    if (ship) ship.z = -160 - this.since * 1.6;
    if (!this.told && this.since > 1.5 && hero.z < at.z + 3.6) {
      this.told = true;
      talk.play(DIALOGUE, "older");
    }
    if (this.looks >= 0) this.looks += dt;
    const to = this.looks >= 0 ? { x: sister.x, z: sister.z } : this.told ? { x: hero.x, z: hero.z } : void 0;
    const gone = this.looks > 2.6 && !talk.playing;
    if (gone && this.waits < 0) this.waits = 0;
    if (this.waits >= 0) {
      this.waits += dt;
      at.z -= 1.35 * dt;
      at.x = math.lerp(at.x, -0.6, math.clamp(dt * 0.3, 0, 1));
      this.turn(0, dt * 3);
      older.animation?.play("walk");
      if (at.z < -48) at.y = -60;
    } else if (to) {
      this.turn(math.atan2(-(to.x - at.x), -(to.z - at.z)), dt * 2.2);
      older.animation?.play(talk.playing && talk.who === "older-youssef" ? "talk" : "idle");
    }
    at.yaw = this.yaw;
    if (this.waits > 5 && this.waits - dt <= 5) talk.play(DIALOGUE, "after");
    if (this.walks < 0) return;
    if (!talk.playing) this.walks += dt;
    const [dx, dz] = [hero.x - sister.x, hero.z - sister.z];
    if (this.dark < 0) {
      if (!talk.playing && this.walks > 0.5) {
        vars.set("prompt", texts.get("walk_away"));
        vars.set("prompted", 2);
      }
      if (dx * dx + dz * dz > 110 || this.walks > 40) this.dark = 0;
      return;
    }
    this.dark += dt;
    world.look.fade = math.clamp(this.dark / 2.6, 0, 1) * 0.86;
    if (this.dark < 2.4) return;
    const say = texts.get("chapter_over");
    if (line.text !== say) line.text = say;
    vars.set("busy", 1);
    vars.set("prompt", texts.get("begin_again"));
    vars.set("prompted", 2);
    if (vars.get("chapter_4") !== true) vars.set("chapter_4", true);
    else if (input.pressed("use")) {
      saves.forget();
      world.newGame();
    }
  }
  turn(want, most) {
    const by = want - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }
};
export {
  Bridge as default
};
