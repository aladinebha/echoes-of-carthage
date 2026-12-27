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
  await step(620); console.log(await at('Youssef')); await step(420, { move: [0, 127] }); await shot('3-walk'); await step(60); await shot('4-water'); await step(170, { buttons: ['overhead'] }); await shot('5-overhead'); console.log(await at('Youssef')); await step(1580, { move: [0, 127], buttons: ['faster'] }); await step(100); await shot('6-square'); console.log(await at('Youssef')); await step(700, { move: [-127, 30] }); await step(60); await shot('7-church'); console.log(await at('Youssef'), await at('Rania in the water'));
} catch (e: any) { console.log(e.message, JSON.stringify(e.data ?? '').slice(0, 900)); } finally { await host.close(); } process.exit(0);
