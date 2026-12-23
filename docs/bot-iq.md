# Basketball IQ

Bots have a basketball IQ, a rating of its own that sits apart from their physical and shooting ratings and from
their tendencies (`src/botiq.js`). Ratings say how well a player does something. Tendencies say what they like to
do. IQ says how well they judge what to do. A smart poor shooter knows not to shoot. A low-IQ star takes bad shots,
misreads the defence and notices the shot clock late.

IQ never changes what the body can do. It changes what the bot believes and how it chooses, plus one execution trait, composure, which sets how steady its shot release is. The shot still goes
through the meter and the shot model like anyone's, so principle 1 (predictable outcomes) holds for bots too.

## The components

IQ is twenty named components, each 0 to 100, each driving one set of decisions (the full plan, with the components still to
come, is `docs/iq-spec.md`). A spec can be one number (every component that value), a level name, or a profile:
`{ overall: 70, vision: 95, selfKnowledge: 30 }` is a sharp passer who has no idea of his own range. The old names
`shotIQ`, `reads` and `defense` still work in a spec and set the components that used to share them.

| Component | What a low value does |
|---|---|
| `selfKnowledge` | Overrates its own shooting: a fixed ego of up to `iqEgo` rating points, plus a random error per range of up to `iqSelfSpread`, drawn once per bot. Thinks it hits the green more often than it does. |
| `shotSelection` | Doesn't avoid the long two. |
| `shotDiscipline` | Forces the shot it planned even with a hand in its face (a smart bot drops that bonus as the contest rises, `iqForce`). |
| `poise` | Adds random error (spread up to `iqNoise` expected points) to every option's score, so close calls go wrong more often. |
| `composure` | Releases its shot further from the green's centre: timing spread up to `1 + iqTiming` times its rating's at 0. The one execution trait, so a low difficulty misses more, not only chooses worse. |
| `contestRead` | Misses part of a closeout (sees up to 60% less contest) and ignores a defender smothering its jumper. |
| `blockRead` | Doesn't ask whether this defender would block the shot. At 100 the bot runs the block model (`blockHere` in `src/bot.js`, `defBlockModel` in `src/defender.js`) from where it expects the defender at the release (closing out, facing as now, jumping `defReaction` after the shot starts if inside `defBlockRange`), with the defender's own height, reach, vertical and block rating, at five timing and distance variations (a near miss counts part, `blockMargin` 0.12 m). The share it expects blocked scales the shot's value down and costs `blockLoss` (0.35 pts) for the lost ball; a low read sees only `(1 - g)` of it. `iqBlock` is the strength (0: never looks, the old bot). Calibration (12 games, tall 99-block defender, bots blind): shots it rates above 0.6 were blocked 62 of 69 times, shots it rates under 0.1 were blocked 2 of 128. Study: `node tools/block-aware-study.js` (1v1 half court, 16 games x 5 min, home bot IQ 100, only the defender changes). Before to after: tall 2.16 m / 2.34 m wingspan, block 50: blocked 26.9% to 7.3%, field-goal 31.0% to 35.3%, points a game 12.4 to 13.1; tall, block 99: blocked 22.8% to 4.5%, 13.4% to 17.6% field goals; average and small defenders unchanged (average: 25.5 to 25.4 shots, 17.8 to 17.8 points, blocked 2.9% to 3.0%). Bot-vs-bot games (12 half-court, 5 min): 1v1 points 44.3 to 44.8 and threes tried 15.8 to 16.0; 2v2 points 45.5 to 45.3. |
| `driveRead` | Sees lanes to the rim as more open than they are. |
| `vision` | Passes into lanes up to half as open as a smart bot needs, and values the pass less. |
| `readLagOff` | Sees the defender up to `iqReadLag` later. |
| `readLagDef` | Sees the handler up to `iqDefLag` later, so it slides and jumps at shots late. |
| `decisionSpeed` | Takes up to `iqDecideLag` longer to switch to a better option. |
| `clock` | Feels the shot clock late: at 0 it acts as if twice the time were left. |
| `flightRead` | Reads its own shot in the air badly: crashes at its usual rate whatever the shot (a smart bot crashes short shots and gets back after long ones, `iqCrashRead`). |
| `reboundPosition` | Crashes straight at the rim instead of the likely rebound spot (about 0.4 of the shot's distance out, toward the weak side). |
| `helpDefense` | 2v2 only: the off-ball defender helps late. Its help radius (5.5 m from the rim) shrinks by up to half of `iqHelp` and the handler must be up to 0.7 x `iqHelp` m past their defender before it reads them as beaten. The red second defender now plays at the game's difficulty (`iq: 'opp'`), as the first always did. Probe (16 2v2 half-court games, oppIQ 0, `iqHelp` 0 vs 1): home rim shots 69 to 81, points a game within noise (57.6, 58.4). |
| `offBall` | 2v2 only: a bot without the ball adds random error (spread `iqOffBall`, score units) to each spot it considers to stand or cut to (`src/teammate.js`), so it picks worse spots and cuts at the wrong time. Applies to a bot with its own IQ (the red side, which follows the difficulty); your own AI teammate stays at full IQ. Probe (16 2v2 half-court games, oppIQ 0, `iqOffBall` 0 vs 1): red scores 57.4 to 43.8 points a game. |
| `closeout` | A defender with no closeout discipline lunges up to `iqCloseout` (0.6 m) closer to a handler who is not driving than its guard spot, instead of arriving under control. Probe (20 half-court games, home bot IQ 100 against this defender, everything else at 100): home scores 54.7 to 77.5 points a game, shots 1302 to 1776, FG% 49.8 to 63.3. |
| `pace` | Draws a tempo error each possession (spread `iqPace`, expected points, added to going for a shot spot): rushes some possessions, stalls others, whatever the defence does. Probe (20 half-court games, everything else at 100): the spread of seconds into the shot clock at the shot went from 4.7 to 6.3 s, the mean stayed 5.8 to 6.2 s. Other measures move a little through the shot mix (points a game 52.9 to 45.8). |
| `anticipation` | Looks ahead on a loose ball: can it be there before the ball is dead or an opponent gets it? Misjudges its own speed and the opponents' by up to `interceptNoise` of it (drawn once per chase), so it sometimes runs after a lost cause and gives up on a gettable ball. Probe: `npm run loose-study` (chases taken and skipped, sprint seconds). See "Look-ahead" below. |
| `foulDiscipline` | Lets itself get close to the other body: gives away up to `iqFoulRoom` of `botFoulRoom` (0.75 m), so on defence it steps into the handler (blocking fouls) and with the ball it runs into the defender (charges). Probe (20 half-court games, everything else at 100): fouls a game 9.4 to 14.8, offensive fouls 9 to 111 in all. |
| `scouting` | Doesn't scout: a smart defender sags off a poor three-point shooter out past 6 m (up to `iqScout` m) and crowds a great one. |

**Look-ahead (anticipation).** Before a bot runs after a loose ball it predicts the ball (`src/intercept.js`: flight with
drag, bounces, spin, roll, the lines) and its own earliest meeting with it from its position, velocity, acceleration and
top speed, and the opponents' the same way. It goes only if it can be there before the ball is dead (out of bounds) and
not more than `interceptMargin` (0.35 s) after an opponent; otherwise it gets back on defence (the offence) or keeps its
guard spot (the defender). It decides `0.6 x react` after the ball goes loose, then holds the call for 0.2 s. Its skill is
read through one door, `botIq('anticipation', bot)`: the `anticipation` component. Low
skill misjudges its own speed and the opponents' by up to `interceptNoise` (0.4) of it, drawn once per chase, so it
sometimes runs after a lost cause and sometimes gives up on a gettable ball. At 100 it draws no random numbers.
`interceptOn` 0 gives the old bot back (every loose ball chased). The game has no sprint energy or fatigue yet; when it
has, the actor's top speed and acceleration in `icBodies` are where it goes in. `tools/loose-study.js` measures it.

IQ 100 judges everything it can see exactly. That is how the bot played before IQ existed, with one change: it no
longer forces its planned shot over a contest (`iqForce` 0 brings the old bot back). Full IQ draws no random numbers.

Every bot, whatever its IQ, also takes a moment to change its mind: once another option becomes the best, it keeps
doing what it was doing for its decision time (`botDecide`, 0.2 s ±30%, a person's 150 to 300 ms) and then switches
to whatever is best by then. Low reads add up to `iqDecideLag` on top. This is what makes a bot feel less like a bot:
it can be caught by a quick change of direction instead of answering it on the same frame. On top of that, every bot
already sees the other player as they were its reaction time ago (`react`, 0.18 s).

**A shot in the air.** Bots no longer stand and watch until the ball hits the rim. From the release, after their
reaction and decision time, the shooter either crashes the glass or gets back (to the top in half court, past half
court in full court). A smart one crashes short shots and gets back after long ones, and crashes to where the
rebound is likely to land: about 0.4 of the shot's distance out, toward the weak side for an angled shot. The
defender boxes out the crasher (`src/contact.js`). Once the ball comes off the rim, both go for it as before.

Every strength is a slider in the tuning panel's Bot IQ folder (design principle 7).

## Difficulty

Difficulty is the opponent's IQ (`P.oppIQ`), not its ratings. The Builds screen (Play step 2, or the pause menu) has a Difficulty row
(Rookie 25, Pro 50, All-Star 70, Superstar 85, Hall of Fame 100) and a Basketball IQ slider for anything in between.
The opponent's build and ratings stay what you picked, but a low IQ's composure widens its shot timing, so it hits the green less often: in 12 bot games each, the home bot shot 23% on Rookie, 29% on Pro and 42% on Hall of Fame against the same defender. The default is Hall of Fame: the opponent you already played
against.

## The proof: `npm run iq-study`

Each row is a home bot with a shooting build and an IQ, playing half-court 1v1 games against the same opponent (a
balanced build with 75 everywhere, IQ 70), on the same seeds. The poor shooter has 30 from three and 40 from
mid-range, but finishes like anyone (75 close and dunk). The good shooter has 88 from three and 85 from mid-range.

40 games of 5 minutes per row (`npm run iq-study -- --games 40`):

| Home bot | Pts/poss | Margin | Win% | 3PA share | Rim share | FG% | 3P% | Contest | TOV% |
|---|---|---|---|---|---|---|---|---|---|
| Poor shooter, IQ 20 | 0.639 | -33.1 | 0% | 37% | 55% | 28.7% | 6.2% | 0.5 | 21.1% |
| Poor shooter, IQ 50 | 0.722 | -22.1 | 0% | 18% | 76% | 37.5% | 5.9% | 0.57 | 25.1% |
| Poor shooter, IQ 100 | 0.896 | -6 | 13% | 0% | 96% | 34.9% | 0% | 0.6 | 4.5% |
| Good shooter, IQ 20 | 0.957 | -17.9 | 5% | 57% | 26% | 33.2% | 26% | 0.59 | 14% |
| Good shooter, IQ 50 | 1.087 | -8.8 | 18% | 50% | 23% | 37.1% | 29.3% | 0.57 | 6.8% |
| Good shooter, IQ 100 | 1.058 | -2.7 | 33% | 28% | 31% | 39.3% | 36% | 0.55 | 2.7% |

Read it like this:

- **IQ changes the outcome on its own.** The same poor shooter scores far more points per possession with high IQ,
  because it stops shooting threes and goes to the rim, where its ratings are fine. With low IQ it believes it can
  shoot and keeps firing.
- **Ratings still set the ceiling.** A smart poor shooter can't become a good shooter. It can only stop wasting
  possessions.
- **Low IQ costs possessions too.** Low reads drive into a shut lane and get stripped or run out of bounds.
- Rows are 40 games each, so differences of about 0.05 points per possession between neighbouring rows are noise.

## Running back (M43, `ownSpeed` on)

A defender bot (the on-ball defender, `src/bot.js` `defenceMove`; the help defender, `src/help.js`; the 5v5 placeholders) scores
**run back** beside **guard** (worth 1): `P.botRunBack` x (metres the ball is ahead of it on the way to its rim / 4) x (0.5 + 0.5 x how
near the ball is to that rim, 1 at the rim, 0 at 28 m) (`runBackScore`, `src/help.js`). It runs back while that beats guarding: it
leaves the stance, stands up and runs at its own top speed for the paint between the ball and the rim (`runBackSpot`, 2.5 m out); level
with the ball the score is 0 and it guards again, in its stance once near its guard spot. Full court, live ball only. `botRunBack` is a
slider (Defender folder; 0 = never) for later training. Logged under DEFEND ("runs back", "back to guarding").

## Protecting the rim in transition (M47, `botRimFirst`, needs `ownSpeed`)

In a transition possession (it started with the ball more than 14 m from the rim it attacks, `transitionNow`, `src/help.js`) a defender
bot scores **protect the rim** beside **stop the ball** (the on-ball defender's guard, worth 1), **guard my man** (the help defender's
spot, worth 1) and **run back** (M43); the highest wins (`rimFirstScore`). It is `botRimW` (6) x (1 - the ball's distance to the rim /
28 m) x (0.5 + 0.5 x the ball's closing speed / 7 m/s) / (1 + teammates already between the ball and the rim, within 2 m of its line) x
(1 + `botRimBody` x (this body's reach plus vertical - the attacker's), 0.2 to 2) x `botRimOnly` (0.5) when this defender is the nearest
to the ball and no teammate is within 3 m of it. Protecting, it runs upright to the rim's front on the ball's line (`botRimDepth` 1.5 m
out) and squares up facing the ball. Every weight is a slider (Defender folder). Logged under DEFEND ("protects the rim (score ...)",
"leaves the rim"). People's defence and half-court defence are untouched.

**Through the finish (M48, `botRimGather` 1, `botRimJump` 1, inside `botRimFirst`).** A gather is the finish coming, not the ball
stopping: while the ball handler gathers (`pl.finGather`: the ball secured, the hips sink, the plant brakes) or is in the air for a dunk
or layup (`ctl.pending.finish`), the closing speed the score reads is at least `botRimGather` x his closing speed when the gather began
(the gather's own `closing0`, the speed his take-off is built from; a finish from the flight, M45, keeps its first step's), so the
protector does not step out as the dunker brakes (`finishThreat`). A help bot protecting the rim then reads the take-off after its
reaction time (react + defensive read lag) and, from its own body (reach, vertical, top speed), whether a hand can get to the ball's
point over the rim when the finisher's palm gets there (the plan's `T` at `tA`); if it can it steps in and jumps so its top meets the ball
(`rimJumpNow`, own vertical), otherwise it stays down; logged under DEFEND ("reads the dunk: goes up with it" / "stays down"). The
on-ball bot's shot jump (`defenceMove`) already covers finishes. Only the on-ball defender's hand enters the dunk chance today
(`defContest`), so the help bot's jump changes what is drawn and the bodies, not the roll.

## In code

- `src/intercept.js`: `icPath` (the ball's future), `icIntercept(actor, path)` (the earliest meeting; reusable by any AI decision), `icChase` (the chase decision), `icBodies`.
- `src/botiq.js`: `IQ_TRAITS`, `IQ_LEGACY` (old names), `IQ_LEVELS`, `iqTraits(spec)` and the `BotIQ` class. Each judgement the bot makes goes
  through one small method (`ratings`, `contest`, `lane`, `noise`, `planBonus`, `scout`, ...), so a new trait or a
  new use of one is one method and one call site.
- `src/bot.js`: `new Bot({ iq })`. `iq: 'opp'` reads the menu's `P.oppIQ` live. The bot logs its IQ, and what it
  believes about its own shooting, under `BOT` the first time it decides.
- The headless sim: `npm run sim -- --rules half --home-iq 30 --away-iq overall=80,selfKnowledge=100`, and `homeBot` /
  `awayBot: { iq }` in `runMatch`.
- Bots ask the game's own tests, not their own copies (CJ, 16 Dec: "it should only action things it can do"). `botDunkAsk` (M7, M9):
  a dunk only when the body could dunk from there (`botBodyCanDunk`). `botFinishAsk` (M44, Bot IQ folder, 0 on main, 1 on /test/): a
  layup or dunk tap only when `finishFor` (`src/finishing.js` 35, the shot stick's own test: on the floor, in front of the rim, in
  range and closing; R2 only for a dunk it would give) says so for a press now (`botFinishFor` in `src/bot.js`). In the air it waits to
  land; on the floor with no finish a `shoot` choice is a jump shot with a full hold and a `drive` keeps driving. Until the press
  (the flick window) the tap asks again every step, and if the finish has gone it becomes a full jump-shot hold from the same tilt.
  Left over: a change in the press step itself (contact with the defender, `src/contact.js`, or braking out of a dribble move,
  `src/movereal.js`, dropping the closing speed under `layupMinClosing`, `src/finishing.js` 49), which the bot cannot see before it
  happens, as a person could not.

- Getting the ball is news (M129, `botCatchSee`, 1; CJ, 19 Dec: "they'll do a sequence of moves before i can observe who has the ball"). `botDecide` only
  held a bot back when it changed its mind; with the ball new in its hands it had no mind to change, so it acted at once. `newsStep` (`src/bot.js`) keeps when
  the ball last came off a hand, a body, the rim or the glass; `seeBall` makes its first choice wait for `react` + `readLag` + `botDecide` (±30%) + `decideLag`
  from then, and at least `botCatchHands` (0.2 s, an estimate) from the catch. A rebound in layup range off the rim or glass waits for the hands only. Meanwhile:
  over `moveSpeed` it keeps its line at its speed, and lets the stick go if its run and a 6 m/s² stop would take it over a line; slower, it holds the ball (L2 with a
  man near). It then chooses on what it sees a reaction time late, having watched the others while the ball flew. Throw-ins have their own clock (M89).
- He decides while the ball flies (M145, `botFlightThink`, 1; CJ, 20 Dec: "they dont need to wait after they catch because they're making the decision in flight"). The same sum, with
  three changes. The clock of a pass starts with the first frame of the passer's wind-up (`NEWS.wind`). There is no wait for the hands (`botCatchHands` only counts with it at 0), a put-back
  included: one rule for all news. What he chooses rests on the floor as it was that whole time ago, the others run on the way they were going (`Bot.eyes`, `takes`), and so does his last look
  at the lane as he lets go of a pass off the catch (M99). The catch starts the act: a shot at once, without the stick's flick wait (`atOnce`); a drive's first step; a pass with a longer
  wind-up, out of the hands `botPassHands` (0.25 s, an estimate) after the catch, in which he turns to the throw and draws the ball in (`passTurn`, `src/passing.js`). `fivePassRead` knows of
  that longer wind-up. His mind made up but his run taking him over a line, he brakes first. Time left over: he runs on, or squares up to the rim on his pivot foot.
- A check ball is news too (M183, `placeSee`, 1; from ZBallSwarm, CJ, 22 Dec: "go for it"). A restart that puts everybody in a new place (`rulesPlaceYou`: a check ball, the opening ball, a free throw) empties what
  the bot with the ball remembers (`newsPlaced`, `src/bot.js`): before, he acted on his first step on where everybody stood before the whistle, and shot over a man he took to be metres off. Now his reaction and decision time run
  from the restart, on the floor as it was set up. The guard's own old picture is M179's (below). He still shoots over a man he sees when his own sums say so (a three with a hand near, about 1.29 against 1.10 for playing on).
  `node tools/check-ball-case.js` (`--person`: your player stands in front of him).
- He looks where he stands (M187, `lookStill`, 1). The stick that squared him up while he looks (M145) was a step too: with a man within `stanceRange` (4 m) the hips turn to the rim by themselves (the square stance), so all it did
  was carry him about 0.35 m at the rim, into that man. Now he takes no stick there, nor when he faces the rim already; with nobody within 4 m only the stick turns a body, a person's too, so there he still takes it, a step with it, till he
  faces the rim. Not for one who came in over `moveSpeed`. `node tools/check-ball-case.js --person --look --gap 1.0`; `node tools/catch-still.js --look 5 --size 2 --seeds 1-2` (the same catches, off and on).
- A new job, the same eyes (M179, `freshEyes`, 1; CJ, 22 Dec: "Yes"). A bot sees a man where he was a reaction ago (0.18 s, plus his IQ's lag). He kept that in a list he added to only while he had the job, so a bot who
  became the guard on the ball went for his first 0.18 s by where the man he guarded last had been, seconds before. Now the list is made again from where that man really was (`NEWS.floor`, `floorPast`, `looksAt` in `src/bot.js`)
  whenever he takes the job up or his man changes, so he sees him as late as ever and never later. The same for a bot with the ball and the men around him (`hist`, `histO`), and for the guard's body (`def.hist`, `defLook` in
  `src/defender.js`: where he faces, and all that Red 1 guards by in a person's game). A man who was put somewhere else he has not seen yet: till a reaction has gone by he goes on as he was going. A guard who gets the
  job in the middle of a step chooses his stick there and then (`guardNow`); before, one step of the stick from the last time he guarded turned him and cost a plant foot. How he then gets to his place: M189, below.
- A guard arrives as a body can (M189, `guardArrive`, 1). A bot's stick as the guard on the ball was full until 0.45 m from his place, so at 7 m/s he ran past his man. Now he comes no faster than his own body can still brake from
  (`guardArrives`, `guardBrakes` in `src/bot.js`: `realDecel` and his quickness, as `stepDefender` does it), against how the place moves with the man as he sees him: behind a man who runs away he does not slow down, and could still stop
  where that man would. A man with the ball in his hands is stopping (a pivot foot, two steps), so then the place stands still (`manHeld`). The same for running back, for the rim, and for the dribble he reaches at (`reachIn`: it goes with the
  man, and at a full run the reach took him past); not for a loose ball, nor for a box-out or a post-up, where he goes to lean on a body (`sealLimit`). He is still beaten by a man who goes the other way while he is arriving:
  turning round costs him a plant foot. `BD=1 SWITCH=guardArrive node mediator/checks/new-guard.js stand|drive <seeds>`.
- He looks before he dribbles (M102, `dribbleRoom`, 1). `bounceDies` (src/bot.js) runs three bodies ahead to the first bounce, about 0.28 s: his own (stance, braking, plant), the ball (hand, push, steer) and his guard, seen as late as he sees anything and going to a guard's place or, where a guard would, at the ball; then it asks whether the ball would meet the guard's body on the way down or back up to the hand (M153; with `dribbleTouch` 0 the old rule: `pickupCrowd`, `pokeGuard`). No room the way he means to go: the nearest of eight ways, with L2 or without, that has (and lets him stop inside the lines), kept to till the bounce. No way at all: a dribble is worth no more than what he would have with a dead one (a pass, a shot, the ball held), so he does one of those, live; with 2 s left of the 5 he goes anyway. Measured: the ball's place is right to 0.14 m (middle case), his guard's only to about 0.6 m. `node tools/dribble-room.js`.
- He keeps his dribble away from bodies (M159, `dribbleAway`, 1). Twice a dribble (the ball off the floor, the ball back at the hand) `aheadOf` runs his next bounce ahead, till the ball is back in a hand: his body, the stance and the hand change his stick would bring (`autoHand`), the ball, and every man within 6 m, seen as late as he sees anything (the guard goes to a guard's place unless he has been seen standing for 0.3 s; the others run on). The least gap to a man's body gives the chance that they meet, `bounceMeets`: 35% at 0.2 m inside him, 23% at nought, 10% at 0.7 m; a ball that meets a man is lost 60% of the time. Both are measured (`node tools/dribble-away.js --games --fit --set dribbleAway=0`), not chosen: his own run and the ball he has right to about 0.1 m, a man near him only to 0.3 to 0.7. If what that costs the way he means to go is more than `hysteresis`, he weighs the others: eight ways with L2 or without, half speed, on the spot (a person's stick, so the hand follows from the way). A way is worth his choice's score from where it leaves him (a drive: `driveWorth` there; a spot: a second later costs what a second of the clock is worth to him), times the chance he keeps the ball, less `blockLoss` when he does not. The best one is also what the drive, the spot and the reset are worth when he weighs them against a pass or a shot (`bodyCost`). Pokes are not in it.
- He reads a closeout where it can really end (M161, `catchShoot`, 1; CJ, 21 Dec: "that seems like we wrote in a rule that they have to be moving, so catch and shoot was essentially
  eliminated"). Before, a man running at the shooter was read his speed now x 0.45 s nearer, as if he never braked: one 3 m off at 6 m/s came out on him, and the open man's shot was worth 0.35
  of itself (`smother`). Now `botNearAt` (src/bot.js) moves him as the game moves a guard (`guardStep`): to his place, `defGuard` off, at his own top speed, changing his way no faster than
  `realDecel`, for the shot's own time to the release (`BOT_SHOT_HOLD`, meter fill x green). That distance feeds the smother, and the contest and the block where it is nearer than their
  measured leads (`contestLead`, `blockLead`). IQ still blurs all three as before (`iq.contest`, `iq.smother`, `iq.blockSeen`). The receiver's plan for a pass (`meetPlan`, src/teammate.js)
  reads the men the same way, to the moment his shot would leave the hand, may now also **stay** (stop or stand where he is, feet set, turned to the rim, no hop), charges the time until he can
  shoot (the flight, and the stop and turn a meet leaves) rather than the flight alone, and charges the way to the rim only when the possession, not his shot there, is what he is worth.
  `node tools/catch-shoot.js --staged` stages both; without `--staged` it reads every catch in bot games.
- He sees every man who can be on him at the release, not only his guard (M172, `catchShootAll`, 1, inside `catchShoot`). `botManAt` (src/bot.js) reads each opponent from where
  he last saw him (his `react` plus IQ read lag ago: `viewAll`'s five in 5v5, in 2v2 his guard and the helper kept as late, `histO`) over that time and the shot's hold: a man coming at the
  shooter (faster than a man standing, 0.3 m/s, on a way that passes within `defContestRange` of him) or nearer the shooter than the man he guards goes for the shooter himself; his own guard
  otherwise goes to his place; anyone else goes on the way he is going. Each speeds up at `defAccel` (as the game's defender does, measured staged) to his own top speed and brakes at
  `realDecel`. The nearest at the release is the read (`seenAtRelease`, `nearAtRelease`); the contest and the block ask every man so read, each with his own build, and the receiver's plan
  (`meetPlan`) reads the same way. The `smother` is gone with it: the man near the release is in the contest and the block already, so he counts once. With it off, M161's read.
  `node tools/catch-shoot.js --staged --m172` stages a helper running at an open shooter, the same helper standing, and one too far.

## Kept apart from the rating budget

IQ is not part of the player rating budget for now: it sits outside it, like a coach's read of the game. Whether it
should cost budget points is an open question for CJ on the board.
