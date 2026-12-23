# 19 data: Ball trial D, the ball is part of what is searched for

For CJ, in five lines:
1. The ball can be worked out from the arm: 28 of 30 bounces found with the ball hidden, none made up, always the right hand.
2. The man dribbles in every case tried. The palm is 3 cm (middle) off the ball when it comes back, 7 cm in the worst tenth.
3. In a third of the bounces the ball was helped along to reach his hand. In a steady run never, side to side at 0.45 s in 71%.
4. In a straight run his dribble falls on the same moment of each stride nearly every time.
5. He starts moving about as soon as Trial A, but reaches 4 m/s 0.1 to 0.4 s later in most cases.

This file holds methods and numbers only. What they mean is in `19-conclusion.md`.

Studied: main at f74c3ae71b574e9fa26dbbb16a0d63a229ae619b; `motion-oneshot` at 2e70826. Scripts, numbers and strips: `work/19-researcher/`. The recordings themselves are not in the repo; they came from the sources named in results 07 (CMU as BVH from the GitHub copy Shriinivas/cmubvh). Trial A's pool, rebuilt from my downloads with 11's script, came out identical.

By accident: `ls results` showed me the names of result files from 14 on. I opened none.

## 1. Can the ball be worked out from the arm?

**Test** (`calib.py`, `leave-one-out.py`; output `numbers-hidden-ball.txt`): the 14 different BallPlay-M clips with a dribble, 30 bounces, one player. Ball hidden, worked out from the two palms, compared.

| | clips used to set the numbers too | set on the other 13 clips |
|---|---|---|
| found / missed / made up / wrong hand | 28 / 2 / 0 / 0 | 28 / 2 / 0 / 0 |
| leaves the hand, off by s: middle, 90%, most | 0.017, 0.028, 0.033 | 0.017, 0.033, 0.033 |
| strikes the floor | 0.013, 0.029, 0.034 | 0.013, 0.032, 0.040 |
| met by the hand | 0.033, 0.079, 0.117 | 0.042, 0.087, 0.125 |

In the right column only the four measured numbers (delay, drop, speed, meeting height) are left out. The weights that say what counts as a push (`infer.py`, P) were set by hand on all clips, so the test is kinder than a new player would be. **Not tested: CMU's men, since no ball was recorded there.**

**How** (`infer.py`): each stroke of a palm downward may be a push. The ball leaves 0.08 s after the palm goes down fastest, 0.22 m under it, at 1.57 times the palm's speed (measured; the fit leaves 0.54 m/s over). Then real flight with the game's numbers (radius 0.12, bounce 0.80, `src/tuning.js`). The best chain of pushes in a fitting rhythm is kept. An arm that swings back behind the hips counts against a push.

**A limit.** It finds pushes in runs without a ball too (127_07, 16_45, 09_01). So it says when and which hand once we know there is a ball. It cannot say whether there is one. In 102_10 (named a run without the ball) both arms swing 0.15 to 0.36 m behind the hips; a dribbling hand stays in front.

**Found on the way.** On the skeleton of `load.js` (07), BallPlay-M's ball sits 0.08 to 0.10 m too low: the floor there is set by the ankles. Its lowest middle is 0.025 to 0.034 m instead of about 0.12. With the recording's own floor it is 0.098 to 0.106. I used the latter (`arms.py`).

Measured in BallPlay-M (10 / 50 / 90%): palm down fastest to ball leaving 0.06 / 0.08 / 0.10 s. In the hand 0.46 / 0.57 / 0.78 s between two bounces. Middle: ball down at 4.77 m/s, 0.06 s to the floor, 0.13 s up to the hand.

### Which clips are dribbles, which hand, when

"Recorded": the ball is in the file. "Worked out": by the method above. "Guess": set by eye from the arm curves.
No dribble found in 102_22, 25, 27. Unclear and left without a ball: 102_10, 23, 24, 26, 28.

