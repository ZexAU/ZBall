# Overnight research: briefs the Mediator has reviewed, and parked ones

Moved here from `QUEUE.md` by the Mediator when reviewed, as tasks move to `mediator/TASKS-archive.md`. Nobody takes a brief from this file.

## Reviewed

### H1: What can a man do with a ball he sees coming, and what not?
Status: Done, reviewed 19 Dec 17:20: M129 is built from it (16:55, 19 Dec, Adelaide)
Needs: nothing (asked for by CJ, 19 Dec 14:23; a chat is given this brief by name, before W2)
Write: `docs/research/overnight/H1-catch.md`, scripts in `tools/research/catch/`
CJ, 19 Dec 14:14: "these fuckers are QUICK. like they'll do a sequence of moves before i can observe who has the ball". 14:23, on how to mend it: "can you write it as a research brief to see how that would actually play out? how reacting to every input vs reacting to something they can see coming. ie, they receive a pass and can use that time to make decisions."
**Known:** in the night's games a man's first move comes 0.01 s after he has the ball in the middle case, 77% within 0.1 s, and where it is a pass, half leave within 0.1 s (`python3 mediator/checks/first-move.py` on main; data: branch `night-1218`). The cause is read in M129 (`mediator/TASKS.md` on main: read that task, not only this): his decision time holds him only when he changes his mind, and a man who has just got the ball has none yet. Do this work on a copy of **main** as it is now (fetch it; your notes still go to `overnight` only).
**The question has two halves.**
(1) **People.** With sources, and what each number was measured on: how long from seeing something unexpected to starting to act, when there is one thing to do and when there are several; how much of that goes when it is seen coming (a ball in the air to you); how long hands need from a catch to the ball leaving them, for a pass and for a shot; how long players in real games hold a ball they have caught (tracking data if there is any). Each number: source, who, how many, how sure. Where there is none, say so; no guesses dressed as numbers.
(2) **Our game, played three ways,** in your copy only, each behind a setting, the rest of the game untouched: **A** as it is; **B** every time he gets the ball he needs his reaction time and his decision time before he does anything new; **C** the same, but the time the ball was in the air to him counts: he thinks during the flight, on what he could see then (his reaction time old), and goes when the hands are ready. If the flight was too short, he waits out the rest. A fourth, **D**, if it falls out easily: C, but a defender who arrives during the flight, after his last look, catches him out.
At least 30 games of 5v5 and 30 of 2v2 each (same seeds), IQ 100, `explore` 0; then IQ 50 in C for ten games: does a slower head show?
**Tell:** for A, B, C (and D): time from the ball in hand to the first move, as a curve and split by how he got it (pass, rebound, steal, throw-in, loose ball) and by how long the ball flew; passes straight back; turnovers by kind, balls carried out, shots blocked and poked right after a catch; possession length; points a possession; who gains (the man with the ball or the defence). Two strips of pictures or floor drawings of the same catch in A, B and C: does it read, can you tell who has the ball? Does he look frozen anywhere?
**End with:** which one is nearest to the people of (1), what would still look wrong, what it costs the attack, and the wording you would change in M129's Spec. The first five lines for CJ. Building it in the game is not yours.

