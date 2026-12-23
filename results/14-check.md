# 14 check: how a jogging man gets into a set move

For CJ, in five lines:
1. I threw the stick back at 20 moments of my own in five other jogs, and measured with my own code. The times and distances hold up: the leg goes out at about 0.17 s, he halts at 0.63 s and runs on 1.5 m.
2. The best two ways, d and e, drag the feet no more than the recording does. That holds up too.
3. Two faults were missed or made to look small. In e a hand flips over in one picture at some moments. In d a foot jerks as it is set down in more than a quarter of the throws at 3 m/s; the data calls that rare.
4. Question 5 of the brief, the set move lying in Trial A's pool, is not in the data at all. Nothing was tried on Trial A's man.
5. On the page all three men are the same from about 0.5 s on. The join only decides what is seen between 0.1 and 0.4 s.

Written by the checker, 23 December 2026. Game: branch `motion-oneshot` at 2e70826.

## 1. The page, looked at first

Looked at: `work/14-researcher/page.html`, filmed at 30 pictures a second from all six moments (`work/14-checker/film-page.mjs`), pictures laid side by side and stepped through. Not seen as moving film on a real screen. I did not know which way is A, B or C.

- **All three** come to the same deep crouch by about 0.5 s and are the same man from then on. The three differ only between 0.1 and 0.4 s.
- **A:** folds and sits while still running. At moments 4 and 5 both feet come together under him at 0.20 s, knees bent as on a chair, and the front foot then moves on forward along the floor.
- **B:** the clearest "kicks a leg down". He stays tall, the leg goes straight out in front (0.17 to 0.23 s), the heel comes down, then he sinks over it. At moment 4 he lands in a very wide lunge, at 0.17 s, much wider than at the other moments. The arm on the far side drops straight and comes back up, a small flick.
- **C:** the leg shoots out early, but the other foot is out in front as well. At moments 2 and 5 he leans back with both feet ahead of him, then the front foot comes back towards him and he sits (0.20 to 0.40 s). It does not look like a halt on one leg.
- **After the turn** all three run off bent far forward, head low, until about 1.3 s. The turn itself is slow to look at: he is in the crouch from about 0.45 to 0.9 s.

## 2. How I checked

- My scripts and their output are in `work/14-checker/`. They get the joints of the man from the researcher's `player.js`, which I had to use because the ways themselves are what is being tested. Everything measured from the joints is my own code.
- Before my first numbers I had read `player.js`, `build-page.js` and the top of `way-in.js` (what the ways are and how to start them), not the measuring scripts.
- Moments: 20 of a stride, none of them the researcher's, in five jogs of other numbers: 100 throws for each way and speed.
- I also ran the researcher's `measure.js` again for 4.5 m/s. It gives the same table.

## 3. Question 3 rebuilt

Middle [least to most]. "His" is the researcher's number.

| Jog 4.5 into p9 | d, mine | d, his | e, mine | e, his |
|---|---|---|---|---|
| Leg going out, s | 0.17 [0.07-0.26] | 0.17 | 0.16 [0.00-0.20] | 0.16 |
| Kicking foot lands, s | 0.25 | 0.24 | 0.25 | 0.24 |
| Halt, s | 0.63 [0.56-0.72] | 0.63 | 0.63 [0.56-0.68] | 0.63 |
| Runs on, m | 1.53 [1.18-1.84] | 1.54 | 1.51 [1.18-1.81] | 1.50 |
| Biggest jump in speed, m/s | 5.6 [3.3-9.8] | 5.8 [3.3-10.3] | 6.2 [4.2-**26.8**] | 5.5 [3.1-8.0] |
| Hardest braking over 0.1 s, g | 1.93 | 1.93 | 1.93 | 1.94 |

| Jog 3 into p8 | d, mine | d, his | e, mine | e, his |
|---|---|---|---|---|
| Leg going out, s | 0.23 | 0.22 | 0.17 | 0.18 |
| Halt, s | 0.72 [0.61-0.86] | 0.71 | 0.70 [0.57-0.79] | 0.71 |
| Runs on, m | 1.24 [0.92-1.92] | 1.22 | 1.16 [0.92-1.68] | 1.17 |
| Biggest jump in speed, m/s | 4.6 [1.8-26.1] | 3.8 [1.7-21.3] | 3.9 [2.7-8.7] | 3.2 [2.3-4.8] |

