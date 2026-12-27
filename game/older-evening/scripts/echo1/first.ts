import { writeFileSync } from 'node:fs'; import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const host = createHost({ folder: process.argv[2] as string, rate: { perSecond: 1e5, burst: 1e5 } }); const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
await call('project.open', {}); await call('runtime.run'); for (const [i, t] of [100, 100, 120].entries()) { await call('runtime.step', { ticks: t }); writeFileSync(`/tmp/first-${i}.png`, Buffer.from(String((await call('runtime.screenshot')).png), 'base64')); }
await host.close(); process.exit(0);
