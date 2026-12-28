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

// project:scripts/bridges.ts
var DIALOGUE = "ch3-s3-bridge";
var GAPS = [
  { from: -6, to: -11.4, x: 1.35, z: -4.7, lasts: 5.5 },
  { from: -21, to: -29, x: 1.35, z: -19.4, lasts: 4.8 },
  { from: -34.4, to: -42.4, x: 1.1, z: -31.4, lasts: 4.2 }
];
var Bridges = class extends Behavior {
  since = 0;
  /** For how long each bridge is still whole. */
  left = [0, 0, 0];
  touched = 0;
  /** Seconds since he has fallen, or -1. */
  fall = -1;
  back = 0;
  onUpdate(dt) {
    const [hero, talk] = [world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    if (this.since > 1.6 && vars.get("heard_ways") !== true) {
      vars.set("heard_ways", true);
      talk.play(DIALOGUE, "arrive");
    }
    let hint = "";
    for (const [i, g] of GAPS.entries()) {
      const was = this.left[i] ?? 0;
      const now = talk.playing ? was : math.clamp(was - dt, 0, 99);
      this.left[i] = now;
      if (was > 0 && now === 0) audio.play("sink", { volume: 0.4, pitch: 1.4 });
      if (was > 1.6 && now <= 1.6) audio.play("breath", { volume: 0.6, pitch: 1.3 });
      const [whole, light] = [world.find(`Bridge ${i + 1}`)?.transform3D, world.find(`Light of bridge ${i + 1}`)?.light];
      if (whole) whole.y = now > 0 ? now < 1.6 ? 0.02 * math.sin(this.since * 60) - 0.02 : 0 : -40;
      if (light) light.intensity = now > 0 ? now < 1.6 ? 0.5 + 0.5 * math.sin(this.since * 24) : 1.4 : 0;
      const [dx, dz] = [hero.x - g.x, hero.z - g.z];
      if (dx * dx + dz * dz < 2.9 && this.fall < 0 && !talk.playing && now < g.lasts - 0.6) {
        hint = "touch_water";
        if (input.pressed("use")) {
          this.left[i] = g.lasts;
          this.touched += 1;
          audio.play("spring", { volume: 0.7 });
          audio.play("spark", { volume: 0.4, pitch: 0.7 });
          if (vars.get("heard_remembers") !== true) {
            vars.set("heard_remembers", true);
            talk.play(DIALOGUE, "remembers");
          }
        }
      }
      if (this.fall < 0 && hero.z < g.from - 0.25 && hero.z > g.to + 0.25 && now <= 0) {
        [this.fall, this.back] = [0, g.from + 1.9];
        vars.set("busy", 1);
        audio.play("rush", { volume: 0.5 });
      }
    }
    if (vars.get("heard_ways2") !== true && hero.z < -13 && !talk.playing && this.fall < 0) {
      vars.set("heard_ways2", true);
      talk.play(DIALOGUE, "second");
    }
    if (this.fall >= 0) {
      const was = this.fall;
      this.fall += dt;
      if (this.fall < 0.8) hero.y = -4.6 * this.fall * this.fall;
      if (was < 0.55 && this.fall >= 0.55) {
        audio.play("drop");
        audio.play("sink", { volume: 0.7 });
        world.find("Splash")?.teleport(hero.x, -1, hero.z);
        world.find("Splash")?.burst(40);
      }
      world.look.fade = this.fall < 1.2 ? math.clamp((this.fall - 0.5) / 0.5, 0, 1) : math.clamp((2 - this.fall) / 0.6, 0, 1);
      if (was < 1.1 && this.fall >= 1.1) world.find("Youssef")?.teleport(0, 0.06, this.back);
      if (this.fall > 2) {
        world.look.fade = 0;
        this.fall = -1;
        vars.set("busy", 0);
        vars.set("caption", texts.get("forgot"));
        vars.set("captioned", 150);
      }
      return;
    }
    if (hint && !talk.playing) {
      vars.set("prompt", texts.get(hint));
      vars.set("prompted", 2);
    }
  }
};
export {
  Bridges as default
};
