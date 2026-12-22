Holds up: P2 at 1c9fa5b (`passRead`, `passReadAir` and the slider `passReadCone`) mends both of the second check's warnings that were its own. The 30° cone is now a slider, and the 2v2 helper's chase in the air sees the ball and the receiver one reaction late. With both switches off, it is `start` to the digit, and on seeds 11 to 14 nothing is read sooner than a person could see it. Two small points remain that are not this piece's to fix alone: the read falls back to the live floor when `botCatchSee` is off, and with P1 merged, the in-air chase of every other defender still runs at 30 m/s² (P1's `fiveActor`).

# Check of P2, third version (1c9fa5b)

Checked 21 Dec 2026, 04:33 to 04:50 UTC. This was a short check: the diff since dd02206, the regression check, seeds 11 to 14 and the staged count. I counted and read code. I watched nothing.

1. **The diff since dd02206** touches only `src/passread.js`, `src/tuning.js`, `src/panel.js`, `src/bugroots.js` (regenerated) and the report.
   - **The cone:** `PREAD_CONE` is gone. `P.passReadCone` (30) is in `src/tuning.js`, and the panel has a 0 to 90° slider marked "a choice, not measured".
   - **The helper in the air:** `passFlightPath(lag)` now keeps the ball's state each step of its flight (`PREAD.ball`). It flies the ball on from where it was one reaction ago (`icPath` from that state), and it takes the receiver from `NEWS.floor` one reaction ago, running on. I checked the time shifts by hand and they are right. With no record of the ball, it falls back to the ball now (a pass he wasn't watching). That should be rare, because the record starts at the first step of the flight.
   - **No `Math.random`, no new number** apart from the record's length (120 steps, about 1 s, longer than any lag).
2. **Switches off = `start`.** `node tools/regression.js --node` with both switches off by default, and `--set passRead=0 --set passReadAir=0` on the branch as pushed, both print "Headless sim: same as baseline: behaviour unchanged." Seeds 11 to 14 with both off give the same tables as `start` to the digit.
3. **Seeds 11 to 14, switches on** (`measure.sh`):
   - **5v5:** exactly as at dd02206, which is right, since nothing that 5v5 runs changed. Steals 35.5 → 32.8 per 100 trips. Bad passes stolen 24 → 19 (by seed: 6/3, 1/5, 5/6, 12/5). Points 93.8 → 95.8 per 100 trips.
   - **2v2:** steals 3.8 → 2.4 a team a game, turnovers 6.3 → 4.3, FG% 43% → 44%. Shots within 1 s of the check ball: 244 (27% in) → 250 (24% in). Passes 0.18 → 0.23 a possession.
   - The 2v2 steals and turnovers fall by more than a quarter. `start` itself gives 2.1 to 3.8 steals from one seed set to the next, and the builder saw 2v2 steals rise on seeds 1 to 4. So I read it as spread: 2v2 steals move with the seeds, not with this piece.
4. **Staged count** (`tools/pass-read.js`, seeds 11 to 14):
   - **2v2:** stolen passes 4 with both on, 2 with `passReadAir` off (dd02206: 6 and 2). The late-seeing helper adds 2 stolen passes, not 4. All 4 stealers had been sent for the ball and were guarding the receiver.
   - **5v5:** unchanged from dd02206. 19 of 610 passes stolen, against 25 of 634 off. 15 reads before the release, none of them stolen. Kept wind-ups fooled a reader 3 times.
   - A defender is first sent 0.26 s after the wind-up began and 0.18 s after the release (median), in both sizes.
5. **Nothing read sooner than a person.**
   - **What the read gets:**
     - The wind-up: the passer's facing and the floor as they were one reaction ago.
     - The release: seen one reaction late.
     - The 2v2 helper's ball and receiver in the air: also one reaction late.
     - Each defender's own decision: made from what he has seen, with no way to know the pass in advance.
   - **Still given, both said in the report:**
     - The speed and exact flight of a pass. A person judges these.
     - With `botCatchSee` off, `NEWS.floor` is empty and the read uses the live floor. That switch is on by default. It is a fallback, but it is a leak when someone turns that switch off.
   - The 5v5 men's in-air chase is the game's own loose-ball chase (`fiveChase`), unchanged except that it now waits for `passSeen`.
