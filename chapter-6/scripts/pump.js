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

// project:scripts/pump.ts
var OFF = ["pump_1", "pump_2", "pump_3", "pump_4"];
var Pump = class extends Behavior {
  since = 0;
  y = 0;
  onStart() {
    this.y = this.entity.transform3D?.y ?? 0;
    this.since = this.props.n * 0.11;
  }
  onUpdate(dt) {
    const me = this.entity.transform3D;
    if (!me) return;
    const off = vars.get(OFF[this.props.n - 1] ?? "pump_1") === true;
    const smoke = world.find(`Smoke ${this.props.n}`)?.particles;
    if (smoke) smoke.playing = !off;
    if (off) {
      me.y = this.y;
      return;
    }
    const pace = Number(vars.get("pumps"));
    this.since += dt * pace;
    me.y = this.y + 0.012 * math.sin(this.since * 34) * pace;
    if (this.since > 0.46) {
      this.since -= 0.46;
      audio.play("chug", { at: this.entity, volume: 0.32 * pace, pitch: 0.9 + 0.05 * this.props.n + 0.12 * (pace - 1) });
    }
  }
};
export {
  Pump as default
};
