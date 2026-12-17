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

## Open tasks

## M61: Why two 5v5 games stall over a loose ball (seeds 5 and 7): measure only
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main (a report; tools only if needed)        Size: 40 minutes (replay the two games, the stall's first seconds, the code that keeps it)        For: Duet (measure only: no change in `src/`)
Why: CJ, 18 Dec 01:31-01:38: get ready for tonight's overnight stall hunt (M60); Duet "can act as a normal agent". M51 (archive): 5v5 seed 5
stalls 540 s over a loose ball (17% of the game, ended 2-7), not diagnosed; M53 (archive): 5v5 seed 7 stalls with the switches off (2-7), a
ball on the floor that nobody takes because the loose-ball look-ahead (`src/intercept.js`) counts a 5v5 placeholder seat as the opponent
who gets there first, and placeholders never take balls. Knowing these causes before tonight means the overnight run finds new ones.
Spec: measure and explain; change nothing in `src/`. On main's defaults: `node tools/stall-find.js --sizes 5 --seeds 5,7` (and the same games
with `--set liveAfterMake=0` if M56 has turned it on by then): for each stall, from its first 3 s: where the ball is, every player's distance
to it and what each is doing (role, bot choice, the look-ahead's answer: who it thinks gets there first), the log lines that keep it going,
and the file and line of the decision that keeps each player off the ball. Then say whether one cause explains both, and what a fix would
have to change (a proposal, not built).
Must not change: anything in `src/`.
Switch: none.
Pass lines:
1. For each of the two stalls: start time, length, the ball's place, each player's distance and choice, the look-ahead's predicted taker,
   and the file and line that keep the stall going.
2. Whether a placeholder is the predicted taker in each (yes/no, with the log or a printed value as evidence).
3. A one-paragraph proposed fix per cause, with what it would touch.
4. The findings go into `docs/headless-sim.md` (the 5v5 section) and under Results here.
Reading rule: seeded, so each stall repeats; show it repeats once. Stop condition: if a stall does not repeat on today's main, say so and
look for the next 5v5 stall in seeds 1 to 10 instead.
Expected in CJ's game: nothing changes. A short explanation of why 5v5 games freeze over a loose ball, and the fix to build.
Results (Duet):
- Commits: main 41b04c8 (Status In progress); the report commit is the one that sets Ready for review (this text and docs/headless-sim.md
  "5v5 loose-ball stall (M61)"). Nothing in `src/` changed. Probes were throwaway Node scripts through `sim/context.js` (not committed).
  Main at the time: liveAfterMake 0, dunkPhysics 0 (M56 not on), fiveOn 1; no `src/` change between 41b04c8 and f9dc777 (M60 touched tools only).
- Commands: `node tools/stall-find.js --sizes 5 --seeds 5-5` and `--seeds 7-7` (the tool takes a range, not "5,7"), each on defaults,
  with `--set liveAfterMake=1` and with `--set liveAfterMake=1,dunkPhysics=1`; seed 7 on defaults twice; then `--seeds 1-10` on defaults.
- Seeds 1 to 10, 5v5, defaults (score, stalls): 1 58-65 0; 2 52-64 0; 3 54-65 0; 4 76-59 0; 5 62-68 0; 6 57-66 0; 7 50-53 **1 (51.9 s, loose,
  8.3% of 624.2 s)**; 8 67-39 0; 9 49-63 0; 10 62-66 0. Seed 7 twice: identical (over at 624.2 s, 50-53, one stall of 51.9 s): it repeats.
- **Seed 5 does not stall on today's main** (stop condition): 62-68 on defaults, 32-55 with liveAfterMake=1, 51-53 with both switches, 0 stalls
  each. M51's 540 s stall (2-7, liveAfterMake on, the Animation build of that day) does not repeat. Seed 7 with liveAfterMake=1: 57-50, 0
  stalls; with both: 48-64, 0. No other 5v5 stall in seeds 1 to 10, so there is one stall to explain, not two.
- Pass line 1, seed 7: starts sim 572.2 s (game clock 51.99 s left), lasts 51.9 s to the final horn (the clock runs: the ball is live). Away1
  missed a three (shot 569.17, rim 570.65, "MISS ... hit the floor" 572.17); the ball rolls to (-13.45, 0.12), inside the end line under and
  behind the basket red attacks (x -12.42). Red's ball (onBall away). Seats at 572.17 (role, x, z, distance to the ball at (-11.6, 0.01)):
  home1 dfn (-4.61, 0.66) 7.02; away1 att (-2.90, 0.13) 8.70; home2 help (-8.83, -0.93) 2.93; away2 off (-5.44, -1.82) 6.43; home3 spot
  (-11.59, 4.80) 4.79; away3 spot (-11.38, 6.39) 6.39; home4 spot (-11.60, -4.81) 4.82; away4 spot (-11.38, -6.39) 6.40; home5 spot
  (-4.10, 0.24) 7.50; away5 spot (-4.68, 0.04) 6.92. What keeps each off the ball:
  - home1 (Home bot, the defender): **chooses to go** (look('def') go true, its intercept about 1.25 to 1.4 s), wants (-6.96, -0.70) m/s,
    and has not moved since 569.82: every step the character controller returns 0 movement, 5 hits on away5 (a placeholder) at toi 0,
    normal (0.111, 0, 0.994), gap 0.62 m = the two capsule radii 0.30 + 0.30 + the controller offset 0.02; `contact.pairs` empty, realStep
    not holding it. `src/defender.js` 210 (`defCC.computeColliderMovement`, movement used as velocity). It landed there from a contest
    jump at 569.51, against away5's capsule.
  - away5 (placeholder attacker): holds its spot at the top of the key, so it never moves off home1: `src/five.js` 58 (`fiveSpot`).
  - away1 (Opponent bot, the ball's team), 571.87: "Opponent (off): loose ball, lets it go: an opponent is there 1.05 s sooner";
    predicted taker home2 (intercept about 0.65 to 0.85 s): `src/intercept.js` 144 (foes = dfn and help) and 124; `src/bot.js` 249 sends
    it back toward x +2 (full court). It then shuttles between x about -4 and +3, turning about every 0.87 s (cause of the shuttle not traced).
  - home2 (help, the predicted taker): never chases; it takes a ball only within `HELP.grab`: `src/help.js` 279 to 284.
  - away2 (off): holds its off-ball spot (`src/intercept.js` 134: only the two bots chase).
  - home3, home4 (placeholder defenders): log "runs back" / "level with the ball" alternately about every 0.1 s (DEFEND Blue 3/4); never take
    the ball (`src/five.js`). away3, away4 hold their spots; home5 guards away5.
- Pass line 2: **No**, a placeholder is not the predicted taker. Printed: away1's look 'off' names home2 (help seat), 1.05 s sooner; `icBodies`
  (`src/intercept.js` 144) lists only dfn and help, so a placeholder cannot be the taker in today's code (M53's reading could not be
  checked). A placeholder is in it physically: away5's body pins the defender.
- Check of the cause (probe, not a change): with away5's collider off for 0.3 s from 572.2, home1 runs to the ball and secures it at 573.63
  ("Defensive rebound, blue"); play goes on.
- One cause or two: two together. (A) the defender's controller stuck at toi 0 on a stationary placeholder's capsule (the only bot that
  would go); (B) the ball team's bot stands down for the help defender, a body that never chases. Either alone would end this stall.
- Proposed fix A (pin): when the controller reports a hit at toi 0 against another player's capsule, separate the two by the offset (or
  slide along the contact normal) before moving, so a body touching another can still move away. Touches the shared controller set-up
  in `src/player.js` `makeCC` (offset, or a separation step) and `src/defender.js` 210; or, narrower, placeholders step off a body they
  stand on instead of holding the spot (`src/five.js` 58). Measure with `tools/stall-find.js` 5v5 seeds 1 to 10 and the regression run.
