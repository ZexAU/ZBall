# R6c: a rebound jump at pace no longer flies past the baseline

1. You were right. A sprint into the glass carried you past the ring until the wall stopped you, over 3 m beyond it.
2. The game kept all your speed when you jumped, and added a little more in the air. No swarm switch causes it; the game was like that before.
3. Now he plants before he jumps, as any two-foot jump does, and about half his speed goes.
4. In a fresh checker's staged jumps you landed past the line with the ball 37 times before, and 2 times now. Your defender went from 30 to 0.
5. It is not perfect. You can still fly out at a ball beside or behind you that you miss, and you lose a few far balls you used to get.

**What to look for on court:** sprint at the basket for a rebound and jump. You should come down near the ring with the ball, not past the line. Turn `reboundPlant` to 0 to see the old jump.

Branch `r6c-rebound-plant`, on `all2` (5602e23), code final at c021705. Switch `reboundPlant` (on, Realistic movement), slider `reboundPlantKeep` 0.54.

## Cause
Three things add up, all in `start` too: the take-off keeps the whole run (`airKeep`, M63), the rebound assist adds up to 2 m/s toward the ball, and holding the stick adds speed in the air (`airControl`).

`node tools/felt-rebound.js`, a person's pad. "Past the ring" is where he stops; the baseline is about 1.6 m past it and a wall stops him at 3.26 m.

| Run and ball | Speed in | In the air, before | after | Past the ring, before | after | Ball |
|---|---:|---:|---:|---:|---:|---|
| Run, ball 1.2 m in front of the ring | 4.5 m/s | 5.3 | 2.4 | 2.23 m | 0.38 m short of it | got it |
| Sprint, same ball | 6.4 | 7.0 | 3.5 | 3.26 m (wall) | 0.06 m | got it |
| Run, ball over the ring | 4.5 | 5.4 | 2.4 | 3.26 m (wall) | 0.79 m | got it |
| Sprint, ball over the ring | 6.4 | 7.0 | 3.5 | 3.26 m (wall) | 1.23 m | got it |

