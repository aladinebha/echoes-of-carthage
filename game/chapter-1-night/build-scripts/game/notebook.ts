import { audio, vars } from 'retro32';
import { CARDS, owned } from './cards';
import { smooth, type Tale } from './kit';
import { pressed } from './pad';
import type { Page } from './page';

type Kind = 'True' | 'Invented for this story';

interface Note {
  readonly name: string;
  readonly kind: Kind;
  /** From where on they know it: a place, and a place to save in it. */
  readonly scene: string;
  readonly check: string;
  readonly lines: readonly string[];
}

/** The places of the chapter with their places to save, in the order in which one comes through them. */
const WAY: readonly (readonly [string, readonly string[]])[] = [
  ['avenue', ['', 'begin', 'bar', 'stop', 'door', 'steps', 'last', 'after']],
  ['gate', ['', 'france', 'gate']],
  ['beneath', ['']],
  ['chamber', ['', 'basin', 'wheels', 'shard', 'echo', 'herald', 'second', 'third']],
  ['surface', ['']],
];

const NOTES: readonly Note[] = [
  {
    name: 'The knock',
    kind: 'Invented for this story',
    scene: 'avenue',
    check: '',
    lines: ['Three short, one long.', 'Dad knocked like that on our bedroom door, every night.', 'Rania has heard it from under the theatre since Tuesday.'],
  },
  {
    name: 'The year 146',
    kind: 'True',
    scene: 'avenue',
    check: 'stop',
    lines: [
      'Rome took Carthage in 146 before our era, after three years of siege.',
      'The houses of Carthage had cisterns for rain below them.',
      'Appian tells of the last days of the city.',
    ],
  },
  {
    name: 'What comes up',
    kind: 'Invented for this story',
    scene: 'avenue',
    check: 'steps',
    lines: ['Not the dead. Mud, light and glass from the old lake.', 'It lay before a shut door for a very long time.', 'It has learnt one thing: to get out.'],
  },
  {
    name: 'The lamps',
    kind: 'True',
    scene: 'gate',
    check: '',
    lines: ['In Carthage people burnt oil in small lamps of clay,', 'folded like a shell, with room for two flames.', 'Museums keep many of them.'],
  },
  {
    name: 'The galleries',
    kind: 'Invented for this story',
    scene: 'beneath',
    check: '',
    lines: [
      'When the city fell, thousands hid in old galleries for water.',
      'Somebody shut the doors from outside, and promised to come back.',
      'No old text tells of this. We made it up.',
    ],
  },
  {
    name: 'The wall of October 2016',
    kind: 'Invented for this story',
    scene: 'beneath',
    check: '',
    lines: ['Dad walled up the door below the theatre ten years ago.', 'Water stood before the wall until tonight.', 'NORIA pumped it away.'],
  },
  {
    name: 'The round harbour',
    kind: 'True',
    scene: 'chamber',
    check: 'basin',
    lines: [
      'Carthage had a round war harbour with an island in the middle.',
      'Two columns stood before the shed of every ship. From the island',
      'a herald called out the orders. Appian tells of it.',
      'Today it is a quiet pond between the houses of Carthage.',
    ],
  },
  {
    name: 'The hammering',
    kind: 'True',
    scene: 'chamber',
    check: 'wheels',
    lines: [
      'In the last war Rome shut the harbour with a wall of stones in the sea.',
      'The people of Carthage dug a new way out, and built ships from old wood.',
      'The Romans heard the noise day and night. Nobody could tell them why.',
      'Appian, The Punic Wars, 121.',
    ],
  },
  {
    name: 'The hall under the avenue',
    kind: 'Invented for this story',
    scene: 'chamber',
    check: 'shard',
    lines: [
      'No such harbour has been found under Tunis. We made it up.',
      'In our story, those who hid built their ships there, to get away.',
      'Somebody should have opened the gate and called them out. Nobody came.',
    ],
  },
  {
    name: 'The Hinge',
    kind: 'Invented for this story',
    scene: 'chamber',
    check: 'herald',
    lines: ['It stands in the notes that Mum left:', 'one who was behind the door, and came back.', 'They mean me. I was never behind any door.'],
  },
  {
    name: 'The Herald',
    kind: 'Invented for this story',
    scene: 'surface',
    check: '',
    lines: ['It did not keep us out.', 'It kept them in.', 'Rania knows more about it than she says.'],
  },
];

/** How far somebody has come. */
function rank(scene: string, check: string): number {
  const at = WAY.findIndex((w) => w[0] === scene);
  return at * 20 + Math.max(0, WAY[at]?.[1].indexOf(check) ?? 0);
}

/** The postcards that he has, and what the two of them have found out. Everything says whether it is true. */
export function* notebook(page: Page, scene: string): Tale {
  const now = rank(scene, String(vars.get('check')));
  const known = NOTES.filter((n) => rank(n.scene, n.check) <= now);
  audio.play('page-turn', { volume: 0.6 });
  page.night(0.86);
  for (;;) {
    const cards = owned();
    page.heading('Notebook', 'Every page says what is true and what we made up', 1);
    const part = yield* page.choose(
      [`Postcards of Tunis   ${cards.length} of ${CARDS.length}`, `What we know   ${known.length} of ${NOTES.length}`, 'Back'],
      270,
      0,
      true,
    );
    if (part !== 0 && part !== 1) break;
    const pages = part === 0 ? cards.map((c) => ({ name: c.name, kind: 'True', lines: c.facts })) : known;
    let at = 0;
    for (;;) {
      page.heading(part === 0 ? 'Postcards of Tunis' : 'What we know', pages.length ? ' ' : 'Look around at the famous places of the avenue', 1);
      at = yield* page.choose([...pages.map((p) => p.name), 'Back'], 236, at, true);
      const p = pages[at];
      if (!p) break;
      audio.play('page-turn', { volume: 0.5 });
      yield;
      for (let t = 0; !(t > 0.3 && (pressed('use') || pressed('light') || pressed('jump') || pressed('dodge'))); t += 1 / 60) {
        const much = smooth(t / 0.25);
        page.heading(p.name, p.kind, much);
        page.body(p.lines, much);
        yield;
      }
      page.body([], 0);
    }
  }
  page.heading('', '', 0);
  page.night(0);
  audio.play('page-turn', { volume: 0.4, pitch: 0.8 });
}
