/** node reflection.ts <new folder>: the avenue under the water, empty, with the real city hanging overhead. EYES="x,y,z,tx,ty,tz,fov …" shows only views */
import './big.ts'; import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import type { JsonObject } from '/root/retro32/commands/src/index.ts'; import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
import { b64, into, skinned, W, type Call } from './stage.ts'; import { BELOW, city, cityAssets, EVENING, Z } from './city.ts';
const folder = process.argv[2] as string; mkdirSync(folder, { recursive: true });
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } }), session = makeSession('me', ['read', 'edit', 'run']); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 };
const call: Call = (m, p: JsonObject = {}) => host.dispatcher.execute(m, p, session);
const S = 'main', G = `${W}/g4`, HIGH = Number(process.env.HIGH ?? 60), NEAR: [number, number] = [270, 450], yaw = (r: number): number[] => [0, Number(Math.sin(r / 2).toFixed(5)), 0, Number(Math.cos(r / 2).toFixed(5))];
const add = async (name: string, components: JsonObject, parent?: number): Promise<number> => Number((await call('entity.create', { scene: S, name, components: skinned(components), ...(parent ? { parent } : {}) })).id);
const set = (entity: number, name: string, value: JsonObject, replace = false) => call('component.set', { scene: S, entity, name, value, ...(replace ? { replace } : {}) });
const all = async (): Promise<any[]> => { const r = (await call('scene.get', { id: S })) as any; return (r.scene ?? r).entities; };
const full = async (id: number): Promise<any> => { const r = (await call('entity.get', { scene: S, id })) as any; return r.entity ?? r.entities?.[0] ?? r; };
try {
  await call('project.create', { id: 'echoes-reflection', name: 'Echoes of Carthage: the Reflection', kind: 'hybrid' });
  await call('project.update', { settings: { render2d: { virtualWidth: 960, virtualHeight: 540, displayAspect: 'square', scaling: 'fit' }, render3d: { internalWidth: 1280, internalHeight: 720 }, input: { actions: { move: { axis: { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'] }, gamepad: ['LeftStick', 'DPad'] }, faster: { keys: ['ShiftLeft', 'KeyK'], gamepad: ['B'] }, overhead: { keys: ['Space', 'KeyE'], gamepad: ['A'] }, look: null, jump: null, action: null, interact: null, attack: null } } } } as JsonObject);
  await call('asset.add', { id: 'box', kind: 'mesh', source: 'builtin:cube' }); await call('asset.add', { id: 'plane', kind: 'mesh', source: 'builtin:plane' }); await call('asset.add', { id: 'motes', kind: 'atlas', source: 'builtin:particles' }); await call('asset.add', { id: 'letters', kind: 'atlas', source: 'builtin:letters' });
  await cityAssets(call); await call('sprite.import', { id: 'bark', data: b64(`${G}/under/bark.png`), kind: 'texture' }); await call('sprite.import', { id: 'water', data: b64(`${G}/under/water.png`), kind: 'texture' }); into.scene = S;
  // below: the same avenue without anybody, cold, and without a word on its walls
  const below = await city(call, { evening: false, mood: BELOW, near: NEAR, within: [215, 470], bare: true, skip: /^(Parked|Round car|Square car|Flag|Signs|Café|Lantern light|Tower light|Clock tower light|Shop|Hotel|Lake|Wire|Tub|Flower)/ });
  // overhead: the real one on its Saturday evening
  const over = await add('The real city', { Transform3D: { position: [0, HIGH, 0], scale: [1, -1, 1] } });
  await city(call, { evening: true, mood: { ...EVENING, glow: 2.2, windows: 1.5 }, near: NEAR, within: [170, 480], under: over, skip: /^(Sky|Lake|Cathedral|Clock tower|Basin|Tower|Hotel (El Hana|Africa|du Lac)$|Flag|Behind|City|Wire|Bin|Tub|Round (car|lamp)|Square seat|Statue)/ });
  const start = await all(), cam = start.find((e) => e.components.includes('Camera3D')).id as number, sun = start.find((e) => e.name === 'Sun' || (e.components.includes('Light') && !e.parent && !/light/i.test(e.name))).id as number;
  // What looks up lies in the cold. What looks down is the real street, and that is warm.
  await set(sun, 'Light', { kind: 'sun', direction: [0.34, -0.62, 0.7], color: '#8c88c4', ambient: '#8480b8', ground: '#ffc27c' });
  await call('look.set', { scene: S, look: { preset: 'modern', output: 'pixels', lines: 720, glow: 0.9, glowThreshold: 0.7, glowSize: 0.05, vignette: 0.32, grain: 0.05, fog: true } });
  await call('scene.update', { id: S, environment: { clearColor: '#0d0c1a', fogColor: '#5a5880', fogNear: 45, fogFar: 760, haze: 0.35, wet: { height: 0, strength: 0.95, puddles: 0.62, streaks: 0.35, ripples: 0 } } } as never);
  void below; void existsSync;
  // things from other times, side by side, and the red salt that the Thirst has left
  for (const n of ['column', 'carriage', 'boat', 'salt']) { await call('model.import', { id: n, file: `${n}.glb`, data: b64(`${G}/under/${n}.glb`) }); await call('sprite.import', { id: `p-${n}`, data: b64(`${G}/under/${n}.png`), kind: 'texture' }); }
  const put = (name: string, mesh: string, x: number, z: number, turn: number, tint: string, scale = [1, 1, 1], y = 0) => add(name, { Transform3D: { position: [x, y, z], rotation: yaw(turn), scale }, MeshRenderer: { mesh, texture: `p-${mesh}`, tint } });
  for (const [i, [x, z, t, h]] of ([[-5.1, 409, 0.4, 1], [5.2, 403, 2.6, 0.86], [-5.3, 388.5, 4.4, 0.7], [5.1, 377, 1.2, 1.05], [-5, 341, 5.3, 0.95], [-9.5, 321, 0.2, 1.1], [9.8, 296, 3.1, 0.8]] as const).entries()) await put(`Column ${i + 1}`, 'column', x, z, t, '#c0bcdc', [1, h, 1]);
  await put('Carriage', 'carriage', -11.2, 396, 0.35, '#a8a4c8'); await put('Carriage by the square', 'carriage', 10.8, 337, 2.2, '#a8a4c8');
  await put('Boat', 'boat', 11.4, 384, 1.9, '#b0acd0', [1.15, 1.15, 1.15]); await put('Boat on the square', 'boat', 9.6, 309, 2.1, '#b0acd0');
  const SALT = [[3.9, 411, 0.3, 0.8], [-3.7, 399, 2, 0.7], [4.3, 390, 1.1, 1.1], [-4.4, 379, 4, 1.2], [6.4, 366, 0.8, 1.6], [-4, 361, 5.1, 0.8], [3.7, 344, 2.9, 0.9], [-6.2, 352, 0.1, 1.5], [-12.6, 372, 1.4, 1.8], [12.2, 360, 1.7, 1.9], [12.8, 408, 1.5, 1.7], [-13, 412, 1.6, 1.7], [4.6, 325, 0.5, 1.4], [-9, 296, 2.4, 1.2], [-22, 292.5, 0.9, 1.7], [-24, 322, 5.6, 1.6]] as const;
  for (const [i, [x, z, t, s]] of SALT.entries()) await put(`Red salt ${i + 1}`, 'salt', x, z, t, '#ffd8d4', [s, s * 0.8, s]);
  // the only lit door
  const DOOR = [-34.6, 305.5] as const;
  await call('asset.add', { id: 'round', kind: 'mesh', source: 'builtin:cylinder' });
  await add('Light behind the door', { Transform3D: { position: [-36.2, 4.5, DOOR[1]], scale: [0.2, 7, 4.2] }, MeshRenderer: { mesh: 'box', tint: '#e29444', unlit: true } });
  await add('Light behind the door above', { Transform3D: { position: [-36.2, 8, DOOR[1]], rotation: [0, 0, 0.70711, 0.70711], scale: [4.2, 0.2, 4.2] }, MeshRenderer: { mesh: 'round', tint: '#e29444', unlit: true } });
  await add('Light of the door', { Transform3D: { position: [-29.5, 3.2, DOOR[1]] }, Light: { kind: 'lamp', color: '#ffb45e', range: 17, intensity: 1.8 } });
  // the two, and the people overhead
  for (const f of ['walker', 'eye', 'beyond', 'above', 'stroll', 'metro']) await call('script.write', { path: `scripts/${f}.ts`, asset: f, source: readFileSync(new URL(`game/${f}.ts`, import.meta.url), 'utf8') });
  for (const [id, first] of [['crowd', 40], ['traffic', 8], ['view', 0]] as const) await call('variable.set', { id, type: 'number', start: first });
  const hero = Number((await call('model.import', { id: 'youssef', name: 'Youssef', file: 'youssef.glb', data: b64(`${W}/stand/youssef-moves.glb`), pictures: { 0: b64(`${W}/game/youssef.png`) }, scene: S, player: true, camera: false, height: 1.76, position: [-0.4, 0, 420] })).entity);
  { const a = (await full(hero)).components.AnimationPlayer; await set(hero, 'AnimationPlayer', { ...a, clip: 'calm', clips: { calm: a.clips.calm, walk: a.clips.walk, run: a.clips.run } }, true); }
  const skin = async (e: number, more: JsonObject): Promise<void> => { for (const q of (await all()).filter((q) => q.parent === e && q.components.includes('MeshRenderer'))) await set(q.id, 'MeshRenderer', { ...(await full(q.id)).components.MeshRenderer, ...more }); };
  const figure = async (id: string, name: string, height: number): Promise<number> => Number((await call('model.import', { id, name, file: `${id}.glb`, data: b64(`${W}/stand/${id}-moves.glb`), pictures: { 0: b64(id === 'rania' ? `${W}/game/rania.png` : `${G}/under/far-${id}.png`) }, scene: S, height, position: [0, 0, 900], facing: 0 })).entity);
  const clips = async (e: number, clip: string, ...more: string[]): Promise<void> => { const a = (await full(e)).components.AnimationPlayer; await set(e, 'AnimationPlayer', { ...a, clip, clips: Object.fromEntries([clip, ...more].map((c) => [c, a.clips[c]])) }, true); };
  const rania = await figure('rania', 'Rania in the water', 1.68), above = Number((await call('entity.duplicate', { scene: S, id: rania })).id);
  await skin(rania, { otherSide: 'part', tint: '#fff0dc' }); await clips(rania, 'look', 'talk');
  await call('entity.update', { scene: S, id: above, name: 'Rania overhead', parent: over }); await set(above, 'Transform3D', { position: [-0.4, 0, 394] }); await skin(above, { doubleSided: true }); await clips(above, 'bend', 'idle', 'walk', 'run');
  const KIND = [['mother', 1.64], ['young', 1.8], ['student', 1.66], ['clerk', 1.74], ['friend', 1.69], ['oldman', 1.71], ['vendor', 1.72]] as const; let n = 0;
  for (const [id, h] of KIND) {
    const first = await figure(id, `First ${id}`, h); await skin(first, { doubleSided: true });
    for (let k = 0; k < 2; k++) { const e = Number((await call('entity.duplicate', { scene: S, id: first })).id), lane = ((n * 1.7) % 6) - 3, pace = (n % 2 ? -1 : 1) * (1.05 + (n % 5) * 0.12); await call('entity.update', { scene: S, id: e, name: `Overhead ${n + 1}`, parent: over }); await set(e, 'Transform3D', { position: [lane, 0, 428 - ((n * 31) % 74)], rotation: yaw(pace > 0 ? 0 : Math.PI) }); await clips(e, 'walk'); await set(e, 'Script', { script: 'stroll', props: { rank: n, pace, lane } }); n++; }
    await call('entity.delete', { scene: S, id: first } as JsonObject);
  }
  for (let i = 0; i < 8; i++) { const s = i % 2 ? -1 : 1, taxi = i % 3 !== 1; await add(`Traffic ${i + 1}`, { Transform3D: { position: [s * 11.4, 0, 420 - i * 21], rotation: yaw((s * Math.PI) / 2) }, MeshRenderer: { mesh: taxi ? 'taxi3' : 'car3', texture: taxi ? 'p-taxi3' : 'p-car3', doubleSided: true }, Script: { script: 'stroll', props: { rank: i, pace: s * (7.5 + (i % 3)), lane: s * 11.4, car: true } } }, over); }
  await add('Metro overhead', { Transform3D: { position: [-60, 0, Z(254)], scale: [1.9, 1, 1.4] }, MeshRenderer: { mesh: 'citadis', texture: 'p-citadis', glow: 'p-citadis-glow', glowStrength: 1.6, doubleSided: true }, Script: { script: 'metro' } }, over);
  await add('Her lamp overhead', { Transform3D: { position: [0.6, 3, 394] }, Light: { kind: 'lamp', color: '#ffd08a', range: 9, intensity: 1.1 } }, over);
  await add('Her light', { Transform3D: { position: [0, 1.1, 413] }, Light: { kind: 'lamp', color: '#ffb468', range: 6.5, intensity: 1.5 } });
  // the puddles through which they see each other, and what stands behind her there
  for (const [i, [x, z]] of ([[-1.7, 411], [1.7, 393], [-1.7, 373], [1.7, 353], [-1.6, 334], [-16.5, 306.5]] as const).entries()) {
    await add(`Puddle ${i + 1}`, { Transform3D: { position: [x, 0.014, z], scale: [7, 1, 7], rotation: yaw(i * 1.3) }, MeshRenderer: { mesh: 'plane', texture: 'water', textureScale: Number(process.env.TS ?? 7), otherSide: 'window' } });
    for (const [k, [dx, dz]] of ([[-4.6, -7], [4.6, -9], [-4.8, -15], [4.8, -17]] as const).entries()) { const [px, pz] = i === 5 ? [x + dz, z - dx] : [x + dx, z + dz]; await add(`Beyond ${i + 1} ${k + 1}`, { Transform3D: { position: [px, 0, pz], rotation: yaw(k * 2.1) }, MeshRenderer: k % 2 ? { mesh: 'lantern', texture: 'p-metal', glow: 'p-metal-glow', glowStrength: 1.1, otherSide: 'part' } : { mesh: 'tree-far', texture: 'p-green', doubleSided: true, tint: '#e8d8b8', otherSide: 'part' } }); }
  }
  await add('Evening beyond the water', { Transform3D: { position: [0, 0, 300] }, MeshRenderer: { mesh: 'dome', texture: 'p-sky-evening', unlit: true, doubleSided: true, fog: false, otherSide: 'part' } });
  // what one stands on, and walls that nobody sees
  await add('Floor', { Transform3D: { position: [0, -0.25, 350] }, Collider3D: { shape: 'box', size: [90, 0.5, 200] } });
  for (const [name, p, z] of [['Edge right', [3.65, 1, 360], [0.4, 2, 140]], ['Edge left', [-3.65, 1, 374], [0.4, 2, 96]], ['Edge back', [0, 1, 424], [10, 2, 0.4]], ['Edge front', [-14, 1, 292], [40, 2, 0.4]], ['Edge of the square', [-19, 1, 326], [31, 2, 0.4]], ['Church', [-27.5, 1, 308], [0.4, 2, 40]], ['Bed of the scholar', [-1.5, 1, 305.2], [5, 2, 5]]] as const) await add(name, { Transform3D: { position: [...p] }, Collider3D: { shape: 'box', size: [...z] } });
  const eye = await add('Eye', { Transform3D: { position: [-0.4, 0, 420] } });
  // a little mist over the water
  await add('Mist', { Transform3D: { position: [0, 0.35, -14] }, ParticleEmitter: { atlas: 'motes', frame: 0, rate: 5, life: [7, 11], speed: [0.05, 0.2], direction: [1, 0, 0], spread: 40, area: [16, 0.3, 26], size: [1.6, 3.2], color: '#a8a4d812', colorEnd: '#a8a4d800', warm: true } }, eye);
  await call('entity.update', { scene: S, id: cam, name: 'Camera' });
  await add('Words', { Transform2D: { position: [480, 34], scale: [2, 2] }, Text2D: { atlas: 'letters', align: 'center', valign: 'middle', space: 'screen', shadow: '#0a0818', text: ' ', tint: '#ffffff' } });
  for (const [name, text] of Object.entries({ walk: 'Arrow keys, WASD or stick: walk', up: 'Hold Space: look up     Shift: faster' })) await call('text.set', { name, text } as JsonObject);
  for (const [id, preset, more] of [['step', 'step', { pitch: 0.7 }], ['air', 'wind', {}], ['under', 'calm', {}]] as const) await call('sound.make', { id, preset, ...more } as JsonObject);
  for (const [e, s] of [[hero, 'walker'], [rania, 'beyond'], [above, 'above'], [eye, 'eye']] as const) await set(e, 'Script', { script: s });
  await call('project.update', { publish: { by: 'returnzerohub', about: 'Under the water of the avenue lies the same avenue, without anybody. The real one hangs overhead. Map data © OpenStreetMap contributors.' } } as JsonObject);
  const shots = (process.env.EYES ?? '').split(' ').filter(Boolean);
  if (shots.length) await call('cinematic.create', { id: 'viewing', scene: S, seconds: 60, opens: true, tracks: [{ id: 'c', type: 'camera', view: '3d', shots: shots.map((e, i) => { const [x, y, z, a, b, c, f] = e.split(',').map(Number) as number[]; return { time: i * 2, keys: [{ time: 0, eye: [x, y, z], target: [a, b, c], fovY: f ?? 50 }] }; }) }] } as JsonObject);
  if (!shots.length) await call('cinematic.create', { id: 'under', scene: S, seconds: 9, opens: true, tracks: [{ id: 'c', type: 'camera', view: '3d', back: 1.2, shots: [{ time: 0, keys: [{ time: 0, eye: [0, 1.2, 424.5], target: [-0.4, 59, 418.5], fovY: 22 }, { time: 3, eye: [0, 1.2, 424.5], target: [-0.4, 59, 414], fovY: 40 }, { time: 7.5, eye: [0, 1.3, 423.7], target: [-0.36, 1.25, 420], fovY: 55 }] }] }] } as JsonObject);
  await set(cam, 'Camera3D', { near: 0.15, far: 2200, fovY: 55, ...(shots.length ? {} : { follow: eye, offset: [0.4, 1.3, 3.7], lookOffset: [0, 1.25, 0] }) });
  await call('project.save', {}); console.log(JSON.stringify(await call('project.validate', {})).slice(0, 400), 'things', (await all()).length);
} catch (e: any) { console.log(e?.message ?? e, JSON.stringify(e?.data ?? e?.details ?? '').slice(0, 1500)); } finally { await host.close(); } process.exit(0);
