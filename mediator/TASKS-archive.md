

## M38: Why the bots release wide-open jump shots early (measure only)
Status: Done        Issue: -        Opened: 17 Dec 2026        Branch: Animation (tools; report on main)        Size: 20 minutes (a per-shot log over seeded games, the cause traced to file and line)        For: the Agent project's second chat
Why: CJ, 17 Dec 11:43: "work on things as we go"; 11:43, on the missing short shots: "almost definitely because of release timing and the
rim, which can be a bug". The research room's measurement (`paperleague/README.md`, Results 1, 24 bot games, 1v1): 179 of 188 wide-open
jump shots were released early on the meter, median make chance 4.5%, 8% made (NBA 41.6 to 55.9%); jump shots overall 49% green, 31%
late, 20% early. All three blind reviews (`docs/research/gamemodes/blind-review-responses.md`) put this first among the game's flaws.
The rule it should follow (Part B): "a bot's shot is graded from a hold time with an error drawn from its rating, no direct make chance",
so early and late should sit around the green, spread by rating, whatever the defender's distance. CJ, 17 Dec: the NBA is the baseline.
Spec: measure and report; no change in `src/`. On Animation head with the /test/ settings (`holdCount` 'held', `fiveOn`), 1v1 half court
(`sim/cli.js --rules half --matches 24 --seed 1 --minutes 10`) and Watch 5v5 (seeds 1 to 5): per jump shot by a bot, the defender's
distance, the bot's planned hold, its drawn timing error, the actual hold, the meter reading at release (green, early, late, by how
much), the make chance and the result. Group by openness (wide open 6 ft and over, open, contested). Find what makes the open ones early:
the code that sets the hold or ends it (file and line), against the rule above.
Must not change: anything in `src/`, `sim/`; the regression run.
Pass lines:
1. A table by openness: shots, early / green / late shares, median hold error (ms), make rate; two runs identical.
2. The timing error's mean and spread by openness against the rule (mean near zero, spread from the rating): yes or no, with numbers.
3. The cause named with file and line and shown in one replayed shot (`--replay SEED`, the log lines from the decision to the release).
4. Files: a script under `tools/`, `docs/shooting-stats.md` (a short "Bot release timing" note), `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic; a group with under 30 shots is listed but not used for a conclusion. Stop condition: if the bot's
hold cannot be read per shot from the log or state, name the field to add (the bug-log rule) and stop.
Expected in CJ's game: nothing changes; CJ gets why the bots miss open jumpers, in a sentence, and the fix is the next task.
Results (Agent):
- In a sentence for CJ: the open jumpers the bots "release early" are mostly layups and dunks that never happened: the bot taps the
  shot stick for a finish where the game will not give one (mostly in the air after an offensive rebound), so the tap becomes a jump
  shot let go 280 ms early. Real jump shots follow the rule. Fix (next task): the bot asks the game's own finish check before tapping.
- Commits: 9b8178a on `Animation` (pushed as merge ba67add): `tools/bot-release.js` (new; wraps `Bot.prototype.startShot` and
  `gradeMeter` in the running game, no file changed), `docs/shooting-stats.md` ("Bot release timing (M38)"). No `src/` or `sim/` change;
  `node tools/regression.js`: browser and headless sim "same as baseline".
- Line 1 (`node tools/bot-release.js` = 1v1 half court seeds 1-24, 10 min, holdCount held, fiveOn 1; `--five` = Watch 5v5 seeds 1-5;
  the probe plays the same jobs as `sim/cli.js`). Two runs each, per-shot files identical (1v1 2,535 bot jump shots; 5v5 322).
  | 1v1, by openness | shots | early | green | late | median offset from green centre (ms) | made |
  |---|---|---|---|---|---|---|
  | contested (< 4 ft) | 1,959 | 12% | 54% | 34% | +12 | 40% |
  | open (4-6 ft) | 331 | 13% | 61% | 25% | +3 | 59% |
  | wide open (6 ft +) | 245 | 20% | 61% | 19% | +3 | 69% |
  | 5v5: contested / open / wide open | 96 / 130 / 96 | 19 / 8 / 19% | 52 / 63 / 64% | 29 / 29 / 18% | +12 / +20 / +3 | 31 / 12 / 33% |
  By the bot's decision (1v1): jump-shot decisions 2,415: 9% early, 59% green, 33% late, 47% made; finish taps 71 and dunks 49 that
  came out as jump shots: 100% early, offset -280 ms, 3% and 10% made. Wide open: 34 of the 245 are such taps (all early), 211 are
  jump-shot decisions (7% early, 71% green, 80% made).
- The research room's number is the 16 Dec build: the same probe on 099a203 (the build of its run, M29): wide open 188 shots, 95% early
  (179), 8% made, and only 9 of the 188 were jump-shot decisions; 271 finish taps and dunks came out as jump shots. Today 120.
- Line 2, the rule (hold around the green's centre, error spread from the rating): drawn timing error, jump-shot decisions, mean / sd:
  1v1 contested 1.1 / 30.5 ms, open -1.5 / 28.1, wide open -1.9 / 27.7 (sd asked 30.0: rating 75 and IQ); 5v5 3.3 / 29.9, 2.4 / 29.8,
  -4.5 / 30.3. Yes: mean near zero, spread as asked, whatever the distance. One bias: the actual hold is longer than planned by a
  median 12.5 ms (the stick is let go on the first physics step past the planned hold and the release lands a step later), so jump
  shots lean late (33% late against 9% early). Not the reported problem; noted.
- Line 3, the cause: `src/bot.js` 525 decides a finish (`dunk || finishOn && in layup range && closing`) without the game's other tests,
  and 526 then holds only `flickWindow + 0.05` s. The game's choice at the press, `finishFor` (`src/finishing.js` 35-36), returns no
  finish when the player is not on the floor, behind the rim, or out of range; the tap is then a jump shot graded by `gradeMeter`
  (`src/shooting.js` 131) at 33%. Of the 120 in 1v1: 69 in the air (31 of the 34 wide-open ones), 14 behind the rim, 37 where
  `finishFor` agreed at the decision and it still came out a jump shot (not traced). One replayed shot,
  `node sim/cli.js --rules half --minutes 10 --replay 4 --no-stats --set holdCount=held --set fiveOn=1`:
  "270.14s PLAYER Jump at 6.18 m/s" / "270.39s HANDLE free -> held (hands secured a rebound 2.76 m high in the air ...)" /
  "270.39s BOT Home bot: shoot 1.94 (...) defender 1.9 m" / "270.39s BOT Home bot: layup" / "270.51s SHOT Right stick held past
  the flick window: shot starts 117 ms after the tilt" / "270.59s SHOT Stick mode: Jump shot, released 27 ms before the top of the
  jump" / "270.59s SHOT Meter released at 33% (0.20 s), green 74-86%: EARLY, 246 ms early ..." / "Chance (mid from 3.1 m): ... = 4% |
  roll 0.90: MISS". (Shot record: 3.37 m to the defender at release, wide open.)
- Not done: the 37 agreed-then-jump-shot cases; why 5v5 open shots make 12% with 63% green (not timing). Proposed follow-ups.
- Expected in CJ's game: nothing changes.
Verdict (Mediator, 17 Dec 2026, 15:50): **Done.** Size 20 minutes; actual 25 (15:03 to 15:28).
1. Done. Mediator re-ran `node tools/bot-release.js` on Animation b0a382f (with M42): jump-shot decisions by openness 2,216 / 306 / 212,
   the drawn error -1.9 to 0.9 ms mean and 28 to 30 ms spread, the Agent's numbers (the totals per openness are a little higher because M42
   now saves the shots that used to be dropped). Two runs identical (Agent).
2. Done. Yes: the rule holds for jump-shot decisions (mean near zero, spread as asked, whatever the distance). Noted: the actual hold runs
   about 12.5 ms past the plan (one physics step), so jump shots lean late (33% late, 9% early).
3. Done. The "early" open jumpers are finishes the game would not give: the bot decides a layup or dunk (`src/bot.js` 525) without the
   game's own check (`finishFor`, `src/finishing.js` 35 to 36: not on the floor, behind the rim, out of range), taps for a finish, and the
   tap becomes a jump shot 280 ms early (3 to 10% made). Replayed: seed 4, 270.14 to 270.59 s, a layup decided in the air after a rebound.
   On the 16 Dec build the research room measured, 179 of 188 wide-open "jumpers" were these.
4. Done.
In a sentence for CJ: the bots time real jump shots right; the bad "open jumpers" are layups and dunks they try where the game will not
let them (mostly in the air after a rebound), which turn into rushed jump shots. M44 fixes it.
Outside review (after two misses): -
CJ's game: -
