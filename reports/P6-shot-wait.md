# P6 shot-wait: the jump shot starts when you tilt the stick (F1)

1. A right-stick jump shot with the ball in your hands now starts the step you tilt the stick: the body leaves the floor after 8 ms instead of 108 to 117 ms, and the meter shows at 17 ms instead of 117 to 125 ms. The meter still counts from the tilt, so the same hold gives the same grade.
2. The wait was only there so a quick flick could be a dribble move; flick moves are parked and off, so with them off there is nothing to wait for. Turn flick moves on and the wait comes back by itself. Switch `shotNoWait` (Tuning > the dribble folder, "Shot starts on the tilt").
3. The body now jumps 100 ms earlier against the same release, so the ball leaves near the top of the jump (3 to 5 cm higher) instead of on the way up. Defenders, people and bots alike, also see the shot start 100 ms sooner: blocks went from 5.4 to 9.9 per 100 trips in 5v5 and from 2 to 10 in the four 2v2 games.
4. Bots' dunks and layups got worse (5v5 dunks 82% to 67%; 2v2 dunks 52% to 29%, layups 38% to 24%). Cause found: a bot taps the finish the first step one is possible, and the old wait was carrying it 100 ms (about 0.2 m) closer before take-off: mean dunk take-off 2.05 m from the rim before, 2.24 m now. The bot's timing leaned on the hidden wait; the next fix is the bot choosing its take-off step, not putting the wait back.
5. Counted only; I did not watch it or hold a pad. With the switch off, `node tools/regression.js --node` gives "Headless sim: same as baseline: behaviour unchanged."

## What changed in the code

- `src/control.js`: `shotStartsAtOnce()` (on when `shotNoWait` is 1 and `flickMoves` is off). Then a tilt with the ball in hand skips the flick window and asks for the shot that step, the same path catch-and-shoot already used. Its tilt time goes in `stickShot.t0`, so the meter counts from the tilt exactly as after a wait (staged case: grade 82% at 0.49 s with the switch on and off).
- `src/handling.js`: the log line "Right stick held past the flick window" is written only when there was a wait (so the off path's log is unchanged).
- `src/tuning.js`, `src/panel.js`: the switch `shotNoWait` (1, on by default) and its slider. `flickWindow` (0.1 s) stays a slider and is used again when flick moves are on or the switch is off.
- Same for people and bots: both go through `applyControl`. No dice added. No number tuned.
- Files another piece may touch: `src/control.js` and `src/handling.js` (P3 `turnRate` and P5 `shotPhys` may touch the shot start).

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

## Counts: before (`start`, = `reports/before.md` on main) and after (this branch, switch on), seeds 1 to 4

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
| 1 | 30-39 | 32.0 | 25.0 | 20 (31.3) | 53 (60% in) | 0 | 33, 45% | 7, 71% | 13, 92% | 3.27 | 4.63 |
| 2 | 33-22 | 37.0 | 36.5 | 32 (43.2) | 46 (50% in) | 0 | 29, 31% | 8, 75% | 9, 89% | 2.85 | 4.07 |
| 3 | 29-37 | 38.0 | 40.8 | 35 (46.1) | 47 (64% in) | 0 | 24, 58% | 7, 71% | 16, 69% | 2.58 | 3.91 |
| 4 | 46-37 | 39.0 | 21.8 | 24 (30.8) | 58 (64% in) | 0 | 25, 32% | 21, 86% | 12, 92% | 2.64 | 3.87 |
| **All** | 30-39, 33-22, 29-37, 46-37 | 36.5 | 31.2 | 111 (38.0) | 204 (60% in) | 0 | 111, 41% | 43, 79% | 50, 84% | 2.82 | 4.10 |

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
| 1 | 117 | 137 | 42% | 69 | 63 (46% of shots), 32% in | 63 (32% in) | 96 (70% of shots), 43% in | 0.24 |
| 2 | 120 | 128 | 46% | 68 | 58 (45% of shots), 29% in | 58 (29% in) | 104 (81% of shots), 46% in | 0.24 |
| 3 | 124 | 130 | 48% | 73 | 60 (46% of shots), 28% in | 60 (28% in) | 102 (78% of shots), 53% in | 0.27 |
| 4 | 124 | 131 | 47% | 71 | 63 (48% of shots), 32% in | 63 (32% in) | 112 (85% of shots), 52% in | 0.22 |
| **All** | 485 | 526 | 46% | 281 | 244 (46% of shots), 30% in | 244 (30% in) | 414 (79% of shots), 49% in | 0.24 |

What moved, and why:

| Count | Before | After | Why |
|---|---|---|---|
| 5v5 blocks per 100 trips | 5.4 | 9.9 | the defender sees the shot start 100 ms sooner before the same release (`Shot seen` is logged at the shot's start), and the ball leaves later in the jump |
| 2v2 blocks (4 games, `BLOCK:` lines) | 2 | 10 | the same |
| 5v5 FG% | 69% | 60% | more blocks, and dunks missing more (below) |
| 5v5 dunks made | 82% (88) | 67% (94) | bots take off further out: they tap the finish the first step one is possible, which the wait used to carry 100 ms closer |
| 2v2 dunks / layups made | 52% / 38% | 29% / 24% | the same: mean dunk take-off 2.05 m from the rim before, 2.24 m after (77 and 70 take-offs) |
| 2v2 threes made | 43% | 49% | not found; the shot itself is still the roll (P5's piece); the games diverge from the first changed shot, so this may be noise in 4 games |
| 2v2 meter EARLY / LATE (from the logs) | 54 / 120 | 28 / 150 | the meter reads about one physics step (8 ms) later than the bot's planned hold, against 2 to 8 ms before; I did not find why (a person's hold gives the same grade on and off, staged case) |

Steals, turnovers, trips, passes and touches did not move by more than a quarter (steals 31.9 to 31.2 per 100 trips, passes 2.84 to 2.82 a trip).

## The diff

`git diff start..p6-shot-wait`: `src/control.js` (+6 -3), `src/handling.js` (+1 -1), `src/tuning.js` (+1), `src/panel.js` (+1), `tools/p6-shot-wait.js` (new, the staged case), this report.

## What was not checked

- How it looks and feels: not watched, not played with a pad. F1 says CJ's target is a visible answer within 100 ms; the body now leaves the floor at 8 ms, but whether that reads as "visible" is for watching.
- The bots' finish timing (point 4) is left as it is: it is the bot's choice of when to tap, outside this piece. The off switch gives the old behaviour.
- Why the bots' meter reads one step later on average (last row) is not found.
- Online play (the guest's stick goes through the same `applyControl`), the browser regression (`npm run check`, needs Chromium) and the other `npm run check` tools: not run; only `node tools/regression.js --node`, which with the switch on differs from the baseline, as it must (the shot starts sooner).

## The checker's word

Not checked yet.
