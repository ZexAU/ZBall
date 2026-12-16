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
| 16 Dec, 22:15 | Sandbox, CJ's pad: sharp turns short of 180 are a jumble of legs; "anything that changes direction uses that animation, and the launch pivots slightly compared to the 180 version" | Two misses (M14, M15); outside review answered 16 Dec 23:40; M17 measures what both reviewers agreed on; pass lines rewritten after it |
| 16 Dec, 22:15 | Sandbox: "i then did a large arc where he stayed quite acceptable, but body leans way too much" (measured: planned lean median 21 deg, up to 36 deg at r 1 m and 2.7 m/s, which is tan(lean) = v^2/(g r); trunk roll median 17 deg) | Paused by CJ, 16 Dec 22:19: "let's pause the lean concern until we get everything else smooth". Open question for then: the amount (less grip, wider or slower arcs) or the way he leans (stiff pole, head tilted) |
| 16 Dec, 22:15 | Sandbox: "he also still sits futher back than his feet although only after running around for a time" (measured: standing root 5.3 cm behind the ankles after running, 0.0 at the start) | M11 (diagnosis) |
| 16 Dec, 22:20 | M8 causes still without a task: (1) the sim's default `oppBuild: 'mirror'` (`sim/sim.js` 45) makes both sides attack with the home build in every headless measurement since 14 Dec; (3) starting a game from the background game can save your build into the away kit (`src/menuplay.js` 92, `src/players.js` 215). The skewed measurements need re-running | After M12 and M9 |
| 16 Dec, 22:20 | CJ's exact symptom (drawn body shrinking and growing with possession) is not reproduced by M8 | Mediator asked CJ for a bug log and how he started the game |
| 16 Dec, 22:28 | From M12: two body conventions (defenders and off-ball players: origin at the reference `FEET`; the attacker: own origin), `FEET` used 36 times in 16 files | Debt; M13 works around it without changing them. A cleanup task later, when it blocks something |
| 16 Dec, 23:19 | From M13's check: the drawn height of a 2.20 m player swings with the role (top 1.70 m defending, up to 1.89 m attacking); a defensive crouch may be the "shrinking" CJ saw | Waiting on CJ's bug log |
| 16 Dec, 23:19 | `npm run check:online` does not repeat in the Agent's workspace (fails on different steps with and without a change) | Not yet a task; a check that does not repeat cannot judge a pass |
| 17 Dec, 00:47 | `tools/mocap/shot-live.js` no longer starts reliably inside `npm run check` (fails on `main` too; passed 16 Dec 23:10) | Not yet a task; with `check:online`, the second check that does not repeat |
| 17 Dec, 00:47 | Bot dunk choice: two misses (M7, M9); the remainder is about 0.8% of dunk choices where the body changes in the one physics step between the bot's input and the press, the same exposure a person's R2 has | Closed by CJ, 17 Dec 01:25 ("Happy to close it"): parity with a person |
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Open tasks

