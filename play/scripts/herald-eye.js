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

// project:scripts/herald-eye.ts
var DIALOGUE = "ch1-s8-herald";
var TRIES = 6;
var PUDDLE = { x: 6.2, z: -320 };
var START = { x: 2.5, z: -299 };
var HeraldEye = class extends Behavior {
  since = 0;
  low = 0;
  met = false;
  /** Seconds since it is gone. */
  after = 0;
  called = false;
  wide = 0;
  left = false;
  onStart() {
    for (const name of ["busy", "hurts", "blow", "struck", "chase", "tries", "view", "hands"]) vars.set(name, 0);
    vars.set("beat", 6);
    vars.set("safe", false);
    vars.set("cup", false);
    saves.save();
    audio.ambience("air-under", { volume: 0.3 });
    audio.music(void 0, { fade: 2 });
    audio.echo(2.8, 0.34);
  }
  onUpdate(dt) {
    const [me, hero, camera, line, foe, talk] = [this.entity.transform3D, world.find("Youssef")?.transform3D, world.find("Camera")?.camera3D, world.find("Words")?.text2D, world.find("Herald")?.transform3D, world.find("Talk")?.dialogue];
    if (!me || !hero || !camera || !line || !foe || !talk) return;
    this.since += dt;
    const dread = Number(vars.get("dread"));
    if (!this.met && hero.z < -308) {
      this.met = true;
      talk.play(DIALOGUE, "meeting");
    }
    const [px, pz] = [hero.x - PUDDLE.x, hero.z - PUDDLE.z];
    const atPuddle = px * px + pz * pz < 5.5;
    if (dread === 5) this.after += dt;
    const cup = world.find("Cup")?.transform3D;
    if (cup && this.after > 5 && cup.y < -1 && vars.get("cup") !== true) {
      [cup.x, cup.y, cup.z] = [foe.x, 0.02, foe.z + 0.6];
      audio.play("toll", { volume: 0.5 });
    }
    const atCup = cup !== void 0 && cup.y > -1 && (cup.x - hero.x) * (cup.x - hero.x) + (cup.z - hero.z) * (cup.z - hero.z) < 2.6;
    const calls = dread === 3 && atPuddle;
    const home = this.called && atPuddle;
    vars.set("hands", dread === 0 || dread === 5 || calls ? 3 : 2);
    if (input.pressed("use") && !this.left) {
      if (calls) {
        audio.play("drop");
        talk.play(DIALOGUE, "watch-in");
        world.find("Herald")?.animation?.play("idle");
        vars.set("dread", 4);
      } else if (atCup && cup) {
        cup.y = -9;
        vars.set("cup", true);
        audio.play("take");
        this.called = true;
        audio.music("day", { fade: 6, volume: 0.25 });
        talk.play(DIALOGUE, "name");
      } else if (home) {
        this.left = true;
        vars.set("busy", 1);
        audio.play("spring");
        world.loadScene("kitchen");
      }
    }
    const glow = world.find("Light of the puddle")?.light;
    if (glow) glow.intensity = math.lerp(glow.intensity, dread === 3 || this.called ? 2.2 : 0.3, math.clamp(dt * 2, 0, 1));
    let [x, z, wide] = [hero.x, hero.z, 0];
    if (dread < 5) {
      const [dx, dz] = [foe.x - hero.x, foe.z - hero.z];
      x += math.clamp(dx, -6, 6) * 0.35;
      if (dz > 0) z += math.clamp(dz, 0, 6);
      wide = 1.4 + math.clamp(dx < 0 ? -dx : dx, 0, 6) * 0.25;
    }
    this.wide = math.lerp(this.wide, wide, math.clamp(dt * 1.6, 0, 1));
    const k = this.since < 0.1 ? 1 : math.clamp(dt * 4.5, 0, 1);
    [me.x, me.z] = [math.lerp(me.x, x, k), math.lerp(me.z, z, k)];
    [camera.offsetX, camera.offsetY, camera.offsetZ] = [0.4, 1.25 + this.wide * 0.14, 3.8 + this.wide];
    const say = talk.playing ? " " : calls ? texts.get("watch_puddle") : atCup ? texts.get("take_cup") : home ? texts.get("to_her") : (dread === 1 || dread === 2) && this.since < 45 ? texts.get("ref_fight") : dread === 3 ? texts.get("to_puddle") : this.called ? texts.get("hear_her") : " ";
    if (line.text !== say) line.text = say;
    this.fall(dt);
  }
  /** Six blows are too many. It goes dark, and he stands at the edge of the square again. */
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
  HeraldEye as default
};
