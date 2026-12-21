Holds up with a warning (final, 1d3a7fa, code 5531d42): no rule broken, `start` to the digit with the switch off, and the pooled weight (−3.38) is shown in full and is not aimed at a count. On seeds 11 to 14, 5v5 now scores 100 points per 100 trips (start 94) and 2v2 1.33 a possession (start 1.28). The warnings that stand: the weight rests on a span that four passes could not settle; 5v5 threes halve; and the open green (95%) still sets how often a contested shot goes in.

# Check of P4: the contest is the hand, not the rating

1. **The counts are close to `start` now, except threes.** 5v5: 93.8 to 100.0 points per 100 trips (by seed 77, 127, 100, 99 against 104, 99, 90, 85). Steals go from 35.5 to 32.7 per 100 trips and FG% from 65.9% to 68.3%. But threes fall from 26.8% to 12.9% of shots (made 59%), and jump shots from 74 to 52. 2v2: 1.28 to 1.33 a possession; shots within 1 s of the check from 47% to 44% of shots (27% in to 38% in); passes 0.18 to 0.31 a possession.
2. **The pooling is honest, but it is a choice inside the noise.** The report gives all four passes (spans 0.316, 0.324, 0.231, 0.352) and my round-3 span (0.225), and pools passes 1 and 2: span 0.278, weight −3.38. Pooling all four passes, by shot count, gives a span of about 0.31 and a weight of about −3.0. On this branch my seeds give 0.331 on jump and set shots (19 tight shots against 23 open: weight −2.84), and 0.16 on threes alone (11 against 11, too few to read). So the honest number is "about −3, give or take 0.6". −3.38 sits inside that and was not picked to reach a count. Why passes 1 and 2 were pooled and not all four is not said; the report should say it, or pool all four.
3. **Switches off equal `start`.** `node tools/regression.js --node --set contestHand=0`: "same as baseline". With `contestHand: 0`, every table on seeds 11 to 14 equals `start`. `shotHopBody` stays 0 by default.
4. **Nothing else changed since round 3:** the diff since 6ef3e4e is the two weights in `src/tuning.js` and `src/panel.js`, and the span in `tools/contest-size.js`. The reaction rule checked in round 3 (every defender sees a shot a reaction after it starts, and his rating adds 0 to 0.16 s) stands as it was.
5. **Why threes halve (more than a quarter).** A hand at the ball now costs a green −3.38 × contest (95% to about 32% at a full contest for a 75 shooter, with `contestRatingGrow` ×1.1). The bots weigh every jumper with that hand (`contestHere`), so they take fewer and drive more. That is the weight working as set, not a new fault. But read against the NBA's 41% of shots from three, it shows the bots' shot choice is still steered by a contest that the open green makes all-or-nothing: open greens go in 81%, and greens with a defender under 4 ft go in 89% on 9 shots.

Checked 21 Dec 2026, 04:58 UTC, by the P4 checker, on `p4-contest-hand` at 1d3a7fa (code 5531d42). I counted and read code. I watched no game.

| 5v5, seeds 11 to 14 | start | final (default) | off |
|---|---:|---:|---:|
| Points per 100 trips | 93.8 | 100.0 | 93.8 |
| By seed | 104, 99, 90, 85 | 77, 127, 100, 99 | same |
| FG% | 65.9% | 68.3% | same |
| Threes: share, made | 26.8%, 53% | 12.9%, 59% | same |
| Steals / blocks per 100 trips | 35.5 / 5.0 | 32.7 / 6.4 | same |
| Jump shots; green share, greens made | 74; 57%, 69% | 52; 62%, 78% | same |
| Jump shots under 4 ft / over 6 ft: n, mean contest | 46, 0.48 / 14, 0.11 | 19, 0.60 / 22, 0.28 | same |

| 2v2, seeds 11 to 14 | start | final (default) | off |
|---|---:|---:|---:|
| Points per possession | 1.28 | 1.33 | 1.28 |
| FG% | 43% | 46% | same |
| Shots within 1 s of the check | 244 (47%), 27% in | 221 (44%), 38% in | same |
| Threes: share, made | 76%, 46% | 66%, 48% | same |
| Jump shots, contest 0.8+: n, made, greens made | 0 | 155, 32%, 43% | same |
| Steals a team / passes per possession | 3.8 / 0.18 | 3.5 / 0.31 | same |

## The checker's word

Holds up with a warning. Merge `contestHand` (on) with `contestHandGreen` −3.38 and `contestHandOff` −1.73, and `shotHopBody` off. Tell CJ three things: the contest's weight is "about −3, give or take", from a span that 40 to 50 shots a group cannot pin down; 5v5 threes halve; and how often a contested shot goes in is still set by the 95% open green, which is P5's or the shot model's.


## Round 3 (6ef3e4e), kept for the record

