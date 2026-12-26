# ZBall state

The State file (since 16 Dec 2026, evening; `docs/HANDOFF.md` until then). **"Now" holds one bullet for each task that is built and waits for its
review:** its Agent writes it, the Mediator's commit with the verdict takes it out, and nobody rewrites the rest. Below "Now" is the cold-start record: how to run, deploy, the
branches and CJ's preferences. ZBall runs as two chats, the Mediator and the Agent (`CLAUDE.md` "How we work"). What to
read first, by role: the top of `CLAUDE.md`.

## Now (cleared by the Mediator, 20 Dec 2026, 16:05)

A built task that waits for its review has a bullet here; with no such bullet, nothing waits. What each closed task did, and how far to trust it, is in its Results and Verdict (`mediator/TASKS-archive.md`).

- **Still wrong:** dribbles still die on a later bounce as a man brings the ball up (after M102); men run out of bounds after a catch at a sprint; no screens.
- **M206: used by the Mediator, its check is on `lab` (38):** a layup's arm stays on his body as he lands, a hand let go after a pass does not swing up, a tapped hand comes down from where it is, the dunker no longer drops for a picture. Drawing only. Results in the task.
- **M207: ready for its review:** in the visit `?man=new`, pause menu, 1 against 1: a game to 11 against a bot, with guard M. His fake frees a shot less often than on the page. Results in the task.
- **M209: ready for its review:** Ball trial F's idle with the ball, on its page only (branch `motion-oneshot`, `man-f/`), called right by CJ and locked by `lock.js`. Results in the task.

