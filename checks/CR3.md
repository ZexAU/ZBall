Holds up with a warning (`r3-ball-body` at 90e458d): the man with the ball really has the sourced start, top speed and brakes, for a person and a bot alike, and switched off it is `all` to the digit; but L2 (protect) still starts him at 20 m/s², so a tap of L2 before a sprint beats the real first push, and the bots still plan their dribble as if he had the old body.

# Check of R3 (`r3-ball-body` against `all`), Round 3

1. **The numbers are right, measured in the running game** (table 1). First push 6.3 / 7.0 / 7.7 m/s² and dribbling tops 7.02 / 7.48 / 7.92 m/s at 50 / 75 / 99 (8.0 / 8.5 / 9.0 times 0.88). The report's worked-out times are right: 1 / 3 / 5 / 15 m in 0.58 / 1.05 / 1.42 / 2.86 s.
2. **Switches off.** `ballOwnBody=0` prints the same bytes as `all` (`cmp` empty). All eleven switches at 0: "same as baseline: behaviour unchanged", as `start` says.
3. **WARNING 1, a way round the body: L2.** `src/player.js:102` leaves the protect stance out of the new body, and `src/stance.js:57` still gives it `protectAccel` 20 m/s² (up to 2.0 m/s). L2 for 0.1 s, then sprint: 1.76 m/s after 0.1 s against 0.67, and 5 m in 1.27 s against 1.42 (quickness 75). A 50 who taps L2 (1.33 s) beats a 99 who does not (1.35 s). On `all` the same tap was slower than a plain sprint (0.96 against 0.91 s), so this branch makes it pay. Braking has the same hole: L2 at 4.8 m/s brakes at 20 m/s², not 8.5 (`all` had that one already). Bots hold L2 for a third of the time they have the ball in 5v5 (4453 of 13395 steps, one 2-minute game). The report lists protect as "not touched" but does not say what it lets through.
4. **WARNING 2, bots plan the dribble with the old body.** `legsStep` (`src/bot.js:158`), run by `bounceDies` (`:1001`) and `aheadOf` (`:1089`, the look ahead that keeps the dribble off bodies), still uses the stance's 38 then 9 m/s², `realDecel` 6.0 and `S.top()` 7.0. From standing at a sprint it says 2.58 m after 0.5 s and 5.66 m after 1 s; he really makes 0.79 and 2.77 m. With the switch off it is right (2.58 against 2.52 m). The report says the look-aheads not changed "are other bodies"; these are the handler himself. Also stale for him: the distance to stop before a line (`bot.js:417`, `:1015`, `:1045`, `:1145`, 6.0 instead of 8.5) and the defenders' read of a drive (`offdef.js:162`, top 6.16 instead of 7.48). This belongs in job 2; whether it moves steals was not measured.
5. **All bodies that carry the ball.** Whoever has it is moved by `stepPlayer`: nine different men of the ten in one 5v5 game and all four in one 2v2 game had it, and the "team-mate has the ball" state never came up. In 5v5 the speed change in the step he catches or loses the ball is 0.03 and 0.07 m/s on average (0.04 and 0.03 with the switch off). The largest at a catch was 0.15 m/s; the largest at a loss was 0.85 m/s, on one loose ball (not traced). In 2v2 a man given the ball sometimes goes from up to 4.3 m/s to 0 in one step; he is moved 1.7 to 5.3 m in that same step, so it is the game placing him, not his body.
6. **No double count, no wrong man.** Fatigue is divided out of `ballTopOf` and put back once; the dribble share is on the speed he aims for, not on the push as well; ratings are the bound man's (`P`). No `Math.random`, no new number, no rule for bots only.
7. **Two of the game's checks pass on `all` and fail here** (table 2): `gather-steps --check` (3 frames in which a foot on the floor slides, up to 13.1 cm in "CJ's case: layup 4.3 m/s" and 15.4 cm in the 7.9 m/s dunk; `all` at most 0.4 cm) and `dunk-window-check` (2 pairs where a hair more reach takes off 5 to 6 cm nearer, 1.9 m man at sprint 7.7). The report ran neither. In `gather-steps` the "dunk flat out 9 m/s" case starts no gather at all here (0 of 10; `all` 10): from its 8 to 9.5 m run-up he no longer has the speed. The report's "gather: not touched" is true of the code, not of what is drawn.
8. **One wrong cell in the report:** its 135° cut says 1.08 s back to 4 m/s; its own `reports/r3/move-drill-on.txt` says 1.37 s (`all` 0.98).

## Table 1: with the ball, from standing, full stick and sprint (`sim/`, no defender; the person's seat, then the other team's man in the same code)

