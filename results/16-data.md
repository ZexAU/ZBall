# 16 data: which body parts can still be calculated while a set 180 plays, and what each choice costs

For CJ, in five lines:
1. I took three recorded 180s apart on the 1.90 m man, changed one body part at a time by a small, a middling and a large amount, and measured the feet, the legs and the balance each time.
2. The head and the free arm can be changed completely without the legs or the balance noticing much. The body's place can be changed least: 3 cm is quiet, 10 cm is not, and the game's own stopping law put on the recorded feet leaves the leg 1.6 to 1.9 m short.
3. From the landing of the push foot to the furthest point, bodies carried on 0.05 to 0.29 m in 32 football half turns, at any speed. Nearly all of the distance is used up before that foot lands.
4. A dribble has room for about one bounce between the landing and the push. The recorded arm is 20 to 60 cm from where a dribbling hand must be, so it has to be calculated.
5. Playing a 180 more than about 10% faster or slower makes the push come from outside his feet. The game's best and worst ratings ask for more than that.

Written by the researcher, 23 December 2026. No interpretation here; that is in 16-conclusion.md.

## 1. What was used

- Game: `main` at commit db9e223171f2fdf460e45575a2275a8e57dcf91a. Nothing in it was changed or run as a whole; its laws were copied into scripts.
- Sandbox: branch `motion-oneshot` at 2e708266260c1f6a710c63ce30e81379d2470a61.
- Other results read: 08 and 13, with their checks and the scripts of 13.
- Scripts, raw output and pictures: `work/16-researcher/` (section 9).

### The three recordings
| Name here | Recording | Push foot | Size against the recorded person | Why |
|---|---|---|---|---|
| **M2** (main) | ACCAD Male2 C16 "run turn around" | left | 1.10 | cleanest feet |
| **M1** | ACCAD Male1 C17 "run turn around" | left | 1.12 | faster in; its inside foot is drawn 6 to 10 cm above the floor, so its inside knee and foot are weak evidence |
| **CMU** | 143_42, the sandbox's own turn round | right | 1.00 | slow in (2.6 to 3.1 m/s), hips hardly sink |

The ACCAD clips are **not** in the sandbox's own data. I put them on the sandbox's 1.90 m man with the scripts of job 13. "Tried in the sandbox" here means: on the sandbox's man, with its bone lengths, in a script of mine that draws stick figures. It was not tried in the sandbox's playable page.

### How one part is changed
`man.py` takes the clip apart into bones, `parts.py` changes one part, and the legs are worked out again from hip to foot with two bones, the knee on the recorded side. With nothing changed the clip comes back to within 1.8 mm. Every change is faded in over the first 12% and out over the 25% after the push foot has left.

### The marks
0% = the leg that will push starts to go out (that foot leaves the floor). 100% = the push foot leaves the floor.

### What the numbers mean
- **Slide:** how much more a foot that is down moves than it does in the recording.
- **Too short:** how far the foot is out of the leg's reach. More than 0 means a straight leg and a foot pulled off its spot.
- **Knee:** the largest difference from the recorded knee angle. This says "different", not "wrong".
- **Balance:** from how the body's middle moves, one can work out where on the floor the push must come from. The number is how far that point lies outside his feet along his way, on average from landing to lift. A point body, both feet together, smoothed at 8 a second. **Crude: trust the ranking, not single centimetres.** Untouched recordings give 0.4 (M2), 2.8 (M1), 6.2 (CMU), so anything near those is "as recorded".
- "Looks" is my own eye on the strips in `strips/`, stick figures from the side. No other person looked.

## 2. Question 1: one part at a time

M2 / M1. CMU gave the same order but forgave more (`parts-CMU.txt`). All 60 or so tests are in `parts-M2.txt`, `parts-M1.txt`, `parts-CMU.txt`.

