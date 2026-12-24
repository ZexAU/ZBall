# 30 data: one against one, second round

For CJ, in five lines:
1. Main at 81b8db19b8d95314cc8edbe53689de661c2266de (a patched copy; main untouched). The page: https://claude.ai/artifact/RpZLYP3yB6xVdUv9LEbPJs ("One against one 2", private to you). Steer it before you read on.
2. The camera starts in the game's own view. Every press of the zoom changes the picture from the next picture on, both ways; the right stick's click gives a second, lower view.
3. With bots guarding, a made-up attacker's run-up gets by today's guard 28 times in 100 and way (b) 50. With the new standing rule it is 0 and 0; with the rule and the ball kept away from a near man, 4 and 4.
4. Pull back and shoot: 2.0 to 2.9 m of room at the let-go against a bot. From the start position a made-up person who runs back or leans in leaves 3.4 to 4.3 m, one who gives ground no faster than his man comes 2.4 m.
5. Out of the stance both guards run 6.3 m/s after 0.21 s. Beaten by a step, today's guard was in front again 36 times of 36; way (b) 2 of 36.

Written by the researcher, 24 December 2026. No interpretation here; that is in 30-conclusion.md. The letters stand only at the very end of this file.

## What was used

- Copy: `work/30-researcher/patch.py GAME` puts topic 26's patch and then mine into a fresh checkout. My own files: `duel.js` (from 26's), `duelcam.js`. Small places in `boot.js`, `camera.js`, `bugroots.js`, `buglog.js`, `bot.js`, `defender.js`, `newman/ball.js`.
- **t** = today's guard. **b** = way (b) of topic 26: his own running, and near his man the game's slide. **t1, b1** = the same with the new standing rule (`DUEL.stand`). **t1s, b1s** = with the rule, the ball kept away from a near man (`DUEL.shield`) and arms that go no faster than 0.09 m a step (`DUEL.ease`). **t0s** = the last two without the rule. The attacker is the new man in every row.
- t is only drawn differently from 26's 'today': same seed, 60 s, 10 rounds, all rows equal.
- With the trial switched off the patched copy is today's game: `node tools/regression.js --node`: "same as baseline". (Run before the last two switches' final page build, on the same source.)
- Attackers and guards as sticks: `work/26-checker/sticks.js` (made by topic 26's checker; the runner is `work/26-checker/run.js`), mine in `sticks2.js`. All see the other man 0.25 s late unless said.

## The rule and the ball (what the switches do)

- **Standing rule** (`duel.js`, `duelStand`): he stands 1.3 m before his man. A man farther out than 8.6 m is followed only 35% of the way. When he sees his man come he keeps 0.95 m and what he needs to reach that speed backwards at 4.5 m/s² (at most 3.2 m). He gives no ground nearer to the rim than 1.5 m, or than 0.66 m from the man's middle; he begins to brake for that at 5.5 m/s². It only moves the place he goes to. It gives him no speed, and the bodies stop each other by the game's own contact. It is used by the bot that guards, and by the pull into place of a person's L2.
- **Ball away from a near man** (`duelShield`): from 1.7 m on, full at 1.0 m, and only for a man in front of him, the next bounce is planned up to 0.4 m farther back and 0.08 m farther out. He does not change hands by himself.
- Where the numbers come from: professional and college players brake at 3.3 to 4.5 m/s² on average and 7.7 to 8.1 at the peak (tables 4 and 5 of https://pmc.ncbi.nlm.nih.gov/articles/PMC12913331/, read through a tool that gives me its text, not checked against the papers it quotes). 4.5 and 5.5 are mine, chosen near those. **1.3 m, 0.95 m, 35%, 1.5 m, 0.4 m and 0.08 m are guesses,** tried on traces. I found no measured distance between guard and dribbler that I could read.
- For comparison, the game's guard speeds up and stops at 30 m/s² (`src/tuning.js:555`, `defAccel`). That is today's value; I did not change it.

## Questions 1, 2 and 4: who holds

One row is one attack to its end. by: the attacker 0.3 m nearer the rim than the guard and within 3.5 m; by25: for a quarter second or more; loose: the ball was lost at least once; taken: the guard got it. Then at the shot: the guard's distance (middle to middle, median), guard within 60 degrees of the line to the rim, the man's distance from the rim, guard nearer than 1.2 m. made: of all rounds. `off-`: my attacker against the bot that guards. `both-`: the same with both colours attacking in turn, all styles mixed. `def-…-l2`: a made-up person guards and holds L2 whenever near; `-own`: he uses L2 only against a slow man near his place and runs otherwise. `-bot`: the attacker is 26's simple bot; `-mix`: all styles.

```
                          n    by  by25 loose taken |   gap front rim m  <1.2 | made
both-b                  166   22%    5%   40%   11% |  1.66   86%  1.13    8% |  27%
both-b1                 159   10%    2%   56%   16% |  0.65  100%  1.68   99% |  15%
both-b1s                 80   14%    1%   18%    6% |  0.65   97%  1.25   99% |  38%
both-t                  179   19%    2%   41%   40% |  1.68   87%  1.11   10% |  20%
both-t1                 167    4%    1%   56%   37% |  0.65   99%  1.61  100% |  14%
both-t1s                 78   13%    6%   32%   13% |  0.65   98%  1.48   98% |  26%
def-b-l2-bot             83   16%    1%    4%    2% |  0.71   96%  1.21   93% |  54%
def-b-l2-mix             83   17%    8%   27%    8% |  1.06   83%  1.20   64% |  43%
def-b-own-mix            81   44%   25%   17%    4% |  1.70   51%  1.11   29% |  60%
def-b1-l2-bot            83   11%    1%    8%    5% |  0.77   92%  1.19   88% |  55%
def-b1-l2-mix            83   16%    4%   23%    4% |  1.13   90%  1.15   65% |  46%
def-b1s-own-mix          83   47%   33%    7%    1% |  1.49   54%  1.13   37% |  55%
def-t-l2-bot             84    4%    0%    1%    1% |  0.69   95%  1.22   92% |  58%
def-t-l2-mix             81   17%    7%   27%   12% |  1.09   78%  1.14   70% |  40%
def-t-own-mix            85   38%   24%   15%    8% |  0.99   61%  1.12   58% |  47%
def-t1-l2-bot            84    4%    1%    7%    6% |  0.71   92%  1.25   94% |  61%
def-t1-l2-mix            81   14%    9%   25%   14% |  1.05   75%  1.14   73% |  40%
def-t1s-own-mix          83   42%   23%   20%    7% |  1.05   59%  1.14   54% |  45%
off-b-chest              57   47%    0%    0%    0% |  1.75   77%  1.09    0% |  56%
off-b-feint              60   17%    0%   58%   15% |  1.76   96%  1.13    4% |  20%
off-b-hands              60   18%    2%   68%   22% |  1.67   80%  1.13    5% |  12%
off-b-plain              60   13%    0%   65%   22% |  1.62   90%  1.48    0% |  20%
off-b-runup              40   50%   38%   38%   25% |  1.84   50%  1.09   10% |  38%
off-b-stop               59   14%    2%   63%   19% |  1.67   91%  1.15    4% |  20%
off-b-walk               56   38%    0%    0%    0% |  1.71   95%  1.10    2% |  55%
off-b1-chest             55   20%    5%   75%   31% |  0.64  100%  1.18  100% |  22%
off-b1-feint             55    7%    2%   62%   18% |  0.64   96%  1.60  100% |  16%
off-b1-hands             57    7%    5%   70%   18% |  0.65  100%  1.41  100% |  14%
off-b1-plain             58   10%    3%   78%   16% |  0.65   95%  1.26  100% |  16%
off-b1-runup             37    0%    0%   38%   11% |  0.65  100%  1.94  100% |  19%
off-b1-stop              55    9%    7%   71%    9% |  0.66  100%  1.71  100% |   9%
off-b1-walk              55   15%    4%   35%   11% |  0.67   98%  1.17   98% |  25%
off-b1s-chest            35   37%    3%    6%    3% |  0.64  100%  1.14  100% |  23%
off-b1s-hands            33   21%    0%    9%    3% |  0.64  100%  1.41   97% |  39%
off-b1s-plain            35   23%    3%   29%   11% |  0.65   96%  1.34   93% |  20%
off-b1s-runup            24    4%    0%   21%   17% |  0.65  100%  1.90   95% |  17%
off-t-chest              57   35%    2%    0%    0% |  1.73   82%  1.09    0% |  54%
off-t-feint              66   17%    2%   67%   64% |  1.75  100%  1.13    0% |  11%
off-t-hands              64   16%    0%   62%   59% |  1.64   88%  1.13    4% |  12%
off-t-plain              64   11%    0%   58%   56% |  1.60   88%  1.61    4% |  16%
off-t-runup              40   28%   12%   40%   32% |  1.81  100%  1.27    0% |  28%
off-t-stop               63   17%    0%   59%   54% |  1.37   96%  1.18   23% |  19%
off-t-walk               56   23%    0%    0%    0% |  1.71   95%  1.10    2% |  55%
off-t0s-chest            39   26%    0%    0%    0% |  1.76   90%  1.09    0% |  67%
off-t0s-hands            35   37%    0%    0%    0% |  1.84   97%  1.17    3% |  49%
off-t0s-plain            35   20%    6%    0%    0% |  1.61   97%  1.48    3% |  37%
off-t0s-walk             36   33%    0%    0%    0% |  1.67   86%  1.31    6% |  42%
off-t1-chest             58    5%    0%   72%   41% |  0.64  100%  1.22  100% |  21%
off-t1-feint             58    7%    0%   55%   41% |  0.64   92%  1.51   96% |  12%
off-t1-hands             59    3%    0%   64%   46% |  0.65   96%  1.66  100% |  10%
off-t1-plain             62    5%    0%   66%   52% |  0.67   90%  1.20  100% |  10%
off-t1-runup             37    0%    0%   32%   22% |  0.66   92%  2.02   96% |  19%
off-t1-stop              57    9%    2%   63%   44% |  0.66   92%  1.71   96% |  12%
off-t1-walk              54   13%    4%   35%   11% |  0.65   95%  1.19  100% |  20%
off-t1s-chest            36   25%    0%    0%    0% |  0.64   92%  1.14  100% |  36%
off-t1s-feint            31    0%    0%   16%    0% |  0.63   97%  1.53   97% |  58%
off-t1s-hands            33   12%    3%   15%   15% |  0.64  100%  1.99  100% |  39%
off-t1s-plain            34   18%    3%   38%   21% |  0.66   91%  1.44   95% |  26%
off-t1s-runup            23    4%    4%   26%    9% |  0.67  100%  2.02   89% |  17%
off-t1s-stop             32    0%    0%   16%    3% |  0.65   97%  1.87  100% |  34%
off-t1s-walk             35   17%    3%   29%   11% |  0.66   96%  1.14  100% |  31%
```

How sure: a cell of 60 rounds is good to about 10 points either way, one of 35 to about 15. `off-` cells are one seed each. The `s` cells ran 200 s, the others 300 s.

## Question 3: run at him, pull back, shoot

The stick goes full at the rim, at 1.7 m from the guard as seen (or 3.4 m from the rim) full back for 0.45 s, then the shot. `near`: from the start, 1.7 m apart. `run`: he first goes out for 1 s, then comes at 4.2 to 4.4 m/s. Medians from the pull on: gap0 at the pull; speeds towards the rim then; most: widest gap within 1.5 s and when; wide: seconds more than 0.4 m wider than at the pull; the gap at the ask for the shot and at the let-go; cont: the contest the game itself counted; in: shots made of those pulled.
Guards that are bots: t, b, 0 and 1 without and with the rule, s as above. Guards that are made-up persons (all with today's guard): read (on his place, L2 near), late (sees 0.45 s late), back (0.9 m deeper), lean (0.8 m from him, no L2), step (steps up without L2 when he sees him slow down), hop (the same and jumps 0.3 s after the shot begins), calm (goes back only as fast as he sees the man come, no L2).
`wait02`, `08`, `12`: the shot 0.2, 0.8, 1.2 s after the pull instead of 0.45.

```
                             n  gap0  vman  vgrd |  most  at s  wide | ask s   gap let s   gap   rim | cont   in  lost touch
near-bot-b0                 30  0.80   2.6  -0.3 |  2.88   1.4   1.8 |  0.57  2.20  1.05  2.76   7.5 | 0.19 100%   0%  47%
near-bot-b1                 30  0.80   2.6  -0.4 |  2.29   1.4   1.9 |  0.57  1.82  1.05  2.17   7.5 | 0.31  87%   0%   0%
near-bot-b1s                25  0.82   2.5  -0.5 |  2.30   1.4   1.8 |  0.55  1.82  1.03  2.18   7.5 | 0.31  80%   0%   0%
near-bot-t0                 30  0.80   2.6  -0.3 |  2.96   1.4   1.8 |  0.57  2.33  1.05  2.87   7.5 | 0.12 100%   0%   0%
near-bot-t1                 30  0.80   2.6  -0.4 |  2.29   1.4   1.7 |  0.57  1.82  1.05  2.17   7.5 | 0.31  90%   0%   0%
near-bot-t1s                25  0.82   2.5  -0.5 |  2.32   1.4   1.7 |  0.55  1.84  1.03  2.22   7.5 | 0.30  88%   0%   0%
near-man-back               30  2.07   2.6   2.9 |  3.65   1.0   0.9 |  0.57  2.87  1.05  3.60   7.5 | 0.00 100%   0%   0%
near-man-calm               30  1.18   2.6   0.0 |  2.66   0.8   0.9 |  0.57  2.24  1.05  2.43   7.5 | 0.12 100%   0%  73%
near-man-hop                30  0.79   2.6  -0.2 |  3.44   1.4   1.8 |  0.57  2.85  1.05  3.42   7.5 | 0.00 100%   0%   3%
near-man-late               30  0.79   2.6  -0.2 |  3.58   1.1   1.6 |  0.57  2.45  1.05  3.56   7.5 | 0.00 100%   0% 100%
near-man-lean               30  0.64   0.5   0.5 |  4.36   1.0   1.8 |  0.57  3.39  1.05  4.34   8.4 | 0.00 100%   0%  97%
near-man-read               30  0.79   2.6  -0.2 |  3.48   1.0   1.6 |  0.57  2.85  1.05  3.45   7.5 | 0.00 100%   0%  97%
near-man-step               30  0.79   2.6  -0.2 |  3.44   1.0   1.6 |  0.57  2.85  1.05  3.38   7.5 | 0.00 100%   0%  97%
run-bot-b0                  24  1.35   4.2   4.8 |  2.70   0.8   1.0 |  0.81  2.71  1.22  2.31   5.0 | 0.00  71%   8%  46%
run-bot-b1                  29  1.03   4.3   4.6 |  2.51   0.8   1.5 |  0.72  2.35  1.21  2.20   5.7 | 0.30  76%   0%  14%
run-bot-b1s                 25  1.05   4.3   4.6 |  2.50   0.8   1.4 |  0.67  2.25  1.15  2.05   5.7 | 0.33  88%   0%   8%
run-bot-t0                  14  1.10   4.4   5.5 |  3.14   0.9   1.5 |  0.61  2.74  1.09  2.76   5.9 | 0.06  79%   7%   7%
run-bot-t1                  29  1.08   4.3   4.6 |  2.51   0.8   1.4 |  0.72  2.36  1.21  2.01   5.7 | 0.30  72%   0%  10%
run-bot-t1s                 24  1.09   4.3   4.6 |  2.52   0.9   1.2 |  0.68  2.23  1.16  1.99   5.3 | 0.37  75%   0%   8%
run-man-back                16  1.14   4.4   4.5 |  1.20   0.2   0.0 |  0.87  0.68  1.24  0.67   0.8 | 0.29  50%  31%  69%
run-man-calm                21  0.75   3.7   3.6 |  2.29   0.9   1.3 |  0.65  1.97  1.13  2.10   6.2 | 0.16  86%   0%  67%
run-man-hop                 14  1.12   4.2   4.4 |  1.76   0.9   0.5 |  0.78  0.76  1.27  1.21   5.0 | 0.11  71%   7%  79%
run-man-late                15  1.21   4.3   4.2 |  1.24   0.0   0.0 |  1.03  0.64  1.39  0.78   0.9 | 0.32  93%   0% 100%
run-man-lean                19  0.69   5.3   5.7 |  2.03   0.9   0.8 |  0.83  1.23  1.32  1.19   2.2 | 0.01  42%  26%  84%
run-man-read                13  1.13   4.3   4.4 |  1.53   0.9   0.4 |  0.78  0.77  1.15  1.54   5.0 | 0.04  69%   8%  92%
run-man-step                14  1.12   4.2   4.4 |  1.45   1.1   0.8 |  0.78  0.76  1.21  1.22   5.0 | 0.04  71%   7%  93%
wait02-bot-t1               24  1.07   4.3   4.6 |  2.20   0.7   0.8 |  0.52  1.35  1.00  1.25   5.3 | 0.64  50%   0%  50%
wait08-bot-t1               25  1.07   4.3   4.5 |  2.57   0.9   1.3 |  0.92  2.50  1.40  1.81   6.2 | 0.29  84%   0%   0%
wait12-bot-t1               25  1.07   4.3   4.5 |  2.68   0.9   1.2 |  1.45  1.61  1.93  1.05   6.2 | 0.67  44%   0%   8%
```

- After a run-up the persons' gaps at the let-go are smaller than from the start: 1.2 to 1.5 m (read, step, hop), 2.1 m (calm). late and back shot at the rim (0.8 to 0.9 m from it).
- In most `run-man` rows less than half of the 30 rounds came to a pull (13 to 16 of 30; lean 19, calm 21): the ball was lost or the man was past first. n is what was pulled.
- The shooter lets go in the middle of the green every time. "in" is therefore high, and only compares the rows.

## Question 5: into the stance and out of it, a person's stick (`change.js`; full output in change-t.txt, change-b.txt, with `ease` in the files so named)

| | today's guard | way (b) |
|---|---|---|
| out of L2, stick full: first metre | 0.25 to 0.26 s | the same |
| 3 m/s / 6.3 m/s after | 0.10 / 0.21 to 0.23 s, every direction | the same |
| speed the wrong way before that | none | none |
| most an arm or leg joint moved in one step (1/120 s) seen from his body | 0.28 m to the rim, 0.14 across | 0.19, 0.14 |
| the same with `ease` | 0.11, 0.10 | 0.12, 0.13 |
| running at his man, L2 pressed 1.2 m before his place | stands after 0.52 s | 0.52 s |
| coming from the side at 6.2 to 6.9 m/s, L2 pressed, stick let go | chest to him 0.25 s, stands 0.76 s, 1.6 m to the side of the line | 0.17 s, 0.68 s, 1.0 m |
| man runs from beside him, he sees it 0.25 s later and runs for the line, in front again before the rim | 36 of 36, after 0.42 to 1.17 s | 2 of 36, after 2.1 s |

The last row: six starts of 6 rounds each: from the stance and from standing up, the guard half a metre ahead, level, half a metre behind. In way (b) his own running has him there. He reaches 3 m/s about 0.8 to 0.9 s after his man starts, today's guard after 0.3 to 0.4 s; from then on he runs 4 to 5 m/s, about as fast as his man, and does not make up the 1 to 2 m (change-t.txt, change-b.txt, first lines: man to rim / guard to rim / gap / guard's speed, every 0.1 s). The man runs straight and is not told that a guard comes. My first run of this test put way (b)'s guard down with his feet left behind, and he stepped the wrong way; that is mended here, and the numbers are from the mended test.

## The look

One drive filmed with t, b and t1s, ten pictures each, from behind the attacker (`film.js`). Near his man t and b are the same picture: legs wide apart in the stance, then he turns his hips and runs with his back half to the attacker. t1s ends with chest and shoulder against the attacker instead of 1.7 m away. I saw no limb out of place in the 30 pictures. One drive each, one style: little to go by.

## The page

- Tried in Chromium without WebRTC, as claude.ai serves it, a made-up pad (`try-page.js`, `try-play.js`, `try-cam.js`). **Not opened on claude.ai itself, not tried with a real pad.** Every button, pad button and key was pressed and read back; each letter sets its own switches and takes them off again.
- Zoom at 1280 x 644, read from the picture (how tall blue is): game view 80 pixels; one press up 84, 88, 93 in the next three pictures, one press down back to 80; from 38 to 154 between the ends. Lower view 127 at 13 m (it now starts at 10.5 m); 72 to 214. At an end the page says so. It stayed over two rounds.
- The first page had a floor of 5.5 m under the distance, so that zooming in did nothing.
- 14 s of play each in the game view (K, L) and the lower view (J): no man was outside the free part between the bars. The lower view stood still in 12 of 14 seconds. The game view goes along with play.
- Saved logs: one of each letter, 14 s, played again with `node tools/buglog.js LOG --replay` **in the patched copy, not in plain main**: largest difference 0.05 cm, 0 events missing, 0 wrong steps, the state at the checkpoint the same to the last digit. **The tool still prints "REPLAY DOES NOT MATCH",** because 36 random draws are not in the file. My guess is that they come from figures built again after a restart. A log is about 13.7 MB for two minutes. Saving through claude.ai's own `downloads` was only tried with a stand-in for it.

## Not checked

- A real person on either side. Everything above is sticks I or 26's checker made up.
- Other builds than the page's; fouls; more than two men; way (b) with a mended recovery.
- The attacker's contact with a guard's chest: whether the push is a foul.
- The rule, the ball switch and the arm switch one by one for way (b); the arm switch was not measured apart from the ball switch in the rounds.
- The numbers of the rule were not searched for the best ones.

I read `work/30-researcher/READ-THIS-FIRST.md` on CJ's word, and the brief again after it was changed. Of the files I was to keep away from I opened none.

## The letters

J is today's guard (t). K is way (b). J and K were drawn by lot. L is today's guard with the rule, the ball kept away from a near man, and the slower arms (t1s). L came later and is marked as new on the page.
