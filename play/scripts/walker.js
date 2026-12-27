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

// project:scripts/walker.ts
var PUDDLE = { x: 0.9, z: 176 };
var Walker = class extends Behavior {
  foot = 0;
  onStart() {
    const bar = this.entity.find("Bar")?.mesh;
    if (bar) bar.visible = false;
  }
  onUpdate(dt) {
    const [body, a] = [this.entity.controller3D, this.entity.animation];
    if (!body || !a) return;
    body.enabled = false;
    const stick = Number(vars.get("busy")) > 0 ? { x: 0, y: 0 } : input.axis("move");
    const push = math.clamp(math.sqrt(stick.x * stick.x + stick.y * stick.y), 0, 1);
    const top = input.down("faster") ? this.props.hurry ?? 3.9 : this.props.walk ?? 1.75;
    let pace = 0;
    if (push > 0.12) {
      [body.velocityX, body.velocityZ] = [stick.x * top, -stick.y * top];
      pace = push * top;
      const turn = math.atan2(-stick.x, stick.y) - body.yaw;
      body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 9, dt * 9);
    } else [body.velocityX, body.velocityZ] = [0, 0];
    const me = this.entity.transform3D;
    if (me && Number(vars.get("busy")) > 0) {
      const turn = math.atan2(me.x - PUDDLE.x, me.z - PUDDLE.z) - body.yaw;
      body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 4, dt * 4);
    }
    a.blend = 0.2;
    a.speed = pace < 0.15 ? 1 : pace > 2.5 ? pace / 4 : pace / 1.45;
    a.play(pace < 0.15 ? "calm" : pace > 2.5 ? "run" : "walk");
    this.foot += pace * dt;
    if (this.foot > (pace > 2.5 ? 1.2 : 0.74)) {
      this.foot = 0;
      audio.play("step", { at: world.find("Youssef") ?? this.entity, volume: pace > 2.5 ? 0.8 : 0.45 });
    }
  }
};
export {
  Walker as default
};
