# I7: The design brief: a model of every interaction, for a swarm to build

Brief I7 of the ZBall I briefs, written 21 Dec 2026 from the eleven reports (I1 to I6, I8 to I12), the game at 15955a0 (unpacked into a folder of my own and read where the reports disagree), and the Mediator's three points of 21 Dec 12:25. Nothing here is built. CI7 checked it (`CI7/CI7-check.md`); this version takes in its five fixes, listed just below the five lines.

## The five lines for CJ

1. The model is built on one idea first: **every man has his own body clock** (how soon he sees, how soon he starts, how fast he speeds up, how far and how fast his hand goes), set by his ratings and the same for people and bots. Today almost all of that is one number for everybody, and bots see more and sooner than a person can; fixing that comes before passing ratings, badges or nerve.
2. Once bodies are right, **every interaction becomes a race or a meeting**: the ball's time to a spot against a hand's time to it, a hand's path against the ball's path, a release against the rim. Then no dice are needed: the jump-shot and layup rolls go, and a miss comes from the shooter's own timing and the defender's hand.
3. Your passing case comes out of that race on its own: a long pass gives a defender more time, so it loses more; a faster ball and a quicker release win it back; and on defence, being already on the move and reading the pass early count for more than the whole rating range. An "Interceptor" badge is a defender who starts a tenth of a second sooner, never a percentage. The worked numbers are in section 4b.
4. The work is cut into a judge and 17 packages a swarm can build side by side, in four waves: bodies and clocks first, then the ball and the hand, then new skills and plays, then badges and nerve. Each is judged against real numbers and against games that must stay good, and you watch a game after each wave. One warning: with measured bodies (a first push of about 7 m/s², top speed 8 to 9 m/s) men get going far slower than today (about 3 m in the first second against 6.4 m), so breaks may get slower; you watch that after wave 1.
5. Twelve choices are yours (section 8); the three that matter most: whether a pass can go off its aim (I recommend yes, a fixed lean you can see, not a random wobble), what a person is shown before he passes (I recommend the reach of the hands, not a percentage), and whether a man's reaction is a rating or part of his head (I recommend a small body part inside Quickness, and the reading part in IQ).

## Changes after CI7

CI7 checked the first version (`/mnt/project-files/CI7/CI7-check.md`). All five fixes are taken; where I differ in detail, the place says so.

