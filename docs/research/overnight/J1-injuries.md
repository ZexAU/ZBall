# J1: Injuries (research only, nothing built)

1. Real basketball injuries are rare per minute: about one that costs a game for every 1,600 minutes a player is on the floor, so at real rates a 10-minute 1v1 would see one about every 80 games and a 5v5 about every 16.
2. The clearest causes are physical, things the game could see: most filmed ankle sprains come from landing on another player's foot, about half of sudden game-costing NBA injuries involve contact, and a player hurt once is several times more likely to be hurt there again.
3. Every big sports game (2K, Football Manager, EA FC, Madden, Basketball GM) decides injuries by chance (a dice roll, sometimes with a hidden proneness), and players' main complaints are sliders that seem to do nothing and injuries that only happen in simulated games; of the games I looked at, only fighting games (UFC, Toribash) build injury from hits alone, with no roll.
4. Four ways it could work here, from none, to short "knocks" from hard landings and collisions that slow a body for a few minutes (no chance), to wear that builds across games (no chance, but needs a season mode), to real dice-rolled injuries (which break the "no dice" rule); laid out below, no pick made.
5. In today's bot games the stamina maximum never fell for anyone, and bodies meet over 130 times a live minute, often fast: anything built on either needs those checked by eye first.

Status: finished within the time limit. Nothing built; the game's files were not changed.

## 1. People: sourced
All numbers below are from abstracts read through PubMed (21 Dec); full texts were not read unless said. Ids in brackets are listed under Sources.

### 1.1 How often
| What | Number | Who, how many | How sure | Source |
|---|---|---|---|---|
| Injuries that cost an NBA game | **6.2 per 10,000 player-minutes** in the regular season (95% CI 6.0 to 6.5); 6.9 preseason; 2.8 playoffs | NBA, 2013-14 to 2018-19, 552 to 606 players a season, the league's own audited medical records | Strong (whole league, 6 seasons) | [mack2024] |
| All injuries reported by team staff | 1,550 to 1,892 a season; 34 to 39% of them cost a game | same | Strong | [mack2024] |
| How they start | 73% of game-loss injuries are sudden (acute); of those, 44 to 53% involved contact with another player | same | Strong | [mack2024] |
| Ankle injuries | 4.06 per 1,000 game-exposures (one player in one game); sprains 3.71 | NBA 2015-16 to 2020-21 (5 seasons), 554 ankle injuries, public reports | Medium (public injury reports) | [tummala2023] |
| All injuries, college | 7.97 (men) per 1,000 athlete-exposures; ankle sprain the commonest (17.9%); over half kept the player out under 24 hours | NCAA, 2009-10 to 2014-15, 2,308 men's injuries, 176 team-seasons | Strong | [zuckerman2018] |
| All injuries, recreational | 18.3 per 1,000 participations (24.7 per 1,000 playing hours); serious (a week or more out) 2.89 per 1,000; ankle 1.25 of those | Australia, observers courtside, 10,393 participations | Medium (one study, recreational) | [mckay2001b] |
| ACL tears, college | 0.86 per 10,000 exposures over all NCAA sports; men's sports more often by contact, women's more often without | NCAA 2014-15 to 2018-19, 729 tears | Strong | [dewig2024] |
| Most frequent and most costly in the NBA | Commonest: lateral ankle sprain (13.2% of injuries), kneecap-area (patellofemoral) inflammation (11.9%), low-back strain (7.9%), hamstring strain (3.3%). Most games missed: patellofemoral inflammation (17.5% of all games missed), ankle sprains (8.8%), knee sprains (7.4%) | NBA, 17 seasons, 1,094 players, team trainers' reports | Strong | [drakos2010] |
| Rare but severe, NBA | Per year across the league: concussions 9.5 to 14.9, hand fractures 3.5 to 5.5, lower-leg stress fractures 4.8, meniscus tears 2.3 to 3.3, ACL tears 1.5 to 2.6 | Systematic review, 49 studies | Medium | [lian2022] |

