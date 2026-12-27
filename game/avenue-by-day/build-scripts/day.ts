/** node day.ts <new folder>: the avenue on a Saturday afternoon, with people, as a place to walk through */
import { mkdirSync, readFileSync } from 'node:fs';
import type { JsonObject } from '/root/retro32/commands/src/index.ts'; import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
import { b64, into, skinned, W, type Call } from './stage.ts'; import { city, cityAssets, DAY, Z } from './city.ts'; import { light } from './light.ts';
const folder = process.argv[2] as string; mkdirSync(folder, { recursive: true });
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } }), session = makeSession('me', ['read', 'edit', 'run']); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 };
const call: Call = (m, p: JsonObject = {}) => host.dispatcher.execute(m, p, session);
const S = 'main', Y = Math.PI, yaw = (r: number): number[] => [0, Number(Math.sin(r / 2).toFixed(5)), 0, Number(Math.cos(r / 2).toFixed(5))];
const add = async (name: string, components: JsonObject, parent?: number): Promise<number> => Number((await call('entity.create', { scene: S, name, components: skinned(components), ...(parent ? { parent } : {}) })).id);
const set = (entity: number, name: string, value: JsonObject, replace = false) => call('component.set', { scene: S, entity, name, value, ...(replace ? { replace } : {}) });
const all = async (): Promise<any[]> => { const r = (await call('scene.get', { id: S })) as any; return (r.scene ?? r).entities; };
const full = async (id: number): Promise<any> => { const r = (await call('entity.get', { scene: S, id })) as any; return r.entity ?? r.entities?.[0] ?? r; };
try {
  await call('project.create', { id: 'echoes-day', name: 'Echoes of Carthage: the avenue by day', kind: 'hybrid' });
  await call('project.update', { settings: { render2d: { virtualWidth: 960, virtualHeight: 540, displayAspect: 'square', scaling: 'fit' }, render3d: { internalWidth: 1280, internalHeight: 720 }, input: { actions: { move: { axis: { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'] }, gamepad: ['LeftStick', 'DPad'] }, faster: { keys: ['ShiftLeft', 'KeyK'], gamepad: ['B'] }, people: { keys: ['KeyC'], gamepad: ['Y'] }, look: null, jump: null, action: null, interact: null, attack: null } } } } as JsonObject);
  await call('asset.add', { id: 'box', kind: 'mesh', source: 'builtin:cube' }); await call('asset.add', { id: 'motes', kind: 'atlas', source: 'builtin:particles' }); await call('asset.add', { id: 'letters', kind: 'atlas', source: 'builtin:letters' });
  await cityAssets(call, true); into.scene = S; await city(call, { evening: true, day: true, mood: DAY });
  const start = await all(), cam = start.find((e) => e.components.includes('Camera3D')).id as number, sun = start.find((e) => e.components.includes('Light')).id as number;
  await light(call, S, sun, true, true);
  for (const [id, preset, more] of [['step', 'step', { pitch: 0.8 }], ['air', 'wind', {}], ['day', 'calm', {}]] as const) await call('sound.make', { id, preset, ...more } as JsonObject);
  // the two
  const hero = Number((await call('model.import', { id: 'youssef', name: 'Youssef', file: 'youssef.glb', data: b64(`${W}/stand/youssef-moves.glb`), pictures: { 0: b64(`${W}/game/youssef.png`) }, scene: S, player: true, camera: false, height: 1.76, position: [-0.5, 0, 246] })).entity);
  { const a = (await full(hero)).components.AnimationPlayer; await set(hero, 'AnimationPlayer', { ...a, clip: 'calm', clips: { calm: a.clips.calm, walk: a.clips.walk, run: a.clips.run } }, true); }
  const figure = async (id: string, name: string, height: number, x: number, z: number): Promise<number> => Number((await call('model.import', { id, name, file: `${id}.glb`, data: b64(`${W}/stand/${id}-moves.glb`), pictures: { 0: b64(`${W}/game/${id}.png`) }, scene: S, height, position: [x, 0, z], facing: 0 })).entity);
  const rania = await figure('rania', 'Rania', 1.68, 0.6, 245.6);
  // everybody else: seven figures, each some times
  const KIND = [['mother', 1.64], ['young', 1.8], ['student', 1.66], ['clerk', 1.74], ['friend', 1.69], ['oldman', 1.71], ['vendor', 1.72]] as const, first: Record<string, number> = {};
  for (const [id, h] of KIND) first[id] = await figure(id, `First ${id}`, h, 0, -300);
  const TINT = ['#ffffff', '#ecdccc', '#dce4f4', '#f4e4e0', '#e0ecdc'];
  let n = 0;
  const person = async (id: string, name: string, x: number, y: number, z: number, turn: number, script: string, props: JsonObject, clip: string): Promise<void> => {
    n++; let e = first[id] as number;
    e = Number(((await call('entity.duplicate', { scene: S, id: e })) as any).id);
    await call('entity.update', { scene: S, id: e, name }); await set(e, 'Transform3D', { position: [x, y, z], rotation: yaw(turn) });
    const child = (await all()).find((q) => q.parent === e && q.components.includes('MeshRenderer')); if (child) await set(child.id, 'MeshRenderer', { ...(await full(child.id)).components.MeshRenderer, tint: TINT[n % 5] as string });
    const a = (await full(e)).components.AnimationPlayer; await set(e, 'AnimationPlayer', { ...a, clip, clips: { [clip]: a.clips[clip] } }, true); await set(e, 'Script', { script, props });
  };
  for (const [f] of [['stroll'], ['stay'], ['metro'], ['walker'], ['sister'], ['eye']] as const) await call('script.write', { path: `scripts/${f}.ts`, asset: f, source: readFileSync(new URL(`game/${f}.ts`, import.meta.url), 'utf8') });
  for (const [id, start] of [['crowd', 24], ['traffic', 6]] as const) await call('variable.set', { id, type: 'number', start });
  // Every fourth sits and every fourth stands, so a small crowd has some of each.
  const W1 = [['young', -1.9, -1.35], ['mother', 2.5, 1.15], ['clerk', -2.9, 1.4], ['friend', 1.7, -1.25], ['student', 3.1, -1.4], ['oldman', -3.2, -0.95], ['vendor', 2.1, 1.3], ['young', 20.6, 1.45], ['friend', -20.8, 1.3], ['mother', -2.4, -1.1], ['clerk', 21.6, -1.35], ['student', -2.1, 1.5], ['oldman', 2.9, 0.9], ['friend', -3.4, 1.35], ['young', 1.5, 1.6], ['mother', -21.4, -1.2], ['vendor', -2.6, -1.4], ['clerk', 3.3, -1.2]] as const;
  for (const [i, [id, x, pace]] of W1.entries()) await person(id, `Walker ${i + 1}`, x, 0, 246 - ((i * 37) % 78), pace > 0 ? 0 : Y, 'stroll', { rank: Math.floor(i / 2) * 5 + (i % 2), pace, lane: x }, 'walk');
  const seats = (await all()).filter((e) => /^Seat \d+$/.test(e.name)), SIT = ['oldman', 'friend', 'clerk', 'mother', 'young', 'student', 'vendor'] as const; let r = 0;
  for (const [i, s] of seats.entries()) { const p = (await full(s.id)).components.Transform3D.position as number[]; if ((p[2] as number) > 240 || (p[2] as number) < -20 || i % 4 === 3) continue; const side = Math.sign(p[0] as number); await person(SIT[r % 7] as string, `Sitting ${r + 1}`, (p[0] as number) - side * Number(process.env.SEAT ?? 0), 0, (p[2] as number) + (r % 2 ? 0.3 : -0.3), (side * Y) / 2, 'stay', { rank: r * 5 + 2, clip: 'sit', speed: 0.8 + (r % 4) * 0.12 }, 'sit'); r++; }
  const PAIRS = [[5.2, 222, 'friend', 'student'], [-5.3, 199, 'vendor', 'oldman'], [5.1, 171, 'young', 'friend'], [-5.2, 147, 'oldman', 'vendor'], [5.2, 121, 'student', 'young'], [-5.2, 78, 'friend', 'young'], [5.1, 52, 'vendor', 'oldman']] as const;
  const TALK: Record<string, string> = { friend: 'talk', young: 'talk', vendor: 'talk', oldman: 'talk', student: 'call', mother: 'idle', clerk: 'idle' };
  for (const [i, [x, z, a, b]] of PAIRS.entries()) { const t = i * 0.7; await person(a, `Talking ${i + 1}`, x + Math.sin(t) * 0.5, 0, z + Math.cos(t) * 0.5, t, 'stay', { rank: i * 5 + 3, clip: TALK[a] as string, speed: 0.9 }, TALK[a] as string); await person(b, `Listening ${i + 1}`, x - Math.sin(t) * 0.5, 0, z - Math.cos(t) * 0.5, t + Y, 'stay', { rank: i * 5 + 4, clip: 'idle' }, 'idle'); }
  for (const id of Object.values(first)) await call('entity.delete', { scene: S, id } as JsonObject);
  // cars and the metro
  for (let i = 0; i < 10; i++) { const s = i % 2 ? -1 : 1, taxi = i % 3 !== 1; await add(`Traffic ${i + 1}`, { Transform3D: { position: [s * 11.4, 0, 200 - i * 21], rotation: yaw((s * Y) / 2) }, MeshRenderer: { mesh: taxi ? 'taxi3' : 'car3', texture: taxi ? 'p-taxi3' : 'p-car3', tint: taxi ? '#ffffff' : (['#d8d0c0', '#6c84b0', '#f4f0e8'][i % 3] as string) }, Script: { script: 'stroll', props: { rank: i, pace: s * (7.5 + (i % 3)), lane: s * 11.4, car: true } } }); }
  await add('Metro', { Transform3D: { position: [-60, 0, Z(510)] }, MeshRenderer: { mesh: 'citadis', texture: 'p-citadis' }, Script: { script: 'metro' } });
  // what one stands on, and walls that nobody sees
  await add('Floor', { Transform3D: { position: [0, -0.25, 130] }, Collider3D: { shape: 'box', size: [40, 0.5, 320] } });
  for (const [name, p, z] of [['Edge left', [-3.65, 1, 140], [0.4, 2, 300]], ['Edge right', [3.65, 1, 140], [0.4, 2, 300]], ['Edge back', [0, 1, 251], [10, 2, 0.4]], ['Edge front', [0, 1, 20], [10, 2, 0.4]]] as const) await add(name, { Transform3D: { position: [...p] }, Collider3D: { shape: 'box', size: [...z] } });
  // dust in the light under the trees
  const eye = await add('Eye', { Transform3D: { position: [-0.5, 0, 246] } });
  await add('Dust', { Transform3D: { position: [0, 1.6, -9] }, ParticleEmitter: { atlas: 'motes', frame: 0, rate: 16, life: [5, 9], speed: [0.03, 0.14], direction: [1, 0.2, 0], spread: 80, area: [9, 3, 18], size: [0.018, 0.034], color: '#fff2c890', colorEnd: '#fff2c800', warm: true } }, eye);
  await set(cam, 'Camera3D', { follow: eye, offset: [0.55, 1.35, 3.7], lookOffset: [0.25, 1.25, -0.6], fovY: 52, near: 0.15, far: 2200 }); await call('entity.update', { scene: S, id: cam, name: 'Camera' }).catch(() => undefined);
  await add('Words', { Transform2D: { position: [480, 34], scale: [2, 2] }, Text2D: { atlas: 'letters', align: 'center', valign: 'middle', space: 'screen', shadow: '#0a0818', text: ' ', tint: '#ffffff' } });
  for (const [name, text] of Object.entries({ walk: 'Arrow keys, WASD or stick: walk', more: 'Shift: faster     C: more or fewer people', people: 'Up to {n} people' })) await call('text.set', { name, text } as JsonObject);
  for (const [e, s] of [[hero, 'walker'], [rania, 'sister'], [eye, 'eye']] as const) await set(e, 'Script', { script: s });
  const shots = (process.env.EYES ?? '').split(' ').filter(Boolean);
  if (shots.length) await call('cinematic.create', { id: 'viewing', scene: S, seconds: 60, opens: true, tracks: [{ id: 'c', type: 'camera', view: '3d', shots: shots.map((e, i) => { const [x, y, z, a, b, c, f] = e.split(',').map(Number) as number[]; return { time: i * 2, keys: [{ time: 0, eye: [x, y, z], target: [a, b, c], fovY: f ?? 50 }] }; }) }] } as JsonObject);
  await call('project.update', { publish: { by: 'returnzerohub', about: 'A Saturday in September on the avenue in Tunis. Walk through it with Youssef and Rania. Map data © OpenStreetMap contributors.' } } as JsonObject);
  await call('project.save', {}); console.log(JSON.stringify(await call('project.validate', {})).slice(0, 600), 'people', n, 'sitting', r);
} catch (e: any) { console.log(e?.message ?? e, JSON.stringify(e?.data ?? e?.details ?? '').slice(0, 1500)); } finally { await host.close(); } process.exit(0);
