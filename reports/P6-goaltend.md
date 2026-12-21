# P6 goaltend: a goaltending rule (I11)

1. A defender who touches a shot while it is wholly above the ring and coming down, or after it has hit the glass, before it touches the ring, on a path that could still reach the ring, now gives the basket away: it counts, as in FIBA Art. 31.2.1 and NBA Rule 11. Before, that touch was a clean block.
2. It is a rule checked from facts at the touch (the ball's height, its vertical speed, the glass and ring touches so far, its own path from there), never a roll. A defender who catches the shot there: the basket counts too. A shooter's team-mate who catches it there: basket interference, a violation.
3. In the 8 measured games it fired once: a 2v2 help defender tipped a 0.7 m shot 0.22 m above the ring after it hit the glass (seed 1). Of the two blocks in the same four 2v2 games before, that was one; the other (8 ms after the release, rising) is still a block. The 5v5 games had none: they come out identical to the before.
4. Same for people and bots. The bots' choice to jump does not know the rule yet (neither does a person's, unless they judge it): that would be their IQ, not built here.
5. Counted and staged only; I did not watch it. With the switch off, `node tools/regression.js --node` gives "Headless sim: same as baseline: behaviour unchanged." Switch `goaltend` (Tuning > the defender folder, "Goaltending rule").

## What changed in the code

- `src/scoring.js`: `goaltendCould(b, v, H)` flies the ball's own path from the touch (gravity and air drag as `defBlockModel` does, the glass a flat bounce with `restitution × boardBounce`) and says whether it comes down to the ring (through it or onto it: then the rim would decide, so it had a chance). `goaltendAt(b, v)` asks the four facts. `goaltendDefTouch` (a defender's hand or body) and `goaltendCatch` (a catch, judged on the ball's last free step) end the shot as made, with the reason `goaltending`; the rules then give the points as for any basket. A goaltend is not credited as a block. `endShot` names it "Goaltending" and does not warn that the roll disagreed.
- `src/defender.js` (`defDeflect`): the check is made before the touch moves the ball; the touch itself still happens (the ball flies off the hand as before).
- `src/tuning.js`, `src/panel.js`: the switch `goaltend` (1, on by default).
- No dice added; no number tuned. Files other pieces may touch: `src/defender.js` (P1 and P4 work on the defender), `src/scoring.js` (P5 `shotPhys` changes how shots end).
- The path is a referee's judgement of the ball's flight, not a full replay of the rim and net; a ball that would hit the ring counts as "a chance", as NBA Rule 11 puts it.

## Staged case (`node tools/p6-goaltend.js`)

A shot from 6 m aimed by the game, and a defender's palm put in its way at one moment of the flight (the game's own block bounce). With `--set goaltend=0` no line says GOALTENDING and every touch is a block.