**What that means at ZBall's scale (my arithmetic, not a source):** 6.2 per 10,000 player-minutes is about one game-costing injury per
1,600 minutes a player is on the floor, or one per 34 full 48-minute games for one player. In a 10-minute 5v5 game (100 player-minutes)
that is 0.062: about one game in 16 would see somebody hurt badly enough to miss a later game. In a 10-minute 1v1 (20 player-minutes) it is
about one game in 80. Counting every injury the staff wrote down (about 2.6x as many, from the 34 to 39% share above), a knock that does
not cost a game happens about one 10-minute 5v5 game in 6.

### 1.2 How long they are out
| Injury | Time out | Who, how many | Source |
|---|---|---|---|
| Ankle injury, NBA | 55% of them: 2 to 10 games | NBA, 554 ankle injuries | [tummala2023] |
| Ankle sprain, recreational | 45.9% miss a week or more | 40 ankle injuries | [mckay2001a] |
| Hamstring, NBA | 5.5 games on average; 16% re-injure the same hamstring within 3 months | NBA 2019-2022, 181 injuries | [luxenburg2026] |
| ACL reconstruction, NBA | back on court 11.6 months after injury (86% back in the NBA); or 372 days after surgery (84% back) | 58 players [harris2013]; 26 players [defroda2021] | [harris2013], [defroda2021] |
| Achilles rupture, NBA and others | 30.6% never came back (all four leagues); NBA players hit hardest | 62 pro athletes, 25 NBA | [trofa2017] |
| Achilles rupture, NBA | 78% came back; 31% of those were out of the NBA within 3 years | 37 NBA players, 1992 to 2019 | [meadows2024] |
| Facial fracture, NBA | 3.8 games, 18 days on average | 53 players | [salehi2020] |
| Soft-tissue injuries (football, for comparison) | back to matches: hamstring 21 days, lateral ankle sprain back to training 19.9 days, ACL repair 250 days, Achilles 220 days | Meta-analysis, 39 studies, football (soccer) | [wagemans2026] |

### 1.3 What raises the risk
| Factor | What was found | Source, how sure |
|---|---|---|
| Minutes | Odds of injury up 2.87% for each 96 minutes played recently (time-lagged) | [lewis2018]: NBA 2012-15, 627 players, 73,209 player-games, 1,663 injuries. Strong data, small effect |
| Rest | Odds down 15.96% for each day of rest | [lewis2018] |
| Work done in a game | Odds up 8.23% per 3 more rebounds and 9.87% per 3 more shots taken | [lewis2018] |
| Back-to-back games | Alone, not linked to more game injuries; but back-to-backs and away games did predict players who got hurt often; away games were linked | [teramoto2017]: NBA 2012-15, 681 game injuries. Mixed |
| Back-to-back and performance | Winning more likely with one day of rest than on the second night of a back-to-back; shooting stats tell the schedules apart | [esteves2021]: NBA 2016-17, all teams. Performance, not injury |
| Games played and earlier injury | Ankle injury more likely with more games played and with an earlier hip, hamstring or thigh injury; longer absence with more minutes a game, more usage, being taller, and earlier foot, ankle or knee injury | [tummala2023] |
| Earlier ankle injury | About 5 times the odds of a new one (odds ratio 4.94, 95% CI 1.95 to 12.48) | [mckay2001a]: recreational, 40 injured against 360 controls. The clearest single risk factor found |
| Earlier injuries (muscle strains) | Number of earlier leg injuries, age, and recent ankle, hamstring, groin injury or concussion predicted the next muscle strain | [lu2022]: NBA 1999-2019, 736 strains |
| Age, experience | Odds up 3.03% per year in the NBA | [lewis2018]; but [drakos2010] found no link between injury rate and age, height, weight or experience over 17 seasons. Mixed |
| Body size | Odds up 10.59% for a player 6 cm shorter | [lewis2018]; [drakos2010] found none; guards had the most injuries in [torres2022] and [luxenburg2026]. Mixed |
| Load swings (acute to chronic) | Fewer players injured after weeks at 1 to 1.49 times their 4-week average load (36%) than after very low (54%), low (51%) or high (59%) weeks; differences "unclear" statistically | [weiss2017]: one pro team. Weak |
| Jumping volume (patellar tendon) | Greater activity volume and higher body weight and higher jump linked to jumper's knee, but evidence limited or conflicting | [sprague2018]: meta-analysis, 31 studies. Weak |
| Fatigue and landing | After fatigue, men land with changed knee angles and both sexes put more load through hip and ankle; peak ground force did not change | [liu2025]: meta-analysis, 14 lab studies. Lab only; no injury counted |

