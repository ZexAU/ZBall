

## M47: In transition, the defenders' choice between stopping the ball and getting to the rim (a scored option, not a script)
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation        Size: 30 minutes (one option in the defender bots' scoring, sliders, the dunk and pace checks)        For: the Agent project's main chat
Why: CJ, 17 Dec 14:53: "dunks are OP cause we have no systems in place to help defenders block it"; 15:18: "we've not taught them to sprint
back on defence"; 11:52: open actions the sim can explore, not scripted movements. M43 (archive): defenders now run at their own speeds,
but reach the paint before or with the ball in only 24 to 25% of transition plays; the on-ball defender picks up the handler at his guard
spot instead of getting to the rim, and a defender level with the ball scores 0 for running back by design.
Spec: in the defender bots' scoring (where M43's run-back option lives), a "protect the rim" option beside "stop the ball" and "guard my
man": worth more the nearer the ball is to the rim and the faster it comes, the fewer teammates are between it and the rim, and the more
this body can do at the rim (reach and vertical against the attacker's); worth less when this defender is the only one who can slow the ball.
Each weight a slider (training tunes them later). Bots and their bodies only: no scripted spots. With fouls off (M46's list).
Must not change: people's defence; half-court defence when no transition (the ball under 14 m from the rim it attacks at the start).
Switch: `botRimFirst` (0 on main; 1 on /test/ through M46's list); with 0 the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. `node tools/dunk-check.js --sizes 2,5 --seeds 1-5` (fouls off) before and after: a defender in the paint before or with the ball, share of
   transition plays; group (a) share; dunks per game; made rate. Two runs identical.
3. `node tools/pace-check.js --sizes 2,5 --seeds 1-5` before and after: points a minute and dunk share against the NBA (4.62; 6.1%).
4. What the ball handler does when the rim is protected (pull-up, pass, slow down): shares, from the log.
5. Files: `src/bot.js` and `src/help.js` (where the options are scored), `src/tuning.js`, `src/panel.js`, `tools/baseline.txt`, the list
   (M46), `docs/bot-iq.md`, `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic. Working means the paint arrival share rises clearly above 25% and group (a) falls; if not, say
which option the defenders chose instead (from the log). Stop condition: if the defenders' choice cannot be scored without a fixed spot
list, stop and say what is missing.
Expected in CJ's game: at /test/, on a fast break at least one defender sprints to the rim first and turns to face the ball; the handler
has to pull up, pass or go into a body. Dunks drop further; you can still beat a slow defence with speed.
Results (Agent):
- Commits: Animation 3d48732 (the change; measured on this head), then 37b51a3 (merged with the other chat's M45 `airDunk`;
  `test-settings.json` and the baseline settings line keep both; regression on 37b51a3 "same as baseline" in browser and sim). Main: PR
  (54376b3) puts `botRimFirst: 1` in `test-settings.json` (M46's list), so /test/ has it on; Pages dispatched.
- Files: `src/help.js` (new: `transitionNow`, `rimReachOf`, `attRimReach`, `rimFirstScore`, `rimSpot`; the help bot scores protect the rim
  beside guarding its man and running back), `src/bot.js` (`defenceMove`: the on-ball bot scores it beside stopping the ball and running
  back), `src/tuning.js` (`botRimFirst` 0, `botRimW` 6, `botRimBody` 1, `botRimOnly` 0.5, `botRimDepth` 1.5), `src/panel.js` (five sliders,
  Defender folder), `tools/baseline.txt`, `src/bugroots.js` (regenerated: the new `RIM_TR`), `tools/dunk-check.js` (the ball handler's
  first action once the rim is protected), `docs/bot-iq.md` ("Protecting the rim in transition (M47)"). `src/five.js` is not changed (not
  in the file list): the six 5v5 placeholders still guard their man or run back; the 2v2 four in 5v5 have the new option.
- The score (`rimFirstScore`): botRimW x (1 - ball-to-rim / 28 m) x (0.5 + 0.5 x closing speed / 7 m/s) / (1 + teammates between the ball
  and the rim) x (1 + botRimBody x (own reach + vertical - the attacker's), 0.2 to 2) x botRimOnly when nearest the ball with no teammate within
  3 m; guarding and stopping the ball are worth 1; transition only (a possession that started over 14 m from its rim). The spot is geometry
  (in front of the rim on the ball's line, `botRimDepth`), not a list. `botRimW` 6 chosen from one seed (2v2 seed 1: weight 3 gave 7.3% paint
  arrival and switched near 1 constantly; 6 gave 48.6%); it is a slider for training.
- Pass 1: switch off, `node tools/regression.js` "same as baseline" (browser and sim), on 3d48732 and again on 37b51a3; `npm run check` exit 0
  (with "test-settings check passed" and "record check passed").
- Pass 2 (fouls off, the M46 list; before = the list, after = `--set botRimFirst=1`; after run twice, `cmp` identical for both sizes):

  | | 2v2 before | 2v2 after | 5v5 before | 5v5 after |
  |---|---|---|---|---|
  | A defender in the paint before or with the ball (transition plays) | 39 of 425 (9.2%) | 168 of 349 (48.1%) | 35 of 389 (9.0%) | 93 of 346 (26.9%) |
  | Group (a) share (count) | 9.6% (33) | 23.1% (45) | 21.6% (72) | 22.5% (54) |
  | Dunks per game | 68.4 | 39.0 | 66.6 | 48.0 |
  | Dunks made | 83.9% | 82.1% | 86.5% | 83.8% |

  (The before differs from M43's after: fouls are off now and `botFinishAsk` is on, M46.)
- Pass 3, `node tools/pace-check.js --sizes 2,5 --seeds 1-5` before / `--set botRimFirst=1`: points a minute 15.02 -> 12.96 (2v2; 3.25x ->
  2.81x the NBA's 4.62) and 14.44 -> 12.94 (5v5; 3.13x -> 2.80x); dunk share of attempts 63.7% -> 42.3% (342/537 -> 195/461) and 65.9% ->
  54.2% (333/505 -> 240/443); NBA 6.1%. Jumpers 163 -> 221 and 145 -> 167.
- Pass 4, the ball handler's first action once a defender is in the paint before the ball (after; `dunk-check`'s new line): 2v2, 190
  plays: pull-up jumper 32.6%, pass 25.3%, dunk 18.4%, layup 12.6%, possession over first 11.1%; slowed under 60% of his speed within 1 s
  44.7%. 5v5, 98 plays: pull-up 35.7%, pass 32.7%, dunk 16.3%, layup 11.2%, possession over 4.1%; slowed 49.0%.
- Reading: the paint arrival rises clearly above 25% (48.1%, 26.9%), dunks per game and the dunk share fall, but group (a) does not fall
  (2v2 33 -> 45 dunks, 9.6 -> 23.1%; 5v5 72 -> 54 dunks, share level). Why, from the (a) dunks' logs (gather to roll): in 2v2, 24 of the 45
  show the protector leaving the rim during the gather ("leaves the rim: back to guarding" 13 + 6 + 3, "back to the ball" 2): the closing-speed
  term drops as the handler brakes into his gather, the score falls under 1 and he steps out just as the dunk comes. 16 have no choice line
  in that window. More (a) dunks also come after a pass (14 of 45 against 3 of 33): the protector left his man. In 5v5 the (a) dunks' logs
  are the placeholders running back (not given the new option). Proposed follow-ups: what the score reads as "the ball comes" during a
  gather (the handler's intent to finish rather than his floor speed); the placeholders' option; the help's man left open.
- What CJ should expect at /test/: on a fast break the help defender (and sometimes the on-ball one) sprints to the rim and squares up; the
  handler pulls up or passes more often. Dunks drop; a defender can still step out of the rim as the dunker gathers.
Verdict (Mediator, 17 Dec 2026, 18:05): **Done** on the Pass lines; the reading rule is half met. Size 30 minutes; actual 21 (17:19 to 17:40).
1. Done. Regression "same as baseline" (Agent on 37b51a3; Mediator on 3e49968).
2. Done. Mediator: `dunk-check.js --sizes 2 --seeds 1-5` with the /test/ list: 195 dunks (39 a game), 82.1% made, (a) 45 (23.1%): the
   Agent's after. Paint arrival 9% to 48% (2v2), 9% to 27% (5v5). Two runs identical (Agent).
3. Done. Points a minute 15.0 to 13.0 (2v2) and 14.4 to 12.9 (5v5), NBA 4.6; dunk share 64% to 42% and 66% to 54%, NBA 6.1%.
4. Done. With the rim protected the handler pulls up 33 to 36%, passes 25 to 33%, still dunks 16 to 18%.
5. Done.
Reading rule: paint arrival rises clearly (yes); group (a) falls (no: 2v2 33 to 45 dunks). Said why, from the logs: the protector steps out
of the rim during the handler's gather (the closing-speed term drops as he brakes), and more (a) dunks follow a pass (the protector's man).
Noted: `botRimW` 6 was picked on seed 1, which is in the measured seeds; it is a slider for training. M48 follows.
Expected in CJ's game: at /test/, on a fast break the help defender (sometimes the on-ball one) sprints to the rim and squares up; the
handler pulls up or passes more often; dunks are clearly fewer. A defender may still step out of the rim just as the dunker gathers.
Outside review (after two misses): -
CJ's game: -
