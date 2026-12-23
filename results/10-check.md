Setup took 1 minute before checking began; the check took 36 minutes.

- M187 is **partly met**. At a check ball it does exactly what it promises: he stays on his spot (0.00 m in all 1,000-odd checks I counted), where before he walked 0.36 m into the man in front of him.
- After a catch made standing he also turns on the spot, but only when his own guard is within 4 m. With the guard further off he still steps, 0.2 m in the middle and 0.3 m at most (seen in 5v5, 14 of 16 such catches). A catch on the run is untouched.
- It costs something nobody asked for: when bots play bots, Blue's bot now loses the ball after a third of his check balls (before: 3 to 7 in 100). Turnovers in a 2v2 game go up by half, and in 1v1 they are two and a half times as many.
- The task's stop condition is met to the letter: at a check he stands still 0.43 s instead of 0.09 s or less. He does not take longer to act (0.44 s both ways); it is the step that is gone. Travels: none, off or on.
- Against a person who stands still in front of him I saw no lost ball. Red's bot, the one CJ faces from Blue 1, loses almost none either; he shoots over CJ as before, from 0.37 m further out.

Builds: `9fcfbef` (M187) and `110626f` (before), both from main. "Off" and "on" are `lookStill` 0 and 1 in the build. My scripts, raw numbers and pictures are in `work/10-checker/`.

# Verdict on "Passes if"

"A bot who only looks up and squares to the rim, at a check ball or after a catch made standing, turns where he stands; one who catches on the run still runs on."

