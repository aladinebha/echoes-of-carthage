/** node shoot.ts <folder> <out> <seconds,…>: pictures of the film that opens */
import './big.ts'; import { mkdirSync, writeFileSync } from 'node:fs';
import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const [folder, out, times] = process.argv.slice(2) as [string, string, string]; mkdirSync(out, { recursive: true });
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } }); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 }; const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
try { await call('project.open', {}); await call('runtime.run'); let at = 0; for (const t of times.split(',').map(Number)) { await call('runtime.step', { ticks: Math.round((t - at) * 60) }); at = t; const s = await call('runtime.screenshot'); writeFileSync(`${out}/${t}.png`, Buffer.from(String(s.png), 'base64')); } } catch (e: any) { console.log(e.message, JSON.stringify(e.data ?? '').slice(0, 900)); } finally { await host.close(); } process.exit(0);
