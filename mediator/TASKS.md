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
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Open tasks

## M2: Drive the sandbox with a controller and with a recorded stick
Status: Ready for review        Issue: -        Opened: 16 Dec 2026        Branch: Animation (sandbox), main (workflow, briefs)        Size: 2 hours
Why: CJ, 16 Dec: "i wanted the sandbox to become the movement, or at least ensure our game can map the systems to match, rather
than haphazardly approximating"; plan phase 0 and 1 (Decisions Part B, movement plan). M1 part d: the sandbox takes no stick, only
mode keys and a demo reel (`readInput`, `tools/anim-sandbox/index.html` 463), so CJ has never felt it with a controller and no tool
can drive the sandbox and the game with the same stick moves.
Spec: input only. How the sandbox moves must not change: no edit to its movement, foot or pose code, only to where its input comes
from.
1. **Controller.** A connected pad drives `readInput` the way the game reads it: the left stick through the game's radial dead zone
   (0.15, rescaled; `src/input.js` 49 to 52), R2 sprint (`src/input.js` 39), the stick's direction relative to the camera as in the
   game. Stick magnitude and R2 become the sandbox's direction, mode and speed cap by the game's own rule for stick to target
   speed (find it in `src/player.js` or `src/stance.js` and cite it). Walk, jog and sprint only; defence and the move keys stay on
   the keyboard. With no pad touched, the keys and demo reel work as before.
2. **Recorded stick.** A stick script format (time step, stick x and y, R2) that drives `readInput` in place of the pad; a Record
   button that saves the pad's input each 120 Hz step to that format (download), and a Play control that loads a script and
   steps the sandbox at a fixed 120 Hz, independent of real time, from a reset start. Playback must be deterministic: if anything
   in the movement path uses `Math.random` or real time, list it under Results and stop before changing it.
3. **A link CJ can open.** Serve the sandbox from the `Animation` branch at https://zexau.github.io/ZBall/test/sandbox/ (the Pages
   workflow on `main`, `.github/workflows/pages.yml`, which today copies only the game).
