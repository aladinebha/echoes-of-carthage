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

// project:scripts/temple-flood.ts
var DIALOGUE = "ch6-s4-flood";
var PUMPS = [
  { x: -8.4, z: 10.4, y: 0, off: "pump_2" },
  { x: -8.6, z: -1.4, y: 1.8, off: "pump_3" },
  { x: 8.6, z: -4.6, y: 1.8, off: "pump_4" }
];
var SAYS = ["one", "two", "three"];
var Flood = class extends Behavior {
  since = 0;
  told = false;
  /** Seconds since the last switch, since it rises, and since the end. */
  last = -1;
  rises = -1;
  dark = -1;
  said = false;
  /** The rising water has been watched to its end. */
  seen = false;
  onStart() {
    for (const id of ["pump_1", "pump_2", "pump_3", "pump_4"]) vars.set(id, false);
    vars.set("pumps", 1.75);
    vars.set("pumps_off", 0);
    vars.set("flood", 0);
    vars.set("holding", 0);
    vars.set("letters", 5);
    vars.set("chapter_6", false);
  }
  onDialogueEvent(name) {
    if (name === "silence") {
      vars.set("pump_1", true);
      audio.play("knock", { pitch: 0.5 });
      audio.music(void 0, { fade: 2 });
    }
    if (name === "rise") {
      this.rises = 0;
      audio.play("spring");
      audio.music("deep", { fade: 6, volume: 0.3 });
    }
    if (name === "cup") {
      vars.set("holding", 6);
      audio.play("take", { volume: 0.4, pitch: 1.4 });
    }
    if (name === "over") this.dark = 0;
  }
  onUpdate(dt) {
    const [hero, talk, line, older] = [world.find("Youssef")?.transform3D, world.find("Talk")?.dialogue, world.find("Title")?.text2D, world.find("Older Youssef")?.transform3D];
    if (!hero || !talk || !line || !older) return;
    this.since += dt;
    if (!this.told && this.since > 1) {
      this.told = true;
      talk.play(DIALOGUE, "out");
    }
    if (this.dark >= 0) {
      this.ends(dt, line);
      return;
    }
    const off = Number(vars.get("pumps_off"));
    if (this.rises >= 0) this.water(dt);
    if (this.rises >= 0 && !this.seen) {
      this.watch(talk.playing);
      if (this.seen || talk.playing) return;
    }
    if (hero.y < 1.2 && this.rises > 4) vars.set("near_water", 3);
    if (talk.playing || !(this.rises < 0 || this.seen) || Number(vars.get("busy")) > 0) return;
    let hint = "";
    if (off < 3) {
      hint = "three_switches";
      for (const p of PUMPS) {
        const [dx, dz, dy] = [hero.x - p.x, hero.z - p.z, hero.y - p.y];
        if (vars.get(p.off) === true || dx * dx + dz * dz > 4.4 || dy > 1 || dy < -1) continue;
        hint = "switch_off";
        if (!input.pressed("use")) break;
        vars.set(p.off, true);
        vars.set("pumps_off", off + 1);
        audio.play("knock", { pitch: 0.7 });
        audio.play("hiss", { volume: 0.5 });
        talk.play(DIALOGUE, SAYS[off] ?? "one");
        return;
      }
    } else if (this.last < 0) {
      this.last = 0;
      talk.play(DIALOGUE, "off");
      return;
    } else if (this.rises >= 0) {
      if (this.said && Number(vars.get("letters")) <= 1) {
        vars.set("letters", 5);
        talk.play(DIALOGUE, "touched");
        return;
      }
      hint = this.said ? "to_older" : "";
      const [dx, dz] = [hero.x - older.x, hero.z - older.z];
      if (this.said && dx * dx + dz * dz < 5 && hero.y < 1) {
        hint = "give_clay";
        [vars.set("aim_x", older.x), vars.set("aim_z", older.z), vars.set("aim", 3)];
        if (input.pressed("use")) {
          talk.play(DIALOGUE, "together");
          return;
        }
      }
    }
    if (hint && Number(vars.get("prompted")) <= 1) {
      vars.set("prompt", texts.get(hint));
      vars.set("prompted", 2);
    }
  }
  /** While it rises one looks down at the whole court, from the edge of the terrace opposite. */
  watch(talks) {
    const [eye, camera, talk] = [world.find("Eye")?.transform3D, world.find("Camera")?.camera3D, world.find("Talk")?.dialogue];
    if (!eye || !camera || !talk) return;
    vars.set("busy", 3);
    const t = math.clamp(this.rises / 17, 0, 1);
    [eye.x, eye.y, eye.z] = [0.2, 0, 5.6];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [-6.2 + 4.4 * t, 3.4 - 1.3 * t, 10.2 - 1.6 * t];
    if (!this.said && this.rises > 13) {
      this.said = true;
      talk.play(DIALOGUE, "here");
    } else if (this.said && !talks && this.rises > 14) {
      this.seen = true;
      vars.set("busy", 0);
    }
  }
  /** First the basin fills, then it runs over, then the whole court stands in water. */
  water(dt) {
    const was = this.rises;
    this.rises += dt;
    const t = math.clamp(this.rises / 15, 0, 1);
    vars.set("flood", t);
    const [basin, court] = [world.find("Water in the basin")?.transform3D, world.find("Water in the court")?.transform3D];
    if (basin) basin.y = math.lerp(-0.8, 0.36, math.clamp(t * 2.2, 0, 1));
    if (court) court.y = math.lerp(-0.12, 0.2, math.clamp(t * 1.9 - 0.75, 0, 1));
    if (was < 0.6 && this.rises >= 0.6) world.shake(0.05, 2);
    if (was < 6 && this.rises >= 6) audio.play("spring", { pitch: 0.8 });
  }
  ends(dt, line) {
    this.dark += dt;
    world.look.fade = math.clamp((this.dark - 2.5) / 3, 0, 1) * 0.6;
    if (this.dark < 5.2) return;
    const say = texts.get("chapter_over");
    if (line.text !== say) line.text = say;
    vars.set("busy", 1);
    vars.set("prompt", texts.get("begin_again"));
    vars.set("prompted", 2);
    if (vars.get("chapter_6") !== true) vars.set("chapter_6", true);
    else if (input.pressed("use")) {
      saves.forget();
      world.newGame();
    }
  }
};
export {
  Flood as default
};
