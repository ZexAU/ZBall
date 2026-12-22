# I12: Is there a hot hand, a clutch player, a man who keeps his nerve?

**For CJ, in five lines**
1. The hot hand is real but small in games: about 2 points better on a free throw after a make, and about nothing on NBA field goals once you count how hard the next shot was; the part that is big is what players *do* when they feel hot: they shoot more, from further, against tighter defence.
2. Choking is real and the better-measured of the two: NBA free throws fall about 3 points in the last 30 seconds of a tight game (5 to 10 points when trailing by one or two in the last seconds), and it hits poor shooters and home players hardest; a "clutch player" who gets *better* has not been shown.
3. In a body and a head it looks like this: under pressure the shooter's last look at the rim gets about a third shorter, he is more likely to break his usual routine, and when rushed his release spreads more; his movement does not get slower.
4. Today ZBall has none of it: bot steadiness (composure) is the same in the first minute and the last, there is no streak or clock term anywhere in shooting, and in 120 bot games the jump shots run in streaks exactly as often as chance says. People already bring their own nerves, through their own thumb on the meter.
5. My recommendation, your choice: give bots a "heat check" (after makes they believe they are better and take harder shots) and let their release spread widen when the stakes are high, both with sliders at zero until you have watched them; do not add any make-chance bonus for a streak, the clock or a crowd, because in this game that would be a dice roll in disguise.

---

## How to read this
- I read papers and pages (text only) and the game's code at 15955a0, and ran the game headless. I played nothing by hand: nothing here says how anything **looks or feels**; the game results are counts.
- Each number carries its source, who was measured and how many. **[guess]** marks my own reasoning. Paraphrase, no long quotes.
- Scripts are in `nerve/` (listed at the end), each with the command and its output.

## 1. What the game does today (file and line, unpacked 15955a0)
- **Jump shots are a roll.** `src/shooting.js:270`: `const roll = Math.random(), made = roll < ch.p;` The chance `ch.p` comes from `makeChance` (`src/shotmodel.js:111-126`): range, rating, meter timing (green or not), contest and drift, then tiredness (`src/shooting.js:269`, `fatMul`). Layups the same (`src/finishing.js:541`). Dunks are decided by physics (DECISIONS line 145, "No make roll for dunks"). **Nothing in the chance reads the clock, the score, the crowd or earlier makes.** (I searched `src/` for clutch, nerve, pressure, streak, scoreDiff: nothing that touches a shot.)
- **The only streak in the game is a call-out.** `src/scoring.js:26` counts makes in a row, `src/fx.js:498` shows "N STRAIGHT" on screen; it changes nothing.
- **Bot composure exists, and is constant.** `src/botiq.js:105`: `execSd(sd) { return sd * (1 + P.iqTiming * this.g.composure); }`: a low-composure bot releases further from the green's centre, `P.iqTiming` 1.8 (`src/tuning.js:381`). It is drawn per shot with a Gaussian (`src/bot.js:184`, used at `bot.js:310, 1265, 1363`) and the same in every situation: a bot does not choke and does not heat up. `docs/bot-iq.md:75`: home bot shot 23% on Rookie, 29% on Pro, 42% on Hall of Fame in 12 games each, from composure and the rest of IQ.
- **A person's timing is their own.** The meter is the player's hold (`src/shooting.js:99-102`, `gradeMeter` at 136): a person who is nervous in the last seconds already lands fewer greens. Nothing the game adds is needed for people to choke; something would be needed for bots to.
- **The green already shrinks visibly with a defender.** `src/shooting.js:106-107`, `greenWindow` at `src/shotmodel.js:128-132`: "a contest shrinks it (live, so the green visibly tightens as a defender closes out)". A pressure effect could use the same visible channel (section 6).
- The shooting doc names "hot streaks" as a later variable to stack in the same way (`docs/shooting-stats.md:250`). Section 7 says why that stacking would be dice here.
- The rules this leans on: `docs/design-principles.md` section 9, "Inputs are respected: counters, not dice": "Prefer physical, visible counters over hidden odds"; "Ratings scale what a body can do, they don't replace the input".

