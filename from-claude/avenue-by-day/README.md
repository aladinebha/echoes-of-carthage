# The avenue by day, with people

A Saturday afternoon in September on the avenue: the first place of chapter 1, before anything has happened. One walks through it as Youssef, and Rania walks along. It waits for the yes of the director, and is not in `game/` yet.

![Six views of a walk down the avenue](pictures.jpg)

## What is there

- About 225 metres to walk, from the west end to near the clock tower, on the middle of the avenue between the trees.
- Up to 41 people: 18 walk, 9 sit on benches, 7 pairs stand and talk. Up to 10 cars, and the metro that crosses.
- Day instead of evening: sun, blue sky, shade under the trees, lamps off. The red salt is gone.
- The shops have invented or general names, in Arabic and French. No real shop is named here.

## What is not there

- Dialogue. It comes from ChatGPT, for scenes 1 to 3.
- The boy with the ball, and anything else that begins the story.
- A measured speed. It was never timed on a real phone or computer.

## To change it

| What | Where |
|---|---|
| How many people | The variable `crowd`, now 24. In the game the key C goes through 24, 36, 0 and 12 |
| How many cars | The variable `traffic`, now 6, at most 10 |
| How fast the two walk | `walk` and `hurry` of the script `walker` on Youssef |
| Sun, sky and haze | `build-scripts/light.ts` and `DAY` in `build-scripts/city.ts` |

`project/` opens in the editor. `build-scripts/` shows how it was made, but it needs the raw models, which are not in this repository.

Map data © OpenStreetMap contributors, ODbL. Models were made with the director's Meshy account.
