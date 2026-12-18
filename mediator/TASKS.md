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

**Since M57 (18 Dec 01:25) there is one branch, `main`:** the Animation build, at the main link; `legacy` (/legacy/) is the old main,
frozen. In older text, "Animation" and "/test/" mean main; a new switch is on by default and with it off the regression equals the baseline.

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
8. **Verdict**: judged against CJ's words in the Why line first, the Pass lines second (CJ, 18 Dec 13:40: "no one ever stops and checks why that pass ever matters"; agreed 13:42).
   Done or Not done, with reasons per Pass line. A fix is a new task, not new rounds inside the old one. Only Done
   work goes to CJ. When his game disagrees with the expectation, record it under the task and in `docs/review-lessons.md`, and
   fix the Pass lines, not only the code.
9. **Nothing CJ asks for is lost.** Every request he makes goes under "Asked for, not yet a task" (below) the same turn, in
   his words with the date. It leaves that list only by becoming a task (its number noted) or by CJ dropping it.
10. **Feel check before a feel task.** Before a task about feel (movement, animation, anything CJ judges with the controller)
   goes to the Agent, the Mediator tells CJ in one plain sentence what the Pass lines measure; he confirms or corrects it. Since 18 Dec 13:42 this holds for every
   task that changes how the game plays: "this passes if ..., because you said ...". The confirmed sentence goes into the task as "Passes if".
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
14. **The archive only grows.** A Done task is added to the end of `mediator/TASKS-archive.md`; count the `## M` headings before and
   after the write (after = before + the tasks moved). From 12:10 to 17:50 on 17 Dec each archive commit replaced the file (four verdicts
   lost); the Mediator restored it at 18:40 and again at 21:10 after its own script opened the file for writing before reading it.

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
9. **Report a hitch the moment it starts.** A stall, a run that will not finish, a wrong turn or a cause you cannot find: tell CJ in
   one line in chat as soon as you know it will cost more than about 10 minutes, with what you are trying next; do not work on silently.
   (CJ, 18 Dec 00:03: "it stalled on a task and killed about 30 mins. it should report back as soon as it hits an extended hitch".)

## Duet (CJ, 18 Dec 01:37: "duet has git integrated so it can act as a normal agent")

Duet takes only tasks marked "For: Duet". It follows the Agent's rules, with a narrower lane: measure and report; no change in `src/`
unless its task says so; it writes its task's Results and the files its task names, sets In progress and Ready for review, and nothing else.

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

**Where it stands (Mediator, 17 Dec 18:00, end of the first Mediator chat of the day).** Done today (archive): 5v5 first cut,
watchable at /test/ (M33); the sim 1.3x faster with identical results (M34); the stalls found and fixed (M35, M36 5-second hold, M37
state kept after a basket); pace against the NBA (M39); dunks traced to defenders never arriving (M40); defenders at their own speeds and
running back (M43); the rim protected in transition (M47); bots ask the finish check (M44); air dunks with R2 (M45); the saved shot record
agrees with the box score, checked every run (M29, M42); one /test/ settings list with fouls off (M46). Points a minute, both teams,
2v2: 23.6 (M39) to about 13 (M47); NBA 4.6. Dunk share of attempts about 80% to 42%; NBA 6.1%.
**Next, in order:**
1. M41 Done (18:40): the clock runs after makes; it closed about 15% of the pace gap, not the 1.4x expected (the clock already ran 80%).
   M48 Done (19:05): the rim protector holds through the gather; dunks not fewer (only the on-ball hand counts in the dunk roll).
   M49 Done (21:05): confirmed: the dunk is rolled at the top from the take-off plan; the slam bends the arm and carries the ball to the rim;
   a dunker stopped in the air by a body still dunks. CJ chose 21:03: no make roll, the rim decides (M50); then defender contact on airborne bodies (help bodies push and
   are pushed); then the dunker's own momentum after the dunk with a real hand-on-rim grab (CJ 21:15); a hand wobble only if makes run high.
2. Then measure again (`pace-check`, `dunk-check` on fresh seeds) and pick the biggest remaining gap against the NBA: candidates are
   possessions still far too quick, blocks by contact (T24 design, `docs/dunk-design.md` 4; the help bot never jumps), 5v5 open jump
   shots made 12% (untraced), the loose-ball stall (M35's kind), the 5v5 placeholders' open off-ball actions (CJ 11:52).
3. M30, the overnight runner on the game (paused by CJ 11:43) once the numbers are worth collecting; it reads `test-settings.json`.
4. Fouls get their own fix later (CJ plays with them off; A19 answered).
Training, not tasks: air dunks by bots, rebound positioning (CJ 17:55). Sizes are in minutes, calibrated from git (rule 12).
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
- **Tonight's observation run, written before any result (Mediator, 18 Dec 03:10; the reviewers' advice):** with ten identical 75-overall
  1.98 m players, fouls off, play-on after a make, the no-roll dunk: I expect dunks to be well over the NBA's 6% of attempts (25% or more),
  possessions short (median under 8 s, NBA about 14), pace two or more times the NBA's, the effective number of plays low (under 3), most
  possessions on one or two seats per team, teleports in the hundreds a 5v5 game unless M71 lands first, a box/shot difference above 0
  until it is fixed, and the identical-run difference 0. A result far from this is a surprise to explain before it is used.
