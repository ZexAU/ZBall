

## M33: 5v5, first cut: a full-court bot game, ten players, headless and watchable at /test/
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation (so it is on /test/)        Size: 3 hours (seat list and six bodies, a matchup table, placeholders, the sim option, drawing ten, a way in, checks)        For: the Agent project's main chat
Why: CJ, 17 Dec 11:43: "Today we implement 5v5, work on things as we go"; 11:46: "Headless is faster but can get stuck trying to make
things work or not observing obvious issues, so it's best if there's a way that I can see it as well"; "The menu plan is kinda useless
while we develop stuff so that isn't a gate"; 11:52: "open up the rules to allow them to do anything rather than coding in specific
off-ball movements". M31 (archive): the table of what five a side needs; its steps 1 and 7.
Spec:
- Players from a seat list: ten seats, the first four are today's H1, A1, H2, A2, made in today's order so 1v1 and 2v2 stay bit-identical;
  six more made from `playerBodyAt` and `playerColMake`, each with its own build and kit (their own size, as `ownCapsule`), the home and
  away kits as today. A matchup table for `guardOf` (who guards whom). `teamSize` 5 puts them on, full court, rules on.
- The ball handler, their guard, one off-ball attacker and their help defender play today's 2v2 code unchanged. The other six are
  **placeholders** until the next tasks: in one function, clearly named and marked for replacement by the open action set (CJ 11:52),
  attackers hold a spot, defenders stay between their man and the basket. They are real bodies the others bump into. No other new off-ball
  movement code.
- Headless: `sim/match.js` and `sim/cli.js` take the team size (`--team-size 5`).
- Browser: all ten drawn as today's stick players (each from their own state, own body and kit; the extras need no new moves), the camera
  framing the full court, and a plain way in on /test/ (a Tools entry or a Practice option, "Watch 5v5"; no menu-spec change needed).
Must not change: 1v1 and 2v2 in browser and sim; the menus apart from the one entry; online.
Switch: `teamSize` 5 behind its own setting (`fiveOn` or equal, off on main, on in /test/ so the entry shows); with it off the regression run
equals the baseline exactly.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline" (browser and sim) on Animation; `npm run check` passes.
2. Headless: `node sim/cli.js --rules full --team-size 5 --matches 10 --seed 1` finishes all ten games with a box score for all ten players,
   no errors; run twice, identical.
3. Browser: a Playwright run of the /test/ build's entry (or the same page locally with the switch on) shows ten players on the floor, the
   game clock running to the end of a short game (`--minutes 2` or the setting), no page errors. Screenshots at three moments (tip-off, a
   half-court set, a shot) under `mediator/evidence/`.
4. One program: the same seed's first 60 s of game clock give the same shot list (time, shooter, result) in the sim and in the browser
   page; if the browser cannot be stepped to match, say exactly why (no second game logic to work around it).
