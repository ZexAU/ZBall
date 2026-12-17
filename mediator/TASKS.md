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
   not fit 2 hours). Sizes are the Agent's working time, calibrated from git (In progress to Ready for review): on 17 Dec, tasks sized
   1.5 to 3 hours took 5 to 23 minutes (M31 5, M32 19, M33 23, M34 18). CJ, 17 Dec 12:46: "your estimates have been way off, 2 hours is
   usually like 20 minutes. well use this one as a test". From M35 on, sizes are in minutes, and the verdict records the actual time
   beside the size, so the next sizes come from the record.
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

**Order** (rewritten 17 Dec 12:10 from M31's list; CJ 11:43: "Today we implement 5v5, work on things as we go, and we need to find a way
to speed up the sim"; 11:46: every step watchable, the menu spec is not a gate; 11:52: off-ball players get open actions, not scripted
movements, and the sim explores what they learn):
1. M33: a 5v5 bot game, full court, headless and watchable at /test/ (M31 steps 1 and the least of 7). Four players play today's 2v2
   code; the other six are placeholders.
2. Every player a real player, each step watchable: off-ball attackers per player with open actions (M31 step 2, with CJ's 11:52 rule
   in place of scripted spots); help defence per defender (3); bodies meet everyone (4); rules and records for ten (5).
3. Speed (M32, then its build) and the overnight runner at 5v5 (M31 step 6, M30).
4. Seats for humans in 5v5 (M31 step 8) when CJ wants to play in it; online later (9).
Flaws as we go, each measured first: fouls (headless runs used `foulsOn: true`, CJ plays with fouls off), steals (body capsule, M13's
`ownCapsule`), short shots (release timing and the rim) (CJ, 17 Dec, Part B). M29 before anything reads attempts from the records.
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
| 17 Dec 16:45 | From M43: (1) in transition the on-ball defender picks up the ball at his guard spot instead of getting to the rim; defenders reach the paint first in only a quarter of transition plays; (2) a bot help defender never jumps (no block attempts from help); (3) with fouls on, free throws per attempt 0.59 to 0.62 (NBA 0.24), and the free-throw stall (M35) stops a game | (1) next task, framed as a scored choice (stop the ball or protect the rim), not a script; (2) with blocks by contact (T24); (3) A19 |
| 17 Dec 15:50 | From M38 and M42: (1) a bot's actual hold runs about 12.5 ms past its plan (one physics step), so its jump shots lean late (33% late, 9% early); (2) in 5v5, open jump shots make 12% with 63% green (not timing; untraced); (3) `sim/match.js`'s zone table and the research room's `measure.js` should read the new `fga` and `noBasket` flags | Not yet tasks; (1) small; (2) measure after M43; (3) small (the research room owns `measure.js`) |
| 17 Dec 15:20 | From M29: 303 loose-ball fouls called while a three is still in the air in 24 1v1 games (16% of threes; both players chase the rebound before it lands), and 470 shooting fouls on misses | Fouls are a known bug (CJ, 17 Dec: he plays with them off). Not yet a task; with the fouls work |
| 17 Dec 13:30 | From M35: a loose ball nobody chases (the off-ball players never chase, every chaser counts them as "there sooner"; about 1 to 2% of game time after M36); a bot fouled on a layup never takes its free throw (once; CJ plays with fouls off) | Not yet tasks. Loose ball: with CJ's open off-ball actions (11:52). Free throw: small, when fouls come back |
| 17 Dec | Research room's findings about the game (bot games, 1v1, 24 games): free throws 0.50 per shot (real 0.24), FT 91.6%, steals 82% of turnovers (real 57%), 5% of shots from 3 to 10 ft, wide-open jumpers 8% made (179 of 188 early releases); `sim/cli.js --teammate` cannot play a real 2v2; the off-ball bot's `OFFB.stay` 0.45 may explain little off-ball movement | Measured, not diagnosed. Record agreement: M29. Early releases: next task in the plan. FT rate and steals: after A16. 2v2 headless: plan phase 1 |
| 17 Dec | Found by the Mediator checking M28: `docs/menu-spec.md` (on `Animation`, line 418) still says virtual buttons are "not planned"; in a sideways menu the Jump button covers the menu's bottom right corner; menu rows cannot be tapped (the spec's tap to activate) | Not yet tasks; small; after CJ has tried M28 on his phone |
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Open tasks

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