- **The first overnight run, read (Mediator, 18 Dec 12:00; summary `mediator/overnight/2026-12-17-summary.txt`; data on CJ's PC,
  `stall-runs/2026-12-17/`: games, stats records and every game's log):** commit abeb3be, 23 processes, 11,310 games (5,660 2v2, 5,650 5v5),
  ten identical 75-overall 1.98 m players, fatigue (M79, M84), no M80/M81. Is it real: box 836,431 against the shot record 836,565 (134 off,
  0.02%); identical runs equal; 0 errors. Against the expectation written at 03:10: dunks 46.5% (2v2) and 51.4% (5v5) of attempts (NBA 6.1%);
  possessions median 5.8 s; pace 2.2x the NBA; plays in use median 3.3 (expected under 3); one seat up to 83% of a team's attempts. Frozen:
  1,365 games (1 in 8; 1 in 5 of 5v5), mostly "the ball is dead before it can get there" (M85). Placements: 606, at the restart after a make
  with the ball out before it was taken (M86). Choices: first choice "shoot" 1.68 points a possession (7% of first choices), drive 1.11,
  attack 1.04, pass 0.73; "call for it" never chosen. 11,496 shots where the make roll and the physics disagree (M87). No fatigue line in the
  summary yet (`fatShots` is recorded per game, not summarised): a follow-up.
- **Before a tuning run (research room, 18 Dec, bridge-to-game.md section 8):** the box score and shot record reconcile to 0 (M75 checks,
  a fix follows); the defence adapts to what is working (threat, `docs/research/gamemodes/threat.md`), else the best play repeats forever;
  wider mirror builds (five different builds, the same five on both teams, or guard, wing and big worlds); held-out NBA measures never
  tuned to (assisted share, usage spread); a floor on play variety; a pool of earlier bot versions to play against (league training).
- **Every overnight run keeps its raw material** (Mediator, 18 Dec 04:11, after CJ 04:08-04:10): each game's stats record and its log
  (or as many logs as the disk allows, up to 25 GB), not only the summary line, so new questions can be answered without a re-run.
- **Fouls stay off until bodies are right** (CJ, 18 Dec 02:58: "fouls are broken ... a random arm glitch causes a foul when nothing really
  happened"). Idea from the research room, not a task yet: shadow fouls (record each would-be foul and the body parts, without calling it).
- Backlog (CJ, 18 Dec 01:31: "M58 can be backlog, we should focus on the game"): M58, no dunk monkeys: wingspan and weight limited by
  height from the sourced data (physical-limits.json brief4.wingspan, LIMIT_BMI), every build number audited. The full task text is in git
  (a261611, mediator/TASKS.md); re-open it as written.
- Backlog (CJ, 18 Dec 00:35: "ignoring the gather until later, likely list it as backlog"): the dunk gather is two-handed, then one hand
  goes up; today the drawing slides the ball between hands in the rise (M50 Results, `skelHandSwap`), so it floats off the palm.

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
| 18 Dec 15:28 | 5v5: "or better yet, their team mates learn to back up the ball carrier, but that is all for training to decide im sure" | 5v5 step 3 (free movement, not yet written): going back to a handler under pressure must be one of the things a player can choose and its score can see (how pressed the handler is, whether he has a pass); no rule tells them to |
| 17 Dec 11:43 | "Today we implement 5v5, work on things as we go, and we need to find a way to speed up the sim" | M31 (5v5 count), M32 (speed); A17 answered: both at once, CJ watches every step at /test/ |
| 17 Dec 18:05 | From M45 and M47: (1) bots never air-dunk (no bot holds R2 in the air; a bot that rebounds near the rim could ask the air test); (2) the 5v5 placeholders have no run-back or rim option; (3) the air dunk's hand speed (4 m/s) is a chosen number | (1) and (3): no task; training decides how often bots use it, and rare is fine (CJ 17:55); (2) with the open off-ball actions |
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

## Mediator handoff (written 18 Dec 2026 12:10 by the Mediator chat of 17-18 Dec; the next Mediator reads this after CLAUDE.md, DECISIONS, STATE "Now")

**Waiting for the Mediator's review (18 Dec, after the 12:06 chat's reviews):** nothing. M80 Done, M72 Done, M86 Done with nothing to build (M81 removed the
path), M81 Not done (archive).
**M30, M27, M26, M11 and M68 were never started** (one Agent commit, 187c883, had flipped them to "In progress"); all are Open again (CJ, 18 Dec 12:24). M30,
M27, M26 and M11 are parked: nobody builds them until the Mediator has revisited them with CJ (M30 needs a rewrite: the stall hunt overtook most of it).
**Who does what (18 Dec 13:25), each in this order, stopping after each task for the Mediator's review (CJ, 12:33):**
- **Main chat** (5v5: src/players.js, five.js, bot.js `decide`, rules.js inbounder, then loop.js, intercept.js): M95, M91, then 5v5 steps 3 (offence off the ball), 6 (exploring) and 5
  (screens), written by the Mediator when M91 is in. **The priority: tonight's overnight run depends on it (CJ, 12:28).**
- **Second chat** (contact.js, throw-ins, then src/offdef.js): M92, M89 (M90 is in: its receiver can then be any of four), then 5v5 step 4 (defence off the ball), then M76,
  M69, M68, M66.
- **Duet:** nothing open; the blind checks of finished work (M94, archive: passed its trial) go to a fresh Duet chat each time.
M90 and M92 both touch src/rules.js's throw-in (the inbounder; the fail-safe): whoever pushes second rebases and re-runs line 1.
Before tonight's run: M95, M91, M92, M89 and steps 3, 4 and 6; CJ is asked then whether it only explores or also learns (DECISIONS A20).
Both chats may re-record `tools/baseline.txt`: pull first, and if the other chat has changed it, record it
again from the merged main, never merge the file by hand. Set only your own task to In progress, and check the diff touches only its Status line.
Backlog: M58 (body limits), the two-handed gather.
**Owed, not yet written as tasks** (write each when its turn comes, from CJ's words in DECISIONS): the speed jump after the dunk release (M55);
the ball off the palm in the slam (M59: the drawn arm about 14 cm short of the game's reach); any nearby defender challenges a dunk and help
bodies push and are pushed; help defenders jump at the gather; blocks by contact (T24, T25 drafts); bodies against 5v5 stand-ins (the pin, M61,
M71); M61's two stall fixes; the 0.1 to 0.2 m one-step jitter in open play (M51); the on-ball defender never sprints by choice (M79's
finding); a fatigue line in the morning summary; shadow fouls (idea, fouls stay off: CJ 02:58); the tuning run's needs (plan section).
**The overnight run:** `tools/stall-hunt.cmd` on CJ's PC (24 cores, about 3,100 games an hour); the summary `node tools/stall-hunt-sum.js
stall-runs/<date>` (the data stays on his PC under `stall-runs/`; read it with the device tools, stage the `games-*.jsonl`, run the summary
here on the run's commit). The first run's reading is in the plan section above; its summary is `mediator/overnight/2026-12-17-summary.txt`.
Before each run: write what you expect first; check each of CJ's directions for that run against what it actually does, and tell him which are
not in it; the run keeps its raw material (stats records and logs).
**Working notes:** push to main from a clone made through `add_repo` (owner ZexAU, repo ZBall, access push); verify with `npm ci` and
`CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`; a bug log from CJ goes in
`mediator/buglogs/`. Agent and Duet chats commit as "ZBall Agent", "Claude" or "Claude Duet": git does not say which chat. The archive only
grows (rule 14: count `## M` before and after; read a file before opening it for writing). CJ: keep it lean (no double checks), report a hitch
at once (Agent rule 9), plain words, a deferred part of his request gets its own task the same turn, and a task passes only when his words in
its Why line are met.

## Open tasks

## M95: 5v5: a bot can pass to anyone he can reach, not only a man within 7 m
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 30 minutes        For: the main chat, now (before M91)
Why: CJ, 18 Dec 13:42 (M90's sentence): the shots are spread "because the bots chose to share it"; 17 Dec 11:52: "open up the rules to allow them to do anything". M90 (archive): in 86% of his decisions a
5v5 handler has no pass to weigh, mostly because `passRange` (7 m, a stand-in from before there were team-mates to aim at) rules a man out by distance alone.
Passes if (confirmed by CJ, 18 Dec 15:28: "that is correct. if it's the correct decision, distance doesn't matter"; his case: "when they get picked up full court and their team mates run all the way
down, they should know that passing is better than a 1% shot"): bots pass in play whenever a team-mate is the better option, however far he is, as long as the ball would get there; and nobody is made to pass.
Spec: inside `fiveFree`, in `passOptions` (src/bot.js): distance alone rules nobody out. Whether the ball gets there decides: the pass's own flight (the game's pass speed and arc, a lob or bounce if that is the one
that is open) against every defender's reach over that flight (`icIntercept`, as a defender would read it), with the receiver where he will be. A long pass costs what it really costs: more time for
a defender to get there. No new fixed distance. Then every decision of the handler writes its CHOICE line, whatever he chose (shoot, drive, pass, find a spot, hold), with all the options and scores.
Must not change: 1v1 and 2v2, at all; how a pass flies.
Switch: inside `fiveFree`.
Pass lines:
1. `fiveFree` 0 and the defaults: `node tools/regression.js` "same as baseline"; 2v2 seeds 1 to 3 log for log the same; `npm run check` passes.
2. `node tools/stall-find.js --sizes 5 --seeds 1-5`, before and after: decisions with no pass to weigh (today 86%) and why each man was ruled out (the count in M90's verdict); passes in play a game (36);
   completed, intercepted, out, by distance (under 7, 7 to 12, over 12 m); each seat's share of attempts. Completion is for judging the read: if long passes are lost more than short ones by a wide margin, the
   read is wrong: say so, do not add a limit.
3. Never a pass because a pass was due: every one was the top option in its CHOICE line.
4. The choices table shows pass, shoot, drive, spot and hold side by side with the points each brought.
5. CJ's case, counted before and after: shots taken with a 5% chance or less (a 21.9 m three at 1% is in M90's sheet), and for each whether a pass that would get there was open at that moment. After:
   none taken while such a pass was open (a shot as the clock runs out excepted, counted apart). A 1% shot with no pass open is left as it is and listed: that is for step 3.
Reading rule: exact. Stop condition: if a flight read for four men slows the game more than 10%, stop and report.
Expected in CJ's game: in Watch 5v5 the ball swings round the floor, with long passes up the court to an open man.
Results (Agent): built 18 Dec 15:27 to 16:30 (size 30: over, see "Time"). Commit 92ed01d on main, on top of M89 and M92. Files: src/five.js (`fivePassRead`, `fivePassFlight`, `fiveBindOff`, `FIVE.read`),
src/bot.js (`passOptions`, `sayBall`, `act`, the dead-dribble branch of `decide`), src/intercept.js (`icPath` can start from a pass not thrown yet), src/tuning.js and src/panel.js (`passShot`),
tools/stall-find.js, tools/stall-hunt-sum.js ('kept' in a CHOICE line), docs/headless-sim.md, docs/STATE.md.
**What was built, and two things the Mediator should judge because the Spec does not name them:**
- The read: the pass is flown as `passTo` throws it (chest, then lob) from where he will be after the wind-up to where the man will be, against all five defenders (`icIntercept`; in the pass's first 0.25 s only
  a body in its way stops it, the game's own rule). **No bounce pass is read:** it goes down the chest pass's line, slower, and this read lets hands reach the floor, so it is never open when the chest
  pass is not. (Tried first: 6 of 11 caught, and nearly all the extra computer time.)
- **(1) The pass score changed.** With the limit gone and M90's score, 42% of passes (232 of 553) went straight back to the passer within 2 s: the flat 0.45 "for moving the ball" made each man the better
  option to the other. That is a pass because a pass was due, so it is out, in 5v5 only: a pass is now worth what it gains, his room and his shot against the handler's own, up or down. `passShot` 0.35
  (the Agent's guess) is now 1: a point is a point, as for the handler's own shot.
- **(2) The last 2 s of a dead dribble:** the +1 for getting rid of the ball went to the shot only; the pass now gets it too. It was the cause of a 1% heave with a man open.
- Found on the way and fixed, 5v5 only: a pass back to the man who had just thrown it could not be caught for 0.4 s (his "do not snatch your own pass back" pause).
- CHOICE lines: he weighs ten times a second, so a line is written when he takes up another option or what is on offer changes, not for every identical weighing. Throw-ins are M89's.
Before = main eb096c5; after = this commit; both measured with the new tool.
1. `fiveFree` 0 and the defaults: regression "same as baseline" (browser and headless), no re-record. 2v2 seeds 1 to 3, whole logs, before against after: 0 lines differ (but for the settings dump, `passShot`).
   `npm run check` exit 0. An earlier run failed on the shooting elbow in tools/mocap/shot-live.js ("1.75 m L-dribble side"): that check is **flaky on main**: run alone 4 times each, main failed 2, this build 0.
2. `node tools/stall-find.js --sizes 5 --seeds 1-5`:
   | | Before | After |
   |---|---|---|
   | Weighings with nobody to pass to | 86% (the Mediator's count) | 68% (9,655 of 14,255) |
   | Passes in play a game | 32 | 57 |
   | Caught by the man meant, under 7 m | 125 of 157 (80%) | 255 of 261 (98%) |
   | 7 to 12 m | 3 of 3 | 20 of 23 (87%) |
   | over 12 m | none thrown | 1 of 2 |
   | Lost to the other side / out (all distances) | 14 / 8 | 2 / 7 |
   | Straight back to the passer within 2 s | not counted | 71 of 289 (25%) |
   Men ruled out, after: own guard there first 17,710; out of reach 17,603; another defender in the line 8,641; out of bounds 5,436; under 1.5 m 1,546 (the game aims no pass that close); offered 6,084.
   "Out of reach": looked at on two earlier games: about three quarters were over 16 m away, as far as the game's 13 m/s pass goes; most of the rest were men running from the ball. Long passes are few; a man
   over 12 m gives every defender a second or more. In this sample they are lost more often than short ones (3 of 23 and 1 of 2 against 6 of 261); too few to call the read wrong. No limit added.
   Share of attempts, before / after: home 19 21 15 19 26 / 18 34 15 8 25%; away 20 25 10 18 27 / 24 26 16 11 24%. **Seats 4 get less than before (19 to 8%, 18 to 11%)**: not looked into.
   0 placements, 0 frozen in both. Speed, two runs each: 52.7 and 52.9 ms of computer time a second of play before, 54.4 and 53.5 after: +2%.
3. Every one of the 289 passes was the 'top' of its line; none 'kept' or drawn. With (1) there is no bonus for passing as such; `passBase` (0.75) is under the 1.0 of looking for a spot, so it passes only for a gain.
4. The choices table (CHOICE lines, 0 unreadable). Points are per possession in which it was chosen, against possessions where it was on offer and not chosen:
   | Choice | Times | Points, chosen | Points, open and not chosen |
   |---|---|---|---|
   | drive | 1,692 | 1.22 | 0.90 |
   | find a spot (attack) | 489 | 1.19 | 1.19 |
   | throw-in | 381 | 1.02 | - |
   | pass | 289 | 1.59 | 1.25 |
   | shoot | 192 | 1.47 | 1.02 |
   | hold | 94 | 0.81 | 1.50 |
   A pass on offer and not taken still brings 1.25, so this does not prove passes cause the points.
5. CJ's case. Shots at 5% or less: before 53, a pass that would get there open for 5; after **51, open for 1**. None was late in the clock (4 s or less). The 1 (seed 4, 223.24 s): nobody was open when he decided
   (his line lists only the shot); the man came open within the next hundredth of a second, as the count ran out. **So the 1% shots themselves are not fewer.** All 51 are dead dribbles with the 5 s count
   running out; on the run before M89 was merged, 32 of 38 were from over 16 m: he is picked up full court, loses his dribble, and his team-mates are further off than a pass can fly or are guarded. For step 3
   (somebody comes back for the ball). `stall-find.js` prints every one with time, seat, distance and who was open.
Not done or still wrong: the off-ball bot still picks spots within 6.4 m of the ball (`passRange`, src/teammate.js `offBotPick`): step 3. The read takes the receiver to run straight on; he can turn.
Nobody has watched it on screen (no drawing changed). With M95 in, throw-ins after a make lost: 38 of 243 (16%) against 30 of 251 (12%) before: not looked into, M89's reviewer should know.
Time: 63 minutes against 30: the ping-pong, the reads that did not match what the game does, and M92 and M89 landing meanwhile (each needed a full re-run).
Proposed follow-ups: a harder long pass (the game has one speed, 13 m/s, so no ball goes over about 16 m: CJ's "long passes up the court" stop there); the flaky elbow check.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M91: 5v5 step 2: every body meets the ball: it bounces off them, and all ten catch, rebound and chase it
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 45 minutes        For: the main chat, after M95's review
Why: as M90. Today the ball passes straight through seats 3 to 5, and only two bots ever go for a loose ball.
Spec: step 2 of M83's build: inside `fiveFree`, every body has ball contact, catches a pass meant for him, takes a ball that comes within his grab (as the help defender now), and
chases a loose ball when he is the best placed of his team (`icChase` with all ten in it; one chaser a team). A rebound or loose ball won binds the winner as the handler. The
limit M83 names stays and is written down: one attacker and one helper at a time jump with hands up.
Must not change: 1v1 and 2v2, at all.
Switch: inside `fiveFree`.
Pass lines:
1. As M90 line 1.
2. `node tools/stall-find.js --sizes 5 --seeds 1-5`, per seat: rebounds, loose balls won; every seat has at least one of each kind over ten games (seeds 1-10 if five are not enough).
3. Steps in which the ball's centre is inside any of the ten bodies: 0, by the same count that gives more than 0 today.
4. Two men of one team chasing the same loose ball: the count and the longest; placements over 0.5 m 0; frozen games against M90; games an hour.
Reading rule: exact. Stop condition: as M90.
Expected in CJ's game: in Watch 5v5 any of the ten picks up rebounds and loose balls, and the ball bounces off everyone.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M92: No more frozen games: every body can be pushed, and a stuck man is never the only one who may take the ball
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 40 minutes        For: the second chat, after M87
Why: CJ, 18 Dec 03:39: "include a fail safe task. a frozen game is observed and skipped in the training. if we cant fix it before then"; 17 Dec 22:52: "a sequence of unbroken play".
M85 (archive): 1 game in 8 froze overnight, every one looked at for one reason: the man named to take the ball is wedged against a standing body and his controller moves him 0.
The push by weight and strength (src/contact.js 32) knows three bodies; the help defender and the 5v5 seats 3 to 5 are walls.
Spec: (1) the cause: every body on the floor takes part in contact (read from the players' list, not fixed names: M90 changes who fills which role), each with his own weight,
strength and stance, so a man pressing on a standing body moves it or slides past as the forces decide; a bot standing still and pressed by a team-mate who is after the ball
gives way. (2) CJ's fail-safe: if the named taker of a throw-in or a ball after a make has got no nearer for 2 s, the next nearest of his team takes over (logged "FAILSAFE"); and a
foe who has not moved for 1 s is no longer counted as "there sooner" (src/intercept.js). No timed sidestep, no teleport, no body made passable.
Must not change: the three bodies' contact today (pushes, box-outs, post-ups) when no fourth body is in it.
Switch: `contactAll` for (1), `takerFailsafe` for (2), both on by default; with both off the regression equals the baseline.
Pass lines:
1. Both off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. These freeze today and must all finish, with the fail-safe OFF and the contact on (the cause is fixed, not covered): `--builds average` 5v5 seeds 116, 16, 24, 34 and 2v2 seed
   22; default builds 5v5 seed 3. Say which, if any, still needs the fail-safe.
3. `node tools/stall-hunt.js --hours 0.25 --builds average` with both on (M85: 8 of 70 frozen): frozen at most 1 in 100, each one left named; times the fail-safe fired; placements
   over 0.5 m 0.
4. The fastest a standing body is moved by a push, and the heaviest against the lightest: within what today's three-body contact gives the same pair.
Reading rule: M85's 11 to 12% is the starting rate; at least 70 games. Stop condition: if contact alone leaves more than 2 of line 2's 6 games frozen, stop and report why.
Expected in CJ's game: games stop locking up; players shoulder past a man standing in the way instead of running on the spot.
Results (Agent, 18 Dec, second chat): **games stop freezing: 0 of 82 on the final code, against 16 of 107 the same day with both switches off. But `npm run check` has not been run with
the switches on and `tools/baseline.txt` is not re-recorded: CJ stopped new runs at 15:27 (task well past its 40 minutes). Until it is, `npm run check` on main fails at its first step, the regression.**
- Commit b7654fa: src/contact.js, help.js, teammate.js, five.js, fatigue.js, intercept.js, rules.js, tuning.js, panel.js, bugroots.js; tools/stall-find.js (`--thaw`, fail-safe count); docs contact.md,
  rules.md, headless-sim.md, STATE.md (switch register), CLAUDE.md. Merged over M90 (it reads roles, so M90's re-binding needed nothing).
- Built: `contactAll`: the help defender and every 5v5 seat are in the same pair sums, each with his own weight, strength and stance; a standing bot pressed by a team-mate who is after the ball
  steps aside at 1.5 m/s (`giveWaySpeed`, a feel value I chose); people are never moved aside. `takerFailsafe` as the Spec, plus one addition: a taker who goes round without ever getting nearer is
  replaced after 8 s. A person sent for the ball who stands still for 2 s is replaced too (2v2 and 5v5).
- Line 1, **half done**: both off, `node tools/regression.js --node --set contactAll=0,takerFailsafe=0` "same as baseline" on the final code (headless only; `--set` does not reach the browser run). Not run: `npm run check`
  and `npm run sim:test` with the switches on, the re-record. With contact on (an earlier build) the first difference was line 117, the 2v2 section: everything before it, 1v1 included, was identical.
- Line 2: the six named games all finish with the contact on and the fail-safe off, **but they prove nothing: all six also finish on today's main without this change** (M88 and M87 sent them down other paths).
  Instead: 107 games with both off (2v2 and 5v5 seeds from 201, before M90) gave 16 real freezes. In 10 of them (2v2 203, 217, 219, 228; 5v5 205, 213, 214, 219, 222, 224) the game was left stuck for 40 s, then only
  `contactAll` was turned on in the running game (`--thaw contactAll=1`): all 10 went on, after 1.0 to 6.2 s. None needed the fail-safe.
  Not thawed: 2v2 240; 5v5 240, 244, 246, 253, 254. The 10 thaws were on the build before M90 and before the stance fix under line 4; not repeated on the final code.
- Line 3: `node tools/stall-hunt.js --hours 0.6 --builds average --procs 2 --from 501 --no-repeat`, stopped by me at 82 finished games: 2v2 0 of 42 frozen, 5v5 0 of 40; placements over 0.5 m 0; errors 0; fail-safe fired 5
  times in 5 games. 82 games cannot show "1 in 100" for certain. An earlier run on the merged code: 0 of 102 frozen, but the fail-safe fired 161 times (it counted a man running past the ball
  and turning back as stuck); fixed, and the 82 games are after the fix.
- Line 4 (scripted: you run into a standing man for the first half second of contact; fastest he is moved, m/s; today's pair is you and the on-ball defender):

  | | Today's pair, jog / sprint | Help defender, jog / sprint |
  |---|---|---|
  | Average into average (97 kg, strength 58) | 0.66 / 1.38 | 0.66 / 1.38 |
  | Heaviest into lightest (140 kg, 90 into 75 kg, 40) | 2.43 / 2.37 | 2.38 / 2.48 |
  | Lightest into heaviest | 0.35 / 0.78 | 0.35 / 0.78 |

  One of the six is over today's: 2.48 against 2.37 (sprint, heaviest into lightest). My first build gave the help defender the wrong stance rule; fixed before these numbers.
- **Still freezing: none seen** in 184 games with the change on. Still there, not a freeze: waits of 10 to 21 s for a ball (about 2 a game, as before). I did not look into them.
- Not done or not checked: looking at it on screen; the fail-safe alone on a real freeze; online; a fourth body's shoves are not called as push fouls (fouls are off).
- Time: about 1 h 45 min against 40. It went on finding games that still freeze, two half-hour hunts, the fail-safe's false alarms, and a leftover background search of mine that slowed the first hunt.
- To finish (about 6 minutes): `npm run check:update`, then `npm run check`.
- **Finished 18 Dec 15:45 (CJ's go-ahead 15:40):** on main 073b791, `npm run check:update` (baseline written, 3,127 lines: every body now pushes, so the games in it play out differently), then `npm run check`: exit 0, regression
  "same as baseline" in the browser and headless. Main's own check passes again. Line 1 now lacks only `npm run sim:test` with the switches on (3 failures on main before M92, see M87).
Verdict (Mediator, 18 Dec 2026, 15:50): **held open for one step, the second chat's: re-record the baseline (`npm run check:update`) and run `npm run check`.** Until then main fails its own check for both chats. The build
itself is accepted:
1. Both off, headless, "same as baseline" (re-run). Browser and the full check: with the step above. 2. My named games were a bad test (they finish without the change too, as the Agent found). In their place,
   5v5 seed 240 (average builds) still freezes on main 139d3aa with both off, at 205.2 s; with only the contact turned on at 40 s of the freeze, play goes on after 3.9 s (with only the fail-safe, 6.3 s): each works alone. 3. Met as far as 82 games can show: 0 frozen (16 of 107 with both off, same day), 0 placements, the fail-safe 5 times.
4. Met but for one pair 5% over (2.48 against 2.37 m/s): accepted.
Against CJ's sentence (players can push past each other, the fail-safe is only a backup): met. Time: 103 min (size 40), part of it the Mediator's test list.
Outside review (after two misses): -
CJ's game: -

## M89: The bots get the ball in after a basket: the inbounder throws only a pass that is open
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 40 minutes (the inbounder's read, the receiver, the count)        For: the second chat, after M92 and once M90 is in (count 5v5 again from the main of that moment: the receiver can then be any of four)
Why: CJ, 17 Dec 22:52: "a sequence of unbroken play between resets, as it would in real life"; 18 Dec 04:04 (the throw-in after a made basket). M81 (archive,
Not done): the bots lose 42% (2v2) and 48% (5v5) of their throw-ins after a make. The bot waits 0.8 to 2 s, then passes to its one team-mate with no look
at the defence (src/bot.js `throwIn()`), mostly into a defender standing in front of him; the team-mate often stands still.
Passes if (CJ, 18 Dec 14:15): "they're permitted the full 5, but when an opening is acceptable/safe the bot accepts it"; they are "inbounding it successfully most of the time". How
long they take and how safe is safe enough is for training: no hurry rule, no scripted timing. The safety a bot asks for is one number (a slider, `inboundSafe`), lower as the 5 s run out, so
`npm run tune` can learn it later.
Spec: behind the switch, on every throw-in (end line and sideline):
- The bot inbounder asks whether the pass would arrive (the game's own intercept look-ahead, `icIntercept`, and the bodies in the pass's line at the hand's
  height) and throws when it would. Until then he does what the rules let him: along the end line after a make, up to 1 m on the sideline, back
  from the line; a bounce pass or a lob if that one is open. Near 5 s he throws the best one there is. In 5v5 any team-mate may be the target.
- The receiving bot moves to get open while the throw-in waits, with the off-ball choices he already has (no scripted spot).
- Bots stop stepping onto the court with the ball (11 walk-ons in 460 sideline throw-ins, seeds 1-5).
- How good the read is follows basketball IQ, as the bots' other reads do.
Must not change: a person's throw-in; the defence (it may still pressure and steal); the switch-off path.
Switch: `inboundRead` (on by default); with it off the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes (re-recorded with it on if it differs, reason in the commit).
2. `node tools/stall-find.js --sizes 2,5 --seeds 1-10`, switch off and on, with a new count for every make: reached a team-mate who kept it 1.5 s; lost
   (intercepted; out; caught then out or a violation); kept after going out. Lost with the switch on: at most 16% in each size (the NBA's most careless
   team of 2025-26 loses 16.3% of all its possessions; teamrankings.com, to go into data/reference/sources.json with an id). The count with
   the switch off must give these for seeds 1-3 before it is trusted (Mediator, main 90e62e2, after M88): 2v2 172 makes, lost 34% (34 intercepted, 9 out, 16
   caught then out or a violation), kept after going out 50; 5v5 144 makes, lost 35% (28, 13, 10), kept 42.
   Also, off and on: the share of game time spent in a throw-in, split by fetching the ball, holding it and the pass in the air (the Mediator, checking M94 on main 1de2b7e, 2v2 seeds 1 to 3,
   first 5 minutes: 50, 40 and 44% of all play). A measure, not a limit: say what makes up what is left.
3. The same run: 5 s violations at most 2% of throw-ins, walk-ons 0, sideline throw-ins per game (today 49 and 43), time from make to pass (median, max).
Keep it lean. Report a hitch at once.
Reading rule: the spread is line 2's lost share in seeds 1-5 against 6-10, switch on; give both. Stop condition: if lost stays over 16%, stop and give the
causes left, counted; no second build in this task.
Expected in CJ's game: after a basket the bots usually get the ball in and play goes on; the inbounder slides along the line and waits for his man to come
open; if you stand in front of him and read the pass you can still steal it.
Results (Agent, 18 Dec, second chat): **the bots now keep most throw-ins after a make: lost 12.7% in 2v2 (29.8% with the switch off) and 10.8% in 5v5 (19.6%). One part of line 3 is NOT met: walk-ons are 16 in 1,470
throw-ins, not 0.**
- Commit 421f88d: src/bot.js (`throwInRead`, the 2v2 pass option, the fetch), intercept.js (`icPassSafety`, `icFoes`), teammate.js (`offBotPickInbound`), tuning.js, panel.js, bugroots.js, tools/stall-find.js (seconds in a throw-in by stage),
  tools/baseline.txt, data/reference/sources.json, docs rules.md and STATE.md.
- What was wrong: (1) he passed without looking; (2) his team-mate only weighed spots round the basket he attacks, 25 m from a throw-in after a make and out of a pass's reach, so he stood still; (3) in 2v2 the catcher
  often passed straight back to the thrower, still out of bounds (found after the first build: in seeds 1 and 2, 37 of 45 lost throw-ins were caught first; 5v5 already refuses that pass since M90).
- The read uses the look-ahead's own arrival time for every opponent (`icArrive`), not `icIntercept` itself: that gives yes or no, and the slider needs how clearly he misses it. IQ: poor vision overrates a pass by up to 0.3 s.
- Line 1: `node tools/regression.js --node --set inboundRead=0` "same as baseline" on the final code, headless (`--set` does not reach the browser run); re-recorded; `npm run check` exit 0. `npm run sim:test`: the same 3 FAIL lines as before M87, nothing new.
- Lines 2 and 3: `node tools/stall-find.js --sizes 2,5 --seeds 1-10`, run one game a process, default builds:

  | | 2v2 off | 2v2 on | 5v5 off | 5v5 on |
  |---|---|---|---|---|
  | Makes | 523 | 448 | 494 | 501 |
  | Lost | 156 (29.8%) | 57 (12.7%) | 97 (19.6%) | 54 (10.8%) |
  | intercepted / out / caught then lost | 75 / 34 / 47 | 15 / 7 / 35 | 61 / 30 / 6 | 11 / 10 / 33 |
  | Kept after going out / kept | 154 / 212 | 15 / 376 | 141 / 256 | 15 / 431 |
  | Lost, seeds 1-5 / 6-10 | 29.8 / 29.8% | 14.6 / 10.8% | 19.0 / 20.3% | 12.0 / 9.6% |
  | 5 s violations | 2 | 0 | 1 | 0 |
  | Walk-ons, sideline / after a make | 12 / 1 | 8 / 0 | 9 / 1 | 6 / 2 |
  | Other throw-ins a game | 52 | 26 | 42 | 26 |
  | Make to pass, s: median / max | 2.98 / 6.45 | 2.46 / 16.55 | 2.98 / 6.71 | 2.27 / 6.78 |
  | Game time in a throw-in | 44.5% | 33.6% | 41.1% | 31.9% |
  | fetching / holding / pass in the air | 11.7 / 25.1 / 7.7 | 9.1 / 20.9 / 3.6 | 9.6 / 23.6 / 7.9 | 7.9 / 20.5 / 3.5 |

  Frozen games 0 in all 40; placements over 0.5 m 0; the fail-safe fired 1 and 4 times (off, on). The count itself is M93's, which gave the Mediator's 90e62e2 figures exactly; I did not repeat that.
- What is left of the lost ones: 67 of 111 are the catcher running out of bounds with it himself; 26 are intercepted.
- The time share fell by about a quarter but a third of play is still a throw-in, mostly the thrower holding it (about 21%).
- Walk-ons: the share did not fall (off 23 of 1,949, 1.2%; on 16 of 1,470, 1.1%). From the logs: 9 are within 1 s of picking the ball up at a run, 3 have body contact, 4 neither. Two attempts did not get them
  to 0: coming to the ball slower, and a light stick while he is on the pivot foot. I had put it down to his body swinging round that foot; the numbers do not support that as the main cause. Both are still in. So is a stricter
  "can the catcher stop inside" test, which showed no effect on caught-then-lost either.
- Not done or not checked: watching it on screen; the 16.55 s longest wait in 2v2 (not traced); whether bounce passes and lobs are ever the pick (not counted); 1v1 is as before; teamrankings' 16.3% not re-read (a stored copy of the page shows other figures; its seasons were not clear to me, noted in sources.json).
- Proposed follow-ups: the catcher brakes after a throw-in instead of running on; the fetcher's last steps (walk-ons).
- Time, from git (In progress to Ready for review): 28 min (size 40). (Corrected: I first wrote "about 75 min", a guess.)
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M76: The brick sound only for real bricks: full for long shots, softer for mid-range, none for dunks
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 10 minutes (one rule in the rim cue)        For: the second chat, 3rd
Why: CJ, 18 Dec 03:04: "the brick noise (ball bouncing off the rim after a bad miss) plays on any contact. it should only happen from long
field goals as is, a less intense version for mid range bricks, and none for dunks, because it will trigger 3-4 times due to minor contacts."
Today: `src/fx.js` 474-478 plays `fxPlay('rim', 0.15 + lv * 0.85)` on every new rim contact, scaled only by ball speed; a dunk has its own
cue (fx.js 491) and still sets the rim cue off on each small contact after.
Spec: behind the switch, the rim cue reads the shot the ball came from (the shot's distance and kind, from the shot track the scorer already
keeps): a long field goal (a three, or a two from beyond about 6 m: say which line is used) plays it as today; a mid-range shot (about 3 to 6
m) plays a softer version (lower level, the same sound); a dunk or lay-up, and a ball with no shot behind it (a rebound tap, a loose ball), play
no brick; the board and net cues unchanged. One brick per shot: later small contacts of the same shot do not repeat it.
Must not change: the dunk's own cue; the board and net sounds; the switch-off path.
Switch: `brickByShot` (on by default); with it off the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. From one seeded game's log (or a cue counter): rim cues by shot kind before and after: dunks 0 after; long shots at today's level; mid-range
   lower; at most one per shot.
Keep it lean. Report a hitch at once (Agent rule 9).
Expected in CJ's game: a long miss clanks as now; a mid-range miss clanks more quietly; a dunk no longer rattles off three or four clanks.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M68: The layup gather takes real steps: the stride ends, the last two steps are planned, the plant foot stays on the floor
Status: Open (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 60 minutes (the gather's two steps, the swing foot clear of the floor, the checks)        For: the second chat, 5th (after M69: CJ's log of the skate can then be replayed)
Why: CJ, 18 Dec 02:32: "on driving to the basket after picking up the ball, the player started donkey kicking/skateboarding to the ring."
M65 (archive, Duet): on the planted gait the gather never drives the feet (src/finishing.js 68-80; src/player.js 89; src/anim.js 471, 649);
the running stride clock runs on (305-307), the hip sink presses a late swing foot onto the floor while it is re-aimed with the body (309):
47 cm of skate in 0.11 s; the other leg's heel fold (315-320) is held through the long swing: the kick, ankle 50 to 55 cm up.
Spec: behind the switch, on a gather (layup and dunk): the running stride ends; the penultimate and plant steps are scheduled from the
gather's time, each landing spot fixed at lift (as the cut plant's `F.tgFix`), so the plant foot lands before the take-off and stays
world-locked while the hips sink over it; a swinging foot is hung from the un-sunk hips so the sink never presses it to the floor; the bug
log counts only plant-state feet as planted (foot-skate.md 9.3).
Must not change: the gather's timing and the take-off (only the feet); the switch-off path.
Switch: `gatherSteps` (on by default); with it off the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes (re-recorded with it on, reason in the commit).
2. `npm run check:gather` and `npm run check:footskate` before and after: planted-foot slide in the gather (cm per frame, max; frames over 2
   cm: 0 after), swing-foot ankle height behind the hips in the gather (max; M65 had 55 cm), the plant foot down before the take-off (count of
   gathers where it is not: 0).
3. A contact sheet (`npm run sheet:gather`) of a layup gather at 4.3 m/s from 3.35 m (CJ's case), before and after, looked at.
Keep it lean: each check once. Report a hitch at once (Agent rule 9).
Reading rule: 2 cm a frame is foot-skate.md's measure; the counts must be 0. Stop condition: if the gather's time is too short for two steps
at that speed, stop and report the time and the step lengths needed.
Expected in CJ's game: driving in and picking up the ball, the player takes two real steps into the layup or dunk: no sliding foot, no leg
kicked up behind.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M69: Bug-log replay works again (it crashes in the help defender's drawing)
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 20 minutes (the crash, a replay of CJ's log, a check)        For: the second chat, 4th
Why: CLAUDE.md: "Glitches: ask for a bug log, don't guess"; the replay is how a log is read in motion. Mediator, 18 Dec 03:20 (M65): `node
tools/buglog.js mediator/buglogs/2026-12-18-0230-gather-skate.json.gz --replay` crashes in Chromium on main and on the log's commit 443c0fd:
`drawHelp` (src/help.js 291) "Cannot set properties of undefined (setting 'visible')", from renderState (src/loop.js 94), before any frame.
Spec: find why the help seat's meshes are missing in the replay page, fix it (in the replay set-up or by a guard where the meshes are
optional), and add the replay of a short bug log to `npm run check` so it cannot break silently again.
Must not change: the game.
Switch: none if the fix is in the tool; a guard in `src/` that changes nothing when the meshes exist needs none either (the regression shows it).
Pass lines:
1. `node tools/regression.js` "same as baseline"; `npm run check` passes, with the new replay step.
2. CJ's log replays: the tool's summary (first difference over its limit, the pickup at 273.48 s found or not).
Keep it lean: each check once. Report a hitch at once (Agent rule 9).
Reading rule: line 2 is a yes/no plus the tool's numbers. Stop condition: if the replay drifts (as Duet's Node replay did), report how far and
from when; do not tune it here.
Expected in CJ's game: nothing changes; his bug logs can be replayed again.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M66: Bots jump as high as they can for a dunk, not only as high as it needs
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 40 minutes (the take-off height choice, a slider, the dunk counts)        For: the second chat, 6th (after M68: both change src/finishing.js)
Why: CJ, 18 Dec 02:37: "allow bots to jump as high as they can for dunks, removing the economical way they dunk now. eventually it will be a
scale, for now and for testing, make it up to highest with a bit of leeway as long as the shot allows it." Observation 7
(`docs/research/gamemodes/stat-sheet-notes.md`): "only as high as required isn't a very common trait for high flyers" (CJ). Today the
take-off window (T13, `dunkWindow`, `docs/dunk-design.md`) makes every dunk jump only as high as the dunk needs.
Spec: behind the switch, a bot's dunk takes off with its full jump (the build's own vertical, as the body allows), unless the full jump
would make the dunk impossible from that take-off (for example the hand passes the rim before it can come down through it, or the window
has no take-off spot for it); then the highest jump that still allows the dunk, down to a leeway below full (a slider, `dunkJumpLeeway`,
default 0.10 = 10% of the full jump's rise; past the leeway, today's economical jump). The scale for later is one slider, `dunkJumpShare`
(1 = as high as he can, today's behaviour at 0); default 1 for testing. Human dunks unchanged (CJ's word was bots).
Must not change: human dunks; lay-ups and jump shots; the switch-off path.
Switch: `dunkJumpMax` (on by default); with it off the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes (the baseline re-recorded with it on, reason in the commit).
2. `node tools/dunk-check.js --sizes 2,5 --seeds 6-10`, before and after: bot dunks; the jump used as a share of the full jump (median, 10th
   percentile); the hand's height over the rim at the top (median); dunks that fell back to the leeway or below; made rate, open made.
3. A short dunk from close and a dunk from the far edge of the window (scripted or seeded): the take-off speed and apex before and after.
Keep it lean: each check once. Report a hitch at once (Agent rule 9).
Reading rule: seeded; line 2 is a measure, the share's median must rise to 0.9 or more (full less the leeway). Stop condition: if a full jump
breaks most dunks (made rate down more than 10 points), stop and report where the ball meets the rim.
Expected in CJ's game: bots go up high for dunks, clearing the rim by a good margin, instead of skimming it; your own dunks as before.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M30: Tonight's overnight run plays the game itself: random builds through the headless sim, the /test/ build, stamped
Status: Open, parked: do not build as written (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit"; paused by CJ 17 Dec 11:43, "break it down into smaller steps"; the stall hunt now does most of it, and the Mediator rewrites what is left, random builds)        Issue: -        Opened: 17 Dec 2026        Branch: main (tools), merged into Animation so it runs on the /test/ build        Size: 3 hours (runner, one switch list, stamps, analysis port, a short run, launcher); it must be ready for CJ tonight        For: nobody until rewritten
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

## M27: How the sandbox's big cuts compare with a real 180 deg turn, contact by contact (measure only)
Status: Open, parked (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 17 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 1.5 hours (one harness part, 9 sweep cases, CJ's two recordings)        For: nobody yet: the Mediator and CJ revisit it after the queue above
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
Status: Open, parked, after M27 (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 17 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 2 hours (foot roll in the gait, the straight checks, the sweep)        For: nobody yet: the Mediator and CJ revisit it after the queue above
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
Status: Open, parked, after M26 (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 16 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 1.5 hours        For: nobody yet: the Mediator and CJ revisit it after the queue above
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
