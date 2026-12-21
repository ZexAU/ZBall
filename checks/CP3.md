Holds up with a warning: P3 (`turnRateOn`, slider `turnTop`, branch `p3-turn-rate` at 300339c) does what it says and breaks no rule, and off it is `start` to the digit. But the rise in steals is smaller on other seeds than the report says, and the report's cause for it (a slower dribbler shields less) is only partly shown. The cap is also applied at the end of each step, so the code inside a step still reads a facing a little ahead of the capped one.

# Check of P3: facing turns at a body's rate

1. **On seeds 11 to 14 the piece moves 5v5 the same way, but by less.** Steals go from 35.5 to 39.3 per 100 trips (+11%; builder: 31.9 to 38.4, +20%). Lost-ball steals go from 90 to 107 (+19%; builder +31%). Passes go from 2.58 to 2.40 a trip (builder: 2.84 to 2.41). On four more seeds (15 to 18), steals go from 37.2 to only 39.0. 2v2 half court does not move in any lasting way.
2. **With the switch off, the game is `start` to the digit.** `node tools/regression.js --node --set turnRateOn=0` says "Headless sim: same as baseline: behaviour unchanged.", and so does a copy with the default set to 0. That copy gives exactly the same G1 and G2 tables as `start` on seeds 11 to 14.
3. **The rules hold.** The piece adds no `Math.random` and no dice. It is one rule at the end of every step, for every body, whoever drives it. Its one number is a slider and is stated as a choice, with its reasoning (180° over a 0.45 s plant). Its quickness scaling reuses the game's own plant scaling. The switch is its own. I reran the staged case (`node tools/turn-drill.js`) and it gives the report's table to the digit.
4. **Warning, the steals:** the rise is real but about half the size the report gives. Over all 12 seeds it is +4.0 per 100 trips, with a standard error of 2.2. The cause is only partly shown. Pokes that knock the dribble loose rise on every seed set (73 to 101 on seeds 11 to 14, 79 to 90 on 15 to 18). Capping only the dribbler gives more of that rise than capping everyone else (90 against 82). That fits "he shields less while he turns". But for steals as a whole, the two halves give the same rise (37.3 and 37.1), and the seed-to-seed spread (about 6 per 100 trips) is bigger than either half. Giving the bot dribbler's look-ahead the same cap brought steals below `start` on seeds 11 to 14 (33.8) but not on seeds 15 to 18 (38.1 against 39.0). So whether the bot's wrong idea of his own turning is part of the rise can't be told from 4-game runs.
5. **Warning, the step order:** `turnStepAll` runs last in `stepPhysics` (`src/loop.js`). Everything between the code that sets a facing and the end of the step reads the facing that was asked for, not the capped one. For the man on the ball, the dribble hand (`stepBallControl`), the pokes (`stepPdef`), `dribbleMeets` and `defBallContact` see him one turn step ahead of the capped facing. At `turnRate` 16 and 120 Hz, that is 12.5% of the turn still to go, up to about 22° early in an about-face. So the cap is a little weaker in play than the drill shows. Running the cap right after each body's own facing code would close this gap.

Checked 21 Dec 2026 by the P3 checker (a fresh session that saw none of the building), on `start` (df647c3) and `p3-turn-rate` (300339c), `npm ci` in each. I counted and read code. I watched no game.

## Numbers: seeds 11 to 14 (`SEEDS="11 12 13 14" sh reports/measure/measure.sh`)

### G1: 5v5, 10-minute games

| | `start` | P3 off | P3 on | Builder (seeds 1-4), before / after |
|---|---|---|---|---|
| Trips a team | 40.1 | 40.1 | 40.4 | 36.9 / 39.8 |
| Steals per 100 trips | 35.5 | 35.5 | 39.3 | 31.9 / 38.4 |
| Turnovers (per 100 trips) | 135 (42.1) | same | 152 (47.1) | 112 (38.0) / 136 (42.8) |
| ... lost ball, stolen | 90 | same | 107 | 77 / 101 |
| ... bad pass, stolen | 24 | same | 21 | 18 / 22 |
| Pokes off the dribble (hand), G1's touch row | 74 | same | 102 | 67 / 84 |
| Blocks per 100 trips | 5.0 | same | 7.1 | 5.4 / not given |
| Shots (made) | 205 (66%) | same | 185 (63%) | 201 (69%) / 201 (67%) |
| Defender 0-2 ft | 0 | 0 | 0 | 0 / 0 |
| Defender 2-4 ft: shots, made | 120, 55% | same | 107, 49% | 108, 51% / 95, 48% |
| Defender 4-6 ft: shots, made | 36, 69% | same | 33, 79% | 39, 87% / 41, 71% |
| Defender 6+ ft: shots, made | 49, 90% | same | 45, 87% | 54, 91% / 65, 92% |
| Passes per trip | 2.58 | same | 2.40 | 2.84 / 2.41 |
| Touches per trip | 3.80 | same | 3.72 | 4.14 / 3.63 |
| Points per 100 trips | 93.8 | same | 82.4 | 105.4 / not given |

