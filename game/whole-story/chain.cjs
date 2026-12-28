// node chain.cjs <site> <out> <first part> <last part>: plays the published games in Chrome one after the other, with the recorded inputs of the program, and compares the state
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const [root, out, from, to] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const dirs = ['play', 'chapter-2', 'chapter-3', 'chapter-4', 'chapter-5', 'chapter-6', 'the-end'], repo = ['chapter-1', ...dirs.slice(1)];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png' };
const recs = {};
dirs.forEach((d, i) => { const r = JSON.parse(fs.readFileSync(`/tmp/rec/${i + 1}.json`)).replay, p = JSON.parse(fs.readFileSync(`/root/echoes-of-carthage/game/${repo[i]}/project/project.json`));
  const names = Object.entries(p.settings.input.actions).filter(([, a]) => !a.axis).map(([n]) => n);
  const runs = r.inputs.map(s => [s.steps, (s.buttons ?? []).reduce((b, n) => { const at = names.indexOf(n); if (at < 0) throw n; return b | (1 << at); }, 0), ...(s.move ?? [0, 0]), ...(s.look ?? [0, 0])]);
  if (i !== 6) for (let k = 0; k < 8; k++) runs.push([200, 0, 0, 0, 0, 0], [3, 1 << names.indexOf('use'), 0, 0, 0, 0]);
  recs[d] = { runs, hashes: Object.fromEntries(r.hashes.map(h => [h.step, h.hash])) }; });
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
const inPage = (recs) => {
  const Real = Worker, BIG = 2e9; window.told = [];
  window.Worker = class extends Real {
    constructor(...a) { super(...a); this.part = location.pathname.split('/').at(-2); this.rec = recs[this.part]; this.at = [0, 0]; this.step = 0; this.n = 0; this.ok = 0; this.bad = []; window.now = this;
      this.addEventListener('message', (e) => { const m = e.data; if (m.seq >= BIG) { e.stopImmediatePropagation(); const s = m.seq - BIG, want = this.rec.hashes[s]; if (m.type === 'answer' && m.value === want) this.ok++; else this.bad.push(`${s}: ${m.type} ${m.value ?? JSON.stringify(m.diagnostic)} not ${want}`); return; }
        if (m.type === 'frame' && m.scene) told.push(`${this.part} scene ${m.scene} at step ${m.tick}`);
        if (m.type === 'error') told.push('BAD ' + JSON.stringify(m.diagnostic).slice(0, 300));
        if (m.type === 'frame' && m.finished) told.push(`${this.part} FINISHED at step ${this.step}, states equal ${this.ok}, different ${this.bad.length} ${this.bad.slice(0, 2)}`); }); }
    postMessage(m, t) {
      if (m.type !== 'frame' || m.inputs.length === 0) return super.postMessage(m, t);
      const list = []; const { runs, hashes } = this.rec;
      while (list.length < 16 * 8 && this.at[0] < runs.length) { const r = runs[this.at[0]]; list.push(r[1], r[2], r[3], r[4], r[5], 0, 0, m.inputs[7]); this.step++; if (++this.at[1] >= r[0]) this.at = [this.at[0] + 1, 0]; if (hashes[this.step]) break; }
      const over = this.at[0] >= runs.length; this.over = over;
      super.postMessage({ ...m, inputs: list.length ? list : m.inputs, alpha: over || this.n++ % 90 === 0 ? 0 : undefined });
      if (hashes[this.step] && !this.over) super.postMessage({ type: 'query', seq: BIG + this.step, what: 'hash' });
    }
  };
};
srv.listen(+(process.env.PORT || 8392), async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } });
  const t0 = Date.now(), say = (...a) => { const l = `${((Date.now() - t0) / 1000).toFixed(0)} s: ` + a.join(' '); console.log(l); };
  p.on('response', r => r.status() >= 400 && say('BAD', r.status(), r.url())); p.on('pageerror', e => say('BAD', e)); p.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && say('BAD', m.text().slice(0, 300)));
  await p.addInitScript(() => { if (!localStorage.getItem('retro32/echoesofcarthage/wishes')) localStorage.setItem('retro32/echoesofcarthage/wishes', '{"picture":"light"}'); });
  await p.addInitScript(inPage, recs);
  await p.goto(`http://127.0.0.1:${srv.address().port}/${from}/`); await p.waitForSelector('#start .first:enabled', { timeout: 120000 }); await p.click('#start .first');
  let was = from, seen = 0, shot = 0, left = 0;
  for (;;) {
    await p.waitForTimeout(500);
    const s = await p.evaluate(() => ({ part: location.pathname.split('/').at(-2), told: window.told.splice(0), title: !document.getElementById('title').hidden, words: document.getElementById('start').innerText.replace(/\n/g, '|'), over: document.getElementById('over').hidden ? '' : document.getElementById('over').innerText, step: window.now?.step, done: window.now?.over, ok: window.now?.ok, bad: window.now?.bad.length, bad1: window.now?.bad[0], docTitle: document.title, wishes: window.localStorage.getItem('retro32/echoesofcarthage' + location.pathname.split('/').at(-2).slice(-1) + '/wishes') }));
    for (const l of s.told) say(l); if (s.over) { say('BAD over', s.over); break; }
    if (s.part !== was) { say(`WENT OVER from ${was} to ${s.part}: "${s.docTitle}", title page ${s.title ? 'shown: ' + s.words : 'gone'}, wishes ${s.wishes}`); was = s.part; await p.screenshot({ path: `${out}/${s.part}-comes.png` }); left = 0; }
    if (!s.title && ++left === 6) { await p.screenshot({ path: `${out}/${s.part}-first.png` }); say(`${s.part} plays by itself, sound`, await p.evaluate(() => navigator.userActivation.hasBeenActive)); }
    if (++shot % 40 === 0) { say(`${s.part} step ${s.step} equal ${s.ok} different ${s.bad} ${s.bad1 ?? ''}`); }
    if (s.part === to && s.done) { say(`${s.part} played to its last input, equal ${s.ok} different ${s.bad} ${s.bad1 ?? ''}`); await p.waitForTimeout(3000); await p.screenshot({ path: `${out}/${s.part}-last.png` }); break; }
    if (Date.now() - t0 > (+process.env.T || 540) * 1000) { say('TIME'); break; }
  }
  await p.goto(`http://127.0.0.1:${srv.address().port}/${from}/`); await p.waitForSelector('#start .first:enabled', { timeout: 120000 }); await p.screenshot({ path: `${out}/again.png` }); say('title of', from, 'later:', (await p.innerText('#start')).replace(/\n/g, '|')); await p.click('#start .first'); await p.waitForTimeout(12000); say('that leads to', p.url().split('/').at(-2), await p.evaluate(() => told.join('; ') + ' title hidden ' + document.getElementById('title').hidden));
  say('kept', await p.evaluate(() => Object.entries(localStorage).map(([k, v]) => k + '=' + v.length).join(' '))); await b.close(); process.exit(0);
});
