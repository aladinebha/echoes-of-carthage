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

// project:scripts/eye.ts
var Eye = class extends Behavior {
  since = 0;
  near = 0;
  onStart() {
    vars.set("crowd", 24);
    vars.set("traffic", 6);
    vars.set("busy", 0);
    vars.set("view", 0);
    saves.save();
    audio.ambience("air-street", { volume: 0.3 });
    audio.music("day", { fade: 3, volume: 0.35 });
    audio.echo(0.7, 0.06);
  }
  onUpdate(dt) {
    const [me, hero, camera] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Camera")?.camera3D];
    if (!me || !hero || !camera) return;
    this.since += dt;
    this.near = math.clamp(this.near + (world.find("Talk")?.dialogue?.playing ? dt * 0.7 : -dt * 0.9), 0, 1);
    const n = this.near * this.near * (3 - 2 * this.near);
    const dancer = hero.z > 219 && hero.z < 230 ? n : 0;
    me.x = math.lerp(me.x, hero.x * 0.8 - 2.6 * dancer, math.clamp(dt * 4, 0, 1));
    me.z = math.lerp(me.z, hero.z, math.clamp(dt * 6, 0, 1));
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.55 + 2.4 * dancer, 1.35 + 0.1 * n, 3.7 - 0.5 * n];
    if (this.since < 7) {
      vars.set("prompt", texts.get(this.since < 4 ? "day_walk" : "day_more"));
      vars.set("prompted", 3);
    }
  }
};
export {
  Eye as default
};