### 1.4 How it happens (mechanism)
- **Ankle sprains: mostly someone else's foot.** In 445 filmed ankle sprains in court sports, 67% were direct contact; in basketball 76%. The
  single commonest cause (55%) was **landing on another player's foot**, rolling the ankle over the midfoot. Non-contact landings on the
  floor were a third [bagehorn2024]. In recreational basketball, landing was the commonest mechanism (45%) [mckay2001a].
- **ACL: landing or cutting, often pushed.** In 39 filmed basketball ACL tears, contact at the moment of injury in 11; four direct blows to
  the knee (all men); half of the women's cases had a collision or push just before. The tear came 17 to 50 ms after the foot touched
  down, with a nearly straight knee (men about 9 degrees at touchdown) [krosshaug2007]. Feet landed ahead of and outside the body
  in all 10 cases of a later study, but not further than in ordinary game landings [koga2018]: a landing that hurts does not look very
  different from one that does not.
- **Hamstring: a push-off.** 62% non-contact; 42% as the player planted or jumped with that leg, mostly on offence [luxenburg2026].
- **Concussions, facial fractures, hand fractures**: contact by definition (elbows, heads, the ball); no mechanism numbers read.

### 1.5 Playing hurt and coming back
- **Within a game, playing on with a fresh knock: none found** with numbers (no study read measures speed or jump in the minutes after a
  minor injury). The 34 to 39% of NBA injuries that cost no game [mack2024] and the over-half of college injuries that cost under 24 hours
  [zuckerman2018] are the "played through it" share, but nobody measured how those players played.
- **After coming back:** ACL: player efficiency rating 19.3% lower in the first season back, normal in the second; share of games played
  78.5% before, 48.4% and 62.1% the two seasons after [defroda2021]. Harris found the drop was no bigger than in matched uninjured
  players except in games played [harris2013]. Achilles: fewer games, less time, worse stats at one year, matched controls by two years
  [trofa2017]; basketball, with its explosive push-off, worse off than other sports [laprade2022]. Hamstring: game score down 1.1 in the
  short term, 0.8 longer [luxenburg2026]. Severe leg injuries generally: under half still in the NBA two years later; fewer than half back to
  their earlier games and points [bullock2022].
- **Re-injury** is the strongest pattern of all: ankle odds about 5x after an earlier sprain [mckay2001a], 16% hamstring re-injury in 3
  months [luxenburg2026], earlier injuries the top predictors of muscle strains [lu2022].

**What I did not check (people):** full texts (only abstracts); minutes-based rates for each injury type; women's basketball beyond the ACL
line; youth and amateur rates beyond [mckay2001b]; any number for force or speed thresholds at which a real ankle or knee gives way (none
found in what I read; lab ligament-strength studies exist but were not searched).

## 2. Games: how they do injuries
Sources here are developer posts where found, otherwise guides and forums (marked). None gives a game's actual injury formula; nobody
publishes one that I found. Read through web search on 21 Dec; pages were not all opened.

