# 33: with the ball he is a basketball player, the data

1. The page is "With the ball 1" (private, in ZBall > Play now): https://claude.ai/artifact/F9MXFu2hQFz1uiUnPr6iLH . Three men with the ball, letters G, J and V. It keeps your whole visit by itself; nothing to mark.
2. The recorded players with a ball were measured with the same ruler as our men: where the ball meets and leaves the hand, elbow, trunk, shoulders, off hand.
3. Your seven points were measured in Trial A6, Ball trial F and both new ways, with one script.
4. Four films show a recorded player, way one, way two and F side by side, from the side and the front: stand, start, run, turn about.
5. The page was tried in a browser set up like claude.ai's, with a made-up pad. It has not been tried in Firefox or with a real pad, and no person has judged the men yet.

No interpretation here. Which letter is which man is in `33-conclusion.md`, so a checker can steer the page before reading it.

## What was studied
- Game: branch `motion-oneshot`, checkout 3d6ba2c, read only, `tools/motion-oneshot/`. A6 = `man-a/` there; F = Ball trial F in the same body.
- Everything of this job is in `work/33-researcher/` (README there). Physics 120 steps a second, one man, no contact, node 22.
- **Way one**: a pool of players only: `pool-players.js`, 45 pieces, 149.8 s: CMU 102 (23 pieces, 34.6 s), CMU 06 (12, 94.7 s), BallPlay-M (10, 20.6 s), each also mirrored. No runner or ACCAD man is in it, so none had to be named. The search asks the ball first: same hand, as far along in the bounce (`search33.js`).
- **Way two**: A6's man for hips, legs and answer to the stick, changed so that going off backward is dear (`make-two.js`); trunk, shoulders and both arms from the mean bounce of a player: 23 bounces standing (06_10 to 12), 9 walking (06_02 to 05), 12 running (102), mixed by his speed (`bounce.js`, `up33.js`). The off arm is one real bounce, not a mean.
- **One owner**: in both ways `touch.js` alone moves trunk, shoulders, both arms and the ball. The old layers for them are off.
- **The ball** is free between hand and floor: gravity 9.81, floor gives back 0.8. It is pushed, never placed. It can be pulled a little in flight ("help"), counted below.
- The page shows the build of commit 8cd47c4. A kept visit is played again with `replay33.js` from that commit.

## 1. Players and our men, one ruler
`real-table.js`, `ours-table.js`. Players: middle (10% to 90%), n = bounces. Ours: middle of 25 s standing and 25 s with the stick full ahead. The "stands" of 06 are slow stepping on the spot. BallPlay "stands" are moves low over the floor, few and mixed. The palm's place is measured, from the floor point under the hips.

**Stands**

| | players 06 stands | players BallPlay stands | A6 | F | way one | way two |
|---|---|---|---|---|---|---|
| ball meets the hand: ahead of the hips, cm | 27 (10 to 51) n30 | 18 (18 to 18) n1 | 19 | 24 | 29 | 21 |
| ... out to the side | 42 (29 to 53) n30 | 61 (61 to 61) n1 | 41 | 44 | 45 | 44 |
| ... height of the hand | 98 (73 to 108) n30 | 79 (79 to 79) n1 | 85 | 76 | 85 | 87 |
| ball leaves the hand: ahead | 42 (34 to 57) n36 | 24 (-1 to 33) n11 | 22 | 31 | 39 | 38 |
| ... out | 30 (20 to 36) n36 | 24 (14 to 29) n11 | 33 | 39 | 31 | 32 |
| ... height | 80 (45 to 87) n36 | 26 (16 to 49) n11 | 87 | 84 | 83 | 80 |
| on the hand, s | 0.46 (0.34 to 0.58) n34 | 0.54 (0.47 to 0.57) n8 | 0.32 | 0.42 | 0.48 | 0.50 |
| highest the hand goes, cm | 125 (89 to 138) n34 | 61 (55 to 98) n8 | 111 | 109 | 127 | 123 |
| elbow farthest behind the shoulder, cm | 16 (6 to 19) n34 | 16 (10 to 17) n8 | 14 | 27 | 19 | 13 |
| elbow bent most, degrees | 118 (97 to 132) n34 | 69 (30 to 73) n8 | 93 | 102 | 128 | 117 |
| trunk leans, degrees | 19 (13 to 52) n36 | 62 (16 to 68) n8 | -1 | 32 | 15 | 15 |
| trunk moves in one bounce, degrees | 6 (3 to 13) n36 | 10 (6 to 18) n8 | 1 | 13 | 5 | 2 |
| ball shoulder lower than the other, cm | 5 (1 to 7) n36 | 2 (-0 to 5) n8 | 2 | 2 | 5 | 5 |
| that changes in one bounce by, cm | 4 (3 to 6) n36 | 8 (4 to 10) n8 | 0 | 13 | 4 | 3 |
| off hand: elbow bent, degrees | 52 (47 to 75) n36 | 28 (17 to 34) n8 | 27 | 83 | 49 | 49 |
| off hand moves up and down in a bounce, cm | 8 (3 to 38) n36 | 42 (35 to 45) n8 | 1 | 5 | 6 | 2 |
| ... to and fro, cm | 23 (14 to 30) n36 | 28 (9 to 37) n8 | 1 | 10 | 21 | 23 |
| off hand height, cm | 88 (69 to 91) n36 | 44 (35 to 68) n8 | 83 | 86 | 88 | 83 |
| hips height, cm | 96 (86 to 97) n36 | 74 (72 to 78) n8 | 97 | 95 | 96 | 92 |

