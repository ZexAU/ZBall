

## M44: A bot asks the game's own finish check before it taps for a layup or dunk
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation        Size: 20 minutes (one question at the decision, a switch, the release probe and pace before and after)        For: the Agent project's second chat
Why: CJ, 16 Dec (Part B): "i dont believe anything should expect an outcome based on what we give it. it should only action things it can
do. if a player build can't dunk, the bot shouldn't assume it can, this should extend to everything". CJ, 17 Dec 11:43: short shots
"almost definitely because of release timing and the rim, which can be a bug". M38 (archive): the bot decides a finish at `src/bot.js`
525 without `finishFor` (`src/finishing.js` 35 to 36: on the floor, not behind the rim, in range); where the game will not give one, the
tap becomes a jump shot let go 280 ms early (1v1: 124 such shots, 3 to 10% made; most in the air after an offensive rebound). The same
idea as `botDunkAsk` (M7): bots ask the same test a person's input meets, at the same moment.
Spec: when a bot would choose a layup or dunk, it asks `finishFor` (or the same test it runs) for the state its press will see; if the game
would not give a finish, the bot does not tap for one: it scores its other options (a real jump shot with a full hold, a pass, holding,
going back up later), as with any other choice. No change to what a person's input does, or to `finishFor`.
Must not change: people's shots; `finishFor`; jump-shot decisions.
Switch: `botFinishAsk` (0 on main; 1 on /test/); with 0 the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. `node tools/bot-release.js` (1v1) and `--five`, before and after: finish taps and dunks that came out as jump shots per game (124 in 24
   games before): 0, or each one left explained (M38's 37 "agreed then a jump shot" cases: traced, with file and line). Two runs identical.
3. The same runs: wide-open jump-shot share early / green / late and make rate, before and after.
4. `node tools/pace-check.js --sizes 2,5 --seeds 1-5` before and after: short-mid share of attempts and its make rate against the NBA (real.js).
5. Files: `src/bot.js`, `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` (settings line), `pages.yml` on main, `docs/bot-iq.md`,
   `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic. Stop condition: if the state the press will see cannot be judged at the decision (the 117 ms
flick window, as in M7), ask again at the press instead, and say which was built.
Expected in CJ's game: at /test/, bots no longer throw up rushed jumpers after grabbing a rebound in the air; they come down and go back up,
pass or shoot a proper jump shot. Fewer ugly misses near the basket.
Results (Agent):
- Commits on `Animation`: 7cadf2d (the change), merged with Animation 355edc3 (M43 came in; baseline conflict: Animation's taken, then the
  settings line redone) and ac48a76 (baseline); pushed, /test/ redeployed. On main: PR #402 (dc862d3), the `pages.yml` line that turns
  `botFinishAsk` on in /test/. Files: `src/bot.js`, `src/tuning.js` (`botFinishAsk: 0`), `src/panel.js` (Bot IQ folder, "Bots finish
  only when they can (0/1)"), `tools/baseline.txt` (settings line: only `{"botFinishAsk":0}` added, checked by parsing), `docs/bot-iq.md`.
- What was built (both, as the stop condition allows): at the decision, `botFinishFor(sprint)` (`src/bot.js`, new) runs `finishFor`
  with R2 as the bot would hold it. In `startShot`: no finish and in the air: it waits to land (holds the ball, protect; it decides
  again each step); no finish on the floor: a jump shot with a full hold; R2 only if the game would give the dunk, else a layup. In the
  `drive` branch: no finish: it keeps driving. And at the press: until the stick passes the flick window the tap asks `finishFor`
  again every step; if the finish has gone it becomes a full jump-shot hold from the same tilt (logged). People's input,
  `finishFor` and jump-shot decisions untouched.
- Line 1: switch off, on the merged code: `node tools/regression.js` "Browser: same as baseline", "Headless sim: same as baseline";
  `npm run check` exit 0 (also before the merge); bug roots current.
- Line 2 (`tools/bot-release.js` with its M38 settings, holdCount held and fiveOn 1, plus `botFinishAsk` 1 for "after" through an
  uncommitted copy that reads extra settings from an env var; the probe itself is unchanged). Two runs each, per-shot files identical
  (1v1 before, after; 5v5 before, after). Finish taps and dunks that came out as jump shots:
  1v1 24 games: before 124 (all still a tap, about 280 ms early); after 55 decisions, of which 39 became full jump-shot holds at the
  re-ask and 16 are still a tap. 5v5 seeds 1-5: before 28 (all taps); after 10, all turned into full holds, 0 taps.
  The 16 left (each replayed with `--replay SEED --set holdCount=held --set fiveOn=1 --set botFinishAsk=1`): 14 have contact with the
  defender during the tap (`src/contact.js` 112, CONTACT/FOUL lines inside the tap; e.g. seed 4 16.29 s, a blocking foul, the handler
  pushed back, closing -0.29 m/s); 1 (seed 4 121.6 s) a dribble move braking (`src/movereal.js` 91, "braking from 5.02 m/s"). Each
  drops the approach in the press step itself, after the bot's input for that step, so `finishFor`'s closing test (`src/finishing.js`
  49, `a.closing >= P.layupMinClosing`) fails at the press though it passed the step before; the bot cannot see it, as a person could
  not. 1 (seed 18 727.6 s) not traced. In 2 of the 14 the press came before the flick window (58 and 67 ms after the tilt), also in a
  contact step.
- Line 3, wide-open (6 ft +) bot jump shots, early / green / late, made: 1v1 before 248 shots, 21 / 61 / 19%, 69%; after 202, 11 / 68 /
  21%, 79%. 5v5 before 97, 20 / 63 / 18%, 33%; after 75, 13 / 64 / 23%, 25% (but see the stall below: not a fair comparison).
- 5v5 caveat: with the switch on, 3 of the 5 probe games (seeds 1, 4, 5) end in the known "loose ball nobody takes" stall
  (`docs/headless-sim.md` M35 note: every chaser lets it go, `src/intercept.js` 124): a rebound at rest on the floor from 122 s, 246 s,
  377 s to the horn (checked in the game state: ball free, still, shot clock frozen). The same stall appears with the switch off on
  other seeds (seeds 6-10: off 7, 8, 9 short; on 7, 8 short), so it is the game path changing, not this change. Not fixed here.
- Line 4 (`node tools/pace-check.js --sizes 2,5 --seeds 1-5`, the pace-check of 355edc3's parent, /test/ settings keepAfterMake,
  holdCount held, ownCapsule; "after" with botFinishAsk 1; all 20 games reach the horn): short-mid share of attempts and FG%:
  2v2 before 1.3% (8), 75.0%; after 1.8% (11), 72.7%. 5v5 before 2.2% (12), 66.7%; after 2.1% (11), 72.7%. NBA (real.js) 9.1%, 44.3%.
  Every short-mid group is under 30 attempts: no conclusion. Rim share 2v2 1.7 -> 3.0%, 5v5 2.2 -> 2.5%; dunks 509 -> 472 (2v2),
  395 -> 387 (5v5).
- Not done: seed 18 case; the measurements predate the M43 merge (ownSpeed off by default, so the probe settings are unchanged; /test/
  now also has ownSpeed on, not measured with this switch).
- Expected in CJ's game (for the Mediator to confirm): at /test/ a bot that grabs a rebound in the air no longer throws the ball up at
  once; it lands and goes back up, or shoots a full jump shot.
Verdict (Mediator, 17 Dec 2026, 17:20): **Done.** Size 20 minutes; actual 55 (15:53 to 16:48; a merge with M43 in between).
1. Done. Regression "same as baseline" on the merged code (Agent; the Mediator's run on 355edc3 the same day covers the other switches).
2. Done. Taps that came out as jump shots: 1v1 124 to 16, 5v5 28 to 0. Each of the 16 explained: 14 contact during the tap, 1 a braking
   dribble move, and the one the Agent left (seed 18, 727.6 s) traced by the Mediator's replay: the layup is decided at 727.37, the
   defender's poke reaches in at 727.42 ("Poke dodged"), the press at 727.48 is a jump shot: the defender acting inside the tap, the same
   kind as the 14. A person pressing in that step would get the same.
3. Done. Wide-open 1v1: early 21 to 11%, made 69 to 79%. 5v5 not comparable (the loose-ball stall in 3 of 5 games).
4. Done. Short-mid groups under 30 attempts: listed, no conclusion.
5. Done.
Expected in CJ's game: at /test/, a bot that grabs a rebound in the air no longer throws it up at once; it lands and goes back up, or
shoots a full jump shot. Fewer ugly misses at the rim.
Outside review (after two misses): -
CJ's game: -