- Proposed fix B (look-ahead): count as foes only bodies that chase a loose ball: drop help from `icBodies` 'off' (`src/intercept.js` 144)
  until the help seat can chase, or let the help seat chase a loose ball it is first to (`src/help.js` 279 to 284), like M51's afterMake
  exception at `src/bot.js` 248. B also covers the 2v2 "opponent sooner" stalls listed in M35.
- Not done: the cause of away1's shuttle; M53's placeholder claim (old code); seed 5's M51 stall (it no longer happens).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M60: The overnight stall hunt: one double-click on CJ's PC runs hundreds of seeded games and lists every stall and error by cause
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 30 minutes (a .cmd like tune-overnight.cmd, the stall finder's output, a short test, the morning summary)        For: the main chat, now (before M55)
Why: CJ, 18 Dec 01:31: "will be in a position to do a sim test tonight? or would give us useless data"; 01:32: "we got about 2 more hours of
dev time to get something ready for the overnight". Mediator's answer (chat, 01:31): a balance run now measures a game mid-change (dunks,
the restart); stalls and errors stay true whatever changes, and every stall costs measurements later. A cloud chat's background job stops
minutes after it goes idle, so the run is on CJ's PC (the launcher's overnight pattern, `tools/tune-overnight.cmd`, docs/launcher.md).
Spec: `tools/stall-hunt.cmd` (and a launcher button if it is one line to add): updates the folder from main (as the launcher does), then
runs `tools/stall-find.js` on main's defaults (with M56's switches on once it lands; the run reads whatever main has when it starts) for
2v2 and 5v5 full court over a seed range sized to the night (one process per spare core, about 8 hours, seeds that do not overlap), each
game's result appended to a file under `stall-runs/<date>/` as it finishes (a run cut short keeps what it has); page errors and exceptions
recorded as well as stalls; a running count line in the window. `node tools/stall-hunt-sum.js stall-runs/<date>` prints the morning
summary: games, stalls by kind and cause (the stall finder's kinds plus the log line that kept it going), errors by message, each with
seeds and times to replay. No game code changes.
Must not change: the game (tools only).
Switch: none (a tool).
Pass lines:
1. `npm run check` passes.
2. A short run here (2 seeds a size, 2 processes): the files, the summary, and a seed known to stall (5v5 seed 5 or 7 on today's main, if
   it still stalls) listed with its cause.
3. The time per game on this machine and the seed count the .cmd picks for 8 hours (the formula, CJ's core count read at start).
4. Plain-words steps for CJ in `docs/launcher.md` (start it, stop it, where the results are).
Keep it lean: each check once. Report a hitch at once (Agent rule 9).
Reading rule: line 2 is a yes/no. Stop condition: none; if the launcher cannot run two processes, one.
Expected in CJ's game: nothing changes in the game. CJ double-clicks one file before bed; in the morning the summary lists every stall and
error found, ready for tasks.
Results (Agent):
- Commit: main 830ee22 (PR #421). Files: tools/stall-hunt.cmd (double-click: update from main, then 8 h), tools/stall-hunt.js (the runner),
  tools/stall-hunt-sum.js and tools/stall-hunt-summary.cmd (the morning summary, also saved as summary.txt), tools/stall-find.js
  (--jsonl: one line per game as it finishes, with its stalls, its WARN and ERROR log lines and any exception that stopped it; a game that
  throws is recorded, not fatal), .gitignore (stall-runs/), docs/launcher.md ("Hunt for stalls overnight"). No game code changed. No launcher
  button: the launcher's jobs are not one line to add (launcher/server.js and index.html), so the .cmd stands alone.
- How it runs: --update does what the launcher's Update does (changed files to launcher-backups/<time>/, local commits on backup/<time>,
  checkout -f -B main origin/main, npm install when the lock file changed). Then cores - 1 processes (at least 1); process i plays seeds
  from + i, from + i + procs, ... (no overlap), each seed at 2v2 then 5v5, one tools/stall-find.js run per game; a game starts only before the
  time limit. Results in stall-runs/<date>/games-<i>.jsonl (appended per game) and run-<time>.txt (commit, hours, processes, cores). The
  window shows one running line: minutes, games, stalls, errors, games an hour. Main's defaults (M56's switches included once merged:
  the run reads main as it is at the start).
- Pass 1: npm run check exit 0 (regression browser and headless "same as baseline").
- Pass 2 (short run here, 2 processes): seeds 1-2 at both sizes, then 5v5 seeds 5-8: 8 games, 0 errors, 1 stall. The summary lists it with
  its cause: "loose | BOT Opponent (off): loose ball, lets it go: an opponent is there # s sooner", 5v5 seed 7 at 572.2 s (51.9 s). 5v5
  seed 5 no longer stalls on today's main. It also lists 4 kinds of WARN line, with seeds and times (the make map out of date: 5 times in 4
  games; no measured aim point: 4 times in 2 games).
