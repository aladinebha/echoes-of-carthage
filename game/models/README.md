# Models, figures and movements

Everything that was modelled for Echoes of Carthage, one GLB file each, so that it can be used again: in this game, in another one, or in Blender. GLB is an open format with the shape, the pictures and the movements in one file.

| Folder | What is in it | Files | Size | Who made it |
|---|---|---|---|---|
| [figures/](figures) | People, enemies and animals, with their skeleton and all their movements | 41 | 160 MB | Meshy |
| [movements/](movements) | Single movements without a figure, for the skeleton that Meshy gives its figures | 68 | 11 MB | Meshy |
| [things/](things) | Buildings, vehicles, trees and other things | 44 | 178 MB | Meshy |
| [places/](places) | Houses, streets and rooms, most of them to scale after the map or after photographs | 69 | 118 MB | scripts by Claude |
| [objects/](objects) | Lamps, furniture, plants, tools and other small things | 119 | 24 MB | scripts by Claude |

**Careful, this gives things away:** the names and the pictures show figures and places from the whole story.

## Good to know

- One unit is one metre, y points up. The figures stand on the ground at 0 and look towards +z.
- **Blender:** File, Import, glTF 2.0. The movements of a figure are its actions. **Retro32:** drop the file into the editor.
- A file in `movements/` holds a skeleton with one movement and no body. All the people and enemies here have the same 22 bones with the same names, so every movement fits every one of them. The animals have other bones. The first word of the name says for whom the movement was made; elsewhere the hands and feet end up a little off, because the bones differ in length.
- The pictures on people and enemies have 2048 points a side; the game uses smaller ones, so that it loads quickly.
- Houses are modelled as far as one sees them from the street. From behind they are open.
- Houses that stand on the map (Bab el Bhar and the square, the ground of the avenue, the blocks for the distance) have their real size. Pieces of one place fit together when they stand at the same point.
- A few materials shine by themselves (windows, lamps). A viewer without glow shows them a little paler. Things that only the game can draw, such as running water, sparks and mirrors, are not here.

**Checked on 29 December 2026:** the validator of Khronos finds no error in any of the 341 files, and three.js, an ordinary viewer in the browser, opened every figure, thing, place and object; the pictures below were taken with it. Not tried: Blender, Unity, Unreal and Godot.

