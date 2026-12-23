# 23 data: a ball with a say, on Trial A2's man

For CJ, in five lines:
1. The page is here, private to you: https://claude.ai/artifact/37LFBcJE8vAfQqEE64HcFk ("Ball trial E and F"). Keys, pad, a button to change hands.
2. A real player's hand is never under a ball it holds up without letting it rise, and never lets it go down and up again in one touch. In Ball trial C the hand would have to pull the ball 23% of the time in the hand. In the new hand it is 0 to 1%; in the real player 4%.
3. D's double dribbles: 11% of all its touches, 32% in quick side to side. The new man: none in 2,723 touches of the fixed cases.
4. With hidden help on, the ball got away once in 360 fixed tries, and once in 64 minutes of a wild stick. With it off, about 2 to 3 times a minute on the wild stick.
5. Not better than C: palm further off the ball, ball in a leg more often, trunk bends more, more flights helped in side to side. Nobody has steered this page with a real pad; I did it with real keys and a made-up pad only.

Written by the researcher, 23 December 2026 by this machine's clock. Which letter is which version is not in this file on purpose; it is in 23-conclusion.md, and it can be read out of the page's own code and of the command that built it. "Version a" leans, "version b" waits.

## What was used, and what I saw that I should not have

- Commits: main `7715f6d` (`src/dribble.js`, `src/ball.js`, `src/handling.js`, `src/tuning.js`, `docs/ball-physics.md`), `motion-oneshot` `2e70826` (`tools/mocap/`, `tools/motion-oneshot/`). Nothing in the game was changed.
- Recordings: BallPlay-M (SkillMimic, Apache 2.0), 112 clips; CMU, 80 clips; ACCAD through A2's pool (CC BY 3.0). None is in the repo as recorded; the page holds cut pieces, as A2's did.
- By accident: five commit titles of the lab branch (that topic 23 was put up, that 18 to 20 had been read, the name of brief 22, 20-checker done, 22 taken), and the file names in `results/` and `work/`. Also two scripts of the checker of 19 (`steer.js`, `more.js`), which the brief does not list. I used none of their numbers.
- Scripts and raw tables: `work/23-researcher/`. The files named below are there.

## 1. What a real hand does (`real-hand.py`, `real-hand.txt`)

BallPlay-M, 16 whole touches, one player. Low / middle / high tenth, or middle.

| | moving over 1.5 m/s | slower |
|---|---|---|
| on the ball, s | 0.50 / 0.67 / 0.68 | 0.45 / 0.48 / 0.59 |
| caught at, rising at | 0.72 m, 2.86 m/s | 0.40 m, 2.16 m/s |
| highest | 1.20 m, 0.10 under the shoulder | 0.69 m |
| let go at, going down at | 0.69 m, 4.46 m/s | 0.28 m, 3.18 m/s |

- Where the hand is while the ball rises: outer side (0.74 of the way out), a little behind, about level with the ball's middle. Going down it comes over the top (0.57 of the way up, 0.95 at the high end).
- It lifts the ball at 2.2 m/s² in the middle and 7 at the high end, and pushes down at 5.4 and 16.
- It goes round the ball at 213 degrees a second in the middle, 494 at the high end.
- **The measures on the real player:** a pull (the push points more than 90° from the way the palm faces, and is over 4 m/s²) 4% of the time (1% slow, 8% moving); down and up again in one touch 0 of 16; hand under the middle while the ball does not rise 0%; longest near stillness 0.13 s. So these measures let a real dribble pass.
- How sure: one player, 16 touches. The ball's path is taken from the recording and made smooth; pushes come from its second change, so single high values are uncertain.

**The rules' words**
- NBA rule 4 (official.nba.com/rule-no-4-definitions): a dribble ends when he touches the ball with both hands or lets it come to rest. The gather is a "hand under the ball" that "brings it to a pause".
- NBA rule 10 II(d), read on en.wikipedia.org/wiki/Carrying_(basketball), not on the NBA's own page: a dribbler "may not put any part of his hand under the ball and (1) carry it from one point to another".
- FIBA 2024, 24.1.2 (assets.fiba.basketball, official rules 2024): "the player may not place any part of the hand under the ball and carry it from one point to another". 24.2: no second dribble after the first has ended.

## 2. The new hand (`hand.js`)

