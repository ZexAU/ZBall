# 19 check: Ball trial D

For CJ, in five lines:
1. His numbers are real: I ran his scripts again and got the same files, and my own stick script gives the same picture for most of them.
2. The "3 cm" between palm and ball is measured after the arm has been drawn to the ball. The recorded arm would have been 14 cm off (middle), 38 cm in the worst tenth.
3. The steady run is one to three recorded dribbles played over and over. That it falls on the same step each time says little.
4. Both arms are about as far from Trial A's as if Trial A stood at some other moment. Trunk and legs keep part of it.
5. "None made up" holds only for clips cut to the dribble. In 25 of 26 clips without a dribble, the method invents one.

Steered first, then my own numbers, then his scripts. I opened `19-conclusion.md` only after this file was pushed (last part). Scripts and raw output: `work/19-checker/`.
Before my own numbers I had seen, of his scripts, `page.html`, `run.js` and `browser.js` (to know how to drive the man), not how he measures.

## 1. What I saw (page steered with real keys, clock stepped; `film/`, 24 pictures a case)

- It works: he dribbles from the start, Space changes hands, no error on the page. **A pad works too** (a made-up one: stick to the right, then button A; `pad.txt`). The data file lists that as not checked.
- **Standing** looks right: a calm dribble beside the right foot.
- **Start and run away from the camera** (`runD`, 0.0 to 1.0 s): the first push already changes hands, unasked. Then the ball stays in the hand about 0.4 s, held out beside the shoulder with the arm bent up. It reads as carrying the ball, not dribbling. Later in the run it comes up to about chest height each time.
- **Cut to either side**: he leans and the ball goes with him; no visible hole in these two.
- **Stick thrown back** (`runS`, 2.9 to 3.3 s): the ball crosses in front to the other hand, unasked, while he turns.
- **Side to side at 0.45 s** (`sides`): he stays deep in a lunge, nearly on the spot, ball low in front. The body looks stuck in one pose while the ball goes on.
- **Let go**: he stops in about 0.8 s, then sinks into a deep crouch.
- He can step about 0.6 m over the line (x 14.1, z -8.1 with the court ending at 14 and 7.5). Only the page.

These are still pictures. I can't say how it feels in the hand.

## 2. My own numbers (`mine.js`, `mine-d.txt`, `mine-a.txt`)

10 moments 0.083 s apart. Taken from the drawn joints and the ball's place; from inside only "in a hand or in the air, which hand". A real flight is worked out by me from the first two pictures in the air (9.81 m/s², bounce 0.80).

| case | bounces | ball's skin to the drawn hand at the catch, cm, middle / 90% / most | off a real flight, cm, middle / 90% / most | flights over 3 cm off | his "steered" | in hand, mine / his |
|---|---|---|---|---|---|---|
| standing | 71 | 4.8 / 5.2 / 5 | 1.6 / 1.8 / 2 | 0% | 0% | 61 / 60% |
| jog (my stick 0.5, his 0.6) | 51 | 1.9 / 4.0 / 4 | 0.5 / 2.1 / 2 | 0% | 17% | 75 / 73% |
| run | 56 | 1.9 / 2.3 / 2 | 1.4 / 1.5 / 2 | 0% | 0% | 65 / 62% |
| run, then D | 24 | 4.3 / 11.3 / 12 | 1.6 / 44 / 54 | 38% | 17% | 64 / 66% |
| run, then A | 27 | 4.6 / 5.6 / 9 | 1.9 / 44 / 51 | 37% | 32% | 63 / 63% |
| run, then S | 26 | 4.4 / 5.5 / 6 | 1.5 / 15 / 36 | 31% | 50% | 65 / 64% |
| side to side 0.45 s | 63 | 3.5 / 5.5 / 10 | 11 / 37 / 64 | 59% | 71% | 64 / 61% |
| side to side 0.8 s | 74 | 3.4 / 5.9 / 7 | 2 / 17 / 47 | 42% | 54% | 70 / 67% |
| let go | 21 | 4.0 / 5.1 / 8 | 2.3 / 9 / 23 | 38% | 53% | 60 / 63% |
| all | 413 | 3.6 / 5.3 / 12 | 1.5 / 18 / 64 | 25% | 33% (with starts and hand changes) | 66 / 64% |

Up to 2 cm "off" is only the step of my own sum at the floor. My gap is measured to the drawn hand's line, his to the exact place the ball should lie, so the two gap columns are not the same thing. The ball never jumps at a catch (0.4 cm at most), and the palm is under the ball in about 0% of the time in hand.

