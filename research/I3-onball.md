# I3: The ball in a man's hands against a defender: what decides it?

Brief I3, run 21 Dec 2026 on the game as it was at 15955a0 (the zip), unpacked and run only from its own folder. Scripts in `onball/`, with their printed output beside them.

## Five lines for CJ

1. Today a steal off the dribble is a clock, not a hand: if the ball stays within 0.8 m of a defender for a quarter of a second, it comes loose, and his height, arm length and defence rating change nothing. I staged it: every build stole the ball at exactly the same moment.
2. In our games a dribble is lost about 8 to 10 times as often as in the NBA. About three possessions in ten end with the dribble poked away or bounced off a body. In the NBA it is about 3 or 4 in a hundred.
3. When a dribbler tries to blow by, the defender's own speed, quickness and defence rating changed nothing in my staged drives. He reacts, speeds up and slides the same whoever he is. Only a tuning slider moves him.
4. Real defenders react later than ours (about 0.4 to 0.6 s to a move in a lab, against our 0.2 s), and they stand closer to the dribbler (about 0.5 to 1 m, against our 1.3 m). Both point the same way: let distance and reaction decide, and give each man his own.
5. What would make it physical, with no dice: a real hand going to the ball at the man's own hand speed and reach (already planned as M155). Next, give the guard his own reaction, first step and slide speed from his ratings, and let the dribbler's handling set how far from his body and how long the ball is open. No ratings are designed here: that is for I6 and I7.

Below: detail for the Mediator. Each finding gives its place: a file and line, or a script and its numbers. Anything I guessed is marked **guess**. Anything I only counted, and did not watch, says so.

---

## Part A. Ours, as it is (read from `src/`)

### A1. The table: each on-ball interaction today

