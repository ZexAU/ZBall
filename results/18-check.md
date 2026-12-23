# 18 check: Ball trial C, the ball and the arm worked out on top of Trial A

For CJ, in five lines:
1. The main numbers hold up. My own code, run on the page itself, gives nearly the same: palm on the ball, legs exactly Trial A's, 86% of the bounces in time with the other foot.
2. No real jog was measured. The case called "jog on" is the stick full over, 4.5 m/s. At half stick (2.5 m/s) only 62% of the bounces are in time.
3. The arm jerks, and the data file hides it under a wrong label. One moment in a hundred, a joint of an arm changes speed by over 7 m/s from one picture to the next; Trial A alone: 1.6.
4. "The palm is on the ball" is not the same as a hand moving a ball: for about a third of the time in the hand, the ball moves in a way an open hand on top of it could not make it move.
5. In the recordings only 4 of 9 moving bounces come within 0.1 s of the other foot. Ours is far stricter than the real player, not alike.

## What I did, and in what order

- Read `18-data.md`, then steered the page with real key presses in Chromium, its clock stepped by script, and wrote down what I saw (`seen-first.md`, `seen-1.jpg` to `seen-3.jpg`). Not seen at full speed.
- Then my own numbers, before the measuring scripts: `mine.js` takes the two scripts out of the page itself and drives them with a stick script of my own (340 runs: 17 cases, 10 starting moments, either hand). `mine.py` reads from the ball's path and the joints whether it is held, flies or bounces, and has its own rule for a foot landing.
- One slip in the order: to learn how the page is called I read the page's last script and `run.js` first. `ball.js` and `measure.js` I read only after `mine.txt` was made.
- Then the researcher's scripts, their five main outputs run again, and a second round on what I doubted (`mine2.py`, `mine3.py`, `cut-a.js`).
- Main at `f74c3ae`: only four lines of `src/tuning.js` looked at. Gravity 9.81, radius 0.12, restitution 0.80 are as the data file says.

**Run again, letter for letter the same:** `numbers.txt`, `numbers-nohelp.txt`, `cause.txt`, `same.txt`, `hands.txt`. **The page is what was measured:** 60 s of turns and hand changes, 0 m apart (`page-same.js`). `fuzz.txt` and the page's cost were not run again.

## My numbers beside the researcher's

| | researcher | mine |
|---|---|---|
| ball in the hand, % of the time | 52 | 53 by the ball's own note, 56 by its path |
| one touch, s | 0.34 | 0.35 |
| palm within 2 cm while in the hand, % | 99.8 | 98.8 (my palm is the nearest point of the hand, theirs its middle) |
| palm off at most, cm | 16.8 | 10.1 |
| bounce gives back | 0.8 | 0.81 |
| flights that end over 2 cm from a free ball, % | 2.6 | 1.8 (other cases, other mix) |
| the same, side to side 0.45 / 0.8 | 4.3 to 7.2 / 6.6 | 9.6 / 6.1 |
| legs and hips off Trial A | 0 | 0 |
| ball arm moved, cm, middle / one in ten | 24 / 37 | 22 / 43 |
| the wrist alone | 28 to 32 / 48 | 30 / 46 |
| trunk moved, cm, middle / one in ten | 0.1 / 6.8 | 0.2 / 7.3 |
| 1.5 m/s and 4 m/s after a start, W | 0.23, 0.71 s | 0.23, 0.72 s |
| the same, D | 0.18, 0.55 s | 0.19, 0.54 s |
| bounce within 0.1 s of the other foot, % (by chance) | 85 (28) | 86 (30) |
| from bounce to bounce, s | 0.67 | 0.66 |

## Each table

