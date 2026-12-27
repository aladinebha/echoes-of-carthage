/** node look.ts <new folder> <evening|wreck|other> <out prefix> x,y,z,tx,ty,tz,fov ...: only the street, for pictures */
import { mkdirSync, writeFileSync } from 'node:fs'; 
import './big.ts';
import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
import { cityAssets, city, EVENING, OTHER } from './city.ts'; import { into } from './stage.ts'; import { broken, brokenAssets } from './broken.ts'; import { light } from './light.ts';
const [folder, mood, out, ...eyes] = process.argv.slice(2) as string[]; mkdirSync(folder!, { recursive: true });
const host = createHost({ folder: folder!, rate: { perSecond: 1e5, burst: 1e5 } }), session = makeSession('me', ['read', 'edit', 'run']);
(host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 };
const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, session) as Promise<any>; const t0 = Date.now(), said = (s: string) => console.log(((Date.now() - t0) / 1000).toFixed(1), s);
try {
  await call('project.create', { id: 'look', name: 'Echoes of Carthage: the new avenue', kind: '3d' }); await call('project.update', { settings: { render3d: { internalWidth: 1280, internalHeight: 720 } } });
  await call('asset.add', { id: 'box', kind: 'mesh', source: 'builtin:cube' }); await cityAssets(call); await brokenAssets(call); said('assets');
  into.scene = 'main'; if (mood === 'torn') { await city(call, { evening: false, mood: OTHER, wreck: true, inner: 'gone' }); await broken(call, { state: 'hang' }); } else await city(call, { evening: mood !== 'other', mood: mood !== 'other' ? EVENING : OTHER, wreck: mood !== 'evening' }); said('city');
  const s = (await call('scene.get', { id: 'main' })) as any, es = (s.scene ?? s).entities, id = (n: string) => es.find((e: any) => e.name === n || e.components.includes(n))?.id;
  await call('component.set', { scene: 'main', entity: id('Camera3D'), name: 'Camera3D', value: { near: 0.2, far: 2200 } }); await light(call, 'main', id('Light') ?? es.find((e: any) => e.name === 'Sun')?.id, mood !== 'other' && mood !== 'torn');
  await call('cinematic.create', { id: 'viewing', scene: 'main', seconds: 60, opens: true, tracks: [{ id: 'c', type: 'camera', view: '3d', shots: eyes.map((e, i) => { const [x, y, z, a, b, c, f] = e.split(',').map(Number) as number[]; const d = Math.hypot(a! - x!, c! - z!), go = Math.min(6, d * 0.06), dx = ((a! - x!) / d) * go, dz = ((c! - z!) / d) * go; return { time: i * 8.5, keys: [{ time: 0, eye: [x, y, z], target: [a, b, c], fovY: f ?? 50 }, { time: 8.4, eye: [x! + dx, y!, z! + dz], target: [a, b, c], fovY: f ?? 50 }] }; }) }] });
  await call('project.save', {}); said('saved');
} catch (e: any) { console.log(e.message, JSON.stringify(e.data ?? '').slice(0, 900)); } finally { await host.close(); } process.exit(0);
