/** node play.ts <folder> <out>: walks down the avenue as a player does, and takes pictures */
import './big.ts'; import { mkdirSync, writeFileSync } from 'node:fs';
import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const [folder, out] = process.argv.slice(2) as [string, string]; mkdirSync(out, { recursive: true });
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } }); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 }; const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
const step = async (ticks: number, more: any = {}) => { const r = await call('runtime.step', { ticks, ...more }); if (r.failure) throw new Error(JSON.stringify(r.failure).slice(0, 600)); };
const shot = async (n: string) => { const s = await call('runtime.screenshot'); writeFileSync(`${out}/${n}.png`, Buffer.from(String(s.png), 'base64')); };
const at = async (name: string) => { const r = await call('runtime.state', { name, fields: ['Transform3D'], vars: true }); const e = (r.entities ?? r.state?.entities)[0]; return JSON.stringify(e.components.Transform3D.position.map((v: number) => +v.toFixed(2))); };
try {
  await call('project.open', {}); await call('runtime.run');
  await step(150); await shot('1-start'); console.log('youssef', await at('Youssef'), 'rania', await at('Rania'));
  await step(240, { move: [0, 127] }); await shot('2-walk'); console.log('youssef', await at('Youssef'), 'rania', await at('Rania'), 'metro', await at('Metro'));
  await step(600, { move: [0, 127], buttons: ['faster'] }); await shot('3-run'); console.log('youssef', await at('Youssef'), 'rania', await at('Rania'));
  await step(120); await shot('4-stand'); await step(300, { move: [127, 0] }); await shot('5-edge'); console.log('edge', await at('Youssef'));
  await step(2, { buttons: ['people'] }); await step(30); await shot('6-more'); await step(1500, { move: [-20, 127], buttons: ['faster'] }); await shot('7-metro'); console.log('youssef', await at('Youssef'), 'rania', await at('Rania'), 'metro', await at('Metro'));
  await step(1500, { move: [0, 127], buttons: ['faster'] }); await shot('8-end'); console.log('end', await at('Youssef'));
} catch (e: any) { console.log(e.message, JSON.stringify(e.data ?? '').slice(0, 900)); } finally { await host.close(); } process.exit(0);
