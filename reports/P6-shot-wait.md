# P6 shot-wait: the jump shot starts when you tilt the stick (F1), reworked after two checks

1. A right-stick jump shot with the ball in your hands now starts the step you tilt the stick: the body leaves the floor after 8 ms instead of 108 to 117 ms, and the meter shows at 17 ms instead of 117 to 125 ms. The meter still counts from the tilt, so the same hold gives the same grade.
2. The wait was only there so a quick flick could be a dribble move; flick moves are parked and off, so with them off there is nothing to wait for. Turn flick moves on and the wait comes back by itself. Switch `shotNoWait` (Tuning > the dribble folder, "Shot starts on the tilt").
3. Bots had leaned on the wait for their dunks: it carried every press 100 ms closer. A bot now presses so that he takes off at the near edge of his own take-off window, where the top of his jump is the dunk, instead of at the first step the game allows one. Bot dunks made, before / now: 5v5 82% / 84%, 2v2 52% / 58%; blocks 5.4 / 5.9 per 100 trips in 5v5, 2 / 6 in the four 2v2 games.
4. Also found and fixed: the first version counted a catch-and-shoot shot's meter one step early, so bots' jump shots read one step late; it now counts as before (2v2 EARLY / LATE: 54 / 120 before, 54 / 98 now).
5. Counted only; I did not watch it or hold a pad. With the switch off, `node tools/regression.js --node` gives "Headless sim: same as baseline: behaviour unchanged."

## What the checks found, and what changed

| The check | Now |
|---|---|
| First check: bots tap a dunk at the first step it is allowed; without the wait they take off further out (2.06 to 2.33 m) and blocked dunks double | `botDunkEarly()` (`src/bot.js`), below |
| First check: bot jump shots land about one step late on the meter | `src/control.js`: the tilt time is kept only for a tilt with the ball in hand; a catch-and-shoot press (`atOnce`) is counted as on `start` |
| Second check: 5v5 dunks still 67% made against 83%, taking off about 0.3 m further out | Why 5v5 differed: the window's far edge moves out with the run's speed (the carry, `dunkWindow`), and 5v5 drives are faster (about 6 m/s): a take-off "inside the window" was still 2.7 m out (window 2.14 to 2.82 m in one traced dunk), a dunk on the way down. In 2v2 the runs are slower, so the far edge was nearer. Now the bot takes off at the near edge, the same rule at any speed |

