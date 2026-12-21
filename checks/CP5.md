**f2deaab: holds up with a warning.** As it ships (`shotPhysBotGuess` off), the game on seeds 11 to 14 is identical, shot for shot, to e220785 with the guess off. The shot physics holds up as in the second round, and the switches off still equal `start`. The bots' guess is safer off: on its own it still rates jump shots at 81% in 2v2 where they go in 54% (5v5: 77% against 64%), and it still brings 5v5 to 144 points per 100 trips and 2v2 to 0.08 passes a possession.

# Third round (f2deaab), checked 21 Dec 2026, 04:20 to 04:35 UTC

- **The switches off equal `start`.** `node tools/regression.js --node --set shotPhys=0` prints "same as baseline", and so does the same with `shotPhysBotGuess=1`.
- **The defaults (`shotPhys` on, guess off) are unchanged from e220785.** My counts on seeds 11 to 14 match my e220785 "guess off" run to the shot: 5v5 95 points per 100 trips, 2.64 passes a trip, 33.8 steals per 100 trips; 2v2 0.21 passes a possession, threes 58%. The new code only records each shooter's release errors (`shotFeelAdd`), and nothing reads them while the guess is off. Everything in "e220785" below about the physics still stands, including the finding that a well-timed shot barely feels a hand (2v2 greens: 88% open, 91% under a hand).
- **The guess, switched on alone:**

| | Defaults (guess off) | Guess on |
|---|---:|---:|
| 5v5 points per 100 trips | 95 | **144** |
| 5v5 steals per 100 trips | 33.8 | 18.2 |
| 5v5 passes per trip | 2.64 | 2.16 |
| 5v5 shots (defender 6+ ft) | 203 (49) | 288 (135) |
| 2v2 passes per possession | 0.21 | **0.08** |

- **Does its estimate match the ball? No, not on these seeds.** I worked out `physShotGuess` for every jump shot taken with the guess on. I used the shot's own distance and contest, rating 75, and the spread the bots' releases really came out with (31 ms: the 522 "released ... ms from the green centre" lines in my e220785 2v2 logs), less the 10% `shotPhysBotHope`.

| Jump shots, guess on | n | Made | Guess |
|---|---:|---:|---:|
| 2v2, all | 509 | 54% | 81% |
| 2v2, 6-7.6 m, contest under 0.4 | 94 | 59% | 85% |
| 2v2, 6-7.6 m, contest 0.4+ | 353 | 53% | 78% |
| 2v2, under 6 m | 44 | 57% | 98% |
| 5v5, all | 162 | 64% | 77% |
| 5v5, 6-7.6 m, contest 0.4+ | 18 | 44% | 82% |
| 5v5, 7.6+ m, contest under 0.4 | 49 | 65% | 59% |

  The timing spread is not what is wrong: the real releases spread about 31 ms, which a 0.15 / 0.22 m window should mostly forgive. The ball misses for reasons the guess leaves out. Off-green releases almost never go in (early 6%, late 11 to 12% in 2v2), the side push and the jump's own release do their part, and shots under 6 m go in 53 to 59% where the guess says 98%. The report's "matched to the real make rate" did not hold on my seeds. The builder's own conclusion stands either way: with the guess on, bots all but stop passing.