## M46: One list of the /test/ settings, read by the deploy and every measurement tool; fouls off in it
Status: Ready for review        Issue: -        Opened: 17 Dec 2026        Branch: main (deploy and tools), merged into Animation        Size: 20 minutes (one file, the deploy reads it, the tools read it, a --fouls flag)        For: the Agent project's main chat
Why: CJ, 17 Dec 17:07 (A19): "yes please, turn them off, maybe turn them on for a sanity check, but when we're doing things that don't rely
on them (overly aggressive defence skewing offensive stats) we can run with them off for now". CJ, 11:35: the runs must be "faithful to the
current live state of our game, and automatically update as we do our game". Today the /test/ settings are `sed` lines in
`.github/workflows/pages.yml` (`animGait`, `ownCapsule`, `touchControls`, `fiveOn`, `holdCount`, `keepAfterMake`, `ownSpeed`,
`botFinishAsk`), and each tool repeats its own copy (`--set` lists in `stall-find`, `pace-check`, `dunk-check`, `bot-release`, `keep-check`).
Spec: one file (for example `test-settings.json` at the repo root) lists the settings /test/ changes, with `foulsOn: false` added. The
deploy applies it to the /test/ copy (no more hand-written `sed` lines); every measurement tool starts from it by default (`--build main`
for main's defaults), takes `--fouls on` for a sanity run, and prints the list it used. A check fails if the deploy and the file disagree.
Must not change: main's defaults; any game code; the regression run.
Switch: none (settings and tools only).
Pass lines:
1. `node tools/regression.js` "same as baseline"; `npm run check` passes with the new agreement check.
2. After a deploy, /test/'s `src/tuning.js` has every value in the list (Mediator reads the deployed file).
3. Each measurement tool prints the list; `pace-check.js --sizes 2 --seeds 1-2` with and without `--fouls on`: free throws per attempt
   shown for both.
4. Files: the list, `pages.yml`, the tools named above, a small check under `tools/`, `docs/headless-sim.md`, `CLAUDE.md` (Republishing or
   Switches: where the /test/ settings live), `mediator/TASKS.md` (Results).
Reading rule: exact. Stop condition: if a setting cannot be set from a list at deploy time (not a plain value), name it and leave its line.
Expected in CJ's game: at /test/, fouls are off by default (as he plays); nothing else changes.
Results (Agent):
- Files and commits. Main, PR #405 (b75dbfa): `test-settings.json` (new, repo root: animGait planted, ownCapsule 1, touchControls auto,
  holdCount held, fiveOn 1, keepAfterMake 1, botFinishAsk 1, ownSpeed 1, foulsOn false), `tools/test-settings.js` (new: `apply DIR` for the
  deploy, `check` for `npm run check`, and `fromArgs`/`applyJs`/`print` for the tools), `.github/workflows/pages.yml` (the eight `sed`
  lines replaced by `node "$GITHUB_WORKSPACE/tools/test-settings.js" apply .`), `package.json` (`check` runs the agreement check after
  `ref.js`; `check:testsettings`), `docs/headless-sim.md` ("The /test/ settings in every run (M46)"), `CLAUDE.md` (Switches: /test/ only
  through the list). Animation: merge commit before d197b00 (package.json kept both new check lines), then d197b00: `tools/stall-find.js`,
  `tools/pace-check.js`, `tools/dunk-check.js`, `tools/bot-release.js`, `tools/keep-check.js` start from the list (`--build main`,
  `--fouls on|off`, `--set` on top; `keep-check`'s `--keep`/`--hold` on top) and print it first. Stop condition: none hit; every setting is a
  plain value on a default line (`animGait` in `src/anim.js`, the rest in `src/tuning.js`). `bot-release` runs through `runMatch`, whose
  settings go into P only, so `animGait` (drawing only, in AP) is not set there; the others set it in the game through `applyJs`.
- Pass 1: on Animation after the merge, `npm run check`: exit 0, with "Browser: same as baseline", "Headless sim: same as baseline",
  "test-settings check passed: 9 of 9 settings applied and read back". On main the check reports the 7 keys main's source lacks and passes
  (the deploy warns for a missing key, as the old sed lines did). Known bad: a `sed -i "s#ownSpeed: 0,#ownSpeed: 1,#"` line added to
  pages.yml in a scratch edit: "test-settings check FAILED: pages.yml still sets ownSpeed with its own sed line", exit 1.
- Pass 2: deploy run 49995114233 (dispatched on main, success); its log: "test-settings: set animGait, ownCapsule, touchControls, holdCount,
  fiveOn, keepAfterMake, botFinishAsk, ownSpeed, foulsOn". The deployed /test/ src/tuning.js is for the Mediator to read (zexau.github.io is
  blocked from this workspace).
