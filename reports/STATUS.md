# Status at the end of the run (21 Dec 2026)

**R3 (`r3-ball-body`, 21 Dec):** `ballOwnBody` built (on): the ball handler on P1's body by his own Quickness and Speed, through `src/movereal.js`; with it off, `all` to the digit (reports/R3.md). Staged: stops 0.98 to 0.73 s, a 180° reversal back to 4 m/s 1.08 to 1.53 s, crossover-hand and gather checks pass. Bots' look-aheads of the handler now use his body under the switch. A defender beaten by a step (tools/r3-step.js): off, he is level in 0.35 to 0.67 s; on, never within 2 s. Seeds 11 to 14 (on against `all`): 5v5 points per 100 trips 145 to 126, trips 37 to 30, open shots 130 to 88; 2v2 1.33 to 1.34 a possession. Not done: the whole `npm run check`, the spread between identical runs, pad play. Seeds 1 to 4 (one run each) are in reports/R3.md: 5v5 open shots halve, steals 18 to 27 per 100 trips, trips 37 to 30, points per 100 trips 134 to 127.

1. **Every piece held up and is in `all`**, each behind its own switch: P1 (defender's own body), P2 (reading a pass), P3 (turn rate), P4 (contest is the hand), P5 (shots by physics), and the three small P6 pieces (shot-wait, goaltending, crash-read). The switches are explained in `reports/SWITCHES.md`.
2. **With every new switch off, `all` is `start` to the digit:** `node tools/regression.js --node --set turnRateOn=0,shotNoWait=0,shotPhys=0,crashRead=0,defOwnBody=0,offOwnBody=0,goaltend=0,passRead=0,passReadAir=0,contestHand=0` prints "Headless sim: same as baseline: behaviour unchanged."
3. **All together, 5v5 scores more than `start`:** on seeds 1 to 4, 135 points per 100 trips (start 105), 75% of shots in (start 69%), 18 steals per 100 trips (start 32). Shots with nobody within 6 ft more than double (129 against 54) and go in 85%. The pieces add up in one direction: P1 gives the attackers room, and a green release still goes in most of the time under P5. 2v2 is at `start`'s level (1.37 points a possession against 1.36) but passes nearly twice as much (0.40 against 0.23 a possession).
4. **Biggest things in the way:** the man with the ball still has the old body (38 m/s² start, 7.0 m/s top) while every other body has the real one; and a well-timed shot barely feels a hand. Both make open, made shots too easy. Neither is a number to tune: each is a piece of its own (below).
5. Nothing on `all` was watched or played with a pad. Everything is counted in the headless game. The browser checks (`npm run check`) were not run on `all`.

## What is done

| Piece | Branch tip merged | Checker's word (`checks/`) |
|---|---|---|
| P1 `defOwnBody` (+ `offOwnBody`) | `p1-def-body` b24c7a9 | Holds up with a warning (checked 3f1d875; later commits are report-only) |
| P2 `passRead` (+ `passReadAir`) | `p2-pass-read` 4a1e980 | **Holds up** (third check, on 1c9fa5b; the tip adds only the report) |
| P3 `turnRateOn` | `p3-turn-rate` e137af5 | Holds up (checked 2e95fa3) |
| P4 `contestHand` (+ `shotHopBody`, off) | `p4-contest-hand` 1d3a7fa | Holds up with a warning (final check on 1d3a7fa: the weight is about −3 ± 0.6; 5v5 threes halve) |
| P5 `shotPhys` (+ `shotPhysBotGuess`, off) | `p5-shot-phys` 3ae1784 | Holds up with a warning (checked f2deaab) |
| P6 `shotNoWait` | `p6-shot-wait` e8f315f | Holds up with a warning (checked 01ff1ba) |
| P6 `goaltend` | `p6-goaltend` d891c42 | Holds up (checked d32fb6c) |
| P6 `crashRead` | `p6-crash-read` f4abc91 | Holds up with a warning (checked 48a66ae) |

Defaults are as the checkers advised: `shotHopBody` off, `shotPhysBotGuess` off, everything else on.

### How the merge was done
- `all` (final 570c206 before these reports) was made from `start`, and each branch tip was merged in with git, P1, P3, P5 and the three P6 pieces first (finished first), then P2 and P4. No number was changed.
- Three conflicts, all mechanical:
  - `src/bugroots.js` is a generated list of top-level names: regenerated with `node tools/gen-bugroots.js` after the merges (`--check` passes).
  - `src/boot.js` (the list of game files): P5 adds `shotphys`, P2 adds `passread`; both kept.
  - `src/defender.js` `defContestOf`: P5 has it also return where the contesting man stands (`x, z`, for the side push in `shotHandInWay`); P4 adds the hand contest as a new return path. Both return paths now give `x, z`, so P5's side push reads the same thing whichever contest is on; P4's own path does not read it. With P4 off, the function is exactly P5's; with P5 off, the extra fields are not read.
- The known joins work as each branch built them: P2 calls P1's `defStartOf` when `defOwnBody` is on (it checks that the function exists); P5's flight reads the contest P4 computes (with `contestHand` on, the hand's contest; off, the old one).

### Regression (the rule of BRIEF.md)
- Every new switch off, as above: "Headless sim: same as baseline: behaviour unchanged."
- Defaults (all on): "different from baseline", as intended. The baseline was not re-recorded.
- Note for anyone repeating it: `tools/regression.js` reads only the **first** `--set`; give every key in one comma-separated `--set`. Some checks used two `--set` flags, so only the first switch was turned off there. For P1 (`defOwnBody` first, `offOwnBody` needs it) that made no difference.

## Measured: `all` with the defaults, seeds 1 to 4

`sh reports/measure/measure.sh <all checkout> <out>` (from `main`), 10-minute games, IQ 100, explore 0, fouls off. The middle column is `all` before P2 and P4 were merged (P1, P3, P5, P6), to show how the pieces add up.

| 5v5 (G1) | `start` (before.md) | P1+P3+P5+P6 | `all` |
|---|---:|---:|---:|
| Scores | 40-51, 39-38, 37-31, 42-33 | 39-69, 52-48, 51-43, 43-44 | 56-37, 50-43, 60-54, 50-48 |
| Trips a team | 36.9 | 36.8 | 37.0 |
| Steals per 100 trips | 31.9 | 20.7 | 18.2 |
| Turnovers per 100 trips | 38.0 | 25.5 | 25.7 |
| Shots, made | 201, 69% | 238, 71% | 238, 75% |
| Defender 2-4 ft: shots, made | 108, 51% | 85, 53% | 65, 55% |
| Defender 4-6 ft | 39, 87% | 49, 78% | 44, 73% |
| Defender 6+ ft | 54, 91% | 104, 83% | 129, 85% |
| Threes: share, made | 27.4%, 60.0% | 32.4%, 61.0% | 28.2%, 56.7% |
| Blocks per 100 trips | 5.4 | 9.9 | 6.4 |
| Passes / touches per trip | 2.84 / 4.14 | 2.44 / 3.64 | 2.47 / 3.71 |
| Points per 100 trips | 105.4 | 132.3 | 134.5 |

| 2v2 half court (G2) | `start` | P1+P3+P5+P6 | `all` |
|---|---:|---:|---:|
| Possessions | 485 | 501 | 440 |
| FGA, FG% | 529, 46% | 516, 62% | 446, 53% |
| Shots within 1 s of the check ball | 257 (49%), 27% in | 290 (56%), 56% in | 195 (44%), 29% in |
| Threes: share, made | 77%, 43% | 81%, 60% | 68%, 42% |
| Passes per possession | 0.23 | 0.17 | 0.40 |
| Points a possession | 1.36 | 1.79 | 1.37 |
| Offensive rebounds | 29% | (not read) | 22% |

Per-seed tables: `reports/all-measure/` (`all-*` the final `all` at 570c206, `mid-*` P1+P3+P5+P6 only).

### How the pieces add up
- **Alone, on seeds 1 to 4 (each builder's report):** P1 took 5v5 from 105 to 134 points per 100 trips and steals from 32 to 19. P3 raised steals to 42 and cut passes to 2.21 a trip. P4's final round gave 100 points against 94 on the checker's seeds 11 to 14, with threes halved. P5 with its defaults kept scoring about where it was. The P6 pieces each moved little.
- **Together they do not cancel; they stack in one direction in 5v5.** P1's slower start for defenders opens room (shots with the nearest defender 6 ft or more away nearly double or more). P5 lets a well-timed shot go in almost whatever the hand does, and P4's hand at the release is lower and later than the old rating-made contest for a defender who is late. So open shots are many and go in. P3's extra steals do not survive next to P1: the defenders who would steal are slower to get there.
- **In 2v2,** the middle column (without P4) shows check-ball threes going in 56%; adding P2 and P4 brings them back to 29%, near `start`'s 27%. My reading, not traced: P4's guard at the check ball has a real hand near the ball (contest 0.8 or more, CP4), and under P5 that contest widens the release and lifts the arc. On P4's own branch, under the roll, the same shot went in more, not less (CP4), so the two pieces together behave unlike either alone.
- Seeds 1 to 4 only; the checkers' seeds 11 to 14 were not run on `all`.

## What is left (from the reports and checks)
1. **The man with the ball's body** (P1's list): he still starts at 38 m/s², brakes at 6.0 and tops out at 7.0 m/s, against 7 / 8.5 / 8.5 for everyone else. It runs through the dribble, the moves, the crossover and the gather, so it needs a piece of its own with its own staged cases. Until then part of the open room in 5v5 is that gap.
2. **A well-timed shot barely feels a hand** (P5, CP5): a green goes in about 88 to 91% open or contested in 2v2; layups 77 to 83% under a hand. It needs the hand to put an error into a good release, and no measured size was found. How hard shooting is (`shotPhysTimeSpeed`, 0.28) is CJ's call: at 0.5 threes go in 35 to 42%.
3. **Predictions still use the old body** (P1): the lane read `fivePassRead`, `botCover`, the loose-ball and intercept look-aheads (`intercept.js`, `five.js`, `offdef.js`, `teammate.js`), `contactGiven` and the inbound guard still assume `defAccel` 30 and the old top speed. A pass in the air is still chased at 30 m/s² (CP2).
4. **P4's hand is not yet asked during P5's flight.** P4 built `contestHand(...)` so P5 could ask the hand at every step of a flown shot; neither branch wires it, and doing it here would change what a switch does. Today P5 reads only the contest number at the release and where the man stands.
5. **P4's contest weight** (−3.38 on a green, −1.73 off; CP4 final check): the honest number is about −3 ± 0.6, since the span four passes measured did not settle and −3.38 pools only two of them. With it, 5v5 threes halve on the checker's seeds (26.8% to 12.9% of shots): bots weigh every jumper with the hand and drive instead. With `shotPhys` on these weights only steer the bots' shot choice (and every shot with `shotPhys` off); the open green (95%) still makes a contest all-or-nothing.
6. **P4's release height:** the jump shot still lets go at 3.39 m for a 1.9 m man (1.78 × height against a measured 1.35 to 1.47 ×). `shotHopBody` (0.70 m own hop) is built but off: the drawn jump shot is timed for the 1.08 m hop and fails two `shot-live.js` checks with it on.
7. **P6 crash-read's turn** uses the game's old `turnRate` (an about-face in 0.18 s), not P3's `turnTop` (0.45 s). With P3 on, men really turn slower than the race reckons. Joining them changes a number in the race, so it is left; and the race on threes is so close (0.14 s) that any change swings crashes a lot.
8. **P6 shot-wait: 2v2 bot dunks** went in 25% against 42% on the checker's seeds (24 blocked against 13), not traced.
9. **P5's bots' guess** (`shotPhysBotGuess`) over-rates jump shots by 13 to 27 points; with it on bots all but stop passing. It stays off until its guess reads the real make windows (off-green releases, short shots).
10. **P2** (CP2, third check): with `botCatchSee` off, the read falls back to where players are now, not where they were a reaction ago; and with P1 merged, the other defenders still chase a pass already in the air at 30 m/s² (`fiveActor`'s `defAccel`). `passReadCone` (30°) is a choice with no source; the stolen-pass fall is small and not on every seed. P3 found the 2v2 bots' pass read still expects no turn.
11. **P1, 5v5:** steals fall by more than half and the ball crosses half court about 21% slower on the checker's seeds.
12. **Nothing was watched** in any piece, and the browser half of `npm run check` and `check:online` were not run on `all`.

## What is in the way
- Nobody has played `all`. Counting cannot show how a 0.45 s about-face, a 7 m/s² defender or a flown jump shot looks and feels.
- Two of CJ's calls are open: how hard shooting should be (`shotPhysTimeSpeed`), and whether the man with the ball gets the real body next.
- No measured number exists for some choices that now matter together: the 400 °/s turn (P3), the 45° pass off the facing (P3), the 30° read cone (P2), the hand's error on a good release (P5).

## Playing the zip on your PC
The zip is `git archive` of `all` (no `.git`, no `node_modules`: the game loads Three.js, Rapier and lil-gui from a CDN, and the launcher needs no packages). Unzip it, then either double-click `ZBall.cmd` (the launcher's Update button won't work, as the folder is not a git checkout; to skip the update on start, run `ZBall.cmd --no-update`) and press Play, or run `npm run serve` in the folder and open http://localhost:8080. You need Node.js and an internet connection (for the CDN). The switches are in the tuning panel (`reports/SWITCHES.md`).

## R1 (r1-shot-arm), 05:43 UTC: done
- Done: with `shotNoWait` on, `node tools/mocap/shot-live.js` passes (4 shots) and `node tools/traj-check.js --gait classic` passes. With it off, `node tools/regression.js --node --set shotNoWait=0` is line for line the same as `all` (both differ from the stored golden in the same 62 lines, which they already did on `all`).
- Why it failed: with the wait, the meter counted from the tilt but the hop and the shot's own clock (the move: ball path, drawn shot, marks) began 100 ms later, so a green release came on the way up the hop (vy +0.92 m/s, 0.56 s air left). Taken off at the tilt, the same green came past the top (vy -0.32 m/s, 0.43 s air left, apex clamped to 0.01 s), and the capture's follow-through and landing were squeezed into that: the elbow flipped across 0.85 s after the release.
- The mend (src/shooting.js requestShot, src/handling.js stepBallControl; only when the shot starts on the tilt, `shotStartsAtOnce`): the shot still starts on the tilt (the ball is taken, the meter counts, defenders read `pd.start` as before), but the legs load for `shotLoadTime` before the hop (`pd.hopIn`), and the shot's clock and move start with the hop.
- Where the leg load comes from: not the old wait moved to the legs. It is its own slider, `shotLoadTime` (src/tuning.js, panel "Shot leg load (s)"), default 0.083 s: the jump shot capture's own dip to take-off (src/shotref.js marks: dip 3.0333 s, off 3.1167 s), the same recording the drawn shot is. With it both checks pass; 0 puts the hop back at the tilt (and the failures back).
- Drawn: while the legs load the hips sink (src/anim.js, `shotLoad`) to 0.12 H, where the take-off's own dip (loadDrop) starts, so the take-off goes on from it instead of starting low out of a standing pose. Both checks pass with it.
- With `shotNoWait` off, `regression.js --node --set shotNoWait=0` is again identical to `all` after all of the above; `test-settings.js check` passes.
- 5v5 count, seeds 1 to 4, 10-minute games (`node sim/cli.js --rules full --team-size 5 --matches 4 --seed 1`), `shotNoWait` on in both, `all` against this branch:

  | | all | r1-shot-arm |
  |---|---|---|
  | shots made / taken | 178 / 238 (74.8%) | 188 / 244 (77.0%) |
  | threes | 38 / 67 (56.7%) | 39 / 63 (61.9%) |
  | points per trip, home / away | 1.459 / 1.230 | 1.507 / 1.437 |
  | turnovers (steals), home + away | 76 (54) | 60 (42) |

  Four games only, so a direction at most: shots go up a little and steals down (the shooter goes up 83 ms after the tilt now, as with the old wait, so his release is no longer past the top of his hop). These games are bots alone; make rates are far above any real game's on `all` as well.
- **R2 (r2-measure, 05:51 UTC):** all seven runs done on seeds 11-14, 5v5 and 2v2 half court: default and each of defOwnBody, passRead, turnRateOn, contestHand, shotPhys, crashRead off alone. Write-up in reports/R2.md. Not run: repeats, more seeds, pieces off in pairs.


## Round 3, job 1 (22 Dec 2026): done
`all2` is the base for round 3: `reports/before3.md`. Not done: 0.28 and 0.4 on seeds 41 to 46; the checkers' game counts on seeds 51 to 58.

## Round 3, the merge (22 Dec 2026): done
`all3` is `all2` with `planBody`, `placeSee`, `shotAllow` and `reboundPlant`. What came back, what failed and what is left: `reports/round3.md`. `defShotSee` (job 3) was merged and taken out again, because its checker said it does not hold up.
