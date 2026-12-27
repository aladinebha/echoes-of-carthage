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

// project:scripts/metro.ts
var Metro = class extends Behavior {
  wait = 0;
  go = 0;
  onUpdate(dt) {
    const [me, hero] = [this.entity.transform3D, world.find("Youssef")?.transform3D];
    if (!me || !hero) return;
    const [near, top] = [hero.z - me.z < 9 && hero.z - me.z > -7, this.props.pace ?? 7];
    const stops = near && me.x < -20 && me.x > -34;
    this.go += ((stops ? 0 : top) - this.go) * (dt * (stops ? 2.4 : 0.7));
    if (this.wait > 0) {
      this.wait -= dt;
      return;
    }
    if (me.x > 95) {
      this.entity.teleport(-95, me.y, me.z);
      this.wait = 9;
    } else me.x += this.go * dt;
  }
};
export {
  Metro as default
};
