# I1: What decides every interaction in ZBall today

**For CJ, five lines:**
1. Only two things in a real game are still a dice roll: whether a jump shot goes in and whether a layup goes in (plus which way a blocked ball flies). Dunks, blocks, pokes, catches, picked-off passes, loose balls, rebounds and bumping bodies are all settled by bodies, reach and timing.
2. Nobody has a passing, catching, stealing or hands number: every pass flies at the same speed to exactly where it is aimed, every ball that comes within about an arm of a man is caught, and any defender pokes the dribble loose if it stays near him for a quarter of a second, whoever he is.
3. Several ratings do little or nothing: Dunking does nothing to a dunk (only bots use it, to decide to dunk); Quickness only works for the man with the ball (every defender and every man off the ball speeds up and stops the same); Rebounding only steers the jump of the two men nearest the ball; Free throws never come up because fouls are off.
4. Bots and people are not quite the same: a bot defender can choose a reach that lands in half the time of a person's poke, and the slide speed and stay-in-front help from Perimeter defence only work for a person holding L2 (for bots it only helps contest shots).
5. In a 10-minute game (two of each counted): 5v5 has about 200 passes, 50 shots of which about half are dunks, 25 steals mostly off the dribble, about 10 rebounds and no fouls or lobs; 2v2 is much the same with more jump shots and rebounds.

---

*Detail for the Mediator below. Game: the unpacked `ZBall-code-15955a0.zip` (main at 15955a0). Everything here is from reading `src/` and from four headless games I played and counted from the game's own log. I watched nothing: every number is a count of log lines, not how anything looks.*

