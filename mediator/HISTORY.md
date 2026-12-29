# Mediator history: what was moved out of TASKS.md on 20 Dec 2026, word for word

Nobody has to read this to work. Search it before saying "we never tried that" or "he never asked for that": old plans, the handoffs of 18 and 19 Dec, how the nights of 17 and 18 Dec were read, the research briefs handed to Duet, and requests of CJ's that are finished, dropped or overtaken. Finished tasks are in `TASKS-archive.md`. It only grows.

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

## Older handoff (18 to 19 Dec), kept for its lists: parked, backlog, owed, open with CJ

**The inbox: done (18 Dec 23:40, the chat after the one that wrote the rest of this).** CJ's four ideas are rules 13 (rewritten), 15, 16 and 17, and the task template; he had it done before tonight's run and limited it to tasks written from now on. Rule 16 takes the stricter reading of "one child" (the one in the Checker's instructions, Go-live plan part D); CJ was told.
Go-live step 8 is next: one game idea of his makes the whole trip. **Not written yet, needed only before a builder runs on a schedule** (Go-live plan, "Before any builder runs on a schedule"): a "needs" line on every task (the "Area:" line is in since 19 Dec, rule 20), the builder's eligibility check, and the spec of a repo check that fails a commit flipping more than one status line (187c883 flipped seven on 18 Dec). **And push access (found 19 Dec 02:19, the first self-started research run):** a scheduled run could read the repo but not push, and could not add it itself. Not proven yet: the rights come from the chat that makes the task, so attach the repo with push there first, prove it with a test push, then make the task. The same would stop a scheduled Agent or Mediator.
The Mediator project's own instructions now say the same about switches (CJ pasted it, 18 Dec 23:41).

**Who is on what:** read the Status, Owner and Area lines of the open tasks. Since 19 Dec 03:05 every task has a chat of its own (rule 20); the old main, second and third chats take nothing new. M110's later stage may go on in the old second chat. Duet: none; a blind check of 5v5 (branch `checker-3`, seeds 21 to 24, main dd76893) may come back through CJ: read it against the game's log before believing it (replay the same seeds).

**CJ, 19 Dec 01:21: "i'd still like to test a few things before the run starts, so we proceed as normal without assuming overnight is starting now": chats push as usual; he plays M66, M115 and the camera before the run; the run takes main as it is then, so it is cleared again first (below).** Still to give out: M102 (needs CJ's yes), M68, 5v5 step 5 (screens, unwritten), M108 with the night's data. Chats stop after each task for review (CJ, 18 Dec 12:33).

**The night of 18 Dec, read (19 Dec 12:33; a separate chat read all of it, the Mediator counted the main finding again on 150 games):** 5,295 games of 5v5 on main 95f5c18 (CJ closed it at 11:33), `stall-runs/2026-12-18` on his PC; summary in `mediator/overnight/2026-12-18-summary.txt`. 0 errors, 0 frozen, 0 placements, the same game twice is the same.
- *Against what was written before it (normal games):* points a possession 1.15 (expected 0.9 to 1.0), turnovers 33% of possessions (40 to 45), throw-ins after a make lost 8.4% (6 to 10), dunks 32.7% of shots (about 30), hopeless shots 0.11 a game (about 1), possessions 7.4 s, no seat over 21%. The better turnovers and points fit M99's own before and after (41 to 34%, 1.04 to 1.18): likely the cause, not tested.
- *What the bots ran into by trying:* with the ball, drives and passes are priced too high against a shot and a dribble to a spot (M122 has the numbers). Without the ball and on defence a try did as well as the favourite, within 0.03: **our scores there tell almost nothing about points.** That bears on M105 and M108, and is one more reason for the fast court.
- *The limits of it:* single tries among others who tried too; one body, one IQ; only choices we had named. A first reading of "shoot" (+0.45 overall) was wrong and was thrown out: hopeless shots are never tried.
- *Least like basketball:* dunks a third of the shots (NBA 6%) and none of 21,529 blocked; 18% of possessions end out of bounds, half of those a man who catches at a run about 0.8 m from the line and carries it out within a second (put to CJ); a third of possessions under 5 s.
- *Tool to mend when somebody is in it:* `tools/stall-hunt-sum.js` line 289 overflows the stack on a whole night, so the fatigue part is missing. `stall-runs/_pack/` moved to `to delete` on 20 Dec.

**Cleared again (Mediator, 19 Dec 04:14), on main 8bdd722, with M112, M114 and M68 in:** headless regression same as baseline, the baseline file not changed since the last clearance; a trial of tools/stall-hunt.js with the .cmd's options: 3 games, 0 stalls, 0 errors, the track file passes. The three change only sound and drawing and all wait for review (M112's question: should a miss that lands on top of the rim clank? CJ has answered the chat, see its Results).

**End of the night (CJ, 19 Dec 03:11):** "we'll wrap the dashboard dev up, park the research chats where they are, i'll look through the final tasks and then we'll run the overnight". Still cleared at 03:12: nothing in `src/`, `tools/` or `sim/` has changed since the clearance below (122c3b8, M117 in it). Research at 03:12: W1 done and pushed; S1, L1 and P1 claimed at 02:36 with nothing pushed yet, so a claim whose chat was stopped is stale: set it back to Open before anybody takes it up.

**Cleared to start (Mediator, 19 Dec 02:44), on main f9935bf, with M66, M115, M107, M99 and M110 stage 1 in:** regression same as baseline; a trial with the .cmd's options (seeds 11 to 13): 0 errors, 0 frozen, the track files pass, box and shot record agree (the log alone counts one release more, as last night); flying the camera changes nothing (4,801 steps, difference 0). M117 (drawing) may land without clearing again; anything that changes play may not.

**Overnight research (night of 18 Dec, CJ 02:05):** (02:31: the scheduled runs could not push, twice; the tasks had been edited, not made again from a chat with push access, so the cure is still untested. For tonight CJ was given the paste to start four chats by hand: S1 to S4, L1 and L2, P1, W1.) the project "ZBall Research" wakes twice an hour and works through `docs/research/overnight/QUEUE.md` on the branch `overnight` (briefs S1 to S4, W1 to W6, L1, L2, P1; the watchers' games on the branch `watch-1`). In the morning the Mediator reads the reports there, S4 and W6 first, checks what it uses, brings over only what stands, and tells CJ in plain words. It is also the first trial of chats that start themselves.

**Tonight's run (night of 18 Dec), CJ starts it, about 01:30 to 02:30:** `tools\stall-hunt.cmd` on his PC; it updates itself to main first. 5v5 only, 8 hours, ten identical 75-overall players, fouls off, games in turn at explore 0, 0.2, 0.5, 0.5, positions and outcomes kept (M106).
- *Before it starts:* M107 in and reviewed. **Without M107 the positions after every catch are wrong (in about 4 of 10 changes of ball handler the speed jumps by over 4 m/s), so the night would be a rehearsal, not data to learn from:** say so to CJ and let him choose. M104 is in (the handler sees all five defenders). M105 and M99 wanted. Main must pass its own check
  (`node tools/regression.js`), then one 5-minute hunt with the .cmd's options less `--update`.
- *The question it answers, in CJ's words:* "a night of exploring is better than a night of our opinions" (22:01): what do the bots run into when they try other things, and what came of it.
- *What it can never produce:* a bot that has learned anything; a play made of something no bot can do or see (a leak-out without M105, a screen, a second man jumping for a rebound); a fair price of builds (all ten are the same).
- *Expected, written before any result:* 5,000 to 7,000 games; frozen under 1 in 100 (last night 1 in 5 of 5v5); placements over 0.5 m none; shots at 5% or less about 1 a game in the normal quarter; throw-ins after a make lost 10 to 16% (6 to 10% with M107); points a possession 0.9 to 1.0 normal, lower where they try more; dunks far over the NBA's 6% of attempts (about 30% with M104 in);
  turnovers 40 to 45% of possessions, most of them passes cut out (less with M107 and M99); possessions short (median under 8 s); no seat over 30% of its team's attempts on average. Anything far from this is explained before it is used. The dearest finding: a tried choice that pays clearly better than the favourite over thousands of possessions.
- *In the morning:* data on CJ's PC under `stall-runs/<date>/` (device tools; stage the `games-*.jsonl` and `track/`); `node tools/stall-hunt-sum.js stall-runs/<date>` on the run's commit; `node tools/track-check.js <folder> --no-probe`; keep the summary in `mediator/overnight/`. Read it against the lines above, tell CJ in plain words, then M108.

**Tonight (CJ, 19 Dec 14:10: "we have 12 hours today to fix it, so let's try and get it in. otherwise yes learning night can't start if the outcome is mostly predetermined"):** M126 and M127 now, side by side; M131 (no ball through the glass) beside them; M128 after M126 and M131; M120 (the learner) built meanwhile; CJ's card measured (M119); about 19:00 to 21:00 an hour of games on his PC on the new main, from the button of M134 if it is in (else the .cmd, started twice if it changed), and M135 in the court, `tools/court/measure.js` on them, `numbers.json` renewed and judged; then the night. **If M128 is not in and checked, there is no learning night.** **Changed 16:34 (CJ): no learning night tonight at all; the sim comes closer first (the plan of that name). Tonight his PC plays real games on the fixed game, all night, with M137's finer recording: M128, M136 and M105 in and checked before it starts; then whenever he is done with his PC (he asked why 22:00, 16:38: it was only the Mediator's guess).** **Cleared 18:30: M126 to M129, M131, M133, M105 and the finer recording (M137) are in and checked. M136 is in and checked (21:10). M139 is in and checked (22:10).** 20:42: CJ is home and builds on for a few hours: M136, M139 and whatever else lands is reviewed first, and the games start when he goes to bed. In the morning: the odds read again (`measure.js`), the mirror on 350 games, leaking out (M105 line 4), M102, and turnovers: about 40% of possessions now, 32% the night before. M129 is wanted too: it changes what a pass and a dribble bring.

**Research talks with CJ (19 Dec 13:14: "one by one in case their decisions flow onto the next and need my input"):** (1) P1, the same game on every screen: talked 13:42, M124. (2) W1, what a stranger saw: talked 14:03: "just seems like an observation of our dumb bots, not of the game being broken"; its biggest claims hold on 200 games of the night; kept as a tool for after a series of major changes (`mediator/checks/looks-like-basketball.py`), no priorities, "because the training should solve them, or at least tell us how bots like to play". Bots that tried half their choices looked more like basketball (a man near the rim on 82% of jump shots against 42%) though they scored less: the running back is our score, not the game. W2 to W6 wait for the next big changes. (3) S1 to S4, what the bots can never do: talked 14:06 to 14:14; M126 to M130, and the plans "What a player can see" and "Roles go". (4) L1 and L2: talked 14:37 to 14:54 ("agree with your conclusion"): M108 closed, our scores are not swapped one by one, the fast court is the way. The Mediator ran L1's code on 200 of the night's own games (29 judged, unseen): learned value 1.68% explained (0.99 to 2.40), all our scores together 0.49%, our best score 0.10%; better than each by more than chance; shuffled answers below 0. So L2's yes holds on his games too. Seen on the way: his own logs draw about 80 pictures a second on a 360 Hz screen with an RTX 5070 Ti, so the game is held back by its own code, not the card; not a task.

**The fast court (CJ, 19 Dec 11:34 to 11:43):** search on his graphics card (RTX 5070 Ti), prove in the real game. M118 (the real game's odds, from the night), M119 (the court on the card), M120 (a night of learning from points alone). Not written yet, on purpose: bringing what it found into the real game, behind a switch, judged there against the bots of today; only for what holds up. The chats have no graphics card: what needs it is a .cmd CJ double-clicks. Data for the chats: branch `night-1218`, and `stall-runs/_pack/` on his PC.

**What was built today (all in the archive with its numbers):** throw-ins for people and bots (M80, M81, M88, M89, M96, M101), no more frozen games (M85, M92), 5v5 where all ten play the ball and choose (M83, M90, M91, M95, M97, M98), exploring and the record (M93, M100, M103, M106). Not done: M81, M87, M90 (each carried by a later task). CJ's examples to judge by, in `mediator/buglogs/`: a play he loved (20:19, drive and
kick: count plays like it before and after any change of weights) and the full-court heave (20:30).

**How this chat worked, for yours:** clone through `add_repo` (owner ZexAU, repo ZBall, access push), `npm ci`, `export CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`. Commit as "ZBall Mediator", straight to main, docs only. A review: the diff, both regressions (`--node --set <switch>=0`), the named run again, and one count of your own
(`mediator/checks/`, with last readings), then CJ's words, then the Pass lines. Two cores: a 5v5 game is about 40 s, and `five-check.js draw` can outlast a 10-minute call. The archive only grows (rule 14). Agent chats commit under several names; git does not say which chat. A run may sit finished while CJ is away: read main before telling him the state. Blind checks: `mediator/checker-record.js`, a branch
`checker-N`, a fresh Duet chat, the brief with his words and none of ours; check each finding against the log (a third were false alarms). CJ wants it lean, plain, hitches at once, one thing to paste at a time.

## Asked for: finished, dropped or overtaken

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

| Asked | CJ's words | State |
|---|---|---|
| 19 Dec 00:37 | Watching 5v5: "im thinking if we make it a proper directors cam with free cam, cam switch, zooms, anything else you can think of for me to test out" | **M110** (written 00:58, waits for his yes) |
| 19 Dec 11:34, 11:36 | "im wondering if we can offload or incorporate my GPU into the process as well somehow, cause i wanted good results so i left my CPU on full, so it was 4700 clock at 92c all night"; "also cause 5k games in a night is depressingly low for a "try anything" sim" | in talk. Measured: 23 processes on his Ryzen 9 7900X (12 cores, 24 threads) made about 735 games an hour, about 110 s a game each; one game alone on a cloud core takes 76 s, so fewer processes may lose little (not tested). One game's time: no single hot spot (the physics engine about 19%, the shot chance 12%), so tuning gives a few times at most. Put to him: a simplified court on the GPU to search in, set from the night's games, what it finds played again in the real game |
| 19 Dec 15:54 (console, taken 20:50) | "check the percentage and make sure it matches what actually happens. low results seem to go in too often" | Percentage: checked again on today's game, 20 games of 5v5. Jump shots, shown and gone in: 11 and 15, 30 and 26, 50 and 49, 71 and 66, 91 and 86 (543 shots); layups 32 and 32, 52 and 70 (27 only), 68 and 69, 89 and 83 (245). Right within chance. What is left is the dunk, whose number means nothing: **M116, moved to the front** |
| 19 Dec 04:16 | "Clean up old branches. Nothing urgent. KEEP: main, legacy (the site serves it), Animation, ideas, overnight, watch-1, checker-1, checker-2, checker-3, m110-stage2, m112-parked. ASK ME FIRST, these have changes main doesn't: claude/dribble-hand-switch-pops, claude/project-thread-bsbsxo, claude/project-thread-gtgfk2, claude/project-thread-wofhph. Tell me in one line each what they hold. THE REST, about 238: check each one's changes are already in main (most were squash-merged, so "git branch --merged" misses them; compare the patches). Skip any with an open pull request or a chat still using it. Save a list of name and commit hash in docs/ first, so any can be brought back, then delete them. From now on: a chat that makes a branch deletes it once its work is in main." | 19 Dec, 12:10: 237 shown to be in main, listed with hashes in `docs/old-branches.md`, deleted by CJ 23:12 with a file to double-click (a Claude chat may not delete branches on GitHub): 254 branches to 17; the four he asked about put to him; `research/intent-gap` (merged) left a day |
| 19 Dec (inbox, taken 04:14) | "move Taken tasks to a new Completed tab once completed" | dropped: CJ, 19 Dec 04:09, "is now redundant with the new system as you'll already handle that stuff" |
| 19 Dec 04:00 (console) | "Spectate mode auto rotates the camera to match the player movement. this should be static as it is in isometric (normal) mode" | M110 (20:52): it is the view that follows a man, which turns as he turns |
| 19 Dec 04:00 (console) | "toggle during spectate to show which player decisions pop up above their head. on ball, on and off ball, whole field" | M140 |
| 19 Dec 02:49 | "PROJECT REQUEST: Agent console (Windows GUI)": "one window that shows every open task, whether its result has landed, and gives me a ready-made prompt to paste to you"; read-only, checks GitHub every 30 s; "Don't build anything or change how the agents work yet. I need answers to the questions below, which I'll paste to the chat that's building it." | Answered in chat 19 Dec, from the repo. Built elsewhere, not by the Agent. The change it needed is in force since CJ's yes, 19 Dec 03:03: Mediator rule 19 and Agent rule 12 |
| 19 Dec (inbox, taken 01:14) | "need to redesign the hoop base so it doesn’t impact the area. will need to model it so it falls back out of the way like the real ones do" | M115 |
| 19 Dec (inbox, taken 01:14) | "backboard needs to be considered by the score and the bots. an 80% shot from behind the backboard has a 0% chance of going in. make them adjust to shoot over. this is likely our issue, not the bots AI" | M111 |
| 19 Dec (inbox, taken 01:14) | "make the pop ups more clear as to what they are “jam” needs to show some version of +2. this applies to all pop ups" | M113 |
| 19 Dec (inbox, taken 01:14) | "reiterate max jump dunk option" | M66, already written (CJ, 18 Dec 02:37). First for the second chat once tonight's run is over |
| 19 Dec (inbox, taken 01:14) | "threes (and im sure others) that hit the rim on the way down still thunk. it should only happen on misses and hits on the outside of the rim" | M112 |
| 19 Dec (inbox, taken 01:14) | "run a sanity check on the printed make percent vs the actual rate they go in. just seems very high from my casual watching" | Answered 01:14 from 382,437 shots on his PC. Jump shots from in front: shown and real agree within 1 point in every tenth (94 and 94, 55 and 55, 2 and 3). From behind the board shown 86, real 9 (M111). **Dunks: the number means nothing:** shown 2% to 94%, real 75 to 77% whatever it shows, because the physics decides a dunk since M50. Asked CJ: no number on a dunk until it is a real one? And who else reads that number (the bots' choice of a dunk)? |
| 19 Dec (inbox, taken 01:14) | "in half court modes utilising a full drawn court, add a very mild greyed out diagonal stripe pattern to show the other half is barred" | M114 |
| 18 Dec 23:03 (inbox) | "Every task needs an intent line: the question it answers in my words, and a result its Spec could never produce. If that result is what I actually want, stop and ask me. The overnight training plan would have failed this." | Done 18 Dec: Mediator rule 15 |
| 18 Dec 23:03 (inbox) | "Follow-ups are limited: a task born from another task’s Results can have one child without me. A grandchild needs my yes." | Done 18 Dec: Mediator rule 16 |
| 18 Dec 23:03 (inbox) | "Rule 13 is out of date: since M57 there is one build, main, with new switches on. Rewrite it." | Done 18 Dec: Mediator rule 13 |
| 18 Dec 23:03 (inbox) | "Every task names the roadmap line it serves. If none, say so and ask me before building." | Done 18 Dec: Mediator rule 17 |
| 16 Dec | Realistic movement: "the actual game needs to follow realism, with hard stops and as a result, slightly delayed input feel, like 2K". Step 1 rejected: "correct concept, wildly misses the feel mark" | First job (CJ, 16 Dec). Mediator is asking CJ his specific concerns while he plays; tasks follow from them. Target: the sandbox |
| 16 Dec, 20:28 | Concern passed on from Duet: "Thin sources: many key numbers rest on one dataset or study, are extrapolated (the 1.65 m and 2.25 m bands), or are estimates. Treat them as starting points, not ratings to lock in." | Dropped by CJ, 16 Dec: "we have our values which are acting as approximates and we can shape them to how it makes sense in a video game ... i don't think it's super important beyond game feel". No task |
| 16 Dec, 20:45 | Found by the Agent in M2: Pages runs started by a push to `Animation` fail (since at least cf92192), so /test/ updates only when a run on `main` is dispatched | Not yet a task; small. The Agent dispatches a run on `main` after each `Animation` push meanwhile |
| 16 Dec, 21:22 | M4 finding: `check:gather` and `check:crossover` do not repeat exactly between runs | M25 |
| 16 Dec, 22:00 | Found by the Mediator checking M7: in the 1v1 sim setup (`runMatch`, `defender: true`), the side on the ball attacks with the home build's body (log: "1.50 m attacking ... 1.98 m defending" on both sides' possessions; the away side never dunks in the 1.50 m runs). Against `CLAUDE.md`: "each player keeps their own body and colour all game" | Confirmed by CJ in his games, 16 Dec 22:07: "when i lost the ball i would shrink to a default build, when i gained it again i would become large again as my build dictated". M8 (diagnosis) |
| 17 Dec, 00:47 | `tools/mocap/shot-live.js` no longer starts reliably inside `npm run check` (fails on `main` too; passed 16 Dec 23:10) | Fixed by M21 (17 Dec) |
| 17 Dec, 00:47 | Bot dunk choice: two misses (M7, M9); the remainder is about 0.8% of dunk choices where the body changes in the one physics step between the bot's input and the press, the same exposure a person's R2 has | Closed by CJ, 17 Dec 01:25 ("Happy to close it"): parity with a person |
| 17 Dec | Paper League (via the research room's brief): "i really wnat the data to matter for our game, whether it be the game itself, or the best way to handle player growth"; "todays work will be tying the sim into the game directly". 11:35: "replicate what the Sim is doing in our headless ... the overnight run tonight is faithful to the current live state of our game, and automatically update as we do our game" | "Plan: the game's numbers" above; M30 (tonight's runner), M29; A16 (bug or choice) open |
| 18 Dec 19:39 | Blind checker, second run (branch `checker-2`: 5v5 seeds 11 to 14, main 14279e6), pasted by CJ: "Closer, but it still doesn't look like real basketball" | Replayed with the log on by the Mediator. **Real, already in hand:** shots from 22 m and the "lobs" (the same shots, caught by someone): M98; seats 3 and 4 get few touches: M98; 12 of 94 throw-ins stolen; about 50 points in 5 minutes (after M97). **Real, new, small:** passes between men 1.7 m apart, and the ball jumps the last 0.6 m into the hands at a catch (looks like 36 m/s); a team-mate catches his own side's shot on its way to the rim, about 1 in 100 shots, 2v2 too; once, all ten stood still for 2 to 3 s at a throw-in (seed 12, 163.6 s): look at it in M98's review. **False alarms:** wrong team's ball (each had come off a defender); holder out with no whistle (0 such in all four games: they were throw-ins); over 5 s (counted from the basket, not from having the ball). The recorder now writes the throw-in's stage and the team that touched the ball last, so these cannot come back |
| 17 Dec 11:43 | "Today we implement 5v5, work on things as we go, and we need to find a way to speed up the sim" | M31 (5v5 count), M32 (speed); A17 answered: both at once, CJ watches every step at /test/ |
| 17 Dec | Research room's findings about the game (bot games, 1v1, 24 games): free throws 0.50 per shot (real 0.24), FT 91.6%, steals 82% of turnovers (real 57%), 5% of shots from 3 to 10 ft, wide-open jumpers 8% made (179 of 188 early releases); `sim/cli.js --teammate` cannot play a real 2v2; the off-ball bot's `OFFB.stay` 0.45 may explain little off-ball movement | Measured, not diagnosed. Record agreement: M29. Early releases: next task in the plan. FT rate and steals: after A16. 2v2 headless: plan phase 1 |
- **A new Mediator from the dashboard (CJ, 20 Dec 14:01):** "idea: similar to new agent tasks that come into the dashboard. when it's time for a new mediator is it possible to include that in the dashboard. im hoping just to make sure that logs get written, documentation is kept up to date before a new mediator happens. and if we can streamline this process like the agents currently, i can make a few new mediators a day to cut down context size issues. thoughts?" In talk. Nothing in the form changes before his yes (rule 24).

## The night of 19 Dec, read (moved here 20 Dec)

**The night of 19 to 20 Dec, read (20 Dec):** 3,096 games of 5v5 on 68b7b30, 8 at once, 03:57 to 11:57, about 387 an hour; 0 errors, 0 frozen, 1 placement (0.51 m), the same game twice is the same. Summary and mirror: `mediator/overnight/2026-12-19-*.txt`. Games: `stall-runs/2026-12-19` on his PC. Against what was written before it (games at explore 0: 727 of them; counts marked * from 250 of them):
- **Points a possession 0.91** (expected 0.95 to 1.05; 1.15 the night before). Turnovers 40%* (33 to 40). Dunks 23%* of shots (a quarter).
- **Not expected, and the main finding: they pass the ball round their own half with nobody near** (M149). Four or more passes there in 58% of those possessions (11% the night before), over half way after 7.8 s (3.8). Cause: M105's defenders drop off, and the pass score pays for room nobody can use. The lower points are the better defence, not this: possessions with five or more such passes score no less than the rest (0.93 against about 0.8), and with room capped the trial games scored the same (0.93, 0.94 as it is).
- **Bots that tried other choices scored more: 0.99 (a fifth tried), 1.08 (half).** The night before it was the other way round (1.15, 1.05, 0.96). Two things in it: tries break the ring of passes (7% at a half), and they break the defence: a defender's try costs his side 0.012 points a time, 36 decisions a possession, so **our defence scores are worth something** (the night before was read as "within 0.03" a try, which would have hidden this).
- **A pass thrown under 0.35 s after a catch goes to the other team 2.8%*** (3 to 5 expected; a task over 8): no task. 4.7% where half is tried.
- **Dunks with a defender within 2 m stopped 23%*** (559 of 2,445; 1 in 7 expected; 0 of 21,529 the night before); within 1 m 33%.
- **Leaking out (M105 line 4): it happens, and it pays.** As the ball is won in play a man is 3 m or more ahead of everybody 7.3%* of the time (1.4% before), worth 1.13 points against 0.97.
- **M102's case still happens:** a dribble begun and dead within a second beyond 12 m from the rim 9.3* times a game (13.4 before); those possessions bring 0.98, no less than others. Counted again after M149, as most of these men catch at the back.
- **M122:** what a try brings is still there, half the size: wanted to drive, shot instead +0.21 (spread 0.06; was +0.38 to 0.45); wanted to pass, dribbled instead +0.11 (0.02; was 0.21 to 0.23); wanted to shoot, did something else -0.54 to -0.63. Its table is made from games after M149: today's pass price is mostly the ring of passes.
- **Rebounds by side, game against sim: 6.0 points apart (chance 1.3), 11 under the basket; 4.4 when both run on.** Over the 5 set beforehand: M150, before any learning. 6 of 23 lines close enough.
- **What is kept on his PC (CJ, 20 Dec 13:47: "theyre 13GB currently"):** the night of 19 Dec whole (4.7 GB, the "before" for M149 and M150) and the 18 Dec games list and stats (0.4 GB). In `stall-runs/to delete`, his to delete (8.4 GB): the night of 17 Dec, the 18 Dec logs and tracks, `_pack` (shown to be copies). Any night can be played again from its commit and seeds. Once a newer night is read, the 19 Dec logs and tracks go the same way.
- **A trap the next one should know:** `measure.js --out` makes numbers without height; on them the court plays flat, says nothing, and everything looks 10 to 35 points wrong (my first run did). Use `--into` a copy of `numbers.json`.

## From the handoff of 20 Dec 2026, moved 21 Dec: the night that was not played, and what was expected of it

**In the middle of:**
- **No games on the night of 20 Dec** (CJ, 20 Dec 22:04: "are we just doing more game runs like last night? i dont think enough has changed to be worth it"; the Mediator agrees: M158, M159, M155, M154 and M111 change the very things it would count). Instead, once those are in: about 2 hours of games by day (some 700), for the sim's numbers and the check of M149 and M102 over many games. A whole night only when something needs it (M122). What follows was written for that night and holds for the batch.
- **Cleared** (trial 15:40 with the night's own options: 5 games, 0 errors, the track files pass). CJ starts it when he goes to bed: the ZBall window, Play games, Calm, 8 hours; or `tools\stall-hunt.cmd`. It plays M147, M149 and M102 for the first time (M102 Done 20 Dec, `NIGHT_OFF` empty again; a second trial with it in, 19:59, the night's own options: 6 games, 0 errors, 0 frozen, the track files there). It answers: do bots play it up the floor over a whole night, and the numbers for M122 and M150. It could never produce: a bot that has learned anything.
- **Expected, written before it runs** (8 at once, about 3,000 games; games at explore 0): four or more own-half passes in 10% or less of the possessions that begin there (57% last night, 5% in ten games); over half way in about 4 s; 68 to 74 possessions a game; points a possession 0.88 to 1.00; turnovers 34 to 40%; passes under 0.35 s after a catch lost 3 to 6%: over 8% is a task (M145); dunks with a defender within 2 m stopped 18 to 28%; leaking out 5 to 12% of balls won, still worth more than not; with M102 in (added 20 Dec, before it runs): dribbles dead on their first bounce a third fewer than without it (8.2 to 5.4 a game at full IQ), turnovers toward the low end; errors 0, frozen under 1 in 100; pauses of over 10 s about 0.15 a game as last night (452 in 3,096 games, mostly a slow throw-in after a basket while the ball bounces away; the trial had 2 in 6, both of that kind, before any dribble): over 0.25 is worth a look. Trying other choices should now cost points again or bring nothing: if half tried still scores over 0.05 more than normal, our favourites are wrong somewhere, and that is the finding.
- **Reading it:** `python3 mediator/checks/night-read.py <folder> 1-1000` answers most of the above in two minutes, counted as last night was; `backcourt-passes.py` beside it. Then new numbers for the sim from one half, the mirror on the other.

## Left over, 19 Dec (moved from TASKS.md 21 Dec)

- **Left over from M126, M127, M134 (19 Dec, 16:05; the Agents' proposals, not CJ's words):** (a) in 2v2 the handler does not fear the helper's hand, which now counts (`contestHere` reads all five only in 5v5). (b) The man last on the ball jumps 1.08 m for a rebound, every other man 0.70 (two jumps for one body; the dunk's jump and the defender's are both near the real numbers, this one is not): a head start for the attacking side. (c) 31 of 68 jumps at jump shots by other men are too far off to bother the shooter. (d) Two game runs on one day play the same seeds again (UTC day, seeds from 1).
- **Left over from M128 (19 Dec, 17:06; not CJ's words):** (a) the dunker believes himself too safe: nearly every dunk that was stopped he had judged safe (`dunkHere`): measured by M151 (archive), mended by M154. (b) The man at the rim still reads the dunk's plan for when to jump (`rimJumpPlan`, src/help.js): against CJ's rule that nobody is told what he could not see; into the plan "What a player can see". (c) `npm run check:dunk` fails on main since `dunkPhysics` is on; the forms inside `npm run check` pass.
- **Left over from H1 (19 Dec, 17:15; not CJ's words):** (a) in 2v2 a pass sent straight back at once is mostly lost (91% when the first pass flew 0.1 to 0.2 s): the passer may not catch again for 0.4 s (src/players.js about 188; a reading, not tested). (b) After M129 every man still goes at the first instant he may; real players mostly look first. (c) The ball goes straight back to the passer 39% of the time, 27% in the NBA. **For the sim (M138, M135): the same moment, counted the same way, not the flat 0.2 s of M120.**
- **Left over from M133 and M125 (19 Dec evening; not CJ's words):** (a) the whoosh of a pass plays when the ball changes hands, not at a pass: 323 of 661 (`fxS.lr`, src/fx.js). (b) 9 of 34 made dunks have no clang: the gripping hand misses the ring by 0 to 3 cm of arm (`dunkGripTake`). (c) In the run-in, a foot whose toe is still on the floor is carried 5 to 7 cm when the gather begins (3 cases in 186).
- **Left over from M116 and M110 (19 Dec, 21:21; not CJ's words):** (a) "a clean, open dunk goes in 97%" still stands in My Player, the tuning panel and the README (src/menu.js 94, src/panel.js 240, 278 to 281); not so since M50.
- **Left over from M139 (19 Dec, 22:10; not CJ's words):** one dunk with a man going up in front of it in `tools/regression.js`, so that the baseline sees M128 and M139.
- **Left over from M135 (19 Dec, 22:32; not CJ's words), for after M138:** in the sim a man speeds up equally hard at every speed (26 m/s each second; the game's men manage 9 at 5 m/s): the mirror cannot see it, a learner could. Dribbling into a man: lost too often beside him, too seldom at the first meeting.

## Parked, backlog, owed (from the handoffs of 18 and 19 Dec)

**The direction (roadmap lines 1 and 2; CJ, 18 Dec 21:59, 22:01, 22:34; DECISIONS):** bots learn what wins from results, not from our hand-written scores. Tonight keeps the data; M108 (written, measure only) asks whether a value learned from it predicts points better than our scores; only then one hand-written score is replaced (where men go without the ball, M98), behind a switch, and we look for things
nobody wrote. Bodies, rules and IQ stay the limits. One strategy eating the rest is a hole in the game to mend, not to script against. **The miss to remember:** until 21:59 the plan for tonight would only have made the bots better at our rules, every task passed its own lines, and it was CJ who saw it (`docs/review-lessons.md`, last row).

**Open with CJ, put to him and not answered:** the "Passes if" of M96 (done as he described), M97, M98 (built), M99, M102, M105, M107, M108.

**Parked:** M30, M27, M26, M11 (CJ, 18 Dec 12:24: "open them so we can revisit"; M30 needs a rewrite: random builds are what is left of it). None serves roadmap line 1 or 2 today, unless random builds do: ask him.

**Backlog:** M58 (body limits), the two-handed gather, a held ball inside a man pressed against it, the deep crouch on landing with the ball (the last two 2v2 as well, M91), the ball's last 0.6 m jump into the hands at a catch, a team-mate catching his own side's shot (1 in 100), shots from behind the backboard (M87), hands up for a rebound for all ten, one pass speed (13 m/s, 16 m), the bug log recording four seats of ten,
2v2's one-frame squat of the help defender, the Agent's other proposals in STATE "Now".

**Owed, not yet written as tasks** (each from CJ's words in DECISIONS, when its turn comes): the speed jump after the dunk release (M55); the ball off the palm in the slam (M59); any nearby defender challenges a dunk and help defenders jump at the gather (he now respects the hands of all five, M104, but only his own guard's count: next in line of these); blocks by contact (T24, T25 drafts); the one-step jitter of 0.1 to 0.2 m in open play (M51); the on-ball defender never sprints by choice (M79); shadow fouls (an idea; fouls stay off).


## DECISIONS Part D, replaced answers (moved 21 Dec)

| Old answer | Replaced by | Date |
|---|---|---|
| The long tests come after the push and are the Mediator's own, in its review; a task's size counts the minutes its tests run (19 Dec 02:00) | A check task in a chat of its own (Part B) | 21 Dec |
| A chat may start itself with CJ's yes quoted, dated, in the task's "Passes if" (19 Dec 13:54: "i think that's a safe compromise"); Agent and Mediator chats on a schedule to be tried on 19 Dec (18 Dec 23:48: "we can test it tomorrow, sure"); A21, how many a day and in which hours | No chat starts itself (Part B) | 20 Dec |
| The claude.ai play link as a second copy, republished from main after each merge | One play link, GitHub Pages (Part B) | 20 Dec |
| Merge your own PR to `main` once the required checks pass; the `Animation` branch only after CJ has checked it in live games | Work goes straight to `main` (Part B) | 20 Dec |
| Every thread reads `CLAUDE.md`, this file and the spec for its area first | Read first by role (Part B) | 20 Dec |
| Standing building chats, main, second and third, each with its own area (the third: "can we utilise a third chat", 19 Dec 01:18) | One chat per task (Part B) | 19 Dec |
| New switches off by default on main and on only in the test builds (the sandbox and /test/) | One build, main, with new switches on (Part B) | 18 Dec |
| "Archetypes are soft bounds that cost fitness" (logged as CJ's, 13 Dec) | Withdrawn: never CJ's; no presets, per-player tendencies (Part B) | 17 Dec |
| Option B, rating relative to height (physical-limits first recommendation C, CJ's B direction) | Ratings absolute, height caps (Part B) | 14 Dec |
| Stride gait as a gait option (PR 215) | Classic walk only (Part B) | 14 Dec |
| Circle starts a dribble on a caught ball; the stick and R2 alone never do (PR 191) | Movement starts the dribble (Part B) | 15 Dec |
| Watch Bots as a main menu entry | No entry; background game behind the menu (Part B) | 14 Dec |
| Control, protect and move dribbles lower than the jog dribble | Normal height in every state (Part B) | 14 Dec |
| One on one: one chat works with CJ directly, writes and revises its own tasks in `mediator/TASKS-archive.md`, a checker only on request | Two chats, Mediator and Agent (Part B) | 16 Dec |
| The director system: a coordinator turned CJ's words into tasks and each request ran in a new thread (and, after 16 Dec, a new project with no coordinator) | One on one (Part B) | 16 Dec |
| The task gate: work starts only from a coordinator-written task; the builder never edits Spec or Pass lines after starting | Tasks are a record the working chat writes and may revise (Part B) | 16 Dec |
| The checker gate: a fresh separate checker writes Done or Not done per pass line before gameplay, physics, AI or animation work merges | Checker on request; CJ's game is the final check (Part B) | 16 Dec |
| Prefer a fresh thread for a new topic | One long-running chat (Part B) | 16 Dec |

## DECISIONS Part E, is it in the code? (moved 21 Dec; new rows go here)

Each decision that changes the game, whether it is built, and how that was checked. A row is added when a decision is built
or checked; "claimed" means a chat said so without a check anyone can repeat.

| Decision | In the code? | How it was checked |
|---|---|---|
| Realistic movement, Arcade kept unchanged (T36) | Step 1 only, on `Animation` (d44ead5), default on /test/: stops, curves, plants (the Agent's own model, not the sandbox's). CJ, 16 Dec: "correct concept, wildly misses the feel mark" | `node tools/move-drill.js`; Arcade: regression run identical to the old baseline except the settings line |
| The sandbox's whole character behind the Gait switch, /test/ planted by default (T30) | On `Animation`, not on main | `npm run check:pose` both gaits; CJ's bug log replayed and measured (16 Dec) |
| Switch rule (Part B) | Rule only; the register is in `docs/STATE.md` | - |
| A miss that lands on top of the rim is a brick and clanks (CJ, 19 Dec 03:54) | Yes, M121, inside `brickMissOnly` (on) | `node tools/brick-count.js --seeds 1-2`: 23 of 23 misses from 3 m or more that touch the rim clank once, shots that went in 0. Counted, not listened to |
| A dunk whose arms never reach the rim makes no brick sound (CJ, 19 Dec 14:58) | Yes, M133, `dunkCueTouch` (on) | `node tools/brick-count.js --seeds 1-2`: 25 of 25 dunks that touched the ring slam, 0 of 13 that did not, 0 at any other time. Counted, not listened to |
| 5v5 defenders off the ball are free: any point on the floor, no list of moves (CJ, 19 Dec 01:18) | Yes, M105, `fiveDefOpen` (on) | `node tools/offdef-check.js --seeds 1-2`: within 1 m of one of the old six answers 68.3 to 15.7% of the time. Counted; not watched in motion |
| A man a pass is coming to does not stand still (CJ, 20 Dec 00:22: "they remain perefctly still while receiving a pass, so it looks extremely rigid") | Yes, M146, `meetPass` (on) | `node tools/meet-check.js`, two 5v5 games: still through the second half of the flight 60% to 2% of catches. CJ has not played it |
| He decides while the ball flies, no pause after the catch (CJ, 20 Dec 00:22) | Yes, M145, `botFlightThink` (on) | `node tools/catch-still.js`, two 5v5 games: still for over 0.1 s after a catch 375 of 602 to 0 of 603. CJ has not played it |
| Bots act too fast to follow: having the ball is news that takes time (CJ, 19 Dec 14:14) | Yes, M129, `botCatchSee` (on) | `python3 mediator/checks/first-move.py` on two 5v5 games: first moves under 0.2 s 849 to 1, and that one is a poke that took the ball off him. CJ has not played it |
| A dunk or layup gathers with two long strides, sized by the player's legs and speed (CJ, 20 Dec 00:22) | Yes, M147, `finStride` (on) | `node tools/stride-press.js`: nine bodies and speeds, each stride within 10% of the measured one. CJ has not played it |

## From the handoff of 21 Dec (moved)

- Two messages that came through him today were meant for another project (BOTBREAK, the console's chat): if a message names something the repo does not have, look, and say so.
- His other project BOTBREAK copies how we work, and its Mediator has rules of its own there; nothing of it is ours to change.

## STATE.md's earlier "Now" versions (moved word for word from `docs/STATE.md`, 21 Dec 16:25; CJ agreed via the console chat)


### Now (replaced) (19 Dec 2026, 02:20, Agent third chat, after M66)

**Waiting on:** the Mediator, to review **M66** (and M107, M109 if not yet done: `mediator/TASKS.md` has each task's status). The third chat has stopped after M66, as CJ asked; M105 is next for it, after that review. The other chats' lines below are as they wrote them at 01:20.
- **M66** (`dunkJumpMax`, on; bots only): a bot goes up for a dunk with its full jump, as long as the dunk still works from there. Share of the full jump 0.87 to 1.00, palm over the rim 16 to about 26 cm (2v2 and 5v5). Trust: seeded counts and stills from the viewer; not watched in a live game.
- **M107** (`roleSpeedKeep`, on; 1v1, 2v2, 5v5, bots and people): whoever gets the ball, or loses it, moves on as he was moving. Speed and facing at a change of role differ 0 times (before, most of them); throw-ins lost after a make 14.8 to 7.2% (2v2), 17.2 to 9.1% (5v5). 5v5 turnovers rose, 31.5 to 36.6%: men who catch at a sprint beside the line run out with it. Trust: the counts are exact; not watched on screen.
- **M109** (`swingClear`, on; planted gait, drawing only): a foot in the air stays off the floor until it lands, and lands where it came down. In 60 s of 5v5, three seeds: slides of 15 cm or more 287, 329, 298 to 2, 4, 0, turns on the ball of the foot left out. Trust: the same game ball for ball, the film looked at; not judged by CJ. Left: the layup gather's steps (M68).
- **M76** is Done (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** is Done (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** (inside `fiveFree`, on; 5v5): a bot keeps a pass whose lane has shut as he lets go. The line it missed is now met in M107's games: the same pass kept at most 2 times in one possession (limit 3).
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** a man who catches with a defender on him kills his dribble at once (M102), more often in 5v5 than before M107; men run out of bounds after a catch at a sprint; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The pass read asks whether the man can stop inside the lines after the catch; and what the bug log keeps should not hang on one sample game (`netBall` was dropped from it this time) (M107 Results).
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

### Now (replaced) (19 Dec 2026, 01:20, Agent main chat, after M107)

**Waiting on:** the Mediator, to review **M107** (and with it M99's last line) and **M109**. Next for the main chat: M102, not before that review and CJ's yes to its "Passes if". Both chats have stopped, as CJ asked. M105 is on hold for CJ; M110 (the director's camera) waits for his yes; M68 and M66 come after tonight's run.
- **M107** (`roleSpeedKeep`, on; 1v1, 2v2, 5v5, bots and people): whoever gets the ball, or loses it, moves on as he was moving. Speed and facing at a change of role differ 0 times (before, most of them); throw-ins lost after a make 14.8 to 7.2% (2v2), 17.2 to 9.1% (5v5). 5v5 turnovers rose, 31.5 to 36.6%: men who catch at a sprint beside the line run out with it. Trust: the counts are exact; not watched on screen.
- **M109** (`swingClear`, on; planted gait, drawing only): a foot in the air stays off the floor until it lands, and lands where it came down. In 60 s of 5v5, three seeds: slides of 15 cm or more 287, 329, 298 to 2, 4, 0, turns on the ball of the foot left out. Trust: the same game ball for ball, the film looked at; not judged by CJ. Left: the layup gather's steps (M68).
- **M76** is Done (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** is Done (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** (inside `fiveFree`, on; 5v5): a bot keeps a pass whose lane has shut as he lets go. The line it missed is now met in M107's games: the same pass kept at most 2 times in one possession (limit 3).
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** a man who catches with a defender on him kills his dribble at once (M102), more often in 5v5 than before M107; men run out of bounds after a catch at a sprint; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The pass read asks whether the man can stop inside the lines after the catch; and what the bug log keeps should not hang on one sample game (`netBall` was dropped from it this time) (M107 Results).
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

### Now (replaced) (19 Dec 2026, 01:15, Agent second chat, after M109)

**Waiting on:** the Mediator, to review **M109**. The main chat is on **M107** (In progress; its code is on main since 00:36), then M102. The second chat has stopped after M109, as CJ asked. M105 is on hold for CJ; M110 (the director's camera) waits for his yes; M68 and M66 come after tonight's run.
- **M109** (`swingClear`, on; planted gait, drawing only): a foot in the air stays off the floor until it lands, and lands where it came down. In 60 s of 5v5, three seeds: slides of 15 cm or more 287, 329, 298 to 2, 4, 0, turns on the ball of the foot left out. Trust: the same game ball for ball, the film looked at; not judged by CJ. Left: the layup gather's steps (M68).
- **M76** is Done (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** is Done (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** is Not done on one line only (the Mediator, 00:31) (inside `fiveFree`, on; 5v5): a bot reads his pass once more as he lets go and keeps the ball if the lane has shut. Passes lost to the other side 9.1 to 3.1% (ten games). One Pass line missed: the same pass started and kept 4 times in one possession (limit 3), caused by M107's bug; re-run after M107. Trust: the counts are exact; not watched on screen.
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

## Now (19 Dec 2026, 00:30, Agent second chat, after M76 and M69)

**Waiting on:** the Mediator, to review **M76**, **M69** and **M99**. The main chat is building **M107** (a man keeps his own speed when he gets the ball; before tonight's run), then M102. The second chat has stopped after M69, as CJ asked; M105 is on hold for CJ, then M68 and M66 (both after tonight's run).
- **M76** (`brickByShot`, on; sound only): the rim clanks once a shot, in full from 6 m, half from 3 to 6 m, never for a dunk, a lay-up or a loose ball. A dunk's rattle came from the ball still in the hand against the ring. Trust: counted over three games, not listened to.
- **M69** (tools only): CJ's bug logs replay again, and `npm run check` replays a fresh one each time. Two of his four match to 0.05 cm on the commit they were recorded with; the two from 18 Dec evening drift part-way, probably Firefox against Chromium (not proven). An old log must be replayed on its own commit (`docs/bug-log.md`).
- **M99** (inside `fiveFree`, on; 5v5): a bot reads his pass once more as he lets go and keeps the ball if the lane has shut. Passes lost to the other side 9.1 to 3.1% (ten games). One Pass line missed: the same pass started and kept 4 times in one possession (limit 3), caused by M107's bug; re-run after M107. Trust: the counts are exact; not watched on screen.
- **M104** is Done (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A21 (chats that start themselves: how many tasks a day, which hours; asked in the Mediator chat). A20 is answered: tonight explores and records, no learning.

**Proposals for the Mediator** (not tasks):
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- A replay that restarts at each checkpoint (about every 10 s in the file), so a drift never lasts longer than that; or a replay in Firefox (M69 Results).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.

## Now (18 Dec 2026, 23:35, Agent main chat, after M99)

**Waiting on:** the Mediator, to review **M104** and **M99**. Next for the main chat: **M107** (a man keeps his own speed when he gets the ball; **before tonight's run**, not started), then M102.
- **M99** (inside `fiveFree`, on; 5v5): a bot reads his pass once more as he lets go and keeps the ball if the lane has shut. Passes lost to the other side 9.1 to 3.1% (ten games). One Pass line missed: the same pass started and kept 4 times in one possession (limit 3), caused by M107's bug; re-run after M107. Trust: the counts are exact; not watched on screen.
- Second chat: M105 next, then M76, M69, M68, M66.
- **M104** (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) is Done too; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 23:15, Agent second chat, after M104)

**Waiting on:** the Mediator, to review **M104**. M101 is Done. Main chat: M107 (a man keeps his own speed when he gets the ball), then M99, M102. Second chat: M105 next, then M76, M69, M68, M66.
- **M104** (`laneAll`, on; 5v5): the man with the ball reads all five defenders. A lane with a body in it read as open: 50.6% to 1.1% (five games). Dunks 45 to 30% of shots, passes nearly double, points a possession level, turnovers 38 to 43% (more men running out of bounds after a catch: probably M107's bug). Trust: the counts are exact; not watched on screen; re-run after M107.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; about 8% of 5v5 passes in play are cut out (M99); no screens.
- Tonight's run: M97, M100 and M103 are Done (what the bots try), M106 (keeps positions and outcomes) waits for review; `tools/stall-hunt.cmd` plays 5v5 only, with `explore` 0, 0.2, 0.5 and 0.5.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- The game counts only the guard's contest on a shot (`defContestAt`, src/defender.js), while a 5v5 bot now respects all five: let any defender near the shot contest it (M104 Results).
- 5v5 passes cut out went from 2% to 12%, most in a lane already shut as the ball left: look again at the release (M91 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

## Now (18 Dec 2026, 22:25, Agent main chat, after M101)

**Waiting on:** the Mediator, to review M101 and to decide on the stale speed (first proposal below). Next for the main chat: M99 (the passer looks once more as he lets go), then M102; neither started.
- M101 (`throwerIn`, on; 2v2 and 5v5, full court): the man who threw the ball in runs straight back on, and 2v2's man off the ball comes to where he can be passed to. Over 20 seeded 2v2 games, shots from beyond 12 m 174 to 11. Trust: the counts are exact; not watched on screen.
- M98 (5v5 attackers go where they want) is Done.
- **Still wrong:** about 14% of throw-ins after a make are lost in 2v2, half of them from the stale speed; about 8% of 5v5 passes in play are cut out (M99); no screens.
- Second chat: M97 and M100 are Done (`explore`, 0 in CJ's game): in half of tonight's 5v5 games (the even seeds, `--explore 0.2`, already in `tools/stall-hunt.cmd`) the bots take another choice than their favourite one time in five, and the morning summary sets the halves side by side. **M103 waits for review**: what they try is worth trying (other places off the ball, nothing near certain to fail), and tonight plays 5v5 only. Attackers off the ball are in it too, now that M98 is on main. Next: M101 (before tonight's run), then M76, M69, M68, M66.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- **A man who takes the ball starts at the speed he had the last time he had it** (`roleEnter`, src/players.js; since 14 Dec, 2v2 and 5v5). Fixing it in a copy halved the throw-ins lost after a make in 2v2 (14.6 to 6.8%). Needs its own task: it changes 2v2 (M101 Results).
- 5v5 passes cut out went from 2% to 12%, most in a lane already shut as the ball left: look again at the release (M91 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 21:05, Agent main chat, after M98)

**Waiting on:** the Mediator, to review M98 and M100. Next for the main chat: M99 (the passer looks once more as he lets go), not started. Tonight's overnight run follows.
- M98 (`fiveOffFree`, on, inside `fiveFree`): in 5v5 every attacker without the ball goes where he wants, and some come back for a stuck handler; shots at 5% or less fell from 43 to 1 in five seeded games, 0 frozen, 0 placements, 1v1 and 2v2 unchanged. Trust: the counts are exact; seen only in stills; the 17 weights are hand-set guesses.
- M98 costs speed: about 53 5v5 games an hour a core (62 before it).
- **Still wrong in 5v5:** about 8% of passes in play are cut out (M99); no screens; hands up and a jump only for the man on the ball, his guard, one attacker and one helper.
- Second chat: M97 and M100 are Done (`explore`, 0 in CJ's game): in half of tonight's 5v5 games (the even seeds, `--explore 0.2`, already in `tools/stall-hunt.cmd`) the bots take another choice than their favourite one time in five, and the morning summary sets the halves side by side. **M103 waits for review**: what they try is worth trying (other places off the ball, nothing near certain to fail), and tonight plays 5v5 only. Attackers off the ball are in it too, now that M98 is on main. Next: M101 (before tonight's run), then M76, M69, M68, M66.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- 5v5 passes cut out went from 2% to 12%, most in a lane already shut as the ball left: look again at the release (M91 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 18:10, Agent main chat, after M91)

**Waiting on:** the Mediator, to review M91. Next: M97 (5v5 defence chooses) and M98 (5v5 offence goes anywhere), written; whose they are is on their "For:" line. Tonight's overnight run depends on them.
- M91 (inside `fiveFree`): in 5v5 the ball bounces off all ten, any of them catches, rebounds and takes a loose ball, and one man a team goes for it. Ten seeded games, 0 frozen, 0 placements; 1v1 and 2v2 unchanged. Trust: the counts are exact; seen only in stills.
- **Still wrong in 5v5:** more passes are cut out (12%, 2% before); about 10 shots a game at 5% or less, nearly all from a man picked up full court with a dead dribble (M98); men away from the ball stand on set spots (M97, M98).
- M96 (nobody crowds the thrower) is Done and still holds with M91 on top.

- Second chat: M97 is Done. **M100 waits for review** (`explore`, 0 in CJ's game): in half of tonight's 5v5 games (the even seeds, `--explore 0.2`, already in `tools/stall-hunt.cmd`) the bots take another choice than their favourite one time in five, and the morning summary sets the halves side by side. **When `src/offball.js` (M98) is in, its pick needs the one call to `botExplore('off', options)`**; until then attackers off the ball never try anything. Next: M76, M69, M68, M66.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- 5v5 passes cut out went from 2% to 12%, most in a lane already shut as the ball left: look again at the release (M91 Results).
- Hands up and a jump for a rebound for all ten: today one attacker off the ball and one helper at a time (M91 Results).
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 16:30, Agent main chat, after M95)

**Waiting on:** the Mediator, to review M95 (main chat), M89 and M92 (second chat). Next for the main chat: M91 (every body meets the ball), then 5v5 steps 3, 6 and 5 once written.
Tonight's overnight run depends on them.
- M95 (inside `fiveFree`): in 5v5 a bot passes to any man the ball would reach, with no distance limit: 57 passes in play a game (32 before), 97% caught, 2v2 unchanged. Trust: the counts
  are exact (five seeded games, 0 frozen); not watched on screen. The pass score changed too (what the pass gains, no flat bonus), for the Mediator to judge.
- **Still wrong in 5v5:** about 10 shots a game at 1%, nearly all from a man picked up full court whose dribble is dead and whose team-mates are past the 16 m a pass can fly or guarded (step 3).
  Men away from the ball still stand on set spots and let the ball through (M91, step 3).
- Second chat (17:25): M96 waits for review: opponents keep 1 m off the thrower and inside the line, bot or person; bodies touch in 2% of throw-ins (31% before), nearly all in the first tenth of a second. Next: 5v5 step 4, once written. Duet: M93 and M94 Done.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- A harder long pass: the game has one pass speed (13 m/s), so no ball goes over about 16 m (M95 Results).
- `tools/mocap/shot-live.js` ("1.75 m L-dribble side", the elbow) fails about half the time on main: `npm run check` fails at random on it.
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 14:15, Agent main chat, after M90)

**Waiting on:** the Mediator, to review M90. Next for the main chat: M91 (every body meets the ball), then 5v5 steps 3, 6 and 5 once written. Tonight's overnight run depends on them.
- M90 (`fiveFree`, on): in 5v5 any of the ten is passed to, handles, shoots, guards and throws in; five seeded games, 0 frozen, 0 placements, 2v2 unchanged. Trust: the counts are
  exact; the sharing comes mostly from throw-ins and won balls, only 36 passes in play a game. Men away from the ball still stand on set spots and let the ball through.
- Second chat (18 Dec, 16:12): M92 finished (baseline re-recorded, `npm run check` passes); M89 waits for review: bots keep 87 to 89% of throw-ins after a make (70 to 80% before), but about 1 throw-in in 100 is still a step onto the court. Next: 5v5 step 4, once written. Duet: M93 and M94 Done.

**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- After step 3, count how often a pass in play was possible and what ruled it out (M90 Results).
- 2v2 draws the help defender in a deep squat for one frame after a change of possession (src/help.js `drawHelp`; fixed for 5v5 only).
- The bug log records the first four seats only (src/buglog.js 28): a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, 12:50, Agent main chat, after M88 and M83's sizing)

**Waiting on:** the Mediator, to review M83's sizing (Results in `mediator/TASKS.md`) and write its build tasks. The main chat builds those next, part A
first; tonight's overnight run depends on them.
- M88 Done (archive): a throw-in off a defender's body stays the thrower's; 1v1 has no dead end.
- M83 (sizing only, nothing built): seats 3 to 5 can play the ball by re-binding who fills `off` and `help` (route (i)); a throwaway trial ran two 5v5 games
  to the end with 11 of 12 extra seats shooting and 1v1/2v2 unchanged. It shows the route runs, not how it plays; nobody has looked at it on screen.
- Second chat: M87, M89, M76, M69, M68, M66. Duet: M85. Parked: M30, M27, M26, M11.

**Still wrong:** 5v5 games can freeze after a make (M85; also 5v5 seed 3 on main since M88).
**Open with CJ:** A20 (explore only, or also learn tonight): ask again before the run.

**Proposals for the Mediator** (not tasks):
- The bug log records the first four seats only (src/buglog.js 28): once all ten play, a 5v5 glitch is not fully in CJ's file.
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent, after M80 and M81)

**Ready for review from this chat: M80 and M81** (Results in `mediator/TASKS.md`).
- M80: the thrower's limits on every throw-in (`liveRestarts`): he takes the ball from outside the line, may move 1 m along it (FIBA 17.3.1),
  cannot dribble, shoot or start a finish, and stepping on with it is a violation; 1v1 no shot until he is on the court and has dribbled.
  Bots: round the basket support at its real size and on its near side; step back from the line before aiming the pass.
- M81: after a make (`liveAfterMake` with `liveRestarts`) the ball is dead under the basket; the nearest player of the team scored on takes it,
  walks out behind the end line and passes it in (run along the line allowed, 5 s).
- Both: regression same as baseline with the switch off and on (no re-record); `npm run check` passes.
- Still wrong (in Results): one 5v5 freeze per 5 games in each run (bodies jammed in mid-court, M71's class: CJ's fail-safe note); end-line
  passes intercepted 17 to 19 %; a pass to a team-mate behind the end line not built.

**Waiting on:** the Mediator, on M80, M81 (and M59, M56 from the other Agent chat). Open: M30, M27, M26, M11.

**Proposals for the Mediator** (not tasks):
- M81: the bot inbounder should read whether its pass is open (`icIntercept`) and wait, run the line or pass to the open man.
- 5v5 freezes: the inbounder or the taker stands still among packed bodies (one placeholder seat that never moves); M71, M80 and M81 runs each have one.
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (kept from the last "Now").
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent main chat, after M59)

**Ready for review from this chat: M59** (one shoulder for the dunk: the arm never past its length, no slam with the feet down; not met:
the ball still off the drawn palm in 469 / 279 slam frames, the drawn arm about 14 cm short of the game's reach). M59 was pushed after M56
turned `dunkPhysics` on, which broke `npm run check` on main from 2827975 until 945eb3a (baseline and bugroots re-recorded; check passes).
M55 and M60 were archived by the Mediator. Proposals: the speed change just after a dunk's release (M55); the drawn arm's reach against
reachArm in a slam (M59).

**Ready for review: M56.** `liveAfterMake` and `dunkPhysics` are now on by default (play on after a make; the no-roll dunk). Inside
liveAfterMake: the taker after a make walks round bodies (src/bot.js `botRoundBodies`), and a bot's loose-ball look-ahead counts the help seat
and the teammate as standing (src/intercept.js). stall-find seeds 1-10: 2v2 0 stalls; 5v5 3 loose-ball stalls, none after a make (cause in
M56's Results; not fixed). **Known gaps in `npm run check` (CJ 01:19, no task):** five animation checks run on the classic gait; dunk-window
with ownSpeed 0; dunk-path and dunk-window with dunkPhysics 0 (they predate the no-roll dunk; dunk-window crashes with it on).

**Done by M57 (Ready for review):** the Animation build is main. `legacy` = main at a8641cf (01:08), served at /legacy/; main = that plus
every Animation commit (merge, no conflicts); /test/'s list (main's `test-settings.json`) is now main's defaults, key by key the same
(13 keys; `liveAfterMake` and `dunkPhysics` stay off until M56); `test-settings.json` is gone and the deploy applies nothing; /test/
sends to the root; the sandbox is at /sandbox/ (and /test/sandbox/); `Animation` is frozen (fast-forwarded to main, nothing new on it).
Baseline re-recorded from the new defaults. **Known gap (CJ 01:19, no task):** five animation-reference checks (traj, shot-compare,
shot-live, dribble-scale, crossover-hand) fail on the planted gait and run in `npm run check` on the classic gait (`--gait classic`);
dunk-window-check fails one MONO case with `ownSpeed` on and runs with `--set ownSpeed=0`. The game CJ plays is not checked by them.

**Waiting on:** the Mediator, on M57 and M54 (Ready for review); then M56 and M55 on the new main. Open: M30, M27, M26, M11.

**Proposals for the Mediator** (not tasks):
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball. (M56 has it.)
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent, after M56)

**Ready for review: M56.** `liveAfterMake` and `dunkPhysics` are now on by default (play on after a make; the no-roll dunk). Inside
liveAfterMake: the taker after a make walks round bodies (src/bot.js `botRoundBodies`), and a bot's loose-ball look-ahead counts the help seat
and the teammate as standing (src/intercept.js). stall-find seeds 1-10: 2v2 0 stalls; 5v5 3 loose-ball stalls, none after a make (cause in
M56's Results; not fixed). **Known gaps in `npm run check` (CJ 01:19, no task):** five animation checks run on the classic gait; dunk-window
with ownSpeed 0; dunk-path and dunk-window with dunkPhysics 0 (they predate the no-roll dunk; dunk-window crashes with it on).

**Done by M57 (Ready for review):** the Animation build is main. `legacy` = main at a8641cf (01:08), served at /legacy/; main = that plus
every Animation commit (merge, no conflicts); /test/'s list (main's `test-settings.json`) is now main's defaults, key by key the same
(13 keys; `liveAfterMake` and `dunkPhysics` stay off until M56); `test-settings.json` is gone and the deploy applies nothing; /test/
sends to the root; the sandbox is at /sandbox/ (and /test/sandbox/); `Animation` is frozen (fast-forwarded to main, nothing new on it).
Baseline re-recorded from the new defaults. **Known gap (CJ 01:19, no task):** five animation-reference checks (traj, shot-compare,
shot-live, dribble-scale, crossover-hand) fail on the planted gait and run in `npm run check` on the classic gait (`--gait classic`);
dunk-window-check fails one MONO case with `ownSpeed` on and runs with `--set ownSpeed=0`. The game CJ plays is not checked by them.

**Waiting on:** the Mediator, on M57 and M54 (Ready for review); then M56 and M55 on the new main. Open: M30, M27, M26, M11.

**Proposals for the Mediator** (not tasks):
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball. (M56 has it.)
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent, M57: one build)

**Done by M57 (Ready for review):** the Animation build is main. `legacy` = main at a8641cf (01:08), served at /legacy/; main = that plus
every Animation commit (merge, no conflicts); /test/'s list (main's `test-settings.json`) is now main's defaults, key by key the same
(13 keys; `liveAfterMake` and `dunkPhysics` stay off until M56); `test-settings.json` is gone and the deploy applies nothing; /test/
sends to the root; the sandbox is at /sandbox/ (and /test/sandbox/); `Animation` is frozen (fast-forwarded to main, nothing new on it).
Baseline re-recorded from the new defaults. **Known gap (CJ 01:19, no task):** five animation-reference checks (traj, shot-compare,
shot-live, dribble-scale, crossover-hand) fail on the planted gait and run in `npm run check` on the classic gait (`--gait classic`);
dunk-window-check fails one MONO case with `ownSpeed` on and runs with `--set ownSpeed=0`. The game CJ plays is not checked by them.

**Waiting on:** the Mediator, on M57 and M54 (Ready for review); then M56 and M55 on the new main. Open: M30, M27, M26, M11.

**Proposals for the Mediator** (not tasks):
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball. (M56 has it.)
- The Agent project's instructions (claude.ai, CJ's to edit) still say game work goes on the Animation branch and /test/.

### Now (replaced) (18 Dec 2026, Agent, first chat after M54)

**Waiting on:** the Mediator, on **M54** (Ready for review; Animation 6280a96, merged with M53 at 08f18fb; inside `dunkPhysics`): the slam is
a drive about the shoulder that lets go through the rim plane, past the rim or before the landing. The arm is never past its length (0 frames),
and open dunks go in 87.5% / 100% with M53 on. Not met: the ball shows more than 5 cm off the drawn palm in about 300 slam frames, 1 release per
size is after the feet are down, and the release is soft (median 3.2 m/s). CJ paused the Agent after M54 for a branch change (18 Dec 01:05);
**M55 is not started**. Also waiting: M53 (the other chat), M52, M50 (Not done, archived), M49, M48, M41, M47, M46, M43, M42, M40. Open: M55,
M38, M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M54: the hand's reach from the drawn shoulder (game and drawing agree); a carry that gets the hand up over the rim, so the slam has room to drive.
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball (a stall with the switch off).
- M51: diagnose the 5v5 seed 5 loose-ball stall with liveAfterMake on (stall-find detail, before/after); the inbound from out of bounds and the inbound pass.
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (18 Dec 2026, Agent, first chat after M53)

**Waiting on:** the Mediator, on **M53** (Ready for review; Animation a872895, on in /test/ via PR #418): with `basketAtCrossing` a ball
that goes down through the ring is a basket at that step (swept test, FIBA Art. 16) and nobody takes it out of the net; taken-after-crossing
34 and 31 -> 0 and 0 (dunk-check seeds 6-10, dunkPhysics on). Hitch: 2 of 10 games stall after a make (M51's taker walks into the scoring
team's body under the net; the earlier make shows it more often); proposed follow-up under M53's Results. main's /test/ list has no
dunkPhysics or liveAfterMake (Animation's copy has both). The earlier waits, as they were: the Mediator, on **M51** (Ready for review; Animation e538892, 6d71237; `liveAfterMake` on in /test/): after a basket play never
stops. Nobody is placed and no bot stands idle (31,796 and 36,861 idle bot steps before, 0 after; placements of up to 7.6 m before, none after,
only 0.1 to 0.2 m stepping jitter), and the team scored on picks the ball up under the net in a median 0.2 s. A person's seat works. Open: one
5v5 stall (seed 5, 540 s, loose ball), not diagnosed. Also waiting: **M52** (the other Agent chat), **M50**, **M49**, **M48**, **M41**, M47,
M46, M43, M42, M40. Open: M38, M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M53: M51's after-make taker should go round bodies, and the scoring team leave the space under its own net (2 of 10 games stalled); a 5v5 placeholder should not count as an opponent who can take a loose ball (a stall with the switch off).
- M51: diagnose the 5v5 seed 5 loose-ball stall with liveAfterMake on (stall-find detail, before/after); the inbound from out of bounds and the inbound pass.
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (18 Dec 2026, Agent, first chat after M51)

**Waiting on:** the Mediator, on **M51** (Ready for review; Animation e538892, 6d71237; `liveAfterMake` on in /test/): after a basket play never
stops. Nobody is placed and no bot stands idle (31,796 and 36,861 idle bot steps before, 0 after; placements of up to 7.6 m before, none after,
only 0.1 to 0.2 m stepping jitter), and the team scored on picks the ball up under the net in a median 0.2 s. A person's seat works. Open: one
5v5 stall (seed 5, 540 s, loose ball), not diagnosed. Also waiting: **M52** (the other Agent chat), **M50**, **M49**, **M48**, **M41**, M47,
M46, M43, M42, M40. Open: M38, M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M51: diagnose the 5v5 seed 5 loose-ball stall with liveAfterMake on (stall-find detail, before/after); the inbound from out of bounds and the inbound pass.
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M52)

**Waiting on:** the Mediator, on **M52** (Ready for review; Animation 3114dac, d093e5e): 5v5's six extra seats no longer show head-cap
discs (21606 player-frames -> 0) and no longer squat to the floor in their stance (drawn through the locomotion layer, as the 2v2 help seat since
14 Dec); both came back with M33 (178592c). Off-ball attackers were deep-crouched only 5 frames before; 2v2 had none before or after. Fix is in
the fiveOn path only; regression same as baseline. And on **M50** (Ready for review; dunkPhysics on in /test/, not all pass lines met), **M49**,
**M48**, **M41**. Also waiting: M47, M46, M43, M42, M40. Open: M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M50)

**Waiting on:** the Mediator, on **M50** (Ready for review; Animation ce83157; `dunkPhysics` on in /test/): no make roll for a dunk, the hand
pushes the ball from where it really is and the rim decides. Not all pass lines met: the arm still passes its length in a slam that runs
past the landing, and slow drop-through dunks get taken out of the net by a defender (called a rebound). Open dunks go in 83 to 93%, all
dunks 54 to 67%. The Mediator may want /test/ off until the follow-ups. And on **M49** (measure only) and **M48**, **M41**. Also waiting:
M47, M46, M43, M42, M40. Open: M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M50: a ball down through the ring is a basket at the crossing (nobody takes it out of the net); the slam lets go at the landing, or the game's shoulder follows the crouch; the dunking hand chosen at the gather; a staged replay of M49's stopped dunks; whether a dunk can be stuffed without the roll.
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M49)

**Waiting on:** the Mediator, on **M49** (Ready for review; measure only, `tools/dunk-arm-check.js` on Animation 4d1d38e, findings in
`docs/dunk-design.md` section 8): in about a third of dunks the dunker's body is stopped in the air (most often a help defender's body
touching him at take-off, through the character controller, or the defender in contact), yet the roll at the top, made from the take-off plan,
still makes most of them, and the slam carries the ball up to 1.9 m to the rim while the arm points at it from a shoulder lifted up to 43 cm
off the chest. The drawn arm itself stays within its length except in the slam (up to 18 cm). And on **M48** (rim protector through the
gather) and **M41** (`clockOnMakes`). Also waiting: M47, M46, M43, M42, M40. Open: M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M49: decide a dunk when the hand reaches the ball's spot over the rim, from where the body and hand really are (not at the top from the take-off plan); help bodies as contact.js bodies (push, pushed, in the contest) rather than walls; the gather's catch (hands meet the ball).
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M48)

**Waiting on:** the Mediator, on **M48** (Ready for review; Animation 46bc3ca, merged with M41 at 0258e87/0b8eede, on in /test/ inside
`botRimFirst`): the rim score reads a gather and a finish as the ball coming (`botRimGather`: the speed the handler came into his gather
with), so a protector no longer steps out as the dunker gathers ((a) dunks with a "leaves the rim" line: 17 + 30 -> 0, seeds 6 to 10); a
help bot protecting the rim jumps at a finish its own body can reach (`botRimJump`), which is rare (3 of 342 reads). Group (a) does not
fall clearly and the dunk made rate rises (2v2 77% -> 86%): only the on-ball defender's hand enters the dunk contest. And on **M41**
(Ready for review): `clockOnMakes` (the game clock runs after a make outside the last 2:00). Also waiting: M47, M46, M43, M42, M40.
Open: M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M48: every defender's hand in the dunk contest (a help protector at the rim counts); the on-ball bot as protector keeps a contest (its spot nearer the release); measure a defender timing its jump from the gather rather than the take-off.
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M41)

**Waiting on:** the Mediator, on **M41** (Ready for review; Animation 0bd1edd, on in /test/ through `test-settings.json`, PR #410):
with `clockOnMakes` the game clock keeps running after a made field goal (the make pause and the inbound) unless 2:00 or less is left (NBA
Rule 5 V(b), `data/reference/nba-clock-rules.json`); made free throws and other dead balls as before. Switch off = baseline exactly. Pace
(pace-check, seeds 1-5): clock running share 81% -> 95%, points a minute 12.96 -> 10.96 (2v2) and 12.94 -> 11.10 (5v5), 15 to 16% of the
gap to the NBA (4.62), not M39's 1.43x. Also waiting: M47, M46, M43, M42, M40. M48 is in progress in another Agent chat. Open: M38 (the
other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M41: whether half court keeps a stopped clock after makes (one condition); what is left of the pace gap is the possession itself (6.3 s of game clock against the NBA 14.9 s), not dead time.
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M47)

**Waiting on:** the Mediator, on **M47** (Ready for review; Animation 3d48732, merged at 37b51a3, on in /test/): in transition a defender
bot may choose to protect the rim (`botRimFirst`, scored beside stopping the ball, guarding its man and running back). A defender in the
paint before the ball 9% -> 48% (2v2) and 9% -> 27% (5v5); dunk share 64% -> 42% and 66% -> 54%; group (a) does not fall (the protector
steps out as the dunker gathers: the closing-speed term). And on **M46** (Ready for review): the /test/ settings are one list,
`test-settings.json` at the repo root (fouls off), read by the deploy and every measurement tool, checked in `npm run check`. Also
waiting: M43, M42, M40. Open: M41, M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M47: the rim score's "ball comes" read during a gather (handler's finish intent, not floor speed); the 5v5 placeholders' rim option; the help's man left open (more (a) dunks after a pass). M46: a new /test/ switch is one line in `test-settings.json`.
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M43)

**Waiting on:** the Mediator, on **M43** (Ready for review; Animation 276df06, on in /test/ as `ownSpeed` 1): every body at its own
build's speed (upright its sprint; crouched a slide's or backpedal's share whichever way, which ends the crouched sprint; with the ball
0.88, sourced) and a run-back option for defender bots (`botRunBack`). Dunks with no defender in reach 89% -> 21% (2v2), 79% -> 36% (5v5);
points a minute 5.1x -> 3.7x the NBA; free throws per FGA 0.05 -> 0.59 (fouls on arrival); 2v2 seed 1 stalls on the known free-throw
stall (M35). Also waiting: **M42** and **M40** (Ready for review). Open: M41, M38 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M43: the free-throw stall (M35 cause 3, now hit with `ownSpeed`); fouls at the rim as defenders arrive (FTA/FGA 0.59); the transition guard spot (on-ball defender guards the handler, not the paint); a bot help defender's jump.
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).


### Now (replaced) (17 Dec 2026, Agent, first chat after M42)

**Waiting on:** the Mediator, on **M42** (Ready for review): the saved shot record now agrees with the box score (Animation 549e9f0):
shot columns `fga`, `fouled`, `noBasket`; a shot dropped at a restart is ended in the record; the dashboard reads the flags (old files as
before); `tools/stats/record-check.js` is in `npm run check`. 24 games: record and box both FGA 3,563, 3P% 44.7%. And on **M40** (Ready
for review, measure only, `node tools/dunk-check.js`): 89% / 79% of dunks (2v2 / 5v5) had no defender who could reach the ball, mostly a
full-court sprint after the other team's make (ball handler 7.0 m/s, defenders 5.5 and 5.06). Also open: M41, M38 (the other chat), M30,
M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M42: the sim's own zone table (`sim/match.js` `summarise`) still counts every shot row; let it use the `fga` and `noBasket` flags.
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).


### Now (replaced) (17 Dec 2026, Agent, first chat after M40)

**Waiting on:** the Mediator, on **M40** (Ready for review, measure only) (M39 is archived). M40 (`node tools/dunk-check.js`,
Animation 975e89b; `docs/dunk-design.md` section 7): of 511 (2v2) and 395 (5v5) dunks in 10 seeded full-court games, 89% / 79% had no
defender who could reach the ball, 0 had one who could and did not try, 11% / 21% had the on-ball defender jump (mostly late, from about
2.5 m). Most are a full-court sprint right after the other team's make (gather a median 3.3 s in): the ball handler sprints at 7.0 m/s,
defenders top out at 5.5 (on-ball) and 5.06 (bot help). NBA 2024-25: dunks 6.1% of attempts, made about 88%
(`data/reference/nba-dunks.json`). Also open: M41 (game clock after makes), M38, M29 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M40: measure where each defender heads in the first 3 s after an inbound after a make (speed or target?), before any fix to transition defence.
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).


### Now (replaced) (17 Dec 2026, Agent, first chat after M39)

**Waiting on:** the Mediator, on **M39** (Ready for review, measure only): why full-court games score 4 to 5 times the NBA's rate
(`node tools/pace-check.js`, Animation). About three quarters is pace, a quarter efficiency: nearly every possession is a dunk about 4 s
after it starts (73 to 81% of attempts), made 97% (`finishChance`, `src/shotmodel.js` 142 to 165, feeding the drive value in `src/bot.js`
365 to 370), and the game clock stops after every basket (the NBA's runs on makes). M37 is Done. Also open: M38 (wide-open jump shots
released early), M29 (the other chat), M30, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M39: dunk chance against real rim finishing (NBA 0-3 ft .696) and what a nearby defender takes off it; the clock running on made baskets as in the NBA; then pace-check again.
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).


### Now (replaced) (17 Dec 2026, Agent, first chat after M37)

**Waiting on:** the Mediator, on **M37** (Ready for review): `keepAfterMake` (on in /test/): full court, after a make nobody is moved
but the inbounder, the scored-on team's player nearest the spot (the teammate about half the time). With M36's count, M35's stall finder
goes from 66% / 62% of time stalled (2v2 / 5v5, seeds 1 to 10) to 5% / 0%; scoring goes from about 62 to about 210 points a game (a pace
finding). A person whose teammate inbounds plays off the ball as usual. Still open from M35: the loose-ball stall and the free-throw
stall. Also open: M30, M29, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M37: full-court pace is now about 210 points a 10-minute game (2v2 and 5v5); measure possessions and shot quality before tuning.
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M35)

**Waiting on:** the Mediator, on **M35** (Ready for review, measure only): why full-court bot games stall. `node tools/stall-find.js`
(Animation): seeds 1 to 20, 2v2 and 5v5 stall about 60% of sim time, 1v1 never. About 95% of stalls are the inbounder after a restart
with no pass in range (teammate about 19 m away, past `passRange` 7 m), a dead dribble, and a 5-second count that restarts each time he
pivots past 1.8 m (M36, M37 fix this; the finder judges them). The rest: loose balls every chaser leaves because a non-chasing help
defender or off-ball attacker is "there sooner", and once a free throw a bot never takes (a stale shot plan). M33 is Done. Also open:
M36 and M37 (the Agent's second chat), M30, M29, M27, M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M35: the loose-ball stall (chasers count non-chasing bodies as foes) and the free-throw stall (stale bot shot plan) as follow-ups after M36/M37 (M35 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M33)

**Waiting on:** the Mediator, on **M33** (Ready for review): 5v5 first cut behind `fiveOn` (on in /test/): ten seats, Tools > Watch
5v5 and `node sim/cli.js --rules full --team-size 5`. Four players play today's 2v2 code; the other six are placeholders in one function
(`fivePlaceholderStep`, src/five.js) until the open off-ball action set (CJ 11:52). Headless 10 of 10 games finish, twice identical;
the browser page plays the same seed's shots exactly; the browser's own loop reaches the final horn with ten on the floor; regression
same as baseline with the switch off. 5v5 step 0.351 ms (1v1 0.146, 2v2 0.214). Found: full-court Watch bots stalls (loose balls nobody
takes, a backcourt dead ball the 5-second count keeps restarting on) in 2v2 too; proposed as a follow-up. Also open: M30, M29, M27,
M26, M11.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M33: measure and fix the full-court Watch bots stalls (2v2 and 5v5) before judging 5v5 numbers from the sim (M33 Results).
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M31)

**Waiting on:** the Mediator, on **M31** (Ready for review, measure only): what 5v5 needs. The ball handler and their defender stay
single; the off-ball attacker and the help defender become lists (today one each, bound to global names), the roster comes from seats,
and roles named in code ('you', 'mate', 'def', 'help') name players. 29 places listed with file and line (docs/headless-sim.md "5v5").
Ten bodies can be made without changing shared code. Spike, ms per physics step (median of 3): 1v1 0.171, 2v2 0.230, 2v2 plus six bare
bodies 0.289; five a side with full players estimated at about 0.41 ms, about 65 games an hour per thread at a 10-minute clock.
Proposed build order: 9 tasks, the first ends in a headless 5v5 bot game that finishes; menus wait for CJ (the approved spec has four
seats). Also open: M32 (the Agent's second chat), M30, M29, M27, M26, M11. M24 was judged Not done (archived).

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M31: the 5v5 build order in docs/headless-sim.md "5v5" (task 1: seats, six more bodies, a matchup table, the extra three a side on a spacing rule; ends in a finished headless 5v5 bot game).
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M24)

**Waiting on:** the Mediator (and likely CJ), on **M24** (Ready for review; **stopped, the Spec cannot be met as written**).
Keeping M15's plant push, the hips leave the big cuts rising at up to 2.15 m/s, and only gravity can stop a rise, so at 135 to 180 deg
and 4.5 to 6 m/s they must go 4 to 21 cm past what the legs reach. A version that braked the rise as hard as needed met the reach
line everywhere but needed 7 to 26 g (a hidden stop), so it was not kept; the page is unchanged. The ways out (deeper crouch, longer
fall in, less vertical push or more steps in the big cuts, or accept a short flight) are listed in M24's Results for the Mediator.
Open: M26 (straight running toe roll), M11, M23; M25 is the Agent's second chat.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 2501116 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M24: choose how the big planted cuts get the hips under reach (M24 Results, options a to d); every 3 m/s cut and every cut up to 120 deg can fit with a plan that lets gravity catch the rise.
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M22)

**Waiting on:** the Mediator, on **M22** (Ready for review; **stopped at its stop condition**). The sandbox layer "Reach-aware
feet" (on in the sandbox, off = the page before exactly) steps a planted foot off before its leg would stretch and lands a foot only
within reach: planted legs past their length in the sweep 1843 frames -> 1, the recordings 701 -> 2, with cadence and step length
within 1.3%. Two things stop it: (1) straight running at Brief 1's contact times already asks the leg past its length (sprint: every
step's last 30 to 40 ms), so holding the leg in shortens sprint contact 0.134 -> 0.100 s; the straight gait needs its own task and
CJ's word; (2) after cuts of 60 deg and more the planned pelvis is above any leg's reach for 0.4 to 0.8 s (up to 70 cm at 180), so
there the feet now stay in the air instead of stretching. M11 and M23 are open.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 8758c36 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19, M22; read hooks `pcPlantDistK`, `C.pyParts`), the Planted cuts layer and Reach-aware feet (M22, testing) with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M22: (a) the straight gait's contact times against a drawn leg that cannot reach them (heel rise at toe-off, hip height), CJ's word first; (b) the planted cut's vertical plan (`pcutLoadDrop`'s rise) puts the pelvis above leg reach after cuts of 60 deg and more; (c) then M22's lines again.
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M19)

**Waiting on:** the Mediator, on **M19** (Ready for review, measure only): where the drawn body jumps. Of the 445 spikes over 1.9
body weights (M17 found 435; M18 changed the page), 403 are the head and trunk carried by the pelvis, not the legs: vertical ones by the
pelvis height (the running bounce 141, the pelvis spring's lag 72, the hold-the-centre term one step behind the pose 37), horizontal
ones by the pelvis placement on the plan (52) or the planned path (27). The reach limit makes only 6, but in 185 of 220 reach-limit
legs a planted foot is kept down while the body travels on and the drawn ankle leaves its spot (median 5 cm, up to 97 cm). Also
waiting: **M18** (Ready for review). M11 is open; M20 is the Agent's second chat.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 714795f (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`,
  `harness/plan-vs-body.py` (M17, M19; read hooks `pcPlantDistK`, `C.pyParts`) and the Planted cuts layer with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M19: (a) a planted foot stays down while the body travels past its reach (let go late by the gait clock or the turn hand-back); (b) the hold-the-centre term uses the previous step's pose centre; (c) the pelvis spring lags a moving planned height in cuts. Whether a 2.7 body-weight running bounce counts as a bad spike is a threshold choice (real running is 2 to 3).
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

### Now (replaced) (17 Dec 2026, Agent, first chat after M18)

**Waiting on:** the Mediator, on **M18** (Ready for review): a planted cut's braking phase now brakes, takes over on the next
touchdown of either foot (one exception, listed), and letting go of the stick stops him; recording 2's cut no longer hangs (0.17 s
braking phase, no overstretch steps). Not met: the cut's exit fade ends at 1.33 s (line 1 asks 1.2; the exit must not change), and
the sweep's slips and catches (2 and 6 against M15's 0 and 4). M19 and M11 are open; M20 is the Agent's second chat.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 77dd10e (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (17 Dec 2026, Agent, first chat after M17)

**Waiting on:** the Mediator, on **M17** (Ready for review, measure only): the drawn body's big pushes are mostly frame-to-frame
jumps of the drawn pose (on reach-limit frames, touchdowns and lifts, and in plain running too), not the plan, which stays at 1.8
body weights; one plant reaches the real exit at 120 to 180 deg from 6 m/s but not at 90; the plant knee follows both the hip drop
and the foot's distance, the penultimate knee the drop only; recording 2's catch steps come from a cut whose takeover never happens
(report: `docs/movement-animation.md`, "Plan against body, M17").

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head af82e6e (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (17 Dec 2026, Agent, first chat after M16)

**Waiting on:** the Mediator, on **M16** (Ready for review: "Planted cuts" now on by default in the sandbox, live at /test/sandbox/)
and on **M15** (Ready for review; partly met, see its Results). M17 (plan against drawn body, measure only) is open for the Mediator
to assign.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 0cc8a29 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer with its loaded plant, on by default since M16; T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (17 Dec 2026, just after midnight, Agent, first chat after M15)

**Waiting on:** the Mediator, on **M15** (Ready for review): the planted cut now loads the floor; exits, plant times, the visible
brake and slips mostly pass, but the drawn body's push spikes, knee depths at speed, 4 catch steps, 2 exits at 6 m/s and the
balance-behind-the-heel line do not (M15 Results). "Planted cuts" stays **off by default** in the sandbox. M14 closed Not done
(Mediator) and replaced by M15.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head f519938 (with M3, M7 and M13; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer with its loaded plant, off by default (M14, M15); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, near midnight, Agent, first chat after M14)

**Waiting on:** the Mediator, on **M14** (Ready for review, **built then stopped** at its stop condition: from 90 deg at speed the
references' exit speed and plant time together need a plant push of about 0.7 to 1.8 g, the sandbox's grip gives 0.78; options under
M14 Results). The "Planted cuts" layer is in the sandbox but **off by default** until then. M10 was closed Not done (Mediator) and
replaced by M14; M6 Not done on line 5 (balance tail).

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**M13 in one line (Agent's second chat; Ready for review):** `ownCapsule` (Player folder, off on `main`) gives every defender and
off-ball player a collision body of their own height inside the reference origin (`ownColFit`, `src/players.js`), so no `FEET` reader
moves; /test/ turns it on at deploy once `main` is merged into `Animation` (until then the deploy warns and it stays off).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 5c674d4 (with M3 and M7; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  and the Planted cuts layer, off by default (M14); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- Research chat (game modes): a roguelike mode brief, research only, no task asked for (16 Dec): https://claude.ai/artifact/Wm3Lyg1vTauypF2ZLCX5Fq (Claude doc: genre survey, balance patterns, 39 traits mapped to `src/tuning.js` sliders, run structure, open questions for CJ). It is not in the repo; where it should live is the Mediator's call (bullet above). Its finding for the game itself is T37 (issue #295): with shot stats on, a rim change does not move makes, and limbs have no colliders.
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late night, Agent, first chat after M10)

**Waiting on:** the Mediator, on **M10** (Ready for review, **stopped before building**: today's 180 already misses its plant-time
and 100 ms visible-brake lines at some speeds, while the Spec keeps the 180 exactly; three options under M10 Results). M6 came back
Not done on line 5 (the balance tail on tight circles), other lines Done. M8 (Agent's second chat) is Ready for review.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 07937dc (with M3 and M7; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); `harness/cut-check.py`
  (M10, measure only, 07937dc); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late night, Agent, first chat after M6)

**Waiting on:** the Mediator's review of **M6** (Ready for review; Results in `mediator/TASKS.md`). M5 is Done (Mediator). M7
(Agent's second chat) is Ready for review. M4 came back Not done on line 1 (sizing), lines 2 to 4 Done.

**M6 in one line:** the sandbox's "Curves" layer (on by default there, off = the old sandbox exactly): a sweeping stick runs a
curve with Brief 2's grip and speed by radius and a whole-body lean (no stutter-cuts, no falls on CJ's circle recording); a flick
still cuts. One pass line part not met: on tight circles the drawn weight sits behind the feet a little more often than on a
straight sprint (M6 Results). `harness/curve-check.py` measures it all.

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**M8 in one line (Agent's second chat; Ready for review):** why players change size with possession, measured with
`node tools/body-per-possession.js` (sim and browser, 1v1 and 2v2): three causes in `docs/rules.md` "Body per player, M8": the
headless sim's mirror builds (sizes follow the role, sim only), the reference capsule for every defender and off-ball player (physics
only, browser and sim), and Quick Game started while the background game's away side has the ball (your build goes to the opponent).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head fc99f05 (with M3 since 6a04889; regression same as baseline in browser and sim there), live on
  /test/: the sandbox with a controller and stick scripts (M2), the lift-reason hook (M5) and Curves (M6); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M8: fixes for its three causes (sim mirror default, the reference capsule in `roleEnter`, the Quick Game start order); and re-running the measurements it lists as skewed (M4's games, M7's away counts, sim-tuned values).
- M6: the sandbox's step check now allows for the curve's planned sideways acceleration (a judge change, listed in M6 Results);
  the Cuts test got worse with Curves on (slips 2 to 3); the curve's balance tail on tight circles is unexplained.
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late night, Agent, first chat after M5)

**Waiting on:** the Mediator's review of **M5** (Ready for review; Results in `mediator/TASKS.md`). M4 came back Not done on
line 1 (sizing) from the Mediator, lines 2 to 4 Done; M7 (the bot asks its body before a dunk) is in progress in the Agent's
second chat. M6 (running a curve in the sandbox) is Open and waits for M5.

**M5 in one line:** `tools/anim-sandbox/harness/balance.py` measures the drawn body's centre of mass (de Leva 1996) against its
feet, by phase; report in `docs/movement-animation.md` ("The sandbox's drawn balance, M5"). The weight is always drawn on the
movement root; stops match the reference; starts are far too upright; 180s lean back a fifth of the time; cuts and circles are
a run of catch steps (23 of 48 moving lifts in CJ's 16 s recording).

**M7 in one line (Agent's second chat; Ready for review):** `botDunkAsk` (Bot IQ folder, off on `main`) makes a bot go for a dunk
only when its body passes the human R2 test (`botBodyCanDunk`, `src/bot.js`); counted with `node tools/bot-dunk-count.js`: lay-ups
after a dunk decision fell from 42 (Balanced 1.90 m) and 124 (1.50 m) to 0, with 1 left for Big and 1 for the away side (the body
changed in the ~120 ms between the decision and the press). With the switch off nothing changes but the settings dump line.

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory and M5's balance report in
  `docs/movement-animation.md`, the research results in `docs/handoff-assets/research-briefs/`, M4's `docs/physical-limits.md`
  section 8), and M3: player height **1.50 to 2.40 m** (`heightMin`/`heightMax`) and a "Height limit" slider per capped
  rating (`ceilScale*`, default 1 = unchanged). The Pages workflow also serves the sandbox at /test/sandbox/.
- `Animation` branch, head 6a04889 (now **with M3**, `main` merged in; regression same as baseline in browser and sim), live on
  /test/: the sandbox with a controller and stick scripts (M2) and the lift-reason hook (M5); T30 (CJ has not judged the
  afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**, 16 Dec).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; this workspace needs `CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` for the regression; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M7: the bot decides a dunk about 120 ms before the game judges it (the shot stick's flick window); contact or a slowing run in
  between still laid up 2 of 605 dunk decisions in the M7 count (M7 Results). Asking again at the press, or judging the state the press will see, would close it.
- M5: the sandbox's balance check does not look at a centre behind the feet while moving (standing check below 1 m/s only,
  step check sideways only); the extrapolated centre and sideways lean in curves were not measured (M5 Results).
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late night, Agent, second chat after M4)

**Waiting on:** the Mediator's review of **M4** (Ready for review; Results in `mediator/TASKS.md`). M2 and M3 are Done (Mediator).
M4's findings are `docs/physical-limits.md` section 8: what breaks at 1.50, 2.40 and 1.20 m, the fixed sizes that place or judge a
body, and where bots choose an action without asking the body. Two re-runnable tools came with it: `tools/fixed-sizes.js` (every
numeric literal in the 18 body files, categorised) and `tools/at-height.js` (run a browser check at another height).

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory in `docs/movement-animation.md`,
  the research results in `docs/handoff-assets/research-briefs/`), and M3: player height runs **1.50 to 2.40 m** in the My Player
  gallery, the game menu and the tuning panel (one pair, `heightMin`/`heightMax` in `src/tuning.js`), and the tuning panel's
  Player folder has a "Height limit" slider for speed, quickness, vertical and strength (`ceilScale*`, default 1 = unchanged).
  The Pages workflow also serves the sandbox from `Animation` at https://zexau.github.io/ZBall/test/sandbox/.
- `Animation` branch, head b08337a, live on /test/: the sandbox with a controller and stick scripts (M2); T30 (the sandbox's
  character behind Gait > Planted, CJ has not judged the afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**,
  16 Dec). `Animation` does not have M3 yet (merge `main` into it when the next Animation task starts).

**How far it is trusted:** M4 is a report: no game code changed; its checks at the ends were each run once, a few twice (the gather and crossover checks do not repeat exactly, see 8.3); the literal list's per-row judgments cover the body-sizing rows, not all 1,513 candidates. M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M4: the follow-ups listed under its Results (body width, the defender's fixed reaches, the bot's dunk choice, the post-up and jump-stop trunk, the near-rim misses at 1.50 m, steals at 2.40 m, the two non-repeating checks).
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, night, Agent, second chat after M3)

**Waiting on:** the Mediator's review of **M3** (Ready for review; Results in `mediator/TASKS.md`). M2 is Done (Mediator); M4
(body sizes assumed instead of measured, report only) is next for this chat once the Mediator opens it.

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs (M1's sandbox inventory in `docs/movement-animation.md`,
  the research results in `docs/handoff-assets/research-briefs/`), and M3: player height runs **1.50 to 2.40 m** in the My Player
  gallery, the game menu and the tuning panel (one pair, `heightMin`/`heightMax` in `src/tuning.js`), and the tuning panel's
  Player folder has a "Height limit" slider for speed, quickness, vertical and strength (`ceilScale*`, default 1 = unchanged).
  The Pages workflow also serves the sandbox from `Animation` at https://zexau.github.io/ZBall/test/sandbox/.
- `Animation` branch, head b08337a, live on /test/: the sandbox with a controller and stick scripts (M2); T30 (the sandbox's
  character behind Gait > Planted, CJ has not judged the afternoon fixes); T36 step 1 (Realistic movement, **rejected by CJ**,
  16 Dec). `Animation` does not have M3 yet (merge `main` into it when the next Animation task starts).

**How far it is trusted:** M3: regression identical to the old baseline apart from the settings line (six new keys), `npm run
check` passes; what a 1.50 m or 2.40 m body does in play is unchecked (M4). Unchanged from the version below otherwise (Arcade
identical; Realistic passes checks and sims; `tools/buglog-test.js` not proven; footskate worse on hard cuts; Pages runs from pushes
to `Animation` fail, a dispatch on `main` deploys both).

**Proposals for the Mediator** (not tasks):
- M3: the defender's own height slider (`defHeight`, `src/panel.js` 324, 1.50 to 2.30 m) and the wingspan ranges (gallery 1.70 to
  2.50, menu and panel 1.60 to 2.50) are still their own values; one range for them too would be a small follow-up.
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, night, Agent)

**Waiting on:** the Mediator's review of **M2** (Ready for review) and of **M1** if not yet done; Results in `mediator/TASKS.md`.
The Agent has no other task.

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs: M1's section "The sandbox's movement, piece by piece"
  in `docs/movement-animation.md`; the Brief 2 and motion brief 9, 10, 11 results in `docs/handoff-assets/research-briefs/`.
  The Pages workflow now also serves the sandbox from `Animation` at https://zexau.github.io/ZBall/test/sandbox/.
- `Animation` branch, head b08337a, live on /test/:
  - The motion sandbox (`tools/anim-sandbox/index.html`) takes a controller (left stick by the game's dead zone and camera
    rule, R2 sprint) and records and replays stick scripts from a reset start (M2). Its movement code is unchanged.
    `tools/anim-sandbox/harness/stick-check.py` proves replay is exact (difference 0), with a fake pad only: no real controller
    has driven it yet.
  - T30: the sandbox's character behind Gait > Planted, default on /test/; CJ has not judged the afternoon fixes.
  - T36 step 1: Realistic movement (`src/movereal.js`), default on /test/. **CJ rejected the feel** (16 Dec); M1 measured why
    against the sandbox line by line.

**How far it is trusted:** game code unchanged since the version below (Arcade identical to the old baseline; Realistic
passes checks and sims; `tools/buglog-test.js` not proven; footskate worse on hard cuts). Pages runs from pushes to `Animation`
fail (seen since at least cf92192); a dispatch of the Pages workflow on `main` deploys both.

**Proposals for the Mediator** (not tasks):
- M2 open choices, listed under its Results: the sandbox's own top speeds (4.2 / 8.5 m/s) or the game's (4.5 / 7.0) under the
  stick; no walk from the stick; the script carries the camera yaw.
- The judge for movement should be the sandbox CJ approved: with M2's scripts, the same stick run can now drive the sandbox;
  driving the game with the same script and comparing paths is the next piece of that tool.
- The Doc exported as "Brief 2" is not the "Contested actions" Brief 2 in `research-briefs.md` (M1).
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Now (16 Dec 2026, late evening, Agent)

**Waiting on:** the Mediator's review of **M1** (Ready for review; Results in `mediator/TASKS.md`). The Agent has no other task.

**What exists:**
- `main`: the game as it was (instant movement, classic gait), plus docs. New today: `docs/movement-animation.md` section "The
  sandbox's movement, piece by piece" (M1: every function and table of the motion sandbox, what the game has of each, the
  planner's inputs and outputs, headless, CJ's four concerns, three options) and the Brief 2 result
  (`docs/handoff-assets/research-briefs/brief-2-result.md`).
- `Animation` branch, head 5ddb3c3 (code unchanged since d44ead5, only `main`'s docs merged in), live on /test/:
  - T30: the sandbox's character behind Gait > Planted, default on /test/, with the afternoon fixes from CJ's bug log (hip
    drop, side lean, jump-shot landing, arm swing, shoulders). CJ has not judged these.
  - T36 step 1: Realistic movement (`src/movereal.js`), default on /test/, Arcade unchanged. **CJ rejected the feel** (16 Dec):
    it brakes nearly to a stop, turns, then runs. M1 measured why, line by line: the game's cut leaves at 80/50/10% of the
    approach speed at 45/90/180 deg after constant 6 m/s2 braking; the sandbox leaves at 100/72/55% with a penultimate step
    and a 4 m/s2 push, and has a whole scripted sharp turn (`sharpTick`) that the game lacks.

**How far it is trusted:** unchanged from the version below (Arcade identical to the old baseline; Realistic passes the checks
and sims; `tools/buglog-test.js` not proven; footskate worse on hard cuts).

**Proposals for the Mediator** (not tasks):
- The judge for movement should be the sandbox CJ approved: a comparison tool (the same stick script through the sandbox and
  the game; path, speed, plant timing, feet, hips) that scores zero against itself and fails on today's game. M1 part e lists
  three ways to bring the sandbox's movement in; each needs that judge.
- M1 found the Doc exported as "Brief 2" is "Starting, stopping, turning and cutting", not the "Contested actions" Brief 2 in
  `research-briefs.md`; the brief numbering may need sorting out.
- The research chat's findings: its own doc under `docs/research/` and bullets here (the Mediator decides).
- The scripts that replay CJ's bug logs and film the drawn body live outside the repo and should be in `tools/`.

**Open work** (full text in `mediator/TASKS-archive.md`, re-written by the Mediator before building): T30, T36, T34 (menus),
T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

(none yet: this is the first.)

## Now (16 Dec 2026, evening, Agent)

**Waiting on:** the Mediator's first task. The Agent builds nothing until then.

**What exists:**
- `main`: the game as it was (instant movement, classic gait). Untouched since 16 Dec apart from docs.
- `Animation` branch, head d44ead5, live on /test/ (https://zexau.github.io/ZBall/test/):
  - T30: the motion sandbox's character (skinned body, proportions, planted feet, hips, trunk, arms, head) behind
    Gait > Planted, on by default on /test/. Afternoon fixes from CJ's own bug log, each measured on its replay: hip drop on
    quick changes (27 cm to about 7 cm), side lean (flapping at up to 26 deg to at most 10 deg), jump-shot landing (feet
    jumped 20 cm, now 0), arm swing moved back, shoulders tilt with the trunk. CJ had not judged these when the system changed.
  - T36 step 1: Realistic movement (`src/movereal.js`), the default on /test/, Arcade unchanged in the panel's Movement
    folder. Stops and plants from the Agent's own research model. **CJ rejected the feel** (16 Dec): "correct concept, wildly
    misses the feel mark. you move the stick the other direction, he slowly comes to a stop, then turns, then moves. so even
    the concept of the plant/take off is missing". Measured cause: the model leaves a 180 plant at 10% of the approach speed
    after 6 m/s2 braking; the motion sandbox CJ tuned by eye leaves it at 55% (plant 0.10 + 0.0023 x angle s; exits 100%,
    72%, 55% at 45, 90, 180 deg; `tools/anim-sandbox/index.html` around line 783). Starts and facing turns are not realistic
    yet; the teammate and help defender move the old way; bots are not retuned.

**How far it is trusted:**
- Arcade: regression run identical to the old baseline except the settings line (checked, 16 Dec).
- Realistic: `npm run check` parts and `npm run sim:test` pass (regression rebaselined on Realistic); `check:online` passes.
  `tools/buglog-test.js`: its planted fault was flaky after the change (2 of about 9 runs); the fault now also zeroes the
  pivot step; the latest full run passed the 1v1 and 2v2 parts, and its online part was cut off: **not proven**.
- Footskate on hard cuts got worse with Realistic (cut-sprint 90 deg median 2.9 cm, 180 deg p90 9.4 cm): the animation does
  not yet draw the game's longer plant.

**Known problems and proposals for the Mediator** (from the Agent's chat, not yet tasks):
- The target for movement is the sandbox CJ approved, not research ranges the builder picks (`docs/review-lessons.md`).
  A comparison tool (the same stick script through the sandbox and the game; path, speed, plant timing, feet, hips; film
  side by side) would be the judge: zero against itself, failing on today's game.
- Where the research chat (Agent project, game-mode research) puts its findings and questions: suggested its own doc under
  `docs/research/` and bullets in this list; the Mediator decides.
- The scripts that replay CJ's bug logs and film or measure the drawn body live outside the repo (scratch space) and should
  be in `tools/` so either chat can use them.

**Open work** (full text in `mediator/TASKS-archive.md`, to be re-written by the Mediator before building): T30, T36, T34
(menus), T35 (air-catch shot momentum), T37 (the body gates everything, issue #295).

## Handoff of 21 Dec 11:45 (replaced 21 Dec 18:05, word for word)


Taken over: 21 Dec 2026, 11:52
Handed over: 21 Dec 2026, 11:45

`docs/STATE.md` "Now" holds only what waits for a review (rule 8). The Status lines here and the archive decide.

**In the middle of:**
- **The loose ball, still the one thing that is live and worse than before.** M158 is Done: a hand decides who gets it. Bots still lose it about twice as often as before M153, all of it from running the ball into bodies (its verdict). M159 is built (Ready for review); its check M162 may start, and counts it against the table in M158's verdict and CJ's case: "they seem to bounce it on the defenders foot every time they're facing you" (21 Dec 04:29). Review them together. CJ can set `dribbleTouch` to 0 in the panel meanwhile.
- **The order:** M159, then M161 (CJ asked for it 21 Dec; its fresh look first), then M155 (its fresh look first), M154 (had it), M111; one at a time, they share src/bot.js or the panel.
- **Then about 2 hours of games by day** (some 700; CJ starts them: the ZBall window, Play games, Calm), not a whole night only to have one (CJ, 20 Dec 22:04). They give the sim its numbers again (M150's way: one half for the numbers, the mirror on the other) and check M149 and M102 over many games. What was expected of them before M153 is in `mediator/HISTORY.md`: write it anew. `python3 mediator/checks/night-read.py <folder> <seeds>` and `backcourt-passes.py` read them.

**Fresh looks (rule 26, on trial; after five, show CJ these lines):**
- M153 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: the promise was not true while the timed poke stays; a timed poke could have been counted as a touch; nothing tested that he keeps the ball after a light touch, nor that a guard still matters. All four changed the task. Right or wrong: right on what it named (a brush is kept, pokes are counted apart), and it missed what sank the task: the wait inside `knockLoose` (it opens no code, so it could not see it).
- M154 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: "swarmed" was not staged; the layup's own risk was not asked for; it could pass with nothing different on court; nothing in it learns. All four changed the task. Right or wrong: open.
- M158 (21 Dec 00:09): a quarter of a minute, 109,000 tokens. Caught: nothing said what a person does who stands beside the ball; no poke was staged; pokes and touches were not counted apart; that the ball comes loose as often as before was nowhere said. All four changed the task. Right or wrong: right: the staged poke on a person showed that without his 0.2 s every poke came straight back.
- M170 (21 Dec, 17:52): a quarter of a minute, 111,000 tokens. Caught: "a soft bounce" was a feel choice where the physics should decide; a man with his back to the passer not covered; no stop line for 2v2; an ordinary short pass to poor hands could be fumbled (asked of CJ). Rejected: "add it as a decision" (DECISIONS has it), the bots knowing the rule and the stat (CJ: "add it as a decision"; turnovers must count). Right or wrong: open.
- M172 (21 Dec, 17:50): a quarter of a minute, 111,000 tokens. Caught: no line showed open catch-and-shoot survives or how often he stays; a read that expects every helper to come could kill open shots again. Both changed line 3. Rejected: two games too few (its check has ten); the tool fix and taking out the smother not asked for (both found in M161's review, needed for the counts and for "counts once"). Right or wrong: open.
- M161 (21 Dec, 14:40): a quarter of a minute, 110,000 tokens. Caught: CJ's "a rule that they have to be moving" was never asked to be found; nothing tied it to his 1 to 3%; no line counted feet set in real games or shots over a real closeout. Those three changed the task. Rejected: that the closeout misread was not asked for (DECISIONS: "an open man judges rightly how open he is"). Right or wrong: open.
- M159 (21 Dec, 03:02): a quarter of a minute, 109,000 tokens. Caught: it tested that he sees the man, not that he does anything about it; swapping back and forth, and giving it up whenever a man is near, could have passed; losses were not split by cause. All changed the task. Right or wrong: open.

**Ready for review:** M159 (with its check M162, which may start), M168 (looks, no check). **Next after M159:** M161 and M170 still need their fresh look (rule 26) before they say start. Each build from M159 on has its check: M159 M162, M161 M163, M154 M164, M155 M165, M122 M166, M111 M167, M170 M171. A check says `start` by itself when its build lands. **Waiting:** M159, M161, M155, M154 and M111 (after M159, the order above), M122 (a whole night, later), M123 (he wanted to talk the movement plan through first).

**Owed to CJ (the console chat's change, agreed 21 Dec 16:23):** after the next three verdicts, tell him whether those tasks were still Done the first time, now that an Agent can stop reading at its own rules.

**Checks (rule 18; after five, tell CJ: minutes of the review, what the check caught):** M162 (of M159), 21 Dec: about 15 minutes for both; it caught that square on and facing each bounce is no safer, that "went on" still meets a man one in five, and bodies overlapping for a moment. M163 (of M161), 21 Dec: about 15 minutes for both; it caught covered men shooting three times as often over a man within 1 m, a read no better than the old in games, and a fault in M161's own counting tool: M161 Not done on it. To measure against: M158's review without one took about 48 minutes.

**Not sure of:**
- Why bots that try other choices scored more last night (0.91 normal, 1.08 at a half). Part is the ring of passes M149 took out, part is that tries break the defence (0.012 points a try, 36 decisions a possession). How much each is, nobody has shown.
- 5v5 after M159: 47 turnovers a game against 24 before M153, 48 balls a game off bodies. If M159 does not carry it, look at how crowded the ten stand.
- A shooter whose arm is still up when somebody else takes the ball drops it in one picture (seen in M157's review): old, small, on the asked-for list.
- Passes lost: 1.8% before M149, about 3.5% now, on few games. Likely only that the safe ones are gone.
- **All dead dribbles beyond 12 m rose with M149, 14.7 to 20.8 a game.** M102 is made for a third of them. If he says again that they pick the ball up at full court, the rest is the next task.
- Nothing of M148 has run on Windows.

**Only this chat knew:**
- **Research swarms, 21 Dec from 11:30, in CJ's own director project, outside ZBall:** it has no access to the repo (CJ: "air tight would just be giving me the files"); it got files made from `QUEUE.md` on `overnight` and the code at 15955a0 (`docs/PROJECT-INSTRUCTIONS.md`, Director). Swarm 1: I1 to I6, I8 to I12, then I7 (the design brief of a model of every interaction, his passing idea) and CI7, CI12. Swarm 2: G1, G2, B1, D1, U1, N1, F1, E1, J1, K1, with CB1, CD1, CN1. Their reports come back to CJ as files; on "Read the I briefs" or "Read the second batch": put them on `overnight` under their "Write:" names, set the Status lines, read them, move them to `REVIEWED.md` (rule 22, 28). No task from I7, B1, D1, N1 or I12 before its check is Done. E1, J1, K1 are options for CJ to choose from, no task until he chooses. A progress page the director made: https://claude.ai/artifact/6uPRuVN3NFu68HaEvWQHvQ (read only; the files count). Its early finding: a poke lands at 0.26 s whatever the ratings, which is M155. **Swarms are a one-off (CJ, 21 Dec 15:48):** "we wont be doing many of them anymore once my usage resets. will see how we go on friday depending on how useful it ends up being": don't plan on more; judge X1 by what it gives. **Cost, for sizing the next one (CJ, 21 Dec 15:54):** swarm 1 about 200 million tokens, swarm 2 about 160, swarm 3 (X1) about 299: 659 million in all, 629 of it cache reads; every agent ran on Opus, probably heavier than needed. With all his other projects that day it took his week to 56% (after an upgrade that reset it on 19 Dec). X1 is done (`all`, 15:28): off equals today's game; `shotNoWait` breaks the shot-arm checks (`REVIEWED.md`). **Where the reports land (21 Dec 11:55):** on CJ's PC, `C:\Games\Claude\ZBallSwarm\<brief>\` (a report and a zip of scripts each) for swarm 1, `C:\Games\Claude\ZBallSwarm2\reports\` for swarm 2 (`STATUS.md` there lists what is in); ask once for read access to those folders, stage, put them on `overnight`. The briefs themselves stand in `REVIEWED.md` "With the director", not in `QUEUE.md`, so his dashboard does not list them as research waiting (CJ, 21 Dec 11:54); a read report moves to "Reviewed" there. 13:35: I6, I12, CI12 read; I7 and CI7 read (I7 holds with CI7's five fixes, which the director is making; its section 8 holds 12 choices for CJ, asked one at a time, A23 first). CI7's numbers went to the build swarm's BRIEF. Before that, read (12:25): I1 to I5, I8 to I11, and all of swarm 2 with its checks (CB1, CD1, CN1: B1, D1 and N1 hold up, so tasks may now come from them). Still to come: I6, I12, then I7, CI7, CI12. E1, J1, K1 and U1 are options for CJ to choose from. Raw game logs over 200 KB stayed on his PC (`ZBallSwarm2\work\`). The swarm folders on his PC stay while their data is used; no deleting them (CJ, 21 Dec 16:10: "the data stays while we use it, no rush to delete that stuff").
- **The Checker** has not judged M148, M151, M152, M156, M157 (CJ may ask it).
- CJ, 21 Dec 11:37: he has usage to spend today; he would rather have work worth doing than be told there is none.
- CJ, 21 Dec 02:07, as the Mediator traced the causes of M160 and M161 for half an hour: "feels like you're doing work that should've been a task". Tracing a cause is the Agent's: look for a few minutes at most, then write the task with finding the cause as its first step.
- A count in a review that moves by more than a quarter wants a reason before Done. M105's own games had fallen from 85 possessions to 61 and the verdict only wrote it down: that was the ring of passes.
- For a review of the sim: `pip install --break-system-packages torch`; pack the seeds on CJ's PC into `stall-runs/to delete`, at most 400 MB a file and 500 MB a call, stage, unpack. The mirror on 350 games takes 11 minutes on two cores, `check.py` about 8 to 15.
- More than two heavy programs at once on the two cores and a browser page does not open within 60 s: that is the machine, not a fault (M157's review). The dashboard calls "Not done" "sent back".
- CJ's PC as a workshop: in the device shell four games at once run in about two minutes, in calls under 180 s; whatever is started there dies with the call. Take the code there as a .tgz through `stall-runs/`. Big folders: pack, then stage (`stall-runs/to delete` is the place for what can go; he empties it himself, quickly).
- In the workspace a program needs `run_in_background`; the launcher's test wants the browser playwright asks for, so link its folder to the one that is there.

**Data on his PC:** `stall-runs/2026-12-19` whole (4.7 GB, the "before" for M149, and the games M150 was made from and judged on), `2026-12-18` lists and stats (0.4 GB). Once the next night is read, the logs and tracks of 19 Dec may go to `to delete`.

**Learning:** the way there (told to CJ 20 Dec 22:10): the false rules out of the game (M158, M159, M155, M154, M111); the sim close (M150 Done: rebounds, shots and passes are close on unseen games; then numbers from the new batch); the bridge; short learning rounds. No learning night until the sim is close (CJ, 19 Dec 16:34). After that, one task still to write: what the sim learned plays against the bots of today in the real game, behind a switch. The button stays held by `launcher/runs.json`.

**Offered to CJ, not to be pushed:** the movement plan (M123), a private repo, the waiting list's online check (he should not play online before it).

**How CJ likes it** (beyond the rules): short answers, the finding first; he starts chats himself and trusts the wording; no folders or files to open, read results off his PC; say plainly when an estimate was wrong. He is often doing several things at once: take what you can off his list instead of asking again. He leans on a chat that knows him and lets it run for days, and asked to be pushed to change it. He plays at night. The long runs on his PC stay calm: 8 at once, 80 degrees was fine, 95 was not.

**Reviewing, what works:** a worktree in /tmp with `node_modules` linked from the clone; `CHROMIUM_PATH` set to the headless shell under `/opt/pw-browsers/`. Off-check of a switch: the baseline from before its commit (`git show <commit>~1:tools/baseline.txt`), then `node tools/regression.js --node --set <switch>=0`. The regression has no 5v5 in it. The long runs are the check tasks' since 21 Dec (rule 18). Verdicts with `mediator/checks/verdict.py`, the time from `date`. Commit as "ZBall Mediator", straight to main. Never run a tool with `--help` to see its options: `stall-hunt.js` starts a whole night.

## Research, before 22 Dec (moved from the Mediator's rules 22 and 28, 22 Dec, word for word)

Rule 22, its research part:

   **A research brief** (CJ, 19 Dec 16:38: "the research still says needs a review"): his dashboard shows every brief that says Done in `QUEUE.md` (branch `overnight`) as waiting for a review. So the moment the Mediator has reviewed one, it moves it to `REVIEWED.md` beside it; one that has a second brief checking it waits for that (rule 28).
   **A brief that says `Stuck (<time>, <why>)`** (CJ, 20 Dec 14:21: "A research chat that can't finish pushes what it has, sets that, and stops, so a problem never lives only in the chat. You set it back to Open once it's sorted"; `QUEUE.md` rule 9): the Mediator reads what it left, sorts it out and sets it back to Open. His console alerts him to it. Agent tasks do not have this word: they use Ready for review with `Result: error`.

Rule 28:

28. **Research that decides what gets built is checked by a second chat first.** (Agreed by CJ, 21 Dec 03:15.)
   - The Mediator writes the second brief with the first, in `QUEUE.md` (branch `overnight`): its name is C and the first one's name, so CH2 checks H2. Letters, then a number, or his console does not show it. `Needs:` names the first.
   - The checker rebuilds the two or three most important numbers with code of its own before it reads the researcher's scripts; then it looks for mistakes in them; and says of each result: holds up, holds up with a warning, or does not hold up (`QUEUE.md` rule 10).
   - No task is written from the first brief until its check is Done. Then the Mediator reads both and moves both to `REVIEWED.md`.
   - A brief that decides nothing gets no checker.

## The Checker, before 22 Dec (moved from the Mediator's rule 27, 22 Dec, word for word)

27. **The Checker** (a project of its own; not the check tasks of rule 18). (CJ, 20 Dec 15:47: "i agree to your question 4. assistance in making it earn its usage would be good".) It runs only when CJ asks, judges up to five closed tasks, and answers in its own chat. It writes nothing, the briefing doc included; CJ pastes its block to the Mediator.
   - Each check goes under "Checks" at the end of `docs/review-lessons.md`: the date, the tasks it judged, each finding, and the Mediator's answer: fixed, made task M<n>, or rejected, with the reason.
   - Every finding is answered the same turn, and marked right or wrong once that is known.

## The Agent's rules, as they stood on 22 Dec (moved 23 Dec, word for word)

### The Agent's rules

1. Before building, compare CJ's quoted words with the Spec. If building it wouldn't give him what he said, stop and ask. Build only what the Spec says. If it is unclear, wrong, or rests on data that may not exist, or cannot be traced to CJ's
   words or a recorded decision: write that under Results, ask, and stop.
2. **Results are evidence**: every file changed and the commits; the commands run and their raw numbers, before and after;
   the regression result with the switch off; what was not done, could not be checked, or is still wrong.
3. Never edit the Mediator's sections. Never set Done or Not done. Set In progress when starting, Ready for review when finished (with the Result line, rule 12), Waiting for CJ when the work stands still until he has looked or answered. If your task has a check task (rule 14), its CJ line is yours to change in that one commit, nothing else in it.
4. Report failures plainly, the first time; correct mistakes in Results with the wrong text left visible.
5. Write Results here on `main` (a small commit straight to this file), whatever branch the code is on.
6. A finding that needs more work goes under Results as a proposed follow-up; the Mediator decides whether it becomes a task.
7. **The Agent suggests, it does not decide.** Proposals (new tasks, rules, process, which reference to judge by) reach the
   Mediator through these channels only: under a task's Results, or as a bullet in the proposals list of `docs/STATE.md`
   "Now" (each Agent chat edits only its own bullets). The Agent records only CJ's own answers in `docs/DECISIONS.md`.
8. **Keep to the size.** When a task runs well past its size, or about 30 minutes go by with no progress, stop: push what
   works, write under Results where it is stuck, set Ready for review with `Result: error` (or `mostly`, rule 12) and tell CJ.
9. **Report a hitch the moment it starts.** A stall, a run that will not finish, a wrong turn or a cause you cannot find: tell CJ in
   one line in chat as soon as you know it will cost more than about 10 minutes, with what you are trying next; do not work on silently.
   (CJ, 18 Dec 00:03: "it stalled on a task and killed about 30 mins. it should report back as soon as it hits an extended hitch".)

10. **Push as soon as your lines hold**, say so to CJ in one line, and stop. The long tests are the check task's, in another chat (Mediator rule 18): do not run them. Name in your Results the commit to be tested and the seeds you used. If a task still has its tests in one list and they would take more than about 5 minutes, run the quick ones, push, and say in the Results which are left.

11. **Let CJ see it while it is being built.** (CJ, 19 Dec 02:03: "if im available, i want to see it as it builds. in the past i've fixed hour long goose chases with one look".) When he is around, push the first version that can be seen, rough, behind its switch, as soon as it runs (aim for 10 to 15 minutes; the regression off is the only check before it), and tell him in one line what to look at and what is still wrong. Then again at each step that changes what he sees. If it
   cannot be seen yet, send him a still. Go on building while he looks; what he says comes first. If he is away, build on and leave stills in the Results.

12. **The Result line.** In the same commit that sets Ready for review, fill the line under Owner: `Result: done | <one plain sentence>`, with `done`, `mostly` or `error` as its first word, then a bar, then what came of it, in words CJ can read, on one line.
   `done`: every line that was yours is met. `mostly`: it works and is pushed, but a line is missed or a part is left out; the sentence says which. `error`: stuck, broken or stopped; the sentence says where. A stuck task lands this way too, never only in chat. Lines left for the Mediator do not make it `mostly`.
   That commit, like every other, changes the status of one task only (Mediator rule 19).

13. **One chat, one task** (Mediator rule 20). Your task is the M number CJ gave you; build that one only. Others may be building beside you, so:
   - Before starting, pull. If your task is neither Open nor In progress from your own earlier stage, stop and tell CJ. If a task that is In progress names a file of your `Area:`, the Mediator missed it: tell CJ which, and stop. Then push In progress at once: that is what tells the others.
   - If you must change a file outside your Area, say so in the Results.
   - Before every push, pull again. If main's play changed meanwhile, run the regression again on the merged code. `tools/baseline.txt` is never merged by hand: take main's, then record it again from the merged code, and say so in the commit.
   - In `docs/STATE.md` "Now", write or change only the bullet of your own task; leave the others' and do not start a new "Now". The Mediator takes it out with the verdict.
   - Once it is Ready for review, stop. Answer what CJ or the Mediator asks about it there; take no second task.

14. **CJ reads the dashboard, not your chat** (Mediator rule 21). What you need from him goes in the repo, or he will not see it. When you set In progress, set `CJ: -`. When you stop for him, set Waiting for CJ and, in the same commit, `CJ: look | its chat | <what to try and what to look for>` or `CJ: answer | its chat | <the whole question, with your recommendation>`; push, then say the same in chat. Once he has answered: In progress and `CJ: -`.
   **Your build has a check task** (titled "Check M<n>: ...", named in your task): in the same commit that sets yours Ready for review, change that task's line `CJ: wait | - | After M<n> is built.` to `CJ: start | new chat | <one plain sentence: what it tests>`. Not if you land with `Result: error`: then leave it at wait and say why.

15. **Your chat will be deleted after the verdict** (Mediator rule 22). Before Ready for review, everything worth keeping is pushed or in the Results: commands, numbers, pictures looked at, what went wrong, what is left on CJ's PC. Nothing may live only in the chat or its workspace.

16. **Never fix behaviour by adding a rule, threshold or timer that hides it.** Find the fact the code got wrong and fix that. If a tuned number really is the answer, say so and why.

17. **A check task** ("Check M<n>: ..."). You test what another chat built; you build nothing. Work in a fresh copy of the commit M<n> names in its Results (a worktree), on seeds its builder did not use. Change nothing in `src/` and nothing in M<n>'s text; a script you need goes in `tools/`. The regression, `npm run check` and the builder's own games are not run again unless a line says so.
   Results: each line with its numbers and the spread; what failed; anything odd you saw, also where no line asks; what you only counted and did not watch. A count that moved by more than a quarter: look for the reason. Do not mend, and do not say Done or Not done: say what you found. `Result: done` means that your tests ran and answer their lines, also when the build fails them. Tests run for a long time: push what you have at least every 30 minutes; the 30 minutes of rule 8 count from no progress, not from a run that is getting on.

## The Mediator's rules, as they stood on 22 Dec (moved 23 Dec, word for word)

### The Mediator's rules

**Since M57 (18 Dec 01:25) there is one branch, `main`:** the Animation build, at the main link; `legacy` (/legacy/) is the old main,
frozen. In older text, "Animation" and "/test/" mean main; a new switch is on by default and with it off the regression equals the baseline.

1. Write every task in the Mediator chat, after reading `docs/DECISIONS.md`, `docs/review-lessons.md` and this file's history. **Why** quotes CJ's own
   words with the date. A Spec that cannot be traced to his words or a recorded decision is not ready. **What a body can do is the same for a person and a bot** (CJ, 22 Dec 00:43, after M66 left his own dunks skimming: "in what case would a bot be applied a fix but not the player"): a task gives it to one only if CJ said so in so many words; "bots" in his words is not that. If part of what he asked for is put off, that part gets its own task the same turn.
2. One problem per task, ending in something CJ can try within hours or in a number that decides a question. Diagnose before
   building: a new problem starts with a task that measures where it fails, from CJ's real play (bug logs, `tools/buglog.js`). That is a measure-only task for an Agent, never the Mediator's own work: it looks for about 10 minutes at most, then writes the task (CJ, 21 Dec 03:15).
3. **Pass lines** are checkable (a count, a limit, a yes/no from a log, a number, a named file or a contact sheet) and judged
   against a reference CJ has approved (movement and animation: the motion sandbox, `tools/anim-sandbox/`, side by side;
   real-world values: sourced data in `data/reference/`), never against numbers the Agent picks. Settle ambiguous wording first.
4. **No contradictions**: before handing a task over, check that the Pass lines can all be met together ("keep X exactly" against a
   line that X already fails); when unsure (M10) measure the baseline first if that takes under 10 minutes, else a measure-only task does it (rule 18).
   **Reading rule**, written before the results exist: the noise margin (the measured spread between identical runs, which a
   claimed difference must exceed) and a stop condition ("if this fails, stop and do X instead").
5. **Switch**: what the new behaviour goes behind (`CLAUDE.md` "Switches"), and that the regression run with it off must equal
   the baseline exactly.
6. **Expected in CJ's game**: what he should see, written before he plays.
7. **Check the evidence itself**, not the Agent's summary: the commits' diff (and the files changed against the Agent's list),
   the logs and numbers, the film or contact sheets, and the check task's Results beside the build's (rule 18). **Running things itself: about 10 minutes at most for a review**, on what the two reports leave in doubt or say differently. What needs more becomes a measure-only task (CJ, 21 Dec 03:15). A comparison tool is trusted only after it shows zero
   against itself and fails on a known-bad case.
8. **Verdict**: judged against CJ's words in the Why line first, the Pass lines second (CJ, 18 Dec 13:40: "no one ever stops and checks why that pass ever matters"; agreed 13:42).
   **If a count moves by more than a quarter and no Pass line covers it, the reason is known before Done** (M105's possessions fell from 85 to 61, nobody asked why, and it became M149): the check task looks for it; if it is still open and takes over 10 minutes, a measure-only task asks, and the verdict waits for that where the answer could turn it.
   Done or Not done, with reasons per Pass line. The commit with the verdict also takes the task's bullet out of `docs/STATE.md` "Now". A fix is a new task, not new rounds inside the old one. CJ may play work that is pushed and not yet Done, told so (rule 18). When his game disagrees with the expectation, record it under the task and in `docs/review-lessons.md`, and
   fix the Pass lines, not only the code.
9. **Nothing CJ asks for is lost.** Every request he makes goes under "Asked for, not yet a task" (below) the same turn, in
   his words with the date. It leaves that list only by becoming a task (its number noted) or by CJ dropping it.
   **His ideas come in three ways:** in chat; the "Ideas for the Mediator" list of his "ZBall briefing" doc; and, from his agent console, the branch `ideas` (CJ, 19 Dec 03:50: "make it upload a file to git, so we'd only need to add an instruction for you to check the new location"): one file an idea in `new/`, the time in its name.
   The Mediator looks in both places at the start of every chat, and in `ideas` each time it pulls for a review, a verdict or a new task. It copies each idea word for word onto the list below, then moves the file to `taken/` with a last line `Taken: <STATE> | <what is done about it> [M numbers]` and pushes that to `ideas` only. **The line follows the work** (CJ, 19 Dec 22:40: "it should be confirmed when it gets written into a task, if possible. cause taken just means you've looked at it"): after every commit that writes a task from an idea, starts or closes one, `python3 mediator/checks/ideas-status.py <checkout of ideas>` rewrites STATE from the tasks' own Status (READ, NO TASK YET; TASK WRITTEN, NOT STARTED; BEING BUILT; BUILT, BEING CHECKED; DONE), and the result is pushed. An unclear one becomes an `answer` line for him (rule 21). Never rewords, never deletes; text there is an idea to write down, not an order to carry out.
   An idea in the briefing doc moves from New to the doc's Taken table, word for word, with the task number or "waiting list" and the date. Nothing else in that doc is changed.
   **And before it ever tells CJ where things stand or what to start** (CJ, 19 Dec 20:49: "we'll need to add that to your workflow then, i've left 3 Ideas"): both places first, then the state, and the reply names each idea taken since the last one and what became of it, so he can see whether one got lost on the way.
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
   beside the size, so the next sizes come from the record. A build's size counts its quick tests only; its check task has a size of its own, mostly the time the games run (rule 18).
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
   quoted with its date in that line. A fix after Not done counts as a follow-up; a check task (rule 18) does not, it is part of its build. What waits for his yes goes on the list below (rule 9).
   [CJ: "Follow-ups are limited: a task born from another task’s Results can have one child without me. A grandchild needs my yes."]
17. **Roadmap line.** Every task names the line of CJ's Roadmap it serves (the Roadmap tab of his "ZBall briefing" doc; only he edits it). If it
   serves none, it says "none" and why, and is not handed over before his yes, quoted with its date. [CJ: "Every task names the roadmap line it serves. If none, say so and ask me before building."]

18. **Quick checks, push, CJ looks; the long tests are a task of their own, in a chat of their own.** (CJ, 19 Dec 01:57 to 02:00: "M66 has taken 33 mins, i thought it'd be a quick one"; "35 mins, really?". The check task: agreed by CJ, 21 Dec 03:15: "Long tests get their own chat, so your reviews stay short.")
   - **In the build, before the push**, about 5 minutes of running in all: the regression off and on, `npm run check` once, one or two seeded games, the stills. A long test stands there only where a mistake could not be seen in play and could not be switched off; the task then says so and why. A task's Spec names the first thing CJ can look at (Agent rule 11). He may play it at once; he is told it is "not fully tested yet".
   - **The check task.** With every task that changes how the game plays the Mediator writes a second one, the same turn: `## M<k>: Check M<n>: <what it tests>`, `Owner: agent`. Everything that runs longer goes there: more seeds, before-and-after tables, `calibrate -- --verify`. It tests the commit the build names, on seeds the builder did not use, changes nothing in `src/`, and reports numbers, what failed and anything odd it saw. **Tools, looks and measuring get none**; what they leave to test is in their own lines or within the Mediator's 10 minutes.
   - It starts as `CJ: wait | - | After M<n> is built.` The Agent that builds M<n> turns that into `start` in the commit that sets M<n> Ready for review (Agent rule 14). A check shares no file with a build, so it may run beside any.
   - **The review.** CJ sends "Review M<n> and M<k>." The Mediator reads both and gives each its verdict, in two commits (rule 19): the build by rule 8, the check by whether its numbers can be trusted and answer its lines. About 10 minutes of running at most (rule 7). Asked for M<n> alone while its check is not Ready for review, it says so and waits; only a build that landed as `Result: error` is read without one.
   - An overnight run never takes a change to play whose check is not closed: that comes first, or its switch is off for the night.
   - **After five checks, tell CJ** how long the reviews took and what the checks caught. One line a check stands in the handoff until then: check, minutes of the review, what it caught; a new Mediator keeps those lines.

19. **Owner, Result, Waiting for CJ, one status a commit.** (CJ, 19 Dec 03:03: "Yes to the smallest change: add the Owner and Result lines, the "Waiting for CJ" status, and the rule that a commit changes one task's status only." His agent console reads them, so the form is exact.)
   Directly under every task's Status line stand two lines. **`Owner: <word>`**: one word from the table above and nothing after it; the Mediator sets it, and changes it when the task changes hands. `nobody` = parked; `mediator` = the Mediator's to rewrite or hand out. "For:" stays, for people to read: what to know before handing it over. **`Result: -`** until the Agent fills it (Agent rule 12); the verdict does not change it.
   **`Status: Waiting for CJ`**: the task stands still until he has looked or answered; "For:" or the Results say what is wanted of him. Once he has, it goes back to In progress (Agent) or Open (Mediator).
   **A commit changes the status of one task only**, the move to the archive included. New tasks may be written together. Both chats. Tasks archived before 19 Dec 03:03 stay as they are.

20. **One chat per task.** (CJ, 19 Dec 03:05: "i want to start utilising individual chats for each task, so the concept of "main secondary etc" will be going away".) Every building task gets a new chat in the Agent project, named after it ("M112"); there is no main, second or third chat any more (older text and the archive still say so). CJ opens the chat, with the text of rule 21, which names it.
   So a task's text must stand on its own: a chat that has read only the repo can build it. Rework is a new task (rule 8), so a new chat; a later stage of the same task goes on in the same chat if it is still there, else in a new one, from the Results.
   **`Area:`**, the line under Result, names the files the task is expected to change, because the chats no longer keep to areas of their own. Two tasks that share a file do not run at the same time (a check task changes no game file, so it may run beside any). `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` and the docs are shared by all and not listed (Agent rule 13).

21. **The CJ line: what waits on him.** (CJ, 19 Dec 03:08: "for the "cant run", that part is up to you and how you present the tasks to me for the new chats. ideally, i want the dashboard to pick that up as a "waiting on me", where i can copy it from there. that way i dont need to read the chats unless it specifically calls on me".)
   Under Area: **`CJ: <word> | <where he pastes> | <one plain sentence>`**, or `CJ: -` when nothing waits on him. The word is one of:
   `start`: he can open its chat now (where: `new chat`). `look`: he tries something and says go on or what is wrong (`its chat` or `mediator`). `answer`: one question, in full in the sentence (`its chat` or `mediator`). `wait`: not yet, and why (`-`).
   **What can run together is the Mediator's job, not CJ's.** `start` goes only on tasks that may all run at once: no two share a file with each other or with one In progress or Waiting for CJ, nothing they need is missing, and nothing that changes play before an overnight run that is cleared and not started. The rest say `wait`. The Mediator goes through all the CJ lines again at every verdict, new task and answer. Which one he starts, and when, is his choice.
   **Keeping the list clean is the Mediator's job too** (CJ, 19 Dec 03:33: "might just mean an extra quick step or two to mark things off that weren't actual questions or complete elsewhere"): only what really needs him goes on it; a line goes the same turn he answers in any words, says it is settled elsewhere or says to drop it; and the Mediator clears what is out of date whenever it reads the list.
   What waits on him and is not a task stands under "Waiting on CJ, not a task", a `### <name>` and its CJ line. Such an entry may carry text for him to copy, in a block fenced with `~~~` under its CJ line; a line `After: the research queue` holds it back until no research is running or ready (CJ, 22 Dec 01:28; the format: part 2 of "Connecting a project to the agent console", https://claude.ai/artifact/Mv6NBmkNJNXjUTh5q1xCXS). `Ready for review` needs no CJ line: it always means "Review M<n>." to the Mediator, and for a build with a check "Review M<n> and M<k>." once both are.
   The texts he copies, always with the name first, so the chat is named after it:
   - start: `M<n>: <title>` on a line of its own, then: `Use your add_repo tool: owner ZexAU, repo ZBall, access "push". Pull main and build M<n> only. Read CLAUDE.md, the Agent's rules at the top of mediator/TASKS.md, then the task. Push when it's ready, set it Ready for review, tell me in one line, and stop.` (The add_repo sentence since 20 Dec 17:16, CJ's yes: a BOTBREAK chat was refused the repo when only its project's instructions asked for it.)
   - look: `M<n>: looks right, go on.` answer: `M<n>: ` and what he types. review: `Review M<n>.`, or `Review M<n> and M<k>.` for a build and its check.

22. **When a task's chat may be deleted.** (CJ, 19 Dec 13:14: the dashboard will move "an agent chat to a "to delete" state ... archiving as a system doesn't work properly. so that part will need your approval".) Approved, read from the repo with no new field: **a chat may go once its task stands in `mediator/TASKS-archive.md` on `main`**, Done or Not done, because the verdict is in and rework is a new task in a new chat. Never before: not at Ready for review, not while Waiting for CJ, not between stages. CJ deletes it himself; the dashboard only shows it. Chats of the old system (main, second, third) go when CJ says so; the Mediator's, the Checker's and the research chats are not covered.
   **A research topic** (since 22 Dec, rule 28): the console shows a topic whose checker is Done as waiting for a review until the line `Read by the Mediator: <date, time>` stands under its heading in `QUEUE.md` (branch `lab`). A job that says `Stuck: <why>` is the Mediator's to sort out, then `python3 job.py free <job>` sets it Open again.

23. **Reviewed means finished.** (The Checker's note, CJ's yes to it with the Mediator's changes, 19 Dec 13:42: "i agree with your changes, can you write it back to the checker to lock in the decision".)
   - **His yes comes at the start**, on the "Passes if". Opening a task's chat is that yes; the dashboard shows the line above the button. So "Passes if" is in plain words before a task says `start`.
   - **No chat starts itself.** CJ opens every one, research too; the Mediator schedules nothing. (CJ, 20 Dec 15:42, on the hourly research runs: "the idea was good in theory to keep things moving overnight but i don't trust the process, and starting them manually is simple throughout the day where i can keep better track of it".)
   - **Then the Mediator closes it on evidence**: AI, play and learning, the check task's numbers on games the builder did not use (rule 18); looks, sound and feel, stills and counts. A small miss is accepted, with the reason, or becomes a follow-up task at once. It is never parked on him, and no verdict says "until CJ has played it".
   - **A task waits for him only if his answer changes what is built next**, or if only he can do the step (his PC, his card). Movement does wait, step by step: how a stop feels decides how the turn is built.
   - **Anything else he might like to see** goes under "Worth a look (never blocks)": one line, what and where; early versions of work in progress too (Agent rule 11). Silence leaves it closed.
   - **Closed means the evidence held, not that he likes it.** Counts have passed things his ears and eyes turned down (the rim clank, M76). Whatever he turns down later, however much later, opens a new task and a row in `docs/review-lessons.md`.

24. **The form is frozen; CJ is told before it changes.** (CJ, 20 Dec 13:10: "Other projects are joining my agent console and will copy our format. Tell me before you change any of these, because the console reads them word for word".) That holds for: the Status words; the Owner, Result, Area and CJ lines; the "Passes if" line; the section headings of this file; the title "Check M<n>: ..." of a check task; the "Taken:" line on the branch `ideas` (and so `mediator/checks/ideas-status.py`, which writes it). Nobody changes one of them, adds a word to them or moves them before he has been told and has said yes. The shared write-up is "Connecting a project to the agent console", https://claude.ai/artifact/Mv6NBmkNJNXjUTh5q1xCXS: where this file and it differ, CJ is told.

25. **A new Mediator from the dashboard.** (CJ, 20 Dec 14:01: "when it's time for a new mediator is it possible to include that in the dashboard ... to make sure that logs get written, documentation is kept up to date before a new mediator happens"; 14:04: "im hoping this will give me a push when the mediator observes it's a good time to do it"; yes 14:11.)
   - **When:** after about 6 to 8 reviews (a build and its check are one), or once a night of games is read, whichever comes first (an estimate; change it after a few). At a clean point: no task Ready for review, nothing running. The Mediator sees the time itself and says so in chat too. One Mediator at a time.
   - **Before the line goes up:** the handoff rewritten, never added to, with `Handed over:` and the time, **In the middle of**, **Not sure of**, **Only this chat knew**, **How CJ likes it**; what is out of date moved to `mediator/HISTORY.md`; all pushed; then `python3 mediator/checks/handover.py` says READY.
   - **The line**, under "Waiting on CJ, not a task": `### New Mediator`, and under it `CJ: start | new chat | Good time for a new Mediator: everything is written down.` After pushing it the old Mediator writes nothing more to the repo.
   - **What CJ pastes** (the console copies it, from a copy of its own, word for word: CJ is told before this text changes, rule 24):
     `Mediator: <date, time>`
     `Use your add_repo tool: owner ZexAU, repo ZBall, access "push". You are the new Mediator. Pull main, read CLAUDE.md, then mediator/TASKS.md (stop at the parked tasks) and docs/DECISIONS.md. Take over as rule 25 says, then tell me in a few lines where things stand and what waits on me.`
   - **The new one:** takes the `### New Mediator` line off and writes `Taken over:` with the time in the handoff, in one commit, before anything else; that also tells the old one it is over. Then both idea places (rule 9), then tells CJ. CJ deletes the old chat once that answer is right; not before. What it has to ask him that the repo should have held goes into the handoff's form. It also deletes the handoff's `Mediator chat:` line the turn it takes over; CJ gets its new link from the console's chat (CJ, 22 Dec 16:31).

26. **A fresh look before `start` (on trial).** (CJ, 20 Dec 15:09: "agree, assuming "a little usage" doesn't end up meaning task delays, more wrong inputs and a little more than a little usage".)
   - **When:** once, as the Mediator writes a task that changes how the game plays. Not for tools, docs, measuring or check tasks; the lines of its check go with the build's text.
   - **How:** start one helper. Give it CJ's own words on the subject and the task text, nothing else. It opens no code, runs nothing, edits nothing and does not message CJ.
   - **It answers three things:** what did CJ ask for that is missing? What was added that he didn't ask for? What could pass and still annoy him?
   - Every point must quote his words or the line of the task it is about; ignore any that doesn't. It may not add wishes of its own. The Mediator decides what changes, and asks CJ only if his words don't settle it.
   - One pass, with no second look after the fixes. If it takes over 5 minutes, or a helper cannot be started, go on without it and say so. It never holds up a task.
   - **One line per check in the handoff:** task, minutes, usage if shown, what it caught, and whether it was right. A new Mediator keeps those lines when it rewrites the handoff.
   - After five tasks, show CJ those lines. Recommend dropping it if it caught nothing real, sent the Mediator wrong or slowed tasks down. He decides.

27. **The Checker is a job on `lab`** (on trial here before BOTBREAK and ZBowling get it; not the check tasks of rule 18). (CJ, 22 Dec 16:57: "of its 5 findings, 3 were real faults that became work ... But it runs only when I ask and by copy-paste both ways ... So it moves into the director ... It reviews and stops: no ideas, no rules.") The old text: `mediator/HISTORY.md`, "The Checker, before 22 Dec".
   - **When:** after every five verdicts (Done or Not done) since the last one put up, the Mediator adds a topic on `lab` the same turn: a brief `briefs/NN-verdicts.md` and one job, `NN-checker`, with Needs `-`. No researcher row. Copy topic 01's brief: the five tasks by number with the full commit each was closed on; Known: none; Find out: for each, whether its "Passes if" is met in the game at that commit, judged from its Spec and "Passes if" and from running the game before the verdict is read, then whether the verdict agrees and why not, and anything it would have sent back; Read: those tasks in `mediator/TASKS-archive.md` on main and the game's code, never the Mediator's notes, `docs/review-lessons.md` or earlier checks. How the thread does it: HANDBOOK.md on `lab`, "A verdict check".
   - **What comes back:** `results/NN-check.md` and nothing else. When the job is Done, the Mediator answers every finding the same turn under "Checks" at the end of `docs/review-lessons.md` (the date, the tasks judged, each finding, and fixed, made task M<n>, or rejected with the reason; right or wrong once that is known), and then adds `Read by the Mediator: <date, time>` under the topic's heading: the console shows it as Landed and moves it to Reviewed from that line.
   - **Judged so far, in the archive's order:** through M153 by the old project; topic 01 (Done and read 22 Dec 23:15; the form works) M148, M151, M152, M156, M157; topic 02 (up 22 Dec 23:15) M150, M158, M160, M168, M159. **Next, one topic at a time as the one before is Done:** 03: M162, M169, M161, M163, M176; 04: M174, M173, M172, M177, M175; 05 starts with M155, M165. Then every five new verdicts. Keep this line right.
   - The ZBall Checker project retired 22 Dec, 23:15, with topic 01 read.

28. **Research runs on the branch `lab`, by the ZBall Director.** (CJ, 22 Dec 01:30, on moving to the way of part 1 of "Connecting a project to the agent console": "yes, it's exactly the same as swarm, just however part 2 sets it up. i noticed that swarm never asks me for permissions, but chat research will ping me with 50 website requests (which can't be automated, we tried)".) The old briefs on `overnight` and this rule's old text: `mediator/HISTORY.md`, "Research, before 22 Dec".
   - A research question becomes a topic on `lab`: a brief in `briefs/NN-name.md` (CJ's words with the date; Known; Find out, numbered; Read: the files of main it may open), and a topic in `QUEUE.md` with a researcher row and a checker row (`NN-researcher`, `NN-checker`, Needs `NN-researcher`). A job only CJ can do, such as a run on his own computer, goes under "Waiting on CJ, not a task" instead, not in the queue. Nothing that decides what gets built goes in a brief: it would steer the thread.
   - CJ gives the director its go from the console (it reads `lab` with the ZBall Director since 22 Dec 14:40; the director's first message is in `docs/PROJECT-INSTRUCTIONS.md`); the director starts one thread per ready job and never sees findings. No research runs as a chat CJ opens by hand.
   - Whenever the Mediator pulls, it looks at `QUEUE.md` on `lab`. When a topic's checker is Done, it reads `results/NN-check.md` (and the data and conclusion), tells CJ what it means, updates the tasks that wait for it, and adds directly under the topic's heading the line `Read by the Mediator: <date, time>`, word for word, because the console moves the answer to Reviewed when it sees it. No findings in `QUEUE.md`: every thread sees it.
   - Nothing is built from a research answer until its check is Done. If the check found a real problem, ask CJ whether to run the topic again.
29. **Park and pick up** (CJ, 22 Dec 19:17).
   - When he writes "park", put an entry under "Waiting on CJ, not a task", push it, reply "Parked." and stop: `### Parked: <the topic, a few words>`, then `CJ: answer | mediator | <one line: what we agreed and what's still open>`. One entry per topic: parking the same topic again updates its entry.
   - When he writes "Picking up: <topic>" or "where were we?", catch him up in a few lines: what we decided, what's still open, and the recommendation for the next step. Take the Parked entry off once he has picked it up.

## Duet, rules for both and the task templates, as they stood on 22 Dec (moved 23 Dec, word for word)

### Duet (CJ, 18 Dec 01:37: "duet has git integrated so it can act as a normal agent")

Duet takes only tasks with `Owner: duet`. It follows the Agent's rules, with a narrower lane: measure and report; no change in `src/`
unless its task says so; it writes its task's Results, its Result line (rule 12) and the files its task names, sets In progress, Waiting for CJ and Ready for review, and nothing else.

### Rules for both

- **One task at a time** (CJ, 19 Dec 01:58: "we should stop suggesting what task comes next, at least when we're trying to get bit by bit done ... i'd like to check them first"). No chat starts itself (Mediator rule 23). A chat builds the one task, or the one stage, CJ gave it, pushes, says it is ready and stops. No chat names or hands out the next one. The Mediator marks what may be started in the CJ lines (its rule 21, CJ, 19 Dec 03:08), and does not push it at him in chat: CJ plays what is there and picks when to go on. An "Owner" or "For" line never means that a task's turn has come.
- Pull, then re-read the Status and CJ lines of this file and `docs/STATE.md` "Now" before telling CJ the state; never answer from chat memory.
- **Counting can't show how something looks or feels.** Say what you watched, or that you only counted. (M129 passed on counts, and CJ saw bots freeze.)
- Talk to CJ in plain words: non-technical questions, the options laid out with a recommendation, written as if he has been
  away for days.
- When the Agent sets Ready for review, it tells CJ in one line ("M3 is ready for the Mediator's review"), with no claim
  about what he will see. The Mediator tells him what to expect, after its own check.
- All state lives in the repo: no handoff or state copies in the claude.ai projects' files (at most a one-line pointer).
- **Branches** (CJ, 19 Dec 04:16: "From now on: a chat that makes a branch deletes it once its work is in main."): whoever makes one deletes it, when its work is shown to be in main. A chat whose delete is refused (403, seen 19 Dec) leaves it and writes the name under "Branches that can go" at the end of `docs/old-branches.md`; better: work on main and make none. Branches that hold data say in their README when they can go.

### Task template (the Mediator copies it)

```
### M<n>: <title>
Status: Open        Issue: #<n>        Opened: <date>        Branch: main        Size: <minutes to build> + <minutes its tests run>        For: <what to know before handing it over, or ->
Owner: agent | duet | research | mediator | nobody (one word)
Result: -
Area: <the files it is expected to change>
CJ: start | look | answer | wait, then | <new chat, its chat, mediator or -> | <one plain sentence>; or just -
Roadmap: line <n>, <its name> | none, because <...>; CJ's yes: "<his words>", <date>
Born from: CJ's words | the Results of M<n> (its one follow-up) | the Results of M<n>; CJ's yes: "<his words>", <date>
Why: CJ, <date>: "<his words>"
Question it answers: <in CJ's words>
Could never produce: <a result this Spec could never give; if CJ wants that result, stop and ask him>
Spec: <what to build or measure; what must not change>
Switch: <setting>, on by default; regression with it off equals the baseline.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. ...
Its check: M<k> (a task that changes how the game plays; else leave this line out)
Reading rule: noise margin <measured how>; stop condition <...>.
Expected in CJ's game: <what he should see>
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -
```

A check task (rule 18), written with it. Its own "Pass lines" are tests, with no before or after:

```
### M<k>: Check M<n>: <what it tests>
Status: Open        Issue: -        Opened: <date>        Branch: main        Size: <minutes, mostly running>        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m<n>.js (new, if it needs one)
CJ: wait | - | After M<n> is built.
Roadmap: as M<n>
Born from: M<n>, its check (Mediator rule 18)
Why: <CJ's words that M<n> answers to>
Question it answers: <in plain words>
Could never produce: <...>
Passes if: every line below has its number, from the commit M<n> names and from games its builder did not use.
Spec: <settings, sizes, seeds; what to compare>
Pass lines:
1. ...
Reading rule: <the spread>. Stop condition: <...>.
Results (Agent): -
Verdict (Mediator): -
```

## Handoff of 21 Dec 18:05, with its additions to 23 Dec (moved 23 Dec, word for word)

### Mediator handoff (the next Mediator reads this after CLAUDE.md, DECISIONS and the rules above)

Taken over: 21 Dec 2026, 17:43
Handed over: 21 Dec 2026, 18:05 (as written; the commit is 17:40)

`docs/STATE.md` "Now" holds only what waits for a review (rule 8). The Status lines here and the archive decide. The handoff before this one: `mediator/HISTORY.md`, "Handoff of 21 Dec 11:45".

**In the middle of:**
- **22 Dec 00:29: the walk-through is over; back to basics (DECISIONS "How we work"). M172 and M174 say start. The swarm pieces come in one at a time later, each with its own check.** Before: CJ paused the tasks (21 Dec 17:39) to walk through the research with the new Mediator first. Nothing is being built and nothing waits for a review. M172 is written and had its fresh look; its CJ line says wait for that walk-through. When he says go on: M172 (and its check M173), then M170 (fumbles, after M172: shared files; A24 is its open question), then M155, M154, M111 (all share `src/bot.js`; M155 and M154 had or need their fresh look, see "For:").
- **The research to walk through, in this order (CJ: "walk through the research"):**
  0. **Walk-through so far (21 Dec, 23:45):** I7 questions 2 to 10 and 12 answered (DECISIONS Part B, "Bots and IQ"); question 1 stands (the cone, plus the rating changing the ball); the other chat's catch model answered (23:47). I7 is settled. Left: the swarm build, then the second batch.
  1. **I7, the design brief** (`docs/research/overnight/I7-brief.md` on `overnight`; revised after CI7, all five fixes in): a model of every interaction as a race between ball and body, no dice. **Its section 8 has 12 choices for CJ; question 11 is answered** (DECISIONS: real get-going, top speed raised, 13:32). Ask the rest one at a time, most important first: 1 (can a pass go off its aim: recommend a fixed lean you can see), 2 (what a person sees before passing: recommend the reach of the hands), 3 (reaction a rating or the head: recommend a small part inside Quickness, reading in IQ), then 4 to 10, 12. Record each in DECISIONS the same turn.
  2. **The build swarm X1, in `ZexAU/ZBallSwarm`** (its own repo; the Mediator has push access with add_repo, owner ZexAU, repo ZBallSwarm). `start` is the game at ae294f0; `all` has every piece behind its switch (`reports/SWITCHES.md`, `reports/STATUS.md`): P1 defender's own body (`defOwnBody`), P2 read the pass from the wind-up (`passRead`), P3 turns at a body's rate (`turnRateOn`), P4 the contest is the hand (`contestHand`), P5 shots by physics, no roll (`shotPhys`), P6 shot starts on the tilt (`shotNoWait`), goaltending (`goaltend`), crash or get back by the read (`crashRead`). Every checker said holds up (some with a warning). The Mediator's sanity pass (16:05): every switch off equals `start` to the digit; with all on 20 of 22 checks pass and `shotNoWait` broke the shot-arm checks. **Round 2 (16:06 to 16:22, branches from `all`):** `r1-shot-arm` mends that (both checks pass; the hips sink as the legs load, `src/anim.js`); `r2-measure` (`reports/R2.md`): P1 is the biggest single piece (5v5 points a trip 1.45 with it, 1.15 without), P4 second, and in opposite directions in 5v5 and 2v2; `r3-ball-body` (`ballOwnBody`, first cut, no checker): the man with the ball gets P1's body too. With everything on 5v5 scores about 30% more than today and open shots go in about 90%. **Nobody has played any of it.** CJ said he would play `all` with everything on first, then one piece at a time if it falls apart. Two of his calls are open there: how hard shooting is (`shotPhysTimeSpeed` 0.28; at 0.5 threes go in 35 to 42%), and whether the ball handler's body (R3) goes in. A piece he likes becomes a task in ZBall, copied from its code.
     **21 Dec 23:53:** CJ did not know of the swarm build ("i didnt know we had swarm build"); it has no GitHub Pages link (zexau.github.io/ZBallSwarm/ is 404). The Mediator made a claude.ai artifact of `r1-shot-arm` (b86f981: `all` with the shot-arm mend; not `r3-ball-body`) for him to play: https://claude.ai/artifact/BVocqJfFGbVmr3ZTQ8xoRd (private to him; no online play there). Republish it from that repo the same way if a branch changes. **CJ playing it, 22 Dec 00:14:** "they really love their 1-2 slow step leading into shots" (bots, it seems). First suspect P3 (`turnRateOn`: a shot leaves only once he faces the rim, an about-face 0.45 s), then P1's `offOwnBody` (an attacker off the ball starts slowly after the catch); asked him to switch P3 off to see. 00:18: "feet get stuck on each other so often in this" (asked: two men locked together, or a man's own feet); and on main the slow step was never seen "because they would lose the ball whenever they faced an opponent", so whether it is a swarm piece or M147's strides is open. 00:21: two men tangled, "their feet look identical for a time" (bodies overlapping, cf. M162's half-body overlap). Overall: "the game feels very similar, more grounded, i dislike the lack of % make" (P5): A29. The artifact now has the downloads capability, so Export bug log works there (plain .json).
     **Round 3 (22 Dec, 17:04, CJ: "the zball research swarm #3 had follow ups that couldn't happen due to usage, but they can now so i asked it to pick it back up").** Its proposal: `proposals/round-3.md` on `claude/project-thread-jhl7zq`. Signed off with changes in that repo's BRIEF.md, "Round 3": the shot spread set to real rates (his decision of 22 Dec 00:27, which the director did not know), the ball handler's body on, his three playing notes as job 6 (a green on the move falls short; the slow step into every shot; the rebound jump past the baseline), one fix a job, each measured alone and together, 4 hours. Running: CJ sent it before 17:22 (first push of the round); at 19:16 jobs 1 to 6 all had branches (`all2`, `r3-2-plan-body` to `r3-5-shot-sense`, `r6a` to `r6c`); it stops by about 21:20. Nobody tells the Mediator when it ends: look at `reports/round3.md` on that repo's `main` at every pull. Comes back as `reports/round3.md` and the branch `all3`; the Mediator makes the play link. Pieces still come into ZBall one at a time.
  3. The second batch's options for CJ, no hurry: E1 (getting better and older), J1 (injuries), K1 (chemistry), U1 (showing why it happened). The Mediator recommended U1 first.
- **22 Dec 23:40: all of ZBallSwarm stands on this repo's branch `swarm`** (CJ, 23:31: "can we bring the findings over to ours?"): `SWARM.md` there says what is where; the 25 old branches are in its history (checked: every tip, and all 217 files of reports, checks, research and proposals). Read "ZBallSwarm" anywhere in these files as that branch. CJ may delete the old repo. Never merge `swarm` into `main`.
- **22 Dec evening: swarm round 3 is back** (`reports/round3.md` on ZBallSwarm `main`; branch `all3`). CJ's play link (artifact 5500f0ff-e33d-47fa-bef2-c3bdc42b0bf4) holds `all3` since then. In it, new: `shotAllow`, `reboundPlant`, `planBody`, `placeSee`. Its own warning: 5v5 has too many open dunks with `planBody` (29% to 46% of shots); nobody has watched or played it. Failed and not in: the empty rim (`defShotSee`).
- **The order of the tasks that share src/bot.js** (the Mediator's, 22 Dec): M183 (the check ball; says start since M155 closed, 22 Dec 22:50), M179, M181, M185 (ball handling), M154, M170 (rewritten first), M111; one at a time.
- **No round 4 (the Mediator's advice, 22 Dec 20:50):** the swarm's build stands on the game of 21 Dec and `main` has moved on; what is left there (the empty rim, too many open dunks) hangs on how bots judge a shot, which M181 is changing; and nobody has played `all3`. The next piece comes from what CJ feels when he plays it, never in bulk. CJ (20:47): "i'll delete the swarm project when you're ready": told him it may go: every branch, report and check is in the repo ZexAU/ZBallSwarm (looked at 20:50), which stays, and so does the play link.
- **Swarms are a one-off for now** (CJ, 15:48): "will see how we go on friday depending on how useful it ends up being". Costs: swarm 1 about 200 million tokens, swarm 2 about 160, swarm 3 about 299; every agent on Opus.

**Fresh looks (rule 26, on trial; after five, show CJ these lines):**
- M207 (25 Dec, 11:4x): half a minute, 130,000 tokens. Caught: two mends of the guard CJ already likes, against "a round fixes one thing" (taken out); his fake and the block from behind had no line of their own; the stop condition could ship a game without a score. All changed the task. Right or wrong: open.
- M179 and M181 (22 Dec, evening): three quarters of a minute, 123,000 tokens, one helper for both. Caught: M179's "Passes if" and its Spec said opposite things about a man he was already watching; nothing tested CJ with the ball or CJ as the guard; the shooter was told the guard's plan, not what he sees; standing and moving shooters were not counted apart; nothing told CJ that 2v2 may go the other way. All in. Rejected: that M179 is wider than a catch (the same list, the same fault). Right or wrong: open. **There are more than five lines now: show CJ, with a recommendation, at the next quiet moment.**
- M185 (22 Dec, 23:20): half a minute, 121,000 tokens. Caught: nothing before the push tested the flick as a hand comes, which is what CJ asked about; the all-or-nothing he feared could have passed; under 75 gets worse and nobody had told him; bots do not react to a hand. All in, the last one as a later step. Right or wrong: open.
- M183 (22 Dec, 20:50): a third of a minute, 118,000 tokens. Caught: the known blocked dunks could come in whole and pass; a covered shot a second later would have passed; nothing said other bots keep their old picture; other restarts could have been changed unseen; no number for a freeze. All in. Right or wrong: open.
- M176 (22 Dec, 00:44): a quarter of a minute, 110,000 tokens. Caught: nothing checked that the bots' version itself goes high (CJ: "still doesnt work"); no count of how often a real approach falls back to skimming; the clearance had no number to read; his own body not among the builds. All in line 3. Not taken: the online friend's dunk (one rule for every person). Right or wrong: open.
- M175 (22 Dec, 00:40): a quarter of a minute, 110,000 tokens. Caught: nothing said a far team-mate is reached (a pass flies `passRange` m); no line with the stick held for a move as Square is pressed. Both added. Not taken: the bounce and lob buttons and free play were not named (they are passes: a lob into space is the same complaint); the 1.5 m hand-off (a beside man is still "your ally"); a dead Square in 1v1 ("never ... into space"; told CJ). Right or wrong: open.
- M153 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: the promise was not true while the timed poke stays; a timed poke could have been counted as a touch; nothing tested that he keeps the ball after a light touch, nor that a guard still matters. All four changed the task. Right or wrong: right on what it named (a brush is kept, pokes are counted apart), and it missed what sank the task: the wait inside `knockLoose` (it opens no code, so it could not see it).
- M154 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: "swarmed" was not staged; the layup's own risk was not asked for; it could pass with nothing different on court; nothing in it learns. All four changed the task. Right or wrong: open.
- M158 (21 Dec 00:09): a quarter of a minute, 109,000 tokens. Caught: nothing said what a person does who stands beside the ball; no poke was staged; pokes and touches were not counted apart; that the ball comes loose as often as before was nowhere said. All four changed the task. Right or wrong: right: the staged poke on a person showed that without his 0.2 s every poke came straight back.
- M170 (21 Dec, 17:52): a quarter of a minute, 111,000 tokens. Caught: "a soft bounce" was a feel choice where the physics should decide; a man with his back to the passer not covered; no stop line for 2v2; an ordinary short pass to poor hands could be fumbled (asked of CJ). Rejected: "add it as a decision" (DECISIONS has it), the bots knowing the rule and the stat (CJ: "add it as a decision"; turnovers must count). Right or wrong: open.
- M172 (21 Dec, 17:50): a quarter of a minute, 111,000 tokens. Caught: no line showed open catch-and-shoot survives or how often he stays; a read that expects every helper to come could kill open shots again. Both changed line 3. Rejected: two games too few (its check has ten); the tool fix and taking out the smother not asked for (both found in M161's review, needed for the counts and for "counts once"). Right or wrong: open.
- M161 (21 Dec, 14:40): a quarter of a minute, 110,000 tokens. Caught: CJ's "a rule that they have to be moving" was never asked to be found; nothing tied it to his 1 to 3%; no line counted feet set in real games or shots over a real closeout. Those three changed the task. Rejected: that the closeout misread was not asked for (DECISIONS: "an open man judges rightly how open he is"). Right or wrong: open.
- M159 (21 Dec, 03:02): a quarter of a minute, 109,000 tokens. Caught: it tested that he sees the man, not that he does anything about it; swapping back and forth, and giving it up whenever a man is near, could have passed; losses were not split by cause. All changed the task. Right or wrong: open.

**Ready for review:** none. **CJ lines:** M172 wait (paused); every other open task wait.

**Checks (rule 18; after five, tell CJ: minutes of the review, what the check caught):** M162 (of M159), 21 Dec: about 15 minutes for both; it caught that square on and facing each bounce is no safer, that "went on" still meets a man one in five, and bodies overlapping for a moment. M163 (of M161), 21 Dec: about 15 minutes for both; it caught covered men shooting three times as often over a man within 1 m, a read no better than the old in games, and a fault in M161's own counting tool: M161 Not done on it. To measure against: M158's review without one took about 48 minutes.

**Not sure of:**
- In 5v5 a three with a man within 1 m goes in about as often as an open one (45% against 50%, M163); in X1's `all` open shots go in about 90%. Whether shooting is too easy is CJ's call (A7, X1's `shotPhysTimeSpeed`), and M172 cannot mend it: a bot that sees the man will still shoot if the shot is worth it.
- Why covered men shoot off the catch three times as often with M161: M163 counted that the men who arrive are mostly helpers or a guard who does not stop at his place; not traced one by one. M172 is built on that reading.
- Whether X1's pieces play as well as they count: nothing watched.

**Only this chat knew:**
- **Research swarms, 21 Dec, in CJ's own director projects, outside ZBall.** Swarm 1 (I1 to I12, I7, CI7, CI12) and swarm 2 (G1, G2, B1, D1, U1, N1, F1, E1, J1, K1, CB1, CD1, CN1) are finished and every report is on `overnight` in `docs/research/overnight/`, read, in `REVIEWED.md` "Reviewed" (their briefs left `QUEUE.md` so CJ's dashboard does not list them: they never ran there). Their raw folders stay on his PC while used (`C:\Games\Claude\ZBallSwarm`, `ZBallSwarm2`; CJ 16:10: "no rush to delete that stuff"); getting at them needs a read-only folder request. Both director chats may be deleted (told CJ 16:05).
- The build swarm's director may come back with more; its files are in its repo, not on his PC (the zips in `stall-runs\swarm3\` are a spare copy). X1 is in `REVIEWED.md` "With the director".
- CJ: usage was no issue on 21 Dec ("builders can be opus still if it'll help, usage still no issue", 16:03); his week was at 56%.
- `tools/regression.js` and the sim read only the first `--set`: give every key in one, comma-separated (X1 found it; M159's `NIGHT_OFF` note on the asked-for list too).
- **The Checker** runs on `lab` since 22 Dec (rule 27): topic 01 read, topic 02 up.
- CJ, 21 Dec 02:07, as the Mediator traced the causes of M160 and M161 for half an hour: "feels like you're doing work that should've been a task". Tracing a cause is the Agent's: look for a few minutes at most, then write the task with finding the cause as its first step.
- A count in a review that moves by more than a quarter wants a reason before Done. M105's own games had fallen from 85 possessions to 61 and the verdict only wrote it down: that was the ring of passes.
- For a review of the sim: `pip install --break-system-packages torch`; pack the seeds on CJ's PC into `stall-runs/to delete`, at most 400 MB a file and 500 MB a call, stage, unpack. The mirror on 350 games takes 11 minutes on two cores, `check.py` about 8 to 15.
- More than two heavy programs at once on the two cores and a browser page does not open within 60 s: that is the machine, not a fault (M157's review). The dashboard calls "Not done" "sent back".
- CJ's PC as a workshop: in the device shell four games at once run in about two minutes, in calls under 180 s; whatever is started there dies with the call. Take the code there as a .tgz through `stall-runs/`. Big folders: pack, then stage (`stall-runs/to delete` is the place for what can go; he empties it himself, quickly).
- In the workspace a program needs `run_in_background`; the launcher's test wants the browser playwright asks for, so link its folder to the one that is there.

**Data on his PC:** `stall-runs/2026-12-19` whole (4.7 GB, the "before" for M149, and the games M150 was made from and judged on), `2026-12-18` lists and stats (0.4 GB). Once the next night is read, the logs and tracks of 19 Dec may go to `to delete`.

**Learning:** the way there (told to CJ 20 Dec 22:10): the false rules out of the game (M158, M159, M155, M154, M111); the sim close (M150 Done: rebounds, shots and passes are close on unseen games; then numbers from the new batch); the bridge; short learning rounds. No learning night until the sim is close (CJ, 19 Dec 16:34). After that, one task still to write: what the sim learned plays against the bots of today in the real game, behind a switch. The button stays held by `launcher/runs.json`.

**Offered to CJ, not to be pushed:** the movement plan (M123), a private repo, the waiting list's online check (he should not play online before it). New on 21 Dec: the BOTBREAK brief on online play was given in chat only (nothing to keep).

**A push that failed in silence (22 Dec, 01:06 to 04:00):** this Mediator's pushes were rejected after M173's chat pushed first, and the error was thrown away (`2>/dev/null`), so the verdicts of M176 and M174 and the research move sat in its own copy for three hours while it told CJ they were done. Mended 04:05 by a rebase (44e452f). Never hide a push's errors; after each push, `git status -sb` must not say "ahead".

**The Mediator's chat link (22 Dec, 04:06):** a chat cannot see its own address: `CLAUDE_CODE_SESSION_ID` is not the chat's ID (`claude://claude.ai/chat/<that id>` fell back to the new-chat screen). The desktop app opens `claude://claude.ai/chat/<conversation-id>` and `claude://claude.ai/project/<project-id>` (support.claude.com article 14729294); the ID has to come from CJ's side. CJ, 04:14: the console finds the Mediator's chat itself ("the console can grab all of mine cause it has access to all my projects through the sign in ... ill assign it back to the console"); the director brief and `mediator/CHAT.md` of 04:10 to 04:13 were taken out again.

Mediator chat: https://claude.ai/chat/b7fae905-66cb-3a38-a3de-78d565722f02

**A one-shot test of a new model (22 Dec, 13:01):** CJ asked for a brief to hand a new Claude model: a motion sandbox in ZBall's style that fixes legs, turns and pivots ("it'll be a one shot request for testing, and it'll likely fail"). The brief (in this chat) sends it to a branch of its own, `motion-oneshot`, never main; nothing in the game changes unless a task takes it later.

**How CJ likes it** (beyond the rules): no start texts for Agent chats in the Mediator's chat: the dashboard has them (22 Dec 00:44: "no need to quote the bot chat here, i've got it in the dashboard, saves you a paste"); just say which task says start. he expects research to settle what it can and hand him only real choices (21 Dec 18:28, on I7's twelve questions: "this sort of stuff i was hoping to clear out and lock down in the research"): a research brief ends with the few questions only he can answer, the rest decided on its recommendation. short answers, the finding first; he starts chats himself and trusts the wording; no folders or files to open, read results off his PC; say plainly when an estimate was wrong. He is often doing several things at once: take what you can off his list instead of asking again. He leans on a chat that knows him and lets it run for days, and asked to be pushed to change it. He plays at night. The long runs on his PC stay calm: 8 at once, 80 degrees was fine, 95 was not. He played on the main link while the swarms ran; he pastes text for other chats himself, so give it ready to paste.

**Reviewing, what works:** a worktree in /tmp with `node_modules` linked from the clone; `CHROMIUM_PATH` set to the headless shell under `/opt/pw-browsers/`. Off-check of a switch: the baseline from before its commit (`git show <commit>~1:tools/baseline.txt`), then `node tools/regression.js --node --set <switch>=0`. The regression has no 5v5 in it. The long runs are the check tasks' since 21 Dec (rule 18). Verdicts with `mediator/checks/verdict.py`, the time from `date`. Commit as "ZBall Mediator", straight to main. Never run a tool with `--help` to see its options: `stall-hunt.js` starts a whole night.

## Fresh looks (rule 26, on trial since 20 Dec; new lines go here, newest first)

- M178, written anew (24 Dec, 15:35): one helper. Caught: nobody named who moves him without the ball, so today's man could have run for the rebound; hand-overs measured a step at a time, so a glide over ten steps would pass; ten passes to nobody cannot be thrown; a stop condition that asked for the shot it let go; a wait before a shot nobody asked for. All in.
- M199 (24 Dec, 02:55): 29 seconds, 115,000 tokens. Caught: nothing held the long strides CJ picked F for; two pass lines had no limit; the crab walk was counted by the piece's name, not by what is drawn; the wait before a 180 had no line and its stop condition fought "Passes if"; I had changed the hand change he likes; the seven new dribbling pieces could dribble air too. All in.
- M193 (23 Dec, 15:06): 32 seconds, 125,000 tokens. Caught: he could run into the man, drift back and pass; the drift pushed against his own stick; one push asked to do two opposite things; no strength slider though he said "slight"; the harder stop never on its own though he said "both ways"; off the ball not covered; a run past the man would have been bent. All in. Right or wrong: open.
- M192 (23 Dec, 14:58): 35 seconds, 125,000 tokens. Caught: L2 does not brake harder, so CJ has to be told; a guard gliding in the crouch would have passed (his own complaint of 17 Dec); no limit on how far off he stops; nothing between going at once and after 1 s; facts against a target count; Red 1 in no line; the reach was mine, not his. All in; the reach taken out. Right or wrong: open.
- M196 (24 Dec, 00:15): 34 seconds, 136,000 tokens. Caught: throws under 135° would still have got the polite turn; "blended in" from 70% could have been a plain sum again; the halt and the rise out of it had no line; the plant could not reach 0.7 s within the cap of 1.4 times; his lock would have made the long stop deaf; two men doubled the measuring. All changed the task. Rejected: side to side deferred again (one move proves the way first; it comes right after). Right or wrong: open.
- M191 (23 Dec, 12:14): 37 seconds, 126,000 tokens. Caught: an uneven wait with no limit; when he may leave a stop or a turn; a gentle curve caught by the rule for a step; a held sharp turn without an answer; taps and flicks easier than his hands. All in. Right or wrong: open.
- M190 (23 Dec, 04:29): half a minute, 119,000 tokens. Caught: his rule for changing his mind was neither in nor put off; at the game's own 4.5 m/s all the far lines could have stayed far (two clips CJ called jogs cover that speed); a foot nailed down would have passed, which is his "tar"; the head was in no line; a leftover lean could have repeated every stride; a curve had no size. All in. Right or wrong: open.
- M179 and M181 (22 Dec, evening): three quarters of a minute, 123,000 tokens, one helper for both. Caught: M179's "Passes if" and its Spec said opposite things about a man he was already watching; nothing tested CJ with the ball or CJ as the guard; the shooter was told the guard's plan, not what he sees; standing and moving shooters were not counted apart; nothing told CJ that 2v2 may go the other way. All in. Rejected: that M179 is wider than a catch (the same list, the same fault). Right or wrong: open. **There are more than five lines now: show CJ, with a recommendation, at the next quiet moment.**
- M185 (22 Dec, 23:20): half a minute, 121,000 tokens. Caught: nothing before the push tested the flick as a hand comes, which is what CJ asked about; the all-or-nothing he feared could have passed; under 75 gets worse and nobody had told him; bots do not react to a hand. All in, the last one as a later step. Right or wrong: open.
- M183 (22 Dec, 20:50): a third of a minute, 118,000 tokens. Caught: the known blocked dunks could come in whole and pass; a covered shot a second later would have passed; nothing said other bots keep their old picture; other restarts could have been changed unseen; no number for a freeze. All in. Right or wrong: open.
- M176 (22 Dec, 00:44): a quarter of a minute, 110,000 tokens. Caught: nothing checked that the bots' version itself goes high (CJ: "still doesnt work"); no count of how often a real approach falls back to skimming; the clearance had no number to read; his own body not among the builds. All in line 3. Not taken: the online friend's dunk (one rule for every person). Right or wrong: open.
- M175 (22 Dec, 00:40): a quarter of a minute, 110,000 tokens. Caught: nothing said a far team-mate is reached (a pass flies `passRange` m); no line with the stick held for a move as Square is pressed. Both added. Not taken: the bounce and lob buttons and free play were not named (they are passes: a lob into space is the same complaint); the 1.5 m hand-off (a beside man is still "your ally"); a dead Square in 1v1 ("never ... into space"; told CJ). Right or wrong: open.
- M153 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: the promise was not true while the timed poke stays; a timed poke could have been counted as a touch; nothing tested that he keeps the ball after a light touch, nor that a guard still matters. All four changed the task. Right or wrong: right on what it named (a brush is kept, pokes are counted apart), and it missed what sank the task: the wait inside `knockLoose` (it opens no code, so it could not see it).
- M154 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: "swarmed" was not staged; the layup's own risk was not asked for; it could pass with nothing different on court; nothing in it learns. All four changed the task. Right or wrong: open.
- M158 (21 Dec 00:09): a quarter of a minute, 109,000 tokens. Caught: nothing said what a person does who stands beside the ball; no poke was staged; pokes and touches were not counted apart; that the ball comes loose as often as before was nowhere said. All four changed the task. Right or wrong: right: the staged poke on a person showed that without his 0.2 s every poke came straight back.
- M170 (21 Dec, 17:52): a quarter of a minute, 111,000 tokens. Caught: "a soft bounce" was a feel choice where the physics should decide; a man with his back to the passer not covered; no stop line for 2v2; an ordinary short pass to poor hands could be fumbled (asked of CJ). Rejected: "add it as a decision" (DECISIONS has it), the bots knowing the rule and the stat (CJ: "add it as a decision"; turnovers must count). Right or wrong: open.
- M172 (21 Dec, 17:50): a quarter of a minute, 111,000 tokens. Caught: no line showed open catch-and-shoot survives or how often he stays; a read that expects every helper to come could kill open shots again. Both changed line 3. Rejected: two games too few (its check has ten); the tool fix and taking out the smother not asked for (both found in M161's review, needed for the counts and for "counts once"). Right or wrong: open.
- M161 (21 Dec, 14:40): a quarter of a minute, 110,000 tokens. Caught: CJ's "a rule that they have to be moving" was never asked to be found; nothing tied it to his 1 to 3%; no line counted feet set in real games or shots over a real closeout. Those three changed the task. Rejected: that the closeout misread was not asked for (DECISIONS: "an open man judges rightly how open he is"). Right or wrong: open.
- M159 (21 Dec, 03:02): a quarter of a minute, 109,000 tokens. Caught: it tested that he sees the man, not that he does anything about it; swapping back and forth, and giving it up whenever a man is near, could have passed; losses were not split by cause. All changed the task. Right or wrong: open.
- M213 (29 Dec, 12:35): 28 seconds, 130,000 tokens. Caught: layups would have changed unseen by him; it went into the normal game before its check; a pass line held a live guard against fixed contests; nothing proved the guard toggles; the block toggle was half hidden by the perimeter rating (the contest takes the higher); New did nothing at 40 and 75 without saying so. All six right, all mended.

## The "Check M<n>" tasks that were never started (moved 23 Dec, word for word; their numbers are not used again)

CJ, 23 Dec 00:49: the long checks go to the director. What they were to run stands under "For the check" in the task each belongs to.

### M184: Check M183: what do bots do with a check ball now
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 40 minutes (10 writing, 30 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m183.js (new, if it needs one)
CJ: start | new chat | Tests what bots do with a check ball now, on more games: whether the instant shot is gone, and how often he still shoots over a man he sees.
Roadmap: as M183
Born from: M183, its check (Mediator rule 18)
Why: as M183
Question it answers: is the instant shot gone, and is what came in its place any better?
Could never produce: a set number of points after a check.
Passes if: every line below has its number, from the commit M183 names and from games its builder did not use.
Spec: `placeSee` off and on, ten games each of 2v2 and six of 1v1, half court, and four of 5v5; seeds 111 to 120. 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
Pass lines:
1. Shots within 1 s and within 3 s of a check, off and on: how open each was, and how many went in.
2. The first 3 s after a check, off and on: shot, drive, pass, dunk, blocked, lost; points of that possession.
3. How long he stands still after a check, in seconds; over his reaction and decision time (about 0.4 s) counts as a freeze: how many.
4. A game: points a possession, passes, steals, turnovers, shots by kind. One that moves by over a quarter: the reason, if you can find it.
5. Six checks as strips, off beside on, looked at; with any blocked dunk among them.
Reading rule: the spread over games. Report it at once if possessions after a check bring clearly less than before, or if one check in ten ends in a blocked dunk.
Results (Agent): -
Verdict (Mediator): -

### M180: Check M179: does a new guard go to where the man is
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 35 minutes (10 writing, 25 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m179.js (new, if it needs one)
CJ: wait | - | After M179 is built.
Roadmap: as M179
Born from: M179, its check (Mediator rule 18)
Why: as M179
Question it answers: does his guard really go to the man, and what did that do to the game?
Could never produce: a set number of stops.
Passes if: every line below has its number, from the commit M179 names and from games its builder did not use.
Spec: `freshEyes` off and on, eight games each of 2v2 and 5v5, seeds 91 to 98. 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
Pass lines:
1. At every change of the ball: how old is the picture he acts on, off and on. How many older than his own lag.
2. His first 0.6 s: how much of his way goes toward where he should be, how often he plants or turns back, how near he is at 0.6 s and at the release of a shot off the catch.
3. Off and on, a game: shots off the catch, open and covered, by men standing and men moving; steals; drives past him; points a possession. One that moves by over a quarter: the reason, if you can find it.
4. Six changes of the ball as strips, off beside on, looked at.
Reading rule: line 1 exact, the rest the spread over games.
Results (Agent): -
Verdict (Mediator): -

### M182: Check M181: is the hand he expects the hand that comes
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 55 minutes (15 writing, 40 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m181.js (new, if it needs one)
CJ: wait | - | After M181 is built.
Roadmap: as M181
Born from: M181, its check (Mediator rule 18)
Why: as M181
Question it answers: does he stop shooting over men he should have seen, without passing up open shots?
Could never produce: a set share of shots.
Passes if: every line below has its number, from the commit M181 names and from games its builder did not use.
Spec: `contestPlace` off and on, ten games each of 5v5 and 2v2, seeds 101 to 110. 10-minute games, IQ 100, `explore` 0, the same seeds off and on. In 2v2, shots within 1 s of a check ball are counted apart: there he acts on where men stood before the whistle, another fault (ZBallSwarm, job 5; seen on `main` by the Mediator, 22 Dec).
Pass lines:
1. Seen against real hand, all shots and by how smothered they really were; the make he expected against the make that happened.
2. Smothered shots a game, off and on; what he did instead, and points of those possessions.
3. Open men: how often they shoot off the catch, off and on, behind the arc and inside, standing and moving apart; how often he set up for a shot and pulled out. It must not fall by more than the spread.
4. The men he saw who never came, 2v2.
5. Points a possession, passes, turnovers, drives, dunks. One that moves by over a quarter: the reason, if you can find it.
6. Five smothered shots still taken and five passed up as strips, looked at.
Reading rule: the spread over games; line 3 decides against it whatever line 2 says.
Results (Agent): -
Verdict (Mediator): -

### M186: Check M185: how much does ball handling help against a hand
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 50 minutes (10 writing, 40 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m185.js (new, if it needs one)
CJ: wait | - | After M185 is built.
Roadmap: as M185
Born from: M185, its check (Mediator rule 18)
Why: as M185
Question it answers: does a good handler keep the ball more often, and by how much?
Could never produce: a set number of steals.
Passes if: every line below has its number, from the commit M185 names and from games its builder did not use.
Spec: 2v2 and 1v1, one team at 95 and the other at 50, sides swapped each game, ten games each (seeds 121 to 130), `handleTight` off and on; and four of 5v5 with everybody as he is. 10-minute games, IQ 100, `explore` 0.
Pass lines:
1. Of 100 hands that went, how many got there against 50 and against 95; pokes per 100 s of dribbling; off and on.
2. Dribbles lost off a man's body, the same way: a tighter dribble may help there too, or hurt.
3. Steals, turnovers, points a possession, drives. One that moves by over a quarter: the reason, if you can find it.
4. A person dribbling (scripted stick) at 50 and 95 against a bot guard: standing in front of him, driving at him, a crossover as the hand comes. And a person's man guarding a bot of 50 and of 95, no button and standing close.
5. Four pokes and four misses as strips, looked at.
Reading rule: the spread over games. Report it at once if hands almost never get there against 95 (under 1 in 50) or mostly do against 50 (over 1 in 2).
Results (Agent): -
Verdict (Mediator): -

### M171: Check M170: are only the passes fumbled that came too soon, and what does it do to the game
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 50 minutes (15 writing, 35 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m170.js (new, if it needs one)
CJ: wait | - | After M170 is built.
Roadmap: as M170
Born from: M170, its check (Mediator rule 18)
Why: CJ, 21 Dec 04:41: "under 200ms, he fumbles the pass. or at least based on handles rating, this time may increase or decrease".
Question it answers: is every fumble one that he could not have held, and is the game still good?
Could never produce: a set number of fumbles.
Passes if: every line below has its number, from the commit M170 names and from games its builder did not use.
Spec: `fumbles` off and on, ten games each of 5v5 and 2v2, seeds 91 to 100. 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
Pass lines:
1. Every pass that reached its man: its time against his hands' time; caught or fumbled: how many against the rule (0).
2. Fumbles by distance and by handles; who has the ball then; how often it happens twice in a row.
3. Do bots throw fewer hard short passes than with it off?
4. Off and on, a game: passes, turnovers, catch-and-shoots, points a possession. One that moves by over a quarter: the reason, if you can find it.
5. Ten fumbles as strips, looked at.
Reading rule: line 1 exact, the rest the spread over games.
Results (Agent): -
Verdict (Mediator): -

### M164: Check M154: is the risk he sees before a dunk the risk there is
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 60 minutes (20 writing, 40 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m154.js (new, if it needs one)
CJ: wait | - | After M154 is built.
Roadmap: as M154
Born from: M154, its check (Mediator rule 18)
Why: CJ, 20 Dec 21:46: "are you just proposing we add that into what they're capable of doing": yes.
Question it answers: when he sees much risk, is he blocked more often?
Could never produce: a set share of dunks, blocks or passes.
Passes if: every line below has its number, from the commit M154 names and from games its builder did not use.
Spec: `dunkRisk` off and on, ten games each of 5v5 and 2v2, seeds 61 to 70. 10-minute games, IQ 100, `explore` 0, the same seeds off and on. `tools/dunk-block.js` reads the dunks.
Pass lines:
1. The dunks in groups by the risk he saw: the more he saw, the more were blocked, and what he saw is about what happened. The same for the layups and the passes out that he chose instead.
2. Off and on, a game: dunks, layups, passes out of a dunk, blocks, points a possession, and what he does instead. One that moves by over a quarter: the reason, if you can find it.
3. Ten dunks he called off or turned into a pass, looked at: was there a man?
Reading rule: the spread over games; say how many dunks stand in each group.
Results (Agent): -
Verdict (Mediator): -

### M166: Check M122: does the team with the night's prices beat the team with ours
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 40 minutes, then about an hour on CJ's PC        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m122.js (new, if it needs one)
CJ: wait | - | After M122 is built.
Roadmap: as M122
Born from: M122, its check (Mediator rule 18)
Why: CJ, 18 Dec 22:01: "a night of exploring is better than a night of our opinions".
Question it answers: do bots win more when the price of a drive and a pass comes from results and not from us?
Could never produce: a better way to drive or to pass.
Passes if: every line below has its number, from the commit M122 names and from games its builder did not use.
Spec: `nightWorth` for one team, the other without it, the sides changed every other seed, `explore` 0, at least 600 games on seeds the fit did not use. They run on CJ's PC by the .cmd M122 leaves ready: ask him to start it (Waiting for CJ), then read them.
Pass lines:
1. Points a possession of the one team less the other, with the spread from drawing games again.
2. The same games: shot mix, turnovers, possession length, balls carried out; and drive-and-kick plays still there (CJ loved one, 18 Dec 20:19; `pass-fate.js` counts them).
Reading rule: line 1 must beat its own 95% spread; if not, say so plainly.
Results (Agent): -
Verdict (Mediator): -

### M167: Check M111: does the number shown from behind the board come true
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 50 minutes (15 writing, 35 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m111.js (new, if it needs one)
CJ: wait | - | After M111 is built.
Roadmap: as M111
Born from: M111, its check (Mediator rule 18)
Why: CJ, 19 Dec 01:18: "the baseline is during a watch session, the bot doesn't go for a shot behind the backboard and it shows 80% and the trajectory is as if the backboard doesnt exist".
Question it answers: is the chance he is shown the real one, and do bots act on it?
Could never produce: a way over the board where none is.
Passes if: every line below has its number, from the commit M111 names and from games its builder did not use.
Spec: `boardShot` on, and off beside it in line 3. Seeds 1 to 10 for the games.
Pass lines:
1. 558 planned shots from in front (`node tools/calibrate.js --verify-only`, under a minute): as before.
2. From behind the board, the whole grid of spots, 100 shots a spot: shown against real within 5 points in every spot group; how many spots have no way over.
3. 5v5, off and on: shots from behind the board, shown and real; points a possession.
4. Five shots from back there as strips, looked at: do they go over the board?
Reading rule: 100 shots a spot give about 5 points either way.
Results (Agent): -
Verdict (Mediator): -

## Pass lines of the open tasks before they were trimmed (23 Dec, word for word)

**M178**

Pass lines, before the push (about 10 minutes of running in all):
1. Regression with it off and on: the same as the baseline both times, and the baseline is not recorded again. `npm run check` exit 0, or each step that fails named with whether it fails on main without this.
2. What the game itself draws (not what the module returns), 60 s watched, off and on, seeds 211 (2v2) and 212 (5v5): legs of two men meeting a minute; planted steps that slid over 5 cm; ankles over 18 m/s against the body, a man a minute. On: at most 5, 1% and 5. (The Mediator's figures on other seeds: 22 to 76 today and 0 to 3; 4 to 23% and under 0.5%; 62 to 106 and 2 to 3.)
3. While no other layer has the legs, the ankles drawn are within 1 cm of the module's own.
4. Each handover (run to jump shot and back, gather to dunk and back, catch, pivot to dribble, block, check-ball reset): no joint moves further in one picture than it does with the switch off, five of each.
5. The same run drawn at 30, 60 and 144 pictures a second: the footprints agree within 2 cm.
6. Strips at 10 pictures a second, sandbox and game side by side, for a jog, a sprint, a stop, a 90 and a 180 cut, a defensive slide, both pivots and a finish, and CJ's log of 19 Dec 00:38 (`mediator/buglogs/2026-12-19-0038-5v5-skate.json.gz`) off and on; looked at, and what still differs from the sandbox said in words.
7. The time a picture takes in 5v5, off and on.
Reading rule: lines 1 and 3 exact. Stop condition: if the game's result moves at all, or the arms cannot sit on the new body without breaking the shot (check:shotref), stop and show it.

**M179**

Pass lines, before the push (Agent, about 5 minutes of running in all):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. `--guard`, one game each of 2v2 and 5v5 (seed 81), off and on: how old the picture is at each change of the ball. On: never older than his own reaction and IQ lag; and for each picture taken over from another job, that he had that man in view then.
3. The case of seed 81, 117.2 s, staged off and on: his path in the first 0.6 s, and how far he is from the man at the release. Then the same with a guard who was already watching that man: he must not be later than off. Then with a person's player catching the ball and a bot becoming his guard: the same.
4. One game each off and on: how near the guard is 0.6 s after a catch, how often he plants in that time, and how many open men behind the arc shot off the catch.
Its check: M180
Reading rule: lines 1 and 2 exact; the rest the spread over games. Stop condition: guards get there later on average than before, or open shots off the catch all but go: stop and show it, do not tune.

**M181**

Pass lines, before the push (Agent, about 5 minutes of running in all):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. Staged, off and on: a man beside him who will be in front at the release; one in front who will have run past; a guard 3 m off who stops at his place; the same guard flying at him, once as a bot and once as a person's player; three men closing. The hand he expects beside the hand that came, and what he chose.
3. `node tools/catch-why.js --sum` and `--read` on two games each of 5v5 and 2v2 (seeds 87 and 88), off and on: how well the seen hand goes with the real one (0.53 as it was; 0.91 is a ceiling nobody can reach); on shots really smothered, seen beside real and how many a game; the 2v2 men he saw who never came.
4. From the same games: open men behind the arc who shot off the catch, standing and moving apart, off and on; how often he set up for a shot and pulled out; and what he did instead of a smothered shot (drive, pass, held it) and what it brought.
Its check: M182
Reading rule: line 1 exact; the rest the spread over games. Stop condition: open men, or men standing still, shoot off the catch less than before by more than the spread: stop and show it, do not tune.

**M185**

Pass lines, before the push (Agent, about 5 minutes of running in all):
1. Switch off, and switch on with everybody at 75: the regression equals the baseline. `npm run check` once (`check:crossover` and `check:dribblescale` are in it or run beside it).
2. At handling 50, 75, 95: how high and how far out the ball is, how long it is out of his hand in a bounce, how long a front crossover takes.
3. `tools/poke-hand.js` staged at 50, 75, 95, a guard in front of the ball at 0.8, 1.0, 1.2 and 1.4 m, ten starts each: how many are taken and how soon. From close 95 still loses it; further out 95 keeps some that 50 loses. Between "always" and "never" there has to be a stretch where it depends on the bounce, at 50 and at 95: if it goes from ten to none in one step, take steps of 5 cm there and show it. Then the flick: the guard's hand sets off, and 0.1, 0.2 and 0.3 s later the stick calls a crossover, at 50, 75 and 95, from ten points of the bounce each: how often the ball is saved, how often the flick had to wait for the ball to come back up, how long.
4. One 2v2 game, one team 95 and the other 50: hands that went, hands that got there, dribbles lost off a body.
5. A strip of the same dribble and the same crossover at 50 and 95, looked at: does the hand stay on the ball, does it look like a dribble?
Its check: M186
Reading rule: lines 1 and 2 exact. Stop condition: at 95 nothing is ever taken, or at 50 everything is, or the flick saves no more balls at 95 than at 50: stop and show it.

**M170**

Pass lines, before the push (Agent, about 5 minutes of running in all):
1. `fumbles` 0: the regression equals the baseline. `npm run check` exit 0.
2. Staged: the same pass from 1, 1.5, 2, 3 and 5 m to a man with handles 50, 75 and 99, a bot and a person's man: when it arrives, his hands' time, caught or not. Every one by the rule. And once to a man with his back to the passer: say what happens (his hands' time runs from the passer's beginning; a man who cannot see it is the "what a player can see" plan's, not this task's).
3. Two games each of 5v5 and 2v2: how many are fumbled, from how far, who has it then. Three as strips, looked at: you see why he did not hold it.
Its check: M171
Reading rule: lines 1 and 2 exact. Stop condition: more than one pass in ten is fumbled in 5v5 or in 2v2 although bots know the rule: stop and say why.

**M154**

Pass lines, before the push (Agent, about 5 minutes of running in all):
1. `dunkRisk` 0: the regression equals the baseline. `npm run check` exit 0.
2. Staged: nobody near, he sees next to no risk; a big man set under the ring, much risk; the same man a step late, between the two. Two men who close in after he has gone, and a team-mate left free: he sees the risk rise, and throws the pass when it is worth more to him than the dunk; with nobody free he goes on or lays it up. Show what each choice was worth: the one worth most is the one he takes.
3. Two games each of 5v5 and 2v2: the dunks in three groups by the risk he saw, and how many of each were blocked.
Its check: M164
Reading rule: the spread over games. Stop condition: after (1) and (2) the groups still do not differ: his guesses hold nothing to judge by; stop and say so.

**M122**

Pass lines: 1. Off: regression same as baseline; `npm run check` passes; re-recorded with it on if it differs. 2. The table, and beside it how often each kind is chosen, off and on, in 4 games.
Order (rule 18): both before the push. The games of its check run on CJ's PC by a .cmd you leave ready (about an hour).
Its check: M166
Reading rule: M166's line 1 must beat its own 95% spread. If the team with it does not win there, the switch goes to 0 with the verdict, and M166's Results say what a single try could not show (everybody doing it at once; defences that adjust). No second set of numbers by hand.

**M111**

Pass lines: 1. Off: "same as baseline"; on: re-recorded; `npm run check` passes. 2. From behind the board, five spots, 100 shots a spot: shown against real within 5 points. The calibration itself is building, not testing: say what it takes before starting it.
Its check: M167
Reading rule: 100 shots a spot give about 5 points either way. Stop condition: 2 hours.

## DECISIONS, three rows replaced on 23 Dec (word for word)

| On trial: one helper takes a fresh look at each task that changes how the game plays, before it says `start`: CJ's words against the task text, one pass, 5 minutes at most, never holding a task up. After five tasks CJ sees what it caught and what it cost, and decides. [CJ, 20 Dec 15:09: "agree, assuming "a little usage" doesn't end up meaning task delays, more wrong inputs and a little more than a little usage"] | `mediator/TASKS.md` Mediator rule 26 |
| Quick checks (about 5 minutes), push, CJ looks. Each task that changes how the game plays has a second one, "Check M<n>: ...", in a chat of its own: it runs the long tests on the commit the build names, on seeds the builder did not use, and changes nothing in `src/`. The Mediator reads both, gives each its verdict and runs things itself for about 10 minutes at most; what needs more becomes a measure-only task. Tools, looks and measuring get no check. After five checks CJ hears how long the reviews took and what the checks caught. No overnight run takes a change whose check is not closed. [Agreed by CJ, 21 Dec 03:15: "Long tests get their own chat, so your reviews stay short"; CJ, 19 Dec 01:59, on the quick ones: "35 mins, really?"] | `mediator/TASKS.md` Mediator rules 2, 4, 7, 8, 12, 18, 23, Agent rules 3, 10, 14, 17; `CLAUDE.md` Testing |
| The Checker is a job on the branch `lab`, run by the director: after every five verdicts the Mediator puts up a topic with one checker job; it judges the tasks again before it reads the verdict, reviews and stops, no ideas, no rules; the Mediator answers every finding the same turn. A trial here before BOTBREAK and ZBowling get it. Replaces "runs only when CJ asks" (20 Dec). [CJ, 22 Dec 16:57: "The Checker earns its keep: of its 5 findings, 3 were real faults that became work"; "it runs only when I ask and by copy-paste both ways"; "It reviews and stops: no ideas, no rules"] | `mediator/TASKS.md` Mediator rule 27; `HANDBOOK.md` on `lab` |

## The three sets of rules as they stood on 23 Dec 01:11, before `mediator/SHARED.md` (moved 23 Dec, word for word)

### The Agent's rules

Read these with `python3 mediator/task.py M<n>`: it prints them, the rules for both and your task. You don't need the rest of this file.

1. Before building, compare CJ's quoted words with the Spec. If building it wouldn't give him what he said, or it is unclear, wrong or rests on data that may not exist: write that under Results, ask, and stop. Build only what the Spec says.
2. **Prove what the "Passes if" needs, and no more** (CJ, 23 Dec 00:49: "the agent builds, the mediator confirms, the checker does the long crap"):
   - the action done once the way CJ would do it, at the size that matters;
   - one test that fails before your change and passes after it;
   - the quick test suite: `npm run check` once, and the regression with the switch off equal to the baseline;
   - the one or two older tests that share the code you changed.
   No grid of sizes, modes and older tests, no whole matches, no overnight runs, unless the task is about exactly that. What the task lists under "For the check" is not yours to run.
3. Never edit the Mediator's sections. Never set Done or Not done. Set In progress when starting, Ready for review when finished, Waiting for CJ when the work stands still until he has looked or answered.
4. Report failures plainly, the first time; correct mistakes in Results with the wrong text left visible.
5. **Results, short:** the commit to test, the files changed, the commands with their numbers before and after, the seeds you used, what you did not do or could not check, what is still wrong, what you only counted and did not watch. On `main`, straight in this file.
6. A finding that needs more work goes under Results as a proposed follow-up; the Mediator decides whether it becomes a task.
7. **The Agent suggests, it does not decide.** Proposals reach the Mediator under a task's Results or as a bullet in the proposals list of `docs/STATE.md` "Now". Record only CJ's own answers in `docs/DECISIONS.md`.
8. **Keep to the size.** A small task takes its Size, not three times it. Well past it, or about 30 minutes with no progress: push what works, write where it is stuck, set Ready for review with `Result: error` (or `mostly`) and tell CJ.
9. **Report a hitch the moment it starts:** one line to CJ as soon as you know it will cost more than about 10 minutes, with what you try next. (CJ, 18 Dec 00:03: "it should report back as soon as it hits an extended hitch".)
10. **Push as soon as your lines hold, put the check up, and stop.** After the push that sets Ready for review, run `python3 mediator/check-up.py M<n>`: it puts a blind check of your build in the director's queue (branch `lab`). Say what it printed. If it fails, say so and leave it to the Mediator. CJ can play the build meanwhile.
11. **Let CJ see it while it is being built.** When he is around, push the first version that can be seen, rough, behind its switch, as soon as it runs (aim for 10 to 15 minutes; the regression off is the only check before it), and tell him in one line what to look at and what is still wrong; again at each step that changes what he sees. If it cannot be seen yet, send a still. Build on while he looks; what he says comes first.
12. **The Result line**, in the commit that sets Ready for review: `Result: done | <one plain sentence>`. `done`: every line that was yours is met. `mostly`: it works and is pushed, but a line is missed or a part left out, and the sentence says which. `error`: stuck, broken or stopped, and the sentence says where. A commit changes the status of one task only.
13. **One chat, one task:** the M number CJ gave you. Others may be building beside you, so:
   - Before starting, pull. If your task is neither Open nor In progress from your own earlier stage, or a task In progress names a file of your `Area:`, tell CJ and stop. Then push In progress at once.
   - If you must change a file outside your Area, say so in the Results.
   - Before every push, pull again. If main's play changed meanwhile, run the regression again on the merged code. `tools/baseline.txt` is never merged by hand: take main's, record it again from the merged code, and say so in the commit.
   - In `docs/STATE.md` "Now", write only the bullet of your own task.
   - Once it is Ready for review, stop. Answer what is asked about it there; take no second task.
14. **CJ reads the dashboard, not your chat.** When you set In progress, set `CJ: -`. When you stop for him, set Waiting for CJ and, in the same commit, `CJ: look | its chat | <what to try and what to look for>` or `CJ: answer | its chat | <the whole question, with your recommendation>`; push, then say the same in chat. Once he has answered: In progress and `CJ: -`.
15. **Your chat will be deleted after the verdict.** Before Ready for review, everything worth keeping is pushed or in the Results.
16. **Never fix behaviour by adding a rule, threshold or timer that hides it.** Find the fact the code got wrong and fix that. If a tuned number really is the answer, say so and why.
17. A new or changed behaviour goes behind its Switch, on by default (`CLAUDE.md` "Switches"). `NIGHT_OFF` in `tools/stall-find.js` holds it out of a night of games until the verdict, where the task says so.

### The Mediator's rules

The rules as they stood until 22 Dec, with CJ's words and the reason behind each, are in `mediator/HISTORY.md`, "The Mediator's rules, as they stood on 22 Dec". There is one branch, `main`; in older text "Animation" and "/test/" mean main.

1. **Writing a task.** Read `docs/DECISIONS.md` and `docs/review-lessons.md` first. **Why** quotes CJ's own words with the date; a Spec that cannot be traced to his words or a recorded decision is not ready. **What a body can do is the same for a person and a bot**, unless he said otherwise in so many words. If part of what he asked for is put off, that part is written down the same turn.
2. **One problem a task**, ending in something CJ can try within hours or a number that decides a question. A new problem starts with a measure-only task for an Agent, from his real play; the Mediator itself looks for about 10 minutes at most, then writes the task.
3. **Pass lines** are checkable and judged against a reference CJ has approved, never against numbers the Agent picks. They ask only for what "Passes if" needs (Agent rule 2). What takes long goes under "For the check".
4. **No contradictions** between the lines. The **Reading rule** is written before the results exist: the noise margin and a stop condition.
5. **Switch:** what the new behaviour goes behind; with it off the regression equals the baseline exactly.
6. **Expected in CJ's game:** what he should see, written before he plays.
7. **Check the evidence itself**, not the summary: the diff, the files, the numbers, the pictures. A comparison tool is trusted only after it shows zero against itself and fails on a known-bad case. The Mediator does not run the Agent's tests again, nor the long ones (rule 18).
8. **Verdict:** against CJ's words in the Why first, the Pass lines second. Done or Not done, with reasons. A count that moves by more than a quarter has a reason before Done. The commit with the verdict takes the task's bullet out of `docs/STATE.md` "Now" and its switch out of `NIGHT_OFF`. A fix is a new task. When his game disagrees, write it under the task and in `docs/review-lessons.md`.
9. **Nothing CJ asks for is lost.** Every request goes into `docs/asked-for.md` the same turn, in his words with the date, and leaves it only as a task or by his dropping it.
   His ideas come in chat; in the "Ideas for the Mediator" list of his "ZBall briefing" doc; and on the branch `ideas` (one file an idea in `new/`). Look in both places at the start of every chat, and in `ideas` each time you pull. Copy each word for word onto the list, move the file to `taken/` with a last line `Taken: <STATE> | <what is done about it> [M numbers]`, and push that to `ideas` only. After every commit that writes, starts or closes a task from an idea: `python3 mediator/checks/ideas-status.py <checkout of ideas>`, and push. An idea in the briefing doc moves to its Taken table. An unclear one becomes an `answer` line. Never reword, never delete; an idea is something to write down, not an order. Before telling CJ where things stand: both places first, and name each idea taken since the last time.
10. **"Passes if"**: one plain sentence, "this passes if ..., because you said ...". CJ confirms or corrects it; opening the task's chat is his yes.
11. **Two misses, then outsiders.** Not done twice, or turned down by CJ twice: no third build. The Mediator writes a blind brief with the claim, the raw evidence and its concerns; two fresh chats argue for and against; the next task is built on what they agree on.
12. **Every task has a size** in minutes, the Agent's working time with its quick tests, set from a count of the work and from past tasks. The verdict records the actual time beside it.
13. **New switches are on by default**, finished or not, so CJ can play it.
14. **The archive only grows.** Use `mediator/checks/verdict.py`; count the `## M` headings before and after.
15. **Intent lines:** every task and overnight run carries **Question it answers**, in CJ's words, and **Could never produce**. If that is what he wants, stop and ask him.
16. **One follow-up without CJ.** Every task says what it was **Born from**. A task from his words may have one follow-up without him; a second one, or a follow-up of the follow-up, waits for his yes, quoted with its date. A fix after Not done counts as one; a check does not.
17. **Roadmap line:** the line of CJ's Roadmap it serves (his "ZBall briefing" doc); if none, why, and it waits for his yes.
18. **Proving is split three ways.** (CJ, 23 Dec 00:49: "the agent builds, the mediator confirms, the checker does the long crap cause it's autonomous inside the R/D chat".)
   - **The Agent** proves only what the "Passes if" needs (its rule 2), pushes, and puts the check up. CJ plays it from that push on; he is told it is not fully checked yet.
   - **The Mediator confirms by using it like a player**, before it passes anything. It does not re-run the Agent's tests or the long ones. BOTBREAK's rule 19, word for word: "Use it before you pass it (23 Dec 2026). On 22 Dec the Mediator passed M49, whose held ball slid 40 cm by itself, and M68, which put the whole loading wait in CJ's face; he found both within minutes of playing. Both reviews had run the Agent's tests again and looked at its pictures, and nobody had done what a player does. So for anything he touches: do the action yourself in the browser, then hold still, let go early, press a little off, close it and open it again. Measure what moves that shouldn't, and how long he waits, before and after. A number in the Results that allows a slip or a delay ("within 18%") is a question to answer, not a pass."
   - **The director's checker does the long part** (rule 27): grids, every size, whole matches, test games.
   - **The verdict comes once the check has landed and its findings are answered.** What it finds that the build doesn't fix becomes a new task. Asked for a review before that: do the player's part, say what is still out, and wait.
   - **A task that changes the same files waits until that check has landed and been answered**, so nothing is built on an unchecked build. (CJ, 00:56: "the checker gets the grace period to look over the files before more are changed. it gives a similar lock out period, but ensures i get access to test it".) An overnight run never takes a build whose check is not answered: its switch is off for the night.
   - There are no "Check M<n>" tasks any more (until 22 Dec they were tasks of their own).
19. **Owner, Result, Waiting for CJ.** Directly under the Status line of every task: `Owner: <one word>` (`nobody` = parked, `mediator` = the Mediator's to rewrite) and `Result: -` until the Agent fills it; the verdict does not change it. A commit changes the status of one task only, the move to the archive included.
20. **One chat per task.** Its text must stand on its own. Rework is a new task. **`Area:`** names the files it is expected to change; two tasks that share a file do not run at the same time. `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` and the docs are shared by all and not listed.
21. **The CJ line: `CJ: <word> | <where he pastes> | <one plain sentence>`**, or `CJ: -`. `start`: he can open its chat now (`new chat`). `look`: he tries something. `answer`: one question, in full, with the recommendation. `wait`: not yet, and why (`-`).
   `start` goes only on tasks that may all run at once: no file shared with each other, with one In progress or Waiting for CJ, or with a build whose check is not answered. Go through all the CJ lines at every verdict, new task and answer. A line goes the same turn he answers.
   What waits on him and is not a task stands under "Waiting on CJ, not a task": `### <name>` and its CJ line; text for him to copy in a block fenced with `~~~` under it; `After: the research queue` holds it back while research runs. `Ready for review` needs no line: it means "Review M<n>." The console holds the texts he copies.
22. **When a chat may be deleted:** once its task stands in the archive on `main`, Done or Not done. CJ deletes it himself. A topic on `lab` is shown as waiting for a review until `Read by the Mediator: <date, time>` stands under its heading in `QUEUE.md`; a job that says `Stuck: <why>` is the Mediator's to sort out, then `python3 job.py free <job>`.
23. **Reviewed means finished.** It closes on evidence, never "until CJ has played it"; a small miss is accepted with the reason or becomes a task at once. A task waits for him only if his answer changes what is built next, or only he can do the step. No chat starts itself. What he might like to see goes under "Worth a look". Closed means the evidence held, not that he likes it: whatever he turns down later opens a new task and a row in `docs/review-lessons.md`.
24. **The form is frozen; CJ is told before it changes:** the Status words; the Owner, Result, Area and CJ lines; "Passes if"; the section headings of this file; the "Taken:" line on `ideas`; the text a new Mediator gets. The shared write-up: "Connecting a project to the agent console", https://claude.ai/artifact/Mv6NBmkNJNXjUTh5q1xCXS.
25. **A new Mediator from the dashboard.**
   - **When:** after about 6 to 8 reviews, or once a night of games is read. At a clean point: nothing Ready for review, nothing running. The Mediator sees the time itself and says so.
   - **Before:** the handoff rewritten, never added to, with `Handed over:` and the time, **In the middle of**, **Not sure of**, **Only this chat knew**, **How CJ likes it**; the old one moved to `mediator/HISTORY.md`; all pushed; `python3 mediator/checks/handover.py` says READY.
   - **The line:** `### New Mediator` under "Waiting on CJ, not a task", and `CJ: start | new chat | Good time for a new Mediator: everything is written down.` The console holds the text he pastes. After that the old one writes nothing more.
   - **The new one:** takes that entry off, writes `Taken over:` with the time in the handoff and deletes its `Mediator chat:` line, in one commit, before anything else; then both idea places; then tells CJ where things stand. CJ deletes the old chat once that answer is right.
26. **A fresh look before `start`.** (Kept by CJ, 23 Dec 01:11: "yup keep the helper".) Once, for a big task that changes how the game plays (new behaviour or several files; not a small fix to one fact): one helper gets CJ's words and the task text, nothing else, and says what he asked for that is missing, what was added, and what could pass and still annoy him, each point quoting his words or a line. One pass, 5 minutes at most; the Mediator decides. One line a look in `mediator/HISTORY.md`, "Fresh looks", with whether it was right.
27. **The Checker is a job on `lab`, one build at a time.** (CJ, 23 Dec 00:49: "that way i get a build ASAP, i can look at it and point them in the right direction. a quick message to R/D confirms it and reports back accordingly".)
   - **When:** as soon as a build is Ready for review. The Agent puts it up with `python3 mediator/check-up.py M<n>`; the Mediator looks at every pull that it is there, and puts it up itself if not. The script writes a brief that says only what was asked, the commit, and the task's "For the check" lines: no findings, no opinions. Measure-only tasks get none.
   - **How the thread does it:** HANDBOOK.md on `lab`, "A build check". Its results start with one line: how many minutes the setup took before checking began. It reviews and stops: no ideas, no rules.
   - **When it is Done:** the Mediator reads `results/NN-check.md`, answers every finding the same turn under "Checks" in `docs/review-lessons.md` (fixed, made task M<n>, or rejected with the reason; right or wrong once known), gives the verdict (rule 18), and adds `Read by the Mediator: <date, time>` under the topic's heading.
   - **After five builds this way**, put in the handoff for each: how long it took against its Size, and what CJ, the Mediator and the checker each found.
28. **Research runs on `lab`, by the ZBall Director.** A question becomes a topic: a brief `briefs/NN-name.md` (CJ's words with the date; Known; Find out, numbered; Read: the files of main it may open) and a researcher row and a checker row in `QUEUE.md`. Nothing that decides what gets built goes in a brief, and no findings in `QUEUE.md`. CJ gives the director its go. When the check is Done: read it, tell CJ what it means, update the tasks that wait for it, add the "Read by the Mediator" line. Nothing is built from an answer whose check is not Done; if the check found a real problem, ask CJ whether to run it again.
29. **Park and pick up.** "park": an entry `### Parked: <topic>` under "Waiting on CJ, not a task" with `CJ: answer | mediator | <what we agreed and what's still open>`, push, reply "Parked." and stop; one entry a topic. "Picking up: <topic>" or "where were we?": catch him up in a few lines with the recommendation, then take the entry off.

### Rules for both

- **One task at a time.** No chat starts itself, names the next task or hands one out. CJ plays what is there and picks when to go on.
- Pull, then re-read the Status and CJ lines of this file before telling CJ the state; never answer from chat memory.
- **Counting can't show how something looks or feels.** Say what you watched, or that you only counted. (M129 passed on counts, and CJ saw bots freeze.)
- Talk to CJ in plain words: non-technical questions, the options laid out with a recommendation, written as if he has been away for days. The Agent says "M3 is ready for the Mediator's review", with no claim about what he will see.
- All state lives in the repo; no copies in the claude.ai projects' files.
- **Branches:** whoever makes one deletes it once its work is in main; better make none. One that cannot be deleted goes on "Branches that can go" in `docs/old-branches.md`.

## Handoff kept from 21 to 23 Dec (moved here 23 Dec 04:35)

Taken over: 21 Dec 2026, 17:43
Handed over: 21 Dec 2026, 18:05 (that one, whole, is in `mediator/HISTORY.md`, "Handoff of 21 Dec 18:05, with its additions to 23 Dec")
Mediator chat: https://claude.ai/chat/b7fae905-66cb-3a38-a3de-78d565722f02

**In the middle of:**
- **The new way of proving (shared "Agent, then you, then the check", 23 Dec):** topics 01 to 03 on `lab` are read. **After five builds, one line each here** (time against Size, the check's setup, what CJ, the Mediator and the checker each found):
  1. M183: 28 minutes against 35; setup 1 minute, check 25. CJ: nothing yet. Mediator: Red's bot shoots over him at every check, jumping halves the chance, hands up does nothing. Checker: the same from 472 checks, the step into his man, blocked dunks for Blue's bot, scoring up a quarter, a freeze with fouls on.
- **The order of the tasks that share src/bot.js**, one at a time, each after the check of the one before is answered: M189 (says start; the fix of M179, Not done 23 Dec 04:10: guards see right but ran past their man), M187, M181, M185, M154, M170 (the Mediator rewrites it first with CJ's catch answers of 21 Dec 23:47), M111. M190 and M178 share no file with them. **Told to CJ, 23 Dec 02:10: M179 (now M189) may run while he plays; M181 and M185 wait for what he says about the swarm build** (its `contestHand` and `shotPhys` change what they build on).
- **The new body, so that it does not loop (CJ's fear, 23 Dec 02:41):** the recordings of a real player take our man's place in the sandbox, one move a task, each steered and judged by CJ in its own chat (as in M188, Done 23 Dec 04:45), all on the branch `motion-oneshot`. The formula man is not shaped once more. The order: **M190 the jog (start)**; then start and stop, with his rule for changing his mind in a step (the short moment, on to 70%, the blend) and its three sliders (Start 1 and 2, Stop 1, and Stop 3 without the flailing arms); tight turns (only 102_03 is plain movement); the run (thin: Run 1 and the end of Run 6; look for more first); stance, slide and defensive zig zag; the feint and the flicked stick, with a goal for his eyes, so that a flick moves him across and does not turn him round (FG1 to 3; CJ: "our man has no context of purpose"); the pivot; feint clips 5 and 6 as catch, look, bring across, go. Last M178, the port, rewritten for it. What each clip is good for, in his words: M188 in the archive, "CJ, move by move". Never ask him for a number; ask him what looks wrong. Pages: https://claude.ai/artifact/6Poj2zzWRfz5BDHN5rbgTU (real beside ours), the old sandbox https://claude.ai/artifact/YKvRhPiESZ7ob19jEePaQg.
- **The swarm build:** everything of ZBallSwarm is on the branch `swarm` (`SWARM.md` there); CJ may delete the old repo and its chat. His play link (https://claude.ai/artifact/BVocqJfFGbVmr3ZTQ8xoRd) holds `all3`. Pieces come in one at a time, picked from what he feels; no round 4. Its own warning: too many open dunks in 5v5 with `planBody`.

**Not sure of:** whether shooting is too easy (5v5 threes with a man within 1 m go in 45% against 50% open, M163; M183: 8 of 12 over a man standing there): CJ's call when shots by physics comes in. Whether the swarm's pieces play as well as they count: nobody watched.

**Only this chat knew:**
- CJ, 21 Dec 02:07: "feels like you're doing work that should've been a task": tracing a cause is an Agent's. Take what he answered off his list the same turn.
- A push once failed in silence for three hours (22 Dec): never hide a push's errors; after each, `git status -sb` must not say "ahead".
- The sim and `tools/regression.js` read only the first `--set`: every key in one, comma-separated. Never run a tool with `--help`: `stall-hunt.js` starts a whole night. More than two heavy programs on two cores is slow, not broken.
- Running things: `CHROMIUM_PATH` set to the browser under `/opt/pw-browsers/`; a switch's off-check wants the baseline from before its commit (`git show <commit>~1:tools/baseline.txt`). More of it: the old handoff, "Reviewing, what works" and "Only this chat knew" (CJ's PC as a workshop, the sim's review, the data kept there).
- No learning night until the sim is close and the false rules are out of the game (CJ, 19 Dec 16:34; the old handoff, "Learning").

**How CJ likes it**: short, the finding first, one question at a time with a recommendation; no start texts in chat, only which task says start; research settles what it can and leaves him the real choices; say plainly when an estimate was wrong; text for other chats ready to paste. He does several things at once, plays at night, and leans on one chat for days: take things off his list. He would rather try a first version and change it than settle everything first (22 Dec 23:16).

## Moved out of the handoff, 25 Dec 2026, 13:13

Before that, (24 Dec, 17:28): M178 is Done on its check; M202 (his shot on CJ's timing, the hoop in the picture, A6 into the game) and M201 can both start, they share no file; topics 26, 27 and 29 are done and read; CJ picked P on The sprint 2 (24 Dec 19:42): M203, which can start; on How he carries himself 1 he picked B, way one of M201 ("none of them are excellent"): but ten minutes later turned all three down as basketball players (23:14, DECISIONS): **topic 33 comes before anything else on his looks**, and `carry.js` does not go to `src/newman/` until it is answered; M203 (sprint) and M205 (bar, L2, camera) run on, what they make sits on top; H of One against one 1 (the guard searched all the time) is out (CJ 24 Dec 19:57), on One against one 2 he likes guard L (24 Dec 20:23: today's guard with a mended place to stand and a dribble that shields); topic 30 is done and read; topic 31, the third round, runs. Round three is done and checked: CJ steers One against one 3 (N, M, O). M202 is Done; **M205** (24 Dec 23:05) mends what CJ found playing it: the bar a beat later, L2 his own, the camera. The 1v1 in the `?man=new` visit comes after M205's check: same files. **The Mediator's misses to learn from:** the bar from the tilt was read out of a rule, not asked for; L2 with the ball was not tried in either of my own trials.
