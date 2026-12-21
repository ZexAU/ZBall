**Holds up with a warning.** The roll is gone and the ball really decides, and the switch off is exactly the old game. But with the default sliders a hand helps a late jump shot, a hand hardly touches a layup, and the default timing error was set to reach a make rate.

# CP5: check of P5, shots by physics (switch `shotPhys`, branch `p5-shot-phys`, commit b84b34f)

Checked 21 Dec 2026, about 03:20 to 03:50 UTC, by a checker that saw none of the building. I judged from the code and my own runs, on seeds 11 to 14. I only counted and ran the staged tool. I watched no game, so nothing here says how it looks or feels.

## In plain words

1. **What holds.** With `shotPhys` on, a jump shot, set shot or layup is not rolled. The shot is solved for a perfect flight, then the release's own errors go into the ball, and the rim decides. P5 adds no `Math.random`. `modelShotAim` and `planAim`, the old roll and the aim picked to match it, are not called for these shots. Nothing in the hoop or ball code steers the ball afterwards. From the release on, people and bots go through the same code.
2. **A hand helps a late jump shot.** A full contest lifts the arc 2°, and that cancels a long, late ball. In 2v2, late jumpers went in 52% under a hand (contest 0.4+) against 9% open. In 5v5 it was 10 of 10 against 50%. With the switch off the same groups go in 10% and 61%. In the staged case, with `shotPhysContestArc` set to 0, this goes away.
3. **A hand hardly touches a layup, and the close rating does nothing for a slow one.** Layups went in 86 to 88% with the switch on, against 20 to 50% off. Layups under a heavy hand (contest 0.7+) went in 67% (2v2) and 100% (5v5), against 13% and 24% off. A layup has no timing error at all. Its only errors are 2° of arc and 1° aside at a full contest, which do nothing at 1.5 m, plus the run over 5 m/s. The rating only divides that run, so a slow, open layup goes in at any close rating.
4. **The default timing error was set to reach a count.** `shotPhysTimeSpeed` 0.25 is labelled a choice. Its comment says it was picked because it "makes a competent, open, set three from 7 m go in on 95% of its green". The staged tool gives exactly 95%. The brief says never to tune a number until a count comes out right. The builder said so openly, and the brief also leaves "how hard" to CJ. So this is a warning, not a fail. `shotPhysContestSpread` (0.56) is sourced, but the report says it was added after a first cut made late contested shots go in 85%.
5. **Bots still choose shots by the old chance.** `bot.js shotValue` and `shotOn` still read `makeChance` and `finishChance`, so bots weigh shots by numbers the ball no longer follows. The one dice left in a shot is a bot's hold time: `botGauss() x execSd`, from before P5. A person's own thumb plays that part, and the report discloses it.

## Rules (from `git diff start..p5-shot-phys`)

| Rule | Finding |
|---|---|
| Switch off = start | **Yes.** `node tools/regression.js --node --set shotPhys=0` prints "same as baseline: behaviour unchanged". With the default (on), it differs, as it should. `tools/baseline.txt` is untouched. |
| No `Math.random` added in play | **Yes.** None in `shotphys.js`, and nothing new in the changed lines. The old roll in `finishing.js` and `shooting.js` is skipped when the switch is on. |
| No hidden roll or aim-to-match | **Yes**, for jump shots, set shots, free throws and layups. Dunks are unchanged (`dunkPhysics`). |
| People and bots alike | **Yes** from the release on. The bot's drawn hold is older than P5 (point 5). |
| Bot not told what it could not see | Not touched by P5. |
| Numbers sourced, or said to be a choice, all on sliders | **Mostly.** All 7 are on sliders in `panel.js`. Only `shotPhysContestSpread` is measured. Arc, side and both carries are open choices. Timing is a choice anchored to a count (point 4). |
| Own switch, not shared | **Yes**, `shotPhys`. |
| Only the piece's code changed | **Yes.** It adds `shotContestAt` and an `x, z` return to `defender.js defContest/defContestOf`, the same functions P4 (`contestHand`) will change. Merging the two needs care. `bugroots.js` was regenerated: the new name, and `reaches` flipped to `'let', 1`, a generated side effect. The regression is unchanged. |

## Numbers, seeds 11 to 14 (my runs, `reports/measure/measure.sh` with SEEDS="11 12 13 14")

"On" is the branch as it is. "Off" is the same branch with the default `shotPhys: 0` in `src/tuning.js`.

### G1, 5v5

| | Off | On |
|---|---:|---:|
| Trips a team | 40.1 | 40.3 |
| Steals per 100 trips | 35.5 | 35.7 |
| Turnovers per 100 trips | 42.1 | 44.4 |
| Shots, made | 205, 66% | 187, 75% |
| Defender 2-4 ft: shots, made | 120, 55% | 95, 60% |
| Defender 4-6 ft | 36, 69% | 45, 89% |
| Defender 6+ ft | 49, 90% | 47, 94% |
| Passes / touches per trip | 2.58 / 3.80 | 2.53 / 3.79 |