Steals per 100 trips by seed: `start` 32.9, 38.9, 28.7, 41.9; P3 on 38.6, 42.4, 31.9, 43.4. "Same" means the table was identical to the digit.

### G2: 2v2 half court

| | `start` | P3 off | P3 on |
|---|---|---|---|
| Possessions | 498 | 498 | 492 |
| Shots (FG%) | 523 (43%) | same | 522 (44%) |
| Shots within 1 s of the check ball | 244 (47%), 27% in | same | 236 (45%), 29% in |
| Threes | 400 (76%), 46% in | same | 408 (78%), 45% in |
| Passes per possession | 0.18 | same | 0.26 |

Passes rose by more than a quarter on these seeds (0.18 to 0.26), so I ran 2v2 on seeds 15 to 18 as well: 0.24 on `start` against 0.22 with P3. The builder's seeds gave 0.23 against 0.23. So that rise is seed noise. On `start`, seeds 11 to 14 run 0.13 to 0.24 a possession.

### Moves over a quarter, and why

- **Pokes off the dribble +38%, lost-ball steals +19%:** see point 4 and the split below.
- **Blocks 5.0 to 7.1 per 100 trips (16 to 23):** small counts. They rise in every variant that caps the shooter (7.1 to 11.1) and less in the one that doesn't (5.7). That fits a shot that now waits for the shooter to face the rim. I did not trace single blocks.
- **The 4-6 ft make rate:** it moved the other way from the builder's (69% to 79% here, against 87% to 71% there), on 33 to 41 shots. That is noise.

## The steals claim, split (5v5, throwaway copies, never pushed)

| Copy (seeds 11-14 unless named) | Steals /100 trips | Lost ball stolen (/100) | Pokes that knock the dribble loose |
|---|---|---|---|
| `start` | 35.5 | 90 (28.0) | 73 |
| P3 as built | 39.3 | 107 (33.1) | 101 |
| Cap on the man on the ball only | 37.3 | 95 (30.1) | 90 |
| Cap on everyone but him (his pass and shot snap as before) | 37.1 | 90 (28.6) | 82 |
| P3, plus the bot dribbler's look-ahead (`src/bot.js` `bounceDies` and the plan at ~1066) given the same cap | 33.8 | 88 (29.4) | 86 |
| Seeds 15-18: `start` / P3 / P3 plus the look-ahead cap | 37.2 / 39.0 / 38.1 | 100 / 103 / 102 | 79 / 90 / 89 |

The poke counts come from the game's own `st` events ("knocked loose: defender poke") in G1's data.

## What the diff does, read against the rules

`git diff start..p3-turn-rate` changes `src/movereal.js` (+49), `src/loop.js` (+1), `src/passing.js`, `src/shooting.js`, `src/handling.js`, `src/player.js`, `src/tuning.js`, `src/panel.js`, plus the new `tools/turn-drill.js` and `reports/P3.md`. No other file changes. Every change sits behind `turnOn()` (`P.turnRateOn > 0` and Realistic movement), or behaves as before when off: `turnFace` sets the facing at once, and `turnWait` stays unset, so `Math.max(wait, 0)` keeps the old pass timing.

- No `Math.random` or other dice anywhere in the diff.
- People and bots: one function (`turnStepAll`) for every body on the floor. The ball handler's and the bound defender's quickness are read the way Realistic movement already reads them (`realRateYou`, `realRateDef`). Everyone else's comes from his kit, with the same conversion as `src/ratings.js` (`75 + (accel - 38) * 2.4`). A person passing or shooting goes through the same `requestPass` and `requestShot` as a bot.
- No bot is told anything new. As the builder says, the bots' own predictions still use the old turning: the dribble look-ahead in `src/bot.js`, `passWait`/`fivePassRead` and `shotPassWait`. That is a wrong self-model, not hidden knowledge. The table above shows it may or may not matter for steals.
- Numbers: `turnTop` 400 °/s is a slider (90 to 1440), with its reason and the plain words "a choice". The other constants are code mechanics, not tuning: the `Math.max(0.2, ...)` floor, which `realQ`'s ±0.4 clamp already makes inert; the 1.5-step "not stepped lately" reset; and 75 for the free-play teammate, who has no kit. I found no number tuned to reach a count.
- Switch: `turnRateOn`, not BRIEF's `turnRate`, because `P.turnRate` already exists (the exponential facing rate in `src/stance.js` and `src/help.js`). No other piece shares it.
- Files other pieces touch: `src/movereal.js` (P1), `src/passing.js` (P2), `src/shooting.js` and `src/handling.js` (P5). The report says so.

## What I did not check

- How it looks. Whether a 0.4 s about-face reads well, and whether the feet step during it.
- `npm run check` (the browser regression), `check:online` and `check:snapshot`. I only ran the headless regression.
- A jump shot that is still turning releases later in the jump. The meter is still graded on the hold time. I did not measure whether the later release changes the shot's chance.