1. **The reaction rule holds, for people and bots alike.** The arm starts up at `contestRead()` = `defReaction` (0.2 s) + `contestReadAfter()` (0.16 s at rating 0, down to 0 at 99), whoever drives the defender. A game bot jumps at its own `react` (0.18 s) + its IQ lag + the same `contestReadAfter()`. The free-play defender jumps at `defReaction` + the same, and a person presses Cross. So even a 99 bot leaves 0.18 s after the shot starts, not 0.12 s as in round 2. The 0.16 s is `blockReadSlow − blockReadFast`, still an unmeasured choice on two sliders; it is now an extra delay on top of a reaction, not a reaction faster than a person's.
2. **The weight's arithmetic is honest, but it is measured on the wrong shots.** `contest-size.js` reruns to −0.94 (the paper's widening through our make map) ÷ span 0.435 = −2.16. I get the same span from all shots on my seeds: under 4 ft 0.553 against over 6 ft 0.141 (span 0.41). But the weight only touches jump shots (finishes keep their own), and the paper's groups are threes. On jump shots the span is 0.225 (0.355 against 0.130), and on threes 0.264. That gives −3.6 to −4.2, not −2.16. Dunks and layups, which carry high contests close in, widen the all-shot span.
3. **The span moves with the weight.** Under round 2's −0.94 the jump-shot span on these seeds was 0.45; under −2.16 it is 0.23. The bots pick their shots by the contest's price, so the means the weight is read from change when the weight changes. One pass, on seeds 1 to 4, does not settle it. This is not tuning to a count (no count is aimed at), but the number rests on the bots' own choices and on small groups (33 tight jump shots in four games). Measure the span on jump shots over seeds 1 to 14 at the weight it gives, and say if it does not hold still.
4. **5v5 is not close to `start` on seeds 11 to 14.** 93.8 to 129.5 points per 100 trips (+38%); every seed is higher (114, 138, 147, 121 against 104, 99, 90, 85). Steals fall from 35.5 to 24.6 per 100 trips, and FG% rises from 65.9% to 75.1%. The builder's seeds 1 to 4 gave 105 to 111. Either the seeds differ that much, or the builder's run is the lucky one. A move of more than a quarter on the checker's seeds should not go in as "close to start".
5. **The 2v2 shift: the builder is right about the level, not about the cause of the change.** On my seeds, 2v2 goes from 1.28 to 1.62 points a possession, and shots within 1 s of the check from 47% to 62% of shots (27% in to 52% in). Jump shots with a contest of 0.8 or more went in 13% under the old weights (same branch, `contestHandGreen` −5 and `contestHandOff` −2.46: 1.08 a possession), and 43% now (greens 59%). So the *change* is the contest weight: −5.0 to −2.16. The *level*, a green with a hand on the ball going in 59% against the NBA's 29% for a very tight three, comes from the open green at 95% (`greenOpen`), which a measured widening of a tight spread cannot bring down. So both are true: the weight lets the old shot model's 95% show, and the fix for the level belongs to P5 or the shot model. The bots' green share is 53% in 2v2 and 67% in 5v5 (start 60% and 57%); the report's corrected numbers are about right.

Checked 21 Dec 2026, 04:30 UTC, by the P4 checker, on `p4-contest-hand` at 6ef3e4e (code 06a9cbf). I counted, ran the tools and read code. I watched no game.

## Seeds 11 to 14

`SEEDS="11 12 13 14" sh reports/measure/measure.sh`, on `start`, the branch as it is ("default": `contestHand` 1, −2.16 / −1.10, `shotHopBody` 0), the branch with `contestHand: 0` ("off"), and the branch with the old weights −5 / −2.46 ("old weights"). The last two are local edits, not committed. Jump-shot rows come from G1's and G2's shot records (`kind`, `meter`, `contest`, `nearDef`, `made`).

| 5v5 | start | default | old weights | off |
|---|---:|---:|---:|---:|
| Points per 100 trips | 93.8 | **129.5** | 80.4 | 93.8 |
| By seed | 104, 99, 90, 85 | 114, 138, 147, 121 | | same |
| FG% | 65.9% | 75.1% | 58.8% | same |
| Threes: share, made | 26.8%, 53% | 28.0%, 64% | 12.3%, 52% | same |
| Steals per 100 trips | 35.5 | 24.6 | 40.2 | 35.5 |
| Jump shots; green share, greens made | 74; 57%, 69% | 96; 67%, 70% | 43; 63%, 52% | same |
| Mean contest, jump shots under 4 ft / over 6 ft | 0.48 / 0.11 | 0.36 / 0.13 | 0.57 / 0.15 | same |

