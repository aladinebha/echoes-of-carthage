# Echoes of Carthage

A story game that runs in a browser. A brother and a sister from Tunis: one is in the real city, the other in its reflection under the water. It is made with the engine [Retro32](https://github.com/aladinebha/Retro32).

**Careful, this gives everything away.** The repository is public while the game is being made, and it holds the whole story, the end included. If you want to play the game one day without knowing it, do not open `team/` and `notes/`.

## Where things are

| Folder | What | Who writes there |
|---|---|---|
| `team/` | The story and its rules, and the list of tasks for each AI. Start with [1-story-and-rules.md](team/1-story-and-rules.md) | Claude, after a yes from the director |
| `from-chatgpt/` | Dialogue, pictures, sounds, notebook entries | ChatGPT |
| `from-grok/` | Criticism, references, moving previews. Nothing from here goes into the game | Grok |
| `from-claude/` | Rooms and scenes to judge, before they come into the game | Claude |
| `game/chapter-1-night/` | Chapter I, new, on the real map of Tunis: an action game from the clock tower to Bab el Bhar at night, and below it to the Crimson Herald. Its films are placeholders to replace | Claude |
| `game/chapter-1/` | Chapter 1, complete: nine scenes from the medina to the kitchen, with a first version of the words | Claude |
| `game/chapter-2/` | Chapter 2, complete: six scenes from the white village to the puddle, with a first version of the words | Claude |
| `game/chapter-3/` | Chapter 3, complete: seven scenes from the wheat field to the Iron Colossus, with a first version of the words | Claude |
| `game/chapter-4/` | Chapter 4, complete: five scenes from the old harbour of Bizerte to the lifting bridge, with a first version of the words | Claude |
| `game/chapter-5/` | Chapter 5, complete: five scenes from Lake Ichkeul to the morning after, played as Rania, with a first version of the words | Claude |
| `game/chapter-6/` | Chapter 6, complete: four scenes at the spring of Zaghouan, with a first version of the words | Claude |
| `game/the-end/` | The end of the story: three scenes, three endings, with a first version of the words. Its README tells how it ends | Claude |
| `game/whole-story/` | How the seven parts go on into each other, their title pictures, and how the whole story was played in Chrome | Claude |
| `game/avenue/` | The avenue in its best picture, as a tour of seven views. It cannot be played yet | Claude |
| `game/avenue-by-day/` | The avenue on a Saturday afternoon, with people. It can be walked through as Youssef | Claude |
| `game/reflection/` | The avenue under the water, with the real city overhead, up to the cathedral. It can be walked through | Claude |
| `game/under-the-church/` | The church, the vaults and the caves with the riddle of the spring. It can be walked through, from the church door to the ladder behind the pool | Claude |
| `game/older-evening/` | The evening on the avenue in the older street. It can be played, 3 to 4 minutes | Claude |
| `game/models/` | Every figure, movement, building and thing that was made for the game, as GLB files that Blender and other programs open, with a list and pictures: [the list](game/models/README.md) | Claude |
| `notes/` | The first draft of the story, and what we know about the look and the models | Claude |

How everybody works at the same time is in [AGENTS.md](AGENTS.md). Where the work stands is in [STATUS.md](STATUS.md).

## To play it

**In the browser: https://aladinebha.github.io/echoes-of-carthage/** That page is the branch `gh-pages`, which holds only the finished website. Claude puts new places there.

Get the engine, build it as its README says, then open a folder with `project.json` as a project in the editor. To check one: `node tools/src/retro32.ts check <folder>`.

Finished pages as one file are not kept here, because they are larger than GitHub allows. They are in the files of the Claude project. The models are here, in [game/models/](game/models/README.md).

## Rights

Map data © OpenStreetMap contributors, ODbL. The voices of the new Chapter I were made by a computer and belong to no real person: Tunisian with voxcpm-tn (Apache-2.0), English with Chatterbox Turbo (MIT), and the sound of each voice with VoxCPM2 (Apache-2.0). Models were made with the director's own Meshy account. Some signs still carry names of real places: they have to be cleared or changed before anything is sold. There is no licence on this repository: everybody can read it, but all rights to the story, the figures, the pictures and the game stay with its owner. The engine is free for everybody, and it has its own repository.
