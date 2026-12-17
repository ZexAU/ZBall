

## M32: Where a headless game's time goes (measure only), so the sim can be made faster
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: main (report)        Size: 1.5 hours (a profile of four games, a breakdown, ranked ideas)        For: the Agent project's second chat
Why: CJ, 17 Dec 11:43: "we need to find a way to speed up the sim". Mediator, 17 Dec: 4 ten-minute 1v1 rules games took 30 s on 2 threads
(`node sim/cli.js --rules half --matches 4 --seed 1 --minutes 10 --threads 2 --no-stats`: 127x real time, 64x a thread), so a night on
CJ's PC is about 150,000 games; the Paper League did 7.4 million, and 5v5 will cost more per step (M31).
Spec: measure and report; no change committed. Profile that command (`node --cpu-prof` or equal) and break the time down by part: physics
(Rapier step), bots (decisions, look-aheads such as `intercept.js`), rules, poses and animation computed with no screen, logs and the
session log text, stats recording, anything else over 2%. For each part, say whether a headless game needs it to get the same result.
Then the ideas, ranked by expected gain, each with the share of time it would save, what it risks, and how to prove the results stay the
same (every game's record identical for the same seeds); ideas that would change results (for example a longer physics step) are listed
apart as needing CJ's word.
Must not change: anything committed in `src/`, `sim/`; the regression run.
Pass lines:
1. The breakdown under Results: share of total time per part, summing to within 5% of 100%, from the profile file (named, committed under
   `mediator/evidence/`).
2. Each part: needed for the same result, yes or no, with the reason (file and line).
3. The ranked ideas, each with its expected gain from line 1's shares and its proof of sameness; results-changing ideas apart.
4. The same command's time measured 3 times (spread shown); the 1v1 numbers match M31's within that spread, or the gap is explained
   (Mediator, 12:10: M31's spike ran the watch-bots path with `readCur`, 49x real time; `sim/cli.js` ran 127x; say which parts differ).
5. Files: `mediator/evidence/` (profile), `docs/headless-sim.md` ("Speed" section), `mediator/TASKS.md` (Results).
Reading rule: the noise is the spread of three timed runs. Stop condition: if the profile cannot attribute over 80% of the time to named
parts, say what is unattributed and stop.
Expected in CJ's game: nothing changes; CJ gets how much faster the sim can be made without changing a result, and what it would take.
Results (Agent):
- Nothing committed in `src/` or `sim/`. Commits: PR #366 (1e1b370, `docs/headless-sim.md` "Speed (M32)": the full table, ideas and
  proofs); this commit on main: Results and `mediator/evidence/2026-12-17-m32-profile-worker1.cpuprofile.gz`, `-worker2...gz` (the two
  workers' `node --cpu-prof` profiles of the command, main 5d1495e), `2026-12-17-m32-profparts.js` (puts every sample in exactly one
  part; usage on its first line; re-run from the committed files gives the same table, total 100.0% of 89.23 s CPU), and
  `2026-12-17-m32-prototype.patch` (the scratch changes behind the ideas, never committed to code).
- Line 4, timing (`node sim/cli.js --rules half --matches 4 --seed 1 --minutes 10 --threads 2 --no-stats`, this machine, 2 cores): 41.5,
  40.0, 40.8 s (spread 1.5 s); "3818 s of game time ... 93x real time (46x per thread)". About 0.178 ms CPU per physics step
  (2 x 40.8 s / 458k steps). M31 has no Results yet; its spike numbers in `docs/headless-sim.md` (1v1, full court, one thread): 0.171 ms
  a step (0.152 to 0.177), 49x real time per thread: ours is inside that spread. (The Mediator's 30 s was on another machine.)
  With stats on (default, `--stats-dir /tmp/...`): 42.7, 42.0 s.
- Line 1, breakdown (share of 89.23 s CPU in both workers; sums to 100.0%): bots' block read for the shot choice (`blockHere`) 13.8;
  character controllers 12.0; shot aim from the measured map (`planAim`) 10.2; Rapier world step 8.8; Rapier post-step re-listing
  (`mapNewSoftBodies`) 8.3; other offence decisions 6.9; player movement and stance 5.7; bot defence and loose balls 5.5;
  `stepPhysics` itself (inlined steps) 5.1; defender body 5.0; ball handling, shots, passes 4.5; contact, hoop, ball 4.0; garbage
  collection 2.9; reach 2.9; rules and fouls 2.5; input, sim glue 0.9; start-up 0.9. Poses and animation 0, session log 0.05%, stats
  0.02% (both off in this command). Unattributed: 0 (stop condition not met).
- Line 2, needed or not, with file and line: in the table in `docs/headless-sim.md` "Speed". Not needed for the same result: Rapier's
  post-step re-listing (no object is made inside a step), Rapier's own timers (`performance.now`, about 1.1%), the block read that only
  fills a log line with the log off (`src/bot.js` 530, 0.5%), and the repeated work inside `planAim` and the allocations in `heightAt`
  and the block model. Poses are not run headless (`sim/sim.js` 33: `applyControl` + `stepPhysics` only).
- Line 3, ideas that keep results identical, each tried in a scratch copy and added one at a time, each step checked: the summary and
  match totals and all 793 shots (sorted; the workers finish in any order, so the unsorted file differs between runs of even the
  unchanged code) identical to the original. One timed run each: (1) skip Rapier's re-listing 41.2 -> 38.4 s; (2) `heightAt` in plain
  numbers 38.4 -> 35.7; (3) block model in plain numbers 35.7 -> 34.5; (4) `planAim` cache of fitting cells and nearest-make distances
  34.5 -> 32.3 (`planAim` 10.2% -> 4.4% in a second profile); (5) Rapier timers on a fixed clock in workers 32.3 -> 33.3 (inside the
  noise: no gain shown). All together, timed 3 times: 32.4, 33.9, 33.7 s against 41.5, 40.0, 40.8: about 18% less time (1.22x), well
  over the 1.5 s spread. Session logs of whole games with all of them, `--replay 1` and `--replay 3`: 13 049 and 12 630 lines, 0
  lines differ. (6) the log-only block read: not tried, 0.5%. Proof when built: regression equal to the baseline, plus the same
  file comparisons over more seeds in 1v1, 2v2 and full court.
  Results-changing, apart, for CJ: physics at 60 instead of 120 steps a second (close to half the time); bots deciding every 2nd or 4th
  step (up to about 10%); a coarser block read (about 5%); fewer court colliders or simpler controller settings (unknown). Estimates only.
- Not done: no idea committed (the spec forbids it); ideas 1 to 5 not tried on 2v2 or full court; the per-idea times are single runs
  (only the whole stack has three); a Rapier upgrade not looked at. The `/tmp` cmp script's sameness check reads `--out` and `--shots`;
  the box score in `--out` is in the summary it compares.
- Expected in CJ's game: nothing changes. If the five ideas are built, the same games come out about 1.2x faster; beyond that needs a
  choice from CJ that changes results.
Verdict (Mediator, 17 Dec 2026, 12:20): **Done.**
1. Done. `2026-12-17-m32-profparts.js` re-run by the Mediator on the committed profiles: the same table, 100.0% of 89.23 s, 0 unattributed.
2. Done. Each part marked needed or not with file and line in `docs/headless-sim.md` "Speed".
3. Done, and checked: the Mediator applied `2026-12-17-m32-prototype.patch` to 5d1495e in a scratch worktree and ran the command before
   and after: 34 s and 28 s (one run each, 18% less); the 794-line shot files sorted are byte-identical (md5 2c256cc8...); in the `--out`
   summary only `wallMs` and the speed fields differ. Results-changing ideas listed apart for CJ.
4. Done. Three timings, spread 1.5 s; the gap to the Mediator's 30 s is the machine (same command); M31's spike sits inside its spread.
5. Done. Files: `docs/headless-sim.md`, `mediator/evidence/` (profiles, script, patch), this file.
Expected in CJ's game: nothing changes. M34 builds the five safe ideas.
Outside review (after two misses): -
CJ's game: -