6. **The report** (1c9fa5b) now gives this check's earlier word. It says the 5v5 fall is not on every seed, and it states the merge note (the in-air chase at 30 m/s² with P1) plainly. It matches what I measured.

Why "holds up" and not "with a warning": every warning in the second check that was P2's own is mended. The cone is a slider, and the helper sees late. What is left is the `botCatchSee` fallback and P1's `fiveActor` after the merge. Both belong to the merge into `all` and to `SWITCHES.md`, not to this branch.

---

# The second check (dd02206), kept for the record

Its verdict then: Holds up with a warning: the reworked P2 (`passRead` and `passReadAir`, branch `p2-pass-read` at dd02206) answers the first check. It now reads the floor a reaction late, can be fooled by a kept ball, and puts the helper's air chase on its own switch. Both switches off give `start` to the digit. But its one new number, the 30° cone, is a fixed constant and not a slider, the read still gets a few things live, and the fall in 5v5 stolen passes is real on my seeds but small and not on every seed.

# Check of P2, second version (dd02206)

1. **The read is as late as a person's now.** On seeds 11 to 14, the first defender sent for a pass goes 0.26 s after the wind-up began (median), which is 0.18 s after the release on a quick pass. Before the rework this was 0.11 s; with the switch off it is the release itself. Reads before the release: 15 of 610 passes in 5v5, and none of them ended in a steal. Wind-ups that ended with the ball kept fooled a reader 3 times in 43.
2. **Both switches off is `start` exactly.** The regression check says "same as baseline", both with the switches off by default and with `--set passRead=0 --set passReadAir=0`. My seeds 11 to 14 with both off give the same tables as `start` to the digit.
3. **Stolen passes in 5v5 fall on my seeds, but only a little.** In whole games, bad passes stolen go from 24 to 19, and all steals from 35.5 to 32.8 per 100 trips. In the staged count they go from 25 of 634 passes (3.9%) to 19 of 610 (3.1%). By seed it is mixed. Seeds 11 and 12 go *up* (5 to 8 staged; 7 to 8 in whole games). All of the fall is in seeds 13 and 14 (20 to 11 staged). So the claim holds, but it is not a fall on every seed.
4. **Warning, the cone:** `PREAD_CONE = 30` is a `const` in `src/passread.js`. It is not in `src/tuning.js` and not in the panel. The report calls it a choice, which it is, but BRIEF.md says a chosen number must still be a slider.
5. **Warning, what is still live:**
   - The release frame, the receiver's place now, the target and the kind are gone. What is left is small and mostly said in the report: the pass speed and its exact flight.
   - Not in the report: once the ball is in the air, the helper's chase (`passFlightPath`) cuts the path where the receiver can catch it *now* (`fiveActor(CTX.off)`), and it reads the ball where it is now. It does not read where either was a reaction ago. Every loose-ball chase in the game works this way, so this is the game's habit, not P2's alone.
   - With `botCatchSee` off, `NEWS.floor` is empty and the read falls back to the live floor.
   - Only a pass wind-up ever gives a sign, so a shot never fools a reader.

Checked 21 Dec 2026, 04:15 to 04:40 UTC, by the P2 checker, on `start` (df647c3) and `p2-pass-read` (dd02206), `npm ci` in each. I counted, read code and ran one merged game. I watched nothing.

## 1. Seeds 11 to 14, both switches off and on

These come from `SEEDS="11 12 13 14" sh reports/measure/measure.sh`, from `main`. "Off" is the branch with `passRead: 0` and `passReadAir: 0` as defaults (a local edit). Its tables are identical to `start`'s.

