# The Reflection, with the city overhead

The place of scene 3 in chapter 1, after the fall: the same avenue under the water, cold and without anybody, and the real one hanging overhead. The director said yes to it on 27 December 2026.

![Four views: Rania in a puddle, the city overhead, the square, the lit door of the cathedral](pictures.jpg)

## What is there

- It begins with a look at the real street from below. Then the camera comes down to Youssef.
- About 100 metres of avenue to walk, then the square, up to the steps of the cathedral. Its door is the only light down here.
- Rania is in six puddles along the way, and is always at the next one before he is. She also walks in the real street overhead. Holding Space looks up to her.
- Overhead: people, taxis and the metro, on a Saturday evening.
- Down here: bare pale trees, black water, red salt, and things from other times: Roman columns, two carriages, two fishing boats.

## What is not there

- The fall itself, and all dialogue.
- The Siltbound. It belongs to scene 4.
- The inside of the church. It is the next task.
- A measured speed. Two cities are drawn here and mirrored once more in the water, so this is probably the heaviest place so far. It was never timed on a real phone or computer.

## To change it

| What | Where |
|---|---|
| How high the real city hangs | `HIGH` in `build-scripts/reflection.ts`, now 60 metres |
| How many people and cars are overhead | The variables `crowd` and `traffic` |
| Where the puddles are | `PUDDLES` in the script `beyond`, and the things called Puddle in the scene |
| Colour of the cold and of the warm light | `ambient` and `ground` of the sun |

`project/` opens in the editor. `build-scripts/` shows how it was made, but it needs the raw models, which are not in this repository.

Map data © OpenStreetMap contributors, ODbL. Models were made with the director's Meshy account.
