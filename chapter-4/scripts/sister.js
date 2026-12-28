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

// project:scripts/sister.ts
var Sister = class extends Behavior {
  yaw = 0;
  side = 1;
  still = 0;
  onUpdate(dt) {
    const [me, hero, a] = [this.entity.transform3D, world.find("Youssef")?.transform3D, this.entity.animation];
    if (!me || !hero || !a || Number(vars.get("busy")) > 0) return;
    if (vars.get("alone") === true) {
      this.turn(hero.x - me.x, hero.z - me.z, dt * 2);
      me.yaw = this.yaw;
      a.speed = 1;
      a.play("idle");
      return;
    }
    if (hero.x > 1.6) this.side = -1;
    else if (hero.x < -1.6) this.side = 1;
    const [x, z] = [math.clamp(hero.x + (this.props.beside ?? 1.1) * this.side, -(this.props.room ?? 3.3), this.props.room ?? 3.3), hero.z - 0.35];
    const [dx, dz] = [x - me.x, z - me.z];
    const far = math.sqrt(dx * dx + dz * dz);
    const pace = far > 0.3 ? math.clamp(far * 2.4, 0, 4.4) : 0;
    this.still = pace < 0.3 ? this.still + dt : 0;
    if (pace >= 0.3) {
      me.x += dx / far * pace * dt;
      me.z += dz / far * pace * dt;
      this.turn(dx, dz, dt * 7);
    } else this.turn(hero.x - me.x, hero.z - me.z - 1.2, dt * 2.5);
    a.blend = 0.25;
    a.speed = pace > 2.6 ? pace / 4 : pace >= 0.3 ? pace / 1.4 : 1;
    a.play(pace > 2.6 ? "run" : pace >= 0.3 ? "walk" : this.still > 5 ? "look" : "idle");
    me.yaw = this.yaw;
  }
  turn(x, z, most) {
    const by = math.atan2(-x, -z) - this.yaw;
    this.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }
};
export {
  Sister as default
};
