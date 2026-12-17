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
- **Before a tuning run (research room, 18 Dec, bridge-to-game.md section 8):** the box score and shot record reconcile to 0 (M75 checks,
  a fix follows); the defence adapts to what is working (threat, `docs/research/gamemodes/threat.md`), else the best play repeats forever;
  wider mirror builds (five different builds, the same five on both teams, or guard, wing and big worlds); held-out NBA measures never
  tuned to (assisted share, usage spread); a floor on play variety; a pool of earlier bot versions to play against (league training).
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

## Open tasks

## M77: Fatigue: a stamina bar that refills fast, and a maximum that falls when sprints are stacked back to back
Status: In progress        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 90 minutes (the two layers, the body penalties, bots reading it, the bar on screen, the counts)        For: Duet (this task allows changes in `src/`; pull before each push, `src/bot.js` may also be touched by M71)
Why: CJ, 18 Dec 02:51: "a sprinter uses up his bar, sprinting from one side to the other renders him nearly useless for the next play. we can use
2k's fatigue system as the foundation"; 03:08: "real rates definitely not ... instead of a quick drain quick fill, make it that draining it too
many times back to back applies a penalty to the maximum stamina unless it's used very sparingly. if a bot spams sprints, he'll hinder
himself to the point where he is useless, without enforcing it every play immediately"; 03:09: "happy for that design. it just needs to be
enough to nerf the constant sprints to the basket, while not deleting the play style, and also treading the middle ground enough that we can
collect data about it. rather than killing the build and seeing no one dunks and pretending we're surprised." Decision recorded
(docs/DECISIONS.md, 18 Dec 03:09). Research: M70 (archive), `docs/research/fatigue.md`, `data/reference/fatigue.json`.
Spec: behind the switch, every player (people and bots, the same rules):
(a) the bar, 0 to the current maximum: sprinting, hard cuts and dribble moves, jumps and contact drain it (fatigue.md (c)'s drains, the drain at
the proposal's 1.6x real); easing off refills it fast toward the maximum (the proposal's recovery);
(b) the maximum, starting at 1: a deep drain (the bar under a threshold, default 0.25) costs nothing on its own; another deep drain before the
bar has been back above a recovery mark (default 0.8) or within a window (default 40 s) of the last one stacks, and each stacked deep drain
takes a step off the maximum (default 0.10); the maximum comes back slowly (walking, standing, dead balls; default 0.05 a minute, a proposal);
(c) penalties read the bar against full (1), not against the maximum: below half a bar, top speed, acceleration and the jump fall toward
their empty values (speed -25% at empty, the proposal; acceleration and jump as fatigue.md (c)); so a spammer whose maximum is 0.5 never
reaches his top speed again; jump shots as fatigue.md (c);
(d) bots read their own bar and maximum and their man's: a bot's sprint choice weighs the cost (higher IQ rations: avoids the stacked drain
unless the play is worth it); a tired man is a target; nothing forces a bot to stop sprinting;
(e) on screen: the bar under each player as 2K's, the lost part of the maximum shown darkened at its end; the bug log records bar and maximum.
Every number is a slider (Fatigue folder) with the real value from fatigue.json in its note.
Must not change: the switch-off path.
Switch: `fatigueOn` (on by default); with it off the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes (re-recorded with it on, reason in the commit).
2. CJ's case, scripted: two court-length sprints in one possession, then the next play: bar, maximum, top speed; the same with one sprint and a
   rest: the maximum untouched. A spammer (sprint held every possession for 10 possessions): his maximum and top speed by possession.
3. `node tools/dunk-check.js --sizes 2,5 --seeds 6-10`, before and after: dunks a game and their share of attempts, sprints a possession, the
   bar and maximum at each dunk (median), points a minute; and by bot IQ: the maximum at the end of the game.