**Runs**

| | players 102 runs | players BallPlay runs | A6 | F | way one | way two |
|---|---|---|---|---|---|---|
| ball meets the hand: ahead of the hips, cm | 39 (25 to 57) n24 | 24 (19 to 27) n5 | 33 | 36 | 28 | 34 |
| ... out to the side | 40 (25 to 52) n24 | 36 (30 to 47) n5 | 34 | 33 | 21 | 39 |
| ... height of the hand | 88 (67 to 107) n24 | 72 (60 to 77) n5 | 79 | 87 | 71 | 93 |
| ball leaves the hand: ahead | 54 (39 to 68) n40 | 50 (47 to 64) n6 | 40 | 30 | 30 | 46 |
| ... out | 27 (2 to 39) n40 | 34 (32 to 40) n6 | 23 | 32 | 11 | 29 |
| ... height | 64 (49 to 81) n40 | 77 (68 to 82) n6 | 86 | 94 | 90 | 76 |
| on the hand, s | 0.44 (0.38 to 0.60) n26 | 0.66 (0.57 to 0.71) n3 | 0.34 | 0.37 | 0.53 | 0.53 |
| highest the hand goes, cm | 115 (98 to 134) n26 | 122 (122 to 137) n3 | 111 | 123 | 103 | 123 |
| elbow farthest behind the shoulder, cm | 19 (7 to 28) n26 | 23 (18 to 29) n3 | 15 | 15 | 26 | 24 |
| elbow bent most, degrees | 117 (107 to 131) n26 | 99 (90 to 116) n3 | 95 | 116 | 100 | 117 |
| trunk leans, degrees | 44 (22 to 50) n18 | 29 (19 to 29) n2 | 16 | 12 | 18 | 41 |
| trunk moves in one bounce, degrees | 17 (11 to 28) n18 | 20 (11 to 20) n2 | 15 | 14 | 14 | 14 |
| ball shoulder lower than the other, cm | 2 (-4 to 3) n18 | -0 (-2 to -0) n2 | 1 | -1 | 4 | -1 |
| that changes in one bounce by, cm | 16 (9 to 21) n18 | 19 (9 to 19) n2 | 12 | 11 | 5 | 12 |
| off hand: elbow bent, degrees | 59 (49 to 83) n18 | 63 (54 to 63) n2 | 104 | 113 | 108 | 57 |
| off hand moves up and down in a bounce, cm | 41 (29 to 56) n18 | 22 (17 to 22) n2 | 28 | 33 | 29 | 18 |
| ... to and fro, cm | 65 (28 to 75) n18 | 17 (10 to 17) n2 | 26 | 25 | 23 | 47 |
| off hand height, cm | 76 (66 to 105) n18 | 78 (78 to 78) n2 | 116 | 118 | 115 | 86 |
| hips height, cm | 87 (83 to 91) n18 | 89 (88 to 89) n2 | 99 | 101 | 101 | 100 |

