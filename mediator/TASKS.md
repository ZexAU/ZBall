# Tasks: the work queue between the Mediator and the Agent

ZBall runs as two chats (since 16 Dec 2026): the **Mediator** writes tasks and owns whether they pass; the **Agent** builds.
They never talk directly: everything passes through this file and the repo. CJ owns the game, decides what is wanted and
judges by playing. Rules for both: `CLAUDE.md` "How we work". This file lives on `main` only (never edit it on another
branch: two chats writing it on different branches would conflict). Finished tasks move to `mediator/TASKS-archive.md`.

## Section owners (neither edits the other's sections)

| Section | Written by |
|---|---|
| Title, Roadmap, Born from, Why, Question it answers, Could never produce, Spec, Switch, Pass lines, Reading rule, Expected in CJ's game | Mediator |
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
13. **New switches are on by default.** There is one build, `main` (M57). A new switch is on there from its first push, finished or not, so CJ
   can play it on the main link; a task that stops does not switch its work off. With the switch off, the regression run equals the
   baseline (rule 5). (CJ, 18 Dec 23:03: "Rule 13 is out of date: since M57 there is one build, main, with new switches on. Rewrite it." 16 Dec: "why is it default off? i mentioned it should default on for testing purposes".)
14. **The archive only grows.** A Done task is added to the end of `mediator/TASKS-archive.md`; count the `## M` headings before and
   after the write (after = before + the tasks moved). From 12:10 to 17:50 on 17 Dec each archive commit replaced the file (four verdicts
   lost); the Mediator restored it at 18:40 and again at 21:10 after its own script opened the file for writing before reading it.

Rules 15 to 17 are CJ's inbox ideas of 18 Dec 23:03. They hold for every task written after 18 Dec 23:36; a task already open then is not
held to them (CJ, 23:36: "The new rules apply to tasks written from now on. Don't re-gate tonight's queued tasks (M106, M107) under them.").

15. **Intent lines.** Every task, and every overnight run, carries two lines: **Question it answers**, in CJ's words, and **Could never
   produce**: a result its Spec, as written, could never give. If that result is what he actually wants, the Mediator stops and asks him
   before handing it over. [CJ: "Every task needs an intent line: the question it answers in my words, and a result its Spec could never produce. If that result is what I actually want, stop and ask me. The overnight training plan would have failed this."]
16. **One follow-up without CJ.** Every task says what it was **Born from**: CJ's words, or the Results of M<n>. A task that came from CJ's words
   may have one follow-up born from its Results without him; a second one, or a follow-up of the follow-up, is not handed over before his yes,
   quoted with its date in that line. A fix after Not done counts as a follow-up. What waits for his yes goes on the list below (rule 9).
   [CJ: "Follow-ups are limited: a task born from another task’s Results can have one child without me. A grandchild needs my yes."]
