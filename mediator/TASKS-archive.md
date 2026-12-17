

## M37: After a basket, play goes on from where everyone is (full court): only the inbounder is placed
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation        Size: 20 minutes (the restart after a make, who inbounds, 2v2 and 5v5 checks, a human seat; the calibration test, CJ 12:46)        For: the Agent project's main chat
Why: CJ, 17 Dec 12:44 (watching Watch 5v5 and full-court games): "the deadball needs fixing to keep things moving. because th egame state resets,
it always resets to the same spot, where the defender has no team mate to pass to, cause they all ran back. so he's stuck without a dribble
in a 1v1, and he just pivots away from the attacker, but this resets the dead ball 5 second. so we need to maintain game state after a
bucket, as well as fix the dead ball and make it if you hold it pivoted for 5 seconds, dead ball. we can fix this eventually when our logic
gets better"
Today (Animation 40721b2): after a made basket in full court `rulesDead` gives an inbound spot under the basket (`src/rules.js` 168) and
`rulesGive` and `rulesPlaceYou` (190 to 232) put the team's first player there with the ball, and also move his teammate to a wing at the
far end (`H.x - H.s * 5`) and the help defender beside him, so there is nobody near to pass to.
Spec: in full court, after a made basket (and the last made free throw), keep the game state: nobody is moved but the inbounder. The
inbounder is the scoring-on team's player nearest the inbound spot when the restart comes (not always the team's first player); they are
given the ball at the spot as today; every other player keeps their position, facing and speed, and has been free to run during the make
pause. Other restarts (out of bounds, violations, fouls) are unchanged in this task. Half court is unchanged.
Must not change: half court; restarts other than after a make; the ball's inbound spot.
Switch: `keepAfterMake` (0 on main, 1 in /test/); with 0 the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. Full court, 2v2 and 5v5, seeds 1 to 10: at every restart after a make, every player but the inbounder is within 0.05 m of where they
   were the step before the restart (count of restarts, largest jump); the inbounder is the team's nearest player (count where not: 0).
3. M35's stall finder on the same games, before and after (and with M36's 'held' if it has landed): stalled share of game time per size.
   The reading rule says what counts as a drop.
4. A human seat (a scripted pad game, 2v2 full court): after a make against his team, if the nearest player is his teammate, what the
   human controls and whether he can still play is stated (log lines); nothing locks him out.
5. `five-check.js same` still gives the same game in the browser and the sim with the switch on.
6. Files: `src/rules.js`, `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` (settings line), `pages.yml` on main, `docs/rules.md`,
   `mediator/TASKS.md` (Results).
