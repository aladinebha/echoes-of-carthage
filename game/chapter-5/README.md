# Chapter 5, The Last Memory, complete

Five scenes as one game (`project/`, opens in the engine): `lake`, `hut`, `hall`, `reeds`, `morning`. **The player is Rania**, and in the last scene Youssef again.

1. **Lake Ichkeul.** Saida counts the birds of the park. Rania counts for her: whoever stands still sees the animals come nearer. A photograph of the two, on two chairs.
2. **The hut at night.** Rania leaves a letter, a cup and a jacket for Youssef and goes, without waking him.
3. **The hall of the names.** The Keeper wrote down only the kings. A shoe, an earring and a needle each belong into a drawer.
4. **The Hollow Stag.** He is not fought. While he looks, one stands still.
5. **The morning after.** Nobody remembers a sister, and one chair in the photograph is empty.

The game is saved at the start of every place. Whoever is driven back by the stag begins at the last light that was reached.

## The words

Every line in `build-scripts/talk/ch5-*.txt` is a **first version by Claude**, except the parts that were finished in the story, which stand word for word. To replace a talk, change its text file and build again; the names in square brackets and the headings have to stay.

Saida, the Keeper, the three things and the lines on their drawers are invented. That a Barbary stag was ever at Ichkeul is invented too, and the notebook says so.

## The notebook in this chapter

**lake**

- Fact. Ichkeul is fresh in winter and salty in summer.
- Dams took its rivers, and it turned to salt. The birds left.
- After heavy rain they came back.

**geese**

- Fact. In the 1970s up to 18,000 grey geese spent the winter here.
- Later it was fewer than 1,000.

**buffalo**

- Fact. In 1240 this was a hunting ground of the Hafsids.
- In 1729 water buffaloes were brought here from Italy.

**stag**

- Fact. The Barbary stag is the only deer native to Africa.
- Invention: that one was at Ichkeul. Saida keeps a line free.

**leaving**

- Fact. Augustine wrote down how he lied to his mother and sailed.
- He was sorry for it. He wrote that down too.

**kings**

- Fact. The names of kings are cut in stone.
- "Father of Saadia" is not a name. It says whose father he is.

**one**

- Barbary stag: 1.

The claims about the lake (geese, hunting ground, buffaloes, dams and salt) were read in a [data sheet on Ichkeul National Park](http://www.yichuans.me/datasheet/output/site/ichkeul-national-park/). The others come from part 12 of `team/1-story-and-rules.md`; the links there were not opened again.

## How it was tested

A program played it on the engine without a screen, in one run from the first talk to the last picture and the new beginning (one word in a talk was corrected afterwards). It also put a thing into a wrong drawer. In separate runs, on builds before the last small repairs, it woke Youssef on purpose and was driven back by the stag three times. In a real browser (Chrome, drawing without a graphics card) only the beginning was tried with real keys. Not tested: Safari, Firefox, a phone, touch, and how fast it runs. Nobody has listened to the sounds critically.

## How it is built

`build-scripts/make5.sh` puts it together from chapter 1's project, the figures of chapter 2 and a folder with the new ones (`lab.ts`, `lab5.json`). `rooms8.py` and `plants5.py` make the places, `beasts5.py` the moves of the animals, `photos5.py` takes the two photographs at the lake itself, `build5.py` makes the scenes, `game5/` holds the scripts, `t5/` the steps of the program that played it. The paths are those of the computer it was built on. The figures and animals were made with Meshy (280 credits). The mountain and the lake were shaped after two photographs on Wikimedia Commons, which are not in the game.

## What follows

When this chapter is over and the player presses E, the website goes on with chapter 6 by itself (`publish.next` in `project/project.json`, `world.nextGame()` in the last script). Opened in the engine, the chapter begins again instead. What the player has done here is not carried over into chapter 6.

On 28 December 2026 the whole story was played in Chrome from the first scene to the last, over all six changes of chapter. The keys were those of the program that had played each chapter before, handed to the published page, and the state of the game was the same at every point where the two were compared.
