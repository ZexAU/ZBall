# 11 check: Trial A, all recordings in one pool

For CJ, in five lines:
1. The numbers are honest: I ran the researcher's scripts again and got the same files to the last digit, and my own script gives the same picture on starts, turns, stops and the real player.
2. Side to side holds only as a range. Each case was played once; from 12 moments the same throw gives from half to double the distance, so differences between neighbouring lines mean nothing.
3. "Nothing is sped up or slowed" is true of his limbs, not of his body over the floor: in side to side, code moves the body by more than 0.3 m/s in 56% of the pictures.
4. What the tables do not say: with the stick thrown every 0.8 to 1 s, his hips go the new way only after about 0.4 to 0.5 s, and on the page he stands up tall in between. He also pushes harder than the real player.
5. Steered with keys on the page's own file, in pictures; nobody has yet steered it with a pad, me included.

Scripts and output: `work/11-checker/` (`steer.js`, `seen-first.md`, `mine.js`, `mine2.js`, `push.js`, `page-same.js`). Order kept: page first, then my own numbers, then the researcher's scripts. I read `man.js` before writing my measures, because they need its recording and moment; `measure.js` and the rest only after. Code studied: `motion-oneshot` at 2e70826.

## What I saw, steering the page

Real key presses, the page's clock stepped, a picture every 0.1 to 0.2 s. So I judged still pictures in a row, not a moving man.

- **Standing:** one held pose with both hands to one side and a small sway of the knees. In 2.4 s nothing else. Not very alive.
- **Start to the right:** the best thing on the page. A wide low push, a long lean, gone at once.
- **Start backwards:** round within about 0.2 s and away; quick, with no push to be seen first.
- **W then D:** a braced step, he sinks, then a long low push. Reads as a real cut.
- **W then S:** he goes upright with his feet together for about 0.4 s while still drifting on, then folds, turns and goes. The upright part looks like a pause.
- **Let go:** three small steps, then feet together and arms hanging. He does not end in the ready stance he began in.
- **D and A every 0.3 s:** he stays on the spot, feet wide, and shifts weight, chest and head. Reads as a feint.
- **Every 0.6 s:** after the stick goes to A he carries on right, comes up tall, and 0.3 s later still faces right.
- **Every 1 s:** a full run to D. After A he stops standing tall and turns slowly; 0.75 s after the stick his feet are still close together.
- On a 900-wide window the box at the top left cuts off the end of its line ("or the left stick").

## My own numbers

12 starting moments a case, 0.07 s apart. Middle value, with the lowest and highest in brackets.

### Starts, turns, stop

| | theirs | mine |
|---|---|---|
| start, 1.5 m/s | 0.18 to 0.33 s, mean 0.25 | 0.18 (0.12 to 0.30) |
| start, 4 m/s | 0.55 to 0.87 s, mean 0.70 | 0.67 (0.38 to 0.76) |
| first joint 3 cm off, starts | 0.02 to 0.07 s | 0.03 (0.01 to 0.07) |
| hips 3 cm off, starts | not given | 0.07 (0.03 to 0.16) |
| W then S, 1.5 / 4 m/s | 0.93 to 1.02 / 1.29 to 1.52 s | 0.91 (0.77 to 1.01) / 1.38 (1.12 to 1.44) |
| W then S, goes on the old way | 1.16 to 1.63 m | 1.36 (1.08 to 1.63) |
| W then D, 1.5 / 4 m/s | 0.17 to 0.39 / 0.59 to 1.02 s | 0.23 (0.10 to 0.42) / 0.71 (0.45 to 0.84) |
| let go, stands after / way | 0.97 to 1.33 s / 1.96 to 2.37 m | 1.13 (1.00 to 2.65) / 2.18 (1.73 to 2.39) |

"Stands" is under 0.4 m/s for the first time in theirs, under 0.3 m/s for good in mine. Once in 12 he took 2.65 s to settle.

### Side to side: metres in one throw

| every | theirs, standing | mine, standing | theirs, jog | mine, jog |
|---|---|---|---|---|
| 0.3 s | 0.19 | 0.18 (0.09 to 0.59) | 0.27 | 0.21 (0.10 to 0.48) |
| 0.45 s | 0.92 | 0.79 (0.21 to 1.22) | 0.53 | 0.62 (0.20 to 1.20) |
| 0.6 s | 1.09 | 1.02 (0.46 to 1.68) | 0.58 | 0.73 (0.43 to 1.39) |
| 0.8 s | 1.00 | 1.15 (0.64 to 2.21) | 1.66 | 1.03 (0.57 to 2.11) |
| 1 s | 1.37 | 1.15 (0.82 to 2.23) | 1.36 | 1.10 (0.63 to 2.25) |

