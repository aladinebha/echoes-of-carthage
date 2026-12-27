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
var CROWDS = [12, 24, 36, 0];
var Eye = class extends Behavior {
  since = 0;
  said = 0;
  onStart() {
    audio.ambience("air", { volume: 0.3 });
    audio.music("day", { fade: 3, volume: 0.35 });
    audio.echo(0.7, 0.06);
  }
  onUpdate(dt) {
    const [me, hero, line] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Words")?.text2D];
    if (!me || !hero || !line) return;
    this.since += dt;
    this.said -= dt;
    me.x = math.lerp(me.x, hero.x * 0.8, math.clamp(dt * 4, 0, 1));
    me.z = math.lerp(me.z, hero.z, math.clamp(dt * 6, 0, 1));
    if (input.pressed("people")) {
      const now = CROWDS.indexOf(Number(vars.get("crowd")));
      vars.set("crowd", CROWDS[(now + 1) % CROWDS.length] ?? 24);
      this.said = 2.5;
    }
    const say = this.said > 0 ? texts.get("people", { n: Number(vars.get("crowd")) }) : this.since < 6 ? texts.get("walk") : this.since < 11 ? texts.get("more") : " ";
    if (line.text !== say) line.text = say;
  }
};
export {
  Eye as default
};
