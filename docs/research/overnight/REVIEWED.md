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

