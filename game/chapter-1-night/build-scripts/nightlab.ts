/** node nightlab.ts <new folder> <list.json>: a project that only holds what is brought in for the new chapter: figures with their moves, rooms, pictures, sounds. `build.py` takes it from there. */
import '../echo6/big.ts'; import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import type { JsonObject } from '/root/retro32/commands/src/index.ts'; import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const [folder, list] = process.argv.slice(2) as [string, string], L = JSON.parse(readFileSync(list, 'utf8')); mkdirSync(folder, { recursive: true });
const W = '/home/user/meshy-work', G = `${W}/g8`, b64 = (f: string) => readFileSync(f).toString('base64');
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } }), session = makeSession('me', ['read', 'edit', 'run']); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 };
const call = (m: string, p: JsonObject = {}): Promise<any> => host.dispatcher.execute(m, p, session);
try {
  await call('project.create', { id: 'lab', name: 'Lab', kind: 'hybrid' });
  await call('project.update', { settings: { render2d: { virtualWidth: 960, virtualHeight: 540, displayAspect: 'square', scaling: 'fit' }, render3d: { internalWidth: 1280, internalHeight: 720 } } } as JsonObject);
  for (const [id, more] of Object.entries(L.faces ?? {})) await call('asset.add', { id, kind: 'atlas', ...(more as any) });
  for (const [id, f] of Object.entries(L.pictures ?? {})) await call('sprite.import', { id, data: b64(`${G}/${f}.png`), kind: 'texture' });
  for (const [id, f, grid] of L.atlases ?? []) await call('sprite.import', { id, data: b64(`${G}/${f}.png`), kind: 'atlas', ...(grid ?? {}) });
  for (const n of L.rooms ?? []) for (const m of JSON.parse(readFileSync(`${G}/${n}.json`, 'utf8')).made) await call('model.import', { id: `${n}-${m}`, file: `${n}-${m}.glb`, data: b64(`${G}/${n}-${m}.glb`) });
  let i = 0; for (const [id, file, height, picture] of L.figures ?? []) { const r = await call('model.import', { id, name: id, file: `${id}.glb`, data: b64(`${W}/${file}`), ...(picture ? { pictures: { 0: b64(`${W}/${picture}`) } } : {}), scene: 'main', height, position: [i++ * 2, 0, 0] }); console.log(id, JSON.stringify(r).slice(0, 700)); }
  for (const [id, preset, more] of L.sounds ?? []) await call('sound.make', { id, preset, ...(more ?? {}) });
  for (const [id, more] of Object.entries(L.files ?? {})) { const f = `${W}/snd/${id}`, p = existsSync(`${f}.mp3`) ? `${f}.mp3` : `${f}.wav`; await call('sound.import', { id, data: b64(p), ...(more as any) }); }
  await call('project.save', {}); console.log(JSON.stringify(await call('project.validate', {})).slice(0, 300));
} catch (e: any) { console.log(e?.message ?? e, JSON.stringify(e?.data ?? e?.details ?? '').slice(0, 1500)); } finally { await host.close(); } process.exit(0);
