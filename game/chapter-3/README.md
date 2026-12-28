# Chapter 3, complete

Seven scenes as one game (`project/`, opens in the engine): `field`, `house`, `ways`, `camp`, `hall`, `measure`, `colossus`.

1. **Field.** A harbour that lies in a wheat field. An anchor holds the gate, and Nader gives a bucket of water.
2. **House with the fish.** Water poured on the dust shows the mosaic, and the mosaic becomes the sea.
3. **Broken roads.** What water remembers is whole for a few seconds: touch, then run.
4. **Camp of the riders.** Riding without reins. Then the camp burns, and the horses have to be let out.
5. **Hall in Cirta.** King Masinissa, a cup, and Sophonisba behind the curtain.
6. **The Measure.** Three hollows. He sees what belongs in them, she can read how much.
7. **Iron Colossus.** It is made whole with water so that it kneels, and it is opened three times. Then the older Youssef stands in the way.

The game is saved at the start of every place. A fight that is lost begins again there.

## The words

Every line in `build-scripts/talk/ch3-*.txt` is a **first version by Claude**, except the parts that were finished in the story, which stand word for word. To replace a talk, change its text file and build again; the names in square brackets and the headings have to stay.

Still to be read by people who know:

- the scene with Sophonisba. Her death is not shown and not praised, but somebody who knows about writing on suicide should read it before it counts as finished;
- the camp, the riders and the king (an Amazigh reader). No Numidian letters were invented; the place for them is empty.

## How it was tested

A program played it on the engine without a screen, in two runs that overlap: from the field to the Measure, and from the Measure to the last picture and the new beginning. It also lost the fight with the Colossus on purpose. In a real browser (Chrome, drawing without a graphics card) only the beginning was tried with real keys. Not tested: Safari, Firefox, a phone, touch, and how fast it runs.

## How it is built

`build-scripts/make3.sh` puts it together from chapter 1's project, the figures of chapter 2 and a folder with the new ones (`lab.ts`, `lab3.json`). `rooms4.py` and `props3.py` make the places and things, `horse3.py` the skeleton and the moves of the horse, `aim.py` the seat of the rider, `build3.py` the scenes, `game3/` holds the scripts, `t3/` the steps of the program that played it. The paths are those of the computer it was built on.

## Improved on 28 December 2026

- Wheat, olive trees and dry grass are cut-out plants now, and the ground of the Reflection is wet.
- Music and sounds are our own, computed by `build-scripts/sounds.py`: one tune in several versions, a background for every kind of place, and the single sounds. Nobody has listened to them critically yet.
- N opens Rania's notebook. The pages stand in `from-claude/ch1-3-notebook_v1.md`.
- What was repaired in the story, and what is still open, stands in `from-claude/ch1-3-critic_v1.md`.
- After this a program played the chapter again, in overlapping parts. In a real Chrome only the beginning was tried.

## What follows

When this chapter is over and the player presses E, the website goes on with chapter 4 by itself (`publish.next` in `project/project.json`, `world.nextGame()` in the last script). Opened in the engine, the chapter begins again instead. What the player has done here is not carried over into chapter 4.

On 28 December 2026 the whole story was played in Chrome from the first scene to the last, over all six changes of chapter. The keys were those of the program that had played each chapter before, handed to the published page, and the state of the game was the same at every point where the two were compared.
