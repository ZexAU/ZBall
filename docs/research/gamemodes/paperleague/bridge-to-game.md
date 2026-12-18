# Paper League to ZBall: a brief for the Mediator

Written 17 Dec 2026 by the game-mode research room (an Agent chat that, by CJ's rule, writes only in
`docs/research/gamemodes/`). This is a proposal for the Mediator, not a task: the Mediator decides what becomes a task,
writes its Spec and Pass lines, and judges the result. Everything below is traceable to CJ's words (quoted) or to
numbers in `README.md` in this folder.

## 1. What CJ wants, in his words

- "i really wnat the data to matter for our game, whether it be the game itself, or the best way to handle player growth."
- "todays work will be tying the sim into the game directly"
- "this bit is numbers and the actual implementation exceeds me, but i hope you two can work something out"
- On the first overnight results: "the biggest one for me is height not mattering, which tells us there is no concept of
  it and anything that goes with it, including shooting bonuses, shooting limitations due to height, and blocking isn't
  even on the list. so it's a good theory pass, the data is so tainted it's almost useless"
- Earlier, on the risk: "im worried that the things we draw from the simulator though wont be able to be matched in
  game, so we'll be chasing data we can't achieve."

So the goal is not a better simulator for its own sake. It is numbers that hold in ZBall, used for the game itself and
for player growth, and CJ is trusting the Mediator and the Agent to design how.

## 2. What the Paper League is today

A research simulator in `docs/research/gamemodes/paperleague/` (code, but nothing in the game loads it). It plays
basketball as decisions and dice on a 2D court, 5v5 half or full court, from the player model in
`../player-model-report.md` (ratings, tendencies, IQ, personality, growth). It runs about 500 full-court games a second
on CJ's PC. A hub page (`index.html`, also hosted on claude.ai) shows games as dots with a box score, seasons, players,
growth experiments, calibration against the NBA and the game, and overnight results.

Base rates come from a switch: the NBA (2024-25, sourced in `real.js`) or **ZBall's own numbers**, measured from the
game's headless sim (`measure.js` reads the `.jsonl` records that `sim/cli.js` already saves; `calib-game.json`).

**How far to trust it:** its own league matches the NBA on pace, turnovers and offensive rebounds; it is off on
assists (39 to 45% of baskets against 64%), shooting (eFG 57 to 61% against 54%) and three-point rate. Findings about
its structure are trustworthy; its prices are not, for the reasons in section 3.

## 3. What we know (evidence, with numbers)

### 3a. About the Paper League (from overnight run 1: 7.4 million full-court games, 30,000 players, 17 Dec)

- **No body.** Height is worth -0.12 net points per 100 per standard deviation, strength 0.06: the engine has no reach,
  release height, block rating or dunk gate. Every price is skewed toward what it does model. (CJ's point above.)
- **Hero ball.** Usage climbs with overall: 70-74, 19%; 80-84, 51%; 90-94, 91% (NBA highest about 35%). The defence
  never shades toward the biggest threat.
- **Tendencies squeezed.** Every tendency is worth under 0.25 net per 100 per standard deviation, personality about 0.
  In the report's decision model IQ narrows the options to a band and tendencies choose inside it; with good IQ the
  band is too narrow for tendencies to matter.

### 3b. About ZBall (measured from 24 of the game's headless games, 1v1, 17 Dec; `README.md` section "Results 1")

These are measured, not diagnosed. Each needs the game's own process (bug logs, `docs/bug-log.md`) before any fix.

| Finding | Game | NBA |
|---|---|---|
| Wide-open jump shots made (179 of 188 were early meter releases, median make chance 4.5%) | 8.0% | 41.6 to 55.9% |
| Field-goal attempts in the rules box score against the shot record | 2,844 against 3,325 (14% missing; box score 3P% 37.3%, shot record 31.6%) | |
| Free throws per field-goal attempt | 0.504 | 0.243 |
| Free-throw % | 91.6% | 77.8% |
| Shots from 3 to 10 ft: share, make | 5.0%, 31.1% | 21.4%, 46.1% |
| Steals as a share of turnovers | 81.6% | 57.3% |

Also: `sim/cli.js --teammate` plays the older random-spot teammate (control "ai"), not the 2v2 bot, and skips the other
side's possessions, so **the game cannot be measured headless as a real 2v2 game today.** And, read from code only:
the 2v2 off-ball bot (`offBotStep`, `src/teammate.js`) gives the spot it holds a bonus of 0.45 (`OFFB.stay`) against
spot values of about 0.1 to 0.9, which may explain CJ seeing almost no off-ball movement.

### 3c. Why the numbers do not transfer yet

The two engines differ in kind: the game is physics, bodies and a shot meter, mostly 1v1; the Paper League is dice,
5v5. Their bots also decide differently: ZBall's bots score every option with the tendencies inside the score, add IQ
noise and take the best (`src/bot.js`: "score every option, keep the best"); the Paper League follows the report (IQ
narrows to a band, tendencies choose inside). A switch for ZBall's way now exists in the Paper League
(`knobs.decide = 'score'`, `pool.js --decide score`), not yet run at scale.

## 3d. CJ's direction after overnight run 1 (17 Dec 2026, midday)

- "the plan is now to build what the sim achieves into the headless game, rather than trying to duplicate exact
  behaviours across systems."
- "yeah i think all this proves is we can collect data, im not looking into the results any further than that. when we
  get todays game sorted we'll start collecting real data, perhaps hour long bursts if we need to, to just start seeing
  a trend as a hint towards what to investigate next. like if slashers start dominating, it's likely cause our movement
  is currently broken and running in a straight line is OP"

So the Paper League's run results are a proof that the pipeline works, not findings. What carries into the game is the
measuring: plus-minus for every player on the floor, usage, a decision log with the best option available (IQ as value
chosen minus best), a pool of random builds, the price analysis with its noise, and the checks against the NBA. The
game's own runs, in short bursts, then point at what to investigate: a trend is a hint, never a verdict. Route 1 and
route 2 below are this plan; routes 3 and 4 (a shared record, a transfer check) matter less now.

**First hint confirmed (17 Dec 2026, afternoon).** CJ had predicted at midday: "if slashers start dominating, it's likely
cause our movement is currently broken and running in a straight line is OP". The game's own pace check (M39,
`docs/headless-sim.md` "Pace") found it: 73 to 81% of field-goal attempts are dunks, made 97% of the time, the median shot
4.2 s into the possession; a drive is worth about 1.9 points from the inbound on, so bots run straight in and dunk.
Possessions run about 2.2 times faster in real time than the NBA's. Against the NBA baseline (CJ's yardstick), the
at-rim make rate is 69.6% (0 to 3 ft, basketball-reference). The Paper League showed the same shape for the same kind of
reason (the best option never gets worse because the defence never adapts), and the three blind reviews agreed on it.

