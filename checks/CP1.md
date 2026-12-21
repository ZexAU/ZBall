Holds up with a warning (fourth version, 3f1d875): the 2v2 bot team-mate off the ball now starts like a person in his seat, switches off is `start` to the digit, and no rule is broken; the warnings that stay are the man with the ball's old body, and that this version moves the game more than the report's lines say (on seeds 11 to 14 the ball takes 21% longer to cross half way, and threes in 2v2 drop from 46% to 37% made).

# Check of P1, fourth version (`p1-def-body` at 3f1d875), short

1. **The change.** In `src/teammate.js`, the bot team-mate (`stepMate`) still works out the velocity he wants. His own body (`ownBodyAccel` with `defStartOf`, `bodyTopOf`, `defBrakeOf`) then decides how much of it he gets each step, as a bot moved by `ownBodyStep` does. His catch runs (`meetPlan`, `meetStep`) are planned with his own start and top speed. The plan uses a constant push of 7 m/s² rather than the push that fades near top speed, so a planned run is slightly quicker than the body; the code says so. It all sits behind `defOwnBody`, `offOwnBody` and Realistic movement. A run he is following, a jump, a planted hold or a friend online keep the old step.
2. **Switches off equal `start`.** `node tools/regression.js --node --set defOwnBody=0 --set offOwnBody=0` says "Headless sim: same as baseline: behaviour unchanged." Seeds 11 to 14 with `defOwnBody` 0 give exactly `start`'s G1 and G2 tables.
3. **A bot team-mate and a person in his seat start alike.** `node tools/off-body-case.js`, switch on, at 0.1 / 0.5 / 1.0 s from standing: the person (full stick, sprint) 0.67 / 2.94 / 4.85 m/s; the bot team-mate (sent 10 m at his 7 m/s) 0.67 / 2.87 / 4.75 m/s. The same push; the bot is a little lower later only because he asks for 7 m/s, not a sprint. Switch off: the person 4.42 / 6.95 / 7.00 and the bot 3.16 / 6.64 / 6.97, the old mismatch this removes.
4. **No rule breaks in the diff.** It adds no `Math.random` (the free-play spot picker's `Math.random` in `stepMate` is on `start` already), no new number and no new switch.
5. **2v2 seeds 11 to 14.** Compared with `start` (with the switch off it is the same): possessions 498 to 456 (−8%), FG 43% to 41%, shots within 1 s of the check ball 244 (27% in) to 269 (23% in), threes 76% to 75% of shots but **46% to 37% made**, passes per possession 0.18 to 0.16. Nothing moves by a quarter, but "2v2 half court barely moved" undersells the threes.
6. **5v5 seeds 11 to 14 moved again** (the team-mate code runs in 5v5 too): steals 35.5 to **15.8** per 100 trips (c5ff5ee: 17.2), turnovers 42.1 to 20.5 per 100, shots with nobody within 6 ft 49 to **111** (c5ff5ee: 91), threes 26.8% to 37.2% of shots, points 94 to 136 per 100 trips. The ball takes **5.8 s against 4.8 s** to cross half way (+21%; medians 4.7 against 4.3). The report's line 4 still quotes my second-version numbers (17.2, 133, +10%) for this version.

**Warnings that stay:**
- The man with the ball (a person, or the bot holding it through `player.js`) keeps 38 m/s², braking 6 and top speed 7.0, against 7 / 8.5 / 8.5 for every other body. The report names it and leaves it to its own piece. Part of the extra room in 5v5 is that gap. A small side case: the 2v2 bot team-mate while he holds the ball (not planted) now moves with the new body, while a person holding it keeps the old one. It belongs to the same handler piece.
- 5v5 is the biggest change in this run: steals fall by more than half, points rise by more than 40%, and transition is slower on my seeds. Nobody has watched it.

Checked 21 Dec 2026, 04:20 to 04:30 UTC, on 3f1d875 with `npm ci`. Counted and read; no game watched.

---

# Check of the third version (3f66dea), kept for the record

Holds up with a warning (third version, 3f66dea): the person off the ball now gets the same body as a bot off the ball, with the switches off it is `start` to the digit, and it breaks no rule; the warnings that stay are the man with the ball's old body and the 2v2 bot team-mate's.

# Check of P1, third version (`p1-def-body` at 3f66dea), short

1. **The change is small and does what it says.** `src/teammate.js` `offPadStep` (a person playing the 2v2 player off the ball) now moves through the same `ownBodyAccel` with `defStartOf`, `bodyTopOf` and `defBrakeOf` as a bot off the ball. It does so only when `defOwnBody`, `offOwnBody` and Realistic movement are all on and he is on the floor. Nothing else in `src/` changed since c5ff5ee.
2. **Switch off equals `start`.** `node tools/regression.js --node --set defOwnBody=0 --set offOwnBody=0` says "Headless sim: same as baseline: behaviour unchanged." Seeds 11 to 14 with `defOwnBody` 0 give exactly `start`'s G1 and G2 tables, and with it on exactly c5ff5ee's (steals 17.2 per 100 trips, 91 shots with nobody within 6 ft, as in the second check). No bot plays `offPadStep`, so bot-against-bot counts can't move.
3. **The staged case holds, and a person matches a bot.** `node tools/off-body-case.js` gives, switch off: 4.42, 6.95 and 7.00 m/s at 0.1, 0.5 and 1.0 s; switch on: 0.67, 2.94 and 4.85 m/s, as the report says. I then ran the same full sprint through `offPadStep` (the person) and through `ownBodyAccel` with the same arguments the bot step (`ownBodyStep`) passes, in the same game: 2.938 m/s each after 0.5 s.
4. **No rule breaks in the diff.** It adds no `Math.random`, no new number (it reuses P1's sliders) and no new switch. The jump keeps the old air-control step.
5. **The warnings that stay, both named in the report:**
   - The man with the ball still starts at 38 m/s², brakes at 6.0 and tops out at 7.0 m/s, against everyone else's 7 / 8.5 / 8.5. That is not BRIEF.md's first push. The builder leaves it to a piece of its own; part of the 5v5 open shots is that gap.
   - The 2v2 **bot** team-mate (`src/teammate.js`, runs planned with `defAccel` 30) keeps the old body. A person in the same seat now has the real one. So in 2v2 the bot off the ball is now quicker off the mark than a person in his place. Before P1 it was the other way round (the person's stick reached about 44 m/s² in the first 0.1 s). That runs against "anything a bot can do, a person can do". It is behind `offOwnBody`, which is on by default. **Until P2 plans those runs with the new body, `offOwnBody` 0 is the fairer setting for 2v2 played by a person.**

Checked 21 Dec 2026, 04:08 to 04:15 UTC, on 3f66dea with `npm ci`. Counted and read; no game watched.

---

# Check of the second version (c5ff5ee), kept for the record

Holds up with a warning (second version, c5ff5ee): it fixes what the first check found and breaks no rule, but it moves the game more on seeds 11 to 14 than the report says (steals 35.5 to 17.2, points 94 to 133 per 100 trips), and its cause for the open shots is a reading, not shown: an older body for the attackers carries a good share of it.

# Check of P1, second version (`p1-def-body` at c5ff5ee)

1. **The first check's four warnings are answered.** The start is 7 m/s² (6.3 to 7.7 by quickness), from basketball players' force-velocity profiles, as BRIEF.md asks. Braking is 8.5 m/s², the measured peak. Attackers off the ball get the same body behind the sub-switch `offOwnBody`. Both panel labels are fixed. Both sources are copied right.
2. **With the switches off, it is `start` to the digit.** The regression check says "same as baseline", and seeds 11 to 14 give exactly `start`'s tables.
3. **The rules hold.** It adds no `Math.random`. A person defending gets the same body as a bot defender. Every new number has a source and a slider, and `offOwnBody` only acts with `defOwnBody` on.
4. **Warning, how much it moves:** on seeds 11 to 14 in 5v5, steals fall from 35.5 to 17.2 per 100 trips (−52%; the builder's seeds gave −33%). Points rise from 94 to 133 per 100 trips (+42%). Shots with nobody within 6 ft go from 49 to 91. The ball takes 10% longer to cross half way (4.8 s to 5.3 s), where the report says breaks are not slower.
5. **Warning, the cause:** the report says the attackers' old body explains "only a small part" of the extra room, and the defenders' real start most of it. On my seeds, putting attackers off the ball back on the old body gives 118 open shots instead of 91. Setting the start back to 12.5 m/s² still leaves 79 open shots and 118 points. So neither one part carries most of it. Also, the man with the ball (and a person's own player) still starts at 38 m/s², brakes at 6 and tops out at 7.0 m/s, while the defenders and the bot attackers get 7 / 8.5 / 8.5. A person cutting off the ball now starts five times as hard as a bot cutting. The report says the handler is not done; it does not say a person off the ball is not done either.

Checked 21 Dec 2026, 03:50 to 04:10 UTC, by the P1 checker, on `p1-def-body` at c5ff5ee with `npm ci`. I counted and read code. I watched no game.

## 1. Seeds 11 to 14 (5v5, G1)

The same `reports/measure/measure.sh`, `SEEDS="11 12 13 14"`. The "switch off" run is the branch with `defOwnBody: 0` as the default (a local edit). The two splits are local edits to one default each, not committed.

| | `start` | Switch off | **c5ff5ee (on)** | Split: start at 12.5 | Split: `offOwnBody` 0 |
|---|---|---|---|---|---|
| Score by seed | 38-41, 40-31, 46-32, 40-33 | same | 44-42, 49-47, 53-48, 53-44 | 44-37, 51-43, 42-38, 40-41 | 55-46, 60-52, 50-46, 47-43 |
| Trips a team | 40.1 | same | 35.6 | 35.5 | 35.8 |
| Steals per 100 trips | 35.5 | same | **17.2** (by seed 16.9, 21.6, 13.7, 16.4) | 24.6 | 14.3 |
| Turnovers (per 100 trips) | 135 (42.1) | same | 61 (**21.4**) | 81 (28.5) | 56 (19.6) |
| Shots | 205 (66% in) | same | 245 (66% in) | 220 (65% in) | 263 (64% in) |
| 2-4 ft: shots, made | 120, 55% | same | 94, 37% | 87, 47% | 98, 38% |
| 4-6 ft: shots, made | 36, 69% | same | 60, 80% | 54, 56% | 47, 62% |
| 6+ ft: shots, made | 49, 90% | same | **91, 87%** | 79, 92% | 118, 87% |
| Threes' share, made | 26.8%, 52.7% | same | 35.9%, 59.1% | 35.5%, 59.0% | 36.9%, 62.9% |
| Points per 100 trips | 93.8 | same | **133.3** | 118.3 | 139.5 |
| Ball over half way, mean / median s | 4.8 / 4.3 | same | 5.3 / 4.2 | 5.3 / 4.5 | 5.3 / 4.6 |
| Possession, game clock, mean s | 7.5 | same | 8.5 | | |
| Passes / touches per trip | 2.58 / 3.80 | same | 2.56 / 3.74 | 2.71 / 4.07 | 2.66 / 3.91 |

G2, 2v2 half court: `start` and switch off 498 possessions, 523 FGA at 43%, 244 shots within 1 s of the check ball (27% in), threes 76% of shots, 0.18 passes. c5ff5ee: 464, 517 at 46%, 259 (26% in), threes 81%, 0.18 passes. 2v2 barely moves, as the report says.

What this says:
- **It moves the same way as on the builder's seeds, but more.** Every one of my seeds has fewer steals with the switch on (14 to 22) than any seed off (29 to 42). The fall is −52% here against −33% there. Points go from 94 to 133 here, from 105 to 137 there.
- **The cause of the open shots.** The report puts most of it on the defenders' real start, and only a small part on the attackers' old body (123 against 111 on its seeds). On mine the attackers' old body is a much bigger share: 118 against 91. A quicker start (12.5) takes open shots only from 91 to 79 and points from 133 to 118. So the extra room comes from the defenders' new body as a whole (the push that fades near top speed, braking, the arrival cap, the slide) and from the gap to the attackers, in shares that four-game sets can't settle. "Most of it is the defenders' real start" is a reading, not something the counts show.
- **Breaks:** 4.8 s to 5.3 s on average to cross half way (+10%), so slightly slower here. The medians barely move (4.3 against 4.2).
- **The 2-4 ft make rate fell from 55% to 37%.** The shot is still a roll (P5), so this is the roll reading different situations, not P1 changing a shot. It is worth knowing before comparing make rates.

## 2. The regression check, switches off

```
$ node tools/regression.js --node --set defOwnBody=0 --set offOwnBody=0
Headless sim: same as baseline: behaviour unchanged.
$ (defOwnBody: 0 as the default) node tools/regression.js --node
Headless sim: same as baseline: behaviour unchanged.
```

`offOwnBody` is read only through `own = moveReal() && (dfd || (defOwnOn() && P.offOwnBody > 0))` (`src/help.js` `ownBodyStep`), so it does nothing with `defOwnBody` off. Each piece has its own switch; the sub-switch belongs to P1.

## 3. The diff against the rules (`git diff start..c5ff5ee`)

The diff touches `src/movereal.js` (+41: the formulas and `ownBodyAccel`, plus an optional braking base on `realStep` that defaults to `realDecel`, so the handler is unchanged), `src/defender.js` (~10 lines), `src/help.js` (~10 lines), `src/tuning.js` (7 settings) and `src/panel.js` (7 sliders, 2 relabelled). It also adds the two tool scripts and the report.

| Rule | Finding |
|---|---|
| No `Math.random`, no dice | **Holds.** No added line has `Math.random`. |
| Not tuned to a count | **Holds.** 7.0, 8.5 and 8.5 are taken from the sources. The report does not move them to hit a number. |
| No hidden bonus or timer | **Holds.** `ownBodyAccel` is a plain force-velocity step: the push falls in a line to zero at top speed; braking is capped at D and the sideways push at grip. |
| Bots told nothing they could not see | **Holds.** No reading changes. |
| People and bots the same | **Holds for defending.** A person in `stepHelp` and a bot in `ownBodyStep` both use `ownBodyAccel` with `defStartOf`, `bodyTopOf` and `defBrakeOf`. The bound defender, bot or person, goes through `stepDefender`. **Warning for attacking:** `offOwnBody` gives the new body to bots moved by `ownBodyStep` only. The body moved by `src/player.js` (the man with the ball, and a person's own player when he is off the ball) keeps 38 m/s², braking 6 and top speed 7.0. So a bot cutter now starts at 7 m/s² and a person cutter at 38. Before P1 they also differed (30 with no braking limit against 38 with 6). P1 does not create the difference, but it swaps which side has the edge, and the report names only the handler. |
| One body, one source | **Warning.** Defenders brake at Harper's *peak* (8.5) and the handler at the same table's *late-phase average* (6.0). The same person brakes 40% harder defending than attacking. That is fine as a step, but the merge should settle it with the handler's body (as the report proposes). |
| Sliders, sources | **Holds.** All 7 new settings are sliders with sources in `src/tuning.js`. |
| Arcade movement | Small: with `moveModel` 'arcade' (not the default), the bound defender uses `defStartOf` (7 m/s²) as a constant rate, while bots off the ball keep 30 (`own` needs `moveReal()`). The report says arcade keeps the old step. It does for help bots, not for the bound defender. |

## 4. The sources

- **Jiménez-Reyes et al. 2018, PeerJ 6:e5937, Table 2** (opened, peerj.com/articles/5937): basketball men, horizontal profile. High level (n 12): F0 6.98 ± 1.06 N/kg, V0 8.56 ± 0.40 m/s. Medium level (n 16): 6.71 ± 0.72 and 8.53 ± 0.49. Women, medium level (n 17): 6.32 and 7.19. **Copied right.** One thing to know: these are 30 to 40 m forward sprints from a crouched, staggered stance, timed by radar. They are not a sideways start, nor a standing defensive one, as the report itself says. The spread by quickness (6.3 / 7.7) is a choice; the men's levels differ by only 0.27.
- **Harper et al. 2022, Sports Med (PMC9474351), Table 1:** peak −8.48 m/s² in a 20 m maximal stop (38 team-sport players); the 505 test's peaks are −9.60 and −11.02. **Copied right** (I checked this in the first check). 10.9 at quickness 99 lies within the 505 peaks.
- **Cabarkapa 2024** (radar peaks 7.3 to 7.7): not opened.

## 5. Staged cases

Not rerun for this version. The report's tables are consistent with the formulas. A force-velocity body with a0 7 and top 8.5 covers 2.71 m in the first second worked out by hand, and the game's 2.80 matches that. One thing the report shows but does not flag: with the slower start, a slide never reaches Perimeter 99's higher cap in the drill (4.54 m/s at Perimeter 50 and 99 alike). Perimeter now barely shows in short slides.

## Verdict (second version)

**Holds up with a warning.** The code is clean, small and behind its switch. It gives `start` exactly when off, uses the brief's numbers with their sources, and gives a person defending the same body as a bot. Before it goes into `all`, CJ should know:

1. It changes 5v5 a lot: steals halve and points per 100 trips rise by a third to two fifths, on both sets of seeds. Watch a game before trusting it.
2. The man with the ball and a person's own player off the ball keep the old body, which is far quicker off the mark. Part of the open shots is that gap, not realism. Giving them `ownBodyAccel` is the obvious next step, and it should be done before reading the counts as realism.
3. The report's cause line ("most of it is the defenders' real start") is not shown by the counts.

---

# First check (version 390d286), kept for the record

Holds up with a warning: P1 (`defOwnBody`, branch `p1-def-body` at 390d286) does what it says and breaks no rule, but its start number goes against the brief's 7 m/s², its 6 m/s² braking is an average and not the hardest a body brakes, and the report overstates how much of the fall in steals comes from that braking.

# Check of P1: a defender's body from his own ratings

1. **On seeds 11 to 14 the piece moves the game the same way as on the builder's seeds.** In 5v5, steals fall from 35.5 to 23.3 per 100 trips (builder: 31.9 to 21.1) and turnovers from 42.1 to 29.1 per 100. Shots with the nearest defender 6 ft or more away go from 49 to 87, and threes from 26.8% to 31.6% of shots. Every one of my four seeds has fewer steals with the switch on (17 to 29) than any seed with it off (29 to 42). 2v2 half court barely moves.
2. **With the switch off, the game is `start` to the digit.** The regression check says "same as baseline", and my seeds 11 to 14 give exactly the same tables as `start`.
3. **The rules hold.** It adds no `Math.random` and no dice. A person defending gets the same start, braking and slide as a bot, on the ball and off it. Both new numbers have a source and a slider, and the switch is its own.
4. **Warning, the start:** the builder's 12.5 m/s² (10.2 to 15.6 by quickness) is not the 7 m/s² (6.3 to 7.7) that BRIEF.md's 13:37 note gives for P1. The note reached `main` one minute after P1's code was committed, but the report was written 20 minutes later and does not mention it. The Vuong 2022 numbers are copied right and are a fair reading for a sideways first metre. Even so, CJ or the director has to pick between the two sources. The report should not leave that unsaid.
5. **Warning, the cause:** 6 m/s² is a real number, but it is the *average* of the late part of a maximal stop. The measured peak is 8.5, and peaks reach 9.6 to 11 in the 505 change-of-direction test. Used as the hardest a body can brake on every step, it is low by about a third. When I take the help defenders' braking limit out, only about half of the fall in steals comes back (to 29.6), and the open shots stay high (82). So "almost all of it is the help defenders' 6 m/s² braking" does not hold. The slower start carries the other half. On top of that, attackers off the ball in 5v5 still start and stop at 30 m/s² with no braking limit, so part of the extra room is that gap, not realism.

Checked 21 Dec 2026 by the P1 checker (a fresh session that saw none of the building), on `start` (df647c3) and `p1-def-body` (390d286), `npm ci` in each. I counted and read code. I watched no game.

## 1. Seeds 11 to 14, switch on and off

Command: `SEEDS="11 12 13 14" sh reports/measure/measure.sh <checkout> <out>` from `main`, on three checkouts: `start`, the branch as it is (`defOwnBody` 1, the default), and the branch with `defOwnBody: 0` set as the default in `src/tuning.js` (a local edit, not committed).

### G1: 5v5

| | `start` | Branch, switch off | Branch, switch on | Change (on against start) |
|---|---|---|---|---|
| Score by seed | 38-41, 40-31, 46-32, 40-33 | same | 45-46, 54-48, 58-36, 43-48 | |
| Trips a team | 40.1 | 40.1 | 38.6 | −4% |
| Steals per 100 trips | 35.5 | 35.5 | **23.3** | **−34%** |
| Steals per 100 by seed | 32.9, 38.9, 28.7, 41.9 | same | 17.4, 25.6, 20.7, 28.9 | |
| Turnovers (per 100 trips) | 135 (42.1) | same | 90 (29.1) | **−31%** |
| Shots | 205 (66% in) | same | 247 (66% in) | +20% |
| Nearest defender 0-2 ft | 0 | 0 | 0 | |
| 2-4 ft: shots, made | 120, 55% | same | 119, 52% | |
| 4-6 ft: shots, made | 36, 69% | same | 41, 66% | +14% |
| 6+ ft: shots, made | 49, 90% | same | **87, 86%** | **+78%** |
| Threes: share, made | 26.8%, 52.7% | same | 31.6%, 59.0% | +18% share |
| Passes / touches per trip | 2.58 / 3.80 | same | 2.57 / 3.89 | |

### G2: 2v2 half court

| | `start` | Branch, switch off | Branch, switch on |
|---|---|---|---|
| Possessions (both teams) | 498 | same | 479 |
| FGA, FG% | 523, 43% | same | 527, 45% |
| Shots within 1 s of the check ball | 244 (47%), 27% in | same | 259 (49%), 28% in |
| Threes | 400 (76%), 46% in | same | 405 (77%), 43% in |
| Passes per possession | 0.18 | same | 0.19 |

The builder's claims hold on other seeds. Steals fell by 34% (the builder had 34%), turnovers by 31% (28%), and open shots rose (6+ ft: +78% here, +59% there). 2v2 is unchanged. The rise in the threes' share is smaller here, 27% to 32% against 27% to 36%.

## 2. The regression check, switch off

```
$ (p1-def-body) node tools/regression.js --node --set defOwnBody=0
Headless sim: same as baseline: behaviour unchanged.
$ (p1-def-body with defOwnBody: 0 as the default) node tools/regression.js --node
Headless sim: same as baseline: behaviour unchanged.
$ (p1-def-body, switch on) node tools/regression.js --node
Headless sim: different from baseline.   (first at line 24, "contested shot": the defender stands about 1 mm elsewhere)
```

The `--set` really takes effect: with the switch on, the same command differs, as the report says. Both ways of turning the switch off give the baseline.

## 3. The diff against the rules (`git diff start..p1-def-body`)

The diff touches `src/movereal.js` (+18, the formulas), `src/defender.js` (5 lines), `src/help.js` (7 lines), `src/tuning.js` (2 switches and a source), `src/panel.js` (2 sliders), and adds two tools and the report. Nothing outside the piece is touched.

| Rule | Finding |
|---|---|
| No `Math.random` in play, no dice | **Holds.** None added. The only `Math.random` near this code (`src/defender.js:733`, the swat) is on `start` already. |
| Numbers not tuned to reach a count | **Holds.** 12.5 comes from Vuong's 1 m in 0.40 s; braking and plants are the game's existing realistic-movement numbers. |
| No bonus, distance or timer that hides a fault | **Holds.** The help bot's "arrive no faster than you can stop" cap (`help.js` ownBodyStep) is a body's limit. It is not a number for the bot to reach. |
| Bots told nothing they could not see | **Holds.** P1 changes no reading. The bound defender still aims at the handler as seen `defReaction` ago. |
| People and bots the same | **Holds.** The bound defender, bot or person, goes through `stepDefender` with `defAccelOf` and `defRateOf`. A bot off the ball (`ownBodyStep`) and a person helping (`stepHelp`) both use `defStartOf`, `realLimit` with their own quickness, and `defSlideOf`. The slide share by Perimeter now applies to bots too, where before only a person in L2 had it. A person off the ball slides only in L2, as before. |
| Every number with a source and a slider | **Holds, with a gap.** `defStartAccel` has a source and a slider. `defOwnBody` has a slider. `defSide` keeps its slider and now carries a source. Gap: the `defStancePerim` slider's label still says "L2 stance … your slide speed", though with P1 on it sets every defender's slide. |
| One switch for each piece | **Holds.** `defOwnBody` is P1's alone. |
| A stat that does nothing | **Warning.** With P1 on, the Defender folder's "Acceleration" slider (`defAccel`) no longer touches any defender's own body: the bound defender's quickness now comes from his kit. It is still read by the bots' look-aheads (the report says so). Either its label should say "used when P1 is off, and by predictions", or it should be hidden while P1 is on. |

## 4. The sources

### The first step: Vuong et al. 2022 (J Hum Kinet 85:13)

I opened the full text (jhk.termedia.pl, PDF 161060). Table 2, n = 22, male team and racquet athletes. The times are for the **centre of mass**, from motion capture, **with the reaction subtracted**. Jab step: 25 cm in 0.14 s, 1 m in 0.40 s (both sides). Counter step: 0.20 and 0.43 to 0.44 s. Pivot step: 0.17 to 0.18 and 0.43 to 0.45 s. Gravity step: 0.19 to 0.20 and 0.50 s. Reaction: 0.244 and 0.255 s.

- **What the report says is right:** 1 m in 0.40 s after the reaction, by the fastest pattern; 2 × 1 / 0.40² = 12.5 m/s². The caveats it gives (not basketball players, not a defensive stance) are fair.
- **What it leaves out:**
  - The jab step is the fastest of four patterns, so 12.5 is a best case taken as the quickness-75 middle. The other three patterns' 1 m times (0.43 to 0.50 s) give 8.0 to 10.8 m/s². Quickness 99's 1 m in 0.36 s is quicker than any pattern's mean, though within the jab step's spread (±0.06 to 0.07 s).
  - A constant rate cannot fit both of Vuong's points: 12.5 m/s² gives 0.25 m in 0.20 s, while the jab step's is 0.14 s. The game's staged case shows 0.200 s.
  - **BRIEF.md's 13:37 note sets P1's first push at about 7 m/s² (6.3 / 7.0 / 7.7)**, from force-velocity studies (CI7). The builder's spread by quickness, 10.2 / 12.5 / 15.6, is both higher and wider. At 7 m/s², 1 m takes 0.53 s, slower than every pattern Vuong measured. So the two sources really disagree. CI7's figure is a forward sprint's push at zero speed; Vuong's is a sideways first metre. Vuong is arguably the closer match for a defender's first step. But the brief told builders to use CI7's figure, so the report should have said it chose otherwise and why. It does not mention CI7 at all. P1's code was committed at 02:57 UTC; the note reached `main` at 02:58; the report was written at 03:17.
- The slider makes either choice one move. **CJ or the director should pick; I don't.**

### Braking: is 6 m/s² a real braking figure?

`realDecel` 6.0 is the game's existing number (T36), described as "the hardest a body brakes" and sourced to Harper 2022. I checked the source in the Harper et al. 2022 review (Sports Med, PMC9474351, Table 1). In the 20 m maximal acceleration to stop, 38 university team-sport players, approaching at about 7.35 m/s:

- average deceleration −4.44 m/s², early phase −3.88, **late phase −5.99**, **peak −8.48**, stop in 1.50 s over 6.86 m;
- the same review also reports a 505 change-of-direction test with peaks of −9.60 to −11.02 m/s² (70 youth soccer players, Kaneko), and a 5 m 180° shuttle with an average deceleration of −6.82 m/s² (Zamparo).

So 6 m/s² is real, but as the **average** of the hard half of a long, maximal stop. It is not the hardest a body brakes. `realLimit` uses it as a cap on every step, with ±40% by quickness (3.6 to 8.4). Measured peaks are 8.5 to 11 for ordinary team-sport players, so as a cap it is low by about a third. Over short stops, which is what a help defender does, the averages are higher too (6.8 over 5 m). This is not P1's number: the ball handler has had it since T36, and P1 only gives the same body to defenders. It does mean that "brake like a body (about 6 m/s²)" undersells what a body can do.

### The slide: Leidersdorf 2022 and `defSide` 0.65

I did not open Leidersdorf et al. 2022. The report calls 0.65 "a choice, kept": it was on `start` already, and P1 only adds the note. The arithmetic in the note (5-5 shuffle 2.67 s, so 3.7 m/s on average with a reversal) adds up. Not checked further.

## 5. What moves the steals: my split on seeds 11 to 14

The report says almost all of the fall in steals and the rise in open shots comes from the help defenders braking at about 6 m/s² instead of 30. To test that, I made two scratch copies of the branch (not committed). Each changes only the help defenders' braking in `ownBodyStep` (`src/help.js`). The start, the slide and the bound defender stay as on the branch.

| Run (5v5, seeds 11 to 14) | Steals / 100 trips | Turnovers / 100 | 6+ ft shots | Threes' share |
|---|---|---|---|---|
| `start` | 35.5 | 42.1 | 49 | 26.8% |
| P1, help defenders with **no braking limit** (no `realLimit`, no arrival cap) | 29.6 | 34.2 | 82 | 35.9% |
| P1, help defenders braking at **8.5 m/s²** (Harper's measured peak) | 25.4 | 30.2 | 77 | 39.2% |
| P1 as built (6 m/s²) | 23.3 | 29.1 | 87 | 31.6% |

- Taking the help defenders' braking limit away brings back only about half of the fall in steals (35.5 → 23.3 becomes 35.5 → 29.6). Open shots stay high either way (82 against 87). So the braking is about half the steals and little of the open shots. The rest comes from the slower start, the slide by Perimeter and the bound defender together. This matches the builder's own split, where the start alone moved steals from 25.4 to 21.1, but not the report's lead line 3.
- Braking at the measured peak (8.5) instead of 6 gives back about 2 steals per 100. The braking number matters, but it is not the main lever.
- Sets of four games are noisy: a change anywhere sends every game down another path, and seeds alone spread steals from 29 to 42 per 100. Read these splits as rough shares, not exact ones.

### A gap that adds open shots: attackers off the ball keep the old body

In 5v5 every bot off the ball goes through `ownBodyStep` (`src/five.js:76`). With P1, `own = defOwnOn() && defIsDefending(p)`, so only the defending team gets the new body. Attackers off the ball still start **and stop** at 30 m/s², with no braking limit. The ball handler starts at 38 m/s² (the report says so) but does brake at 6. Defenders running back in transition get the new body; the attackers running the break don't. So in 5v5 a cutter now starts 2.4 times as hard as his man and stops five times as hard. Part of the 87 open shots is that gap, not realism. The report's "not done" list names the handler's start but not the off-ball attackers' start and braking. This is outside P1's brief ("a defender's body"), but whoever merges should know it before reading the open-shot count as realism.

## 6. The staged cases

I ran `node tools/def-slide-case.js` on the branch. It gives the report's table exactly. Switch off: 0.25 m in 0.133 s and 1 m in 0.258 s for every quickness. Switch on, without L2: 0.225 / 0.200 / 0.183 s and 0.442 / 0.400 / 0.358 s at quickness 50 / 75 / 99. The slide's top speed while square is 4.07 / 4.41 / 4.68 m/s at Perimeter 0 / 50 / 99. A person and a bot without L2 get the same numbers. I did not rerun `tools/def-body-case.js`.

## 7. What I did not check

- I watched no game: how it looks and feels is not checked, by the builder or by me. `npm run check` (the browser half) was not run.
- I did not open Leidersdorf 2022.
- The splits in section 5 are scratch copies on four seeds. I did not split the start from the slide.

## Verdict

**Holds up with a warning.** The code is small, readable and easy to lift out. It is behind its own switch, gives `start` exactly when off, uses no dice, and gives a person the same body as a bot. Its effect repeats on new seeds. Before it goes into `all`:

1. Settle the start: 12.5 m/s² (Vuong, a sideways first metre) or the brief's 7 m/s² (CI7, the push of a forward sprint), and say in the report which one and why.
2. Correct the report's line 3: the help defenders' braking explains about half of the fall in steals, not almost all of it. And 6 m/s² is an average stop, not the hardest a body brakes (peaks 8.5 to 11).
3. Note that attackers off the ball still move at 30 m/s² both ways, so the open-shot count is partly an attacker-defender mismatch.
4. Fix the `defStancePerim` label, and the "Acceleration" slider that no longer moves defenders while P1 is on.
