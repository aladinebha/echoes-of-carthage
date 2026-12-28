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

// project:scripts/way.ts
var Way = class extends Behavior {
  gone = false;
  onUpdate() {
    const { to, at, hint, wide = 2, deep = 1.2, after = "", shut, sound } = this.props;
    const [me, hero] = [this.entity.transform3D, world.find(String(vars.get("player")))?.transform3D];
    if (this.gone || !me || !hero || world.find("Talk")?.dialogue?.playing) return;
    const [dx, dz] = [hero.x - me.x, hero.z - me.z];
    if (dx > wide || dx < -wide || dz > deep || dz < -deep) return;
    const open = !after || vars.get(after) === true;
    const words = open ? hint : shut;
    if (words) {
      vars.set("prompt", texts.get(words));
      vars.set("prompted", 3);
    }
    if (!open || hint && !input.pressed("use")) return;
    this.gone = true;
    if (sound) audio.play(sound);
    if (at) world.loadScene(to, at);
    else world.loadScene(to);
  }
};
export {
  Way as default
};