All theirs lie inside my spread. The 1.66 m is a lucky run, and "about 1.4 m" for 1 s is nearer 1.1.

### After each throw, before the next (not in the data file)

| every | hips go the stick's way after | reach 1.5 m/s after | throws that reach it |
|---|---|---|---|
| 0.3 s | 0.17 s | 0.21 to 0.26 s | 32 to 38% |
| 0.45 s | 0.07 to 0.15 s | 0.18 to 0.25 s | 53% |
| 0.6 s | 0.20 to 0.27 s | 0.29 to 0.35 s | 53 to 61% |
| 0.8 s | 0.42 to 0.44 s | 0.57 to 0.60 s | 94 to 96% |
| 1 s | 0.51 to 0.52 s | 0.68 to 0.71 s | 99 to 100% |

Middle values, of the throws that got there; two numbers are standing and jog. At 0.45 s, 20 or 21 of 72 throws never move him the stick's way at all; at 0.3 s, 8 to 14.

At 0.8 and 1 s he has more speed to take off first, so a longer wait is natural. The "first 0.02 to 0.06 s" is true, but it is any joint 3 cm off, not the body going the new way.

### Then held

With their number of throws, from 12 moments: 1.5 m/s after 0.37 to 0.73 s and 4 m/s after 0.92 to 1.23 s (middle values). Theirs: 0.37 to 0.75 and 0.76 to 1.30. After only five throws at 0.3 s it is faster (0.27 and 0.73 to 0.77), so it depends on how long he was teased.

### How the picture is made

All 27 joints against the recording taken straight from the pool, best turn and shift taken out. First 1.4 to 1.5 s after the stick; side to side in full.

| | joints on average within 3 cm | every joint within 5 cm | body moved by formula over 0.3 m/s | body turned by code over 0.8 rad/s |
|---|---|---|---|---|
| jogging on | 91% | 86% | 3% | 0% |
| starts | 59% | 47% | 24% | 15% |
| turns from a jog | 48% | 36% | 29% | 37% |
| side to side | 20% | 12% | 56% | 44% |

### Beside the real player

| | real | ours, side to side |
|---|---|---|
| hips lowest | 0.73 to 0.79 m in the feints, 0.63 in the slide | 0.63 to 0.71 m |
| ankles apart, most | 1.08 to 1.27 m (mine the same as theirs) | 0.91 to 1.10 m (theirs) |
| toes apart, most | 1.23 to 1.42 m | 1.00 to 1.19 m, middle of 12; once 1.33 |
| push over 0.1 s, middle / 90% / 99% | feints 6.3 / 11.0 / 14.4 m/s² | 7.4 to 8.1 / 12.3 to 13.0 / 17.0 to 17.8 m/s² |
| from his own 0.3 m/s to 4 m/s, starts | 0.80 s (102_30), 1.43 s (102_32) | 0.63 s (0.33 to 0.70) |

He pushes about a fifth harder than the real feints and starts faster than either real start. The brief allows him "what a real one does", so this is slightly past it. The way he stands is as low as the real one's, and his feet are 15 to 20 cm closer together.

## Mistakes and weak spots in the scripts

1. **One run a case.** `measure.js` plays each side-to-side case once. The file warns that neighbours differ by chance, but its five lines still quote single runs.
2. **The body's own movement is in no row.** `made()` compares the drawn man with the recording's picture put at the same place, so any movement of that place is not seen. `man.js` moves the body by the fading of the old speed (`m.bx`) and a pull towards the standing foot (`m.dx`, up to 0.6 m/s). "Recording alone 42.9%" is therefore too high by some amount I did not work out.
3. **The 210 s mix flatters the share.** Every case includes about 2 s after the stick, much of it plain jogging, which is nearly all recording. The share during a change is the one that matters: 11 to 24% in side to side by their count, 20% by my looser one.
4. **Sliding leaves out fast drags.** A foot counts as planted only while it moves under 1.1 m/s, so one dragged faster is not in the slide table. The ten random minutes do count it: 13.6% of the pictures, against 2 to 33% in real clips.
5. **The comparison line for real starts has no script.** "1.5 m/s after 0.32 to 0.46 s, 4 m/s after 0.94 to 1.63 s" is not printed by any script I read. On the two clips I timed I get 0.32 and 0.43 s, and 0.80 and 1.43 s.
6. **Keys are not the scripted stick.** On the page a key goes over at once, not in 0.1 s. I did not measure the difference.
7. **The clock in the browser is coarse.** "99% within 0.1 ms" is the clock's smallest step, so read it as "0.1 ms or less".

