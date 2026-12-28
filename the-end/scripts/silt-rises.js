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

// project:scripts/silt-rises.ts
var PLACES = [
  { x: -3.6, z: 10.6 },
  { x: 5.4, z: 11.4 },
  { x: -6.4, z: 8.2 },
  { x: 2.2, z: 13.4 },
  { x: -1.2, z: 12.6 },
  { x: 7.6, z: 9.6 },
  { x: -8.2, z: 12.2 }
];
var Siltbound = class extends Behavior {
  doing = "under";
  since = 0;
  done = false;
  yaw = 0;
  wayX = 0;
  wayZ = 0;
  foot = 0;
  lives = 2;
  tries = 0;
  onStart() {
    const at = this.entity.transform3D;
    if (at) at.y = -3;
  }
  begin(doing, clip, at, speed, blend) {
    const a = this.entity.animation;
    if (!a) return;
    this.doing = doing;
    this.since = 0;
    this.done = false;
    a.blend = blend;
    a.play(clip);
    a.time = at;
    a.speed = speed;
  }
  splash(count) {
    const [at, drops] = [this.entity.transform3D, world.find("Drops")];
    if (!at || !drops) return;
    drops.teleport(at.x, 0.1, at.z);
    drops.burst(count);
  }
  onUpdate(dt) {
    const [at, a, hero] = [this.entity.transform3D, this.entity.animation, world.find("Youssef")?.transform3D];
    if (!at || !a || !hero) return;
    this.since += dt;
    const [toX, toZ] = [hero.x - at.x, hero.z - at.z];
    const far = math.sqrt(toX * toX + toZ * toZ);
    const n = this.props.number ?? 1;
    const calls = Number(vars.get("chase")) === 1 && n <= 1 + Number(vars.get("downs"));
    const calm = Number(vars.get("calm"));
    if (Number(vars.get("chase")) === 2 && this.doing !== "under" && this.doing !== "gone" && this.doing !== "fall" && this.doing !== "stop") this.begin("stop", "idle", 0, 0.6, 0.9);
    const eye = this.entity.find("Mask light")?.light;
    let shine = 0.5 + 0.12 * math.sin(this.since * 5);
    if (Number(vars.get("struck")) === n) {
      vars.set("struck", 0);
      this.lives -= 1;
      const left = this.lives;
      audio.play("thud", { at: this.entity });
      world.shake(left > 0 ? 0.09 : 0.16, 0.35);
      this.splash(26);
      [this.wayX, this.wayZ] = far > 0.01 ? [-toX / far, -toZ / far] : [0, -1];
      if (this.doing === "fall" || this.doing === "gone") this.lives = 0;
      else if (left > 0) this.begin("hurt", "hit", 0.1, 1, 0.07);
      else {
        this.begin("fall", "fall", 0, 0.9, 0.12);
        audio.play("sink", { at: this.entity });
        vars.set("downs", Number(vars.get("downs")) + 1);
      }
    }
    if (this.doing === "under") {
      at.y = -3;
      if (calls) {
        this.begin("rise", "chop", 1.7, 0.95, 0);
        audio.play("wake", { at: this.entity });
        this.splash(40);
        this.yaw = math.atan2(-toX, -toZ);
      }
    } else if (this.doing === "rise") {
      const t = math.clamp(this.since / 2.1, 0, 1);
      at.y = -1.9 * (1 - t) * (1 - t);
      if (this.since < 1.7 && math.sin(this.since * 24) > 0.8) this.splash(5);
      if (this.since > 2.7) {
        this.begin("walk", "walk", 0, 1, 0.35);
      }
    } else if (this.doing === "walk") {
      this.face(toX, toZ, dt * 1.6);
      const pace = (this.props.pace ?? 1.05) * (1 - 0.85 * calm);
      a.speed = pace / 1.05;
      if (far > 1.75) {
        at.x += toX / far * pace * dt;
        at.z += toZ / far * pace * dt + this.apart(at.x, at.z) * dt;
        this.foot += dt;
        if (this.foot > 0.95) {
          this.foot = 0;
          audio.play("stomp", { at: this.entity, volume: 0.6 });
        }
      }
      if (this.doing === "walk" && far < 2.1 && this.since > 0.9 && calm < 0.3) {
        this.begin("slam", "slam", 0.12, 1, 0.2);
        audio.play("growl", { at: this.entity });
      }
    } else if (this.doing === "stop") {
      this.face(toX, toZ, dt * 0.6);
      shine = math.clamp(0.4 - this.since * 0.06, 0, 1);
      const down = this.since - 3 - n * 0.9;
      if (down > 0) at.y = -down * 0.6;
      if (down > 0 && down < 2 && math.sin(this.since * 14) > 0.9) this.splash(2);
      if (down > 4) this.doing = "gone";
    } else if (this.doing === "slam") {
      const t = a.time;
      if (t < 1.15) this.face(toX, toZ, dt * 1.5);
      shine = t < 1.45 ? 0.5 + t * 2.2 : 0.4;
      a.speed = t < 1.4 ? 0.95 : t < 2 ? 1.25 : 0.72;
      if (!this.done && t > 1.86) {
        this.done = true;
        audio.play("slam", { at: this.entity });
        world.shake(0.12, 0.4);
        this.splash(34);
        const ahead = far > 0.01 ? (-math.sin(this.yaw) * toX - math.cos(this.yaw) * toZ) / far : 1;
        if (far < 2.3 && ahead > 0.72 && vars.get("safe") !== true) vars.set("blow", 1);
      }
      if (t > 2.9) this.begin("walk", "walk", 0, 1, 0.3);
    } else if (this.doing === "hurt") {
      const left = math.clamp(1 - this.since / 0.35, 0, 1);
      at.x += this.wayX * 2.4 * left * dt;
      at.z += this.wayZ * 2.4 * left * dt;
      shine = 0.2;
      if (this.since > 0.95) this.begin("walk", "walk", 0, 1, 0.25);
    } else if (this.doing === "fall") {
      shine = math.clamp(0.5 - this.since * 0.3, 0, 1);
      if (this.since > 2.2) at.y = -(this.since - 2.2) * 0.55;
      if (this.since > 2.2 && this.since < 4 && math.sin(this.since * 20) > 0.85) this.splash(3);
      if (this.since > 4.6) this.again(hero.x, hero.z);
    } else at.y = -3;
    at.yaw = this.yaw;
    if (eye) eye.intensity = this.doing === "under" || this.doing === "gone" ? 0 : shine * 0.5;
    const body = this.entity.find("Body")?.mesh;
    if (body) body.glowStrength = math.clamp(shine * 1.6, 0, 4);
  }
  /** It is not over: it comes up again, not too near to him. */
  again(x, z) {
    const at = this.entity.transform3D;
    if (!at) return;
    [this.doing, this.lives, at.y] = ["under", 2, -3];
    for (let i = 0; i < PLACES.length; i++) {
      const p = PLACES[(i + this.tries + (this.props.number ?? 1) * 2) % PLACES.length];
      if (!p || (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z) < 16) continue;
      [at.x, at.z] = [p.x, p.z];
      this.tries += 1;
      return;
    }
  }
  /** How it gives way to the others, sideways (metres a second). */
  apart(x, z) {
    let by = 0;
    for (const i of [1, 2, 3, 4]) {
      const other = i === (this.props.number ?? 1) ? void 0 : world.find(`Siltbound ${i}`)?.transform3D;
      if (!other || other.y < -1) continue;
      const [dx, dz] = [other.x - x, other.z - z];
      if (dx * dx + dz * dz < 5.3) by += dz > 0 || dz === 0 && i > (this.props.number ?? 1) ? -0.9 : 0.9;
    }
    return by;
  }
  face(x, z, most) {
    let by = math.atan2(-x, -z) - this.yaw;
    while (by > math.PI) by -= math.TAU;
    while (by < -math.PI) by += math.TAU;
    this.yaw += math.clamp(by, -most, most);
  }
};
export {
  Siltbound as default
};
