Does not hold up: the draw is gone, but what decides now is a footrace the opponent always starts early, with a 0.45 s margin borrowed from the ball's fall; change either choice and crashes go from 20 to 337 of 477 shots, so it is a hidden threshold, not a read of the body.

# Check of P6 crash-read (switch `crashRead`, branch `p6-crash-read`)

Checked 21 Dec 2026 by the checker, who saw none of the building. Branch at 9324784. I counted, staged and read the logs; I did not watch a game.

## What I did

- `npm ci`, then G1's 5v5 and G2's 2v2 half court on seeds 11 to 14 (`SEEDS="11 12 13 14" sh reports/measure/measure.sh`) on `start`, on this branch as pushed (switch on), and on this branch with `crashRead: 0` in `src/tuning.js` (switch off, a local edit, not committed).
- `node tools/regression.js --node` with the switch off.
- `git diff start..p6-crash-read` read line by line, with what it calls (`ownTop` in src/help.js, `fivePos` in src/five.js, `Bot.rebound`).
- The builder's staged case, `node tools/p6-crash-read.js`: same output as in the report, twice.
- Every bot's crash-or-back line in the four 2v2 logs (477 shots) recomputed from the times it prints, then again with other choices (below).

## Switch off equals start

- Regression with the switch off: "Headless sim: same as baseline: behaviour unchanged."
- Seeds 11 to 14 with the switch off: both tables are identical to `start`, every score and count.

## The rules (from the diff)

- One `Math.random` taken out when the switch is on, none added; the same men in the same places give the same choice (the staged case, run twice). That part is what CD1 asked for.
- One switch (`crashRead`) and one slider (`crashLate`), both on the panel; no shared switch; only `src/bot.js` changed in play code.
- **But the decision is not made by the bodies.** `crashCanGet` says crash only if the shooter is at the likely rebound spot (1) by the time the ball reaches the ring plus `crashLate`, and (2) no later than the nearest opponent plus `crashLate`. In (2):
  - the shooter's time starts after his own reaction and decision (`flightGo`, 0.37 s on average in my games), but **each opponent's starts at the release, with no reaction or decision at all**. A defender has to see the shot go up as well;
  - **`crashLate` (0.45 s) is sourced for something else**: the fall of a ball off the ring to hand height. Used as the margin in a footrace between two men, it has no source; it is a number on which the choice tips;
  - the report gives no source that "first to the spot" is how a shooter decides to follow his shot. A crash is a fight for position against a defender who is usually nearer the rim; this rule says that defender nearly always wins it before it starts.
- **The bot is told more than a person sees.** He reads every opponent where they are at that very step (`fivePos`, live positions) and each one's own top speed from his kit; his other reads see his reaction time late (`this.view()`). BRIEF: "A bot is never told what it could not see; it sees as late as a person would."
- **Two stats stop doing anything.** With the switch on, the IQ read `flightRead` ("crash or get back from the shot in the air") and the profile's `crashRate` are no longer read in this choice; the report names `crashRate` but not `flightRead`.

## How much the choice of numbers decides (2v2, seeds 11 to 14, 477 shots)

From the times each bot prints ("there in 1.75 s; the ball at the ring in 1.37 s, Defender there in 0.86 s", "moving in 392 ms"):

| Rule | Shots he crashes | Under 2 m | 2 to 4.5 m | 4.5 to 6.75 m | Threes |
|---|---|---|---|---|---|
| start (the draw) | 110 of 486 | 38 of 57 | 14 of 22 | 2 of 13 | 56 of 394 |
| As built (opponent starts at the release, margin 0.45 s) | 20 of 477 | 16 of 50 | 4 of 19 | 0 of 13 | 0 of 395 |
| Opponent given the shooter's own start, margin 0.45 s | 337 | 19 of 50 | 9 of 19 | 8 of 13 | 301 of 395 |
| Opponent given the shooter's own start, no margin | 10 | 8 of 50 | 2 of 19 | 0 of 13 | 0 of 395 |
| In time only, no race | 422 | 19 of 50 | 13 of 19 | 12 of 13 | 378 of 395 |

(As built recomputed from the log: 20 of 477, the same as the game chose.) The same shots, the same men, the same speeds: changing only when the opponent may start, or the margin, moves crashing between 10 and 337. The "in time" part barely ever says no (422 of 477 pass it); the footrace decides, and the footrace is set by those two choices. The staged case shows the same: give the defender the shooter's 0.4 s start and every one of the builder's eight cases passes the race; take away the 0.45 s margin and every one fails it.

## Counts, seeds 11 to 14

| | start | switch on |
|---|---|---|
| 5v5: trips a team, steals per 100, turnovers per 100 | 40.1, 35.5, 42.1 | 40.3, 37.9, 44.1 |
| 5v5: shots, made | 205, 66% | 197, 58% |
| 5v5: offensive rebound share (G1) | 31.8% (21 of 66) | 26.6% (21 of 79) |
| 5v5: passes / touches per trip | 2.58 / 3.80 | 2.53 / 3.81 |
| 2v2: possessions, FGA, FG% | 498, 523, 43% | 483, 519, 44% |
| 2v2: shots within 1 s of the check, made | 244, 27% | 237, 29% |
| 2v2: threes, share, made | 400, 76%, 46% | 401, 77%, 44% |
| 2v2: passes per possession | 0.18 | 0.25 |
| 2v2: offensive rebounds (G2 summary) | 26%, 9.0 a team | 26%, 8.9 a team |
| 2v2: shooter crashes | 110 of 486 | 20 of 477 |

The crash count moved by far more than a quarter (the builder found 100 to 8 on seeds 1 to 4; I find 110 to 20). Offensive rebounds in 2v2 did not move; in 5v5 they fell, on small counts. The 5v5 make rate fell 66% to 58% and 2v2 passes rose 0.18 to 0.25; I did not trace these (the games diverge from the first changed choice).

## The question asked: body-and-read rule or hidden threshold?

A hidden threshold. Its parts are real (distances, top speeds, the ball's flight), but the outcome is decided by two choices that are not a body's: the opponent racing with no reaction time, and a 0.45 s margin sourced for the ball's fall. Either one, changed to something just as defensible, turns "almost never crash" into "crash on most shots". That is the "number a count comes out of" BRIEF warns against, even though the builder did not tune it.

## What would make it hold up

Give every man the same start: each opponent sees the shot his own reaction time late, as the shooter does. Read where the men are as the bot saw them (his view, reaction-time old), not live. Drop `crashLate` from the race or find a source for a margin there. Let `flightRead` still shape the read (how well he judges the spot and the times), so the IQ stat does something. Then measure again.

## Compared with reports/P6-crash-read.md

The report is honest about the size of the change (point 3) and names "no later than the nearest opponent" as the part to look at; its numbers and staged case hold on my seeds. It does not say the opponent starts with no reaction time, nor that the outcome swings so far with that and the margin.

## Not checked

The 5v5 shooters' choices one by one (G1 plays without the log); off-ball crashing (`src/offball.js`, not this piece); how it looks.
