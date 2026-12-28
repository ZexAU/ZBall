# Review lessons: what CJ sent back, and the check that now stops it

Read this before you report work in an area below. Every time CJ sends something back, add a row: what he saw, the
measurable rule, and the check that enforces it (or "none yet" with an issue). Say in your report how each row for your area was
checked. Numbers over pictures: a check that needs someone to look at a frame is a last resort (CJ, 14 Dec: "from the
freeze frames I couldn't tell a whole lot except the very obvious").

| Area | What CJ saw | Measurable rule | Check |
|---|---|---|---|
| Jump shot | Elbow flared out in front | shooting elbow lateral offset and shoulder angle stay in the band over the whole shot (frontal plane) | `check:traj` (needs frontal elbow channels from the capture) |
| Jump shot | Guide hand snapped across the body after the release | guide palm stays on its own side of the midline; no palm moves faster than 14 m/s against the body | `check:shot` (guideSide, guideSpeed), `check:traj` (speed) |
| Jump shot | Guide hand rose to about the shooting hand's height | after the release the shooting palm is at least 0.25 H above the guide palm (`rel.guideBelowShoot.y`, COACH until the capture replaces it) | `check:traj`; cause found by `traj-why`: the guide palm is attached to the ball (offset 0.013 H, sd 0) until the release, then held at the height the ball had |
| Jump shot | A strip said "side and front" but was 3/4 | do not argue from pictures; compare curves | `check:traj` |
| Jump shot | Arms snap to the sides at landing | no joint turns faster than 1800 deg/s (wrist 3000), no palm over 14 m/s against the body | `check:traj` (fails today: elbow 4900 deg/s, shoulder 7400 deg/s in one frame at landing; knee 2500 deg/s on the first frame of the jump) |
| Jump shot | The shot passed every check, then in a live game: the arms did the worm after the release, the shot rose with whichever hand was dribbling, the elbow flared | the checks played one standing shot in the animations viewer, never a shot out of a dribble, on the move, with the off hand, on other builds. Rule: a check that gates an animation also samples it in a live game (rules on, dribbled first, builds, both hands, approaches); a new transition (into and out of a move) gets its own speed and jump check | `check:shotlive` (`tools/mocap/shot-live.js`) |
| Stance, gait | Player sits on the floor (back after a "fix") | pelvis above 0.45 of standing height, every frame, every entry | `check:pose` |
| Dunk | Slams during the rise; ball passes the rim's side; the ball clips the rim, then jumps into the slam (the bug log of 14 Dec, in slow motion) | The ball's centre stays at least ball radius + tube from the rim circle (when the palm gets 0.21 m over the rim, the least a ball under the palm needs); it never rises through the open ring from below; it is not steered along the rim (a rule that holds the ball off the rim is a band-aid, 19 sweep dunks hug the rim under it); the body and ball never move further in a step than their speed allows; the slam is not fired while the body is clearly rising. "At the peak or slightly after" is the intent, not a threshold (CJ: his words are guidelines unless clearly a rule). Cause: the ball was carried out in front of the body, so it reached the front of the rim at full arm reach before the body was up; the fix is the hand path (up over the head first), not the take-off, which already puts the apex at the standoff. First attempt (PR 231) steered the ball with a gate and raised the jump to compensate: reverted as a band-aid | `check:dunk` (`tools/dunk-path-check.js`: 131 dunks over 3 builds, angles, run-ups and distances) |
| Dribble | A tall player dribbled only up to his knees with the arm almost straight (14 Dec) | Across heights 1.6 to 2.35 m and short/long wingspans: ball apex 0.42 to 0.56 H (it was already 0.50 H: the ball scaled, the hand did not), palm on the ball at contact (gap under 4 cm), ball at the hip at contact (-0.06 to 0.09 H), elbow never over 150 deg and 60 to 125 deg at contact. Cause: the hand rode the ball only 12 cm down (a fixed metre value) while the ball fell to the floor, and the hand anchor reached out beyond the bent arm: the arm ran straight (150 to 178 deg). | `check:dribblescale` (`tools/dribble-scale-check.js`) |
| Dunk, layup | Run, run, run, jump: no gather before the take-off | A finish has a gather: the drawn pelvis sinks at least 3% of height below the running hip height, brakes the run, and no frame moves the pelvis further than its speed or changes its vertical speed by more than the take-off itself; the take-off point and make rates stay as before (dunk sweep) | `check:gather`, `check:dunk`; look at `sheet:gather` |
| Planted gait (T30) | Overnight report said arms, side lean and landings were fixed; in his game (16 Dec) the arms looked identical, the lean was jelly, the jump-shot feet kicked forward, quick moves were a flurry | Checks measured pose fields in scripted bot runs (straight lines), never the drawn joints under CJ's own input. Rule: judge the drawn body (skelPose's J) replayed from a bug log of CJ's play, segment by segment (jog, sprint turns, zig-zag, flicks, shots), with numbers (side lean of neck over pelvis, pelvis height, wrist vs shoulder, ankle jump at touchdown) and contact sheets, before saying fixed. Found that way: hips dropped 27 cm on quick changes, bank pinned at its limit flapping 4 times a second, feet jumped 20 cm at landing, wrist never behind the shoulder | none yet: replay probe scripts (to go into `tools/`) |
| Realistic movement (T36) | After two hours, "correct concept, wildly misses the feel mark. you move the stick the other direction, he slowly comes to a stop, then turns, then moves" (16 Dec) | The builder built its own model from research ranges and judged it against ranges it chose, never against the motion sandbox CJ had already tuned by eye (its 180 leaves the plant at 55% of the approach speed; the build left at 10%). Rule: movement and animation pass lines are set by the Mediator against the approved sandbox, side by side; a builder never sets its own pass mark. Then about 1.25 h went on a flaky test without telling CJ: report within about 30 minutes and push what works | the two-chat system (`mediator/TASKS.md` rules); a sandbox comparison tool (proposed, not built) |
| Motion sandbox port (T30) | Expected the sandbox brought into the game as it looks; the first hour ported only that feet do not slide (CJ, 16 Dec: "i thought that was the task. instead it spent an hour porting across the fact that feet dont slide") | A port is judged against the whole sandbox side by side (body, proportions, every locomotion layer, how it moves), not one property the builder picked; the task names every part being ported and the Mediator's pass lines cover each | the Mediator's side-by-side pass lines (`mediator/TASKS.md` rule 3); sandbox comparison tool (proposed, not built) |
| Pivot, catch | CJ locked in place on a caught ball in real games, the stick and R2 never dribbled (15 Dec); PR 191 had made Circle the only way | Movement starts the dribble: a stick push past `catchDribbleStick` or R2 with a move starts it; a light touch pivots; no button is required for any dribble. A design that needs a button to get out of a state the stick got you into is wrong | `sim:test` 9c (pad path, 1v1 and 2v2, frames 1 to 60, R2, pick-up) |
| Bots | 3s at tip-off | share of possessions with a shot in the first seconds, against league | none yet (`docs/tooling-review.md` item 5) |
| Bots | Chase a ball they cannot reach | never move toward a loose ball with an intercept time over the bot's own | none yet (`docs/tooling-review.md` item 6) |
| Blocks | Always deflect the same way | direction spread of deflections is not a point mass | `tools/block-study.js` (manual), no gate |
| Run animation | Arms swing like karate chops in the stride gait (PR 215); shelved, classic walk restored | arm swing comes from a capture or reference, not an invented rule; look at the sheet (`npm run sheet`) of a run before merging | `check:pose` (generic only), eyes: `npm run sheet` |
| Menus | Built before a spec: incoherent | the spec is approved first; `check:menu` guards it | `check:menu` |
| Online | The friend's screen crashed on every shot, so they could not move, dribble or shoot (found two weeks of PRs later, because the PR that broke it, #224, was not "networking") | a state a guest receives is numbers only: a built object cached on `ctl.pending` (a move's tracks and marks) arrives stripped, so guest-side drawing must not read it. Any PR that caches a built object on a synced state, or draws from one, must draw from a snapshot | `check:snapshot` (in `npm run check`): a bot game on a host, snapshots of shots, dunks, layups, passes and pivots round-tripped through JSON into a guest copy that draws a frame; any throw fails |
| Restart after a make (M37) | 17 Dec 22:52: "it teleports after a made basket. some players remain still, but the game state pauses entirely, snap teleports, then play resumes ... this is the cause for a shit ton of issues that we marked as complete". M37 passed on players NOT placed and took "free to run in the pause" on trust: every bot returns a neutral input while the ball is dead (bot.js 146) and the inbounder is placed metres | Between a make and the next possession no player is placed (0 steps where any body moves more than its own speed allows, the inbounder included) and no bot is idle (0 steps of neutral bot input while the ball is in play or in the make pause) | M51 pass lines; a Mediator checking a "nobody moves" rule measures every player and what the bots are doing, not only the ones the Spec names |
| 5v5 drawing (M33) | 17 Dec 22:55: off-ball players crouch and discs over heads, "a repeat of an old bug". M33's Spec said the extras are "drawn as today's stick players"; the check was screenshots of ten players. The new draw (`fiveDraw`) called the skeleton itself: it skipped the 14 Dec head-cap view rule and passed a 0-to-1 stance amount where a share of height goes (0.4 H squat) | New drawing code reuses the existing draw path, or every drawn figure passes the same checks: pelvis not below its stance band, no capsule or head cap shown in the stick view | M52 line 3; a Spec that says "drawn as today" gets a count from the drawn figures (`check:pose`-style), never a screenshot only |
| Dunk momentum (planning) | 18 Dec 00:35: "momentum needs to be done regardless of defender. waiting for that was a mistake because in isolation it means the dunk still fails. waiting for more variables to fix it is wrong." The Mediator queued the dunker's momentum after defender contact, and gave M50 no pass line on the release speed | A behaviour is made to work alone first, before the things that act on it; every physical claim in a Spec ("the slam's downward push") has a pass line that measures it | Mediator: M54 line 3, M55 |
| /test/ settings (M50, M51) | Found by the Mediator 18 Dec 01:15 (from M53's Results): /test/ deploys main's `test-settings.json`; `liveAfterMake` and `dunkPhysics` were put only in Animation's copy, so the Mediator told CJ to expect at /test/ what /test/ did not have | Every switch a task turns on for /test/ is in main's `test-settings.json` before the verdict; the two lists agree | M56 line 3 (`npm run check`); the Mediator reads main's list for every "expected at /test/" |
| Jump momentum (M63) | 18 Dec 02:45: "63 not complete, you missed a component cause the bot chose not to action it". The Mediator scoped CJ's complaint to one cause (the air step), gave a stop condition for "another system", and passed the task when that other system (the ball's drift cap) was the rest of the complaint | A task passes only when CJ's complaint as he said it is fixed; a stop condition that finds another cause of the same complaint means Not done (the next task carries it), never Done | The Mediator checks the Why line's words against the result before Done, not only the Pass lines |
| Inbound after a make (M51, M71) | 18 Dec 04:04: "there is still no side out after a made basket, which has been requested multiple times now." The Mediator wrote "a later task" (M51) and "after a make as M51" (M71) and never wrote the later task | A part of CJ's request a task defers gets its own task the same turn, never "later" in a Spec | The Mediator files every deferred part as a task (or the backlog, with CJ's say) before the task is handed over |
| 5v5 players choosing (17 Dec 11:52 direction) | 18 Dec 04:17: "im pretty sure i requested 5v5 players to act tonight". The direction (an open off-ball action set, explored in the sim) was recorded but never written as a task; at 02:32 the Mediator read "the freedom side of it" as recording choices, not giving the stand-ins choices | Before an overnight run, the Mediator checks each of CJ's recorded directions for that run against what the run actually does, and says plainly which are not in it | M83; the overnight checklist |
| The plan for the overnight training (18 Dec) | 18 Dec 21:59: "they're restricted to what we give them so they cant truly learn, just get better at following our rules"; 22:34: "the actual allowing bots to make decisions and learn freely was never spec'd ... that's the stuff i dont want to repeat". Each task met its lines (all ten choose, the choices are recorded), and the whole would still have missed what he meant: the options and their worth were ours | Before a run or a chain of tasks that serves a goal of his: the question it answers in his words, and a result the Spec as written could never produce. If that result is what he wants, stop and ask | The Mediator's intent lines on each task and run (from CJ's inbox idea, 18 Dec 23:03); the Checker looks for the gap |
| Brick sound (M76) | 19 Dec: "it should only happen on misses and hits on the outside of the rim". His first words (18 Dec 03:04) already said "after a bad miss"; the Spec dropped it, the Agent named the case as an open choice, and the Mediator accepted it | A choice the Agent lists as open is checked against CJ's own words before it is accepted, not against the Spec | The Mediator quotes his words beside each open choice in the verdict; M112 |
| Bots | Catch, freeze, then go (M129) | A wait is counted as CJ sees it: time a body does nothing after the catch, not time until the first act; a floor the Mediator adds on top of his words is told to him as one | M145 line 2 |
| Menus, builds | "in quick play, the bots dont change based on the setup menu. they're all using my custom dunk monkey" (20 Dec); Start also saved a bot's body over his own player | Every seat's body and ratings, at both ends, equal what its box says, at Start and after 30 s; the saved players the same to every digit. Read a player's values from his own kit, never from `P` (it holds whoever is on the ball) | `check:menu`, "every seat plays its box" |
| 5v5, defence (M105) | Found by the Mediator in the night's games, 20 Dec, not by CJ: bots pass the ball round in their own half with nobody near, 8 s to get over half way. M105's own after-the-push games already showed 85 possessions a game falling to 61, and the verdict wrote it down without asking why | A count that moves by more than a quarter in a review is explained before Done, also when no Pass line names it; a change to one side of the ball is read on the other side too | `mediator/checks/backcourt-passes.py` on every 5v5 change to defence or passing (M149) |
| Dunks, blocks (M139) | 20 Dec 16:47, on a "Passes if" that said a late defender does not stop a dunk: "the task incorrectly wrote in a suggestion then, the stats and physics of the situation should make the result" | A "Passes if" about a contest says what decides it (reach, jump, strength, where the hand is), never who has to win. The staged counts show whether the causes matter (on time against late, big against small); they are not a target | The Mediator, before a task says `start` |
| Bots, dribble (M102) | 20 Dec 21:46: "when he loses the ball, is it a result of dribbling or the opponent being in his space, i noticed that a lot": a rule ended the dribble when a bounce came near a man, with no touch. M102 had taught bots to work round that rule | Before teaching bots to avoid something, ask whether the thing itself is real: what touched what? A rule that stands in for a touch is the fault | The Mediator, before a task says `start` |
| Dribble, loose ball (M153) | Found by the Mediator in its review, 21 Dec, not by CJ: turnovers doubled. The task took out one rule of nearness, and its Spec sent the ball through `knockLoose`, which holds a 0.9 s wait, to men who have it for standing near | A Spec that names a function of the game is written after reading all that function does, and what happens next: follow the ball until somebody has it | the review plays games off and on before Done (rule 8) |
| Bots, catching (M146) | 21 Dec 01:04: "that seems like we wrote in a rule that they have to be moving, so catch and shoot was essentially eliminated". The pass line was "under 10% stand still"; staying put was not among his choices. The stiff arms were seen in the review and only listed | "Less of what he disliked" is not a pass line where the thing is sometimes right: give the choice, count what it does to the good case too. A fault seen in the review that fits his own words is a task the same turn | The Mediator, before a task says `start` and before Done; M160, M161 |
| Dunks (M66, M176) | A task built bots' full-height dunks and left his own dunk skimming the rim, because his words of 18 Dec said "bots" (CJ, 22 Dec 00:43: "M66 is such an insane description. in what case would a bot be applied a fix but not the player") | What a body can do is the same for a person and a bot, unless CJ says otherwise in so many words; a task that does it for one only says why in its Spec, and the Mediator asks him first | Mediator rule 1 (who it is for); M176 |
| The new body, start, stop and turn round (M191) | "baby steps and very dainty transitions. he's too polite"; stick side to side, "the movemetns do nothing"; "our transitions simply calculate how fast one goes to the other" (23 Dec 22:58) | Beside the real player's feints: hips at least 15 cm lower, feet over 1.2 m apart, no small steps in a change of direction; every move he begins leads somewhere; the share of the picture that is a sum between poses, counted. A check that throws the stick over in one picture misses what a pad does: 0.1 s. For the Mediator: never let a stand-in play the move he will try first; try two ways roughly before writing a big task (rule 12): the research on ways (topic 08) was in before M191 was built, and I did not stop to compare them | `mediator/checks/steer-polite.js` |
| L2 on defence (M193) | "none of the settings feel intentional with how floaty our player feels" (23 Dec 23:18) | After a brake he stands: no time under 0.5 m/s longer than 0.2 s; follow him to a full stand, not only to his nearest point. For the Mediator: do not hand him several settings to tell apart while something else in the same move feels wrong; try them first, pick, and give him one | `mediator/checks/l2-person.js` |