| table | verdict |
|---|---|
| 1, palm and ball | holds up, with a warning (a, b) |
| 1, against a real ball's flight | holds up, with a warning (c) |
| 1, every help off | holds up, with a warning (c); run again, not rebuilt |
| 1, stick and hand changes at random | not checked beyond reading the script |
| 1, other faults of the ball | holds up, with a warning (c, d) |
| 2, how much is still Trial A | holds up, with a warning (e) |
| 2, the line "fastest change of the arm against Trial A's" | **does not hold up as described** (f) |
| 2, starts from standing | holds up |
| 3, bounce and step | holds up for a run, with a warning (g, h) |
| 3, beside the recordings, moving | holds up as numbers, with a warning (i) |
| 3, beside the recordings, slow | **does not hold up** (j) |
| 4, where it goes wrong | holds up, with a warning (k) |
| 5, a hand change through a cut | holds up, with a warning (l); run again, not rebuilt |
| cost | not checked |

**a. The palm is on the ball because it is put there** (`ball.js`, `palmOn` and `armTo`). The data file says so. When he meets the ball with the hand up to some centimetres off, the gap is shrunk by half every 0.02 s. So the table shows the arm can reach; it does not show that the hand moves the ball.

**b. A hand could not do all of it.** The hand lies on top of the ball at all times (ball never above the palm). I worked out which push the ball's path needs besides gravity, and compared it with the way the palm faces. For 32% of the time in the hand the push would have to be a pull (more than 90 degrees off): the ball is held up or slowed on its way down by a hand that lies on top. Standing 12%, a run 22%, side to side 45 to 51%. For 73% it is over 45 degrees off, where a hand would need more than a very good grip. A real player gets his hand to the side of the ball or under its middle; here it does not go there. I have no such number for the recordings, so I cannot say how a real player would score.

**c. "Real ball" begins only after the hand has let go.** On letting go the ball is given its planned speed at once (`ball.js`, `b.vx = F.v.x` and the next two). The data file gives the size of that step: 0.8 m/s in the middle, 3.5 for one in ten, 15.6 at most. From the ball's path I get 1.7, 3.1 and 12.6. It is a help too, it happens at every push, and it is still on in the table with "every help off". The flights after it are true: in the air I find gravity and nothing else, but for the helps.

**d. A leg here is a line without thickness.** With a leg 5 cm thick each way the ball is in a leg 0.7% of the time instead of 0.2% in my cases, and 2.8% instead of 1.2% in side to side 0.45.

**e. "Ball arm" is elbow and wrist averaged.** The hand itself is moved 30 cm in the middle, 46 cm one time in ten. The 24 cm in the five lines makes it look less.

**f. The wrong label.** `measure.js` (`palmJump`) never looks at Trial A there. It takes how much an elbow's or wrist's speed changes from one picture to the next (120 a second), for the man with the ball. So 7.2 m/s (one in a hundred) and 23.9 m/s (most) are jerks. Mine: 7.4 and 15.3 with the ball; Trial A alone on the same stick: 1.6 and 6.1. They come most often within 0.025 s of letting go (35% of those moments have one over 4 m/s) and of meeting the ball (22%); about half of all fall while the arm travels to the ball. This is the largest fault I found in how it moves, and the data file does not name it.

**g. There is no jog.** The brief asks for a jog and a run. All of the researcher's cases have the stick full over, which ends at 4.5 m/s. With the stick half over (2.5 m/s): palm and help as good as elsewhere, but only 62% of 124 bounces within 0.1 s of the other foot (24% by chance), against 95% in a run.

**h. Part of the fit is built in.** The plan aims the bounce 0.03 s after the landing marked in the piece, and the table measures against the same marks. My own rule for a landing gives the same share, so it is real; but it says that the plan works, not that the rhythm is natural. Bounces with no landing of the other foot within 0.5 s are left out of the researcher's share without a word; mine counts them, and the total hardly changes.

**i. Not like the recordings in rhythm.** The recorded player's nine moving bounces come -0.03, 0.28, 0.11, 0.10, 0.02, -0.16, 0.73, -0.03 and 0.82 s after the other foot's landing: 4 of 9 within 0.1 s. He bounces every 0.92 s, ours every 0.68 s, and ours goes half as fast again. The data file gives the numbers but not the share. Nine bounces of one man settle nothing either way.

