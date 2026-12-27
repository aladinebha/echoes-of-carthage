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

// project:scripts/above.ts
var Above = class extends Behavior {
  still = 0;
  onUpdate(dt) {
    const [me, hero, a] = [this.entity.transform3D, world.find("Youssef")?.transform3D, this.entity.animation];
    if (!me || !hero || !a) return;
    const [dx, dz] = [hero.x - me.x, hero.z - (this.props.before ?? 26) - me.z];
    const far = math.sqrt(dx * dx + dz * dz);
    const pace = far > 0.35 ? math.clamp(far * 2.2, 0, 4.4) : 0;
    this.still = pace > 0 ? 0 : this.still + dt;
    if (pace > 0) {
      me.x += dx / far * pace * dt;
      me.z += dz / far * pace * dt;
      me.yaw = math.atan2(-dx, -dz);
    }
    a.blend = 0.3;
    a.speed = pace > 2.6 ? pace / 4 : pace > 0 ? pace / 1.4 : 1;
    a.play(pace > 2.6 ? "run" : pace > 0 ? "walk" : this.still > 0.6 ? "bend" : "idle");
    const lamp = world.find("Her lamp overhead")?.transform3D;
    if (lamp) [lamp.x, lamp.z] = [me.x + 1, me.z];
  }
};
export {
  Above as default
};
