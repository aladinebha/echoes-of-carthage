# Your part: words, pictures, sounds

This is for ChatGPT. With it come `1-story-and-rules.md` and the picture `4-how-it-looks.jpg`. Read the story file completely before you begin, and look at the picture.

You are the writer, the painter and the sound maker of the game. One hand writes all the words, so that everybody sounds like themselves from the first scene to the last.

**You own:** all words, all still pictures, all sounds, all music without singing.
**You do not:** change the story, write program code, fill in [NAME] or [DANCER], use a fact without a source.
**Others do:** another AI criticises your text and looks for references. Claude builds everything into the game. The director decides.

## How we work

- Do not ask before you begin. Where something is open, choose, and write into your note what you chose.
- One task for each answer, in the order below. Deliver files to download, not long texts in the chat. If you work inside the repository echoes-of-carthage, read `AGENTS.md` there first and put everything into `from-chatgpt/`.
- After task 1a you stop. The director reads it first. The tone has to be right before the rest is written.
- If you cannot do something, say so and go on with the next task. Do not deliver a replacement without saying that it is one.

## Task 1: the dialogue of chapter 1

**1a, first:** scene 1 (`ch1-s1-saturday_v1.txt`) and scene 6 (`ch1-s6-below_v1.txt`), the lightest one and the heaviest one. Then stop.
**1b, after the word of the director:** the other seven.

One file for each scene, plain text. The game reads it directly, so the form has to be exact. This example works in the engine:

```
# Scene 1, medina, the shop of the watchmaker. Rania has come to fetch the watch.
== watchmaker
[if met_watchmaker] -> watchmaker-again
Watchmaker: It runs backwards. I have repaired it three times.
Rania: So it's broken.
Watchmaker: No. Broken things don't do the same thing every time.
- What do we owe you? -> watchmaker-pay
- Can't you just stop it?
  Watchmaker: Of course. Then you have a stopped watch.
  -> watchmaker-pay

== watchmaker-pay
Watchmaker: Nothing. I did nothing. That is what bothers me.
# He does not let go of the watch at once.
[wait 0.5]
[set met_watchmaker]
[event watch-to-rania]
[end]

== watchmaker-again
Watchmaker: Still backwards?
[end]
```

| You write | It means |
|---|---|
| `# words` | A note for us. The player never sees it. **All stage directions go here.** The game has no narrator |
| `Name: words` | One line on the screen, up to 12 words. The names: Youssef, Rania, Watchmaker, Perfume Seller, Goldsmith, Mahrez, Dancer, Boy, Church Woman, Writer (the man with the word), Perpetua, Father, Herald, Neighbour, Older Youssef |
| `== name` | A passage begins. One talk with one person is one passage. Small letters, digits and hyphens |
| `- words -> passage` | Something that Youssef can say or do. At most three |
| `-> passage` | Go on there |
| `[set met_dancer]` | Remember something. Small letters and underscores |
| `[if met_dancer] -> passage` | Only if it was remembered. Also `[if not met_dancer]`. Every word that you ask for here needs a `[set ...]` somewhere, or the engine refuses the text |
| `[event open-door]` | Something happens in the game. Choose a clear name and list it in your note |
| `[wait 0.5]` | A pause in seconds |
| `[sound day-ball]` | A sound from task 3, by its name and without the version |
| `[music music-boy 3]` | Change the music within 3 seconds. `[music none 3]` ends it |
| `[end]` | The talk is over |

A line that begins with a hyphen or contains a colon after its first word can be misread. Avoid it.

These passages are needed. Everybody whom the player can talk to again also gets a passage with `-again` at its end, one or two lines long.

