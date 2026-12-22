# R6b: the slow step into every shot

1. You were right. Since the swarm build, @B1@ of jump shots off a run came to a dead stop first. Before it, 9% did.
2. The cause is neither of the two suspects. It is the change that starts a shot the moment you tilt the stick.
3. While his legs load for the jump, the game braked him about six times harder than any body can brake.
4. Now he only slows as much as his own legs can in that short moment, and carries the rest into the jump. @B2@ still stop dead.
5. The slow two steps into dunks and layups are a different thing. I found out why they happen, and changed nothing there.

**What to look for on court:** run sideways and shoot off the run. He should go up still drifting, without freezing first. Turn `shotLoadBody` to 0 and he stops dead before he jumps.

Branch `r6b-shot-load`, from `all2` (92d9021). Switch `shotLoadBody` (on, Realistic movement, only with `shotNoWait`).

## Cause of the dead stop: `shotNoWait`
`shotNoWait` starts the shot on the tilt, and the arm fix (R1) then loads the legs for 83 ms with the feet down (`shotLoadTime`). A man who is shooting on the floor is braked at `P.decel`, 50 m/s², an old number for letting go of the stick. 50 m/s² over 83 ms takes off 4 m/s.

Bot 2v2 games, seeds 31 to 34, jump shots by a man doing over 1.5 m/s 0.3 s before he left the floor (`node tools/felt-steps.js`):

| Build | Went up with under 0.3 m/s left |
|---|---:|
| `start` | 9% of 119 |
| `r1-shot-arm`, the build you played | 86% of 78 |
| the same, `turnRateOn` 0 | 86% |
| the same, `offOwnBody` 0 | 89% |
| the same, `defOwnBody` 0 | 86% |
| the same, **`shotNoWait` 0** | **5%** |
| `all2` | 92% of 76 |

## The change (`src/player.js`, `src/shooting.js`)
While the legs load he brakes at his own body's rate, the one he runs with (`defBrake`, 8.5 m/s² at quickness 75, Harper 2022, from P1). The limit on drift in the air is applied when he leaves the floor, as it always was, not at the tilt. No new number.

`node tools/felt-pullup.js`, a person's pad:

| He runs | Speed at the tilt | Just before the hop | Drift in the air before | after |
|---|---:|---:|---:|---:|
| toward, jog | 2.4 m/s | 1.8 | 0.00 | 1.67 |
| toward | 4.0 | 3.4 | 0.00 | 2.50 |
| away | 4.0 | 3.4 | 0.00 | 1.20 |
| sideways | 4.0 | 3.4 | 0.00 | 1.81 |
| sideways, sprint | 5.5 | 5.0 | 0.00 | 1.83 |

The drift limits are older than the swarm. At a sprint they still cut 5 m/s to 1.2 or 1.8 in one step at take-off. That was so on `start` too, and I left it.

## The two steps into dunks and layups: traced, not changed
- **Every** dunk and layup takes two full steps before the jump. You asked for that on 20 Dec (M147); it is in `start` too.
- **The swarm made them longer.** Half took over 0.50 s on `start`, 0.57 s on the build you played and 0.62 s on `all2`. Steps longer than 0.55 s: 35%, 73%, 96%. With `shotNoWait` 0 the 73% falls to 49%, because with it on bots wait to press a dunk later. There were also more of them: 20.5 dunks and layups a game on `start`, 34.8 on the build you played, 13.0 on `all2`.
- **Going through a chest costs nothing.** In those two steps the game sets his speed itself and ignores the man he runs into. Staged against a set defender (`node tools/felt-chest.js`), a strength of 25, 75 or 99 gives the same result: he covers 1.1 m instead of 2.4 m, then takes off at the full 2.8 m/s as if nobody had been there. That is your "through the chest, slow step, then up", open to every body. `start` does it too.
- In bot 2v2 games it was rare: of about 143 gathers on the build you played, 30 touched a defender and one was clearly held up.

I can't tell which of these you meant. I mended the one that a swarm switch causes on nearly every running jump shot. **The next one to mend would be the chest:** a body that is held up should lose take-off speed by weight and strength, so only strong bodies get up through contact. The rule was one fix a job, so I left it.

## Checked
- Switch off: `node tools/regression.js --node --set shotLoadBody=0` gives `all2`'s output byte for byte.
- `node tools/mocap/shot-live.js` (the drawn jump shot against the motion capture) passes.
- Counted, not watched: nobody has looked at these shots on screen.
- All three switches on together: 20 of the 22 `npm run check` tools I ran pass. `dunk-window-check` fails with the same output when the switches are off, and `gather-steps` fails on `all2` too, on the same foot slide.
