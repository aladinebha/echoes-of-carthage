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

// project:scripts/beyond.ts
var PUDDLES = [
  [-1.7, 411, 0],
  [1.7, 393, 0],
  [-1.7, 373, 0],
  [1.7, 353, 0],
  [-1.6, 334, 0],
  [-16.5, 306.5, 1.45]
];
var Beyond = class extends Behavior {
  at = 0;
  onUpdate() {
    const [me, hero, a] = [this.entity.transform3D, world.find("Youssef")?.transform3D, this.entity.animation];
    if (!me || !hero || !a) return;
    const lamp = world.find("Her light")?.transform3D;
    let [best, near] = [this.at, 1e9];
    for (const [i, [x2, z2, way2]] of PUDDLES.entries()) {
      const on = -math.sin(way2) * (x2 - hero.x) - math.cos(way2) * (z2 - hero.z);
      const far = (x2 - hero.x) * (x2 - hero.x) + (z2 - hero.z) * (z2 - hero.z);
      if (on > -0.6 && far < near) [best, near] = [i, far];
    }
    const [x, z, way] = PUDDLES[best] ?? [0, 0, 0];
    [me.x, me.y, me.z] = [x - math.sin(way) * 2.3, 0, z - math.cos(way) * 2.3];
    me.yaw = way + 3.14159;
    this.at = best;
    a.blend = 0.4;
    a.play(near < 60 ? "talk" : "look");
    if (lamp) [lamp.x, lamp.z] = [x, z];
  }
};
export {
  Beyond as default
};
