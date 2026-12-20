# ZBall state

The State file (since 16 Dec 2026, evening; `docs/HANDOFF.md` until then). **"Now" is rewritten, never appended to**, by the Agent at the end of every chat;
the version it replaces moves to the appendix at the end. Below "Now" is the cold-start record: how to run, deploy, the
branches and CJ's preferences. ZBall runs as two chats, the Mediator and the Agent (`CLAUDE.md` "How we work"). Read
`CLAUDE.md`, `docs/DECISIONS.md`, then "Now", then your task in `mediator/TASKS.md`.

## Now (19 Dec 2026, 02:16, Agent main chat, after M115)

**Waiting on:** the Mediator, to review **M66** (and M107, M109 if not yet done: `mediator/TASKS.md` has each task's status). The third chat has stopped after M66, as CJ asked; M105 is next for it, after that review. The other chats' lines below are as they wrote them at 01:20.
- **M149** (`passRoom`, on; 5v5 bots) waits for review: in a pass choice, room counts only as far as an opponent could close it before the man has acted, so the ball is brought up. Two 5v5 games: possessions with four or more own-half passes 61% to 5%, own-half passes with nobody within 4 m 42% to 9%, over half way after 9.0 to 3.6 s. Open: passes lost 1.8% to 3.9%, too few games to say. Trust: seeded counts; not watched in motion, not played; the ten games are the Mediator's.
- **M148** (the launcher only, no switch) waits for review: Play games has Calm (a third of the PC's threads, 8 on CJ's, chosen at first) and Full (all but one), the last choice stays; the row says how many at once and games an hour; `tools/stall-hunt.cmd` by itself is calm; `NIGHT_OFF` is empty, so M147's strides play at night. Trust: `launcher/runs-test.js` all right on Linux with real games; not run on Windows.
- **M146** (`meetPass`, on; bots, every mode, also a bot team-mate of a person) waits for review: a man a pass is coming to runs on, steps to meet it, or hops into his shot. Standing still through the second half of the flight: 5v5 60% to 2%, 2v2 25% to 1% (two and four games). Passes caught by the man they were for: the same. Open: 5v5 points a possession 1.15 to 0.82 over two games that lie far apart (1.13 and 0.58), too few to say. Trust: seeded counts, ten catches looked at as strips; not watched in motion, not played.
- **M147** (`finStride`, on; bots and people, every mode) waits for review: a dunk or layup gathers with two running strides sized by his legs and his run, and he leaves the floor where the second lands; pressed from way out he runs in dribbling first. A 1.98 m man at 6 m/s: 1.7 and 1.4 m in 0.56 s, before 1.1 and 0.8 in 0.39. Trust: staged over nine bodies and speeds, seeded games, strips looked at; not played, the long tests are the Mediator's.
- **M145** (`botFlightThink`, on; bots, every mode) waits for review: a bot makes up his mind while the ball flies and acts as he catches it; a pass leaves him 0.25 s after the catch at the soonest, turning to it. Standing still for over 0.1 s after a catch: 375 of 602 to 0 of 603 (two 5v5 games), 66 of 431 to 2 of 465 (four 2v2 games). Trust: seeded counts, ten catches looked at as stills; IQ 70, 300 against 400 ms and more games are the Mediator's; not played.
- **M130** (`passFromShot`, on; bots and people, every mode) waits for review: from the gather to the release Square throws the ball to the team-mate, from where the hands are, at the arms' own speed (8 m/s); a bot looks again on the way up and does the same when hands have cost his shot something and a team-mate has the better one. Staged layup into two men: a man free 12 of 12 passed, nobody free 0 of 12. Left: bots hardly ever do it out of a dunk, their read of a coming block (M128) misses most; no pass pose of its own. Trust: staged, three seeded games, stills looked at; not played, the 20 games are the Mediator's.
- **M144** (no switch; menus and who plays with which body) waits for review: every seat plays the build its box says, Standard is always the same 1.98 m man, and starting or watching a game never writes to a saved player. A bot's ball handling is now his own too (it was yours). Trust: 20 starts and 20 Apply and restart through the real screen with the pad, 372 readings, 0 differ, saved players unchanged (the code before: 279 and 22); headless games the same to the last digit; not played. `node tools/net-test.js` fails on main with and without it (bodies of the friend's team-mates expected 1.98 m, drawn 1.62).
- **M143** (inside `calloutPoints`, on; words only) waits for review: a basket's pop-up and AND ONE say only what they were worth ("+2", "+3"); BLOCKED, STUFFED, STEAL, SHOT CLOCK and the streak stand alone. Trust: 81 baskets in three seeded games, 0 wrong; stills looked at; not watched in motion.
- **M142** (no switch; the animation viewer only) waits for review: Tools > Animations no longer stops when the red man steals the ball and dunks; the viewer's own bot had no IQ to ask. Trust: the crash made to happen every time, then gone; every other scene the same frame for frame; pose check 10 of 10. `npm run check` can still fail at random on the elbow in `shot-live.js`.
- **M140** (the Decisions row itself; watching bots, drawing only) waits for review: d-pad right, I or the pause menu's Decisions row chooses whose decisions show above their heads: nobody, on the ball, on and off it, everybody. Trust: 300 of 300 labels in two seeded 5v5 games equal the man's last choice in the log; the same game step for step with them off and on; On ball is today's picture to the pixel; stills looked at, not watched in motion.
- **M132** (no switch; the recorder and tools only) waits for review: CJ's log of 19 Dec 14:52 plays again to its end, and so do his other five logs of 1v1 and 2v2, each on its own commit. The cause was the last digit of sin and cos, which Firefox takes from Windows; the replay now uses the same functions (`tools/winmath.js`). Trust: equal to the Windows library on 1.5 million numbers, the state equal to the last digit at the checkpoints of new logs. Left: the 5v5 log of 19 Dec 00:38 and an online host's log crash in the replay, as before.
- **M110** (`directorCam`, on; watching bots only) waits for review: the director's camera, both stages. The view that follows a man goes with him and keeps its angle; only the stick or a right-drag turns it. Trust: a seeded 60 s of 5v5 is the same game to the last digit however the camera is flown; stills looked at; driven by a made-up pad, not a real one.
- **M141** (no switch; drawing only) waits for review: a shot's call-out goes when its shot is over. The ones that hung were jump shots from right under the rim, about 1 shot in 110: nothing told them how they ended. One taken away by a restart, a new game or a placed ball now takes its call-out with it. Trust: read off the page in seeded 5v5 games, the same games to the last digit; not played. `node tools/callout-check.js`.
- **M116** (no switch; drawing only) waits for review: a dunk shows no percentage in the call-out, the live panel or the stats. What it showed was the percentage of the shot before it. Trust: the same games ball for ball, 16 dunks counted, stills looked at; not played.
- **M138** (tools only) waits for review: men on the fast court jump, the ball flies, and the hand that gets there first has it: rebounds, throws, loose balls, contests and blocks. The mirror on 22 games: the farthest line 29 points off before, 7 after; 8 of 23 close enough. About a sixth slower. Trust: the same man as the game in 94% of 1,000 staged misses; not run on a graphics card; numbers from 30 games of 19 Dec, to be made again; `copied.pt` (the team to beat) cannot jump yet.
- **M135** (tools only) waits for review: the fast court brakes and turns by speed, a shot takes its time and is judged when the ball leaves the hand, a dribble can get away, slow throws arrive, the lines are the game's. The mirror: 1 of 19 lines close enough to 5, on 30 games not used for the numbers; still off: losing the ball on running into a man, which shot he takes; rebounds and loose balls are M138's. `numbers.json` is a mixture of 30 games of today and the night of 18 Dec: make it again after tonight's games. Trust: checked on a processor only, not in the viewer; the learner's own eyes do not show a dead dribble yet.
- **M125** (inside `gatherSteps`, on; planted gait, drawing only) waits for review: in a layup or dunk a bumped man's landing foot stays where it comes down. Seeds 21 to 28: pictures with a foot jumping on the floor 13 to 0; no foot down at the jump 1 of 151, as before. The price: 2 men in 152 take a quick extra skip-step. Trust: counted, stills looked at; not played.
- **M136** (`pokeFront`, on; every mode, bots and people) waits for review: nobody pokes a dribble that is more than 0.2 m behind his middle. In four 5v5 games such pokes went 14 to 0. All pokes 97 to 69, but single games run from 11 to 27, so no fall is claimed. Trust: staged and counted in seeded games; not played, long tests not run.
- **M105** (`fiveDefOpen`, on; 5v5 bots only) waits for review: a defender off the ball goes to any point on the floor, scored in points. Within 1 m of one of the old six answers 68% to 16% of the time; points a possession against 1.12 to 0.92 (six games), turnovers up, 33 to 47% of possessions. Trust: counted on 8 games, three stills looked at; not watched in motion; seeds 3 to 10 and what leaking brings are the Mediator's.
- **M133** (`dunkCueTouch`, on; sound and shake only) waits for review: a dunk slams when the ball or the gripping hand meets the ring, and only then. Two 2v2 games: 55 slams, 48 of them with no dunk at the rim, to 25, one for each dunk that touched the ring. 9 of 34 made dunks go clean through without a grip and have no clang. Trust: counted and staged, not listened to.
- **M129** (`botCatchSee`, on; bots, every mode) waits for review: a bot who gets the ball does nothing new with it until his reaction plus his decision time has gone by since the ball set off to him, never under 0.2 s (`botCatchHands`, an estimate). First acts under 0.2 s: 892 of 915 to 0 of 707 (two 5v5 games, with M105), 0 in 2v2 and 1v1. Trust: seeded counts, ten catches looked at as floor drawings, not as bodies on screen; long tests not run. Seen, not touched: a man who brakes with the ball held stops dead (6.9 m/s in 0.15 s), the game's own pick-up (M123).
- **M139** (`dunkWall`, on; bots and people, every mode) waits for review: a man straight in front of a dunk goes up with both hands and both count. Staged, of 20: up in time he stops 16 (15 on the first touch; before 11 and 0), 0.3 s late 8 (4; before 1 and 1), the short man 0. Trust: staged, two 5v5 games, stills looked at; not played. `tools/regression.js` has no such dunk in it, so it cannot see this switch.
- **M128** (`dunkBlock`, on; bots and people, every mode) waits for review: a defender's hand that meets the ball of a dunk stops it when it has more behind it. **The stop condition holds in substance:** a 2.10 m man straight in the line and up in time touches the ball every time and never stops a live dunk (9 of 20 go in with it on and with it off); beside the line he does, 6 of 20 on the first touch at the ring. No number was tuned. Two 5v5 games: 8 of 20 dunks with a man near stopped, 0 of 5 with nobody near. Trust: seeded and staged, stills looked at, not played; long tests not run.
- **M137** (tools only) waits for review: the night's 5v5 games keep 30 rows a second round every shot, pass, rebound, loose ball and poke (about 1.5 MB a game, kept under 10 GB a night), and `tools/court/mirror.py` holds the fast court against the same real moments: 1 of 19 lines close enough on 40 games (what becomes of a pass). Largest causes found: men cannot brake hard enough, a shot leaves the hand at once, a loose ball goes by distance alone. Trust: the mirror calls nothing wrong against itself and catches three faults made on purpose; about 350 games are needed for rebounds to 2 points (40 here).
- **M127** (`jumpAll`, on; 2v2 and 5v5 bots) waits for review: any bot jumps for a loose ball when that gets his hands on it sooner, and any defender near a shot or finish goes up at it. Rebounds taken in the air 53 of 89 in four 5v5 games, 5 of 71 with it off. Nearly half of the new jumps at jump shots bother the shot little (31 of 68). His hand counts in the air through M126. Trust: counted, stills looked at; long tests not run.
- **M126** (`handsAll`, on; 2v2 and 5v5) waits for review: any defender near enough contests, blocks and pokes, whoever he guards; arms drawn up with it. **Its stop condition tripped: pokes 60 to 106 in four 5v5 games (1.77 times, limit 1.5)**; no number was changed, the Mediator decides. Trust: staged cases right, four seeded games each way; stills looked at, not played.
- **M134** (launcher only, no switch) waits for review: "Runs for Claude" in the ZBall window: Play games, Graphics card test, Learning night (held until `launcher/runs.json` says `"learn": "ready"`); the answer stays in the row and in `stall-runs/latest.txt`. Trust: every step driven on Linux with real games; not yet run on Windows.
- **M131** (`boardSolid`, on; bots and people, every mode) waits for review: the backboard stops the ball in a hand and the arm in a dunk or layup, and a finish leaves the floor the way he is really going, turned and slowed only as far as one plant foot can; no dunk if the hand cannot be up in time. Held ball in the glass 44 steps to 0 (2v2, three games). Trust: seeded counts, his two moments staged and looked at; not played.
- **M124** (`inputPerStep`, on) waits for review: in a game you play everybody's controls are read before each physics step, so it is the same game at any screen speed. Bots alone at 360 pictures a second: passes to nobody 58 of 120 before, 0 of 142 now, every position equal to the headless game. Trust: exact and seeded, with a made-up clock; not played on a real fast screen.
- **M118** (tools only) waits for review: `tools/court/measure.js` reads the real game's odds (passes, shots, dribble, loose balls) off recorded games into `tools/court/numbers.json`, for the fast court (M119). Made from 1,600 of the night's games. Trust: on games held back, every group within 3 points; not yet judged on seeds 1601 and up, the Mediator's.
- **To delete (for the Mediator), from M118:** `stall-runs/to delete/court-numbers-1600.json` on CJ's PC, 0.8 MB: a spare copy of `tools/court/numbers.json`, the same file byte for byte (sha256 97d99811161a40c8). Nothing reads it. Moved there from `stall-runs/_pack/` on 19 Dec.
- **M120** (tools only) waits for review: `tools/court/learn.py` and `judge.py`, one net for ten men that learns from points alone on the fast court, and `tools/court-night.cmd`. Trust: learns on a toy court in 3 minutes and nothing with the points dealt wrongly; 15 minutes of 5v5 on a processor still loses (-0.25 a possession) and cannot throw in; the team to beat (`copied.pt`) makes 0.50 a possession where the night's bots made 1.03. Never run on a graphics card or Windows. No learning night before the sim is closer (the Mediator).
- **M119** (tools only) waits for review: `tools/court/court.py`, ten discs and a ball, thousands of games at once, on M118's real odds; `check.py`, `bench.py`, `view.html`. Waiting on CJ's double-click of `tools/court-setup.cmd`, then `court-bench.cmd`, for the speed on his card. Trust: checked on a processor only; never run on a graphics card or on Windows.
- **M113** (`calloutPoints`, on; words only) waits for review: every pop-up has a small line under it, what happened and the points it gave ("Dunk +2") or who did it ("By Red 3"). Points read from the score: 0 of 51 basket pop-ups wrong in a 2v2 and a 5v5 game. On a phone held sideways the word now stands under the score, not on it. Trust: counted, stills of every kind looked at; not watched in motion.
- **M114** (`halfStripe`, 0.3; drawing only) waits for review: faint grey diagonal stripes over the far half in half-court games. Trust: looked at in stills and counted for flicker, not played.
- **M68** (`gatherSteps`, on; planted gait, drawing only) waits for review: a layup or dunk is gathered with two real steps, the plant foot down and still before the jump. No plant foot at the take-off: about 5 in 10 gathers before, 0 of 80 scripted ones now, 2 of 41 in watched 5v5 (both men shoved by another body in the last 0.06 s). The heel behind him in the second half of the gather 44 to 79 cm before, 20 to 25 now. Trust: counted, the film looked at; not judged by CJ.
- **M117** (drawing only, inside `hoopBack`) waits for review and CJ's look: the hoop's base and mast are always solid, only the arm over the court fades. The main chat has stopped.
- **M115** (`hoopBack`, on) waits for review, and for CJ to look at it: the hoop's base stands in the stands behind the wall, an arm carries the board, nothing on the floor. Touches of the support on the floor 370 to 0 in ten games. Trust: counted and looked at in stills, not played. The main chat has stopped.
- **M66** (`dunkJumpMax`, on; bots only): a bot goes up for a dunk with its full jump, as long as the dunk still works from there. Share of the full jump 0.87 to 1.00, palm over the rim 16 to about 26 cm (2v2 and 5v5). Trust: seeded counts and stills from the viewer; not watched in a live game.
- **M107** (`roleSpeedKeep`, on; 1v1, 2v2, 5v5, bots and people): whoever gets the ball, or loses it, moves on as he was moving. Speed and facing at a change of role differ 0 times (before, most of them); throw-ins lost after a make 14.8 to 7.2% (2v2), 17.2 to 9.1% (5v5). 5v5 turnovers rose, 31.5 to 36.6%: men who catch at a sprint beside the line run out with it. Trust: the counts are exact; not watched on screen.
- **M109** (`swingClear`, on; planted gait, drawing only): a foot in the air stays off the floor until it lands, and lands where it came down. In 60 s of 5v5, three seeds: slides of 15 cm or more 287, 329, 298 to 2, 4, 0, turns on the ball of the foot left out. Trust: the same game ball for ball, the film looked at; not judged by CJ. Left: the layup gather's steps (M68).
- **M121** (inside `brickMissOnly`, on; sound only) waits for review: a miss that lands on top of the rim clanks too (the ball's centre 5 cm or more above the ring as it touches); only the inside face is silent. Every miss from 3 m or more that touched the rim clanks once (23 of 23, two games), shots that went in 0. Trust: counted, not listened to.
- **M112** (`brickMissOnly`, on; sound only) waits for review: a shot that goes in never clanks; a miss clanks once, only off the outside of the rim. Open for the Mediator: 9 of 20 long misses land on top of the ring with the ball's centre 0.4 to 6 cm inside it and bounce out; by the Spec's line they are silent now. Trust: counted over two games, not listened to.
- **M76** is Done (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** is Done (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** (inside `fiveFree`, on; 5v5): a bot keeps a pass whose lane has shut as he lets go. The line it missed is now met in M107's games: the same pass kept at most 2 times in one possession (limit 3).
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** a man who catches with a defender on him kills his dribble at once (M102), more often in 5v5 than before M107; men run out of bounds after a catch at a sprint; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The pass read asks whether the man can stop inside the lines after the catch; and what the bug log keeps should not hang on one sample game (`netBall` was dropped from it this time) (M107 Results).
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

## Switch register

Every switch that changes behaviour, what it changes and its status (`CLAUDE.md` "Switches"). Since M57 (18 Dec) there is one build:
the switches /test/ had on became main's defaults (status "default"); a "testing" switch is off by default until its task turns it on.

| Setting | Values | Default on main | Status |
|---|---|---|---|
| `animGait` (Animation > Gait) | classic, planted | planted (M57) | default (T30); classic is the old gait |
| `gatherSteps` (Animation > Gather takes two steps) | 0, 1 | 1 (M68) | testing (M68); planted gait, drawing only; 0 = the running stride runs on through a layup's or dunk's gather |
| `finStride` (Dunks and layups > Two long strides), with `finStrideLen` 1 and `finStrideFit` 0.15 | 0, 1 | 1 (M147) | testing (M147); every mode, bots and people; 0 = the gather lasts `finGatherRun` at a sprint whatever the body, and a dunk leaves from the far edge of its window |
| `directorCam` (Camera > Director's camera while watching bots) | 0, 1 | 1 (M110) | testing (M110); watching bots only; 0 = the game's own camera, mouse and keys while watching |
| `swingClear` (Animation > Swinging foot clears the floor) | 0, 1 | 1 (M109) | testing (M109); planted gait, drawing only; 0 = a swinging foot hangs from the hips as they are and drags when they are low |
| `inputPerStep` (World > Same game on every screen) | 0, 1 | 1 (M124) | testing (M124); games you play, the one behind the menu and the online host; 0 = everybody is asked once a drawn picture, and a fast screen loses presses and bots' passes |
| `moveModel` (Movement) | arcade, real | real | default (T36); Arcade is the old movement |
| `ceilScaleSpeed`, `ceilScaleQuick`, `ceilScaleVertical`, `ceilScaleStrength` (Player > Height limit) | 0 to 2 | 1 (the data) | testing (M3); at 1 the ceilings are exactly the old ones |
| `botDunkAsk` (Bot IQ > Bots dunk only when they can) | 0, 1 | 0 | testing (M7); 0 is the old dunk choice |
| `ownCapsule` (Player > Own body on defence) | 0, 1 | 1 (M57) | default (M13); 0 is the 1.90 m reference collision body on defence and off the ball |
| `fiveOn` (Player > 5v5), with `fiveZoom` (Camera) | 0, 1 | 1 (M57) | default (M33); 0 is no 5v5 anywhere |
| `fiveFree` (Player > 5v5: all ten play the ball), with `passShot` 1 (M95: the receiver's shot against the handler's, in points) | 0, 1 | 1 (M90) | testing (M90, M95, M91, M99); 5v5 only, read when a game starts; 0 = only the first two of each team touch the ball |
| `passRoom` (Player > 5v5: room counts where somebody is near) | 0, 1 | 1 (M149) | testing (M149); 5v5 only, inside `fiveFree`; 0 = more room always makes a pass better, however far away everybody is |
| `fiveOffFree` (Player > 5v5: off the ball, go anywhere), with the `off...` weights (Bot IQ) | 0, 1 | 1 (M98) | testing (M98); 5v5 only, inside `fiveFree`; 0 = three set spots and 2v2's list |
| `keepAfterMake` (Rules > Keep play after a make) | 0, 1 | 1 (M57) | default (M37); 0 puts everyone back on fixed spots after a make |
| `ownSpeed` (Defender > Own speeds), with `ownDribbleShare` 0.88 and `botRunBack` 1 | 0, 1 | 1 (M57) | default (M43); 0 = the fixed caps (defSpeed 5.5, help 0.92 of it) and no run-back |
| `liveAfterMake` (Rules: play on after makes) | 0, 1 | 1 (M56) | default (M51, M56); full court, no dead ball after a make; inside it (M56) the taker walks round bodies and the look-ahead counts the help seat and the teammate as standing |
| `dunkPhysics` (Finishing: dunk by physics) | 0, 1 | 1 (M56) | default (M50; M54 Not done, M55 open); no make roll for a dunk, the rim decides. M116 (no switch of its own, a number not drawn): while it is 1 a dunk shows no percentage |
| `basketAtCrossing` (Rules > Basket when through the ring) | 0, 1 | 1 (M57) | default (M53); 0 counts the make 0.35 m below the rim, and a ball in the net can be taken |
| `botRimFirst` (Defender > Bots: protect the rim), with `botRimW` 6, `botRimBody` 1, `botRimOnly` 0.5, `botRimDepth` 1.5, `botRimGather` 1 and `botRimJump` 1 (M48, inside it) | 0, 1 | 1 (M57) | default (M47) |
| `clockOnMakes` (Rules > Clock runs after makes) | 0, 1 | 1 (M57) | default (M41); 0 = the game clock stops on every dead ball |
| `touchControls` (Settings > Controls and camera > Touch controls) | 'off', 'auto' | 'auto' (M57) | default (M28); a touch layout for phone testing, shown from the first touch on a touch screen |
| `holdCount` (Rules > 5-second count) | 'close', 'held' | 'held' (M57) | default (M36); 'held' counts any hold, pivots do not reset it (CJ's stopgap) |
| `botFinishAsk` (Bot IQ > Bots finish only when they can) | 0, 1 | 1 (M57) | default (M44) |
| `airDunk` (Finishing > Dunk from the air) | 0, 1 | 1 (M57) | default (M45); slider `airDunkHandSpeed` 4 m/s is a feel value |
| `foulsOn` (Rules > Fouls) | true, false | false (M57) | default (the /test/ list had fouls off; main had them on before) |
| `liveRestarts` (Rules > Throw-ins without placing) | 0, 1 | 1 (M71) | testing (M71); full court; 0 = the pause and the placed inbound; inside it the thrower's limits (M80) and, with liveAfterMake, the end-line throw-in after a make (M81) |
| `jumpBallKeep` (Player > Keep speed in a jump with the ball) | 0, 1 | 1 (M67) | testing (M67); 0 = a jump with the ball slows to the jump shot's drift at take-off |
| `fiveDefFree` (Player > 5v5: defenders choose), with 19 `od*` weights (feel values, for training) | 0, 1 | 1 (M97) | testing (M97); 5v5 only, inside `fiveFree`; 0 = the help defender's old choice, the other three stay with their man |
| `fiveDefOpen` (Player > 5v5: defenders go anywhere), with 15 `od*` weights of its own | 0, 1 | 1 (M105) | testing (M105); 5v5 only, inside `fiveDefFree`; 0 = M97's six options |
| `laneAll` (Player > 5v5: the handler sees all five) | 0, 1 | 1 (M104) | testing (M104); 5v5 only, inside `fiveFree`; 0 = he reads only his guard and the helper, as in 2v2 |
| `jumpAll` (Player > Anybody can jump) | 0, 1 | 1 (M127) | testing (M127); 2v2 and 5v5; 0 = only the man on the ball, his guard and the help man set to the rim jump |
| `calloutPoints` (Presentation > Callouts say what they were worth) | 0, 1 | 1 (M113) | testing (M113, M143: baskets and AND ONE only); words only; 0 = the big word alone, where it stood |
| `halfStripe` (Camera > Far half striped) | 0 to 1 | 0.3 (M114, a feel value) | testing (M114); drawing only, half-court games; 0 = no stripes |
| `botCatchSee` (Bot IQ > Bots need a moment with the ball), with `botCatchHands` 0.2 s (an estimate) | 0, 1 | 1 (M129) | testing (M129); bots only, every mode; 0 = a bot acts the moment it touches the ball |
| `meetPass` (Teammate > Goes to meet a pass), with `meetReact` 0.2 s | 0, 1 | 1 (M146) | testing (M146); bots only, every mode; 0 = the receiver goes on as he was, and who stood stands |
| `botFlightThink` (Bot IQ > Bots decide while the ball flies), with `botPassHands` 0.25 s (an estimate) | 0, 1 | 1 (M145) | testing (M145); bots only, every mode, inside `botCatchSee`; 0 = M129 as it was, `botCatchHands` after every catch |
| `dunkBlock` (Dunks and layups > Dunks can be blocked) | 0, 1 | 1 (M128) | testing (M128); every mode, bots and people; with `dunkHandSpeed` 6.5 and `dunkHandPush` 0.025, both estimates; 0 = nothing stops a dunk once he gathers |
| `dunkWall` (Dunks and layups > Both hands up at a dunk) | 0, 1 | 1 (M139) | testing (M139); every mode, bots and people, inside `dunkBlock`; 0 = always one hand at a dunk |
| `passFromShot` (Dribble and passing > Pass out of a shot), with `passArms` 0.62 (measured on overarm throwers, not chest passes) | 0, 1 | 1 (M130) | testing (M130); every mode, bots and people; 0 = a shot or finish once begun goes on |
| `boardSolid` (Dunks and layups > Solid board, real take-off) | 0, 1 | 1 (M131) | testing (M131); 0 = a held ball and the arm pass through the backboard, and a dunk or layup goes straight at the rim from any run |
| `hoopBack` (Hoop and shot quality > Hoop stands back) | 0, 1 | 1 (M115) | testing (M115); 0 = the old pole and padded base over the end line, and bots walk round it |
| `brickByShot` (Hoop > Rim clank by the shot), with `brickLong` 6 m, `brickShort` 3 m, `brickMid` 0.5 (a feel value) | 0, 1 | 1 (M76) | testing (M76); sound only; 0 = every touch of the rim clanks |
| `brickMissOnly` (Hoop > Only misses clank), works with `brickByShot` | 0, 1 | 1 (M112) | testing (M112); sound only; 0 = as M76: a shot that drops in off the rim clanks too |
| `dunkCueTouch` (Hoop > Slam only on a touch) | 0, 1 | 1 (M133) | testing (M133); sound and shake only; 0 = a dunk slams at its release whatever it met, and again when its man gets the ball back |
| `pokeFront` (Defender > No poke behind the back) | 0, 1 | 1 (M136) | testing (M136); every mode, bots and people; 0 = a dribble within reach is poked whichever way he faces |
| `handsAll` (Defender > Every defender's hands count) | 0, 1 | 1 (M126) | testing (M126); 2v2 and 5v5, bots and people; 0 = only the man bound to the ball contests, blocks and pokes |
| `explore` (Player > 5v5: tries another choice), with `exploreHold` (s a tried stand lasts) | 0 to 1 | 0 (M100) | a tool for the overnight run (0.2 in half its 5v5 games), not a feel setting: stays 0; 5v5 only |
| `inboundGuard` (Rules > Nobody crowds the thrower), with `inboundSpace` 1.0 m | 0, 1 | 1 (M96) | testing (M96); 0 = opponents may stand over the line and in the thrower's face |
| `throwerIn` (Rules > The thrower steps back in) | 0, 1 | 1 (M101) | testing (M101); 2v2 and 5v5 full court; 0 = a bot without the ball may stand out of bounds, and 2v2's man off the ball stands when no spot round the basket is in a pass's reach |
| `roleSpeedKeep` (Player > Keep speed when the ball changes hands) | 0, 1 | 1 (M107) | testing (M107); 1v1, 2v2 and 5v5, bots and people; 0 = a man takes the speed and facing he had the last time he played that role |
| `inboundRead` (Rules > Bots read the throw-in), with `inboundSafe` 0.12 s (for training) | 0, 1 | 1 (M89) | testing (M89); 0 = the bot waits 0.8 to 2 s and passes without looking |
| `contactAll` (Body contact > Every body pushes), with `giveWaySpeed` 1.5 m/s (a feel value) | 0, 1 | 1 (M92) | testing (M92); 0 = only you, the defender and the off-ball teammate push; anyone else is a wall |
| `takerFailsafe` (Rules > Fail-safe: next man takes it), with `takerStuck` 2 s | 0, 1 | 1 (M92) | testing (M92); 0 = a game waits for the named taker however long he is stuck |
| `matePlanCap` (Player > Catch run at own speed) | 0, 1 | 1 (M72) | testing (M72); 0 = the teammate follows the committed catch plan exactly (a held-up teammate jumped back onto it in one step) |
| `dunkJumpMax` (Dunks and layups > Bots dunk as high as they can), with `dunkJumpShare` 1 and `dunkJumpLeeway` 0.10 | 0, 1 | 1 (M66) | testing (M66); bots only; 0 = only as high as the dunk needs, as a person's does |
| `airKeep` (Player > Keep speed in the air) | 0, 1 | 1 (M63) | testing (M63); 0 = the air steers toward the stick's target at airControl, so letting go of the stick stops you mid-air |
| `fatigueOn` (Fatigue (M77) folder, every number a slider) | 0, 1 | 1 (M77) | testing (M77); 0 = no bar, no maximum, no penalties, bots unchanged (the regression equals the baseline) |
| Sandbox layer "Reach-aware feet" (`LY.reach`, `tools/anim-sandbox/`) | on, off | not in the game | testing (M22, stopped); off is the sandbox before M22 exactly |
| none (M141): the call-out over a shooter | - | - | no switch, a picture only: every shot of the game tells its call-out how it ended, and one whose shot was taken away goes at once |

## What ZBall is

A basketball game with a realistic feel (real ball, rim, body and reach numbers, FIBA sizes) shown arcade style (isometric
camera, stick-skeleton players). It runs in the browser: Three.js, Rapier physics, lil-gui, no build step. CJ (the owner,
GitHub `ZexAU`) plays mostly on PC with a PlayStation-style controller, sometimes on mobile. Modes: Play (Quick Game, Practice),
Multiplayer (host-authoritative PeerJS, one friend, lobby up to 4 humans is not built), a bot game behind the main menu.
`CLAUDE.md` has the modes, the systems list and the working rules; `docs/design-principles.md` has the standing design rules.

## Run it

- Online: https://zexau.github.io/ZBall/ (GitHub Pages). **This is the main link and where CJ tests.**
- The game before 18 Dec (the frozen `legacy` branch, M57): https://zexau.github.io/ZBall/legacy/ (LEGACY label). /test/ sends to the root;
  the motion sandbox is at /sandbox/ (and /test/sandbox/).
- Secondary copy: https://claude.ai/artifact/Cw8xdZ859gCFtmscL2pLEA (cannot do online play). Republish it after a merge with
  `publish_files` from up-to-date main: `index.html`, `css/style.css` and every `src/*.js` at their repo paths, mode `replace`.
  Never publish `dist/zball.html` as `index.html`. Optional; CJ plays on Pages.
- Locally: `npm install`, then `npm run serve` and open http://localhost:8080. The launcher for Windows is `ZBall.cmd`
  (`docs/launcher.md`). Headless sim: `docs/headless-sim.md`.
- Checks: `npm run check` is the main gate (regression, menu, pose, reference, dribble, snapshot, limits and more).
  `npm run sim:test` for gameplay, physics or AI; `npm run check:online` for networking. The test tiers by change type are in
  `CLAUDE.md` "Testing".

## How deploys work

GitHub Pages deploys from `main` on every merge (`.github/workflows/pages.yml`), plus a 30-minute schedule: main at the root, the
`legacy` branch at /legacy/, the sandbox at /sandbox/ and /test/sandbox/, and a /test/ page that sends to the root (M57). CJ has
standing permission for you to merge your own PR once `npm run check` and the required checks pass.
Open PRs with the attribution lines the platform gives you, assigned to and reviewed by `ZexAU`. Branch names are per task.

## Branches

- `main`: the game, and all work (M57, 18 Dec: the Animation build became main, its /test/ settings became the defaults).
- `legacy`: main as it was at a8641cf (18 Dec 01:08), before M57. Never changed again; served at /legacy/.
- `Animation`: frozen at M57 (everything on it is in main). Do not commit to it; its README says so.
- Many old `claude/project-thread-*` and `claude/*` branches are finished threads; they are safe to ignore or delete.

## Doc map

| Need | File |
|---|---|
| Rules of the project, modes, systems | `CLAUDE.md`, `README.md` (controls, ratings, how it plays) |
| CJ's current answers | `docs/DECISIONS.md` (read before asking him anything) |
| Open and finished work | `mediator/TASKS-archive.md` (status index at the top) |
| Lessons from CJ's rejections | `docs/review-lessons.md` (add a row per rejection) |
| Menus (approved source of truth) | `docs/menu-spec.md`, `menu-spec-play.md`, `menu-spec-players.md`, QA list `docs/handoff-assets/menu-rebuild/QA-list.md` |
| Design rules | `docs/design-principles.md` |
| Gameplay specs | `rules.md`, `dunk-design.md`, `ball-physics.md`, `reach.md`, `contact.md`, `shooting-stats.md`, `online.md`, `stats.md` |
| Movement and animation | `stance-and-movement.md`, `movement-animation.md`, `mocap-pipeline.md`, `crossover-hand.md`, `dribble-demo.md`, `research/foot-skate.md` |
| Bots | `ai-architecture.md`, `bot-iq.md`, `iq-spec.md`, `bot-tuning.md` |
| Ratings and limits | `rating-budget.md`, `physical-limits.md`, `data/reference/README.md` |
| Diagnoses | `research/shooting-diagnosis.md`, `research/foot-skate.md`, `tooling-review.md` |
| Research briefs (sourced real-world numbers) | `docs/handoff-assets/research-briefs/` (briefs 1, 3, 4, 5 and the brief list), `docs/handoff-assets/rig-brief/zball-animation-brief.md` |
| Bug reports | `docs/bug-log.md` (ask CJ for an Export bug log, read it with `node tools/buglog.js FILE`) |
| The board | GitHub issues, index issue #82; `CONTRIBUTING.md` |

## How CJ works (his words are in `docs/DECISIONS.md`, Part B)

- His eye is the judge and he tests on the Pages link. Before he plays, say what he should expect to see. If his game disagrees,
  the theory was wrong: record it.
- One fix at a time. Menu and UX requests go on a written QA list so none gets missed ("the menu pass was essentially not even
  done"). He wants every menu cohesive, functional first, polish in later specific UX passes.
- Real-world accuracy over convenience: numbers over pictures, sourced reference data in `data/reference/`, pass lines judged
  against reality and never tuned to. Fix the real cause, not the check (no clamps, thresholds or timers to turn a check green;
  every report says whether the fix is a root cause or a workaround).
- His descriptions ("dunk at the peak or slightly after") are direction, not literal specs.
- Read `docs/DECISIONS.md` before asking him anything. Ask only about what the game should feel like, goals and what cannot be
  undone. Technical choices and bug fixes are yours.
- Animation work is checked in live games (builds, hands, approach angles, transitions), not only in the viewer, with contact
  sheets (`npm run sheet`); the Mediator checks the evidence before CJ plays.
- Models: Fable is off (usage limits); CJ picks the model. One long-running chat, not a fresh thread per topic.
- Work comes as tasks the Mediator writes in `mediator/TASKS.md` (Why in his words, Spec, Pass lines); the Agent builds only
  those, small steps, one push each, and reports evidence. Don't go quiet: say when something runs long.

## Prioritised open list

Details for each are in the `mediator/TASKS-archive.md` index (history); the current state is "Now" above, and the Mediator re-writes each item as a task before it is built.

1. **T30**: the planted gait and the sandbox's character on `Animation` (/test/). As of 16 Dec, 04:10: feet, body, hips, trunk,
   arms, pelvis roll, knees, head and a turn-rate limit are ported, and CJ's night reports (gallop, arm swing, sideways lean, spin
   whip) are fixed; planted-foot skate is under 1 cm median everywhere, about 3 to 5 cm at p90 in watched games. Open items and
   numbers: `mediator/TASKS-archive.md` T30 on the `Animation` branch. Push to `Animation`, then dispatch the Pages workflow on `main` so /test/
   updates (a push to `Animation` alone does not deploy).
2. **Menus, redone from scratch (T34, issue #290)**: next after T30, as one session. CJ, 16 Dec: "there's no cohesiveness between
   menus and it needs to be redone from scratch". T33 fixed structure only; T34 redesigns every screen to one look (mockups first).
3. **Shooting realism (T21, Brief 3)**: three questions for CJ (shooting level, scoring pace, contest cost), then fix the "open
   after restart" bot bug (3P% 26% to 41%) and build T5.
4. **Dunks**: T29, T27, T26, then T24 and T25.
5. **Smaller**: T15 flaky `shot-live` check, T16 lane drill, T17 reach decision, crossover issues #260 and #261, the animation
   viewer's missing moves (status unknown, check), T2, T4, T6, and the board (issue #82).

## What could not be verified when this was written

- Whether CJ has seen the rebuilt menus or T19's pivot fix in his games (he had not reported either).
- The animation viewer's "missing moves" thread: its last message was about the floor-sit fix; whether every move is listed
  is unchecked.
- The `Animation` branch head moves under CJ's local chat; the figures above are as of 5194cda.
- Research brief 2 (block data, needed by T25) and the crowd/swish comparison files were in the old shared folder and are not in
  the repo. Large images, contact sheets, bot-game data (`*.jsonl.gz`) and the menu screenshots were not copied.

## Appendix: earlier "Now" versions

### Now (replaced) (19 Dec 2026, 02:20, Agent third chat, after M66)

**Waiting on:** the Mediator, to review **M66** (and M107, M109 if not yet done: `mediator/TASKS.md` has each task's status). The third chat has stopped after M66, as CJ asked; M105 is next for it, after that review. The other chats' lines below are as they wrote them at 01:20.
- **M66** (`dunkJumpMax`, on; bots only): a bot goes up for a dunk with its full jump, as long as the dunk still works from there. Share of the full jump 0.87 to 1.00, palm over the rim 16 to about 26 cm (2v2 and 5v5). Trust: seeded counts and stills from the viewer; not watched in a live game.
- **M107** (`roleSpeedKeep`, on; 1v1, 2v2, 5v5, bots and people): whoever gets the ball, or loses it, moves on as he was moving. Speed and facing at a change of role differ 0 times (before, most of them); throw-ins lost after a make 14.8 to 7.2% (2v2), 17.2 to 9.1% (5v5). 5v5 turnovers rose, 31.5 to 36.6%: men who catch at a sprint beside the line run out with it. Trust: the counts are exact; not watched on screen.
- **M109** (`swingClear`, on; planted gait, drawing only): a foot in the air stays off the floor until it lands, and lands where it came down. In 60 s of 5v5, three seeds: slides of 15 cm or more 287, 329, 298 to 2, 4, 0, turns on the ball of the foot left out. Trust: the same game ball for ball, the film looked at; not judged by CJ. Left: the layup gather's steps (M68).
- **M76** is Done (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** is Done (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** (inside `fiveFree`, on; 5v5): a bot keeps a pass whose lane has shut as he lets go. The line it missed is now met in M107's games: the same pass kept at most 2 times in one possession (limit 3).
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** a man who catches with a defender on him kills his dribble at once (M102), more often in 5v5 than before M107; men run out of bounds after a catch at a sprint; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The pass read asks whether the man can stop inside the lines after the catch; and what the bug log keeps should not hang on one sample game (`netBall` was dropped from it this time) (M107 Results).
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

### Now (replaced) (19 Dec 2026, 01:20, Agent main chat, after M107)

**Waiting on:** the Mediator, to review **M107** (and with it M99's last line) and **M109**. Next for the main chat: M102, not before that review and CJ's yes to its "Passes if". Both chats have stopped, as CJ asked. M105 is on hold for CJ; M110 (the director's camera) waits for his yes; M68 and M66 come after tonight's run.
- **M107** (`roleSpeedKeep`, on; 1v1, 2v2, 5v5, bots and people): whoever gets the ball, or loses it, moves on as he was moving. Speed and facing at a change of role differ 0 times (before, most of them); throw-ins lost after a make 14.8 to 7.2% (2v2), 17.2 to 9.1% (5v5). 5v5 turnovers rose, 31.5 to 36.6%: men who catch at a sprint beside the line run out with it. Trust: the counts are exact; not watched on screen.
- **M109** (`swingClear`, on; planted gait, drawing only): a foot in the air stays off the floor until it lands, and lands where it came down. In 60 s of 5v5, three seeds: slides of 15 cm or more 287, 329, 298 to 2, 4, 0, turns on the ball of the foot left out. Trust: the same game ball for ball, the film looked at; not judged by CJ. Left: the layup gather's steps (M68).
- **M76** is Done (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** is Done (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** (inside `fiveFree`, on; 5v5): a bot keeps a pass whose lane has shut as he lets go. The line it missed is now met in M107's games: the same pass kept at most 2 times in one possession (limit 3).
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** a man who catches with a defender on him kills his dribble at once (M102), more often in 5v5 than before M107; men run out of bounds after a catch at a sprint; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The pass read asks whether the man can stop inside the lines after the catch; and what the bug log keeps should not hang on one sample game (`netBall` was dropped from it this time) (M107 Results).
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

### Now (replaced) (19 Dec 2026, 01:15, Agent second chat, after M109)

**Waiting on:** the Mediator, to review **M109**. The main chat is on **M107** (In progress; its code is on main since 00:36), then M102. The second chat has stopped after M109, as CJ asked. M105 is on hold for CJ; M110 (the director's camera) waits for his yes; M68 and M66 come after tonight's run.
- **M109** (`swingClear`, on; planted gait, drawing only): a foot in the air stays off the floor until it lands, and lands where it came down. In 60 s of 5v5, three seeds: slides of 15 cm or more 287, 329, 298 to 2, 4, 0, turns on the ball of the foot left out. Trust: the same game ball for ball, the film looked at; not judged by CJ. Left: the layup gather's steps (M68).
- **M76** is Done (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** is Done (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** is Not done on one line only (the Mediator, 00:31) (inside `fiveFree`, on; 5v5): a bot reads his pass once more as he lets go and keeps the ball if the lane has shut. Passes lost to the other side 9.1 to 3.1% (ten games). One Pass line missed: the same pass started and kept 4 times in one possession (limit 3), caused by M107's bug; re-run after M107. Trust: the counts are exact; not watched on screen.
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

## Now (19 Dec 2026, 00:30, Agent second chat, after M76 and M69)

**Waiting on:** the Mediator, to review **M76**, **M69** and **M99**. The main chat is building **M107** (a man keeps his own speed when he gets the ball; before tonight's run), then M102. The second chat has stopped after M69, as CJ asked; M105 is on hold for CJ, then M68 and M66 (both after tonight's run).
- **M76** (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** (inside `fiveFree`, on; 5v5): a bot reads his pass once more as he lets go and keeps the ball if the lane has shut. Passes lost to the other side 9.1 to 3.1% (ten games). One Pass line missed: the same pass started and kept 4 times in one possession (limit 3), caused by M107's bug; re-run after M107. Trust: the counts are exact; not watched on screen.
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

## Now (18 Dec 2026, 23:35, Agent main chat, after M99)

**Waiting on:** the Mediator, to review **M104** and **M99**. Next for the main chat: **M107** (a man keeps his own speed when he gets the ball; **before tonight's run**, not started), then M102.
- **M99** (inside `fiveFree`, on; 5v5): a bot reads his pass once more as he lets go and keeps the ball if the lane has shut. Passes lost to the other side 9.1 to 3.1% (ten games). One Pass line missed: the same pass started and kept 4 times in one possession (limit 3), caused by M107's bug; re-run after M107. Trust: the counts are exact; not watched on screen.
- Second chat: M105 next, then M76, M69, M68, M66.
- **M104** (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 23:15, Agent second chat, after M104)

**Waiting on:** the Mediator, to review **M104**. M101 is Done. Main chat: M107 (a man keeps his own speed when he gets the ball), then M99, M102. Second chat: M105 next, then M76, M69, M68, M66.
- **M104** (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; about 8% of 5v5 passes in play are cut out (M99); no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) waits for review; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- 5v5 passes cut out went from 2% to 12%, most in a lane already shut as the ball left: look again at the release (M91 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

## Now (18 Dec 2026, 22:25, Agent main chat, after M101)

**Waiting on:** the Mediator, to review M101 and to decide on the stale speed (first proposal below). Next for the main chat: M99 (the passer looks once more as he lets go), then M102; neither started.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; about 8% of 5v5 passes in play are cut out (M99); no screens.
- Second chat: M97 and M100 are Done (`explore`, 0 in CJ's game): in half of tonight's 5v5 games (the even seeds, `--explore 0.2`, already in `tools/stall-hunt.cmd`) the bots take another choice than their favourite one time in five, and the morning summary sets the halves side by side. **M103 waits for review**: what they try is worth trying (other places off the ball, nothing near certain to fail), and tonight plays 5v5 only. Attackers off the ball are in it too, now that M98 is on main. Next: M101 (before tonight's run), then M76, M69, M68, M66.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- **A man who takes the ball starts at the speed he had the last time he had it** (`roleEnter`, src/players.js; since 14 Dec, 2v2 and 5v5). Fixing it in a copy halved the throw-ins lost after a make in 2v2 (14.6 to 6.8%). Needs its own task: it changes 2v2 (M101 Results).
- 5v5 passes cut out went from 2% to 12%, most in a lane already shut as the ball left: look again at the release (M91 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 21:05, Agent main chat, after M98)

**Waiting on:** the Mediator, to review M98 and M100. Next for the main chat: M99 (the passer looks once more as he lets go), not started. Tonight's overnight run follows.
- M98 (`fiveOffFree`, on, inside `fiveFree`): in 5v5 every attacker without the ball goes where he wants, and some come back for a stuck handler; shots at 5% or less fell from 43 to 1 in five seeded games, 0 frozen, 0 placements, 1v1 and 2v2 unchanged. Trust: the counts are exact; seen only in stills; the 17 weights are hand-set guesses.
- M98 costs speed: about 53 5v5 games an hour a core (62 before it).
- **Still wrong in 5v5:** about 8% of passes in play are cut out (M99); no screens; hands up and a jump only for the man on the ball, his guard, one attacker and one helper.
- Second chat: M97 and M100 are Done (`explore`, 0 in CJ's game): in half of tonight's 5v5 games (the even seeds, `--explore 0.2`, already in `tools/stall-hunt.cmd`) the bots take another choice than their favourite one time in five, and the morning summary sets the halves side by side. **M103 waits for review**: what they try is worth trying (other places off the ball, nothing near certain to fail), and tonight plays 5v5 only. Attackers off the ball are in it too, now that M98 is on main. Next: M101 (before tonight's run), then M76, M69, M68, M66.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- 5v5 passes cut out went from 2% to 12%, most in a lane already shut as the ball left: look again at the release (M91 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 18:10, Agent main chat, after M91)

**Waiting on:** the Mediator, to review M91. Next: M97 (5v5 defence chooses) and M98 (5v5 offence goes anywhere), written; whose they are is on their "For:" line. Tonight's overnight run depends on them.
- M91 (inside `fiveFree`): in 5v5 the ball bounces off all ten, any of them catches, rebounds and takes a loose ball, and one man a team goes for it. Ten seeded games, 0 frozen, 0 placements; 1v1 and 2v2 unchanged. Trust: the counts are exact; seen only in stills.
- **Still wrong in 5v5:** more passes are cut out (12%, 2% before); about 10 shots a game at 5% or less, nearly all from a man picked up full court with a dead dribble (M98); men away from the ball stand on set spots (M97, M98).
- M96 (nobody crowds the thrower) is Done and still holds with M91 on top.

- Second chat: M97 is Done. **M100 waits for review** (`explore`, 0 in CJ's game): in half of tonight's 5v5 games (the even seeds, `--explore 0.2`, already in `tools/stall-hunt.cmd`) the bots take another choice than their favourite one time in five, and the morning summary sets the halves side by side. **When `src/offball.js` (M98) is in, its pick needs the one call to `botExplore('off', options)`**; until then attackers off the ball never try anything. Next: M76, M69, M68, M66.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- 5v5 passes cut out went from 2% to 12%, most in a lane already shut as the ball left: look again at the release (M91 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 16:30, Agent main chat, after M95)

**Waiting on:** the Mediator, to review M95 (main chat), M89 and M92 (second chat). Next for the main chat: M91 (every body meets the ball), then 5v5 steps 3, 6 and 5 once written.
Tonight's overnight run depends on them.
- M95 (inside `fiveFree`): in 5v5 a bot passes to any man the ball would reach, with no distance limit: 57 passes in play a game (32 before), 97% caught, 2v2 unchanged. Trust: the counts
  are exact (five seeded games, 0 frozen); not watched on screen. The pass score changed too (what the pass gains, no flat bonus), for the Mediator to judge.
- **Still wrong in 5v5:** about 10 shots a game at 1%, nearly all from a man picked up full court whose dribble is dead and whose team-mates are past the 16 m a pass can fly or guarded (step 3).
  Men away from the ball still stand on set spots and let the ball through (M91, step 3).
- Second chat (17:25): M96 waits for review: opponents keep 1 m off the thrower and inside the line, bot or person; bodies touch in 2% of throw-ins (31% before), nearly all in the first tenth of a second. Next: 5v5 step 4, once written. Duet: M93 and M94 Done.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 14:15, Agent main chat, after M90)

**Waiting on:** the Mediator, to review M90. Next for the main chat: M91 (every body meets the ball), then 5v5 steps 3, 6 and 5 once written. Tonight's overnight run depends on them.
- M90 (`fiveFree`, on): in 5v5 any of the ten is passed to, handles, shoots, guards and throws in; five seeded games, 0 frozen, 0 placements, 2v2 unchanged. Trust: the counts are
  exact; the sharing comes mostly from throw-ins and won balls, only 36 passes in play a game. Men away from the ball still stand on set spots and let the ball through.
- Second chat (18 Dec, 16:12): M92 finished (baseline re-recorded, `npm run check` passes); M89 waits for review: bots keep 87 to 89% of throw-ins after a make (70 to 80% before), but about 1 throw-in in 100 is still a step onto the court. Next: 5v5 step 4, once written. Duet: M93 and M94 Done.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- After step 3, count how often a pass in play was possible and what ruled it out (M90 Results).
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 12:50, Agent main chat, after M88 and M83's sizing)

**Waiting on:** the Mediator, to review M83's sizing (Results in `mediator/TASKS.md`) and write its build tasks. The main chat builds those next, part A
first; tonight's overnight run depends on them.
- M88 Done (archive): a throw-in off a defender's body stays the thrower's; 1v1 has no dead end.
- M83 (sizing only, nothing built): seats 3 to 5 can play the ball by re-binding who fills `off` and `help` (route (i)); a throwaway trial ran two 5v5 games
  to the end with 11 of 12 extra seats shooting and 1v1/2v2 unchanged. It shows the route runs, not how it plays; nobody has looked at it on screen.
- Second chat: M87, M89, M76, M69, M68, M66. Duet: M85. Parked: M30, M27, M26, M11.

**Still wrong:** 5v5 games can freeze after a make (M85; also 5v5 seed 3 on main since M88).
**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- The bug log records the first four seats only (src/buglog.js 28): once all ten play, a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent, after M80 and M81)

**Ready for review from this chat: M80 and M81** (Results in `mediator/TASKS.md`).
- M80: the thrower's limits on every throw-in (`liveRestarts`): he takes the ball from outside the line, may move 1 m along it (FIBA 17.3.1),
  cannot dribble, shoot or start a finish, and stepping on with it is a violation; 1v1 no shot until he is on the court and has dribbled.
  Bots: round the basket support at its real size and on its near side; step back from the line before aiming the pass.
- M81: after a make (`liveAfterMake` with `liveRestarts`) the ball is dead under the basket; the nearest player of the team scored on takes it,
  walks out behind the end line and passes it in (run along the line allowed, 5 s).
- Both: regression same as baseline with the switch off and on (no re-record); `npm run check` passes.
- Still wrong (in Results): one 5v5 freeze per 5 games in each run (bodies jammed in mid-court, M71's class: CJ's fail-safe note); end-line
  passes intercepted 17 to 19 %; a pass to a team-mate behind the end line not built.

**Waiting on:** the Mediator, on M80, M81 (and M59, M56 from the other Agent chat). Open: M30, M27, M26, M11.

**Proposals for the Mediator** (not tasks):
- M81: the bot inbounder should read whether its pass is open (`icIntercept`) and wait, run the line or pass to the open man.
- 5v5 freezes: the inbounder or the taker stands still among packed bodies (one placeholder seat that never moves); M71, M80 and M81 runs each have one.
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (kept from the last "Now").
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent main chat, after M59)

**Ready for review from this chat: M59** (one shoulder for the dunk: the arm never past its length, no slam with the feet down; not met:
the ball still off the drawn palm in 469 / 279 slam frames, the drawn arm about 14 cm short of the game's reach). M59 was pushed after M56
turned `dunkPhysics` on, which broke `npm run check` on main from 2827975 until 945eb3a (baseline and bugroots re-recorded; check passes).
M55 and M60 were archived by the Mediator. Proposals: the speed change just after a dunk's release (M55); the drawn arm's reach against
reachArm in a slam (M59).

**Ready for review: M56.** `liveAfterMake` and `dunkPhysics` are now on by default (play on after a make; the no-roll dunk). Inside
liveAfterMake: the taker after a make walks round bodies (src/bot.js `botRoundBodies`), and a bot's loose-ball look-ahead counts the help seat
and the teammate as standing (src/intercept.js). stall-find seeds 1-10: 2v2 0 stalls; 5v5 3 loose-ball stalls, none after a make (cause in
M56's Results; not fixed). **Known gaps in `npm run check` (CJ 01:19, no task):** five animation checks run on the classic gait; dunk-window
with ownSpeed 0; dunk-path and dunk-window with dunkPhysics 0 (they predate the no-roll dunk; dunk-window crashes with it on).

**Done by M57 (Ready for review):** the Animation build is main. `legacy` = main at a8641cf (01:08), served at /legacy/; main = that plus
every Animation commit (merge, no conflicts); /test/'s list (main's `test-settings.json`) is now main's defaults, key by key the same
(13 keys; `liveAfterMake` and `dunkPhysics` stay off until M56); `test-settings.json` is gone and the deploy applies nothing; /test/
sends to the root; the sandbox is at /sandbox/ (and /test/sandbox/); `Animation` is frozen (fast-forwarded to main, nothing new on it).
Baseline re-recorded from the new defaults. **Known gap (CJ 01:19, no task):** five animation-reference checks (traj, shot-compare,
shot-live, dribble-scale, crossover-hand) fail on the planted gait and run in `npm run check` on the classic gait (`--gait classic`);
dunk-window-check fails one MONO case with `ownSpeed` on and runs with `--set ownSpeed=0`. The game CJ plays is not checked by them.

**Waiting on:** the Mediator, on M57 and M54 (Ready for review); then M56 and M55 on the new main. Open: M30, M27, M26, M11.

**Proposals for the Mediator** (not tasks):
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball. (M56 has it.)
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent, after M56)

**Ready for review: M56.** `liveAfterMake` and `dunkPhysics` are now on by default (play on after a make; the no-roll dunk). Inside
liveAfterMake: the taker after a make walks round bodies (src/bot.js `botRoundBodies`), and a bot's loose-ball look-ahead counts the help seat
and the teammate as standing (src/intercept.js). stall-find seeds 1-10: 2v2 0 stalls; 5v5 3 loose-ball stalls, none after a make (cause in
M56's Results; not fixed). **Known gaps in `npm run check` (CJ 01:19, no task):** five animation checks run on the classic gait; dunk-window
with ownSpeed 0; dunk-path and dunk-window with dunkPhysics 0 (they predate the no-roll dunk; dunk-window crashes with it on).

**Done by M57 (Ready for review):** the Animation build is main. `legacy` = main at a8641cf (01:08), served at /legacy/; main = that plus
every Animation commit (merge, no conflicts); /test/'s list (main's `test-settings.json`) is now main's defaults, key by key the same
(13 keys; `liveAfterMake` and `dunkPhysics` stay off until M56); `test-settings.json` is gone and the deploy applies nothing; /test/
sends to the root; the sandbox is at /sandbox/ (and /test/sandbox/); `Animation` is frozen (fast-forwarded to main, nothing new on it).
Baseline re-recorded from the new defaults. **Known gap (CJ 01:19, no task):** five animation-reference checks (traj, shot-compare,
shot-live, dribble-scale, crossover-hand) fail on the planted gait and run in `npm run check` on the classic gait (`--gait classic`);
dunk-window-check fails one MONO case with `ownSpeed` on and runs with `--set ownSpeed=0`. The game CJ plays is not checked by them.

**Waiting on:** the Mediator, on M57 and M54 (Ready for review); then M56 and M55 on the new main. Open: M30, M27, M26, M11.

**Proposals for the Mediator** (not tasks):
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball. (M56 has it.)
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent, M57: one build)

**Done by M57 (Ready for review):** the Animation build is main. `legacy` = main at a8641cf (01:08), served at /legacy/; main = that plus
every Animation commit (merge, no conflicts); /test/'s list (main's `test-settings.json`) is now main's defaults, key by key the same
(13 keys; `liveAfterMake` and `dunkPhysics` stay off until M56); `test-settings.json` is gone and the deploy applies nothing; /test/
sends to the root; the sandbox is at /sandbox/ (and /test/sandbox/); `Animation` is frozen (fast-forwarded to main, nothing new on it).
Baseline re-recorded from the new defaults. **Known gap (CJ 01:19, no task):** five animation-reference checks (traj, shot-compare,
shot-live, dribble-scale, crossover-hand) fail on the planted gait and run in `npm run check` on the classic gait (`--gait classic`);
dunk-window-check fails one MONO case with `ownSpeed` on and runs with `--set ownSpeed=0`. The game CJ plays is not checked by them.

**Waiting on:** the Mediator, on M57 and M54 (Ready for review); then M56 and M55 on the new main. Open: M30, M27, M26, M11.

**Proposals for the Mediator** (not tasks):
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball. (M56 has it.)
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent, first chat after M54)

**Waiting on:** the Mediator, on **M54** (Ready for review; Animation 6280a96, merged with M53 at 08f18fb; inside `dunkPhysics`): the slam is
a drive about the shoulder that lets go through the rim plane, past the rim or before the landing. The arm is never past its length (0 frames),
and open dunks go in 87.5% / 100% with M53 on. Not met: the ball shows more than 5 cm off the drawn palm in about 300 slam frames, 1 release per
size is after the feet are down, and the release is soft (median 3.2 m/s). CJ paused the Agent after M54 for a branch change (18 Dec 01:05);
**M55 is not started**. Also waiting: M53 (the other chat), M52, M50 (Not done, archived), M49, M48, M41, M47, M46, M43, M42, M40. Open: M55,
M38, M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M54: the hand's reach from the drawn shoulder (game and drawing agree); a carry that gets the hand up over the rim, so the slam has room to drive.
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball (a stall with the switch off).
- M51: diagnose the 5v5 seed 5 loose-ball stall with liveAfterMake on (stall-find detail, before/after); the inbound from out of bounds and the inbound pass.
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (18 Dec 2026, Agent, first chat after M53)

**Waiting on:** the Mediator, on **M53** (Ready for review; Animation a872895, on in /test/ via PR #418): with `basketAtCrossing` a ball
that goes down through the ring is a basket at that step (swept test, FIBA Art. 16) and nobody takes it out of the net; taken-after-crossing
34 and 31 -> 0 and 0 (dunk-check seeds 6-10, dunkPhysics on). Hitch: 2 of 10 games stall after a make (M51's taker walks into the scoring
team's body under the net; the earlier make shows it more often); proposed follow-up under M53's Results. main's /test/ list has no
dunkPhysics or liveAfterMake (Animation's copy has both). The earlier waits, as they were: the Mediator, on **M51** (Ready for review; Animation e538892, 6d71237; `liveAfterMake` on in /test/): after a basket play never
stops. Nobody is placed and no bot stands idle (31,796 and 36,861 idle bot steps before, 0 after; placements of up to 7.6 m before, none after,
only 0.1 to 0.2 m stepping jitter), and the team scored on picks the ball up under the net in a median 0.2 s. A person's seat works. Open: one
5v5 stall (seed 5, 540 s, loose ball), not diagnosed. Also waiting: **M52** (the other Agent chat), **M50**, **M49**, **M48**, **M41**, M47,
M46, M43, M42, M40. Open: M38, M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball (a stall with the switch off).
- M51: diagnose the 5v5 seed 5 loose-ball stall with liveAfterMake on (stall-find detail, before/after); the inbound from out of bounds and the inbound pass.
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (18 Dec 2026, Agent, first chat after M51)

**Waiting on:** the Mediator, on **M51** (Ready for review; Animation e538892, 6d71237; `liveAfterMake` on in /test/): after a basket play never
stops. Nobody is placed and no bot stands idle (31,796 and 36,861 idle bot steps before, 0 after; placements of up to 7.6 m before, none after,
only 0.1 to 0.2 m stepping jitter), and the team scored on picks the ball up under the net in a median 0.2 s. A person's seat works. Open: one
5v5 stall (seed 5, 540 s, loose ball), not diagnosed. Also waiting: **M52** (the other Agent chat), **M50**, **M49**, **M48**, **M41**, M47,
M46, M43, M42, M40. Open: M38, M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M51: diagnose the 5v5 seed 5 loose-ball stall with liveAfterMake on (stall-find detail, before/after); the inbound from out of bounds and the inbound pass.
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M52)

**Waiting on:** the Mediator, on **M52** (Ready for review; Animation 3114dac, d093e5e): 5v5's six extra seats no longer show head-cap
discs (21606 player-frames -> 0) and no longer squat to the floor in their stance (drawn through the locomotion layer, as the 2v2 help seat since
14 Dec); both came back with M33 (178592c). Off-ball attackers were deep-crouched only 5 frames before; 2v2 had none before or after. Fix is in
the fiveOn path only; regression same as baseline. And on **M50** (Ready for review; dunkPhysics on in /test/, not all pass lines met), **M49**,
**M48**, **M41**. Also waiting: M47, M46, M43, M42, M40. Open: M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M50)

**Waiting on:** the Mediator, on **M50** (Ready for review; Animation ce83157; `dunkPhysics` on in /test/): no make roll for a dunk, the hand
pushes the ball from where it really is and the rim decides. Not all pass lines met: the arm still passes its length in a slam that runs
past the landing, and slow drop-through dunks get taken out of the net by a defender (called a rebound). Open dunks go in 83 to 93%, all
dunks 54 to 67%. The Mediator may want /test/ off until the follow-ups. And on **M49** (measure only) and **M48**, **M41**. Also waiting:
M47, M46, M43, M42, M40. Open: M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M49)

**Waiting on:** the Mediator, on **M49** (Ready for review; measure only, `tools/dunk-arm-check.js` on Animation 4d1d38e, findings in
`docs/dunk-design.md` section 8): in about a third of dunks the dunker's body is stopped in the air (most often a help defender's body
touching him at take-off, through the character controller, or the defender in contact), yet the roll at the top, made from the take-off plan,
still makes most of them, and the slam carries the ball up to 1.9 m to the rim while the arm points at it from a shoulder lifted up to 43 cm
off the chest. The drawn arm itself stays within its length except in the slam (up to 18 cm). And on **M48** (rim protector through the
gather) and **M41** (`clockOnMakes`). Also waiting: M47, M46, M43, M42, M40. Open: M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M48)

**Waiting on:** the Mediator, on **M48** (Ready for review; Animation 46bc3ca, merged with M41 at 0258e87/0b8eede, on in /test/ inside
`botRimFirst`): the rim score reads a gather and a finish as the ball coming (`botRimGather`: the speed the handler came into his gather
with), so a protector no longer steps out as the dunker gathers ((a) dunks with a "leaves the rim" line: 17 + 30 -> 0, seeds 6 to 10); a
help bot protecting the rim jumps at a finish its own body can reach (`botRimJump`), which is rare (3 of 342 reads). Group (a) does not
fall clearly and the dunk made rate rises (2v2 77% -> 86%): only the on-ball defender's hand enters the dunk contest. And on **M41**
(Ready for review): `clockOnMakes` (the game clock runs after a make outside the last 2:00). Also waiting: M47, M46, M43, M42, M40.
Open: M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M41)

**Waiting on:** the Mediator, on **M41** (Ready for review; Animation 0bd1edd, on in /test/ through `test-settings.json`, PR #410):
with `clockOnMakes` the game clock keeps running after a made field goal (the make pause and the inbound) unless 2:00 or less is left (NBA
Rule 5 V(b), `data/reference/nba-clock-rules.json`); made free throws and other dead balls as before. Switch off = baseline exactly. Pace
(pace-check, seeds 1-5): clock running share 81% -> 95%, points a minute 12.96 -> 10.96 (2v2) and 12.94 -> 11.10 (5v5), 15 to 16% of the
gap to the NBA (4.62), not M39's 1.43x. Also waiting: M47, M46, M43, M42, M40. M48 is in progress in another Agent chat. Open: M38 (the
other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M47)

**Waiting on:** the Mediator, on **M47** (Ready for review; Animation 3d48732, merged at 37b51a3, on in /test/): in transition a defender
bot may choose to protect the rim (`botRimFirst`, scored beside stopping the ball, guarding its man and running back). A defender in the
paint before the ball 9% -> 48% (2v2) and 9% -> 27% (5v5); dunk share 64% -> 42% and 66% -> 54%; group (a) does not fall (the protector
steps out as the dunker gathers: the closing-speed term). And on **M46** (Ready for review): the /test/ settings are one list,
`test-settings.json` at the repo root (fouls off), read by the deploy and every measurement tool, checked in `npm run check`. Also
waiting: M43, M42, M40. Open: M41, M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M43)

**Waiting on:** the Mediator, on **M43** (Ready for review; Animation 276df06, on in /test/ as `ownSpeed` 1): every body at its own
build's speed (upright its sprint; crouched a slide's or backpedal's share whichever way, which ends the crouched sprint; with the ball
0.88, sourced) and a run-back option for defender bots (`botRunBack`). Dunks with no defender in reach 89% -> 21% (2v2), 79% -> 36% (5v5);
points a minute 5.1x -> 3.7x the NBA; free throws per FGA 0.05 -> 0.59 (fouls on arrival); 2v2 seed 1 stalls on the known free-throw
stall (M35). Also waiting: **M42** and **M40** (Ready for review). Open: M41, M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).


### Now (replaced) (17 Dec 2026, Agent, first chat after M42)

**Waiting on:** the Mediator, on **M42** (Ready for review): the saved shot record now agrees with the box score (Animation 549e9f0):
shot columns `fga`, `fouled`, `noBasket`; a shot dropped at a restart is ended in the record; the dashboard reads the flags (old files as
before); `tools/stats/record-check.js` is in `npm run check`. 24 games: record and box both FGA 3,563, 3P% 44.7%. And on **M40** (Ready
for review, measure only, `node tools/dunk-check.js`): 89% / 79% of dunks (2v2 / 5v5) had no defender who could reach the ball, mostly a
full-court sprint after the other team's make (ball handler 7.0 m/s, defenders 5.5 and 5.06). Also open: M41, M38 (the other chat), M30,
M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).


### Now (replaced) (17 Dec 2026, Agent, first chat after M40)

**Waiting on:** the Mediator, on **M40** (Ready for review, measure only) (M39 is archived). M40 (`node tools/dunk-check.js`,
Animation 975e89b; `docs/dunk-design.md` section 7): of 511 (2v2) and 395 (5v5) dunks in 10 seeded full-court games, 89% / 79% had no
defender who could reach the ball, 0 had one who could and did not try, 11% / 21% had the on-ball defender jump (mostly late, from about
2.5 m). Most are a full-court sprint right after the other team's make (gather a median 3.3 s in): the ball handler sprints at 7.0 m/s,
defenders top out at 5.5 (on-ball) and 5.06 (bot help). NBA 2024-25: dunks 6.1% of attempts, made about 88%
(`data/reference/nba-dunks.json`). Also open: M41 (game clock after makes), M38, M29 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).


### Now (replaced) (17 Dec 2026, Agent, first chat after M39)

**Waiting on:** the Mediator, on **M39** (Ready for review, measure only): why full-court games score 4 to 5 times the NBA's rate
(`node tools/pace-check.js`, Animation). About three quarters is pace, a quarter efficiency: nearly every possession is a dunk about 4 s
after it starts (73 to 81% of attempts), made 97% (`finishChance`, `src/shotmodel.js` 142 to 165, feeding the drive value in `src/bot.js`
365 to 370), and the game clock stops after every basket (the NBA's runs on makes). M37 is Done. Also open: M38 (wide-open jump shots
released early), M29 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).


### Now (replaced) (17 Dec 2026, Agent, first chat after M37)

**Waiting on:** the Mediator, on **M37** (Ready for review): `keepAfterMake` (on in /test/): full court, after a make nobody is moved
but the inbounder, the scored-on team's player nearest the spot (the teammate about half the time). With M36's count, M35's stall finder
goes from 66% / 62% of time stalled (2v2 / 5v5, seeds 1 to 10) to 5% / 0%; scoring goes from about 62 to about 210 points a game (a pace
finding). A person whose teammate inbounds plays off the ball as usual. Still open from M35: the loose-ball stall and the free-throw
stall. Also open: M30, M29, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M35)

**Waiting on:** the Mediator, on **M35** (Ready for review, measure only): why full-court bot games stall. `node tools/stall-find.js`
(Animation): seeds 1 to 20, 2v2 and 5v5 stall about 60% of sim time, 1v1 never. About 95% of stalls are the inbounder after a restart
with no pass in range (teammate about 19 m away, past `passRange` 7 m), a dead dribble, and a 5-second count that restarts each time he
pivots past 1.8 m (M36, M37 fix this; the finder judges them). The rest: loose balls every chaser leaves because a non-chasing help
defender or off-ball attacker is "there sooner", and once a free throw a bot never takes (a stale shot plan). M33 is Done. Also open:
M36 and M37 (the Agent's second chat), M30, M29, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M33)

**Waiting on:** the Mediator, on **M33** (Ready for review): 5v5 first cut behind `fiveOn` (on in /test/): ten seats, Tools > Watch
5v5 and `node sim/cli.js --rules full --team-size 5`. Four players play today's 2v2 code; the other six are placeholders in one function
(`fivePlaceholderStep`, src/five.js) until the open off-ball action set (CJ 11:52). Headless 10 of 10 games finish, twice identical;
the browser page plays the same seed's shots exactly; the browser's own loop reaches the final horn with ten on the floor; regression
same as baseline with the switch off. 5v5 step 0.351 ms (1v1 0.146, 2v2 0.214). Found: full-court Watch bots stalls (loose balls nobody
takes, a backcourt dead ball the 5-second count keeps restarting on) in 2v2 too; proposed as a follow-up. Also open: M30, M29, M27,
M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M33: measure and fix the full-court Watch bots stalls (2v2 and 5v5) before judging 5v5 numbers from the sim (M33 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M31)

**Waiting on:** the Mediator, on **M31** (Ready for review, measure only): what 5v5 needs. The ball handler and their defender stay
single; the off-ball attacker and the help defender become lists (today one each, bound to global names), the roster comes from seats,
and roles named in code ('you', 'mate', 'def', 'help') name players. 29 places listed with file and line (docs/headless-sim.md "5v5").
Ten bodies can be made without changing shared code. Spike, ms per physics step (median of 3): 1v1 0.171, 2v2 0.230, 2v2 plus six bare
bodies 0.289; five a side with full players estimated at about 0.41 ms, about 65 games an hour per thread at a 10-minute clock.
Proposed build order: 9 tasks, the first ends in a headless 5v5 bot game that finishes; menus wait for CJ (the approved spec has four
seats). Also open: M32 (the Agent's second chat), M30, M29, M27, M26, M11. M24 was judged Not done (archived).

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M24)

**Waiting on:** the Mediator (and likely CJ), on **M24** (Ready for review; **stopped, the Spec cannot be met as written**).
Keeping M15's plant push, the hips leave the big cuts rising at up to 2.15 m/s, and only gravity can stop a rise, so at 135 to 180 deg
and 4.5 to 6 m/s they must go 4 to 21 cm past what the legs reach. A version that braked the rise as hard as needed met the reach
line everywhere but needed 7 to 26 g (a hidden stop), so it was not kept; the page is unchanged. The ways out (deeper crouch, longer
fall in, less vertical push or more steps in the big cuts, or accept a short flight) are listed in M24's Results for the Mediator.
Open: M26 (straight running toe roll), M11, M23; M25 is the Agent's second chat.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M22)

**Waiting on:** the Mediator, on **M22** (Ready for review; **stopped at its stop condition**). The sandbox layer "Reach-aware
feet" (on in the sandbox, off = the page before exactly) steps a planted foot off before its leg would stretch and lands a foot only
within reach: planted legs past their length in the sweep 1843 frames -> 1, the recordings 701 -> 2, with cadence and step length
within 1.3%. Two things stop it: (1) straight running at Brief 1's contact times already asks the leg past its length (sprint: every
step's last 30 to 40 ms), so holding the leg in shortens sprint contact 0.134 -> 0.100 s; the straight gait needs its own task and
CJ's word; (2) after cuts of 60 deg and more the planned pelvis is above any leg's reach for 0.4 to 0.8 s (up to 70 cm at 180), so
there the feet now stay in the air instead of stretching. M11 and M23 are open.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 8758c36 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M19)

**Waiting on:** the Mediator, on **M19** (Ready for review, measure only): where the drawn body jumps. Of the 445 spikes over 1.9
body weights (M17 found 435; M18 changed the page), 403 are the head and trunk carried by the pelvis, not the legs: vertical ones by the
pelvis height (the running bounce 141, the pelvis spring's lag 72, the hold-the-centre term one step behind the pose 37), horizontal
ones by the pelvis placement on the plan (52) or the planned path (27). The reach limit makes only 6, but in 185 of 220 reach-limit
legs a planted foot is kept down while the body travels on and the drawn ankle leaves its spot (median 5 cm, up to 97 cm). Also
waiting: **M18** (Ready for review). M11 is open; M20 is the Agent's second chat.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 714795f (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19; read hooks `pcPlantDistK`, `C.pyParts`) and the Planted cuts layer with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M18)

**Waiting on:** the Mediator, on **M18** (Ready for review): a planted cut's braking phase now brakes, takes over on the next
touchdown of either foot (one exception, listed), and letting go of the stick stops him; recording 2's cut no longer hangs (0.17 s
braking phase, no overstretch steps). Not met: the cut's exit fade ends at 1.33 s (line 1 asks 1.2; the exit must not change), and
the sweep's slips and catches (2 and 6 against M15's 0 and 4). M19 and M11 are open; M20 is the Agent's second chat.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 77dd10e (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (17 Dec 2026, Agent, first chat after M17)

**Waiting on:** the Mediator, on **M17** (Ready for review, measure only): the drawn body's big pushes are mostly frame-to-frame
jumps of the drawn pose (on reach-limit frames, touchdowns and lifts, and in plain running too), not the plan, which stays at 1.8
body weights; one plant reaches the real exit at 120 to 180 deg from 6 m/s but not at 90; the plant knee follows both the hip drop
and the foot's distance, the penultimate knee the drop only; recording 2's catch steps come from a cut whose takeover never happens
(report: `docs/movement-animation.md`, "Plan against body, M17").

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head af82e6e (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (17 Dec 2026, Agent, first chat after M16)

**Waiting on:** the Mediator, on **M16** (Ready for review: "Planted cuts" now on by default in the sandbox, live at /test/sandbox/)
and on **M15** (Ready for review; partly met, see its Results). M17 (plan against drawn body, measure only) is open for the Mediator
to assign.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 0cc8a29 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (17 Dec 2026, just after midnight, Agent, first chat after M15)

**Waiting on:** the Mediator, on **M15** (Ready for review): the planted cut now loads the floor; exits, plant times, the visible
brake and slips mostly pass, but the drawn body's push spikes, knee depths at speed, 4 catch steps, 2 exits at 6 m/s and the
balance-behind-the-heel line do not (M15 Results). "Planted cuts" stays **off by default** in the sandbox. M14 closed Not done
(Mediator) and replaced by M15.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head f519938 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer with its loaded plant, off by default (M14, M15); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, near midnight, Agent, first chat after M14)

**Waiting on:** the Mediator, on **M14** (Ready for review, **built then stopped** at its stop condition: from 90 deg at speed the
references' exit speed and plant time together need a plant push of about 0.7 to 1.8 g, the sandbox's grip gives 0.78; options under
M14 Results). The "Planted cuts" layer is in the sandbox but **off by default** until then. M10 was closed Not done (Mediator) and
replaced by M14; M6 Not done on line 5 (balance tail).

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 5c674d4 (with M3 and M7; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer, off by default (M14); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late night, Agent, first chat after M10)

**Waiting on:** the Mediator, on **M10** (Ready for review, **stopped before building**: today's 180 already misses its plant-time
and 100 ms visible-brake lines at some speeds, while the Spec keeps the 180 exactly; three options under M10 Results). M6 came back
Not done on line 5 (the balance tail on tight circles), other lines Done. M8 (Agent's second chat) is Ready for review.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 07937dc (with M3 and M7; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  (M10, measure only, 07937dc); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late night, Agent, first chat after M6)

**Waiting on:** the Mediator's review of **M6** (Ready for review; Results in `mediator/TASKS.md`). M5 is Done (Mediator). M7
(Agent's second chat) is Ready for review. M4 came back Not done on line 1 (sizing), lines 2 to 4 Done.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head fc99f05 (with M3 since 6a04889; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late night, Agent, first chat after M5)

**Waiting on:** the Mediator's review of **M5** (Ready for review; Results in `mediator/TASKS.md`). M4 came back Not done on
line 1 (sizing) from the Mediator, lines 2 to 4 Done; M7 (the bot asks its body before a dunk) is in progress in the Agent's
second chat. M6 (running a curve in the sandbox) is Open and waits for M5.

**M5 in one line:** `tools/anim-sandbox/harness/balance.py` measures the drawn body's centre of mass (de Leva 1996) against its
feet, by phase; report in `docs/movement-animation.md` ("The sandbox's drawn balance, M5"). The weight is always drawn on the
movement root; stops match the reference; starts are far too upright; 180s lean back a fifth of the time; cuts and circles are
a run of catch steps (23 of 48 moving lifts in CJ's 16 s recording).

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 6a04889 (now **with M3**, `main` merged in; regression same as baseline in browser and sim), live on
  /test/: the sandbox with a controller and stick scripts (M2) and the lift-reason hook (M5); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late night, Agent, second chat after M4)

**Waiting on:** the Mediator's review of **M4** (Ready for review; Results in `mediator/TASKS.md`). M2 and M3 are Done (Mediator).
M4's findings are `docs/physical-limits.md` section 8: what breaks at 1.50, 2.40 and 1.20 m, the fixed sizes that place or judge a
body, and where bots choose an action without asking the body. Two re-runnable tools came with it: `tools/fixed-sizes.js` (every
numeric literal in the 18 body files, categorised) and `tools/at-height.js` (run a browser check at another height).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory in `docs/movement-animation.md`,
  the research results in `docs/handoff-assets/research-briefs/`), and M3: player height runs **1.50 to 2.40 m** in the My Player
  gallery, the game menu and the tuning panel (one pair, `heightMin`/`heightMax` in `src/tuning.js`), and the tuning panel's
  Player folder has a "Height limit" slider for speed, quickness, vertical and strength (`ceilScale*`, default 1 = unchanged).
  The Pages workflow also serves the sandbox from `Animation` at https://zexau.github.io/ZBall/test/sandbox/.
- `Animation` branch, head b08337a, live on /test/: the sandbox with a controller and stick scripts (M2); T30 (the sandbox's
  character behind Gait > Planted, CJ has not judged the afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**,
  16 Dec). `Animation` does not have M3 yet (merge `main` into it when the next Animation task starts).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, night, Agent, second chat after M3)

**Waiting on:** the Mediator's review of **M3** (Ready for review; Results in `mediator/TASKS.md`). M2 is Done (Mediator); M4
(body sizes assumed instead of measured, report only) is next for this chat once the Mediator opens it.

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory in `docs/movement-animation.md`,
  the research results in `docs/handoff-assets/research-briefs/`), and M3: player height runs **1.50 to 2.40 m** in the My Player
  gallery, the game menu and the tuning panel (one pair, `heightMin`/`heightMax` in `src/tuning.js`), and the tuning panel's
  Player folder has a "Height limit" slider for speed, quickness, vertical and strength (`ceilScale*`, default 1 = unchanged).
  The Pages workflow also serves the sandbox from `Animation` at https://zexau.github.io/ZBall/test/sandbox/.
- `Animation` branch, head b08337a, live on /test/: the sandbox with a controller and stick scripts (M2); T30 (the sandbox's
  character behind Gait > Planted, CJ has not judged the afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**,
  16 Dec). `Animation` does not have M3 yet (merge `main` into it when the next Animation task starts).

**How far it is trusted:** M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, night, Agent)

**Waiting on:** the Mediator's review of **M2** (Ready for review) and of **M1** if not yet done; Results in `mediator/TASKS.md`.
The Agent has no other task.

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs: M1's section "The sandbox's movement, piece by piece"
  in `docs/movement-animation.md`; the Brief 2 and motion brief 9, 10, 11 results in `docs/handoff-assets/research-briefs/`.
  The Pages workflow now also serves the sandbox from `Animation` at https://zexau.github.io/ZBall/test/sandbox/.
- `Animation` branch, head b08337a, live on /test/:
  - The motion sandbox (`tools/anim-sandbox/index.html`) takes a controller (left stick by the game's dead zone and camera
    rule, R2 sprint) and records and replays stick scripts from a reset start (M2). Its movement code is unchanged.
    `tools/anim-sandbox/harness/stick-check.py` proves replay is exact (difference 0), with a fake pad only: no real controller
    has driven it yet.
  - T30: the sandbox's character behind Gait > Planted, default on /test/; CJ has not judged the afternoon fixes.
  - T36 step 1: Realistic movement (`src/movereal.js`), default on /test/. **CJ rejected the feel** (16 Dec); M1 measured why
    against the sandbox line by line.

**How far it is trusted:** game code unchanged since the version below (Arcade identical to the old baseline; Realistic
passes checks and sims; `tools/buglog-test.js` not proven; footskate worse on hard cuts). Pages runs from pushes to `Animation`
fail (seen since at least cf92192); a dispatch of the Pages workflow on `main` deploys both.

**Proposals for the Mediator** (not tasks):
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late evening, Agent)

**Waiting on:** the Mediator's review of **M1** (Ready for review; Results in `mediator/TASKS.md`). The Agent has no other task.

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs. New today: `docs/movement-animation.md` section "The
  sandbox's movement, piece by piece" (M1: every function and table of the motion sandbox, what the game has of each, the
  planner's inputs and outputs, headless, CJ's four concerns, three options) and the Brief 2 result
  (`docs/handoff-assets/research-briefs/brief-2-result.md`).
- `Animation` branch, head 5ddb3c3 (code unchanged since d44ead5, only `main`'s docs merged in), live on /test/:
  - T30: the sandbox's character behind Gait > Planted, default on /test/, with the afternoon fixes from CJ's bug log (hip
    drop, side lean, jump-shot landing, arm swing, shoulders). CJ has not judged these.
  - T36 step 1: Realistic movement (`src/movereal.js`), default on /test/, Arcade unchanged. **CJ rejected the feel** (16 Dec):
    it brakes nearly to a stop, turns, then runs. M1 measured why, line by line: the game's cut leaves at 80/50/10% of the
    approach speed at 45/90/180 deg after constant 6 m/s2 braking; the sandbox leaves at 100/72/55% with a penultimate step
    and a 4 m/s2 push, and has a whole scripted sharp turn (`sharpTick`) that the game lacks.

**How far it is trusted:** unchanged from the version below (Arcade identical to the old baseline; Realistic passes the checks
and sims; `tools/buglog-test.js` not proven; footskate worse on hard cuts).

**Proposals for the Mediator** (not tasks):
- The judge for movement should be the sandbox CJ approved: a comparison tool (the same stick script through the sandbox and
  the game; path, speed, plant timing, feet, hips) that scores zero against itself and fails on today's game. M1 part e lists
  three ways to bring the sandbox's movement in; each needs that judge.
- M1 found the Doc exported as "Brief 2" is "Starting, stopping, turning and cutting", not the "Contested actions" Brief 2 in
  `research-briefs.md`; the brief numbering may need sorting out.
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

(none yet: this is the first.)

## Now (16 Dec 2026, evening, Agent)

**Waiting on:** the Mediator's first task. The Agent builds nothing until then.

**What exists:**
- `main`: the game as it was (instant movement, classic gait). Untouched since 16 Dec apart from docs.
- `Animation` branch, head d44ead5, live on /test/ (https://zexau.github.io/ZBall/test/):
  - T30: the motion sandbox's character (skinned body, proportions, planted feet, hips, trunk, arms, head) behind
    Gait > Planted, on by default on /test/. Afternoon fixes from CJ's own bug log, each measured on its replay: hip drop on
    quick changes (27 cm to about 7 cm), side lean (flapping at up to 26 deg to at most 10 deg), jump-shot landing (feet
    jumped 20 cm, now 0), arm swing moved back, shoulders tilt with the trunk. CJ had not judged these when the system changed.
  - T36 step 1: Realistic movement (`src/movereal.js`), the default on /test/, Arcade unchanged in the panel's Movement
    folder. Stops and plants from the Agent's own research model. **CJ rejected the feel** (16 Dec): "correct concept, wildly
    misses the feel mark. you move the stick the other direction, he slowly comes to a stop, then turns, then moves. so even
    the concept of the plant/take off is missing". Measured cause: the model leaves a 180 plant at 10% of the approach speed
    after 6 m/s2 braking; the motion sandbox CJ tuned by eye leaves it at 55% (plant 0.10 + 0.0023 x angle s; exits 100%,
    72%, 55% at 45, 90, 180 deg; `tools/anim-sandbox/index.html` around line 783). Starts and facing turns are not realistic
    yet; the teammate and help defender move the old way; bots are not retuned.

**How far it is trusted:**
- Arcade: regression run identical to the old baseline except the settings line (checked, 16 Dec).
- Realistic: `npm run check` parts and `npm run sim:test` pass (regression rebaselined on Realistic); `check:online` passes.
  `tools/buglog-test.js`: its planted fault was flaky after the change (2 of about 9 runs); the fault now also zeroes the
  pivot step; the latest full run passed the 1v1 and 2v2 parts, and its online part was cut off: **not proven**.
- Footskate on hard cuts got worse with Realistic (cut-sprint 90 deg median 2.9 cm, 180 deg p90 9.4 cm): the animation does
  not yet draw the game's longer plant.

**Known problems and proposals for the Mediator** (from the Agent's chat, not yet tasks):
- The target for movement is the sandbox CJ approved, not research ranges the builder picks (`docs/review-lessons.md`).
  A comparison tool (the same stick script through the sandbox and the game; path, speed, plant timing, feet, hips; film
  side by side) would be the judge: zero against itself, failing on today's game.
- Where the research chat (Agent project, game-mode research) puts its findings and questions: suggested its own doc under
  `docs/research/` and bullets in this list; the Mediator decides.
- The scripts that replay CJ's bug logs and film or measure the drawn body live outside the repo (scratch space) and should
  be in `tools/` so either chat can use them.

**Open work** (full text in `mediator/TASKS-archive.md`, to be re-written by the Mediator before building): T30, T36, T34
(menus), T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).
