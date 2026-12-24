# ZBall: context for every thread

**What to read first, by role.** The **Mediator**: this file, `mediator/SHARED.md` (skip the scripts), then `mediator/TASKS.md` and `docs/DECISIONS.md`. The **Agent**: this file, then `python3 mediator/task.py M<n>` with
its task's number: it prints both sets of rules (the shared ones and ZBall's own) and that one task, and the rest of `mediator/TASKS.md` is not needed; it searches `docs/DECISIONS.md` for its subject when it needs to. Research and the long checks of builds run on the branch `lab` (its `HANDBOOK.md`).
How to run it, deploy, the branches and CJ's working preferences are in `docs/STATE.md`. Read the spec for the area you touch (index at the bottom). Build to the whole picture,
not just the brief. Keep this file short: long detail belongs in `docs/`.

## What ZBall is

A basketball game: a **realistic feel** (real ball, rim, body and reach numbers) shown **arcade style** (isometric
camera, stick-skeleton players). Played in the browser (Three.js, Rapier physics, lil-gui, no build step).
CJ plays mostly on **PC with a controller** (PlayStation pad names; keyboard keys are admin and test tools), sometimes
on **mobile**. The only link he plays is **GitHub Pages** (https://zexau.github.io/ZBall/): **a push to `main` is live there straight away, before the review.**
Design rules that always hold: `docs/design-principles.md` (outcomes predictable, ball lost only by another player's
action, your input decides what you attempt, every feel value a slider, inputs respected).

## Modes, and what is valid in each

Everything starts from the main menu (`src/menu.js`). **`docs/menu-spec.md` and `docs/menu-spec-play.md` are the approved source of truth for
every menu** (approved by CJ, 14 Dec): where this list and the spec differ, the spec wins; update the spec in the same push as any
menu change (or say "no spec change" in the Results). Short version (pause menus: one skeleton, `menu-spec` 7.9 and 14.6; a chevron means "opens another screen"): Play (Quick Game, Practice) is offline only and never offers a
friend; there is no Watch Bots menu entry (a bot game plays behind the main menu, Select/Tab steps into it, watch settings live in the watch pause menu); online lives in Multiplayer; every slot (Blue 1/2, Red 1/2) is a row.
- **Free play:** sandbox, no rules; you, an optional teammate bot, an optional defender. Tuning sliders live here.
- **Versus bots:** **1v1** or **2v2** with the rules on (half or full court, score, shot clock, fouls). In 1v1 there is
  **no teammate**. In 2v2 you have **one teammate and two opponents**: always offer two opponent slots.
- **Watch bots:** bots on both sides, you spectate (watch speed option).
- **5v5 (first cut, M33, switch `fiveOn`, on by default):** Tools > Watch 5v5, or `node sim/cli.js --rules full --team-size 5`: ten
  bots, full court. Any of the ten can be passed to, handle, shoot and guard the ball (M90, `fiveFree`: which seat fills the off-ball and help
  roles is re-bound as play moves, `fiveMate`, src/five.js); the ball bounces off all ten and one man a team goes for a loose ball, whoever is soonest (M91, `fiveChaser`); a bot reads a pass once more as he lets go and keeps the ball if the lane has shut (M99, `fiveKeepsPass`); more room makes a pass better only as far as somebody could take it away (M149, `passRoom`, `passClear` in `bot.js`), so the ball is brought up the floor; defenders off the ball choose for themselves (M97, `fiveDefFree`, src/offdef.js) and go to any point on the floor, scored in points from facts (M105, `fiveDefOpen`; `node tools/offdef-check.js`); the overnight run can make bots try another choice than the favourite (M100, `explore`, 0 in play); every attacker without it goes where he wants, any point on the floor scored from facts (M98, `fiveOffFree`, src/offball.js). No menus, online or bug-log columns for 5v5 yet (`docs/headless-sim.md` "5v5, first cut").
- **Online multiplayer (built, 1 friend):** the host picks Teammate or Against you (red, 1v1) for the friend; the
  friend joins by room code or `?join=CODE`. The host's game is the real one; the guest sends pad input and sees
  snapshots. **Online options only exist in multiplayer**: show "online friend" for a slot only when hosting or in a
  lobby, never in plain offline modes.
- **Lobby (upcoming, not built):** up to **4 humans** across both teams, **bots fill** the empty slots, host owns
  settings. Design menus, netcode and slot logic so a slot is "human, bot or empty" rather than "you + one friend".
- **Guest lockout:** a guest has no tuning panel, game menu, mouse throws or admin keys; only the host changes
  settings. Any new setting or admin tool must respect this (and must never hard-lock the other side out in play).

## Key systems (one line each, with where)

- **The loop and input** (`loop.js`, `control.js`, `input.js`): physics runs 120 steps a second whatever the screen draws; everybody's controls (pad, keys, online friend, bots) are read before each step (`playSteps`, M124, `inputPerStep`; `dirSteps` while watching bots), a press waits until a step has read it (`padKeep`, `padTake`). Nothing that decides play may run once a drawn picture or on the wall clock; `node tools/frame-rate.js` counts it at six screen speeds.
- **Physics and ball** (`src/physics.js`, `ball.js`, `hoop.js`, `tuning.js`): Rapier, real FIBA numbers (`docs/ball-physics.md`);
  every value is a slider in `tuning.js`. The hoop's base stands behind the wall, with only an arm over the floor (M115, `hoopBack`, `hoopSupport` in `hoop.js`; `node tools/hoop-touch.js` counts what touches it).
- **Players and builds** (`src/players.js`, `player.js`, `ratings.js`): each player keeps their own body and colour all game. A seat plays what its box on the setup screen says and only CJ's own edit writes to a saved player (M144): read a man's values from his kit (`ownOff`, `ownDef`, `LENT` in `rules.js` for yours and the panel's defender), never from `P`, which holds whoever is on the ball. A change of role (who is on the ball, guards it, helps) changes nothing about how he moves (M107, `roleSpeedKeep`, `roleEnter`; `node tools/role-speed.js` counts it).
  Ratings 0 to 99 in five categories; a build's **overall** is the sum of rating prices against a soft **cap of 99**
  (`docs/rating-budget.md`). Presets: balanced, sharpshooter, slasher, big, unicorn (over the cap on purpose). **Real limits** (`limits.js`, generated by `tools/gen-limits.js` from `data/reference/`; `docs/physical-limits.md`): ratings are absolute, 99 speed, vertical, quickness (lane agility) and strength (bench reps) are the best any body can be, and height only caps how high they can go (`ratingCeiling`; strength 99 only at 1.95 to 2.05 m); `npm run check:limits`.
- **Keyframed moves** (`moves.js`, used by `finishing.js`): a move is Hermite tracks plus named marks, built from a plan so anything can ask "where is the hand/ball at t, when is the release". Dunk and layup (`dunkMove`, `layupMove`, `finishTimeline(pd)`), the jump-shot gather (`shotMove`, `shotTimeline`) and the raised block arm (`armRaiseTip`) use it; other moves adopt it later (`docs/movement-animation.md`).
- **Motion-capture pipeline** (`tools/mocap/`, `src/shotref.js` (generated), `src/shotpose.js`, `docs/mocap-pipeline.md`): the jump shot in the air is posed from a CMU capture retargeted onto our skeleton, and `npm run check:shotref` compares every drawn joint to it by RMS and max error (numbers, not pictures), in the viewer and in live games (the shot is worked out for the drawn body, any height and wingspan, M157, `AP.shotBody`, `src/shotraw.js`; `tools/mocap/shot-live.js`, on the body CJ plays, M156; `shot-arm.js`, 48 bodies and hands: dribbled first, on the move, both hands, several builds; ball leaves the shooting hand, no step in the handoff, no arm spikes after the release). Every primary jump shot uses `P.shootHand` (default right), not the dribbling hand. New moves (layup, dunk, gait, pivot) follow the same steps; every deviation from the capture is a listed correction.
- **Realistic movement** (`movereal.js`, T36, `docs/research/movement-realism.md`): Movement setting, Realistic (default) or Arcade (the old instant movement, unchanged). Realistic: braking limited (`realDecel`), curves by grip, and a sharp change of direction at speed is braking steps then a plant foot for a measured contact time by angle; quickness scales it around a 75 body; the player and the defender (the teammate and help defender later); logged (MOVE) and in the bug log (`mv`, `plantT`); `node tools/move-drill.js` measures stops and cuts. Starts and facing turns are not yet realistic.
- **The man of Trial A6** (M178, M202, `newMan` 0, only with `?man=new`; `src/newman/`, `docs/movement-animation.md` last section): in that visit's Practice his recordings lead the body and the ball (`nmLead`, `nmBall`), the game's own animation does shots, finishes, jumps and L2 with the ball, drawn once a physics step (`nmPose`); the meter counts from the tilt wherever the ball is (`NM.ask`, `nmShoot`), the camera keeps him and the rim in (`nmFrame`); his state is all in `NM`; `node tools/newman-check.js same|hand|make|green|knock`, `node tools/newman-page.js [replay|view]`.
- **Movement, stance, dribble, pivot** (`stance.js`, `dribble.js`, `handling.js`, `pivot.js`, `anim.js`, `skeleton.js`). With rules on a caught ball has a pivot foot too (same code as a picked-up dribble): a stick push (or R2 with a move) starts the dribble, a light touch only pivots, no button is needed (`docs/rules.md`).
- **Dribble hand** (`playerHandPos` in `handling.js`, tuning `dribbleRelease`, `dribbleArmMax`): animation only (the ball anchors are unchanged except the crossover's carry and catch points, below). The hand follows the ball down to a share of the player's own height and tucks in so the elbow stays bent; `npm run check:dribblescale` measures it across heights and wingspans (`npm run sheet:dribblescale` draws it). The hand that takes the ball on a hand change is its own hand (`recvHand`): it starts for its catch point when the move is called and is there at the push; catch and carry points come from CMU subject 06 (`docs/crossover-hand.md`); `npm run check:crossover` (live, 60 crossovers vs the capture), `npm run sheet:crossover`.
- **Shooting and finishing** (`shooting.js`, `shotmodel.js`, `finishing.js`, `scoring.js`): meter green depends on hold time only. A finish starts with a **gather** (`stepFinishGather`: ball secured, hips sink, plant brakes, `data/reference/dunk-approach.json`; two running strides as long as his legs and speed make them, M147, `finStride`, `finStrideTime`, `node tools/stride-press.js`; its last two steps are planned back from the take-off, `gatherSteps`, `animPGGatherPlan` in `anim.js`; `npm run check:gather` follows the drawn pelvis and feet through it, `npm run sheet:gather` draws it). A dunk takes off from a **window** set by reach, vertical and speed (`dunkWindow`, T13): a bot and, since M176, a person go up as high as they can, as long as the dunk still works from there (`dunkJumpMax`, M66; `dunkJumpMaxYou`, M176), and coming in from outside it leaves at the far edge and dunks on the way down (`docs/dunk-design.md`). The take-off keeps the way he is going, as far as one plant foot can turn and slow him, and the board is solid to a held ball and the arm (M131, `boardSolid`; `node tools/glass-check.js`). A defender's hand that meets the ball in the dunker's hand stops the dunk when it has more behind it, no dice (M128, `dunkBlock`, `dunkHands` in `defender.js`, `dunkTouch` in `finishing.js`; `node tools/dunk-block.js`). The hand goes up over the head, then out over the rim (`dunkMove`); `npm run check:dunk` sweeps approaches and bodies and checks the ball path and the window numerically.
- **A person's pass** (M175, `passAlwaysMate`, `yourPass` in `teammate.js`, `requestPass` in `passing.js`): Square, bounce and lob always go to the team-mate, whatever the stick says; with none on the floor nothing is thrown. A bot's pass is not touched; `node tools/square-mate.js`.
- **A shot into a pass** (M130, `passFromShot`; `handling.js` `shotPassAsk`, `bot.js` `lookAgain`): from the gather to the release Square throws it to the team-mate at the arms' own speed; a bot weighs it again on the way up; `node tools/shot-pass.js` stages it.
- **Fatigue** (`fatigue.js`, M77, switch `fatigueOn`, `docs/research/fatigue.md`): every player has a fast bar (sprints, launches, moves, jumps, contact drain it; easing off refills it in seconds, M79); only a sprint by choice drains at the sprint rate (R2, or a bot's sprint; help, off-ball and 5v5 extra bots jog unless they choose to sprint, M79) and a maximum that loses a step when deep drains are stacked back to back (a sprint launched from under the deep mark counts as one) and comes back slowly; below half a bar (read against full) speed, acceleration, jump and jump shots fall; bots ration sprints by IQ and drive at a tired man; the bar is drawn under each player, in the bug log (`fatS`, `fatC`) and in the online snapshot; `node tools/fatigue-case.js` scripts CJ's case.
- **Reach and contact** (`reach.js`, `contact.js`, `defender.js`, `pdefense.js`): shared reach state for rebounds, pokes, blocks;
  weight and strength decide pushes, box-outs, post-ups, for every body on the floor (M92, `contactAll`). Any bot in 2v2 and 5v5 can jump: for a loose ball, at a shot, at a finish (M127, `jumpAll`, `src/help.js`; `node tools/jump-count.js`). Any defender can contest, block and poke, whoever he guards (M126, `handsAll`, `HANDS` in `defender.js`; `node tools/hands-check.js`). A dribble is poked away only by a hand that goes to the ball and gets there, from where it is, at a hand's speed, by what he saw his reaction ago (M155, `pokeHand`, `stepPokeHand` in `defender.js`; `node tools/poke-hand.js`).
- **L2 on defence** (M193, M195, `defHelp`, `defLockStep`, `defSettleStep` in `defender.js`): a person guarding the ball who holds L2 brakes in time to stand in front of his man, and harder; the stick let go he brakes once and stands (`defSettle`), drawn lower (`defLow`, `anim.js`); `node tools/l2-stop.js`.
- **Bots and IQ** (`bot.js`, `botiq.js`, `intercept.js` (loose-ball look-ahead: predicted ball path and earliest intercept; `icIntercept` is reusable), `botprofiles.js`, `teammate.js`): weighted decisions; basketball IQ (22 components, incl. block read: shot selection asks the block model whether this defender would block it; `docs/iq-spec.md`) Rookie to Hall of
  Fame sets difficulty; tendencies tuned from sim games (`docs/bot-tuning.md`). A bot defender reaches for a dribble that is out on its side (`reachIn`, `botSteal*` sliders): that is where bot steals come from. A bot that gets the ball needs a moment (M129, `botCatchSee`, `NEWS` and `seeBall` in `bot.js`): its reaction plus its decision time since the ball set off to it, a pass from the passer's wind-up; that time runs while the ball flies, and where it is over the catch is the start of what it does (M145, `botFlightThink`; a pass not under `botPassHands` after the catch); till then it runs on, brakes before a line, or squares up to the rim; `node tools/catch-still.js` counts who stands still. A restart that places everybody (a check ball) is news to the bot with the ball as well (M183, `placeSee`, `newsPlaced`; `node tools/check-ball-case.js`). While he looks he squares up where he stands, no step (M187, `lookStill`). A bot who takes up a new job (guards the ball, or has it) knows of his man what he could have seen of him his reaction ago (M179, `freshEyes`, `floorPast`, `looksAt`; `node tools/catch-why.js --guard`), and comes to his place no faster than he can still stop, against how it moves with his man (M189, `guardArrive`, `guardArrives`). A dribble ends only on a touch or by choice: the ball bounces off a defender's body and he keeps it if a hand can get there (M153, `dribbleTouch`, `src/dribble.js`; `node tools/dribble-touch.js`); once it is loose, whoever's hand gets to it first has it, the man who lost it too (M158, `looseHands`; `node tools/loose-hands.js`). Before he starts one a bot looks whether the ball would meet his guard (M102, `dribbleRoom`, `bounceDies`, `roomy`; `node tools/dribble-room.js`); while he dribbles he asks it again at every push, about every man near, and weighs his ways by what each leaves him (M159, `dribbleAway`, `away`, `aheadOf`; `node tools/dribble-away.js`). A bot a pass is coming to goes to it (M146, `meetPass`, `meetPlan` in `teammate.js`): runs on, steps to meet it, hops into his shot, or stays with his feet set (M161), whichever is worth most in points; a man running at a shooter is read where he can really be at the release, braking as a body must (M161, `catchShoot`, `botNearAt`; `node tools/catch-shoot.js`), every man who can be on him, as late as he sees them, counted once in the contest and block (M172, `catchShootAll`, `botManAt`); the passer throws to that same plan; `node tools/meet-check.js`, `tools/meet-sheet.js` (strips). When the ball changes hands every man's drawn hands go to it from where they are (M160, `catchArms`, `skelCarry`, `skelTake` in `skeleton.js`; `node tools/catch-arms.js`). The man a pass is for puts his hands out toward where it will reach him 0.2 s after the passer begins (M169, `catchHandsOut`, `skelOut`; `node tools/catch-arms.js --pass`).
- **Rules** (`rules.js`, `fouls.js`): possessions, shot clock, fouls, pivot/travel, dead ball, out of bounds. Runs inside the
  physics step so browser and headless sim play identically.
- **Online** (`net.js`, `docs/online.md`): PeerJS/WebRTC, host-authoritative. Anything that changes game state must be
  in the snapshot or the host's settings, or the guest will desync. Test with `npm run check:online`; `npm run check:snapshot` (part of `npm run check`) draws guest frames from host snapshots mid-shot, dunk and pivot with no browser, so it catches a state the guest cannot draw in every change.
- **Stats** (`stats.js`, `statsdash.js`, `docs/stats.md`): every game is recorded; `stats.js` only reads the game (no
  `Math.random`, no `log`). A new stat goes in the record plus a line in `MEASURES` in `statsdash.js`; a new tool that plays
  games saves them with `tools/stats/store.js`.
- **Bug log** (`buglog.js`, `docs/bug-log.md`): records the last 120 s always, as one replayable file (every input, positions, ball, events, anomaly summary): `node tools/buglog.js FILE`, `--replay` plays it again in headless Chromium (every foot included). Ask, don't guess (below). A new top-level variable needs `node tools/gen-bugroots.js`.
- **Menus and UI** (`menu.js`, `gallery.js` (My Player gallery, Play Now list), `menurules.js`, `ui.js`, `panel.js`, `help.js`, `input.js`): one menu flow for pad and keyboard (and, for phone testing, a touch layout in `input.js`, `touchControls` Off / Auto, M28; `node tools/touch-test.js`).
  Who is in a game is four seats (Blue 1, Blue 2, Red 1, Red 2) in `menurules.js`, with a validity table; no loose teammate/opponent
  fields. Friend and Open exist only in an online lobby. `npm run check:menu` guards it (part of `npm run check`).
- **Director's camera** (`dircam.js`, M110, `directorCam`): while a person watches bots the pad, mouse and keys fly a camera of its own, freeze, step and slow the game. It never writes `camYaw`, `camMode` or `P`, and the bots are asked before every physics step (`dirSteps`), so the picture cannot change the game; `node tools/director-check.js` proves it (difference 0, with a judge that must fail).
- **Animation viewer** (`animview.js`, Tools > Animations): scripted-bot demos of every move, with cameras, slow motion and a debug readout (phase, time, game log). A scenario stages what it needs with `avStart(spot, {rules, mate, mateBall, def})`: rules on, the teammate bot, the defender bot. A move is a generator; `animViewRegister({id, group, label, note, run})` lists a new one, and dribble moves come from `MOVES` by themselves.
  **Animation changes** (anything in `anim.js`, `skeleton.js`, `moves.js`, `finishing.js` poses, or the viewer) must pass `npm run check:pose` (every entry, every frame, 3 loops with restarts: hips not on the floor, nothing through the floor, bones keep their length; generic rules only, never style rules) and must also be **looked at**: run `npm run sheet`, open the contact sheets it writes, and attach them to the report.
- **Motion sandbox** (`tools/anim-sandbox/`, T30): the lab for the planted-foot body motion (one physics-tested body, its own harness); Gait > Planted draws every player as the sandbox's character (skinned low-poly body and proportions, `src/charrig.js`, `src/sbody.js`) on the planted foot model in `anim.js`, beside the classic default (`docs/movement-animation.md`, `tools/anim-sandbox/CLAUDE.md`); `ZBALL_GAIT=planted` runs any tool on it.
- **Dribble moves demo** (`demo/dribble/`, `docs/dribble-demo.md`): standalone prototype, not in the game. Ball-first model (solved flights, hand carried on the ball), IK body with a PD momentum layer; `npm run check:dribble`, `npm run sheet:dribble`. Reference targets in `data/reference/dribble-*.json`.
- **Headless sim and tools** (`tools/`, `docs/headless-sim.md`): the same game in Node, used for checks, tuning and stats. The fast court (`tools/court/`) is a separate, simpler game for learning (men jump, the ball flies and hands decide it, M138, `height.py`; a shot begun can end as a pass, M150): after a change to it or to play, `python tools/court/mirror.py <a night's folder>` (M137) plays the same real moments in both and says, a line a mechanic, where it is wrong; `--check` tests the mirror itself.

## Working rules

- **How we work (16 Dec, evening): two chats.** The **Mediator** (project "ZBall Mediator") writes the tasks in
  `mediator/TASKS.md` and owns whether they pass; the **Agent** (project "ZBall Agent") builds them. They never talk directly:
  everything passes through the repo. The rules all of CJ's projects share are in `mediator/SHARED.md` (only the console's chat writes it); ZBall's own and the section owners are at the top of `mediator/TASKS.md`. The Agent
  builds only what a task's Spec says, writes evidence under Results, never sets Done, and suggests rather than decides (its
  proposals go to the Mediator under Results or in the proposals list of `docs/STATE.md` "Now"); the Mediator checks the evidence
  and uses the build like a player, the director's checker runs the long tests on `lab` (shared rule "Agent, then you, then the check"), and the Mediator tells CJ what he should expect; he may play work that is pushed and not yet Done ("Testing" below). a task closes on that evidence, not on his playing it; what CJ turns down in his game, however late, opens a new task (Mediator rule 23). Each chat starts cold
  (what to read: the top of this file). Nothing important
  lives in chat memory; it is written down the same turn. No new documents: a finding goes into an existing file.
  Questions only CJ can answer are asked in chat and recorded in `docs/DECISIONS.md` the same turn. All work goes on `main`
  (M57, 18 Dec: the Animation build became main; `Animation` is frozen, `legacy` is the game before that, at /legacy/): commit and
  push straight to it, with no pull request, not in CJ's local folder. Every push is a restore point, and **live on CJ's link straight away, before the review**. In `docs/STATE.md` "Now" an Agent writes only its own task's bullet; the commit with the verdict takes it out. Nobody rewrites "Now".
- **Talking to CJ.** Pull, then re-read the Status and CJ lines of `mediator/TASKS.md` and `docs/STATE.md` "Now" before telling CJ the state; never answer from chat
  memory. Plain words: questions are non-technical, lay out the options with a recommendation, and are written as if he
  has been away for days. When the Agent sets a task to Ready for review, it tells CJ in one line ("M3 is ready for the
  Mediator's review") and makes no claim about what he will see: that is the Mediator's, after its check. All of ZBall's
  state lives in the repo: no handoff or state copies in the claude.ai projects' files (at most a one-line pointer).
- **Switches.** Every new system or behaviour change goes behind its own setting (`src/tuning.js`, in the tuning panel), **on
  by default** (M57: one build, no /test/ list; CJ plays it on the main link). With the switch off, the regression run (`node
  tools/regression.js`) must equal the baseline exactly, shown in the Results; then the baseline is re-recorded with it on, the reason in the commit. Each switch is listed in the switch register
  (`docs/STATE.md`) with its status (testing, default, retired); once a new path is the default and stable, the old path
  is deleted and the switch retired, so defaults stay manageable (test the defaults, plus each switch on alone).
- **Diagnose before building, one change at a time.** Measure where a problem actually fails (from CJ's real play: his bug
  logs replayed) before proposing a fix; measure the spread between identical runs before claiming a difference. Don't go
  quiet: tell CJ within about 30 minutes when something runs long, and push what works.
- **Inputs are respected (principle 9):** prefer physical, visible counters (position, reach, timing) to hidden
  probability overrides. Each side keeps real options; no tool hard-locks the other side out. Assists bend an input
  a little, never replace it, never make a body faster or higher than it is, and have a slider that can be 0.
- **Keep the docs true:** when a change alters how the game works, update this file and the relevant spec in the same push.
- **The board:** backlog items, ponders and "not built yet" notes are GitHub issues with status labels
  (`ponder`, `backlog`, `in progress`, `on hold`). Index: issue #82. Follow `CONTRIBUTING.md`: search
  before filing, file every new ponder or follow-up as an issue, move what you start to `in progress`,
  and close it from the commit with `Closes #N`.
- **Glitches: ask for a bug log, don't guess (docs/bug-log.md).** For a glitch you can't reproduce, ask CJ to mark it
  (touchpad click, L3 + R3, or N) and send the file from Export bug log (game menu, online panel or Shift+N; online, from
  both players), then read it with `node tools/buglog.js FILE`. If the file lacks what you need, add a column rather than guess.

## Testing (CJ's rule, to keep turnaround fast)

- **Push early (CJ, 19 Dec):** quick checks first, about 5 minutes of running in all (the regression off and on, `npm run check` once, a game or two, stills), then push so CJ can look. Longer tests (many seeds, before-and-after tables,
  every size, whole games, `calibrate -- --verify`) come after the push and are the director's checker's (the Mediator puts the job up once he has used the build). An overnight run only takes changes to play whose check is answered.

- **UI, menus, HUD, layout, text, colours, settings** (things CJ can check by eye): `npm run check` plus at most one quick
  pass of the changed screen. Skip bot sims and the two-tab online test; push and let CJ test.
- **Gameplay, physics or AI:** the regression with the switch off, `npm run check` once, and what the "Passes if" needs (shared rule "Prove only what Passes if needs").
- **Networking or online code:** also `npm run check:online`.
- **Docs-only:** no sims or tests.
- Work goes straight to `main` once the quick checks pass: no pull request, no asking CJ. It is live on his link at once.

## Spec and doc index

- `docs/STATE.md`: the State file: "Now" (one bullet for each task that waits for its review), the switch register, and the cold-start record (run, deploy, branches, CJ's preferences).
- `README.md`: controls, menus, ratings, how everything plays today (long).
- `docs/PROJECT-INSTRUCTIONS.md`: the instructions of CJ's ZBall projects, word for word; if one changes, it changes there too.
- `CONTRIBUTING.md`: the board and the checks before a push.
- `docs/menu-spec.md`: the menu flow, screens and what each mode offers (approved; with `docs/menu-spec-play.md` for the Play flow and `docs/menu-spec-players.md` for the My Player gallery).
- `docs/design-principles.md`: the standing design rules.
- `mediator/TASKS.md`: the work queue between the Mediator and the Agent (section owners and rules at its top); `mediator/TASKS-archive.md`: finished tasks and all tasks from before 16 Dec evening; `docs/asked-for.md`: CJ's requests, the plans, parked tasks (the Mediator's).
- `docs/DECISIONS.md`: CJ's current answer to each question; read it before asking him anything.
- `docs/dunk-design.md`: the dunk rework (CJ 15 Dec): decide at take-off, take-off window (T13, built), hand in the air, blocks by contact (T24, T25, drafts).
- `docs/rules.md`: possessions, fouls, pivot, dead ball.
- `docs/online.md`: online play, netcode, guest limits.
- `docs/ball-physics.md`, `reach.md`, `contact.md`: ball numbers, reaching for the ball, body pushes.
- `docs/stance-and-movement.md`, `movement-animation.md`: stance, slides, animation rig.
- `docs/shooting-stats.md`: shot model and measured make rates.
- `docs/rating-budget.md`: how rating prices were set.
- `docs/physical-limits.md`: real body and athletic limits by height (combine data, envelopes, dunk feasibility); speed, vertical, quickness and strength ceilings built (section 4b, brief 4), the rest is proposal. Data in `data/reference/physical-limits.json`, `node tools/physical-limits.js`.
- `docs/ai-architecture.md`, `bot-iq.md`, `bot-tuning.md`: bots, IQ, learned tendencies.
- `docs/review-lessons.md`: what CJ sent back and the check that stops it; add a row per rejection, read it before reporting (the Mediator: before writing a task). "Checks" at its end: what the Checker found, and the answers.
- `data/reference/README.md`: sourced reference trajectories (no number without a source id); `npm run check:traj` plays a move against them, `npm run traj:why` explains a deviation.
- `docs/tooling-review.md`: ranked recommendations on checks, reference data and process (items 1, 3, 4 built; the rest CJ picks).
- `docs/research/foot-skate.md`: why planted feet slide (gait in play, gather), measured against motion capture; `npm run check:footskate`, `sheet:footskate`; what M109 (`swingClear`) and M68 (`gatherSteps`, the gather's two planned steps) fixed.
- `docs/research/movement-realism.md`: T36, sourced real movement numbers (starts, stops, plant times by cut angle, 505, shuffle) and the proposed Realistic movement model (Arcade keeps today's values); proposal, not built.
- `docs/stats.md`, `bug-log.md`, `headless-sim.md`, `launcher.md`: stats dashboard, bug log, Node sim, Windows launcher.