| 5v5 (G1) | Off (= `start`) | On |
|---|---|---|
| Scores | 38-41, 40-31, 46-32, 40-33 | 30-43, 43-35, 38-37, 34-38 |
| Trips a team / 10 min | 40.1 | 38.9 |
| Steals per 100 trips | 35.5 | 32.8 |
| Turnovers per 100 trips | 42.1 | 39.2 |
| Bad passes stolen (seeds 11 / 12 / 13 / 14) | 24 (6 / 1 / 5 / 12) | 19 (3 / 5 / 6 / 5) |
| Blocks per 100 trips | 5.0 | 7.1 |
| Shots, made | 205, 66% | 210, 64% |
| Defender 2-4 ft / 4-6 ft / 6+ ft: shots, made | 120, 55% / 36, 69% / 49, 90% | 109, 51% / 51, 75% / 50, 82% |
| Dunks made | 83% of 89 | 78% of 100 |
| At the rim (<4 ft) made | 57% of 23 | 35% of 26 |
| Passes / touches per trip | 2.58 / 3.80 | 2.61 / 3.95 |
| Points per 100 trips | 93.8 | 95.8 |

| 2v2 half court (G2) | Off (= `start`) | On |
|---|---|---|
| Possessions | 498 | 485 |
| FG% | 43% | 45% |
| Shots within 1 s of the check ball | 244 (47%), 27% in | 253 (48%), 31% in |
| Threes: share / made | 76% / 46% | 78% / 46% |
| Passes per possession | 0.18 | 0.22 |
| Steals a team a game | 3.8 | 2.8 |
| Turnovers a team a game | 6.3 | 5.1 |
| Blocks a team a game | 2.6 | 3.8 |

**Moves over a quarter:**
- **Shots at the rim made (57% to 35%) and blocks (5.0 to 7.1 per 100 in 5v5; 2.6 to 3.8 a team in 2v2).** These go on 23 to 26 shots and 16 to 23 blocks. In the first check, the same counts went one way on seeds 11 to 14 and the other way on 15 to 18. I read them as spread, but I did not run a second seed set this time.
- **2v2 steals (3.8 to 2.8, -26%).** The builder saw 2.1 to 3.1 on seeds 1 to 4 and 2.1 to 2.3 on 15 to 18. Seed by seed, `start` swings between 2.1 and 3.8. This is spread, and the report rightly says a change in 2v2 steals is not proven either way.

## 2. The staged count (`node tools/pass-read.js`, the branch's new version)

| | Passes | Defender sent | Sent before the release | First sent after the wind-up began / after the release | Stolen (after a read) | Wind-ups kept / a reader fooled | Stealer's distance to the line (median) |
|---|---|---|---|---|---|---|---|
| 5v5 seeds 11-14, off | 634 | 625 | 0 | 0.07 s / 0.00 s | 25 (0) | 51 / 0 | 1.12 and 1.28 m |
| 5v5 seeds 11-14, on | 610 | 479 | 15 | 0.26 s / 0.18 s | 19 (0) | 43 / 3 | 2.13 and 1.85 m |
| 2v2 seeds 11-14, off | 89 | 87 | 0 | 0.07 s / 0.00 s | 4 (0) | 3 / 0 | 1.37 m |
| 2v2 seeds 11-14, `passReadAir` off | 113 | 95 | 0 | 0.26 s / 0.18 s | 2 (0) | 4 / 1 | 1.24 m |
| 2v2 seeds 11-14, on | 108 | 93 | 1 | 0.26 s / 0.18 s | 6 (0) | 7 / 1 | 0.61 m |

(5v5 was run as seeds 11-12 and 13-14, so it has two medians.)

- **The timing matches the report:** 0.26 s after the wind-up began, 0.18 s after the release.
- **The stealers are further from the line with the switch on** (about 2 m against 1.2 m). This fits the report's reason: fewer passes are thrown into a man who is sent at the release.
- **Seeds 11 and 12 alone go up (5 to 8).** The fall is not on every seed.
- **With the switch on, a fifth of 5v5 passes have no defender sent at all** (479 of 610, against 625 of 634 off). By the time he has seen the release, his look-ahead says he can't get there. That is the honest delay doing its job.
- **2v2 matches the report's split:** the read alone barely moves stolen passes (4 to 2), and the helper's air chase is what adds them (2 to 6). Every stolen pass there came from a defender who was sent for it.

## 3. The regression check

```
$ node tools/regression.js --node                                  # both switches off by default
Headless sim: same as baseline: behaviour unchanged.
$ node tools/regression.js --node --set passRead=0 --set passReadAir=0   # the branch as pushed
Headless sim: same as baseline: behaviour unchanged.
```

