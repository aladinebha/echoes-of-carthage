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

// project:scripts/harbour-eye.ts
var DIALOGUE = "ch3-s7-colossus";
var TRIES = 6;
var START = { x: 0, z: 4.6 };
var BASINS = [
  { x: -8.2, z: -6.5 },
  { x: 8.2, z: -6.5 },
  { x: 0, z: -19.2 }
];
var TABLE = { x: 0, z: 1 };
var HarbourEye = class extends Behavior {
  since = 0;
  low = 0;
  wide = 0;
  /** For how long each basin is still dry. */
  dry = [0, 0, 0];
  /** Seconds since the hand is open, since the parents are seen, and in the dark. */
  hand = -1;
  shows = -1;
  dark = -1;
  taken = false;
  heard = false;
  onStart() {
    for (const name of ["busy", "hurts", "blow", "struck", "chase", "tries", "view", "hands", "iron", "whole", "opens", "holding"]) vars.set(name, 0);
    vars.set("beat", 6);
    vars.set("safe", false);
    saves.save();
    audio.ambience("air-sea", { volume: 0.35 });
    audio.music("deep", { fade: 2, volume: 0.35 });
    audio.echo(2, 0.22);
  }
  onDialogueEvent(name) {
    if (name === "hand") {
      this.hand = 0;
      vars.set("iron", 5);
      audio.play("creak", { pitch: 0.6 });
    }
    if (name === "dark") this.dark = 0;
  }
  onUpdate(dt) {
    const [me, hero, camera, line, big, older, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Camera")?.camera3D, world.find("Words")?.text2D, world.find("Iron Colossus")?.transform3D, world.find("Older Youssef")?.transform3D, world.find("Talk")?.dialogue];
    if (!me || !hero || !camera || !line || !big || !older || !talk) return;
    this.since += dt;
    if (this.shows >= 0) {
      this.parents(dt, me, hero, camera, line, talk);
      return;
    }
    const iron = Number(vars.get("iron"));
    const near = (x2, z2) => math.sqrt((hero.x - x2) * (hero.x - x2) + (hero.z - z2) * (hero.z - z2));
    if (iron === 0 && hero.z < -1.6 && !talk.playing && this.since > 1) talk.play(DIALOGUE, "stands");
    const whole = Number(vars.get("whole")) > 0;
    let at = -1;
    for (const [i, p] of BASINS.entries()) {
      const left = math.clamp((this.dry[i] ?? 0) - (talk.playing ? 0 : dt), 0, 99);
      this.dry[i] = left;
      const [water, light] = [world.find(`Water of basin ${i + 1}`)?.transform3D, world.find(`Light of basin ${i + 1}`)?.light];
      if (water) water.y = left > 0 ? 0.62 : 0.76;
      if (light) light.intensity = left > 0 || iron > 1 ? 0.1 : 0.9 + 0.25 * math.sin(this.since * 3 + i);
      if (near(p.x, p.z) < 2.1 && left <= 0) at = i;
    }
    const touches = iron === 1 && at >= 0 && !whole;
    const cup = world.find("Cup of clay")?.transform3D;
    const [cx, cz] = [big.x + (hero.x > big.x ? 0.2 : -0.2) * 0, big.z];
    const speaks = iron === 4 && near(cx, cz) < 4.4 && older.y < -20;
    const takes = iron === 5 && this.hand > 2.5 && !!cup && near(cup.x, cup.z) < 2 && !this.taken;
    const looks = this.taken && this.heard && near(TABLE.x, TABLE.z) < 2.6;
    vars.set("hands", touches || speaks || takes || looks || iron !== 1 && iron !== 3 ? 3 : 2);
    if (input.pressed("use") && !talk.playing) {
      if (touches) {
        this.dry[at] = 16;
        vars.set("whole", 7.5);
        audio.play("spring", { volume: 0.8 });
        audio.play("spark", { pitch: 0.7 });
        const p = BASINS[at];
        if (p) world.find("Splash")?.teleport(p.x, 0.9, p.z);
        world.find("Splash")?.burst(30);
      } else if (speaks) talk.play(DIALOGUE, "hand");
      else if (takes) {
        this.taken = true;
        if (cup) cup.y = -60;
        const staff = world.find("Measure Staff")?.transform3D;
        if (staff) staff.y = -60;
        vars.set("holding", 5);
        audio.play("take", { volume: 0.5, pitch: 1.4 });
        audio.music("day", { fade: 6, volume: 0.2 });
        talk.play(DIALOGUE, "clay");
        this.heard = true;
      } else if (looks) {
        this.shows = 0;
        vars.set("busy", 1);
        audio.play("spring");
        audio.music("deep", { fade: 3, volume: 0.25 });
        return;
      }
    }
    if (this.hand >= 0) {
      const was = this.hand;
      this.hand += dt;
      const body = world.find("Iron Colossus")?.animation;
      if (body && was < 0.1) body.speed = 0;
      if (cup && was < 1.2 && this.hand >= 1.2) {
        const [dx2, dz2] = [hero.x - big.x, hero.z - big.z];
        const l = math.clamp(math.sqrt(dx2 * dx2 + dz2 * dz2), 0.5, 99);
        [cup.x, cup.y, cup.z] = [big.x + dx2 / l * 2.1, 0.02, big.z + dz2 / l * 2.1];
        const staff = world.find("Measure Staff")?.transform3D;
        if (staff) [staff.x, staff.y, staff.z] = [cup.x + 0.4, 0.03, cup.z];
        const lamp = world.find("Light of the cup")?.transform3D;
        if (lamp) [lamp.x, lamp.y, lamp.z] = [cup.x, 0.8, cup.z];
        audio.play("take", { volume: 0.3, pitch: 0.8 });
      }
    }
    const foe = iron === 3 || older.y > -1 ? older : big;
    const two = iron < 4 || iron < 6 && !this.taken && near(big.x, big.z) < 9;
    const [dx, dz] = [foe.x - hero.x, foe.z - hero.z];
    let [x, z] = [hero.x, hero.z];
    let wide = 0;
    if (two) {
      x += math.clamp(dx, -7, 7) * 0.3;
      if (dz > 0) z += math.clamp(dz, 0, 6);
      wide = foe === big ? (iron === 0 ? 1 : 3) + math.clamp(dx < 0 ? -dx : dx, 0, 8) * 0.22 : 0.9 + math.clamp(dx < 0 ? -dx : dx, 0, 7) * 0.25;
    }
    this.wide = math.lerp(this.wide, wide, math.clamp(dt * 1.5, 0, 1));
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 4.5, 0, 1);
    [me.x, me.y, me.z] = [math.lerp(me.x, x, k), this.wide * 0.12, math.lerp(me.z, z, k)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.4, 1.35 + this.wide * 0.32, 3.8 + this.wide];
    const say = talk.playing ? " " : touches ? texts.get("touch_water") : speaks ? texts.get("talk") : takes ? texts.get("take_clay") : looks ? texts.get("look_water") : this.taken ? texts.get("to_measure") : iron === 5 ? texts.get("what_lies") : iron === 4 ? texts.get("to_colossus") : iron === 3 ? texts.get("duel_hint") : iron === 1 ? texts.get(whole ? "now_chest" : "to_harbour_water") : " ";
    if (line.text !== say) line.text = say;
    this.fall(dt);
  }
  /** What the water shows: the picture sinks to the ground, and there they stand. */
  parents(dt, me, hero, camera, line, talk) {
    const was = this.shows;
    this.shows += dt;
    const pool = world.find("Water of the Measure")?.transform3D;
    world.look.fade = this.shows < 1 ? this.shows : this.dark < 0 ? math.clamp((2.2 - this.shows) / 1.1, 0, 1) : 0;
    if (line.text !== " " && this.dark < 0) line.text = " ";
    if (was < 1 && this.shows >= 1) {
      if (pool) pool.y = 0.02;
      hero.x = 1.75;
      hero.z = -4.3;
      const body = world.find("Youssef")?.controller3D;
      if (body) body.yaw = 0.75;
      for (const n of ["Hatem", "Leila"]) {
        const p = world.find(n)?.transform3D;
        if (p) p.y = 0;
      }
      const big = world.find("Iron Colossus")?.transform3D;
      if (big) big.y = -60;
    }
    if (this.shows >= 1 && this.dark < 0) {
      const t = math.clamp((this.shows - 1) / 14, 0, 1);
      const u = t * t * (3 - 2 * t);
      [me.x, me.y, me.z] = [0, -1.9, -5.6 - 0.6 * u];
      [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.5 - 0.5 * u, 4.2 - 0.3 * u, 4.6 - 0.9 * u];
      world.find("Leila")?.animation?.play(talk.who === "leila" && talk.playing ? "talk" : "idle");
      world.find("Hatem")?.animation?.play(talk.who === "hatem" && talk.playing ? "talk" : "idle");
    }
    if (was < 3 && this.shows >= 3) talk.play(DIALOGUE, "parents");
    if (this.dark >= 0) {
      this.dark += dt;
      const over = !talk.playing && this.dark > 3;
      world.look.fade = math.clamp(this.dark / 1.4, 0, 1);
      if (this.dark > 1.6) {
        [me.x, me.y, me.z] = [0, -300, 0];
        world.look.fade = 0;
      }
      if (over) {
        const title = world.find("Title")?.text2D;
        if (title) title.text = texts.get("chapter_over");
        const say = texts.get("begin_again");
        if (line.text !== say) line.text = say;
        if (vars.get("chapter_3") !== true) vars.set("chapter_3", true);
        else if (input.pressed("use")) {
          saves.forget();
          world.newGame();
        }
      }
    }
  }
  /** Six blows are too many. It goes dark, and he stands at the table again; what was opened stays open. */
  fall(dt) {
    if (Number(vars.get("hurts")) < TRIES) return;
    this.low += dt;
    vars.set("busy", 1);
    world.look.fade = this.low < 1.8 ? math.clamp((this.low - 0.4) / 1.1, 0, 1) : math.clamp((3.2 - this.low) / 1.1, 0, 1);
    if (this.low - dt < 1.8 && this.low >= 1.8) {
      world.find("Youssef")?.teleport(START.x, 0.06, START.z);
      vars.set("tries", Number(vars.get("tries")) + 1);
    }
    if (this.low > 3.2) {
      world.look.fade = 0;
      this.low = 0;
      vars.set("hurts", 0);
      vars.set("busy", 0);
    }
  }
};
export {
  HarbourEye as default
};
