# Tasks

Every piece of ZBall work that is more than a quick fix starts as a task here, written **before** the work. Process adopted
from the LeagueZ playbook (CJ, 15 Dec 2026). The coordinator turns CJ's words into the task; a builder thread does the work;
a separate checker gives the verdict.

## How it works

1. **Written first.** A task has Why (CJ's words and date), Spec, numbered Pass lines, and a label: **Blocking** (would make the
   next main step wrong, so it jumps the queue) or **Backlog** (everything else; waits, or is bundled into a later task).
2. **Never edited after work starts.** The builder does not change a task's Spec or Pass lines. If a line turns out to be
   wrong, say so under Results and the coordinator writes a new task. A draft task (status `draft`) can still be edited.
3. **One larger task with several pass lines beats several small ones.** Fewer handoffs, fewer lost details.
4. **Pass lines are checkable** from a log, a number, a contact sheet or a named file: a count, a limit, a yes/no. "Looks good"
   is not a pass line. They are judged against real-world reference (sourced, `data/reference/`), never tuned to.
5. **Builder writes Results** under the task: what changed (files), the raw numbers, what could not be settled, and whether the
   fix addresses the root cause or is a workaround, and why. It does not give a verdict.
6. **A separate checker gives the verdict** (fresh context, no stake in the design) for gameplay, physics, AI and animation
   work: it re-checks each pass line from the raw evidence itself and writes **Done** or **Not done** per line under the task.
   A Not done is not softened; anything to fix becomes a new task. UI, menu, text and docs tasks skip the checker (quick tier in
   `CLAUDE.md`).
7. **CJ's games are the final pass.** Before CJ tests, the report says what he should expect to see. If his game disagrees, the
   theory was wrong: record it under the task and in `docs/DECISIONS.md`.
8. **Fix the fact, not the behaviour.** No thresholds, timers or special cases to make a check or a bot behave. Find the fact
   the system got wrong (a number, a missing counter, a wrong anchor) and fix that.
9. Questions for CJ: read `docs/DECISIONS.md` first. Technical choices and real-world accuracy are not questions for CJ.
10. Link the GitHub issue (board, `CONTRIBUTING.md`); the PR says `Closes #N` and the task id.

## Template

```
## T<n>: <short title>
Label: Blocking | Backlog        Status: draft | started | built | checked | done
Issue: #N        Opened: <date>
Why: <CJ's words, dated; or the evidence that raised it>
Spec: <what to build or measure; files; what must not change>
Pass lines:
1. <checkable line>
2. ...
Results (builder): <what was done, files, raw numbers, open questions, root cause or workaround and why>
Verdict (checker): 1 Done|Not done <evidence checked>; 2 ...
CJ's game: <what he should see before he tests; what he saw; theory right or wrong>
```

## Seeded tasks (all Backlog, status draft)

These were open work found in the issues, specs and docs on 15 Dec. They are drafts: the coordinator may sharpen them before a
thread starts. Numbers quoted come from the cited doc or issue.

## T1: Crossover catching hand reaches the ball
Label: Backlog        Status: draft
Issue: #249        Opened: 15 Dec 2026
Why: Found by the independent reviewer of #247 (14 Dec): in a crossover, between-the-legs, behind-the-back or pivot move the
dribble hand stays near the hip while the ball crosses; the catch happens with the palm 0.4 to 0.7 m from the ball (normal
catch 0.12 to 0.14 m). Fix is a design change, so CJ decides the design (see Spec).
Spec: The catching hand starts toward the ball's predicted catch point (from `dribblePush`) when the ball is pushed and arrives
at the catch; the release hand follows the ball early in the flight, then relaxes. Per move (cross, legs, behind, pivot) the
carry and catch anchors and elbow bend are authored as data in `MOVES` (`src/stance.js`). Animation only: ball physics anchors,
`dribbleHandSpeed` (11 m/s scaled) as ceiling, and the dribble height per state (0.5 H) do not change.
Pass lines:
1. `check:dribblescale` reports palm-to-ball distance at the catch of at most 0.15 m for cross, legs, behind and pivot moves at
   1.65, 1.9 and 2.25 m (today 0.4 to 0.7 m).