| Quickness and speed | First push m/s² | At 0.1 / 0.5 / 1.0 s, m/s | 1 / 3 / 5 m, s | Top m/s | Stop from top | L2 tap first: 5 m |
|---|---:|---:|---:|---:|---:|---:|
| 50 | 6.27 | 0.60 / 2.65 / 4.41 | 0.60 / 1.11 / 1.50 | 7.02 | 1.17 s, 4.11 m (6.2 m/s² at most) | 1.33 |
| 75 | 7.00 | 0.67 / 2.93 / 4.83 | 0.58 / 1.05 / 1.42 | 7.48 | 0.88 s, 3.26 m (8.5) | 1.27 |
| 99 | 7.70 | 0.74 / 3.21 / 5.24 | 0.54 / 1.00 / 1.35 | 7.92 | 0.73 s, 2.83 m (10.9) | 1.22 |
| 75, switch off | 38.0 | 3.80 / 6.16 / 6.16 | 0.26 / 0.58 / 0.91 | 6.16 | 0.99 s, 3.13 m | 0.96 |

The away man gives the same first push, top and stop to 0.01 (5 m in 1.51 / 1.42 / 1.35 s). A bot reaches this code with a stick, as a person does; I did not stage a bot choosing to sprint. In a 5v5 bot game the handler's top at a sprint was 7.48 m/s.

## Table 2: the game's checks

| | `all` | R3 |
|---|---|---|
| gather-check | pass (dunk 6.2 to 4.2 m/s) | pass (5.5 to 3.4) |
| gather-steps `--no-watch --check` | pass | **fails** |
| crossover-hand-check, dribble-check | pass | pass |
| dunk-window-check | pass | **fails** (test 2) |
| dunk-path-check, dunk-choice-check, dribble-scale-check, limits-check | not run | pass |

## Table 3: counts (`measure.sh`, default switches)

Seeds 51 to 54, this branch. 55 to 58 were started and stopped: the machine was too busy to finish them by 07:20. `/tmp/ck0/all-a` and `all-b` never appeared. The only `all` games on the same seeds are two 2v2 games (51, 52) from the other checker's folder, `/tmp/ck1/all-m`. The 5v5 `all` columns are the report's, on other seeds.

| 5v5 | R3, 51 to 54 | R3, 1 to 4 and 11 to 14 (report) | `all`, 1 to 4 and 11 to 14 (report) |
|---|---:|---:|---:|
| Scores | 40-28, 42-37, 41-41, 38-45 | | |
| Trips a team | 29.3 | 29.8, 29.5 | 37.0, 36.9 |
| Steals per 100 trips | 25.2 | 27.3, 23.7 | 18.2, 19.3 |
| Turnovers per 100 trips | 30.8 | 29.4, 28.0 | 25.7, 27.1 |
| Shots, made | 171, 75% | 172, 74%; 177, 71% | 238, 75%; 227, 83% |
| Shots with nobody within 6 ft, made | 83, 82% | 65, 82%; 88, 80% | 129, 85%; 130, 92% |
| Passes / touches per trip | 3.00 / 4.27 | 2.71 / 3.95; 2.75 / 4.05 | 2.47 / 3.71; 2.44 / 3.59 |
| Points per 100 trips | 133 | 127, 126 | 135, 145 |

| 2v2 half court | `all`, 51 and 52 | R3, 51 and 52 | R3, 51 to 54 |
|---|---:|---:|---:|
| Possessions | 230 | 211 | 419 |
| FG% | 55% | 47% | 49% |
| Threes: share, made | 67%, 46% | 80%, 45% | 80%, 46% |
| Shots within 1 s of the check | 41%, 33% in | 39%, 29% in | 40%, 31% in |
| Passes per possession | 0.33 | 0.54 | 0.53 |

- **Holds on new seeds:** about 20% fewer trips, fewer open shots, more steals than `all` in every set, more passes, and in 2v2 more threes. Trips fall by nearly the same in all three sets.
- **Can't tell:** points per 100 trips (133 here against 135 and 145 for `all` on other seeds: inside the luck of about 15), and the 2v2 make rate (two games). The report's "points fall from 134 to 127" is inside that luck too.
- **Not shown:** the report's reasons for the changes. It says itself that they are its reading. Warning 2 is another possible cause of the extra steals.

## Not checked
Seeds 55 to 58, and `all` on 51 to 54 in 5v5. A person with a pad, or any game watched. The L2 tap against a defender (table 1 has none on the floor). Whether mending warnings 1 or 2 changes the counts. Why the feet slide in `gather-steps`. The staged defender table (`tools/r3-step.js`), which I read but did not run again. Online play. The rest of `npm run check`. While I measured, more than 4 processes ran at once for part of the time (`measure.sh` alone starts 8); results are fixed by the seed, so only the time suffered.

Checked 22 Dec 2026, 06:47 to 07:17 UTC. Scripts and raw output are in `/tmp/ck3` (`stage.js`, `fore.js`, `trace.js`, `br-*`, `r3-a`). Nothing in the repo was changed.
