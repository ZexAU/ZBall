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
