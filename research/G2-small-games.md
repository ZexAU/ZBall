In our half-court 1v1 and 2v2, nearly half of all shots are threes let go half a second after the check ball, and only a quarter go in.
Our full-court 1v1 is mostly the scored-on player dribbling the length and dunking: 71% of shots are dunks, 80% go in, even with the defender within arm's length.
Our small games score far more than real small games: 1.15 to 1.41 points a possession, about twice as many possessions a minute of play as FIBA 3x3, and threes go in twice as often.
2v2 half court is two 1v1s: one pass every four possessions and one player takes 81% of his team's shots; real 3x3 passes more than once a possession and mostly uses two or three players.
With fouls on, half-court games become free-throw games (about 27 fouls a team, mostly on loose balls at rebounds), and one full-court 1v1 game froze with a bot holding a free throw for good.

# G2: What a game of 1v1, 2v2 and 3x3 looks like

## What was done

- Real side: a web search for FIBA 3x3 official numbers and research, and for anything measured in 1v1 and 2v2 (a helper did the wide search; I re-read two of the main sources myself, marked "checked").
- Our side: bot-against-bot games in the headless game on the unpacked copy (commit 15955a0 zip), 1v1 and 2v2, half and full court, four 10-minute games each with the game's defaults (IQ 100, `explore` 0, fouls off as on main), plus two each with fouls on. Scripts: `small-games/play.js`, `small-games/summarize.js`.

## Real small games: what is measured

### FIBA 3x3 rules (they shape every number)
Source: FIBA "Official 3x3 Basketball Rules, short version" (English), copy at frbaschet.ro (Romanian federation) — https://frbaschet.ro/public/storage/pages/Regulamente/05.2-Regulamentul%20Oficial%20al%20Jocului%20de%20Baschet%203x3%20(versiunea%20scurta%20-%20limba%20engleza).pdf . Version date not found in the text (helper's reading; not re-checked by me).
- Court 15 m wide by 11 m deep, one basket; arc 6.75 m. 3 on court a side.
- Inside the arc 1 point, behind it 2, free throw 1.
- One 10-minute period, clock stops on dead balls; first to 21 wins early ("sudden death").
- 12-second shot clock.
- After a make: the team scored on restarts from under the basket, dribbling or passing out behind the arc (no check ball). After a defensive rebound, steal or block the ball must go behind the arc. An offensive rebound may be put back at once. Check ball behind the arc after every other dead ball.
- Fouls: penalty from the 7th team foul (2 free throws), from the 10th 2 free throws plus the ball; no foul-outs.

### FIBA 3x3 game numbers