### S1: Where do we still script them? The man with the ball
Status: Done, reviewed with CJ 19 Dec (finished 02:45, 19 Dec, Adelaide)
Owner: nobody
Result: done | Read by the Mediator and talked through with CJ on 19 Dec: M126 to M130 and the plan "roles go".
CJ: -
Needs: nothing
Write: `docs/research/overnight/S1-ball.md`
Question, in CJ's words (18 Dec): "they're restricted to what we give them so they cant truly learn, just get better at following our rules"; "open up the rules to allow them to do anything rather than coding in specific ... movements". Where is that still so for a bot with the ball?
Read: `src/bot.js`, `botiq.js`, `botprofiles.js`, `passing.js`, `finishing.js`, `oop.js`, `handling.js`, the keys they use in `src/tuning.js`. 5v5 first, 2v2 and 1v1 where they differ.
Make a table of **every** place where code decides what he may consider, what it is worth, or when he may act: file and line | what it does, in plain words | kind | what he can never do because of it | how often it bites. Kinds: BODY (what a body can do), RULE (basketball's rules), IQ (he is meant to see or do it worse), LIST (a fixed set of options: anything else does not exist), WORTH (a hand-written value or weight: our opinion), GATE (a threshold, a timer, a "not before"). BODY, RULE and IQ are wanted limits; LIST, WORTH and GATE are the finding.
For the ten LIST, WORTH or GATE entries that shut out the most, measure how often they bite: count it in two seeded 5v5 games with a script of your own (read only; keep it in the report). Then: five plays from real basketball that cannot happen today, each with the line that stops it.

### W1: Blind watcher, 5v5 from positions (a)
Status: Done, reviewed with CJ 19 Dec (finished 02:43, 19 Dec, Adelaide)
Owner: nobody
Result: done | Read by the Mediator and talked through with CJ on 19 Dec: kept as a tool for after big changes; W2 to W6 wait for the next ones.
CJ: -
Needs: nothing
Write: `docs/research/overnight/W1.md`
**Stay blind:** from here on read nothing but the branch `watch-1` (clone that branch alone: it holds no code and no plans) and your own report. Not the rest of this repo, not the other reports.
You know basketball; you do not know this game. The files are bot games: where everybody was, 60 times a second. Read its README, then games `game_5v5_31`, `_32`, `_33`. List **at most 10** things that do not look like real basketball, worst first. For each: what you saw in one plain sentence; the game and the exact times of three examples; how often it happens (count it); how sure you are; and what would make you wrong. Look for what players, coaches and crowds would notice: where people go, who is open and ignored, who stands still, what happens after a basket, a steal, a rebound, a missed shot. Do not explain causes and do not propose fixes.

### L1: What is a position worth? Build the judge and the learner
Status: Done, reviewed with CJ 19 Dec (finished 04:39, 19 Dec, Adelaide)
Owner: nobody
Result: done | Read by the Mediator and talked through with CJ on 19 Dec: M108 closed; its code checked on 200 of CJ's own games.
CJ: -
Needs: nothing
Write: `docs/research/overnight/L1.md`, code in `tools/research/value/`
This is the groundwork of M108 in `mediator/TASKS.md` (read that task first, and the README that `tools/stall-find.js --track` writes beside its files). CJ's yes to its "Passes if", 19 Dec 02:05: on games it has never seen, the learned value is closer to the points that really came than our own scores are, by more than chance.
Play your own games for it: `node tools/stall-hunt.js --hours 1.5 --builds average --sizes 5 --explore 0,0.2,0.5,0.5 --from 900001 --out <a folder outside the repo>` (the seeds must not meet tonight's on CJ's PC, which start at 1). While they play, write: the reader of the track files; the target (points of this possession less the other side's next); the inputs (bodies, ball, clocks; the same whichever way the court lies and whichever seat is who; **no name of a choice and none of our scores among them**); the split by game; the baselines M108 names; **the judge first**: shuffled targets must learn nothing, a leaked answer must be caught. Then the simple learner (a small boosted tree or net). No packages that need a GPU. It must run on 6,000 games (about 3 GB of track) on a PC with 23 threads: say how long and how much memory, from your own measured rate.
End with one command that runs all of it on a folder of nights, and its output on your games. Commit code and reports, never the games.

### P1: Is it the same game on every screen?
Status: Done, reviewed with CJ 19 Dec (finished 04:48, 19 Dec, Adelaide)
Owner: nobody
Result: done | Read by the Mediator and talked through with CJ on 19 Dec: M124, Done.
CJ: -
Needs: nothing
Write: `docs/research/overnight/P1-same-game.md`
Found on 19 Dec while the camera was built: bots were asked what to do once per drawn frame, so a 60, a 144 and a 30 frames-a-second screen, and the headless sim the overnight run uses, may play different basketball. How much of the game depends on the screen, the computer or the browser?
(1) By reading `src/loop.js`, `main.js`, `players.js` (`controlFrame`), `input.js`, `shooting.js`, `pdefense.js`, `fx.js`, `net.js` and whatever they lead to: every place where game state depends on frames, on the wall clock, on the window's size or on the camera. Table: file and line | what | who it touches (bots, a person, both) | direction of the effect. (2) Measure, in the real page with its own frame loop (see `tools/director-check.js` for how to drive it), with `directorCam` 0 and 1, a 2v2 game where nobody plays and one with a scripted pad: 30, 60, 144 and 240 frames a second and the headless sim, 10 seeds each: points a possession, passes, steals, turnovers, shots by kind, with the spread between seeds; say which differences are larger than that spread. (3) For a person: the shot meter's green window, the input buffer, steals and blocks at 30 against 144 frames a second: the same timing, the same result? (4) Firefox against Chromium: `Math` functions may differ in the last digits; which calls in the physics path would carry that into the game?

### S2: Where do we still script them? The men without the ball
Status: Done, reviewed with CJ 19 Dec (finished 02:58, 19 Dec, Adelaide)
Owner: nobody
Result: done | Read by the Mediator and talked through with CJ on 19 Dec: M126 to M130 and the plan "roles go".
CJ: -
Needs: nothing
Write: `docs/research/overnight/S2-offball.md`
As S1, the same table, kinds, ten counts and five impossible plays, for attackers without the ball, rebounds, loose balls, throw-ins and the first seconds after the ball changes hands: `src/offball.js`, `five.js`, `teammate.js`, `intercept.js`, `reach.js`, the throw-in parts of `rules.js` and `bot.js`.

### S3: Where do we still script them? Defence
Status: Done, reviewed with CJ 19 Dec (finished 02:59, 19 Dec, Adelaide)
Owner: nobody
Result: done | Read by the Mediator and talked through with CJ on 19 Dec: M126 to M130 and the plan "roles go".
CJ: -
Needs: nothing
Write: `docs/research/overnight/S3-defence.md`
As S1, for everybody on defence: `src/offdef.js`, `defender.js`, `pdefense.js`, `help.js`, `reach.js`, `contact.js`, the block model in `shotmodel.js`. Beside it: M105 in `mediator/TASKS.md` will free the defenders off the ball. What in the code besides the list it replaces would still keep them from leaving their man, gambling, trapping, or jumping at a shot?

### L2: Does it know better than we do?
Status: Done, reviewed with CJ 19 Dec (finished 07:38, 19 Dec, Adelaide)
Owner: nobody
Result: done | Read by the Mediator and talked through with CJ on 19 Dec: M108 closed; the fast court is the way.
CJ: -
Needs: L1
Write: `docs/research/overnight/L2.md`
Start from L1's report and code. First try to break it: is the judge honest (split by game, no leak through clocks, score or possession length; the shuffled and the leaked run again)? Play more games if L1 had fewer than 300 (`--from 950001`). Then M108's lines 2 to 5 on them: the learned value against the average, against score and clock, and against our own best score on the handler's CHOICE line; ten bins of predicted against real; by explore level. With the spread from games drawn again 200 times. Say plainly: yes, no, or not enough games, and how many it would need. Then ten positions it prizes and we do not, and ten the other way, as small floor pictures with seed and time.

### S4: The whole list, ranked
Status: Done, reviewed with CJ 19 Dec (finished 03:02, 19 Dec, Adelaide)
Owner: nobody
Result: done | Read by the Mediator and talked through with CJ on 19 Dec: M126 to M130 and the plan "roles go".
CJ: -
Needs: S1, S2, S3
Write: `docs/research/overnight/S4-ranked.md`
Read the three reports and check them: open the code at every LIST, WORTH and GATE entry they rank in their top ten, and say which are wrong or double. Then one ranked list of at most 20: what the bots can never do, what stops it, how often it bites, and **what kind of change would lift it** (an option becomes a place or an act scored from facts; a value is learned; a gate goes) without writing any. Last: if only a learned value replaced our scores (M108) and nothing else changed, which of the 20 would still stand? CJ's first five lines matter most here.

### I1: What decides every interaction in the game today?
Status: Done, reviewed 21 Dec 11:55: feeds I7. Checked on main 094e584: the defender's quickness is not read (`P.defAccel`, `realRateDef` from a slider), the contest's rating is 0.4 + 0.6 x max(block, perimeter), Dunking only chooses (finished 11:42, 21 Dec, Adelaide, director swarm 1, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I1-today.md`, scripts in `tools/research/interact-today/`
Read `src/` on main, not the docs alone. For every interaction (the list in "The I briefs, together", and any other you find): where it is decided (file, function, line), what goes in (ratings, body: height, wingspan, weight; speed, place, timing, IQ), what comes out, and how: physics (bodies, hands, ball), a formula, a clock, or a dice roll (`Math.random`, a chance). Which switch it sits behind. Which ratings exist (`src/ratings.js`) and, for each, every place it is read: a rating read nowhere, or only by bots, is a finding.
**Tell:** a table, one row an interaction: where, inputs, how decided, dice yes or no, the ratings that touch it. Then: the dice that are left; interactions with no rating at all; ratings that do nothing; two numbers from a short game each (5v5 and 2v2, `tools/` or `mediator/checks/` have examples): how often each interaction happens a game. The five lines for CJ first.

### I2: Passing and catching: what decides it in the world?
Status: Done, reviewed 21 Dec 11:55: feeds I7. Its finding that the lane defender starts four times quicker than a body (`defAccel` 30 m/s²) goes on the asked-for list, not CJ's words (finished 11:40, 21 Dec, Adelaide, director swarm 1, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I2-passing.md`, scripts in `tools/research/passing/`
CJ's list is the start: the passer's rating, the distance, the traffic near him, the defenders' hands and steal rating, the receiver's place, speed and hands. Find more. CJ, 21 Dec 11:15, the case to answer in full: "a long pass has worse odds than a short pass, do we just trust our physics to do the job? how do you add in an opponent that is moving fast towards the passing lane with high ball handling vs low ball handlings, or even badges that intercept". So for a defender going for a lane: when he starts (does he read the passer's eyes and shoulders, and how early), how fast he gets there, how far and how fast his hand reaches, how well he gets a hand on it rather than a deflection; and for the passer what makes his ball harder to reach (speed, release time, disguise, aim).
(1) **The world, sourced:** pass speeds by kind (chest, bounce, overhead, one hand, lob, skip), release times and wind-ups, how accuracy falls with distance, speed and pressure; how long a catcher needs (reaction, hands up; M169 and M170 use 0.2 s from the passer's start), what makes a ball fumbled; how far and how fast a defender's hand reaches into a lane; deflection and interception rates by pass length and kind (tracking data: deflections, passes, potential assists); what separates good passers (vision, timing, the pass that leads a man); passes thrown under contest and off the dribble.
(2) **Ours, as it is:** every pass flies at one speed (`passSpeed`) and goes where it is aimed; read `passTo`, `meetPlan` (`src/teammate.js`), `passClear` (`src/bot.js`).
**End with:** each variable, what in a body or a rating it would be, how big its effect is in the world, and what it could change in our game without dice (the ball's speed, its aim error, how early it must go, how near a hand gets). Which are worth most. No design of ratings: that is I6 and I7.

### I3: The ball in a man's hands against a defender: what decides it?
Status: Done, reviewed 21 Dec 11:55: feeds I7. The poke is a clock whoever the defender is: M155 already; the guard's quickness unread: with I1 (finished 11:38, 21 Dec, Adelaide, director swarm 1, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I3-onball.md`, scripts in `tools/research/onball/`
The dribble and the man guarding it: steals and pokes, reach-ins, the ball off a body (M153), shielding, crossovers and changes of hand, the first step and the blow-by, the drive and the help, picking up the dribble, the post-up and the push, a screen and how it is fought over.
**The world, sourced:** reaction times on defence, hand speeds, first-step times and distances by athlete, how close a defender stands and why, steal and turnover rates by kind and by player type (tracking and play-by-play data), what ball-handling skill is made of (how low, how far from the body, how quickly the hand changes, how often the eyes leave the ball), strength and weight in contact.
**Ours, as it is:** `src/dribble.js`, `handling.js`, `defender.js`, `reach.js`, `contact.js`, and M153, M155, M158, M159 in `mediator/TASKS.md` and its archive.
**End with:** as I2: variables, what body or rating each is, its effect in the world, what it could change in ours without dice, which are worth most.

### I4: Shots, contests, blocks, the rim and the rebound: what decides it?
Status: Done, reviewed 21 Dec 11:55: feeds I7. Make roll on jump shots and layups: A7, waiting on CJ; release height 0.6 m over measured, contest worth about 25 points on a three against 9 real: on the asked-for list (finished 11:40, 21 Dec, Adelaide, director swarm 1, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I4-shots.md`, scripts in `tools/research/shots/`
Jump shots against a closeout (distance of the nearest man, his height, his hand up, his speed at the release), shots off the catch and off the dribble, the shot clock; blocks (vertical, reach, timing, the angle); layups and dunks against help; the rebound: where misses go, box-outs, who gets there, height against position and timing; fouls on a shot.
**The world, sourced:** make rates by defender distance and shot kind (tracking data: open and contested shots), release times by player, block rates by height and reach, where rebounds land by shot length and angle, offensive rebound rates and what drives them.
**Ours, as it is:** `src/shotmodel.js`, `shooting.js`, `finishing.js`, `defender.js`, `help.js`, `docs/shooting-stats.md`, `docs/dunk-design.md`. What in ours is a chance and what a body.
**End with:** as I2.

### I5: How do other games turn ratings into interactions?
Status: Done, reviewed 21 Dec 11:55: feeds I7; other games, nothing to build from it alone (finished 11:38, 21 Dec, Adelaide, director swarm 1, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I5-games.md`
Basketball games (NBA 2K, NBA Live, Basketball GM, Hoop Land, older sims and arcades) and others that settle contested actions from ratings (football and soccer match engines, Football Manager, Madden, FIFA/FC, Blood Bowl, sports management games). For each: which ratings feed which interaction, where it is a dice roll and where animation or physics, what is shown to the player before he acts (a pass lane, a shot meter, a percentage), what players praised and hated (badges, "green lights", scripted steals, rubber-banding, ratings that do nothing). Sources: makers' talks and blogs, patch notes, data-mined values, reviews; say which is which, and where a claim is a community guess.
**End with:** what each did that fits our rules (no dice where a body can decide, predictable, the same for people and bots), what does not and why, and the mistakes worth not making.

### I8: Every stat and badge there is, compared
Status: Done, reviewed 21 Dec 11:55: feeds I7 and I6; a catalogue, nothing to build from it alone (finished 11:40, 21 Dec, Adelaide, director swarm 1, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I8-catalogue.md`
CJ, 21 Dec 11:15: "did you make it thorough enough to discuss and compare every potential stat we could have?" A catalogue of every player rating, attribute, badge, trait and tendency in the games of I5 (NBA 2K's ratings and badges by edition, NBA Live, Basketball GM, Hoop Land, Football Manager, Madden, FIFA/FC, others you find), and the stats real scouting and tracking keep. One row each: what it claims to do, how that game uses it (if known: the source), what it is in a body or a head (a time, a speed, a distance, an error, a choice), and for us: keep, merge with another (which), or drop, and why. **Badges get a section of their own:** how each game makes them work, and how a badge would work here without dice: a named, earned change to one ability in one situation (an "interceptor" who starts for a lane sooner, or whose hand gets further), never a percentage. Say where a stat or badge cannot be made physical. End with the short list, grouped as I6 would group it, and what it costs to have many against few (what CJ must balance, what a player can understand).

### I10: Off the ball and in the head
Status: Done, reviewed 21 Dec 11:55: feeds I7. No screens; switches about twice a possession; fouls only round the ball; free throws a roll (9 in 10): on the asked-for list (finished 11:43, 21 Dec, Adelaide, director swarm 1, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I10-offball.md`, scripts in `tools/research/offball/`
What I2 to I4 leave out. (1) **Off the ball,** sourced as in I2: screens (setting, fighting through, switching), cuts and getting open, spacing, help defence and rotations, closeouts, charges taken, fouls drawn and given, free throws. (2) **The head:** reading the play (anticipation, how early a defender knows), vision (what a passer sees and how soon), decisions under pressure, consistency and nerve, stamina and its effect late in a game. What in each is a body, what a choice (a bot's IQ, `docs/iq-spec.md` on main, already has 22 parts: read it), and what can be measured in people. (3) **Ability or tendency:** what a man can do against what he chooses to do; how other games keep the two apart. End as I2 does: each variable, what owns it, its size in the world, what it could change in ours without dice.


### I9: How the odds are worked out before the play happens
Status: Done, reviewed 21 Dec 12:25: feeds I7. The physics can give the odds (how late the hand is); the sum is wrong today because defenders start for a pass only once it is thrown (finished 12:00, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I9-odds.md`, scripts in `tools/research/odds/`
CJ, 21 Dec 11:15: "so how do you calculate the scenario from that ... do we just trust our physics to do the job?" The physics settles what happens; but a bot must know beforehand what a pass, a drive or a shot is likely to give, and so may a person (a pass lane shown, as other games do). Find out how to get that number from our own physics: (1) worked out in closed form from bodies and times (the time the ball needs against the time a hand needs to get there, as `passClear`, `bounceDies` and `meetPlan` do now: read them); (2) tables made beforehand by running the game's own physics over many staged cases; (3) short runs of the real physics at the moment of choice. For each, on three cases (a pass past a man running at the lane, a dribble beside a defender, a shot against a closeout): how near it comes to what then happens in the game (stage a few hundred of each in a fresh copy of main), how long it takes, how it keeps the same game for people and bots, and where basketball IQ blurs what a bot sees. And how robotics and sports science forecast reach and interception (time-to-contact). End with which fits which interaction.

### I11: The plays the first nine left out
Status: Done, reviewed 21 Dec 12:25: feeds I7. Steals start a third of possessions; no outlet after a rebound; no fakes, step-back, goaltending (a block above the rim on the way down counted twice in 2) (finished 11:54, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I11-gaps.md`, scripts in a folder `gaps`
CJ, 21 Dec 11:37, on the gaps the dashboard showed: "sounds good". As I2 to I4, sourced, for: (1) **transition**: the fast break off a steal or a rebound, the outlet pass, getting back on defence, 3 on 2 and 2 on 1, how long a break lasts and how often it scores; (2) **denying a pass**: fronting the post, overplaying a wing, the back cut it invites; (3) **moves off the dribble**: the spin, the hesitation, the step-back, the in-and-out: what each does to a defender's feet and how long it takes; (4) **the pump fake**: what makes a defender leave the floor, how long a fake must be, what it costs the shooter; (5) **at the rim**: tip-ins, putbacks, alley-oops, goaltending; (6) **hand-offs, inbounds and outlets**: against a press, the five seconds, contact at a hand-off. Read what the game does for each today (I1's way: file and line), many are not in it. End as I2.

### G1: What a real 5v5 game looks like, number by number
Status: Done, reviewed 21 Dec 12:25: 5v5 against the NBA: twice the pace, a steal ending one trip in three (NBA 8 in 100), open shots 89% against 44%, a game froze at a free throw with fouls on. Decides nothing alone; the counts go with the faults already on the list (finished 12:09, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/G1-real-game.md`, scripts in a folder `real-game`
The yardstick for every check of the game: a check that says "points a possession stayed good" needs to know what good is. For the NBA, NCAA men, and FIBA (EuroLeague or a national league), latest full season, per game and per 100 possessions, with source and season: possessions and pace; how long a possession lasts and how long the ball takes over half way; shots by zone (rim, short, mid, three; corner and above the break) and how many go in, by the nearest defender's distance where tracking has it; catch-and-shoot against pull-up; turnovers by kind (bad pass, lost ball, travel, offensive foul, out of bounds, shot clock); steals, deflections, blocks; offensive rebounds as a share of misses; free throws per shot; fouls; passes and dribbles a possession, touch time; transition possessions and what they score; drives a game. Then our game: play four 10-minute 5v5 games (IQ 100, `explore` 0; how: `mediator/checks/*.js`, `docs/headless-sim.md`) and set the same numbers beside the real ones, scaled to the same minutes. End with a table: real, ours, and how far apart, and which differences a player would feel.

### G2: What a game of 1v1, 2v2 and 3x3 looks like
Status: Done, reviewed 21 Dec 12:25: 1v1 and 2v2: half the shots are threes off the check ball, full-court 1v1 mostly a dunk at the end of a coast-to-coast, 2v2 half court is two 1v1s (a pass every four trips); one game froze at a free throw. Decides nothing alone (finished 12:07, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/G2-small-games.md`, scripts in a folder `small-games`
ZBall plays 1v1 and 2v2, half and full court. FIBA 3x3 keeps official statistics (scores, shots by kind, turnovers, rebounds, game length, the 12-second clock); find them, and whatever there is for 1v1 and 2v2 (pickup, streetball events, coaching drills, research). The same numbers as G1 where they exist, with source. Then ours: four games each of 1v1 and 2v2 (as G1), side by side. End as G1, and say what in the small game differs from 5v5 in kind, not only in amount (the rules, the spacing, who shoots).

### B1: How a body turns, starts and slides
Status: Done, reviewed 21 Dec 12:25: checked by CB1 (holds up with a warning): the game's numbers stand (about-face 0.18 s, 3 m/s in under 0.1 s, slide 4.6 m/s), "how much too fast" has no source. With M123 (movement step 1) (finished 12:02, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/B1-turns.md`, scripts in a folder `turns`
`docs/research/movement-realism.md` already has starts, stops and planted cuts, sourced, and `src/movereal.js` builds them; read both, do not redo them. The game's own note says "Starts and facing turns are not yet realistic." Find, sourced, by body where it exists: turning to face a new way while standing, while jogging, while sprinting (how long, how many steps, the angle a step can take); the drop step and the open step on defence; the defensive slide (top speed, how long it can be held, when a man must turn and run); backpedalling; the first step from a defensive stance and from a triple-threat stance; turning with the ball (pivot speed). For each: how it differs between an ordinary and a quick player, and what in our game does it now (file and line; play a few staged turns in the game and measure them). End with a table: real, ours, how far apart.

### CB1: Check B1: do its numbers hold up?
Status: Done, reviewed 21 Dec 12:25: B1 holds: its game numbers measured again the same; its real-world side weaker than it reads (the slide figure not found in its source). New fault: a quickness-99 body starting sideways from standing takes a 0.17 s plant and is slower to 10 m than a 50 (finished 12:19, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: B1
Write: `docs/research/overnight/CB1-check.md`, scripts in a folder `turns-check`
Before you read B1's scripts, find again from sources of your own the three numbers that most decide it (most likely: the time to turn 180 degrees from a sprint, defensive slide speed, the first step's time from a stance), and measure our game's own numbers for them yourself. Then read B1 and open five of its sources at random. Of each result: holds up, holds up with a warning, or does not hold up.

### D1: What separates a beginner from a pro, in a body and a head
Status: Done, reviewed 21 Dec 12:25: checked by CD1 (holds up): better players read and choose better, not react faster; our Hall of Fame bot knows its own make chance exactly; five IQ parts work by random noise (finished 11:58, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/D1-levels.md`, scripts in a folder `levels`
The game's difficulty is basketball IQ, Rookie to Hall of Fame (`docs/iq-spec.md`, `src/botiq.js`: 22 parts). CJ wants bots to have abilities, never numbers to reach (Design context). Find, sourced, how players at recreational, high-school, college and professional level differ in what a bot's IQ stands for: reaction and decision times; how early they read a pass, a drive, a shot; where they look and how much they see; how often they choose the play an expert would; how well they judge their own shot. Then how other games set difficulty, and what players hate (bots that see through walls, rubber-banding, sudden perfect defence). End with a table: each of the 22 parts, what it is in people, its value at each level with a source, and what our game sets now at Rookie, the middle, and Hall of Fame.

### CD1: Check D1: does the ladder of levels hold up?
Status: Done, reviewed 21 Dec 12:25: D1 holds; "decides faster" holds with a warning. New: crashing the boards or getting back is a random draw at every level, and the ±30% on decision time lets a Rookie decide faster than a Pro (finished 12:04, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: D1
Write: `docs/research/overnight/CD1-check.md`, scripts in a folder `levels-check`
Before you read D1's scripts, find again yourself the three values that most shape the ladder (most likely: reaction time and decision time by level, and how early a defender reads a pass), from sources of your own. Then open five of D1's sources at random. Of each result: holds up, holds up with a warning, or does not hold up.

### U1: Showing a player why it happened
Status: Done, reviewed 21 Dec 12:25: options for CJ (a why card, replay, a reach shadow, a plays list); no task until he chooses. Its count: 10 of 67 green jump shots missed, 28 of 57 bad ones went in (finished 11:54, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/U1-why.md`
CJ, 21 Dec: the model is also "for CJ to see why something happened". How sports games and others show a player, on a controller, why a shot missed, why a pass was stolen, why he was beaten: shot feedback (release timing, contest), a pass lane shown before the throw, replays and slow motion, numbers on screen, a log after the play. What players found clear, what they found cluttered or patronising, and what showed hidden dice that made them angry. Read what ZBall already has (the bug log, `docs/bug-log.md`; the stats dashboard, `docs/stats.md`; the director's camera, `src/dircam.js`; the shot meter). End with three or four ways it could be done here, each with what a player sees, and what it would need from the game. Pictures of other games are not to be copied; describe them.

### N1: Four people online in one game
Status: Done, reviewed 21 Dec 12:25: checked by CN1 (holds up): four online already runs host-only, about 0.6 Mbit a guest; a guest feels about 70 ms plus the round trip; rollback is the biggest job (finished 12:09, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/N1-online.md`, scripts in a folder `online`
Today one friend can join; the host's game is the real one and the guest sends his pad and gets snapshots (`docs/online.md`, `src/net.js`: read both). The next step is a lobby of up to four people across both teams, bots in the empty seats. Find out, sourced (makers' talks, papers, the docs of the tools): how physics games played in the browser keep four players in step (one host that decides with snapshots, rollback, lockstep), what each costs in delay and in code, what a man feels when his own player answers late, how predicting one's own man is done and what it breaks in a game with a ball many hands can touch. Measure ours: how big a snapshot is now, how many a second, what a fourth player adds. WebRTC between four browsers: one host to all, or all to all, and when a relay server is needed. End with two or three ways, each with what CJ would feel on his pad and what it takes to build.

### CN1: Check N1: does the online plan hold up?
Status: Done, reviewed 21 Dec 12:25: N1 holds. Warning: the "fine up to half a second" study held each player back by half the round trip, so the real limit is about 250 ms of own delay, reached at a round trip near 180 ms (finished 12:18, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: N1
Write: `docs/research/overnight/CN1-check.md`, scripts in a folder `online-check`
Before you read N1's scripts, measure yourself the size of one snapshot and the delay a guest has on his own player today, and find from sources of your own what delay players can feel in a sports game. Then read N1 and open five of its sources at random. Of each result: holds up, holds up with a warning, or does not hold up.

### F1: How a controller should feel in a sports game
Status: Done, reviewed 21 Dec 12:25: most presses show in one step (8 ms); a jump shot waits 117 ms for a flick move that is switched off; a pass snaps the body round 90 to 135 deg in one step. Small faults for the asked-for list (finished 11:56, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/F1-feel.md`, scripts in a folder `feel`
The rules: your input decides what you attempt; an assist may bend an input a little, never replace it, never make a body faster or higher than it is, and has a slider that can be 0 (`docs/design-principles.md`). Find, sourced (makers' talks, GDC, papers, data-mined values): how sports games buffer a press, how long a move commits a player before a new input counts, how passes and steals are aimed with a stick (magnetism, target choice), how much delay players notice between press and movement. Read ZBall's own (`src/input.js`, `src/control.js`, `loop.js`: a press waits until a step has read it) and measure: from a press to the first visible change, for a pass, a shot, a crossover, a steal. End with what ZBall does that fits, what other games do better within the rules, and what they do that the rules forbid.

**Added to the second batch (CJ, 21 Dec 11:40), as `ZBall-batch3-briefs.md`; options only, no checks:**

### E1: How a player gets better, and older
Status: Done, reviewed 21 Dec 12:25: options for CJ (four ways to grow and age a player); no task until he chooses. Warns that "potential is random per player" pulls against no dice (finished 11:57, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/E1-improve.md`, scripts in a folder `improve`
CJ, 21 Dec 11:40: "research on those could give us examples of what improvement, injuries team chemistry could look like in technical detail, and we can just decide how we want to implement it based on that". Nothing is to be built yet: this is the menu he chooses from. (1) **People, sourced:** how much and how fast each thing in a body and a head improves with practice and with age, and falls later: shooting (makes and release spread over seasons and with practice volume), speed, quickness, vertical, strength, reaction and reading the game; peak ages by skill (aging curves from NBA data), how far a skill can move in one off-season, what limits it (height cannot change; how far strength and speed can). (2) **Games:** how NBA 2K MyCareer, Basketball GM, Football Manager, Madden franchise and others make players improve (by playing, by training, by points to spend, by age), what players loved and what felt like grinding or felt fake. (3) **Here:** ZBall's ratings are absolute and limited by height (`src/ratings.js`, `docs/physical-limits.md`, `docs/rating-budget.md`: a build costs points against a cap). Two to four ways it could work here, each in technical detail: what changes, by how much, when, from what, and how it keeps the rules (a rating is what a body can do; no dice where a body can decide; the same for people and bots). No recommendation unless asked: lay out the options.

### J1: Injuries
Status: Done, reviewed 21 Dec 12:25: options for CJ (none, knocks, wear, dice); no task until he chooses. In today's games the stamina maximum never fell (finished 11:54, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/J1-injuries.md`, scripts in a folder `injuries`
CJ, 21 Dec 11:40 (as E1). (1) **People, sourced:** which injuries basketball players get, how often (per 1,000 minutes or per game), how long they are out, what raises the risk (minutes, back-to-back games, fatigue, landing, contact, age, body size), what a player can still do while he plays hurt and how a return goes. (2) **Games:** how sports games do injuries (a dice roll per play, a hidden "proneness", load models), how players feel about them, and the options games give to turn them off. (3) **Here:** the game has a fatigue model with a fast bar and a slow maximum (`docs/research/fatigue.md`, `src/fatigue.js`): read it. Two to four ways injuries could work here in technical detail, from none, to load that only lowers a body for a while, to real injuries; each says where it needs chance and whether it can be made a matter of load and contact instead, and what a player would see. Lay out the options; no recommendation unless asked.

### K1: Team chemistry
Status: Done, reviewed 21 Dec 12:25: options for CJ (four ways chemistry could be something a player knows); no task until he chooses. Today every bot knows his team-mates' plans perfectly (finished 12:00, 21 Dec, Adelaide, director, report brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/K1-chemistry.md`, scripts in a folder `chemistry`
CJ, 21 Dec 11:40 (as E1). (1) **People, sourced:** does playing together make a team better, and by how much (research on shared minutes, line-up continuity, roster turnover and results; passing and turnover effects of familiarity; what coaches say it is: knowing where a team-mate will be, timing, trust). Separate what is measured from what is believed. (2) **Games:** how NBA 2K, Football Manager, FIFA/FC, Madden and others model chemistry (a number that adds to ratings, links between players, morale), and what players thought. (3) **Here:** bots already read team-mates' plans (a pass goes where the man's own plan puts him: `src/teammate.js`, `meetPlan`; off-ball men choose for themselves: `src/offball.js`). Two to four ways chemistry could work here in technical detail, as something a player knows (how early a man reads his team-mate, how much he trusts a cut) rather than a bonus to ratings; each says what it changes, how it is learned, and what a player would see. Lay out the options; no recommendation unless asked.

**Form** (the Mediator copies it; the name is letters, then a number, or CJ's console does not show it):

    ### H2: <the question>
    Status: Open
    Needs: nothing
    Write: `docs/research/overnight/H2-<word>.md`, scripts in `tools/research/<word>/`

    ### CH2: Check H2: <the question>
    Status: Open
    Needs: H2
    Write: `docs/research/overnight/CH2-<word>.md`, scripts in `tools/research/<word>-check/`

### I6: What ratings does a player need, and what is each in a body?
Status: Done, reviewed 21 Dec 13:35: feeds I7. Three new ratings worth having (Passing, Release, Hands); Rebounding, Block and Perimeter defence are more number than body; reaction is not a body rating (finished 12:20, 21 Dec, Adelaide, director swarm 1, brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I6-ratings.md`, scripts in `tools/research/ratings/`
Today's ratings are in `src/ratings.js` (shooting by range, finishing, handling, block, perimeter defence, rebounding, strength, height, wingspan, weight, speed, quickness, vertical), priced against a cap (`docs/rating-budget.md`) and limited by height (`docs/physical-limits.md`). No passing, steal, hands or vision rating exists.
(1) For each skill that passing, catching, on-ball play, shots, contests and rebounds rest on (the lists in I2 to I4, read their briefs): how it is measured in real people (combine drills, tracking, lab studies), the spread from an ordinary to the best player, and what in a body it is (a time, a speed, a distance, an error).
(2) A set of ratings that covers them, each 0 to 99 with 75 competent, each with what 50, 75 and 99 are in a body and its source; where two can be one; where one would do nothing.
(3) How a new rating could be priced against the others (the method of `docs/rating-budget.md`, `tools/rating-value.js`).
**End with:** the set, a table; what is new against today's; what is left without a source.

### I12: Is there a hot hand, a clutch player, a man who keeps his nerve?
Status: Done, reviewed 21 Dec 13:35: checked by CI12 (holds up): hot hand small in games, choking real (about 3 points off a free throw late and close); no make bonus; a bot heat check and a wider release under pressure are options for CJ (finished 12:52, 21 Dec, Adelaide, director swarm 1, brought from CJ's PC by the Mediator)
Needs: nothing
Write: `docs/research/overnight/I12-nerve.md`, scripts in a folder `nerve`
Other games mostly do this with dice; this game must not (the rules above). First: does it exist? The research as it stands (the hot hand: Gilovich, Vallone and Tversky 1985, and the work since that found a bias in their method, Miller and Sanjurjo 2018, and what tracking data shows; clutch shooting and free throws under pressure; consistency between games), each with its size and how sure. Then, only for what holds up: what it is in a body or a head (a release that spreads more under pressure, a slower decision, a shorter look), and how it could be one without dice. Then what other games do and what players think of it (I5's way). End with: what exists, how big, what it could be here, and what would be dice in disguise.

### CI12: Check I12: does what it says about nerve hold up?
Status: Done, reviewed 21 Dec 13:35: I12 holds; bots lean slightly hot on layups (about 3 points), cause not tested; the wider release under pressure widens a random draw, CJ's call (finished 12:59, 21 Dec, Adelaide, director swarm 1, brought from CJ's PC by the Mediator)
Needs: I12
Write: `docs/research/overnight/CI12-check.md`, scripts in a folder `nerve-check`
Find again yourself, before you read I12's scripts: the size of the hot hand after the correction for the bias, and how much free-throw making falls in the last minutes of close games, from sources of your own. Then read I12 and its sources (open five at random): does each say what I12 says? Of each result: holds up, holds up with a warning, or does not hold up.

### I7: The design brief: a model of every interaction, for a swarm to build
Status: Done, reviewed 21 Dec 16:10: revised after CI7 (14:03), all five fixes taken (first push about 7 m/s², the integrator named, M170's hand times, the contest sized from the measurement, nerve option B left out). Its section 8 holds 12 choices for CJ; question 11 answered 13:32 (DECISIONS), the rest asked one at a time. No task from it yet; the build swarm X1 built six of its pieces in a copy
Needs: I1, I2, I3, I4, I5, I6, I8, I9, I10, I11, I12
Write: `docs/research/overnight/I7-brief.md`
Read the nine reports (and their briefs). Write the design brief CJ asked for: detailed enough that a swarm of agents, working in parallel chats with no one to ask, can build a model of the game's interactions close enough that ZBall can use it or base its own on it.
It holds, at least:
1. **The goal in CJ's words,** and what the model is for: to say, for any moment, what each man can do and what would happen, from ratings, bodies, places and timing; for bots to choose by; for tuning ratings; for CJ to see why something happened.
2. **The rules it keeps** (from "The I briefs, together"), and how each interaction then works without dice: what the rating sets in a body, what the physics settles. Where I1 found dice today, what replaces them.
3. **Every interaction**, one section each: the variables (from I2 to I4), each with its source and size, the ratings (from I6) that own them, what it takes in and gives out, how it is tested (a number from the world it must come near), and what in today's code it touches (I1).
4. **The ratings and badges,** as I6 and I8 set them: every candidate from I8 with keep, merge or drop and why, so CJ can compare them all; what changes from today and in which order.
4b. **How the odds are known before a play** (I9), for bots, for what a person is shown, and for tuning; CJ's case worked through in full: a long pass against a short one, past a defender running at the lane, with high and low ratings, with and without an intercepting badge.
5. **The architecture,** two or three ways with their cost: a library inside the game (`src/`), a separate model fed by the game's state (the fast court, `tools/court/`, is one), a calculator only for bots and tuning. How it stays the same game in the browser and in Node. How a person sees it (what is shown before he acts: I5).
6. **The work, cut for a swarm:** packages that can run side by side, each with its inputs, its outputs, its tests and what it must not touch; the order of what depends on what; what one agent must check of another's.
7. **How it is judged:** numbers from the world each interaction must come near, games that must stay good (points a possession, turnovers, the shot mix), what CJ looks at.
8. **The questions only CJ can answer,** each with the options and a recommendation, most important first, one line each.
9. **What is left without a source**, and how much the brief leans on it.
Keep the five lines for CJ first. Mark what is the reports' and what is yours. This brief decides what gets built: CI7 checks it before the Mediator writes a task.

### CI7: Check I7: does the design brief stand on what was found?
Status: Done, reviewed 21 Dec 16:10 (finished 13:15): I7 holds with five fixes, all taken in the revised I7
Needs: I7
Write: `docs/research/overnight/CI7-check.md`, scripts in `tools/research/interact-check/`
Rule 10. Pick the three numbers that most decide I7's design (most likely: the time a catcher needs, how fast a defender's hand reaches a lane or a dribble, make rates against a closeout) and find them again yourself, from sources of your own, before you read I2 to I6 and I8 to I10; push that. Then: does every section of I7 stand on a report, and every report on its sources (open five sources at random and see that they say it)? Does any part of I7 break the rules in "The I briefs, together" (dice where a body could decide, a number to reach, one thing for bots and another for people)? Could a swarm build from it with no one to ask: what is missing, what contradicts? For each section: holds up, holds up with a warning, or does not hold up.

## Parked

### W2: Blind watcher, 5v5 from positions (b)
Status: Open, parked until the next big changes to play (CJ, 19 Dec 14:03)
Owner: nobody
CJ: -
Needs: nothing
Write: `docs/research/overnight/W2.md`
Exactly as W1 (the same rules, the same games), by a chat that has not seen W1's report.

### W3: Blind watcher, 5v5 from pictures (a)
Status: Open, parked until the next big changes to play (CJ, 19 Dec 14:03)
Owner: nobody
CJ: -
Needs: nothing
Write: `docs/research/overnight/W3.md`
**Stay blind**, as W1: only the branch `watch-1`. Look at every sheet in `film/` in order (its README says how to read them): 2 minutes of one 5v5 game seen from the sideline, 4 pictures a second. List at most 10 things that do not look like real basketball or like real bodies, worst first: what you saw; the sheet and the picture numbers; how often; how sure; what would make you wrong. Bodies as well as play: posture, arms, feet, balance, what people do when they have nothing to do. No causes, no fixes.

### W4: Blind watcher, 5v5 from pictures (b)
Status: Open, parked until the next big changes to play (CJ, 19 Dec 14:03)
Owner: nobody
CJ: -
Needs: nothing
Write: `docs/research/overnight/W4.md`
Exactly as W3, by a chat that has not seen W3's report.

### W5: Blind watcher, 2v2 from positions
Status: Open, parked until the next big changes to play (CJ, 19 Dec 14:03)
Owner: nobody
CJ: -
Needs: nothing
Write: `docs/research/overnight/W5.md`
As W1, games `game_2v2_31` and `_32`.

### W6: Are the watchers right?
Status: Open, parked until the next big changes to play (CJ, 19 Dec 14:03)
Owner: nobody
CJ: -
Needs: W1, W2, W3, W4, W5
Write: `docs/research/overnight/W6-checked.md`
You are not blind: you have the repo. Put the five lists together: the same thing named by several counts once, with how many named it. For each, find out from the game's own log whether it is true: play the same seed (`mediator/checker-record.js` shows how; the commit is in `watch-1`'s README) and read the log around the times given. Table: the finding | named by | TRUE, FALSE ALARM or CANNOT TELL, with the log line | how often, counted by you over all the games | already known (a task or a line in `mediator/TASKS.md`) or new. A third of earlier findings were false alarms, so do not be kind. Rank the true ones by how much CJ would see them.

## With the director (outside the dashboard)

Moved from `QUEUE.md` by the Mediator, 21 Dec 11:58, word for word (CJ, 21 Dec 11:54: "my dashboard has every one of them listed as a task thats blocked or not started, because they dont operate in this dashboard and project like normal research tasks"). They run in CJ's director project; their reports land on his PC (`C:\Games\Claude\ZBallSwarm\`, `ZBallSwarm2\reports\`), and the Mediator puts each on this branch under its "Write:" name, reads it and moves it to "Reviewed" above. No chat in ZBall Research takes one. Rule 28 still holds: no task from I7, I12, B1, D1 or N1 before its check is read.

**The I briefs (21 Dec):** I1 to I6 and I8 to I10 may run side by side, a chat each; then I7; then CI7.

### The I briefs, together (read this before your own)
Asked for by CJ, 21 Dec 10:53: "Can you write me a huge design brief for a new autonomous project that will calculate our stats and potential interactions, like my passing one. Make it as detailed as you think it might be for a swarm of agents to get it close to where we might be able to either use it, or base ours on ... write a brief for a swarm to write the brief." His passing one, 21 Dec 04:50: "Calculate the passers rating, the distance, nearby traffic, their hands and steal rating, the receivers position, speed, hands, etc etc. Lots of variables should be considered when we actually get into the meat of the project, the part where we spend an entire day working out tiny details." (`mediator/TASKS.md` on main, "Plan: passing as a skill".)
**What the I briefs make:** I1 to I6 and I8 to I10 run side by side, one chat each, and gather; I7 writes from them the design brief for a later project of its own (a swarm of agents that builds the model); CI7 checks I7. Nothing here is built into the game.
**What "an interaction" is:** any moment where two or more men, or a man and the ball, contest something: a pass and its catch, a steal of a pass, a dribble against a defender (poke, reach, body, blow-by, shield), a drive and the help, a shot and its contest, a block, a finish at the rim, a rebound and the box-out, a post-up, a screen, a loose ball, a foul. For each: what decides it in the world, and what can decide it in ours.
**The rules of this game, which every I brief keeps** (`docs/design-principles.md`, `docs/DECISIONS.md` on main; quote what you lean on): no dice where a body can decide: a rating sets what a body can do (how fast, how far, how soon, how precise), and the physics and the timing settle the outcome; outcomes predictable, the same input gives the same result; the ball is lost only through another player's action (a pass never held may be fumbled, M170); real numbers with a source, every one a slider; bots get abilities, never numbers to reach; it is the same for people and bots. A proposal that needs a dice roll says so plainly and why nothing physical can do it.
**A number** has its source (paper, data set, page), who was measured, how many, and how sure. No source: say "none found", never a guess dressed as a number. Copy no long passages: numbers and your own words.
Run the game only where your brief says so (rule 3: a fresh copy of main). Each I brief stops after 3 hours (rule 5).

### Running the I briefs in one director chat (CJ, 21 Dec 11:17)
CJ runs the I briefs in a project of their own that can start subagents, not in ZBall Research: "they'll be part of a separate director project, the thing that i hate cause it misses my design context, but i need it for the autonomous part to create subagents at will". So everything that chat needs is here; it reads nothing else first.
**No GitHub at all** (CJ, 21 Dec 11:26: "air tight would just be giving me the files"). CJ gave the director two files made from this list and `main` at 15955a0: `ZBall-I-briefs.md` (how it runs them, the rules, the briefs) and `ZBall-code-15955a0.zip` (the game, no bug logs or pictures). Its reports come back to CJ as files; he hands them to the Mediator ("Read the I briefs"), who puts them here and sets each Status. If a brief here changes, the file must be made again.

**Design context** (every subagent gets this):
- ZBall is CJ's basketball game: a realistic feel (real ball, rim, bodies, reach) shown arcade style. He plays on PC with a controller. It is built by chats that work through the repo; a Mediator decides what gets built, after research like this.
- What he wants from the game, in his words: "the stats and physics of the situation should make the result" (20 Dec 16:47); bots get abilities, not numbers to reach: "it sounds more like you're chasing stats again which ist he model we're moving away from. or are you just proposing we add that into what they're capable of doing" (20 Dec 21:46); "a night of exploring is better than a night of our opinions" (18 Dec 22:01).
- What annoys him: tuning until a number comes out; hidden dice or scripted outcomes ("scripted steals"); anything that is faster, higher or luckier than a body could be; a stat that does nothing; long answers in technical words; claims without a source; being asked technical questions (ask what he wants and sees, in plain words, with a recommendation).
- The standing rules are in "The I briefs, together" above; the full text is `docs/design-principles.md` and `docs/DECISIONS.md` on `main`. When a finding pulls against them, say so plainly and leave the choice to CJ.

**The second batch (CJ, 21 Dec 11:37: "we can do 20 more if you can think of things to write for it"),** given to a second director chat as `ZBall-batch2-briefs.md`; its shared rules are in that file, as in "The I briefs, together".

### X1: Build what the research found, in a copy of the game (swarm 3)
Status: Done (15:28, 21 Dec, Adelaide; branch `all` in ZexAU/ZBallSwarm). Mediator's sanity pass 16:05: every new switch off equals `start` (`regression.js --node`, one `--set`), confirmed; `npm run check` minus the regression, all on: 20 of 22 pass, `traj-check` and `mocap/shot-live.js` fail (the shooting elbow and shoulder over 1800 deg/s about 1.3 s into the shot, the arm after the release). Run piece by piece on their branches: only `p6-shot-wait` (`shotNoWait`) fails shot-live, the seven others pass; `start` passes both. Its checker did not run it. Cost: about 299 million tokens (CJ).
Needs: nothing (CJ, 21 Dec 13:13 and 13:15: build it in a copy and see, rather than one task at a time; started before I7 and CI7 on his word)
Write: in the repo `ZexAU/ZBallSwarm` (made by CJ 13:19, set up by the Mediator: `main` holds BRIEF.md and the research, `start` the game at ae294f0; a branch a piece, `reports/`, `checks/`, `all` at the end). The Mediator reads it there; nothing reaches ZBall except as a task
The brief, word for word: `X1-build-brief.md` beside this file. Given to the director as `ZBall-build-brief.md`, with `ZBall-code-ae294f0.zip` and `ZBall-research-reports.zip` (on CJ's PC, `C:\Games\Claude\ZBall\stall-runs\swarm3\`). Its checker runs inside it (step 4 of the brief). Pieces P1 to P6; nothing from it reaches the game except as a task, copied from its code.