Reading rule: line 3's noise: the same games are seeded, so any change is real; the drop counts only if the held-ball stalls after makes
(M35's kind) go down. Stop condition: if the human's controls are bound to the team's first player in a way that this would break (line 4),
stop and report how they are bound before changing it.
Expected in CJ's game: at /test/, after a basket the players stay where they were; the nearest player of the team scored on takes the ball
under the basket while his teammates are still around him, so he has someone to pass to. No more everyone reset to the same spots.
Results (Agent, 17 Dec 2026):
- Files and commits: Animation e9d1efb: `src/rules.js` (`rulesDead` marks a restart after a make; `rulesGive(team, why, spot, made)`: with
  `keepAfterMake` and a make in full court the inbounder is `rulesInbounder(team, at)`, the team's player nearest the spot among those
  who can take the ball, and `rulesPlaceYou(..., keep)` places only him and the ball: no teammate wing spot, no help spot, no
  `defSetOn` reset), `src/tuning.js` (`keepAfterMake` 0), `src/panel.js` (Rules folder slider), `tools/baseline.txt` (settings line only:
  `"keepAfterMake":0`), `docs/rules.md` (the setting), `tools/keep-check.js` (new: line 2), `tools/stall-find.js` (`--set`),
  `tools/five-check.js` (`same --set`). Main: `.github/workflows/pages.yml` turns it on in /test/ (PR #390, e358983).
- Line 1: switch off, `node tools/regression.js`: Browser and Headless sim "same as baseline"; `npm run check`: exit 0, every part passed.
- Line 2: `node tools/keep-check.js --sizes 2,5 --seeds 1-10 --keep 1 --hold held` (M36 landed, so 'held' as on /test/):
  2v2: 1035 restarts after a make; 5v5: 996. Inbounder seats (2v2) away1 242, home1 250, away2 270, home2 273; (5v5) away2 243, away1
  258, home2 248, home1 247: the teammate inbounds about half the time. Inbounder not the team's nearest, measured one step before the
  restart: 2v2 0, 5v5 2 (seed 5 at 792.04 s, the other was nearer by 1.6 cm; seed 6 at 458.53 s, by 0.4 cm; both still nearer after the
  step; the code picks at the end of the restart step, after everyone has moved, so near ties can go either way; at the moment of the
  pick it is the nearest by construction). Every other player in the restart step: largest move 0.130 m (2v2) and 0.093 m (5v5); beyond
  their own travel of the step before 0.111 m and 0.082 m; the same measure for the step before the restart (no restart in it): 0.099 m
  and 0.065 m. So the restart moves nobody but the inbounder beyond what players move in any step; the 0.05 m of the pass line is less
  than one step of a player running at 7 m/s (0.058 m), so a raw 0.05 m cannot hold while players keep their speed, as the Spec asks.
- Line 3, `node tools/stall-find.js --sizes 2,5 --seeds 1-10 --set ...` (stalled share of sim time; held / loose stalls):
  | Setting | 2v2 | 5v5 |
  |---|---|---|
  | before: keepAfterMake 0, holdCount close | 66.5% (124 held, 3 loose; seed 10 never ends) | 62.1% (120 held, 3 loose) |
  | M36 only: 0, held | 21.3% (0 held, 6 loose) | 17.4% (0 held, 18 loose) |
  | M37 only: 1, close | 10.1% (36 held, 0 loose) | 37.3% (27 held, 3 loose; seed 6 never ends) |
  | M37 and M36 (/test/): 1, held | 5.1% (0 held, 2 loose) | 0.0% (none) |
  Held-ball stalls after makes (M35's kind) go 124 to 36 (2v2) and 120 to 27 (5v5) with M37 alone, and to 0 with both. The last row run
  twice: identical (md5 136d6db8…). What remains on /test/: two loose-ball stalls in 2v2 (433 s; M35's loose kind).
  Points per game (both teams, 10-minute clock): before 63 (2v2) and 62 (5v5); M36 only 107 and 110; M37 and M36 211 and 206. Possessions
  no longer spend about 25 s frozen, so many more of them fit in the clock (about 100 makes a game now). A pace finding for the Mediator.
- Line 4, a human seat (scripted pad on Blue 1, 2v2 full court, `keepAfterMake` 1, `holdCount` held, seed 1): at 35.91 s after the
  red basket the nearest blue player is the teammate (home2, a bot): "Inbound for you after the made basket at -11.5, 1.2", the bot
  dribbles at 35.92 ("held -> dribble"); the human is off the ball (role 'off', ctrl 'pad'), his stick moved him 6.26 m in 1.5 s, and his
  Square called for the ball at 37.42 s ("CALL You called for the ball"). His controls go with his own player, not with the team's
  first seat (`controlFrame`, `src/players.js`), so nothing locks him out; the stop condition did not apply.
- Line 5: `node tools/five-check.js same --set keepAfterMake=1,holdCount=held`: 10 shots each in the first 60 s of game clock, the
  same list headless and in the browser page ("Same").
- Line 6: files as listed.
- Not done: other restarts (out of bounds, violations, fouls) unchanged, as the Spec says; 5v5's placeholder seats never inbound (they
  cannot take the ball yet). The rules log still says "Inbound for you" when the person's teammate inbounds (the team name is "You").
- What CJ should expect: at /test/, after a basket in full court nobody snaps back to fixed spots; the scored-on team's nearest player
  takes it out under the basket with the others where they were; scoring is much faster than before.
Verdict (Mediator, 17 Dec 2026, 14:45): **Done.** Size 20 minutes; actual 34 (13:53 to 14:27).
1. Done. `node tools/regression.js` on Animation 3b5e0e0 (Mediator): browser and headless "same as baseline".
2. Done in substance; the 0.05 m limit was the Mediator's error (rule 4): a player at 7 m/s moves 0.058 m a step, so 0.05 m cannot hold
   while players keep their speed, as the Spec asks. The right measure is the restart step against an ordinary step. Mediator's run
   (`tools/keep-check.js --sizes 2,5 --seeds 1-3 --keep 1 --hold held`): 345 and 296 restarts, inbounder not the nearest 0; largest move of
   anyone else beyond their own travel 0.077 m (2v2; the ordinary step before, 0.077 m) and 0.074 m (5v5; 0.049 m): centimetres, no
   placement (the old restart moved players metres).
3. Done. Stalled share on /test/ settings: 2v2 66.5% to 5.1%, 5v5 62.1% to 0.0%; held stalls 0; run twice identical.
4. Done. Human seat: when his teammate inbounds he plays off the ball, moves and calls for it; nothing locks him out.
5. Done. `five-check.js same` with both settings: same game in the browser and the sim.
6. Done.
Expected in CJ's game: at /test/, after a basket nobody snaps back to fixed spots; the nearest player of the team scored on takes it out
under the basket with his teammates around him; games flow. Scoring is now far too fast (M39).
Outside review (after two misses): -
CJ's game: -
