/** node play.ts <folder> <out> <part>: plays it as a player does. Parts: church, below */
import '../echo6/big.ts'; import { mkdirSync, writeFileSync } from 'node:fs'; import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const [folder, out, part] = process.argv.slice(2) as [string, string, string]; mkdirSync(out, { recursive: true });
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } }); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 }; const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
let n = 0; const step = async (ticks: number, more: any = {}) => { const r = await call('runtime.step', { ticks, ...more }); if (r.failure) throw new Error(JSON.stringify(r.failure).slice(0, 900)); };
const shot = async (name: string) => { const s = await call('runtime.screenshot'); writeFileSync(`${out}/${part}-${String(n++).padStart(2, '0')}-${name}.png`, Buffer.from(String(s.png), 'base64')); };
const state = async (name = 'Youssef') => { const r = await call('runtime.state', { name, fields: ['Transform3D'], vars: true }); const e = (r.entities ?? r.state?.entities)?.[0]; return { at: (e?.components.Transform3D.position ?? []).map((v: number) => +v.toFixed(2)) as number[], vars: r.vars ?? r.state?.vars, scene: r.scene ?? r.state?.scene }; };
/** walks to a place: first sideways, then along, or the other way round */
const go = async (x: number, z: number, first: 'x' | 'z' = 'x', fast = true) => { for (const a of first === 'x' ? ['x', 'z'] : ['z', 'x']) for (let i = 0; i < 60; i++) { const { at } = await state(), d = (a === 'x' ? x - at[0]! : z - at[2]!); if (Math.abs(d) < 0.12) break; const v = Math.round(Math.max(-127, Math.min(127, d * 160))); const m = Math.abs(v) < 40 ? Math.sign(v) * 40 : v; await step(Math.max(2, Math.min(40, Math.round(Math.abs(d) / 3.9 * 60 * 0.8))), { move: a === 'x' ? [m, 0] : [0, -m], buttons: fast ? ['faster'] : [] }); if (i === 59) console.log('did not arrive', a, x, z, at); } await step(6); console.log('at', JSON.stringify((await state()).at)); };
const use = async () => { await step(3, { buttons: ['use'] }); await step(3); };
try {
  await call('project.open', {}); await call('runtime.run'); await step(30);
  if (part === 'lean') {
    await go(0.4, 181, 'z'); await go(0.7, 178, 'z'); await step(40); await use();
    for (let i = 0; i < 26; i++) { await step(i < 12 ? 14 : 24, { move: [0, 127] }); await shot('l'); } console.log(JSON.stringify(await state()));
  }
  if (part === 'land') {
    await go(0.4, 181, 'z'); await go(0.7, 178, 'z'); await step(40); await use(); await step(70); await shot('l'); await step(700); await shot('l'); console.log(JSON.stringify(await state())); await step(90, { move: [0, 127] }); await shot('l'); console.log(JSON.stringify(await state()));
  }
  if (part === 'all') {
    await go(0.4, 181, 'z'); await step(40); await shot('puddle far'); await go(0.7, 178, 'z'); await step(60); await shot('puddle'); console.log(JSON.stringify(await state())); await use(); await step(110); await shot('gone'); await step(560); await shot('reflection'); console.log(JSON.stringify(await state()));
    await step(120, { buttons: ['use'] }); await shot('up'); await step(90); await go(0, 311, 'z'); console.log(JSON.stringify(await state()));
    await step(120, { move: [-127, 0] }); for (let i = 0; i < 30; i++) { const s = await state(); if (s.at[0]! < -26.4) break; const v = Number(s.vars.view), dx = -30 - s.at[0]!, dz = 305 - s.at[2]!, l = Math.hypot(dx, dz), c = Math.cos(v), q = Math.sin(v); const fx = c * dx - q * dz, fy = -q * dx - c * dz; await step(24, { move: [Math.round(fx / l * 120), Math.round(fy / l * 120)], buttons: ['faster'] }); } await step(60); await shot('steps'); console.log(JSON.stringify(await state())); await use(); await step(200); await shot('church'); console.log(JSON.stringify(await state()));
     await go(-6.9, -29.4); await use(); await step(20); await shot('heavy'); await go(-6.9, -3, 'z'); await go(0, -3, 'x'); await go(0.02, -4.45); await step(80); await shot('basin'); await use(); await step(60); await shot('goes'); await step(180); await shot('scrapes'); await step(160); console.log(await state());
    await go(0, -3, 'z'); await go(-7.2, -3); await go(-7.2, -30.6); await step(40); await shot('moved'); await use(); await step(120); await shot('open'); await go(-7.3, -32.6); await step(140, { move: [0, 127] }); await step(60); const s = await state(); console.log(JSON.stringify(s)); await shot('after');
    await step(200, { move: [0, 127] }); await shot('stairs'); console.log(JSON.stringify(await state()));
  }
} catch (e: any) { console.log(e.message, JSON.stringify(e.data ?? '').slice(0, 900)); } finally { await host.close(); } process.exit(0);