## 2. The hot hand: does it exist, and how big

| Study | Who, how many | Result | How sure |
|---|---|---|---|
| Gilovich, Vallone, Tversky 1985 (as summarised by Miller and Sanjurjo) | 76ers field goals, Celtics free throws, 26 Cornell players x 100 shots | No hot hand: hit rate after streaks of hits not higher than after misses | The method is biased (next row) |
| Miller and Sanjurjo 2018, *Econometrica* 86(6) | Re-analysis of the Cornell 26 x 100 | The way GVT averaged per shooter is biased down by about **8 points** for 100 shots, k=3, p=0.5 (my simulation: **-7.89**, `nerve/ms-bias.out.txt`). Corrected, the Cornell difference goes from +3 to **+13 points** (SE 4.7, p<.01); 19 of 25 lean hot, 5 individually significant | Strong on the bias (it is maths); the +13 is from one small controlled study |
| Ritzwoller and Romano 2021 (arXiv 1908.01406) | Power of the tests | GVT-size data "lack adequate power" against small streak effects; much bigger data needed | Strong (maths) |
| Lantis and Nesson 2021, *J. Sports Econ.* 22(6) (NBER w26510) | NBA play-by-play about 2005 to 2017: **516,699 free throws, 2,074,501 field goals** | Free throws: **+2.1 points** after a make (2.4 without first FTs of a set), about **+4.5** after 3 or 4 makes. Field goals: **about 0** once the previous shots' difficulty is controlled; after 3 or 4 makes **-0.5 to -0.6** | Strong: huge sample, many checks |
| Bocskocsky, Ezekowitz, Stein 2014 (MIT Sloan, "Heat Check") | NBA 2012-13 SportVU tracking, 15 arenas, about 83,000 shots | After difficulty: one extra make in the last four raises the next by **about 0.5 points** (sig. 5%). Hot players take shots **0.57 ft further**, slightly closer defenders, and are **about 1.4 points more likely to take the team's next shot** | Medium: one season, conference paper |
| Pelechrinis, Winston, Brañas-Garza 2022, *PLOS ONE* | 2013-15 SportVU, 153 players with 1,000+ shots | 24 to 41 individual players show **+1.5 to +5.8 points** after 1 to 4 makes (vs their own expected); averaged over all players **-1.4 to -2.7** | Medium: model-dependent; the k=4 numbers rest on about 33 shots each |
| Lantis and Nesson 2021 (NBER w29468) | NBA 3-point contest 1986-2019, 9,557 shots | **+3.0 to +4.0 points** after a make (dynamic panel), 5.2 to 5.9 plain | Medium: no defence, fixed spots, so the cleanest "pure shooting" test |

**What holds up:** a small hot hand where the shot is the same each time (free throws, the 3-point contest, drills: +2 to +4 points; +13 in one small corrected drill study). In games it is cancelled by behaviour: after makes players take harder shots and more of them, and the net is about zero (NBA field goals). Some individual players may run hot; the league as a whole does not.

## 3. Clutch and choking