| Part | Change | Slide, cm | Too short, cm | Knee, ° | Balance, cm | Looks |
|---|---|---|---|---|---|---|
| **As recorded** | | 0 / 0 | 0 / 0 | 0 / 0 | 0.4 / 2.8 | |
| **Planted foot**, landing spot | 3 cm further out | 0.1 / 0.3 | 0 / 1.7 | 8 / 17 | 0.1 / 2.8 | same |
| | 3 cm nearer | 0.1 / 0 | 0 / 0 | 6 / 18 | 1.3 / 3.2 | same |
| | 10 cm further out | 1.2 / 3.0 | 2.1 / 6.0 | 35 / 37 | 1.6 / 5.0 | leg goes straight |
| | 10 cm nearer | 0.3 / 0 | 0 / 0 | 18 / 35 | 5.4 / 6.9 | fine |
| | 10 cm to the side | 0.3 / 0 | 0 / 0.3 | 11 / 5 | 0.3 / 3.0 | fine |
| | 25 cm further out | 7.7 / 7.1 | 12 / 16 | 58 / 61 | 7.7 / 7.8 | wrong |
| | 25 cm nearer | 0.6 / 0 | 0 / 0 | 33 / 54 | 18 / 20 | falls over it |
| | 25 cm to the side | 2.2 / 1.1 | 3.3 / 2.6 | 40 / 32 | 0.6 / 5.6 | leg goes straight |
| **Swinging leg** | our own path, same start, same landing | 0.8 / 0 | 0 / 3.4 | 13 / 27 | 0.4 / 2.8 | fine |
| | the same, lifted 20 cm | 0.8 / 0 | 0 / 1.6 | 32 / 53 | 0.3 / 2.8 | a high step, still fine |
| | lands 25 ms late | 1.5 / 0.8 | 0 / 0 | 10 / 30 | 0.3 / 2.4 | same |
| | lands 75 ms late | 8.5 / 5.9 | 0 / 0 | 21 / 49 | 1.7 / 1.8 | skids |
| | lands 150 ms late | 25 / 16 | 0 / 0 | 31 / 61 | 3.9 / 3.3 | skids |
| **Hips' height** | 3 cm higher | 0.7 / 0.7 | 2.4 / 2.5 | 25 / 23 | 0.6 / 4.3 | slightly stiff |
| | 8 cm higher | 1.7 / 2.9 | 7.1 / 6.7 | 43 / 41 | 1.8 / 7.4 | stiff |
| | 3, 8, 15 cm lower | 0 / 0 | 0 / 0 | 19, 36, 53 / 23, 39, 55 | 0.2, 0.1, 0.5 / 2.3, 2.4, 3.2 | a deeper sink, fine |
| | half of the sinking | 0 / 0.4 | 0 / 1.2 | 22 / 22 | 3.6 / 3.3 | tame |
| | no sinking at all | 1.5 / 1.4 | 3.5 / 2.6 | 62 / 42 | 9.1 / 9.1 | wrong |
| | a smooth curve through 4 marks (0%, landing, lowest, lift) | 0 / 0 | 0 / 0 | 17 / 19 | 1.3 / 3.9 | fine |
| **Lean** | 5° any way | 0 / 0 | 0 / 0 | 0 / 0 | 0.6 / 2.9 at most | same |
| | 15° toward the way out | 0 / 0 | 0 / 0 | 0 / 0 | 0.2 / 3.5 | fine |
| | 15° less | 0 / 0 | 0 / 0 | 0 / 0 | 1.5 / 3.6 | tips over the leg |
| | 30° less | 0 / 0 | 0 / 0 | 0 / 0 | 3.3 / 5.7 (worst 27 / 53) | wrong |
| **Trunk's turning** | shoulders 10° on or behind | 0 / 0 | 0 / 0 | 0 / 0 | 0.5 / 4.8 at most | same |
| | shoulders 25° on or behind | 0 / 0 | 0 / 0 | 0 / 0 | 1.2 / 10.0 at most | fine |
| | shoulders 50° on or behind | 0 / 0 | 0 / 0 | 0 / 0 | 3.7 / 20 at most | wrong; hand 7 m/s |
| | hips and shoulders 10° behind | 0 / 0 | 0 / 0.3 | 5 / 8 | 1.2 / 5.4 | fine |
| | hips and shoulders 25° behind | 0 / 0 | 0 / 1.1 | 10 / 17 | 3.3 / 12 | late |
| | hips and shoulders 50° behind | 0 / 0.3 | 0.2 / 3.2 | 28 / 26 | 7.8 / 24 | wrong |
| **Free arm** | 25, 60, 100% to an arm bent at the side | 0 / 0 | 0 / 0 | 0 / 0 | 0.3, 0.2, 0.2 / 2.8, 3.4, 4.6 | fine |
| **Ball arm** | section 3 | | | | | |
| **Head** | looks 20, 50, 90° on | 0 / 0 | 0 / 0 | 0 / 0 | 0.4 / 2.8 | 90° is more than a neck does |
| **Body's place** | 3 cm on, feet stay | 0 / 0 | 0 / 0 | 6 / 14 | 1.6 / 3.9 | same |
| | 3 cm short, feet stay | 0 / 0 | 0 / 1.1 | 8 / 15 | 0.1 / 2.7 | same |
| | 10 cm on, feet stay | 0 / 0 | 0 / 0 | 17 / 28 | 7.7 / 9.8 (worst 42 / 25) | sags over the foot |
| | 10 cm short, feet stay | 1.2 / 1.7 | 2.0 / 3.7 | 35 / 37 | 1.6 / 6.7 | leg goes straight |
| | 10 cm on, feet taken along | **9.8 / 7.5** | 0 / 0 | 0 / 0 | 2.8 / 5.1 | skids |
| | 25 cm on, feet stay | 0 / 0 | 0 / 0 | 32 / 44 | 24 / 28 | falls |
| | 25 cm short, feet stay | 8.1 / 5.3 | 12 / 12 | 59 / 57 | 8.6 / 15 | wrong |
| | the game's own plant law, feet stay | 154 / 160 | **175 / 193** | 95 / 89 | 72 / 74 | comes apart from about 67% |

