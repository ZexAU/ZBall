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
4. **Reading rule**, written before the results exist: the noise margin (the measured spread between identical runs, which a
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
12. **Every task has a size** (a time budget, written by the Mediator).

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
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Open tasks

## M5: Where the drawn body's weight really is, against its feet (sandbox, measure only)
Status: Open        Issue: -        Opened: 16 Dec 2026        Branch: Animation (sandbox tool), main (report)        Size: 2 hours
Why: CJ, 16 Dec, driving the sandbox with his pad: "he also falls back under his own weight, i raised it as an issue that his legs
sit in front of the centre of gravity"; "he literally leans back and has to catch himself every few seconds. the legs lose their mind
any time he's not in a direct straight line sprint or 180 brake". Mediator's measurement (requests list): the sandbox judges balance
from its movement root (`PH.com` equals `C.pos`), not from the drawn body, so nothing measures what CJ sees.
Spec: measure and report; no change to the sandbox's movement, foot or pose code.
1. A headless tool (`tools/anim-sandbox/harness/`) that steps the sandbox at 120 Hz from a stick script and, each step, computes the
   **drawn body's centre of mass** from the drawn joints (`computeJ`) with segment masses from a published table (name it: for
   example de Leva 1996), and records: that centre against the feet along the direction of travel (and against the support area
   when both feet are down), its offset from the movement root, the trunk's pitch, every foot lift with its reason (gait clock,
   overstretch, idle step, the cut script; `updateFeet` 622 to 706), and the sandbox's own failure log (`PH.log`).
2. **Judge the judge:** a standing pose gives a centre inside the support; moving the drawn pelvis back by a known amount moves the
   computed centre by that amount times the share of mass that moved (a hand calculation under Results).
3. Run it on CJ's recording (`mediator/evidence/stick-2026-12-16-circle.json`: stand, jog, a 180, sprint, then circles; copy it
   to `tools/anim-sandbox/recordings/`) and on the sandbox's nine tests. Report by phase (standing, start, jog straight, sprint
   straight, 180, circle, stop): drawn centre ahead of or behind the feet (median, 10th and 90th percentile), share of time it sits
   behind the rear foot, trunk pitch, lifts that are not gait-clock steps (count and reason, the "catches"), joint-limit hits.
4. Compare with the reference: Brief 2 and motion brief 9 (the centre of mass sits behind the feet in a stop, about 30 cm in a
   13 m stop; leans forward into acceleration, the trunk 0.72 to 0.86 rad over the first steps; upright to slightly forward at a
   steady run), and say where the sandbox's drawn body differs, by how much, and in which phase.
Write the report as a section of `docs/movement-animation.md` ("The sandbox's drawn balance, M5").
Pass lines:
1. The segment-mass table is named with its source; the judge-the-judge result (standing inside the support; the pelvis shift
   moving the centre by the expected amount within 5 mm) is under Results.
2. Two runs of the tool on the recording give identical numbers (exact).
3. Every phase in part 3 has every number, for the recording and the nine tests; the command is under Results and the Mediator
   re-runs it on the recording and gets the same numbers.
4. Part 4 names, per phase, whether the drawn centre is where the reference puts it, with the numbers side by side.
5. `git diff` shows no change to the sandbox page's code outside test hooks it needs to read values (each hook listed); the
   sandbox's own tests give byte-identical results before and after (as in M2).
Reading rule: deterministic (exact repeats). Stop condition: if the drawn joints cannot be computed headless step by step, say why
under Results and stop; the Mediator writes the next task around it.
Expected in CJ's game: nothing changes. CJ gets a short answer: whether the legs really are ahead of the body's weight, by how much,
in which moves, and how often a "catch" step happens.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M6: Running a curve in the sandbox (a banked stride, not a chain of cuts)
Status: Open (after M5: its tool judges line 5)        Issue: -        Opened: 16 Dec 2026        Branch: Animation (sandbox)        Size: 3 hours
Why: CJ, 16 Dec: "straight line mimicking the sandbox functions perfectly as it did. the second you try and run in a circle, it gets
comical"; "the legs lose their mind any time he's not in a direct straight line sprint or 180 brake"; "use the below 2k approximation
for inspiration" (his note: on a wide arc a banked stride, the body tilting into the circle; tightening the stick shifts to an
outside-foot plant and push; ratings decide how tight an arc a player can hold at speed, with a wider radius or a slower speed when
the stick asks for more). Mediator's measurement of CJ's recording (requests list): with the stick 50 to 100 deg ahead of the run,
`cutTick` (`tools/anim-sandbox/index.html` 977 to 986: over 30 deg at over 1.1 m/s) fires a full cut about every 1.75 s; speed swings
7.1 to 2.0 m/s; with falls on he falls at 12.1 s.
Spec: in the sandbox only.
1. **Steer, curve or cut, decided by the stick.** A stick that sweeps round steadily is a curve: the body follows it at the turn rate
   its speed and grip allow. A stick that jumps to a new angle (a fast change, as motion brief 10 reads a flick: the stick's angle
   changing faster than a set rate) is a cut or, past the reversal angle, the sharp turn, as now. Every threshold a slider with a
   plain tooltip, starting from motion brief 10's values where it has them.
