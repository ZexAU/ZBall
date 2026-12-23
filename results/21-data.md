# 21 data: what RoboMoCap holds, opened for the first time

For CJ, in five lines:
1. I opened 26 sessions, not only the four asked for, and all 14 people at "run, plant, change direction". On our man they come in at 1.6 m/s (middle), 2.8 at the very most. ACCAD's people come in at 3.3 to 4.3.
2. They stay tall. Hips in the turn 93 cm (middle), 87 at the lowest of 151 turns. ACCAD's go down to 78 to 82, player 102 to 74.
3. The turn is mostly one long, calm step, not many small ones. In the strips it is a jog, a pause and a jog back.
4. Feet hold well in some sessions and slide 8 cm and more in others.
5. Not good enough by the brief's own test, so I stopped after question 1: no new pool, no page "Trial A3". Scripts and still pictures only.

Written by the researcher, 23 December 2026 by this machine's clock. No interpretation here; that is in 21-conclusion.md.

## 1. What was opened, and what was not

- **Reached:** huggingface.co answers. Lists, notes and the skeleton files (`raw/mocap/Body0.bvh`, 3 to 9 MB a session) come from it directly. 138 MB taken, none of it is in the repo.
- **Refused:** the larger files (`skeleton.npz`, `markers.npz`, `smplx.npz`, `Body0.trc`, `Body0.csv`) are sent on to us.aws.cdn.hf.co, which this machine may not open. I tried no way round. So I have the capture program's own skeleton, not the 53 markers and not RoboMoCap's later, cleaned body.
- **Opened:** D54 all 14 sessions (one person each); D53 sessions 1, 3, 14; D55 sessions 1, 2, 13; D47 sessions 1, 2, 12; D45 sessions 1, 3, 14. Those last twelve are the three men in the set, who are also the three tallest (170 to 176 cm). The other eleven people are women of 154 to 166 cm.
- **The numbers topic 13's checker did not find** are there, in `metadata/primitives.json`: D54 0.349 h (20.9 min, 14 sessions), D53 0.222 h (13.3), D55 0.208 h (12.5, 13 sessions), D45 0.326 h (19.6), D47 0.205 h (12.3). They count everything, standing and waiting too.
- **What the people were told** (same file). D53: "stop as quickly as is comfortable". D47: "at your own pace ... do not rush". D54: "plant and change direction sharply to the side the operator calls, and keep running".
- **Licence:** CC BY 4.0, in the README and in the dataset's own data.
- Game code: `motion-oneshot` at 2e70826, nothing changed. `convert.py` only renames joints so that `tools/mocap/real.js` reads the files.

### Can the files be trusted?
- **Speed of time:** some files say 90 pictures a second. RoboMoCap's `meta.json` says that is wrong and gives 120 for all, matched against the motion sensors on the head (agreement 0.81 to 1.00 in the 26 sessions). I used 120.
- **Empty skeletons:** none of the 26 is empty. 17 lose the skeleton for a moment (it drops to the floor), mostly 0.5 to 2 s around it, once 11.5 s (D45_003). Those stretches are left out.
- **Body size is doubtful.** The leg in the file is 45 to 55% of the person's height, and four sessions of two people (154 and 170 cm tall) have the same 76.0 cm. So how much bigger he is made on our man (1.00 to 1.25) is uncertain. Scaled by the listed height instead, the fastest session's top speed is 2.9 m/s rather than 2.8, and the 14 lie between 1.3 and 2.9. The picture does not change.

## 2. Turns, beside ACCAD and player 102

`turns.js`, output in `turns.txt` and `turns-pool.txt`. The same measure on both: hips' way changes by 60° or more, 1 m/s or more before and after, speed changed by 2 m/s or more. In and out are the highest speeds in the 0.8 s before and after the slowest moment. All on our man of 1.90 m. ACCAD and 102 are the pieces in Trial A2's pool.

| | turns | in m/s, middle (most) | out m/s | braking s | hips lowest cm, middle (lowest) |
|---|---|---|---|---|---|
| RoboMoCap D54, 14 people | 151 | **1.6 (2.8)** | **1.8 (2.4)** | 0.55 | **93 (87)** |
| RoboMoCap D55, D47, D45, 3 men | 31 | 1.4 (1.7) | 1.5 (1.9) | 0.41 | 87 (78) |
| ACCAD Male 1 | 7 | 4.3 (4.7) | 4.1 (4.7) | 0.57 | 80 (74) |
| ACCAD Male 2 | 6 | 3.3 (3.7) | 3.4 (3.8) | 0.57 | 78 (73) |
| ACCAD Female 1 | 6 | 3.7 (4.0) | 3.4 (3.9) | 0.57 | 82 (57) |
| 102, basketball | 9 | 2.7 (3.5) | 3.7 (4.7) | 0.28 | 74 (63) |

