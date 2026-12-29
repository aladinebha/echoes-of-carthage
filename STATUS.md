# Where the work stands

29 December 2026.

- **The overhaul:** on 28 December the director rated the game 3 out of 10 and gave two new briefs: a real action game, and chapter 1 made completely new. What was weak, with measurements, is in `notes/audit-2026-12-28.md`. The new chapter 1 is in `game/chapter-1-night/` and on the website. It can be played from the first page to the page with the result: the avenue, the road beneath, the chamber, the Crimson Herald in three phases, the reflection. The six scenes between are placeholders that can be replaced one by one; the README there says where each of them begins and where the game goes on.
  - *Tried:* a test program plays all of it, from the first page to the last, in one go. In headless Chrome with real keys and a mouse: the first page, the list of parts, walking, striking, jumping, dodging, looking, pausing, skipping a scene, saving, going on after a reload. A picture of it in a browser with the size and the touch of a phone.
  - *Not tried:* a person who plays it from beginning to end, a real gamepad, a real phone, Safari and Firefox.
  - *Shorter than the brief asks:* the test program needs about ten minutes of pure play and three minutes of scenes. The brief wants 45 to 55 minutes for a person who does not hurry. Nobody has timed a person yet.
- **The story:** version 4 in `team/1-story-and-rules.md`, written by Claude after the director's request for a big rework. The director has not judged it yet. Version 3, on which the first version of the game is built, is in `notes/story-version-3.md`.
- **The whole story** can be played as one game, chapters 1 to 6 and the end with its three endings, with first words. When a chapter ends, the next one begins by itself on the same page. Every chapter is still a project of its own and has a link of its own. The director said to go on without waiting for the others.

| Who | Task | Where it will be | State |
|---|---|---|---|
| ChatGPT | Scenes 1 and 6 as dialogue, then stop until the director has read them | `from-chatgpt/` | not delivered. The director asked Claude to do the work: see the row below |
| ChatGPT | The other seven scenes | `from-chatgpt/` | not delivered. The director asked Claude to do the work: see the row below |
| ChatGPT | 12 key pictures, 24 sounds, 3 tunes, 10 notebook entries | `from-chatgpt/` | not delivered. The director asked Claude to do the work: see the row below |
| Grok | Criticism, 40 references, 6 moving previews, voices of players | `from-grok/` | not delivered. The director asked Claude to do the work: see the row below |
| Claude | Instead of ChatGPT and Grok: criticism, notebook, music and sounds, better places in chapters 1 to 3 | `from-claude/`, `game/chapter-1/` to `game/chapter-3/` | done. Not done: key pictures, references, moving previews, voices of players |
| Claude | Smaller pictures, so that the avenue loads faster | the engine | done: 41.5 MB instead of 77.9 MB. The pictures in `game/avenue/` stay exact; they are packed when the game is published |
| Claude | The avenue by day, with people | `game/avenue-by-day/` | done, the director said yes. Not timed on a real device |
| Claude | Chapter I, new: The Night That Never Ended | `game/chapter-1-night/` | first complete version, see above. The director has not judged it |
| Claude | The Reflection with the city overhead | `game/reflection/` | done, the director said yes. Not timed on a real device |
| Claude | Church, vaults and caves as plain rooms with their riddles | `game/under-the-church/` | done; the people, the lamp and the boy are in `game/chapter-1/` |
| Claude | Chapter 1 as one game, all nine scenes | `game/chapter-1/` | done, playable from the medina to the kitchen. The words are a first version by Claude, because none had come; they can be replaced one by one. The director has not judged them |
| Claude | Chapter 2 as one game, all six scenes | `game/chapter-2/` | done, playable from the white village to the puddle. First words by Claude, they can be replaced one by one. The director has not judged them |
| Claude | Chapter 3 as one game, all seven scenes | `game/chapter-3/` | done, playable from the wheat field to the Iron Colossus. First words by Claude, they can be replaced one by one. Sophonisba and the riders still need human readers. The director has not judged it |
| Claude | Chapter 4 as one game, all five scenes | `game/chapter-4/` | done, playable from the old harbour of Bizerte to the evening at the bridge. First words by Claude, they can be replaced one by one. Ibn Khaldun still needs a historian. The director has not judged it |
| Claude | Chapter 5 as one game, all five scenes | `game/chapter-5/` | done, playable from Lake Ichkeul to the morning after. The player is Rania. First words by Claude, they can be replaced one by one. The director has not judged it |
| Claude | Chapter 6 as one game, all four scenes | `game/chapter-6/` | done, playable from the temple by day to the flood in the evening. First words by Claude, they can be replaced one by one. The director has not judged it |
| Claude | The end as one game: three cups, three endings, January | `game/the-end/` | done, playable from the spring to the title. First words by Claude, except the finished lines of the story. The director has not judged it |
| Claude | The seven parts go on into each other | `game/whole-story/` | done, played in Chrome from the first scene to the last by a program. Choices are not carried from one chapter to the next. Not tried on a phone, in Safari or in Firefox |
| Claude | The game on a website | branch `gh-pages` | done: the whole way, and each place alone |
| Director | The speed test on both devices | | put off by the director for now |

What is not known: how fast the avenue runs on a real phone or computer.
