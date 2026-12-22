# I11: The plays the first nine left out

Brief I11, for CJ's director run, 21 Dec 2026. The game read and run from `ZBall-code-15955a0.zip`, unpacked into a fresh folder. Sources are linked at the end.

## Five lines for CJ

1. **Getting a ball you've stolen up the floor works in the game.** A team that steals the ball scores more than half again as much when it shoots inside 8 seconds, as real teams do. But steals start a third of our possessions, about four times the real share, so the game is mostly a fast break.
2. **Off a defensive rebound we hardly run at all.** Real teams score about as well after a rebound as after a make, and much better on the break. Ours score about 0.6 points a time after a rebound and rarely push. Nothing makes a rebounder look up the floor for an outlet pass.
3. **Fakes, the step-back, the spin, fronting the post, tip-ins, goaltending and the hand-off aren't in the game.** A shot fake added today would fool every bot every time, because a bot is told the moment a shot starts. Research gives a cut-off for that instead of a coin flip: about 0.2 to 0.45 s before the release, a jump can no longer be stopped.
4. **No goaltending rule exists.** In 2 of 2 recorded 2v2 blocks, a hand touched the ball after the top of its flight, above the rim, and it counted as a clean block.
5. **Everything on this list can be done with bodies and timing, without dice.** The one gap is the pump fake: whether a defender bites has to come from what he can see and how long he waits, not from a percentage. Worth most: an outlet look after a rebound, the fake (built on "what a player can see"), a goaltending rule, and a step-back as a move.

---

## How I worked, and what I did not check

- **The game, read:** every file under `src/` that mentions transition, a sprint back, denial, dribble moves, fakes, the rim, lobs, throw-ins, hand-offs and the press (grep, then reading the functions). File and line refer to the unpacked 15955a0.
- **The game, run:** `gaps/play.js` plays a headless 10-minute game through `sim/context.js` and saves the whole log, possessions and shots. I ran 5v5 seeds 1 to 5 and 2v2 seeds 1 and 2. `gaps/count.py` counts from those files, and its outputs are `gaps/count-5v5.out.txt` and `gaps/count-2v2.out.txt`. **I only counted. I watched nothing**, so nothing here says how a play looks.
- **The world:** web sources, each with who was measured, how many, and how sure. "None found" means I searched and found nothing I'd trust.
- **Not checked:** I staged no isolated plays (no crafted 3-on-2 or goaltend scene), so the game's numbers come from 5 + 2 whole games. That's small: possession types run from 2 to 167 cases each. I didn't read I1 to I10 beyond one look at I3's table, to avoid repeating its reaction and acceleration sources. Where I lean on I3, I say so.
- **Time:** stopped inside the 3 hours. Everything the brief lists has a section. What's thin is named in each section and in "Left" at the end.

---

## 1. Transition: the break off a steal or a rebound, the outlet, getting back, 3-on-2 and 2-on-1

### The world, sourced

| What | Number | Source | Who, how many | How sure |
|---|---|---|---|---|
| How possessions start, and what they bring (NBA 2025-26) | after a make: 55% of possessions, 17.0 s, 1.10 pts; after a defensive rebound: 34%, 11.1 s, 1.15 pts; after a turnover: 8%, 8.3 s, 1.31 pts | inpredictable, team possession table | every NBA possession of the season | high (play-by-play, whole league) |
| Possessions after a live-ball turnover (2015-16, to late Jan) | 1.21 pts, 9.7 s against 14.9 s for all; opponents shoot 55% | inpredictable, Spurs article, Jan 2016 | NBA, half a season | high |
| Transition share and value (CTG, season not named on the page) | 15.6% of plays are transition; off steals, 67.4% of steals become transition at 138.2 pts per 100; off live rebounds 29.8% at 118.2; half court 98.2 | Cleaning the Glass, league play context | NBA, filtered (garbage time out) | high for the NBA, season unknown |
| Transition against half court | Synergy 2016-17 era: transition 1.103 pts (NBA), 1.040 (NCAA); post-ups 0.885 | Nylon Calculus, Sept 2017 | Synergy-logged plays | medium (season inferred) |
| How a fast break starts (FIBA, 26 games 2002-04) | defensive rebound 45 to 48%, steal 49 to 52%, after a make about 3%; **3-on-2 the most common situation, 27.9%** | Tsamourtzis, Karypidis, Athanasiou 2005, IJPAS 5(2) | 26 games, video | medium (small, older) |
| How a fast break runs (EuroBasket 2009) | starts: rebound 46.7%, intercepted pass 27.8%, steal 18.6%; **passes: 0 in 17.9%, 1 in 54.2%, 2 in 24.4%, 3 in 3.6%**; scored 39.5% overall; 1-pass breaks 54.9%, 2-pass 39% | Cárdenas et al. 2015, Kinesiology 47(2) | 172 breaks, 12 games | medium |
| How long a break lasts | 5.15 s (Cárdenas 1995) and 3.89 s (Refoyo 2009); 9 in 10 scoring breaks under 6 s (1995) | as cited by Cárdenas et al. 2015 | Spanish league samples | medium (second hand: I did not open the 1995 and 2009 papers) |
| Breaks in elite and lower Italian leagues | defined as a possession under 8 s; success 63.5% (elite), 59.7% (3rd division); advanced by dribble 74%; **a numbers advantage, present in 57%, made no significant difference** (p = 0.06) | Conte et al. 2017, Biology of Sport 34(2) | 398 breaks, 30 games | medium |
| Breaks late in close games (EuroLeague 22/23) | break 63.2% success against a set play's 48.7%; 9.6% of actions in the last minute against 18.3% over whole games | Vázquez-Estévez et al. 2025, Applied Sciences 15:1928 | 709 actions, 117 games | medium |
| How fast men get up the floor | 3/4-court sprint (22.86 m): backcourt 3.23 ± 0.10 s, frontcourt 3.35 ± 0.13 s | García-Rubio et al. 2020, IJERPH 17:7355 | 723 NBA combine players, 1999-2018 | high |
| Crashing the glass against getting back | a team's offensive rebound rate alone did not predict how well opponents scored in transition; turnover rate did predict how often | Nation 2018, Nylon Calculus | 88 team-seasons (Synergy) | low to medium (numbers are only in charts) |
| The outlet pass itself (time from rebound to the pass, its length) | none found | | | |
| Points by numbers situation (2-on-1 against 3-on-2) | none found as a rate. Conte 2017 found a numbers advantage no help in itself | | | |

