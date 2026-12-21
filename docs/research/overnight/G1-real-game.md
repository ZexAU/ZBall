# G1: What a real 5v5 game looks like, number by number

1. Our 5v5 runs almost twice as fast as real basketball: about 37 trips up the floor a team in 10 minutes, against 21 in the NBA and about 18 in college and the EuroLeague; a trip lasts about 8 seconds of clock against the NBA's 14 and a half.
2. One trip in three ends in a steal (32 steals per 100 trips; the NBA has 8, college 9, the EuroLeague 9), mostly the ball knocked off a dribble; turnovers overall come about 2.5 times as often as in any real league, while bad passes are near real.
3. Shots with room go in far too often: with the nearest defender 4 feet or more away, 89% went in (NBA 44%); threes went in 60%, or 50% leaving out one game where all 11 went in (NBA and EuroLeague 36%), and 69% of all shots scored (NBA 47%).
4. Moving the ball looks close to real: about 2.8 passes, 4 touches and 2.2 dribbles a touch per trip, like the NBA's 2.9, 3.8 and 2.3; but each touch is short (1.5 s against 2.6 s) and drives to the rim are about half as common.
5. Points per trip look normal (105 per 100 trips; NBA 116, college 106) only because the extra turnovers cancel the extra makes; with fouls on (a check only) free throws came 2.5 times as often as in the NBA, and one game of four froze at a free throw.