## How a deviation gets explained

`node tools/traj-why.js [channel]` plays the move, finds where a channel leaves its reference band, and says which signal it
follows in each stretch (the ball with a fixed offset = attached, not animated; one value = latched), and whether the skeleton
reached the animation layer's hand target (then the cause is a target rule in `src/anim.js`, not the IK). Run it before
changing anything.

## Checks

What the Checker found when it judged closed tasks a second time, and what came of it (Mediator rule 27). Since 22 Dec it is a job on `lab`, since 23 Dec one build at a time: the Mediator reads `results/NN-check.md` when the job is Done, answers every finding the same turn, and writes "right" or "wrong" once that is known. Newest check last.

### 20 Dec 2026, 01:53 (main at 61e813f)

Judged: the thirty verdicts since 19 Dec 13:34. It judged most of the play changes before it read the verdict, but not M145 or the display tasks, and it ran nothing again. (From its report in the "ZBall briefing" doc, the last one written there.)

| Task | Finding | Answer | Right or wrong |
|---|---|---|---|
| M139 | The late man stops 8 dunks of 20, though "Passes if" says he does not. It would have said Not done | The verdict had accepted it with a reason (he still gets there, and 8 is half of 16). CJ was asked, as the "Passes if" was not met. Rejected, 20 Dec 16:47: the "Passes if" was wrong, not the game. His words: "the stats and physics of the situation should make the result. if he's late but vertical height and block get him to the ball then the timing is irrelevant". Nothing to build: the game has no rule about being late, only where the hand and the ball are and which has more behind it | right that the line was missed; wrong that the work was Not done |
| M128, M130 | Bots misread when a dunk will be blocked, and it only stood on the waiting list; rule 23 wants a reason or a task at once | Made task M151, Done 20 Dec: over 20 games he saw none of 128 blocks coming, and no single wrong fact explains it. Mending it waits for CJ's yes | right: into two men he passed 3 times of 12 and was blocked in 8 of the other 9 (M130's verdict) |
| M138 | Who gets a rebound is 16 points off on unseen games. It would have said Not done | Already made task M150, after the night's 350 games | right: still 6.0 points off there, over the limit of 5 set beforehand |

