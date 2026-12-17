# Brief for a blind review: ZBall's player model, its simulator, and what we think we have learned

Written 17 Dec 2026 for reviewers who have not seen the project. You do not need any other file: everything you need is
below. Please read it as a sceptic. We want to know where we are wrong, where our numbers say less than we think, and
what a real basketball game (or the real NBA) would make of our claims.

## 1. Your job

You are a blind reviewer. You have not built any of this and owe it nothing. Please:

1. **Check our claims** (section 8) against what you know of real basketball, sports science, game design and
   simulation. For each: likely true, likely false, or unknown, and why.
2. **Look for circularity:** places where our simulator only reads back a rule we wrote and we treat it as a discovery.
3. **Judge the stat sheet** (section 5): which numbers are meaningful, which are measurable in a game, which mislead,
   and what is missing.
4. **Judge the career design** (section 6): will it produce believable careers, or something that looks like data but
   is really our assumptions compounded?
5. **Propose tests** that would tell us we are wrong.

Say plainly when you do not know. Mark what is your own estimate and what comes from a source you can name. Please use
the response format in section 10.

## 2. What ZBall is

ZBall is a basketball game in the browser, built by one person (CJ) with AI agents. It aims for a **realistic feel**
(real ball, rim, body and reach numbers, physics) shown **arcade style** (isometric camera, stick-figure players). Today
the real game plays mostly 1 against 1 and 2 against 2 with physics bodies and a shot meter; 5 against 5 is being built
now. Bots (computer players) have ratings, tendencies and a basketball IQ.

Design rules that matter here:

- Outcomes are predictable; the ball is lost only by another player's action; your input decides what you attempt.
- **Counters, not dice:** prefer visible, physical counters (position, reach, timing) to hidden probability overrides.
- Every tuning value is a slider.
- Proposed, not yet adopted: **the body gates everything** (what a player can do is limited by his height, reach,
  jump, speed and strength).

## 3. The player model