**Under way**, s to 1.5 / 4 m/s along the stick, middle of my 10 moments, with the spread to 4 m/s:

| | this trial | Trial A |
|---|---|---|
| start W | 0.21 / 0.92 (0.78 to 0.92) | 0.19 / 0.68 (0.66 to 0.72) |
| start W+D | 0.23 / 0.50 (0.43 to 0.75) | 0.22 / 0.66 (0.57 to 0.68) |
| start D | 0.17 / 0.56 (0.42 to 0.79) | 0.16 / 0.51 (0.51 to 0.59) |
| start S+D | 0.19 / 0.79 (0.67 to 0.94) | 0.14 / 0.73 (0.62 to 0.76) |
| start S | 0.22 / 0.94 (0.57 to 1.21) | 0.19 / 0.72 (0.53 to 0.73) |
| start S+A | 0.27 / 0.74 (0.72 to 1.02) | 0.26 / 0.59 (0.58 to 0.92) |
| start A | 0.23 / 0.87 (0.59 to 0.97) | 0.19 / 0.51 (0.51 to 0.57) |
| start W+A | 0.22 / 0.85 (0.62 to 1.09) | 0.17 / 0.69 (0.68 to 0.71) |
| run, then D | 0.24 / 0.71 (0.53 to 0.97) | 0.29 / 0.67 (0.51 to 0.73) |
| run, then A | 0.22 / 0.65 (0.47 to 0.96) | 0.28 / 0.71 (0.59 to 0.96) |
| run, then S | 1.11 / 1.80 (some not within 2 s) | 0.89 / 1.25 (1.08 to 1.45) |

Steady run 4.94 against 4.42 m/s.

**How much of the body is Trial A's** (`body.js`): the same stick for both men, joints against the hips, over the 2 s after the push. cm, middle / 90%:

| | trunk and head | legs | left arm | right arm |
|---|---|---|---|---|
| this trial against Trial A | 13 / 31 | 26 / 61 | 25 / 44 | 27 / 43 |
| yardstick: Trial A, stick 0.083 s later | 0 / 9 | 0 / 13 | 0 / 11 | 0 / 11 |
| yardstick: Trial A at another moment (0.9 s on) | 20 / 42 | 52 / 78 | 28 / 47 | 29 / 51 |

**Rhythm**, my own rule for a landing: run 105 bounces, together 0.92 (leaving the hand) and 0.95 (floor); jog 94 bounces, 0.81 and 0.80.

**The hidden ball** (`hidden.py`, `hidden2.py`): BallPlay-M fetched again from github.com/wyhuai/SkillMimic, my own reading of the files, my own rule for a bounce, his `infer.py` on my palms. 13 of his 14 clips (I did not find 009_006 there).
- The true bounces: 29, and every floor time equals his "recorded" table to 0.01 s. His truth is right.
- Found 25 of 29, right hand 24 of 25. The floor is 0.055 s off (middle), 0.025 with the delay set for my palms.

## 3. His scripts

`measure.js` and `rhythm.js` run again: output identical to `numbers.txt` and `numbers-rhythm.txt`. Ball switched off against Trial A's own man, 30 s of my stick: difference 0. I did not run `fuzz.js`, `fewer.js` or `calib.py`.

What I found in them:

1. **The palm's distance is taken after the arm is drawn to the ball** (`ball.js`, stepBall: `reach` moves the arm, then `miss` is measured). The catch also ends by itself as soon as the ball is within 3 cm (`d < 0.03`), so a middle of 3.0 cm is largely that limit. In 6 of his 9 cases without hand changes most catches end that way. In the picture before the catch the recorded arm had been moved by (`more.js`, his cases, 376 bounces, cm, middle / 90% / most): standing 14 / 19 / 19, jog 18 / 36 / 36, run 12 / 15 / 25, run then S 22 / 43 / 53, side to side 27 to 28 / 48 to 49 / 79, all 14 / 38 / 79. The data file has a line on the arm being redrawn, but not for this number.
2. **The run is hardly more than one dribble.** In my run all 105 bounces come from one push, the last one in 102_06 (0.95 s), whose catch is not in the recording ("end of clip"). In his run there are 3 (102_01, 102_02, 102_06), jog 4, standing 3. So 130 bounces are not 130 pieces of evidence. "The push came from the recording itself in 100%" is true of the push only.
3. **The rhythm is compared with itself.** The ours-row is played out of the same 102 clips that make the 102-row, and their ball was worked out with a rule that already prefers a push every 0.68 s (`infer.py`, `best`). The only recorded rows are three bounces.
4. **"None made up" depends on where the clips are cut.** For lay-ups and shots `calib.py` cuts the clip 0.2 s after the catch. The data file does not say so. Uncut, the method adds 4 pushes in two of his lay-ups. In the 26 other BallPlay-M clips I tried that hold no bounce (picking up, catching, passing, shooting, rebounds; of the many pick-ups and rebounds every fifth) it finds a push in 25. The data file does name this limit, but for runs only.
5. **The catching hand is only half tested**: at the last bounce of a clip the method takes the same hand by default. Mine: 12 of 14 where it can be told.
6. **The straying** counts sideways only, from his own added pushes. Mine, from the ball's path in all three directions, agrees well enough.
7. The time to 4 m/s: nobody is left out of the table (all 8 got there each time). One by one he is later in 83% of 88 pairs: 0.17 s in the middle, 0.46 at 90%.

