# Chapter I, new: The Night That Never Ended

The new first chapter, made after the director's two briefs of 28 December 2026. It can be played from the first page to the page with the result. The old chapter 1 (`../chapter-1`) stays as it is.

| Folder | What it is |
|---|---|
| `project/` | The chapter as a project of the engine: open this folder in the editor of Retro32 |
| `build-scripts/` | Everything that makes the project: the places (`site.py`, `under.py`, `hall.py`, `victoire.py`), the scenes (`avenue.py`, `gate.py`, `beneath.py`, `chamber.py`, `surface.py`), the scripts of the game (`game/*.ts`), and the tools with which it is tried (`run.sh`, `whole.sh`) |
| `figures/` | The figures that existed already, with their new movements in one file each. No figure is new |

What works, and what does not yet, stands in `../../STATUS.md`.

## What is real and what is not

The way follows the map (OpenStreetMap, © OpenStreetMap contributors): the clock tower, the avenue, the metro crossing with the stop Ibn Rachiq, the theatre, the cathedral and Ibn Khaldun, Avenue de France, Bab el Bhar. Widths and distances are those of the map. The houses are made after photographs that were only looked at.

**The square at Bab el Bhar** follows a photograph of the director, taken from a roof on the side of the Medina, laid over the map. Looked at from the same place, the gate with its fifteen merlons on each side, the dark pool in the paving, the lamps, the red lanterns over the street, the two rows of clipped trees and the corners of the houses stand where they stand in the photograph. The film in which the Herald is seen first begins at that place.

- *Left out:* the statue of Habib Bourguiba on its horse, because no politician is shown in this game.
- **The great hall** below the city is made up, but not out of nothing: it is a yard for ships after the round harbour of Carthage as Appian describes it (*Punic Wars* 96 and 121), with an island in the middle, two Ionic columns before each dock, and ships that were never finished. Carthage did build a fleet in secret when Rome had closed its harbour, and the Romans heard the hammering day and night. That a yard lies under Tunis is invented.
- *Made up:* the shops and their signs, how the houses between the famous ones look in detail, the arcades at the corner of Rue Charles de Gaulle, the loose tables, chairs and barriers where somebody fights, and everything below the ground.

## What the engine's new parts do here

- **Recast Navigation:** the ways of the enemies and of Rania round walls, cars and tables.
- **Jolt Physics:** loose things that are knocked over, the lumps of the mud, the shards of the glass.
- **Effekseer:** hits, parry, falling apart, breaking, Echo Step, the opening ground, the blow of the Herald, the burning lamps and how they go out, the mud when somebody climbs out, electric arcs, splashes, dust under the feet, the waking chamber; the arc of light of each blow of the bar, the waves of water and of fire that the Herald sends over the ground, the water of the ring that boils and bursts, the light in his cracks at the end; the walls of moving water that close a fight in; the jets of steam and the leaking valves in the pump room; rain, starlings, falling leaves, dust in the air. The sources are in `build-scripts/effects/*.efkproj` and open in the Effekseer editor; `efk.py` wrote them.

**The rain tells the story:** it falls on the walk, stands still in the air as long as a lamp of Carthage burns, falls all at once when the lamp goes out, and rises at Bab el Bhar. `game/air.ts` does this and everything else that is in the air. `airsounds.py` made its sounds out of noise and tones.

## The voices

All 245 spoken lines are recorded in English, and the first 19 in Tunisian too, as a test for the director; a line that has no Tunisian recording yet is heard in English. "Voices" on the first page changes the language; the words below the picture stay English. All of it was made by a computer, no person was recorded and no real voice was imitated:

- **VoxCPM2** (openbmb, Apache-2.0) made one voice for each person of the story out of a description in words.
- **voxcpm-tn** (Code-Quasar, Apache-2.0), a VoxCPM2 trained for Tunisian, speaks the Tunisian lines in those voices.
- **Chatterbox Turbo** (Resemble AI, MIT) speaks the English lines in them.

`build-scripts/tools/lines.json` holds every line: who says it, the English and the Tunisian text. **The Tunisian text was written by an AI and wants the eye of somebody from Tunis**: change a line there, and it can be spoken again.
`build-scripts/voices/` holds the recordings (`say-…` English, `tn-…` Tunisian), `voices.json` their lengths. `tools/cast.py` made the voices, `tools/cast/` holds them (whoever records more lines takes these, so that everybody keeps the same voice), `tools/record.py` and `tools/chatter.py` speak, `tools/voices.py` cleans the recordings and gives the
radio, the Herald and the Keeper their sound, and `saying.py` puts them into the project. The models are not in this repository. To replace a voice by an actor's, put a recording with the same name in the folder, write its length in seconds
in `voices.json`, and build again.

