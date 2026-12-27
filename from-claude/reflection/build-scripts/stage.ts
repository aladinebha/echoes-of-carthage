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
const HALF: Record<string, [number, number, number]> = { house: [0.95, 0.95, 0.63], corner: [0.57, 0.95, 0.57], tower: [0.16, 0.95, 0.16], gate: [0.95, 0.71, 0.28], palm: [0.57, 0.95, 0.56], lamp: [0.38, 0.95, 0.17], tram: [0.95, 0.46, 0.22], shaft: [0.95, 0.56, 0.95], stall: [0.95, 0.95, 0.635], bench: [0.95, 0.483, 0.367], taxi: [0.95, 0.43, 0.506], elder: [0.33, 0.95, 0.24],
  cathedral: [0.585, 0.76, 0.952], deco: [0.951, 0.695, 0.4], colonial: [0.94, 0.942, 0.892], clock: [0.337, 0.952, 0.333], citadis: [0.952, 0.213, 0.11], ficus: [0.733, 0.916, 0.732], 'ficus-light': [0.725, 0.904, 0.738], terrace: [0.799, 0.9515, 0.777], lantern: [0.485, 0.953, 0.484], car: [0.952, 0.3685, 0.479], theatre: [0.952, 0.71, 0.676] };
/** the same houses and palms with a third of the triangles, for the long avenue */
for (const n of ['house', 'corner', 'palm']) HALF[`${n}-light`] = HALF[n] as [number, number, number];
const HIGH: Record<string, number> = { house: 14, corner: 14, tower: 27, gate: 8.4, palm: 9, lamp: 5, tram: 3.5, shaft: 1.42, stall: 2.5, bench: 0.95, taxi: 1.62, elder: 1.75, citadis: 3.6, terrace: 2.7, lantern: 4.7, car: 1.5 };
const GLOW: Record<string, number> = { house: 1.5, corner: 1.5, tower: 2.2, lamp: 2.4, tram: 1.3 };
for (const n of ['house', 'corner', 'palm']) { HIGH[`${n}-light`] = HIGH[n] as number; if (GLOW[n]) GLOW[`${n}-light`] = GLOW[n] as number; }
export async function assets(call: Call): Promise<void> {
  await call('asset.add', { id: 'box', kind: 'mesh', source: 'builtin:cube' });
  await call('asset.add', { id: 'ball', kind: 'mesh', source: 'builtin:sphere' });
  await call('sprite.import', { id: 'sky', data: b64(`${W}/game/sky.png`), kind: 'texture' });
  await call('sprite.import', { id: 'paving', data: b64(`${W}/game/paving.png`), kind: 'texture' });
  for (const n of ['gate', 'shaft', 'elder', 'stall', 'bench', 'taxi']) {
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

/** Depth, gloss, metal and wind of a surface, by its picture. */
const SKIN: Record<string, JsonObject> = {
  'p-houses': { relief: 0.55, gloss: 0.3 }, 'p-walls': { relief: 0.4, gloss: 0.2 }, 'p-paving': { relief: 0.8, gloss: 0.5 }, 'p-asphalt': { relief: 0.9, gloss: 0.5 }, 'p-metal': { relief: 0.4, gloss: 0.55, metal: 0.6 },
  'p-root': { relief: 0.9, gloss: 0.5 }, 'p-crystal': { relief: 0.25, gloss: 0.85 }, 'p-concrete': { relief: 0.5, gloss: 0.25 }, 'p-bands': { relief: 0.4, gloss: 0.3 }, 'p-cathedral': { relief: 0.7, gloss: 0.3 }, 'p-theatre': { relief: 0.7, gloss: 0.3 },
  'p-car3': { relief: 0.12, gloss: 0.85, metal: 0.25 }, 'p-taxi3': { relief: 0.12, gloss: 0.85 }, 'p-burst': { relief: 0.6, gloss: 0.75 }, 'p-wallburst': { relief: 0.6, gloss: 0.6 }, 'p-rootpost': { relief: 0.5, gloss: 0.6 }, 'p-debris': { relief: 0.6, gloss: 0.3 }, 'p-citadis': { relief: 0.1, gloss: 0.7 }, 'p-scholar': { relief: 0.5, gloss: 0.6, metal: 0.8 }, 'p-terrace': { gloss: 0.4 }, 'p-signs': { gloss: 0.3 }, 'p-flag': { sway: 1 }, 'p-green': { gloss: 0.35, sway: 0.5 },
};
export const skinned = (components: JsonObject): JsonObject => { const m = components.MeshRenderer as JsonObject | undefined, k = m && !m.unlit ? SKIN[String(m.texture)] : undefined; return k ? { ...components, MeshRenderer: { ...k, ...m } } : components; };