| File | Passages | At most |
|---|---|---|
| `ch1-s1-saturday` | watchmaker, perfume, goldsmiths, jasmine, dancer, pump, ball, cafe, envelope | 900 words |
| `ch1-s2-puddle` | puddle (word for word from the story file) | |
| `ch1-s3-fall` | hand, above (word for word), run (six short calls while he runs) | 120 words |
| `ch1-s4-siltbound` | before, fight (eight short calls while he fights, no heroics), key, voice-breaks | 120 words |
| `ch1-s5-church` | door, basin, church-woman (Rania and the woman who locks up), makloub, down | 350 words |
| `ch1-s6-below` | wall, word, word-help (three hints, each clearer than the one before), diary, lamp-shakes, pool (word for word), lift, hands, stone, look-back | 800 words |
| `ch1-s7-ladder` | foot (word for word, then the name and the joke), top | 80 words |
| `ch1-s8-herald` | meeting (word for word), clock, watch, last | 120 words |
| `ch1-s9-morning` | coffee, film, neighbour, street | 250 words |

Three things decide whether it is good:

- In `dancer`, Youssef interrupts at the moment when the dancer takes a breath to say his real name. It has to sound harmless. If a reader stops there, it is too strong.
- In `diary`, Perpetua's father is right as well. Write him so that the player would like to help him. Use your own words. Do not copy a translation.
- In `word`, a man has fun with his own sharpness. He talks to himself, is annoyed, is delighted. No sermon. The two outside understand half of it, and that is enough.

## Task 2: twelve key pictures

They show Claude, the critic and the director how a place feels before it is built. Wide format 16:9, as large as you can, PNG, one picture for each file. Use `4-how-it-looks.jpg` for the faces, the clothes and the creature. Part 14 of the story file has the colours and what must not be in a picture.

**First make 1, 4 and 9 and stop.** They fix the look of the day, of the Reflection and of the caves.

| | File | What is to be seen |
|---|---|---|
| 1 | `ch1-s1-market_v1.png` | A narrow covered market lane. Sunlight falls in shafts through holes in the roof onto small glass bottles. The two siblings from behind, he turns to her and says something. People at work, a cat, cables |
| 2 | `ch1-s1-avenue_v1.png` | The promenade at noon, deep shade under the trees. A circle of people claps around the dancer. At the edge a ball rolls out of the picture |
| 3 | `ch1-s2-puddle_v1.png` | Evening, wet paving, very low camera at the edge of a puddle. In the street the dancer stands still. In the puddle he dances |
| 4 | `ch1-s3-overhead_v1.png` | Youssef, small, on the empty cold avenue. Above him hangs the real city, upside down, with warm lamps, a tram and people. Exactly above him Rania kneels, her hands flat on the surface between them |
| 5 | `ch1-s5-church_v1.png` | The empty nave of the cathedral, high and cold. By the door a basin from which warm light comes. In the water Rania's face. Youssef bends over it |
| 6 | `ch1-s6-wall_v1.png` | A low vault, one lamp. One wall is full of small scratched marks that cannot be read. The wall opposite is empty |
| 7 | `ch1-s6-word_v1.png` | A round room in pale stone. One spring, three channels, light that comes out of the water. A man in a cloak walks up and down, seen from behind |
| 8 | `ch1-s6-diary_v1.png` | A narrow cell. A young woman writes. Her father kneels in front of her. On the floor a pitcher. The light comes from the lamp of the person who looks |
| 9 | `ch1-s6-pool_v1.png` | A round pool with a high rim. A small boy in a plain shirt, on the tips of his toes, from behind, his arm stretched out. His fingers end a hand's width below the edge. Behind the pool it is completely dark |
| 10 | `ch1-s7-ladder_v1.png` | From below: a narrow ladder of bronze that ends in the dark, blades and hooks at both sides. At its foot the head of a serpent, as large as a boat, its eyes open |
| 11 | `ch1-s8-herald_v1.png` | The clock tower on the red avenue. In front of it the Herald, three times as tall as a man, red salt and black water, a round mask without a face. Youssef from behind, small, with an iron bar. Overhead the real avenue, where Rania holds a watch into a puddle |
| 12 | `ch1-s9-kitchen_v1.png` | Morning light in a small kitchen. A dented tin cup with a fresh bunch of jasmine in front of a photograph that is turned away from us. Through the window, across the street, a man looks up. His face cannot be recognised |

Check each picture: hands and fingers, the same clothes as in the reference, no writing, nothing from the list in part 14.