**j. Five slow bounces fell out by a reading fault.** `beside.js` skips every printed bounce without a landing of the other foot (the pattern before the word "shoulder" allows one space, the file has three). So 10 slow bounces were used, not 15; all three of `045_017` (between the legs) and two of `044_006` are missing. With all 15 (one is cut off by the end of its clip): highest in the hand 0.74 m, not 0.96; in the air 0.37 s, not 0.29; bounce to bounce 0.68 s as before. Against that ours, 0.95 m and 0.30 s, no longer matches so well. But several of those bounces are between the legs, which is another dribble.

**k.** The split by piece takes every 102 piece as right-handed; the data file says so itself. No row says at which cut or speed the arm jerks.

**l.** Both hands are put together, so a change away from the cut and a change into it are averaged. The brief's question needs them apart.

## Seen on the page

- Standing, running and letting go read as a dribble.
- The empty hand after a change stays bent across his belly when he stands.
- In W then A as I filmed it, he misses the ball after its first bounce; it bounces a second time while his straight arm follows it for 0.39 s. Rare: over 0.3 s in 1 of 240 other cuts (`cut-a.txt`).

## Not checked

- Full speed, a real pad, a phone, the real frame rate. Nobody but CJ can say how it feels.
- The random stick, the cost, and the recordings themselves (only the printed bounces in `real-dribble.txt`).
- The hand's turn on the ball, but for the stills.

## Against the conclusion

Written after the part above was pushed; only then did I open `18-conclusion.md`.

| its answer | does the data support it? |
|---|---|
| The ball can go on top of Trial A's body; legs unchanged, starts as fast | **Yes.** My own numbers say the same. |
| It is not honest yet: hidden help bends the ball back | **Yes, and there is more of it.** The step in the ball's speed at every push is a help too (c). The conclusion calls it a small fault that happens "sometimes"; the middle push has 0.8 to 1.7 m/s of it. |
| No help was ever needed in standing, a steady jog, W then D, W then S, letting go | **Only for the researcher's own moments.** With mine, one flight in W then S (of 136) and one in letting go (of 126) ended 28 and 25 cm off. Standing and running: none. A jog: none in mine, not measured in theirs. |
| The palm sits on it nearly always; "that was the easy part" | **Yes as to place.** As to whether a hand could move it so: no (b). The conclusion does not say this. |
| The ball arm is about 24 cm from Trial A's | **Yes for elbow and wrist averaged;** the hand itself is 30 cm off (e). |
| The rhythm fits when he moves steadily | **For a run, yes. For a jog, no:** 62% at half stick (g). |
| The recorded man bounces "near the same foot landing" too | **Weak.** 4 of his 9 bounces. The conclusion itself says not to lean on those nine. |
| Ours is likely to look a little tame | **Fair as a guess.** The recorded man lets go lower, pushes harder and has the ball higher, in nine bounces. |
| It falls apart in reversals and starts, 0.5 to 3.5 m/s, either hand | **Yes** for the help. The jerks of the arm (f) are everywhere, a run and standing too, and are not mentioned. |
| The cause is that the body does not know of the ball; more recordings alone would not cure it | **Not shown.** It fits the numbers (about 0.3 s in the air, an answer to the stick in about 0.2 s), and the conclusion calls it likely, not proved. But no run tried more or other recordings, so "the way itself, more than missing recordings" is a reading. |
| The pieces where he really dribbles gave no better ball arm | **Yes as a count** (35 cm against 28 cm), on a rough split by hand. |
| A hand change takes 0.5 to 0.8 s and must be pressed about half a second before the cut | **Yes** from table 5, both hands put together (l). For the cut the crossover is meant for, away from the ball hand, no number is given apart. |
| A recorded crossover is what players will want to see | **A guess,** marked as one ("I think"). |
| Question 6, shots, passes, catches, a defender, ten men | **Guesses,** and it says so. Only the cost of the ball's step (0.06 ms) is measured, and not by me. |
| Next: let the ball lean the search, let the turn wait up to 0.2 s, switch the help off and count | **A fair test of its own reading.** For the count to mean what it says, the step in speed at the push must be off or counted as well, and the arm's jerks measured beside it. |

**All in all:** the main answer stands: the ball can go on this body, and it is not yet a real ball in reversals. The conclusion is too kind to the arm: it says nothing of the jerks, nor that the hand holds the ball in ways a hand cannot.
