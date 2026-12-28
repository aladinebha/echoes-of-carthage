# Chapter 4, The World That Was Lost, complete

Five scenes as one game (`project/`, opens in the engine): `port`, `keyhouse`, `quay`, `pier`, `bridge`.

1. **Old harbour of Bizerte.** The sea rises and falls too fast. Three ropes have to be loosened at the right moment, and the fisherman gives back their father's boots with a note in them.
2. **House with the key.** An Andalusian courtyard. The water in the fountain has to be still before it shows anything.
3. **Quay of the lost ships.** Ibn Khaldun waits for a ship that sank in 1384. A lamp, a bell and a horn, each at the right height of the water.
4. **Abyssal Admiral.** His chain has to catch on the bollards, and ships run against the pier. He is not killed: he is allowed to land.
5. **Evening at the lifting bridge.** The older Youssef says how it ended for him.

The game is saved at the start of every place. A fight that is lost begins again there, and the bollards that were won stay won.

## The words

Every line in `build-scripts/talk/ch4-*.txt` is a **first version by Claude**, except the parts that were finished in the story, which stand word for word. To replace a talk, change its text file and build again; the names in square brackets and the headings have to stay.

Still to be read by people who know: Ibn Khaldun and his family (a historian), and the pilgrim's story of the cup. No name was invented for his wife and children: a ship's horn covers them, and the notebook says so.

## The notebook in this chapter

**bridge**

- Fact. The bridge of Bizerte lifts for the ships. The whole town waits.
- On the back of his note: bread, milk, shoes. He meant to come back.

**keys**

- Fact. People driven out of Spain settled here in the 17th century.
- Legend: that the families kept the keys. This family says it's a fact.

**clock**

- Fact. The clock of Testour runs backwards.
- Legend: why.

**waiter**

- Fact. Ibn Khaldun, born in Tunis in 1332. Judge, and writer of history.
- Fact. In 1384 his family died in a shipwreck off Alexandria.
- Invention: that he is still waiting.

**names**

- He wrote down the names of hundreds of kings.
- I looked for the name of his wife. I haven't found it yet.

**bowl**

- Legend. A golden cup, lost in Mecca, came up out of the sand of Kairouan.
- What was lost can come back. But not as you left it.

Every claim comes from part 12 of `team/1-story-and-rules.md`; the links there were not opened again.

## How it was tested

A program played it on the engine without a screen, in one run from the first talk to the last picture and the new beginning. It also lost the fight on purpose, three times, in the build before the last small repairs. In a real browser (Chrome, drawing without a graphics card) only the beginning was tried with real keys. Not tested: Safari, Firefox, a phone, touch, and how fast it runs. Nobody has listened to the music critically.

## How it is built

`build-scripts/make4.sh` puts it together from chapter 1's project, the figures of chapter 2 and a folder with the new ones (`lab.ts`, `lab4.json`). `rooms7.py` and `props3.py` make the places and things, `build4.py` the scenes, `game4/` holds the scripts, `t4/` the steps of the program that played it. The paths are those of the computer it was built on. The figures and the two ships were made with Meshy (349 credits).

## What follows

When this chapter is over and the player presses E, the website goes on with chapter 5 by itself (`publish.next` in `project/project.json`, `world.nextGame()` in the last script). Opened in the engine, the chapter begins again instead. What the player has done here is not carried over into chapter 5.

On 28 December 2026 the whole story was played in Chrome from the first scene to the last, over all six changes of chapter. The keys were those of the program that had played each chapter before, handed to the published page, and the state of the game was the same at every point where the two were compared.
