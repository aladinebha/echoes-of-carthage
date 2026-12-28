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

// project:scripts/lake-count.ts
var DIALOGUE = "ch5-s1-lake";
var PLACES = [
  { id: "flamingos", x: 3.6, z: -8, far: 26, near: 7.3 },
  { id: "buffalo", x: -3.6, z: -18, far: -24, near: -7.4 },
  { id: "geese", x: 3.6, z: -28, far: 24, near: 7.4 }
];
var Count = class extends Behavior {
  /** Seconds that she has stood still. */
  still = 0;
  /** How near each group is: 0 far, 1 here. */
  at = [0, 0, 0];
  asked = false;
  /** Seconds since the animals of this place have arrived. */
  looks = 0;
  told = false;
  jetty = false;
  since = 0;
  onStart() {
    vars.set("player", "Rania");
  }
  onDialogueEnd() {
    this.asked = false;
    this.still = 0;
  }
  onUpdate(dt) {
    const [hero, body, talk] = [world.find("Rania")?.transform3D, world.find("Rania")?.controller3D, world.find("Talk")?.dialogue];
    if (!hero || !body || !talk) return;
    this.since += dt;
    if (!this.told && this.since > 1.2 && !talk.playing) {
      this.told = true;
      talk.play(DIALOGUE, "arrive");
    }
    const moves = body.velocityX * body.velocityX + body.velocityZ * body.velocityZ > 0.1;
    let here = -1;
    for (const [i, p] of PLACES.entries()) {
      const done = vars.get(`${p.id}_done`) === true;
      const [dx, dz] = [hero.x - p.x, hero.z - p.z];
      const inside = dx * dx + dz * dz < 2.6;
      if (inside && !done) here = i;
      const comes = done || inside && !moves && vars.get("met_warden") === true;
      const flies = inside && moves && !done && (this.at[i] ?? 0) > 0.12;
      if (flies && this.still > 0.4) audio.play("birds", { volume: 0.6 });
      this.at[i] = math.clamp((this.at[i] ?? 0) + (comes ? dt / 5 : flies ? -dt / 1.2 : -dt / 14), 0, 1);
      const t = (this.at[i] ?? 0) * (this.at[i] ?? 0) * (3 - 2 * (this.at[i] ?? 0));
      const flock = world.find(`Flock ${i + 1}`)?.transform3D;
      if (flock) flock.x = math.lerp(p.far, p.near, t);
      const goes = comes && !done || flies ? 1 : 0;
      vars.set(["flock_1", "flock_2", "flock_3"][i] ?? "flock_1", (this.at[i] ?? 0) > 0.98 || (this.at[i] ?? 0) < 0.02 ? 0 : flies ? -1 : goes);
    }
    const warden = world.find("Warden")?.transform3D;
    if (warden && warden.z > -20 && (vars.get("birds_done") === true || vars.get("buffalo_done") === true && hero.z < -20)) [warden.x, warden.z] = [2.1, -35];
    const look = here >= 0 && vars.get("met_warden") === true ? world.find(`Flock ${here + 1}`)?.transform3D : null;
    if (look && !moves) [vars.set("aim_x", math.clamp(look.x, hero.x - 8, hero.x + 8)), vars.set("aim_z", look.z), vars.set("aim", 7)];
    if (talk.playing) return;
    this.still = moves || here < 0 ? 0 : this.still + dt;
    const met = vars.get("met_warden") === true;
    const all = PLACES.every((p) => vars.get(`${p.id}_done`) === true);
    if (all && vars.get("birds_done") !== true) vars.set("birds_done", true);
    let hint = "";
    if (!met) hint = "";
    else if (here >= 0) {
      hint = moves ? "stand_still" : (this.at[here] ?? 0) < 1 ? "they_come" : "";
      this.looks = !moves && (this.at[here] ?? 0) >= 1 ? this.looks + dt : 0;
      if (this.looks > 1.6 && !this.asked) {
        this.asked = true;
        talk.play(DIALOGUE, PLACES[here]?.id ?? "again");
      }
    } else if (!all) hint = "three_places";
    else if (vars.get("took_photo") !== true) hint = "to_warden";
    else if (!this.jetty) {
      hint = "to_jetty";
      if (hero.z < -40.5) {
        this.jetty = true;
        talk.play(DIALOGUE, "jetty");
      }
    } else hint = "to_hut";
    vars.set("at_jetty", this.jetty);
    if (hint && Number(vars.get("prompted")) <= 1) {
      vars.set("prompt", texts.get(hint));
      vars.set("prompted", 2);
    }
  }
};
export {
  Count as default
};
