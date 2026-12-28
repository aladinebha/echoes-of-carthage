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

// project:scripts/church.ts
var BASIN = { x: 0, z: -5.5 };
var DOOR = { x: -7.3, z: -32 };
var BENCH = { from: -7.3, to: -4.35 };
var Church = class extends Behavior {
  since = 0;
  near = 0;
  /** Seconds since she has begun, or -1. */
  pull = -1;
  open = 0;
  hint = 0;
  /** Where he is for the camera, a little late. */
  at = [0, 0, 0];
  /** Over which shoulder one looks into the basin. */
  side = 1;
  onStart() {
    saves.save(world.entered || void 0);
    audio.ambience("air-church", { volume: 0.1 });
    audio.music("under", { fade: 4, volume: 0.35 });
    audio.echo(3.2, 0.42);
    vars.set("busy", 0);
    if (vars.get("bench")) this.bench(1);
    if (vars.get("down")) this.door(1);
  }
  bench(part) {
    const at = world.find("Bench at the door")?.transform3D;
    if (at) at.x = math.lerp(BENCH.from, BENCH.to, part);
  }
  door(part) {
    this.open = part;
    const [leaf, stop] = [world.find("Hinge")?.transform3D, world.find("Closed door")?.transform3D];
    if (leaf) leaf.yaw = part * 1.75;
    if (stop) stop.y = part > 0.5 ? -40 : 1.4;
  }
  onDialogueEvent(name) {
    if (name !== "pull" || vars.get("bench")) return;
    this.pull = 0;
    vars.set("busy", 1);
  }
  onUpdate(dt) {
    const [me, hero, camera] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Camera")?.camera3D];
    const [rania, a] = [world.find("Rania in the water")?.transform3D, world.find("Rania in the water")?.animation];
    if (!me || !hero || !camera) return;
    this.since += dt;
    this.hint = math.clamp(this.hint - dt, 0, 9);
    const away = math.sqrt((hero.x - BASIN.x) * (hero.x - BASIN.x) + (hero.z - BASIN.z) * (hero.z - BASIN.z));
    const atBasin = away < 1.75;
    const atDoor = math.sqrt((hero.x - DOOR.x) * (hero.x - DOOR.x) + (hero.z - DOOR.z) * (hero.z - DOOR.z)) < 2.9;
    const use = input.pressed("use");
    const talk = world.find("Talk")?.dialogue;
    if (atBasin && use && this.pull < 0 && talk && !talk.playing) {
      audio.play("drop", { at: world.find("Basin water") ?? this.entity });
      talk.play("ch1-s5-church", "basin");
    }
    if (this.pull >= 0) {
      const before = this.pull;
      this.pull += dt;
      const part = math.clamp((this.pull - 2.2) / 2.8, 0, 1);
      this.bench(part * part * (3 - 2 * part));
      for (const at of [2.2, 3.1, 4]) if (before < at && this.pull >= at) audio.play("scrape", { at: world.find("Bench at the door") ?? this.entity, far: 60 });
      if (this.pull > 6) {
        this.pull = -1;
        vars.set("bench", true);
        vars.set("busy", 0);
        talk?.play("ch1-s5-church", "church-woman");
      }
    }
    if (atDoor && use && !vars.get("down")) {
      if (vars.get("bench")) {
        vars.set("down", true);
        audio.play("creak", { at: world.find("Hinge") ?? this.entity });
      } else {
        this.hint = 5;
        audio.play("knock", { at: world.find("Hinge") ?? this.entity });
      }
    }
    if (vars.get("down") && this.open < 1) this.door(math.clamp(this.open + dt * 0.7, 0, 1));
    if (hero.y < -0.9) world.loadScene("below", "From the church");
    if (rania && a) {
      const gone = this.pull < 0 ? 0 : math.clamp(this.pull * 1.2, 0, 1) * math.clamp((6 - this.pull) * 1.2, 0, 1);
      rania.x = math.lerp(-0.12 * this.side, 2.6, gone);
      rania.z = BASIN.z - 0.86 - gone * 0.8;
      a.blend = 0.4;
      a.play(gone > 0.05 && gone < 0.95 ? "walk" : atBasin ? "talk" : "look");
    }
    this.near += math.clamp((atBasin && hero.z > BASIN.z ? 1 : 0) - this.near, -dt * 1.1, dt * 0.9);
    const n = this.near * this.near * (3 - 2 * this.near);
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 6, 0, 1);
    this.at = [hero.x, hero.y, hero.z].map((v, i) => math.lerp(this.at[i] ?? v, v, k));
    const [x = 0, y = 0, z = 0] = this.at;
    const back = math.clamp(4.55 - z, 0.9, 3.9);
    if (this.near < 0.05) this.side = x > 0.15 ? -1 : 1;
    const eye = [math.lerp(x + 0.4, x + 0.75 * this.side, n), math.lerp(y + 1.45 + (3.9 - back) * 0.35, 2.4, n), math.lerp(z + back, BASIN.z + 1.75, n)];
    [me.x, me.y, me.z] = [math.lerp(x, BASIN.x, n), math.lerp(y, -0.55, n), math.lerp(z, BASIN.z + 0.95, n)];
    camera.fovY = math.lerp(1.012, 0.74, n);
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [eye[0] - me.x, eye[1] - me.y, eye[2] - me.z];
    const line = world.find("Words")?.text2D;
    if (!line) return;
    let say = " ";
    if (talk?.playing) say = " ";
    else if (this.hint > 0) say = texts.get("church_heavy");
    else if (this.pull >= 0) say = " ";
    else if (atBasin && !vars.get("bench")) say = texts.get("church_ask");
    else if (atDoor && !vars.get("down")) say = vars.get("bench") ? texts.get("church_open") : texts.get("church_push");
    else if (vars.get("bench") && !vars.get("down")) say = texts.get("church_moved");
    else if (this.since < 7) say = texts.get("church_walk");
    if (line.text !== say) line.text = say;
  }
};
export {
  Church as default
};