- **Why the game's law comes apart** (`more.py`): started at 0%, it agrees with M2 to 5 cm until the landing (+5 at 20%, −1 at 40%). Then it is 15 cm back at 53%, 64 at 67%, 1.93 m at 100%. The game is off back at full speed 0.45 s after the plant. The recorded man still stands on his push foot.
- **"Pinned dead still":** holding both feet exactly still differs from the recording by 5.0 cm (M2) because the recorded *inside* foot moves. The ball of the push foot moves 2.8 / 1.2 cm while down and turns 12 / 25°. The ball of the inside foot moves 22 / 24 cm and turns 97 / 119°.
- **Knee room of the push leg** (`reach.py`), how much longer the leg could still be: M2 3.4 cm at 40%, 9 to 15 cm from 53 to 90%, 4.3 at 100%. M1 0.2 at 40%, 7 to 10 between, about 5 at 90%. CMU 7.3 at 20%, about 6 between, 3.8 at 100%.

### Several parts at once (`more.py`, `strips/all.jpg`)
| | Too short, cm M2 / M1 | Balance mean, M2 / M1 | Looks |
|---|---|---|---|
| Free arm 60% and head 50° only | 0 / 0 | 0.2 / 3.4 | fine |
| Eight parts, each by its small amount, all pushing the same way | 0 / 2.6 | 3.5 / 7.3 | passable, upright |
| Eight parts, each by its middling amount | 0 / 0 | **28 / 39** | falls over his foot |

So the allowances add up. The limits above hold for one part changed alone.

### Differences left over at a mark (`handover.py`)
The body is this far from the recorded place at the mark, and the difference is faded out while the feet do as recorded. Only the leg is given: the balance number is not usable outside the time on the push foot.

| Body off at the mark | Into the move, gone by the landing (0.35 s), leg too short M2 / M1 | Out of it, from 100%, in 0.35 s |
|---|---|---|
| 5 cm behind | 1.2 / 0.2 | 1.3 / 0 |
| 10 cm behind | 2.9 / 1.4 | 4.8 / 0.4 |
| 25 cm behind | 9.2 / 10.8 | 16 / 7.7 |
| 5 or 10 cm ahead, 10 cm to the side | 0 / 0 | 0 / 0 |
| 25 cm ahead | 0 / 0, knee 36 / 29° off | 0 / 0, knee 45 / 30° off |
| hips 5 cm higher | 4.1 / 0.3 | 1.5 / 0 |
| hips 5 cm lower; trunk 20 or 45° less turned | 0 / 0 | 0 / 0 |