1. **First push, from a measured source.** The first version read combine sprint times as a standing start and set a first push of 11 to 22 m/s². CI7 is right that combine timing starts with the man already moving (Weakley), so those times can't be read that way. The body now uses about 7 m/s² (6.3 / 7.0 / 7.7 for 50 / 75 / 99) and top speed 8.0 / 8.5 / 9.0 m/s, from Jiménez-Reyes 2018 (F0 6.98 N/kg, V0 8.56 m/s, pro basketball) and the radar peaks of Cabarkapa 2024. The reports' "four to five times too quick off the mark" stands: today 6.4 m in the first second, a body 2.7 to 3.0 m. Changed: five lines 3 and 4, 2.2, 2.3, 3.3, 4.1, 4b.2 (re-run in full), 6.4 (W2's check), 7.1 (Sprint), Q11, section 9 and 9b.
2. **Who merges the swarm's work.** 6.1 now names the integrator (the Mediator, or one merge step it runs), says each wave starts from main plus every earlier wave, adds the rule "change only the functions your package names; report any other change", and lists the shared files (`defender.js`: W4, W7, W8; `bot.js`: W4, W9, W10, W11).
3. **Which game, and M170's numbers.** 6.1 says which version the swarm gets. Hands now use M170's own 0.25 / 0.20 / 0.15 s (I had 0.26 / 0.20 / 0.12) in 3.2, 4.1 and 4b.2.
4. **The contest's size.** 56 % and 38 % are more *variance*, which is about +25 % and +17 % in spread. 2.5 and 3.8 now say so, and the contest is sized from that measurement and the 9 points checked afterwards, not tuned to.
5. **Nerve option B.** It puts score and clock on a bot-only draw, which is near the "never" list. 3.19 and Q12 now say so, and the recommendation is (a), leave it out.

Smaller points from CI7, all taken: the reaction spread among men is 17 to 19 ms, not 50 (2.2, 2.3, Q3); the 0.25 s key-press start favours the defender (4b.2); deflections, middle team 14.2, top 18.7 to 21.7 (3.3); line numbers `src/intercept.js:74,86` and `src/teammate.js:106` with its ramp `0.5 + safe/(2×MEET.sure)` (2.4, 4b.1); Spearman 2017 in the brief against 2018 in the code (4b.1); pass speed at 75 falls from 13 to 11.8 m/s, to be watched (3.1); Q6(b) acts for bots only (Q6); a running defender now keeps running through his lag (4b.2). **One place I differ in detail:** CI7's re-run used a 0.30 s read; mine caps a read at 0.25 s (starting as the wind-up begins), so my early read is worth about 0.11 s against CI7's 0.13 s. The point is the same.

---

## How to read this

- **Detail for the Mediator and the swarm below.** Every claim carries a tag: **[I1]** to **[I12]** is a report (its own sources are in it); **[code]** is the game at 15955a0, read by me, with file and line; **[run]** is a number I computed for this brief (script in section 10); **[I7]** is my own design choice or reading, not a fact. **[gap]** means no measured number exists and none is invented (the Mediator's point 2).
- **Game counts are "what was wrong then"** (Mediator, point 1). Every count from the reports was made at 15955a0. Since then bots keep the dribble away from bodies (M159), and catch-and-shoot, fumbled early passes and hands out to the ball are written as tasks (M161, M170, M169). So a turnover or steal count here is a picture of the problem, never a target. The targets are the world's numbers in section 7.
- **The order of the brief follows I7's brief:** 1 goal, 2 rules and the core model, 3 every interaction, 4 ratings and badges, 4b odds and CJ's case, 5 architecture, 6 the work for the swarm, 7 how it is judged, 8 CJ's questions, 9 what has no source, 10 my scripts and what I did not check.
- **Where two reports disagree** I say so and give the side the code or the better source takes (section 9b lists them all).

---

## 1. The goal, in CJ's words, and what the model is for

**CJ's words.** "Can you write me a huge design brief for a new autonomous project that will calculate our stats and potential interactions, like my passing one" (21 Dec 10:53). His passing one: "Calculate the passers rating, the distance, nearby traffic, their hands and steal rating, the receivers position, speed, hands, etc etc." (21 Dec 04:50). His case to answer in full: "a long pass has worse odds than a short pass, do we just trust our physics to do the job? how do you add in an opponent that is moving fast towards the passing lane with high ball handling vs low ball handlings, or even badges that intercept" (21 Dec 11:15). And the rule over all of it: "the stats and physics of the situation should make the result" (20 Dec 16:47); bots get abilities, not numbers to reach (20 Dec 21:46).

**What the model is.** A set of pure functions and data, shared by the game and its tools, that answers for any moment:

1. **What each man can do:** from his ratings and body, his own clock: how soon he sees a cue, how soon he starts, how he speeds up and stops, how far and how fast his hands go, how fast and how true the ball leaves his hand. One "body sheet" per man (section 2.3).
2. **What would happen:** for each contest (a pass against the hands near its path, a hand against a dribble, a release against a contest, a jump against a ball), the race or meeting worked out in closed form from the body sheets: "the ball is there at 0.62 s, his hand at 0.71 s". The game's physics then plays it, and the two must agree (section 7).
3. **For bots to choose by:** the same race, worked out from the floor as the bot has seen it (his own eyes, late), turned into a chance by a curve fitted on the game's own staged plays (I9's way). Abilities, not numbers to reach.
4. **For tuning ratings:** staged runs of the real game (I9's "short runs") over many seeds, offline, to price each rating and badge by what it changes (the method of `docs/rating-budget.md`).
5. **For CJ to see why:** every contest writes one log line in plain words: who, which body numbers, the two times, the result. "Hand 0.09 s late: Reid reached 0.95 m at 6.3 m/s, the ball was past." The same line can be drawn on screen (section 5.4).

**What it is not.** Not a second game that decides results: the physics decides; the model only says, beforehand and afterwards, what the bodies allow. Not a stat engine tuned until league averages come out (CJ: "chasing stats again ... the model we're moving away from", 20 Dec 21:46).

---

## 2. The rules it keeps, and how each interaction then works without dice

### 2.1 The rules (from "The I briefs, together", `docs/design-principles.md`, `docs/DECISIONS.md`)

| Rule | What it means for the model [I7] |
|---|---|
| No dice where a body can decide: a rating sets what a body can do (how fast, how far, how soon, how precise), the physics and timing settle the outcome | Every rating is written as a body number with units (s, m, m/s, m/s², degrees, N). No rating may enter a formula as a chance or a multiplier on a result |
| Outcomes predictable: the same input gives the same result | Every resolver is a pure function of the state. The one sanctioned draw left is a bot's shot-meter timing error (CJ, 13 Dec, DECISIONS: "an error drawn from its rating"), which stands for a person's thumb; it is named everywhere it is used |
| The ball is lost only through another player's action (a pass never held may be fumbled, M170) | A pass off its aim, if CJ allows it (Q1), can only go loose where a hand or body touches it or where nobody can reach; a fumble needs a ball that arrives before the hands are ready |
| Real numbers with a source, every one a slider | Each body number in the sheet has its source in a comment, or **[gap]**; every one is a slider in `src/tuning.js` |
| Bots get abilities, never numbers to reach | Bots read the same race functions from what they have seen; no bot is given a target rate |
| Same for people and bots | Body numbers act on the body whoever drives it. Where a person's thumb decides (when to jump, when to reach), a bot's IQ decides the same thing; neither gets a faster body |
| A bot is never told what it could not see (CJ, 19 Dec 14:14; DECISIONS) | Bots read the floor through a lag at least a human's, and (Q7) only what lies in front of them |

### 2.2 The root, first (Mediator, point 3)

Nearly every report found the same thing: **a defender's speed, quickness and reaction are one value for everybody, and bots see more and sooner than a person could.** The evidence, together:

| What | Today | A body | Where found |
|---|---|---|---|
| Acceleration of every man but the ball handler | `P.defAccel` 30 m/s² for all, read at `src/defender.js:390`, `src/help.js:132,331`, `src/teammate.js:57`, `src/offdef.js:151`, `src/intercept.js` | peak 7.3 to 7.7 m/s², mean 3.4 to 3.5 over 10 m (11 NBA/Euroleague + 10 3x3 national men, radar) [I3, Cabarkapa 2024]; first push about 8 m/s² [I2, the game's own `docs/research/movement-realism.md`]; force-velocity profile of pro basketball players F0 6.98 N/kg, V0 8.56 m/s [CI7, Jiménez-Reyes 2018] | I1 row 29, I2, I3 C2, I11 |
| The handler's acceleration | `P.accel` 38 m/s² at Quickness 75 [code `src/ratings.js:51`] | as above | I3, I11 |
| A defender's own Speed, Quickness, Perimeter defence in a blow-by | none of the three moved him in a staged drive; only the global slider did | | I3 C2 [run there] |
| Reaction of the bound defender | `defReaction` 0.2 s for all (`src/tuning.js:546`); a bot's own `react` 0.18 s + IQ lag elsewhere | simple visual reaction 0.25 to 0.31 s; the best about 50 ms quicker among women, 17 to 19 ms among men (Barrett 2020, n 16 to 30 a group) [I10, CI7]; reaction plus a step to a game-like cut: skilled 0.38 to 0.48 s, less skilled 0.50 to 0.63 s (Vater 2024, 16 men) [I3]; simple reaction does not separate players from non-players (292 vs 286 ms) [I6, S-rt-null] | I1 6.1, I3, I6, I10 |
| What bots off the ball see | 5v5 attackers read every defender where he is now, no lag (`src/offball.js:52`); 5v5 defenders off the ball 0.09 s at full IQ (`src/offdef.js:27`); nobody has a field of view | as above | I10 2.1 |
| Who goes for a pass | nobody moves for a pass until it has left the hands (`fiveLoose`, `src/five.js:251`) | experts guess a throw's direction above chance about 400 ms before the release (handball, 10 experts) [I2, S15]; catchers' hands start 39 to 71 ms before the release [I2, S7] | I2, I9 |
| Things fixed for all that a body owns | poke reach 0.8 m, grab radii 0.75 / 0.55 m, catch radius 0.65 m, none from wingspan; the bound off-ball man pushes as 95 kg and strength 60 (`src/contact.js:44,47`) | arm length from wingspan | I1 6.2 |

So the model starts with a **body sheet** for every man, and every interaction reads it. Badges, chemistry and nerve come after (section 6, wave 4).

### 2.3 The body sheet: what "a rating sets how soon and how fast a body acts" means [I7]

Each man carries these numbers, worked out once from his ratings and body when the build is set (and by fatigue as the game goes). Every one has units, a source or **[gap]**, and a slider for its scale.

| Part | Body number | Set by | Source for the range | Today |
|---|---|---|---|---|
| **See** | perception lag: time from a cue in view to the brain having it | a human floor for all, with a small spread inside Quickness (Q3) | 0.25 to 0.31 s simple visual; best 17 to 19 ms quicker among men (50 ms among women) [I10, Barrett 2020, CI7] | 0.2 s (`defReaction`), bots 0.18 s + IQ |
| **Read** | how early he takes a cue that comes before the ball (a passer's shoulders, a shooter's dip, the hips on a fake) | a bot's IQ (anticipation, read lag); a person's own eyes | experts above chance about 400 ms before a throw [I2, S15]; point of no return on a shot 177 to 187 ms (button) and 462 ms (a real jump) before release [I11]; numbers for a basketball pass: **[gap]** | none: defenders start at the release [I9] |
| **Start** | time from deciding to the body moving | inside "See" (one lag) | | |
| **Go** | acceleration curve: first push a0 (m/s²) falling to top speed vmax: v = vmax − (vmax − v0)·e^(−t·a0/vmax) | Quickness (a0, braking), Speed (vmax) | a0 6.3 / 7.0 / 7.7 m/s² and vmax 8.0 / 8.5 / 9.0 m/s for 50 / 75 / 99, from pro basketball F0 6.98 N/kg, V0 8.56 m/s [CI7, Jiménez-Reyes 2018] and radar peaks 7.3 to 7.7 [I3, Cabarkapa 2024]; braking −5.6 to −6.9 m/s² [I3]; the 50 and 99 ends are authored around the measured mean | constant 38 (handler) / 30 (all others) m/s² to a top speed of 7.0 m/s |
| **Slide** | share of top speed sideways, and its own push | Quickness (takes in Perimeter defence's slide, I6) | lane agility, T-test ranges [I6]; slide speed itself **[gap]** | `defSide` 0.65 for all, ±10 % for a person in L2 only |
| **Reach** | standing reach, arm length, reach sideways | Height, Wingspan | reach = 0.5 h + 0.79 W, close to combine averages [I4] | used in most places, but not for pokes, grabs, catches |
| **Hand** | hand speed (m/s) and time to full reach | Hand speed rating (new, once steals are a hand: I6) | punch peak 6.3 (junior) to 7.2 m/s (elite), a proxy [I2, I3, I6]; a real swipe **[gap]** | none (clock) |
| **Hands ready** | time from a seen pass to hands up to catch | Hands, inside Ball handling (Q4) | 0.2 s from the passer's start (CJ, M169/M170); hands start 39 to 71 ms before release [I2, S7] | none |
| **Jump** | take-off speed, time to leave the floor, time to go again | Vertical; Jump quickness (new, later) | combine verticals [I4]; second jump **[gap]** | one take-off speed, but 1.08 m to shoot and 0.70 m to defend [I4] |
| **Push** | force from legs: m·g·(base + k·strength) | Strength, Weight | push forces **[gap]**; model from friction (`docs/contact.md`) | as today, except the bound off-ball man (95 kg, 60) |
| **Ball out** | pass speed, wind-up, aim error; shot release time, release consistency | Passing, Release, shooting ratings | section 3.1, 3.8 | one speed, exact aim, 0.07 s; shots rolled |
| **Tank** | stamina bar size and refill | Stamina (new, later) | **[gap]** for a per-player spread | one bar for all |

Two consequences the swarm must hold to [I7]:

1. **No global body slider is read in play.** `defAccel`, `HELP.accel`, `defReaction` (as a body), `defPokeTime`, `defPokeReach`, `defSecureReach`, `HELP.grab`, `mateCatch`, `passSpeed`, `passWindup`, the 95 kg stand-in: each becomes a per-man number from the sheet, and the old slider becomes a **scale** on that number (1 = sourced) so tuning stays possible and visible.
2. **A body that is more real is much slower off the mark** (rewritten after CI7). Today a man covers about 6.4 m in his first second from standing (38 m/s² to 7.0 m/s) [run]; I3 staged a dribbler at 5.6 m. A measured body covers 2.7 to 3.0 m: pro basketball players push off at about 7 m/s² per kg (F0 6.98 N/kg) toward a top speed of about 8.5 m/s (V0 8.56) [CI7, Jiménez-Reyes 2018], close to the radar peaks of 7.3 to 7.7 m/s² [I3]. So the reports' "four to five times a human's" (I2, I3, `docs/physical-limits.md:312`) holds. The first version of this brief argued otherwise from combine 3/4-court times (3.23 to 3.35 s [I11]), which under this curve would need 11 to 22 m/s²; CI7 showed why that reading is wrong: combine timing starts with the man already moving (Weakley), so the times are shorter than a standing start. W1 uses the measured numbers. Top speed (Speed's 75) rises from 7.0 to 8.5 m/s, but a man still takes much longer to reach it, so **breaks, closeouts and recoveries may get slower** (Q11). This is the biggest change in feel and must be watched, not only counted (section 7). **[gap]** still: the slide curve, and how the curve's shape spreads across ratings (the 50 and 99 ends are authored).

### 2.4 The core model: four kinds of contest [I7]

Every interaction in section 3 is one of these, or a chain of them:

1. **A race:** two bodies, or a body and the ball, to one spot. Time-to-contact from the body sheet against the ball's flight time. Already the game's `icArrive` / `icIntercept` (`src/intercept.js:74,86`), and the standard in football tracking (Spearman 2018, the year the game's code gives; the first version of this brief said 2017; Bekkers 2025) [I9]. The model's job: give it the real body curve and each man's own clock, and start the clock at the cue a man can see, not at the release.
2. **A meeting:** a hand's path against the ball's path, step by step, as the block already does (`defBlockModel`, `src/defender.js:642`) and the dunk hands do (M128). The hand has a start, a speed and an end (its reach); it meets the ball or it does not.
3. **A push:** two bodies' momentum and leg force (`src/contact.js`), already physics.
4. **A release:** the ball leaves a hand with a speed, a direction and spin set by the thrower's body numbers and his timing, and real flight does the rest (rim, board, hands).

A **read** sits in front of any of these: when a man starts depends on what he has seen and when (section 2.3, See and Read). That is where IQ and a person's eyes live, and where an "earlier" badge acts.

### 2.5 The dice that are left, and what replaces each

From I1 section 2, I4, I10, I11 and I12, checked against the code [code: `src/shooting.js:270-271`, `src/finishing.js:541,552`, `src/defender.js:733-736`, `src/bot.js:418`].

| Dice today | Where | What replaces it [I7, from the reports] |
|---|---|---|
| Jump-shot make roll and the aim pick that makes the flight match | `src/shooting.js:270-271` (`shotStats` true, `src/tuning.js:177`) | **The release decides.** The meter's timing error (a person's thumb; a bot's drawn error, CJ's 13 Dec decision) becomes a release-speed error by the shooter's consistency (I6: speed SD 0.05 to 0.13 m/s, r = −0.96 with threes, Slegers 2021, 12 men); a green is a clean release; the contest adds a fixed short lean and widens the error per unit of timing (Daly-Grafstein and Bornn: tight threes have 56 % more depth *variance* and 38 % more side variance, which is about +25 % and +17 % in spread, and fall short) [I4, CI7]. Real flight to the rim. The make map stays as the measuring stick, not as the decider. Section 3.8 |
| Layup make roll, its early/late coin and aim pick | `src/finishing.js:541,552` | **The hand carries it**, as dunks already do (`decideDunkPhys`, DECISIONS row 145): a hand path to a release point near the rim, a delivery wobble owned by Close (I6: "as today's decided design, M49, M50"), the defender's hand against it. Section 3.11 |
| Free throws (fouls off today) | the same roll (`src/shooting.js:270`) | as the jump shot: a still release through the meter [I10] |
| The block's bounce: random wrist turn, tilt, firmness | `src/defender.js:733-736` | **The contact decides:** the palm's angle from the arm's path and the hand's speed at contact (both known from `defBlockModel`); its firmness from the hand speed [I7] |
| 2v2 crash or get back | `this.crashing = Math.random() < rate`, `src/bot.js:418` | the 5v5 scored choice (`src/offball.js:43-48`) [I11] |
| Alley-oop make (from the file's comment) | `src/oop.js:10-12` (I11 did not check whether DECISIONS row 145 reached it) | the dunk hand path [I11] |
| Turned off but still in code: dunk roll on Dunking (`dunkPhysics` 0), the old Gaussian aim (`shotStats` false) | `src/finishing.js:539`, `src/shooting.js:282-287` | removed once the new shot is in, so no switch brings dice back [I7] |

**Dice in a bot's choice** (not the outcome; I1 section 2): decision delays × 0.7 to 1.3, shot-plan weighting, IQ misreads (`iqGauss`), random candidate spots off the ball. These stand for a person's own variety; they stay, but each must be listed in the bot's log line so a replay explains it [I7]. The bot's shot-timing error stays by CJ's decision; it is the one draw the shot keeps.

**The one place a die tempts, and the answer.** Aim error on a pass: every source treats it as a spread [I2]. A rule-keeping version is a **fixed lean**: by the passer's rating and the situation (distance, speed, a hand near, on the move), the ball arrives off the aim point by a set amount in a set direction, the same every time [I2, I6]. CJ's choice (Q1).

---

## 3. Every interaction

Each section has the same five parts: **Variables** (from I2 to I4, I10 to I12, each with its source and size), **Ratings** (from section 4, which owns each body number), **In and out** (what the resolver takes and gives), **Test** (a number from the world it must come near, or **[gap]**), **Code** (what it touches today, from I1 and the reports). The "what was wrong then" counts are at 15955a0 (Mediator, point 1).

### 3.1 The pass: release and flight

**Variables**
| Variable | Size in the world | Source |
|---|---|---|
| Ball speed by pass | chest (push) pass 11.8 m/s rested, 11.1 tired (11 youth national players, read through a summariser); arms-only throws back out to 6.8 to 8.6 m/s, so a stepping pass 11 to 14 m/s (an extrapolation); seated chest pass 20 % faster in the experienced | [I6 S-pass-fatigue; I2 S9, S10, S11, mine there] |
| Speed by kind (bounce, overhead, one hand, lob, skip) | **[gap]**: no radar study found; kinds in play: chest 39.9 %, one-hand baseball 20.9 %, overhead 18.2 %, bounce 21 % (150 games) | [I2, I6 S-izzo] |
| Wind-up (catch or gather to release) | experienced 19 % quicker than novices (16 boys, IMU); absolute time **[gap]** | [I2 S13] |
| Aim error against distance, speed, pressure | **[gap]**; slower throws are more accurate (a model) | [I2 S18] |
| Disguise (head turned away) | costs the reader 11 to 42 ms, 63 ms on a poor view; experts fooled about as often | [I2 S1, I6 S-headfake-exp, I10 Polzien 2021] |
| Long overarm outlet | hand speed 10 to 14 m/s (3 U18 players) | [I6 S-shafe] |

**Ratings:** Passing (ball speed and wind-up together; aim lean too if CJ allows, Q1). Disguise is the passer's choice (a fake is an input) and the reader's IQ; no rating [I8, I7].
**In:** passer's body sheet, the chosen kind, the aim point (the receiver's plan, `meetPlan`), pressure (nearest hand to the ball at release). **Out:** release time, release speed and direction, spin; real flight.
**Test:** [gap] for speed by kind and aim error: the swarm uses the sourced chest-pass speed and marks the rest as authored sliders. Game check: pass speeds in play span the Passing range (10.5 to 13.5 m/s, I6's anchors, half of them authored). **Watch:** today every pass goes at 13 m/s; at Passing 75 it falls to 11.8 m/s, so an average passer's ball gets slower and lanes get easier to reach. W5 reports the change in steals and the judge's turnovers (CI7).
**Code:** `passTo` `src/passing.js:100`, `requestPass` :25, `solveBounce` :78, `passSpeed`/`passWindup` `src/tuning.js:146,153`, `botPassHands` :377. Today: one speed, exact aim, 0.07 s for all; bots threw only chest passes (no lobs in 8 games) [I1, I2].

### 3.2 The catch (and the fumble)

**Variables**
| Variable | Size | Source |
|---|---|---|
| Hands ready | 0.2 s from the passer's start (M169, M170, DECISIONS 81-82); hands begin 39 to 71 ms before the release when the thrower is seen | [CJ; I2 S7] |
| Catching falls as the ball gets faster | 97.5 % caught at 11 m/s, 74.2 % at 16.7 m/s (12 skilled catchers, one ball) | [I2 S7] |
| Grasp window | the hand must close within about ±15 ms at about 10 m/s | [I2, Alderson 1974 via S7] |
| What the catcher needs to see | the last 200 to 300 ms of the ball's approach | [I2 S8] |
| Hand size | does not separate drafted from undrafted players (n 183 to 591 a group) | [I6 S-combine-hands] |

**Ratings:** Hands (time to ready, 50 / 75 / 99 = 0.25 / 0.20 / 0.15 s, as M170 writes them; the first version had I6's 0.26 / 0.20 / 0.12 [CJ's M170; CI7]), inside Ball handling for now (CJ's word on M170; Q4).
**In:** the ball's arrival time, speed and place against the catcher's hands (ready time, reach); whether he could see it (from behind or screened: late). **Out:** caught, fumbled (a ball there before the hands are ready, or faster than his hands can time: M170 extended by ball speed [I2]), or missed by a ball outside his reach.
**Test:** at 15955a0, 54 of 618 5v5 catches came under 0.2 s from the passer's start (M170 would fumble these) [I2]; the world number for a fumble rate against arrival time is **[gap]**. Check only that a faster ball is dropped more in staged catches, and that no catch happens before the hands are up.
**Code:** `stepMate` `src/teammate.js:233-236`, `stepBallControl` `src/handling.js:280-291`, `fiveTake` `src/five.js:226`, `reachCanSecure` `src/reach.js:134`, `mateCatch` 0.65 m. M169/M170 are written as tasks since 15955a0 (Mediator): the swarm builds on them, not beside them.

### 3.3 The pass picked off: the lane

**Variables**
| Variable | Size | Source |
|---|---|---|
| Traffic near the lane | 0.6 % of passes into a shot turned over with an empty lane, 2.3 % crowded (15,479 assisted shots, SportVU) | [I2 S6] |
| When the defender starts | plain reaction 0.25 to 0.31 s; above chance about 400 ms before a throw from the thrower's body (handball experts); a head fake delays the reader 11 to 63 ms | [I10; I2 S15, S1] |
| How fast he gets there | the sprint curve: first push 6.3 to 7.7 m/s², top speed 8.0 to 9.0 m/s (section 2.3, point 2) | [CI7, Jiménez-Reyes 2018; I3] |
| How far and fast his hand goes | wingspan for reach; hand speed 6.3 to 7.2 m/s (punch, proxy); a lane hand **[gap]** | [I2 S16] |
| Catch it or tip it | **[gap]** | [I2] |
| Deflections | a team a game: the middle team 14.2, the top teams 18.7 to 21.7; players 4 to 6 | [I2 S2, S3; CI7] |
| Steal rate by pass length or kind | **[gap]** | [I2] |

**Ratings:** Quickness and Speed (getting there), Wingspan (reach), Hand speed (the last part), the bot's IQ (when he starts, from what he reads); a badge "Interceptor" = earlier start in this one situation (section 4.3).
**In:** the pass's path and times; every defender's body sheet and the moment he could first read the pass (for a bot: the passer's wind-up seen through his lag; for a person: his own stick). **Out:** for each defender the margin (his hand's time to the path minus the ball's), the first hand there, and whether it holds the ball or tips it (by the hand's speed against the ball's and how square it meets it: [gap], a rule to set, Q10).
**Test:** the share of steals off passes against off the dribble (NBA: bad pass 7,570 and lost ball 3,995 turnovers in 734 games, 2018-19 [I3]); passes stolen about 2 to 3 % (8.2 steals and 279 passes a team a game, I2's arithmetic). Long passes must cost more than short ones in staged lanes, by physics alone.
**Code:** `rulesDefSecure` `src/rules.js:531-543`, `helpSecure` `src/help.js:406`, `fiveTake`, `fiveBounce` `src/five.js:194`, `defPassGrace` 0.25 s, `defSecureReach` 0.75 m, `HELP.grab` 0.55 m; the chase starts only once the ball is loose (`fiveLoose` `src/five.js:251`) [I9]. At 15955a0 a long pass was the safest (1 of 149 over 7 m stolen) [I2]; our defender covered about twice a body's ground [I2], and only 2 to 5 steals a game came off passes [I1].
**What changes [I7]:** (1) defenders may start before the release, from what they read of the passer (bots by IQ through their lag; people with their stick); (2) the grace window goes, replaced by the hand's own start and speed; (3) the grab radius comes from the arm.

### 3.4 The hand on the dribble: poke, reach-in, swipe

**Variables**
| Variable | Size | Source |
|---|---|---|
| The hand's travel | punch 6.3 to 7.2 m/s (proxy); a poke **[gap]** | [I3] |
| How close the defender stands | 0.5 to 1 m when he stopped a drive (4 youth players, 162 trials) | [I3, Esteves 2015] |
| Where the ball is exposed | skilled dribblers hold the ball longer, lower, with more shoulder turn (direction only) | [I3, Hirata 2011] |
| Dribble deficit (speed kept with the ball) | 6.4 to 7.8 % (11 pro handball women, proxy) | [I6] |
| Lost-ball turnovers | 5.4 a game live + 1.5 out of bounds, both teams, NBA 2018-19 | [I3, squared2020] |

**Ratings:** Hand speed and Wingspan (the defender's hand), Ball handling (how far from the body, how low and how long the ball is open; today `dribbleHeight` 0.95, `dribbleSide` 0.42, `handContact` 0.07 for all [I3]).
**In:** the ball's path through each bounce; the defender's hand start, speed and reach; the dribbler's body between (shield). **Out:** the hand meets the ball (knocked loose with the hand's momentum) or it does not; a hand that meets the arm instead is a reach-in foul (`defPokeCall`).
**Test:** lost-ball turnovers about 3.5 per 100 possessions (I3's arithmetic, with a guessed pace) against ours 28 to 34 at 15955a0 (what was wrong then; M159 has since changed the dribble). Staged: a long-armed defender takes a ball a short one cannot; a tight dribble is safe where a loose one is not.
**Code:** `stepPoke` `src/defender.js:437-466`, `defPokeReach` 0.8 m, `defPokeTime` 0.25 s, `pokeGuard` `src/stance.js:170`, `moveExposeMult` `src/stance.js:257`, `reachIn` `src/bot.js:1378-1397` (a bot's swipe lands in 0.12 s, a person has no such swipe [I1]), `pdefPoke` `src/pdefense.js:69` (old 1v1 only). This is M155 ("a steal off the dribble is a hand on the ball", open) [I3].

### 3.5 The first step, the slide, the blow-by

**Variables:** the defender's response to a cut 0.38 to 0.48 s (skilled) and 0.50 to 0.63 s (less skilled), movement included [I3, Vater 2024]; the sprint curve (section 2.3); braking −5.6 to −6.9 m/s² [I3]; the attacker's angular velocity round the defender marked success (44 % of 162 youth trials beat the man) [I3, Esteves 2015]; slide speed **[gap]**.
**Ratings:** Quickness (both men's push and braking, and the slide), Speed, Ball handling (speed kept through a move). Perimeter defence's slide goes into Quickness [I6].
**In:** both body sheets, the defender's read of the handler (as seen a lag ago), his guard distance. **Out:** where each body is; whether the defender is beaten (the handler nearer the rim by `HELP.beaten`).
**Test:** staged blow-bys: a quick defender stays with a move a slow one does not (at 15955a0 none of the defender's ratings changed anything [I3 C2]); the 1v1 beat rate is one small study (44 %), so a shape check, not a target.
**Code:** `stepDefender` `src/defender.js:315-399`, `defGuard` 1.3 m, `defSag`, `defSide` 0.65, `realRateDef` `src/movereal.js:19`, `defStanceOn` :489 (L2 needs `def.input.protect`; bots set it only with the study option `l2Stance`, `src/bot.js:256,1445`). **Reports disagree here:** I6 wrote that bots hold L2 through the same input; the code says only with `l2Stance` [code], so I1 is right: Perimeter defence's slide and pull reach a person only.

### 3.6 Moves off the dribble: crossover, hesitation, in-and-out, spin, step-back

**Variables:** what a move does to the defender is make him late by his reaction plus the time to brake and push back [I11]; skilled players speed up through the cut (direction only) [I11, Hashizume 2014]; a spin's time **[gap]** (ours "[est.] 0.45 s", `src/anim.js:48`); a step-back's space **[gap]**; Harden's step-back threes as a usage figure only [I11].
**Ratings:** Ball handling (speed kept, how sharp the change, the ball's exposure), Quickness (braking and push), the defender's Quickness and read.
**In/out:** the handler's path change and the ball's place through it; the defender follows from what he saw a lag ago. A "broken ankle" is the defender's own momentum, never a roll [I8].
**Test:** staged: a move beats a slow reader and not a quick one by the reaction difference (0.1 to 0.15 s between skill levels [I3]).
**Code:** `MOVES` `src/stance.js:197-205`, `moveCost` :253, `crossCost` and the rest `src/tuning.js:82-95`. No step-back, no real spin, no euro step; bots never pick a move to beat a man [I11].

### 3.7 The dribble off a body, and the loose ball

**Variables:** none sourced beyond the hand's speed and reach [I3]; NBA deflections recovered by the offence 31 to 43 % of blocked shots (a related figure) [I4].
**Ratings:** Height and Wingspan (arm), Hand speed (replacing `dunkHandSpeed` 6.5 m/s × height / 1.9, `src/dribble.js:181`), Quickness (getting there), the read (a person's lag, a bot's react + IQ).
**In/out:** the ball's real bounce off a capsule, then every man's hands to it from where they are, after his own lag; the first hand there has it. Already physics (M153, M158) [I1, I3].
**Test:** no world rate found for loose balls by kind **[gap]**; at 15955a0, 23 to 32 dribbles a 5v5 game came off a body, half the dribble losses (what was wrong then; M159 since) [I1, I3].
**Code:** `dribbleMeets` `src/dribble.js:50`, `stepDribbleHit` :116, `stepLooseHands` :203, `looseMeet` :183, `looseLag` :146 (a person's man waits a fixed 0.2 s, a bot its own reaction + IQ lag: not the same [I1 6.1]), `icChase` `src/intercept.js:109`, `fiveChaser` `src/five.js:252`.

### 3.8 The jump shot and its contest

**Variables**
| Variable | Size | Source |
|---|---|---|
| Defender distance | NBA threes 29.3 % (0-2 ft), 29.4 % (2-4), 34.6 % (4-6), 38.6 % (6+), 2022-23 | [I4, `docs/shooting-stats.md`] |
| Hand up | a raised hand within 3 ft costs 6.4 points in the same spot; a second defender 4.2 (94,056 shots) | [I4, Csapo and Raab 2014] |
| How a contest makes a miss | tight threes: depth variance +56 %, side +38 % (spread about +25 % and +17 %), shorter, steeper (50,916 threes, ball tracking) | [I4, Daly-Grafstein and Bornn 2019; CI7 on variance] |
| Shooter skill | worst to best volume shooters about 28 to 47 % (about 15 points); catch-and-shoot 37.4 %, pull-up 32.9 % | [I4] |
| Release consistency | release speed SD 0.05 to 0.13 m/s, r = −0.96 with threes; angle SD 0.8 to 1.6° (r −0.41) (12 men) | [I6 S-slegers] |
| Release time | about 0.6 s NBA, about 0.4 s the best (a maker's blog, no method); contested shots are faster in the lab (896 vs 817 ms; 1178 vs 519 ms) | [I4, I6] |
| Release height | 1.37 to 1.39 × height on twos; 1.35 to 1.47 × on threes (29 men, 1,740 shots) | [I4] |
| The ideal flight | 45° entry, 11 in past the front of the rim (maker's figures) | [I4, Noah] |

**Ratings:** Three, Mid-range, Free throw (release consistency: 50 / 75 / 99 = 0.13 / 0.09 / 0.05 m/s SD per unit of timing error [I6; 75 authored]); Release (catch to release 0.75 / 0.60 / 0.40 s [I6; 50 authored, 99 Curry]); Height, Wingspan, Vertical (release height and the defender's hand). Block and Perimeter defence leave the contest (below).
**In:** the shooter's timing (a person's hold; a bot's drawn error), his consistency and release time, his release height from his own jump; every defender's hand path against the ball. **Out:** a release speed and direction, real flight; or a block where the hand meets it (3.10).
**The contest without a rating multiplier [I4, I7]:** today `defContestModel` (`src/defender.js:578-591`) multiplies by 0.4 + 0.6 × max(Block, Perimeter)/99, the largest lever on a contested shot (50 to 99 takes a 75 shooter's green from 36 % to 11 % at 1.3 m; 10 cm of height only to 30 % [I4]). In the model the contest is only where the hand is, how high and how soon (the NBA's own xFG inputs are the same list [I4]); its effect is (1) a fixed short lean and a wider error per unit of timing, **sized from the measurement** (a tight contest widens the depth spread about 25 % and the side spread about 17 %, from Daly-Grafstein and Bornn's +56 % and +38 % in variance [I4, CI7]); the "open to very tight costs about 9 points" [I4] is then **checked, not tuned to**: if the game misses it, W7 reports why rather than turning the contest up or down, and (2) the green shrinking visibly, as today (`greenWindow` `src/shotmodel.js:128`).
**Test:** threes by defender distance within a few points of the NBA's bands; open-to-tight about 9 points (ours about 25 at 15955a0 [I4]); threes about 36 % overall (ours 55 % 5v5, 75 % 2v2 then, with bots on the green two times in three [I4]); release heights 1.35 to 1.47 × height (ours 1.76 ×: 3.35 m for a 1.9 m man [I4]).
**Code:** `modelShotAim` `src/shooting.js:264-277`, the roll :270, `makeChance` `src/shotmodel.js:111-126`, `greenWindow` :128, `planAim` :247, `gradeMeter` `src/shooting.js:136`, `shotJumpScale` (1.08 m to shoot, 0.70 m to defend from the same take-off: `kitVertical` `src/players.js:248`) [I4], `fatMul(...,'shot')` (fatigue multiplies the chance: it becomes a slower release and a wider error, as M77's speed parts already are [I10]).

### 3.9 The pump fake and the read on a shot

**Variables:** about 1 in 10 points in 45 NBA games came after a shot fake; 73 % of fakes "successful" as one study codes it [I11]; a reaction to a shot can be stopped until about 177 to 187 ms (buttons) or 462 ms (a real jump) before the release (student samples) [I11, Wickemeyer 2024, 2025]; experts are fooled later and look at the hips and legs [I11].
**Ratings:** none new. The defender's commit point is IQ (a bot's threshold of signs; a person's own thumb); the time after which a jump can not be stopped is a body number (Jump: take-off time) [I11, I7].
**In/out:** the shooter's shot start, shown as poses over time; each defender commits when he has seen enough (a fixed threshold per man, no draw); a fake is a shot start taken back; a defender past his point of no return is in the air. **Dice in disguise to avoid:** a "fake success %" or a threshold drawn each time [I11].
**Test:** staged: a patient defender is never faked by a short fake and contests late; an eager one is faked by any fake past his threshold; the same input gives the same result.
**Code:** none exists (grep "pump|fake"). It needs "what a player can see" first: today a defender is told `ctl.pending` the moment a shot starts (`src/defender.js:332`), so a fake would fool every bot every time (`mediator/TASKS.md:326-334`) [I11]. **Reports differ with the plan:** the plan's step 3 says "a chance of being wrong that falls as the signs add up": that is a die; I11's fixed threshold keeps the rule [I11, I7].

### 3.10 The block, and goaltending

**Variables:** NBA blocks about 5.5 % of shots (4.9 a team-game on 89.2 FGA, 2024-25); over 55 % within 5 ft; blocked dunks "over ten times as rare" as blocked layups; the shooting team keeps 31 to 43 % [I4]; block rate against reach **[gap]**; goaltending: a hand on a ball wholly above the ring on its way down, or after the board (NBA Rule 11, FIBA 31.2.1) [I11].
**Ratings:** Height, Wingspan, Vertical (reach and take-off); the jump's timing is a person's thumb or a bot's read (IQ). Block's read time (0.28 to 0.12 s, `src/defender.js:303`) and its thicker hand (+6 cm at 99, `:559`) are a head and a body made better by a skill, which the rules do not allow; Q6 asks CJ.
**In/out:** the ball's path against each hand, step by step (already); the palm's angle and firmness from the contact (replacing the random wrist, section 2.5); a goaltending check at contact from the ball's height, vertical speed and path (facts the block check already has) [I11].
**Test:** blocks near 5.5 % of shots, most near the rim, few dunks among them; at 15955a0 blocks were 11 % (5v5) and 15.6 % (2v2) of shots, 33 of 46 on dunks, jump shots almost never (from the release height) [I4]; 2 of 2 recorded 2v2 blocks were goaltends [I11].
**Code:** `defShotReleased` `src/defender.js:674`, `defBlockModel` :642, `defBallContact` :695, `defDeflect` :721-736, `blockLaunch` :304, `blockRead` :303, `defHandR` :559.

### 3.11 Finishing: layup, dunk, alley-oop, tip, putback

**Variables:** rim norm about 62 % within 6 ft; the best rim protector −14.5 points (2017-18) [I4]; NBA 0-3 ft 69.6 %; dunks 6.1 % of FGA [I4]; putbacks 1.08 to 1.12 points [I11]; tips about 2 % of attempts (one team) [I11]; alley-oop rates **[gap]** [I11]; a layup or dunk make rate by contact **[gap]** [I4].
**Ratings:** Close (layup delivery wobble at the rim, as DECISIONS decided for dunks, M49/M50), Dunking (the same for dunks; today it does nothing to a dunk and only bots read it to choose [I1]), Contact finishing (new, later [I8]: how much contact adds to the wobble); Height, Wingspan, Vertical, Strength, Weight (the dunk hands, M128).
**In/out:** a hand path that carries the ball to a release point; the rim and board; every defender's hand against it (M128's meeting); a tip is the block's contact turned toward the rim [I11].
**Test:** dunks a far smaller share than ours (43 % of 5v5 shots at 15955a0 against 6.1 % [I4]: mostly a bot choice and the rim being too easy to reach, to be checked); layups near the NBA's at the rim; blocked dunks rare.
**Code:** `decideFinish` `src/finishing.js:534-561`, `finishChance` `src/shotmodel.js:151`, `decideDunkPhys` `src/finishing.js:584`, `dunkWindow` :116, `dunkTouch` :650, `dunkHands` `src/defender.js:204`, `oopCaught` `src/oop.js:93` (only a person calls an oop; bots throw no lobs [I1, I11]).

### 3.12 The rebound and the box-out

**Variables:** about 80 % of rebounds within 8 ft of the rim; misses from three land about 7 to 8 ft out; direction close to uniform (95,000 and 11,000 rebounds, SportVU) [I4]; offensive share 25.2 % (2024-25), 35 to 38 % near the rim, 17 to 21 % mid, 25 % threes [I4]; "almost all" taken below 8 ft [I4]; box-out effect **[gap]** [I4]; rebound about 1.15 s after the miss (whole seconds, rough) [I4].
**Ratings:** none called Rebounding [I8, I6]: who gets it is reading the miss (IQ: flight read, position), getting there (Speed, Quickness, Vertical, Jump quickness), holding a spot (Strength, Weight, Box out), and catching it in a crowd (Hands). Q5 asks CJ.
**In/out:** where the miss goes (physics); each man's race to it (section 2.4) and his jump; bodies against bodies; the first secure hands.
**Test:** where misses land already matches (90 % within 8 ft, threes 6.5 ft, 48 % far side) [I4]; offensive share near 25 %; rebounds taken below 8 ft (ours 64 % above at 15955a0 [I4]).
**Code:** `reboundAssist` `src/reach.js:235` (read only for the two bound men [I1]), `ballJumpNow` `src/help.js:236` (no rating), `boxOutSpot` `src/contact.js:226`, the 2v2 crash coin `src/bot.js:418`, `rebound()` `src/bot.js:404-440`.

### 3.13 Bodies meeting: drives into a set man, the post-up, the push

**Variables:** push forces in basketball **[gap]**; the game's push model is from friction (`docs/contact.md`) [I3]; bench press 8.8 ± 4.7 reps (drafted players) [I6].
**Ratings:** Strength, Weight.
**In/out:** momentum at impact, then leg push m·g·(base + k·strength)·stance. Already physics [I1].
**Test:** shape checks only (a heavier, stronger man moves a lighter one; a set man stops a drive). Fix the stand-in: the bound off-ball man counts 95 kg and strength 60 against the bound pair (`src/contact.js:44,47`) [I1].
**Code:** `stepContact` `src/contact.js:144`, `contactForce` :105, `postSpot` :277.

### 3.14 Screens and hand-offs

**Variables:** the best screeners' screen assists 5.3 to 6.7 a game (2021-22); a legal screen is still at contact (NBA rules); big switching onto the handler on 8 to 10 % of ball screens (Second Spectrum, via a blog); pick-and-roll handler 0.786 and roll man 0.971 points (2014-15); hand-offs 0.92 to 0.98 points [I10, I11]; time lost going over or under a screen **[gap]** [I10].
**Ratings:** Weight, Strength (the screen and getting through it), Quickness (the route round), IQ (over, under, switch; where and when to set it) [I8, I10].
**In/out:** a still body in a defender's path; the defender's route round it, read late; contact by `contact.js`; a hand-off is a pass of almost no flight with both bodies at the ball [I11].
**Test:** switches about 1 in 10 screens (ours 1.8 trades of men a possession with no screens at all [I10]); screen assists in a plausible range.
**Code:** none exists [I1, I3, I10]; `offDefThink` `src/offdef.js:98-104` and `odSwitchCost` 3 m, `odTrade` 0.2 (`src/tuning.js:480,495`) drive today's switching [I10].

### 3.15 Off the ball: seeing, cutting, denying, helping, closing out

**Variables:** cuts 1.19 to 1.25 points a possession, the best half-court play (Synergy) [I10, I11]; open threes came from the defence having to move, not from cutting speed (19,386 threes) [I10, Lucey 2014]; a man within 6 ft at 0.6 s before the release: 26.6 % against about 40 % open [I10]; corner defender 3.0 to 3.7 m off [I10]; reaction 0.25 to 0.31 s [I10]; field of view in degrees **[gap]** [I10]; spacing distances **[gap]** [I10]; help timing **[gap]**; denial and fronting rates **[gap]** [I11].
**Ratings:** body numbers as in 2.3 (See, Go); IQ for where and when; tendencies (cutter, spot-up, gambler, stay-home) per player, not per style [I10].
**In/out:** each man's view of the floor through his lag (and, if CJ chooses, a cone, Q7); his chosen spot scored as today; his body gets there by its own curve. A deny stance is a body (hand and foot in the lane, head half turned, so the cutter behind is seen late) [I11].
**Test:** bots off the ball read the floor no sooner than 0.25 s (today 0 s attackers, 0.09 s defenders [I10]); cuts happen when a man is not looking, measured in staged plays; spacing and switches against the world where sourced.
**Code:** `src/offball.js:52` (`fivePos(f)`, live positions), `offDefLag` `src/offdef.js:27`, `offBotSpots` `src/teammate.js:377-387` (2v2 still 14 fixed spots), `iqCloseout` `src/botiq.js:131`, `offSpaceDist` 4.5 m.

### 3.16 Transition: the outlet, the race, getting back

**Variables:** NBA possessions: after a make 55 % (1.10 points), after a defensive rebound 34 % (1.15), after a turnover 8 % (1.31) (2025-26, every possession) [I11]; 67.4 % of steals become transition at 138 points per 100 [I11]; a break lasts about 4 to 5 s, one pass in 54 % [I11]; a numbers advantage made no significant difference in one study (398 breaks) [I11]; the outlet's timing **[gap]** [I11].
**Ratings:** Speed, Quickness (the race); Passing (the outlet's speed and length); IQ (how early the rebounder looks up).
**In/out:** who is ahead of the ball is a race (section 2.4); the outlet is a pass scored as any other, with a pass ahead to a man in front of every opponent (the fact `offDefAhead` already reads for defenders) [I11].
**Test:** possession starts and their points against the NBA's (at 15955a0: steals started 33 % of 5v5 possessions, 0.62 points after a defensive rebound [I11], what was wrong then); a break's length about 4 to 5 s.
**Code:** `transitionNow` `src/help.js:53-59`, `rimFirstScore` :80-100, `offDefAhead` `src/offdef.js:204-207`; no 8-second or over-and-back rule [I11].

### 3.17 Fouls and free throws

**Variables:** NBA 2024-25 about 37 fouls and 43 free throws a game, both teams; free throws 78.0 % [I10]; charges drawn 0.4 to 0.6 a game for the leaders [I10]; the rules on screens, charges and verticality (NBA Comments on the Rules) [I10].
**Ratings:** Free throw (release consistency); IQ (foul discipline); the bodies.
**In/out:** fouls judged from physics (already: closing speed, who moved in, set time, restricted area); every pair of bodies, not only the bound three [I10].
**Test:** foul and free-throw rates near the NBA's once fouls come on (CJ: "Fouls stay off until the bodies are right", DECISIONS 18 Dec); free throws near 78 % without a roll (ours 91 % with the roll [I10]).
**Code:** `judgeContact` `src/fouls.js:70`, `foulBodies()` :36-40 (only three bodies), `foulsOn` false `src/tuning.js:430`; a 2v2 game froze in the `ft` phase with fouls on (seed 6) [I10].

### 3.18 Fatigue

**Variables:** high-intensity running −16 % first to fourth quarter (10 pros, not significant); shooting under severe fatigue SMD 1.39, about 5 to 7 % in single studies (14 studies, 388 people) [I10].
**Ratings:** Stamina (bar size and refill, new, later [I8]).
**In/out:** today an empty bar cuts top speed 25 %, acceleration 30 %, jump 6 %, adds 0.1 s to the release, and multiplies the make chance by 0.83 [I10]. In the model every part acts on the body sheet; the make multiplier goes with the roll.
**Test:** shape checks; too few tired shots at 15955a0 to say anything (7 of 119) [I10].
**Code:** `src/fatigue.js`, `src/tuning.js:524-528`.

### 3.19 Nerve and the hot hand

**Variables:** the hot hand is small: +2.1 points on a free throw after a make, about 0 on NBA field goals once shot difficulty is counted (516,699 free throws, 2,074,501 field goals) [I12, Lantis and Nesson]; after makes players shoot more, from 0.57 ft further, against tighter defence (83,000 shots) [I12, Bocskocsky 2014]; choking: NBA free throws −3.11 points in the last 30 s of a tight game (over 2 million) [I12, Toma 2017], 5 to 10 points when trailing by 1 or 2 in the last seconds [I12, Cao 2011]; a clutch player who gets better: none found [I12]; under threat the last look at the rim 34 % shorter, the movement no slower (10 players) [I12, Wilson 2009]; rushed releases spread more (40 men) [I12].
**Ratings:** composure (IQ, bots only: a person's thumb is his own) [I12].
**In/out:** for bots only, and only behind sliders at 0: (A) a "heat check": recent makes raise a bot's belief in himself for a while, so he takes harder shots (no change to the body); (B) a bot's existing release spread widens with the stakes [I12]. People need nothing added. **CI7's point, taken:** B puts the score and the clock into the size of a draw that only bots make, which is close to the "never" list below (a clock or score term in a chance), so I no longer recommend building it; it stays here only for CJ to decide (Q12).
**Test:** at 15955a0 bot jump shots ran in streaks exactly as chance says (2,203 shots) and bots did not choke [I12]; with B on (only if CJ asks for it), a bot's late-and-close free throws about 3 points worse.
**Dice in disguise (never):** a make bonus after N makes, a clock, score or crowd term in a chance, a hidden form for the night, a composure meter that raises ratings [I12, I5].

---

## 4. The ratings and the badges

### 4.1 The set [I6, I8, my calls marked I7]

Every rating is 0 to 99, 75 competent, 99 the best measured, and is a body number with units. "Source" gives what 50 / 75 / 99 rest on; "authored" means a choice, not a fact. I6 and I8 differ in places; where they do, the row says which way I go and why.

| Group | Rating | The body number | 50 / 75 / 99 | Source | Status | Notes |
|---|---|---|---|---|---|---|
| Body (measured, not rated) | Height, Wingspan, Weight | m, m, kg; reach = 0.5 h + 0.79 W | as measured | combine [I4, I6] | have | acts through geometry and caps ratings (`docs/physical-limits.md`) |
| | Hand size | cm | as measured | combine; no draft difference [I6] | new, shown, **not priced** [I6, I8] | a catch area and palming; low priority |
| Movement | Speed | top speed m/s | 8.0 / 8.5 / 9.0 (today 7.0 at 75) | V0 8.56 m/s, pro basketball [CI7, Jiménez-Reyes 2018]; 50, 99 authored | have, **re-anchored** | rises as Quickness comes down (2.3); breaks may still get slower (Q11) |
| | Quickness | first push and braking; side slide; a small part of the start lag (Q3) | first push 6.3 / 7.0 / 7.7 m/s² (today 38 for the handler, 30 for the rest); lane agility 11.62 / 11.12 / 9.97 s as its face [I6]; slide **[gap]** | F0 6.98 N/kg [CI7, Jiménez-Reyes 2018]; radar [I3]; lane agility [I6]; 50, 99 authored | have, **re-cut**: read for every man, both ends; takes Perimeter defence's slide [I6] | I8 would split a Lateral quickness; I keep one until the sim shows the slide needs other men [I7] |
| | Vertical | take-off speed | today's | combine [I4] | have | one jump for shooting and defending [I4] |
| | Jump quickness | time to leave the floor and to go again | **[gap]** | none [I8] | new, later [I8] | needed for putbacks, tips, the fake's point of no return |
| | Strength | leg push share of body weight | today's | bench reps (weak) [I6] | have | |
| | Stamina | bar size and refill | **[gap]** | none per player [I8] | new, later | |
| Ball in hand | Ball handling | dribble deficit 12 / 7 / 3 %; where the ball is (height, side, time out of the hand); speed kept through moves | 75 from a handball proxy; 50, 99 authored [I6] | [I6] | have, **re-cut**: security folded in [I8] | a hand (3.4) then reaches a loose dribble and not a tight one |
| | Hands (inside Ball handling, Q4) | hands-ready time | 0.25 / 0.20 / 0.15 s | M170's numbers (CJ's) [CI7] | new | I8 keeps Hands apart (also catch width, securing in a crowd); I6 and CJ's M170 tie it to handles |
| Passing | Passing | ball speed 10.5 / 11.8 / 13.5 m/s and wind-up with it; aim lean if CJ allows (Q1) | 75 from one youth study; 50, 99 authored [I6] | [I6] | new | I8 splits Pass accuracy and Pass speed; I6 keeps one ("nothing says passers differ that way"); I keep one [I7] |
| Shooting | Three, Mid-range, Free throw | release-speed error per unit of timing error | 0.13 / 0.09 / 0.05 m/s | 50 and 99 from Slegers 2021; 75 authored [I6] | have, **new meaning** | replaces the log-odds make chance [I6] |
| | Release | catch to release | 0.75 / 0.60 / 0.40 s | 75, 99 a maker's blog (soft); 50 authored [I6] | new | a quicker man beats the closeout by physics [I4] |
| | Off-dribble, moving catch-and-shoot | as the shooting ratings, on the move | | | CJ decided the split (16 Dec) [I8] | build only after the set shot shows a gap [I8] |
| Finishing | Close (layup, floater, hook) | hand delivery wobble at the rim | **[gap]** | none [I6] | have, new meaning (M49, M50) | I8 would split layup and short touch: later |
| | Dunking | the same for dunks | **[gap]** | | have, new meaning | today it does nothing to a dunk [I1] |
| | Contact finishing | wobble added per unit of contact | **[gap]** | | new, later [I8] | |
| Defence | Hand speed | peak hand speed of a reach or swipe | 5.6 / 6.3 / 7.2 m/s | punch proxy; 50 authored [I6] | new, **only with M155** (a hand, not a clock) | priced now it is worth nothing, because the poke is a clock [I6] |
| | Block | Q6: dropped (the body decides) or kept as the jump's timing error | | | re-cut or dropped | its read time and thicker hand break the rules [I6, I8] |
| | Perimeter defence | merged: slide into Quickness; stick assist stays a person's control option, not a rating; contest multiplier removed | | | merged [I6]; I8 would keep an "on-ball" stance skill (hip-turn time, **[gap]**) | I go with I6 now; I8's stance skill can come back if the sim shows it [I7] |
| Rebounds | Box out | push and base when sealing | **[gap]** | none [I4] | new [I8], or into Strength if the sim shows the skill is small | Rebounding goes (Q5) |
| Later, when the game has them | Off hand, post moves, screening | | | | wait [I8] | |

**Count:** 19 ratings, or 20 if CJ keeps Block (Q6), plus the body's sizes, against 13 today plus 3 body inputs; I8 proposed 26 [I8]. The difference is my keeping Passing one rating, Hands inside Ball handling, Quickness one rating, and Perimeter defence merged.

**Not ratings, by layer [I8, I10]:** reading and choosing (anticipation, vision, shot IQ, help, decisions, composure) are **IQ** (22 parts, `docs/iq-spec.md`); how often he does a thing (shoot, drive, cut, gamble, crash, take charges) are **tendencies**, per player [I10]; temperament (consistency, clutch, leadership, ego) is **personality** or dropped; results (assists, steals, deflections, rebounds) are **stats**.

### 4.2 Every candidate from I8, compared (keep, merge, drop)

One line each, so CJ can compare them all. "I8" is I8's verdict; where mine differs, the last column says so.

| Candidate (other games' names) | I8's verdict | Mine, if different, and why |
|---|---|---|
| Height, wingspan, weight | body | |
| Standing reach | body, derived | |
| Hand size | body, new | shown, not priced [I6] |
| Body fat | drop | |
| Top speed | keep | |
| Acceleration | keep (Quickness) | |
| Lateral quickness | keep, split from Quickness | inside Quickness until the sim shows a need [I7] |
| Change of direction | merge into Quickness | |
| Balance | merge into Strength and weight | |
| Vertical | keep | |
| Jump quickness (second jump) | keep, new | later |
| Strength | keep | |
| Reaction time | keep, new | a small part of Quickness, the rest IQ (Q3) [I6: no real spread] |
| Stamina | keep, new | later |
| Natural fitness, recovery | merge into Stamina | |
| Durability, injury | drop for now | |
| Hustle | drop (choice and habit) | |
| Speed with the ball | merge into Ball handling | |
| Three-point, mid-range, free throw | keep | new body meaning (release consistency) |
| Shooting off the dribble, on the move | keep, split (CJ, 16 Dec) | after the set shot shows a gap |
| Shot range | merge into Three-point with a body limit | |
| Release quickness | keep, new | |
| Shot IQ | IQ | |
| Offensive and defensive consistency | drop | |
| Clutch, big games | drop | and I12: no clutch player shown |
| Layup | keep | as Close |
| Close shot, floater, hook | keep, split from layup | later |
| Dunk | keep one | |
| Contact finishing | keep, new | later |
| Posterizer, Rise Up | drop | |
| Acrobat, Layup Mixmaster | merge into Layup | |
| Putbacks | merge into Layup and Jump quickness | |
| Ball handling | keep | re-cut |
| Moves (crossover, spin, step-back) | merge into Ball handling | |
| Ball security | merge into Ball handling | |
| Off hand | keep, low priority | later |
| Post control | keep, later | |
| Shield, protect | merge into Strength and Ball handling | |
| Pass accuracy | keep, new | one Passing rating with speed [I6, I7] (Q1 decides whether it has an aim part) |
| Pass speed | keep, new | as above |
| Long passes | merge into Pass accuracy and speed | |
| Throw on the move, under pressure | merge into Pass accuracy | |
| Release time of a pass | merge into Passing | |
| Disguise, look-off | tendency / IQ | |
| Vision | IQ | |
| Dimer, Floor General | drop as written | |
| Alley-oop passing | merge into Pass accuracy | |
| Catching, hands | keep, new | inside Ball handling (Q4) |
| Perimeter defence | keep, re-cut (stance skill) | merged (I6); stance skill later if needed |
| Interior defence | merge (Block, Strength) | |
| Steal | keep, new (hand speed and reach) | as Hand speed, only with M155 [I6] |
| Interception | merge: Steal + Reaction + IQ anticipation | Hand speed + Quickness + IQ; a badge for the earlier start |
| Deflection, tip | stat | |
| Help defence IQ, pass perception | IQ | |
| Screen navigation | merge into Quickness, Strength, IQ | |
| Charges | stat; tendency | |
| Foul discipline | IQ | |
| Aggression | tendency | |
| Block | keep, re-cut | Q6 |
| Shot contest | merge into Block and Lateral quickness | the contest is the hand only [I4] |
| Rim protection | merge into Block | |
| Rebounding (offensive, defensive) | re-cut: none | Q5 |
| Box out | keep, new | |
| Rebound reach, timing | IQ; Jump quickness | |
| Offensive and defensive IQ, awareness, anticipation, decisions | IQ | |
| Composure | IQ / personality | |
| Concentration, flair, leadership, intangibles, personality | tendency, personality or drop | |
| Overall | derived (the build's cost) | |
| Potential | growth | |
| Versatility | drop | |
| Tendencies | tendencies | per player [I10] |

### 4.3 Badges [I8, I5, I7]

**What a badge is here:** a named, earned change to **one body number in one situation**, shown when it acts. The kinds: Earlier (a start time), Further (a reach), Faster (a speed or push), Shorter (a duration), Truer (a spread), Stronger (a force), Cheaper (a stamina cost) [I8]. Rules [I8 2.3]: never past the body's ceiling (an Interceptor can not start sooner than a human can see a cue); no two badges on one number in one situation; the same for bots and people; priced in the same budget as ratings.

**The thing the reports did not settle, and my answer [I7]:** an "Earlier" badge that moves a **read** only reaches bots, because a person reads with his own eyes and acts with his own thumb. That would be one thing for bots and another for people. So an Earlier badge must act on something the body does by itself for both: the automatic start of the hands (hands out to a pass, the hand at a loose ball, the hand into a lane once the body is near), or the body's start lag after the input (from press to the body moving). Q8 asks CJ. Badges that act on Further, Faster, Shorter, Truer, Stronger and Cheaper reach both alike.

**Which first:** none until wave 4 (section 6), and then only those whose number is in the sheet: Interceptor (Earlier hands toward a pass in the air near him), Glove (Further or Faster hand on a poke), Quick Trigger (Shorter release), Set and Fire (Truer release with feet set), Unpluckable (Shorter time the ball is out of the hand), Boxout Boss (Stronger seal). I8 lists all 53 of 2K27's with a physical version; about 48 can be written so [I8 2.4].

**Never [I5, I8, I12]:** badges as percentages (in 2KLab's tests a first-tier Interceptor counted about five times the arms [I5]), teammate auras, opponent debuffs, clock, score or crowd boosts, takeover meters, "nearly guarantees" and "immune", referee bias.

### 4.4 What changes from today, and in which order [I7]

1. **Wave 1, bodies:** Quickness and Speed read for every man (re-anchored together); the start lag per man (Q3); reach from the arm everywhere (pokes, grabs, catches); the 95 kg stand-in gone; one jump for shooting and defending.
2. **Wave 2, the ball and the hand:** Hand speed (with M155); Hands (with M169, M170); Release; the shooting ratings' new meaning (the roll goes); Close and Dunking as delivery wobble; Perimeter defence merged; Block per Q6; Rebounding per Q5.
3. **Wave 3, new skills and plays:** Passing; Box out; Jump quickness; screens, the fake, the step-back.
4. **Wave 4:** badges; Stamina; Contact finishing; off-dribble shooting; nerve for bots behind sliders.

Each new rating is priced by `tools/rating-value.js` as one side's build (I6 priced through global sliders; that is a proxy). Passing needs a 5v5 branch of `rating-value.js`: about 1.3 hours on 4 cores a rating at 200 games a step [I6]. I6 also found that Block, Perimeter defence and Strength are priced 25 to 40 % over their measured value, and that the doc table and the weights disagree: fix that before adding ratings [I6].

---

## 4b. How the odds are known before a play, and CJ's case worked through

### 4b.1 Three ways, and which serves what [I9]

I9 staged 20 5v5 games, stopped them at 1,389 passes, 1,589 dribbles and 378 jump shots, and compared three forecasts with what then happened:

| Way | What it is | How near (I9's test seeds) | Time | Fit for |
|---|---|---|---|---|
| **M1 closed form** | the race of section 2.4: the ball's time against each hand's time, as `icArrive`, `passClear`, `bounceDies` and `contestHere` do now | passes: ranks well (AUC 0.71) but its chance was wrong (said 66 % kept, really 90 %) because today's defenders start only after the release; contest read off by 0.13 on a 0-1 scale | 0.5 to 1.5 ms | bots' choices, what a person is shown |
| **M2 tables** | M1's margin turned into a chance by a curve fitted on staged plays of the game itself | passes Brier 0.079 to 0.084 against 0.087 for the base rate; dribble barely above the base rate | a few array reads | turning M1 into a chance |
| **M3 short runs** | the real game copied and played on from the moment | passes Brier 0.033, AUC 0.92; contest off by 0.05 | 150 to 280 ms each | tuning and fitting M2 offline only: it knows what the other bots will decide, which breaks "never told what it could not see"; the game's save also fails to restore some dribbles and 68 of 3,356 states (`offDefOpenThink` `src/offdef.js:253-255`) |

**The model's rule for odds [I7, on I9]:**
1. A bot weighs an option by M1, worked out **from the floor as he has seen it** (his lag, his IQ), turned into a chance by an M2 curve. The curve is refit whenever the bodies change (W1 changes all of them), from M3 runs offline. A hand-made ramp (as `meetPlan`'s `0.5 + safe/(2×MEET.sure)`, `src/teammate.js:106`) is not used [I9].
2. A person is shown **the thing, not a percentage** [I5]: the reach of each hand that could get to the lane, drawn from the same M1 function the bot uses. If a percentage is ever shown it must be the exact M2 number the bot would use, never rounded up (XCOM's "85 % that is really 95 %" [I5]). Whether a person sees the true floor or the floor a lag late is Q2.
3. For tuning, M3 runs over many seeds price each rating and badge, and check that M1 and the physics agree (section 7).
4. A dribble is decided in tenths of a second by both bodies' next moves, so nothing forecasts it well (AUC 0.61 at best). Show nothing for it [I9].
5. Real-world uncertainty for a pass race: Spearman (2018 as the game's code cites it; 2017 in I9; 10,875 Premier League passes, read through a summary) fitted a logistic with a spread of 0.45 s on the margin; ZBall's own fitted curve at 15955a0 had 0.76 s, wider because its defenders start late [I9]. In a game with no dice, the "chance" is only what a man who does not know the others' next choices can expect; the physics itself gives one answer [I7].

### 4b.2 CJ's case: a long pass against a short one, past a defender running at the lane

*Re-run after CI7 (fix 1): measured first push, and a running defender who keeps running through his reaction lag. The tables of the first version (first push 12 to 16 m/s², a defender who stood still through his lag) are withdrawn.*

**The question:** "a long pass has worse odds than a short pass, do we just trust our physics to do the job? how do you add in an opponent that is moving fast towards the passing lane with high ball handling vs low ball handlings, or even badges that intercept".

**Short answer [I7]:** yes, trust the physics, once the bodies are right. The ball's time grows with the pass, so a defender has more time to get there: a long pass is worse by itself. The ratings change how fast the ball goes and how soon it leaves (the passer), how soon the defender starts, how fast he gets there and how far his hand goes (the defender), and how soon the catcher's hands are ready (the catcher's handling). A badge changes one of those numbers. Nothing is rolled.

**How I worked it [run, section 10].** The race of section 2.4 in closed form, no engine: a chest pass from the passer to a receiver D metres away; one defender 3 m off the middle of the line, standing or already running at it at 3 m/s (he keeps running through his lag, then speeds up toward his best point); he can go for any point on the line. **Margin** = the defender's hand time to that point minus the ball's time there, at his best point: **positive means the pass gets by, by that many seconds; negative means his hand is there first.** Body numbers:

- **Passers** [I6's anchors]: 50 = 10.5 m/s, wind-up 0.10 s; 75 = 11.8 m/s, 0.07 s; 99 = 13.5 m/s, 0.05 s. (The wind-ups are authored.)
- **Defenders, measured bodies** (2.3 point 2; CI7 from Jiménez-Reyes 2018 and Cabarkapa 2024): 50 = first push 6.3 m/s², top speed 8.0 m/s, wingspan 1.95 m; 75 = 7.0, 8.5, 2.05; 99 = 7.7, 9.0, 2.20. Reach sideways 0.475 × wingspan; the hand takes 0.12 s to reach out (I2's guess); a plain reader starts 0.25 s after the passer starts his wind-up (a key-press reaction [I10], which favours the defender: a whole body starts later [CI7]).
- **"Interceptor" badge:** the same 99 defender starting 0.10 s sooner (an "Earlier" badge; Q8 decides what exactly it moves).
- **A reader:** a defender who reads the passer's shoulders and starts before the release. Experts read a throw above chance about 400 ms before it [I2 S15]; the size for a basketball pass is **[gap]**, so I show 0.10 s, and 0.25 s (he starts as the wind-up begins), as illustrations.

**Table A: a defender 3 m off the line, already running at it at 3 m/s.** Margin in seconds (+ = the pass gets by).

| Pass | 75 passer vs 50 defender | vs 75 defender | vs 99 defender | vs 99 + Interceptor | 50 passer vs 99 | 99 passer vs 99 |
|---|---|---|---|---|---|---|
| 4 m | +0.47 | +0.45 | +0.42 | +0.39 | +0.37 | +0.47 |
| 8 m | +0.30 | +0.28 | +0.26 | +0.22 | +0.18 | +0.32 |
| 12 m | +0.13 | +0.11 | +0.09 | +0.05 | −0.01 | +0.18 |
| 16 m | −0.04 | −0.06 | −0.08 | −0.12 | −0.20 | +0.03 |

**Table A0: the same defender standing still 3 m off.**

| Pass | 75 passer vs 50 defender | vs 75 | vs 99 | vs 99 + Interceptor |
|---|---|---|---|---|
| 4 m | +0.99 | +0.93 | +0.87 | +0.77 |
| 8 m | +0.82 | +0.76 | +0.70 | +0.60 |
| 12 m | +0.65 | +0.59 | +0.53 | +0.43 |
| 16 m | +0.48 | +0.42 | +0.36 | +0.26 |

**Table B: a defender running at 3 m/s who has read the passer** (starts earlier than a plain reader by the amount shown).

| Pass | 99 defender, read 0.10 s: 50 passer | 75 passer | 99 passer | read 0.25 s: 50 passer | 75 passer | 99 passer | 50 defender, read 0.25 s, 75 passer |
|---|---|---|---|---|---|---|---|
| 4 m | +0.33 | +0.39 | +0.43 | +0.26 | +0.32 | +0.37 | +0.37 |
| 8 m | +0.14 | +0.22 | +0.29 | +0.07 | +0.15 | +0.22 | +0.21 |
| 12 m | −0.06 | +0.05 | +0.14 | −0.12 | −0.02 | +0.07 | +0.04 |
| 16 m | −0.25 | −0.12 | −0.01 | −0.31 | −0.19 | −0.07 | −0.13 |

**Table C: how far off the line a standing defender can be and still get a hand there first** (75 passer, metres).

| Pass | 50 defender | 75 | 99 | 99 + Interceptor |
|---|---|---|---|---|
| 8 m | 0.93 | 0.98 | 1.05 | 1.12 |
| 12 m | 1.06 | 1.12 | 1.21 | 1.40 |
| 16 m | 1.36 | 1.45 | 1.58 | 1.88 |
| 20 m | 1.80 | 1.95 | 2.13 | 2.55 |

**What it says [run, I7; checked against CI7's own re-run, which matches Table A]:**
1. **A long pass is worse, by physics alone.** Each extra 4 m costs the passer about 0.17 s of margin against every defender here. I9 found 0.16 s per 4 m with the game's own defenders [I9]: the same shape.
2. **Being on the move, and reading early, count for more than the rating range** (changed after CI7). For a defender standing 3 m off, the whole range from a 50 to a 99 defender is worth 0.12 s, and a read 0.10 s early about 0.10 s: about equal. For one already running at the lane, the run does most of the work: the rating range is worth about 0.05 s, a 0.10 s read about 0.04 s, and a read from the start of the wind-up about 0.11 s. A 50 defender who reads that early beats a 99 who does not: at 12 m against a 75 passer, the pass beats the plain 99 by 0.09 s and the 50 who reads from the wind-up by only 0.04 s, and a 99 who reads that early gets there first (−0.02 s). (CI7's re-run used a 0.30 s read and found about 0.13 s; I cap a read at the start of the wind-up, 0.25 s.) This matches the world: the defenders who intercept are the ones already going (I2: "a real defender standing more than about a metre off the line of a 10 m pass can't get a hand on it unless he read it early"). So the model must let a defender start before the release (3.3); at 15955a0 the chase starts at the release (`src/five.js:251-273`), so I9 found an Interceptor badge "has nothing in the game to change yet".
3. **The passer's rating matters as much as the defender's, or more.** From a 50 to a 99 passer gains about 0.10 s at 4 m to 0.23 s at 16 m against the same running 99 defender: a faster ball matters more the longer the pass. I6 measured the same in the game: 13 to 15 m/s passes gave +0.12 points a possession in 5v5 [I6].
4. **An Interceptor badge** (0.10 s sooner) is worth about 0.10 s on a standing defender and 0.03 to 0.04 s on one already running; on a standing defender it adds 0.07 m of reach at 8 m and 0.42 m at 20 m. Noticeable on long passes, small on short ones, never a percentage.
5. **Hand speed** (the defender's "steal" rating as I6 defines it) moves the hand's 0.12 s by about ±0.015 s between 5.6 and 7.2 m/s (my arithmetic, time scaled by speed): small in a lane, where getting there is most of the race. It matters on the dribble (3.4), not here.
6. **"High ball handling vs low"**, read for the catcher [I7]: the catcher's Hands decides whether a fast, short pass is fumbled. A pass arrives at wind-up + distance ÷ speed after the passer starts. Against hands ready at 0.25 / 0.20 / 0.15 s (Hands 50 / 75 / 99, M170's numbers: fix 3 after CI7), a 99 passer's ball (13.5 m/s, 0.05 s) is there too soon for a 50-hands catcher inside about 2.7 m, a 75-hands catcher inside 2.0 m and a 99-hands catcher inside 1.35 m; a 50 passer's ball (10.5 m/s, 0.10 s) only inside 1.6, 1.05 and 0.5 m [my arithmetic]. So a hard passer is a risk to a poor catcher close in, which is real basketball, and no dice.
7. **The game's own defenders today** (I9's table, defAccel 30, grab 0.75 m, the default build): margin −0.05 s at 12 m and −0.21 s at 16 m against a 75 passer at 13 m/s, so today's default defender gets long passes that a measured 99 body does not, **if** he started at the release, which he does not. Two errors pull against each other [I2, I9].
8. **To a chance:** with Spearman's real-world spread (0.45 s), a margin of +0.15 s is about 65 % kept and −0.15 s about 35 %; with ZBall's own 15955a0 curve (1/(1+e^−(2.18 + 2.37·margin))) the same margins read 93 % and 86 % [I9's fitted curve; my arithmetic from its formula]. Which curve the bots use is not chosen: it is fitted again on the game once wave 1 is in (4b.1).

**Not in this race:** a jump or a lunge for the ball, a ball over the hands (a lob), drag, a body in the path (the ball bounces off it, `fiveBounce`), a second defender, the defender's choice of where to stand before the pass (IQ). M3 short runs check all of these together (W2).

---

## 5. The architecture

### 5.1 Three ways, with their cost

| | **A. A library inside the game (`src/`)** | **B. A separate model fed by the game's state (as the fast court, `tools/court/`)** | **C. A calculator only for bots and tuning** |
|---|---|---|---|
| What | body sheets and the race and meeting functions as plain modules in `src/`, loaded in the order `src/boot.js` lists; the resolvers in `defender.js`, `passing.js`, `shooting.js`, `finishing.js` call them | a model of its own (in `tools/court/`, Python today: `court.py`, `judge.py`, `learn.py`) fed snapshots of the game | the same functions as A but used only by bots and offline tools; the game's own resolvers stay as they are |
| Same game in browser and Node | yes, by construction: `sim/context.js` runs the same `src/` files unchanged and seeded ("the headless game is the browser game", its header) [code] | no: two models to keep in step; any drift is a second game | bots read one model and the game plays another; I9 showed what that costs (a margin that says "caught" while 90 % are kept) |
| Speed | M1 0.5 to 1.5 ms a read [I9]: ten men every frame fits | fast for long batches; no help at the moment of choice | as A |
| Keeps the rules | yes: one function decides and explains | only if it is a faithful copy | no: a forecast that is not the game breaks "the same input gives the same result" for the person reading it |
| Cost | the largest change to `src/`; must not break the regression baseline (`npm run check:node`) without a decision | a port and a checker; doubles every later change | cheapest, but leaves the dice and the clocks in the game |

**Recommendation [I7]: A**, with the tuning tools of C built on the **same functions** (imported by Node tools through `sim/context.js`), and B used only to run many games fast once it can call the same functions or is checked against them. One body sheet, one race function, one meeting function, used by the game, the bots, the display and the tuning tools.

### 5.2 Modules (A) [I7]

- `src/bodysheet.js`: builds a man's sheet from his kit (ratings, body, fatigue); every number with its source comment and its scale slider. No other file reads a rating key for a body number.
- `src/race.js`: time-to-contact on the sprint curve (generalises `icArrive`), the hand's reach in time, the margin of a ball's path against each man; pure functions of (sheet, state, what he has seen).
- `src/meet.js`: a hand's path against the ball's path step by step (generalises `defBlockModel`, M128's `dunkMeet`, M158's `looseMeet`); a contact's palm angle and push.
- `src/release.js`: a release from timing and consistency (shots, passes), the contest's lean, real flight handed to the physics.
- `src/sight.js`: what each man has seen and when (the floor a lag ago; a cone if Q7 says so); the cues before the ball (wind-up, a shot's dip, a fake) as poses over time. Bots read only through this.
- `src/odds.js`: M2 curves (data files fitted offline) that turn a margin into a chance.
- Each resolver writes one plain log line per contest (section 1, point 5).

### 5.3 Staying one game in the browser and Node

- No `Math.random` in any of these modules; the bot's timing draw stays where it is (`src/bot.js`), named in the log [I1, I7].
- Seeded headless games replay exactly (`sim/context.js:76`) [I1]; the bug log keeps the browser's draws (`src/buglog.js:81`). Every new module must pass a replay check: the same seed gives the same log, browser and Node.
- The save (`bugCapture`/`bugRestore`, `src/bugstate.js`) must carry every new piece of state (sheets, what each man has seen), or M3 and replays drift; I9 found it already misses dribble state and loses player identity in `offDefOpenThink` [I9].

### 5.4 What a person sees before he acts [I5, I7]

- **Passing:** when he holds a pass, the receivers' lanes, each with the reach of the hands that could get there (rings or a shaded wedge from M1), drawn from what his man can see (Q2). No percentage by default (Q9).
- **Shooting:** the meter as now, its green shrinking with the contest live (already, `greenWindow`); after the shot, one line: "hand 0.4 m from the ball, 0.15 s late, released 3 cm/s short".
- **After any contest:** the log line in words (section 1, point 5), and on request a replay drawing of the two paths.
- **Never:** a number that is not the one the game plays; a sight a person's eyes would not have (2K's "See the Future" [I5]).

---

## 6. The work, cut for a swarm

### 6.1 How the swarm works [I7]

- **Which game (CI7 fix 3):** the swarm starts from main as the Mediator hands it at the start of wave 0, not from 15955a0. M159 is in; if M161, M169 or M170 are not yet built by then, the Mediator builds them from `mediator/TASKS.md` first (W5 builds on M169/M170, never beside them). The judge (W0) runs once on that main, and those numbers, not the reports' counts, are the "before".
- **Who merges (CI7 fix 2):** one integrator, the Mediator or a merge step it runs, takes each package's work into main, runs the judge on the merged game, and only then opens the next wave. **Each wave starts from main plus every earlier wave**; packages inside one wave start from the same main.
- **Change only the named functions.** A package changes only the files and functions its row in 6.2 names. Any other change, even one line, it lists in its report with the reason, and the integrator decides. Files shared inside a wave: `src/defender.js` (W4 `stepPoke`, W7 `defContestModel`, W8 block and `defDeflect`) and `src/bot.js` (W4 `reachIn`, W9 finish choices, W10 `rebound()`; W11 move choice in wave 3). The integrator merges these by function, W4 first.
- **Each package is one chat**, on its own fresh copy of main, with this brief, the eleven reports and the rules ("The rules for every subagent" in `ZBall-I-briefs.md`). It writes only the files its package names, and a short report: what it built, the tests and their numbers, what it did not do.
- **Nobody to ask:** where a package meets a choice that is CJ's (section 8), it builds the recommended option behind a slider or switch, defaulting to the recommendation, and says so. Where it meets a number with no source, it uses the brief's authored value as a slider and marks it **[gap]** in the code comment.
- **No package changes game feel without a check:** every package runs the judge (W0) before and after, on the same seeds, and reports the change. A package that moves a "must stay good" number (7.2) past its band stops and reports, it does not tune it back.
- **Every package's tests run headless** (`sim/context.js`) and once in the browser for a replay check (5.3).
- **Cross-checks:** each package names one other package whose output it checks (6.4). A check is a read of the other's code and a run of its tests on a fresh copy, written as a short note: holds, holds with a warning, does not hold.

### 6.2 The packages

| # | Package | Wave | Needs | Writes (only) | Must not touch |
|---|---|---|---|---|---|
| W0 | **The judge**: one headless harness that plays a fixed set of games (5v5 and 2v2, seeds fixed, IQ 100 and 40) and prints every number of section 7 with its world band; plus the staged scenes (lane race, blow-by, poke, closeout, block, fake, catch) as scripts | 0 | nothing | `tools/judge-i7/` | anything in `src/` |
| W1 | **Body sheets**: `src/bodysheet.js`; every man's Go, Slide, Reach, Push, start lag from his ratings; every global body slider read in play replaced by sheet × scale (2.3) | 1 | W0 | `src/bodysheet.js`; the reading lines in `defender.js`, `help.js`, `teammate.js`, `offdef.js`, `intercept.js`, `five.js`, `contact.js`, `movereal.js`, `stance.js`, `player.js`; `src/ratings.js` anchors for Speed and Quickness; `tuning.js` scales | the ball, shots, passes, IQ |
| W2 | **The race library and odds**: `src/race.js` (sprint curve, hand time, margins) and `src/odds.js`; M3 short-run tool that fits M2 curves offline; the save fixes I9 found | 1 | W1 (curve shape) | `src/race.js`, `src/odds.js`, `tools/odds-fit/`, `src/bugstate.js` fixes | resolvers' outcomes |
| W3 | **Sight**: `src/sight.js`; every bot reads the floor through his own lag (no less than a human floor); attackers off the ball no longer read live positions; cues before the ball (wind-up, shot start, a fake) as seen poses; optional view cone behind a switch (Q7) | 1 | W1 | `src/sight.js`; reads in `offball.js`, `offdef.js`, `bot.js`, `five.js`, `defender.js` (`ctl.pending`) | bodies, outcomes |
| W4 | **The hand on the dribble** (M155): poke as a moving hand with Hand speed and reach; Ball handling sets where the ball is and for how long; the bot's 0.12 s swipe and the person's equivalent made one | 2 | W1, W2 | `src/defender.js` `stepPoke`, `src/bot.js` `reachIn`, `src/stance.js`, `src/dribble.js` (dribble geometry) | passing, shots |
| W5 | **Pass and catch**: Passing (speed, wind-up, kinds); M169/M170 extended by ball speed; the grace window replaced by the hand; grab and catch radii from the arm; aim lean behind Q1's switch | 2 | W1, W2; M169/M170 as built | `src/passing.js`, `src/teammate.js` catch, `src/handling.js` catch, `src/rules.js` `rulesDefSecure`, `src/help.js` `helpSecure`, `src/five.js` `fiveTake` | the lane chase (W6) |
| W6 | **The lane**: defenders may go for a pass before the release from what they have seen (W3); the hand into the lane; catch or tip rule (Q10); bots' pass reads by M1 + M2 | 2 | W2, W3, W5 | `src/five.js` chase, `src/intercept.js`, `src/offdef.js` lane spot, `src/teammate.js` `meetPlan` chance | catching |
| W7 | **The shot without a roll**: release from timing and consistency; contest as a hand only (lean + error + visible green); one jump for shooting and defending; release heights to the body; free throws the same; Release rating; fatigue as body parts | 2 | W1 | `src/shooting.js`, `src/shotmodel.js`, `src/defender.js` `defContestModel`, `src/players.js` `kitVertical`, `src/fatigue.js` shot part | blocks (W8) |
| W8 | **Block, goaltending, palm**: Block per Q6; palm from the contact; goaltending rule; tips | 2 | W7 | `src/defender.js` block and `defDeflect`, `src/rules.js` (a goaltending check) | the shot's release |
| W9 | **Finishing by the hand**: layup by a hand path like the dunk; Close and Dunking as delivery wobble; oops for bots; the oop roll gone; contact finishing later | 2 | W1, W8 | `src/finishing.js`, `src/oop.js`, `src/bot.js` finish choices | the jump shot |
| W10 | **Rebounds**: Rebounding per Q5; `reboundAssist` gone or re-cut; every man's jump by the race; Box out; the 2v2 crash coin replaced by the 5v5 score | 2 | W1, W2 | `src/reach.js`, `src/help.js` `ballJumpNow`, `src/contact.js` box-out, `src/bot.js` `rebound()` | shots |
| W11 | **Moves and the fake**: step-back and a real spin as moves; bots choose moves to beat a man; the pump fake with fixed commit thresholds | 3 | W1, W3, W7 | `src/stance.js` moves, `src/bot.js` move choice, `src/shooting.js` shot start taken back, `src/defender.js` commit | the poke |
| W12 | **Screens and hand-offs**: a bot option to stand still in a defender's path; over, under, switch as choices; switch weights checked; the hand-off as a short pass | 3 | W1, W3, W5 | `src/offball.js`, `src/offdef.js`, `src/teammate.js`, `src/passing.js` (hand-off) | fouls |
| W13 | **Transition**: the outlet look (IQ lag), the pass ahead; the 8 s rule behind a switch | 3 | W5, W6 | `src/bot.js` rebounder's choice, `src/rules.js` 8 s | |
| W14 | **Fouls for all ten**: every pair of bodies judged; the free-throw freeze traced | 3 | W1, W7 | `src/fouls.js`, `src/rules.js` free throws | `foulsOn` default (CJ's) |
| W15 | **Ratings and pricing**: the set of 4.1 in `src/ratings.js`; 5v5 branch of `tools/rating-value.js`; the pricing mismatch I6 found fixed; each rating's 50/75/99 face | 3 | W1, W4, W5, W7 | `src/ratings.js`, `tools/rating-value.js`, `docs/rating-budget.md` | play code |
| W16 | **Badges**: the framework (one number, one situation, ceilings, no stacking, priced), the first six (4.3) | 4 | W15 and the packages owning their numbers | `src/badges.js`, the one reading line per badge | ratings' meanings |
| W17 | **The head extras**: bots' heat check and nerve behind sliders at 0 (I12 A, B); per-player off-ball tendencies (I10) | 4 | W3, W7 | `src/botiq.js`, `src/botprofiles.js`, `src/offball.js` weights | bodies |

### 6.3 The order

```
W0 ──► W1 ──► W2 ──► W4, W5 ──► W6 ──► W13
        │      └────► W10
        ├──► W3 ──► W6, W11, W12
        └──► W7 ──► W8 ──► W9
                 └──► W11, W14
W4, W5, W7 ──► W15 ──► W16
W3, W7 ──► W17
```

- **Wave 0:** W0 alone (a day's work; everything is judged by it).
- **Wave 1:** W1 first; then W2 and W3 side by side, and W7 may start beside them (it needs only W1's jump and release height).
- **Wave 2:** W4, W5, W7 (if not started), W8, W10 side by side; W6 and W9 after their needs.
- **Wave 3:** W11, W12, W13, W14, W15.
- **Wave 4:** W16, W17.
- **Between waves**, the Mediator shows CJ a game in the browser (7.3). Wave 1 changes how every man moves; it must be seen before anything is built on it.

### 6.4 What one agent must check of another's

| Checker | Checks | What exactly |
|---|---|---|
| W2 | W1 | the sheet's first push and top speed sit inside the measured F0/V0 bands (6.3 to 7.7 m/s², 8.0 to 9.0 m/s) and a standing man covers 2.7 to 3.0 m in his first second; combine times are compared only if a moving start is modelled (CI7); no global body slider left in play (grep list) |
| W3 | W2 | `race.js` from a bot's seen floor equals the true-floor result when the lag is 0 |
| W6 | W5 | a pass is never caught before hands are ready; grab radius follows wingspan |
| W5 | W6 | a defender never touches a pass his body could not reach by the race function (M3 against M1) |
| W8 | W7 | no `Math.random` left in the shot path (grep and a replay of two seeds) |
| W7 | W8 | blocks happen only on a hand-ball meeting; goaltending called on a staged falling ball |
| W9 | W4 | the poke never lands without a hand meeting the ball (log); a tight dribble is safe in the staged scene |
| W10 | W9 | no make roll in layups or oops |
| W15 | every wave-2 package | each new rating moves its own body number and its own measure in the sim, and nothing else (I8's test) |
| W0 | everyone | the judge's numbers before and after, on the same seeds |

---

## 7. How it is judged

### 7.1 Numbers from the world each interaction must come near

"Then" is 15955a0, what was wrong then, not a target (Mediator, point 1). A band is a judgement of how near is near enough for a 10-minute game's noise [I7]; the swarm reports the number and its spread over seeds, and the Mediator decides.

| Interaction | World number | Source | Then (15955a0) | Band [I7] |
|---|---|---|---|---|
| Sprint | first push 6.3 to 7.7 m/s², top speed 8.0 to 9.0 m/s; from standing 2.7 to 3.0 m in the first second (combine 3/4-court times start on the move, so they are not a standing target) | [CI7, Jiménez-Reyes 2018; I3] | 6.4 m in the first second [run] | inside the measured bands |
| Catch against ball speed | 97.5 % at 11 m/s, 74.2 % at 16.7 m/s | [I2 S7] | every ball in 0.65 m caught | staged: falls with speed; size **[gap]** for basketball |
| Passes stolen | about 2 to 3 % of passes | [I2, arithmetic on S4, S5] | 3.4 %, long passes the safest | 2 to 4 %, and rising with length in staged lanes |
| Lane crowding | 0.6 % turned over empty, 2.3 % crowded (passes into a shot) | [I2 S6] | not measured | the crowded rate about 3 to 5 times the empty one |
| Lost-ball turnovers | about 3.5 per 100 possessions | [I3, with a guessed pace] | 28 to 34 | under 7 |
| All turnovers | about 14 % of possessions (14.3 a team a game, pace 98.8) | [I2 S5, I3] | 37 to 45 % [I3]; 44 % [I6] | 12 to 18 % |
| Steals start possessions | 8 % after any turnover | [I11] | 33 % after steals | under 12 % |
| Threes made | 36.0 % | [I4] | 55 % (5v5), 75 % (2v2) | 33 to 40 % |
| Threes by defender distance | 29.3 / 29.4 / 34.6 / 38.6 % (0-2, 2-4, 4-6, 6+ ft) | [I4] | 41 / 50 / 66 % (2-4, 4-6, 6+) | open to tight about 9 points (±4) |
| Release height | 1.35 to 1.47 × height on threes | [I4] | 1.76 × | inside the measured range |
| Blocks | about 5.5 % of shots, over 55 % within 5 ft, blocked dunks very rare | [I4] | 11 % / 15.6 %, 33 of 46 on dunks | 4 to 7 %, dunks a small share |
| Dunks | 6.1 % of FGA | [I4] | 43 % (5v5) | **[gap]** for a band: a shape check (far fewer) until the cause is known |
| At the rim | about 62 % within 6 ft; 0-3 ft 69.6 % | [I4] | layups 43 % (5v5) | 55 to 70 % |
| Offensive rebounds | 25.2 %; 35 to 38 % near the rim, 17 to 21 % mid, 25 % threes | [I4] | 33 % (5v5), 18 % (2v2) | 22 to 30 % |
| Rebounds taken low | "almost all" below 8 ft | [I4] | 64 % above 8 ft | most below |
| Possessions after a defensive rebound | 1.15 points, 11.1 s | [I11] | 0.62 points | 0.95 to 1.25 |
| Break off a steal | 1.31 points after any turnover; 138 per 100 off steals in transition | [I11] | 1.61 points inside 8 s | keep the shape (break worth more than the average) |
| Free throws | 78.0 %; −3 points in the last 30 s of tight games | [I10, I12] | 91 % (rolled) | 74 to 82 % |
| Fouls (once on) | about 37 fouls, 43 free throws a game both teams | [I10] | off | a shape check per 48 minutes |
| Switches | big onto handler on 8 to 10 % of ball screens | [I10] | 1.8 trades of men a possession, no screens | far fewer, tied to screens |
| Bots off the ball | read the floor no sooner than a person (0.25 to 0.31 s) | [I10] | 0 s (attackers), 0.09 s (defenders) | never under the human floor |
| Hot hand, choking | jump shots streak as chance says; FTs about −3 late and close if nerve is on | [I12] | as chance; no choking | as chance; nerve only with its slider |

### 7.2 Games that must stay good

The judge (W0) prints these for every package, before and after, same seeds:

- **Points a possession** (NBA about 1.14 [I4, unchecked there]; ours 0.97 in 5v5, 1.13 in 2v2 then [I4]).
- **Turnovers and steals a possession**, and **how possessions start** (7.1).
- **The shot mix:** threes, mid-range, layups, dunks, as shares; NBA dunks 6 % [I4].
- **Pace:** possessions a 10-minute game (77 to 80 in 5v5 then [I1]).
- **Game length in wall time** (5v5 about 40 to 115 s headless): no package may make a game much slower to run (M1 and M2 cost well under a millisecond a read [I9]).
- **Same seed, same game:** a replay check on two seeds, browser and Node.
- **Every rating does something:** each one moves its own body number and its own measure in the sim (I8's test; I1's list of ratings that do nothing today: Free throws, Dunking, the bots' half of Perimeter defence, Rebounding off the ball, Quickness on defence).

### 7.3 What CJ looks at [I7]

Counting can't show how something looks or feels. After each wave, the Mediator gives CJ one short thing to watch, with a plain question:

- **After wave 1:** a 5v5 Watch game and a 1v1 against a bot. "Do the men start, stop and turn like people now? Is anyone too quick or too slow to get going?"
- **After wave 2:** passing into a lane, and shooting over a hand. "When a pass is picked off, can you see why? When you miss, can you see whether it was your timing or his hand?"
- **After wave 3:** a screen and a fake. "Does the defender get caught on the screen, and bite on the fake, the way you'd expect from him?"
- **After wave 4:** a badge in play. "Can you tell when the Interceptor badge acts?"

---

## 8. The questions only CJ can answer

Most important first. Each: the options, and my recommendation. The swarm builds the recommendation behind a switch until he answers.

1. **Can a pass go off its aim?** (a) No, every pass goes where aimed, Passing is only speed and release; (b) yes, a fixed lean set by rating and situation, the same every time, that you can see; (c) yes, a random wobble. **Recommend (b):** it gives passing its precision without dice, and a wide pass can only go loose where nobody reaches (the ball is still lost through a player's action, or not at all).
2. **What does a person see before passing, and from whose eyes?** (a) nothing; (b) the reach of the hands near each lane, from the floor as his man sees it (a lag late, the same as a bot); (c) the same from the true floor; (d) a percentage. **Recommend (b):** the thing, not a number, and the same view a bot gets, so it stays one game.
3. **Is reaction a rating or part of the head?** (a) a Reaction rating of its own (I8); (b) a small body part inside Quickness (17 to 19 ms from worst to best among men, the measured spread [CI7]; 50 ms was the women's) with the reading part in IQ; (c) the same for every man, reading in IQ (I6). **Recommend (b):** "a rating sets how soon and how fast" holds, without pricing a rating whose real spread is small.
4. **Hands: inside Ball handling, or its own rating?** (a) inside, as you said for M170; (b) its own (catching and dribbling differ in real bigs). **Recommend (a) now**, split later only if bigs fumble more in the sim than real bigs do.
5. **Rebounding: drop it, or give it a body?** (a) drop: reading the miss (IQ), getting there, Box out and Hands decide; (b) keep it as something a body does (second-jump time). **Recommend (a)**, with Box out and Jump quickness added.
6. **Block: keep its read time and thicker hand?** (a) drop both: height, reach, vertical and when he jumps decide; (b) keep the read and quick rise, drop the thicker hand; (c) keep as is. **Recommend (a)**, with Block kept only if you want it as the jump's timing spread for bots. Note (CI7): (b)'s read time acts only for bots, since a person's jump is his own thumb.
7. **Do bots see only what is in front of them?** (a) yes, a view cone, and the same for a person's man where the game moves him automatically; (b) no cone, only the human lag. **Recommend (b) first**, (a) after watching: a cone makes bots worse where people see the whole screen.
8. **What may an "Earlier" badge move?** (a) only reads (bots only); (b) the body's own automatic starts (hands out to a pass, the hand at a loose ball) and the body's lag after an input, for people and bots alike. **Recommend (b).**
9. **Show a percentage anywhere?** (a) never; (b) only after the play, in the log; (c) before, beside the lane. **Recommend (b).**
10. **A hand that reaches a pass: catch it or tip it?** (a) by the hand's speed and how square it meets the ball (a rule to set, no source); (b) always caught; (c) always tipped. **Recommend (a)**, with the rule's numbers as sliders marked unsourced.
11. **Speed and Quickness re-anchored: what may change in feel?** (a) let breaks get slower if the bodies say so; (b) raise top speed so sprints stay as fast as today. **Recommend (b), within the measured bodies:** top speed goes up to 8.0 to 9.0 m/s, as the measured V0 says (8.56 m/s), but the first push comes down from 30 to 38 m/s² to about 7, so a man gets going far later. **Breaks may still get slower**, and that is what you watch after wave 1; if they feel wrong, the answer is a source for a faster curve, not a faster body without one (changed after CI7).
12. **Nerve and the heat check for bots:** (a) leave out; (b) build behind sliders at 0 to watch; (c) on. **Recommend (a)** (changed after CI7): nerve option B (3.19) makes the score and clock size a draw only bots make, which is a clock term in disguise. The heat check alone (a bot's belief, no body change) could come later if you want it.

---

## 9. What is left without a source, and how much the brief leans on it

| Gap | Where it is used | How much the brief leans on it [I7] |
|---|---|---|
| **The slide curve, and how the sprint curve spreads from a 50 to a 99** (the mean is now sourced: F0 6.98 N/kg, V0 8.56 m/s, Jiménez-Reyes 2018, via CI7) | every race | **Moderately.** The 75 body is measured; the 50 and 99 ends (±10 %) and all of the slide are authored |
| How early a basketball defender reads a pass (ms) | the lane, the Interceptor badge | **Heavily** for CJ's case: for a running defender a read from the wind-up is worth about twice the whole rating range (4b.2). Handball's 400 ms is the nearest |
| Pass speed by kind; adult pass speed at all (one youth study) | Passing | Moderately: Passing's 50 and 99 are authored |
| Pass aim error against distance and pressure | Q1 | Only if CJ picks (b) |
| A basketball swipe's hand speed (boxers' punches used) | Hand speed, the poke | Moderately: the poke's size, not its shape |
| Fumble rate against arrival time | Hands | Lightly: the rule is CJ's (M170) |
| Slide speed | Quickness | Moderately |
| Release time from a measured study (a maker's blog only) | Release | Moderately |
| Release consistency at 75 (between Slegers' worst and best) | shooting | Lightly |
| Layup and dunk delivery wobble | Close, Dunking | Moderately |
| Second jump time | Jump quickness | Lightly (later) |
| Push forces, box-out effect | Strength, Box out | Lightly |
| Time lost over or under a screen; help timing; spacing distances; field of view | screens, off the ball | Lightly (wave 3, choices) |
| Steal and deflection rates by pass length and kind | the lane's test | The test only |
| Catch or tip by hand speed | Q10 | Lightly |
| Space a step-back makes; a spin's time | moves | Lightly |
| Alley-oop make rates; goaltending frequency | finishing | The test only |
| Nerve in milliseconds | bots' nerve | Only behind a slider at 0 |
| Every rating's 50 anchor, and the 99 of Passing, Hands, Ball handling | ratings | Moderately: the faces of the ratings, not the model |

### 9b. Where the reports disagree, and which way the brief goes

| On | Says | Says | The brief, and why |
|---|---|---|---|
| Do bots hold L2 (Perimeter defence's slide and pull)? | I1: only with the study option `l2Stance` | I6: bots hold L2 through the same input | **I1** [code: `src/bot.js:256,1445`; `src/defender.js:489`] |
| Are the shooting ratings already body-shaped? | I8: "a timing window and an aim spread" | I1, I4, I9, I12: a make roll | **I1 and the rest** [code: `shotStats` true, `src/tuning.js:177`; roll `src/shooting.js:270`] |
| A Reaction rating? | I8: keep, new | I6: no real spread; I10: elite about 50 ms quicker (women; 17 to 19 ms among men, CI7); I3: 100 to 150 ms between skill levels (with reading and a step) | a small body part in Quickness, reading in IQ (Q3) [I7] |
| How far today's acceleration is from a body | I2, I3, the game's doc: four to five times | my first version, from combine times: about 1.5 to 3 times | **I2, I3** (settled after CI7): combine times start on the move; the measured first push is about 7 m/s² [Jiménez-Reyes 2018] |
| One Passing rating or two | I8: Pass accuracy and Pass speed | I6: one | one [I6, I7] |
| Hands apart or in Ball handling | I8: apart | I6 and CJ's M170: in handling | in handling now (Q4) |
| Lateral quickness | I8: split | I6: Perimeter's slide into Quickness | one Quickness until the sim shows a need [I7] |
| Pump fake's read | the plan in `mediator/TASKS.md:326-334`: "a chance of being wrong" | I11: a fixed threshold | **I11**: the plan's version is a die |
| A pass's chance from the margin | `meetPlan`'s straight ramp | I9: a fitted curve | **I9** |

---

## 10. My scripts, and what I did not check

**What I ran [run].** No game was played for this brief: the reports played over 600 games between them. I ran closed-form arithmetic in Python (the analysis cells of this thread):
- **The sprint curve:** v(t) = vmax − (vmax − v0)·e^(−t·a0/vmax). With a0 6.3 to 7.7 m/s² and vmax 8.0 to 9.0 m/s a standing man covers 2.7 to 3.0 m in his first second; today's game 6.36 m (3/4 court 3.36 s). My first version read the combine's 3.23 to 3.35 s as a standing start and got a0 11 to 22 m/s²; withdrawn after CI7 (combine timing starts on the move).
- **CJ's case (4b.2), re-run after CI7:** a defender 3 m off a pass's line, standing or running at it at 3 m/s (and still running through his 0.25 s lag), going for his best point on the line on the measured curve, with a hand reaching 0.475 × wingspan in 0.12 s; the ball at the passer's speed after his wind-up, straight, no drag; margins and the furthest distance off the line, searched in 0.01 to 0.02 m steps. Tables A, A0, B and C. Table A matches CI7's own re-run.

**What I did not check:**
- I did not run the game, stage any play in it, or watch anything. Every game number here is a report's count at 15955a0.
- The race in 4b.2 has no jump, lunge, drag, bounce off a body, second defender or choice of where to stand; it is a closed form, not the game.
- I read the code only where reports disagreed or a claim decided the design (`src/shooting.js:255-290`, `src/tuning.js` sliders, `src/bot.js` L2 lines, `src/defender.js:315-335,486-492`, `src/players.js:340-352`, `src/ratings.js`, `sim/context.js`). Everything else in `src/` is cited from the reports.
- I did not open any of the reports' sources myself. Their sizes and sample sizes are as the reports give them.
- M159, M161, M169 and M170 have changed or will change the game since 15955a0 (Mediator); I did not see those changes.