- **Does it use only what a bot could know? Yes, with one small stretch.** A bot reads its own felt releases (`shotFeltSd`, its own shots, weighted against the timing it aims for: `shotPhysFeelPrior` 5, a choice), believes them 10% better than they are (`shotPhysBotHope`, D1's direction, a stated size), and reads the hand through IQ, as before. For a team-mate's shot it reads that team-mate's exact release errors in ms (`shotFeltSd(q.id, …)`). A person sees a team-mate's makes and misses, not his timing in ms. That is a small stretch, and harmless while the guess is off. The window sizes, 0.22 m short and 0.15 m long, are measured on the game's own rim with the staged tool. `SHOT_FEEL` is never cleared between games in a session.
- **No new rule problems.** No `Math.random`, and no new shared switch. The new sliders `shotPhysFeelPrior`, `shotPhysBotHope` and `shotPhysBotTolLong` are each labelled as a choice or a measurement.

**Before `all`:** keep `shotPhysBotGuess` off, as it ships. If it is to be turned on later, make its guess come from the shot log by distance and contest, or have it read the same make windows the staged tool measures, including off-green releases and short shots. A guess built from the timing spread alone over-rates jump shots by 13 to 27 points on my seeds.

# Second round (e220785)

The first line of the second round said:

**e220785: holds up with a warning.** The shot physics itself now holds up: a hand never helps a late shot, a hand reaches a layup, and the 0.28 comes from a source through one stated mapping. But the new bots' guess (`shotPhysBotGuess`, on by default) has bots believe an open 7 m three goes in 87 to 94% of the time. It goes in 54%. That guess alone brings 5v5 to 140 points per 100 trips (94 with the switch off) and 2v2 to 0.06 passes a possession (0.18 off). Ship `shotPhysBotGuess` off, or fix the guess, before it goes into `all`.

# CP5: check of P5, shots by physics (switch `shotPhys`, branch `p5-shot-phys`)

Second round: commit e220785, checked 21 Dec 2026, 04:00 to 04:25 UTC. The first round (b84b34f) is summed up at the end. I saw none of the building. I judged from the code (`git diff b84b34f..e220785` and `start..e220785`) and from my own runs on seeds 11 to 14. I only counted and ran the staged tool. I watched no game.

## In plain words

1. **What was fixed holds.**
   - A hand no longer helps a late shot: the lifted arc is now solved to reach the rim (`shotVelocity`'s `lift`). Late jumpers in 2v2 now go in 11% under a hand and 13% open (first round: 52% and 9%). The staged case agrees.
   - Layups now feel the hand: an early, rushed release, `shotPhysLayupRush` 0.079 s at a full contest. Layups under a heavy hand (contest 0.7+) went in 60% (2v2) and 63% (5v5), against 67% and 100% in the first round. Layups overall went in 72 to 77%, against about 62% at the rim in real games (I4).
   - The switch off is still exactly the old game. `node tools/regression.js --node --set shotPhys=0` prints "same as baseline", and so does the same with `shotPhysBotGuess=0`. My "off" counts on seeds 11 to 14 are identical, to the shot, to my first round's.
2. **Where the 136 to 140 points and the missing passes come from: the bots' guess.** On my seeds, with everything on, 5v5 gives 140 points per 100 trips (94 off), 2.09 passes per trip (2.58 off), 23 steals per 100 trips (35.5 off), and 284 shots (205 off), 162 of them from a defender 6+ ft away (49 off). 2v2 gives 0.06 passes a possession (0.18 off).

   I reran the same branch with only `shotPhysBotGuess` set to 0. 5v5 came back to 95 points per 100 trips, 2.64 passes, 33.8 steals and 203 shots. 2v2 came back to 0.21 passes. So the shot physics does not cause these counts. The guess does.
3. **Why the guess is wrong.** `physShotGuess` reads the in-game guess straight off the game. At rating 75 and the bot's own 30 ms spread, it gives 0.94 open from 7 m and 0.89 at a contest of 0.7. From 7.5 m it gives 0.89 open. But 2v2 jump shots from 7 to 8 m went in 251 of 463 (54%).

   The bots' holds really do spread about 30 ms: 528 holds in the 2v2 logs, standard deviation 30.7 ms. Yet only 60% of jumpers were graded green (314 of 522), and early and late releases went in only 11% and 12%. The guess counts a ball as in when it lands within 0.22 m long or short. In play, the shot does more than that model knows: it comes from a jump with a release height, a form factor past 7.2 m, a push aside, and a meter error wider than the hold.

   So a bot thinks a three is worth about 2.7 points. It shoots it at once rather than pass. That is a belief out of step with the ball, not a body. It does not break the rule against telling bots what they cannot see: what the guess reads is the distance, the hand it sees (through IQ, as before), its own rating and its own spread through self-knowledge (as before). For a team-mate's shot it uses `P.botTiming`, not that man's own spread, and the old 0.6 x gap contest (as before). But the guess is badly calibrated.
4. **Is 0.28 a make rate in disguise? No, but the mapping is the whole decision.** The chain is in the code: a real three's release speed varies by 1.0% per shooter (0.089 of 8.71 m/s, Slegers, Lee & Wong 2021, *J Sports Sci Med* 20:508. The paper exists. I could not open it from here to read the numbers myself). The builder puts that one standard deviation at the edge of a competent green (36 ms), and 0.01 / 0.036 = 0.28 per second.

   Nothing in the chain reads a make rate, and the slider text says it is "a choice of mapping, not a measured slope". It is still a free choice. The bots' own hold spread (30 ms) set to one standard deviation would give 0.33. It also lands next to the old 0.25, which was set to a make rate. It is honest as written. It does not make shooting as hard as real: 2v2 threes went in 55% and 5v5 threes 64%, against 36% in the NBA. The ball here has only a depth error: no error in aim side to side or in arc, beyond the hand's 1°.
5. **A well-timed shot now hardly feels the hand.** With the arc solved to the rim and the extra spread now 0.25 (BRIEF 13:37, CI7 fix 4), a release on the green's centre goes in up to a contest of 0.8 to 1.0 from every staged spot. In 2v2 with the guess off, green jumpers went in 91% under a hand (contest 0.4+) and 88% open. Jumpers at contest 0.7+ went in 62%, and 64% at under 0.1. That is 2 points for a hand, where I4 says about 9. A hand now works only by narrowing the green on the meter (a person sees that) and by stretching a mistimed release 25%. For bots, whose hold spread does not change with the hand, that is almost nothing. This is honest physics with today's sizes, but CJ should know it.
6. **Smaller points.**
   - In the staged layup at 8 m/s, a rating-50 finisher misses open but scores at contest 0.7 and 1.0: the rush cancels the run he keeps in the ball. A hand helps there, though only for a fast, weak finisher.
   - The form limit (`shotPhysFormSpeed` 9.0, from 8.71 + 2 x 0.14 measured, and `shotPhysFormFall` 10, a stated choice) works: 1 jumper from 8 m+ in 2v2.
   - `bugroots.js` was regenerated again: `reachFade` and `reaches` lost their `1` flag, a generated side effect, and the regression is unchanged.

## Rules (from `git diff start..e220785`)

| Rule | Finding |
|---|---|
| Switch off = start | **Yes** (above). `shotPhysBotGuess` only acts with `shotPhys` on. |
| No `Math.random` added in play | **Yes.** None in `shotphys.js` or in the new `bot.js` lines. The guess is worked out the same way every time. |
| No hidden roll or aim-to-match | **Yes**, for jump shots, set shots, free throws and layups. The bot's drawn hold, older than P5, is still the one draw in a shot. |
| People and bots alike | **Yes** from the release on. |
| Bot not told what it could not see | **Yes.** The guess uses only the bot's own view and self-knowledge. It is miscalibrated (point 3), not cheating. |
| Numbers sourced, or said to be a choice, all on sliders | **Yes.** 12 sliders, each labelled. Sourced: the spread 0.25 (D-G & Bornn via CI7), the rush 0.079 s (van Maarseveen & Oudejans 2018, jump shots carried to layups: a stated choice), the form speed 9.0 (Slegers). Choices: arc 2°, side 1°, drift carry 0.3, layup carry 0.06, form fall 10. `shotPhysBotTol` 0.22 m comes from the staged tool. |
| No number tuned to reach a count | **Yes** now (point 4). Note the report's own history: the form limit came in after 5v5 bots "heaved". It is sourced in direction and stated as a choice in size. |
| Own switches, not shared | **Yes**: `shotPhys`, `shotPhysBotGuess`. |
| Only the piece's code changed | Mostly. It touches `defender.js defContest/defContestOf`, which P4 also changes, and now `shooting.js shotVelocity` (a `lift` argument, default 0) and three `bot.js` functions (`shotValue`, the team-mate shot value, `shotOn`). Merging with P4 and anything else in bot shot choice needs care. |

## Numbers, seeds 11 to 14 (`reports/measure/measure.sh`, SEEDS="11 12 13 14")

"Off" is the branch with `shotPhys: 0` (and the guess 0). "On" is e220785 as it is. "Guess off" is e220785 with only `shotPhysBotGuess: 0`.

### G1, 5v5

| | Off | On | Guess off |
|---|---:|---:|---:|
| Points per 100 trips (score / trips) | 94 | **140** | 95 |
| Trips a team | 40.1 | 45.4 | 38.5 |
| Steals per 100 trips | 35.5 | 23.1 | 33.8 |
| Turnovers per 100 trips | 42.1 | 26.4 | 40.3 |
| Shots, made | 205, 66% | 284, 73% | 203, 64% |
| Defender 2-4 ft: shots, made | 120, 55% | 75, 69% | 123, 59% |
| Defender 4-6 ft | 36, 69% | 47, 77% | 31, 68% |
| Defender 6+ ft | 49, 90% | 162, 74% | 49, 71% |
| Passes / touches per trip | 2.58 / 3.80 | 2.09 / 3.28 | 2.64 / 4.01 |

### G2, 2v2 half court

| | Off | On | Guess off |
|---|---:|---:|---:|
| FGA, FG% | 523, 43% | 579, 55% | 529, 58% |
| Check balls | 277 | 357 | 341 |
| Shots within 1 s of the check, made | 244 (47%), 27% | 357 (62%), 53% | 315 (60%), 56% |
| Threes: share, made | 76%, 46% | 82%, 55% | 84%, 58% |
| Passes per possession | 0.18 | **0.06** | 0.21 |

### Shots by kind, timing and hand

| | 5v5 off | 5v5 on | 5v5 guess off | 2v2 off | 2v2 on | 2v2 guess off |
|---|---:|---:|---:|---:|---:|---:|
| Jump and set shots | 54% of 76 | 66% of 157 | 51% of 82 | 46% of 440 | 55% of 522 | 59% of 479 |
| Threes | 53% of 55 | 64% of 138 | 48% of 58 | 46% of 400 | 55% of 475 | 58% of 446 |
| Green, contest under 0.4 | 92% of 25 | 91% of 90 | 82% of 33 | 91% of 97 | 78% of 74 | 88% of 91 |
| Green, contest 0.4+ | 35% of 17 | 93% of 14 | 59% of 17 | 33% of 168 | 85% of 240 | 91% of 203 |
| Late, contest under 0.4 | 42% of 12 | 24% of 25 | | 61% of 44 | 13% of 23 | |
| Late, contest 0.4+ | 25% of 12 | 18% of 11 | | 10% of 73 | 11% of 106 | |
| Early, any contest | 40% of 10 | 0% of 17 | | 41% of 58 | 11% of 79 | |
| Jumpers, contest under 0.1 | 79% of 14 | 63% of 102 | 62% of 21 | 86% of 84 | 63% of 56 | 64% of 70 |
| Jumpers, contest 0.7+ | 25% of 8 | 67% of 6 | 31% of 13 | 16% of 92 | 56% of 147 | 62% of 117 |
| Layups | 50% of 40 | 77% of 26 | 81% of 31 | 20% of 45 | 72% of 25 | 66% of 29 |
| Layups, contest 0.7+ | 24% of 17 | 63% of 8 | | 13% of 24 | 60% of 10 | |
| Dunks | 83% of 89 | 84% of 101 | | 42% of 38 | 50% of 32 | |
| Blocked | 16 of 205 | 14 of 284 | | 21 of 523 | 17 of 579 | |

**Counts that moved by more than a quarter, and why:**

- 5v5 points, shots, steals, turnovers and passes, and 2v2 passes: the bots' guess (point 2). With it off they come back within a few per cent of "off".
- Layups up from 20-50% to 66-81%: a layup's errors are still small. The rush and the carry are both choices of size.
- Contested greens up from 33-35% to 85-93%: the hand no longer stops a well-timed shot (point 5).
- Early releases down from 40% to 0-11%: the rim takes a short ball less often than a long one, as in the first round.
- 2v2 threes and shots after the check ball: the hand costs little, and in 2v2 a make brings a check ball (more check balls, more threes off them).

## The staged case, rerun (`node tools/shot-phys.js`, on e220785)

- A competent open three from 7 m goes in on 89% of its green (−70 to +150 ms, with misses between).
- A green-centre release goes in from every spot up to contest 0.8, and from 4.5 m, 6 m and the corner even at 1.0.
- 20 ms early from 7 m goes in up to contest 0.8. 20 ms late goes in up to 0.7.
- 50 ms late misses everywhere but 4.5 m and 1.5 m. A hand never turns a miss into a make there, apart from rim noise at 4.5 m (in at 0.6, out at 0.5).
- Layups at 0.8 m: in at every run and contest at ratings 75 and 99. At rating 50 they miss at 8 m/s when open or at 0.4, and go in at 0.7 and 1.0 (point 6).

## What I would change before it goes into `all`

1. **Put `shotPhysBotGuess` in `all` off by default**, or calibrate `physShotGuess` against the real ball before it is on. For example, read the make window and the spread of the meter's `off` that the game actually produces, by distance, from the staged tool or from the shot log, not from a 0.22 m window and the hold's spread.
2. Tell CJ plainly that with these sizes a well-timed shot hardly feels a hand (about 2 points in 2v2 with the guess off), and that threes go in 55 to 58%. The levers are `shotPhysTimeSpeed`, `shotPhysContestSpread` and `shotPhysContestSide`. The ball has no aim error but depth, which is a gap to fill with a source, not a slider to tune.
3. Optional: the layup's run carry and rush partly cancel for a weak, fast finisher. Solve the rushed layup like the arc, so the hand only ever hurts.

## What I did not check

I did not play or watch it. I ran no free throws, since fouls are off. I did not try moving shots in split mode. I could not open Slegers et al. 2021 from here to read the 0.089 and 8.71 m/s myself: the paper exists (J Sports Sci Med 20:508, https://pmc.ncbi.nlm.nih.gov/articles/PMC8256521/), but the numbers are as the builder quotes them. I did not run `start` itself on seeds 11 to 14: "off" is the branch with the switches off, and the regression shows that equals `start`.

## First round (b84b34f), for the record

That round held up with a warning. With the switch off it was the old game, and it had no roll and no `Math.random`. But a full hand's 2° of arc, at the same speed, cancelled a long ball: late jumpers in 2v2 went in 52% under a hand and 9% open. A hand barely touched a layup: layups at contest 0.7+ went in 67-100%, and layups had no timing error. `shotPhysTimeSpeed` 0.25 was set so an open green three goes in 95%. And bots chose shots by the old `makeChance`. e220785 addresses all four. The fourth has the problem in point 3.
