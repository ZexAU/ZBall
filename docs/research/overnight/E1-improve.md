# E1: How a player gets better, and older

1. Strength is the thing a body can train most: college players add 18 to 36% to their lifts over four years, which is 17 to 32 strength points in ZBall. Sprint speed barely moves with training after the teens; jumping moves a little (about 3 to 5 points from a training block).
2. Shooting changes slowly and is mostly luck from one season to the next. In 21 NBA seasons, a player's free-throw skill really moves about 3 points of percentage a year. Three-point skill moves so little that it doesn't show under the luck. Shooting peaks around 26 to 28 and holds into the early 30s.
3. Bodies age first: blocks and offensive rebounds peak at about 20 and fall from there, playing time falls from the mid-20s, and sprint speed and jump power fall about 5 to 14% a decade later in life. Reading the game slows a little from about 24, but experience makes up for it.
4. Games split into three ways to improve: a fixed age curve (Basketball GM), points you spend (NBA 2K, Madden), or growth from playing and training (Football Manager). Players hate paying or grinding for points, unexplained changes, and badges that don't fit the player. They like seeing why a player changed.
5. Four ways it could work in ZBall are laid out below. All of them change the body (metres per second, kilograms, the release window), use no dice, and work the same for people and bots. One existing decision pulls against "no dice": potential is to be random per player. CJ should know that before choosing.

Written 21 Dec 2026 by research chat E1, against the game at commit 15955a0 (unpacked copy). Nothing here was built or changed in the game.
"Points" means ZBall rating points; "pts" next to a percentage means percentage points.

---

## What I did, and what I did not

- **Read in the game:** `src/ratings.js` (the scales and the budget), `docs/rating-budget.md`, `docs/physical-limits.md`,
  `docs/design-principles.md`, `docs/DECISIONS.md`, the earlier growth notes `docs/research/gamemodes/growth.md` and
  `player-model-decisions.md`, and `src/shotmodel.js` (how a shooting rating acts).
- **Ran, with my own scripts** (all in `out/improve/`):
  - `fetch-bref.sh` downloaded Basketball-Reference's season totals pages for 2005 to 2025: 21 seasons, every NBA player.
    The pages are not kept in `out/` because they are large. Run the script again to get them back.
  - `aging-delta.js` makes aging curves by the "delta method": for every player seen at age a and again at a+1, it takes the change
    in a measure, weighted by how much he played, and averages it by age. The output is in `aging-delta-output.txt`.
  - `true-change.js` measures how much a shooter's real skill moves in a year once the luck of a season's sample is taken out.
    The output is in `true-change-output.txt`.
  - `translate.js` turns sourced real changes (a % in speed, jump height or a lift) into ZBall rating points. It reads the
    game's own rating scales in the headless context. The output is in `translate-output.txt`.
  - `bref-parse.js` reads one season page. It is shared by the two scripts above.
- **Web and literature:** PubMed (the DOIs are listed under each number), arXiv, the game makers' own help pages, and
  reviews and forums for what players said.
- **Not checked:** I did not watch or play the game. I counted only. I did not read the code of any other game (Basketball GM is
  open source, but reading it would have meant a code repository, which this run does not use). I found no sourced number for
  quickness (change of direction) training in trained adults, for how fast body weight can change in an off-season, or for
  a per-skill aging curve for dribbling or passing.
- **Injuries and team chemistry** were mentioned in CJ's 21 Dec line but are not in this brief (E1 is improvement and age).
  I did not cover them.

---

## Part 1. People: how each thing improves and ages, with sources

### 1a. The NBA, from my own run of 21 seasons (2005 to 2025)

Source: Basketball-Reference season totals, every player, 2005 to 2025 (`aging-delta.js`, `true-change.js`).
Who: NBA players, in seasons where they played enough (at least 50 attempts for a shooting rate, 500 minutes for a rate per 36
minutes). How many: the number of season pairs per age is in the output file. It is 200 to 550 between ages 21 and 30, and
under 100 past 34. How sure: the delta method sees only **players who kept a job**, so it understates the late decline
(survivor bias). A box-score rate mixes skill with role, so a change in it is not purely a change in the body.

