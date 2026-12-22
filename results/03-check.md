Setup took 1 minutes before checking began; the check took 25.

1. It does what it promises: at a check ball the bot now looks first, about 0.4 s, and judges his man from where he stands now. Before, he took him to be metres away at nearly every check.
2. The shot thrown up at once with a man right on him is almost gone: 525 of 689 checks before, 5 of 794 now (2v2, ten games each).
3. But he still shoots a three within 1 s at about half of the checks between bots (402 of 794), mostly with a hand up. His man backs off while he looks, and he takes that shot knowing where the man is.
4. If you stand still right in front of him in 2v2, he goes past you, and the second defender blocks his dunk: at 53 of 240 checks, about one in five. That is over the task's own stop line of one in ten. Between bots it is about one in eighty.
5. Bots score far more: about 155 points a game became about 195 (2v2 and 1v1). All of that comes from the possessions that start with a check. 5v5 did not change at all.

*Added after reading the Results: lines 3 and 4 are true for the average of both teams and for the blue bot. For the red bot, the one you play against, they miss the main thing: he still shoots over you at every check. See "Against the Results" at the end.*

# 03: M183 (`placeSee`), build 20549b1

Studied: the build at 20549b1b0d3a47af1e2e65e0c0076827eb0fa5cb and its parent b578edc. Main was at eab1949 when I cloned it; I read none of its other files. Everything was run headless on seeds 111 to 120, 121 to 124, 201, 202, 211, 212, 221 and 222, none of them the builder's. Not done: nobody held a real pad; the "person" is a pad with nothing pressed, or scripted presses. `npm run check` was not run whole, only its regression part.

## Verdict on the "Passes if": met, with a warning

| What was asked | Verdict | What I ran |
|---|---|---|
| He judges his man where he now stands, a reaction and a decision late | met | games.js, staged.js: tables 1 and 3 |
| No shot over a man in front of him because he took him to be far away, at once | met | in 2v2 and 1v1 games with it on he never took his man to be over 0.5 m further off than he was (0 of 1,276 checks; off: 671 of 1,122) |
| ... or a second later | met for that cause | shots within 3 s with a man inside 1.5 m: 535 to 52 (2v2), 376 to 52 (1v1). Shots with a contest of 0.3 or more fell much less: 637 to 567, 398 to 363 |
| Not a pause added; early shots not barred | met | first decision 0.38 s median, 0.44 s at the 95% mark; when open, or 2 m off in 1v1, he shoots at once after it |
| Switch off equals the old game | met | `node tools/regression.js --node --set placeSee=0` against the parent's baseline: same. 2v2 seed 111 with it off, and the parent commit: the same game to the last number |
| A person with the ball unchanged | met | person.js: 12 checks in a row handed to a scripted person, seeds 221 and 222, 1v1 and 2v2: identical at every step, on and off |
| Stop condition: stands still longer than reaction plus decision | not hit | he acts 0.45 s after the check in the middle case, 0.56 s at most; the decision itself is inside about 0.44 s, the rest is the start of the shot |
| Stop condition: shots over a man in 3 s do not fall | not hit | see above |
| Stop condition: blocked dunks at one check in ten | HIT with a still person in 2v2, not hit between bots | table 3 |

## Findings, the worst first