### 21 Dec 2026, about 01:30 (main at 4485785)

Judged: M146, M147, M149, M102, M153. Agreed with M146 (but for the arm), M147, M149 and M153 (Not done); disagreed with M102. Not judged yet: M148, M151, M152, M156, M157.

| Task | Finding | Answer | Right or wrong |
|---|---|---|---|
| M146 | The free arm snaps out straight at the catch; CJ's word was "rigid"; it stood on the waiting list with no reason and no task, and "Worth a look" did not name it | Made task M160, shots off the catch included; "Worth a look" names it | right in the game, but for 8% of catches and not 8 strips of 10: the strip tool left the ball hand's marker behind, and the Checker and the Mediator both believed its pictures. M160 Done, the last 4 in 933 are M168. Before a tool's pictures count as a fault, one is compared with the game's own `frame()` |
| M102 | Done, though dribbles lost beyond 12 m in 5v5 are as many as before M149 and M102: 29 per 100 possessions both times (20.4 and 16.0 a game). Do not reopen; count them in the reviews of M158 and M159, and no Done while the count has not moved | Accepted, M102 stays closed. The count is in the after-the-push lines of both. In part otherwise: it is no number for the Agent to reach (CJ, 20 Dec 21:46) and does not hold up M158, which is about who gets the ball; if it has not fallen at M159, his complaint stands and its cause becomes a task before M159 is closed | open; its counts were not run again by the Mediator |
| M147 | Settled: the extra layups that never leave the floor are passed out, none lost | Nothing to do | - |
| M102 | Settled: quick passes 7.6% lost (18 of 238), under the 8% line | Nothing to do | - |

