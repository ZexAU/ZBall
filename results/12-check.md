# 12 check: Trial B

1. The numbers repeat exactly from the researcher's scripts, and most of them hold in kind. Several are single runs that change a lot when the push comes a tenth of a second later.
2. "58% recorded" is kind to the trial: with the legs counted as they are drawn, 45% of the pictures lie within 2 cm of the recording. The other 13% have legs worked out by formula.
3. "None off by more than a quarter" could not come out otherwise: the code only lets the speed go from 0.92 to 1.15. More than half the time he runs at the fast end.
4. Stick side to side, then held: 1.1 to 1.3 s in the middle till he is under way, 2 s for one in ten, 2.8 s at worst. That is about what the data says, a little worse at the edge.
5. How far he gets side to side (table 3, upper half) does not hold up as numbers, and "the first thing that moves" says little about what one sees: the hips show it after 0.1 to 0.5 s.

## What I saw when I steered it
Written before I read any of the researcher's scripts but the page itself. Real key events went into the page in a headless browser, its clock stepped by hand, a picture every 0.1 s (`work/12-checker/steer/`). It is a script's hand, not a person's, and says nothing about how the keys feel. D and A are the screen's right and left.

- **Standing:** he stoops a little with his arms hanging, weight on nobody's side. He reads as waiting, not as ready.
- **Start (W or D from standing):** for the first 0.2 to 0.3 s there is only a small dip and lean. Then he drops, throws himself forward and pushes off with a long back leg. That part looks strong and like a player.
- **Let go out of a run:** he comes up to nearly straight legs and trots to a stop. No sitting down into it, no hard brake.
- **D, then A held (turn round at speed):** he runs on, stands up tall in the middle of the turn and comes round in an arc. He does not plant and push.
- **Side to side every 0.3 s from standing:** nothing to see for about 0.4 s, then a real drop and a wide step, low with the arms out. This is the best looking part. After about a second and a half he stands wide with both feet down, and the last throws do nothing at all. When D stays he goes low again, steps, turns and is running after about 1.4 s.
- **Side to side every 0.5 s from standing:** the same drop, then a mix of wide stance, standing up with the feet together, and turning about.
- **Side to side out of a jog (0.3 and 0.5 s):** the stick is mostly not obeyed. He jogs on the way he was going, upright, and leaves the court (the page stops the stick at the edge, not him). He gets low only late, in some throws.
- **Short taps (0.12 s) on the spot:** the first three do almost nothing. After the last he stays frozen in a long open stride, for the full second I watched.
- **Stick in a circle:** he turns and runs a loop of his own that has little to do with where the stick is.

## How I checked
- `sim.js`: 282 sticks of my own (each case at six moments, both sides, 4 to 6 throws) through the man taken out of the published page file. Only the joints he puts out are kept. The recordings are put on the skeleton afresh, whole clips.
- `check.py`: my own measures from those joints alone, written before I read the researcher's scripts. For every fourth picture it looks for the nearest recorded picture in all 43 clips, both ways round. Output: `check.txt`, `first.txt`.
- To drive him I had to see how `man.js` is called, and so read its opening comment, and read `params.js` once when my loader failed. I read the rest, and `measure.js`, only after my numbers were made.
- `inside.js`: written after reading the scripts. It looks at how far the drawn joints are from the recorded picture he says he is in, and repeats the side-to-side tables at other moments. Output: `inside.txt`.
- `measure.js` run again gives `measure.txt` to the letter. I did not run `plan.js` or `build.js` again.
- All in `work/12-checker/`.

## Table by table

### 1. What the picture is made of: holds up with a warning
| | data | mine |
|---|---|---|
| within 2 cm of the recording, their sticks | 58% | 45% all joints as drawn; 58% trunk, head and arms |
| the same, my sticks, nearest picture of any clip | | 47% all joints; 66% trunk, head and arms |
| within 1 cm, their sticks | 48% | 27% |
| speed off by over 5% | 75% | 75% their sticks; 62% mine, from the best matched pictures only |
| speed off by over a quarter | 0% | 0% |
| way bent over 20 degrees a second | 56% | 56% their sticks; 77% mine, from the best matched pictures only, and noisy |
| the player's own clips, W then S, W then D | 0% | 0% |