- In the hand the ball falls freely, and a push is added. The push may point only away from the palm, within 72° of the way it faces. It lifts at most 5 m/s² (the ball still falls at 4.8). Once the ball goes down there is no push up at all.
- The palm goes round the ball at most 20 rad/s (1,146 degrees a second). **That is faster than the real player's high tenth, 494.** With 16 it lost the ball a little more often in one test; I did not try 9.
- Let go: the ball flies with the speed it has. It hits the floor with a bounce of 0.8.
- Before letting go he tries a few heights, times and places against where his body, feet and arm will be if the piece plays on.
- If his own hand cannot reach it, the other hand may take it. That is 1 flight in 14 on the wild stick.
- The trunk may bend up to 46° to reach (C: 35).
- **Hidden help:** only if the ball would come up more than 0.30 m beyond his arm. At the floor up to 1 m/s sideways, on its way up at most 30 m/s². If it is as good as lost (0.7 m too far, second bounce, 0.7 s loose), up to 90 m/s².

The man himself is A2's with one new cost and 7 more pieces (52.5 s) of real dribbling. With A2's pool and no ball near he is A2 in every joint (`same3.js`: 355,644 joints, largest difference 0).

## 3. Double dribbles in D (`double-d.js`, `double-d.txt`)

- 11% of 706 touches: the ball goes down in the hand and comes up again without the floor. C: 2% of 773.
- By case: side to side 0.45 and 0.8 s 32% each, let go 12%, W then S 9%, W then A 8%, run 1%, standing 0.
- By length: held over 0.85 s 5 of 6; 0.6 to 0.85 s 37 of 62; shorter 33 of 638. Longest hold 0.93 s.
- What happens there: the search changes to another piece while the ball is in the hand, and the ball follows the hand of the new piece (the file lists the pieces for each one).
- It is not two hands: the free hand is within 0.25 m of the ball 3% of the time (C 5%).
- The hand pulls 39% of the time in D (C 19% in the same cases).

## 4. What makes D twitchy (`twitch.js`, `twitch.txt`, `pools.js`, `pools.txt`)

- In quick sticks D plays CMU 06_13, a player's own dribbling on the spot, about half of the time (45 to 52%).
- His hips go the new way after 0.13 / 0.27 / 0.34 s at a throw every 0.3 / 0.6 / 0.8 s. A2: 0.17 / 0.32 / 0.41.
- At 0.45 s A2's hips answered 30 of 60 throws at all, D's 50.
- The ball is in the air only 0.20 to 0.25 s.
- **Brought over:** 06_13 and six pieces of BallPlay-M (`pool3.js`). At 0.45 s, throws answered 32 to 57 of 64. At 0.3 s, 51 down to 36 of 64. At 0.6 and 0.8 s the same or a little sooner. Poor joins in side to side 42 to 32% and 34 to 25%. Starts and cuts unchanged, but a start straight back (S) goes from 0.14 / 0.40 to 0.34 / 0.76 s to 1.5 / 3.5 m/s.

## 5. Beside Ball trial C (`count.js`; `numbers.txt`, `numbers-nohelp.txt`)

All fixed cases; C 120 tries, a and b 180 each. "Lost": 2.2 m off, or 1.6 s loose.

| | C | a | b |
|---|---|---|---|
| lost | 0 | 1 | 0 |
| flights helped by over 2 cm | 2.2% | 5.2% | 4.7% |
| the same, side to side only (range) | 4 to 8% | 8 to 14% | 5 to 16% |
| help in the middle, cm | 14 | 10 | 13 |
| the hand would have to pull | 23% | 1% | 0% |
| down and up again in the hand | 3% (9 to 11% in three of four side cases) | 0 | 0 |
| in the hand, s, middle / 90% / most | 0.36 / 0.53 / 0.71 | 0.43 / 0.57 / 0.79 | 0.43 / 0.56 / 0.77 |
| of all time in the hand | 56% | 62% | 61% |
| jump of the ball's speed at letting go, middle / most, m/s | 0.7 / 15.6 | 0.3 / 0.5 | 0.3 / 0.5 |
| palm off the ball, cm, middle / 95 / 99% / most | 0 / 0.4 / 1.2 / 8.0 | 0.8 / 3.0 / 4.2 / 12.5 | 0.8 / 3.0 / 4.1 / 17.8 |
| arm jerks, m/s in one step, 99% / most | 7.3 / 15.4 | 5.7 / 21.1 | 5.7 / 12.5 |
| ball in a leg, of the time | 0.2% | 1.3% | 1.1% |

Under way, s to 1.5 / 3.5 m/s the new way:

| | C | a | b |
|---|---|---|---|
| starts, 8 ways | 0.23 / 0.58 | 0.27 / 0.64 | 0.23 / 0.65 |
| run, then right | 0.34 / 0.81 | 0.20 / 0.62 | 0.20 / 0.59 |
| run, then left | 0.21 / 0.57 | 0.21 / 0.62 | 0.22 / 0.57 |
| run, thrown right back | 1.02 / 1.40 | 0.93 / 1.38 | 0.79 / 1.27 |

