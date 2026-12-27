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
    const stick = input.axis("move");
    const push = input.down("overhead") ? 0 : math.clamp(math.sqrt(stick.x * stick.x + stick.y * stick.y), 0, 1);
    const top = input.down("faster") ? this.props.hurry ?? 3.9 : this.props.walk ?? 1.75;
    const view = Number(vars.get("view"));
    const [x, z] = [math.cos(view) * stick.x - math.sin(view) * stick.y, -math.sin(view) * stick.x - math.cos(view) * stick.y];
    let pace = 0;
    if (push > 0.12) {
      [body.velocityX, body.velocityZ] = [x * top, z * top];
      pace = push * top;
      const turn = math.atan2(-x, -z) - body.yaw;
      body.yaw += math.clamp(math.atan2(math.sin(turn), math.cos(turn)), -dt * 9, dt * 9);
    } else [body.velocityX, body.velocityZ] = [0, 0];
    a.blend = 0.2;
    a.speed = pace < 0.15 ? 1 : pace > 2.5 ? pace / 4 : pace / 1.45;
    a.play(pace < 0.15 ? "calm" : pace > 2.5 ? "run" : "walk");
    this.foot += pace * dt;
    if (this.foot > (pace > 2.5 ? 1.2 : 0.74)) {
      this.foot = 0;
      audio.play("step", { at: world.find("Youssef") ?? this.entity, volume: pace > 2.5 ? 0.9 : 0.55 });
    }
  }
};
export {
  Walker as default
};
