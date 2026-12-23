# 20 check: Trial A with fewer and with more recordings

For CJ, in five lines:
1. Thrown right back out of a steady run, the new man is clearly better, and my own script says so more strongly than theirs: poor joins fall from 38% to 5%, and he plants a foot in 70% of tries instead of 18%.
2. That is out of a steady, straight run. When the stick is thrown about, more than a third of the throws right back still hold a poor join.
3. Side to side is not shown to be better, except at one throw a second. Every 0.6 to 0.8 s, better or worse depends on how the stick is thrown; he stands as tall as before and stays nearer the spot.
4. The page is the measured man, and every script I ran again gave the same numbers.
5. Steered with keys in still pictures; nobody has yet steered him with a pad, me included.

Scripts and output: `work/20-checker/`. Order kept: both pages first, then my own numbers, then the researcher's measuring scripts. I read `man2.js` before writing my measures, because they need his joints and his list of changes. Code studied: `motion-oneshot` at 2e70826.

## What I saw, steering both

Real key presses on both page files, the page's clock stepped, a picture every 0.1 to 0.17 s. The title was hidden and chance decided for each case which man stood above; I wrote my notes before opening the key (`seen-first.md`, `key.json`, `strips/`). It was not fully blind: the handbook has the checker read the data file first, so I knew what the new man was said to do. I had not looked up the new pieces.

| Case | What I saw | Better |
|---|---|---|
| W then S, 3 moments | A comes up tall, feet together, 0.4 to 0.5 s, then lunges. A2 brakes on a foot well ahead, sinks and turns, no pause. In two of the three A2 then folds deep over within about 0.2 s, as if another man took over | **A2**, clearly |
| D then A | A brakes in small steps, feet close. A2 turns on a wide stance | **A2** |
| W then back at 135° | A brakes with feet close and falls into it. A2 brakes wide and pushes off the outside foot | **A2** |
| Let go | A: small steps, tall, arms hanging. A2 sinks onto a foot ahead, stops sooner, then stays frozen in that crouch | **A2** |
| Start to D | A: wide, low, long push. A2: more upright, small quick steps | **A** |
| Every 0.3 s | A stays in place, wide and low. A2 drifts to the right | **A** |
| Every 0.6 s | A goes further and lower but stands up in the middle. A2 stays near the spot on a wide stance, upright | even |
| Every 0.8 s | A goes from folded to tall. A2 keeps his trunk upright all along: more even, less effort | even |
| Every 1 s | A runs further, with a tall moment on closed feet. A2 turns wide | **A2**, a little |
| W then D, start to S, standing | alike | - |

## My own numbers

My stick jumps, as a key does; theirs goes over in 0.1 s. "Poor" is their limit, a fit over 4. In brackets: a tenth lie below, a tenth above.

### Thrown right back, 60 different run-ups (`mine2.js vary`)

Each time some seconds of quick stick, then 1.2 to 2.2 s straight on, then back.

| | A | ACCAD in, old likes | A2 | theirs, A and A2 |
|---|---|---|---|---|
| poor joins | 38% (105 of 276) | 4.6% (9 of 197) | **4.6%** (10 of 216) | 24.4, 2.9% |
| 1.5 m/s back after s | 0.87 (0.82-0.93) | 0.88 (0.71-0.93) | **0.78** (0.69-0.92) | 0.97, 0.81 |
| 4 m/s back after s | 1.31 (1.21-1.44) | 1.42 (1.28-1.61) | **1.42** (1.23-1.70) | 1.43, 1.33 |
| runs on m | 1.34 (1.18-1.46) | 1.12 (0.90-1.29) | **1.13** (0.91-1.28) | 1.35, 1.25 |
| tall for s | 0.31 | 0.00 | **0.00** | 0.30, 0.04 |
| most done by one foot | 38% | 58% | **60%** | 36, 52% |
| plants, their limits | 18% | 72% | **70%** | 0, 42% |
| plants, looser / tighter limits | 25 / 13% | 72 / 60% | **72 / 63%** | - |

