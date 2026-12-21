# P6 shot-wait: the jump shot starts when you tilt the stick (F1), reworked after the check

1. A right-stick jump shot with the ball in your hands now starts the step you tilt the stick: the body leaves the floor after 8 ms instead of 108 to 117 ms, and the meter shows at 17 ms instead of 117 to 125 ms. The meter still counts from the tilt, so the same hold gives the same grade.
2. The wait was only there so a quick flick could be a dribble move; flick moves are parked and off, so with them off there is nothing to wait for. Turn flick moves on and the wait comes back by itself. Switch `shotNoWait` (Tuning > the dribble folder, "Shot starts on the tilt").
3. Reworked after the check: a bot now presses for a dunk when the gather would leave him inside his own take-off window (where his reach, jump and run make the dunk), not at the first step the game allows one. Bot dunks made: 2v2 52% before, 29% in the first version, 42% now; 5v5 82%, 67%, 71%. Mean 2v2 take-off 2.05 m, 2.24 m, 2.21 m from the rim: better, not back to where the wait put it (below).
4. Also found and fixed: bots' jump shots read about one step late on the meter. A catch-and-shoot shot (which never waited) had its meter counted one step earlier by the first version; it now counts as before. 2v2 meter grades: EARLY / LATE 54 / 120 before, 28 / 150 first version, 62 / 101 now.
5. Counted only; I did not watch it or hold a pad. With the switch off, `node tools/regression.js --node` gives "Headless sim: same as baseline: behaviour unchanged."

## What the check found, and what changed (checks/CP6-shot-wait.md on main: "holds up with a warning")

