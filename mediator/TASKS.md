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
| 16 Dec, 21:22 | M4 finding: `check:gather` and `check:crossover` do not repeat exactly between runs | Not yet a task; a check that does not repeat cannot judge a pass |
| 16 Dec, 21:48 | From M5: starts far too upright (trunk 0.22 rad against about 0.8 rad in real starts), matching CJ's start concern ("his entire body remains stiff, one leg pushes") | Not yet a task; sandbox, after M6 |
| 16 Dec, 21:48 | From M5: in the 180 the trunk leans back 19% of the time and the weight sits over or ahead of the feet while braking (real players keep it behind) | Not yet a task; sandbox, after M6 |
| 16 Dec, 22:00 | Found by the Mediator checking M7: in the 1v1 sim setup (`runMatch`, `defender: true`), the side on the ball attacks with the home build's body (log: "1.50 m attacking ... 1.98 m defending" on both sides' possessions; the away side never dunks in the 1.50 m runs). Against `CLAUDE.md`: "each player keeps their own body and colour all game" | Confirmed by CJ in his games, 16 Dec 22:07: "when i lost the ball i would shrink to a default build, when i gained it again i would become large again as my build dictated". M8 (diagnosis) |
| 16 Dec, 22:00 | M7 follow-ups (Agent): the bot asks the body again up to the press (decision-to-press gap: 2 of 605 dunk decisions laid up, and dunk decisions turning into jump shots); `pickPlan`'s rim plan asks the body too; fix the counting tool's away-row labels | Gap: M9. Others later |
| 16 Dec, 22:08 | From M6: on tight circles (r 4 and 2 m) the drawn centre sits behind the feet a little more often and further than on a straight sprint (p10 -25 and -31 cm against -19); cause unknown; no real-world reference for forward-back balance on a curve | Next sandbox task, after CJ says how he wants it judged |
| 16 Dec, 22:08 | From M6: with Curves on, the sandbox's Cuts test is worse (slips 2 to 3, worst joint 11 to 25 deg); the 90 deg stick-jump cut slips and falls (also before M6) | Not yet a task |
| 16 Dec, 22:15 | Sandbox, CJ's pad: sharp turns short of 180 are a jumble of legs; "anything that changes direction uses that animation, and the launch pivots slightly compared to the 180 version" | M15 (M10 stopped on a Spec contradiction; M14 built, stopped on the plant's push) |
| 16 Dec, 22:15 | Sandbox: "i then did a large arc where he stayed quite acceptable, but body leans way too much" (measured: planned lean median 21 deg, up to 36 deg at r 1 m and 2.7 m/s, which is tan(lean) = v^2/(g r); trunk roll median 17 deg) | Paused by CJ, 16 Dec 22:19: "let's pause the lean concern until we get everything else smooth". Open question for then: the amount (less grip, wider or slower arcs) or the way he leans (stiff pole, head tilted) |
| 16 Dec, 22:15 | Sandbox: "he also still sits futher back than his feet although only after running around for a time" (measured: standing root 5.3 cm behind the ankles after running, 0.0 at the start) | M11 (diagnosis) |
| 16 Dec, 22:20 | M8 causes still without a task: (1) the sim's default `oppBuild: 'mirror'` (`sim/sim.js` 45) makes both sides attack with the home build in every headless measurement since 14 Dec; (3) starting a game from the background game can save your build into the away kit (`src/menuplay.js` 92, `src/players.js` 215). The skewed measurements need re-running | After M12 and M9 |
| 16 Dec, 22:20 | CJ's exact symptom (drawn body shrinking and growing with possession) is not reproduced by M8 | Mediator asked CJ for a bug log and how he started the game |
| 16 Dec, 22:28 | From M12: two body conventions (defenders and off-ball players: origin at the reference `FEET`; the attacker: own origin), `FEET` used 36 times in 16 files | Debt; M13 works around it without changing them. A cleanup task later, when it blocks something |
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Open tasks