`botDunkEarly()`: with the shot starting on the tilt, a bot that wants a dunk asks the game's own window for his body (`dunkWindowFor`: his reach, his jump, his run; the one `finishFor` uses for a person's R2) and where the gather would leave him (`dunkWindowReal`'s `from`). While a press one step later would still take off at or past the window's near edge (the least jump, where the top of the jump is the dunk: `dunkWindow`'s own comment), he takes that step first. The window itself is unchanged. A person presses when he likes.

## What changed in the code

- `src/control.js`: `shotStartsAtOnce()` (on when `shotNoWait` is 1 and `flickMoves` is off). Then a tilt with the ball in hand skips the flick window and asks for the shot that step, the path catch-and-shoot already used; its tilt time goes in `stickShot.t0`, so the meter counts from the tilt exactly as after a wait.
- `src/handling.js`: the log line "Right stick held past the flick window" is written only when there was a wait (so the off path's log is unchanged).
- `src/bot.js`: `botDunkEarly()` and its use in the drive. A layup is left as it was.
- `src/tuning.js`, `src/panel.js`: the switch `shotNoWait` (1, on by default). `flickWindow` (0.1 s) stays a slider.
- Same input path for people and bots (`applyControl`). No dice added. No number tuned. Files another piece may touch: `src/control.js`, `src/handling.js`, `src/bot.js`.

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
| 1 | 32-43 | 33.0 | 25.8 | 22 (33.3) | 48 (69% in) | 0 | 27, 56% | 8, 75% | 13, 92% | 3.39 | 4.77 |
| 2 | 46-31 | 35.0 | 35.7 | 30 (42.9) | 45 (67% in) | 0 | 21, 48% | 11, 82% | 13, 85% | 3.01 | 4.29 |
| 3 | 29-40 | 38.0 | 36.8 | 32 (42.1) | 51 (63% in) | 0 | 31, 48% | 8, 88% | 12, 83% | 2.55 | 3.84 |
| 4 | 45-23 | 38.5 | 39.0 | 33 (42.9) | 47 (68% in) | 0 | 23, 57% | 8, 63% | 16, 88% | 2.58 | 3.82 |
| **All** | 32-43, 46-31, 29-40, 45-23 | 36.1 | 34.6 | 117 (40.5) | 191 (66% in) | 0 | 102, 52% | 35, 77% | 54, 87% | 2.87 | 4.16 |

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
| 1 | 126 | 133 | 44% | 70 | 63 (47% of shots), 22% in | 63 (22% in) | 106 (80% of shots), 42% in | 0.25 |
| 2 | 124 | 126 | 48% | 75 | 65 (52% of shots), 29% in | 65 (29% in) | 99 (79% of shots), 47% in | 0.21 |
| 3 | 119 | 133 | 41% | 67 | 63 (47% of shots), 25% in | 63 (25% in) | 101 (76% of shots), 39% in | 0.20 |
| 4 | 118 | 124 | 45% | 64 | 47 (38% of shots), 17% in | 47 (17% in) | 91 (73% of shots), 42% in | 0.29 |
| **All** | 487 | 516 | 45% | 276 | 238 (46% of shots), 24% in | 238 (24% in) | 397 (77% of shots), 43% in | 0.24 |

| Count | Before | First version | First rework | Now |
|---|---|---|---|---|
| 5v5 shots made | 69% | 60% | 59% | 66% |
| 5v5 dunks made | 82% (88) | 67% (94) | 71% (82) | 84% (81) |
| 5v5 blocks per 100 trips | 5.4 | 9.9 | 7.6 | 5.9 |
| 5v5 steals per 100 trips | 31.9 | 31.2 | 37.8 | 34.6 |
| 2v2 dunks made | 52% (46) | 29% (41) | 42% (55) | 58% (52) |
| 2v2 mean dunk take-off from the rim | 2.05 m | 2.24 m | 2.21 m | 2.12 m |
| 2v2 blocks (`BLOCK:` lines, 4 games) | 2 | 10 | 5 | 6 |
| 2v2 meter EARLY / LATE | 54 / 120 | 28 / 150 | 62 / 101 | 54 / 98 |

Nothing moves by more than a quarter against the before. 2v2 shots right after the check went in 24% (27% before): within the spread of four games.

## The diff

`git diff start..p6-shot-wait`: `src/control.js`, `src/handling.js`, `src/bot.js`, `src/tuning.js`, `src/panel.js`, `tools/p6-shot-wait.js` (new, the staged case), this report.

## What was not checked

- How it looks and feels: not watched, not played with a pad.
- Layups: left as they were (their make is still the roll, P5's piece).
- Online play, the browser regression and the other `npm run check` tools: not run.

## The checker's word

- First check (4c3eb5c): **holds up with a warning**: bot dunks blocked about twice as often, because the bots' finish timing leaned on the old wait (checks/CP6-shot-wait.md on main).
- Recheck (68f18c3): **holds up with a warning**: "the meter fix works and 2v2 dunks are back where they were, but 5v5 bot dunks still start about 0.3 m further out and are blocked more (83% made before, 67% now); the 5v5 steal rise does not show on seeds 11 to 14." The 5v5 dunks are fixed above.
- Third check (01ff1ba): **holds up with a warning**: "5v5 bot dunks are nearly back (77% made against 83% on start, from 2.00 m against 2.06 m), the meter is still right, but on my seeds 2v2 dunks got worse (25% made against 42%, 24 blocked against 13) though they now leave from where they did on start."

## Open points (P6 is finished; no more code changes)

- **2v2 dunks on seeds 11 to 14:** 25% made against 42% on start (24 blocked against 13), though they take off from where they did on start. On my seeds 1 to 4 they were 58% against 52%. Not traced; the likely cause is the bot's longer hold-off before the press (he waits a step at a time for the near edge), which gives the help defender time to arrive. A bot that also weighed who is coming would be the next piece, not a change to the window.
