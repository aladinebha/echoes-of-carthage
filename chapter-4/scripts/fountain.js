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

// project:scripts/fountain.ts
var DIALOGUE = "ch4-s2-key";
var TAP = { x: 2.25, z: -3.6 };
var Fountain = class extends Behavior {
  since = 0;
  /** 1 it runs, 0 not a ring is left. */
  runs = 1;
  shut = false;
  gone = -1;
  leaves = false;
  onDialogueEnd() {
    if (!this.leaves || this.gone >= 0) return;
    this.gone = 0;
    vars.set("busy", 1);
    audio.play("sink");
    audio.play("spring");
  }
  onUpdate(dt) {
    const [hero, talk] = [world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    const free = !talk.playing && this.gone < 0;
    const met = vars.get("met_key") === true;
    let hint = "";
    const [ax, az, fx, fz] = [hero.x - TAP.x, hero.z - TAP.z, hero.x, hero.z + 0.6];
    if (free && met && !this.shut) {
      hint = ax * ax + az * az < 2.6 ? "turn_tap" : "find_tap";
      if (hint === "turn_tap" && input.pressed("use")) {
        this.shut = true;
        audio.play("creak", { pitch: 1.7, volume: 0.6 });
        talk.play(DIALOGUE, "tap");
      }
    }
    if (this.shut) this.runs = math.clamp(this.runs - dt * 0.16, 0, 1);
    const jet = world.find("Jet")?.particles;
    if (jet) jet.playing = !this.shut;
    for (let i = 0; i < 4; i++) {
      const ring = world.find(`Ring ${i + 1}`);
      const t2 = (this.since * 0.45 + i / 4) % 1;
      if (!ring?.transform3D || !ring.mesh) continue;
      ring.transform3D.scaleX = ring.transform3D.scaleZ = 0.1 + 1.1 * t2;
      ring.transform3D.y = this.runs > 0.05 ? 0.606 : -3;
      ring.mesh.tint = 3756982016 + ((1 - t2) * 0.55 * this.runs * 255 | 0);
    }
    const still = this.shut && this.runs <= 0.02;
    const [top, below] = [world.find("Water of the fountain")?.transform3D, world.find("Evening in the water")?.transform3D];
    if (top) top.y = still ? -3 : 0.6;
    if (below) below.y = still ? 0.6 : -3;
    if (free && still) {
      hint = fx * fx + fz * fz < 5.2 ? "dive" : "to_fountain";
      if (hint === "dive" && input.pressed("use")) {
        this.leaves = true;
        talk.play(DIALOGUE, "goes");
      }
    }
    if (hint && !talk.playing && Number(vars.get("prompted")) <= 1) {
      vars.set("prompt", texts.get(hint));
      vars.set("prompted", 2);
    }
    if (this.gone < 0) return;
    this.gone += dt;
    const t = math.clamp(this.gone / 1.1, 0, 1);
    hero.x = math.lerp(hero.x, 0, math.clamp(dt * 3, 0, 1));
    hero.z = math.lerp(hero.z, -0.6, math.clamp(dt * 3, 0, 1));
    hero.y = 1.5 * math.sin(t * math.PI) - 1.4 * t * t;
    world.look.fade = math.clamp((this.gone - 0.6) / 0.6, 0, 1);
    if (this.gone > 1.3 && this.gone - dt <= 1.3) world.loadScene("quay");
  }
};
export {
  Fountain as default
};