## M15: The plant loads the floor, so it can push as hard as a real plant (sandbox)
Status: Open        Issue: -        Opened: 16 Dec 2026        Branch: Animation (sandbox)        Size: 3 hours (the plant's vertical plan and push limit, then M14's sweep re-run)        For: the main Agent chat
Why: CJ, 16 Dec: "i propose anything that changes direction uses that animation ... this should cover the worst issue where a turn but
not quite 180 becomes a jumbled mess of legs"; "the actual game needs to follow realism, with hard stops"; "looking good is secondary as long
as the movements flow from actual body parts". M14 (archive, Not done): the planned cut works on contact time, pelvis and response, but from
90 deg at speed it cannot leave at the real exit speed, because the plant's push is a fixed share of body weight (`plantAcc`, 918) while the
slip judge (1375 to 1376) correctly allows horizontal push up to mu x (g + vertical acceleration). Real plants load the floor: Brief 2,
first braking step 3.97 body weights vertical with 1.84 horizontal; motion brief 9, jump stop 1.85 vertical with 1.26 backward, 90 and 180
deg plants about 0.87 to 0.90 horizontal on average; plant knee to 1.1 to 1.2 rad and penultimate to 1.8 to 2.1 rad.
Spec: in the sandbox only, inside the "Planted cuts" layer (M14).
1. The planned cut gives the centre of mass a vertical plan through the penultimate step and the plant: it arrives falling into the plant
   and drives up out of it, so the floor's push-back (g + vertical acceleration) rises; the plant's horizontal push is limited by mu times
   that push-back, not by a share of body weight. Knee bends within the references above. Values as sliders with their source or [est.].
2. With that limit, plan the entry speed, contact time and exit as M14 does, aiming at the references (contact 0.10 + 0.0023 x angle s;
   exit share 100 / 72 to 77 / 55% at 45 / 90 / 180 deg).
Must not change: the slip judge (`physCheck`, `PH.need`, mu) and every other judge; curves; straight running; anything with "Planted cuts" off.
Switch: "Planted cuts" (sandbox layer), **on by default in the sandbox from now on**, finished or not, so CJ can test it (CJ, 16 Dec: "i mentioned it should default on for testing purposes"); off gives the page before M14 exactly. Turn it on in this task's first commit.
Pass lines (with `cut-check.py`, falls on, agility at the default):
1. The sweep (45, 60, 90, 120, 135, 150, 180 deg at 3, 4.5 and 6 m/s): plant contact within 15% of 0.10 + 0.0023 x angle s; exit share
   within 0.08 of the reference at that angle (interpolated between 45, 90 and 180); run after the launch within 5 deg; flick to first
   visible brake 100 ms or less; catch lifts 0; falls 0; slips 0.
