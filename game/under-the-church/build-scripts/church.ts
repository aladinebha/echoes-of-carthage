/** node church.ts <new folder>: the church, the vaults and the caves, to walk through. EYES="scene:x,y,z,tx,ty,tz,fov …" shows only views */
import '../echo6/big.ts'; import { mkdirSync, readFileSync } from 'node:fs';
import type { JsonObject } from '/root/retro32/commands/src/index.ts'; import { makeSession } from '/root/retro32/commands/src/index.ts'; import { createHost } from '/root/retro32/tools/src/headless/host.ts';
import { b64, W, type Call } from '../echo6/stage.ts';
const folder = process.argv[2] as string; mkdirSync(folder, { recursive: true });
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } }), session = makeSession('me', ['read', 'edit', 'run']); (host.dispatcher as any).opts = { ...(host.dispatcher as any).opts, maxResultChars: 2e7 };
const call: Call = (m, p: JsonObject = {}) => host.dispatcher.execute(m, p, session);
const G = `${W}/g7`, P = JSON.parse(readFileSync(`${G}/places.json`, 'utf8')); let S = 'main';
const SKIN: Record<string, JsonObject> = { limestone: { relief: 0.7, gloss: 0.3 }, plaster: { relief: 0.25, gloss: 0.15 }, floor: { relief: 0.15, gloss: 0.8 }, slabs: { relief: 0.8, gloss: 0.4 }, rock: { relief: 0.6, gloss: 0.4 }, wood: { relief: 0.5, gloss: 0.45 }, gold: { relief: 0.5, gloss: 0.8, metal: 0.8 }, metal: { relief: 0.3, gloss: 0.7, metal: 0.8 }, names: { relief: 0.6, gloss: 0.2 }, glass: { glow: 't-glass', glowStrength: 0.9 }, dark: { unlit: true } };
const look = (m: string, more: JsonObject = {}): JsonObject => ({ ...(m === 'dark' ? {} : { texture: `t-${m}` }), ...SKIN[m], ...more });
const add = async (name: string, components: JsonObject, parent?: number): Promise<number> => Number((await call('entity.create', { scene: S, name, components, ...(parent ? { parent } : {}) })).id);
const set = (entity: number, name: string, value: JsonObject, replace = false) => call('component.set', { scene: S, entity, name, value, ...(replace ? { replace } : {}) });
const all = async (): Promise<any[]> => { const r = (await call('scene.get', { id: S })) as any; return (r.scene ?? r).entities; };
const full = async (id: number): Promise<any> => { const r = (await call('entity.get', { scene: S, id })) as any; return r.entity ?? r.entities?.[0] ?? r; };
const box = (name: string, position: number[], scale: number[], m: string, more: JsonObject = {}, parent?: number) => add(name, { Transform3D: { position, scale }, MeshRenderer: { mesh: 'box', ...look(m, more) } }, parent);
const lamp = (name: string, position: number[], color: string, range: number, intensity: number, parent?: number) => add(name, { Transform3D: { position }, Light: { kind: 'lamp', color, range, intensity } }, parent);
const room = async (name: string, more: (m: string) => JsonObject = () => ({}), solid = true, called = name): Promise<void> => {
  const r = JSON.parse(readFileSync(`${G}/${name}.json`, 'utf8'));
  for (const m of r.made) await add(`${called[0]!.toUpperCase()}${called.slice(1)} ${m}`, { Transform3D: { position: [0, 0, 0] }, MeshRenderer: { mesh: `${name}-${m}`, ...look(m, more(m)) } });
  if (solid) for (const [i, [x, y, z, a, b, c]] of r.solid.entries()) await add(`${called} wall ${i + 1}`, { Transform3D: { position: [x, y, z] }, Collider3D: { shape: 'box', size: [a, b, c] } });
};
const views = (process.env.EYES ?? '').split(' ').filter(Boolean).map((v) => v.split(':') as [string, string]);
const camera = async (eye: number, lookOffset: number[], fovY: number, name: string): Promise<void> => {
  const cam = (await all()).find((e) => e.components.includes('Camera3D')).id as number, mine = views.filter(([s]) => s === S); await call('entity.update', { scene: S, id: cam, name: 'Camera' });
  if (mine.length) await call('cinematic.create', { id: `${name}-views`, scene: S, seconds: 60, opens: true, tracks: [{ id: 'c', type: 'camera', view: '3d', shots: mine.map(([, e], i) => { const [x, y, z, a, b, c, f] = e.split(',').map(Number) as number[]; return { time: i * 2, keys: [{ time: 0, eye: [x, y, z], target: [a, b, c], fovY: f ?? 55 }] }; }) }] } as JsonObject);
  await set(cam, 'Camera3D', { near: 0.12, far: 160, fovY, ...(mine.length ? {} : { follow: eye, offset: [0.4, 1.6, 3.6], lookOffset }) });
};
const words = () => add('Words', { Transform2D: { position: [480, 500], scale: [2, 2] }, Text2D: { atlas: 'letters', align: 'center', valign: 'middle', space: 'screen', shadow: '#0a0818', text: ' ', tint: '#ffffff' } });
const sun = async (value: JsonObject): Promise<void> => { const s = (await all()).find((e) => e.components.includes('Light') && e.name !== 'x'); await set(s.id, 'Light', { kind: 'sun', direction: [0.3, -0.9, 0.3], ...value }); };
try {
  await call('project.create', { id: 'echoes-church', name: 'Echoes of Carthage: under the church', kind: 'hybrid' });
  await call('project.update', { settings: { render2d: { virtualWidth: 960, virtualHeight: 540, displayAspect: 'square', scaling: 'fit' }, render3d: { internalWidth: 1280, internalHeight: 720 }, input: { actions: { move: { axis: { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'] }, gamepad: ['LeftStick', 'DPad'] }, faster: { keys: ['ShiftLeft', 'KeyK'], gamepad: ['B'] }, use: { keys: ['KeyE', 'Space', 'Enter'], gamepad: ['A'] }, look: null, jump: null, action: null, interact: null, attack: null } } } } as JsonObject);
  for (const [id, source] of [['box', 'cube'], ['round', 'cylinder'], ['ball', 'sphere']] as const) await call('asset.add', { id, kind: 'mesh', source: `builtin:${source}` });
  for (const [id, source] of [['motes', 'particles'], ['letters', 'letters']] as const) await call('asset.add', { id, kind: 'atlas', source: `builtin:${source}` });
  await call('asset.add', { id: 'plane', kind: 'mesh', source: 'builtin:plane' });
  for (const t of ['limestone', 'plaster', 'floor', 'slabs', 'rock', 'wood', 'gold', 'glass', 'names', 'metal', 'water']) await call('sprite.import', { id: `t-${t}`, data: b64(`${G}/${t}.png`), kind: 'texture' });
  await call('sprite.import', { id: 'pool', data: b64(`${G}/pool.png`), kind: 'texture' });
  for (const n of ['church', 'vaults', 'caves']) for (const m of JSON.parse(readFileSync(`${G}/${n}.json`, 'utf8')).made) await call('model.import', { id: `${n}-${m}`, file: `${n}-${m}.glb`, data: b64(`${G}/${n}-${m}.glb`) });
  for (const [id, type, start, about] of [['busy', 'number', 0, 'More than 0 while he stands still for something'], ['bench', 'bool', false, 'Rania has moved the bench'], ['down', 'bool', false, 'The low door is open'], ['lamp', 'bool', false, 'He carries the lamp'], ['gate_1', 'bool', false, 'The left channel is open'], ['gate_2', 'bool', true, 'The channel in the middle is open'], ['gate_3', 'bool', false, 'The right channel is open'], ['spring', 'bool', false, 'The water has run, and the way on is open']] as const) await call('variable.set', { id, type, start, label: about } as never);
  for (const [name, text] of Object.entries({ walk: 'Arrow keys or WASD: walk     Shift: faster', ask: 'E: call her in the water', moved: 'It scrapes over the floor, far left in front.', heavy: 'It does not move. Not from this side.', push: 'E: push the bench away', open: 'E: open the door', take: 'E: take the lamp', raise: 'E: raise the stone', close: 'E: let the stone down', dry: 'All three are dry.', shut: 'A stone stands in the way. Water has worn its foot.', pool: 'The rim is too high to drink from.', end: 'The ladder comes later.     E: back to the church' })) await call('text.set', { name, text } as JsonObject);
  for (const [id, preset, more] of [['step', 'step', { pitch: 0.85 }], ['air', 'wind', {}], ['under', 'calm', {}], ['scrape', 'explosion', { pitch: 0.55 }], ['creak', 'door', { pitch: 0.6 }], ['knock', 'hit', { pitch: 0.5 }], ['drop', 'splash', { pitch: 1.3 }], ['spark', 'click', {}], ['spring', 'splash', { pitch: 0.6 }], ['deep', 'mystery', {}]] as const) await call('sound.make', { id, preset, ...more } as JsonObject);
  for (const f of ['walker', 'church', 'below']) await call('script.write', { path: `scripts/${f}.ts`, asset: f, source: readFileSync(new URL(`game/${f}.ts`, import.meta.url), 'utf8') });

  // -- the church
  await room('church');
  await sun({ color: '#33324e', ambient: '#3a3854', ground: '#35292a' });
  await call('look.set', { scene: S, look: { preset: 'modern', output: 'pixels', lines: 720, glow: 0.8, glowThreshold: 0.85, glowSize: 0.05, vignette: 0.35, grain: 0.04, fog: true } });
  await call('scene.update', { id: S, environment: { clearColor: '#08070c', fogColor: '#2c2838', fogNear: 18, fogFar: 120, haze: 0.5, wet: { height: 0.98, strength: 0, puddles: 0, streaks: 0, ripples: 0.15 } } } as never);
  await box('Bench at the door', [-7.3, 0, -31.35], [1, 1, 1], 'wood', { visible: true }).then(async (b) => {
    await set(b, 'MeshRenderer', { mesh: 'box', ...look('wood') }); await set(b, 'Transform3D', { position: [-7.3, 0.45, -31.3], scale: [2.1, 0.08, 0.5] }); await set(b, 'Collider3D', { shape: 'box', size: [2.1, 1.2, 0.55] });
    await box('Back of the bench', [0, 6.2, -0.46], [1, 5.5, 0.09], 'wood', {}, b); for (const sd of [-1, 1]) await box(`Side of the bench ${sd}`, [sd * 0.48, 0.6, 0], [0.035, 12, 1], 'wood', {}, b);
  });
  const hinge = await add('Hinge', { Transform3D: { position: [-8.12, 0, -32.2] } }); await box('Leaf of the door', [0.83, 1.5, 0], [1.66, 3, 0.09], 'wood', {}, hinge); await box('Ring of the door', [1.4, 1.15, 0.07], [0.14, 0.14, 0.05], 'metal', {}, hinge);
  await add('Closed door', { Transform3D: { position: [-7.3, 1.4, -32.15] }, Collider3D: { shape: 'box', size: [1.8, 2.8, 0.3] } });
  await add('At the low door', { Transform3D: { position: [-6.0, 0.06, -28.6] } });
  // light: candles, three rings under the vault, the apse, and the basin
  const flame = async (n: string, x: number, y: number, z: number, light = true): Promise<void> => { await add(`Flame ${n}`, { Transform3D: { position: [x, y, z], scale: [0.05, 0.12, 0.05] }, MeshRenderer: { mesh: 'ball', tint: '#ffd890', unlit: true } }); if (light) await lamp(`Light of candle ${n}`, [x, y + 0.15, z], '#ffa850', 6, 0.7); };
  await flame('1', -2.6, 1.72, -28.6); await flame('2', 2.6, 1.72, -28.6); await flame('3', -1, 2.3, -33.8, false); await flame('4', 1, 2.3, -33.8, false);
  await lamp('Light of the apse', [0, 5.2, -33], '#ffb860', 11, 0.75);
  for (const [i, z] of [-6, -16, -25].entries()) {
    const ring = await add(`Ring ${i + 1}`, { Transform3D: { position: [0, 6.4, z] } }); for (let k = 0; k < 12; k++) { const a = (k / 12) * 2 * Math.PI, [x, y] = [Math.cos(a) * 1.15, Math.sin(a) * 1.15]; await box(`Iron ${i + 1} ${k + 1}`, [x, 0, y], [0.09, 0.07, 0.62], 'metal', {}, ring).then((e) => set(e, 'Transform3D', { position: [x, 0, y], scale: [0.06, 0.07, 0.62], rotation: [0, Number(Math.sin(-a / 2).toFixed(4)), 0, Number(Math.cos(-a / 2).toFixed(4))] })); await add(`Small flame ${i + 1} ${k + 1}`, { Transform3D: { position: [x, 0.14, y], scale: [0.04, 0.1, 0.04] }, MeshRenderer: { mesh: 'ball', tint: '#ffd890', unlit: true } }, ring); }
    for (const [x, y] of [[1.1, 0], [-1.1, 0]]) await box(`Chain ${i + 1} ${x}`, [x! / 2, 1.9, y!], [0.025, 4, 0.025], 'metal', {}, ring); await lamp(`Light of ring ${i + 1}`, [0, -0.5, 0], '#ffb060', 13, 0.95, ring);
  }
  await lamp('Light by the low door', [-7.3, 3.1, -30.2], '#ffa850', 6, 0.95); await box('Lantern by the low door', [-7.3, 3.45, -31.75], [0.16, 0.24, 0.16], 'metal', { glow: 't-gold', glowStrength: 2 });
  for (const [i, [x, z]] of [[-7.4, -4], [7.4, -12], [-7.4, -18], [7.4, -26]].entries()) await lamp(`Light of the windows ${i + 1}`, [x!, 3.4, z!], '#7c80e0', 9, 0.6);
  // the basin, and the other church in it: warm, in the evening sun
  await add('Basin water', { Transform3D: { position: [0, 0.985, -5.5], scale: [1.6, 1, 1.6] }, MeshRenderer: { mesh: 'plane', texture: 'pool', textureScale: 1.6, otherSide: 'window' } });
  await lamp('Light out of the basin', [0, 1.35, -5.5], '#ffc88a', 4.5, 0.6);
  await room('church', (m) => ({ otherSide: 'part', ...(m === 'glass' ? { glowStrength: 1.6 } : { tint: '#ffe6c0', glow: `t-${m === 'dark' ? 'plaster' : m}`, glowStrength: 0.42 }) }), false, 'other church');
  const rania = Number((await call('model.import', { id: 'rania', name: 'Rania in the water', file: 'rania.glb', data: b64(`${W}/stand/rania-moves.glb`), pictures: { 0: b64(`${W}/game/rania.png`) }, scene: S, height: 1.68, position: [0.05, 0, -6.55], facing: 180 })).entity);
  for (const q of (await all()).filter((q) => q.parent === rania && q.components.includes('MeshRenderer'))) await set(q.id, 'MeshRenderer', { ...(await full(q.id)).components.MeshRenderer, otherSide: 'part', tint: '#fff0dc' });
  { const a = (await full(rania)).components.AnimationPlayer; await set(rania, 'AnimationPlayer', { ...a, clip: 'look', clips: { look: a.clips.look, talk: a.clips.talk, walk: a.clips.walk } }, true); }
  const hero = Number((await call('model.import', { id: 'youssef', name: 'Youssef', file: 'youssef.glb', data: b64(`${W}/stand/youssef-moves.glb`), pictures: { 0: b64(`${W}/game/youssef.png`) }, scene: S, player: true, camera: false, height: 1.76, position: [0.3, 0.06, 1.2] })).entity);
  { const a = (await full(hero)).components.AnimationPlayer; await set(hero, 'AnimationPlayer', { ...a, clip: 'calm', clips: { calm: a.clips.calm, walk: a.clips.walk, run: a.clips.run } }, true); }
  await set(hero, 'Script', { script: 'walker' });
  await add('Dust', { Transform3D: { position: [0, 4, -14] }, ParticleEmitter: { atlas: 'motes', frame: 0, rate: 7, life: [8, 13], speed: [0.02, 0.09], direction: [0, -1, 0], spread: 180, area: [9, 6, 26], size: [0.02, 0.05], color: '#ffe0a850', colorEnd: '#ffe0a800' } } as JsonObject);
  const eye = await add('Eye', { Transform3D: { position: [0.3, 0.06, 1.2] }, Script: { script: 'church' } }); await words(); await camera(eye, [0, 1.5, -1], 58, 'church');
  const ids: number[] = [hero]; for (let i = 0; i < ids.length; i++) ids.push(...(await all()).filter((e) => e.parent === ids[i]).map((e) => e.id)); const copy = []; for (const id of ids) copy.push(await full(id));

  // -- below it
  await call('scene.create', { id: 'below', name: 'Under the church' } as JsonObject); S = 'below';
  if (!(await all()).some((e) => e.components.includes('Camera3D'))) await add('Camera', { Transform3D: { position: [0, 2, 2] }, Camera3D: {} }); if (!(await all()).some((e) => e.components.includes('Light'))) await add('Sun', { Transform3D: { position: [0, 0, 0] }, Light: { kind: 'sun', direction: [0.3, -0.9, 0.3] } });
  await room('vaults'); await room('caves');
  await sun({ color: '#1c1c28', ambient: '#35323c', ground: '#2c3238' });
  await call('look.set', { scene: S, look: { preset: 'modern', output: 'pixels', lines: 720, glow: 0.9, glowThreshold: 0.7, glowSize: 0.06, vignette: 0.45, grain: 0.05, fog: true } });
  const { Y, Y2 } = P;
  await call('scene.update', { id: S, environment: { clearColor: '#030304', fogColor: '#0b0c10', fogNear: 8, fogFar: 46, haze: 0.4, wet: { height: Number(Y2.toFixed(2)), strength: 0.75, puddles: 0.3, streaks: 0.3, ripples: 0 } } } as never);
  await call('entity.insert', { scene: S, entities: copy } as JsonObject); const h2 = (await all()).find((e) => e.name === 'Youssef').id as number; await set(h2, 'Transform3D', { ...(await full(h2)).components.Transform3D, position: [0, 0.06, 0.6] });
  await add('From the church', { Transform3D: { position: [0, 0.06, 0.6] } });
  await lamp('Light from the church', [0, 1.9, 1.2], '#ffb868', 7, 1);
  // the lamp: on the first pillar, then in his hand
  const oil = async (name: string, at: number[], parent?: number, size = 1): Promise<void> => { const e = await add(name, { Transform3D: { position: at, scale: [0.11 * size, 0.17 * size, 0.11 * size] }, MeshRenderer: { mesh: 'round', tint: '#ffca78', unlit: true } }, parent); void e; };
  await box('Shelf of the lamp', [1.35, Y + 1.22, -8.6], [0.32, 0.06, 0.3], 'limestone'); await oil('Lamp on the pillar', [1.35, Y + 1.34, -8.6]);
  const hand = (await all()).find((e) => e.name === 'RightHand')?.id as number; await oil('Lamp in his hand', [0, 0.12, 0.02], hand, 0.62);
  await lamp('Light of the lamp', [1.05, Y + 1.55, -8.6], '#ffb25c', 9.5, 1.1);
  for (const [i, [x, z]] of [[3.6, -11.5], [-3.6, -14], [3.6, -19], [0, -26]].entries()) await lamp(`Faint light in the vaults ${i + 1}`, [x!, Y + 2.2, z!], '#8c88a0', 6.5, 0.55);
  // the spring
  const wet = (name: string, position: number[], scale: number[], mesh = 'box', more: JsonObject = {}) => add(name, { Transform3D: { position, scale }, MeshRenderer: { mesh, texture: 't-water', glow: 't-water', glowStrength: 1.1, gloss: 0.9, ...more } });
  const { SZ, ZL, ZB, EX, S1, QZ, RIM } = P;
  await wet('Water of the spring', [0, Y2 + 0.76, SZ], [2.36, 0.03, 2.36], 'round'); await wet('Water from the rock', [0, Y2 + 1.36, S1 + 2.16], [0.3, 1, 0.05], 'box', { visible: false });
  await wet('Water over the lip', [0, Y2 + 0.5, SZ + 1.47], [0.42, 0.9, 0.06], 'box', { visible: false }); await wet('Water along the wall', [0, Y2 + 0.05, ZL], [7.4, 0.07, 0.46], 'box', { visible: false });
  for (const [i, x] of [-3.5, 0, 3.5].entries()) {
    await wet(`Water ${i + 1}`, [x, Y2 + 0.055, (ZL + ZB) / 2], [0.46, 0.07, 1], 'box', { visible: false }); await wet(`Bowl ${i + 1}`, [x, Y2 + 0.2, ZB], [1.66, 0.03, 1.66], 'round', { visible: false }); await lamp(`Light of bowl ${i + 1}`, [x, Y2 + 0.9, ZB], '#6fd8dc', 6.5, 0);
    await box(`Gate ${i + 1}`, [x, Y2 + 0.42, ZL + 1.66], [0.82, 0.84, 0.1], 'slabs');
  }
  await lamp('Light of the spring', [0, Y2 + 1.7, SZ + 0.5], '#74dce0', 9, 0.35);
  await box('Stone in the way', [EX, Y2 + 1.1, S1 + 0.3], [1.72, 2.24, 0.34], 'slabs').then((e) => set(e, 'Collider3D', { shape: 'box', size: [1.72, 2.24, 0.34] }));
  await lamp('Faint light before the way on', [EX, Y2 + 2.4, S1 + 2.2], '#8c88a0', 5.5, 0.6);
  await lamp('Faint light before the cell', [EX, Y2 + 1.95, P.P0 + 1.6], '#a89078', 4.5, 0.6); await lamp('Faint light before the pool', [EX, Y2 + 1.95, P.Q0 + 1.8], '#6fb8c0', 4.5, 0.6);
  // the cell
  await oil('Lamp on the table', [EX + 2.05, Y2 + 0.82, P.P1 + 3.7], undefined, 0.8); await lamp('Light of the cell', [EX + 1.8, Y2 + 1.25, P.P1 + 3.7], '#ffb25c', 6.5, 1.5);
  // the pool: the light comes out of the water
  await wet('Water of the pool', [EX, Y2 + RIM - 0.22, QZ], [6.1, 0.03, 6.1], 'round', { textureScale: 3, glowStrength: 1.5 }); await lamp('Light of the pool', [EX, Y2 + 2.3, QZ], '#6fd8dc', 14, 2); await lamp('Light over the pool', [EX, Y2 + 6, QZ - 1], '#4ea8c0', 13, 0.9);
  await add('Mist over the pool', { Transform3D: { position: [EX, Y2 + 1.6, QZ] }, ParticleEmitter: { atlas: 'motes', frame: 0, rate: 5, life: [5, 9], speed: [0.05, 0.18], direction: [0, 1, 0], spread: 50, area: [5, 0.2, 5], size: [0.5, 1.3], color: '#a0e8ec14', colorEnd: '#a0e8ec00' } } as JsonObject);
  await lamp('Faint light at the ladder', [P.LX, Y2 + 3, P.LZ + 1.2], '#c89858', 6, 0.9);
  const eye2 = await add('Eye', { Transform3D: { position: [0, 0.06, 0.6] }, Script: { script: 'below' } }); await words(); await camera(eye2, [0, 1.25, 0], 58, 'below');
  await call('project.update', { publish: { by: 'returnzerohub', about: 'The only lit door leads into the church, and from there down: the vaults, and the caves with one spring and three channels.' } } as JsonObject);
  await call('project.save', {}); console.log(JSON.stringify(await call('project.validate', {})).slice(0, 700), 'things', (await all()).length);
} catch (e: any) { console.log(e?.message ?? e, JSON.stringify(e?.data ?? e?.details ?? '').slice(0, 1500)); } finally { await host.close(); } process.exit(0);
