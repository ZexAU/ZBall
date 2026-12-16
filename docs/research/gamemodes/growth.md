# Every bot its own package: a pipeline to players who grow from what they did

Written 17 Dec 2026 by the game-mode research chat (Agent project), for CJ. Research note: a staged path, no task, no game change.
Code references are to `main` on 17 Dec 2026.

## What CJ asked for (17 Dec 2026, his words)

"i think one step further in this research then is how we would reliably have the personalities system in place. i want each bot
to be their own package. their stats will change as the season progresses, we should be able to manage growth in the simulation
quite easily if we give it the correct algorithms to pass through."

His two examples, in short: **John A**, a 64-overall rookie with high passing and pass IQ, joins a team with no facilitator, wins
games by passing, earns experience from it, spends it on passing, and never develops his scoring because nobody needed it.
**John B** joins a terrible team, has to score everything, spends his experience on scoring, his scoring IQ rises with it, and his
facilitating tendencies decay until he would be a liability on a good team.

"you can see that my concept is wild, and unfeasible in any simple implementation. so i just want to discuss what a pipeline to the
pipedream might look like. this in of itself could be a multi stage task and even project"

## Short answer

It is feasible if it is built as a loop of small, separate stages, each of which can be checked on its own in the headless sim:

1. **Record** what each player did and what his team needed.
2. **Earn** experience in skill families from what he did that mattered.
3. **Spend** it: how much depends on age and minutes; where it goes depends on what he used, what the team needed, and his personality.
4. **Drift** his tendencies and IQ toward what was asked of him and what worked, and away from what he never does.
5. **Age** him along a real development curve.
6. **Check** whole simulated seasons, so the league stays sane and every change has a reason.

John A and John B are not two special cases: they are the same loop run on two different team contexts. That is the point of the
design.

## 1. How other games grow players

