# I9: How the odds are worked out before the play happens

**For CJ, five lines:**
1. You don't need dice to know the odds. Our physics already gives a number before the play: how many tenths of a second the defender's hand is late to the ball. Turn that number into a chance once, from a few hundred staged plays, and a bot or a pass-lane display can use it.
2. That number is only honest when it is worked out the way the game really plays. Today our defenders only start for a pass once it has left the hands. So in 680 staged passes, 9 in 10 were caught even when the sum said the defender was "just in time". The sum assumes a defender who goes at once, and ours don't.
3. Re-running the real game a split second ahead (a "short run") was by far the most accurate way. But it costs about 150 ms, ten frames. It also cheats, because it knows what the other bots will decide. So it is for tuning and for building tables, never for a bot's choice or for what you are shown.
4. For a dribble beside a defender, none of the three ways forecast much better than "about 1 in 8 bounces meets a man". For a shot, the bot's own read of the closeout comes near (off by 0.13 on a 0-to-1 contest scale), but the make itself is still a dice roll today.
5. Your case, a long pass against a short one with a defender running at the lane: the sum shows a long pass losing the most (about 0.16 s for every extra 4 m). Going from a low-rated defender to a high-rated one costs about 0.2 s, and a badge a few hundredths more. The numbers are below.

*Detail for the Mediator follows. Every finding has a place (file:line, or the command and its numbers). What I did not check is said where it matters. Data and scripts are in `odds/`. The games were played from the unpacked copy of `main` at 15955a0, in Node through `sim/context.js`.*

---

## 0. What I did (and what I did not)

- I read the three closed forms the game uses now: `passClear` (src/bot.js:227), `bounceDies`/`aheadOf` (src/bot.js:947, :1033) and `meetPlan` (src/teammate.js:55). I also read what they rest on: `icArrive`/`icIntercept`/`icPassSafety` (src/intercept.js:83, :96, :160), `fivePassRead` (src/five.js:122), the contest read `contestHere` (src/bot.js:575) and the shot model (src/shotmodel.js:111, src/shooting.js:264).
- I staged 20 full-court 5v5 bot games of 8 game-minutes each: seeds 1–12 with every bot at IQ 100, and seeds 21–28 at IQ 40, so that there are riskier passes. Script: `odds/stage.js`. At every moment of choice of three kinds, the game was stopped and its whole state saved with the game's own `bugCapture` (src/bugstate.js:52). The three kinds:
  - **pass:** the frame a bot's pass wind-up begins (not a throw-in): 1,389 cases. Of these, 316 test cases had **a man running at the lane** (coming at the line at ≥2 m/s from within 3 m).
  - **dribble:** the frame the ball is back in a bot's hand with a defender within 1.5 m: 1,589 cases (capped at 80 a game).
  - **shot:** the frame a bot begins a jump shot (not a layup or dunk): 378 cases, 95 of them **closeouts** in the test half (the nearest man coming at ≥1 m/s).
- For each case I made forecasts and compared them with what then happened:
  - **M1 (closed form):** the game's own read, worked out from the true floor and from the floor as the bot sees it (his reaction plus his IQ's read lag).
  - **M3 (short runs):** the saved state put back into a second copy of the game and played on to the outcome, three times, each time with other dice.
  - **Truth:** the game itself, never touched, played on.
  - **M2 (tables):** fitted afterwards (`odds/fit.js`) on 10 seeds and scored only on the other 10.
- How I scored them:
  - **Brier score:** the mean of (forecast − outcome)². Lower is better. Always saying the average rate is the bar to beat.
  - **AUC:** how well a forecast ranks the plays that went wrong above the ones that didn't. 0.5 is no better than guessing, 1 is perfect.
  - **MAE:** the average error on the contest number.
  - Timings are wall time in Node on a 4-core cloud container.