2. In every sweep case, the peak vertical push at the plant is no more than 4.0 body weights (Brief 2's measured 3.97) and the peak
   horizontal push no more than 1.9 (1.84 measured); the plant's knee bend stays within the references above (table under Results).
3. CJ's two recordings: every cut planted; catches during cuts 0; falls and slips during cuts 0; M5's tool, cut phase: drawn centre
   behind the rear heel no more often than with the layer off (both numbers).
4. `git diff` shows no change to `physCheck` or any other judge (the Mediator reads it).
5. With "Planted cuts" off: the nine tests, `stick-check.py`, `curve-check.py` and `cut-check.py` identical to the page before M14 (exact).
6. Files: `tools/anim-sandbox/` only, and `mediator/TASKS.md` (Results).
Reading rule: deterministic (exact repeats). Stop condition: if the vertical loading needed at some angle and speed goes past line 2's
limits, stop and show the table: then the references themselves disagree there, and the Mediator takes it to an outside review (rule 11).
Expected in CJ's game: at /test/sandbox/ with Planted cuts on, a sharp turn at speed drops into the plant and drives up and out the new
way at the real speed for that angle, without slipping or falling; a 60 deg turn pivots slightly, a 180 turns fully; the body reacts at once.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M11: Why he stands further back after running (sandbox, measure only)
Status: Open (after M15)        Issue: -        Opened: 16 Dec 2026        Branch: Animation (sandbox tool), main (report)        Size: 1.5 hours        For: the main Agent chat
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

## M13: Own-size collision body for defenders and off-ball players (offset collider)
Status: Ready for review        Issue: -        Opened: 16 Dec 2026        Branch: main        Size: 2 hours (one function, a game-start call, the probe, the regression runs, the 20-game comparison)        For: the Agent project's second chat
Why: CJ, 16 Dec: "when i lost the ball i would shrink to a default build, when i gained it again i would become large again as my build
dictated". `CLAUDE.md`: "each player keeps their own body and colour all game". M8 cause 2 and M12 (archive): defenders and off-ball
players get the 1.90 m reference capsule (`src/players.js` 125); giving them their own capsule moves the body's origin, which 36 uses of
`FEET` (16 files) read as the reference, so the drawn feet and every reach left the floor. Mediator's decision: keep the origin, size the
collider.
Spec: with the switch on, `bodyResize` for a defender or off-ball player keeps the body's origin where the reference puts it and gives
its collider the player's own size, offset inside the body so the collider's bottom is on the floor and its top at the player's own
height. The attacker's own capsule (`applyPlayerSize`) and the change between the two at a role change stay consistent; players who start
the game in a role they keep get their own collider at game start. No `FEET` site changes. Online: say how the guest gets it.
Must not change: drawing, reach, blocks, contact heights (they read `FEET`, which stays right); anything with the switch off.
Switch: `ownCapsule` in `src/tuning.js` (tuning panel, plain tooltip), off by default on `main`, on at /test/'s deploy; regression with it
off identical except the settings dump line.
Pass lines:
1. `node tools/body-per-possession.js --browser`, 1v1 and `--two`, you 1.70 m against 2.20 m and the reverse, switch on: every player's
   collider is their own height on every possession, from the first ("one size"); every collider's bottom within 0.03 m of the floor.
2. The same run: the drawn rig's lowest joint per player equals its value with the switch off, within 0.01 m, on every possession (no
   sinking, no floating).
3. The same on the `Animation` build (planted gait on), 1v1.
4. Switch on: `npm run sim:test` and `npm run check:online` pass; a 20-game 1v1 comparison (seeds 1 to 20, you 1.70 m against 2.20 m,
   `--set oppBuild=balanced`) reports box-outs, post-ups, blocks and rebounds before and after with the seed-to-seed spread (reported,
   not passed on a number).
5. Switch off: `node tools/regression.js` identical except the settings dump; `npm run check` passes.
6. Files: `src/players.js`, `src/tuning.js`, `src/panel.js`, `src/rules.js` only if the game-start call lands there, the deploy step for
   /test/, `src/bugroots.js` if regenerated, `docs/STATE.md` switch register, `mediator/TASKS.md` (Results).