- **Feet.** Dragged from the throw to the halt at 4.5 m/s, added up, my way of counting: a 50 cm, b 14, c 29, d 20, e 22. The recording p9 itself from 0% to its halt: 24. So a drags about 26 cm more than the recording (his 23), and d and e no more. But the table shows only what comes on top. A foot that slides some 20 cm in the recording slides on the screen as well, in every way.
- **Hard moments.** They are where he says: just after a foot has left the floor, at 0.17 to 0.22 and 0.67 to 0.72 of the stride. Halt 0.68 s, runs on 1.73 to 1.80 m (e). For d they begin at 0.12: 0.71 s and 1.81 m.

### Mistakes and gaps
1. **The hands are not in his jump table.** His list of joints (`measure.js`, line 4, `JN`) stops at the wrist. With the palm in, e jumps by more than 10 m/s in one picture in 12 of 100 throws at 4.5 m/s, 27 m/s at the most, at 0.57 to 0.67 of the stride, 0.14 to 0.15 s after the throw. The hand turns by up to 136 degrees in 1/120 s: pointing up in one picture, down in the next (`hands.txt`). c does it too, in 6 of 100. a, b and d do not. The likely cause, from reading `way-in.js` and not tested by changing it: the hand's direction is mixed in a straight line between two that point nearly opposite ways. His way out of the move turns the arms instead.
2. **d's bad moments at 3 m/s are not rare.** The data says "one run jumps by 21 m/s". In my throws 28 of 100 jump by more than 10 m/s, always at the back foot, 0.13 to 0.17 s after the throw, at 0.27 to 0.42 and 0.77 to 0.92 of the stride. His own moment-by-moment numbers show the same: 5 of his 16 moments have a middle value between 8.6 and 12.5 (`measured.txt`). The middle over all moments, 3.8, hides it. e has none over 10 there.
3. **At 4.5 m/s d jerks the foot at the plant** when the throw comes just before a landing (0.44 to 0.47 and 0.94 to 0.97 of the stride): about 10 m/s, in his numbers and mine.
4. **"Pictures as recorded" cannot rank the ways.** He says himself that it counts the part after the join. d's 65% comes from its short curve, and the curve is not recorded at all.

## 4. The other tables

| Table | Verdict |
|---|---|
| 1, the set moves | **Holds up.** The marks and the hips' height come out of the raw data. Speeds at 0% are 0.1 to 0.2 m/s lower by my sum for most (p9 3.98, his 4.1), which changes nothing. |
| 2, how far from the 0% picture | **Holds up with a warning.** Hips too high 19, 8, 14 and 10 cm, hips turned 57, 23, 38 and 23 degrees, head 47, 43, 47 and 44 cm: within 1 cm and 3 degrees of his. For the feet and hands I took both sides and he takes the nearer one, so mine are not comparable there. |
| 3, five ways, times and distances | **Holds up**, all five ways. |
| 3, feet that slide | **Holds up** in order and size, with the warning above about what the recording itself slides. |
| 3, biggest jump in speed | **Does not hold up for e and c**, because the hands are left out. For d at 3 m/s it holds up as a number, but "rare" does not. |
| 3, moment by moment | **Holds up.** |
| 4, recordings put in and left out | **Holds up with a warning.** "Every picture tried of all five" is not every picture: only the last 0.33 s before the standing foot lands, every fourth one, and two or three later. With his own yardstick and every earlier picture in, the middle falls from 27 to 22 cm at 3 m/s and from 29 to 25 at 4.5, and the least to 15 and 20 (three jogs, 17 moments each). So "no recorded man comes closer than 22 cm" is not right as written. The near pictures lie 0.6 to 1.1 s before the kicking foot lands, in the run-up, so they do not take the join away. |
| 5, other set moves | **Holds up with a warning.** Halt and distance come out the same (e: 0.68, 0.61 and 0.90 s; 1.40, 1.48 and 2.14 m). My count of sliding was too loose for these recordings, so I did not check that row. e's jumps go up to 12 to 17 m/s at worst in two of the 135s. The stop and the start I did not rebuild; he says himself that the stop's halt is not known, and there d and e are the slow ones from a stand. |
| 6, the page | **Holds up.** It plays from all six moments without errors here (with the 3D library put in by hand, because its address is blocked in this workspace). |