5. Speed: ms per physics step for 1v1, 2v2 and this 5v5 (3 runs each, spread), and games per hour per thread for a 10-minute 5v5 game.
6. The placeholders live in one named function; `grep` shows no other new off-ball movement code.
7. Files under Results; `docs/headless-sim.md` "5v5" and `CLAUDE.md` (Modes) updated in the same PR.
Reading rule: lines 1, 2, 4 exact; line 5's noise is the spread of three runs. Stop condition: if line 2 needs changes to shared code that
break line 1, stop and report which code; if line 4 fails, report it and stop before any work-around.
Expected in CJ's game: at /test/, a "Watch 5v5" way in starts a full-court game, ten stick players in two kits. The ball handler, one
teammate and their two defenders play like today's 2v2 (dribbles, passes between those two, shots, help). The other six are placeholders:
they stand at spots or stay with their man and get bumped, so the game looks stiff off the ball. That is expected. Things to flag: players
through each other, anyone the wrong size or colour, the camera losing the play, the game freezing or never ending.
Results (Agent, 17 Dec 2026):
- Files and commits: Animation 178592c (code; merged with main and M34 at e006faf). New `src/five.js` (the six more seats, the matchup
  table, `fivePlaceholderStep`, `fiveDraw`, `fiveWatch`, the Tools row), `tools/five-check.js`. Changed: `src/tuning.js` (`fiveOn` 0,
  `fiveZoom` 26), `src/panel.js` (both sliders), `src/players.js` (`five()`, `twoOn` includes 5v5, `guardOf` reads `p.guard`, `playerOn`
  and `playerShow` for the extra seats, `teamSizeSet(5)`, watch restore guarded and goes back from Watch 5v5), `src/kit.js` (head shades
  for seats 3 to 5), `src/rules.js` (extra seats' kits as H2/A2), `src/loop.js` (two calls), `src/camera.js` (`fiveZoom` in 5v5),
  `src/menu.js` (Tools row), `src/boot.js` (file list), `src/buglog.js` (records the first four seats only, so the file format is
  unchanged), `src/bugroots.js` (regenerated), `sim/match.js` (`teamSize` 5: `playFive`), `sim/cli.js` (`--team-size 5`, per-player
  box), `tools/baseline.txt` (the two new keys added to its settings line, as for every new setting), `docs/headless-sim.md` ("5v5,
  first cut"), `CLAUDE.md` (Modes). Main: `.github/workflows/pages.yml` turns `fiveOn` on in /test/ (PR #368, 045bf56); screenshots
  `mediator/evidence/m33-tipoff.png`, `m33-halfcourt.png`, `m33-shot.png`, `m33-final.png` (this commit).
- Line 1: switch off, `node tools/regression.js` on Animation 178592c and again after the merge (e006faf): "Browser: same as baseline",
  "Headless sim: same as baseline" (only the settings line gained `"fiveOn":0,"fiveZoom":26`). `npm run check`: exit 0, every part
  passed (regression, menu, pose, ref, dribble, traj, shot compare and live, dunk, gather, dribble scale, crossover, snapshot, limits,
  bugroots).
- Line 2: `node sim/cli.js --rules full --team-size 5 --matches 10 --seed 1 --no-stats --out ...` twice: 10 of 10 finished, ten players
  in every game's record with their box score; the two outputs identical apart from wall time (summary JSON equal; printed text equal
  apart from timing lines). Scores (Blue to Red) by seed 1..10: 44-33, 46-49, 17-15, 48-24, 5-12, 31-38, 47-34, 47-37, 5-0, 41-49. Per
  player over the ten: Blue 1 285 pts, Blue 2 49, Red 1 269, Red 2 26; Blue 3 to 5 and Red 3 to 5 all zero (the placeholders never touch
  the ball, as the Spec says).
- Line 3: `node tools/five-check.js watch` (the page's own frame loop; the Tools row's own action; `fiveOn` 1, 2-minute clock, 4x):
  final horn reached (score 2 to 4, 132 s of sim time in 54 s real), players on the floor 10 in all 207 samples, all ten drawn at the
  end, no page errors. Screenshots at tip-off (sim 1.7 s), a half-court set (15.7 s), a shot in the air (22.3 s), and the final.
- Line 4: `node tools/five-check.js same`: the first 60 s of game clock of seed 12345, headless and in the browser page (both stepped by
  `window.__demo.play`): 7 shots each, the same list (time, shooter, made): [3.7833 home1 1], [10.2583 home1 0], [15.9583 away1 1],
  [24.6667 away1 1], [48.9167 home1 0], [59.6333 home1 1], [65.85 home1 1]; 72.1 s of sim time each. Same on e006faf.
- Line 5 (one thread, this 2-core cloud machine, measured on 178592c, before M34's speed-ups were merged): ms per physics step, 3 runs:
  1v1 0.139, 0.168, 0.146 (median 0.146, spread 0.029); 2v2 0.214, 0.205, 0.226 (0.214, 0.021); 5v5 0.342, 0.351, 0.352 (0.351,
  0.011). Games per hour per thread for a 10-minute 5v5 game: 126 from the step cost and this seed's clock ratio (0.88 game s per sim s);
  the 10-game batch above gives 69 per thread (7089 s of sim time in 260 s on 2 threads, stalls included). Script `/tmp` (not
  committed): watch-bots full court, seed 1, 5 s warm-up, 14 400 steps timed.
- Line 6: `git diff -- src` on the tracked files has no line with `.vx`, `.vz`, `helpMove`, `setNextKinematic` or
  `computeColliderMovement`; in `src/five.js` the only movement is in `fivePlaceholderStep` (lines 49 to 70: the velocity update and
  `helpMove`); `fiveDraw` only reads them to draw.
- Line 7: files above; `docs/headless-sim.md` and `CLAUDE.md` are in the same commit as the code.
- Found while checking, not caused by 5v5 (2v2 code unchanged): full-court Watch bots games stall. Headless, seeds 1 to 10, longest time
  with nothing changing: 2v2 four games over 150 s, one never ends (seed 10: the clock stops on a held ball, 2400 s cap); 5v5 three
  games over 450 s (seeds 3, 5, 9; the clock runs, so they end). Two kinds: a loose ball every bot leaves ("an opponent is there sooner",
  src/intercept.js) and a dead ball held in the backcourt whose 5-second count keeps restarting (the defender at 1.78 to 1.80 m, right on
  the 1.8 m line) until the shot clock forces a heave (seen in the screenshots). Proposed follow-up (for the Mediator): measure and fix
  the full-court stalls before judging 5v5 numbers from the sim.
- Not done: no menus, online, lobby or bug-log columns for 5v5 (by the Spec); the extra six do not reach, foul, box out or rebound.
- What CJ should expect: at /test/ after this deploy, Tools > Watch 5v5 (main menu or game menu) starts a full-court game with ten stick
  players; the camera shows the full court. The four 2v2 players play; the six others stand at the corners and top or shadow their man.
Verdict (Mediator, 17 Dec 2026, 13:00): **Done.** Checked on Animation 40721b2 (with M34).
1. Done. `node tools/regression.js` (Mediator): browser and headless "same as baseline" with `fiveOn` off.
2. Done. Mediator: `--rules full --team-size 5 --matches 4 --seed 3` twice: 4 of 4 finished, ten players in the box score, the outputs
   identical apart from wall time (61 s each on 2 threads).
3. Done. `node tools/five-check.js watch` (Mediator): final horn reached, 10 players on the floor in all 282 samples, no page errors;
   screenshots looked at (full court, ten players, two kits).
4. Done, and the judge checked: `five-check.js same` gives the same 7 shots in both. With the placeholder defender's distance changed in
   the browser only (1.2 to 1.6 m, scratch copy, restored) it prints DIFFERENT from shot 7 and "NOT the same".
5. Done. 0.351 ms a step for 5v5 against 0.214 (2v2) and 0.146 (1v1); 69 games an hour a thread in the batch, stalls included.
6. Done. The only new movement is `fivePlaceholderStep` (`src/five.js` 49 to 70), read by the Mediator.
7. Done. `docs/headless-sim.md` and `CLAUDE.md` Modes in the code commit.
Expected in CJ's game: at /test/, Tools > Watch 5v5 starts a full-court game with ten stick players in two kits, the whole court in view.
Four of them (the ball handler, one teammate, two defenders) play like today's 2v2; the other six stand at spots or shadow their man.
Known and next (M35): possessions can stall in the backcourt (a held ball whose count keeps restarting, a loose ball nobody chases) until
the shot clock forces a long heave; the same happens in today's full-court 2v2. Anything else (players through each other, wrong sizes or
colours, the camera losing the play, a freeze) is a miss to record here.
Outside review (after two misses): -
CJ's game: -
