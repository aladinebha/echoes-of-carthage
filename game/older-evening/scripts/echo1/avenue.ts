/** The avenue in the evening: the film, the walk with Rania, the puddle and the run. Put into the project after the fight. */
import { readFileSync } from 'node:fs';
import type { JsonObject } from '/root/retro32/commands/src/index.ts';
import { into, texOf, b64, lampLight, put, W, type Call } from './stage.ts';
const Y = Math.PI;
export async function avenue(call: Call, heroMain: number): Promise<void> {
  const S = 'avenue';
  await call('scene.create', { id: S, name: S } as JsonObject).catch(() => call('scene.create', { id: S }));
  into.scene = S;
  const add = async (name: string, components: JsonObject, parent?: number): Promise<number> => Number((await call('entity.create', { scene: S, name, components, ...(parent ? { parent } : {}) })).id);
  const set = (entity: number, name: string, value: JsonObject) => call('component.set', { scene: S, entity, name, value });
  const all = async (s: string): Promise<any[]> => { const r = (await call('scene.get', { id: s })) as any; return (r.scene ?? r).entities; };
  const full = async (id: number, s = S): Promise<any> => { const r = (await call('entity.get', { scene: s, id })) as any; return r.entity ?? r.entities?.[0] ?? r; };
  const yaw = (r: number): number[] => [0, Number(Math.sin(r / 2).toFixed(5)), 0, Number(Math.cos(r / 2).toFixed(5))];
  console.log('new scene has', (await all(S)).map((e) => `${e.id}:${e.name}:${e.components}`).join(' '));
  const cam = await add('Camera', { Transform3D: { position: [0, 2, 5] }, Camera3D: {} }), sun = await add('Sun', { Light: { kind: 'sun' } });
  await call('entity.update', { scene: S, id: cam, name: 'Camera' }).catch(() => undefined);
  await set(sun, 'Light', { kind: 'sun', direction: [0.35, -0.7, -0.4], color: '#a493d0', ambient: '#57476c' });

  // sounds, pictures, things
  for (const [id, preset, more] of [['voice-r', 'talk-high', { pitch: 1.1, volume: 0.35 }], ['voice-y', 'talk-low', { volume: 0.35 }], ['voice-o', 'talk-low', { pitch: 0.8, volume: 0.35 }], ['break', 'land', { pitch: 0.35, length: 2.4 }], ['page', 'bell', { pitch: 1.5, volume: 0.35 }], ['evening', 'calm', {}], ['drone', 'door', { pitch: 0.3, length: 4 }]] as const) await call('sound.make', { id, preset, ...more } as JsonObject);
  for (const n of ['stall', 'bench', 'taxi']) if (!(((await call('asset.list', {})) as any).assets ?? []).some((a: any) => a.id === n)) texOf[n] = (((await call('model.import', { id: n, file: `${n}.glb`, data: b64(`${W}/av/glb/${n}.glb`), pictures: { 0: b64(`${W}/game/${n}.png`), 1: b64(`${W}/game/${n}.png`) } })) as any).textures ?? [])[0];

  // the street, 180 metres of it
  await add('Sky', { Transform3D: { position: [0, 0, 20], scale: [330, 190, 330] }, MeshRenderer: { mesh: 'ball', texture: 'sky', unlit: true, doubleSided: true } });
  const pave = { mesh: 'box', texture: 'paving', textureScale: 4.4, tint: '#e0d6ea' };
  for (const [n, x, z, w, l] of [['Way left', -17.2, 30, 25.6, 210], ['Way right', 17.2, 30, 25.6, 210], ['Way behind', 0, 84.15, 8.8, 101.7], ['Way before', 0, -48.35, 8.8, 53.3]] as const) await add(n, { Transform3D: { position: [x, -3.25, z], scale: [w, 6.5, l] }, MeshRenderer: { ...pave } });
  await add('Promenade', { Transform3D: { position: [0, -0.25, 5.8], scale: [8.8, 0.5, 55] }, MeshRenderer: { ...pave } });
  await add('Floor', { Transform3D: { position: [0, 0, 0] }, Collider3D: { shape: 'box', size: [60, 0.5, 300], offset: [0, -0.25, 0] } }).catch(async (e) => { console.log('floor', e.message); await add('Floor', { Transform3D: { position: [0, -0.25, 0] }, Collider3D: { shape: 'box', size: [60, 0.5, 300] } }); });
  for (let r = 0; r < 25; r++) for (let c = 0; c < 4; c++) await add(`Slab ${r} ${c}`, { Transform3D: { position: [(c - 1.5) * 2.2, -0.2, 32.2 - r * 2.2], scale: [2.18, 0.4, 2.18] }, MeshRenderer: { mesh: 'box', texture: 'paving', textureScale: 2.2, tint: '#e0d6ea', visible: false } });
  await add('Below', { Transform3D: { position: [0, -6, 6], scale: [40, 0.1, 90] }, MeshRenderer: { mesh: 'box', texture: 'paving', textureScale: 9, tint: '#4a86ff', unlit: true, visible: false } });
  await add('Deep light', { Transform3D: { position: [0, -1.6, 34] }, Light: { kind: 'lamp', color: '#4f8dff', range: 13, intensity: 0 } });
  for (const [n, p, z] of [['Edge left', [-4.4, 1, 30], [0.4, 2, 130]], ['Edge right', [4.4, 1, 30], [0.4, 2, 130]], ['Edge back', [0, 1, 83], [10, 2, 0.4]]] as const) await add(n, { Transform3D: { position: [...p] }, Collider3D: { shape: 'box', size: [...z] } });
  const left: [string, number][] = [['corner', -47], ['house', -35], ['house', -21], ['corner', -8], ['house', 4], ['house', 18.5], ['corner', 31], ['house', 43], ['house', 57.5], ['corner', 70], ['house', 82], ['house', 96.5], ['corner', 109], ['house', 121]];
  const right: [string, number][] = [['corner', -46], ['house', -21], ['house', -7], ['corner', 5], ['house', 17], ['house', 31.5], ['corner', 44], ['house', 56], ['house', 70.5], ['corner', 83], ['house', 95], ['house', 109.5], ['corner', 122]];
  for (const [i, [k, z]] of left.entries()) await put(call, `${k}-light`, `House left ${i + 1}`, { x: -13.5, z, turn: 90, tint: i % 2 ? '#c4b8cc' : '#d6c8d8', solid: false });
  for (const [i, [k, z]] of right.entries()) await put(call, `${k}-light`, `House right ${i + 1}`, { x: 12.5, z, turn: -90, tint: i % 2 ? '#d6c8d8' : '#c4b8cc', solid: false });
  await put(call, 'tower', 'Clock tower', { x: -1.5, z: -60 });
  await put(call, 'gate', 'Old gate', { x: 6.4, z: -36, turn: -42 });
  await put(call, 'gate', 'Sea gate', { x: 0, z: 133, turn: 180, high: 13 });
  for (const [i, [x, z]] of ([[-7.6, 1], [-7.8, -25], [6.8, -3], [7, -15], [-7.5, 16], [6.9, 13], [-7.7, 29], [7, 27], [-7.5, 44], [6.9, 41], [-7.6, 60], [7, 56], [-7.6, 75], [6.9, 72], [-7.6, 91], [7, 88], [-7.6, 106], [7, 104]] as const).entries()) await put(call, 'palm-light', `Palm ${i + 1}`, { x, z, turn: i * 77, high: 8 + (i % 3) });
  for (const [i, [x, z]] of ([[-4.7, -4.5], [4.8, -12], [-4.7, 9], [4.8, 17], [-4.7, 26], [4.8, 33], [-4.7, 40.5], [4.8, 49], [-4.7, 57.5], [4.8, 65], [-4.7, 74], [4.8, 82], [-4.7, 91], [4.8, 100], [-4.7, 109]] as const).entries()) {
    await put(call, 'lamp', `Lamp ${i + 1}`, { tint: '#e0d4c4', x, z, turn: i % 2 ? 8 : -6, solid: false });
    await lampLight(call, `Light ${i + 1}`, [x, 4.1, z], '#ffa656', 13, 1.7);
  }

  // Youssef as he is in the fight, and the others
  const main = await all('main');
  const below = (id: number): number[] => [id, ...main.filter((e) => e.parent === id).flatMap((e) => below(e.id))];
  const ids = new Set(below(heroMain));
  const copy: any[] = []; for (const i of ids) { const e = await full(i, 'main'); copy.push({ id: e.id, name: e.name, ...(e.parent ? { parent: e.parent } : {}), components: structuredClone(e.components) }); }
  for (const o of copy) if (o.id === heroMain) { delete o.components.Script; o.components.Transform3D = { position: [-0.7, 0, 81] }; }
  const got = (await call('entity.insert', { scene: S, entities: copy })) as any;
  const list0 = await all(S);
  const hero = list0.find((e) => e.name === 'Youssef').id as number;
  void got;
  const figure = async (id: string, name: string, height: number, x: number, z: number, facing: number): Promise<number> => {
    const r = await call('model.import', { id, name, file: `${id}.glb`, data: b64(`${W}/${id}-moves.glb`), pictures: { 0: b64(`${W}/game/${id}.png`) }, scene: S, height, position: [x, 0, z], facing });
    return Number(r.entity);
  };
  const rania = await figure('rania', 'Rania', 1.68, 0.6, 80.6, 0);
  const vendor = await figure('vendor', 'Mahrez', 1.72, -2.45, 66.7, -100);
  const student = await figure('student', 'Ines', 1.66, -2.9, 45.4, -60);
  const oldman = await figure('oldman', 'Salah', 1.71, 2.75, 55.4, 80);
  const phone = Number((await call('skeleton.attach', { scene: S, entity: rania, bone: 'RightHand', mesh: 'box', name: 'Phone', position: [0, 0.1, 0.04] })).id);
  await set(phone, 'MeshRenderer', { mesh: 'box', tint: '#bcd4ff', unlit: true, visible: false });
  await set(phone, 'Transform3D', { position: [-10.1, 11.9, -1.09], rotation: [0.45435, -0.21836, -0.04219, 0.86262], scale: [7, 14, 1] });

  for (const f of ['walker', 'rania', 'person', 'passer', 'ground', 'guide']) await call('script.write', { path: `scripts/${f}.ts`, asset: `script-${f}`, source: readFileSync(new URL(`game/${f}.ts`, import.meta.url), 'utf8') });
  // passers-by: the same people in other coats
  const people: [number, string, number, number, number, number, string, number][] = [[student, 'Passer 1', -3.6, 88, 118, 30, '#8fa8d8', 1.35], [oldman, 'Passer 2', 3.6, 60, 30, 112, '#d8b8a0', 1.05], [vendor, 'Passer 3', 2.6, 96, 116, 36, '#a8b8a0', 1.3], [student, 'Passer 4', -2.8, 40, 34, 110, '#c890a0', 1.45], [oldman, 'Passer 5', -3.9, 104, 114, 40, '#9098b0', 1.15]];
  const walkers: [number, number, number, number, string][] = [];
  for (const [from, name, x, z, a, b, tint, pace] of people) {
    const d = (await call('entity.duplicate', { scene: S, id: from })) as any; const id = Number(d.id ?? d.entity);
    await call('entity.update', { scene: S, id, name });
    await set(id, 'Transform3D', { position: [x, 0, z], rotation: yaw(b > a ? Y : 0) });
    const child = (await all(S)).find((e) => e.parent === id && e.components.includes('MeshRenderer')); const body = child ? await full(child.id) : undefined;
    if (body) await set(body.id, 'MeshRenderer', { ...body.components.MeshRenderer, tint }); else console.log('no body', name);
    const moves = (await full(id)).components.AnimationPlayer; await call('component.set', { scene: S, entity: id, name: 'AnimationPlayer', replace: true, value: { ...moves, clip: 'walk', clips: { walk: moves.clips.walk } } });
    walkers.push([id, x, z, (b > a ? 1 : -1) * pace, 'walk']);
    await set(id, 'Script', { script: 'script-passer', props: { pace, from: a, to: b } });
  }
  const tram = await put(call, 'tram', 'Tram', { x: -6.1, z: -30, turn: 90, solid: false });
  const tramY = (await full(tram)).components.Transform3D;
  const taxis: number[] = [];
  for (const [i, x] of [-20, 14, 34].entries()) taxis.push(await put(call, 'taxi', `Taxi ${i + 1}`, { x, z: i === 1 ? -51.4 : -54.6, turn: i === 1 ? 180 : 0 }));
  await put(call, 'taxi', 'Taxi that waits', { x: 6.7, z: 62.5, turn: 88 });
  const taxiY = (await full(taxis[0]!)).components.Transform3D;
  await put(call, 'stall', 'Flower stall', { x: -3.35, z: 64.4, turn: 90 });
  await lampLight(call, 'Stall light', [-2.6, 2.1, 65], '#ffd9a0', 5, 1.3);
  await put(call, 'bench', 'Bench', { x: 3.75, z: 57.2, turn: -90 });
  await add('Lid', { Transform3D: { position: [-1.9, 0.014, 50.6], scale: [1.1, 1, 1.1] }, MeshRenderer: { mesh: 'plane', texture: 'sign', textureScale: 1.1, tint: '#8a94ac', glow: 'sign-glow', glowStrength: 0.22 } });

  // the puddle, and the street that is only in it
  const P = 34;
  await add('Puddle', { Transform3D: { position: [0.3, 0.012, P], scale: [6, 1, 6] }, MeshRenderer: { mesh: 'plane', texture: 'puddle', textureScale: 6, otherSide: 'window' } });
  const other = { otherSide: 'part', unlit: true };
  await add('Other sky', { Transform3D: { position: [0, 20, P - 39], scale: [90, 60, 0.2] }, MeshRenderer: { mesh: 'box', tint: '#b8693f', ...other } });
  await call('sprite.import', { id: 'elder-lit', data: b64(`${W}/game/elder-lit.png`), kind: 'texture' });
  const elders: number[] = [];
  for (const [i, [x, z, high]] of ([[-0.95, -2.7, 1.8], [1.35, -2.9, 1.74], [0.25, -4.3, 1.8], [2.7, -3.9, 1.75], [-2.3, -3.8, 1.7]] as const).entries()) elders.push(await put(call, 'elder', `Elder ${i + 1}`, { x, z: P + z, high, turn: 180 + i * 9 - 16, tint: '#ffd9a8', tex: 'elder-lit', more: other }));
  for (const [i, [x, z, high, turn]] of ([[-8, -15, 13, 40], [9, -16, 13, -40], [0.5, -35, 11, 0]] as const).entries()) await put(call, 'gate', `Old wall ${i + 1}`, { x, z: P + z, high, turn, tint: ['#4a2f3a', '#4a2f3a', '#6e3f38'][i] as string, more: other });
  for (const [i, [x, z]] of ([[-3.6, -5.5], [4.6, -7], [-1.2, -12], [2.6, -12]] as const).entries()) { await add(`Fire bowl ${i + 1}`, { Transform3D: { position: [x, 2.2, P + z], scale: [0.34, 0.5, 0.34] }, MeshRenderer: { mesh: 'ball', tint: '#ffd27a', ...other } }); await add(`Fire pole ${i + 1}`, { Transform3D: { position: [x, 1, P + z], scale: [0.08, 2, 0.08] }, MeshRenderer: { mesh: 'box', tint: '#2a1610', ...other } }); }
  // water that goes up, and the crack
  const drops: number[] = [];
  for (let i = 0; i < 9; i++) drops.push(await add(`Drop ${i + 1}`, { Transform3D: { position: [0, -1, P], scale: [0.13, 0.24, 0.13] }, MeshRenderer: { mesh: 'ball', tint: '#a8c8ff', glow: undefined as never } } as JsonObject).catch(() => add(`Drop ${i + 1}`, { Transform3D: { position: [0, -1, P], scale: [0.13, 0.24, 0.13] }, MeshRenderer: { mesh: 'ball', tint: '#a8c8ff' } })));
  await add('Rising', { Transform3D: { position: [0.3, 0.05, P] }, ParticleEmitter: { atlas: 'motes', frame: 4, playing: false, rate: 170, life: [1.2, 2.6], speed: [0.5, 1.4], direction: [0, 1, 0], spread: 6, pull: [0, 1.1, 0], area: [4.6, 0, 4.6], size: [0.13, 0.05], color: '#d4e2ffff', colorEnd: '#8fb0ff00' } });
  const cracks: number[] = [], crackAt: [number, number, number][] = []; let [cx, cz] = [0.4, P + 2.6];
  for (let i = 0; i < 6; i++) { const nx = cx + [0.2, -0.28, 0.12, -0.3, 0.22, -0.16, 0.3, -0.2, 0.16][i]!, nz = cz + 0.8; const l = Math.hypot(nx - cx, nz - cz); crackAt.push([(cx + nx) / 2, -0.05, (cz + nz) / 2]); cracks.push(await add(`Crack ${i + 1}`, { Transform3D: { position: [(cx + nx) / 2, -0.05, (cz + nz) / 2], rotation: yaw(Math.atan2(nx - cx, nz - cz)), scale: [0.05 + 0.03 * (i % 3), 0.03, l * 1.08] }, MeshRenderer: { mesh: 'box', tint: '#cfe2ff', unlit: true } })); [cx, cz] = [nx, nz]; }
  const crackLight = await add('Crack light', { Transform3D: { position: [0, -6, P + 4.4] }, Light: { kind: 'lamp', color: '#6fa4ff', range: 6, intensity: 2.6 } });
  await add('Mist', { Transform3D: { position: [0, 0.5, 40] }, ParticleEmitter: { atlas: 'motes', frame: 0, rate: 5, life: [7, 11], speed: [0.05, 0.25], direction: [1, 0, 0], spread: 60, area: [16, 0.3, 90], size: [3.2, 4.6], color: '#a08cb40c', colorEnd: '#a08cb400', warm: true } });
  await add('Run start', { Transform3D: { position: [-0.3, 0, 30.2] } });

  // camera, words, talk
  const eye = await add('Eye', { Transform3D: { position: [-0.7, 0, 81] } });
  await add('Soft light', { Transform3D: { position: [1.4, 2.3, 1.8] }, Light: { kind: 'lamp', color: '#d9c0f0', range: 5, intensity: 0.55 } }, eye);
  await set(cam, 'Camera3D', { follow: eye, offset: [0.6, 1.3, 3.6], lookOffset: [0.3, 1.15, -0.4], fovY: 52, near: 0.1, far: 260 });
  const letters = { atlas: 'letters', align: 'center', valign: 'middle', space: 'screen', shadow: '#0a0818' };
  const words = await add('Line', { Transform2D: { position: [480, 521], scale: [2, 2] }, Text2D: { ...letters, text: ' ', tint: '#f0ecff' } }), who = await add('Speaker', { Transform2D: { position: [480, 500], scale: [2, 2] }, Text2D: { ...letters, text: ' ', tint: '#ffb27a' } });
  await add('Words', { Transform2D: { position: [480, 508], scale: [2, 2] }, Text2D: { ...letters, text: ' ', tint: '#f0ecff' } });
  await add('Who', { Transform2D: { position: [480, 484], scale: [2, 2] }, Text2D: { ...letters, text: ' ', tint: '#ffb27a' } });
  const title = await add('Title', { Transform2D: { position: [480, 400], scale: [3, 3] }, Text2D: { ...letters, text: ' ', tint: '#ffe9d0' } });
  const skip = await add('Skip', { Transform2D: { position: [860, 30], scale: [1, 1] }, Text2D: { ...letters, text: 'Press again to skip', tint: '#c8c0dc' } });
  for (const [name, text] of Object.entries({ rania: 'Rania', talk: 'Space: talk', lidhint: 'Space: look', walk: 'Arrow keys or stick: walk', hurry: 'Shift: faster     N: notebook', run: 'Run! Follow Rania!', rania_1: 'This way. And stay close.', rania_2: 'Wait. Look at that lid.', rania_3: 'There. That puddle.', run_1: 'Keep right! The left is falling!', run_2: 'Left! Now!', run_3: 'Stay in the middle!', run_4: 'All the way left!', run_5: 'Right! Almost there!' })) await call('text.set', { name, text } as JsonObject);
  for (const [id, type, start] of [['act', 'number', 0], ['said', 'number', 0], ['told', 'number', 0], ['hinted', 'number', 0], ['hint', 'text', ' '], ['partner', 'text', ''], ['caught', 'bool', false], ['film_seen', 'bool', false], ['found_avenue', 'bool', false], ['found_hide', 'bool', false], ['found_water', 'bool', false], ['found_lid', 'bool', false]] as const) await call('variable.set', { id, type, start }).catch((e) => { console.log('var', id, e.message); throw e; });
  for (const [id, name, color, voice] of [['rania', 'Rania', '#ffb27a', 'voice-r'], ['youssef', 'Youssef', '#9fc4ff', 'voice-y'], ['mahrez', 'Mahrez', '#ff9aa0', 'voice-o'], ['salah', 'Salah', '#d8d0c0', 'voice-o'], ['ines', 'Ines', '#ffe07a', 'voice-r'], ['fact', 'Notebook: a fact', '#8fe0b0', null], ['legend', 'Notebook: a legend', '#ffd070', null], ['invention', 'Notebook: invented for this game', '#d0a0ff', null]] as const) await call('dialogue.setCharacter', { id, name, color, ...(voice ? { voice } : {}) } as JsonObject);
  for (const id of ['evening', 'notebook']) { const r = (await call('dialogue.write', { id, text: readFileSync(new URL(`${id === 'evening' ? 'talks' : id}.txt`, import.meta.url), 'utf8') })) as any; if (r.warnings?.length || r.newCharacters?.length) console.log(id, JSON.stringify([r.warnings, r.newCharacters])); }
  await call('dialogue.createPlayer', { scene: S, layout: 'box', autoplay: false, name: 'Talk' });

  await set(hero, 'Script', { script: 'script-walker' });
  await set(rania, 'Script', { script: 'script-rania' });
  await set(vendor, 'Script', { script: 'script-person', props: { says: 'vendor', near: 2.4 } });
  await set(oldman, 'Script', { script: 'script-person', props: { says: 'oldman' } });
  await set(student, 'Script', { script: 'script-person', props: { says: 'student', waits: 'call' } });
  const lid = (await all(S)).find((e) => e.name === 'Lid').id; await set(lid, 'Script', { script: 'script-person', props: { says: 'lid', hint: 'lidhint', near: 1.5 } });
  for (const [id, , , , ] of walkers) { const e = await full(id); await set(id, 'Script', { ...e.components.Script, script: 'script-passer' }); }
  await set(tram, 'Script', { script: 'script-passer', props: { pace: 5, from: -45, to: 128 } });
  for (const [i, t] of taxis.entries()) await set(t, 'Script', { script: 'script-passer', props: { across: true, pace: 7 + i, from: i === 1 ? 45 : -45, to: i === 1 ? -45 : 45 } });
  const floor = (await all(S)).find((e) => e.name === 'Floor').id; await set(floor, 'Script', { script: 'script-ground' });
  await set(eye, 'Script', { script: 'script-guide' });

  // the first film: the avenue from above, behind the two, before the two
  const line = (e: number, keys: JsonObject[], id: string): JsonObject => ({ id, type: 'move', entity: e, interpolation: 'linear', keys });
  const T = 22.4, z0 = 110.5, pace = (z0 - 81) / T;
  await call('cinematic.create', { id: 'evening', scene: S, seconds: T, opens: true, once: 'film_seen', skippable: true, skipHint: skip, bars: 0.2, tracks: [
    { id: 'camera', type: 'camera', view: '3d', back: 0.01, shots: [
      { time: 0, keys: [{ time: 0, eye: [6, 17.5, 124], target: [-0.8, 2.6, 74], fovY: 50 }, { time: 7.4, eye: [2.5, 9, 119], target: [-0.6, 2.2, 88], fovY: 50 }] },
      { time: 7.4, shake: { strength: 0.02, speed: 0.7 }, interpolation: 'linear', keys: [{ time: 0, eye: [0.5, 1.5, z0 - 7.4 * pace + 3.4], target: [-0.2, 1.35, z0 - 7.4 * pace - 5], fovY: 46 }, { time: 7.8, eye: [0.1, 1.45, z0 - 15.2 * pace + 2.7], target: [-0.1, 1.4, z0 - 15.2 * pace - 5], fovY: 46 }] },
      { time: 15.2, shake: { strength: 0.015, speed: 0.7 }, interpolation: 'linear', keys: [{ time: 0, eye: [0.35, 1.5, z0 - 15.2 * pace - 2.5], target: [-0.05, 1.42, z0 - 15.2 * pace], fovY: 38 }, { time: T - 15.2, eye: [-0.3, 1.48, 81 - 2.3], target: [0, 1.42, 81], fovY: 38 }] },
    ] },
    line(hero, [{ time: 0, position: [-0.5, 0, z0], rotation: [0, 0, 0] }, { time: T, position: [-0.5, 0, 81], rotation: [0, 0, 0] }], 'youssef'),
    line(rania, [{ time: 0, position: [0.45, 0, z0 - 0.3], rotation: [0, 0, 0] }, { time: T, position: [0.45, 0, 80.7], rotation: [0, 0, 0] }], 'rania'),
    { id: 'steps-y', type: 'clip', entity: hero, items: [{ time: 0, clip: 'walk', speed: 0.93 }] },
    { id: 'steps-r', type: 'clip', entity: rania, items: [{ time: 0, clip: 'walk', speed: 0.97 }, { time: 14, clip: 'phone', speed: 1.1, blend: 0.4 }] },
    { id: 'phone', type: 'show', entity: phone, items: [{ time: 0, visible: false }, { time: 14, visible: true }, { time: T - 0.05, visible: false }] },
    line(tram, [{ time: 0, position: [-6.1, tramY.position[1], -30] }, { time: T, position: [-6.1, tramY.position[1], 82] }], 'tram'),
    ...taxis.map((t, i) => line(t, [{ time: 0, position: [[-40, 40, -10][i]!, taxiY.position[1], i === 1 ? -51.4 : -54.6] }, { time: T, position: [[40, -44, 44][i]!, taxiY.position[1], i === 1 ? -51.4 : -54.6] }], `taxi-${i}`)),
    ...walkers.map(([e, x, z, p], i) => line(e, [{ time: 0, position: [x, 0, z] }, { time: T, position: [x, 0, z + p * T] }], `passer-${i}`)),
    ...walkers.map(([e, , , p], i) => ({ id: `passer-clip-${i}`, type: 'clip', entity: e, items: [{ time: 0, clip: 'walk', speed: Number((Math.abs(p) / 1.4).toFixed(2)) }] })),
    { id: 'title', type: 'text', entity: title, items: [{ time: 1.6, seconds: 4.4, text: 'Tunis\nAn evening after the rain' }] },
    { id: 'words', type: 'text', entity: words, speaker: who, items: [
      { time: 7.9, seconds: 2, who: 'youssef', text: 'You said we were going home.' }, { time: 10.2, seconds: 1.3, who: 'rania', text: 'We are.' }, { time: 11.8, seconds: 2.8, who: 'youssef', text: "We're walking in the opposite direction." },
      { time: 15.7, seconds: 2.3, who: 'rania', text: 'I need to check something.' }, { time: 18.4, seconds: 3, who: 'youssef', text: 'You always need to check something.' }] },
    { id: 'look', type: 'look', keys: [{ time: 0, fade: 1 }, { time: 1.4, fade: 0 }, { time: T, fade: 0 }] },
  ] } as JsonObject);

  // the second film: the puddle
  const h = 1.76, B = 36.4;
  await call('cinematic.create', { id: 'reflection', scene: S, seconds: B, skippable: true, skipHint: skip, bars: 0.2, tracks: [
    { id: 'camera', type: 'camera', view: '3d', shots: [
      { time: 0, keys: [{ time: 0, eye: [3.6, 1.0, 42.2], target: [0.8, 1.5, 37.6], fovY: 44 }, { time: 2.6, eye: [3.3, 0.95, 41.8], target: [0.8, 1.35, 37.6], fovY: 44 }, { time: 5, eye: [2.9, 0.8, 41.2], target: [0.3, 0.1, 34.6], fovY: 44 }] },
      { time: 5, keys: [{ time: 0, eye: [0.35, 1.45, 37.3], target: [0.3, 0, 33.6], fovY: 46 }, { time: 6, eye: [0.3, 1.15, 36.6], target: [0.3, 0, 33.5], fovY: 38 }] },
      { time: 11, keys: [{ time: 0, eye: [0.75, 1.38, 36.2], target: [1.45, 1.52, 37.5], fovY: 30 }, { time: 5, eye: [0.95, 1.42, 36.4], target: [1.45, 1.54, 37.5], fovY: 26 }] },
      { time: 16, keys: [{ time: 0, eye: [2.6, 0.8, 31.6], target: [0.6, 1.1, 37.4], fovY: 36 }, { time: 8, eye: [-1.7, 1.05, 32.2], target: [-0.1, 1.3, 37.6], fovY: 30 }] },
      { time: 24, shake: { strength: 0.03, speed: 6 }, keys: [{ time: 0, eye: [-1.3, 0.55, 41.6], target: [0.4, 0.35, 36], fovY: 50 }, { time: 6, eye: [-0.9, 0.75, 42.3], target: [0.3, 0.55, 36], fovY: 50 }] },
      { time: 30, shake: { strength: 0.06, speed: 12 }, keys: [{ time: 0, eye: [0.2, 1.4, 35.6], target: [0.5, 1.45, 37.6], fovY: 42 }, { time: 3.4, eye: [0.3, 1.45, 35.9], target: [0.6, 1.45, 37.7], fovY: 36 }] },
    ] },
    { id: 'youssef', type: 'move', entity: hero, keys: [{ time: 0, position: [-1.2, 0, 41.2], rotation: [0, -0.25, 0] }, { time: 2.6, position: [-1.2, 0, 41.2], rotation: [0, -0.35, 0] }, { time: 4.9, position: [-0.35, 0, 37.7], rotation: [0, -0.2, 0] }, { time: 30.4, position: [-0.35, 0, 37.7], rotation: [0, -0.2, 0] }, { time: 31.2, position: [-0.1, 0, 37.7], rotation: [0, -1.1, 0] }] },
    line(rania, [{ time: 0, position: [1.45, 0, 37.6], rotation: [0, 0.35, 0] }, { time: 30, position: [1.45, 0, 37.6], rotation: [0, 0.2, 0] }, { time: 30.6, position: [1.3, 0, 37.6], rotation: [0, 1, 0] }], 'rania'),
    { id: 'clips-y', type: 'clip', entity: hero, items: [{ time: 0, clip: 'calm' }, { time: 2.5, clip: 'walk', speed: 1.05, blend: 0.3 }, { time: 4.8, clip: 'calm', blend: 0.4 }, { time: 24, clip: 'idle', blend: 0.3 }] },
    { id: 'clips-r', type: 'clip', entity: rania, items: [{ time: 0, clip: 'idle' }, { time: 16, clip: 'look', blend: 0.5 }, { time: 30.3, clip: 'talk', speed: 1.5, blend: 0.2 }] },
    { id: 'words', type: 'text', entity: words, speaker: who, items: [
      { time: 0.4, seconds: 1.6, who: 'rania', text: 'Youssef. Come here.' }, { time: 2.2, seconds: 0.9, who: 'youssef', text: 'No.' }, { time: 3.4, seconds: 1.4, who: 'rania', text: 'Just look.' },
      { time: 7, seconds: 2.8, who: 'youssef', text: 'Is this... a reflection?' }, { time: 12.4, seconds: 1.8, who: 'rania', text: "I don't know." }, { time: 19.6, seconds: 2.6, who: 'youssef', text: 'Great. Very reassuring.' }, { time: 30.5, seconds: 1.8, who: 'rania', text: 'Move!' }] },
    // the people in the water turn round to the two, although nobody stands on the street
    ...elders.map((e, i) => { const from = Y + ((i * 9 - 16) * Y) / 180; return { id: `elder-${i}`, type: 'move', entity: e, keys: [{ time: 0, rotation: [0, from, 0] }, { time: 6.4 + i * 0.35, rotation: [0, from, 0] }, { time: 8.3 + i * 0.35, rotation: [0, [0.12, -0.15, 0.02, -0.3, 0.3][i]!, 0] }] }; }),
    ...drops.map((d, i) => { const x = 0.3 + 2.2 * Math.sin(i * 2.4) * (0.35 + (i % 3) * 0.3), z = P + 0.6 + 1.7 * Math.cos(i * 2.4), t = 16.4 + i * 0.35; const keys: JsonObject[] = []; for (let k = 0; k < 3; k++) keys.push({ time: t + k * 2.6, position: [x, -0.1, z] }, { time: t + k * 2.6 + 2.5, position: [x, 3.4 + (i % 3), z] }, { time: t + k * 2.6 + 2.55, position: [x, -1, z] }); return { id: `drop-${i}`, type: 'move', entity: d, keys }; }),
    ...cracks.map((c, i) => ({ id: `crack-${i}`, type: 'move', entity: c, interpolation: 'step', keys: [{ time: 0, position: crackAt[i]! }, { time: 24.3 + i * 0.5, position: [crackAt[i]![0], 0.012, crackAt[i]![2]] }] })),
    { id: 'crack-light', type: 'move', entity: crackLight, keys: [{ time: 24.2, position: [0, -6, P + 4.4] }, { time: 26.5, position: [0.1, 0.5, P + 4.4] }] },
    { id: 'events', type: 'event', items: [{ time: 5, type: 'event', name: 'quiet' }, { time: 16.2, type: 'event', name: 'rise' }, { time: B - 0.1, type: 'event', name: 'stop' }] },
    { id: 'sounds', type: 'sound', items: [{ time: 5.2, sound: 'drone', volume: 0.5 }, { time: 9, sound: 'toll', volume: 0.35 }, { time: 16.2, sound: 'wake', volume: 0.7 }, { time: 19, sound: 'wake', volume: 0.5 }, { time: 23.8, sound: 'break', volume: 0.8 }, { time: 25.6, sound: 'break', volume: 1 }, { time: 27.6, sound: 'drone', volume: 0.9 }, { time: 30, sound: 'break', volume: 1 }, { time: 33.3, sound: 'slam', volume: 1 }] },
    { id: 'look', type: 'look', keys: [{ time: 0, fade: 0 }, { time: 33.3, fade: 0 }, { time: 33.4, fade: 1 }, { time: B, fade: 1 }] },
  ] } as JsonObject);
  void h;
  await call('look.set', { scene: S, look: { preset: 'modern', output: 'pixels', lines: 540, glow: 1.0, glowThreshold: 0.62, glowSize: 0.05, vignette: 0.34, grain: 0.07, fog: true } });
  await call('scene.update', { id: S, environment: { clearColor: '#2a1f40', fogColor: '#43305a', fogNear: 22, fogFar: 190, wet: { height: 0, strength: 0.8, puddles: 0.45, streaks: 0.6, ripples: 0.1 } } });
  into.scene = 'main';
}
