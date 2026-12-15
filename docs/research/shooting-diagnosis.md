# Shooting and dead-dribble diagnosis (task T11, 15 Dec 2026)

Diagnosis only. No game code, tuning or bot value was changed. The probes in `tools/diagnose/` wrap functions in the headless sim's scope, read state and call the original; `node tools/diagnose/identity.js` plays seeded matches with and without them and shows identical results, and `node tools/regression.js --node` says "same as baseline: behaviour unchanged".

Raw data (gzipped JSONL per scenario, plus every table in this report and more): `/mnt/project-files/shooting-diagnosis/` (`tables.md` is the full generated output of `node tools/diagnose/report.js DIR`).

## Short answer

1. **The physics is not the problem and there is no release noise.** The shot model rolls make or miss first, then aims the ball so physics delivers that roll. Rolled makes went in 100% and rolled misses went in 0 to 0.5% (tables 3 and 4). Rim and backboard physics, release speed (8.78 ± 0.22 m/s) and release angle (49.2 ± 0.2°) are all inside the brief's ranges. "Too much noise" does not apply: the aim-speed error on rolled makes is sd 0.021 m/s, four times tighter than the brief's lab value (0.09).
2. **Low bot 3P% is shot selection under contest.** In 1v1 the defender is 0.6 to 1.2 m from the shooter on about 98% of threes, so the contest model takes the make chance from 84% (uncontested rated 75) to 26%. Real NBA is about 39% wide open and 30 to 32% with a defender within 4 ft (brief 3 buckets), and about half of real threes are wide open.
3. **One bug makes it worse.** The bot reads the defender from a history array that it also fills while defending, and it is not reset when the roles swap. After a restart the bot "sees" the defender 5 to 7 m away, expects almost no contest (0.03) and takes a three at the check spot where the real contest is 0.73. Fixing it (an experiment, not applied) lifts half-court released 3P% from 26.4% to 41.0%.
4. **Dead dribbles are a bot decision plus placement, not handling physics.** The restart puts the defender 1.3 m in front of the handler and the bot dribbles straight past it. The rule (a bounce within 0.72 m of the defender) is the same code for humans.

## 1. Outcome breakdown tables

All shooters rated 75 unless stated. Drill: no rules, stationary shooter, 16 ten-minute games per row (seeded, `--seed 1`), threes from the corner, the wing and above the break. Bot games: 1v1, 4-minute games, 32 per row, tuned-vs-hand-tuned sides as in the tuner (`tools/tune-bots.js`). "Release" = every three that left the hand. "Box" = as the tuner reads it (a shot fouled on a miss is free throws and not an attempt, `rules.js:141`).

### Table 1: uncontested stationary shooter (pass line 3: 2253 threes for the rated-75 row, 13 201 over all rows)

| Row | Threes | 3P% (95% CI) | Model chance |
| --- | ---: | ---: | ---: |
| Rated 75, bot timing sd 30 ms (the default) | 2253 | **83.8% ±1.5** | 84.3% |
| Rated 75, timing sd 45 ms | 2216 | 75.9% ±1.8 | 76.3% |
| Rated 75, timing sd 0 (every release dead centre) | 2327 | 94.6% ±0.9 | 94.9% |
| Rated 75, average defender | 2016 | 39.5% ±2.1 | 39.3% |
| Rated 50 | 2110 | 58.8% ±2.1 | 59.1% |
| Rated 99 | 2279 | 91.5% ±1.1 | 90.6% |

Outcome split for the rated-75 uncontested row (2253 shots) next to the average-defender row:

| Outcome | Uncontested | Average defender |
| --- | ---: | ---: |
| Swish | 71.2% | 33.0% |
| Rim in (rim or glass first) | 12.6% | 6.4% |
| Rim out, short | 1.6% | 6.3% |
| Rim out, long | 6.7% | 23.6% |
| Rim out, left | 3.6% | 13.2% |
| Rim out, right | 3.3% | 15.1% |
| Off the board only | 0.6% | 1.2% |
| Airball | 0.4% | 1.1% |

By meter (uncontested rated 75): green 68.5% of releases, 95.5% made; early 6.2%, 62.1%; late 25.3%, 57.4%. By zone: corner 83.7%, wing 85.0%, deep 82.0% (no zone effect beyond the model).

### Table 2: bot games, box 3P% as the tuner counts it (reproduces the tuning run)

