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
`docs/handoff-assets/research-briefs/brief-N-result.md` (committed by the Agent as part of a task). Full text at the end of this file.

| Brief | Question | Feeds | State |
|---|---|---|---|
| 6 | Stopping to stand still, stopping to go again, small adjustments that are not a stop | Plan phase 1 (stop into idle, stop into launch, small shifts) | Sent to CJ 16 Dec |
| 7 | How games read what the player wants from a stick (release, reversal, adjustment, commitment, latency) | Plan phase 1 (intent) | Sent to CJ 16 Dec |
| 8 | Motion-capture recordings of stops, cuts, starts and footwork (licences, clip ids) | Side-by-side checks against real motion (M2 and later) | Sent to CJ 16 Dec |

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
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Open tasks

## M1: What the sandbox's movement is, and what the game would need to run it
Status: Ready for review        Issue: -        Opened: 16 Dec 2026        Branch: main (docs only)        Size: 2 hours
Why: CJ, 16 Dec: "phase 2 is what i was hoping for all along. i wanted the sandbox to become the movement, or at least ensure our
game can map the systems to match, rather than haphazardly approximating." And: "i feel our current system misses heavily, so the
tasks miss heavily." Plan: movement, phase 0. Decisions Part B (movement plan; sandbox is the target).
Spec: measure and write only; no change to `src/`, the sandbox or any tool.
1. Commit CJ's Brief 2 (the Claude Doc https://claude.ai/artifact/XQe7UW4opBYTT2r6mPrTfJ, exported as markdown, unedited) as
   `docs/handoff-assets/research-briefs/brief-2-result.md`, and add it to the list in that folder.
