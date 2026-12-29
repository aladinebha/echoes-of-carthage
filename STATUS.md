# Where the work stands

29 December 2026.

- **Chapter 1 after the second judgement:** on 29 December the director gave 4.5 out of 10: the fights are better, the enemies come without a reason, the real Tunis is not there. Chapter 1 was made again on the real map, with a story that has a cause (version 5), and with Jolt, Effekseer and Recast in the engine. It is in `game/chapter-1-night/` and on the website. The director has not judged this version.
  - *Tried:* a test program plays the way from the first walk to the last page, in three pieces, without getting stuck. After that the opening, the way of the passers-by, the size of some pictures and the notebook were changed; of those the opening was looked at again, not the whole way. The packed game was started in headless Chrome with real keys, from the title into the first scene.
  - *Repaired on 29 December, after the director got stuck at the theatre:* the first walk went on only within five metres of one point and nothing said so. Now a mark with the distance shows every goal, the task stays readable, and whoever passes beside a goal has reached it too. In the pump room enemies could come up outside the room and end on its ceiling; they come up inside now. `test=wander` lets the test player walk to the theatre first and past every goal: it gets through from the walk to the chamber. The chamber to the last page was played by the straight player.
  - *Changed on 29 December, asked for by the director:* the cars had their bodies the wrong way round and drove backwards; they are turned. Every line is spoken now, by a computer voice for each person, instead of humming. The game begins with a light picture and says so on the first page. An enemy could be pushed behind the wall of the hall, where nobody reaches it; it comes back now.
  - *Measured on the director's laptop* with its built-in graphics (not its RTX 5070), in a window of 1920×1080 and the light picture: about 17 ms of the graphics processor for a picture, 32 to 44 pictures a second on the avenue, 59 on the first page. That is still below the goal of 60.
  - *Changed on 29 December in the afternoon, asked for by the director:* the voices sounded like a robot and the sentences were stiff. All 229 lines were written anew, and each one exists in English and in Tunisian. The first page has a choice of voices. The Tunisian text was written by an AI: it wants the eye of somebody from Tunis. The metro has its real size, stops whoever walks into it, and its door slides open. Enemies climb out beside the lamp and not inside it, and never come up inside the metro or a wall. The camera goes to the open side when a wall is behind it. Nine new effects made with Effekseer.
  - *The voices:* no real person was recorded or imitated. All 229 lines are recorded in English. In Tunisian there are 19, which the director wants to hear before the others are recorded; the others are heard in English until then. A speech recogniser listened to them: it understood the English ones, except for names and numbers that it writes differently, and most of the first 19 Tunisian ones. No person has listened to all of them.
  - *Not tried:* the speed on the RTX 5070, a person who plays it from beginning to end, a real gamepad, a real phone, Safari and Firefox.
  - *Placeholders:* five of the six scenes. The sixth, the invitation, is played now.
- **The story:** version 5 in `team/1-story-and-rules.md`. The director has not judged it yet. Versions 3 and 4 are in `notes/`.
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
| Claude | Chapter I, new: The Night That Never Ended | `game/chapter-1-night/` | third complete version, see above. The director has not judged it |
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
