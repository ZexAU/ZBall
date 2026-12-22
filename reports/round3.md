# Round 3: what came back

1. **All three things you felt were real.** A green on the move now goes in, and a rebound at pace no longer carries you past the baseline. The slow step into shots is partly mended: running jump shots stopped dead 86% of the time on the build you played, and 3% now. Dunks and layups still take their two long steps.
2. **5v5 now has too many open dunks.** Dunks went from 29% to 46% of shots, and open ones from 103 to 182 in 16 games. Bots now judge everybody's real speed (`planBody`), so they see the free way to the rim, and helpers still don't come. **If it spoils a game, turn `planBody` off.**
3. **We know why the helpers stay away, but the fix failed.** They think an open jump shot is worse than an open dunk. The fix sent them to the rim, but then nobody guarded the three, so it is not in.
4. **2v2 plays more like basketball.** Nobody throws up a three the moment the ball is checked (it was a third of all shots), and bots pass over three times as often.
5. **The new build is `all3`,** with four new switches you can turn off one by one. Everything here was counted from bots' games. **Nobody has watched or played it.**

What each switch does, and the one thing to look for: `reports/SWITCHES.md`.

## What each job ended with

| Job | Result | In `all3`? | Fresh checker | Report |
|---|---|---|---|---|
| 1. One base (`all2`), and how hard shooting is | `shotPhysTimeSpeed` 0.5, nearest the NBA of the three sizes tried | yes, it is the base | Shot arm: did not hold up, then mended, holds up with a warning. Ball handler's body: holds up with a warning | `before3.md` |
| 2. Do bots plan with real bodies? | No: they took men to arrive about 0.45 s too soon. `planBody` mends it | **yes** | Holds up with a warning | `R3-2.md` |
| 3. Why is nobody at the rim? | Cause found. The fix, `defShotSee`, failed: threes went from 47% to 87% of shots | no | **Does not hold up** | `R3-3.md` |
| 4. Why does the ball come up slowly? (trace only) | He is hounded from about 71 ft out, keeps turning his back to shield the ball, and seldom sees that a pass ahead is open | nothing to merge | no checker | `r3-4-upcourt.md` |
| 5. Do bots know which shots are good? | At a check ball they acted on where everybody stood before the whistle. `placeSee` mends it | **yes** | Holds up with a warning | `R3-5.md` |
| 6a. Green on the move falls short | 30% of his drift stayed in the ball. `shotAllow` mends it | **yes** | **Holds up** | `R6a.md` |
| 6b. The slow step into every shot | Partly mended by job 1's repair to the shot arm. The cause is `shotNoWait`, neither suspect. A fix of its own was built and dropped | no switch | its dropped fix: holds up with a warning | `R6b.md` |
| 6c. The rebound jump past the baseline | He kept all his run. `reboundPlant` makes him plant first | **yes** | Holds up with a warning | `R6c.md` |

BRIEF.md's question for job 5, whether bots misread the contest because of the side a man comes from: mostly no. Away from the check ball the contest they expect is right on average (0.43 against 0.41 in 2v2). The side does explain the few smothered shots in 5v5.

## Every fix alone, and all four together

Same seeds, 16 games of 5v5 and 16 of 2v2 a setting, 10 minutes, bots at IQ 100, fouls off. "Can't tell" means luck alone could do it.

#### 5v5 full court, 16 games a setting (seeds 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46)

