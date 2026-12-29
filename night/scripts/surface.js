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

// project:scripts/kit.ts
var PI = 3.141592653589793;
function wrap(angle) {
  return math.atan2(math.sin(angle), math.cos(angle));
}
function turned(from, to, most) {
  return from + math.clamp(wrap(to - from), -most, most);
}
function soft(speed, dt) {
  const x = speed * dt;
  return 1 - 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
}
function bearing(x, z) {
  return math.atan2(-x, -z);
}
function long(x, z) {
  return math.sqrt(x * x + z * z);
}
function smooth(t) {
  const x = math.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}
function* wait(seconds) {
  for (let left = seconds; left > 0; left -= 1 / 60) yield;
}
function* until(what) {
  while (!what()) yield;
}

// project:scripts/way.ts
var AGAIN = 0.4;
var Way = class {
  corners = [];
  next = 1;
  left = 0;
  toX = 0;
  toZ = 0;
  /** The scene has no surface to walk on: then everybody goes straight on. */
  none = false;
  constructor() {
    this.left = rng.range(0, AGAIN);
  }
  /** In which direction to go now, one metre long, and whether something stands in between. */
  toward(x, y, z, tx, ty, tz, dt) {
    this.left -= dt;
    if (!this.none && (this.left <= 0 || long(tx - this.toX, tz - this.toZ) > 2.5)) {
      [this.left, this.toX, this.toZ] = [AGAIN, tx, tz];
      try {
        this.corners = physics.path3D({ x, y, z }, { x: tx, y: ty, z: tz })?.points ?? [];
      } catch {
        this.none = true;
        this.corners = [];
      }
      this.next = 1;
    }
    let c = this.corners[this.next];
    while (c && this.next < this.corners.length - 1 && long(c.x - x, c.z - z) < 0.45) c = this.corners[++this.next];
    const bent = c !== void 0 && this.next < this.corners.length - 1;
    const [dx, dz] = bent && c ? [c.x - x, c.z - z] : [tx - x, tz - z];
    const far = Math.max(1e-3, math.sqrt(dx * dx + dz * dz));
    return [dx / far, dz / far, bent];
  }
};

// project:scripts/friend.ts
var Friend = class {
  constructor(entity) {
    this.entity = entity;
    this.body = entity.find("Body");
    const t = entity.transform3D;
    if (t) [this.x, this.y, this.z, this.yaw] = [t.x, t.y, t.z, t.yaw];
  }
  entity;
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  /** Whom or what she looks at when she stands. */
  look;
  /** What she does when she has nothing to do. */
  rest = "idle";
  to;
  leader;
  crumbs = [];
  speed = 0;
  way = new Way();
  acting = 0;
  hidden = false;
  body;
  put(x, y, z, yaw) {
    [this.x, this.y, this.z, this.yaw, this.to, this.speed] = [x, y, z, yaw, void 0, 0];
    this.crumbs.length = 0;
    this.entity.teleport(x, y, z);
    const t = this.entity.transform3D;
    if (t) t.yaw = yaw;
  }
  goes(x, z, run = false) {
    this.at = void 0;
    this.to = { x, z, run };
    this.leader = void 0;
  }
  follows(leader) {
    [this.leader, this.at] = [leader, void 0];
    this.crumbs.length = 0;
    this.to = void 0;
  }
  /** Walks at somebody's side, a little ahead, wherever they go. */
  walksWith(leader) {
    [this.at, this.leader, this.to] = [leader, void 0, void 0];
  }
  at;
  get there() {
    return this.to === void 0;
  }
  /** Something she does once, for so many seconds. */
  act(clip, seconds, blend = 0.25) {
    this.acting = seconds;
    this.play(clip, blend);
  }
  play(clip, blend, speed = 1) {
    const a = this.entity.animation;
    if (!a) return;
    a.speed = speed;
    if (a.clip === clip) return;
    a.blend = blend;
    a.play(clip);
  }
  /** Out of the way of the camera: to the side of the line from it to him, where there is room. */
  aside(from, to) {
    const [x, z] = [to.x - from.x, to.z - from.z];
    const far = Math.max(0.1, long(x, z));
    const [ux, uz] = [x / far, z / far];
    const on = (this.x - from.x) * ux + (this.z - from.z) * uz;
    const off = (this.x - from.x) * uz - (this.z - from.z) * ux;
    if (on < 0 || on > far + 0.4 || Math.abs(off) > 0.95) return [this.x, this.z, 0];
    for (const side of off >= 0 ? [1, -1] : [-1, 1]) {
      const [wx, wz] = [uz * side, -ux * side];
      const hit = physics.raycast3D({ x: this.x, y: this.y + 0.9, z: this.z }, { x: wx, y: 0, z: wz }, { maxDistance: 1.9, mask: 1 });
      const down = physics.raycast3D({ x: this.x + wx * 1.3, y: this.y + 0.9, z: this.z + wz * 1.3 }, { x: 0, y: -1, z: 0 }, { maxDistance: 1.3, mask: 1 });
      if (!hit && down) return [this.x + wx * 1.3, this.z + wz * 1.3, 1.9];
    }
    return [this.x, this.z, 0];
  }
  /** `eye`: the camera. Right before it she would be all that one sees, so she is not drawn there. */
  update(dt, eye) {
    if (eye) {
      const near = long(eye.place.x - this.x, eye.place.z - this.z) < (this.hidden ? 1.25 : 1.05) && eye.still === void 0;
      const m = this.body?.mesh;
      if (m && near !== this.hidden) [m.visible, this.hidden] = [!near, near];
    }
    this.acting -= dt;
    let [tx, tz, ty, want] = [this.x, this.z, this.y, 0];
    const l = this.leader;
    if (this.at) {
      const { x: x2, y, z: z2, yaw } = this.at;
      const [s, k] = [math.sin(yaw), math.cos(yaw)];
      const side = (this.x - x2) * k - (this.z - z2) * s >= 0 ? 1.15 : -1.15;
      [tx, tz, ty] = [x2 + k * side - s * 0.5, z2 - s * side - k * 0.5, y];
      const left = long(tx - this.x, tz - this.z);
      want = left > 0.35 ? Math.min(7.6, left * 3.2) : 0;
    } else if (l) {
      const last = this.crumbs[this.crumbs.length - 1];
      const far2 = !last || long(l.x - last.x, l.z - last.z) > 0.35 || Math.abs(l.y - last.y) > 0.3;
      if (far2 && l.ground !== false) this.crumbs.push({ x: l.x, y: l.y, z: l.z });
      while (this.crumbs.length > 1 && this.crumbs[0] && long(this.crumbs[0].x - this.x, this.crumbs[0].z - this.z) < 0.4) this.crumbs.shift();
      const [next, left] = [this.crumbs[0], long(l.x - this.x, l.z - this.z)];
      if (next && left > 2.1) [tx, tz, ty, want] = [next.x, next.z, next.y, left > 4.5 ? 5.2 : 1.6 + (left - 2.1) * 1.2];
      else if (eye && left < 4) [tx, tz, want] = this.aside(eye.place, l);
    } else if (this.to) {
      [tx, tz, want] = [this.to.x, this.to.z, this.to.run ? 4.6 : 1.5];
      const left = long(tx - this.x, tz - this.z);
      if (left < 0.15) [this.to, want] = [void 0, 0];
      else if (left > 1) {
        const [wx, wz, bent] = this.way.toward(this.x, this.y, this.z, tx, this.y, tz, dt);
        if (bent) [tx, tz] = [this.x + wx, this.z + wz];
      }
    }
    this.speed += (want - this.speed) * soft(8, dt);
    const [x, z] = [tx - this.x, tz - this.z];
    const far = long(x, z);
    if (want > 0 && far > 0.02) {
      const step = Math.min(far, this.speed * dt);
      this.x += x / far * step;
      this.z += z / far * step;
      this.yaw = turned(this.yaw, bearing(x, z), dt * 9);
    } else if (this.look) this.yaw = turned(this.yaw, bearing(this.look.x - this.x, this.look.z - this.z), dt * 4);
    if (ty < this.y + 0.5) {
      const under = physics.raycast3D({ x: this.x, y: this.y + 0.6, z: this.z }, { x: 0, y: -1, z: 0 }, { maxDistance: 6, mask: 1 });
      if (under && under.distance > 0.02) ty = this.y + 0.6 - under.distance;
    }
    this.y += math.clamp(ty - this.y, -5 * dt, 4 * dt);
    const t = this.entity.transform3D;
    if (t) [t.x, t.y, t.z, t.yaw] = [this.x, this.y, this.z, this.yaw];
    if (this.speed > 3) this.play("run", 0.2, this.speed / 4.2);
    else if (this.speed > 0.3) this.play("walk", 0.2, math.clamp(this.speed / 1.35, 0.7, 1.8));
    else if (this.acting <= 0) this.play(this.rest, 0.35);
  }
};

// project:scripts/pad.ts
var BUTTONS = ["light", "heavy", "jump", "dodge", "lock", "next", "use", "guard", "echo"];
var CALLED = {
  light: "strike",
  heavy: "heavyBlow",
  lock: "lockOn",
  next: "nextEnemy",
  use: "interact",
  echo: "echoStep"
};
var pressed = (b) => input.pressed(CALLED[b] ?? b);
var held = (b) => input.down(CALLED[b] ?? b);
var LONG_AGO = 999;
var Pad = class {
  moveX = 0;
  moveY = 0;
  /** How far to turn the view in this step, in degrees. */
  lookX = 0;
  lookY = 0;
  pilot;
  age = /* @__PURE__ */ new Map();
  holds = /* @__PURE__ */ new Set();
  free = /* @__PURE__ */ new Set();
  read() {
    const by = this.pilot;
    const [move, look] = [input.axis("move"), input.axis("look")];
    [this.moveX, this.moveY] = by ? [by.moveX, by.moveY] : [move.x, move.y];
    [this.lookX, this.lookY] = by ? [by.lookX, by.lookY] : [look.x * 12, look.y * 12];
    this.free.clear();
    for (const b of BUTTONS) {
      const was = this.holds.has(b);
      const is = by ? by.holds.has(b) : held(b);
      const fresh = by ? is && !was : pressed(b);
      this.age.set(b, fresh ? 0 : (this.age.get(b) ?? LONG_AGO) + 1);
      if (is) this.holds.add(b);
      else this.holds.delete(b);
      if (was && !is) this.free.add(b);
    }
  }
  /** Whether it was pressed just now or a moment ago. The press is used up by asking. */
  want(button, steps = 12) {
    if ((this.age.get(button) ?? LONG_AGO) > steps) return false;
    this.age.set(button, LONG_AGO);
    return true;
  }
  /** The same without using it up. */
  soon(button, steps = 12) {
    return (this.age.get(button) ?? LONG_AGO) <= steps;
  }
  down(button) {
    return this.holds.has(button);
  }
  let(button) {
    return this.free.has(button);
  }
  /** Forgets everything that was pressed: after a scene, for example. */
  forget() {
    this.age.clear();
  }
};

// project:scripts/style.ts
var RANKS = ["", "Drop", "Ripple", "Stream", "Torrent", "Flood", "Tempest"];
var FROM = [0, 40, 120, 220, 340, 480, 640, 760];
var Style = class {
  points = 0;
  best = 0;
  /** For the end of the chapter: all that was won. */
  sum = 0;
  /** What was done last, newest first. */
  said = [];
  quiet = 0;
  recent = [];
  get rank() {
    let r = 0;
    while (r < RANKS.length - 1 && this.points >= (FROM[r + 1] ?? 0)) r += 1;
    return r;
  }
  /** How full the bar of this mark is. */
  get full() {
    const r = this.rank;
    const [a, b] = [FROM[r] ?? 0, FROM[r + 1] ?? 1];
    return math.clamp((this.points - a) / (b - a), 0, 1);
  }
  add(name, worth) {
    const again = this.recent.indexOf(name);
    const much = again < 0 ? 1.4 : again < 2 ? 0.3 : again < 4 ? 0.7 : 1;
    this.recent.unshift(name);
    if (this.recent.length > 7) this.recent.pop();
    this.points = Math.min(760, this.points + worth * much);
    this.sum += worth * much;
    this.quiet = 0;
    this.best = Math.max(this.best, this.rank);
    if (this.said[0] !== name) {
      this.said.unshift(name);
      if (this.said.length > 3) this.said.pop();
    }
  }
  struck() {
    this.points = Math.max(0, FROM[Math.max(0, this.rank - 2)] ?? 0);
    this.said.length = 0;
  }
  update(dt) {
    this.quiet += dt;
    if (this.quiet > 1.6) this.points = Math.max(0, this.points - dt * (16 + this.rank * 9));
    if (this.quiet > 3.5) this.said.length = 0;
  }
};

// project:scripts/page.ts
var INK = 15921128;
var QUIET = 12109008;
var GOLD = 15784104;
var PARTS = [
  { name: "The evening walk", scene: "avenue", check: "begin" },
  { name: "The metro stop", scene: "avenue", check: "stop" },
  { name: "The steps of the theatre", scene: "avenue", check: "steps" },
  { name: "The cathedral, and Avenue de France", scene: "gate", check: "" },
  { name: "The gate of the sea", scene: "gate", check: "gate" },
  { name: "The road beneath", scene: "beneath", check: "" },
  { name: "The forgotten chamber", scene: "chamber", check: "" },
  { name: "Echo Step", scene: "chamber", check: "echo" },
  { name: "The Herald, first part: awakening", scene: "chamber", check: "herald" },
  { name: "The Herald, second part: displacement", scene: "chamber", check: "second" },
  { name: "The Herald, third part: the pulse", scene: "chamber", check: "third" },
  { name: "The reflection", scene: "surface", check: "" }
];
var Page = class {
  much = 0;
  held = 0;
  mouse = 0;
  text(name, text, color, much) {
    const t = world.find(name)?.text2D;
    if (!t) return;
    t.visible = much > 0.01 && text !== "";
    if (!t.visible) return;
    if (t.text !== text) t.text = text;
    t.tint = (color << 8 | Math.round(math.clamp(much, 0, 1) * 255)) >>> 0;
    t.shadow = (84282368 | Math.round(math.clamp(much, 0, 1) * 220)) >>> 0;
  }
  /** Black behind the words. */
  night(much) {
    const s = world.find("Night")?.sprite;
    if (!s) return;
    s.visible = much > 0.01;
    s.tint = (67505152 | Math.round(math.clamp(much, 0, 1) * 255)) >>> 0;
  }
  /** The name of the chapter, big, and a line below it. */
  heading(title, below, much) {
    this.text("Title", title, INK, much);
    this.text("Title below", below, GOLD, much);
  }
  /** Lines to read, one below the other. */
  body(lines, much) {
    this.text("Note text", lines.join("\n"), INK, much);
  }
  /** All of it in one word. */
  mark(text, much) {
    this.text("Mark", text, GOLD, much);
  }
  /** What was reached: names on the left, values on the right. */
  rows(rows, much) {
    this.text("Rows", rows.map((r) => r[0]).join("\n"), QUIET, much);
    this.text("Values", rows.map((r) => r[1]).join("\n"), INK, much);
  }
  list(entries, at, y, much) {
    for (let i = 0; i < 10; i += 1) {
      const t2 = world.find(`Choice ${i + 1}`)?.transform2D;
      if (t2) t2.y = y + i * 27;
      this.text(`Choice ${i + 1}`, entries[i] ?? "", i === at ? INK : QUIET, i === at ? much : much * 0.85);
    }
    const [s, t] = [world.find("Chosen")?.sprite, world.find("Chosen")?.transform2D];
    if (!s || !t) return;
    s.visible = much > 0.01 && entries.length > 0;
    s.tint = (1605953536 | Math.round(much * 70)) >>> 0;
    t.y = y + at * 27;
  }
  /** One of several things: up and down, and then a button. -1 when somebody goes back. */
  *choose(entries, y, first = 0, back = false) {
    let at = first;
    for (; ; ) {
      yield;
      this.much = Math.min(1, this.much + 0.06);
      const move = input.axis("move");
      const way = Math.abs(move.y) > 0.5 ? -Math.sign(move.y) : 0;
      this.mouse = way ? 0 : this.mouse - input.axis("look").y;
      const pushed = Math.abs(this.mouse) > 2.2 ? Math.sign(this.mouse) : 0;
      if (pushed) this.mouse = 0;
      const step = pushed || (way && (this.held === 0 || this.held > 24 && this.held % 7 === 0) ? way : 0);
      this.held = way ? this.held + 1 : 0;
      if (step) {
        at = (at + step + entries.length) % entries.length;
        audio.play("lock", { volume: 0.25, pitch: 1.2 });
      }
      this.list(entries, at, y, smooth(this.much));
      if (pressed("use") || pressed("light") || pressed("jump")) break;
      if (back && (pressed("dodge") || pressed("heavy"))) {
        at = -1;
        break;
      }
    }
    audio.play("take", { volume: 0.4, pitch: at < 0 ? 0.8 : 1.1 });
    this.much = 0;
    this.list([], 0, y, 0);
    return at;
  }
  /** The parts of the chapter, one below the other. Goes there, or comes back when nobody wants to. */
  *parts(y) {
    const names = PARTS.map((p2) => p2.name);
    const was = world.find("Night")?.sprite?.visible ?? false;
    if (!was) this.night(0.62);
    const at = yield* this.choose([...names, "Back"], y, 0, true);
    if (!was) this.night(0);
    const p = PARTS[at];
    if (!p) return;
    this.fresh();
    vars.set("check", p.check);
    world.loadScene(p.scene);
    yield* wait(9);
  }
  /** In which language they speak; the words below the picture stay English. */
  static speech() {
    const so = String(vars.get("tunisian") ?? "");
    if (vars.get("speech") === "en") return "Voices:  English   (change)";
    return so ? `Voices:  Tunisian,  ${so} lines so far   (change)` : "Voices:  Tunisian   (change)";
  }
  static speaks() {
    vars.set("speech", vars.get("speech") === "en" ? "tn" : "en");
  }
  /** Nothing has been reached yet. */
  fresh() {
    for (const name of ["time", "best", "style", "struck", "found", "tries", "falls"]) vars.set(name, 0);
    vars.set("health", 100);
    vars.set("sluices", 0);
    vars.set("check", "");
  }
  /** What stands on the page at the end. */
  static results() {
    const n = (name) => Number(vars.get(name) ?? 0);
    const seconds = Math.round(n("time"));
    const [m, s] = [Math.floor(seconds / 60), seconds % 60];
    const best = math.clamp(n("best"), 0, RANKS.length - 1);
    const all = best - Math.min(2, n("struck") / 40) - Math.min(2, n("falls") * 0.5) + (n("found") >= FINDS ? 0.5 : 0);
    const mark = RANKS[Math.round(math.clamp(all, 1, RANKS.length - 1))] ?? "";
    return {
      rows: [
        ["Time", `${m}:${String(s).padStart(2, "0")}`],
        ["Best mark", RANKS[best] || "None"],
        ["Struck", `${n("struck")} times`],
        ["Fallen", `${n("falls")} times`],
        ["Found", `${n("found")} of ${FINDS}`]
      ],
      mark
    };
  }
  /** The chapter is over: nobody goes on with it from the last place to save. */
  static over() {
    if (saves.exists) saves.forget();
  }
};
var FINDS = 6;

// project:scripts/air.ts
var RAIN = { falls: "fx-rain", hangs: "", rises: "fx-rain-rises", none: "" };
var TILE = 8;
var Air = class {
  all = /* @__PURE__ */ new Map();
  still = /* @__PURE__ */ new Map();
  rains = "none";
  others = [];
  sound;
  /** Seconds between two drops from the ceiling, about. 0: it is dry. */
  drips = 0;
  nextDrip = 1;
  lands = [];
  x = 0;
  y = 0;
  z = 0;
  /** Everything but the rain, by the names of the effects. */
  has(...names) {
    this.others = names;
  }
  get rain() {
    return this.rains;
  }
  set rain(how) {
    if (how === this.rains) return;
    const was = this.rains;
    this.rains = how;
    this.drops(RAIN[was]);
    this.stands();
    this.sound?.stop(how === "hangs" ? 0.04 : 0.6);
    this.sound = void 0;
    if (how === "falls") this.sound = audio.play("rain", { loop: true, volume: 0.42, fade: was === "none" ? 2 : 0.9 });
    if (was === "hangs" && how === "falls") {
      world.effect("fx-rain-falls", this);
      audio.play("rain-falls", { volume: 0.9 });
    }
  }
  drops(name) {
    this.all.get(name)?.stop();
    this.all.delete(name);
  }
  /** Water finds its way through every ceiling. One hears where it lands. */
  drop(dt) {
    this.nextDrip -= dt;
    if (this.nextDrip <= 0) {
      this.nextDrip = this.drips * rng.range(0.5, 1.5);
      const [far, way] = [rng.range(1.2, 6.5), rng.range(-math.PI, math.PI)];
      const at = { x: this.x + math.sin(way) * far, y: this.y, z: this.z + math.cos(way) * far };
      world.effect("fx-drip", at);
      this.lands.push({ at, soon: 0.6 });
    }
    for (const d of [...this.lands]) {
      d.soon -= dt;
      if (d.soon > 0) continue;
      this.lands.splice(this.lands.indexOf(d), 1);
      audio.play("drip", { at: d.at, volume: rng.range(0.25, 0.6), pitch: rng.range(0.85, 1.25), near: 2, far: 14 });
    }
  }
  /** (x, y, z) is the ground at which the camera looks. */
  update(dt, x, y, z) {
    const cut = long(x - this.x, z - this.z) > 5;
    [this.x, this.y, this.z] = [x, y, z];
    const wanted = [RAIN[this.rains], ...this.others].filter((n) => n !== "");
    for (const [name, e] of this.all) {
      if (!e.exists) {
        this.all.delete(name);
        continue;
      }
      if (wanted.includes(name) && !cut) e.move(this);
      else if (cut) this.drops(name);
      else {
        e.end();
        this.all.delete(name);
      }
    }
    for (const name of wanted) if (!this.all.has(name)) this.all.set(name, world.effect(name, this));
    this.stands();
    if (this.drips > 0) this.drop(dt);
  }
  /** The drops that stand still, around the place at which the camera looks. */
  stands() {
    const on = this.rains === "hangs";
    const [i, j] = [Math.floor(this.x / TILE), Math.floor(this.z / TILE)];
    const near = /* @__PURE__ */ new Set();
    for (let a = i - 1; on && a <= i + 1; a += 1) {
      for (let b = j - 1; b <= j + 1; b += 1) {
        const k = `${a} ${b}`;
        near.add(k);
        if (!this.still.get(k)?.exists) this.still.set(k, world.effect("fx-rain-hangs", { x: (a + 0.5) * TILE, y: this.y, z: (b + 0.5) * TILE }));
      }
    }
    for (const [k, e] of this.still) {
      if (near.has(k)) continue;
      e.stop();
      this.still.delete(k);
    }
  }
};