### 22 Dec 2026, 23:07 (`lab`, topic 01, the first one there)

Judged: M148, M151, M152, M156, M157, before it read the verdicts and by running the game at each commit. Agreed with all five; it would have sent none back. It took 63 minutes. (`results/01-check.md` on `lab`.)

| Task | Finding | Answer | Right or wrong |
|---|---|---|---|
| M151 | The Result line still named one part as the largest (38%, from 20 misses), though the verdict, on 128 misses, says the parts are level; its own 61 misses say the same | Fixed: the Result line in the archive says 30% and 26%, about the same | right |
| M152 | The elbow check prints "a known bad start" as if it were one rare start; it is about 1 start in 6 of that one shot (7 of 40, the verdict had 10 of 50) | Rejected: only the classic look has it, nobody plays that, and Results and verdict give the share | right on the fact |
| M157 | A shot let go from the floor, before the jump, still has the old arm, so "on every jump shot" is a little too much | Known: on the asked-for list, "Left over from M157"; looked at again once M178 draws the body | right |
| M148 | Nothing was tried on Windows, by anybody | Nothing to do: CJ has run Play games since, and the Result line said so | - |

### 23 Dec 2026, 02:05 (`lab`, topic 02: five closed tasks, the last of the old kind)

Judged: M150, M158, M160, M168, M159, by running the game at each commit. Agreed with four; M160 "partly met"; it would have sent no build back. (`results/02-check.md` on `lab`.)

