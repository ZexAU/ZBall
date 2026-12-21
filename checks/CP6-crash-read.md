Holds up with a warning (48a66ae, the turn added): still a read, and offensive rebounds are back near start's (2v2 27% against 26%, 5v5 30.5% against 31.8%), but the race is now even closer: on threes the shooter loses by 0.14 s (median), and moving the opponent's time by 0.1 s either way gives 8 or 170 crashes of 475.

# Third check of P6 crash-read (48a66ae)

Checked 21 Dec 2026, a short check: seeds 11 to 14 with the switch on, regression with the switch off ("Headless sim: same as baseline: behaviour unchanged."), and the diff from 375feb6. I did not measure the switch off on seeds 11 to 14 again this time (the change is all inside the switched code, and the two earlier off runs equalled start). Counted only.

## The diff

`crashTurnT`: before he runs, each man (shooter and opponents alike) turns from where his body faces to the rebound spot at the game's own `turnRate`, counted done within `crashFaceTol` (10°, a new slider). 10° is chosen so the game's standing about-face comes out at B1's and CB1's measured 0.18 s (ln(180/10) / 16): a fit to a measured number, said plainly in the slider's text. No dice, nothing else changed. One leftover: the facing it reads (`def.yaw`, `q.h.yaw`) is each man's facing now, while his position is the one seen a reaction time late (`menSeen`); small.

## Counts, seeds 11 to 14 (2v2 from the logs, 475 shots)

| | start | rework (375feb6) | with the turn (48a66ae) |
|---|---|---|---|
| Shooter crashes | 110 of 486 | 11 of 476 | 24 of 475 |
| Under 2 m / 2 to 4.5 m / 4.5 to 6.75 m / threes | 38 of 57 / 14 of 22 / 2 of 13 / 56 of 394 | 10 of 43 / 0 of 5 / 1 of 23 / 0 of 405 | 14 of 46 / 5 of 10 / 3 of 21 / 2 of 398 |
| Gap on threes (shooter minus opponent): 25% / median / 75% | | 0.19 / 0.24 / 0.36 s | 0.08 / 0.14 / 0.26 s |
| Opponent 0.1 s sooner / 0.1 s later | | 8 / 34 | 8 / 170 |
| Opponent 0.2 s later | | 173 | 321 |
| 2v2 offensive rebounds | 26%, 9.0 a team | 22%, 7.3 | 27%, 9.0 |
| 5v5 offensive rebound share | 31.8% | 28.9% | 30.5% (25 of 82) |
| 5v5 trips, steals per 100, turnovers per 100 | 40.1, 35.5, 42.1 | 38.8, 31.3, 39.0 | 39.3, 32.8, 39.2 |
| 5v5 shots, made | 205, 66% | 212, 60% | 218, 59% |
| 2v2 FGA, FG%, passes per possession | 523, 43%, 0.18 | 507, 45%, 0.25 | 519, 46%, 0.25 |

## Verdict

The turn was the biggest thing the race left out, and adding it at the game's own rate is right; crashing is now rare but not gone, and the rebounds it leads to are back near today's. The warning stays because so many threes are now within 0.1 s of the other answer: small things the race still does not count (both men in the air from the shot and the contest when it starts; the race's 8.5 m/s against the bodies' 7.0 m/s until P1 is in) or a change of `crashFaceTol` will move the crash count a lot. Worth watching in play.

---

# Earlier verdict line

Holds up with a warning (375feb6, the rework): it is now a read, not a threshold: both sides start by their own reaction, decision and flight read, no margin, and the answer follows where the men stand; but on threes the shooter loses the race by only 0.24 s (median), the size of things the race leaves out, such as the defender turning to face the rim.

# Recheck of P6 crash-read after the rework (branch `p6-crash-read` at 375feb6)

Checked 21 Dec 2026 by the checker, the same way as the first check below: seeds 11 to 14, switch on and switch off (`crashRead: 0`, a local edit), regression, `git diff start..p6-crash-read`, the builder's staged case, and every crash-or-back line in the four 2v2 logs (476 shots) recomputed and moved by fixed amounts. Counted only; not watched.

## Switch off equals start

Regression with the switch off: "Headless sim: same as baseline: behaviour unchanged." Seeds 11 to 14 with the switch off: both tables identical to `start`.

## What the rework changed (from the diff), against the first check's points

