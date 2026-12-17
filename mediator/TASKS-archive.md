

## M34: The headless sim about 1.2x faster with every result identical (M32's five ideas)
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation (game code; main merged in as usual)        Size: 1.5 hours (five small changes from the M32 patch, sameness checks in 1v1, 2v2 and full court)        For: the Agent project's second chat
Why: CJ, 17 Dec 11:43: "we need to find a way to speed up the sim". M32 (archive, Done): five changes that leave every game identical,
about 18% less time on 4 games (checked by the Mediator: shot files byte-identical, 34 s to 28 s).
Spec: build the five ideas from `mediator/evidence/2026-12-17-m32-prototype.patch` properly: skip Rapier's post-step re-listing when no
object was made in the step; `heightAt` and the block model in plain numbers; the `planAim` cache; the fixed-clock timers only if they
show a gain above the noise, else leave them out. Each change is a speed-up only: the same inputs give the same game, in the browser too.
Must not change: any result anywhere (browser, sim, any mode), any setting, anything a guest receives.
Switch: none, because nothing may change: the proof is sameness, not a switch. If any check below shows a difference, that change is
dropped (not put behind a switch) and listed.
Pass lines:
1. `node tools/regression.js`: browser and headless "same as baseline" with no baseline update; `npm run check` passes.
2. Sameness, before against after, sorted shot files and `--out` summaries with only `wallMs` and speed fields differing, for: 1v1 half
   court (the M32 command), 1v1 full court, 2v2 (`--teammate`), each 3 seeds; `--replay 1` session logs identical line for line.
3. Speed: the M32 command timed 3 times before and 3 after on the same machine; the gain is above the spread.
4. If M33 has landed on Animation by then: one 5v5 batch (`--team-size 5`, 2 seeds) identical before and after, and its time.
5. Files: the five places in the patch (`sim/context.js`, `src/defender.js`, `src/physics.js`, `src/shooting.js`, `src/shotmodel.js`),
   `docs/headless-sim.md` "Speed" (what was built), `mediator/TASKS.md` (Results).
Reading rule: line 2 is exact (any difference drops that change); line 3's noise is the spread of three runs. Stop condition: if the gain
left after drops is inside the spread, report and build nothing.
Expected in CJ's game: nothing he can see; the browser game plays exactly the same. The headless sim runs the same games about 1.2x faster.
Results (Agent):
- Commit 70a716d on `Animation` (based on Animation ac91fa2; pushed, /test/ redeployed). Files: `src/physics.js` (Rapier's post-step
  re-listing wrapped: it runs only when Rapier's own collider, body or soft-body count differs from the listed count, so an object
  made inside a step would still be listed; guarded so another Rapier without these internals is left alone; the browser loads the
  same 0.21.0), `src/shooting.js` (`heightAt` in plain numbers), `src/defender.js` (`defBlockModel`: the arm and closest point in plain
  numbers, the arm's constants read once), `src/shotmodel.js` (`planAim`: the fitting cells and nearest-make distances kept per set
  of maps and make or miss, keyed to the shot map object, which nothing changes; nearest make found by rings with the same `hypot`),
  `sim/context.js` (Rapier's timers: `performance.now` fixed in pool workers only; the game's own clock is separate and match.js uses
  `Date.now`), `docs/headless-sim.md` ("Built (M34)", on Animation with the code, so main's copy is not claiming code it lacks).
  Differences from the M32 patch: the re-listing is conditional, not removed; the planAim cache uses rings and a typed array.
- Line 1: `node tools/regression.js`: "Browser: same as baseline", "Headless sim: same as baseline", no baseline update;
  `npm run check` exit 0; `node tools/gen-bugroots.js --check`: current.
- Line 2 (before = Animation ac91fa2, after = 70a716d; `/tmp/m34cmp.js`): 1v1 half court seeds 1-3: summary identical, 810 shots
  identical; 1v1 full court seeds 1-3: identical, 556 shots identical; 2v2 `--teammate` seeds 1-3: identical, 546 shots identical;
  `--replay 1` 1v1: 18 991 log lines, 0 differ; `--replay 1 --teammate`: 12 400 lines, 0 differ. Checked with the first four changes
  and again with all five. No change dropped. (The replays run in the main thread, so the worker-only timer change is covered by the
  three batch comparisons, which run in workers.)
- Line 3 (M32 command, this machine, 3 runs each): before 41.7, 41.8, 41.7 s (spread 0.1); first four changes 35.2, 35.0, 34.6;
  plus the timers 32.1, 32.3, 32.4, and the final commit 32.8, 32.9, 32.6 (spread 0.3; "149x real time (75x per thread)").
  21% less time, 1.27x; the timers' own share (about 7%) is far above the spread, so they were kept.
- Line 4: M33 has not landed on Animation (no `--team-size` in `sim/cli.js` at ac91fa2): not done.
- Not done: idea 6 (log-only block read, not in the task); no browser timing (nothing to see there); seeds beyond 1-3.
- Expected in CJ's game: nothing changes in play. The headless sim plays the same games about 1.27x faster.
Verdict (Mediator, 17 Dec 2026, 12:45): **Done.**
1. Done. `node tools/regression.js` on 70a716d (Mediator's run): browser and headless "same as baseline", no baseline change in the commit.
2. Done, and widened: the Mediator compared ac91fa2 with 70a716d on seeds the Agent did not use: 1v1 half court seed 7 (4 games, 1,159
   shot lines) and 2v2 full court `--teammate` seed 11 (2 games): sorted shot files byte-identical. The worker clock fix touches only the
   host's `performance.now`; each game copy reads its own sim clock (`sim/context.js` 92), and the batch runs (in workers) are identical.
3. Done. Agent: 41.7 s to 32.8 s (spreads 0.1, 0.3). Mediator, seed 7: 39.1 s to 29.0 s. About 1.27x to 1.35x.
4. Not applicable: M33 had not landed; a 5v5 sameness run goes into M33's own check once both are on Animation.
5. Done. Five code files as listed, plus `docs/headless-sim.md` on Animation.
Expected in CJ's game: nothing changes in play; the headless sim plays the same games about 1.3x faster.
Outside review (after two misses): -
CJ's game: -
