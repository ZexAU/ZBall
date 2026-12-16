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

### 2. The paper league on real base rates (`node run.js spread 5`, five leagues, one season each, growth off)

| Measure | Paper league, mean (sd over 5 leagues) | Real |
|---|---|---|
| Points per possession | 1.150 (0.026) | 1.145 |
| Seconds per possession | 15.3 (0.3) | 14.9 |
| Turnovers per possession | 12.0% (0.3) | 12.6% |
| Offensive rebound rate | 25.7% (1.1) | 25.2% |
| Effective FG% | 57.3% (1.4) | 54.3% |
| Free throws per FGA | 0.198 (0.021) | 0.243 |
| Three-point attempt rate | 50.9% (5.0) | 42.1% |
| Assists per made FG | 39.0% (3.9) | 63.6% |
| Wide-open share of shots | about 1% | 24.8% |

Still wrong in the paper league: too many threes, too few assists, almost no wide-open shots or short mid-range shots,
and too many very tight shots at the rim. These come from the engine's defence and passing (no screens, cuts or
rotations yet), not from the player model.

### 3. John A and John B (`node run.js john 6`, six seeds, one season)

Same 19-year-old (ratings about 62), John A starting on a strong team (about 80), John B on a weak one (about 58).

- **John B gets the ball and grows across the board.** He takes 24 to 34% of his decisions as shots (league about
  22%), scores 2 to 20 points a game (seeds differ a lot), and his passing reads (pass choice IQ) rise 1.3 to 6.1,
  his passing skill 0.3 to 1.4.
- **John A barely touches the ball.** 0 to 0.2 points a game in every seed; his passing reads drift down 0.1 to 0.2.
- **This does not reproduce growth.md's story** ("on the bad team his shooting tendencies rise first, his passing
  reads fade next, his passing skill barely moves"). In this engine growth comes from reps, so the John who gets the
  touches improves at everything, passing included, and the John on the strong team stalls. Which story is right is a
  design question for CJ: should passing reads fade when a player passes less often, or only when he stops passing
  altogether?
- A real role player on a strong team still takes open catch-and-shoot shots. John A does not, because the engine has
  no off-ball movement that frees him; that is an engine gap, not a finding about growth.

### 4. The crab check (`node run.js crab 6`, one league, six seasons with growth)

The spread across players of shot, pass and drive shares and three-point rate **rises** every season (shot share 0.13
to 0.24, three-point rate 0.30 to 0.38). There is no collapse into one style; the opposite risk shows instead: styles
polarise, because a tendency follows what a player did, and what he did follows his tendency. training-diversity.md
should list both risks. (No draft or retirements yet, so the league ages; 71 players had enough decisions in season 1,
58 in season 6.)

## Not done, not checked, or still wrong

- Only 18 of the report's 38 ratings, 8 of 54 tendencies, 6 of 35 IQ fields; all 7 traits and 3 motives.
- No screens, cuts, post play, transition, full court, badges, scouting, draft, retirements, contracts.
- Real make rates by closest defender come from an unverified page (marked weak in `real.js`); they set only the
  direction of the contest effect.
- The corner three % and the column mapping of basketball-reference's distance row were read from a page excerpt
  without its headers (noted in `real.js`).
- Personality labels are a simplified rule list, not the report's D5 list.
- The game's numbers come from 24 games of one bot build (default), 1 against 1, half court.
- Growth rates are knobs with no data behind them yet.
