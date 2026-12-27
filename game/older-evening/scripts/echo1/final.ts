/** node final.ts <new folder>: the evening on the avenue and the fight, as one game */
import { build } from './build.ts';
import { avenue } from './avenue.ts';
const { call, hero, close } = await build(process.argv[2] as string);
try {
  await avenue(call, hero);
  await call('project.update', { entryScene: 'avenue', publish: { by: 'returnzerohub', about: 'Tunis, an evening after the rain. Youssef and Rania walk down the avenue, and the water runs up it. Chapter 1, part 1.' } });
  await call('project.save', {}).catch((e) => console.log('save', e.message));
  console.log(JSON.stringify(await call('project.validate', {})).slice(0, 600));
} catch (e: any) { console.log(e?.message ?? e, JSON.stringify(e?.data ?? e?.details ?? '').slice(0, 1500)); } finally { await close(); }
process.exit(0);
