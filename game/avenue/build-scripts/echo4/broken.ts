/**
 * The other street: the same avenue after it has turned on him. Every piece lies where it belongs in the real one; the clip "stand" keeps it there,
 * "break" tears it away, from the tower towards him, and "hang" holds what is broken in the air, never quite still.
 */
import type { JsonObject } from '/root/retro32/commands/src/index.ts';
import { existsSync } from 'node:fs';
import { b64, into, lampLight, W, skinned, type Call } from './stage.ts';
import { OTHER, Z } from './city.ts';
const G = `${W}/g4`;
export const BROKEN = ['house-a', 'house-b', 'house-c', 'house-d', 'house-r', 'deco-a', 'deco-b', 'deco-c'].flatMap((h) => [`x-${h}-a`, `x-${h}-b`]).concat(['road', 'strip', 'way', 'side'].flatMap((k) => [0, 1, 2].map((i) => `pl-${k}-${i}`)), ['arch-a', 'arch-b', 'bare-a', 'bare-b', 'bare-far', 'stones-a', 'stones-b', 'geode', 'cliff', 'deep']);
export async function brokenAssets(call: Call): Promise<void> {
  for (const n of BROKEN) if (existsSync(`${G}/${n}.glb`)) await call('model.import', { id: n, file: `${n}.glb`, data: b64(`${G}/${n}.glb`) }); else console.log('no mesh', n);
  await call('sprite.import', { id: 'p-abyss', data: b64(`${G}/abyss.png`), kind: 'texture' });
}
/** Numbers between 0 and 1 that are the same every time. */
const dice = (seed: number): (() => number) => { let s = seed * 2654435761 + 1013904223; return () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 374761393) >>> 0; return ((s ^ (s >>> 13)) >>> 0) / 4294967296; }; };
const turned = (deg: number): number[] => { const h = (deg * Math.PI) / 360; return [0, Number(Math.sin(h).toFixed(5)), 0, Number(Math.cos(h).toFixed(5))]; };
interface Off { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; sy?: number }
interface Piece { name: string; mesh: string; look: JsonObject; at: number[]; turn: number; scale?: number[]; off: Off; sway: number; late: number }
export interface Broken { state: 'stand' | 'hang'; hold?: [number, number]; run?: boolean }
const PROP: Record<string, string> = { x: 'position.x', y: 'position.y', z: 'position.z', rx: 'rotation.x', ry: 'rotation.y', rz: 'rotation.z', sy: 'scale.y' };
export async function broken(call: Call, o: Broken): Promise<number> {
  const add = async (name: string, components: JsonObject, parent?: number): Promise<number> => Number((await call('entity.create', { scene: into.scene, name, components: skinned(components), ...(parent ? { parent } : {}) })).id);
  const parent = await add('Broken street', { Transform3D: { position: [0, 0, 0] } });
  const r = dice(11), mood = OTHER, pieces: Piece[] = [], inside: { of: string; name: string; components: JsonObject }[] = [];
  const range = (a: number, b: number): number => a + (b - a) * r(), pick = (): 1 | -1 => (r() < 0.5 ? -1 : 1);
  const stone = (): JsonObject => ({ texture: 'p-paving', tint: mood.ground }), road: JsonObject = { texture: 'p-asphalt', tint: mood.road }, house = (tint: string): JsonObject => ({ texture: 'p-houses', glow: 'p-houses-glow', glowStrength: mood.windows, tint });
  const root: JsonObject = { texture: 'p-root', glow: 'p-root-glow', glowStrength: 1.6, tint: '#d4c4cc' }, red: JsonObject = { texture: 'p-crystal', glow: 'p-crystal-glow', glowStrength: 1.1 };
  const child = (of: string, name: string, mesh: string, at: number[], rotation: number[], look: JsonObject, scale: number[] = [1, 1, 1]) => inside.push({ of, name, components: { Transform3D: { position: at.map((v) => Number(v.toFixed(3))), rotation, scale }, MeshRenderer: { mesh, ...look } } });
  /** How far the street has come apart there: nothing where one stands and fights, all of it at the tower. */
  const [near, far] = o.hold ?? [12, -38];
  const loose = (z: number): number => (z < near && z > far ? 0 : Math.min(1, 0.35 + Math.min(Math.abs(z - far), Math.abs(z - near)) / 130));
  const rise = (z: number): number => (z > far ? 0 : ((far - z) / 300) ** 1.25 * 26);
  // the wave comes from the tower: what is far away breaks first
  const late = (z: number): number => Math.max(0, Math.min(6.2, ((z + 330) / 375) * 6.2));
  // the roads, left and right
  for (let i = 0; i < 26; i++) for (const s of [-1, 1] as const) {
    const z = 45 - 7.5 - i * 15, k = loose(z) || 0.3, up = r() < 0.36 && z < far - 10, name = `Road piece ${s < 0 ? 'n' : 's'}${i}`;
    pieces.push({ name, mesh: `pl-road-${i % 3}`, look: road, at: [s * 12.5, 0, z], turn: 0, off: { y: up ? rise(z) + range(0.5, 5) * k : rise(z) * 0.5 - range(1.2, 5.5) * k, x: s * range(-0.4, 1.4) * k, rx: pick() * range(0.04, 0.34) * k, rz: -s * range(0.02, 0.42) * k * (up ? pick() : 1), ry: pick() * range(0, 0.16) * k }, sway: up ? 1 : 0.35, late: late(z) + range(0, 0.7) });
    if (r() < 0.34) child(name, `Lost car ${s}${i}`, r() < 0.4 ? 'taxi3' : 'car3', [range(-0.6, 1.6) * s, 0.02, range(-3, 3)], turned(range(60, 120) * pick()), { texture: 'p-car3', tint: '#7c88a4' });
  }
  // the wide pavements in front of the houses
  for (let i = 0; i < 15; i++) for (const s of [-1, 1] as const) { const z = 45 - 13.2 - i * 26.4, k = loose(z) || 0.4; pieces.push({ name: `Pavement piece ${s < 0 ? 'n' : 's'}${i}`, mesh: `pl-side-${i % 3}`, look: stone(), at: [s * 23.5, 0, z], turn: 0, off: { y: rise(z) * 0.6 - range(0.4, 2.2) * k, x: -s * range(0, 1.5) * k, rx: pick() * range(0, 0.07) * k, rz: s * range(0.02, 0.15) * k }, sway: 0.3, late: late(z) + range(0, 0.5) }); }
  // the promenade: a way of plates that climbs to the tower
  const from = o.run ? -22 : far;
  const bareTree = (of: string, name: string, x: number, z: number, away: number) => child(of, name, away > 150 ? 'bare-far' : r() < 0.5 ? 'bare-a' : 'bare-b', [x, 0, z], turned(range(0, 360)), { ...root, glowStrength: 0.9, tint: '#b4a8b8' }, [1, range(0.85, 1.2), 1]);
  for (let i = 0; i * 13.2 < from + 330; i++) {
    const z = from - 6.6 - i * 13.2, k = loose(z), name = `Way piece ${i}`;
    pieces.push({ name, mesh: `pl-way-${i % 3}`, look: stone(), at: [0, 0, z], turn: 0, off: { y: rise(z) + range(-0.7, 0.7) * k, x: Math.sin(i * 0.7) * 2.6 * k, rx: 0.05 + pick() * range(0, 0.12) * k, rz: pick() * range(0.02, 0.17) * k, ry: pick() * range(0, 0.12) * k }, sway: 0.7, late: late(z) });
    for (const s of [-1, 1]) if (r() < 0.62) bareTree(name, `Bare tree ${i}${s}`, s * 6.8, range(-4, 4), Math.abs(z)); else if (r() < 0.5) child(name, `Old lamp ${i}${s}`, 'lantern', [s * 5, 0, range(-4, 4)], turned(0), { texture: 'p-metal', glow: 'p-metal-glow', glowStrength: 1.4, tint: '#c0a8b0' });
  }
  for (let i = 0; 45 - i * 13.2 > from + 1; i++) for (const s of [-1, 1] as const) {
    const z = 45 - 6.6 - i * 13.2, held = z < near && z > far, name = `Strip ${s < 0 ? 'n' : 's'}${i}`;
    pieces.push({ name, mesh: `pl-strip-${i % 3}`, look: stone(), at: [s * 6.7, 0, z], turn: 0, off: held && !o.run ? { y: -range(0.02, 0.3), rz: -s * range(0.01, 0.06) } : { y: -range(0.8, 3.4), x: s * range(0.5, 2.6), rz: -s * range(0.12, 0.44), rx: pick() * range(0, 0.18) }, sway: held ? 0.1 : 0.4, late: late(z) + range(0, 0.6) });
    if (i % 2 === (s > 0 ? 0 : 1)) bareTree(name, `Bare tree s${i}${s}`, s * 0.4, range(-3, 3), 0);
    else child(name, `Old lamp s${i}${s}`, 'lantern', [-s * 1.2, 0, range(-3, 3)], turned(0), { texture: 'p-metal', glow: 'p-metal-glow', glowStrength: 1.4, tint: '#c0a8b0' });
  }
  // the houses: torn across, or from the roof to the foot, with red stone growing in the tear
  let n = 0; const HOW: Record<string, [string, number, number]> = { 'house-a': ['across', 11.4, 24.4], 'house-b': ['down', 1.5, 18.3], 'house-c': ['across', 9.6, 21.4], 'house-d': ['down', -1.2, 15.2], 'house-r': ['across', 11.2, 20.2], 'deco-a': ['across', 11.8, 26], 'deco-b': ['down', 2.2, 20], 'deco-c': ['across', 12.6, 30] };
  const row = (side: 1 | -1, a: number, b: number, front: number, kinds: string[]): void => {
    const fit = (b - a) / kinds.reduce((q, k) => q + HOW[k]![2], 0); let m = a;
    for (const kind of kinds) {
      const [how, at, w0] = HOW[kind]!, w = w0 * fit, z = Z(m + w / 2) - (kind === 'house-r' ? 2.6 * fit * side : 0), k = Math.max(0.55, loose(z)), tint = mood.wall[++n % mood.wall.length] as string, up = rise(z) * 0.6, t = late(z) + range(0, 0.6), scale = [Number(fit.toFixed(4)), Number((0.97 + ((n * 5) % 7) * 0.012).toFixed(3)), 1];
      const lo = `Torn house ${n} a`, hi = `Torn house ${n} b`, p = { at: [side * front, 0, z], turn: -90 * side, scale, look: house(tint) };
      if (how === 'across') {
        pieces.push({ name: lo, mesh: `x-${kind}-a`, ...p, off: { y: up - range(0.2, 1.2) * k, rx: range(-0.01, 0.05), rz: pick() * range(0.01, 0.05) }, sway: 0.15, late: t });
        pieces.push({ name: hi, mesh: `x-${kind}-b`, ...p, off: { y: up + range(2.4, 5.4) * k, x: -side * range(1.2, 4.2) * k, rx: range(0.07, 0.2) * k, rz: pick() * range(0.03, 0.17) * k, ry: pick() * range(0.02, 0.12) * k }, sway: 1, late: t + 0.35 });
        child(lo, `Red stone ${n} a`, 'geode', [0, at + 0.1, 0], turned(0), red, [w0 / 21.6, 1.05, 1]); child(hi, `Red stone ${n} b`, 'geode', [0, at + 0.4, 0], [0, 0, 1, 0], red, [w0 / 21.6, 0.7, 1]);
      } else {
        const lean = range(0.06, 0.15) * (0.6 + 0.4 * k), gap = range(0.8, 2) * k;
        pieces.push({ name: lo, mesh: `x-${kind}-a`, ...p, off: { y: up - range(0.2, 1) * k, z: -side * -gap * -1, rz: lean, rx: range(0, 0.1) }, sway: 0.4, late: t });
        pieces.push({ name: hi, mesh: `x-${kind}-b`, ...p, off: { y: up + range(-0.4, 1.8) * k, z: side * gap, rz: -lean * range(0.7, 1.2), rx: range(0, 0.1) }, sway: 0.4, late: t + 0.2 });
        child(lo, `Red stone ${n} a`, 'geode', [at - 0.2, 10.4, 0], [0, 0, -Math.SQRT1_2, Math.SQRT1_2], red, [1, 0.62, 0.8]); child(hi, `Red stone ${n} b`, 'geode', [at + 0.2, 10.4, 0], [0, 0, Math.SQRT1_2, Math.SQRT1_2], red, [1, 0.62, 0.8]);
      }
      m += w;
    }
  };
  for (const h of HOUSES_BROKEN) row(...h);
  // ribs of roots over the street, like the nave of a cathedral
  for (let i = 0; i < 12; i++) { const z = 28 - i * 25; pieces.push({ name: `Rib ${i}`, mesh: i % 2 ? 'arch-b' : 'arch-a', look: root, at: [Math.sin(i * 1.7) * 1.2, -1.5, z], turn: pick() * range(0, 7) + (i % 3 === 0 ? 180 : 0), scale: [1, Number(range(0.94, 1.12).toFixed(3)), 1.15], off: { y: rise(z) * 0.75, rx: pick() * range(0, 0.05), sy: 1 }, sway: 0, late: late(z) + 0.9 }); }
  // the clock tower on its island in the air
  const tz = -236, ty = rise(tz) + 1, iron: JsonObject = { texture: 'p-metal', glow: 'p-metal-glow', glowStrength: 2.2, tint: '#c8a0a0', doubleSided: true };
  pieces.push({ name: 'Island of the tower', mesh: 'pl-way-1', look: stone(), at: [2, 0, tz], turn: 14, scale: [2.5, 5.5, 3.4], off: { y: ty, rx: 0.02, rz: 0.03 }, sway: 0.5, late: 0 });
  pieces.push({ name: 'Great tower', mesh: 'clocktower', look: iron, at: [2, 0, tz], turn: 8, scale: [1.45, 1.6, 1.45], off: { y: ty, rz: -0.045 }, sway: 0.5, late: 0 });
  child('Great tower', 'Roots of the tower', 'root-tower', [0, 0, 0], turned(20), root, [1.1, 1.3, 1.1]);
  for (let q = 0; q < 12; q++) { const a = (q / 12) * 6.283 + 0.3, d = 6.4 + (q % 3) * 1.6; child('Great tower', `Tower shard ${q}`, q % 2 ? 'crystal-a' : 'crystal-b', [Math.sin(a) * d, 0.4, Math.cos(a) * d], turned(q * 67), { ...red, glowStrength: 1.5 }, [1.6, 1.8 + (q % 4) * 0.7, 1.6]); }
  inside.push({ of: 'Great tower', name: 'Fire of the tower', components: { Transform3D: { position: [0, 16, 0], scale: [2.4, 27, 2.4] }, MeshRenderer: { mesh: 'box', tint: '#ff2c14', unlit: true } } });
  // what has lost the ground: cars, seats and stones in the air
  for (let i = 0; i < 8; i++) { const s = pick(), z = i < 3 ? range(-6, -34) : range(-50, -230); pieces.push({ name: `Floating car ${i}`, mesh: i % 3 ? 'car3' : 'taxi3', look: { texture: 'p-car3', tint: '#8c98b4' }, at: [s * range(11, 15), 0, z], turn: range(0, 360), off: { y: rise(z) + range(3, 12), x: -s * range(0, 4), rx: pick() * range(0.2, 0.9), rz: pick() * range(0.2, 1.1) }, sway: 2, late: late(z) + 0.6 }); }
  for (let i = 0; i < 20; i++) { const s = pick(), z = range(20, -300); pieces.push({ name: `Stones ${i}`, mesh: i % 2 ? 'stones-a' : 'stones-b', look: { texture: 'p-houses', tint: '#8c90a4' }, at: [s * range(9, 27), -9, z], turn: range(0, 360), off: { y: 9 + rise(z) + range(4, 24), rx: range(0, 1), rz: range(0, 1) }, sway: 2.4, late: late(z) + 0.4 }); }
  // all of it into the scene, with its movements
  const ids: Record<string, number> = {}, tracks: Record<'stand' | 'break' | 'hang', JsonObject[]> = { stand: [], break: [], hang: [] }, T = 8.4, H = 14;
  for (const p of pieces) {
    ids[p.name] = await add(p.name, { Transform3D: { position: p.at.map((v) => Number(v.toFixed(3))), rotation: turned(p.turn), scale: p.scale ?? [1, 1, 1] }, MeshRenderer: { mesh: p.mesh, ...p.look } }, parent);
    const t0 = Math.min(6.9, p.late);
    for (const [key, to] of Object.entries(p.off) as [keyof Off, number][]) {
      if (to === undefined || Math.abs(to) < 0.004) continue; const property = PROP[key] as string, v = (q: number): number => Number(q.toFixed(4)), rest = key === 'sy' ? 0.03 : 0;
      tracks.stand.push({ target: p.name, property, keys: [[0, rest]] });
      tracks.break.push({ target: p.name, property, keys: [...(t0 > 0.02 ? [[0, rest]] : []), [v(t0), rest], [v(t0 + 0.95), v(rest + (to - rest) * 1.14)], [v(t0 + 1.5), v(to)]] as never });
      const a = p.sway * (key === 'y' ? 0.16 : key === 'x' || key === 'z' ? 0.05 : key === 'sy' ? 0 : 0.012), ph = r() * H; const keys: number[][] = []; if (a > 0) for (let q = 0; q <= 8; q++) keys.push([v((q * H) / 8), v(to + a * Math.sin(((q * H) / 8 + ph) * ((2 * Math.PI) / H)))]); else keys.push([0, v(to)]);
      tracks.hang.push({ target: p.name, property, keys });
    }
  }
  console.log('pieces', pieces.length, 'tracks', tracks.break.length, 'inside', inside.length);
  for (const c of inside) await add(c.name, c.components, ids[c.of]);
  await call('component.set', { scene: into.scene, entity: parent, name: 'AnimationPlayer', value: { clip: o.state, blend: 0, clips: { stand: { duration: 1, loop: true, tracks: tracks.stand }, break: { duration: T, loop: false, next: 'hang', interpolation: 'smooth', tracks: tracks.break }, hang: { duration: H, loop: true, interpolation: 'smooth', tracks: tracks.hang } } } } as unknown as JsonObject);
  // the deep
  await add('Cliffs', { Transform3D: { position: [0, 0, 0] }, MeshRenderer: { mesh: 'cliff', texture: 'p-root', glow: 'p-root-glow', glowStrength: 1.4, tint: '#b8a4ac', doubleSided: true } });
  await add('The deep', { Transform3D: { position: [0, 0, 0] }, MeshRenderer: { mesh: 'deep', texture: 'p-abyss', unlit: true, doubleSided: true } });
  for (let i = 0; i < 7; i++) await lampLight(call, `Light of the deep ${i}`, [i % 2 ? 13 : -13, -4, 24 - i * 22], '#ff3a24', 24, 2.2);
  return parent;
}
/** The first row of the real avenue, as in city.ts: side, from, to, front, houses. */
export const HOUSES_BROKEN: [1 | -1, number, number, number, string[]][] = [
  [-1, 524, 601, 32, ['deco-a', 'deco-c', 'deco-b']], [-1, 608, 665, 32, ['house-c', 'house-b', 'house-d']], [-1, 669, 741, 32, ['house-a', 'deco-a', 'house-r']], [-1, 746, 850, 32, ['deco-b', 'house-c', 'deco-a', 'house-b', 'house-r']],
  [1, 515, 577, 31, ['house-r', 'house-c', 'house-d']], [1, 577, 630, 32, ['deco-b', 'deco-c']], [1, 634, 648, 32, ['house-d']], [1, 684, 748, 32, ['deco-a', 'house-a', 'house-d']], [1, 750, 850, 32, ['house-r', 'deco-b', 'house-a', 'house-b', 'house-d']],
];