| Task | Finding | Answer | Right or wrong |
|---|---|---|---|
| M160 | Its Result line says no arm points across the court any more, and 3 of 365 catches still did (its own line asked for 0) | Fixed: the Result line in the archive now says a few in a thousand did, and that M168 mended them | right |
| M168 | In a shot a hand can move too fast for one picture: 2.17 times the game's limit (2v2 seed 25, 139.62 s); 13 of 1,326 men over it | On the list in `docs/asked-for.md`, for when M178 draws the body: no task of its own for one picture | open |
| M150 | The sim fits the game of 20 Dec, 03:36, not that of the evening it was closed (a jump shot goes in 66.5% there, 38.8% in the game) | Known in kind, the number is new: on the list, before the sim learns anything | right |
| M159 | Its own tool still ends in FAIL (the man 2 m off), so nobody can use it as a check | On the list: that line is mended by the next task that touches `tools/dribble-away.js` | right |
| M158 | A person's man waits 0.2 s before his hand goes for a loose ball | Rejected: it is a reaction, the same for people and bots; the check took it back itself | withdrawn |

### 23 Dec 2026, 02:05 (`lab`, topic 03: M183, the first build check)

Setup 1 minute, the check 25. "Partly met" by its last word. (`results/03-check.md` on `lab`.)