| clip | ball | leaves hand > floor > met by (s in the clip) |
|---|---|---|
| 011_018_lrun_1 | recorded | right 0.16 > 0.27 > right 0.47; right 1.24 > 1.37 > right 1.62 |
| 012_018_pick2rrun_2 | recorded | right 1.07 > 1.13 > right 1.32; right 1.99 > 2.05 > right 2.18 |
| 013_018_pick2run_3 | recorded | right 0.72 > 0.78 > right 0.95; right 1.61 > 1.68 > right 1.78 |
| 013_018_run2_3 | recorded | right 0.07 > 0.13 > right 0.25; right 0.96 > 1.03 > right 1.17 |
| 013_018_run_3 | recorded | right 0.23 > 0.30 > right 0.50; right 1.07 > 1.18 > end of clip |
| 009_006_dribble2shot | recorded | right 0.41 > 0.50 > right 0.73 |
| 031_015_layup_001_001 | recorded | right 0.64 > 0.72 > right 0.87 |
| 040_018_rturnover_30 | recorded | right 0.59 > 0.63 > right 0.72; right 1.38 > 1.48 > left 1.63 |
| 041_018_pick2back_7 | recorded | right 1.46 > 1.55 > right 1.73; right 2.17 > 2.23 > left 2.40; left 2.92 > 2.98 > right 3.12; right 3.61 > 3.65 > left 3.78 |
| 043_018_llegturn_35 | recorded | right 0.09 > 0.18 > right 0.35; right 0.81 > 0.85 > left 0.93; left 1.43 > 1.52 > right 1.63 |
| 044_006_lleg_2 | recorded | right 0.64 > 0.67 > left 0.75; left 1.32 > 1.37 > right 1.45; right 2.08 > 2.08 > left 2.20; left 2.74 > 2.77 > end of clip |
| 045_017_lleg_008 | recorded | right 0.12 > 0.17 > left 0.25; left 0.72 > 0.75 > right 0.83; right 1.39 > 1.43 > left 1.55 |
| 102_01 | worked out | right 0.88 > 0.91 > right 1.07; right 1.48 > 1.53 > right 1.73; right 2.03 > 2.12 > end of clip |
| 102_02 | worked out | right 0.17 > 0.20 > right 0.40; right 0.84 > 0.88 > right 1.08; right 1.44 > 1.52 > end of clip |
| 102_03 | worked out | right 0.44 > 0.45 > right 0.65; right 1.00 > 1.03 > right 1.23 |
| 102_04 | worked out | left 0.54 > 0.58 > left 0.78 |
| 102_05 | worked out | right 0.32 > 0.39 > right 0.54 |
| 102_06 | worked out | right 0.27 > 0.33 > right 0.53; right 0.94 > 1.02 > end of clip |
| 102_07 | worked out | right 0.12 > 0.18 > right 0.38; right 0.85 > 0.94 > end of clip |
| 102_08 | worked out | right 0.28 > 0.34 > left 0.53; left 0.94 > 1.04 > end of clip |
| 102_11 | worked out | right 0.43 > 0.44 > left 0.55; left 1.07 > 1.10 > left 1.31 |
| 102_12 | worked out | right 0.57 > 0.60 > left 0.74; left 1.24 > 1.28 > end of clip |
| 102_13 | worked out | right 0.49 > 0.50 > right 0.70; right 1.16 > 1.23 > end of clip |
| 102_14 | worked out | right 0.59 > 0.64 > left 0.83; left 1.33 > 1.38 > left 1.53 |
| 102_15 | worked out | left 0.78 > 0.82 > right 1.02; right 1.48 > 1.57 > end of clip |
| 102_16 | guess | right 0.46 > 0.49 > left 0.64; left 1.43 > 1.46 > left 1.66 |
| 102_17 | guess | left 0.58 > 0.60 > right 0.68; right 1.28 > 1.30 > end of clip |
| 102_18 | worked out | right 0.84 > 0.86 > right 0.93; right 1.52 > 1.58 > right 1.77 |
| 102_19 | worked out | left 0.87 > 0.88 > left 0.97; left 1.57 > 1.61 > left 1.82 |
| 102_20 | worked out | right 3.87 > 3.88 > right 4.08; right 4.49 > 4.53 > right 4.65 |
| 102_21 | worked out | left 3.26 > 3.27 > left 3.47; left 3.90 > 3.96 > left 4.16 |
| 102_30 | worked out | right 0.52 > 0.53 > right 0.64; right 1.04 > 1.05 > right 1.18; right 1.57 > 1.64 > end of clip |
| 102_31 | worked out | right 0.12 > 0.15 > right 0.35; right 0.70 > 0.72 > right 0.84; right 1.34 > 1.36 > right 1.48; right 1.86 > 1.93 > end of clip |
| 102_32 | worked out | right 0.88 > 0.91 > right 1.11; right 1.58 > 1.59 > right 1.76; right 2.18 > 2.24 > right 2.42 |
| 102_33 | worked out | right 0.92 > 0.94 > right 1.05; right 1.49 > 1.53 > right 1.73 |
| 06_02 | worked out | right 1.80 > 1.92 > right 2.12; right 2.61 > 2.77 > right 2.98; right 3.49 > 3.64 > right 3.84; right 4.43 > 4.57 > right 4.78; right 5.28 > 5.42 > right 5.62 |
| 06_03 | worked out | right 1.37 > 1.51 > right 1.71; right 2.41 > 2.55 > right 2.75; right 3.16 > 3.27 > right 3.47; right 4.08 > 4.21 > end of clip |
| 06_04 | worked out | left 0.82 > 0.95 > left 1.15; left 1.73 > 1.89 > left 2.08; left 2.59 > 2.71 > left 2.92 |
| 06_05 | worked out | right 0.18 > 0.32 > right 0.52; right 1.10 > 1.26 > right 1.46; right 1.95 > 2.09 > right 2.28 |
| 06_06 | worked out | right 0.84 > 0.97 > right 1.18; right 1.59 > 1.71 > right 1.91; right 2.45 > 2.55 > right 2.75; right 3.08 > 3.16 > end of clip |
| 06_07 | worked out | right 1.36 > 1.44 > right 1.64; right 2.06 > 2.11 > right 2.31; right 2.89 > 2.97 > right 3.17; right 3.73 > 3.85 > right 4.05; right 4.60 > 4.71 > end of clip |
| 06_08 | worked out | right 0.85 > 0.95 > right 1.15; right 1.54 > 1.61 > right 1.81; right 2.20 > 2.29 > right 2.48 |
| 06_09 | worked out | right 0.66 > 0.73 > right 0.93; right 1.29 > 1.37 > right 1.57; right 1.93 > 2.01 > right 2.21 |
| 06_10 | worked out | right 0.81 > 0.91 > right 1.11; right 1.58 > 1.66 > right 1.87; right 2.38 > 2.48 > right 2.67; right 3.20 > 3.32 > right 3.52; right 3.98 > 4.09 > right 4.29; right 4.81 > 4.91 > right 5.11; right 5.65 > 5.76 > right 5.96; right 6.36 > 6.48 > right 6.68; right 7.27 > 7.39 > right 7.58; right 8.01 > 8.12 > right 8.32; right 8.67 > 8.79 > right 8.99 |
| 06_11 | worked out | right 1.29 > 1.44 > right 1.63; right 2.01 > 2.13 > right 2.33; right 2.66 > 2.77 > right 2.98; right 3.38 > 3.50 > right 3.70; right 4.16 > 4.28 > right 4.48; right 5.11 > 5.22 > right 5.42; right 5.84 > 5.95 > right 6.14; right 6.63 > 6.74 > right 6.94; right 7.40 > 7.53 > right 7.72; right 8.23 > 8.35 > right 8.55 |
| 06_12 | worked out | right 0.52 > 0.65 > right 0.85; right 1.24 > 1.40 > left 1.60; left 2.02 > 2.16 > right 2.36; right 2.77 > 2.87 > right 3.07; right 3.61 > 3.73 > right 3.92; right 4.65 > 4.77 > right 4.97; right 5.45 > 5.58 > right 5.78; right 6.17 > 6.29 > right 6.49; right 7.03 > 7.15 > right 7.35; right 7.67 > 7.79 > right 7.99; right 8.41 > 8.54 > right 8.74; right 9.16 > 9.28 > right 9.48 |
| 06_13 | worked out | right 0.67 > 0.79 > left 0.99; left 1.52 > 1.69 > right 1.88; right 2.38 > 2.48 > right 2.68; right 2.94 > 3.00 > right 3.20; right 3.50 > 3.58 > left 3.78; left 4.28 > 4.39 > right 4.59; right 5.16 > 5.25 > right 5.45; right 5.79 > 5.87 > right 6.07; right 6.50 > 6.58 > right 6.78; right 7.05 > 7.12 > left 7.33; left 7.65 > 7.71 > right 7.91; right 8.30 > 8.39 > right 8.59; right 8.97 > 9.02 > left 9.16; left 9.67 > 9.79 > right 9.98; right 10.39 > 10.43 > right 10.63; right 10.99 > 11.01 > right 11.22; right 11.58 > 11.69 > right 11.89; right 12.14 > 12.19 > right 12.38; right 12.78 > 12.82 > left 12.94; left 13.36 > 13.38 > right 13.58; right 13.93 > 13.94 > right 14.13; right 14.36 > 14.40 > left 14.60; left 15.03 > 15.14 > right 15.34; right 15.75 > 15.79 > right 15.98; right 16.57 > 16.62 > right 16.82; right 17.23 > 17.33 > right 17.53; right 17.89 > 17.92 > right 18.12; right 18.48 > 18.53 > left 18.73; left 19.12 > 19.28 > right 19.48; right 19.96 > 20.04 > left 20.24; left 20.65 > 20.77 > left 20.98; left 21.15 > 21.20 > right 21.38; right 21.80 > 21.83 > right 22.03; right 22.23 > 22.29 > left 22.49; left 23.06 > 23.11 > left 23.31; left 23.70 > 23.71 > right 23.91; right 24.55 > 24.63 > right 24.83; right 25.42 > 25.52 > right 25.72; right 26.07 > 26.19 > right 26.39; right 26.85 > 26.98 > right 27.18; right 27.47 > 27.54 > right 27.73; right 28.05 > 28.12 > right 28.32; right 28.73 > 28.82 > right 29.00; right 29.20 > 29.22 > right 29.42; right 29.95 > 29.98 > right 30.14; right 30.55 > 30.61 > left 30.81; left 31.27 > 31.38 > right 31.57; right 32.08 > 32.20 > left 32.40; left 32.93 > 33.08 > right 33.27; right 33.73 > 33.82 > left 34.02; left 34.38 > 34.44 > right 34.64; right 35.07 > 35.18 > right 35.38; right 35.82 > 35.88 > left 36.08; left 36.39 > 36.51 > right 36.71; right 37.18 > 37.27 > right 37.48; right 37.85 > 37.88 > left 38.08; left 38.44 > 38.53 > right 38.73; right 39.15 > 39.20 > right 39.40; right 39.62 > 39.65 > right 39.85 |

