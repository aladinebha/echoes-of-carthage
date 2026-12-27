/** Builds the first scene into a folder and tries it: node build.ts <new project folder> */
import { mkdirSync, readFileSync } from 'node:fs';
import { type JsonObject, makeSession } from '/root/retro32/commands/src/index.ts';
import { createHost } from '/root/retro32/tools/src/headless/host.ts';
import { assets, b64, put, W, type Call } from './stage.ts';
import { city, cityAssets } from './city.ts';
export async function build(folder: string): Promise<{ call: Call; hero: number; close: () => Promise<void> }> {
  mkdirSync(folder, { recursive: true });
  const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } });
  const session = makeSession('me', ['read', 'edit', 'run']);
  const call: Call = (m, p: JsonObject = {}) => host.dispatcher.execute(m, p, session);
  const add = async (name: string, components: JsonObject, parent?: number): Promise<number> => Number((await call('entity.create', { scene: 'main', name, components, ...(parent ? { parent } : {}) })).id);
  const set = (entity: number, name: string, value: JsonObject) => call('component.set', { scene: 'main', entity, name, value });
  await call('project.create', { id: 'echoes-chapter-1', name: 'Echoes of Carthage: chapter 1', kind: 'hybrid' });
  await call('project.update', { settings: { render2d: { virtualWidth: 960, virtualHeight: 540, displayAspect: 'square', scaling: 'fit' }, render3d: { internalWidth: 1280, internalHeight: 720 }, input: { actions: { move: { axis: { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'] }, gamepad: ['LeftStick', 'DPad'] }, attack: { keys: ['Space', 'KeyJ', 'Enter'], gamepad: ['X', 'A'] }, step: { keys: ['ShiftLeft', 'KeyK', 'KeyL'], gamepad: ['B'] }, notebook: { keys: ['KeyN'], gamepad: ['Y'] }, look: null, jump: null, action: null, interact: null } } } }).catch(async (e) => { console.log('input', e.message, JSON.stringify(((await call('project.get', {})) as any).project?.settings ?? {})); throw e; });
  await assets(call); await cityAssets(call);
  for (const n of ['sign', 'puddle']) await call('sprite.import', { id: n, data: b64(`${W}/game/${n === 'sign' ? 'sign-a' : n}.png`), kind: 'texture' });
  await call('sprite.import', { id: 'sign-glow', data: b64(`${W}/game/sign.png`), kind: 'texture' });
  await call('sprite.import', { id: 'silt-glow', data: b64(`${W}/game/silt-glow.png`), kind: 'texture' });
  await call('asset.add', { id: 'plane', kind: 'mesh', source: 'builtin:plane' });
  await call('asset.add', { id: 'motes', kind: 'atlas', source: 'builtin:particles' });
  await call('asset.add', { id: 'letters', kind: 'atlas', source: 'builtin:letters' });
  for (const [id, preset, more] of [['step', 'step', { pitch: 0.8 }], ['slash', 'slash', { pitch: 0.6, length: 1.3 }], ['thud', 'hit', { pitch: 0.7, length: 1.5 }], ['clang', 'clash', { pitch: 0.8 }], ['take', 'clash', { pitch: 1.1 }], ['hurt', 'hurt', { pitch: 0.7 }], ['rush', 'jump', { pitch: 0.4, volume: 0.4 }], ['grunt', 'talk-low', { volume: 0.5 }], ['wake', 'splash', { pitch: 0.5, length: 2.2 }], ['slam', 'explosion', { pitch: 0.8, length: 0.6 }], ['stomp', 'land', { pitch: 0.6, length: 1.6 }], ['growl', 'door', { pitch: 0.7, length: 0.8 }], ['sink', 'splash', { pitch: 0.4, length: 3 }], ['toll', 'bell', { pitch: 0.5, length: 2 }], ['mystery', 'mystery', {}], ['battle', 'battle', {}], ['night', 'wind', {}]] as const) await call('sound.make', { id, preset, ...more } as JsonObject);
  // Youssef and his bar
  const y = await call('model.import', { id: 'youssef', name: 'Youssef', file: 'youssef.glb', data: b64(`${W}/hero3-moves.glb`), pictures: { 0: b64(`${W}/game/youssef.png`) }, scene: 'main', player: true, camera: false, height: 1.76, position: [0.4, 0, 1] });
  const hero = Number(y.entity);
  await call('model.import', { id: 'bar', file: 'bar.glb', data: b64(`${W}/bar.glb`), pictures: { 0: b64(`${W}/game/bar.png`) } });
  const grip = JSON.parse(readFileSync(`${W}/hero3-moves.json`, 'utf8'));
  const held = Number((await call('skeleton.attach', { scene: 'main', entity: hero, bone: 'RightHand', mesh: 'bar', name: 'Bar', position: grip.at })).id);
  await set(held, 'Transform3D', { position: grip.at, rotation: grip.turn });
  await set(held, 'MeshRenderer', { mesh: 'bar', texture: 'bar-image-0', visible: false });
  await set(held, 'Trail', { from: [0, 0, 0.5], to: [0, 0, 0.86], seconds: 0.24, color: '#a9c8ff', playing: false });
  for (const c of ['heavy', 'hit', 'dodge', 'pick']) await call('animation3D.setKeyframes', { scene: 'main', entity: hero, name: c, loop: false });
  // the Siltbound
  const s = await call('model.import', { id: 'silt', name: 'Siltbound', file: 'silt.glb', data: b64(`${W}/silt-moves.glb`), pictures: { 0: b64(`${W}/game/silt.png`) }, scene: 'main', height: 1.95, position: [0.6, 0, -23.6] });
  const foe = Number(s.entity);
  for (const c of ['slam', 'chop', 'hit', 'fall']) await call('animation3D.setKeyframes', { scene: 'main', entity: foe, name: c, loop: false });
  const scene = ((await call('scene.get', { id: 'main' })) as any).scene ?? (await call('scene.get', { id: 'main' }));
  for (const e of scene.entities) if (e.parent === foe && e.components.includes('MeshRenderer')) { const m = ((await call('component.get', { scene: 'main', entity: e.id, name: 'MeshRenderer' })) as any).value; await set(e.id, 'MeshRenderer', { ...m, glow: 'silt-glow', glowStrength: 0.8 }); console.log('silt glows'); }
  await add('Mask light', { Transform3D: { position: [0, 1.75, -0.55] }, Light: { kind: 'lamp', color: '#7db4ff', range: 4.5, intensity: 0 } }, foe);
  await add('Sky', { Transform3D: { position: [0, 0, -28], scale: [1000, 760, 1000] }, MeshRenderer: { mesh: 'ball', texture: 'sky', unlit: true, doubleSided: true } });
  await add('Paving', { Transform3D: { position: [0, -0.25, -20], scale: [18, 0.5, 720] }, MeshRenderer: { mesh: 'box', texture: 'stones', textureScale: 4.4, tint: '#a8a0c8' }, Collider3D: { shape: 'box', size: [18, 0.5, 720] } });
  await city(call, false, [[-43, -29]]);
  await put(call, 'gate', 'Old gate', { x: 6.4, z: -36, turn: -42 });
  // walls that nobody sees: the way down the street
  for (const [n, p, z] of [['Edge left', [-4.4, 1, -20], [0.4, 2, 60]], ['Edge right', [4.3, 1, -20], [0.4, 2, 60]], ['Edge back', [0, 1, 3.6], [10, 2, 0.4]], ['Edge front', [0, 1, -33.5], [10, 2, 0.4]]] as const) await add(n, { Transform3D: { position: [...p] }, Collider3D: { shape: 'box', size: [...z] } });
  // the open shaft with the bar
  await put(call, 'shaft', 'Open shaft', { x: 2.9, z: -19.6, turn: 20, down: 0.95 });
  await add('Shaft wall', { Transform3D: { position: [2.9, 0.25, -19.6] }, Collider3D: { shape: 'box', size: [2, 0.9, 2] } });
  await add('Bar at the shaft', { Transform3D: { position: [1.35, 0.06, -18.2], rotation: [-0.3, 0.55, 0.12, 0.75].map((v, _, a) => v / Math.hypot(...a)) }, MeshRenderer: { mesh: 'bar', texture: 'bar-image-0' } });
  await add('Second try', { Transform3D: { position: [0.4, 0, -17.5] } });
  await add('Fallen', { Transform3D: { position: [0.4, 0, -11.5] } });
  // the sign in the gate
  const a = (-42 * Math.PI) / 180, before = 1.5;
  await add('Sign', { Transform3D: { position: [6.1 + Math.sin(a) * before, 3.5, -36.2 + Math.cos(a) * before], rotation: [0, Math.sin(a / 2), 0, Math.cos(a / 2)], scale: [3.7, 3.7, 0.02] }, MeshRenderer: { mesh: 'box', texture: 'sign', tint: '#6078a8', glow: 'sign-glow', glowStrength: 0.1 } });
  await add('Sign light', { Transform3D: { position: [5.2, 3, -34.2] }, Light: { kind: 'lamp', color: '#4f8dff', range: 16, intensity: 0.2 } });
  await add('Drops', { Transform3D: { position: [0, 0.1, -40] }, ParticleEmitter: { atlas: 'motes', frame: 4, playing: false, rate: 0, life: [0.35, 0.8], speed: [2, 5], spread: 42, pull: [0, -11, 0], area: [1.3, 0, 1.3], size: [0.1, 0.05], color: '#b9c4f0c0', colorEnd: '#b9c4f000' } });
  await add('Sparks', { Transform3D: { position: [0, 0.1, -40] }, ParticleEmitter: { atlas: 'motes', frame: 0, playing: false, rate: 0, life: [0.15, 0.45], speed: [2, 5], spread: 70, pull: [0, -9, 0], size: [0.07, 0.02], color: '#cfe2ff', colorEnd: '#5b8cff00', blend: 'additive' } });
  await add('Mist', { Transform3D: { position: [0, 0.5, -24] }, ParticleEmitter: { atlas: 'motes', frame: 0, rate: 5, life: [7, 11], speed: [0.05, 0.25], direction: [1, 0, 0], spread: 60, area: [16, 0.3, 34], size: [3.2, 4.6], color: '#8a84c40e', colorEnd: '#8a84c400', warm: true } });
  // camera, words, light
  const eye = await add('Eye', { Transform3D: { position: [0.4, 0, 1] } });
  await add('Soft light', { Transform3D: { position: [1.4, 2.3, 1.8] }, Light: { kind: 'lamp', color: '#c9b6ff', range: 5, intensity: 0.55 } }, eye);
  await set(1, 'Camera3D', { follow: eye, offset: [0.6, 1.15, 3.3], lookOffset: [0.35, 1.18, -0.4], fovY: 52, near: 0.15, far: 900 });
  await call('entity.update', { scene: 'main', id: 1, name: 'Camera' }).catch((e) => console.log('camera name', e.message));
  await set(2, 'Light', { kind: 'sun', direction: [0.35, -0.75, 0.5], color: '#7f8bd0', ambient: '#4a4570' });
  await add('Words', { Transform2D: { position: [480, 484], scale: [2, 2] }, Text2D: { atlas: 'letters', text: ' ', align: 'center', valign: 'middle', space: 'screen', tint: '#e8e4ff', shadow: '#0a0818' } });
  for (const [name, text] of [['walk', 'Arrow keys or stick: walk'], ['take', 'Space: take the iron bar'], ['fight', 'Space: swing     Shift: step aside'], ['again', 'Space: once more'], ['alone', 'Rania?'], ['silence', 'The same street. Nobody is here.']]) await call('text.set', { name, text } as JsonObject).catch(async (e) => { console.log('text', e.message); throw e; });
  for (const [id, type, start] of [['beat', 'number', 0], ['foe', 'number', 3], ['hurts', 'number', 0], ['blow', 'number', 0], ['struck', 'number', 0], ['swing', 'number', 0], ['safe', 'bool', false]] as const) await call('variable.set', { id, type, start });
  for (const [f, e] of [['hero', hero], ['foe', foe], ['eye', eye]] as const) { await call('script.write', { path: `scripts/${f}.ts`, asset: f, source: readFileSync(new URL(`game/${f}.ts`, import.meta.url), 'utf8') }); await set(e, 'Script', { script: f }); }
  await call('look.set', { look: { preset: 'modern', output: 'pixels', lines: 720, glow: 1.0, glowThreshold: 0.62, glowSize: 0.05, vignette: 0.38, grain: 0.08, fog: true } });
  await call('scene.update', { id: 'main', environment: { clearColor: '#1c1838', fogColor: '#2a2350', fogNear: 18, fogFar: 1100, wet: { height: 0, strength: 0.85, puddles: 0.5, streaks: 0.6, ripples: 0.12 } } });
  return { call, hero, close: () => host.close() };
}
