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
**Who does what (CJ, 18 Dec 12:24: "split the work between the main and second agent. Duet can have M85"), each in this order:**
- **Main chat** (throw-ins and bot choices: src/rules.js, src/bot.js, src/teammate.js, src/five.js): M83 (sizing, 20 minutes), then its build steps, part A first, as the Mediator writes them. **M83 is the priority: tonight's
  overnight run depends on it (CJ, 18 Dec 12:28).** The chats stop after each task for the Mediator's review (CJ, 12:33).
- **Second chat** (shooting, finishing, sound, the replay tool, the throw-in pass): M87, M89, M76, M69, M68, M66.
- **Duet:** M85 (measure only).
M83's build, M89 and M87 before tonight's overnight run (M85 if it is ready; the hunt skips frozen games). Both chats may re-record `tools/baseline.txt`: pull first, and if the other chat has changed it, record it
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

## M89: The bots get the ball in after a basket: the inbounder throws only a pass that is open
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 40 minutes (the inbounder's read, the receiver, the count)        For: the second chat, 2nd, after M87 (moved from the main chat 18 Dec 12:28 so M83 can start; land it before M83's build starts: both change src/bot.js and src/teammate.js)
Why: CJ, 17 Dec 22:52: "a sequence of unbroken play between resets, as it would in real life"; 18 Dec 04:04 (the throw-in after a made basket). M81 (archive,
Not done): the bots lose 42% (2v2) and 48% (5v5) of their throw-ins after a make. The bot waits 0.8 to 2 s, then passes to its one team-mate with no look
at the defence (src/bot.js `throwIn()`), mostly into a defender standing in front of him; the team-mate often stands still.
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
3. The same run: 5 s violations at most 2% of throw-ins, walk-ons 0, sideline throw-ins per game (today 49 and 43), time from make to pass (median, max).
Keep it lean. Report a hitch at once.
Reading rule: the spread is line 2's lost share in seeds 1-5 against 6-10, switch on; give both. Stop condition: if lost stays over 16%, stop and give the
causes left, counted; no second build in this task.
Expected in CJ's game: after a basket the bots usually get the ball in and play goes on; the inbounder slides along the line and waits for his man to come
open; if you stand in front of him and read the pass you can still steal it.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M85: Why bots leave a loose ball as "dead": 1 game in 8 froze last night (measure only)
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main (a report)        Size: 40 minutes (replay 3 to 5 of the night's frozen games on today's main, the moment it sticks, the code)        For: Duet (CJ, 18 Dec 12:24); no change in `src/`
Why: CJ, 18 Dec 12:02 ("write them into the docs"), after the overnight run (summary: `mediator/overnight/2026-12-17-summary.txt`, run on
abeb3be): 1,365 of 11,310 games froze (151 of 5,660 2v2, 1,214 of 5,650 5v5) over one loose ball for 120 s; the top causes, each ~600 games: "BOT
... (def|off): loose ball, lets it go: the ball is dead before it can get there", then "DEFEND Hips open ... turning to run" (273 games, 27,107 s)
and "lets it go: an opponent is there # s sooner". CJ, 17 Dec 22:52: "a sequence of unbroken play between resets".
Spec: measure only. On today's main (M80, M81 landed after the run started: say first whether each case still freezes), replay with
`node tools/stall-find.js --sizes S --seeds N-N --out FILE.json` at least: 2v2 seed 93 (67.5 s), 5v5 seed 1726 (300.9 s), 5v5 seed 990 (103 s), 2v2
seed 1243 (546.6 s, hips open), 5v5 seed 3 with the default builds (added by the Mediator 18 Dec 12:45: freezes on main 90e62e2 at 421.1 s, the ball dead after a
make, the taker 1.1 m from it), 5v5 seed 116 (7 s, "an opponent is there sooner"). For each: where the ball is and what state the rules give it
(live, dead, after a make, out of bounds, throw-in), why each bot reads it as dead or someone else's (file and line), who should take it by the
rules, and whether one cause explains most. A fix proposed per cause, not built.
Pass lines: 1. Each case: still freezes on today's main (yes/no); the state, the reading, the file and line. 2. The share of the night's frozen
games each cause explains (from the summary's counts). 3. A fix per cause in one paragraph. 4. Findings under Results and in `docs/headless-sim.md`.
Reading rule: seeded. Stop condition: if none freeze on today's main, run the hunt for 30 minutes (`node tools/stall-hunt.js --hours 0.5`) and
diagnose what freezes there instead.
Expected in CJ's game: nothing yet; the cause of the frozen games and the fix to build.
Results (Duet): Main 4d7e5f6 (and 3010446 before M88 landed; same verdicts), commands `node tools/stall-find.js --sizes S --seeds N-N --builds average
--out /tmp/m85/today2/sS-N.json --log ...` (the night's settings), seed 3 with the default builds. No change in `src/`.
1. Still freezes on today's main: 2v2 seed 93 no (over 873.6 s, 62-69; on the night it was a 10.4 s stall, not a frozen game: the ball went out
at 69 s and the throw-in was fetched); 5v5 seed 1726 no (over 750.9 s); 5v5 seed 990 no (over 825.6 s); 2v2 seed 1243 no (over 850.9 s);
5v5 seed 116 YES (frozen from 7 s, 0-0); 5v5 seed 3 (default builds) YES (frozen from 421.1 s, 34-34). M80/M81/M88 change each game's path, so
"no" means these seeds no longer reach the moment, not that the cause is gone. The three "no" cases were replayed on the night's commit abeb3be
(a worktree) to see the moment:
- 5v5 990 (103 s): the ball went out at -8.87, 7.62; rules: throw-in, stage fetch, "You (16.3 m away) goes to it" (`src/rules.js` 254). The bots'
  "lets it go: the ball is dead before it can get there" (`src/intercept.js` 122) was right and is only the last line logged (`src/bot.js` 338
  logs a change only). The fetcher (bot.js 304: inbound -> go) stood at 5.17, -0.40 for the rest of the game, touching home5 (0.62 m) and
  away5 (0.68 m), the seat-5 placeholders at the top of the key.
- 5v5 1726 (300.9 s): out at 6.85, 8.83 off a deflected pass; throw-in, fetch, Defender 2 (6.7 m). Fetcher wedged between home5 and away5 (0.62 m each).
- 2v2 1243 (546.6 s): after a make (liveAfterMake), `rules.afterMake` names the Defender as taker (`src/rules.js` 205); ball at rest under the net,
  1.5 m away. He stood at 11.31, -0.28 between the help defender (0.62 m, standing under the rim) and his own teammate (0.66 m); his stick
  pointed at the `botRoundBodies` waypoint (bot.js 122), the contact push asked 0.31 m/s, and the character controller (`src/player.js` 159)
  returned zero movement every step. "Hips open" is the other defender's chatter, unrelated.
- 5v5 116 (today, 7 s): a missed three rests live at 11.59, 0.28; the opponent's defender goes (there in 1.10 s, `src/rules.js` 417 rulesDefChase),
  the home bot lets it go ("an opponent is there 0.90 s sooner", intercept.js 124). The defender stood at 4.64, -0.59 from 4.5 s to the end:
  input at the ball, wanted 6.9 m/s, `defCC.computeColliderMovement` (`src/defender.js` 211) returned (0,0,0) every step; touching home5 (0.62 m)
  and away5 (0.67 m). Nobody else goes: the help seat and teammate never chase (intercept.js 142-145) and the look-ahead still counts the stuck
  defender as first.
- 5v5 3 (today, 421.1 s): the after-make throw-in worked, the pass went out at 11.48, -7.64; throw-in, fetch, Defender 2 (8.3 m). From 436 s on he
  stands still touching home2 (0.62), home5 (0.62) and away5 (0.61); nobody else may take a throw-in.
One cause: the player the rules or the look-ahead name as the ball's taker is pinned against a body that never moves (5v5: the seat-5 or spot
placeholders, `src/five.js` 39-58; 2v2: the help defender or teammate who stands, or a defender guarding him); his controller returns zero
movement every step, and the game waits for him alone. M61 found the same pin on one 5v5 seed.
Sample of the night's frozen games (abeb3be, at the stall's start + 15 s, every player's position for 6 s): 2 games for each of the 9 largest
last-line labels (2v2 and 5v5 where both exist), 18 games: in all 18 the taker named by the rules (10 throw-in fetches, 3 after-make takers) or
the bot that "goes for it" (5 live loose balls) moved 0.00 m in 6 s while touching another body at 0.60-0.69 m. In 16 of the 18 5v5 cases seen a placeholder
seat is one of the bodies; in the 9 2v2 cases it is the help defender, the teammate or a defender guarding.
Today's hunt (`node tools/stall-hunt.js --hours 0.25 --procs 3 --builds average`, 15 minutes, started on 3010446): 8 frozen of 70 games (11%;
the night: 12%): 2v2 seeds 15, 22; 5v5 seeds 16, 18, 24, 28, 30, 34. Probed on 4d7e5f6: 5v5 16, 24, 34 and 2v2 22 freeze the same way (a
throw-in fetcher standing touching a spot seat, the seat-5 pair or the help defender); 2v2 15 no longer freezes.
2. Share: the summary's last line is not the cause; one cause explains every frozen game looked at (27: 18 sampled, 3 named night cases, 6 on
today's main). The 9 labels sampled cover 1,161 of 1,365 frozen games (85%): "dead before it can get there" 510 (37%, the correct reading of
a ball that went out or was made, then a stuck fetcher or taker); "an opponent is there sooner" 189 (14%, the look-ahead trusting the stuck
body); defender lines (Hips open 218, level with the ball 91, protects the rim 48, Squared up 41) 398 (29%, chatter while the game waits);
"Throw-in ... nobody placed" 64 (5%). By size: 5v5 1,214 (89%, placeholders), 2v2 151 (11%, standing bots). The other 204 were not sampled.
3. Fixes, one per part of the cause (not built): (A) Unstick the mover: when a body asks for more than 1 m/s and its controller gives under
0.02 m for 0.3 s while touching a capsule, step it along the contact's tangent (the side with more room) for 0.3 s, or let the controller
slide off a capsule it touches at toi 0 (`src/player.js` 159, `src/defender.js` 211, `src/teammate.js` 148, `src/help.js` 260). (B) Bodies that
stand yield: the placeholders (`src/five.js` 50-58) and a still help defender or teammate step off a player pressing into them, or a
placeholder's collider stops blocking players (M61 showed play goes on with away5's collider off for 0.3 s). (C) No single point of failure:
when the named throw-in fetcher or after-make taker has not got closer for 2 s, the rules hand the ball to the next nearest player of that
team (`src/rules.js` 205, 254, bot.js 304), and the look-ahead drops a foe who has not moved for 1 s from "there sooner" (intercept.js 124,
142-145). A alone would clear every case seen; B removes the most common wedge (5v5); C stops any future pin from freezing a game.
Side finding: in 5v5 116 the placeholders Red 3 and Red 4 flip "runs back" / "level with the ball" every frame (`src/five.js` 64-65, no
hysteresis). Not measured: browser checks (no browser here); the 204 frozen games outside the 9 labels.
Docs: `docs/headless-sim.md`, "Frozen games: the taker is pinned (M85)". Commits: 3010446 (In progress), this one.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M87: Re-calibrate the shooting so the jump shot's roll and its physics agree
Status: In progress        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 45 minutes (run the calibration, the warn counts before and after, make rates against the NBA)        For: the second chat, 1st (before the next overnight run)
Why: CJ's worry (18 Dec 02:49): "the ideal play will end up just being one person capable of dunking every play"; the overnight run: 9,792 jump
shots "rolled as a make but the physics missed it" and 1,704 the other way ("the make map is out of date ... run npm run calibrate"), 3,664
with "no measured aim point"; the research room (bridge-to-game.md section 8): the alternatives to dunking must be real. Shooting first
scored 1.68 points a possession but was chosen 7% of the time.
Spec: run the calibration (`npm run calibrate`, docs/shooting-stats.md) on today's main defaults (fatigue on), so the make map and aim points
match the physics; no change to the shot model's rules. Then measure.
Pass lines: 1. `node tools/regression.js` "same as baseline" before re-recording (the make map is data: say what changed); `npm run check`
passes. 2. `node tools/stall-hunt.js --hours 0.5 --builds average`: the two "rolled as ... but the physics ..." warns and the "no measured aim
point" warns per 1,000 shots, before (the night: 11.7 and 4.4 per 1,000 attempts) and after (near 0); make rates by zone (rim, mid, three)
against the NBA (`data/reference/`, source ids).
Keep it lean. Report a hitch at once.
Expected in CJ's game: jump shots go in when the meter says they should; threes become a real option.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M83: 5v5's six extra players choose for themselves: the open off-ball action set (design and first build)
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main (a report)        Size: 20 minutes (read the code, count, propose the build steps; no build)        For: the main chat, now (discussed with CJ 18 Dec 12:40)
Why: CJ, 17 Dec 11:52 (docs/DECISIONS.md Part B; docs/headless-sim.md "5v5"): "open up the rules to allow them to do anything rather than
coding in specific off-ball movements? Then when we run the sim, we can explore what they learn to do and the outcomes." 18 Dec 02:32: the
overnight run "should look for bugs, but primarily be about exploring AI choices and the freedom side of it." 04:17: "im pretty sure i requested
5v5 players to act tonight". The Mediator never wrote this as a task (docs/headless-sim.md's 5v5 build order, tasks 2 and 3); lesson recorded.
CJ, 18 Dec 12:40 (docs/DECISIONS.md, 5v5 order): the ball first, then free movement; all of it today. The Agent's draft below is accepted as the
direction (its points 1 to 5 checked by the Mediator: seats 3 to 5 took 0 shots in every 5v5 game of two runs, 8 games).
Spec (this rewrites step (a); measure and propose, no build). Parts: **A** all ten can play the ball; **B** free choice, on and off the ball, no set
spots; **C** the exploring slider (0 by default; seeded); **D** the record of each choice and what came of it. Answer:
1. Part A, sized: what stops seats 3 to 5 from being passed to, catching, rebounding, taking a loose ball, dribbling, shooting and guarding the ball, each with
   file and line. Two routes compared by lines touched and risk: (i) keep today's four live roles (att, off, dfn, help) and re-bind which seat fills
   `off` and `help` as play moves (as `bindFor` / `rolesSwap` do already), the pass option first choosing among all four team-mates; (ii) every seat gets its
   own off-ball state instead of the one `mate`. Recommend one. Say what route (i) cannot do (two team-mates calling, catching or crashing at once).
