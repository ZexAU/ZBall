# P6 crash-read: crash the glass or get back by body and read (CD1)

1. After his own shot a bot no longer draws a random number to choose between following it in and getting back. He follows it in only if his own body can get to where the rebound is likely to land in time (by when the ball has reached the ring plus 0.45 s, the time a ball off the ring takes to fall to hand height), and no later than the nearest opponent can (plus the same 0.45 s). Each man's time is his distance at his own top speed.
2. The same shot with the same men in the same places now always gets the same choice (staged case below, run twice).
3. Bots crash far less: in the four 2v2 games, 8 of 479 shots against 100 of 482 before; 409 times he got back because a defender would be at the spot first, 62 because he would be too late. Under 2 m from the rim he still crashes about one shot in seven (7 of 52; before 24 of 44). This is the biggest change and it is the rule's "no later than the nearest opponent" part: I did not tune it, and it is the one to look at if CJ wants more crashing (the slider `crashLate` widens it).
4. Offensive rebounds barely moved in 2v2 (29% to 30%), and fell in 5v5 (31.5% to 24.6% of rebounds); in 5v5 only the shooter's choice is this code (team-mates off the ball choose their own way, `src/offball.js`). With the switch on, the profile's `crashRate` (share of shots a bot follows in) is no longer read.
5. Counted and staged only; I did not watch it. With the switch off, `node tools/regression.js --node` gives "Headless sim: same as baseline: behaviour unchanged." Switch `crashRead` (Tuning > the bots' IQ folder).

## What changed in the code

- `src/bot.js`: `crashRunTime(d, v)` (time to cover d metres from a standing start at top speed v, speeding up at `sprintAccel`) and `crashCanGet(to, H, go)`: the shooter's time to the rebound spot (from when he moves, his reaction and decision `flightGo`, at his own top speed `ownTop`), the time his shot needs to reach the ring's height coming down (from the ball's height and speed), and the nearest opponent's time to the same spot (from where each opponent is, `fivePos`, at each one's own top speed). In `rebound()`, with `crashRead` on, `this.crashing = crashCanGet(...).go`, and the log line says why ("there in 0.76 s; the ball at the ring in 0.78 s, Defender there in 0.36 s"). With it off, the old draw, taken at the same place in the random sequence.
- What he uses he can see: where the men are when the shot goes up, and his own shot. The rebound spot is still his read of the shot (`iqCrashRead`, `reboundPosition`), as before.
- `src/tuning.js`, `src/panel.js`: `crashRead` (1, on by default) and `crashLate` (0.45 s). `crashLate`'s source: physics, the fall of a ball off the ring from 3.05 m to about 2 m, √(2 × 1.05 / 9.81) = 0.46 s; the 2 m hand height is my choice.
- Left as it was: the ±30% random spread on his decision time (`flightGo`, `P.botDecide × (0.7 + 0.6 × random)`). CD1 names it as a separate draw, shared with every bot decision; it is not this piece.
- No `Math.random` added (one taken out when the switch is on). Files another piece may touch: `src/bot.js` (P2 `passRead` likely).

## Staged case (`node tools/p6-crash-read.js`)

The shooter 2, 4, 5.5 and 7 m in front of the rim, his defender either closing out 1 m in front of him or sagging 1.5 m off the rim; the shot goes up as the game aims it and his choice is asked as a bot asks it, moving 0.4 s after the release. Run twice with the same seed: the same answers.

```
run 1
  shot from 2   m, defender closing out, rebound spot 1.5 m off the rim: CRASHES (there in 0.76 s; the ball at the ring in 0.78 s, Defender there in 0.36 s)
  shot from 4   m, defender closing out, rebound spot 1.6 m off the rim: gets back (there in 1.13 s; the ball at the ring in 1.07 s, Defender there in 0.56 s: beaten there)
  shot from 5.5 m, defender closing out, rebound spot 2.2 m off the rim: gets back (there in 1.26 s; the ball at the ring in 1.22 s, Defender there in 0.72 s: beaten there)
  shot from 7   m, defender closing out, rebound spot 2.8 m off the rim: gets back (there in 1.39 s; the ball at the ring in 1.34 s, Defender there in 0.85 s: beaten there)
  shot from 2   m, defender sagging   , rebound spot 1.5 m off the rim: gets back (there in 0.76 s; the ball at the ring in 0.78 s, Defender there in 0.29 s: beaten there)
  shot from 4   m, defender sagging   , rebound spot 1.6 m off the rim: gets back (there in 1.13 s; the ball at the ring in 1.07 s, Defender there in 0.28 s: beaten there)
  shot from 5.5 m, defender sagging   , rebound spot 2.2 m off the rim: gets back (there in 1.26 s; the ball at the ring in 1.22 s, Defender there in 0.42 s: beaten there)
  shot from 7   m, defender sagging   , rebound spot 2.8 m off the rim: gets back (there in 1.39 s; the ball at the ring in 1.34 s, Defender there in 0.55 s: beaten there)
run 2
  shot from 2   m, defender closing out, rebound spot 1.5 m off the rim: CRASHES (there in 0.76 s; the ball at the ring in 0.78 s, Defender there in 0.36 s)
  shot from 4   m, defender closing out, rebound spot 1.6 m off the rim: gets back (there in 1.13 s; the ball at the ring in 1.07 s, Defender there in 0.56 s: beaten there)
  shot from 5.5 m, defender closing out, rebound spot 2.2 m off the rim: gets back (there in 1.26 s; the ball at the ring in 1.22 s, Defender there in 0.72 s: beaten there)
  shot from 7   m, defender closing out, rebound spot 2.8 m off the rim: gets back (there in 1.39 s; the ball at the ring in 1.34 s, Defender there in 0.85 s: beaten there)
  shot from 2   m, defender sagging   , rebound spot 1.5 m off the rim: gets back (there in 0.76 s; the ball at the ring in 0.78 s, Defender there in 0.29 s: beaten there)
  shot from 4   m, defender sagging   , rebound spot 1.6 m off the rim: gets back (there in 1.13 s; the ball at the ring in 1.07 s, Defender there in 0.28 s: beaten there)
  shot from 5.5 m, defender sagging   , rebound spot 2.2 m off the rim: gets back (there in 1.26 s; the ball at the ring in 1.22 s, Defender there in 0.42 s: beaten there)
  shot from 7   m, defender sagging   , rebound spot 2.8 m off the rim: gets back (there in 1.39 s; the ball at the ring in 1.34 s, Defender there in 0.55 s: beaten there)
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
| 1 | 47-20 | 38.0 | 35.5 | 32 (42.1) | 49 (59% in) | 0 | 31, 48% | 9, 78% | 9, 78% | 2.51 | 3.89 |
| 2 | 40-34 | 40.0 | 38.8 | 35 (43.8) | 51 (61% in) | 0 | 22, 32% | 8, 75% | 21, 86% | 2.50 | 3.76 |
| 3 | 27-42 | 42.5 | 34.1 | 40 (47.1) | 46 (67% in) | 0 | 27, 48% | 8, 100% | 11, 91% | 2.59 | 3.76 |
| 4 | 40-29 | 42.5 | 37.6 | 37 (43.5) | 51 (63% in) | 0 | 25, 48% | 10, 60% | 16, 88% | 2.46 | 3.59 |
| **All** | 47-20, 40-34, 27-42, 40-29 | 40.8 | 36.5 | 144 (44.2) | 197 (62% in) | 0 | 105, 45% | 35, 77% | 57, 86% | 2.52 | 3.75 |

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
| 1 | 106 | 129 | 42% | 60 | 54 (42% of shots), 28% in | 54 (28% in) | 102 (79% of shots), 45% in | 0.43 |
| 2 | 122 | 133 | 50% | 79 | 69 (52% of shots), 32% in | 69 (32% in) | 103 (77% of shots), 46% in | 0.16 |
| 3 | 121 | 134 | 47% | 75 | 65 (49% of shots), 32% in | 65 (32% in) | 103 (77% of shots), 47% in | 0.23 |
| 4 | 122 | 130 | 41% | 65 | 56 (43% of shots), 23% in | 56 (23% in) | 101 (78% of shots), 42% in | 0.28 |
| **All** | 471 | 526 | 45% | 279 | 244 (46% of shots), 29% in | 244 (29% in) | 409 (78% of shots), 45% in | 0.27 |

The shooter's choice in the 2v2 logs ("shot up from ... m: crashes / gets back"), by distance from the rim:

| Shot from | Before: crashes of shots | After: crashes of shots |
|---|---|---|
| under 2 m | 24 of 44 | 7 of 52 |
| 2 to 4.5 m | 13 of 15 | 1 of 10 |
| 4.5 to 6.75 m | 1 of 20 | 0 of 15 |
| 6.75 m and out | 62 of 403 | 0 of 402 |

What moved by more than a quarter: the crash count itself (the point of the piece, reason in line 3). Elsewhere: 5v5 offensive rebound share 31.5% to 24.6% (a fifth), turnovers 38.0 to 44.2 per 100 trips and trips 36.9 to 40.8 a team (the games take a different course from the first shot on, because one random draw a shot is gone; and a shooter who gets back is not at the rim for the loose ball). 2v2 passes a trip 0.23 to 0.27, made up of one game (seed 1: 0.43); I did not find why that game passes more.

## The diff

`git diff start..p6-crash-read`: `src/bot.js` (+23 -2), `src/tuning.js` (+2), `src/panel.js` (+2), `tools/p6-crash-read.js` (new, the staged case), this report.

## What was not checked

- How it looks: not watched.
- Whether real players crash at these rates: no number found for how often a shooter follows his own shot in. The rule's "first there" part is a judgement, not a measured fact; with it bots almost never crash against a defender who sags.
- A person's own crash is his own stick, so "the same for people and bots" holds; a bot team-mate off the ball (`src/offball.js`) is not this code.
- The browser regression and the other `npm run check` tools: not run.

## The checker's word

Not checked yet.