- **The legs are left out of the count.** `left` in `man.js` is taken before `fix()` works the legs out to the nailed foot. The file does say that such a picture still counts as recorded, but not that it is 13 in 100. The brief asked how much is formula.
- **The 0% for a quarter is a setting, not a finding** (`man.js`, `m.step`: the speed is held between 0.92 and 1.15). In 57% of the pictures it is 1.12 or more. So he is mostly a man played 12 to 15% too fast.
- The "3% untouched" depends on the 5% line for speed. Without asking about speed, 9% of the pictures are really within 2 cm and not bent.
- The number of joins and their gaps I did not rebuild. The gap is the researcher's own measure.

### 2. Hips, feet and steps: holds up with a warning
- Hips and width of the feet: my numbers for the recordings are the same within 1 cm for seven of the nine clips. For the starts 102_30 and 102_32 my middles differ (feet 48 and 40 cm against 56 and 53) because `measure.js` leaves out the first 0.2 and 0.5 s of those two. The data says "whole clips", which is wrong there.
- Ours: side to side from standing I get lower hips in the middle, 82 to 85 cm, not 80 to 91. The lows agree: 68 to 71 cm against 64 to 80.
- Steps: 0.28 to 0.36 s and mostly 0.9 to 1.0 m side to side, against the player's 1.2 to 1.3 m in his feints. So his steps are shorter than the player's. The data's rows show the same, less clearly.
- "Step" for every 0.3 s from standing rests on a handful of steps, in the data and in mine (11). It is no middle value of anything.
- The stop: the data's step length (105 cm) came out as 103 in a first version of my count and as 16 when I left out steps quicker than a twelfth of a second and the foot already down. Do not use it.

### 3. Side to side
**How far he gets (upper half): does not hold up as numbers.** Each row is one run. The same script with the first push 0 to 0.5 s later, and with the other side first (12 runs):

| stick | over, m: data | least / middle / most | forward, m: data | least / middle / most |
|---|---|---|---|---|
| stand 0.3 | 2.06 | 0.4 / 2.1 / 4.7 | 0.36 | 0.3 / 0.4 / 0.8 |
| stand 0.45 | 1.68 | 1.5 / 2.3 / 5.0 | 6.91 | 0.2 / 3.8 / 7.8 |
| stand 0.6 | 4.73 | 1.2 / 2.8 / 4.7 | 3.75 | 2.9 / 4.7 / 7.4 |
| stand 0.8 | 2.94 | 2.2 / 4.4 / 5.1 | 8.14 | 4.8 / 7.3 / 8.1 |
| stand 1 | 3.06 | 2.9 / 4.3 / 6.2 | 4.85 | 4.1 / 9.2 / 10.5 |
| jog 0.3 | 1.06 | 1.1 / 2.7 / 5.1 | 2.38 | 2.4 / 4.0 / 5.9 |
| jog 0.45 | 3.79 | 1.8 / 2.4 / 4.3 | 6.01 | 3.5 / 4.5 / 6.0 |
| jog 0.6 | 3.82 | 2.6 / 3.2 / 3.8 | 4.12 | 3.9 / 4.4 / 8.8 |
| jog 0.8 | 5.59 | 3.2 / 4.9 / 6.2 | 4.75 | 4.8 / 7.6 / 10.2 |
| jog 1 | 6.74 | 3.2 / 6.1 / 6.8 | 5.76 | 4.7 / 5.8 / 9.2 |

What does hold: he strays metres off the line in every case but the fastest throws from standing, and he goes the stick's way for about half of the time or less (35 to 51% in mine, 22 to 54% in the data).

**Then the stick stays (lower half): holds up with a warning.** Their throws, both sides, four moments, 64 runs a row: 1.5 m/s for good after 1.07 to 1.32 s in the middle, one in ten over 1.4 to 2.2 s, at worst 2.2 to 2.8 s. My own sticks: middle 1.11 s from standing and 1.32 s from a jog, at worst 2.48 s. The data's "2.4 s at worst" is a little short.
- A slip in the script: the 3.5 and 4 m/s columns say "for good" but hold the first time he gets there. That is why the 0.6 s row has 0.00 s for 3.5 m/s and 0.72 s for 1.5 m/s. It changes the 4 m/s middles by 0.02 s at most.
- How long it takes hangs mostly on the moment, not on how fast the stick was thrown.

"What he does in place of getting there": holds up. I saw the same on my own pictures: the wide stance that then ignores the throws, and the curve out of a jog.