2. During the flight the palm-to-ball distance is inside a reach-ahead band stated in the check (the hand moves toward the catch
   point; never further from it than at the push).
3. Palm speed stays at or under the 11 m/s (scaled) ceiling and no joint exceeds 1800 deg/s (wrist 3000) in `check:pose`.
4. `check:pose`, `check:shotlive` and `npm run check` pass; ball path and make/steal rates in `sim:test` unchanged within noise.
5. Contact sheets (`npm run sheet`) of each move at the three heights attached, and live-game samples across builds and hands.
Results: -
Verdict: -
CJ's game: -

## T2: Tuning-extreme and odd-position rule bugs sweep
Label: Backlog        Status: draft
Issue: #187        Opened: 15 Dec 2026
Why: A friend playing with the tuning panel found outliers that cannot happen at defaults (standing on the rim and shooting is
called a shooting foul). Filed from CJ's feedback.
Spec: A headless sweep (`tools/`) that pushes each tuning slider to its ends (and the engine-safe ends, e.g. jump speed to 12 m/s,
`docs/physical-limits.md` section 5 item 4) and stages odd positions (on the rim, on the backboard, under the floor line), plays
short possessions, and logs every rule or physics result that cannot be explained (fouls, scoring, dead ball, out of bounds,
non-finite values). Fix the cause of each logged outlier at its fact; no special-case guards.
Pass lines:
1. The sweep tool exists, is run by one `npm run` command, and writes a report listing every slider at min, default and max.
2. Zero non-finite positions or velocities and zero thrown errors across the sweep.
3. Each outlier in the report has a root cause or an issue filed; "standing on the rim and shooting" no longer gives a shooting foul.
4. `npm run check` and `npm run sim:test` unchanged at default values.
Results: -
Verdict: -
CJ's game: -

## T3: Real limits, remaining pieces (quickness, strength, advanced view, price re-run)
Label: Backlog        Status: draft
Issue: #238        Opened: 15 Dec 2026
Why: CJ, 14 Dec: ratings stay absolute and mean the same at every height; height only caps how high each rating can go; the
player sees ratings only, with an optional advanced view of the real statistics; 99 must be reachable by the best-suited body
(`docs/physical-limits.md` 4a). Built so far: speed and vertical restretch and height ceilings (`src/limits.js`, `check:limits`).
Spec: Add (a) a lane-agility drill in the headless sim that maps `accel`/`decel` to the combine's lane agility (record 9.65 s;
11.1 to 11.9 s typical) and a quickness ceiling by height; (b) a strength ceiling only if a better source than the weak bench data
is found, else leave 99 reachable at every weight; (c) the advanced view toggle on the build screen (off by default) with
physical values, ceiling for your height, combine percentile and the can-dunk line; edits to `docs/menu-spec-players.md` in the
same PR; (d) the Real limits indicator for free play and the tuning panel; (e) the price re-run (`tools/rating-value.js`) after
the restretch. No units shown in the normal view. Specials (Unicorn) stay explicit exceptions; the tuning panel stays raw.
Pass lines:
1. The lane drill runs headless and reports a lane-agility time per quickness rating; the quickness 99 lane time is within the
   sourced record (cited in `data/reference/`), and the ceiling by height is in `limits.js`.
2. `check:limits` passes with every preset and bot at or under every ceiling, quickness included.
3. The advanced view is off by default, shows no units elsewhere, and the can-dunk line matches `node tools/physical-limits.js`
   for 1.65, 1.9 and 2.25 m.
4. Rating prices re-run; `docs/rating-budget.md` lists the new table and every preset's overall changes with old and new values.
5. `check:menu`, `npm run check` and the full `sim:test` pass; regression baseline moves are listed.
Results: -
Verdict: -
CJ's game: -