A player is a body plus four layers (from a research report the project commissioned; numbers of fields are the
report's proposal, not all built):

| Layer | What it says | Scale | Size |
|---|---|---|---|
| Body | Height, wingspan, standing reach, mass, hand size | Measured units | 6 |
| Ratings | How well he executes an action when rested and unhurried | 0 to 99 (a typical pro about 75) | 38 |
| Tendencies | How often he picks each option at a named decision point (shoot on the catch, drive, pass first, cut...) | 0 to 1, measured from his own play | 54 |
| IQ | How quickly and accurately he reads the floor and chooses | 0 to 99 | 35 |
| Personality | Who he is: 7 traits (discipline, composure, drive, harmony, team-first, spotlight, curiosity) and 3 career motives (winning, money, belonging) | Percentile 1 to 99 | 10 |

Decisions the owner has made that constrain the model:

- **No presets or roles:** tendencies belong to each player and are measured from his own play; there are no position
  archetypes.
- **Shot location comes only from how the bot chooses to play**, never from role data.
- **Badges** are discrete perks that change behaviour, each with a stated, visible effect, earned by doing the thing.
- **Potential** is hidden, randomised per rating, and revealed only by scouting hints.
- **Personality traits are generated independently** of each other and of ratings.
- **Body caps are soft:** past the line a body sets, a rating can still rise but costs much more of the build budget
  (so an 8-foot-wingspan elite shooter is possible but pays for it everywhere else). The purpose is balance, not
  realism: to stop one build dominating, and to stop a cycle of counter-builds (shooters force shot blockers, blockers
  force speed, and so on: "rock, paper, scissors").
- **Personality is mostly backstory for a player's current level:** whatever it did to him in the past is already in
  his ratings and tendencies; from now on it acts through growth, ageing, burnout, chemistry and small visible moments.

## 4. The simulator ("Paper League") and what it showed

### 4a. What it is

A research simulator, separate from the game, written to test the player model quickly. It plays basketball as
decisions and dice on a 2D court (players are dots), 5 against 5, half court or full court with transition. It is fast:
about 500 full-court 48-minute games a second on a 12-core desktop.

**How a decision works (the report's model).** The ball handler has options (shoot from here, drive, pass to each
teammate, hold). Each has a true value in expected points. IQ adds noise to what he sees and sets a tolerance band
around the best option he sees; his tendencies choose among the options inside the band; personality shifts weights
in visible states (a hot hand, tilt after misses). Ratings and base rates decide the result. A second mode copies the
real game's bots instead: the tendency is added to each option's score, IQ adds noise, the best score wins.

**Off the ball:** every beat (about 3 seconds) each player without the ball chooses to hold his spot, relocate to an open
spot or cut; defenders take time to follow, so movement can create openness.

**Base rates.** Make chances by zone and by closest-defender distance, free throws, turnovers and offensive rebounds come
from a switch: real NBA 2024-25 league averages, or numbers measured from the real game's own bot-against-bot games.
Zone make rates are solved so the league average matches the base rates, because a league average already includes who
takes which shots. The shot mix is not calibrated; it comes from how players choose.

**Growth (built, lightly tested).** After each game a player grows from what he did: ratings he used close part of the
gap to their potential (scaled by personality-derived work rate and coachability, and by age against three ageing
clocks: athletic peaks first, finishing next, touch last); unused ratings slip slowly; tendencies move toward what he
did that game measured against the league; IQ reads grow with use and fade without; personality barely moves.
Fastest to slowest: tendencies, IQ, ratings, personality.

### 4b. Known limits of the simulator (stated by us)

- **No body yet.** Height only nudges rebounds. There is no reach, release height, block rating or rule about who can
  dunk. Every price we measured is skewed toward what the engine does model.
- **Hero ball.** The defence never leans toward the biggest threat, so the best player's option stays the best one
  every time.
- **Too few assists** (about 39 to 45% of baskets assisted against 64% in the NBA), shooting a little high.

### 4c. What the first overnight run produced (17 Dec, 30,000 random players)

**Pickup stage** (7.4 million games; every game draws two random teams of 8 from the pool, so teammates and opponents are
random and a player's plus-minus is his own). Noise per player ±0.36 net points per 100 possessions, spread between
players 9.7.

- Overall rating explains r = 0.91 of a player's value (1.2 net points per 100 possessions per rating point).
- **Usage** (share of team possessions a player ends while on the floor) by overall: 60-64, 5%; 70-74, 19%; 80-84, 51%;
  90-94, 91%. The NBA's highest is about 35%. Stars average 2 to 5 assists per 100 possessions.
- League: 1.27 points a possession (NBA 1.145), effective FG 61% (54%), assisted 39% of baskets (64%).
- **Prices** (net points per 100 per standard deviation of the field, all fields estimated together by ridge
  regression): on-ball defence 2.1, top speed 1.6, rebounding ratings about 1.0 each, three-point 0.95. Strength 0.06,
  height -0.12. **Every tendency under 0.25; every personality trait within ±0.05.**

**Fixed-teams stage** (5.6 million games; 3,750 teams of 8 that stayed together). The best five's overall explains
r = 0.89 of a team's margin. Beyond talent: shooters in the best five +0.12, ball handlers +0.11, average IQ +0.09,
mix of shooting styles 0.01, pass-first tendency 0.00, team-first personality 0.01, rim protectors -0.07
(correlations with the margin talent does not explain; noise about ±0.016).

**Real-game numbers stage** (1.6 million games, base rates measured from the real game). The same players turn the league
into a three-point league: 70.5% of shots are threes (NBA 42%), because the real game's shots from 3 to 10 feet go in
31% of the time (NBA 46%). The three-point rating becomes the most valuable field.

**Our own reading:** the run proves the measuring pipeline works. The owner does not treat the numbers as findings about
the game: the simulator is a different engine with known gaps. The plan is to build the same measuring into the real
game's headless mode and collect real data in short runs, reading trends as hints of what to investigate (if fast
slashers dominate, check whether movement lets players run in a straight line too easily).

**Measurements we found in the real game itself** (24 of its own bot-against-bot 1v1 games; measured, not diagnosed):
wide-open jump shots go in 8% of the time (179 of 188 were released early on the shot meter); the box score misses 14%
of field-goal attempts that the shot record holds; free throws come at twice the NBA rate per shot and go in 92%.

## 5. The player stat sheet (a mock-up)

A ten-screen player sheet, deliberately over-full, so the owner can choose what stays. Every number on it is made up.
Screens and contents:

1. **Overview:** condition (energy, heat streak, morale, form, injury, workload), rating and IQ group averages, season
   averages, best and worst ratings, last five games, signature tendencies, badges, quirks.
2. **Ratings:** all 38 in six groups; each with its value, a potential mark with a hint word ("a real talent", "has
   potential", "some room", "seems lacking"), a hatched zone beyond his body's soft cap, change this season, a note. A
   body table: height, wingspan, reach, mass, hand size, body fat, vertical, sprint and agility, each as a percentile for
   his height.
3. **Tendencies:** 54 in eight groups (volume and role, shot selection, handling and finishing, passing, post, off the
   ball, defence, tempo and late game), each his measured rate against the league's typical rate, with a trend; a
   play-type mix with points per possession by type.
4. **IQ:** 35 fields in seven groups, each with what it looks like in play ("160 ms to see a defender move"); measured
   judgement on top: value lost per decision against the best option available, how often he took the best option,
   decision speed.
5. **Stats:** averages, shooting splits, advanced (true shooting, usage, net per 100, on/off), shots by zone, per 100
   possessions, defence (opponent FG when he guards, contests, deflections), off-ball movement (metres per possession,
   cuts), game log, career.
6. **Badges:** tiers from Bronze to Hall of Fame, each with an exact effect, how it is earned and progress.
7. **Quirks and personality:** visible habits from personality and tendencies ("heat check: after two makes he takes 35%
   more shots", "tilts after misses", "always goes right"), each with where it comes from and how often it showed;
   the 7 traits and 3 motives; derived values (coachability, mental toughness, leadership, burnout risk); a personality
   label.
8. **Growth:** ratings that moved and why, three ageing clocks, tendencies that drifted and why, training focus.
9. **Scouting and threat:** his threat rank on his team and how defences guard him (share of help he draws, how often
   doubled), hot zones, a scouting report opponents read, matchups, how confident the scouts are.
10. **Career:** salary, sponsors and credits (the game has no purchases: credits come from salary, sponsors and
    bonuses), relationships and chemistry, awards, background.

A related design idea, **threat**: each defence holds a threat estimate for every attacker and a fixed budget of
attention (help defence) to spend on them; attention given to the star is taken from someone else, the estimate updates
during the game (a role player who hits three open shots climbs the list), and defensive IQ sets how fast and how well.

## 6. Career progression, as designed

- Growth only from play: reps close part of the gap to potential, unused ratings slip; tendencies move fastest, then IQ,
  then ratings, then personality.
- Three ageing clocks (athletic, finishing, touch) peaking at about 24, 26 and 28.
- Potential hidden, revealed by scouting and hints.
- Personality acts on growth rate, coachability, burnout and chemistry; its in-game effects are kept small and visible.
- Planned experiments:
  - **John A and John B:** one 19-year-old copied onto a strong team and a weak team for a season. Our written
    expectation was that on the weak team his shooting tendencies rise first, his passing reads fade next and his
    passing skill barely moves. The simulator did **not** reproduce this: the copy on the weak team got the ball and
    grew at everything (passing reads included); the copy on the strong team barely touched the ball and stalled.
  - **Fixed against free tendencies:** the same player twice, tendencies frozen in one copy, free in the other.
  - **Same personality on many different players,** and **the same player with many personalities,** to separate what
    personality does from what the player would have done anyway.
  - A **style-diversity check:** whether all players converge on one style. Over six simulated seasons styles did the
    opposite: they spread apart every season (a feedback loop: a tendency follows what he did, which follows his
    tendency).

## 7. The concern we most want checked: feedback loops and circularity

With millions of games, chance is not the risk (the noise is tiny). The risk is that the simulator can only show what
its rules allow: if a growth rule says "a driven player grows faster", the data will show driven players growing faster.
Small built-in advantages also compound over a career (he grows, plays more, gets more reps, grows more), so a 5% edge in
a rule can become the gap between an all-star and a role player.

Our proposed safeguards:

1. Label every effect an **input** (a rule we wrote, with its size and source) or an **output** (measured, stated by
   no rule). Only outputs are findings.
2. **Switch the effect off and compare;** the difference is exactly what our rule caused.
3. **Size inputs from real data** (we use: personality traits correlate with athlete performance at about r = .15 to
   .2, from a meta-analysis of 18 studies and 4,101 athletes) and check outputs against real shapes (how often a
   specialist becomes a star, ageing curves, career length).
4. **Measure amplification:** an effect's size per game against its size per career.
5. **Vary each rule's strength** across a plausible range; keep only conclusions that survive.
6. With many traits and outcomes, **find a trend on one batch and confirm it on a fresh one.**

## 8. Claims to check

Please judge each: likely true, likely false, or unknown, with your reason.

1. In a pickup pool with random teammates and opponents, a player's on-floor net points per 100 possessions measures his
   own value with little bias.
2. In the report's decision model (IQ narrows the options to a band, tendencies choose inside it), tendencies matter
   little for good-IQ players, so identity cannot come from tendencies unless the band is wider or tendencies are part of
   each option's score.
3. Hero ball in the simulator is caused by a defence that never leans toward the biggest threat; a threat-and-attention
   model (section 5) is the right fix, rather than a cap on a star's shots.
4. If a game's close-range shots go in at 31% (against the NBA's 46%), bots that choose well will shoot threes on about
   seven shots in ten.
5. Personality has little effect on single-game performance in real athletes, and its real weight is in development,
   burnout, fouls, coachability and team climate.
6. Measuring IQ as "value of the option chosen minus value of the best option available" is a sound way to measure
   decision quality from play.
7. Soft body caps on skill ratings (a rating can pass the body's line at a steep cost) will produce many viable builds and
   avoid both a single dominant build and a rock-paper-scissors cycle of counter-builds.
8. Growth from reps alone (players improve the skills they use) will produce believable careers. In particular: does
   the John A / John B result (the player who gets the ball improves at everything) match real development, or should
   some skills fade when used less even while the player is busy?
9. Tendencies drifting toward what a player did, measured against the league, will spread styles apart rather than
   collapse them, and this is a risk worth controlling.
10. A pool of 30,000 random players with several thousand games each is large enough to price about 50 fields and their
    interactions.
11. Calibrating the simulator's make rates so the league average equals the real league average is legitimate, given
    that the real average already includes who takes which shots.
12. A player sheet showing potential only as hints, personality in full and every badge's exact effect is both honest and
    good for play.

## 9. Questions for you

1. Which numbers on the stat sheet (section 5) are meaningful to a player, measurable in a game, and not misleading?
   Which would you cut first? What is missing?
2. What would you expect real career outcomes to look like (for example, how often a role-player specialist becomes an
   all-star, typical peak ages for athletic and skill traits, career length), and where can those numbers be found?
3. Where in our design is a feedback loop most likely to run away, and how would you detect it early?
4. Which of our safeguards in section 7 is weakest, and what would you add?
5. Is "threat" (a defence's attention budget) realistic? Do real coaching staffs reason that way, and is there data on
   how defensive attention shifts during a game?
6. For balance between builds: what methods do competitive games use to measure whether a meta has collapsed or become
   cyclic, and which apply here?
7. Anything we have not thought of.

## 10. Response format

Please answer in this order, in plain language:

1. **Verdicts on the twelve claims** (section 8): a table with claim, verdict (likely true, likely false, unknown),
   confidence (high, medium, low) and one or two lines of reasoning. Name your sources where you have them; mark your own
   estimates as such.
2. **Circularity:** the places where you think we are reading back our own rules, most serious first.
3. **The stat sheet:** keep, cut, add, with reasons.
4. **Career design:** what will look believable, what will not, and the tests you would run.
5. **Answers to the questions** in section 9.
6. **Anything else.**

Thank you. Being told we are wrong early is the most useful thing you can give us.
