# R6c recheck: the plant before a rebound jump

**Holds up with a warning.** When he can get the ball, he now plants, gets it more often than before, and stays in the court. But one leftover rule still lets him fly out at full speed, and it also costs him balls he could have had.

Checked 22 Dec 2026, commit c021705. Counted from the game run without a picture. Nothing was watched on screen.

## Before and after
He runs straight at the baseline from 3 m inside it, at three speeds (about 3, 4.5 and 6 to 7 m/s). "Guard" is the man guarding the ball, here moved by a scripted pad. Each cell is before / after.

| Ball when he jumps | Who | Got the ball in that jump | Flies, m (average) | Lands past the baseline |
|---|---|---:|---:|---:|
| Level, or 5 to 60 cm behind | you | 18 / 25 of 45 | 3.9 / 2.9 | 15 / 6 |
| | guard | 23 / 27 of 45 | 3.3 / 2.4 | 15 / 6 |
| 0.5 to 1 m aside, level or 0.7 m ahead | you | 21 / 25 of 36 | 4.0 / 2.5 | 13 / 0 |
| | guard | 14 / 19 of 36 | 3.4 / 2.3 | 12 / 4 |
| Passing overhead the way he runs | you | 11 / 18 of 18 | 3.9 / 2.2 | 6 / 0 |
| | guard | 11 / 17 of 18 | 3.3 / 2.0 | 6 / 1 |
| 0.5 to 1.5 m ahead | you | 24 / 26 of 27 | 4.0 / 2.2 | 11 / 0 |
| | guard | 19 / 19 of 27 | 3.6 / 1.9 | 11 / 0 |
| 2 to 4 m ahead | you | 39 / 34 of 45 | 3.9 / 2.6 | 15 / 2 |
| | guard | 26 / 22 of 45 | 3.4 / 2.3 | 15 / 1 |
| Behind him and 0.5 to 1.4 m aside | you | 19 / 23 of 81 | 4.0 / 3.6 | 27 / 22 |
| | guard | 12 / 18 of 81 | 3.2 / 2.9 | 27 / 22 |

CJ's exact complaint, ball in hand and landing past the baseline (first set, 189 jumps each): you 37 before, 2 after; guard 30 before, 0 after. What is left is a sprint at a ball 3 to 3.5 m ahead, where he needs the speed.

With the switch off, all 378 jumps of the first set are identical to the base (`/tmp/w/all2`). There are no dice in the change. You and the guard use the same function.

## The two old findings
1. **Ball level or behind: mostly repaired.** Where he can reach it, he plants.
2. **Balls 2 to 4 m ahead: still a small loss.** 9 of 90 that he got before are lost in that jump, 5 for you and 4 for the guard. Your 5 are low balls, and you pick each up within 0.4 s of landing. The guard gets 3 of his 4 on landing and loses 1. So it is minor.

## What is still wrong
1. **He still flies out when the ball is level or behind and the plant thinks he cannot reach it.** The line is in `reboundPlant`, `src/reach.js`: `if (... <= 0) return all`. A sprint keeps all 6.2 m/s and lands 1.68 m past the baseline.
   - Its reason ("one behind him is not what he jumps at") is not safe. The check leaves out the push toward the ball that the jump adds afterwards (up to 2 m/s), so some of these balls can be had.
   - A few centimetres decide it: just ahead he plants, just behind he does not.
   - I took that line out in a scratch copy. For balls behind and aside, landings past the line went from 22 to 0 for each man. Balls got went up, you 23 to 28 and the guard 18 to 20 of 81. None were lost. The 2 to 4 m cases did not change. **I recommend that fix.**
2. **2v2 and 5v5, a man off the ball or helping: he plants when he should not** (`jumpStep`, `src/help.js`). A person who jumps at a shot still on its way up is cut from 5.0 to 2.7 m/s. You and the guard are not, because their code first asks `reachFreeBall`. This call does not. Bots do not have this problem.
3. **Same place: a press just before landing skips the plant.** The game remembers the press for 0.12 s and he jumps again, at 5.0 m/s instead of 2.7. Persons only.

2 and 3 were each staged once, by calling the jump code directly.

## Commands
```
cd /tmp/chk2
node reb.js /tmp/w/all2 "" base
node reb.js /tmp/w/fc reboundPlant=0 off
node reb.js /tmp/w/fc reboundPlant=1 on
cmp off.json base.json
node tab.js off on
node reb2.js /tmp/w/fc reboundPlant=0 off2
node reb2.js /tmp/w/fc reboundPlant=1 on2
node reb2.js /tmp/chk2/copy reboundPlant=1 alt2     # the line taken out
node tab.js off2 on2
node tab.js on2 alt2
node gate.js                                        # findings 2 and 3
```

## Not checked
- How it looks. The speed still goes in one step.
- Other bodies, other running directions and other spots on the floor. All of this is one body, one lane, straight at the baseline.
- Whole bot games, bots choosing their own jumps, real misses off the ring, other bodies in the way, and online play.
- How often findings 1 to 3 come up in real play.
- `npm run check` and the regression run.