2. Part B's action table: each action (move to any floor point, call for it, screen, cut, box out, crash, run back, rest; guard, help, switch, protect the rim), whether
   it exists (file and line), whether the physics supports it, and the facts its score would read. Not supported: listed, not faked.
3. The build as steps of at most 45 minutes, each ending in something CJ can watch in Watch 5v5, with its files, so the second chat can take a step that does
   not collide. Expected cost in games an hour.
Must not change: anything in `src/`; 1v1 and 2v2 stay as they are in every later step.
Pass lines: 1. Part A's blockers, each with file and line, and the two routes compared with a recommendation. 2. Part B's table. 3. The steps, sized, with files.
Reading rule: the Mediator checks five of the file-and-line claims at random. Stop condition: 30 minutes; report what is known.
Expected in CJ's game: nothing from this; the build tasks follow at once, part A first.
Results (Agent): **Sizing, 18 Dec 12:41 to 12:50. No change in `src/`.** Read on main 13960d3. Beside the reading, route (i)'s core was tried on a **throwaway copy in /tmp (not
in the repo, about 45 changed lines, not for use as it is)**, so the recommendation rests on a run. The Agent's earlier draft is kept below this.

**1. PART A: what stops seats 3 to 5**

| They cannot | Because | Where |
|---|---|---|
| be passed to | the handler's team-mate is a fixed pair (`mateOf`: for seats 3 to 5 it even returns Red 1 or 2, the wrong team for Blue) | src/players.js 82; read by `bindFor` 186 |
| | the bot weighs one pass, to `mate`; `passTo` and `passTarget` know one receiver | src/bot.js 460-473; src/passing.js 88; src/teammate.js 333 |
| catch | only the bound `mate` catches; every other attacker is skipped | src/teammate.js 116-139 (`stepMate`) |
| take a loose ball or rebound | hands go up for `you`, `mate`, `def` only; secure exists for `def` and `help` only; nobody but the handler's and his guard's bot ever chases | src/reach.js 105; src/rules.js 401; src/help.js 285; src/intercept.js 136-150 |
| | the ball does not even bounce off them: the ball's collider meets only the world, bodies are four hand-written contacts | src/ball.js 43; src/loop.js 18-21 |
| dribble, shoot | no bot (`bot: null`); otherwise they have everything: attack, defence and off-ball state, meshes, kit, body | src/five.js 22-31; kit src/rules.js 43 |
| guard the ball | same: no bot to defend with (`dfn.bot.defence()`), and they are never bound. `guardOf` already pairs them | src/players.js 307, 81 |
| take a throw-in | left out by name | src/rules.js 329 |
| (and the stand-ins' step, drawing and animation run by seat, not by role, so a bound seat would be moved twice) | | src/five.js 54, 84; src/anim.js 977 |

**The two routes**

| | (i) re-bind who fills `off` and `help` | (ii) every seat its own off-ball state |
|---|---|---|
| What changes | `mateOf` reads a choice; a seat that loses its role becomes a free body; pass option scores four men; one loop gives every free body ball contact, catch and chase | `mate`, `CTX.off`, `CTX.help` and the names 'mate' / 'help' become lists everywhere |
| Lines touched | about 45 in the trial; 200 to 300 with the pass choice, loose balls and switch | `mate.` is used 385 times in 22 files (218 in teammate.js), `CTX.off` 54, `CTX.help` 55, the string 'mate' 87 |
| Risk to 1v1 and 2v2 | low: behind `five()`. Trial: regression "same as baseline" both; 2v2 seed 1's log identical to main's, byte for byte | high: rewrites the code 1v1, 2v2, online and the bug log run on |
| Time | today | days |

**Recommended: route (i).** The trial (a seat binds to whichever team-mate is most open, or nearest a loose ball), 5v5 seeds 1 and 2, 10-minute games:

| | main | trial |
|---|---|---|
| Field goal attempts by seats 3 to 5, both teams | 0 and 0 | 21 and 24 |
| Attempts by all ten seats | 79 and 108 (seats 1, 2 only) | 72 and 81 |
| Seats 3 to 5 with at least one attempt | 0 of 6 | 5 of 6 and 6 of 6 |
| Their rebounds | 0 and 0 | 8 and 6 |
| Finished / frozen; placements over 0.5 m | 2 / 0; 0 | 2 / 0; 0 |

Two games show that it runs, not how well it plays. The trial was not looked at on screen: drawing is untested.

**What route (i) cannot do:** (a) one attacker and one helper at a time have the full hands-up reach and jump for the ball; the other bodies can only take a ball that comes
within a grab (0.55 m, under 2.3 m, as the help defender now). So two team-mates going up for the same rebound is one jumper and one man standing by. (b) One receiver per
pass: the man passed to is bound as the pass starts. Two men **calling** or **cutting** at once is fine (a call is a flag per player, once the pass choice reads all four).
(c) Re-binding puts a body on the floor, so it must wait while either man is in the air (`roleEnter`, src/players.js 155, 158). (d) The shot contest and pokes are read from the
on-ball defender only (src/defender.js 394), as in 2v2: a second man helping is a body in the way and a jump at the rim (M48), not a contest. If (a) matters later,
hands-up for every seat is its own task (src/reach.js), not route (ii).

**2. PART B: the action table**

| Action | Exists? | Physics? | Facts its score would read |
|---|---|---|---|
| Move to any floor point | partly: 10 set spots, `offBotSpots` / `offBotPick`, src/teammate.js 259, 271; reads only two defenders | yes | would the pass arrive past every defender (`offSegDist`), distance to nearest defender and team-mates, what his own shot is worth there (`shotValue`, src/bot.js 411), the walk, his bar |
| Call for it | yes, when he arrives open from a cut (src/teammate.js 310); raises the handler's pass score (src/bot.js 467) | yes | how open he is, his shot's worth here, time since the last call |
| Cut | yes, two set points (src/teammate.js 266, 281) | yes | falls out of "any point" near the rim: is the lane empty, is his man further from the rim than he is |
| Screen | **no** | **in part**: bodies block bodies, so a standing man is an obstacle and defenders steer round him; free bodies have no weight or strength in contact (`contactBodies`, src/contact.js 32, knows three) and no rule for an illegal screen | where the handler's defender is, the line the handler wants, his distance to it |
| Crash the glass | only for a man who just shot (src/bot.js 260-300) | grab yes; jump for the bound man only (route (i), a) | the shot's likely landing (that same code), who is nearer, bodies inside him |
| Run back (after our shot) | same place, the shooter only | yes | how many are already back, the same landing read |
| Rest | no choice for it; jogging refills the bar (M79) | yes | his bar, distance of the play from him |
| Guard his man | yes, generic (`helpSpot(p, man)`, src/help.js 11) | yes | as now |
| Help | yes, same function: a beaten handler | yes | as now, less when a team-mate already helps (today each would go) |
| Switch | **no**: the pairs are fixed (`guardOf`) | yes | the two guards' distances to each other's men, size and speed against them |
| Protect the rim | yes, generic, counts team-mates already there (src/help.js 86); its jump 144 | yes | as now |
| Run back on defence | yes, generic (src/help.js 40) | yes | as now |
| Box out | on-ball defender only (src/contact.js 171) | **in part**: stands between and blocks; the push-back is for three bodies only | nearest opponent, his distance to the rim, the landing read |
| Chase a loose ball | handler's and his guard's bot only (`look`, src/bot.js 333; src/intercept.js) | yes, grab | `icChase` with every body in it: it already takes a list of team-mates and stops two going |

Left out, not faked: pushing or sealing by free bodies, moving-screen fouls (fouls are off), hands-up contest by a second defender, a lob to a cutter (`src/oop.js` is the pad's).
On the ball: the bot already picks continuous spots (`pickSpot`), not a list; what it lacks is choosing *whom* to pass to.

**3. THE BUILD, in steps** (sizes are working minutes; tasks have lately run at or under their size). Each ends in Watch 5v5.

| Step | Min | Files | CJ sees |
|---|---|---|---|
| 1. Any seat can be the receiver, handler or on-ball guard; pass choice over four men; throw-ins by anyone; the switch `fiveFree` | 45 | players.js, five.js, anim.js, rules.js (inbounder), bot.js `decide`, fatigue.js (bar drawn for all), tuning.js, panel.js | the ball goes to all five, all five shoot |
| 2. Every body meets the ball: bounce, catch, secure, chase, rebound | 45 | five.js, rules.js (gained by whom), intercept.js (all bodies), loop.js (one call) | any of the ten picks up rebounds and loose balls |
| 3. Off the ball on offence: any point, cut, call, crash or get back, rest; per-seat | 45 | **new** src/offball.js, five.js (hook), bot.js (reads calls), index.html | no corner men: they move, cut and call |
| 4. Off the ball on defence: guard, help, switch, protect, run back, box out (as a body) | 45 | **new** src/offdef.js, five.js (hook), players.js (pairs can change), index.html | defenders help and swap men |
| 5. Screens | 30 | src/offball.js | a man stands in the defender's way |
| 6. Exploring slider (0 by default, seeded) at each choice | 20 | one helper used in bot.js `decide`, offball.js, offdef.js; tuning.js, panel.js | nothing at 0 |
| 7. The record: each choice's who, what, where, scores, drawn or top, and the possession's points; the summary table | 40 | **tools/stall-find.js, tools/stall-hunt-sum.js only** | the table in the morning |

Order 1, 2, 3, 4, 7, 6, 5: about 4.5 hours by size. 1 to 2 is part A; 3, 4, 5 part B; 6 part C; 7 part D.
**The second chat can take step 7 at any time**, only in `tools/`, once the log line is agreed. Proposed: `CHOICE <player id> off|def|ball <action> <x>,<z> <score> top|drawn of <action>=<score>,...`
One line a choice, written by steps 3 to 6. It can take step 4 once 2 is in (its own file). **Not 1, 2 or 6 while M89 is open:** M89 edits `throwIn()` in src/bot.js and the
receiver's movement in src/teammate.js. Step 1 also changes who the receiver of a throw-in is, so M89's 5v5 numbers should be counted after step 1 (2v2 is unaffected).
New top-level variables need `node tools/gen-bugroots.js`. The bug log still records four seats only (src/buglog.js 28), so a 5v5 glitch is not fully in CJ's file: not in these steps.

**Games an hour:** the trial used 16% more computer time per second of play than main (seed 1, twice each: 34.5 and 35.0 s against 38.3 and 38.6 s, for 814 and 776 s of play), so about 14% fewer games.
Steps 3 to 5 add scoring a few times a second per man, not per physics step, so a small cost is expected, unmeasured. Plan on about four fifths of last
night's 5v5 count, and measure it in step 2.

**Risks to tonight:** steps 1 and 2 carry it. After those, each step can be left out and the night still has ten players who play the ball. More players near the ball could
change the freezes either way; M85's causes sit in the same chase code as step 2 (src/intercept.js), so its findings should be read before step 2 starts.

---
*The Agent's earlier draft (12:36), kept as written:*
**Not started: CJ will discuss this with the Mediator first** (CJ, 18 Dec 12:36: "sure, but write it up as a task for the mediator
and i'll discuss there before you begin 83").

**Proposed task text (the Agent's draft, for the Mediator to accept, change or drop).** CJ asked at 12:34: "is it giving the bots specific instructions? or
just finding out what we could literally let them pick. this is the foundation for tonights run". The Agent recommended "explore" for tonight (choices recorded,
no learning overnight) over "learn"; CJ said "sure" to that, to be settled with the Mediator.

*Title:* 5v5: all ten players choose freely, every choice and what came of it recorded (explore, no training yet).

*What the code says today (read on main, 18 Dec; nothing measured or run):*
1. **The six stand-ins are outside the play.** They never touch the ball: `fivePlaceholderStep` (src/five.js) only moves them, no ball contact or catch exists
   for the 'spot' role, and the ball handler has one team-mate he can pass to (`mate`, src/bot.js `decide`, the pass option; src/passing.js `passTo`). So if
   only their movement choices are built, six of ten still cannot get the ball, and "call for it", "cut" or "screen" cannot pay off for them.
   **This comes first**, before any action set: pass to any team-mate, catch, take a rebound or loose ball, then be the ball handler.
2. **Today's off-ball bot picks from a fixed menu:** 10 spots round the basket (`offBotSpots`, src/teammate.js: 6 on the arc, 2 mid, 2 cuts), and `offBotPick`
   takes the best score. Copying it to six more seats is the quick route, but it is the "coding in specific off-ball movements" CJ said not to do (17 Dec 11:52).
3. **The bots always take their top-scoring choice.** The only noise comes from low IQ (`noise()`, `spotNoise()`, src/botiq.js), and the hunt's average builds play
   at IQ 100, where it is 0. A night of that mostly plays our own weights back.
4. **The hunt does not tie an off-ball choice to a result.** `tools/stall-find.js` records points against a possession's first on-ball choice; off-ball choices are
   only counted.
5. **Choosing is not learning.** The hunt changes no weights; `npm run tune` is the trainer, separate.

*Proposed Spec, in order, each step useful if the day ends there:*
- A. All ten can play the ball: any team-mate can be passed to, catch, rebound, take a loose ball and become the handler; the defenders guard, help and contest
  with the code the help defender has.
- B. Free choice off the ball: a player scores points sampled anywhere on the floor (no list of spots) on facts the bots already read (a pass can get there,
  distance from defenders and team-mates, worth of a shot from there, the walk), beside the other actions: call for it, screen, cut, box out, crash or run back,
  rest; on defence guard, help, switch, protect the rim, run back. Same scored, IQ-read choice as the four bots. An action the game has no physics for is left
  out and listed, not faked.
- C. Exploring: a share of choices is drawn from the options by score instead of always the top one (a slider, 0 = always the top; seeded, so a game replays
  exactly; only the hunt turns it up). It is separate from IQ, so it does not make a bot misread the floor.
- D. The record: per choice, who, what, where, the options' scores, whether it was drawn or the top one, and the possession's points; a table in the summary.

*Switch:* one for A and B (off = today's stand-ins, regression equal to the baseline), the exploring slider inside it.

*Proposed pass lines (numbers for the Mediator to set):* switch off "same as baseline" and `npm run check` passes; in 10 5v5 games every one of the ten seats catches passes,
shoots and rebounds (a count per seat); positions chosen are spread over the floor, not clustered on set spots (a heat map or count per zone); with exploring on, every
action is tried and the same seed gives the same game; frozen games no more than today's rate (the night: 1,214 of 5,650); games an hour before and after, as this will slow the run.

*Questions for CJ and the Mediator:*
1. Explore tonight, train later (recommended), or is a training run wanted tonight? Training on choices nobody has checked is the bigger risk.
2. If only part is ready tonight, is A alone worth running? The Agent thinks yes: ten real players, with today's simple movement for the extra six.
3. How much exploring: the Agent suggests about 1 choice in 5, or half the games at 0 and half with it on, so the two can be compared.
4. Step (a) as written (the full table, file and line, work counted per action) has not been done. It should still come before the build is sized; the points above are
   only what a first read showed, and A may be the largest part.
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
