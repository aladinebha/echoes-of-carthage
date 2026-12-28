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

// project:scripts/temple-eye.ts
var DIALOGUE = "ch2-s5-temple";
var TRIES = 6;
var START = { x: 0, z: 3.6 };
var BASIN = { x: -3.4, z: 1 };
var FIRES = [
  { x: -7.4, z: -9.5, toy: "horse" },
  { x: 7.4, z: -10.5, toy: "ship" },
  { x: 0, z: -18.6, toy: "top" }
];
var TempleEye = class extends Behavior {
  since = 0;
  low = 0;
  wide = 0;
  /** Seconds since she has let go. */
  after = 0;
  left = false;
  hurts = 0;
  edge = false;
  /** Since when each fire is out. */
  drip = 0;
  onStart() {
    for (const name of ["busy", "hurts", "blow", "struck", "chase", "tries", "view", "hands", "water", "quenched", "holding"]) vars.set(name, 0);
    for (const [i] of FIRES.entries()) vars.set(`toy_${i + 1}`, false);
    vars.set("beat", 6);
    vars.set("safe", false);
    vars.set("heard_edge", false);
    saves.save();
    audio.ambience("air-fire", { volume: 0.35 });
    audio.music(void 0, { fade: 2 });
    audio.echo(1.6, 0.2);
  }
  onUpdate(dt) {
    const [me, hero, camera, line, her, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Camera")?.camera3D, world.find("Words")?.text2D, world.find("Oracle")?.transform3D, world.find("Talk")?.dialogue];
    if (!me || !hero || !camera || !line || !her || !talk) return;
    this.since += dt;
    const ash = Number(vars.get("ash"));
    if (this.since > 1.4 && vars.get("heard_temple") !== true) {
      vars.set("heard_temple", true);
      talk.play(DIALOGUE, "arrive");
    }
    if (ash === 0 && hero.z < -2.6 && !talk.playing && vars.get("heard_temple") === true) talk.play(DIALOGUE, "meeting");
    const near = (x2, z2) => math.sqrt((hero.x - x2) * (hero.x - x2) + (hero.z - z2) * (hero.z - z2));
    let water = Number(vars.get("water"));
    const hurts = Number(vars.get("hurts"));
    if (hurts > this.hurts && water > 0) water *= 0.5;
    this.hurts = hurts;
    if (vars.get("safe") === true && water > 0) {
      water = math.clamp(water - dt * 0.65, 0, 1);
      this.drip += dt;
      if (this.drip > 0.15) {
        this.drip = 0;
        world.find("Splash")?.teleport(hero.x, 0.9, hero.z);
        world.find("Splash")?.burst(6);
      }
    }
    if (water < 0.2 && water > 0) water = 0;
    const atBasin = near(BASIN.x, BASIN.z) < 1.8;
    const fire = FIRES.findIndex((p, i) => vars.get(`toy_${i + 1}`) !== true && near(p.x, p.z) < 2.1);
    const fills = atBasin && water < 0.9 && ash < 3 && vars.get("heard_temple") === true;
    const pours = fire >= 0 && water > 0;
    const gives = ash === 2 && water > 0 && near(her.x, her.z) < 2.6;
    const takes = ash === 4 && this.after > 6 && !this.edge && near(this.homeX(), this.homeZ()) < 2;
    const home = this.edge && atBasin;
    const other = fills || pours || gives || takes || home;
    vars.set("hands", other || ash !== 1 ? 3 : 2);
    vars.set("holding", ash >= 3 && !gives ? 0 : 1);
    if (input.pressed("use") && !talk.playing && !this.left) {
      if (home) {
        this.left = true;
        vars.set("busy", 1);
        audio.play("spring");
        world.loadScene("lane");
      } else if (fills) {
        water = 1;
        audio.play("spring", { volume: 0.5 });
      } else if (pours) {
        water = 0;
        vars.set(`toy_${fire + 1}`, true);
        const out = Number(vars.get("quenched")) + 1;
        vars.set("quenched", out);
        audio.play("hiss");
        const p = FIRES[fire];
        const toy = p && world.find(`Toy ${p.toy}`)?.transform3D;
        if (toy) toy.y = 0.97;
        if (out === 3) {
          vars.set("ash", 2);
          audio.music(void 0, { fade: 3 });
          talk.play(DIALOGUE, "last");
        } else talk.play(DIALOGUE, `toy-${out}`);
      } else if (gives) {
        water = 0;
        vars.set("ash", 3);
        talk.play(DIALOGUE, "cup");
      } else if (takes) {
        this.edge = true;
        vars.set("edge", true);
        const blade2 = world.find("Witness Edge")?.transform3D;
        if (blade2) blade2.y = -60;
        audio.play("take");
        audio.music("day", { fade: 6, volume: 0.22 });
        talk.play(DIALOGUE, "edge");
      }
    }
    vars.set("water", water);
    if (ash === 4) this.after += dt;
    const blade = world.find("Witness Edge")?.transform3D;
    if (blade && this.after > 5 && !this.edge && blade.y < -1) [blade.x, blade.y, blade.z] = [this.homeX(), 0.95, this.homeZ()];
    for (const [i] of FIRES.entries()) {
      const out = vars.get(`toy_${i + 1}`) === true;
      const [flames, light] = [world.find(`Fire ${i + 1}`)?.particles, world.find(`Light of fire ${i + 1}`)?.light];
      if (flames) flames.playing = !out;
      if (light) light.intensity = out ? 0.12 : 1.9 + 0.3 * math.sin(this.since * 9 + i * 2) * math.sin(this.since * 5.3);
    }
    let [x, z, wide] = [hero.x, hero.z, 0];
    if (ash < 4) {
      const [dx, dz] = [her.x - hero.x, her.z - hero.z];
      x += math.clamp(dx, -6, 6) * 0.3;
      if (dz > 0) z += math.clamp(dz, 0, 6);
      wide = ash === 1 ? 1.7 + math.clamp(dx < 0 ? -dx : dx, 0, 7) * 0.25 : 0.4;
    }
    this.wide = math.lerp(this.wide, wide, math.clamp(dt * 1.5, 0, 1));
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 4.5, 0, 1);
    [me.x, me.z] = [math.lerp(me.x, x, k), math.lerp(me.z, z, k)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.4, 1.35 + this.wide * 0.3, 3.8 + this.wide];
    const say = talk.playing ? " " : home ? texts.get("to_her") : fills ? texts.get("fill") : pours ? texts.get("pour_fire") : gives ? texts.get("give_cup") : takes ? texts.get("take_edge") : this.edge ? texts.get("hear_her") : ash === 2 ? texts.get(water > 0 ? "bring_cup" : "fill_again") : ash === 1 ? texts.get(water > 0 ? "to_small_fire" : "to_basin") : " ";
    if (line.text !== say) line.text = say;
    this.fall(dt);
  }
  homeX() {
    return 0;
  }
  homeZ() {
    return -9;
  }
  /** Six burns are too many. It goes dark, and he stands at the steps again; what is out stays out. */
  fall(dt) {
    if (Number(vars.get("hurts")) < TRIES) return;
    this.low += dt;
    vars.set("busy", 1);
    world.look.fade = this.low < 1.8 ? math.clamp((this.low - 0.4) / 1.1, 0, 1) : math.clamp((3.2 - this.low) / 1.1, 0, 1);
    if (this.low - dt < 1.8 && this.low >= 1.8) {
      world.find("Youssef")?.teleport(START.x, 0.06, START.z);
      vars.set("tries", Number(vars.get("tries")) + 1);
      vars.set("water", 0);
    }
    if (this.low > 3.2) {
      world.look.fade = 0;
      this.low = 0;
      this.hurts = 0;
      vars.set("hurts", 0);
      vars.set("busy", 0);
    }
  }
};
export {
  TempleEye as default
};
