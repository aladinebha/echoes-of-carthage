# Chapter 2, complete

Six scenes as one game (`project/`, opens in the engine): `village`, `grave`, `beach`, `night`, `temple`, `lane`.

1. **Village.** The white lane above the sea. The nails on three doors, the doughnut seller, and the door with the bird.
2. **Grave.** Water from the well for the basin on the father's grave, for the birds.
3. **Beach.** The ruins by the sea in the evening, and a lamp that burns only in the water.
4. **Night on the shore.** Monica waits for a ship. A flame has to be carried to three fires: running costs the flame, and the waves take it.
5. **The burning temple.** The Ashen Oracle. She is not beaten with blows: three small fires are put out with water, and at last she is given the cup.
6. **Lane.** The puddle, a shoelace, and who stands on the other side.

The game is saved at the start of every place. A fight that is lost begins again there.

## The words

Every line in `build-scripts/talk/ch2-*.txt` is a **first version by Claude**, except the parts that were finished in the story, which stand word for word. To replace a talk, change its text file and build again; the names in square brackets and the headings have to stay.

Still to be read by people who know: the custom of the basin on the grave (a Muslim reader), and Monica (a Christian reader).

## How it was tested

A program played all six scenes in one single run on the engine without a screen, from the first line to the last picture, and began again. It also lost the fight on purpose. In a real browser (Chrome, drawing without a graphics card) only the first talk and walking in the lane were tried with real keys. Not tested: Safari, Firefox, a phone, touch, and how fast it runs.

## How it is built

`build-scripts/make2.sh` puts it together from chapter 1's project and a folder with the new figures, rooms, sounds and talks (`lab.ts`, `lab2.json`). `rooms3.py` makes the places, `build2.py` the scenes, `game2/` holds the scripts, `t2/whole.txt` the steps of the program that played it. The paths are those of the computer it was built on.
