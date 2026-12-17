# Tasks: the work queue between the Mediator and the Agent

ZBall runs as two chats (since 16 Dec 2026): the **Mediator** writes tasks and owns whether they pass; the **Agent** builds.
They never talk directly: everything passes through this file and the repo. CJ owns the game, decides what is wanted and
judges by playing. Rules for both: `CLAUDE.md` "How we work". This file lives on `main` only (never edit it on another
branch: two chats writing it on different branches would conflict). Finished tasks move to `mediator/TASKS-archive.md`.

## Section owners (neither edits the other's sections)

| Section | Written by |
|---|---|
| Title, Why, Spec, Switch, Pass lines, Reading rule, Expected in CJ's game | Mediator |
| Status: Open, Done, Not done | Mediator |
| Status: In progress, Ready for review | Agent |
| Results | Agent (corrections stay visible beside the wrong text) |
| Verdict | Mediator: Done or Not done, per Pass line, with reasons |
| CJ's game | Mediator, after CJ plays it |

## The Mediator's rules

1. Write every task in the Mediator chat, after reading `docs/DECISIONS.md` and this file's history. **Why** quotes CJ's own
   words with the date. A Spec that cannot be traced to his words or a recorded decision is not ready.
2. One problem per task, ending in something CJ can try within hours or in a number that decides a question. Diagnose before
   building: a new problem starts with a task that measures where it fails, from CJ's real play (bug logs, `tools/buglog.js`).
3. **Pass lines** are checkable (a count, a limit, a yes/no from a log, a number, a named file or a contact sheet) and judged
   against a reference CJ has approved (movement and animation: the motion sandbox, `tools/anim-sandbox/`, side by side;
   real-world values: sourced data in `data/reference/`), never against numbers the Agent picks. Settle ambiguous wording first.
4. **No contradictions**: before handing a task over, check that the Pass lines can all be met together ("keep X exactly" against a
   line that X already fails); measure the baseline first when unsure (M10).
   **Reading rule**, written before the results exist: the noise margin (the measured spread between identical runs, which a
   claimed difference must exceed) and a stop condition ("if this fails, stop and do X instead").
5. **Switch**: what the new behaviour goes behind (`CLAUDE.md` "Switches"), and that the regression run with it off must equal
   the baseline exactly.
