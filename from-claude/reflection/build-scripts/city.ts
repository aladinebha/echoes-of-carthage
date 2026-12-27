/**
 * The real avenue, from the map: z = 604 - metres eastwards, x = metres southwards from the middle of the promenade.
 * West (+z): the old gate, the cathedral, the sunset. East (-z): the clock tower and the lake. Map data © OpenStreetMap contributors.
 */
import { existsSync, readFileSync } from 'node:fs';
import type { JsonObject } from '/root/retro32/commands/src/index.ts';
import { into, texOf, b64, W, skinned, type Call } from './stage.ts';
const G = `${W}/g4`, SIGNS = `${W}/game2`;
export const Z = (metres: number): number => Number((604 - metres).toFixed(2));
const places = JSON.parse(readFileSync(`${G}/places.json`, 'utf8')) as { trees: [number, number][]; side: [number, number][] };
const CITY = JSON.parse(readFileSync(`${G}/city.json`, 'utf8')) as string[];
/** How wide the houses are that share one picture. */
const WIDE: Record<string, number> = { 'house-a': 24.4, 'house-b': 18.3, 'house-c': 21.4, 'house-d': 15.2, 'house-r': 20.2, 'house-l': 20.2, 'deco-a': 26, 'deco-b': 20, 'deco-c': 30 };
const HOUSES = Object.keys(WIDE).filter((n) => existsSync(`${G}/${n}.glb`));
export const MESHES = [...HOUSES, 'hana', 'hana-foot', 'africa', 'africa-foot', 'hall', ...CITY, 'tree-a', 'tree-b', 'tree-far', 'bare-a', 'bare-b', 'bare-far', 'palm-a', 'palm-b', 'lantern', 'mast', 'clocktower', 'basin', 'lawn', 'bench', 'hotel-lac', 'crystal-a', 'crystal-b', 'root-floor', 'root-wall', 'root-wall-b', 'root-tower', 'ground-way', 'ground-north', 'ground-south', 'ground-road', 'ground-square', 'ground-ring', 'marks', 'marks-ring', 'dome', 'cathedral', 'theatre', 'car3', 'taxi3', 'car-light', 'taxi-light', 'burst', 'wallburst', 'rootpost', 'debris', 'citadis', 'terrace', 'scholar', 'fill-walls', 'fill-roofs', 'ground-way-in', 'ground-way-out', 'ground-road-in', 'ground-road-out', 'ground-north-in', 'ground-north-out', 'ground-south-in', 'ground-south-out', 'ground-ring-in', 'ground-ring-out', 'marks-in', 'marks-out', 'marks-ring-in', 'marks-ring-out', 'flag', 'pole', 'tub', 'bin', 'bed', 'kiosk', 'signs'].filter((n) => existsSync(`${G}/${n}.glb`));
export const PICTURES = ['houses', 'houses-glow', 'green', 'metal', 'metal-glow', 'asphalt', 'paving', 'root', 'root-glow', 'crystal', 'crystal-glow', 'concrete', 'bands', 'bands-glow', 'cathedral', 'theatre', 'theatre-glow', 'car3', 'taxi3', 'burst', 'burst-glow', 'wallburst', 'wallburst-glow', 'rootpost', 'rootpost-glow', 'debris', 'citadis', 'citadis-glow', 'terrace', 'scholar', 'sky-evening', 'sky-under', 'walls', 'walls-glow', 'signs', 'signs-glow'];
/** What only the other side has. The day does without it, and without the flags and the names of real houses. */
const RED = /^(root|crystal|burst|wallburst|debris|sky-(evening|under)|flag|pole|ground-.*-(in|out)|marks-(in|out|ring-in|ring-out)|lawn2)/;
/** The pictures and models of both cities: no roots, no crystals, no flags, and only the invented names over the shops. */
export async function cityAssets(call: Call): Promise<void> {
  const g = (n: string): string => ([`under/${n}`, /^signs/.test(n) ? `day/${n}` : n, n].map((q) => `${G}/${q}.png`).find((f) => existsSync(f)) as string);
  for (const n of [...PICTURES, 'sky-deep']) if (!/^(root|crystal|burst|wallburst|debris|sky-under|bands)/.test(n)) await call('sprite.import', { id: `p-${n}`, data: b64(g(n)), kind: 'texture' });
  for (const n of MESHES) if (!RED.test(n)) await call('model.import', { id: n, file: `${n}.glb`, data: b64(`${G}/${n}.glb`) });
  for (const n of ['citadis', 'terrace', 'theatre', 'cathedral', 'scholar']) texOf[n] = `p-${n}`;
}
export interface Mood { wall: string[]; stone: string; ground: string; road: string; leaf: string; iron: string; glow: number; windows: number }
export const EVENING: Mood = { wall: ['#fff6ea', '#f6ead8', '#ece2d4', '#fff0dc'], stone: '#fff2e0', ground: '#f4ece2', road: '#e8e4e6', leaf: '#e2e4d6', iron: '#ffffff', glow: 1.1, windows: 1 };
export const DAY: Mood = { wall: ['#fffaf0', '#fdf4e4', '#fffdf8', '#fbf0dc'], stone: '#fff6e6', ground: '#fff8ec', road: '#f4f0ec', leaf: '#f4f6e4', iron: '#ffffff', glow: 0, windows: 0 };
export const BELOW: Mood = { wall: ['#c4c0e0', '#b4b0d4', '#ccc4e4', '#bcbcdc'], stone: '#ccc8e4', ground: '#8c88ac', road: '#747094', leaf: '#3c3a54', iron: '#7c7a98', glow: 0, windows: 0 };
export const OTHER: Mood = { wall: ['#a8b4c8', '#98a4bc', '#a49cb4', '#9cb0c0'], stone: '#a0a8bc', ground: '#8c98b0', road: '#8490a8', leaf: '#4c4458', iron: '#a8a8c0', glow: 0.9, windows: 0.16 };
/** What is in the part of the avenue that breaks: from the end of the walk to behind the clock tower. */
const INNER = (name: string, p: number[]): boolean => /^(Palm|Round|Clock|Basin|Lawn|Tower|Sign|Shop light)/.test(name) || ((p[2] as number) < 46 && (p[2] as number) > -345 && Math.abs(p[0] as number) < 40);
/** `inner`: "gone" leaves that part out, and a number makes all of it hang on that entity, so that it can go at once. */
export interface City { evening: boolean; day?: boolean; mood: Mood; clear?: [number, number][]; people?: boolean; way?: boolean; wreck?: boolean; inner?: 'gone' | number; /** Everything hangs on this entity: the city overhead. */ under?: number; /** Between which places along the avenue the small things are. */ within?: [number, number]; /** No leaves. */ bare?: boolean; /** Names that are left out. */ skip?: RegExp; /** Where the near trees and the lamps that shine are. */ near?: [number, number] }
const turned = (deg: number): number[] => { const h = (deg * Math.PI) / 360; return [0, Number(Math.sin(h).toFixed(5)), 0, Number(Math.cos(h).toFixed(5))]; };
export async function city(call: Call, o: City): Promise<Record<string, number>> {
  const [from, to] = o.near ?? [-80, 370];
  const { evening, mood } = o, made: Record<string, number> = {};
  const add = async (name: string, components: JsonObject, part?: boolean): Promise<number> => {
    if (o.skip?.test(name)) return 0;
    // Small things far away are lost in the mist, and two cities are a lot to draw.
    if (o.within && /^(Ficus|Parked|Caf|Tub|Bin|High lamp|Lantern|Palm|Round|Square)/.test(name)) { const z = (components.Transform3D as { position: number[] }).position[2] as number; if (z < o.within[0] || z > o.within[1]) return 0; }
    // Things that are mirrored show the other side of their triangles.
    if (o.under && components.MeshRenderer) (components.MeshRenderer as JsonObject).doubleSided = true;
    if (o.day) { const m = components.MeshRenderer as JsonObject | undefined; if (m) { delete m.glow; delete m.glowStrength; } if (components.Light || /^(Clock tower light|Flag)/.test(name) && name !== 'Flower bed') return 0; }
    const within = o.inner !== undefined && (part ?? INNER(name, (components.Transform3D as { position: number[] }).position));
    if (within && o.inner === 'gone') return 0;
    return (made[name] = Number((await call('entity.create', { scene: into.scene, name, components: skinned(components), ...(within ? { parent: o.inner as number } : o.under ? { parent: o.under } : {}) })).id));
  };
  const lamp = (c: Call, name: string, at: number[], color: string, range: number, intensity: number) => { void c; return add(name, { Transform3D: { position: at }, Light: { kind: 'lamp', color, range, intensity } }); };
  /** A ground: whole, or in the two parts that `inner` parts. */
  const land = async (name: string, mesh: string, y: number, look: JsonObject): Promise<void> => {
    const of = (m: string, part: boolean, more = '') => add(name + more, { Transform3D: { position: [0, y, 0] }, MeshRenderer: { mesh: m, ...look } }, part);
    if (o.inner === undefined) await of(mesh, false); else { await of(`${mesh}-out`, false); await of(`${mesh}-in`, true, ' that breaks'); }
  };
  const box = (name: string, at: number[], size: number[], look: JsonObject) => add(name, { Transform3D: { position: at, scale: size }, MeshRenderer: { mesh: 'box', ...look } });
  const at = (name: string, mesh: string, x: number, z: number, turn: number, look: JsonObject, scale: number[] = [1, 1, 1], y = 0) => add(name, { Transform3D: { position: [x, y, z], rotation: turned(turn), scale }, MeshRenderer: { mesh, ...look } });
  const far = (name: string, mesh: string, look: JsonObject) => add(name, { Transform3D: { position: [0, 0, 0] }, MeshRenderer: { mesh, ...look } }, false);
  const free = (z: number, x = 0): boolean => !o.clear?.some(([a, b]) => x > 0 && z > a && z < b);
  const leaf: JsonObject = { texture: 'p-green', doubleSided: true, tint: mood.leaf };
  /** Trees that have lost their leaves long ago, as pale as stone. */
  const tree = (mesh: string): [string, JsonObject] => (o.bare ? [({ 'tree-a': 'bare-a', 'tree-b': 'bare-b', 'tree-far': 'bare-far' } as Record<string, string>)[mesh] as string, { texture: 'bark', tint: '#d8d4f0' }] : [mesh, leaf]);
  let n = 0;
  const wall = (): string => mood.wall[n % mood.wall.length] as string, houses = (tint: string): JsonObject => ({ texture: 'p-houses', glow: 'p-houses-glow', glowStrength: mood.windows, tint });
  const metal: JsonObject = { texture: 'p-metal', glow: 'p-metal-glow', glowStrength: mood.glow, tint: mood.iron };
  // the sky, and the grounds
  await add('Sky', { Transform3D: { position: [0, 0, -120], rotation: turned(evening ? 0 : 180) }, MeshRenderer: { mesh: 'dome', texture: o.day ? 'p-sky-day' : evening ? 'p-sky-evening' : 'p-sky-deep', unlit: true, doubleSided: true, fog: false } }, false);
  if (o.way !== false) await land('Promenade ground', 'ground-way', 0, { texture: 'p-paving', tint: mood.ground });
  await land('Road', 'ground-road', 0, { texture: 'p-asphalt', tint: mood.road });
  for (const s of ['north', 'south']) await land(`Pavement ${s}`, `ground-${s}`, 0, { texture: 'p-paving', tint: mood.ground });
  await add('Square', { Transform3D: { position: [0, 0.001, 0] }, MeshRenderer: { mesh: 'ground-square', texture: 'p-paving', tint: mood.ground } }, false);
  await land('Round pavement', 'ground-ring', 0.002, { texture: 'p-paving', tint: mood.ground }); await land('Round lines', 'marks-ring', 0, { texture: 'p-houses', tint: evening ? '#d8d4cc' : '#8890a8' });
  await land('White lines', 'marks', 0, { texture: 'p-houses', tint: evening ? '#d8d4cc' : '#8890a8' });
  // the lake, beyond the last houses
  for (const [i, x, z, w, l] of [[1, 0, -1080, 1500, 260]] as const) await box(`Lake ${i}`, [x, -0.05, z], [w, 0.1, l], { texture: 'p-asphalt', textureScale: 60, tint: evening ? '#5a6878' : '#38444c' });
  // taxis on their way round the tower, and the lamps of the roundabout
  for (const [i, [a, r]] of ([[20, 17], [62, 22.5], [118, 17], [160, 22.6], [205, 17.2], [248, 22.4], [300, 17], [338, 28]] as const).entries()) { const h = (a * Math.PI) / 180; await at(`Round car ${i + 1}`, i % 3 === 2 ? 'car3' : 'taxi3', 2.5 + Math.sin(h) * r, Z(944.1) + Math.cos(h) * r, a, { texture: i % 3 === 2 ? 'p-car3' : 'p-taxi3', tint: evening ? '#ffffff' : '#7c86a0' }); }
  for (const [i, a] of [48, 62, 118, 132, 216, 230, 306, 322].entries()) { const h = (a * Math.PI) / 180; await at(`Round lamp ${i + 1}`, 'mast', 2.5 + Math.sin(h) * 32, Z(944.1) + Math.cos(h) * 32, a + 90, metal); }
  // the metro crosses at two places, with its wire
  for (const [i, m] of [510, 254].entries()) {
    for (const d of [-0.72, 0.72]) await box(`Rail ${i + 1} ${d}`, [0, 0.012, Z(m) + d], [150, 0.03, 0.09], { tint: '#6d6f78' });
    await box(`Wire ${i + 1}`, [0, 5.7, Z(m)], [150, 0.025, 0.025], { tint: '#1c1a20' });
    for (const x of [-17.2, 17.2]) await box(`Mast ${i + 1} ${x}`, [x, 2.9, Z(m) + 2.6], [0.14, 5.8, 0.14], { tint: '#2c2a30' });
  }
  // the first row, fitted into the real gaps between the side streets
  const row = async (side: 1 | -1, from: number, to: number, front: number, kinds: string[]): Promise<void> => {
    const wide = kinds.reduce((s, k) => s + (WIDE[k] as number), 0), fit = (to - from) / wide; let m = from;
    if (fit < 0.8 || fit > 1.25) console.log('row', side, from, to, 'is stretched', fit.toFixed(2));
    for (const k of kinds) { const w = (WIDE[k] as number) * fit, off = k === 'house-r' ? 2.6 * fit * side : 0; n++; await at(`House ${n}`, k, side * (front - (4.5 * side) * 0), Z(m + w / 2) - off, -90 * side, houses(wall()), [Number(fit.toFixed(4)), Number((0.97 + ((n * 5) % 7) * 0.012).toFixed(3)), 1]); m += w; }
  };
  await row(-1, 20, 95, 30, ['house-d', 'house-b', 'house-a', 'house-d']); await row(-1, 104, 166, 30, ['house-c', 'house-a', 'house-d']); await row(-1, 175, 262, 31, ['house-a', 'house-b', 'house-c', 'house-r']);
  await row(-1, 318, 433, 31, ['house-b', 'house-c', 'deco-b', 'house-a', 'house-d', 'house-r']); await row(-1, 524, 601, 32, ['deco-a', 'deco-c', 'deco-b']); await row(-1, 608, 665, 32, ['house-c', 'house-b', 'house-d']);
  await row(-1, 669, 741, 32, ['house-a', 'deco-a', 'house-r']); await row(-1, 746, 850, 32, ['deco-b', 'house-c', 'deco-a', 'house-b', 'house-r']); await row(-1, 855, 884, 30, ['deco-a']);
  await row(1, 20, 88, 30, ['house-b', 'house-a', 'house-c']); await row(1, 97, 165, 30, ['house-r', 'house-a', 'house-c']); await row(1, 175, 243, 31, ['house-r', 'house-c', 'house-a']);
  await row(1, 261, 334, 36, ['house-r', 'house-c', 'house-d', 'house-d']); await row(1, 348, 424, 33, ['house-r', 'house-a', 'house-b', 'house-d']); await row(1, 470, 500, 34, ['deco-c']); await row(1, 515, 577, 31, ['house-r', 'house-c', 'house-d']);
  await row(1, 577, 630, 32, ['deco-b', 'deco-c']); await row(1, 634, 648, 32, ['house-d']); await row(1, 684, 748, 32, ['deco-a', 'house-a', 'house-d']); await row(1, 750, 850, 32, ['house-r', 'deco-b', 'house-a', 'house-b', 'house-d']); await row(1, 888, 939, 52, ['deco-c', 'deco-b']);
  for (const c of CITY) await far(`Behind ${c}`, c, houses(evening ? '#f0e8dc' : '#8c9ab0'));
  await far('City walls', 'fill-walls', { texture: 'p-walls', glow: 'p-walls-glow', glowStrength: mood.windows * 1.2, tint: evening ? '#f4ece0' : '#8894ac' }); await far('City roofs', 'fill-roofs', { texture: 'p-asphalt', tint: evening ? '#e4d6c6' : '#7c88a0' });
  // what everybody knows: at its place on the map
  const known = (name: string, mesh: string, x: number, m: number, turn: number, look: JsonObject = {}) => at(name, mesh, x, Z(m), turn, { texture: `p-${mesh}`, tint: mood.stone, ...look });
  await known('Cathedral', 'cathedral', -66.8, 298.5, 90); await known('Municipal theatre', 'theatre', 47.4, 451.5, -90, { glow: 'p-theatre-glow', glowStrength: mood.windows }); await at('Theatre hall', 'hall', 73, Z(451.5), -90, houses(wall()));
  await at('Hotel El Hana', 'hana', -33.8, Z(470), 90, { texture: 'p-bands', glow: 'p-bands-glow', glowStrength: mood.windows, tint: mood.stone }); await at('Hotel El Hana below', 'hana-foot', -33.5, Z(470), 90, houses(mood.stone));
  await at('Hotel Africa', 'africa', 31.5, Z(665), -90, houses(evening ? '#ffffff' : '#a0a8d0')); await at('Hotel Africa below', 'africa-foot', 31.5, Z(665), -90, houses(mood.stone));
  await at('Hotel du Lac', 'hotel-lac', -165.5, Z(1068.5), 90, { texture: 'p-concrete', tint: mood.stone });
  await at('Clock tower', 'clocktower', 2.5, Z(944.1), 0, { ...metal, doubleSided: true }); await at('Basin', 'basin', 2.5, Z(944.1), 0, metal); await at('Lawn', 'lawn', 2.5, Z(944.1), 0, { texture: 'p-green', tint: mood.leaf });
  await box('Clock tower light', [2.5, 16, Z(944.1)], [2.6, 26, 2.6], { tint: evening ? '#c2521c' : '#ff2a12', unlit: true });
  await lamp(call, 'Tower light', [2.5, 6, Z(944.1) + 6], evening ? '#ff9a50' : '#ff3018', 30, evening ? 1.2 : 2.4);
  await box('Scholar stone', [-1.5, 1.1, Z(298.8)], [2.2, 2.2, 2.2], { texture: 'p-paving', textureScale: 3, tint: mood.stone }); await box('Scholar step', [-1.5, 0.2, Z(298.8)], [4.4, 0.4, 4.4], { texture: 'p-paving', textureScale: 3, tint: mood.ground });
  await at('Flower bed', 'bed', -1.5, Z(298.8), 0, { texture: 'p-green', doubleSided: true, tint: mood.leaf });
  await at('Statue of the scholar', 'scholar', -1.5, Z(298.8), 180, { texture: 'p-scholar', tint: evening ? '#d8d0c4' : '#98a0b4' }, [1, 1, 1], 2.2);
  // what grows
  let t = 0;
  for (const [x, z] of places.trees) if (free(z, x)) { t++; const near = z > from + 20 && z < to + 10; const [m, look] = tree(near ? (t % 4 < 2 ? 'tree-a' : 'tree-b') : 'tree-far'); await at(`Ficus ${t}`, m, x, z, (t * 97) % 360, look, [1, 0.94 + ((t * 7) % 5) * 0.03, 1]); }
  for (const [x, z] of places.side) if (free(z, x)) { t++; const [m, look] = tree('tree-far'); await at(`Ficus ${t}`, m, x, z, (t * 71) % 360, look, [0.72, 0.8, 0.72]); }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * Math.PI + 0.12, r = 33 + (i % 3) * 2.4; await at(`Palm ${i + 1}`, i % 2 ? 'palm-a' : 'palm-b', 2.5 + Math.sin(a) * r * 1.25, Z(944.1) + Math.cos(a) * r * 1.1, i * 77, leaf); }
  for (let i = 0; i < 9; i++) await at(`Lake palm ${i + 1}`, i % 2 ? 'palm-a' : 'palm-b', -118 + (i % 3) * 9, Z(1020 + i * 13), i * 61, leaf, [1.1, 1.15, 1.1]);
  // old lamps on the promenade, high lamps at the roads
  let l = 0;
  for (let i = 0; i < places.trees.length; i += 4) { const [x, z] = places.trees[i] as [number, number], s = l % 2 ? 1 : -1, z2 = z - 2.8; if (Math.abs(z2) > 520 || !free(z2, s * 5)) continue; l++; void x; await at(`Lantern ${l}`, 'lantern', s * 4.7, z2, 0, metal); if (o.wreck && l % 2) await at(`Lantern roots ${l}`, 'rootpost', s * 4.7, z2, l * 63, { texture: 'p-rootpost', glow: 'p-rootpost-glow', glowStrength: 1.6 }, [0.8, 1, 0.8], -0.1); if (z2 > from && z2 < to) await lamp(call, `Lantern light ${l}`, [s * 4.7, 3.7, z2], evening ? '#ffb668' : '#8fb0ff', 12, evening ? 1.5 : 1.3); }
  l = 0; for (let m = 30; m < 880; m += 27) for (const s of [-1, 1]) { const z = Z(m + (s > 0 ? 13 : 0)); if (Math.abs(z - 94) < 5 || !free(z, s)) continue; l++; await at(`High lamp ${l}`, 'mast', s * 17, z, s > 0 ? 180 : 0, metal); if (o.wreck && l % 3 === 0) await at(`High lamp roots ${l}`, 'rootpost', s * 17, z, l * 41, { texture: 'p-rootpost', glow: 'p-rootpost-glow', glowStrength: 1.6 }, [0.9, 1.2, 0.9], -0.1); }
  // benches between the trees
  for (let i = 0, b = 0; i < places.trees.length; i += 6) { const z = (places.trees[i] as [number, number])[1] + 2.8; if (z < from + 20 || z > to + 10) continue; b++; await at(`Seat ${b}`, 'bench', b % 2 ? 3.9 : -3.9, z, b % 2 ? -90 : 90, metal); }
  // the square before the cathedral: palms round the statue, trees along its south side
  for (const [i, [x, m]] of ([[-13.5, 286], [10.5, 286], [-13.5, 312], [10.5, 312]] as const).entries()) await at(`Square palm ${i + 1}`, i % 2 ? 'palm-a' : 'palm-b', x, Z(m), i * 77, leaf, [1.05, 1.08, 1.05]);
  for (const [i, m] of [252, 263, 274, 285, 296, 307, 318, 329, 340].entries()) { t++; const [b, look] = tree('tree-b'); await at(`Ficus ${t}`, b, 25.5, Z(m), i * 71, look, [0.86, 0.88, 0.86]); }
  for (let i = 0; i < 8; i++) await at(`Square seat ${i + 1}`, 'bench', -1.5 + Math.sin((i / 8) * 6.283 + 0.4) * 8, Z(298.8) + Math.cos((i / 8) * 6.283 + 0.4) * 8, (i / 8) * 360 + 23, metal);
  // what is growing at the foot of the houses
  if (o.wreck) {
    const root: JsonObject = { texture: 'p-root', glow: 'p-root-glow', glowStrength: 1.5, tint: evening ? '#e0d4d4' : '#c8c0d0' }, red: JsonObject = { texture: 'p-crystal', glow: 'p-crystal-glow', glowStrength: 0.7 };
    const burst: JsonObject = { texture: 'p-burst', glow: 'p-burst-glow', glowStrength: 0.5 }, wallburst: JsonObject = { texture: 'p-wallburst', glow: 'p-wallburst-glow', glowStrength: 0.55 }, debris: JsonObject = { texture: 'p-debris', tint: evening ? '#ffffff' : '#8890a8' };
    // on the promenade and the road, where one walks past
    for (const [i, [x, z, s]] of ([[7.6, 50, 0.8], [-7.4, 31, 0.9], [-12, 66, 1.15], [11.6, 88, 1], [-9.5, 352, 1], [9, 338, 1.2], [-20, 322, 1.1], [7.5, 128, 0.85], [-11.8, 150, 1], [11, 180, 1.1], [-8, 214, 0.9], [9.5, 245, 1], [-10, -30, 1.2], [9, -62, 1], [-8, -110, 1.3], [8, -170, 1.3], [-9, -230, 1.3], [9, -280, 1.4]] as const).entries()) { await at(`Burst ${i + 1}`, 'burst', x, z, i * 71, burst, [s, s, s], -0.2 * s); await lamp(call, `Burst light ${i + 1}`, [x, 1.3, z], '#ff2c20', 9 * s, 1.5); await at(`Burst debris ${i + 1}`, 'debris', x + (x > 0 ? -2.6 : 2.6), z + 2.3, i * 47, debris, [0.8, 0.8, 0.8], -0.05); }
    let w = 0;
    for (const [side, m, front, tall] of [[1, 270, 36, 1], [1, 296, 36, 0.8], [1, 322, 36, 1.1], [-1, 268, 33, 0], [-1, 326, 31, 1], [-1, 352, 31, 0.8], [1, 362, 33, 1], [1, 392, 33, 0.9], [-1, 398, 31, 1.1], [1, 430, 36, 0.8], [1, 473, 34, 1], [-1, 441, 33, 0.8], [-1, 497, 33, 1], [1, 520, 31, 1.1], [-1, 530, 32, 0.9], [-1, 566, 32, 1], [1, 556, 31, 0.8], [1, 604, 32, 1], [-1, 618, 32, 1.1], [-1, 700, 32, 1], [1, 700, 32, 0.9], [-1, 800, 32, 1], [1, 800, 32, 1], [1, 905, 52, 1.1], [1, 928, 52, 0.9]] as const) {
      w++; const z = Z(m); if (!free(z, side * 30)) continue;
      if (tall) await at(`Root ${w}`, w % 2 ? 'root-wall' : 'root-wall-b', side * (front - 0.12), z, -90 * side, root, [1, tall, 1]);
      await at(`Root foot ${w}`, 'root-floor', side * (front - 5), z + 3, w * 77, root, [1.2, 1, 1.2]);
      for (let k = 0; k < 2; k++) { const s = 0.75 + ((w * 2 + k * 3) % 5) * 0.16; await at(`Crystal ${w} ${k}`, 'burst', side * (front - 3.4 - ((w * 3 + k * 5) % 4) * 0.9), z - 5 + k * 8.4, (w * 53 + k * 97) % 360, burst, [s, s * (0.9 + (w % 3) * 0.16), s], -0.22 * s); }
      await at(`Wall crystal ${w}`, 'wallburst', side * (front + 0.75), z + 2.2, side > 0 ? -90 : 90, wallburst, [1.1, 1.1, 1.1], 3.2 + (w % 3) * 2.4);
      await at(`Debris ${w}`, 'debris', side * (front - 6.6), z - 1.5, w * 61, debris, [1, 1, 1], -0.05);
      if (w % 2) await lamp(call, `Crystal light ${w}`, [side * (front - 3.4), 1.4, z], '#ff3426', 12, 1.6);
    }
    for (const [i, [m, s]] of ([[280, 1.25], [317, 1.15]] as const).entries()) await at(`Cathedral root ${i + 1}`, i ? 'root-wall-b' : 'root-wall', -31.2, Z(m), 90, root, [s, s * 1.1, 1]);
    await at('Root of the tower', 'root-tower', 2.5, Z(944.1), 20, root);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283 + 0.3, r = 8.8 + (k % 3) * 0.9; await at(`Tower crystal ${k + 1}`, k % 2 ? 'crystal-a' : 'crystal-b', 2.5 + Math.sin(a) * r, Z(944.1) + Math.cos(a) * r, k * 67, red, [1.3, 1.2 + (k % 4) * 0.35, 1.3]); }
  }
  // signs over the shops, and their light on the pavement
  await at('Signs', 'signs', 0, 0, 0, { texture: 'p-signs', glow: 'p-signs-glow', glowStrength: evening ? 1.15 : 0.1, tint: evening ? '#e8e4dc' : '#6c7488' });
  if (evening) for (const [i, [x, m, c]] of ([[-27, 531, '#ffcf8a'], [-27, 561, '#ff9c8a'], [-27, 588, '#ffd9a0'], [27, 522, '#ffcf8a'], [27, 549, '#ffb870'], [27, 616, '#ffb0c0'], [30, 451, '#ffc27a']] as const).entries()) await lamp(call, `Shop light ${i + 1}`, [x, 3, Z(m)], c, 15, 1.5);
  // café tables, tubs, bins, kiosks
  let c = 0;
  for (const [side, from, to] of [[-1, 527, 556], [1, 518, 545], [-1, 582, 594], [1, 556, 574], [1, 266, 290]] as const) for (let m = from; m < to; m += 4.3) for (const x of [22.6, 26.4]) { const f = side > 0 && m < 300 ? 5 : 0; await at(`Café table ${++c}`, 'terrace', side * (x + f + (c % 3) * 0.25), Z(m + (c % 2) * 1.2), c * 53, { texture: 'p-terrace', tint: evening ? (['#ffffff', '#f4d0c8', '#d8e8f0', '#f0e8c8'][c % 4] as string) : '#7c8498' }); }
  let u = 0; for (let m = 60; m < 870; m += 22.4) for (const s of [-1, 1]) { const z = Z(m + (s > 0 ? 9 : 2)); if (!free(z, s * 8) || (z > from - 10 && z < to + 10) === false) continue; u++; if (u % 3 === 0) await at(`Bin ${u}`, 'bin', s * 8.3, z, 90, metal); else await at(`Tub ${u}`, 'tub', s * 17.6, z, u * 50, leaf); }
  for (const [i, [x, m]] of ([[-5.9, 212], [5.9, 402], [-5.9, 640]] as const).entries()) await at(`Kiosk ${i + 1}`, 'kiosk', x, Z(m), i * 40, { ...metal, glowStrength: evening ? 0.7 : 0 });
  // flags on the promenade and before the great houses
  let g = 0; const cloth = { texture: 'p-flag', doubleSided: true, tint: evening ? '#ffffff' : '#8c8498' };
  for (const [x, z] of [...[-46, -20, 6, 32, 58, 116, 142, 168].flatMap((z) => [[-8.2, z], [8.2, z]]), [30.5, Z(441)], [30.5, Z(462)], [-28.5, Z(455)], [-28.5, Z(485)], [-22, Z(290)], [-22, Z(307)]] as [number, number][]) { if (!free(z, x)) continue; g++; await at(`Flag pole ${g}`, 'pole', x, z, 0, metal); await at(`Flag ${g}`, 'flag', x, z, 20 + ((g * 37) % 50), cloth); }
  for (const [i, [x, m, back]] of ([[16.4, 281, 1], [-16.6, 292, 0], [16.2, 303, 1], [-16.4, 322, 0], [16.6, 334, 1], [-16.2, 270, 0]] as const).entries()) await at(`Square car ${i + 1}`, i % 2 ? 'car3' : 'taxi3', x, Z(m), back ? 90 : -90, { texture: i % 2 ? 'p-car3' : 'p-taxi3', tint: evening ? '#ffffff' : '#7c86a0' });
  // cars at the kerb, yellow taxis between them
  let k = 0; const paint = ['#f4f0e8', '#b85c50', '#6c84b0', '#d8d0c0', '#5c6068', '#a8c0b8'];
  for (let m = 24; m < 878; m += 6.4) for (const s of [-1, 1]) { k++; const z = Z(m); if ((k * 7) % 11 < 5 || !free(z, s * 10) || Math.abs(m - 510) < 9 || Math.abs(m - 254) < 9 || (m > 245 && m < 346)) continue; const near = z > -50 && z < 370, taxi = k % 4 === 0; if (!near && k % 2) continue; await at(`Parked ${k}`, taxi ? 'taxi3' : 'car3', s * 14.9, z, s > 0 ? 90 : -90, { texture: taxi ? 'p-taxi3' : 'p-car3', tint: evening ? (taxi ? '#ffffff' : (paint[k % 6] as string)) : '#7c86a0' }); }
  return made;
}
