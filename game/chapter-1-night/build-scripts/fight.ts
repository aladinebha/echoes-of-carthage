/** node fight.ts <folder> <file of steps> <out>: plays a scene step by step and takes pictures.
 *  n [button…] [move x y] [look x y]   so many steps with these held · shot name · film name count every [button…] [move x y] · say · until name value [most] · state entity component… */
import '../echo6/big.ts'; import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'; import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const [folder, file, out] = process.argv.slice(2) as [string, string, string]; mkdirSync(out, { recursive: true });
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } }); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 }; const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
let tick = 0;
const step = async (ticks: number, more: any = {}) => { while (ticks > 0) { const n = Math.min(ticks, 90); const r = await call('runtime.step', { ticks: n, ...more }); ticks -= n; tick += n; if (r.failure) throw new Error(JSON.stringify(r.failure).slice(0, 2500)); } };
const vars = async () => { const r = await call('runtime.state', { name: 'Stage', fields: ['Transform3D'], vars: true }); return r.vars ?? r.state?.vars; };
const shot = async (name: string) => { const s = await call('runtime.screenshot', {}); writeFileSync(`${out}/${name}.png`, Buffer.from(String(s.png), 'base64')); };
const parse = (a: string[]) => { const more: any = {}, b: string[] = []; for (let i = 0; i < a.length; i++) { if (a[i] === 'move' || a[i] === 'look') { more[a[i]!] = [Number(a[i + 1]), Number(a[i + 2])].map((q) => Math.max(-127, Math.min(127, Math.round(q * 127)))); i += 2; } else if (a[i] === 'device') more.device = a[++i]; else b.push(({ light: 'strike', heavy: 'heavyBlow', echo: 'echoStep', lock: 'lockOn', use: 'interact', next: 'nextEnemy' } as Record<string, string>)[a[i]!] ?? a[i]!); } if (b.length) more.buttons = b; return more; };
const text = existsSync(file) ? readFileSync(file, 'utf8') : file.replaceAll(';', '\n'); const t0 = Date.now();
try {
  await call('project.open', {}); await call('runtime.run'); await step(2);
  for (const l of text.split('\n')) { const [c, ...a] = l.trim().split(/\s+/); if (!c || c.startsWith('#')) continue;
    if (/^\d+$/.test(c)) await step(Number(c), parse(a));
    else if (c === 'shot') await shot(a[0]!);
    else if (c === 'film') { const more = parse(a.slice(3)); for (let i = 0; i < Number(a[1]); i++) { await step(Number(a[2]), more); await shot(`${a[0]}-${String(i).padStart(2, '0')}`); } }
    else if (c === 'say') { const v = await vars(); console.log(tick, a.length ? JSON.stringify(Object.fromEntries(a.map((k) => [k, v[k]]))) : v.state); }
    else if (c === 'until') { let i = 0; for (; i < Number(a[2] ?? 200); i++) { if (String((await vars())[a[0]!]) === a[1]) break; await step(Number(a[3] ?? 6)); } console.log(tick, 'until', a[0], a[1], i); }
    else if (c === 'state') { const r = await call('runtime.state', { name: a.join(' ').split(' : ')[0], fields: (a.join(' ').split(' : ')[1] ?? 'Transform3D').split(' ') }); console.log(tick, JSON.stringify((r.entities ?? r.state?.entities)?.[0]?.components)?.slice(0, 900)); } }
  const L = await call('runtime.logs', { limit: 30 }); for (const x of L.entries ?? L.logs ?? []) console.log('log', JSON.stringify(x).slice(0, 600));
} catch (e: any) { console.log('ERROR', e.message, JSON.stringify(e.data ?? '').slice(0, 2500)); } finally { console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s, ${tick} steps`); await host.close(); } process.exit(0);