17. **Roadmap line.** Every task names the line of CJ's Roadmap it serves (the Roadmap tab of his "ZBall briefing" doc; only he edits it). If it
   serves none, it says "none" and why, and is not handed over before his yes, quoted with its date. [CJ: "Every task names the roadmap line it serves. If none, say so and ask me before building."]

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
Status: Open        Issue: #<n>        Opened: <date>        Branch: main        Size: <minutes>        For: <which chat>
Roadmap: line <n>, <its name> | none, because <...>; CJ's yes: "<his words>", <date>
Born from: CJ's words | the Results of M<n> (its one follow-up) | the Results of M<n>; CJ's yes: "<his words>", <date>
Why: CJ, <date>: "<his words>"
Question it answers: <in CJ's words>
Could never produce: <a result this Spec could never give; if CJ wants that result, stop and ask him>
Spec: <what to build or measure; what must not change>
Switch: <setting>, on by default; regression with it off equals the baseline.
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
| 19 Dec 00:37 | Watching 5v5: "im thinking if we make it a proper directors cam with free cam, cam switch, zooms, anything else you can think of for me to test out" | **M110** (written 00:58, waits for his yes) |
| 19 Dec 00:37, 00:46 | Rewind: "not sure if it's possible but a rewind would be amazing, assuming it wont jumble the logs"; "jump back is a fine idea, basically just a shortcut to me scrubbing back"; "stepping sounds good" | Next task after M110: a tape of what was drawn (about the last minute): scrub, step back, jump back to the last basket, turnover or mark, any camera; the live game waits and goes on where it stopped; nothing is simulated, the log untouched. Not "go back and play on differently" (it would split the log and the stats) |
| 19 Dec 00:46 | Inspect: "the thoughts can be good. i pause the game, i tab though the players and can inspect everyone on the floor including their stats, personal profiles. this ties well with the massive stats page integration and unique player system" | After the tape: paused, go through all ten: what he is weighing and the scores, whom he guards, his box score, build, ratings and tendencies. Roadmap lines 3 and 4; ask CJ then how much of the profile belongs in it |
| 19 Dec 00:46 | Instant replay: it "only holds its worth if it can make use of camera cuts, angles, slow motion, replay a key moment. without that it's the same as me pausing and scrubbing back". Clip: "same thing as instant replay but a good stretch goal" | Stretch goals, after the tape: a replay that picks the key moment and cuts between angles in slow motion by itself; then saving it as a video |
| 19 Dec 00:34 | From M69's Results (the Agent): a bug log from CJ's browser drifts in replay after 18 to 48 s; restart the replay at each 10 s checkpoint in the file. **And, found by the Mediator 00:50 on CJ's own 5v5 log: it does not replay at all** ("computeColliderMovement" of undefined): `bugRestore` meets nine of the ten men through other men first and makes them anew, without their mover; matched to the live men by `id` it runs, but leaves the file 0.04 s after a mid-game checkpoint. The log also records four men of ten | Not yet a task; M69's one follow-up (rule 16). Wanted soon: CJ watches 5v5 and sends 5v5 logs. Written when M107 and tonight's run are out of the way |
| 19 Dec (inbox, taken 01:14) | "need to redesign the hoop base so it doesn’t impact the area. will need to model it so it falls back out of the way like the real ones do" | Waiting list. It is the base players run into as well as what is drawn, so it changes the game: after tonight's run. First: how far a real stanchion stands back, and what hits ours |
| 19 Dec (inbox, taken 01:14) | "backboard needs to be considered by the score and the bots. an 80% shot from behind the backboard has a 0% chance of going in. make them adjust to shoot over. this is likely our issue, not the bots AI" | M111 |
| 19 Dec (inbox, taken 01:14) | "momentum from stopping. bots will pick up a loose ball, try and stop, but they keep their momentum cause we haven’t implemented a hard stop or our 180" | Waiting list, with the movement plan (launch, brake, 180; concerns 1 to 4 of 16 Dec). M107 took out the part where he got the wrong speed as he picked it up; what is left is the missing hard stop (bots gather at 4 to 7 m/s and need two steps). Re-watch after tonight, then the next movement task |
| 19 Dec (inbox, taken 01:14) | "make the pop ups more clear as to what they are “jam” needs to show some version of +2. this applies to all pop ups" | M113 |
| 19 Dec (inbox, taken 01:14) | "reiterate max jump dunk option" | M66, already written (CJ, 18 Dec 02:37). First for the second chat once tonight's run is over |
| 19 Dec (inbox, taken 01:14) | "threes (and im sure others) that hit the rim on the way down still thunk. it should only happen on misses and hits on the outside of the rim" | M112 |
| 19 Dec (inbox, taken 01:14) | "for decision making we currently have it choosing options. when the training data becomes open ended, how do we assign names to what the bots chose to do" | Waiting list, belongs to M108 and what follows. The Mediator's proposal, for CJ: the record keeps what happened (who went where, what the ball did), never a name; alike plays are grouped by that; each group gets a plain description by itself ('man nearest the far rim leaves as the shot goes up'), and CJ names the ones worth a name |
| 19 Dec (inbox, taken 01:14) | "run a sanity check on the printed make percent vs the actual rate they go in. just seems very high from my casual watching" | Answered 01:14 from 382,437 shots on his PC. Jump shots from in front: shown and real agree within 1 point in every tenth (94 and 94, 55 and 55, 2 and 3). From behind the board shown 86, real 9 (M111). **Dunks: the number means nothing:** shown 2% to 94%, real 75 to 77% whatever it shows, because the physics decides a dunk since M50. Asked CJ: no number on a dunk until it is a real one? And who else reads that number (the bots' choice of a dunk)? |
| 19 Dec (inbox, taken 01:14) | "in half court modes utilising a full drawn court, add a very mild greyed out diagonal stripe pattern to show the other half is barred" | M114 |
| 19 Dec (inbox, taken 01:14) | "L2 on offense idea: enable pivot, keep momentum, for real spin moves" | Waiting list, with the movement plan and the moves. Today L2 with the ball turns his back to the man and caps him at 2 m/s (protect), and the pivot only exists on a held ball. A design question first (what L2 gives up, how the turn steers), tried in the motion sandbox |
| 18 Dec 23:03 (inbox) | "Every task needs an intent line: the question it answers in my words, and a result its Spec could never produce. If that result is what I actually want, stop and ask me. The overnight training plan would have failed this." | Done 18 Dec: Mediator rule 15 |
| 18 Dec 23:03 (inbox) | "Follow-ups are limited: a task born from another task’s Results can have one child without me. A grandchild needs my yes." | Done 18 Dec: Mediator rule 16 |
| 18 Dec 23:03 (inbox) | "Rule 13 is out of date: since M57 there is one build, main, with new switches on. Rewrite it." | Done 18 Dec: Mediator rule 13 |
| 18 Dec 23:03 (inbox) | "Every task names the roadmap line it serves. If none, say so and ask me before building." | Done 18 Dec: Mediator rule 17 |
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
| 18 Dec 20:20 | 5v5, with a bug log: "just saw an awesome play at th eend of this. red had two passes that lead to an open bucket" | **What good looks like, CJ's own example** (`mediator/buglogs/2026-12-18-2019-good-drive-and-kick.json.gz`, commit 14279e6, before M97 and M98; log time 4375.7 to 4380.3). Steal; Red 3, crowded and out of dribble, passes 6.2 m (pass 1.83 against 1.00); Red 2 drives while the drive is best (2.25), and when the defence closes on him the drive falls to 0.91 and the pass to Red 1 rises to 1.94; Red 1 shoots the open three at once (shoot 5.48), made. Nothing scripted: the scores changed as the floor did. When M98 or training changes the weights, count plays like it (a drive, then a pass as the drive closes, then a shot within 1.5 s of the catch) before and after: they must not become rarer |
| 18 Dec 19:39 | Blind checker, second run (branch `checker-2`: 5v5 seeds 11 to 14, main 14279e6), pasted by CJ: "Closer, but it still doesn't look like real basketball" | Replayed with the log on by the Mediator. **Real, already in hand:** shots from 22 m and the "lobs" (the same shots, caught by someone): M98; seats 3 and 4 get few touches: M98; 12 of 94 throw-ins stolen; about 50 points in 5 minutes (after M97). **Real, new, small:** passes between men 1.7 m apart, and the ball jumps the last 0.6 m into the hands at a catch (looks like 36 m/s); a team-mate catches his own side's shot on its way to the rim, about 1 in 100 shots, 2v2 too; once, all ten stood still for 2 to 3 s at a throw-in (seed 12, 163.6 s): look at it in M98's review. **False alarms:** wrong team's ball (each had come off a defender); holder out with no whistle (0 such in all four games: they were throw-ins); over 5 s (counted from the basket, not from having the ball). The recorder now writes the throw-in's stage and the team that touched the ball last, so these cannot come back |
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

## Mediator handoff (rewritten 18 Dec 2026 23:20 by the Mediator chat of 18 Dec, 12:06 to 23:20; the next Mediator reads this after CLAUDE.md, DECISIONS, STATE "Now")

**The inbox: done (18 Dec 23:40, the chat after the one that wrote the rest of this).** CJ's four ideas are rules 13 (rewritten), 15, 16 and 17, and the task template; he had it done before tonight's run and limited it to tasks written from now on. Rule 16 takes the stricter reading of "one child" (the one in the Checker's instructions, Go-live plan part D); CJ was told.
Go-live step 8 is next: one game idea of his makes the whole trip. **Not written yet, needed only before a builder runs on a schedule** (Go-live plan, "Before any builder runs on a schedule"): an "Area:" line and a "needs" line on every task, the builder's eligibility check, and the spec of a repo check that fails a commit flipping more than one status line (187c883 flipped seven on 18 Dec).
The Mediator project's own instructions now say the same about switches (CJ pasted it, 18 Dec 23:41).

**Where each chat is (19 Dec, 00:34):**
| Chat | On | State |
|---|---|---|
| Main | **M107**: pushed (7ad7b78), lines 3 and 4 still running | **Lines 1 and 2 checked by the Mediator, 01:10:** off equals the old baseline, on the new one; `npm run check` exit 0; at 4,472 changes of role (5v5 seeds 6 and 7) speed and facing changed in 0; by the Mediator's own count over 4 m/s at 227 of 602 before, 2 of 666 now in 5v5, 192 of 473 and 5 of 504 in 2v2 (what is left: two bodies pushed apart as the ball is won). Verdict when its Results are in. M99 waits for its line 3 |
| Second | **M112** now, then M113, M114 (sound and drawing only) | M109 Done. Then M110, the camera, with CJ's yes; M66 after tonight's run |
| Duet | none | M106 Done. A blind check of 5v5 (branch `checker-3`, seeds 21 to 24, main dd76893) may come back through CJ: read it against the game's log before believing it (replay the same seeds) |
Then, main chat: M102 (after M107's review), 5v5 step 5 (screens, unwritten). Second chat: M68, M66 (not before tonight's run: both change how bots finish). M105 is held for CJ's answer. M108 waits for the night's data. Chats stop after each task for review (CJ, 12:33). Both may re-record `tools/baseline.txt`: pull first, record again from the merged main, never merge it by hand.

**Cleared to start (Mediator, 19 Dec 01:10), on main b1e37ce or later:** the 5-minute trial with the .cmd's options: 6 games, 0 errors, 0 frozen, identical runs equal, box against shot record 391 and 391, all 6 track files pass, placements 0, the same pass started and kept at most twice in a possession. M107 and M99 are in, M105 is not (no leak-outs tonight).
**Tonight's run (night of 18 Dec), CJ starts it, about 01:30 to 02:30:** `tools\stall-hunt.cmd` on his PC; it updates itself to main first. 5v5 only, 8 hours, ten identical 75-overall players, fouls off, games in turn at explore 0, 0.2, 0.5, 0.5, positions and outcomes kept (M106).
- *Before it starts:* M107 in and reviewed. **Without M107 the positions after every catch are wrong (in about 4 of 10 changes of ball handler the speed jumps by over 4 m/s), so the night would be a rehearsal, not data to learn from:** say so to CJ and let him choose. M104 is in (the handler sees all five defenders). M105 and M99 wanted. Main must pass its own check
  (`node tools/regression.js`), then one 5-minute hunt with the .cmd's options less `--update`.
- *The question it answers, in CJ's words:* "a night of exploring is better than a night of our opinions" (22:01): what do the bots run into when they try other things, and what came of it.
- *What it can never produce:* a bot that has learned anything; a play made of something no bot can do or see (a leak-out without M105, a screen, a second man jumping for a rebound); a fair price of builds (all ten are the same).
- *Expected, written before any result:* 5,000 to 7,000 games; frozen under 1 in 100 (last night 1 in 5 of 5v5); placements over 0.5 m none; shots at 5% or less about 1 a game in the normal quarter; throw-ins after a make lost 10 to 16% (6 to 10% with M107); points a possession 0.9 to 1.0 normal, lower where they try more; dunks far over the NBA's 6% of attempts (about 30% with M104 in);
  turnovers 40 to 45% of possessions, most of them passes cut out (less with M107 and M99); possessions short (median under 8 s); no seat over 30% of its team's attempts on average. Anything far from this is explained before it is used. The dearest finding: a tried choice that pays clearly better than the favourite over thousands of possessions.
- *In the morning:* data on CJ's PC under `stall-runs/<date>/` (device tools; stage the `games-*.jsonl` and `track/`); `node tools/stall-hunt-sum.js stall-runs/<date>` on the run's commit; `node tools/track-check.js <folder> --no-probe`; keep the summary in `mediator/overnight/`. Read it against the lines above, tell CJ in plain words, then M108.

**The direction (roadmap lines 1 and 2; CJ, 18 Dec 21:59, 22:01, 22:34; DECISIONS):** bots learn what wins from results, not from our hand-written scores. Tonight keeps the data; M108 (written, measure only) asks whether a value learned from it predicts points better than our scores; only then one hand-written score is replaced (where men go without the ball, M98), behind a switch, and we look for things
nobody wrote. Bodies, rules and IQ stay the limits. One strategy eating the rest is a hole in the game to mend, not to script against. **The miss to remember:** until 21:59 the plan for tonight would only have made the bots better at our rules, every task passed its own lines, and it was CJ who saw it (`docs/review-lessons.md`, last row).

**What was built today (all in the archive with its numbers):** throw-ins for people and bots (M80, M81, M88, M89, M96, M101), no more frozen games (M85, M92), 5v5 where all ten play the ball and choose (M83, M90, M91, M95, M97, M98), exploring and the record (M93, M100, M103, M106). Not done: M81, M87, M90 (each carried by a later task). CJ's examples to judge by, in `mediator/buglogs/`: a play he loved (20:19, drive and
kick: count plays like it before and after any change of weights) and the full-court heave (20:30).

**Open with CJ, put to him and not answered:** the "Passes if" of M96 (done as he described), M97, M98 (built), M99, M102, M105, M107, M108. Under the new way of working M99, M102, M105 and M108 need his yes before a builder starts them by itself.

**Parked:** M30, M27, M26, M11 (CJ, 18 Dec 12:24: "open them so we can revisit"; M30 needs a rewrite: random builds are what is left of it). None serves roadmap line 1 or 2 today, unless random builds do: ask him.
**Backlog:** M58 (body limits), the two-handed gather, a held ball inside a man pressed against it, the deep crouch on landing with the ball (the last two 2v2 as well, M91), the ball's last 0.6 m jump into the hands at a catch, a team-mate catching his own side's shot (1 in 100), shots from behind the backboard (M87), hands up for a rebound for all ten, one pass speed (13 m/s, 16 m), the bug log recording four seats of ten,
`shot-live.js`'s elbow check failing at random, 2v2's one-frame squat of the help defender, the Agent's other proposals in STATE "Now".
**Owed, not yet written as tasks** (each from CJ's words in DECISIONS, when its turn comes): the speed jump after the dunk release (M55); the ball off the palm in the slam (M59); any nearby defender challenges a dunk and help defenders jump at the gather (he now respects the hands of all five, M104, but only his own guard's count: next in line of these); blocks by contact (T24, T25 drafts); the one-step jitter of 0.1 to 0.2 m in open play (M51); the on-ball defender never sprints by choice (M79); shadow fouls (an idea; fouls stay off).

**How this chat worked, for yours:** clone through `add_repo` (owner ZexAU, repo ZBall, access push), `npm ci`, `export CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`. Commit as "ZBall Mediator", straight to main, docs only. A review: the diff, both regressions (`--node --set <switch>=0`), the named run again, and one count of your own
(`mediator/checks/`, with last readings), then CJ's words, then the Pass lines. Two cores: a 5v5 game is about 40 s, and `five-check.js draw` can outlast a 10-minute call. The archive only grows (rule 14). Agent chats commit under several names; git does not say which chat. A run may sit finished while CJ is away: read main before telling him the state. Blind checks: `mediator/checker-record.js`, a branch
`checker-N`, a fresh Duet chat, the brief with his words and none of ours; check each finding against the log (a third were false alarms). CJ wants it lean, plain, hitches at once, one thing to paste at a time.

## Open tasks

## M99: 5v5: the passer looks once more as he lets go, and keeps the ball if the lane has shut
Status: Not done (line 3 only; read again on M107)        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 15 minutes        For: the main chat, after M98
Why: CJ, 18 Dec 13:42 and 15:28: a pass because it is "the correct decision". M91 (archive): of 48 passes lost in play, 40 were no longer open when the ball left his hands.
Passes if: a bot holds on to a pass that has stopped being open, as a person would, and still gets caught out when his IQ is low.
Spec: inside `fiveFree`: at the release the same read (`fivePassRead`) once more, through his IQ; shut: he keeps the ball and decides again. The release time does not change.
Switch: inside `fiveFree`. Must not change: 1v1, 2v2, a throw-in (M89 has its own read).
Pass lines: 1. As M98 line 1. 2. `node tools/stall-find.js --sizes 5 --seeds 1-10`, before and after: passes in play, lost to the other side (76 of 638 after M91), held back at the release, and what happened to those possessions. 3. No possession in which he starts and stops the
same pass more than 3 times.
Reading rule: exact. Stop condition: none.
Expected in CJ's game: fewer passes thrown straight to a defender.
Results (Agent): **(18 Dec, main chat) A bot no longer throws a pass he can see has shut: passes lost to the other side 107 of 1176 (9.1%) to 35 of 1147 (3.1%) over ten games. Line 3 is NOT met: one possession in ten games had the same pass started and kept 4 times (limit 3). The cause is the stale speed (M107), not this read; with that mended in a copy the most is 2.** Built before M107, because CJ asked for M99 directly; the M107 order reached main while it was being built.
- Commit 72d3583: src/five.js (`fiveKeepsPass`; `fivePassRead` can read a pass leaving now), handling.js (asked at the release), bot.js (`keepsPass`); tools/stall-find.js (the counts); docs CLAUDE.md, headless-sim.md. No new setting: inside `fiveFree`, as the Spec says.
- How: as the 0.07 s wind-up ends, `fivePassRead` again, through his IQ, for the pass he is throwing (a chest pass that has shut is not saved by an open lob: he has to choose that). Shut: he keeps the ball and decides again at once. If he was dribbling he has picked the ball up, so it is dead. Not for a person's pass or a throw-in. The release time is the same.
- Line 1, met: `node tools/regression.js` "same as baseline", browser and headless (no re-record). 1v1 and 2v2 seeds 1-3 and 5v5 seeds 1 and 2 with `fiveFree` 0, whole logs against main: 0 lines differ in all eight. `npm run check` exit 0. `npm run sim:test`: 3 FAIL lines (two L2 stance, one 2v2 help on a pad); M101 reports 3 as well, I did not re-run main to compare them. `five-check.js same` passes.
- Line 2, `node tools/stall-find.js --sizes 5 --seeds 1-10`. "Before" is this commit with the keeping turned off (seed 1's log is main's, 0 lines differ):

  | | Before | After |
  |---|---|---|
  | Passes in play (10 games) | 1176 | 1147 |
  | Lost to the other side | 107 (9.1%) | 35 (3.1%) |
  | Out, or a whistle | 66 | 27 |
  | Lost, share by game: lowest to highest, mean, standard deviation | 4.3 to 12.3%, 9.1, 2.5 | 0.0 to 6.7%, 3.0, 1.7 |
  | Thrown with the lane shut at the release (read perfectly): how many, lost | 174, 78 | 0, 0 |
  | Thrown with it open: how many, lost | 1002, 29 | 1147, 35 |
  | Kept at the release | 0 | 221 (159 left him with a dead ball) |
  | Points a possession | 0.96 | 0.99 |
  | Frozen / placements over 0.5 m | 0 / 0 | 0 / 0 |

  The points are too close to claim a difference. The 35 still lost were open by the read as they left.
- What became of the kept ones, 173 possessions, from the first one kept: next he passed to the same man 63, dribbled 59 (the ball was still live), passed to another 36, shot 15; 0.18 s later on average, never over 2 s. 76 scored, 44 shot and missed, 51 ended with no shot; 1.01 points each from then on, the same as any possession.
- **Line 3, not met: 4 times in one possession (seed 10, 617.67 to 618.24 s); 3 in two other games, 1 or 2 in the rest.** Why: choosing a pass binds the receiver to the off-ball role, and `roleEnter` gives him the speed he had the last time he held it. He really sets off that way during the wind-up, so the pass he was open for is really shut, every time the passer turns to him.
  Mended in a copy (one line, not committed, M107's work), seeds 1-10: kept 72 instead of 221, the same man again 9 instead of 63, the most in one possession 2, passes lost 36 of 1173 (3.1%). I put no counter in to pass the line. **Re-run line 3 after M107.**
- IQ ("still gets caught out when his IQ is low"), `--set oppIQ=25`, seeds 1-4: the IQ 25 side threw 24 of its 93 passes into a shut lane and lost 8 of those (41 of 102 and 31 before); the IQ 100 side 0 of 225.
- M104 landed meanwhile. On the merged main, seeds 1-5, before and after: passes lost 82 of 1030 (8.0%) to 19 of 858 (2.2%); kept 156, the most in one possession 3; points a possession 1.00 to 1.23 (five games: not enough to lean on); 0 frozen, 0 placements. Regression, bug roots, snapshot and `five-check.js same` pass on it; the rest of `npm run check`, the log comparisons and the ten games were run just before the merge, not after.
- Not done: watched on screen; speed not measured (one more read a pass); the claude.ai play link not republished.
- CJ should see, in Watch 5v5: fewer passes straight to a defender, and now and then a man who starts a pass, holds on to it and looks elsewhere.
- Time: 22:31 to 23:35 (size 15): ten 5v5 games take about 17 minutes a run, and I ran them before, after, for the cause in line 3, and again after M104.
Verdict (Mediator, 19 Dec 2026, 00:34): **Not done, on line 3 only: the same pass was started and kept 4 times in one possession, the limit is 3.** Nothing to rebuild: it stays on, also tonight, and line 3 is read again from M107's games; 3 or fewer closes it.
- Against his words ("the correct decision"): yes. The Mediator's own count (`mediator/checks/pass-fate.js`, games the Agent did not use, seeds 11 to 18, with and without it): passes lost to the other side 105 of 1,546 (6.8%) to 35 of 1,444 (2.4%), fewer in all eight games; turnovers 360 in 886 possessions (41%) to 260 in 775 (34%); points a possession 1.04 to 1.18.
- Line 1: met. Regression same as baseline, browser and headless; the code only acts for a 5v5 bot's chest pass or lob in play; a kept pass does not bring a dead dribble back (`setState` returns when he is already holding it). `npm run check`: everything passes but `shot-live.js`'s elbow, the known random failure (it passed on the next run).
- Line 2: met. Low IQ still gets caught out: IQ 25 for one side, seeds 21 and 22: 15 passes thrown into a shut lane, 11 lost.
- CJ's example play (drive, pass, shot within 1.5 s of the catch): 42 and 42. Shots within 1.5 s of any catch: 156 and 165.
- Time: 58 minutes against 15; the ten-game runs were not in the size.
Outside review (after two misses): -
CJ's game: -

## M112: The rim clanks only on a miss, off the outside of the rim
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 15 minutes        For: the second chat, now, 1st (sound only: it cannot change tonight's run)
Roadmap: line 3, better UI and UX
Born from: CJ's words
Why: CJ, inbox, 19 Dec: "threes (and im sure others) that hit the rim on the way down still thunk. it should only happen on misses and hits on the outside of the rim". 18 Dec 03:04: the brick noise is the "ball bouncing off the rim after a bad miss". M76 (archive) let a made long shot that brushes the rim clank; the Mediator passed it, wrongly.
Question it answers: does the clank now mean "he missed"?
Could never produce: a different sound, or a clank that says how badly he missed.
Passes if: a shot that goes in never clanks; a long miss off the outside of the rim does, once.
Spec: inside `brickByShot` (M76's distances and levels stay): no clank for a shot that goes in. Whether it will is known for a planned shot at its release (`planned`, src/shooting.js 278); where it is not known, say what you read and how often it is wrong. And only for a touch on the outside of the rim: the ball's centre at or beyond the ring's radius as it touches; a touch on the inside on the way down or rattling round makes none. The first outside touch of the shot clanks, if a silent inside one came first too.
Must not change: the dunk's own cue, the swish, board and net cues; the game.
Switch: `brickMissOnly` (on by default), inside `brickByShot`; with it off as M76.
Pass lines: 1. `node tools/regression.js` "same as baseline" on and off; `npm run check` passes. 2. `node tools/brick-count.js`, 2v2 seeds 1 to 6 and 5v5 seeds 1 to 3, off and on, with two more columns (went in or not; first touch inside or outside): clanks on a shot that went in 0; misses off the outside as today; at most one a shot.
Reading rule: exact, seeded. Stop condition: none.
Expected in CJ's game: a three that drops in off the rim is silent but for the net; a long brick clanks.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M113: Every pop-up says what happened and what it was worth
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 25 minutes        For: the second chat, after M112
Roadmap: line 3, better UI and UX
Born from: CJ's words
Why: CJ, inbox, 19 Dec: "make the pop ups more clear as to what they are “jam” needs to show some version of +2. this applies to all pop ups".
Question it answers: can he tell from a pop-up alone what happened, to whom, and what it was worth?
Could never produce: a new look for the pop-ups, or fewer of them.
Passes if: somebody who has never seen the game can read any pop-up and say what happened and how many points it gave.
Spec: the big word stays; under it a small plain line (`fxCallout` already takes one, src/fx.js 280): a basket says the kind and the points (JAM: "Dunk +2"; SPLASH: "Three +3"; SWISH, BANK: "+2" or "+3"; AND ONE: "+2 and a free throw"); a block, stuff or steal says by whom; a streak, SHOT CLOCK and FINAL what they mean if the word does not. The points are read from the score, never assumed. Every word the game can show is in one table in the Results with its line. The team's colour as now.
Must not change: when a pop-up appears and how long; the sounds; the game.
Switch: `calloutPoints` (on by default); off as now.
Pass lines: 1. As M112 line 1. 2. In a seeded 5v5 and a 2v2 game every basket pop-up's points equal the change of the score at that moment: differences 0. 3. A still of each kind, at 1080p and on a phone-sized screen, looked at: nothing cut off, nothing over the score.
Reading rule: exact. Stop condition: none.
Expected in CJ's game: "JAM, Dunk +2"; "STEAL, Red 3".
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M114: Half court: the far half is marked as not in play
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 15 minutes        For: the second chat, after M113
Roadmap: line 3, better UI and UX
Born from: CJ's words
Why: CJ, inbox, 19 Dec: "in half court modes utilising a full drawn court, add a very mild greyed out diagonal stripe pattern to show the other half is barred".
Question it answers: does he see at once, in a half-court game, which half is in play?
Could never produce: a line you cannot cross: what the rules do at half court stays as it is.
Passes if: in a half-court game the other half has faint grey diagonal stripes, mild enough to forget, and the half in play has none.
Spec: in every half-court mode drawn on the full court: a grey, half-transparent diagonal stripe over the half not in play, under the players, their shadows and rings; gone in full court and free play; the same for an online friend and behind the main menu. Strength a slider (`halfStripe`, 0 to 1, a mild default).
Must not change: the game; the half in play.
Switch: `halfStripe` (0 = none), on by default.
Pass lines: 1. As M112 line 1. 2. Stills: half court from both iso sides and the follow camera, full court, free play, looked at: the lines of the court still read through it; no flicker on the floor in 60 frames of a moving camera.
Reading rule: none needed. Stop condition: none.
Expected in CJ's game: half-court games show the far half softly striped out.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M111: A shot from behind the backboard is worth what it is really worth, and goes over the board
Status: Open (waits for CJ's yes to "Passes if")        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 90 minutes        For: the main chat, after tonight's run has started
Roadmap: line 2, fix what learning reveals
Born from: CJ's words
Why: CJ, inbox, 19 Dec: "backboard needs to be considered by the score and the bots. an 80% shot from behind the backboard has a 0% chance of going in. make them adjust to shoot over. this is likely our issue, not the bots AI".
Question it answers: what is a shot from behind the board really worth, and do he and the bots know it?
Could never produce: bots that stop going behind the board; they only learn what a shot from there is worth.
Passes if (put to CJ 01:14): a shot from behind the backboard shows its real chance, the bots choose by that chance, and it goes up over the board when it can go in at all.
Measured by the Mediator (19 Dec) on CJ's PC, 10 of the night's 23 files (17 Dec), 382,437 shots: jump shots let go behind the board 12,808 (8% of them), shown 86%, went in 9%; dunks begun there 10,145, went in 5%. Cause found in M87 (archive): `spotFrame` (src/shotmodel.js) caps the angle at 90 degrees, so a spot behind the board is read as level with the rim, at close range.
Spec: (a) the shot model knows the board: for a spot whose flight would meet the back or the edge of the board, the chance comes from flights that clear it, measured with the same calibration (docs/shooting-stats.md); (b) the shot itself takes the higher arc that clears the board, as hard as that body can shoot; where none clears it, the chance is 0 and says so; (c) the bots' choice and the number on the screen read that chance; (d) dunks and lay-ups from there: count what stops them and propose, do not build.
Must not change: shots from in front (their shown and real chances agree to within 1 point in every tenth, below).
Switch: `boardShot` (on by default); with it off the regression equals the baseline; re-record with it on.
Pass lines: 1. Off: "same as baseline"; on: re-recorded; `npm run check` passes. 2. 558 planned shots from in front (`npm run calibrate -- --verify`): as before. 3. From behind the board, a grid of spots, 100 shots a spot: shown against real within 5 points in every spot group; how many spots have no way over. 4. 5v5 seeds 1 to 10, off and on: shots from behind the board, shown and real; points a possession.
Reading rule: 100 shots a spot give about 5 points either way. Stop condition: 2 hours.
Expected in CJ's game: under and behind the board the number is low, bots look for something else, and a shot from there loops up over the board.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M110: The director's camera: look at any player from anywhere, at any speed, while watching bots
Status: Open (waits for CJ's yes to "Passes if")        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 60 minutes        For: the second chat, after M109
Roadmap: line 3, better UI and UX (and the tool CJ judges lines 1 and 2 with)
Born from: CJ's words
Why: CJ, 19 Dec 00:37, watching 5v5: "you cant zoom in, and right click still dictates the ball. similarly, controller support should be here for controls that aren't otherwise used ... if we make it a proper directors cam with free cam, cam switch, zooms, anything else you can think of for me to test out". 00:46: "stepping sounds good".
Question it answers: can he get as close as he likes to what the bots do, without touching the game?
Could never produce: a look back in time (the tape, next), what a man is thinking (the inspector, after it), a replay that cuts between cameras by itself.
Passes if (put to CJ before 00:39; his notes at 00:46 were on the extras): you can look at any player from anywhere, at any speed, with pad or mouse, and nothing you do with the camera touches the ball or changes the game.
Found by the Mediator: the wheel changes `isoZoom` while 5v5 is drawn with `fiveZoom` (src/mouse.js 123, src/camera.js 33); the mouse's ball tools stay live while watching (src/mouse.js 34 to 45); the bots turn their stick by `camYaw` (src/bot.js 103, 222), so turning the game's own camera changes what they do in the last digits; a `CAM` log line takes a whole-state checkpoint (src/buglog.js 60).
Spec: whenever a person watches bots (Watch 5v5, 2v2, 1v1; not the game behind the main menu, not a game he plays, not online):
(a) its own camera with its own angle, height, distance and target: `camYaw`, `camMode` and `P` are never written by it. Views: today's (as now, with the wheel and the triggers zooming it), sideline TV, behind each basket, overhead, follow a man, free. A cut between views is at once; inside a view it moves smoothly. The camera never goes under the floor.
(b) the pad: left stick moves it, right stick turns and tilts, L2/R2 zoom, L1/R1 view, Triangle the next man to follow (all on the floor, his name shown), Cross freeze and play, Square one step while frozen (held: step after step), d-pad down/up slower and faster (1/8, 1/4, 1/2, 1, 2, 4), Circle back to today's view at full speed. Options (pause), Select, the touchpad and L3 + R3 (mark) as now.
(c) mouse and keys: left-drag moves, right-drag turns, wheel zooms, double-click a man to follow him; 1 to 6 the views, Space freeze, full stop one step, - and + speed, Escape back. No mouse ball tool works while watching. Where a key is taken, say so and choose a free one.
(d) a line at the bottom with the controls for the device in use, gone after 5 s without input; H hides and shows the scoreboard, the panels and that line for a clean picture.
Reuse the animation viewer's orbit, zoom and pad code (src/animview.js 36, 491 on) where it fits. Nothing it does writes a log line, except one when a man is followed, and that one takes no checkpoint. The pause menu's Watch speed shows the same speed.
Must not change: the game; a game he plays; the animation viewer; the bug log's marks; the guest's lockout.
Switch: `directorCam` (on by default); with it off the regression equals the baseline. Say "menu-spec: controls only, no new screen" or update it.
Pass lines:
1. `node tools/regression.js` "same as baseline" on and off; `npm run check` passes (`shot-live.js`'s elbow excepted).
2. In the real page, one seeded 5v5 game of 60 s of game time, played twice: untouched, and with a scripted pad and mouse that turn, move, zoom, cut through every view, follow every man, freeze, step and change speed all the time, right-clicks and drags on the ball included: every player and the ball at the same place at every step (difference 0). The judge first: the same script turning `camYaw` instead must show a difference.
3. The bug log exported after the second run has no more checkpoints than the first, and its marks still work from the pad (L3 + R3 while a stick is held over).
4. Stills of the six views and of one close follow in Watch 5v5, looked at, sent to CJ.
5. Frame time with a close follow against today's view (median and worst, in the test browser).
Reading rule: line 2 is exact. Stop condition: at 2 hours push what works (views, zoom, freeze first) and write up the rest.
Expected in CJ's game: in Watch 5v5 the pad flies the camera; he can sit behind a defender at quarter speed and step it frame by frame; the mouse zooms and never moves the ball.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M105: A defender may leave: leak out for a fast break, or drop back instead of chasing his man the whole court
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 30 minutes        For: nobody yet. HELD 18 Dec 23:53 until CJ answers: two named moves, or free like the attackers (asked 23:41)
Why: CJ, 18 Dec 21:55: "everyone also plays man to man the entire court, so the first bot to invent leaking out is going to be the GOAT". 17 Dec 11:52: "open up the rules to allow them to do anything ... we can explore what they learn to do". Nobody can invent it today: a defender's options (src/offdef.js) are guard, help, switch, protect the rim, run back, box out; none takes
him up the floor, and guard follows his man wherever he goes.
Passes if (put to CJ 18 Dec 22:05): leaking out and dropping back are there to be chosen, with their real price and their real reward, and nobody is told to.
Spec: inside `fiveDefFree`, two more options with scores from facts: **leak** (towards the rim his team attacks, when a shot is up or the ball may be lost: what an open finish there is worth, how likely his side gets this ball (the shot's own chance, who is under it), would a long pass reach him (13 m/s goes about 16 m), against the man he leaves and the rebounder his side loses);
**drop** (his man is far from the rim and the ball: wait for him nearer the rim, as far off as he can still be back on him when the ball gets there; what it costs if the ball is passed to him). On winning the ball he is an attacker where he stands, and M98 takes over. Through his IQ; one CHOICE line as the others; every weight a slider. `explore` can draw them.
Must not change: 1v1 and 2v2; the man guarding the ball (he may still press the full court).
Switch: `fiveLeak` (on by default), inside `fiveDefFree`; off as now.
Pass lines: 1. As M104 line 1. 2. 5v5 seeds 1 to 5, off and on: how often each is on the list and chosen, by seat; with `explore` 0.2, how often tried and the points in the possession **after** it, for and against. (If neither ever wins by its score, say by how much it loses: that is an answer.) 3. The share of time a defender is within 3 m of his man with the ball over 16 m from the rim;
points a possession for both sides; 0 placements, 0 frozen.
Reading rule: exact, seeded. Stop condition: 45 minutes. Do not raise a weight to make it happen.
Expected in CJ's game: defenders sag off in the back court instead of shadowing their man 25 m from the ball; now and then one is gone early when a shot goes up.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M107: A man who gets the ball keeps the speed he had, not the speed he had the last time he held it
Status: Ready for review        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 25 minutes to the push, about 40 more for line 3's games        For: the MAIN chat, now (settled 18 Dec 23:53: it traced this while building M99; before tonight's run)
Why: CJ, 16 Dec: "the actual game needs to follow realism"; "movements flow from actual body parts"; 17 Dec 21:15: momentum is "very important". Found by the Agent in M101 (archive), confirmed by the Mediator: `roleEnter` (src/players.js 137) sets the new role first and then asks `roleMotion` how he is moving, which reads the **new** role's old record. On main d8c0642, seeds 1 and 2: of 473 times a man became
the ball handler in 2v2 his speed jumped by more than 2 m/s in a step in 297 and by more than 4 in 192 (worst 12.1 m/s); 5v5 602, 367, 227 (worst 12.8). In the game since 14 Dec (f61e5ec), for people as for bots. Men catch a throw-in and are at once over their own end line.
Passes if: whoever gets the ball, or loses it, moves on exactly as he was moving.
Spec: read how he moves from the role he leaves, for every change of role (att, dfn, off, help, spot), facing, height and the plant or brake he is in (src/movereal.js) included: a state that belongs to the old role does not come back to life when he takes that role again. 1v1, 2v2 and 5v5, bots and people.
Switch: `roleSpeedKeep` (on by default); with it off the regression equals the baseline; with it on it will differ: re-record, the reason in the commit.
Pass lines:
1. Off: `node tools/regression.js` "same as baseline"; on: re-recorded; `npm run check` passes.
2. At every change of role, 1v1, 2v2, 5v5, seeds 1 to 5: the change of speed and of facing in that step against what the same body could do in an ordinary step (his own acceleration and braking, a push counted apart): over it 0 times (today hundreds).
3. Throw-ins after a make lost, and of those caught and then out or a violation within 1.5 s; turnovers a possession (36% in 5v5 this evening); points a possession; dead dribbles within 1 s of the catch (M102's count, which this may halve). Off and on, seeds 1 to 10.
4. A pad script: a person running catches a pass and a person standing catches one: his speed before and after.
Order (Mediator, 23:53, for tonight's run): push as soon as lines 1 and 2 hold and say so in one line; then lines 3 and 4. From the same ten games on, also read M99's line 3 (the same pass started and kept, most times in one possession).
Reading rule: exact, seeded. Stop condition: none. M104's numbers are read again by the Mediator.
Expected in CJ's game: catching a pass or a rebound no longer shoves you off in some direction; steals and throw-ins look calmer.
Results (Agent): **(19 Dec, main chat) Whoever gets the ball, or loses it, moves on as he was moving: at the change itself his speed and facing now differ 0 times in 16,958 (seeds 1 to 5; before, the speed in 4,193 of 4,824 in 2v2 and 8,279 of 11,442 in 5v5). Throw-ins lost after a make halved. Dead dribbles soon after a catch did not halve, they rose, and so did 5v5 turnovers: why is below.**
- Commit 7ad7b78: src/players.js (`roleLeaves`, `roleClear`, `roleNames`, `roleContacts`, `roleEnter`, `bindFor`), rules.js, tuning.js, panel.js, bugroots.js (generated); tools/role-speed.js (new: line 2), baseline.txt (re-recorded); CLAUDE.md, STATE.md (the register). tools/role-catch.js (line 4) with these Results.
- How: how he moves is read from the role he leaves, before the new one is set. His height too, in 2v2 as well (114 men in the air were put on the floor in one step before, 0 now), and his plant or braking step between attacking and guarding. What the new role still held of last time is cleared (a plant, a shot's landing, the grip on the rim, a seal).
  Body contacts are kept by role name, so they now follow the men; before, two men could take over another pair's push.
- **Line 1, met.** Off: `node tools/regression.js` "same as baseline", browser and headless. On: re-recorded, both agree. `npm run check` exit 0. `npm run sim:test`: 3 FAIL lines, the same 3 with the switch off.
- **Line 2, met for speed;** `node tools/role-speed.js`, seeds 1 to 5:

  | | 1v1 off | on | 2v2 off | on | 5v5 off | on |
  |---|---|---|---|---|---|---|
  | Changes of role | 932 | 1008 | 4824 | 4940 | 11442 | 11010 |
  | At the change: speed differs (over 4 m/s) | 0 | 0 | 4193 (2160) | **0** | 8279 (4585) | **0** |
  | At the change: facing differs (over 20 degrees) | 0 | 0 | 4196 (3702) | **0** | 8404 (7242) | **0** |
  | In a plant / still in it after | 172 / 32 | 172 / 172 | 194 / 87 | 174 / 174 | 184 / 53 | 176 / 176 |
  | Free to move, that step: over what he could do | 0 of 99 | 0 of 123 | 1301 of 1540 | **0 of 1730** | 2925 of 4613 | **0 of 4222** |
  | The next step | 0 of 101 | 0 of 119 | 0 of 3042 | **0 of 3314** | 165 of 6325 | **0 of 6182** |
  | Pushed, held or placed (apart), that step: over | 8 | 7 | 2641 | 43 | 4522 | 127 |

  How it judges: the limit is the larger of the two roles' own acceleration or braking, or a plant's curve; twice that in the step of the change, because he can be moved by both roles in it. In the next step it judges what his own movement asks for; the floor contact then takes up to 0.11 m/s more, as it does in ordinary steps.
  **Facing:** nobody turns at the change. On the ball or guarding it he then turns at his usual rate (most 22 degrees in a step). Off the ball, helping or at a spot the code has always faced a man in one step where he runs or at the ball, in any step; that still happens right after a change: over 20 degrees 345 times in 2v2 and 448 in 5v5. There is no limit in those roles to be over, so I count it here, not as met.
  Your own count (`speed-on-role-change.js`, by position) on it: over 2 m/s 14 of 504 in 2v2 (297 of 473 before) and 9 of 666 in 5v5 (367 of 602), worst 9.2 and 20.1. I looked at all 23: in each another body is 0.62 to 0.69 m from him, touching, his own speed carries on, and it is the two bodies being moved apart that shifts him.
- **Line 3**, `node tools/stall-find.js --sizes 5` and `2`, seeds 1 to 10, off and on (both with M99 and M104):

  | | 2v2 off | 2v2 on | 5v5 off | 5v5 on |
  |---|---|---|---|---|
  | Throw-ins after a make lost | 66 of 446 (14.8%) | 30 of 418 (7.2%) | 79 of 458 (17.2%) | 36 of 395 (9.1%) |
  | of them caught, then out or a violation within 1.5 s | 38 | 3 | 42 | 23 |
  | Turnovers a possession (spread between games) | 32.7% (3.2) | 34.1% (5.8) | 31.5% (3.0) | **36.6% (4.0)** |
  | Points a possession (spread) | 1.00 (0.11) | 0.99 (0.09) | 1.17 (0.08) | 1.09 (0.15) |
  | Dead dribbles within 1 s of the catch, of catches | 252 of 2672 (9.4%) | 305 of 2709 (11.3%) | 248 of 3428 (7.2%) | 313 of 3490 (9.0%) |
  | of them forced by a bounce too near the defender | 172 | 247 | 104 | 191 |
  | Frozen / placements over 0.5 m | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

  The 5v5 turnovers are about three times what chance gives; 2v2's and the points are not a difference I can claim.
  **It did not halve M102's count, it nearly doubled the forced ones in 5v5.** My reading, not measured: a man who catches is no longer shoved away from his defender, so his first bounce lands next to him. M102 is needed. `dead-dribble-far.js 1 2`: 52 off, 46 on; lost within 1 s of the first bounce 35 and 33.
  **5v5's extra turnovers are balls out of bounds** (195 to 242; passes cut out 90 to 69, pokes level). In 168 of the 242 he had caught it within the last 1.5 s (130 of 195 off). Three I read in the log (seed 3, 625, 641 and 653 s): he catches at 6.1 to 6.9 m/s beside the line and is over it 0.04 to 0.23 s later. He needs about 4 m to stop, and `fivePassRead` only asks that the catch itself is inside.
- **M99's line 3, read from the same games: the same pass started and kept at most 2 times in one possession** (seeds 1 to 10: 2 1 2 1 1 1 1 2 1 1; limit 3). With the switch off 3. Kept 310 to 138; passes lost 45 of 1773 and 54 of 1945; none thrown into a shut lane.
- **Line 4, met,** `node tools/role-catch.js`, a person on the pad in 2v2 who gives the ball up at a run and gets it back:

  | | Standing: the step before, at the catch | Running: the step before, at the catch |
  |---|---|---|
  | Off | 0.00, then 2.98 m/s | 4.48 m/s one way, then 2.98 the other, turned 154 degrees |
  | On | 0.00, then 0.00 m/s | 4.51, then 4.47 m/s, the same line, facing the same |
- Not done: watched on screen; online played (no network code changed; the snapshot check passes); M104's numbers, which you read again.
- CJ should see: catching a pass or a rebound no longer shoves him off in some direction. In Watch 5v5, men who catch at a sprint beside the line run out with it more often than before.
- Proposed follow-ups: (a) the pass read asks whether the man can stop inside after the catch, as the throw-in's read already does. (b) `node tools/gen-bugroots.js` decides from one sample game what never changes; this time it dropped `netBall` (which does change) from the bug log and took `track` back in: a name should not depend on that. (c) Men off the ball turn at a body's rate.
- Time: 00:02 to the push at 00:36 (size 25), lines 3 and 4 to 01:20 (size 40).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M108: Does a value learned from the night predict points better than our own scores? (measure only)
Status: Open (needs the night's data, and CJ's yes to "Passes if")        Issue: -        Opened: 18 Dec 2026        Branch: main (tools and a report; nothing in `src/`)        Size: 90 minutes        For: to be given by the next Mediator (Duet if its workspace can hold 3 GB, else the second chat)
Roadmap: line 1, independent learning.
Why: CJ, 18 Dec 21:59: "they're restricted to what we give them so they cant truly learn, just get better at following our rules"; 22:01, asked whether to learn what a position is worth from results in place of our formulas: "yup"; 22:34: "the actual allowing bots to make decisions and learn freely was never spec'd".
The question it answers: from where everybody stands right now, how many points come of it, and do the games know that better than we do?
What its Spec can never produce: a bot that plays differently. It only says whether there is something to learn from. If the answer is yes, the next task lets one choice use it; that is where a bot may do what nobody wrote.
Passes if (to be put to CJ): on games it has never seen, the learned value is closer to the points that really came than our own scores are, by more than chance.
Spec: from the track files (M106), nothing re-run. (1) For each row in live play with a team on the ball: the target is the points that team makes in this possession less the points the other makes in its next. (2) A value learned from what the row holds about bodies, ball and clocks, the same whichever way the court lies and whichever seat is who; no name of a choice and none of our scores among its inputs. Simple first (a small
boosted tree or net on sorted distances to ball, rim and nearest men), a richer one only if it beats it. (3) Split by game, never by row: learn on 70%, choose on 15%, judge once on the last 15%. (4) Against: the average; score and clock alone; and our own worth, the best score on the handler's last CHOICE line, brought to points by a straight line fitted on the learning games. (5) By explore level, learned on each and judged on each: does it need the exploring?
(6) What it has found: ten positions it prizes and we do not, and ten the other way, as small floor pictures with seed and time, so CJ can look them up; one of them a man alone near the far rim as a shot goes up, if it is there.
Must not change: `src/`; the files.
Switch: none (measure only).
Pass lines: 1. The judge first: shuffled targets learn nothing (error equal to the average's); a feature that gives away the answer is caught (the error falls to near 0 on a known-bad run). 2. Error on the last 15% for each of (4), with a spread from games drawn again 200 times; the learned value beats ours by more than that spread, or the answer is no. 3. Calibrated: ten bins of predicted against real points. 4. The table of (5) and the twenty pictures of (6). 5. The
command, the time and the memory; run twice, the same numbers.
Reading rule: the spread in line 2. Stop condition: if the learned value is no better than ours on games not seen, stop there and say what is missing from the data; nothing is put in the game.
Expected in CJ's game: nothing. A yes or no, and twenty positions to look at.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M102: The man who catches a throw-in does not dribble straight into the defender on him
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 25 minutes        For: the main chat, not before M107 is reviewed (M107's line 3 shows how much of it is left) and CJ's yes to "Passes if"
Why: the same words of CJ's, 18 Dec 20:30 ("he picks up his dribble at full court"). The other half of the cause: 46 of 77 dead dribbles beyond 12 m (5v5 seeds 1 to 4) were lost within 1 s of the first bounce, nearly always at 0.3 s: he catches, starts at once, and the first bounce lands within 0.72 m of the man guarding him ("forced pick-up: the
bounce landed 0.40 m from the defender (crowd 0.72 m)", `crowd`), in all five of CJ's shots but one. He had a live ball and 5 s; nothing in his choice asks whether the first bounce has room.
Passes if (to be put to CJ before it starts): a man with a live ball and a defender on top of him looks first: he passes, turns away or waits, and dribbles when there is room.
Spec: the bot's choice to start a dribble (2v2 and 5v5; 1v1 too, where he can only wait or turn) reads whether the first bounce would land inside the crowd distance, by the rule the game itself uses (`crowd`, src/handling.js), and what a dead dribble would cost him; protecting the ball and starting away from the man stay open to him. The rule does not change.
Must not change: a person's dribble; the forced pick-up itself.
Switch: `dribbleRoom` (on by default); with it off the regression equals the baseline.
Pass lines: 1. As M101 line 1. 2. Dribbles lost within 1 s of the first bounce, off and on, 1v1, 2v2, 5v5, seeds 1 to 5, full court and half; what he did instead; 5 s violations; steals; points a possession. 3. No bot stands with a live ball until the 5 s run out more often than now.
Reading rule: exact, seeded. Stop condition: if violations rise by more than the dead dribbles fall, stop.
Expected in CJ's game: bots stop killing their own dribble the moment they catch it.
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