| Number | Value | Who, how many | Source | How sure |
|---|---|---|---|---|
| Possessions a team a game | winners 31.9, losers 29.8 | 2017 World Cup men, 8 knockout games | Conte et al. 2019, Biology of Sport 36(2):149-154, https://pmc.ncbi.nlm.nih.gov/articles/PMC6561230 | peer-reviewed; checked |
| Points a possession | winners 0.56, losers 0.47 | same | same | checked |
| Field goal attempts a team a game | 29.4 / 27.9 | same | same | checked |
| Field goal % | 40.6 / 37.6 | same | same | checked |
| 2-point (outside arc) attempts | 12.1 / 10.3 (about 40% of attempts, my arithmetic) | same | same | checked |
| 2-point % | 19.1 / 25.1 | same | same | checked |
| Free throw attempts a team | 5.3 / 2.5 | same | same | checked |
| Offensive / defensive rebounds | 3.5 / 8.8 (winners), 5.8 / 11.4 (losers) | same | same | checked |
| Turnovers a team a game | 3.9 / 6.6 | same | same | checked |
| Assists | 5.1 / 3.6 | same | same | checked |
| Possessions a game | 30 to 40 | review of 13 studies | Sansone, Conte, Tessitore, Rampinini, Ferioli, systematic review of official 3x3 games (accepted manuscript, UTS repository: https://opus.lib.uts.edu.au/bitstream/10453/172582/2/Clean_Manuscript_Review%203x3%20basketball_Revision_1_25_05%5b73%5d.pdf) | peer-reviewed review; checked |
| Possession length | mean 5.4 to 6.2 s; scoring possessions mostly under 8 s; about 8 possessions a minute of live time | same | same | checked |
| Game length | about 15 min of clock time, about 1:1 live to stopped | same | same | checked |
| Shots inside / outside the arc | inside 54.6% (men), 57.0% (women); outside 37.4%, 31.9%; free throws 8.1%, 11.4% of shots | 2019 World Cup (one study) | same | checked |
| FG% / 2-point % | 39 to 50% / 19 to 25% | two studies | same | checked |
| Free throws | 1.3 a team a game (one study) | | same | checked |
| Offensive rebounds | teams get about 50% of the possible offensive rebounds, 81% of defensive | Willberg et al. (one study) | same | checked |
| Turnovers | 3.9 to 6.6 a team a game; men 4.4, women 6.2 | | same | checked |
| Blocks | about 1 a game | one study | same | checked |
| Passes | 1.35 a possession | Willberg et al. | same | checked |
| Ball in a player's hands | 12% of live time | | same | checked |
| Who is involved | set plays: 1 player (isolation) 15 to 18%, 2 players 47%, 3 players 36%; on-ball screens 15 to 17% (5v5: 35 to 40%) | Ortega et al., 2017 World Cup | same | checked |
| Live-ball starts | 72.4% of possessions start from a live ball, 27.6% dead ball | Ortega et al. | same | checked |
| Intensity | 24% of live time high intensity (5v5 about 9%) | | same | checked |
| Olympic 3x3, Tokyo 2020 | 68 games; 18 decided by 2 points or less; fastest game 6:25 of clock | | FIBA news page: https://www.fiba.basketball/en/news/olympics-3x3-2020-news-stats-that-defined-3x3-s-spectacular-olympic-debut | official article; helper's reading |
| World Tour 2019 | best team 19.5 points a game; fastest game 5:31 | | https://www.fiba.basketball/en/news/the-most-amazing-stats-of-fiba-3x3-world-tour-2019 | official article; helper's reading |

None found: the share of 3x3 games that end at 21 before the clock; shot-clock violations a game; a season-wide FIBA total of 1- and 2-point shooting; drives a game; steals a game (the FIBA stats sites returned errors).

### 1v1 and 2v2
- **1v1, a girls' drill study** (Clemente et al. 2021, Kinesiology 53(1):28-36, https://hrcak.srce.hr/file/371682; 10 girls about 14 years old; 1v1 on 15 x 6 m, 1-minute bouts): about 2.7 shots and 1.5 rebounds a player a minute in 1v1; shots a minute fall 43% from 1v1 to 2v2 and 52% from 1v1 to 5v5 (the text says so; the table came through garbled). Helper's reading; small sample; youth.
- **Unrivaled 1-on-1 tournament 2025** (WNBA players, 30-player bracket; Wikipedia only, https://en.wikipedia.org/wiki/2025_Unrivaled_1_on_1_Tournament): to 11 points or 10 minutes, make-it-take-it, 7-second shot clock. Scores like 12-2, 12-4, 11-2. Single secondary source; no shot or turnover stats.
- **1v1 rules elsewhere, no stats**: college intramurals to 11 with 1s and 2s, ball changes after a make (Xavier); Jordan "The One" to 23 or 8 minutes, 2s and 3s, 9-second shot clock (search snippet only).
- **2v2 full court, youth** (Conte et al. 2017, Sports 5(1):3, https://www.mdpi.com/2075-4663/5/1/3; 12 Italian under-15 boys, 3 x 4-minute bouts): per bout 2v2 against 4v4: dribbles 22.2 vs 13.5, passes 21.4 vs 19.2, shots 16.7 vs 5.6, rebounds 7.4 vs 3.1, turnovers 2.3 vs 2.1, steals 0.9 vs 0.9. Not stated whether a player or a team. Helper's reading.
- **2v2 elite juniors** (Klusemann et al. 2012, J Sports Sci 30(14):1463-71; 16 players 15-19, abstract only): about 60% more technical actions in 2v2 than 4v4, and about 20% more on a half court than a full one.
- None found: any 1v1 or 2v2 numbers for adults in games (points a possession, shot mix, turnovers), from any streetball event or pickup data.

## Our small games: what was played

- **How**: `node small-games/play.js <1|2> <half|full> <seed> [on]` on the unpacked game (zip of commit 15955a0, read only). It starts the game the way `mediator/checks/speed-on-role-change.js` does (Players 1v1 or 2v2, Watch bots: a bot on every player), plays to the final horn and saves the box, every shot, every possession, the ball ten times a second and the session log. `small-games/summarize.js` counts. Seeds 1 to 4, 10-minute game clock, 24-second shot clock, bots at IQ 100 (read back from each bot: spec 100), `explore` 0, fouls off (main's default, `src/tuning.js` 430). Two more games of each with fouls on.
- **Our rules are not 3x3's** (`docs/rules.md`, Half court and Scoring): baskets are worth 2 and 3, not 1 and 2; the shot clock is 24 s, not 12; no game ends at 21; in half court there is a **check ball at the top of the key after every make, turnover and violation** (3x3: only after dead balls; after a make the ball is taken out from under the basket); the game clock runs after makes and checks except in the last 2:00.
- **What I counted, and how**: "per team" means per team per 10-minute game. Possession length is from one possession's start to the next, clock running or not. "Over half way" (full court) is from the start of a possession that begins in the team's own half until the ball is first over the centre line. Nearest defender is centre to centre at the release, any opponent (taken from the on-ball defender's distance the game records when my reading missed the release: mostly dunks). Catch-and-shoot / pull-up as the NBA splits them: jump shots from 3.05 m out; catch-and-shoot = the last time the ball was gained was a caught pass and no dribble since; pull-up = at least one dribble. "Transition" = a possession that starts on a defensive rebound or steal and gets a shot off within 6 s (my line; there is no official one). Drives are the bots' choices to drive (their own tally), not drives as a scout would count them.
- **What I did not do**: watch any game on screen; everything here is counted. Fouls-on games are two seeds each, so their numbers are rough.

### Side by side (four 10-minute games each, fouls off)

| | 3x3 real (FIBA, men, top level) | 1v1 half | 1v1 full | 2v2 half | 2v2 full |
|---|---|---|---|---|---|
| Final scores | about 17-18 points a team (1s and 2s) | 49-95, 73-92, 75-83, 69-106 | 59-68, 65-66, 75-64, 58-72 | 72-87, 91-91, 97-78, 65-78 | 52-44, 55-54, 55-51, 40-27 |
| Possessions a team | 30 to 32 | 62 | 47 | 61 | 41 |
| Possession length | 5.4-6.2 s (live time); about 8 a minute of live time, both teams | 5.2 s (4.0 s of live time) | 7.2 s | 5.3 s | 8.0 s |
| Over half way | none (one basket) | none | 4.7 s | none | 5.5 s |
| Points a possession | 0.47-0.56 in 1s and 2s | 1.29 | 1.41 | 1.36 | 1.15 |
| Field goal attempts a team | 28-29 | 70 | 44 | 66 | 31 |
| FG% | 39-41% | 45% | 74% | 46% | 63% |
| Shots from behind the arc | 37-40% of attempts | 63% | 3% | 77% | 36% |
| % behind the arc | 19-25% | 38% | 56% (9 shots) | 43% | 67% |
| % inside the arc | about 50% (my arithmetic from Conte 2019) | 57% | 75% | 55% | 61% |
| Dunks | none found as a rate (2019 World Tour leader: 15 in a season) | 12% of shots, 81% in | 71% of shots, 80% in | 9%, 52% | 40%, 64% |
| Turnovers | 3.9-6.6 a team (about 14% of possessions, my arithmetic: 4.4 / 31) | 5.0 (8%) | 7.0 (15%) | 4.3 (7%) | 11.3 (27%) |
| Steals a team | none found | 1.6 | 5.0 | 2.1 | 8.6 |
| Blocks | about 1 a game (both teams) | 3.3 a team | 6.1 a team | 2.5 a team | 3.8 a team |
| Offensive rebounds, share of own misses | about 50% (Willberg); 27-33% box-score form (Conte) | 35% | 29% | 29% | 14% |
| Free throws a shot | 0.12 (winners), 0.07 (losers) FTA/FGA | 0 (fouls off) | 0 | 0 | 0 |
| Passes a possession | 1.35 | none | none | 0.23 | 1.86 |
| Dribbles a possession | none found | 2.9 | 8.2 | 2.7 | 8.1 |
| Who shoots | set plays with all 3 involved 36%, isolations 15-18% | one man | one man | the top shooter of a team takes 81% | 61% |

Sources for the real column: Conte et al. 2019 and the Sansone et al. review (see above). The 3x3 numbers are for 3 a side on a 15 x 11 m half court with a 12-second clock, so they are the nearest real thing, not the same game.

### What a half-court small game of ours is

- **The most common shot is a three straight off the check ball.** In 1v1 half, 256 of 562 shots (46%) were threes taken about 0.5 s after the check, no dribble; 23% went in (the shot model's own chance for them averaged 28%; meter: 156 green, 40 early, 60 late; contest 0.65 on average). In 2v2 half, the same: 256 of 529, 27% in. The defender starts 1.30 m away at every check (log: "Holding the ball: 5 s count starts, the defender 1.30 m away"). Watched in the log, not on screen: 1v1 half seed 2 at 56.57 s, the bot scores shoot 1.32 (its make estimate 0.40) over drive 0.25 and lets it go 0.4 s after the check.
- **After a miss**: 39% of half-court possessions start on a defensive rebound. The rebounder clears to the arc and shoots soon: 81% (1v1) and 77% (2v2) of those possessions get a shot off within 6 s, and they score about 2 points each — more than any other kind of possession (1.80 and 1.70 a possession overall). Threes after a dribble off a rebound go in 72-76%.
- **2v2 half court barely passes**: 0.23 passes a possession; one player of each team takes 81% of the shots. In 3x3, 1.35 passes a possession and isolations are only 15-18% of set plays.
- **Possessions are fast**: about 15 possessions a minute of live time (both teams), against about 8 in 3x3.
- **Turnovers are few** (7-8% of possessions); steals come from the dribble only: poked (5 in 1v1, 9 in 2v2 over four games) or bounced off a body (8, 8). Out of bounds is the most common turnover.

### What a full-court small game of ours is

- **1v1 full court is a dunk contest down the floor.** 71% of shots are dunks, 80% go in; 74% of all shots go in, including 93% of the 139 shots taken with the defender within 0.6 m. The scored-on player picks the ball up under the basket, dribbles the length (over half way in 4.7 s, about 8 dribbles a possession) and finishes. Threes: 3% of shots.
- **2v2 full court turns the ball over most**: 27% of possessions; 8.6 steals a team a game, from pokes (24 over four games), dribbles off a body (31) and passes picked off (14). It is the only one of our four that passes like 3x3 (1.86 a possession), and catch-and-shoot and pull-up jumpers are about even (54 and 55, 70% and 64% in). Dunks 40% of shots. Offensive rebounds only 14% of misses.

### Fouls on (two games each; main has them off)

| | 1v1 half | 1v1 full | 2v2 half | 2v2 full |
|---|---|---|---|---|
| Scores | 146-139, 134-139 | 48-64 (stuck, see below), 69-67 | 121-133, 127-111 | 61-44, 56-67 |
| Personal fouls a team | 27.5 | 8.3 | 26.8 | 18.0 |
| Free throws a field goal attempt | 0.55 | 0.20 | 0.54 | 0.96 |
| Points a possession | 1.78 | 1.49 | 1.59 | 1.36 |
| Offensive rebounds, share | 50% | 13% | 37% | 20% |

- In half court most fouls are **loose-ball fouls**: 39 and 38 a game in 1v1 (seeds 1, 2), 42 and 31 in 2v2, against 8-11 shooting fouls. Every team is in the bonus early, so a loose-ball foul gives 2 free throws. Real 3x3: 1.3 free throws a team a game (one study) to 5.3 (Conte winners).
- **A game that never ended**: 1v1 full court, fouls on, seed 1: at 676.72 s (game clock still running) red was given the ball for a free throw at -8.20, 0.00 after a loose-ball foul and held it; the game stayed in the free throw (`phase ft`, ball held at -8.64, 0) until my 3600 s cap. The log ends there ("SHOT Apex 1.25 m", no shot). Replay: `node small-games/play.js 1 full 1 on`. Not checked: whether it happens with other seeds or in 5v5.

### For reference: our 5v5 on the same build (two games only)
Two 10-minute 5v5 games, seeds 1 and 2, the same script (`play.js 5 full <seed>`), `explore` 0, fouls off. G1 plays four and compares them with the NBA, NCAA and FIBA; these two are only to set the small games beside our own 5v5. Scores 40-51 and 39-38; 39 possessions a team; 1.07 points a possession; turnovers 39% of possessions (13 steals a team); dunks 50% of shots, 82% in; FG% 73%; threes 25% of shots; 2.6 passes a possession; a team's top shooter takes 33% of its shots.

## What differs from 5v5 in kind, not only in amount

1. **The restart makes the shot (rules).** Our half court gives the ball back with a check at the top after every make, with the defender 1.30 m off. That spot is behind the arc, so the bots' favourite shot is a three on the spot, 0.5 s after the check (46-48% of all half-court shots). 5v5 has no check; real 3x3 checks only after dead balls (7.6 a game, one study) and after a make the ball comes out from under the basket. In full-court 1v1 the opposite: the scored-on player takes the ball out himself with nobody to pass to, so every possession is a run the length of the floor at a defender who is running back, and it ends at the rim.
2. **Nobody helps (spacing).** In 1v1 there is no second defender, so there is nobody to pass to, nobody to rotate and nothing to read but one body. Steals can only come off the dribble (pokes and dribbles off a body), so the half-court 1v1 turns the ball over 8% of the time against 39% in our 5v5. Shot-clock violations: none in any of the 24 small games (24 s is long for a game where the median possession is under 5 s).
3. **Who shoots.** 1v1: one man takes every shot. 2v2 half: the top shooter of a team takes 81% of its shots, and the bots pass once every four possessions. 2v2 full: 61%, and 1.86 passes a possession. Our 5v5: 33%. In real 3x3, plays that involve all three are 36% and isolations only 15-18%.
4. **Rebounds near the basket decide more.** Half court: 24 defensive rebounds a team a game against 4 in our 5v5, and the possession after one is the best a team gets (about 2 points when the shot comes in 6 s). With fouls on, that rebounding becomes the foul count (loose-ball fouls, above). Real 3x3 offensive rebounding (about half of possible offensive rebounds in one study) is far above 5v5's; ours is 29-35% in half court and 14% in 2v2 full.
5. **The points are 2 and 3, not 1 and 2, and no game ends at 21.** So "how far ahead" and "is a three worth it" are not the 3x3 question: in 3x3 an outside shot is worth twice an inside one and goes in 19-25%; in ours a three is worth 1.5 of a two and goes in 38-43% in half court.

A note against the standing rules, for CJ to weigh (not a proposal): every jump shot in these games is decided by a make roll after the meter (log lines like "Chance (three from 7.2 m): ... = 22% | roll 0.23: MISS", e.g. 1v1 half seed 2 at 57.54 s). `docs/design-principles.md` section 9 says "Prefer physical, visible counters over hidden odds", and DECISIONS already took the roll out of dunks ("No make roll for dunks", M49/M50). Jump shots still have one on this build.

## The table: real, ours, how far apart, and what a player would feel

"Ours" is the half-court game unless it says full. Real is FIBA 3x3 (men, top level) unless it says otherwise; there are no adult game numbers for 1v1 or 2v2.

| Number | Real (source) | Ours | How far apart | Would a player feel it? |
|---|---|---|---|---|
| Possessions a minute of live play, both teams | about 8 (3x3 review) | about 15 (1v1 and 2v2 half) | about 2x | Yes: the ball changes hands every few seconds |
| Possession length | 5.4-6.2 s live (3x3) | 4.0 s live, 5.2 s with stops (half); 7.2-8.0 s (full) | half court a bit shorter; full court longer | Little |
| Points a possession | 0.47-0.56 in 1s and 2s (Conte 2019); about 0.8 on our scale from field goals alone (my arithmetic) | 1.29-1.36 (half), 1.15-1.41 (full) | well above, even scaled | Yes: most possessions score |
| Field goal % | 39-41% (3x3) | 45-46% half, 63-74% full | half court close; full court far above | Full court yes: almost everything goes in |
| Share of shots from outside | 37-40% (3x3) | 63% (1v1 half), 77% (2v2 half), 3% (1v1 full), 36% (2v2 full) | half court about 2x; 1v1 full almost none | Yes: half court is a shooting game, 1v1 full a dunking game |
| % from outside | 19-25% (3x3, from 6.75 m) | 38-43% half | about 2x | Yes |
| Shots straight off a check | none found | 46-48% of half-court shots, 23-27% in | no real number | Yes: the same shot again and again |
| Dunks | none found as a rate | 9-12% half, 40-71% full | no real number | Yes in full court |
| Turnovers | about 14% of possessions (3x3) | 7-8% half, 15% (1v1 full), 27% (2v2 full) | half court half as many; 2v2 full 2x | 2v2 full: yes |
| Steals | none found (3x3); 2v2 youth drill 0.9 a bout (Conte 2017) | 1.6-2.1 a team (half), 5-8.6 (full) | no adult real number | Unknown |
| Blocks | about 1 a game, both teams (3x3) | 2.5-3.3 a team (half), 3.8-6.1 (full) | 5-12x | Probably: shots stuffed often |
| Offensive rebounds, share of misses | about 50% (Willberg, 3x3); 27-33% (Conte, box form) | 29-35% half, 14-29% full | within the box-form range | Little |
| Free throws a shot | 0.07-0.12 (Conte 2019) | 0 fouls off; 0.54-0.55 half court with fouls on | fouls on: about 5x | Yes with fouls on: a free-throw game |
| Passes a possession | 1.35 (3x3) | 0 (1v1), 0.23 (2v2 half), 1.86 (2v2 full) | 2v2 half far below | Yes: 2v2 half court is two 1v1s |
| Shots a player a minute, 1v1 | 2.7 (Clemente 2021, girls about 14, 1-minute bouts on 15 x 6 m) | about 7 a player a minute of game clock (70 a team in 10 min) | not the same setting | Unknown |

## What is left, and what I did not check
- Not watched on screen at all; every finding is counted from the headless game.
- Four games a setting is a small sample: the scores of 1v1 half swing from 49-95 to 75-83.
- Fouls-on: two games each; the frozen free throw seen once (1v1 full, seed 1).
- Real side: no adult 1v1 or 2v2 game numbers were found; the FIBA 3x3 statistics site refused the helper's requests (403/404), so no season totals; the share of 3x3 games ending at 21 was not found.
- Some real numbers are the helper's reading only (marked); Conte 2019 and the Sansone review were re-read by me.
