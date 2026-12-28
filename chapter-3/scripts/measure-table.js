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

// project:scripts/measure-table.ts
var DIALOGUE = "ch3-s6-measure";
var RIGHT = [2, 1, 3];
var HOLLOWS = [-1, 0, 1];
var TABLE = 1;
var Measure = class extends Behavior {
  since = 0;
  counts = [0, 0, 0];
  shown = [0, 0, 0];
  step = 0;
  /** The scales: how far they hang to one side. */
  tilt = 0;
  swing = 0;
  tries = 0;
  done = -1;
  onUpdate(dt) {
    const [hero, talk] = [world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    const quiet = !talk.playing;
    const near = (x, z) => math.sqrt((hero.x - x) * (hero.x - x) + (hero.z - z) * (hero.z - z));
    if (quiet && this.step < 3 && near(0, TABLE) < 3.4) {
      talk.play(DIALOGUE, ["arrive", "mine", "hers"][this.step] ?? "hers");
      this.step += 1;
    }
    const ready = quiet && this.step === 3 && this.done < 0;
    let hint = "";
    if (ready) {
      const at = HOLLOWS.findIndex((x) => near(x, TABLE + 0.9) < 0.72);
      if (at >= 0) {
        const n = this.counts[at] ?? 0;
        hint = `${texts.get(["more_oil", "more_water", "more_grain"][at] ?? "more_oil")}  ${n} / 3`;
        if (input.pressed("use")) {
          this.counts[at] = n >= 3 ? 0 : n + 1;
          audio.play(at === 2 ? "step" : "drop", { pitch: 0.8 + 0.15 * n });
          const sum = this.counts.reduce((q, w) => q + w, 0);
          if (sum >= 3 && vars.get("heard_london") !== true) {
            vars.set("heard_london", true);
            talk.play(DIALOGUE, "london");
          }
        }
      } else if (near(2.45, TABLE) < 1.7) {
        hint = texts.get("weigh");
        if (input.pressed("use")) {
          audio.play("take", { volume: 0.5, pitch: 0.7 });
          this.swing = 1;
          this.tries += 1;
          if (this.counts.every((n, i) => n === RIGHT[i])) {
            this.done = 0;
            audio.play("growl", { volume: 0.5 });
            world.shake(0.06, 0.8);
            talk.play(DIALOGUE, "solved");
          } else talk.play(DIALOGUE, "wrong");
        }
      } else if (near(-2.45, TABLE) < 1.7) {
        hint = texts.get("ask_again");
        if (input.pressed("use")) talk.play(DIALOGUE, "hers");
      } else hint = texts.get("at_measure");
    }
    for (const [i, n] of this.counts.entries()) {
      const was = this.shown[i] ?? 0;
      const now = was + math.clamp(n - was, -dt * 4, dt * 3);
      this.shown[i] = now;
      const fill = world.find(`Filling ${i + 1}`)?.transform3D;
      if (fill) [fill.y, fill.scaleX, fill.scaleZ] = [0.93 + 0.016 * now, 1e-3 + 0.31 * math.clamp(now, 0, 1), 1e-3 + 0.31 * math.clamp(now, 0, 1)];
    }
    const heavy = this.counts.reduce((q, n, i) => q + n - (RIGHT[i] ?? 0), 0);
    this.swing = math.clamp(this.swing - dt * 0.4, 0, 1);
    this.tilt = math.lerp(this.tilt, this.done >= 0 ? 0 : math.clamp(heavy * 0.05, -0.25, 0.25), math.clamp(dt * 2, 0, 1));
    const hang = 0.5 * (this.tilt + 0.16 * this.swing * math.sin(this.since * 7));
    const [left, right] = [world.find("Pan left")?.transform3D, world.find("Pan right")?.transform3D];
    if (left) left.y = 0.86 - hang;
    if (right) right.y = 0.86 + hang;
    if (this.done >= 0 && quiet) {
      this.done += dt;
      vars.set("busy", 1);
      const heap = world.find("Heap of iron")?.transform3D;
      if (heap) heap.y = 0.05 * math.sin(this.done * 30);
      world.look.fade = math.clamp((this.done - 0.6) / 0.8, 0, 1);
      if (this.done > 1.6 && this.done - dt <= 1.6) world.loadScene("colossus");
    }
    if (hint && quiet) {
      vars.set("prompt", hint);
      vars.set("prompted", 2);
    }
  }
};
export {
  Measure as default
};
