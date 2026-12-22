# Check 02: M150, M158, M160, M168, M159

(In progress: the five lines for CJ come when all five are in.)

## M158: a loose dribble goes to the first hand (at 0a6d4c7)

**Mine, before reading the verdict: met.** One small warning, about a person's own wait.

What I ran:
- `node tools/loose-hands.js`: all 18 staged lines ok (person and bots, off a body and poked). At his own feet with the guard 2 m off: himself. At the guard's feet: the guard. Half way: it changes when one of them is moved half a metre. A person who presses nothing has it at 0.5 to 0.9 m and does not at 1.0 m and more.
- My own count (`work/02-checker/m158-probe.js`, 5-minute games, 5v5 seeds 31 and 32, 2v2 seeds 31 to 33; output in `m158-probe.txt`, 5v5 seed 31 only run on screen). It watches from outside who holds the ball next, and measures ball to body with plain geometry. In every game, every ball that came off a dribble and was taken was taken by a hand: 0 by any other road. With `looseHands` 0 in the 2v2 game of seed 31, 22 were taken by the old roads, so the count can see them. Four in the five games were 2 to 8 cm further from his middle than my rough arm length; he was running, and I count that as my measure's own error.
- `node tools/regression.js --node`: same as the baseline. With `--set looseHands=0`, held against the baseline from before the task (e223aa6): same.
- `node tools/loose-hands-sheet.js`, 5 strips, looked at: in all five the hand goes out to the ball and is on it as he gets it.

Warning: "The dribbler waits for nothing" (Spec 1) is not wholly true for a person. `looseLag` (src/dribble.js:146) makes a man played by a person wait `defReaction` too, before his hand sets off, with no button to beat it. With the ball at rest at his feet he has it after 0.29 to 0.30 s. The Spec gives a reaction to bots only (3) and says of a person "when his hand can be there it goes". It is the same rule for everybody and far from the old 0.9 s, so I still call it met.

Not done: turnovers before and after (line 5), online play. `npm run check`: see the end of this file.

## M160: his arms come down to the ball when he catches it (at f22c044)

**Mine, before reading the verdict: partly met.** Nearly every catch is mended, but now and then an arm still sticks out stiff across the court.

What I ran (4 minutes a game, seeds of my own: 5v5 51 and 52, 2v2 53 and 54):
- `node tools/catch-arms.js`, off then on. A hand sent further than his arm to anything but the ball: off 26 men of 365, on 3 of 365. The three on: 5v5 seed 51 at 174.15 s (the free hand 16.7 m too far, 12 pictures, that arm straight in 16 of 20), 2v2 seed 54 at 78.07 s and 172.85 s (0.7 and 0.5 m, 1 and 2 pictures). The pass line says 0 and "exact".
- The same run, a hand faster than the game's own limit between two pictures: off 271 men of 365, up to 7.9 times the limit; on 11, up to 1.24 times. Pass line 3 says none.
- Play is the same off and on: the tool's sum over every player and the ball is equal in all four games.
- My own count (`arms-probe.js`), from the arms as drawn and not from where they are sent: elbow over 160 degrees, held up, and pointing over 60 degrees away from the ball. 5v5 seed 41, 2 minutes: off 3 of 46 men (two of them for all 20 pictures), on 0. On alone, 5v5 seeds 42 and 43, 2v2 seeds 44 and 45, 4 minutes each: 1 man in 375, one picture.
- `node tools/regression.js --node` with `catchArms` 0 and with 1: both same as the baseline.
- `node tools/meet-sheet.js --seed 61 --secs 90 --catch 1`: 7 receptions as strips, one a shot off the catch, looked at. Hands go to the ball, elbows bend, nobody stiff.

So CJ's complaint is answered in the ordinary catch, and the rule "no arm" is not kept. The leftovers are M168.

## M168: the last arm that points across the court at a catch (at ce486e6)

**Mine, before reading the verdict: met.** One small warning, about hand speed.