| Game | How growth works | Lesson |
|---|---|---|
| Football Manager | Attributes change once a month, on each player's development day. Training does not add points by itself: it steers where growth goes, and how much there is depends on the gap between current and potential ability. Competitive matches earn match experience that sets a growth band ([community summary](https://pastebin.com/2SkjzaNz)). Ambition and professionalism, hidden personality attributes, are key to development ([FM Inside](https://fminside.net/guides/youth-guides/46-youth-development-part-1)). | Split **how much** a player grows from **where** it goes. Personality steers both. |
| The Elder Scrolls (Oblivion, Skyrim) | Skills improve as you use them ([GamesRadar](https://www.gamesradar.com/games/the-elder-scrolls/elder-scrolls-4-oblivion-remastered-skills)). In Oblivion, using non-combat skills could level you up while the world got harder ([PC Gamer](https://www.pcgamer.com/elder-scrolls-v-skyrim-preview/2)). | Learning by doing is intuitive, but it rewards repetition, not value. Count actions that **mattered** (an assist that led to a basket), not raw volume. |
| EA FC 25 Career | "Dynamic potential": growth or decline follows how players perform on the pitch, and players earn Match XP from their actions ([Sportskeeda](https://sportskeeda.com/esports/how-dynamic-potential-work-ea-fc-25-explained)). Players complain on EA's forums that potential drops without reasons they can see ([EA forums](https://forums.ea.com/discussions/fc-25-game-modes-en/dynamic-potential-completely-broken/7868238)). | Performance-driven growth is the right idea; an unexplained change feels broken. Every change must show its reason. |

What real careers look like:

- A development study of player ratings finds players peaking between **25 and 27** ([arXiv](https://arxiv.org/pdf/2209.03882)).
- Oxford researchers modelling NBA careers found that players who excelled early also declined more slowly after their peak
  ([Springer](https://www.springer.com/gp/about-springer/media/research-news/all-english-research-news/nba-players-who-shine-early-stay-skilled-for-longer/16423396)).

## 2. The package

One record per player, human or bot, versioned like the gallery save (`src/gallery.js`, `v: 1`). Today these pieces exist in
different places; the package puts them in one.

| Part | What it holds | Exists today |
|---|---|---|
| Identity | Name, look, number, home spot in the city, draft year | Names and looks in the gallery |
| Body | Height, wingspan, weight | `PLAYER_KEYS` (`src/menu.js`) |
| Ratings | 0 to 99 per skill, priced by `buildOverall` (`src/ratings.js`), capped by `ratingCeiling` (`src/limits.js`) | Yes |
| Tendencies | How often he shoots, drives, passes, takes threes, waits | Per profile, not per player: `BOT_PROFILES` weights (`src/botprofiles.js`), learned by `tools/tune-bots.js` |
| IQ | The 22 components (`docs/iq-spec.md`): shot IQ, reads, vision and so on | Per bot, one level (`oppIQ`) |
| Personality | A few slow traits that steer growth and off-court life: **work ethic** (how much he grows), **ego** (wants the ball), **team-first** (spends on what the team needs), **adaptability** (how fast tendencies move), **ambition** | No |
| State | Age, fatigue, form, potential | No (fatigue and form are scripted-only for now, CJ's answer in `seasons.md`) |
| Ledger | Every game's record and every change with its reason | Partly: the stats record has a per-player box (points, shots, rebounds, steals, turnovers, fouls) and the decisions taken (`src/stats.js`). No assists or blocks yet. |
| Experience banks | Unspent experience per skill family | No |

The human player gets the same package and earns experience the same way. The only difference: the human chooses where to spend
it, and a bot spends by its personality. Same economy, so bots and the player grow by the same rules.

## 3. The loop, stage by stage

### Stage A: record (the ledger)

After each game, per player: minutes, usage (share of the team's possessions he finished), shots by zone and made, **assists**,
**potential assists** (a pass into a shot), rebounds, steals, **blocks**, turnovers, the defensive matchup, and the decisions he took.
Alongside, the **team's need**: what share of the team's assists, shots and stops he provided.

John A's ledger shows a high assist share on a team that had none before him. John B's shows a usage share far above a normal
starter's.

### Stage B: earn (experience by skill family)

Experience goes into families (scoring by zone, finishing, passing, handling, defending, rebounding, body), from actions that
**mattered**: a made shot, an assist, a forced miss, weighted by how much they changed the team's points (the points-per-possession
scale `tools/rating-value.js` already uses). Volume with no value earns little, which avoids Oblivion's grind.

### Stage C: spend (how much, and where)

- **How much:** a growth budget for the week from age (the development curve), minutes, the gap between current and potential,
  and work ethic.
- **Where:** split across families by three weights: what he earned in (use), what the team needed (need), and personality (ego
  pulls toward scoring, team-first toward need).
- **Price:** each rating point costs what the build budget already charges (`costCurve`, the per-rating costs), and stops at the
  height ceiling. Expensive, high ratings grow slowly by themselves.

John A: earned in passing, team needed passing, team-first: his passing rises. John B: earned in scoring, team needed scoring,
ego: his scoring rises.

### Stage D: drift (tendencies and IQ)

- **Tendencies** move toward what he did and what worked, a little each week (adaptability sets the step), and slowly back toward
  his own baseline for what he never does. John B stops passing because passing was never rewarded on his team; his pass tendency
  decays. Put on a good team, it can recover, slowly.
- **IQ** components grow with exposure: reading passing lanes raises vision for the passer, taking contested shots teaches shot IQ.
  John B's scoring IQ rises with his scoring.

This is the same idea as the bot tuning that exists (`tools/tune-bots.js` learns tendencies from sim games), but per player, small
steps every week, and bounded.

### Stage E: age

A curve per skill family: young players grow fastest, a peak around 25 to 27, decline after; physical skills (speed, vertical) fall
first, skill and IQ hold longer. Early developers decline slower (the Oxford finding).

### Stage F: check (sim seasons)

Run 10 to 20 seasons in the headless sim with the box-score model from `seasons.md` and check, with numbers:

- **League sanity:** points per possession stays in the principle 9 band (1.0 to 1.1), three-point percentage near 35%, ratings
  do not inflate season over season.
- **No runaway:** the best player does not compound into an unbeatable one; diminishing returns hold.
- **Diversity:** distinct archetypes emerge (facilitators, scorers, defenders), measured by how spread out the tendencies are.
- **The two Johns:** seed John A and John B into the two team contexts and check that they diverge the way CJ described.
- **Explainability:** every rating and tendency change in the ledger has a reason line ("+2 passing: 41 assists, team ranked last
  in assists before him"). This is the EA FC lesson and principle 1 together.

## 4. Pipeline to the pipedream

Each step is useful on its own and can be checked before the next one starts.

| Step | What it adds | Checkable by | Depends on |
|---|---|---|---|
| 0. The package | One versioned record per player; today's builds and profiles converted into it | Round trip: load, save, identical | Nothing |
| 1. The ledger | Assists, potential assists and blocks added to the stats record; team-need shares | Counts match a hand-checked replay | `src/stats.js` |
| 2. Simple growth | Experience by family, fixed split, priced by the build budget, ceilings respected | Sim seasons: no inflation, ceilings hold | 0, 1 |
| 3. Personality | Work ethic, ego, team-first steer the split | The two Johns diverge in sim | 2 |
| 4. Tendency drift | Per-player tendencies move with use and success | Archetype spread grows, league stays in band | 3, per-player profiles |
| 5. IQ drift | IQ components grow with exposure | Bots with more reps read better, measured by `docs/iq-spec.md` checks | 4 |
| 6. Ageing and careers | Development curve; seasons chain into careers | Peak ages near 25 to 27 across simulated careers | 2 |
| 7. Show it | Player card history with reasons; personality in the city (the gym rat has high work ethic) | CJ reads a bot's history and it makes sense | 2 to 6, the city |

Steps 0 to 3 are the core and are a few tasks each. Steps 4 and 5 are the research-heavy part. Step 7 is where it becomes the game.

## 5. Risks

- **Feedback loops:** good players get more minutes, more experience, and grow faster. Real careers do this too, but it needs
  diminishing returns and the cost curve so it never runs away.
- **Team context:** "the team needed a passer" means measuring what the team lacked, not only what he did. This needs care in 1v1
  and 2v2, where every player handles the ball; it becomes clearer in 5v5.
- **Opacity:** growth that changes without visible reasons feels broken (EA FC). Every change needs its reason line.
- **Training flattening everyone:** the overnight tuner could pull every player toward one best style (CJ's "everything evolves into
  crab"). The split between training (shared judgement, many bodies, exploiters, best-per-style) and season growth (per-player
  tendencies) is in `training-diversity.md`.
- **Sim speed:** a league week is 45 games; the box-score model handles bots' games, the full sim only the player's.

## 6. CJ's answers (17 Dec 2026, 00:32)

| # | Question | CJ's answer | What it means |
|---|---|---|---|
| 1 | One growth economy for the human and the bots? | "when you say economy, you mean we have the same systems in place that we grow by? if so, yes" | Yes: the same systems decide how everyone grows; the human chooses where to spend, bots spend by personality. |
| 2 | The five personality traits | "there's probably room for 20 personalities, so dont lock in any specific amounts" | The five traits in section 2 are examples, not a fixed list; up to about 20 personalities, and the package must allow any number. |
| 3 | How visible is growth? | "ideally, we see everything. i love stats, as long as they're presented in a nice way" | Full history with reasons, presented well. |
| 4 | Ageing and retirement in the first version? | "one season is enough for the concept" | One season first; ageing across seasons later. |

CJ added: "another data point is to finish up the stats, tendencies and IQ. we have very limited amounts at the moment, and i feel
this part deserves its own research brief". That brief is `brief-ratings-tendencies-iq.md`, written for an outside research run.

## Sources

- [Football Manager development summary (community)](https://pastebin.com/2SkjzaNz)
- [FM Inside: youth development, hidden attributes](https://fminside.net/guides/youth-guides/46-youth-development-part-1)
- [GamesRadar: Oblivion Remastered skills](https://www.gamesradar.com/games/the-elder-scrolls/elder-scrolls-4-oblivion-remastered-skills)
- [PC Gamer: Skyrim preview (Oblivion's levelling problem)](https://www.pcgamer.com/elder-scrolls-v-skyrim-preview/2)
- [Sportskeeda: EA FC 25 dynamic potential](https://sportskeeda.com/esports/how-dynamic-potential-work-ea-fc-25-explained)
- [EA forums: dynamic potential complaints](https://forums.ea.com/discussions/fc-25-game-modes-en/dynamic-potential-completely-broken/7868238)
- [arXiv: Valuing players over time (development curve)](https://arxiv.org/pdf/2209.03882)
- [Springer: NBA players who shine early stay skilled for longer](https://www.springer.com/gp/about-springer/media/research-news/all-english-research-news/nba-players-who-shine-early-stay-skilled-for-longer/16423396)
- ZBall: `src/gallery.js`, `src/menu.js` (`PLAYER_KEYS`), `src/ratings.js`, `src/limits.js`, `src/botprofiles.js`, `tools/tune-bots.js`,
  `docs/iq-spec.md`, `src/stats.js`, `tools/rating-value.js`, `docs/research/gamemodes/seasons.md`, `open-world.md`