| Interaction | Where it is decided | What goes in | How | Dice? | Ratings that touch it |
|---|---|---|---|---|---|
| Poke / steal off the dribble (bound defender and, M126, every other defender) | `stepPoke`, `src/defender.js:435-470` | ball within `defPokeReach` 0.8 m of his centre (floor distance), ball under 1.6 m, not shielded by the body (`pokeGuard`, `src/stance.js:170`), not behind him (M136), for `defPokeTime` 0.25 s; then it is `knockLoose` at `defPokeForce` 3.5 m/s | **a clock and a fixed distance.** No hand travels: the ball is pushed away from his centre | no `Math.random` | handling only during a "exposed" move (crossover, in-and-out): `moveExposeMult`, `src/stance.js:256`, ×(1 + 0.01×(handle−75)), floor 0.2. The defender's height, wingspan, perimeter rating: **none** |
| Bot's chosen swipe | `reachIn`, `src/bot.js:1378-1398` | dribble within `botStealRange` 1.3 m, not shielded, handler under 3.5 m/s, defender between handler and rim | the bot walks at the ball for `botStealTime` 0.5 s, and the poke clock drops to `botStealStrike` 0.12 s; miss = slowed 0.4 s | none | **none**: no rating gates when or how well a bot swipes |
| Reach-in foul (fouls on) | `defPokeCall`, `src/fouls.js:151-160` | the ball seen `defReaction` ago, and the ball now, within `reachInHand` 0.15 m of the dribble hand | a distance test at the moment the clock fires | none | none |
| A person's poke (right stick) | `pdefPoke`/`pdefContact`/`stealTiming`, `src/pdefense.js:62-110` | only against **the team-mate holding the ball** (`pdefHandler`, line 17): hand lands `stealHandTime` 0.1 s later, at a point 0.35 m side and 0.45 m forward, reach `stealReach` 0.9 m, then a **time window** (catch 0.2 s, before a pass 0.15 s) widened 2 ms a point of `stealRating` (70) over `mateSecurity` (60) | geometry plus timing windows | none | `stealRating` and `mateSecurity` are tuning sliders, **not ratings in `src/ratings.js`**; they reach only this mode |
| Dribble off a body (M153) | `dribbleMeets`, `src/dribble.js:52-82`; save: `dribbleSave` 85-115 | the ball meets a body (capsule radius PR, as tall as the man), bounces with `bumpBounce` 0.35 | physics. Then: can his hand reach it before the second bounce, at `dunkHandSpeed` 6.5 m/s × height/1.9, inside his arm, not through a man? Yes: kept. No: `knockLoose` | none | the dribbler's height and wingspan (arm, hand speed scale), his `realDecel` quickness (lean). Nothing of the man it hit but his body |
| Loose dribble: who gets it (M158) | `stepLooseHands`, `src/dribble.js:205-235` | every man's hands, from where they are, at hand speed by height, after his own reaction (`looseLag`: bot react + IQ lag; a person `defReaction` 0.2 s) | physics: the first hand there has it | none | height, wingspan; bot IQ |
| Handling through a move | `moveCost`, `src/stance.js:253` | the move's speed loss (crossover `crossCost` 0.1 of top speed) | × (1 − 0.02 × (handle−75)) | none | **handling: the only two places it is read** (this line and `moveExposeMult`) |
| Shield / protect (L2) | `pokeGuard`, `src/stance.js:170-177` | line defender→ball passes within body radius + 0.05 m (0.1 in protect) | geometry: the clock stops. Protect but not shielded: poke time ×2.5 (`protectPokeTime`) | none | none |
| First step and blow-by | `stepDefender`, `src/defender.js:330-410` | the handler as seen `defReaction` 0.2 s ago; guard spot `defGuard` 1.3 m toward the rim plus `defSag` 0.8 m per 4 m/s of drive | the defender runs to the guard spot at `defAccel` 30 m/s² (one slider for all), top speed his own sprint (M43) × slide share `defSide` 0.65 | none | attacker: speed, quickness (P.accel). Defender: sprint speed (cap); **his quickness is not read** (`P.defAccel`, `src/defender.js:377,390`; `realRateDef` `src/movereal.js:19` is also built from the slider). Perimeter: only a person's L2 slide (+/−10% at 99/0, `defSlideShare` line 492) and the L2 assist pull (`defAssistK` line 554) |
| Drive and the help | `helpSpot`, `src/help.js:13-25` | handler past his man (nearer the rim, by `HELP.beaten` 0.3 m) inside 5.5 m | the help steps to 1.7 m in front of the rim on the handler's line | none | bot IQ (`helpIn`, `helpBeaten`); help speed is `defSpeed`×0.92, fixed (`src/help.js:312`) |
| Contact: drive into a body, post-up | `src/contact.js`, docs/contact.md | weight, strength: push = weight × g × (0.55 + 0.65 × strength/99); a set body counts 3 extra body weights | physics: momentum, then legs push | none | weight, strength |
| Picking up the dribble | `setState('held')`, `src/handling.js` | a choice, or forced | rule (dead ball) | none | none |
| Screens | **none found**: no ball screen is set or fought over anywhere in `src/` (grep "screen" in `bot.js`, `five.js`, `offball.js`: only "what a person reads off the screen") | | | | |

**No dice in any on-ball interaction.** `Math.random` appears here only in the K test key (`src/loop.js:62`). But the poke is a timer: the rule the brief keeps ("a rating sets what a body can do... the physics and the timing settle the outcome") is not met there. The game knows this already (design-principles §2: "The automatic poke still takes it on a clock, without a hand on it, until M155"; M155 in `mediator/TASKS.md:846`).

