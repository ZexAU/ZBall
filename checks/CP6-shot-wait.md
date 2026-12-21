Holds up with a warning (01ff1ba, take-off at the near edge): 5v5 bot dunks are nearly back (77% made against 83% on start, from 2.00 m against 2.06 m), the meter is still right, but on my seeds 2v2 dunks got worse (25% made against 42%, 24 blocked against 13) though they now leave from where they did on start.

# Third check of P6 shot-wait (01ff1ba)

Checked 21 Dec 2026, a short check: seeds 11 to 14 with the switch on, regression with the switch off ("Headless sim: same as baseline: behaviour unchanged."), and the diff from 68f18c3. I did not measure the switch off on seeds 11 to 14 again (the change is inside the switched code; the earlier off runs equalled start). Counted only.

## The diff

`botDunkEarly` now holds the press while one more step would still leave him at or past the near edge of his own take-off window (where the top of his jump is the dunk), at any speed, instead of only past the far edge. His own body's numbers, read-only; no dice; bots only.

## Counts, seeds 11 to 14

| | start | rework (68f18c3) | near edge (01ff1ba) |
|---|---|---|---|
| 5v5 dunks: shots, made, mean distance, blocked | 89, 83%, 2.06 m, 12 | 78, 67%, 2.36 m, 19 | 84, 77%, 2.00 m, 15 |
| 5v5 blocks per 100 trips | 5.0 | 8.7 | 6.6 |
| 5v5 steals per 100 trips; turnovers per 100 | 35.5; 42.1 | 34.4; 38.8 | 32.6; 38.5 |
| 5v5 shots, made | 205, 66% | 208, 59% | 202, 66% |
| 2v2 dunks: shots, made, mean distance, blocked | 38, 42%, 2.01 m, 13 | 45, 40%, 2.06 m, 14 | 44, 25%, 2.07 m, 24 |
| 2v2 dunk press: distance from the rim; hand to rim centre at the release (log) | 4.60 m; 0.34 m | 5.19 m; 0.22 m | 4.97 m; 0.37 m |
| 2v2 dunks met by a hand and stopped (log) | 13 | 12 | 23 |
| 2v2 steps a bot held off a dunk press (log) | 0 | 173 | 631 |
| 2v2 FGA, FG%, passes per possession | 523, 43%, 0.18 | 516, 47%, 0.30 | 500, 42%, 0.30 |
| 2v2 passes out of a shot (log) | 21 | 50 | 55 |
| Bot jump shots: meter minus planned hold (mean) | 5.1 ms | 5.7 ms | 6.9 ms |

## What it shows

In 5v5 the near-edge take-off works: dunks are back to nearly today's distance and make rate, blocks down from 8.7 to 6.6 per 100 trips. In 2v2 the dunker's take-off and hand are where they were on start (0.37 m from the rim centre at the release against 0.34 m), yet twice as many dunks are met by a hand (23 against 13). Not traced in the time I had; the likely place is the holding itself: bots now hold off the press for 631 steps in the four games against 173 before, so in a half court with a help defender close, the hand may get there while he takes those steps. Four 2v2 games are few, so this could be partly how these games went; it should be looked at before the switch is on by default. The steals in 5v5 do not rise (32.6 against 35.5). The meter stays where start has it.

---

# Earlier verdict line

Holds up with a warning (68f18c3, the rework): the meter fix works and 2v2 dunks are back where they were, but 5v5 bot dunks still start about 0.3 m further out and are blocked more (83% made before, 67% now); the 5v5 steal rise does not show on seeds 11 to 14.

# Recheck of P6 shot-wait after the rework (branch `p6-shot-wait` at 68f18c3)

Checked 21 Dec 2026 by the checker, the same way as the first check below: seeds 11 to 14, switch on and switch off (`shotNoWait: 0`, a local edit), regression, `git diff start..p6-shot-wait`, and the 5v5 games played again with the log on (the same scores as the measured games) to trace steals and dunks. Counted only; not watched.

## Switch off equals start

Regression with the switch off: "Headless sim: same as baseline: behaviour unchanged." Seeds 11 to 14 with the switch off: both tables identical to `start`.

## What the rework changed (from the diff)