| Study | Who, how many | Result | How sure |
|---|---|---|---|
| Cao, Price, Stone 2011, *J. Sports Econ.* 12(3) | NBA free throws 2002-03 to 2009-10 | **5 to 10 points worse** in the final seconds of very close games; mostly when trailing by 1 or 2; grows sharply in the last 15 s; **none when tied**; worse shooters choke more; no home or playoff effect (abstract and Pacific Standard summary) | Strong on the existence; the 5-10 is for a narrow situation |
| Toma 2017, *J. Sports Econ.* 18(6) | Over 2 million free throws 2002-2013, NBA, WNBA, NCAA | Final 30 s of a tight game: **NBA -3.11 points, WNBA -5.81**, NCAA men -2.09, NCAA women -2.25 (n.s.); men who later turn pro lose 6 more | Strong: the best single size for "the last half minute" |
| Böheim, Grübl, Lackner 2018, IZA DP 11761 | NBA 2007-2016, 504,657 free throws, crowd size instrumented by weather | Home team: about **5 points less per 10 points more of capacity filled** (paper also says 7.5; inconsistent); away: no effect; bottom-quartile shooters -8 to -11, top quartile none | Medium: clever but one paper, inconsistent figures |
| Goldman and Rao 2012, MIT Sloan ("Effort vs. Concentration") | 1.3 million possessions, 300,000 free throws | Home shooters worse in clutch situations, road shooters not; poor shooters most (no size on the page I read) | Medium |
| Gómez et al. 2018, *J. Human Kinetics* 62 | Spanish ACB, 92 players, 234 last-minute FTs in games within 2 | Centres 69.4% career to 54.5% in the last minute; guards 81.6 to 73.9; forwards flat (81.3 to 80.3) | Weak: small sample |
| Solomonov, Avugos, Bar-Eli 2015 (as cited by Gómez et al.) | Players with a "clutch" reputation | Did not shoot free throws better in the last 5 minutes | Weak (I read only the citation) |
| Eppel, Kaspi, Painsky 2023, *J. Sports Analytics* 9(3) | NBA 1995-2020, 227,061 clutch shots | Clutch shots go in 41%; picking the shooter by past numbers raises it; **the shooter's ordinary FG% is the strongest predictor**; past clutch FG% adds a little | Medium: about who to give the ball, not a trait test |
| "Is clutch performance predictable?" (Substack, 2025-26) | cWPA, about 5,500 player-seasons | Year to year R² 0.26; regular season to playoffs 0.15 | Weak: blog; cWPA counts how much a player is used late, so it measures role, not nerve |

**What holds up:** choking at the free-throw line late in close games: about **3 points** in the NBA's last 30 s (Toma), up to **5 to 10** when trailing by one or two in the last seconds (Cao), more for poor shooters, more for home players before big crowds. **A clutch player who gets better under pressure: none found.** The best "clutch" shooter is the best shooter.

**Consistency between games** (good nights and bad nights beyond chance): **none found with a size.** Tian, Kong and Valiant (arXiv 1709.02707) recover the spread of Curry's and Green's game-by-game three-point rates, but give it only as figures, no number; a Stanford course note says off nights are real but gives no test. I would not build "consistency" on this.

## 4. What nerve is in a body and a head (only for what holds up)

| Finding | Source, who | Size |
|---|---|---|
| **The last look shortens.** Under threat the "quiet eye" (final fixation on the rim before the shot) got **34% shorter** (durations around half a second); more, shorter fixations; free throws fell **68.6% to 50.5%** | Wilson, Vine and Wood 2009, *J. Sport & Exercise Psych.*: 10 university players, money plus ranking threat | Strong for a lab, small n |
| **The movement does not slow.** Lift phase 869 ms (calm hits) vs 829 ms (threat hits), extension the same: no difference by threat | same, Table 1 | as above |
| **Breaking routine costs.** NBA playoff free throws: **83.8%** when the player's usual pre-shot sequence was kept, **71.4%** when it was not; the routine's *length* did not matter | Lonsdale and Tam 2008, *J. Sports Sci.* 26(3): 284 free throws, 14 playoff games | Medium |
| **The release spreads when rushed.** 30-second time limit: 45.2% vs 55.8%; knee angle SD 4.03 vs 3.06°, elbow SD 3.19 vs 2.57°, forearm at release SD 3.52 vs 3.02° | Kostrna 2022, *Frontiers in Psychology*: 40 men, three skill levels | Medium; this is time pressure, not nerve |
| **Errors under pressure compound.** Elite tennis: highest-pressure points 1.75x the unforced errors; an error raises the next one's odds (OR 1.20), more so under pressure | Harris, Eysenck, Vine, Wilson (Grand Slams 2016-19, 658,068 points) | Strong, but not basketball |

**In one line [guess, from the above]:** nerve is a shorter look and a less repeatable release, not a slower arm. For the hot hand the one body-level hint is rhythm on a repeated shot (free throws, contest), the rest is choice (the heat check).