CJ on the cause (17 Dec, afternoon): "yeah when fatigue comes into it it'll shut it down quick, but also our defenders
dont know how to defend. they hold L2 to do wide stance and waddle after the offense, so you can sprint straight past
them. that is part of our next step". So the fix he has in mind has two parts: fatigue (running costs energy) and real
on-ball defence (a defender who can turn and run, not only slide in a stance).

## 4. Ways to tie the simulator to the game (the Agent's proposals, best first)

1. **Use the simulator's method on the game itself (no simulator needed).** Random builds through the game's headless
   sim, then the same analysis (`analyze.js`: value per player, what his overall predicts, a price per rating with its
   noise). It answers for real which of ZBall's ratings change outcomes and which do nothing, and gives a measured
   price list for `docs/rating-budget.md`. Cheapest and most direct; 1v1 first.
2. **Make the game measurable the way the simulator needs.** Headless 2v2 with the 2v2 bots on both sides (today it is
   not possible), and richer records: make chance by distance, contest and the two bodies' heights and reach; drive
   outcomes; turnover kinds; off-ball movement per possession. Then `measure.js` turns the game's physics into the
   simulator's dice, so "game numbers" means the game, not a few shot rates.
3. **One player record for both.** The report's schema (`../player-model-report.md`, its schema sketch) as one module
   both engines read, with a mapping from today's ZBall build (five rating categories, body, `limits.js`) to it. A
   player made in the game can then be played a million times in the simulator, and back.
4. **A transfer check, before any simulator finding is used.** The same builds through both engines (1v1 and 2v2), and
   the agreement of their results (rank correlation of player value, win rates of matchups), per area: shooting,
   finishing, defence, rebounding. A simulator finding counts for the game only in an area whose transfer check passes.
5. **The simulator gets a body** (this room can do it in its own folder): height, wingspan, standing reach and vertical
   from `data/reference/physical-limits.json` (wingspan W = h + 10.8 cm; reach R = 0.656 h + 0.590 W + 8.47 cm; vertical
   by height); contest by the defender's reach against the shooter's release height; a block rating and blocks; dunks
   only when reach plus jump clears the rim; rebounds by reach; ratings capped by height. Then help defence by threat,
   to end hero ball. Without these the simulator's prices stay tainted, as CJ says.
6. **Use the simulator where the game cannot go yet:** whole seasons (the season box-score model in `../seasons.md`),
   growth rules (`../growth.md`: John A and John B, fixed against free tendencies), league balance over decades
   (`../training-diversity.md`). Each finding then returns to the game through 4.

Suggested order: 1 and 5 now (independent; 1 is game work, 5 is research work), then 2 (it unlocks 4), then 3 and 4.

## 5. Things only CJ can decide (to ask him in plain words)