## M18: A cut's braking phase brakes, and lets go when the stick does (sandbox)
Status: Ready for review        Issue: -        Opened: 17 Dec 2026        Branch: Animation (sandbox)        Size: 2 hours (the braking phase's speed and its takeover, one recording, the sweep)        For: the main Agent chat
Why: CJ, 16 Dec: "the release of the stick is the intention to stop"; "i did a bunch of sharp turns that i think should initiate a stop
pivot, but instead the legs go wild"; standing decision: a visible response within about 100 ms of a stick change. M17 (archive, part 4):
in CJ's stand-after-running recording, the 79 deg cut sits in its braking phase from 13.98 to 16.19 s at a constant 2.823 m/s, through
the stick's release at 15.19 s; it leaves that phase only when a foot touches down while the other is in the air on the turn side, and each
touchdown is followed one frame later by an overstretch lift of the other foot, so it waits for the 2.2 s fallback (`sharpTick`,
`tools/anim-sandbox/index.html`, the brake phase and its takeover).
Spec: in the sandbox, inside "Planted cuts".
1. The braking phase brakes: speed falls toward the plan's approach speed at the planned rate from the flick (it never holds speed).
2. The takeover into the penultimate step and the plant does not wait on a foot pattern that the overstretch rule can prevent: it starts
   on the next touchdown of either foot, with that foot taking the role the plan needs (or the plan swapping sides), and an overstretch lift
   never blocks it.
3. Letting go of the stick during the braking phase ends the cut into a stop (the brake continues to standing, no plant, no launch);
   reversing the stick again re-aims, as before the plant.
Must not change: the cut after the plant has started; curves; straight running; "Planted cuts" off.
Switch: inside "Planted cuts" (on in the sandbox).
Pass lines:
1. CJ's stand-after-running recording: the 79 deg cut leaves its braking phase within 0.4 s of the flick (two steps at that speed) and is
   over (exit done) within 1.2 s; speed falls during the braking phase (no 0.25 s stretch at constant speed); after the stick's release at
   15.19 s, the body is braking to a stop within 100 ms; overstretch lifts during that cut: 0.
2. The 21-case sweep (`cut-check.py`): no braking phase lasts more than 0.6 s; the fallback never fires; every M15 result that passed still
   passes (contact, pelvis, direction, visible brake), and falls, slips and catches are no more than M15's (1, 0, 4).
3. A scripted case: run at 4.5 m/s, flick 90 deg, let go 0.15 s later: no plant, a stop; the stop's braking within motion brief 9's
   deliberate-stop range (k 0.65 to 1.0 of the maximal braking for that speed).
4. With "Planted cuts" off: the nine tests and the checks identical to before (exact).
5. Files: `tools/anim-sandbox/` only, and `mediator/TASKS.md` (Results).
Reading rule: deterministic. Stop condition: if the takeover cannot start on either foot without breaking the sharp turn's planned foot
roles, stop and say why.
Expected in CJ's game: at /test/sandbox/, a sharp turn never hangs in a slow jog for seconds: it brakes, plants and goes; and letting go of
the stick in the middle of a turn's brake stops him instead.
Results (Agent, 17 Dec 2026): **built; lines 3, 4 and 5 pass; lines 1 and 2 pass in part** (one timing in line 1, slips and
catches in line 2). Layer stays on in the sandbox (it was).
- **Files and commit.** `Animation` 77dd10e: `tools/anim-sandbox/index.html` (`pcutTakeover`, new; the planted-cut branch in
  `cutTick`; the brake-phase takeover in `sharpTick` routed to it for planted cuts, the plain/180 path unchanged apart from a
  `fellBack` flag the tool reads) and `harness/cut-check.py` (brake-phase time, fallbacks, `--only m18`). Nothing else.
- **What changed (planted cuts only).** (1) The braking phase brakes: above the plan's approach speed at the run's own braking, below
  it at the plan's penultimate rate (at least the braking step's 1 m/s2); it never holds speed. (2) The takeover comes at the next
  touchdown of either foot, whatever the other foot is doing (if the other foot is down it is lifted by the script, so an overstretch
  lift no longer comes first): the outside foot landing is the braking step, as before; the inside foot landing is the penultimate step
  itself, and the outside foot (lifted if down) swings straight to the plant. **One exception, a deviation from Spec 2 for the
  Mediator:** the inside foot is used only if one step can still brake him to the plan's entry speed (speed - entry <= 0.6 g x the
  penultimate time + 0.3 m/s); otherwise it is one more braking step and the outside foot's touchdown, the next one, takes over. Without
  it the 90 deg cut at 6 m/s reached the plant at 4.04 m/s against a planned 0.53 and fell (a bad step at the plant, then a slip), and
  the exits at 90 and 120 deg from 6 m/s were 0.60 and 0.57. (3) Letting go of the stick in the braking phase ends the cut; the plain
  braking carries on to standing. Re-aiming while the stick is held is unchanged.
