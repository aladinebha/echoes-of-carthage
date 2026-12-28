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

// project:scripts/beach-lamp.ts
var Beach = class extends Behavior {
  gone = -1;
  onUpdate(dt) {
    const [hero, talk] = [world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!hero || !talk) return;
    const [dx, dz] = [hero.x - this.props.x, hero.z - this.props.z];
    if (this.gone < 0 && vars.get("may_dive") === true && !talk.playing && dx * dx + dz * dz < 7) {
      vars.set("prompt", texts.get("dive"));
      vars.set("prompted", 3);
      if (input.pressed("use")) {
        this.gone = 0;
        vars.set("busy", 1);
        audio.play("sink");
        audio.play("spring");
      }
    }
    if (this.gone >= 0) {
      this.gone += dt;
      hero.x = math.lerp(hero.x, this.props.x, math.clamp(dt * 2, 0, 1));
      hero.z = math.lerp(hero.z, this.props.z, math.clamp(dt * 2, 0, 1));
      if (this.gone > 1.2 && this.gone - dt <= 1.2) world.loadScene("night");
    }
  }
};
export {
  Beach as default
};
