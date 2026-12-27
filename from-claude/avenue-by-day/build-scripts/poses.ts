import './big.ts'; import { mkdirSync, writeFileSync } from 'node:fs'; import { b64, W } from './stage.ts';
import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const [folder, out, ...list] = process.argv.slice(2) as string[]; mkdirSync(folder!, { recursive: true });
const host = createHost({ folder: folder!, rate: { perSecond: 1e5, burst: 1e5 } }); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 }; const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
try {
  await call('project.create', { id: 'poses', name: 'Poses', kind: '3d' });
  const s = (await call('scene.get', { id: 'main' })) as any, es = (s.scene ?? s).entities; await call('component.set', { scene: 'main', entity: es.find((e: any) => e.components.includes('Camera3D')).id, name: 'Camera3D', value: { fovY: 40 } });
  const done = new Map<string, number>();
  for (const [i, l] of list.entries()) { const [n, clip, file] = l.split(':') as [string, string, string]; const x = (i - (list.length - 1) / 2) * 1.05; const key = file ?? n; let id: number;
    if (done.has(key)) { id = Number((await call('entity.duplicate', { scene: 'main', id: done.get(key) })).id); await call('component.set', { scene: 'main', entity: id, name: 'Transform3D', value: { position: [x, 0, 0] } }); } else { id = Number((await call('model.import', { id: key.replace(/[^a-z0-9]/g, '-'), file: `${n}.glb`, data: b64(`${W}/${file ?? `${n}-moves`}.glb`), pictures: { 0: b64(`${W}/game/${n}.png`) }, scene: 'main', height: 1.7, position: [x, 0, 0], facing: 0 })).entity); done.set(key, id); }
    const a = ((await call('entity.get', { scene: 'main', id })) as any); const c = (a.entity ?? a.entities?.[0] ?? a).components.AnimationPlayer; await call('component.set', { scene: 'main', entity: id, name: 'AnimationPlayer', replace: true, value: { ...c, clip, clips: { [clip]: c.clips[clip] } } }); await call('component.set', { scene: 'main', entity: id, name: 'Transform3D', value: { rotation: [0, 0.95, 0, 0.31] } }); }
  await call('cinematic.create', { id: 'v', scene: 'main', seconds: 20, opens: true, tracks: [{ id: 'c', type: 'camera', view: '3d', shots: [{ time: 0, keys: [{ time: 0, eye: [0, 1.2, list.length * 1.15], target: [0, 0.85, 0], fovY: 40 }] }] }] });
  await call('runtime.run'); await call('runtime.step', { ticks: 90 }); writeFileSync(out!, Buffer.from(String((await call('runtime.screenshot')).png), 'base64'));
} catch (e: any) { console.log(e.message, JSON.stringify(e.data ?? '').slice(0, 900)); } finally { await host.close(); } process.exit(0);
