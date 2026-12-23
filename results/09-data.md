# 09 data: a bot guard whose man catches and goes at once

1. I studied commit 9e3b863 of main, with the scene of `mediator/checks/new-guard.js`; my own copy only, nothing in the game changed.
2. The count was made again: the bot's stick is passed in 22 of 24 drives away from him and 19 of 23 to his side; Red 1's own guarding in 13 of 33 and 8 of 23.
3. I followed one drive to each side at 120 steps a second, then changed one thing at a time from the same moments (tables 3 to 6).
4. How sure: the big gaps (22 of 24 against 2 of 23) came back on new seeds. The scenes are few: 24 catches are about 12 different starts, so a gap of 4 or 5 means little.
5. Not checked: 5v5, fouls on, other builds, a real person on the pad, whether the shots went in.

## 1. How it was done
- `work/09-researcher/drive.js` plays the check's scene (2v2, half court, fouls off, oppIQ 100, Red 1 is `away1`). `patches.js` holds the changed lines, each behind a flag. `run.py` spreads seeds; `table.py` prints. Raw rows are in `out/`.
- **Paired.** A game is played once to find the catches. For each variant it is played again, exactly the same until 0.5 s before the catch; the change is switched on there. All ways he goes start from the same catches. "Paired" is not "independent": many seeds give nearly the same catch.
- "bot" = `BD=1`, the bot's stick. "own" = `BD=0`, `stepDefender`'s built-in guarding.
- **open** = the check's own meaning: at some step the man is under 3.5 m from the rim and the guard is less than 0.15 m ahead of him, along the man's line to the rim.
- **clear** = stricter, mine: man 1.2 to 3.5 m from the rim, guard's body at least 0.3 m further from the rim than the man's, and more than 0.8 m between them.
- One or two catches a table have no replay that matches (23 instead of 24); they are left out.
- Times are seconds after the catch. Places are metres: *f* toward the rim, *s* sideways, from where the man caught it.

## 2. Is the count fair?

### Table 1. The check itself, unchanged, seeds 931 to 933, `freshEyes` 0 / 1 (`guardArrive` at its set value, 1)
| guard | away from him | to his side | straight |
|---|---|---|---|
| bot | 0 / 19 of 22 | 1 / 22 of 23 | 7 / 0 of 23 |
| own | 0 / 5 of 27 | 1 / 9 of 22 | 12 / 0 of 16 |

The brief has 10 of 11, 27 of 28, 1 of 16 (bot) and 10 of 24, 6 of 15, 3 of 44 (own). Same picture for the bot, not the same numbers. I do not know which options gave the brief's.

### Table 2. The same scene with my script, seeds 931 to 950, first 45 s
| | open | clear | ends within 0.6 s |
|---|---|---|---|
| bot, away | 30 of 34 | 28 | 5 |
| bot, to his side | 28 of 33 | 26 | 4 |
| bot, straight | 2 of 33 | 1 | 30 |
| own, away | 13 of 33 | 10 | 8 |
| own, to his side | 14 of 33 | 14 | 3 |
| own, straight | 4 of 33 | 3 | 19 |