2. In `docs/movement-animation.md`, a new section "The sandbox's movement, piece by piece" (no new document) with:
   a. **Inventory.** Every function and tuning table in `tools/anim-sandbox/index.html` on `Animation`, one row each, grouped as
      movement planning (how the body's centre, facing and phase are decided), foot planning, body pose, drawing only, test
      harness or UI. For each movement-planning and foot-planning row: what it does in one line, its line numbers, and its
      status in the game on `Animation`: **in the game** (same logic; give the game file and line), **imitated** (the game does
      something to look like it; file and line, and how it differs) or **missing**.
   b. **What the planner needs and gives.** Its inputs (stick or command, ratings, body size, time step, floor contact) and
      outputs (centre position and velocity, facing, phase, foot plants, pelvis drop), with the line where each is read or
      written. For each, what the game has in its place today (`src/player.js`, `src/movereal.js`, `src/anim.js`, `src/physics.js`),
      and what differs: units, time step (the sandbox's clock against the game's physics step), coordinate frame, who owns the
      position (the physics capsule or the planner), ratings (sandbox agility against the game's ratings).
   c. **Can it run without a browser.** Which parts touch the page or Three.js, and which would run in the headless sim as they
      are (the game's checks and online snapshot need this).
   d. **What the sandbox does not have yet** among CJ's four concerns (the requests list in `mediator/TASKS.md`): a stop into
      stillness on a released stick, small shifts that are not a stop, a body push-off on a start, the legs on a 90 deg cut; and
      where its input comes from today (keys, demo reel), and where a controller would plug in.
   e. **Options**, at most three, for how the game could take the planner (for example: the planner owns the player's position
      and the capsule follows it; the planner runs beside the game and its output steers the capsule; the planner is rewritten
      into `src/`), each with what it changes, what it risks (online, rules, bots, the headless sim) and a size. A proposal only:
      the Mediator and CJ decide.
Switch: none (no behaviour change).
Pass lines:
1. `docs/handoff-assets/research-briefs/brief-2-result.md` exists and its text matches the Doc's export (the Mediator diffs them).
2. The inventory has one row for every `function` declaration and every line starting `const NAME = {` or `const NAME = [`
   in the sandbox file (the Mediator counts both with grep on the same commit and compares; zero missing).
3. Every row marked in the game or imitated names a game file and line that exists on the `Animation` head the Results name; the
   Mediator opens at least 10 of them, and every one checked says what the row claims. Any wrong one fails this line.
4. Parts b, c, d and e are present, and every claim in them names a file and line.
5. `git diff --stat` for the commits named shows changes only to `docs/movement-animation.md`,
   `docs/handoff-assets/research-briefs/` and `mediator/TASKS.md` (Results).
Reading rule: no measurement noise (a written inventory). Stop condition: if the sandbox's planner cannot be read apart from its
drawing (the two are mixed in the same functions), say where under Results and stop at part a; the Mediator then writes the next
task to separate them in the sandbox first.
Expected in CJ's game: nothing changes. CJ gets a short summary from the Mediator after its check: what the game already has,
what it imitates, what is missing, and the options.
Results (Agent, 16 Dec 2026):
- **Files and commits.** PR 304, squash-merged to `main` as f0794d2: `docs/handoff-assets/research-briefs/brief-2-result.md`
  (new, 320 lines), `docs/handoff-assets/research-briefs/research-briefs.md` (+12: a "Files in this folder" list),
  `docs/movement-animation.md` (+201: new section "The sandbox's movement, piece by piece", parts a to e). This Results commit
  touches `mediator/TASKS.md` only. `main` merged into `Animation` afterwards (5ddb3c3; `git diff --stat 51b7f3a 5ddb3c3 -- src
  tools` is empty, so every game line in the section holds on both heads). PR 304's `git diff --stat`: those three files only.
- **Pass 1 (brief file).** Exported from the Claude Doc (https://claude.ai/artifact/XQe7UW4opBYTT2r6mPrTfJ, revision 12) as
  markdown and copied unedited: `cmp` against the export gives no difference (36,339 bytes). The export keeps the doc's date
  chip and mention chip as text ("Dec 15, 2026 @CJ"). **Note for the Mediator:** this Doc is titled "Brief 2: Starting,
  stopping, turning and cutting", which is not the "Brief 2: Contested actions" in `research-briefs.md`; the folder list says so.
- **Pass 2 (inventory).** Sandbox read: `tools/anim-sandbox/index.html` on `Animation` 51b7f3a (identical to `cmp`). Counts:
  `grep -oE "function[ *][A-Za-z0-9_]+" | wc -l` = 77 (includes `loft`, 301, declared inside `makeBody`; my earlier note of 75 was
  wrong); `grep -cE "^const [A-Za-z0-9_]+ *= *[\{\[]"` = 34. Table rows: 77 `function` + 34 `const` = 111, zero missing (generated
  from the grep, then each name given a group and status by hand). Not counted: 12 indented `const` arrays and objects inside
  functions (270, 296, 318, 341, 350, 367, 380, 1131, 1272, 1323 and two more), which are local values, not tables; say if they
  should be rows.
- **Pass 3 (game lines).** Every "in the game" or "imitated" row's file:line was printed from `origin/Animation` 51b7f3a with
  `git show ...| sed -n Np` and checked to be the named function or statement (anim.js 77, 164, 174, 193, 201, 205, 207, 215, 240,
  242, 270, 353, 355, 395, 443, 450, 637, 649, 966; player.js 58, 61, 70, 97, 114, 116, 123, 147, 184; movereal.js 16, 32, 85;
  stance.js 32, 50, 197, 204; tuning.js 59, 61; ratings.js 51; input.js 81; control.js 12; loop.js 114; pivot.js 34, 44;
  sbody.js 13; skeleton.js 68; sim/context.js 32). Sandbox line numbers in parts b to d were re-printed the same way and 11 were
  corrected before the commit.
- **Findings in short.** Movement and foot planning: 11 rows in the game (the foot planner, drawn only), 17 imitated, 15
  missing [correction, same day: counted from the table these are 9 in the game, 12 imitated, 13 missing, 34 rows] (the whole sharp turn: `sharpTick`, `sharpAcc`, `sharpYaw`, `sharpDrop`, `sharpPredict`, `sharpTarget`, `TURN`; the jump
  dip and push; spin, juke, flip; `neutralComY`). The stop condition did not apply: planning and pose share `step` (952 to 1027
  planning, 1029 to 1126 pose) but are separable by line; the sharp turn depends on foot touchdowns, so the foot planner is part
  of the movement. Of CJ's four concerns: braced stop missing, small shifts missing, start push-off partly there, 90 deg cut legs
  present. A controller plugs in at `readInput` (463).
- **Options (part e, proposal only):** 1 the planner owns the position (large), 2 the planner runs beside the game and steers the
  capsule (medium), 3 rewrite its rules into `movereal.js` and `anim.js` judged by a side-by-side comparison (medium). No
  recommendation made; that is for the Mediator and CJ.
- **Not done or not checked:** docs only, so no sims or checks run (none needed). The descriptions of what each sandbox function
  does come from reading the code, not from running it. Statuses "imitated" are my judgement of likeness; the "how it differs"
  text is what the Mediator should check. Nothing for CJ to see in the game: nothing in the game changed.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## Research brief texts

<details><summary>Briefs 6, 7 and 8 as sent (16 Dec)</summary>

### Brief 6: Stopping to stand still, stopping to go again, and small adjustments

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. An earlier brief (Brief 2: starting, stopping, turning and cutting) already covers maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, and running 180° turns; do not repeat it, build on it.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** In the game, releasing the stick means "stop". Reversing the stick means "stop and go the other way". Small stick movements while nearly still mean "adjust", not "stop". Each needs a different body: a brake and plant that settles into standing, a brake and plant that loads into a launch, and small steps with no brake at all. Brief 2 gave us maximal stops and running 180° turns. We need how real players do the first and third cases, how they differ from the second, and how early the body shows which one is coming.

#### 1. Stopping to stand still (from a walk, a jog, a run and a sprint)

1. Steps, time and distance from each speed to standing still, for a **deliberate (not maximal) stop** as a player would make in a game, alongside the maximal stop from Brief 2.
2. The **last two steps**: one-foot (stride) stop against two-foot (jump or "1-2") stop as taught in basketball. Contact times, foot placement relative to the centre of mass, stance width and stagger at the end, knee and hip angles, trunk angle.
3. **Settling**: what the centre of mass does after the feet are set (overshoot forward, sway back, height recovery), how long until the player is still, and how this changes with speed.
4. The **ready stance** a basketball player settles into after a stop (feet width relative to shoulders, knee bend, weight distribution), against an ordinary standing posture.

#### 2. Stopping to go again (the stop that loads a launch)

1. What is **different in the braking steps** when the player will re-accelerate (a cut, a 180°, a jab and go) compared with a stop to stand still: foot placement, how low the hips go, trunk and pelvis rotation, which foot plants last.
2. **When the body commits**: the latest point at which a player can still choose between stopping and re-launching, and what in the movement shows the choice (pelvis rotation, head turn, foot angle at contact). Sources from anticipation and deception research (defenders reading attackers, side-step and fake studies) are welcome.
3. **Launch out of the plant**: time from plant to first step in the new direction, and speed at the end of the first step, for 90° and 180° changes, by approach speed.

#### 3. Small adjustments that are not a stop

1. Basketball **footwork at low speed**: shuffle steps, jab steps, small repositioning steps in a defensive or ready stance. Step length, step rate, contact time, whether the feet ever come together, how much the centre of mass rises and falls.
2. The **speed or step size below which** players adjust without a visible brake, if any study shows it.
3. Defensive slide versus shuffle: when a player switches from small adjustments into a slide or a run.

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

### Brief 7: How games read what the player wants from a stick

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. An earlier brief (Brief 2: starting, stopping, turning and cutting) already covers maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, and running 180° turns; do not repeat it, build on it.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** A realistic body cannot change direction instantly, so the game has to decide from the stick what the player is trying to do (stop, reverse, cut, adjust, keep running) early enough to start the right body movement, without the player feeling ignored or locked in. This brief is about game design and engineering, not biomechanics: how shipped games and published research solve it, with numbers where they exist.

1. **Techniques used in shipped games** for intent-driven locomotion: motion matching and trajectory prediction (for example Ubisoft's For Honor and EA's work), physics-based or procedural locomotion, root motion against capsule-driven movement, and how sports games (NBA 2K, EA Sports FC / FIFA, Madden, other basketball games) handle starts, stops and plants. For each: how the stick becomes a predicted path, how a plant or stop is chosen, and how much of the stick is trusted at once. Sources: GDC talks, papers, developer blogs, credible teardown videos.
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

### Brief 8: Motion-capture recordings of stops, cuts, starts and basketball footwork

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. An earlier brief (Brief 2: starting, stopping, turning and cutting) already covers maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, and running 180° turns; do not repeat it, build on it.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** We check our procedural movement against motion capture (we already use the CMU Graphics Lab database for the jump shot and crossover). We need recordings of real people doing the movements below, so the game's movement can be measured against them joint by joint. This brief is a search and catalogue, not a summary of findings.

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
