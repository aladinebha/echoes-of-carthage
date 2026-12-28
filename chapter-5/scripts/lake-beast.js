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

// project:scripts/lake-beast.ts
var Beast = class extends Behavior {
  since = 0;
  home = 0;
  onStart() {
    this.home = this.entity.transform3D?.yaw ?? 0;
    this.since = (this.props.rank ?? 0) * 1.7;
  }
  onUpdate(dt) {
    const [a, me] = [this.entity.animation, this.entity.transform3D];
    if (!a || !me) return;
    this.since += dt;
    const goes = this.props.flock ? Number(vars.get(["flock_1", "flock_2", "flock_3"][this.props.flock - 1] ?? "flock_1")) : 0;
    a.blend = 0.5;
    a.speed = goes < 0 ? 2.2 : 0.85 + 0.1 * ((this.props.rank ?? 0) % 4);
    me.yaw = goes < 0 ? this.home + 3.1 : this.home;
    a.play(goes !== 0 ? "walk" : this.since % 11 < 6.5 ? "feed" : "idle");
  }
};
export {
  Beast as default
};