**How they end** (`out/table-ends.txt`):
- Bot, away, 24: past him and a shot 16, past and the ball lost 5, past and time up 1, not past and the ball off the guard's body 2.
- Bot, to his side, 23: past and a shot 6, past and poked away 12, past and off another body 1, not past and off his body 3, not past and a shot 1.
- Own, to his side, 23: past and a shot 8, not past and a shot 12, not past and off his body 3.
- Straight: 30 of 33 end within 0.6 s. In the two I read in the log, his first dribble hits the guard's body and rolls away at 0.47 s (`knocked loose: off Defender's body, impulse 0.00`).
- A change of guard ended none of the spells in table 2. In a few variants the other Red man picked up the ball.
- Whether a shot went in was not counted.

**"Past him":** open and clear agree within 0 to 4 for the bot. For own guarding they can differ more: with the ball caught at the top, own/away has open 2, past 9, clear 0 of 14 (table 3), because he is passed further out than 3.5 m and gets level again.

**The man's body in this scene** (one catch, seed 931, 23.15 s; `out/trace931.jsonl`):
- He catches at 3.9 m/s sideways and stands still 0.10 s later (about 40 to 50 m/s²).
- From 0.26 s to 0.40 s he goes from 0 to 4.9 m/s (about 35 m/s²).
- The body limits of `movereal.js` are off for him with a dead ball: `player.js:102`, `realOn` needs `!dead`. The guard's braking limit, 6 m/s² (`realDecel`), is always on. Speeding up: man 38 (`accel`), guard 30 (`defAccel`), so that part is alike.

### Table 3. Other catches (open of all; seeds 931 to 942, first 32 s)
| catch | bot away | bot his side | bot straight | own away | own his side | own straight |
|---|---|---|---|---|---|---|
| top of the key, arriving | 14 of 16 | 12 of 14 | 0 of 14 | 2 of 14 (past 9) | 5 of 14 | 0 of 14 |
| top, running to and fro across | 9 of 13 | 7 of 13 | 2 of 13 | 3 of 13 | 3 of 13 | 3 of 13 |
| corner, arriving | 6 of 8 | 6 of 8 | 0 of 8 | 0 of 8 | 0 of 8 | 0 of 8 |
| wing, standing still (too few) | 2 of 3 | 2 of 3 | 0 of 3 | 0 of 3 | 1 of 3 | 0 of 3 |

### Table 4. A man half as quick to go (waits 0.5 s, not 0.25 s; bot)
| catch | away | to his side |
|---|---|---|
| wing (the check's) | 16 of 23 | 2 of 23 |
| top, arriving | 9 of 14 | 3 of 14 |
| top, across | 9 of 13 | 3 of 13 |
| corner | 4 of 8 | 3 of 8 |

Waits 0.75 s, wing, away: 17 of 23. Goes at 0.25 s without the sprint button, wing, away: 19 of 23.

**The script's own rule:** he bends round the guard only when the guard is nearer than 2.2 m and in front; else he goes straight. Widened to 4 m: bot away 21 of 24 (was 22), `freshEyes` 0 5 of 24 (was 6), both switches 0 4 of 23 (was 3).

## 3. One drive to each side, step by step
Seed 931, catch at 23.15 s, the same moment for all four. Every step: `python3 trace.py out/trace931.jsonl`.

The start: the guard is 2.9 m away, running at 3.9 m/s, the same way as the man and toward him. Up to 0.26 s the two ways he goes are the same.

| time | the man | bot's stick | own guarding |
|---|---|---|---|
| 0.01 | 3.9 m/s sideways, braking | sees him 0.19 s ago, still at 4.3 m/s. Aims 0.9 m sideways of what he sees (`lead`) and adds the man's speed (`u`). Wants (-3.3, 3.5): no plant | sees him 0.20 s ago. Aims at the seen place, no lead, no `u`. Wants (-3.6, 1.8): 46° off his run, so a plant of 0.20 s |
| 0.10 | stands still | 4.5 m/s, still speeding up | 3.1 m/s |
| 0.19 | stands | first sees "ball in his hands" | - |
| 0.27 | goes | comes out at 2.9 m/s, sideways 2.8 | comes out at 2.9, sideways 2.1 |
| 0.45 | 0.4 m on, 5.3 m/s | **1.46 m** in front of the catch spot, still coming out at **2.6 m/s** | 1.66 m, coming out at **1.8 m/s** |
| 0.46 | | first sees him move | sees him move at about 0.48 |
| 0.48 | | away: plant of 167°, 0.43 s, still moving at the man until 0.80. His side: plants of 43° and 59°, back to 1.1 m/s toward the rim at 0.90 | |
| 0.56 | | | plant of 48°, 0.21 s. Out-speed gone at 0.67 |
| 0.60 | 1.0 m on | 0.1 m ahead of him | 0.5 m ahead |
| 0.80 | 2.0 m on | 1.0 m behind | 0.4 m behind |

- Both guards sprint in with hips open (7.0 m/s allowed) and both plan their speed to the last moment: `v = sqrt(2 x 6 x way left)` (`bot.js:303`, `guardArrives`; `defender.js:391`, `want`).
- To the guard's side at 0.32 s the bot's place jumps from 1.28 m to 0.61 m in front of the man: a reach for the ball starts (`bot.js:1508`, `reachIn`; line 1554 makes the ball his place). After it he runs at half speed for 0.4 s (wanted speed drops from 7.0 to 3.5 at 0.85).
- In this one catch the own guard is passed as well, later and by less.

## 4. One thing changed at a time (bot, wing, seeds 931 to 946)

### Table 5. open (clear)
| change | away | to his side |
|---|---|---|
| as it is | 22 of 24 (20) | 19 of 23 (17) |
| own guarding | 13 of 33 (10), other seeds | 8 of 23 (8) |
| **How he comes** | | |
| speed planned for brakes of 3 m/s², not 6 | 7 of 23 (5) | 14 of 23 (14) |
| the same for 1.5 m/s² | 7 of 23 (6) | 4 of 23 (4) |
| no reach for the ball (`botSteal` 0) | 21 of 23 (20) | 19 of 23 (17) |
| brakes 3 **and** no reach | 3 of 23 (1) | 3 of 23 (3) |
| no extra room for a driver (`sag` 0) | 21 of 24 (20) | 19 of 23 (18) |
| **What he knows** | | |
| no reaction time | 12 of 23 (10) | 7 of 23 (3) |
| no guess where the man will be | 16 of 24 (14) | not run on these catches |
| knows at once that the man has it and stops | 16 of 24 (14) | 13 of 23 (12) |
| **His body** | | |
| no plants | 22 of 24 (19) | 19 of 23 (18) |
| no plants, brakes and turns at 50 m/s² | 2 of 23 (3) | 2 of 23 (1) |
| **The man's body** | | |
| stops as a body does (6 m/s²) | 8 of 24 (6) | not run on these catches |
| speeds up at 10 m/s², not 38 | 13 of 23 (5) | 4 of 23 (3) |
| both | 17 of 23 (15) | 2 of 23 (1) |
| both, own guarding | 3 of 23 (1) | not run |
| **The switches** | | |
| `freshEyes` 0 | 6 of 24 (5) | 3 of 23 (2) |
| `guardArrive` 0 | 21 of 23 (21) | 3 of 23 (1) |
| both 0 | 3 of 23 (4) | 14 of 23 (12) |

### Table 6. The guard's speed or place set by hand
No reaches for the ball, unless said.
| set by hand | away | to his side |
|---|---|---|
| speed taken away at 0.24 s, where he is (reaches on) | 18 of 23 | 19 of 23 |
| the same, no reaches | not run | 19 of 23 |
| speed taken away at 0.35 s, where he is | 21 of 23 | 20 of 23 |
| **speed taken away at 0.455 s, where he is** | **2 of 23** | **3 of 23** |
| on his place and still at 0.24 s | 2 of 23 | 2 of 23 |
| the same, reaches on | 17 of 23 | 3 of 23 |
| on his place at 0.24 s, coming out at 1 m/s | 2 of 23 | 2 of 23 |
| ... at 2 m/s | 3 of 23 | 2 of 23 |
| ... at 3 m/s | 8 of 23 | 2 of 23 |
| own guarding, on his place and still | 2 of 23 | 2 of 23 |
| own guarding, on his place, at 3 m/s | 9 of 23 | 5 of 23 |

Stopped at 0.24 or 0.35 s he sets off again and is back at 2.0 to 2.8 m/s by 0.5 s. Put on his place at 3 m/s he brakes at once and is at 1.6 m/s by 0.5 s.

### Table 7. How fast he comes out at 0.4 to 0.5 s, and how often he is passed
All runs of table 5 and 6 in which bodies, eyes and the man are as in the game; the same catches many times over.
| m/s away from the rim | away | to his side |
|---|---|---|
| under 0.5 | 21 of 73 | 20 of 72 |
| 0.5 to 1.5 | 7 of 47 | 4 of 50 |
| 1.5 to 2.5 | 44 of 71 | 53 of 70 |
| 2.5 to 3.5 | 56 of 56 | 49 of 56 |
| over 3.5 | 21 of 22 | 0 of 5 |

The variants are mixed here, so this table alone proves no cause.

### Table 8. New seeds, 951 to 966 (28 catches, about 8 different starts); open (clear)
| | away | to his side |
|---|---|---|
| as it is | 26 of 28 (25) | 26 of 28 (22) |
| no reach | 26 of 28 (25) | 27 of 28 (22) |
| no plants | 26 of 28 (24) | 26 of 28 (25) |
| brakes 3 | 6 of 27 (5) | 16 of 27 (15) |
| brakes 3 and no reach | 1 of 27 (0) | 1 of 27 (0) |
| on his place, still, no reach | 2 of 27 (0) | 1 of 27 (0) |
| own guarding | 8 of 27 (3) | 10 of 27 (9) |

Brakes 3 and no reach, man goes straight: 2 of 27 (0).

## 5. Real defenders
| what | number | source |
|---|---|---|
| Skilled students, one on one in a lane 2.4 m wide, no basket, up to 10 s | 36 of 71 drives got past (about half) | [Fujii 2015](https://doi.org/10.1371/journal.pone.0128571), PLoS ONE |
| The same, defender's feet light in the 0.4 s before his step | he held 68% (17 of 25) | same |
| The same, defender's feet loaded (over 120% of body weight on a foot) | he held 39% (18 of 46); p = 0.067, so not firm | same |
| Hardest stop from a 20 m sprint | 4.4 m/s² on average, 8.5 at the peak, 1.5 s, 6.9 m | [Harper 2022](https://doi.org/10.1007/s40279-022-01693-0), a review |
| 10 m of defensive slide with one turn, 140 players, most of them professionals | 2.67 s (fast group), 2.87 s (slow): 3.5 to 3.7 m/s on average | [Leidersdorf 2022](https://doi.org/10.3390/sports10110186) |

My sums from these: from 3.5 m/s a body needs 0.8 s and 1.4 m to stop at 4.4 m/s², or 0.6 s and 1.0 m at the game's 6.

Fujii I read in its own text. Harper and Leidersdorf came to me as an automatic summary of the page: check a number there before building on it. The paper's own table has 36 held and 37 past, its text 35 and 36. I found no study of close-outs that counts how often the man gets by. I could not check the DOIs at Crossref (blocked here).

## 6. Not checked
- Fouls on, 5v5, full court, other body builds, lower bot IQ, other guards than Red 1.
- The step-by-step trace is of one catch; tables 5 to 8 are what stands behind it.
- "Speed taken away" also clears a plant he is in; plants off changes nothing by itself (table 5).
- With "brakes 3" I did not look at what it costs elsewhere (open shots over a slower close-out).

## 7. To run it again
`GAME=<copy of main at 9e3b863> sh causes.sh far causes-far`, `near.sh`, `combos.sh far combos-far`, `others.sh`, `sweep.sh`, `last.sh`, in `work/09-researcher/`. In `combos.sh` the line "in place, reach, plant off" has reaches off, despite its name. `out/causes-near-firstcatch.jsonl` is an early run in which only first catches matched; it is not used here.
