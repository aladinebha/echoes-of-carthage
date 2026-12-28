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

// project:scripts/folk.ts
var Folk = class extends Behavior {
  yaw = 0;
  home = 0;
  mine = false;
  /** Seconds since the last talk. */
  quiet = 9;
  onStart() {
    this.home = this.entity.transform3D?.yaw ?? 0;
    this.yaw = this.home;
  }
  onDialogueEnd() {
    this.mine = false;
  }
  onUpdate(dt) {
    const [me, hero, a, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, this.entity.animation, world.find("Talk")?.dialogue];
    if (!me || !hero || !talk) return;
    const { near = 2.2, waits = "idle", talks = "talk", still = false, after = "", until = "", when2 = "" } = this.props;
    const says = (when2 && vars.get(when2) === true ? this.props.says2 : this.props.says) ?? "";
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    this.quiet = talk.playing ? 0 : this.quiet + dt;
    if (!talk.playing) this.mine = false;
    if (this.mine) [vars.set("aim_x", me.x), vars.set("aim_z", me.z), vars.set("aim", 3)];
    if (a) {
      a.blend = 0.35;
      a.play(this.mine && talk.who !== "youssef" && talk.who !== "rania" ? talks : waits);
      if (!still) {
        const by = (this.mine ? math.atan2(-dx, -dz) : this.home) - this.yaw;
        this.yaw += math.atan2(math.sin(by), math.cos(by)) * math.clamp(dt * 4, 0, 1);
        me.yaw = this.yaw;
      }
    }
    if (dx * dx + dz * dz > near * near || talk.playing || this.quiet < 0.5 || !says || Number(vars.get("busy")) > 0) return;
    if (after && vars.get(after) !== true || until && vars.get(until) === true) return;
    vars.set("prompt", texts.get(this.props.hint ?? "talk"));
    vars.set("prompted", 3);
    if (input.pressed("use")) {
      this.mine = true;
      const [dialogue, passage] = says.split("/");
      talk.play(dialogue, passage);
    }
  }
};
export {
  Folk as default
};
