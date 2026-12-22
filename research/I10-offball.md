# I10: Off the ball and in the head

Brief I10 of `ZBall-I-briefs.md`, done on the game as it was at 15955a0 (unpacked from `ZBall-code-15955a0.zip` into a folder of its own, run only from there). 21 Dec 2026. Scripts in `offball/`.

## The five lines for CJ

1. **There are no screens in the game at all**, yet in the NBA a screen is behind a large share of scoring (the best screeners make 5 to 7 baskets a game happen); it is the biggest off-ball piece missing, and it can be built from bodies alone: a man standing still in a path, and a defender who has to go round him.
2. **The bots off the ball see too much, too soon:** attackers without the ball read every defender where he is right now, and defenders off the ball see the play about a tenth of a second late, while people need a quarter to a third of a second; nobody looks only where he is facing. This is the "the game tells a bot what it couldn't see" rule you already set, still broken off the ball.
3. **Defenders trade men about twice every possession** (about 85 times in a 6-minute 5v5 game) with no screens to cause it; in the NBA a big switches onto the ball handler on only about 1 screen in 10. That is a choice-weight problem, not a body problem, and it is worth a look before learning starts.
4. **Fouls only exist between the man on the ball, the one man next to him and his defender**, so the other eight men in 5v5 can never foul or be fouled; and free throws go in about 9 times in 10 against the NBA's 78%, because a free throw is still a dice roll on the shot model, not a body.
5. **The head is where real players differ most** (seeing the play early, nerve at the line late, staying sharp when tired), and most of it fits your rule as timing (how late you see, how long you take to choose), never as luck; but "nerve" and "the hot hand" are tiny in the data (a few points at the line, nothing on jump shots), so they should be small or left out.

---

Detail for the Mediator below. Every finding has its place (file and line, or seed and command). What is marked **guess** is a guess. What I only counted and did not watch says so: **I watched no game on screen; every game number here is a count.**

## 0. What I did and what I did not check

- Read: `docs/design-principles.md`, `docs/DECISIONS.md`, `docs/iq-spec.md`, `src/botiq.js`, `src/offball.js`, `src/offdef.js`, `src/help.js` (head), `src/fouls.js`, `src/fatigue.js`, `src/intercept.js` (head), `src/teammate.js` (off-ball spots), `src/shooting.js` (the make roll), the relevant `DEFAULTS` in `src/tuning.js`.
- Ran: `offball/offcount.js`, headless, 6-minute games, full court. 5v5: seeds 1 to 4 (fouls off), 5 and 6 (fouls on), 7 and 8 (fouls off, with speeds). 2v2: seeds 1 to 4 (off), 5 and 6 (on), 7 and 8 (speeds). 18 games, about 1 minute each for 5v5 and 25 s for 2v2 on this machine.
- Not checked: the browser; what any of this looks like; closing speeds of closeouts in our game (I4's ground); passing lanes (I2's); the bots' own interception anticipation (only loose balls exist, `src/intercept.js`); the overnight learning (`P.explore` was 0, the default).
- Web sources: listed in section 8. Where a page did not give a number, I say "none found". Several sources show only charts; their numbers are not here.

## 1. Off the ball: the world, and ours

### 1.1 Screens (setting, fighting through, switching)