// project:scripts/roots.ts
var WAY = {
  youssef: {
    l1: [
      0,
      0,
      -4e-3,
      -1e-3,
      -9e-3,
      -3e-3,
      -0.014,
      -7e-3,
      -0.018,
      -0.012,
      -0.02,
      -0.018,
      -0.019,
      -0.024,
      -0.014,
      -0.031,
      -8e-3,
      -0.038,
      1e-3,
      -0.045,
      0.01,
      -0.052,
      0.019,
      -0.059,
      0.027,
      -0.067,
      0.035,
      -0.074,
      0.041,
      -0.08,
      0.048,
      -0.083,
      0.053,
      -0.082,
      0.058,
      -0.076,
      0.06,
      -0.061,
      0.059,
      -0.036,
      0.055,
      -2e-3,
      0.049,
      0.04,
      0.045,
      0.089,
      0.043,
      0.139,
      0.043,
      0.179,
      0.045,
      0.21
    ],
    l2: [
      0,
      0,
      3e-3,
      0.027,
      6e-3,
      0.061,
      0.01,
      0.102,
      0.012,
      0.139,
      0.013,
      0.173,
      0.012,
      0.204,
      0.011,
      0.234,
      8e-3,
      0.261,
      3e-3,
      0.288,
      -4e-3,
      0.316,
      -0.012,
      0.346,
      -0.022,
      0.378,
      -0.033,
      0.41,
      -0.043,
      0.441,
      -0.053,
      0.469,
      -0.061,
      0.494,
      -0.068,
      0.515,
      -0.072,
      0.535,
      -0.074,
      0.554,
      -0.073,
      0.575,
      -0.069,
      0.599,
      -0.063,
      0.626,
      -0.053,
      0.659,
      -0.044,
      0.687,
      -0.036,
      0.709
    ],
    l3: [
      0,
      0,
      9e-3,
      0.026,
      0.019,
      0.061,
      0.032,
      0.104,
      0.044,
      0.15,
      0.057,
      0.197,
      0.07,
      0.247,
      0.084,
      0.3,
      0.099,
      0.356,
      0.116,
      0.412,
      0.134,
      0.467,
      0.153,
      0.517,
      0.171,
      0.562,
      0.188,
      0.6,
      0.203,
      0.63,
      0.216,
      0.654,
      0.226,
      0.673,
      0.235,
      0.686,
      0.242,
      0.696,
      0.248,
      0.703,
      0.253,
      0.707,
      0.258,
      0.711,
      0.263,
      0.713,
      0.268,
      0.715,
      0.273,
      0.717,
      0.277,
      0.719,
      0.281,
      0.721,
      0.283,
      0.722,
      0.283,
      0.723,
      0.281,
      0.723,
      0.278,
      0.722,
      0.274,
      0.719,
      0.27,
      0.716,
      0.266,
      0.712,
      0.261,
      0.707,
      0.256,
      0.701,
      0.251,
      0.695,
      0.246,
      0.689,
      0.24,
      0.683,
      0.235,
      0.677,
      0.23,
      0.672,
      0.226,
      0.668,
      0.223,
      0.666
    ],
    launch: [
      0,
      0,
      1e-3,
      0.014,
      4e-3,
      0.033,
      7e-3,
      0.056,
      0.011,
      0.08,
      0.014,
      0.107,
      0.016,
      0.136,
      0.016,
      0.17,
      0.015,
      0.208,
      0.013,
      0.247,
      0.011,
      0.288,
      9e-3,
      0.329,
      7e-3,
      0.369,
      7e-3,
      0.41,
      7e-3,
      0.45,
      6e-3,
      0.491,
      4e-3,
      0.532,
      1e-3,
      0.571,
      -2e-3,
      0.607,
      -6e-3,
      0.639,
      -8e-3,
      0.665,
      -8e-3,
      0.686,
      -7e-3,
      0.703,
      -5e-3,
      0.718,
      -2e-3,
      0.731,
      2e-3,
      0.745,
      7e-3,
      0.759,
      0.012,
      0.773,
      0.019,
      0.788,
      0.027,
      0.804,
      0.036,
      0.82,
      0.046,
      0.837,
      0.057,
      0.853,
      0.066,
      0.867,
      0.072,
      0.876
    ],
    sweep: [
      0,
      0,
      -5e-3,
      2e-3,
      -0.012,
      5e-3,
      -0.019,
      9e-3,
      -0.024,
      0.014,
      -0.029,
      0.019,
      -0.033,
      0.026,
      -0.037,
      0.033,
      -0.041,
      0.04,
      -0.043,
      0.047,
      -0.046,
      0.053,
      -0.048,
      0.057,
      -0.051,
      0.062,
      -0.054,
      0.065,
      -0.058,
      0.069,
      -0.062,
      0.073,
      -0.066,
      0.078,
      -0.069,
      0.084,
      -0.072,
      0.089,
      -0.072,
      0.093,
      -0.069,
      0.094,
      -0.062,
      0.094,
      -0.051,
      0.091,
      -0.036,
      0.087,
      -0.019,
      0.082,
      -1e-3,
      0.079,
      0.017,
      0.077,
      0.033,
      0.079,
      0.046,
      0.083,
      0.056,
      0.09,
      0.062,
      0.099,
      0.066,
      0.108,
      0.068,
      0.116,
      0.069,
      0.122,
      0.07,
      0.126,
      0.07,
      0.127,
      0.07,
      0.125,
      0.069,
      0.122,
      0.069,
      0.116,
      0.068,
      0.109,
      0.068,
      0.101,
      0.067,
      0.091,
      0.067,
      0.082,
      0.067,
      0.074,
      0.068,
      0.068
    ],
    chop: [
      0,
      0,
      5e-3,
      6e-3,
      0.012,
      0.013,
      0.02,
      0.023,
      0.026,
      0.033,
      0.032,
      0.043,
      0.037,
      0.052,
      0.042,
      0.061,
      0.046,
      0.07,
      0.051,
      0.079,
      0.055,
      0.089,
      0.057,
      0.099,
      0.059,
      0.11,
      0.059,
      0.123,
      0.056,
      0.136,
      0.051,
      0.153,
      0.039,
      0.175,
      0.02,
      0.202,
      -5e-3,
      0.234,
      -0.036,
      0.27,
      -0.071,
      0.303,
      -0.106,
      0.331,
      -0.137,
      0.35,
      -0.164,
      0.36,
      -0.183,
      0.359,
      -0.196,
      0.353,
      -0.202,
      0.346,
      -0.205,
      0.341,
      -0.205,
      0.339,
      -0.206,
      0.344,
      -0.206,
      0.353,
      -0.206,
      0.362,
      -0.206,
      0.37,
      -0.206,
      0.376,
      -0.205,
      0.379,
      -0.204,
      0.381,
      -0.204,
      0.382,
      -0.203,
      0.381,
      -0.201,
      0.379,
      -0.199,
      0.375,
      -0.196,
      0.369,
      -0.191,
      0.359,
      -0.184,
      0.346,
      -0.175,
      0.328,
      -0.164,
      0.307,
      -0.15,
      0.281,
      -0.136,
      0.253,
      -0.12,
      0.224,
      -0.105,
      0.195,
      -0.091,
      0.168,
      -0.079,
      0.143,
      -0.07,
      0.121,
      -0.064,
      0.103,
      -0.061,
      0.088,
      -0.061,
      0.075,
      -0.063,
      0.065,
      -0.066,
      0.056,
      -0.069,
      0.048,
      -0.073,
      0.041,
      -0.075,
      0.036,
      -0.077,
      0.032
    ],
    leap: [
      0,
      0,
      -0.012,
      0.02,
      -0.029,
      0.043,
      -0.052,
      0.067,
      -0.076,
      0.083,
      -0.1,
      0.09,
      -0.121,
      0.09,
      -0.137,
      0.084,
      -0.148,
      0.074,
      -0.154,
      0.063,
      -0.155,
      0.053,
      -0.153,
      0.046,
      -0.152,
      0.043,
      -0.155,
      0.044,
      -0.162,
      0.047,
      -0.172,
      0.051,
      -0.181,
      0.053,
      -0.185,
      0.053,
      -0.182,
      0.051,
      -0.173,
      0.051,
      -0.159,
      0.052,
      -0.143,
      0.057,
      -0.129,
      0.062,
      -0.116,
      0.068,
      -0.105,
      0.073,
      -0.095,
      0.077,
      -0.088,
      0.081,
      -0.082,
      0.084,
      -0.079,
      0.085,
      -0.076,
      0.086,
      -0.074,
      0.084,
      -0.072,
      0.08,
      -0.068,
      0.072,
      -0.064,
      0.061,
      -0.059,
      0.046,
      -0.054,
      0.03,
      -0.049,
      0.013,
      -0.046,
      -4e-3,
      -0.044,
      -0.02,
      -0.044,
      -0.034,
      -0.047,
      -0.046,
      -0.05,
      -0.056,
      -0.054,
      -0.062
    ],
    thrust: [
      0,
      0,
      4e-3,
      0.027,
      0.012,
      0.062,
      0.021,
      0.105,
      0.032,
      0.147,
      0.042,
      0.187,
      0.051,
      0.224,
      0.057,
      0.26,
      0.061,
      0.298,
      0.061,
      0.337,
      0.059,
      0.379,
      0.056,
      0.424,
      0.053,
      0.473,
      0.05,
      0.524,
      0.048,
      0.575,
      0.046,
      0.622,
      0.044,
      0.664,
      0.042,
      0.699,
      0.04,
      0.726,
      0.037,
      0.745,
      0.034,
      0.759,
      0.03,
      0.767,
      0.026,
      0.77,
      0.022,
      0.768,
      0.017,
      0.764,
      0.013,
      0.758,
      8e-3,
      0.753,
      4e-3,
      0.749,
      0,
      0.746,
      -2e-3,
      0.745,
      -1e-3,
      0.744,
      3e-3,
      0.741,
      0.011,
      0.736,
      0.022,
      0.729,
      0.036,
      0.722,
      0.049,
      0.715,
      0.062,
      0.709,
      0.073,
      0.704,
      0.083,
      0.7,
      0.09,
      0.697,
      0.095,
      0.694,
      0.1,
      0.691,
      0.103,
      0.688,
      0.106,
      0.685,
      0.109,
      0.679,
      0.111,
      0.671,
      0.113,
      0.66,
      0.114,
      0.647,
      0.115,
      0.633,
      0.116,
      0.618,
      0.117,
      0.601,
      0.117,
      0.587,
      0.118,
      0.575
    ],
    air2: [
      0,
      0,
      0,
      3e-3,
      1e-3,
      7e-3,
      3e-3,
      0.013,
      8e-3,
      0.02,
      0.015,
      0.028,
      0.022,
      0.037,
      0.031,
      0.047,
      0.041,
      0.058,
      0.051,
      0.068,
      0.062,
      0.079,
      0.073,
      0.09,
      0.085,
      0.102,
      0.098,
      0.113,
      0.112,
      0.125,
      0.126,
      0.138,
      0.141,
      0.153,
      0.155,
      0.17,
      0.168,
      0.19,
      0.18,
      0.21,
      0.19,
      0.229,
      0.2,
      0.245,
      0.208,
      0.259,
      0.214,
      0.269,
      0.218,
      0.277,
      0.218,
      0.282,
      0.217,
      0.287,
      0.214,
      0.289
    ],
    plunge: [
      0,
      0,
      -0.015,
      0.015,
      -0.035,
      0.033,
      -0.062,
      0.056,
      -0.091,
      0.076,
      -0.122,
      0.094,
      -0.154,
      0.109,
      -0.184,
      0.121,
      -0.212,
      0.132,
      -0.236,
      0.144,
      -0.257,
      0.156,
      -0.276,
      0.167,
      -0.297,
      0.177,
      -0.319,
      0.181,
      -0.341,
      0.18,
      -0.361,
      0.173,
      -0.377,
      0.163,
      -0.384,
      0.153,
      -0.384,
      0.147,
      -0.38,
      0.143,
      -0.371,
      0.143,
      -0.362,
      0.145,
      -0.353,
      0.147,
      -0.346,
      0.148,
      -0.34,
      0.148,
      -0.336,
      0.149,
      -0.333,
      0.149,
      -0.331,
      0.148,
      -0.33,
      0.148,
      -0.33,
      0.148,
      -0.331,
      0.148,
      -0.334,
      0.149,
      -0.337,
      0.15,
      -0.34,
      0.151,
      -0.343,
      0.153
    ],
    finish: [
      0,
      0,
      2e-3,
      -6e-3,
      6e-3,
      -0.015,
      0.011,
      -0.026,
      0.017,
      -0.036,
      0.022,
      -0.043,
      0.026,
      -0.046,
      0.028,
      -0.044,
      0.029,
      -0.037,
      0.027,
      -0.024,
      0.024,
      -7e-3,
      0.018,
      0.014,
      0.01,
      0.038,
      -3e-3,
      0.063,
      -0.019,
      0.089,
      -0.039,
      0.115,
      -0.063,
      0.139,
      -0.09,
      0.162,
      -0.12,
      0.182,
      -0.152,
      0.2,
      -0.183,
      0.215,
      -0.213,
      0.227,
      -0.241,
      0.239,
      -0.265,
      0.25,
      -0.286,
      0.263,
      -0.306,
      0.274,
      -0.327,
      0.283,
      -0.35,
      0.287,
      -0.371,
      0.285,
      -0.391,
      0.277,
      -0.406,
      0.267,
      -0.412,
      0.258,
      -0.411,
      0.252,
      -0.406,
      0.248,
      -0.397,
      0.249,
      -0.387,
      0.251,
      -0.379,
      0.253,
      -0.372,
      0.254,
      -0.367,
      0.254,
      -0.363,
      0.254,
      -0.36,
      0.254,
      -0.358,
      0.254,
      -0.357,
      0.254,
      -0.358,
      0.253,
      -0.359,
      0.254,
      -0.362,
      0.254,
      -0.366,
      0.256,
      -0.37,
      0.26,
      -0.375,
      0.265,
      -0.38,
      0.272,
      -0.384,
      0.282,
      -0.388,
      0.294,
      -0.39,
      0.308,
      -0.391,
      0.326,
      -0.391,
      0.346,
      -0.39,
      0.369,
      -0.389,
      0.392,
      -0.387,
      0.417,
      -0.387,
      0.442,
      -0.386,
      0.466,
      -0.385,
      0.489,
      -0.385,
      0.51,
      -0.385,
      0.531,
      -0.386,
      0.55,
      -0.388,
      0.568,
      -0.392,
      0.585,
      -0.397,
      0.602,
      -0.402,
      0.619,
      -0.406,
      0.635,
      -0.409,
      0.649,
      -0.41,
      0.658
    ],
    counter: [
      0,
      0,
      1e-3,
      0,
      3e-3,
      3e-3,
      6e-3,
      8e-3,
      0.01,
      0.018,
      0.015,
      0.033,
      0.02,
      0.05,
      0.025,
      0.071,
      0.028,
      0.092,
      0.031,
      0.113,
      0.032,
      0.131,
      0.032,
      0.146,
      0.029,
      0.158,
      0.024,
      0.168,
      0.015,
      0.176,
      5e-3,
      0.184,
      -8e-3,
      0.189,
      -0.02,
      0.191,
      -0.031,
      0.189,
      -0.04,
      0.182,
      -0.046,
      0.171,
      -0.049,
      0.158,
      -0.05,
      0.142,
      -0.05,
      0.125,
      -0.048,
      0.107,
      -0.046,
      0.088,
      -0.042,
      0.069,
      -0.037,
      0.051,
      -0.032,
      0.036,
      -0.026,
      0.024,
      -0.019,
      0.015,
      -0.013,
      9e-3,
      -8e-3,
      5e-3,
      -5e-3,
      3e-3
    ],
    roll: [
      0,
      0,
      0,
      -1e-3,
      0,
      -1e-3,
      1e-3,
      1e-3,
      3e-3,
      6e-3,
      5e-3,
      0.015,
      0.01,
      0.029,
      0.015,
      0.049,
      0.023,
      0.074,
      0.031,
      0.104,
      0.04,
      0.135,
      0.05,
      0.169,
      0.06,
      0.206,
      0.072,
      0.248,
      0.086,
      0.297,
      0.103,
      0.355,
      0.123,
      0.423,
      0.145,
      0.501,
      0.168,
      0.591,
      0.191,
      0.698,
      0.212,
      0.826,
      0.231,
      0.976,
      0.246,
      1.149,
      0.256,
      1.333,
      0.261,
      1.517,
      0.259,
      1.693,
      0.252,
      1.852,
      0.242,
      1.986,
      0.229,
      2.095,
      0.219,
      2.182,
      0.213,
      2.249,
      0.212,
      2.301,
      0.216,
      2.347,
      0.223,
      2.388,
      0.23,
      2.426,
      0.233,
      2.463,
      0.232,
      2.501,
      0.228,
      2.54,
      0.224,
      2.584,
      0.222,
      2.633,
      0.223,
      2.686,
      0.228,
      2.743,
      0.238,
      2.801,
      0.25,
      2.859,
      0.263,
      2.918,
      0.279,
      2.976,
      0.295,
      3.033,
      0.312,
      3.09,
      0.326,
      3.136,
      0.337,
      3.17
    ],
    spin: [
      0,
      0,
      0.01,
      1e-3,
      0.021,
      5e-3,
      0.034,
      0.015,
      0.045,
      0.034,
      0.056,
      0.06,
      0.068,
      0.09,
      0.082,
      0.121,
      0.098,
      0.149,
      0.12,
      0.174,
      0.144,
      0.199,
      0.168,
      0.226,
      0.194,
      0.26,
      0.222,
      0.304,
      0.253,
      0.357,
      0.291,
      0.419,
      0.336,
      0.486,
      0.389,
      0.557,
      0.448,
      0.628,
      0.511,
      0.695,
      0.576,
      0.757,
      0.643,
      0.812,
      0.71,
      0.861,
      0.776,
      0.902,
      0.841,
      0.938,
      0.904,
      0.972,
      0.964,
      1.005,
      1.021,
      1.038,
      1.074,
      1.072,
      1.122,
      1.103,
      1.161,
      1.13,
      1.191,
      1.153,
      1.214,
      1.171,
      1.229,
      1.185,
      1.238,
      1.195,
      1.244,
      1.201
    ],
    hop: [
      0,
      0,
      -5e-3,
      -9e-3,
      -0.011,
      -0.02,
      -0.019,
      -0.034,
      -0.024,
      -0.047,
      -0.028,
      -0.058,
      -0.031,
      -0.069,
      -0.031,
      -0.077,
      -0.03,
      -0.083,
      -0.028,
      -0.087,
      -0.025,
      -0.087,
      -0.023,
      -0.086,
      -0.021,
      -0.083,
      -0.021,
      -0.08,
      -0.023,
      -0.076,
      -0.027,
      -0.073,
      -0.034,
      -0.069,
      -0.044,
      -0.065,
      -0.058,
      -0.059,
      -0.073,
      -0.052,
      -0.088,
      -0.043,
      -0.103,
      -0.033,
      -0.116,
      -0.024,
      -0.127,
      -0.018,
      -0.137,
      -0.016,
      -0.147,
      -0.018,
      -0.155,
      -0.025,
      -0.162,
      -0.033,
      -0.166,
      -0.04
    ],
    hurt: [
      0,
      0,
      4e-3,
      -1e-3,
      0.012,
      -3e-3,
      0.027,
      -6e-3,
      0.051,
      -0.01,
      0.082,
      -0.016,
      0.12,
      -0.021,
      0.165,
      -0.024,
      0.214,
      -0.024,
      0.266,
      -0.022,
      0.317,
      -0.018,
      0.367,
      -0.015,
      0.413,
      -0.014,
      0.454,
      -0.018,
      0.49,
      -0.024,
      0.523,
      -0.032,
      0.555,
      -0.041,
      0.588,
      -0.05,
      0.622,
      -0.059,
      0.66,
      -0.068,
      0.699,
      -0.076,
      0.737,
      -0.083,
      0.771,
      -0.09,
      0.8,
      -0.095,
      0.822,
      -0.099,
      0.837,
      -0.103,
      0.848,
      -0.106,
      0.856,
      -0.108,
      0.864,
      -0.109,
      0.872,
      -0.109,
      0.882,
      -0.108,
      0.892,
      -0.106,
      0.9,
      -0.104,
      0.906,
      -0.102
    ],
    down: [
      0,
      0,
      -2e-3,
      -2e-3,
      -4e-3,
      -6e-3,
      -6e-3,
      -0.01,
      -8e-3,
      -0.014,
      -8e-3,
      -0.016,
      -8e-3,
      -0.015,
      -7e-3,
      -0.013,
      -5e-3,
      -0.011,
      -2e-3,
      -0.018,
      1e-3,
      -0.035,
      4e-3,
      -0.064,
      6e-3,
      -0.103,
      7e-3,
      -0.149,
      7e-3,
      -0.195,
      8e-3,
      -0.24,
      9e-3,
      -0.282,
      8e-3,
      -0.32,
      7e-3,
      -0.356,
      4e-3,
      -0.389,
      0,
      -0.422,
      -5e-3,
      -0.454,
      -0.011,
      -0.488,
      -0.017,
      -0.524,
      -0.024,
      -0.563,
      -0.03,
      -0.605,
      -0.036,
      -0.645,
      -0.042,
      -0.679,
      -0.048,
      -0.703,
      -0.051,
      -0.718,
      -0.053,
      -0.725,
      -0.053,
      -0.727,
      -0.052,
      -0.73,
      -0.048,
      -0.735,
      -0.044,
      -0.742,
      -0.04,
      -0.75,
      -0.035,
      -0.757,
      -0.03,
      -0.762,
      -0.023,
      -0.766,
      -0.016,
      -0.768,
      -9e-3,
      -0.769,
      -2e-3,
      -0.768,
      4e-3,
      -0.765,
      0.011,
      -0.761,
      0.017,
      -0.757,
      0.022,
      -0.752,
      0.026,
      -0.747,
      0.029,
      -0.741,
      0.03,
      -0.735,
      0.031,
      -0.728,
      0.032,
      -0.72,
      0.033,
      -0.713,
      0.033,
      -0.707,
      0.034,
      -0.702,
      0.034,
      -0.699,
      0.034,
      -0.696,
      0.034,
      -0.695,
      0.034,
      -0.696,
      0.034,
      -0.697,
      0.033,
      -0.698,
      0.033,
      -0.7,
      0.034,
      -0.702,
      0.035,
      -0.703,
      0.036,
      -0.704,
      0.038,
      -0.704,
      0.039,
      -0.703,
      0.041,
      -0.703,
      0.042,
      -0.702,
      0.044,
      -0.701,
      0.044,
      -0.701,
      0.044,
      -0.7,
      0.044,
      -0.7,
      0.044,
      -0.7,
      0.043,
      -0.7,
      0.042,
      -0.7,
      0.041,
      -0.701
    ],
    up: [
      0,
      0,
      1e-3,
      -3e-3,
      3e-3,
      -6e-3,
      5e-3,
      -0.011,
      9e-3,
      -0.017,
      0.013,
      -0.024,
      0.018,
      -0.03,
      0.022,
      -0.037,
      0.026,
      -0.044,
      0.03,
      -0.051,
      0.034,
      -0.057,
      0.038,
      -0.063,
      0.042,
      -0.069,
      0.047,
      -0.073,
      0.051,
      -0.076,
      0.055,
      -0.077,
      0.06,
      -0.077,
      0.065,
      -0.076,
      0.069,
      -0.075,
      0.074,
      -0.073,
      0.079,
      -0.071,
      0.083,
      -0.069,
      0.088,
      -0.066,
      0.092,
      -0.063,
      0.098,
      -0.06,
      0.103,
      -0.056,
      0.108,
      -0.05,
      0.112,
      -0.043,
      0.115,
      -0.035,
      0.117,
      -0.025,
      0.118,
      -0.013,
      0.119,
      1e-3,
      0.12,
      0.017,
      0.121,
      0.034,
      0.123,
      0.053,
      0.125,
      0.074,
      0.127,
      0.096,
      0.13,
      0.12,
      0.132,
      0.145,
      0.136,
      0.172,
      0.139,
      0.201,
      0.144,
      0.231,
      0.148,
      0.262,
      0.153,
      0.293,
      0.158,
      0.323,
      0.163,
      0.351,
      0.166,
      0.376,
      0.169,
      0.398,
      0.172,
      0.416,
      0.174,
      0.432,
      0.175,
      0.444,
      0.176,
      0.455,
      0.177,
      0.466,
      0.178,
      0.475,
      0.178,
      0.484,
      0.177,
      0.493,
      0.176,
      0.502,
      0.175,
      0.511,
      0.173,
      0.519,
      0.172,
      0.526,
      0.17,
      0.533,
      0.169,
      0.539,
      0.169,
      0.545,
      0.168,
      0.551,
      0.168,
      0.557,
      0.169,
      0.563,
      0.17,
      0.568,
      0.17,
      0.573,
      0.171,
      0.579,
      0.172,
      0.584,
      0.173,
      0.59,
      0.174,
      0.596,
      0.175,
      0.603,
      0.176,
      0.611,
      0.177,
      0.619,
      0.179,
      0.628,
      0.18,
      0.638,
      0.181,
      0.648,
      0.182,
      0.659,
      0.182,
      0.669,
      0.183,
      0.679,
      0.184,
      0.688,
      0.184,
      0.696,
      0.183,
      0.703,
      0.181,
      0.71,
      0.179,
      0.716,
      0.176,
      0.721,
      0.174,
      0.727,
      0.172,
      0.732,
      0.172,
      0.736,
      0.171,
      0.739
    ],
    vault: [
      0,
      0,
      -1e-3,
      0.07,
      -4e-3,
      0.162,
      -7e-3,
      0.274,
      -0.01,
      0.382,
      -0.012,
      0.485,
      -0.011,
      0.585,
      -8e-3,
      0.683,
      -4e-3,
      0.781,
      -2e-3,
      0.881,
      -2e-3,
      0.985,
      -4e-3,
      1.094,
      -9e-3,
      1.207,
      -0.013,
      1.325,
      -0.015,
      1.447,
      -0.016,
      1.571,
      -0.014,
      1.698,
      -0.012,
      1.826,
      -0.011,
      1.957,
      -0.01,
      2.091,
      -9e-3,
      2.227,
      -9e-3,
      2.365,
      -8e-3,
      2.502,
      -6e-3,
      2.638,
      -4e-3,
      2.745,
      -3e-3,
      2.824
    ]
  },
  silt: {
    climb: [
      0,
      0,
      -7e-3,
      -3e-3,
      -0.016,
      -7e-3,
      -0.027,
      -0.01,
      -0.037,
      -0.013,
      -0.046,
      -0.014,
      -0.053,
      -0.013,
      -0.058,
      -0.012,
      -0.06,
      -9e-3,
      -0.06,
      -6e-3,
      -0.056,
      -3e-3,
      -0.048,
      0,
      -0.035,
      1e-3,
      -0.017,
      2e-3,
      4e-3,
      1e-3,
      0.027,
      0,
      0.05,
      0,
      0.074,
      1e-3,
      0.096,
      4e-3,
      0.118,
      9e-3,
      0.137,
      0.016,
      0.152,
      0.025,
      0.163,
      0.037,
      0.167,
      0.05,
      0.165,
      0.065,
      0.157,
      0.079,
      0.146,
      0.093,
      0.132,
      0.105,
      0.118,
      0.115,
      0.104,
      0.123,
      0.091,
      0.129,
      0.077,
      0.134,
      0.063,
      0.139,
      0.049,
      0.144,
      0.035,
      0.151,
      0.022,
      0.158,
      8e-3,
      0.165,
      -4e-3,
      0.171,
      -0.016,
      0.177,
      -0.027,
      0.181,
      -0.037,
      0.184,
      -0.047,
      0.187,
      -0.055,
      0.192,
      -0.061,
      0.203,
      -0.064,
      0.224,
      -0.065,
      0.252,
      -0.061,
      0.287,
      -0.055,
      0.324,
      -0.047,
      0.359,
      -0.039,
      0.39,
      -0.031,
      0.416,
      -0.024,
      0.44,
      -0.018,
      0.464,
      -0.015,
      0.492,
      -0.014,
      0.525,
      -0.016,
      0.562,
      -0.02,
      0.603,
      -0.027,
      0.646,
      -0.036,
      0.692,
      -0.045,
      0.739,
      -0.054,
      0.788,
      -0.064,
      0.836,
      -0.072,
      0.883,
      -0.08,
      0.927,
      -0.085,
      0.966,
      -0.089,
      1.002,
      -0.09,
      1.033,
      -0.091,
      1.062,
      -0.091,
      1.089,
      -0.091,
      1.115,
      -0.089,
      1.141,
      -0.086,
      1.166,
      -0.08,
      1.192,
      -0.072,
      1.216,
      -0.061,
      1.24,
      -0.047,
      1.261,
      -0.031,
      1.281,
      -0.013,
      1.297,
      4e-3,
      1.31,
      0.021,
      1.322,
      0.036,
      1.331,
      0.048,
      1.337,
      0.056,
      1.341
    ],
    slam: [
      0,
      0,
      1e-3,
      2e-3,
      3e-3,
      4e-3,
      3e-3,
      6e-3,
      3e-3,
      8e-3,
      -1e-3,
      0.01,
      -7e-3,
      0.012,
      -0.015,
      0.015,
      -0.023,
      0.018,
      -0.032,
      0.021,
      -0.038,
      0.025,
      -0.044,
      0.028,
      -0.049,
      0.03,
      -0.054,
      0.031,
      -0.059,
      0.032,
      -0.063,
      0.034,
      -0.067,
      0.034,
      -0.069,
      0.035,
      -0.071,
      0.036,
      -0.072,
      0.036,
      -0.072,
      0.037,
      -0.072,
      0.037,
      -0.071,
      0.038,
      -0.07,
      0.038,
      -0.07,
      0.039,
      -0.069,
      0.039,
      -0.068,
      0.039,
      -0.067,
      0.04,
      -0.066,
      0.04,
      -0.065,
      0.041,
      -0.065,
      0.041,
      -0.064,
      0.042,
      -0.063,
      0.042,
      -0.063,
      0.043,
      -0.063,
      0.044,
      -0.062,
      0.044,
      -0.062,
      0.045,
      -0.062,
      0.044,
      -0.062,
      0.042,
      -0.061,
      0.038,
      -0.061,
      0.031,
      -0.061,
      0.023,
      -0.06,
      0.013,
      -0.06,
      3e-3,
      -0.06,
      -8e-3,
      -0.059,
      -0.019,
      -0.058,
      -0.031,
      -0.056,
      -0.041,
      -0.053,
      -0.051,
      -0.051,
      -0.06,
      -0.051,
      -0.069,
      -0.052,
      -0.078,
      -0.055,
      -0.088,
      -0.058,
      -0.099,
      -0.06,
      -0.112,
      -0.061,
      -0.126,
      -0.062,
      -0.138,
      -0.062,
      -0.149,
      -0.063,
      -0.157,
      -0.065,
      -0.163,
      -0.068,
      -0.166,
      -0.072,
      -0.168,
      -0.076,
      -0.17,
      -0.079,
      -0.171,
      -0.083,
      -0.172,
      -0.086,
      -0.173,
      -0.089,
      -0.174,
      -0.092,
      -0.175,
      -0.094,
      -0.175,
      -0.095,
      -0.174,
      -0.095,
      -0.171,
      -0.094,
      -0.166,
      -0.091,
      -0.158,
      -0.087,
      -0.148,
      -0.081,
      -0.134,
      -0.074,
      -0.118,
      -0.067,
      -0.103,
      -0.058,
      -0.088,
      -0.049,
      -0.077,
      -0.039,
      -0.069,
      -0.027,
      -0.065,
      -0.014,
      -0.064,
      -2e-3,
      -0.065,
      0.01,
      -0.066,
      0.018,
      -0.065,
      0.023,
      -0.061,
      0.024,
      -0.053,
      0.021,
      -0.042,
      0.015,
      -0.03,
      9e-3,
      -0.018,
      4e-3,
      -9e-3,
      1e-3,
      -3e-3
    ],
    chop: [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      -1e-3,
      0,
      -1e-3,
      0,
      -1e-3,
      0,
      -1e-3,
      0,
      -2e-3,
      0,
      -2e-3,
      0,
      -2e-3,
      0,
      -3e-3,
      1e-3,
      -3e-3,
      1e-3,
      -3e-3,
      1e-3,
      -3e-3,
      2e-3,
      -4e-3,
      2e-3,
      -4e-3,
      2e-3,
      -4e-3,
      3e-3,
      -4e-3,
      3e-3,
      -4e-3,
      3e-3,
      -4e-3,
      3e-3,
      -4e-3,
      3e-3,
      -4e-3,
      3e-3,
      -4e-3,
      3e-3,
      -4e-3,
      3e-3,
      -5e-3,
      3e-3,
      -5e-3,
      3e-3,
      -5e-3,
      3e-3,
      -5e-3,
      2e-3,
      -5e-3,
      2e-3,
      -5e-3,
      2e-3,
      -5e-3,
      2e-3,
      -5e-3,
      2e-3,
      -4e-3,
      2e-3,
      -4e-3,
      2e-3,
      -3e-3,
      2e-3,
      -3e-3,
      1e-3,
      -2e-3,
      0,
      -2e-3,
      0,
      -2e-3,
      -2e-3,
      -2e-3,
      -3e-3,
      -2e-3,
      -5e-3,
      -3e-3,
      -7e-3,
      -5e-3,
      -0.01,
      -7e-3,
      -0.012,
      -0.011,
      -0.015,
      -0.014,
      -0.018,
      -0.019,
      -0.022,
      -0.024,
      -0.025,
      -0.029,
      -0.028,
      -0.035,
      -0.031,
      -0.041,
      -0.034,
      -0.047,
      -0.037,
      -0.052,
      -0.04,
      -0.058,
      -0.042,
      -0.063,
      -0.045,
      -0.067,
      -0.047,
      -0.071,
      -0.048,
      -0.074,
      -0.048,
      -0.075,
      -0.048,
      -0.076,
      -0.047,
      -0.075,
      -0.046,
      -0.072,
      -0.044,
      -0.068,
      -0.041,
      -0.062,
      -0.038,
      -0.055,
      -0.034,
      -0.046,
      -0.03,
      -0.035,
      -0.025,
      -0.022,
      -0.02,
      -8e-3,
      -0.015,
      7e-3,
      -9e-3,
      0.024,
      -2e-3,
      0.041,
      5e-3,
      0.06,
      0.012,
      0.08,
      0.021,
      0.102,
      0.03,
      0.124,
      0.04,
      0.148,
      0.05,
      0.171,
      0.059,
      0.193,
      0.068,
      0.213,
      0.076,
      0.23,
      0.083,
      0.246,
      0.09,
      0.259,
      0.096,
      0.271,
      0.102,
      0.282,
      0.107,
      0.293,
      0.113,
      0.303,
      0.118,
      0.312,
      0.123,
      0.322,
      0.129,
      0.332,
      0.135,
      0.342,
      0.141,
      0.353,
      0.147,
      0.363,
      0.154,
      0.374,
      0.162,
      0.383,
      0.169,
      0.392,
      0.176,
      0.401,
      0.182,
      0.41,
      0.188,
      0.419,
      0.193,
      0.429,
      0.196,
      0.438,
      0.197,
      0.448,
      0.197,
      0.457,
      0.193,
      0.466,
      0.187,
      0.474,
      0.178,
      0.481,
      0.168,
      0.487,
      0.155,
      0.491,
      0.14,
      0.494,
      0.124,
      0.495,
      0.106,
      0.495,
      0.086,
      0.492,
      0.064,
      0.487,
      0.042,
      0.48,
      0.019,
      0.472,
      -5e-3,
      0.462,
      -0.027,
      0.451,
      -0.048,
      0.44,
      -0.066,
      0.43,
      -0.082,
      0.421,
      -0.095,
      0.413,
      -0.105,
      0.407,
      -0.113,
      0.404,
      -0.12,
      0.402,
      -0.127,
      0.401,
      -0.133,
      0.402,
      -0.14,
      0.404,
      -0.147,
      0.407,
      -0.153,
      0.41,
      -0.16,
      0.414,
      -0.167,
      0.42,
      -0.173,
      0.426,
      -0.178,
      0.433,
      -0.183,
      0.442,
      -0.187,
      0.452,
      -0.191,
      0.465,
      -0.194,
      0.479,
      -0.196,
      0.493,
      -0.197,
      0.506,
      -0.197,
      0.519,
      -0.195,
      0.53,
      -0.193,
      0.54,
      -0.189,
      0.55,
      -0.185,
      0.559,
      -0.18,
      0.567,
      -0.175,
      0.573,
      -0.169,
      0.578,
      -0.163,
      0.582,
      -0.158,
      0.585,
      -0.152,
      0.587,
      -0.147,
      0.589,
      -0.142,
      0.589,
      -0.139,
      0.589,
      -0.135,
      0.589,
      -0.133,
      0.588,
      -0.131,
      0.587,
      -0.129,
      0.586,
      -0.128,
      0.584,
      -0.128,
      0.583,
      -0.128,
      0.58,
      -0.128,
      0.578,
      -0.129,
      0.576,
      -0.13,
      0.575,
      -0.131,
      0.573,
      -0.132,
      0.571,
      -0.133,
      0.569,
      -0.134,
      0.568,
      -0.136,
      0.567,
      -0.137,
      0.565,
      -0.138,
      0.564,
      -0.14,
      0.563,
      -0.141,
      0.561,
      -0.142,
      0.56,
      -0.143,
      0.559,
      -0.144,
      0.558,
      -0.145,
      0.558,
      -0.146,
      0.557,
      -0.147,
      0.557,
      -0.147,
      0.557,
      -0.148,
      0.557,
      -0.148,
      0.557,
      -0.148,
      0.557,
      -0.148,
      0.557,
      -0.149,
      0.558,
      -0.149,
      0.558,
      -0.149,
      0.559,
      -0.149,
      0.559,
      -0.149,
      0.56,
      -0.149,
      0.56,
      -0.15,
      0.56,
      -0.15,
      0.561,
      -0.15,
      0.561,
      -0.15,
      0.561,
      -0.151,
      0.561,
      -0.151,
      0.561,
      -0.151,
      0.561,
      -0.151,
      0.561,
      -0.151,
      0.561,
      -0.152,
      0.561,
      -0.152,
      0.561,
      -0.152,
      0.561,
      -0.152,
      0.561,
      -0.152,
      0.561,
      -0.152,
      0.56,
      -0.153,
      0.56,
      -0.153,
      0.56,
      -0.153,
      0.56,
      -0.153,
      0.56,
      -0.153,
      0.56,
      -0.153,
      0.559,
      -0.153,
      0.559,
      -0.154,
      0.559,
      -0.154,
      0.559,
      -0.154,
      0.558,
      -0.155,
      0.558,
      -0.155,
      0.558,
      -0.155,
      0.558,
      -0.156,
      0.558,
      -0.156,
      0.558,
      -0.157,
      0.558,
      -0.157,
      0.558,
      -0.158,
      0.558,
      -0.158,
      0.558,
      -0.159,
      0.558,
      -0.159,
      0.558,
      -0.16,
      0.558,
      -0.16,
      0.558,
      -0.16,
      0.558,
      -0.161,
      0.558,
      -0.161,
      0.559,
      -0.161,
      0.559
    ],
    swipe: [
      0,
      0,
      2e-3,
      1e-3,
      6e-3,
      3e-3,
      0.01,
      5e-3,
      0.015,
      8e-3,
      0.019,
      0.012,
      0.022,
      0.016,
      0.021,
      0.021,
      0.015,
      0.029,
      6e-3,
      0.039,
      -6e-3,
      0.053,
      -0.016,
      0.07,
      -0.024,
      0.089,
      -0.028,
      0.107,
      -0.029,
      0.125,
      -0.027,
      0.139,
      -0.024,
      0.151,
      -0.022,
      0.158,
      -0.019,
      0.162,
      -0.017,
      0.162,
      -0.014,
      0.159,
      -0.011,
      0.155,
      -5e-3,
      0.15,
      2e-3,
      0.147,
      0.01,
      0.144,
      0.02,
      0.141,
      0.027,
      0.138,
      0.033,
      0.134,
      0.036,
      0.125,
      0.037,
      0.111,
      0.037,
      0.091,
      0.037,
      0.066,
      0.038,
      0.038,
      0.042,
      0.011,
      0.047,
      -0.013,
      0.053,
      -0.032,
      0.058,
      -0.043,
      0.063,
      -0.047,
      0.067,
      -0.045,
      0.07,
      -0.039,
      0.072,
      -0.032,
      0.073,
      -0.022,
      0.074,
      -0.013,
      0.074,
      -5e-3,
      0.074,
      0,
      0.072,
      4e-3,
      0.07,
      5e-3,
      0.067,
      5e-3,
      0.064,
      5e-3,
      0.061,
      5e-3,
      0.058,
      6e-3,
      0.056,
      6e-3
    ],
    wild: [
      0,
      0,
      -8e-3,
      3e-3,
      -0.019,
      8e-3,
      -0.032,
      0.014,
      -0.046,
      0.021,
      -0.06,
      0.03,
      -0.073,
      0.039,
      -0.086,
      0.049,
      -0.097,
      0.059,
      -0.107,
      0.071,
      -0.115,
      0.083,
      -0.123,
      0.097,
      -0.13,
      0.112,
      -0.136,
      0.127,
      -0.141,
      0.143,
      -0.146,
      0.159,
      -0.15,
      0.174,
      -0.154,
      0.188,
      -0.157,
      0.201,
      -0.16,
      0.212,
      -0.163,
      0.223,
      -0.165,
      0.232,
      -0.166,
      0.241,
      -0.167,
      0.249,
      -0.168,
      0.256,
      -0.168,
      0.263,
      -0.168,
      0.27,
      -0.167,
      0.276,
      -0.165,
      0.283,
      -0.163,
      0.29,
      -0.159,
      0.298,
      -0.156,
      0.306,
      -0.151,
      0.313,
      -0.145,
      0.321,
      -0.139,
      0.327,
      -0.131,
      0.333,
      -0.124,
      0.339,
      -0.116,
      0.343,
      -0.109,
      0.347,
      -0.103,
      0.351,
      -0.098,
      0.355,
      -0.095,
      0.36,
      -0.093,
      0.365,
      -0.093,
      0.371,
      -0.094,
      0.377,
      -0.096,
      0.384,
      -0.099,
      0.391,
      -0.102,
      0.398,
      -0.107,
      0.406,
      -0.112,
      0.413,
      -0.117,
      0.421,
      -0.122,
      0.428,
      -0.126,
      0.436,
      -0.13,
      0.445,
      -0.132,
      0.453,
      -0.133,
      0.46,
      -0.132,
      0.467,
      -0.129,
      0.472,
      -0.125,
      0.476,
      -0.119,
      0.479,
      -0.111,
      0.481,
      -0.103,
      0.481,
      -0.096,
      0.481,
      -0.09,
      0.482,
      -0.087,
      0.482,
      -0.086,
      0.484,
      -0.087,
      0.487,
      -0.091,
      0.491,
      -0.096,
      0.495,
      -0.104,
      0.5,
      -0.114,
      0.506,
      -0.124,
      0.513,
      -0.134,
      0.521,
      -0.142,
      0.531,
      -0.148,
      0.542,
      -0.15,
      0.552,
      -0.15,
      0.56,
      -0.147,
      0.566,
      -0.142,
      0.567,
      -0.136,
      0.564,
      -0.128,
      0.558,
      -0.119,
      0.549,
      -0.109,
      0.539,
      -0.096,
      0.529,
      -0.081,
      0.52,
      -0.064,
      0.513,
      -0.051,
      0.508,
      -0.04,
      0.505
    ],
    hit: [
      0,
      0,
      1e-3,
      -1e-3,
      5e-3,
      -2e-3,
      0.015,
      -4e-3,
      0.034,
      -7e-3,
      0.062,
      -0.012,
      0.1,
      -0.019,
      0.147,
      -0.024,
      0.2,
      -0.028,
      0.259,
      -0.029,
      0.321,
      -0.026,
      0.383,
      -0.022,
      0.443,
      -0.019,
      0.499,
      -0.018,
      0.548,
      -0.021,
      0.592,
      -0.028,
      0.632,
      -0.038,
      0.671,
      -0.05,
      0.71,
      -0.061,
      0.751,
      -0.073,
      0.796,
      -0.085,
      0.843,
      -0.096,
      0.888,
      -0.106,
      0.93,
      -0.114,
      0.964,
      -0.12,
      0.99,
      -0.125,
      1.009,
      -0.129,
      1.022,
      -0.131,
      1.032,
      -0.133,
      1.042,
      -0.134,
      1.052,
      -0.134,
      1.063,
      -0.133,
      1.075,
      -0.13,
      1.087,
      -0.126,
      1.099,
      -0.12,
      1.109,
      -0.114,
      1.117,
      -0.106,
      1.124,
      -0.097,
      1.129,
      -0.088,
      1.134,
      -0.078,
      1.138,
      -0.069,
      1.142,
      -0.059,
      1.146,
      -0.049,
      1.15,
      -0.04,
      1.153,
      -0.031,
      1.155,
      -0.024,
      1.157,
      -0.017,
      1.159,
      -0.011,
      1.159,
      -6e-3,
      1.16,
      -3e-3,
      1.16,
      -1e-3
    ],
    flinch: [
      0,
      0,
      -2e-3,
      0,
      -5e-3,
      1e-3,
      -0.01,
      3e-3,
      -0.018,
      6e-3,
      -0.027,
      0.01,
      -0.036,
      0.017,
      -0.044,
      0.026,
      -0.052,
      0.035,
      -0.059,
      0.043,
      -0.067,
      0.047,
      -0.076,
      0.045,
      -0.088,
      0.04,
      -0.1,
      0.031,
      -0.112,
      0.021,
      -0.122,
      0.012,
      -0.129,
      5e-3,
      -0.132,
      0,
      -0.132,
      -3e-3,
      -0.128,
      -5e-3,
      -0.12,
      -5e-3,
      -0.109,
      -5e-3,
      -0.096,
      -5e-3,
      -0.081,
      -6e-3,
      -0.066,
      -8e-3,
      -0.051,
      -0.011,
      -0.039,
      -0.014,
      -0.028,
      -0.016,
      -0.02,
      -0.018,
      -0.013,
      -0.017,
      -8e-3,
      -0.015,
      -3e-3,
      -0.012,
      0,
      -9e-3,
      3e-3,
      -5e-3,
      4e-3,
      -3e-3,
      4e-3,
      -1e-3,
      4e-3,
      0,
      3e-3,
      1e-3,
      2e-3,
      1e-3,
      1e-3,
      2e-3,
      1e-3,
      2e-3,
      1e-3,
      2e-3,
      0,
      2e-3,
      0,
      2e-3
    ],
    fall: [
      0,
      0,
      0,
      3e-3,
      0,
      6e-3,
      1e-3,
      0.01,
      3e-3,
      0.012,
      9e-3,
      0.011,
      0.018,
      4e-3,
      0.031,
      -7e-3,
      0.046,
      -0.02,
      0.062,
      -0.035,
      0.076,
      -0.047,
      0.087,
      -0.056,
      0.095,
      -0.062,
      0.101,
      -0.065,
      0.106,
      -0.068,
      0.109,
      -0.069,
      0.112,
      -0.068,
      0.113,
      -0.065,
      0.111,
      -0.06,
      0.108,
      -0.051,
      0.103,
      -0.04,
      0.096,
      -0.026,
      0.085,
      -9e-3,
      0.071,
      0.012,
      0.054,
      0.036,
      0.034,
      0.065,
      0.011,
      0.097,
      -0.015,
      0.132,
      -0.041,
      0.17,
      -0.067,
      0.207,
      -0.092,
      0.242,
      -0.112,
      0.273,
      -0.126,
      0.298,
      -0.133,
      0.318,
      -0.133,
      0.333,
      -0.128,
      0.347,
      -0.119,
      0.361,
      -0.111,
      0.375,
      -0.104,
      0.392,
      -0.101,
      0.412,
      -0.1,
      0.432,
      -0.1,
      0.453,
      -0.101,
      0.474,
      -0.101,
      0.495,
      -0.102,
      0.516,
      -0.101,
      0.536,
      -0.1,
      0.557,
      -0.098,
      0.579,
      -0.097,
      0.601,
      -0.095,
      0.624,
      -0.094,
      0.649,
      -0.092,
      0.675,
      -0.09,
      0.702,
      -0.087,
      0.732,
      -0.082,
      0.764,
      -0.077,
      0.797,
      -0.07,
      0.832,
      -0.062,
      0.868,
      -0.053,
      0.903,
      -0.044,
      0.939,
      -0.038,
      0.976,
      -0.035,
      1.014,
      -0.034,
      1.051,
      -0.03,
      1.087,
      -0.023,
      1.12,
      -0.012,
      1.15,
      3e-3,
      1.177,
      0.02,
      1.201,
      0.036,
      1.222,
      0.048,
      1.241,
      0.059,
      1.255,
      0.068,
      1.266,
      0.076,
      1.274,
      0.082,
      1.28,
      0.086,
      1.284,
      0.091,
      1.288,
      0.096,
      1.29,
      0.101,
      1.292,
      0.107,
      1.293,
      0.114,
      1.292,
      0.118,
      1.29,
      0.121,
      1.288,
      0.122,
      1.285,
      0.12,
      1.283,
      0.117,
      1.281,
      0.113,
      1.28,
      0.109,
      1.279,
      0.104,
      1.277,
      0.098,
      1.274,
      0.091,
      1.271,
      0.084,
      1.267,
      0.077,
      1.262,
      0.069,
      1.257,
      0.061,
      1.252,
      0.052,
      1.246,
      0.043,
      1.24,
      0.034,
      1.235,
      0.025,
      1.23,
      0.016,
      1.225,
      8e-3,
      1.221,
      2e-3,
      1.219,
      -3e-3,
      1.217,
      -6e-3,
      1.217,
      -8e-3,
      1.218,
      -8e-3,
      1.218,
      -8e-3,
      1.219,
      -7e-3,
      1.22
    ],
    thrown: [
      0,
      0,
      -1e-3,
      -2e-3,
      -1e-3,
      -5e-3,
      -2e-3,
      -7e-3,
      -3e-3,
      -9e-3,
      -3e-3,
      -0.01,
      -3e-3,
      -0.01,
      -3e-3,
      -0.01,
      -3e-3,
      -0.01,
      -3e-3,
      -0.01,
      -2e-3,
      -0.01,
      -2e-3,
      -0.01,
      -1e-3,
      -0.01,
      0,
      -9e-3,
      0,
      -9e-3,
      1e-3,
      -9e-3,
      1e-3,
      -9e-3,
      0,
      -0.01,
      0,
      -0.01,
      -2e-3,
      -0.011,
      -3e-3,
      -0.011,
      -5e-3,
      -0.011,
      -6e-3,
      -0.01,
      -7e-3,
      -0.01,
      -7e-3,
      -0.01,
      -8e-3,
      -0.01,
      -9e-3,
      -0.01,
      -0.01,
      -0.01,
      -0.011,
      -0.01,
      -0.012,
      -0.01,
      -0.013,
      -0.01,
      -0.014,
      -0.01,
      -0.015,
      -0.01,
      -0.015,
      -0.01,
      -0.016,
      -0.01,
      -0.016,
      -0.01,
      -0.016,
      -0.01,
      -0.015,
      -0.01,
      -0.015,
      -0.01,
      -0.015,
      -0.01,
      -0.014,
      -0.01,
      -0.014,
      -0.01,
      -0.014,
      -0.01,
      -0.014,
      -0.01,
      -0.014,
      -0.01,
      -0.015,
      -0.01,
      -0.015,
      -0.01
    ],
    down: [
      0,
      0,
      -2e-3,
      -1e-3,
      -4e-3,
      -4e-3,
      -7e-3,
      -8e-3,
      -9e-3,
      -0.014,
      -0.011,
      -0.018,
      -0.012,
      -0.02,
      -0.011,
      -0.02,
      -9e-3,
      -0.017,
      -6e-3,
      -0.017,
      -2e-3,
      -0.026,
      2e-3,
      -0.048,
      4e-3,
      -0.084,
      6e-3,
      -0.133,
      7e-3,
      -0.19,
      7e-3,
      -0.248,
      7e-3,
      -0.302,
      7e-3,
      -0.354,
      6e-3,
      -0.401,
      5e-3,
      -0.444,
      1e-3,
      -0.486,
      -3e-3,
      -0.526,
      -9e-3,
      -0.567,
      -0.015,
      -0.609,
      -0.022,
      -0.655,
      -0.029,
      -0.703,
      -0.036,
      -0.755,
      -0.043,
      -0.804,
      -0.05,
      -0.846,
      -0.057,
      -0.876,
      -0.061,
      -0.894,
      -0.064,
      -0.903,
      -0.064,
      -0.906,
      -0.061,
      -0.909,
      -0.057,
      -0.916,
      -0.052,
      -0.925,
      -0.047,
      -0.934,
      -0.041,
      -0.943,
      -0.034,
      -0.949,
      -0.027,
      -0.954,
      -0.019,
      -0.956,
      -0.01,
      -0.956,
      -2e-3,
      -0.954,
      6e-3,
      -0.95,
      0.014,
      -0.944,
      0.022,
      -0.937,
      0.028,
      -0.93,
      0.033,
      -0.923,
      0.036,
      -0.914,
      0.038,
      -0.906,
      0.039,
      -0.897,
      0.04,
      -0.888,
      0.041,
      -0.879,
      0.041,
      -0.871,
      0.041,
      -0.865,
      0.042,
      -0.86,
      0.041,
      -0.856,
      0.041,
      -0.855,
      0.04,
      -0.855,
      0.04,
      -0.857,
      0.04,
      -0.859,
      0.04,
      -0.862,
      0.04,
      -0.864,
      0.042,
      -0.866,
      0.044,
      -0.867,
      0.046,
      -0.867,
      0.048,
      -0.866,
      0.05,
      -0.865,
      0.052,
      -0.864,
      0.053,
      -0.864,
      0.054,
      -0.863,
      0.054,
      -0.862,
      0.054,
      -0.862,
      0.053,
      -0.861,
      0.052,
      -0.862,
      0.051,
      -0.862,
      0.05,
      -0.862
    ],
    up: [
      0,
      0,
      0,
      -2e-3,
      2e-3,
      -5e-3,
      4e-3,
      -9e-3,
      7e-3,
      -0.014,
      0.011,
      -0.021,
      0.016,
      -0.028,
      0.021,
      -0.035,
      0.026,
      -0.043,
      0.031,
      -0.051,
      0.036,
      -0.058,
      0.041,
      -0.066,
      0.045,
      -0.073,
      0.05,
      -0.079,
      0.055,
      -0.083,
      0.06,
      -0.086,
      0.065,
      -0.088,
      0.071,
      -0.087,
      0.076,
      -0.086,
      0.081,
      -0.084,
      0.087,
      -0.081,
      0.092,
      -0.078,
      0.097,
      -0.075,
      0.102,
      -0.072,
      0.107,
      -0.068,
      0.113,
      -0.064,
      0.119,
      -0.058,
      0.125,
      -0.051,
      0.129,
      -0.043,
      0.133,
      -0.033,
      0.135,
      -0.021,
      0.136,
      -6e-3,
      0.137,
      0.011,
      0.138,
      0.029,
      0.139,
      0.05,
      0.14,
      0.073,
      0.143,
      0.098,
      0.145,
      0.124,
      0.148,
      0.153,
      0.151,
      0.183,
      0.155,
      0.216,
      0.159,
      0.25,
      0.164,
      0.286,
      0.17,
      0.323,
      0.176,
      0.361,
      0.181,
      0.397,
      0.187,
      0.431,
      0.192,
      0.461,
      0.196,
      0.488,
      0.199,
      0.51,
      0.201,
      0.529,
      0.203,
      0.545,
      0.205,
      0.559,
      0.206,
      0.571,
      0.207,
      0.583,
      0.208,
      0.594,
      0.207,
      0.605,
      0.206,
      0.617,
      0.205,
      0.627,
      0.203,
      0.637,
      0.201,
      0.646,
      0.2,
      0.654,
      0.199,
      0.662,
      0.198,
      0.67,
      0.198,
      0.677,
      0.198,
      0.684,
      0.198,
      0.691,
      0.199,
      0.698,
      0.2,
      0.704,
      0.201,
      0.711,
      0.202,
      0.717,
      0.203,
      0.724,
      0.204,
      0.731,
      0.205,
      0.74,
      0.206,
      0.749,
      0.207,
      0.759,
      0.208,
      0.77,
      0.209,
      0.781,
      0.21,
      0.793,
      0.211,
      0.806,
      0.211,
      0.818,
      0.212,
      0.829,
      0.212,
      0.84,
      0.212,
      0.849,
      0.211,
      0.858,
      0.209,
      0.866,
      0.206,
      0.873,
      0.202,
      0.879,
      0.199,
      0.885,
      0.197,
      0.89,
      0.195,
      0.894
    ],
    hop: [
      0,
      0,
      -4e-3,
      -8e-3,
      -0.01,
      -0.018,
      -0.017,
      -0.032,
      -0.026,
      -0.049,
      -0.033,
      -0.064,
      -0.038,
      -0.078,
      -0.041,
      -0.091,
      -0.042,
      -0.101,
      -0.042,
      -0.109,
      -0.04,
      -0.113,
      -0.038,
      -0.115,
      -0.036,
      -0.114,
      -0.036,
      -0.111,
      -0.036,
      -0.107,
      -0.039,
      -0.103,
      -0.044,
      -0.098,
      -0.052,
      -0.094,
      -0.064,
      -0.088,
      -0.079,
      -0.08,
      -0.095,
      -0.071,
      -0.112,
      -0.059,
      -0.127,
      -0.048,
      -0.141,
      -0.037,
      -0.153,
      -0.031,
      -0.164,
      -0.028,
      -0.174,
      -0.031,
      -0.182,
      -0.036,
      -0.188,
      -0.041
    ]
  },
  herald: {
    two: [
      0,
      0,
      -5e-3,
      0.016,
      -0.011,
      0.036,
      -0.017,
      0.061,
      -0.022,
      0.083,
      -0.026,
      0.102,
      -0.03,
      0.12,
      -0.034,
      0.135,
      -0.039,
      0.148,
      -0.045,
      0.159,
      -0.051,
      0.167,
      -0.057,
      0.173,
      -0.063,
      0.177,
      -0.069,
      0.18,
      -0.076,
      0.184,
      -0.084,
      0.191,
      -0.091,
      0.203,
      -0.099,
      0.221,
      -0.106,
      0.245,
      -0.112,
      0.274,
      -0.116,
      0.307,
      -0.118,
      0.344,
      -0.119,
      0.382,
      -0.118,
      0.42,
      -0.115,
      0.458,
      -0.11,
      0.496,
      -0.107,
      0.534,
      -0.104,
      0.575,
      -0.103,
      0.62,
      -0.105,
      0.672,
      -0.108,
      0.729,
      -0.112,
      0.79,
      -0.115,
      0.854,
      -0.118,
      0.918,
      -0.12,
      0.982,
      -0.121,
      1.046,
      -0.122,
      1.111,
      -0.124,
      1.176,
      -0.128,
      1.241,
      -0.133,
      1.303,
      -0.14,
      1.361,
      -0.148,
      1.411,
      -0.153,
      1.454,
      -0.156,
      1.487,
      -0.155,
      1.514,
      -0.152,
      1.536,
      -0.148,
      1.557,
      -0.143,
      1.578,
      -0.137,
      1.599,
      -0.129,
      1.622,
      -0.12,
      1.646,
      -0.108,
      1.671,
      -0.095,
      1.697,
      -0.079,
      1.724,
      -0.063,
      1.751,
      -0.046,
      1.776,
      -0.031,
      1.801,
      -0.016,
      1.823,
      -3e-3,
      1.842,
      8e-3,
      1.859,
      0.019,
      1.874,
      0.028,
      1.886,
      0.037,
      1.896,
      0.044,
      1.905,
      0.05,
      1.912,
      0.054,
      1.918,
      0.058,
      1.921,
      0.061,
      1.923,
      0.063,
      1.924,
      0.064,
      1.922,
      0.064,
      1.919,
      0.063,
      1.917,
      0.063,
      1.914
    ],
    wait: [
      0,
      0,
      1e-3,
      -5e-3,
      2e-3,
      -0.012,
      4e-3,
      -0.023,
      6e-3,
      -0.036,
      9e-3,
      -0.049,
      0.012,
      -0.063,
      0.016,
      -0.077,
      0.019,
      -0.091,
      0.024,
      -0.105,
      0.028,
      -0.118,
      0.032,
      -0.131,
      0.035,
      -0.142,
      0.038,
      -0.151,
      0.038,
      -0.159,
      0.037,
      -0.165,
      0.033,
      -0.169,
      0.027,
      -0.169,
      0.017,
      -0.165,
      3e-3,
      -0.156,
      -0.014,
      -0.144,
      -0.034,
      -0.128,
      -0.056,
      -0.11,
      -0.078,
      -0.09,
      -0.1,
      -0.071,
      -0.119,
      -0.054,
      -0.135,
      -0.04,
      -0.147,
      -0.029,
      -0.156,
      -0.022,
      -0.161,
      -0.018,
      -0.164,
      -0.017,
      -0.166,
      -0.017,
      -0.166,
      -0.019,
      -0.166,
      -0.021,
      -0.165,
      -0.024,
      -0.163,
      -0.027,
      -0.161,
      -0.031,
      -0.159,
      -0.036,
      -0.156,
      -0.04,
      -0.152,
      -0.044,
      -0.149,
      -0.048,
      -0.146,
      -0.052,
      -0.143,
      -0.054,
      -0.14,
      -0.057,
      -0.137,
      -0.058,
      -0.134,
      -0.06,
      -0.131,
      -0.06,
      -0.128,
      -0.06,
      -0.126,
      -0.06,
      -0.125,
      -0.058,
      -0.126,
      -0.054,
      -0.129,
      -0.048,
      -0.135,
      -0.041,
      -0.143,
      -0.032,
      -0.153,
      -0.023,
      -0.161,
      -0.016,
      -0.168,
      -0.012
    ],
    wave: [
      0,
      0,
      2e-3,
      2e-3,
      3e-3,
      5e-3,
      5e-3,
      7e-3,
      4e-3,
      0.01,
      0,
      0.012,
      -8e-3,
      0.014,
      -0.019,
      0.017,
      -0.03,
      0.021,
      -0.042,
      0.025,
      -0.051,
      0.029,
      -0.059,
      0.033,
      -0.066,
      0.036,
      -0.073,
      0.038,
      -0.08,
      0.04,
      -0.086,
      0.041,
      -0.09,
      0.042,
      -0.094,
      0.043,
      -0.096,
      0.044,
      -0.097,
      0.045,
      -0.097,
      0.045,
      -0.097,
      0.046,
      -0.096,
      0.046,
      -0.095,
      0.047,
      -0.094,
      0.047,
      -0.093,
      0.048,
      -0.091,
      0.048,
      -0.09,
      0.049,
      -0.089,
      0.049,
      -0.088,
      0.05,
      -0.087,
      0.051,
      -0.086,
      0.052,
      -0.085,
      0.052,
      -0.085,
      0.053,
      -0.084,
      0.054,
      -0.084,
      0.055,
      -0.083,
      0.056,
      -0.082,
      0.055,
      -0.081,
      0.052,
      -0.081,
      0.047,
      -0.08,
      0.039,
      -0.079,
      0.028,
      -0.078,
      0.016,
      -0.078,
      2e-3,
      -0.078,
      -0.012,
      -0.077,
      -0.026,
      -0.076,
      -0.041,
      -0.075,
      -0.054,
      -0.073,
      -0.067,
      -0.071,
      -0.078,
      -0.072,
      -0.088,
      -0.074,
      -0.098,
      -0.078,
      -0.11,
      -0.082,
      -0.124,
      -0.086,
      -0.14,
      -0.088,
      -0.157,
      -0.089,
      -0.173,
      -0.09,
      -0.187,
      -0.092,
      -0.198,
      -0.095,
      -0.205,
      -0.099,
      -0.21,
      -0.104,
      -0.213,
      -0.109,
      -0.215,
      -0.115,
      -0.217,
      -0.119,
      -0.219,
      -0.124,
      -0.221,
      -0.127,
      -0.222,
      -0.13,
      -0.223,
      -0.133,
      -0.223,
      -0.134,
      -0.221,
      -0.134,
      -0.218,
      -0.132,
      -0.212,
      -0.128,
      -0.202,
      -0.122,
      -0.189,
      -0.114,
      -0.172,
      -0.104,
      -0.153,
      -0.094,
      -0.134,
      -0.082,
      -0.116,
      -0.069,
      -0.102,
      -0.055,
      -0.093,
      -0.039,
      -0.088,
      -0.021,
      -0.087,
      -4e-3,
      -0.088,
      0.011,
      -0.088,
      0.023,
      -0.087,
      0.03,
      -0.08,
      0.031,
      -0.07,
      0.027,
      -0.055,
      0.019,
      -0.039,
      0.012,
      -0.023,
      5e-3,
      -0.012,
      1e-3,
      -4e-3
    ],
    leap: [
      0,
      0,
      4e-3,
      -0.011,
      0.01,
      -0.025,
      0.018,
      -0.042,
      0.026,
      -0.057,
      0.033,
      -0.065,
      0.038,
      -0.067,
      0.04,
      -0.06,
      0.039,
      -0.044,
      0.036,
      -0.021,
      0.028,
      7e-3,
      0.017,
      0.041,
      0,
      0.079,
      -0.022,
      0.119,
      -0.05,
      0.156,
      -0.084,
      0.194,
      -0.121,
      0.229,
      -0.161,
      0.261,
      -0.207,
      0.292,
      -0.254,
      0.32,
      -0.302,
      0.344,
      -0.348,
      0.366,
      -0.391,
      0.386,
      -0.425,
      0.406,
      -0.456,
      0.427,
      -0.486,
      0.445,
      -0.519,
      0.458,
      -0.556,
      0.463,
      -0.589,
      0.458,
      -0.621,
      0.444,
      -0.641,
      0.428,
      -0.648,
      0.416,
      -0.643,
      0.408,
      -0.633,
      0.405,
      -0.617,
      0.408,
      -0.602,
      0.411,
      -0.59,
      0.414,
      -0.58,
      0.415,
      -0.572,
      0.416,
      -0.566,
      0.416,
      -0.562,
      0.416,
      -0.56,
      0.415,
      -0.559,
      0.415,
      -0.56,
      0.414,
      -0.562,
      0.415,
      -0.567,
      0.416,
      -0.573,
      0.419,
      -0.581,
      0.425,
      -0.589,
      0.433,
      -0.597,
      0.445,
      -0.604,
      0.46,
      -0.61,
      0.48,
      -0.615,
      0.504,
      -0.617,
      0.533,
      -0.618,
      0.567,
      -0.617,
      0.603,
      -0.616,
      0.642,
      -0.615,
      0.682,
      -0.615,
      0.721,
      -0.614,
      0.76,
      -0.614,
      0.796,
      -0.614,
      0.83,
      -0.614,
      0.862,
      -0.615,
      0.892,
      -0.619,
      0.92,
      -0.625,
      0.948,
      -0.633,
      0.974,
      -0.642,
      1,
      -0.648,
      1.025,
      -0.649,
      1.051,
      -0.644,
      1.076,
      -0.638,
      1.097,
      -0.631,
      1.112
    ],
    sweep: [
      0,
      0,
      6e-3,
      1e-3,
      0.017,
      3e-3,
      0.035,
      7e-3,
      0.062,
      0.014,
      0.094,
      0.025,
      0.128,
      0.041,
      0.163,
      0.065,
      0.195,
      0.096,
      0.222,
      0.135,
      0.239,
      0.184,
      0.244,
      0.237,
      0.236,
      0.291,
      0.215,
      0.343,
      0.182,
      0.387,
      0.144,
      0.418,
      0.106,
      0.434,
      0.072,
      0.437,
      0.045,
      0.429,
      0.025,
      0.414,
      0.016,
      0.397,
      0.015,
      0.38,
      0.019,
      0.367,
      0.026,
      0.36,
      0.028,
      0.361,
      0.023,
      0.368,
      0.011,
      0.378,
      -4e-3,
      0.385,
      -0.015,
      0.388,
      -0.015,
      0.389,
      -4e-3,
      0.389,
      0.017,
      0.391,
      0.042,
      0.398,
      0.066,
      0.408,
      0.086,
      0.418,
      0.103,
      0.427,
      0.118,
      0.435,
      0.131,
      0.441,
      0.14,
      0.447,
      0.145,
      0.449,
      0.148,
      0.451,
      0.149,
      0.45,
      0.151,
      0.445,
      0.154,
      0.435,
      0.159,
      0.419,
      0.165,
      0.398,
      0.172,
      0.373,
      0.179,
      0.345,
      0.184,
      0.317,
      0.188,
      0.29,
      0.188,
      0.265,
      0.184,
      0.243,
      0.177,
      0.223,
      0.165,
      0.206,
      0.151,
      0.192,
      0.133,
      0.178,
      0.113,
      0.164,
      0.092,
      0.147,
      0.071,
      0.126,
      0.053,
      0.1,
      0.037,
      0.073,
      0.024,
      0.046,
      0.013,
      0.021,
      5e-3,
      -1e-3,
      -2e-3,
      -0.018,
      -6e-3,
      -0.03,
      -8e-3,
      -0.039,
      -9e-3,
      -0.044,
      -8e-3,
      -0.045,
      -6e-3,
      -0.044,
      -4e-3,
      -0.041,
      -3e-3,
      -0.035,
      -1e-3,
      -0.029,
      0,
      -0.022,
      0,
      -0.014,
      -1e-3,
      -9e-3,
      -1e-3,
      -4e-3
    ],
    slash: [
      0,
      0,
      -1e-3,
      1e-3,
      -3e-3,
      2e-3,
      -7e-3,
      3e-3,
      -0.013,
      5e-3,
      -0.021,
      6e-3,
      -0.031,
      8e-3,
      -0.044,
      9e-3,
      -0.059,
      0.011,
      -0.076,
      0.013,
      -0.095,
      0.016,
      -0.114,
      0.019,
      -0.131,
      0.024,
      -0.147,
      0.029,
      -0.159,
      0.035,
      -0.168,
      0.042,
      -0.175,
      0.051,
      -0.182,
      0.06,
      -0.187,
      0.071,
      -0.193,
      0.083,
      -0.197,
      0.094,
      -0.201,
      0.103,
      -0.204,
      0.111,
      -0.208,
      0.118,
      -0.213,
      0.124,
      -0.218,
      0.13,
      -0.225,
      0.136,
      -0.232,
      0.143,
      -0.238,
      0.151,
      -0.242,
      0.16,
      -0.244,
      0.167,
      -0.242,
      0.171,
      -0.234,
      0.171,
      -0.219,
      0.167,
      -0.199,
      0.161,
      -0.173,
      0.153,
      -0.145,
      0.147,
      -0.117,
      0.144,
      -0.092,
      0.145,
      -0.071,
      0.152,
      -0.055,
      0.164,
      -0.044,
      0.179,
      -0.037,
      0.194,
      -0.034,
      0.206,
      -0.033,
      0.216,
      -0.032,
      0.222,
      -0.032,
      0.224,
      -0.032,
      0.222,
      -0.032,
      0.216,
      -0.033,
      0.207,
      -0.033,
      0.195,
      -0.034,
      0.182,
      -0.034,
      0.167,
      -0.034,
      0.151,
      -0.033,
      0.136,
      -0.031,
      0.121,
      -0.027,
      0.107,
      -0.023,
      0.094,
      -0.019,
      0.082,
      -0.015,
      0.071,
      -0.011,
      0.06,
      -7e-3,
      0.049,
      -4e-3,
      0.038,
      -2e-3,
      0.029,
      0,
      0.02,
      1e-3,
      0.012,
      2e-3,
      7e-3,
      2e-3,
      3e-3
    ],
    thrust: [
      0,
      0,
      0,
      0.03,
      1e-3,
      0.075,
      6e-3,
      0.136,
      0.015,
      0.202,
      0.029,
      0.271,
      0.046,
      0.338,
      0.064,
      0.402,
      0.08,
      0.462,
      0.092,
      0.519,
      0.1,
      0.577,
      0.104,
      0.637,
      0.104,
      0.702,
      0.101,
      0.771,
      0.098,
      0.847,
      0.095,
      0.927,
      0.094,
      1.009,
      0.092,
      1.088,
      0.09,
      1.159,
      0.088,
      1.221,
      0.086,
      1.271,
      0.082,
      1.309,
      0.078,
      1.336,
      0.073,
      1.354,
      0.067,
      1.364,
      0.061,
      1.366,
      0.054,
      1.362,
      0.048,
      1.354,
      0.041,
      1.344,
      0.035,
      1.336,
      0.028,
      1.331,
      0.023,
      1.328,
      0.02,
      1.328,
      0.021,
      1.326,
      0.027,
      1.323,
      0.039,
      1.315,
      0.056,
      1.306,
      0.077,
      1.295,
      0.098,
      1.285,
      0.117,
      1.277,
      0.135,
      1.271,
      0.149,
      1.265,
      0.16,
      1.261,
      0.169,
      1.257,
      0.176,
      1.252,
      0.181,
      1.248,
      0.185,
      1.242,
      0.189,
      1.232,
      0.193,
      1.218,
      0.196,
      1.2,
      0.198,
      1.179,
      0.199,
      1.156,
      0.201,
      1.13,
      0.203,
      1.101,
      0.205,
      1.068,
      0.212,
      1.028,
      0.223,
      0.98,
      0.239,
      0.925,
      0.26,
      0.862,
      0.28,
      0.808,
      0.296,
      0.766
    ],
    jump: [
      0,
      0,
      6e-3,
      0.034,
      5e-3,
      0.079,
      -2e-3,
      0.134,
      -0.024,
      0.186,
      -0.057,
      0.229,
      -0.094,
      0.26,
      -0.132,
      0.276,
      -0.167,
      0.279,
      -0.194,
      0.271,
      -0.213,
      0.257,
      -0.223,
      0.239,
      -0.224,
      0.222,
      -0.219,
      0.209,
      -0.213,
      0.202,
      -0.21,
      0.203,
      -0.216,
      0.211,
      -0.228,
      0.22,
      -0.243,
      0.227,
      -0.254,
      0.231,
      -0.254,
      0.231,
      -0.242,
      0.231,
      -0.222,
      0.233,
      -0.197,
      0.24,
      -0.173,
      0.25,
      -0.153,
      0.261,
      -0.135,
      0.27,
      -0.12,
      0.277,
      -0.108,
      0.284,
      -0.099,
      0.289,
      -0.094,
      0.292,
      -0.091,
      0.293,
      -0.09,
      0.292,
      -0.088,
      0.287,
      -0.085,
      0.277,
      -0.08,
      0.262,
      -0.073,
      0.24,
      -0.067,
      0.215,
      -0.06,
      0.187,
      -0.055,
      0.159,
      -0.051,
      0.132,
      -0.051,
      0.108,
      -0.055,
      0.085,
      -0.062,
      0.066,
      -0.073,
      0.049,
      -0.088,
      0.034,
      -0.106,
      0.021,
      -0.126,
      6e-3,
      -0.147,
      -0.011,
      -0.167,
      -0.032,
      -0.184,
      -0.051,
      -0.195,
      -0.067
    ],
    hit: [
      0,
      0,
      1e-3,
      -1e-3,
      2e-3,
      -6e-3,
      4e-3,
      -0.019,
      8e-3,
      -0.041,
      0.012,
      -0.07,
      0.015,
      -0.099,
      0.017,
      -0.124,
      0.018,
      -0.139,
      0.018,
      -0.141,
      0.017,
      -0.136,
      0.017,
      -0.125,
      0.017,
      -0.112,
      0.018,
      -0.098,
      0.02,
      -0.083,
      0.021,
      -0.068,
      0.022,
      -0.054,
      0.023,
      -0.04,
      0.024,
      -0.028,
      0.024,
      -0.017,
      0.024,
      -9e-3,
      0.023,
      -3e-3,
      0.021,
      1e-3,
      0.019,
      3e-3,
      0.017,
      4e-3,
      0.014,
      4e-3,
      0.011,
      3e-3,
      9e-3,
      3e-3,
      7e-3,
      2e-3,
      5e-3,
      2e-3,
      3e-3,
      2e-3,
      1e-3,
      2e-3,
      0,
      2e-3,
      -1e-3,
      1e-3,
      -1e-3,
      1e-3,
      -1e-3,
      1e-3,
      -1e-3,
      0,
      -1e-3,
      0
    ],
    back: [
      0,
      0,
      4e-3,
      -0.011,
      0.01,
      -0.028,
      0.017,
      -0.049,
      0.025,
      -0.075,
      0.03,
      -0.099,
      0.032,
      -0.122,
      0.032,
      -0.144,
      0.029,
      -0.168,
      0.024,
      -0.193,
      0.017,
      -0.221,
      8e-3,
      -0.253,
      -2e-3,
      -0.29,
      -0.012,
      -0.331,
      -0.022,
      -0.377,
      -0.03,
      -0.423,
      -0.036,
      -0.47,
      -0.041,
      -0.515,
      -0.044,
      -0.557,
      -0.045,
      -0.596,
      -0.044,
      -0.631,
      -0.041,
      -0.662,
      -0.037,
      -0.689,
      -0.031,
      -0.715,
      -0.024,
      -0.739,
      -0.017,
      -0.764,
      -0.011,
      -0.783,
      -6e-3,
      -0.799
    ],
    down: [
      0,
      0,
      -2e-3,
      -2e-3,
      -6e-3,
      -5e-3,
      -0.01,
      -0.01,
      -0.013,
      -0.018,
      -0.016,
      -0.024,
      -0.017,
      -0.029,
      -0.016,
      -0.031,
      -0.014,
      -0.032,
      -9e-3,
      -0.035,
      -3e-3,
      -0.05,
      1e-3,
      -0.083,
      5e-3,
      -0.134,
      7e-3,
      -0.2,
      8e-3,
      -0.277,
      8e-3,
      -0.354,
      8e-3,
      -0.427,
      8e-3,
      -0.495,
      7e-3,
      -0.557,
      4e-3,
      -0.615,
      -1e-3,
      -0.67,
      -7e-3,
      -0.723,
      -0.014,
      -0.776,
      -0.022,
      -0.831,
      -0.031,
      -0.889,
      -0.04,
      -0.952,
      -0.049,
      -1.018,
      -0.058,
      -1.082,
      -0.067,
      -1.135,
      -0.076,
      -1.174,
      -0.082,
      -1.198,
      -0.086,
      -1.209,
      -0.086,
      -1.213,
      -0.084,
      -1.216,
      -0.079,
      -1.224,
      -0.073,
      -1.235,
      -0.067,
      -1.247,
      -0.059,
      -1.258,
      -0.05,
      -1.267,
      -0.04,
      -1.274,
      -0.029,
      -1.278,
      -0.019,
      -1.279,
      -8e-3,
      -1.278,
      3e-3,
      -1.274,
      0.013,
      -1.269,
      0.022,
      -1.262,
      0.03,
      -1.254,
      0.036,
      -1.245,
      0.04,
      -1.236,
      0.042,
      -1.225,
      0.044,
      -1.213,
      0.045,
      -1.202,
      0.046,
      -1.19,
      0.046,
      -1.179,
      0.047,
      -1.171,
      0.047,
      -1.165,
      0.046,
      -1.161,
      0.046,
      -1.159,
      0.045,
      -1.159,
      0.045,
      -1.161,
      0.044,
      -1.164,
      0.044,
      -1.168,
      0.045,
      -1.171,
      0.046,
      -1.173,
      0.049,
      -1.174,
      0.052,
      -1.174,
      0.054,
      -1.173,
      0.057,
      -1.172,
      0.059,
      -1.171,
      0.061,
      -1.17,
      0.062,
      -1.169,
      0.063,
      -1.168,
      0.062,
      -1.167,
      0.061,
      -1.167,
      0.06,
      -1.167,
      0.059,
      -1.168,
      0.058,
      -1.168
    ],
    up: [
      0,
      0,
      0,
      -2e-3,
      2e-3,
      -7e-3,
      4e-3,
      -0.013,
      8e-3,
      -0.02,
      0.013,
      -0.029,
      0.019,
      -0.038,
      0.026,
      -0.048,
      0.032,
      -0.058,
      0.038,
      -0.068,
      0.044,
      -0.078,
      0.05,
      -0.088,
      0.056,
      -0.097,
      0.062,
      -0.105,
      0.068,
      -0.111,
      0.075,
      -0.115,
      0.082,
      -0.116,
      0.089,
      -0.116,
      0.096,
      -0.114,
      0.103,
      -0.11,
      0.111,
      -0.107,
      0.118,
      -0.103,
      0.125,
      -0.099,
      0.132,
      -0.094,
      0.14,
      -0.089,
      0.148,
      -0.083,
      0.156,
      -0.075,
      0.164,
      -0.065,
      0.17,
      -0.054,
      0.175,
      -0.04,
      0.178,
      -0.023,
      0.179,
      -3e-3,
      0.18,
      0.019,
      0.182,
      0.044,
      0.184,
      0.072,
      0.186,
      0.102,
      0.189,
      0.134,
      0.193,
      0.169,
      0.197,
      0.207,
      0.202,
      0.247,
      0.207,
      0.29,
      0.213,
      0.335,
      0.22,
      0.383,
      0.228,
      0.433,
      0.237,
      0.482,
      0.245,
      0.531,
      0.253,
      0.576,
      0.261,
      0.617,
      0.267,
      0.653,
      0.271,
      0.684,
      0.275,
      0.71,
      0.278,
      0.731,
      0.281,
      0.751,
      0.283,
      0.768,
      0.284,
      0.784,
      0.284,
      0.8,
      0.283,
      0.816,
      0.282,
      0.831,
      0.279,
      0.846,
      0.277,
      0.86,
      0.274,
      0.872,
      0.272,
      0.884,
      0.27,
      0.895,
      0.269,
      0.905,
      0.268,
      0.916,
      0.268,
      0.926,
      0.269,
      0.936,
      0.27,
      0.945,
      0.272,
      0.954,
      0.273,
      0.963,
      0.274,
      0.972,
      0.276,
      0.982,
      0.277,
      0.992,
      0.279,
      1.004,
      0.28,
      1.016,
      0.282,
      1.03,
      0.284,
      1.045,
      0.286,
      1.061,
      0.287,
      1.077,
      0.288,
      1.093,
      0.29,
      1.11,
      0.29,
      1.125,
      0.291,
      1.14,
      0.291,
      1.153,
      0.289,
      1.164,
      0.287,
      1.175,
      0.283,
      1.185,
      0.278,
      1.194,
      0.274,
      1.203,
      0.271,
      1.21,
      0.269,
      1.215
    ],
    fall: [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      1e-3,
      0,
      1e-3,
      0,
      1e-3,
      1e-3,
      1e-3,
      1e-3,
      0,
      2e-3,
      -2e-3,
      3e-3,
      -8e-3,
      3e-3,
      -0.019,
      3e-3,
      -0.039,
      3e-3,
      -0.067,
      1e-3,
      -0.103,
      -1e-3,
      -0.143,
      -3e-3,
      -0.184,
      -5e-3,
      -0.223,
      -7e-3,
      -0.256,
      -9e-3,
      -0.284,
      -0.01,
      -0.306,
      -0.012,
      -0.324,
      -0.014,
      -0.342,
      -0.016,
      -0.36,
      -0.018,
      -0.379,
      -0.021,
      -0.4,
      -0.023,
      -0.422,
      -0.025,
      -0.446,
      -0.027,
      -0.474,
      -0.03,
      -0.507,
      -0.033,
      -0.545,
      -0.036,
      -0.587,
      -0.039,
      -0.637,
      -0.043,
      -0.696,
      -0.046,
      -0.765,
      -0.05,
      -0.839,
      -0.054,
      -0.925,
      -0.058,
      -1.007,
      -0.061,
      -1.076,
      -0.064,
      -1.134,
      -0.066,
      -1.185,
      -0.069,
      -1.226,
      -0.071,
      -1.263,
      -0.074,
      -1.295,
      -0.076,
      -1.32,
      -0.077,
      -1.338,
      -0.078,
      -1.345,
      -0.079,
      -1.348,
      -0.078,
      -1.347,
      -0.078,
      -1.344,
      -0.078,
      -1.338,
      -0.078,
      -1.329,
      -0.079,
      -1.319,
      -0.08,
      -1.309,
      -0.083,
      -1.299,
      -0.085,
      -1.291,
      -0.087,
      -1.284,
      -0.089,
      -1.28,
      -0.09,
      -1.278,
      -0.091,
      -1.277,
      -0.092,
      -1.277,
      -0.092,
      -1.277,
      -0.091,
      -1.277,
      -0.091,
      -1.276,
      -0.091,
      -1.276,
      -0.09,
      -1.276,
      -0.089,
      -1.276,
      -0.089,
      -1.276,
      -0.088,
      -1.276
    ]
  }
};