**Proposals for the Mediator** (not tasks):
- The pass read asks whether the man can stop inside the lines after the catch; and what the bug log keeps should not hang on one sample game (`netBall` was dropped from it this time) (M107 Results).
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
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
| `shoulderKeep` (Animation > Hand up: shoulder stays on) | 0, 1 | 1 (M204) | testing (M204, Done 25 Dec; M206: a layup's arm, a hand let go, the dunker's drop); every mode, drawing only; 0 = the shoulder makes up all that the stance took off, clear of the body, and a hand let go is down in one picture |
| `swingClear` (Animation > Swinging foot clears the floor) | 0, 1 | 1 (M109) | testing (M109); planted gait, drawing only; 0 = a swinging foot hangs from the hips as they are and drags when they are low |
| `shotBody` (Animation > Jump shot fits the body) | 0, 1 | 1 (M157) | default (M157 Done 20 Dec); planted gait, drawing only; 0 = the jump shot's pose is worked out with the stick figure's lengths: the arm locks straight after the release |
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
| `placeSee` (Bot IQ > Bots look up at a check ball) | 0, 1 | 1 (M183) | default (M183 Done, 23 Dec); the bot with the ball after a restart that places everybody, every mode; 0 = he acts at once on where everybody stood before the whistle |
| `lookStill` (Bot IQ > Bots look up standing still) | 0, 1 | 1 (M187) | default (Done 23 Dec; off in a night of games until M194, his first bounce); a bot with a live ball in his hands who is only looking (a check ball, a catch at 2.5 m/s or less), every mode; 0 = the stick that squares him up also steps him about 0.35 m toward the rim |
| `freshEyes` (Bot IQ > New guard sees the floor as it is) | 0, 1 | 1 (M179) | testing (M179 Not done: right, but he runs past his man; stays on, settled with M192); bots only, every mode; 0 = a new guard's first 0.18 s go by where the man he guarded last was then |
| `guardArrive` (Bot IQ > Bot guard stops at his man) | 0, 1 | 1 (M189) | testing (M189 Not done: he stops at a man who stands, a quick drive gets past him; stays on, settled with M192); bots guarding the ball, every mode; 0 = he runs flat out until 0.45 m from his place, and past his man |
| `defHelp` (Defender > L2 on defence), with `defLock` 1, `defLockBrake` 8.5, `defLockAim` 0.8 (feel values) | 0, 1, 2, 3 | 3 (M195) | default (M195 Done, 24 Dec); a person guarding the ball with L2 held, every mode; 0 = L2 does not help him stop, 1 = he brakes in time for his man, 2 = he brakes harder, 3 = both |
| `defSettle` (Defender > L2 stops, then stands), with `defSettleStep` 0.5 and `defLow` 0.12 (feel values) | 0, 1 | 1 (M195) | default (M195 Done, 24 Dec); needs `defHelp` over 0; L2 held and the stick let go he brakes once and stands, and in the L2 stance he is drawn lower; 0 = he drifts to his place |
| `newMan` (no slider; the address `?man=new`, and the row Man in that visit's pause menu) | 0, 1 | **0** (M178; an exception to on by default: half the game is not made for him yet) | testing (M207: one against one in the visit, `src/newman/one.js`; M178, M202 Done 24 Dec, M205 Done 25 Dec: the bar a beat later, L2 his own, the camera; Trial A6's files); Practice, you alone; 1 = the man of Trial A6 leads body and ball; never saved, his files load only in that visit |
| `dribbleTouch` (Rules > Dribble ends only on a touch) | 0, 1 | 1 (M153) | testing (M153 Not done, 21 Dec: stays on; M158 Done, M159 to come); every mode, bots and people; 0 = a bounce near the guard is picked up (`pickupCrowd`) and a dribbled ball passes through bodies |
| `catchArms` (Dribble > Arms at a catch) | 0, 1 | 1 (M160) | default (M160 Done, 21 Dec; M168 the last few, Done 21 Dec); every mode, bots and people; drawn only; 0 = the hands are at the ball in one picture, some by way of where they were the last time |
| `catchHandsOut` (Dribble > Hands out for a pass) | 0, 1 | 1 (M169) | default (M169 Done 21 Dec) (M169); every mode, the man a pass is for, bots and people; drawn only, needs `catchArms`; 0 = his hands wait at his waist until the ball is there |
| `looseHands` (Rules > Loose dribble: first hand has it) | 0, 1 | 1 (M158) | default (M158 Done, 21 Dec); every mode, bots and people; 0 = the man who lost his dribble may not touch it for 0.9 s, and a man of the other team has it for being within 0.75 m |
| `dribbleRoom` (Bot IQ > Bots look before they dribble) | 0, 1 | 1 (M102) | testing (M102); bots only, every mode with the rules on; 0 = a bot starts his dribble at once, also into the man on him. |
| `catchShoot` (Teammate > Catch and shoot read) | 0, 1 | 1 (M161) | testing (M161 Not done 21 Dec: stays on; M172 mends the read) (M161); bots only, every mode; 0 = a man running at a shooter is read at his speed x 0.45 s nearer (as if he never braked), no stay for a pass, the flight's time only charged; in `NIGHT_OFF` until its verdict |
| `catchShootAll` (Teammate > Catch and shoot: every man) | 0, 1 | 1 (M172) | testing (M172); bots only, every mode, inside `catchShoot`; 0 = M161's read: only the men `viewAll` lists in 5v5 and the guard alone in 2v2, each moved as a guard to his place, and the `smother` on top of the contest and block. |
| `dribbleAway` (Bot IQ > Bots dribble away from bodies) | 0, 1 | 1 (M159) | default (M159 Done 21 Dec); bots only, every mode, inside `dribbleTouch`; 0 = he bounces it where his run takes it, also into a man |
| `dunkBlock` (Dunks and layups > Dunks can be blocked) | 0, 1 | 1 (M128) | testing (M128); every mode, bots and people; with `dunkHandSpeed` 6.5 and `dunkHandPush` 0.025, both estimates; 0 = nothing stops a dunk once he gathers |
| `dunkWall` (Dunks and layups > Both hands up at a dunk) | 0, 1 | 1 (M139) | testing (M139); every mode, bots and people, inside `dunkBlock`; 0 = always one hand at a dunk |
| `passFromShot` (Dribble and passing > Pass out of a shot), with `passArms` 0.62 (measured on overarm throwers, not chest passes) | 0, 1 | 1 (M130) | testing (M130); every mode, bots and people; 0 = a shot or finish once begun goes on |
| `passAlwaysMate` (Teammate > Your pass always goes to them) | 0, 1 | 1 (M175) | testing (M175); a person's passes only (pad or online friend), every mode; 0 = only within `passAssist` of the team-mate and 1.5 m or more away, else into space `passRange` ahead |
| `boardSolid` (Dunks and layups > Solid board, real take-off) | 0, 1 | 1 (M131) | testing (M131); 0 = a held ball and the arm pass through the backboard, and a dunk or layup goes straight at the rim from any run |
| `hoopBack` (Hoop and shot quality > Hoop stands back) | 0, 1 | 1 (M115) | testing (M115); 0 = the old pole and padded base over the end line, and bots walk round it |
| `brickByShot` (Hoop > Rim clank by the shot), with `brickLong` 6 m, `brickShort` 3 m, `brickMid` 0.5 (a feel value) | 0, 1 | 1 (M76) | testing (M76); sound only; 0 = every touch of the rim clanks |
| `brickMissOnly` (Hoop > Only misses clank), works with `brickByShot` | 0, 1 | 1 (M112) | testing (M112); sound only; 0 = as M76: a shot that drops in off the rim clanks too |
| `dunkCueTouch` (Hoop > Slam only on a touch) | 0, 1 | 1 (M133) | testing (M133); sound and shake only; 0 = a dunk slams at its release whatever it met, and again when its man gets the ball back |
| `pokeHand` (Defender > A poke is a hand on the ball) | 0, 1 | 1 (M155) | default (M155 Done, 22 Dec); every mode, bots and people; 0 = a dribble within `defPokeReach` of his middle for `defPokeTime` comes loose, no hand on it |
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
| `dunkJumpMaxYou` (Dunks and layups > You dunk as high as you can), same `dunkJumpShare` and `dunkJumpLeeway` as the bots' | 0, 1 | 1 (M176) | testing (M176); a person's dunk (pad or online friend); 0 = only as high as the dunk needs |
| `airKeep` (Player > Keep speed in the air) | 0, 1 | 1 (M63) | testing (M63); 0 = the air steers toward the stick's target at airControl, so letting go of the stick stops you mid-air |
| `fatigueOn` (Fatigue (M77) folder, every number a slider) | 0, 1 | 1 (M77) | testing (M77); 0 = no bar, no maximum, no penalties, bots unchanged (the regression equals the baseline) |
| Sandbox layer "Reach-aware feet" (`LY.reach`, `tools/anim-sandbox/`) | on, off | not in the game | testing (M22, stopped); off is the sandbox before M22 exactly |
| none (M141): the call-out over a shooter | - | - | no switch, a picture only: every shot of the game tells its call-out how it ended, and one whose shot was taken away goes at once |

