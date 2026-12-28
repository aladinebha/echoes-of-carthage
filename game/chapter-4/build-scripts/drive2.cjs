// A page that stays open: lines come in by a file, one step per line.
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path');
const [root, out, cmds] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png' };
let sent = 0;
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } sent += d.length; r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(8391, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } });
  const say = (...a) => fs.appendFileSync(out + '/log.txt', a.join(' ') + '\n'), wait = ms => new Promise(r => setTimeout(r, ms));
  p.on('response', r => r.status() >= 400 && say('BAD', r.url())); p.on('pageerror', e => say('BAD', e)); p.on('console', m => m.type() === 'error' && say('BAD', m.text()));
  await p.addInitScript(() => localStorage.setItem('retro32/echoesofcarthage2/wishes', '{"picture":"light"}'));
  let done = 0; say('ready');
  for (;;) { const l = fs.existsSync(cmds) ? fs.readFileSync(cmds, 'utf8').split('\n').filter(Boolean) : []; if (done >= l.length) { await wait(100); continue; }
    const [c, ...a] = l[done++].split(' ');
    try {
      if (c === 'go') { sent = 0; await p.goto('http://127.0.0.1:8391/' + (a[0] || '')); await p.waitForSelector('#start .first:enabled', { timeout: 120000 }); say('title bytes', sent, (await p.innerText('#start')).replace(/\n/g, '|')); }
      if (c === 'start') { await p.click('#start .first'); await p.waitForFunction(() => document.getElementById('title').hidden, { timeout: 120000 }); say('started bytes', sent); }
      if (c === 'hold') { const k = a[0].split('+'); for (const x of k) await p.keyboard.down(x); const end = Date.now() + Number(a[1]); while (Date.now() < end) { await wait(300); if (a[2]) await p.keyboard.press(a[2], { delay: 200 }); } for (const x of k) await p.keyboard.up(x); }
      if (c === 'tap') await p.keyboard.press(a[0], { delay: 250 });
      if (c === 'wait') await wait(Number(a[0]));
      if (c === 'shot') { await p.screenshot({ path: out + '/' + a[0] + '.png', timeout: 90000 }); say('shot', a[0], 'bytes', sent); }
      if (c === 'end') { say('end'); await b.close(); process.exit(0); }
    } catch (e) { say('ERR', c, String(e).slice(0, 200)); }
  }
});
