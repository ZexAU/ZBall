# Round 3, job 4: why the ball takes so long to come up (a trace, no fix)

1. **The ball is slow because its handler is hounded the whole way up the floor and keeps turning his back to shield it.** Trips over 8 s take 6.6 s longer than the others, and 42% of that extra time is shielding, at under 1 m/s up the floor.
2. **The new body makes every stop dear, but it is not why he stops.** After each shield he starts again from about 1.7 m/s, and gets to about 4 m/s before the next stop. With the old body (`ballOwnBody` off) he shields about as much of a slow trip, but trips over 8 s fall from 34% to 16%.
3. **The guard picks him up at once, at a median 71 ft from the basket.** Real teams' averages run from 37 to 52 ft; half way is about 41. With the guard 4 m off until half way, only 9% of trips take over 8 s, the best result of any single change.
4. **He hardly ever passes ahead, partly because of one wrong fact.** A team-mate is further up 97% of the time, but he believes a pass would get there 9% of the time, because he takes defenders to start at 30 m/s² when they start at 7. With that one number right, trips over 8 s fall to 21%.
5. **The all2 builder's lead (`legsStep`, his own dribble planned with the old body) is real but is not the cause.** With it right the ball came up no quicker: 7.0 s against 6.6.

Branch `r3-4-upcourt` from `all2` (a693f42). Nothing in `src/` is changed. These are counts from bots' games: I watched nothing.

## The answer to the brief's question

Body, no pass ahead, or the dribble's stops and starts? **The stops and starts, set off by the guard's pressure. The body sets what each one costs, and the pass that would get him out of it is mostly not seen.** The three multiply each other, so their effects below do not add up.

## Where the seconds go

5v5, seeds 31 to 46, 10-minute games, all `all2` defaults. 755 trips began in the own half and got over. 256 (34%) took more than 8 s of game clock. By the shot clock, nearer the NBA's own count because it starts at the first touch inside, it is 162 (21%).

| Seconds a trip | over 8 s | 8 s or less | extra | share of the extra | m/s up the floor |
|---|---:|---:|---:|---:|---:|
| Fetching the ball and throwing it in | 2.10 | 1.17 | 0.93 | 14% | |
| **Shielding (L2): a man within 1.25 m** | 1.94 | 0.38 | 1.56 | 24% | 0.9 |
| **Shielding (L2): his look at the next bounce chose it** | 1.53 | 0.31 | 1.21 | 18% | 0.1 |
| **Running with it, under 80% of his top speed** | 3.33 | 1.63 | 1.69 | 26% | 3.7 |
| Running with it, 80% or more | 0.34 | 0.37 | none | 0% | 6.0 |
| Passes, wind-up and flight | 1.17 | 0.38 | 0.80 | 12% | −3.0 |
| Braking and plant foot of a cut | 0.59 | 0.26 | 0.32 | 5% | 1.2 |
| Loose ball, standing, jogging, the rest | 0.41 | 0.28 | 0.13 | 2% | |
| **Total** | **11.41** | **4.78** | **6.63** | | |

- **Standing with the ball is not it:** about 0.1 s a trip, the moment after a catch included.
- **By trip:** of the 256 slow ones, 140 (55%) lost most to shielding, 77 (30%) to getting up to speed, 30 (12%) to fetching and throwing in, 7 to passing, 2 to a loose ball.
- **After a made basket it is worst:** 212 of the 256 slow trips, out of 444. After a defensive rebound it is 22 of 114, after a steal 15 of 164.
- **Stop and go:** a slow trip has 5.0 shields and 7.0 separate runs. A run lasts about half a second and reaches 3.8 m/s; his top speed with the ball is 7.5.
- **Passes go backwards.** 70% of passes caught on the way up lose more than 1 m and 17% gain more than 1 m. The average pass loses 2.7 m, and 81% come straight out of a shield.

## Each suspected cause, changed by itself

The same 16 seeds each. "Change" is seed by seed. The changes marked * exist only in the measuring script.