- Pass 3: on this machine about 25 to 30 s a game per process (4 games a minute on 2 processes). The run does not fix a seed count: it reads
  the core count at the start (procs = cores - 1) and plays until the hours are up; expected games ~ procs x hours x 3600 / seconds a game
  (8 cores at 30 s: about 6,700).
- Pass 4: docs/launcher.md, plain words: start, stop (close the window, finished games kept), the morning summary, where the files are.
- Not checked: the .cmd files on Windows (written with CRLF line ends, not run here).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M59: The dunking hand reaches from the drawn shoulder, so the ball stays on the palm in the slam and nothing runs after landing
Status: In progress        Issue: #295        Opened: 18 Dec 2026        Branch: main        Size: 40 minutes (one shoulder for reach and drawing in the dunk, the counts)        For: the main chat (after M55)
Why: CJ, 17 Dec 19:31 ("the hands extend way off the body to reach the hoop"). M54 (archive, Not done): the arm is now never past its length,
but the ball is off the drawn palm in 272 and 317 slam frames and one slam ran with the feet down in each size; the game's reach uses a
standing shoulder (`reachShoulders`, 0.82 x height) while the drawing's shoulder is elsewhere.
Spec: inside `dunkPhysics`: during the dunk (gather to release) the hand's reach is measured from the shoulder the drawing has (or the drawing's
shoulder is put where the game's is): one shoulder for both. The release happens before the feet are down, every time.
Must not change: the switch-off path; M54's other numbers (palm past the arm stays 0).
Switch: inside `dunkPhysics`; with it off the regression equals the baseline.
Pass lines:
1. `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. `node tools/dunk-arm-check.js --sizes 2,5 --seeds 1-5`: palm past the arm 0; ball off the palm over 5 cm in the slam 0 (M54: 272, 317);
   slam frames with the feet down 0 (M54: 1, 1); the shoulder off its chest place max (M54: 16.5, 21.1 cm).
3. `node tools/dunk-check.js --sizes 2,5 --seeds 6-10`: made, open made, the release speed (M54: 68.6% and 80.2%; 2.1 m/s down).
Keep it lean: each check once. Report a hitch at once (Agent rule 9).
Reading rule: line 2's three counts must be 0, no margin. Stop condition: if the two shoulders cannot be one without changing every reach
use (rebounds, blocks), stop and list the uses.
Expected in CJ's game: in a dunk the ball stays in the hand until it is thrown down; nothing floats off the palm.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M56: Fix the after-make stall, then turn play-on-after-a-make and the new dunk on (on the new main, after M57)
Status: In progress        Issue: -        Opened: 18 Dec 2026        Branch: Animation (fix), main (`test-settings.json`)        Size: 40 minutes (the taker's path, the placeholder, the list, one check that the lists agree)        For: the second chat (the main chat is on M54, M55)
Why: CJ, 17 Dec 22:52: "there needs to be a sequence of unbroken play between resets"; 18 Dec 00:35 (the dunk: "momentum needs to be done").
Mediator, 18 Dec 01:15: /test/ deploys main's `test-settings.json` (pages.yml 49-51); main's list lacks `liveAfterMake` and `dunkPhysics`, so
CJ has had neither. M53 (archive): with liveAfterMake on, 2v2 seed 10 and 5v5 seed 8 stall after a make: the team scored on's taker steers
straight at the ball into a body standing under the net (speed 0, stick held) for the rest of the game; and in 5v5 a placeholder seat is
counted as an opponent who will take a loose ball (it never does), so nobody goes for it (5v5 seed 7).
Spec: (a) the taker after a make goes round bodies on the way to the ball (the same path finding any loose-ball chase uses, or a steer that
does not hold against a body), and the team that scored does not stand on the ball under its own net (it is gated from taking it already;
it leaves as its transition choice says); (b) a placeholder seat that cannot take balls is not counted as a taker in the loose-ball look-ahead;
(c) then `liveAfterMake` and `dunkPhysics` default to 1 in `src/tuning.js` (after M57 there is one build and no separate list).
Must not change: the switch-off path.
Switch: (a) and (b) inside `liveAfterMake`; the regression with the switches off equals the baseline.
Pass lines:
1. `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. `node tools/stall-find.js` (or dunk-check's game list) `--sizes 2,5 --seeds 1-10` with main's new list: stalls after a make 0 (M53: 2);
   loose-ball stalls with a placeholder as the counted taker 0; any other stall listed with its cause.
3. Both default to 1; with both at 0 the regression equals the baseline.
4. After the deploy: the main link's settings dump shows both at 1.
Keep it lean: each measurement once; the regression and `npm run check` once each, at the end. Report a hitch at once (Agent rule 9).
Reading rule: seeded; line 2's counts must be 0, no margin. Stop condition: if the taker cannot get round a body without new path finding,
stop and say what exists.
Expected in CJ's game: on the main link, after a basket play goes on with nobody freezing or jumping (M51), and dunks use the new no-roll dunk
(with M54's slam once that lands); no game stops with the ball lying under the net.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M55: The dunker keeps his own momentum after the dunk: no speed cut, no set hang; the rim, the post or a body stops him
Status: Ready for review        Issue: #295        Opened: 18 Dec 2026        Branch: Animation        Size: 60 minutes (the after-dunk body, the hand on the rim, collisions, counts)        For: whichever Agent chat is free (after M54)
Why: CJ, 17 Dec 21:15: "very important, means that deflections exist and matter to the outcome"; 18 Dec 00:35: "momentum needs to be done
regardless of defender. waiting for that was a mistake". Decision recorded (docs/DECISIONS.md, 17 Dec 21:15). Today (Animation): at the
dunk the body's speed toward the rim is cut to `dunkAfterCarry` 0.35 (0 for a tall dunker) and the hand hangs on the rim for `dunkHang` 0.3 s
(`src/finishing.js`), set numbers, nothing physical.
Spec: inside `dunkPhysics`. After the release the dunker's body keeps the velocity it has and falls under gravity; nothing cuts it. If the
dunking hand is at the rim when the body would pass under it, the hand may grip the rim (within its reach) and the body swings and slows on
the arm as a hang would, and lets go; otherwise he flies on. The body collides with what is really there (the post and pad, the board's
underside, other players through the character controller) and lands where that leaves him. No passing through the rim, board or post.
Must not change: the switch-off path; the release (M54); lay-ups and jump shots.
Switch: inside `dunkPhysics`; with it off the regression equals the baseline.
Pass lines:
1. `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. The diff shows `dunkAfterCarry` and the set `dunkHang` are not used with the switch on (file and line).
3. `node tools/dunk-check.js --sizes 2,5 --seeds 6-10`: per dunk, the body's speed at the release and at landing, the landing spot past the
   rim (m), grips taken (and how long), collisions after the release (with what); frames where the body is inside the rim, board, post or pad:
   0; horizontal speed changes after the release that no collision or grip explains: 0.
4. Whether play after a dunk changed (M51's restart-check: the scored-on team's pickup time, the dunker's distance back on defence).
Keep it lean: each measurement once; the regression and `npm run check` once each, at the end. Report a hitch at once (Agent rule 9).
Reading rule: seeded; line 3's two 0 counts, no margin. Stop condition: if the rim has no physical part a hand can hold, say what is missing
and let the body fly on rather than a scripted hang.
Expected in CJ's game: at /test/, a dunker coming in fast carries on under or past the rim, grabs it if his hand is there, and lands where his
speed takes him; he can run into the post or a player.
Results (Agent):
- Commit: main 5f93b06 (PR #422). Files: src/finishing.js (decideDunkPhys: no dunkAfterCarry cut; dunkGripTake, stepDunkGrip; the slam
  re-aimed every step), src/player.js (one line: stepDunkGrip before the body moves), src/handling.js (with dunkPhysics the hand is on the
  rim while it grips, not for dunkHang), src/skeleton.js (the busy arm the same), tools/dunk-check.js (the body after the release),
  docs/dunk-design.md section 10. All inside `dunkPhysics` (off by default on main until M56): the measurements use `--set dunkPhysics=1`.
- Pass 1: switch off (main's defaults): `node tools/regression.js` "same as baseline"; `npm run check` exit 0.
- Pass 2: with dunkPhysics the dunk never reaches `dunkAfterCarry`: decideDunkPhys (finishing.js) no longer has the cut; the cut is only
  in decideFinish's roll path (dunkPhysics off). `dunkHang` with the switch on: handling.js playerHandPos takes the dunkPhysics branch
  (the grip) before the dunkHang line; skeleton.js busy uses 0 for a dunk instead of dunkHang. dunkMove's hangEnd mark still adds dunkHang
  to the move's length (finishing.js dunkMove), and the dunkPhysics slam does not use the move's marks.
- A change M55 forced in M54's slam (reported at once to CJ): with the body keeping its speed, the slam aimed where the rim was at the top
  threw the ball into the back rim (2v2 seed 6: 9.1% made). The swing now turns toward the rim from where the shoulder is each step
  (stepDunkPhysSlam); seed 6 went back to 66.7%.
- Pass 3, `node tools/dunk-check.js --sizes 2,5 --seeds 6-10 --set dunkPhysics=1` (with M53 on), 2v2 / 5v5:
  dunks 173 / 196; made 73.4% / 87.2%; open (a) 100% (33) / 100% (55).
  After the release, to the landing: horizontal speed at the release median 3.5 / 3.6 m/s (max 7.0 / 6.2), at the landing median
  1.1 / 1.1 (max 6.6 / 5.9); landed past the rim centre along the run-in, median 0.56 / 0.54 m (range -2.23 to 3.78, -1.77 to 2.67).
  Grips: 120 / 157 (held median 317 / 325 ms). They let go when the swing stopped carrying them on (80 / 117) or when the arm would
  stretch (40 / 40).
  Collisions after the release: board in 13 / 12 dunks, a player in 3 / 1, post, support or wall in 6 / 4.
  Steps with the body inside the rim, board, post, arm or base: 0 / 0. MET.
  Horizontal speed changes over 0.05 m/s in a step that no collision, grip or body contact explains: 14 steps in 9 dunks / 13 in 13.
  NOT 0. Most are one change of 1.7 to 2.0 m/s, 2 or 3 steps after the release, with no collision, no grip, no stick input. Not diagnosed.
  (The release's first steps are the likely place: the step after ctl.pending ends.)
  Release: open down speed median 3.1 / 2.1 m/s, total 3.9 / 3.9.
- Pass 4 (restart-check --set dunkPhysics=1,liveAfterMake=1, seeds 1-3, one run, after only): the scored-on team holding the ball,
  median 0.35 / 0.37 s (M51 with the switch off: 0.17 / 0.19 s); idle bot steps 0 / 0. Placements: 12 steps in 2v2 (largest 0.17 m) and
  17 in 5v5, largest 13.78 m. That is a real placement in 5v5, not seen in M51's run, and not diagnosed. The dunker's distance back on
  defence: NOT measured (restart-check has no column for it).
- Took about 75 minutes against 60.
- Proposed follow-ups: find the 1.7 to 2 m/s speed change just after the release; find the 13.78 m placement in 5v5 after a make
  (dunkPhysics and liveAfterMake on); the dunker's distance back on defence in restart-check.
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