1. **Blocked dunks against a person who stands still, 2v2.** Command: `node staged.js ../../../at-M183 2 <201|202> 1 <gap> 60 <out>`. Person at 1.3 m (where the game itself puts him): 32 of 120 checks end in a blocked dunk within 3 s, off 2 of 83. At 1.0 m: 21 of 120, off 0 of 92. At 2.0 m: 4 of 120, off 0 of 88. At 1.0 and 1.3 m it was always the second defender, away2. At 1.3 m his points a check fell from 2.06 to 1.18. In 1v1, with no second defender, it is 1 of 120 at 1.0 m and 0 of 120 at 1.3 m. Limit: a person who really guards will not stand still, so your own rate may be lower.
2. **The quick three is still there at half the checks between bots.** 2v2: 402 of 794 checks have a three within 1 s (off 599 of 689); 1v1: 231 of 482 (off 391 of 433). At the release the nearest man is 1.75 m off on average and the contest is 0.45 (off: 1.11 m, 0.63). Only 16 of the 402 were open (contest under 0.1). They go in 49% of the time (off 30%), and the game's own chance for them is 0.48 (off 0.30), so for a bot it is a good shot. To an eye it can still look like a three with a hand up soon after the check.
3. **Scoring between bots goes up by about a quarter.** Points a possession 1.27 to 1.65 in 2v2, 1.28 to 1.64 in 1v1; the games' ranges do not overlap. The reason: points on a possession that starts with a check rose from 1.09 to 1.64 (2v2) and 1.07 to 1.59 (1v1). The points from everything else did not rise (78.5 to 64.8 a game, 79.8 to 70.8), partly because more baskets mean more checks and fewer live rebounds.
4. **He walks into his man while he looks.** With it on he holds the ball and steps 0.37 m toward the rim (median) before he acts. With a still person at 1.0 m the gap goes to 0.6 or 0.7 m and the bodies touch in the picture (strips/size2-gap1.0-check2-on.jpg, 0.2 to 0.4 s). It is the same squaring up as after a catch (src/bot.js, `seeBall`, the M145 line with `catchDribbleStick`), not new code, but it now shows at almost every check. So "stands still" is not quite what is seen.
5. **His read is a little too near, never too far.** At 370 of 794 checks he is over 0.5 m off where the man is at that moment, because the man backs off during the look (really 1.48 m, taken as 0.93 m on average). Against where the man was one look earlier he is off by over 0.5 m at 47 of 794 (2v2) and 8 of 482 (1v1), worst 0.92 m. 54 of those 55 are too near. My guess: the bot carries the man's early movement forward, and the man has turned round by then. With a still person: 0 of 720.
6. **An old freeze, not from M183: a game can stop for good at the free-throw line.** Only with fouls called (off by default). 1v1, fouls on, seed 121, switch off: at 1146.68 s the shooter gets the ball and never shoots; still there at 2400 s. The parent commit does the same (`node stuck.js ../../../before 121 x 1300`). Cause: he was fouled just as he began a layup; the old shot plan stays in `this.shot`, and `freeThrow` (src/bot.js, from line 1421) waits on it for ever. M183 does not touch it, so it can happen with the switch on too, though I did not see it there.
7. **A line outside the task's Area changed**: src/bugroots.js, `reaches` lost its `1`. It is the generated list for the bug log. I saw no effect on play; I did not look for the reason.

## What else changed (counts that moved by more than a quarter)

| What | Off to on | Reason |
|---|---|---|
| Passes, 2v2 | 32.7 to 53.4 a game | He passes from the check instead of shooting: a first pass within 3 s goes from 6.1 to 22.5 a game, most of the rise |
| Points, 2v2 / 1v1 | +27% / +26% | Finding 3 |
| Turnovers 1v1, steals 1v1 | 9.0 to 5.7, 5.3 to 3.2 a game | Not found. Few a game, and the games' ranges overlap. 2v2 falls by just under a quarter |
| Set shots, 1v1 | 3.7 to 9.5 a game | None within 3 s of a check; over half are under 1.5 m from the rim. Not found why |
| Blocked layups, 1v1 | 0.8 to 2.2 a game | More layups after a check (2 to 29 in six games) explain a part at most. Small counts |
| Blocked dunks, 1v1 | 2.5 to 1.2 a game | Not found; small counts |
| Free throws, 1v1, fouls on | 374 to 167 in four games | Fewer instant shots with a man on him to be fouled on (shots within 1 s 445 to 194); this reason is a guess. One of the four games with it off is the frozen one |

**Free throws themselves (Spec 2):** nothing changes in what the shooter does. He starts his shot 0.72 s after he gets the ball, off and on. `freeThrow` never reads the memory that M183 empties.

**5v5, full court, seeds 111 to 114:** off and on are the same game to the last number. The only check is the opening ball, and nothing is remembered yet.

## Table 1: after a check ball (holds up)

Ten games of 2v2 (seeds 111 to 120) and six of 1v1 (111 to 116), half court, 10 minutes, IQ 100, `explore` 0. "On him" = nearest defender within 1.5 m at the release.

| | 2v2 off | 2v2 on | 1v1 off | 1v1 on |
|---|---|---|---|---|
| Checks | 689 | 794 | 433 | 482 |
| Man misjudged by over 0.5 m, against now | 672 | 370 | 426 | 195 |
| The same, against one look ago | 661 | 47 | 423 | 8 |
| First decision, s, median / 95% | 0.00 / 0.39 | 0.38 / 0.44 | 0.00 / 0.00 | 0.38 / 0.44 |
| First choice: shoot / attack a spot / drive / pass | 599 / 50 / 29 / 11 | 403 / 391 / 0 / 0 | 388 / 28 / 17 / 0 | 231 / 251 / 0 / 0 |
| Holds the ball till he acts, s, median / 95% / most | 0.01 / 0.48 / 0.56 | 0.45 / 0.55 / 0.56 | 0.01 / 0.01 / 0.55 | 0.44 / 0.55 / 0.56 |
| Shots within 1 s / went in | 599 / 179 | 402 / 197 | 391 / 108 | 231 / 115 |
| ... jump shots: nearest man, m / contest | 1.11 / 0.63 | 1.75 / 0.45 | 1.04 / 0.66 | 1.68 / 0.46 |
| ... with a man on him | 525 | 5 | 372 | 1 |
| Shots within 3 s / went in | 663 / 213 | 720 / 375 | 403 / 114 | 438 / 225 |
| ... jump shots: nearest man, m / contest | 1.18 / 0.61 | 1.84 / 0.40 | 1.05 / 0.65 | 1.68 / 0.43 |
| Points a check possession | 1.09 | 1.64 | 1.07 | 1.59 |