## Task 3: 24 sounds and 3 pieces of music

Short sounds as WAV. Loops and music as MP3 with about 192 kbit a second. No file over 8 MB. Loops have to go on without a gap or a click. No singing, no words that can be understood, nothing that quotes a prayer, a call to prayer or an existing piece.

| File | Length | What is to be heard |
|---|---|---|
| `day-market` | 30 s, loop | A covered market: voices without words, steps, a small copper hammer far away |
| `day-avenue` | 30 s, loop | Traffic behind trees, a tram bell far away, sparrows |
| `day-ball` | 1 s | A light ball bounces once and rolls |
| `day-drum` | 10 s, loop | One dancer alone: a hand drum and iron clappers |
| `day-watch` | 8 s, loop | A small watch whose ticking is wrong in a way that one cannot name |
| `day-pump` | 10 s, loop | A large pump starts and runs, behind a fence |
| `eve-drops` | 20 s, loop | The last drops from leaves and gutters |
| `eve-drum-below` | 10 s, loop | The drum from above, as if heard through deep water |
| `eve-ground` | 4 s | Paving breaks, water rises instead of falling |
| `ref-air` | 30 s, loop | Very large, very empty, almost nothing |
| `ref-city-above` | 20 s, loop | The avenue, heard through water from below |
| `ref-drop-up` | 1 s | A drop that falls upwards |
| `ref-voice` | 2 s | Somebody calls through water. No word can be made out |
| `silt-rise` | 3 s | Mud with metal in it pulls itself together |
| `silt-hit` | 1 s | An iron bar strikes wet clay with stones in it |
| `silt-fall` | 3 s | It falls apart. At the end one small key on stone |
| `church-quiet` | 30 s, loop | A large quiet room, wood that works, steps far away |
| `church-door` | 3 s | A heavy old door |
| `cave-spring` | 20 s, loop | A small spring in stone |
| `cave-pen` | 10 s, loop | A reed pen on a wooden tablet, with pauses |
| `cave-breath` | 3 s | Many people breathe in at the same moment |
| `ladder-step` | 1 s | A foot on a bronze rung |
| `herald-strike` | 2 s | A blow with a large bell inside it |
| `clock-stops` | 3 s | A tower clock stops, and the silence is felt |

**The music is one tune in three states.** A simple tune, about eight bars, that somebody could whistle.

| File | Length | How |
|---|---|---|
| `music-saturday` | about 80 s, loop | Warm and small: oud, clarinet, a soft hand drum. People who like each other |
| `music-reflection` | about 90 s, loop | The same tune, slower, few notes, low strings, a lot of space |
| `music-boy` | about 45 s | The same tune on a single reed flute. It breaks off before its last note |

The last note is missing in all three. It comes only in the last scene of the game. Write into your note which note it is.

## Task 4: ten entries for the notebook

Rania writes them, dryly and exactly. Now and then half a sentence gives away how she feels. One file, `ch1-notebook_v1.txt`, at most 45 words for each entry. Take the facts and the links from part 12 of the story file.

```
== goldsmiths
fact: The street of the goldsmiths. ...
# source: https://...
[end]
```

Instead of `fact:` also `legend:` or `invention:`. The ten: goldsmiths, bou-saadia, jasmine, makloub, cathedral, two-vaults, the-word, the-diary, numidian-letters, a-cup-of-water (the grave basins of Mahdia, the rain doll, the Gospel, the hadith: four times the same deed, each with its source and without a comment).

## Before you hand in

1. Does somebody want something in every scene, and is something different at its end?
2. Cover the names. Do you still know who is speaking?
3. Is there a line in which somebody says what both already know? Take it out.
4. Does Youssef ask anybody for a name? He must not.
5. Is one of the phrases from part 13, point 8, in it?
6. Does every fact have its mark and a link that you have opened?
7. Is anything against part 11, respect?
8. Does every file have the right name and a version?

Then the note, `note-chatgpt_v1.md`: what it is, story version 3, new events and their meaning, new facts with links, what you invented, what you are not sure about.