## 2. What was built

`pool.js` (`build-data.js`): Trial A's 89 pieces, plus CMU 06_02 to 06_13 and 12 BallPlay-M pieces: 113 pieces, 301 s, each also mirrored. 47 pieces (161 s) carry a ball: 12 recorded, 33 worked out, 2 guessed.

`man.js` = Trial A's man with the changes listed in `patch-man.py` and the ball in `ball.js`. With the ball switched off it moved exactly like Trial A's over 12 s of scripted stick (difference 0, checked on an earlier version of the ball code; not repeated on the last).

- **Added to the search:** where the ball is and how it moves; when it next leaves or meets a hand; which hand has it; which hand it goes to next; whether his hand will be near where it comes down. A piece without a ball costs more. Nothing is shut out.
- **Also added:** hands count 16 times as much in the match as in Trial A (8 against 0.5); standing with bent knees and without turning is favoured.
- **The hand:** if the piece fits the ball, the recorded arm is used. If not, a simple formula moves the arm. Either way the arm is then drawn so that the palm is at the ball.
- **The ball:** in the hand it lies as measured in BallPlay-M. In the air it flies by gravity and bounces at 0.80. Air drag (0.0147 in the game) is left out.
- **Not real:** from the floor up, the ball is steered towards the hand when he has gone another way: at most 6 m/s at the bounce, then at most 60 m/s² on the way up. Every number below counts this as straying from a real ball.
- If it is still over 10 cm off at the end it jumps to the hand, fading over about 0.1 s. This is "lost".