## What ZBall is

A basketball game with a realistic feel (real ball, rim, body and reach numbers, FIBA sizes) shown arcade style (isometric
camera, stick-skeleton players). It runs in the browser: Three.js, Rapier physics, lil-gui, no build step. CJ (the owner,
GitHub `ZexAU`) plays mostly on PC with a PlayStation-style controller, sometimes on mobile (through GlosSI, so the browser may see an Xbox pad: no touchpad button; mark with L3 + R3, 24 Dec). Modes: Play (Quick Game, Practice),
Multiplayer (host-authoritative PeerJS, one friend, lobby up to 4 humans is not built), a bot game behind the main menu.
`CLAUDE.md` has the modes, the systems list and the working rules; `docs/design-principles.md` has the standing design rules.

## Run it

- Online: https://zexau.github.io/ZBall/ (GitHub Pages). **This is the only link CJ plays.** A push to `main` is live there straight away, before the review.
- The game before 18 Dec (the frozen `legacy` branch, M57): https://zexau.github.io/ZBall/legacy/ (LEGACY label). /test/ sends to the root;
  the motion sandbox is at /sandbox/ (and /test/sandbox/).
- Locally: `npm install`, then `npm run serve` and open http://localhost:8080. The launcher for Windows is `ZBall.cmd`
  (`docs/launcher.md`). Headless sim: `docs/headless-sim.md`.
- Checks: `npm run check` is the main gate (regression, menu, pose, reference, dribble, snapshot, limits and more).
  `npm run sim:test` for gameplay, physics or AI; `npm run check:online` for networking. The test tiers by change type are in
  `CLAUDE.md` "Testing".

## How deploys work

GitHub Pages deploys from `main` on every push (`.github/workflows/pages.yml`), plus a 30-minute schedule: main at the root, the
`legacy` branch at /legacy/, the sandbox at /sandbox/ and /test/sandbox/, and a /test/ page that sends to the root (M57). Work goes straight to
`main` once the quick checks pass (`CLAUDE.md` "Testing"); there are no pull requests for tasks.

## Branches

- `main`: the game, and all work (M57, 18 Dec: the Animation build became main, its /test/ settings became the defaults).
- `legacy`: main as it was at a8641cf (18 Dec 01:08), before M57. Never changed again; served at /legacy/.
- `Animation`: frozen at M57 (everything on it is in main). Do not commit to it; its README says so.
- `swarm`: all of the old repo ZBallSwarm (22 Dec): the build `all3`, every report and check; read its `SWARM.md`. Never merged into `main`.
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

Earlier "Now" versions: `mediator/HISTORY.md`, "STATE.md's earlier \"Now\" versions" (moved 21 Dec, word for word).
