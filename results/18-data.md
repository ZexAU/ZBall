# 18 data: Ball trial C, the ball and the arm worked out on top of Trial A

For CJ, in five lines:
1. The page is made: Trial A's man with a ball he dribbles from the start, and a key and a pad button to change hands.
2. While the ball is in his hand (52% of the time) the palm is within 2 cm of it 99.8% of the time; at the worst it was 17 cm off.
3. The ball flies as a real ball in 97 flights of 100. In 2.6% of them it is helped back to him, and then it ends 21 cm (middle) to 4.4 m (most) from where a real ball would be. With no help he loses it in 25 of 432 runs.
4. Legs and hips are exactly Trial A's, and he starts exactly as soon. The ball arm is moved 24 cm (middle), 37 cm (one time in ten).
5. At a moving pace 85% of the bounces come within 0.1 s of the other foot's landing. All measured by script; nobody has steered it by hand.

## What was read and built

- main at `f74c3ae71b574e9fa26dbbb16a0d63a229ae619b`: `docs/ball-physics.md`, `src/ball.js`, `src/dribble.js`, and the ball's numbers in `src/tuning.js`. **`src/handling.js` was not read properly**: only its first 140 lines were opened and most of that output was cut off. Nothing here rests on it.
- `motion-oneshot` at `2e70826`. Results 07, 08 and 11 with their checks, and the scripts of 07 and 11.
- Accident: a `git log` showed me three commit titles on this branch (topics 18 to 20 put up; 14 done; 14, wording). No findings were in them.
- The man is `work/11-researcher/man.js`, word for word. `inject.js` adds one reading to it: what the piece now playing holds a moment ahead (shoulders, palms, legs, landings).
- Page: `work/18-researcher/ball-trial-c.html`, 2.36 MB, built by `build-page.js` from the `ball.js` measured here (built again and compared: the same file). three.js 0.170.0 comes from jsdelivr.

