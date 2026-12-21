# P6 crash-read: crash the glass or get back by the read of the flight (CD1), reworked after two checks

1. After his own shot a bot no longer draws a random number to choose between following it in and getting back. He follows it in when he would get to the likely rebound spot before any opponent would: whoever gets there first, no margin.
2. Every man in the race, the shooter and each opponent, does what his body must: he starts when he could read the shot in the air (his own reaction, decision time and IQ flight read), turns from where his body faces to the spot at the game's own turn rate, then runs with a real body's first push (about 7 m/s² at quickness 75; 6.3 at 50, 7.7 at 99) and top speed (8.0 / 8.5 / 9.0 m/s at speed 50 / 75 / 99), from BRIEF.md's 21 Dec 13:37 section. The opponents are where he sees them, a reaction time late.
3. Bots crash little: 13 of 480 shots in the four 2v2 games (before, the draw: 100 of 482). Under 2 m from the rim he crashes 11 of 30; from a three, never: a defender nearer the rim still gets there first, now by a median 0.12 s (0.23 s before the turn was counted). Offensive rebounds: 2v2 29% to 23%, 5v5 31.5% to 28.2% of rebounds.
4. With the switch on, the profile's `crashRate` (the share of shots a bot follows in) is no longer read: the read replaces it. `flightRead` now sets how soon each man reads the flight.
5. Counted and staged only; I did not watch it. With the switch off, `node tools/regression.js --node` gives "Headless sim: same as baseline: behaviour unchanged." Switch `crashRead` (Tuning > the bots' IQ folder).

## What the checks found, and what changed

| The check | Now |
|---|---|
| First check: the opponent started at the release, with no reaction or decision | every man starts at `crashSeeT`: his own reaction (`react`, 0.18 s for a person who defends), `botDecide`, his IQ decision lag and `(1 - flightRead) × iqReadLag`; the shooter's own start (`flightGo`) gets the same flight-read term |
| First check: `crashLate` (0.45 s), sourced for the ball's fall, used as the margin of a footrace | removed, with the "in time" test that used it |
| First check: the bot read every opponent live | `menSeen(view())`: where each was a reaction time ago, carried on as he was moving |
| First check: `flightRead` and `crashRate` did nothing | `flightRead` is read (above); `crashRate` is replaced (point 4) |
| BRIEF.md's new section | real first push and top speed by each man's own ratings (sliders `crashPush`, `crashPushPer`, `crashTop`, `crashTopPer`) |
| Second check: the race left out what each body must do first, such as the defender turning to face the rim | `crashTurnT`: each man first turns from his own facing (`pl.yaw`, `def.yaw`, `mate.yaw` or his help state's) to the spot at `P.turnRate` (16, the rate every body in the game turns at, an exponential approach). He faces it once within `crashFaceTol` (10°): with that, the game's own standing about-face takes ln(180/10) / 16 = 0.18 s, which is what B1 and CB1 measured in the game. The same for both sides |

The game's bodies still run at today's top speed (7.0 m/s) and turn at today's rate; the race uses the real numbers for speed as BRIEF.md asks and the game's own turn, the same for both sides. When the merge raises top speed or P3 changes the turn, the race follows the sliders.

## What changed in the code

- `src/bot.js`: `crashPush(q)`, `crashTop(q)` (first push and top speed by his ratings, read from his kit as `src/ratings.js` reads them), `crashRunTime(d, v, a)` (from standing), `crashSeeT(q)` (when he starts), `crashYaw(q)` and `crashTurnT(...)` (the turn first), `crashCanGet(to, go, seen)`. In `rebound()` with the switch on: `this.crashing = crashCanGet(this.crashTo, this.flightGo, this.menSeen(this.view())).go`, and the log says why ("there in 1.36 s, Defender 2 in 1.53 s"). With it off, the old draw, taken at the same place in the random sequence.
- `src/tuning.js`, `src/panel.js`: `crashRead` (on), `crashPush` 7.0, `crashPushPer` 0.0286, `crashTop` 8.5, `crashTopPer` 0.0204, `crashFaceTol` 10°.
- Left as it was: the ±30% random spread on the shooter's decision time (`flightGo`), shared with every bot decision; CD1 names it as a separate draw.
- No `Math.random` added (one taken out with the switch on). Files another piece may touch: `src/bot.js`; `P.turnRate` is read, not changed (P3 `turnRate` may change it).

## Staged case (`node tools/p6-crash-read.js`)

The shooter 2, 4, 5.5 and 7 m in front of the rim, his defender either closing out 1 m in front of him or sagging 1.5 m off the rim; the shot goes up as the game aims it; both are people here (no bot), so each starts at 0.18 + 0.2 s, then turns, then runs. Run twice with the same seed: the same answers.

```
run 1
  shot from 2   m, defender closing out, rebound spot 1.5 m off the rim: CRASHES (there in 0.94 s, Defender in 1.26 s)
  shot from 4   m, defender closing out, rebound spot 1.6 m off the rim: CRASHES (there in 1.35 s, Defender in 1.37 s)
  shot from 5.5 m, defender closing out, rebound spot 2.2 m off the rim: CRASHES (there in 1.49 s, Defender in 1.58 s)
  shot from 7   m, defender closing out, rebound spot 2.8 m off the rim: CRASHES (there in 1.62 s, Defender in 1.67 s)
  shot from 2   m, defender sagging   , rebound spot 1.5 m off the rim: CRASHES (there in 0.94 s, Defender in 1.16 s)
  shot from 4   m, defender sagging   , rebound spot 1.6 m off the rim: gets back (there in 1.35 s, Defender in 1.16 s: beaten there)
  shot from 5.5 m, defender sagging   , rebound spot 2.2 m off the rim: gets back (there in 1.49 s, Defender in 1.33 s: beaten there)
  shot from 7   m, defender sagging   , rebound spot 2.8 m off the rim: gets back (there in 1.62 s, Defender in 1.48 s: beaten there)
run 2
  shot from 2   m, defender closing out, rebound spot 1.5 m off the rim: CRASHES (there in 0.94 s, Defender in 1.26 s)
  shot from 4   m, defender closing out, rebound spot 1.6 m off the rim: CRASHES (there in 1.35 s, Defender in 1.37 s)
  shot from 5.5 m, defender closing out, rebound spot 2.2 m off the rim: CRASHES (there in 1.49 s, Defender in 1.58 s)
  shot from 7   m, defender closing out, rebound spot 2.8 m off the rim: CRASHES (there in 1.62 s, Defender in 1.67 s)
  shot from 2   m, defender sagging   , rebound spot 1.5 m off the rim: CRASHES (there in 0.94 s, Defender in 1.16 s)
  shot from 4   m, defender sagging   , rebound spot 1.6 m off the rim: gets back (there in 1.35 s, Defender in 1.16 s: beaten there)
  shot from 5.5 m, defender sagging   , rebound spot 2.2 m off the rim: gets back (there in 1.49 s, Defender in 1.33 s: beaten there)
  shot from 7   m, defender sagging   , rebound spot 2.8 m off the rim: gets back (there in 1.62 s, Defender in 1.48 s: beaten there)
```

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
| 1 | 45-28 | 43.0 | 31.4 | 33 (38.4) | 58 (55% in) | 0 | 33, 33% | 7, 57% | 18, 94% | 2.19 | 3.31 |
| 2 | 40-47 | 43.5 | 40.2 | 39 (44.8) | 55 (69% in) | 0 | 31, 55% | 12, 83% | 12, 92% | 2.26 | 3.53 |
| 3 | 42-38 | 41.5 | 38.6 | 34 (41.0) | 53 (70% in) | 0 | 30, 63% | 10, 80% | 13, 77% | 2.43 | 3.80 |
| 4 | 29-35 | 43.0 | 45.3 | 41 (47.7) | 49 (55% in) | 0 | 24, 33% | 15, 67% | 10, 90% | 2.21 | 3.53 |
| **All** | 45-28, 40-47, 42-38, 29-35 | 42.8 | 38.9 | 147 (43.0) | 215 (62% in) | 0 | 118, 47% | 44, 73% | 53, 89% | 2.27 | 3.54 |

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
| 1 | 122 | 126 | 52% | 75 | 66 (52% of shots), 30% in | 66 (30% in) | 113 (90% of shots), 51% in | 0.25 |
| 2 | 123 | 130 | 45% | 73 | 62 (48% of shots), 31% in | 62 (31% in) | 104 (80% of shots), 46% in | 0.24 |
| 3 | 127 | 125 | 44% | 75 | 64 (51% of shots), 31% in | 64 (31% in) | 98 (78% of shots), 45% in | 0.20 |
| 4 | 119 | 133 | 44% | 76 | 69 (52% of shots), 28% in | 69 (28% in) | 110 (83% of shots), 43% in | 0.18 |
| **All** | 491 | 514 | 46% | 299 | 261 (51% of shots), 30% in | 261 (30% in) | 425 (83% of shots), 46% in | 0.21 |

The shooter's choice in the 2v2 logs, by distance from the rim:

| Shot from | Before (the draw): crashes | After: crashes |
|---|---|---|
| under 2 m | 24 of 44 | 11 of 30 |
| 2 to 4.5 m | 13 of 15 | 1 of 16 |
| 4.5 to 6.75 m | 1 of 20 | 1 of 16 |
| 6.75 m and out | 62 of 403 | 0 of 418 (later than the nearest opponent by a median 0.12 s) |

Moved by more than a quarter: the crash count (the piece itself). 2v2 offensive rebounds fell by about a fifth (29% to 23%). In 5v5: trips 36.9 to 42.8 a team (+16%), passes 2.84 to 2.27 a trip (-20%); the games take another course from the first shot on (one random draw a shot is gone), and a shooter who gets back is not at the rim when the ball comes off; I did not trace it further.

## The diff

`git diff start..p6-crash-read`: `src/bot.js`, `src/tuning.js`, `src/panel.js`, `tools/p6-crash-read.js` (new, the staged case), this report.

## What was not checked

- How it looks: not watched.
- A shooter in the air cannot run until he lands, nor can a defender who jumped to contest: the race starts both from the ground. Landing is left out for both sides.
- Whether real shooters crash at these rates: no number found for how often a shooter follows his own shot in.
- How sensitive it is: I did not sweep the sliders (first push, top speed, reaction, read lag, facing).
- The browser regression and the other `npm run check` tools: not run.

## The checker's word

- First check (9324784): **does not hold up**: a footrace with the opponent starting early and an unsourced 0.45 s margin (checks/CP6-crash-read.md on main).
- Recheck (375feb6): **holds up with a warning**: "it is now a read, not a threshold: both sides start by their own reaction, decision and flight read, no margin, and the answer follows where the men stand; but on threes the shooter loses the race by only 0.24 s (median), the size of things the race leaves out, such as the defender turning to face the rim." The turn is now counted (above).
- Third check (48a66ae): **holds up with a warning**: "still a read, and offensive rebounds are back near start's (2v2 27% against 26%, 5v5 30.5% against 31.8%), but the race is now even closer: on threes the shooter loses by 0.14 s (median), and moving the opponent's time by 0.1 s either way gives 8 or 170 crashes of 475."

## Open points (P6 is finished; no more code changes)

- **The race is close on threes.** The shooter loses by about 0.12 to 0.14 s (median), so a tenth of a second on either side, or the 10° facing slider (`crashFaceTol`), swings crashes from 8 to 170 of about 475 shots. Every number in the race is sourced or the game's own, but the answer sits right at their edge: what is still left out (landing after a jump, the shooter's follow-through) decides it. Worth watching before trusting the counts.
- Landing is left out for both sides (above).