| Game | How an injury is decided | Load, fatigue, proneness | What the player sees and can switch | Source, how sure |
|---|---|---|---|---|
| NBA 2K (MyLeague/MyNBA, since 2K15 "Injuries 2.0") | A chance, made less random than before: earlier versions picked a body part at random after an injury | A durability rating for each of 16 body parts (one knee can be worse than the other); body parts wear over a career and a big injury shortens their life; rare career-ending injuries; a player may come back below 100% and need games to get back | Injuries on or off; separate user and CPU injury frequency; severity, duration, career-ending frequency and "injury effects" sliders | Interview reposts and previews (Bleacher Report, forum threads quoting the OSFTW 2K15 interview): medium. Forum users report the durability and frequency sliders seeming to do nothing (2K17, 2K20, 2K21): anecdotal |
| Basketball GM (ZenGM) | A chance per player; the injury and its length drawn from a list | Since 2019 older players more likely, younger less, citing about 3% more risk a year of age; serious injuries (over 25 games) can lower athleticism "depending on severity and luck"; injury history logged. Playing through minor injuries and past injuries raising risk were named only as plans | Injury list can be edited, imported and exported in League Settings; 2026 default list rebuilt from official NBA injury reports | Developer blog posts 2019 and 2026: strong for what they say; the per-possession rate itself not found |
| Football Manager | A chance in matches and training | Hidden "injury proneness" (1 to 20); also natural fitness, condition, match load, training load, injury history, match sharpness; staff report an overall injury risk | Proneness hidden, seen only through staff opinion (or third-party scouting tools); risk shown as a rating | Fan guides only (fmscout, sortitoutsi, fminside): medium-weak. A guide notes a player rated 16 who missed nothing all season: it is a chance, not a rule |
| EA FC (career) | A chance | Not described by any source read | Injuries on or off in Rules (single player only; not in Ultimate Team or online); injury frequency and severity sliders | Guides for FC 24; forums for FC 25 to 27 report sliders at 99 giving no injuries and at 0 still giving 3-month injuries: anecdotal |
| Madden (and College Football) | A chance in play and in simulated games | "Wear and Tear" (College Football 25, Madden 26, reworked 27): every hit adds wear that lasts across the season; rest and trainers bring it down; worn players play worse and get hurt more | Wear and Tear has its own sliders and can be turned off, separate from the Injury slider | How-to sites and fan blogs: medium-weak. Commonest complaints: long injuries almost never happen in games you play, only in simulated ones; all injuries the same type; raising the slider hurt only the CPU's team |
| EA UFC (3, 5) | **Physical, no roll:** landed leg kicks build leg damage; enough causes a "health event"; a checked kick damages the kicker, two quick checks cause one | Leg health lowers the power of your own strikes; leg damage heals slowest of all damage types | Visible health meters | EA's own tips page (UFC 5) and developer blog (UFC 3): strong |
| Toribash (physics fighting) | **Physical, no roll:** a joint hit with enough force fractures (locks) or comes off | Thresholds per game mode; can be set so low that moving a joint breaks it | Fully visible; threshold is a setting | Wiki and fan pages: medium |

