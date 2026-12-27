/** node record.ts <folder> <out>: plays the whole chapter as somebody would, films included, and keeps it as a replay */
import { mkdirSync, writeFileSync } from 'node:fs';
import { makeSession } from '/root/retro32/commands/src/index.ts';
import { createHost } from '/root/retro32/tools/src/headless/host.ts';
const [folder, out] = process.argv.slice(2) as [string, string]; mkdirSync(out, { recursive: true });
const host = createHost({ folder, rate: { perSecond: 1e5, burst: 1e5 } });
const call = (m: string, p: any = {}) => host.dispatcher.execute(m, p, makeSession('me', ['read', 'edit', 'run'])) as Promise<any>;
let tick = 0, n = 0;
const shot = async (name: string) => { const s = await call('runtime.screenshot'); writeFileSync(`${out}/${String(n++).padStart(2, '0')}-${name}.png`, Buffer.from(String(s.png), 'base64')); };
const step = async (ticks: number, more: any = {}) => { const r = await call('runtime.step', { ticks, ...more }); tick = r.tick ?? tick; if (r.failure) { console.log(JSON.stringify(r.failure)); throw new Error('stopped'); } return r; };
const see = async (name = 'Youssef') => { const r = await call('runtime.state', { name, fields: ['Transform3D', 'AnimationPlayer'], vars: true }); const e = (r.entities ?? r.state?.entities)[0].components; return { p: e.Transform3D.position as number[], v: r.vars ?? {}, a: e.AnimationPlayer, scene: r.scene }; };
const goTo = async (x: number, z: number, n = 300, near = 0.35) => { for (let i = 0; i < n; i++) { const s = await see(); const dx = x - s.p[0]!, dz = z - s.p[2]!, d = Math.hypot(dx, dz); if (d < near || s.v.act === 2 || s.v.film === 1) return; await step(8, { move: [Math.round((dx / d) * 120), Math.round((-dz / d) * 120)] }); } console.log('never arrived', x, z); };
const talk = async (): Promise<void> => { await step(3, { buttons: ['attack'] }); await step(12); for (let i = 0; i < 30; i++) { const d = await call('runtime.state', { name: 'Talk', fields: ['DialoguePlayer'] }); const t = d.entities[0].components.DialoguePlayer; if (!t.playing) { console.log('talk', i, tick); return; } await step(Math.min(200, 30 + t.line.length * 2)); await step(3, { buttons: ['attack'] }); await step(10); } console.log('talks for ever'); };
try {
  await call('project.open', {}); await call('runtime.run');
  await step(21 * 60 + 12); await call('replay.save', { name: 'a-picture', description: 'Up to the picture on the title page.' }); const cover = tick; await shot('film');
  await step(5 * 60);
  await goTo(-1.1, 67.5); await step(20); await talk(); await goTo(1.2, 56); await step(20); await talk(); await shot('salah'); await goTo(-1.5, 51.4); await step(20); await talk(); await goTo(-1.5, 45.9); await step(20); await talk(); await shot('ines');
  await goTo(-0.4, 41.4); for (let i = 0; i < 12; i++) await step(8, { move: [0, 120] }); await step(36 * 60); await shot('film2-end');
  for (let i = 0; i < 40 && (await see()).v.act !== 1; i++) await step(5);
  for (const [x, z] of [[1.1, 27], [2.2, 24.5], [2.2, 20.5], [-2.2, 17.2], [-2.2, 12.2], [0, 9.5], [0, 5.5], [-3.3, 3.2], [-3.3, -4], [2.2, -7.6], [2.2, -15.5]]) await goTo(x!, z!);
  await shot('falls'); for (let i = 0; i < 40 && (await see()).scene !== 'main'; i++) await step(8);
  console.log('in', (await see()).scene, tick); await step(460); await shot('alone');
  await goTo(0.6, -17.5); await step(30); await step(3, { buttons: ['attack'] }); await step(260); await shot('comes');
  let dodged = 0;
  for (let i = 0; i < 900; i++) {
    const h = await see(), f = await see('Siltbound'); const { v } = h; if (v.beat >= 4) break;
    const dx = f.p[0]! - h.p[0]!, dz = f.p[2]! - h.p[2]!, d = Math.hypot(dx, dz), t = f.a.time;
    if (v.beat < 3) { await step(8); continue; }
    if (f.a.clip === 'slam' && t > 1.25 && t < 1.7 && d < 2.9) { dodged++; await step(3, { buttons: ['step'], move: [Math.round((-dz / d) * -120), Math.round((-dx / d) * 120)] }); await step(28); if (dodged === 2) await shot('aside'); continue; }
    if (f.a.clip === 'slam' && t > 1.9 && d < 3.2 && h.a.clip !== 'heavy') { await step(3, { buttons: ['attack'] }); await step(55); await shot(`blow-${v.foe}`); await step(14); continue; }
    if (d > 2.6) await step(8, { move: [Math.round((dx / d) * 60), Math.round((-dz / d) * 60)] }); else await step(3);
  }
  await step(420); await shot('sign'); await step(500); await shot('end'); const e = await see(); console.log(JSON.stringify(e.v), e.scene, tick, 'seconds', Math.round(tick / 60));
  await call('replay.save', { name: 'played', description: 'Chapter 1, part 1, from the first film to the sign in the gate, played by a script that sees where everybody stands.' });
  await call('project.update', { publish: { cover: { play: 'a-picture', step: cover } } }); await call('project.save', {});
} catch (e: any) { console.log(e.message, JSON.stringify(e.data)?.slice(0, 600)); } finally { await host.close(); }
process.exit(0);