## How this was done
- Read `src/` (not the docs alone) for every interaction in "The I briefs, together" and the ones the code has beyond it. File:line is given for each claim; lines are at 15955a0.
- Ratings: `interact-today/rating-reads.py` lists every line in `src/` that reads each rating key (the build keys of `src/ratings.js` and the defending half of a kit, `DEF_KEYS` in `src/rules.js:25`). Output in the appendix. I then read each play line to say what it does.
- Counts: `interact-today/play.js` plays one headless 10-minute game (`sim/context.js`, the browser's Watch 5v5 loop `fiveWatch`, or the same for 2v2 with `teamSizeSet(2)`), seeds 1 and 2, default settings, and saves the full log; `interact-today/count.py` counts the log lines (each row is a regex shown in the script).
- How the game holds ratings matters for everything below: `P` holds the values of the man on the ball (`OFF_KEYS`, `src/rules.js:24`) and the man guarding him (`DEF_KEYS`, `:25`); everyone else is read from his own kit (`p.kit.off` / `p.kit.def`), for the defending hands through `botAsDef` (`src/bot.js:233`), which swaps his `DEF_KEYS` into `P` for the call. A line that reads `P.something` therefore reads the bound pair only, unless it is inside `botAsDef`.

## 1. The table: one row an interaction

Dice = a draw of `Math.random` (or a Gaussian made from it) that decides the result. "Bot choice dice" (what a bot decides to do) are listed apart in section 2.

| # | Interaction | Where it is decided | What goes in | How | Dice | Ratings that touch it | Switch |
|---|---|---|---|---|---|---|---|
| 1 | **Pass: release and flight** | `src/passing.js` `passTo` :100 (`requestPass` :25); bounce passes solved in a scratch physics world `solveBounce` :78 | where the receiver will be (`meetPlan`, `src/teammate.js:55`), one pass speed `passSpeed`, a fixed wind-up `passWindup`, the passer's own velocity (`passInherit`) | exact aim at the meeting point, real flight with drag and spin | no | none. No passer rating of any kind | `meetPass` (M146), `passFromShot` (M130) |
| 2 | **Pass: a bot's read of the lane** (before he throws, and again as it leaves, M99) | `src/five.js` `fivePassRead` :122, `fiveKeepsPass` :151; `src/bot.js` `passClear` :227; `src/intercept.js` `icIntercept` :86 | every defender's place and velocity, top speed (his Speed), `P.defAccel` (one fixed 30 m/s² for all), standing reach + 0.8 × his jump, a grab radius, the bot's IQ (`laneMargin`) | time the ball needs against the time a hand needs (closed form) | no (IQ noise elsewhere, section 2) | defenders' Speed, Height, Wingspan, Vertical. Not Quickness | `fiveKeepsPass`, `passRoom` (M149), `laneAll` (M104) |
| 3 | **Catch** | off-ball man: `src/teammate.js` `stepMate` :233-236; ball handler: `src/handling.js` `stepBallControl` :280-291; 5v5 spot men: `src/five.js` `fiveTake` :226; overhead: `src/reach.js` `reachCanSecure` :134 | ball within `mateCatch` 0.65 m of the body (spot men `HELP.grab` 0.55 m, `src/help.js:8`), 0 to 2.3 m high; the handler's radius is scaled by his reach (`plReachScale`); overhead, hands up after `reachHandTime` and the ball slower than `reachSecureSpeed` | a distance check: in range = caught, every time | no | none (Height and Wingspan only for the handler's radius and an overhead reach). No hands rating; no fumble: M169 and M170 are not built at 15955a0 (`mediator/TASKS.md` 666, 745; `docs/DECISIONS.md` 81-82 decide them) | none |
| 4 | **Pass picked off** | bound defender: `src/rules.js` `rulesDefSecure` :531-543; helper: `src/help.js` `helpSecure` :406; spot men: `fiveTake`; a pass into a body bounces off it (`fiveBounce`, `src/five.js:194`; `defBallContact`, `src/defender.js`) | the ball within `defSecureReach` 0.75 m (bound man) or `HELP.grab` 0.55 m of his centre, under his standing reach (bound man) or 2.3 m (others) or his hands in the air (`airHands`); not in the first `defPassGrace` 0.25 s after it leaves the passer's hands (`passLeaving`, `src/handling.js:50`) | a distance check, plus real bounces off bodies | no | none directly (Height and Wingspan only for the bound man's reach height and jumps; Speed to get there). The radius does not grow with Wingspan | `handsAll` (M126), `fiveFree` |
| 5 | **Poke of the dribble** | `src/defender.js` `stepPoke` :437-466; shield `pokeGuard` `src/stance.js:170`; behind him `pokeBehind` :436 | ball within `defPokeReach` 0.8 m of the defender's centre and under 1.6 m, not shielded by the handler's body, not behind the defender, for `defPokeTime` 0.25 s (× `protectPokeTime` in the protect stance, × the handling multiplier while a crossover or in-and-out shows the ball, `src/stance.js:257`; a bot's chosen swipe 0.12 s, row 6) | a clock; when it runs out the ball is knocked loose at `defPokeForce` 3.5 m/s | no | **Ball handling** only while an exposed move is on. Nothing of the defender's: not Perimeter defence, not Wingspan (0.8 m is fixed), not his hands | `handsAll` (any defender pokes), `pokeFront` (M136) |
| 6 | **Bot reach-in (swipe)** | `src/bot.js` `reachIn` :1378-1397 sets `def.swipeUntil`, read at `src/defender.js:442` | handler slow (under `botStealMaxSpeed` 3.5 m/s), ball within 1.3 m, defender between him and the rim, not shielded, cooldown 3 s; a miss slows the bot 0.4 s | a choice, then the same poke clock with 0.12 s instead of 0.25 s | no | none | `botSteal`. **Only bots set `swipeUntil` (grep): a person defending has no equivalent** |
| 7 | **A person's right-stick poke** | `src/pdefense.js` `pdefPoke` :69, `stealTiming` :45 | only against the old teammate holding the ball (`pdefHandler` :18-21, state `mate`), his ball security `mateSecurity` 60 (a constant, not a rating) | timing windows | no | none | only reachable in 1v1 with the passing teammate (in 2v2/5v5 a catcher is a full player and the state is never `mate`) |
| 8 | **Dribble off a defender's body** (M153) | `src/dribble.js` `dribbleMeets` :50, `stepDribbleHit` :116 | the ball against each opponent's capsule (as tall as he is); then can the dribbler's hand reach it before its second floor bounce: his arm length, hand speed `dunkHandSpeed`, his speed and braking `realDecel`, no man in the way | real bounce (`bumpBounce`), then a reach-in-time check | no | the dribbler's Height and Wingspan (arm). Not Ball handling | `dribbleTouch` |
| 9 | **Loose ball: first hand** (M158) | `src/dribble.js` `stepLooseHands` :203, `looseMeet` :183 | the ball's path, each man's shoulders, arm, hand speed (`dunkHandSpeed` × height / 1.9, :181), reaction (`looseLag` :146: a bot's `react` + IQ lag; a person `defReaction` 0.2 s) | first hand that can be at the ball has it | no | Height, Wingspan | `looseHands` |
| 10 | **Loose ball: who goes for it** | `src/intercept.js` `icChase` :109; `src/five.js` `fiveChaser` :252, `fiveActor` :242 | each man's place, velocity, top speed, acceleration (`P.defAccel` for all but the handler), reach + 0.8 × jump, IQ | time-to-ball look-ahead, closed form | no | Speed, Height, Wingspan, Vertical | `interceptOn`, `fiveChaser` (M91) |
| 11 | **Jump shot: make or miss** | `src/shooting.js` `modelShotAim` :264-277 → `src/shotmodel.js` `makeChance` :111-126; roll at `src/shooting.js:270`; aim picked to match at :271 (`planAim`, `src/shotmodel.js:247`) | distance, three or not, the range rating, the meter result (`gradeMeter` :136: hold time against the green; the green's width set by the rating and narrowed live by the contest, `greenWindow` `src/shotmodel.js:128`), contest (row 12), drift on a moving shot, fatigue (`fatMul(...,'shot')`) | a formula gives a chance, **a roll decides**, then the aim is picked from the measured make map so the real flight does what was rolled | **yes** (two draws: the roll and the aim pick). A bot's hold time is a third (section 2) | Three-pointers / Mid-range / Close by range. Below 75 a rating cuts the chance (`:116`); above 75 it only widens the green (`:128-131`) and softens a contest a little (`contestRatingGrow`, `:121`). Shooter's Vertical (release height). Defender: see row 12 | `shotStats` (off: the older aim-spread system, also dice, `basketAim` :282-287) |
| 12 | **Shot contest** | `src/defender.js` `defContestModel` :578-591, `defContestAt` :598 (strongest of every defender), `defContest` :620 | hand distance (body distance less the arm's lean from Wingspan, `armLean` :282), angle off the shooter's line, hand height against the release (Height, Wingspan, jump), effort (jumping / standing / late, by `defReaction` 0.2 s), rating, closing speed | a product of straight lines between sliders; the number feeds row 11's chance and narrows the green | no (feeds a roll) | defender's **max(Block, Perimeter defence)** (`:586`), Perimeter defence again in the closeout (`:588`), Height, Wingspan, Vertical. For other defenders through `botAsDef` | `handsAll` |
| 13 | **Block** (jump shot, layup) | `src/defender.js` `defShotReleased` :674 (decided once at the release), `defBlockModel` :642 (flies ball and arm forward at the game's rate), the touch lands on that step in `defBallContact`, bounce `defDeflect` :721; layups through `launchFinish` `src/finishing.js:745` | ball path; defender's place, Height, Wingspan (reach and lean), Vertical (take-off), when he jumped (person: Cross; bot: its reaction + IQ lag, `src/bot.js:1452`); the bound defender's late jump catches up by his read time (`blockLaunch` :304, `blockRead` :303); hand width `defHandR` :559 | geometry: first step the ball's path touches the hand. Then the ball comes off the palm with **a random wrist angle and firmness** (`:733-736`) | hit: no; bounce direction: **yes** | **Block**: read time (bound defender only) and hand width (+6 cm at 99, everyone); Height, Wingspan, Vertical | `handsAll` |
| 14 | **Dunk** | `src/finishing.js` `decideDunkPhys` :584, slam `stepDunkPhysSlam` :630, window `dunkWindow` :116 | reach, jump (`finishJumpH` :13 from Vertical, fatigue), run-in speed, the hand's path; the rim and board are real | the hand carries the ball and lets go; the rim decides | no | Height, Wingspan, Vertical, Speed. **Not Dunking** (read only at `:539`, which runs only with `dunkPhysics` 0) | `dunkPhysics` 1 (M50); 0 brings back a roll on Dunking |
| 15 | **Dunk stopped by a hand** | `src/defender.js` `dunkHands` :204, `dunkMeet` :183; `src/finishing.js` `dunkTouch` :650 | the defender's hand path (reaction: bot `react` + IQ, person `defReaction`, `dunkLag` :98), hand speed, arm; at the touch, arm weight × speed + push from strength, against the dunker's | momentum comparison at the touch | no | Strength, Weight, Height, Wingspan, Vertical (both men) | `dunkBlock` (M128), `dunkWall` (M139) |
| 16 | **Layup: make or miss** | `src/finishing.js` `decideFinish` :534-561 → `finishChance` `src/shotmodel.js:151`; roll `:541`; early/late coin and aim pick `:552` | Close rating, contest, run-in speed over 5 m/s, falling speed on an alley-oop | formula, **a roll decides** | **yes** | Close (below 75 only), defender's contest ratings (row 12) | none |
| 17 | **Free throw** | same as row 11 with Free throws as the rating (`src/shooting.js:119`) | as row 11, uncontested | roll | **yes** | Free throws | only happens with fouls on: `foulsOn` is false (`src/tuning.js:430`); 0 free throws in all four games |
| 18 | **Alley-oop** | `src/oop.js` `oopCaught` :93 | the catch in the air by reach; a dunk as row 14, a lay-in as row 16 | as rows 14 / 16 | lay-in yes | as rows 14 / 16 | `oopOn`. Bots threw no lobs in the four games |
| 19 | **Rebound** | the ball off the rim and board: Rapier physics (`src/hoop.js`); taking it: rows 3, 4, 9, 10 and `reachCanSecure`; a jump toward it steered by `reboundAssist` `src/reach.js:235` (called `src/player.js:139` for the man on the ball, `src/defender.js:349` for his guard); whether a bot crashes the glass `src/bot.js:418` | where the miss goes (physics), reach, jump, speed, distance radii; box-out (row 21) | physics and reach; the steer is a share of the correction from the rating | the crash choice is a **draw** (section 2); the rest no | **Rebounding** only in the steer, and only for the two bound men; Height, Wingspan, Vertical, Speed, Strength, Weight | `reboundAssist` |
| 20 | **Body contact** (drive into a set man, bumping, the help meeting a driver) | `src/contact.js` `stepContact` :144; force `contactForce` :105 | weight, strength, stance (set, jogging, sprinting, in the air), each body's wanted speed | impact takes the momentum-weighted speed, then legs push with m × g × (`pushBase` + `pushStrength` × strength / 99) × stance | no | Weight, Strength. **The bound off-ball man uses a fixed 95 kg and strength 60 against the handler and his guard** (`:44`, `:47`); his own build only against the other men | `contactOn`, `contactAll` (M92) |
| 21 | **Box-out** | `src/contact.js` `boxOutSpot` :226, `boxOutUpdate`; `sealLimit` :269 | the bound defender picks the nearest opponent on a shot and sits into him at `boxSit`; bots off the ball choose 'box' as a spot (`src/offdef.js`) | a choice, then row 20 | no | Weight, Strength | none |
| 22 | **Post-up** | `src/contact.js` `postSpot` :277 (the bound defender plays chest to back); the handler's push is row 20 | as row 20 | as row 20; no post move of its own | no | Weight, Strength | none |
| 23 | **Screen** | **none in `src/`**: no setting, fighting over or switching a screen; bodies only meet through row 20 | | | | | |
| 24 | **Drive and the help** | the drive is the handler's choice (`src/bot.js`); the help: `src/help.js` `rimFirstScore` :86 (protecting the rim scored against stopping the ball), help bodies move at their own top speed with `HELP.accel` 18 or `P.defAccel`; the outcome is rows 12, 13, 15, 20 | places, speeds, the finish threat (`finishThreat` :74) | scored choice, then bodies | no in the outcome | Speed, Height, Wingspan (rim reach `rimReachOf` :62), Vertical | `botRimFirst` (M47), `jumpAll` (M127) |
| 25 | **Fouls** (charge / block, shooting, reach-in, push, hand on the arm) | `src/fouls.js` `judgeContact` :70, `foulOnTheArm` :119, `defPokeCall` :151; `src/contact.js` `contactPushFoul` :188 | closing speed, who moved into whom, legal guarding position (facing, still enough, for `foulSetTime`, outside the restricted area), the poke landing within `reachInHand` 0.15 m of the dribble hand | rules on physics facts | no | none | **off by default** (`foulsOn` false): 0 fouls in all four games |
| 26 | **Ball into a body** (a pass or a shot that hits a man) | `src/five.js` `fiveBounce` :194; `defBallContact` (`src/defender.js:695`) | the man's capsule and velocity | real bounce (`bumpBounce`) | no | Height (capsule) | `fiveFree` |
| 27 | **Out of bounds, shot clock, holding, throw-ins** | `src/rules.js` (`isOut` :559, `stepRules` :562) | positions, clocks | rules | no | none | rules on |
| 28 | **Getting open and guarding off the ball** (where a man goes) | `src/offball.js`, `src/offdef.js` | candidate spots, scored from facts | random candidate spots, then a deterministic score | candidate draws (section 2) | Speed (how far he gets) | `fiveOffFree`, `fiveDefFree` |
| 29 | **Running past, staying in front** (the slide, the first step, a cut) | the handler: `src/stance.js` :33-51, `src/player.js` :98-111, `src/movereal.js`; the bound defender: `src/defender.js` `stepDefender` :315-399; the L2 stance and assist :492-554 | top speed (Speed, every man), acceleration and braking (the handler: Quickness; every other man: `P.defAccel` 30 m/s², `HELP.accel` 18 for help steps), plant foot by angle (`movereal.js`), reaction `defReaction` 0.2 s (the bound defender follows where the handler was 0.2 s ago) | kinematics | no | Speed (all), Quickness (handler only), Perimeter defence (slide share and pull toward the guard spot, **only a person holding L2**: `defStanceOn` :489 needs `def.input.protect`, which bots set only with `l2Stance`, a study option, `src/bot.js:256`), Ball handling (speed kept through a dribble move, `moveCost` `src/stance.js:253`) | `ownSpeed` (M43), `moveReal`, `defStance`, `defAssist` |

## 2. The dice that are left

**Dice that decide an interaction (live by default):**
1. Jump-shot make roll, `src/shooting.js:270`, and the aim pick that makes the flight match, `:271` (`planAim` draws from the make map, `src/shotmodel.js:308-310`).
2. Layup make roll, `src/finishing.js:541`; a miss is labelled early or late by a coin, `:552`, and its aim picked the same way.
3. The block's bounce off the palm: wrist turn, tilt and firmness are random, `src/defender.js:733-736` (whether it is a block is not random; where it goes is).

**Dice that decide an interaction but are switched off by default:** free throws (row 17: need `foulsOn`); the dunk roll on Dunking (`dunkPhysics` 0, `src/finishing.js:539-541`); the older shot system's Gaussian aim spread (`shotStats` off, `src/shooting.js:286`).

**Dice in what a bot chooses or when (not the physics' answer, but they change what happens):**
- A bot's shot hold time: the green's centre plus a Gaussian error, spread from the `botTiming` slider (0.03 s) and IQ composure, `src/bot.js:310`, `:1265`, `:1363`; `src/botiq.js:107`. This decides green, early or late, and so the chance in row 11. It does not come from the shooting rating (the rating only widens the green the error has to land in). A person's equivalent is his own thumb.
- Decision delays: `P.botDecide` × (0.7 to 1.3 at random), `src/bot.js:344`, `:419`, `:782`, `:1286`; first think `:297`; throw-in wait `:831`.
- Crashing the offensive glass: `this.crashing = Math.random() < rate`, `src/bot.js:418`.
- Shot plan (three, mid or rim) weighted at random by ratings and tendencies, `src/bot.js:1215`; where to look for the shot, `:1226-1239`.
- IQ misreads: `iqGauss` in `src/botiq.js:99`, `:128`, `:138`, `:147` (ego, tempo, off-ball spot, poise noise).
- Off-ball and off-defence candidate spots drawn at random before scoring, `src/offball.js:58-61`, `:105`; `src/offdef.js:253-255`; the 1v1 teammate's wander, `src/teammate.js:206-207`.
- Trying another choice (`explore`, `src/bot.js:178-181`): 0 in play, so no draw.

Headless games seed `Math.random` (`sim/context.js:76`), so a seed replays exactly; in the browser the draws are recorded by the bug log (`src/buglog.js:81`). Seeding makes a game repeatable, not a shot: the same shot from the same spot can go in or not.

Not game dice: `src/fx.js` (sound and crowd, its own generator), `src/gallery.js:73` (ids).

## 3. Interactions with no rating at all
- **Passing**: speed, accuracy, release time, disguise: one speed and exact aim for everybody (row 1).
- **Catching**: a distance check, no hands, no fumble (row 3).
- **Picking off a pass**: fixed radii (0.75 m, 0.55 m); no anticipation or hands rating; only where a body can get to, by Speed and reach (row 4).
- **Poking the dribble, from the defender's side**: a fixed 0.8 m and 0.25 s for every defender (row 5). Only the handler's Ball handling counts, and only mid-move.
- **Loose balls and dribbles off a body**: bodies only (rows 8, 9).
- **Fouls** (off anyway), **out of bounds**, **screens** (none exist).

## 4. Every rating and where it is read

From `interact-today/rating-reads.py` (appendix) and reading each line. "Bookkeeping" = menus, panel, pricing, presets, stats record, kit copying; not listed again.

| Rating (key) | Read in play | What it changes | Finding |
|---|---|---|---|
| Three-pointers, Mid-range (`rateThree`, `rateMid`) | `src/shooting.js:119` (into `makeChance`, `greenWindow`); bots `src/bot.js:166`, `:1214`, `:1308` | the make chance only below 75; the green's width; bots' shot choices | above 75 the make chance itself does not rise; only the green widens |
| Free throws (`rateFree`) | `src/shooting.js:119` at the line | free-throw chance | **does nothing in a default game**: fouls are off, no free throws |
| Close shots and layups (`rateClose`) | `src/shooting.js:119` (jump shots under 3 m), `src/finishing.js:539` (layups); bots | chance below 75, green width | as above |
| Dunking (`rateDunk`) | `src/finishing.js:539` (only with `dunkPhysics` 0); `src/bot.js:1171` (bot decides to dunk), `:1214` (shot mix) | nothing about the dunk itself | **does nothing to a dunk; only bots read it, to choose** |
| Ball handling (`rateHandle`) | `src/stance.js:252-257` (`moveCost`, `moveExposeMult`); logs `:230`, `src/defender.js:452` | speed kept through a dribble move; the poke clock while the ball crosses in front | not read by pokes otherwise, by the dribble off a body, by passing or catching; bots do not use it to choose |
| Block (`rateBlock` → `defBlock`) | `src/defender.js:303` (read time, bound defender only), `:559` (hand width, all defenders), `:586` (contest, as max with Perimeter) | late jumps catch up; a wider hand; contest strength | for a defender not on the ball only the hand width and the contest |
| Perimeter defence (`ratePerim` → `defPerim`) | `src/defender.js:586`, `:588` (contest, closeout); `:492`, `:554` (L2 slide share and stay-in-front pull) | contest; a person's slide and pull | **for bots only the contest**: the L2 parts need a pad holding L2 |
| Rebounding (`rateRebound`, `defRebound`) | `src/player.js:139`, `src/defender.js:349` (`reboundAssist`) | how much a jump is steered toward a ball in the air | **only the man on the ball and his guard**; the other 2 (2v2) or 8 (5v5) men never read theirs |
| Strength (`rateStrength`, `defStrength`) | `src/contact.js:41`, `:42`, `:55`, `:105`; `src/defender.js:95`, `:206` (dunk hands); `src/bot.js:635` | push force; who wins a hand on a dunk | the bound off-ball man counts as 60 against the bound pair (`src/contact.js:44`, `tuning.js:414`) |
| Height, Wingspan (`plHeight`, `plWingspan`, `defHeight`, `defWingspan`) | about 50 play lines: reach, contest, block, dunk window, loose hands, catches overhead, capsule | reach everywhere | not read for the poke reach (fixed 0.8 m), the defender's grab radius (0.75 / 0.55 m) or the off-ball catch radius (0.65 m) |
| Weight (`plWeight`, `defWeight`) | `src/contact.js`, `src/defender.js:95`, `:206` | contact, dunk hands | as Strength: the bound off-ball man counts as 95 kg against the bound pair |
| Speed (`sprintSpeed`, `jogSpeed`) | `ownTop` `src/help.js:29` (every man, with `ownSpeed` 1), stance, finishes, look-ahead | top speed | works for everyone |
| Quickness (`accel`, `decel`) | `src/stance.js:33-51`, `src/player.js:98-111`, `src/movereal.js:18` (the handler); `src/intercept.js:140`, `:148`, `src/bot.js:544`, `:1104`, `:1112` (look-ahead for the handler, and the off-ball man reads the handler's) | the handler's acceleration below jog speed, braking and cuts | **only the man with the ball.** Every defender and off-ball man uses `P.defAccel` 30 m/s² (`src/defender.js:390`, `src/help.js:132`, `:331`, `src/teammate.js:57`, `src/offdef.js:151`) and the bound defender's cuts are rated from it (`realRateDef`, `src/movereal.js:19`); above jog speed even the handler uses `sprintAccel` (`src/stance.js:51`) |
| Vertical (`jumpSpeed` → `defVertical` by `kitVertical`, `src/players.js:248`) | jumps, shot hop and release height, block take-off, dunk window, rim reach | how high and how fast a man leaves the floor | works for everyone |

**Ratings read nowhere in play by default:** Free throws. **Read only by bots (to choose):** Dunking. **Read only for a person:** the L2 half of Perimeter defence. **Read only for the two bound men:** Rebounding, the Block read time, Quickness (the handler).

## 5. How often each interaction happens (counted, not watched)

`node interact-today/play.js <game> 5|2 <seed> 10 out.json` then `python3 -I interact-today/count.py out/*.json`. Default settings, all bots, full court, 10 game minutes (about 640 s of play). Wall time on this container: 5v5 about 115 s, 2v2 about 45 s.

| Interaction (log line counted) | 5v5 s1 | 5v5 s2 | 2v2 s1 | 2v2 s2 |
|---|---|---|---|---|
| Possessions / points | 77 / 91 | 80 / 77 | 88 / 96 | 82 / 109 |
| Passes thrown (throw-ins in) | 209 | 203 | 137 | 148 |
| of them throw-ins / bounce passes / lobs | 57 / 0 / 0 | 48 / 0 / 0 | 53 / 2 / 0 | 52 / 0 / 0 |
| Passes caught by a team-mate | 204 | 198 | 129 | 139 |
| Pass kept as it was leaving (lane shut, M99) | 2 | 3 | 4 | 1 |
| Shot or layup turned into a pass (M130) | 13 | 8 | 4 | 12 |
| Steals (all) | 22 | 30 | 17 | 20 |
| of them after a poke or a touch on the dribble / after a pass | 17 / 5 | 26 / 4 | 15 / 2 | 15 / 5 |
| Dribble poked loose (any defender) | 12 | 18 | 21 | 9 |
| of them by a man not guarding the ball | 5 | 5 | 5 | 1 |
| Bot reach-ins that landed / got nothing | 5 / 46 | 5 / 53 | 6 / 45 | 0 / 53 |
| Poke clock ran, then dodged or stopped | 13 | 20 | 17 | 16 |
| Dribble off a defender's body: lost / saved by his hand | 32 / 13 | 28 / 11 | 11 / 6 | 14 / 10 |
| Loose ball won by the first hand (M158) | 9 | 10 | 12 | 5 |
| Field goal tries / made (box) | 54 / 40 | 48 / 34 | 68 / 42 | 62 / 44 |
| Jump shots rolled / rolled in | 17 / 14 | 18 / 11 | 25 / 19 | 33 / 25 |
| Layups rolled / rolled in | 8 / 3 | 7 / 6 | 8 / 5 | 5 / 1 |
| Dunks let go by the hand (no roll) / dunk gathers begun | 27 / 33 | 21 / 25 | 26 / 36 | 23 / 26 |
| Contests read at a release / above 0.3 | 53 / 23 | 48 / 27 | 68 / 37 | 62 / 29 |
| Guard jumps at a shot / another defender goes up | 32 / 9 | 34 / 14 | 36 / 11 | 37 / 9 |
| Blocks (path met a hand, or a dunk stopped) | 4 | 3 | 13 | 4 |
| Missed shots / off the rim or board | 14 / 5 | 14 / 7 | 26 / 9 | 19 / 9 |
| Rebounds, offensive / defensive (box) | 3 / 7 | 2 / 9 | 2 / 22 | 4 / 13 |
| Box-outs begun / post-ups held | 2 / 12 | 7 / 1 | 7 / 2 | 8 / 4 |
| Two bodies meet (contact begun) | 1515 | 1418 | 733 | 601 |
| Help man chooses the rim | 187 | 209 | 357 | 354 |
| Turnovers / out of bounds (box) | 27 / 4 | 34 / 3 | 23 / 6 | 23 / 3 |
| Fouls / free throws | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

Reading it: the dice touch few moments: about 25 rolled shots a 5v5 game (17 jump shots and 8 layups) against about 200 passes and 25 dunks that are physics. "Ball secured overhead by the hands" (33 to 41 a game in `count.py`) is mostly a man taking the made ball out of the net (32 of 33 in 5v5 s1 followed a make), so it is not used as a rebound count; the box's rebounds are. Steals come mostly off the dribble (pokes, a touch, a ball off a body), only 2 to 5 a game off a pass.

## 6. Other findings worth the Mediator's eye
1. **Bots and people differ** in four places: the bot's chosen swipe lands in 0.12 s against 0.25 s for anyone else (row 6); a bot's shot timing is a Gaussian draw where a person's is his thumb (section 2); the L2 slide and stay-in-front pull from Perimeter defence are a person's only (row 29); a person's loose-ball and dunk-block hands wait a fixed `defReaction` 0.2 s while a bot's wait its own reaction + IQ lag (`src/dribble.js:146`, `src/defender.js:98`). The rule "the same for people and bots" is not fully kept by the first three.
2. **Fixed stand-ins where a body exists**: the poke reach 0.8 m, the grab radii 0.75 / 0.55 m and the catch radius 0.65 m ignore Wingspan; every non-handler accelerates at 30 m/s²; the bound off-ball man pushes as 95 kg and strength 60 against the two bound men.
3. **Rebounding** is only an assist to a jump's direction (`reboundAssist`), not anything about position, timing or hands, and only for the two bound men.
4. **Shooting ratings over 75** do not change the make formula directly; the effect comes only through the green's width (`greenSizePerPoint` 1.5% a point), so for a bot it comes through how often its random timing error lands in the green.
5. **Not built yet, though decided**: hands out at 200 ms and the fumble (M169, M170).
6. **No screens, no lobs from bots, no fouls** in the default game.

## 7. What I did not check
- Only the headless game (`sim/context.js`), bots on both sides, default settings. Not the browser, not a person playing, not online, not 1v1, not half court, not with fouls on, not the fast court (`tools/court/`).
- I did not watch any play: all numbers are counts of log lines. A row counts what the game wrote down; where a log line could mean two things I said so (the overhead-hands row).
- Ratings "doing nothing" are from reading the code (every reading line listed in the appendix), not from staged A/B games.
- I did not check the alley-oop or free-throw paths in play (they did not happen in the four games), the post-up beyond its spot and the contact model, or `src/oop.js` beyond its catch.
- Two seeds per format only: the counts vary game to game (blocks 3 to 13, pokes 9 to 21).

## Scripts (`interact-today/`)
- `play.js`: plays one headless game from the unpacked folder and saves its full log, box and possessions. `node play.js <game folder> <5|2> <seed> <minutes> <out.json>`.
- `count.py`: counts each interaction from the saved logs (regex per row, steals split by what came before). `python3 -I count.py out/*.json`.
- `rating-reads.py`: lists every line of `src/` that reads each rating key. `python3 -I rating-reads.py <game folder>`.

## Appendix: every play line that reads a rating key (rating-reads.py, 15955a0)
```
rateThree: play 5: bot.js:166 bot.js:1308 rules.js:24 rules.js:110 shooting.js:119
           bookkeeping 14: menu.js panel.js ratings.js stats.js tuning.js
rateMid: play 5: bot.js:166 bot.js:1308 rules.js:24 rules.js:110 shooting.js:119
         bookkeeping 14: menu.js panel.js ratings.js stats.js tuning.js
rateFree: play 2: rules.js:24 shooting.js:119
          bookkeeping 14: menu.js panel.js ratings.js stats.js tuning.js
rateClose: play 6: bot.js:166 bot.js:1308 finishing.js:539 rules.js:24 rules.js:110 shooting.js:119
           bookkeeping 14: menu.js panel.js ratings.js stats.js tuning.js
rateDunk: play 4: bot.js:1171 bot.js:1214 finishing.js:539 rules.js:24
          bookkeeping 14: menu.js panel.js ratings.js stats.js tuning.js
rateHandle: play 4: defender.js:452 rules.js:24 stance.js:230 stance.js:252
            bookkeeping 12: menu.js panel.js ratings.js tuning.js
rateBlock: play 2: rules.js:51 rules.js:71
           bookkeeping 14: animview.js menu.js panel.js ratings.js tuning.js
ratePerim: play 2: rules.js:51 rules.js:71
           bookkeeping 14: animview.js menu.js panel.js ratings.js tuning.js
rateRebound: play 6: player.js:139 rules.js:24 rules.js:51 rules.js:54 rules.js:71 rules.js:80
             bookkeeping 7: animview.js menu.js panel.js ratings.js tuning.js
rateStrength: play 12: bot.js:635 contact.js:41 contact.js:55 defender.js:206 players.js:254 players.js:255 players.js:256 rules.js:24 rules.js:51 rules.js:54 rules.js:71 rules.js:80
              bookkeeping 15: animview.js menu.js panel.js ratings.js stats.js tuning.js
plHeight: play 49: anim.js:94 bot.js:459 bot.js:567 bot.js:583 bot.js:635 dribble.js:81 dribble.js:129 finishing.js:14 finishing.js:20 finishing.js:28 finishing.js:69 finishing.js:80 finishing.js:117 finishing.js:220 finishing.js:366 finishing.js:507 finishing.js:750 finishing.js:751 handling.js:109 handling.js:163 handling.js:182 handling.js:189 handling.js:211 handling.js:234 help.js:67 intercept.js:138 pdefense.js:9 pdefense.js:25 pdefense.js:35 pdefense.js:125 player.js:36 player.js:37 player.js:39 player.js:50 players.js:254 players.js:255 players.js:256 players.js:264 players.js:267 reach.js:33 rules.js:24 rules.js:51 rules.js:54 rules.js:71 rules.js:80 rules.js:110 shooting.js:235 shotpose.js:15 skeleton.js:359
          bookkeeping 29: animview.js gallery.js live.js menu.js panel.js ratings.js stats.js tuning.js
plWingspan: play 33: bot.js:459 bot.js:567 bot.js:583 bot.js:635 finishing.js:14 finishing.js:20 finishing.js:117 finishing.js:220 finishing.js:507 handling.js:163 handling.js:191 help.js:67 intercept.js:138 pdefense.js:9 pdefense.js:25 pdefense.js:35 pdefense.js:125 player.js:37 player.js:50 players.js:254 players.js:255 players.js:256 players.js:264 players.js:267 reach.js:33 rules.js:24 rules.js:51 rules.js:54 rules.js:71 rules.js:80 shotpose.js:15 shotpose.js:121 skeleton.js:359
            bookkeeping 21: animview.js gallery.js menu.js panel.js ratings.js stats.js tuning.js
plWeight: play 12: bot.js:635 contact.js:41 contact.js:55 defender.js:206 players.js:254 players.js:255 players.js:256 rules.js:24 rules.js:51 rules.js:54 rules.js:71 rules.js:80
          bookkeeping 22: animview.js gallery.js menu.js panel.js ratings.js stats.js tuning.js
sprintSpeed: play 21: bot.js:370 bot.js:668 finishing.js:81 finishing.js:133 finishing.js:241 finishing.js:364 help.js:29 help.js:323 help.js:325 intercept.js:140 intercept.js:148 oop.js:22 oop.js:48 oop.js:80 reach.js:267 rules.js:24 stance.js:50 stance.js:102 stance.js:158 teammate.js:325 teammate.js:484
             bookkeeping 17: menu.js net.js panel.js ratings.js stats.js tuning.js
jogSpeed: play 18: anim.js:95 anim.js:114 anim.js:122 anim.js:732 fatigue.js:35 help.js:31 oop.js:46 player.js:107 rules.js:24 stance.js:32 stance.js:33 stance.js:38 stance.js:39 stance.js:44 stance.js:45 stance.js:51 teammate.js:466 teammate.js:484
          bookkeeping 15: menu.js net.js panel.js ratings.js stats.js tuning.js
accel: play 28: bot.js:544 bot.js:1104 bot.js:1112 defender.js:390 fatigue.js:80 five.js:54 help.js:8 help.js:132 help.js:312 help.js:331 intercept.js:70 intercept.js:78 intercept.js:96 intercept.js:140 intercept.js:148 intercept.js:150 movereal.js:18 player.js:98 player.js:111 rules.js:24 rules.js:53 rules.js:78 stance.js:33 stance.js:39 stance.js:45 stance.js:51 teammate.js:57 teammate.js:113
       bookkeeping 23: animview.js gallery.js menu.js menuplay.js panel.js ratings.js stats.js tuning.js
decel: play 15: player.js:85 player.js:111 rules.js:24 rules.js:53 rules.js:78 rules.js:362 stance.js:33 stance.js:39 stance.js:45 stance.js:51 teammate.js:12 teammate.js:13 teammate.js:14 teammate.js:21 teammate.js:322
       bookkeeping 8: gallery.js menu.js panel.js ratings.js tuning.js
jumpSpeed: play 15: bot.js:459 bot.js:598 finishing.js:13 five.js:243 help.js:67 help.js:236 intercept.js:138 player.js:134 players.js:248 rules.js:24 shooting.js:56 shooting.js:81 shooting.js:139 shooting.js:255 teammate.js:222
           bookkeeping 16: menu.js panel.js ratings.js stats.js tuning.js
defHeight: play 20: anim.js:121 defender.js:283 defender.js:285 defender.js:558 defender.js:647 defender.js:714 defender.js:769 players.js:254 players.js:255 players.js:256 players.js:265 players.js:267 reach.js:35 rules.js:25 rules.js:51 rules.js:54 rules.js:71 rules.js:80 rules.js:110 skeleton.js:397
           bookkeeping 10: animview.js menu.js panel.js tuning.js
defWingspan: play 14: defender.js:283 defender.js:558 players.js:254 players.js:255 players.js:256 players.js:265 players.js:267 reach.js:35 rules.js:25 rules.js:51 rules.js:54 rules.js:71 rules.js:80 skeleton.js:397
             bookkeeping 10: animview.js menu.js panel.js tuning.js
defWeight: play 11: contact.js:42 contact.js:55 defender.js:95 players.js:254 players.js:255 players.js:256 rules.js:25 rules.js:51 rules.js:54 rules.js:71 rules.js:80
           bookkeeping 10: animview.js menu.js panel.js tuning.js
defStrength: play 11: contact.js:42 contact.js:55 defender.js:95 players.js:254 players.js:255 players.js:256 rules.js:25 rules.js:51 rules.js:54 rules.js:71 rules.js:80
             bookkeeping 10: animview.js menu.js panel.js tuning.js
defVertical: play 17: defender.js:300 defender.js:305 defender.js:312 defender.js:352 five.js:129 five.js:248 help.js:63 help.js:64 help.js:145 intercept.js:141 players.js:248 players.js:253 players.js:254 players.js:255 rules.js:25 rules.js:51 rules.js:71
             bookkeeping 10: animview.js menu.js panel.js tuning.js
defBlock: play 9: defender.js:303 defender.js:353 defender.js:559 defender.js:586 defender.js:634 rules.js:25 rules.js:51 rules.js:71 rules.js:110
          bookkeeping 12: animview.js menu.js panel.js stats.js tuning.js
defPerim: play 10: defender.js:492 defender.js:516 defender.js:543 defender.js:554 defender.js:586 defender.js:588 defender.js:634 rules.js:25 rules.js:51 rules.js:71
          bookkeeping 11: animview.js menu.js panel.js stats.js tuning.js
defRebound: play 6: defender.js:349 rules.js:25 rules.js:51 rules.js:54 rules.js:71 rules.js:80
            bookkeeping 9: animview.js menu.js panel.js tuning.js
```