- The gain does not hang on the limits chosen for a plant. A does plant now and then; their 0% is twelve tries.
- He is under way sooner, but not at a jog sooner: 4 m/s back comes 0.1 s **later** in mine and 0.1 s sooner in theirs. In both, the slowest tenth of A2 is slower (mine 1.70 s against 1.44).
- **Back at 135°** (48 tries, `mine.txt`): poor joins 4% in A and 5% in A2, plants 17% and 10%, 4 m/s 1.05 to 1.08 s and 0.99 to 1.04. No gain in the numbers, although the strip looked better.
- **Let go:** under 0.4 m/s after 0.89 s in A, 0.68 in A2; way 1.69 and 1.34 m. Better, as they say.

### Side to side

Poor joins, A then A2:

| | every 0.6 s | every 0.8 s | every 1 s |
|---|---|---|---|
| theirs: from standing, even gaps | not in their table | 46 to 33% | not in their table |
| my stick, from standing, even gaps, 24 moments | 66 to 49% | 55 to **68%** | 46 to 35% |
| my stick, 30 different run-ups, gaps 10% more or less | 44 to 39% | 44 to **46%** | 49 to 29% |
| their stick, from standing, gaps 10% more or less, 40 runs | 34 to **44%** | 46 to 35% | not run |

| 30 different run-ups | A | A2 |
|---|---|---|
| metres a throw, 0.6 / 0.8 / 1 s | 0.80 / 0.95 / 1.12 | 0.71 / 0.81 / 1.09 |
| hips highest, the same | 0.87 / 0.89 / 0.93 | 0.88 / 0.91 / 0.95 |
| hips go the new way after s, the same | 0.24 / 0.40 / 0.47 | 0.24 / 0.33 / 0.42 |

- **At 0.6 and 0.8 s the answer changes sign with the way the stick is thrown.** So "46 to 33%" is one kind of throw, not a finding about side to side.
- **At 1 s it is better in every way I threw it.**
- "Every 0.6 s he covers less than half the ground" holds from standing (1.05 against 0.45 there; 0.85 against 0.48 in 40 runs of mine with their stick). After a run-up it is 0.80 against 0.71.

### The stick thrown about (8 sticks of 60 s)

| | A | ACCAD in, old likes | A2 | theirs, A and A2 |
|---|---|---|---|---|
| easy: middle fit / poor | 0.74 / 6.0% | 0.79 / 3.1% | 0.77 / **2.2%** | 0.84 / 4.5%, 0.82 / 1.0% |
| quick: middle fit / poor | 2.65 / 28% | 2.42 / 21% | 2.15 / **17%** | 2.66 / 25%, 2.20 / 17% |
| quick, poor joins a minute | 55 | 41 | **34** | - |
| quick, all joints apart, middle | 20.5 cm | 20.8 | 20.7 | 19, 21 cm |

It holds with other limits too (quick, over 3: 43 and 32%; over 6: 11 and 6%). Measured over all his joints, the changes are no smaller than before. The search finds pieces that fit better **by its own measure**; a larger pool nearly always will. Theirs says this as well, and it is the most important warning in the file.

### Fewer recordings (my own rule for a hard change: 17 in the old pool, 36 in the fuller one)

Theirs finds 25 and 49, and cuts longer stretches. Middle of 5 draws, lowest and highest in brackets.

| Old pool | all | half | a quarter | none | as much cut elsewhere |
|---|---|---|---|---|---|
| quick, poor % | 29 | 27 (26-32) | 31 (29-34) | 31 | 28 (28-30) |
| right back, poor % | 38 | 40 (36-40) | 41 (38-42) | 41 | 33 (26-42) |
| side to side 0.8 s, poor % | 40 | 42 (37-45) | 42 (39-45) | 36 | 46 (39-50) |

| Fuller pool | all | half | a quarter | none | only ACCAD's out | only the old out | as much cut elsewhere |
|---|---|---|---|---|---|---|---|
| quick, poor % | 18 | 20 (18-22) | 21 (19-22) | 21 | 23 | 19 | **21 (20-21)** |
| right back, poor % | 3 | 9 (4-23) | 17 (12-22) | 29 | 20 | 6 | **7 (2-9)** |
| right back, plants % | 70 | 63 (47-93) | 70 (47-90) | 43 | 53 | 57 | 67 (57-73) |
| side to side 0.8 s, poor % | 44 | 40 (36-56) | 37 (32-51) | 34 | 34 | 43 | 50 (43-61) |

