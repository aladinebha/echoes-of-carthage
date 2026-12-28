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

// project:scripts/climb.ts
var TOP = 27;
var ROWS = 11;
var FIRST = 4.4;
var APART = 2.05;
var Climb = class extends Behavior {
  since = 0;
  doing = "stands";
  x = 0;
  y = 0;
  to = 0;
  told = 0;
  /** Seconds in which nothing can touch him. */
  safe = 0;
  rung = 0;
  onStart() {
    vars.set("busy", 1);
    vars.set("view", 0);
    saves.save();
    audio.ambience("air-under", { volume: 0.2 });
    audio.music("deep", { fade: 4, volume: 0.35 });
    audio.echo(3.4, 0.5);
  }
  /** How far the blades of a row are out, from 0 to 1. Those from the left and the right take turns. */
  out(row, right) {
    const pace = 0.95 + row * 0.055;
    const wave = math.sin(this.since * pace + row * 1.7 + (right ? math.PI : 0));
    return math.clamp(wave * 2.2 + 0.5, 0, 1);
  }
  onUpdate(dt) {
    const [me, hero, a, talk, camera, line] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Youssef")?.animation, world.find("Talk")?.dialogue, world.find("Camera")?.camera3D, world.find("Words")?.text2D];
    if (!me || !hero || !a || !talk || !camera || !line) return;
    this.since += dt;
    this.safe = math.clamp(this.safe - dt, 0, 9);
    this.told += dt;
    a.blend = 0.25;
    let say = " ";
    if (this.doing === "stands") {
      a.play("calm");
      if (this.since > 1.8 && vars.get("heard_foot") !== true) {
        vars.set("heard_foot", true);
        talk.play("ch1-s7-ladder", "foot");
      }
      if (vars.get("at_ladder") === true && !talk.playing) {
        say = texts.get("tread");
        if (input.pressed("use")) {
          [this.doing, this.told] = ["steps", 0];
          vars.set("trod", true);
          audio.play("growl", { at: world.find("Serpent rock") ?? this.entity });
        }
      }
    } else if (this.doing === "steps") {
      const t = math.clamp(this.told / 1.6, 0, 1);
      hero.z = math.lerp(1.75, 0.34, t);
      this.y = 0.36 * math.sin(math.PI * math.clamp(t * 1.3, 0, 1)) + 0.7 * math.clamp((t - 0.6) / 0.4, 0, 1);
      a.play(t < 0.75 ? "walk" : "climb");
      if (t >= 1) [this.doing, this.told] = ["climbs", 0];
    } else if (this.doing === "climbs") {
      const stick = input.axis("move");
      const pace = stick.y > 0.2 ? input.down("faster") ? 1.55 : 1.05 : stick.y < -0.2 ? -1.1 : 0;
      this.y = math.clamp(this.y + pace * dt, 0.7, TOP);
      if (stick.x > 0.3) this.to = 0.62;
      else if (stick.x < -0.3) this.to = -0.62;
      this.x += math.clamp(this.to - this.x, -dt * 2.1, dt * 2.1);
      const moves = pace !== 0 || (this.to - this.x) * (this.to - this.x) > 1e-3;
      a.play("climb");
      a.speed = moves ? pace < 0 ? -0.9 : 0.6 + pace * 0.5 : 0;
      this.rung += (pace < 0 ? -pace : pace) * dt;
      if (this.rung > 0.55) {
        this.rung = 0;
        audio.play("step", { volume: 0.4, pitch: 1.5 });
      }
      say = this.told < 7 ? texts.get("climb") : " ";
      if (this.y >= TOP) {
        this.doing = "top";
        this.told = 0;
        audio.play("spring", { volume: 0.7 });
        world.loadScene("herald");
      }
    } else if (this.doing === "slips") {
      a.speed = 1.2;
      this.y = math.clamp(this.y - dt * 4.5 * math.clamp(1 - this.told / 0.75, 0, 1), 0.7, TOP);
      if (this.told > 0.75) this.doing = "climbs";
    }
    for (let row = 0; row < ROWS; row++) {
      const y = FIRST + row * APART;
      for (const right of [false, true]) {
        const at = world.find(`Blades ${row + 1} ${right ? "right" : "left"}`)?.transform3D;
        if (!at) continue;
        const only = row === 0 ? false : row === 1 ? true : right;
        const out = only === right ? this.out(row, right) : 0;
        at.x = (right ? 1 : -1) * (0.95 - 0.95 * out);
        const touches = out > 0.55 && this.y + 0.2 < y && this.y + 1.7 > y && (right ? this.x > -0.12 : this.x < 0.12);
        if (touches && this.doing === "climbs" && this.safe === 0) {
          [this.doing, this.told, this.safe] = ["slips", 0, 2.2];
          audio.play("clang", { at: this.entity });
          audio.play("hurt");
          world.shake(0.1, 0.3);
        }
      }
    }
    [hero.x, hero.y] = [this.x, this.y];
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 4, 0, 1);
    [me.x, me.y, me.z] = [math.lerp(me.x, this.x * 0.35, k), math.lerp(me.y, this.y + (this.doing === "stands" ? 0 : 0.75), k), 0.4];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.35, 1, 4.7];
    if (line.text !== say) line.text = say;
  }
};
export {
  Climb as default
};