4. The hunt records bar and maximum at each shot and dunk (one line in the per-game record, M64's files: after M64 and M73 land).
Reading rule, written before the results (CJ 03:09, "the middle ground"): the dunk share of attempts must fall, but stay above the NBA's 6%
(`data/reference/nba-dunks.json`) and above half of its before value; sprints a possession must fall. Stop condition: if the dunk share falls
below either line (the build killed) or by less than 10% of its before value (no effect), stop and report the numbers; do not retune the
defaults inside this task (the Mediator and CJ pick them from the report).
Keep it lean: each measurement once. Report a hitch at once (rule 9).
Expected in CJ's game: one sprint to the rim is free; sprinting every possession wears you down over a few plays, your bar's end goes dark and
you get slower until you rest. Bots that spam sprints fade; smarter bots ration them. Dunks are fewer but still a big part of the game.
Results (Duet): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M76: The brick sound only for real bricks: full for long shots, softer for mid-range, none for dunks
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 10 minutes (one rule in the rim cue)        For: whichever chat is free (UI/sound: `npm run check` plus a listen, CJ's testing rule)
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

## M75: Tonight's summary checks itself and warns of an exploit: box score against shot record, play variety, NBA mix and pace
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 30 minutes (per-game numbers in the hunt's line, the summary's "Is it real?" section, a short run)        For: the main chat, after M73 (same files); in before CJ starts the run if it can be
Why: CJ, 18 Dec 03:00, passing on the research room's read (`docs/research/gamemodes/paperleague/bridge-to-game.md` section 8): "Missing from
the list: the measuring itself. The box score misses 14% of attempts against the shot record (measured 17 Dec) ... Until the box score and
the shot record reconcile to zero (an automatic check in every run), every rate the hunt reports is biased"; and the exploit signs for
tonight: "play-type mix and its concentration (one number: the effective number of plays in use), shot mix and pace against the NBA,
possession length, usage spread, teleports and stalls per game, and the spread between two identical runs."
Spec: tools only (`tools/stall-find.js`'s per-game line, `tools/stall-hunt-sum.js`, `tools/stall-hunt.js`). Per game: (a) field-goal
attempts by the box score (`src/stats.js` record) and by the shot record (every shot released: the SHOT/FINISH log or the stats shot rows),
and the difference, by shot kind; (b) the effective number of plays in use (exp of the entropy of M64's first-choice mix, by team);
(c) shot mix (rim, mid, three; dunk share) and pace (possessions and points per game minute), beside the NBA's (`data/reference/nba-*.json`,
source ids); (d) possession length (median, share under 5 s); (e) usage spread (each seat's share of the team's shots and turnovers, and
the largest share); (f) the hunt plays seed 1 of each size twice at the start, and the summary reports any difference between the two (it
must be none). The summary opens with an "Is it real?" section: the box/shot difference (must be 0; if not, every rate below is marked
biased), the identical-run difference, then the exploit signs against the NBA, before M64's choices.
Must not change: the game; the hunt's other sections.
Switch: none (a tool).
Pass lines:
1. `npm run check` passes.
2. A short hunt (2 seeds a size): the section printed; one game's (a) checked by hand against its log (counts equal); the seed-1 repeat shown.
3. The NBA figures each with a source id (existing files only; a figure with none is left out and listed).
Keep it lean. Report a hitch at once (Agent rule 9).
Reading rule: (a) and (f) are exact. Stop condition: if the shot record cannot be read without a change in `src/`, say so and report (a) as
"not measurable yet".
Expected in CJ's game: nothing changes. The morning summary says first whether its own numbers can be trusted, then whether one play is
dominating.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M73: Tonight's hunt plays ten identical average players (75 overall, same body)
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 15 minutes (one hunt option, its default for tonight, a check)        For: the main chat, right after M64 (same files); must be in before CJ starts the run
Why: CJ, 18 Dec 02:53: "have we planned for a pool of randomised players? ... or lock everyone to completely average 75OVR identical builds
to check the strategy"; 02:54: "it's a small addition". Mediator's answer (chat, 02:53): identical average builds tonight, so the choices and
rules are what is measured, not one body; a random pool later, after the body limits (M58, backlog).
Spec: tools only. `tools/stall-hunt.js` and `tools/stall-find.js` take `--builds average` (every seat: the same build, overall 75 by the rating
budget, `docs/rating-budget.md`, the balanced preset's spread scaled to 75, height 1.98 m, wingspan and weight their typical values for that
height from `data/reference/physical-limits.json`, the same bot profile and IQ); `--builds default` is today's. `tools/stall-hunt.cmd` uses
average tonight. The run file and the summary say which builds were used, and list the build once.
Must not change: the game; the hunt's other output.
Switch: none (a tool option).
Pass lines:
1. `npm run check` passes.
2. A short hunt with `--builds average`: all ten seats' builds printed identical (ratings, height, wingspan, weight, profile, IQ), overall 75.
Keep it lean. Report a hitch at once (Agent rule 9).
Reading rule: line 2 exact. Stop condition: if a seat's build cannot be set from the tool without code in `src/`, stop and say where.
Expected in CJ's game: nothing changes; tonight's summary is ten identical players' choices.
Results (Agent): Commit 2e16136 (main), tools and docs only, nothing in `src/`: `tools/stall-find.js` (`--builds average|default`, default
`default`; the record gains `builds`), `tools/stall-hunt.js` (passes `--builds` on, writes "builds X" to the run file), `tools/stall-hunt.cmd`
(`--builds average`, CRLF kept), `tools/stall-hunt-sum.js` (a "Builds:" line above "Games", the build listed once), `docs/launcher.md`
("Builds (M73)" bullet).
How the build is made (in the game context, before the game starts): ratings = 25 + k x (balanced - 25) (25 = costFreeBelow), k found by
bisection so `buildOverall()` is 75: k 0.93, overall 75 (exact 75.22); body 1.98 m, wingspan `limitWingspan(1.98)` 2.088 m, weight
`limitMassTypical(1.98)` 97 kg; the defending half from the same values (`kitVertical`); after the start every seat's kit is copied from
Blue 1's, and every bot gets `iqSpec 100` and no profile (hand-tuned balanced). Today's defaults were already IQ 100 on both sides
("opp" reads P.oppIQ 100), so the IQ is unchanged; P.oppIQ is set to 100 as well.
- Pass 1: `npm run check` exit 0, once.
- Pass 2: short hunt `node tools/stall-hunt.js --procs 2 --sizes 2,5 --from 1 --to 2 --builds average`: 4 games, all to the final horn.
  Summary: "Builds: average (every seat one build, overall 75 (75.22); 0 games with a seat that differs)" / "1.98 m, wingspan 2.088 m, 97 kg;
  mid 72, three 72, free 72, close 72, dunk 72, handle 72, block 48, perim 48, rebound 72, strength 58, speed 71.9, quick 72, vertical 72;
  sprint 6.9 m/s, take-off 4.482 m/s, accel 36.75 m/s²; bots: hand-tuned balanced, IQ 100". Run file ends "builds average".
  All ten seats of 5v5 seed 1, printed from the record:
    home1  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | hand-tuned balanced, IQ 100
    away1  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | hand-tuned balanced, IQ 100
    home2  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | hand-tuned balanced, IQ 100
    away2  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | hand-tuned balanced, IQ 100
    home3  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | placeholder (no bot), IQ -
    away3  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | placeholder (no bot), IQ -
    home4  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | placeholder (no bot), IQ -
    away4  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | placeholder (no bot), IQ -
    home5  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | placeholder (no bot), IQ -
    away5  h 1.98 ws 2.088 kg 97 str 58 close 72 mid 72 three 72 free 72 dunk 72 reb 72 sprint 6.9 jump 4.482 accel 36.75 | def h 1.98 ws 2.088 kg 97 str 58 vert 0.665 blk 48 per 48 reb 72 | placeholder (no bot), IQ -
    overall 75 75.22 sameKit true
  Line 2's "profile, IQ" holds for the four bots; the six 5v5 placeholders are not bots (`fivePlaceholderStep`), so they have no profile
  or IQ to set. Their body is the same. Giving them one would need the off-ball action set (src/), so I did not stop for it; flagged here.
- Ball handling (rateHandle) and the free-throw rating are read from P, not from each kit; with every seat the same they are 72 for all.
- Must not change: no `src/` file; `--builds default` (the default) runs today's game as before.
- What CJ should expect: nothing in the game. Tonight's summary opens with "Builds: average" and the one build, then the Choices of ten
  identical players.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M71: Every restart is unbroken: no teleports; play starts from the sideline with an inbound pass
Status: In progress        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 75 minutes (the restart, the inbounder's walk and pass, the receivers, the checks)        For: the second chat (after M67, before M66)
Why: CJ, 18 Dec 02:51: "we need to ensure that the teleport is fixed, and play starts from the side line." 17 Dec 22:52: "there needs to be a
sequence of unbroken play between resets, as it would in real life." M62 (archive, Duet): 5v5 seeds 1 to 10: 923 placements over 0.5 m at
out-of-bounds and shot-clock restarts, up to 26.9 m (`rulesPlaceYou`, src/rules.js 264, 273, 277, 279; `defSetOn` src/defender.js 81).
Spec: behind the switch, full court, every restart other than a make (out of bounds, shot clock and other violations; fouls with no free
throws): nobody is placed and no speed is zeroed. The ball is dead at the spot it went out (or the nearest sideline spot for a violation, as
the rules say: source the spot rule, FIBA Art. 17 or NBA Rule 8, into `data/reference/`); the inbounding team's nearest player walks or runs
to that spot outside the line at his own speed, takes the ball, and has 5 s (Rule 10, already sourced) to pass it in to a teammate; the
others keep playing (bots get open, defenders guard) the whole time; the game and shot clocks start on the touch inside (M41's source). The
inbound pass is a real pass (the game's pass), so it can be intercepted. A 5 s violation gives the ball to the other team the same way.
Half court's check ball as today. After a make as M51 (no change).
Must not change: half court; after a make; free throws; the switch-off path.
Switch: `liveRestarts` (on by default); with it off the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes (re-recorded with it on, reason in the commit).
2. `node tools/stall-find.js --sizes 2,5 --seeds 1-10` (M62's placement count): placements over 0.5 m at restarts 0 (M62: 923 in 5v5); stalls
   0 or each listed with its cause; idle bot steps in a dead ball 0 (M51's restart-check measure, extended to these restarts).
3. Inbounds: count; time from the ball going out to the inbound pass (median, max); passes intercepted; 5 s violations.
4. The spot rule in `data/reference/` with its id; a seeded game's log showing an inbound from the sideline spot where the ball went out.
Keep it lean: each check once. Report a hitch at once (Agent rule 9).
Reading rule: line 2's counts are exact (0). Stop condition: if the game's pass cannot start from outside the court line, stop and say what blocks it.
Expected in CJ's game: when the ball goes out, nobody jumps anywhere: a player jogs to the sideline where it went out, the others move to get
open or guard, and he passes it in.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M72: The teammate on a catch run never jumps to his plan in one step
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 20 minutes (the catch plan's step, the count)        For: whichever chat is free first
Why: CJ, 18 Dec 02:51: "we need to ensure that the teleport is fixed". M62 (archive, Duet): the one in-play teleport: src/teammate.js 59-61 sets
the off-ball teammate's velocity to (plan point at t+dt minus where he is)/dt on a committed catch, so when he is behind his plan (blocked by
a body) he jumps to it in one step: 0.5 to 2.4 m, 47 to 290 m/s (5v5 seeds 8, 9, 10).
Spec: behind the switch, the teammate's speed on a catch run never exceeds his own top speed (his build's, as `ownSpeed`); when he falls
behind his plan, he re-plans the catch from where he is (or gives it up), never catches up in one step.
Must not change: the switch-off path.
Switch: `matePlanCap` (on by default); with it off the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes (re-recorded with it on).
2. `node tools/stall-find.js --sizes 5 --seeds 8-10`: in-play placements over 0.5 m 0 (M62: 5); catches completed against before.
Keep it lean. Report a hitch at once (Agent rule 9).
Reading rule: exact count. Stop condition: none.
Expected in CJ's game: a teammate cutting for a pass never jumps forward; if he is held up, he adjusts or calls for it again.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M68: The layup gather takes real steps: the stride ends, the last two steps are planned, the plant foot stays on the floor
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 60 minutes (the gather's two steps, the swing foot clear of the floor, the checks)        For: the main chat (after M64)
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
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 20 minutes (the crash, a replay of CJ's log, a check)        For: the second chat (after M66)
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
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 40 minutes (the take-off height choice, a slider, the dunk counts)        For: the second chat (after M63)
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

## M64: Tonight's run is also about the bots' choices: record what every bot decides, and how it turns out
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 40 minutes (a per-game choice record in the hunt's line, the morning summary's choice section, a short run)        For: the main chat, now (the second chat is on M63): it must be in before CJ starts the run
Why: CJ, 18 Dec 02:32: "taking a look at the watch 5v5, the game seems cohesive enough for an overnight run for sure. it should look for bugs,
but primarily be about exploring AI choices and the freedom side of it." (17 Dec, 5v5's placeholders: "rather than coding in specific
off-ball movements"; the bots choose.) M60 (archive): the hunt (`tools/stall-hunt.js`, `tools/stall-find.js --jsonl`,
`tools/stall-hunt-sum.js`) records stalls, errors and WARN lines per game; M62 (Duet) adds placements.
Spec: tools only, nothing in `src/` (read what the game already logs and records: the BOT, DEFEND, MATE, FINISH, SHOT log lines, the stats
record of `src/stats.js`). Per game, per seat (bot profile, IQ, build): (a) every decision a bot makes, counted by kind and option (for
example drive, pull-up, three, pass, post, dunk/lay-up choice; on defence guard, help, protect the rim, run back; off the ball cut, spot,
call for it; loose ball go or let go), with the outcome of possessions by their first choice (points, shot quality where logged);
(b) how varied each seat is (how many kinds it used, the share of its most used choice) and choices never taken by anyone; (c) the morning
summary gets a "Choices" section above stalls: by size (2v2, 5v5), by profile and IQ: the choice mix, points per possession by first
choice, the least and most varied seats, kinds never seen; (d) if a decision is made but not logged anywhere readable, list it as missing
(a follow-up), do not add logging in `src/`.
Must not change: the game; the hunt's stall, error and placement output.
Switch: none (a tool).
Pass lines:
1. `npm run check` passes.
2. A short hunt (2 seeds a size): the summary's Choices section, and one game's record checked by hand against its log (counts match).
3. The list of decisions not readable from the logs (if any).
4. `docs/launcher.md` ("Hunt for stalls overnight") says what the Choices section shows, in plain words.
Keep it lean: each check once. Report a hitch at once (Agent rule 9).
Reading rule: line 2's hand check is exact (counts equal). Stop condition: none; what the logs do not show is listed (line 3).
Expected in CJ's game: nothing changes. In the morning the summary opens with what the bots chose all night, how it went, and which
choices they never make; then stalls, errors and teleports.
Results (Agent): Commit cc77240 (main), tools and docs only, nothing in `src/`: `tools/stall-find.js` (each game's `.jsonl` line gains `choices`:
per seat id, team, profile, IQ, height and the count of each kind of choice, and per possession (STATS.poss) the team's first logged offence or
shot choice, who made it (profile, IQ) and the points the team scored before the next possession; new `--log FILE` writes the game's whole log
beside it), `tools/stall-hunt-sum.js` (a "Choices" section after "Games", above "Stalls"), `docs/launcher.md` ("Choices (M64)" bullet).
- Pass 1: `npm run check` exit 0, once, on main at adf6efe plus this change. (Hitch, told plainly: a first run at 3febb73, before the rebase,
  failed in `tools/mocap/shot-live.js`: "FAIL 1.75 m L-dribble side ELBOW ... outside the shoulder-to-wrist line by 0.101 (limit 0.06)" and
  "... outside the reference by 0.073 (limit 0.04)". This change touches no file shot-live reads; the run after the rebase passed. Whether
  that is flaky or was fixed by a commit in between I did not chase.)
- Pass 2: short hunt `node tools/stall-hunt.js --procs 2 --sizes 2,5 --from 1 --to 2`: 4 games, all to the final horn, 0 stalls, 0 errors.
  Its Choices section, raw (abridged to the 2v2 line, the rest is in the same shape):
  "2v2 (8 seats): offence drive 27%, attack 21%, pass 17%, cuts after the pass 17%, shoot 7%, cut back 5%, hold 4%, no finish, keeps driving 0%;
  shots dunk 40%, three 29%, two 16%, layup 10%, finish dropped before the shot 4%; defence protect the rim 39%, leave the rim (to the ball) 20%,
  leave the rim (to guarding) 19%, reach in 9%, run back 8%, stay down at a finish 3%, help 1%, go up at a finish 0%; loose ball let go 72%, go 28%"
  / "points per possession by first choice: attack 0.99 (106), drive 0.92 (84), pass 1.30 (23), shoot 0.63 (19)"; 5v5: drive 1.12 (89),
  attack 0.99 (94), pass 0.97 (35), shoot 0.85 (13); by IQ: IQ 100 shoot-first 0.95 (19), IQ opp shoot-first 0.38 (13). Least varied seat
  23 kinds of 28, most varied 25 of 28; most-used choice in every listed seat is "protect the rim" (13 to 25%). Never chosen by any bot:
  "offence: reset", "off the ball: call for it". Possessions with no logged first choice: 2 of 466.
  Hand check, 2v2 seed 1, seat home2 (Teammate), counted with grep on the whole log (`--log`, 13,615 lines) against the record: drive 34/34,
  attack 30/30, pass 26/26, shoot 6/6, hold 5/5, reset 0/0, dunk 11/11, three 5/5, two 1/1, layup 0/0, cuts after the pass 26/26, cut back 5/5,
  crash the glass 4/4, get back 6/6, reach in 10/10, run back 18/18, protect the rim 84/84, leave the rim to the ball 31/31, to guarding 53/53,
  help 1/1, go up at a finish 1/1, stay down 8/8, finish dropped 1/1, spins 0/0: all equal. Loose balls (go 16, let go 41) are NOT from the
  log: the log writes a line only when a bot changes its mind (so its go and let-go lines alternate and always nearly match); the per-ball
  count is the bot's own counter (`bot.ic.go`, `bot.ic.skip`), read at the end of the game. That one row cannot be checked against the log.
- Pass 3, decisions not readable from the logs (listed, no logging added): a bot defender's jump at a jump shot ("Jump pressed", "Shot seen"
  carry no name); who a defender guards ("Now guarding" only for the 1v1 defender, unnamed); off-ball cuts and spot-ups (one cut case is
  logged by the offence's name, where a bot stands is not); pass type and target (PASS lines carry no name); dunk or layup at take-off
  (FINISH lines carry no name; the earlier BOT "dunk"/"layup" decision is counted); post-ups (no such bot choice exists); shot quality
  (not in STATS.poss; only points are used); loose balls per ball (counted from bot counters, above). 5v5's six placeholders log only
  "runs back". docs/launcher.md says the same.
- Pass 4: docs/launcher.md "Hunt for stalls overnight", new bullet "Choices (M64)".
- Must not change: the game (no `src/` file); the stall, error, warning and placement sections read the same fields as before and print
  as before (the short hunt's summary has them unchanged in form).
- Not done: M73 (`--builds average`, same files) is not started; with today's builds every bot is "balanced", so "by profile" has one
  profile and two IQ levels (100 for blue, "opp" for red). Placeholders show as "placeholder, IQ -".
- What CJ should expect: nothing in the game. In the morning summary, a "Choices" section above the stalls.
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