**How players feel (forums and columns, not a survey; anecdotal):** they want injuries to exist but not to wreck a session ("dozens of injuries
a game makes the game unplayable", College Football 26 forum); sliders that seem to do nothing are a repeat complaint across 2K, EA FC and
Madden; one-note injury types and injuries that only happen in simulated games are disliked; an Operation Sports column argues there is a
limit to realism before it gets in the way of fun and that the limit differs by player. A former Madden designer said the old games made
injuries look comic (an ambulance on the field). No formal player survey was found.

**Options games give, collected:** injuries on or off; frequency; severity or duration; career-ending frequency; how much an injury lowers
ratings; separate settings for the user's team and the CPU's; wear on or off with its own impact and recovery rates; an editable injury list.

## 3. Here: the fatigue model read, and ways injuries could work
### 3.1 What the game has now (read)
The fatigue model (`src/fatigue.js`, `docs/research/fatigue.md`, sliders in `src/tuning.js` lines 506 to 531): a fast bar S (0 to its maximum)
drained by R2 sprints (0.085 a second), launches (0.03), dribble moves (0.02), jumps (0.03) and body contact (0.01 a second); refilling toward
the maximum with a 4 s half-time whenever not sprinting (`fatHalf`, real 57 s). A maximum C that loses 0.1 (`fatStep`) for each "stacked" deep
drain (the bar under 0.25 again within 40 s, or before it climbed back over 80% of the maximum), never under 0.3, and comes back 0.05 a minute
walking, standing or at a dead ball. Penalties read the bar against full, from half a bar down: top speed (25% at empty), acceleration (30%),
jump height (6%), jump-shot make chance (17%), release (+0.1 s). Same rules for people and bots; a bar is drawn on the floor under each
player, with the lost part of the maximum darkened (`src/fatigue.js` lines 129 to 155).
Injuries: no code anywhere in `src/` or `data/` mentions one (searched "injur", 21 Dec). The only mentions are in game-mode research
(`docs/research/gamemodes/blind-review-responses.md`), as ideas.
No injury rating, durability or toughness rating exists either (searched `src/` and `data/` for "durab", "toughness", "injur"). No mode
that carries players from one game to the next was found (searched `src/menuplay.js` and `src/stats.js` for "season"); the season and
career ideas are research only (`docs/research/gamemodes/seasons.md`, not read in full). So anything that lasts beyond one game needs such a
mode first.

### 3.2 What load a ZBall body takes today (counted, not watched)
Command: `node out/injuries/loads.js SEED 10` (5v5, full rules, bots on every seat including "You", 10-minute game clock; reads the fatigue
counters and the CONTACT lines of the session log; writes nothing in the game). Seeds 1 and 2; raw output in `out/injuries/run-seed*-10min.txt`
and `loads-seed1.json`.

| Per player, per 10-minute game | Seed 1 (10 players) | Seed 2 (10 players) | Real, for comparison |
|---|---|---|---|
| Seconds sprinting (R2 or a bot's sprint) | 129 to 162 (about 23% of ~640 s) | 147 to 160 | High-intensity actions 8 to 11% of live time, pros (ferioli2020, via `docs/research/fatigue.md`) |
| Launches (from under 2 m/s into a sprint) | 236 to 270 | 231 to 267 | none found |
| Jumps | 9 to 16 | 7 to 17 | 0.9 to 1.4 a minute of live play, so about 9 to 15 (ferioli2020): **matches** |
| Lowest stamina bar | 0.28 to 0.44 | 0.19 to 0.42 | — |
| Deep drains (bar under 0.25) / stacked ones | 0 / 0 | 1 / 0 (one player) | — |
| Lowest maximum (C) | 1.00 for all | 1.00 for all | — |
| Contact meetings, all pairs (incl. team-mates), per live minute | 141 | 134 | none found |
| Closing speed at a meeting: median / 90th percentile / max | 1.78 / 5.94 / 13.74 m/s | 1.60 / 5.75 / 13.01 m/s | none found |
| Meetings closing faster than 3 m/s, whole game | 499 | 424 | none found |

What this says for injuries (facts from the table): (1) in bot games today **the maximum never fell** for anyone in 20 player-games, so an
injury keyed to a worn-down maximum would never happen in bot play as tuned; (2) bodies **meet very often and often fast**: about 45 meetings
a game closing faster than 3 m/s for each player, so a contact trigger on closing speed would fire constantly unless set high. I did not
watch these meetings: how many are real collisions, how many are bodies sliding past or team-mates giving way (M92), I cannot say from counts.
The 13 to 14 m/s maxima are two bodies near full sprint head-on, which looks unlike basketball and is worth watching before any contact
model is built on it. (3) Jumps per minute are already real, so a landing-based model would get a real number of chances.
Not checked: 1v1 and 2v2, people playing (only bots), landing speeds (the help seats log "landed" with no speed), foot-on-foot contact
(foot positions exist in the drawing code, `src/anim.js` line 955; whether they run in the headless sim I did not check).

### 3.3 Ways injuries could work here
Common ground for all four: the rates in section 1 are tiny at ZBall's scale (one game-costing injury per about 1,600 player-minutes): at real
rates a 10-minute 1v1 would see one about every 80 games, a 10-minute 5v5 about every 16. Any option that CJ should actually see in a
session needs a rate well above real, on a slider with the real value beside it, as the fatigue sliders already do (`src/tuning.js` 509 to 528).
And by design principle 2 ("the ball is only lost through another player's action"), an injury can never itself make a player drop the ball:
it can only change what the body does next.

**Option A: none.** Keep only fatigue. What a player sees: nothing new. Chance: none. Fits every standing rule. What it leaves out: rest
between games, minutes, back-to-backs have no consequence beyond one game's bar (the people data say they matter a little: Lewis's 2.87%
per 96 minutes, 15.96% less per rest day).

**Option B: knocks, inside one game, from load and contact only (no chance).** A body takes a "knock" from a physical event over a
threshold, and the knock lowers one body number for a while, then fades.
- Triggers (all already measured by the game or easy to measure): a hard landing (vertical speed at touchdown; today logged only as
  "landed", the speed would need adding), landing on or beside another body (the closest thing to the real top ankle mechanism, 55% of
  filmed sprains [bagehorn2024]; needs foot or body overlap at touchdown), a collision with closing speed and mass over a threshold
  (`src/contact.js` logs both), a plant or launch while the bar is under the deep mark (the hamstring mechanism, a plant or jump, 42%
  [luxenburg2026]).
- Effect: like fatigue, a multiplier on one body number: an ankle knock lowers acceleration and jump, a hamstring knock lowers top speed,
  a knee knock lowers jump; it fades with a half-time of minutes and sits on top of the stamina penalties. A stronger knock could also lower
  the maximum (C) the way stacked drains do today.
- Real numbers available: none for the size of an in-game "playing hurt" loss (section 1.5: none found); the after-return losses (19% lower
  efficiency the first season after ACL [defroda2021], -1.1 game score after hamstring [luxenburg2026]) are season-scale, not minutes.
  Thresholds for force: none found. So every number here would be a proposal on a slider.
- What a player would see: a limp or slower first step, a marker on the floor bar (a second colour), a log line saying which landing or
  hit did it and how hard. Same for bots and people; a bot reads its own knock the way it reads its bar (an ability to rest, not a number).
- Where it pulls against the people data: real injuries are not a simple threshold: filmed ACL landings were not further out of line than
  ordinary landings [koga2018], and plenty of landings on feet do nothing. A threshold makes knocks predictable and learnable, which is what
  the design principles ask for, at the cost of being more regular than real life. That trade is CJ's.

**Option C: wear across games, from load (no chance in play; needs a mode with more than one game).** Each player carries a wear value
per body area, filled by the same events as B plus minutes and jumps, and emptied by rest days (the Madden "Wear and Tear" shape; the
NBA 2K "body part durability" shape). A durability rating per body area sets how much wear it holds. When wear passes it, the player is
out for a number of games set by how far past it went; coming back, the area starts with wear left, so the same area goes again sooner
(the re-injury pattern: odds about 5x after an earlier ankle sprain [mckay2001a], 16% hamstring re-injury in 3 months [luxenburg2026]).
- Real numbers available: risk per minute and per rest day [lewis2018]; time out by type (ankle 2 to 10 games for 55% [tummala2023],
  hamstring 5.5 games [luxenburg2026], ACL about a year [harris2013, defroda2021]); the base rate [mack2024]. The load-swing idea (a spike
  over the 4-week average) has only weak support [weiss2017].
- What a player would see: a wear meter per player between games, "sore" or "out N games" on the roster, the game that caused it in the log.
- Chance: none needed if "wear past durability" is the rule; it can be shown in full, so a player can rest a man before he goes. Where it
  pulls: a fully visible, certain injury is easy to always avoid by resting, so it may never happen in practice; real teams cannot see
  it coming that well (Lewis found risk varies a lot from player to player in ways the data could not explain).

**Option D: real injuries with a dice roll (the 2K, Football Manager, Basketball GM way).** A per-minute hazard from the real base rate
(6.2 per 10,000 player-minutes [mack2024]), raised by load (minutes, rest, rebounds, shots [lewis2018]), earlier injury [mckay2001a, lu2022]
and fatigue; when the roll hits, the injury type and length are drawn from a real table (section 1.1 and 1.2).
- **This needs a dice roll, plainly.** Why nothing physical can do it: the studies show who is more at risk on average, not which landing
  will tear; the game cannot see the tissue that decides it. It goes against "no dice where a body can decide" and "the same input gives
  the same result" (`docs/design-principles.md` 1 and 9). It could be kept out of live play: rolled only between games or in simulated
  games, so nothing in a possession is decided by chance; or a seeded roll so a replay gives the same result.
- What a player would see: the 2K shape: a player goes down or limps off at the next dead ball, "out N games", settings for on/off,
  frequency, severity, and separate user and CPU settings (section 2). Players' complaints with this shape (section 2): sliders that seem to
  do nothing, injuries only in simulated games, one injury type for everything.

**Mixes are possible** (for example B inside a game and C between games, or C with D only for the rare big injuries); I have not worked those
through.

## 4. Not checked
- Full texts of the papers (abstracts only), so subgroup numbers (per injury type per minute, by position) are missing.
- Any real force or speed at which an ankle, knee or hamstring gives way: none found in what I read; not searched in lab ligament studies.
- How much a player loses in the minutes after a fresh knock while playing on: none found.
- Each game's actual injury formula: none published that I found; Basketball GM's per-player rate is in its code, which I did not open
  (no repository tools by rule).
- Player opinion beyond forums and columns: no survey found.
- In ZBall: only bot 5v5 on two seeds; not 1v1 or 2v2, not people playing; the contact meetings were counted, not watched; landing speeds
  and foot positions in the headless sim not checked.

## Sources
People (all via PubMed, abstracts read):
- [mack2024] Mack et al. 2025, Sports Health 17(3):585, NBA 2013-14 to 2018-19. https://doi.org/10.1177/19417381241258482
- [lewis2018] Lewis 2018, J Athl Train 53(5):503, NBA 2012-15. https://doi.org/10.4085/1062-6050-243-17
- [teramoto2017] Teramoto et al. 2017, J Sci Med Sport 20(3):230. https://doi.org/10.1016/j.jsams.2016.08.020
- [esteves2021] Esteves et al. 2021, Eur J Sport Sci 21(1):26. https://doi.org/10.1080/17461391.2020.1736179
- [drakos2010] Drakos et al. 2010, Sports Health 2(4):284, NBA 17 seasons. https://doi.org/10.1177/1941738109357303
- [tummala2023] Tummala et al. 2023, Orthop J Sports Med 11(7). https://doi.org/10.1177/23259671231184459
- [zuckerman2018] Zuckerman et al. 2018, Br J Sports Med 52(4):261, NCAA. https://doi.org/10.1136/bjsports-2016-096005
- [mckay2001a] McKay et al. 2001, Br J Sports Med 35(2):103. https://doi.org/10.1136/bjsm.35.2.103
- [mckay2001b] McKay et al. 2001, J Sci Med Sport 4(2):196. https://doi.org/10.1016/s1440-2440(01)80030-x
- [dewig2024] Dewig et al. 2024, Med Sci Sports Exerc 56(1):29, NCAA ACL. https://doi.org/10.1249/MSS.0000000000003281
- [lian2022] Lian et al. 2022, Am J Sports Med 50(5):1416, systematic review. https://doi.org/10.1177/03635465211014506
- [torres2022] Torres-Ronda et al. 2022, PLoS One 17(2):e0263354. https://doi.org/10.1371/journal.pone.0263354
- [luxenburg2026] Luxenburg et al. 2026, J Athl Train 61(7):490, NBA hamstrings. https://doi.org/10.4085/1062-6050-0318.25
- [harris2013] Harris et al. 2013, Sports Health 5(6):562, NBA ACL. https://doi.org/10.1177/1941738113495788
- [defroda2021] DeFroda et al. 2021, Orthop J Sports Med 9(2), NBA ACL. https://doi.org/10.1177/2325967120981649
- [trofa2017] Trofa et al. 2017, Am J Sports Med 45(12):2864, Achilles. https://doi.org/10.1177/0363546517713001
- [laprade2022] LaPrade et al. 2022, Br J Sports Med 56(9):515, Achilles review. https://doi.org/10.1136/bjsports-2021-104835
- [meadows2024] Meadows et al. 2024, Orthop J Sports Med 12(11), NBA Achilles. https://doi.org/10.1177/23259671241279388
- [salehi2020] Salehi et al. 2020, Laryngoscope 130(12):E824, facial fractures. https://doi.org/10.1002/lary.28690
- [bullock2022] Bullock et al. 2022, PNAS Nexus 1(4):pgac176. https://doi.org/10.1093/pnasnexus/pgac176
- [lu2022] Lu et al. 2022, Orthop J Sports Med 10(7), NBA muscle strains. https://doi.org/10.1177/23259671221111742
- [wagemans2026] Wagemans et al. 2026, BMJ Open Sport Exerc Med 12(2), football return times. https://doi.org/10.1136/bmjsem-2026-003245
- [bagehorn2024] Bagehorn et al. 2024, Am J Sports Med 52(6):1572, 445 filmed ankle sprains. https://doi.org/10.1177/03635465241241760
- [krosshaug2007] Krosshaug et al. 2007, Am J Sports Med 35(3):359, 39 filmed ACL tears. https://doi.org/10.1177/0363546506293899
- [koga2018] Koga et al. 2018, Am J Sports Med 46(2):333. https://doi.org/10.1177/0363546517732750
- [liu2025] Liu et al. 2025, PLoS One 20(5):e0321925, fatigue and landing. https://doi.org/10.1371/journal.pone.0321925
- [weiss2017] Weiss et al. 2017, Int J Sports Physiol Perform 12(9):1238. https://doi.org/10.1123/ijspp.2016-0726
- [sprague2018] Sprague et al. 2018, Br J Sports Med 52(24):1575, patellar tendinopathy. https://doi.org/10.1136/bjsports-2017-099000
- ferioli2020 (jumps a minute) as cited in the game's own `docs/research/fatigue.md`.

Games (web, 21 Dec):
- Basketball GM blog: https://zengm.com/blog/2019/10/improvements-injury-system/ and https://zengm.com/blog/2026/07/updated-default-injuries/
- NBA 2K15 Injuries 2.0 (previews and interview reposts): https://bleacherreport.com/articles/2155867-nba-2k15-announces-myleague-reveals-new-trailer-starring-kevin-durant ; https://forums.operationsports.com/forums/nba-2k-basketball/754715-nba-2k15-myleague-interview-9.html
- NBA 2K sliders (community): https://operationsports.com/nba-2k21-sliders-from-schnaidt1-plus-myleague-setup ; https://forums.operationsports.com/forums/forum/basketball/nba-2k-basketball/881888-another-year-without-in-game-injuries
- Football Manager (guides): https://www.fmscout.com/a-fm18-tips-understanding-injuries.html ; https://sortitoutsi.net/content/67669/guide-fm24-how-to-reduce-injuries ; https://fminside.net/guides/basic-guides/29-avoiding-injuries-in-football-manager
- EA FC: https://ggrecon.com/guides/ea-fc-24-how-to-skip-injuries ; https://forums.ea.com/discussions/fc-26-technical-issues-en/career-mode-injuries-not-occurring-even-with-sliders-maxed/12879413
- Madden: https://allthings.how/madden-27-how-to-turn-off-wear-and-tear-franchise-settings/ ; https://www.inkl.com/news/how-frequent-are-injuries-in-madden-26-franchise-mode ; https://destructoid.com/?p=526062
- EA UFC: https://www.ea.com/games/ufc/ufc-5/tips-and-tricks-hub/leg-damage ; https://ea.com/games/ufc/ufc-3/news/real-player-motion-tech-striking-deep-dive
- Toribash: https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/ToriBash ; https://toribash.fandom.com/wiki/Shoulder
- Opinion: https://forums.ea.com/discussions/college-football-26-discussion-en/injuries/12435259 ; https://www.inkl.com/news/when-realism-stops-being-fun-in-sports-games ; https://www.gamereactor.eu/ea-sports-veteran-gordon-bellamy-reveals-how-nfl-and-madden-games-are-taking-injuries-more-seriously-1629963/
