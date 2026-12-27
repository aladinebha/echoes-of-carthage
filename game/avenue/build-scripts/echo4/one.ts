import { makeSession } from '/root/retro32/commands/src/index.ts';
import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const host = createHost({ folder: process.argv[2] as string, rate: { perSecond: 1e5, burst: 1e5 } });
const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
await call('project.open', {}); await call('runtime.run'); await call('runtime.step', { ticks: 1080 });
for (const n of ['Phone', 'Rania', 'Youssef']) console.log(n, JSON.stringify(await call('runtime.state', { name: n, fields: ['Transform3D', 'MeshRenderer'] })).slice(0, 600));
await host.close(); process.exit(0);