Fading 10 cm out in 0.35 s changes his speed by up to 0.43 m/s on the way; 25 cm by up to 1.07 m/s. ("Behind" and "ahead" are along the way he came in, for both columns.)

## 3. Question 2: the ball

The recordings have no ball. The hand's place was taken from the game: 0.42 m to the side and 0.35 m ahead of the body, bounce from 0.95 m (`src/tuning.js` 110 to 112), ball radius 0.12, bounce 0.80. The arm from shoulder to palm is 0.72 m on this man.

| | M2 | M1 |
|---|---|---|
| One bounce from 0.95 m, hand to hand | 0.46 s, 52% of the move | 51% |
| One bounce from 0.70 m | 0.38 s, 43% | 43% |
| Landing to push off (40 to 100%) | 0.53 s | 0.53 s |
| Straight-line guess of where the hand will be (the game's way, `src/dribble.js` `dribblePush`): wrong by, inside hand | 52 to 92 cm | 43 to 125 cm |
| The same, hand of the push side | 34 to 106 cm | 57 to 110 cm |
| Fastest the hand's place moves | 2.5 to 3.3 m/s | 3.1 to 3.5 m/s |
| Ball to the nearest leg or hip, **inside** hand, 0.95 m | 7 to 25 cm clear | −8 to 24 cm, touching if pushed at 10 to 20% |
| The same, **push-side** hand | −17 to −2 cm for every push up to 90% | −15 to −11 cm for pushes up to 30%, then −2 to 11 |

"Inside hand" is the hand on the side of the foot that does *not* push. A negative number is a ball that goes through him.

Arm room with the ball 0.80 m up, inside hand (negative = out of reach), and how far the recorded wrist is from there (`armroom.py`):

| | 0% | 20% | 40% | 53% | 67% | 78% | 90% | 100% |
|---|---|---|---|---|---|---|---|---|
| M2 room, cm | −6 | 1 | 10 | 17 | 21 | 22 | 22 | 22 |
| M2 recorded wrist off by | 59 | 45 | 35 | 31 | 29 | 40 | 43 | 35 |
| M1 room | −1 | 8 | 26 | 38 | 42 | 44 | 42 | 38 |
| M1 recorded wrist off by | 68 | 58 | 20 | 43 | 48 | 46 | 46 | 43 |

At 0.60 m up the inside hand reaches the ball from about 53% (M2) or 40% (M1) on, when the hips have sunk.

**Where the arm fights the trunk.** M2's trunk leans 1 to 15° from upright along his way. M1's leans up to 44° back the way he will go and up to 52° to the side. Shoulders against hips: −3 to 7° (M2), −11 to 23° (M1).

| | M2 | M1 |
|---|---|---|
| Ball held in both hands, hung on an **upright** body (0.42 m ahead, 1.2 m up): arm room, ball to trunk | 8 to 11 cm, 4 cm clear | 8 to 11 cm, **19 cm inside the trunk** |
| The same, lowered with the hips | 10 cm clear | 17 cm inside |
| Ball held, hung on the **recorded chest**: balance | 0.5 (0.4 recorded) | 7.3 (2.8 recorded) |
| Ball to the nearest knee | 38 to 50 cm | 38 to 42 cm |
| Guard, one hand high and one out, hung on the chest: balance | 0.9 | 4.9 |

The held ball has no weight in these sums. The guard was a normal 180 with the hands put up, not a slide or a drop step.

## 4. Question 3: distances and who leads

### Where he is in the move
In the recorded person's own size. Place = on from 0% along his way. Speed below 0 = already going back.

| % | M2 place, m | speed | hips on the 1.90 m man, cm | hips turned | M1 place | speed | hips, cm | turned |
|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 1.70 | 101 | 2° | 0 | 2.58 | 94 | 0° |
| 15 | 0.23 | 1.68 | 97 | 9° | 0.33 | 1.95 | 90 | 11° |
| 25 | 0.36 | 1.25 | 95 | 28° | 0.49 | 1.60 | 92 | 33° |
| 40 landing | 0.50 | 0.98 | 91 | 47° | 0.68 | 1.43 | 88 | 85° |
| 55 | 0.61 | 0.50 | 83 | 59° | 0.84 | 0.77 | 83 | 94° |
| 67 halt (M1 71) | 0.63 | 0 | 79 | 61° | 0.89 | 0.16 | 83 | 97° |
| 78 lowest (M1 76) | 0.61 | −0.49 | 78 | 66° | 0.88 | −0.38 | 83 | 98° |
| 90 | 0.53 | −1.14 | 81 | 82° | 0.80 | −1.10 | 85 | 108° |
| 100 lift | 0.41 | −1.46 | 87 | 102° | 0.67 | −1.67 | 86 | 125° |
| 115 | 0.20 | −1.77 | 86 | 130° | 0.41 | −2.31 | 87 | 144° |

CMU: in at 1.42 m/s at 0%, lands at 20%, halts at 43%, 0.36 m on from 0%, 0.13 m on from landing, hips 88 to 95 cm.

Top speed before the move: 3.85 m/s, 0.97 s before 0% (M2); 5.11 m/s, 1.09 s before (M1). So M2 lost 2.15 of 3.85 m/s, and M1 2.53 of 5.11, **before 0%**.

### How far the 180 carries
| | 3 m/s | 4.5 m/s | 7 m/s |
|---|---|---|---|
| Game's body, rating 75, from the stick to the furthest point | 0.64 m, 0.37 s | 1.58 m, 0.62 s | 3.99 m, 1.03 s |
| Game's body, rating 25 | 1.05 m | 2.61 m | 6.58 m |
| Game's body, rating 99 | 0.52 m | 1.15 m | 3.00 m |
| Sandbox's steered real player, 72 stick moments each: middle (least to most) | 0.74 (0.35 to 1.34) m | 1.00 (0.74 to 1.60) m | 2.87 (1.76 to 4.52) m |
| **What the start of the stride changes in the sandbox** | **1.0 m** | **0.9 m** | **2.8 m** |
| Footfalls before he stands, sandbox | 1 to 2 | 1 to 2 | 2 to 5 |
| Worked out: game brakes at 6 m/s², then the recorded 180 from 0%, on the 1.90 m man, M2 / M1 | 1.16 / 1.07 m | 2.10 / 2.00 m | 4.50 / 4.40 m |
| The same: how much of it is the recording | 0.70 / 1.00 | 0.70 / 1.00 | 0.70 / 1.00 |

The game's rows are `src/movereal.js`' law (tuning lines 58 to 71) stepped alone at 120 a second, without the ball. With the ball the game's top speed is lower (lines 121 and 514). The rating rows come from `more.py` in which rating 75 gives 0.61, 1.56 and 3.94 m; the first row was run with the sandbox's copy of the game's body, `body.js` (`carry.js`).

### Real men (football set, 11 players, 32 half turns, `fb_carry.py`)
| | Middle | Range |
|---|---|---|
| Speed in, m/s | about 4.5 | 2.1 to 5.8 |
| **Landing of the turning foot to the furthest point** | **0.19 to 0.20 m** | 0.05 to 0.29 |
| Does that grow with speed? | no: −0.002 m for each m/s | scatter 0.06 m |
| Speed at the landing, m/s | 1.9 | 0.5 to 2.5 |
| Turning foot down, s | 0.54 | 0.25 to 0.75 |
| Top speed to the furthest point | 2.0 to 2.3 m | 1.4 to 2.9 |
| By the fitted line: 3 m/s, 4.5 m/s | 1.34 m, 2.16 m | scatter 0.49 |
| Mean braking, m/s² (29 with more than 3 m/s in) | 5.0 | 2.7 to 6.2 (middle eight tenths) |

- **7 m/s is outside these recordings.** The line gives 3.5 m, the mean braking 4.9 m. Both are guesses.
- 0% to the furthest point in this set (middle about 1.1 m, 0.06 to 1.90) is not trustworthy: my finding of the lift before it fails in several trials.
- The football trunk, arms and head are made up (13-data), so the body's middle is partly made up. The 0.13 and 0.19 m of M2 and M1, with whole bodies, agree with it.
- Published, 40 college basketball players, 180° after 5 m, [page]: in at 5.40 ± 0.47 m/s, last foot down 0.524 s, whole turning part 1.22 ± 0.17 s, last two steps 1.26 and 0.95 m in one group and 0.97 and 0.85 m in the other ([PMC8196559](https://pmc.ncbi.nlm.nih.gov/articles/PMC8196559/)).

### The three ways to lead, against what the game needs
Numbers from the tables above. "Cost" is what I measured, not a verdict.

| | A. The recording moves the body | B. The body moves by the game's law, the recording is stretched | C. Handed over at marks |
|---|---|---|---|
| Same distance every time | From 0% on, exactly. Before 0%: differs with the stride unless the braking steps are fitted | Yes, by law | From 0% exactly; the difference sits in the braking steps |
| A line on the floor | From 0% the end is known; the push foot comes down 1.06 / 1.44 m ahead of the hips' place at 0% on this man, foot-tip 47 / 36 cm beyond the hips at the halt | Known from the stick, but the feet do not match it | Known at 0%, can be aimed at while braking |
| Feet | As recorded | Slide or leg 1.75 to 1.9 m short with today's law. At ±10 cm: 2 to 4 cm short | As recorded from 0%; braking steps are calculated |
| Another body in the way | 10 cm of blocked way = leg 2 to 4 cm short; 25 cm = 12 cm | The body stops, the recording does not | As A from 0%, as today before |
| Bots | `src/bot.js` 146 `legsStep` copies today's law; it would need the move's own path as a table | Unchanged | Law before 0%, table after |
| Ratings | Rate of play only ±10% (section 5); the plant today runs 0.54 s (rating 25) to 0.385 s (rating 99) | Unchanged | Rating free before 0%, narrow after |
| Online | Host decides, 30 pictures a second (`src/net.js`); a guest can rebuild a path from which move, when, where, which way | Unchanged for the body; the guest must be told the stretch | As A, plus the moment of 0% |

Other places in the game that touch this: walls and bodies stop him in the physics step and what is left becomes his speed (`src/player.js`); touching bodies share one speed along the line between them (`src/contact.js`). The game already plays a shot from a recording with named moments and moves the hand to its own release spot (`src/shotpose.js`), and rebuilds a move on the guest from its plan (`docs/online.md`).

## 5. Question 4: other bodies

### Time (`bodies.py`)
Same path, played faster or slower on the 1.90 m man. Balance mean, cm.

| Played at | 0.6 | 0.7 | 0.8 | 0.9 | **1.0** | 1.1 | 1.2 | 1.3 | 1.5 |
|---|---|---|---|---|---|---|---|---|---|
| M2 | 7.3 | 5.1 | 2.9 | 0.6 | **0.4** | 3.4 | 8.9 | 16 | 31 |
| M1 | 13 | 10 | 6.8 | 3.4 | **2.8** | 7.9 | 16 | 25 | 46 |
| Mean push along the floor, g, M2 / M1 | .19/.25 | .26/.34 | .34/.45 | .42/.57 | **.52/.70** | .63/.85 | .76/1.01 | .89/1.18 | 1.18/1.57 |

The push foot is down 0.53 s in both. The game's plant of 0.54, 0.45 and 0.385 s (rating 25, 75, 99) would be a rate of about 0.98, 1.18 and 1.38. Real men in the football set had the foot down 0.25 to 0.75 s, 0.35 s in the middle for trial 9, the shortest of the three kinds.

### Height
All lengths by height, all times by the root of height.

| | 1.75 m | 1.90 m | 2.15 m |
|---|---|---|---|
| M2 length of the move | 0.85 s | 0.88 s | 0.94 s |
| M2 carried on from 0% | 0.64 m | 0.70 m | 0.79 m |
| M1 length, carried on | 0.86 s, 0.91 m | 0.89 s, 0.99 m | 0.95 s, 1.12 m |
| Push, M2 / M1 | 0.52 / 0.70 g | 0.52 / 0.70 g | 0.52 / 0.70 g |
| If the seconds are kept the same instead | 0.48 / 0.64 g | 0.52 / 0.70 g | 0.59 / 0.79 g |
| Same foot spots and hips' path as the 1.90 m man: leg too short | 0.5 / 2.5 cm | 0 | 0 |

This assumes the same build made larger or smaller. Arms or legs long for the height were not tried.

### A longer or shorter way (body and feet stretched together along his way)
| Way × | 0.7 | 0.8 | 0.9 | 1.1 | 1.2 | 1.3 | 1.5 |
|---|---|---|---|---|---|---|---|
| Leg too short, cm, M2 / M1 | 0 / 0 | 0 / 0 | 0 / 0 | 1.1 / 4.1 | 3.9 / 8.5 | 8.2 / 13 | 18 / 23 |
| Knee off, ° | 28 / 50 | 21 / 41 | 12 / 29 | 27 / 25 | 37 / 40 | 45 / 48 | 57 / 61 |

## 6. Question 5: how others do it

I opened these through a page reader, so exact wording should be checked before it is quoted. [page] = the page itself, [part] = part of a longer paper.

| What they do | What they say goes wrong or must be kept | Source |
|---|---|---|
| Move the body toward a target inside named windows of a recording | Needs movement stored in the recording and windows with a start and an end. No list of failures | [Epic, Motion Warping](https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine) [page] |
| Stretch strides, turn hips and spine against each other | The foot is clamped to prevent over-extension, the pelvis has a largest distance, the spine is twisted back | [Epic, Pose Warping](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine) [page] |
| Hold feet still, then fix the leg | Near a straight leg a small move of the ankle needs a large change of the knee, which "pops". Solving each picture alone jumps when a hold starts or ends. They move the hips first, then stretch the leg slightly | [Kovar, footskate cleanup](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup/) [page] |
| Let code, the recording, or both move the body | Drawn body tied to the code: sliding feet, floaty. Code tied to the recording: little slide, sluggish unless the recording is quick. A mix of both did not satisfy | [Holden](https://theorangeduck.com/page/code-vs-data-driven-displacement) [page] |
| Change recorded movement, then repair the physics | The push can end up outside the feet, which looks out of balance. Changes must be small. Putting the feet back can break the balance again. Wrongly marked footfalls cause errors | [Physical Touch-Up](https://pages.cs.wisc.edu/~kovar/physicalTouchup.pdf) [part] |
| Upper body of one recording on the legs of another | Plain swapping ignores that the halves belong together. A man carrying a box "leans forward and wobbles". They line up time and the hips first | [Heck, Kovar, Gleicher](https://graphics.cs.wisc.edu/Papers/2006/HKG06/) [page], thesis [part] |
| Layer an upper-body move over running legs | A user's move looked wrong because the hips turned differently; fixed by matching the hips | Unreal forum, thread 1033630 (forums.unrealengine.com) [page], one user |
| Recorded movement online | Client and server do not check that they play the same animation. Moving a man by setting his place gets corrected by the server | Epic, networked movement [page] |

From people watching: in one study of throws, slowing by up to 41 to 44% was accepted half of the time, speeding up only 21 to 36% (Disney Research, [part]). In a study of jumps, errors along the floor were seen more easily than errors in height, and added speeding up more easily than added slowing down ([Reitsma and Pollard](https://history.siggraph.org/?p=115897) [page]). 08-data has: slide mostly unseen under 21 mm, a rate change of 10 to 20%, a foot let go at 20 cm, the body kept within 15 cm. None of these is about a 180.

Not opened: the original paper on bending recordings through chosen poses (Witkin and Popović). I found no source that measures how far the hands, trunk or hips may be changed in a turn before people see it.

## 7. Question 6: what the move must carry, filled in for M2

On the 1.90 m man. Left push foot; the mirror image gives the right. Places in cm from the hips' place at 0%: "on" = along his way in, "left" = to his left as he comes in. M1 in brackets where it differs much.

| What | Value |
|---|---|
| **Name, side, length** | 180 at run, pushes with the left, 0.88 s from 0% to 100% |
| **Speed he must have at 0%** | 1.9 m/s (2.9) |
| **Which foot is up at 0%** | the left has just left the floor, the right lands at 8% |
| **Marks** | 0% 0 s; inside foot down 8%; push foot lands 40% (0.35 s); halt 67% (0.59 s); hips lowest 78% (0.69 s); push foot lifts 100% (0.88 s) |
| **Feet down** | right 8 to 68% flat, then turning on its toe to about 131%; left 40 to 100% |
| **Foot places** | right at 56 on, 6 right, turning about 97° there; left at 106 on, 8 left (144 on, 11 right) |
| **Hips' furthest** | 61 cm on, 13 left (107 on, 15 left) |
| **Foot-tip beyond the hips at the halt** | 47 cm (36) |
| **Body's place and speed by %** | table in section 4, × 1.10 (× 1.12) for the 1.90 m man |
| **Hips' height, cm** | 101 at 0%, 91 at landing, 78 lowest, 87 at lift (94, 88, 83, 86) |
| **Hips turned** | 47° at landing, 61° at the halt, 102° at lift, 130° at 115% (85, 97, 125, 144) |
| **Shoulders turned** | 44° at landing, 62° at the halt, 103° at lift |
| **Trunk's lean along his way** | −10° at 0%, −1° at landing, +6° at the halt, −15° at lift (minus = back) |
| **What he leaves with** | 1.6 m/s back the way he came, at 100% |
| **Rate it may be played at** | 0.9 to 1.1 |
| **Way it may be stretched** | × 0.8 to 1.0; × 1.1 costs 1 to 4 cm of leg |

Which parts were free, and when (each tested alone, eased in over about 0.1 s):

| Part | From | To | Within |
|---|---|---|---|
| Head | 0% | on past the end | what a neck does; 70 to 80° against the chest is my guess |
| Free arm | 0% | on past the end | the arm's own reach and speed |
| Ball arm | 0% | on past the end | reach: ball 0.80 m up from 20%, 0.60 m up from about 53% |
| Swinging leg | 0% | 40% | same landing spot, landing within 25 ms |
| Push foot's spot | chosen by 0% | fixed at 40% | 3 cm any way; 10 cm nearer or to the side |
| Lean | 0% | 100% | 5° quiet, 15° toward the way out |
| Shoulders | 0% | 100% | 10° quiet; 25° in M2 only |
| Hips' height | 0% | 100% | lower by up to 15 cm, higher by less than 3 |
| Hips' turning | 0% | 100% | 10° |
| Body's place, speed | not free | | 3 cm |

## 8. How sure

- **Measured, and the same in all three recordings:** the order of the parts (head and free arm loosest, body's place tightest); a late landing becomes slide; hips higher makes the leg too short; the game's plant law does not fit recorded feet.
- **Measured in many people:** about 0.2 m from landing to the furthest point.
- **Measured in two recordings of two men:** the marks, the ±10% of rate, the way's stretch, the ball's clearance.
- **Weak:** single balance numbers; everything about M1's inside foot; "looks", which is one judge and stick figures.
- **Guess:** 7 m/s; the neck's limit; that a mirror image looks as good.

**Not checked:** nothing was built into the game or the sandbox's page. No 180 with a ball, a held ball's weight, a guard's drop step, or a tired or heavy man was recorded or tried. The bodies in the way were worked out as "he gets this much less far", not played through the physics. Online was read, not run. Turns to the other side were not measured.

## 9. How to do it again

In `work/16-researcher/`: `parts.py M2` (question 1, also `M1`, `CMU`), `sheet.py` (strips), `reach.py` (leg room), `more.py` (several parts, ratings), `handover.py`, `ball.py` and `armroom.py` (question 2), `carry.js` (game and sandbox distances), `fb_carry.py` and `accad_carry.py` (recorded distances), `bodies.py` (question 4), `feet.py` (question 6). Each `.txt` beside them is the output used here.

They need the clips on the man in `/tmp/d/man` (or `MAN=folder`). To make those: download the ACCAD zips and the football set as written in 13-data, then run `batch.py` and `man.js` from `work/13-researcher/`. The clip 143_42 comes from the sandbox's own `real-data.js` (`RealTracks.clip('143_42')`), its footfalls found with the sandbox's `real-measure.js`, `slow` 1.4.
