# Before: the game on `start`, measured before anything is built

1. On `start` the 5v5 games come out exactly as G1 counted them this morning, to the last digit: about 37 trips a team in 10 minutes, 32 steals per 100 trips, 38 turnovers per 100 trips, 69% of shots in.
2. Shots with room still go in far too often: with the nearest defender 4 ft or more away, 83 of 93 went in (89%; NBA about 44%); with him 2 to 4 ft away, 51%. No shot at all had a defender within 2 ft.
3. The 2v2 half-court games also match G2 to the digit: half the shots (257 of 529) are threes let go within one second of the check ball, and 27% of those go in; threes are 77% of all shots.
4. 2v2 still barely passes: 0.23 passes a trip. 5v5 moves the ball like real basketball: 2.84 passes and 4.14 touches a trip.
5. The regression check on `start` (`node tools/regression.js --node`) says: "Headless sim: same as baseline: behaviour unchanged."

Measured 21 Dec 2026 by the measuring pass, on `start` (df647c3) with `npm ci`. I counted; I did not watch any game.

## Why the numbers equal the research's (checked, not assumed)

BRIEF.md says the game changed since the research copy (15955a0): bots now keep the dribble away from bodies (M159, `dribbleAway`) and a caught arm no longer points across the court (M168). Yet every 5v5 and 2v2 game here gives the same score, possessions and shots as G1's and G2's runs (`research/real-game/data/run*.txt`, `research/small-games/run.txt`). So I checked that `dribbleAway` does anything in these games: 5v5 seed 1 with `P.dribbleAway = 0` ends 65-32 instead of 40-51 (a 2v2 half-court 3-minute game: 34-32 against 29-28). The switch is read and changes play. So the research copy most likely already played like `start` here: the research games probably already had M159 (the Mediator's TASKS.md has M159 built at 03:02 on 21 Dec, before the research began at 11:30). I could not open 15955a0 to make sure; it is not in this repo. Either way, **the numbers below are the "before" for builders, measured on this code**, and they happen to be G1's and G2's.

## Setup

- 10-minute games, bot against bot, IQ 100 (`oppIQ` default), `explore` 0, fouls off: the game's defaults on `start`, which G1's and G2's scripts also set.
- 5v5: G1's `research/real-game/play.js` and `analyse.js` (full court, `fiveOn`, rules full). 2v2 half court: G2's `research/small-games/play.js 2 half SEED off 10` and `summarize.js`.
- The scripts are unchanged except the one line that names the game's folder (it pointed at CJ's PC): it now reads `ZBALL_GAME`.
- "Nearest defender" is G1's: the nearest of all five opponents at the release, cut at 2, 4 and 6 ft (0.61, 1.22, 1.83 m). "Within 1 s of the check ball" is mine (`reports/measure/checkball.js`): a shot whose release is at most 1.0 s after the last "given the ball: check ball" pick-up in the game's log. G2 counted 256 of these by hand from the log ("about 0.5 s after the check"); my window counts 257.

## G1: 5v5, seeds 1 to 4

| Seed | Score | Trips (a team) | Steals per 100 trips | Turnovers (per 100 trips) | Shots | Defender 0-2 ft: shots, made | Defender 2-4 ft: shots, made | Defender 4-6 ft: shots, made | Defender 6+ ft: shots, made | Passes per trip | Touches per trip |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40-51 | 38.5 | 28.6 | 27 (35.1) | 54 (74% in) | 0 | 24, 54% | 11, 91% | 19, 89% | 2.71 | 4.01 |
| 2 | 39-38 | 40.0 | 37.5 | 34 (42.5) | 48 (71% in) | 0 | 25, 48% | 9, 89% | 14, 100% | 2.54 | 3.76 |
| 3 | 37-31 | 33.5 | 35.8 | 26 (38.8) | 49 (63% in) | 0 | 33, 52% | 4, 100% | 12, 83% | 3.22 | 4.75 |
| 4 | 42-33 | 35.5 | 25.4 | 25 (35.2) | 50 (66% in) | 0 | 26, 50% | 15, 80% | 9, 89% | 2.97 | 4.14 |
| **All 4** | | 36.9 | 31.9 | 112 (38.0) | 201 (69% in) | 0 | 108, 51% | 39, 87% | 54, 91% | 2.84 | 4.14 |