| Scenario | Three attempts | Made | Box 3P% | Of releases | Fouled on a miss | Avg contest |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tuner schedule, hand-tuned profile (96 games) | 766 | 186 | 24.3% (half 32.0%, full 11.7%) | 20.4% | 16.6% | 0.65 |
| Tuner schedule, gunner (96) | 1207 | 284 | 23.5% (half 29.1%, full 12.7%) | 20.8% | 11.5% | 0.67 |
| Tuner schedule, slasher (96) | 604 | 122 | 20.2% (half 36.4%, full 6.7%) | 17.2% | 15.0% | 0.67 |
| Half court, default bots (32) | 607 | 196 | 32.3% | 26.4% | 18.2% | 0.68 |
| Full court, default bots (32) | 392 | 46 | 11.7% | 9.5% | 20.2% | 0.63 |
| Gunner (32) | 1147 | 274 | 23.9% | 20.9% | 12.4% | 0.68 |
| Slasher (32) | 539 | 141 | 26.2% | 23.3% | 10.9% | 0.67 |

The tuning notes quote 18.9% (gunner) and 13.4% (slasher); the tuner alternates half and full court and full court drags the average down (6.7 to 12.7%). I reproduce the same range, not the exact figures, since seeds differ.

### Table 3: did the roll become the result (physics check)

| Scenario | Unblocked shots | Rolled as a make | Went in | Rolled make, missed | Rolled miss, went in |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stationary rated 75 | 2253 | 83.7% | 83.8% | 0 | 2 (0.1%) |
| Half court | 740 | 26.1% | 26.5% | 0 | 3 (0.4%) |
| Gunner | 1097 | 24.2% | 25.0% | 0 | 8 (0.7%) |
| Slasher | 605 | 23.0% | 23.3% | 0 | 2 (0.3%) |
| Full court | 471 | 7.2% | 9.3% | 1 | 11 (2.3%) |

### Table 4: release and aim measurements against the brief

| Measure | Brief 3 | Measured (drill) | Measured (half-court games) |
| --- | --- | --- | --- |
| Release speed | 8.6 to 8.9 m/s | 8.78 ± 0.22 | 9.02 ± 0.26 (longer threes) |
| Release angle | 46 to 53° | 49.2 ± 0.2 | 49.0 ± 0.6 |
| Speed spread at the release (lab / in game) | σ 0.09 / about 0.18 m/s | **0.021** (rolled makes), 0.06 (all) | 0.023 (makes), 0.11 (all) |
| Angle spread | σ 0.8 to 1.2° | 0.08 (angle), 0.64 (side) | 0.10 (angle), 1.18 (side) |
| Release height | 2.3 to 2.5 m | 3.26 ± 0.03 | 3.26 ± 0.03 |
| Depth at the rim (rolled makes) | centre or about 0.03 m past | +0.028 ± 0.022 m | +0.026 ± 0.024 m |
| Defender within 4 ft | 29% | 0% (drill) | 98% of threes at 0.6 to 1.2 m |
| Wide open (6+ ft) | 38.5 to 39% | 84% in the model (CJ's 95% green anchor) | 0.1% of threes |

"All" includes the shots the model rolled as misses: those are aimed off the rim on purpose (closest approach 0.27 m), so their spread is the miss size, not noise.

## 2. Which cause applies, with the code

| Candidate cause | Verdict | Evidence |
| --- | --- | --- |
| Too much noise | **No.** | There is no release noise to speak of: `modelShotAim` (`src/shooting.js:261`) asks `makeChance` (`src/shotmodel.js`), rolls it, and `planAim` picks the aim so that the physics delivers the roll. Rolled makes: 100% in, sd 0.021 m/s. Table 3. |
| A short or one-sided bias | **Small and by design.** Code: the planned-miss aim in `planAim` (`src/shooting.js`, after `modelShotAim` at :261) and the meter read (`src/handling.js:181-186`). | Misses are long (long 6.7% vs short 1.6% uncontested; about 33% vs 5% in half court) because the planned miss aims past the rim, and because the meter is read late (below). Makes sit 0.03 m past the centre, as the brief says. |
| Release speed too low | **No.** | 8.78 m/s is inside 8.6 to 8.9. The release is from 3.26 m (see F7) against 2.3 to 2.5 m real, which only makes the shot easier. |
| Rim and backboard physics | **No.** | Rim and glass first (bank) 12.6% of uncontested outcomes, all of it counted in the roll. Swish and rim-in rates follow the roll within 0.1 points. |
| Shot selection and contest levels | **Yes, the main cause.** | The model takes 84.3% (open rated 75) to 25.8% in half-court games: "if no contest" 78.7% against actual 25.8% (`defContestModel`, `src/defender.js:370`; `contestGreenLogit` −5.0, `shotmodel.js:65,121`). The defender is at 0.6 to 1.2 m for 97.8% of half-court threes. Bots shoot 92% of half-court threes at contest above 0.5. |
| Bot reads a stale defender | **Yes (bug).** | `Bot.hist` (`src/bot.js:263`) holds defender positions on offence and the ball handler's own positions on defence (`bot.js:581`). `reset()` (`bot.js:111`) and the non-live clear (`bot.js:134`) do not separate the two roles, so the first read after a role change can come from the other role's positions. The code shows the shared array; the size of the effect is shown by the history-fixed experiment below, not by tracing every read. See section 3. |
| Meter read late | **Yes, tiny (bug).** | The bot's planned hold and the reading differ by +12.5 ms (`handling.js:181-186`: the grade happens after the step in which the stick was released, so one physics step plus half-step quantisation). Late releases are 3× the early ones. Removing the offset changes model chance by +0.3 points in games (+3.4 in the drill). |

Everything above is also true of humans: the model, contest and meter code are shared.

## 3. The stale-defender bug in numbers

Half-court default bots, tuned side: 456 of 742 released threes (61%) leave within the first second of a possession from the check spot (7.6 m ± 0.15; 574, or 77%, leave in the first second from anywhere), `rulesPlaceYou`, `src/rules.js:191-231`). The bot thinks the defender is 5 to 7 m away, so its own shoot option reads contest 0.03; the real contest is 0.73 (defender 1.0 m away). Expected make 43 to 66%, actual 20 to 26% (3P% of those releases 23.7%).

