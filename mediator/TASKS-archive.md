

## M43: Defenders can stand up and run back: the crouch slides at slide speed, running is at the body's own top speed, and bots may choose it
Status: Done        Issue: -        Opened: 17 Dec 2026 (rewritten 15:25 after CJ's note)        Branch: Animation        Size: 40 minutes (stance and run speeds per body, the bots' run-back option, a sourced dribble cost, the dunk and pace checks)        For: the Agent project's main chat
Why: CJ, 17 Dec 14:53: "dunks are OP cause we have no systems in place to help defenders block it"; 15:18: "i noticed the bots can sort
of sprint while in the L2 crouch stance. the issue in general though seems like a training issue more than actual design. we've not taught
them to sprint back on defence without L2 stance". CJ, 11:52 (Part B): open actions the sim can explore, not scripted movements; 16 Dec:
the body gates everything; 17 Dec: the NBA is the baseline. M40 (archive): 89% (2v2) and 79% (5v5) of dunks have no defender who could
reach the ball, almost all a sprint straight after the other team's make; the ball handler runs at 7.0 m/s (`sprintSpeed`) while every
defender is held at 5.5 (`defSpeed`) and the help defender 5.06 (`src/help.js` 53), whatever their builds, in their defensive stance.
Spec:
- Two ways for any defender to move, as a person has: the stance (L2 crouch: slides and backpedals) and running upright (no L2). The
  stance's top speed is a slide's, from the sourced numbers (`moveSide`, `moveBack` shares and the 2-2 shuffle times in
  `docs/research/movement-realism.md`, S9, on Animation), so a crouched defender can no longer go at near sprint speed. Running upright is
  the player's own top speed from their body and speed rating, the same source the ball handler's speed comes from (`limits.js` ceiling).
  One speed source for every player: ball handler, on-ball defender, help defender, off-ball attacker, 5v5 placeholders; bots and people.
- Running with the ball costs a share of top speed from a source (`data/reference/` with id, or the nearest sourced value, said so).
- The bots' choice: running back is an option a defender bot may take, scored with its other options like every bot decision (for example
  worth more the further the ball is ahead of it and the nearer the ball is to its rim), with its weight a slider so later training can tune
  it; not a scripted path. Whether it stands up and runs, and when it drops back into the stance, comes from that choice.