| | mean s to half way | change (± standard error) | over 8 s | over 8 s, shot clock | lost before half way |
|---|---:|---:|---:|---:|---:|
| `all2` | 6.56 | | 34% | 21% | 13% |
| Guard 4 m off until half way * | 4.82 | −1.74 (± 0.11) | 9% | 2% | 6% |
| Old body for the handler (`ballOwnBody` 0) | 5.12 | −1.42 (± 0.15) | 16% | 8% | 8% |
| No look at the next bounce (`dribbleAway` 0) | 5.19 | −1.36 (± 0.14) | 16% | 7% | **20%** |
| Pass read with the defenders' real start * | 5.49 | −1.06 (± 0.11) | 21% | 9% | 12% |
| No shield just because a man is within 1.25 m * | 5.76 | −0.81 (± 0.13) | 22% | 10% | 13% |
| His own dribble planned with his real start (the lead) * | 7.00 | +0.46 (± 0.19) | 37% | 25% | 12% |
| Real pass read, and no shield for a near man * | 5.01 | −1.54 (± 0.16) | 16% | 4% | 14% |
| No shield of either kind * | 4.11 | −2.45 (± 0.13) | 5% | 1% | **25%** |

**The shield is doing its job.** Take it away and the ball comes up fastest, but a quarter of trips are lost before half way. So the shield is not the thing to mend.

## The causes, in the code

1. **The guard has no pick-up point.** `Bot.defenceMove` (`src/bot.js`, near :1481) and `defGuardPoint` (`src/defender.js:244`) stand him `defGuard` (1.3 m) in front of the handler anywhere on the floor, plus some give when he is driven at. Nothing asks whether pressing 70 ft from the basket is worth it. After a make a man is within 6 ft before half way in 95% of trips.
2. **The shield comes from two places.** `Bot.act` holds L2 whenever a man is within `protectDist` (1.25 m), and L2 tops out at 1.76 m/s with the ball. `Bot.away` picks L2 when the next bounce might meet a man. When it does, the nearest man is still over 3 m away in 52% of cases.
3. **That look is about right.** I checked it against what happened, with the look not acted on: over 10,334 looks in his own half he expected the ball to meet a man 10% of the time and it did 11%; with the nearest danger over 3 m off, 9% against 12% (`reports/r3-4/odds.md`). So he is not imagining the danger.
4. **Going slowly costs him almost nothing.** In `fromThere` a second is worth 0.45 / 16 = 0.028 points, and in `decide` nothing at all until the shot clock is under 16. A small chance of losing the ball therefore beats several seconds. Read from the code; I did not test another price.
5. **The pass read uses the old body.** `fivePassRead` (`src/five.js:122`) gives each defender `P.defAccel`, 30 m/s². On the same moments (seeds 31 to 34, 8,968 looks at a man further up) a pass would arrive 3% of the time at 30 and 12% at 7. Most of the rest really are covered. The gain in the table comes with more passes out of the shield (43% of shields end in one, against 28%), mostly still not forward.

## What I would do with it (not built)

- **First, the pass read.** It is a plain wrong fact and belongs to job 2's list. My test changed `fivePassRead` alone, everywhere on the floor.
- **Then a pick-up decision for the guard,** for the Mediator to weigh: a guard chooses where to meet the ball from what pressing gains and risks. It changes how the game feels, so it should not ride along with anything else. My 4 m is a test value, not a proposal.
- **Leave the handler's real body and the shield alone,** and still no 8-second rule: today it would turn about one trip in five into a turnover.

## Real numbers

- Average pick-up distance from the defended basket: Knicks 37 ft in the 2024-25 regular season, 28th of 30, and 38 ft in the playoffs; Timberwolves 52 ft in the first round, the highest of any team. The same article says pressure cost the Pacers "an extra second or two" to cross half way in one game. [ESPN, 2025](https://africa.espn.com/nba/story/_/id/45335920/nba-playoffs-2025-hidden-factor-deciding-conference-finals-timberwolves-knicks-pacers-thunder), read through a page summary.
- Those are averages on half-court possessions, by the NBA's own definition of a pick-up. Mine is the first time any opponent is within 6 ft after a make. **The two are not the same measure,** so read the gap as large, not as an exact number of feet.
- I found no published NBA average for seconds to half way.

## Not checked

- Nothing was watched, and no checker has run this on seeds 51 to 66.
- `all2` only, 5v5 only, IQ 100 only.
- The 1.25 m and 4 m tests are one value each; I did not sweep them.
- The changes with * are test patches. A real fix would need its own switch and its own check.

## Run it again

`node tools/upcourt-trace.js OUT 31,32 [--set k=v] [--what-if NAME] [--reads]` (about 100 s a game), then `node tools/upcourt-table.js OUT ...` and `node tools/upcourt-why.js OUT ...`. The look at the next bounce: `node tools/upcourt-odds.js`. Full tables: `reports/r3-4/tables.md` and `reports/r3-4/why.md`. The trace does not disturb the game: seed 31 ends 37-41 with it and with G1's own script.
