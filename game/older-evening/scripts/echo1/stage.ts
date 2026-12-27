/** The street of the first scene: everything that stands, and its light. */
import { readFileSync } from 'node:fs';
import type { JsonObject } from '/root/retro32/commands/src/index.ts';
export type Call = (m: string, p?: JsonObject) => Promise<JsonObject>;
export const texOf: Record<string, string> = {};
export const into = { scene: 'main' };
export const W = '/home/user/meshy-work';
export const b64 = (f: string): string => readFileSync(f).toString('base64');
const yaw = (deg: number): number[] => { const h = (deg * Math.PI) / 360; return [0, Number(Math.sin(h).toFixed(5)), 0, Number(Math.cos(h).toFixed(5))]; };
/** half sizes of the models as they come */
const HALF: Record<string, [number, number, number]> = { house: [0.95, 0.95, 0.63], corner: [0.57, 0.95, 0.57], tower: [0.16, 0.95, 0.16], gate: [0.95, 0.71, 0.28], palm: [0.57, 0.95, 0.56], lamp: [0.38, 0.95, 0.17], tram: [0.95, 0.46, 0.22], shaft: [0.95, 0.56, 0.95], stall: [0.95, 0.95, 0.635], bench: [0.95, 0.483, 0.367], taxi: [0.95, 0.43, 0.506], elder: [0.33, 0.95, 0.24] };
/** the same houses and palms with a third of the triangles, for the long avenue */
for (const n of ['house', 'corner', 'palm']) HALF[`${n}-light`] = HALF[n] as [number, number, number];
const HIGH: Record<string, number> = { house: 14, corner: 14, tower: 27, gate: 8.4, palm: 9, lamp: 5, tram: 3.5, shaft: 1.42, stall: 2.5, bench: 0.95, taxi: 1.62, elder: 1.75 };
const GLOW: Record<string, number> = { house: 1.5, corner: 1.5, tower: 2.2, lamp: 2.4, tram: 1.3 };
for (const n of ['house', 'corner', 'palm']) { HIGH[`${n}-light`] = HIGH[n] as number; if (GLOW[n]) GLOW[`${n}-light`] = GLOW[n] as number; }
export async function assets(call: Call): Promise<void> {
  await call('asset.add', { id: 'box', kind: 'mesh', source: 'builtin:cube' });
  await call('asset.add', { id: 'ball', kind: 'mesh', source: 'builtin:sphere' });
  await call('sprite.import', { id: 'sky', data: b64(`${W}/game/sky.png`), kind: 'texture' });
  await call('sprite.import', { id: 'paving', data: b64(`${W}/game/paving.png`), kind: 'texture' });
  for (const n of Object.keys(HALF).filter((k) => !['house', 'corner', 'palm', 'stall', 'bench', 'taxi'].includes(k))) {
    const skin = b64(`${W}/game/${n}.png`), r = (await call('model.import', { id: n, file: `${n}.glb`, data: b64(`${W}/av/glb/${n}.glb`), pictures: n.endsWith('-light') ? { 0: skin, 1: skin, 2: skin } : { 0: skin, 1: skin } })) as any;
    texOf[n] = r.textures[0];
    if (GLOW[n]) await call('sprite.import', { id: `${n}-glow`, data: b64(`${W}/game/${n}-glow.png`), kind: 'texture' });
  }
}
export interface Put { x: number; z: number; turn?: number; high?: number; solid?: boolean; more?: JsonObject; tint?: string; tex?: string; mesh?: string; down?: number }
export async function put(call: Call, kind: string, name: string, p: Put): Promise<number> {
  const h = HALF[kind] as [number, number, number], s = Number(((p.high ?? (HIGH[kind] as number)) / (2 * h[1])).toFixed(4));
  const y = Number((h[1] * s - (p.down ?? 0)).toFixed(4));
  const across = Math.abs(p.turn ?? 0) === 90, w = [h[across ? 2 : 0] as number, h[1], h[across ? 0 : 2] as number].map((v) => v * 2 * s);
  const size = kind === 'lamp' || kind.startsWith('palm') ? [0.5, w[1] as number, 0.5] : kind === 'gate' || kind === 'taxi' || kind === 'shaft' || kind === 'elder' || p.more?.otherSide ? undefined : w;
  const r = await call('entity.create', { scene: into.scene, name, components: {
    Transform3D: { position: [p.x, y, p.z], rotation: yaw(p.turn ?? 0), scale: [s, s, s] },
    MeshRenderer: { mesh: p.mesh ?? kind, texture: p.tex ?? texOf[kind] ?? `${kind}-image-0`, ...(p.tint ? { tint: p.tint } : {}), ...(GLOW[kind] ? { glow: `${kind}-glow`, glowStrength: GLOW[kind] as number } : {}), ...p.more },
    ...(size && p.solid !== false ? { Collider3D: { shape: 'box', size: size.map((v) => Number(v.toFixed(3))) } } : {}),
  } } as JsonObject);
  return Number(r.id);
}
export async function lampLight(call: Call, name: string, at: number[], color: string, range: number, intensity: number): Promise<number> {
  const r = await call('entity.create', { scene: into.scene, name, components: { Transform3D: { position: at }, Light: { kind: 'lamp', color, range, intensity } } } as JsonObject);
  return Number(r.id);
}
export async function street(call: Call): Promise<void> {
  await call('entity.create', { scene: into.scene, name: 'Sky', components: { Transform3D: { position: [0, 0, -28], scale: [170, 120, 170] }, MeshRenderer: { mesh: 'ball', texture: 'sky', unlit: true, doubleSided: true } } } as JsonObject);
  await call('entity.create', { scene: into.scene, name: 'Paving', components: { Transform3D: { position: [0, -0.25, -28], scale: [60, 0.5, 90] }, MeshRenderer: { mesh: 'box', texture: 'paving', textureScale: 4.6, tint: '#d9d4ee' }, Collider3D: { shape: 'box', size: [60, 0.5, 90] } } } as JsonObject);
  // left row and right row: the fronts look at the street
  const left = [['house', 4], ['corner', -8], ['house', -21], ['house', -35], ['corner', -47]] as const;
  const right = [['corner', 5], ['house', -7], ['house', -21], ['corner', -46]] as const;
  for (const [i, [k, z]] of left.entries()) await put(call, `${k}-light`, `House left ${i + 1}`, { x: -13.5, z, turn: 90, tint: i % 2 ? '#b9b4cc' : '#c9c3d8' });
  for (const [i, [k, z]] of right.entries()) await put(call, `${k}-light`, `House right ${i + 1}`, { x: 12.5, z, turn: -90, tint: i % 2 ? '#c9c3d8' : '#b9b4cc' });
  await put(call, 'tower', 'Clock tower', { x: -1.5, z: -60 });
  await put(call, 'gate', 'Old gate', { x: 6.4, z: -36, turn: -42 });
  await put(call, 'tram', 'Tram', { x: -5.6, z: -15, turn: 90 });
  for (const [i, [x, z]] of ([[-7.6, 1], [-7.8, -25], [-7.4, -36], [6.8, -3], [7, -15], [6.6, -46], [-7.4, -48]] as const).entries()) await put(call, 'palm-light', `Palm ${i + 1}`, { x, z, turn: i * 77, high: 8 + (i % 3) });
  for (const [i, [x, z]] of ([[-3.4, -4.5], [4.6, -9], [-3.6, -26], [5.6, -24], [-3.4, -42], [3.6, -46]] as const).entries()) {
    await put(call, 'lamp', `Lamp ${i + 1}`, { tint: '#d8cfc4', x, z, turn: i % 2 ? 8 : -6 });
    await lampLight(call, `Light ${i + 1}`, i === 3 ? [3.6, 4.1, -30] : [x, 4.1, z], '#ff9f4e', 13, 1.55);
  }
}