| Measure | How it moves with age (chained average change from age 20) | Peak of the chained curve | One season's change, 10th to 90th percentile |
|---|---|---|---|
| Free-throw % | +0.6 to +0.8 pts a year to 23, +0.3 a year to 26, flat to 30, then about -0.4 a year | 28 (flat 26 to 30), +5.2 pts over age 20 | -8 to +9 pts (mostly luck, see 1b) |
| Two-point % | +1.3 pts at 20-21, then smaller; flat from about 24 | 28, +4.3 pts | -6 to +7 pts |
| Three-point % | flat within ±0.7 pts a year; drifts down from about 29 (-0.2 to -0.6 a year) | 22, but the whole curve spans only 3 pts | -7 to +7 pts |
| Threes taken per 36 min | rises every year to about 29, then holds | keeps rising to the late 30s | |
| Blocks per 36 min | falls a little every year from 20 | 20 | |
| Offensive rebounds per 36 min | falls about 0.05 a year from 20 (-0.47 by 35) | 20 | |
| Defensive rebounds per 36 min | rises to about 25, flat to 33 | about 29 | |
| Steals per 36 min | flat (±0.1 over a career) | about 25 | |
| Assists per 36 min | rises fast to 25 (+1.45), flat after | about 27 | |
| Minutes in a season | rises to 21, falls every year after, faster from 28 (-230 a year) and 32 (-390 a year) | 21 | |

What it says in plain words. Body-led measures (blocks, offensive rebounds, minutes) peak at the start of a career and fall from there.
Skill-led measures (free throws, two-point accuracy, assists) climb through the early 20s and hold into the early 30s.
Three-point accuracy is the odd one: it hardly changes on average. A likely reason, which is my guess and not tested: players take more and harder
threes as they get older (the volume line rises to 29+), and that hides any gain in skill.