| | `all2` | `planBody` | `placeSee` | `shotAllow` | `reboundPlant` | **all four (`all3`)** |
|---|---:|---:|---:|---:|---:|---:|
| Trips a team, a game | 30.1 | 34.1 | 30.1 | 30.2 | 30.8 | 33.8 |
| Points per 100 trips | 98.4 | 114.6 | 98.4 | 102.8 | 103.3 | 115.0 |
| Spread between single games | ± 16.8 | ± 13.7 | ± 16.8 | ± 18.1 | ± 16.2 | ± 13.8 |
| Points against `all2` (luck range) |  | +16.2 (10.8) | 0.0 (11.9) can't tell | +4.4 (12.4) can't tell | +4.8 (11.7) can't tell | +16.6 (10.9) |
| Steals per 100 trips | 26.8 | 24.9 | 26.8 | 26.1 | 28.4 | 25.7 |
| Turnovers per 100 trips | 32.3 | 29.4 | 32.3 | 31.3 | 32.8 | 30.5 |
| Passes per trip | 2.73 | 2.84 | 2.73 | 2.71 | 2.65 | 2.95 |
| Shots, made | 730, 55% | 865, 65% | 730, 55% | 747, 57% | 726, 60% | 839, 65% |
| Dunks: share of shots, made | 209 (29%), 84% | 417 (48%), 84% | 209 (29%), 84% | 209 (28%), 83% | 217 (30%), 86% | 386 (46%), 83% |
| Layups: share of shots, made | 81 (11%), 78% | 66 (8%), 77% | 81 (11%), 78% | 96 (13%), 77% | 72 (10%), 88% | 87 (10%), 82% |
| Jump shots: share of shots, made | 440 (60%), 38% | 382 (44%), 41% | 440 (60%), 38% | 442 (59%), 40% | 437 (60%), 43% | 366 (44%), 42% |
| Open dunks (nobody within 6 ft), made | 103, 99% | 193, 97% | 103, 99% | 89, 100% | 114, 97% | 182, 98% |
| Threes: share of shots, made | 341 (47%), 32% | 315 (36%), 37% | 341 (47%), 32% | 350 (47%), 36% | 339 (47%), 40% | 291 (35%), 40% |
| Jump shots, open (6 ft or more), made | 211, 39% | 215, 47% | 211, 39% | 226, 40% | 225, 45% | 211, 43% |
| Jump shots, somebody within 4 ft, made | 105, 34% | 89, 43% | 105, 34% | 116, 43% | 114, 38% | 91, 44% |
| Ball over half way, s: mean / median | 6.5 / 6.0 | 5.5 / 5.1 | 6.5 / 6.0 | 6.4 / 5.8 | 6.4 / 5.7 | 5.3 / 4.8 |
| Trips that took over 8 s to cross | 250 of 755 (33%) | 181 of 939 (19%) | 250 of 755 (33%) | 236 of 758 (31%) | 247 of 762 (32%) | 164 of 927 (18%) |

#### 2v2 half court, 16 games a setting (seeds 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46)

| | `all2` | `planBody` | `placeSee` | `shotAllow` | `reboundPlant` | **all four (`all3`)** |
|---|---:|---:|---:|---:|---:|---:|
| Trips a team, a game | 49.5 | 33.7 | 43.1 | 50.2 | 49.0 | 32.7 |
| Points per 100 trips | 98.0 | 97.0 | 110.1 | 92.9 | 98.6 | 104.8 |
| Spread between single games | ± 14.5 | ± 16.3 | ± 13.9 | ± 12.7 | ± 12.1 | ± 15.0 |
| Points against `all2` (luck range) |  | -1.0 (10.9) can't tell | +12.0 (10.0) | -5.1 (9.6) can't tell | +0.5 (9.4) can't tell | +6.8 (10.4) can't tell |
| Steals per 100 trips | 7.3 | 14.0 | 13.5 | 7.3 | 6.9 | 16.2 |
| Turnovers per 100 trips | 9.7 | 17.5 | 16.2 | 8.9 | 8.4 | 19.9 |
| Passes per trip | 0.58 | 2.21 | 1.11 | 0.49 | 0.56 | 2.05 |
| Shots, made | 1516, 39% | 1030, 38% | 1260, 47% | 1565, 36% | 1543, 38% | 940, 45% |
| Dunks: share of shots, made | 114 (8%), 56% | 95 (9%), 36% | 189 (15%), 37% | 102 (7%), 52% | 103 (7%), 50% | 123 (13%), 40% |
| Layups: share of shots, made | 141 (9%), 86% | 95 (9%), 79% | 229 (18%), 82% | 163 (10%), 86% | 158 (10%), 84% | 121 (13%), 79% |
| Jump shots: share of shots, made | 1261 (83%), 32% | 840 (82%), 33% | 842 (67%), 40% | 1300 (83%), 29% | 1282 (83%), 31% | 696 (74%), 40% |
| Open dunks (nobody within 6 ft), made | 21, 62% | 15, 20% | 21, 43% | 17, 59% | 24, 54% | 13, 31% |
| Threes: share of shots, made | 1212 (80%), 31% | 759 (74%), 32% | 777 (62%), 40% | 1245 (80%), 28% | 1226 (79%), 30% | 610 (65%), 39% |
| Jump shots, open (6 ft or more), made | 539, 43% | 576, 39% | 569, 43% | 546, 38% | 569, 40% | 523, 41% |
| Jump shots, somebody within 4 ft, made | 518, 20% | 72, 32% | 61, 43% | 541, 16% | 519, 21% | 44, 39% |
| Shots within 1 s of the check ball, made | 522 (34%), 18% | 29 (3%), 0% | 0 (0%), - | 553 (35%), 15% | 514 (33%), 18% | 0 (0%), - |

