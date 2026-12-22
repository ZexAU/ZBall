# R6b: the slow step into every shot

1. You were right. On the build you played, 86% of jump shots off a run came to a dead stop first. Before the swarm it was 9%.
2. Neither suspect causes it. It comes from the change that starts a shot the moment you tilt the stick.
3. The newest combined build already mends it: now 3% stop dead. I built a fix too, and dropped it because it is no longer needed.
4. One thing is left: a man at full speed still drops to a slow drift in an instant when he starts his shot.
5. The slow two steps into dunks and layups are a different thing. I found out why they happen, and changed nothing there.

**What to look for on court:** run sideways and shoot off the run. He should go up drifting, without freezing first. There is no new switch for this part.

Final counts are on `all2` at 5602e23. This part ends with its cause.

## How often: jump shots off a run that stop dead
Bot 2v2 half court, seeds 31 to 34, four games a row. Counted: jump shots by a man doing over 1.5 m/s 0.3 s before he left the floor. "Dead" is under 0.3 m/s in the air (`node tools/felt-steps.js`).

| Build | Stopped dead |
|---|---:|
| `start` | 9% of 119 |
| `r1-shot-arm`, **the build you played** | **86% of 78** |
| the same, `turnRateOn` 0 | 86% |
| the same, `offOwnBody` 0 | 89% |
| the same, `defOwnBody` 0 | 86% |
| the same, `shotNoWait` 0 | 5% |
| `all2` before its mend (92d9021) | 92% of 76 |
| **`all2` now (5602e23)** | **3% of 68** |
| the same, `turnRateOn` 0 | 3% of 90 |
| the same, `offOwnBody` 0 | 8% of 91 |

So turning either suspect off does not bring the number down, on either build.

## Cause: `shotNoWait`
It starts the shot on the tilt. The arm fix (R1) then loads the legs for 83 ms with the feet down (`shotLoadTime`). A man shooting on the floor was braked at `P.decel`, 50 m/s², which takes off 4 m/s in that time. `all2` mended it in db4e903: he keeps his drift while the legs load.

**What is left.** The drift limit is now applied at the tilt, in one step. Staged with a person's pad (`node tools/felt-pullup.js`), 5.5 m/s becomes 1.8 sideways or 1.2 away; 4.0 toward the basket becomes 2.5. In the bot games above the middle case went from 3.5 to 1.5 m/s. That limit is older than the swarm (`start` applies it as he leaves the floor), so I left it.

**The fix I dropped** is on `r6b-shot-load` (switch `shotLoadBody`): he brakes at his own body's rate while the legs load. It is not for merging. It worked for the dead stop, but on the older `all2` shooters then got far more of their own long misses back in 2v2 (87 against 51 over 32 games, see `checks/R6.md`). **I did not check whether the mend in `all2` has that side effect too.** It also sends shooters up still moving, so it is worth a look.

## The two steps into dunks and layups: traced, not changed
- **Every** dunk and layup takes two full steps before the jump. You asked for that on 20 Dec (M147); it is in `start` too.
- **The swarm made them longer.** The middle one took 0.50 s on `start`, 0.57 s on the build you played and 0.62 s on `all2` now. Steps longer than 0.55 s: 35%, 73%, 86%.
- On the build you played, `shotNoWait` 0 cuts the 73% to 49%, because with it on, bots press a dunk later. On `all2` now, neither suspect moves the middle time (0.62 s with `turnRateOn` 0, 0.61 s with `offOwnBody` 0). With `offOwnBody` 0, 75% are longer than 0.55 s, but that is only 55 shots.
- There were more of them on your build: 20.5 a game on `start`, 34.8 on yours, 14.8 on `all2` now.
- **Going through a chest costs nothing.** In those two steps the game sets his speed itself and ignores the man he runs into. Staged against a set defender (`node tools/felt-chest.js`), a strength of 25, 75 or 99 gives the same result: he covers 1.1 m instead of 2.4 m, then takes off at the full 2.8 m/s as if nobody had been there. That is your "through the chest, slow step then up", open to every body. `start` does it too.
- In bot 2v2 games it was rare: of about 143 gathers on the build you played, 30 touched a defender and one was clearly held up.

I can't tell which of these you meant. The dead stop fits "every shot" best. **If you still see it on dunks and layups, the next one to mend is the chest:** a body that is held up should lose take-off speed by weight and strength, so only strong bodies get up through contact.

Counted, not watched: nobody has looked at any of this on screen.
