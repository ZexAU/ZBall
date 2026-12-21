# Paper League

A research simulator for the player model in [../player-model-report.md](../player-model-report.md), built 17 Dec 2026
at CJ's request ("a nice hub that presents the data, visualisations of the data, perhaps those things where the dots
play out entirely in 2d with a box score read out"). It plays seasons in numbers, as dots on a 2D court, so the theory
(growth, tendencies, IQ, personality, league balance) can be tested before the game is ready for it.

**It is not the game and never loads it.** Nothing in the game loads anything from this folder. It only reads game
records that the game's own headless sim has already saved.

## Open it

Open `index.html` in a browser, from a clone of the repo, or the claude.ai copy (https://claude.ai/artifact/8DRKcS9ZPN7ZSsLqbJd1Et, private to CJ until he shares it). It has six tabs:

- **Watch a game:** two teams play 20 minutes as dots on a half court, with a play-by-play and a box score that is
  counted from the event log as it plays.
- **League:** a 10-team season, 18 games each (seasons.md's Standard), with standings and leaders. Next season ages
  everyone a year. The crab check (training-diversity.md) charts how differently the players play, season by season.
- **Players:** every player's ratings (each with a potential mark and a hint), tendencies, IQ and personality; a chart
  of any of them over his games; and why each one changed.
- **John A / John B:** growth.md's experiment, over as many seeds as you like.
- **Calibration:** the real world, the ZBall game and the paper league side by side, with the game's gaps flagged.
- **Knobs:** every design number, as a slider (principle 7).

From the command line (Node 22, no install): `node run.js calib real`, `node run.js spread 5`, `node run.js john 6`,
`node run.js crab 6`. A season of 90 games takes about half a second.

## Files

| File | What it is |
|---|---|
| `engine.js` | The simulator: players, a game, a season, growth. Deterministic for a seed. Works in Node and the browser |
| `real.js` | The real-world base rates, every number with its source |
| `measure.js` | Reads the game's saved records and writes `calib-game.json` and `calib-game.js` (the game's base rates) |
| `calib-game.json`, `calib-game.js` | The game's numbers, measured 17 Dec 2026 (generated, do not edit) |
| `run.js` | The checks, in numbers |
| `pool.js`, `analyze.js`, `bundle.js`, `overnight.cmd` | The batch runner, its analysis, the packer for the hub, the overnight launcher |
| `results/` | Bundled runs the hub charts (small; the full player files stay in `runs/`, not in git) |
| `index.html` | The hub |

## How a decision works (the report's section G, built small)

Each time a player has the ball he has options: shoot from where he is, drive, pass to each teammate, or hold. Each
option has a true value in expected points. His **IQ** adds noise to what he sees (shot selection for his own shot,
pass choice for passes) and sets a tolerance band around the best option he sees (advantage recognition). His
**tendencies** choose inside that band. His **personality** moves the tendencies in visible states: a hot hand raises
his shot weight by his Spotlight, missed shots raise his contested-shot willingness by how low his Composure is. His
**ratings**, the defender's ratings and the base rates decide the result. Every choice goes into the event log with
the best value available, so IQ can be measured as "value chosen minus best available" (report C).

After every game he **grows from what he did**: ratings he used close part of the gap to their potential, by his Drive,
Discipline and coachability and by his age against that rating's clock (athletic, finishing, touch); ratings he did not
use slip slowly. Tendencies move toward what he actually did that game, measured against the league in the same game
(0.5 means "plays like the league"), at a rate set by his Curiosity. IQ reads grow with use and fade without. His
personality barely moves (Composure rises a little each year). Tendencies move fastest, then IQ, then ratings, then
personality, as the report proposes.

## The base rates, and the switch

The engine's make chances by zone, its contest effect, free throws, turnovers and offensive rebounds come from a
**base-rate set**, chosen at the top right of the hub:

- **Real (NBA 2024-25):** `real.js`.
- **ZBall game (measured):** `calib-game.js`, measured from the game's own games. Where the game cannot show
  something yet (passing and assists, because it plays 1 against 1), the real number is used and the hub says so.

The shot mix is **not** calibrated: it comes from how the players choose (CJ, Q12). Zone make rates are solved so that
the league's average equals the base rates (`PL.autoCalibrate`), because a league average already includes who takes
which shots.

## Results (17 Dec 2026)

### 1. What the game measures, against the real world

24 games from the game's headless sim: `node sim/cli.js --rules half --matches 24 --seed 1 --minutes 10 --threads 2`
(1 against 1, bot against bot, half court, rules on), 3,325 shots, read with `node measure.js`. These are findings
about the game, for the Mediator to judge. They are measured, not diagnosed.

| Measure | Real (NBA) | ZBall game | Note |
|---|---|---|---|
| Free throws per FGA | 0.243 | 0.504 | about twice the real rate |
| Free-throw % | 77.8% | 91.6% | |
| Steals as a share of turnovers | 57.3% | 81.6% | |
| Paint shots (3 to 10 ft): share, make | 21.4%, 46.1% | 5.0%, 31.1% | almost no floaters or short jumpers, and they miss |
| Corner threes: share | 10.7% | 1.0% | |
| Jump shots that are wide open (6+ ft): share, make | 24.8% (all FGA), 41.6 to 55.9% | 7.7%, **8.0%** | wide-open jumpers go in less than any other kind: 179 of the game's 188 wide-open jumpers were released early on the meter, at a median make chance of 4.5% |
| Jump shots by meter: green, late, early | | 49%, 31%, 20% of jumpers; 44%, 28%, 16% made | the bots miss the green on half their jumpers |
| Field-goal attempts: box score against shot record | | 2,844 against 3,325 | 481 attempts (14%) are in the shot record but not in the rules box score; the box score's three-point % is 37.3% against 31.6% from the shot record. Not traced: the shot ends that could be the missing ones are "ball caught" 402, "stuffed" 84, "blocked" 71 |
| Seconds per possession, points per possession | 14.9, 1.145 | 7.1, 1.399 | not comparable: 1 against 1 |

Things the game's headless sim cannot measure yet: passing, assists, help defence and team play. `--teammate` plays
only one side (the other side's possessions are skipped), so it cannot be used for a real 2-a-side game.

### 2. The paper league on real base rates (`node run.js spread 5`, five leagues, one season each, growth off; off-ball movement on, see section 5)

| Measure | Paper league, mean (sd over 5 leagues) | Real |
|---|---|---|
| Points per possession | 1.176 (0.027) | 1.145 |
| Seconds per possession | 15.1 (0.3) | 14.9 |
| Turnovers per possession | 11.3% (0.6) | 12.6% |
| Offensive rebound rate | 25.0% (0.8) | 25.2% |
| Effective FG% | 58.2% (1.6) | 54.3% |
| Free throws per FGA | 0.209 (0.024) | 0.243 |
| Three-point attempt rate | 45.2% (7.0) | 42.1% |
| Assists per made FG | 38.2% (6.4) | 63.6% |
| Wide-open share of shots | about 10% | 24.8% |

Still wrong in the paper league: points and shooting a little high, too few assists, too few wide-open shots and short
mid-range shots, too many very tight shots at the rim. These come from the engine's defence and passing (no screens or
rotations yet), not from the player model.

### 3. John A and John B (`node run.js john 6`, six seeds, one season, off-ball movement on)

Same 19-year-old (ratings about 62), John A starting on a strong team (about 80), John B on a weak one (about 58).

- **John B gets the ball and grows across the board.** He takes 19 to 32% of his decisions as shots (league about
  22%), scores 2 to 15 points a game (seeds differ a lot), and his passing reads (pass choice IQ) rise 1.3 to 7.4,
  his passing skill 0.4 to 1.6.
- **John A barely touches the ball.** 0 to 0.2 points a game in every seed; his passing reads drift by -0.3 to +0.1.
- **This does not reproduce growth.md's story** ("on the bad team his shooting tendencies rise first, his passing
  reads fade next, his passing skill barely moves"). In this engine growth comes from reps, so the John who gets the
  touches improves at everything, passing included, and the John on the strong team stalls. Which story is right is a
  design question for CJ: should passing reads fade when a player passes less often, or only when he stops passing
  altogether?
- A real role player on a strong team still takes open catch-and-shoot shots. John A does not: even with
  off-ball movement (section 5) his better teammates' options always rate higher. That is an engine gap (no set roles
  or touches to share out), not a finding about growth.