## The picture

The game begins with the picture "Low", so that it runs on a laptop without a graphics card of its own. The first page says that it can be better: Picture, then "Normal" or "Top". This is `publish.picture` in `project/project.json`.

## The six scenes that are placeholders

Five of them play by themselves in the engine, with cameras, movements, words and sounds. Each one is a file of its own in `project/cinematics/` and can be changed in the editor (Animate, Cinematic Studio) or replaced as a whole: a file with
the same `id` is played in the same place. Whether a scene is watched, skipped or missing, the game goes on at the same point. Skip: press `E`, `Enter`, `Space`, the left mouse button or `A` twice. At the bottom of the picture stands
which placeholder it is; that line is the track `label`.

| Scene | When it begins | Length | What is seen (cameras, where everybody stands) | What they say | Movements that a final version wants | Where the game goes on |
|---|---|---|---|---|---|---|
| **CIN-CH01-01 The Invitation** | "Begin" on the first page | no film any more | Four lines, white on black, then the two before the clock tower. After the first words the player walks. The walk with its talks is played, and the ground opens at the metro stop | see `team/1-story-and-rules.md`, section 6 A | Two people who walk beside each other and talk; Youssef draws back when the ground opens | At the metro stop, between the rails |
| **CIN-CH01-02 The First Echo** | At the still water, at the end of the road beneath | 26 s, 5 shots | From above: the two at the edge of the water, the room is whole in the mirror. Their faces. The mirror shows three people | "It's the same room. Only whole." "How many people do you see in there?" "Two. Why?" "I see three." | Rania bends to the water; both look up slowly | Youssef at (24, -71.2), Rania beside him, both walk on to the door |
| **CIN-CH01-03 The Herald Awakens** | When the last sluice runs and somebody comes to the ring | 22.5 s, 6 shots | The two before the ring, the floor lights up in the knock. The water turns red, the Herald comes out of it. Its face. Youssef's face. It strikes the ground behind the ring | "Youssef... don't." "I wasn't planning to." "The Hinge has awakened." "I really need people to stop calling me that." | The Herald pulls itself out of the ring; a step back by Youssef | First phase. Youssef at the south of the ring, the Herald behind it, Rania at the wall |
| **CIN-CH01-04 The Broken Weapon** | When the second phase is won | 21 s, 7 shots | The blow, the bar breaks. Youssef with half of it. Rania at the edge of the hall. The three channels light up and tie themselves to the Herald | "The chamber! It's reacting to it!" "What does that mean?" "I need to reach the controls!" "Of course you do!" | The bar breaks in his hands; Rania runs along the wall and works at the controls | Third phase. Youssef at (4, 9.6), the Herald hangs over the ring, Rania at the controls |
| **CIN-CH01-05 The Herald Defeated** | After the third of the last blows | 29 s, 7 shots | The Herald on its knees before the ring, its face cracks. It lifts its hand to him. It falls to clay. A house key lies in the clay | "You came back too early." "What?" "A key. From him." | The Herald kneels down and falls apart; Youssef picks up the key | The picture goes dark, then the avenue |
| **CIN-CH01-06 The Reflection** | After the talk about the notebook | 40 s, 6 shots | The shard beside Mum's drawing of the same sign, the sign answers. The last tram. The two at the taxi. A puddle: in the mirror stands an older man where nobody stands. Youssef's face. The empty avenue | "So... are we done?" "No." "I had a feeling." "We need to go to Carthage." "Tomorrow?" "Yes. You need sleep." "Finally, something sensible." "Don't let her open it." | Both lean over the notebook; Youssef stops and turns around | Black, then the page with the result |

## Trying one thing alone

`build-scripts/run.sh` builds the project, plays it without a window and takes pictures. `check=` begins at a step (`avenue`: begin, bar, stop, door, steps, last, after; `gate`: france, gate; `chamber`: echo, herald, second, third). `test=` lets the Herald do only one thing (wait, wave, charge, leap, sweep, slash, two, thrust, sink, nothing) or plays only one scene (`test=cin-ch01-03`). `whole.sh` lets the test player play everything.
The scripts contain the paths of the computer that they were made on.
