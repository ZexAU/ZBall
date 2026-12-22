# The base for round 3: `all2`, and the "before" every fix is measured against

1. **`all2` is ready to compare against:** `all` plus the mended shot arm (`shotNoWait`, `shotLoadTime`) and the real body for the man with the ball (`ballOwnBody`, on). With every new switch off it is `start` to the digit.
2. **Shooting is now about as hard as the NBA's.** `shotPhysTimeSpeed` goes from 0.28 to 0.5. In 5v5 threes go in 32% (NBA 36%); at 0.28 they went in 56%.
3. **The rim is still empty.** In 5v5, 29% of shots are dunks (NBA about 6%). Half of those have nobody within 6 ft, and 99% of those go in.
4. **The ball comes up slowly.** One trip in three takes over 8 s of game clock to cross half way.
5. **A hand takes too much off a three in 2v2,** nearly all of it on the shot straight off the check ball (18% in). Job 5 has the cause.

These are counts from bot games. Nobody watched or played this build.

## How hard shooting is

CJ's rule (22 Dec, 00:27): real make rates come out. The rule for choosing was written into `reports/measure/table3.js` before the games were read: jump shots only, five cells by range, the mean distance to the NBA weighted by our attempts. Seeds 31 to 40, 10 games a setting in each of 5v5 and 2v2.

| Mean gap to the NBA, points | 0.28 | 0.4 | 0.5 |
|---|---:|---:|---:|
| All jump shots | 13.8 | 9.6 | **5.5** |
| Without the 2v2 shots within 1 s of the check ball | 23.6 | 14.3 | **3.5** |
| 5v5 alone | 24.6 | 16.6 | **3.7** |
| 2v2 alone | 10.7 | 8.7 | **6.7** |
| 2v2 alone, without the check ball shots | 23.3 | 13.0 | **5.1** |

- 0.5 is nearest in every row. It was set after 3 seeds so the other jobs could start; 10 seeds gave the same answer.
- 0.5 is the largest of the three sizes tried, so this doesn't show whether a larger one would be nearer. On all 16 seeds, threes with room are at 38% (NBA 36.6%), so there is little left to take there. Threes under a hand, without the check ball shots, are at 31% (NBA 31.9%).
- Shots from 16 ft to the arc still go in too often: 57% of 58 (NBA 40.1%).
- "By range" for the NBA: Basketball-Reference and NBA.com tracking, 2025-26, as G1 collected them. I found no source that splits twos of one range by defender, so only threes are split. The NBA's 3 to 10 ft band also holds floaters and short layups.
- 0.28 and 0.4 have 10 seeds, not the planned 16, for time. The base has all 16.

Side by side in full: `reports/before3/size-10-seeds.md`; what the choice was first made on: `reports/before3/size-3-seeds.md`.

## The before table (`all2` at its defaults, seeds 31 to 46)

#### 5v5 full court, 16 games a setting (seeds 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46)

| | `all2` |
|---|---:|
| Trips a team, a game | 30.1 |
| Points per 100 trips | 98.4 |
| Spread between single games | ± 16.8 |
| Steals per 100 trips | 26.8 |
| Turnovers per 100 trips | 32.3 |
| Passes per trip | 2.73 |
| Shots, made | 730, 55% |
| Dunks: share of shots, made | 209 (29%), 84% |
| Layups: share of shots, made | 81 (11%), 78% |
| Jump shots: share of shots, made | 440 (60%), 38% |
| Open dunks (nobody within 6 ft), made | 103, 99% |
| Threes: share of shots, made | 341 (47%), 32% |
| Jump shots, open (6 ft or more), made | 211, 39% |
| Jump shots, somebody within 4 ft, made | 105, 34% |
| Ball over half way, s: mean / median | 6.5 / 6.0 |
| Trips that took over 8 s to cross | 250 of 755 (33%) |

#### 2v2 half court, 16 games a setting (seeds 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46)

