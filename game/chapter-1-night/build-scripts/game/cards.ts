import { audio, vars, world } from 'retro32';
import { type Still, view } from './eye';
import { smooth, type Tale } from './kit';
import { pressed } from './pad';

/** A real place, seen as on a postcard, and what is true about it. */
export interface Card {
  readonly id: string;
  readonly name: string;
  /** From where one sees it. */
  readonly x: number;
  readonly z: number;
  /** Where the picture is taken, what it looks at, and how wide it is. */
  readonly eye: readonly [number, number, number];
  readonly at: readonly [number, number, number];
  readonly fov: number;
  readonly facts: readonly string[];
}

export const CARDS: readonly Card[] = [
  {
    id: 'clock',
    name: 'The clock tower',
    x: 3.4,
    z: -252,
    eye: [4.6, 1.3, -272],
    at: [2.5, 13, -340],
    fov: 0.95,
    facts: ['It stands on the Place du 14 Janvier, at the end of the avenue.', 'A paper of Tunis wrote that it looks like a huge rusty object.'],
  },
  {
    id: 'avenue',
    name: 'Avenue Habib Bourguiba',
    x: -3.4,
    z: -150,
    eye: [0.4, 2.4, -136],
    at: [0, 3.2, 60],
    fov: 0.8,
    facts: ['60 metres wide. First it was the Promenade de la Marine.', 'It once had four rows of ficus trees. Since 2001 there are two.'],
  },
  {
    id: 'lake',
    name: 'Where the lake began',
    x: 3.2,
    z: 84,
    eye: [6, 2.6, 78],
    at: [-60, 2, 97],
    fov: 0.85,
    facts: ['Around 1855 the lake of Tunis reached as far as this crossing.', 'There were holes full of mud here, and open sewers.'],
  },
  {
    id: 'metro',
    name: 'The light metro, Ibn Rachiq',
    x: -106.4,
    z: 86.6,
    eye: [-101.5, 1.7, 94.3],
    at: [-126, 2, 90.4],
    fov: 0.9,
    facts: ['The first line opened on 13 October 1985. Today there are six.', 'Lines 2, 3, 4 and 5 stop here.'],
  },
  {
    id: 'theatre',
    name: 'The municipal theatre',
    x: 11.6,
    z: 137.4,
    eye: [6, 1.7, 146],
    at: [44, 8.2, 153.5],
    fov: 0.95,
    facts: ['It opened on 20 November 1902, in the style called Art Nouveau.', '1,350 people can sit in it.'],
  },
  {
    id: 'cathedral',
    name: 'Cathedral and Ibn Khaldun',
    x: 4,
    z: 292,
    eye: [10, 1.6, 296],
    at: [-46, 11, 306],
    fov: 0.95,
    facts: ['The cathedral of Saint Vincent de Paul opened in 1897.', 'Ibn Khaldun, the historian, was born in Tunis in 1332.'],
  },
  {
    id: 'gate',
    name: 'Bab el Bhar, the gate of the sea',
    x: -4,
    z: 574,
    eye: [-5, 1.6, 584],
    at: [-9.6, 5, 611],
    fov: 0.9,
    facts: ['Once the shore was not far from it. Behind it the Medina begins.', 'The French called it Porte de France.'],
  },
];

const has = (id: string): boolean => String(vars.get('cards')).split(' ').includes(id);
export const owned = (): readonly Card[] => CARDS.filter((c) => has(c.id));

interface View {
  still: Still | undefined;
}

function edge(card: Card | undefined, much: number): void {
  const a = Math.round(much * 255);
  for (let i = 1; i < 5; i += 1) {
    const s = world.find(`Card edge ${i}`)?.sprite;
    if (s) [s.visible, s.tint] = [much > 0.01, (0xf6f1e600 | a) >>> 0];
  }
  for (const [name, text] of [
    ['Card name', card?.name ?? ''],
    ['Card where', 'Tunis'],
  ] as const) {
    const t = world.find(name)?.text2D;
    if (t) [t.visible, t.text, t.tint, t.shadow] = [much > 0.01, text || ' ', (0x2a2420ff & (0xffffff00 | a)) >>> 0, 0];
  }
}

/** The picture is taken, and stays for as long as somebody wants to look at it. */
export function* shows(card: Card, eye: View, say: (words: string) => void): Tale {
  if (!has(card.id)) vars.set('cards', `${String(vars.get('cards'))} ${card.id}`.trim());
  audio.play('take', { volume: 0.5, pitch: 1.5 });
  world.look.fadeColor = 0xffffffff;
  for (let i = 0; i < card.facts.length; i += 1) {
    say(card.facts[i] ?? '');
    for (let t = 0; t < 5.2; t += 1 / 60) {
      const all = i * 5.2 + t;
      eye.still = view([card.eye[0] + all * 0.03, card.eye[1], card.eye[2]], card.at, card.fov - all * 0.004);
      world.look.fade = i === 0 ? 1 - smooth(t / 0.5) : 0;
      edge(card, 1);
      yield;
      if (t > 0.5 && (pressed('use') || pressed('light') || pressed('jump'))) break;
    }
  }
  edge(undefined, 0);
  world.look.fade = 0;
  eye.still = undefined;
}