**How the ball works** (`ball.js`). It is in one of two states:
- *In the hand.* Our code draws a smooth curve for the ball: up with the hand, then pushed down. The palm is put on it by turning the arm, and the trunk about the hips when the arm is too short (35° at most). This part is a drawn curve, not physics.
- *In the air.* It falls at 9.81 m/s², comes back up at 0.8 of its speed, radius 0.12 m (main's `gravity`, `restitution`, `ballRadius`; `src/tuning.js` lines 9, 15, 13). Left out: air drag, and what spin does at the floor.
- *Letting go* is planned against what the playing piece will do next: where the shoulder, legs and feet will be. The bounce is aimed 0.03 s after the opposite foot's landing.
- *Help.* If the ball would not come where he can take it, its speed may change by up to 1.4 m/s at the bounce, and it may be steered in the air by up to 40 m/s². Both were chosen by me. He may not take a ball more than 0.34 m beyond his arm's length.

**The cases.** The brief's, stick over in 0.1 s: `plans.js`. Each from 12 starting moments 0.07 s apart and with the ball in either hand: 432 runs. No hand changes in tables 1 to 4.

**To repeat**, in `work/18-researcher/`: `node measure.js all 12`, the same with `airSteer=0,bounceSteer=0`, `node cause.js 6`, `node hands.js 12`, `node same.js`, `node fuzz.js 10 120`. The outputs are the `.txt` files beside them. `beside.js` compares with `real-dribble.txt`, which `real-dribble.js` made from the recordings that 07's `fetch.sh` and `load.js` bring; the recordings are not in the repo.

## 1. Palm and ball

"mid" is the middle value, "p90" the value one in ten goes over.

| case | runs | in the hand % of the time | held s, mid | in the air s, mid | palm off the ball cm, mid | p90 | p99 | most | within 2 cm % | off at the meeting cm, mid/p90/most |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 24 | 53 | 0.37 | 0.30 | 0.0 | 0.0 | 0.0 | 0.0 | 100.0 | 0.8 / 0.8 / 1.4 |
| jog on | 24 | 47 | 0.34 | 0.33 | 0.0 | 0.0 | 0.1 | 2.4 | 100.0 | 0.1 / 0.2 / 1.0 |
| starts, 8 ways | 192 | 49 | 0.34 | 0.33 | 0.0 | 0.0 | 0.1 | 9.2 | 99.9 | 0.1 / 0.6 / 5.4 |
| W then D | 24 | 48 | 0.34 | 0.33 | 0.0 | 0.0 | 0.1 | 1.0 | 100.0 | 0.1 / 0.5 / 0.7 |
| W then A | 24 | 49 | 0.34 | 0.33 | 0.0 | 0.0 | 0.2 | 4.6 | 99.5 | 0.1 / 0.4 / 1.5 |
| W then S | 24 | 51 | 0.34 | 0.32 | 0.0 | 0.0 | 0.5 | 6.0 | 99.7 | 0.1 / 0.8 / 1.2 |
| side to side 0.45, from standing | 24 | 59 | 0.36 | 0.23 | 0.0 | 0.0 | 0.3 | 8.0 | 99.8 | 0.2 / 0.9 / 3.6 |
| side to side 0.45, from a jog | 24 | 57 | 0.36 | 0.24 | 0.0 | 0.0 | 0.2 | 16.8 | 99.7 | 0.3 / 1.0 / 14.3 |
| side to side 0.8, from standing | 24 | 58 | 0.37 | 0.26 | 0.0 | 0.0 | 0.5 | 6.1 | 99.6 | 0.2 / 0.9 / 3.6 |
| side to side 0.8, from a jog | 24 | 55 | 0.35 | 0.26 | 0.0 | 0.0 | 0.4 | 7.0 | 99.8 | 0.2 / 1.0 / 4.2 |
| let go | 24 | 51 | 0.34 | 0.30 | 0.0 | 0.0 | 0.0 | 0.8 | 100.0 | 0.6 / 0.8 / 0.8 |
| ALL | 432 | 52 | 0.34 | 0.30 | 0.0 | 0.0 | 0.2 | 16.8 | 99.8 | 0.1 / 0.8 / 14.3 |

That the palm is on the ball is partly so by the way it is built: the hand is led to the ball. What can go wrong is reach and speed of the arm, and that is what the last columns show.

### The ball against a real ball's flight

"Helped" is a flight that ended more than 2 cm from where the same ball would have been without help. "Strayed" is that distance, measured against a free ball that goes on flying all that time, so it grows large when the flight is long.

| case | flights | bent in the air % of the time | how hard m/s² mid/most | helped more than 2 cm % | helped flights: strayed cm, mid/most | met after a 2nd bounce % |
|---|---|---|---|---|---|---|
| standing | 238 | 0.0 | - | 0.0 | - | 0.0 |
| jog on | 224 | 0.0 | - | 0.0 | - | 0.0 |
| starts, 8 ways | 834 | 0.1 | 9 / 23 | 1.1 | 42.7 / 440.2 | 0.2 |
| W then D | 96 | 0.0 | - | 0.0 | - | 0.0 |
| W then A | 94 | 1.2 | 22 / 30 | 2.1 | 322.9 / 322.9 | 2.1 |
| W then S | 97 | 0.0 | - | 0.0 | - | 0.0 |
| side to side 0.45, from standing | 221 | 0.5 | 6 / 12 | 7.2 | 25.2 / 45.2 | 0.0 |
| side to side 0.45, from a jog | 234 | 0.1 | 11 / 15 | 4.3 | 14.7 / 29.2 | 0.0 |
| side to side 0.8, from standing | 226 | 0.8 | 10 / 15 | 6.6 | 14.1 / 45.2 | 0.0 |
| side to side 0.8, from a jog | 228 | 0.6 | 10 / 23 | 6.6 | 22.8 / 64.4 | 0.0 |
| let go | 97 | 0.0 | - | 0.0 | - | 0.0 |
| ALL | 2589 | 0.3 | 9 / 30 | 2.6 | 21.2 / 440.2 | 0.2 |

- "Bent in the air" does not count the change at the bounce. "Helped" and "strayed" count both.
- "Got away" means more than 2.2 m from him or loose for 1.6 s. With help: 0 runs of 432.

**The same with every help off** (a ball that is real in every flight): runs in which it got away.

| case | flights | runs in which it got away |
|---|---|---|
| standing | 238 | 0 |
| jog on | 224 | 0 |
| starts, 8 ways | 807 | 7 |
| W then D | 96 | 0 |
| W then A | 86 | 2 |
| W then S | 97 | 0 |
| side to side 0.45, from standing | 167 | 7 |
| side to side 0.45, from a jog | 235 | 0 |
| side to side 0.8, from standing | 222 | 1 |
| side to side 0.8, from a jog | 176 | 8 |
| let go | 97 | 0 |
| ALL | 2445 | 25 |

The number of runs: 24 a case, 192 for the starts.

**Stick and hand changes at random, 1200 s** (`fuzz.txt`, `fuzz-nohelp.txt`):

| | with help | without |
|---|---|---|
| ball got away | 0 | 55 |
| flights | 1863 | 1777 |
| helped more than 2 cm | 5.3%, 27 cm mid, 716 cm most | - |
| flights longer than 1 s | 7 | 0 |
| ball farthest from his hips | 1.35 m | 2.20 m (then given back) |
| broken pictures (a joint with no number) | 0 | 0 |

### Other faults of the ball

| case | speed jump at letting go m/s mid/p90/most | ball in a leg % of the time | in the trunk % | in the free arm % |
|---|---|---|---|---|
| standing | 0.7 / 0.7 / 0.8 | 0.0 | 0.0 | 0.7 |
| jog on | 0.7 / 3.6 / 5.0 | 0.0 | 0.0 | 0.0 |
| starts, 8 ways | 0.8 / 3.3 / 7.2 | 0.0 | 0.0 | 0.1 |
| W then D | 0.8 / 1.7 / 8.9 | 0.5 | 0.0 | 0.1 |
| W then A | 0.9 / 1.8 / 4.2 | 0.1 | 0.0 | 0.8 |
| W then S | 1.0 / 2.7 / 5.2 | 0.2 | 0.0 | 0.6 |
| side to side 0.45, from standing | 1.2 / 4.0 / 11.5 | 1.0 | 0.0 | 0.3 |
| side to side 0.45, from a jog | 1.3 / 6.1 / 14.0 | 0.7 | 0.0 | 1.0 |
| side to side 0.8, from standing | 1.3 / 5.6 / 15.5 | 0.8 | 0.1 | 0.2 |
| side to side 0.8, from a jog | 1.2 / 3.5 / 15.6 | 0.9 | 0.0 | 0.3 |
| let go | 0.7 / 2.0 / 6.1 | 0.0 | 0.0 | 0.0 |
| ALL | 0.8 / 3.5 / 15.6 | 0.3 | 0.0 | 0.3 |

- "Speed jump" is how much the ball's speed changes from the last picture in the hand to the first in the air. On a real ball it would be near 0.
- The ball does not collide with him. It passes through a leg where the table says so.

## 2. How much is still Trial A

Trial A's man alone and the man with the ball, same stick, same moment. Distance in cm, mid / p90.

| case | legs and hips | trunk | head | ball arm | free arm | trunk turned deg mid/p90/most |
|---|---|---|---|---|---|---|
| standing | 0.0 / 0.0 | 0.5 / 6.1 | 0.7 / 8.5 | 23.2 / 30.2 | 0.2 / 2.7 | 1 / 11 / 18 |
| jog on | 0.0 / 0.0 | 0.3 / 6.7 | 0.4 / 9.4 | 24.1 / 33.9 | 0.1 / 3.2 | 1 / 12 / 35 |
| starts, 8 ways | 0.0 / 0.0 | 0.2 / 7.0 | 0.3 / 9.7 | 24.5 / 36.6 | 0.1 / 3.6 | 0 / 12 / 35 |
| W then D | 0.0 / 0.0 | 0.3 / 7.7 | 0.4 / 10.8 | 25.0 / 37.0 | 0.1 / 3.9 | 0 / 14 / 35 |
| W then A | 0.0 / 0.0 | 0.6 / 8.9 | 0.9 / 12.4 | 24.4 / 40.3 | 0.3 / 4.4 | 1 / 16 / 35 |
| W then S | 0.0 / 0.0 | 0.3 / 8.5 | 0.5 / 11.9 | 25.3 / 39.7 | 0.2 / 4.7 | 1 / 15 / 35 |
| side to side 0.45, from standing | 0.0 / 0.0 | 0.0 / 5.3 | 0.0 / 7.4 | 23.9 / 38.1 | 0.0 / 3.1 | 0 / 9 / 35 |
| side to side 0.45, from a jog | 0.0 / 0.0 | 0.0 / 6.3 | 0.0 / 8.8 | 23.7 / 36.6 | 0.0 / 3.4 | 0 / 11 / 35 |
| side to side 0.8, from standing | 0.0 / 0.0 | 0.0 / 7.2 | 0.0 / 9.9 | 24.9 / 40.7 | 0.0 / 4.3 | 0 / 12 / 35 |
| side to side 0.8, from a jog | 0.0 / 0.0 | 0.1 / 8.6 | 0.1 / 11.9 | 25.8 / 42.8 | 0.0 / 5.0 | 0 / 15 / 36 |
| let go | 0.0 / 0.0 | 0.4 / 6.5 | 0.5 / 9.0 | 23.2 / 29.8 | 0.2 / 3.2 | 1 / 12 / 35 |
| ALL | 0.0 / 0.0 | 0.1 / 6.8 | 0.2 / 9.5 | 24.3 / 36.9 | 0.1 / 3.5 | 0 / 12 / 36 |

- "Ball arm" is elbow and wrist together.
- The trunk is turned more than 2° about a third of the time (tables in 4).
- Fastest change of the arm against Trial A's from one picture to the next (120 a second): 7.2 m/s at p99, 23.9 m/s at most.
- Hips, knees and feet under the ball against Trial A alone: most 0 m in 79344 comparisons (`same.js`, with hand changes too). The ball never tells the man anything, so this is so by the way it is built.

Starts from standing, with or without the ball:

| way | 1.5 m/s after, s | 4 m/s after, s |
|---|---|---|
| W | 0.23 | 0.71 |
| WD | 0.23 | 0.69 |
| D | 0.18 | 0.55 |
| SD | 0.19 | 0.73 |
| S | 0.23 | 0.74 |
| SA | 0.28 | 0.63 |
| A | 0.23 | 0.55 |
| WA | 0.23 | 0.72 |

## 3. Bounce and step

Bounces while he goes over 1.5 m/s, against the nearest landing of the foot opposite the ball. "By chance" is the share of all moments that lie within 0.1 s of such a landing.

| case | bounces | bounce after landing, mid | p10 to p90 | within 0.1 s % | by chance % | between bounces s, mid | p10 to p90 |
|---|---|---|---|---|---|---|---|
| standing | 0 | - | - to - | - | - | 0.67 | 0.64 to 0.67 |
| jog on | 218 | 0.07 | -0.00 to 0.10 | 86 | 26 | 0.68 | 0.65 to 0.75 |
| starts, 8 ways | 798 | 0.05 | -0.01 to 0.10 | 88 | 26 | 0.68 | 0.55 to 0.76 |
| W then D | 100 | 0.05 | 0.00 to 0.08 | 95 | 28 | 0.66 | 0.58 to 0.71 |
| W then A | 92 | 0.06 | 0.00 to 0.10 | 84 | 27 | 0.68 | 0.63 to 0.78 |
| W then S | 82 | 0.03 | 0.00 to 0.07 | 96 | 26 | 0.66 | 0.56 to 0.75 |
| side to side 0.45, from standing | 156 | 0.05 | -0.34 to 0.13 | 68 | 27 | 0.63 | 0.46 to 0.80 |
| side to side 0.45, from a jog | 119 | 0.05 | -0.02 to 0.09 | 87 | 34 | 0.61 | 0.45 to 0.73 |
| side to side 0.8, from standing | 160 | 0.03 | -0.23 to 0.11 | 74 | 29 | 0.66 | 0.52 to 0.82 |
| side to side 0.8, from a jog | 171 | 0.03 | -0.05 to 0.09 | 84 | 30 | 0.65 | 0.51 to 0.83 |
| let go | 24 | 0.04 | -0.03 to 0.08 | 96 | 34 | 0.66 | 0.51 to 0.69 |
| ALL | 1920 | 0.05 | -0.02 to 0.10 | 85 | 28 | 0.67 | 0.54 to 0.76 |

Beside the recordings with a ball (BallPlay-M, one man). Four files are copies of others and were left out: `pick2rrun_3`, `run2_5`, `run_4`, `042_018`. That leaves 9 moving bounces and 10 slow ones.

| going over 1.5 m/s | recorded, 9 bounces: middle (least to most) | ours, 148 |
|---|---|---|
| let go at, m up | 0.65 (0.45 to 0.78) | 0.77 (0.50 to 0.86) |
| speed then, m/s | -5.14 (-5.83 to -4.94) | -4.27 (-4.69 to -3.68) |
| from there to the floor, s | 0.12 (0.07 to 0.13) | 0.14 (0.08 to 0.16) |
| in the air, s | 0.35 (0.14 to 0.55) | 0.33 (0.20 to 0.46) |
| met at, m up | 0.87 (0.37 to 1.16) | 0.78 (0.42 to 1.06) |
| speed then, m/s | 2.49 (0.43 to 4.44) | 2.62 (1.03 to 3.50) |
| highest in the hand, m | 1.26 (0.72 to 1.35) | 1.09 (0.66 to 1.15) |
| from bounce to bounce, s | 0.92 (0.85 to 1.10) | 0.68 (0.41 to 0.94) |
| bounce after the other foot lands, s (minus: before) | 0.10 (-0.16 to 0.82) | 0.05 (-0.58 to 0.15) |

| standing or slower | recorded, 10 bounces: middle (least to most) | ours, 85 |
|---|---|---|
| let go at, m up | 0.56 (0.29 to 0.75) | 0.67 (0.58 to 0.68) |
| speed then, m/s | -4.22 (-5.95 to -1.91) | -4.08 (-4.20 to -3.87) |
| from there to the floor, s | 0.12 (0.07 to 0.23) | 0.12 (0.12 to 0.13) |
| in the air, s | 0.29 (0.19 to 0.62) | 0.30 (0.22 to 0.30) |
| met at, m up | 0.74 (0.31 to 0.96) | 0.70 (0.51 to 0.72) |
| speed then, m/s | 2.87 (-0.15 to 3.91) | 2.40 (2.36 to 3.08) |
| highest in the hand, m | 0.96 (0.56 to 1.25) | 0.95 (0.68 to 1.00) |
| from bounce to bounce, s | 0.68 (0.67 to 0.90) | 0.67 (0.41 to 0.81) |
| bounce after the other foot lands, s (minus: before) | 1.55 (-0.06 to 3.65) | - (- to -) |

- The recorded man goes about 3 m/s in the moving ones; ours about 4.5 m/s.
- In the recordings the ball bounces about once for every two steps.
- The large values in the recordings' last row are at the ends of clips or in turns, where the landing is not in the clip or there is none. The row for slow bounces means little for the same reason.
- "Met" in the recordings is a rough reading, from where the ball stops slowing as a free ball does.

## 4. Where it goes wrong

By what plays, by speed, by hand and by direction (6 starting moments, `cause.txt`). "Helped" here is the share of the time in which the ball is bent in the air.

| piece | share of the time % | ball wrist moved cm, mid / p90 | trunk turned over 2 deg, % of time | palm over 5 cm off while in the hand % | ball in a leg % | helped % |
|---|---|---|---|---|---|---|
| 102, his dribbling side as the ball | 26 | 35.4 / 48.7 | 29 | 0.01 | 0.32 | 0.09 |
| 102, the other side | 26 | 29.6 / 54.2 | 28 | 0.03 | 0.63 | 0.17 |
| others, no ball in mind | 48 | 28.3 / 45.4 | 40 | 0.00 | 0.25 | 0.20 |

| speed | share of the time % | ball wrist moved cm, mid / p90 | trunk turned over 2 deg, % of time | palm over 5 cm off while in the hand % | ball in a leg % | helped % |
|---|---|---|---|---|---|---|
| under 0.5 | 15 | 28.2 / 42.5 | 40 | 0.00 | 0.05 | 0.00 |
| 0.5 to 2 | 17 | 31.6 / 52.9 | 28 | 0.04 | 1.20 | 0.43 |
| 2 to 3.5 | 14 | 32.3 / 54.8 | 26 | 0.02 | 0.32 | 0.55 |
| over 3.5 | 53 | 29.5 / 47.0 | 36 | 0.00 | 0.19 | 0.02 |

| hand | share of the time % | ball wrist moved cm, mid / p90 | trunk turned over 2 deg, % of time | palm over 5 cm off while in the hand % | ball in a leg % | helped % |
|---|---|---|---|---|---|---|
| right | 50 | 32.4 / 47.6 | 33 | 0.00 | 0.39 | 0.13 |
| left | 50 | 28.5 / 48.9 | 35 | 0.02 | 0.34 | 0.20 |

| goes | share of the time % | ball wrist moved cm, mid / p90 | trunk turned over 2 deg, % of time | palm over 5 cm off while in the hand % | ball in a leg % | helped % |
|---|---|---|---|---|---|---|
| hardly | 21 | 30.3 / 43.7 | 35 | 0.00 | 0.45 | 0.04 |
| ahead or back | 62 | 29.4 / 47.7 | 38 | 0.01 | 0.32 | 0.20 |
| to the ball hand's side | 9 | 39.3 / 56.2 | 21 | 0.04 | 0.46 | 0.18 |
| to the other side | 9 | 29.4 / 48.1 | 16 | 0.00 | 0.38 | 0.15 |

- The first table takes every CMU 102 piece as a right-hand dribble (left when mirrored). Results 07 says that is not so in several of them, so the split between its first two rows is rough.
- By case, see tables 1: help is needed in side to side, in W then A, and in some starts. None in standing, jog on, W then D, W then S, let go.

## 5. A hand change through a cut

W, then the cut at 3.3 s; the button before (minus) or after the stick. Both hands together, 24 changes a row. "wd" is W then D, "wa" W then A, "ws" W then S. The last column: of the runs, the share in which the ball had reached the other hand by the time he went 1.5 m/s the new way.

| cut | button against the stick, s | changes | let go after the button, s mid/most | in the other hand after, s mid/most | palm off when met cm mid/most | helped | ball in a leg, % of flights | 1.5 m/s after the cut, s: ball already across % |
|---|---|---|---|---|---|---|---|---|
| wd | -0.45 | 24 | 0.18 / 0.58 | 0.61 / 0.89 | 0.1 / 5.0 | 4 % | 0 | 75 |
| wd | -0.3 | 24 | 0.38 / 0.54 | 0.70 / 1.03 | 0.3 / 3.1 | 8 % | 0 | 38 |
| wd | -0.15 | 24 | 0.28 / 0.65 | 0.59 / 2.13 | 0.1 / 19.1 | 25 % | 8 | 8 |
| wd | 0 | 24 | 0.39 / 0.50 | 0.67 / 1.16 | 0.1 / 10.7 | 8 % | 8 | 4 |
| wd | 0.15 | 24 | 0.24 / 0.37 | 0.52 / 1.01 | 0.2 / 11.3 | 4 % | 17 | 0 |
| wd | 0.3 | 24 | 0.22 / 0.54 | 0.72 / 1.20 | 0.2 / 8.3 | 4 % | 13 | 0 |
| wa | -0.45 | 24 | 0.18 / 0.78 | 0.58 / 1.16 | 0.3 / 2.2 | 0 % | 0 | 67 |
| wa | -0.3 | 24 | 0.38 / 1.32 | 0.70 / 1.80 | 0.5 / 2.2 | 4 % | 0 | 29 |
| wa | -0.15 | 24 | 0.28 / 0.57 | 0.74 / 0.95 | 0.2 / 2.2 | 17 % | 4 | 0 |
| wa | 0 | 24 | 0.35 / 1.02 | 0.74 / 1.50 | 0.3 / 2.6 | 0 % | 0 | 0 |
| wa | 0.15 | 24 | 0.27 / 0.87 | 0.62 / 1.35 | 0.2 / 1.4 | 0 % | 0 | 0 |
| wa | 0.3 | 24 | 0.40 / 0.72 | 0.64 / 1.20 | 0.2 / 1.2 | 0 % | 0 | 0 |
| ws | -0.45 | 24 | 0.18 / 0.58 | 0.64 / 0.95 | 0.3 / 0.5 | 4 % | 0 | 100 |
| ws | -0.3 | 24 | 0.42 / 0.82 | 0.75 / 1.12 | 0.4 / 2.2 | 4 % | 0 | 100 |
| ws | -0.15 | 24 | 0.27 / 0.67 | 0.63 / 1.00 | 0.4 / 1.5 | 25 % | 0 | 96 |
| ws | 0 | 24 | 0.36 / 0.58 | 0.81 / 1.06 | 0.4 / 1.1 | 4 % | 4 | 92 |
| ws | 0.15 | 24 | 0.21 / 0.45 | 0.66 / 0.88 | 0.3 / 1.6 | 4 % | 4 | 92 |
| ws | 0.3 | 24 | 0.36 / 0.48 | 0.68 / 0.84 | 0.3 / 1.6 | 4 % | 4 | 63 |
| stand | no cut | 24 | 0.11 / 0.50 | 0.48 / 0.88 | 0.4 / 0.5 | 0 % | 0 | - |
| jog | no cut | 24 | 0.39 / 0.72 | 0.84 / 1.27 | 0.3 / 0.4 | 0 % | 0 | - |

## Cost, and the page itself

- The ball's step costs 0.06 ms on average over 1200 s, 0.6 ms at p99, 4.7 and 6.6 ms at most in two runs. In node on this machine, one man.
- The page was opened in Chromium with real key presses, its clock stepped by script, and looked at in still pictures (`page.jpg`). No page errors.
- A made-up pad (`pad.js`, `pad.txt`): the stick moves him; button 0 changes hands once while it is held; Space changes them back.
- Strips of the stick man: `strip-change.png` (a change in a jog; W then A with a change), `strip-back-and-side.png`.
- Seen in the strips, not measured: the free arm sometimes makes dribbling movements with no ball.

## How sure

- Tables 1, 2, 4 and 5: sure as counts of what the script does; they come out the same each time. The cases are few and one player's; other sticks give other shares, as the random stick shows.
- Table 3, our side: sure. The recordings' side: weak, 19 bounces of one man.
- "Real ball" means gravity and bounce only.

## Not checked

- Nobody has steered it by hand. I have not seen it move at full speed, nor its real frame rate, nor on a phone, nor with a real pad.
- No defender, shot, pass or catch was tried. No second man on the floor.
- The fingers are not posed for the ball. Whether the hand's turn looks right was judged only from stills.
- Whether the search would do better if it knew of the ball was not tried.
- The CMU 06 dribbles were not added to the pool.
