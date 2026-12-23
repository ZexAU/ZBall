# Asked for, plans, and parked tasks

Moved out of `mediator/TASKS.md` on 23 Dec 2026, word for word, to keep that file short. **Live**: the Mediator writes every request of CJ's into the first part the same turn, in his words with the date (Mediator rule 9). Agents and checkers don't need it.

## Asked for, not yet a task (Mediator)

- **Behind the back and through the legs, found in Ball trial C (CJ, 24 Dec 01:20):** "my goodness we even have behind the back through the legs moves on trial C (specifically)". Nobody built them: C knows one order, "the other hand", and the ball flies there past wherever his body and legs happen to be. The ball does not touch him in that trial, so some go through a leg and not between them (`lab`, results 18). Wanted: keep them happening; know which it is (behind, between, in front) from where ball and legs are; **his own legs never stop or bend the ball** (CJ, 01:22, in `docs/DECISIONS.md`): where it is free, aim it a little clearer of the shin, never at the price of the move; later let the player ask for one, as the game's right stick does today. After topic 23, for the ball on the new man.
- **He loses the ball by himself in Ball trial C (CJ, 24 Dec 01:26):** "we know that physics are still applying to an extent in trial C (specifically) because i made him lose the ball". In 432 scripted runs with the help on it never got away (`lab`, results 18), so his thumb finds what the script does not: the help reaches only as far as his arm, past that the ball is loose. It also runs against principle 2 (the ball is lost only through another player's action). Look for it when topic 23 comes in, and try sticks like his; which of the two gives way there (a little more help, or a turn that waits for the ball) is what trials E and F show.
- **The swarm on set moves (CJ, 24 Dec 00:10):** "write it as a brief as we've done before. explore the concept of having a set animation such as ours, and what we would need to seamlessly blend our body part calculations into the next. swarm, for, against, argue, suggest etcetc. we're still in the infinite usage zone so we should use it where it'll help get us over these humps". On `lab`: 14 into a set move, 15 breaking off and out of it, 16 which parts stay calculated and who leads, each researched and checked; then 17, one side for, one against, a referee. Its verdict goes into M196 (the 180). **24 Dec 00:32: "i feel like this system is getting us somewhere. it feels promising"; 00:33: "reminder, we're still in infinite usage week":** three more topics put up by the Mediator: the ball on Trial A's man, two ways (18 the ball and its arm worked out, 19 the ball part of the search), each a page he steers blind; 20 a fuller pool (ACCAD, RoboMoCap if it opens), a page "Trial A2", and the list of recordings that would help most.
- **"how floaty our player feels" (CJ, 23 Dec 23:18, trying L2 on defence):** measured on his defender (`mediator/checks/l2-person.js floaty`): 0.23 s from the stick to 7.0 m/s, then 1.13 s and 4.0 m to stand again; the stick thrown back carries him 4.0 m further. He starts about five times as hard as he stops, and his legs run on while he brakes. Three parts: the creep after an L2 stop (M195, now); how hard he brakes without L2: **dropped**, he tried 9 and it is "still floaty" (23 Dec 23:45); a movement that carries the stop, one can see: the leg kicked down, the halt, the rise into the sprint (`docs/DECISIONS.md`): the first move of the next build of the new body, with real starts of about 7 m/s² (21 Dec 13:32).
- **A coast and a stop as two things (a text CJ pasted as "a suggestion", 23 Dec 15:02, from another AI, about NBA 2K; no sources in it):** let go of the stick and he runs out slowly; a stop on purpose (L2) sinks the hips and brakes in two steps. Today letting go is already the hardest brake a body has, so there is no difference. Checked by the Mediator: the idea is right for the look (the recorded stop of M191 does those steps) and for what L2 should mean (M193); its numbers are not (0.75 s from 7 to 8 m/s; measured: 1.5 s and 6.9 m from a sprint, Harper 2022, braking hardest late, not early). A longer coast without L2 would make overshooting worse, so it waits until he has felt M193. Also in it: a quicker stop into a pull-up jumper with the ball (0.35 to 0.45 s, unsourced).
- **L2 to a spot off the ball (from CJ's words of 23 Dec 14:57, "run to a spot without overshooting"):** M193 covers L2 at the man with the ball. The same help away from him (a help spot, a shooter before the pass arrives) comes after, if he likes it.
- **A research swarm for the new body (CJ, 23 Dec 04:51):** "perhaps another swarm of sorts, or a research swarm. i have so much usage". Research, not a build swarm (DECISIONS "How we work", 22 Dec 00:29: back to basics, no pieces in bulk). On `lab`, topics 04 to 08, each a researcher and a checker: recordings of a run and a start (04), stops, turns and cuts (05), stance, slide, backwards and pivot (06), catch, shot, dribble and finish (07), and how others join recordings under a stick (08). He starts them through the director. Once checked they feed the moves after M190 (the order in the Mediator handoff); CJ judges the best clips by eye, as in M188, before one is used. **Back and read, 23 Dec 12:20:** all ten jobs Done, every check says it mostly holds. The clips for each move: the order in the Mediator handoff; the first six go to him in M191. Missing everywhere: a run of 6 m/s or more, a cut on one hard step, a dunk, a block, a step into a shot.
(The left-overs of 19 Dec are in `mediator/HISTORY.md`, "Left over, 19 Dec".)
- **CJ playing the swarm build `all3` (23 Dec, from 02:55), his words, to pick the next piece by:**
  - 02:55, liked: "some of the passing moment are so cool in the swarm build. they have weight, and team mates like to pass when you're open. they pass a lot off jump shots at the start of a 2v2. so they go for the shot, then quickly realise it's bad". Where it most likely comes from (the swarm's own count, `reports/round3.md` on the branch `swarm`, 2v2 half court, 16 games a setting): passes a trip 0.58 before, 2.21 with `planBody` alone (bots plan with the bodies men really have), 1.11 with `placeSee` alone (ours since M183), 2.05 with all four. `planBody` is also the one with too many open dunks in 5v5. The pass out of a shot is ours too (M130).
  - 02:56: "and i "blocked" a ball from behind of someone doing a dunk. stole it straight out their hands". The hand on the ball at a dunk is ours too (M128, `dunkTouch`), not a swarm piece. 02:57: "nope looked great. they're just so rare in the real game it's probably overtuned, unsurprisingly". So: keep the look, make it rarer by its causes. Counted already: 2v2 dunks between bots go in 40% on `all3` (123 tried in 16 games, `reports/round3.md`) and 45% on ours (4.9 made and 4.3 blocked of 10.9 a game, `lab`, 03); the NBA 88% (`data/reference/nba-dunks.json`). M154 (a bot sees how risky his dunk is) takes the bad tries out; whether a hand from behind gets there too easily is not measured.
  - 02:59: "that there's just as much body blocking, often more. cause ours would weirdly stutter step with intertwined legs. this one you just hard stop cause the legs dont glitch as much". Staged by the Mediator (one run each, a man sprinting past a man who stands still, by how far his line is off the other's middle; s from the touch till he is past): 10 cm off: ours 0.59 s, `all3` never gets past; 20 cm 0.43 / 0.59; 30 cm 0.33 / 0.45; 40 cm 0.20 / 0.24; dead centre both stop. So he is right, and the likely reason is that a real body needs longer to get going again after the bump (`ballOwnBody`). **To settle with the real bodies when they come in:** a man who clips another turns his shoulder and slides by, as far as his line, weight and strength allow (`src/contact.js` says he should: "redirected, not stopped dead").
  - 03:01, liked: "bots seem to space the floor really well. my ally kicked it out to me then ran straight back to the 3 line as a gunner." Which piece does it is not known (his ally is a bot off the ball: `offOwnBody`, `planBody`, or ours).
  - 03:01, where he gets blocked: "bit of both, mostly me trying to run straight for rebounds". So partly a box-out doing its job (a man between him and the rim); what is missing is a way round or through it that shows: the shoulder, the swim, the push by strength.
- **From M183 and its check (23 Dec):** (a) **a three over a man right on him is worth too much:** Red's bot shoots over CJ at every check ball, at 62 to 70% with him standing there and about 33% with him jumping (the NBA: 32% with a man within 4 ft). It belongs to "Shots by physics, calibrated" below, which is the next swarm piece the Mediator would bring in, once CJ has played `all3`. (b) With fouls on, the game can freeze at a free throw (`this.shot` left over from a layup begun as he was fouled; `freeThrow`, src/bot.js; 1v1 seed 121, 1146.68 s): with the other foul faults. (c) Why Red's bot shoots where Blue's plays on: most likely 8 cm of height; not proven.
- **From the check of M150 to M168 (23 Dec):** a hand drawn too fast for one picture in a shot (2v2 seed 25, 139.62 s): look once M178 draws the body. `tools/dribble-away.js` ends in FAIL on its "2 m off" line: mend it with the next task there. The sim's jump shots go in 66.5% against 38.8% in the game of 20 Dec evening: read its numbers again before it learns anything.
- **From M177:** both follow-ups are tasks since CJ's yes of 22 Dec 20:38: M179 (the new guard's old picture; Not done 23 Dec, he runs past his man; M189 Not done too, a quick drive beats him; topic 09 on `lab` found the cause: M192, with CJ's yes), M181 (where the men will be). **From M175:** in a bot's 2v2 pass a quick give-back still bounces off the man who has just passed (`bindFor`, 0.4 s; mended for a person's pass only).
- **A bot at a check ball (22 Dec):** he acts at once on where everybody stood before the whistle: `NEWS` (src/bot.js) is not emptied by `rulesPlaceYou` (src/rules.js). ZBallSwarm found it (job 5, `placeSee`, branch `r3-5-shot-sense`); the Mediator ran its staged case on `main` at 9238c3f, 2v2, seeds 31 and 32: his man misjudged by over half a metre at 36 of 37 check balls, a shot first at 32 of them. The fix is one line; its check there: holds up with a warning (he sometimes drives into a blocked dunk instead: 12 of 67 made). CJ's yes: "go for it", 22 Dec 20:47: M183 (Done, 23 Dec).
- **From M155 and M165 (22 Dec, Done):** (a) a dribbler's ball handling does almost nothing against a hand (95 against 50: 4.6 and 5.1 pokes per 100 s of dribbling, inside chance), since M155 took the clock away that handling stretched; the defender's perimeter rating does nothing either. CJ asked, "Ball handling against a hand". Fits his rule that seeing it is reaction time (DECISIONS, 21 Dec 23:39), so handling would be how quickly he gets the ball out of the way, never a chance. **CJ, 22 Dec 23:11:** "ball handling is dribble moves and not getting the ball stolen ... but how do we enforce "pull the ball away quicker" without invalidating steals due to the physics ... i think our physics side would invalidate one or the other. either you have good ball handling, and you can react to a steal, move it away, and it never gets stolen. or the opponent has poor ball handling and is never quick enough"; on fouls: "a poor stealer is sloppy and hits the hand? a good ball handler avoids the contact? or baits it in". **The Mediator's answer (CJ, 23:16: "yeah go for it"; M185 is the first version, its check M186):** not all or nothing, because nobody can move a ball that is between hand and floor, and a hand from close is there (0.11 to 0.4 s out, mostly 0.25) before anybody can react. Handling does two things: a tighter, lower dribble (less time out of the hand, nearer his body) and a quicker move once he has seen the hand; a person's move stays his own stick. Seeing it stays reaction time. The spread to measure first: how many hands get there (now 6% in 5v5, 11% in 2v2, 18% in 1v1) at handling 50, 75 and 95; neither end near 0 or 100. **Fouls, later:** today's reach-in asks how near the ball was to the dribbler's hand; with real hands it can be the hand that meets the arm and not the ball. A sloppy reach and a bait then come by themselves (he pulls it, the hand arrives where the ball was). Fouls stay off till the bodies are right (DECISIONS, 18 Dec 02:58). **Left for after M185:** a bot who sees a hand coming makes a move, or shows the ball to bait it; the defender's perimeter rating. (b) Hands that twitch out for under 0.1 s (about 80 a game in 5v5): look at it once M178 draws the arms.
- **For the new body, later (CJ in the M188 chat, 23 Dec):** the hard stop turned round into a sprint, as a 180 (Stop 3; 127_15 to 127_20 not opened yet); the same stop as the way into a catch and shoot on the run, like Curry; feint clips 5 and 6 as a catch into a dribble; Tight turn 2 and 4 and the wide turns with a dribble through the turn; 102_20 "a little ball defend half fake", 102_21 "a little extender cross fake". A two-footed stop (143_02) for a two-footed jump: "HIGHLY doubt we'll ever implement".
- **New legs from the one-shot motion sandbox (branch `motion-oneshot`, bdc3ce6; CJ, 22 Dec 14:43: "motion chat is done, please read and advise").** Checked by the Mediator 22 Dec, on seeds that chat did not use: `check.js` reproduces its drill table at 1.9 m, and passes at 1.75 m; at 2.21 m (CJ's body) one drill misses (a guard sliding with him, legs cross in 6 of 480 pictures). `game-check.js`, the game's own bodies drawn both ways, today -> new: legs of two men meet 34 -> 0 a minute (2v2, seed 201), 22 -> 3 (2v2, 203), 76 -> 2 (5v5, 202); planted feet that slid over 5 cm 10% -> 0, 4% -> 0, 23% -> 0 (worst single one 12.6 cm, 5v5). Scratch count, not kept: the step rate is the same as today's at every speed (3.2 to 3.4 a second at a jog), so its higher stance count is today's sliding stances breaking up, not busier feet; ankles faster than 18 m/s against the body (a foot that jumps) 62 to 106 per man a minute -> 2 to 3. Sheets looked at (cut180, pair, finish, frontPivot, slide, sprint); nobody has watched it move. Not in its report: the front pivot bends a joint over 5 deg past its limit in 63 pictures at 1.9 m. It draws legs and a plain arm swing only: no dribble, shot, catch or dunk arms. The brief's "36 to 69 cm" was the Mediator's mistake (the old classic gait; the game plays the planted one).
  **CJ, 15:39, after steering it: "tried it, it feels crazy good. not perfect, and likely misses a couple "game" steps, but if i was building an olympics simulator, i'd start from this": M178, waiting for the specifics he is adding (15:40). The port takes the whole body the sandbox draws, not only legs and hips as first advised (the T30 lesson).** Advice: bring the legs and hips into the game as one task (drawing only, so the regression must equal the baseline with it on too), behind one switch, the arms, shots, catches and dunks staying today's. It would also answer M174's follow-up (a). First CJ's eye on the sandbox (entry "New legs"). CJ, 22 Dec 15:38: "if it's still wrong then it should go back to the sandbox right? or to a research swarm to figure out what we can do, and then back to the sandbox". So: what he sees wrong is mended on `motion-oneshot` first, never in the game; a `lab` topic only where nobody knows what right looks like or two tries missed. Known faults for that round: the front pivot's joint, the 2.21 m man beside a sliding guard, plant feet down too briefly at 135 and 180 deg, half the 45 deg cuts on the inside foot, a man's own shins brushing.
- **The research rules are out of date (CJ, 22 Dec 01:29):** "btw this exists because the current research system is out of date. not sure if the brief covers that part" (the copy text and `After: the research queue`, rule 21). Rules 22 ("A research brief", `QUEUE.md` on `overnight`) and 28 (a C-brief checks it) still describe the old queue; the console doc's example is a "New director" entry. Part 1 of the console doc (22 Dec) has the new way: a branch `lab` (README, HANDBOOK.md, QUEUE.md, `job.py` from BOTBREAK's `lab`, briefs/, results/, work/), a topic is a researcher job and a checker job, run by a director (a Claude Code project with threads, "ZBall Director", no repo of its own); Mediator rules 12 to 14 there replace our 22 (research part) and 28; the "Read by the Mediator: <date, time>" line; a "New director" entry with copy text and `After: the research queue`. CJ, 01:30: yes. Done 22 Dec: `lab` set up (13c4b32), rules 22 and 28 rewritten (old text in HISTORY), the director's first message in `docs/PROJECT-INSTRUCTIONS.md`, two entries under "Waiting on CJ, not a task", taken off 22 Dec 14:41 (the console reads `lab` with the ZBall Director since 14:40; the director set up by CJ at 14:34). The old queue was empty (no brief left on `overnight`); CJ, 01:45: the old ZBall Research project can go.
- **From M174 (22 Dec, Done; the follow-up of CJ's feet tangling, one allowed without him, but it changes the look: feel check first):** (a) a drawn ankle reaches up to 0.53 of a man's height from his hips in every game, far past a real stride, and puts each man's feet inside the other when bodies touch; (b) after the check-ball reset the drawn feet stay away from the body for about 0.6 s; (c) the swarm build's replay crashes when restored from a later checkpoint (`helpMove`). **From M176 (22 Dec):** `npm run check:dunk` fails on main ("RIM steered along the rim: 2 of 128", air dunks of the big man; there before M176) and `dunk-window-check.js` crashes outside `npm run check`'s settings: mend or retire those two lines.
- **Your own dunk as high as you can (CJ, 22 Dec 00:38 to 00:41):** M176.
- **Swarm build, P5 (CJ, 22 Dec 00:41):** "physics wont let you get the hsot in if you move a lot during the wind up. ie. jump in a direction, hold the stick to shoot, green it, it'll fall short almost every time". With P5 when its turn comes: a green release on the move must allow for the body's own way (passes already aim off for it, src/passing.js 144).
- **Square always to the team-mate (CJ, 22 Dec 00:37):** M175.
- **A rebound jump aide (CJ, 22 Dec 00:35):** "need a slight jumping aide when going for a rebound. if you're coming in at pace, you'll jump, get the rebound, then fly metres past the base line". Fits his Rebound aide (DECISIONS "Bots and IQ", 21 Dec 23:47) and the take-off rule of dunks (M131: the take-off keeps his way only as far as one plant foot can turn and slow him). 00:37: the swarm build; "it's basically just give players a bit of a deceleration assist if they're jumping towards a lose ball towards the basket"; a bug log if he can. Then a measure-only task (in the swarm build bodies run faster at the top, 8.5 m/s).
- **Feet tangling (CJ, 22 Dec 00:18 to 00:21):** M174.
- **Shots by physics, calibrated (CJ, 22 Dec 00:27; DECISIONS "Design and feel"):** with the swarm's P5 when its turn comes: the spread set so real rates come out, the % measured from it and checked, misses tuned by eye ("a 17% bad miss can't always mean brick city").
- **The slow step into a shot is a special move, not every shot (CJ, 22 Dec 00:14 to 00:15, playing the swarm build):** "they really love their 1-2 slow step leading into shots"; "to be fair it's awesome, just not realistic that it's every shot. like giannis' special is through the chest, slow step then up. he's one of the only players in existence than can do it cause the athleticism and strength required. these guys do it like it's nothing". Wanted: kept, but rare, and only for bodies with the athleticism and strength for it. On main it was never seen, because the ball was lost before (CJ, 00:18), so main cannot tell whether it is a swarm piece or M147's strides: a measure-only task finds where it comes from.
- **I7's answers (CJ, 21 Dec 18:28 to 23:47; DECISIONS "Design and feel" and "Bots and IQ"), each a task when its turn comes:** passes in a cone narrowed by Passing and widened by pressure, the rating also changing the ball; Quickness physical only, a passing-lane IQ; Rebound and Block kept as a player aide (sooner off the floor, hands drawn to the ball); bots see only what is in front of them; an Earlier badge; percentages only after the play, the log shot attempts only; catch or tip by the hand, one-hand interceptions rare; nerve and the heat check as personality and tendencies. The catch model goes into M170.
- **After M156 (20 Dec; not CJ's words):** four more checks run on the classic look nobody plays: `shot-compare`, `traj-check`, `dribble-scale-check`, `crossover-hand-check`. His yes was for the jump shot only; M156 moved one in 18 minutes and found a real fault by it (Done 20 Dec): ask him for the rest once that fault is mended.
- **From the I briefs of swarm 1 (21 Dec, not CJ's words; they feed I7, which decides, so no task before CI7 is Done unless CJ says):** (a) a defender's quickness is never read: every guard and off-ball man speeds up and stops alike (`P.defAccel` 30 m/s², about four times a body, I2; I1, I3); (b) a jump shot lets go about 0.6 m higher than measured people, and the same legs jump 1.08 m shooting against 0.70 m defending, so jump shots are hardly ever blocked and dunks take most blocks (I4); (c) a contest costs a three about 25 points against about 9 in the NBA, and the block or perimeter rating does more than the body (I4); (d) defenders switch men about twice a possession in 5v5 with no screens (I10); (e) fouls exist only round the ball, and free throws are a roll, 9 in 10 in (I10); (f) no screens at all (I10); (g) a person defending has no swipe a bot has (`reachIn`, I1).
- **Left over from M159 (21 Dec, verdict; not CJ's words, its follow-up needs his yes):** (a) square on and facing a man, each bounce he sees would meet still meets him about as often as before (28 to 31%): he meets the case less, the bounce is no safer; (b) "went on" with a bounce seen to meet still meets a man one time in five (about 4 a game in 5v5), "another way" one in six; (c) most balls that still meet a man came off bounces seen as clear; (d) M162: dribbler and man overlap by half a body for 0.1 to 0.2 s (3 of 10 strips); (e) `dribbleAway` is still in `NIGHT_OFF` of `tools/stall-find.js`, to come out with the next task that touches that file.
- **From M169 (21 Dec, not CJ's words):** (a) hands out for a loose ball a man goes for (no passer's beginning; one place must draw every chaser); (b) at a shot off the catch one arm goes straight out for two pictures (M160's take into the shot); (c) the online guest does not see the hands go out (drawing only).
- **From M168 (21 Dec):** `tools/swing-sheet.js` without `--shots` stops with an error (before M168 too).
- **A building swarm (CJ, 21 Dec 13:13):** "my concern there is similar misses in the past with research and tasks, in that we'd be applying its conclusions how we interpret them, which may not end up in the correct results. so my proposal was let them loose on the copy code and actually implement it in their sandbox and see the results. that way we can get a swarm to do the busy implementation work instead of us doing it 1 by 1 and catching issues slowly." CJ, 13:15: start now, not after CI7 ("we could swarm implement it and say thats not right and just get them to work on bits again"). Brief X1 written 13:20 (`REVIEWED.md` "With the director", branch `overnight`); files for the director on his PC, `stall-runs\swarm3\`. It runs in its own repo, `ZexAU/ZBallSwarm` (CJ made it 13:19; the Mediator has push access and set it up: `start` is the game at ae294f0, `main` the brief and research). Read its results there.
- **From swarm 2 and I9, I11 (21 Dec, not CJ's words):** (a) a jump shot waits 117 ms before anything shows, for a flick move that is switched off (F1); (b) a pass or shot turns the body 90 to 135 deg in one 8 ms step (F1); (c) a quickness-99 body starting sideways from standing takes a 0.17 s plant and is slower to 10 m than a 50 (CB1); a standing about-face takes 0.18 s, the slide 4.6 m/s, 3 m/s in under 0.1 s (B1, held up by CB1: too fast, by how much has no source): with M123; (d) whether a bot crashes the boards or gets back is a random draw at every level, and the ±30% on decision time lets a Rookie decide faster than a Pro (CD1); a bot knows its own make chance exactly (D1); (e) no goaltending: a block on the way down above the rim counted (I11); no outlet look after a rebound (I11); (f) with fouls on, a game froze at a free throw in G1 and in G2; (g) defenders start for a pass only once it is thrown, so the lane sum is wrong (I9); (h) in 5v5 a steal ends one trip in three, open shots go in 89% (G1); full-court 1v1 is mostly a coast-to-coast dunk, 2v2 half court two 1v1s (G2).
- **Left over from M150 (21 Dec, not CJ's words), before the sim learns anything:** (a) a learner must be able to choose to pass out of a shot (today it happens by the odds), and to throw while in the air; (b) what is still off: its verdict, line 3; look again after the next batch of games.
- **Left over from M153 (21 Dec, not CJ's words):** (a) every loose ball, rebounds too, goes to a man for being near (`defSecureReach` 0.75 m, `HELP.grab`, `pickupRange`); M158 mends it for a dribble only. (b) A team-mate's body still lets the dribble through. (c) Sprinting into a set man now loses the ball before the bodies meet, so there are fewer charges.
- **Left over from M157 (20 Dec, faults seen by the Mediator, not CJ's words):** (a) when somebody else takes the ball while the shooter's arm is still up, the arm drops in one picture; (b) a shot let go from the floor before he jumps (1 of 21 in 2v2, none of 18 in 5v5), and probably a free throw, the same code, keeps the straight arm and the pulled shoulder. Small; with the next work on the look of the shot.
- **Left over from M102 (20 Dec; (a) is not CJ's words, (b) is from his "he picks up his dribble at full court", 18 Dec 20:30):** (a) a game can stand still to the horn: a defender's hands take the ball in the same step as the basket counts, and the throw-in then belongs to nobody (`ctl.state` 'opp' with `rules.inbound` set; seen once, 2v2, with a version that is gone). Count it in tonight's games (frozen, or a throw-in nobody fetches), then a task. (b) Dribbles that die on a later bounce as he brings the ball up: 5v5 about 21 a game beyond 12 m, still the larger half of CJ's complaint. Now M153 and M155: it is a rule about nearness, not the ball.
- **A new Mediator from the dashboard (CJ, 20 Dec 14:01, yes 14:11):** rule 25. The console's button is in and pushed (its chat, through CJ, 20 Dec 14:56): it opens ZBall Mediator and copies the text of rule 25 with date and time; the shared write-up has it. It worked on his PC (BOTBREAK's first handover, 20 Dec; told 15:05), so the text is not given in chat as well. Open: ZBall's own first handover.
- **Branches, left from 19 Dec:** four old ones were put to him in a line each and not answered (dribble-hand-switch-pops, project-thread-bsbsxo, -gtgfk2, -wofhph); `research/intent-gap` is merged and can go.
- **From the review of M147 (20 Dec; not CJ's words):** (a) beside a man he touches, the physics moves a body up to five times the step it asked for (27 cm for 5; mended inside a finish only): goes with M123. (b) `node sim/test.js` has three FAIL lines on main, all a person's L2 stance (sliding round the handler, far from him at full speed, 2v2 help): the same on 68b7b30; the test or the stance, not traced. (c) `traj-check` (the jump shot of the short man) failed once in four runs (again on 21 Dec, once in four), so `npm run check` can stop at random there too (it may hang on the page's clock as `shot-live` did: M152's cure).
- **From M149's Results (20 Dec; not CJ's words):** `attack` loses 0.3 after 2.5 s (`attackStuck`, src/bot.js) also while he is bringing the ball up and getting nearer, where he is not stuck.
- **From the night of 19 Dec (not CJ's words):** real basketball's 8 seconds to get over half way are not in the game (docs/rules.md). M149 mends the cause without it; the rule itself is CJ's to want or not.
- **From M146's Results (20 Dec):** in 2v2 the passer reads the lane to where his man stands, not to where he will step (`mateLane`, src/bot.js), and looks only at his own guard.
- **From M132's Results (19 Dec):** an online host's bug log crashes in the replay (`npm run check:buglog` part 3), and so does the 5v5 log of 19 Dec 00:38; goes with the online check below. A man's legs in the air settle once a drawn picture, not by time (src/anim.js 788): faster on a faster screen, looks only.
- **From M142's Results (19 Dec):** in Tools > Animations the next scene waits while red has the stolen ball.
- **From M113's Results (19 Dec):** `npm run check:online` fails on clean main with six lines (passes to the friend, body sizes). To be looked at before anybody plays online.
- **Before a tuning run (research room, 18 Dec, bridge-to-game.md section 8):** the box score and shot record reconcile to 0 (M75 checks,
  a fix follows); the defence adapts to what is working (threat, `docs/research/gamemodes/threat.md`), else the best play repeats forever;
  wider mirror builds (five different builds, the same five on both teams, or guard, wing and big worlds); held-out NBA measures never
  tuned to (assisted share, usage spread); a floor on play variety; a pool of earlier bot versions to play against (league training).
- **Every overnight run keeps its raw material** (Mediator, 18 Dec 04:11, after CJ 04:08-04:10): each game's stats record and its log
  (or as many logs as the disk allows, up to 25 GB), not only the summary line, so new questions can be answered without a re-run.
- **Fouls stay off until bodies are right** (CJ, 18 Dec 02:58: "fouls are broken ... a random arm glitch causes a foul when nothing really
  happened"). Idea from the research room, not a task yet: shadow fouls (record each would-be foul and the body parts, without calling it).
- Backlog (CJ, 18 Dec 01:31: "M58 can be backlog, we should focus on the game"): M58, no dunk monkeys: wingspan and weight limited by
  height from the sourced data (physical-limits.json brief4.wingspan, LIMIT_BMI), every build number audited. The full task text is in git
  (a261611, mediator/TASKS.md); re-open it as written.
- Backlog (CJ, 18 Dec 00:35: "ignoring the gather until later, likely list it as backlog"): the dunk gather is two-handed, then one hand
  goes up; today the drawing slides the ball between hands in the rise (M50 Results, `skelHandSwap`), so it floats off the palm.

CJ's requests, in his words, until each becomes a task or he drops it. Finished, dropped or overtaken ones: `mediator/HISTORY.md`.

| Asked | CJ's words | State |
|---|---|---|
| 19 Dec 00:37, 00:46 | Rewind: "not sure if it's possible but a rewind would be amazing, assuming it wont jumble the logs"; "jump back is a fine idea, basically just a shortcut to me scrubbing back"; "stepping sounds good" | Next task after M110: a tape of what was drawn (about the last minute): scrub, step back, jump back to the last basket, turnover or mark, any camera; the live game waits and goes on where it stopped; nothing is simulated, the log untouched. Not "go back and play on differently" (it would split the log and the stats) |
| 19 Dec 00:46 | Inspect: "the thoughts can be good. i pause the game, i tab though the players and can inspect everyone on the floor including their stats, personal profiles. this ties well with the massive stats page integration and unique player system" | After the tape: paused, go through all ten: what he is weighing and the scores, whom he guards, his box score, build, ratings and tendencies. Roadmap lines 3 and 4; ask CJ then how much of the profile belongs in it |
| 19 Dec 00:46 | Instant replay: it "only holds its worth if it can make use of camera cuts, angles, slow motion, replay a key moment. without that it's the same as me pausing and scrubbing back". Clip: "same thing as instant replay but a good stretch goal" | Stretch goals, after the tape: a replay that picks the key moment and cuts between angles in slow motion by itself; then saving it as a video |
| 19 Dec 14:29 | from M124's Results: `npm run check:online` fails on main ("the host draws the wrong sizes" every time, other lines now and then) | waiting list; not traced: the game or the test. Before anybody plays online |
| 19 Dec 04:16 | "as well as a move to private repo tomorrow" | on hold (CJ, 04:19: "we'll leave it public till we can discuss it further"): nobody changes it before that talk. First: which GitHub plan he has (on Free, Pages does not serve a private repo, so the play link would go down); then what reads the repo without signing in (his PC's update and overnight scripts, the agent console, the chats' access, the site's timed deploy) |
| 19 Dec (inbox, taken 04:14) | "Read nba-2k-locomotion-engine.md in C:\Games\Claude\ZBall\docs\research" | waiting list. The file is on his PC only, not in the repo (6.8 KB, 18 Dec). The Mediator reads it, checks its claims, and tells him what we could use |
| 19 Dec (inbox, taken 04:14) | "when starting a new game, introduce the players and their stats (team introductions, basic broadcast presentation)" | waiting list |
| 19 Dec 00:34 | From M69's Results (the Agent): a bug log from CJ's browser drifts in replay after 18 to 48 s; restart the replay at each 10 s checkpoint in the file. **And, found by the Mediator 00:50 on CJ's own 5v5 log: it does not replay at all** ("computeColliderMovement" of undefined): `bugRestore` meets nine of the ten men through other men first and makes them anew, without their mover; matched to the live men by `id` it runs, but leaves the file 0.04 s after a mid-game checkpoint. The log also records four men of ten | Not yet a task; M69's one follow-up (rule 16). Wanted soon: CJ watches 5v5 and sends 5v5 logs. Written when M107 and tonight's run are out of the way |
| 19 Dec (inbox, taken 01:14) | "momentum from stopping. bots will pick up a loose ball, try and stop, but they keep their momentum cause we haven’t implemented a hard stop or our 180" | M123 is the first step. With the movement plan (launch, brake, 180; concerns 1 to 4 of 16 Dec). M107 took out the part where he got the wrong speed as he picked it up; what is left is the missing hard stop (bots gather at 4 to 7 m/s and need two steps). Re-watch after tonight, then the next movement task |
| 19 Dec (inbox, taken 01:14) | "for decision making we currently have it choosing options. when the training data becomes open ended, how do we assign names to what the bots chose to do" | Waiting list, belongs to M108 and what follows. The Mediator's proposal, for CJ: the record keeps what happened (who went where, what the ball did), never a name; alike plays are grouped by that; each group gets a plain description by itself ('man nearest the far rim leaves as the shot goes up'), and CJ names the ones worth a name |
| 19 Dec (inbox, taken 01:14) | "L2 during R2 on offense idea: enable pivot, keep momentum, for real spin moves" | Waiting list, with the movement plan and the moves. Today L2 with the ball turns his back to the man and caps him at 2 m/s (protect), and the pivot only exists on a held ball. A design question first (what L2 gives up, how the turn steers), tried in the motion sandbox |
| 16 Dec, 18:57 | Reversing (playing /test/, Realistic movement): "the character slows down until zero, then spins, then runs the other way like normal. it's missing the launch from the sandbox entirely" | Movement concern 1 of 4; "Plan: movement" above |
| 16 Dec, 18:57 | Starting: speed "about right, minor interpretation based on stats i'd say. he does push off but only in the literal definition. his entire body remains stiff, one leg pushes, then the run starts, so that part needs major work" | Movement concern 2 of 4 |
| 16 Dec, 18:57 | Stopping: "slows to a halt very slowly. the release of the stick is the intention to stop so the player should do similar to the 'end of run' turn, where they brace and stop much faster (at least not accounting for minor shifts in movement, like small movements left and right, this part is hard to explain)" | Movement concern 3 of 4 |
| 16 Dec, 18:57 | 90 degree cut: "technically fine in movement feel, but his legs flail badly" | Movement concern 4 of 4 |
| 16 Dec, 18:57 | With the ball: "can be ignored for now because basic movement is still very bad". What else differs from the sandbox: "can be investigated after 1 through 4 are done" | Parked until concerns 1 to 4 are done |
| 16 Dec, 20:51 | Sandbox with his pad (M2): "straight line mimicking the sandbox functions perfectly as it did. the second you try and run in a circle, it gets comical" | Measured by the Mediator from CJ's recording (16 s, jog, 180, sprint, then circles; replayed in the sandbox at 51b7f3a): on the circle the stick stays 50 to 100 deg ahead of the run, so `cutTick` (over 30 deg at over 1.1 m/s) fires a full brake-penultimate-plant cut about every 1.75 s; speed swings 7.1, 3.4, 5.3, 2.0, 4.7, 2.5 m/s; no steady curve is ever run. With falls on, he falls at 12.1 s ("balance point landed 9 cm outside the new foot"), a slip at 12.7 s (1.3 body weights of sideways grip needed) and again at 13.7 s; hip extension asked 15 to 18 deg past its limit at 10.0, 11.7 and 13.6 s |
| 16 Dec, 20:53 | "he also falls back under his own weight, i raised it as an issue that his legs sit in front of the centre of gravity" | Measured: the sandbox's balance point is its movement root (`PH.com` equals `C.pos`), and against it the planted feet sit 19 to 31 cm behind while running (median) and level when standing, as a runner's should. No number tracks the drawn body's own centre of mass, so what CJ sees (mass behind the legs) is not measured anywhere yet |
| 16 Dec, 21:00 | Agent's proposal in M3: one range for wingspan and the defender's height too (they still use their own ranges) | Not yet a task; small; after M4 shows what breaks at the ends |
| 16 Dec, 21:22 | M4 findings (the body is not asked): bots choose a dunk from a rating and a fixed distance (`bot.js` 444, not `dunkWindow`), steals and blocks from fixed ranges (`bot.js` 566, 614; `defender.js` 143), the defender's jump is a fixed 0.7 m; at 1.50 m a player makes 0 of 48 close shots; at 2.40 m 16 to 19 steals a game against 2 to 4 at 1.90 m; post-up and jump-stop pivot poses break at both ends; the player's body width is 0.30 m at every height (`player.js` 4) | Bot dunk choice: M7. The rest not yet tasks |
| 16 Dec, 21:48 | From M5: starts far too upright (trunk 0.22 rad against about 0.8 rad in real starts), matching CJ's start concern ("his entire body remains stiff, one leg pushes") | Not yet a task; sandbox, after M6 |
| 16 Dec, 21:48 | From M5: in the 180 the trunk leans back 19% of the time and the weight sits over or ahead of the feet while braking (real players keep it behind) | Not yet a task; sandbox, after M6 |
| 16 Dec, 22:00 | M7 follow-ups (Agent): the bot asks the body again up to the press (decision-to-press gap: 2 of 605 dunk decisions laid up, and dunk decisions turning into jump shots); `pickPlan`'s rim plan asks the body too; fix the counting tool's away-row labels | Gap: M9. Others later |
| 16 Dec, 22:08 | From M6: on tight circles (r 4 and 2 m) the drawn centre sits behind the feet a little more often and further than on a straight sprint (p10 -25 and -31 cm against -19); cause unknown; no real-world reference for forward-back balance on a curve | Next sandbox task, after CJ says how he wants it judged |
| 16 Dec, 22:08 | From M6: with Curves on, the sandbox's Cuts test is worse (slips 2 to 3, worst joint 11 to 25 deg); the 90 deg stick-jump cut slips and falls (also before M6) | Not yet a task |
| 16 Dec, 22:15 | Sandbox, CJ's pad: sharp turns short of 180 are a jumble of legs; "anything that changes direction uses that animation, and the launch pivots slightly compared to the 180 version" | Two misses (M14, M15); outside review answered 16 Dec 23:40; M17 measures what both reviewers agreed on; pass lines rewritten after it |
| 16 Dec, 22:15 | Sandbox: "i then did a large arc where he stayed quite acceptable, but body leans way too much" (measured: planned lean median 21 deg, up to 36 deg at r 1 m and 2.7 m/s, which is tan(lean) = v^2/(g r); trunk roll median 17 deg) | Paused by CJ, 16 Dec 22:19: "let's pause the lean concern until we get everything else smooth". Open question for then: the amount (less grip, wider or slower arcs) or the way he leans (stiff pole, head tilted) |
| 16 Dec, 22:15 | Sandbox: "he also still sits futher back than his feet although only after running around for a time" (measured: standing root 5.3 cm behind the ankles after running, 0.0 at the start) | M11 (diagnosis) |
| 16 Dec, 22:20 | M8 causes still without a task: (1) the sim's default `oppBuild: 'mirror'` (`sim/sim.js` 45) makes both sides attack with the home build in every headless measurement since 14 Dec; (3) starting a game from the background game can save your build into the away kit (`src/menuplay.js` 92, `src/players.js` 215). The skewed measurements need re-running | After M12 and M9 |
| 16 Dec, 22:20 | CJ's exact symptom (drawn body shrinking and growing with possession) is not reproduced by M8 | Mediator asked CJ for a bug log and how he started the game |
| 16 Dec, 22:28 | From M12: two body conventions (defenders and off-ball players: origin at the reference `FEET`; the attacker: own origin), `FEET` used 36 times in 16 files | Debt; M13 works around it without changing them. A cleanup task later, when it blocks something |
| 16 Dec, 23:19 | From M13's check: the drawn height of a 2.20 m player swings with the role (top 1.70 m defending, up to 1.89 m attacking); a defensive crouch may be the "shrinking" CJ saw | Waiting on CJ's bug log |
| 16 Dec, 23:19 | `npm run check:online` does not repeat in the Agent's workspace (fails on different steps with and without a change) | Not yet a task; a check that does not repeat cannot judge a pass |
| 17 Dec, 02:12 | From M19: the hold-the-centre term uses the previous step's pose; the pelvis spring lags a moving planned height in cuts | Not yet tasks; after M22 |
| 17 Dec, 02:26 | **Build testing programme (its own item, CJ: "im VERY excited for that"):** archetype tournaments as diagnosis (passing builds low: teamwork; threes high: defence or shot rate), training data, best combinations and team compositions, then randomised build tests for the strongest stat and tendency combinations once the game is stable | Decisions Part B section; `docs/ai-architecture.md` section via M23; tasks once the game is stable enough (CJ's call) |
| 18 Dec 20:20 | 5v5, with a bug log: "just saw an awesome play at th eend of this. red had two passes that lead to an open bucket" | **What good looks like, CJ's own example** (`mediator/buglogs/2026-12-18-2019-good-drive-and-kick.json.gz`, commit 14279e6, before M97 and M98; log time 4375.7 to 4380.3). Steal; Red 3, crowded and out of dribble, passes 6.2 m (pass 1.83 against 1.00); Red 2 drives while the drive is best (2.25), and when the defence closes on him the drive falls to 0.91 and the pass to Red 1 rises to 1.94; Red 1 shoots the open three at once (shoot 5.48), made. Nothing scripted: the scores changed as the floor did. When M98 or training changes the weights, count plays like it (a drive, then a pass as the drive closes, then a shot within 1.5 s of the catch) before and after: they must not become rarer |
| 18 Dec 15:28 | 5v5: "or better yet, their team mates learn to back up the ball carrier, but that is all for training to decide im sure" | 5v5 step 3 (free movement, not yet written): going back to a handler under pressure must be one of the things a player can choose and its score can see (how pressed the handler is, whether he has a pass); no rule tells them to |
| 17 Dec 18:05 | From M45 and M47: (1) bots never air-dunk (no bot holds R2 in the air; a bot that rebounds near the rim could ask the air test); (2) the 5v5 placeholders have no run-back or rim option; (3) the air dunk's hand speed (4 m/s) is a chosen number | (1) and (3): no task; training decides how often bots use it, and rare is fine (CJ 17:55); (2) with the open off-ball actions |
| 17 Dec 16:45 | From M43: (1) in transition the on-ball defender picks up the ball at his guard spot instead of getting to the rim; defenders reach the paint first in only a quarter of transition plays; (2) a bot help defender never jumps (no block attempts from help); (3) with fouls on, free throws per attempt 0.59 to 0.62 (NBA 0.24), and the free-throw stall (M35) stops a game | (1) next task, framed as a scored choice (stop the ball or protect the rim), not a script; (2) with blocks by contact (T24); (3) A19 |
| 17 Dec 15:50 | From M38 and M42: (1) a bot's actual hold runs about 12.5 ms past its plan (one physics step), so its jump shots lean late (33% late, 9% early); (2) in 5v5, open jump shots make 12% with 63% green (not timing; untraced); (3) `sim/match.js`'s zone table and the research room's `measure.js` should read the new `fga` and `noBasket` flags | Not yet tasks; (1) small; (2) measure after M43; (3) small (the research room owns `measure.js`) |
| 17 Dec 15:20 | From M29: 303 loose-ball fouls called while a three is still in the air in 24 1v1 games (16% of threes; both players chase the rebound before it lands), and 470 shooting fouls on misses | Fouls are a known bug (CJ, 17 Dec: he plays with them off). Not yet a task; with the fouls work |
| 17 Dec 13:30 | From M35: a loose ball nobody chases (the off-ball players never chase, every chaser counts them as "there sooner"; about 1 to 2% of game time after M36); a bot fouled on a layup never takes its free throw (once; CJ plays with fouls off) | Not yet tasks. Loose ball: with CJ's open off-ball actions (11:52). Free throw: small, when fouls come back |
| 17 Dec | Found by the Mediator checking M28: `docs/menu-spec.md` (on `Animation`, line 418) still says virtual buttons are "not planned"; in a sideways menu the Jump button covers the menu's bottom right corner; menu rows cannot be tapped (the spec's tap to activate) | Not yet tasks; small; after CJ has tried M28 on his phone |
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |
- **The sim close to the game (CJ, 19 Dec 16:21, yes 16:34):** the plan of that name; M137, M138, M135.

## Plan: movement (Mediator, 16 Dec)

CJ, 16 Dec: "this animation stuff is going to be MASSIVE. so plan accordingly"; "i feel our current system misses heavily, so the
tasks miss heavily". Tasks are written from this plan one at a time; it changes only here, with the reason.

**Why it has missed (read from the code, 16 Dec).** The sandbox CJ approved is one system: its planner decides how the body's
centre moves (brake, penultimate step, plant, drive out; stops with the foot placed where momentum carries; hard starts with
short quick steps) and the feet, pelvis and trunk are planned with it (`tools/anim-sandbox/index.html`, about 1,500 lines, `TURN`,
`sharpTick`, `sharpAcc`, `C.stopping`, `landTarget`). The game took the sandbox's look (T30: `src/charrig.js`, `src/sbody.js`, the
planted gait in `src/anim.js`) but not its planner: the game's movement is its own capsule model (Arcade) or the Agent's own
94-line Realistic model (`src/movereal.js`, T36), and the drawing is fitted to it afterwards. So every port so far copied one
property (planted feet) and then had to imitate the rest. Same root as T37 (the game decides, the bodies are bent to fit).
The sandbox has no controller input (scripted demo and keys), so CJ has never felt its movement with a stick, and there is no
tool that drives the sandbox and the game with the same stick moves.

**How the game takes the planner (Mediator, 16 Dec, after M1).** M1 part e's option 1: the sandbox's planner owns the
player's position and the physics capsule follows it. It is CJ's wish as stated ("the sandbox to become the movement"); option 3
(rewrite its rules into the game's code) is how T36 step 1 drifted into imitation, and option 2 (two positions kept in sync)
makes a new bug at every resync. Option 1 is the largest; its risks (online snapshot, the pivot's foot rules, the headless sim,
bots tuned on instant movement) become tasks of their own in phase 2.
Body settings: the sandbox runs its own body (jog 4.2, sprint 8.5 m/s) where the game has 4.5 and 7.0 (M2). The judge runs
both with one set of body settings and says which; phase 2 decides whose numbers the game keeps (CJ, by feel).
Order inside phase 0 after M1: the sandbox gets a stick input first (a controller for CJ, and a scripted stick for the judge,
both at `readInput`, line 463), then the side-by-side judge is built on it.

**Phases** (each a series of small tasks; a phase starts when the one before is Done):
0. **Know what we have** (measure only, no game change). M1: inventory of the sandbox's movement planner, each piece marked in the
   game / imitated / missing, with file and line. M2: the side-by-side judge: one stick script drives the sandbox and the game;
   path, speed, plant timing, feet, pelvis, trunk, and film side by side; zero against itself, fails on today's game.
1. **Sandbox first** (if CJ agrees, A11). A controller in the sandbox; then the missing behaviours built and approved there by
   CJ's feel, one at a time: brake-plant into idle (stick released), brake-plant into a launch (stick reversed), small shifts
   that are not a stop, starts with a body push-off, 90° cuts with clean legs. The sandbox stays the approved reference.
2. **The game takes the sandbox's planner** behind the movement switch, one behaviour at a time, each judged by M2 against the
   approved sandbox: reversing, stopping, starting, the 90° cut.
3. **Everything else follows** (later, CJ: "can be investigated after 1 through 4"): the ball, defence slides, the teammate and
   bots, dunks and gathers, online snapshot, sims and stats.

**Research (Claude Duet, no repo files)**, written as briefs before phase 1 needs them: real mechanics of stopping into stillness
vs stopping into a re-launch; first-step mechanics (trunk, shin, step length and rate over the first three steps); how games read
intent from a stick (release vs small adjustments, motion matching, input delay); free motion-capture sources with stops, cuts
and starts. Not repeating briefs 1 to 5. Brief 2 (starting, stopping, turning, cutting; the source of the sandbox's turn numbers) is CJ's
Claude Doc https://claude.ai/artifact/XQe7UW4opBYTT2r6mPrTfJ, to be committed by the Agent in M1. It does not cover a stop
into stillness against a stop into a re-launch, or reading intent from the stick: those are the new briefs.
Agreed by CJ, 16 Dec: "i wanted the sandbox to become the movement, or at least ensure our game can map the systems to match".

**A tool at hand (CJ, 19 Dec 14:36: "we have claude physics plugin now for anything that needs that"):** the Claude Science plugin, where a chat has it listed: for sourced numbers on bodies and for working out physics (stops, turns, forces at the plant foot). What it gives is checked and cited like any other source; the game's own physics stays Rapier.

**Taken up again (CJ, 19 Dec 12:36):** "make sure it's a larger movement fix and not just "make them not run out" which implies decision making". What brought it back: 1 possession in 11 of the night's 5v5 ends with a man who catches at a run and cannot stop. The plan above stands; its phase 2 gets this order, each behaviour for every body on the floor (a person's, the guard's, the men without the ball, all ten), in the sandbox first where CJ has not yet felt it:
1. M123 (written): what each body can do today, and which of brake, turn and arrive buys how much.
2. **The hard stop:** brake and plant into standing (concern 3), also at a catch and a pick-up. And a jump shot taken at a run: 5.7 to 1.3 m/s in one step (`capShotDrift`, seen in M131). Measured in M135 from 30 games: every man stops from a sprint in about 0.25 s, at 30 m/s each second, at any speed; real ones peak at 8.5 (docs/research/movement-realism.md). With the ball 12 to 20.
3. **The 180 and the 90:** brake and plant into a launch, no slowing to zero and spinning first (concerns 1 and 4); the start with the whole body (concern 2).
4. **Arriving:** a body that runs to a spot, a ball or a pass gets there at a speed it can stop or turn from, by its own braking. For a person the stick decides, as ever.
5. **The catch on the run:** the feet that go with it (one-two, the hop), momentum carried into the dribble or the pivot (CJ's spin idea, L2 during R2, belongs here).
Only movement: no rule that tells a bot to mind the line. If balls still go out once bodies can do this, that is a separate talk. To settle with CJ before step 2: whether the game takes the sandbox's planner whole (option 1 above) or grows its own.

## Plan: what a player can see (Mediator, 19 Dec)

CJ, 19 Dec 14:14: "the shot fake, the game shouldn't tell anything it couldn't visually observe, the same way a player would read it. another big task but note it"; 14:10: "if there's a real way we can code this, like, our bots use visual queues in their decision making, then maybe we can make it work. it definitely needs to go in eventually ... it probably needs multiple tasks leading up to it". Not for 19 Dec.
**Where it stands (read from the code):** a defender is late enough (`defReaction` and `react`, about 0.2 s) but never wrong: the game hands him "a shot has started" (`ctl.pending`), and he decides once, and jumps. So a fake put in today would not do nothing: it would fool every bot in range every time.
1. **A list of what each choice reads today that no eye could see:** a shot's kind and start, the aim of a pass, a drawn roll, where a man is heading by plan and not by his body. Measure only.
2. **What a body shows:** for a shot, a pass, a drive: which signs (knees, the ball's height, the feet, the hips) appear when, from our own drawn poses; the moment nothing can be taken back (feet off the floor, ball out of the hand).
3. **Defenders judge from the signs**, with a chance of being wrong that falls as the signs add up; how long he waits before he commits is his IQ. Then every reading of `ctl.pending` by the other side goes.
4. **The fake:** the start of a shot (then of a pass, then of a drive) taken back before that moment, for a person and for bots, worth it or not by what it brings.
5. The fast court's men see the same signs, once it has them. Until then they see positions and speeds, late.

## Plan: the sim close to the game (Mediator, 19 Dec)

CJ, 19 Dec 16:21: "i had issues with simulator things in my league project where something remarkably simple wasn't working as the game did, and it spoiled 17 hours of work. can we look into making the sim as close to the game as possible? or is it not feasible without coming back down to the same slow games per hour." 16:34: "ok lets close the gap the best we can, we'll likely pick things up as we go to say if it's too slow to be worth it or if we can push it further."

An exact copy is not the aim: the game rewritten for the card would have to be rewritten at every change, and would drift. Instead:
1. **M137, the mirror:** the same real moments in both, mechanic by mechanic. Nothing learns on a mechanic that differs. Run again after every change to play.
2. **M135 first** (the mirror, M137, Done 19 Dec: 18 of 19 things wrong, these are the cheap ones): braking, a shot takes time, a bounce gets away, throw-ins, the lines. **Then M138, height:** jump, reach, a ball that flies; hands decide. The odds read again from tonight's games.
3. **The bridge** (written when M120's net is known): a learned net plays the ten bots in the real game, headless and in Watch 5v5, behind a switch that is off. Needed before the first long learning, not after it.
4. **Short rounds:** about 30 minutes on the card, then the net in the real game for some minutes, and the two compared: points a possession, passes, shots by place, rebounds. If the real game disagrees, stop, find the mechanic, mend it.
5. **The last part in the real game itself:** at last night's speed (17 possessions a second on his PC) a night is about 490,000 possessions. Profiled 19 Dec, 240 s of 5v5: about half the time is today's bots thinking, which a net replaces; `makeChance` alone is 12%.
**No long learning night before 1 to 3 are in.** M120 is finished and tried as a machine only.

## Plan: passing as a skill (Mediator, 21 Dec; not now)

CJ, 21 Dec 04:50: "And we need some gamify stuff for passing. Calculate the passers rating, the distance, nearby traffic, their hands and steal rating, the receivers position, speed, hands, etc etc. Lots of variables should be considered when we actually get into the meat of the project, the part where we spend an entire day working out tiny details."

- **The research for it (CJ, 21 Dec 10:53: "write a brief for a swarm to write the brief"):** briefs I1 to I6 and I8 to I10, then I7 (the design brief), then CI7 its check, on `overnight`. No task from I7 before CI7 is Done (rule 28).
- **When:** a day of its own with CJ, once the foundations hold (balls off bodies, steals by hand, dunk risk, movement). Nothing is built from this before that day. M170 (the fumble) is its first stone.
- **What there is to start from:** nobody has a passing rating or a steal rating: Playmaking holds only ball handling, Defence only perimeter, block and rebound. Every pass flies at one speed (13 m/s) and goes where it is aimed; the only things that decide it are the plan of the man it is for (M146) and a hand in its way.
- **His list:** the passer's rating; the distance; the traffic near him; the defenders' hands and steal rating; the receiver's place, speed and hands.
- **To settle with him that day, one at a time:** which of these change the pass itself (speed, aim, how early it must be thrown) and which only how hard it is to catch or to reach; what a new rating costs in a build; what he sees on the screen before he throws. It stays predictable (design principle 1): a better passer throws a better ball, no dice.

## Plan: roles go (Mediator, 19 Dec)

CJ, 19 Dec 14:10: "an assigned role is just another variation of them following our instructions. this might lead to 5 people chasing the ball, but they'd quickly learn that doesn't win games"; 14:14: "for the sake of the game state today it stays, but you agree that it needs to go eventually, which it already is in the sim". Agreed.
1. What a body **can** do belongs to every body: M126 (hands), M127 (jumps), M128 (dunks stopped by contact); movement the same for all (M123 and after).
2. Who **does** what (one man to a loose ball, who guards whom, who helps) stays in the real game for now: bots there do not learn while they play. It is already gone on the fast court.
3. It goes from the real game when the learned bots come in, each choosing for himself.

**Moved to `mediator/HISTORY.md` (20 Dec), word for word:** the plan "The game's numbers" of 17 Dec, the research briefs for Duet and their texts, the older handoffs, the first nights' readings, finished requests. Search it before saying something was never tried or asked.

## Parked tasks (Owner: nobody; the Mediator rewrites one before it is handed out)

### M30: Tonight's overnight run plays the game itself: random builds through the headless sim, the /test/ build, stamped
Status: Open, parked: do not build as written (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit"; paused by CJ 17 Dec 11:43, "break it down into smaller steps"; the stall hunt now does most of it, and the Mediator rewrites what is left, random builds)        Issue: -        Opened: 17 Dec 2026        Branch: main (tools), merged into Animation so it runs on the /test/ build        Size: 3 hours (runner, one switch list, stamps, analysis port, a short run, launcher); it must be ready for CJ tonight        For: nobody until rewritten
Owner: nobody
Result: -
Area: -
CJ: -
Why: CJ, 17 Dec 11:35: "ideally replicate what the Sim is doing in our headless, rather than making two separate programs run
identically. The current Sim data is essential a proof of concept and shouldn't shape our decisions yet. If you and the game mode chat can
work together today to ensure the overnight run tonight is faithful to the current live state of our game, and automatically update as we
do our game, that's the goal." Plan: "the game's numbers, measured in the game itself".
Spec (defaults marked "default" are the Mediator's, for CJ to change):
- A pool runner in `tools/pool/` that plays ZBall's headless sim (`sim/`, through the same entry `sim/cli.js` uses), never a copy of game
  logic. 1v1, rules on, half court (default), 10-minute games (default), bot against bot at one IQ level for every player (default
  Pro, so builds differ and minds do not). Random builds (default 2,000 players): height and wingspan in the game's ranges, every rating
  random up to its real ceiling for that height (`limits.js` `ratingCeiling`), overall not capped (so cheap and expensive builds both
  show; the overall is recorded). Pairings at random, each player in about the same number of games; threads as the PC has; it runs until
  a time limit (`--hours`) or a game count and can resume after a stop.
- Records through `tools/stats/store.js` (the game's own record), plus per game: both builds (ratings, body), the commit hash, and a hash
  of the full settings dump.
- One switch list: the settings `/test/` turns on at deploy move into one file that both `.github/workflows/pages.yml` and the runner read
  (today they are `sed` lines in `pages.yml`: `animGait`, `ownCapsule`, `touchControls`). The runner plays with that list by default
  (`--build main` plays main's defaults).
- Updates by itself: a launcher for CJ's PC (beside `paperleague/overnight.cmd`'s pattern) that fetches and checks out the newest
  `Animation` commit, prints the commit and the switch list, then starts the runner. Nothing to edit when the game changes.
- Analysis: the Paper League's method ported into `tools/pool/` (value per player, what overall predicts, a price per rating with its
  noise, by repeat pairings), reading the game's records; it groups by the stamp and never mixes two commits or settings in one table.
- The game-mode chat's needs: if `docs/research/gamemodes/paperleague/` has a note on what its analysis needs from a game record by the
  time this starts, follow it; list what was and was not taken. Do not edit that folder.
Must not change: anything in `src/` or `sim/` behaviour; the browser game; the regression run.
Switch: none (tools only); `node tools/regression.js` equals the baseline exactly (shown).
Pass lines:
1. `node tools/regression.js`: browser and headless "same as baseline"; `git diff --stat` shows no file in `src/`.
2. Same game, same result: one fixed-seed pairing played by the runner gives the same game record as the same pairing through `sim/cli.js`
   (identical score and shot list), shown.
3. Faithful to /test/: the runner's settings dump with the switch list equals the settings the deployed /test/ build reports (every key
   the list touches, and the hash); `pages.yml` reads the list and the next deploy still sets them (deploy log or /test/'s files).
4. Stamps: every record carries the commit and settings hash; the analysis given records from two commits prints two tables, not one.
5. The judge: on a short run (default 200 players, 20 games each) the analysis, run twice on the same seed, gives identical tables; a
   dummy rating added to the record that the game never reads prices at zero within its printed noise; the shot rating's price (a rating
   the game does read) is above its noise. Raw tables under Results.
6. Throughput: games per hour per thread measured, and the estimate for 23 threads over 10 hours; the runner prints its own rate.
7. CJ's instructions: one paragraph in `docs/headless-sim.md` ("Overnight pool"): which file to double-click, how long, where the
   results land, how to send them (or how they reach the repo).
8. Files: `tools/pool/`, the launcher, the switch list file, `.github/workflows/pages.yml`, `docs/headless-sim.md`, `mediator/TASKS.md`
   (Results). Nothing in `src/`, `sim/` or `docs/research/gamemodes/`.
Reading rule: line 5's noise is the spread between the two identical-seed runs (must be zero) and the printed per-rating noise (a price
counts only above it). Stop condition: if line 2 fails (the runner's game is not the game's), stop; nothing runs tonight on a copy. If
throughput gives fewer than 50 games per player for 2,000 players in 10 hours on 23 threads, lower the player count, not the games.
Expected in CJ's game: nothing changes in play. Tonight CJ double-clicks one file before bed; in the morning there is a results file and a
table of which of ZBall's ratings change who wins in 1v1, stamped with the build he was playing. It describes the game as it is today,
including its known flaws; it is for finding where the game breaks, not for setting prices.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

### M27: How the sandbox's big cuts compare with a real 180 deg turn, contact by contact (measure only)
Status: Open, parked (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 17 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 1.5 hours (one harness part, 9 sweep cases, CJ's two recordings)        For: nobody yet: the Mediator and CJ revisit it after the queue above
Owner: nobody
Result: -
Area: -
CJ: -
Why: CJ, 16 Dec: "i did a bunch of sharp turns that i think should initiate a stop pivot, but instead the legs go wild"; "movements flow
from actual body parts". M24 (archive, Not done): at 135, 150 and 180 deg and 4.5 and 6 m/s the plant leaves the hips rising at 1.7 to
2.15 m/s, so they rise 4 to 21 cm past the legs' reach; the four ways out each change what M15 set. Brief 2 (section 5, sourced) describes
the real running 180 deg turn: braking steps, a deep penultimate contact (0.35 to 0.44 s, knee to 100 to 122 deg) that does much of the
braking (1.4 to 1.6 m/s lost), then a shallower turning plant (0.38 to 0.57 s, knee 64 to 69 deg; from 4.00 m/s, 2.68 at contact, 2.20
exit). The sourced numbers choose the route; nobody picks one.
Spec: measure only, no page change. For 135, 150 and 180 deg at 3, 4.5 and 6 m/s (`cut-check.py`) and the sharp cuts in CJ's two
recordings, per contact from the flick to the exit: touchdown and toe-off time, contact time, horizontal speed at touchdown and toe-off
(speed lost per contact), peak knee flexion, lowest and toe-off pelvis height against the running height, and, for the plant, the
vertical-to-horizontal push ratio the plan uses (from `mu_eff`, plant share and `tPlant`, M15) and the vertical speed at toe-off (V2).
Beside them, Brief 2's values, and a sourced plant force ratio (horizontal to vertical, mean, final contact of a 180 deg turn) added to
`data/reference/` with its source id, or "no source found".
Must not change: anything on the page.
Pass lines:
1. A table per case under Results, each Brief 2 value beside the sandbox's, with the Brief's row named.
2. One answer per finding, yes or no, each from the table: (a) does the sandbox's plant take a larger share of the braking than the real
   turn (speed at plant touchdown over approach speed, against Brief 2's 2.68 / 4.00 = 0.67)? (b) is the sandbox's crouch deepest at the
   plant where the real turn is deepest at the penultimate contact? (c) is the plant's vertical push per unit of horizontal change higher
   than the sourced ratio (if one is found)?
3. For each yes: the size of V2 and the rise past reach if that one number matched the source, worked out from the plan's own equations
   (no page change), so the next task's route is the one the data supports.
4. Files: `tools/anim-sandbox/harness/` only, `data/reference/` (only with a source id), and `mediator/TASKS.md` (Results).
Reading rule: deterministic; Brief 2's ranges are the bands (an answer counts as yes only outside the band). Stop condition: if no
Brief 2 value applies to the sandbox's speeds (they were measured near 4 m/s), report the 3 and 4.5 m/s cases against them and say so for 6.
Expected in CJ's game: nothing changes (measure only).
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

### M26: Straight running: the back foot rolls onto its toes at push-off, so the leg reaches (sandbox)
Status: Open, parked, after M27 (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 17 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 2 hours (foot roll in the gait, the straight checks, the sweep)        For: nobody yet: the Mediator and CJ revisit it after the queue above
Owner: nobody
Result: -
Area: -
CJ: -
Why: CJ, 16 Dec: straight running "functions perfectly"; "movements flow from actual body parts". CJ, 17 Dec (A13): "your decision, your
recommendation"; the Mediator chose option 1. M22 (archive): at Brief 1's contact times the last 30 to 40 ms of each step asks the drawn
leg past its length (jog 21 frames up to 1.13, sprint 46 frames up to 1.105).
Spec: in the sandbox, in the running gait. In the last part of ground contact the stance foot rolls from flat onto the ball of the foot and
toes (heel lifts, ankle extends), so the hip-to-ankle distance needed falls within the leg's length; the toes stay planted on the floor
until the foot leaves. Contact time, cadence, step length and the pelvis plan stay as Brief 1 and today's page. No judge changes.
Must not change: the planned path, contact times, cadence, step length; cuts and curves beyond the foot's roll.
Switch: inside "Reach-aware feet" (on in the sandbox).
Pass lines (straight jog and sprint, and the 21-case sweep):
1. Frames where a planted leg is asked past its length (M22's count): 0.
2. Contact time, cadence and step length each within 3% of Brief 1 and of the page with the layer off (sprint contact 0.134 s stays).
3. Planted toes slide no more than 1 cm while on the floor; nothing through the floor (`check:pose` rules).
4. Contact sheet of a sprint stride, layer on beside off, attached: the heel visibly lifts before the foot leaves.
5. Layer off: nine tests and the checks identical (exact).
6. Files: `tools/anim-sandbox/` only, and `mediator/TASKS.md` (Results).
Reading rule: deterministic. Stop condition: if the toe roll alone cannot bring line 1 to 0 within a real ankle range (plantar flexion up
to 50 deg, data/reference or a sourced value), stop and show the frames left.
Expected in CJ's game: at /test/sandbox/, straight running looks and feels as now; looking closely, the back heel lifts and the foot
pushes off its toes.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

### M11: Why he stands further back after running (sandbox, measure only)
Status: Open, parked, after M26 (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 16 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 1.5 hours        For: nobody yet: the Mediator and CJ revisit it after the queue above
Owner: nobody
Result: -
Area: -
CJ: -
Why: CJ, 16 Dec: "he also still sits futher back than his feet although only after running around for a time. i've attached a picture
and a recording showing this" (`mediator/evidence/2026-12-16-standing-sits-back.png`, `mediator/evidence/stick-2026-12-16-stand-after-running.json`).
Mediator's measurement of that recording (de21387): standing at the start, the movement root sits over the planted ankles' midpoint
(median 0.0 cm); standing from 15.8 s, after the running, it sits 5.3 cm behind it (median; 11 cm at the 10th percentile), with both
feet down only 79% of the time (idle re-steps). Something from the running is not reset when he stands.
Spec: measure and report; no change to the sandbox's movement, foot or pose code (test hooks to read values are allowed, listed).
1. Replay the recording and log, every step of each standing stretch, every state that sets the standing pose and the feet (for example
   `C.comOff`, the pose springs `S`, foot plants and yaw, `idleTarget`, `neutralComY`, the curve and cut state), and find which one keeps
   a value from the running that it does not have at the start.
2. Name the cause with file and line, and show it: holding that state at its start value in a test copy (not committed) puts the
   standing root back over the ankles.
3. Report in `docs/movement-animation.md` ("Standing after running, M11").
Pass lines:
1. A table of the standing stretches (start, after running): root against the ankles' midpoint, drawn centre (M5's tool) against the
   feet, both-feet-down share, idle re-steps, and the values of the logged states, side by side.
2. The cause is named with file and line, and the test-copy demonstration brings the standing root after running to within 1 cm of the
   start's (numbers under Results).
3. Two runs give identical numbers; the command is under Results and the Mediator re-runs it.
4. No change to the sandbox page apart from listed read hooks; the nine tests byte-identical.
Reading rule: deterministic. Stop condition: if no logged state differs between the two stretches, say so and list what else could.
Expected in CJ's game: nothing changes; CJ gets the cause in a sentence, and the fix is the next task.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -
