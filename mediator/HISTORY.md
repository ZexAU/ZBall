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