- **Counting only.** I watched no play in a browser. Nothing here says how anything looks or feels.
- **Not done:**
  - A "fair" short run, one fed only what the bot sees, with the opponents replaced by a simple model. That is the one a bot could rightly use (§4). I did not build it.
  - Lob and bounce passes apart from chest passes. They are mixed in the counts, and the closed-form margin assumes a chest pass.
  - Anything in the browser.

## 1. What the game does now: three closed forms, already "time against time"

| Read | Where | What it compares | What it gives |
|---|---|---|---|
| Pass lane | `fivePassRead` src/five.js:122, `icIntercept` src/intercept.js:96 | The ball's flight, run ahead with the game's own drag, bounce and spin (`icPath`, src/intercept.js:31), against each defender's arrival time. Arrival = start lag 0.1 s, then speed up at `defAccel` to his own top speed, plus half the cost of killing sideways speed (`icArrive`, src/intercept.js:83). He has the ball within his grab. In the first `defPassGrace` 0.25 s only his body counts. | Open or shut (yes/no) |
| Margin of a pass | `icPassSafety` src/intercept.js:160; `meetPlan` src/teammate.js:91-99 | The same sum, as seconds by which the nearest defender misses the ball | Seconds. `meetPlan` turns them into a chance with a straight ramp, `0.5 + safe / (2 × 0.15 s)` (src/teammate.js:110, `MEET.sure` :46) |
| Room for a receiver | `passClear` src/bot.js:227 | How far each opponent can close on the receiver before he has caught and acted (`botCover`, src/bot.js:197) | Metres short of being free |
| Next bounce | `bounceDies` src/bot.js:947, `aheadOf` src/bot.js:1033 | A small copy of his legs, the ball and the guard run forward 1/60 s at a time, from the floor as he saw it his reaction plus read lag ago | The gap (m) between ball and body |
| Bounce odds | `bounceMeets` src/bot.js:162 | A logistic curve on that gap, **fitted from bot games**: `1/(1+e^-(-1.2-1.4·gap))`, with `BOUNCE_LOST` 0.6 | A chance. This is already method 2 (a table from the game's own physics) |
| Shot contest | `contestHere` src/bot.js:575 | The defender's own contest model (`defContestModel`, src/defender.js:578), with him expected `contestLead` m nearer and 0.35 s × his closeout speed nearer | Contest 0..1, then `makeChance` (src/shotmodel.js:111) |

Two facts sit under all of this and change what the numbers mean:
- **A defender does not go for a pass until it has left the hands.** The man who chases is picked only while the ball is loose (`fiveLoose`, src/five.js:251). He also first waits his "seen it" lag (`looseSeen`, src/dribble.js:147), and the chase reads for 0.6 × his reaction (src/five.js:273). Nobody reads the passer's eyes or shoulders. So the pass sums (which start the defender 0.1 s after the release) count on a quicker defender than the game has.
- **A shot's make is a dice roll.** `makeChance` gives a chance, `Math.random()` rolls it, and the aim is then picked so that the real flight does what was rolled (src/shooting.js:268-271). So a forecast of the make can never beat the dice. The best forecast of the shot is the chance at the release, and the contest is the part a body decides.

## 2. How near each way came: the numbers

### 2a. A pass, and a pass past a man running at the lane

Test seeds, 709 passes, 90.4% kept by the passer's team (`node odds/fit.js`):

| Way | Brier | AUC | Mean forecast |
|---|---|---|---|
| Always say the train rate | 0.087 | 0.50 | 0.88 |
| M1 game read, true floor (open 1 / shut 0) | 0.127 | 0.71 | 0.87 |
| M1 game read **as the bot sees it** (lag, IQ) | 0.169 | 0.57 | 0.88 |
| M1 margin with `meetPlan`'s ramp | 0.219 | 0.75 | **0.66** (says 66%, really 90%) |
| M2 logistic on the margin (fitted on train) | 0.084 | 0.74 | 0.88 |
| M2 table: margin × pass length (train) | **0.079** | 0.72 | 0.88 |
| M3 short runs (694 with runs) | **0.033** | **0.92** | 0.92 |

**The man running at the lane** (316 test passes, 88% kept): M1 true floor 0.149, M1 as seen 0.184, M2 table 0.099, M3 0.047. The base rate there is 0.106.

- **The margin sorts passes well but says the wrong chance.** In meetPlan's ramp, a margin of −0.15 s (the defender just early) gives 0%. In the game, the fitted curve is P(kept) = 1/(1+e^−(2.18 + 2.37·margin)). That is 90% kept at margin 0, and still 73% at −0.5 s. In Spearman's terms (σ = π/(√3·b)), the spread is **0.76 s**. That is wider than the 0.45 s Spearman et al. fitted on real Premier League passes (§5). The game's defenders start late (§1), so a margin that says "caught" is often not. *My reading, not checked case by case:* most of the gap is that start rule. Fix the calibration with a fitted curve, or make the sum start the defender as the game does. Do not tune a ramp by hand.
- **Blur from what the bot sees costs a lot.** The same read from the floor the bot saw his reaction plus read lag ago drops from AUC 0.71 to 0.57. At IQ 40 the bots lost 20% of their passes (222 test passes), against 5% at IQ 100 (487). Of those IQ-40 losses, 33 passes were read open as the bot saw them and then lost. IQ already blurs the read through its lag (`readLag`, src/botiq.js:124) and `laneMargin` (src/botiq.js:146). That is an ability, the same rule for every bot.

### 2b. A dribble beside a defender

Test seeds, 793 pushes with a man within 1.5 m. 12.5% of next bounces met a man. Over all 1,589 pushes, 190 met a man and 100 lost the ball.

| Way | Brier | AUC |
|---|---|---|
| Always say the train rate | 0.109 | 0.50 |
| M1 look-ahead (`aheadOf`): meets / clear | 0.185 | 0.54 |
| M2 the game's own table (`bounceMeets`) | 0.108 | 0.61 |
| M2 refitted on these runs: 1/(1+e^−(−1.53 − 0.83·gap)) | 0.107 | 0.61 |
| M2 table: gap × defender distance | 0.108 | 0.60 |
| M3 short runs (776 with runs) | 0.090 | 0.67 |

- **Nothing forecasts the next bounce well.** The look-ahead's yes/no is near useless (AUC 0.54). The game's fitted table is the best cheap way, and it is barely better than the base rate. My refit agrees with the game's own curve within the noise.
- **The short runs here are not trustworthy.** Put back into a second copy of the game, the runs came back to the hand at the same moment as the real game in only 364 of 1,556 pushes. They said "met" on average 5% of the time against 12.5% real. Restored into the *same* copy in a 1-minute trial (seed 1), 10 of 13 matched. So something the dribble needs is not in the save (src/bugstate.js). It is a hidden piece of state the snapshot doesn't carry. I did not find which. Until it is found, no short-run number for a dribble stands.

### 2c. A shot against a closeout

Test seeds, 191 jump shots. "Contest" is the 0..1 number the shot model reads at the release (src/defender.js:592-624).

| Way | Contest MAE, all | Contest MAE, 95 closeouts | Bias (all) |
|---|---|---|---|
| Train mean contest | 0.236 | 0.231 | −0.01 |
| M1 the bot's read, true floor | 0.134 | 0.136 | −0.04 |
| M1 as the bot sees it (IQ) | 0.143 | 0.148 | −0.08 |
| M2 table: defender distance × closing speed | 0.186 | 0.177 | +0.01 |
| M3 short runs (180 with runs) | **0.051** | **0.062** | +0.01 |

Made or missed, 188 test shots with the rolled chance known (57% made). Brier of the chance the game actually rolled: **0.175**. That is the floor, because the make is dice. The bot's read with a green release: 0.271. The open-shot chance, ignoring the defender: 0.369.

- **The bot's own contest read is the cheap way that works.** M1 beats the table, because it already holds the body: his reach, the angle and his rating (src/defender.js:578). Its small under-read (−0.04, −0.08 with IQ) is what `contestLead` exists for.
- **Even the short runs miss sometimes.** In 185 of 369 cases the three runs gave different contests from each other, and in only 72 did all three match the game exactly. The difference is the shooter's own timing dice (shot hold, `timingSd`) and what the defender's brain does in that time.

### 2d. How long each takes, and whether it fits in a frame (16.7 ms at 60 fps)

| Way | Time for one forecast (Node, this container) |
|---|---|
| M1 pass read (`fivePassRead` + margin) | 1.5 ms |
| M1 next-bounce look-ahead | 1.0 ms |
| M1 contest read | 0.5 ms |
| M2 table lookup | not timed: a few array reads |
| M3 save | 34–36 ms |
| M3 put back | 32–37 ms each run |
| M3 one run to the outcome | pass 78 ms, shot 101 ms, dribble 213 ms |

- **M3 at the moment of choice is about 150–280 ms, 9 to 17 frames, for one option and one run.** A bot weighs several options, and each needs a few runs. It cannot run live in the browser without stalling the game. It could run in a worker, a second copy of the game (as `sim/pool.js` does for games), with the answer coming later, but a choice that arrives late is a slower bot.
- **M1 and M2 fit easily.** They are well under a millisecond each, so all ten men can be read every frame.

## 3. CJ's case: a long pass against a short one, past a defender running at the lane

`node odds/cj-case.js` (closed form, no engine, the game's own `icArrive` sum). A chest pass at the game's 13 m/s. One defender starts 3 m off the middle of the line, running at it at 3 m/s. He needs his "read" from the start of the wind-up before he turns his run (as `meetReact` does for the receiver). He has the ball once it is within his grab. "Margin" = how many seconds his hand is late (negative: he is there first). **The defender builds are illustrations, not sourced ratings** (that is I6's work): low = top 5.0 m/s, accel 24 m/s², grab 0.60 m, read 0.30 s; default = the game's `defSpeed` 5.5, `defAccel` 30, `defSecureReach` 0.75, read 0.20; high = 6.5, 34, 0.90, 0.15. The badges change one thing each.

| Pass | Low | Default | High | High + "interceptor" (reads 0.1 s sooner) | High + "long arms" (+0.15 m) |
|---|---|---|---|---|---|
| 4 m (0.39 s) | +0.39 s | +0.27 | +0.17 | +0.11 | +0.15 |
| 8 m (0.71 s) | +0.21 | +0.11 | +0.01 | −0.05 | −0.01 |
| 12 m (1.03 s) | +0.05 | −0.05 | −0.15 | −0.21 | −0.17 |
| 16 m (1.35 s) | −0.11 | −0.21 | −0.31 | −0.37 | −0.33 |

- **The long pass loses most, and it is physics.** Each extra 4 m of pass costs the passer about 0.16 s of margin (0.10–0.18 across the builds). Going from a low defender to a high one costs about 0.2 s. A badge costs a further 0.02–0.06 s. Nothing here is a dice roll: the same bodies give the same margin.
- **The passer's side:** a harder pass buys margin. At 12 m against the default defender, the margin is −0.15 s at 11 m/s, −0.05 at 13, +0.02 at 15 and +0.07 at 17. A passer's rating as ball speed (or release time) is the same kind of number as a defender's rating as speed or reach.
- **A defender already running at the lane counts for much.** At 12 m against the default defender, the margin is +0.10 s if he starts still, −0.01 at 2 m/s, −0.09 at 4 and −0.16 at 6.
- **From margin to a chance.** With Spearman's real-world spread (σ = 0.45 s), the 12 m pass against the high defender is about 35% kept, and with the badge 30%. With ZBall's own fitted curve, 86% and 84%. That second curve is fitted on mixed 5v5 passes, so applying it to this one-defender case is an illustration. The gap between the two curves *is* the finding of §2a: today's defenders don't attack a lane before the ball is out. So an "interceptor" badge that reads the passer sooner has nothing in the game to change yet: the chase starts at the release (src/five.js:251-273).

## 4. Keeping it one game for people and bots, and where IQ blurs it

- **M1 and M2 can be the same for both.**
  - They read only what is on the floor: places, speeds, the ratings that set bodies.
  - A lane shown to a person (as other games do; I5 has which) and a bot's pass read can be one function. The person sees the margin or its chance. The bot weighs it.
  - What separates a sharp bot from a poor one is when and how sharply it sees the floor. That is its reaction plus read lag (src/bot.js:948, :1034) and its `laneMargin` and `contest` reads (src/botiq.js:139-146). These are abilities, not numbers to reach. The cost of that blur is measured above: AUC 0.71 → 0.57 on passes; contest bias −0.04 → −0.08.
  - Showing a person the *true-floor* read while bots get the lagged one would make it two games. The choice of which a person sees is CJ's.
- **M3, as I ran it, breaks the rules if a bot uses it.**
  - A short run of the real game from the true state carries every other bot's brain and their next choices. The runs agreed with the truth in 1,264 of 1,363 passes.
  - So it knows what the defender will decide, not what a body could read. That is "faster than a body could be" in another form.
  - A fair short run would start from the floor as the bot saw it, and play the others with a fixed simple model (run on, go to the ball once it is loose). I did not build or test it.
  - M3 is safe for tuning, for checking M1, and for building M2's tables offline.
- **The save is not complete enough for short runs to be trusted everywhere.**
  - A restored copy failed outright in 68 of 3,356 cases (26 passes, 33 dribbles, 9 shots). The error was `TypeError: Cannot read properties of undefined (reading 'x')` in `offDefOpenThink` (src/offdef.js:253-255): a player looked up by identity is no longer found after `bugRestore`.
  - My harness also had to put back non-state parts by hand: character controllers and meshes on seat objects that were made anew (`ZkeepPut` in `odds/stage.js`).
  - Dribbles diverge, as in §2b.
  - These are faults in the game's save, found by this work, and I did not look into them further. They matter to the bug log replay (docs/bug-log.md) too: *a guess*, not checked.

## 5. How robotics and sports science forecast reach and interception

- **Time to intercept, then a logistic on the margin.** This is the standard in football tracking, and it is what our `icArrive` already is.
  - Spearman et al. (2017, MIT Sloan Sports Analytics Conference, "Physics-based modeling of pass probabilities in soccer"): a player's time to reach the ball comes from his motion under speed and acceleration limits. The chance he controls it rises with the time he has, as 1 − e^(−λt).
  - The uncertainty is a logistic with σ = 0.45 s (±0.05) and λ = 4.30 /s (±1.1).
  - They fitted it on 10,875 passes from 38 Crystal Palace matches, 2015–16 Premier League (5,404 to train, 5,471 to test). Pass success came out right in 80.5% of test passes.
  - *Read through a secondary summary* (thexgfootballclub.substack.com, "The Perfect Pass Formula"), not the paper itself.
- **Pressing intensity (Bekkers 2025, arXiv:2501.04712)** writes the same sum plainly:
  - Time = reaction time + distance ÷ top speed + a turning penalty (angle off his run).
  - Then P = 1/(1 + e^(−π/(√3·σ)·(T − time))) with σ = 0.45 s and T = 1.5 s.
  - Defenders moving under 2 m/s are counted as not pressing.
  - The pressures of several men are combined as 1 − ∏(1 − pᵢ), which assumes they are independent.
- **Pitch control (Wu and Swartz, SFU, 2022 or later):** a top speed of 9.2 m/s and acceleration of 5.0 m/s² (they list other papers' 8.0–13.0 m/s and 4.2–7.0 m/s²). It was right on 91% of 5,887 passes from 10 Chinese Super League games (2019). *Football, not basketball.*
- **Robot football:**
  - CMUnited (Stone, RoboCup simulator league, late 1990s) did it analytically. Each cycle it predicts the ball's next positions and runs to the earliest spot it can reach before the ball, allowing for stamina and facing, recomputed every cycle.
  - It used no learning for this and published no success rate on that page.
  - This is `icIntercept`/`icChase` almost exactly (src/intercept.js:96, :124).
- **Basketball, learned instead of physics:** expected possession value (Cervone, D'Amour, Bornn and Goldsberry, JASA 2016).
  - It forecasts a pass, shot or turnover in the next moment from 25 Hz NBA optical tracking (2013), with learned models simulated forward.
  - The authors call it "computationally feasible (albeit intensive)". It ran on a university cluster.
  - It is method 2 at full scale, and it shows the cost of learning everything from data instead of from bodies.
- **When a defender can know.** Skilled football goalkeepers (12 skilled, 12 less skilled) called a penalty's direction right 85% of the time from the kicker's body, with cues as early as 160 ms before foot contact (Frontiers / PMC5295671).
  - That is the one source I read on reading a body before the ball moves. It is football, not a basketball pass.
  - For "reads the passer's eyes and shoulders, and how early", I found **none** for basketball here. It is I2's and I10's to source.
- **Not opened:** Lee (1976) and the tau/time-to-contact literature came up in searches. I did not read them, so I cite nothing from them.

## 6. Which way fits which interaction

| Interaction | For a bot's choice (live) | For what a person is shown | For tuning ratings |
|---|---|---|---|
| Pass and catch, a man running at the lane | **M1 margin** (the time sum, from the floor as he sees it) **turned into a chance by an M2 curve fitted on staged passes**: 0.079–0.084 Brier against M1's 0.127, at under 2 ms. Fit it again when defenders change (e.g. if they start reading the passer). | The same margin from the floor on screen, drawn as a lane | M3 offline, many seeds: it alone sees what the bots do after the release (Brier 0.033) |
| Dribble beside a defender | The game's **M2 `bounceMeets`** is as good as anything cheap, and that is barely above the base rate. The forecast is weak because a bounce is decided in tenths of a second by both bodies' next moves. | Showing a number would mislead: *my reading*. | M3 only after the save is fixed (§4) |
| Shot against a closeout | **M1 contest read** (MAE 0.13), corrected for its small under-read. The make is dice today, so no forecast can beat the 0.175 floor. | The contest at the release (the shot meter already shrinks with it, `greenWindow`, src/shotmodel.js:128) | M3 (MAE 0.05) to set `contestLead` and check M1 |
| Any loose ball, rebound | M1 `icIntercept` already (src/intercept.js:96). Not staged here. | — | — |

**Against the rules, for CJ to weigh:** the shot's make is a dice roll (src/shooting.js:268-271), where a body could decide: the release's own error against the rim. I4 and I1 will have more on it. The forecast work only shows that the dice are the largest part of a shot's outcome. In the 188 test shots, the rolled chance leaves a Brier of 0.175 that no read of bodies can remove.

## 7. Scripts and data (`odds/`)

- **`stage.js`**: one 5v5 game with forecasts, short runs and truth, one JSON line per case. Run as `node stage.js --seed N --iq 100|40 --minutes 8 --k 3`, with `ZB_GAME` set to the unpacked game. The 20 games took 3.4–4 minutes wall each, four at a time.
- **`fit.js`**: the scores above (`node fit.js <dir>`). Output: `fit.out.json`.
- **`cj-case.js`**: CJ's case in closed form. Output: `cj-case.out.txt`.
- **`probe.js`**: the first timing probe.
- **`runs/`**: the 20 games' records (1.7 MB).

**Without a source:**
- The defender builds in §3. They are illustrations.
- The "running at the lane" cut-offs, 2 m/s and 3 m. These are my own choice.
- How early a basketball defender can read a pass (none found).