The man in `trial-a.html` is the man that was measured: same stick for 14 s, no difference in any joint. The published page exists under the title "Trial A" and is private; I steered the file, and did not compare the published copy with it.

## Table by table

| | |
|---|---|
| Pool (89 pieces, 176.7 s, by person) | holds up |
| 1. How the picture is made | holds up with a warning: body movement by formula is not counted, and the mix is kind to it |
| 2. The real player's clips | holds up: hips and ankles the same to a centimetre; steps close with another rule |
| 3. Side to side | holds up with a warning: single runs, read as ranges only |
| 3. Held from each moment | holds up with a warning: single runs; the range is right |
| 3. Starts | holds up |
| 3. Line on real starts | does not hold up as written: no script, and my clips give 0.80 s where it says 0.94 at the least |
| 3. Let go; W then S, D, A, SD | holds up |
| 3. Let go, then off again | holds up as the script's output; I did not rebuild it |
| 4. First movement, sliding, jumps, crossing | first movement holds up with a warning (any joint, not the body); sliding with a warning (fast drags left out); jumps and crossing repeat, not rebuilt |
| 5. Where the recordings run out | holds up: over 8 moments I get 29% poor fits in side to side (theirs 21 to 27%), 24 to 25% in starts backwards, 18% in W then S, none in W then D |
| 5. "Turn-round while running: one recording" | holds up for an upright run: only 143_42 goes over 2 m/s and comes back so within 1.5 s; 102_28 does it too, as a low slide |
| 6. Cost | holds up: 0.67 ms a search, 99% within 3.6 ms, 11.7 MB pool, 22.4 MB in all |

## Not checked

A pad, a phone, a moving picture at full speed, drawing time, the recordings that were left out by hand, and whether other weights would do better.

## Against the conclusion

Written after the part above was pushed. New here: `work/11-checker/tall.js`, how high his hips come in each throw.

| What it says | Does the data support it? |
|---|---|
| This way can drive a man with our recordings | Yes, for starts, jogs, stops and cuts out of a jog |
| Starts and cuts look like the real player | Yes in the pictures, his and mine. He is faster than the real one off the mark, as the conclusion says itself |
| "He answers at once" | Half. A joint moves within 0.07 s and from standing the body too. With the stick thrown every 0.8 to 1 s his hips go the new way only after about 0.4 to 0.5 s. The conclusion does not say this, and it is close to CJ's own complaint |
| Every 0.3 s he stays low and wide and shifts from foot to foot | Yes |
| Under way 0.4 to 0.8 s, at a jog 0.9 to 1.3 s, once the stick stays | Yes, as a range |
| "The later in his move it comes, the longer it takes" | Yes for 1.5 m/s in the one series that tested it; for a jog the numbers go up and down. One run a line |
| Planted feet hold | Yes for feet the script counts as planted; fast drags are not in that count |
| Side to side is mostly not recorded movement | Yes, and more so than it says: code also moves the body over the floor there |
| At 0.6 to 0.8 s he stands up in the middle, the real one stays low | Yes in the pictures; by hip height the gap is small. Ours come up to 0.87 to 0.88 m in a middle throw; the real one, after his low point, is at 0.74 to 0.91 m in the same half second. It is clearer at 1 s (0.93 m). What the eye sees is as much the closed feet and straight back as the hips |
| Feet 10 to 30 cm closer together | About right; 15 to 20 cm by my middle values |
| W then S: brakes upright, overruns 1.2 to 1.6 m, spins | Yes |
| Starting backwards comes out of a pose that does not fit | Yes, about a quarter of those changes fit poorly |
| The cause is too few recordings of those moves | Likely, not shown. The pool has one upright running turn-round, and the poorest fits are in those moves. But no trial with more or fewer recordings was made, and the file itself says other weights moved the way back from 0.94 to 1.11 s |
| Pushes "up to about 10, above the 6 to 7 of the real feints" | The direction is right, the size is not: 10 is the hardest tenth of ours, 6 to 7 is a usual value of his. Measured alike, ours is about a fifth harder (12.3 to 13.0 against 11.0) |
| The computer's cost is no problem | Yes for the search, on this container's processor. Drawing, a phone and ten men were not tried |
| Ten men with a ball, two computers | Judgement, marked as such; no data here |

**Its advice** (keep it for starts, cuts and jogs, and get turn-rounds and side reversals first) fits the data. The first half stands on firm numbers. The second half rests on the likely but untested cause: a cheap test before looking for recordings would be to take the few good reversals out of the pool and see how much worse he gets.
