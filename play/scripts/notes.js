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

// project:scripts/notes.ts
var Notes = class extends Behavior {
  since = 0;
  last = -1;
  onUpdate(dt) {
    this.since += dt;
    const talk = world.find("Talk")?.dialogue;
    if (!talk || talk.playing || Number(vars.get("busy")) > 0) return;
    const open = this.props.pages.split(" ").map((p) => p.includes("=") ? p.split("=") : [p, p]).filter(([, when = ""]) => vars.get(when) === true).map(([page2 = ""]) => page2);
    if (open.length === 0) return;
    const read = String(vars.get("pages_read"));
    const news = open.filter((p) => !read.includes(`${p} `));
    if (news.length > 0 && this.since > 9 && this.since < 13 && !(Number(vars.get("prompted")) > 0)) {
      vars.set("prompt", texts.get("notes_new"));
      vars.set("prompted", 3);
    }
    if (!input.pressed("notebook")) return;
    this.last = news.length > 0 ? open.indexOf(news[news.length - 1] ?? "") : (this.last + open.length - 1 + (this.last < 0 ? 1 : 0)) % open.length;
    const page = open[this.last];
    if (!page) return;
    if (!read.includes(`${page} `)) vars.set("pages_read", `${read}${page} `);
    audio.play("step", { pitch: 1.8, volume: 0.5 });
    talk.play(this.props.book, page);
  }
};
export {
  Notes as default
};