| part | verdict | what I ran |
|---|---|---|
| at a check ball | met | `staged.js` (a person's player in front of him) and `play.js` (whole games) |
| after a catch made standing, his guard within 4 m | met | `play.js`: middle 0.00 m; over 0.05 m in 1 of 47 (2v2) and 9 of 92 (5v5). No stick was given in any of them: he still had speed as he caught it, or was pushed |
| after a catch made standing, his guard further off | not met | `play.js`, 5v5: 16 catches, middle 0.20 m, most 0.30 m |
| a catch on the run still runs on | met | `samestick.js`: at 425 steps of looking on the run, in three games, the stick is the same with the switch off and on, every time |

# Findings, the worst first

**1. The bot who stands still loses the ball after it (bots against bots).** Counted three ways.
- Whole games, the same seeds, 10 minutes: turnovers 104 to 155 in eight games of 2v2 (off 8 to 20 a game, on 16 to 23), and 36 to 90 in four of 1v1 (off 7 to 13, on 19 to 29; no overlap). In 5v5, which has no check balls, 82 to 67, inside the spread.
- The same games, a coin tossed at each check ball for off or on (`checkout.js`, eight games of each size): Blue's bot turns the ball over in 34% of his checks with it on and 3% off (2v2, 120 and 129 checks), and 30% against 7% (1v1, 133 and 133). Red's bot: 5% against 2%, and 2% against 6%, no clear change.
- Points of a check-ball possession in those coin games, Blue in 2v2: 1.46 off, 0.58 on (give or take 0.25 and 0.18). In 1v1 1.01 and 0.86: too close to call. In the whole games: 2v2 1.39 to 0.76, 1v1 1.16 to 0.71.
- How it goes: the game's own reason is mostly "off Defender's body, out of the dribbler's reach" (`src/dribble.js:123`): 34 of 46 in 1v1 and 30 of 41 in 2v2 for Blue. He starts his dribble and the ball bounces off the guard.
- Why, as far as I can see: with the switch off, his step makes the bot in front of him back away. Half a second after the check the guard is 1.43 m off and he goes at 1.6 m/s; with it on the guard is 1.09 m off and he goes at 4.2 m/s, straight at him (first four games of each size). The numbers are measured; that the one causes the other is my reading.
- Blue's bot opens with a dribble in most of his checks and Red's bot with a shot, so it is Blue who pays.

**2. With his guard further than 4 m off he still steps toward the rim after a standing catch.** `src/bot.js:437` drops the stick only if `guardedFrom()` finds his guard within 4 m, or he already faces the rim to within 5 degrees. The comment above it says so on purpose: with nobody near only the stick turns a body. The Spec told the Agent to say this and stop; I judged the promise, not the reason.
- "Nobody near" is not quite what the code asks. `guardedFrom()` (`src/stance.js:81`) looks only at the man bound as the guard on the ball. In 7 of the 16 catches another opponent stood within 4 m, the nearest at 0.6 m. In 2 of those 7 he moved over 0.2 m.
- It does not happen at a check ball: there he is put down facing the rim, so even with the man 4.1 m off he stays (0.00 m, 25 of 25, both sides).
- It is rare in 2v2 on a half court: none in eight games with it on, 2 with it off.

**3. He stands still for longer: the task's stop condition.** Longest stretch under 0.3 m/s and hardly turning, at a check: 2v2 middle 0.09 s off, 0.43 s on; 1v1 0.01 and 0.43 s. His first act comes after 0.45 and 0.44 s (2v2), 0.42 and 0.44 s (1v1), and he looks for 0.37 to 0.39 s both ways. So no pause was added. On the strips he stands upright with the ball in front of him, knees bent, with little moving. Whether that looks dead is for the Mediator and CJ.

**4. His first choice can change, because he is 0.37 m further from the rim and from his man.** 2v2, a person 2.0 m in front of Blue's bot: he passed in 29 of 30 with it off and shoots in 30 of 30 with it on. Red's bot shoots every time, at 1.0, 1.3 and 2.0 m, off and on. His jump shot at a check now leaves from 7.60 m instead of 7.23 m; the difference in points is too small to call.

**5. A person who walks into him is still a meeting of bodies.** From 1.3 m, walking at him from the first moment, they touch in 30 of 30 both ways. With it off he comes to meet you; with it on he is pushed back 0.1 to 0.2 m. That is the person's doing, not a fault. In that case, on Blue's side, he lost the ball within 2 s in 7 of 30 with it on and 2 of 30 with it off (small numbers).

**6. The regression game does not see this change.** It equals the baseline with the switch on as well as off, and `tools/baseline.txt` is the same in both versions. So it proves that the off path is safe, and would not notice if M187 broke later.

# The long checks

**a, b, c. Whole games.** 2v2 seeds 131 to 138, 1v1 and 5v5 seeds 131 to 134; 10 minutes, IQ 100, `explore` 0; 2v2 and 1v1 on a half court, 5v5 on a full one. "Touching" is an opponent within 0.69 m, middle to middle (two bodies and twice the game's contact gap), while he looks. Only those who had to look are counted (over 0.05 s). The opening ball is left out.

| game | got it | how fast, m/s | n off / on | goes before he chooses, middle, off / on | the most, off / on | touching while he looks, off / on | stands still, middle, off / on |
|---|---|---|---|---|---|---|---|
| 1v1 | check | placed | 225 / 235 | 0.35 / 0.00 | 0.43 / 0.00 | 0% / 0% | 0.01 / 0.43 s |
| 2v2 | check | placed | 487 / 463 | 0.37 / 0.00 | 0.42 / 0.00 | 0% / 0% | 0.09 / 0.43 s |
| 2v2 | catch | under 1 | 61 / 47 | 0.07 / 0.00 | 0.23 / 0.16 | 0% / 0% | 0.10 / 0.15 s |
| 2v2 | catch | 1 to 2.5 | 20 / 16 | 0.10 / 0.03 | 0.17 / 0.15 | 5% / 6% | 0.06 / 0.02 s |
| 2v2 | catch | over 2.5 | 46 / 50 | 0.44 / 0.41 | 2.11 / 1.13 | 4% / 4% | 0.00 / 0.00 s |
| 5v5 | catch | under 1 | 107 / 108 | 0.16 / 0.00 | 0.57 / 0.30 | 20% / 26% | 0.01 / 0.01 s |
| 5v5 | catch | 1 to 2.5 | 61 / 69 | 0.08 / 0.04 | 0.35 / 0.33 | 11% / 17% | 0.00 / 0.00 s |
| 5v5 | catch | over 2.5 | 88 / 71 | 0.47 / 0.46 | 1.65 / 1.14 | 10% / 15% | 0.00 / 0.00 s |

- 1v1 has no catches. Rebounds, steals and loose balls are in `raw/tables.md` ("other"); they use the same code and go the same way.
- At a check between bots nobody touches while he looks, off or on: a bot guard starts at 1.30 m and backs off. The bump CJ would feel needs a person who stays put (table d). In the first second after a check an opponent comes within 0.69 m in 11 to 12% with it on and 0% with it off.
- First act at a check: 2v2 off 248 shots and 239 dribbles, on 229 and 234; 1v1 off 85 and 140, on 102 and 133.
- Travels: none in any game.

| game | switch | points a game, both sides (lowest to highest) | points a possession | shots made | turnovers | shot clock run out |
|---|---|---|---|---|---|---|
| 1v1 (4) | off | 124 (114 to 137) | 1.17 | 43.4% | 36 | 0 |
| 1v1 (4) | on | 126 (110 to 139) | 1.01 | 40.0% | 90 | 0 |
| 2v2 (8) | off | 141 (113 to 161) | 1.29 | 45.4% | 104 | 0 |
| 2v2 (8) | on | 128 (106 to 143) | 1.10 | 43.3% | 155 | 0 |
| 5v5 (4) | off | 54 (36 to 72) | 0.86 | 43.4% | 82 | 0 |
| 5v5 (4) | on | 61 (50 to 72) | 0.99 | 48.3% | 67 | 1 |

**d. A person's player standing still in front of him at a check** (`staged.js`, 25 checks a row, 1v1 and 2v2 alike). Middle values.

| gap | side of the bot | he moves, off / on | nearest he gets, off / on | touching (within 0.69 m), off / on |
|---|---|---|---|---|
| 1.0 m | Red | 0.34 / 0.00 m | 0.66 / 1.00 m | 25 of 25 / 0 |
| 1.0 m | Blue | 0.34 to 0.35 / 0.00 m | 0.65 to 0.66 / 1.00 m | 25 of 25 / 0 |
| 1.3 m | Red | 0.36 / 0.00 m | 0.94 / 1.30 m | 0 / 0 |
| 1.3 m | Blue | 0.36 to 0.37 / 0.00 m | 0.93 to 0.94 / 1.30 m | 0 / 0 |
| 2.0 m | Red | 0.36 / 0.00 m | 1.64 / 2.00 m | 0 / 0 |
| 2.0 m | Blue | 0.36 to 0.37 / 0.00 m | 1.63 to 1.64 / 2.00 m | 0 / 0 |

Also tried as a player: backing off, side-stepping, stepping in late, flicking the right stick for a poke, standing 3.9 and 4.1 m away, and stepping in and out from 4.05 m. With it on he stays at 0.00 m in all of them, except where the person walks into him (finding 5).

**e. Strips**, off above on, the game's own drawing, nine frames 0.07 s apart, all looked at. `pictures/`: seven checks (`check-red-1.0-still`, `check-blue-1.0-still`, `check-red-1.3-still`, `check-blue-1.3-still`, `check-red-2.0-still`, `check-blue-2.0-still`, `check-red-1.3-in`) and three standing catches (`catch-131-1-0`, `catch-131-2-0`, `catch-132-1-0`).
- Off, 1.0 m: he strides forward, leans, and his head and the ball go into the person's chest. On: he stays upright at arm's length.
- The catches: with it on the body turns to the rim over the same feet, with no lunge. I saw no snap or slide, but I did not measure the feet.

# What else changed

- With the switch off the build is the version before: 16 games of 16, every event and every box score the same (`play.js` on both). The regression equals the baseline with it off. `npm run check` passes once, with it on.
- The code change is one line in `src/bot.js`, one setting, one panel entry, and two tools. `src/bugroots.js` (a made file) has two marks changed, for `reachFade` and `reaches`, which have nothing to do with M187. I only read that; it does not touch play in the 16 games above.
- Moved by more than a quarter, on against before: turnovers (finding 1); points of a check-ball possession (finding 1); threes in 1v1, 175 to 231, for which I have no reason I can show; balls picked up at 1 to 2.5 m/s, 39 to 106 in 2v2 and 32 to 69 in 1v1, which fits the extra loose balls, though I did not trace them.

# Not checked

A real pad in a real hand, online play, bots below IQ 100, full-court 1v1 and 2v2, and fouls. The person was always a script. The bot games with a coin are my own addition.

# Against the Results

Written after everything above was pushed. I ran its three commands again.

**We agree on**
- Why the stick moved him, and that the switched-off game is the old one.
- A check with a person 1.0 m in front: 0.34 m to 0.00 m, the man 0.66 m and then 1.00 m off. Its command gives me the same with it off (12 checks), and 9 checks where it says 10 with it on; the distances are the same.
- Its ten catches come out the same: five standing (one goes 0.16 m with it on, four stay), five on the run the same with it off and on.
- He looks no longer than before, but stands still more. Its numbers come out again: 0 of 239 to 14 of 244 catches. It put this up for the stop condition openly.
- The man whose guard is over 4 m off still steps. It says so, gives its reason, and built nothing, as the Spec asks. That does not change my verdict on the promise as it is written.

**We differ on**
- "Nobody near to walk into": not always. In 7 of my 16 such catches another opponent was within 4 m, the nearest 0.6 m off, because the test asks only about the guard on the ball. In those 7 he moved 0.01 to 0.27 m.
- How far he then steps: it says 0.13 m in the middle, I have 0.20 m. Both are small counts (6 and 16 catches), and I left out looks under 0.05 s.
- The lost balls after a check ball (finding 1) are not in its Results. It ran no whole games off against on and said so; that was left for this check. It could not have seen it in its own case, where the person stands still.
- `npm run check`: its last step failed until `src/bugroots.js` was made again. In the pushed build all steps pass. That also explains the two changed marks I listed.

**A correction to mine.** I wrote that the few guarded standing catches that still moved had speed left or were pushed. For the 2v2 one (0.16 m, a turn of about 100 degrees) its reason, the body swinging round its planted foot, fits as well. I did not test which it is.
**Something it says that I had not listed.** A man who came in on the run and braked to under 1 m/s still takes the step. My counts have him under "over 2.5 m/s", where the stick is the same off and on, so they agree with it; I did not count how often it happens.