## 5. What the brief asked for and the data does not have

- **Question 5, Trial A.** The brief says he is "the man to try this on first", and asks for the set move lying in his pool and for a way in of its own, both tried. The data has neither and does not say so. All numbers are for the jogger of `real-man.js`.
- **How long the whole turn takes** is not in the data. My count, from the throw: he runs back at 1 m/s after 0.85 s and at 3 m/s after 1.17 s (d and e, 4.5 m/s, p9); at 3 m/s into p8 after 1.00 and 1.32 s. The part after the turn uses the researcher's plain way back into the jog (`back.txt`).
- **The data's five lines do not name** the hand, the foot jerk or the missing question.

## 6. How sure, and what I did not check

- Sure: times, distances, braking, the hand flip and d's foot jerk. They are sums over joint places and can be run again.
- Less sure: my foot counts. A foot counts as down when its toe is under 3 cm or its heel under 6.2 cm, which can take in a foot skimming the floor.
- Not checked: the recordings against their first sources, "leg too short", "shins nearest", "hardest pull", the first change seen, the stop, the start, and his strips. Nobody has tried the page with a real pad.

To repeat, in `work/14-checker/` with the game in `/home/user/game`: `node throw.js p9 4.5 abcde`, `node throw.js p8 3 de 1`, `node hands.js p9 4.5`, `node brake.js`, `node nearest2.js`, `node own.js`, `node back.js`. For the page: `film-page.mjs`, then `sheet.py`.

## 7. Against the conclusion

Read only after everything above was pushed. A is the plain fade (a), B the mixture (e), C at once (b).

| What the conclusion says | Does the data support it? |
|---|---|
| A set move can be joined from any moment, by getting in on a foot | **Yes, for the jogger of `real-man.js`.** Not shown for Trial A's man, whom the brief put first. The conclusion does not say that this is missing. |
| At a full jog the leg goes out 0.05 to 0.20 s after the throw | **Yes.** Mine: up to 0.20 s. |
| A skates about 23 cm more | **Yes.** That this is what looks floaty is his reading, as he says. Before I knew which was which I saw A fold and slide, and B as the clearest leg going down. |
| C's foot comes down later than B's | **Yes** (0.35 against 0.25 s). I saw C lean back with both feet ahead of him at some moments. |
| B's way (e) is the best | **Yes, with a fault to mend first:** the hand that flips over at 0.57 to 0.67 of the stride at 4.5 m/s. The conclusion does not know of it. The page's six moments miss the worst of it; it can turn up when CJ steers. |
| d is second best, with "rarer, worse jolts" | **Only in part.** At 3 m/s they are not rare: 28 of 100 throws. At 4.5 m/s d has no jump over 10 m/s and e has 19 in 100, most of them the hand. |
| Only time settles trunk and arms, 0.2 to 0.3 s | **Not shown.** No trial changed that time alone. That trunk and head are off by the same at every moment is shown. |
| Just after a foot leaves the floor no way solves it: 0.70 s, 1.8 m | **Yes.** |
| Going from 1 to 12 ways in hardly helps | **Yes**, for these recordings. |
| About sixteen moments a stride would do away with the join | **A guess, and he says it is worked out.** At that spacing he is still up to 7 cm a joint off, where two strides of the same jog are 2 to 4 cm apart. |
| The right speed matters more than a second moment | **Weak.** The braking supports it (1.36 g against 1.06). His own distance table points the other way: two moments 46 and 41 cm, two speeds 50 and 48. |
| 135s work with the same code | **Yes** for time and distance. Jumps of 12 to 17 m/s remain at the worst moments in two of them. |
| The hard stop's join works | **Not checked by me.** |
| From a stand, go at once (C's way) | **Yes on the numbers**, but from one try each. |
