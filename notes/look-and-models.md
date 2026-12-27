# Look and models: what we know

Written while the first scenes were built, on 27 December 2026. It speaks about the first draft of the story; what counts now is `team/1-story-and-rules.md`.

- **Look**, 2026-12-27: 3D, near to the quality of a good action game on the PlayStation 2, with a touch of the PlayStation 1. That names a level of detail. Characters, places, moves, music and texts of that or any
  other game are not copied.
- **Two pictures**, 2026-12-27: the look lies between them, and is not held back by what the old machines could do. What they say is [below](#the-two-pictures).
- **Story**, 2026-12-27: [first-draft.md](first-draft.md), kept word for word as the director sent it: six chapters, the script, the storyboards, enemies, weapons and three endings. The names of
  websites that stand alone in some lines, and "Pasted text(2).txt", were left over from copying. They are no sources and nothing is taken from there.
- **Plan** of 2026-12-24: a document outside this repository. It was approved, and is older than the look and the story. It is written anew before the first scene is built.

## Where the draft differs from the plan

Where the two differ, the draft is taken, because it is newer. The director has been told so.

| | Plan of 24 December | Draft of 27 December |
|---|---|---|
| Hero | Yassine, alone | Youssef, 18, with his sister Rania, who helps and is played in chapters 5 and 6. His older self is 35: 17 years, where an earlier text had 15 |
| First weapon | a hunter's blade, then Sirocco as the reward | a metal bar that is slow and breaks. Each chapter has a weapon of its own: Witness Edge, Measure Staff, Return Chain, Balance Blades |
| Fight in chapter 1 | combos, launches, hits in the air, a rank for style | clumsy on purpose. The skills come from chapter 2 on, hits in the air in 3 to 5 |
| Enemies of chapter 1 | Shades only | Siltbound, Glass Echo, Herald Fragment |
| The Herald | on the avenue, two phases, tears down the trees | in the Pulse chamber under the street, three phases, beaten with a mechanism |
| Between the fights | a secret way, a page of lore | three puzzles in each chapter (four in the last two), people to talk to, facts about Tunisia that are marked as fact, legend or invention |
| First chapter | 15 to 20 minutes, as a trial | 75 to 90 minutes |

## What the draft asks of the engine, besides the list in the roadmap

- Somebody who walks along, helps, and can be played instead of the hero.
- One place in two states, today and remembered, and a change between them in the middle of a fight.
- Faces that move, for the close-ups of about 33 films. (glTF shapes that morph are not read yet.)
- Water that rises, runs backwards and mirrors another street. The mirror is the first thing that the story shows.

## The two pictures

The two pictures themselves are not kept here, because we do not know who made them.

The director sent them as a target for the look: the first is as coarse as it may get, the second as fine. The old machines give the style and not
the limits: there may be more triangles, more lamps and larger pictures than they could draw.

What both have, so it belongs to the look:

- Night. Cold violet stone and sky, warm yellow windows and lamps, red for the enemy, blue for what is remembered. Each colour means one thing.
- Wet paving that mirrors lamps, windows and glowing things as long upright streaks. It covers half of the picture and does most of the work.
- White fronts with balconies, a clock tower, palms, lamps with two and three lights, a tram with lit windows and people behind them, an old gate of large stones with a sign of light in its arch.
- The camera stands low behind the hero, at the height of the hips, and the hero is large in the picture: half as high as the screen.
- A hero with a clear outline: dark jacket, light shirt, wide grey trousers, light shoes, dark curls, a band around the wrist, the metal bar.
- On the screen: the face with two bars, hits in a row, four things to use in a cross, a small map, and either the name and the bar of the enemy or what is to be done now.

- **A third picture**, 2026-12-27, for the quality: a screenshot of a fight against a very large enemy in a Devil May Cry game of the PlayStation 2. It belongs to others, so it is not
  kept here, and nothing in it is copied. It says how good the models, the surfaces and the light have to be: figures with the proportions of people, made of some thousands of triangles without
  visible corners; painted textures with folds, dirt and ice in them; dark, misty light with a soft glow and one or two strong lamps; a long coat that moves; an enemy that fills a third of the
  picture; dust and light where something hits. Pixels are small there. So the avenue pictures give the place, the colours and the mood, this one gives the quality, and of the PlayStation 1 only
  a touch stays: a little grain and few colours, and no large pixels.

What only the fine one has: a bright trail behind the swing, embers and torn cloth that fly off the Herald, mist over the ground, edges that catch the light of the sign.

| What this asks of the engine | Today |
|---|---|
| Wet ground that mirrors | there since 2026-12-27 (`wet` of a scene), and a puddle can show another place ([looks.md](https://github.com/aladinebha/Retro32/blob/main/docs/looks.md)) |
| Glow of lamps, eyes and signs | there (`glow` of a look) |
| Large pixels or fine ones | there (`lines` of a look, for each project): after the third picture the finer half is meant. The first scene is built once and shown in two or three steps, so that the director can choose |
| A trail behind a weapon | there since 2026-12-27 (`Trail`) |
| Windows and signs that shine by themselves | there since 2026-12-27 (`glow` of a `MeshRenderer`) |
| Embers, smoke, mist | there (particles), but each is one flat picture; mist over a whole street has to be tried |
| Many lamps | the sixteen nearest shine, eight on a phone, without shadows. The pictures have about ten, besides the windows |
| Cloth that swings and tears | not there |

## The first scene, to judge the look

The avenue at night after rain, the puddle that shows another street, Youssef with the metal bar and one swing with a trail, and one Siltbound. It is judged beside the two pictures. It needs
figures that somebody has made well; the first version has some made by code.

Open: in both pictures the Herald stands on the avenue, and in the draft the fight is in the chamber under the street. The director has been asked. The hits in a row and the wide swing are also more
than the clumsy fights that the draft has in chapter 1.

It is built since 2026-12-27. The finished page is in the files of the Claude project, under
`echoes/first-scene-2026-12-27/`: the page to play, the project, the scripts that build it, and a recorded game from beginning to end.

- Youssef walks down the avenue. The puddle in the middle shows robed people in a street with fires who are not there when one looks up. At the shaft he takes the bar, and the Siltbound climbs out
  of the water. It lifts its arm for more than a second before it strikes. Three blows end it, and four hits send Youssef back to the shaft. Then the sign in the gate lights up.
- **V** goes from the middle picture (540 lines) to the coarse one (300 lines, few colours) and the fine one (as fine as the window). Each is a scene of its own with the same things in it.
- The game is 20 MB, mostly the pictures of the models. How fast it runs on a real laptop or phone is not measured yet; the measuring copy is there for that.
- Left out, as planned: cloth, faces, shadows of lamps.

## Chapter 1, part 1: the evening on the avenue

Built on 2026-12-27, after the first scene, with its middle picture. It is in the project's files, under
`echoes/chapter-1-part-1-2026-12-27/`: the page to play, the measuring copy, the project, the scripts that build it, the figures, and a recorded game from beginning to end (3 minutes 47 seconds).

- The order: the first film (shots 1 to 3 of the storyboard), the walk with Rania, the second film at the puddle (shots 4 to 10), the run over the breaking street, and the scene with the Siltbound.
  The draft has one film before the walk. It is cut in two, so that one has walked on the avenue before it breaks.
- In the draft Youssef gets away from the falling street. Here he falls at the end of it, into the same street without people. That explains why Rania is not there in the fight. It is invented, and
  the director can still say no to it.
- Three people talk, and one lid in the ground is looked at. What they tell goes into the notebook (**N**), always marked as a fact, a legend or invented for this game. Sources: the names of the
  avenue from [Wikipedia](https://en.wikipedia.org/wiki/Avenue_Habib_Bourguiba), the aqueduct from the [tentative list of UNESCO](https://whc.unesco.org/en/tentativelists/5685/), the ox hide from
  [Wikipedia, after Virgil](https://en.wikipedia.org/wiki/Byrsa).
- Not measured: how fast it runs on a real laptop or phone. The game is 22.9 MB, more than the 20 MB from which publishing warns.
- Left out: moving lips and faces, voices, and people who run away when the street breaks (they are only gone).
- In the first scene as it was delivered, the mask of the Siltbound did not shine by itself: the script that builds it looked for the mesh in the wrong place. It does here.

## Figures made with Meshy

They are made with the director's own Meshy account. What they cost is said every time. On a paid plan the results belong to the director; Meshy deletes them from its own store after three days, so everything is downloaded at once. The files are not in this repository: they are in the project's files, under `echoes/`, each with a
README that names the steps and what they cost.

| What | Size | Credits |
|---|---|---|
| Youssef, with idle, walk, run and slash | 20,751 triangles, 64 bones, 1.76 m | 59, and 11 for a second skeleton with fingers |
| His iron bar | 3,000 triangles, 95 cm | 39 |
| The Siltbound, with idle, walk, slam, chop, hit and fall | 20,000 triangles, 24 bones, 1.95 m | 62 |
| The avenue: white house, corner house, clock tower, old gate, palm, lamp, tram, open shaft | 5,000 to 16,000 triangles each | 312 |
| The paving, as a picture | 1,024 pixels, repeats | 9 |
| A robed figure for the street in the puddle | 5,000 triangles | 39 |
| Youssef's moves for the scene: heavy swing, hit, step aside, picking up, standing at ease | | 15 |
| Rania, with idle, walk, run, talk, phone, bend and look | 16,000 triangles, 1.68 m | 59 |
| A flower seller, a student and an old man, each with idle, walk, run and one more | 9,000 triangles each | 150 |
| A flower stall, a bench, a taxi | 3,000 to 9,000 triangles | 117 |
| Lighter copies of the white house, the corner house and the palm | 4,000 to 5,000 triangles | 15 |

What was learned:

- The way that works: a picture of the figure from the front with the arms away from the body (text to picture, 9 credits), the model from it (30, with `target_polycount`), the skeleton (5, walking
  and running are in it), and each other movement (3).
- Ask for the skeleton **with fingers** (`include_fingers`, the same price) for whoever holds something. The movements that Meshy has leave the hands open. A script bends each finger around the
  handle, in every movement: `echoes/scripts/grip.py`. The director had seen at once that the bar only touched an open hand.
- `model.import` takes the figures without repairs. The picture has to be handed over as PNG, and maps for bumps and shine are left out, because the engine shows the colour alone.
- Meshy gives one file for each movement. They are put into one file by a script (`merge.py`). The engine should do that itself: "bring in the movements of these files too".
- Something in a hand hangs from the bone `RightHand` (`skeleton.attach`), and has to be turned afterwards with `component.set`, because `skeleton.attach` takes no rotation.
- What glows in the picture (the ring on the mask of the Siltbound) is only light paint until the figure has a second picture that says what shines by itself (`glow`). A script takes it out of the first one.
- A movement can be much longer than a game wants (the chop takes 7.7 seconds). Playing a part of it, faster, is enough: `animation.speed`, and a clip that begins later.
- `remesh` makes a lighter copy of a model for 5 credits. It lays the picture on anew, so what glows has to be taken out of the new picture again.
- In a figure without fingers the bones are a hundred times smaller than a metre: what hangs from the hand needs its place and size times one hundred.