- `src/bot.js`: `botDunkEarly()`. While the shot starts on the tilt, a bot holds off its dunk press if the gather would leave him past the far edge of his own take-off window (`dunkWindowFor`, the numbers `finishFor` already uses). It reads only his own body; no dice, no new number. Bots only: a person judges the step by eye, as before.
- `src/control.js`: a catch-and-shoot shot (`atOnce`) no longer gets its meter start from the tilt, so it counts as it did before.
- Nothing else; no rule of BRIEF.md broken.

## Counts, seeds 11 to 14

| | start (= switch off) | first version | rework (68f18c3) |
|---|---|---|---|
| 5v5 steals per 100 trips | 35.5 | 39.7 | 34.4 |
| 5v5 turnovers per 100 trips | 42.1 | 46.7 | 38.8 |
| 5v5 shots, made | 205, 66% | 181, 58% | 208, 59% |
| 5v5 blocks per 100 trips | 5.0 | 8.9 | 8.7 |
| 5v5 dunks: shots, made, mean distance, blocked | 89, 83%, 2.06 m, 12 | 78, 65%, 2.33 m, 23 | 78, 67%, 2.36 m, 19 |
| 5v5 jumpers: shots, made | 74, 54% | 67, 55% | 80, 64% |
| 5v5 passes / touches per trip | 2.58 / 3.80 | 2.67 / 3.88 | 2.81 / 4.13 |
| 2v2 FGA, FG% | 523, 43% | 522, 42% | 516, 47% |
| 2v2 shots within 1 s of the check, made | 244, 27% | 227, 25% | 254, 32% |
| 2v2 dunks: shots, made, mean distance, blocked | 38, 42%, 2.01 m, 13 | 40, 15%, 2.30 m, 26 | 45, 40%, 2.06 m, 14 |
| 2v2 passes per possession | 0.18 | 0.28 | 0.30 |
| 2v2 passes out of a shot (log) | 21 | 36 | 50 |
| Bot jump shots: meter minus planned hold (mean) | 5.1 ms | 11.0 ms | 5.7 ms |
| Meter EARLY / GREEN / LATE | 58 / 265 / 117 | 41 / 250 / 152 | 61 / 261 / 120 |

## The 5v5 steals (the builder's 31.9 to 37.8 on seeds 1 to 4)

Not on my seeds: 35.5 per 100 trips on start, 34.4 with the rework (114 steals against 103, counted again from the 5v5 logs). The builder's idea that a bot waiting a step before his dunk is one more step in reach of a hand does not show either: of the 103 steals, 2 came within a second of a bot holding off a dunk press. On these seeds the rise is not there; on seeds 1 to 4 it is most likely how those games went after the first changed shot. Nothing in the diff touches the dribble, the poke or a pass.

## 5v5 dunks did not come back

In 2v2 the rework works: dunks 40% made against 42% on start, blocked 14 against 13, mean distance 2.06 m against 2.01 m. In 5v5 it barely helps: 67% made against 83%, blocked 19 against 12, distance 2.36 m against 2.06 m. In 5v5 seed 11 replayed with the log, the dunk press comes 5.27 m from the rim on average (start: 4.85 m, with the wait carrying it on) at about 6 m/s, and the dunker's hand is 0.22 m from the rim centre at the release (start: 0.04 m). So in 5v5 the window check still lets the press come early: the bot's own window says yes, the body then ends up short. I did not find why 5v5 differs from 2v2 (faster runs into the gather is the likely place to look). Until it is found, the switch on makes 5v5 bot dunks clearly worse than today.

## The 2v2 passes (0.18 to 0.30 a possession)

Traced: a pass out of a shot (M130) is open only while the shot is under way (`shotPassOpen`, src/handling.js: `ctl.pending` must be a shot). With the shot starting at the tilt, that stretch is 100 ms longer before the same release, so a bot sees more hands in time and passes out more: 21 passes out of a shot on start, 50 now, most of them out of jumpers and threes (9 to 33). That is the same for a person, and follows from the piece; it is a change to know of, not a fault.

## Verdict

The piece is still clean and the two fixes are real (the meter is back to start's, 2v2 dunks are back). The warning stays for 5v5 dunks, and now also says: more passes out of shots, which is the piece doing what it says.

---

# First check (4c3eb5c)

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