### 4. First thing, sliding, jumps, crossing; starts and stops
- **First thing that moves: holds up as measured, with a warning.** The three columns have no names in the file. In `measure.js` they are: any joint 2 cm off, any joint 5 cm off, and his speed off by 0.3 m/s. A fingertip is enough for the first. At six moments I get middles of 0.05 to 0.19 s for any joint at 3 cm, 0.36 s at worst. For the hips at 10 cm it is 0.11 to 0.44 s in the middle, 0.50 s at worst (back and to the left). So "0.03 to 0.17 s" is true of one moment only, and what one sees comes later.
- **Starts, cuts, stops: does not hold up as single numbers.** The columns have no names (they are 1.5, 3.5 and 4 m/s; for the stop, under 1 and under 0.4 m/s). Each is one run at one moment. Seconds to 1.5 m/s in mine, least to most: to the left 0.49 to 0.64 (data 0.42), to the right 0.78 to 0.83 (0.38), back to the right 0.61 to 1.88 (0.95), back to the left 1.62 to 1.90 (1.39). W then S 0.95 to 1.19 agrees (1.06).
- **He starts harder than a body can.** Straight ahead I get 1.5 m/s after 0.07 s at some moments: his hips go from standing to 1.3 m/s or more within a tenth of a second, because he joins into a push that is already under way. The data's own table says it more quietly: one picture in ten is over 9.2 m/s², and the player's hardest is 9.1. The brief allowed only what a real body does.
- **Planted foot 0.0 cm: true and empty**, as the data says itself.
- Jumps and crossed feet: not rebuilt. In the script the recordings' own knees jump by up to 12 cm in one picture, so that line can't tell a good join from a bad one.

### 5. Where the recordings run out: holds up with a warning
W then S and W then D use none of the player's clips in mine either. The table of worst joins is of single runs, and its order would change with the moment. "Nothing in the plan: 0" follows from the wide limit of 27 cm, as the data says.

### 6. Cost: not checked
The data says that drawing was not measured, and I did not measure it. Memory and the time a step takes I did not repeat.

## Not checked
The keys and a pad in a person's hands, the published address, a phone, the joins one by one, the clips' choice, the plan's own sums.

## Against the conclusion
Read after everything above was pushed. For each of its answers, whether the data supports it:

| answer | supported? |
|---|---|
| Starts ahead and cuts to the side look real and answer at once (line 2) | **Partly.** Starts ahead look strong to me too, but some leap from standing to 1.3 m/s in a tenth of a second. "Because there are recordings for them" is wrong for the cuts: section 5 of the same file, and the data (0% of the player's clips, way bent in 83%), say there is none. |
| Not yet for the stick side to side; often a second or more from going (line 3) | **Yes.** My middles are 1.1 to 1.3 s, one in ten about 2 s. |
| "Only joined by recorded movement" does not hold: 42% blend, bent in more than half (line 4) | **Yes, and more so.** With the legs as drawn, 55% of the pictures are more than 2 cm off the recording. |
| 1. Nothing sped up or slowed by more than a quarter | **True, but set by the code.** What is missing is that he is played 12% or more too fast for 57% of the time. |
| 2. Lower than the polite man, feet less wide and steps shorter than the player's | **Yes** for hips and steps. For the width, yes against his feints. |
| 2. The hard speeding up comes from the formula and the joins | **Likely, not shown.** The leap at the start is a join. No table splits the rest up. |
| 3. Fast throws: he waits in the wide stance; slower: he curves and strays up to 8 m | **Yes in kind.** Up to 10.5 m at other moments. |
| 3. 1.2 to 2.0 s to 3.5 m/s, worst 2.8 s; "ready to go when you commit" is not reached | **Yes.** |
| 4. He answers in 0.03 to 0.17 s, inside or quicker than asked | **No, not as said.** It is any one joint, at one moment. The hips show it after 0.11 to 0.44 s in the middle, so to the side and back it is often later than the 0.25 s asked for. |
| 4. To the back about a second to 1.5 m/s | **Partly.** Straight back 0.9 s; back and to a side 0.6 to 1.9 s. |
| 5. Turning, cutting and stopping at speed have nothing of the player's; that is why he curves | **The first half yes** for turn and cut. For the stop the data shows 56% of the player's clips after the stick is let go, so "none" is too strong there. That this is the cause is a sound guess, not tested. |
| 5. 102_13 and 102_16 never chosen, because their ends lie far from the rest | **The first half yes,** on these scripts. The reason has no table behind it. |
| 6. Cost | **Not checked.** The guess for ten men is marked as one. |
| 7. What speaks against it | **Judgement,** and marked so. "Making bending dearer hardly cut it" has no numbers in the data. |

The main answer, half yes and not yet for the stick side to side, stands. The advice to find a turn, a hard cut and a stop by a player before tuning more fits the data, but no test shows that these would mend the side to side.
