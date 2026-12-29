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
function* before(seconds, what) {
  for (let left = seconds; left > 0 && !what(); left -= 1 / 60) yield;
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

// project:scripts/crowd.ts
var NATURAL = 1.3;
var [WEST, EAST] = [205, -236];
var FIRST = -206;
var end = (lane) => Math.abs(lane) < 5 ? FIRST : EAST;
var Crowd = class {
  constructor(hero) {
    this.hero = hero;
    for (let i = 1; i < 60; i += 1) {
      const e = world.find(`Passer ${i}`);
      const t = e?.transform3D;
      if (!e || !t) break;
      const p = {
        e,
        x: t.x,
        z: t.z < end(t.x) ? 2 * end(t.x) - t.z : t.z,
        way: i % 2 ? -1 : 1,
        lane: t.x,
        speed: rng.range(1.05, 1.5),
        yaw: t.yaw,
        aside: 0,
        gone: false
      };
      this.all.push(p);
      if (e.animation) e.animation.speed = p.speed / NATURAL;
    }
  }
  hero;
  all = [];
  /** Where they run from. */
  fear;
  /** Something has happened there: whoever can see it runs away from it. */
  flee(x, z) {
    this.fear = { x, z };
    for (const p of this.all) if (p.e.animation) p.e.animation.speed = 2.5;
  }
  /** Nobody is out any more. */
  empty() {
    for (const p of this.all) this.away(p);
  }
  away(p) {
    p.gone = true;
    p.e.teleport(p.x, -30, p.z);
  }
  update(dt) {
    const { hero, fear } = this;
    for (const p of this.all) {
      if (p.gone) continue;
      const [hx, hz] = [p.x - hero.x, p.z - hero.z];
      const near = long(hx, hz);
      let speed = p.speed;
      if (fear) {
        speed = 3.6;
        p.way = p.z > fear.z ? 1 : -1;
        if (near > 46) {
          this.away(p);
          continue;
        }
      } else if (p.z > WEST) p.way = -1;
      else if (p.z < end(p.lane)) p.way = 1;
      const ahead = (hero.z - p.z) * p.way;
      const want = ahead > -0.4 && ahead < 3 && Math.abs(hero.x - p.lane) < 0.9 ? p.lane >= hero.x ? 0.95 : -0.95 : 0;
      p.aside += math.clamp(want - p.aside, -1.6 * dt, 1.6 * dt);
      const x = p.lane + p.aside;
      const dx = x - p.x;
      [p.x, p.z] = [x, p.z + p.way * speed * dt];
      if (near < 0.55 && near > 0.01) [p.x, p.z] = [p.x + hx / near * (0.55 - near), p.z + hz / near * (0.55 - near)];
      p.yaw = turned(p.yaw, bearing(dx / Math.max(dt, 1e-3), p.way * speed), dt * 5);
      const t = p.e.transform3D;
      if (t) [t.x, t.z, t.yaw] = [p.x, p.z, p.yaw];
    }
  }
};
var Runner = class {
  constructor(e, way, speed = 3.8) {
    this.e = e;
    this.way = way;
    this.speed = speed;
    const [x, z] = way[0] ?? [0, 0];
    e.teleport(x, 0.05, z);
    if (e.animation) e.animation.speed = 2.6;
    e.playAnimation("walk");
  }
  e;
  way;
  speed;
  at = 0;
  update(dt) {
    const [t, to] = [this.e.transform3D, this.way[this.at]];
    if (!t || !to) return;
    const [x, z] = [to[0] - t.x, to[1] - t.z];
    const far = long(x, z);
    if (far < 0.2) {
      this.at += 1;
      if (this.at >= this.way.length) this.e.teleport(t.x, -30, t.z);
      return;
    }
    const step = Math.min(far, this.speed * dt);
    [t.x, t.z, t.yaw] = [t.x + x / far * step, t.z + z / far * step, turned(t.yaw, bearing(x, z), dt * 9)];
  }
};
var Traffic = class {
  constructor(hero) {
    this.hero = hero;
    for (let i = 1; i < 40; i += 1) {
      const e = world.find(`Car ${i}`);
      const t = e?.transform3D;
      if (e && t) this.all.push({ e, lane: t.x, way: t.x < 0 ? 1 : -1, z: t.z, speed: 0 });
    }
  }
  hero;
  all = [];
  /** They stand still: the road is closed. */
  closed = false;
  update(dt) {
    const { hero } = this;
    for (const c of this.all) {
      let free = this.closed ? 0 : 40;
      const front = c.z + c.way * 2.4;
      const him = (hero.z - front) * c.way;
      if (Math.abs(hero.x - c.lane) < 1.7 && him > -4 && him < 16) free = Math.min(free, him - 2);
      for (const o of this.all) {
        const gap = (o.z - c.z) * c.way;
        if (o !== c && o.lane === c.lane && gap > 0) free = Math.min(free, gap - 7);
      }
      const want = math.clamp(free * 0.9, 0, 8.5);
      c.speed += math.clamp(want - c.speed, -9 * dt, 2.6 * dt);
      c.z += c.way * c.speed * dt;
      if (c.way > 0 && c.z > 235) c.z = -262;
      if (c.way < 0 && c.z < -262) c.z = 235;
      const t = c.e.transform3D;
      if (t) t.z = c.z;
      const [x, z] = [hero.x - c.lane, hero.z - c.z];
      if (Math.abs(x) < 1.2 && Math.abs(z) < 2.4 && hero.y < 1.2) hero.asideX += (x < 0 ? -1 : 1) * (1.2 - Math.abs(x)) * 0.5;
    }
  }
  /** Nobody drives here any more. */
  empty() {
    this.closed = true;
    for (const c of this.all) if (c.z > 60 && c.z < 215) [c.z, c.speed] = [-300, 0];
  }
};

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
var RISE = {
  silt: {
    climb: [
      -1.518,
      -1.494,
      -1.469,
      -1.442,
      -1.414,
      -1.383,
      -1.355,
      -1.326,
      -1.298,
      -1.27,
      -1.242,
      -1.214,
      -1.185,
      -1.155,
      -1.125,
      -1.098,
      -1.074,
      -1.054,
      -1.037,
      -1.021,
      -1.005,
      -0.989,
      -0.972,
      -0.952,
      -0.93,
      -0.906,
      -0.879,
      -0.849,
      -0.818,
      -0.786,
      -0.754,
      -0.724,
      -0.695,
      -0.67,
      -0.648,
      -0.629,
      -0.615,
      -0.604,
      -0.596,
      -0.59,
      -0.585,
      -0.579,
      -0.57,
      -0.555,
      -0.534,
      -0.509,
      -0.479,
      -0.445,
      -0.407,
      -0.365,
      -0.322,
      -0.28,
      -0.241,
      -0.204,
      -0.169,
      -0.137,
      -0.107,
      -0.079,
      -0.054,
      -0.033,
      -0.016,
      -5e-3,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0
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

// project:scripts/foe.ts
var Foe = class extends Body {
  constructor(entity, field, figure, size, radius, tall, most) {
    super(entity, figure, size, radius, tall);
    this.field = field;
    this.most = most;
    this.life = most;
    this.body = entity.find("Body");
    this.gravity = 22;
  }
  field;
  most;
  doing = "asleep";
  since = 0;
  life;
  harm;
  /** Blows that it took without a pause. */
  row = 0;
  calm = 0;
  body;
  met = /* @__PURE__ */ new Set();
  /** Which of its hits it strikes with now. */
  flown = 0;
  glow = 0;
  quietGlow = 0;
  shown = -1;
  glinted = false;
  stunned = 0;
  /** Nobody sees it before it wakes. */
  waits = true;
  /** Whether it can be struck and looked at. */
  get solid() {
    return this.doing !== "asleep" && this.doing !== "gone" && this.doing !== "dies" && this.doing !== "rises" && this.doing !== "held";
  }
  get over() {
    return this.doing === "gone";
  }
  get lies() {
    return this.doing === "lies";
  }
  /** It raises itself or strikes. */
  get threat() {
    return this.doing === "warns" || this.doing === "strikes";
  }
  /** Seconds until its blow lands: large when none is coming. For whoever plays by themselves. */
  get soon() {
    const h = this.harm;
    if (!h || !this.threat) return 9;
    if (this.doing === "warns") return h.warn - this.since + ((h.hits[0]?.[0] ?? h.hold) - h.hold) / h.quick;
    const next = h.hits.find(([, b]) => b > this.at);
    return next ? Math.max(0, (next[0] - this.at) / h.quick) : 9;
  }
  /** How far away its blow can still be felt. */
  get wide() {
    return (this.harm?.reach ?? 1) + (this.harm?.step ?? 0) + 1.2;
  }
  get pale() {
    return this.harm?.pale ?? true;
  }
  begin(doing) {
    if (this.threat && doing !== "strikes") this.field.turns.give(this);
    [this.doing, this.since] = [doing, 0];
  }
  update(dt) {
    const away = this.doing === "asleep" || this.doing === "gone";
    const m = this.waits ? this.body?.mesh : void 0;
    if (m && m.visible === away) m.visible = !away;
    if (away) return;
    this.read();
    this.since += dt;
    this.calm += dt;
    if (this.calm > 1.4) this.row = 0;
    if (this.still > 0) {
      this.move(dt);
      return;
    }
    this.act(dt);
    if (this.over) return;
    this.shine(dt);
    this.move(dt);
  }
  act(dt) {
    switch (this.doing) {
      case "warns":
        this.warns(dt);
        break;
      case "strikes":
        this.strikes();
        break;
      case "rests":
        this.stop(dt);
        if (this.since > (this.harm?.rest ?? 0.6)) this.begin("comes");
        break;
      case "flinches":
        this.stop(dt);
        if (this.since > this.sore) this.begin("comes");
        break;
      case "flies":
        this.flies(dt);
        break;
      case "lies":
        this.stop(dt);
        if (this.since > 0.95) {
          this.begin("gets up");
          this.play("up", 2.3, 0.15, 0.3);
        }
        break;
      case "gets up":
        this.stop(dt);
        if (this.at > 2.5) this.begin("comes");
        break;
      case "dies":
        this.dies(dt);
        break;
      case "dazed":
        this.stop(dt);
        if (this.since > this.stunned) this.begin("comes");
        break;
      case "comes":
        this.think(dt);
        break;
      default:
        this.stop(dt);
    }
  }
  stop(dt) {
    const less2 = 1 - soft(12, dt);
    this.vx *= less2;
    this.vz *= less2;
  }
  /** Walks that way and looks at him. */
  goes(x, z, speed, dt, clip, natural, turn = 6) {
    const far = long(x, z);
    const [gx, gz] = far > 0.01 ? [x / far * speed, z / far * speed] : [0, 0];
    const by = soft(8, dt);
    this.vx += (gx - this.vx) * by;
    this.vz += (gz - this.vz) * by;
    this.looks(dt, turn);
    const now = long(this.vx, this.vz);
    if (now < 0.12) this.go("idle", 1, 0.25);
    else this.go(clip, math.clamp(now / natural, 0.4, 3.4), 0.25);
  }
  looks(dt, turn) {
    const [x, z] = this.target();
    this.yaw = turned(this.yaw, bearing(x - this.x, z - this.z), dt * turn);
  }
  /** Where it thinks he is: the echo that he left can take a blow for him. */
  target() {
    const { hero, ghost } = this.field;
    if (this.doing === "warns" && ghost.there && this.fooled) return ghost.place;
    return [hero.x, hero.z];
  }
  fooled = false;
  // ---- its blows ----
  raise(h) {
    this.harm = h;
    this.met.clear();
    [this.glinted, this.fooled] = [false, false];
    this.begin("warns");
    this.play(h.clip, (h.hold - h.from) / Math.min(h.up ?? h.warn, h.warn), 0.18, h.from);
  }
  warns(dt) {
    const h = this.harm;
    if (!h) return;
    this.stop(dt);
    if (this.at >= h.hold) this.rate = 0;
    const { ghost, fx } = this.field;
    if (ghost.there && !this.fooled) this.fooled = true;
    const left = h.warn - this.since;
    if (left > 0.12) this.looks(dt, h.turn);
    this.glow = Math.max(this.quietGlow, 0.95 * math.clamp(1 - left / 0.45, 0, 1));
    if (left < 0.36 && !this.glinted) {
      this.glinted = true;
      const at = this.hand();
      fx.warns(at[0], at[1], at[2], h.pale);
      audio.play(h.pale ? "warn" : "warn-red", { at: this.entity, volume: this.field.eye.side(this.x, this.z) === 0 ? 0.5 : 0.95, far: 40 });
      if (this.field.eye.side(this.x, this.z) !== 0) this.field.hud.beside(this.field.eye.side(this.x, this.z), h.pale);
    }
    if (left <= 0) {
      this.begin("strikes");
      this.rate = h.quick;
      if (h.step === 0) this.rooted = true;
      audio.play("swing", { at: this.entity, volume: 0.6, pitch: 0.7 });
    }
  }
  /** Which way a blow of his goes on when it has met this one. */
  get beyond() {
    const { hero } = this.field;
    return bearing(this.x - hero.x, this.z - hero.z);
  }
  /** Where the blow comes from, for the glint. */
  hand() {
    return [this.x + this.aheadX * 0.45, this.y + this.tall * 0.9, this.z + this.aheadZ * 0.45];
  }
  swept = -1;
  strikes() {
    const h = this.harm;
    if (!h) return;
    const first = h.hits[0]?.[0] ?? 0;
    if (h.step > 0) {
      const time2 = Math.max(0.05, (first - h.hold) / h.quick);
      const speed = this.at < first + 0.05 ? h.step / time2 : 0;
      [this.vx, this.vz] = [this.aheadX * speed, this.aheadZ * speed];
      if (this.gap(this.field.hero) < 0.25) [this.vx, this.vz] = [this.vx * 0.2, this.vz * 0.2];
    }
    const now = h.hits.findIndex(([a, b]) => this.at >= a && this.at <= b);
    if (now >= 0 && now !== this.swept) this.field.pieces.blow(this, h.throws ? "heavy" : "light");
    this.swept = now;
    h.hits.forEach(([a, b], i) => {
      if (this.at >= a && this.at <= b && !this.met.has(i) && this.reaches(h)) {
        const was = this.field.hero.take(h, this);
        if (was === "missed") return;
        this.met.add(i);
        this.still = was === "turned" ? 6 : 4;
      }
    });
    if (this.at >= h.end) {
      this.glow = this.quietGlow;
      this.begin("rests");
    }
  }
  reaches(h) {
    const { hero } = this.field;
    if (hero.y > this.y + h.high || hero.y + hero.tall < this.y) return false;
    const far = long(hero.x - this.x, hero.z - this.z) - hero.radius;
    return far <= h.reach && (far < 0.3 || Math.abs(this.off(hero.x, hero.z)) <= h.arc);
  }
  // ---- struck ----
  /** How long it holds itself after a small blow. */
  sore = 0.4;
  /** Whether it is not there any more when the blow comes. */
  slips(_b) {
    return false;
  }
  /** Turned aside: the hero stood against its blow. */
  turnedAside() {
    this.stun(1.1, "hit");
  }
  /** Cannot do anything for a while. */
  stun(seconds, clip = "shock") {
    if (!this.solid) return;
    this.glow = this.quietGlow;
    if (this.doing !== "dazed" || clip !== this.clip) this.play(clip, 1.1, 0.08);
    this.begin("dazed");
    this.stunned = seconds;
  }
  take(b, _by, fromX = _by.x, fromZ = _by.z) {
    if (!this.solid) return "missed";
    if (this.slips(b)) return "missed";
    const { style } = this.field;
    const [x, z] = [this.x - fromX, this.z - fromZ];
    const far = Math.max(0.1, long(x, z));
    if (this.doing === "warns") style.add("Not today", 16);
    this.life -= b.harm;
    this.row += 1;
    this.calm = 0;
    this.still = b.stop + 1;
    this.glow = b.kind === "light" ? 0.9 : 1.3;
    const high = !this.ground || this.doing === "flies";
    this.bleeds(b, this.x - x / far * this.radius * 0.7, this.y + this.tall * (high ? 0.45 : 0.62), this.z - z / far * this.radius * 0.7);
    audio.play(b.sound, { at: this.entity, volume: 0.85, pitch: rng.range(0.92, 1.08) });
    this.reels(b, x / far, z / far, high);
    return "hit";
  }
  /** How a blow moves it. */
  reels(b, x, z, high) {
    [this.vx, this.vz] = [0, 0];
    const dead = this.life <= 0;
    if (!dead && b.kind !== "slam") this.yaw = bearing(-x, -z);
    if (high) {
      this.begin("flies");
      this.flown += 1;
      if (b.kind === "slam") {
        [this.vy, this.kx, this.kz] = [-20, x, z];
        this.play("down", 1.6, 0.05, 0.3);
      } else {
        this.vy = b.kind === "launch" ? b.lift * 0.6 : Math.max(0.4, 3.2 - this.flown * 0.32);
        [this.kx, this.kz] = [x * b.push * 0.35, z * b.push * 0.35];
        this.play("thrown", 1.4, 0.05, 0.25);
      }
      return;
    }
    if (this.doing === "lies" && b.kind === "light") {
      this.since = Math.max(0, this.since - 0.25);
      return;
    }
    [this.kx, this.kz] = [x * b.push, z * b.push];
    if (b.kind === "launch" || b.kind === "heavy" && b.lift > 0) {
      this.flown = 0;
      this.leap(b.lift);
      this.begin("flies");
      this.play("thrown", b.kind === "launch" ? 0.9 : 1.4, 0.05, 0.1);
    } else if (b.kind === "slam" || dead) {
      this.falls(b.kind === "slam" ? 2 : 1.4);
    } else {
      this.begin("flinches");
      this.sore = b.kind === "light" ? 0.42 : 0.7;
      this.play(this.row % 2 === 0 ? "flinch" : "hit", b.kind === "light" ? 2.1 : 1.5, 0.04, 0.12);
    }
  }
  falls(rate) {
    if (this.life <= 0) {
      this.ends();
      return;
    }
    this.begin("lies");
    this.play("down", rate, 0.06, 0.45);
  }
  flies(dt) {
    this.stop(dt);
    this.gravity = this.vy > -2 ? 15 : 22;
    if (!this.ground || this.since < 0.08) return;
    this.field.fx.dust(this.x, this.y, this.z, 8);
    audio.play("thud", { at: this.entity, volume: 0.6, pitch: 0.8 });
    this.flown = 0;
    this.gravity = 22;
    if (this.life <= 0) this.ends();
    else {
      this.begin("lies");
      this.play("down", 1.4, 0.1, 1.35);
    }
  }
  // ---- the end ----
  ends() {
    this.begin("dies");
    this.glow = 0;
    if (this.field.locked === this) this.field.locked = void 0;
  }
  away() {
    this.begin("gone");
    this.entity.teleport(0, -60 - this.entity.id % 30, 0);
  }
  shine(dt) {
    if (this.doing !== "warns") this.glow += (this.quietGlow - this.glow) * soft(14, dt);
    const m = this.body?.mesh;
    if (m && Math.abs(this.shown - this.glow) > 0.02) {
      this.shown = this.glow;
      m.glowStrength = math.clamp(this.glow, 0, 4);
    }
  }
};

// project:scripts/glass.ts
var DASH = {
  name: "dash",
  clip: "thrust",
  from: 0.1,
  hold: 0.3,
  warn: 0.62,
  quick: 1,
  hits: [[0.3, 0.76]],
  end: 0.8,
  rest: 1.25,
  reach: 0.95,
  arc: 1.4,
  high: 2,
  harm: 13,
  push: 5,
  throws: true,
  pale: false,
  step: 0,
  turn: 9
};
var CUT = {
  name: "cut",
  clip: "l1",
  from: 0.05,
  hold: 0.2,
  warn: 0.42,
  quick: 1.3,
  hits: [[0.29, 0.43]],
  end: 0.75,
  rest: 0.55,
  reach: 1.7,
  arc: 1.2,
  high: 2,
  harm: 8,
  push: 3,
  throws: false,
  pale: true,
  step: 1.3,
  turn: 5
};
var FAST = 17;
var NATURAL2 = 4.84;
var AS = { idle: "ready", shock: "hurt", hit: "hurt", flinch: "hurt", thrown: "fall" };
var PALE = 10479359;
var RED = 16738904;
var GlassEcho = class extends Foe {
  letter = "g";
  side = 1;
  next = 1;
  slipped = 9;
  path = new Way();
  wayX = 0;
  wayZ = 0;
  tint = 0;
  get wide() {
    return this.harm === DASH ? 8 : super.wide;
  }
  constructor(entity, field, life = 44) {
    super(entity, field, "youssef", 1.0032, 0.34, 1.75, life);
    this.quietGlow = 1.1;
    this.away();
    this.doing = "asleep";
  }
  wake(x, z) {
    const { hero, fx } = this.field;
    [this.life, this.row, this.side] = [this.most, 0, rng.chance(0.5) ? 1 : -1];
    this.put(x, floorAt(x, z, hero), z, bearing(hero.x - x, hero.z - z));
    this.begin("rises");
    this.play("run", 0.4, 0);
    this.show(0);
    fx.glass(x, this.y + 1, z, 24);
    audio.play("hit-glass", { at: this.entity, volume: 0.6, pitch: 0.7 });
    this.next = rng.range(0.7, 1.6);
  }
  play(clip, rate = 1, blend = 0.12, from = 0) {
    super.play(AS[clip] ?? clip, rate, blend, from);
  }
  go(clip, rate = 1, blend = 0.16) {
    super.go(AS[clip] ?? clip, rate, blend);
  }
  /** How solid the glass is, and in which colour it stands there. */
  show(much, ink = PALE) {
    const c = (ink << 8 | Math.round(math.clamp(much, 0, 1) * 168)) >>> 0;
    if (c === this.tint) return;
    this.tint = c;
    const m = this.body?.mesh;
    if (m) m.tint = c;
  }
  act(dt) {
    this.slipped += dt;
    if (this.doing === "rises") {
      this.show(this.since / 0.4);
      if (this.since > 0.45) this.begin("comes");
      return;
    }
    if (this.doing === "strikes" && this.harm === DASH) {
      const speed = FAST * (1 - smooth((this.since - 0.32) / 0.16));
      [this.vx, this.vz] = [this.wayX * speed, this.wayZ * speed];
    }
    const before2 = this.doing;
    super.act(dt);
    const red = this.threat && this.harm === DASH;
    this.show(1, red ? RED : PALE);
    if (before2 === "warns" && this.doing === "strikes" && this.harm === DASH) {
      [this.wayX, this.wayZ, this.rooted] = [this.aheadX, this.aheadZ, false];
      this.rate = 1;
      audio.play("rush", { at: this.entity, volume: 0.6, pitch: 1.4 });
    }
  }
  think(dt) {
    const { hero, turns } = this.field;
    const [x, z] = [hero.x - this.x, hero.z - this.z];
    const far = Math.max(0.1, long(x, z));
    const gap = far - this.radius - hero.radius;
    this.next -= dt;
    if (this.next <= 0 && gap < 7 && gap > 2.4 && turns.ask(this)) this.raise(DASH);
    else if (this.next <= 0 && gap < 1.6 && turns.ask(this)) this.raise(CUT);
    if (this.threat) {
      this.next = rng.range(1.2, 2.6);
      return;
    }
    const want = this.next < 0.4 ? 3.6 : 5.2;
    const on = math.clamp((gap - want) * 0.8, -1, 1);
    let [sx, sz] = [-z / far * this.side + x / far * on, x / far * this.side + z / far * on];
    const [wx, wz, bent] = this.path.toward(this.x, this.y, this.z, hero.x, hero.y, hero.z, dt);
    if (bent && gap > want) [sx, sz] = [wx, wz];
    this.goes(sx, sz, gap > 9 ? 7 : 4.6, dt, "run", NATURAL2, 9);
    if (this.since > 1.9) [this.since, this.side] = [0, rng.chance(0.65) ? -this.side : this.side];
  }
  /** A blow that it sees coming finds nothing; not twice in a row, and not when it catches its breath. */
  slips(_b) {
    const free = this.doing === "comes" || this.doing === "warns" && this.since < 0.2;
    if (!free || this.slipped < 2.2 || !this.ground || !rng.chance(0.55)) return false;
    this.slipped = 0;
    const { fx, hero } = this.field;
    fx.glass(this.x, this.y + 1, this.z, 14);
    const [x, z] = [this.x - hero.x, this.z - hero.z];
    const far = Math.max(0.1, long(x, z));
    const [kx, kz] = [-z / far * this.side * 0.8 + x / far * 0.5, x / far * this.side * 0.8 + z / far * 0.5];
    [this.kx, this.kz] = [kx * 17, kz * 17];
    audio.play("dodge", { at: this.entity, volume: 0.6, pitch: 1.5 });
    this.begin("comes");
    this.next = Math.min(this.next, 0.5);
    return true;
  }
  bleeds(b, x, y, z) {
    const { fx } = this.field;
    fx.glass(x, y, z, b.kind === "light" ? 12 : 22);
    fx.hit(x, y, z, b.kind !== "light", "#c4efff");
    fx.sprays(x, y, z, this.beyond, b, "#a8e2ff");
    audio.play("hit-glass", { at: this.entity, volume: 0.6, pitch: rng.range(0.9, 1.15) });
  }
  ends() {
    super.ends();
    const { fx } = this.field;
    fx.shatters(this.x, this.y + 1, this.z);
    this.field.pieces.glass(this, this.kx * 0.5, this.kz * 0.5);
    audio.play("shatter", { at: this.entity, volume: 0.8, pitch: rng.range(0.92, 1.1) });
    this.show(0);
  }
  dies() {
    [this.vx, this.vz] = [0, 0];
    if (this.since > 0.1) this.away();
  }
};

// project:scripts/mouth.ts
var LAMP = 34;
var Mouth = class {
  constructor(entity, field, pools = []) {
    this.entity = entity;
    this.field = field;
    this.pools = pools;
    const t = entity.transform3D;
    [this.x, this.z] = [t?.x ?? 0, t?.z ?? 0];
    [this.arm, this.lamp, this.flame] = [entity.find("Arm"), entity.find("Lamp"), entity.find("Flame")];
    [this.light, this.smoke] = [entity.find("Mouth light"), entity.find("Mouth smoke")];
    this.shows(0);
    this.burns(0);
    if (t) t.y = -3;
  }
  entity;
  field;
  pools;
  x;
  z;
  radius = 0.85;
  doing = "shut";
  since = 0;
  life = LAMP;
  who = "";
  most = 2;
  quiet = 0;
  /** How often the lamp has to be struck down until it breaks. Before that the arm pulls it back into the hole for a while. */
  stages = 1;
  shaken = 0;
  /** Until the flame is lit anew: one of its effects is a second and a half long. */
  flares = 0;
  /** They come only when somebody lets them: with a stroke of the pump, say. */
  paced = false;
  arm;
  lamp;
  flame;
  light;
  smoke;
  /** The lamp can be struck. */
  get ready() {
    return this.doing === "burns";
  }
  /** Its lamp burns, or is about to: around it the night stands still. */
  get holds() {
    return this.doing !== "shut" && this.doing !== "broken";
  }
  /** Nothing comes out of it any more. */
  get over() {
    return this.doing === "broken";
  }
  /** How many are still down there. */
  get left() {
    return this.who.length;
  }
  /** The ground breaks here. The letters say who is down there, in the order in which they come. */
  opens(who, most, stages = 1) {
    const { fx } = this.field;
    [this.doing, this.since, this.who, this.most, this.life, this.quiet, this.stages] = ["opens", 0, who, most, LAMP, 0.7, stages];
    const t = this.entity.transform3D;
    if (t) t.y = 0;
    fx.shake(0.14, 0.5);
    fx.opens(this.x, 0.02, this.z);
    fx.silt(this.x, 0.2, this.z, 24);
    audio.play("crash", { at: { x: this.x, y: 0.5, z: this.z }, volume: 0.8, pitch: 0.85 });
  }
  /** It lies there, dark and empty, from the beginning: he has been here before. */
  lies() {
    const t = this.entity.transform3D;
    if (t) t.y = 0;
    [this.doing, this.who] = ["broken", ""];
    this.shows(0);
    this.burns(0);
  }
  shows(much) {
    for (const e of [this.arm, this.lamp, this.flame]) if (e?.mesh) e.mesh.visible = much > 0.02;
    const t = this.arm?.transform3D;
    if (t) t.scaleY = Math.max(0.02, much);
    const l = this.lamp?.transform3D;
    if (l) l.y = 1.27 * much;
    const f = this.flame?.transform3D;
    if (f) f.y = 1.27 * much;
  }
  burns(much) {
    const l = this.light?.light;
    if (l) l.intensity = much * 0.85;
    const m = this.flame?.mesh;
    if (m) m.glowStrength = much * 1.8;
    const p = this.smoke?.particles;
    if (p) p.playing = false;
  }
  struck(blow, by) {
    const { fx, style } = this.field;
    this.life -= blow.harm;
    this.shaken = 0.3;
    fx.sparks(this.x, 1.35, this.z, 12);
    fx.silt(this.x, 0.9, this.z, 12);
    audio.play("hit-heavy", { at: this.entity, volume: 0.7, pitch: 1.3 });
    if (this.life > 0) return;
    if (this.stages > 1) {
      [this.stages, this.life, this.doing, this.since] = [this.stages - 1, LAMP, "ducks", 0];
      fx.ring(this.x, 0.1, this.z, 3.4, 4289749184, 0.4);
      audio.play("sink", { at: this.entity, volume: 0.7 });
      style.add("Lamp down", 25);
      return;
    }
    this.breaks();
    style.add("Lights out", 55);
    fx.shake(0.12, 0.35);
    fx.ring(this.x, 0.1, this.z, 5, 4289749200, 0.5);
    for (const f of this.field.foes) if (f.solid && long(f.x - this.x, f.z - this.z) < 3.6 && by) f.stun(1.6);
  }
  /** The light is gone. */
  breaks() {
    if (this.doing === "broken" || this.doing === "shut") return;
    [this.doing, this.since, this.who] = ["broken", 0, ""];
    this.field.fx.outs(this.x, 1.4, this.z);
    audio.play("shatter", { at: this.entity, volume: 0.9, pitch: 0.8 });
    audio.play("sink", { at: this.entity, volume: 0.8, pitch: 0.7 });
    if (this.lamp?.mesh) this.lamp.mesh.visible = false;
    if (this.flame?.mesh) this.flame.mesh.visible = false;
    this.burns(0);
  }
  forced() {
    const was = this.doing;
    this.doing = "burns";
    this.lets();
    this.doing = was;
  }
  /** The side of the hole on which nobody stands, as near as can be to the way to him. */
  free(yaw) {
    let best = yaw;
    let most = -9;
    for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
      const to = yaw + turn + rng.range(-0.2, 0.2);
      const [x, z] = [this.x - math.sin(to) * 1.3, this.z - math.cos(to) * 1.3];
      let room = 1.6;
      for (const b of [this.field.hero, ...this.field.foes])
        if (b === this.field.hero || "solid" in b && b.solid) room = Math.min(room, long(b.x - x, b.z - z));
      const worth = room - Math.abs(turn) * 0.3;
      if (worth > most) [best, most] = [to, worth];
    }
    return best;
  }
  /** The next one comes out now, if there is room. */
  lets() {
    const { foes, hero, fx } = this.field;
    const kind = this.who[0];
    if (this.doing !== "burns" || !kind || this.field.standing >= this.most) return false;
    const f = foes.find((q) => (q.doing === "asleep" || q.doing === "gone") && q.letter === kind);
    if (!f) return false;
    this.who = this.who.slice(1);
    const yaw = bearing(hero.x - this.x, hero.z - this.z);
    if (kind === "s") f.climbs(this.x, this.z, this.free(yaw), 0.95);
    else if (kind === "w") {
      f.wake(this.x - math.sin(yaw) * 0.9, this.z - math.cos(yaw) * 0.9);
      fx.sparks(this.x, 1.5, this.z, 20);
    } else {
      const p = [...this.pools].sort((a, b) => long(a[0] - this.x, a[1] - this.z) - long(b[0] - this.x, b[1] - this.z));
      const at = p.find(([x, z]) => long(x - hero.x, z - hero.z) > 2.4) ?? [this.x - math.sin(yaw) * 1.6, this.z - math.cos(yaw) * 1.6];
      f.wake(at[0], at[1]);
    }
    return true;
  }
  update(dt) {
    if (this.doing === "shut") return;
    this.since += dt;
    this.shaken = Math.max(0, this.shaken - dt);
    if (this.doing === "opens") {
      this.shows(smooth((this.since - 0.35) / 0.8));
      this.burns(smooth((this.since - 0.7) / 0.5));
      if (this.since > 1.2) [this.doing, this.since] = ["burns", 0];
    } else if (this.doing === "burns") {
      this.burns(0.85 + 0.12 * math.sin(this.since * 11) + 0.08 * math.sin(this.since * 23));
      this.quiet -= dt;
      if (!this.paced && this.quiet <= 0 && this.lets()) this.quiet = rng.range(1.6, 2.4);
      if (this.who === "" && this.field.standing === 0 && this.since > 2) this.breaks();
    } else if (this.doing === "ducks") {
      const back = this.since > 5 || this.since > 2.2 && this.field.standing < 1;
      this.shows(1 - smooth(this.since / 0.45));
      this.burns(0.35 * (0.7 + 0.3 * math.sin(this.since * 9)));
      if (this.since > 0.6 && this.since - dt <= 0.6) this.forced();
      if (this.since > 1.5 && this.since - dt <= 1.5) this.forced();
      if (back) [this.doing, this.since] = ["opens", 0.35];
    } else if (this.since < 1.2) {
      const m = this.arm?.mesh;
      if (m) m.visible = this.since < 0.9;
      const t = this.arm?.transform3D;
      if (t) t.scaleY = Math.max(0.02, 1 - smooth(this.since / 0.9));
    }
    this.flares -= dt;
    if (this.flares <= 0 && this.doing === "burns" && long(this.field.hero.x - this.x, this.field.hero.z - this.z) < 38) {
      this.flares = 1.35;
      const yaw = this.entity.transform3D?.yaw ?? 0;
      this.field.fx.lamp(this.x + 0.16 * math.cos(yaw), 1.44, this.z - 0.16 * math.sin(yaw));
    }
    const a = this.arm?.transform3D;
    if (a) a.x = this.shaken > 0 ? math.sin(this.since * 60) * 0.05 * (this.shaken / 0.3) : 0;
    if (this.doing === "broken") return;
    for (const b of [this.field.hero, ...this.field.foes]) {
      if ("solid" in b && !b.solid) continue;
      const [x, z] = [b.x - this.x, b.z - this.z];
      const [far, want] = [long(x, z), this.radius + b.radius - (b === this.field.hero ? 0.2 : 0)];
      if (far < want && far > 0.01 && b.y < 1.2) {
        b.asideX += x / far * (want - far) * 0.8;
        b.asideZ += z / far * (want - far) * 0.8;
      }
    }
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

// project:scripts/silt.ts
var SLAM = {
  name: "slam",
  clip: "slam",
  from: 0.1,
  hold: 1.45,
  warn: 0.95,
  quick: 1.15,
  hits: [[1.58, 1.78]],
  end: 2.2,
  rest: 0.9,
  reach: 1.75,
  arc: 0.8,
  high: 2.2,
  harm: 14,
  push: 4,
  throws: true,
  pale: true,
  step: 0.5,
  turn: 2.6
};
var SWIPE = {
  name: "swipe",
  clip: "swipe",
  from: 0.05,
  hold: 0.27,
  warn: 0.62,
  quick: 0.95,
  hits: [
    [0.42, 0.62],
    [0.9, 1.1]
  ],
  end: 1.4,
  rest: 0.7,
  reach: 1.6,
  arc: 1.2,
  high: 2.2,
  harm: 9,
  push: 3,
  throws: false,
  pale: true,
  step: 0.5,
  turn: 3
};
var LURCH = {
  name: "lurch",
  clip: "wild",
  from: 1.05,
  hold: 2.05,
  warn: 0.85,
  quick: 1.2,
  hits: [[2.2, 2.44]],
  end: 2.75,
  rest: 1.1,
  reach: 1.7,
  arc: 0.9,
  high: 2.2,
  harm: 12,
  push: 4,
  throws: false,
  pale: true,
  step: 2.4,
  turn: 2.2
};
var NATURAL3 = 0.37;
var Silt = class extends Foe {
  letter = "s";
  side = 1;
  path = new Way();
  under = 0;
  /** Whether it is in pieces, and which way the last blow went. */
  fallen = false;
  wayX = 0;
  wayZ = 0;
  toX = 0;
  toZ = 0;
  next = 0;
  constructor(entity, field, life = 58) {
    super(entity, field, "silt", 0.9918, 0.42, 1.85, life);
    this.quietGlow = 0.4;
    this.shape = entity.find("Body");
    this.away();
    this.doing = "asleep";
  }
  wake(x, z) {
    const { hero, fx } = this.field;
    [this.life, this.row, this.side] = [this.most, 0, rng.chance(0.5) ? 1 : -1];
    this.put(x, floorAt(x, z, hero), z, bearing(hero.x - x, hero.z - z));
    this.begin("rises");
    this.play("idle", 1, 0);
    this.tall3(0.03);
    fx.silt(x, this.y + 0.1, z, 30);
    fx.ring(x, this.y + 0.05, z, 1.8, 1247571136, 0.6);
    audio.play("rise", { at: this.entity, volume: 0.7, pitch: rng.range(0.85, 1.1) });
    this.next = rng.range(0.4, 1.4);
  }
  climbing = false;
  shape;
  /** Climbs out of a hole in the ground, hands first. */
  climbs(x, z, yaw, out = 0) {
    const { hero, fx } = this.field;
    [this.life, this.row, this.side, this.climbing] = [this.most, 0, rng.chance(0.5) ? 1 : -1, true];
    this.put(x - math.sin(yaw) * out, floorAt(x, z, hero), z - math.cos(yaw) * out, yaw);
    this.begin("rises");
    this.tall3(1);
    this.play("climb", rng.range(1.25, 1.5), 0);
    this.rooted = true;
    this.deep(0);
    fx.silt(x, this.y + 0.15, z, 10);
    fx.climbs(this.x, this.y + 0.05, this.z);
    audio.play("rise", { at: this.entity, volume: 0.7, pitch: rng.range(0.8, 1) });
    this.next = rng.range(0.3, 1.2);
  }
  /** How far below the ground its body still is at this moment of the climb. */
  deep(at) {
    const [way, t] = [RISE.silt?.climb, this.shape?.transform3D];
    if (!way || !t) return;
    const f = math.clamp(at * 30, 0, way.length - 1.001);
    const i = Math.floor(f);
    t.y = math.lerp(way[i] ?? 0, way[i + 1] ?? 0, f - i);
  }
  /** It can be struck as soon as its chest is out. Then it falls back to where it came from. */
  get solid() {
    return super.solid || this.climbing && this.doing === "rises" && this.at > 1;
  }
  take(b, by, fromX = by.x, fromZ = by.z) {
    if (this.climbing && this.doing === "rises") {
      if (this.at <= 1) return "missed";
      this.life = 0;
      this.bleeds(b, this.x, this.y + 0.8, this.z);
      this.field.style.add("Back down", 30);
      audio.play(b.sound, { at: this.entity, volume: 0.85 });
      this.still = b.stop + 1;
      this.ends();
      return "hit";
    }
    return super.take(b, by, fromX, fromZ);
  }
  /** It grows out of the wet ground, and sinks back into it. */
  tall3(much) {
    const t = this.entity.transform3D;
    if (t) [t.scaleX, t.scaleY, t.scaleZ] = [1 + (1 - much) * 0.35, Math.max(0.02, much), 1 + (1 - much) * 0.35];
  }
  act(dt) {
    if (this.climbing && this.doing === "rises") {
      this.stop(dt);
      this.deep(this.at);
      if (this.at > 2.5) {
        [this.climbing, this.rooted] = [false, false];
        this.deep(9);
        this.begin("comes");
      }
      return;
    }
    if (this.doing === "rises") {
      this.tall3(smooth(this.since / 0.75));
      if (this.since > 0.75) this.begin("comes");
      return;
    }
    if (this.under > 0) {
      this.sinks(dt);
      return;
    }
    super.act(dt);
  }
  think(dt) {
    const { hero, turns } = this.field;
    const [x, z] = [hero.x - this.x, hero.z - this.z];
    const far = long(x, z);
    const gap = far - this.radius - hero.radius;
    this.next -= dt;
    if (gap > 7.5 && this.since > 0.6) {
      this.under = 0.01;
      return;
    }
    const ready = this.next <= 0 && Math.abs(this.off(hero.x, hero.z)) < 0.5;
    if (ready && gap < 3.1 && gap > 1.7 && turns.ask(this)) this.raise(LURCH);
    else if (ready && gap < 1.15 && turns.ask(this)) this.raise(rng.chance(0.5) ? SLAM : SWIPE);
    else if (ready || gap > 2.6) {
      const [wx, wz] = this.path.toward(this.x, this.y, this.z, hero.x, hero.y, hero.z, dt);
      this.goes(wx, wz, gap > 0.8 ? 1.15 : 0, dt, "walk", NATURAL3);
    } else {
      const [sx, sz] = [-z / far * this.side, x / far * this.side];
      const away = gap < 1.7 ? -0.9 : 0;
      this.goes(sx + x / far * away, sz + z / far * away, 0.7, dt, "walk", NATURAL3);
      if (this.since > 3) [this.since, this.side] = [0, -this.side];
    }
    if (this.threat) this.next = rng.range(1.1, 2.4);
  }
  /** Too far to walk: it runs through the ground and comes up nearer. */
  sinks(dt) {
    const { hero, fx, inside } = { hero: this.field.hero, fx: this.field.fx, inside: this.field.inside.bind(this.field) };
    const was = this.under;
    this.under += dt;
    [this.vx, this.vz] = [0, 0];
    if (was < 0.02) fx.silt(this.x, this.y + 0.1, this.z, 14);
    if (this.under < 0.55) this.tall3(1 - smooth(this.under / 0.5));
    else if (was < 0.55) {
      const to = wrap(this.field.eye.yaw + rng.range(-0.9, 0.9));
      [this.toX, this.toZ] = clearPlace(hero, to, 3.6, 0.6, (x, z) => inside(x, z, 0.8));
      fx.silt(this.toX, hero.y + 0.1, this.toZ, 16);
      audio.play("rise", { at: { x: this.toX, y: 1, z: this.toZ }, volume: 0.6 });
    } else if (this.under > 0.95 && was <= 0.95) this.put(this.toX, floorAt(this.toX, this.toZ, hero), this.toZ, bearing(hero.x - this.toX, hero.z - this.toZ));
    else if (this.under > 0.95) this.tall3(smooth((this.under - 0.95) / 0.5));
    if (this.under > 1.5) {
      this.under = 0;
      this.tall3(1);
      this.begin("comes");
    }
  }
  bleeds(b, x, y, z) {
    const { fx } = this.field;
    fx.silt(x, y, z, b.kind === "light" ? 12 : 24);
    fx.hit(x, y, z, b.kind !== "light", "#ffe2b8");
    fx.sprays(x, y, z, this.beyond, b, "#aea294");
  }
  ends() {
    const flat = this.lies || this.doing === "flies";
    [this.wayX, this.wayZ] = [this.kx, this.kz];
    super.ends();
    this.under = 0;
    this.fallen = false;
    if (!flat) this.play("down", 2.2, 0.06, 0.35);
    audio.play("sink", { at: this.entity, volume: 0.7, pitch: rng.range(0.9, 1.1) });
  }
  /** Somebody else has struck it down. */
  breaks() {
    this.life = 0;
    this.climbing = false;
    this.deep(9);
    this.ends();
  }
  dies(dt) {
    this.stop(dt);
    const { fx } = this.field;
    if (this.since > 0.16 && !this.fallen) {
      this.fallen = true;
      fx.apart(this.x, this.y, this.z);
      fx.silt(this.x, this.y + 0.8, this.z, 24);
      this.field.pieces.mud(this, this.wayX, this.wayZ);
      this.climbing = false;
      this.deep(9);
      this.tall3(1);
      this.away();
    }
  }
};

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
    const before2 = this.late < 0.32 ? this.name : void 0;
    let name = heavy ? "chop" : "one";
    const near = this.pick(wx, wz, want, 6.5);
    if (this.answer > 0) name = "counter";
    else if (heavy && this.field.foes.some((f) => f.lies && this.gap(f) < 1.9 && Math.abs(this.off(f.x, f.z)) < 1.4)) name = "finish";
    else if (before2 && (heavy ? HEAVY2 : LIGHT2)[before2]) name = (heavy ? HEAVY2 : LIGHT2)[before2];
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

// project:scripts/street.ts
var SLIDE = { name: "The street helps", harm: 30, daze: 20, push: 9, lift: 3.4, stop: 6, kind: "heavy", sound: "hit-heavy" };
var FALL = { name: "Timber", harm: 80, daze: 60, push: 5, lift: 3, stop: 8, kind: "heavy", sound: "hit-heavy" };
var CURRENT = { name: "Live wire", harm: 7, daze: 4, push: 0, lift: 0, stop: 2, kind: "light", sound: "sparks" };
var Barrier = class {
  constructor(entity, field) {
    this.entity = entity;
    this.field = field;
  }
  entity;
  field;
  radius = 0.75;
  met = /* @__PURE__ */ new Set();
  since = 9;
  get x() {
    return this.entity.transform3D?.x ?? 0;
  }
  get z() {
    return this.entity.transform3D?.z ?? 0;
  }
  get ready() {
    return this.since > 0.6;
  }
  struck(blow, by) {
    const [x, z] = [this.x - by.x, this.z - by.z];
    const far = Math.max(0.1, long(x, z));
    const [wx, wz] = [by.aheadX * 0.75 + x / far * 0.25, by.aheadZ * 0.75 + z / far * 0.25];
    const speed = blow.kind === "light" ? 8 : 12.5;
    this.entity.body3D?.push({ x: wx * speed, y: blow.kind === "light" ? 1.6 : 3.2, z: wz * speed }, { x: wz * 4, y: rng.range(-3, 3), z: -wx * 4 });
    this.since = 0;
    this.met.clear();
    const { fx } = this.field;
    fx.sparks(this.x - x / far * 0.5, 0.9, this.z - z / far * 0.5, 12);
    audio.play("clang", { at: this.entity, volume: 0.7, pitch: 0.8 });
    audio.play("scrape", { at: this.entity, volume: 0.5 });
  }
  update(dt) {
    this.since += dt;
    const b = this.entity.body3D;
    if (this.since > 3 || !b?.awake) return;
    const { hero, foes, inside } = { hero: this.field.hero, foes: this.field.foes, inside: this.field.inside.bind(this.field) };
    const [px, pz, v] = [this.x, this.z, b.velocity];
    const speed = long(v.x, v.z);
    const [x, z] = inside(px, pz, 0.5);
    if (this.since < 2 && long(x - px, z - pz) > 0.05) b.push({ x: (x - px) * 6, y: 0, z: (z - pz) * 6 });
    if (speed < 3.5) return;
    for (const f of foes) {
      if (this.met.has(f) || !f.solid || long(f.x - px, f.z - pz) > this.radius + f.radius + 0.15) continue;
      this.met.add(f);
      if (f.take(SLIDE, hero, px - v.x, pz - v.z) === "hit") this.field.style.add("The street helps", 38);
      b.push({ x: -v.x * 0.25, y: 0, z: -v.z * 0.25 });
    }
  }
};
var Mast = class {
  constructor(entity, field, falls = 1.05, long2 = 6.6) {
    this.entity = entity;
    this.field = field;
    this.falls = falls;
    this.long = long2;
    const t = entity.transform3D;
    [this.x, this.z, this.yaw] = [t?.x ?? 0, t?.z ?? 0, t?.yaw ?? 0];
    this.arm = entity.find("Mast arm");
    this.line = world.find("Mast line");
    this.lamp = world.find("Light of the site");
  }
  entity;
  field;
  falls;
  long;
  x;
  z;
  radius = 0.6;
  blows = 0;
  t = -1;
  yaw;
  arm;
  line;
  lamp;
  met = /* @__PURE__ */ new Set();
  get ready() {
    return this.blows < 2;
  }
  /** Lies there already: he has been here before. */
  get fallen() {
    return this.blows >= 2;
  }
  struck(_blow, _by) {
    this.blows += 1;
    const { fx } = this.field;
    fx.sparks(this.x, 0.9, this.z, 16);
    audio.play("clang", { at: this.entity, volume: 0.8, pitch: 0.6 });
    if (this.blows === 1) {
      this.arm?.playAnimation("shakes");
      audio.play("creak", { at: this.entity, volume: 0.6 });
      return;
    }
    this.t = 0;
    this.arm?.playAnimation("falls");
    audio.play("creak", { at: this.entity, volume: 0.9, pitch: 0.8 });
  }
  update(dt) {
    const l = this.lamp?.light;
    if (l && this.blows === 1) l.intensity = rng.chance(0.12) ? 0.4 : 1.5;
    if (this.t < 0) return;
    this.t += dt;
    const m = this.line?.mesh;
    const [ax, az] = [-math.sin(this.yaw), -math.cos(this.yaw)];
    if (this.t < this.falls) {
      if (m) [m.visible, m.tint] = [true, 4285153280 + Math.round(170 * (0.6 + 0.4 * math.sin(this.t * 24))) >>> 0];
      return;
    }
    if (m) m.visible = false;
    if (this.t - dt >= this.falls) return;
    const { hero, foes, fx, style } = this.field;
    if (l) l.intensity = 0;
    audio.play("crash", { at: { x: this.x + ax * 4, y: 0.5, z: this.z + az * 4 }, volume: 1 });
    fx.shake(0.2, 0.55);
    for (let i = 1; i < 5; i += 1) fx.dust(this.x + ax * i * 1.4, 0.05, this.z + az * i * 1.4, 10);
    fx.sparks(this.x + ax * 6, 0.4, this.z + az * 6, 30);
    let many = 0;
    const under = (b) => {
      const [x, z] = [b.x - this.x, b.z - this.z];
      const on = x * ax + z * az;
      return on > -0.3 && on < this.long + 0.5 && Math.abs(x * az - z * ax) < 1.15 + b.radius;
    };
    for (const f of foes) {
      if (!f.solid || this.met.has(f) || !under(f)) continue;
      this.met.add(f);
      const [x, z] = [f.x - this.x, f.z - this.z];
      const on = x * ax + z * az;
      if (f.take(FALL, hero, this.x + ax * on, this.z + az * on) === "hit") many += 1;
    }
    if (many > 0) style.add(many > 1 ? "Timber, more than one" : "Timber", 50 + many * 20);
  }
};
var Cabinet = class {
  constructor(entity, field) {
    this.entity = entity;
    this.field = field;
    const t = entity.transform3D;
    [this.x, this.z] = [t?.x ?? 0, t?.z ?? 0];
    this.puddle = world.find("Live puddle");
    this.glow = world.find("Light of the cabinet");
    const p = this.puddle?.transform3D;
    [this.px, this.pz] = [p?.x ?? this.x, p?.z ?? this.z];
  }
  entity;
  field;
  x;
  z;
  radius = 0.55;
  /** Where the puddle is, and how large. */
  px;
  pz;
  r = 3.1;
  live = 0;
  rest = 0;
  tick = 0;
  bite = 0;
  t = 0;
  puddle;
  glow;
  get ready() {
    return this.live <= 0 && this.rest <= 0;
  }
  struck(_blow, _by) {
    [this.live, this.rest, this.tick, this.bite] = [4.2, 15, 0, 0];
    this.field.fx.sparks(this.x, 1.1, this.z - 0.3, 26);
    audio.play("sparks", { at: this.entity, volume: 1 });
  }
  update(dt) {
    const { fx, foes, hero, style } = this.field;
    const [m, l] = [this.puddle?.mesh, this.glow?.light];
    if (this.live <= 0) {
      this.rest -= dt;
      if (m) m.tint = this.rest <= 0 ? 1337524016 : 1337523968;
      this.t += dt;
      if (l) l.intensity = this.rest <= 0 ? 0.6 + 0.15 * math.sin(this.t * 4) : 0;
      return;
    }
    this.live -= dt;
    this.tick -= dt;
    this.bite -= dt;
    if (m) m.tint = 2682060544 + Math.round(rng.range(110, 230) * smooth(this.live * 2)) >>> 0;
    if (l) l.intensity = rng.range(0.6, 3);
    if (this.tick <= 0) {
      this.tick = rng.range(0.05, 0.14);
      const [a, d] = [rng.range(0, 6.28), rng.range(0.3, this.r)];
      fx.sparks(this.px + math.sin(a) * d, 0.1, this.pz + math.cos(a) * d, 5);
      if (rng.chance(0.35)) audio.play("spark", { at: this.puddle ?? this.entity, volume: 0.5, pitch: rng.range(0.8, 1.3) });
    }
    if (this.bite > 0) return;
    this.bite = 0.5;
    let many = 0;
    for (const f of foes) {
      if (!f.solid || !f.ground || long(f.x - this.px, f.z - this.pz) > this.r) continue;
      if (f.take(CURRENT, hero, this.px, this.pz) === "hit") {
        many += 1;
        f.stun(1.4);
      }
    }
    if (many > 0) style.add("Live wire", 22 + many * 6);
    if (long(hero.x - this.px, hero.z - this.pz) < this.r - 0.2 && hero.ground && hero.safe <= 0 && hero.doing !== "dodge" && hero.doing !== "step") {
      hero.stung(6, this.px, this.pz);
    }
  }
};
var FALLS = [
  ["fx-water-wall", 9.2],
  ["fx-water-round", 5.9],
  ["fx-water-door", 2.4]
];
var Waters = class {
  t = 0;
  all = [];
  /** 1: they stand. 0: there are none. */
  much = 1;
  constructor(name = "Water wall") {
    for (let i = 1; i < 40; i += 1) {
      const e = world.find(`${name} ${i}`);
      if (!e) break;
      this.all.push({ e, high: e.transform3D?.scaleY ?? 1, at: i * 1.7, runs: [], seen: 1 });
    }
  }
  /** What moves in a wall. A long one has several pieces next to each other. */
  flows(w) {
    const t = w.e.transform3D;
    if (!t) return;
    const [name, wide] = FALLS.find(([, v]) => t.scaleX >= v * 0.98) ?? FALLS[2];
    const n = Math.ceil(t.scaleX / (wide * 1.04));
    for (let i = 0; i < n; i += 1) {
      const along = t.scaleX * (i + 0.5) / n - t.scaleX / 2;
      w.runs.push(world.effect(name, { x: t.x + math.cos(t.yaw) * along, y: t.y, z: t.z - math.sin(t.yaw) * along }, { yaw: t.yaw }));
    }
  }
  /** Whether a wall is between two places, or right before the first of them. */
  between(w, from, to) {
    const t = w.e.transform3D;
    if (!t) return false;
    const [s, k] = [math.sin(t.yaw), math.cos(t.yaw)];
    const off = (p) => (p.x - t.x) * s + (p.z - t.z) * k;
    const along = (p) => (p.x - t.x) * k - (p.z - t.z) * s;
    const [a, b, half] = [off(from), off(to), t.scaleX / 2 + 0.6];
    if (a * b > 0) return Math.abs(a) < 0.4 && Math.abs(along(from)) < half;
    const q = Math.abs(a) / Math.max(0.01, Math.abs(a) + Math.abs(b));
    return Math.abs(math.lerp(along(from), along(to), q)) < half;
  }
  /** `from`: where the camera is, `to`: at whom it looks. */
  update(dt, from, to) {
    this.t += dt;
    for (const w of this.all) {
      const [t, m] = [w.e.transform3D, w.e.mesh];
      if (!t || !m) continue;
      const past = from !== void 0 && to !== void 0 && this.between(w, from, to);
      w.seen = math.clamp(w.seen + (past ? -dt / 0.12 : dt / 0.35), 0, 1);
      if (this.much > 0.45 && w.seen > 0.6 && w.runs.length === 0) this.flows(w);
      if ((this.much < 0.4 || w.seen < 0.4) && w.runs.length > 0) {
        for (const r of w.runs)
          if (past) r.stop();
          else r.end();
        w.runs = [];
      }
      const a = math.sin(this.t * 0.9 + w.at) * 0.5 + math.sin(this.t * 2.3 + w.at * 2.1) * 0.3;
      t.scaleY = Math.max(0.01, w.high * this.much * (1 + a * 0.05));
      m.tint = 4294967040 + Math.round(math.clamp((225 + a * 26) * this.much * w.seen, 0, 255)) >>> 0;
      m.visible = this.much * w.seen > 0.01;
    }
  }
};

// project:scripts/voices-avenue.ts
var VOICES = {
  "Youssef: You said ten minutes.": ["say-c6cb4349", 1.19, "say-c6cb4349", 1.19],
  "Rania: And?": ["say-66a11b95", 0.42, "tn-66a11b95", 1.62],
  "Youssef: It's been forty.": ["say-b86fbb5a", 0.93, "say-b86fbb5a", 0.93],
  "Rania: You're getting good at counting.": ["say-f6ccbdea", 1.33, "tn-f6ccbdea", 1.25],
  "Youssef: I'm getting good at regretting things.": ["say-79ed1fdc", 1.76, "say-79ed1fdc", 1.76],
  "Rania: Youssef! Your metro's back there!": ["say-7fb6f787", 2.36, "tn-7fb6f787", 2.29],
  "Rania: Not that way. The stop's down the side street.": ["say-e0e51b0c", 3.03, "tn-e0e51b0c", 3.35],
  "Rania: Dad walked this way every evening. Clock tower to cathedral.": ["say-8ed32535", 3.35, "tn-8ed32535", 4.84],
  "Youssef: I know. I could never keep up with him.": ["say-5c3a41bf", 2.34, "say-5c3a41bf", 2.34],
  "Rania: Ten years ago tonight.": ["say-2fdefc69", 1.06, "tn-2fdefc69", 1.55],
  "Youssef: Three days of rain. Where does all that water go?": ["say-c7ce60ea", 2.39, "say-c7ce60ea", 2.39],
  "Rania: Into the cellars. They've been pumping out the theatre since this morning.": ["say-4982062b", 3.6, "tn-4982062b", 4.2],
  "Rania: You live here, and you never look up.": ["say-3c429966", 2.39, "tn-3c429966", 2.5],
  "Youssef: I look. Mostly for my metro.": ["say-db29d03b", 2.14, "say-db29d03b", 2.14],
  "Rania: You know the lake used to reach all the way here?": ["say-312430d0", 2.18, "tn-312430d0", 2.5],
  "Youssef: And now?": ["say-a95ea4e6", 0.5, "say-a95ea4e6", 0.5],
  "Rania: Now it's a metro stop.": ["say-3ba8e32f", 1.21, "tn-3ba8e32f", 2.08],
  "Youssef: That's my metro. Goodnight, Rania.": ["say-51d3e84c", 2.25, "say-51d3e84c", 2.25],
  "Rania: Wait. Listen.": ["say-94f4b036", 1.02, "tn-94f4b036", 1.51],
  "Youssef: Dad knocked like that. When he forgot his keys.": ["say-51d35950", 2.45, "say-51d35950", 2.45],
  "Rania: Every single evening.": ["say-e1f13d05", 1.3, "tn-e1f13d05", 1.02],
  "Youssef: Rania. Dad's been dead for ten years.": ["say-50ece742", 2.19, "say-50ece742", 2.19],
  "Rania: I know. So who's knocking?": ["say-260caa6b", 1.83, "tn-260caa6b", 2.42],
  "Youssef: No. No, no. Absolutely not.": ["say-4d2a1693", 2.28, "say-4d2a1693", 2.28],
  "Youssef: They walked right past you!": ["say-629d5cf9", 1.34, "say-629d5cf9", 1.34],
  "Rania: It's you they want!": ["say-b7dd6795", 1.08, "tn-b7dd6795", 1.28],
  "Youssef: I'm flattered!": ["say-83b13e12", 0.72, "say-83b13e12", 0.72],
  "Rania: There! An iron bar, on the other platform!": ["say-a0292296", 2.53, "tn-a0292296", 3],
  "Youssef: What's this thing for?": ["say-c13d047e", 1.08, "say-c13d047e", 1.08],
  "Rania: Switching the tracks.": ["say-48095ee9", 1.02, "tn-48095ee9", 1.52],
  "Youssef: Not tonight.": ["say-a691e7ee", 0.76, "say-a691e7ee", 0.76],
  "Rania: That lamp! They keep coming as long as it burns!": ["say-177bd7eb", 2.76, "tn-177bd7eb", 3.1],
  "Youssef: Then I'll put it out.": ["say-f2cf394b", 0.9, "say-f2cf394b", 0.9],
  "Rania: The rain. It's falling again.": ["say-1b7bd988", 2.28, "say-1b7bd988", 2.28],
  "Youssef: It never stopped.": ["say-b103852f", 0.93, "say-b103852f", 0.93],
  "Rania: It did. It was standing still.": ["say-695a2a62", 2.23, "say-695a2a62", 2.23],
  "Rania: That lamp is Punic. It's over two thousand years old.": ["say-9bfdd21c", 2.74, "say-9bfdd21c", 2.74],
  "Youssef: So?": ["say-8f98c149", 0.46, "say-8f98c149", 0.46],
  "Rania: So why is it still warm?": ["say-20ada1bb", 1.33, "say-20ada1bb", 1.33],
  "A passenger: The door! Please, open the door!": ["say-349d7401", 2.46, "tn-349d7401", 2.96],
  "A passenger: Your sister! She's still out there!": ["say-8cb7fd15", 2.05, "tn-8cb7fd15", 2.62],
  "Youssef: I know. She won't leave.": ["say-d4662747", 1.57, "say-d4662747", 1.57],
  "Youssef: That one looks like me.": ["say-69ded2ac", 1.02, "say-69ded2ac", 1.02],
  "Rania: It's faster than you.": ["say-a886ea60", 1.05, "say-a886ea60", 1.05],
  "Youssef: They follow me. Wherever I go.": ["say-39cd5248", 2.29, "say-39cd5248", 2.29],
  "Rania: Yes.": ["say-f4bed32d", 0.48, "say-f4bed32d", 0.48],
  "Youssef: There are people everywhere here.": ["say-90566145", 1.67, "say-90566145", 1.67],
  "Rania: Then we go where there's nobody.": ["say-fb9de3c7", 1.5, "say-fb9de3c7", 1.5],
  "Rania: The pump at the theatre. Three short, one long.": ["say-9abb4311", 3.1, "say-9abb4311", 3.1],
  "Youssef: Somebody should switch that off.": ["say-ed3aef54", 1.5, "say-ed3aef54", 1.5],
  "Rania: The pump is waking them! I'll switch it off!": ["say-df87ebfd", 2.38, "say-df87ebfd", 2.38],
  "Youssef: Take your time!": ["say-8b436fa7", 0.77, "say-8b436fa7", 0.77],
  "Rania: It's stuck! Keep them away from me!": ["say-40d6fb87", 2.19, "say-40d6fb87", 2.19],
  "Youssef: I'm the one they're after!": ["say-8f38febb", 1.05, "say-8f38febb", 1.05],
  "Rania: Those barriers have wheels! Push one into them!": ["say-5781bff8", 2.69, "say-5781bff8", 2.69],
  "Youssef: You could've told me that sooner!": ["say-4c2c1caf", 1.56, "say-4c2c1caf", 1.56],
  "Rania: The mast! It's about to fall!": ["say-271b0c74", 2.31, "say-271b0c74", 2.31],
  "Youssef: So am I!": ["say-26e8b80d", 0.65, "say-26e8b80d", 0.65],
  "Rania: Got it!": ["say-ae53fd39", 0.66, "say-ae53fd39", 0.66],
  "Youssef: A bead. With a face on it.": ["say-1bcc3164", 1.75, "say-1bcc3164", 1.75],
  "Rania: Glass, from Carthage. People wore them for luck.": ["say-23632e65", 3.17, "say-23632e65", 3.17],
  "Youssef: Didn't work.": ["say-97fc10a0", 0.7, "say-97fc10a0", 0.7],
  "Youssef: A key.": ["say-4802bf6f", 0.53, "say-4802bf6f", 0.53],
  "Rania: They locked their doors. They thought they'd come back.": ["say-44583ebc", 2.91, "say-44583ebc", 2.91],
  "Youssef: It's off. So it's over.": ["say-490e8ae1", 1.56, "say-490e8ae1", 1.56],
  "Youssef: I take that back.": ["say-a16068e4", 0.96, "say-a16068e4", 0.96],
  "Rania: That wasn't the pump.": ["say-a9a4ae7d", 1.07, "say-a9a4ae7d", 1.07],
  "Youssef: Where's it coming from?": ["say-a48ca521", 1.04, "say-a48ca521", 1.04],
  "Rania: Further up. By the old gate.": ["say-56caef9d", 2.43, "say-56caef9d", 2.43],
  "Youssef: Ten minutes?": ["say-28429711", 0.66, "say-28429711", 0.66],
  "Rania: Ten minutes.": ["say-9a7d3c1c", 0.8, "say-9a7d3c1c", 0.8]
};

// project:scripts/wisp.ts
var DROP = {
  name: "drop",
  clip: "",
  from: 0,
  hold: 0,
  warn: 0,
  quick: 1,
  hits: [],
  end: 0,
  rest: 0,
  reach: 0.5,
  arc: 4,
  high: 2,
  harm: 9,
  push: 3,
  throws: false,
  pale: true,
  step: 0,
  turn: 0
};
var SPEED = 9.5;
var Shot = class {
  constructor(entity, field) {
    this.entity = entity;
    this.field = field;
  }
  entity;
  field;
  x = 0;
  y = -90;
  z = 0;
  vx = 0;
  vy = 0;
  vz = 0;
  left = 0;
  back = false;
  from;
  /** Steps until it leaves its line of light: not from where it lay before. */
  fresh = 0;
  get ready() {
    return this.left > 0 && !this.back;
  }
  radius = 0.35;
  get free() {
    return this.left <= 0;
  }
  fly(from, x, y, z) {
    const { hero } = this.field;
    [this.x, this.y, this.z, this.left, this.back, this.from] = [x, y, z, 3.2, false, from];
    const far = Math.max(0.5, long(hero.x - x, hero.z - z));
    const lead = far / SPEED * 0.55;
    const [tx, ty, tz] = [hero.x + hero.vx * lead - x, hero.y + 1 - y, hero.z + hero.vz * lead - z];
    const all = math.sqrt(tx * tx + ty * ty + tz * tz);
    [this.vx, this.vy, this.vz] = [tx / all * SPEED, ty / all * SPEED, tz / all * SPEED];
    this.entity.teleport(x, y, z);
    this.fresh = 2;
  }
  /** The bar meets it. */
  struck(_blow, by) {
    const to = this.from;
    this.back = true;
    this.left = 2;
    const [tx, ty, tz] = to?.solid ? [to.x - this.x, to.y + 0.3 - this.y, to.z - this.z] : [by.aheadX, 0, by.aheadZ];
    const all = Math.max(0.1, math.sqrt(tx * tx + ty * ty + tz * tz));
    [this.vx, this.vy, this.vz] = [tx / all * 24, ty / all * 24, tz / all * 24];
    const { fx, style } = this.field;
    fx.star(this.x, this.y, this.z, 1.4, 3220242431);
    audio.play("parry", { at: this.entity, volume: 0.6, pitch: 1.3 });
    style.add("Back to you", 42);
  }
  update(dt) {
    if (this.left <= 0) return;
    this.left -= dt;
    const { hero, fx, foes } = this.field;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;
    const t = this.entity.transform3D;
    if (t) [t.x, t.y, t.z, t.yaw] = [this.x, this.y, this.z, fx.face];
    if (this.fresh > 0) {
      this.fresh -= 1;
      if (this.fresh === 0) this.line(true);
    }
    if (this.back) {
      const to = foes.find(
        (f) => f.solid && Math.abs(f.x - this.x) + Math.abs(f.z - this.z) < f.radius + 0.7 && this.y > f.y - 0.4 && this.y < f.y + f.tall + 0.4
      );
      if (to) {
        to.take(
          { name: "Back to you", harm: 40, daze: 20, push: 6, lift: 2.6, stop: 5, kind: "heavy", sound: "hit-glass" },
          hero,
          this.x - this.vx,
          this.z - this.vz
        );
        this.burst();
      }
    } else if (long(hero.x - this.x, hero.z - this.z) < 0.55 && this.y > hero.y && this.y < hero.y + hero.tall && this.from) {
      const was = hero.take(DROP, this.from);
      if (was === "turned" && hero.answer > 0) this.struck(void 0, hero);
      else if (was !== "missed") this.burst();
    }
    if (this.left > 0 && (this.y < 0.12 || this.wall(dt))) this.burst();
    if (this.left > 0 && this.left < 0.05) this.burst();
  }
  wall(dt) {
    const v = math.sqrt(this.vx * this.vx + this.vy * this.vy + this.vz * this.vz);
    return physics.raycast3D({ x: this.x, y: this.y, z: this.z }, { x: this.vx, y: this.vy, z: this.vz }, { maxDistance: v * dt + 0.1, mask: 1 }) !== void 0;
  }
  line(on) {
    const t = this.entity.trail;
    if (t) t.playing = on;
  }
  burst() {
    this.left = 0;
    this.line(false);
    const { fx } = this.field;
    fx.water(this.x, this.y, this.z, 14);
    audio.play("splash", { at: { x: this.x, y: this.y, z: this.z }, volume: 0.5, pitch: 1.3 });
    this.entity.teleport(0, -90, 0);
  }
};
var Wisp = class extends Foe {
  letter = "w";
  wantX = 0;
  wantZ = 0;
  high = 1.9;
  /** Where the ground is, where it came up. */
  floor = 0;
  next = 1.5;
  t = 0;
  lamp;
  shots;
  constructor(entity, field, shots, life = 18) {
    super(entity, field, "wisp", 1, 0.34, 0.7, life);
    this.shots = shots;
    this.lamp = entity.find("Light");
    this.quietGlow = 1.2;
    this.away();
    this.doing = "asleep";
  }
  wake(x, z) {
    [this.life, this.row, this.next, this.t] = [this.most, 0, rng.range(1.2, 2.4), rng.range(0, 6)];
    this.high = rng.range(1.35, 2.1);
    this.floor = floorAt(x, z, this.field.hero);
    this.put(x, this.floor + 0.2, z, 0);
    [this.wantX, this.wantZ] = [x, z];
    this.begin("rises");
    this.field.fx.water(x, this.y, z, 22);
    audio.play("rise", { at: this.entity, volume: 0.5, pitch: 1.6 });
  }
  /** It floats: nobody keeps it on the ground, and no wall stops it. */
  read() {
    this.ground = false;
  }
  play() {
  }
  go() {
  }
  move(dt) {
    const me = this.entity.transform3D;
    if (!me || this.over) return;
    if (this.still > 0) {
      this.still -= 1;
      return;
    }
    this.t += dt;
    const less2 = 1 - soft(5, dt);
    this.kx *= less2;
    this.kz *= less2;
    this.x += (this.vx + this.kx) * dt;
    this.z += (this.vz + this.kz) * dt;
    if (this.doing !== "dies") {
      const y = this.floor + this.high + math.sin(this.t * 1.7) * 0.16;
      this.y += (y - this.y) * soft(3, dt);
    }
    [this.x, this.z] = this.field.inside(this.x, this.z, this.radius);
    [me.x, me.y, me.z, me.yaw] = [this.x, this.y, this.z, this.field.fx.face];
    const s = 1 + math.sin(this.t * 5.3) * 0.05;
    const swell = this.doing === "warns" ? 1 + smooth(this.since / 1) * 0.55 : 1;
    const small = this.doing === "rises" ? smooth(this.since / 0.6) : this.doing === "dies" ? 1 - smooth(this.since / 0.15) : 1;
    [me.scaleX, me.scaleY, me.scaleZ] = [s * swell * small, ((2 - s) * swell + 0.1) * small, s * swell * small];
    if (this.lamp?.light) this.lamp.light.intensity = (this.doing === "warns" ? 0.8 + this.since * 2.2 : 0.8) * small;
  }
  act(dt) {
    if (this.doing === "rises") {
      if (this.since > 0.7) this.begin("comes");
      return;
    }
    if (this.doing === "warns") {
      this.stop(dt);
      this.glow = 1.2 + this.since * 2;
      if (this.since < 1) return;
      const shot = this.shots.find((s) => s.free);
      shot?.fly(this, this.x, this.y + 0.35, this.z);
      audio.play("shot", { at: this.entity, volume: 0.7 });
      this.begin("comes");
      this.next = rng.range(1.8, 3.2);
      this.moves();
      return;
    }
    if (this.doing === "flinches") {
      this.stop(dt);
      if (this.since > 0.35) this.begin("comes");
      return;
    }
    if (this.doing === "dies") {
      this.dies(dt);
      return;
    }
    if (this.doing !== "comes") this.begin("comes");
    this.think(dt);
  }
  /** Another place around him, neither near nor far. */
  moves() {
    const { hero } = this.field;
    const a = bearing(this.x - hero.x, this.z - hero.z) + rng.range(-1.1, 1.1);
    const r = rng.range(5.5, 8);
    [this.wantX, this.wantZ] = this.field.inside(hero.x - math.sin(a) * r, hero.z - math.cos(a) * r, 0.5);
  }
  think(dt) {
    const { hero, turns, eye } = this.field;
    this.next -= dt;
    const gap = this.gap(hero);
    if (gap < 3 || gap > 10 || this.since > 5) {
      if (this.since > 0.8) {
        this.moves();
        this.since = 0;
      }
    }
    const [x, z] = [this.wantX - this.x, this.wantZ - this.z];
    const far = long(x, z);
    const speed = Math.min(far * 1.6, gap < 3 ? 4.4 : 2.6);
    const by = soft(4, dt);
    this.vx += ((far > 0.05 ? x / far : 0) * speed - this.vx) * by;
    this.vz += ((far > 0.05 ? z / far : 0) * speed - this.vz) * by;
    if (this.next <= 0 && gap < 12 && gap > 1.8 && eye.side(this.x, this.z) === 0 && turns.ask(this)) {
      this.begin("warns");
      this.glow = 1.2;
      audio.play("charge", { at: this.entity, volume: 0.55, far: 40 });
    }
  }
  take(b, by, fromX = by.x, fromZ = by.z) {
    if (!this.solid) return "missed";
    const { fx, style } = this.field;
    const [x, z] = [this.x - fromX, this.z - fromZ];
    const far = Math.max(0.1, long(x, z));
    if (this.doing === "warns") style.add("Not today", 16);
    this.life -= b.harm;
    this.still = b.stop;
    [this.kx, this.kz] = [x / far * (b.push + 3), z / far * (b.push + 3)];
    fx.water(this.x, this.y + 0.3, this.z, 12);
    fx.star(this.x, this.y + 0.35, this.z, 1.1, 3220242431);
    audio.play("hit-glass", { at: this.entity, volume: 0.6, pitch: 1.3 });
    if (this.life <= 0) this.ends();
    else this.begin("flinches");
    return "hit";
  }
  bleeds() {
  }
  ends() {
    super.ends();
    const { fx } = this.field;
    fx.water(this.x, this.y + 0.35, this.z, 30);
    fx.flash(this.x, this.y + 0.4, this.z, 2682847231, 2.2, 0.3);
    audio.play("splash", { at: this.entity, volume: 0.8 });
  }
  dies(_dt) {
    if (this.since > 0.16) this.away();
  }
};
function shotsOf(field) {
  const all = [];
  for (let i = 1; i < 9; i += 1) {
    const e = world.find(`Shot ${i}`);
    if (e) all.push(new Shot(e, field));
  }
  return all;
}

// project:scripts/avenue.ts
var STOP = { west: -146, east: -100, north: 84.2, south: 100 };
var STEPS = { west: 10.2, east: 33.6, north: 135, south: 170.6, siteX: 23.5, siteZ: 159.5 };
var HIGH = 0.28;
var TRAM = { x: -93.65, z: 90.6, from: 70, door: -14.55, half: 1.21, long: 20.95 };
var CHECKS = ["", "begin", "stop", "bar", "door", "steps", "last", "after"];
var Avenue = class extends Stage {
  voices = VOICES;
  rania;
  mouths = [];
  shots = [];
  street = [];
  runners = [];
  crowd2;
  traffic;
  stopWater;
  stepWater;
  where = "walk";
  tram;
  metro;
  metroX = -460;
  metroRuns = false;
  opened = 0;
  /** Seconds until the pump strikes again; none when it stands still. */
  stroke = -1;
  saves = false;
  ready() {
    this.can = { launch: false, echo: false, climb: false };
    const every = (name, make) => {
      const all = [];
      for (let i = 1; i < 12; i += 1) {
        const e = world.find(`${name} ${i}`);
        if (e) all.push(make(e));
      }
      return all;
    };
    this.shots = shotsOf(this);
    this.foes = [
      ...every("Siltbound", (e) => new Silt(e, this)),
      ...every("Glass Echo", (e) => new GlassEcho(e, this)),
      ...every("Echo Wisp", (e) => new Wisp(e, this, this.shots))
    ];
    const pools = [
      [-128.5, 94.4],
      [-120, 90],
      [-137, 92.6],
      [15, 149.6],
      [21, 143],
      [27, 152]
    ];
    this.mouths = every("Mouth", (e) => new Mouth(e, this, pools));
    const things = [
      ...every("Barrier", (e) => new Barrier(e, this)),
      ...every("Floodlight", (e) => new Mast(e, this)),
      ...every("Cabinet", (e) => new Cabinet(e, this)),
      ...this.shots,
      ...this.mouths
    ];
    this.things = things;
    [this.stopWater, this.stepWater] = [new Waters("Metro water"), new Waters("Water wall")];
    [this.stopWater.much, this.stepWater.much] = [0, 0];
    this.street = [...things, this.stopWater, this.stepWater];
    [this.tram, this.metro] = [world.find("Tram"), world.find("Metro")];
    const r = world.find("Rania");
    if (!r) throw new Error("Rania is not here");
    this.rania = new Friend(r);
    this.rania.look = this.hero;
    [this.crowd2, this.traffic] = [new Crowd(this.hero), new Traffic(this.hero)];
    audio.ambience("air-street", { fade: 2, volume: 0.6 });
  }
  inside(x, z, radius) {
    const [ax, az] = this.within(x, z, radius);
    const wide = TRAM.half + radius;
    if (this.metroRuns && Math.abs(ax - this.metroX) < TRAM.long + 2 && Math.abs(az - 93.9) < wide) return [ax, az < 93.9 ? 93.9 - wide : 93.9 + wide];
    return [ax, az];
  }
  within(x, z, radius) {
    const keep = (v, a, b) => Math.min(b - radius, Math.max(a + radius, v));
    if (this.where === "stop") return [keep(x, STOP.west, STOP.east), keep(z, STOP.north, STOP.south)];
    if (this.where === "steps") {
      let [ax, az] = [keep(x, STEPS.west, STEPS.east), keep(z, STEPS.north, STEPS.south)];
      if (ax > STEPS.siteX - radius && az > STEPS.siteZ - radius) {
        if (ax - STEPS.siteX < az - STEPS.siteZ) ax = STEPS.siteX - radius;
        else az = STEPS.siteZ - radius;
      }
      return [ax, az];
    }
    if (x < -29 + radius && (this.hero.x < -28 || z > STOP.north && z < STOP.south)) return [keep(x, STOP.west, 40), keep(z, STOP.north, STOP.south)];
    return [keep(x, -29, 33.6), keep(z, -262, 212)];
  }
  always(dt) {
    const { place } = this.eye;
    for (const s of this.street) s.update(dt, place, this.hero);
    this.eye.street = this.hero.x < -44 ? [STOP.north + 1.4, STOP.south - 1.4] : void 0;
    for (const r of this.runners) r.update(dt);
    this.crowd2.update(dt);
    this.traffic.update(dt);
    this.rania.update(dt, this.eye);
    this.pumps(dt);
    const held2 = this.mouths.some((m) => m.holds);
    this.air.rain = held2 ? "hangs" : "falls";
    this.air.has(...!held2 && this.hero.x > -22 ? ["fx-leaves"] : []);
    if (this.metroRuns) {
      this.metroX += 9 * dt;
      const t = this.metro?.transform3D;
      if (t) t.x = this.metroX;
      if (this.metroX > 120) this.metroRuns = false;
    }
  }
  puts(e, x) {
    const t = e?.transform3D;
    if (t) t.x = x;
    if (e !== this.tram) return;
    for (const [name, off] of [
      ["Tram wall", 0],
      ["Tram light", TRAM.door]
    ]) {
      const w = world.find(name)?.transform3D;
      if (w) w.x = x + off;
    }
  }
  /** The two leaves of the door, from shut (0) to open (1). */
  leaves2(much) {
    for (const [name, way] of [
      ["a", 1],
      ["b", -1]
    ]) {
      const t = world.find(`Tram leaf ${name}`)?.transform3D;
      if (t) [t.x, t.z] = [-8.05 + way * 0.37 * much, much > 0.02 ? 0.035 : 0];
    }
    const l = world.find("Tram light")?.light;
    if (l) l.intensity = much * 0.9;
  }
  *tale() {
    const { hero, rania } = this;
    const from = Math.max(0, CHECKS.indexOf(this.check));
    if (from > 4) this.leaves2(1);
    if (from <= 1) {
      hero.carry(false);
      this.puts(this.tram, TRAM.from);
      yield* this.evening(from === 0 && this.number("bot") === 0);
      yield* this.rails();
    } else {
      this.crowd2.empty();
      this.traffic.empty();
      this.puts(this.tram, TRAM.x);
      this.lampsOut();
      for (let i = 1; i < 5; i += 1) world.find(`Waiting ${i}`)?.teleport(0, -40, 0);
    }
    if (from <= 4) {
      if (from > 1) {
        this.where = "stop";
        if (from === 4) hero.put(-117.5, 0.05, 93.6, bearing(9, -1));
        else hero.put(-109, HIGH + 0.04, 87, bearing(-10, 4));
        rania.put(-107.4, HIGH, 86.2, bearing(-10, 4));
        this.stopWater.much = 1;
        if (from === 2) this.mouths[0]?.opens("sss", 1);
        hero.carry(from > 2);
        this.eye.settle(hero.yaw);
        this.run(this.dawn(0.8));
        yield* wait(0.8);
      }
      if (from <= 2) yield* this.unarmed();
      this.take();
      audio.music("battle", { fade: 1.5, volume: 0.55 });
      if (from <= 3) yield* this.light();
      if (from <= 4) yield* this.doors();
      yield* this.leaves();
    } else {
      this.take();
      hero.put(13, 0.06, 137, PI);
      rania.put(14.4, 0, 136.2, PI);
      hero.carry(true);
      this.eye.settle(hero.yaw);
      this.run(this.dawn(0.8));
    }
    if (from <= 6) yield* this.steps(from === 6);
    this.keep("after");
    yield* this.quiet();
  }
  take() {
    const m = world.find("Points iron")?.mesh;
    if (m) m.visible = false;
  }
  // ---- the walk ----
  *evening(title) {
    const { hero, rania, eye, hud } = this;
    hero.put(-0.95, 0.06, -240, 0);
    rania.put(0.95, 0, -240.3, 0);
    rania.look = { x: 2, z: -340 };
    hero.hold("calm");
    const first = [[0.5, 1.5, -231.5], [0.6, 4.6, -300], 0.86];
    eye.still = view(first[0], first[1], first[2]);
    if (title) yield* this.title();
    else this.run(this.dawn(1));
    hud.shown = false;
    this.run(
      this.talk(
        ["Youssef", "You said ten minutes."],
        ["Rania", "And?"],
        ["Youssef", "It's been forty."],
        ["Rania", "You're getting good at counting."],
        ["Youssef", "I'm getting good at regretting things."]
      )
    );
    yield* this.film([
      { from: first[0], to: first[1], fov: first[2], seconds: 2.6, ends: [[0.4, 1.55, -234.4], [0.2, 2.6, -262], 0.8] },
      { from: [-3.2, 1.55, -243.4], to: [0.1, 1.35, -240.1], fov: 0.72, seconds: 3.4, ends: [[-2.6, 1.5, -243.6], [0.2, 1.4, -240.1], 0.66] }
    ]);
    hero.yaw = PI;
    eye.settle(PI, 0.1);
    this.keep("begin");
    rania.look = hero;
    rania.walksWith(hero);
    hud.task("Walk with Rania to the metro", 8);
    hud.hint("Walk:  {walk}.   Look:  {look}", 8);
    for (const c of CARDS.slice(0, 4)) this.card(c);
    this.run(this.walks());
    yield* this.reach({ x: 0, y: 0, z: 88, near: 5, prompt: "", passed: () => hero.z > 82 });
    this.run(this.calls());
    this.metroRuns = true;
    this.metroX = -150;
    yield* this.reach({ x: -34, y: 0, z: 95, near: 5, prompt: "", passed: () => hero.x < -30 });
    yield* this.reach({ x: -108.6, y: HIGH, z: 86.9, near: 1.6, prompt: "", passed: () => hero.x < -103 });
  }
  /** He has walked past the metro. She says so, again and again, but not all the time. */
  *calls() {
    const { hero, hud } = this;
    const lines = [
      ["Rania", "Youssef! Your metro's back there!"],
      ["Rania", "Not that way. The stop's down the side street."]
    ];
    for (let i = 0; this.where === "walk" && this.check === "begin"; i += 1) {
      if (hero.x > -30 && hero.z > 112 && !hud.talking && this.goal) {
        this.chat(lines[i % 2]);
        hud.task("Go back to the metro stop, in the side street", 8);
        yield* wait(9);
      }
      yield;
    }
  }
  /** What they talk about on the way. Each talk belongs to a place. */
  *walks() {
    const { hero } = this;
    const at = [
      [
        -212,
        [
          ["Rania", "Dad walked this way every evening. Clock tower to cathedral."],
          ["Youssef", "I know. I could never keep up with him."],
          ["Rania", "Ten years ago tonight."]
        ]
      ],
      [
        -128,
        [
          ["Youssef", "Three days of rain. Where does all that water go?"],
          ["Rania", "Into the cellars. They've been pumping out the theatre since this morning."]
        ]
      ],
      [
        -52,
        [
          ["Rania", "You live here, and you never look up."],
          ["Youssef", "I look. Mostly for my metro."]
        ]
      ],
      [
        28,
        [
          ["Rania", "You know the lake used to reach all the way here?"],
          ["Youssef", "And now?"],
          ["Rania", "Now it's a metro stop."]
        ]
      ]
    ];
    for (const [z, lines] of at) {
      yield* until(() => hero.z > z);
      yield* until(() => !this.hud.talking);
      this.chat(...lines);
    }
  }
  /** The name of the game over the clock tower, before anything has happened. */
  *title() {
    const [page, { eye, hud }] = [new Page(), this];
    hud.shown = false;
    world.look.fadeColor = 67505407;
    const lines = [
      "In the spring of 146 BC, Carthage burned for seventeen days.",
      "Those who could not flee hid under the ground.",
      "Nobody came back to open the door.",
      "Tunis, tonight."
    ];
    const drift = (t) => {
      eye.still = view([0.5 + math.sin(t * 0.1) * 0.25, 1.5, -231.5], [0.6, 4.6, -300], 0.86);
    };
    let all = 0;
    for (let t = 0; ; t += 1 / 60) {
      drift(t);
      world.look.fade = 1 - smooth(t / 1.6);
      page.heading("ECHOES OF CARTHAGE", "Chapter I:  The Night That Never Ended", smooth((t - 0.6) / 1.2));
      if (t > 1.8) break;
      yield;
    }
    let first = 0;
    for (; ; ) {
      const at = yield* page.choose(["Begin", Page.speech(), "Choose a part"], 400, first);
      if (at === 0) break;
      first = at;
      if (at === 1) {
        Page.speaks();
        const [en, , tn] = this.voices["Rania: And?"] ?? ["", 0, "", 0];
        const v = vars.get("speech") === "en" ? en : tn;
        if (v) audio.play(v);
        continue;
      }
      page.heading("", "", 0);
      yield* page.parts(140);
      page.heading("ECHOES OF CARTHAGE", "Chapter I:  The Night That Never Ended", 1);
    }
    page.fresh();
    for (let t = 0; t < 1; t += 1 / 50) {
      world.look.fade = smooth(t);
      page.heading("ECHOES OF CARTHAGE", "Chapter I:  The Night That Never Ended", 1 - smooth(t));
      yield;
    }
    page.heading("", "", 0);
    for (const words of lines) {
      for (let t = 0; t < 3.6; t += 1 / 60) {
        page.night(1);
        world.look.fade = 0;
        page.heading("", words, smooth(t / 0.6) * (1 - smooth((t - 3) / 0.6)));
        all += 1 / 60;
        yield;
        if (t > 0.4 && (this.pad.want("use", 1) || this.pad.want("light", 1) || this.pad.want("jump", 1))) break;
      }
    }
    page.heading("", "", 0);
    page.night(0);
    world.look.fade = 1;
    drift(all * 0);
    this.run(this.dawn(1.4));
  }
  // ---- the stop ----
  lampsOut() {
    for (let i = 1; i < 200; i += 1) {
      const e = world.find(`Light ${i}`);
      const t = e?.transform3D;
      if (e?.light && t && t.x < -34) e.light.intensity = 0.25;
    }
  }
  /** A knock from below, the lamps, the metro, and what comes up between the rails. */
  *rails() {
    const { hero, rania, fx } = this;
    this.offers = [];
    rania.goes(-107, 86.6);
    hero.hold("calm");
    this.faces(-108.6, 95);
    yield* this.talk(["Youssef", "That's my metro. Goodnight, Rania."], ["Rania", "Wait. Listen."]);
    yield* this.knocks();
    yield* wait(0.5);
    yield* this.talk(
      ["Youssef", "Dad knocked like that. When he forgot his keys."],
      ["Rania", "Every single evening."],
      ["Youssef", "Rania. Dad's been dead for ten years."],
      ["Rania", "I know. So who's knocking?"]
    );
    const lamps = [];
    for (let i = 1; i < 200; i += 1) {
      const e = world.find(`Light ${i}`);
      const t = e?.transform3D;
      if (e?.light && t && t.x < -34) lamps.push({ e, x: t.x, was: e.light.intensity });
    }
    const mouth = this.mouths[0];
    hero.put(-108.6, HIGH + 0.04, 86.9, hero.yaw);
    const once = (t, was, at, what) => {
      if (was < at && t >= at) what();
    };
    this.puts(this.tram, TRAM.from);
    yield* this.film(
      [
        { from: [-103.5, 1.5, 95.6], to: [-60, 3.2, 90], fov: 0.8, seconds: 3.4, ends: [[-104.5, 1.4, 95.2], [-60, 2.6, 91], 0.72] },
        { from: [-121.5, 0.55, 93.6], to: [-100, 1.6, 90.6], fov: 0.95, seconds: 2.6, ends: [[-122, 0.5, 93.9], [-104, 1.5, 90.8], 0.85] },
        { from: [-116.4, 0.7, 94.6], to: [-124, 0.6, 92.2], fov: 0.8, seconds: 4.2, ends: [[-117.4, 1, 94.4], [-124, 1.25, 92.2], 0.62] },
        { from: [-112.6, 1.6, 89.6], to: [-108.6, 1.5, 86.9], fov: 0.72, seconds: 2.4, ends: [[-112.2, 1.6, 89.4], [-108.6, 1.55, 86.9], 0.66] }
      ],
      (shot, t, was) => {
        if (shot === 0) {
          for (const l of lamps) if (l.e.light) l.e.light.intensity = t * 34 > l.x + 140 ? 0.25 : l.was;
          this.puts(this.tram, math.lerp(TRAM.from, 0, t / 3.4));
          once(t, was, 0.5, () => {
            audio.play("spark", { volume: 0.7 });
            fx.arc(-84, 5.4, 90.6, 1.8);
          });
          once(t, was, 1.6, () => audio.play("sparks", { volume: 0.6 }));
        } else if (shot === 1) {
          this.lampsOut();
          this.puts(this.tram, math.lerp(-4, TRAM.x, 1 - (1 - t / 2.6) * (1 - t / 2.6)));
          once(t, was, 0.3, () => audio.play("scrape", { volume: 1 }));
          for (const at of [0.5, 1.15, 1.7]) once(t, was, at, () => fx.arc(-112.4 + at, 0.2, 91.8, 0.8));
          if (t < 2.2) fx.sparks(-112.5, 0.15, 89.9, 2);
        } else {
          this.puts(this.tram, TRAM.x);
          if (shot === 2) {
            once(t, was, 0.4, () => mouth?.opens("sss", 1));
            once(t, was, 0.05, () => audio.play("drum", { volume: 1, pitch: 0.75 }));
          } else once(t, was, 0.4, () => this.chat(["Youssef", "No. No, no. Absolutely not."]));
        }
      }
    );
    this.lampsOut();
    this.puts(this.tram, TRAM.x);
    if (mouth?.doing === "shut") mouth.opens("sss", 1);
    this.crowd2.flee(-122, 92);
    this.traffic.closed = true;
    this.waiters();
    this.where = "stop";
    this.run(this.rises(this.stopWater));
    rania.look = hero;
    this.keep("stop");
  }
  /** Whoever stood at the stop runs, straight through the water. It lets them. */
  waiters() {
    for (let i = 1; i < 5; i += 1) {
      const e = world.find(`Waiting ${i}`);
      const t = e?.transform3D;
      if (e && t)
        this.runners.push(
          new Runner(e, [
            [t.x, t.z],
            [-104, t.z < 92 ? 86 : 97.4],
            [-60, t.z < 92 ? 88 : 97]
          ])
        );
    }
  }
  *rises(w) {
    audio.play("splash", { volume: 0.9 });
    for (let t = 0; t < 1.4; t += 1 / 60) {
      w.much = smooth(t / 1.4);
      yield;
    }
    w.much = 1;
  }
  *falls2(w) {
    for (let t = 0; t < 1.6; t += 1 / 60) {
      w.much = 1 - smooth(t / 1.6);
      yield;
    }
    w.much = 0;
  }
  /** The first of them, and nothing in his hands: he can only step aside, until he has something. */
  *unarmed() {
    const { hero, hud, rania } = this;
    yield* until(() => this.fighting);
    yield* wait(0.6);
    this.chat(["Youssef", "They walked right past you!"], ["Rania", "It's you they want!"], ["Youssef", "I'm flattered!"]);
    rania.goes(-105.4, 86);
    hud.hint("Dodge:  {dodge},  and the way you want to go", 8);
    let stepped = 0;
    let was = "";
    yield* before(9, () => {
      if (hero.doing === "dodge" && was !== "dodge") stepped += 1;
      was = hero.doing;
      return stepped >= 2;
    });
    this.chat(["Rania", "There! An iron bar, on the other platform!"]);
    hud.hint("Interact:  {use},  where something can be done", 9);
    yield* this.reach({ x: -113.2, y: HIGH, z: 96.8, near: 1.6, prompt: "Take the iron bar" });
    hero.hold("pick", 0.1);
    hero.safe = 2;
    yield* wait(0.45);
    this.take();
    hero.carry(true);
    this.fx.sparks(-113.2, 1, 96.2, 12);
    audio.play("clang", { at: hero.entity, volume: 0.7, pitch: 1.1 });
    yield* wait(0.35);
    hero.release();
    this.chat(["Youssef", "What's this thing for?"], ["Rania", "Switching the tracks."], ["Youssef", "Not tonight."]);
    this.keep("bar");
  }
  /** They come where a light burns. So the light has to go out. */
  *light() {
    const { hud } = this;
    const mouth = this.mouths[0];
    if (!mouth) return;
    if (mouth.doing === "shut") mouth.opens("sss", 1);
    hud.hint("Strike:  {strike}.   Three in a row belong together", 9);
    yield* before(16, () => this.standing === 0 && mouth.left < 2);
    this.chat(["Rania", "That lamp! They keep coming as long as it burns!"], ["Youssef", "Then I'll put it out."]);
    hud.task("Put out the lamp", 10);
    this.goal = { x: mouth.x, y: 0, z: mouth.z, near: 1, prompt: "", strike: true };
    yield* until(() => mouth.over);
    this.goal = void 0;
    yield* until(() => this.standing === 0);
    yield* wait(0.6);
    yield* this.talk(
      ["Rania", "The rain. It's falling again."],
      ["Youssef", "It never stopped."],
      ["Rania", "It did. It was standing still."],
      ["Rania", "That lamp is Punic. It's over two thousand years old."],
      ["Youssef", "So?"],
      ["Rania", "So why is it still warm?"]
    );
    this.keep("door");
    this.mend(25);
  }
  /** People are shut in the metro. Then two more holes, and the second kind. */
  *doors() {
    const { hero, hud } = this;
    this.chat(["A passenger", "The door! Please, open the door!"]);
    hud.task("Pry the metro door open", 10);
    yield* this.reach({ x: -108.2, y: 0, z: 92.6, near: 1.5, prompt: "Pry the door open" });
    this.faces(-108.2, 90);
    hero.hold("pick", 0.1);
    for (const [to, seconds, pitch] of [
      [0.12, 0.3, 1],
      [0.24, 0.35, 0.9],
      [1, 0.45, 0.75]
    ]) {
      const from = this.opened;
      audio.play("creak", { at: hero.entity, volume: 0.9, pitch });
      this.fx.sparks(-108.2, 1.2 + this.opened, 91.9, 12);
      for (let t = 0; t < seconds; t += 1 / 60) {
        this.opened = math.lerp(from, to, smooth(t / seconds));
        this.leaves2(this.opened);
        yield;
      }
      if (to < 1) yield* wait(0.25);
    }
    this.leaves2(1);
    this.fx.arc(-108.2, 2.5, 91.95);
    audio.play("clang", { at: hero.entity, volume: 0.6, pitch: 0.8 });
    hero.release();
    for (let i = 1; i < 4; i += 1) {
      const e = world.find(`Passenger ${i}`);
      if (!e) continue;
      this.runners.push(
        new Runner(e, [
          [-108.2, 91.8],
          [-106.5, 94 + i * 0.6],
          [-99, 95 + i * 0.5],
          [-55, 96]
        ])
      );
      if (i === 2) this.chat(["A passenger", "Your sister! She's still out there!"], ["Youssef", "I know. She won't leave."]);
      yield* wait(0.8);
    }
    yield* this.knocks();
    const [, b, c] = this.mouths;
    hud.task("Put out the lamps", 8);
    b?.opens("sssgs", 3, 2);
    yield* wait(1.5);
    hud.hint("Lock on:  {lock}.   It keeps one of them in view.{another}", 8);
    yield* before(20, () => (b?.left ?? 0) < 2 && this.standing < 2);
    c?.opens("gsgsg", 3, 2);
    this.eye.watch = { x: c?.x ?? 0, y: 1.2, z: c?.z ?? 0, much: 1 };
    yield* wait(1.2);
    this.eye.watch = void 0;
    this.chat(["Youssef", "That one looks like me."], ["Rania", "It's faster than you."]);
    hud.hint("Red light:  no bar stops that.   Dodge to the side at the last moment", 9);
    yield* this.out([b, c]);
    yield* wait(1);
    this.mend(40);
  }
  /** Until these lamps are out and nobody is left. The light of the goal stands on the nearest one that still burns. */
  *out(mouths) {
    for (; ; ) {
      const left = mouths.filter((m) => m !== void 0 && !m.over);
      if (left.length === 0 && this.standing === 0) break;
      const { hero } = this;
      const far = (m) => long(m.x - hero.x, m.z - hero.z);
      const near = left.filter((m) => m.ready).sort((p, q) => far(p) - far(q))[0];
      this.goal = near ? { x: near.x, y: 0, z: near.z, near: 1, prompt: "", strike: true } : void 0;
      yield;
    }
    this.goal = void 0;
  }
  /** It comes where he is. So they go where nobody is. */
  *leaves() {
    const { hero, rania, hud } = this;
    audio.music(void 0, { fade: 3 });
    yield* this.talk(
      ["Youssef", "They follow me. Wherever I go."],
      ["Rania", "Yes."],
      ["Youssef", "There are people everywhere here."],
      ["Rania", "Then we go where there's nobody."]
    );
    this.run(this.falls2(this.stopWater));
    this.where = "open";
    this.crowd2.empty();
    this.traffic.empty();
    yield* this.knocks(0.55);
    rania.follows(hero);
    this.chat(["Rania", "The pump at the theatre. Three short, one long."], ["Youssef", "Somebody should switch that off."]);
    hud.task("Go to the theatre", 10);
    yield* this.reach({ x: -60, y: 0, z: 97, near: 6, prompt: "", passed: () => hero.x > -64 });
    yield* this.reach({ x: -16, y: 0, z: 98.4, near: 6, prompt: "", passed: () => hero.x > -24 });
    const into = () => hero.x > STEPS.west + 0.6 && hero.z > STEPS.north + 0.6 && hero.z < STEPS.south;
    yield* this.reach({ x: 14, y: 0, z: 139, near: 2.5, prompt: "", passed: into });
  }
  // ---- the theatre ----
  /** The pump beats three times short, once long. With the long one, whoever is in the holes is pushed out. */
  pumps(dt) {
    if (this.stroke < 0) return;
    this.stroke += dt;
    const beat = [0, 0.34, 0.68, 1.3];
    for (const [i, at] of beat.entries()) {
      if (!(this.stroke >= at && this.stroke - dt < at)) continue;
      const long2 = i === 3;
      audio.play("drum", { at: { x: 31.6, y: 1, z: 163.8 }, volume: long2 ? 1 : 0.7, pitch: long2 ? 0.75 : 1, far: 60 });
      if (!long2) continue;
      this.fx.shake(0.06, 0.4);
      this.fx.water(31.6, 0.6, 163.8, 10);
      for (const m of this.mouths.slice(3)) if (m.lets()) break;
    }
    if (this.stroke > (this.standing < 2 ? 2.6 : 4.4)) this.stroke = 0;
  }
  *steps(late) {
    const { hero, rania, hud } = this;
    const [a, b, c] = this.mouths.slice(3);
    hud.task("Keep them away from Rania, and put out their lamps", 9);
    this.keep(late ? "last" : "steps");
    this.where = "steps";
    hero.x = Math.max(hero.x, STEPS.west + 0.5);
    this.run(this.rises(this.stepWater));
    rania.goes(27.9, 158.8, true);
    this.gates();
    audio.music("battle", { fade: 1.5, volume: 0.6 });
    for (const m of [a, b, c]) if (m) m.paced = true;
    if (!late) {
      a?.opens("ssgsss", 3, 2);
      this.starlings();
      this.stroke = 0;
      this.chat(["Rania", "The pump is waking them! I'll switch it off!"], ["Youssef", "Take your time!"]);
      hud.hint("Heavy blow:  {heavy}.   Hold it, and it gets heavier", 8);
      yield* wait(5);
      rania.goes(30.2, 164.9);
      yield* before(26, () => (a?.over ?? true) && this.standing < 2);
      b?.opens("wsgwsg", 3, 2);
      this.chat(["Rania", "It's stuck! Keep them away from me!"], ["Youssef", "I'm the one they're after!"]);
      hud.hint("Guard:  {guard}.   Hold it early.   Press it at the last moment, and a pale blow is turned aside", 8);
      yield* before(30, () => (b?.over ?? true) && this.standing < 2);
      this.chat(["Rania", "Those barriers have wheels! Push one into them!"], ["Youssef", "You could've told me that sooner!"]);
      yield* this.out([a, b]);
      this.keep("last");
      this.mend(35);
      yield* wait(1);
    } else {
      for (const m of [a, b]) m?.lies();
      this.stroke = 0;
    }
    c?.opens("sgwssgsgs", 4, 3);
    yield* wait(3);
    this.chat(["Rania", "The mast! It's about to fall!"], ["Youssef", "So am I!"]);
    hud.hint("Two blows bring the mast down.   Mind where it falls", 7);
    yield* before(120, () => c?.over ?? true);
    this.goal = void 0;
    this.stroke = -1;
    this.chat(["Rania", "Got it!"]);
    audio.play("sink", { volume: 1, pitch: 0.5 });
    c?.breaks();
    for (const f of this.foes) if (f.solid) f.life = Math.min(f.life, 1);
    yield* until(() => this.standing === 0);
    world.pace(0.3, 0.7);
  }
  /** Every evening the starlings come to sleep in the trees of the avenue. The street breaks open below them. */
  starlings() {
    for (const z of [112, 150, 188]) world.effect("fx-birds", { x: 6, y: 0, z });
    audio.play("flock", { volume: 0.9 });
  }
  /** Three short, one long. */
  *knocks(loud = 1) {
    for (const after of [0.32, 0.32, 0.55, 0.9]) {
      audio.play("drum", { volume: (after > 0.8 ? 1 : 0.75) * loud, pitch: after > 0.8 ? 0.75 : 1 });
      audio.play("knock", { volume: 0.8 * loud, pitch: after > 0.8 ? 0.8 : 1 });
      this.fx.shake((after > 0.8 ? 0.08 : 0.04) * loud, after);
      yield* wait(after);
    }
  }
  /** Nobody is left, the pump stands still, and it knocks all the same. */
  *quiet() {
    const { hero, rania, hud } = this;
    this.where = "steps";
    this.gates();
    for (const m of this.mouths) m.lies();
    audio.music(void 0, { fade: 3 });
    this.mend(100);
    rania.goes(24.6, 157.8);
    this.run(this.falls2(this.stepWater));
    yield* wait(1.6);
    this.left(
      "Lost bead",
      1.4,
      ["Youssef", "A bead. With a face on it."],
      ["Rania", "Glass, from Carthage. People wore them for luck."],
      ["Youssef", "Didn't work."]
    );
    this.left("Lost key", 1.4, ["Youssef", "A key."], ["Rania", "They locked their doors. They thought they'd come back."]);
    const theatre = CARDS.find((c) => c.id === "theatre");
    if (theatre) this.card(theatre);
    this.chat(["Youssef", "It's off. So it's over."]);
    yield* wait(3.2);
    yield* this.knocks(0.7);
    yield* this.talk(
      ["Youssef", "I take that back."],
      ["Rania", "That wasn't the pump."],
      ["Youssef", "Where's it coming from?"],
      ["Rania", "Further up. By the old gate."]
    );
    this.where = "open";
    rania.follows(hero);
    this.chat(["Youssef", "Ten minutes?"], ["Rania", "Ten minutes."]);
    hud.task("Go west, to the cathedral and the old gate", 10);
    yield* this.reach({ x: 0, y: 0, z: 200, near: 6, prompt: "", passed: () => hero.z > 193 });
    yield* this.leave(String(vars.get("test")) === "old" ? "beneath" : "gate");
  }
  /** Something that lies in the mud. */
  left(name, near, ...lines) {
    const [t, m] = [world.find(name)?.transform3D, world.find(name)?.mesh];
    if (!t || !m) return;
    m.visible = true;
    this.fx.star(t.x, 0.3, t.z, 0.8, 3488612351);
    const { hero } = this;
    const look = this.talk.bind(this);
    this.offers.push({
      ...{ x: t.x, y: 0, z: t.z, near, prompt: "Look", found: true },
      *does() {
        hero.hold("kneel", 0.2);
        yield* look(...lines);
      }
    });
  }
  /** The gate of the site stands open for her. */
  gates() {
    const g = world.find("Gate")?.transform3D;
    if (g) g.yaw = 1.9;
  }
};
export {
  Avenue as default
};