### 4. The crab check (`node run.js crab 6`, one league, six seasons with growth)

The spread across players of shot, pass and drive shares and three-point rate **rises** every season (shot share 0.12
to 0.25, three-point rate 0.29 to 0.40, with off-ball movement on). There is no collapse into one style; the opposite risk shows instead: styles
polarise, because a tendency follows what a player did, and what he did follows his tendency. training-diversity.md
should list both risks. (No draft or retirements yet, so the league ages; 67 players had enough decisions in season 1,
54 in season 6.)

### 5. Off-ball movement (second pass, 17 Dec 2026)

CJ, watching the first version: "there's almost zero offball movement, and it looks like only when it's forced to do so".
He was right. In the first version an off-ball player moved only when the ball handler chose to hold, one random
player at a time, and defenders snapped to their spots every beat, so moving could never get anyone open.

Now (knob `offBall`, 1; 0 plays the first version for comparison):

- **Every beat each off-ball player decides** where to be: hold his spot (shifting up to 0.8 m away from his defender
  to stay in the passer's sight), relocate to an open spot, or cut to the rim. A spot is worth more the further it is
  from the ball and his teammates and from the nearest defender. A cut is worth its chance of losing his man (his
  off-ball read and burst against the defender's off-ball read and speed), less when a defender already stands at the
  rim. His IQ (`spacing`, `off_ball_offence`) adds noise and a band; his tendencies (`cut_rate`, `relocate_rate`)
  choose inside it. A cutter left in the lane clears out the next beat.
- **Defenders take time to follow.** An off-ball defender covers part of the way to his spot each beat (`defReact`, by
  his `off_ball_defence` and speed); a cutter who lost his man is still ahead of him this beat and when he catches.
- New keys from the report: tendencies `cut_rate`, `relocate_rate`; IQ `off_ball_offence`, `spacing`,
  `off_ball_defence`.

Five leagues each way (mean and spread between leagues):

| Measure | First version | With off-ball movement |
|---|---|---|
| Metres an off-ball player moves per beat (about 3 s) | 0 (except holds) | 2.65 (0.05) |
| Off-ball beats spent holding a spot | not measured | 60% (1%) |
| Cuts per possession, share that lose the defender | 0 | 0.17 (0.03), 62% |
| Shots after a cut: share, points per shot | 0 | 5.3%, 1.57 (real cut play type: 6.8% of possessions, 1.29 points) |
| Assists per made FG | 33.8% (5.4) | 38.4% (6.6) |
| Wide-open share of shots | 2% | 10% |
| Points per possession | 1.155 (0.028) | 1.189 (0.027) |

Three bugs found on the way and fixed: the cut finished 1.2 m from the rim, so it counted as a paint shot (46%) and
nobody passed to it; the pass to an open cutter was valued as if his defender had already closed out; and an off-ball
player could drift past the sideline.

**About the game's own off-ball bot (read from the code, not measured):** the 2v2 bot off the ball
(`offBotStep` in `src/teammate.js`) does move: twice a second it scores spots for spacing, openness and a cut when the
help defender is out of position. But the spot it already holds gets a bonus of 0.45 (`OFFB.stay`) against values of
about 0.1 to 0.9, and every metre to walk costs 0.1, so it may well stay put unless something forces it, which would
match what CJ sees. This is a reading, not a measurement. The headless sim cannot check it: `--teammate` plays the older
teammate (control "ai", random spots), not the 2v2 bot. The way to measure it is from CJ's own 2v2 play: a bug log
replayed with `tools/buglog.js`, counting spot changes and cuts per possession. Proposed for the Mediator.

## 5v5 full court (17 Dec 2026)

CJ: "i think it's worth building the 5v5 court now. half court has so many things it covers up". The court is now a
choice (hub: Court, top right; `run.js ... --full`; `pool.js --court full`, the default for the pool runner): full
court, 5 against 5, 12-minute quarters, drawn on a full court with each team attacking its own basket. Half court
stays for comparison.

- **The ball comes from the other end.** After a make or a dead ball the offence walks it up and sets (8 s). After a
  defensive rebound or a steal it may push: attackers who beat their men down the floor (speed, `leak_out`,
  `transition_push`) against defenders who got back (speed, `transition_defence`; anyone who crashed the offensive
  glass is late) gives the advantage. The handler pushes by his `transition_push` and reads the advantage by his
  `transition_read`. Pushed with an advantage, it ends at the rim, finished by the best finisher among the runners (a
  break); pushed without one, it becomes early offence against defenders still finding their men; otherwise the
  offence sets up (6 s).
- **The shot clock counts from the other end**: a set offence has about 16 seconds left.
- **Crashing the glass now costs something**: crashers are late back, so the other team breaks more.
- New keys from the report: tendencies `transition_push`, `leak_out`; IQ `transition_read`, `transition_defence`.

One league, one season on real numbers (`node run.js calib real --full`):

| Measure | Full court | Real |
|---|---|---|
| Transition (pushed before the defence is set): share of possessions | 18.0% | 18.5% (Synergy play type) |
| Breaks (more attackers than defenders back) | 7.7% | no source yet |
| Points per possession | 1.193 | 1.145 |
| Seconds per possession | 14.3 | 14.9 |
| Three-point attempt rate | 48.8% | 42.1% |
| Assists per made FG | about 45% | 63.6% |

Speed: about 15 games a second per thread for 48-minute full-court games on the cloud machine (a 20-minute half-court
game was about 50), so a 24-thread PC should manage several hundred full-court games a second. `overnight.cmd` now
plays full court.

Not done: transition tendencies do not grow yet; no fouls to stop a break; no rim protector waiting back (a defender
back is placed, not chosen); points per possession run about 0.05 high.

## The pool runner (first piece of the overnight run, 17 Dec 2026)

CJ: "can we compare winners and losers against their own data sets. like, a player who does more assists won more
relative to it's projected OVR rating?" and "do we run a test with random teams that stay together rather than players
that play vs 9 randoms".

- `pool.js` plays a pool of random players on every core, keeping per-player totals only (no game logs), growth off.
  `--mode pickup`: every game draws two random teams of 8, so a player's plus-minus is his own. `--mode teams`: fixed
  teams of 8 for the whole run, so fit shows up. `--minutes N` runs for a time; `--base game` uses the game's numbers.
- The engine now tracks plus-minus: every player on the floor gets each possession's points for and against.
- `analyze.js` turns a run into: each player's value (net points per 100 possessions on the floor), what his overall
  rating predicts, who beat that prediction, which fields and box-score habits go with beating it, a joint price for
  every stored field (ridge regression), what the top 5% share, and in teams mode which team traits win beyond talent.
  It prints the noise beside the numbers (a player's standard error, and the spread between players).
- `overnight.cmd`: 4 hours pickup, 3 hours teams, 1 hour pickup on the game's numbers, 3,000 players. Output in
  `runs/` (not in git).

Trial in the cloud (2 threads, about 100 games a second): 600 players, 6,000 pickup games. Overall rating explains
r = 0.84 of value (1.13 net per 100 an overall point). Spread between players 9.7, noise per player 2.8. In this
engine the joint prices put on-ball defence first (2.3 net per 100 per standard deviation), then top speed, the two
rebounding ratings and rim contest; a mid-range tendency costs (-0.5). The noise floor shows in fields that do nothing
in the engine (personality `belonging`, 0.34), so prices under about 0.4 mean nothing at this size. Fixed teams (75
teams, 5,000 games): the best five's overall explains r = 0.92 of margin; beyond talent, ball handlers (0.19) and a
spread of shooting styles (0.15) go with winning, at the edge of noise. These are trial numbers for checking the tool,
not findings.

## Overnight run 1: pickup, 30,000 players (CJ's PC, 17 Dec 2026)

`pool.js --mode pickup --players 30000 --minutes 240`, full court, real base rates, 23 threads on a Ryzen 7900X:
7,391,400 games in 4.0 hours (513 a second). Bundled for the hub with `node bundle.js runs/pickup-30k`
(`results/pickup-30k.js`; the hub's Overnight results tab). Noise per player ±0.36 net per 100 against a spread of 9.7
between players, so the numbers below are measured, not noise. Mostly they are findings about the engine.

1. **Stars end nearly every possession.** Usage by overall: 60-64, 5%; 70-74, 19%; 80-84, 51%; 90-94, 91% (NBA highest
   about 35%). Stars average 2 to 5 assists per 100 possessions and play 43 to 45 minutes. So overall predicts value
   with r = 0.91 (1.21 net per 100 an overall point, and rising faster at the top), and the league runs far off the real
   one: 1.268 points per possession (1.145), eFG 61.0% (54.3%), assists 38.8% of made baskets (63.6%). The fact the
   engine gets wrong: the defence never shades toward the biggest threat (no help toward him, no doubles), so his option
   stays the best one every time. Proposed fix: help and rotations by threat, not a cap on his shots.
2. **Tendencies and personality barely matter.** Every tendency is worth under 0.25 net per 100 for a standard deviation;
   personality is within ±0.05. In the report's model IQ narrows the choice to a band around the best option and
   tendencies choose inside it; with good IQ the band is too narrow for tendencies to show. This collides with CJ's Q4
   (identity from per-player tendencies): asked CJ whether tendencies should have more room (17 Dec).
3. **Some ratings do nothing in the engine.** Strength 0.06, height -0.12, hands defence 0.15, pass accuracy 0.16 per
   standard deviation. On-ball defence (2.06), top speed (1.63), the two rebounding ratings (1.08, 1.02) and three-point
   (0.95) lead; advantage recognition (0.67) and rebound position (0.61) lead the IQ fields. The price list is partly a
   map of what the engine wires up.
4. **For the game:** the same price check run on ZBall's own headless games with random builds would show which of the
   game's ratings change outcomes and which do nothing. Proposed for the Mediator.

## Overnight run 1, the other two stages (CJ's PC, 17 Dec 2026)

Same engine and pool as the pickup stage (no body, the report's decision model, full court). In the hub: Overnight
results, `teams-30k` and `pickup-30k-gamerates`.

**Fixed teams** (`teams-30k`: 5,577,000 games, 3.0 hours, 3,750 teams of 8 that stayed together). The best five's
overall explains r = 0.89 of a team's margin (6.7 points a game per point). Beyond talent (correlation with the margin
the best five's overall does not explain; noise about ±0.016 at 3,750 teams):

| Team trait | r |
|---|---|
| Shooters in the best five (three-point 78+) | +0.124 |
| Ball handlers (handle 78+) | +0.114 |
| Average IQ | +0.090 |
| Mix of shooting styles | +0.011 |
| Average team-first personality | +0.006 |
| Average pass-first tendency | -0.004 |
| Rim protectors (rim contest 78+) | -0.072 |

Shooters and handlers win beyond their overall; rim protectors lose beyond it (overall overrates them here, likely
because the engine has no body, so a big's value has nowhere to show). Passing tendency, team-first personality and a
mix of styles do nothing. In teams mode a player's own plus-minus is mostly his teammates' (overall explains only
r = 0.39 of it), so the player-level results of this stage are not read. Hero ball is unchanged: usage by overall is the
same as in pickup (80-84, 50%; 90-94, 91%).

**Pickup on the game's numbers** (`pickup-30k-gamerates`: 1,569,200 games, 1.0 hour, base rates measured from ZBall's
headless games). The same players, given the game's make rates, turn the league into a three-point league:

| Measure | Game numbers | Real numbers (run 1) | NBA |
|---|---|---|---|
| Three-point attempt rate | 70.5% | 45.5% | 42.1% |
| Effective FG% | 50.4% | 61.0% | 54.3% |
| Points per possession | 1.051 | 1.268 | 1.145 |
| Assists per made FG | 65.7% | 38.8% | 63.6% |
| Turnovers per possession | 16.6% | 11.3% | 12.6% |
| Free-throw % | 91.0% | 77.4% | 77.8% |

The three-point rating becomes the most valuable field (1.80 net per 100 per standard deviation, against 0.95 on real
numbers), and the hold-time tendency matters (-0.47, the largest tendency price in any run). The reason is the game's
inside make rates (shots from 3 to 10 feet: 31% in the game, 46% in the NBA): with them, the best choice is almost
always a three. **For the game's 5v5 work: if those make rates stay, bots that choose well will shoot threes on about
seven shots in ten.** Usage is a little flatter (80-84, 47%; 90-94, 83%) and assists higher (up to 8.5 per 100), because
the threes come off passes.

## The decision switch (17 Dec 2026)

`knobs.decide`: `'band'` (default, the report's model: IQ narrows the options to a band, tendencies choose inside it) or
`'score'` (ZBall's bots, `src/bot.js`: each option's score includes the tendency, `tendScore` 0.4 points for a full
step, IQ adds noise, the best score wins). `pool.js --decide score`, `run.js ... --score`. `overnight.cmd` now runs the
score mode on the same pool as run 1, to compare. A trial of 1,500 games each: tendency prices average 0.27 (band)
against 0.35 (score), inside the noise at that size. Not yet run with a body (see `bridge-to-game.md`, route 5).

## Proposal: the overnight run (17 Dec 2026, waiting for CJ's go-ahead)

CJ: "can we extend it to a pool of a few thousand randomised seed players and see who comes out on top? see how
tendencies change, have a few players where their tendencies are fixed and see if that has a positive or negative impact
on their progression?" and "an extension to 5v5 full court".

**Speed, measured:** 68 half-court games a second on one core of the cloud machine (20-minute games, 74 possessions,
26 MB). A desktop core is likely faster; a 16-thread PC should manage roughly 1,000 games a second, about 30 million
games in an 8-hour night (an estimate until it is measured on CJ's PC). Full court with transition and 48-minute games
would cost about 3 times as much a game.

**Experiments, in the order they pay off:**

1. **Pickup pool, the price of every attribute.** 3,000 random players; every game draws random teams from the pool.
   Because teammates and opponents are random, each player's real value (net points per 100 possessions on the floor,
   adjusted for who he played with and against) comes out clean, and a regression of that value on his ratings,
   tendencies, IQ and personality gives the worth of each field, and which ones only pay together (a three-point rating
   with a three-point tendency). Who comes out on top, and what the top 1% have in common. For the game: a measured
   price list for the rating budget (`docs/rating-budget.md`).
2. **Fixed against free tendencies.** Thousands of matched pairs: the same player twice, one with his tendencies frozen
   and one free to drift, on the same team in alternate worlds. The difference in rating growth, value and minutes is
   the effect of letting tendencies move. Also frozen at a good fit against frozen at a bad fit.
3. **Careers.** The pool in leagues for 30 to 50 seasons, with a draft of new random players and retirements: how
   tendencies drift, whether styles collapse (the crab problem) or polarise, whether ratings inflate, who has the best
   careers and why.
4. **Style map.** Keep the best player found for each style (shot mix by pass share by drive share): does one style win
   everywhere, and how far behind the others are (training-diversity.md, section 4.4).
5. **Robustness.** Repeat 1 to 3 under several knob settings and both base-rate sets (real and game). Only conclusions
   that survive every setting go to the Mediator as proposals.

**To build:** a Node runner on every core with resume (like `npm run tune:overnight`), writing small summaries rather
than game logs; random lineups and on-floor tracking; draft and retirement; a freeze switch per player; the adjusted
value regression; a Results tab in the hub that opens the run's files; a launcher line for Windows.

**5v5 full court:** a transition phase (outlet, push or set up by `transition_push` and `transition_read`, early
offence), backcourt time and 12-minute quarters, drawn on a full court in the hub. Calibrated against NBA transition:
18.5% of possessions at 1.13 points (report B.1.2).

**The limit:** the simulator answers questions about its own rules. Its gaps (too few assists, too few wide-open shots,
no screens, no shared touches for role players) go into the results. So every run first checks the league against the
real numbers and reports the gaps beside its findings, and findings are proposals for the game, not facts about it.

## Not done, not checked, or still wrong

- Only 18 of the report's 38 ratings, 10 of 54 tendencies, 9 of 35 IQ fields; all 7 traits and 3 motives.
- No screens, post play, transition, full court, badges, scouting, draft, retirements, contracts. Cuts and relocation are
  in (section 5); screens are the next thing off-ball movement needs.
- Real make rates by closest defender come from an unverified page (marked weak in `real.js`); they set only the
  direction of the contest effect.
- The corner three % and the column mapping of basketball-reference's distance row were read from a page excerpt
  without its headers (noted in `real.js`).
- Personality labels are a simplified rule list, not the report's D5 list.
- The game's numbers come from 24 games of one bot build (default), 1 against 1, half court.
- Growth rates are knobs with no data behind them yet.