Four 10-minute 5v5 games, bot against bot, IQ 100, explore 0, fouls off (CJ's standing choice for measuring, 17 Dec, A19); only 295 possessions and 201 shots, so every game number below has a wide margin (given where it matters). I counted; I did not watch the games.

## Real basketball, 2025-26 (the yardstick)

### NBA 2025-26 regular season, league average per team per game (basketball-reference)
Source: basketball-reference.com/leagues/NBA_2026.html, league average row, read 21 Dec 2026. All 30 teams, full season. Exact (box-score counts).
- Pace 99.4 possessions per 48 minutes; offensive rating 115.8 points per 100 possessions.
- Per game: FGA 89.1, FG 42.0, 3PA 37.0, 3P 13.3, FTA 23.5, FT 18.4, ORB 11.4, DRB 32.4, AST 26.7, STL 8.4, BLK 4.8, TOV 14.5, PF 19.9, PTS 115.6.
- Four factors: eFG .546; TOV% 12.7; ORB% 26.0; FT made per FGA .206 (FTA per FGA 23.5/89.1 = .264, computed).
- Shots by distance, share of FGA / FG%: 0-3 ft 23.1% / 70.3%; 3-10 ft 20.9% / 46.3%; 10-16 ft 9.5% / 44.6%; 16 ft to the arc 4.9% / 40.1%; threes 41.5% / 36.0%. Corner threes 24.6% of threes, made 38.7%.
- Possession length (pbpstats.com API, get-totals 2025-26 regular season, all 2,460 team-games, from play-by-play): 14.47 s of game clock per offensive possession on average; 13.85 s in pbpstats' figure that leaves offensive rebounds out (its exact rule not checked). Exact count, but "possession" is pbpstats' own rule.
- Turnovers by kind (same pbpstats totals, divided by 2,460 team-games; play-by-play labels): bad pass 6.84 a game (5.14 stolen, 1.71 thrown out of bounds); lost ball 4.16 (3.28 stolen, 0.88 out of bounds); offensive fouls 1.16, plus charges 0.30 (pbpstats lists them apart; I take them as separate kinds, not checked); travels 0.53; stepped out of bounds 0.33; everything else (shot clock, 3 and 8 seconds, kicked ball, ...) about 1.5, not split in these totals. All turnovers 14.51 a game; 58% are live-ball (a steal). Shot-clock violations alone: none found.
- Shots by zone, pbpstats' own zones (rim = under 4 ft): rim 28.1% of FGA, made 67.3%; short mid (4-14 ft) 22.7%, 44.4%; long mid (14 ft to the arc) 7.5%, 41.2%; corner three 10.7%, 38.7%; above-the-break three 31.1%, 34.5% (220,258 FGA).
- Blocks 4.84 a game; offensive rebounds 35,463 against 85,587 defensive (league-wide).

### NBA 2025-26, NBA.com player tracking (Second Spectrum), league average of the 30 teams per game
Source: stats.nba.com JSON endpoints behind nba.com/stats (leaguedashptstats, leaguehustlestatsteam, leaguedashteamptshot, synergyplaytypes, leaguedashteamstats), regular season, fetched 21 Dec 2026 by `real-game/nba-fetch.sh`, averaged by `real-game/nba-avg.js`. Every team-game, so no sampling error; the definitions are the NBA's (some are a camera's judgement, e.g. "drive", "deflection").
- Pace (NBA.com's own) 100.2 per 48 min (basketball-reference says 99.4; they count possessions slightly differently).
- Passes made 288.8 a game; touches 376.8; front-court touches 209.2; time of possession 16.2 min a game; 2.59 s and 2.31 dribbles per touch.
- Drives (a touch starting 20+ ft from the rim, dribbled to within 10 ft, fast breaks excluded) 66.4 a game; they end in a pass 43.7%, a shot (27.2 FGA, 50.1% made), a turnover 6.1%, a foul 8.6%.
- Catch-and-shoot (jump shot from 10+ ft, held 2 s or less, no dribble) 28.1 FGA a game, 37.5% made, 26.5 of them threes (37.1%): 72% of all threes. Pull-up (jump shot from 10+ ft after a dribble) 21.0 FGA, 37.9%; 9.9 threes at 32.9%.
- Closest defender at the shot, share of FGA / made: 0-2 ft 12.2% / 49.1%; 2-4 ft 34.6% / 51.5%; 4-6 ft 28.2% / 45.0%; 6+ ft 24.2% / 43.2% (the open shots are mostly threes, so the plain FG% falls with room; eFG rises: 49.9, 53.8, 54.8, 58.8%).
- Hustle: deflections 17.4 a game; contested shots 40.9; loose balls recovered 4.3; charges drawn 0.31; screen assists 7.3; box-outs 5.9.
- Transition (Synergy play type, the possession's finish tagged by a logger): 18.5% of possessions, 1.136 points a possession, 12.2% end in a turnover. Fast-break points 15.2 a game (NBA.com box).
- Defence at the rim: opponents shoot 63.6% on 23.1 attempts a game near a defender at the rim.
- Running: 17.6 miles a team-game, average speed 4.40 mph (4.72 on offence, 4.08 on defence).

### NCAA Division I men, 2025-26 season (through the final, 7 Apr 2026)
Source: teamrankings.com stat pages (?date=2026-04-07, column "2025" = the 2025-26 season), mean of all 365 teams, by `real-game/ncaa-avg.js`. Box-score counts, exact; possessions are TeamRankings' estimate.
- Possessions 70.5 a team per 40 minutes; 105.6 points per 100 possessions.
- Per game: FGA 58.2; steals 6.5; blocks 3.3; turnovers 11.6 (16.4 per 100 possessions); fouls 17.5; assists 13.6.
- eFG 51.3%; offensive rebound share 28.3%; FTA per FGA .350; threes 39.5% of FGA.
- Not found for NCAA: tracking numbers (passes, touches, drives, defender distance, catch-and-shoot), turnovers by kind, shot zones, possession length. My web search allowance ran out before I could look for these (see "What I did not check").

### EuroLeague 2025-26 regular season (FIBA rules)
Source: EuroLeague's own stats feed (feeds.incrowdsports.com, euroleague-feeds v3, season E2025, regular season, per game), 20 teams, 38 games each, by `real-game/euro-avg.js`. Box counts, exact; FIBA stat crews count steals and blocks more sparingly than the NBA's (a known difference, not measured here).
- Possessions, estimated as FGA + 0.44 FTA - ORB + TOV: 74.3 a game, 73.8 per 40 minutes; 116.0 points per 100 possessions.
- Per game: points 86.2; FGA 64.3 (2PA 37.8 at 55.5%, 3PA 26.6 at 36.0%); FTA 19.8 (0.31 per FGA); ORB 11.2, DRB 23.5 (ORB share 32.1%, the feed's own figure); assists 18.9; steals 6.4; blocks 2.5; turnovers 12.4 (16.8 per 100 possessions; 14.6% as turnovers / (FGA + 0.44 FTA + TOV)); fouls 21.0.
- eFG 54.9%; threes 41.3% of FGA.
- Not found for EuroLeague: tracking numbers, turnovers by kind, possession length, shot zones by distance.

### Things no source gave me
- How long the ball takes to get over half way: none found (the rules give a limit only: 8 s NBA and FIBA, 10 s NCAA).
- Passes and dribbles per possession are not published as such; I divide the NBA's per-game totals by its pace (computed, not measured).

## Our game: four 10-minute 5v5 games

**How.** `real-game/play.js SEED` plays one full-court 5v5 game headless on the unpacked game (commit 15955a0, the zip's name), with the game's own defaults: `fiveOn` 1, `fiveFree` 1, every bot IQ 100 (`oppIQ` 100), `explore` 0, fouls off (`foulsOn` false, src/tuning.js line 430), 10-minute clock, 24 s shot clock; the same loop as `mediator/checks/turnovers.js` (`fiveWatch`, `window.__demo.play`). It watches from outside: four game functions (`setState`, `rulesTouch`, `statsShotStart`, `statsCredit`) are wrapped so each still runs unchanged and a note is kept, and the state is read after every physics step (120 a second). Proof that watching changes nothing: seeds 1 to 4 played plain first (`real-game/dumplog.js`) gave the same scores and the same game length to the 1/120 s (40-51 in 646 s, 39-38 in 637 s, 37-31 in 647 s, 42-33 in 645 s). `real-game/analyse.js base` makes the tables. Seeds 1-4, about 95 s of computer time each.

**Definitions that differ from the leagues' own** (my choices, so the game's records can be read the leagues' way):
- A possession is the rules' own (`rules.box.poss`); its length is the game clock between one possession's start and the next.
- "Over half way": the first moment, after the possession starts, that the ball is in the attacking half (ball centre past the centre line). Possessions that start there (12%) are left out.
- Zones: a dunk's or layup's distance is the take-off spot (docs/headless-sim.md line 388 says the same), so most finishes fall at 3-10 ft, not 0-3 ft; read the rim and short zones together.
- Nearest defender: I measured the nearest of all five opponents at the release (centre to centre). The game's own `defDist` is the bound on-ball guard only (src/stats.js line 56, `def` is the bound guard); both are shown.
- Catch-and-shoot / pull-up: the NBA's definitions (jump shot from 10+ ft; no dribble and held 2 s or less / at least one dribble), applied to the shooter's touch.
- Drive: the NBA's (a touch starting 20+ ft from the rim, with a dribble, that gets within 10 ft); I did not take out fast breaks, but also show those starting in the front court.
- Deflection: the NBA counts a defender's hand on the ball. The game notes every defender touch but not whether it was a hand or the body, so I give the hand pokes off a dribble (the game's own count) and the touches on passes apart.
- "Quick possessions" (first shot or turnover within 8 s of the possession's start) stand in for transition; Synergy's transition is a logger's call, so this is a rough match only.

### ZBall headless 5v5, base: 4 games (seeds 1, 2, 3, 4), 40 game minutes, 295 possessions, 201 FGA; scores 40-51, 39-38, 37-31, 42-33

| Measure | Ours | per |
|---|---|---|
| Possessions per team per 10 game minutes | 36.9 |  |
| Sim seconds per game-clock second | 1.07 | the clock stops on dead balls |
| Points per 100 possessions | 105.4 |  |
| Possession length, game clock: mean / median s | 8.2 / 7.5 |  |
| Possession length, sim time: mean s | 8.7 |  |
| Ball over half way: mean / median s after the possession starts (sim time) | 5.3 / 4.8 | 217 possessions; 12.3% began in the front court |
| Ball over half way, game clock used: mean s | 5.0 |  |
| First shot, s of sim time after the possession start: median | 9.2 |  |
| FGA per 100 possessions | 68.1 |  |
| FG% / eFG% | 68.7% / 76.9% |  |
| Threes, share of FGA / made | 27.4% / 60.0% |  |
| FTA per FGA | 0.000 |  |
| Offensive rebound share | 31.5% | 17 of 54 rebounds |
| Turnovers per 100 possessions | 38.0 | steal 94, out 15, shot clock 0, other violations 3, offensive fouls 0 |
| Steals / blocks / fouls per 100 possessions | 31.9 / 5.4 / 0.0 |  |
| Defender touches on a live non-shot ball per 100 possessions (hands or body) | 100.7 | pokes off the dribble (hand) 67; on a pass 49, on a dribble or held ball 159, other loose 89 |
| Passes per possession (all / throw-ins left out) | 2.84 / 2.16 | 839 passes: caught by a team-mate 96.9%, taken by the other team 2.9%, other 0.2% |
| Touches per possession | 4.14 |  |
| Dribbles per possession / per touch | 9.20 / 2.22 |  |
| Seconds per touch (mean) | 1.54 |  |
| Seconds the ball is held per possession | 6.4 |  |
| Drives per 100 possessions (touch from 20+ ft, dribbled, reaching 10 ft) / those starting in the front court | 37.6 / 32.2 |  |
| Quick possessions (first shot or turnover within 8 s): share / points per possession | 32.5% / 1.20 | 96 possessions |

| Zones (basketball-reference cut; finishes at the take-off spot) | share of FGA | made | attempts | mean distance m | mean nearest defender m |
|---|---|---|---|---|---|
| 0-3 ft | 4.5% | 55.6% | 9 | 0.34 | 0.99 |
| 3-10 ft | 59.7% | 74.2% | 120 | 1.97 | 1.44 |
| 10-16 ft | 3.5% | 42.9% | 7 | 3.77 | 1.44 |
| 16 ft-3P | 5.0% | 80.0% | 10 | 6.10 | 2.03 |
| corner3 | 5.0% | 30.0% | 10 | 7.32 | 1.53 |
| above3 | 22.4% | 66.7% | 45 | 8.03 | 1.50 |

| Zones (pbpstats cut) | share of FGA | made | attempts | mean distance m | mean nearest defender m |
|---|---|---|---|---|---|
| rim (<4 ft) | 9.5% | 68.4% | 19 | 0.73 | 1.13 |
| short mid 4-14 ft | 57.2% | 72.2% | 115 | 2.11 | 1.46 |
| long mid 14 ft-3P | 6.0% | 75.0% | 12 | 5.85 | 1.85 |
| corner3 | 5.0% | 30.0% | 10 | 7.32 | 1.53 |
| above3 | 22.4% | 66.7% | 45 | 8.03 | 1.50 |

| Nearest defender, any of the five | share of FGA | made | attempts | mean distance m | mean nearest defender m |
|---|---|---|---|---|---|
| 2-4 ft | 53.7% | 50.9% | 108 | 3.51 | 0.81 |
| 4-6 ft | 19.4% | 87.2% | 39 | 4.38 | 1.51 |
| 6+ ft | 26.9% | 90.7% | 54 | 3.92 | 2.73 |

| The game's own defDist (the bound guard) | share of FGA | made | attempts | mean distance m | mean nearest defender m |
|---|---|---|---|---|---|
| 0-2 ft | 14.9% | 73.3% | 30 | 2.09 | 1.47 |
| 2-4 ft | 29.9% | 53.3% | 60 | 3.33 | 1.09 |
| 4-6 ft | 21.4% | 74.4% | 43 | 4.21 | 1.12 |
| 6+ ft | 33.8% | 76.5% | 68 | 4.67 | 2.00 |

| Shot kind | share of FGA | made | attempts | mean distance m | mean nearest defender m |
|---|---|---|---|---|---|
| jumper | 40.8% | 61.0% | 82 | 6.36 | 1.44 |
| dunk | 43.8% | 81.8% | 88 | 2.09 | 1.66 |
| layup | 14.4% | 55.2% | 29 | 1.74 | 0.99 |
| set | 1.0% | 0.0% | 2 | 2.15 | 0.63 |

| Jump shots from 10+ ft | attempts | made | threes | threes made |
|---|---|---|---|---|
| catch-and-shoot (no dribble, held 2 s or less) | 42 | 61.9% | 38 | 60.5% |
| pull-up (a dribble first) | 26 | 65.4% | 17 | 58.8% |
| held over 2 s, no dribble | 0 | - | 0 | - |

| Turnover kind | count | per 100 possessions |
|---|---|---|
| lost ball (dribble or hold), stolen | 77 | 26.1 |
| bad pass, stolen | 18 | 6.1 |
| bad pass, dead (out of bounds) | 8 | 2.7 |
| lost ball (dribble or hold), dead (out of bounds) | 5 | 1.7 |
| other: Shot, dead (out of bounds) | 4 | 1.4 |
| violation (5 s, shot clock, ...) | 3 | 1.0 |

| How the next possession began (= how this one ended) | count | share |
|---|---|---|
| the made basket | 139 | 47.1% |
| a steal | 94 | 31.9% |
| a defensive rebound | 37 | 12.5% |
| out of bounds | 18 | 6.1% |
| end of game | 4 | 1.4% |
| # seconds (throw-in) | 2 | 0.7% |
| throw-in | 1 | 0.3% |

Spread between the four games: possessions a team per 10 minutes 33.5 to 40.0; points per 100 possessions 96 to 118; turnovers per 100 possessions 35 to 43; steals 25 to 38. Threes: 11 of 11 in seed 1, 22 of 44 in the other three (so "60%" is 33 of 55, 95% margin about ±13 points; without seed 1, 50%).

### The same with fouls on (a sanity check only, CJ's A19)
`real-game/play.js SEED --fouls`, seeds 2-5 (seed 1 froze: at 411 s of play, game clock 4:16, a free throw was given and never taken; the game was still stuck at the 2,400 s limit). Full tables: `real-game/data/fouls-tables.md`. Headlines: 46.4 possessions a team per 10 minutes (the box counts more possessions with fouls); fouls 28.8 per 100 possessions (NBA 20.0, NCAA 24.9, EuroLeague 28.3); free-throw attempts 0.66 per FGA (NBA 0.26, NCAA 0.35, EuroLeague 0.31): CJ already calls doubled free throws a bug (DECISIONS.md, 17 Dec 11:43); offensive fouls 3.8 per 100 possessions (NBA 1.5 with charges); steals 30.2 and turnovers 38.8 per 100, the same as with fouls off; FG% 66.5%, threes 50%.

## Side by side

Real numbers from the sources above (2025-26 seasons); "ours" from the four fouls-off games. Per 10 minutes means per team per 10 minutes of game clock (real per-game numbers times 10/48 for the NBA, 10/40 for NCAA and EuroLeague). "How far" is ours against the NBA. The last column is my judgement of what a player would notice, from the size of the gap and how often it comes up; I did not watch or play, so it is a guess.

| Measure | NBA | NCAA men | EuroLeague | Ours | How far | Would a player feel it? |
|---|---|---|---|---|---|---|
| Possessions per 10 min | 20.7 | 17.6 | 18.4 | 36.9 (33.5-40.0 by game) | 1.8x | Yes: the whole game is end to end |
| Points per 10 min | 24.1 | 18.6 | 21.4 | 38.9 | 1.6x | Yes, on the scoreboard |
| Points per 100 possessions | 115.8 | 105.6 | 116.0 | 105.4 | 0.91x | Hardly |
| Possession length, s of game clock | 14.5 | none found | none found | 8.2 (median 7.5) | 0.57x | Yes |
| Ball over half way, s | none found (limit 8 s) | none found (limit 10 s) | none found (limit 8 s) | 5.3 (median 4.8) | - | Can't say |
| FGA per 100 possessions | 89.6 | 82.6 | 86.6 | 68.1 | 0.76x | A little (more trips end without a shot) |
| FG% | 47.1% | not fetched | 47.5% | 68.7% (±6) | +22 points | Yes |
| eFG% | 54.6% | 51.3% | 54.9% | 76.9% | +22 points | Yes |
| Threes, share of FGA | 41.5% | 39.5% | 41.3% | 27.4% | 0.66x | Yes |
| Three-point % | 36.0% | not fetched | 36.0% | 60.0% (33 of 55, ±13; 50% without seed 1) | +24 points | Yes |
| Inside 14 ft (pbpstats cut): share / made | 50.7% / 57.0% | none found | none found | 66.7% / 71.6% | more and better | Yes: most points are dunks |
| Long mid-range: share / made | 7.5% / 41.2% | none found | none found | 6.0% / 75% (12 shots) | too few to say | - |
| Corner three: share / made | 10.7% / 38.7% | none found | none found | 5.0% / 30% (10 shots) | half as many | Maybe |
| Above-the-break three: share / made | 31.1% / 34.5% | none found | none found | 22.4% / 66.7% (45 shots) | | Yes |
| Nearest defender 0-2 ft: share / made | 12.2% / 49.1% | none found | none found | 0% (none) | missing | Maybe |
| 2-4 ft | 34.6% / 51.5% | | | 53.7% / 50.9% | about right | - |
| 4-6 ft | 28.2% / 45.0% | | | 19.4% / 87.2% | +42 points | Yes |
| 6+ ft | 24.2% / 43.2% | | | 26.9% / 90.7% | +48 points | Yes |
| Catch-and-shoot FGA per 100 / made | 28.0 / 37.5% | none found | none found | 14.2 / 61.9% | half as many, far more made | Yes |
| Pull-up FGA per 100 / made | 20.9 / 37.9% | none found | none found | 8.8 / 65.4% | | Yes |
| Catch-and-shoot share of threes | 72% | none found | none found | 69% | about right | - |
| Turnovers per 100 possessions | 14.5 | 16.4 | 16.8 | 38.0 (35-43 by game) | 2.6x | Yes |
| - bad pass | 6.8 | none found | none found | 8.8 | 1.3x | Hardly |
| - lost ball (off a dribble or held ball) | 4.2 | | | 27.8 | 6.7x | Yes: this is the gap |
| - out of bounds, all kinds | 2.9 | | | 5.1 | 1.7x | A little |
| - travel | 0.5 | | | 0 (never called) | | - |
| - offensive foul | 1.5 | | | 0 (fouls off); 3.8 with fouls on | | - |
| - shot clock and other violations | about 1.5 (not split) | | | 1.0 | | - |
| Share of turnovers that are steals | 58% | none found | none found | 84% | | Yes |
| Steals per 100 possessions | 8.4 | 9.2 | 8.6 | 31.9 (±5) | 3.8x | Yes |
| Deflections per 100 possessions | 17.4 | none found | none found | about 39 (hand pokes 22.7, touches on passes 16.6, hand or body) | about 2x | Probably |
| Blocks per 100 possessions | 4.8 | 4.7 | 3.4 | 5.4 | about right | - |
| Offensive rebound share | 26.0% | 28.3% | 32.1% | 31.5% (17 of 54, ±12) | about right, tiny sample | - |
| FTA per FGA | 0.26 | 0.35 | 0.31 | 0 (fouls off); 0.66 with fouls on | 2.5x with fouls on | With fouls on |
| Fouls per 100 possessions | 20.0 | 24.9 | 28.3 | 0; 28.8 with fouls on | 1.4x | With fouls on |
| Passes per possession | 2.88 (computed) | none found | none found | 2.84 (2.16 without throw-ins) | about right | - |
| Touches per possession | 3.76 (computed) | | | 4.14 | about right | - |
| Dribbles per touch | 2.31 | | | 2.22 | about right | - |
| Seconds per touch | 2.59 | | | 1.54 | 0.6x | Yes: everyone acts at once |
| Seconds the ball is held per possession | 9.7 (computed) | | | 6.4 | 0.66x | |
| Drives per 100 possessions | 66.2 | none found | none found | 37.6 (32.2 from the front court) | 0.57x | Maybe |
| Transition: share / points per possession | 18.5% / 1.14 (Synergy) | none found | none found | 32.5% / 1.20 (quick possessions, a rough match) | more | Yes, with the pace |

Margins (±) are rough 95% binomial margins on the shots or possessions counted. "Computed" means I divided the NBA's per-game totals by its pace.

## What I did not check
- I did not watch any game or look at a picture: every "feel" above is a guess from the numbers.
- NCAA and EuroLeague have box scores only here. I looked for nothing beyond what I fetched for them (tracking, turnover kinds, shot zones, possession length): the shared web-search allowance ran out early in this run, and I did not try other sites by hand. NCAA FG% and 3P% were not fetched (TeamRankings has them; I fetched eFG instead).
- How long real teams take to cross half way: one search found no number; a FiveThirtyEight article on it now redirects away and I could not read it.
- pbpstats lists "Offensive Fouls" and "Charge Fouls" apart; I took them as separate kinds, not checked.
- Whether NBA.com's passes and touches count throw-ins: not checked; I give ours both ways.
- Defender touches: the game does not say whether a touch was a hand or the body, so the deflection figure is an upper bound for hands.
- Four games is small: anything with fewer than about 30 shots (corner threes, long twos) is not a finding.
- Bot builds: both teams are the game's default kits; other builds, other IQs, `explore` above 0 and half-court games not tried.
- The fouls-on seed 1 freeze: seen once, not chased.

## Files
- Scripts: `real-game/play.js` (one game, watched), `real-game/analyse.js` (the tables), `real-game/dumplog.js` (a plain game with its log, used for the no-change check), `real-game/nba-fetch.sh` and `real-game/nba-avg.js` (NBA.com tracking), `real-game/euro-avg.js`, `real-game/ncaa-avg.js`.
- Data: `real-game/data/` (each game's record, `base-tables.md`, `fouls-tables.md`, `*-summary.json`), `real-game/nba/`, `real-game/euro/`, `real-game/ncaa/` (the fetched pages, kept as fetched), `real-game/nba/pbp_team.json` (pbpstats).