## 4. The diff against the rules (`git diff start..p2-pass-read`)

The same 10 files as before, now with `passReadAir` in `src/tuning.js` and `src/panel.js` too. Nothing is outside the piece.

- **Dice:** no `Math.random`, no noise.
- **Switches:** `passRead` and `passReadAir`, each with a panel line. `passReadAir` is read only with `passRead` on. Neither is shared with another piece.
- **People and bots:** only bots are moved. The man on the ball is skipped when a person has the sticks. A person's pass and a bot's pass give the same sign.
- **Numbers:** the lags are the game's own (`looseLag`), and so are the 2.3 m and 0.1 s. `PREAD_CONE` (30°) is the one new number: a choice, honestly called one, **but not a slider** (see the warning above). With `requestPass` the passer turns fully square to his man at once, so the cone only has to pick out the man he squared to, and at most counts move a little. It should still go into `P` with a panel line.
- **What the bot learns, item by item:**
  - **Gone:** the release frame (the ball is read as leaving now), the receiver's place now (`NEWS.floor`, one reaction ago, sampled at 30 Hz and kept 0.9 s, so a lag of up to 0.38 s at IQ 0 fits), the target (the team-mate nearest the facing of a reaction ago), and the kind (all read as a chest pass).
  - **The fake is real:** a kept ball keeps the sign up for one reaction (`passShown`, the "kept" branch), then it drops.
  - **Left:**
    - the pass speed and its exact flight (in the report);
    - the helper's live receiver and live ball once the ball is in the air (not in the report; the same as every loose-ball chase in the game);
    - the live floor when `botCatchSee` is off (not in the report).
  - **The onset:** the sign starts on the first frame of `ctl.pending`. What a person sees there is the passer squared up and the ball drawn in, so the onset is fair.

## 5. How P2 reaches P1 (`defStartOf`)

- **No copying.** `passReadActor` uses `typeof defOwnOn === 'function' && typeof defStartOf === 'function' && defOwnOn()`, and P1's code is not copied. On P2's branch alone the two names don't exist and the read uses `fiveActor`'s `P.defAccel` (30 m/s²), as the defender's run does there. That does not break: the regression check, the 8 games and the staged count above all ran on P2's branch alone. (An extra probe of mine that called `defOwnOn` by name failed there, which shows the guard is needed and works.)
- **Merged with P1:** I merged P1's latest branch (b24c7a9, `defStartAccel` 7.0) into dd02206 locally. Git merged it with no conflict, and I ran one 5v5 game, seed 11. The read's first push was 7 m/s² (`passReadActor(q).accel` = `defStartOf(q)` = 7), and it made 60 reads in 141 s.
- **One gap for whoever builds `all`:** in that merged game, `fiveActor` (the look-ahead every 5v5 loose-ball chase and the in-air pass chase use) still has 30 m/s². So a defender reads the wind-up with legs of 7 m/s² and, a moment later, decides whether to chase the ball in the air with legs of 30 m/s². That gap is P1's `fiveActor`, not P2's code, but it shows only once the two are together. Measure it on `all`.

## 6. Against the reworked report

- The table "What changed since the check" is accurate. I found each change in the code.
- "In 5v5, fewer passes are stolen now": **holds on my seeds overall** (24 to 19 whole-game, 25 to 19 staged), **but not seed by seed**: 11 and 12 go up.
- "2v2: the rise is the helper's air chase": holds (2 without it, 6 with it).
- "One new number, a choice": true, but it is not a slider.
- The report says "P1's branch has 12.5". That is out of date: P1 now has 7.0.
- "Still given to him: the speed ... and its flight": true. It leaves out the helper's live receiver and ball in the air, and the live-floor fallback.

## What would settle it

- Put `PREAD_CONE` in `P` with a panel line.
- Measure P1 and P2 together on `all`, and give `fiveActor` the defender's own first push there.
- Watch some games: a lane jump, and a reader fooled by a kept ball.

---

# The first check (67b936a), kept for the record

Its verdict then: Holds up with a warning: P2 (`passRead`, branch `p2-pass-read` at 67b936a) does what it says and breaks no rule outright, but the 2v2 rise in steals that the report calls "the biggest change on the court" does not come back on my seeds, the extra stolen passes mostly come without a read, and the read is told a few things a person could only guess.