## 5. ZBall's own bots: do they have a hot hand or choke? (counted, not watched)
Counted only, nothing watched. 120 bot games, 5v5, 10 minutes, full rules, default settings, seeds 100 to 219 (`nerve/collect.js`, log in `nerve/collect.log.txt`; about 135 s a game on one core). 5,981 shots; 3,246 field goals carry the game's make chance (jumpers, set shots, layups; dunks carry none, physics decides them). Output: `nerve/analyse.out.txt`, `nerve/analyse-filtered.out.txt`.
- **No free throws at all**: fouls are off by default (`foulsOn: false`, `src/tuning.js:430`), so nothing here tests free throws.
- **Jump shots (the rolled shot), blocks left out, 2,203 shots:** after a make the same player in the same game made 58.4% (n 658), after a miss 57.0% (n 551); the chance the game gave the next shot was the same either way (59.6% / 59.3%). The per-player average difference (GVT's way) is -37.2 points; redrawing every shot from its own chance 2,000 times gives -37.4 on average (middle 95% -43.6 to -31.4): **exactly what no hot hand gives.** This is also the Miller-Sanjurjo bias in our own data: with two or three shots a player a game, "no streaks" reads as a hit rate 37 points *lower* after makes.
- **All chance-carrying shots, 3,246:** a faint lean hot: GVT-way -28.9 against a null of -32.9 (only 3.5% of redraws as high); pooled +2.1 points against a null of -0.7 (8% as high). It comes from **layups**: after a make 57.7%, after a miss 48.8% (n 111 / 127, null spread -9 to +14, so not significant alone). Layups go in less often than their shown chance (45% made against 54.5% shown; 136 of 965 blocked) because the finish and the defender settle them after the number is shown. **[guess]** The lean is the same defender beating the same finisher all game, a matchup that lasts, not a hot hand. I did not test this.
- **Late and close (last 2 min, within 5), jumpers:** 253 shots, made 62.1% with a mean chance of 62.4%; the rest made 56.5% with 59.0%. **Bots do not choke**, as the code says; they got slightly easier shots late (I did not look at why).
- Not checked: people (their own thumb), other settings, IQ levels other than the default, fouls on.

## 6. What it could be here, without dice
Each is a proposal for the Mediator; none is built.

**A. The heat check (bots, a belief, no dice).** The big, sure part of the hot hand is behaviour: more shots, longer, more contested (Bocskocsky et al.: +0.57 ft, +1.4 points of the team's shots per extra make in four). The bots already have a belief about their own ratings: `iq.self` and `P.iqEgo` (`src/botiq.js:97-102`). Proposal: each make in the bot's recent shots adds to that belief for a short while, each miss takes away, scaled by low shot IQ; so a "hot" bot really takes harder shots and its team really gets worse shots, as in the NBA. Nothing changes in the body or the chance; people do this by themselves already. Slider: rating points of belief per recent make, 0 to start.

**B. Nerve in the bots' release (bots, the existing body noise).** The bots' composure spread (`execSd`, `src/botiq.js:105`) could widen with the stakes: time left, score within a few points, trailing, free throws, a home crowd. This gives bots what people already have (their own thumb shaking). It adds no new dice: it is the same draw that stands for every bot release today, a little wider. Size from data: an average NBA free-throw shooter about **-3 points in the last 30 s of a tight game** (Toma), more when trailing by 1 or 2 (Cao, 5 to 10), more for poor shooters; none when tied (Cao). The rating that sets it is composure (already there). Slider: extra spread at full stakes, 0 to start.

**C. Nerve on the shooter's green (everyone) — not recommended, your call.** The stakes could shrink the green visibly, as a contest already does (`src/shooting.js:106-107`). It is honest (you see it) and the same for people and bots. But a person's own nerves already shrink their green in practice, so this counts nerve twice for people, and it makes a player's body worse because of the clock, which I8 argues against ("no body changes in the last two minutes"). I would not, unless you want the pressure to show on screen.

**D. Rhythm (everyone, free throws) [guess].** The free-throw hot hand (+2 points after a make) could be a release that repeats better on the second of two identical shots. For people it is already theirs. For bots it would be a small narrowing of the timing spread on a repeat free throw. The evidence for a *body* mechanism here is thin; I would leave it out.

**E. The routine (everyone, visible) [guess].** Lonsdale and Tam: keeping the routine is worth about 12 points. A free throw that is rushed (the player releases before his own routine time) could take a wider spread. For people it is input, for bots a choice; no dice. Low priority.

## 7. What other games do, and what players think (I5's way; text only)
- **NBA Jam (1993):** three baskets in a row: "on fire": unlimited turbo, better shooting, until the other team scores (Wikipedia). Loved as a show and a catchphrase; it is an openly arcade rule, not a body. **[maker / encyclopedia]**
- **NBA 2K:** "Clutch Shooter" badge gives "a large boost" to shots in the last moments of the 4th or overtime; 2KLab tested it as weaker in 2K23 and gives no number **[tested]**. Takeover meters fill from per-game performance and give attribute boosts (2K's own guide) **[maker]**. I5 found 2K's director saying shooting has had no RNG since 2K26, and lists 2K "adrenaline" and takeovers among the streak states to avoid.
- **EA College Football 25:** each player has a composure meter that moves hot or cold with play results: a fire icon gives a ratings boost, a snowflake takes away mental abilities; freshmen swing more than seniors; crowd noise amplifies it. "Home Field Advantage" acts on the visitor's *screen*: play art drawn wrong, squiggly lines, screen shake, audibles failing more often (EA's gameplay deep dive) **[maker]**. The screen effects are the one example I found of pressure working on what a person sees rather than on a hidden chance.
- **Madden:** hot and cold streaks and X-Factor "zones" switched on by in-game performance (I5, EA) **[maker]**.
- **MLB The Show:** batter Clutch (CLU) is weighed against the pitcher's clutch when runners are on base; no detail of the effect published (Push Square) **[community]**.
- **Football Manager:** hidden Consistency, Important Matches and Pressure; fan guides describe them, Sports Interactive's mechanics are not public (footballmanagerblog) **[community]**.
- **What players think:** Game Informer (Kato, 2017): the problem is hidden influence; "the feeling that the game is going to come back on you" after you score; momentum shown openly is accepted, hidden momentum breeds distrust, worst with real money. I5: "momentum" nobody can see is among the most hated things in every sports game, and EA has denied it for years without being believed. **[community / press]**

## 8. Ending: what exists, how big, what it could be here, and what would be dice in disguise
| | Exists? | How big | Here |
|---|---|---|---|
| Hot hand on the shot itself | Yes, small | +2 FT, +3-4 contest, about 0 in NBA games | Nothing on the body (A is enough); people already have their own |
| Heat check (shoot more, harder) | Yes, sure | +0.57 ft, +1.4 points of team shots per make in four | A: a bot belief, no dice |
| Choking at the line late and close | Yes | -3 NBA last 30 s; -5 to -10 trailing by 1-2 in last seconds; poor shooters and home crowds most | B: bots' existing spread widens with the stakes; people already choke |
| Clutch player who gets better | Not shown | none found | Nothing |
| Good and bad nights | Not shown with a size | none found | Nothing |

**Dice in disguise (do not build):** a make-chance bonus after N makes (NBA Jam's on fire, 2K takeovers) or a penalty after misses; any chance term for the clock, the score, a crowd or "big games" (2K's Clutch Shooter, FM's Important Matches); a hidden per-game "form" or "consistency" draw that makes a player better or worse tonight; a composure meter that raises ratings when hot (College Football 25). In ZBall every one of those would go into `makeChance` and then into the roll at `src/shooting.js:270`: a number that wins because of what happened before or what the clock says. Also a warning on B: it widens a random draw. It is the same draw the bots already use for every release, standing for a human hand, so I count it as no new dice, but it is random and you should know that.

---

## Scripts (`nerve/`)
- `ms-bias.js`: simulates the Miller-Sanjurjo bias (no hot hand, per-shooter averaging). `node ms-bias.js 100 3 0.5 200000` gives **-7.89 points**; also p=0.75 (-10.4) and 10 shots k=1 p=0.45 (-11.1). Output: `ms-bias.out.txt`.
- `collect.js`: plays 5v5 bot games headless from the unpacked game (`sim/context.js`, as `mediator/checks/shot-mix.js`), 10-minute games, full rules, and writes every shot (player, time, game clock, made, chance p, free throw or not). `node collect.js <ZBall folder> out.jsonl <seeds...>`.
- `analyse.js`: the tests of section 5. `node analyse.js [--kind=jumper] [--noblock] out.jsonl ...`. Output: `analyse.out.txt` (all), `analyse-filtered.out.txt` (no blocks; jumpers; layups).
- `shots.jsonl`: the 5,981 shots of the 120 games, one per line, as `collect.js` wrote them.
- `collect.log.txt`: one line per game (seed, shots, score, seconds).

## What I did not do or check
- Played nothing by hand; looked at nothing on screen.
- Read abstracts, summaries and parts of papers through a page reader, not every table. Cao, Price and Stone and Goldman and Rao: abstract and press only. Solomonov et al.: only as cited.
- The bot games had no free throws (fouls are off by default) and only 253 late-and-close jumpers; the game has no pressure term, so these only confirm the code.
- Did not test any of proposals A to E in the game.

## Sources
- Miller and Sanjurjo 2018: https://arxiv.org/pdf/1902.01265 (Econometrica 86(6) 2019-2047)
- Ritzwoller and Romano: https://arxiv.org/pdf/1908.01406
- Lantis and Nesson, free throws and field goals: https://www.nber.org/system/files/working_papers/w26510/w26510.pdf
- Lantis and Nesson, 3-point contest: https://www.nber.org/system/files/working_papers/w29468/w29468.pdf
- Bocskocsky, Ezekowitz, Stein: https://carolynstein.github.io/files/papers/hot_hand.pdf
- Pelechrinis, Winston, Brañas-Garza: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8789340/
- Cao, Price, Stone: https://econpapers.repec.org/RePEc:sae:jospec:v:12:y:2011:i:3:p:231-252 ; https://psmag.com/social-justice/why-lebron-cant-take-the-heat-39908/
- Toma: https://econpapers.repec.org/RePEc:sae:jospec:v:18:y:2017:i:6:p:539-559
- Böheim, Grübl, Lackner: https://docs.iza.org/dp11761.pdf
- Goldman and Rao: https://www.sloansportsconference.com/research-papers/effort-vs-concentration
- Gómez et al.: https://pmc.ncbi.nlm.nih.gov/articles/PMC6006545
- Eppel, Kaspi, Painsky: https://journals.sagepub.com/doi/10.3233/JSA-220682
- Clutch repeatability (blog): https://themathchecksout.substack.com/p/is-clutch-performance-predictable
- Tian, Kong, Valiant: https://arxiv.org/pdf/1709.02707 ; Stanford note: https://web.stanford.edu/class/stats50/files/STATS_50_Game_to_Game_Consistency.pdf
- Wilson, Vine, Wood 2009: https://ore.exeter.ac.uk/repository/handle/10871/9606
- Lonsdale and Tam 2008: https://pubmed.ncbi.nlm.nih.gov/17943592/
- Kostrna 2022: https://frontiersin.org/articles/10.3389/fpsyg.2022.923061/full
- Harris et al., tennis: https://ore.exeter.ac.uk/repository/bitstream/handle/10871/125808/ORE.pdf
- NBA Jam: https://en.wikipedia.org/wiki/NBA_Jam_(1993_video_game)
- 2K Clutch Shooter: https://nba2klab.com/badges-2k23/clutch-shooter ; Takeovers: https://nba.2k.com/2k27/learn-2k/gameplay-takeover/
- College Football 25: https://www.ea.com/news/college-football-25-gameplay-deep-dive ; https://gamesided.com/posts/how-composure-works-in-college-football-25-01j3f1zbfa5c
- MLB The Show: https://www.pushsquare.com/guides/mlb-the-show-25-all-player-attributes-and-terminology-explained
- Football Manager: https://www.footballmanagerblog.org/2024/09/football-manager-guide-hidden-attributes.html
- Game Informer, momentum: https://gameinformer.com/b/features/archive/2017/01/09/the-sports-desk-expressing-momentum-in-sports-games.aspx
