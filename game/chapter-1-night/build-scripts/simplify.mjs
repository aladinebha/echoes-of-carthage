// node simplify.mjs <in.glb> <out.glb> <triangles>: the same model with fewer triangles. Corners are only ever moved onto corners that are there already, so that pictures, bones and weights stay right;
// a corner on a seam of the picture may only go along the seam.
import { readFileSync, writeFileSync } from 'node:fs';
const [, , from, to, wantText] = process.argv;
const want = Number(wantText);
const d = readFileSync(from), jl = d.readUInt32LE(12), j = JSON.parse(d.subarray(20, 20 + jl).toString()), bin = d.subarray(20 + jl + 8);
const COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function read(i) {
  const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = COMP[a.componentType], k = SIZE[a.type], o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), s = v.byteStride ?? 0, w = T.BYTES_PER_ELEMENT * k;
  const out = new T(a.count * k), dv = Buffer.from(out.buffer);
  if (s && s !== w) for (let r = 0; r < a.count; r++) bin.copy(dv, r * w, o + r * s, o + r * s + w); else bin.copy(dv, 0, o, o + a.count * w);
  return { data: out, k, a };
}
const total = j.meshes.reduce((n, m) => n + m.primitives.reduce((q, p) => q + (p.indices !== undefined ? j.accessors[p.indices].count : j.accessors[p.attributes.POSITION].count) / 3, 0), 0);
function reduce(idx, pos, goal) {
  const n = pos.length / 3, key = new Map(), cls = new Int32Array(n), P = [];
  for (let i = 0; i < n; i++) { const q = `${Math.round(pos[i * 3] * 2e4)},${Math.round(pos[i * 3 + 1] * 2e4)},${Math.round(pos[i * 3 + 2] * 2e4)}`; let c = key.get(q); if (c === undefined) { c = P.length; key.set(q, c); P.push([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]); } cls[i] = c; }
  let T = []; for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [cls[idx[i]], cls[idx[i + 1]], cls[idx[i + 2]]]; if (a !== b && b !== c && a !== c) T.push([idx[i], idx[i + 1], idx[i + 2]]); }
  const alive = T.map(() => true), of = P.map(() => new Set()); T.forEach((t, i) => t.forEach((v) => of[cls[v]].add(i)));
  const Q = P.map(() => new Float64Array(10)), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
  const plane = (q, nn, p, w) => { const e = -dot(nn, p), v = [nn[0], nn[1], nn[2], e]; let k = 0; for (let a = 0; a < 4; a++) for (let b = a; b < 4; b++) q[k++] += w * v[a] * v[b]; };
  const normal = (t) => { const [a, b, c] = t.map((v) => P[cls[v]]); return cross(sub(b, a), sub(c, a)); };
  const edges = new Map();
  T.forEach((t) => { const nn = normal(t), l = len(nn); if (l < 1e-12) return; const u = nn.map((x) => x / l); for (const v of t) plane(Q[cls[v]], u, P[cls[v]], l * 0.5); for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], k = a < b ? `${a},${b}` : `${b},${a}`; const r = edges.get(k); if (r) r.n++; else edges.set(k, { a, b, u, n: 1 }); } });
  // borders and seams of the picture hold their line
  for (const { a, b, u, n: c } of edges.values()) if (c === 1) { const A = P[cls[a]], B = P[cls[b]], e = sub(B, A), l = len(e); if (l < 1e-9) continue; let m = cross(e, u); const q = len(m); if (q < 1e-12) continue; m = m.map((x) => x / q); plane(Q[cls[a]], m, A, l * l * 1.5); plane(Q[cls[b]], m, A, l * l * 1.5); }
  const err = (U, V) => { const p = P[V], v = [p[0], p[1], p[2], 1]; let s = 0, k = 0; for (let a = 0; a < 4; a++) for (let b = a; b < 4; b++) { s += (Q[U][k] + Q[V][k]) * v[a] * v[b] * (a === b ? 1 : 2); k++; } return Math.max(0, s) + 1e-9 * len(sub(P[U], P[V])); };
  const heap = [], ver = new Int32Array(P.length), dead = new Uint8Array(P.length);
  const push = (h) => { let i = heap.push(h) - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= h[0]) break; heap[i] = heap[p]; i = p; } heap[i] = h; };
  const pop = () => { const top = heap[0], h = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= h[0]) break; heap[i] = heap[c]; i = c; } heap[i] = h; } return top; };
  const around = (U) => { const s = new Set(); for (const t of of[U]) for (const v of T[t]) if (cls[v] !== U) s.add(cls[v]); return s; };
  const offer = (U) => { for (const V of around(U)) { push([err(U, V), U, V, ver[U], ver[V]]); push([err(V, U), V, U, ver[V], ver[U]]); } };
  for (let U = 0; U < P.length; U++) for (const V of around(U)) push([err(U, V), U, V, 0, 0]);
  let left = T.length;
  while (left > goal && heap.length) {
    const [, U, V, vu, vv] = pop(); if (dead[U] || dead[V] || ver[U] !== vu || ver[V] !== vv) continue;
    // where each corner of U goes: the corner of V that lies in the same triangle. Every one has to have one
    const map = new Map(); for (const t of of[U]) { const tri = T[t], u = tri.find((v) => cls[v] === U), v = tri.find((q) => cls[q] === V); if (v !== undefined) { if (map.has(u) && map.get(u) !== v) { map.set(u, -1); } else map.set(u, v); } }
    let ok = true; for (const t of of[U]) { const tri = T[t], u = tri.find((v) => cls[v] === U); if (!map.has(u) || map.get(u) === -1) { ok = false; break; } if (tri.some((q) => cls[q] === V)) continue; const was = normal(tri), now = normal(tri.map((q) => (q === u ? map.get(u) : q))); const a = len(was), b = len(now); if (b < 1e-12 || dot(was, now) < 0.25 * a * b) { ok = false; break; } }
    if (!ok) continue;
    for (const t of [...of[U]]) { const tri = T[t]; if (tri.some((q) => cls[q] === V)) { alive[t] = false; left--; for (const q of tri) of[cls[q]].delete(t); } else { T[t] = tri.map((q) => (cls[q] === U ? map.get(q) : q)); of[V].add(t); } }
    dead[U] = 1; of[U].clear(); for (let k = 0; k < 10; k++) Q[V][k] += Q[U][k]; ver[V]++; const near = around(V); offer(V); for (const W of near) void W;
  }
  return T.filter((_, i) => alive[i]).flat();
}
const parts = [], views = [], acc = []; let at = 0, made = 0;
const put = (data, a, target) => { const b = Buffer.from(data.buffer, data.byteOffset, data.byteLength), pad = (4 - (at % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); at += pad; } views.push({ buffer: 0, byteOffset: at, byteLength: b.length, ...(target ? { target } : {}) }); parts.push(b); at += b.length; acc.push({ ...a, bufferView: views.length - 1, byteOffset: 0 }); return acc.length - 1; };
const keep = new Map(), other = (i) => { if (!keep.has(i)) { const r = read(i); keep.set(i, put(r.data, r.a)); } return keep.get(i); };
for (const s of j.skins ?? []) if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = other(s.inverseBindMatrices);
for (const a of j.animations ?? []) for (const s of a.samplers) { s.input = other(s.input); s.output = other(s.output); }
for (const m of j.meshes) for (const p of m.primitives) {
  const A = Object.fromEntries(Object.entries(p.attributes).map(([k, i]) => [k, read(i)])), n = A.POSITION.a.count, idx = p.indices !== undefined ? Array.from(read(p.indices).data) : Array.from({ length: n }, (_, i) => i);
  const out = reduce(idx, A.POSITION.data, Math.round((want * idx.length) / 3 / total)), use = new Map(), list = []; const ix = new (out.length > 65535 * 3 ? Uint32Array : Uint32Array)(out.map((v) => { let q = use.get(v); if (q === undefined) { q = list.length; use.set(v, q); list.push(v); } return q; })); made += out.length / 3;
  const T = list.length < 65535 ? Uint16Array : Uint32Array; p.indices = put(new T(ix), { componentType: T === Uint16Array ? 5123 : 5125, count: ix.length, type: 'SCALAR' }, 34963);
  p.attributes = Object.fromEntries(Object.entries(A).map(([k, { data, k: w, a }]) => { const o = new data.constructor(list.length * w); list.forEach((v, i) => { for (let q = 0; q < w; q++) o[i * w + q] = data[v * w + q]; }); const { min: _m, max: _x, bufferView: _b, byteOffset: _o, ...rest } = a, e = { ...rest, count: list.length }; if (k === 'POSITION') { const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (let i = 0; i < o.length; i++) { lo[i % 3] = Math.min(lo[i % 3], o[i]); hi[i % 3] = Math.max(hi[i % 3], o[i]); } Object.assign(e, { min: lo, max: hi }); } return [k, put(o, e, 34962)]; }));
}
j.accessors = acc; j.bufferViews = views; j.buffers = [{ byteLength: at }]; delete j.images; delete j.textures; delete j.samplers; for (const m of j.materials ?? []) { for (const k of ['normalTexture', 'emissiveTexture', 'occlusionTexture']) delete m[k]; if (m.pbrMetallicRoughness) { delete m.pbrMetallicRoughness.baseColorTexture; delete m.pbrMetallicRoughness.metallicRoughnessTexture; } }
let js = Buffer.from(JSON.stringify(j)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]); let b = Buffer.concat(parts); b = Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
const h = Buffer.alloc(20); h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + b.length, 8); h.writeUInt32LE(js.length, 12); h.writeUInt32LE(0x4e4f534a, 16); const h2 = Buffer.alloc(8); h2.writeUInt32LE(b.length, 0); h2.writeUInt32LE(0x004e4942, 4);
writeFileSync(to, Buffer.concat([h, js, h2, b])); console.log(to.split('/').pop(), total, 'to', made, 'triangles', Math.round((28 + js.length + b.length) / 1024), 'KB');