// project:scripts/body.ts
var RATE = 30;
var Body = class {
  constructor(entity, figure, size, radius, tall) {
    this.entity = entity;
    this.figure = figure;
    this.size = size;
    this.radius = radius;
    this.tall = tall;
    const c = entity.controller3D;
    if (c) [c.enabled, c.acceleration, c.gravity, c.maxFallSpeed] = [false, 0, 0, 60];
    this.read();
    this.yaw = entity.transform3D?.yaw ?? 0;
  }
  entity;
  figure;
  size;
  radius;
  tall;
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  /** What it walks with. */
  vx = 0;
  vz = 0;
  /** What a blow gave it. That dies away. */
  kx = 0;
  kz = 0;
  /** How fast it rises. */
  vy = 0;
  gravity = 24;
  ground = true;
  /** The movement that plays, how far it is in it, and how fast. */
  clip = "";
  at = 0;
  rate = 1;
  /** Whether the movement itself carries it over the ground. */
  rooted = false;
  /** Steps for which it stands still because a blow landed. */
  still = 0;
  /** Pressed aside by somebody who stands too near, in metres. */
  asideX = 0;
  asideZ = 0;
  /** Steps in which the floor is not asked: it has just jumped. */
  rising = 0;
  /** Where it is after the last step. */
  read() {
    const [me, c] = [this.entity.transform3D, this.entity.controller3D];
    if (!me) return;
    [this.x, this.y, this.z] = [me.x, me.y, me.z];
    if (this.rising > 0) {
      if (this.still <= 0) this.rising -= 1;
    } else if (c) this.ground = c.grounded;
    if (this.ground && this.vy < 0) this.vy = 0;
  }
  put(x, y, z, yaw) {
    this.entity.teleport(x, y, z);
    [this.x, this.y, this.z, this.yaw] = [x, y, z, yaw];
    [this.vx, this.vz, this.kx, this.kz, this.vy] = [0, 0, 0, 0, 0];
    const me = this.entity.transform3D;
    if (me) me.yaw = yaw;
  }
  /** Goes over to a movement and starts it from `from` seconds, also when it is that one already. */
  play(clip, rate = 1, blend = 0.12, from = 0) {
    const a = this.entity.animation;
    if (!a) return;
    a.blend = blend;
    if (a.clip === clip) this.entity.playAnimation(clip);
    else a.play(clip);
    a.time = from;
    [this.clip, this.at, this.rate, this.rooted] = [clip, from, rate, false];
    a.speed = rate;
  }
  /** The same for walking and standing: goes on when it plays already. */
  go(clip, rate = 1, blend = 0.16) {
    this.rate = rate;
    if (this.clip === clip) return;
    const a = this.entity.animation;
    if (!a) return;
    a.blend = blend;
    a.play(clip);
    [this.clip, this.at, this.rooted] = [clip, 0, false];
  }
  leap(speed) {
    [this.vy, this.ground, this.rising] = [speed, false, 4];
  }
  /** Forward and to the right, as it stands. */
  get aheadX() {
    return -math.sin(this.yaw);
  }
  get aheadZ() {
    return -math.cos(this.yaw);
  }
  /** How far it is to somebody, from skin to skin. */
  gap(other) {
    const [x, z] = [other.x - this.x, other.z - this.z];
    return math.sqrt(x * x + z * z) - this.radius - other.radius;
  }
  /** How far it would have to turn to look at a place. */
  off(x, z) {
    return wrap(math.atan2(this.x - x, this.z - z) - this.yaw);
  }
  /** The way that the movement goes between two of its moments, in metres to the right and ahead. */
  way(from, to) {
    const w = WAY[this.figure]?.[this.clip];
    if (!w) return [0, 0];
    const read = (t, k) => {
      const last = w.length / 2 - 1;
      const f = math.clamp(t * RATE, 0, last);
      const i = Math.min(Math.floor(f), last - 1);
      return math.lerp(w[i * 2 + k] ?? 0, w[i * 2 + 2 + k] ?? 0, f - i) * this.size;
    };
    return [-(read(to, 0) - read(from, 0)), read(to, 1) - read(from, 1)];
  }
  /** Where it may be, as the place sees it: asked for every step before it is done, so that nobody trembles at a border. */
  keeps;
  /** Does the step: called once, after everything that this body decided. */
  move(dt) {
    const [c, a, me] = [this.entity.controller3D, this.entity.animation, this.entity.transform3D];
    if (!c || !a || !me) return;
    me.yaw = this.yaw;
    if (this.still > 0) {
      this.still -= 1;
      a.speed = 0;
      [c.velocityX, c.velocityY, c.velocityZ] = [0, 0, 0];
      return;
    }
    a.speed = this.rate;
    let [x, z] = [this.vx + this.kx, this.vz + this.kz];
    if (this.rooted) {
      const [side, on] = this.way(this.at, this.at + this.rate * dt);
      const [s, k] = [math.sin(this.yaw), math.cos(this.yaw)];
      x += (k * side - s * on) / dt;
      z += (-s * side - k * on) / dt;
    }
    this.at += this.rate * dt;
    const press = 0.3 / dt;
    x += this.asideX * press;
    z += this.asideZ * press;
    [this.asideX, this.asideZ] = [0, 0];
    if (this.keeps) {
      const own = long(x, z) * dt;
      const [tx, tz] = this.keeps(this.x + x * dt, this.z + z * dt);
      const [ox, oz] = [tx - this.x, tz - this.z];
      const far = long(ox, oz);
      const much = Math.min(1, Math.max(own, 0.12) / Math.max(far, 1e-4)) / dt;
      [x, z] = [ox * much, oz * much];
    }
    if (this.ground) this.vy = 0;
    else this.vy = Math.max(this.vy - this.gravity * dt, -26);
    [c.velocityX, c.velocityY, c.velocityZ] = [x, this.ground ? -4 : this.vy, z];
    const less2 = 1 - soft(7, dt);
    this.kx *= less2;
    this.kz *= less2;
  }
};
function apart(a, b, share) {
  if (a.y > b.y + b.tall * 0.8 || b.y > a.y + a.tall * 0.8) return;
  let [x, z] = [b.x - a.x, b.z - a.z];
  let far = math.sqrt(x * x + z * z);
  const want = a.radius + b.radius;
  if (far >= want) return;
  if (far < 0.01) [x, z, far] = [math.sin(a.yaw + PI / 2), math.cos(a.yaw + PI / 2), 1];
  const by = want - far;
  a.asideX -= x / far * by * share;
  a.asideZ -= z / far * by * share;
  b.asideX += x / far * by * (1 - share);
  b.asideZ += z / far * by * (1 - share);
}