- The old pool: the same as theirs. Its few hard changes hardly matter.
- The fuller pool: for a throw right back the joins do get steadily worse as pieces go, and cutting anything else does not do that. That is the firmest answer to question 1.
- The last column is missing in theirs. With it, the quick stick's loss is **not** about hard changes: any 41 to 47 s taken out costs as much. Side to side does not get worse at all.

## Mistakes and weak spots in the scripts

None of them turns the main result round.

1. **Side to side starts from one held pose.** 12 moments, 0.07 s apart, are not 12 separate tries. Their even gaps then keep the runs alike: A2 plays 6 to 8 different runs out of 12 at 0.3 to 0.8 s, and small shifts of the stick change the answer.
2. **Starts are 8 ways, not a spread.** "Starts to 4 m/s got worse, 0.71 to 0.82 s" is chance of those 8. With their own stick at 48 ways it is 0.72 for both; only the slowest tenth is worse (0.77 to 0.94). With mine 0.65 and 0.63.
3. **No "as much cut elsewhere" for the fuller pool**, see above. The old pool has it.
4. **"Poor joins 3% when thrown right back" and the 34 to 39% in part 4 are both right, and easily misread.** The first counts every join after a steady run at full jog. The second counts throws, in the middle of a busy stick, that have at least one poor join. In play he will meet the second.
5. **The real men do not all pass the plant test.** By `real-round.txt`, two of its five real turns plant by those limits (M1 C17 and 143_42); of the three clips named "turn around", one. So 42% or 70% is not a mark out of 100.
6. **A setting that did better is not in the data file.** `putin1.txt` has a sixth column, ACCAD's pieces also counted as liked: quick 12.7% poor instead of 16.9, side to side 0.8 s 26%, right back 0%. Its price there: worst 2% of planted toes 1.7 cm instead of 1.0, first 1.5 m/s in cuts 0.53 s instead of 0.43. `busy-trials.txt` is not mentioned either.
7. **Small:** in A2 the ACCAD source line is only a hidden comment in the page's code. CC BY asks for the source to be named; before the page or a game goes to others, it should be where people can see it.

## What I ran again

- Their main table for A and A2, the change-of-person table for A and A2, and the needs table: the same numbers.
- The page: its own script against `man2.js` with `pool-turns.js`, 40 s of my stick: no difference in any joint. `man2.js` with the old pool against Trial A's `man.js`: none either. I did not compare the published copy with the file.
- The pool: the first 176.7 s are the old pool exactly; 40 new pieces, 113.8 s. In the new pieces no bone changes length by more than 0.2 cm, and joints jerk no more than in the old ones (hardest thousandth 140 against 149 m/s²).
- The load test on this container, now slower: ten men, mean 1.9 / 3.0 / 6.1 / 13.8 ms for 4.8 / 9.7 / 19.4 / 38.7 min (theirs 1.4 / 2.5 / 4.6 / 7.4). Pictures over 8 ms: 2 / 6 / 26 / 64%. The machine alone makes up to a factor of two.

## Table by table

