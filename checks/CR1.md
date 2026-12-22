Does not hold up as it stands (b86f981): the arm is mended and every check the builder names is true, but the leg load stops the shooter dead before he leaves the floor, so every right-stick jump shot off a run or a jog now goes straight up with no drift. `start` and `all` both keep 1.2 to 2.5 m/s. The report does not mention it.

# Check of R1, the shot arm (`r1-shot-arm` at b86f981, against `all` at edbacd9)

Checked 22 Dec 2026, 06:47 to 07:16 UTC. Counted and staged only; not watched.

## The fault: the run is braked to nothing in the leg load

`src/player.js:70` and `:93-94`: `shooting` is true as soon as a shot is pending, so the wanted speed is 0 (`const tx = shooting ? 0 : wx * top`). On the floor he brakes at 50 m/s2; in the air he does not. On `all` he is in the air the step he tilts. On `start` the 100 ms wait comes before the shot, so he runs on through it. On r1 the shot is pending while he is still on the floor (`src/shooting.js:107`, `hopIn`; `src/handling.js:301`), so he brakes for the whole load.

Speed after the tilt, a sprint at the rim, one physics step (8.3 ms) apart: 2.50 (the drift cap), 2.08, 1.67, 1.25, 0.83, 0.42, 0, then 0 until the hop at 92 ms.

| Staged shot, green release | start: drift at take-off | all | r1 |
|---|---|---|---|
| Sprint at the rim (6.2 m/s) | 2.5 m/s | 2.5 | 0 |
| Sprint sideways | 1.8 | 1.8 | 0 |
| Jog sideways (4.0 m/s) | 1.8 | 1.8 | 0 |
| Sprint away (a fadeaway) | 1.2 | 1.2 | 0 |

The drift caps (`driftToward`, `driftSide`, `driftAway`) never reach these shots any more. With `shotLoadTime` 0.02 a sprint keeps 1.25 m/s, so the slider sets how much of the run is lost. A shot off the catch or started in the air has no load and keeps its drift, so the two kinds now differ.

It is in the bot games too. 2v2, seeds 51 and 52, shots let go with 0.5 m/s of drift or more: `all` 56 of 153, r1 19 of 147. Mean drift 0.54 m/s on `all`; 0.08 and 0.25 on r1.

The STATUS line says the shooter goes up 83 ms after the tilt "as with the old wait". That is true of the timing, not of the body. CJ played this build; the dead stop before each shot is a suspect for "the slow step into every shot" (round 3, job 6b). I did not test that link.

## 1. The diff

- No dice, no rule that differs for bots and people, no check or limit changed (no file in `tools/` is touched).
- 0.083 s is in the recording: `src/shotref.js` marks dip 3.0333, off 3.1167, so 0.0834 s. But dip to take-off is the legs pushing UP. The game uses it as the time the hips sink (`src/anim.js`, shotLoad to 0.12 H), then draws the rise after take-off. The number is sourced; what it is used for is a choice, and is not said to be one.
- `shotLoadTime` is a second slider under `shotNoWait`, not a switch of its own; 0 turns it off.

## 2. Switches off

- All ten switches off: "Headless sim: same as baseline: behaviour unchanged." The baseline file is the same as `start`'s.
- `shotLoadTime=0`: printed output identical to `all` (62 lines, byte for byte).

## 3. The two checks, three runs each

| | r1 | all |
|---|---|---|
| shot-live.js | passed 3 of 3 | failed 3 of 3 (5 failures) |
| traj-check.js --gait classic | passed 3 of 3 | failed 3 of 3 |

The verdict never changed. r1's output was identical each time. traj-check's on `all` was not quite: 7 failures in one run, 6 in another, times 0.01 s apart, so that tool is not fully repeatable.

These checks look at the drawn arm. They do not look at take-off speed, so they could not catch the fault above.

## 4. Edge cases (headless, 28 staged cases on each of r1, all and start)

- Nothing got stuck. No jump shot in the normal stick mode was let go from the floor on r1. (Split mode is a set shot from the floor by design, the same on all three.)
- Poke in the load: ball loose, no hop, shot gone. Pass in the load: a chest pass from the floor, no hop. Pass with nobody there: the shot goes on. A 1.5 m/s push in the load: he hops and still releases.
- Green for a person is unchanged: hold 480 ms from the tilt, 82%, GREEN, on r1, all and start, held or dribbling. Ball leaves the hand at 492 ms on all three.
- A tap cannot let go before the hop. The meter runs through the load, so the shortest shot reads 29% (0.18 s) against 15% (0.09 s) on `all`. Off a run the ball leaves at 175 ms against 92 ms. Early on both.
- Cross in the load gives the Cross jump instead of the hop: 1.10 m against 1.06 m, so no gain worth having.
- Already in the air: no load, same as `all`.
- Bots go through the same path (applyControl, then requestShot). A shot off the catch has no load for either.

## 5. Counts

Not finished. The machine was overloaded. I ran 3 games at a time instead of the script's 8, to stay under the 4-process limit. The `all` baseline in /tmp/ck0 never appeared, so I played `all` on 2v2 seeds 51 and 52 myself.

| 2v2, seeds 51 and 52 | all | r1 |
|---|---|---|
| Possessions | 230 | 206 |
| Shots, made | 219, 55% | 213, 44% |
| Threes, made | 147, 46% | 137, 39% |
| Points per 100 possessions | 135 | 116 |
| Passes per possession | 0.33 | 0.38 |

Two games each, so can't tell: 19 points per 100 is about the size of the luck. It does not support the STATUS line that shots go up.

5v5 on r1 only, nothing to compare with: seed 51 49-44, 60 shots, 73% in, 16.9 steals per 100 trips; seed 52 58-64, 66 shots, 77% in, 20.7 steals.

## Not checked

- 5v5 against `all`; seeds 53 to 58 in either setting.
- How it looks or feels: nothing watched. Online play (a guest's shot during the load). A real foul in the load (I pushed him; I did not stage a whistle).
- Any mend. The place to look is the braking while `hopIn` is running.