- Of 151 turns in D54, **2** come in at 2.5 m/s or more, and **none** has the hips at 80 cm or lower.
- **One step or many:** 144 of the 151 have at most one landing between the start of braking and the slowest moment; 7 have two. One planted foot takes 52% of the change (middle), set 30 cm ahead of the hips (ACCAD's three people 44 to 57 cm).
- The rule finds no turn in three D54 sessions (6, 11, 13) because those people hardly reach 1 m/s on both sides. "Turns" for them would be walking.

## 3. Session by session, D54

Speed is the 99% value over the session. Slide: how far a planted toe moves, middle and worst tenth.

| Session | Speed m/s | Turns | In, middle (most) | Hips low, middle (lowest) | Slide cm |
|---|---|---|---|---|---|
| 1 | 2.0 | 6 | 1.5 (1.9) | 89 (88) | 1.7 / 8.4 |
| **2** | **2.8** | 27 | 2.0 (2.8) | 93 (87) | 2.5 / 8.0 |
| 3 | 2.3 | 18 | 1.5 (2.4) | 91 (87) | 1.8 / 9.2 |
| 4 | 2.1 | 21 | 1.4 (1.9) | 93 (88) | 1.4 / 2.5 |
| 5 | 2.3 | 1 | 1.3 | 96 | 3.1 / 9.8 |
| 6 | 1.3 | 0 | - | - | 2.4 / 7.1 |
| 7 | 2.4 | 19 | 1.9 (2.3) | 91 (88) | 2.3 / 5.0 |
| 8 | 2.3 | 2 | 2.0 (2.0) | 93 (90) | 2.0 / 9.0 |
| 9 | 2.1 | 11 | 1.6 (1.9) | 91 (88) | 1.6 / 3.5 |
| 10 | 2.1 | 16 | 1.4 (1.8) | 96 (92) | 1.5 / 13.3 |
| 11 | 1.6 | 0 | - | - | 5.2 / 10.8 |
| 12 | 2.1 | 29 | 1.6 (1.9) | 94 (92) | 1.7 / 3.7 |
| 13 | 1.3 | 0 | - | - | 3.0 / 5.1 |
| 14 | 1.8 | 1 | 1.4 | 92 | 0.0 / 0.8 |

**Do planted feet hold?** By session. Same measure in A2's pool: 1.6 to 3.5 cm middle, 3.7 to 5.7 worst tenth. Sessions 4, 7, 9, 12, 13 and 14 are as good as that; 1, 2, 3, 5, 6, 8, 10 and 11 are worse in their worst tenth. The slide may lie in the capture program's skeleton and not in the capture; the marker files would tell.

## 4. Stops, low stance, bounds, shuffles (the three men)

| Action | Session | Speed 99% m/s | Hips while moving, lowest 5% / middle cm | Slide cm | Stops: in, time, hips low |
|---|---|---|---|---|---|
| D53 run and stop | 1 | 2.1 | 92 / 97 | 1.3 / 6.3 | 2.1 m/s, 0.99 s, 94 |
| | 3 | 2.2 | 91 / 95 | 2.2 / 17.1 | 1.7, 0.91, 93 |
| | 14 | 2.5 | 89 / 93 | 0.2 / 1.8 | 2.6, 0.82, 89 |
| D55 low stance | 1 | 1.6 | 85 / 90 | 1.1 / 4.9 | |
| | 2 | 1.5 | 84 / 89 | 2.2 / 5.4 | |
| | 13 | 1.8 | 85 / 92 | 0.0 / 0.5 | |
| D47 bounds | 1 | 1.3 | 84 / 95 | 1.0 / 2.8 | |
| | 2 | 1.6 | 83 / 93 | 2.7 / 5.9 | |
| | 12 | 2.2 | 85 / 95 | 0.0 / 0.6 | |
| D45 side shuffle | 1 | 1.0 | 94 / 96 | 8.1 / 34.3 | |
| | 3 | 2.0 | 88 / 94 | 1.2 / 3.6 | |
| | 14 | 1.9 | 90 / 95 | 0.2 / 2.7 | |

Player 102 moves with his hips at 85 cm in the middle and 73 in his lowest 5%. Topic 11's checker has his feints at 73 to 79 cm at the lowest.

## 5. What the strips show

`work/21-researcher/strips.png`: ACCAD Male 2's turn around on top, seven RoboMoCap moments under it, 0.14 s apart, speed over each picture. The fastest turn of all is the second row.

- **D54, sessions 2, 3 and 7:** upright jog in, one straight front leg set down, the body stops over it nearly standing, then the trunk folds forward and he jogs off. The pause under 0.7 m/s lasts about 0.4 to 0.6 s in session 2.
- **D53, session 14:** two easy steps, then he stands straight with his arms hanging. No ready stance.
- **D55, sessions 1 and 2:** hands up like a boxer, one shuffle, feet come together and he rises, then he stands. He waits half a second to a second between shuffles for the next call.
- **D47, session 1:** small sideways hops with a stand after each.

I looked at ten strips of eight sessions, not at every turn.

## Not done, and why

The brief says to stop if the first sessions are no good. So these were **not** done: ticking off topic 20's list for one person (question 2), putting anyone into A2's pool (3), the posture trial and its look (4). There are no numbers for joins, starts or changes of person with RoboMoCap.

The brief asked for four sessions first. I opened 22 more, because the first four show only two of the 14 people.

## Not checked

The markers and the cleaned body (refused, see part 1). The videos. The other people's D53, D55, D45 and D47. The other actions in the set, for example D25 (slips and ducks) and D18 (mimed jump shot).

## For a checker

`sh get.sh DIR D54_002 D54_003` fetches sessions, `python3 convert.py IN OUT` renames the joints, `node turns.js DIR D54_002` measures (`EACH=1` prints every turn), `node turns.js --pool` gives the ACCAD and 102 lines, `film.js`, `film-pool.js` and topic 11's `strips.py` draw. `GAME` is a copy of `motion-oneshot` at 2e70826. `scan.js` was my first, rougher look (`scan.txt`); it does not leave out the moments with a lost skeleton, so trust `turns.txt` where they differ.
