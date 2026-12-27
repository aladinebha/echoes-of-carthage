/** node look.ts <new folder> x,y,z,tx,ty,tz,fov ...: only the street by day, for pictures */
import { mkdirSync } from 'node:fs';
import './big.ts';
import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
import { cityAssets, city, DAY } from './city.ts'; import { into } from './stage.ts'; import { light } from './light.ts';
const [folder, ...eyes] = process.argv.slice(2) as string[]; mkdirSync(folder!, { recursive: true });
const host = createHost({ folder: folder!, rate: { perSecond: 1e5, burst: 1e5 } }), session = makeSession('me', ['read', 'edit', 'run']); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 };
const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, session) as Promise<any>;
try {
  await call('project.create', { id: 'look', name: 'Look', kind: '3d' }); await call('project.update', { settings: { render3d: { internalWidth: 1280, internalHeight: 720 } } });
  await call('asset.add', { id: 'box', kind: 'mesh', source: 'builtin:cube' }); await cityAssets(call, true); into.scene = 'main'; await city(call, { evening: true, day: true, mood: DAY });
  const s = (await call('scene.get', { id: 'main' })) as any, es = (s.scene ?? s).entities, id = (n: string) => es.find((e: any) => e.name === n || e.components.includes(n))?.id;
  await call('component.set', { scene: 'main', entity: id('Camera3D'), name: 'Camera3D', value: { near: 0.2, far: 2200 } }); await light(call, 'main', id('Light') ?? es.find((e: any) => e.name === 'Sun')?.id, true, true);
  await call('cinematic.create', { id: 'viewing', scene: 'main', seconds: 60, opens: true, tracks: [{ id: 'c', type: 'camera', view: '3d', shots: eyes.map((e, i) => { const [x, y, z, a, b, c, f] = e.split(',').map(Number) as number[]; return { time: i * 2, keys: [{ time: 0, eye: [x, y, z], target: [a, b, c], fovY: f ?? 50 }] }; }) }] });
  await call('project.save', {}); console.log('saved');
} catch (e: any) { console.log(e.message, JSON.stringify(e.data ?? '').slice(0, 900)); } finally { await host.close(); } process.exit(0);