Walking players (06 walks, 102 walks, BallPlay walks) are in `real-table.txt`.

How sure: the recordings hold no ball in 102 and 06. When the hand touches it comes from topic 19's reading of the hands; I took it over and did not measure it again. BallPlay's ball is recorded. Ten or fewer bounces (n) is little.

**Mended in the recordings** (`clean.js`): places where a hand, knee or foot leaps from one picture to the next were filled in from both sides. Most: 06_13 left fingertip 382 of 2,453 pictures; 102_15 knee and foot 9 to 12 pictures. The rest is listed when `build-pool.js` runs.

**From the web** (read through a tool's summary, not page by page)

| what | skilled | not skilled |
|---|---|---|
| height of the hand at the catch, % of body height | 40.3 ± 2.9 | 56.0 |
| height at the release, % | 32.5 | 42.3 |
| time on the hand, s | 0.39 ± 0.02 | 0.28 ± 0.07 |

Source: Konstanz conference archive, ojs.ub.uni-konstanz.de/cpa/article/view/4779, dribbling on the spot.

**Other recordings of players dribbling**

| what | how much | terms | state |
|---|---|---|---|
| Anderson Rohr, "Free mocap pack 09: Basketball" (article on 80.lv, download andersonrohr.gumroad.com/l/mocap_pack9) | about 4 min, 23 files, 60 a second; how much of it is dribbling is not said | free, personal and commercial, no credit needed, as the article says | not downloaded: that site can't be reached from here. Not seen |
| "Learning to Ball" (arXiv 2509.22442) | 58.2 s of CMU dribbling and 30.5 s of its own with gloves | no release and no licence found | not usable now |
| BallPlay-M (github.com/wyhuai, SkillMimic) | 112 clips, 10 pieces used here | Apache 2.0 | in use |
| Rokoko's 12 free sports animations; rancidmilk on itch.io | not known | not read | seen only as search hits |

## 2. CJ's seven points, one script
`seven33.js` (the Mediator's sums from `work/33-mediator/seven.js`, answer to the stick added). Raw: `seven-*.txt`. Starts and turns: 12 each, begun at different moments of the bounce; middle, worst in brackets.

| | A6 | F | way one | way two |
|---|---|---|---|---|
| 1. hand: biggest leap in one step, standing, cm | 8.4 | 7.1 | 6.1 | 4.4 |
| ... leap in its speed as he lets go, random sticks, middle / 90%, cm a step | 2.57 / 5.66 | 2.88 / 6.02 | 1.27 / 3.37 | 1.21 / 2.24 |
| 2. 180 from a stand with the ball: goes backward, s | 1.20 | 0.00 | 0.00 | 0.00 |
| ... m | 3.81 (3.82) | 0.00 (3.87) | 0.00 (0.10) | 0.00 (0.00) |
| ... faces the new way after, s | 1.61 | 0.38 | 0.73 | 0.40 |
| 3. elbow behind the shoulder with the hand on the ball, standing, middle / most, cm | 12 / 19 | 24 / 31 | 11 / 20 | 8 / 13 |
| ... ball at the catch: ahead / out / high, cm | 23 / 31 / 76 | 28 / 35 / 66 | 23 / 34 / 70 | 33 / 36 / 80 |
| 4. start: trunk leans most, degrees, at s | 42 at 0.58 | 51 at 0.47 | 52 at 0.45 | 39 at 1.07 |
| ... comes back up in the next half second, degrees | 10 | 18 | 14 | 1 |
| 5. start: ball in the hand, against the hips, cm (worst) | 10 ahead (24 behind) | 2 ahead (21 behind) | 29 ahead (6 behind) | 28 ahead (5 behind) |
| ... longest on the hand, s (worst) | 0.38 (0.56) | 0.55 (0.60) | 0.50 (0.69) | 0.53 (0.57) |
| 6. off hand standing: to and fro / up and down, cm; elbow bent | 10.6 / 2.4; 27 | 21.0 / 5.1; 83 | 27.5 / 8.1; 49 | 30.4 / 2.9; 49 |
| 7. ball shoulder goes up and down standing, cm | 0.6 | 18.6 | 9.5 | 2.7 |

**The 180 from a stand without the ball** (`noball.js`, 12 tries): A6 1.20 s and 3.85 m backward, faces the new way after 1.58 s. With way two's mend: 0.02 s, 0.01 m, 0.51 s. Way one is only a man with the ball; without it he would be the game's man, so the mended one would serve there too. That is not built.

## 3. Answer to the stick

| | A6 | F | way one | way two |
|---|---|---|---|---|
| from a stand to 3 m/s, s | 0.53 | 0.42 | 0.57 | 0.53 |
| top speed, m/s | 4.5 | 4.4 | 4.3 | 4.5 |
| in a run, to 3 m/s the new way: 90 left, s (worst) | 0.51 (0.68) | 0.47 (0.66) | 0.33 (0.56) | 0.50 (0.57) |
| 90 right | 0.45 (0.62) | 0.45 (0.63) | 0.53 (0.99) | 0.45 (0.62) |
| 180 | 1.23 (1.46) | 1.25 (1.29) | 1.47 (1.93) | 1.21 (1.24) |
| stops in, s | 0.72 | 0.69 | 0.73 | 0.70 |
| steady run, speed 2% to 98% of the time, m/s (`runs.js`) | 3.7 to 4.9 | 4.0 to 4.7 | 4.0 to 5.4 | 3.7 to 4.9 |

## 4. The ball, the joints
Random sticks, 9 times 20 s (`wild.js`, `legs.js`, `carry.js`, `tips.js`).

| | A6 | F | way one | way two |
|---|---|---|---|---|
| flights | 269 | 244 | 253 | 233 |
| pulled more than 2 cm in flight, % | 1.5 | 14.3 | 30.4 | 17.2 |
| farthest pull, m | 0.36 | 1.43 | 2.92 | 0.43 |
| flights over 1 s without a hand | 0 | 1 | 0 | 0 |
| palm more than 10 degrees under the ball, % of the time in the hand | 1.0 | 0.4 | 0.0 | 0.0 |
| pushed again without the floor before | 0 | 0 | 0 | 0 |
| ball more than 2 cm inside a leg, % of the time | 7.2 | 7.9 | 5.2 | 4.8 |
| ... inside the trunk | 1.4 | 1.0 | 1.2 | 0.4 |
| change of a joint's speed in one step, 99.9%, m/s | 7.5 | 7.6 | 7.4 | 5.0 |
| ball farther than 80 cm from the hips, % | 2.5 | 3.1 | 2.7 | 0.1 |

- Way one, farthest pulls: 77 of 253 flights are pulled; 42 by more than 10 cm, 4 by more than 30, 3 by more than 50 (0.78, 1.74 and 2.92 m). The two longest came after flights of 0.8 and 0.95 s.
- Whose body in way one: 102 55%, 06 35%, BallPlay 9%.
- Way one stands within 0.3 m and 7 degrees for 15 s (`stand.js`). The recorded players walk round on the spot; that turning is taken out round the standing foot.
- Feet: in way one a planted foot slides 0 cm/s in the middle and 8 at 99% in a run (measured before the last settings).

## 5. The films
`work/33-researcher/films/`: `stand.mp4` 5 s, `start.mp4` 2.6 s, `run.mp4` 1.3 s shown three times, `about.mp4` 2.6 s. Side above, front below; recorded player, way one, way two, F. They have names on them, so they are not the checker's films without names.
- The recorded player is the recording on our body. **Between touches we drew his ball**: it flies from the hand that lets go to the hand that meets it, with one bounce.
- Players: 06_12, BallPlay 013, 102_30, BallPlay 040. The turn is a turn on the move, not from a stand: no recording has a 180 from a stand. The recorded runs are 1 to 2 s long.

## 6. The page, tried
`page-test33.js`: sandboxed frame, no `RTCPeerConnection`, made-up pad. 31 presses and buttons each changed the picture, no errors (`page-test.txt`). The visit is kept in pieces of 5 s, the biggest 17,017 letters. Played again in node, every piece ends 0.00 cm off.

Not checked: Firefox, a real pad, claude.ai itself. Firefox may count the last digit differently, so every fourth piece also keeps the whole state and `replay33.js` starts again from there.

## Seen by accident
Titles of some commits on `lab`, among them "34-checker: M204 is up" and "Topics 31 and 32: read", and names of other work folders. `mediator/`, `docs/DECISIONS.md` and `docs/STATE.md` were not opened. Project memory is empty.