4. **Research results.** Commit CJ's two Claude Docs, exported as markdown and unedited, as
   `docs/handoff-assets/research-briefs/motion-brief-9-result.md` (https://claude.ai/artifact/WRk4oPkDE9ZUxq3KdMctqA) and
   `motion-brief-10-result.md` (https://claude.ai/artifact/N9BKwghWA68vHGrTKn6gsq) and `motion-brief-11-result.md`
   (https://claude.ai/artifact/4vS6c3L9e1Vev8Xzot413B), and list them in that folder's list (added before M2 started).
Switch: none in the game (no `src/` change). In the sandbox the pad is used only once it is touched; keys and demo are the default.
Pass lines:
1. The sandbox's movement code is untouched: `git diff` of the sandbox file shows changes only inside `readInput`, new input,
   record and play code, and UI; the Mediator reads the diff.
2. The sandbox's own isolated tests (the TEST control, around line 1289) give the same result for every move before and after the
   change; both results under Results.
3. Determinism: one stick script (a 180, a stop by release, a 90 cut and a start from standing, about 10 s) played twice gives the
   same centre-of-mass path, frame for frame (largest difference 0), from a headless run (Node or headless Chromium; the command
   under Results so the Mediator can re-run it).
4. A pad session recorded live and then played back gives the same path as the live run (largest difference 0 at each step), or
   Results says exactly why it cannot and what the difference is.
5. The dead zone, sprint button and stick-to-speed rule in the sandbox are the game's: each named with the game's file and line
   and the sandbox's line.
6. https://zexau.github.io/ZBall/test/sandbox/ opens the sandbox (the Mediator opens it), and the game at /test/ and / is unchanged.
7. The three result files match the Docs' exports (the Mediator diffs them).
8. Files changed: `tools/anim-sandbox/` (on `Animation`), `.github/workflows/pages.yml` and `docs/handoff-assets/research-briefs/`
   (on `main`), `mediator/TASKS.md` (Results). Nothing in `src/`.
Reading rule: line 3 and 4 demand exactly 0; any difference is a fail, not noise. Stop condition: if the sandbox cannot run at a
fixed step without real time, stop after step 1, say where under Results, and the Mediator writes a task to separate its clock.
Expected in CJ's game: the game does not change. At /test/sandbox/, CJ's controller drives the sandbox figure: stick to move, R2 to
sprint, the same dead zone as the game. It moves exactly as the sandbox always has, including what it does not do yet (no stop
into stillness, no small-shift handling). He can record a run and play it back.
Results (Agent, 16 Dec 2026):
- **Files and commits.** `Animation`: `tools/anim-sandbox/index.html` (+89 / -2) and `tools/anim-sandbox/harness/stick-check.py`
  (new), commits 7f5fe35 and b08337a (head b08337a; `main` merged in at ca84bd3 between them). `main`: PR 306, squash-merged as
  4f91329: `.github/workflows/pages.yml` (+6, one new step), `docs/handoff-assets/research-briefs/motion-brief-9-result.md`,
  `motion-brief-10-result.md`, `motion-brief-11-result.md` (new) and `research-briefs.md` (+5, the list). This Results commit:
  `mediator/TASKS.md`. Nothing in `src/` on either branch: `git diff --stat 1f9f75d ca84bd3 -- src index.html css` and
  `git diff --stat d75a7a2 4f91329 -- src index.html css` are both empty.
- **Pass 1 (the diff).** `git diff -U0 1f9f75d b08337a -- tools/anim-sandbox/index.html` has five hunks: the bar's new "Stick" group
  (HTML, after line 118); one line at the top of `readInput` (465: `const st=stickInput();if(st)return st;`); the new block after
  `latSign` (496 to 574: pad read, stick to input, record, play, reset to the start); `setMode` (a key press hands control back
  to the keys); and five lines at the end of the script before `window.SB` (git labels that hunk "function frame", the nearest
  header above it; it is outside `frame`) plus `window.SB` gaining the new functions. No line of `step`, `locomote`, `cutTick`,
  the `sharp*` functions, the foot planner or the pose changed.
- **Pass 2 (the sandbox's own tests).** All nine TEST entries (Walk, Cuts, Jog, Sprint, Defense, Jump, Backflip, Spin, Juke), each
  on a fresh page, before (1f9f75d copy) and after (b08337a): `python3 tools/anim-sandbox/harness/run.py <file> tests
  Walk,Cuts,Jog,Sprint,Defense,Jump,Backflip,Spin,Juke`. The two JSON results are equal object for object, the failure log
  included (time, type, value, message). Before = after: Walk 6 entries (joint 6, worst 5.69), Cuts 24 (joint 22 worst 11.23,
  slip 2 worst 1.87), Jog 13 (joint 13, 6.24), Sprint 32 (joint 32, 16.74), Defense 7 (joint 6 5.50, step 1 7.11), Jump 0,
  Backflip 10 (air 10, 12.62; 5 of 5 reps), Spin 5 (slip 5, 1.97; 5 of 5), Juke 18 (joint 13 12.30, slip 4 1.79, step 1 7.73).
- **Pass 3 (determinism), exactly 0.** `python3 tools/anim-sandbox/harness/stick-check.py tools/anim-sandbox/index.html` from
  the repo root on `Animation` (needs Playwright and `node_modules/three`; exit code 0 only if every difference is 0). Script:
  10.5 s, 1,260 steps: stand 0.5 s, full stick up 2.5 s (start from standing), full down 2.0 s (a 180), let go 1.5 s (stop by
  release), up with R2 1.5 s (sprint start), full right 2.0 s (a 90 cut), let go 0.5 s; 26.16 m travelled. The path is centre
  of mass position, velocity and facing at each step. Played twice on one page: max difference 0. Fresh page against the first:
  0. After 20 s of the random demo reel on the same page, then played: 0 (this checks that the reset to the start is complete).
  Three runs today, all 0.
- **Pass 4 (live against playback), exactly 0, with a fake pad.** The same tool drives the page's own frame loop in real time
  with a scripted pad (`navigator.getGamepads` replaced; small sine noise on the stick; R2 held in one segment) while Record
  runs, orbits the camera 60 deg halfway (camera yaw -0.299 then 0.748), stops, then plays the recording back on the same page
  and on a fresh page. Runs: 954 steps (138 with R2) and 509 steps (3 with R2; the headless page runs slower than real time):
  max difference 0 both times, both pages. **Correction made on the way:** the first version also compared the state after
  the last recorded step; that differed (3.12, only at that row) because the live run had fallen (ragdoll) at the moment Record
  was stopped, and the steps after the last row are decided by no row. The path is now the state at the start of each step
  that took a row; the end state after the last row is not part of it. **Not checked: a real controller.** No pad is
  connected to the browser pane on CJ's computer, so the pad code ran only with the fake pad.
- **Pass 5 (the game's rules), with lines.** Dead zone 0.15, radial, rescaled: game `src/input.js:49` to `:52`, sandbox
  `padRead` (504) and `stickToInput` (511, the first two lines). R2: game `src/input.js:39` (button 7), `:40` (0.35), `:56`;
  sandbox `padRead` (504) and `STICK.trig` (502). Camera-relative stick: game `src/player.js:63`, `:64`, `:70`; sandbox
  `camYawNow` (509) and `stickToInput` (511). Stick to target speed: game `src/player.js:67` (top from the stance:
  `src/stance.js:32` jog, `:50` sprint with R2) then `:92` and `:93` (target = stick vector x top); sandbox `stickToInput` (cap =
  stick length x `stickTop`, 503). Checked with a fake pad: half stick (0.5) gave 1.73 m/s, expected (0.5 - 0.15) / 0.85 x 4.2 =
  1.729; a stick at 0.1 (inside the dead zone) left the keys and demo in control.
- **What differs from the Spec, for the Mediator to accept or send back:**
  1. **The tops are the sandbox's, not the game's numbers:** jog min(4.2, 0.6 x top) = 4.2 m/s and sprint `P.top` = 8.5 m/s (the
     sandbox's own table, step 1040), where the game has 4.5 and 7.0 (`src/tuning.js:25` and `:26`). The rule is the game's; the
     numbers are the sandbox's body settings. Using the game's would change how fast the sandbox runs (7.0 caps its sprint).
  2. **No walk mode from the stick:** the game has none; a small stick is a slow jog target, and the sandbox's gait walks below
     its own threshold by speed (638 to 640). Stand, Walk, Defense and Cuts stay on keys 1 to 6.
  3. **The script has a fourth column, the camera yaw,** besides time step, stick x and y and R2: the stick is relative to the
     camera, so without it a playback would move differently if the camera had been turned. The file also carries the settings
     (body, layers, grip, fall on/off), which playback applies.
- **Determinism notes (nothing changed):** `Math.random` is only in `demoTick` (485, 488), which never runs while the pad or a
  script drives (the demo is switched off). Real time only decides how many 120 Hz steps a frame runs (frame loop, `PHYS_DT`
  1/120); each step takes one row, so the result does not depend on it. Three things can still change a playback: the move
  keys (Space, E, Q, F) are not recorded, so a jump or spin pressed while recording is not in the script; changing a slider
  during playback; and resizing the window (the resize handler sets a grace time for the balance checks). The harness does none.
- **Pass 6 (the link).** The new workflow step copies `tools/anim-sandbox/index.html` from `Animation` to `/test/sandbox/`;
  run 49771313655 (push to main) and run 49771710204 (dispatched after b08337a): every step succeeded. Opened in the built-in
  browser: https://zexau.github.io/ZBall/test/sandbox/ is "Motion sandbox" with the Stick group ("Touch the pad to drive.") and
  serves b08337a's text. `/` is "Court physics demo" (boot ?v=eb4a9f45) and `/test/` "TEST BUILD - Court physics demo" (boot
  ?v=ca84bd36), made by the same unchanged steps. Seen: Pages runs from pushes to `Animation` fail (every one since at least
  cf92192, before this task); runs on `main` deploy both, which is why each `Animation` push is followed by a dispatch on main.
- **Pass 7 (the three files).** Exported from the Docs as markdown (revisions 8, 11 and 7) and copied unedited: 46,904, 38,557
  and 31,591 bytes, as the exports reported. Each keeps the doc's date and mention chips as text ("Dec 16, 2026 · @CJ").
- **Pass 8:** the files above only.
- **What CJ should expect (for the Mediator to confirm):** at /test/sandbox/, touch the left stick or R2 and the figure follows
  the stick relative to the camera, R2 to sprint; pressing a Move key 1 to 6 gives control back to the keys. "Record" starts
  from a reset and its second press ("Stop") downloads the run as a .json file; "Play..." loads one and replays it from the
  same start. The movement itself is the sandbox's as before, including what it does not do yet.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M3: Rating ceilings you can move, and one height range of 1.50 to 2.40 m
Status: In progress        Issue: -        Opened: 16 Dec 2026        Branch: main        Size: 1 hour        For: the Agent project's second chat (runs beside M2; no shared files)
Why: CJ, 16 Dec: "we have our values which are acting as approximates and we can shape them to how it makes sense in a video game.
we can extrapolate down if the player wants to be tiny ... i dont think anything in the data prevents us from just moving the
slider"; "sounds like a simple task for a secondary agent". Decisions Part B (thin real-world values are approximations shaped for
game feel). Range 1.50 to 2.40 m: the Mediator's call, CJ can change it in a word.
Spec:
1. **One height range.** Today it is set in three places that disagree: `src/gallery.js` 56 (1.70 to 2.30), `src/menu.js` 125 and
   `src/panel.js` 38 (1.60 to 2.35). Make it one pair of values in `src/tuning.js` (min 1.50, max 2.40 m) that all three read.
2. **Ceiling sliders.** For each capped rating (`RATINGS` with `capped`, `src/ratings.js`; `ratingCeiling` at 71), a scale in
   `src/tuning.js`, default 1, that multiplies how far that rating's ceiling sits above or below 99 (or an equivalent that keeps
   99 reachable by the best-suited body at scale 1: say which under Results), shown in the tuning panel's player folder with a
   plain tooltip. Host only (guest lockout, `CLAUDE.md`). The formulas in `src/limits.js` are not changed.
Must not change: any default build, any rating at the default scales, `tools/gen-limits.js` and `data/reference/`.
Switch: the sliders at their default (1) are the switch; the regression run at defaults equals the baseline exactly.
Pass lines:
1. `node tools/regression.js` at defaults equals the baseline exactly (output under Results).
2. `npm run check` passes, including `check:menu` and `check:limits`.
3. `grep` for the old range values in `src/gallery.js`, `src/menu.js` and `src/panel.js` finds none; all three read the tuning
   values (file and line under Results).
4. With the height set to 1.50 m and to 2.40 m from each of the three places, the build saves and `ratingCeiling` returns a
   number from 0 to 99 for every capped rating (a table under Results; any NaN, negative or above 99 is a fail).
5. Each ceiling slider at 0.5, 1 and 1.5 moves its rating's ceiling the way its tooltip says, at 1.75 m and 2.10 m (table).
6. Files changed: `src/tuning.js`, `src/ratings.js`, `src/gallery.js`, `src/menu.js`, `src/panel.js` (and `README.md` or a spec only
   if they state the range), `mediator/TASKS.md` (Results).
Reading rule: no noise (the regression is exact). Stop condition: if a single scale cannot move a ceiling without breaking "99 is
reachable by the best-suited body" (Decisions Part B), stop and describe the choice under Results.
Expected in CJ's game: player heights from 1.50 m to 2.40 m everywhere he edits a build; in the tuning panel's player folder, one
slider per capped rating that raises or lowers how high that rating can go at a height. Nothing else changes until he moves them.
What a 1.50 m or 2.40 m body then does in play is M4's question, not this task's.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M4: Find every place a body size is assumed instead of measured
Status: Open (after M3)        Issue: -        Opened: 16 Dec 2026        Branch: main (report only)        Size: 2 hours        For: the Agent project's second chat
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