- **Line 1 (recording 2, `cut-check.py --only m18`):** the 79 deg cut starts at 13.983 s and leaves its braking phase after **0.167 s**
  (pass, 0.4); speed falls through it, 2.815 to 2.657 m/s, longest stretch at constant speed 0 s (pass); exit starts after 0.617 s, but
  **the cut is over (the exit's 0.7 s fade, `TURN.rise`, ended) after 1.325 s, over 1.2 s**: the exit is "after the plant has started",
  which the Spec says must not change, so I left it; if "exit done" means the exit starting, it passes. At the stick's release (15.19 s)
  the cut is in its exit and the speed starts falling 8.3 ms later (pass, 100). Overstretch lifts in the cut: 0 (pass; before: 8, through
  2.3 s of braking phase). Falls inside cuts in this recording: 1 (a slip at 14.72 s); before M18: 0.
- **Line 2 (sweep, 21 cases):** longest braking phase 0.483 s (pass, 0.6); fallback never (pass). Plant contact -1 to +2%, pelvis within
  0.01 rad of 0.45 x angle, run after the launch 0.0 to 3.4 deg, visible brake 25 to 58 ms: all pass, as in M15. Exit share now within
  0.08 in all 21 (M15: 19; 90 at 6 m/s 0.682, 120 at 6 m/s 0.687). **Falls 2, slips 2, catches 6 against M15's 1, 0, 4: not met.** The
  two slips are at 45 and 60 deg from 6 m/s, in the exit (3.6 s, after the hand-back), on drawn-body spikes of 18 to 39 m/s2 that the
  plan does not make (M17, M19's subject); the catches are one overstretch lift each in 150 and 180 at 3 m/s and 45, 60, 90 and 180 at 6
  m/s (M15: 180 at 3, 45, 60, 180 at 6). The 90 at 6 m/s fall of M15 is gone. A variant that also kept the inside foot out under 90 deg
  moved the slips to 45 and 60 deg at 3 m/s and broke recording 2's cut (0.51 s brake, 2 overstretch catches); not kept.
- **Line 3 (scripted: 4.5 m/s, flick 90 deg, let go 0.15 s later):** no cut after the release, no plant; stopped (under 0.1 m/s) 0.717 s
  after it from 3.578 m/s: average braking 4.908 m/s2 against motion brief 9's maximal min(1.7 v0, 5.6 - 0.25 (v0 - 4.5)) = 5.831:
  **k = 0.842** (pass, 0.65 to 1.0). No fall, no slip.
- **Line 4 ("Planted cuts" off), page before M18 (af82e6e) against 77dd10e:** nine tests byte-identical (md5
  2f930c6a82037b7a4838d8a5cc6f8969); `cut-check.py --off pcuts --only sweep` identical (c0aee3affb53bec69fe9298ee6edf292);
  `curve-check.py --off pcuts` identical (cc80f508fa9e643459aff4bc88899d4d); `stick-check.py --off pcuts` exit 0 on both, same
  determinism block. With the layer on, `cut-check.py` twice: identical (b1099e5ae90c09f43c93c63402cfc218).
- **Also seen:** CJ's arc recording's 117 deg cut now spends 0.70 s in its braking phase (the inside-foot exception at that speed) and
  has 1 overstretch catch; its other cuts 0.03 to 0.42 s and 0 catches.
- **Correction on the way, recorded:** my first version wrote a `//` comment in the middle of a line and swallowed `c.tP2=...`, which
  turned the drawn body into NaN in the direct takeover; my first sweep numbers (0 falls) came from that broken build. Fixed before
  this commit; every number above is from 77dd10e.
- **What CJ should expect (for the Mediator to confirm):** at /test/sandbox/, a sharp turn no longer hangs at a jog: it slows, plants
  and goes within about half a second; letting go of the stick during the slow-down stops him. Some fast turns still show a stray
  stretched step or a slip on the way out.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M19: Where the drawn body jumps: legs at their reach limit, in all running (sandbox, measure only)
Status: Open (after M18)        Issue: -        Opened: 17 Dec 2026        Branch: Animation (sandbox tool), main (report)        Size: 2.5 hours (one decomposition over the existing M17 run, per spike)        For: the main Agent chat
Why: CJ, 16 Dec: "the legs lose their mind any time he's not in a direct straight line sprint or 180 brake"; "movements flow from actual
body parts, not faking them". M17 (archive): 435 spikes over 1.9 body weights in the drawn body's implied push (20 Hz filtered), 171 of them
in plain running outside any cut, 204 at a leg's reach limit, vertical peaks up to 21.8 body weights: the drawn body jumps where the plan
does not. Both outside reviewers asked for this split (`mediator/evidence/review-planted-cut-*.md`).
Spec: no change to the sandbox's movement, foot or pose code (read hooks allowed, listed). Over the M17 runs (sweep and both recordings,
"Planted cuts" on), for every spike over 1.9 body weights at 20 Hz:
1. Which part of the drawn body moves the centre of mass in that frame (pelvis, trunk, each thigh, shank, foot, arms; de Leva shares),
   and what set that part's motion (a spring, the IK, a foot plant or lift, the pelvis placement that puts the drawn centre on the plan).
2. For each spike at a reach limit: the leg's needed length against its real length, which joint saturates, and what asked for the reach
   (the foot's plant spot, the pelvis height, the pelvis offset).
3. The same split for the plain-running spikes, by gait phase.
Report in `docs/movement-animation.md` ("Where the drawn body jumps, M19").
Pass lines:
1. Every spike from M17 is accounted for: part, mechanism and event, in a table; the counts add up to 435 (or the number this run finds,
   with why it differs).
2. A check of the decomposition: summing each part's mass share times its acceleration gives the drawn centre's acceleration within 1%
   in every spike frame.
3. For the reach-limit spikes, the needed and real leg length and the requesting term, per spike.
4. Two runs identical; command under Results; no change to the page apart from listed read hooks; nine tests identical with "Planted cuts" off.
Reading rule: deterministic. Stop condition: if a part's motion cannot be traced to its setter without changing the page, list which.
Expected in CJ's game: nothing changes; CJ gets a sentence on what makes the legs jump, and the fix becomes the next task.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M11: Why he stands further back after running (sandbox, measure only)
Status: Open (after M19)        Issue: -        Opened: 16 Dec 2026        Branch: Animation (sandbox tool), main (report)        Size: 1.5 hours        For: the main Agent chat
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

## M20: The headless sim gives each side its own build (no mirror by default)
Status: Ready for review        Issue: -        Opened: 17 Dec 2026        Branch: main        Size: 1.5 hours (one default, the regression and sim baselines, the M8 tool, a re-run list)        For: the Agent project's second chat
Why: CJ, 16 Dec: "they were constantly growing/shrinking ... when i lost the ball i would shrink to a default build"; `CLAUDE.md`: "each
player keeps their own body and colour all game". M8 cause 1 (archive): the sim's default `oppBuild: 'mirror'` (`sim/sim.js` 45, 84ec2ae,
PR 46) makes both sides attack with the home build in every headless rules game since 14 Dec, so the sim stats, rating prices, bot
tendencies and M4's end-height games were measured with swapped bodies (list in `docs/rules.md`, "Body per player, M8").
Spec: the sim's default opponent build becomes the game's own default opponent (as the browser game sets it), so each side keeps its own
build; `mirror` stays available as an explicit setting for the even bot-against-bot tests that want it (`src/rules.js` 40 says why it
exists). Every tool that relied on the mirror on purpose says so and passes `oppBuild: 'mirror'` itself; the rest take the new default.
Must not change: the browser game; `src/`; any tool's result where both sides already had the same build.
Switch: the setting itself (`oppBuild`); the browser regression is untouched. The headless baselines that change are updated in this task,
with the diff explained.
Pass lines:
1. `node tools/body-per-possession.js` (sim, 1v1 and `--two`, you 1.70 m against 2.20 m) with no `--set`: every player "(one size)" in
   `bodySize`.
2. `grep` lists every caller of `Sim.create` or `runMatch` in `tools/` and `sim/`, each marked: takes the new default, or passes `mirror`
   on purpose (with the reason).
3. `node tools/regression.js`: browser "same as baseline"; the headless part either the same or updated with the changed lines explained
   (which possessions, why); `npm run sim:test` passes (its expectations updated only where the swap explains them, each listed).
4. A list, in `docs/rules.md`'s M8 section, of the measurements to re-run, with which are now stale.
5. Files: `sim/sim.js`, the tools that need `mirror` on purpose, `tools/baseline.txt` and sim test expectations if changed, `docs/rules.md`,
   `mediator/TASKS.md` (Results). Nothing in `src/`.
Reading rule: deterministic. Stop condition: if `sim:test` depends on the mirror in a way that cannot be told apart from a real fault, stop
and list the tests.
Expected in CJ's game: nothing changes in the game. Stats from the headless sim (the dashboard's sim games, any rating or bot tuning re-run
after this) come from players with their own bodies.
Results (Agent, 17 Dec, second Agent chat):
**Commits.** `2ff03f2` (branch `m20-sim-own-builds`), merged by PR 338 as `cd61292`. Files changed (Pass 5): `sim/sim.js`, `docs/rules.md`,
`tools/body-per-possession.js` (a comment that said the sim mirrors), `mediator/TASKS.md`. **Nothing in `src/`** (`git diff` of the merge
`-- src`: empty); `tools/baseline.txt` and the sim test expectations unchanged. No play-link republish (nothing it serves changed).
**What changed.** `sim/sim.js` `Sim.create`: `settings: { oppBot: false, oppBuild: 'mirror', ... }` became `settings: { oppBot: false, ... }`,
so the game's own default applies (`DEFAULTS.oppBuild: 'balanced'`, `src/tuning.js` 285, the same as the browser game), with a comment
saying what it was and that `oppBuild: 'mirror'` passed by a caller still gives the even test.
**Pass 1.** `node tools/body-per-possession.js` (1v1) and `--two`, no `--set`: `bodySize` one size for every player ("home1: bodySize heights
1.7", "away1: ... 2.2"; in 2v2 home2 and away2 2.2, the opponent's build, as `rolesInit` sets a 2v2). The tool still prints "CHANGES"
for home1 and away1 because of the capsule (1.70 / 1.90, 2.20 / 1.90): M8's cause 2, which M13's `ownCapsule` handles and which is off by
default; not this task.
**Pass 2.** `grep -rln "Sim\.create\|runMatch\|playGame(\|sim/pool\|sim/match\|sim/sim" tools sim --include=*.js`, each marked in
`docs/rules.md` ("Re-run list after M20"): every caller through `Sim.create` takes the new default; **none passes or needs `mirror` on
purpose** (no tool's own description asks for even builds; `tune-bots.js` gets its fairness by playing both ends of the floor;
`rating-value.js` and `iq-study.js` have passed `oppBuild: 'balanced'` themselves since written). The `createContext` users never had the
mirror and are listed as not affected.
**Pass 3.** `node tools/regression.js`: "Browser: same as baseline", "Headless sim: same as baseline" (it builds its context directly, never
`Sim.create`), so nothing to update. `npm run sim:test`: exit 0, 35 "ok", no expectation edited; against the run from M9 (same code apart
from this change) four printed numbers moved, all rules games where the away side now attacks with its own build: "rules game: same
seed, same game" 14 to 4 points in 8 possessions; "full-court game after others ... equals the same game alone" 14-5 to 4-16; "bots: 29
pivots over 5 games" to 15 (2 violations to 1); "half court clear: 203 defensive rebounds" to 174. Stop condition not met: no test failed.
`npm run check`: exit 1 at `tools/mocap/shot-live.js` "Page did not start" (the known flake the Mediator recorded); every check after it,
run one by one: all exit 0, `shot-live` itself included ("Live shot check passed"), `snapshot-check` (a `Sim.create` user) "Snapshot check
passed".
**Pass 4.** `docs/rules.md`, "Re-run list after M20": stale: `npm run sim` rules games and the dashboard's sim games, `tune-bots` (the bot
tendencies), the block, block-aware, loose-ball and stance studies, `diagnose/collect.js` data, M7's counts, M4's 1v1 games at 1.50, 2.40,
1.20 m. Not stale from the mirror: the rating prices (`rating-value`), `iq-study`, M9's and M13's counts (they passed `balanced`), the
regression, the dunk checks. **Correction of my M8 text:** it listed the rating prices as skewed by the mirror; they were not (they still
carry M8 cause 2). The M8 sentence is left as written, with the correction in the new table.
**Not done:** no stale measurement was re-run (the task asks for the list). Expected in the game: nothing changes.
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