// project:scripts/thin.ts
var ThinThings = class {
  all = [];
  constructor() {
    for (const e of world.withTag("thin")) {
      const t = e.transform3D;
      if (!t) continue;
      const [x, z] = [t.x, t.z];
      const had = this.all.find((o) => Math.abs(o.x - x) < 0.01 && Math.abs(o.z - z) < 0.01);
      if (had) had.parts.push(e);
      else {
        const [w, d] = e.name.startsWith("Shelter") ? [3.3, 1.1] : e.name.startsWith("Stop name") ? [1, 0.05] : e.name.startsWith("Clipped") || e.name.startsWith("Palm") ? [0.28, 0.28] : [0.1, 0.1];
        this.all.push({ parts: [e], x, z, w, d, away: false });
      }
    }
  }
  /** From the camera to him, and to whom he means. */
  update(x, z, toX, toZ, foe) {
    for (const o of this.all) {
      const near = Math.abs(o.x - x) < 12 && Math.abs(o.z - z) < 12;
      if (!near && !o.away) continue;
      const room = o.away ? 0.55 : 0.3;
      const away = near && (this.between(o, x, z, toX, toZ, room) || foe !== void 0 && this.between(o, x, z, foe.x, foe.z, room));
      if (away === o.away) continue;
      o.away = away;
      for (const e of o.parts) if (e.mesh) e.mesh.visible = !away;
    }
  }
  /** Whether the line meets the thing, with so much room round it. The last part of the line is his own place. */
  between(o, x, z, toX, toZ, room) {
    let [from, to] = [0, 0.86];
    for (const [a, b, half] of [
      [x - o.x, toX - x, o.w + room],
      [z - o.z, toZ - z, o.d + room]
    ]) {
      if (Math.abs(b) < 1e-4) {
        if (Math.abs(a) > half) return false;
        continue;
      }
      const [p, q] = [(-half - a) / b, (half - a) / b];
      from = Math.max(from, Math.min(p, q));
      to = Math.min(to, Math.max(p, q));
    }
    return from < to;
  }
};

