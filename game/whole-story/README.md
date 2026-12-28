# The whole story as one game

There is no project here. The seven projects in `game/chapter-1/` to `game/chapter-6/` and `game/the-end/` each name the one that follows (`publish.next`), and the website goes from one into the next on the same page. Together they would be far beyond what one project may hold, so they stay seven.

- Whoever presses Play on the website begins with chapter 1. When a chapter is over, "E: go on" leads into the next.
- The title page of a finished chapter says "Go on". That leads to the first chapter that is not finished yet, to the place that was saved last.
- Every chapter keeps its own link, so one can begin anywhere.
- What the player has decided in one chapter is not known in the next.

`title-pictures/` holds the picture of each title page. They are pictures of the game itself.

## How it was tested

`recordings/` holds what the program pressed when it played each chapter from beginning to end. `chain.cjs` opens the published pages in Chrome, hands them these presses instead of those of a keyboard, and compares the state of the game with the recording every 60 steps. On 28 December 2026 all seven parts were played like this in one go, over all six changes of chapter: 3,839 comparisons, none different, no error of the page. After that only the title pages were changed ("Go on" beside "New game", and the new pictures), and chapter 6 and the end were played once more.

It draws only some of the pictures and runs faster than a person plays. So it says that the story can be finished in Chrome, and nothing about how fast it is. Not tested: Safari, Firefox, a phone, touch. Nobody has listened to the sounds critically.
