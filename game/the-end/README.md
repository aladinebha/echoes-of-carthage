# The end of the story, complete

**This file tells how it ends.** Three scenes as one game (`project/`, opens in the engine): `cups`, `rim`, `january`. The player is Youssef.

1. **The spring in the evening.** Three cups are filled from one spring at the same moment: Rania inside, Youssef outside, the older one between them. A ring closes on the water, and one presses when it meets the small one, three times. Then the Siltbound come. For each one that is struck down, two come up. This fight cannot be won and it cannot be lost: when the player stops striking, they grow slower and sink back, and it is quiet.
2. **The basin of the first night.** The boy still stands there. There is no menu; where Youssef stands and what he does is the ending. Anywhere at the water he can call Rania. Beside the boy he can stand in his place. In front of the boy he can kneel down, put the cup on the ground and ask. After the first two endings the player can go back to the basin. After the third, Youssef goes to the others and asks each of them, and then the story goes on.
3. **January, the avenue.** A table, a suitcase, the dancer, a drum that is only heard. Rania leaves. A ball rolls to Youssef's foot, and this time he looks up.

The game is saved at the start of every place, when the cups are full, and when the boy has run off.

## The words

The lines that were finished in section 8 of the story stand word for word: the talk of the first ending, "Are you still there?" with its answer, the question to the boy, the farewell of the older Youssef, and the goodbye in January. Everything else in `build-scripts/talk/end-*.txt` is a **first version by Claude** and can be replaced: change the text file and build again; the names in square brackets and the headings have to stay.

The names Rogatus, Zohra, Slim, Mbarka and Felix are ordinary first names chosen by Claude for people who are invented. The director may change them. The names of the boy and of the dancer are heard by nobody and stand nowhere. That two people in the water say nothing, and that Rania already has their names, is all the game tells about them.

The line on the rim is still not shown. Its words have to come from the Amazigh reader.

## The notebook in this part

**spring**

- Fact. The three cups are worth nothing. Clay, tin, wood.
- Fact. Alone none of them stays full.

**rim**

- The line on the rim. I can read it now.
- It isn't a prayer and it isn't a warning. It's a question.

**names**

- Rogatus. Zohra. Slim. Mbarka. Felix.
- And one line that she filled in herself.

**january**

- To do. Pack. Call him when I land. Buy a new notebook.

## How it was tested

A program played it on the engine without a screen, in one run from the first talk to the title. In separate runs it played the two other endings and went back to the basin after each. It also came to the quiet without striking once, was hit by a Siltbound, and pressed too early and too late at the ring. In a real browser (Chrome, drawing without a graphics card) only the beginning was tried with real keys. Not tested: Safari, Firefox, a phone, touch, and how fast it runs. Nobody has listened to the sounds critically.

## How it is built

`build-scripts/make7.sh` puts it together from chapter 1's project, the figures of chapter 2 and a folder with the new ones (`lab.ts`, `lab7.json`). `rooms10.py` makes the suitcase and the ring, `build7.py` the scenes, `game7/` holds the scripts, `t7/` the steps of the program that played it. The paths are those of the computer it was built on. New from Meshy: kneeling down for Youssef (6 credits, 3 of them for a try with the wrong skeleton).