### A2. Ratings that do nothing on the ball (from the table, then the runs)
- **The defender's height, wingspan and perimeter defence do not touch the poke.** Shown in C1.
- **The defender's quickness rating is never read on the ball:** `P.defAccel` (30 m/s², one slider) is used for every defender (`src/defender.js:377,390`; `src/bot.js:192,537`; `src/five.js:129`; `src/help.js:132`). The ball handler's quickness (`P.accel`, 38 at 75) is read. Note that the defender's 30 is lower than the attacker's 75-rated 38. Shown in C2.
- **Perimeter defence** reaches a bot defender only through the contest of a shot (`src/defender.js:586-588`). On the ball it reaches only a person who holds L2 (slide speed ±10%, assist pull). So a bot's perimeter rating does nothing against a dribbler. I read this in the code; the runs in C2 agree.
- **Handling** is read in two places, and both are only during a crossover or in-and-out (A1). A dribbler who makes no move with handling 40 or 99 is poked at the same moment (C1).
- `stealRating` / `mateSecurity` are sliders for one old mode (poking a team-mate), not ratings (`src/tuning.js:306-307`).

### A3. M153, M155, M158, M159 in short (from `mediator/TASKS.md` and the archive)
- M153 (Done): a dribble ends only when the ball is touched or picked up; it bounces off bodies. It raised turnovers: TASKS.md:480 "5v5 after M159: 47 turnovers a game against 24 before M153, 48 balls a game off bodies".
- M158 (Done): a loose dribble goes to the first hand.
- M159 (Ready for review, commit 89541b1, *in this zip*: `dribbleAway` 1, `src/tuning.js:376`): bots look ahead at the next bounce. It measured that a bounce seen 0.2 to 1 m inside a man met him 33 to 35% of the time, and that a ball that met a man was lost 53% (2v2) / 66% (5v5). Its "would meet" pushes still met a man 10 to 13% of the time with it on.
- M155 (Open): "A steal off the dribble is a hand on the ball". This is the very change the brief's rules ask for; its spec is right ("the hand goes to the ball at a hand's own speed, from where it is... it meets the ball or it does not"). It is still not built.

---

## Part B. The world, sourced

The **n** column says how many people were measured. Here and in Part D, **how sure** is my own reading of how good the source is.

