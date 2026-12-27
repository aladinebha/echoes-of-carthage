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

// project:scripts/stay.ts
var Stay = class extends Behavior {
  y = 0;
  onStart() {
    this.y = this.entity.transform3D?.y ?? 0;
  }
  onUpdate() {
    const [me, hero, a] = [this.entity.transform3D, world.find("Youssef")?.transform3D, this.entity.animation];
    if (!me || !hero) return;
    const far = hero.z - me.z;
    const here = (this.props.rank ?? 0) < Number(vars.get("crowd")) && far < 80 && far > -13;
    me.y = here ? this.y : -60;
    if (!a) return;
    a.speed = here ? this.props.speed ?? 1 : 0;
    a.play(this.props.clip ?? "idle");
  }
};
export {
  Stay as default
};