**Agrees with:** Brahme and Franks (arXiv 2609.33752, 2026). They used about 2,300 NBA players, 1997 to 2026, and a Bayesian
model that corrects for players dropping out. They found blocks and offensive rebounds peak earliest, in the early 20s, while
free-throw %, three-point % and assists are "skill-driven" and peak later. Three-point volume rises into the early 30s.
Minutes fall faster than they rose. Most measures peak between 20 and 25. Their exact per-measure ages are in a figure I could
not read as text, so I give their order, not their numbers.
Wakim and Jin (arXiv 1403.7548) used 645 NBA players and put the overall peak at **26.3**, with the steepest fall at 29 to 31.
Kalén et al. (2021, Research in Sports Medicine, 25,523 game observations from 2018-19, via PubMed,
[doi 10.1080/15438627.2020.1809411](https://doi.org/10.1080/15438627.2020.1809411)) found that players **over 30 covered less
distance at a lower average speed**, while scoring and efficiency held or rose for guards.

### 1b. How far shooting skill really moves in one season

Source: my run (`true-change.js`), same data. Method: for players with at least 150 free throws (or 200 threes) in two seasons in a
row, I took the spread of the change in their make %. Then I removed the spread that pure luck in the sample would give
(binomial). What is left is the spread of **real** change. How sure: a solid method with large n. It is one data set, and it assumes
a season's makes are independent tries.

| | Season pairs | Observed spread of the change | Spread from luck alone | **Real change, spread** | Share up 5+ pts |
|---|---|---|---|---|---|
| Free throws, ages 19-23 | 567 | 5.0 pts | 3.7 | **3.5 pts** | 14% |
| Free throws, ages 24-28 | 884 | 4.8 | 3.5 | **3.3** | 13% |
| Free throws, ages 29-40 | 429 | 4.9 | 3.5 | **3.5** | 9% |
| Threes, ages 19-40 | 1,734 | 3.8 | 3.8 | **about 0** (1.1 at 19-23) | 9% (all luck) |

So: a free-throw shooter's real skill moves about ±3.4 pts in a typical year (two-thirds of players lie within that).
A move of 7 pts or more in real skill is about a 1-in-40 year (my reading of a normal spread, not counted). The
average shooter gains about +0.5 pts a year until the mid-20s. For threes in the NBA, the year-to-year change is no bigger than luck.
The year-to-year correlation is 0.88 for free throws and 0.45 for threes, both with 200+ attempts in both seasons.
Basketball-Reference's own blog (2010, a mailbag, not a study) calls free-throw % one of the stats that changes little for a
player over the years. It shows big jumps as rare: Baron Davis went from about 70% to about 84% at 30.

**In practice studies:** 60 adults practised free throws for 30 or 120 tries. Both groups improved, with no difference between them
(Silva et al. 2025, Perceptual and Motor Skills, n 60, PubMed,
[doi 10.1177/00315125251328703](https://doi.org/10.1177/00315125251328703)). So in a short block, more tries did not mean more learning.
Higher-level U18 players release 12.5% faster and enter the rim nearer 45° than lower-level ones (Botsi et al. 2024, n 79,
[doi 10.3390/jfmk9040278](https://doi.org/10.3390/jfmk9040278)). That is a difference in level, not a measured change over time.
How a season's practice volume changes an adult pro's release spread: **none found**.

**A condition effect, not a skill effect:** Stanford varsity players who slept about 111 minutes more a night for 5 to 7 weeks shot
**+9 pts** at free throws and +9.2 pts at threes in practice, and ran faster (Mah et al. 2011, Sleep, n 11,
[doi 10.5665/SLEEP.1132](https://doi.org/10.5665/SLEEP.1132)). A small group with no control group. It shows that day-to-day condition can
move shooting as much as a year of skill change.

### 1c. Speed, quickness, vertical, strength: training and ageing

| Thing | What training does (trained young adults) | What age does | Source, who, how many, how sure |
|---|---|---|---|
| **Sprint speed** | **No significant change over a 4-year college career** (D-I football, both linemen and skill players); "the ability to significantly improve speed and agility may be limited" (D-III) | Velocity falls **5 to 6% a decade** (men) in elite masters sprinters aged 40 to 88; the fall steepens from 65 to 70. Players over 30 in the NBA move at a lower average speed | Jacobson et al. 2013, JSCR, 156 player observations, 7 years of testing ([doi 10.1519/JSC.0b013e31827fcc7d](https://doi.org/10.1519/JSC.0b013e31827fcc7d)); Hoffman et al. 2011, D-III football, n 289 (abstract via search, not read in full); Korhonen et al. 2003, MSSE, 70 finalists ([doi 10.1249/01.MSS.0000079080.15333.CA](https://doi.org/10.1249/01.MSS.0000079080.15333.CA)); Kalén 2021 above. Sure for "barely trainable"; the masters rate is for ages 40+, not 30 to 38 |
| **Vertical jump** | Plyometric training adds **+8.7%** to countermovement jump height (+4.7% squat jump, +7.5% with arm swing). Basketball players: effect size 0.88 (CMJ), 1.24 (with arms). Training length, frequency and number of sessions did not predict the gain. College football: skill players gained power from year 1 to 2 only; linemen's vertical did not change in 4 years | Anaerobic (jump) power falls **7 to 14% a decade** in masters athletes aged 37 to 90 | Markovic 2007, BJSM meta-analysis, 26 studies, mostly non-elite ([doi 10.1136/bjsm.2007.035113](https://doi.org/10.1136/bjsm.2007.035113)); Ramirez-Campillo et al. 2022, 32 studies, 818 basketball players ([doi 10.1016/j.jshs.2020.12.005](https://doi.org/10.1016/j.jshs.2020.12.005)); Jacobson 2013; Bagley et al. 2019, n 39 ([doi 10.1111/sms.13404](https://doi.org/10.1111/sms.13404)). The training gain is a short-block, mostly young or non-elite figure |
| **Strength** | Bench 1RM **+18%** (D-I linemen, freshman to senior, about 159 to 186 kg) and **+34%** (D-I skill players, most of it in the first two years); D-III: bench **+31%**, squat **+36%** over a career. Bench press kept improving in every one of 4 years; other tests mostly improved only in year 1. Trained lifters gain best at 80% of max, twice a week per muscle; untrained at 60%, 3 times | Not measured for 25 to 35 here; power (above) falls 7 to 14% a decade later | Jacobson 2013; Hoffman 2011; Stodden and Galitski 2010, JSCR, n 84 ([doi 10.1519/JSC.0b013e3181dc4255](https://doi.org/10.1519/JSC.0b013e3181dc4255)); Rhea et al. 2003, MSSE, 140 studies ([doi 10.1249/01.MSS.0000053727.63505.D4](https://doi.org/10.1249/01.MSS.0000053727.63505.D4)). Sure: three college data sets agree |
| **Quickness** (change of direction) | Plyometrics improve change-of-direction times in basketball players (effect size 1.15 for 40 m or less), more in players over 16. Over a college career, agility is "limited" (D-III) | **None found** for adult athletes | Ramirez-Campillo 2022; Hoffman 2011 |
| **Height** | Cannot change once growth plates close: usually by 18 for men, nearly all by 19; past 18, growth is an inch or less, and none is shown past 25 | | Cleveland Clinic and Duke Health pages (clinical summaries, not studies) |
| **Weight** | Rate of change in an off-season: **none found** with a source | | |
| **Peak age of power or sprint athletes** | | Elite peak: about **27** in throws (1 to 5 s events) down to about 20 in swimming. The shorter the effort, the later the peak | Allen and Hopkins 2015, Sports Medicine, systematic review ([doi 10.1007/s40279-015-0354-3](https://doi.org/10.1007/s40279-015-0354-3)) |

**In ZBall units** (`translate.js`, the game's own scales; from Balanced 75, strength from 60):

| Real change | ZBall rating change |
|---|---|
| Sprint speed -5.5% (a decade of masters ageing) | **-12 speed** (about -1.2 a year) |
| Jump height +8.7% (a plyometric block) | **+5 vertical** (+2.7 for +4.7%) |
| Jump height -10% (a decade, if jump height falls like power: my guess) | **-6 vertical** |
| Bench 1RM +18% / +31% / +34% (a college career) | **+17 / +29 / +32 strength** |

Scales used: speed 0.032 m/s a point (7.0 m/s at 75, 7.76 at 99); take-off 0.039 m/s a point; strength 1.18 kg of one-rep max a point
(112 kg at 60, 158 kg at 99). The height ceilings the game applies today (`ratingCeiling`) are: speed 99 up to 1.95 m, 92 at 2.05, 85 at 2.15, 78 at
2.25 m. Strength is 67 at 1.75 m, 86 at 1.85, 99 from 1.95 to 2.05, and 82 at 2.15 m and up. So a strength gain of +30 from 60 runs into the ceiling for short and very
tall bodies.

### 1d. Reaction and reading the game

- **Simple reaction time** hardly slows until about 50. **Choice reaction time** (picking among options) slows throughout adult life,
  and its spread grows. Der and Deary 2006, Psychology and Aging, UK Health and Lifestyle Survey, n 7,130 adults
  ([doi 10.1037/0882-7974.21.1.62](https://doi.org/10.1037/0882-7974.21.1.62)). Sure: a large, general population (not athletes).
- **In a fast game:** StarCraft 2 players' in-game response speed starts slowing at **24**. Press reports say a 39-year-old is about
  150 ms slower than an equally ranked 24-year-old. That figure is from press coverage, and I did not check it in the paper. Expertise did not slow the decline,
  but older players used game tools that lower the mental load. Thompson, Blair and Henrey 2014, PLoS ONE 9(4) e94215, n 3,305, ages 16 to 44.
- **Reading a shot:** professional players predicted whether a free throw would go in **earlier and more accurately** than coaches
  and journalists who watch just as much, before the ball left the hand, from the shooter's body. Aglioti et al. 2008, Nature
  Neuroscience ([doi 10.1038/nn.2182](https://doi.org/10.1038/nn.2182)). This is a difference between experts and others, not a rate of learning.
- **How much practice explains:** deliberate practice explains 18% of the differences in sports performance overall, but **1% among
  elite performers**. Elite athletes did not start their sport younger than others. Macnamara et al. 2016, meta-analysis
  ([doi 10.1177/1745691616635591](https://doi.org/10.1177/1745691616635591)).
- **What it means for a game:** reading improves with experience (the assist and two-point curves keep rising into the mid-20s),
  while raw response speed slowly falls. That fits ZBall's split, where reaction (`defReaction`, `iqReadLag`) is separate from IQ.
  A rate of improvement for read time in ms per season: **none found**.

### 1e. What limits each thing (summary)

| Thing | Can it move? | Limit |
|---|---|---|
| Height, wingspan | No, after about 18 to 19 | Fixed for an adult career |
| Speed | Almost not by training; falls with age | The body (the height ceiling); ZBall already caps it by height |
| Vertical | A little by training (+3 to +5 points from a block); falls with age | The body; ZBall caps it by height |
| Strength | The most trainable (+17 to +32 points over 4 years), with the biggest gains early | ZBall's strength ceiling by height |
| Quickness | Some by training (no adult rate found) | ZBall's lane-agility ceiling by height |
| Free throws | About ±3 pts real change a year; +0.5 a year to the mid-20s | No physical limit found; 99 is defined per rating (player-model Q1) |
| Threes | Real change too small to see under the luck in the NBA | As above |
| Reading the game | Improves with experience; raw speed slows from about 24 | None found |

---

## Part 2. Games: how they make players improve, and what players said

| Game | How players improve | What players liked | What felt like grinding or fake |
|---|---|---|---|
| **NBA 2K MyCareer** (2K25 to 2K27) | Two gates. **VC** (a currency, also sold for money) buys each attribute point. **MyPoints**, earned by playing, raise the cap on overall (from 85 to 99, +1 a meter). Height, weight and wingspan set each attribute's highest possible rating in the Builder; Cap Breakers add up to +5 under that limit. Badges were earned by using them in games (2K25), and from 2K27 by tokens from discipline meters | The body limits are like ZBall's: height and wingspan cap what you can reach. Earning a badge by doing the thing | Reviews call it pay-to-win: about **372,000 to 400,000 VC** to reach 99 overall. 200,000 VC costs $49.99, and reaching 85 from 60 is about $50 (The Escapist, via SixthAxis and Twinfinite). One reviewer said one or two hours of play earns one attribute point (VideoGamer). Players were angry when free daily VC was cut (Dexerto, Steam). In 2K17, players disliked hard caps that blocked builds (Hashtag Basketball) |
| **Basketball GM** | Once a year, by age and current ratings, with coaching rank having some effect; young players improve, old ones decline. Shooting and post skills improve more often than rebounding or passing. Age mostly takes athleticism. Since 2018, "potential" no longer drives growth: it is only a forecast (the 75th percentile of simulated careers). Young players improve mainly through two IQ ratings. "Horrible shooters never become great shooters" (the developer's own blog). Height can rise a little in young players | The simulation feel; its forecast is honest about uncertainty | Development has a random part, and a setting can make it follow real careers. I found no sourced player complaints |
| **Madden franchise** | XP from weekly, season and milestone goals and from in-game play; goals pay the most. Four development traits (Normal, Star, Superstar, X-Factor) set how fast XP comes. Regression comes from age, poor play and injury, mostly in the off-season (EA Help) | Goals give a reason to play a certain way | Critics: traits are almost never lost once gained, and about 50 X-Factors fill a league by later seasons; badges that don't fit the player (a cornerback earning a run-stopping X-Factor); you can bench an X-Factor and lose nothing. "Linear, predetermined" (Operation Sports) |
| **Football Manager** | Current ability (CA) and potential ability (PA), both out of 200. PA is the ceiling and is random per save for young players. Growth comes from training, match experience and age, and a higher league speeds it. Hidden personality traits (professionalism, ambition) matter. Training steers where growth goes; how much there is depends on the gap to potential (from `growth.md`) | The depth; youth development is the heart of the game | PA is a hidden die. Fans say the CA-to-PA gap matters more than PA itself |
| **EA FC 25 Career** (from `growth.md`) | "Dynamic potential": potential rises or falls with how a player performs; match XP | Performance-driven growth | Forum complaints that potential drops for no visible reason |
| **Oblivion / Skyrim** (from `growth.md`) | A skill improves as you use it | Intuitive | It rewards repetition, not value, and leads to grinding |

**The pattern.** Players accept limits set by the body (2K's height caps) and growth from doing the thing (2K badges, Elder Scrolls).
What they reject is paying for points (2K VC), growth that has no visible reason (EA FC), status that never moves (Madden traits),
and rewards for repetition with no value (Oblivion). Sources: the reviews and help pages named in the table, listed at the end.

---

## Part 3. Four ways it could work in ZBall

What every option keeps:
- **A rating stays a body.** Speed is m/s, vertical is take-off m/s, strength is kg of one-rep max, and quickness is acceleration
  (`src/ratings.js`). A shooting rating sets how wide the green is (`greenSizePerPoint`, 1.5% of the window a point, `src/shotmodel.js`)
  and the make chance below 75. So "a better shooter" means a wider window to release in, the same as real release consistency.
- **Height and wingspan never change** in an adult career (1c). The ceilings by height (`ratingCeiling`) stay the limit.
- **The budget** (`docs/rating-budget.md`) can price any change. Each point above 25 costs more than the one before (`costCurve` 1.5).
- **No dice where a body can decide.** In every option below, the same history gives the same change.

Below, "a season" is the season of `seasons.md`. CJ said one season is enough for the concept (`growth.md`, Q4).

### Option 1: The body ages on a fixed curve (age only)

- **What changes:** every rating moves once a year, on the player's birthday or in the off-season, by a sourced amount for his age.
  Nothing he does changes it.
- **By how much** (each from Part 1):
  - Speed: 0 up to 30, then -1.2 points a year from the masters rate, which is for ages 40+ and is a stretch when used at 30 to 38.
  - Vertical: 0 up to 27 (Allen and Hopkins), then -0.6 a year. That is a guess: jump height assumed to fall like power.
  - Strength: +4 to +8 a year from 19 to 23 (the college gains spread over 4 years, front-loaded), then flat.
  - Free throws, mid-range and close shots: a rise worth about +0.5 pts of make % a year to 26, flat to 30, then -0.4 a year (1a).
    Turning pts of make % into rating points needs a sim run (see "Still to do").
  - Threes: flat (1b).
  - Reaction and read lag: +0 ms to 24, then slower. The size per year is **none found**; StarCraft's 150 ms over 15 years
    is press-reported.
- **From what:** age only.
- **Keeps the rules:** yes. It is the same for people and bots, a body number changes, and there are no dice.
- **Gives up:** the player cannot steer it. It is Basketball GM without the random part.

### Option 2: Grows with what the body does (reps, no outcomes)

- **What changes:** each rating moves toward a target that the player's **work** sets, within an age envelope (Option 1's
  curve as the middle) and under the height ceiling.
- **From what:** counted reps, never results. Shots released at a range (in games, practice and the shot drill), sprints run,
  jumps made, contact held, minutes. A make is never counted: in ZBall's model, the make chance holds part of the outcome
  (`shotmodel.js`). Counting releases instead keeps luck out of growth. The meter timing error of each release is a physical
  measure of how well the release was grooved, and could set the size of a rep's value. That is my design suggestion, not sourced.
- **How much:** each rep adds a little, with diminishing returns. The first year of training gives the most, as in all three college
  studies. Total a season is capped per skill from Part 1: strength up to about +8 a year young, vertical up to about +3,
  speed about 0, free throws about +1 pt of make % with heavy work. That is the real one-year spread of 3.4 pts (1b); the cap's size is a
  choice for CJ. Unused skills keep their level for one season. The fade rate is **none found**; `blind-review-responses.md` notes that well-learned motor skills fade
  little over a season.
- **When:** in steps, weekly in a season or once in the off-season, each with its reason in the ledger ("+2 free throws: 1,400
  releases in practice").
- **Keeps the rules:** the same rules for bots, who earn reps by what they choose to do (this is what growth.md's John A / John B is).
  No dice. Watch for a feedback loop: more minutes give more reps, which give more growth (`blind-review-responses.md`). The caps
  per season are what stop it running away.
- **Gives up:** risk of grinding, like Oblivion. A cap per season and diminishing returns are the guard.

### Option 3: Points to spend, from age and work (a budget that moves)

- **What changes:** each off-season, the player gets a sum of build-budget points (the same currency as `buildOverall`) and
  spends them under three limits: the height ceiling, an age limit per rating, and a most-per-off-season per rating from Part 1.
  The per-off-season limits would be speed 0 to +1, vertical +3, strength +8, shooting about the size of a 1-pt make change. With age, the
  sum turns negative and the player chooses what to lose, within an age floor for athletic ratings.
- **From what:** age sets the sum, and work (Option 2's reps) can add to it. Bots spend by personality (`growth.md`, stage C).
- **Keeps the rules:** yes. The budget already prices value, so the player cannot buy a better build than he pays for. The same for
  bots. No dice. No currency for sale, unlike 2K's VC, which players hate.
- **Gives up:** less realism in where growth goes (a player could pour points into a skill he never practised).

### Option 4: The off-season is played (a camp of physical tests)

- **What changes:** before a season, the player runs drills inside the game engine: sprint, lane agility, jump, shooting at each
  range. The engine measures each drill (seconds, centimetres, release timing). The training effects from Part 1 move his ratings
  toward what was measured, within the per-season caps and the age envelope.
- **From what:** what his body does in the drill. Bots run the same drills with their own reaction and IQ.
- **Keeps the rules:** the physics settles the outcome, and the drills are the same for people and bots. No dice. A human's own skill at the drill
  feeds his player's growth. Whether that is wanted is CJ's call: it means a skilled human grows a player faster than a bot would with
  the same body.
- **Gives up:** it needs drills built, and a human may find it a chore. Rough guess: it is the most work of the four.

### Where these pull against the rules, plainly

- **Potential is random.** Player-model decision Q11 (16 Dec) makes potential random per player, with hints. That is a die rolled
  once per career, and it pulls against "no dice where a body can decide". None of the four options above needs it: the ceilings come from height,
  and growth from age and work. If CJ wants surprise late bloomers like real careers (about 13% of free-throw shooters gain 5+ pts in a year, though
  much of that is luck), something has to be random or hidden, for example a per-player trainability set at creation.
  **Nothing physical can stand in for it**, because real differences in trainability are mostly genetic. Macnamara: practice explains 1% among elites.
  That is CJ's choice.
- **Performance-based growth** (EA FC, Madden XP for good games) would use outcomes, which include ZBall's make chance. Option 2 counts
  reps to avoid that.

---

## Still to do, and what is in the way

- **Make % to rating points:** turning +1 pt of free-throw make % into ZBall rating points needs a shooting drill run per rating
  in the headless sim (for example `npm run sim` with the free-throw rating set at 70, 75, 80). I did not run it. For a human with good
  timing, the rating above 75 only widens the green, so his make % may not change at all. That is worth knowing before choosing.
- **Sourced numbers not found:** quickness training in trained adults; the rate of weight change in an off-season; a read-time gain
  per season; per-skill aging for dribbling and passing; the fade rate of an unused skill.
- **Brahme and Franks' exact peak ages** per measure are in a figure I could not read as text.

## Sources

- My own runs: Basketball-Reference season totals, 2005 to 2025 (basketball-reference.com/leagues/NBA_<year>_totals.html). The scripts and outputs are in `out/improve/`.
- The research papers below were found through PubMed (DOIs inline above): Kalén 2021; Korhonen 2003; Bagley 2019; Markovic 2007; Ramirez-Campillo 2022;
  Rhea 2003; Stodden and Galitski 2010; Jacobson 2013; Allen and Hopkins 2015; Der and Deary 2006; Aglioti 2008; Macnamara 2016;
  Mah 2011; Silva 2025; Botsi 2024.
- arXiv: [Brahme and Franks 2026, 2609.33752](https://arxiv.org/pdf/2609.33752); [Wakim and Jin, 1403.7548](https://arxiv.org/pdf/1403.7548).
- Thompson, Blair and Henrey 2014, PLoS ONE ([doi 10.1371/journal.pone.0094215](https://doi.org/10.1371/journal.pone.0094215)); [press: Discover](https://www.discovermagazine.com/over-the-hill-cognitive-speeds-peak-at-age-24-11252).
- Hoffman, Ratamess and Kang 2011, D-III football (seen through [UCF STARS](https://stars.library.ucf.edu/facultybib2010/1389) and [Newswise](https://www.newswise.com/articles/view/580158)).
- Height: [Cleveland Clinic](https://health.clevelandclinic.org/when-do-men-stop-growing), [Duke Health](https://www.dukehealth.org/blog/growth-plates-what-you-need-know).
- Basketball-Reference blog, [FT% spikes mailbag](https://aws.basketball-reference.com/blog/index9e27.html?p=4600).
- Basketball GM: [manual](https://basketball-gm.com/manual/), [2014 development post](https://zengm.com/blog/2014/09/revamped-player-development-algorithm/), [2018 ratings and development](https://zengm.com/blog/2018/02/player-ratings-and-development-beta/).
- NBA 2K: [MyPLAYER Builder (2K26)](https://nba.2k.com/2k26/courtside-report/myplayer-builder/), [Operation Sports, MyPoints](https://www.operationsports.com/nba-2k26-how-to-use-mypoints-explained), [Twinfinite, 99 overall VC cost](https://twinfinite.net/guides/nba-2k25-99-overall-max-build-vc-cost/?amp=1), [VideoGamer review](https://www.videogamer.com/reviews/nba-2k25-review), [RealSport101 review](https://realsport101.com/article/nba-2k25-review-another-slam-dunk-of-microtransactions), [Dexerto](https://dexerto.com/nba-2k/nba-2k25-players-furious-as-free-vc-rewards-have-been-nerfed-2890735), [Hashtag Basketball on 2K17 caps](https://hashtagbasketball.com/nba-2k/content/nba-2k17-mycareer-the-problem-with-attribute-caps).
- Madden: [EA Help, progression and regression](https://help.ea.com/en/articles/madden-nfl/progression-regression-franchise-mode/), [Operation Sports, progression](https://www.operationsports.com/how-maddens-progression-system-in-franchise-mode-gets-things-entirely-backwards), [Game Rant](https://gamerant.com/madden-23-franchise-season-player-progression-overhaul-needed/).
- Football Manager: [FM Scout, CA and PA](https://www.fmscout.com/a-current-and-potential-ability-guide-2022.html), [Football Manager Blog](https://www.footballmanagerblog.org/2018/04/football-manager-current-and-potential-ability.html), and the sources in `growth.md`.