Experiment `histRole` (clears the history on role change; a probe-only patch, not in the game):

| Scenario | Released 3P% | Box 3P% | Avg contest | Points per possession | Fouled on a miss |
| --- | ---: | ---: | ---: | ---: | ---: |
| Half court, as is | 26.4% | 32.3% | 0.68 | 1.375 | 18.2% |
| Half court, history fixed | 41.0% | 62.9% | 0.51 | 1.889 | 34.7% |
| Gunner, as is | 20.9% | 23.9% | 0.68 | 1.261 | 12.4% |
| Gunner, history fixed | 25.6% | 34.8% | 0.67 | 1.658 | 26.3% |
| Slasher, as is | 23.3% | 26.2% | 0.67 | 1.185 | 10.9% |
| Slasher, history fixed | 19.1% | 55.8% | 0.69 | 1.894 | 65.8% |
| Full court, history fixed | 9.7% | 15.4% | 0.38 | 1.761 | 37.1% |

Two things to read from this. First, the bug is real and large for the default profile. Second, fixing it moves much of the scoring to free throws (the fouled-on-a-miss share doubles or triples, points per possession reaches 1.9), so the foul rule (F3) must be looked at before F1 is applied. The tuned gunner and slasher profiles were tuned with the bug in place and need a retune after it.

The bot's full-court heaves also come from this: 473 full-court threes fall to 62 with the history fixed.

## 4. Shooting fouls flatter the box score

11 to 20% of released threes are fouled on a miss and become free throws (35 to 66% once the stale read is fixed). The fouled miss is removed from attempts (`rules.js:141-143`), so box 3P% runs 2 to 6 points above the 3P% of releases (e.g. 32.3% against 26.4% in half court). The rule is `foulOnTheArm` (`src/fouls.js:118`), with `foulHandArm` 0.3 m and `foulSetTime` 0.3 s (`tuning.js:349-350`). Brief 3 has no sourced shooting-foul-per-three rate, so I cannot say whether 11 to 20% is realistic (real NBA is roughly 5 to 7 shooting fouls per 100 threes, from memory; unsourced). A research brief is needed.

## 5. Dead dribbles (pass line 4: 1663 to 3085 possessions per scenario)

A forced pick-up (`forcedPickup`, `src/handling.js:281-288`) is a dribble bounce that lands within `PR 0.3 + ballRadius 0.12 + pickupCrowd 0.3 = 0.72 m` of the defender. Every forced pick-up in the data began from a caught ball (100%), and the median dribble lasted 0.28 to 0.33 s.

| Scenario | Possessions | Forced per possession | Share of dribbles ended this way |
| --- | ---: | ---: | ---: |
| Tuner schedule, hand-tuned (half and full) | 2800 | 29.4% | 53.4% |
| Tuner schedule, gunner | 2977 | 22.5% | 50.0% |
| Tuner schedule, slasher | 3085 | 26.9% | 39.8% |
| Half court | 1663 | 26.5% | 46.9% |
| Full court | 1995 | 32.6% | 58.8% |
| Gunner | 1934 | 10.8% | 29.9% |
| Slasher | 2021 | 18.0% | 27.3% |
| Brief 3 real ceiling | | at most about 10% of drives | |

What the bot did in the 2 s after (all scenarios similar): shot 86 to 98% (a three 54 to 87%, a two 6 to 39%), still holding at 2 s 6 to 12%, ball knocked loose 0 to 1%, out of bounds 0 to 3%. So the dead dribble costs time and gives the defender a set position, but the bot almost always shoots.

Why it happens (half court, 440 forced pick-ups; full court is the same shape):