**My reading:** a break is short (about 4 to 5 s, one pass, mostly dribbled). Off a turnover it's worth about 0.15 to 0.2 points more than a normal possession. What decides it in a body is who gets ahead of the ball first: the outlet's timing and the runners' speed, against the defenders' turn and sprint back. The numbers advantage as a label didn't matter in the one study that tested it (Conte 2017). The guess that follows: the race to the rim matters, not the count.

### Ours, as it is

| Piece | Where | How it's decided | Dice |
|---|---|---|---|
| "Transition" is a fact the bots can see | `src/help.js:53-59` `transitionNow`: a possession that started with the ball more than 14 m from the rim it attacks | geometry at the possession's first step | no |
| A defender may choose to protect the rim in transition (M47) | `src/help.js:80-100` `rimFirstScore`, `P.botRimFirst` (on, `src/tuning.js:533`) | a score from distance, closing speed, teammates between, reach plus vertical against the attacker's | no |
| Sprinting is worth it in transition or for a loose ball | `src/fatigue.js:56-62`, `src/help.js:117-119`, `src/bot.js:36-42` | a rule: transition or a loose ball turns the sprint on (with fatigue on) | no |
| 5v5 off the ball: get back or crash on a shot (M98) | `src/offball.js:43-48`: crash worth `offCrash` × fewer defenders nearer, back worth `offBack` / (1 + teammates already back) | a score, plus IQ noise (`spotNoise`) | noise, see below |
| 5v5 defenders run back, leak out, shut lanes (M105) | `src/offdef.js:134-147` (header), `offDefAhead` `:204-207` (a man ahead of every opponent on the way to the other rim, if a pass up to about 16 m reaches him), `offDefName` `:238-247` ("leak", "back") | a score in expected points for any point on the floor | noise (`iq.noise`) |
| 2v2: crash or get back | `src/bot.js:405-425`: **`this.crashing = Math.random() < rate`** (`:418`), the rate leaning on IQ (`flightRead`) | **a dice roll** | **yes** |
| Outlet pass after a defensive rebound | not a thing of its own. The rebounder is an ordinary handler (pass, drive or shoot, scored) | | |
| 3-on-2, 2-on-1 | no rule or option. Whatever the ten bodies do | | |
| Backcourt and 8 s | **no 8-second or over-and-back rule** in `src/rules.js` (grep: none). Shot clock 24 s, 5 s closely guarded (`P.closeGuard`, `src/tuning.js:349`), 5 s on a throw-in | | |

### Ours, counted (5v5, seeds 1-5, 49.5 game minutes; 2v2, seeds 1-2, 19.8 minutes; `gaps/count-*.out.txt`)

| How the possession started | 5v5: share | pts/poss | first FGA < 8 s | pts/poss of those | mean s to the first FGA | World |
|---|---|---|---|---|---|---|
| after a make | 167 (44%) | 1.04 | 19 of 74 | 1.89 | 11.8 | 55%, 1.10 pts, 17.0 s |
| **after a steal** | **127 (33%)** | 1.05 | **49 of 70** | **1.61** | **5.9** | **8%** after any turnover, 1.31 pts, 8.3 s |
| after a defensive rebound | 53 (14%) | **0.62** | 9 of 22 | 0.67 | 10.2 | 34%, 1.15 pts, 11.1 s |
| out of bounds | 24 | 0.92 | 8 of 17 | 1.25 | 8.5 | |

2v2: after a steal 37 possessions, 1.65 pts, first FGA 3.5 s; after a defensive rebound 35, 1.29 pts.