// project:scripts/eye.ts
var WALLS = 1;
var LOWEST = -0.5;
var HIGHEST = 1.05;
var STEEP = 1.1;
var TIGHT = 2.8;
var LEANS = [0.2, 0.5, 0.8, 1.1, 1.4];
function view(from, to, fov, then, much = 0) {
  const mix = (a, b) => a + ((b ?? a) - a) * much;
  const [x, y, z] = [mix(from[0], then?.[0][0]), mix(from[1], then?.[0][1]), mix(from[2], then?.[0][2])];
  const [tx, ty, tz] = [mix(to[0], then?.[1][0]), mix(to[1], then?.[1][1]), mix(to[2], then?.[1][2])];
  return { x, y, z, yaw: bearing(tx - x, tz - z), pitch: math.atan2(y - ty, long(tx - x, tz - z)), fov: mix(fov, then?.[2]) };
}
var Eye = class {
  constructor(entity, camera, field) {
    this.entity = entity;
    this.camera = camera;
    this.field = field;
  }
  entity;
  camera;
  field;
  yaw = 0;
  pitch = 0.2;
  /** How far it is away, and how far it wants to be. */
  far = 4.4;
  /** Set by a scene: a place that it should look at, and how much. */
  watch;
  /** Something that is about to happen: it turns there by itself, unless the player turns it. */
  glance;
  /** A view that stands still, behind a page: where it is, and which way it looks. */
  still;
  /** A street between two rows of houses along x: from this z to that one it stays in it, and does not go under their arches. */
  street;
  /** Added to the distance: a boss is big. */
  back = 0;
  /** The opening of the view, in radians. */
  fov = 0.9;
  wide = 0;
  /** With a wall at his back it goes up and looks down on him, instead of into his neck. */
  lift = 0;
  /** Beside which of his shoulders it stands in a fight, in radians, so that no wall is behind it. */
  lean = 0.2;
  asked = 0;
  x = 0;
  y = 0;
  z = 0;
  /** Seconds since the player turned it by hand. */
  idle = 9;
  lockSide = 1;
  round;
  light = world.find("Light of the eye");
  thin = new ThinThings();
  /** The room is round: it stays inside the circle. */
  within(x, z, r) {
    this.round = { x, z, r };
  }
  /** Behind him at once, for the beginning and after a scene. */
  settle(yaw, pitch = 0.18) {
    const h = this.field.hero;
    [this.yaw, this.pitch, this.x, this.y, this.z, this.idle] = [yaw, pitch, h.x, h.y + 1.5, h.z, 9];
    this.show(this.far);
  }
  /** The view opens for a moment, as if the air were pulled away. */
  push(much) {
    this.wide = Math.max(this.wide, much);
  }
  /** Whether something can be seen in the picture, and on which side it is when it cannot: -1 left, 1 right, 0 in view. */
  side(x, z) {
    const back = this.far;
    const [cx, cz] = [this.x + math.sin(this.yaw) * back, this.z + math.cos(this.yaw) * back];
    const off = wrap(bearing(x - cx, z - cz) - this.yaw);
    return Math.abs(off) < 0.62 ? 0 : off > 0 ? -1 : 1;
  }
  update(dt) {
    const { hero, locked, pad, foes, fighting } = this.field;
    if (this.still) {
      const s = this.still;
      [this.yaw, this.pitch, this.fov, this.wide] = [s.yaw, s.pitch, s.fov, 0];
      this.lift = 0;
      const k = math.cos(s.pitch);
      [this.x, this.y, this.z] = [s.x - math.sin(s.yaw) * k, s.y - math.sin(s.pitch), s.z - math.cos(s.yaw) * k];
      this.show(1);
      return;
    }
    const looked = Math.abs(pad.lookX) + Math.abs(pad.lookY) > 0.02;
    this.idle = looked ? 0 : this.idle + dt;
    this.yaw = wrap(this.yaw - pad.lookX * PI / 180);
    this.pitch = math.clamp(this.pitch - pad.lookY * PI / 180, LOWEST, HIGHEST);
    const speed = long(hero.vx, hero.vz);
    let [tx, ty, tz] = [hero.x + math.cos(this.yaw) * 0.22, hero.y + 1.5, hero.z - math.sin(this.yaw) * 0.22];
    let want = 4.2;
    if (locked) {
      const [x, z] = [locked.x - hero.x, locked.z - hero.z];
      const gap = Math.max(0.1, long(x, z));
      const on = Math.min(gap * 0.42, 2.6) * math.clamp((this.far - 1.5) / 2.7, 0, 1);
      tx += x / gap * on;
      tz += z / gap * on;
      ty = math.lerp(ty, (hero.y + locked.y) / 2 + locked.tall * 0.62, 0.5);
      want = math.clamp(4.3 + gap * 0.3 + locked.tall * 0.35, 4.6, 8.2);
      const to = bearing(x, z);
      const off = wrap(this.yaw - to);
      if (Math.abs(off) > 0.12) this.lockSide = off > 0 ? 1 : -1;
      const pull = this.idle > 0.5 ? soft(gap < 1.6 ? 2 : 4.6, dt) : 0;
      this.asked -= 1;
      if (this.asked <= 0) [this.asked, this.lean] = [8, this.open(to, want)];
      this.yaw = wrap(this.yaw + wrap(to + this.lean - this.yaw) * pull);
      const down = math.clamp(0.24 - (locked.y - hero.y) * 0.09, -0.1, 0.4);
      if (this.idle > 0.9) this.pitch += (down - this.pitch) * soft(2.2, dt);
    } else if (fighting) {
      let [sx, sz, all, widest] = [0, 0, 0, 0];
      for (const f of foes) {
        if (!f.solid) continue;
        const gap = hero.gap(f);
        if (gap > 14) continue;
        const heavy = (f.threat ? 3 : 1) / (1.5 + gap);
        sx += (f.x - hero.x) * heavy;
        sz += (f.z - hero.z) * heavy;
        all += heavy;
        widest = Math.max(widest, Math.min(gap, 9));
      }
      want = 4.7 + widest * 0.16;
      if (all > 0 && this.idle > 1.6 && long(sx, sz) > 0.3) {
        const off = wrap(bearing(sx, sz) - this.yaw);
        if (Math.abs(off) > 0.5) this.yaw = wrap(this.yaw + (off - Math.sign(off) * 0.5) * soft(1.5, dt));
      }
      if (this.idle > 2) this.pitch += (0.26 - this.pitch) * soft(0.8, dt);
      if (this.idle > 1.2 && this.far < TIGHT + 0.6) {
        const [one, other] = [this.room(want, this.pitch, this.yaw + 0.5), this.room(want, this.pitch, this.yaw - 0.5)];
        if (Math.abs(one - other) > 0.2) this.yaw = wrap(this.yaw + Math.sign(one - other) * soft(1.3, dt) * 0.8);
      }
    } else if (this.idle > 1 && speed > 1) {
      const off = wrap(bearing(hero.vx, hero.vz) - this.yaw);
      this.yaw = wrap(this.yaw + math.sin(off) * dt * 1.15 * Math.min(1, speed / 5));
      if (this.idle > 2.5) this.pitch += (0.17 - this.pitch) * soft(0.7, dt);
    }
    if (this.glance && this.idle > 0.5) {
      const off = wrap(bearing(this.glance.x - hero.x, this.glance.z - hero.z) - this.yaw);
      if (Math.abs(off) > 0.3) this.yaw = wrap(this.yaw + (off - Math.sign(off) * 0.3) * soft(4.2, dt));
    }
    if (this.watch) {
      const w = this.watch;
      const off = wrap(bearing(w.x - hero.x, w.z - hero.z) - this.yaw);
      this.yaw = wrap(this.yaw + off * soft(3 * w.much, dt));
      ty += (w.y - ty) * 0.3 * w.much;
    }
    want += this.back;
    if (this.street) tz = math.clamp(tz, this.street[0], this.street[1]);
    const near = hero.doing === "step" ? 24 : 15;
    this.x += (tx - this.x) * soft(near, dt);
    this.z += (tz - this.z) * soft(near, dt);
    this.y += (ty - this.y) * soft(hero.ground ? 9 : 5, dt);
    let free = this.room(want, this.pitch + this.lift);
    let most = 0;
    if (this.room(want, this.pitch) < TIGHT) {
      let best = 0;
      for (const up of [0.25, 0.5, 0.75, 1]) {
        if (this.pitch + up > STEEP) break;
        const is = this.room(want, this.pitch + up);
        if (is > best + 0.15) [best, most] = [is, up];
        if (is >= TIGHT) break;
      }
    }
    this.lift += (most - this.lift) * soft(most > this.lift ? 7 : 2.5, dt);
    free = Math.min(free, this.room(want, this.pitch + this.lift));
    this.wide = Math.max(this.wide, math.clamp((TIGHT - this.far) * 0.16, 0, 0.26));
    if (free < this.far) this.far += (free - this.far) * soft(26, dt);
    else this.far += (Math.min(free, want) - this.far) * soft(3.2, dt);
    this.wide += (0 - this.wide) * soft(5, dt);
    this.show(this.far);
    const [bx, , bz] = this.back3();
    this.thin.update(this.x + bx * this.far, this.z + bz * this.far, hero.x, hero.z, locked ?? foes.find((f) => f.solid && hero.gap(f) < 4));
  }
  /** Beside the line to whom he means: as near to it as there is room for a whole picture. Stays where it is as long as that is good. */
  open(to, want) {
    const enough = Math.min(want, 4);
    if (this.room(want, this.pitch, to + this.lean) >= enough && Math.sign(this.lean) === this.lockSide) return this.lean;
    let [best, most] = [this.lockSide * 0.2, 0];
    for (const off of LEANS) {
      for (const side of [this.lockSide, -this.lockSide]) {
        const is = this.room(want, this.pitch, to + side * off);
        if (is >= enough) return side * off;
        if (is > most + 0.4) [best, most] = [side * off, is];
      }
    }
    return best;
  }
  /** How far it can go back from where it looks at. */
  room(want, pitch, yaw = this.yaw) {
    const [cx, cy, cz] = this.back3(pitch, yaw);
    let free = want;
    const from = { x: this.x, y: this.y, z: this.z };
    for (const lean of [0, 0.09, -0.09]) {
      const [s2, k] = [math.sin(lean), math.cos(lean)];
      const way = { x: cx * k + cz * s2, y: cy, z: cz * k - cx * s2 };
      const hit = physics.raycast3D(from, way, { maxDistance: want + 0.4, mask: WALLS });
      if (hit) free = Math.min(free, Math.max(0.7, hit.distance - 0.35));
    }
    const s = this.street;
    if (s) {
      if (cz > 0.01) free = Math.min(free, Math.max(0.9, (s[1] + 0.15 - this.z) / cz));
      else if (cz < -0.01) free = Math.min(free, Math.max(0.9, (s[0] - 0.15 - this.z) / cz));
    }
    const r = this.round;
    if (r) {
      const [px, pz] = [this.x - r.x, this.z - r.z];
      const [a, b, c] = [cx * cx + cz * cz, px * cx + pz * cz, px * px + pz * pz - r.r * r.r];
      const d = b * b - a * c;
      if (a > 1e-4 && d > 0) free = Math.min(free, Math.max(0.7, (-b + math.sqrt(d)) / a));
    }
    return free;
  }
  back3(pitch = this.pitch + this.lift, yaw = this.yaw) {
    const k = math.cos(pitch);
    return [math.sin(yaw) * k, math.sin(pitch), math.cos(yaw) * k];
  }
  show(far) {
    const [me, cam] = [this.entity?.transform3D, this.camera?.camera3D];
    if (!me || !cam) return;
    const [x, y, z] = this.back3();
    [me.x, me.y, me.z] = [this.x, this.y, this.z];
    [cam.offsetX, cam.offsetY, cam.offsetZ] = [x * far, Math.max(y * far, 0.25 - this.y), z * far];
    cam.fovY = math.clamp(this.fov + this.wide, 0.3, 1.8);
    const l = this.light?.transform3D;
    if (l) [l.x, l.y, l.z] = [this.x + x * 1.6, this.y + 1.5, this.z + z * 1.6];
  }
  /** Where the camera itself is. */
  get place() {
    const [x, , z] = this.back3();
    return { x: this.x + x * (this.still ? 1 : this.far), z: this.z + z * (this.still ? 1 : this.far) };
  }
  /** The place at which it looks, for what is in the air there. */
  get middle() {
    const on = this.still ? 4 : 0.5;
    return { x: this.x - math.sin(this.yaw) * on, z: this.z - math.cos(this.yaw) * on };
  }
  /** Where a place of the world is in the picture, which is 960 wide and 540 high. What is not in it is put at the edge where one has to turn to. */
  picture(x, y, z) {
    const [px, py, deep] = this.spot(x, y, z);
    if (deep < 0.3) return { x: px < 480 ? 40 : 920, y: 300, out: true };
    const at = { x: math.clamp(px, 40, 920), y: math.clamp(py, 124, 380) };
    return { ...at, out: at.x !== px };
  }
  /** The same without the edge, and how far before the camera it is. */
  spot(x, y, z) {
    const [bx, by, bz] = this.back3();
    const [dx, dy, dz] = [x - this.x - bx * this.far, y - this.y - by * this.far, z - this.z - bz * this.far];
    const [s, k] = [math.sin(this.yaw), math.cos(this.yaw)];
    const deep = -(dx * bx + dy * by + dz * bz);
    const right = dx * k - dz * s;
    const up = -(dx * s + dz * k) * math.sin(this.pitch + this.lift) + dy * math.cos(this.pitch + this.lift);
    const half = math.clamp(this.fov + this.wide, 0.3, 1.8) / 2;
    const size = 270 * math.cos(half) / math.sin(half) / Math.max(0.3, Math.abs(deep));
    return [480 + right * size, 270 - up * size, deep];
  }
  /** Turns by itself towards somebody who has just been locked on. */
  meet(x, z) {
    const h = this.field.hero;
    this.lockSide = wrap(this.yaw - bearing(x - h.x, z - h.z)) >= 0 ? 1 : -1;
    this.idle = 9;
    this.yaw = turned(this.yaw, bearing(x - h.x, z - h.z), 0.12);
  }
};

// project:scripts/cards.ts
var CARDS = [
  {
    id: "clock",
    name: "The clock tower",
    x: 3.4,
    z: -252,
    eye: [4.6, 1.3, -272],
    at: [2.5, 13, -340],
    fov: 0.95,
    facts: ["It stands on the Place du 14 Janvier, at the end of the avenue.", "A paper of Tunis wrote that it looks like a huge rusty object."]
  },
  {
    id: "avenue",
    name: "Avenue Habib Bourguiba",
    x: -3.4,
    z: -150,
    eye: [0.4, 2.4, -136],
    at: [0, 3.2, 60],
    fov: 0.8,
    facts: ["60 metres wide. First it was the Promenade de la Marine.", "It once had four rows of ficus trees. Since 2001 there are two."]
  },
  {
    id: "lake",
    name: "Where the lake began",
    x: 3.2,
    z: 84,
    eye: [6, 2.6, 78],
    at: [-60, 2, 97],
    fov: 0.85,
    facts: ["Around 1855 the lake of Tunis reached as far as this crossing.", "There were holes full of mud here, and open sewers."]
  },
  {
    id: "metro",
    name: "The light metro, Ibn Rachiq",
    x: -106.4,
    z: 86.6,
    eye: [-101.5, 1.7, 94.3],
    at: [-126, 2, 90.4],
    fov: 0.9,
    facts: ["The first line opened on 13 October 1985. Today there are six.", "Lines 2, 3, 4 and 5 stop here."]
  },
  {
    id: "theatre",
    name: "The municipal theatre",
    x: 11.6,
    z: 137.4,
    eye: [6, 1.7, 146],
    at: [44, 8.2, 153.5],
    fov: 0.95,
    facts: ["It opened on 20 November 1902, in the style called Art Nouveau.", "1,350 people can sit in it."]
  },
  {
    id: "cathedral",
    name: "Cathedral and Ibn Khaldun",
    x: 4,
    z: 292,
    eye: [10, 1.6, 296],
    at: [-46, 11, 306],
    fov: 0.95,
    facts: ["The cathedral of Saint Vincent de Paul opened in 1897.", "Ibn Khaldun, the historian, was born in Tunis in 1332."]
  },
  {
    id: "gate",
    name: "Bab el Bhar, the gate of the sea",
    x: -4,
    z: 574,
    eye: [-5, 1.6, 584],
    at: [-9.6, 5, 611],
    fov: 0.9,
    facts: ["Once the shore was not far from it. Behind it the Medina begins.", "The French called it Porte de France."]
  }
];
var has = (id) => String(vars.get("cards")).split(" ").includes(id);
var owned = () => CARDS.filter((c) => has(c.id));
function edge(card, much) {
  const a = Math.round(much * 255);
  for (let i = 1; i < 5; i += 1) {
    const s = world.find(`Card edge ${i}`)?.sprite;
    if (s) [s.visible, s.tint] = [much > 0.01, (4143048192 | a) >>> 0];
  }
  for (const [name, text] of [
    ["Card name", card?.name ?? ""],
    ["Card where", "Tunis"]
  ]) {
    const t = world.find(name)?.text2D;
    if (t) [t.visible, t.text, t.tint, t.shadow] = [much > 0.01, text || " ", (707010815 & (4294967040 | a)) >>> 0, 0];
  }
}
function* shows(card, eye, say) {
  if (!has(card.id)) vars.set("cards", `${String(vars.get("cards"))} ${card.id}`.trim());
  audio.play("take", { volume: 0.5, pitch: 1.5 });
  world.look.fadeColor = 4294967295;
  for (let i = 0; i < card.facts.length; i += 1) {
    say(card.facts[i] ?? "");
    for (let t = 0; t < 5.2; t += 1 / 60) {
      const all = i * 5.2 + t;
      eye.still = view([card.eye[0] + all * 0.03, card.eye[1], card.eye[2]], card.at, card.fov - all * 4e-3);
      world.look.fade = i === 0 ? 1 - smooth(t / 0.5) : 0;
      edge(card, 1);
      yield;
      if (t > 0.5 && (pressed("use") || pressed("light") || pressed("jump"))) break;
    }
  }
  edge(void 0, 0);
  world.look.fade = 0;
  eye.still = void 0;
}

// project:scripts/floor.ts
function floorAt(x, z, near) {
  const from = near.y + 0.9;
  const hit = physics.raycast3D({ x, y: from, z }, { x: 0, y: -1, z: 0 }, { maxDistance: 9, mask: 1 });
  if (hit && hit.distance > 0.02) return Math.max(from - hit.distance, 0.05);
  return near.y > 0.5 && near.ground ? near.y : 0.05;
}
var TURNS = [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, 2.2, -2.2, 3.1];
function reach(near, x, z, wide) {
  const [dx, dz] = [x - near.x, z - near.z];
  const far = long(dx, dz);
  if (far < 0.01) return 0;
  const [ux, uz] = [dx / far, dz / far];
  let is = far;
  for (const side of [0, 0.3, -0.3]) {
    const from = { x: near.x - uz * side, y: near.y + 0.9, z: near.z + ux * side };
    const hit = physics.raycast3D(from, { x: ux, y: 0, z: uz }, { maxDistance: far + wide, mask: 1 });
    if (hit && hit.distance > 0.02) is = Math.min(is, hit.distance - wide);
  }
  return Math.max(0, is);
}
function clearPlace(near, yaw, far, wide, keeps) {
  let best = [near.x, near.z];
  let most = 0;
  for (const turn of TURNS) {
    const [x, z] = keeps(near.x - math.sin(yaw + turn) * far, near.z - math.cos(yaw + turn) * far);
    const want = long(x - near.x, z - near.z);
    const is = reach(near, x, z, wide);
    if (is >= want && want > far * 0.7) return [x, z];
    if (is > most) [most, best] = [is, [near.x + (x - near.x) / want * is, near.z + (z - near.z) / want * is]];
  }
  return best;
}

// project:scripts/fx.ts
function some(name) {
  const all = [];
  for (let i = 1; i < 20; i += 1) {
    const e = world.find(`${name} ${i}`);
    if (!e) break;
    all.push(e);
  }
  return all;
}
var AWAY = -80;
var Effects = class {
  pools = /* @__PURE__ */ new Map();
  rings = [];
  lamps = [];
  tail = world.find("Streak");
  /** Which way the camera looks: cards of light turn to it. */
  face = 0;
  take(name) {
    let p = this.pools.get(name);
    if (!p) {
      p = { all: some(name), next: 0 };
      this.pools.set(name, p);
    }
    const e = p.all[p.next];
    p.next = p.all.length ? (p.next + 1) % p.all.length : 0;
    return e;
  }
  burst(name, x, y, z, count) {
    const e = this.take(name);
    e?.teleport(x, y, z);
    e?.burst(count);
  }
  /** Iron on iron, iron on glass. */
  sparks(x, y, z, count) {
    this.burst("Spark", x, y, z, count);
    this.flash(x, y, z, 4292452607, 1.8, 0.12);
  }
  /** What comes out of a figure of silt: water and mud. */
  silt(x, y, z, count) {
    this.burst("Silt", x, y, z, count);
  }
  /** Splinters of an echo. */
  glass(x, y, z, count) {
    this.burst("Glass", x, y, z, count);
  }
  dust(x, y, z, count) {
    this.burst("Dust", x, y + 0.05, z, count);
  }
  water(x, y, z, count) {
    this.burst("Water", x, y, z, count);
    if (count > 20) this.splash(x, y, z, count > 28 ? 1.5 : 1);
  }
  hurt(x, y, z) {
    this.burst("Spark", x, y, z, 10);
    this.flash(x, y, z, 4288315647, 0.9, 0.14);
  }
  /** The mark of a blow that has landed: a short star of light. */
  star(x, y, z, size, tint) {
    const e = this.take("Star");
    if (!e) return;
    this.last(this.rings, e, x, y, z, 0.17, size, 1, tint);
    const t = e.transform3D;
    if (t) t.yaw = this.face;
  }
  /** The lamp in the hand of mud burns for the next second and a half. */
  lamp(x, y, z) {
    world.effect("fx-lamp", { x, y, z });
  }
  /** It goes out for good. */
  outs(x, y, z) {
    world.effect("fx-lights-out", { x, y, z });
    this.flash(x, y, z, 4288303359, 2.4, 0.35);
  }
  /** Somebody pulls himself out over the edge of a hole. */
  climbs(x, y, z) {
    world.effect("fx-climb", { x, y, z });
  }
  /** Electricity that jumps. */
  arc(x, y, z, size = 1) {
    world.effect("fx-volt", { x, y, z }, { size });
    this.flash(x, y, z, 2630418431, 2.6, 0.16);
  }
  /** Water that something falls into. */
  splash(x, y, z, size = 1) {
    world.effect("fx-splash", { x, y, z }, { size });
  }
  /** Feet that push off hard, or land. */
  kicks(x, y, z, size = 1) {
    world.effect("fx-kick-up", { x, y: y + 0.05, z }, { size });
  }
  /** The chamber wakes round him. */
  awakens(x, y, z, size = 1) {
    world.effect("fx-awakens", { x, y, z }, { size });
  }
  /** A blow that lands, in the colour of what it meets. */
  hit(x, y, z, heavy, color) {
    world.effect(heavy ? "fx-hit-heavy" : "fx-hit-light", { x, y, z }, { color, size: heavy ? 0.85 : 1 });
    this.flash(x, y, z, 4292915455, heavy ? 0.8 : 0.4, heavy ? 0.12 : 0.08);
  }
  /** The arc of light of a heavy blow, turned as the bar goes. */
  slash(x, y, z, yaw, pitch, roll, size, color) {
    world.effect("fx-slash", { x, y, z }, { yaw, pitch, roll, size, color });
  }
  /** The spear of light of a thrust. */
  pierce(x, y, z, yaw, color) {
    world.effect("fx-pierce", { x, y, z }, { yaw, color });
  }
  /** What a blow knocks out of somebody flies on the way that the blow went. */
  sprays(x, y, z, yaw, blow, color) {
    const pitch = blow.kind === "launch" ? 0.95 : blow.kind === "slam" ? -0.7 : 0;
    world.effect("fx-spray", { x, y, z }, { yaw, pitch, color, size: blow.kind === "light" ? 0.8 : 1.25 });
  }
  /** Somebody is about to strike. Pale: it can be turned aside. Red: it cannot. */
  warns(x, y, z, pale) {
    world.effect("fx-warn", { x, y, z }, { color: pale ? "#e8f4ff" : "#ff4a34", size: pale ? 0.8 : 1.15 });
    this.flash(x, y, z, pale ? 3706519551 : 4283052287, pale ? 0.7 : 1.6, 0.3);
  }
  /** Iron that is met by iron in the right moment. */
  parry(x, y, z) {
    world.effect("fx-parry", { x, y, z });
    this.flash(x, y, z, 4292911359, 1.8, 0.18);
  }
  /** Nothing holds the mud together any more. */
  apart(x, y, z, size = 1) {
    world.effect("fx-fall-apart", { x, y, z }, { size });
  }
  shatters(x, y, z) {
    world.effect("fx-shatter", { x, y, z });
    this.flash(x, y, z, 2834104319, 2, 0.25);
  }
  /** What stays where he was when he steps out of a moment, and where he comes back. */
  steps(x, y, z, size = 1) {
    world.effect("fx-echo-step", { x, y: y + 0.02, z }, { size });
  }
  /** The ground breaks open. */
  opens(x, y, z) {
    world.effect("fx-mouth", { x, y, z });
    this.flash(x, y + 1, z, 4284100863, 2, 0.7);
  }
  /** Something very heavy comes down. */
  quake(x, y, z, size = 1) {
    world.effect("fx-quake", { x, y, z }, { size });
  }
  /** A ring that runs over the ground. */
  ring(x, y, z, size, tint, seconds) {
    const e = this.take("Ring");
    if (e) this.last(this.rings, e, x, y, z, seconds, size, 1, tint);
  }
  /** Light for a moment. */
  flash(x, y, z, color, strength, seconds) {
    const e = this.take("Flash");
    if (!e) return;
    this.last(this.lamps, e, x, y, z, seconds, 1, strength, color);
    const l = e.light;
    if (l) l.color = color;
  }
  last(list, entity, x, y, z, long2, size, strength, tint) {
    entity.teleport(x, y, z);
    const had = list.find((l) => l.entity.equals(entity));
    if (had) [had.t, had.long, had.size, had.strength, had.tint] = [0, long2, size, strength, tint];
    else list.push({ entity, t: 0, long: long2, size, strength, tint });
  }
  /** Time stretches: for a moment the picture is colder, and dark at the edges. */
  stretch() {
    this.cold = 1;
  }
  cold = 0;
  wasCold = 0;
  edges = -1;
  chill(dt) {
    if (this.edges < 0) this.edges = world.look.vignette;
    this.cold = Math.max(0, this.cold - dt * 6);
    const c = smooth(this.cold);
    if (c === this.wasCold) return;
    this.wasCold = c;
    const look = world.look;
    look.vignette = this.edges + (0.7 - this.edges) * c;
    look.fadeColor = 1066389759;
    look.fade = c * 0.07;
  }
  shake(strength, seconds) {
    world.shake(strength, seconds);
  }
  /** The line of light that he draws when he steps out of a moment. */
  streak(on) {
    const t = this.tail?.trail;
    if (t) t.playing = on;
  }
  /** The streak goes where he goes. */
  follow(x, y, z) {
    const t = this.tail?.transform3D;
    if (t) [t.x, t.y, t.z] = [x, y, z];
  }
  update(dt) {
    this.chill(dt);
    for (const r of this.rings) {
      if (r.t >= r.long) continue;
      r.t += dt;
      const [t, m] = [r.entity.transform3D, r.entity.mesh];
      if (!t || !m) continue;
      if (r.t >= r.long) {
        r.entity.teleport(0, AWAY, 0);
        continue;
      }
      const on = r.t / r.long;
      const s = r.size * (0.25 + 0.75 * math.sqrt(on));
      [t.scaleX, t.scaleY, t.scaleZ] = [s, s, s];
      m.tint = (r.tint & 4294967040 | Math.round((r.tint & 255) * (1 - smooth(on)))) >>> 0;
    }
    for (const l of this.lamps) {
      if (l.t >= l.long) continue;
      l.t += dt;
      const lamp = l.entity.light;
      if (lamp) lamp.intensity = l.t >= l.long ? 0 : l.strength * (1 - l.t / l.long);
      if (l.t >= l.long) l.entity.teleport(0, AWAY, 0);
    }
  }
};

// project:scripts/moves.ts
var LIGHT = { kind: "light", harm: 10, daze: 6, push: 2.2, lift: 0, stop: 4, sound: "hit-light" };
var HEAVY = { kind: "heavy", harm: 24, daze: 18, push: 7, lift: 3.2, stop: 7, sound: "hit-heavy" };
var MOVES = {
  one: {
    ...LIGHT,
    name: "Strike",
    clip: "l1",
    from: 0.15,
    quick: 1.7,
    after: 1.25,
    hits: [[0.29, 0.43]],
    chain: 0.5,
    free: 0.62,
    end: 0.8,
    reach: 1.95,
    arc: 1.5,
    high: 2.2,
    step: 1.6
  },
  two: {
    ...LIGHT,
    name: "Backhand",
    harm: 11,
    clip: "l2",
    from: 0.1,
    quick: 1.9,
    after: 1.25,
    hits: [[0.34, 0.5]],
    chain: 0.56,
    free: 0.66,
    end: 0.8,
    reach: 1.95,
    arc: 1.5,
    high: 2.2,
    step: 1.5
  },
  three: {
    ...LIGHT,
    name: "Rising end",
    harm: 18,
    daze: 14,
    push: 6.5,
    lift: 2.4,
    stop: 7,
    kind: "heavy",
    sound: "hit-heavy",
    clip: "l3",
    from: 0.08,
    quick: 1.45,
    after: 1.2,
    hits: [[0.28, 0.4]],
    chain: 0.62,
    free: 0.68,
    end: 1,
    reach: 2.05,
    arc: 1.4,
    high: 2.6,
    step: 1.5,
    light: [0.13, 0.18, 0.45, 1.5]
  },
  launch: {
    ...HEAVY,
    name: "Upwards",
    harm: 16,
    daze: 16,
    push: 0.6,
    lift: 9.2,
    kind: "launch",
    clip: "launch",
    from: 0.06,
    quick: 1.35,
    after: 1.35,
    hits: [[0.23, 0.36]],
    chain: 0.46,
    free: 0.6,
    end: 0.72,
    reach: 2,
    arc: 1.1,
    high: 3,
    step: 1.6,
    light: [0.31, -0.19, 0.93, 1.6]
  },
  sweep: {
    ...HEAVY,
    name: "Wide sweep",
    harm: 17,
    daze: 14,
    push: 5.5,
    lift: 2.2,
    clip: "sweep",
    from: 0.58,
    quick: 1.35,
    after: 1.3,
    hits: [[0.75, 0.93]],
    chain: 1.02,
    free: 1.12,
    end: 1.4,
    reach: 2.3,
    arc: 2.5,
    high: 2,
    step: 0.9,
    light: [0.36, 0.13, 0.02, 1.3]
  },
  chop: {
    ...HEAVY,
    name: "From above",
    harm: 30,
    daze: 26,
    push: 3.5,
    lift: 0,
    stop: 9,
    kind: "slam",
    clip: "chop",
    from: 0.3,
    quick: 1.25,
    after: 1.6,
    hits: [[0.72, 0.84]],
    chain: 0.98,
    free: 1.2,
    end: 1.7,
    reach: 2.05,
    arc: 0.9,
    high: 2.6,
    step: 1.5,
    light: [0.1, 0.53, -1.84, 0.9]
  },
  leap: {
    ...HEAVY,
    name: "Second blow",
    harm: 26,
    daze: 20,
    clip: "leap",
    from: 0.12,
    quick: 1.4,
    after: 1.4,
    hits: [[0.53, 0.7]],
    chain: 0.82,
    free: 0.92,
    end: 1.3,
    reach: 2.2,
    arc: 1.4,
    high: 2.4,
    step: 1.8,
    light: [0.78, -0.34, -0.58, 1.5]
  },
  thrust: {
    ...HEAVY,
    name: "Thrust",
    harm: 20,
    daze: 18,
    push: 8.5,
    lift: 2,
    clip: "thrust",
    from: 0.28,
    quick: 1.3,
    after: 1.2,
    hits: [[0.44, 0.62]],
    chain: 0.7,
    free: 0.74,
    end: 0.84,
    reach: 2.2,
    arc: 0.7,
    high: 2.2,
    step: 5.2
  },
  counter: {
    ...HEAVY,
    name: "Answer",
    harm: 34,
    daze: 40,
    stop: 10,
    clip: "counter",
    from: 0.18,
    quick: 1.6,
    after: 1.2,
    hits: [[0.34, 0.52]],
    chain: 0.64,
    free: 0.72,
    end: 1.05,
    reach: 2.4,
    arc: 2.2,
    high: 2.4,
    step: 2.2,
    light: [-0.61, -0.45, 3.02, 0.9]
  },
  finish: {
    ...HEAVY,
    name: "The end of it",
    harm: 60,
    daze: 40,
    push: 2,
    lift: 0,
    stop: 12,
    kind: "slam",
    clip: "finish",
    from: 0.5,
    quick: 1.15,
    after: 1.5,
    hits: [[0.79, 0.92]],
    chain: 1.35,
    free: 1.5,
    end: 2,
    reach: 2.3,
    arc: 1.3,
    high: 2.2,
    step: 2.6,
    light: [0.92, -0.16, -0.63, 1.6]
  },
  "air one": {
    ...LIGHT,
    name: "In the air",
    clip: "air1",
    from: 0.27,
    quick: 1.55,
    after: 1.3,
    hits: [[0.45, 0.6]],
    chain: 0.64,
    free: 0.68,
    end: 0.7,
    reach: 2.1,
    arc: 1.5,
    high: 2.4,
    step: 1.8,
    light: [0.92, -0.16, -0.63, 1.6]
  },
  "air two": {
    ...LIGHT,
    name: "In the air again",
    harm: 12,
    clip: "air2",
    from: 0.3,
    quick: 1.5,
    after: 1.3,
    hits: [[0.5, 0.63]],
    chain: 0.68,
    free: 0.72,
    end: 0.86,
    reach: 2.1,
    arc: 1.5,
    high: 2.4,
    step: 1.8,
    light: [0.92, -0.16, -0.63, 1.6]
  },
  plunge: {
    ...HEAVY,
    name: "Out of the air",
    harm: 30,
    daze: 26,
    push: 6,
    lift: 3,
    stop: 8,
    clip: "plunge",
    from: 0.12,
    quick: 1.2,
    after: 1.6,
    hits: [[0.34, 0.5]],
    chain: 0.85,
    free: 0.92,
    end: 1.08,
    reach: 2.6,
    arc: 3.2,
    high: 2,
    step: 0,
    light: [0.48, -0.39, -0.33, 1.6]
  }
};