**World.**
- The rule: a screener against a stationary man may be as close as he likes without contact; against one behind him he must leave room for "a normal step backward"; against a moving man he must stop "soon enough to permit his opponent the opportunity to avoid contact", the distance depending on their speed (NBA, Comments on the Rules, II.A.3). So a legal screen is a body that is **still** when the contact comes. NBA video rulebook clips call screens that do not give "one step" illegal.
- Size: screen assists (a screen directly before a teammate's made basket): leader Rudy Gobert 6.7 a game, 16.3 points; Sabonis 5.3 (12.5 points); Ayton 5.3 (11.4) (NBA.com, 2021-22, to 16 Jan 2022). So for one big, a screen is behind 5 to 7 baskets a game.
- Play types that rest on screens, league points per possession 2014-15 (Synergy, via Nylon Calculus 2015): pick-and-roll ball handler 0.786, roll man 0.971, off screen 0.893, handoff 0.863 (for scale: spot-up 0.976, isolation 0.850, cut 1.189, transition 1.104). Frequencies: none found in text (the pages carry them only as charts).
- Switching: the share of ball screens where a centre switches onto the handler was about 4% in 2013-14 and about 8 to 10% in the last four seasons; more in the playoffs (Ben Everett, from Second Spectrum, Medium "Switch 5" part 1). League switches per game: none found.
- How a defender gets through a screen (over, under, the time lost): none found with numbers.

**Ours.**
- No screens exist. `grep` for screen, pick, roll in `src/` finds nothing that is a basketball screen; `docs/STATE.md` lines 14, 208, 234 say "no screens" under "Still wrong".
- Bodies already collide: every player has a capsule (`ownCapsule`, `src/panel.js:568` tooltip), and a 5v5 defender's path goes round bodies only with fouls on (`defAvoid`, `src/fouls.js:131`, which only knows the handler and the bound off-ball man, see 1.7). So a man standing in a path already blocks a body physically; what is missing is a choice to stand there (a bot's option) and a defender's choice of how to get round (over, under, switch).
- Switching without screens: 5v5 defenders trade men in `offDefThink` (`src/offdef.js:98-104`, option `switch` built at line 89). Counted: 85, 73, 80, 89 switches in seeds 1 to 4; 84, 87 in seeds 7, 8; 101, 108 with fouls on (seeds 5, 6). With about 46 to 49 possessions a game (both teams), that is **about 1.8 trades of men a possession**, with no screen to cause one. The weight that decides it is `odSwitchCost: 3` m and `odTrade: 0.2` points (`src/tuning.js:480, 495`). I did not watch whether these trades look like basketball.

### 1.2 Cuts and getting open

**World.**
- Cut: 1.189 points per possession, the best half-court play type (2014-15, Synergy via Nylon Calculus).
- Lucey et al. 2014 (SportVU, 2012-13, about 600 games, 19,386 threes): open threes (nearest defender 6 ft or more at release) about 40%, pressured about 32%; a defender within 6 ft at 0.6 s before release dropped makes to 26.6%. Offensive movement alone (distance, speed, cuts as maximum speeds) was **not** significant; what made threes open was the **defence** having to move: defensive role swaps before the shot went with open looks.
- Corner threes: 38.8% against 34.7% above the break; over 90% assisted; nearest defender 6.5 ft at the shot; about half come from a shooter "stationed" in the corner and about 30% of passes to the corner from the paint or baseline, mostly kick-outs after drives (Pelechrinis and Goldsberry 2021, 750 games of 2016-17).