| Cause | Half | Full | Gunner | Slasher |
| --- | ---: | ---: | ---: | ---: |
| Restart: the possession is under a second old | 46.1% | 75.7% | 22.0% | 47.8% |
| Drive at a defender standing in the lane | 19.3% | 6.9% | 53.1% | 29.1% |
| Walk to a spot past the defender (attack or reset) | 17.5% | 8.1% | 3.3% | 2.5% |
| Other | 17.0% | 9.2% | 21.5% | 20.6% |

The mechanics: the restart places the handler at the check spot and the defender on `defGuardPoint` (`defGuard` 1.3 m, in the lane, `tuning.js:366`). The defender then closes to 0.75 m from the handler within about 0.3 s, while the bot starts to dribble and walks a 45° arc past it. The bounce lands 0.4 to 0.5 m from the defender (limit 0.72); the handler to defender cosine against the rim line is 0.8, so any bounce in about ±70° of the defender is forced.

Classification:
- **Bot decision (main):** the bot starts a dribble the moment the restart ends toward a spot behind the defender instead of a pass, a shot or a protected hold. In the profile runs 37 to 86% of the pick-ups happen in the protect stance (15 to 84% with the history fixed), but it does not shield the ball.
- **Rules and placement (second):** 1.3 m in the lane puts the defender in the way of every first dribble.
- **Design number (third):** the 0.3 m `pickupCrowd` margin. Setting it to 0 gives 13.9% per possession (about half); `-0.01` turns it off (0.0%).
- **Handling physics: not the cause.** `forcedPickup` is a pure position test with no bot or human branch (`handling.js:281`); it triggers for a human in the same spots.

Fixing the stale history makes forced pick-ups worse (26.5% to 49.0%), because the bot then drives at what it now sees. The two issues are separate.

Side finding: the turnover rate per possession is 36.5% in full-court games (8.3% half court). I did not break this down.

## 6. Fix list (pass line 5)

| # | Fix | Type | Root cause or workaround | Where |
| --- | --- | --- | --- | --- |
| F1 | Keep separate defender and handler histories in the bot (or clear on a role change) | **Bug in the code, but a large feel change** (scoring up to about 1.9 points per possession): needs CJ and a profile retune, with F3 | Root cause: the shared array is the fact the bot got wrong | `src/bot.js:111,134,263,581` |
| F2 | Grade the meter at the release step, not one step after | **Bug in the code, small feel change** (+0.3 points in games, +3.4 in a drill): the meter timing moves, so tell CJ | Root cause | `src/handling.js:181-186` |
| F3 | Check shooting-foul frequency against a sourced real rate | **Design choice, needs a research brief** (then CJ) | n/a | `src/fouls.js:118-126`, `tuning.js:349-350` |
| F4 | A 1v1 defender is always on top of the shooter; real wide-open threes are about half of all | **Design choice** (realism against arcade) | n/a | `defGuard` `tuning.js:366`, `defContestModel` `defender.js:370`, `contestGreenLogit` `shotmodel.js:65` |
| F5 | Open-shot ceiling 84 to 95% against real 39% | **Design choice**, CJ's 13 Dec anchor stands until he changes it | n/a | `src/shotmodel.js` |
| F6 | Restart placement (1.3 m in the lane) and the 0.3 m `pickupCrowd` margin | **Design choice** for the numbers, plus a **bug** for the bot's behaviour (it should not dribble into a defender at a restart) | Bot change is a root-cause fix. Retuning `pickupCrowd` alone would be a workaround | `src/rules.js:191-231`, `tuning.js:288` |
| F7 | Release height 3.26 m (anchor 2.25 m above the feet plus a full-vertical hop) against real 2.3 to 2.5 m | **Design choice** | n/a | `src/handling.js:14`, `shotJumpScale` `tuning.js:120` |
| F8 | Full-court heaves and 36.5% turnovers per possession | **Not classified**: partly F1; needs its own diagnosis | `src/bot.js` |

## 7. Questions for CJ (all design, none urgent)

1. Do you want 3P% to look real (about 39% open, 29% contested, with half the threes open) or arcade? That decides F4 and F5.
2. Do you want free-throw trips on a contested three at about the rate real players get, or the rate the game gives now (11 to 20% of threes)? F3 needs the real number first.
3. Should a restart begin with the defender further back so a handler can pass, shoot or drive without a bump (F6)?

## Reproduce

```
npm install
node tools/diagnose/identity.js            # the probes change nothing
node tools/regression.js --node            # behaviour unchanged
node tools/diagnose/collect.js --scenario stat75 --games 16 --out /tmp/d/stat75.jsonl   # see collect.js for the scenario names
node tools/diagnose/report.js /tmp/d       # all the tables
```

## Limits

- Real-world numbers are from brief 3 only. The shooting-foul figure above is memory and unsourced.
- Seeds are fixed, so a re-run gives the same numbers; the 95% intervals above are binomial.
- The histfix, crowd0 and nocrowd rows are experiments run by patching the sim's scope. They are not in the game.