## 4. Table by table

| table | verdict |
|---|---|
| hidden ball | **holds up with a warning.** Finding a dribble in a known dribble: yes. "None made up": only in cut clips. The numbers are fitted to his way of taking the palm; with mine 25 of 29. For CMU's men untested, as he says |
| which clips, which hand, when | recorded rows **hold up** (the ones I could compare: all). Worked-out rows **hold up with a warning**: nothing to test them on |
| the ball, case by case: palm off the ball | **does not hold up as a measure of how well the recordings fit the ball.** As a picture of the drawn man it holds: no gap to see |
| the ball, case by case: steered, off a real flight, in hand | **holds up.** Single rows move with the moments chosen (run then D 17% his, 38% mine) |
| how much is still Trial A | **holds up with a warning**: no yardstick. Against mine the arms are no longer Trial A's; trunk and legs are part way |
| under way | start to 1.5 m/s **holds up**. To 4 m/s **with a warning**: later as a whole yes, but not each row. "Run then A, 0.58 against 1.02" is 0.65 against 0.71 in mine |
| the ball against the steps | the counting holds, but it **does not hold up as an answer** to "does it fit as in the recordings": too few different dribbles, and compared with itself |
| hand change asked for | same numbers on running it again; not rebuilt |
| fewer recordings, random stick, cost | not checked |

## 5. What I did not check

The feel, frame by frame smoothness, feet slipping, the ball through his leg, the search's weights, the CMU recordings themselves.

## Against the conclusion

Read after everything above was pushed.

| his answer | does the data carry it? |
|---|---|
| "Works for a run, a cut and standing" | Run and standing: **yes** as a picture, and the ball flies truly there. Cuts: **partly**; a third or more of the flights out of a cut are bent (mine 37 to 38%, his 17 and 32%). |
| "Body, arm and ball belong together" | **Partly.** The arm is drawn to the ball: 12 to 14 cm (middle) in a run and standing, about 28 side to side. |
| 1. Palm about 3 cm from where it should be | **Not as a finding.** That is after drawing the arm, with a catch that ends at 3 cm. |
| 1. One bounce in three helped, a few by a metre | **Yes.** |
| 2. The first step as soon, 4 m/s later | **Yes** as a whole. "0.1 to 0.4 s in most directions": 0.17 s in the middle, with a wide spread. Why (no fast starts with a dribble) is a guess, not shown. |
| 2. Trunk half, legs a third, arms a quarter close to Trial A | The numbers **yes**, but a quarter for the arms is about what chance gives. Say: the arms are new, the rest is part way. |
| 3. "Yes in the run", in step as in 102 | He is in step: **yes**. As a test against real players: **no**. It is one to three dribbles repeated, out of the same clips it is compared with. |
| 4. Weakest side to side at 0.45 s | **Yes**, in both sets of numbers and in the pictures. |
| 4. The bent ball is the way itself, not want of recordings | **Fits, but not proven.** Halving the pool changed little (his table, not checked by me). It says nothing on what more or other recordings, such as quick changes of direction with a ball, would do. |
| 5. A hand change takes 0.6 to 0.7 s, at worst 1 s | **Yes** by his table; not rebuilt. |
| 6. Shots, passes, catches, defender, ten men | Judgement, and he says so. The quarter of a core for ten men follows from his cost numbers; not checked. |
| "The ball can be had from the arm" | **Yes with a warning**: when we already know it is a dribble, and shown on one player only. For 102 and 06 it is likely, not tested. |
| "The hand counts most" | No numbers for it in the data file. |
| Next: finish the dribble before a hard turn | A proposal. The data shows where the ball gets bent, not that this rule cures it or how it would feel. |