**Ours.**
- 5v5 attackers without the ball choose freely (M98, `src/offball.js`): every `offEvery` 0.4 s each looks at 24 points on the floor and scores them for his shot, the handler's need, room, spacing, the walk there (lines 37-100). The decision is CJ's (DECISIONS, Bots and IQ: "open up the rules to allow them to do anything rather than coding in specific off-ball movements").
- What they chose, 5v5 seeds 1 to 4 (new decisions, from the game's CHOICE log): move 3,088, stay 1,102, rest 633, come 506, back 273, call 263, cut 190, crash 42. Seeds 7, 8: move 1,436, stay 590, rest 351, come 208, call 153, back 140, cut 105, crash 20. A "cut" is only the name of a run that ends within 3 m of the rim (`src/offball.js:75`); I did not count which cuts got the ball.
- Calls for the ball: 268 in 4 games, 155 in 2 (about 67 to 78 a game).
- 2v2's man off the ball still picks from **14 fixed spots** (`offBotSpots`, `src/teammate.js:377-387`); M98 opened only 5v5.

### 1.3 Spacing

**World.** Mean distance between teammates in NBA tracking: **none found** (papers name the measures, convex hull and spanning tree, without values in what I could read). The corner shooter's defender stands about 10 to 12.3 ft (3.0 to 3.7 m) off him (Pelechrinis and Goldsberry 2021).

**Ours** (every 0.1 s of live front-court play with the ball in hands):

| | 5v5, seeds 1-4 | 5v5, seeds 7-8 | 2v2, seeds 1-4 | 2v2, seeds 7-8 |
|---|---|---|---|---|
| Mean distance between attackers (m) | 8.83 | 8.67 | 4.42 | 5.06 |
| Nearest teammate (m) | 4.85 | 4.98 | 4.42 | 5.06 |
| Nearest defender to a man off the ball (m) | 4.24 | 4.02 | 3.18 | 3.51 |
| Share of men off the ball with no defender within 2 m | 58% | 58% | 59% | 66% |
| Attackers in the paint | 0.53 | 0.53 | 0.39 | 0.42 |

The spacing weight is `offSpaceDist: 4.5` m (`src/tuning.js:464`): a nearest-teammate mean of 4.9 m sits right on it. **Guess:** the slider, not the floor, sets our spacing.

### 1.4 Help defence and rotations

**World.** The principles (Cleaning the Glass, "How do NBA defensive rotations work?"): help from the weak side; do not help off the strong-side corner; the low man is the first help at the rim; full rotations have given way to help-and-recover; know your personnel (hard closeouts at shooters, short at non-shooters). No timings or distances given. Corner defender's best answer is to commit, either stay or help, not sit in between (Pelechrinis and Goldsberry's model, not tested on data).