| What | Number | Source | Who, how many | How sure |
|---|---|---|---|---|
| How close an on-ball defender stands (1v1, half court) | starts at about 1 m; a defender who **stopped** the drive kept it between 0.5 and 1 m; in a drive that **beat** him it closed to 0.5 m and went past (to −0.5 m) | Esteves, Araújo, Vilar, Travassos, Davids, Esteves 2015, *Human Movement Science* 40:264-272 ([PDF](https://core.ac.uk/download/42540078.pdf)) | 4 male intermediate players aged 15, 162 trials | low n, youth; the distance is between the two men (tracked in video, not centres of mass: not checked) |
| Attacker success in that 1v1 | 44% of trials beat the defender; the attacker's angular velocity round the defender, not distance alone, marked success (5.24 rad/s in an exemplar) | same | same | as above |
| Defender's response to a cut / drive (time from the attacker's move to the defender's step onto a marker, so it includes the movement, not only the reaction) | in the most game-like condition: high-skilled 382 to 477 ms, low-skilled 504 to 628 ms; in simpler conditions 446 to 736 ms (high) and 569 to 840 ms (low); slower from 90° to the side | Vater 2024, *Scientific Reports*, doi 10.1038/s41598-024-53706-9 ([PMC10858043](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10858043/)) | 16 men (8 Swiss top-4 league, 8 university), 360° video in a CAVE | medium: lab video, not a live dribbler; the high/low gap (about 100 to 150 ms) is the useful part |
| Speed over the first 5 m from a standing start (a sprint, no ball) | 0.80 to 1.14 s across professional and semi-professional men (e.g. 0.88 ± 0.04 Spanish pro; 1.05 backcourt vs 1.10 frontcourt Australian state level) | review table, [PMC9213321 Table 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC9213321/table/Tab7) | many studies, adult men; n per study not shown in the table | medium; timing methods differ; some cells unclear (the table extract marked them) |
| Peak acceleration and braking in a 10 m sprint | max acceleration 7.3 to 7.7 m/s² (mean 3.4 to 3.5); max braking −5.6 to −6.9 m/s² (mean −3.2 to −4.0) | Cabarkapa et al. 2024, *Frontiers in Sports and Active Living* 6 ([link](https://www.frontiersin.org/articles/10.3389/fspor.2024.1394739)) | 10 3x3 national team + 11 NBA/top Euroleague men, radar | medium-high; small n, top level |
| Lane agility, shuttle, 3/4 court sprint at the NBA combine | best of 2019: 9.97 s, 2.78 s, 3.03 s | [NBA.com 2019 combine](https://www.nba.com/news/nba-draft-combine-top-measurements-prospects) | 2019 combine | high for the record; typical values are in the game's own `docs/physical-limits.md` already |
| How fast a hand can travel (closest found: a lead straight punch) | peak fist speed 7.2 ± 0.5 m/s (elite), 6.3 ± 0.4 (junior) | Liu et al. 2022, *Frontiers in Physiology* 13:1015154 ([PMC9798280](https://pmc.ncbi.nlm.nih.gov/articles/PMC9798280/)) | 16 male boxers, Vicon 200 Hz | medium for a punch; **a swipe at a ball is not a punch** (no basketball poke speed was found) |
| NBA turnovers by kind | in 734 games of 2018-19: bad pass 7,570; **lost ball 3,995** (5.4 a game, both teams); lost ball out of bounds 1,133 (1.5 a game); offensive foul 2,790; travelling 1,479; 54% of turnovers live-ball | [squared2020, "The No Turnover Turnover"](https://squared2020.com/2019/01/27/the-no-turnover-turnover/) (play-by-play) | every game to 27 Jan 2019 | high for counts; "lost ball" includes fumbles and strips that are not pokes off a dribble |
| Deflections (tracking) | team leaders 14 to 19 a game (Toronto 18.7, 2021-22; Chicago 14.2, 16th); best players 3.8 to 4.2 a game; deflections and steals go together (7 of the top 10 in each list are the same) | [NBA.com, 13 Jan 2022](https://www.nba.com/news/dejounte-murray-fred-vanvleet-and-10-players-leading-nba-in-deflections) | 2021-22 to mid-January | medium; "deflection" has no formal definition there; it counts passes too |
| What separates skilled dribblers | skilled players hold the ball longer in the hand, catch and release it lower, and use more shoulder rotation and forearm turn | Hirata, Sawamura, Ae, Kobayashi 2011, ISBS proceedings ([abstract](https://ojs.ub.uni-konstanz.de/cpa/article/view/4779)) | 10 skilled university, 30 unskilled, VICON 250 Hz | low: the abstract has no numbers; the full paper would |

**What I looked for and did not find a number for:** how far a defender's hand reaches into a dribble, and how fast it gets there; steal rates by kind of dribble or by type of player; how often a dribbler's eyes leave the ball (found only a soccer passing study, not used); dribble height and rate by skill (found the direction only, not the numbers); push forces in post-ups; screens (navigation rates and how a screen is fought over). For each: **none found** in the time. NBA steals per team a game (about 7 to 8) I know but did not open a source for, so it is not used.

---

## Part C. Staged runs and game counts (scripts in `onball/`)

### C1. The poke is a clock (`onball/poke-clock.js`, output `poke-clock.out.txt`)
A dribbler dribbles on the spot (person input, no stick); a defender stands still beside the dribble hand at distance d, facing it, with `botSteal` off (so it is the automatic poke alone). Seed 1, 4 s each.

| Case | First poke after | Note |
|---|---|---|
| d 0.3 m (ball came no nearer than 0.42 m) | none in 4 s | (why not: not checked. **Guess:** the body shields it or it is too close to the man's line) |
| d 0.45, 0.6, 0.75 m | **0.258 s** each | the clock (0.25 s) plus one step |
| d 0.9 m (closest 0.74 m) | none | the ball leaves 0.8 m within each bounce |
| defender small guard / big (1.85 m, 1.93 wingspan, perim 65 / 2.11 m, 2.24, perim 40) / perim 0 / perim 99 / wingspan 2.40 | **0.258 s each** | the man's body and ratings change nothing |
| dribbler handling 40 / 99, no move | **0.258 s both** | handling changes nothing when no move is made |
| handling 40 with a front crossover every second | 0.167 s (in the first crossover) | 0.25 × 0.65 = 0.163 s: the expose rule |
| handling 75 and 99 with crossovers | none | the crossover moved the ball to the far hand (out of 0.8 m) |

I only counted here; I did not watch it in the browser.

### C2. The first step (`onball/blow-by.js`, output `blow-by.out.txt`)
A bot defender at his guard spot (1.3 m) in front of a standing dribbler. The dribbler sprints for 1.0 s at 35° or 70° off the line to the defender. Pokes and body touches were off, so that only the feet count. The script measures how far each man got along the dribbler's line.

| Case (70°) | Dribbler ran | Defender went | Dribbler ahead by |
|---|---|---|---|
| default | 5.60 m | 2.64 m | 2.96 m |
| defender's own sprint 6.0 or 8.0 m/s | 5.60 | 2.64 | 2.96 (same) |
| defender's quickness 28 or 48 m/s² (his kit) | 5.60 | 2.64 | 2.96 (same) |
| defender's perimeter 0 or 99 | 5.60 | 2.64 | 2.96 (same) |
| slider `defAccel` 20 / 45 | 5.60 | 2.33 / 2.87 | 3.27 / 2.73 |
| dribbler quickness 99 (accel 48) | 5.71 | 2.71 | 3.00 |
| dribbler speed 8.0 m/s | 6.19 | 2.74 | 3.46 |

At 35° (straight at him) every case left the defender 0.7 to 1.2 m ahead. Again only the `defAccel` slider moved him, and the dribbler's speed did not (he runs into the man).
- **What it shows:** none of the defender's own ratings changes how he goes with a blow-by; a slider that is the same for everyone does. This is the reading of A2, run. Only counted; not watched.
- **Against the world:** the dribbler covered 5.6 m in the first second from standing, dribbling. Real men sprinting without a ball cover 5 m in 0.8 to 1.14 s (B). So with the ball ours is at or beyond a real sprint without it. The game's own docs already say its 38 m/s² is "five times a human's" (`docs/physical-limits.md:312`). The radar study above measured peak acceleration at 7.3 to 7.7 m/s².

### C3. How often it happens in a game (`mediator/checks/dribble-lost.js`, the Mediator's own check, run unchanged)
10-minute games, IQ 100, seeds 21-22. "Off a body" and "poked" count dribbles knocked loose; "to the other team" is who had it next. Turnovers and possessions are both teams'.

| | 5v5 seed 21 | 5v5 seed 22 | 2v2 seed 21 | 2v2 seed 22 |
|---|---|---|---|---|
| possessions | 74 | 75 | 88 | 82 |
| dribbles off a body | 24 | 23 | 18 | 15 |
| dribbles poked (the clock) | 24 | 22 | 18 | 21 |
| of those, the other team had it next | 25 | 21 | 19 | 13 |
| turnovers / steals | 33 / 29 | 28 / 25 | 26 / 22 | 24 / 15 |

- **Ours:** in 5v5, 21 to 25 dribbles a game go to the other team in 74 to 75 possessions, about **28 to 34 per 100 possessions**. Turnovers end **37 to 45%** of possessions.
- **NBA (B):** lost-ball turnovers, live and out of bounds, are 5.4 + 1.5 = 6.9 a game for both teams. At about 200 possessions a game (**guess** for 2018-19 pace: about 100 a team; not opened), that is **about 3.5 per 100 possessions**. All turnovers run about 29 a game, about 14% of possessions (same guess).
- So a dribble is lost about **8 to 10 times as often** as in the NBA, and half of those losses are the clock. This only counts the losses: it does not say whether the pokes look wrong. CJ's own words in M159 ("they seem to bounce it on the defenders foot every time") are what he saw.

---

## Part D. Variables: what each is in a body, its size in the world, what it could change in ours without dice

Ordered by how much I think each is worth. **Worth** is my judgement; **world size** is from B, and "none found" is marked as such.

| # | Variable | In a body / rating (who owns it) | Size in the world | What it could change in ours, without dice | Worth |
|---|---|---|---|---|---|
| 1 | The hand's travel to the ball | defender: hand speed, arm length (wingspan, height), where the hand starts | punch peak 6.3 to 7.2 m/s (a proxy); no measured poke speed found | replace the 0.25 s clock with a hand that goes and arrives or misses (M155). The man's arm and speed then decide, and a long-armed defender takes balls a short one cannot | **highest**: it is the rule the game breaks today and the cause of most lost dribbles |
| 2 | Defender's reaction to the dribbler's move | defender: reaction time (a head rating, or IQ) | game-like response 0.38 to 0.48 s high-skilled, 0.50 to 0.63 s low-skilled; about 0.1 to 0.15 s between levels | today one 0.2 s for every bot read and person (`defReaction`; bots also have `react` + IQ lag). Each man's own lag would make a slow reader beatable by the same move a quick one stays with | high |
| 3 | Where the ball is exposed: distance of the bounce from the dribbler's body, how long it is out of the hand | dribbler: handling (how low, how tight, how long the hand stays on: skilled hold it longer and lower) | direction only (Hirata 2011); numbers none found | let handling set the dribble's height, side distance and hand-contact time (today `dribbleHeight` 0.95, `dribbleSide` 0.42, `handContact` 0.07, the same for everyone). A hand (variable 1) then reaches a careless dribble and not a tight one, by geometry | high: it gives handling a body, where today it only works in two moves |
| 4 | Defender's first step and slide | defender: quickness (acceleration, braking), speed | real peak acceleration 7.3 to 7.7 m/s², braking −5.6 to −6.9; 5 m in 0.8 to 1.14 s | read his own quickness instead of the `defAccel` slider (A2). Note that ours (30 to 38 m/s²) is about 5 times a human's for both men | high, and cheap |
| 5 | How far off he stands | defender's choice (bot IQ / person), from his reach and quickness | 0.5 to 1 m when he stopped the drive (n = 4) | today a fixed 1.3 m `defGuard` for all. A man's own distance, from what he can reach and how fast he reacts, would let a quick, long man play tight and a slow one sag | medium |
| 6 | Attacker's change of angle round the defender | dribbler: quickness, handling (speed kept through a move) | angular velocity marked success in Esteves 2015; values from one exemplar | already partly there (`moveCost`); the first step of a crossover could keep more speed for better handling (it does, by a rule today: −2% loss per point) | medium |
| 7 | Body between ball and man (shield) | dribbler: width of body, the protect stance; defender: reach round it | none found | already geometric (`pokeGuard`). With a real hand (1), a long arm could reach round a thin shield, and a wide body would hide more | medium |
| 8 | Strength and weight in contact (drive into a set man, post-up) | weight, strength | push forces none found; the game's push model is from friction (docs/contact.md) | already physical; not checked against the world | low for this brief |
| 9 | Help on the drive | help defender: reaction, speed, reading (IQ) | none found | help speed is fixed at `defSpeed`×0.92 for all (`src/help.js:312`); his own speed would do | low-medium |
| 10 | Screens | screener's body, the defender's route over or under | none found | the game has no ball screen to fight over | not today |

**What would need dice:** nothing on this list. Each item can be settled by a hand's path, a reaction delay, a body's acceleration or the geometry of the bounce.

---

## Status
- **Done:** the code was read (the on-ball files, M153/M155/M158/M159). Staged runs C1 and C2 were made. The game counts C3 cover 5v5 and 2v2 on two seeds each. The world numbers are in B.
- **Not done or not checked:** no run was watched in a browser. I did not try a hand-speed poke, because that is M155's job. I did not look for help-defence or post-up numbers from the world, and found nothing on screens. The source of NBA steals and pace a game was not opened.
- **In the way:** sources for a poke's hand speed and for dribble height and exposure by skill. Searches found only directions or proxies.