// project:scripts/hero.ts
var WALK = 1.7;
var RUN = 5.9;
var SPRINT = 7.4;
var JUMP = 8.7;
var GRAVITY = 24;
var DODGE = { long: 0.48, speed: 11, from: 0.03, to: 0.34 };
var STEP = { far: 5.6, seconds: 0.17, charges: 2, back: 4 };
var PARRY = 0.18;
var WALLS2 = 1;
var LIGHT2 = { one: "two", two: "three", sweep: "two", thrust: "two", counter: "two", leap: "one" };
var HEAVY2 = {
  one: "sweep",
  two: "launch",
  three: "leap",
  chop: "leap",
  sweep: "chop",
  thrust: "sweep",
  counter: "chop"
};
var Hero = class extends Body {
  constructor(entity, field) {
    super(entity, "youssef", 1.0032, 0.34, 1.78);
    this.field = field;
    this.bar = entity.find("Bar");
    this.body = entity.find("Body");
    this.gravity = GRAVITY;
  }
  field;
  doing = "free";
  /** Seconds in what he does. */
  since = 0;
  life = 100;
  most = 100;
  charges = STEP.charges;
  /** Has the bar. Without it he can only run and dodge. */
  armed = true;
  name;
  /** Seconds since the last blow ended: the next one may follow it for a moment. */
  late = 9;
  aim;
  met = /* @__PURE__ */ new Set();
  wayX = 0;
  wayZ = 0;
  /** Seconds in which nothing touches him. */
  safe = 0;
  /** Seconds in which he can answer a blow that he has turned aside. */
  answer = 0;
  charge = 0;
  airBlows = 0;
  running = 0;
  falling = 0;
  bar;
  body;
  /** Nothing else can be begun before this is over. */
  get busy() {
    return this.doing !== "free" && this.doing !== "guard";
  }
  get up() {
    return this.doing !== "dead" && this.doing !== "down";
  }
  update(dt) {
    this.read();
    this.since += dt;
    this.late += dt;
    this.safe -= dt;
    this.answer -= dt;
    if (this.charges < STEP.charges) this.charges = Math.min(STEP.charges, this.charges + dt / STEP.back);
    this.shine(dt);
    if (this.still > 0) {
      this.move(dt);
      return;
    }
    switch (this.doing) {
      case "free":
        this.free(dt);
        break;
      case "blow":
        this.blow(dt);
        break;
      case "air":
        this.air(dt);
        break;
      case "plunge":
        this.plunge();
        break;
      case "dodge":
        this.dodging();
        break;
      case "guard":
        this.guard(dt);
        break;
      case "step":
        this.stepping();
        break;
      case "climb":
        this.climbing();
        break;
      case "hurt":
        this.vx = this.vz = 0;
        if (this.since > 0.42 && (this.field.pad.soon("dodge") || this.wish()[2] > 0.3)) this.begin("free");
        if (this.since > 0.62) this.begin("free");
        break;
      case "down":
        this.lies();
        break;
      default:
        break;
    }
    this.move(dt);
  }
  begin(doing) {
    [this.doing, this.since] = [doing, 0];
    if (doing !== "blow") this.trail(false);
    this.gravity = GRAVITY;
  }
  /** For scenes: he stands still, and somebody else says what he does. */
  hold(clip = "calm", blend = 0.2) {
    this.begin("held");
    [this.vx, this.vz] = [0, 0];
    this.go(clip, 1, blend);
  }
  release() {
    if (this.doing === "held") this.begin("free");
  }
  /** Where the stick points in the world, and how far it is pushed. */
  wish() {
    const [p, yaw] = [this.field.pad, this.field.eye.yaw];
    const [s, k] = [math.sin(yaw), math.cos(yaw)];
    const [x, z] = [k * p.moveX - s * p.moveY, -s * p.moveX - k * p.moveY];
    const most = long(x, z);
    return most < 0.15 ? [0, 0, 0] : [x / most, z / most, Math.min(1, most)];
  }
  // ---- on the feet ----
  free(dt) {
    const { pad, fighting } = this.field;
    const [wx, wz, want] = this.wish();
    this.falling = this.ground ? 0 : this.falling + 1;
    if (this.falling > 7) {
      this.begin("air");
      this.play("fall", 1, 0.15);
      return;
    }
    if (this.cancel(wx, wz, want)) return;
    if (this.armed && pad.down("guard")) {
      this.begin("guard");
      this.play("guard", 1, 0.06);
      return;
    }
    if (this.armed && this.next(wx, wz, want)) return;
    const foe = this.field.locked;
    this.running = want > 0.8 ? this.running + dt : 0;
    const top = want < 0.55 ? WALK : !fighting && this.running > 1.3 ? SPRINT : RUN;
    const quick = want > 0 ? 42 : 52;
    const [dx, dz] = [wx * top * (want > 0 ? 1 : 0) - this.vx, wz * top * (want > 0 ? 1 : 0) - this.vz];
    const far = long(dx, dz);
    const by = far > 0 ? Math.min(1, quick * dt / far) : 0;
    this.vx += dx * by;
    this.vz += dz * by;
    const speed = long(this.vx, this.vz);
    if (want > 0) this.yaw = turned(this.yaw, bearing(wx, wz), dt * (speed > 6.5 ? 11 : 17));
    else if (foe) this.yaw = turned(this.yaw, bearing(foe.x - this.x, foe.z - this.z), dt * 11);
    if (speed < 0.35) this.go(fighting ? "ready" : "calm", 1, 0.18);
    else if (speed < 2.7) this.go("walk", math.clamp(speed / 1.41, 0.7, 1.9), 0.18);
    else if (speed < 6.6) this.go("run", speed / 4.84, 0.12);
    else this.go("sprint", speed / 4.6, 0.2);
  }
  /** What gets him out of nearly everything: a dodge, Echo Step, a jump. */
  cancel(wx, wz, want, jump = true) {
    const pad = this.field.pad;
    if (pad.want("dodge")) {
      this.dodge(wx, wz, want);
      return true;
    }
    if (this.field.can.echo && pad.soon("echo") && this.charges >= 1) {
      pad.want("echo");
      this.echoStep(wx, wz, want);
      return true;
    }
    if (jump && pad.soon("jump") && this.ground && this.climb(wx, wz, want, 1.25)) {
      pad.want("jump");
      return true;
    }
    if (jump && pad.want("jump")) {
      this.jump();
      return true;
    }
    return false;
  }
  /**
   * Something to climb on stands before him: a hand on its edge, and he is up. It looks for a wall in the way that he goes, and then from above for its
   * top; so everything solid can be climbed that is low enough and has room for him on it.
   */
  climb(wx, wz, want, most) {
    if (!this.field.can.climb || want < 0.3) return false;
    let wall;
    for (const h of [0.35, 1, 1.6]) {
      wall ??= physics.raycast3D({ x: this.x, y: this.y + h, z: this.z }, { x: wx, y: 0, z: wz }, { maxDistance: 0.8, mask: WALLS2 });
    }
    if (!wall || Math.abs(wall.normal.x) + Math.abs(wall.normal.z) < 0.5) return false;
    const [nx, nz] = [-wall.normal.x, -wall.normal.z];
    if (nx * wx + nz * wz < 0.5) return false;
    const on = this.radius + 0.42;
    const over = this.y + most + 0.5;
    const top = physics.raycast3D({ x: this.x + nx * on, y: over, z: this.z + nz * on }, { x: 0, y: -1, z: 0 }, { maxDistance: most + 0.2, mask: WALLS2 });
    if (!top || top.distance < 0.05) return false;
    const y = over - top.distance;
    if (y - this.y < 0.42 || physics.raycast3D({ x: this.x + nx * on, y: y + 0.1, z: this.z + nz * on }, { x: 0, y: 1, z: 0 }, { maxDistance: 1.55, mask: WALLS2 }))
      return false;
    const high = y - this.y;
    this.begin("climb");
    [this.wayX, this.wayZ, this.toY] = [nx, nz, y];
    this.climbs = high > 1.2 ? 0.52 : 0.34;
    [this.vx, this.vz, this.kx, this.kz] = [0, 0, 0, 0];
    this.yaw = bearing(nx, nz);
    this.play(high > 1.35 ? "hang" : "vault", high > 1.35 ? 1 : 1.9, 0.07, high > 1.35 ? 0 : 0.05);
    audio.play("step", { at: this.entity, volume: 0.6, pitch: 0.9 });
    return true;
  }
  toY = 0;
  /** Seconds that this climb takes. */
  climbs = 0.5;
  climbing() {
    const t = this.since / this.climbs;
    const rises = 0.68;
    if (t < 0.22 && this.clip === "hang") this.leap(0.01);
    else if (this.y < this.toY + 0.03 && t < 1.6) {
      if (this.clip === "hang") this.play("vault", 1.7, 0.08, 0.08);
      const left = Math.max(0.03, (rises - Math.min(t, rises - 0.05)) * this.climbs);
      this.leap(math.clamp((this.toY + 0.06 - this.y) / left, 2.2, 9));
    } else {
      this.leap(0);
      [this.vx, this.vz] = [this.wayX * 4.2, this.wayZ * 4.2];
    }
    this.gravity = 0;
    if (t < 1.02 && (this.y < this.toY || t < rises)) return;
    if (t < rises + 0.3) return;
    this.begin("free");
    [this.ground, this.falling] = [true, 0];
    [this.vx, this.vz] = [this.wayX * 2.4, this.wayZ * 2.4];
  }
  jump() {
    this.begin("air");
    this.airBlows = 0;
    this.leap(JUMP);
    this.play("jump", 1.3, 0.06);
    audio.play("step", { at: this.entity, volume: 0.5, pitch: 0.8 });
  }
  // ---- blows ----
  /** Begins the blow that the player asks for, if there is one. */
  next(wx, wz, want) {
    const { pad, locked, can } = this.field;
    const heavy = pad.soon("heavy");
    if (!heavy && !pad.soon("light")) return false;
    pad.want(heavy ? "heavy" : "light");
    const before = this.late < 0.32 ? this.name : void 0;
    let name = heavy ? "chop" : "one";
    const near = this.pick(wx, wz, want, 6.5);
    if (this.answer > 0) name = "counter";
    else if (heavy && this.field.foes.some((f) => f.lies && this.gap(f) < 1.9 && Math.abs(this.off(f.x, f.z)) < 1.4)) name = "finish";
    else if (before && (heavy ? HEAVY2 : LIGHT2)[before]) name = (heavy ? HEAVY2 : LIGHT2)[before];
    else if (heavy && locked && want > 0.5) {
      const [x, z] = [locked.x - this.x, locked.z - this.z];
      const on = (x * wx + z * wz) / Math.max(0.01, long(x, z));
      if (on > 0.6) name = "thrust";
      else if (on < -0.5) name = "launch";
    } else if (!heavy && long(this.vx, this.vz) > 4.6 && near && this.gap(near) > 1.7) name = "thrust";
    if (name === "launch" && !can.launch) name = "chop";
    this.strike(name, near, wx, wz, want);
    return true;
  }
  /** Whom he means: the one that he looks at, or the nearest one in the way that he goes. */
  pick(wx, wz, want, most) {
    const { locked, foes } = this.field;
    if (locked && this.gap(locked) < most + 2) return locked;
    const face = want > 0.2 ? bearing(wx, wz) : this.yaw;
    let [best, found] = [99, void 0];
    for (const f of foes) {
      if (!f.solid) continue;
      const gap = this.gap(f);
      const off = Math.abs(wrap(bearing(f.x - this.x, f.z - this.z) - face));
      if (gap > most || off > 1.7 && gap > 0.9) continue;
      const much = gap + off * 1.9 + (f.lies ? 2.5 : 0);
      if (much < best) [best, found] = [much, f];
    }
    return found;
  }
  strike(name, aim, wx, wz, want) {
    const m = MOVES[name];
    this.begin("blow");
    [this.name, this.aim, this.charge] = [name, aim, 0];
    this.met.clear();
    [this.wayX, this.wayZ] = want > 0.2 ? [wx, wz] : [this.aheadX, this.aheadZ];
    if (!aim) this.means();
    this.play(m.clip, m.quick, name === "one" || name === "chop" ? 0.06 : 0.09, m.from);
    this.answer = 0;
    audio.play("swing", { at: this.entity, volume: m.kind === "light" ? 0.5 : 0.75, pitch: (m.kind === "light" ? 1.15 : 0.85) * rng.range(0.94, 1.06) });
  }
  /** How far he can go for a blow that means nobody. */
  room = 9;
  /** Nobody is near, but something stands there that can be struck: then he means that. */
  means() {
    let best = 2.7;
    this.room = 9;
    for (const t of this.field.things) {
      const [x, z] = [t.x - this.x, t.z - this.z];
      const far = long(x, z) - t.radius;
      if (far > best || !t.ready || Math.abs(wrap(bearing(x, z) - bearing(this.wayX, this.wayZ))) > 1.4) continue;
      best = far;
      this.room = Math.max(0, far - 0.8);
      [this.wayX, this.wayZ] = [x / Math.max(0.1, long(x, z)), z / Math.max(0.1, long(x, z))];
    }
  }
  /** Which stroke of the blow is under way, so that each throws what is loose once. */
  swept = -1;
  blow(dt) {
    const m = MOVES[this.name ?? "one"];
    const { pad, fx, can } = this.field;
    const [first, last] = [m.hits[0]?.[0] ?? 0, m.hits[m.hits.length - 1]?.[1] ?? 0];
    const [wx, wz, want] = this.wish();
    const high = !this.ground;
    if (this.name === "chop" && this.at >= first - 0.1 && this.at < first && pad.down("heavy") && this.charge < 0.75) {
      this.charge += dt;
      this.rate = 0;
      this.glow = Math.min(1.3, this.charge * 2);
    } else this.rate = this.at < last ? m.quick : m.after;
    const aim = this.aim?.solid ? this.aim : void 0;
    if (this.at < first + 0.03) {
      const face = aim ? bearing(aim.x - this.x, aim.z - this.z) : bearing(this.wayX, this.wayZ);
      this.yaw = turned(this.yaw, face, dt * 22);
      const left = Math.max(dt, (first - this.at) / Math.max(0.4, m.quick));
      const speed = aim ? Math.min(math.clamp(this.gap(aim) - (aim.lies ? 0.75 : 0.62), -0.15, m.step) / left, 26) : Math.min(m.step * 0.35, this.room) / Math.max(0.05, (first - m.from) / m.quick);
      [this.vx, this.vz] = [this.aheadX * speed, this.aheadZ * speed];
      if (high && aim) this.vy = math.clamp((aim.y - this.y) / Math.max(left, 0.08), -4, 5);
    } else {
      const less2 = 1 - soft(this.at < last ? 9 : 16, dt);
      this.vx *= less2;
      this.vz *= less2;
      if (high) this.vy = Math.max(this.vy, -1.2);
    }
    this.gravity = high ? 6 : GRAVITY;
    this.trail(this.at > first - 0.1 && this.at < last + 0.06);
    const now = m.hits.findIndex(([a, b]) => this.at >= a && this.at <= b);
    if (now >= 0 && now !== this.swept) {
      this.field.pieces.blow(this, m.kind);
      this.lights(m);
    }
    this.swept = now;
    if (now >= 0) {
      this.hit(m, this.charge > 0.55 ? 1.9 : 1);
      if (this.name === "launch" && pad.down("heavy") && this.at > last - 0.05 && this.met.size > 0 && can.launch) {
        this.begin("air");
        this.airBlows = 0;
        this.leap(9.6);
        this.play("jump", 1, 0.12);
        return;
      }
    }
    if (this.at > last) this.glow = 0;
    const over = this.at >= m.end;
    const loose = this.at < first - 0.06 || this.at > last + 0.02;
    if (loose && this.charge === 0 && this.cancel(wx, wz, want, this.at > last && !high)) return;
    if (!loose && can.echo && pad.soon("echo") && this.charges >= 1) {
      pad.want("echo");
      this.echoStep(wx, wz, want);
      return;
    }
    if (high) {
      if (this.at >= m.chain && this.inAir(wx, wz, want)) return;
      if (over) {
        this.begin("air");
        this.play("fall", 1, 0.2);
      }
      return;
    }
    if (m.clip.startsWith("air")) {
      this.ended();
      return;
    }
    if (this.at >= m.chain) {
      this.late = 0;
      if (this.next(wx, wz, want)) return;
    }
    if (this.at >= m.free && (want > 0.3 || pad.down("guard"))) this.ended();
    else if (over) this.ended();
    if (this.doing === "free") fx.dust(this.x, this.y, this.z, 2);
  }
  /** The light that a heavy blow leaves in the air, and what it does to the ground. */
  lights(m) {
    const { fx } = this.field;
    const full = this.charge > 0.55;
    const color = full ? "#a4e6ff" : "#ffe6c8";
    const [x, z] = [this.x + this.aheadX * 0.25, this.z + this.aheadZ * 0.25];
    if (m.light) fx.slash(x, this.y + m.light[3], z, this.yaw + m.light[0], m.light[1], m.light[2], full ? 1.2 : 0.95, color);
    else if (this.name === "thrust") fx.pierce(x, this.y + 1.05, z, this.yaw, color);
    if (this.ground && (this.name === "chop" || this.name === "finish"))
      fx.kicks(this.x + this.aheadX * 1.4, this.y, this.z + this.aheadZ * 1.4, full ? 2 : 1.3);
  }
  ended() {
    this.late = 0;
    this.begin("free");
  }
  /** Whom the bar meets now. */
  hit(m, much) {
    const { foes, things, fx, style } = this.field;
    for (const f of foes) {
      if (this.met.has(f) || !f.solid) continue;
      const far = long(f.x - this.x, f.z - this.z) - f.radius;
      if (far > m.reach || far > 0.35 && Math.abs(this.off(f.x, f.z)) > m.arc) continue;
      if (f.y > this.y + m.high || f.y + f.tall < this.y - 0.3) continue;
      this.met.add(f);
      const was = f.take(much > 1 ? { ...m, harm: m.harm * much, daze: m.daze * much, name: "With all he has" } : m, this);
      if (was === "missed") continue;
      this.still = Math.max(this.still, was === "turned" ? 5 : m.stop);
      if (was === "hit") style.add(much > 1 ? "With all he has" : m.name, m.kind === "light" ? 10 : 18);
      fx.shake(m.kind === "light" ? 0.03 : 0.07, m.kind === "light" ? 0.12 : 0.22);
    }
    for (const t of things) {
      if (this.met.has(t) || !t.ready) continue;
      const far = long(t.x - this.x, t.z - this.z) - t.radius;
      if (far > m.reach || Math.abs(this.off(t.x, t.z)) > m.arc + 0.3) continue;
      this.met.add(t);
      t.struck(m, this);
      this.still = Math.max(this.still, m.stop);
      fx.shake(0.04, 0.15);
    }
  }
  // ---- in the air ----
  air(dt) {
    const [wx, wz, want] = this.wish();
    if (this.ground && this.since > 0.08) {
      this.lands(want);
      return;
    }
    if (this.vy < 5 && this.climb(wx, wz, want, 2.1)) return;
    if (this.inAir(wx, wz, want)) return;
    const [dx, dz] = [wx * want * RUN * 0.9 - this.vx, wz * want * RUN * 0.9 - this.vz];
    const far = long(dx, dz);
    if (far > 0) {
      const by = Math.min(1, (want > 0 ? 22 : 5) * dt / far);
      this.vx += dx * by;
      this.vz += dz * by;
    }
    if (want > 0.2) this.yaw = turned(this.yaw, bearing(wx, wz), dt * 8);
    if (this.vy < 1 && this.clip !== "fall") this.play("fall", 1, 0.25);
    this.gravity = this.vy > 0 && !this.field.pad.down("jump") ? GRAVITY * 1.35 : GRAVITY;
  }
  inAir(wx, wz, want) {
    const { pad } = this.field;
    if (this.field.can.echo && pad.soon("echo") && this.charges >= 1) {
      pad.want("echo");
      this.echoStep(wx, wz, want);
      return true;
    }
    if (!this.armed) return false;
    if (pad.want("heavy")) {
      this.begin("plunge");
      this.name = "plunge";
      this.met.clear();
      this.play("plunge", 1.3, 0.08, MOVES.plunge.from);
      [this.vx, this.vz] = [this.vx * 0.3, this.vz * 0.3];
      this.aim = this.pick(wx, wz, want, 2.5);
      this.vy = 3.4;
      return true;
    }
    if (this.airBlows < 4 && pad.want("light")) {
      this.strike(this.airBlows % 2 === 0 ? "air one" : "air two", this.pick(wx, wz, want, 3.2), wx, wz, want);
      this.airBlows += 1;
      return true;
    }
    return false;
  }
  /** Straight down, with everything he has. */
  plunge() {
    const m = MOVES.plunge;
    if (this.since < 0.14 && !this.ground) {
      this.gravity = 12;
      return;
    }
    if (!this.ground) {
      this.gravity = 60;
      this.vy = Math.min(this.vy, -17);
      this.trail(true);
      if (this.at >= 0.31) this.rate = 0;
      for (const f of this.field.foes) {
        if (this.met.has(f) || !f.solid || f.ground || this.gap(f) > 0.9 || f.y > this.y + 1.6 || f.y < this.y - 1.4) continue;
        this.met.add(f);
        if (f.take({ ...m, kind: "slam", harm: 14, stop: 4, name: "Down with you" }, this) === "hit") {
          this.field.style.add("Down with you", 24);
          this.still = 4;
        }
      }
      if (this.aim?.solid) {
        const [x, z] = [this.aim.x - this.x, this.aim.z - this.z];
        const far = long(x, z);
        const speed = far > 0.9 ? 7 : 0;
        [this.vx, this.vz] = [x / Math.max(far, 0.1) * speed, z / Math.max(far, 0.1) * speed];
      }
      return;
    }
    if (this.rate === 0 || !this.met.has(this)) {
      [this.rate, this.vx, this.vz] = [m.after, 0, 0];
    }
    if (this.at < 0.33) this.at = 0.33;
    if (!this.met.has(this)) {
      this.met.add(this);
      const { fx } = this.field;
      const [x, z] = [this.x + this.aheadX * 0.9, this.z + this.aheadZ * 0.9];
      fx.ring(x, this.y + 0.06, z, 3.2, 4293048575, 0.32);
      fx.kicks(x, this.y, z, 1.9);
      fx.shake(0.12, 0.3);
      audio.play("slam", { at: this.entity, volume: 0.8 });
    }
    if (this.at < 0.55) this.hit(m, 1);
    if (this.at > 0.55) this.trail(false);
    const [wx, wz, want] = this.wish();
    if (this.at > 0.6 && this.cancel(wx, wz, want)) return;
    if (this.at > m.chain && this.next(wx, wz, want)) return;
    if (this.at > m.end || this.at > m.free && want > 0.3) this.ended();
  }
  lands(want) {
    this.begin("free");
    this.field.fx.kicks(this.x, this.y, this.z, 1.1);
    audio.play("step", { at: this.entity, volume: 0.7, pitch: 0.7 });
    if (want < 0.3) {
      this.play("land", 2, 0.06, 0.05);
      [this.vx, this.vz] = [0, 0];
    }
  }
  // ---- out of the way ----
  dodge(wx, wz, want) {
    const foe = this.field.locked;
    const [x, z] = want > 0.2 ? [wx, wz] : foe ? [(this.x - foe.x) / Math.max(0.1, long(this.x - foe.x, this.z - foe.z)), (this.z - foe.z) / Math.max(0.1, long(this.x - foe.x, this.z - foe.z))] : [-this.aheadX, -this.aheadZ];
    const to = bearing(x, z);
    const off = wrap(to - this.yaw);
    this.begin("dodge");
    [this.wayX, this.wayZ] = [x, z];
    if (Math.abs(off) > 2.2 && (foe || want <= 0.2)) this.play("hop", 1.9, 0.05, 0.04);
    else if (foe && Math.abs(off) > 0.8) {
      this.yaw = wrap(to - 0.8);
      this.play("spin", 2.2, 0.06, 0.08);
    } else {
      this.yaw = to;
      this.play("roll", 2.5, 0.05, 0.12);
    }
    audio.play("dodge", { at: this.entity, volume: 0.6, pitch: rng.range(0.95, 1.05) });
    this.field.fx.kicks(this.x, this.y, this.z);
  }
  dodging() {
    const t = this.since / DODGE.long;
    const speed = DODGE.speed * Math.max(0, 1 - t * t);
    [this.vx, this.vz] = [this.wayX * speed, this.wayZ * speed];
    const [wx, wz, want] = this.wish();
    if (this.since > 0.3 && this.armed && this.field.pad.soon("light")) {
      this.late = 9;
      if (this.next(wx, wz, want)) return;
    }
    if (this.since > 0.3 && this.cancel(wx, wz, want)) return;
    if (this.since > DODGE.long * 0.86) this.begin("free");
  }
  /** Whether a blow goes through him now, and whether he stepped aside at the last moment. */
  get away() {
    return this.safe > 0 || this.doing === "step" || this.doing === "dodge" && this.since >= DODGE.from && this.since <= DODGE.to;
  }
  guard(dt) {
    const { pad, locked } = this.field;
    const [wx, wz, want] = this.wish();
    if (this.cancel(wx, wz, want)) return;
    if (this.answer > 0 && this.next(wx, wz, want)) return;
    if (!pad.down("guard") && this.since > 0.16) {
      this.begin("free");
      return;
    }
    if (locked) this.yaw = turned(this.yaw, bearing(locked.x - this.x, locked.z - this.z), dt * 12);
    [this.vx, this.vz] = [wx * want * 1.3, wz * want * 1.3];
    if (this.since > 0.3 && this.next(wx, wz, want)) return;
  }
  // ---- Echo Step ----
  /** For a moment he is in two places: he goes on over there, and somebody of him stays and ends what he had begun. */
  echoStep(wx, wz, want) {
    const { ghost, fx, eye } = this.field;
    const aim = this.pick(wx, wz, want, 7);
    let [x, z] = want > 0.2 ? [wx, wz] : [this.aheadX, this.aheadZ];
    let far = STEP.far;
    if (aim) {
      const [ax, az] = [aim.x - this.x, aim.z - this.z];
      const gap = long(ax, az);
      if (want <= 0.2 || Math.abs(wrap(bearing(ax, az) - bearing(x, z))) < 0.5) {
        [x, z] = [ax / Math.max(gap, 0.1), az / Math.max(gap, 0.1)];
        if (gap + aim.radius + 1.3 < STEP.far + 1.5) far = gap + aim.radius + 1.25;
      }
    }
    ghost.stay(this, this.doing === "blow" ? this.name : void 0);
    this.charges -= 1;
    const wall = physics.raycast3D({ x: this.x, y: this.y + 0.9, z: this.z }, { x, y: 0, z }, { maxDistance: far + 0.5, mask: WALLS2 });
    if (wall) far = Math.max(0.3, wall.distance - 0.5);
    const [toX, toZ] = this.field.lands(this.x + x * far, this.z + z * far, this.radius);
    this.begin("step");
    [this.wayX, this.wayZ] = [(toX - this.x) / STEP.seconds, (toZ - this.z) / STEP.seconds];
    this.aim = aim;
    this.yaw = bearing(x, z);
    this.airBlows = 0;
    this.play(this.ground ? "sprint" : "fall", 1.5, 0.03);
    const seen = this.body?.mesh;
    if (seen) seen.visible = false;
    fx.streak(true);
    fx.steps(this.x, this.y, this.z);
    fx.flash(this.x, this.y + 1.1, this.z, 2682847231, 2.4, 0.22);
    eye.push(0.11);
    audio.play("echo-step", { at: this.entity, volume: 0.8 });
  }
  stepping() {
    [this.vx, this.vz, this.vy, this.gravity] = [this.wayX, this.wayZ, 0, 0];
    if (this.since < STEP.seconds) return;
    const { fx } = this.field;
    if (this.body?.mesh) this.body.mesh.visible = true;
    fx.streak(false);
    fx.steps(this.x, this.y, this.z, 0.7);
    this.safe = 0.12;
    this.glow = 1.4;
    [this.vx, this.vz] = [this.vx * 0.12, this.vz * 0.12];
    if (this.aim?.solid) this.yaw = bearing(this.aim.x - this.x, this.aim.z - this.z);
    if (this.ground) this.begin("free");
    else {
      this.begin("air");
      this.vy = 1.5;
      this.play("fall", 1, 0.05);
    }
    this.late = 9;
  }
  // ---- struck ----
  /** Somebody strikes him. */
  take(h, by) {
    const { fx, style, mercy, hud } = this.field;
    if (this.doing === "dead" || this.doing === "held") return "missed";
    if (this.away) {
      if (this.doing === "dodge" && this.since < 0.24) this.field.wellTimed("dodge", by);
      return "missed";
    }
    const face = Math.abs(this.off(by.x, by.z)) < 1.9;
    if (this.doing === "guard" && face && h.pale) {
      const [x2, z2] = [this.x + this.aheadX * 0.6, this.z + this.aheadZ * 0.6];
      if (this.since < PARRY) fx.parry(x2, this.y + 1.25, z2);
      else fx.sparks(x2, this.y + 1.25, z2, 16);
      audio.play("clang", { at: this.entity, volume: 0.8, pitch: rng.range(0.95, 1.1) });
      if (this.since < PARRY) {
        this.answer = 0.9;
        this.still = 6;
        this.field.wellTimed("guard", by);
        return "turned";
      }
      [this.still, this.kx, this.kz] = [4, -this.aheadX * 5, -this.aheadZ * 5];
      this.life = Math.max(1, this.life - h.harm * 0.12 * mercy);
      fx.shake(0.04, 0.15);
      return "turned";
    }
    this.life -= h.harm * mercy;
    this.field.wasStruck();
    this.glow = 0;
    if (this.body?.mesh) this.body.mesh.visible = true;
    fx.streak(false);
    const [x, z] = [this.x - by.x, this.z - by.z];
    const far = Math.max(0.1, long(x, z));
    this.yaw = bearing(-x, -z);
    fx.hurt(this.x, this.y + 1.2, this.z);
    fx.shake(h.throws ? 0.14 : 0.08, h.throws ? 0.4 : 0.25);
    hud.pain(h.harm);
    style.struck();
    audio.play("hurt", { at: this.entity, volume: 0.8, pitch: rng.range(0.95, 1.05) });
    this.still = h.throws ? 7 : 4;
    if (this.life <= 0) {
      this.life = 0;
      this.begin("dead");
      [this.vx, this.vz, this.kx, this.kz] = [0, 0, x / far * 3, z / far * 3];
      this.play("down", 1.1, 0.08);
      return "hit";
    }
    [this.vx, this.vz] = [0, 0];
    [this.kx, this.kz] = [x / far * h.push, z / far * h.push];
    if (h.throws) {
      this.begin("down");
      this.play("down", 1.7, 0.06);
      if (!this.ground) this.vy = Math.min(this.vy, 0);
    } else {
      this.begin("hurt");
      this.play("hurt", 1.7, 0.05);
      this.safe = 0.35;
    }
    return "hit";
  }
  /** Something that is nobody's blow hurts him: current, a jet of steam. */
  stung(harm, fromX, fromZ, push = 5) {
    if (this.doing === "dead" || this.doing === "held" || this.away) return;
    const { fx, hud, mercy } = this.field;
    const [x, z] = [this.x - fromX, this.z - fromZ];
    const far = Math.max(0.1, long(x, z));
    this.life -= harm * mercy;
    this.field.wasStruck();
    fx.hurt(this.x, this.y + 1, this.z);
    fx.shake(0.06, 0.2);
    hud.pain(harm);
    audio.play("hurt", { at: this.entity, volume: 0.7 });
    [this.vx, this.vz, this.kx, this.kz] = [0, 0, x / far * push, z / far * push];
    if (this.life <= 0) {
      this.life = 0;
      this.begin("dead");
      this.play("down", 1.1, 0.08);
      return;
    }
    this.begin("hurt");
    this.play("hurt", 1.7, 0.05);
    this.safe = 0.6;
  }
  lies() {
    [this.vx, this.vz] = [0, 0];
    this.safe = 0.3;
    if (this.clip === "down") {
      const [wx, wz, want] = this.wish();
      if (this.since > 0.5 && this.field.pad.want("dodge")) {
        this.dodge(wx, wz, want);
        this.safe = 0.45;
      } else if (this.since > 1.15) this.play("up", 2.6, 0.12, 0.35);
      return;
    }
    if (this.at > 2.4) {
      this.begin("free");
      this.safe = 0.7;
    }
  }
  // ---- how he looks ----
  /** How much he shines at the edge: gathered strength, or the moment after Echo Step. */
  glow = 0;
  shown = 0;
  shine(dt) {
    if (this.doing !== "blow" && this.glow > 0) this.glow = Math.max(0, this.glow - dt * 4);
    const m = this.body?.mesh;
    if (m && Math.abs(this.shown - this.glow) > 0.01) {
      this.shown = this.glow;
      m.glowStrength = this.glow;
    }
  }
  swung = false;
  trail(on) {
    if (this.swung === on) return;
    this.swung = on;
    const t = this.bar?.trail;
    if (t) t.playing = on;
  }
  /** Shows or hides the bar in his hand. */
  carry(bar) {
    this.armed = bar;
    const m = this.bar?.mesh;
    if (m) m.visible = bar;
  }
  /** The bar has broken. He holds one half of it, and the echo of the other half is still there. */
  breaks() {
    for (const [name, on] of [
      ["Bar", false],
      ["Half bar", true],
      ["Echo of the bar", true]
    ]) {
      const m = this.entity.find(name)?.mesh;
      if (m) m.visible = on;
    }
  }
};
var Ghost = class {
  constructor(entity, field) {
    this.entity = entity;
    this.field = field;
  }
  entity;
  field;
  left = 0;
  name;
  at = 0;
  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  met = /* @__PURE__ */ new Set();
  /** Where it stands, as long as somebody could take it for him. */
  get there() {
    return this.left > 0.35;
  }
  get place() {
    return [this.x, this.z];
  }
  stay(hero, name) {
    const [e, a] = [this.entity, this.entity?.animation];
    if (!e || !a) return;
    [this.x, this.y, this.z, this.yaw] = [hero.x, hero.y, hero.z, hero.yaw];
    [this.left, this.name, this.at] = [name ? 0.75 : 0.95, name, hero.at];
    this.met.clear();
    e.teleport(this.x, this.y, this.z);
    const me = e.transform3D;
    if (me) me.yaw = this.yaw;
    a.blend = 0;
    if (a.clip === hero.clip) e.playAnimation(hero.clip);
    else a.play(hero.clip);
    a.time = hero.at;
    a.speed = name ? 1.1 : 0;
    const m = e.find("Body")?.mesh;
    if (m) m.visible = true;
  }
  update(dt) {
    if (this.left <= 0) return;
    this.left -= dt;
    const e = this.entity;
    const m = e?.find("Body")?.mesh;
    if (m) m.tint = 2414149376 + Math.round(math.clamp(this.left * 1.6, 0, 1) * 200) >>> 0;
    if (this.left <= 0) {
      if (m) m.visible = false;
      e?.teleport(0, -80, 0);
      return;
    }
    if (!this.name) return;
    this.at += dt * 1.1;
    const move = MOVES[this.name];
    if (!move.hits.some(([a, b]) => this.at >= a - 0.02 && this.at <= b + 0.02)) return;
    const { foes, fx, style, hero } = this.field;
    const blow = { ...move, name: "The echo of it", harm: move.harm * 0.8, stop: 3 };
    for (const f of foes) {
      if (this.met.has(f) || !f.solid) continue;
      const [x, z] = [f.x - this.x, f.z - this.z];
      if (long(x, z) - f.radius > move.reach + 0.3 || Math.abs(wrap(bearing(x, z) - this.yaw)) > move.arc + 0.4) continue;
      this.met.add(f);
      if (f.take(blow, hero, this.x, this.z) === "hit") {
        style.add("The echo of it", 26);
        fx.shake(0.05, 0.16);
      }
    }
  }
};