- **How tendencies should work.** Should two equal players with different habits really play and produce differently,
  even if the "wrong" habit costs a little (tendencies inside each choice, ZBall's way, or a wider band)? Or should IQ
  rule and habits show only at the margins (the report's way)? The Agent leans to more room: otherwise identity cannot
  come from tendencies, which is what CJ's Q4 asked for. An overnight run of both on the same pool can inform it.
- **Whether a game flaw found by measurement (section 3b) is a bug or a choice** (for example, the free-throw rate).

## 6. Rules this work must keep (from CLAUDE.md and the project's instructions)

- The Paper League stays in `docs/research/gamemodes/paperleague/`; nothing in `src/` depends on it. Anything that
  touches the game is a Mediator task: behind its own switch, off by default on main, the regression run equal to the
  baseline with it off, on the `Animation` branch for game work.
- Diagnose before building: the game's flaws in 3b are measurements from bot games; CJ's own bug logs come first.
- Measure the spread between identical runs before claiming a difference (the analysis prints each player's noise).
- The guest lockout and online snapshot are untouched by all of this (the simulator is offline research).

## 7. Files

- `README.md` (this folder): everything built, every number, what is not done.
- `engine.js`, `real.js`, `measure.js`, `calib-game.json`, `pool.js`, `analyze.js`, `bundle.js`, `run.js`,
  `overnight.cmd`, `index.html`, `results/`.
- Hosted hub: https://claude.ai/artifact/8DRKcS9ZPN7ZSsLqbJd1Et (private to CJ until he shares it).

## 8. The research room's read of the overnight checklist (18 Dec 2026, 02:55)

CJ shared the checklist that must be true before an overnight run of the real game can be trusted to find "ideal play"
rather than an exploit, with the plan to lock all ten players to one identical 75-overall build "purely to check for
strategy concerns". Tonight's run is observation only. This room's notes, for CJ and the Mediator:

- **Identical builds are the right control for strategy:** a mirror match removes talent, so anything that dominates is
  the game's rules, not a better player. Its blind spot: a single body hides every body-dependent counter (height, reach,
  speed against size). A dominant play found with one body may be an artefact of that body. Cheap widening: a mirrored
  lineup (five different builds, the same five on both teams), or two or three identical-build worlds (a guard-sized, a
  wing-sized and a big-sized body). Still a mirror; bodies vary.
- **Missing from the list: the measuring itself.** The box score misses 14% of attempts against the shot record (measured
  17 Dec), and bots release most wide-open jumpers early (M38). Until the box score and the shot record reconcile to zero
  (an automatic check in every run), every rate the hunt reports is biased. All three blind reviewers put this first.
- **Missing: the defence adapting.** The list makes help defenders real bodies; nothing makes the defence lean toward
  what is working (threat, `../threat.md`). Without it, the best play stays best every possession; in a mirror match that
  shows up as one play repeated, which the hunt will report as "ideal". The reviewers' common diagnosis of hero ball.
- **Exploit detectors for tonight** (observation only, from data the hunt already records or will with M64): play-type mix
  and its concentration (one number: the effective number of plays in use), shot mix and pace against the NBA, possession
  length, usage spread, teleports and stalls per game, and the spread between two identical runs. Write down tonight's
  expectations before reading the results (the reviewers' advice), so a surprise reads as a surprise.
- **For the tuning run (the last box):** the NBA sanity check is good; make part of it held out (tune on some measures,
  check others never tuned, such as assisted share and usage spread), and set a floor on play diversity so the optimiser
  cannot settle on one play. Tuning bots against copies of themselves can cycle; keep a pool of earlier versions to play
  against (`../training-diversity.md`, league training).
- **Fouls:** a real cost to driving is one of the cheapest counters (the NBA's free-throw rate is 0.243 per attempt); with
  fouls off, nothing charges a driver for contact. CJ's call, as the list says.

CJ on fouls (18 Dec, 02:58): "the problem is fouls are broken. you foul constantly because our bodies aren't properly made,
so a random arm glitch causes a foul when nothing really happened". So fouls stay off until bodies are right. Two notes:
fouls can still be **recorded without being called** ("shadow fouls": every contact that would have been a foul, with the
body parts that touched and whether the arm pose was a valid one), which turns tonight's run into a measurement of the
glitch rather than a game spoiled by it; and until fouls are on, **fatigue** is the cost on driving that does not depend
on limbs being right (M70).

## 9. The intent gap (CJ, 18 Dec 2026, 22:34)

CJ: "one issue tonight, the plan for training overnight would've been a failure. the actual allowing bots to make
decisions and learn freely was never spec'd. so they would've just gotten better at doing what we told them. that's the
stuff i dont want to repeat. so we'd need another chat on a brief schedule to keep me up to date with everything being
done."

The failure kind: every task can pass its own checks while the work as a whole misses what CJ meant. Tuning weights of
choices the bots were given cannot discover a play they were never given; "find the ideal play" needed a learner free to
choose (the open action set, exploration, a league to train against: `../training-diversity.md`). Proposed guard: before
any run or chain of tasks that serves a goal of CJ's, write (1) the question it answers in CJ's words, (2) a result that
would be impossible under the spec as written; if (2) names what CJ wants, the spec cannot deliver it. Plus a regular,
read-only briefing to CJ whose main job is exactly that comparison: what is being done against what he asked for.