| | `all2` |
|---|---:|
| Trips a team, a game | 49.5 |
| Points per 100 trips | 98.0 |
| Spread between single games | ± 14.5 |
| Steals per 100 trips | 7.3 |
| Turnovers per 100 trips | 9.7 |
| Passes per trip | 0.58 |
| Shots, made | 1516, 39% |
| Dunks: share of shots, made | 114 (8%), 56% |
| Layups: share of shots, made | 141 (9%), 86% |
| Jump shots: share of shots, made | 1261 (83%), 32% |
| Open dunks (nobody within 6 ft), made | 21, 62% |
| Threes: share of shots, made | 1212 (80%), 31% |
| Jump shots, open (6 ft or more), made | 539, 43% |
| Jump shots, somebody within 4 ft, made | 518, 20% |
| Shots within 1 s of the check ball, made | 522 (34%), 18% |

#### Jump shots against the NBA, 5v5 and 2v2 together (dunks and layups left out)

| Range | NBA | `all2` |
|---|---:|---:|
| under 10 ft | 46.3% | 52, 56% |
| 10 to 16 ft | 44.6% | 38, 47% |
| 16 ft to the arc | 40.1% | 58, 57% |
| three, defender within 4 ft | 31.9% | 568, 20% |
| three, 4 ft or more | 36.6% | 985, 38% |
| **Gap to the NBA, points** | | **5.8** |
| the same, without the 2v2 shots within 1 s of the check ball | | 3.4 |
| the same, 5v5 alone | | 5.8 |
| the same, 2v2 alone | | 7.8 |
| 2v2 alone, without them | | 5.6 |

Without the 2v2 shots within 1 s of the check ball:

| Range | NBA | `all2` |
|---|---:|---:|
| under 10 ft | 46.3% | 52, 56% |
| 10 to 16 ft | 44.6% | 38, 47% |
| 16 ft to the arc | 40.1% | 58, 57% |
| three, defender within 4 ft | 31.9% | 98, 31% |
| three, 4 ft or more | 36.6% | 933, 39% |

**Luck.** Single games spread by about 17 points per 100 trips in 5v5 and 15 in 2v2. Two settings of 16 games each must differ by about 12 (5v5) or 10 (2v2) before it means anything; `table3.js` prints this for each comparison.

The games are in the project's shared folder, `round3/all2-base/base` (all 32), so nobody has to play them again. They were played at c545716 with 0.5 set by hand, the same as the default of `all2` from 779cd42. To add a fix beside them: copy that folder to OUT/base, then `sh reports/measure/round3.sh . OUT fix=yourSwitch=1` and `node reports/measure/table3.js OUT base fix`.

## The checks on the two merged pieces

| Piece | Checker's word | What to know |
|---|---|---|
| Shot arm, as CJ played it (`r1-shot-arm`) | **Did not hold up** (`checks/CR1.md`) | Every right-stick jumper on the move was braked to 0 m/s in the 83 ms before the hop; `start` keeps 1.2 to 2.5 m/s. A suspect for CJ's "slow step into every shot", not proven. |
| Shot arm, mended on `all2` (`src/player.js`, `loading`) | Holds up with a warning (`checks/CR1b.md`) | He keeps his drift, so he slides 0.15 to 0.25 m in the load with no foot planted in the drawing. A shot started within 0.15 m of the sideline can now take him out; on `start` it can from 0.4 m. |
| Ball handler's body (`ballOwnBody`) | Holds up with a warning (`checks/CR3.md`) | L2 still starts a man at 20 m/s², so an L2 tap before a sprint beats the real first push (5 m in 1.27 s, not 1.42). Bots still plan their own dribble with the old body (job 2). |

The checkers' game counts on seeds 51 to 58 were not finished: the machine was too busy.

## The full `npm run check`, with the browser

20 of 23 parts pass. The three that don't:
- `regression.js`: the baseline is still `start`'s, and this build is meant to differ. The browser and the headless game give the same numbers. Not re-recorded.
- `dunk-window-check.js`: 2 pairs where a longer arm takes off 5 to 6 cm nearer. Passes with `ballOwnBody` off.
- `gather-steps.js --check`: a planted foot slides 13 to 15 cm in 3 frames of 70 gathers. Passes on `all`; the same fault was there on `r3-ball-body`, so it comes with the ball handler's body.

Parts 2 to 6 ran at `shotPhysTimeSpeed` 0.28, the rest at 0.5. `traj-check.js` is not fully repeatable: it failed once in 5 early runs of the merge and passed every run since, so run it again before believing one failure.