**Ours.**
- 2v2: one help defender, `helpSpot` (`src/help.js:11-23`): steps into the lane when the handler is past his man inside `HELP.helpIn` 5.5 m; the IQ trait `helpDefense` makes him later (`src/botiq.js:134-135`).
- 5v5: each defender off the ball picks guard, help, switch, rim, back, box and more (`src/offdef.js` head, lines 1-12). Counted kinds, seeds 1-4: move 1,593, lane 1,563, sag 1,459, back 1,085, guard 824, switch 327, help 312, rim 260, leak 174, glass 56, box 17. ("lane", "sag", "leak", "move", "glass" are kinds the file's header does not list; I did not trace each.)
- How late a 5v5 defender off the ball sees the play: `offDefLag = min(0.9, react x 0.5 + IQ's defensive lag)` (`src/offdef.js:27`). With the default `react` 0.18 s (`src/bot.js:255`) and full IQ that is **0.09 s**. His own teammates he knows at once ("they talk", same file, header).

### 1.5 Closeouts

**World.** A defender within 6 ft 0.6 s before the release dropped NBA threes to 26.6% against about 40% open (Lucey et al. 2014). 3P% by nearest defender, 2022-23: 0-2 ft 29.3%, 2-4 ft 29.4%, 4-6 ft 34.6%, 6-8 ft 38.6% (Breakthrough Basketball, from NBA.com). Closing speed and closeout times: **none found** (Daly-Grafstein and Bornn 2019 use defender distance, not speed).

**Ours.** Closeout discipline is an IQ trait: a low one "lunges" `iqCloseout` 0.6 m closer than the guard spot (`src/botiq.js:131`, read at `src/bot.js:1419`). How a shot is contested is I4's.

### 1.6 Charges taken, fouls drawn and given

**World.**
- NBA 2024-25, both teams together: about 37.2 personal fouls and 43.3 free-throw attempts a game (Basketball-Reference referee register, from each referee's "relative to average").
- Charges drawn, 2023-24 leaders: Podziemski 0.62 a game, Brunson 0.46, Hardaway Jr. 0.38 (Sportskeeda; source not named). League total: none found.
- The rule: a defender may take a legal guarding position in a dribbler's path "regardless of his speed and distance"; not inside the 4-foot restricted area; not moving into a shooter's path once his upward motion has started; verticality is legal (NBA, Comments on the Rules II.A.2, II.C).

**Ours.**
- Fouls are judged from physics, no dice (`src/fouls.js:1-13`): closing speed, who moved in, legal guarding position held `foulSetTime` 0.3 s, facing, restricted area 1.22 m (= 4 ft, right). Fouls are **off** by default (`foulsOn: false`, `src/tuning.js:430`), CJ: "Fouls stay off until the bodies are right" (DECISIONS, 18 Dec).
- **Only three bodies can foul.** `foulBodies()` returns "you" (the handler's body) and "mate" (the one bound off-ball man) (`src/fouls.js:36-40`), and `stepFouls` only checks them against `defBody` (`src/fouls.js:52`). In 5v5 the other eight men can push, hold and box out with no call ever. With fouls on, 5v5 seeds 5-6: 29 calls in two 6-minute games (blocking 11, shooting 9, loose ball 7, offensive/charge 2), and 101 contacts called nothing (71 legal bumps, 26 incidental, 4 verticality).
- **A game froze at the line:** 2v2, seed 6, fouls on: last foul line at 181.8 s (a loose-ball foul), then the game sat in phase `ft` until my 900 s cap. Not traced; it may be the "doubled free throws" bug CJ named (DECISIONS, 17 Dec 11:43).

### 1.7 Free throws

**World.** NBA 2024-25: 78.0% (SI, from NBA data). Under pressure: in the NBA the make rate fell 5 to 10% in the last 15 s of games, tied to score margin and time left (Cao, Price and Stone 2011, as cited by Gómez-Ruano et al. 2018); in Spain's ACB, close games, last minute: guards 81.6% to 73.9%, centres 69.4% to 54.5%, forwards hardly changed (Gómez-Ruano et al. 2018, 104 games, 234 shots: small). A made first free throw raises the second by about 2.1 points (Lantis and Nesson, NBER 2019/2021, 516,699 free throws).

**Ours.** A free throw goes through the shot meter; a bot holds for the green with an error from its rating and composure (`src/bot.js:1351-1366`); then the make is **rolled** like any shot: `roll = Math.random(), made = roll < ch.p` (`src/shooting.js:270`). Counted: 31 of 34 (91%) in 5v5 seeds 5-6, 24 of 26 (92%) in 2v2 seeds 5-6. Against 78% in the NBA. Nothing in it reads the clock, the score or nerve.

## 2. The head: the world, and ours

### 2.1 Reading the play (anticipation, how early a defender knows)

**World.**
- Simple visual reaction time (Barrett et al. 2020, *Scientific Reports*): elite women cricketers 249 ms (n 16), non-sporting women 312 ms (n 20), men cricketers 277 ms (n 28), rugby league 279 ms (n 21), non-sporting men 296 ms (n 30). So 0.25 to 0.31 s, and the best are about 50 ms quicker.
- Experts read the body before the ball: elite basketball players predicted free-throw outcomes "earlier and more accurately" than coaches, journalists or novices, before the ball left the hands (Aglioti et al. 2008, *Nature Neuroscience*; I read the abstract only, no numbers). With the ball hidden, skilled players were right 62.8% against 35.7% for less-skilled (three choices: short, in, long; Unenaka et al. 2018, 12 and 12).
- Training anticipation works, also in skilled players: d = 1.21 overall across 12 studies, 248 people (Sports Medicine 2024 meta-analysis; title not on the page I read).
- Head fakes: a head turned the other way before a pass costs an untrained observer 13.6 to 34.1 ms (peak at a turn 300 ms before the pass) and adds errors at one timing only (2.5% against 0.1%) (Polzien, Güldenpenning and Weigelt 2021, 23 non-players).

**Ours.**
- On-ball defender: `defReaction` 0.2 s (`src/tuning.js:546`). Bots: `react` 0.18 s (`src/bot.js:255`), plus IQ lags up to `iqReadLag` 0.3, `iqDefLag` 0.2 s at IQ 0 (`src/tuning.js:387-389`).
- Off the ball the reads are faster than a person: defenders 0.09 s at full IQ (1.4 above); **attackers without the ball read every defender where he is now, with no delay** (`src/offball.js:52`: `fivePos(f)`, the live position). No one off the ball has a field of view: positions behind his back are known as well as those in front. CJ's rule: "A bot is never told what it could not see with its eyes" (DECISIONS, 19 Dec 14:14).
- `anticipation` (IQ) exists for loose balls only (`src/intercept.js:1-13`, `docs/iq-spec.md` item 15: "passes and interceptions later").

### 2.2 Vision (what a passer sees, and how soon)

**World.** Under a 1-second limit, expert college players chose pass, drive or shoot more accurately and faster than novices, with fewer and shorter fixations; time pressure hurt novices more (Guo and Wang 2025, *Frontiers in Psychology*, 20 and 20; means only in supplements I did not read). Quiet eye (the last steady look before a shot): experts' about 62% longer than non-experts' across sports (Wikipedia's summary of a meta-analysis; basketball numbers none found). Number for "how soon a passer sees the open man": none found.

**Ours.** `vision` (IQ) only sets how clear a lane must look and what a pass is worth (`src/botiq.js:144-145`); everyone sees the whole floor at once.

### 2.3 Decisions under pressure, consistency and nerve

**World.**
- Pressure: free throws in the last 15 s of close games 5 to 10% worse (Cao, Price and Stone 2011, cited); ACB guards and centres worse in the last minute (Gómez-Ruano et al. 2018).
- Streaks: free throws +2.1 points after a make; field goals: no hot hand once shot difficulty is controlled (about 0.0 points, bounds -0.05 to +0.3), three makes in a row even -0.6 points (Lantis and Nesson). Game-to-game consistency of a player's skill: none found.

**Ours.** `poise` (random error on each option's score), `composure` (real release timing spread, the one execution trait), `clock` (`src/botiq.js:105, 128, 142, 147`). Nothing reads score or time left for nerve.

### 2.4 Stamina and its effect late in a game

**World.**
- Time-motion (Scanlan et al. 2015, 10 Australian NBL pros, 2 games): high-intensity distance 843 m in the first quarter, 705 m in the fourth (-16%), total -9%; not statistically significant. Semi-pros: no drop.
- Shooting under fatigue (Li et al. 2025, meta-analysis, 14 studies, 388 people): moderate physical fatigue SMD 0.67, severe 1.39 (worse with severe fatigue, threes most); raw changes in single studies about 5 to 7%.
- NBA tracking 2013-14 (Sampaio et al. 2015, 1,230 games): average speed on offence 4.38 to 4.50 mph (1.96 to 2.01 m/s), on defence 3.65 to 3.86 mph (1.63 to 1.73 m/s).

**Ours.**
- A stamina bar (`src/fatigue.js`, M77), built to CJ's "not real rates" (DECISIONS, 18 Dec). Only a sprint drains it. At an empty bar top speed -25%, acceleration -30%, jump height -6%, release +0.1 s, and the **make chance x (1 - 0.17)** (`src/tuning.js:524-528`). That last one multiplies the shot's dice (`src/shooting.js:269`), so fatigue on a shot is a change of odds, not of a body.
- Counted, 5v5 seeds 1-4: mean bar 0.74; mean lowest bar 0.36; 13 s a game under half a bar per player; 91 s of sprint per player; 39 stacked deep drains. Only 7 of 119 shots came with the shooter under half a bar: **too few to say anything about tired shooting.**
- Speeds while live, 5v5 seeds 7-8: handler 3.60 m/s, attackers off the ball 2.37, on-ball defender 4.09, defenders off the ball 2.83. NBA averages above (about 2.0 and 1.7) include dead balls and the bench is off; **not the same measure**, so I only say ours look faster, not by how much.

## 3. Ability or tendency

**World of other games.**
- Football Manager: "traits decide how often a player tries something. His attributes decide how well he does it." A player with poor dribbling and the trait "Likes to beat opponent repeatedly" dribbles more and loses the ball more (FMScout, player traits guide). A few traits add a real ability (curls the ball, long flat throw).
- NBA 2K: tendencies decide what a player is likely to do (a high three-point tendency makes him shoot more threes; after a catch, mid-range, three and drive tendencies decide shot or drive) (Da_Czar's 2K18 AI blog on Operation Sports, a community writer close to the game, not the makers). How ratings and tendencies are weighted: not on the page.

**Ours.**
- Ratings = what a body can do (`src/ratings.js`). IQ = what it judges (22 traits, `docs/iq-spec.md` rule 4: "never speed, jump or strength"). Tendencies = `BOT_STYLES` weights shoot, drive, three, attack, patience (`src/bot.js:62-66`) and learned profiles (`src/botprofiles.js`), **per style, not per player**, although `docs/ai-architecture.md` section 5 plans them per player and CJ decided "tendencies are per player" (DECISIONS, 16-17 Dec).
- **Off the ball there are no tendencies at all:** the off-ball weights (`off*`, `od*`, `src/tuning.js:454-496`) are one global set for every bot. A man who likes to cut, or to spot up in the corner, or a defender who likes to gamble or to stay home, cannot exist yet.
- One overlap to watch: IQ `offBall` adds random error to spot scores (`src/botiq.js:138`); a "cutter" tendency would raise one kind of spot's score. Kept apart they stay clean: tendency moves the mean, IQ adds the error.

## 4. Each variable: what owns it, its size in the world, what it could change in ours without dice

Owner: **body** (a rating sets it: a time, a speed, a distance), **IQ** (judgement, the 22 traits), **tendency** (what he likes to do), **rule** (the rulebook).

| Variable | Owner | Size in the world (source) | What it could change in ours, without dice |
|---|---|---|---|
| Screen: a still body in a defender's path | body (width, weight, strength) + tendency (likes to screen) + IQ (where and when) | 5 to 7 baskets a game for the best screeners (NBA.com 2021-22) | A new option for a bot off the ball: stand still in the on-ball defender's line; the capsule does the rest. Legal only if still at contact (rule) |
| Getting over or under a screen | body (agility, size) + IQ (which way, how early) | none found | The defender's route round the screener body (already `defAvoid`-like), and how late he sees it (read lag) |
| Switch | IQ (when it is worth it) + tendency (team that switches) | big onto handler about 8-10% of ball screens (Everett/Second Spectrum) | Already a choice; today about 1.8 a possession with no screens. Its cost weight `odSwitchCost` |
| Cut and its timing | body (first step, speed) + IQ (when the defender looks away) + tendency (cutter) | cut 1.19 points a possession, best half-court play (Synergy 2014-15) | Only cut when his man is not looking (needs a defender's facing), arriving by speed |
| Spacing | IQ (offBall) + tendency | none found for distances | The spacing weight; today ours sits on its slider value |
| Help: how early, from where | IQ (helpDefense, readLagDef) + body (speed) | none found as a time | A seen-late floor (as `offDefSeen` already does) with a human lag of 0.25-0.31 s |
| Closeout: arriving under control | body (deceleration) + IQ (closeout) | a man within 6 ft at 0.6 s before release: 40% to 26.6% (Lucey 2014) | Already a lunge choice; whether he can stop comes from his body's braking (movement work) |
| Taking a charge | body (where, how soon set) + IQ (foulDiscipline) + tendency (will take contact) | 0.4 to 0.6 a game for the leaders (2023-24) | Already decided by physics (set 0.3 s, outside 1.22 m); only for three bodies today |
| Fouls by all ten men | rule + body | 37 fouls, 43 free throws a game, both teams (2024-25) | Judge every pair of bodies, not only the on-ball three |
| Free-throw make | body (release consistency) + head (nerve) | 78.0% (2024-25); -5 to -10% late and close (Cao et al. 2011) | Make it a body: the meter's timing error and the real flight, not a roll. Nerve could widen that timing spread late and close: a stated size, not a chance |
| Reaction / read lag | body (a time) and IQ (on top) | 250-310 ms simple visual RT, elite about 50 ms quicker (Barrett 2020) | Off-ball defenders today 90 ms, attackers 0: raise both to a human floor |
| Anticipation (reading the body before the ball) | IQ | experts predict before release (Aglioti 2008); skilled 63% vs 36% (Unenaka 2018) | Start a move from what a body shows (a shot's dip, a passer's shoulders) instead of from the ball |
| Field of view | body (eyes, head) | none found as degrees in basketball | Only update what lies inside a cone round his facing; outside, keep the last seen place |
| Fakes (head, shoulder) | body (passer) vs IQ (reader) | 14-34 ms cost to novices (Polzien 2021) | A reader who reads the head moves late or wrong by a stated delay; better IQ reads the ball instead |
| Decision speed under pressure | IQ (decisionSpeed) | experts faster and more right under a 1 s limit (Guo and Wang 2025) | Already a lag; could grow when a defender is near |
| Hot hand / streaks | (none) | free throws +2.1 points after a make; field goals none (Lantis and Nesson) | Leave out on field goals; at the line it is small |
| Stamina late | body | high-intensity running -16% Q1 to Q4 in pros, not significant (Scanlan 2015) | Already speeds and jumps; the shot's "make x" would go if shots became bodies |

## 5. Which are worth most

My ranking, by how much each changes a possession and how far ours is from the world (**opinion**, from the sizes above):

1. **Screens.** None today; a large share of NBA offence rests on them; can be built from bodies only.
2. **What a player off the ball can see, and how late.** Today faster than a person and all-seeing (0.09 s and 0 s against 0.25-0.31 s). It changes every cut, help and switch, and it is CJ's own rule.
3. **Switch frequency.** About 1.8 a possession with no screens; likely a weight, cheap to check.
4. **Fouls for all ten men and a free throw without a roll.** Needed before fouls can come back on.
5. **Per-player off-ball tendencies** (cutter, spot-up, gambler, stay-home). Needed for players to differ off the ball, and for learning to have something to tune.
6. Nerve and the hot hand: small in the data; lowest.

## 6. Where findings pull against the rules (CJ's choice)

- **Free throws and tired shots are dice today** (`src/shooting.js:269-270`). The rule says "no dice where a body can decide". A free throw is the cleanest case where a body can decide: a still shooter, a meter, real flight. Making it so would change the make rate the game produces; that is a balance choice for CJ.
- **Nerve as a body:** the data say late, close free throws are 5-10% worse. Making this "fit" means choosing a timing spread that grows late and close. That is a number to reach only if it is tuned to give the 5-10%; written as "the release wobbles by X ms more" with a source, it is a body. None found for the millisecond size, so it would be a guess today.
- **A field of view** makes bots worse at things they now do well, and the same must hold for people (a person sees the whole screen). The rule "the same for people and bots" pulls against giving bots less than a person sees; the alternative is to keep the full view for both and only add the delay.

## 7. Scripts (`offball/`)

- `offcount.js <game folder> <2|5> <seeds> <minutes> [fouls 0|1] [out.json]`: plays headless games and counts off-ball choices, calls, switches, box-outs, foul calls, free throws, spacing, speeds, stamina and shots with the shooter's bar. It wraps `statsShotStart` to read the bar; it changes nothing else. Example: `node offcount.js /path/to/game 5 1,2,3,4 6 0 runs/five-off.json`.
- `probe.js <game folder> [seed] [minutes] [words]`: one short 5v5 game, prints the log's tags and sample lines.
- `runs/`: the outputs quoted above (`.txt` summaries, `.json` detail). Seeds as in section 0. The speed numbers come only from `five-speed` and `two-speed` (the field was added after the first runs).

## 8. Sources

- NBA, Comments on the Rules (screens, verticality, charge/block): https://official.nba.com/comments-on-the-rules/
- NBA video rulebook, illegal back screen ("one step"): https://videorulebook.nba.com/archive/illegal-screen-back-screen-screener-doesnt-give-the-defender-one-step
- NBA.com, screen assist leaders 2021-22: https://www.nba.com/news/rudy-gobert-among-10-players-leading-nba-in-screen-assists
- Nylon Calculus, play types' points per possession 2014-15: https://fansided.com/2015/02/16/play-types-varying-importance
- Everett, "Switch 5 (Part 1)" (Second Spectrum switch rate): https://medium.com/@beneverett/switch-5-part-1-what-tracking-era-numbers-reveal-about-the-nbas-hottest-trend-53dea6df3e09
- Lucey et al. 2014, "How to Get an Open Shot": https://la.disneyresearch.com/wp-content/uploads/How-to-Get-an-Open-Shot-Analyzing-Team-Movement-in-Basketball-using-Tracking-Data-Paper.pdf
- Pelechrinis and Goldsberry 2021, "The Anatomy of Corner 3s": https://ar5iv.labs.arxiv.org/html/2105.12785
- Daly-Grafstein and Bornn 2019, shot trajectories and defender distance: https://pdf.arxiv.org/pdf/1905.00822
- Breakthrough Basketball, 3P% by defender distance 2022-23: https://www.breakthroughbasketball.com/training/openshooting23data
- Cleaning the Glass, defensive rotations: https://cleaningtheglass.com/how-do-nba-defensive-rotations-work/
- Basketball-Reference, 2024-25 referee register (league fouls and free throws a game): https://www.basketball-reference.com/referees/2025_register.html
- Sportskeeda, charges drawn 2023-24: https://www.sportskeeda.com/basketball/top-5-nba-players-charges-drawn-2023-24-ft-jalen-brunson
- SI, 2024-25 league free-throw percentage: https://www.si.com/nba/thunder/news/using-four-factors-to-explain-2024-25-okc-thunder-dominance-part-four-free-throws
- Gómez-Ruano et al. 2018, "Shaq is not alone" (and Cao, Price and Stone 2011 as cited): https://pmc.ncbi.nlm.nih.gov/articles/PMC6006545
- Lantis and Nesson, hot hand (NBER w26510): https://www.nber.org/system/files/working_papers/w26510/w26510.pdf
- Barrett et al. 2020, visual reaction times of elite athletes: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7413367/
- Aglioti et al. 2008, action anticipation in basketball (abstract): https://link.springer.com/article/10.1038/nn.2182
- Unenaka et al. 2018, free-throw outcome prediction: https://pmc.ncbi.nlm.nih.gov/articles/PMC6063051
- Anticipation training meta-analysis, Sports Medicine 2024: https://link.springer.com/article/10.1007/s40279-024-02073-6
- Polzien, Güldenpenning and Weigelt 2021, head fakes: https://pmc.ncbi.nlm.nih.gov/articles/PMC8115800/
- Guo and Wang 2025, time pressure and visual search: https://pmc.ncbi.nlm.nih.gov/articles/PMC12380712/
- Quiet eye (summary): https://en.wikipedia.org/wiki/Quiet_eye
- Scanlan et al. 2015, activity by quarter: https://dora.health.qld.gov.au/qldresearchjspui/bitstream/1/1485/1/Fluctuations_in_Activity_Demands_Across_Game.2.pdf
- Li et al. 2025, fatigue and shooting meta-analysis: https://pmc.ncbi.nlm.nih.gov/articles/PMC11897034/
- Sampaio et al. 2015, NBA tracking speeds: https://pmc.ncbi.nlm.nih.gov/articles/PMC4501835
- FMScout, Football Manager player traits: https://www.fmscout.com/a-player-traits-guide.html
- Da_Czar, NBA 2K18 offensive tendencies (Operation Sports): https://www.operationsports.com/nba-2k18-offensive-tendencies-ai-execution-motion-blog-da_czar

## 9. Left without a source

Switches per game league-wide; how much time a defender loses going over or under a screen; how early help comes (a time); closing speeds at closeouts; league charges a game; mean spacing between NBA teammates; a field of view in degrees for basketball; the millisecond size of "nerve"; game-to-game consistency. Play-type frequencies exist (Synergy) but only as charts on the pages I could read.
