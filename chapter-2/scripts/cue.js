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

// project:scripts/cue.ts
var Cue = class extends Behavior {
  mine = false;
  onDialogueEnd() {
    this.mine = false;
  }
  onUpdate() {
    const seen = this.mine && this.props.who ? world.find(this.props.who)?.transform3D : void 0;
    if (seen) [vars.set("aim_x", seen.x), vars.set("aim_z", seen.z), vars.set("aim", 3)];
    const { says, wide = 4, deep = 1.5, once, after = "" } = this.props;
    if (vars.get(once) === true || after && vars.get(after) !== true) return;
    const [me, hero, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!me || !hero || !talk || talk.playing || Number(vars.get("busy")) > 0) return;
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    if (dx > wide || dx < -wide || dz > deep || dz < -deep) return;
    vars.set(once, true);
    this.mine = true;
    const [dialogue, passage] = says.split("/");
    talk.play(dialogue, passage);
  }
};
export {
  Cue as default
};