2. **The curve is the real one** (Brief 2, "Turning while running"): sideways acceleration capped by radius (about 0.9 g at 1 m,
   0.7 g at 2 to 3 m, 0.5 g at 6 m, 0.4 g at 17 m); when the stick asks for a tighter turn than that at the current speed, he slows
   along the curve to the speed that radius allows (v_max(r) = V0 x min(1, 0.746 (r g / V0^2)^0.363)), never cutting because of it.
   The agility slider widens or tightens what he can hold. The whole body leans in by tan(lean) = v^2 / (g r) about the centre-of-mass
   path, with the per-step sway and the inside leg's longer contact from the same section.
3. **Feet on a curve:** the foot planner places each step on the curve (outside foot wider), so planted feet do not cross or overstretch.
Must not change: straight running, starts, the 180 sharp turn and a stick-jump cut (the sandbox's tests for them give the same results
as before, apart from what a curve now replaces, which Results lists).
Switch: a sandbox setting "Curves" (on by default in the sandbox; off gives today's behaviour exactly: the nine tests and M2's
`stick-check.py` identical with it off).
Pass lines:
1. CJ's recording (`tools/anim-sandbox/recordings/`, from M5) replayed: no cut starts while the stick sweeps round (6.7 to 14.0 s);
   the 180 at 3.5 s still runs the sharp turn.
2. On that circle, sideways acceleration never exceeds Brief 2's cap for the radius run (per step, worst case under Results), and
   the speed on each lap is within Brief 2's v_max for that radius (radius and speed table under Results).
3. A scripted steady circle at fixed stick sweep (three radii: about 2, 4 and 8 m) settles to one speed within 10% (no swings), and
   that speed is within 15% of Brief 2's v_max(r) for the body's top speed.
4. The lean on those circles is within 3 deg of tan(lean) = v^2 / (g r) on the mean (sway excluded), as Brief 2 reports for real
   runners on wide bends.
5. With falls on, the recording and the three circles run with zero falls and zero slips; joint-limit hits per second on the curve
   are no more than on the straight sprint; M5's tool shows the drawn centre of mass on the curve no further behind the feet than on
   the straight sprint.
6. A scripted stick jump of 90 deg at speed still gives a cut, and a 180 the sharp turn (the cut log shows them).
7. With Curves off, the nine tests and `stick-check.py` are identical to before (exact).
8. Files: `tools/anim-sandbox/` only (on `Animation`), and `mediator/TASKS.md` (Results).
Reading rule: deterministic (exact repeats). Stop condition: if a steady curve cannot be told apart from a cut by the stick alone
without a delay CJ would feel (over about 100 ms, motion brief 10), stop and report the measured trade-off; the Mediator takes it to CJ.
Expected in CJ's game: in the sandbox (/test/sandbox/), sweeping the stick round runs a smooth circle, leaning in like a runner on a
bend, slowing only as much as the bend needs; flicking the stick still plants and cuts, and a reversal still does the 180. No
stutter-cuts, no falls on a circle.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M4: Find every place a body size is assumed instead of measured
Status: Ready for review        Issue: -        Opened: 16 Dec 2026        Branch: main (report only)        Size: 2 hours        For: the Agent project's second chat
Why: CJ, 16 Dec: "i dont believe anything should expect an outcome based on what we give it. it should only action things it can
do. if a player build can't dunk, the bot shouldn't assume it can, this should extend to everything"; "sounds more like an
implementation and auditing issue if we used fixed distance before in the dribble". History: the dribble hand used a fixed 12 cm,
so tall players dribbled to their knees (`docs/review-lessons.md`, Dribble row). Diagnose before building: this task measures and
lists; every fix is a later task.
Spec: no change to `src/`. Write the findings as a new section of `docs/physical-limits.md` ("Fixed sizes in the code, M4").
1. **Code audit.** In the files that place, pose or judge a body (`src/anim.js`, `skeleton.js`, `stance.js`, `dribble.js`,
   `handling.js`, `pivot.js`, `finishing.js`, `shooting.js`, `reach.js`, `contact.js`, `defender.js`, `pdefense.js`, `player.js`,
   `teammate.js`, `bot.js`, `botiq.js`, `intercept.js`, `moves.js`), every numeric literal that is a length (m), a height, a time of
   a body movement or a speed, and is not derived from the body's height, leg, arm or wingspan, or a rating. One row each: file and
   line, the value, what it controls, and why it is or is not a problem at 1.50 m and 2.40 m. Tuning values in `src/tuning.js` that
   are sized for one height (for example "the hand sliders are for a 1.9 m player", `src/panel.js` 38) count too.
