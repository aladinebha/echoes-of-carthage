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

// project:scripts/water-figure.ts
var Figure = class extends Behavior {
  yaw = 0;
  y = 0;
  wait = 0;
  up = 0;
  onStart() {
    this.yaw = this.entity.transform3D?.yaw ?? 0;
    this.y = this.entity.transform3D?.y ?? 0;
    if (this.entity.transform3D) this.entity.transform3D.y = -30;
  }
  onUpdate(dt) {
    const [me, hero, a, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, this.entity.animation, world.find("Talk")?.dialogue];
    if (!me || !hero || !a || !talk) return;
    const flood = Number(vars.get("flood"));
    const from = 0.45 + 0.05 * (this.props.rank % 8);
    if (flood < from) return;
    const was = this.up;
    this.up = math.clamp(this.up + dt / 4, 0, 1);
    if (was === 0) audio.play("drop", { at: this.entity, pitch: 0.6 });
    const t = this.up * this.up * (3 - 2 * this.up);
    me.y = this.y - 1.95 * (1 - t);
    a.speed = 0.5 + 0.06 * (this.props.rank % 4);
    if (this.up < 1 || talk.playing || Number(vars.get("busy")) > 0) return;
    this.wait -= dt;
    const [dx, dz, dy] = [hero.x - me.x, hero.z - me.z, hero.y - this.y];
    const far = math.sqrt(dx * dx + dz * dz);
    if (far > 6 || dy > 0.6 || dy < -0.6) return;
    const by = math.atan2(-dx, -dz) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -dt * 0.9, dt * 0.9);
    me.yaw = this.yaw;
    if (far < 0.95 && this.wait <= 0) {
      this.wait = 2.6;
      vars.set("letters", math.clamp(Number(vars.get("letters")) - 1, 0, 5));
      audio.play("sink", { volume: 0.5, pitch: 1.3 });
      world.shake(0.02, 0.4);
    } else if (far > 1.1 && far < 3.4 && this.wait <= 0) [me.x, me.z] = [me.x + dx / far * 0.28 * dt, me.z + dz / far * 0.28 * dt];
  }
};
export {
  Figure as default
};