```
goaltend = 1

none, aimed to go in: nobody touches it
   MAKE   Swish from 6.0 m, entry angle 49°, 0.06 m off centre at the rim, rim touches 0 | 1/1

rising, aimed to go in: palm meets it 142 ms after release, ball 3.23 m high, rising 5.12 m/s, rim touches 0
   DEFEND BLOCK: the defender's hand met the ball 3.23 m high (off the edge of the hand, 46% off centre), 142 ms after release: 7.42 -> 7.82 m/s, now 6.6
   MISS   Blocked from 6.0 m, closest 5.24 m from rim centre, rim touches 0 (blocked) | 0/1

top, aimed to go in: palm meets it 650 ms after release, ball 4.49 m high, falling 0.06 m/s, rim touches 0
   RULES  GOALTENDING: the defender touched it, the ball 1.32 m above the ring, coming down at 0.06 m/s, no ring touch, its path to the ring: the basket 
   MAKE   Goaltending from 6.0 m, closest 2.98 m from rim centre, rim touches 0 (goaltending) | 1/1
   DEFEND BLOCK: the defender's hand met the ball 4.49 m high (flush on the palm, 1% off centre), 650 ms after release: 5.00 -> 6.46 m/s, now 6.27 m/s to

down, aimed to go in: palm meets it 1117 ms after release, ball 3.41 m high, falling 4.49 m/s, rim touches 0
   RULES  GOALTENDING: the defender touched it, the ball 0.24 m above the ring, coming down at 4.49 m/s, no ring touch, its path to the ring: the basket 
   MAKE   Goaltending from 6.0 m, closest 0.51 m from rim centre, rim touches 0 (goaltending) | 1/1
   DEFEND BLOCK: the defender's hand met the ball 3.41 m high (off the edge of the hand, 46% off centre), 1117 ms after release: 6.51 -> 8.16 m/s, now 5.

down, aimed 0.9 m wide of the ring: palm meets it 1125 ms after release, ball 3.39 m high, falling 4.56 m/s, rim touches 0
   DEFEND BLOCK: the defender's hand met the ball 3.39 m high (off the edge of the hand, 46% off centre), 1125 ms after release: 6.56 -> 8.21 m/s, now 1.
   MISS   Blocked from 6.0 m, closest 1.02 m from rim centre, rim touches 0 (blocked) | 0/1

below, aimed 0.6 m short: palm meets it 1125 ms after release, ball 3.16 m high, falling 4.75 m/s, rim touches 0
   DEFEND BLOCK: the defender's hand met the ball 3.16 m high (off the edge of the hand, 49% off centre), 1125 ms after release: 6.49 -> 8.10 m/s, now 5.
   MISS   Blocked from 6.0 m, closest 0.67 m from rim centre, rim touches 0 (blocked) | 0/1

afterRim, aimed at the front of the ring: palm meets it 1183 ms after release, ball 3.22 m high, rising 4.18 m/s, rim touches 1
   DEFEND BLOCK: the defender's hand met the ball 3.22 m high (a glancing tip, 65% off centre), 1183 ms after release: 4.32 -> 3.82 m/s, now 3.28 m/s tow
   MISS   Blocked from 6.0 m, closest 0.29 m from rim centre, rim touches 1 (blocked) | 0/1
```

## Counts: before (`start`, = `reports/before.md` on main) and after (this branch, switch on), seeds 1 to 4

Before, 5v5 (G1):

| Seed | Score | Trips (a team) | Steals per 100 trips | Turnovers (per 100 trips) | Shots | Defender 0-2 ft: shots, made | Defender 2-4 ft: shots, made | Defender 4-6 ft: shots, made | Defender 6+ ft: shots, made | Passes per trip | Touches per trip |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40-51 | 38.5 | 28.6 | 27 (35.1) | 54 (74% in) | 0 | 24, 54% | 11, 91% | 19, 89% | 2.71 | 4.01 |
| 2 | 39-38 | 40.0 | 37.5 | 34 (42.5) | 48 (71% in) | 0 | 25, 48% | 9, 89% | 14, 100% | 2.54 | 3.76 |
| 3 | 37-31 | 33.5 | 35.8 | 26 (38.8) | 49 (63% in) | 0 | 33, 52% | 4, 100% | 12, 83% | 3.22 | 4.75 |
| 4 | 42-33 | 35.5 | 25.4 | 25 (35.2) | 50 (66% in) | 0 | 26, 50% | 15, 80% | 9, 89% | 2.97 | 4.14 |
| **All** | 40-51, 39-38, 37-31, 42-33 | 36.9 | 31.9 | 112 (38.0) | 201 (69% in) | 0 | 108, 51% | 39, 87% | 54, 91% | 2.84 | 4.14 |

After, 5v5 (identical: no goaltend happened, and the rule draws no random number):