#### Jump shots against the NBA, 5v5 and 2v2 together (dunks and layups left out)

| Range | NBA | `all2` | `planBody` | `placeSee` | `shotAllow` | `reboundPlant` | **all four (`all3`)** |
|---|---:|---:|---:|---:|---:|---:|---:|
| under 10 ft | 46.3% | 52, 56% | 47, 70% | 65, 55% | 50, 56% | 43, 47% | 53, 58% |
| 10 to 16 ft | 44.6% | 38, 47% | 56, 45% | 39, 46% | 41, 54% | 41, 54% | 56, 30% |
| 16 ft to the arc | 40.1% | 58, 57% | 45, 44% | 60, 53% | 56, 55% | 70, 51% | 52, 56% |
| three, defender within 4 ft | 31.9% | 568, 20% | 118, 31% | 102, 28% | 597, 18% | 581, 22% | 86, 38% |
| three, 4 ft or more | 36.6% | 985, 38% | 956, 34% | 1016, 38% | 998, 36% | 984, 38% | 815, 40% |
| **Gap to the NBA, points** | | **5.8** | **3.3** | **2.9** | **5.8** | **4.8** | **4.9** |
| the same, without the 2v2 shots within 1 s of the check ball | | 3.4 | 3.7 | 2.9 | 2.3 | 3.5 | 4.9 |
| the same, 5v5 alone | | 5.8 | 6.0 | 5.8 | 5.0 | 6.0 | 5.1 |
| the same, 2v2 alone | | 7.8 | 5.4 | 4.3 | 7.6 | 5.3 | 5.2 |
| 2v2 alone, without them | | 5.6 | 4.4 | 4.3 | 2.8 | 2.8 | 5.2 |

Without the 2v2 shots within 1 s of the check ball:

| Range | NBA | `all2` | `planBody` | `placeSee` | `shotAllow` | `reboundPlant` | **all four (`all3`)** |
|---|---:|---:|---:|---:|---:|---:|---:|
| under 10 ft | 46.3% | 52, 56% | 47, 70% | 65, 55% | 50, 56% | 43, 47% | 53, 58% |
| 10 to 16 ft | 44.6% | 38, 47% | 56, 45% | 39, 46% | 41, 54% | 41, 54% | 56, 30% |
| 16 ft to the arc | 40.1% | 58, 57% | 45, 44% | 60, 53% | 56, 55% | 70, 51% | 52, 56% |
| three, defender within 4 ft | 31.9% | 98, 31% | 95, 39% | 102, 28% | 110, 35% | 114, 35% | 86, 38% |
| three, 4 ft or more | 36.6% | 933, 39% | 950, 34% | 1016, 38% | 932, 37% | 937, 39% | 815, 40% |

**How to read it**
- **5v5:** the extra dunks and points come with `planBody`. The other three add nothing that can be told from luck (all four against `planBody` alone: +0.4 points, luck about 9).
- **2v2:** `placeSee` alone is worth 12 points per 100 trips. All four together are up 7, inside luck.
- `shotAllow` and `reboundPlant` barely show, as expected: bots seldom start a shot in the air or jump for a rebound at a sprint. Their proof is the staged cases in their reports.
- Jump shots stay about as near the NBA's make rates as on `all2` (gap 4.9 points against 5.8), so 0.5 for shooting still stands.