Reading rule: lines 1 to 3 exact within the stated tolerance. Stop condition: if the offset collider breaks the guest's snapshot, a rule
(pivot, box-out, out of bounds) or the physics step, stop and say which.
Expected in CJ's game (/test/): a big build stays big when it loses the ball; it boxes out, blocks and bumps with its own size on defence;
a small build defends with its own small body. Nothing is drawn differently.
Results (Agent, 16 Dec, second Agent chat):
**Commits.** `64f081b` (branch `m13-own-collider`), merged by PR 319 as `d3758bd`. Status In progress in an earlier commit on `main`.
Play link republished from `d3758bd` (version 1797425258-0546).
**Files changed** (against Pass 6): `src/players.js`, `src/rules.js` (the game-start call), `src/tuning.js`, `src/panel.js`,
`.github/workflows/pages.yml` (the /test/ deploy step), `docs/STATE.md` (switch register row, a line in "Now"), `tools/baseline.txt`
(settings line only), `tools/body-per-possession.js` (the collider bottom now read from the collider's own position, needed because
the collider sits off the body's origin), `mediator/TASKS.md`. `src/bugroots.js`: regenerated, no change. No `FEET` site changed.
**What was built.** `ownColFit(p)` (`src/players.js`, after `bodyResize`): for a player not attacking, with `ownCapsule` on, the
collider becomes `capsule(own, PR).setTranslation(0, own - PH, 0)` with `own = max(0.2, bodySize(p).h / 2 - PR)`. The body's origin
stays where `bodyResize(p, PH)` put it (the reference), so every `FEET` reader (drawing, reach, blocks, contact, fouls, rules) is
unchanged; the collider's bottom is on the floor and its top at the player's own height. It keeps the collider's enabled state, and
updates `defCol` / `mateCol` when the player is the bound defender or off-ball teammate (`ctxSave` copies those back). The fit is keyed
on the collider object, so a collider remade at a role change is fitted again; with the switch off and no fit made, it does nothing
(no world change). Called from `roleEnter` (after the reference resize), `playerColMake` (colliders made later, 2v2) and `ownColAll()`
from `rulesStart` (`src/rules.js` 110, guarded) and from the panel slider (turning it off puts the reference collider back). Becoming
the attacker: `applyPlayerSize` already makes a centred own capsule and moves the origin, because the record's `ph` stays `PH`.
Setting: `ownCapsule: 0` (`src/tuning.js`), panel Player folder "Own body on defence (0/1)" with a plain tooltip.
**Online:** the guest steps no physics (`src/net.js` 7: it draws the host's state from snapshots), so colliders exist only in the
host's game; nothing new is sent. The guest's drawing reads the same size values and `FEET` as before.
**Pass 1.** `node tools/body-per-possession.js --browser --you 1.70 --set defHeight=2.2 --set defWingspan=2.28 --poss 6 --set
ownCapsule=1` (and `--you 2.20 --set defHeight=1.7 --set defWingspan=1.78`, and both with `--two`): every player "(one size)" in all
four runs, collider = own height at every possession from the first (checked per row: |capsule - bodySize h| < 0.005), every collider
bottom 0.020 m above the floor. With `ownCapsule=0` the same runs show the old "CHANGES" (1.90 m on defence and off the ball).
**Pass 2.** Lowest drawn joint, switch on against off, same player and possession index: worst difference **0.000 m** in all four runs
(the on and off games drift apart in time in three of the four, by a few frames; the drawn feet still match exactly).
**Pass 3.** The `Animation` build (`af7856b`) in a throwaway worktree with the M13 patch applied (clean) and the planted gait set as
/test/ deploys it, 1v1 you 1.70 m against 2.20 m: on: both players "(one size)", bottom 0.020 m, lowest joint on against off worst
0.000 m; off: both "CHANGES".
**Pass 4.** Switch on (default set to 1 locally, run, set back): `npm run sim:test` exit 0. `npm run check:online` **failed on the first
run** ("no countdown on both screens: host RESUMING IN 2..., guest PAUSED BY HOST") and **passed on the second** ("Online test passed").
With the switch off it also failed once, on a different step ("the host did not grade the friend's shot with their own hold time"):
the online check is not repeatable in this two-core workspace (two headless tabs), independent of M13. 20-game comparison
(`/home/claude/m13/compare.js`, scratch; `runMatch`, seeds 1 to 20, 1v1 half court, you 1.70 m 76 kg against 2.20 m 127 kg,
`oppBuild: 'balanced'`, counted from the log and the box score):
| Per game (20 games, seeds 1 to 20) | Off: mean | Off: spread (max - min) | On: mean | On: spread | On - off |
|---|---|---|---|---|---|
| boxOuts | 26.85 | 14 (19 to 33) | 28.05 | 20 (18 to 38) | 1.20 |
| postUps | 51.40 | 33 (41 to 74) | 46.40 | 33 (30 to 63) | -5.00 |
| blocks | 8.65 | 11 (2 to 13) | 13.95 | 18 (4 to 22) | 5.30 |
| oreb | 17.40 | 12 (9 to 21) | 18.85 | 20 (8 to 28) | 1.45 |
| dreb | 41.90 | 16 (34 to 50) | 44.90 | 19 (35 to 54) | 3.00 |
| contacts | 140.75 | 77 (111 to 188) | 134.20 | 46 (112 to 158) | -6.55 |
scores off: 75-122 75-121 52-103 52-101 72-118 91-137 85-140 87-125 73-103 73-108 83-144 74-131 64-104 77-111 39-94 66-90 83-104 83-122 76-111 88-108
scores on:  82-103 90-113 83-96 87-116 75-99 65-111 74-133 104-114 65-117 107-109 114-140 83-104 109-135 67-98 86-113 71-117 79-108 118-138 87-106 74-122
Reported, not judged: every difference is within the off run's seed-to-seed spread; blocks rose the most (8.65 to 13.95 a game).
**Pass 5.** Switch off: `node tools/regression.js` "different" only at line 129, the settings dump; the new baseline with
`"ownCapsule":0,` removed is byte-identical to the old (2 differing lines, that one out and in). `npm run check`: exit 0 ("same as
baseline" browser and sim, "bugroots.js is current").
**/test/:** the deploy step turns `ownCapsule` on only when `Animation`'s `tuning.js` has the line, so **/test/ has it after `main` is
merged into `Animation`**; until then the deploy warns and /test/ runs without it. I did not merge into `Animation` (the first Agent
chat works on it now).
**Not done or not checked:** the comparison script is in scratch, not the repo (the M8 probe is the committed tool); `check:online` was
not run a second time with the switch off; a pause-menu build change mid-game refits only at the next role change (stated, not
measured); the sim's mirror default (M8 cause 1) is untouched.
**Proposed follow-ups:** merge `main` into `Animation` so /test/ gets it; why blocks rose with own-size bodies (the hand contact did not
change; more defenders in reach after contact, or different games); make `check:online` repeatable.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M9: The bot keeps asking its body until the press
Status: Open (after M13; count with `--set oppBuild=balanced`, M8 cause 1)        Issue: -        Opened: 16 Dec 2026        Branch: main        Size: 1.5 hours        For: the Agent project's second chat
Why: CJ, 16 Dec: "it should only action things it can do. if a player build can't dunk, the bot shouldn't assume it can". M7 (archive,
Not done on line 2): the bot asks its body when it decides, but the finish is judged 110 to 120 ms later at the press; a bump or a
hand change in between left 2 of 605 dunk decisions laid up, and dunk decisions also end as jump shots (with the switch on: Slasher
41 of 143, Big 15 of 77, Balanced 10 of 56).
Spec: with `botDunkAsk` on, the bot's dunk decision is re-checked by the same body test (`botBodyCanDunk`) on every step until the
press; if the body can no longer dunk, the bot lets go of R2 before the press and takes the finish its existing rules give from there
(layup or drive), as a human would by releasing R2. Measure first why dunk decisions end as jump shots (the finish judged at the press
gives none, `finishFor` returns null: from the log, which condition: range, closing speed or the gather), and say whether the re-check
covers it.
Must not change: `finishFor`, `dunkWindow`, make chances, the human's controls; with the switch off, nothing.
Switch: `botDunkAsk` (M7), off by default on `main`.
Pass lines:
1. Before (switch on, M7's code): the counting run (`tools/bot-dunk-count.js --set botDunkAsk=1`, its five builds, seeds 1 to 5)
   gives M7's numbers, and Results names, from the logs, the cause of each dunk decision that ends as a jump shot (counts by cause).
2. After: dunk decisions that end "cannot dunk from here: laid up": 0 in every build and on the away side, over seeds 1 to 10.
3. After: dunk decisions that end as a jump shot: counted by cause; any left are explained from the logs (none of them because the
   body could not dunk at the press).
4. Dunks per game for builds that can dunk: within the before spread over seeds 1 to 5, or explained.
5. With the switch off, the regression is identical except the settings dump; `npm run check` and `npm run sim:test` pass.
6. Files: `src/bot.js`, the counting tool if extended, `mediator/TASKS.md` (Results).
Reading rule: lines 2 is exact (0); noise for line 4 is the seed spread, before. If M8 changes the bodies the bots use, run the before
count again on top of M8's fix and say so. Stop condition: if letting go of R2 before the press is not possible in the bot's input
without a new control path, stop and describe it.
Expected in CJ's game (switch on): a bot never ends a dunk attempt with a layup it did not choose; if it gets bumped out of a dunk, it
takes the layup or drive it would have chosen.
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