Trips: possessions a team, per 10-minute game (295 possessions in all). For scale (G1's report): the NBA has about 21 trips a team in 10 minutes, 8 steals per 100, and makes 49% with a defender 2 to 4 ft away, 43 to 45% with 4 ft or more.

More from the same four games (all seeds together; `analyse.js`'s whole table is in the commands' output):

- Turnovers by kind: lost ball (dribble or hold) stolen 77; bad pass stolen 18; bad pass out of bounds 8; lost ball out of bounds 5; shot out of bounds 4; violations 3. Steals 94, blocks 16 (5.4 per 100 trips).
- Defender hands or body on a live, non-shot ball: 100.7 per 100 trips (pokes off the dribble 67; on a pass 49; on a dribble or held ball 159; other loose 89).
- Threes 27.4% of shots, 60.0% made; FG 68.7%, eFG 76.9%; 105.4 points per 100 trips.
- Shots by kind: jumper 82 (61%), dunk 88 (82%), layup 29 (55%), set 2 (0%).
- Possession: 8.2 s of game clock on average (median 7.5); dribbles 9.2 a trip, 2.22 a touch; 1.54 s a touch.
- The game's own `defDist` (the bound guard, not the nearest of five): 0-2 ft 30 shots, 73% in; 2-4 ft 60, 53%; 4-6 ft 43, 74%; 6+ ft 68, 76%.

## G2: 2v2 half court, seeds 1 to 4

| Seed | Score | Possessions | FGA | FG% | Check balls | Shots within 1 s of the check | of them threes | Threes | Passes per possession |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 72-87 | 128 | 138 | 43% | 77 | 66 (48% of shots), 21% in | 66 (21% in) | 103 (75% of shots), 38% in | 0.21 |
| 2 | 91-91 | 123 | 133 | 48% | 74 | 63 (47% of shots), 30% in | 63 (30% in) | 104 (78% of shots), 50% in | 0.24 |
| 3 | 97-78 | 120 | 133 | 49% | 76 | 70 (53% of shots), 34% in | 70 (34% in) | 101 (76% of shots), 45% in | 0.22 |
| 4 | 65-78 | 114 | 125 | 42% | 64 | 58 (46% of shots), 21% in | 58 (21% in) | 101 (81% of shots), 39% in | 0.26 |
| **All 4** | | 485 | 529 | 46% | 291 | 257 (49% of shots), 27% in | 257 (27% in) | 409 (77% of shots), 43% in | 0.23 |

Possessions are both teams' together. Every shot within a second of the check was a three.

More from `summarize.js` (all four games): 60.6 possessions a team, 1.36 points a possession; turnovers 4.3 a team (steals 2.1, out of bounds 2.1); blocks 2.5 a team; offensive rebounds 29%; dribbles 2.7 a trip; touches 1.43 a trip; the top shooter takes 81% of his team's shots. Nearest opponent at the release: 0-0.6 m 6 shots (67% in), 0.6-1.2 m 286 (30%), 1.2-1.8 m 109 (59%), 1.8 m+ 128 (68%). Jump shots from 10 ft: catch-and-shoot 57 (68%), pull-up 111 (72%), no dribble and not off a catch (the check-ball shot) 259 (27%).

## Regression check on `start`

`cd <start checkout> && node tools/regression.js --node` printed:

```
Headless sim: same as baseline: behaviour unchanged.
```

(exit code 0). Every builder must get this same line with all their new switches off.

## The commands (to rerun on any branch)

From a checkout of ZBallSwarm that has `main` (the scripts are read from it with `git show`), with the branch to measure checked out somewhere else and `npm ci` done there:

```
git worktree add ../start origin/start --detach      # or your own branch
(cd ../start && npm ci)
sh reports/measure/measure.sh ../start /tmp/before    # seeds 1 to 4; about 4 to 5 minutes on 4 cores
SEEDS="11 12 13 14" sh reports/measure/measure.sh ../mybranch /tmp/check   # the checker's seeds
(cd ../start && node tools/regression.js --node)
```

`measure.sh` copies G1's and G2's scripts out of `main`, points them at the game with `ZBALL_GAME`, plays the 4 + 4 games side by side, and prints both tables above (`g1-table.md`, `g2-table.md` in the output folder); `g1/all.md` is G1's whole table and `g2/summary.txt` G2's. By hand, one game each:

```
ZBALL_GAME=/path/to/game/ node g1/play.js 1             # 5v5, seed 1 -> g1/data/base-seed1.json
node g1/analyse.js base                                  # G1's table over every seed in g1/data
ZBALL_GAME=/path/to/game/ node g2/play.js 2 half 1 off 10   # 2v2 half court, seed 1 -> g2/results/
node g2/summarize.js                                     # G2's table
node reports/measure/checkball.js g2/results             # shots within 1 s of the check ball, per seed
```

The same seed gives the same game: these runs reproduced G1's and G2's scores, possessions and shots exactly. A 5v5 game takes about 80 to 130 s of wall time here, a 2v2 half-court game about 55 s (4 cores, 8 games at once).

## Not checked

- I did not watch any game; these are counts only.
- Whether 15955a0 (the research copy) already had M159 and M168: that copy is not in this repo (see "Why the numbers equal the research's").
- Only 4 games each: 201 shots in 5v5 and 529 in 2v2, so a single band (for example 4 ft or more in 5v5, 93 shots) moves by several points from seed to seed, as the per-seed rows show.