Settings were chosen on the same stick script that is measured below. Of all the weights, only a few combinations were tried.

## 3. The numbers

`node measure.js` (`numbers.txt`): stick takes 0.1 s to go over, each case from 8 moments 0.07 s apart, 704 bounces. "D" is the key to his right, "A" to his left, "S" back. The ball starts in the right hand.

| case | bounces | palm off the ball as it comes, cm, middle / 90% / most | lost | ball steered | off a real flight, cm, middle / 90% / most | ball in hand |
|---|---|---|---|---|---|---|
| standing | 66 | 2.6 / 2.9 / 3 | 0 | 0% | 0 / 0 / 0 | 60% |
| jog | 48 | 2.5 / 7.1 / 7 | 0 | 17% | 0 / 11 / 11 | 73% |
| run | 56 | 4.8 / 5.0 / 8 | 0 | 0% | 0 / 0 / 0 | 62% |
| run, then D | 30 | 4.4 / 6.5 / 9 | 0 | 17% | 0 / 6 / 85 | 66% |
| run, then A | 28 | 4.8 / 5.0 / 30 | 2 | 32% | 0 / 10 / 117 | 63% |
| run, then S | 30 | 2.9 / 7.8 / 10 | 0 | 50% | 3 / 12 / 27 | 64% |
| side to side 0.45 s | 49 | 2.4 / 9.2 / 25 | 1 | 71% | 13 / 42 / 83 | 61% |
| side to side 0.8 s | 50 | 2.7 / 5.5 / 9 | 0 | 54% | 3 / 19 / 52 | 67% |
| let go | 19 | 2.1 / 2.9 / 10 | 0 | 53% | 0 / 14 / 16 | 63% |
| all, starts and hand changes too | 704 | 3.0 / 7.1 / 36 | 4 | 33% | 0 / 18 / 117 | 64% |