## T4: Balanced bot collapses in mirror play
Label: Backlog        Status: draft
Issue: none yet (file it: `AI`, `backlog`)        Opened: 15 Dec 2026
Why: Tuning run 2 (14 Dec, `docs/bot-tuning.md`): in a mirror match the new balanced profile takes 44% of its shots at the rim and
45% of those are blocked (0.93 points per possession against the hand-tuned 1.03), but only against itself; against gunner,
slasher or the hand-tuned bot about 4 to 6% of shots are blocked. No bug in shared state found; cause not known, so it was left
out of `botprofiles.js`.
Spec: Find the cause (use the decision log, the block-read path from #195 and a mirror vs cross-profile comparison) and fix the
fact the bot got wrong; no block-rate cap or shot-selection threshold. Then re-export balanced if its confirmation run beats the
hand-tuned bot.
Pass lines:
1. The report names the cause with raw evidence (a log, a decision trace or a paired-game comparison), and says root cause or
   workaround.
2. In mirror play (balanced vs balanced, half court, at least 96 games, fixed seeds) blocked shots are at most 10% of all shots,
   compared with a sourced real-basketball figure of about 5% of field goal attempts (source id in the results).
3. Cross-profile block share (balanced vs gunner, slasher, hand-tuned) is unchanged within noise from today's 4 to 6%.
4. If exported: the confirmation run is in `docs/bot-tuning.md` with net rating, shot mix and forced pick-ups per possession.
5. `npm run check` and `npm run sim:test` pass.
Results: -
Verdict: -
CJ's game: -

## T5: Forced pick-ups and three-point percentage for every bot
Label: Backlog        Status: draft
Issue: none yet (file it: `AI`, `gameplay`, `backlog`)        Opened: 15 Dec 2026
Why: Tuning run 2 (14 Dec): forced pick-ups stay at 30 to 40% of possessions and three-point percentage at 13 to 19% for every
profile, hand-tuned included. The note says these are game and handling effects, not bot values, and they are most of every
profile's remaining realism penalty. (Real three-point percentage is about 35 to 37% in the NBA.)
Spec: Find why. For forced pick-ups: which handling rule takes the dribble from a bot (dead-dribble, crowding, pivot), in what
situations, and whether a person in the same spot is forced too. For three-point percentage: whether the shot model, the bot's
meter hold, its open-ness or its defender is the cause (`docs/shooting-stats.md`). Fix the fact, not the rate: no forced-rate
cap, no make-chance override (bots go through the shot meter, CJ 13 Dec).
Pass lines:
1. A report names, with logs or counts, the cause of each (pick-ups, three-point percentage) and says root cause or workaround.
2. Forced pick-ups per possession after the fix are compared with a sourced real-basketball rate for dead-dribble / travel
   turnovers (source id in the results), over at least 96 games per profile.
3. Three-point percentage for a balanced-shooting bot against an average defender is within the sourced real range (about 33 to
   40%) over at least 2,000 attempts; the shot meter model is unchanged in kind (hold time only decides green).
4. A player in the same situations is not given an easier rule than the bot (same code path), checked in `sim:test`.
5. `npm run check` and `npm run sim:test` pass; shifts in make rates by shot type are listed.
Results: -
Verdict: -
CJ's game: -

## T6: 2v2 passing-lane steals and an IQ gamble trait
Label: Backlog        Status: draft
Issue: #7 / #100 (2v2 bots, IQ); file a new one if split        Opened: 15 Dec 2026
Why: `docs/bot-tuning.md` (14 Dec): bot steals are about 6 per 100 possessions from reaching for the dribble (#245), real
basketball is about 7.5 a team including passing lanes. Not done: passing-lane steals (needs defenders that read passes, 2v2) and
an IQ trait for gambling. CJ, 14 Dec: split basketball IQ into as many components as possible without muddying the data
(`docs/iq-spec.md`).
Spec: A defender bot in 2v2 reads the passer's release and the pass line, and goes for the intercept only where its own predicted
intercept time (`icIntercept`, `src/intercept.js`) beats the ball's; a gamble component in `botiq.js` sets how often it commits
to a pass it cannot surely reach (a counter of position and time, no dice on the outcome). One slider each; 0 gives today's bot.
Pass lines:
1. With gamble 0 and lanes off, `sim:test` is unchanged from the current baseline.
2. In 2v2 games (at least 96, half court) passing-lane steals per 100 possessions are reported separately from dribble steals;
   total steals are within the sourced real range (about 7.5 a team per game, source id in the results).
3. A gambler (high component) steals more and also gives up more open passes and backdoor cuts than a low-gamble defender,
   shown in paired games with the same seeds.
4. The component is listed in `docs/iq-spec.md` with a probe, and `tuning` has its slider.
5. `npm run check` and `npm run sim:test` pass.
Results: -
Verdict: -
CJ's game: -

## T7: Pivot foot blocks the dribble on a caught ball (waiting on CJ's next log)
Label: Backlog        Status: draft (waiting on evidence)
Issue: file it if missing (`gameplay`, `backlog`); see `docs/review-lessons.md` Pivot, catch row and #167        Opened: 15 Dec 2026
Why: CJ, 15 Dec: in 2v2 the person on the ball held the stick and R2 on a caught ball for seconds and never dribbled. The bug log
could not say whether Circle was pressed. #244 added the log columns (`padBtn` dribble bit, `hCaught`, `hDead`, `hPivot`) and a
2v2 pad check. The engine takes Circle in every case tried, so the cause is not found.
Spec: Do not start until CJ sends a bug log (Export bug log, game menu or Shift+N) that shows the glitch. Read it with
`node tools/buglog.js FILE`. Then find the state (caught, dead, pivot foot held) where Circle is ignored and fix it at the fact.
No timer that forces a dribble.
Pass lines:
1. The log's rows show the Circle press and the hold state at the failure, and the report names the rule that ignored it.
2. A `sim:test` case (pad path, 2v2) reproduces the failure before the fix and passes after.
3. Circle starts a dribble on a caught ball at any moment while the pivot foot is down; the stick and R2 alone never do
   (`docs/rules.md`).
4. `npm run check`, `npm run check:snapshot` and `npm run sim:test` pass.
Results: -
Verdict: -
CJ's game: -

## T8: Controller navigation in every in-game menu
Label: Backlog        Status: done, waiting on CJ's game        Opened: 15 Dec 2026
Issue: none (UI fix)
Why: CJ, 15 Dec: "watch bot, and i presume other in game menus, dont have controller support. i cant dpad up to them to change the settings" (screenshot: the paused Game menu in Watch bots, with player slots, Team size, Speed, Rules and Apply and restart).
Spec: Every overlay reachable in a game works on the pad as the main menu does: d-pad or left stick moves focus, the focus is visible, Cross activates, left and right change a value, Circle goes back. Reuse the main menu's code. Must not change: keyboard and mouse behaviour, gameplay controls with a menu closed, layout.
Pass lines:
1. A list of every in-game menu found, each marked covered.
2. In each menu, with a gamepad only, every control can be reached and changed (fake-pad test in `tools/menu-test.js`).
3. Opening a menu with the pad does not also fire a gameplay action, and closing it does not either.
4. `npm run check` passes.
Results: Menus found: pause menu in quick, practice, watch (and host, guest: same rows), every sub-screen of Settings, Tools and My Player; the Watch setup and Game setup side-select screen; the Rules pill screen; Stats, My Player gallery and the Animations viewer (already had pad); the online lobby (had none, now has); the legacy "Play online" corner panel (mouse-only popover that does not pause the game: not covered, see PR). Causes: (a) the side-select screen compared boxes by object identity, so no box was ever highlighted and the first focus was invisible; (b) the lobby had no pad code; (c) Settings > Display listed a removed row ("Player bodies"), which crashed that screen for everyone.
Verdict: -
CJ's game: -

## T9: Set up each bot individually in game setup
Label: Backlog        Status: done, waiting on CJ's game        Opened: 15 Dec 2026
Issue: none (UI)
Why: CJ, 15 Dec: "in the menu you select a type for the game, not individual players. it should be select a bot, adjust their settings, select the next, adjust their settings. etcetc. should also include the player build to use, not just our old "big" "average wing"". Evidence from his game: changing one bot slot changed every bot.
Spec: In Watch setup, Game setup and anywhere else bot seats are configured, each seat is its own selection: its style, difficulty and build. No game-wide bot type overrides the seats. The build list includes every saved My Player / gallery build; ratings come from the chosen build under the height ceilings. Works with the pad (PR 263 navigation) and the mouse; docs/menu-spec.md updated. Must not change: bot AI, rating maths, how human seats work.
Pass lines:
1. In a 2v2 all four seats take a different style, difficulty and build, and the game that starts uses exactly those (test reads each player's style, difficulty and build after Apply and restart).
2. A build saved in My Player appears in every seat's build list.
3. Every seat setting can be reached and changed with a fake pad only.
4. `npm run check` passes.
Results: Cause: the side-select screen kept one draft (level, style, build) for every box and wrote it to the game-wide P.oppIQ / P.oppProfile / P.defPreset on Start. Now each seat has its own draft, applied per player (`SLOT_CFG`, `slotCfgApply` in src/rules.js). Not covered: Practice's pause-menu defender rows (single defender, not a seat screen).
Verdict: -
CJ's game: -

## T10: Menu consistency pass
Label: Backlog        Status: done, waiting on CJ's game        Opened: 15 Dec 2026
Issue: none (UI)
Why: CJ, 15 Dec: "need a consistency pass, likely everywhere. example in the watch bot game menu, team size button is a toggle, speed is a cycle, Rules opens a second menu. also because the menu is using different column counts, dpad down from blue bot takes you to team size (button 1), from red takes you to speed (button 2) despite red being over the top of Rules, where you'd expect it to go next". Added before the work began, CJ, 15 Dec: "need to make sure dpad doesn't act as a confirm button. example, dpad right in the main menu selects that option, but dpad left doesn't. remove the confirm from dpad right everywhere".
Spec: One control type per kind of setting everywhere (a short list of values is a selector `< value >` with left and right, Cross also steps forward; a sub-menu only for a group of several settings and it looks like one). D-pad focus is spatial: nearest control that way by on-screen position. The D-pad and stick only move focus or change a selector's value and never activate or confirm anything; only Cross, Enter or a click confirms. Audit every menu; record the standard in docs/menu-spec.md. Must not change: what each setting does, keyboard and mouse beyond matching the same rules.
Pass lines:
1. An audit table of every menu control: its old type, its new type, the rule it follows (`docs/menu-audit.md`).
2. No setting with a short value list opens a sub-menu or behaves differently from the others.
3. A fake-pad test: in every menu, D-pad from each control lands on the nearest control that way by on-screen position, including blue seat and red seat down to the settings in Watch setup.
4. `npm run check` passes.
5. A fake-pad test presses D-pad right and left on every control in every menu, and none of the presses opens, starts or confirms anything.
Results: Root causes: `change()` opened a sub-menu on right (the main menu complaint); the setup screen moved focus by column number over a row of three different control types. Reading used for pass line 3: the settings now sit one per row under the seats (a selector needs left and right to change, so they cannot also sit side by side), so down from Blue and from Red both reach Team size, then Speed, then Rules. My Player's Playmaking held one rating behind a sub-menu; it is now that slider on its own.
Verdict: -
CJ's game: -

## T11: Diagnose low 3P% and dead dribbles
Label: Backlog (diagnosis only)        Status: started        Opened: 15 Dec 2026
Issue: none yet (T5 is the older fix task; this diagnosis feeds it)
Why: Bot 3P% is 13 to 19% and forced pick-ups are 30 to 40% of possessions for every bot profile (tuning run, PR 253, 15 Dec). The research (`research-briefs/brief-3-result.md`) gives real benchmarks: about 27% is the floor for any real level, about 39% wide open, and at most about 10% of drives end in a dead dribble. CJ, 15 Dec: "all decisions about brief 3 can be their own session, nothing for me to answer immediately". Nothing changes until he has discussed realism against arcade.
Spec: Diagnosis only. Change no game code, tuning or bot values. A PR may add measurement tools and a report only.
- Shots: from bot sims and seeded scenes, log every three's release speed, angle, aim error, release height and outcome (swish, rim in, rim out short, long, left, right, airball). Compare the spread to the brief's model (lab sigma-v about 0.09 m/s, sigma-angle about 0.8 deg, in-game about 2x; release 46 to 53 deg, speed at least 8.6 to 8.9 m/s). Find which applies: too much noise, a short or one-sided bias, release speed too low, rim and backboard physics, or shot selection (contest levels). Also test an uncontested stationary rated-75 shooter to separate noise from defence.
- Dead dribbles: classify every forced pick-up: why the dribble ended, what the bot did in the 2 s after (pass, shot, hold, violation), and the game state. Say whether it is bot decision, handling physics or rules.
Pass lines:
1. A report (`docs/research/shooting-diagnosis.md`) with outcome breakdown tables before any recommendation.
2. Measured spread and bias compared with the brief's numbers, per cause, with the code line responsible.
3. Uncontested stationary 3P% for a rated-75 shooter, at least 500 shots.
4. Dead-dribble classification over at least 200 possessions.
5. A list of fixes, each marked as bug (a fix with no feel change) or design choice (needs CJ, realism against arcade).
6. No game behaviour changed: the regression baseline is identical.
7. A fresh separate checker writes Done or Not done per line.
Results (builder): Report `docs/research/shooting-diagnosis.md`; tools `tools/diagnose/`; raw data `/mnt/project-files/shooting-diagnosis/`. Probes change nothing (`tools/diagnose/identity.js` identical, `node tools/regression.js --node` same as baseline, no change under `src/` or `sim/`). 1. Outcome tables are section 1. 2. No release noise (the shot model rolls first and aims to deliver it: rolled makes 100% in, aim speed sd 0.021 m/s against the brief's 0.09); speed 8.78 and angle 49.2 are in range; the cause is contest (defender at 0.6 to 1.2 m on 98% of threes, model 84% open against 26% contested) plus a stale-defender bug in the bot (`src/bot.js:263,581`), a +12.5 ms meter reading offset (`src/handling.js:181-186`) and a design height of 3.26 m. 3. Stationary uncontested rated 75: 83.8% ±1.5 over 2253 threes. 4. Dead dribbles: 1663 to 3085 possessions per scenario; 10.8 to 32.6% of possessions; cause is the bot's dribble into a defender placed 1.3 m in the lane at restarts, the 0.3 m crowd margin is the third factor, handling physics is not. 5. Fix list F1 to F8 in section 6, each marked bug or design; none applied. 6. Done (see above). 7. Pending.
Verdict (separate checker, 15 Dec): 1 Done. 2 Done, with caveats (bias row lacked a code line, now added). 3 Done (stat75: 2253 threes, 83.75%, recomputed from raw). 4 Done (every scenario over 200 possessions; top-line rates recomputed). 5 Done, weakly (F1, F2 tagged bug but are feel changes; F8 unclassified; wording fixed in the report, not the fixes). 6 Done (git diff of src and sim empty; identity.js identical; regression.js same as baseline). 7 Done. Report statements fixed after the check: first-second share definition, stale-history wording, 92% contest figure, contest bucket numbers.
CJ's game: -
