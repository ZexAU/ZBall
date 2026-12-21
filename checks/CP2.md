Holds up with a warning: P2 (`passRead`, branch `p2-pass-read` at 67b936a) does what it says and breaks no rule outright, but the 2v2 rise in steals that the report calls "the biggest change on the court" does not come back on my seeds, the extra stolen passes mostly come without a read, and the read is told a few things a person could only guess.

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