// project:scripts/keys.ts
var KEYS = {
  walk: ["W A S D  or the arrows", "the left stick", "a thumb on the left half"],
  look: ["the mouse", "the right stick", "a thumb on the right half"],
  strike: ["left mouse button  or  J", "X", "the button Strike"],
  heavy: ["right mouse button  or  K", "Y", "the button Heavy blow"],
  jump: ["Space", "A", "the button Jump"],
  dodge: ["Shift", "B", "the button Dodge"],
  guard: ["F", "LB", "the button Guard"],
  echo: ["R", "RT", "the button Echo step"],
  lock: ["Q", "RB", "the button Lock on"],
  another: ["   The wheel picks another", "   Press the right stick for another", ""],
  use: ["E", "LT", "the button Interact"],
  book: ["N", "View,  left of the middle", "the button Interact,  where nothing else is to be done"],
  /** The same as `use`, short: in front of what can be done here. */
  do: ["E", "LT", "Interact"]
};
var PLACE = { keyboard: 0, gamepad: 1, touch: 2 };
var named = (line) => line.replace(/\{(\w+)\}/g, (all, what) => KEYS[what]?.[PLACE[input.device]] ?? all);

// project:scripts/hud.ts
var INK2 = 15921128;
var RANK_INK = [0, 10467524, 9426148, 8382680, 16769162, 16754784, 16734794];
function shade(color, much) {
  return (color << 8 | Math.round(math.clamp(much, 0, 1) * 255)) >>> 0;
}
var Hud = class {
  constructor(field) {
    this.field = field;
  }
  field;
  parts = /* @__PURE__ */ new Map();
  /** How wide each bar is when it is full. */
  wide = /* @__PURE__ */ new Map();
  hurt = 0;
  loss = 1;
  bossLoss = 1;
  styleIn = 0;
  rank = 0;
  left = 0;
  right = 0;
  wordsLeft = 0;
  hintLeft = 0;
  taskLeft = 0;
  /** The name of a boss, and how much it still has: shown as long as there is a name. */
  boss = "";
  bossLife = 1;
  bossDaze = 0;
  /** What can be done here now. */
  prompt = "";
  /** Something lies over all of it, like the notebook: words that were being said wait until it is gone. */
  covered = false;
  /** All of it can be put away, for a scene. */
  shown = true;
  seen = 1;
  part(name) {
    if (!this.parts.has(name)) this.parts.set(name, world.find(name));
    return this.parts.get(name);
  }
  text(name, text, color, much) {
    const t = this.part(name)?.text2D;
    if (!t) return;
    const on = much > 0.02 && text !== "";
    if (t.visible !== on) t.visible = on;
    if (!on) return;
    if (t.text !== text) t.text = text;
    t.tint = shade(color, much);
    t.shadow = shade(329228, much * 0.85);
  }
  bar(name, full, color, much) {
    const [s, t] = [this.part(name)?.sprite, this.part(name)?.transform2D];
    if (!s || !t) return;
    let whole = this.wide.get(name);
    if (whole === void 0) {
      whole = t.scaleX;
      this.wide.set(name, whole);
    }
    s.visible = much > 0.02;
    t.scaleX = Math.max(5e-4, full) * whole;
    s.tint = shade(color, much);
  }
  picture(name, color, much) {
    const s = this.part(name)?.sprite;
    if (!s) return;
    s.visible = much > 0.02;
    s.tint = shade(color, much);
  }
  /** Somebody says something while the game goes on. */
  say(who, words, color, seconds) {
    this.wordsLeft = seconds;
    this.speaker = who;
    this.words = words;
    this.speakerInk = color;
  }
  speaker = "";
  words = "";
  speakerInk = INK2;
  get talking() {
    return this.wordsLeft > 0;
  }
  /** How something is done, for a moment or until it is done. */
  hint(text, seconds) {
    [this.hintText, this.hintLeft] = [text, seconds];
  }
  hintText = "";
  task(text, seconds = 6) {
    [this.taskText, this.taskLeft] = [text, seconds];
  }
  taskText = "";
  /** There is a place to go to: then what is to be done can be read all the time, and a mark says where and how far. */
  goal;
  goalIn = 0;
  mark(dt, all) {
    const g = this.goal;
    this.goalIn = g ? Math.min(1, this.goalIn + dt * 2.5) : 0;
    const much = this.goalIn * all;
    const [p, w] = [this.part("Goal mark")?.transform2D, this.part("Goal far")?.transform2D];
    if (g && p) [p.x, p.y] = [g.x, g.y - 8];
    if (g && w) [w.x, w.y] = [g.x, g.y + 20];
    this.picture("Goal mark", 16767130, much * (g?.out ? 1 : 0.85));
    this.text("Goal far", g ? `${Math.round(g.far)} m` : "", 16770748, much * 0.95);
  }
  /** Somebody who cannot be seen raises itself, on this side. */
  beside(side, pale) {
    if (side < 0) this.left = pale ? 0.8 : -0.8;
    else if (side > 0) this.right = pale ? 0.8 : -0.8;
  }
  pain(harm) {
    this.hurt = Math.min(1, this.hurt + 0.35 + harm / 40);
  }
  update(dt) {
    const { hero, style, can } = this.field;
    this.seen += ((this.shown ? 1 : 0) - this.seen) * soft(7, dt);
    const all = this.seen;
    const life = hero.life / hero.most;
    this.loss = life > this.loss ? life : this.loss + (life - this.loss) * soft(this.hurt > 0.3 ? 0.5 : 4, dt);
    this.hurt = Math.max(0, this.hurt - dt * 1.5);
    this.picture("Life frame", INK2, all);
    this.bar("Life loss", this.loss, 14180426, all);
    this.bar("Life", life, life < 0.3 ? 16743002 : 15333106, all);
    for (const i of [0, 1]) {
      const full = math.clamp(hero.charges - i, 0, 1);
      this.picture(`Echo ${i + 1}`, full >= 1 ? 9431807 : 4876920, can.echo ? all * (full >= 1 ? 1 : 0.35 + full * 0.4) : 0);
    }
    this.picture("Pain", 16724e3, Math.max(this.hurt * 0.5, life < 0.3 ? 0.2 : 0) * all);
    const rank2 = style.rank;
    if (rank2 !== this.rank) [this.rank, this.styleIn] = [rank2, 1];
    this.styleIn = Math.max(0, this.styleIn - dt * 2.6);
    const ink = RANK_INK[rank2] ?? INK2;
    const st = this.part("Style")?.transform2D;
    const big = 0.62 + smooth(this.styleIn) * 0.3;
    if (st) [st.scaleX, st.scaleY] = [big, big];
    this.text("Style", RANKS[rank2] ?? "", ink, rank2 > 0 ? all : 0);
    this.bar("Style bar", style.full, ink, rank2 > 0 ? all * 0.9 : 0);
    this.picture("Style back", 658452, rank2 > 0 ? all * 0.55 : 0);
    this.text("Style said", style.said.join("\n"), INK2, all * 0.8);
    this.bossLoss = this.bossLife > this.bossLoss ? this.bossLife : this.bossLoss + (this.bossLife - this.bossLoss) * soft(1.6, dt);
    const b = this.boss ? all : 0;
    this.text("Boss name", this.boss, INK2, b);
    this.picture("Boss frame", INK2, b);
    this.bar("Boss loss", this.bossLoss, 15255712, b);
    this.bar("Boss life", this.bossLife, 13119530, b);
    this.bar("Boss daze", this.bossDaze, 16767120, b * 0.9);
    if (!this.covered) this.wordsLeft -= dt;
    const w = this.covered ? 0 : math.clamp(this.wordsLeft * 4, 0, 1);
    this.text("Speaker", this.speaker, this.speakerInk, w);
    this.text("Words", this.words, INK2, w);
    this.picture("Words back", 329228, w * 0.5);
    this.hintLeft -= dt;
    const h = math.clamp(this.hintLeft * 3, 0, 1) * all;
    this.text("Hint", named(this.hintText), INK2, h);
    this.picture("Hint back", 329228, h * 0.55);
    this.taskLeft -= dt;
    this.text("Task", this.taskText, 15784104, Math.max(math.clamp(this.taskLeft * 2, 0, 1), this.goal ? 0.8 : 0) * all);
    this.mark(dt, all);
    this.text("Prompt", named(this.prompt), INK2, this.prompt ? all : 0);
    this.picture("Prompt back", 329228, this.prompt ? all * 0.6 : 0);
    for (const [name, v] of [
      ["Aim left", this.left],
      ["Aim right", this.right]
    ])
      this.picture(name, v < 0 ? 16730680 : 15267071, Math.min(1, Math.abs(v) * 1.6) * all);
    this.left = less(this.left, dt);
    this.right = less(this.right, dt);
  }
};
function less(v, dt) {
  return Math.sign(v) * Math.max(0, Math.abs(v) - dt * 1.2);
}

// project:scripts/notebook.ts
var WAY2 = [
  ["avenue", ["", "begin", "bar", "stop", "door", "steps", "last", "after"]],
  ["gate", ["", "france", "gate"]],
  ["beneath", [""]],
  ["chamber", ["", "basin", "wheels", "shard", "echo", "herald", "second", "third"]],
  ["surface", [""]]
];
var NOTES = [
  {
    name: "The knock",
    kind: "Invented for this story",
    scene: "avenue",
    check: "",
    lines: ["Three short, one long.", "Dad knocked like that on our bedroom door, every night.", "Rania has heard it from under the theatre since Tuesday."]
  },
  {
    name: "The year 146",
    kind: "True",
    scene: "avenue",
    check: "stop",
    lines: [
      "Rome took Carthage in 146 before our era, after three years of siege.",
      "The houses of Carthage had cisterns for rain below them.",
      "Appian tells of the last days of the city."
    ]
  },
  {
    name: "What comes up",
    kind: "Invented for this story",
    scene: "avenue",
    check: "steps",
    lines: ["Not the dead. Mud, light and glass from the old lake.", "It lay before a shut door for a very long time.", "It has learnt one thing: to get out."]
  },
  {
    name: "The lamps",
    kind: "True",
    scene: "gate",
    check: "",
    lines: ["In Carthage people burnt oil in small lamps of clay,", "folded like a shell, with room for two flames.", "Museums keep many of them."]
  },
  {
    name: "The galleries",
    kind: "Invented for this story",
    scene: "beneath",
    check: "",
    lines: [
      "When the city fell, thousands hid in old galleries for water.",
      "Somebody shut the doors from outside, and promised to come back.",
      "No old text tells of this. We made it up."
    ]
  },
  {
    name: "The wall of October 2016",
    kind: "Invented for this story",
    scene: "beneath",
    check: "",
    lines: ["Dad walled up the door below the theatre ten years ago.", "Water stood before the wall until tonight.", "NORIA pumped it away."]
  },
  {
    name: "The round harbour",
    kind: "True",
    scene: "chamber",
    check: "basin",
    lines: [
      "Carthage had a round war harbour with an island in the middle.",
      "Two columns stood before the shed of every ship. From the island",
      "a herald called out the orders. Appian tells of it.",
      "Today it is a quiet pond between the houses of Carthage."
    ]
  },
  {
    name: "The hammering",
    kind: "True",
    scene: "chamber",
    check: "wheels",
    lines: [
      "In the last war Rome shut the harbour with a wall of stones in the sea.",
      "The people of Carthage dug a new way out, and built ships from old wood.",
      "The Romans heard the noise day and night. Nobody could tell them why.",
      "Appian, The Punic Wars, 121."
    ]
  },
  {
    name: "The hall under the avenue",
    kind: "Invented for this story",
    scene: "chamber",
    check: "shard",
    lines: [
      "No such harbour has been found under Tunis. We made it up.",
      "In our story, those who hid built their ships there, to get away.",
      "Somebody should have opened the gate and called them out. Nobody came."
    ]
  },
  {
    name: "The Hinge",
    kind: "Invented for this story",
    scene: "chamber",
    check: "herald",
    lines: ["It stands in the notes that Mum left:", "one who was behind the door, and came back.", "They mean me. I was never behind any door."]
  },
  {
    name: "The Herald",
    kind: "Invented for this story",
    scene: "surface",
    check: "",
    lines: ["It did not keep us out.", "It kept them in.", "Rania knows more about it than she says."]
  }
];
function rank(scene, check) {
  const at = WAY2.findIndex((w) => w[0] === scene);
  return at * 20 + Math.max(0, WAY2[at]?.[1].indexOf(check) ?? 0);
}
function* notebook(page, scene) {
  const now = rank(scene, String(vars.get("check")));
  const known = NOTES.filter((n) => rank(n.scene, n.check) <= now);
  audio.play("page-turn", { volume: 0.6 });
  page.night(0.86);
  for (; ; ) {
    const cards = owned();
    page.heading("Notebook", "Every page says what is true and what we made up", 1);
    const part = yield* page.choose(
      [`Postcards of Tunis   ${cards.length} of ${CARDS.length}`, `What we know   ${known.length} of ${NOTES.length}`, "Back"],
      270,
      0,
      true
    );
    if (part !== 0 && part !== 1) break;
    const pages = part === 0 ? cards.map((c) => ({ name: c.name, kind: "True", lines: c.facts })) : known;
    let at = 0;
    for (; ; ) {
      page.heading(part === 0 ? "Postcards of Tunis" : "What we know", pages.length ? " " : "Look around at the famous places of the avenue", 1);
      at = yield* page.choose([...pages.map((p2) => p2.name), "Back"], 236, at, true);
      const p = pages[at];
      if (!p) break;
      audio.play("page-turn", { volume: 0.5 });
      yield;
      for (let t = 0; !(t > 0.3 && (pressed("use") || pressed("light") || pressed("jump") || pressed("dodge"))); t += 1 / 60) {
        const much = smooth(t / 0.25);
        page.heading(p.name, p.kind, much);
        page.body(p.lines, much);
        yield;
      }
      page.body([], 0);
    }
  }
  page.heading("", "", 0);
  page.night(0);
  audio.play("page-turn", { volume: 0.4, pitch: 0.8 });
}

// project:scripts/pieces.ts
var DEEP = -80;
var NOISE = {
  Chair: ["clang", 1.25, 0.34],
  Table: ["clang", 0.8, 0.5],
  Barrier: ["clang", 0.7, 0.7],
  Cone: ["thud", 1.5, 0.35],
  Box: ["thud", 1.1, 0.45],
  Splinter: ["hit-glass", 1.7, 0.16],
  Lump: ["splash", 0.7, 0.22]
};
var Pieces = class _Pieces {
  splinters = _Pieces.all("Splinter");
  lumps = _Pieces.all("Lump");
  quiet = 0;
  static all(name) {
    const out = [];
    for (let i = 1; i < 80; i += 1) {
      const entity = world.find(`${name} ${i}`);
      if (!entity) break;
      out.push({ entity, left: 0, seconds: 1, from: 1 });
    }
    return out;
  }
  /** The one that has been lying about the longest. */
  static next(all) {
    let best = all[0];
    for (const p of all) if (best && p.left < best.left) best = p;
    return best;
  }
  throws(all, x, y, z, way, spin, seconds, size) {
    const p = _Pieces.next(all);
    const t = p?.entity.transform3D;
    if (!p || !t) return;
    [t.scaleX, t.scaleY, t.scaleZ] = [size, size, size];
    t.yaw = rng.range(-3, 3);
    p.entity.teleport(x, y, z);
    p.entity.body3D?.push({ x: way[0], y: way[1], z: way[2] }, { x: rng.range(-spin, spin), y: rng.range(-spin, spin), z: rng.range(-spin, spin) });
    [p.left, p.seconds, p.from] = [seconds, seconds, size];
  }
  /** Somebody of glass breaks. `x` and `z` say which way the blow went, and how hard. */
  glass(of, wayX, wayZ) {
    for (let i = 0; i < 14; i += 1) {
      const [a, up] = [rng.range(0, 6.28), rng.range(0.25, 1.65)];
      const [ox, oz] = [math.sin(a) * rng.range(0.05, 0.28), math.cos(a) * rng.range(0.05, 0.28)];
      const out = rng.range(1.2, 3.6);
      const way = [wayX * rng.range(0.4, 1.1) + math.sin(a) * out, rng.range(0.8, 4.2), wayZ * rng.range(0.4, 1.1) + math.cos(a) * out];
      this.throws(this.splinters, of.x + ox, of.y + up, of.z + oz, way, 14, rng.range(4.5, 7), rng.range(0.75, 1.15));
    }
  }
  /** Somebody of mud falls to pieces, from the head down. */
  mud(of, wayX, wayZ) {
    const parts = [1.6, 1.4, 1.25, 1.2, 1, 0.85, 0.7, 0.5, 0.35, 0.2];
    for (const [i, up] of parts.entries()) {
      const a = i * 2.4 + rng.range(-0.4, 0.4);
      const off = up > 0.9 && up < 1.5 ? 0.26 : 0.12;
      const k = 0.35 + up * 0.45;
      const way = [wayX * k + math.sin(a) * rng.range(0.3, 1.5), rng.range(0.2, 1.4) + up * 0.6, wayZ * k + math.cos(a) * rng.range(0.3, 1.5)];
      this.throws(this.lumps, of.x + math.sin(a) * off, of.y + up, of.z + math.cos(a) * off, way, 6, rng.range(3.2, 5), rng.range(0.6, 1.05));
    }
  }
  /** What stands before somebody who strikes flies away with the blow. */
  blow(by, kind) {
    const hard = kind === "light" ? 3.2 : kind === "slam" ? 8 : 6;
    const at = { x: by.x + by.aheadX * 0.55, y: by.y + 0.55, z: by.z + by.aheadZ * 0.55 };
    physics.blast(at, kind === "slam" ? 3.4 : 1.9, hard, 0.45);
  }
  update(dt) {
    for (const all of [this.splinters, this.lumps])
      for (const p of all) {
        if (p.left <= 0) continue;
        p.left -= dt;
        const t = p.entity.transform3D;
        if (!t) continue;
        if (p.left <= 0) p.entity.teleport(p.entity.id % 9, DEEP, 0);
        else if (p.left < 0.8) {
          const much = Math.max(0.02, p.from * (p.left / 0.8));
          [t.scaleX, t.scaleY, t.scaleZ] = [much, much * 0.6, much];
        }
      }
    this.quiet -= dt;
    if (this.quiet > 0) return;
    let loudest;
    for (const k of physics.knocks()) {
      const name = k.entity.name.split(" ")[0] ?? "";
      const [, , loud] = NOISE[name] ?? ["", 1, 0];
      if (loud > 0 && k.speed * loud > (loudest?.speed ?? 0.6)) loudest = { name, speed: k.speed * loud, at: k.entity };
    }
    const noise = loudest && NOISE[loudest.name];
    if (!loudest || !noise) return;
    audio.play(noise[0], { at: loudest.at, volume: math.clamp(loudest.speed / 5, 0.08, 0.7) * 0.9, pitch: noise[1] * rng.range(0.9, 1.12) });
    this.quiet = 0.07;
  }
};

// project:scripts/pilot.ts
var Bot = class {
  constructor(stage, skill) {
    this.stage = stage;
    this.skill = skill;
  }
  stage;
  skill;
  holds = /* @__PURE__ */ new Set();
  moveX = 0;
  moveY = 0;
  lookX = 0;
  lookY = 0;
  t = 0;
  press = 0;
  swing = 0;
  side = 1;
  stuck = 0;
  wasX = 0;
  wasZ = 0;
  around = 0;
  update(dt) {
    this.t += dt;
    this.holds.clear();
    [this.moveX, this.moveY, this.lookX, this.lookY] = [0, 0, 0, 0];
    this.press -= 1;
    const { hero, goal } = this.stage;
    if (!hero.up) return;
    const { holding, hud } = this.stage;
    if (holding !== void 0 && holding < 0.3 && (hero.doing === "held" || hud.prompt.endsWith("Hold to turn"))) this.holds.add("use");
    if (hero.doing === "held") return;
    const way = this.stage.route();
    const offer = this.skill > 0.4 ? this.stage.offers.find((o) => !o.again) : void 0;
    const wave = this.stage.comes();
    if (wave && wave.soon < (wave.high ? 0.1 : 0.2) && wave.soon > -0.04 && hero.ground && this.press <= 0 && math.sin(this.t * 53.3) * 0.5 + 0.5 < this.skill + 0.2) {
      this.tap(wave.high ? "dodge" : "jump", 20);
      return;
    }
    if (way) this.travels(way.x, way.z, way.hop, dt);
    else if (goal?.strike && !this.threatened()) {
      this.travels(goal.x, goal.z, false, dt);
      if (long(goal.x - hero.x, goal.z - hero.z) < 1.1 && this.press <= 0) this.tap("heavy", 26);
    } else if (this.stage.fighting) this.fights();
    else if (goal ?? offer) {
      const to = offer ?? this.beside(goal);
      this.travels(to.x, to.z, false, dt);
      if (this.stage.hud.prompt && this.press <= 0) this.tap("use", 20);
    }
  }
  /** What there is to see, in one line, for whoever reads along. */
  report() {
    const { hero, foes, goal, hud, check, clock } = this.stage;
    const there = foes.filter((f) => f.doing !== "asleep" && f.doing !== "gone").map((f) => `${f.figure[0]}${Math.round(f.life)}${f.doing} ${Math.round(f.x)} ${f.y.toFixed(1)} ${Math.round(f.z)}`);
    const { eye } = this.stage;
    const [head, feet] = [eye.spot(hero.x, hero.y + 1.6, hero.z), eye.spot(hero.x, hero.y + 0.1, hero.z)];
    vars.set("view", `${eye.far.toFixed(1)} m, head ${head.map((v) => Math.round(v)).join(" ")}, feet ${feet.map((v) => Math.round(v)).join(" ")}`);
    vars.set(
      "state",
      `${clock.toFixed(1)} s, ${check || "beginning"}: at ${hero.x.toFixed(1)} ${hero.y.toFixed(1)} ${hero.z.toFixed(1)}, ${hero.doing}, life ${Math.round(hero.life)}, ${there.join(" ") || (goal ? `goal ${goal.x} ${goal.z} ${hud.prompt}` : "nothing")}`.slice(
        0,
        127
      )
    );
  }
  /** For `test=wander`: somebody who walks on to the theatre first, and later past every place instead of into it. */
  beside(g) {
    const { hero, check } = this.stage;
    if (String(vars.get("test")) !== "wander" || g.prompt || g.strike) return g;
    if (check === "begin" && !this.been) {
      this.been = hero.z > 149;
      return { x: 14, z: 152 };
    }
    if (this.for !== g) {
      this.for = g;
      this.lostSince = this.t;
      const [x, z] = [g.x - hero.x, g.z - hero.z];
      const far = Math.max(0.1, long(x, z));
      this.wrong = { x: g.x + (x * 6 - z * 7) / far, z: g.z + (z * 6 + x * 7) / far };
    }
    return this.t - this.lostSince > 12 ? g : this.wrong;
  }
  lostSince = 0;
  been = false;
  for;
  wrong = { x: 0, z: 0 };
  /** Somebody stands so near that he has to see to them first. */
  threatened() {
    const { hero, foes } = this.stage;
    return foes.some((f) => f.solid && f.doing !== "hangs" && long(f.x - hero.x, f.z - hero.z) < 5);
  }
  tap(b, every) {
    this.holds.add(b);
    this.press = every;
  }
  /** Pushes the stick towards a place, as the camera stands now. */
  go(x, z, much = 1) {
    const yaw = this.stage.eye.yaw;
    const far = Math.max(0.01, long(x, z));
    const [s, k] = [math.sin(yaw), math.cos(yaw)];
    this.moveX = (x * k - z * s) / far * much;
    this.moveY = (-x * s - z * k) / far * much;
  }
  travels(tx, tz, hop, dt) {
    const { hero, eye } = this.stage;
    let [x, z] = [tx - hero.x, tz - hero.z];
    const far = long(x, z);
    if (long(hero.x - this.wasX, hero.z - this.wasZ) < 0.6 * dt) this.stuck += dt;
    else this.stuck = Math.max(0, this.stuck - dt * 2);
    [this.wasX, this.wasZ] = [hero.x, hero.z];
    const climbs = this.stage.can.climb;
    if (this.stage.can.echo && this.stuck > 0.25 && this.stuck < 0.5 && hero.charges >= 1 && this.press <= 0) this.tap("echo", 12);
    if (climbs && this.stuck > 0.25 && far > 0.6 && this.around <= 0 && this.press <= 0) this.tap("jump", 24);
    if (this.stuck > (climbs ? 1.5 : 0.5) && far > 0.6) [this.around, this.stuck, this.side] = [0.7, 0, -this.side];
    this.around -= dt;
    if (this.around > 0) [x, z] = [x * 0.3 - z * this.side, z * 0.3 + x * this.side];
    if (far > 0.35) this.go(x, z, far < 1.2 ? 0.5 : 1);
    this.lookX = math.clamp(-wrap(bearing(x, z) - eye.yaw) * 180 / 3.14159, -4, 4) * 0.6;
    if (hop && this.press <= 0) this.tap("jump", 30);
  }
  fights() {
    const { hero, foes, locked } = this.stage;
    const there = foes.filter((f) => f.solid);
    const near = (f) => long(f.x - hero.x, f.z - hero.z);
    const foe = locked ?? there.sort((a, b) => near(a) - near(b))[0];
    if (!foe) return;
    if (!locked && this.t > 1 && this.press <= 0) this.tap("lock", 30);
    const danger = there.find((f) => f.soon < 0.2 && near(f) < f.wide);
    if (danger && this.press <= 0 && math.sin(this.t * 91.7) * 0.5 + 0.5 < this.skill) {
      const [x2, z2] = [danger.x - hero.x, danger.z - hero.z];
      if (danger.pale && this.skill > 0.6 && math.sin(this.t * 37) > 0.3 && hero.armed) {
        this.holds.add("guard");
        return;
      }
      this.go(-z2 * this.side, x2 * this.side);
      this.tap("dodge", 26);
      this.side = -this.side;
      return;
    }
    const [x, z] = [foe.x - hero.x, foe.z - hero.z];
    const gap = near(foe) - foe.radius - hero.radius;
    if (!hero.armed) {
      const g = this.stage.goal;
      if (g) this.travels(g.x, g.z, false, 1 / 60);
      if (this.stage.hud.prompt && this.press <= 0) this.tap("use", 20);
      return;
    }
    if (gap > 1.5) this.go(x, z);
    if (gap < 2.2 && this.press <= 0) {
      this.swing += 1;
      const heavy = this.swing % 7 === 5 || this.swing % 7 === 3 && this.stage.can.launch;
      this.tap(this.stage.can.echo && this.swing % 11 === 9 ? "echo" : foe.y > hero.y + 1.4 && hero.ground ? "jump" : heavy ? "heavy" : "light", 15);
    }
  }
};