| 2v2 | start | default | old weights | off |
|---|---:|---:|---:|---:|
| Points per possession | 1.28 | **1.62** | 1.08 | 1.28 |
| Shots within 1 s of the check | 244 (47%), 27% in | 347 (62%), 52% in | 189 (41%), 20% in | same |
| Threes: share, made | 76%, 46% | 81%, 58% | 63%, 36% | same |
| Jump shots, contest 0.8+: n, made, greens made | 0 | 233, 43%, 59% | 104, 13%, 18% | same |
| Steals a team | 3.8 | 2.4 | 4.4 | same |

The span, from G1's shot records (nearest defender under 4 ft against over 6 ft, mean contest):

| shots | default (−2.16) | round 2 (−0.94) |
|---|---|---|
| all FGA | 0.553 − 0.141 = 0.412 | 0.623 − 0.148 = 0.475 |
| jump shots | 0.355 − 0.130 = **0.225** | 0.557 − 0.105 = 0.452 |
| threes | 0.403 − 0.139 = 0.264 | 0.592 − 0.101 = 0.491 |

## Checks

- Off: `node tools/regression.js --node --set contestHand=0` and `--set contestHand=0,shotHopBody=0`: "same as baseline". With `contestHand: 0`, the seeds give `start`'s tables exactly.
- `gen-bugroots --check`: current. `contest-size.js` reruns to the report's −0.94 and −2.16.
- Diff since round 2: `src/defender.js` (`contestReadAfter`, `contestJumpLag(see)`, `contestRead`), `src/bot.js` (one line, the game bot's jump), the two weights in `src/tuning.js` / `src/panel.js`, `tools/contest-size.js` (the span), `tools/contest-hand.js`, `src/bugroots.js`. No `Math.random`, nothing outside the piece.

## The checker's word

Holds up with a warning. The hand and the reaction rule are right and fair to people and bots. The weight is derived the right way in principle (the paper's groups as our games contest them), but from the wrong shots and from one pass, and on the checker's seeds the default 5v5 scores 38% more than `start`. Before `all`: measure the span on jump shots at the weight it gives, over more seeds, and tell CJ the open green (95%) still sets how often a contested shot goes in.


## Round 2 (fe71de1), kept for the record

1. **The scoring jump reproduces, and it is the new contest weight that sets it loose.** On seeds 11 to 14, 5v5 points per 100 trips go from 93.8 (`start`) to 164.8 (builder, seeds 1 to 4: 105 to 152). Threes go from 26.8% to 49.1% of shots, made 77%. Steals fall from 35.5 to 16.8 per 100 trips. In 2v2, points per possession go from 1.28 to 1.96, and 69% of shots come within 1 s of the check ball (63% in). The same branch with only the two weights put back to the old −5.0 and −2.46 scores 83.2. So the whole rise comes from the weight.
2. **The builder's cause holds in substance, but one number is wrong.** 105 of 145 jump shots now have no defender within 6 ft, and an open green goes in 89% (mean chance 0.86). That is the open green (`greenOpen` 95%), not the contest. But bots hit the green on **70%** of their jump shots, not 89% (start: 57%; the builder's own table says 68%). 89% is how often a green goes in. I4's point 4, which the report cites for the 89%, is about release height.
3. **`tools/contest-size.js` is not tuned to a count, but it puts the cost at the wrong contest value.** The arithmetic holds and reruns to −0.94: spreads √1.56 = 1.25 and √1.38 = 1.17 wider, read through the game's own make map from a 95% green. But the paper compares *nearest defender under 4 ft* with *over 6 ft*, and the code charges that gap at *contest 1.0* against *contest 0*. In our games, jump shots under 4 ft carry a mean contest of 0.56, and those over 6 ft carry 0.11. So the gap the paper measured costs 0.45 × 0.94 ≈ 0.42 log-odds here, under half of its measured size. To charge the measured gap between those two groups, the weight would be about 0.94 / 0.45 ≈ −2.1. That is a matching of definitions, read off the game's own contests, not a count to reach. Even then, tight shots are only about 40 of 145, so this does not undo point 1.
4. **The read time by rating is a stated choice on a slider, not a source, and it now does more.** `blockReadSlow` 0.28 s and `blockReadFast` 0.12 s are existing sliders. I found no measurement of either in `docs/` or `research/`. This round adds that a bot defender *jumps* at that moment (`contestJumpLag`), and at IQ 100 his IQ lag is 0. A 99 bot leaves 0.12 s after the shot starts (before: `react` 0.18 s), and a 50 leaves at 0.20 s. A person defending still jumps with Cross, on his own reaction; the report puts that at 0.2 to 0.25 s for a plain visual reaction. The arm is the same for both, but the 99 bot's jump comes sooner than a person can react. That goes against "a bot sees as late as a person would", unless the 0.12 s is sourced as reading the gather before the shot starts.
5. **Everything else holds.** With the switch off, the regression says "same as baseline" (`--set contestHand=0`, and `contestHand=0,shotHopBody=0`), and my seeds give `start`'s tables exactly. No `Math.random`, no dice. The two new weights are sliders and are only read with `contestHand` on. `shotHopBody` is now off by default, and the live shot check passes (`tools/mocap/shot-live.js`: "Live shot check passed"). The staged case reruns to the report's table.

Checked 21 Dec 2026 by the P4 checker, on `p4-contest-hand` at fe71de1 (code c31fcee), against `start`, `npm ci` once. I counted, ran the tools and read code. I watched no game.

## 1. Seeds 11 to 14

Command: `SEEDS="11 12 13 14" sh reports/measure/measure.sh <checkout> <out>` from `main`. The checkouts are: `start`; the branch as it is ("default": `contestHand` 1, `shotHopBody` 0); the branch with `contestHand: 0` ("off"); and the branch with `contestHandGreen: -5, contestHandOff: -2.46` ("old weights"). The last two are local edits of the defaults, not committed. The jump-shot columns come from the shot records in G1's data (`shots[]`: `kind`, `meter`, `contest`, `nearDef`, `chance`, `made`).

**G1, 5v5**

| | start | default | old weights | off |
|---|---:|---:|---:|---:|
| Scores | 38-41, 40-31, 46-32, 40-33 | 70-60, 61-73, 61-69, 64-71 | 32-24, 35-28, 25-39, 37-28 | same as start |
| Points per 100 trips | 93.8 | **164.8** | 83.2 | 93.8 |
| FG% / eFG% | 65.9% / 72.9% | 76.5% / 95.5% | 63.0% / 68.0% | same |
| Threes: share of FGA, made | 26.8%, 53% | 49.1%, 77% | 13.8%, 72% | same |
| Jump shots | 74 | 145 | 42 | same |
| Jump shots on a green: share, made | 57%, 69% | **70%, 89%** | 69%, 72% | same |
| Jump shots, nearest under 4 ft: n, mean contest, greens made | 46, 0.48, 65% | 17, 0.56, 6 of 6 | 16, 0.51, 44% | same |
| 4 to 6 ft | 14, 0.32, 63% | 23, 0.44, 87% | 5, 0.35, 75% | same |
| over 6 ft | 14, 0.11, 88% | **105**, 0.11, 89% | 21, 0.27, 88% | same |
| Steals per 100 trips | 35.5 | 16.8 | 35.9 | 35.5 |
| Turnovers per 100 trips | 42.1 | 19.9 | 44.0 | 42.1 |
| Blocks per 100 trips | 5.0 | 4.7 | 6.7 | 5.0 |
| Dribbles per trip | 8.74 | 7.12 | 9.51 | same |
| Passes / touches per trip | 2.58 / 3.80 | 2.40 / 3.61 | 2.96 / 4.26 | same |

**G2, 2v2 half court**

| | start | default | old weights | off |
|---|---:|---:|---:|---:|
| Points per possession | 1.28 | **1.96** | 1.08 | same as start |
| FG% | 43% | 64% | 40% | same |
| Threes: share of shots, made | 76%, 46% | 89%, 67% | 59%, 37% | same |
| Shots within 1 s of the check ball | 244 (47%), 27% in | 412 (69%), 63% in | 180 (38%), 18% in | same |
| Steals a team | 3.8 | 2.0 | 4.0 | same |
| Passes per possession | 0.18 | 0.08 | 0.47 | same |

### Counts that moved by more than a quarter, and why

- **Points (5v5 +76%, 2v2 +53%), threes, makes on a green (69% to 89%).** The "old weights" column holds everything of this round except the two weights, and it lands where round 1 did (83.2). So the rise is the weight. Within it, most of the points come from open shots: 105 of 145 jumpers have nobody within 6 ft, and a green there goes in 89%. With a cheap contest, the bot's shot read (`contestHere`) prices every jumper high, so it shoots early and from three. The extra open shots follow from that, as the builder says.
- **Steals (5v5 −53%, 2v2 −47%), turnovers, dribbles, passes.** The ball is shot before it is dribbled into the poke: dribbles a trip 8.7 to 7.1, and 69% of 2v2 shots within a second of the check. No new steal rule is involved.
- **Check-ball threes in 2v2, 27% in to 63% in,** with the guard 0.6 to 1.2 m away. A hand in the face now costs a green about 7 points (95% to 88%), and a 75 shooter's green rate is high. This is the plainest sign, in play, that the contest is now too cheap at the tight end (point 3), on top of the high open green.

## 2. `tools/contest-size.js`, line by line

- The paper's ratio is used as it is: variance +56% deep and +38% across, so spreads ×1.25 and ×1.17. That is what CI7 fix 4 says.
- `spreadForChance` finds the open spread that gives `greenOpen` (95%) at each map cell, and `chanceFromMap` reads the chance with the wider spread. The difference in log-odds is the cost. Rerun: threes −0.94 (−0.99 to −0.88); every cell from 4.5 m, −0.90. Nothing is fitted to a game count, and the report says plainly that the "about 9 points" match was not tuned for.
- **The fault is where it is applied.** `makeChance` multiplies the weight by the shot's contest (0 to 1). The paper's two groups are defined by the nearest defender's distance, not by a hand on the ball. In the game the two groups sit at 0.56 and 0.11 (default, 5v5 jump shots; 2v2 is the same story). Charging −0.94 between contest 1 and 0 gives the measured groups 0.42 apart. Either size the weight so that the gap *between those two groups* is −0.94 (≈ −2.1 per unit of contest), or say plainly that a hand on the ball is a different thing from "under 4 ft".
- The base of 95% is the game's `greenOpen`, not a real shooter's 39%. Widening a tight spread costs fewer points than widening a real one. That is consistent (the same widening on our own spread), but it means the contest cannot bring makes down to real numbers while the open green stays at 95%. The builder is right to hand that to P5 or the shot model.
- `contestRatingGrow` (×1.1 at 75) still multiplies the new weight. That is not P4's, but it is a rating multiplier on the contest's cost.

## 3. The read time and the bot's jump

- `contestRead()` = `blockReadSlow` − (`blockReadSlow` − `blockReadFast`) × max(block, perimeter) / 99: 0.28 s at 0, 0.20 s at 50, 0.12 s at 99. These are existing sliders with notes ("a slow reaction", "an elite shot blocker reading the gather") but I found no measurement behind them. The report says "with their own notes", not "sourced". So it is a choice on a slider; it should say so in those words.
- New this round: `contestJumpLag(lag, iq.defLag())` sets the bot defender's jump. In games it is `contestRead() + defLag` (`src/bot.js:1455`); for the 1v1 defender it is `contestRead()` (`src/defender.js:336`); and the bots' forecasts use the same (`blockHere`, `contestHere`, the block read). At IQ 100, `defLag` is 0 (`g = 1 − trait/100`), so a 99 jumps at 0.12 s, against 0.18 s before.
- A person defending jumps when he presses Cross. Nothing here is unfair in the code, since both arms rise at the same read. But a 99 bot's jump now leaves sooner than the 0.2 to 0.25 s visual reaction the report itself gives. That is a bot doing what a person could not, unless the 0.12 s is sourced as anticipation. Few blocks hang on it (blocks 5.0 to 4.7 per 100 trips), so it is a warning, not a fault in the counts.

## 4. Regression, checks, diff

- Off: `node tools/regression.js --node --set contestHand=0` and `--set contestHand=0,shotHopBody=0`: "same as baseline: behaviour unchanged". Seeds 11 to 14 with `contestHand: 0`: every table equals `start`.
- `tools/mocap/shot-live.js` with the defaults: passes. `gen-bugroots --check`: current.
- Diff since round 1: `src/shotmodel.js` (one line, the two weights under the switch), `src/defender.js` (`contestJumpLag`; the 1v1 defender's jump), `src/bot.js` (three jump times), `src/tuning.js` / `src/panel.js` (two sliders; `shotHopBody` 0), `tools/contest-size.js` (new), `tools/contest-hand.js`, `src/bugroots.js` (regenerated). No `Math.random`, nothing outside the piece. `src/shotmodel.js` is the shot model P5 replaces; the report names it.
- Still standing from round 1: on jump shots a defender who stays down gets nothing from his rating; a hand that is down still counts 0.55 (`defContestLowHand`); the hand ignores facing. The report now states the first one.

## The checker's word

Holds up with a warning. `contestHand` does what it says and breaks no rule. The jump on the read is the right idea, but its 0.12 s needs a source or a plainer "choice" label. Before CJ plays it on in `all`, the director should know three things:
- the default game scores 165 points per 100 trips (5v5) and 1.96 a possession (2v2);
- the contest's weight charges the measured tight-against-open gap at about half its size (about −2.1 per unit would match the paper's groups);
- the open green at 95% carries most of the scoring and belongs to P5 or the shot model.

Either merge it with `contestHand` on and P5's flown shot together, or keep the old weights (`contestHandGreen` −5, `contestHandOff` −2.46: not measured, but they score like round 1) until P5 lands, and say which in `reports/SWITCHES.md`.


## Round 1 (65a6bc9), kept for the record

1. **On seeds 11 to 14 the piece moves the game the same way as on the builder's seeds, but 5v5 scoring falls less.** 5v5 points per 100 trips go from 93.8 to 83.2 (builder, seeds 1 to 4: 105 to 75). Threes fall from 26.8% to 13.8% of shots, jump shots from 74 to 41, steals rise from 35.5 to 41.9 per 100 trips. In 2v2, shots in the first second after the check ball fall from 244 (47% of shots) to 16 (4%), points per possession from 1.28 to 1.05, and steals rise from 3.8 to 9.3 a team.
2. **With both switches off, the game is `start` to the digit.** The regression check says "same as baseline" (with `--set` and with the defaults edited to 0), and seeds 11 to 14 give exactly the tables of `start`.
3. **The rules hold.** No `Math.random`, no dice, no new number without a slider, two switches of its own. A person defending and a bot defending go through the same `defContestOf` hand. The shooter bot's forecast of the hand (`contestHandGuess`) starts from the defender where the bot saw him its reaction plus read lag ago, as before; it never reads the live hand. It does use the defender's ratings to time his read, as the old model did with the rating factor: not new, but not something a person can see either.
4. **Warning, the size:** a hand at the ball leaves a green three by a 75 shooter 7 to 17% (staged case, which I reran: same table). In the NBA a very tight three goes in about 29% (39% open; `research/I4-shots.md` line 5). The contest is now bigger (no rating or effort factor, the arm reaches for the ball), while the shot model's −5.0 weight for a full contest was set on the old, smaller scale. BRIEF's 13:37 note asks P4 to size the contest from the measurement (CI7 fix 4); this piece did not, and says so. Fewer jump shots and threes follow from it.
5. **Warning, the second switch:** the 2v2 change is almost all `shotHopBody`. With the hand alone, 2v2 steals stay at 4.1 a team and 36% of shots still come off the check ball. With his own jump the bots stop shooting off the check, dribble more (2.9 to 5.0 a trip) and lose it to the old poke timer (pokes that land: 21 to 60 in four games, 1.5 to 2.8 per 100 dribbles). `shotHopBody` also fails `tools/mocap/shot-live.js` (2 EXIT failures, confirmed; it passes on `start` and with `shotHopBody` 0). Merge `contestHand`; keep `shotHopBody` off in `all` until the jump shot animation and P5 settle the hop.

Checked 21 Dec 2026 by the P4 checker (a fresh session that saw none of the building), on `start` and `p4-contest-hand` (65a6bc9), `npm ci` once (the two branches have the same lock file). I counted, ran the staged case and the live shot check, and read code. I watched no game.

## 1. Seeds 11 to 14, switches on and off

Command: `SEEDS="11 12 13 14" sh reports/measure/measure.sh <checkout> <out>` from `main`, on four checkouts: `start`; the branch as it is (both switches 1); the branch with `shotHopBody: 0` ("hand only"); the branch with both 0 ("off"). The last two are local edits of the defaults in `src/tuning.js`, not committed.

**G1, 5v5**

| | start | hand only | hand + own jump (default) | off |
|---|---:|---:|---:|---:|
| Scores | 38-41, 40-31, 46-32, 40-33 | 32-30, 41-30, 22-32, 23-30 | 37-28, 33-31, 27-28, 34-40 | same as start |
| Trips a team | 40.1 | 37.4 | 38.8 | 40.1 |
| Points per 100 trips | 93.8 | 80.3 | 83.2 | 93.8 |
| Points per 100 trips, by seed | 104, 99, 90, 85 | 93, 93, 68, 69 | 92, 93, 62, 91 | same |
| FG% | 65.9% | 61.2% | 66.3% | same |
| Threes: share of FGA, made | 26.8%, 53% | 13.1%, 50% | 13.8%, 64% (25 shots) | same |
| Jump shots / dunks / layups (attempts) | 74 / 89 / 40 | 39 / 107 / 37 | 41 / 103 / 37 | same |
| Steals per 100 trips | 35.5 | 38.8 | 41.9 | 35.5 |
| Turnovers per 100 trips | 42.1 | 44.5 | 47.1 | 42.1 |
| Blocks per 100 trips | 5.0 | 10.7 | 6.8 | 5.0 |
| Nearest defender 2-4 ft: shots, made | 120, 55% | 89, 37% | 101, 53% | same |
| 4-6 ft | 36, 69% | 31, 77% | 30, 63% | same |
| 6+ ft | 49, 90% | 63, 87% | 50, 94% | same |
| Passes / touches per trip | 2.58 / 3.80 | 2.82 / 4.20 | 2.77 / 4.07 | same |

**G2, 2v2 half court**

| | start | hand only | hand + own jump (default) | off |
|---|---:|---:|---:|---:|
| Points per possession | 1.28 | 1.03 | 1.05 | same as start |
| FG% | 43% | 38% | 45% | same |
| Threes: share of shots, made | 76%, 46% | 57%, 36% | 29%, 61% | same |
| Shots within 1 s of the check ball | 244 (47%), 27% in | 167 (36%), 20% in | 16 (4%), 50% in | same |
| Jumper / dunk / layup share | 83% / 7% / 9% | 66% / 20% / 12% | 38% / 36% / 22% | same |
| Passes / dribbles per possession | 0.18 / 2.9 | 0.51 / 4.2 | 0.88 / 5.0 | same |
| Steals / blocks / turnovers a team | 3.8 / 2.6 / 6.3 | 4.1 / 5.9 / 6.1 | 9.3 / 7.6 / 11.9 | same |

### Counts that moved by more than a quarter, and why

- **5v5 points per 100 trips, 105 to 75 on the builder's seeds; 94 to 83 (−11%) on mine.** Under a quarter here. The fall rests heavily on one seed (13: 90 to 62, with 50.6 steals per 100 trips); the other three fall 104→92, 99→93, 85→91. Read it as "scoring falls by roughly a tenth to a quarter", not as 30%. The causes the report gives hold: fewer threes (the bot weighs the bigger contest and drives) and more steals on the extra dribbling.
- **5v5 threes, 26.8% to 13.8% of shots; jump shots 74 to 41.** Reproduced. The bot's shot read now asks the same hand as the release (`contestHere` → `contestHandGuess`), and the hand is bigger than the old product for every rating below about 90 (staged case: 1.3 m, rating 50, 0.66 old against 0.93 now). With the shot model's −5.0 weight unchanged, a contested jumper is worth less, so the bot takes fewer. This is the same input the bot had before (the defender's seen spot and his build), now giving a bigger number: not new information.
- **2v2 steals, 3.8 to 9.3 a team (+145%), the brief's question.** It is not the contest. With `contestHand` alone they stay at 4.1. With `shotHopBody` the release falls 0.37 m (3.30 to 2.93 m in the staged case), the bot's block read (the real block model, `blockHere`) sees the guard's hand meet the ball at the check, and it stops shooting there (244 shots to 16). It drives instead: drive decisions 22.5 to 71 in four games, dribbles a trip 2.9 to 5.0. The steals are almost all the old poke timer (`defPokeReach` 0.8 m, `defPokeTime` 0.25 s, "always lands then"): pokes that knock the ball loose go from 21 to 60, and poke tries (landed, shielded or stopped) from 115 to 269. Per 100 dribbles, pokes that land rise from 1.5 to 2.8, because the dribbles now happen against the defender's body. So P4 is not adding dice, but it pushes the bots into the poke, which M155 is rebuilding. Read the 2v2 steal count again once that lands.
- **Blocks, 5v5 5.0 to 6.8 per 100 (hand only 10.7); 2v2 2.6 to 7.6 a team.** More dunks and layups, and with his own jump a lower release a hand can reach. The counts are small (16 to 21 blocks in four 5v5 games).

## 2. Regression with the switches off

On the branch: `node tools/regression.js --node --set contestHand=0,shotHopBody=0` and `--set contestHand=0` both print "Headless sim: same as baseline: behaviour unchanged." So does a plain `node tools/regression.js --node` in the checkout with both defaults edited to 0, and on `start`. With the defaults (on) it differs, as it should. `tools/baseline.txt` is not changed on the branch. `node tools/gen-bugroots.js --check`: current on both branches (the two flag changes in `src/bugroots.js` come from the regenerated list, not a hand edit).

## 3. The diff against BRIEF.md's rules

`git diff start..p4-contest-hand`: `src/defender.js` (+52), `src/bot.js` (12 lines), `src/shooting.js` (+13), `src/tuning.js` and `src/panel.js` (a switch each), `src/bugroots.js` (regenerated), `tools/contest-hand.js` (new), `reports/P4.md`.

- **Math.random, dice:** none added. The contest is still a number the make roll reads (`shotContest`), as before; P5 owns the roll.
- **Numbers tuned to a count:** none. No slider value changes. The arm raise (`armRaiseTime` 0.18 s) and the read (`blockReadSlow` 0.28 / `blockReadFast` 0.12 s) are existing sliders; the report says plainly that 0.18 s has no measured source and is a choice. 0.12 s for an elite read is quicker than a plain visual reaction (0.2 to 0.25 s, the report's own words); it is defended in the slider's note as reading the gather, which is the pre-existing claim, not a new one.
- **Sources:** the 0.70 m standing jump is `DEF_PRESETS.average.defVertical`, which the game already gives the same legs on defence (`kitVertical`, `src/players.js:248`). The 0.71 to 0.77 m standing vertical (DraftExpress combine averages by position) is in `research/I4-shots.md:139` with its link (:228). Fingertip reach is the game's existing `0.5 h + 0.79 wingspan`, which `docs/physical-limits.md:72` checked within 2 cm of measured standing reach at every position. The shoulder at 0.82 h is the existing block arm (`defArmAt`). Cabarkapa et al. 2021 (release 1.35 to 1.47 × height) is cited correctly; the release is now 1.59 ×, mended about halfway, which the report says.
- **People and bots:** the same `defContestOf` hand for the bound defender, a person defending and every other hand (`handsOthers`). Both shooters, person and bot, go through `requestShot` and `shotReleaseTime`, which both call `shotHopSpeed()`. No old hop expression is left in `src/`.
- **Bots told what they could not see (the brief's question, "bots now see the hand coming"):** they do not see it sooner. `contestHere` starts from `V.dDef`, the defender where the bot saw him `react + readLag` ago (`src/bot.js:500`), then forecasts where that body's hand can be at its own release. It never reads the defender's live hand or arm. Two things it does know that a person only learns by playing: the defender's Block or Perimeter rating (his read time, through `botAsDef`), and that a guard inside 2.5 m jumps at a jumper. The old model used both the same way (the rating factor, the 'jump' effort), so this is carried over, not added. The block read (`src/bot.js:1348`) is the same.
- **Shared switches, changes outside the piece:** `contestHand` and `shotHopBody` are P4's own. `shotHopBody` works only with `contestHand` on (the panel says so). It changes the jump shot's hop, which P5 (`shotPhys`) also builds on; the brief gave P4 the release height (I4), and the report names the shared lines (`requestShot`, `shotReleaseTime`, `contestHere`, the block read). No other piece's code is copied.

## 4. What else I found in the code

- **On a jump shot, the rating does almost nothing now.** With the jump shot let go 0.32 to 0.40 s after it starts, the slowest read (0.28 s at rating 0) plus the 0.18 s raise still has the arm 99% up. Staged case: at 1.3 m, jumping, ratings 25 / 50 / 99 give 0.84 / 0.93 / 0.96 with his own jump, and 0.88 for all three with the Cross hop. The rating only shows on quick releases (the set shot: 48% against 11%). The brief asks that "the rating sets how soon and how high the hand gets there"; it sets how soon, and on most shots soon enough is always. CJ dislikes a stat that does nothing: say it to him before merging.
- **A hand that is down still counts for 0.55.** Staged case, set shot, rating 25, arm 0% up, ball 1.27 m over the fingertips: contest 0.55, make 48% against about 87% open. That is `defContestLowHand` 0.55, kept from the old model. Csapo & Raab 2014 (I4) found a hand down within 3 ft costs nothing. The report names this and left it (it is shared with the off path). Under a model that is meant to be "the hand", it is the biggest number not set by the hand.
- **Facing is not checked.** The arm reaches for the ball from the shoulder whichever way he faces (`D.yaw` only moves the shoulder 0.12 m). A defender turned away still contests if he is near the shooter's line; only the position-based angle factor fades it. Small, but it is the kind of "faster than a body" the brief warns about.
- **The near and far distances changed meaning.** `defContestClose` 0.5 m and `defContestRange` 2.6 m were set for a hand 0.35 m in front of the body; now the hand reaches up to an arm's length toward the ball, so the same body distance contests more (2.0 m away, jumping: 0.34 to 0.63 old, 0.68 to 0.76 now). Same sliders, new geometry; nobody re-sourced them.

## 5. The live shot check

`CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/mocap/shot-live.js`:
- branch as it is: **2 failures**, "1.90 m L-dribble stand EXIT elbowR moves at 13.945 (limit 11 H/s) at 0.85 s after the release" and "1.75 m L-dribble side EXIT tipR moves at 11.769 (limit 11 H/s) at 0.86 s after the release", the same two the report gives.
- `shotHopBody` 0: passes. `start`: passes.

So the lower hop makes the drawn arm hurry after the landing (the shot animation is timed for the 1.08 m hop). It is drawing only, but it is a failing check in `npm run check`.

## 6. Against reports/P4.md

- What it says the code does, the code does. Its staged case reruns to the same table.
- Its numbers reproduce in direction on seeds 11 to 14. Its 5v5 scoring fall (105 to 75) is larger than mine (94 to 83, one seed carrying most of it); "the main warning" stands, its size does not.
- It says 2v2 steals and passes rise because the bots no longer shoot off the check: right, and my hand-only run shows that it is `shotHopBody`, not `contestHand`, that does it. The report's table shows that too (steals 4.4 hand only, 8.3 with the jump) but its first five lines lay the 2v2 change on the hand.
- It flags, honestly: the contest weight not resized, the failing live shot check, the low-hand 0.55, the release still high, the 0.18 s raise as a choice. It does not flag that ratings barely matter on jump shots, or the facing.

## The checker's word

Holds up with a warning. Merge `contestHand` behind its switch. Put `shotHopBody` in `all` switched **off** by default until the jump shot animation is retimed and P5 decides the hop, and tell CJ: with the hand, a tight green three goes in 7 to 17% (real game: about 29%) until the contest weight is sized from the measurement, and on jump shots his defenders' Block and Perimeter ratings barely change the contest.
