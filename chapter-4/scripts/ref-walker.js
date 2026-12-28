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

// project:scripts/ref-walker.ts
var FOES = ["Siltbound 1", "Siltbound 2", "Siltbound 3", "Siltbound 4", "Abyssal Admiral"];
var Walker = class extends Behavior {
  doing = "free";
  since = 0;
  landed = false;
  wayX = 0;
  wayZ = 0;
  foot = 0;
  onStart() {
    const body = this.entity.controller3D;
    if (body) body.enabled = false;
  }
  begin(doing, clip, at, speed, blend) {
    const a = this.entity.animation;
    if (!a) return;
    [this.doing, this.since, this.landed] = [doing, 0, false];
    a.blend = blend;
    a.play(clip);
    a.time = at;
    a.speed = speed;
  }
  turnTo(x, z, most) {
    const body = this.entity.controller3D;
    if (!body) return;
    const by = math.atan2(-x, -z) - body.yaw;
    body.yaw += math.clamp(math.atan2(math.sin(by), math.cos(by)), -most, most);
  }
  /** The nearest creature that stands: its number (0 for none), and the way to it. */
  nearest(x, z) {
    let best = { n: 0, x: 0, z: -9, far: 99 };
    for (const [i, name] of FOES.entries()) {
      const at = world.find(name)?.transform3D;
      if (!at || at.y < -2) continue;
      const [dx, dz] = [at.x - x, at.z - z];
      const far = math.sqrt(dx * dx + dz * dz);
      if (far < best.far) best = { n: i + 1, x: dx, z: dz, far };
    }
    return best;
  }
  onUpdate(dt) {
    const [me, body, a] = [this.entity.transform3D, this.entity.controller3D, this.entity.animation];
    if (!me || !body || !a) return;
    const [beat, hands, still] = [Number(vars.get("beat")), Number(vars.get("hands")), Number(vars.get("busy")) > 0];
    const bar = this.entity.find("Bar")?.mesh;
    const armed = beat >= 1 || this.doing === "take" && this.landed;
    if (bar && bar.visible !== armed) bar.visible = armed;
    const foe = this.nearest(me.x, me.z);
    const stick = input.axis("move");
    const push = still || hands === 0 && input.down("use") ? 0 : math.clamp(math.sqrt(stick.x * stick.x + stick.y * stick.y), 0, 1);
    const view = Number(vars.get("view"));
    const [x, z] = [math.cos(view) * stick.x - math.sin(view) * stick.y, -math.sin(view) * stick.x - math.cos(view) * stick.y];
    this.since += dt;
    let [vx, vz] = [0, 0];
    if (Number(vars.get("blow")) > 0) {
      vars.set("blow", 0);
      vars.set("hurts", Number(vars.get("hurts")) + 1);
      this.begin("hurt", "hit", 0.12, 1.1, 0.06);
      [this.wayX, this.wayZ] = foe.far > 0.01 && foe.n ? [-foe.x / foe.far, -foe.z / foe.far] : [0, 1];
      audio.play("hurt");
      this.trail(false);
    }
    if (this.doing === "free") {
      const top = hands === 4 ? input.down("faster") ? 3.9 : 2.9 : hands === 2 ? 3.1 : input.down("faster") ? this.props.hurry ?? 3.9 : this.props.walk ?? 1.75;
      if (push > 0.12) {
        [vx, vz] = [x * top, z * top];
        this.turnTo(x, z, dt * 9);
      }
      const pace = push > 0.12 ? push * top : 0;
      a.blend = 0.2;
      a.speed = pace < 0.15 ? 1 : pace > 2.5 ? pace / 4 : pace / 1.45;
      a.play(pace < 0.15 ? hands === 2 ? "guard" : "calm" : pace > 2.5 ? "run" : "walk");
      this.foot += pace * dt;
      if (this.foot > (pace > 2.5 ? 1.2 : 0.74)) {
        this.foot = 0;
        audio.play("step", { at: this.entity, volume: pace > 2.5 ? 0.9 : 0.55 });
      }
      if (!still && hands === 1 && input.pressed("use")) {
        this.begin("take", "pick", 0.5, 1.25, 0.2);
        [this.wayX, this.wayZ] = [-me.x, -1];
      } else if (!still && hands === 2 && input.pressed("use")) {
        this.begin("swing", "heavy", 0.42, 1.12, 0.14);
        [this.wayX, this.wayZ] = foe.far < 4.5 ? [foe.x, foe.z] : [-math.sin(body.yaw), -math.cos(body.yaw)];
        audio.play("grunt", { at: this.entity });
      } else if (!still && (hands === 2 || hands === 4) && input.pressed("faster")) {
        [this.wayX, this.wayZ] = push > 0.2 ? [x / push, z / push] : [math.cos(body.yaw), -math.sin(body.yaw)];
        this.begin("step", "dodge", 0.22, 1.5, 0.08);
        audio.play("rush", { at: this.entity });
      }
    } else if (this.doing === "take") {
      this.turnTo(this.wayX, this.wayZ, dt * 6);
      if (!this.landed && a.time > 1.6) {
        this.landed = true;
        audio.play("take", { at: this.entity });
      }
      if (a.time > 2.55) {
        vars.set("beat", 1);
        this.doing = "free";
      }
    } else if (this.doing === "swing") {
      const t = a.time;
      if (t < 1.2) this.turnTo(this.wayX, this.wayZ, dt * 5);
      a.speed = t < 1.12 ? 1.12 : t < 1.62 ? 1.35 : 0.7;
      if (t > 1.05 && t < 1.42 && foe.far > 1.5) [vx, vz] = [-math.sin(body.yaw) * 2.6, -math.cos(body.yaw) * 2.6];
      this.trail(t > 1.08 && t < 1.66);
      if (!this.landed && t > 1.52) {
        this.landed = true;
        const ahead = foe.far > 0.01 ? (-math.sin(body.yaw) * foe.x - math.cos(body.yaw) * foe.z) / foe.far : 0;
        if (foe.n && foe.far < (foe.n === 5 ? 2.9 : 2.35) && ahead > 0.35) vars.set("struck", foe.n);
        else {
          audio.play("clang", { at: this.entity });
          world.shake(0.03, 0.2);
        }
        world.find("Sparks")?.teleport(me.x - math.sin(body.yaw) * 1.15, 0.15, me.z - math.cos(body.yaw) * 1.15);
        world.find("Sparks")?.burst(14);
      } else if (t > 1.15 && t < 1.15 + dt * 1.4) audio.play("slash", { at: this.entity });
      if (!a.playing || t > 1.8) this.free();
    } else if (this.doing === "step") {
      const left = math.clamp(1 - this.since / 0.42, 0, 1);
      [vx, vz] = [this.wayX * 6.2 * left, this.wayZ * 6.2 * left];
      if (foe.n) this.turnTo(foe.x, foe.z, dt * 8);
      if (this.since > 0.5) this.free();
    } else {
      const left = math.clamp(1 - this.since / 0.4, 0, 1);
      [vx, vz] = [this.wayX * 3.4 * left, this.wayZ * 3.4 * left];
      if (this.since > 0.8) this.free();
    }
    vars.set("safe", this.doing === "step" && this.since < 0.45 || this.doing === "hurt");
    [body.velocityX, body.velocityZ] = [vx, vz];
  }
  free() {
    this.doing = "free";
    this.trail(false);
  }
  trail(on) {
    const trail = this.entity.find("Bar")?.trail;
    if (trail) trail.playing = on;
  }
};
export {
  Walker as default
};
