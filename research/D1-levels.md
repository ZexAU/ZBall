1. Good players and beginners react about equally fast; the difference is reading and choosing. With a choice to make, the better players are quicker (about 0.1 to 0.27 s in game-like scenes) and much more often right (84% vs 57% of passes).
2. Even good players barely know whether their own shot will go in, and they lean to "it's going in". Our Hall of Fame bot knows exactly, and it judges the clock and its shot choice perfectly too, so it is sharper than any real pro.
3. Good players look at different things: the space in front of defenders, the attacker's head. Everyone sees things at the edge of their sight later. Our bots see the whole floor, only late.
4. Players hate AI that knows what it could not see, hidden catch-up and sudden perfect defence. The games closest to "abilities, not numbers" limit what the AI sees or let it fumble like a person (The Last of Us, AlphaStar, Street Fighter 6).
5. Most of our 22 parts have no study that measures them level by level. Where research exists, the gaps between levels are systematic habits, while five of our parts make low levels worse with random noise.

# D1: What separates a beginner from a pro, in a body and a head

Status: finished 21 Dec 2026 (about 2 hours). Played no games; the game's values are counted from its code. Sections: A research on people, B other games, C what it means against the game, D the 22-part table, E what I did not check.

## What the game sets now (counted from the code, no game run)