2. **Measured at the ends.** Run the existing checks with the player at 1.50 m and at 2.40 m (after M3): `check:pose`,
   `check:dribblescale`, `check:dunk`, `check:gather`, `check:limits`, `check:crossover`, and a 1v1 headless game each way. Report
   every failure and its first frame. Then once at 1.20 m (a probe only; outside the range), the same list, reported the same way.
3. **Bots assuming outcomes.** Every place a bot picks an action (shot, dunk, layup, drive, block, steal, rebound) and whether it
   asks the body model (as `dunkWindow` and the block read do) or assumes (file and line, one row each).
Pass lines:
1. The audit lists every numeric literal over 0.01 with a length or time meaning in the listed files that is not built from body
   size or a rating; the Mediator greps three of the files itself and compares (zero missing in those three).
2. Each check in part 2 is reported at 1.50, 2.40 and 1.20 m with pass or fail and, for a fail, the first failing frame or case;
   the commands are under Results so the Mediator can re-run two of them.
3. Part 3 has one row for each action named, with file and line; the Mediator opens five and they say what the row claims.
4. No file under `src/` changes; `npm run check` passes.
Reading rule: the checks are deterministic (a difference between runs of the same check means a flaky check, which is reported, not
averaged). Stop condition: if a check cannot be run at another height without changing it, say which and why, and go on with the rest.
Expected in CJ's game: nothing changes. CJ gets a short list from the Mediator: what breaks for small and tall players, and where
the game assumes instead of measuring. Fixes become their own tasks.
Results (Agent, 16 Dec, second Agent chat):
**Commits.** `31c3474` (branch `m4-fixed-sizes`), merged by PR 309 as `9a1196f`. Status In progress in `f4300b5`.
**Files changed:** `docs/physical-limits.md` (new section 8, "Fixed sizes in the code, M4"), `docs/STATE.md` ("Now"),
`tools/fixed-sizes.js` (new: the literal list), `tools/at-height.js` (new: runs a browser check at another height),
`mediator/TASKS.md` (this). **No file under `src/` changed** (`git diff 699837e 9a1196f --stat -- src`: empty).
**Pass 1 (the audit).** `node tools/fixed-sizes.js` prints every numeric literal over 0.01 in the 18 files, one row each (file, line,
value, category, unit from its comment, code); `--summary` counts; `--file stance` one file. 2,540 literals; a full parser (acorn,
outside the repo) finds the same 2,540 at the same file, line and text (0 missing, 0 extra). Categories by rules written at the top of
the tool: derived 296, angle 209, share/prob 267, text 247, index 6, colour 2, **candidate 1,513**. To compare three files:
`node tools/fixed-sizes.js --file stance` (and any two others) against your own grep.
**Not done:** a written "what it controls, and a problem at 1.50 / 2.40 m?" for each of the 1,513 candidates (told CJ during the
run that it would not fit the 2-hour size). Done instead: section 8.2, 27 judged rows covering the fixed sizes that place, size or
judge a body, and two traps for readers of the list (anchors are scaled in `plAnchor`, `handling.js` 19; `anchorWorld`,
`handling.js` 23, is not, and draws the teammate's and the defender's hands from fixed 1.90 m anchors). By the Pass line as
written, Pass 1 is not met: the per-row judgment exists for the body-sizing rows only.
**Pass 2 (checks at the ends).** Body: wingspan = height + 0.08 m, weight by `weightAtHeight`, ratings pulled to the ceilings.
Full table in section 8.3. In short:
- `check:pose`: 1.50 FAIL (2, first: postup loop 1 frame 322, pelvis-chest bone 0.57 m, was 0.45); 2.40 FAIL (4, first: pivot-jumpstop
  loop 1 frame 57, pelvis 0.53 m off the floor; postup frame 336 bone 0.57, was 0.72); 1.20 pass.
