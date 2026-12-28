# Chapter 6, The Spring of Zaghouan, complete

Four scenes as one game (`project/`, opens in the engine): `temple`, `gallery`, `chamber`, `flood`. The player is Youssef.

1. **The temple above the spring, by day.** Rania is on the other side and writes. Youssef can talk to her where there is water. Nader pumps, and villagers wait with their jugs.
2. **The gallery of the old water.** It is dry, and she cannot hear him. With every wheel he shuts, some water comes back, and with it her voice.
3. **The chamber of the spring.** A gate with two names, and the older Youssef. He is not struck back at. One steps aside, stays out of the water and says her name.
4. **The temple in the evening.** The pumps are switched off one by one, and the water goes on rising. People come out of it who were forgotten.

Her name is written on Youssef's hand. The letters wash off with time, with blows and when he touches somebody out of the water. They come back when he says her name near water, because she answers.

The game is saved at the start of every place. Whoever loses all letters in the chamber stands at the way in again, and what Rania has answered stays.

This is not the end of the story. The three cups, the three endings and the last scene on the avenue come after it.

## The words

Every line in `build-scripts/talk/ch6-*.txt` is a **first version by Claude**, except the talk after the fight, which was finished in the story and stands word for word. To replace a talk, change its text file and build again; the names in square brackets and the headings have to stay.

The gallery and the chamber behind the temple are invented. The real water channel starts at the temple and is lower than the one here.

## The notebook in this chapter

**temple**

- Fact. From this spring water ran to Carthage, 132 kilometres.
- Fact. The basin has steps, so that people could fill their jugs.

**repair**

- Fact. It was destroyed three times, and three times repaired.
- I haven't found the name of anybody who carried the stones.

**rain**

- Fact. Omek Tannou: children carry a doll from door to door.
- Women pour water over it, so that rain comes.

**dog**

- Fact. A man was forgiven, because he gave a thirsty dog water.
- A hadith. Bukhari, 2363.

**cup**

- Fact. "A cup of cold water", for one of the little ones.
- The Gospel of Matthew, 10:42.

**gate**

- Two names. I know the handwriting.

The temple was built after three written descriptions: [Roman Art Lover](https://www.romeartlover.it/Ziqua.html), [Ancient History Sites](https://www.ancient-history-sites.com/?p=196635) and [Zaghouan Aqueduct on Wikipedia](https://en.wikipedia.org/wiki/Zaghouan_Aqueduct). Photographs could not be loaded that day, so nobody has compared it with a picture yet. The numbers of the hadith and of the Gospel come from part 12 of `team/1-story-and-rules.md` and were not looked up again.

## How it was tested

A program played it on the engine without a screen, in one run from the first talk to the last picture and the new beginning. In separate runs it let itself be hit until no letter was left, stepped into the water on purpose, and touched the people out of the water. In a real browser (Chrome, drawing without a graphics card) only the beginning was tried with real keys. Not tested: Safari, Firefox, a phone, touch, and how fast it runs. Nobody has listened to the sounds critically.

## How it is built

`build-scripts/make6.sh` puts it together from chapter 1's project, the figures of chapter 2 and a folder with the new ones (`lab.ts`, `lab6.json`). `rooms9.py` makes the places, `build6.py` the scenes, `game6/` holds the scripts, `t6/` the steps of the program that played it. The paths are those of the computer it was built on. New from Meshy: the woman with the jugs, and one more move for the older Youssef (56 credits).

## What follows

When this chapter is over and the player presses E, the website goes on with the end by itself (`publish.next` in `project/project.json`, `world.nextGame()` in the last script). Opened in the engine, the chapter begins again instead. What the player has done here is not carried over into the end.

On 28 December 2026 the whole story was played in Chrome from the first scene to the last, over all six changes of chapter. The keys were those of the program that had played each chapter before, handed to the published page, and the state of the game was the same at every point where the two were compared.