| Seed | Score | Trips (a team) | Steals per 100 trips | Turnovers (per 100 trips) | Shots | Defender 0-2 ft: shots, made | Defender 2-4 ft: shots, made | Defender 4-6 ft: shots, made | Defender 6+ ft: shots, made | Passes per trip | Touches per trip |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40-51 | 38.5 | 28.6 | 27 (35.1) | 54 (74% in) | 0 | 24, 54% | 11, 91% | 19, 89% | 2.71 | 4.01 |
| 2 | 39-38 | 40.0 | 37.5 | 34 (42.5) | 48 (71% in) | 0 | 25, 48% | 9, 89% | 14, 100% | 2.54 | 3.76 |
| 3 | 37-31 | 33.5 | 35.8 | 26 (38.8) | 49 (63% in) | 0 | 33, 52% | 4, 100% | 12, 83% | 3.22 | 4.75 |
| 4 | 42-33 | 35.5 | 25.4 | 25 (35.2) | 50 (66% in) | 0 | 26, 50% | 15, 80% | 9, 89% | 2.97 | 4.14 |
| **All** | 40-51, 39-38, 37-31, 42-33 | 36.9 | 31.9 | 112 (38.0) | 201 (69% in) | 0 | 108, 51% | 39, 87% | 54, 91% | 2.84 | 4.14 |

Before, 2v2 half court (G2):

| Seed | Possessions | FGA | FG% | Check balls | Shots within 1 s of the check | of them threes | Threes | Passes per possession |
|---|---|---|---|---|---|---|---|---|
| 1 | 128 | 138 | 43% | 77 | 66 (48% of shots), 21% in | 66 (21% in) | 103 (75% of shots), 38% in | 0.21 |
| 2 | 123 | 133 | 48% | 74 | 63 (47% of shots), 30% in | 63 (30% in) | 104 (78% of shots), 50% in | 0.24 |
| 3 | 120 | 133 | 49% | 76 | 70 (53% of shots), 34% in | 70 (34% in) | 101 (76% of shots), 45% in | 0.22 |
| 4 | 114 | 125 | 42% | 64 | 58 (46% of shots), 21% in | 58 (21% in) | 101 (81% of shots), 39% in | 0.26 |
| **All** | 485 | 529 | 46% | 291 | 257 (49% of shots), 27% in | 257 (27% in) | 409 (77% of shots), 43% in | 0.23 |

After, 2v2 half court:

| Seed | Possessions | FGA | FG% | Check balls | Shots within 1 s of the check | of them threes | Threes | Passes per possession |
|---|---|---|---|---|---|---|---|---|
| 1 | 133 | 141 | 46% | 78 | 70 (50% of shots), 30% in | 70 (30% in) | 111 (79% of shots), 43% in | 0.17 |
| 2 | 123 | 133 | 48% | 74 | 63 (47% of shots), 30% in | 63 (30% in) | 104 (78% of shots), 50% in | 0.24 |
| 3 | 120 | 133 | 49% | 76 | 70 (53% of shots), 34% in | 70 (34% in) | 101 (76% of shots), 45% in | 0.22 |
| 4 | 114 | 125 | 42% | 64 | 58 (46% of shots), 21% in | 58 (21% in) | 101 (81% of shots), 39% in | 0.26 |
| **All** | 490 | 532 | 46% | 292 | 261 (49% of shots), 29% in | 261 (29% in) | 417 (78% of shots), 44% in | 0.22 |

Seeds 2, 3 and 4 of 2v2 are identical to the before. Seed 1 is identical up to 233.12 s, the goaltend (the basket counted: 31-31 instead of 29-31), and goes its own way after it. Nothing moved by more than a quarter.

## The diff

`git diff start..p6-goaltend`: `src/scoring.js` (+55 -3), `src/defender.js` (+2 -1), `src/tuning.js` (+1), `src/panel.js` (+1), `tools/p6-goaltend.js` (new, the staged case), this report.

## What was not checked

- How it looks: not watched. The rules say "Goaltending: the basket counts" in the game's call-out; I did not see it drawn.
- A goaltend on a catch (`goaltendCatch`) and basket interference by the shooter's team: written, but no game or staged case made one.
- How often goaltending is called in real games: no number found (I11 found none either), so there is nothing to compare the one event with.
- The rule ends at the first ring touch (FIBA). NBA's other cases (a hand through the ring, touching the net or ring while the ball is on it) are not in.
- The browser regression and the other `npm run check` tools: not run.

## The checker's word

**Holds up** (checks/CP6-goaltend.md on main, branch at d32fb6c): "a rule read from the ball's facts at the touch, no dice, the same for people and bots, identical to start with the switch off; it fired twice in my 8 games, both times correctly by FIBA's wording."