The first thing in those 3 s, one a check:

| | 2v2 off | 2v2 on | 1v1 off | 1v1 on |
|---|---|---|---|---|
| Jump shot, a man on him | 531 | 38 | 376 | 52 |
| Jump shot, nobody within 1.5 m | 84 | 508 | 25 | 356 |
| Pass | 61 | 225 | 0 | 0 |
| Drive (1.5 m nearer the rim, no shot yet) | 6 | 9 | 24 | 32 |
| Layup | 0 | 6 | 2 | 29 |
| Dunk | 1 | 5 | 0 | 1 |
| Lost | 6 | 1 | 1 | 9 |
| None of these | 0 | 2 | 5 | 3 |
| All dunks in 3 s: made / blocked / tried | 1 / 1 / 2 | 4 / 10 / 14 | 0 / 0 / 0 | 1 / 0 / 1 |
| All shots blocked in 3 s | 1 | 11 | 1 | 1 |

## Table 2: a whole game, both teams together, averages (holds up; the small counts with a warning)

| | 2v2 off | 2v2 on | 1v1 off | 1v1 on |
|---|---|---|---|---|
| Points | 153.9 | 195.3 | 157.3 | 198.7 |
| Points a possession (lowest to highest game) | 1.27 (1.14 to 1.45) | 1.65 (1.48 to 1.85) | 1.28 (1.14 to 1.37) | 1.64 (1.55 to 1.78) |
| Passes | 32.7 | 53.4 | 0 | 0 |
| Steals / turnovers | 5.7 / 11.2 | 4.3 / 8.6 | 5.3 / 9.0 | 3.2 / 5.7 |
| Threes made / tried | 41.7 / 97.3 | 55.9 / 94.7 | 34.3 / 92.2 | 47.7 / 87.8 |
| Jump shots made / blocked / tried | 46.8 / 0.7 / 105.7 | 60.2 / 0.9 / 103.4 | 40.0 / 0.5 / 102.3 | 53.2 / 0.3 / 98.8 |
| Set shots | 0.7 / 0.3 / 3.0 | 0.4 / 0.3 / 1.3 | 1.0 / 0.7 / 3.7 | 2.0 / 1.8 / 9.5 |
| Layups | 3.1 / 1.3 / 9.2 | 3.6 / 1.5 / 9.8 | 8.0 / 0.8 / 17.3 | 9.3 / 2.2 / 21.8 |
| Dunks | 5.4 / 4.5 / 11.9 | 4.9 / 4.3 / 10.9 | 11.7 / 2.5 / 14.3 | 10.5 / 1.2 / 11.7 |

## Table 3: a person stands still in front of him (holds up with a warning: he does not guard)

Two seeds each; only checks handed to the bot are counted.

| | Checks off / on | Misjudged by over 0.5 m off / on | Jump shots within 1 s off / on | Dunks blocked in 3 s off / on | Points a check off / on |
|---|---|---|---|---|---|
| 2v2, 1.0 m | 92 / 120 | 71 / 0 | 65 / 0 | 0 / 21 | 1.72 / 1.28 |
| 2v2, 1.3 m | 83 / 120 | 63 / 0 | 59 / 0 | 2 / 32 | 2.06 / 1.18 |
| 2v2, 2.0 m | 88 / 120 | 65 / 0 | 65 / 27 | 0 / 4 | 2.00 / 1.74 |
| 1v1, 1.0 m | 112 / 120 | 105 / 0 | 17 / 0 | 0 / 1 | 1.97 / 1.95 |
| 1v1, 1.3 m | 104 / 120 | 95 / 0 | 20 / 0 | 0 / 0 | 2.10 / 1.95 |
| 1v1, 2.0 m | 82 / 120 | 60 / 0 | 66 / 119 | 0 / 0 | 2.38 / 2.37 |

## The strips, looked at

`work/03-checker/strips/`, drawn by the game itself. Each check is played twice from the same game: `-off` and `-on`. Six were handed to the bot: gap 1.0 m checks 2, 4, 5 (seed 211), and gap 2.0 m checks 2, 4, 6 (seed 212).