- **The same start for both sides.** Each opponent now starts by his own reaction, decision time, IQ decision lag and flight read (`crashSeeT`; a person who defends: 0.18 s reaction and a full read), as the shooter does (`flightGo`, which now also adds his flight-read lag). The shooter's own start keeps the old ±30% spread on the decision time (`Math.random` in `flightGo`, there before this piece; CD1 names it as a separate draw).
- **No margin.** `crashLate` is gone: whoever gets there first.
- **Real body numbers, sourced.** First push 7.0 m/s² (6.3 / 7.7 at quickness 50 / 99) and top speed 8.5 m/s (8.0 / 9.0) from BRIEF.md's 21 Dec 13:37 section (CI7, CJ's choice), each man by his own ratings, read from his kit the way `src/ratings.js` reads them (checked: `75 + (accel - 38) × 2.4` and `SPEED_PTS`). Four sliders, on the panel.
- **What he sees.** Opponents are where he saw them (`menSeen`, a reaction time late, carried on as they moved), not live. In 2v2 the off-ball defenders in `menSeen` come from `handsOthers()` at their current spot, so only the man guarding him is seen late; a small leftover.
- **`flightRead` does something again**: it sets how late each side reads the flight. The profile's `crashRate` is still not read with the switch on (the report says so).
- No new dice, one switch, play code changed only in `src/bot.js`.

## Is it a read now, or a threshold in another form?

A read. Nothing in it is a number picked for the choice: the times are bodies and sourced numbers, the same sum for both sides, and the only test is "first". And the answer follows the men, not a constant: in the builder's staged case (which I ran again; same output) a shooter from 7 m crashes when his defender has closed out to 1 m in front of him (1.48 s against 1.64 s) and gets back when his defender sags off to the rim (1.48 s against 1.30 s). In play nobody crashes from three because the nearer man is nearly always the defender between him and the rim, which is a fact of where they stand.

The warning is how close the race is, against what it leaves out. Shooter's time minus the nearest opponent's, from the logs (positive: the opponent is there first):

| Shot from | Crashes | Gap: 25% / median / 75% |
|---|---|---|
| under 2 m | 10 of 43 | 0.00 / 0.07 / 0.14 s |
| 2 to 4.5 m | 0 of 5 | 0.23 / 0.26 / 0.41 s |
| 4.5 to 6.75 m | 1 of 23 | 0.15 / 0.33 / 0.37 s |
| threes | 0 of 405 | 0.19 / 0.24 / 0.36 s |

Moving every opponent's time by a fixed amount: 0.1 s later, 34 crashes (5 on threes); 0.2 s later, 173 (130 on threes); 0.3 s later, 338. 0.1 s sooner, 8; 0.2 s sooner, 4. The race leaves out things of that size: the defender guarding the shooter faces him, with his back to the rim, and must turn to run to the spot (B1's standing about-face is 0.18 s), while the shooter already faces the rim; both men may be in the air from the shot and the contest when the race starts; and the race uses 8.5 m/s and 7 m/s² while the bodies on this branch still run with the game's 7.0 m/s top speed and its own acceleration (until P1's numbers are in, the read and the body disagree, the same way for both sides). None of these is a fault of the rule; each could change how often a shooter follows his shot by a lot. Worth watching in play before it ships on.

## Counts, seeds 11 to 14

| | start | first version | rework (375feb6) |
|---|---|---|---|
| 2v2 shooter crashes | 110 of 486 | 20 of 477 | 11 of 476 |
| 2v2 crashes under 2 m / threes | 38 of 57 / 56 of 394 | 16 of 50 / 0 of 395 | 10 of 43 / 0 of 405 |
| Shooter's start after the release (mean) | | 0.37 s | 0.67 s |
| 2v2 offensive rebounds (G2 summary) | 26%, 9.0 a team | 26%, 8.9 | 22%, 7.3 |
| 5v5 offensive rebound share (G1) | 31.8% (21 of 66) | 26.6% (21 of 79) | 28.9% (22 of 76) |
| 5v5 trips, steals per 100, turnovers per 100 | 40.1, 35.5, 42.1 | 40.3, 37.9, 44.1 | 38.8, 31.3, 39.0 |
| 5v5 shots, made | 205, 66% | 197, 58% | 212, 60% |
| 2v2 FGA, FG%, threes share | 523, 43%, 76% | 519, 44%, 77% | 507, 45%, 82% |
| 2v2 passes per possession | 0.18 | 0.25 | 0.25 |

Moved by more than a quarter: crashes (110 to 11, the piece itself) and 2v2 passes (0.18 to 0.25, not traced; the games take another course from the first changed choice). 2v2 offensive rebounds fell 26% to 22%. The builder's 12 of 480 on seeds 1 to 4 is matched here (11 of 476).

## Verdict

The first check's points are answered: no margin, the same start for both sides, sourced numbers, the opponents seen late, `flightRead` read. What remains is a warning, not a breach: the decision rests on a race that is lost on threes by about the time a defender needs to turn round, which the race does not count.

---

# First check (9324784)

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
