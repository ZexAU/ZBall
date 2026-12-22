Holds up: a rule read from the ball's facts at the touch, no dice, the same for people and bots, identical to start with the switch off; it fired twice in my 8 games, both times correctly by FIBA's wording.

# Check of P6 goaltend (switch `goaltend`, branch `p6-goaltend`)

Checked 21 Dec 2026 by the checker, who saw none of the building. Branch at d32fb6c. I counted, staged and read the logs; I did not watch a game.

## What I did

- `npm ci`, then G1's 5v5 and G2's 2v2 half court on seeds 11 to 14 (`SEEDS="11 12 13 14" sh reports/measure/measure.sh`) on `start`, on this branch as pushed (switch on), and on this branch with `goaltend: 0` in `src/tuning.js` (switch off, a local edit, not committed).
- `node tools/regression.js --node` with the switch off.
- `git diff start..p6-goaltend` read line by line, with the code it calls (`rulesShotEnd`, `rulesLiveMake`, `rulesDefSecure`, `rulesTakeOver`, the physics step order in `src/loop.js`).
- The builder's staged case, `node tools/p6-goaltend.js`: same output as in the report.
- Each goaltend in my games replayed with the log on and read.

## Switch off equals start

- Regression with the switch off: "Headless sim: same as baseline: behaviour unchanged."
- Seeds 11 to 14 with the switch off: both tables are identical to `start`, every score and count.

## The rules (from the diff)

- No `Math.random`, no roll, no tuned number. The rule asks four facts at the touch: the ball wholly above the ring, coming down or already off the glass, no ring touch yet, and its own path from there reaching the ring (`goaltendCould` flies it with the game's gravity, air drag and glass bounce). FIBA Art. 31.2.1 and NBA Rule 11 are named as sources.
- Same for people and bots: it sits in `defDeflect` (every defender's hand or body, bound or helping, person or bot) and in the shot's catch check.
- One new switch (`goaltend`, 0/1) with a panel line; it shares none.
- Touches only what it needs: `src/scoring.js` (the rule, and the shot's last free position and speed kept while the switch is on), `src/defender.js` (two lines in `defDeflect`: the check before the touch moves the ball, and no block credited for a goaltend), `src/tuning.js`, `src/panel.js`, the staged case and the report.

## Counts, seeds 11 to 14

| | start | switch on |
|---|---|---|
| 5v5: trips a team, steals per 100, turnovers per 100 | 40.1, 35.5, 42.1 | 39.8, 35.8, 42.1 |
| 5v5: shots, made | 205, 66% | 199, 66% |
| 5v5: blocks per 100 trips | 5.0 | 5.7 |
| 5v5: passes / touches per trip | 2.58 / 3.80 | 2.53 / 3.73 |
| 2v2: possessions, FGA, FG% | 498, 523, 43% | 500, 523, 44% |
| 2v2: shots within 1 s of the check, made | 244, 27% | 247, 28% |
| 2v2: threes, share, made | 400, 76%, 46% | 403, 77%, 46% |
| 2v2: passes per possession | 0.18 | 0.18 |
| Goaltends called | (no rule) | 2 |

5v5 seeds 12, 13, 14 and 2v2 seeds 11, 13, 14 are identical to start. 5v5 seed 11 is identical until 40.09 s and 2v2 seed 12 until 594.18 s, the two goaltends, and goes its own way after. Nothing moved by more than a quarter.

## The two goaltends in play

1. **5v5 seed 11, 40.09 s.** A close jumper let go 3.32 m high, 0.7 m out, hits the glass at once; Blue 4 (a help defender, not the man on the ball) has his hand there 8 ms after the release, the ball 0.16 m above the ring, no ring touch. Log: "GOALTENDING: Blue 4 touched it, the ball 0.16 m above the ring, off the glass, no ring touch, its path to the ring: the basket counts". Without the rule (start) this was a block. By FIBA's wording (a touch after the ball has hit the backboard, while it is above the ring) this is goaltending. The rules then made the ball dead under the basket and the team scored on took the throw-in, as after any make, so the ball the hand sent away did not stay live.
2. **2v2 seed 12, 594.18 s.** A layup from 0.6 m at the top of its flight, 3.26 m high, 0.09 m above the ring and coming down at 0.20 m/s; the defender's jump (read 199 ms after the shot's motion started) meets it 250 ms after the release. Log: "GOALTENDING: the defender touched it ... coming down at 0.20 m/s ... the basket counts". A textbook goaltend.

The odd part of case 1 is not this piece: a shot from 0.7 m that hits the glass in the first step after the release (the release spot and aim of close shots, outside P6).

## Compared with reports/P6-goaltend.md

The report holds: the staged case matches, the rule is what it says, and the switch off changes nothing. It said 5v5 had no goaltend on seeds 1 to 4; on my seeds 5v5 had one, through a help defender, and it was handled correctly.

## Not checked

- The catch path (`goaltendCatch`: a defender catching the shot above the ring gives the basket; the shooter's team-mate catching it is basket interference). Neither the builder's games nor mine made one, and there is no staged case. From reading the step order (`stepHoop` runs before `stepRules`, and a defender's catch swaps the roles in `rulesTakeOver`), the catcher's team should be read correctly on the next step, but this is a reading, not a run.
- An attacker's hand tipping the ball above the ring (not a catch) is not ruled, nor NBA's cases after the ring touch (a hand through the ring, touching the ring or net with the ball on it); the report says so.
- How the call-out looks; the browser regression and the other `npm run check` tools.
