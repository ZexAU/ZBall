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
12. **Every task has a size** (a time budget, written by the Mediator), set from a count of the work first (M4: 2,540 literals do
   not fit 2 hours).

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
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Open tasks

## M6: Running a curve in the sandbox (a banked stride, not a chain of cuts)
Status: Ready for review        Issue: -        Opened: 16 Dec 2026        Branch: Animation (sandbox)        Size: 3 hours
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
Results (Agent, 16 Dec 2026):
- **Files and commit.** `Animation` fc99f05 (one commit on e6082cc): `tools/anim-sandbox/index.html` (the Curves layer and four
  sliders), `harness/curve-check.py` (new: the checks below), `harness/run.py` and `harness/stick-check.py` (an `--off LAYER` option
  only), `recordings/m6-*.json` (six generated stick scripts: circles r2, r4, r8, a straight sprint, stick jumps of 90 and 180
  deg). Nothing outside `tools/anim-sandbox/` (`git diff --stat e6082cc fc99f05`: 10 files, all there). Pages dispatched on `main`.
- **What was built (all behind the layer "Curves", `LY.curves`, on by default in the sandbox).**
  1. Flick or sweep (`flickTick`, before `cutTick`): a cut or the sharp turn may start only within `flickHold` (0.2 s) after the
     stick direction jumped more than `flickDeg` (35 deg) within `flickMs` (33 ms, Melee's 2-frame window in motion brief 10), or
     came back from neutral in a new direction. Otherwise `cutTick` starts nothing. Measured on CJ's recording before choosing
     35 deg: his circling moves the stick at most 22.9 deg in 33 ms; his reversal at 3.5 s moves it 165 deg in 33 ms.
  2. The curve (`curveStep`, replacing `locomote` on a curve): turn rate aimed for = stick angle ahead of the run / `curveResp`
     (0.25 s); radius limited by Brief 2 (sideways grip 0.9 g at 1 m, 0.7 at 2 to 3 m, 0.5 at 6 m, 0.4 at 17 m, log-interpolated)
     and by v_max(r) = V0 x min(1, 0.746 (r g / V0^2)^0.363), V0 = the top-speed slider; he slows along the curve to the speed the
     asked radius allows (braking at the sandbox's own `brakeRate`), never cuts for it. Agility scales both limits: 0.85x at 25,
     1x at the default 70, 1.1x at 99 [est.]. The facing turns with the run (turn rate fed forward).
  3. Lean and feet: landing spots on the arc (chord, not tangent), laid out across the path; both feet outside the centre of
     mass's path by COM height x tan(lean), tan(lean) = v^2 / (g r); the outside foot half a stance width wider again at 0.5 rad
     lean [est.]; hips lower by leg x (1 - cos lean); the inside foot's contact 10% longer at 0.5 rad lean (Brief 2: 7 to 13%).
     The lean and layout follow the turn rate eased over 0.1 s. Per-step sway: the sandbox's existing pelvis roll and sway.
  4. **Three of the sandbox's own rules needed the curve's facts, each changed on a curve only** (I changed the judge in one; the
     Mediator should weigh it): (a) the step check (`physCheck`, "balance point outside the new foot") now takes the balance point
     back from the centre by height x the planned sideways acceleration / g; without it every leaning step on a circle was a
     "bad step" and a fall (8 to 9 per circle at r 2 and 4); (b) the overstretch catch measures the stretch along the leaning leg
     (it had lifted feet placed outward on purpose); (c) the no-crossing rule measures across the curve from its centre and against
     where a swinging foot will land (across the facing, a planted foot behind on a bend looked crossed and pulled the inside foot
     under the body, which halved the lean).
- **Pass 1 (CJ's recording, Curves on).** Cuts: one, at 3.64 s, 173.3 deg, the sharp turn (script). None from 6.7 to 14.0 s.
  Before (Curves off, the same file): 11 cuts, 9 of them between 6.7 and 14.0 s.
- **Pass 2 (sideways acceleration and lap speed).** Worst step on any curve against Brief 2's cap at the radius run: recording
  0.9995 of the cap (12.31 s, 0.6885 g at r 3.12 m, 4.59 m/s); circles 0.9998, 0.9998, 0.9993. Never over. Laps of the recording
  from 6.7 s: lap 1 6.70 to 10.91 s, r 2.304 m, 3.450 m/s against v_max 4.159; lap 2 (partial, 4.55 rad to 14.0 s) r 2.267 m,
  3.332 against 4.134. Both within v_max.
- **Pass 3 (steady circles; full stick and R2, stick sweeping steadily; judged 8 to 14 s).**
  | Asked | Sweep, rad/s | Speed min / mean / max, m/s | Spread | Radius run, m | v_max(r) Brief 2 | Mean vs v_max |
  |---|---|---|---|---|---|---|
  | r 2 | 1.853 | 3.685 / 3.700 / 3.705 | 0.56% | 1.997 | 3.948 | -6.3% |
  | r 4 | 1.230 | 4.888 / 4.912 / 4.920 | 0.65% | 3.993 | 5.078 | -3.3% |
  | r 8 | 0.761 | 6.009 / 6.064 / 6.085 | 1.26% | 7.968 | 6.525 | -7.1% |
  (Below v_max because the grip cap is the tighter of the two limits at these radii for an 8.5 m/s body: 3.70, 4.92, 6.08 m/s.)
- **Pass 4 (lean; the line from each planted foot to the drawn centre of mass, de Leva as M5, mean over 8 to 14 s).** r 2:
  35.02 deg against 34.95 predicted (+0.07; 494 samples); r 4: 32.34 against 31.63 (+0.70; 432); r 8: 25.60 against 25.20 (+0.40;
  400). Brief 2 warns the formula overpredicts on tight real turns (r 3.5 m and under); the sandbox follows the formula, as the
  pass line asks.
- **Pass 5 (falls on).** Falls and slips: recording 0 and 0, circles 0 and 0 each (before, Curves off: recording 3 falls; circles
  10, 7, 1). Joint-limit hits per second on the curve: recording 1.42 (over 11.23 s of curve), circles 1.30, 1.45, 1.59; the
  straight sprint 2.00. **Balance (M5's tool, `balance.py` on the scripts): medians equal, the tail is not.** Drawn centre
  against the feet's midpoint along travel, p10 / median / p90 in cm: straight sprint -19 / +17 / +43, behind the rear heel
  22.5% of steps; circle r 8 -21 / +18 / +46, 23.0%; r 4 -25 / +18 / +48, 24.9%; r 2 -31 / +16 / +53, 27.1%. So on r 4 and r 2
  the centre is behind the feet a little more often and further at the 10th percentile: **this part of line 5 is not met.**
  The same comparison against a straight run at each circle's own speed (r 2: 3.64 m/s, -22 / +17 / +39, 22.7%; r 4: 4.87 m/s,
  -19 / +18 / +41, 22.7%) shows it is the curve, not the speed. Not the inside foot's longer contact (with it removed: r 2
  -31 / +16, 28.5%). Cause not found.
- **Pass 6.** Stick jump of 90 deg at sprint speed: a plain cut (90.0 deg, at 3.00 s). Stick jump of 180 deg: the sharp turn
  (180 deg, script). The 90 cut has one slip and fall, also with Curves off (old behaviour, not a curve).
- **Pass 7 (Curves off).** The nine tests (`run.py ... tests Walk,...,Juke --off curves`): byte-identical to before (the same file
  as M2's and M5's baseline, md5 87976851bdb8740efe90b2b0fd5dd76d). `stick-check.py --off curves`: exit 0 (every difference 0).
  The old page (e6082cc) against the new one with Curves off, every recording in `recordings/` played: the path's largest
  difference 0 in all seven.
- **With Curves on, the nine tests:** Defense, Jump, Backflip, Spin the same. Walk, Jog, Sprint: the same counts, the worst values
  differ in the 13th digit (small heading corrections now go through the curve). Cuts (its course sweeps between waypoints, now
  curves): slips 2 to 3 (worst 1.87 to 2.60), joint hits 22 to 24 (worst 11.2 to 24.6 deg, a hip extension at 9.29 s). Juke:
  slips 4 to 2, joint hits 13 to 13 (worst 12.3 to 10.4), steps 1 to 1. The Cuts test is worse; not looked into.
- **Determinism:** `curve-check.py` run twice: identical output (md5 60a948e37b1130f6de69dbe4942b6131). Command (repo root,
  `Animation`): `python3 tools/anim-sandbox/harness/curve-check.py tools/anim-sandbox/index.html` (add `--off curves` for the
  before numbers; `--write-scripts` rewrites `recordings/m6-*.json`).
- **Stop condition:** not hit. The flick read adds no wait: the decision is made on the step the stick arrives (the 33 ms
  window looks back). The trade-off: a stick moved fast but under 35 deg per 33 ms is read as a curve (a fast curve, not a cut).
- **Not done:** the head leading the turn, the inside leg's extra hip adduction (Brief 2), and the curve's tail of the balance
  numbers above. Not checked with a real controller or by eye (no contact sheets made).
- **What CJ should expect (for the Mediator to confirm):** at /test/sandbox/, sweeping the stick round runs a circle without the
  stutter-cuts, leaning in and slowing to what the bend allows; a flick still cuts, a reversal still does the 180. "Curves" in
  the layers panel turns it off.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M7: The bot asks its body before it goes for a dunk
Status: Ready for review        Issue: -        Opened: 16 Dec 2026        Branch: main        Size: 1.5 hours (one decision line, a switch, a counting run)        For: the Agent project's second chat
Why: CJ, 16 Dec: "i dont believe anything should expect an outcome based on what we give it. it should only action things it can
do. if a player build can't dunk, the bot shouldn't assume it can, this should extend to everything". M4 (archive, Pass 3): the bot
chooses a dunk from its dunk rating and a fixed distance (`src/bot.js` 444: `iq.dunk(P.rateDunk) >= k.dunkRating`,
`dRim - finishGatherTravel <= P.dunkRange - 0.4`, `closing > 1.5`), while a human's R2 dunk asks the body (`finishFor`,
`src/finishing.js` 40 to 47: `dunkWindowFor(a)` and the run-in limit). When the bot's body cannot, the game lays it up and logs
"R2 held, but this body cannot dunk from here: laid up" (`src/finishing.js` 195).
Spec:
1. With the switch on, the bot's dunk choice uses the same body test as the human's R2 (the dunk branch of `finishFor`: the take-off
   window exists and its far edge is within the run-in), for the body the bot controls. The dunk rating stays as the bot's
   willingness (whether it wants to dunk), applied only among dunks its body can do. Where the body cannot dunk, the bot takes the
   layup or shot choice it would take without the dunk, by its existing rules.
2. A counting run (a `tools/` script or `sim/cli.js` options): bot games that report, per build, the bot's dunk decisions and what
   each became (dunk; "cannot dunk from here: laid up"; other).
Must not change: the human's finishing, `dunkWindow`, make chances, any other bot choice.
Switch: `botDunkAsk` in `src/tuning.js` (tuning panel, bots folder, plain tooltip), off by default on `main`; the regression run
with it off is identical except the settings dump line (as M3).
Pass lines:
1. Before (switch off): the counting run over Balanced, Slasher and Big at 1.90 m, and Balanced at 1.50 and 2.40 m (5 seeds each,
   1v1 half court, 1 game per seed; commands under Results) shows the number of bot dunk decisions and how many were laid up
   because the body could not. If that number is 0 in every case, say so and stop: there is nothing to fix.
2. After (switch on, same seeds): bot dunk decisions that end in "cannot dunk from here: laid up": 0 in every case.
3. Dunks made per game by builds that can dunk (Slasher, Big, Balanced at 2.40 m if it can): the mean over the 5 seeds is within the
   seed-to-seed spread (largest minus smallest of the 5, before) of the before mean, or Results explains the difference from the logs.
4. `npm run check` and `npm run sim:test` pass with the switch off; regression identical except the settings dump line.
5. Files: `src/bot.js`, `src/tuning.js`, `src/panel.js`, `src/bugroots.js` if regenerated, the counting script, `docs/STATE.md`
   switch register, `mediator/TASKS.md` (Results).
Reading rule: noise margin is the seed-to-seed spread of the 5 seeds, measured before; line 2 is exact (0). Stop condition: if the
human's test cannot be called for the bot's body without changing `finishFor` or `dunkWindowFor`, stop and say why under Results.
Expected in CJ's game (switch on in the tuning panel): a bot that cannot dunk from where it is no longer charges in holding R2 and
gets laid up; it drives to the layup or shoots, as its other rules say. A bot that can dunk still does, about as often as before.
Short bots stop "going for dunks" they cannot reach.
Results (Agent, 16 Dec, second Agent chat):
**Commits.** `95d4363` (branch `m7-bot-dunk-ask`), merged by PR 312 as `f2396ba`. Status In progress in `676827c`. Play link
republished from `f2396ba` (version 1797420552-661a).
**Files changed** (against Pass 5): `src/bot.js`, `src/tuning.js`, `src/panel.js`, `tools/bot-dunk-count.js` (new, the counting run),
`tools/baseline.txt` (the settings line only, Pass 4), `docs/STATE.md` (switch register row, a line in "Now", one proposal),
`mediator/TASKS.md` (this). `src/bugroots.js`: regenerated, no change (`npm run gen:bugroots`, still 341 bindings; "bugroots.js is
current"). `src/finishing.js` untouched: `finishFor`, `dunkWindow`, `dunkWindowFor` unchanged (stop condition not triggered).
**What was built.**
- `botBodyCanDunk()` (`src/bot.js`, above `BOT_STYLES`): `a = approach(); w = dunkWindowFor(a); left = a.rimDist -
  finishGatherTravel(a); return w.ok && left - w.far <= max(0, a.closing) x P.finRunIn`: the dunk branch of `finishFor`
  (`src/finishing.js` 44 to 47), on `playerBody`/`pl`, which is the body the attacking bot drives. `dunkWindow` is pure (no log, no
  random, no state written), so asking changes nothing else.
- The decision line (`src/bot.js`, `k === 'drive'`): the old conditions unchanged, plus `&& (!(P.botDunkAsk > 0) || botBodyCanDunk())`.
  So the dunk rating (and the existing distance and closing gates) stay the bot's willingness; the body test removes only dunks the
  body cannot do; when it says no, the next line (the existing layup rule) or the drive goes on as before. Choice stated: the old
  distance gate (`dunkRange - 0.4`, closing over 1.5 m/s) is kept rather than replaced by the body test's own run-in reach, so a
  bot does not start dunks from further out than before (Spec 1 asks for the body test; "any other bot choice" must not change).
  `pickPlan` (`src/bot.js` 481, the rim plan weighted by the dunk rating) is not changed: not in the Spec.
- `botDunkAsk` in `src/tuning.js` (0, before `botDecide`) and in the panel's Bot IQ folder, 0/1 like `botSteal`: "Bots dunk only
  when they can (0/1)", with a plain tooltip. Host only: the whole panel is hidden for a guest (`src/net.js` 69). It applies to every
  bot (both sides in a bot game).
**The counting run.** `node tools/bot-dunk-count.js` (switch off) and `node tools/bot-dunk-count.js --set botDunkAsk=1` (on): 1v1 half
court, 10 min, seeds 1 to 5, home builds Balanced, Slasher, Big (presets, 1.90, 1.96, 2.08 m) and Balanced at 1.50 and 2.40 m
(wingspan + 0.08, weight by `weightAtHeight`, ratings pulled to the ceilings). The away side is the game's default opponent in every
run (Balanced ratings on the defender's 1.98 m body, `rolesInit`). Each "<side> bot: dunk" decision in the log is paired with the
first finish line after it: "Dunk (R2 held)", "Layup (R2 held, but this body cannot dunk from here: laid up)", or "Stick mode:
Jump shot" (no finish at the press: neither a dunk nor a layup from there), else other (a foul, the gather stopped, a turnover).
About 17 s a game, 25 games, 6.5 min a run. Repeatable: Slasher seed 1 gave the same counts in a trial run and in the full run.
| Build (home) | Height, dunk rating | Before: decisions / dunk / laid up / jump shot / other | After: decisions / dunk / laid up / jump shot / other |
|---|---|---|---|
| balanced | 1.9 m, 75 | 119 / 56 / 42 / 20 / 1 | 56 / 45 / 0 / 10 / 1 |
| slasher | 1.96 m, 90 | 137 / 101 / 0 / 28 / 8 | 143 / 100 / 0 / 41 / 2 |
| big | 2.08 m, 85 | 100 / 90 / 0 / 10 / 0 | 77 / 59 / 1 / 15 / 2 |
| balanced@1.50 | 1.5 m, 75 | 140 / 0 / 124 / 14 / 2 | 0 / 0 / 0 / 0 / 0 |
| balanced@2.40 | 2.4 m, 75 | 49 / 44 / 0 / 3 / 2 | 40 / 38 / 0 / 2 / 0 |
| Away (default opponent, all 25 games) | 1.98 m, 75 | 623 / 374 / 179 / 49 / 21 | 289 / 244 / 1 / 40 / 4 |

| Build | Dunks per game before (seeds 1 to 5) | mean | spread | After | mean | difference |
|---|---|---|---|---|---|---|
| balanced | 12 13 13 6 12 | 11.2 | 7 | 9 11 8 5 12 | 9.0 | -2.2 |
| slasher | 15 21 28 9 28 | 20.2 | 19 | 13 26 27 20 14 | 20.0 | -0.2 |
| big | 22 11 15 21 21 | 18.0 | 11 | 5 11 12 16 15 | 11.8 | -6.2 |
| balanced@1.50 | 0 0 0 0 0 | 0.0 | 0 | 0 0 0 0 0 | 0.0 | 0.0 |
| balanced@2.40 | 6 9 8 11 10 | 8.8 | 5 | 7 8 11 7 5 | 7.6 | -1.2 |

**Pass 1 (before).** Laid up because the body could not: Balanced 1.90 m **42** of 119 decisions, Balanced 1.50 m **124** of 140
(0 dunks), the default opponent **179** of 623; Slasher, Big and Balanced 2.40 m 0. Not 0 everywhere, so the task went on.
**Pass 2 (after): not met as written.** Laid up after a dunk decision: 0 for Balanced, Slasher, Balanced 1.50 m and 2.40 m, but **1
for Big (seed 2) and 1 for the away side (Balanced build run, seed 4)**: 2 of 605 decisions. Both traced in the log: the bot decides
in its input, the game judges the finish when the shot starts, about 110 to 120 ms later (the shot stick's flick window). Big seed 2,
452.51 s: decision; 452.62 s "Contact ... a legal bump" and "Blocked by wall at 2.57 m/s"; the gather starts at 1.2 m/s and the
finish is laid up. Away seed 4, 913.23 s: decision; 913.35 s gather at 5.1 m/s 4.07 m out during a hand change, laid up. So in both
the body passed the test when the bot asked, and the state changed before the press. The same gap shows as dunk decisions that become
jump shots (after: Balanced 10, Slasher 41, Big 15, Balanced 2.40 m 2, away 40). I did not add a rule to hide it (Agent rules):
proposed follow-up below.
**Pass 3 (dunks per game, builds that can dunk).** Differences against the before spread: Slasher -0.2 (spread 19), Big -6.2 (spread
11), Balanced 2.40 m -1.2 (spread 5), Balanced 1.90 m -2.2 (spread 7): all within. Big's -6.2 is the largest: its decisions fell
from 100 to 77 (the games diverge once any choice changes; Big had 0 lay-ups before, so the body test removed none of its own dunks
in the before games, and these are different games, not the same possessions).
**Pass 4 (switch off).** `node tools/regression.js` before the baseline update: different only at line 129 (the `Tuning: {...}`
settings dump), browser and headless sim. The new baseline with `,"botDunkAsk":0` removed is byte-identical to the old one (`diff`
empty; the two baselines differ in 2 lines, that line out and in). Then `npm run check`: exit 0 ("same as baseline" browser and sim,
"bugroots.js is current"); `npm run sim:test`: exit 0 (2 min 39 s; last lines "half court clear ... ok").
**Not done or not checked.** No browser play with the switch on (the counting run is headless). `pickPlan` still weights the rim plan
by the dunk rating. The JSON from `--json` labels the away rows with the home build's height and dunk rating (`h`, `dunkRating`): a
labelling slip in the tool, the counts are right; the away side is always the default opponent (1.98 m, dunk 75).
**Proposed follow-ups (for the Mediator):** (1) close the decision-to-press gap: the bot asks again while the shot stick is held and
lets go of R2 (taking the layup or the shot its rules give) when the body no longer can, or judges the state the press will see; (2)
the rim plan in `pickPlan` could ask the body too (a Balanced 1.50 m bot still plans for the rim by its dunk rating); (3) fix the
away-row labels in `tools/bot-dunk-count.js --json`.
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