| | |
|---|---|
| 1. Old pool, fewer pieces | holds up |
| 1. Fuller pool, fewer pieces | right back holds up; quick stick holds up with a warning (any cut costs as much); side to side does not hold up as "steadily worse" |
| 2. Cleaning | holds up as far as I looked: the finished pieces are clean. I did not redo the repair from the raw files |
| 2. Fit, easy and quick | holds up, as the search's own measure; the eye may not see it |
| 2. W then S | holds up, stronger than written; "4 m/s sooner" does not hold up |
| 2. Let go | holds up |
| 2. Starts "got worse" | does not hold up: chance of 8 ways. The slowest are slower |
| 2. Cuts to the side | repeats; for 135° back I find no gain in joins or plants |
| 2. Side to side, poor joins at 0.8 s | does not hold up as a finding: it changes sign with the stick |
| 2. Side to side, distance | holds up with a warning: "less than half" only from standing |
| 2. Six other sticks | holds up |
| 2. Real men's turn | holds up with a warning: only one of the three passes the plant test |
| 3. What the people are like | not rebuilt; needs the raw files |
| 3. Change of person | holds up: repeats, and the fold is plain in the strips |
| 3. What it costs | matches its output files; single settings on the same few sticks, so small differences (1.0 to 2.1%) mean little |
| 4. Where nothing fits | holds up with a warning: the same total. Added up over the feet I get weights 7.2, 6.3, 4.1, 3.2, 3.0 where it says 6.7, 6.1, 3.4, 3.2, 3.0; the order is the same at the top. Many boxes hold only 20 to 60 throws |
| 5. How large | holds up with a warning: the order of size is right, the milliseconds vary up to twofold |

## Not checked

A pad, a phone, a moving picture at full speed. The rebuild from CMU and ACCAD files, the size and posture of each person, the posture trials beyond their output file. RoboMoCap: huggingface.co now answers from this workspace and its page there is open without a login. I asked only for the listing and opened none of its files.

## Against the conclusion

Written after the part above was pushed. Nothing above was changed since, except the line on RoboMoCap.

| What it says | Does the data support it? |
|---|---|
| Yes, more recordings help, but only the right ones | Yes for the turn right back. For a quick stick any cut of the same length costs as much, so there "the right ones" is not shown |
| He plants a foot in about four tries of ten and no longer stands with his feet together | Yes, and careful: I get seven of ten, over 60 run-ups. Only out of a steady run |
| He still runs on about 1.25 m | Yes; 1.13 m in mine, against 1.34 |
| "With all of them gone he turns back just as badly", so the old pool's hard changes hardly matter | Yes |
| "From half to all still helps with a quick stick, so more should help further" | No. The quick stick loses the same when anything else is cut. The turn right back (17, 9, 3% poor with a quarter, half, all) is the better ground for it, and going past what was tested is still a guess, as it says |
| Two clips of one man do nearly half the new work | Yes, by its own table; I did not count it again |
| Side to side is not solved; joins better, more upright, nearer the spot | "Not solved" yes. "Joins better" only at one throw a second; at 0.6 and 0.8 s it depends on how the stick is thrown. "Nearer the spot" mostly from standing |
| "Joins better on every kind of stick" | No: not side to side at 0.6 to 0.8 s, and not 135° back out of a steady run |
| Cuts to the side are the same | Yes |
| Worse: a tenth of a second slower to a jog from standing | No: chance of the 8 ways tried. The usual start is as quick; the slowest tenth is slower. By eye A's start is still the better looking |
| ACCAD's starts and runs make starts slower, so they were left out | Not shown: it rests on the same 8 ways. Leaving them out does no harm |
| One can see him change person; he folds forward within 0.2 s | Yes, I saw it without knowing which man it was |
| Everyone half way to a common posture is the one to try next | Fair as a next try. By its files it costs a little on an easy stick (1.0 to 2.0% poor) and gains at 0.8 s side to side, which is the shaky measure. Nobody has looked at it |
| Making one person cheaper does not help | Yes for the time back to a jog, on 12 tries |
| The shopping list | The boxes and their order follow the table, 135° back first. How each should be performed (low, one long braking step) is judgement. Number 7 is marked as put in by hand. That one person is best is reasonable, not tested |
| RoboMoCap is closed | No longer: the site answers from here today |
| About 10 minutes is comfortable for ten men, 20 needs the searches spread out | Yes for 10, with little room: on a slower run here one picture in a hundred took over 17 ms, all the time there is. Yes for 20 |
| ACCAD must be named | Yes. On the page it is only in the hidden code |

**Its main answer stands:** ACCAD's turns make the turn right back a planted one, and that is worth keeping. **What should not be built on:** that side to side got better at 0.6 to 0.8 s, or that starts got worse.
**Before anybody records the ten:** RoboMoCap can now be opened, and nobody has looked whether it holds some of them.