- `check:gather`: pass at all three. Re-run at 2.40: pass, but layup hip sink 6.0% then 5.6%: **not deterministic**.
- `check:crossover` (`--heights`): 1.50 pass, 2.40 pass, 1.20 FAIL ("1.2 m move palm moved 4 cm in one frame", 10), the same on a
  re-run, but one measured range in its stand line differed between the runs: **not fully deterministic**.
- `check:dunk`: `dunk-path-check` 1.50 and 1.20 "pass" with **0 dunks** (no body can dunk; nothing tested); 2.40 FAIL, re-run
  identical: "APEX slam not at the top" 5 of 135 (big, run-up 3 m), "BALL teleports" 5 of 135 (slasher, run-up 1.4 m, 15 cm in one
  step). `dunk-window-check` and `dunk-choice-check` cannot run at another height without changing them (they sweep their own bodies,
  1.80 to 2.25 m).
- `check:dribblescale` and `check:limits` cannot be pointed at another height (own sweeps); both pass; dribblescale's own builds
  reach 2.35/2.40 m, not 1.50 m.
- 1v1 headless game, one each, seed 1 (1.90 m for comparison: 91 to 73, close shots 22/52): 1.50 m 36 to 34, **close shots 0/48**;
  2.40 m 123 to 110, re-run identical, **16 and 19 steals** (2 and 4 at 1.90 m); 1.20 m 20 to 21, close shots 1/57.
**Correction (same chat):** my first browser runs set the height before the animation viewer opened, and the viewer resets every
player to the 1.90 m body (`src/animview.js` 302), so those pose and gather runs were at 1.90 m. I told CJ "pose at 1.50 m passed";
that was wrong. The preload now re-applies the height after the reset and reports the body at the end of the run
("viewerResets":1, height as set); every number above is from the corrected runs.
Commands (from the repo root; `CHROMIUM_PATH` only where Playwright's own browser is missing):
`M4_H=1.50 node --require ./tools/at-height.js tools/pose-check.js` (and `gather-check.js`, with `M4_H=2.40` or `1.20`);
`node tools/crossover-hand-check.js --heights 1.20`;
`node tools/dunk-path-check.js --set plHeight=2.4 --set plWingspan=2.48`;
`node sim/cli.js --rules half --matches 1 --seed 1 --threads 1 --set plHeight=1.5 --set plWingspan=1.58`.
**Pass 3 (bots).** Section 8.4, one row per action: shot (asks: contest and block read from both bodies), dunk (**assumes**:
dunk rating >= 70 and a fixed distance, `bot.js` 444; the game then turns an impossible dunk into a layup, `finishing.js` 40 to 46),
layup (assumes a fixed range, `bot.js` 445), drive (assumes, `bot.js` 355 to 360), block (**assumes**: distance only, `bot.js` 614,
`defender.js` 143), steal (**assumes**: fixed range 1.3 m and ball under 1.4 m, `bot.js` 566), offensive rebound crash (assumes,
`bot.js` 179 to 216), loose ball and rebound chase (asks: reach plus jump, `bot.js` 218 to 233, `intercept.js` 137 to 146),
defender's rebound jump (partly: fixed `defVertical` 0.7 m, `defender.js` 154 to 160).
**Pass 4.** No `src/` change (above). `npm run check`: exit 0, "same as baseline" in the browser and the headless sim, "bugroots.js
is current". A first run failed at `tools/mocap/shot-live.js` ("Page did not start", 60 s timeout) while another check was using the
browser on this two-core machine; the run on its own passed.
**Proposed follow-ups (for the Mediator):** the body's width (`PR` 0.30 m for every height, `player.js` 4) and everything built on
it; the defender's fixed reaches and jump (`defPokeReach`, `botStealRange`, the 1.4 and 1.6 m ball heights, `defBlockRange`,
`defVertical`); the bot's dunk choice to ask `dunkWindow`; the post-up and jump-stop trunk at both ends (pose fails); why a 1.50 m
player makes 0/48 near the rim; steals at 2.40 m; the two checks that do not repeat exactly (gather, crossover); the per-row
judgment of the remaining literal candidates, if wanted.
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