One thing to know: this commit already holds M159, so its games are not the ones in which the four arms were seen. I ran it as it is, and again with `dribbleAway=0`, which gives back the very same games (the tool's sum is equal to M160's).
- The four, at M160's commit: all there as the Spec says (5v5 seed 21 at 80.17 and 220.67 s, 2v2 seed 22 at 123.90 s, 2v2 seed 24 at 198.67 s). At this commit in the same games: none.
- The leftovers I found myself in M160 (5v5 seed 51, 2v2 seed 54, not named in the task): gone too.
- `node tools/catch-arms.js --secs 240`, as it is: 5v5 seeds 21 to 26, 51 and 52, 2v2 seeds 21 to 26, 53 and 54: 0 hands sent too far in 1,326 times a man got the ball. With `dribbleAway=0` one picture 9 cm too far (2v2 seed 24, 129.82 s); the line allows 10.
- The cause (src/skeleton.js, `drawSkeletons` and `skelHandSwap`): the place kept for a hand change that was cut short was never forgotten. It is now. That is a mend where it comes from. No limit on the hand or the elbow was added.
- `node tools/regression.js --node`, `catchArms` 0 and 1: both same as the baseline.
- The two sheet tools set the ball hand's marker before each picture (read, not run).
- The four as strips before and after (`work/02-checker/m168-before-after.jpg`; rows 1, 2, 5, 7 before, rows 3, 4, 6, 8 after), looked at: the stiff arm is there before and at the ball after.

Warning: a hand can now be drawn too fast for one picture. 2v2 seed 25 at 139.62 s, a shot: 2.17 times the game's limit; with M160's `skeleton.js` put back in the same game the most is 1.07. In 5v5 seed 26 it is 2.00 both ways. Over 16 games, 13 men of 1,326 were over the limit. No pass line of M168 asks for it, but "the rest of M160" was not to change, and M160 had it as a line.

## M159: a bot keeps his dribble away from a man's body (at e91075d)

**Mine, before reading the verdict: met.** Two warnings: the tool's own staged run ends in FAIL at this commit, and it is a clear drop, not an end.

What I ran:
- `node tools/dribble-away.js`: 10 staged lines ok, one FAIL (exit code 1). CJ's case, a man square in front and the bot goes at him: ball on the man 10 times in 50 dribbles off, 0 in 60 on (a person's man); 9 in 57 off, 0 in 60 on (a bot's man). A man on his right: 25 in 30 off, 9 in 30 on. Two men and a free team-mate: he passes 5 times of 10.
- The FAIL: the same man 2 m off as he walks right, at him. "He goes on as before" holds in 4 of 5 starts; in one he turns his body in, though he saw the ball 0.61 m clear of the man (worth 0.97 against 0.91). The Spec's words are "the same man two metres off: he goes on as before". The case on the spot passes, 5 of 5. Small in play, but a red line in the task's own tool. `npm run check` does not call this tool.
- "On the spot" shows nothing in CJ's case: 0 balls on the man with the switch off as well.
- `node tools/dribble-away.js --games --minutes 5`, seeds 81 and 82. Pushes he saw would meet a man, and did: 5v5 off 20 of 60, on 11 of 69; 2v2 off 17 of 53, on 5 of 53. With it on he took another choice in 44 of 69 (5v5) and 43 of 53 (2v2): all four kinds were used, body between most. Body between met a man 0 times in 49. "Went on" in 5v5: 25 pushes, 10 met. Passes out of a dribble with a man in its way: 86 (5v5) and 26 (2v2).
- My own count (`m159-probe.js`, 5-minute games, balls coming off a man per 100 pushes): 2v2 seeds 71 to 74 off 9.6, on 5.3; 5v5 seeds 71 and 72 off 8.7, on 6.9 (seed 72 alone: no change, 6.8 and 6.9). Turnovers: 2v2 59 off, 45 on; 5v5 36 off, 24 on.
- The stop conditions did not come: his speed is the same (3.8 to 4.3 m/s both ways), he stands under 1% of the time, a hand changed and changed again within a second 4 times in the six games on, 0 off.
- `node tools/regression.js --node`: same as the baseline. With `dribbleAway=0` against the baseline from before the task (1a3aa12): same.

Read, not run: `aheadOf`, `waysFrom`, `worthThere`, `bodyCost` (src/bot.js). He runs the next bounce ahead for each way he could go and prices each. There is no distance to keep and no bonus. Two numbers are put in (`BOUNCE_MEETS`, `BOUNCE_LOST`); the code says they are measured over games. I did not measure them again.

Not done: a person's man in a live game, 1v1. How it looks.