Must not change: the ball handler's speed for a given build except the sourced dribble cost; what a person does with L2 held or released
apart from the speeds now coming from their body.
Switch: `ownSpeed` (0 on main = today's fixed caps and no run-back option; 1 on /test/); with 0 the regression equals the baseline.
Pass lines:
1. Switch off: `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. A table of top speeds per way of moving (stance slide, backpedal, run, run with the ball) for Balanced, Big and the 1.50 m and 2.40 m
   ends, before and after, each with its source; the stance's against the 2-2 shuffle (1.2 to 1.45 s, S9) by a scripted shuffle.
3. `node tools/dunk-check.js --sizes 2,5 --seeds 1-5` before and after: dunks per game, group (a) share, made rate, and new columns: each
   defender's mode (stance or running) and heading over the first 3 s after an inbound, and the share of transition plays where a defender
   reaches the paint before or with the ball. Two runs identical.
4. `node tools/pace-check.js --sizes 2,5 --seeds 1-5` before and after: points a minute and dunk share of attempts against the NBA (4.62;
   6.1%).
5. Files: `src/` where speeds and the defender bots' choices are (list them), `src/tuning.js`, `src/panel.js`, `tools/baseline.txt`
   (settings line), `pages.yml` on main, `data/reference/`, the two tools (new columns), `docs/stance-and-movement.md`, `docs/bot-iq.md` or
   `docs/ai-architecture.md` (the new option), `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic. Do not expect the NBA's 6% from this alone: blocks by contact and help at the rim are not built.
Working means group (a) falls and defenders now reach the paint before or with the ball in most transition plays; if not, the mode and
heading columns say why (still crouched, wrong way, or too slow), and that is the next task. Stop condition: if the ball handler's speed
is a fixed number for everyone today rather than his body's, report it and set every player from the same source, saying how far he
changes.
Expected in CJ's game: at /test/, after a basket the defending bots stand up and run back, then drop into their stance near the paint; a
crouched defender (bot or you, L2 held) slides at a believable slide speed and can no longer keep up with a sprint; you, released from L2,
run at your build's own speed. A quick guard catches a big on the break; a slow big does not catch a guard. Fewer free dunks after a basket.
Results (Agent):
- Commit: Animation 276df06. `src/` where speeds and the defender bots' choices are: `src/help.js` (new `ownSpeedOn`, `ownTop` (a body's
  build sprint: `P.sprintSpeed` for the bound ball handler, else `kit.off.sprintSpeed`), `ownJog`, `defTop`, `stanceMult`, `runBackScore`,
  `runBackSpot`, `ownBodyStep`; the person helping and the help bot use them), `src/defender.js` (183: the cap), `src/bot.js`
  (`defenceMove`: the run-back option; the seal's speed), `src/five.js` (placeholders), `src/teammate.js` (the off-ball attacker's own jog
  and sprint, before the ball handler's), `src/player.js` (with the ball: `ownDribbleShare`), `src/intercept.js`, `src/reach.js`,
  `src/contact.js` (the bots' predictions and the running test read the same speeds), `src/tuning.js` (`ownSpeed` 0, `ownDribbleShare`
  0.88, `botRunBack` 1), `src/panel.js` (Defender folder: three sliders), `tools/baseline.txt` (settings line). `data/reference/
  movement-speeds.json` and `sources.json` (`conte2020`, `S9`). Tools: `tools/speed-table.js` (new), `tools/dunk-check.js` (`--set`,
  transition columns), `tools/pace-check.js` (`--set`). Docs: `docs/stance-and-movement.md` ("Own speeds (M43)"), `docs/bot-iq.md`
  ("Running back") on Animation. `pages.yml` and the switch register: main PR (0007fe3), /test/ has `ownSpeed` 1. Pages dispatched.
- Stop condition checked: the ball handler's speed is not a fixed number: it is his build's `sprintSpeed` from the speed rating
  (`src/ratings.js` 49-50). Defenders were the fixed ones (`defSpeed` 5.5 for everyone, help 5.06), and the bot teammate ran at the ball
  handler's jog. Now all read the same source.
- A fact found on the way (the "crouched sprint" CJ saw): in the stance the speed share came from `dirMult`, which gives a step toward the
  body's facing the full top speed, and in the L2 stance the defender faces where it slides, so a stance shuffle peaked at 5.49 m/s
  (= `defSpeed`). With `ownSpeed`, crouched movement is capped at the slide or backpedal share whichever way it goes (`stanceMult`).
- Pass 1: switch off, `node tools/regression.js`: "Browser: same as baseline. Headless sim: same as baseline" (after the last code change);
  `npm run check`: exit 0.
- Pass 2, `node tools/speed-table.js` (m/s; before = the fixed caps, after = own speeds):

  | Build | Own sprint | Stance slide before / after | Backpedal before / after | Run upright before / after | With the ball before / after | Help bot before (any way) |
  |---|---|---|---|---|---|---|
  | Balanced (1.90 m) | 7.00 | 3.58 / 4.55 | 3.85 / 4.90 | 5.50 / 7.00 | 6.30 / 6.16 | 5.06 |
  | Big (2.08 m) | 6.20 | 3.58 / 4.03 | 3.85 / 4.34 | 5.50 / 6.20 | 5.58 / 5.46 | 5.06 |
  | 1.50 m, fastest allowed | 7.76 | 3.58 / 5.04 | 3.85 / 5.43 | 5.50 / 7.76 | 6.98 / 6.83 | 5.06 |
  | 2.40 m, fastest allowed | 6.81 | 3.58 / 4.43 | 3.85 / 4.77 | 5.50 / 6.81 | 6.13 / 5.99 | 5.06 |

  Sources: sprint from the speed rating capped by height (`ratingCeiling`); slide 0.65 and backpedal 0.7 (`moveSide`/`moveBack`,
  movement-realism.md); with the ball 0.9 before (no source), 0.88 after (`conte2020`: 3.99 s / 4.54 s over 20 m, Under-10 players,
  dominant hand: the nearest sourced value; no adult table could be read). Scripted 2-2 shuffle in the L2 stance (S9 1.23 to 1.40 s;
  band 1.2 to 1.45): before 1.350 s for every build (peak 5.49 m/s, the crouched sprint); after Balanced 1.300 s (peak 4.90), Big 1.367 s
  (4.34), 1.50 m 1.225 s (5.43), 2.40 m 1.300 s (4.77): all inside.
- Pass 3, `node tools/dunk-check.js --sizes 2|5 --seeds 1-5` (before) and `--set ownSpeed=1` (after, run twice: `cmp` identical for both
  sizes). Before equals M40's dunk table exactly.

  | | 2v2 before | 2v2 after | 5v5 before | 5v5 after |
  |---|---|---|---|---|
  | Dunks per game | 102.2 | 57.8 | 79.0 | 53.8 |
  | Group (a) share (made) | 89.2% (98.2%) | 21.1% (90.2%) | 79.2% (97.4%) | 36.1% (97.9%) |
  | (b) / (c) share | 0% / 10.8% | 2.1% / 76.8% | 0% / 20.8% | 3.0% / 61.0% |
  | Dunks made | 97.3% | 85.1% | 97.0% | 88.5% |
  | Transition plays (start over 14 m out) | 619 | 524 | 557 | 523 |
  | Defenders' mode, first 3 s (samples) | run 84.3%, stance 15.7% | run 65.9%, stance 34.1% | stance 66.8%, run 33.2% | run 70.0%, stance 30.0% |
  | Heading, first 3 s | toward rim 76.6%, still 10.9, across 9.0, away 3.5 | toward rim 61.9%, across 15.8, still 12.9, away 9.4 | toward 80.3%, across 9.1, still 8.2, away 2.4 | toward 79.8%, still 9.2, across 6.6, away 4.4 |
  | A defender in the paint before or with the ball | 13 of 574 (2.3%) | 110 of 451 (24.4%) | 34 of 474 (7.2%) | 107 of 428 (25.0%) |

  (b) after: 6 and 8 dunks (under 30), every one a help defender, and a bot help defender never jumps (`src/help.js`, M40).
- Pass 4, `node tools/pace-check.js --sizes 2,5 --seeds 1-5` before / `--set ownSpeed=1` after: points a minute (both teams; NBA 4.62)
  2v2 23.62 -> 16.96 (5.12x -> 3.67x), 5v5 20.28 -> 17.64 (4.39x -> 3.82x); dunk share of attempts (NBA 6.1%) 2v2 80.5% -> 69.2% (509/632
  -> 287/415), 5v5 72.7% -> 63.3% (395/543 -> 267/422); points per possession 1.78 -> 1.44 and 1.61 -> 1.44.
- Reading against "working": group (a) falls (89 -> 21%, 79 -> 36%). Defenders reach the paint before or with the ball in a quarter of
  transition plays, not most. What the columns say: a third of the defender samples in the first 3 s are still in the stance (guarding
  their man, so not behind the ball), and the paint arrival is mostly the run-back defender's: the on-ball defender guards in front of the
  handler (its guard spot, not the paint), and a defender level with or ahead of the ball scores 0 for running back by design. So the next
  question is the guard spot in transition (protect the rim first, or pick up the ball), not speed. CJ's call or the Mediator's.
- NOT right, seen: (1) 2v2 seed 1 with `ownSpeed` does not finish: `node tools/stall-find.js --sizes 2 --seeds 1-1 --set
  keepAfterMake=1,holdCount=held,ownCapsule=1,ownSpeed=1`: one 2,078 s "held" stall from 321.8 s, a free throw never taken after a blocking
  foul (the stale bot shot plan stall M35 found, not fixed yet); its numbers count up to that point. (2) Free throws rise a lot: FTA per
  FGA 0.051 -> 0.586 (2v2) and 0.127 -> 0.616 (5v5), NBA 0.243: defenders now arrive, and blocking fouls follow (the log above shows one).
  Proposed follow-ups: the free-throw stall fix (M35's cause 3); the fouls at the rim on arrival; the transition guard spot; a bot help
  defender's jump.
- What CJ should expect at /test/: after a basket, defender bots behind the ball stand up and run back, then drop into their stance
  near the paint; a crouched defender (bot or you holding L2) slides at about 4 to 5 m/s and cannot keep up with a sprint; released from
  L2 you run at your build's own speed; quick bodies catch slow ones on the break. Fewer free dunks, many more fouls and free throws.
Verdict (Mediator, 17 Dec 2026, 16:45): **Done.** Size 40 minutes; actual 23 (15:53 to 16:16).
1. Done. Mediator on Animation 355edc3: `node tools/regression.js` "same as baseline" (browser and sim).
2. Done. `node tools/speed-table.js` (Mediator): the Agent's table; crouched peak 5.49 m/s for every build before, 4.34 to 5.43 by body
   after; every 2-2 shuffle inside S9's 1.2 to 1.45 s. Dribble share 0.88 from `conte2020` (Under-10 players: the nearest sourced value,
   said so). The crouched sprint CJ saw was `dirMult` giving a slide toward the facing the full top speed.
3. Done. Mediator: `dunk-check.js --sizes 2 --seeds 1-5 --set ownSpeed=1`: 289 dunks, 85.1% made, (a) 61 (21.1%), (c) 222 (76.8%), the
   Agent's numbers; new columns for mode, heading and paint arrival.
4. Done. Points a minute 23.6 to 17.0 (2v2) and 20.3 to 17.6 (5v5) against the NBA's 4.6; dunk share 80 to 69% and 73 to 63% (NBA 6.1%).
Reading rule: group (a) fell (89 to 21%, 79 to 36%); defenders reach the paint before or with the ball in 24 to 25% of transition plays,
not most. As the rule says, the columns say why: the on-ball defender picks up the handler at his guard spot instead of getting to the
rim, and a third of defender samples are still in the stance. That is the next question (transition: stop the ball or protect the rim).
Found: with fouls on, free throws per attempt rise to 0.59 and 0.62 (NBA 0.24; CJ plays with fouls off), and 2v2 seed 1 never finishes
(M35's free-throw stall).
Expected in CJ's game: at /test/, after a basket the defending bots behind the ball stand up and run back, then drop into their stance
near the paint; holding L2 you slide at 4 to 5 m/s and cannot keep up with a sprint; released, you run at your build's own speed; a quick
guard catches a big on the break. Clearly fewer free dunks; still many dunks, now mostly contested. With fouls on, many more fouls.
Outside review (after two misses): -
CJ's game: -