// project:scripts/stage.ts
var VOICE = {
  "": 15921128,
  "A passenger": 14209216,
  Youssef: 10472447,
  Rania: 16762506,
  "The Herald": 16743014,
  "The Keeper": 11071708,
  Voices: 10479871,
  "The radio": 12105904,
  "The older Youssef": 13220095
};
var SIGHT = 16;
var Stage = class extends Behavior {
  hero;
  ghost;
  pad;
  eye;
  fx;
  /** Rain, leaves, dust: what is in the air here. */
  air = new Air();
  ground = 0;
  pieces;
  style;
  hud;
  foes = [];
  things = [];
  locked;
  mercy = 1;
  can = { launch: true, echo: true, climb: true };
  /** Seconds that have been played here. */
  clock = 0;
  tales = [];
  strikers = [];
  lastStrike = -9;
  /** How many may strike at the same time. */
  crowd = 2;
  slow = 0;
  goal;
  /** Something here is held, not pressed: 0 when it is safe to hold it, 1 when it is time to let go. */
  holding;
  offers = [];
  /** Where he has just pressed the button. */
  chosen;
  /** Something is being done at a place, and nothing else can be begun. */
  doing = false;
  bot;
  beam;
  beamRing;
  dying = 0;
  /** Counts for the end of the chapter: how often he was struck, and what has been written down already. */
  struck = 0;
  counted = { clock: 0, sum: 0, struck: 0 };
  /** Whoever comes here for the first time can go on here another day. */
  saves = true;
  turns = {
    ask: (foe) => {
      const { hero } = this;
      if (!hero.up || hero.doing === "held") return false;
      const most = hero.doing === "hurt" ? 1 : this.crowd;
      if (this.strikers.length >= most || this.clock - this.lastStrike < 0.55) return false;
      if (this.eye.side(foe.x, foe.z) !== 0 && this.clock - this.lastStrike < 1.5) return false;
      this.strikers.push(foe);
      this.lastStrike = this.clock;
      return true;
    },
    give: (foe) => {
      this.strikers = this.strikers.filter((f) => f !== foe);
    }
  };
  onStart() {
    const at = world.find("Youssef");
    if (!at) throw new Error("nobody here is called Youssef");
    this.pad = new Pad();
    this.fx = new Effects();
    this.pieces = new Pieces();
    this.style = new Style();
    this.hud = new Hud(this);
    this.hero = new Hero(at, this);
    this.ghost = new Ghost(world.find("Echo of Youssef"), this);
    this.eye = new Eye(world.find("Eye"), world.find("Camera"), this);
    [this.beam, this.beamRing] = [world.find("Goal light"), world.find("Goal ring")];
    const tries = this.number("tries");
    const bot = this.number("bot");
    if (bot > 0) this.pad.pilot = this.bot = new Bot(this, bot);
    this.mercy = tries > 3 ? 0.5 : tries > 1 ? 0.7 : 1;
    this.ready();
    for (const b of [this.hero, ...this.foes]) b.keeps = (x, z) => this.inside(x, z, b.radius, b);
    this.eye.settle(this.hero.yaw);
    if (this.saves && !this.check) saves.save();
    const film = String(vars.get("test"));
    this.run(film.startsWith("cin-") ? this.scene(film) : this.tale());
  }
  /** Where the player goes on: what the last place to save has written down. Empty at the beginning. */
  get check() {
    return String(vars.get("check"));
  }
  /** From here on he goes on when he has died. */
  keep(check) {
    this.count();
    vars.set("check", check);
    vars.set("tries", 0);
    saves.save();
  }
  // ---- what can be told in a tale ----
  /** Somebody speaks while the game goes on, one line after the other. */
  *talk(...lines) {
    this.talks += 1;
    this.chats += 1;
    yield* this.speaks(lines);
    this.talks -= 1;
  }
  /** How many talks are going on, and which chat was the last one. */
  talks = 0;
  chats = 0;
  *speaks(lines, may = () => true) {
    for (const [who, words, seconds] of lines) {
      if (!may()) return;
      const spoken = this.voices[`${who}: ${words}`];
      const tunisian = vars.get("speech") !== "en";
      const s = Math.max(seconds ?? 0, spoken ? Math.max(0.8, spoken[tunisian ? 3 : 1] + 0.1) : 1.1 + words.length * 0.052);
      this.voice?.stop(0.08);
      this.voice = spoken && audio.play(spoken[tunisian ? 2 : 0]);
      this.hud.say(who, words, VOICE[who], s);
      yield* wait(s + 0.12);
    }
  }
  /** What is said in this place: the recording of every line and how long it takes, in English and in Tunisian. */
  voices = {};
  voice;
  hushed = false;
  /** While somebody speaks, the music steps back. */
  softens() {
    const now = this.voice?.playing === true;
    if (now === this.hushed) return;
    this.hushed = now;
    audio.volume("music", now ? 0.45 : 1, now ? 0.25 : 0.9);
    audio.volume("ambience", now ? 0.65 : 1, now ? 0.25 : 0.9);
  }
  /** The same beside everything else. It waits for the end of a talk. A new chat, or a talk, takes the place of the last one. */
  chat(...lines) {
    this.chats += 1;
    this.run(this.beside(this.chats, lines));
  }
  *beside(chat, lines) {
    while (this.talks > 0) yield;
    yield* this.speaks(lines, () => chat === this.chats);
  }
  /**
   * One of the scenes that play by themselves. The game waits for it, and goes on where `after` says: the same place whether somebody has watched it or
   * skipped it.
   */
  *scene(id, after) {
    this.hero.hold();
    this.hud.shown = false;
    this.goal = void 0;
    this.hud.prompt = "";
    this.locked = void 0;
    const mark = world.find("Lock mark")?.mesh;
    if (mark) mark.visible = false;
    this.opens = id;
    yield;
    yield* this.till(() => cinematics.playing === void 0);
    this.pad.forget();
    this.hero.read();
    this.hero.clip = "";
    after?.();
    this.hud.shown = true;
    this.hero.release();
    this.eye.settle(this.hero.yaw);
  }
  /**
   * A piece of film made of views, played here and now: each says from where, at what, how wide, and for how long, and where the camera is then. `beat`
   * is asked in every step, with the number of the view and its seconds. Two presses skip it; what it changes in the world has to be done by `beat` or after it.
   */
  *film(shots, beat) {
    const { hud, hero, eye, pad } = this;
    hero.hold(hero.clip === "ready" ? "ready" : "calm");
    [hud.shown, this.goal, hud.prompt] = [false, void 0, ""];
    let asked = 0;
    const bot = this.number("bot") > 0;
    film: for (const [i, s] of shots.entries()) {
      for (let t = 0; t < s.seconds; t += 1 / 60) {
        eye.still = view(s.from, s.to, s.fov ?? 0.85, s.ends, smooth(t / s.seconds));
        beat?.(i, t, t - 1 / 60);
        asked -= 1 / 60;
        if (pad.want("use", 1) || pad.want("jump", 1) || bot && t > 1) {
          if (asked > 0 || bot) break film;
          asked = 3;
        }
        this.asks(asked);
        yield;
      }
    }
    this.asks(0);
    eye.still = void 0;
    hud.shown = true;
    pad.forget();
    hero.release();
    eye.settle(hero.yaw);
  }
  asks(much) {
    const t = world.find("Skip hint")?.text2D;
    if (t) t.visible = much > 0;
  }
  /** A real place that can be looked at like a postcard. */
  card(c) {
    if (owned().includes(c)) return;
    const stage = this;
    this.offers.push({
      ...{ x: c.x, y: 0, z: c.z, near: 2.2, prompt: "Look around", found: false },
      *does() {
        stage.hud.shown = false;
        yield* shows(c, stage.eye, (words) => stage.hud.say("", words, 15921128, 5));
        stage.hud.say("", "", 0, 0);
        stage.hud.shown = true;
        stage.eye.settle(stage.hero.yaw);
        if (owned().length === 1) stage.hud.hint("Your notebook keeps it:  {book}", 7);
      }
    });
  }
  /** A scene that begins when everything else of this step is done: what somebody does in the same step would otherwise lie over it. */
  opens = "";
  *till(what) {
    while (!what()) yield;
  }
  /** Until he stands at a place and does what can be done there. */
  *reach(goal) {
    [this.goal, this.chosen] = [goal, void 0];
    for (; ; ) {
      yield;
      if (this.doing || this.hero.busy) continue;
      if (goal.prompt ? this.chosen === goal : this.at(goal) || goal.passed?.()) break;
    }
    [this.goal, this.chosen] = [void 0, void 0];
  }
  at(g) {
    const { hero } = this;
    return long(hero.x - g.x, hero.z - g.z) < g.near && Math.abs(hero.y - g.y) < 1.6;
  }
  /** What can be done here now: the nearest of all things, shown with its button. While somebody fights, only what has to be done. */
  prompts() {
    const { hero, hud, pad } = this;
    hud.prompt = "";
    if (hero.busy || this.doing || !hud.shown) return;
    let [best, what] = [99, void 0];
    for (const g of [this.goal, ...this.fighting ? [] : this.offers]) {
      if (!g?.prompt || !this.at(g)) continue;
      const far = long(hero.x - g.x, hero.z - g.z);
      if (far < best) [best, what] = [far, g];
    }
    const opens = input.pressed("notebook") || !what && input.device === "touch" && pressed("use");
    if (opens && !this.fighting && hero.ground) {
      this.reading = notebook(new Page(), world.scene);
      [hud.shown, hud.covered] = [false, true];
      hero.hold();
      return;
    }
    if (!what) return;
    hud.prompt = `{do}   ${what.prompt}`;
    if (!pad.want("use")) return;
    hud.prompt = "";
    if (what === this.goal) {
      this.chosen = what;
      return;
    }
    const o = what;
    if (!o.again) this.offers = this.offers.filter((q) => q !== o);
    this.run(this.does(o));
  }
  *does(o) {
    this.doing = true;
    this.hero.hold();
    this.faces(o.x, o.z);
    if (o.found) {
      vars.set("found", this.number("found") + 1);
      audio.play("take", { volume: 0.5 });
    }
    yield* o.does();
    this.hero.release();
    this.doing = false;
  }
  /** The light at the place where he should go. */
  guide() {
    const [b, r] = [this.beam?.mesh, this.beamRing?.mesh];
    const g = this.hud.shown ? this.goal : void 0;
    if (b) b.visible = g !== void 0;
    if (r) r.visible = g !== void 0;
    const gone = g ? long(this.hero.x - g.x, this.hero.z - g.z) : 0;
    this.hud.goal = g && gone > (g.prompt ? 1.5 : 3) ? { ...this.eye.picture(g.x, g.y + 1.7, g.z), far: gone } : void 0;
    if (!g || !b || !r) return;
    const [t, q] = [this.beam?.transform3D, this.beamRing?.transform3D];
    const near = smooth((long(this.hero.x - g.x, this.hero.z - g.z) - g.near) / 4);
    const beat = 0.75 + math.sin(this.clock * 3) * 0.25;
    if (t) [t.x, t.y, t.z] = [g.x, g.y, g.z];
    if (q) [q.x, q.y, q.z, q.scaleX, q.scaleZ] = [g.x, g.y + 0.05, g.z, 1.5 + beat * 0.3, 1.5 + beat * 0.3];
    b.tint = 4292385280 + Math.round(90 * beat * near) >>> 0;
    r.tint = 4292385280 + Math.round(200 * beat) >>> 0;
  }
  /** He has fallen: the picture goes, and he begins again at the last place to save. */
  falls(dt) {
    if (this.dying === 0) {
      world.pace(0.35, 0.9);
      audio.play("heart", { volume: 0.8 });
      audio.music(void 0, { fade: 1.2 });
      vars.set("tries", this.number("tries") + 1);
      vars.set("falls", this.number("falls") + 1);
      this.count();
      this.locked = void 0;
    }
    this.dying += dt;
    world.look.fadeColor = 67505407;
    world.look.fade = smooth((this.dying - 0.7) / 0.9);
    if (this.dying > 1.9) world.reloadScene();
  }
  /** Where he last stood on firm ground, and for how long he has done so. */
  lost = /* @__PURE__ */ new Map();
  firm = { x: 0, y: 0, z: 0, since: 0 };
  /** Whoever falls out of the world is put back to where he last stood. It should never be needed. */
  net(dt) {
    const { hero, firm } = this;
    if (hero.ground && hero.doing === "free") {
      firm.since += dt;
      if (firm.since > 0.5) this.firm = { x: hero.x, y: hero.y, z: hero.z, since: 0 };
    } else firm.since = 0;
    for (const f of this.foes) {
      const was = this.lost.get(f);
      const here = was && long(f.x - was.x, f.z - was.z) < 1.5 ? was : { since: 0, x: f.x, z: f.z, behind: false };
      this.lost.set(f, here);
      const far = f.solid && (f.y > this.firm.y + 5.2 || f.y < this.firm.y - 7);
      if (Math.floor(this.clock * 4) !== Math.floor((this.clock - dt) * 4)) here.behind = f.solid && this.walled(f);
      here.since = far ? here.since + dt * 2 : here.behind ? here.since + dt : 0;
      if (here.since < 8) continue;
      const [x, z] = this.open(2, 4);
      f.put(x, floorAt(x, z, hero) + 0.05, z, bearing(hero.x - x, hero.z - z));
      here.since = 0;
    }
    if (hero.y > this.firm.y - 14 || hero.doing === "held") return;
    hero.put(this.firm.x, this.firm.y + 0.1, this.firm.z, hero.yaw);
    hero.life = Math.max(1, hero.life - 10);
    this.eye.settle(hero.yaw);
  }
  /** There is a wall between the two of them. */
  walled(at) {
    const { hero } = this;
    const [x, y, z] = [at.x - hero.x, at.y - hero.y, at.z - hero.z];
    const far = long(x, z);
    if (far < 1 || far > 18) return false;
    return physics.raycast3D({ x: hero.x, y: hero.y + 1.3, z: hero.z }, { x: x / far, y: y / far, z: z / far }, { maxDistance: far, mask: 1 }) !== void 0;
  }
  /** A place near him with nothing between; right beside him when there is none. */
  open(near, far) {
    const { hero } = this;
    for (let i = 0; i < 12; i += 1) {
      const [x, z] = this.around(near, far);
      if (!this.walled({ x, y: hero.y, z })) return [x, z];
    }
    return [hero.x + math.sin(hero.yaw), hero.z + math.cos(hero.yaw)];
  }
  /** Beginning of a place: out of the dark. */
  *dawn(seconds) {
    for (let t = 0; t < seconds; t += 1 / 60) {
      world.look.fadeColor = 67505407;
      world.look.fade = 1 - smooth(t / seconds);
      yield;
    }
    world.look.fade = 0;
  }
  /** And the end of one: everything goes dark, then the next place begins. */
  *leave(scene, at) {
    this.hero.hold("calm");
    this.hud.shown = false;
    for (let t = 0; t < 1.1; t += 1 / 60) {
      world.look.fadeColor = 67505407;
      world.look.fade = smooth(t / 1);
      yield;
    }
    this.count();
    vars.set("check", "");
    vars.set("tries", 0);
    world.loadScene(scene, at);
    yield* wait(9);
  }
  /** Writes down what the page at the end of the chapter shows. */
  count() {
    const { counted, clock, style, struck } = this;
    vars.set("time", this.number("time") + clock - counted.clock);
    vars.set("best", Math.max(this.number("best"), style.best));
    vars.set("style", this.number("style") + style.sum - counted.sum);
    vars.set("struck", this.number("struck") + struck - counted.struck);
    this.counted = { clock, sum: style.sum, struck };
  }
  /** Something heals him. */
  mend(much) {
    const { hero, fx } = this;
    if (hero.life >= hero.most) return;
    hero.life = Math.min(hero.most, hero.life + much);
    hero.glow = 1.2;
    fx.water(hero.x, hero.y + 0.6, hero.z, 10);
    audio.play("take", { at: hero.entity, volume: 0.5 });
  }
  /** They come up, one after the other, and the tale goes on when none of them is left. */
  *wave(foes, near = 3.6, far = 6.5) {
    for (const f of foes) {
      f.wake(...this.around(near, far));
      yield* wait(0.35);
    }
    while (this.standing > 0) yield;
  }
  /**
   * A fight that goes on: as many as `most` at the same time, and when one falls the next one comes, until all of them have been there. The letters say
   * who: s a Siltbound, g a Glass Echo, w a wisp.
   */
  *flood(who, most, near = 4, far = 7) {
    let [next, quiet] = [0, 0];
    while (next < who.length || this.standing > 0) {
      quiet -= 1 / 60;
      if (next < who.length && quiet <= 0 && this.standing < most) {
        const kind = who[next];
        const f = this.foes.find((q) => (q.doing === "asleep" || q.doing === "gone") && q.letter === kind);
        if (f) {
          f.wake(...this.around(near, far));
          next += 1;
          quiet = next < most ? 0.4 : 0.9;
        }
      }
      yield;
    }
  }
  /** Tells something beside everything else. */
  run(tale) {
    this.tales.push(tale);
  }
  get fighting() {
    return this.foes.some((f) => f.solid);
  }
  /** How many are still there or still to come up. */
  get standing() {
    return this.foes.filter((f) => f.doing !== "asleep" && f.doing !== "gone").length;
  }
  inside(x, z, _radius, _who) {
    return [x, z];
  }
  lands(x, z, radius) {
    return this.inside(x, z, radius);
  }
  /** For the test player: a wave over the floor that reaches him in so many seconds, and whether it is too high to jump. */
  comes() {
    return void 0;
  }
  wellTimed(of, foe) {
    if (this.clock - this.slow < 0.5) return;
    this.slow = this.clock;
    world.pace(0.28, 0.42);
    this.style.add(of === "dodge" ? "At the last moment" : "Turned aside", 45);
    this.hero.charges = Math.min(2, this.hero.charges + 1);
    audio.play("stretch", { volume: 0.7 });
    this.fx.flash(this.hero.x, this.hero.y + 1.2, this.hero.z, 3219849215, 0.6, 0.3);
    this.fx.stretch();
    if (of === "guard") foe.turnedAside();
    else this.hero.answer = 0.7;
  }
  /** The notebook is open: nothing else goes on. */
  reading;
  onUpdate(dt) {
    const { hero, foes, pad } = this;
    if (this.reading) {
      this.hud.update(dt);
      if (!this.reading.next().done) return;
      this.reading = void 0;
      [this.hud.shown, this.hud.covered] = [true, false];
      pad.forget();
      hero.release();
    }
    this.clock += dt;
    this.bot?.update(dt);
    pad.read();
    if (hero.doing === "dead") this.falls(dt);
    this.net(dt);
    this.aim();
    this.prompts();
    hero.update(dt);
    this.ghost.update(dt);
    for (const f of foes) f.update(dt);
    for (let i = 0; i < foes.length; i += 1) {
      const a = foes[i];
      if (!a?.solid) continue;
      if (hero.doing !== "dodge" && hero.doing !== "step" && hero.up && !a.lies) apart(hero, a, 0.35);
      for (let k = i + 1; k < foes.length; k += 1) {
        const b = foes[k];
        if (b?.solid) apart(a, b, 0.5);
      }
    }
    this.style.update(dt);
    for (const t of [...this.tales]) if (t.next().done) this.tales = this.tales.filter((o) => o !== t);
    this.softens();
    this.always(dt);
    this.eye.update(dt);
    if (hero.ground) this.ground = hero.y;
    const { x, z } = this.eye.middle;
    this.air.update(dt, x, this.ground, z);
    this.fx.face = this.eye.yaw;
    this.fx.follow(hero.x, hero.y, hero.z);
    this.fx.update(dt);
    this.pieces.update(dt);
    this.mark();
    this.guide();
    this.hud.update(dt);
    this.bot?.report();
    if (!this.opens) return;
    if (!cinematics.play(vars.get("speech") === "en" ? this.opens : `${this.opens}-tn`)) throw new Error(`there is no scene ${this.opens} here`);
    this.opens = "";
  }
  /** Called by the hero when somebody has struck him. */
  wasStruck() {
    this.struck += 1;
  }
  /** Lets him look somewhere, for scenes and prompts. */
  faces(x, z) {
    this.hero.yaw = bearing(x - this.hero.x, z - this.hero.z);
  }
  /** For the test player: a place on the way, when the light of the goal cannot be reached straight on. */
  route() {
    return void 0;
  }
  /** Something that this place does in every step. */
  always(_dt) {
  }
  // ---- whom he means ----
  aim() {
    const { pad, hero } = this;
    if (this.locked && (!this.locked.solid || long(this.locked.x - hero.x, this.locked.z - hero.z) > SIGHT + 4)) {
      this.locked = this.nearest(void 0, 0);
    }
    if (pad.want("lock", 0)) {
      this.locked = this.locked ? void 0 : this.nearest(void 0, 0);
      if (this.locked) {
        this.eye.meet(this.locked.x, this.locked.z);
        audio.play("lock", { volume: 0.4 });
      }
    }
    if (this.locked && pad.want("next", 0)) {
      const next = this.nearest(this.locked, 1);
      if (next) {
        this.locked = next;
        this.eye.meet(next.x, next.z);
        audio.play("lock", { volume: 0.4, pitch: 1.2 });
      }
    }
  }
  /** The best one in view; with `after`, the next one to the right of it, and at the end the first one again. */
  nearest(after, _side) {
    const { hero, eye } = this;
    const seen = this.foes.filter((f) => f.solid && f !== after && long(f.x - hero.x, f.z - hero.z) < SIGHT).map((f) => {
      const off = math.atan2(math.sin(math.atan2(hero.x - f.x, hero.z - f.z) - eye.yaw), math.cos(math.atan2(hero.x - f.x, hero.z - f.z) - eye.yaw));
      return { f, off: -off, much: long(f.x - hero.x, f.z - hero.z) + Math.abs(off) * 5 };
    });
    if (!after) return seen.sort((a, b) => a.much - b.much)[0]?.f;
    const was = -math.atan2(
      math.sin(math.atan2(hero.x - after.x, hero.z - after.z) - eye.yaw),
      math.cos(math.atan2(hero.x - after.x, hero.z - after.z) - eye.yaw)
    );
    const right = seen.filter((s) => s.off > was).sort((a, b) => a.off - b.off);
    return (right[0] ?? seen.sort((a, b) => a.off - b.off)[0])?.f;
  }
  /** The small light on whom he means; its colour says how much is left of them. */
  mark() {
    const e = world.find("Lock mark");
    const [t, m] = [e?.transform3D, e?.mesh];
    if (!t || !m) return;
    const f = this.locked;
    m.visible = f !== void 0;
    if (!f) return;
    const [x, z] = [math.sin(this.eye.yaw), math.cos(this.eye.yaw)];
    const out = f.radius + 0.25;
    [t.x, t.y, t.z, t.yaw] = [f.x + x * out, f.y + f.tall * 0.66, f.z + z * out, this.clock * 2.5];
    const left = math.clamp(f.life / f.most, 0, 1);
    m.tint = left > 0.6 ? 3942055935 : left > 0.3 ? 4291322111 : 4283447551;
  }
  /** A place around him from which somebody can come up. */
  around(near, far) {
    const a = this.eye.yaw + rng.range(-1.2, 1.2);
    const r = rng.range(near, far);
    return clearPlace(this.hero, a, r, 0.6, (x, z) => this.room(x, z, 0.8));
  }
  /** Where somebody may come up: inside the room of the fight, also when the fight has not begun yet. */
  room(x, z, radius) {
    return this.inside(x, z, radius);
  }
  number(name) {
    return Number(vars.get(name) ?? 0);
  }
};

// project:scripts/voices-surface.ts
var VOICES = {
  "Youssef: The last metro. As if nothing happened.": ["say-0a505032", 2.22, "say-0a505032", 2.22],
  "Rania: Come on. I want to check something.": ["say-a7b63af8", 2.33, "say-a7b63af8", 2.33],
  "Youssef: We walked the whole avenue. Underneath it.": ["say-bbd1bb52", 2.12, "say-bbd1bb52", 2.12],
  "Youssef: That's Mum's notebook.": ["say-4efb39c5", 1.03, "say-4efb39c5", 1.03],
  "Rania: This is the last thing she drew.": ["say-26da57f5", 1.51, "say-26da57f5", 1.51],
  "Youssef: Six rings. Six letters. Tunis is the H.": ["say-110e605f", 3.55, "say-110e605f", 3.55],
  "Rania: It's late, Youssef.": ["say-7a1fc5a9", 1.42, "say-7a1fc5a9", 1.42],
  "Youssef: That thing had a key. With a blue ribbon.": ["say-54555116", 2.29, "say-54555116", 2.29],
  "Rania: Lots of keys have a ribbon.": ["say-acd7829e", 1.57, "say-acd7829e", 1.57],
  "Youssef: Ours is blue.": ["say-b59633d2", 0.96, "say-b59633d2", 0.96],
  "Youssef: It's still knocking. Just further away.": ["say-94d5be04", 2.12, "say-94d5be04", 2.12]
};

// project:scripts/surface.ts
var WAY3 = [
  [27.8, 158.6],
  [23, 151.2],
  [15.6, 138.6],
  [13.1, 133.5]
];
var TAXI = { x: 13.4, z: 131, r: 2 };
var Surface = class extends Stage {
  voices = VOICES;
  rania;
  leads = 0;
  ended = false;
  tram = 0;
  ready() {
    this.can = { launch: true, echo: true, climb: false };
    const r = world.find("Rania");
    if (!r) throw new Error("Rania is not here");
    this.rania = new Friend(r);
    this.rania.look = this.hero;
    audio.ambience("air-street", { fade: 2, volume: 0.6 });
  }
  inside(x, z, radius) {
    let [ax, az] = [Math.min(33.6 - radius, Math.max(10.2 + radius, x)), Math.min(170.6 - radius, Math.max(132.2 + radius, z))];
    if (ax > 26.8 && ax < 29.2 && az > 159 && az < 163.8) return [Math.min(29.2 - radius, Math.max(26.8 + radius, ax)), az];
    if (ax > 23.5 - radius && az > 159.5 - radius) {
      if (ax - 23.5 < az - 159.5) ax = 23.5 - radius;
      else az = 159.5 - radius;
    }
    const [dx, dz] = [ax - TAXI.x, az - TAXI.z];
    const far = Math.max(0.01, long(dx, dz));
    if (far < TAXI.r + radius) [ax, az] = [TAXI.x + dx / far * (TAXI.r + radius), TAXI.z + dz / far * (TAXI.r + radius)];
    return [ax, az];
  }
  onCinematicEvent(name) {
    const m = name.startsWith("shine") ? world.find("Shard clay")?.mesh : void 0;
    if (m) m.glowStrength = Number(name.slice(6)) / 10;
  }
  always(dt) {
    const { rania } = this;
    this.air.rain = this.ended ? "none" : "falls";
    this.air.has(...this.ended ? [] : ["fx-leaves"]);
    const to = WAY3[this.leads];
    if (to && rania.there && (this.leads < 1 || long(this.hero.x - rania.x, this.hero.z - rania.z) < 6.5)) {
      rania.goes(to[0], to[1]);
      this.leads += 1;
      if (this.leads === WAY3.length) this.run(this.opens2());
    }
    rania.update(dt, this.eye);
    this.tram += dt;
    const t = world.find("Metro")?.transform3D;
    if (t) t.x = 60 - Math.min(120, this.tram * 5.5);
  }
  /** She lays the notebook on the bonnet. */
  *opens2() {
    yield* until(() => this.rania.there);
    this.rania.look = { x: TAXI.x, z: TAXI.z };
    this.rania.act("bend", 1.6);
    yield* wait(0.7);
    for (const m of ["page", "dark"]) world.find(`Notebook ${m}`)?.teleport(12.843, 0.921, 132.14);
    audio.play("page-turn", { volume: 0.8 });
  }
  *tale() {
    const { hero, rania, hud } = this;
    hero.put(28, 0.06, 163.2, 0);
    hero.carry(false);
    rania.put(29, 0, 161.4, bearing(-1, 1.8));
    this.leads = 9;
    this.eye.settle(0.95, 0.12);
    this.run(this.dawn(1.6));
    audio.play("tram", { volume: 0.35 });
    yield* wait(1.7);
    this.chat(
      ["Youssef", "The last metro. As if nothing happened."],
      ["Rania", "Come on. I want to check something."],
      ["Youssef", "We walked the whole avenue. Underneath it."]
    );
    yield* wait(1.4);
    this.leads = 0;
    this.offers.push({
      ...{ x: 19.4, y: 0, z: 151.4, near: 1.6, prompt: "Listen", found: true },
      *does() {
        yield* listens();
      }
    });
    const listens = this.listens.bind(this);
    hud.task("Go with Rania", 5);
    yield* this.reach({ x: 12, y: 0, z: 133.3, near: 1.2, prompt: "Lay the shard down" });
    hero.hold("calm", 0.2);
    this.faces(12.84, 132.1);
    yield* until(() => rania.there);
    yield* this.talk(
      ["Youssef", "That's Mum's notebook."],
      ["Rania", "This is the last thing she drew."],
      ["Youssef", "Six rings. Six letters. Tunis is the H."],
      ["Rania", "It's late, Youssef."]
    );
    yield* this.talk(["Youssef", "That thing had a key. With a blue ribbon."], ["Rania", "Lots of keys have a ribbon."], ["Youssef", "Ours is blue."]);
    yield* this.scene("cin-ch01-06");
    yield* this.end();
  }
  /** What is left in the crack. */
  *listens() {
    this.hero.hold("kneel", 0.2);
    yield* wait(0.6);
    for (const after of [0.32, 0.32, 0.55, 0.9]) {
      audio.play("drum", { volume: after > 0.8 ? 0.3 : 0.18, pitch: after > 0.8 ? 0.6 : 0.8 });
      yield* wait(after);
    }
    yield* this.talk(["Youssef", "It's still knocking. Just further away."]);
  }
  /** The page at the end. */
  *end() {
    const page = new Page();
    this.ended = true;
    this.hud.shown = false;
    this.hero.hold();
    this.count();
    page.night(1);
    world.look.fade = 0;
    Page.over();
    audio.ambience(void 0, { fade: 3 });
    const { rows, mark } = Page.results();
    for (let t = 0; t < 1; t += 1 / 80) {
      page.heading("CHAPTER I COMPLETE", "The Night That Never Ended", smooth(t));
      yield;
    }
    audio.play("toll", { volume: 0.4 });
    yield* wait(0.6);
    for (let i = 1; i <= rows.length; i += 1) {
      page.rows(rows.slice(0, i), 1);
      audio.play("lock", { volume: 0.3 });
      yield* wait(i === rows.length ? 0.7 : 0.28);
    }
    page.mark(mark, 1);
    audio.play("toll", { volume: 0.5, pitch: 1.3 });
    yield* wait(0.8);
    vars.set("check", "over");
    if (this.number("bot") > 0) return;
    for (; ; ) {
      const at = yield* page.choose(["Play it again", "Choose a part"], 446);
      if (at === 0) {
        page.fresh();
        vars.set("check", "begin");
        world.loadScene("avenue");
        yield* wait(9);
      }
      page.heading("", "", 0);
      page.rows([], 0);
      page.mark("", 0);
      yield* page.parts(140);
      page.heading("CHAPTER I COMPLETE", "The Night That Never Ended", 1);
      page.rows(rows, 1);
      page.mark(mark, 1);
    }
  }
};
export {
  Surface as default
};
