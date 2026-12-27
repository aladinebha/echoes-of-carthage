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

// project:scripts/cell.ts
var Cell = class extends Behavior {
  doing = "waits";
  still = 0;
  since = 0;
  from = 0;
  onStart() {
    if (vars.get("diary_done") === true) this.doing = "done";
    this.away();
  }
  away() {
    const father = world.find("Father")?.transform3D;
    if (father) father.y = -60;
  }
  onDialogueEvent(name) {
    if (name === "father-goes") [this.doing, this.since] = ["goes", 0];
  }
  onDialogueEnd() {
    if (this.doing === "waits" && this.still < 0) [this.doing, this.since] = ["comes", 0];
    else if (this.doing === "writes" && vars.get("diary_done") === true) this.doing = "done";
  }
  onUpdate(dt) {
    const [me, hero, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    const [father, a] = [world.find("Father")?.transform3D, world.find("Father")?.animation];
    if (!me || !hero || !talk || !father || !a) return;
    this.since += dt;
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    const near = dx * dx + dz * dz < (this.props.near ?? 2.6) * (this.props.near ?? 2.6);
    const body = world.find("Youssef")?.controller3D;
    const moves = body ? body.velocityX * body.velocityX + body.velocityZ * body.velocityZ > 0.02 : false;
    a.blend = 0.35;
    if (talk.playing && near && talk.who !== "youssef") {
      const at = talk.who === "father" ? father : me;
      [vars.set("aim_x", at.x), vars.set("aim_z", at.z), vars.set("aim", 40)];
    }
    const lit = vars.get("lamp") === true;
    if ((this.doing === "waits" || this.doing === "writes") && near && !talk.playing) {
      if (moves) {
        if (this.still > 1 && this.doing === "writes") {
          vars.set("caption", texts.get("shakes"));
          vars.set("captioned", 150);
        }
        this.still = 0;
      } else this.still += dt;
      vars.set("prompt", texts.get(lit ? "hold_light" : "too_dark"));
      vars.set("prompted", 3);
      if (lit && this.still > (this.doing === "waits" ? 1 : 2.4)) {
        this.still = -1;
        if (this.doing === "waits") {
          talk.play("ch1-s6-below", "diary-1");
        } else talk.play("ch1-s6-below", "diary-2");
      }
    }
    const [homeX, homeZ] = [me.x - 3.2, me.z - 2.4];
    const [byX, byZ] = [me.x - 2.25, me.z - 0.85];
    if (this.doing === "comes" || this.doing === "goes") {
      const [toX, toZ, x, z] = this.doing === "comes" ? [byX, byZ, homeX, homeZ] : [homeX, homeZ, byX, byZ];
      const t = math.clamp(this.since / 2.4, 0, 1);
      [father.x, father.y, father.z] = [math.lerp(x, toX, t), me.y, math.lerp(z, toZ, t)];
      father.yaw = math.atan2(-(toX - x), -(toZ - z));
      a.play("idle");
      if (t >= 1 && this.doing === "comes") {
        this.doing = "asks";
        father.yaw = math.atan2(-(me.x - father.x), -(me.z - father.z));
        talk.play("ch1-s6-below", "father");
      } else if (t >= 1) {
        this.away();
        [this.doing, this.still] = ["writes", 0];
        audio.play("step", { at: this.entity, volume: 0.4 });
      }
    } else if (this.doing === "asks") a.play(talk.who === "father" ? "plead" : "idle");
  }
};
export {
  Cell as default
};
