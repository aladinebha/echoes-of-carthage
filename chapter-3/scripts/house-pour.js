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

// project:scripts/house-pour.ts
var DIALOGUE = "ch3-s2-house";
var TALKS = ["first", "second", "third"];
var House = class extends Behavior {
  since = 0;
  poured = [false, false, false];
  count = 0;
  /** How far the water has risen, 0 to 1. */
  high = 0;
  gone = -1;
  leaves = false;
  onStart() {
    vars.set("holding", 4);
  }
  onDialogueEnd() {
    if (this.leaves && this.gone < 0) {
      this.gone = 0;
      vars.set("busy", 1);
      audio.play("sink");
      audio.play("spring");
    }
  }
  onUpdate(dt) {
    const [hero, talk] = [world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    const places = this.props.places.split(" ").map((q) => q.split(",").map(Number));
    if (this.since > 1.6 && vars.get("heard_house") !== true) {
      vars.set("heard_house", true);
      talk.play(DIALOGUE, "arrive");
    }
    let hint = "";
    const free = !talk.playing && vars.get("heard_house") === true && this.gone < 0;
    for (const [i, [x = 0, z = 0]] of places.entries()) {
      const dust = world.find(`Dust ${i + 1}`)?.transform3D;
      if (this.poured[i] && dust) dust.scaleX = dust.scaleZ = math.clamp(dust.scaleX - dt * 1.1, 1e-3, 9);
      if (this.poured[i] || !free) continue;
      const [dx, dz] = [hero.x - x, hero.z - z];
      if (dx * dx + dz * dz > 6.2) continue;
      hint = "pour_dust";
      if (input.pressed("use")) {
        this.poured[i] = true;
        this.count += 1;
        audio.play("spring", { volume: 0.6 });
        audio.play("drop");
        world.find("Splash")?.teleport(x, 0.05, z);
        world.find("Splash")?.burst(30);
        talk.play(DIALOGUE, TALKS[this.count - 1] ?? "third");
      }
    }
    for (let i = 0; i < 6; i++) {
      const [fish, body] = [world.find(`Fish ${i + 1}`)?.transform3D, i % 3];
      if (!fish) continue;
      const out = this.poured[body] === true && this.high > 0.15;
      const t = this.since * (0.5 + 0.07 * i) + i * 1.9;
      const [rx, rz] = [1.1 + 0.25 * i, 0.8 + 0.2 * i];
      fish.x = math.sin(t) * rx;
      fish.z = -7 + math.cos(t) * rz;
      fish.y = out ? -0.62 + 0.42 * this.high + 0.03 * math.sin(t * 5) : -40;
      fish.yaw = math.atan2(math.cos(t) * rx, -math.sin(t) * rz) + 0.25 * math.sin(this.since * 9 + i);
    }
    this.high += math.clamp(this.count / 3 - this.high, -dt, dt * 0.16);
    const [shallow, sea, floor] = [world.find("Water in the pool")?.transform3D, world.find("Sea below")?.transform3D, world.find("Mosaic")?.transform3D];
    if (shallow) shallow.y = -0.46 + 0.4 * this.high;
    if (sea) sea.y = this.high > 0.985 ? -0.05 : -30;
    if (floor && this.high > 0.985) floor.y = -30;
    if (free && this.count === 3 && this.high > 0.985 && !hint) {
      hint = hero.z < -1.2 && hero.x < 3 && hero.x > -3 && hero.z > -5 ? "dive" : "pool_front";
      if (hint === "dive" && input.pressed("use")) {
        this.leaves = true;
        talk.play(DIALOGUE, "goes");
      }
    } else if (free && !hint && this.count < 3) hint = "find_dust";
    if (hint && !talk.playing) {
      vars.set("prompt", texts.get(hint));
      vars.set("prompted", 2);
    }
    if (this.gone >= 0) {
      this.gone += dt;
      const t = math.clamp(this.gone / 1.1, 0, 1);
      hero.x = math.lerp(hero.x, 0, math.clamp(dt * 2, 0, 1));
      hero.z = math.lerp(hero.z, -6.4, math.clamp(dt * 3, 0, 1));
      hero.y = 0.9 * math.sin(t * math.PI) - 1.6 * t * t;
      world.look.fade = math.clamp((this.gone - 0.6) / 0.6, 0, 1);
      if (this.gone > 1.3 && this.gone - dt <= 1.3) world.loadScene("ways");
    }
  }
};
export {
  House as default
};