- Pass 3: every tool prints the list first, e.g. "Settings: /test/ list (test-settings.json): animGait=planted, ownCapsule=1, touchControls=auto,
  holdCount=held, fiveOn=1, keepAfterMake=1, botFinishAsk=1, ownSpeed=1, foulsOn=false" (stall-find, keep-check, pace-check), "...foulsOn=true"
  (bot-release --fouls on), "Settings: main's defaults" (dunk-check --build main). `node tools/pace-check.js --sizes 2 --seeds 1-2`:
  free-throw attempts per FGA 0.000 (fouls off; 220 FGA, 16.00 points a minute); with `--fouls on`: 0.618 (157 FGA, 16.60 points a minute).
  Seen: with fouls on, 2v2 seed 1 does not finish (2400 s cap: the free-throw stall M35 found, as in M43); fouls off, both finish.
- What changes for the tools' numbers: they now run every /test/ switch (`ownSpeed`, `botFinishAsk` were not in their old copies) with
  fouls off, so they are not comparable with M39 to M43's numbers without `--fouls on` (and even then `botFinishAsk` is now on).
- Expected in CJ's game: at /test/, fouls are off by default; nothing else changes.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M47: In transition, the defenders' choice between stopping the ball and getting to the rim (a scored option, not a script)
Status: Ready for review        Issue: -        Opened: 17 Dec 2026        Branch: Animation        Size: 30 minutes (one option in the defender bots' scoring, sliders, the dunk and pace checks)        For: the Agent project's main chat
Why: CJ, 17 Dec 14:53: "dunks are OP cause we have no systems in place to help defenders block it"; 15:18: "we've not taught them to sprint
back on defence"; 11:52: open actions the sim can explore, not scripted movements. M43 (archive): defenders now run at their own speeds,
but reach the paint before or with the ball in only 24 to 25% of transition plays; the on-ball defender picks up the handler at his guard
spot instead of getting to the rim, and a defender level with the ball scores 0 for running back by design.
Spec: in the defender bots' scoring (where M43's run-back option lives), a "protect the rim" option beside "stop the ball" and "guard my
man": worth more the nearer the ball is to the rim and the faster it comes, the fewer teammates are between it and the rim, and the more
this body can do at the rim (reach and vertical against the attacker's); worth less when this defender is the only one who can slow the ball.
Each weight a slider (training tunes them later). Bots and their bodies only: no scripted spots. With fouls off (M46's list).
Must not change: people's defence; half-court defence when no transition (the ball under 14 m from the rim it attacks at the start).
Switch: `botRimFirst` (0 on main; 1 on /test/ through M46's list); with 0 the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. `node tools/dunk-check.js --sizes 2,5 --seeds 1-5` (fouls off) before and after: a defender in the paint before or with the ball, share of
   transition plays; group (a) share; dunks per game; made rate. Two runs identical.
3. `node tools/pace-check.js --sizes 2,5 --seeds 1-5` before and after: points a minute and dunk share against the NBA (4.62; 6.1%).
4. What the ball handler does when the rim is protected (pull-up, pass, slow down): shares, from the log.
5. Files: `src/bot.js` and `src/help.js` (where the options are scored), `src/tuning.js`, `src/panel.js`, `tools/baseline.txt`, the list
   (M46), `docs/bot-iq.md`, `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic. Working means the paint arrival share rises clearly above 25% and group (a) falls; if not, say
which option the defenders chose instead (from the log). Stop condition: if the defenders' choice cannot be scored without a fixed spot
list, stop and say what is missing.
Expected in CJ's game: at /test/, on a fast break at least one defender sprints to the rim first and turns to face the ball; the handler
has to pull up, pass or go into a body. Dunks drop further; you can still beat a slow defence with speed.
Results (Agent):
- Commits: Animation 3d48732 (the change; measured on this head), then 37b51a3 (merged with the other chat's M45 `airDunk`;
  `test-settings.json` and the baseline settings line keep both; regression on 37b51a3 "same as baseline" in browser and sim). Main: PR
  (54376b3) puts `botRimFirst: 1` in `test-settings.json` (M46's list), so /test/ has it on; Pages dispatched.
- Files: `src/help.js` (new: `transitionNow`, `rimReachOf`, `attRimReach`, `rimFirstScore`, `rimSpot`; the help bot scores protect the rim
  beside guarding its man and running back), `src/bot.js` (`defenceMove`: the on-ball bot scores it beside stopping the ball and running
  back), `src/tuning.js` (`botRimFirst` 0, `botRimW` 6, `botRimBody` 1, `botRimOnly` 0.5, `botRimDepth` 1.5), `src/panel.js` (five sliders,
  Defender folder), `tools/baseline.txt`, `src/bugroots.js` (regenerated: the new `RIM_TR`), `tools/dunk-check.js` (the ball handler's
  first action once the rim is protected), `docs/bot-iq.md` ("Protecting the rim in transition (M47)"). `src/five.js` is not changed (not
  in the file list): the six 5v5 placeholders still guard their man or run back; the 2v2 four in 5v5 have the new option.
- The score (`rimFirstScore`): botRimW x (1 - ball-to-rim / 28 m) x (0.5 + 0.5 x closing speed / 7 m/s) / (1 + teammates between the ball
  and the rim) x (1 + botRimBody x (own reach + vertical - the attacker's), 0.2 to 2) x botRimOnly when nearest the ball with no teammate within
  3 m; guarding and stopping the ball are worth 1; transition only (a possession that started over 14 m from its rim). The spot is geometry
  (in front of the rim on the ball's line, `botRimDepth`), not a list. `botRimW` 6 chosen from one seed (2v2 seed 1: weight 3 gave 7.3% paint
  arrival and switched near 1 constantly; 6 gave 48.6%); it is a slider for training.
- Pass 1: switch off, `node tools/regression.js` "same as baseline" (browser and sim), on 3d48732 and again on 37b51a3; `npm run check` exit 0
  (with "test-settings check passed" and "record check passed").
- Pass 2 (fouls off, the M46 list; before = the list, after = `--set botRimFirst=1`; after run twice, `cmp` identical for both sizes):

  | | 2v2 before | 2v2 after | 5v5 before | 5v5 after |
  |---|---|---|---|---|
  | A defender in the paint before or with the ball (transition plays) | 39 of 425 (9.2%) | 168 of 349 (48.1%) | 35 of 389 (9.0%) | 93 of 346 (26.9%) |
  | Group (a) share (count) | 9.6% (33) | 23.1% (45) | 21.6% (72) | 22.5% (54) |
  | Dunks per game | 68.4 | 39.0 | 66.6 | 48.0 |
  | Dunks made | 83.9% | 82.1% | 86.5% | 83.8% |

  (The before differs from M43's after: fouls are off now and `botFinishAsk` is on, M46.)
- Pass 3, `node tools/pace-check.js --sizes 2,5 --seeds 1-5` before / `--set botRimFirst=1`: points a minute 15.02 -> 12.96 (2v2; 3.25x ->
  2.81x the NBA's 4.62) and 14.44 -> 12.94 (5v5; 3.13x -> 2.80x); dunk share of attempts 63.7% -> 42.3% (342/537 -> 195/461) and 65.9% ->
  54.2% (333/505 -> 240/443); NBA 6.1%. Jumpers 163 -> 221 and 145 -> 167.
- Pass 4, the ball handler's first action once a defender is in the paint before the ball (after; `dunk-check`'s new line): 2v2, 190
  plays: pull-up jumper 32.6%, pass 25.3%, dunk 18.4%, layup 12.6%, possession over first 11.1%; slowed under 60% of his speed within 1 s
  44.7%. 5v5, 98 plays: pull-up 35.7%, pass 32.7%, dunk 16.3%, layup 11.2%, possession over 4.1%; slowed 49.0%.
- Reading: the paint arrival rises clearly above 25% (48.1%, 26.9%), dunks per game and the dunk share fall, but group (a) does not fall
  (2v2 33 -> 45 dunks, 9.6 -> 23.1%; 5v5 72 -> 54 dunks, share level). Why, from the (a) dunks' logs (gather to roll): in 2v2, 24 of the 45
  show the protector leaving the rim during the gather ("leaves the rim: back to guarding" 13 + 6 + 3, "back to the ball" 2): the closing-speed
  term drops as the handler brakes into his gather, the score falls under 1 and he steps out just as the dunk comes. 16 have no choice line
  in that window. More (a) dunks also come after a pass (14 of 45 against 3 of 33): the protector left his man. In 5v5 the (a) dunks' logs
  are the placeholders running back (not given the new option). Proposed follow-ups: what the score reads as "the ball comes" during a
  gather (the handler's intent to finish rather than his floor speed); the placeholders' option; the help's man left open.
- What CJ should expect at /test/: on a fast break the help defender (and sometimes the on-ball one) sprints to the rim and squares up; the
  handler pulls up or passes more often. Dunks drop; a defender can still step out of the rim as the dunker gathers.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M45: In the air within reach of the rim, R2 and the shot stick dunk it (put-backs, catches in the air)
Status: Ready for review        Issue: -        Opened: 17 Dec 2026        Branch: Animation        Size: 35 minutes (the air test, the dunk move from a mid-air start, the dunk and pose checks, a contact sheet)        For: whichever Agent chat is free (after M44 if the same chat: both touch the finish choice)
Why: CJ, 17 Dec 15:45: "for dunks, can we ensure that if the player is already in the air within range while holding R2, right stick
initiates a dunk. im pretty certain at the moment it does a jump shot animation even with R2 held". Read from the code: `finishFor`
(`src/finishing.js`, Animation) returns no finish unless `pl.grounded`, so in the air R2 and the stick always give a jump shot. Part B: "R2
+ the shot stick is a dunk only if the player could physically dunk in isolation (reach, vertical, speed; defenders never count)" (T28);
"the game decides once ... from the real state ... never picked from canned animations"; dunk hand up over the head, then over the rim.
Spec:
- First, confirm today: a scripted press in the air (R2 held, the shot stick) within reach of the rim gives a jump shot (log lines). If it
  already dunks, stop and say so.
- In the air (after a jump, an offensive rebound or a catch in the air), with R2 held and the ball in hand, the shot stick gives a dunk when
  this body, from where it is in its flight now, can get the ball over the rim before it lands: the hand's reach above the current
  height and the horizontal distance to the rim, against the rim and the dunk's clearance, from the same body numbers the take-off window
  uses (`dunkWindow`'s reach and standoff). The game decides it at the press, from the real state; the dunk move is built from that state
  (the hand from where it is, up over the head if there is time, then over the rim; `dunkMove`), not a canned clip. If the body cannot
  get there, the press does what it does today. Without R2 nothing changes. Bots get it through the same test (M44 asks `finishFor`).
Must not change: grounded finishes; presses without R2; jump shots.
Switch: `airDunk` (0 on main; 1 on /test/); with 0 the regression equals the baseline.
Pass lines:
1. The confirmation of today's behaviour (log lines), or the stop.
2. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
3. A scripted sweep of air presses with R2 (builds: Balanced, Big, the 1.50 m and 2.40 m ends; heights in the flight: rising, peak,
   falling; distances from the rim): a dunk exactly where the reach test says it can be, otherwise today's shot; the table of counts, and 0
   dunks for a body that cannot reach the rim from that point.
4. `npm run check:dunk` passes with air-started dunks added to its sweep (the ball's path rules: clear of the rim, never up through the
   ring, not steered along it; no frame moves body or ball further than its speed).
5. Animation rules (`CLAUDE.md`): `npm run check:pose` passes; `npm run sheet` contact sheet of an air dunk (a put-back) attached under
   `mediator/evidence/`.
6. One live game check: a seeded 1v1 game with the switch on, the count of air dunks by bots (through M44's ask if it has landed, else
   say so) and their make rate; no page errors in the browser (`five-check.js same` still the same game).
7. Files: `src/finishing.js`, `src/shooting.js` or where the press is read (list), `src/moves.js` if the move needs a mid-air start,
   `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` (settings line), the dunk check tool, `pages.yml` on main, `docs/dunk-design.md`,
   `README.md` (controls), `mediator/TASKS.md` (Results).
Reading rule: the sweep is deterministic. Stop condition: if a dunk cannot be built from a mid-air state without a canned clip or a body
moving faster than its speed, stop and show the frames.
Expected in CJ's game: at /test/, holding R2, grab a rebound or a pass in the air near the rim and flick the right stick: he dunks it on
the way down if his body can reach the rim from there; too far or too low and it is the shot it is now. A short player who cannot reach
gets no dunk.
Results (Agent):
- Commits on `Animation`: 4fdce36 (the change), ea1b288 (merge of Animation with M46), dfaafb9 (`test-settings.json`: `airDunk` 1);
  pushed, /test/ redeployed. On main: PR #407 (72bfd3e), `airDunk: 1` in `test-settings.json` (since M46 the one /test/ list; it
  replaces the `pages.yml` line in line 7). Files: `src/finishing.js` (`airDunkPlan`, `beginAirDunk`; `finishFor` asks it in the air
  with R2; `requestFinish` starts it; `finishTimeline` reads a flight that starts falling), `src/tuning.js` (`airDunk: 0`,
  `airDunkHandSpeed: 4`), `src/panel.js` (Finishing: "Dunk from the air (0/1)", "Air dunk hand speed"), `tools/baseline.txt` (settings
  line: only `airDunk` 0 and `airDunkHandSpeed` 4 added, checked by parsing), `tools/dunk-path-check.js` (the air sweep and air dunks in
  its path rules), `src/animview.js` (not in line 7's list: the "Put-back dunk (from the air)" scene for the sheet, and `avSceneBuild`,
  a scene's own build set before its first frame, so the Big body draws from frame 0; no other scene has one, so none changes),
  `docs/dunk-design.md` (3b), `README.md` (controls). `src/shooting.js`, `src/handling.js`, `src/moves.js` unchanged: the press is
  read where it was (`handling.js` 271 asks `finishFor`), and `dunkMove` works from any top time.
- Line 1, today (switch 0): a scripted jump with the ball held, Big build, 0.9 m from the rim, R2 held, the shot stick 0.25 s up:
  "0.26s TEST Press: the shot stick with R2 held, in the air (vy 1.85 m/s, feet 0.76 m)" / "0.35s SHOT Stick mode: Jump shot,
  released 97 ms before the top of the jump" / "Meter released at 14% (0.08 s) ... EARLY". A jump shot: no stop.
- Line 2: switch off: `node tools/regression.js` "Browser: same as baseline", "Headless sim: same as baseline" (before and after
  merging M46); `npm run check` exit 0 (twice; one earlier run failed in `tools/mocap/shot-live.js`, "1.75 m L-dribble side ELBOW ...
  0.070 (limit 0.06)"; the same check fails the same way on unchanged Animation 1 run in 2: a flake there, not this change).
- What it does: in the air, ball held, R2: `airDunkPlan` steps the flight as it is (no new jump, no push; the body keeps its speed
  and falls with `fallMultiplier`) to the landing; it takes the first moment at or after the top (else the last before it) where the
  palm gets `dunkClear` over the rim from where the body is (`finishHandOverRim`, the window's arm envelope), the chest no nearer than
  `finishStandoff`, the ball in the hands is never under the ring below the rim on the way (it would come up through it: first sweep
  had 4 such dunks through the tube), and the hand has time to carry the ball up at `airDunkHandSpeed` (4 m/s on average; at 5 the
  carry's fastest step was 16 cm, over the check's 15). `beginAirDunk` builds the dunk from that state with `dunkMove` (top at that
  moment). Else the press is the jump shot it was. No R2: unchanged. The stop condition was not met.
- Line 3, the sweep (`npm run check:dunk`, first part; 936 presses: balanced, big, balanced at 1.50 m and 2.40 m; rising (0.12 s into
  the jump), peak, falling (0.12 s after); standing, and 2.5 m/s toward the rim; 0.3 to 2.0 m, or 1.0 to 3.0 m running; in front and
  at 45 degrees). The test and the reach are read at the game's own press (inside its `finishFor` call). "The flight can reach" is
  read on its own: any moment of the rest of the flight with the palm `dunkClear` over the rim, ignoring standoff, ring and hand time:
  | build | phase | presses | the flight can reach | air dunks | dunk where the test said | no dunk where the test said no | dunks with no reach | reach but no time for the hand |
  |---|---|---|---|---|---|---|---|---|
  | balanced | rising, standing | 36 | 10 | 0 | 0 | 36 | 0 | 0 |
  | balanced | peak, standing | 36 | 10 | 0 | 0 | 36 | 0 | 0 |
  | balanced | falling, standing | 36 | 8 | 0 | 0 | 36 | 0 | 0 |
  | balanced | rising, 2.5 m/s in | 42 | 4 | 0 | 0 | 42 | 0 | 0 |
  | balanced | peak, 2.5 m/s in | 42 | 0 | 0 | 0 | 42 | 0 | 0 |
  | balanced | falling, 2.5 m/s in | 42 | 0 | 0 | 0 | 42 | 0 | 0 |
  | big | rising, standing | 36 | 12 | 0 | 0 | 36 | 0 | 0 |
  | big | peak, standing | 36 | 12 | 0 | 0 | 36 | 0 | 0 |
  | big | falling, standing | 36 | 12 | 0 | 0 | 36 | 0 | 0 |
  | big | rising, 2.5 m/s in | 42 | 10 | 4 | 4 | 38 | 0 | 0 |
  | big | peak, 2.5 m/s in | 42 | 4 | 0 | 0 | 42 | 0 | 2 |
  | big | falling, 2.5 m/s in | 42 | 2 | 0 | 0 | 42 | 0 | 0 |
  | balanced 1.5 m | rising, standing | 36 | 0 | 0 | 0 | 36 | 0 | 0 |
  | balanced 1.5 m | peak, standing | 36 | 0 | 0 | 0 | 36 | 0 | 0 |
  | balanced 1.5 m | falling, standing | 36 | 0 | 0 | 0 | 36 | 0 | 0 |
  | balanced 1.5 m | rising, 2.5 m/s in | 42 | 0 | 0 | 0 | 42 | 0 | 0 |
  | balanced 1.5 m | peak, 2.5 m/s in | 42 | 0 | 0 | 0 | 42 | 0 | 0 |
  | balanced 1.5 m | falling, 2.5 m/s in | 42 | 0 | 0 | 0 | 42 | 0 | 0 |
  | balanced 2.4 m | rising, standing | 36 | 18 | 6 | 6 | 30 | 0 | 0 |
  | balanced 2.4 m | peak, standing | 36 | 18 | 0 | 0 | 36 | 0 | 6 |
  | balanced 2.4 m | falling, standing | 36 | 18 | 0 | 0 | 36 | 0 | 6 |
  | balanced 2.4 m | rising, 2.5 m/s in | 42 | 14 | 8 | 8 | 34 | 0 | 4 |
  | balanced 2.4 m | peak, 2.5 m/s in | 42 | 8 | 0 | 0 | 42 | 0 | 6 |
  | balanced 2.4 m | falling, 2.5 m/s in | 42 | 8 | 0 | 0 | 42 | 0 | 6 |
  The game dunked exactly where `airDunkPlan` said (0 mismatches) and 0 dunks where the flight cannot reach; the 1.50 m body gets none.
  Most reachable presses are refused for the ring (the body so close that the ball in the hands is under the rim) or the standoff;
  the last column is those refused only for the hand's time. A 1.90 m balanced body never gets one in this sweep.
- Line 4: `npm run check:dunk` exit 0: "dunk path: 128 dunks (...; 18 of them from the air)", every rule ok (RIM through the tube,
  steered along the rim, up through the side, enters through the side; APEX; BODY teleports, speed jump; BALL teleports).
- Line 5: `npm run check:pose` passes (in `npm run check`, every entry with the new scene). Sheets: `npm run sheet` for `dunk-air`:
  `mediator/evidence/2026-12-17-m45-sheet-dunk-air.png` (its 12 tiles are spread over the whole 11 s scene, so the dunk falls between
  two tiles); and a close-up of the dunk, every 4th frame from the press, drawn and cropped the same way:
  `mediator/evidence/2026-12-17-m45-air-dunk-strip.png` (script `...-air-dunk-strip.js`): the ball goes from the chest up over the
  head, then out over the rim and down through it. Looked at: no stretched or broken figure.
- Line 6: `node sim/cli.js --rules half --minutes 10 --replay S --set holdCount=held --set fiveOn=1 --set botFinishAsk=1 --set
  airDunk=1`, seeds 1-5: 0 air dunks by bots (all dunks grounded: 32, 34, 34, 37, 30 "Dunk chance" lines), no errors. Why: bots
  reach it only through `finishFor` with R2 held, and no bot holds R2 in the air (M44: in the air with no finish it waits to land;
  its dunk choice in `src/bot.js` needs the floor). So no make rate. `node tools/five-check.js same --set
  airDunk=1,botFinishAsk=1,holdCount=held`: "Same: the headless sim and the browser page play the same 5v5 game", no page errors.
- Proposed follow-up (not built): a bot that catches or rebounds in the air near the rim asks `botFinishFor(true)` (R2) before it
  waits to land, so bots put back dunks too.
- Not done: no air dunk by a bot; the hand speed is a chosen number (4 m/s), a slider, not from a source.
- Expected in CJ's game (for the Mediator to confirm): at /test/, R2 held, a jump or a rebound or catch in the air near the rim, the
  shot stick: a tall body dunks it on the way up or at the top if it can get the ball over the rim from there; too low, too far, or too
  close under the rim and it is the shot it is now; a 1.90 m or shorter body seldom or never.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M41: The game clock runs after a made basket, as in the NBA (stops only in the last two minutes)
Status: Open        Issue: -        Opened: 17 Dec 2026        Branch: Animation        Size: 15 minutes (one clock rule, a setting, a pace check)        For: whichever Agent chat is free
Why: CJ, 17 Dec: "using the NBA as our baseline and sounding board is the right decision"; 14:30: "a hilarious points per minute". M39
(archive): the game clock stops whenever the ball is dead, after every made basket too, which is 1.43 to 1.45x of the scoring gap against
the NBA (23 to 24%). NBA rule (Official Rules, Rule 5 Section II; source into `data/reference/` with its id): the clock stops after a made
field goal only in the last 2:00 of the fourth period and of overtime; otherwise it runs through the inbound.
Spec: behind a setting, after a made basket (and a last made free throw, if the source says so) the game clock keeps running during the
make pause and the inbound, except when the game clock shows 2:00 or less (in ZBall's single period, treat the last 2:00 of the game as
the NBA's last 2:00). Other dead balls (out of bounds, violations, fouls) stop it as today. The shot clock as today.
Must not change: half court's check ball; the shot clock; other dead balls.
Switch: `clockOnMakes` (0 on main = today; 1 on /test/); with 0 the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. The rule from a source in `data/reference/` with its id (minutes, which periods, free throws).
3. `node tools/pace-check.js --sizes 2,5 --seeds 1-5` with it on: the clock running share and possessions per game minute before and after,
   and the share of the gap this closes (M39 put it at 1.43 to 1.45x); two runs identical.
4. A seeded game shows the clock running after a make with more than 2:00 left and stopping after one with less (log lines).
5. Files: `src/rules.js`, `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` (settings line), `pages.yml` on main, `docs/rules.md`,
   `data/reference/`, `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic. Stop condition: if the clock is also used by something that must stop on a dead ball (the bug log,
the stats record), list it and keep it on its own clock, rather than changing what it reads.
Expected in CJ's game: at /test/, the clock keeps counting down while the team scored on brings the ball in, except in the last two
minutes. Games feel a little shorter and scores drop by about a third; the dunks are still too many until the dunk tasks.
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