Read from `src/botiq.js` (formulas, lines 92 to 154), `src/tuning.js` (strengths, lines 372 to 400) and `src/bot.js` (line 255: a bot's own reaction time `react` 0.18 s; lines 413 to 421: flight read and rebound spot). Computed by `out/levels/iq-values.js` (output `out/levels/iq-values.out.json`). Every component is `g = 1 - IQ/100` times a strength; the five levels are Rookie 25, Pro 50, All-Star 70, Superstar 85, Hall of Fame 100 (`src/botiq.js` lines 60 to 66). The "middle" below is All-Star 70, the third of five levels.

(table follows in the final section)

## Research (filled as found)

### B. How other games set difficulty, and what players hate (web search; a helper read the pages, I checked none of them again)

Most pages give no author; forum posts are opinion and marked so.

**What other games change**
- **NBA 2K**: no official list of what Rookie to Hall of Fame changes (none found). Rewards differ (MyCareer VC 30% on Rookie, 160% on Hall of Fame: Dot Esports 2024, https://dotesports.com/nba-2k/news/all-nba-2k25-difficulty-modes-explained). Players believe higher levels boost the CPU's numbers (opinion: Operation Sports forum, a user read a CPU block value of 92 on Hall of Fame against 78 on Pro, https://forums.operationsports.com/forums/nba-2k-basketball-sliders/995995-difficulty-setting-its-impact-custom-sliders.html). Old 2K had a "clutch factor" slider that forum users tied to comebacks (opinion).
- **EA FC**: a fan site (not EA) lists four values per level, attacking and defending intelligence, reaction speed, marking: Beginner 10/10/20/15%, World Class 75/75/80/80%, Legendary 90% on all (FIFPlay, https://www.fifplay.com/fc-26-difficulty-levels/). On paper these are abilities, not stat boosts, but EA does not explain them. Players on Legendary say the AI "anticipates my action before execution" (opinion, EA forum 2025).
- **Madden**: EA's own accessibility page shows a CPU pass-coverage "Reaction Time" slider, 0 to 100, default 50 (https://www.ea.com/able/resources/madden/madden-nfl-23/ps5/cpu-skill). No official source that All-Madden boosts ratings (none found). Players call All-Madden defenders "psychic", moving before the throw (opinion, Operation Sports newsletter).
- **NHL**: an EA community manager on the forum framed lower difficulty as an AI that "doesn't react as fast" (forum, https://forums.ea.com/discussions/nhl-franchise-discussion-en/ai-inconsistent-in-squad-battleshut/9610618/replies/9610631).
- **MLB The Show**: much of its difficulty changes the player's own timing windows, not the CPU (Push Square guide).
- **Halo**: Legendary has quicker enemy reactions and aim and about twice the health and shields (fan wiki Halopedia): partly ability, partly stat boost. Bungie said its AI has no special knowledge of where you are (GDC 2002, quoted secondhand).
- **The Last of Us**: enemies see through a cone, blocked by walls, and must keep you in view about 1 to 2 s before spotting you (Tommy Thompson, Game Developer 2020). Part II has a "Stealth" difficulty that only changes enemy sight, hearing and the delay before they warn others (GameSpot 2020). Pure perception difficulty.
- **StarCraft II**: its top built-in levels are openly named "Cheater" (full map vision, extra resources) (TStarBots paper, arXiv 1809.07193). Honest, labelled cheating.
- **AlphaStar** (DeepMind 2019): the final version saw only through a camera like a person and was capped at 22 actions per 5 s, limits a pro player signed off (DeepMind blog, 30 Oct 2019). Critics still found its burst speed superhuman (AI Impacts 2019). The clearest case of limiting what a bot sees and does instead of giving it bonuses.
- **Gran Turismo Sophy** (Sony AI, Nature 2022): acts 10 times a second, which the makers say matches people (their claim; the paper was not read, paywall).
- **Maia chess** (KDD 2020, arXiv 2006.01855): one model per human rating level (1100 to 1900), trained on that level's games; it matches people's moves over half the time and predicts their blunders. Difficulty as human decision quality, not random weakening.
- **Street Fighter 6** (Capcom talk, CEDEC 2024, reported by Famitsu): the CPU must enter commands like a player and can fumble them; lower levels fumble more under pressure and may not notice they have the advantage; top levels know how many frames they have. Ability-based difficulty.

**What players hate**
- Hidden information feels unfair; small open bonuses go unnoticed. Soren Johnson (Civilization IV designer), Game Developer 2009: free units appearing out of the fog felt like cheating; hidden catch-up took the shine off wins. No survey numbers.
- Rubber-banding: Mario Kart is the standard example (Kotaku 2017, players suspecting it); 2K "comeback" or "momentum" complaints, where the user's players seem "struck dumb" during a CPU run (opinion, Operation Sports forum 2011 to 2015; others deny it exists).
- Input reading: fighting-game CPUs that react to the button press, not to what is on screen (Kotaku 2019 on Street Fighter II; Push Square 2023 on SF6's hardest level). Madden and FC "it knows my play" complaints (opinion).
- Fake-looking mistakes: Mick West, "Intelligent Mistakes", Game Developer 2009: players spot obvious handicap errors; random aim error still left his snooker AI "too good"; he argues for human-like errors.
- Survey percentages of players who hate cheating AI or rubber-banding: none found.

**Guidance on human-like bots**
- Reaction delay: Steve Rabin, Game AI Pro 2 (2015) chapter "Agent Reaction Time": roughly 0.2 to 0.4 s, longer by context (excerpt only).
- Add noise to what a bot senses, not to the result of its action (Khoo et al., AAAI spring symposium 2002).
- A bot ability is fine when players can see it and learn its limits (Bungie, Halo AI, GDC 2002).

### A. How players at different levels differ (papers; levels as each paper names them)

A note on levels first: almost no study measures the four levels the brief names (recreational, high school, college, pro) side by side. Most compare two groups: "skilled" (national league, professional or national-team youth) against "less skilled" (university sport, PE students, people who do not play). Where a paper has more levels I say so. The level each number belongs to is the paper's own label.

**A1. Reaction and response time in basketball situations**
- Vater 2024, Scientific Reports, https://doi.org/10.1038/s41598-024-53706-9 (via PubMed; full text read). 16 men: 8 high-skilled (top four Swiss leagues, about 14 years playing) and 8 low-skilled (university sport, about 3 years). Responses to a player cutting to the basket, seen from a defender's eyes in a projection room, at 0 to 90 degrees to the side. Mean response time, high vs low:
  - simple reaction, nothing else on screen: 552 vs 697 ms straight ahead, 736 vs 840 ms at 90 degrees (difference not significant);
  - choice (the cutter may pass): 497 vs 666 ms ahead, 525 vs 798 ms at 90 degrees (significant);
  - game-like clip: 398 to 477 ms vs 504 to 628 ms (significant).
  - So skill showed only when there was a choice or a game to read, not in plain reaction. Both groups were slower out at the side (90 degrees: about 100 to 180 ms slower than straight ahead; my subtraction from their table). Small sample: weak evidence.
- Lockie et al. 2014, Int J Sports Physiol Perform, https://doi.org/10.1123/ijspp.2013-0324 (PubMed abstract). 10 semi-professional vs 10 amateur men. A sprint-and-cut test: when the cut direction was known in advance, the two levels did not differ; when they had to see a light and react, semi-pros were 6% faster. Fair evidence that the difference between levels is in reading and choosing, not in legs.
- Thomson, Watt and Liukkonen 2008, Perceptual and Motor Skills, https://doi.org/10.2466/pms.107.3.893-900 (abstract). 53 Estonian national-league volleyball and basketball players vs 77 soldiers: only decision time differed in a speed-judging task, not accuracy.
- Yu, Zhu and Gai 2025, Perceptual and Motor Skills, https://doi.org/10.1177/00315125251394789 (abstract). 25 skilled players vs 25 untrained students, video decisions: no difference on simple scenes (five or fewer players visible); on busy scenes skilled 1623 ms vs 2077 ms, and 5.5 vs 9.6 fixations.
- Rösch, Schultz and Höner 2021, IJERPH, https://doi.org/10.3390/ijerph18052331 (abstract). German U16 national team (17) vs a school sports class (17), video decisions: accuracy separated the levels, response time did not (response time mattered only within the elite group, where it went with assists and turnovers).
- Earlier in this project (`docs/handoff-assets/research-briefs/brief-4-result.md` line 870, its own sources): simple reaction about 190 to 250 ms for trained players, choice reaction 280 to 360 ms, floor about 110 to 130 ms for a visual cue. Not re-checked here.

**A2. Reading a shot before it lands (and their own shot)**
- Aglioti et al. 2008, Nature Neuroscience, https://doi.org/10.1038/nn.2182 (via PubMed, abstract only; full text paywalled). Professional players predicted whether a free throw would go in earlier and more accurately than coaches or sports journalists (who watch as much basketball) and than novices; the pros were already better before the ball left the hand, so they read the shooter's body. Group sizes and percentages: not read (paywall).
- Junge-Bornholt et al. 2025, PLoS One, https://doi.org/10.1371/journal.pone.0330545 (full text). 19 experienced players (German second division and regional, about 11 years playing), 500 free throws each, told to call "in" or "out" with sight and sound cut off at release. They called their own shots better than chance but only a little: 13 percentage points above chance on average (SD 9), sensitivity d' 0.36. They leaned to calling "in" (bias c = -0.32), and the more they missed the stronger the lean (r = -0.64). Their hit rate was 63%. Two earlier studies found the same lean toward "in" (Cañal-Bruland 2015, Maglott 2019, as cited there). So even good players only partly know whether their own shot is going in, and they overrate it.

**A3. Where they look**
- Jin, Ge and Fan 2023, Scientific Reports, https://doi.org/10.1038/s41598-023-28754-2 (full text). 48 men: 24 experts (8 Chinese pro league, 16 college league, about 9.5 years) vs 24 novices (PE students, about 2.5 years). Still pictures of an offence: guess pass, shot or drive. Experts were faster (d = 0.96) and more accurate (d = 0.89); milliseconds and percentages are only in their figures (not read). Gaze: both looked at the key players (ball handler, defender, screener) about equally (56% vs 53% of looking time); experts spent 29% vs 17% on the space in front of the defenders and 15% vs 30% on parts that did not matter.
- Guo and Wang 2025, Frontiers in Psychology, https://doi.org/10.3389/fpsyg.2025.1710450 (abstract). 24 high-level vs 24 low-level college players tracking several moving dots: the high-level group stayed more accurate and faster as the number of dots rose. No numbers in the abstract.
- Vater 2024 (above): both levels saw a cut out at 90 degrees "from the corner of the eye", but slower; extra bodies nearby (crowding) slowed them from 60 degrees on.
- Luis Del Campo et al. 2021, Perceptual and Motor Skills, https://doi.org/10.1177/00315125211022915 (abstract). 26 novices defending 1v1: told the attacker shoots 80% of the time, they reacted earlier and more correctly. A novice defender with no body to read leans on what they know about the opponent. (Relevant to scouting.)

**A4. Judging their own shot, and choosing shots**
- Gilovich, Vallone and Tversky 1985, Cognitive Psychology 17:295-314 (full text read, copy at home.cs.colorado.edu). 26 Cornell college players (14 men, 12 women) took 100 shots each from a distance where they made about half (mean 47%), betting high or low before each. The average correlation between a player's bet and whether the shot went in was .02; only 5 of 26 were significant, four of them small (.20 to .22). Their bets followed their last shot instead (mean r = .40). Watchers did no better (.04). College players could not tell which of their own shots would go in.
- Attali 2013, Psychological Science 24(7):1151-1156 (abstract and the publisher's summary; paper not read). One NBA season: after a single made shot, a player is more likely to take the team's next shot, takes it from farther out, and makes it less often. Even pros let a recent make inflate their belief in their next shot.
- Skinner 2012, PLoS One, "The problem of shot selection in basketball" (full text, PMC3266291). Play-by-play of 4,720 NBA games (late 2000s seasons): teams shoot less early in the shot clock than his model says is best; he puts the cost at "more than 10 additional wins" a season, and suggests overconfidence about a better shot coming later and underrating turnovers as causes. The exact rates are in his figures (not read). So even at the top level the clock judgement is not perfect; he notes the model is weak in the last seconds of the clock.
- Junge-Bornholt 2025 (A2 above): good players call their own free throw 13 points better than chance and lean to "in".

**A5. Fakes**
- Meyer et al. 2022, J Sport Exerc Psychol, https://doi.org/10.1123/jsep.2021-0149 (abstract). Mobile eye tracking, 16 expert and 16 novice defenders in 1v1. Catching and dribbling phases: experts looked mostly at the attacker's head, novices at the ball; at the shot, both looked at the ball. Coaches teach "look at the torso"; neither group did. Fixation shares: in the paper, not read.
- Camponogara et al. 2017, J Exp Psychol HPP, https://doi.org/10.1037/xhp0000316 (abstract). Players predicted an attacker's final direction, through fakes, better than non-players from the sound of the steps alone.
- Head-fake studies (Kunde, Weigelt, Güldenpenning; e.g. Böer et al. 2026, https://doi.org/10.1016/j.psychsport.2026.103083) measure how much a head fake slows the watcher; I did not find a level-by-level number for being fooled. None found.

**A6. Choosing the play an expert would**
- Rösch, Schultz and Höner 2021 (full text, PMC7967709): 18 video scenes of passing choices, the right answer set beforehand by three coaches with Germany's top licence (scenes dropped if they disagreed). German U16 national team (17): 84% right (SD 9). School sports class, same age (17): 57% (SD 18). Plain visual reaction time barely differed (547 vs 578 ms). So the gap is in choosing, not in seeing.
- Gorman, Abernethy and Farrow 2011, Memory & Cognition, https://doi.org/10.3758/s13421-010-0067-7, and 2018, https://doi.org/10.3758/s13414-017-1429-z (abstracts). Experts and recreational players remembered basketball patterns "a step ahead" of what they were shown (they encode where the play is going); experts did so further ahead and even from bare diagrams, recreational players only from video. Sizes: not in the abstracts.
- Maia chess (section B): the same idea measured in another game: each rating level has its own typical choices and its own typical blunders.

**A7. Shooting steadiness (composure)**
- Vickers 1996, J Exp Psychol HPP, https://doi.org/10.1037//0096-1523.22.2.342 (abstract). Free throws, eye tracker: experts (78% free throws) held a longer final look at the rim before the shot than near-experts (56%). A later review gives the quiet-eye times as about 972 ms (experts, makes) against about 400 ms (near-experts, makes); I did not read those in the paper itself.
- Mann et al. 2007 meta-analysis, J Sport Exerc Psychol, https://doi.org/10.1123/jsep.29.4.457 (via PubMed, abstract): across 42 studies (388 effects), experts pick up cues more accurately and faster, with fewer, longer fixations and a longer quiet eye. Effect sizes per measure: in the paper, not read.
- How much release timing scatters at each level: no study found that compares jump-shot release timing spread across levels. None found.

**A8. Rebounds: reading the flight and where it lands**
- Goldsberry 2014, Grantland "How rebounds work" (SportVU tracking, NBA 2013-14, about 95,000 rebounds): almost 80% of rebounds land within 8 feet (2.4 m) of the rim; average rebound distance grows with shot distance but even the longest misses average only about 8 feet out; missed corner threes average 7.3 feet and go to the weak side only 56% of the time; long rebounds (about 20%) lean to the shooter's side.
- Northwestern student analytics blog 2018 (NBA data): no correlation between missed-shot distance and defensive rebound distance (blog, not checked).
- Our game puts the likely landing spot at 0.4 of the shot's distance out, between 1.5 and 3.5 m, toward the weak side (`src/bot.js` line 421). The NBA tracking says most land closer than that and the weak-side lean is weak (56%). This is about where the ball goes, not about IQ; noted because rebound position is graded against this spot.
- How rebounding judgement differs by level: none found.

**A9. Level-wide numbers (NBA only)**
- Basketball-Reference league per-100-possession page, 2024-25 against 2000-01: turnovers 12.6% vs 14.1% of possessions, personal fouls 18.7 vs 24.3 per 100 possessions, threes 42% vs 17% of shots, pace 98.8 vs 91.3. These are rules and era as much as skill. College and high-school averages from KenPom or similar: the page refused access in this run; none found.

## C. What this means against the game (findings, not proposals)

1. **The gap between levels is in reading and choosing, not in raw reaction.** Plain reaction barely differs between levels (Vater 2024: not significant; Rösch 2021: 547 vs 578 ms; Lockie 2014: no difference when the direction is known). The difference shows once there is a choice: 6% faster reactive cuts (Lockie), about 110 to 270 ms faster game reads (Vater), 84% vs 57% right passing choices (Rösch). In the game, Rookie and Hall of Fame bots share the same 0.18 s reaction (`react`, `src/bot.js` line 255) and differ by read lag and decision time on top, which is the same shape as the research.
2. **Rough size check, timing (my comparison of unlike measures, so weak).** The game's total "see it and switch" time is 0.18 + 0.20 = 0.38 s at Hall of Fame and 0.405 + 0.388 = 0.79 s at Rookie (offence; `iq-values.out.json`). Vater's game-like clip, which includes starting to move: 0.40 to 0.48 s for skilled players, 0.50 to 0.63 s for university-sport players. So Hall of Fame sits near skilled players; Rookie is slower than the low-skilled group there. Who a Rookie is meant to be (a person who never plays, or a weak recreational player) is not written anywhere I found.
3. **Hall of Fame is more than any person on several parts.** At 100 a bot knows its own shooting exactly (ego 0, `src/botiq.js` lines 97 to 99). Real players do not: college players' bets on their own shots correlated .02 with the result (Gilovich 1985); good players call their own free throw only a little better than chance and lean to "in" (Junge-Bornholt 2025); NBA players take longer, worse shots after a make (Attali 2013); NBA teams shoot too late in the clock (Skinner 2012). The same holds for clock (exact at 100) and shot selection. "100 = exact" matches the spec's rule 5 ("100 is the old bot"); it does not match a real pro. Left to CJ.
4. **Bots see the whole floor, only late.** Searching the bot and defender code for a field of view (fov, vision cone, eyes) found only time delays (`Bot.eyes`, `src/bot.js` lines 203, 375 to 378), no limit on where it can look. In people, seeing a cut out at 90 degrees takes about 100 to 180 ms longer than straight ahead, and crowding slows it more (Vater 2024); experts spend their looking on the space in front of defenders and less on what does not matter (Jin 2023). The decisions log already says a bot is told nothing it could not see with its eyes (`docs/DECISIONS.md` line 80). Not checked in a game run.
5. **Where the IQ uses dice.** At low IQ, poise, pace, off-ball movement and anticipation each draw a fresh random number (per option, per possession, per spot, per chase; `src/botiq.js` lines 128, 138, 147; `src/intercept.js` via `interceptNoise`), and self-knowledge draws once per bot. Every bot's decision time is also jittered ±30% at every level (`src/bot.js` lines 344, 419, 782). The research above describes level differences as systematic (where they look, what they expect, how they misjudge their own shot, which mistakes a level makes: Maia, A6), not as a random scatter per choice. The rules say "no dice where a body can decide"; whether noise on a judgement counts as dice is CJ's call.
6. **Players hate hidden information and hidden help more than open strength** (Soren Johnson 2009; input-reading and "psychic" defender complaints in Madden, FC and fighting games). Games that limit what the AI sees (The Last of Us, AlphaStar's camera) or let it fumble like a person (Street Fighter 6) are the examples nearest to "abilities, not numbers". NBA 2K is believed (not confirmed) to boost CPU numbers on higher levels.

## D. The 22 parts: in people, by level, and in the game now

Levels in people: no source gives all four levels the brief names. "Rec" = recreational or non-player groups, "HS" = youth or school level, "College", "Pro" = professional or national league. A blank is "none found". Game columns: Rookie (IQ 25), All-Star (70, the middle of five), Hall of Fame (100), from `out/levels/iq-values.out.json` (formulas in `src/botiq.js`, strengths in `src/tuning.js`; counted, not played).

| # | Part (code name) | What it is in people | Rec | HS | College | Pro | Game: Rookie / All-Star / HoF |
|---|---|---|---|---|---|---|---|
| 1 | Self-knowledge (`selfKnowledge`) | Knowing what your own shot will do | Survey of 100 fans who play: believed a 50% shooter hits 61% after a make, 42% after a miss (Gilovich 1985) | none found | Bets on own shot vs result r = .02, 26 Cornell players (Gilovich 1985) | 2nd-division/regional: 13 points above chance calling own free throw, leans "in" (Junge-Bornholt 2025, n 19); NBA: after a make, shoots from farther and makes less (Attali 2013) | ego +15 / +6 / 0 rating points; spread 7.5 / 3 / 0; believes its timing spread is 0.55x / 0.82x / exact |
| 2 | Shot selection (`shotSelection`) | Avoiding low-value shots | none found | none found | none found | NBA threes 42% of shots 2024-25 vs 17% 2000-01 (Basketball-Reference): era and rules, not only judgement | long two marked down 25% / 70% / 100% of the full 0.8 |
| 3 | Shot discipline (`shotDiscipline`) | Not forcing the planned shot over a hand | none found | none found | none found | NBA: after a make, more likely to take the next shot and from farther (Attali 2013) | drops the planned-shot bonus as the hand rises: 25% / 70% / 100% |
| 4 | Poise (`poise`) | Picking the best option every time | School class 57% right passing choices (Rösch 2021, n 17) | U16 national team 84% (Rösch 2021, n 17) | none found | none found | random error on each option, SD 0.26 / 0.11 / 0 points |
| 5 | Composure (`composure`) | Steady release | Near-experts 56% free throws, quiet eye about 400 ms on makes (Vickers 1996; ms from a review) | | | Experts 78%, about 972 ms (Vickers 1996; ms from a review). Release timing spread by level: none found | timing spread 2.35x / 1.54x / 1x its rating's |
| 5b | Block read (`blockRead`) | Seeing whether this defender would block it | none found | none found | none found | none found | sees 25% / 70% / 100% of the block chance |
| 6 | Contest read (`contestRead`) | Seeing how contested the shot is | none found | none found | none found | none found | sees 55% / 82% / 100% of the contest |
| 7 | Drive read (`driveRead`) | Seeing whether the lane is open | Non-experts: busier scenes slower, 2077 ms, 9.6 fixations (Yu 2025, n 25) | | | Skilled: 1623 ms, 5.5 fixations on busy scenes (Yu 2025, n 25); pros and college read pass/shot/drive faster and more accurately (Jin 2023, d about 0.9) | a shut lane looks up to 34% / 14% / 0% more open |
| 8 | Passing vision (`vision`) | Seeing open passing lanes | School class 57% (Rösch 2021) | U16 national 84% (Rösch 2021) | none found | none found | lane margin 0.63x / 0.85x / 1x a smart bot's; pass value 0.70x / 0.88x / 1x |
| 9 | Offensive read lag (`readLagOff`) | How late you see the defender's move | University sport: 504 to 628 ms game-like, 666 to 798 ms choice (Vater 2024, n 8) | | | Top-4 Swiss leagues: 398 to 477 ms, 456 to 538 ms (Vater 2024, n 8); semi-pro 6% faster reactive cut than amateur (Lockie 2014, n 10+10) | sees 0.405 / 0.27 / 0.18 s late |
| 9b | Defensive read lag (`readLagDef`) | How late you see the handler's move | Novices look at the ball while defending (Meyer 2022, n 16) | | | Experts look at the head while the attacker catches and dribbles (Meyer 2022, n 16); Vater as above (defender's view) | sees 0.33 / 0.24 / 0.18 s late |
| 10 | Decision speed (`decisionSpeed`) | Time to switch to the better option | Soldiers slower decisions than national-league players, same accuracy (Thomson 2008, n 77 vs 53) | Response time did not separate U16 national from school class (Rösch 2021) | | Thomson 2008 | decision 0.39 / 0.275 / 0.20 s (each ±30% at random) |
| 11 | Clock (`clock`) | Feeling the shot clock | none found | none found | none found | NBA teams shoot later than best early in the clock, 4,720 games (Skinner 2012) | feels 1.6x / 1.18x / 1x the time left |
| 12 | Pace (`pace`) | Push or set up | none found | none found | none found | NBA pace 98.8 per 48 min 2024-25 (Basketball-Reference): a team average, not judgement | tempo error SD 0.30 / 0.12 / 0 points, new each possession |
| 13 | Flight read (`flightRead`) | Crash or get back from the shot in the air | none found | none found | none found | Pros read a free throw's fate from the body before release, better than coaches and novices (Aglioti 2008) | reads 25% / 70% / 100% of it |
| 14 | Rebound position (`reboundPosition`) | Going where the ball will land | none found | none found | none found | NBA: 80% of rebounds within 8 ft; corner-three misses 56% weak side (Goldsberry 2014, about 95,000 rebounds). Level difference: none found | goes 25% / 70% / 100% of the way to its landing spot (game's spot: 0.4 of shot distance) |
| 15 | Anticipation (`anticipation`) | Seeing what is coming, which loose balls are gettable | Recreational: anticipate a pattern's next step only from video (Gorman 2011) | | | Experts: further ahead, even from diagrams (Gorman 2011, 2018) | misjudges speeds by up to 30% / 12% / 0%, new each chase |
| 16 | Scouting (`scouting`) | Playing the shooter's tendencies | Novice defenders told "80% shots" react earlier and better (Luis Del Campo 2021, n 26) | none found | none found | none found | sags 0.25 / 0.70 / 1.0 m off a rating-35 shooter |
| 17 | Closeout (`closeout`) | Arriving under control | none found | none found | none found | none found | lunges 0.45 / 0.18 / 0 m too close |
| 18 | Help positioning (`helpDefense`) | When the second defender helps | none found | none found | none found | none found | help radius 0.63x / 0.85x / 1x; needs the handler 0.52 / 0.21 / 0 m past his man |
| 19 | Foul discipline (`foulDiscipline`) | Keeping out of the other body | none found | none found | none found | NBA 18.7 fouls per 100 possessions 2024-25 vs 24.3 in 2000-01 (Basketball-Reference): rules and era | keeps 0.19 / 0.52 / 0.75 m room |
| 20 | Off-ball movement (`offBall`) | Picking spots and cuts | Novices spend 30% of looking on parts that don't matter (Jin 2023) | | | Experts 15%, more on space in front of defenders (Jin 2023, n 24+24) | random error on each spot, SD 0.75 / 0.30 / 0 |
| (21) | Where they look (no part in the game) | Field of view, periphery | Low-skilled slower at 90 degrees too (Vater 2024) | | | Skilled about 100 to 180 ms slower at 90 degrees than straight ahead; crowding slows from 60 degrees (Vater 2024) | no limit found; whole floor seen, late |

The brief counts 22 parts: the 20 numbered rows plus 5b and 9b. Row (21) is not a part; it is in the table because the brief asks where players look.

## E. What I did not check
- I played no games: every game value above is counted from the formulas, not watched or measured.
- Full texts I did not read: Aglioti 2008, Mann 2007, Attali 2013, Vickers 1996, Meyer 2022 (abstracts only), so their group sizes or percentages are missing where noted.
- No study found compares all four levels (recreational, high school, college, pro). High-school-age numbers come only from Rösch 2021 (German U16).
- College and high-school league averages (KenPom and others): access refused, none found.
- Section B was read by a helper; I did not re-open those pages.
- How a level-by-level number would map onto 0 to 100 IQ: none found; any mapping would be a guess.