## The change
- `reboundPlant` (`src/reach.js`): he leaves the floor with the least of his run that still gets his hands to the ball, no less than `reboundPlantKeep` of it. There is no plant under 2 m/s, or for a ball level with or behind him that is out of his reach.
- The assist may still bend his line, but it gives speed back only for a far ball that needs it. The stick in the air gives none back.
- You, the defender, the team-mate, the helper and bots all use it. Bots never flew past the line, because they refuse those jumps; they now count on the plant when they judge whether they would land out (`ballJumpNow`).
- **Source for 0.54:** in two-foot jumps off a short run, players went from 2.91 to 1.73 m/s with a hop, and from 3.11 to 1.53 m/s with a step-close: 59% and 49% kept ([Gutiérrez-Dávila, Campos and Navarro, "A Comparison of Two Landing Styles in a Two-foot Vertical Jump"](https://core.ac.uk/download/148655606.pdf)). 0.54 is the middle. **Above about 3 m/s nobody measured it.** The dunk's take-off in this game keeps about the same share, roughly 7 to 3.7 m/s (M131).
- **Not done:** you said the plant turns speed into height. The jump's height is unchanged here; I only take the speed.

## What the fresh checks found
The first check (`checks/R6.md`) found that he still flew out if the ball was level with him or just behind, and that he lost balls 2 to 4 m ahead. I repaired both, and a second fresh check (`checks/R6c-recheck.md`) says it **holds up with a warning**. Both files are on `claude/project-thread-9zv6vm`. Its staged jumps at the baseline, before and after:

| Ball when he jumps | Got it, you | Got it, defender | Landed past the line, you | Defender |
|---|---:|---:|---:|---:|
| Level, or 5 to 60 cm behind | 18 / 25 of 45 | 23 / 27 of 45 | 15 / 6 | 15 / 6 |
| 0.5 to 1.5 m ahead | 24 / 26 of 27 | 19 / 19 of 27 | 11 / 0 | 11 / 0 |
| 2 to 4 m ahead | 39 / 34 of 45 | 26 / 22 of 45 | 15 / 2 | 15 / 1 |
| Behind and 0.5 to 1.4 m aside | 19 / 23 of 81 | 12 / 18 of 81 | 27 / 22 | 27 / 22 |

**Known and not mended** (found after the code was frozen for the merge):
- A ball level or behind that the plant thinks is out of reach: he keeps all his speed and lands 1.7 m past the line. The checker's cure is to delete one line in `reboundPlant` (`src/reach.js`, the one returning `all` for a ball behind him). In its scratch copy that took 22 such landings to 0.
- A person playing off the ball or helping, in 2v2 or 5v5, also plants when jumping at a shot still on its way up (`jumpStep`, `src/help.js`).
- The same person pressing jump just before landing skips the plant.
- A defender who catches the ball in the air can speed up a little again (`roleClear`, `src/players.js`).

## In bot games: each fix alone against `all2`
16 games a setting, seeds 31 to 46, 10 minutes each, one commit base (`all2` 5602e23, base games from job 1). `shotAllow` at 0d5e4ca, `reboundPlant` at c021705. Played with `reports/measure/round3.sh`, counted with `table3.js`. The games with everything on together belong to the `all3` merge.

| 5v5 | `all2` | `shotAllow` alone | `reboundPlant` alone |
|---|---:|---:|---:|
| Points per 100 trips (spread between games) | 98.4 (16.8) | 102.8 (18.1) | 103.3 (16.2) |
| Steals / turnovers per 100 trips | 26.8 / 32.3 | 26.1 / 31.3 | 28.4 / 32.8 |
| Shots, made | 730, 55% | 747, 57% | 726, 60% |
| Dunks, made | 209, 84% | 209, 83% | 217, 86% |
| Layups, made | 81, 78% | 96, 77% | 72, 88% |
| Jump shots, made | 440, 38% | 442, 40% | 437, 43% |
| Threes, made | 341, 32% | 350, 36% | 339, 40% |
| Jump shots, somebody within 4 ft, made | 105, 34% | 116, 43% | 114, 38% |

| 2v2 half court | `all2` | `shotAllow` alone | `reboundPlant` alone |
|---|---:|---:|---:|
| Points per 100 trips (spread between games) | 98.0 (14.5) | 92.9 (12.7) | 98.6 (12.1) |
| Steals / turnovers per 100 trips | 7.3 / 9.7 | 7.3 / 8.9 | 6.9 / 8.4 |
| Shots, made | 1516, 39% | 1565, 36% | 1543, 38% |
| Dunks, made | 114, 56% | 102, 52% | 103, 50% |
| Layups, made | 141, 86% | 163, 86% | 158, 84% |
| Jump shots, made | 1261, 32% | 1300, 29% | 1282, 31% |
| Jump shots, somebody within 4 ft, made | 518, 20% | 541, 16% | 519, 21% |

- **Neither fix moves the points beyond luck.** Two settings can differ by about 12 points in 5v5 and 9 to 10 in 2v2 by chance.
- **Two counts moved by about a quarter, and I can't explain either.** Contested jump shots made with `shotAllow` in 5v5 (34% to 43%) rest on about 110 shots, and 2v2 went the other way. Threes made with `reboundPlant` in 5v5 (32% to 40%) are at the edge of chance, and 2v2 shows nothing like it. That fix does not touch shooting.
- `shotAllow` lowers 2v2 jump shots from 32% to 29%. A wider miss on the move would do that, because bots now shoot while drifting, but the gap is within chance.

## Checked
- Switch off: whole bot games, 2v2 seed 71 and 5v5 seed 72, three minutes each, are identical to `all2`. (`tools/regression.js` is identical too, but it never reaches this code.)
- Bot games barely test this: only a handful of fast jumps a game, and nobody landed past the line with it on or off.
- The speed goes in one step and no planting foot is drawn, so it may look like a snap. **Counted, not watched:** nobody has looked at it on screen.
