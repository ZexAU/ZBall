Holds up with a warning: the piece is clean and does what it says, but with it on, bot dunks get blocked about twice as often, because the bots' finish timing (and the game's dunk window, for people too) leaned on the old 100 ms wait.

# Check of P6 shot-wait (switch `shotNoWait`, branch `p6-shot-wait`)

Checked 21 Dec 2026 by the checker, who saw none of the building. Branch at 4c3eb5c. I counted and staged; I did not watch a game or hold a pad.

## What I did

- `npm ci`, then G1's 5v5 and G2's 2v2 half court on seeds 11 to 14 (`SEEDS="11 12 13 14" sh reports/measure/measure.sh`), three times: on `start`, on this branch as pushed (switch on), and on this branch with `shotNoWait: 0` in `src/tuning.js` (switch off, a local edit, not committed).
- `node tools/regression.js --node` on the branch with the switch off.
- `git diff start..p6-shot-wait` read line by line, and the bot code it meets (`src/bot.js` startShot, the M9 and M44 re-asks, `botBodyCanDunk`).
- The builder's staged case, `node tools/p6-shot-wait.js`: same output as in the report, to the digit.

## Switch off equals start

- Regression with the switch off: "Headless sim: same as baseline: behaviour unchanged."
- Seeds 11 to 14 with the switch off: both tables are identical to `start` (every score and count; the 5v5 seed-11 shot list is byte for byte the same).

## The rules (from the diff)

- No `Math.random`, no dice, no tuned number. One new slider (`shotNoWait`, 0/1) with a panel line. It reads `flickMoves` (an existing setting) but shares no switch with another piece.
- Same for people and bots: both go through `applyControl` (src/control.js); the online friend's stick too.
- Nothing outside the piece: `src/control.js` (+6 -3), `src/handling.js` (one log line now written only when there was a wait), `src/tuning.js`, `src/panel.js`, the staged case and the report.
- The meter still counts from the tilt, so a person's same hold gives the same grade (staged case: 82% at 0.49 s, GREEN, both ways; the ball leaves the hand at 492 ms both ways).

## Counts, seeds 11 to 14

5v5 (G1), all four games:

| | start (= switch off) | switch on |
|---|---|---|
| Trips a team | 40.1 | 39.4 |
| Steals per 100 trips | 35.5 | 39.7 |
| Turnovers per 100 trips | 42.1 | 46.7 |
| Shots, made | 205, 66% | 181, 58% |
| Defender 2-4 ft: shots, made | 120, 55% | 95, 44% |
| Blocks per 100 trips | 5.0 | 8.9 |
| Dunks: shots, made, mean distance | 89, 83%, 2.06 m | 78, 65%, 2.33 m |
| Dunks blocked | 12 | 23 |
| Layups: shots, made | 40, 50% | 36, 47% |
| Jumpers: shots, made | 74, 54% | 67, 55% |
| Passes / touches per trip | 2.58 / 3.80 | 2.67 / 3.88 |

2v2 half court (G2), all four games:

| | start (= switch off) | switch on |
|---|---|---|
| Possessions, FGA, FG% | 498, 523, 43% | 479, 522, 42% |
| Shots within 1 s of the check (all threes), made | 244, 27% | 227, 25% |
| Threes, share, made | 400, 76%, 46% | 404, 77%, 45% |
| Passes per possession | 0.18 | 0.28 |
| Dunks: shots, made, mean distance | 38, 42%, 2.01 m | 40, 15%, 2.30 m |
| Dunks blocked | 13 | 26 |
| Dunks met by a hand and stopped (log) | 13 | 25 |
| Hand to rim centre at the dunk's release (log, mean) | 0.34 m (25) | 0.57 m (18) |
| Meter: EARLY / GREEN / LATE (bot jump shots) | 58 / 265 / 117 | 41 / 250 / 152 |

Moved by more than a quarter: blocks (5.0 to 8.9), dunks made (83% to 65% in 5v5, 42% to 15% in 2v2), dunks blocked (doubled in both), 2v2 passes a possession (0.18 to 0.28). The same direction and about the same size as the builder found on seeds 1 to 4 (dunks 82% to 67%, blocks 5.4 to 9.9), so it is not noise.

## The side effect the builder reported: is it a bot fault the piece exposed?

Yes, mostly, and it reaches past the bots. What I found:

1. **The dunks are not missing, they are being stopped.** In 5v5 the dunks lost are blocks: 12 blocked before, 23 now. In 2v2: 13 to 26. Of the dunks not blocked, 5v5 made 74 of 77 before and 51 of 55 now (96% and 93%); 2v2 16 of 25 and 6 of 14 (fewer to go on there). What changed is where they start: mean dunk distance 2.06 to 2.33 m (5v5) and 2.01 to 2.30 m (2v2). In 2v2 the dunker's hand is 0.57 m from the rim centre at the release instead of 0.34 m, so the ball is in the air longer and lower, and help hands meet it more (stopped 13 to 25).
2. **Why they start further out.** A bot decides to dunk the first step `V.dRim - finishGatherTravel(V) <= P.dunkRange - 0.4` holds and the game would give a dunk (`botBodyCanDunk`, src/bot.js:27 and 1171). It does not pick its take-off step. Before, the press came 100 ms after that tap, about 0.2 to 0.3 m closer to the rim; now it comes at the tap. So the old wait was moving every bot finish closer, and the bot's choice of when to tap was quietly tuned against it.
3. **The bot code still assumes the wait.** A bot's finish tap is held `P.flickWindow + 0.05` s (src/bot.js:1265), and its two re-asks during the tap (M9: let go of R2 if this body can no longer dunk; M44: a jump shot if the finish is gone) only run while `!ctl.pending`, which with the switch on is over at once. These are not broken (the logs still show 7 "finish is gone" in both runs), but they were written for a window that the switch removes.
4. **It is not only a bot matter.** A person's tap goes through the same path, so a person who taps at the same place also leaves the floor 0.2 to 0.3 m further out. The game offers that dunk from there (the finish window, `dunkWindowFor` / `finishFor`), and the body then cannot reach the rim before the hands arrive. The wait was hiding a generous dunk window for everyone. The fix belongs there (the bot choosing its take-off step, and possibly the window itself), not in putting the wait back, as the builder says.

## Other things that moved

- **Bot jump-shot meter one step late.** Reproduced: across 440 bot jump shots the meter's time minus the bot's planned hold is 5 ms on average with the switch off and 11 ms with it on (about one physics step, 8.3 ms), so LATE rises 117 to 152 and EARLY falls 58 to 41. A person's staged hold shows no shift. I did not find why either; jumper make rates did not move (54% to 55% in 5v5), but it should be found before the piece is merged.
- 2v2 passes a possession 0.18 to 0.28 (a 55% rise; the builder saw 0.23 to 0.24 on seeds 1 to 4). Not traced; the games diverge from the first changed shot, and four 2v2 games may not settle it. Worth a look with more seeds.

## Compared with reports/P6-shot-wait.md

The report's claims hold on my seeds: the staged case matches exactly, the switch off is identical to start, blocks and dunk losses are real and of the size it says, and its cause (bots tapping at the first step a finish is possible, the wait carrying them closer) is right. Two additions: the lost dunks are mainly blocks, not misses at the rim, and the dunk window that lets the early take-off happen is the game's, so it reaches a person too.

## Not checked

How it looks or feels with a pad (F1's target of a visible answer within 100 ms is for watching); online play; the browser regression and the other `npm run check` tools.
