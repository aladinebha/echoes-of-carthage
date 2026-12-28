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

// project:scripts/hall-names.ts
var DIALOGUE = "ch5-s3-hall";
var THINGS = [
  { id: "shoe", name: "Shoe", x: -1.1, z: -8.35, hint: "take_shoe" },
  { id: "earring", name: "Earring", x: -0.35, z: -8.35, hint: "take_earring" },
  { id: "needle", name: "Needle", x: 0.95, z: -8.35, hint: "take_needle" }
];
var DRAWERS = [
  { of: "shoe", x: -4.4, z: -2.2, sign: "drawer_vault", side: -1 },
  { of: "earring", x: 4.4, z: -8.77, sign: "drawer_souk", side: 1 },
  { of: "needle", x: -4.4, z: -17.2, sign: "drawer_port", side: -1 }
];
var Names = class extends Behavior {
  /** Which thing she carries, or -1. */
  has = -1;
  put = [false, false, false];
  since = 0;
  told = false;
  onUpdate(dt) {
    const [hero, talk] = [world.find("Rania")?.transform3D, world.find("Talk")?.dialogue];
    if (!hero || !talk) return;
    this.since += dt;
    if (!this.told && this.since > 1.6) {
      this.told = true;
      talk.play(DIALOGUE, "down");
    }
    this.show(hero);
    for (const [i, d] of DRAWERS.entries()) {
      const light = world.find(`Light of drawer ${i + 1}`)?.light;
      if (light) light.intensity = math.clamp(light.intensity + (this.put[i] ? dt : -dt), 0, 1.3);
    }
    if (talk.playing || Number(vars.get("busy")) > 0) return;
    const met = vars.get("met_keeper") === true;
    vars.set("keeper_waits", met && vars.get("sorted") !== true);
    let hint = met ? vars.get("sorted") === true ? "" : this.has >= 0 ? "find_drawer" : "take_thing" : "";
    if (vars.get("keeper_opens") === true) hint = "behind_reeds";
    else if (vars.get("sorted") === true) hint = "to_keeper";
    if (met && vars.get("sorted") !== true) {
      if (this.has < 0) {
        for (const [i, t] of THINGS.entries()) {
          if (this.put[i] || (hero.x - t.x) * (hero.x - t.x) * 2.4 + (hero.z - t.z - 0.9) * (hero.z - t.z - 0.9) > 0.7) continue;
          hint = t.hint;
          if (input.pressed("use")) {
            this.has = i;
            audio.play("take", { volume: 0.5 });
            return;
          }
          break;
        }
      } else {
        for (const [i, d] of DRAWERS.entries()) {
          if (this.put[i] || (hero.x - d.x) * (hero.x - d.x) + (hero.z - d.z) * (hero.z - d.z) > 2.4) continue;
          hint = d.sign;
          if (!input.pressed("use")) continue;
          if (THINGS[this.has]?.id !== d.of) {
            audio.play("knock", { pitch: 0.7 });
            talk.play(DIALOGUE, "wrong");
            return;
          }
          this.put[i] = true;
          this.has = -1;
          audio.play("pencil");
          talk.play(DIALOGUE, d.of);
          if (this.put.every((p) => p)) vars.set("sorted", true);
          return;
        }
      }
    }
    if (hint && Number(vars.get("prompted")) <= 1) {
      vars.set("prompt", texts.get(hint));
      vars.set("prompted", 2);
    }
  }
  /** Each thing lies on the table, in her hand or in its drawer. */
  show(hero) {
    const yaw = world.find("Rania")?.controller3D?.yaw ?? 0;
    for (const [i, t] of THINGS.entries()) {
      const thing = world.find(t.name)?.transform3D;
      if (!thing) continue;
      const d = DRAWERS[i];
      if (this.put[i] && d) [thing.x, thing.y, thing.z] = [d.x + d.side * 0.36, 0.96, d.z];
      else if (this.has === i) [thing.x, thing.y, thing.z] = [hero.x - math.sin(yaw) * 0.34, hero.y + 1.02 + 0.01 * math.sin(this.since * 3), hero.z - math.cos(yaw) * 0.34];
      else [thing.x, thing.y, thing.z] = [t.x, 0.955, t.z];
    }
    const way = world.find("Reed door")?.transform3D;
    if (way && vars.get("keeper_opens") === true) way.y = math.clamp(way.y - 0.02, -4.2, 0);
  }
};
export {
  Names as default
};