6. **Expected in CJ's game**: what he should see, written before he plays.
7. **Check the evidence itself**, not the Agent's summary: the commits' diff (and the files changed against the Agent's list),
   the checks re-run, the logs and numbers, the film or contact sheets. A comparison tool is trusted only after it shows zero
   against itself and fails on a known-bad case.
8. **Verdict**: Done or Not done, with reasons per Pass line. A fix is a new task, not new rounds inside the old one. Only Done
   work goes to CJ. When his game disagrees with the expectation, record it under the task and in `docs/review-lessons.md`, and
   fix the Pass lines, not only the code.
9. **Nothing CJ asks for is lost.** Every request he makes goes under "Asked for, not yet a task" (below) the same turn, in
   his words with the date. It leaves that list only by becoming a task (its number noted) or by CJ dropping it.
10. **Feel check before a feel task.** Before a task about feel (movement, animation, anything CJ judges with the controller)
   goes to the Agent, the Mediator tells CJ in one plain sentence what the Pass lines measure; he confirms or corrects it.
11. **Two misses, then outsiders.** If the same problem is Not done twice, or CJ rejects it twice, there is no third build.
   The Mediator writes a blind review brief under the task: the logic stated as a claim to test, the raw evidence (numbers,
   film, the reference) and its concerns, with no conclusion and nothing the reviewers cannot see. CJ gives it to two fresh
   chats with no other context or files: one argues for the logic, the other against. The Mediator records both answers
   under the task, and the next task is built on what they agree on. [CJ, 16 Dec: "one chat argues for it, the other argues
   against it, and we look further into what they agree on"]
12. **Every task has a size** (a time budget, written by the Mediator), set from a count of the work first (M4: 2,540 literals do
   not fit 2 hours).
13. **Test builds default on.** A new switch is on by default in the sandbox and on /test/ from its first push, finished or not, so CJ
   can test it; only `main` keeps it off. A task that stops does not switch its work off there. (CJ, 16 Dec: "why is it default off? i
   mentioned it should default on for testing purposes".)

## The Agent's rules

1. Build only what the Spec says. If it is unclear, wrong, or rests on data that may not exist, or cannot be traced to CJ's
   words or a recorded decision: write that under Results, ask, and stop.
2. **Results are evidence**: every file changed and the commits; the commands run and their raw numbers, before and after;
   the regression result with the switch off; what was not done, could not be checked, or is still wrong.
3. Never edit the Mediator's sections. Never set Done or Not done. Set In progress when starting, Ready for review when finished.
4. Report failures plainly, the first time; correct mistakes in Results with the wrong text left visible.
5. Write Results here on `main` (a small commit straight to this file), whatever branch the code is on.
6. A finding that needs more work goes under Results as a proposed follow-up; the Mediator decides whether it becomes a task.
7. **The Agent suggests, it does not decide.** Proposals (new tasks, rules, process, which reference to judge by) reach the
   Mediator through these channels only: under a task's Results, or as a bullet in the proposals list of `docs/STATE.md`
   "Now" (each Agent chat edits only its own bullets). The Agent records only CJ's own answers in `docs/DECISIONS.md`.
8. **Keep to the size.** When a task runs well past its size, or about 30 minutes go by with no progress, stop: push what
   works, write under Results where it is stuck, set Ready for review and tell CJ.

## Rules for both

- Re-read `docs/STATE.md` "Now" (and this file) before telling CJ the state or the next step; never answer from chat memory.
- Talk to CJ in plain words: non-technical questions, the options laid out with a recommendation, written as if he has been
  away for days.
- When the Agent sets Ready for review, it tells CJ in one line ("M3 is ready for the Mediator's review"), with no claim
  about what he will see. The Mediator tells him what to expect, after its own check.
- All state lives in the repo: no handoff or state copies in the claude.ai projects' files (at most a one-line pointer).

## Task template (the Mediator copies it)

```
## M<n>: <title>
Status: Open        Issue: #<n>        Opened: <date>        Branch: Animation | main        Size: <time budget>
Why: CJ, <date>: "<his words>"
Spec: <what to build or measure; what must not change>
Switch: <setting, default off on main; /test/ on or off>; regression with it off equals the baseline.
Pass lines:
1. ...
Reading rule: noise margin <measured how>; stop condition <...>.
Expected in CJ's game: <what he should see>
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -
```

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

## Plan: the game's numbers, measured in the game itself (Mediator, 17 Dec; replaces the first version of this plan)

CJ, 17 Dec 11:35: "I want to prepare our game first, and ideally replicate what the Sim is doing in our headless, rather than making two
separate programs run identically. The current Sim data is essential a proof of concept and shouldn't shape our decisions yet. If you and
the game mode chat can work together today to ensure the overnight run tonight is faithful to the current live state of our game, and
automatically update as we do our game, that's the goal." Earlier: "i really wnat the data to matter for our game, whether it be the game
itself, or the best way to handle player growth"; "im worried that the things we draw from the simulator though wont be able to be matched
in game".

**What it means.** One program: the overnight run plays ZBall's own headless sim (`sim/`, the same code and rules step as the browser),
never a copy of its logic. The Paper League's method comes across (random builds, a pool runner, value per player, a price per rating
with its noise: `paperleague/pool.js`, `analyze.js`) as tools in `tools/`; its dice engine does not. Faithful means the build CJ plays:
the `/test/` build (`Animation` with the switches `pages.yml` turns on at deploy). Updates by itself means the run starts from the branch's
newest commit, reads the same switch list the deploy uses, and stamps every record with the commit and the settings, so nights on
different builds are never mixed. The Paper League's numbers do not shape decisions (CJ). The transfer check (old phase 2) is no longer
needed: there is no second engine to agree with.

**Speed** (Mediator, 17 Dec): 4 ten-minute 1v1 rules games in 30 s on 2 threads in the cloud workspace (127x real time, 64x a thread).
CJ's PC (Ryzen 7900X, 23 threads, `paperleague/README.md` overnight run 1): about 15,000 games an hour, 100,000 to 150,000 a night.
Enough for about 2,000 random builds at 50 or more games each, 1v1. Not millions: the run is sized to the noise, not to a target count.

**Order** (rewritten 17 Dec 11:43; CJ: "Then we pause and break it down into smaller steps. Today we implement 5v5, work on things as
we go, and we need to find a way to speed up the sim"):
1. Today, side by side: M31 (what in the game assumes two players a side, counted, then 5v5 in small steps) and M32 (where a headless
   game's time goes, then speed-ups that leave every result identical).
2. The game's flaws as we go, each measured first: fouls (the headless runs used `foulsOn: true`, CJ plays with fouls off), steals
   (body capsule, M13's `ownCapsule`, on only in /test/), short shots (release timing and the rim) (A16, CJ 17 Dec).
3. M29 (the two shot counts) before anything reads attempts from the records.
4. M30, the overnight runner, once 5v5 and the speed-ups exist; it plays with CJ's settings (fouls off) and the /test/ switch list.
5. Player growth and seasons in the headless game later.
**The game-mode chat's part** (CJ, 17 Dec 11:35: "you and the game mode chat can work together today"): through the repo, as with the
Agent. It writes in its own folder what its analysis needs from a game record and which of its tools come across; it reviews the ported
analysis there. The Agent builds in `tools/`; nothing in `src/` or `tools/` loads `docs/research/gamemodes/`.

## Research briefs for Claude Duet (Mediator)

Written by the Mediator; CJ hands each to Claude Duet; the result comes back to the repo as
`docs/handoff-assets/research-briefs/` (committed by the Agent as part of a task). Full text at the end of this file.
Two numbering series exist: the game's briefs 1 to 5 (`docs/handoff-assets/research-briefs/research-briefs.md`) and the
sandbox's motion briefs 1 to 8 (results in `tools/anim-sandbox/zball-research-all-briefs.md` on `Animation`; motion brief 2 is
`brief-2-result.md`). New movement briefs continue the motion series. The Mediator reads every existing result before writing one.

| Brief | Question | Feeds | State |
|---|---|---|---|
| Motion 9 | Stopping to stand still, stopping to go again, small adjustments that are not a stop | Plan phase 1 (stop into idle, stop into launch, small shifts) | Result back 16 Dec: CJ's Claude Doc https://claude.ai/artifact/WRk4oPkDE9ZUxq3KdMctqA (Mediator read it: answers every section, sources per row, estimates marked, gaps listed). To commit in M2 |
| Motion 10 | How sports games read what the player wants from a stick (release, reversal, adjustment, commitment, latency) | Plan phase 1 (intent) | Result back 16 Dec: CJ's Claude Doc https://claude.ai/artifact/N9BKwghWA68vHGrTKn6gsq (Mediator read it: as above; its stick thresholds come from non-sports games and are marked as playtest values). To commit in M2 |
| Motion 11 | Motion-capture recordings of stops, cuts, starts and footwork (licences, clip ids) | Side-by-side checks against real motion | Result back 16 Dec: CJ's Claude Doc https://claude.ai/artifact/4vS6c3L9e1Vev8Xzot413B (Mediator read it: CMU and ACCAD usable in a commercial game, AMASS and LaFAN1 not; top clips per movement; no approach speeds or heights in any source). To commit in M2 |

## Asked for, not yet a task (Mediator)

CJ's requests, in his words, until each becomes a task or he drops it. Older history is in `mediator/TASKS-archive.md`.

| Asked | CJ's words | State |
|---|---|---|
| 16 Dec | Realistic movement: "the actual game needs to follow realism, with hard stops and as a result, slightly delayed input feel, like 2K". Step 1 rejected: "correct concept, wildly misses the feel mark" | First job (CJ, 16 Dec). Mediator is asking CJ his specific concerns while he plays; tasks follow from them. Target: the sandbox |
| 16 Dec, 18:57 | Reversing (playing /test/, Realistic movement): "the character slows down until zero, then spins, then runs the other way like normal. it's missing the launch from the sandbox entirely" | Movement concern 1 of 4; "Plan: movement" above |
| 16 Dec, 18:57 | Starting: speed "about right, minor interpretation based on stats i'd say. he does push off but only in the literal definition. his entire body remains stiff, one leg pushes, then the run starts, so that part needs major work" | Movement concern 2 of 4 |
| 16 Dec, 18:57 | Stopping: "slows to a halt very slowly. the release of the stick is the intention to stop so the player should do similar to the 'end of run' turn, where they brace and stop much faster (at least not accounting for minor shifts in movement, like small movements left and right, this part is hard to explain)" | Movement concern 3 of 4 |
| 16 Dec, 18:57 | 90 degree cut: "technically fine in movement feel, but his legs flail badly" | Movement concern 4 of 4 |
| 16 Dec, 18:57 | With the ball: "can be ignored for now because basic movement is still very bad". What else differs from the sandbox: "can be investigated after 1 through 4 are done" | Parked until concerns 1 to 4 are done |
| 16 Dec, 20:28 | Concern passed on from Duet: "Thin sources: many key numbers rest on one dataset or study, are extrapolated (the 1.65 m and 2.25 m bands), or are estimates. Treat them as starting points, not ratings to lock in." | Dropped by CJ, 16 Dec: "we have our values which are acting as approximates and we can shape them to how it makes sense in a video game ... i don't think it's super important beyond game feel". No task |
| 16 Dec, 20:45 | Found by the Agent in M2: Pages runs started by a push to `Animation` fail (since at least cf92192), so /test/ updates only when a run on `main` is dispatched | Not yet a task; small. The Agent dispatches a run on `main` after each `Animation` push meanwhile |
| 16 Dec, 20:51 | Sandbox with his pad (M2): "straight line mimicking the sandbox functions perfectly as it did. the second you try and run in a circle, it gets comical" | Measured by the Mediator from CJ's recording (16 s, jog, 180, sprint, then circles; replayed in the sandbox at 51b7f3a): on the circle the stick stays 50 to 100 deg ahead of the run, so `cutTick` (over 30 deg at over 1.1 m/s) fires a full brake-penultimate-plant cut about every 1.75 s; speed swings 7.1, 3.4, 5.3, 2.0, 4.7, 2.5 m/s; no steady curve is ever run. With falls on, he falls at 12.1 s ("balance point landed 9 cm outside the new foot"), a slip at 12.7 s (1.3 body weights of sideways grip needed) and again at 13.7 s; hip extension asked 15 to 18 deg past its limit at 10.0, 11.7 and 13.6 s |
| 16 Dec, 20:53 | "he also falls back under his own weight, i raised it as an issue that his legs sit in front of the centre of gravity" | Measured: the sandbox's balance point is its movement root (`PH.com` equals `C.pos`), and against it the planted feet sit 19 to 31 cm behind while running (median) and level when standing, as a runner's should. No number tracks the drawn body's own centre of mass, so what CJ sees (mass behind the legs) is not measured anywhere yet |
| 16 Dec, 21:00 | Agent's proposal in M3: one range for wingspan and the defender's height too (they still use their own ranges) | Not yet a task; small; after M4 shows what breaks at the ends |
| 16 Dec, 21:22 | M4 findings (the body is not asked): bots choose a dunk from a rating and a fixed distance (`bot.js` 444, not `dunkWindow`), steals and blocks from fixed ranges (`bot.js` 566, 614; `defender.js` 143), the defender's jump is a fixed 0.7 m; at 1.50 m a player makes 0 of 48 close shots; at 2.40 m 16 to 19 steals a game against 2 to 4 at 1.90 m; post-up and jump-stop pivot poses break at both ends; the player's body width is 0.30 m at every height (`player.js` 4) | Bot dunk choice: M7. The rest not yet tasks |
| 16 Dec, 21:22 | M4 finding: `check:gather` and `check:crossover` do not repeat exactly between runs | M25 |
| 16 Dec, 21:48 | From M5: starts far too upright (trunk 0.22 rad against about 0.8 rad in real starts), matching CJ's start concern ("his entire body remains stiff, one leg pushes") | Not yet a task; sandbox, after M6 |
| 16 Dec, 21:48 | From M5: in the 180 the trunk leans back 19% of the time and the weight sits over or ahead of the feet while braking (real players keep it behind) | Not yet a task; sandbox, after M6 |
| 16 Dec, 22:00 | Found by the Mediator checking M7: in the 1v1 sim setup (`runMatch`, `defender: true`), the side on the ball attacks with the home build's body (log: "1.50 m attacking ... 1.98 m defending" on both sides' possessions; the away side never dunks in the 1.50 m runs). Against `CLAUDE.md`: "each player keeps their own body and colour all game" | Confirmed by CJ in his games, 16 Dec 22:07: "when i lost the ball i would shrink to a default build, when i gained it again i would become large again as my build dictated". M8 (diagnosis) |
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
| 17 Dec, 00:47 | `tools/mocap/shot-live.js` no longer starts reliably inside `npm run check` (fails on `main` too; passed 16 Dec 23:10) | Fixed by M21 (17 Dec) |
| 17 Dec, 00:47 | Bot dunk choice: two misses (M7, M9); the remainder is about 0.8% of dunk choices where the body changes in the one physics step between the bot's input and the press, the same exposure a person's R2 has | Closed by CJ, 17 Dec 01:25 ("Happy to close it"): parity with a person |
| 17 Dec, 02:12 | From M19: the hold-the-centre term uses the previous step's pose; the pelvis spring lags a moving planned height in cuts | Not yet tasks; after M22 |
| 17 Dec, 02:26 | **Build testing programme (its own item, CJ: "im VERY excited for that"):** archetype tournaments as diagnosis (passing builds low: teamwork; threes high: defence or shot rate), training data, best combinations and team compositions, then randomised build tests for the strongest stat and tendency combinations once the game is stable | Decisions Part B section; `docs/ai-architecture.md` section via M23; tasks once the game is stable enough (CJ's call) |
| 17 Dec | Paper League (via the research room's brief): "i really wnat the data to matter for our game, whether it be the game itself, or the best way to handle player growth"; "todays work will be tying the sim into the game directly". 11:35: "replicate what the Sim is doing in our headless ... the overnight run tonight is faithful to the current live state of our game, and automatically update as we do our game" | "Plan: the game's numbers" above; M30 (tonight's runner), M29; A16 (bug or choice) open |
| 17 Dec 11:43 | "Today we implement 5v5, work on things as we go, and we need to find a way to speed up the sim" | M31 (5v5 count), M32 (speed); A17 answered: both at once, CJ watches every step at /test/ |
| 17 Dec | Research room's findings about the game (bot games, 1v1, 24 games): free throws 0.50 per shot (real 0.24), FT 91.6%, steals 82% of turnovers (real 57%), 5% of shots from 3 to 10 ft, wide-open jumpers 8% made (179 of 188 early releases); `sim/cli.js --teammate` cannot play a real 2v2; the off-ball bot's `OFFB.stay` 0.45 may explain little off-ball movement | Measured, not diagnosed. Record agreement: M29. Early releases: next task in the plan. FT rate and steals: after A16. 2v2 headless: plan phase 1 |
| 17 Dec | Found by the Mediator checking M28: `docs/menu-spec.md` (on `Animation`, line 418) still says virtual buttons are "not planned"; in a sideways menu the Jump button covers the menu's bottom right corner; menu rows cannot be tapped (the spec's tap to activate) | Not yet tasks; small; after CJ has tried M28 on his phone |
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Open tasks

## M31: 5v5: everything in the game that assumes two players a side, counted (measure only)
Status: Ready for review        Issue: -        Opened: 17 Dec 2026        Branch: main (report)        Size: 1.5 hours (a search of `src/`, `sim/`, `tools/`, a headless spike not committed, one report)        For: the Agent project's main chat
Why: CJ, 17 Dec 11:43: "Today we implement 5v5, work on things as we go". CJ, 17 Dec 11:35: "replicate what the Sim is doing in our
headless" (the Paper League plays 5v5 full court). The game today has four seats (Blue 1, 2, Red 1, 2; `src/menurules.js`), a 2v2
teammate bot (`src/teammate.js`, `offBotStep`) and a defender bot; `CLAUDE.md` asks slots to be "human, bot or empty", not fixed counts.
Spec: measure and report; no game change. (a) Every place that assumes at most two a side or a fixed list of players (seats, `pl`/`mate`/
`def` globals, arrays sized 2 or 4, physics bodies made at start, bots, rules (possession, inbound, fouls, out of bounds, shot clock),
online snapshot, stats records, bug log, camera, HUD, sim and tools), each with file and line and what it would need for five. (b) A
spike not committed: ten bodies in one headless rules game, full court, five bots a side doing anything, timed per physics step against
today's 1v1 and 2v2, so M32 and the plan know the cost. (c) The order of the build, as small tasks each under 2 hours, from the count: the
first ends in a 5v5 bot game that runs in both places from the same code: headless (it finishes) and in the browser on /test/, where CJ
can watch it (a plain way in is enough, for example a Tools or Practice entry; the menu spec is not a gate during development, CJ 17 Dec).
Every later step also ends in something CJ can see at /test/, not only a headless number.
Must not change: anything committed in `src/`, `sim/`; the regression run.
Pass lines:
1. A table under Results: every assumption found, file and line, kind, what five needs; a `grep` command list the Mediator can re-run,
   with its counts.
2. The spike's numbers: ms per physics step and games per hour per thread for 1v1, 2v2 and 5v5 (median of 3 runs each, spread shown).
3. The proposed task list, each with its size, what it must not change, and what CJ will see at /test/ when it is done; the first one
   ends in a 5v5 bot game that finishes headless and that CJ can watch in the browser.
4. Files: `docs/headless-sim.md` (a "5v5" section) and `mediator/TASKS.md` (Results). Nothing else committed.
Reading rule: timing noise is the spread of the 3 runs; a difference smaller than it is not claimed. Stop condition: if ten bodies cannot
be made in one game without changing shared code, report which code blocks it and stop there.
Expected in CJ's game: nothing changes; CJ gets the list of steps to 5v5 and what each costs.
Results (Agent, 17 Dec 2026):
- Files and commits: `docs/headless-sim.md`, new section "5v5 (M31)", main 629672c (PR #362); this Results. Nothing else committed (the
  spike lives in a scratch folder; no `src/`, `sim/` or tools file changed). Stop condition not met: ten bodies were made in one game
  from outside with the game's own `makePlayer`, `playerBodyAt`, `playerColMake`.
- In short: the ball handler and their defender are single by nature and stay as they are. What five needs is the off-ball attacker and
  the help defender as lists (today one each, bound to global names: `mate`, `CTX.off`, `CTX.help`), the roster from seats instead of
  four named players (`H1`, `A1`, `H2`, `A2`), and every place that names a role ('you', 'mate', 'def', 'help') to name a player.
- Line 1, every assumption, file and line (the same table is in the doc):
  | # | Where (file:line) | Kind | What it assumes | What five a side needs |
  |---|---|---|---|---|
  | 1 | src/players.js:31-76 (`H1`, `A1`, `H2`, `A2`), :78 `const players = [H1, A1, H2, A2]` | roster | exactly four players, made by hand at load, each with its own special case | players made from a seat list (team, seat, body, kit, controller); `players` as long as the game needs |
  | 2 | src/player.js:30-31, src/defender.js:34-35, src/teammate.js:48-49 (`playerBody`, `defBody`, `mateBody` and colliders); src/players.js:59-66 `playerBodyAt`, `playerColMake` | bodies | three bodies made at load, a fourth (A2) made lazily | a body per seat from `playerBodyAt` + `playerColMake` (the spike did this for six more without changing code); keep the first four's creation order so 1v1 and 2v2 stay bit-identical |
  | 3 | src/players.js:81-84 `guardOf`, `mateOf`, `teamLead`, `twoOn` | matchups | one opponent to guard and one teammate per player | a matchup table (who guards whom, settable for switches), `teammates(p)` as a list, `teamLead` = the team's first seat |
  | 4 | src/players.js:89 `CTX = { att, dfn, off }` + `CTX.help`; :176-201 `offBind`, `bindFor`, `bindOne` | roles | one ball handler, one on-ball defender, one off-ball attacker, one help defender | att and dfn stay single (one ball); `off` and `help` become lists (up to 4 each); `bindFor(att)` binds att/dfn and marks the rest off/help |
  | 5 | src/players.js:163 `playerOn`; :165-174 `playerShow` (H2 and A2 special-cased) | roster | who is on the floor by identity (H2 with `P.mateOn`, A2 in 2v2) | on the floor by seat filled; one code path for every player |
  | 6 | src/teammate.js:31 `let mate`, the off-ball bound names (`mate`, `mateBody`, `mateGroup`, `mateCol`, `mateCC`, `skel.mate`, `ANIM.mate`; `\bmate\.` 364 uses in 22 files) | bound globals | the off-ball player is run through one set of global names (`offBind` points them at `CTX.off`) | teammate.js's step and `offBotStep` (teammate.js:277) take the player (`p.f.mate`) and run once per off-ball player; every reader of `mate` asks about a given player |
  | 7 | src/help.js:50-51, :103, :120, :131-133 | bound role | one help defender (`CTX.help`), guarding `CTX.off` | one help step per off-ball attacker's guard (`guardOf`), each with `p.h` (already per player) |
  | 8 | src/handling.js:30, :64; src/rules.js:234 `rulesHolder`; src/pdefense.js:19, :110; src/defender.js:48; src/fouls.js:63, :76, :80 | ball state | `ctl.state === 'mate'`: "the teammate has it", meaning `mate` | the state names who holds it (a player id); readers ask that player |
  | 9 | src/passing.js:27-29, :87 (`passTarget(dir) === 'mate'`) | passing | one pass target | pick the receiver among the teammates (direction, lead, openness); the catch binds that player (`teamCatch`, players.js:388, already does it for `CTX.off`) |
  | 10 | src/teammate.js:113-116, src/players.js:388 `teamCatch` | possession | the catcher is `CTX.off` | the catcher is whoever caught it |
  | 11 | src/contact.js:32-39 `contactBodies` | contact | bodies 'you', 'def', 'mate' (not the help defender, not A2's own) | every body on the floor by player id; the pair loop is already n² (45 pairs for ten) |
  | 12 | src/reach.js:33-34, :73-83, :104 (`['you', 'mate', 'def']`) | reach | three reachers (help reaches in help.js) | every player reaches, by id |
  | 13 | src/intercept.js:141-142 | loose ball | actors you, mate, def, help | every player an actor |
  | 14 | src/fouls.js:38, :184, :187 | fouls | bodies you, def, mate; a free-throw setup places `mate` | every body; free-throw line-up for nine others |
  | 15 | src/rules.js:19 `teamCanPlay` (A1, `P.mateOn`, `twoOn`) | rules | red can play when A1 has a controller and 1v1 or 2v2 | a team can play when every filled seat has a controller |
  | 16 | src/rules.js:34-42 (kits of H1, A1, H2, A2), :48 `SLOT_PLAYER` b1, b2, r1, r2 | rules / seats | four seats, kits copied from A1 to H2 and A2 | kits per seat (ten); seat ids beyond four |
  | 17 | src/rules.js:77, :209 (`bindFor(teamLead(team))`), :224-227 (help defender placed between the teammate and the basket) | rules restarts | a restart goes to the team's first player; one help defender placed | restart to the inbounder / first seat; place every defender on their man |
  | 18 | src/rules.js:244, :252, :259, :363-364, :395 (`who` = 'you', 'mate', 'def', 'help') | rules credit | rebounds, steals, turnovers by role name | by player |
  | 19 | src/stats.js:79 `statsCredit` (role to player), :145 (`H1`, `A1` for the team record) | stats | four roles map to four players; team meta from the first player | credit by player id (stats.js:118 already lists every player of a team); team meta from the team |
  | 20 | src/buglog.js:28 `BUG_IDS = ['h1','a1','h2','a2']`, :109 (row has `mate.x`, `mate.z`), :163-164, :189, :344 (`teamSize` 1 or 2) | bug log | four player columns, one off-ball state | ten columns (ids from `players`); a format bump, `tools/buglog.js` reads both |
  | 21 | src/net.js:390 `NET_OBJS` (one `mate`), :418-419 (`s.c` four roles, one help state `s.hl`), :80, :112-113, :156-187 (friend seated by H2 / A1) | online snapshot | four roles, one off-ball and one help state | every player's role and state in the snapshot (by id); seats by id (`netSeat` already is); size grows about 2.5x |
  | 22 | src/anim.js:95-101, :130, :591; src/skeleton.js:306; src/loop.js:84 | drawing | one off-ball and one help player drawn from the bound names | draw each player from their own state (`roleMotion` in players.js:126 already does it per player) |
  | 23 | src/players.js:314-322 `camFocus` | camera | off the ball or helping in 2v2, the midpoint with the ball | unchanged in kind (per local player); full-court framing for ten later |
  | 24 | src/bot.js:279-280, :382-389, :478; src/teammate.js:66, :260-262 | bots | the ball handler's bot reads one teammate (`mate`) and one help defender | read every teammate and every defender (lists) |
  | 25 | src/tuning.js:375 `teamSize: 1` (1 or 2); `P.mateOn`, `P.mateWeight`, `P.mateStrength`, `P.mateSecurity` (68 uses in 20 files) | settings | team size 1 or 2; the teammate's body in P | `teamSize` 5 behind its own switch; off-ball players' builds from their kits, not P |
  | 26 | src/menurules.js:8-9, :19, :34, :49-50 (`SLOT_IDS` b1, b2, r1, r2; `teamSize` 1v1 / 2v2); src/menu.js:216-267, :318; src/menuplay.js:55 | menus | four seats, 1v1 or 2v2 | ten seats; the approved menu spec has four, so CJ first |
  | 27 | sim/sim.js:22-33 (`API_SRC`: one `mate`), :64-71 `step` (one controller per team drives the bound attacker / defender), :78-92 `state()` (you, mate, def) | sim | one controller per team; the teammate and help defender run their own built-in logic | a controller per player (or per team handing out inputs), `state()` lists every player |
  | 28 | sim/match.js:11, :23 (`teammate` true/false), :53-57 | sim | 1v1 or 1v1 + passing teammate | `teamSize` option |
  | 29 | tools/regression.js:365-385, tools/net-test.js, tools/menu-test.js, tools/snapshot-check.js, tools/body-per-possession.js, tools/buglog-*.js (65 uses of H1..A2, 33 of teamSize) | tools | 1v1 and 2v2 | unchanged for 1v1 / 2v2 (they are the "nothing else changed" proof); 5v5 lines added later |
- Line 1, the grep list and its counts:
  Re-run from the repo root (main 069b429; `X` leaves out the generated files):
  ```
  X='src/bugroots.js|src/shotref.js|src/swishdata.js|src/limits.js'
  for pat in '\b(H1|H2|A1|A2)\b' '\b(teamSize|twoOn\(\))' 'CTX\.(off|help)\b' '\bmate\.[a-zA-Z]' "'mate'" '\b(guardOf|mateOf|teamLead)\(' \
    '\b(mateBody|mateGroup|mateCol|mateCC|mateRing|mateHand)\b' "\bwho === '(you|def|help)'" '\bP\.mate[A-Z][a-zA-Z]*\b'; do
    echo "$pat: src+sim $(grep -rnoE "$pat" src sim --include=*.js | grep -vE "$X" | wc -l) in $(grep -rlE "$pat" src sim --include=*.js | grep -vE "$X" | wc -l) files, tools $(grep -rnoE "$pat" tools --include=*.js | wc -l)"; done
  ```
  | Pattern (what it finds) | src + sim | files | tools |
  |---|---|---|---|
  | `H1`, `H2`, `A1`, `A2` (the four players by name) | 139 | 7 | 65 |
  | `teamSize`, `twoOn()` (1v1 or 2v2) | 69 | 17 | 33 |
  | `CTX.off`, `CTX.help` (the one off-ball and one help player) | 82 | 14 | 4 |
  | `mate.` (the one off-ball player's state, bound or `p.f.mate`) | 364 | 22 | 20 |
  | `'mate'` (the role or ball-state name) | 85 | 23 | 7 |
  | `guardOf(`, `mateOf(`, `teamLead(` | 13 | 3 | 0 |
  | `mateBody`, `mateGroup`, `mateCol`, `mateCC`, `mateRing`, `mateHand` (bound off-ball body and meshes) | 89 | 8 | 0 |
  | `who === 'you' / 'def' / 'help'` (roles named, not players) | 42 | 8 | 0 |
  | `P.mate...` (the teammate's build and switches in P) | 68 | 20 | 2 |
- Line 2, the spike:
  Spike (not committed; `/tmp` script on main 069b429, `sim/context.js` as is): a headless rules game, full court, 10-minute clock,
  watch-bots mode (every player a bot, `__demo.play` = `controlFrame` + `stepPhysics` + `readCur` each step), seed 1; 5 s warm-up, then
  14 400 steps (120 s of sim time) timed with `process.hrtime`. "5v5" = the 2v2 game plus six more bodies made from outside with the
  game's own `makePlayer`, `playerBodyAt` and `playerColMake` (no shared code changed) and moved every step through their own character
  controller towards a spot near the ball: ten bodies in one world, but the six extra run no bot, no rules role, no reach, no contact,
  no animation. Three runs of each, same seed, one thread (this machine: 2 cores).

  | Game | ms per physics step, 3 runs | Median | Spread | Game clock per sim second | Games per hour per thread (10-min clock) | Sim speed, x real time |
  |---|---|---|---|---|---|---|
  | 1v1 | 0.152, 0.177, 0.171 | 0.171 | 0.025 | 0.53 | 156 | 49 |
  | 2v2 | 0.205, 0.230, 0.232 | 0.230 | 0.027 | 0.63 | 137 | 36 |
  | 2v2 + 6 bodies ("5v5", bodies only) | 0.290, 0.289, 0.279 | 0.289 | 0.011 | 0.52 | 90 | 29 |

  Games per hour = 3600 / (600 s of clock / clock per sim second x 120 steps x ms per step). Differences bigger than the spread: 2v2
  costs 0.059 ms a step more than 1v1 (two more players with bots, roles, reach, contact, animation state); the six bare bodies cost
  0.059 ms more than 2v2. Not measured, an estimate only: five a side with every player doing what the 2v2 players do now, at 2v2's
  0.03 ms a player: about 0.17 + 8 x 0.03 = 0.41 ms a step, about 65 games per hour per thread at a 10-minute clock (the clock ratio
  taken as 2v2's). The game clock per sim second differs between the games (0.52 to 0.63) with what happened in each one-seed game (stoppages); it is not a cost.
- Line 3, the proposed tasks:
  Proposed order (each its own switch, `teamSize` 5 off by default; with it off, `node tools/regression.js` equals the baseline):

  | # | Task | Size | Ends in | Must not change |
  |---|---|---|---|---|
  | 1 | **Headless 5v5, first cut.** Players from a seat list (ten seats, H1..A2 kept as the first four, made in today's order); bodies for the six more from `playerBodyAt`; a matchup table for `guardOf`; `teamSize` 5 puts them on. The ball handler, their guard, one off-ball attacker and their help defender play today's 2v2 code; the other three a side are placed by a simple spacing rule (attackers at five spots, defenders between their man and the basket) as real bodies the others bump into. `sim/match.js` gets a `teamSize` option | 2 h | a headless 5v5 bot game, full court, finishes, with its box score; timed | 1v1, 2v2, the regression, the menus |
  | 2 | **Every off-ball attacker is a full off-ball player.** teammate.js runs per player (`p.f.mate`, not the bound `mate`), each with `offBotStep`; the ball state names who holds it; passes choose a receiver among the teammates; a catch binds whoever caught it | 2 h | 5v5 games with passes to any teammate; pass and catch counts per player | 1v1, 2v2 (`mate` stays bound for them) |
  | 3 | **Every defender off the ball helps.** help.js per off-ball attacker's guard (`p.h` is per player already); bots read every teammate and defender (bot.js:279, :382, :478) | 1.5 h | 5v5 games with man-to-man and help; steals and blocks by any defender | 1v1, 2v2 |
  | 4 | **Bodies meet everyone.** contact, reach, intercept and fouls over every body by player id (contact.js:32, reach.js:104, intercept.js:141, fouls.js:38) | 2 h | box-outs, rebounds and fouls by any of the ten | 1v1, 2v2 |
  | 5 | **Rules and records for ten.** Restarts and inbounds by seat, credit by player id (rules.js, stats.js:79), bug log columns from `players` (format bump), `tools/buglog.js` reads both | 1.5 h | a 5v5 bug log that replays | 1v1, 2v2 records and old bug logs |
  | 6 | **The sim and the overnight runner at 5v5.** `sim/sim.js` state of every player, a controller per player, the overnight runner's 5v5 option; then M32's speed work on the measured profile | 1.5 h | 5v5 batches with the stats dashboard | 1v1 / 2v2 batches |
  | 7 | **Drawing ten in the browser.** anim, skeleton and meshes per player (anim.js:95, :591; skeleton.js:306; loop.js:84), camera framing; Watch bots at 5v5 behind the switch | 2 h | CJ watches a 5v5 bot game at /test/ | 1v1, 2v2 drawing |
  | 8 | **Menus and seats** (approved menu spec has four seats: CJ first) | after CJ | ten seats, human, bot or empty | the approved spec until CJ changes it |
  | 9 | **Online with ten** (snapshot per player, lobby seats) | later | | today's online 1v1 / 2v2 |
- Not done or not checked: the spike's extra six run no bot logic, rules role, reach, contact or animation, so the 5v5 step cost with
  real players is an estimate (stated as one above). Timing on this 2-core cloud machine; CJ's PC will differ in scale. `sim/` and the
  online files were read, not run, for 5v5. The browser's per-frame drawing cost for ten is not measured.
- What CJ should expect: nothing changes in the game; the list of steps to 5v5 and what each costs (doc section "5v5").
- Added after Ready for review (CJ, 17 Dec 11:52, in chat, recorded in `docs/DECISIONS.md` Part B): "open up the rules to allow them to do
  anything rather than coding in specific off-ball movements? Then when we run the sim, we can explore what they learn to do and the
  outcomes". So the off-ball players should get an open set of actions, not scripted movements; task 1's spacing rule is only a
  starting policy so a game can finish. Also out of date in the task list above: "menus wait for CJ" (CJ, 17 Dec 11:46: the menu spec
  is not a gate while developing; every step watchable at /test/). Note added to the doc section "5v5".
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M32: Where a headless game's time goes (measure only), so the sim can be made faster
Status: In progress        Issue: -        Opened: 17 Dec 2026        Branch: main (report)        Size: 1.5 hours (a profile of four games, a breakdown, ranked ideas)        For: the Agent project's second chat
Why: CJ, 17 Dec 11:43: "we need to find a way to speed up the sim". Mediator, 17 Dec: 4 ten-minute 1v1 rules games took 30 s on 2 threads
(`node sim/cli.js --rules half --matches 4 --seed 1 --minutes 10 --threads 2 --no-stats`: 127x real time, 64x a thread), so a night on
CJ's PC is about 150,000 games; the Paper League did 7.4 million, and 5v5 will cost more per step (M31).
Spec: measure and report; no change committed. Profile that command (`node --cpu-prof` or equal) and break the time down by part: physics
(Rapier step), bots (decisions, look-aheads such as `intercept.js`), rules, poses and animation computed with no screen, logs and the
session log text, stats recording, anything else over 2%. For each part, say whether a headless game needs it to get the same result.
Then the ideas, ranked by expected gain, each with the share of time it would save, what it risks, and how to prove the results stay the
same (every game's record identical for the same seeds); ideas that would change results (for example a longer physics step) are listed
apart as needing CJ's word.
Must not change: anything committed in `src/`, `sim/`; the regression run.
Pass lines:
1. The breakdown under Results: share of total time per part, summing to within 5% of 100%, from the profile file (named, committed under
   `mediator/evidence/`).
2. Each part: needed for the same result, yes or no, with the reason (file and line).
3. The ranked ideas, each with its expected gain from line 1's shares and its proof of sameness; results-changing ideas apart.
4. The same command's time measured 3 times (spread shown); the 1v1 numbers match M31's within that spread.
5. Files: `mediator/evidence/` (profile), `docs/headless-sim.md` ("Speed" section), `mediator/TASKS.md` (Results).
Reading rule: the noise is the spread of three timed runs. Stop condition: if the profile cannot attribute over 80% of the time to named
parts, say what is unattributed and stop.
Expected in CJ's game: nothing changes; CJ gets how much faster the sim can be made without changing a result, and what it would take.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M30: Tonight's overnight run plays the game itself: random builds through the headless sim, the /test/ build, stamped
Status: Open (paused by CJ, 17 Dec 11:43: "Then we pause and break it down into smaller steps"; after M31 and M32)        Issue: -        Opened: 17 Dec 2026        Branch: main (tools), merged into Animation so it runs on the /test/ build        Size: 3 hours (runner, one switch list, stamps, analysis port, a short run, launcher); it must be ready for CJ tonight        For: the Agent project's main chat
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

## M29: Why the box score and the shot record disagree on field-goal attempts (measure only)
Status: Open        Issue: -        Opened: 17 Dec 2026        Branch: main (tools only)        Size: 1.5 hours (two runs of 24 headless games, a matching script, one sourced rule)        For: the Agent project's second chat
Why: CJ, 17 Dec (in `docs/research/gamemodes/paperleague/bridge-to-game.md`): "i really wnat the data to matter for our game"; "im worried
that the things we draw from the simulator though wont be able to be matched in game, so we'll be chasing data we can't achieve". The
research room measured the game (`paperleague/README.md`, Results 1): 24 headless games, 3,325 shots in the shot record (`src/stats.js`)
but 2,844 field-goal attempts in the rules box score; box score 3P% 37.3% against 31.6% from the shot record; the extra shots' ends
include "ball caught" 402, "stuffed" 84, "blocked" 71 (not traced). Every number taken from the game (the simulator's `measure.js`, a
rating price list, the build tests) rests on these two records, so which one is right comes first (plan phase 0).
Spec: measure and report; no change in `src/`. Run the brief's command twice: `node sim/cli.js --rules half --matches 24 --seed 1
--minutes 10 --threads 2`. Write a reading script under `tools/stats/` that matches every shot in the shot record to the rules box score
(by game, shooter and time, or whatever both records share) and puts every unmatched shot into a named kind by how it ended and by the
code that records it (file and line, both records). Beside each kind, what the official stat rules say: does it count as a field-goal
attempt (for example a blocked shot counts; a shooter fouled on a miss does not)? The rule text goes into `data/reference/` with its
source id (the NBA or FIBA statisticians' definitions), or "no source found". Then say, per kind, which record is wrong.
Must not change: anything in `src/` or `sim/`; the game; the regression run.
Switch: none (measure only).
Pass lines:
1. Determinism: the two runs give identical shot and box-score counts; if not, both tables and the spread are under Results.
2. A table under Results: every shot in the record is matched to a box-score attempt or counted in a named kind; unaccounted shots: 0.
   Also every box-score attempt with no shot in the record (if any), by kind.
3. Per kind: counts as an attempt or not, with the source id, and which record is wrong (shot record, box score, or both right).
4. The 3P% gap reproduced from the table: the box score's 3P% recomputed from the shot record with the kinds removed equals 37.3%
   (within 0.1 point), or the difference left is named.
5. The command for the Mediator to re-run is under Results; the Mediator's run gives the same table.
6. Files: a script under `tools/stats/`, `data/reference/` (with a source id only), `mediator/TASKS.md` (Results). Nothing else.
Reading rule: the runs are seeded; a difference between two identical runs is reported, not averaged away. Stop condition: if the two
records share nothing to match a shot by, stop and name the field one of them needs (the bug-log rule: add a column rather than guess);
adding it is the next task.
Expected in CJ's game: nothing changes. CJ gets one sentence: which count of shots is right, and what the fix will be.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M27: How the sandbox's big cuts compare with a real 180 deg turn, contact by contact (measure only)
Status: Open        Issue: -        Opened: 17 Dec 2026        Branch: Animation (sandbox)        Size: 1.5 hours (one harness part, 9 sweep cases, CJ's two recordings)        For: the main Agent chat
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

## M26: Straight running: the back foot rolls onto its toes at push-off, so the leg reaches (sandbox)
Status: Open (after M27)        Issue: -        Opened: 17 Dec 2026        Branch: Animation (sandbox)        Size: 2 hours (foot roll in the gait, the straight checks, the sweep)        For: the main Agent chat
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

## M11: Why he stands further back after running (sandbox, measure only)
Status: Open (after M26)        Issue: -        Opened: 16 Dec 2026        Branch: Animation (sandbox tool), main (report)        Size: 1.5 hours        For: the main Agent chat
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

## Research brief texts

<details><summary>Motion briefs 9, 10 and 11 as sent (16 Dec, revised the same evening)</summary>

### Motion brief 9: Stopping to stand still, stopping to go again, and small adjustments

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. This is one of a series of motion briefs; earlier ones are answered, so build on them and do not repeat them:
- **Motion brief 2** (starting, stopping, turning and cutting): maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, running 180° turns.
- **Motion brief 4** (athletic moves): the juke or jab step, the defensive slide, the spin, including a study of deceptive against genuine sidesteps (head and thorax cues).
- **Motion brief 5** (standing still): quiet-standing sway, weight shifts, breathing, head motion.
- **Motion brief 7** (techniques in games and robotics): spring-based movement that follows the stick, motion matching and learned motion matching, physics tracking of a reference pose.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** In the game, releasing the stick means "stop". Reversing the stick means "stop and go the other way". Small stick movements while nearly still mean "adjust", not "stop". Each needs a different body: a brake and plant that settles into standing, a brake and plant that loads into a launch, and small steps with no brake at all. Motion brief 2 gave us maximal stops and running 180° turns. We need how real players do the first and third cases, how they differ from the second, and how early the body shows which one is coming.

#### 1. Stopping to stand still (from a walk, a jog, a run and a sprint)

1. Steps, time and distance from each speed to standing still, for a **deliberate (not maximal) stop** as a player would make in a game, alongside the maximal stop from motion brief 2.
2. The **last two steps**: one-foot (stride) stop against two-foot (jump or "1-2") stop as taught in basketball. Contact times, foot placement relative to the centre of mass, stance width and stagger at the end, knee and hip angles, trunk angle.
3. **Settling**: what the centre of mass does after the feet are set (overshoot forward, sway back, height recovery), how long until the player is still, and how this changes with speed.
4. The **ready stance** a basketball player settles into after a stop (feet width relative to shoulders, knee bend, weight distribution), against the ordinary quiet standing in motion brief 5.

#### 2. Stopping to go again (the stop that loads a launch)

1. What is **different in the braking steps** when the player will re-accelerate (a cut, a 180°, a jab and go) compared with a stop to stand still: foot placement, how low the hips go, trunk and pelvis rotation, which foot plants last.
2. **When the body commits**: the latest point at which a player can still choose between stopping and re-launching, and what in the movement shows the choice (pelvis rotation, head turn, foot angle at contact). Motion brief 4 already has deceptive against genuine sidesteps; we need the stop against re-launch case, and timing (how many ms or steps before the plant the choice is fixed).
3. **Launch out of the plant**: time from plant to first step in the new direction, and speed at the end of the first step, for 90° and 180° changes, by approach speed.

#### 3. Small adjustments that are not a stop

1. Basketball **footwork at low speed**: shuffle steps and small repositioning steps (not the jab step, which is in motion brief 4) in a defensive or ready stance. Step length, step rate, contact time, whether the feet ever come together, how much the centre of mass rises and falls.
2. The **speed or step size below which** players adjust without a visible brake, if any study shows it.
3. When a player switches from small adjustments into a slide or a run (the slide itself is in motion brief 4).

#### Our placeholders (from the motion sandbox; confirm, correct or replace)

| Quantity | Current value |
|---|---|
| Braking rate in a stop | 1.5 + 1.2 × v0 m/s², capped at 4.5; ramps from 0.85× early to 1.3× late in the stop |
| Stop foot placement | the landing foot goes at least where momentum will carry the centre of mass (the capture point) |
| What counts as a stop | braking, with the wanted speed below 25% of the current speed, and not inside a cut |
| A stop from standing | under 0.12 m/s the player counts as stopped |
| Turn on the spot from standing | turn first, then go, when the new direction is more than 40° off and speed is under 1.5 m/s |
| 180° turn | penultimate step loses 38% of approach speed; plant push 0.84 g (agility 99) to 0.68 g (agility 25); drive out of the plant 0.25 s, rising under 5 cm |

There is no separate "stop to stand still" movement and no "small adjustment" movement in the model yet: sections 1 and 3 are where we have nothing.


---

### Motion brief 10: How games read what the player wants from a stick

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. This is one of a series of motion briefs; earlier ones are answered, so build on them and do not repeat them:
- **Motion brief 2** (starting, stopping, turning and cutting): maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, running 180° turns.
- **Motion brief 4** (athletic moves): the juke or jab step, the defensive slide, the spin, including a study of deceptive against genuine sidesteps (head and thorax cues).
- **Motion brief 5** (standing still): quiet-standing sway, weight shifts, breathing, head motion.
- **Motion brief 7** (techniques in games and robotics): spring-based movement that follows the stick, motion matching and learned motion matching, physics tracking of a reference pose.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** A realistic body cannot change direction instantly, so the game has to decide from the stick what the player is trying to do (stop, reverse, cut, adjust, keep running) early enough to start the right body movement, without the player feeling ignored or locked in. This brief is about game design and engineering, not biomechanics: how shipped games and published research solve it, with numbers where they exist.

1. **How sports games handle it** (NBA 2K, EA Sports FC / FIFA, Madden, other basketball games): how starts, stops and plants are chosen from the stick, how much of the stick is trusted at once, and whether the player or the animation owns the position. Motion brief 7 already surveyed the general techniques (spring-based stick following, motion matching): do not repeat them, only say how these games use them. Sources: GDC talks, papers, developer blogs, credible teardown videos.
2. **Stick release against small deflections**: dead zones, filtering and smoothing, how long or how far a stick must move before the game treats it as a new intent (a reversal, a stop), and how games stop small corrections from triggering a full brake.
3. **Commitment and cancelling**: once a plant or stop has started, what input can still change it, in which games, and how players react (examples of praise and complaints, such as "2K movement feels heavy" or "locked into animations").
4. **Latency budgets**: the delay between stick input and visible movement in games praised for realistic movement and in games praised for responsiveness (measured milliseconds or frames where available), and research on how much delay players notice or tolerate when the body visibly explains the delay.
5. **Ratings and intent**: how games make a better-rated player change direction faster without making the controls feel different between players.

#### Our current design (to compare against; we do not want these confirmed for their own sake)

| Point | Current rule |
|---|---|
| Release | releasing the stick is the intention to stop |
| Reversal | a stick pointed far from the current run is a brake, plant and launch the other way |
| Commitment | a plant on the floor is committed; braking steps are cancelled if the stick goes back or is released |
| Principles | the player's input decides what is attempted; no canned animations that lock the player in; every feel value adjustable |

End with what you would recommend for reading release, reversal, cut and small adjustment from one stick, and the risks of each approach.


---

### Motion brief 11: Motion-capture recordings of stops, cuts, starts and basketball footwork

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. This is one of a series of motion briefs; earlier ones are answered, so build on them and do not repeat them:
- **Motion brief 2** (starting, stopping, turning and cutting): maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, running 180° turns.
- **Motion brief 4** (athletic moves): the juke or jab step, the defensive slide, the spin, including a study of deceptive against genuine sidesteps (head and thorax cues).
- **Motion brief 5** (standing still): quiet-standing sway, weight shifts, breathing, head motion.
- **Motion brief 7** (techniques in games and robotics): spring-based movement that follows the stick, motion matching and learned motion matching, physics tracking of a reference pose.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** We check our procedural movement against motion capture. Already in use: the CMU Graphics Lab database (jump shot from subject 124, crossover hand from subject 06, walking and running for foot sliding) and BallPlay-M (dribble hand switches). No earlier brief catalogued sources. We need recordings of real people doing the movements below, so the game's movement can be measured against them joint by joint. This brief is a search and catalogue, not a summary of findings.

**Movements wanted** (in priority order):
1. A run or jog brought to a stop, then standing still (several speeds).
2. A run into a 180° turn and away again.
3. A run into 45° and 90° cuts.
4. A start from standing into a run.
5. Small adjustment steps, shuffles and defensive slides.
6. Basketball footwork: jump stops, jab steps, pivots, closeouts.

**For each source, a table with:** name and link; licence (in particular whether use in a game, including a commercial one, is allowed, and any attribution needed; say "unclear" where it is); file format (BVH, C3D, FBX, other) and frame rate; marker set or skeleton; number of subjects and their heights if given; whether it is free to download now.

**Then, for each movement above, a list of specific recordings:** source, subject, trial or file id, frame range if the movement is part of a longer take, approach speed if known, and one line saying what happens in it. Check each clip id against the source's own index; mark any you could not check.

Known starting points (check them, do not stop at them): CMU Graphics Lab Motion Capture Database, AMASS, Ubisoft LaFAN1, KIT Whole-Body Human Motion Database, HDM05, SFU Motion Capture Database, Bandai Namco Research Motion dataset, and sports-science datasets with open data (cutting and change-of-direction studies).

End with the five best clips for each of movements 1 to 3, and any licence problems we should know about.


</details>
