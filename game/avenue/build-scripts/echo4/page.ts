import { mkdirSync } from 'node:fs'; import { createRequire } from 'node:module';
import { CHROME_ARGS, chromePath } from '/root/retro32/tools/src/chrome.ts';
const need = createRequire('/root/retro32/tools/src/golden.ts'); const puppeteer = need('puppeteer-core').default ?? need('puppeteer-core');
const out = process.argv[3] as string; mkdirSync(out, { recursive: true });
const b = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: CHROME_ARGS, protocolTimeout: 400000 });
const p = await b.newPage(); await p.setViewport({ width: 960, height: 540 });
p.on('console', (m: any) => { if (!/ReadPixels|GPU stall/.test(m.text())) console.log(m.type(), m.text().slice(0, 300)); }); p.on('pageerror', (e: any) => console.log(String(e)));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
try {
  await p.goto(`file://${process.argv[2]}`); await sleep(6000); await p.screenshot({ path: `${out}/0-title.png` });
  await p.keyboard.press('Enter'); await sleep(20000); await p.screenshot({ path: `${out}/1-film.png` });
  for (let i = 0; i < 2; i++) { await p.keyboard.down('Space'); await sleep(900); await p.keyboard.up('Space'); await sleep(900); }
  await sleep(6000); await p.screenshot({ path: `${out}/2-street.png` });
  await p.keyboard.down('ArrowUp'); await sleep(25000); await p.keyboard.up('ArrowUp'); await sleep(2000); await p.screenshot({ path: `${out}/3-walk.png` });
} finally { await b.close(); } process.exit(0);