- While the hand has the ball, the palm is off its place by 0.0 cm (middle) and 2.0 cm (95%). This is so by the way it is drawn, not a finding about the recordings.
- In BallPlay-M a hand has the ball about 0.57 of 0.76 s, so about 75% (from the middles above).
- **Arm redrawn:** when the piece fits the ball the palm moves 1 cm (middle), 12 cm (90%) from the recording. When it does not, 17 and 40 cm.

**How much is still Trial A** (what Trial A's search would have taken at the same moment, compared 0.2 s on, joints against the hips): the same piece in 23% of choices. The drawing of the arm to the ball is not in this.

| part | cm apart, middle / 90% | under 10 cm |
|---|---|---|
| trunk and head | 10.4 / 26.5 | 48% |
| legs | 12.4 / 28.9 | 34% |
| free arm | 21.3 / 36.0 | 25% |
| ball arm | 25.5 / 42.0 | 24% |

65% of the time he plays a piece that Trial A also has.

**Under way as soon?** Middle time in s to a speed in the new direction, this trial / Trial A:

| | 1.5 m/s | 4 m/s |
|---|---|---|
| start W | 0.26 / 0.23 | 0.99 / 0.71 |
| start W+D | 0.24 / 0.25 | 0.79 / 0.70 |
| start D | 0.22 / 0.19 | 0.84 / 0.55 |
| start S+D | 0.24 / 0.18 | 0.86 / 0.77 |
| start S | 0.22 / 0.23 | 1.01 / 0.74 |
| start S+A | 0.30 / 0.29 | 0.97 / 0.63 |
| start A | 0.27 / 0.23 | 0.93 / 0.55 |
| start W+A | 0.25 / 0.24 | 0.88 / 0.73 |
| run, then D | 0.28 / 0.26 | 1.10 / 0.70 |
| run, then A | 0.19 / 0.36 | 0.58 / 1.02 |
| run, then S | 1.10 / 0.95 | 1.71 / 1.33 |

Steady speed (middle): run 4.90 against 4.51 m/s, jog 2.91 against 2.92.

**The ball against the steps** (`rhythm.js`, `numbers-rhythm.txt`). Stride: from one landing of the foot on the ball's side to the next, 0 to 1. "Together": 1 is always the same moment, 0 is any.

| | bounces | bounces a stride (middle, 10 to 90%) | leaves the hand at, together | strikes the floor at, together |
|---|---|---|---|---|
| CMU 102, worked out | 22 | 1.04 (0.97 to 1.07) | 0.30, 0.75 | 0.34, 0.74 |
| BallPlay-M, recorded | 3 | 0.85 (one value) | 0.41, 0.41 | 0.49, 0.47 |
| ours, run | 130 | 1.00 (0.88 to 1.01) | 0.34, 0.91 | 0.50, 0.91 |
| ours, jog | 112 | 0.96 (0.61 to 1.21) | 0.40, 0.76 | 0.51, 0.67 |
| ours, starts and cuts | 188 | 0.99 (0.69 to 1.50) | 0.29, 0.80 | 0.40, 0.84 |

The push came from the recording itself in 100% (run), 74% (jog) and 92% (starts and cuts) of bounces; else from the formula.
Three bounces of BallPlay-M are too few to compare with. So the measure is mostly 102, whose ball is itself worked out.

**A hand change asked for** (one press), time until the other hand has the ball, middle / most, s: standing 0.72 / 0.93, running 0.61 / 0.82, with a cut to D 0.60 / 0.91, with a cut to A 0.68 / 1.02. It never failed to come (32 tries). He also changed hands unasked 16 times in 704 bounces.

**Fewer recordings** (`fewer.js`, `numbers-fewer.txt`): side to side and the three cuts, with ball pieces taken away.

| pool | ball pieces | lost | more than 10 cm off a real flight |
|---|---|---|---|
| all | 47 | 3 of 187 | 28% |
| one half | 23 | 0 of 178 | 29% |
| the other half | 25 | 0 of 183 | 19% |
| without CMU 06 | 36 | 0 of 180 | 28% |
| without BallPlay-M | 35 | 0 of 188 | 31% |
| 102 alone (and 06_13) | 24 | 1 of 180 | 33% |

**Stick thrown about at random** (`fuzz.js`, two times 240 s, `numbers-fuzz.txt`): 682 bounces, 11 lost. No broken numbers, ball never under the floor, never more than 1.1 m from him. Off a real flight 26 to 29 cm at 90%, 303 cm at most. The wrist went faster than 25 m/s in 14 of 57,602 pictures: visible jerks.

**Standing** 20 s without the stick he sways between -10 and 27 degrees and does not wander round. After a run he turned up to 51 degrees within 9 s.

**Cost** in Chromium here (`browser.txt`): a search 3.4 ms (12.3 at 99%), 774 searches in 100 s of play; a step without one 0.02 ms. Pool in memory 20 MB, page 4 MB.

## 4. How sure

- Sure (counted, can be run again): the hidden-ball test, all numbers of the scripted man.
- Less sure: the ball in CMU 102 and 06. The way was proven on another man. 102_16 and 102_17 are guesses.
- **Small changes in the settings move single cases a good deal**, because each choice leads to the next. Read a difference of a few lost balls, or 10% in one row, as nothing.
- Not checked: a real pad in a real browser (keys and Space were pressed by a script, the pad and touch buttons were not); between the legs or behind the back; balls through his own leg; feet slipping; how it feels in the hand.

Strips: `strips/steady.png`, `strips/cuts.png`, `strips/sides-hands.png` (full circle: in the hand, pale: in the air).