| The check | Now |
|---|---|
| Bots tap a dunk at the first step it is allowed; with the wait gone they take off further out (2.06 to 2.33 m) and blocked dunks double | `botDunkEarly()` (`src/bot.js`): while the shot starts on the tilt, a bot that wants a dunk takes one more step while his take-off (where the gather leaves him, `dunkWindowReal`'s `from`) would be past the far edge of his own window. The window is the game's, the same one `finishFor` uses for a person's R2; the window itself is unchanged |
| Bot jump shots land about one step late on the meter | `src/control.js`: the tilt time is kept only for a tilt with the ball in hand; a catch-and-shoot press (`atOnce`) is counted as on `start` |

What is left: the take-off is now inside the window, but nearer its far edge than when the wait carried the press 100 ms in (2.21 against 2.05 m), so 2v2 dunks still make 42% against 52%, and blocks are 5 in the four 2v2 games against 2 (10 in the first version), 7.6 per 100 trips in 5v5 against 5.4 (9.9). Where in his window a person takes off (the near edge, a dunk at the top of the jump; the far edge, on the way down) has no source I found; I did not pick a point in it.

## What changed in the code

- `src/control.js`: `shotStartsAtOnce()` (on when `shotNoWait` is 1 and `flickMoves` is off). Then a tilt with the ball in hand skips the flick window and asks for the shot that step, the path catch-and-shoot already used; its tilt time goes in `stickShot.t0`, so the meter counts from the tilt exactly as after a wait.
- `src/handling.js`: the log line "Right stick held past the flick window" is written only when there was a wait (so the off path's log is unchanged).
- `src/bot.js`: `botDunkEarly()` and its use in the drive (above). A layup is left as it was.
- `src/tuning.js`, `src/panel.js`: the switch `shotNoWait` (1, on by default). `flickWindow` (0.1 s) stays a slider.
- Same for people and bots: both go through `applyControl`. No dice added. No number tuned. Files another piece may touch: `src/control.js`, `src/handling.js`, `src/bot.js`.

## Staged case (`node tools/p6-shot-wait.js`)

One player alone, 6 m in front of the rim, right stick up and held to the green centre (480 ms), then let go. Times in ms after the tilt.

```
Right stick up at 0 ms, held to the green centre, then let go. Times in ms after the tilt.
state    shotNoWait  hold  shot starts  meter shows  leaves floor  ball leaves hand  ball height  body up  grade
held     0           480   108          117          108           492               3.32 m       1.03 m   82% at 0.49 s, GREEN
held     1           480   8            17           8             492               3.36 m       1.06 m   82% at 0.49 s, GREEN
dribble  0           480   117          125          117           492               3.31 m       1.02 m   82% at 0.49 s, GREEN
dribble  1           480   8            17           8             492               3.36 m       1.06 m   82% at 0.49 s, GREEN
```

The ball leaves the hand at the same moment (492 ms) and the grade is the same; only the start of the body moves.

## Counts: before (`start`, = `reports/before.md` on main) and after (this branch as now, switch on), seeds 1 to 4

Before, 5v5 (G1):

| Seed | Score | Trips (a team) | Steals per 100 trips | Turnovers (per 100 trips) | Shots | Defender 0-2 ft: shots, made | Defender 2-4 ft: shots, made | Defender 4-6 ft: shots, made | Defender 6+ ft: shots, made | Passes per trip | Touches per trip |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40-51 | 38.5 | 28.6 | 27 (35.1) | 54 (74% in) | 0 | 24, 54% | 11, 91% | 19, 89% | 2.71 | 4.01 |
| 2 | 39-38 | 40.0 | 37.5 | 34 (42.5) | 48 (71% in) | 0 | 25, 48% | 9, 89% | 14, 100% | 2.54 | 3.76 |
| 3 | 37-31 | 33.5 | 35.8 | 26 (38.8) | 49 (63% in) | 0 | 33, 52% | 4, 100% | 12, 83% | 3.22 | 4.75 |
| 4 | 42-33 | 35.5 | 25.4 | 25 (35.2) | 50 (66% in) | 0 | 26, 50% | 15, 80% | 9, 89% | 2.97 | 4.14 |
| **All** | 40-51, 39-38, 37-31, 42-33 | 36.9 | 31.9 | 112 (38.0) | 201 (69% in) | 0 | 108, 51% | 39, 87% | 54, 91% | 2.84 | 4.14 |

After, 5v5:

| Seed | Score | Trips (a team) | Steals per 100 trips | Turnovers (per 100 trips) | Shots | Defender 0-2 ft: shots, made | Defender 2-4 ft: shots, made | Defender 4-6 ft: shots, made | Defender 6+ ft: shots, made | Passes per trip | Touches per trip |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 35-25 | 37.0 | 37.8 | 33 (44.6) | 47 (57% in) | 0 | 30, 50% | 9, 67% | 8, 75% | 3.01 | 4.27 |
| 2 | 49-28 | 41.5 | 37.3 | 37 (44.6) | 47 (72% in) | 0 | 20, 55% | 14, 79% | 13, 92% | 2.37 | 3.58 |
| 3 | 27-34 | 39.5 | 40.5 | 40 (50.6) | 44 (61% in) | 0 | 25, 36% | 8, 88% | 11, 100% | 2.57 | 3.67 |
| 4 | 24-33 | 34.0 | 35.3 | 31 (45.6) | 43 (58% in) | 0 | 29, 41% | 6, 100% | 8, 88% | 3.19 | 4.65 |
| **All** | 35-25, 49-28, 27-34, 24-33 | 38.0 | 37.8 | 141 (46.4) | 181 (62% in) | 0 | 104, 45% | 37, 81% | 40, 90% | 2.76 | 4.01 |

Before, 2v2 half court (G2):

| Seed | Possessions | FGA | FG% | Check balls | Shots within 1 s of the check | of them threes | Threes | Passes per possession |
|---|---|---|---|---|---|---|---|---|
| 1 | 128 | 138 | 43% | 77 | 66 (48% of shots), 21% in | 66 (21% in) | 103 (75% of shots), 38% in | 0.21 |
| 2 | 123 | 133 | 48% | 74 | 63 (47% of shots), 30% in | 63 (30% in) | 104 (78% of shots), 50% in | 0.24 |
| 3 | 120 | 133 | 49% | 76 | 70 (53% of shots), 34% in | 70 (34% in) | 101 (76% of shots), 45% in | 0.22 |
| 4 | 114 | 125 | 42% | 64 | 58 (46% of shots), 21% in | 58 (21% in) | 101 (81% of shots), 39% in | 0.26 |
| **All** | 485 | 529 | 46% | 291 | 257 (49% of shots), 27% in | 257 (27% in) | 409 (77% of shots), 43% in | 0.23 |

After, 2v2 half court:

| Seed | Possessions | FGA | FG% | Check balls | Shots within 1 s of the check | of them threes | Threes | Passes per possession |
|---|---|---|---|---|---|---|---|---|
| 1 | 118 | 132 | 40% | 68 | 59 (45% of shots), 25% in | 59 (25% in) | 90 (68% of shots), 39% in | 0.21 |
| 2 | 121 | 130 | 42% | 65 | 56 (43% of shots), 21% in | 56 (21% in) | 100 (77% of shots), 42% in | 0.26 |
| 3 | 122 | 126 | 48% | 70 | 55 (44% of shots), 36% in | 55 (36% in) | 95 (75% of shots), 46% in | 0.26 |
| 4 | 121 | 131 | 39% | 64 | 60 (46% of shots), 20% in | 60 (20% in) | 102 (78% of shots), 39% in | 0.21 |
| **All** | 482 | 519 | 42% | 267 | 230 (44% of shots), 26% in | 230 (26% in) | 387 (75% of shots), 42% in | 0.24 |

| Count | Before | First version | Now | Why |
|---|---|---|---|---|
| 5v5 blocks per 100 trips | 5.4 | 9.9 | 7.6 | defenders see the shot start 100 ms sooner before the same release; dunks from further out |
| 2v2 blocks (`BLOCK:` lines, 4 games) | 2 | 10 | 5 | the same |
| 5v5 dunks made | 82% (88) | 67% (94) | 71% (82) | take-off nearer the far edge of the window |
| 2v2 dunks made | 52% (46) | 29% (41) | 42% (55) | the same: mean take-off 2.05, 2.24, 2.21 m |
| 2v2 meter EARLY / LATE | 54 / 120 | 28 / 150 | 62 / 101 | the catch-and-shoot meter fix |
| 5v5 steals per 100 trips; turnovers per 100 | 31.9; 38.0 | 31.2; 38.0 | 37.8; 46.4 | not traced: a bot who waits a step before his dunk is one more step in reach of a hand (238 waits logged in 2v2); the games also take another course from the first changed shot |

## The diff

`git diff start..p6-shot-wait`: `src/control.js`, `src/handling.js`, `src/bot.js`, `src/tuning.js`, `src/panel.js`, `tools/p6-shot-wait.js` (new, the staged case), this report.

## What was not checked

- How it looks and feels: not watched, not played with a pad.
- Where in his window a person takes off for a dunk (above); layups are left as they were.
- Why steals rose to 37.8 per 100 trips (last row): not traced, a quarter-or-less move.
- Online play, the browser regression and the other `npm run check` tools: not run.

## The checker's word

First check (4c3eb5c): holds up with a warning (checks/CP6-shot-wait.md). This rework is not checked yet.