# Check of P2: defenders read a pass from what they can see

1. **The read works as described.** On seeds 11 to 14, with the switch on, a defender is first sent for a pass 0.18 s (his reaction) after the passer's wind-up begins. That is 0.11 s after the release on a quick pass, where before it was the very step of the release. Reads before the release are rare: 7 of 308 passes in 5v5 (seeds 11 and 12) and 4 of 120 in 2v2. One of the 7 and 3 of the 4 ended in a steal.
2. **With the switch off, the game is `start` to the digit.** The regression check says "same as baseline", both with `--set passRead=0` and with the switch off by default. My seeds 11 to 14 give exactly the same tables as `start`.
3. **The rules hold.** No `Math.random`, no dice, no new number (the lags, the 2.3 m catch height and the 0.1 s start lag are the game's own). One switch of its own, with a line in the panel. Only bots are moved; a person defending sees the same wind-up and moves himself.
4. **Warning, the counts:** in 5v5 nothing moves beyond the spread (steals 35.5 per 100 trips off and on). In 2v2, steals go from 3.8 to 3.5 a team-game on seeds 11 to 14, but from 2.1 to 3.6 on seeds 15 to 18. The builder's 2.1 to 3.6 is one side of a spread, not a settled effect. The staged count does show more stolen passes with the switch on (5v5: 5 to 14; 2v2: 4 to 11), but almost all of them are quick passes with no read, where the defender now starts *later*. I could not find why. The report's reason (the 2v2 helper now reads passes) does not cover 5v5.
5. **Warning, what the bot is told:** the read knows the exact frame the ball will leave the hands, where the receiver is now (not a reaction ago), the pass's kind and target from its first frame, and its exact flight. A pending pass is never a fake, so a read during the wind-up is never wrong. The bot's anticipation rating plays no part: IQ shows only as lag. And the 2v2 helper chasing a pass in the air is a new ability that rides on the same switch.

Checked 21 Dec 2026 by the P2 checker (a fresh session that saw none of the building), on `start` (df647c3) and `p2-pass-read` (67b936a), `npm ci` in each. I counted and read code. I watched no game.

## 1. Seeds 11 to 14, switch on and off

Command: `SEEDS="11 12 13 14" sh reports/measure/measure.sh <checkout> <out>` from `main`, on three checkouts: `start`, the branch as it is (`passRead` 1, the default), and the branch with `passRead: 0` as the default in `src/tuning.js` (a local edit, not committed). The branch with the switch off gave every number below exactly as `start` did, so "Off" stands for both.

### G1: 5v5

| | Off (= `start`) | On |
|---|---|---|
| Scores | 38-41, 40-31, 46-32, 40-33 | 33-30, 38-32, 42-37, 33-40 |
| Trips a team / 10 min | 40.1 | 38.4 |
| Steals per 100 trips | 35.5 | 35.5 |
| Turnovers per 100 trips | 42.1 | 41.7 |
| Bad passes stolen (4 games) | 24 | 23 |
| Blocks per 100 trips | 5.0 | 8.1 |
| Shots, made | 205, 66% | 204, 62% |
| Defender 2-4 ft: shots, made | 120, 55% | 109, 44% |
| Defender 4-6 ft | 36, 69% | 41, 80% |
| Defender 6+ ft | 49, 90% | 54, 83% |
| Dunks made | 83% of 89 | 68% of 90 |
| At the rim (<4 ft) made | 57% of 23 | 43% of 30 |
| Passes / touches per trip | 2.58 / 3.80 | 2.63 / 3.92 |
| Points per 100 trips | 93.8 | 92.8 |

Bad passes stolen by seed, off against on: 6/7, 1/5, 5/5, 12/6. Seeds 11 and 12 go up, seed 14 goes down by as much.

### G2: 2v2 half court

| | Off (= `start`) | On |
|---|---|---|
| Possessions | 498 | 503 |
| FG% | 43% | 44% |
| Shots within 1 s of the check ball | 244 (47% of shots), 27% in | 249 (48%), 30% in |
| Threes: share / made | 76% / 46% | 84% / 46% |
| Passes per possession | 0.18 | 0.24 |
| Steals a team a game | 3.8 | 3.5 |
| Turnovers a team a game | 6.3 | 6.0 |
| Blocks a team a game | 2.6 | 3.3 |

### Moves over a quarter, and why

- **2v2 steals.** The builder's seeds 1 to 4 had 2.1 off and 3.6 on (+71%). Mine (11 to 14) have 3.8 off and 3.5 on. So I ran four more seeds (15 to 18): 2.1 off, 3.6 on. Off, `start` itself swings from 2.1 to 3.8 between seed sets. On, it stays at 3.5 to 3.6. Over my eight seeds it is 3.0 off against 3.6 on. That may be a real rise, but it is smaller than the report says and inside what `start` does alone.
- **5v5 dunks and the rim (83% to 68%, 57% to 43%), and blocks (5.0 to 8.1 per 100).** The builder's seeds 1 to 4 also had dunks falling (82% to 70%), which made me look twice. On seeds 15 to 18 they do not fall: dunks 73.3% off, 72.4% on; at the rim 29% off, 40% on; blocks 7.8 off, 6.4 on. So I read these as the spread, as the report does: the read changes the first pass it touches, and the games then part ways.
- **2v2 threes 76% to 84% of shots and passes 0.18 to 0.24 a trip.** On seeds 15 to 18: threes 81% to 79%, passes 0.24 to 0.25. Spread.

### Seeds 15 to 18 (an extra set, to read the spread)

| | Off | On |
|---|---|---|
| 5v5 steals per 100 trips | 37.2 | 37.0 |
| 5v5 bad passes stolen | 21 | 18 |
| 5v5 shots made | 60% | 64% |
| 5v5 points per 100 trips | 84.4 | 90.4 |
| 2v2 steals a team a game | 2.1 | 3.6 |
| 2v2 FG% | 47% | 46% |

## 2. The staged case on my seeds (`node tools/pass-read.js`)

| | Passes | Wind-up (median) | Defender sent | Sent before the release | First sent, after the wind-up began | ... after the release | Stolen | Stolen after a read |
|---|---|---|---|---|---|---|---|---|
| 5v5 seeds 11-12, off | 309 | 0.07 s | 304 | 0 | 0.07 s | 0.00 s | 5 | 0 |
| 5v5 seeds 11-12, on | 308 | 0.07 s | 272 | 7 | 0.18 s | 0.11 s | 14 | 1 |
| 2v2 seeds 11-14, off | 89 | 0.07 s | 87 | 0 | 0.07 s | 0.00 s | 4 | 0 |
| 2v2 seeds 11-14, on | 120 | 0.07 s | 114 | 4 | 0.18 s | 0.11 s | 11 | 3 |

- The timing is exactly what the report says, to the frame: 0.18 s after the wind-up began, every time (it is `react` 0.18 s plus IQ 100's lag of 0).
- **The stolen passes.** I listed every stolen pass. In 5v5 with the switch on, 13 of the 14 had no read: they were quick passes (wind-up 0.07 to 0.15 s) where the first defender was sent 0.03 to 0.11 s *after* the release. Before, he was sent at the release, and only 5 were stolen. In about half of them, the game's log shows the stealer catching the ball with no chase line at all ("secured the loose ball"): a ball that flies into a man is not a read. The other half are ordinary loose-ball chases once the pass was in the air. So a later start gives more steals here. I could not find the cause in the time I had. Possibly the men who are no longer sent at once stay in the lanes they were guarding. On my seeds 13 and 14 the whole-game count goes the other way (17 bad passes stolen off, 11 on). Either way, the steals the switch adds do not come from defenders reading a wind-up.
- This also means the report's line "8 more stolen passes is most of the 6 extra steals" rests on one set of seeds. On mine, 2v2 has 7 more stolen passes in the staged count and fewer steals overall.

## 3. The regression check

On the branch with `passRead: 0` as the default:

```
$ node tools/regression.js --node
Headless sim: same as baseline: behaviour unchanged.
```

On the branch as it is, with `--set passRead=0`: the same line, exit 0. With the switch on, it differs from line 119 (2v2 at 15 s: the defender's place), as the report says.

## 4. The diff against the rules (`git diff start..p2-pass-read`)

Files: `src/passread.js` (new, 88 lines), `src/five.js` (2 lines in `fiveChase`), `src/rules.js` (2 lines in `rulesDefChase`), `src/help.js` (1 line), `src/tuning.js`, `src/panel.js`, `src/boot.js` (loads the file), `src/bugroots.js` (regenerated), `tools/pass-read.js`, `reports/P2.md`. Nothing outside the piece.

- **Math.random or dice:** none added. `passReadGo` goes straight to `icIntercept` with no noise. The same floor gives the same read.
- **Numbers:** no new constant. The lag is `looseLag` (bot `react` + IQ lag, or `P.defReaction` for a person's man). The 2.3 m catch height and the 0.1 s look-ahead start lag are copied from `fivePassRead` and `fiveActor`. Each already has its own use in the game.
- **One switch:** `passRead` only, with a panel line. No other piece's switch is read.
- **Tuning to reach a count:** none. Nothing in the code aims at a steal rate.
- **People and bots:** `passReadGo` moves only bots, and the man on the ball when a bot plays him. It skips him when a person has the sticks (`def.input`). A person defending sees the same wind-up on screen and moves when his hands do. Bots read a person's pass and a bot's pass the same way. This holds.
- **A bot told what it could not see. This is the warning.** `passReadPath` takes the rest of the wind-up from `pd.wait - pd.t`, which is the exact frame of the release. It takes the receiver's place and speed *now*, not a reaction ago. From the first frame of `ctl.pending` it knows the pass is a pass, of which kind, and to whom. It also knows the ball's exact flight at `P.passSpeed`. The report itself names the first two and calls them small next to a 0.07 to 0.25 s wind-up. I agree they are small. But they are the very thing the piece is about: what a defender can see.
  - A pending pass can never be a fake (it always throws unless something stops it). So a read made during the wind-up is always right. A person sees a turn that might be a fake.
  - The bot's anticipation rating is not read anywhere in the read. A low-IQ bot reads the lane as exactly as a high one, only later. "His IQ" reaches him only as lag.
- **A new ability on the same switch.** In 2v2, `help.js` now sends the helper after a pass in the air too (`passReadGo(p, true)`), not only after a read. Before, nothing sent him after a pass. This is not "read from the wind-up": it is a new chase. The report says so openly. But it rides on `passRead` and cannot be switched off alone, so a 2v2 effect cannot be laid at the read's door or the chase's.
- **The body.** The read and the run use `fiveActor` with `P.defAccel` (30 m/s²), as on `start`. So a lane jumped today is jumped with the old body. The brief gives the body to P1, and the report shows the one place where P1 plugs in (`passReadActor`). That is right, but every count here is measured with 30 m/s².

## 5. Against the report (`reports/P2.md`)

- The description of the code is accurate. The regression line, the 0.18 s timing and the rare reads before the release all reproduce.
- "Steals from 2.1 to 3.6 a team a game ... That is the biggest change on the court": **does not hold on seeds 11 to 14** (3.8 to 3.5). It does on 15 to 18. It is not a settled effect.
- "Every 5v5 count that belongs to passing moved by less than the spread": holds on my seeds.
- The drop in shots made on seeds 1 to 4 "is not this piece": I saw the same drop in dunks on 11 to 14 and none on 15 to 18. I agree it is the spread.
- "Nothing gives a bot what a person could not see" (in `src/passread.js`'s header): too strong. The report's own "Not checked" section names two of the exceptions. The header should say the same.
- The report does not explain why stolen passes rise on quick passes that were read *later*. I could not explain it either.

## What would settle it

- Make the read see the receiver as `Bot.seenFloor` does (a reaction ago), and the rest of the wind-up only as "the arms are going", not as a frame count. This would make the read honest, and the counts barely move (reads are 2% of passes).
- Give the 2v2 helper's chase in the air a switch of its own, or say in `SWITCHES.md` that `passRead` carries both.
- Measure again once P1's body is in, since every lane jump here is run at 30 m/s².
- Watch some games: nothing here says how a lane jump looks.