Standing, half stick and a steady run: no ball lost, 0 to 1% helped, no pull, in all of a and b. C pulls 4, 25 and 11%.

**Side to side, throws his hips answered at all** (`answer.js`, `answer.txt`; 240 throws every 0.45 s; standing and jogging):

| | C | new hand, ball has no say | a | b |
|---|---|---|---|---|
| all | 184 | 202 | 197 | 163 |
| thrown with the ball on its way | 103 of 138 | 122 of 147 | 109 of 137 | 91 of 151 |
| those: hips go, middle, s | 0.13 | 0.24 | 0.28 | 0.29 |
| those: head and trunk go, middle, s | 0.08 | 0.15 | 0.11 | 0.10 |

At 0.8 s nearly all are answered by everyone (C 140 of 144, a 138, b 141).

**Trunk and height of the ball** (`tops.js`, `tops.txt`). In a run the ball gets to 1.12 m in the middle and 1.24 at most (C 1.10 and 1.15; the real player 1.20). The trunk's extra bend at the high tenth: standing 18° (C 10), run 20 (C 12), side to side 29 to 40 (C 7 to 12).

**Hand change by the button** (`cross.js`, `cross.txt`), from press to the other hand having it, middle / most:

| | C | a | b |
|---|---|---|---|
| standing | 0.62 / 0.87 | 0.78 / 1.14 | 0.88 / 1.24 |
| run | 0.83 / 1.27 | 0.73 / 1.13 | 0.82 / 1.02 |
| run with a cut right | 0.78 / 1.61 | 1.06 / 1.40 | 0.79 / 1.37 |
| run with a cut left | 0.77 / 1.48 | 0.87 / 1.36 | 0.86 / 1.53 |
| side to side 0.8 s, 4 presses in a row: done | 59 of 64 | 46 | 44 |

No ball lost there. With a cut, 1.5 m/s the new way after 0.14 to 0.16 s in C, 0.16 to 0.20 in ours. In side to side the ball also changed hands without being asked 12 times in a, 3 in b (5 counted in C).

## 6. Help off, on a wild stick (`fuzz.js`, `sweep.sh`, `fuzz.txt`)

A made-up stick: runs, cuts, thrown right back, side to side every 0.3 to 0.9 s, half stick, let go. 16 minutes for each line.

| | lost | helped flights |
|---|---|---|
| C, its help on | 0 | 4.0% |
| a, help on | 0 | 13.1% |
| b, help on | 0 | 13.2% |
| a, help on, hands changed by the button | 1 | 19.8% |
| b, help on, hands changed by the button | 0 | 17.0% |
| new hand, no say, help **off** | 69 = 4.3 a minute | 0 |
| a, help **off** | 36 = 2.3 a minute | 0 |
| b, help **off** | 49 = 3.1 a minute | 0 |

- On the brief's own fixed cases with help off: no say 15 of 180, a 10, b 15 (`numbers-nohelp.txt`). Nearly all in side to side and starts.
- Lost here means "too far off". With help on he always got it back: longest without a hand 1.37 s in 32 minutes (`loose.js`, before the last small change).
- `help-sweep.txt` holds smaller and larger help. It was run on a slightly earlier state of the hand, without the stronger help for a ball as good as lost. There 1 to 5 balls were lost in 16 minutes with any amount of help, 44 and 55 with none.
- Between two sets of 16 minutes the count moves by several. Differences under about 10 between a, b and "no say" mean little. I did not switch C's help off on this same stick.

## 7. Strips and film

`film-E.jpg` and `film-F.jpg`: the page itself with a stepped clock and real keys, a picture every 0.067 s, side to side, then up, then right back. Looked at before the final tables and again after. What I saw that the numbers do not say well:
- In a run his elbow comes up to shoulder height while he holds the ball.
- For a few pictures in low quick turns the ball goes through a thigh.
- He bobs with the trunk when he pushes a low ball.

## 8. The page

- `build-page.js` makes `ball-trial-ef.html`. In the browser it plays the same man as the measured one: after 12 s of the same stick the places agree to a millionth of a metre (`page-same.js`). No page errors. A step takes 0.15 to 0.46 ms on this machine, once 38 ms right after loading.
- Tried here: W A S D, E and F keys, Space, a made-up pad (stick, button 0). Not tried: a real pad, a phone, the pad's shoulder buttons (they pick E and F too).

## Not checked

- Whether 9 rad/s for the hand round the ball, as in the real player, would still keep the ball.
- D on the final cases beside a and b; its numbers in 3 and 4 are from my earlier runs on its own page's code.
- Whether a referee, or CJ, would call what is left. The measures are mine.
- The new hand cannot pull or lift much because it is built so. That part of the table says the build works, not that it looks right.
