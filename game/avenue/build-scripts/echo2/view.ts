/** node view.ts <folder> <out.jpg-prefix> <scene> x,y,z,tx,ty,tz,fov ...: pictures of a scene from anywhere, all at once */
import { writeFileSync } from 'node:fs';
import { makeSession } from '/root/retro32/commands/src/index.ts';
import { createRequire } from 'node:module';
const need = createRequire('/root/retro32/tools/src/golden.ts'); const pp = need('puppeteer-core').default ?? need('puppeteer-core'); const old = pp.launch.bind(pp); pp.launch = (o: any) => old({ ...o, defaultViewport: { width: 1280, height: 720 } });
import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const [folder, out, scene, ...eyes] = process.argv.slice(2) as string[];
const host = createHost({ folder: folder!, rate: { perSecond: 1e5, burst: 1e5 } });
const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
try {
  await call('project.open', {}); await call('cinematic.create', { id: 'viewing', scene, seconds: 60, tracks: [{ id: 'c', type: 'camera', view: '3d', shots: eyes.map((e, i) => { const [x, y, z, a, b, c, f] = e.split(',').map(Number); return { time: i, keys: [{ time: 0, eye: [x, y, z], target: [a, b, c], fovY: f ?? 50 }] }; }) }] });
  for (const id of ['evening']) if (scene === 'avenue') await call('cinematic.delete', { id }).catch(async () => { await call('cinematic.update', { id, opens: false }); });
  await call('cinematic.update', { id: 'viewing', opens: true }).catch((e: any) => console.log(e.message));
  await call('project.update', { entryScene: scene }); await call('runtime.run'); let t = 0;
  for (let i = 0; i < eyes.length; i++) { const to = Math.round((i + 0.5) * 60); await call('runtime.step', { ticks: to - t }); t = to; const s = await call('runtime.screenshot'); writeFileSync(`${out}-${i}.png`, Buffer.from(String(s.png), 'base64')); }
} catch (e: any) { console.log(e.message, JSON.stringify(e.data ?? '').slice(0, 800)); } finally { await host.close(); } process.exit(0);
