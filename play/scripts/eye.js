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

// project:scripts/eye.ts
var PUDDLE = { x: 0.9, z: 176 };
var Eye = class extends Behavior {
  since = 0;
  /** Seconds since he has touched the water, or -1. */
  gone = -1;
  onStart() {
    vars.set("crowd", 24);
    vars.set("traffic", 6);
    if (saves.exists && !world.entered) saves.forget();
    audio.ambience("air", { volume: 0.3 });
    audio.music("day", { fade: 3, volume: 0.35 });
    audio.echo(0.7, 0.06);
  }
  onUpdate(dt) {
    const [me, hero, line] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Words")?.text2D];
    if (!me || !hero || !line) return;
    this.since += dt;
    me.x = math.lerp(me.x, hero.x * 0.8, math.clamp(dt * 4, 0, 1));
    me.z = math.lerp(me.z, hero.z, math.clamp(dt * 6, 0, 1));
    const [dx, dz] = [hero.x - PUDDLE.x, hero.z - PUDDLE.z];
    const near = dx * dx + dz * dz < 21;
    const past = hero.z < PUDDLE.z - 9;
    if (near && this.gone < 0 && input.pressed("use")) {
      this.gone = 0;
      audio.play("drop");
      audio.play("spring", { volume: 0.8 });
      world.loadScene("reflection");
    }
    const say = this.gone >= 0 ? " " : near ? texts.get("day_look") : past ? texts.get("day_past") : this.since < 6 ? texts.get("day_walk") : this.since < 11 ? texts.get("day_more") : " ";
    if (line.text !== say) line.text = say;
  }
};
export {
  Eye as default
};