| Finding | Answer | Right or wrong |
|---|---|---|
| Red's bot, the one CJ plays against, still shoots over a person at every check ball (472 of 472), knowing he is there | Seen by the Mediator too (69 of 69). Not a bot fix: he judges it rightly (39% reckoned, 0.54 of a hand expected). A three over a man that near is worth too much: goes with shots by physics and real make rates (CJ, 22 Dec 00:27; `docs/asked-for.md`). What CJ had been told to expect was wrong, and he is told | right |
| Blue's bot drives into the second defender: 53 of 240 dunks blocked against a person on Red who stands still | M154 (the risk of a dunk) is that task. Its place stays after M181: against a person on Blue it was 0 of 236 | right |
| He steps 0.37 m toward the rim, into his man, while he looks | Made task M187, Done 23 Dec. The step also hid a second fault (M194, below) | right |
| His read is a little too near at 6% of checks, never too far: his man starts toward him and turns back | M179 (the guard's own old picture) should take the cause away; M192's check counts it again | open |
| Scoring between bots up a quarter (1.27 to 1.65 points a possession in 2v2) | Accepted: possessions after a check were thrown away before (1.09), now they are played (1.64). It adds to "shooting is too easy", above | right |
| With fouls on, a game can stop for good at the free-throw line: a layup begun as he was fouled leaves an old shot plan, and `freeThrow` waits on it (1v1, seed 121, 1146.68 s; there before M183) | On the list with the other foul faults: fouls are off | right |
| Turnovers and steals in 1v1 down (9.0 to 5.7), no reason found | Accepted: few a game, the ranges overlap. Looked at again in M192's check | open |
| `src/bugroots.js` changed outside the Area | Rejected: generated, and named in the Results | - |

### 23 Dec 2026, 21:32 (`lab`, topic 10: M187)

Setup 1 minute, the check 36. "Partly met" by its last word. (`results/10-check.md` on `lab`.)

| Finding | Answer | Right or wrong |
|---|---|---|
| Between bots, Blue's bot loses the ball after about a third of his check balls (2v2 34% against 3%, 1v1 30% against 7%); Red's hardly | Made task M194. The numbers come out again; its reading of the cause is half of it. He begins at a sprint now, with his body between before (1.30 m against 0.95 m from his man), and reckons that the man moves 0.15 m where he moves 0.6 m. The Mediator had only used it against a person | open |
| With his own guard over 4 m off he still steps after a standing catch, also with another man near (7 of 16) | Accepted: only a stick turns a body there, a person's too, and the Spec said to stop at that. 5v5 only, 0.01 to 0.27 m with another man near. Looked at again if it is ever seen | - |
| He stands still longer (0.43 s against 0.09), the stop condition to the letter | Accepted: he looks as long and acts as soon; the step only hid it. CJ is told | - |
| His first choice can change, 0.37 m further out (passes 29 of 30, now shoots 30 of 30, a person 2.0 m off) | Accepted: he judges from where he stands. That the shot from there is worth so much goes with shots by physics | - |
| A person who walks into him still touches him, and Blue's bot then loses it in 7 of 30 (2 of 30 before) | The touch is the person's. The lost ball is looked at in M194's check (d) | open |
| The regression does not see this change | Accepted: `check-ball-case.js --person --look` and `mediator/checks/check-ball-start.js` see it, and M194 has to run both | - |
| Threes in 1v1 up from 175 to 231, no reason found | Found: they are Red's, from the balls Blue loses (seeds 131, 132). Goes with M194 | open |
| More balls picked up at a walk (39 to 106 in 2v2) | The same lost balls; M194 | open |

### 24 Dec 2026, 14:19 (M195, `results/25-check.md`; "right": Done stands)

| Found | Answer | State |
|---|---|---|
| From straight beside his man (90 degrees) L2 stops him there, the way to the rim open | A fault; how a guard runs and stops changes with the new man, so it is mended in M192 | open |
| Two moves for one press when he stops beside his place, or comes under 2 m/s | Allowed by the Spec; M192 | open |
| A step at every twitch of the man | M192: wait out a twitch | open |
| Passed 5.2 more in 100 in 1v1 if L2 is held and the stick never touched again | Accepted: no more points against; L2 does not guard for him | - |
| Ends 2 m off from 4 m; a rare dip of the drawn hips | As the Spec has it; the old drawing goes with the new man | - |

**M178, the new man on the real court (topic 28, read 24 Dec).** The lesson for the Mediator: my own trial pressed buttons at random for 12 minutes and never timed a shot. Anything CJ does by feel is tried by feel: the same press on both men, side by side.

| What the check found | Answer | Where |
|---|---|---|
| The same hold of the stick is green 50 of 50 with today's man, 0 of 50 with him | A fault: the meter must count from the tilt | M202 |
| The rim is out of the picture from 9 of 10 shooting spots | The Mediator's Spec asked for the near camera; the camera shows him and the rim | M202 |
| Joints faster than 1.5 times at every change into a shot | The game's own quick shot, no leap in the pictures; stays unless CJ sees it | - |
| The ball up to 38 cm from the palm for a few steps as a shot begins | The same: the game's own way up; for the day he gets a shot of his own | - |
| A shot now and then leaves 1.0 to 1.6 s after the press | Looked into | M202 |
| Never a dunk with the visit's player | His jump does not reach; a player who jumps higher dunks (156 of 200) | - |
| The controls panel names the old buttons | Mended | M202 |
| A hand or heel flicks for one step every 3 minutes | In the sandbox's own files | M201 |
| An arm through the wall by up to 30 cm; settings of the visit not kept | Accepted; the second is on purpose, so the visit cannot touch his normal game | - |

**M202, his shot, the hoop, A6 (topic 32, read 24 Dec; and CJ playing it).** The lessons for the Mediator: a rule in our own files is not CJ's wish (the bar from the tilt was right by the rule and wrong in his hands: ask, or give him both); and a trial that never holds L2 finds nothing wrong with L2. CJ found it in two minutes.

| What was found | By | Answer | Where |
|---|---|---|---|
| The bar begins at the tilt; he wants a beat | CJ | Changed | M205 |
| L2 with the ball: brakes to nothing, faces one way for the whole hold | CJ | His own low dribble instead of the game's protect | M205 |
| L2 just after the tilt swallows the shot (32 of 60) | check | A fault | M205 |
| The camera jerks at the top of a shot's flight; the zoom turns 20 times a minute; the rim missing in pull-ups at 8 m | check | Faults of the new camera | M205 |
| The ball leaves the top of the picture in some shots | check | Accepted: him and the rim matter; before it was most shots | - |
| A layup begun a hair too far out becomes a jump shot graded 14% | Mediator | The game's own fallback, both men; about 1 in 50 off the dribble at 3.4 m. A small task when the shot is touched next | asked-for |

**M201, CJ on all three men (24 Dec 23:14), after my verdict.** I looked at strips of the stand and the jog and called it a big difference; I never looked at one bounce, one start with the ball or one 180 from a stand. Two of his seven points are plain faults that a script finds in a minute (the hand jumps 8.4 cm in one step at every push; 1.2 s backward out of a stand), and they were in A5 and A6 too, which I passed. From now on, for a man with a ball: `work/33-mediator/seven.js` on `lab` before I say anything holds, and the question "whose body is this?" (`whose-body.js`) whenever the pool or its tags change.

**M204, a hand up (topic 34, read 25 Dec 03:36).** Right in all it says; Done stands. The lesson for the Mediator: CJ's words named one arm ("hand up and you jump"), the same shoulder rule drew every arm, and my Spec left the others out. Ask where else the same line of code shows.

| What the check found | Answer | Where |
|---|---|---|
| After a layup the shooter's own arm is off his body as he lands, 0.1 s, up to 29 cm, 22 of 24 layups (before too) | A fault, the one CJ described on another arm | M206 |
| An arm nobody raised swings up to shoulder height as a pass is let go (new) | A fault of M204 | M206 |
| A dunker whose role changes in the air drops 53 cm for one picture (before too) | A fault | M206 |
| A quick tap of the stick drops the hand 100 cm in one picture; the hand's first picture up jumps 68 cm | The tap: a fault. The first picture up: less than half of before, stays unless it comes along | M206 |
| Drawn hand lower than the reckoned one: floor 13.6 cm (was 12.6), worst tenth 19.7 (was 14.6), air 7.1 (was 11.4) | Accepted: the game reckons as before, and a shoulder on the body is what he asked for | - |
| Two hands at a loose ball fall 5 to 6 cm further short in 1v1 | Accepted for now: the floating shoulder hid it; the reach itself changes with the new man | - |
| The upper arm's round end shows as a small edge close up | Accepted: not to be seen from the game's camera | - |
| He lands straighter while the hand is up | As the Spec asks | - |
| Not checked: online, `?man=new` | He draws his blocks through the same code; M206 looks at him | M206 |

**Topic 33, with the ball he is a basketball player (read 25 Dec 03:36).** The check outweighs the conclusion on one point: "way two is the one to build on" is not settled; in films without names way two was called "not a player" 4 of 4, way one 4 of 5, Ball trial F 1 of 3, recorded players 0 of 6 (still pictures, small lots). A deep lean that comes up again at a start is what recorded players do, so it is not a fault by itself. CJ steers "With the ball 1" and picks; no task before that.

**With the ball 1, CJ (25 Dec 11:26).** He took the man we already had (F) over both new ones, and saw in a minute what no measure of ours looked at: the head. Player 06 looks 37 to 53 degrees down whenever he has the ball, and the brief of topic 33 made him the measure of "a player". Lessons for the Mediator: a recording shows what one man did, not what is good; ask of each recorded man whether he plays well before copying him. And where he says "I can't get over how good F feels", start from F.

**M203, CJ on Trial A7 (25 Dec 11:28), after my Done.** The toes point almost flat backward for some 40% of each sprint stride. The research had named the trailing shin twice (27, 29) and I carried it into no task; my own review looked at strips of the start and never followed one foot through one stride. For any run from now on: `work/37-mediator/legs.js` on `lab`, and one whole stride looked at from the side, large. And a weak point that a conclusion names itself goes into the next Spec, or beside it with the reason why not.

**M205, bar, L2 and camera (topic 35, read 25 Dec 13:13).** Lesson for the Mediator: "always the same" stood in "Passes if" and "or when he has the ball, if that is later" in the Spec, and nobody could keep both. Read the Spec's exceptions against "Passes if" before a task goes out.

| What the check found | Answer | Where |
|---|---|---|
| The bar is late in 37 of 100, up to 0.39 s | Right, and my Spec's fault | M208 |
| Standing in L2 the ball got away once in 180 shots | A fault | M208 |
| The zoom still turns 28 to 41 times a minute when he runs to and fro 9.5 m out and farther | Accepted: smooth, far from the rim, and not how he plays there | CJ's eye |
| A hand leaps in 2 of 40 L2 holds with a defender | A fault | M208 |
| He turns from a defender later than the game's protect (0.59 against 0.38 s) | Accepted for now: his own steps; look again in one against one | M207 |
| L2 held and a jump without the ball: another pose in the air | Accepted: it is the game's defensive stance | - |
| `newman-check.js bar` cannot see a late first movement | A fault of the tool | M208 |
| He is smaller in the picture (6.4 m against 4.6 at 1280 x 800, 4.9 against 4.4 on his screen) | Accepted: the price of the calm, small on his screen | CJ's eye |
| His feet turn up to 12 cm on the floor in the beat | Accepted: a turn on the ball of the foot | - |

**Topics 36 and 37 (read 25 Dec 13:13).** Both checks outweigh their conclusions on these points: the loose arm is as wide as a player's but 0.13 s late, so it goes with its own knee and through the thigh, which the conclusion does not say; every face is drawn 9 degrees too low for certain, "about 20" is a guess; a line of published knee angles was read the wrong way round (`37-data.md`; the conclusion has it right); real sprinters' toes point back too, 28% of the time against 35 to 38: what looks wrong is the straight ankle and the low shin, not the direction alone.

**With the ball 1 and 2, CJ (26 Dec 02:52): "using an old model, or we're going backwards".** Right. V was Ball trial F as it stood on 24 Dec 01:51, without the repairs of A4 to A7, and I built a whole round on it. In 60 s of standing he turns 119 degrees, his knees shake at a metre a second, his shoulder drops 11 cm; A6: 2 degrees, calm, 0. Topic 36's check had "V untouched" as a point in its favour, and nobody stood him still for longer than 5 s. Lessons for the Mediator: (1) say on every page which version each man is, in the key, and ask whether a mended fault comes back; (2) no older man returns as a base: his good points go into the newest; (3) before a page with a man goes out, `work/39-mediator/still.js` and `work/33-mediator/seven.js` against the newest man, and a stand of 60 s looked at.

**The sprint 3, and the whole way since Ball trial F, CJ (26 Dec 02:56 to 02:58).** On his starts the hand with the ball whips at 33 to 44 m/s, on the same start without a ball at 5; recorded players stay under 8. It has been so since the sprint first had a ball, through M203, my Done on it and topic 37. Lessons for the Mediator: (1) `work/41-mediator/lineage.js` and `starts.js` on `lab` for every man before he goes to CJ: no hand over 12 m/s; (2) "only the legs differ" does not mean only the legs are looked at; (3) the best man CJ has had is a master copy, and each round changes one thing on him: some 15 rounds each took a part from one man and a part from another, and lost the whole; (4) he judges the whole man, my checks judged parts; films first, whole, at full speed; (5) no page goes to him that I would not show a friend.

**M209, the idle (27 Dec): Done in three rounds, 47 minutes.** What was different from fifteen tests before: one part of him, CJ's pick as the start, everything he saw wrong written down word for word and worked off in his order, nothing off the list but by him, F untouched elsewhere (0 difference), and a test that holds it afterwards. Write every part of the man this way.

**M207, one against one (28 Dec): Not done.** Two things that were each right, M's guard and M205's low dribble, broke what CJ liked when they met: the guard's chest was tuned against today's L2. Lesson: a thing CJ liked on a page is measured again with every new part it meets, by the very thing he turned down before (hold L2, walk to the rim). And play long enough: the Agent's 6 s showed 2 m, 14 s show the rim.

**M206, an arm on the body (topic 38, read 28 Dec).** Right in all it promises; Done stands. Lesson for the Mediator: "no jump shot does it" in my Known was read off a few games and is wrong (7 of 156 bot shots): write "not seen in N", never "none".

| What the check found | Answer | Where |
|---|---|---|
| 7 of 156 bot jump shots, let go as he lands, take the shoulder off the body, up to 35 cm; a person's never (before too) | A fault, rare | asked-for |
| 5v5: a hand let go just under the shoulder snaps down in one picture, 11 in 9 minutes (20 before) | A fault, small in a picture of ten men | asked-for |
| Who becomes the helper is turned the wrong way for one picture (before too) | A fault; his height was the worse half and is mended | asked-for |
| The other hand moves 44 to 64 cm in one picture as he lands from a layup (before too) | A fault, hard to see | asked-for |
| After a dunk the hand is drawn up to 24 cm lower for a moment (new) | Right: it follows the shoulder, which is now on the body | - |
| Not checked: online, a phone, a real block by the man of `?man=new` | The same drawing code; his blocks are looked at when the new man goes in | - |

**Topic 43, a guard over the whole man (read 28 Dec).** It failed its exam honestly, and that answers CJ's question. The check outweighs the conclusion on three points: "it caught all twelve" is too kind (8 of the checker's own 10, and only while both men are on the same path); "too little film of people running with a ball" is not so, CMU 78 is free and unused (body only); and of 28 complaints it puts 13 on the right man, chance 5, so there is something in it, but no judge. Lesson: the way that works is M209's and M210's: his eye, one part, then a lock.
