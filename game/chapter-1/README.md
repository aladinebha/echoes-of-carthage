# Chapter 1, complete

Nine scenes as one game (`project/`, opens in the engine), from the watchmaker in the medina to the kitchen: `medina`, `avenue`, `evening`, `reflection`, `church`, `below`, `ladder`, `herald`, `kitchen`.

1. **Medina.** The watch that runs backwards, the perfume seller, the gold lane, the jasmine.
2. **Avenue by day.** The dancer, the building site, a ball out of the crowd (E kicks it back), and the envelope at the café.
3. **Evening.** The quarrel, the drum in the water, and the ground that opens.
4. **Reflection.** The bar in the fence, the first fight, the key, the dry puddles and the three that chase him to the lit door.
5. **Church.** The basin, and the bench that has to be pulled from two sides.
6. **Below.** The lamp, the wall of names, the writer who looks for a word, the riddle of the three channels, the diary and the father, and the boy at the pool. The lamp has to be found, or she cannot write.
7. **Ladder.** The writing on the rung, the head of the serpent, and eleven rows of blades. A touch makes him slide down a part of the way.
8. **The Herald.** Three parts, then the watch in the puddle, the cup and the name.
9. **Kitchen.** The coffee, the basil, the film and the street.

The game is saved at the start of every place, so a fight that is lost begins again there and not at the start.

## The words

ChatGPT had not delivered the dialogues, and the director said to go on without waiting. So every line in `build-scripts/talk/` is a **first version by Claude**. The parts that were finished in the story (puddle, above, makloub, pool, foot, meeting) stand word for word. To replace a talk, change its text file and build again; nothing else depends on the wording, only on the names in square brackets and on the headings.

## How it was tested

A program played every part on the engine without a screen, and from the watchmaker to the foot of the ladder in one single run; ladder, Herald and kitchen in a second one. In a real browser (Chrome, drawing without a graphics card) only the start was played with real keys: walking and the talk with the watchmaker. Not tested: Safari, Firefox, a phone, touch, and how fast it runs.

## How it is built

`build-scripts/make1.sh` makes the project out of the older joined game and a folder with the new figures, rooms, pictures, sounds and talks (`lab.ts`, `lab1.json`). `scene.py` and `build1.py` put the scenes together, `game/` holds the scripts. The paths in them are those of the computer it was built on. It needs an engine from 27 December 2026 or later.

The small boy is made from Youssef's own figure, smaller and with a larger head: the service that makes the figures refuses pictures of children.

## Improved on 28 December 2026

- The market lane, the clock tower and the inside of the cathedral were rebuilt after photographs that the director took or chose.
- Music and sounds are our own, computed by `build-scripts/sounds.py`: one tune in several versions, a background for every kind of place, and the single sounds. Nobody has listened to them critically yet.
- N opens Rania's notebook. The pages stand in `from-claude/ch1-3-notebook_v1.md`.
- What was repaired in the story, and what is still open, stands in `from-claude/ch1-3-critic_v1.md`.
- After this a program played the chapter again, in overlapping parts. In a real Chrome only the beginning was tried.

## What follows

When this chapter is over and the player presses E, the website goes on with chapter 2 by itself (`publish.next` in `project/project.json`, `world.nextGame()` in the last script). Opened in the engine, the chapter begins again instead. What the player has done here is not carried over into chapter 2.

On 28 December 2026 the whole story was played in Chrome from the first scene to the last, over all six changes of chapter. The keys were those of the program that had played each chapter before, handed to the published page, and the state of the game was the same at every point where the two were compared.
