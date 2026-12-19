# Overnight research: briefs the Mediator has reviewed, and parked ones

Moved here from `QUEUE.md` by the Mediator when reviewed, as tasks move to `mediator/TASKS-archive.md`. Nobody takes a brief from this file.

## Reviewed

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