**What the columns were played on**
- `all2`: job 1's games. `planBody`: 657817a, before the small repair (880c223) that is in `all3`. The repair touched 0.4% of the defenders' looks; those games were not replayed.
- `placeSee` in 5v5 is the base games, not replayed. Job 5 and its checker found whole 5v5 games identical with it on and off.
- `shotAllow` 0d5e4ca, `reboundPlant` c021705, `all3` 14b542e.

**Why counts moved by more than a quarter**
- **5v5 dunks, and trips over 8 s to half way (33% to 18%):** both come with `planBody` alone. Bots now see the lanes and passes that are really open.
- **2v2 passes, steals, turnovers and trips:** the instant shots are gone, so those trips are played out. `planBody` finds the open pass; `placeSee` stops the shot from starting.

## Warnings

- **Open dunks,** line 2 above.
- **Heavier to run.** One 5v5 game took about half as much computing again as on `all2` (one seed, no picture, measured here). `planBody`'s checker measured 25 to 42% more a step, with the slowest steps at 20 to 23 ms; a smooth picture has 16.7. Watch for stutter in 5v5.
- **Blocked dunks after a check ball in 2v2.** With `placeSee` some old instant shots are now a drive into a blocked dunk: 28 dunks within 3 s of 602 check balls, 4 made (`placeSee` alone: 67 of 800, 12 made).
- **`reboundPlant` is not perfect.** You can still fly out at a ball beside or behind you that you miss, and you lose a few far balls you used to get. The speed goes in one step with no planting foot drawn, so it may look like a snap.
- **At the early edge of the green, a shot on the move can still miss.** Most of that is the harder shooting.

## Checks on the merged build

- **Every switch of all rounds off is `start` to the digit:** the regression script, and a 5v5 and a 2v2 bot game compared line by line.
- **The four new switches off is `all2` to the digit:** the same two games.
- **Each new switch off by itself works:** both games are identical to a build that never had that fix.
- **`npm run check`, with the browser: 20 of 23 parts pass.** The other three fail on `all2` too:
  - `regression.js`: this build is meant to differ from `start`. Browser and headless game agree with each other.
  - `dunk-window-check.js`: the same output as on `all2`.
  - `gather-steps.js`: a planted foot slides 13 cm in one frame (`all2`: 13 to 15 cm in three).
- The merge needed two joins by hand, both where job 2's lines sat next to another job's (job 3 in `src/offdef.js`, now out again; 6c in `src/help.js`).

## Left for a next round

1. **The empty rim.** Defenders and attackers both overrate jump shots; correcting only the defenders failed. Correct both together, and settle what a hand near a shooter takes off his shot.
2. **Bots drive too much for a wrong reason (job 3's lead, nothing built).** Weighing a shot now against a drive, a bot reads the jumper with the new hand contest but the shot at the end of the drive with the old one (`contestThere`, `src/bot.js`). Only the jumper is marked down.
3. **6b's remains.** A man at full speed drops to a slow drift in one step at the tilt. Dunks and layups take two long steps, even through a defender's chest, whatever his strength. The chest is the one to mend first: only strong bodies should get up through contact.
4. **6c's leftover:** one line in `reboundPlant` (`src/reach.js`), named in `R6c.md`, was deleted in the checker's copy and took the last such landings from 22 to 0.
5. **Bringing the ball up:** a guard who chooses where to pick up the ball. Job 4's other finding, the pass read, is part of `planBody`.
6. **Bots' make guess is the old roll's:** it says 62 to 69% where 32 to 44% go in (2v2).

## Not checked

- Nothing was watched or played, online play included.
- No fresh checker has seen the four fixes together; each was checked alone, on seeds 51 and up.
- Job 1: 0.28 and 0.4 have 10 seeds, not 16, and no size above 0.5 was tried.
- Whether shooters get more of their own long misses back in 2v2 since the shot arm's repair. 6b's dropped fix had that side effect; the repair was not tested for it.