**Rights:** as for the whole repository, see [the main page](../../README.md#rights). Figures, things and movements were made with the director's own Meshy account. `places/avenue-ground`, `places/avenue-far-houses` and the houses at the gate were built on the map: map data © OpenStreetMap contributors, ODbL.

The models are written by scripts. Whoever changes one in Blender saves it under a new name, so that the next run does not write over it.

## Figures

![Figures](pictures/figures.jpg)

| File | What it is | Height | Triangles | Movements | Size |
|---|---|---|---|---|---|
| [admiral](figures/admiral.glb) | The Admiral, an empty uniform with a lantern for a head | 3.97 m | 14,000 | 7: idle, walk, throw, swing, hit, kneel, pull | 5.6 MB |
| [buffalo](figures/buffalo.glb) | Water buffalo of Lake Ichkeul | 1.60 m | 5,000 | 3: idle, feed, walk | 0.6 MB |
| [clerk](figures/clerk.glb) | Man in a light blue shirt | 1.73 m | 9,000 | 4: walk, run, sit, idle | 3.5 MB |
| [colossus](figures/colossus.glb) | The Iron Colossus | 2.68 m | 24,000 | 6: idle, walk, slam, swing, hit, kneel | 6.0 MB |
| [dancer](figures/dancer.glb) | Dancer in patchwork, with a cap of shells | 1.68 m | 14,000 | 5: idle, dance, talk, breath, walk | 4.7 MB |
| [farmer](figures/farmer.glb) | Farmer with a straw hat | 1.62 m | 12,000 | 2: idle, talk | 3.8 MB |
| [father](figures/father.glb) | Man of antiquity in a cloak | 1.73 m | 12,000 | 4: idle, talk, plead, kneel | 4.9 MB |
| [fisher](figures/fisher.glb) | Fisherman with a red cap | 1.68 m | 9,000 | 3: idle, talk, look | 3.7 MB |
| [flamingo](figures/flamingo.glb) | Flamingo | 1.46 m | 3,500 | 3: idle, feed, walk | 0.4 MB |
| [friend](figures/friend.glb) | Young woman with a braid | 1.70 m | 9,000 | 5: walk, run, sit, talk, idle | 3.9 MB |
| [goose](figures/goose.glb) | Greylag goose | 0.85 m | 3,000 | 3: idle, feed, walk | 0.4 MB |
| [hatem](figures/hatem.glb) | Hatem, the father | 1.75 m | 12,000 | 2: idle, talk | 3.4 MB |
| [herald](figures/herald.glb) | The Crimson Herald, with a clock for a face | 2.45 m | 20,000 | 20: idle, walk, charge, two, wait, wave, leap, sweep, slash, thrust, jump, call, cast, hit, back, pain, shock, down, up, fall | 4.9 MB |
| [jugwoman](figures/jugwoman.glb) | Woman in striped cloth, who carries water | 1.55 m | 12,000 | 3: idle, talk, give | 4.7 MB |
| [keeper](figures/keeper.glb) | The keeper in a coat of paper | 1.80 m | 12,000 | 3: idle, talk, give | 6.2 MB |
| [keeperwoman](figures/keeperwoman.glb) | Woman with grey hair and glasses | 1.49 m | 10,000 | 2: idle, walk | 3.8 MB |
| [keywoman](figures/keywoman.glb) | Old woman with an apron, who has the key | 1.58 m | 9,000 | 2: idle, talk | 3.6 MB |
| [king](figures/king.glb) | Numidian king with a red cloak | 1.78 m | 13,000 | 3: idle, talk, kneel | 3.9 MB |
| [leila](figures/leila.glb) | Leila | 1.62 m | 12,000 | 2: idle, talk | 3.5 MB |
| [monica](figures/monica.glb) | Woman of antiquity with a white veil | 1.55 m | 12,000 | 4: idle, kneel, talk, walk | 4.2 MB |
| [mother](figures/mother.glb) | Woman with a blue headscarf | 1.63 m | 9,000 | 4: walk, run, sit, idle | 3.5 MB |
| [nader](figures/nader.glb) | Nader, the engineer | 1.77 m | 12,000 | 2: idle, talk | 3.9 MB |
| [older](figures/older.glb) | The older Youssef | 1.75 m | 14,000 | 7: idle, walk, talk, slash, dodge, hit, sit | 4.2 MB |
| [oldman](figures/oldman.glb) | Old man in a coat | 1.71 m | 9,000 | 5: walk, run, talk, sit, idle | 3.5 MB |
| [oracle](figures/oracle.glb) | The Oracle, a crown and torn cloth | 2.21 m | 20,000 | 7: idle, walk, cast, cast2, slam, hit, fall | 4.8 MB |
| [perpetua](figures/perpetua.glb) | Young woman of antiquity in a long dress | 1.54 m | 12,000 | 3: idle, sit, talk | 4.0 MB |
| [pilgrim](figures/pilgrim.glb) | Woman in white and beige cloth | 1.60 m | 8,000 | 2: idle, talk | 3.3 MB |
| [queen](figures/queen.glb) | Queen in a yellow robe | 1.60 m | 13,000 | 2: idle, talk | 3.7 MB |
| [rania](figures/rania.glb) | Rania, his sister | 1.68 m | 16,000 | 11: walk, run, talk, phone, bend, look, idle, kneel, hit, sneak, sit | 5.8 MB |
| [rider](figures/rider.glb) | Numidian rider with a fleece | 1.66 m | 12,000 | 4: idle, talk, sit, walk | 4.8 MB |
| [silt](figures/silt.glb) | Siltbound, an enemy of mud | 1.93 m | 20,000 | 18: idle, walk, drag, run, slam, chop, swipe, wild, hit, flinch, fall, thrown, down, up, climb, scream, shock, hop | 4.4 MB |
| [stag](figures/stag.glb) | Stag of reeds and bones | 3.10 m | 16,000 | 6: idle, graze, look, walk, lower, charge | 3.4 MB |
| [steed](figures/steed.glb) | Horse, brown, with a rope round its neck | 1.54 m | 9,000 | 3: idle, walk, run | 0.9 MB |
| [student](figures/student.glb) | Young woman in a yellow raincoat | 1.65 m | 9,000 | 5: walk, run, call, sit, idle | 3.7 MB |
| [vendor](figures/vendor.glb) | Seller with a red felt cap and an apron | 1.73 m | 9,000 | 5: walk, run, talk, sit, idle | 3.8 MB |
| [waiter](figures/waiter.glb) | Man with a turban and a dark cloak | 1.71 m | 9,000 | 3: idle, talk, look | 4.1 MB |
| [warden](figures/warden.glb) | Warden of the nature park | 1.62 m | 9,000 | 3: idle, talk, look | 3.6 MB |
| [writer](figures/writer.glb) | Writer of antiquity | 1.72 m | 12,000 | 4: idle, talk, walk, think | 4.2 MB |
| [young](figures/young.glb) | Young man in a white shirt | 1.81 m | 9,000 | 5: walk, run, sit, talk, idle | 4.0 MB |
| [youssef](figures/youssef.glb) | Youssef, the hero, with everything he does in a fight | 1.78 m | 20,751 | 37: calm, walk, run, ready, sprint, fore, back, left, right, l1, l2, l3, launch, sweep, chop, leap, thrust, air1, air2, plunge, finish, counter, guard, roll, spin, hop, jump, fall, land, hurt, down, up, vault, climb, hang, pick, kneel | 4.5 MB |
| [youssef-story](figures/youssef-story.glb) | Youssef, other movements: sitting, sleeping, waking, working | 1.56 m | 20,751 | 15: idle, walk, run, heavy, hit, dodge, pick, calm, climb, hang, fall, sit, sleep, wake, kneel | 6.5 MB |

## Movements

| File | Name in the library of Meshy | Number there | Made for | Seconds |
|---|---|---|---|---|
| [herald-axe-spin-attack](movements/herald-axe-spin-attack.glb) | Axe Spin Attack | 238 | herald | 2.53 |
| [herald-charged-spell-cast](movements/herald-charged-spell-cast.glb) | Charged Spell Cast | 125 | herald | 2.7 |
| [herald-double-combo-attack](movements/herald-double-combo-attack.glb) | Double Combo Attack | 92 | herald | 2.87 |
| [herald-electrocution-reaction](movements/herald-electrocution-reaction.glb) | Electrocution Reaction | 172 | herald | 4.7 |
| [herald-head-hold-in-pain](movements/herald-head-hold-in-pain.glb) | Head Hold in Pain | 391 | herald | 3.73 |
| [herald-heavy-hammer-swing](movements/herald-heavy-hammer-swing.glb) | Heavy Hammer Swing | 128 | herald | 1.87 |
| [herald-hit-reaction-1](movements/herald-hit-reaction-1.glb) | Hit Reaction 1 | 179 | herald | 1.23 |
| [herald-knock-down](movements/herald-knock-down.glb) | Knock Down | 187 | herald | 2.53 |
| [herald-spin-down-and-stand-up](movements/herald-spin-down-and-stand-up.glb) | Spin Down and Stand Up | 100 | herald | 8.03 |
| [herald-standard-forward-charge](movements/herald-standard-forward-charge.glb) | Standard Forward Charge | 510 | herald | 0.67 |
| [herald-step-back](movements/herald-step-back.glb) | Step Back | 543 | herald | 0.9 |
| [herald-sword-judgment](movements/herald-sword-judgment.glb) | Sword Judgment | 102 | herald | 4.37 |
| [herald-thrust-slash](movements/herald-thrust-slash.glb) | Thrust Slash | 240 | herald | 3.03 |
| [silt-behit-flyup](movements/silt-behit-flyup.glb) | BeHit FlyUp | 7 | silt | 1.53 |
| [silt-climbing-up-wall](movements/silt-climbing-up-wall.glb) | Climbing Up Wall | 444 | silt | 2.03 |
| [silt-crawl-backward](movements/silt-crawl-backward.glb) | Crawl Backward | 549 | silt | 1.0 |
| [silt-double-combo-attack](movements/silt-double-combo-attack.glb) | Double Combo Attack | 92 | silt | 2.87 |
| [silt-electrocution-reaction](movements/silt-electrocution-reaction.glb) | Electrocution Reaction | 172 | silt | 4.7 |
| [silt-knock-down](movements/silt-knock-down.glb) | Knock Down | 187 | silt | 2.53 |
| [silt-ladder-climb-finish](movements/silt-ladder-climb-finish.glb) | Ladder Climb Finish | 435 | silt | 4.03 |
| [silt-left-slash](movements/silt-left-slash.glb) | Left Slash | 97 | silt | 3.2 |
| [silt-mummy-stagger](movements/silt-mummy-stagger.glb) | Mummy Stagger | 113 | silt | 4.87 |
| [silt-reaping-swing](movements/silt-reaping-swing.glb) | Reaping Swing | 99 | silt | 5.93 |
| [silt-run-fast](movements/silt-run-fast.glb) | Run Fast | 16 | silt | 0.5 |
| [silt-spin-down-and-stand-up](movements/silt-spin-down-and-stand-up.glb) | Spin Down and Stand Up | 100 | silt | 8.03 |
| [silt-stand-dodge](movements/silt-stand-dodge.glb) | Stand Dodge | 156 | silt | 1.43 |
| [silt-stand-dodge-2](movements/silt-stand-dodge-2.glb) | Stand Dodge 2 | 162 | silt | 2.3 |
| [silt-zombie-scream](movements/silt-zombie-scream.glb) | Zombie Scream | 386 | silt | 2.83 |
| [youssef-attack](movements/youssef-attack.glb) | Attack | 4 | youssef | 2.8 |
| [youssef-axe-spin-attack](movements/youssef-axe-spin-attack.glb) | Axe Spin Attack | 238 | youssef | 2.5 |
| [youssef-behit-flyup](movements/youssef-behit-flyup.glb) | BeHit FlyUp | 7 | youssef | 1.5 |
| [youssef-charged-slash](movements/youssef-charged-slash.glb) | Charged Slash | 242 | youssef | 2.2 |
| [youssef-charged-upward-slash](movements/youssef-charged-upward-slash.glb) | Charged Upward Slash | 221 | youssef | 3.17 |
| [youssef-combat-idel](movements/youssef-combat-idel.glb) | Combat Idel | 89 | youssef | 1.67 |
| [youssef-counterstrike](movements/youssef-counterstrike.glb) | Counterstrike | 90 | youssef | 6.5 |
| [youssef-double-combo-attack](movements/youssef-double-combo-attack.glb) | Double Combo Attack | 92 | youssef | 2.83 |
| [youssef-forwardleft-run-fight](movements/youssef-forwardleft-run-fight.glb) | ForwardLeft Run Fight | 9 | youssef | 0.57 |
| [youssef-forwardright-run-fight](movements/youssef-forwardright-run-fight.glb) | ForwardRight Run Fight | 10 | youssef | 0.57 |
| [youssef-heavy-hammer-swing](movements/youssef-heavy-hammer-swing.glb) | Heavy Hammer Swing | 128 | youssef | 1.83 |
| [youssef-jump-and-slam-back-down](movements/youssef-jump-and-slam-back-down.glb) | Jump and Slam Back Down | 382 | youssef | 2.73 |
| [youssef-jump-attack](movements/youssef-jump-attack.glb) | Jump Attack | 86 | youssef | 5.87 |
| [youssef-knock-down](movements/youssef-knock-down.glb) | Knock Down | 187 | youssef | 2.5 |
| [youssef-lean-forward-sprint](movements/youssef-lean-forward-sprint.glb) | Lean Forward Sprint | 509 | youssef | 0.57 |
| [youssef-left-slash](movements/youssef-left-slash.glb) | Left Slash | 97 | youssef | 3.17 |
| [youssef-quick-step-and-spin-dodge](movements/youssef-quick-step-and-spin-dodge.glb) | Quick Step and Spin Dodge | 384 | youssef | 1.17 |
| [youssef-reaping-swing](movements/youssef-reaping-swing.glb) | Reaping Swing | 99 | youssef | 5.9 |
| [youssef-regular-jump](movements/youssef-regular-jump.glb) | Regular Jump | 466 | youssef | 1.87 |
| [youssef-right-hand-sword-slash](movements/youssef-right-hand-sword-slash.glb) | Right-hand Sword Slash | 219 | youssef | 1.5 |
| [youssef-roll-dodge](movements/youssef-roll-dodge.glb) | Roll Dodge | 158 | youssef | 1.83 |
| [youssef-roll-dodge-2](movements/youssef-roll-dodge-2.glb) | Roll Dodge 2 | 160 | youssef | 2.0 |
| [youssef-run-and-jump](movements/youssef-run-and-jump.glb) | Run and Jump | 463 | youssef | 2.33 |
| [youssef-run-fast](movements/youssef-run-fast.glb) | Run Fast | 16 | youssef | 0.47 |
| [youssef-spin-down-and-stand-up](movements/youssef-spin-down-and-stand-up.glb) | Spin Down and Stand Up | 100 | youssef | 8.0 |
| [youssef-sprint-and-sudden-stop](movements/youssef-sprint-and-sudden-stop.glb) | Sprint and Sudden Stop | 531 | youssef | 2.0 |
| [youssef-stand-dodge](movements/youssef-stand-dodge.glb) | Stand Dodge | 156 | youssef | 1.4 |
| [youssef-stand-dodge-1](movements/youssef-stand-dodge-1.glb) | Stand Dodge 1 | 157 | youssef | 1.27 |
| [youssef-stand-dodge-2](movements/youssef-stand-dodge-2.glb) | Stand Dodge 2 | 162 | youssef | 2.27 |
| [youssef-stand-dodge-3](movements/youssef-stand-dodge-3.glb) | Stand Dodge 3 | 164 | youssef | 4.33 |
| [youssef-sword-judgment](movements/youssef-sword-judgment.glb) | Sword Judgment | 102 | youssef | 4.33 |
| [youssef-sword-parry](movements/youssef-sword-parry.glb) | Sword Parry | 147 | youssef | 1.83 |
| [youssef-thrust-slash](movements/youssef-thrust-slash.glb) | Thrust Slash | 240 | youssef | 3.0 |
| [youssef-triple-combo-attack](movements/youssef-triple-combo-attack.glb) | Triple Combo Attack | 105 | youssef | 4.33 |
| [youssef-unarmed-vault](movements/youssef-unarmed-vault.glb) | Unarmed Vault | 428 | youssef | 0.83 |
| [youssef-walk-fight-back](movements/youssef-walk-fight-back.glb) | Walk Fight Back | 20 | youssef | 1.7 |
| [youssef-walk-fight-forward](movements/youssef-walk-fight-forward.glb) | Walk Fight Forward | 21 | youssef | 1.7 |
| [youssef-weapon-combo](movements/youssef-weapon-combo.glb) | Weapon Combo | 199 | youssef | 3.67 |
| [youssef-weapon-combo-1](movements/youssef-weapon-combo-1.glb) | Weapon Combo 1 | 202 | youssef | 3.5 |
| [youssef-weapon-combo-2](movements/youssef-weapon-combo-2.glb) | Weapon Combo 2 | 241 | youssef | 4.5 |

## Things

![Things](pictures/things.jpg)

| File | What it is | Width, height, depth | Triangles | Size |
|---|---|---|---|---|
| [bench](things/bench.glb) | Bench | 1.91 × 0.97 × 0.73 m | 3,000 | 2.7 MB |
| [boat-blue](things/boat-blue.glb) | Blue fishing boat | 1.90 × 0.91 × 0.77 m | 5,000 | 3.5 MB |
| [boat-white](things/boat-white.glb) | White boat | 1.90 × 1.48 × 0.92 m | 7,000 | 3.7 MB |
| [buffalo-still](things/buffalo-still.glb) | Buffalo that stands still, without a skeleton | 0.63 × 1.09 × 1.90 m | 5,000 | 2.9 MB |
| [cafe-terrace](things/cafe-terrace.glb) | Terrace of a café | 1.60 × 1.90 × 1.55 m | 8,000 | 6.3 MB |
| [car-blue](things/car-blue.glb) | Blue car | 1.90 × 0.84 × 0.98 m | 12,000 | 3.1 MB |
| [car-grey](things/car-grey.glb) | Small grey car | 1.90 × 0.74 × 0.96 m | 12,000 | 4.6 MB |
| [carriage](things/carriage.glb) | Railway carriage | 1.90 × 1.10 × 0.78 m | 9,000 | 3.6 MB |
| [cathedral](things/cathedral.glb) | Cathedral of Tunis | 1.17 × 1.52 × 1.90 m | 24,000 | 7.7 MB |
| [cathedral-first](things/cathedral-first.glb) | Cathedral, first try | 0.99 × 1.48 × 1.90 m | 34,000 | 5.5 MB |
| [clock-tower-lattice](things/clock-tower-lattice.glb) | Clock tower | 0.67 × 1.90 × 0.66 m | 5,000 | 3.9 MB |
| [clock-tower-white](things/clock-tower-white.glb) | White clock tower | 0.32 × 1.90 × 0.32 m | 10,000 | 3.3 MB |
| [column-broken](things/column-broken.glb) | Broken column | 0.80 × 1.90 × 0.83 m | 7,000 | 3.6 MB |
| [crystals-ground](things/crystals-ground.glb) | Red crystals on the ground | 1.91 × 1.08 × 1.84 m | 10,000 | 3.9 MB |
| [crystals-wall](things/crystals-wall.glb) | Red crystals on a wall | 1.68 × 1.90 × 1.29 m | 9,000 | 4.0 MB |
| [drill](things/drill.glb) | Drilling rig | 1.81 × 1.90 × 0.69 m | 9,000 | 4.5 MB |
| [flamingo-still](things/flamingo-still.glb) | Flamingo that stands still, without a skeleton | 0.47 × 1.90 × 1.30 m | 3,500 | 2.9 MB |
| [flower-stall](things/flower-stall.glb) | Flower stall | 1.90 × 1.90 × 1.27 m | 8,888 | 3.8 MB |
| [gate-first](things/gate-first.glb) | Gate, first try | 1.90 × 1.41 × 0.55 m | 12,000 | 4.3 MB |
| [goose-still](things/goose-still.glb) | Goose that stands still, without a skeleton | 0.67 × 1.67 × 1.90 m | 3,000 | 3.3 MB |
| [horse-still](things/horse-still.glb) | Horse that stands still, without a skeleton | 0.45 × 1.59 × 1.90 m | 9,000 | 2.5 MB |
| [house-colonial](things/house-colonial.glb) | House with balconies | 1.88 × 1.88 × 1.78 m | 7,986 | 4.6 MB |
| [house-corner](things/house-corner.glb) | Corner house | 1.16 × 1.90 × 1.13 m | 4,980 | 3.9 MB |
| [house-deco](things/house-deco.glb) | White block of the 1930s | 1.90 × 1.39 × 0.80 m | 7,930 | 3.6 MB |
| [house-white](things/house-white.glb) | White house | 1.91 × 1.90 × 1.28 m | 4,500 | 3.9 MB |
| [iron-bar](things/iron-bar.glb) | The iron bar | 0.04 × 0.10 × 0.95 m | 3,000 | 1.8 MB |
| [metro](things/metro.glb) | Light metro | 1.90 × 0.43 × 0.22 m | 16,000 | 6.0 MB |
| [reed-hut](things/reed-hut.glb) | Hut of reeds | 1.88 × 1.50 × 1.83 m | 4,910 | 4.9 MB |
| [roots](things/roots.glb) | Roots | 1.90 × 1.38 × 1.71 m | 10,000 | 3.1 MB |
| [rubble](things/rubble.glb) | Rubble | 1.88 × 0.34 × 1.80 m | 6,976 | 5.1 MB |
| [salt-crust](things/salt-crust.glb) | Crust of salt | 1.91 × 0.33 × 0.91 m | 5,000 | 4.6 MB |
| [shaft](things/shaft.glb) | Shaft in the street | 1.90 × 1.12 × 1.90 m | 5,000 | 3.2 MB |
| [stag-still](things/stag-still.glb) | Stag that stands still, without a skeleton | 0.97 × 1.90 × 1.72 m | 16,000 | 5.7 MB |
| [statue-scholar](things/statue-scholar.glb) | Statue of a scholar with a book | 0.71 × 1.90 × 0.63 m | 9,000 | 3.4 MB |
| [statue-woman](things/statue-woman.glb) | Statue of a woman | 0.66 × 1.90 × 0.47 m | 5,000 | 2.7 MB |
| [steamer](things/steamer.glb) | Steamer | 1.90 × 1.18 × 0.50 m | 8,000 | 3.7 MB |
| [street-lamp](things/street-lamp.glb) | Street lamp | 0.77 × 1.90 × 0.33 m | 6,000 | 3.1 MB |
| [street-lamp-globes](things/street-lamp-globes.glb) | Street lamp with globes | 0.97 × 1.91 × 0.97 m | 2,000 | 2.4 MB |
| [taxi-old](things/taxi-old.glb) | Old taxi | 1.90 × 0.86 × 1.01 m | 7,000 | 2.7 MB |
| [taxi-yellow](things/taxi-yellow.glb) | Yellow taxi | 1.90 × 0.83 × 0.92 m | 12,000 | 3.3 MB |
| [theatre](things/theatre.glb) | Municipal theatre | 1.90 × 1.42 × 1.35 m | 40,000 | 9.1 MB |
| [tram-old](things/tram-old.glb) | Old tram | 1.90 × 0.92 × 0.43 m | 16,000 | 3.2 MB |
| [tree-ficus](things/tree-ficus.glb) | Ficus tree | 1.47 × 1.83 × 1.46 m | 2,444 | 5.0 MB |
| [tree-palm](things/tree-palm.glb) | Palm | 1.15 × 1.89 × 1.12 m | 13,774 | 5.6 MB |

## Places

![Places](pictures/places.jpg)

| File | What it is | Width, height, depth | Triangles | Size |
|---|---|---|---|---|
| [aqueduct-gallery](places/aqueduct-gallery.glb) | Gallery of the aqueduct with its shafts | 5.25 × 10.3 × 68.3 m | 14,124 | 1.5 MB |
| [arcade-avenue-de-france](places/arcade-avenue-de-france.glb) | One house of Avenue de France, 12 metres wide, over an arcade with shops | 12.2 × 17.4 × 8.45 m | 1,564 | 0.4 MB |
| [avenue-deco-a](places/avenue-deco-a.glb) | White block of the 1930s, 26 metres wide | 26.1 × 30.4 × 14.8 m | 11,038 | 2.8 MB |
| [avenue-deco-b](places/avenue-deco-b.glb) | White block of the 1930s, 20 metres wide | 20.1 × 30.4 × 14.8 m | 9,282 | 2.7 MB |
| [avenue-deco-c](places/avenue-deco-c.glb) | White block of the 1930s, 30 metres wide | 30.1 × 27.1 × 14.8 m | 10,104 | 2.8 MB |
| [avenue-far-houses](places/avenue-far-houses.glb) | The blocks of houses behind the avenue, for the distance | 998.0 × 30.4 × 1,890.0 m | 103,974 | 10.7 MB |
| [avenue-ground](places/avenue-ground.glb) | The ground of Avenue Bourguiba, Avenue de Paris and Avenue de France, to scale | 414.0 × 0.03 × 1,051.5 m | 29,902 | 1.9 MB |
| [avenue-ground-first-version](places/avenue-ground-first-version.glb) | The ground of the avenue in the first version | 1,010.0 × 0.65 × 1,590.0 m | 42,518 | 5.9 MB |
| [avenue-house-a](places/avenue-house-a.glb) | House of the avenue, 25 metres wide, arcade, iron balconies | 24.8 × 22.6 × 14.1 m | 9,512 | 2.7 MB |
| [avenue-house-b](places/avenue-house-b.glb) | House of the avenue, 19 metres wide, awnings, iron balconies | 18.7 × 23.1 × 14.8 m | 7,166 | 2.6 MB |
| [avenue-house-c](places/avenue-house-c.glb) | House of the avenue, 22 metres wide, arcade, blue shutters | 21.8 × 18.9 × 14.1 m | 7,090 | 2.6 MB |
| [avenue-house-d](places/avenue-house-d.glb) | House of the avenue, 16 metres wide, tall and narrow | 15.6 × 26.5 × 14.8 m | 7,190 | 2.6 MB |
| [avenue-house-round-corner](places/avenue-house-round-corner.glb) | House of the avenue with a round corner and a dome | 22.2 × 29.9 × 20.2 m | 18,430 | 3.1 MB |
| [avenue-kiosk](places/avenue-kiosk.glb) | Flower and newspaper kiosk of the promenade | 3.48 × 4.92 × 3.48 m | 416 | 0.5 MB |
| [bab-el-bhar](places/bab-el-bhar.glb) | Bab el Bhar, the gate of the sea: 15.3 by 8.7 metres, after the map and a photograph | 15.6 × 9.66 × 9.40 m | 5,910 | 0.8 MB |
| [building-site](places/building-site.glb) | Building site on the avenue: container, fence, cable drum, the open shaft | 11.0 × 9.16 × 10.7 m | 4,158 | 0.6 MB |
| [building-site-cathedral](places/building-site-cathedral.glb) | Building site at the corner of the cathedral: the flooded pit, pump, pipes, and a cable drum as a table with tea and a radio | 15.4 × 2.70 × 14.0 m | 9,502 | 1.7 MB |
| [cafe-terrace-a](places/cafe-terrace-a.glb) | Terrace of a café, three parasols | 9.75 × 2.90 × 4.68 m | 2,776 | 0.4 MB |
| [cafe-terrace-b](places/cafe-terrace-b.glb) | Terrace of a café, two parasols | 6.67 × 2.90 × 4.66 m | 1,996 | 0.3 MB |
| [cafe-terrace-c](places/cafe-terrace-c.glb) | Terrace of a café, two parasols, other order | 6.95 × 2.90 × 3.00 m | 960 | 0.2 MB |
| [cathedral-nave](places/cathedral-nave.glb) | Nave of the cathedral with its dome | 19.3 × 26.7 × 42.1 m | 113,920 | 5.6 MB |
| [church-inside](places/church-inside.glb) | Church from inside, with its benches | 19.0 × 18.3 × 42.0 m | 49,049 | 2.6 MB |
| [clock-tower](places/clock-tower.glb) | The clock tower on Place du 14 Janvier, 38 metres | 17.2 × 41.0 × 17.2 m | 1,004 | 0.5 MB |
| [clock-tower-for-the-distance](places/clock-tower-for-the-distance.glb) | The clock tower with few triangles | 15.2 × 42.7 × 15.2 m | 4,284 | 0.2 MB |
| [covered-souk](places/covered-souk.glb) | Covered souk with its shops | 18.0 × 9.90 × 67.0 m | 68,736 | 4.1 MB |
| [crags](places/crags.glb) | Crags | 1,700.0 × 322.5 × 635.4 m | 13,000 | 0.4 MB |
| [dig-camp](places/dig-camp.glb) | Camp of the dig | 120.0 × 6.40 × 126.0 m | 17,054 | 0.8 MB |
| [dig-field](places/dig-field.glb) | Field with the crossing of two old streets | 110.0 × 3.01 × 90.0 m | 19,384 | 1.1 MB |
| [dig-house](places/dig-house.glb) | Walls of an old house in the dig | 100.0 × 4.22 × 90.0 m | 19,894 | 1.4 MB |
| [field-of-small-stones](places/field-of-small-stones.glb) | Old field of small stones | 48.0 × 33.3 × 46.0 m | 15,210 | 1.3 MB |
| [floating-stones](places/floating-stones.glb) | Stones that float, a way across them | 31.4 × 5.64 × 70.0 m | 10,798 | 0.8 MB |
| [great-hall](places/great-hall.glb) | The great hall below the avenue, made after the round war harbour of Carthage | 57.5 × 20.4 × 56.6 m | 76,132 | 5.0 MB |
| [harbour-mole](places/harbour-mole.glb) | Mole of the harbour on the other side | 10.0 × 5.78 × 34.0 m | 5,932 | 1.1 MB |
| [hotel-africa](places/hotel-africa.glb) | Hotel Africa, the tall tower | 35.1 × 76.0 × 27.8 m | 11,478 | 2.7 MB |
| [hotel-du-lac](places/hotel-du-lac.glb) | Hôtel du Lac, the pyramid that stands on its head | 90.4 × 32.2 × 14.0 m | 2,180 | 0.2 MB |
| [hotel-hana](places/hotel-hana.glb) | Hotel Hana with its shops | 66.1 × 47.0 × 21.8 m | 10,222 | 2.7 MB |
| [house-with-patio](places/house-with-patio.glb) | House with a patio, two floors, green gallery | 14.8 × 7.42 × 14.8 m | 25,242 | 2.6 MB |
| [hut-inside](places/hut-inside.glb) | Wooden hut from inside | 6.10 × 3.07 × 6.91 m | 5,026 | 0.9 MB |
| [kitchen](places/kitchen.glb) | Kitchen of a flat in Tunis | 5.00 × 2.75 × 4.80 m | 2,354 | 0.6 MB |
| [lake-shore](places/lake-shore.glb) | Shore of the lake with a landing stage | 34.0 × 4.54 × 64.0 m | 23,936 | 1.5 MB |
| [lift-bridge](places/lift-bridge.glb) | Two halves of a bridge that opens | 244.0 × 19.5 × 9.00 m | 3,076 | 0.6 MB |
| [market-hall](places/market-hall.glb) | Market hall with a roof of corrugated iron | 30.0 × 23.0 × 46.3 m | 14,674 | 3.6 MB |
| [marsh](places/marsh.glb) | Marsh | 28.0 × 1.18 × 78.0 m | 9,576 | 0.5 MB |
| [medina-lane](places/medina-lane.glb) | Lane in the Medina, white walls and blue doors, with an old gate at its end | 18.0 × 9.90 × 67.0 m | 31,218 | 2.1 MB |
| [metro-stop-platform](places/metro-stop-platform.glb) | Platform of the light metro stop | 39.2 × 0.30 × 3.00 m | 286 | 84 KB |
| [metro-stop-shelter](places/metro-stop-shelter.glb) | Shelter of the metro stop, with a bench | 6.60 × 2.62 × 2.00 m | 582 | 0.2 MB |
| [mountain-by-the-lake](places/mountain-by-the-lake.glb) | The mountain by the lake | 1,600.0 × 162.8 × 1,010.0 m | 5,152 | 0.2 MB |
| [old-harbour-other-side](places/old-harbour-other-side.glb) | The houses on the other side of the old harbour | 17.0 × 25.6 × 120.0 m | 6,720 | 0.9 MB |
| [old-harbour-quay](places/old-harbour-quay.glb) | Quay of the old harbour | 16.4 × 9.85 × 61.0 m | 20,144 | 2.1 MB |
| [pier](places/pier.glb) | Pier of stone | 22.0 × 3.13 × 17.0 m | 2,356 | 0.5 MB |
| [round-chamber-first-version](places/round-chamber-first-version.glb) | Round chamber, first version | 17.2 × 10.9 × 27.0 m | 14,040 | 1.5 MB |
| [round-shaft](places/round-shaft.glb) | Round shaft with a ladder, 30 metres deep | 12.0 × 33.1 × 13.0 m | 5,860 | 0.5 MB |
| [shore](places/shore.glb) | Shore with a way of stones | 34.0 × 4.54 × 64.0 m | 22,856 | 1.3 MB |
| [sunken-harbour](places/sunken-harbour.glb) | Sunken harbour with its columns | 26.0 × 6.44 × 31.0 m | 8,184 | 1.0 MB |
| [temple](places/temple.glb) | Temple with its steps | 30.3 × 11.6 × 31.9 m | 13,300 | 0.9 MB |
| [two-caves](places/two-caves.glb) | Two round caves | 21.9 × 10.3 × 64.2 m | 21,648 | 1.7 MB |
| [vaults-under-the-church](places/vaults-under-the-church.glb) | Vaults under the church | 10.8 × 7.78 × 30.5 m | 11,434 | 1.1 MB |
| [victoire-corner-house](places/victoire-corner-house.glb) | Place de la Victoire: the house with the cut corner, roller shutters, shops in arches | 70.7 × 17.5 × 32.7 m | 11,754 | 1.0 MB |
| [victoire-ground](places/victoire-ground.glb) | Place de la Victoire: road, pavement and slabs round the gate | 125.3 × 0.01 × 103.2 m | 6,652 | 0.9 MB |
| [victoire-house-with-gable](places/victoire-house-with-gable.glb) | Place de la Victoire: the lower house beside it, long balconies, a gable | 33.2 × 19.1 × 26.5 m | 5,774 | 0.9 MB |
| [victoire-medina-houses](places/victoire-medina-houses.glb) | Place de la Victoire: the houses on the side of the Medina | 84.7 × 16.6 × 57.8 m | 14,458 | 1.2 MB |
| [victoire-paving](places/victoire-paving.glb) | Place de la Victoire: paving with dark bands, and the pool of black water in its circle | 49.6 × 0.12 × 29.0 m | 2,870 | 0.7 MB |
| [victoire-white-house](places/victoire-white-house.glb) | Place de la Victoire: the white house of five floors with its arcade, balconies and pharmacy | 40.9 × 21.1 × 26.7 m | 9,176 | 1.1 MB |
| [water-temple](places/water-temple.glb) | Temple of the waters at the spring | 26.3 × 10.2 × 39.4 m | 24,506 | 1.6 MB |
| [waterworks-cistern](places/waterworks-cistern.glb) | Waterworks: the room with columns and still water | 17.0 × 4.60 × 13.0 m | 4,888 | 0.6 MB |
| [waterworks-pump-hall](places/waterworks-pump-hall.glb) | Waterworks: the hall of the pumps | 22.9 × 8.40 × 23.0 m | 10,796 | 1.6 MB |
| [waterworks-tunnel](places/waterworks-tunnel.glb) | Waterworks: the tunnel | 7.32 × 9.30 × 40.8 m | 11,230 | 1.6 MB |
| [waterworks-well](places/waterworks-well.glb) | Waterworks: the well with its iron stairs | 11.2 × 8.09 × 14.0 m | 6,450 | 0.8 MB |
| [white-and-blue-village](places/white-and-blue-village.glb) | Street of a white and blue village on the hill | 18.6 × 6.62 × 56.2 m | 51,986 | 4.0 MB |

## Objects

![Objects](pictures/objects-1.jpg)

![Objects](pictures/objects-2.jpg)

| File | What it is | Width, height, depth | Triangles | Size |
|---|---|---|---|---|
| [anchor](objects/anchor.glb) | Iron anchor with a wooden stock | 1.21 × 1.50 × 0.12 m | 122 | 76 KB |
| [arches-of-roots](objects/arches-of-roots.glb) | Two arches of roots, first version | 62.7 × 26.1 × 10.4 m | 22,096 | 1.7 MB |
| [arm-of-mud](objects/arm-of-mud.glb) | Arm of mud that holds a lamp | 0.57 × 1.33 × 0.35 m | 702 | 0.1 MB |
| [bare-trees](objects/bare-trees.glb) | Two dead trees | 5.80 × 8.03 × 5.50 m | 7,236 | 0.6 MB |
| [basil-in-pot](objects/basil-in-pot.glb) | Basil in a pot | 0.28 × 0.37 × 0.28 m | 680 | 0.1 MB |
| [bell](objects/bell.glb) | Bell | 0.60 × 0.55 × 0.60 m | 328 | 0.1 MB |
| [big-iron-key](objects/big-iron-key.glb) | Big iron key | 0.08 × 0.20 × 0.02 m | 318 | 32 KB |
| [bollard](objects/bollard.glb) | Stone bollard | 0.34 × 0.53 × 0.34 m | 96 | 49 KB |
| [boot-first-version](objects/boot-first-version.glb) | Shoe, first version | 0.10 × 0.07 × 0.19 m | 218 | 0.1 MB |
| [brass-cup](objects/brass-cup.glb) | Cup of brass | 0.09 × 0.09 × 0.09 m | 280 | 33 KB |
| [brazier](objects/brazier.glb) | Brazier on three legs | 0.71 × 1.04 × 0.72 m | 254 | 84 KB |
| [bridge-span](objects/bridge-span.glb) | Span of a bridge | 2.70 × 1.65 × 1.00 m | 840 | 0.1 MB |
| [broken-ground](objects/broken-ground.glb) | Broken ground out of which something climbs | 3.72 × 0.49 × 3.57 m | 930 | 0.2 MB |
| [bucket](objects/bucket.glb) | Bucket | 0.28 × 0.40 × 0.28 m | 240 | 32 KB |
| [cafe-chair](objects/cafe-chair.glb) | Café chair with woven back | 0.44 × 0.89 × 0.52 m | 122 | 90 KB |
| [cafe-table](objects/cafe-table.glb) | Round café table | 0.64 × 0.75 × 0.66 m | 108 | 0.1 MB |
| [cafe-table-four-chairs](objects/cafe-table-four-chairs.glb) | Café table with glasses and four chairs | 1.92 × 0.89 × 1.93 m | 702 | 0.2 MB |
| [cafe-table-three-chairs](objects/cafe-table-three-chairs.glb) | Café table with glasses and three chairs | 1.72 × 0.89 × 1.63 m | 580 | 0.2 MB |
| [cafe-table-with-parasol](objects/cafe-table-with-parasol.glb) | Café table with a striped parasol and two cane chairs | 2.27 × 2.70 × 2.11 m | 2,200 | 0.2 MB |
| [chain](objects/chain.glb) | Two links of a chain | 0.21 × 0.21 × 1.09 m | 672 | 0.1 MB |
| [clay-cup](objects/clay-cup.glb) | Cup of clay | 0.12 × 0.09 × 0.12 m | 280 | 59 KB |
| [clay-jug](objects/clay-jug.glb) | Jug of clay | 0.41 × 0.62 × 0.40 m | 388 | 63 KB |
| [clay-mask](objects/clay-mask.glb) | Mask of clay with a crown of rays | 0.38 × 0.42 × 0.10 m | 376 | 0.2 MB |
| [clay-shard](objects/clay-shard.glb) | Clay shard with a sign | 0.19 × 0.21 × 0.05 m | 640 | 0.2 MB |
| [clock-tower-fence](objects/clock-tower-fence.glb) | Round fence of the square of the clock tower | 40.8 × 1.42 × 40.8 m | 864 | 0.2 MB |
| [compass-needle](objects/compass-needle.glb) | Needle of a compass | 0.05 × 0.02 × 0.28 m | 182 | 0.2 MB |
| [crack-in-the-ground](objects/crack-in-the-ground.glb) | Crack that runs through the street | 18.9 × 0.07 × 23.0 m | 462 | 0.1 MB |
| [cypress](objects/cypress.glb) | Cypress | 1.51 × 7.45 × 1.53 m | 952 | 0.4 MB |
| [drawer](objects/drawer.glb) | Desk with a drawer | 0.55 × 0.82 × 0.56 m | 58 | 0.1 MB |
| [felucca](objects/felucca.glb) | Felucca | 14.0 × 10.7 × 4.16 m | 3,594 | 0.3 MB |
| [ficus-clipped](objects/ficus-clipped.glb) | The clipped ficus trees of the avenue, two of them, the crown apart | 6.13 × 7.47 × 7.61 m | 2,100 | 0.7 MB |
| [fish](objects/fish.glb) | Fish | 0.07 × 0.20 × 0.47 m | 316 | 0.1 MB |
| [flag-on-mast](objects/flag-on-mast.glb) | Tunisian flag on its mast | 2.92 × 9.84 × 0.31 m | 712 | 0.1 MB |
| [floodlight-mast](objects/floodlight-mast.glb) | Mast with floodlights | 1.74 × 6.57 × 1.10 m | 354 | 0.2 MB |
| [flower-bed-rail](objects/flower-bed-rail.glb) | Low rail of a flower bed | 3.02 × 0.57 × 0.02 m | 644 | 88 KB |
| [gauge-needle](objects/gauge-needle.glb) | Needle of a pressure gauge | 0.02 × 0.15 × 0.01 m | 10 | 60 KB |
| [glass-bead](objects/glass-bead.glb) | Bead of blue glass | 0.07 × 0.05 × 0.08 m | 176 | 38 KB |
| [glasses](objects/glasses.glb) | Glasses | 0.14 × 0.05 × 0.14 m | 1,172 | 0.1 MB |
| [golden-earring](objects/golden-earring.glb) | Golden earring with a bird | 0.11 × 0.14 × 0.02 m | 368 | 0.2 MB |
| [grass-tuft](objects/grass-tuft.glb) | Tuft of dry grass | 0.88 × 0.42 × 0.88 m | 16 | 0.1 MB |
| [half-iron-bar](objects/half-iron-bar.glb) | Half of the iron bar | 0.04 × 0.10 × 0.95 m | 3,000 | 0.1 MB |
| [herald-sluice-ladle](objects/herald-sluice-ladle.glb) | What the Crimson Herald carries: the plate of a sluice on a long pole | 0.11 × 0.93 × 3.30 m | 588 | 0.2 MB |
| [house-key-with-ribbon](objects/house-key-with-ribbon.glb) | House key with a blue ribbon | 0.18 × 0.02 × 0.27 m | 1,084 | 0.1 MB |
| [iron-plate](objects/iron-plate.glb) | Iron plate that carries a name | 0.72 × 0.48 × 0.04 m | 10 | 66 KB |
| [jasmine](objects/jasmine.glb) | Bunch of jasmine | 0.05 × 0.09 × 0.02 m | 110 | 85 KB |
| [lamp-flame](objects/lamp-flame.glb) | Two flames of a lamp | 0.19 × 0.16 × 0.04 m | 96 | 6 KB |
| [landing-planks](objects/landing-planks.glb) | Planks of a landing stage | 3.01 × 2.15 × 3.74 m | 304 | 66 KB |
| [letter](objects/letter.glb) | Letter | 0.15 × 0.01 × 0.20 m | 18 | 0.1 MB |
| [lift-bridge-leaf](objects/lift-bridge-leaf.glb) | The leaf of that bridge | 25.6 × 2.66 × 8.10 m | 468 | 0.1 MB |
| [litter-bin](objects/litter-bin.glb) | Litter bin | 0.60 × 1.00 × 0.65 m | 188 | 0.4 MB |
| [long-sword](objects/long-sword.glb) | Long straight sword | 0.20 × 1.15 × 0.05 m | 92 | 0.2 MB |
| [lost-shoe](objects/lost-shoe.glb) | A shoe that somebody has lost | 0.09 × 0.09 × 0.28 m | 504 | 0.1 MB |
| [metro-stop-lamp](objects/metro-stop-lamp.glb) | Lamp of the metro stop | 0.68 × 4.50 × 1.35 m | 102 | 71 KB |
| [metro-stop-sign](objects/metro-stop-sign.glb) | Sign with the name of the metro stop | 2.00 × 2.40 × 0.08 m | 66 | 83 KB |
| [metro-with-open-door](objects/metro-with-open-door.glb) | Light metro whose door stands open, with its inside. The body is from Meshy | 16.1 × 3.60 × 1.86 m | 16,212 | 0.7 MB |
| [motor-pump](objects/motor-pump.glb) | Motor pump on wheels | 4.55 × 2.98 × 1.72 m | 1,350 | 0.2 MB |
| [motor-winch](objects/motor-winch.glb) | Motor with a winch, on wheels | 2.70 × 1.72 × 1.22 m | 850 | 0.2 MB |
| [notebook](objects/notebook.glb) | Open notebook | 0.32 × 0.02 × 0.22 m | 196 | 0.1 MB |
| [oil-lamp](objects/oil-lamp.glb) | Small oil lamp of clay | 0.15 × 0.06 × 0.20 m | 122 | 53 KB |
| [old-key](objects/old-key.glb) | Old rusty key | 0.08 × 0.02 × 0.23 m | 498 | 0.1 MB |
| [old-suitcase](objects/old-suitcase.glb) | Old suitcase | 0.52 × 0.42 × 0.19 m | 58 | 0.1 MB |
| [olive-tree-a](objects/olive-tree-a.glb) | Olive tree | 3.88 × 3.97 × 3.76 m | 1,412 | 0.4 MB |
| [olive-tree-b](objects/olive-tree-b.glb) | Another olive tree | 4.06 × 4.05 × 3.92 m | 1,412 | 0.4 MB |
| [open-book](objects/open-book.glb) | Open book on a stand | 0.58 × 0.08 × 0.42 m | 118 | 0.1 MB |
| [palms](objects/palms.glb) | Two palms | 6.09 × 10.2 × 6.61 m | 1,176 | 0.6 MB |
| [parasol](objects/parasol.glb) | Square parasol | 3.00 × 2.94 × 3.00 m | 270 | 88 KB |
| [plank-door](objects/plank-door.glb) | Door of planks | 1.01 × 2.00 × 0.10 m | 220 | 83 KB |
| [planter](objects/planter.glb) | Concrete planter with a green bush | 1.68 × 1.05 × 0.98 m | 176 | 0.2 MB |
| [pole](objects/pole.glb) | Thin pole | 0.32 × 7.90 × 0.32 m | 96 | 0.4 MB |
| [punic-lamp](objects/punic-lamp.glb) | Punic oil lamp with two pinched wicks | 0.26 × 0.08 × 0.28 m | 1,180 | 0.1 MB |
| [purple-curtain](objects/purple-curtain.glb) | Purple curtain | 1.30 × 2.75 × 0.11 m | 1,760 | 75 KB |
| [red-crystals](objects/red-crystals.glb) | Red crystals | 2.65 × 3.29 × 4.18 m | 672 | 81 KB |
| [red-hand-wheel](objects/red-hand-wheel.glb) | Red hand wheel | 0.57 × 0.10 × 0.57 m | 808 | 0.1 MB |
| [red-knot](objects/red-knot.glb) | The knot | 0.91 × 0.90 × 0.90 m | 3,924 | 0.1 MB |
| [red-lanterns](objects/red-lanterns.glb) | Strings of red paper lanterns, crossed over the pool | 45.8 × 1.72 × 17.6 m | 4,432 | 0.3 MB |
| [reeds](objects/reeds.glb) | Reeds | 3.76 × 2.72 × 2.08 m | 28 | 0.5 MB |
| [reeds-dry](objects/reeds-dry.glb) | Dry reeds | 7.77 × 3.25 × 2.87 m | 64 | 0.5 MB |
| [ring-of-flames](objects/ring-of-flames.glb) | Ring of flames | 2.00 × 0.52 × 2.00 m | 960 | 28 KB |
| [road-barrier](objects/road-barrier.glb) | Barrier with two lamps | 1.90 × 1.44 × 0.84 m | 478 | 0.2 MB |
| [roots](objects/roots.glb) | Roots, first version | 20.6 × 28.1 × 16.4 m | 24,988 | 2.1 MB |
| [rope](objects/rope.glb) | Rope that hangs | 1.00 × 1.05 × 0.06 m | 180 | 0.1 MB |
| [round-flower-bed](objects/round-flower-bed.glb) | Round bed of flowers in the middle of the avenue | 12.6 × 1.02 × 12.6 m | 580 | 0.6 MB |
| [rubber-boots](objects/rubber-boots.glb) | Rubber boots | 0.35 × 0.36 × 0.31 m | 672 | 93 KB |
| [rushes](objects/rushes.glb) | Rushes | 4.17 × 1.17 × 2.84 m | 28 | 0.5 MB |
| [rusty-fence](objects/rusty-fence.glb) | Rusty fence | 2.56 × 1.63 × 0.60 m | 714 | 48 KB |
| [salt-heap](objects/salt-heap.glb) | Heap of salt | 2.07 × 0.38 × 2.21 m | 432 | 42 KB |
| [scales-beam](objects/scales-beam.glb) | Beam of a pair of scales | 1.00 × 0.90 × 0.10 m | 54 | 71 KB |
| [scales-pan](objects/scales-pan.glb) | Pan of a pair of scales | 0.27 × 0.24 × 0.28 m | 94 | 26 KB |
| [serpent-ring](objects/serpent-ring.glb) | Ring in the form of a snake | 3.05 × 0.44 × 2.65 m | 2,752 | 0.1 MB |
| [shaft-lid](objects/shaft-lid.glb) | Steel lid of a shaft | 2.40 × 0.13 × 2.60 m | 176 | 0.1 MB |
| [ship-with-square-sail](objects/ship-with-square-sail.glb) | Ship with a square sail | 12.0 × 8.60 × 3.40 m | 666 | 0.1 MB |
| [site-fence](objects/site-fence.glb) | Panel of a building fence | 3.07 × 2.08 × 0.26 m | 178 | 0.1 MB |
| [small-trees](objects/small-trees.glb) | Two small trees | 8.56 × 9.74 × 9.03 m | 1,664 | 0.6 MB |
| [staff-with-rings](objects/staff-with-rings.glb) | Staff with rings | 0.04 × 1.62 × 0.04 m | 288 | 83 KB |
| [standing-wave](objects/standing-wave.glb) | Wave that stands still | 3.81 × 1.94 × 3.10 m | 3,480 | 0.2 MB |
| [stone-basin](objects/stone-basin.glb) | Round basin of stone on a foot | 1.71 × 0.92 × 1.72 m | 608 | 73 KB |
| [stones](objects/stones.glb) | Loose stones | 16.8 × 8.09 × 11.9 m | 456 | 38 KB |
| [street-lamp-curved](objects/street-lamp-curved.glb) | Street lamp with a curved arm | 2.41 × 9.29 × 0.54 m | 334 | 0.4 MB |
| [street-lamp-five-lanterns](objects/street-lamp-five-lanterns.glb) | Street lamp with five lanterns | 1.12 × 4.08 × 1.17 m | 1,212 | 0.1 MB |
| [street-lamp-globe](objects/street-lamp-globe.glb) | Street lamp with one globe | 0.40 × 3.48 × 0.40 m | 340 | 81 KB |
| [suitcase-on-wheels](objects/suitcase-on-wheels.glb) | Suitcase on wheels | 0.49 × 1.07 × 0.28 m | 4,552 | 0.2 MB |
| [switch-cabinet](objects/switch-cabinet.glb) | Rusty switch cabinet, its door open | 1.65 × 1.50 × 2.78 m | 628 | 0.3 MB |
| [telescope](objects/telescope.glb) | Telescope on a tripod | 0.66 × 1.41 × 0.78 m | 250 | 30 KB |
| [toy-ship](objects/toy-ship.glb) | Small wooden ship, a toy | 0.18 × 0.28 × 0.40 m | 350 | 88 KB |
| [traffic-cone](objects/traffic-cone.glb) | Traffic cone | 0.36 × 0.58 × 0.36 m | 90 | 92 KB |
| [two-curved-blades](objects/two-curved-blades.glb) | Two curved blades, first version | 0.40 × 0.04 × 0.96 m | 604 | 0.2 MB |
| [two-curved-blades-bronze](objects/two-curved-blades-bronze.glb) | Two curved blades | 0.40 × 0.04 × 0.96 m | 604 | 0.2 MB |
| [valve-wheel](objects/valve-wheel.glb) | Hand wheel of a valve | 0.65 × 0.64 × 0.14 m | 1,120 | 0.2 MB |
| [warship-on-stocks](objects/warship-on-stocks.glb) | Carthaginian warship, planked and painted, on its stocks | 4.46 × 5.17 × 9.74 m | 3,676 | 0.4 MB |
| [warship-unfinished](objects/warship-unfinished.glb) | Carthaginian warship, only keel and ribs | 4.25 × 4.08 × 9.27 m | 5,946 | 0.3 MB |
| [water-can](objects/water-can.glb) | Yellow can for water | 0.20 × 0.48 × 0.34 m | 124 | 22 KB |
| [water-wheel](objects/water-wheel.glb) | Water wheel, 8.6 metres high | 4.80 × 8.96 × 8.96 m | 6,800 | 0.3 MB |
| [water-wheel-piers](objects/water-wheel-piers.glb) | The two stone piers that carry the water wheel | 5.30 × 3.90 × 9.20 m | 304 | 61 KB |
| [well-rim](objects/well-rim.glb) | Part of the rim of a well | 3.34 × 0.62 × 0.84 m | 200 | 54 KB |
| [wheat](objects/wheat.glb) | Wheat | 3.23 × 1.01 × 2.46 m | 68 | 0.3 MB |
| [wooden-bird](objects/wooden-bird.glb) | Wooden bird | 0.08 × 0.14 × 0.18 m | 196 | 88 KB |
| [wooden-bowl](objects/wooden-bowl.glb) | Bowl of wood | 0.27 × 0.08 × 0.27 m | 240 | 59 KB |
| [wooden-chair](objects/wooden-chair.glb) | Wooden chair | 0.36 × 0.78 × 0.34 m | 70 | 54 KB |
| [wooden-chair-grey](objects/wooden-chair-grey.glb) | Wooden chair, grey | 0.42 × 0.93 × 0.40 m | 86 | 55 KB |