### G2, 2v2 half court

| | Off | On |
|---|---:|---:|
| FGA, FG% | 523, 43% | 536, 51% |
| Check balls | 277 | 328 |
| Shots within 1 s of the check, made | 244 (47%), 27% | 289 (54%), 41% |
| Threes: share, made | 76%, 46% | 84%, 49% |
| Passes per possession | 0.18 | 0.19 |

### Shots by kind, timing and hand (my count of G1's and G2's shot records)

| | 5v5 off | 5v5 on | 2v2 off | 2v2 on |
|---|---:|---:|---:|---:|
| Jump and set shots | 54% of 76 | 73% of 73 | 46% of 440 | 49% of 481 |
| Threes | 53% of 55 | 70% of 60 | 46% of 400 | 49% of 450 |
| Green, contest under 0.4 | 92% of 25 | 96% of 28 | 91% of 97 | 91% of 98 |
| Green, contest 0.4+ | 35% of 17 | 50% of 14 | 33% of 168 | 51% of 186 |
| Late, contest under 0.4 | 42% of 12 | 50% of 14 | 61% of 44 | **9% of 33** |
| Late, contest 0.4+ | 25% of 12 | **100% of 10** | 10% of 73 | **52% of 90** |
| Early, any contest | 40% of 10 | 29% of 7 | 41% of 58 | 5% of 74 |
| Jumpers, contest under 0.1 | 79% of 14 | 67% of 18 | 86% of 84 | 71% of 63 |
| Jumpers, contest 0.7+ | 25% of 8 | 60% of 5 | 16% of 92 | 40% of 92 |
| Layups | 50% of 40 | 88% of 24 | 20% of 45 | 86% of 28 |
| Layups, contest 0.7+ | 24% of 17 | 100% of 8 | 13% of 24 | 67% of 9 |
| Dunks | 83% of 89 | 74% of 90 | 42% of 38 | 46% of 28 |
| Blocked | 16 of 205 | 23 of 187 | 21 of 523 | 15 of 537 |

**Counts that moved by more than a quarter, and why:**

- **Layups up from 20-50% to 86-88%.** A layup has no timing error, and the hand's 2° and 1° do not move a ball released 1.5 m away. The staged case has 1.5 m going in at every contest and from 150 ms early to 150 ms late. Only blocks and a fast run stop one.
- **Late releases under a hand up from 10-25% to 52-100%.** The arc lift cancels the long ball (point 2).
- **2v2 shots straight after the check ball: 27% to 41% in. 5v5 defender 4-6 ft: 69% to 89%.** The hand costs less than the old roll did. For a green on the centre, the staged case misses only at a contest of 0.7 or 0.8 and above.
- **Early releases down from 40% to 5% (2v2).** This is physics, not a number. The perfect flight is aimed a hair long (`shotAimDepth`), so a short ball hits the front rim, while a long one can still drop. The builder found the same on seeds 1 to 4 (2%).
- The builder's direction on seeds 1 to 4 holds on 11 to 14, though some sizes differ. For example, 5v5 threes went 60%→64% for the builder and 53%→70% for me, on samples of 55 to 60 shots.

## The staged case, rerun (`node tools/shot-phys.js`, on the branch)

My rerun matched the builder's `reports/P5/staged-default.md`. A competent open three from 7 m goes in on 95% of its green. At 1.5 m every release from -150 to +150 ms goes in, at ratings 50, 75 and 99. A release 20 ms late goes in at every contest up to 1.0 from 7 m. Released 50 ms late at the 6 m 45° spot, the ball misses open and at contest 0.2, goes in from 0.4 to 0.8, and misses again at 1.0, so the hand turns a miss into a make. I reran it with `--set shotPhysContestArc=0`. Then 20 ms late from 7 m goes in up to contest 0.6 and misses from 0.7, and at 50 ms late a hand no longer rescues the 6 m 45° spot. So the hand makes things worse, and never better, apart from one 7 m cell.

## What I would change before it goes into `all`

1. Set `shotPhysContestArc` to 0 by default, or solve the lifted arc for the same distance (the shooter lifts it and still aims for the rim), so a hand never helps. Keep the 0.56 spread and the side push.
2. Give a layup an execution error. It could come from the gather or the finish timing, or from something the close rating governs. Right now the close rating only matters above 5 m/s, and the hand barely matters at all.
3. Say in the slider text that `shotPhysTimeSpeed` 0.25 is CJ's choice of difficulty, not a measured value, and report make rates at 0.25 and 0.5 side by side, as the builder already did.
4. Later, with I9: let a bot's shot choice read what the ball will do, not `makeChance` and `finishChance`.

## What I did not check

I did not play or watch it. I ran no free throws, since fouls are off. I did not try moving shots in split mode (`shotPhysDriftCarry`), because the sims shoot in the default mode. I did not run `start` itself on seeds 11 to 14: "off" is the branch with the switch off, and the regression shows that equals `start`.