- 1.0 m, checks 2 and 5. Off: he is in the air with the ball within 0.2 to 0.4 s, the man's hand in front of him. On: he looks, steps into the man, dribbles round him and goes to the rim; one ends in a blocked dunk, one in a missed layup.
- 1.0 m, check 4. Off: he starts to dribble at once. On: the same drive, about 0.4 s later. Both end in a missed jump shot.
- 2.0 m, checks 2 and 4. Off: up at once. On: he looks, steps in to 1.7 m, and is in the air by 0.6 s. Still a quick shot, but at a man really 1.7 m away.
- 2.0 m, check 6: off and on are the same: he waited and passed in both.
- The other checks in the folder went to the person with the ball: he looks the same in both.

## Against the Results (added after reading them; nothing above was changed but the pointer under the five lines)

**Where I was wrong.** My person was Red 1, so the bot with the ball was Blue's. You are Blue 1, so your opponent is Red's bot, and the two behave very differently. The builder tested that side; I had not. I ran it afterwards (`PERSON=blue node staged.js ...`, raw records in `work/03-checker/blue/`):

| Person is Blue 1, Red's bot has the ball | Checks off / on | Misjudged by over 0.5 m off / on | Checks where his first act within 3 s is a jump shot with the person inside 1.5 m, off / on | Contest at shots within 1 s off / on | Dunks blocked off / on |
|---|---|---|---|---|---|
| 2v2, 1.0 m | 87 / 118 | 63 / 0 | 66 / 118 | 0.31 / 0.31 | 1 / 0 |
| 2v2, 1.3 m | 89 / 118 | 68 / 0 | 71 / 118 | 0.29 / 0.31 | 2 / 0 |
| 1v1, 1.0 m | 85 / 118 | 63 / 0 | 65 / 118 | 0.31 / 0.31 | 0 / 0 |
| 1v1, 1.3 m | 81 / 118 | 60 / 0 | 64 / 118 | 0.29 / 0.31 | 0 / 0 |

At 2.0 m he also chooses to shoot at every check (118 of 118, 2v2 and 1v1), at 1.6 m from the person.

- **With the switch on, Red's bot shoots a jump shot over you at every check ball: 472 of 472.** He knows you are there and shoots about 0.9 s after the check instead of 0.5 s. He shoots over a still person more often than before, not less (off: 266 of 342).
- **So the stop condition "shots over a man in the first 3 s do not fall" IS hit for a person playing Blue.** I wrote "not hit" above, from bots and from a person on Red's side. The builder is right.
- **The average over both teams hid the same split between bots.** With it on, in 2v2, Red's bot shoots within 1 s at 399 of 412 checks and Blue's at 3 of 382 (off: 308 of 321 and 291 of 368). In 1v1: 231 of 248 against 0 of 234. My "about half of the checks" is really nearly all of Red's and hardly any of Blue's.
- **My blocked dunks (53 of 240) are Blue's bot against a person on Red.** With you as Blue 1 it is 0 of 236. It matters for a person on Red's side, such as an online friend, and not for your usual game.

**The verdict after this:** the first half of the "Passes if" is met: he judges his man where he stands. The second half is met only as it is worded: he no longer shoots *because he took him to be far away*. What you were told to expect, "no more instant three with your hand in his face", is not met against Red's bot. I would call the task partly met.

| The Results say | Do I agree |
|---|---|
| Switch off equals the old baseline | Yes, run again, plus one whole game equal to the parent commit |
| Misjudged 36 to 13, none left unexplained | Yes on the direction. I have 672 of 689 to 370 of 794. Against one look earlier I still have 47 left (6%), where they have 0; they count by how far the man moved, I count by where he was |
| The reason for those: the guard steps toward the bot first and the bot carries that on | It fits my numbers: 54 of my 55 are too near. My guess in finding 5 was the same |
| With a person in front, he shoots 12 of 12 | Yes: 472 of 472 |
| Contested shots between bots fall much in 2v2, little in 1v1 | Yes: contest 0.4 or more within 3 s went from 624 to 461 in 2v2 (91 to 58 per 100 checks) and 399 to 345 in 1v1 (92 to 72 per 100) |
| No blocked dunks in 207 checks | Not quite, over more games: 10 blocked in 794 checks in 2v2, 0 in 482 in 1v1. Still far under one in ten |
| He never stands still past his reaction and decision time | Yes |
| He steps about 0.4 m toward the rim while he looks | Yes, 0.37 m |
| Free throws themselves are the same | Yes for the time to the shot. I did not check their point that play parts some seconds after one |
| A person with the ball: not measured apart | Measured here: identical |
| One game a side, so no spread | Filled in here. What they do not say, and could hardly see from one game: scoring between bots rises by about a quarter (finding 3) |

**Not found:** why Red's bot and Blue's bot choose so differently at the same spot. I only counted that they do. The builder names it too, without a cause.
