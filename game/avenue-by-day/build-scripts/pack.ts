/** node pack.ts <project folder> <cover.png> <out folder>: one page to play and one that also measures the speed */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHost } from '/root/retro32/tools/src/headless/host.ts'; import { makeSession } from '/root/retro32/commands/src/index.ts';
import { pageParts, measuring } from '/root/retro32/tools/src/headless/publish-cli.ts'; import { publish } from '/root/retro32/player/src/publish.ts'; import { decodePng } from '/root/retro32/runtime/src/index.ts';
import { pictureChrome } from '/root/retro32/tools/src/headless/picture-chrome.ts';
const [folder, cover, out] = process.argv.slice(2) as [string, string, string]; mkdirSync(out, { recursive: true });
const host = createHost({ folder }); await host.dispatcher.execute('project.open', {}, makeSession('me', ['read', 'edit', 'run']));
const { project, files } = host.doc, prepared = await host.runtime.prepare(project, files), draft = { project, files, scripts: prepared.scripts } as any;
const about = { ...(project as any).publish, key: (project as any).publish.key ?? 'echoesavenuebyday' }, pic = decodePng(new Uint8Array(readFileSync(cover))), chrome = await pictureChrome();
const page = await publish(draft, about, pic, pageParts(), chrome.pack); writeFileSync(`${out}/avenue-by-day.html`, page.page);
writeFileSync(`${out}/avenue-by-day-speed-test.html`, (await publish(draft, { ...about, key: `${about.key}measure` }, pic, measuring(pageParts()), chrome.pack)).page); await chrome.close();
const sum = (r: RegExp) => [...page.files].filter(([k]) => r.test(k)).reduce((n, [, b]) => n + b.length, 0);
console.log('all', sum(/./), 'pictures', sum(/assets.*(png|webp)/), 'models', sum(/glb$/), 'page', page.page.length, page.findings.map((f) => f.text)); await host.close(); process.exit(0);
