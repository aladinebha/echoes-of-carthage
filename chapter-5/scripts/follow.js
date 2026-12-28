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

// project:scripts/follow.ts
var Follow = class extends Behavior {
  near = 0;
  since = 0;
  /** How far it has turned to the one who speaks, and where he is. */
  turned = 0;
  aimX = 0;
  aimZ = 0;
  /** Metres behind him: with 6 as aim it goes beside him, so that he hides nothing. */
  behind = 1.7;
  onStart() {
    const { air, music, loud = 0.35, echo = 0.7, wet = 0.08, keep = true } = this.props;
    vars.set("busy", 0);
    vars.set("view", 0);
    vars.set("prompted", 0);
    if (keep) saves.save(world.entered || void 0);
    if (air) audio.ambience(air, { volume: 0.22 });
    audio.music(music, { fade: 3, volume: loud });
    audio.echo(echo, wet);
  }
  onUpdate(dt) {
    const [me, hero, camera] = [this.entity.transform3D, world.find(String(vars.get("player")))?.transform3D, world.find("Camera")?.camera3D];
    if (!me || !hero || !camera) return;
    const { back = 3.7, high = 1.35, side = 0.5, left = -99, right = 99, first = 999, last = -999 } = this.props;
    const talks = world.find("Talk")?.dialogue?.playing === true;
    this.near += math.clamp((talks ? 1 : 0) - this.near, -dt * 0.9, dt * 0.7);
    const n = this.near * this.near * (3 - 2 * this.near);
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 5, 0, 1);
    this.since += dt;
    [me.x, me.y, me.z] = [math.lerp(me.x, hero.x, k), math.lerp(me.y, hero.y, k), math.lerp(me.z, hero.z, k)];
    const aim = Number(vars.get("aim"));
    if (aim > 0) {
      vars.set("aim", aim - 1);
      this.behind = aim > 5 ? -0.1 : 1.7;
      [this.aimX, this.aimZ] = [Number(vars.get("aim_x")), Number(vars.get("aim_z"))];
    }
    this.turned += math.clamp(((talks || aim > 3) && aim > 0 ? 1 : 0) - this.turned, -dt * 1.1, dt * 0.9);
    const t = this.turned * this.turned * (3 - 2 * this.turned);
    const [dx, dz] = [this.aimX - hero.x, this.aimZ - hero.z];
    const far = math.clamp(math.sqrt(dx * dx + dz * dz), 0.5, 9);
    const s = dx > 0 ? -1 : 1;
    const [ox, oz] = [hero.x - dx / far * this.behind - dz / far * 0.75 * s, hero.z - dz / far * this.behind + dx / far * 0.75 * s + 0.5];
    const x = math.clamp(math.lerp(me.x + side + 0.35 * n, ox, t), left, right);
    const z = math.clamp(math.lerp(me.z + back - 0.9 * n, oz, t), last, first);
    const y = high + 0.12 * n + math.clamp(back - (z - me.z), 0, 3) * 0.22 * (1 - t) + 0.12 * t;
    const [ax, az] = [math.lerp(hero.x, this.aimX, 0.62 * t), math.lerp(hero.z, this.aimZ, 0.62 * t)];
    [me.x, me.z] = [math.lerp(me.x, ax, t), math.lerp(me.z, az + t, t)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [x - me.x, y, z - me.z];
  }
};
export {
  Follow as default
};