- **The break off a steal works like the world's.** A shot inside 8 s after a steal brings 1.61 points against 1.04 for the possession on average. CTG has 138 points per 100 off steals, the same order. It takes 5.9 s to the first shot, near the 3.9 to 5.2 s breaks the papers give.
- **There's far too much of it.** Steals start 33% of 5v5 possessions against 8% in the NBA, and the box counts 25 steals in a 10-minute game. So the game's pace and its points per possession lean on the break. That's the turnover problem I2 and I3 work on, and here is what it costs: it turns the game into transition.
- **Off a defensive rebound, nothing much happens.** We score 0.62 points a time against the world's 1.15. Only 9 of 53 rebounds bring a shot inside 8 s. The sample is small (53), and I didn't look at why. A guess, unchecked: the rebounder is a plain handler with no reason to look ahead, and many of these possessions end in a turnover.
- Getting back: "back" is 14% of 5v5 defenders' logged choice changes, "leak" 2.3%, "rim" 3.3%. Bots sprinted because of transition 60 times and for a loose ball 680 times (`BOT ... sprints (transition)` lines). A sprint costs the bar (M79).
- Speed: our sprint is 7.0 m/s (`src/tuning.js:27`) with acceleration 38 m/s² (`:96`), so a 22.86 m run takes about 3.36 s (my arithmetic: 22.86 / 7 + 7 / (2 × 38)). That's near the combine's 3.23 to 3.35 s. It comes out right because a top speed under the real one makes up for an acceleration about five times the real one (I3's sources: 7.3 to 7.7 m/s² peak).

### What could be added, without dice

- **The outlet:** the rebounder's choice already scores passes. It could score a pass ahead to a man who will be ahead of every opponent (the same fact `offDefAhead` reads for defenders). How early he looks up is IQ (a lag), and how far he can throw is his body and the pass model (I2).
- **The race:** who is ahead of the ball is distance against top speed and acceleration. A defender's turn and sprint back come from his own acceleration once I3's fix lands (his quickness, not `P.defAccel`). No rule for 3-on-2 is needed: the bodies make it.
- **Replace the 2v2 coin** at `src/bot.js:418`: the 5v5 man already scores crash against back from facts (`src/offball.js:45-48`), and 2v2 could use the same.

---

## 2. Denying a pass: fronting the post, overplaying a wing, the back cut it invites

### The world, sourced

| What | Number | Source | How sure |
|---|---|---|---|
| Cuts, backdoor included, are among the best plays | Synergy "Cut" 1.246 pts (NBA), 1.121 (NCAA); basket cuts include backdoors | Nylon Calculus 2017 | medium (season inferred, about 2016-17) |
| Post-ups are now rare | 11.8 per 100 half-court possessions in 2013-14, 4.0 in 2025-26; 105.8 points per 100 now; post-ups from a traditional entry pass have "plummeted" (no number) | ESPN 2025-26 (GeniusIQ tracking) | high on frequency |
| How often a wing is denied, or a post fronted; what a denial costs the offence (time, turnovers); how far a denying defender stands | **none found** | | |
| How fast a defender reacts to a cut | the game-like condition: skilled 382 to 477 ms, less skilled 504 to 628 ms, from the move to a step onto a marker | Vater 2024, *Scientific Reports*, as I3 reports it (I didn't reopen it) | medium |

**My reading:** the world's numbers are on the offence's side (cuts score), not the denial's. What decides it in a body is the deny stance (a hand and foot in the lane, the back half-turned from the ball), so the cutter's move behind him is seen late: that's reaction time plus turning the head. A front puts the defender between the ball and the post man, and the answer is a lob over the top. That's I2's pass model (height, time in the air) against the help defender's reach.

### Ours, as it is

- **Denial exists as a place, not a stance.** In 5v5, M105 (`src/offdef.js:134-147`, on: `fiveDefOpen 1`, `src/tuning.js:485`) scores any point on the floor in expected points, counting "whether somebody stands in the pass". A man standing in a lane gets the name "lane" in the log (`offDefName`, `:247`). In 5v5 "lane" was 19.7% of defenders' logged choice changes. `P.odSteal 0.1` (`src/tuning.js:491`) is "the share of shut passes thrown all the same".
- **The back cut exists as a place too.** An attacker scores points round the floor by whether a pass would reach him with his guard following (`src/offball.js:57-74`). A place near the rim that a pass reaches gets called "cut". 3.2% of attackers' choice changes were cuts. Nothing links a cut to being denied: a denied man may cut because the cut scores well, not because he reads the overplay. Whether that happens, I didn't check.
- **No fronting.** `offDefSpot` (`src/offdef.js:30-33`) always stands on the rim side of the man. There's no post-up for the bots to front. The person's post-up/push is contact (I3).
- **No deny stance:** no body that turns its back half to the ball, no arm in the lane. The hand counts "where he is" (`src/offdef.js:12-13`: nobody chooses to reach).

### What could be added, without dice

The deny stance as a body: the near hand and foot in the lane, so the hand intercepts by reach (I2's lane maths). The cost is a head turned away from the ball, so he sees the cutter late: his reaction, from IQ, plus a turn. A front is a place in front of the post man, answered by a lob whose flight time the help can or can't beat. All of this is reach, sight and time. Which place to stand in is already the bots' choice.

---

## 3. Moves off the dribble: the spin, the hesitation, the step-back, the in-and-out

### The world, sourced

| What | Number | Source | How sure |
|---|---|---|---|
| Defender's response to a move | game-like 382 to 477 ms (skilled), 504 to 628 ms (less skilled) | Vater 2024 (via I3) | medium |
| Defender's acceleration and braking | peak about 7.3 to 7.7 m/s², braking −5.6 to −6.9 m/s² | I3's sources | medium |
| A head fake's cost to the one who reads it | up to 34 ms slower (347 against 381 ms) when the fake comes 300 ms before the pass; about 2 ms at 0 ms | Polzien, Güldenpenning, Weigelt 2021, PLoS ONE 16:e0251117 | 23 novices, lab; medium for the size, low for real defenders |
| Crossover and inside-out by skill | skilled players kept speeding up through the cut and came in faster, which the authors say makes the change hard to read | Hashizume, Ae, Takenaka 2014, ISBS | 3 skilled and 7 ordinary players; no numbers in the abstract; low |
| The step-back three, one player | Harden: 70 attempts at 40% (2016-17), 26 of 46 (56.5%) early 2017-18 | ESPN, Dec 2017 (NBA.com tracking) | high for him; says nothing of space made |
| Space a step-back creates (m), time a spin takes, a hesitation's stop | **none found** with a source. The game's own spin figure, 360° in about 0.45 s (`src/anim.js:48`), is marked "[est.]" in the code | | |

**My reading:** each move is a change in the handler's path (stopping, going the other way, or away) that the defender only sees one reaction time later. He then needs his own acceleration to follow. So what a move does to the feet is: it makes him late by his reaction plus the time to brake and push the other way. A good move is a big change of speed, done fast, that keeps the ball safe. The step-back is a different case: it buys space for a shot by moving away, where the defender has to come forward again.

### Ours, as it is

- **The moves:** `src/stance.js:197-205` (`MOVES`): crossover, between the legs, behind the back, in-and-out, hesitation, body-turn hand change (the nearest thing to a spin: `autoMoveType`, `:281-300`). Each has a speed cost (`crossCost 0.1`, `legsCost 0.25`, `behindCost 0.15`, `pivotCost 0.2`, `src/tuning.js:82-86`). A hesitation keeps 35% of top speed while the hand holds the ball 0.2 s (`hesiSpeed`, `hesiHold`, `:94-95`). Handling cuts the speed cost by 2% a point over 75 and shortens the poke window on a front crossover or in-and-out (`moveCost`, `moveExposeMult`, `src/stance.js:249-256`). A person flicks the right stick (`flickMove`, `:217-223`), and anyone gets them from how the left stick turns (`autoHand`/`autoMoveType`).
- **What a move does to the defender:** nothing of its own. The defender follows the handler as seen `defReaction` 0.2 s ago at `defAccel` 30 m/s² (I3: `src/defender.js:377,390`). So a move works by changing the handler's path, read late. That's the right idea, but the reaction is one for all (0.2 s, against the world's 0.38 to 0.63 s), and the acceleration is about four times a body's (30 m/s² against 7.3 to 7.7).
- **Counted:** 5v5, 5 games: crossover 141, behind the back 182, between the legs 52, body turn 5. 2v2, 2 games: 69 / 142 / 35 / 4. No in-and-out or hesitation was logged as started by a bot (they come only from a person's flick, `src/handling.js:343`). Bots change hands only through the auto rule.
- **Not in the game:** the **step-back** (no code: grep "stepback/step-back" finds nothing), a real **spin** with the ball (the body turn is a hand change with the defender close, not a reverse pivot on the dribble), the **euro step**. A bot never picks a move to beat its man: bot.js `:1179-1181` "cut back the other way" when stonewalled is a change of path, not a move.

### What could be added, without dice

- **The step-back:** a braking step and a push away from the defender, sized by the handler's own braking and acceleration (`realDecel`, `accel`), then the jump shot from there. The space it buys falls out of the two bodies' accelerations and the defender's reaction.
- **The spin:** a reverse pivot on a plant foot with the ball carried on the far side. Its time comes from the turn rate (to be sourced; the 0.45 s now is a guess). The body shields the ball (contact and reach as I3).
- **Per-man reaction and acceleration on defence** (I3's top items) are what make any move pay. Without them, a hesitation fools a slow reader exactly as much as a quick one.

---

## 4. The pump fake: what makes a defender leave the floor, how long a fake must be, what it costs the shooter

### The world, sourced

| What | Number | Source | How sure |
|---|---|---|---|
| How much fakes are used and what they bring | about **one in ten points** in 45 NBA games came after a shot fake; possessions with a fake scored above the games' average; **73% of fakes "successful and advantageous"**; used more when the shooter was covered | *Human Movement Science* 82:102920 (2022), video of 45 NBA games (author probably Meyer: the page doesn't name the authors) | medium: one study, "successful" as the authors code it |
| **The point of no return** for a defender reacting to a shot | **187 ms** (video stopped) and **177 ms** (a fake played back) before the release, where a reaction can be stopped half the time | Wickemeyer, Güldenpenning, Weigelt 2024, *Psychological Research* | 25 + 24 sport-science students, not players; button responses; medium |
| The same with a real jump at a buzzer | **462 ms** before the release; once a jump started it could only be stopped before that point; people waited longer and pushed less after being faked | Wickemeyer et al. 2025, PLOS ONE 20(11):e0332823 | 25% fake trials, force plates; students; medium |
| Who gets fooled and why | 31 players (15 expert, 16 novice), life-size video cut at −160, −80, 0 ms: reading got worse the later the cut, and experts were fooled later than novices; those who read right looked at the hips and legs, those fooled at the ball and head | *Human Movement Science* 84:102975 (2022) (authors not shown on the page) | medium |
| How long a fake must last; what it costs in shooting time | **none found** directly. The above gives the defender's side: a fake must reach far enough into the shot that the defender is past his point of no return | | |

**My reading:** a defender who bites is one who started his jump before he could know. That time is his read plus about 0.2 to 0.45 s, and it's a body's limit, not luck. A good shooter's fake looks like his shot (the hips and legs move as in the real one). A smart defender waits longer and looks at the hips, so he jumps later, at the cost of contesting late. That's a choice with a cost, not a percentage. The shooter's cost is the time taken: the defender is back on the floor and recovered after his jump, while the shooter has spent the fake's length plus a restart.

### Ours, as it is

- **No fake of any kind** (grep "pump|fake" in `src/`: only `src/rules.js:663`, where the 5 s held count is not reset by a pivot or fake, and `src/movereal.js:40`, a braking step).
- **Why a fake can't be added as it stands** (`mediator/TASKS.md:326-334`, "Plan: what a player can see", and `docs/DECISIONS.md:80`): a defender is late (`defReaction`, about 0.2 s) but never wrong. The game hands him "a shot has started" (`ctl.pending`, `src/defender.js:332`). The plan's own words: "a fake put in today would not do nothing: it would fool every bot in range every time". CJ, 19 Dec 14:14: "the game shouldn't tell anything it couldn't visually observe".
- The plan's step 3 says "Defenders judge from the signs, with a chance of being wrong that falls as the signs add up". **"A chance of being wrong" is a dice roll.** The research above gives a way without one: below.

### What could be done, without dice

- **The defender sees signs of the shot over time** (from the drawn poses: knees, the ball rising, the hips), and **commits when he has seen enough**. "Enough" is his own fixed threshold, set by IQ: a patient one waits for more signs. A fake is a shot start taken back. A defender whose threshold was crossed before the take-back jumps, and one who waits doesn't. The same input gives the same result every time.
- **A start he can still take back:** like the PLOS ONE result, a jump started before a point can be stopped. That's a body limit, a few hundred ms, his quickness. After that point he's in the air.
- **The shooter's cost:** the fake's length plus the restart, and the 5 s count runs on (`src/rules.js:663`). Nothing to invent.
- **What I'd mark as dice in disguise:** a "fake success" percentage per player, or a threshold drawn at random each time. Keep each man's threshold fixed, a rating or IQ value, and let the timing decide.

---

## 5. At the rim: tip-ins, putbacks, alley-oops, goaltending

### The world, sourced

| What | Number | Source | How sure |
|---|---|---|---|
| Putbacks | 111.8 points per 100 (CTG, season not named); Synergy putbacks 1.084 (NBA and NCAA, about 2016-17) | CTG; Nylon Calculus 2017 | medium-high |
| Tips as shots | Dallas 2023-24: tips 2% of attempts, eFG .595 (opponents .525); dunks 6% at .892 | 82games, one team | low for the league (one team) |
| Alley-oops: how often, how often made | **none found** with a source I could open (sites with dunk counts don't split by kind) | | |
| **Goaltending: the rule** | NBA Rule 11: no touching the ball in the cylinder above the ring, on its way down with a chance to score, after it hits the board above the ring, or with a hand through the ring; FIBA Art. 31.2.1: touching the ball while it is wholly above the ring and on its way down, or after it hits the board, is goaltending, and the limits end once the ball touches the ring | official.nba.com Rule 11; FIBA Official Basketball Rules 2024 | rules text, sure |
| How often goaltending is called | **none found** | | |

### Ours, as it is

- **Putbacks:** an offensive rebound caught in the air can be dunked straight away (M45 air dunk, `src/finishing.js:289-300`), or caught and shot on landing. Counted: 23 attempts in 5v5 within 3.5 s of the team's own miss landing (11 made), 8 in 2v2 (5 made), `gaps/count-*.out.txt`. This rule of thumb counts "a shot soon after our own miss", not a tracked putback.
- **Tip-ins: none.** No hand redirects a rebound to the rim without catching it first (grep "tip" in `src/`: none for a shot).
- **Alley-oops:** `src/oop.js` (on, `oopOn`, `src/tuning.js:259-269`). **Only a person** calls one (R1 off the ball). The teammate throws a lob timed to the person's jump, and the catch is through real reach (`src/reach.js:82`). The file's own header says "once you catch it the make is rolled at the top" (`src/oop.js:10-12`): **a dice roll**, from the comment. `docs/DECISIONS.md:145` later says "No make roll for dunks". I didn't check whether that change reached the oop path. Bots throw lob passes (2 PASS lines naming a lob in 5 games) but never call or finish an oop.
- **Goaltending: no rule** (grep "goaltend|interfer" in `src/`: nothing). A block is decided at the release by the ball's whole predicted path against each hand (`defShotReleased`, `src/defender.js:674-693`; contact `defBallContact`, `:695-713`). Nothing asks whether the ball is rising, above the ring, or falling toward the rim.
- **Counted:** in 2v2, both blocks recorded (2 of 2) met the ball **after the apex, 3.30 and 3.32 m high, above the 3.05 m ring**, 208 and 325 ms after release, on layups from 0.6 to 1.1 m (`log-2v2-s*.txt`, 345.45 s and 629.73 s seed 2). Both are goaltending under both rulebooks, if the ball could still go in. The second layup was already rolled as a miss (`FINISH Layup chance ... roll 0.43: MISS`), so it may have changed nothing. In 5v5, 8 blocks: the 3 above 3.05 m came 8 to 258 ms after release and none was after the apex. **Small samples:** 10 blocks in all.
- Note on the side: the block's bounce turns the palm by a random spread (`src/defender.js:733`, `Math.random()` in `defDeflect`). That's I4's ground, but it's a dice roll at the rim.

### What could be added, without dice

- **Goaltending as a rule, from geometry the game already has:** at a contact, the ball's height against the ring, its vertical speed (falling), whether it can still score (its path from there: the game already predicts paths for the block check), and whether it touched the board or ring. All are facts, so it's a rule check, not a roll. The bots' choice to jump would then have to know it, which is their IQ.
- **The tip:** a hand that meets the ball in the air and pushes it toward the rim, the same contact as a block (`defDeflect`) with the push aimed at the rim, sized by the hand's speed. Its make comes from physics.
- **The oop for bots:** the same lob and the same catch, chosen by the bot as the person's R1 is. And the make should come from the hand and the ball, as dunks now do (DECISIONS:145).

---

## 6. Hand-offs, inbounds and outlets: against a press, the five seconds, contact at a hand-off

### The world, sourced

| What | Number | Source | How sure |
|---|---|---|---|
| Hand-offs, how often and what they bring | Synergy "Handoff" 0.916 pts (NBA, about 2016-17); 2026-27 so far, team frequency 1.8% to 9.7% of plays (my average of 30 teams: about 5.2%); ESPN's tracking puts hand-offs at 19.3 per 100 half-court plays in 2025-26, 97.8 points per 100 | Nylon Calculus 2017; fantasyteamadvice (Synergy report); ESPN 2025-26 | medium (the categories differ: Synergy counts the play's end) |
| The press | EuroCup teams sent full-court defenders on about 11% of possessions; one team a record 31% (season not named) | EuroLeague "stats review: using full-court pressure" | low-medium |
| What a press brings (turnovers, points allowed) | **none found** with numbers for the NBA or Europe | | |
| The clocks | FIBA: throw-in released within 5 s (Art. 17.3.1); closely guarded, within 1 m, 5 s (Art. 27); 8 s to cross half way (Art. 28); shot clock 24 / 14 (Art. 29). NBA Rule 8: the throw-in rules | FIBA OBR 2024; official.nba.com Rule 8 | sure |
| Contact at a hand-off (how close, who has the ball when) | **none found** | | |

### Ours, as it is

- **Throw-ins:** full rules in `src/rules.js` (throw-in after a make, out of bounds and violations, M71/M80/M89/M96). The thrower has 5 s (`src/rules.js:658`). Opponents keep `inboundSpace` 1.0 m and stay off the line (`src/tuning.js:406-407`, after FIBA Art. 17). The bot thrower waits until a pass would arrive (`inboundRead`, `inboundSafe`, `:409-410`). Counted: 244 throw-in passes in 5 games of 5v5, 2 five-second throw-in violations and 2 other throw-in violations.
- **Five seconds held:** `P.closeGuard 5` (`src/tuning.js:349`), counted however far the defender is (`holdCount 'held'`, `src/rules.js:660-690`). The real rule counts only "closely guarded, within 1 m". Ours runs at any distance (comment at `:661-663`). That's a difference from FIBA Art. 27, made on purpose (M36, CJ 17 Dec).
- **The press:** no press as such. In 5v5 a defender can pick any point (M105) and "lane" places in the back court are possible, but no bot team decides to press. Nothing was counted. **No 8 s rule** and no over-and-back: a press would have nothing to force.
- **Outlets:** see section 1. Nothing of their own.
- **Hand-offs: none** (grep "hand-off/handoff" in `src/`: none for a play). The ball changes hands only by a pass.

### What could be added, without dice

- **The hand-off:** a pass of almost no flight. The giver holds, the taker's hands close on the ball (I2's catch time), and for that moment both bodies are near the ball. A defender's hand within reach can get it (the reach and contact of I3). Then a screen, for free: the giver's body stays where it is.
- **A press only matters once the 8 s rule is in.** Then trapping is a place (M105 can already choose one), and the pass out of a trap is I2's pass past hands.
- **The 5 s count** as FIBA has it (within 1 m) would be a distance check, a rule not a roll. Whether to change it is CJ's call: M36 chose the plain count on purpose.

---

## End, as I2: each variable, what it is in a body, its size in the world, what it could change in ours without dice

| # | Variable | Owner: body, rating or IQ | Size in the world | What it could change in ours, no dice | Worth |
|---|---|---|---|---|---|
| 1 | The outlet: how early the rebounder looks up, how far he throws | IQ (a look-ahead lag); arm (pass speed and reach, I2) | breaks take 1 pass in 54%, last about 4 to 5 s; after a defensive rebound the NBA scores 1.15 and runs about 30% of live rebounds (CTG) | a pass ahead scored by the facts `offDefAhead` already reads; our 0.62 pts after a rebound would show it | **high** |
| 2 | The race up the floor: top speed, acceleration, the turn and sprint back | body: sprint speed, quickness (defender's own, I3) | 3/4 court in 3.23 to 3.35 s (combine) | the man ahead of the ball is a fact of bodies; 3-on-2s happen without a rule | high (I3's fix carries it) |
| 3 | How much transition there is | not a variable: it comes from steals | 8% of possessions after a turnover in the NBA; ours 33% after steals | nothing to add here: fewer cheap steals (I2, I3) would bring it down | **high** (as a check) |
| 4 | Crash or get back | IQ (flight read) and the shot's length | crashing doesn't clearly give up transition points (Nation 2018, weak) | the 2v2 coin (`src/bot.js:418`) becomes the 5v5 score | medium |
| 5 | The deny stance: hand and foot in the lane, the head half turned | body (reach, stance); IQ (where to stand) | none found for the denial; cuts score 1.25 (Synergy) | a lane shut by reach; the cutter behind him seen late (reaction + turn) | medium |
| 6 | Fronting and the lob over | body (height, reach), pass flight (I2) | post-ups down to 4 per 100 half-court plays | a place in front, answered by flight time against the help's reach | low (rare now) |
| 7 | A move's change of speed and how quickly it's done | body: braking, acceleration; handling (ball kept close) | defender's game-like response 0.38 to 0.63 s; braking −5.6 to −6.9 m/s² | what a move does to the defender comes from his own reaction and acceleration (I3); give handling its say in how sharp the change is | **high** (with I3) |
| 8 | The step-back: space made by a step back and a push | body: braking, push-off | none found for the space | a new move: brake, push away, shoot; space from the two bodies | medium-high (common now) |
| 9 | The spin: turn rate on a plant foot, the ball shielded | body: turn rate, handling | none found (ours is "[est.] 0.45 s") | a reverse pivot on the dribble; the body between ball and hand | medium |
| 10 | The defender's read on a shot: when he commits, on what signs | IQ: a fixed number of signs or a wait; eyes on hips or ball | point of no return about 0.18 to 0.46 s before the release (lab); experts fooled later | the fake: the shot start taken back; he jumps if he'd already committed; same every time | **high** (CJ wants it; it needs "what a player can see" first) |
| 11 | The fake's cost to the shooter | body: time, the 5 s count | 1 in 10 points after a fake; 73% "successful" (one study) | the time is spent and the count runs; nothing to invent | (comes with 10) |
| 12 | Goaltending: a hand on a ball above the ring on its way down, or after the board | rule from geometry: height, vertical speed, path | the rule in both books | a rule check at contact: the basket counts or the ball is live | **high** (cheap; seen in 2 of 2 2v2 blocks) |
| 13 | The tip: a hand redirecting a ball in the air toward the rim | body: reach, vertical, hand speed | tips 2% of attempts at about .55 to .60 eFG (one team) | the block contact turned toward the rim | low-medium |
| 14 | The alley-oop for bots, and its make from the hand | body: reach, vertical; pass flight | none found | bots call and finish an oop as a person does; no make roll | medium |
| 15 | The hand-off: both bodies at the ball, a defender's hand near | body: hands (catch time), reach | hand-offs 0.92 to 0.98 pts per play | a pass of no flight with contact and reach, and a screen after it | medium |
| 16 | The 8 s rule and the press | rule; place (M105) | about 11% of EuroCup possessions see a full-court defender | a press would then have something to force; the trap is a place | low-medium |
| 17 | The 5 s count only when closely guarded | rule: distance | FIBA Art. 27: within 1 m | a distance check (M36 chose otherwise on purpose: CJ's call) | low |

**Worth most, in my judgement:** an outlet look after a rebound (1), together with fewer cheap steals so that transition comes from real play (3). Then the fake (10), built on "what a player can see", with a fixed commit point, not a chance. Then a goaltending rule (12), small and seen in play. Then the step-back (8) and per-man reaction and acceleration for moves (7, I3's). No design of ratings here: that's I6's and I7's.

**What would need dice:** nothing on this list. The traps to avoid are a random commit point for the fake, a "fake success %", a make roll on oops, and a coin for crash or get back. The game today has two of these: the 2v2 crash coin (`src/bot.js:418`) and the oop make roll (`src/oop.js:10-12`, from the comment). It also has the random turn of the blocking palm (`src/defender.js:733`).

---

## Left, and what is in the way

- **Not staged:** a crafted 3-on-2 and 2-on-1 (how often ours score), a crafted goaltend (a ball dropping over the rim with a hand there), a defender against a step-back. The counts above come from whole games: 5 + 2 games, small for rare things (10 blocks, 53 rebounds).
- **Not found:** the outlet's timing, rates by numbers situation, any measure of denial or fronting, the space a step-back makes, a spin's duration, how often goaltending is called, alley-oop make rates, press results.
- **Not opened at the source:** Cárdenas 1995 and Refoyo 2009 (break length, cited second hand); Vater 2024 (taken from I3's report).
- **Not checked:** whether `docs/DECISIONS.md:145` ("no make roll for dunks") took out the roll that `src/oop.js` describes; why our possessions after a defensive rebound score so little.

## Scripts (`gaps/`)

- `play.js`: `node gaps/play.js <unpacked game folder> <seed> <2|5> <out folder> [minutes]`. One headless game, with the whole log, possessions and shots saved.
- `count.py`: `python3 -I gaps/count.py <out folder> <2|5>`. Possessions by how they started (points, time to the first shot, shots inside 8 s), logged choice changes, dribble moves, rules lines, putback-like shots, blocks (height, time after release, after the apex).
- `count-5v5.out.txt`, `count-2v2.out.txt`: the outputs quoted above (5v5 seeds 1-5, 2v2 seeds 1-2, commit 15955a0, 10-minute games).

## Sources

- inpredictable, team possession stats 2025-26: https://stats.inpredictable.com/nba/ssnTeamPoss.php
- inpredictable, "San Antonio's stinginess in transition" (2016): https://www.inpredictable.com/2016/01/san-antonios-stinginess-in-transition.html
- Cleaning the Glass, league play context: https://cleaningtheglass.com/stats/league/context and guide https://cleaningtheglass.com/stats/guide/league_context
- Nylon Calculus, Synergy play types (2017): https://fansided.com/2017/09/08/nylon-calculus-understanding-synergy-play-type-data/
- Nylon Calculus, math of transition defence (2018): https://fansided.com/2018/07/31/nylon-calculus-updated-math-transition-defense
- Tsamourtzis et al. 2005, Analysis of fast breaks in basketball: https://www.researchgate.net/publication/233526016_Analysis_of_fast_breaks_in_basketball
- Cárdenas et al. 2015, Motor characteristics of fast break, Kinesiology: https://hrcak.srce.hr/file/221527
- Conte et al. 2017, fast break effectiveness, Biology of Sport: https://core.ac.uk/download/232743341.pdf
- Vázquez-Estévez et al. 2025, Applied Sciences 15:1928: https://www.mdpi.com/2076-3417/15/4/1928
- García-Rubio et al. 2020, NBA combine: https://pmc.ncbi.nlm.nih.gov/articles/PMC7601684
- Shot fakes in 45 NBA games, Human Movement Science 82:102920: https://fis.dshs-koeln.de/en/publications/shot-fakes-as-an-indicator-of-successful-offense-in-basketball/
- Wickemeyer, Güldenpenning, Weigelt 2024, Psychological Research: https://link.springer.com/article/10.1007/s00426-024-02010-2
- Wickemeyer et al. 2025, PLOS ONE: https://ideas.repec.org/a/plo/pone00/0332823.html
- Shot deception: gaze and anticipation, Human Movement Science 84:102975: https://www.sponet.de/sponet/Record/4076702
- Polzien, Güldenpenning, Weigelt 2021, head fake timing, PLoS ONE: https://pmc.ncbi.nlm.nih.gov/articles/PMC8115800/
- Hashizume, Ae, Takenaka 2014, dribble with a cutting motion, ISBS: https://ojs.ub.uni-konstanz.de/cpa/article/view/6030
- ESPN, Harden's step-back (Dec 2017): https://www.espn.co.uk/nba/story/_/id/21742270/nba-stepback-3-cheat-code-made-james-harden-virtually-unguardable
- ESPN, post-ups 2025-26: https://africa.espn.com/nba/story/_/id/47243702/nba-2025-2026-season-postups-trends-kristaps-porzingis-victor-wembanyama
- Handoff frequency by team, 2026-27: https://fantasyteamadvice.com/nba/stats/team-stats/playtype/team-handoff-possession-frequency
- EuroCup, full-court pressure: https://www.euroleaguebasketball.net/eurocup/news/stats-review-using-full-court-pressure
- 82games, Dallas 2023-24 shot types: https://82games.com/2324/2324DAL3.HTM
- NBA Rule 11, goaltending: https://official.nba.com/rule-no-11-basket-interference-goaltending
- FIBA Official Basketball Rules 2024: https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2024-v10.pdf
- I3's report (`I3-onball.md`, this run) for reaction and acceleration (Vater 2024, PMC10858043)
