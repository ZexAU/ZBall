# Foot skate: where the feet slide and why

Diagnosis for CJ's report (15 Dec): "players seem to slide around a lot ... a new gather step when they go to dunk, where they hold the ball but kinda just slide for a little." Task T18 in `mediator/TASKS-archive.md`, issue #271.
**No game code, animation or tuning changed.** The PR adds measurement tools (`tools/footskate.js`, `tools/footskate/`) and this report.

## 1. The short answer

- **Every planted foot in the game slides, all the time, not only in the gather.** The gait in play is the "classic" gait (`AP.animClassic`, forced true, `src/anim.js:40,47`). It draws each foot relative to the hips and never ties a foot to the floor. In stance a foot is swept back by a fixed amount, and that amount is capped well below what the body travels while the foot is down. A jog at 4 m/s has its planted foot gliding forward at about 2 m/s, a sprint at 6 m/s about 2.4 m/s. Motion capture of real running: a planted foot moves 3 to 5 cm in a whole stance. The game: 36 to 69 cm.
- **The gather has no foot logic of its own.** `stepFinishGather` (`src/finishing.js:58`) slows the body to 70% of its speed and sinks the hips; the animation reads only that sink (`src/anim.js:203-204`). The feet keep running the classic gait while the body glides in, so what CJ sees is the run cycle's foot-slide with the ball held. The last foot comes down 5 to 8 frames before take-off, still gliding at 2.3 m/s, and the body leaves the floor from it with no plant.
- The cause is one thing, the gait, not many. The scripted checks of starts, stops, cuts and slides show the same skate plus extra effects on top (section 5).

## 2. How it was measured

`node tools/footskate.js` plays scripted scenarios in the real page at 60 Hz (the animation viewer's pad for you, the game's own bot for the defender), plus two watched bot games (1v1 and 2v2, 150 s each, all four figures). Every frame it reads the **drawn** joints (the ones `skelDraw` puts on screen) for every figure. `tools/footskate/lib.js` defines the metric:

- A foot is **in contact** while its toe (ball of the foot) is within 2% of height (3.8 cm at 1.9 m) of that foot's floor level.
- A **stance** is an unbroken contact of at least 0.1 s, less 2 frames at touch-down and lift-off (a rolling foot is not a skate). A restart or teleport cuts a stance.
- **Net skate** = straight-line distance the planted foot moved from landing to leaving. **Path** = distance it travelled. Both in cm for a 1.9 m body (shares of height x 190).
- Builds: 1.65, 1.90 and 2.25 m; sprint speeds 6.0 and 7.9 m/s (gather: also 7.0), jog = 4.5/7 of sprint, as the speed rating sets them (`src/ratings.js`).

**Real motion**, same rule, `node tools/footskate/mocap.js DIR` on CMU motion capture (the project's source, `docs/mocap-pipeline.md`; same BVH reader). Clips: subject 09 run, 16 run and jog, 07 and 16_15 walk.

| Clip | Body speed (m/s at 1.9 m) | Stances | Net skate median (cm) | max |
|---|---|---|---|---|
| 09_01, 09_02, 09_11 (run) | 3.8 | 3, 2, 3 | 4.7, 5.2, 2.8 | 5.2 |
| 16_35, 16_45, 16_55 (jog / run) | 3.1, 4.4, 3.3 | 3, 3, 5 | 4.9, 4.2, 1.2 | 6.7 |
| 16_08 (run, jog) | 1.8 to 4.0 | 2 | 3.5 | 3.5 |
| 07_05, 16_15 (walk) | 1.1, 1.2 | 4, 7 | 7.4, 9.5 | 14.1 |
| 07_01 (walk, includes the start) | 1.6 | 5 | 5.1 | 67 |

So a real planted foot moves **about 3 to 5 cm in a run and 7 to 10 cm in a walk** by this rule (the foot rolls heel to toe, and the capture floor is noisy). That is the floor the game is judged against.

Limits of the reference: the capture subjects are not basketball players on a layup. The accessible basketball clips (subject 124) are dribbling, shooting and standing jumps; none has a layup or dunk approach, so the gather has no capture of its own. For the gather the comparison is a planted foot does not move (the run numbers above) plus the sourced figures already in `data/reference/dunk-approach.json` (approach 3.8 m/s, pelvis lowers 5 to 12 cm, last two steps about 0.4 s). Standing finishes (no approach) could not be provoked in play with a flick or R2 from a standstill (no gather starts), so only running gathers are measured.

## 3. Results: skate distance per planted step, per situation

### Table 1: scripted situations, all builds and speeds pooled

| Situation | Stances | Net skate median (cm) | p90 | max | Path median | Body moved over the stance (cm, median) | Body speed (m/s, median) |
|---|---|---|---|---|---|---|---|
| Walk, cruising | 19 | 45.3 | 47.2 | 48.1 | 45.9 | 100.5 | 1.4 |
| Walk, first steps from standing | 12 | 19.8 | 74.9 | 75.9 | 24.9 | 43.0 | 0.5 |
| Walk, stopping | 12 | 24.7 | 55.6 | 60.1 | 33.7 | 36.5 | 0.3 |
| Jog, cruising | 33 | 57.5 | 69.3 | 72.9 | 57.5 | 109.4 | 4.6 |
| Jog, first steps from standing | 16 | 42.5 | 92.8 | 104.9 | 43.4 | 63.1 | 0.7 |
| Jog, stopping | 12 | 25.6 | 87.3 | 113.5 | 29.1 | 8.9 | 0.2 |
| Sprint, cruising | 18 | 36.3 | 40.8 | 40.8 | 36.3 | 80.0 | 5.4 |
| Sprint, first steps from standing | 16 | 31.0 | 52.3 | 90.7 | 31.0 | 41.5 | 0.4 |
| Sprint, stopping | 12 | 24.2 | 56.9 | 63.1 | 30.0 | 5.0 | 0.2 |
| Sprint, 90 degree cut | 16 | 49.3 | 79.3 | 84.2 | 49.6 | 81.5 | 5.2 |
| Sprint, full reversal | 17 | 37.4 | 80.1 | 121.3 | 41.8 | 80.0 | 5.2 |
| Sprint, stop after the cuts | 12 | 22.1 | 57.4 | 75.6 | 28.0 | 1.8 | 0.2 |
| Jog, full reversal | 24 | 53.5 | 79.2 | 105.2 | 64.4 | 99.0 | 3.5 |
| Jog, stop after the reversal | 12 | 13.6 | 60.8 | 71.0 | 29.1 | 1.5 | 0.2 |
| Guarded handler sliding (square stance) | 12 | 35.0 | 81.6 | 91.7 | 44.5 | 48.6 | 1.6 |
| Guarded handler, slide reversals | 40 | 25.3 | 56.7 | 82.0 | 39.1 | 39.5 | 1.9 |
| Defender sliding with the handler | 18 | 58.3 | 94.3 | 183.2 | 90.1 | 69.6 | 1.9 |
| Defender, slide reversals | 47 | 32.1 | 88.5 | 168.0 | 58.2 | 20.0 | 1.1 |

### Table 2: the gather (dunk and layup finishes, whole stances that touch the gather window, ball handler only; the stance may start before the gather does, so Table 3 is the in-window number)

| Situation | Stances | Net skate median (cm) | p90 | max | Path median | Body moved over the stance (cm, median) | Body speed (m/s, median) |
|---|---|---|---|---|---|---|---|
| Dunk, sprint drive: gather | 8 | 51.0 | 54.7 | 67.8 | 51.0 | 92.9 | 5.5 |
| Dunk, sprint drive at an angle: gather | 9 | 37.8 | 48.8 | 56.9 | 37.8 | 70.9 | 5.1 |
| Layup, jog drive: gather | 9 | 61.3 | 81.6 | 82.7 | 61.3 | 100.6 | 3.6 |
| Layup, sprint drive: gather | 8 | 40.1 | 54.6 | 61.9 | 40.1 | 73.2 | 5.7 |
| Layup, jog drive at an angle: gather | 9 | 37.5 | 55.9 | 57.2 | 37.5 | 64.9 | 3.5 |

### Table 3: the gather window as a whole, per example (the 7.0 m/s rows; all 45 are in `tools/footskate/last-run.json`)

| Scenario | Build (m) | Sprint speed | Gather (ms) | Body moved in it (cm) | Body speed start to end (m/s) | Planted-foot slide, both feet (cm) | Share of gather frames with a planted foot sliding over 0.5 m/s |
|---|---|---|---|---|---|---|---|
| dunk-sprint | 1.65 | 7 | 400 | 207 | 6.3 to 4.6 | 75 | 63% |
| dunk-sprint | 1.9 | 7 | 400 | 207 | 6.3 to 4.6 | 56 | 50% |
| dunk-sprint | 2.25 | 7 | 400 | 207 | 6.3 to 4.6 | 43 | 50% |
| layup-jog | 1.65 | 7 | 333 | 111 | 4.0 to 3.0 | 85 | 100% |
| layup-jog | 1.9 | 7 | 333 | 111 | 4.0 to 3.0 | 76 | 100% |
| layup-jog | 2.25 | 7 | 333 | 111 | 4.0 to 3.0 | 49 | 85% |
| layup-sprint | 1.65 | 7 | 400 | 207 | 6.3 to 4.6 | 53 | 46% |
| layup-sprint | 1.9 | 7 | 400 | 207 | 6.3 to 4.6 | 54 | 54% |
| layup-sprint | 2.25 | 7 | 400 | 207 | 6.3 to 4.6 | 59 | 63% |
| dunk-angle | 1.65 | 7 | 400 | 207 | 6.3 to 4.6 | 73 | 63% |
| dunk-angle | 1.9 | 7 | 400 | 207 | 6.3 to 4.6 | 58 | 54% |
| dunk-angle | 2.25 | 7 | 400 | 207 | 6.3 to 4.6 | 62 | 63% |
| layup-angle | 1.65 | 7 | 333 | 111 | 4.0 to 3.0 | 71 | 90% |
| layup-angle | 1.9 | 7 | 333 | 111 | 4.0 to 3.0 | 59 | 85% |
| layup-angle | 2.25 | 7 | 333 | 111 | 4.0 to 3.0 | 61 | 100% |

All 45 gathers: planted-foot slide median 59 cm (min 40, max 85); share of frames with a planted foot sliding, median 67%.

### Table 4: by build and speed rating, steady running (net skate per stance, cm for a 1.9 m body; foot speed over the floor in m/s next to the closed-form model)

| Situation | Build (m) | Sprint speed | Stances | Net skate median (cm) | Measured foot speed while planted (m/s) | Model foot speed (m/s) | Body speed (m/s) |
|---|---|---|---|---|---|---|---|
| Jog cruise | 1.65 | 6 | 6 | 64.3 | 1.97 | 1.96 | 3.47 |
| Jog cruise | 1.65 | 7.9 | 6 | 50.1 | 2.38 | 2.35 | 4.57 |
| Jog cruise | 1.9 | 6 | 5 | 65.7 | 1.97 | 1.96 | 3.47 |
| Jog cruise | 1.9 | 7.9 | 6 | 51.4 | 2.37 | 2.35 | 4.57 |
| Jog cruise | 2.25 | 6 | 5 | 69.3 | 1.97 | 1.96 | 3.47 |
| Jog cruise | 2.25 | 7.9 | 5 | 57.2 | 2.39 | 2.35 | 4.57 |
| Sprint cruise | 1.65 | 6 | 5 | 32.5 | 2.41 | 2.39 | 5.40 |
| Sprint cruise | 1.9 | 6 | 5 | 36.3 | 2.42 | 2.39 | 5.40 |
| Sprint cruise | 1.9 | 7.9 | 1 | 32.2 | 3.22 | 3.19 | 7.11 |
| Sprint cruise | 2.25 | 6 | 3 | 40.8 | 2.41 | 2.39 | 5.40 |
| Sprint cruise | 2.25 | 7.9 | 4 | 36.3 | 3.23 | 3.19 | 7.11 |
| Walk cruise | 1.65 | 6 | 3 | 46.2 | 0.51 | 0.42 | 1.22 |
| Walk cruise | 1.65 | 7.9 | 4 | 43.7 | 0.61 | 0.56 | 1.37 |
| Walk cruise | 1.9 | 6 | 3 | 39.8 | 0.44 | 0.21 | 1.04 |
| Walk cruise | 1.9 | 7.9 | 4 | 45.5 | 0.62 | 0.45 | 1.37 |
| Walk cruise | 2.25 | 6 | 2 | 41.9 | 0.46 | 0.05 | 1.04 |
| Walk cruise | 2.25 | 7.9 | 3 | 47.3 | 0.63 | 0.28 | 1.37 |

### Table 5: watched bot games (the game's own bots, one 150 s game each for 1v1 and 2v2, every figure, every gait the animation named)

| Gait the animation named | Stances | Net skate median (cm) | p90 | max | Path median | Body moved (cm) | Body speed (m/s) |
|---|---|---|---|---|---|---|---|
| walk | 246 | 52.1 | 97.9 | 180.5 | 92.5 | 67.2 | 1.5 |
| jog | 359 | 63.2 | 107.9 | 260.5 | 76.7 | 103.6 | 3.2 |
| sprint | 256 | 39.9 | 81.9 | 174.3 | 42.1 | 82.5 | 5.2 |
| slide | 46 | 40.3 | 97.7 | 151.8 | 83.2 | 67.1 | 1.9 |
| crossover | 81 | 66.9 | 96.8 | 136.4 | 87.0 | 86.4 | 1.7 |
| backpedal | 73 | 58.0 | 105.5 | 145.0 | 79.8 | 84.7 | 1.5 |
| plant | 161 | 61.4 | 130.6 | 218.2 | 102.2 | 76.8 | 2.4 |
| pivot | 7 | 6.0 | 11.0 | 16.0 | 8.1 | 12.9 | 0.6 |
| land | 50 | 50.9 | 98.8 | 181.2 | 78.0 | 55.0 | 1.8 |
| idle | 319 | 26.6 | 86.0 | 146.5 | 45.5 | 4.0 | 0.1 |
| while the ball handler is in the gather | 9 | 45.5 | 96.2 | 108.1 | 46.4 | 86.6 | 5.2 |


How to read it: "body moved over the stance" is how far the hips travelled while that foot was down; a foot that stayed planted would be 0 net. Real running above: 3 to 5 cm. The stop rows are the clearest: the body moved 2 to 9 cm and the foot still slid 14 to 26 cm under it.

Direction changes (cuts and reversals) are not much worse at the median than straight running (37 to 53 cm against 36 to 57), but the tail is longer (p90 about 80 cm against 41 to 69 straight, max 121 cm): see 5.4.

## 4. The gather, frame by frame

Four live examples, each a contact sheet (fixed viewer camera for the dunks, a following camera for the layups; **a ring is left on the floor where each foot first came down, a foot that is sliding walks out of its ring**; each tile says whether each foot is down and how fast it moves over the floor) and a per-frame CSV (frame relative to the gather start, phase, `u` (gather progress), body speed, pelvis height, each toe's height, whether down, speed over the floor):

| Example | Sheet | Frames |
|---|---|---|
| Dunk, sprint drive, 1.90 m, speed 7.0 | `docs/research/foot-skate/gather-dunk-sprint-1.90m.png` | `...csv` |
| Layup, jog drive, 1.65 m, speed 6.0 | `docs/research/foot-skate/gather-layup-jog-1.65m.png` | `...csv` |
| Dunk, sprint at an angle, 2.25 m, speed 7.0 | `docs/research/foot-skate/gather-dunk-angle-2.25m.png` | `...csv` |
| Layup, sprint drive, 1.90 m, speed 7.9 | `docs/research/foot-skate/gather-layup-sprint-1.90m.png` | `...csv` |

Dunk, sprint, 1.90 m (every second frame from the CSV; frame 0 is the gather start; "down" = toe on the floor; foot speeds in m/s over the floor):

| Frame | Phase | Body | Left foot | Right foot | Pelvis (m) |
|---|---|---|---|---|---|
| -12 | run | 6.3 | down, **2.55** | swinging 8.0 | 0.93 |
| -4 | run | 6.3 | swinging | swinging | 0.97 |
| 0 | gather starts | 6.3 | swinging 8.0 | down, **2.53** | 0.92 |
| 4 | gather u 0.19 | 6.2 | swinging | down, **2.56** | 0.88 |
| 8 | gather u 0.35 | 5.9 | swinging | lifting | 0.92 |
| 12 | gather u 0.52 | 5.4 | swinging | swinging | 0.95 |
| 16 | gather u 0.69 | 5.0 | swinging, landing | swinging | 0.91 |
| 18 | gather u 0.77 | 4.8 | down, **3.5** | swinging | 0.88 |
| 20 | gather u 0.85 | 4.6 | down, **2.3** | swinging | 0.85 |
| 22 | gather u 0.94 | 4.5 | down, **2.4** | swinging | 0.82 |
| 24 | take-off | 4.4 | down, **6.3** (leaves) | swinging | 0.88 |

What the frames show in all four examples:

1. During the gather one foot is on the floor at a time, gliding at 2.3 to 2.6 m/s while the body moves 4.4 to 6.3 m/s (sprint) or 1.7 to 2.0 m/s against 2.5 to 4.0 (jog layup). Planted-foot slide per gather, both feet added: **median 59 cm (40 to 85) over all 45 gathers**, and a foot is sliding in a median 67% of the frames (jog layups 85 to 100%).
2. The gather is 333 ms (jog) or 400 ms (sprint) long and the body covers 0.9 to 2.3 m in it. The hips sink 10 to 12 cm (the game's own log line; the reference is 5 to 12 cm) but nothing stops the feet.
3. There is no penultimate step and no plant. The foot that is down at take-off landed 5 to 8 frames earlier and is still moving at 1.7 to 2.4 m/s when the body leaves the floor. Both feet are never planted together before the jump in the sprint cases; in some jog layups both feet are down and sliding together for 2 frames.
4. `data/reference/dunk-approach.json` says the penultimate stride "is drawn 1.15 times the normal stride (src/anim.js gPen)". There is no `gPen` in the code (`grep gPen src` is empty), and the movement docs claim "Feet never skate because the phase only moves when the body moves" (`docs/movement-animation.md`, the short version, line 31). Both are stale; the measured skate is the evidence.

## 5. Cause per situation (code lines are `src/anim.js` unless named)

The closed-form model in `tools/footskate/model.js` takes the classic gait formulas and predicts the planted foot's speed over the floor. It matches the measurement (Table 4): jog 1.97 against 1.96 m/s at 3.5 body speed, 2.38 against 2.35 at 4.6, sprint 2.41 against 2.39 and 3.22 against 3.19, for all three builds. For walking it underestimates (0.44 to 0.63 measured against 0.05 to 0.56), because at walking speed the eased velocity and `k` (line 154) are still ramping. If the cause were something else those would not agree to 0.03 m/s.

### 5.1 Straight running, walking, jogging, sprinting: ROOT CAUSE

Lines 205 to 208 and 275 to 283. In the classic gait each foot is drawn at `along = A (1 - 2t)` from ahead of the hips to behind them over its stance (line 279), so relative to the hips it sweeps back `2A` while it is down. The body moves `speed x stance time` over the same time. Zero skate needs `A = stepLen x duty` (the table's "needed A": 0.4 to 0.7 m). The code caps it: `A = min(stepLen x duty, 0.15 H) x k` (line 275), 0.285 m at 1.9 m, and scales it by `k` (line 154, below walking speed it is smaller still). The cap is about half of what is needed for any jog or sprint. The leftover is the skate: foot speed over the floor = speed minus `2 A rate / duty`. Cadence in the classic gait (line 208) is `sp dt / (2 stepLen)`: pure distance, no minimum (the minimum-cadence and finish-the-step code at lines 209 to 211 belongs to the shelved gait and does not run). The doc table of step lengths and ground contact (`docs/movement-animation.md` 1.4) already asks for 1.45 m steps with 0.38 contact at 4.5 m/s, which needs 1.1 m of sweep per stance. The code allows 0.57 m. Result: about 55% of body speed at a jog, 40% at a sprint, whatever the build or speed rating (Table 4). Scaling with height: a taller body slides further per stance (longer steps), the share is the same.

This is the root cause for CJ's feeling "players slide around a lot": there is no contact constraint in the gait in play. The world-planted gait (lines 217 to 250, PR 215) does have one but is shelved (`AP.animClassic = true`, forced at line 47); it also has the `0.27 H` drag clamp (`r > lim`), so reviving it as is would still drag the foot once the body outruns the leg.

### 5.2 The gather: SYMPTOM of 5.1, plus a missing authored step

`stepFinishGather` (`src/finishing.js:58-69`) sets `pl.vx/vz = vx0 x brake` (lines 63 to 64; brake goes to 0.7 over the gather, so the body keeps 70% of its speed), `animDrive` passes the gather's progress `u` (`src/anim.js:90`) and the animation uses it for the hip sink only (lines 203 to 204, 347). No foot is told about the gather. The stride wheel (line 208) cycles at the body's speed, so the feet do the running cycle, with 5.1's skate, for 0.33 to 0.4 s, and the cycle is not aligned to the take-off, so the foot that happens to be down at take-off is the one that had just landed (frame 18 to 24 in the example). The gather is short (0.22 to 0.42 s, `finGatherStand/Run`) against a 0.6 to 0.7 s stride cycle at those speeds, so it is not even one full stride, let alone two authored steps. Fixing the gait (5.1) fixes the glide; the plant and the penultimate step still need to be authored on top (they are not there, section 4 item 4). The physics braking is not the problem: it brakes the body, and nothing drives the steps from it.

### 5.3 Starts and stops: same gait, the stop skate is measured but its mechanism is not isolated

The stance foot still sweeps while the body has almost stopped (Table 1: stopping from a jog the body moves 9 cm in the stance and the foot slides 26; `idle` gait in bot games, Table 5: body 4 cm, foot 27 cm; starts: body 41 to 63 cm, foot 31 to 43). In the classic gait the wheel is distance driven (line 208), so it cannot keep running on its own. The likely sources, not separated by this diagnosis: the eased speed `S.vx/S.vz` (damp 18, line 151) lags the physics, which brakes at 50 m/s2 in a few frames, so the wheel and `A x k` (`k` fades only below 0.7 m/s, line 154) keep sweeping for the lag; and a first step from standing has no push-off. A cheap follow-up measurement (log the eased speed against body speed through a stop) would settle it. The physics accelerates at 38 m/s2 and stops at 50 (`accel`, `brake` in `src/tuning.js`; real measured peaks about 9.7, `docs/stance-and-movement.md` 1.2), so a stride cannot follow it, but that is not the cause of the base skate (5.1).

### 5.4 Direction changes: SYMPTOM, the same gait with its heading flipped

`dirx/dirz` (line 156) are the eased velocity (damp 18, line 151); the foot's `along` is placed on that direction (line 281). A cut turns the direction in a few frames and every planted foot's sweep rotates with it, so the foot jumps sideways under the body. Plants and cuts have a world-locked foot (`S.plant`, lines 253 to 267, 284) but it only starts when the sim sets `plantT` and speed is above 0.8, and it ends 0.06 to 0.45 s later with inertialization (line 330 on) which moves the foot relative to the body. In data: p90 about 80 cm against 41 to 69 straight, max 121 cm.

### 5.5 Defensive slides: ROOT CAUSE is the same cap, lower

Slides use the same formulas with `slide` set: `A` is capped at `0.11 H` (line 275), step length is shortened 45% and duty is 0.5. The cap is again lower than `stepLen x duty`. Defenders slide a median 58 cm per stance against 70 cm of body travel (Table 1), handlers 35 against 49. Slide reversals bring in the plant mechanism (`reversal`, line 257) and still show 25 to 32 cm.

### 5.6 Watched bot games

Table 5: every named gait skates, jog 63 cm, walk 52, crossover 67, backpedal 58, sprint 40, `plant` (a plant in progress) 61. Only `pivot` is near real (6 cm): that is the one place the gait is world-locked (`pvOn`, line 285 on, `src/pivot.js`). It shows what the fix looks like.

## 6. Proposed fixes (none implemented; each says what changes in feel)

1. **Plant the stance foot in the world in the gait in play (root fix for 5.1, 5.3, 5.5).** Keep the classic gait's arm swing and cadence code, but draw the legs the way the pivot already does (the stance foot's world position is stored and the leg goes there). Step length and cadence must then be chosen so one stance's ground coverage is within what a leg can reach: `stepLen x duty` no more than about 0.55 H of hip travel with the foot down, which means shorter steps and a higher cadence at the same speed. *Feel:* the feet stop gliding and read as steps; at a jog the legs turn over faster than today (by how much is for the build to decide, from the reach limit), arms unchanged, stops and starts become real steps. Cost: the leg reach clamp (lines 348 to 372) will bite more, so check hip bob.
2. **Stop the feet with the body (5.3).** With fix 1 a stance foot is world-locked, so it cannot slide under a stopped body whatever the eased speed does; take the first step of a start as a push-off (the shelved `S.fw` start code, line 220 on). *Feel:* no more moonwalking when you stop; a visible first step.
3. **Gather: author the last two steps (5.2).** Give `stepFinishGather` a way to drive the feet: a penultimate step (the longer one) landing at a computed spot, then a plant foot locked in the world (the `S.plant` mechanism already does this for cuts) while the hips sink and the body brakes over it, then the take-off from that foot. The gather duration and distance (`finishGatherDur`, `finishGatherTravel`) and the take-off stay as they are. *Feel:* the dunk and layup have a visible plant before the jump instead of a glide; the run-up looks the same until the last half second. Needs fix 1 first or the planted foot fights the gait.
4. **Direction changes (5.4):** with fix 1 a stance foot never moves until lifted, so a cut is made of steps. The plant mechanism's trigger (`plantT`) then only decides which foot takes the cut. *Feel:* cuts have a visible plant foot every time, not only when the sim flags a plant.
5. **Not a fix: lowering the physics acceleration** (38 and 50 m/s2). It would make starts and stops easier to follow but changes how the game plays and is CJ's call (`docs/DECISIONS.md`); the diagnosis shows it is not the cause of the base skate.
6. **Docs to correct when a fix lands:** the stale "Feet never skate" claim and the `gPen` note.

## 7. What CJ should expect to see

Nothing changes in the game. When fix 1 and 3 are built: planted feet stay put, and a dunk or layup has a plant before the jump. His games decide whether that reads right.

## 8. Re-running it

```
npm run check:footskate          # the full battery (about 30 s), writes tools/footskate/last-run.json
node tools/footskate/report.js   # the tables above
node tools/footskate/model.js    # the closed-form check
node tools/footskate/mocap.js DIR   # the same metric on CMU BVH files (see tools/mocap/fetch.sh)
npm run sheet:footskate          # the gather contact sheets and CSVs
```

## 9. M65 (18 Dec 2026): CJ's bug log, the layup gather on the planted gait

CJ, 18 Dec 02:32: "on driving to the basket after picking up the ball, the player started donkey kicking/skateboarding to the ring."
Bug log `mediator/buglogs/2026-12-18-0230-gather-skate.json.gz` (main 443c0fd9, 2v2 Watch bots): away1 (1.93 m, gunner) picks up the
dribble at 273.483 s for a layup gather (4.3 m/s, 3.35 m from the rim, hips sink 12 cm, 342 ms after 75 ms of running in). This is the
planted gait (T30, the default since M57), not the classic gait sections 1 to 8 measured, so the mechanism is different.

**What the file holds.** The log ends at 273.80 s, 0.32 s after the pickup and about 0.1 s before the take-off (gather u = 0.68 at the
last drawn frame), so the take-off and the drive to the rim after it are not in the file. The browser recorded the drawn feet each frame
(ankle position, height, planted flag = grounded and ankle below 2 cm, slide since planted). A Node replay does not reproduce the drive
(section 9.4), so the numbers below are the recorded ones; the gait states next to them come from running `src/anim.js` offline with the
recorded body, which gives back the recorded feet within 1 to 5 cm (left foot's slide at the end: 43 cm offline, 47 cm recorded).

Per-frame table: `foot-skate/m65-gather-skate-away1.csv` (42 drawn frames, 273.29 to 273.79 s). Contact sheet:
`foot-skate/m65-gather-skate-away1.svg`, a side view drawn from those numbers (hips, both legs, feet coloured planted / skating / in the
air), not a browser render: `--sheet` needs Chromium, which this environment cannot download.

Measure (M65's reading rule): a foot flagged planted on two drawn frames in a row whose drawn ankle moved more than 2 cm over the floor
between them counts as skating that frame.

### 9.1 The numbers

| | what the file shows |
|---|---|
| body speed | 4.29 m/s at the pickup, held for 6 frames, braking to 3.27 m/s by 273.79 (the gather's brake) |
| hips | pelvis 0.97 m at the pickup, sinking to 0.91 m (gather sink 9.1 cm of the 12 cm by the end) |
| right foot | touches down at 273.408; first planted frame snaps 19.4 cm (the swing landing on its target), then held for 0.13 s (0 cm per frame), lifts at 273.575 |
| left foot | in the air from before the pickup (0.69 m ankle height at 273.40, 0.4 m behind the hips); comes down through the gather; flagged planted from 273.675 to the end |
| left foot skating | 10 of its 11 planted frames move 3.7 to 7.9 cm each; 47 cm in 0.11 s, moving with the body (about 4 m/s); no planted foot holds from 273.575 to the end |
| right foot "donkey kick" | after lifting at 273.575 it rises behind the body: above 40 cm ankle height from 273.700, 50 to 55 cm from 273.733 to the end of the file, 0.43 to 0.57 m behind the hips |

So in the last 0.2 s before take-off neither foot holds the floor: one foot slides 47 cm along it, the other is folded up behind at 50 cm.

### 9.2 Cause (file and line, `src/anim.js` unless named): NEW on the planted gait, same root as 5.2

The left foot that "skates" is not a planted foot: offline it is still a **swing** foot (`animPGFeet`, swing t = 0.77 to 0.98 over the
skating frames). Three things together:

1. **The gather never tells the feet.** `stepFinishGather` (`src/finishing.js` lines 68 to 80) only brakes the body, turns the hips and
   moves the ball; the pivot's gather is switched off during a finish gather (`src/player.js` line 89, "a gather's two steps are the
   finish's own"), and the drawing uses the gather only to sink the hips (line 471, `S.gDepth`; line 649). Nothing plants a foot or
   shortens the stride, so the running stride clock keeps going through the gather: swings last about 0.55 s (T = 0.73 s, step clock,
   lines 305 to 307).
2. **A running swing hangs the foot from the hips** (lines 315 to 320: `ky = hipY - leg` with `hipY` the last frame's pelvis, line 297).
   The gather's sink lowers the hips, so late in the swing the hanging foot is pushed down onto the floor while it is still swinging toward
   a landing spot that is re-aimed every frame from the moving body (line 309, `land(F, ...)`). It glides along the floor at body speed.
   Offline with the sink set to 0 the same foot stays 2.5 to 5 cm above the floor and is not flagged planted until the last frame (slide
   1 cm): the sink is what puts it on the floor. Touchdown only happens when the swing's clock reaches 1 (line 325), so it never plants.
3. **The kick is the same running swing** on the other leg: early in its swing the foot follows the run's thigh and knee curves (the heel
   folds up behind, lines 315 to 320), and with the long gather-time swing it stays up there through the plant the gather should have.
   The height itself is the run's: in the ordinary running stride just before the pickup the left foot went up to 69 cm (273.40 s); in
   the gather it is the right foot at 50 to 55 cm, but now with no planted foot under the body to read as a step.

The planted flag (line 844, `on = grounded && ankle below 0.02 m`) counts any foot that low, swing or plant, which is why the log called
the gliding swing foot planted. Root cause: section 5.2's "the gather has no foot logic", now on the planted gait; the mechanism (a swing
foot pushed onto the floor by the gather's sink, and a full-length running swing through the gather) is new.

### 9.3 Proposed fix (not built)

Give the gather its two steps in the planted gait: when `d.gather` starts, end the running stride clock and schedule the penultimate step
and the plant step from the gather's duration (each swing about half of what is left of the gather, `F.tgFix` locking each landing spot at
lift, as the cut plant does), so the plant foot touches down before the take-off and stays world-locked while the hips sink over it; and
while a foot is in swing, keep it clear of the floor whatever the hips do (hang it from the un-sunk hip height, or keep the swing's
clearance until touchdown). Separately, make the bug log's planted flag count only feet in the `plant` state, so a gliding swing foot is
not reported as a planted one. Feel: in the last half second before a layup the plant foot is seen to stop, the hips sink over it and the
other leg drives up, instead of one foot sliding to the rim and the other kicked up behind. Needs a check that the swing clock picks up
cleanly after the finish lands.

### 9.4 What was not measured

- The replay (pass line 1) does not reproduce the drive here. Chromium replay: not run (no browser in this environment). Node replay
  (`--replay --node`) stops in `src/players.js` line 168 (`playerShow` without meshes); run with that one call stubbed in a script
  outside the repo, it drifts: from the start, first over the limit at 145.3 s, max 28 m off, 2425 random-draw mismatches, 280 of 281
  events missing; from the last checkpoint (264.925 s), first over the limit at 265.66 s, 13.5 m off by 272.9 s, away1 8.0 m off, and
  the pickup event (dribble_end away1) missing. The Node replay also draws no feet. What differs: the other players' and away1's
  positions from 265.7 s on, so the pickup never happens in the replay.
- The take-off and the drive to the rim after 273.80 s: not in the file.
- `--sheet` contact sheet: not run (needs Chromium); the SVG above stands in for it.

## 10. M109 (19 Dec 2026): ordinary play on the planted gait, fixed (`swingClear`, `src/anim.js`)

In 60 s of 5v5 a foot skated 15 cm or more 313 to 372 times. Nearly all of it was a foot in its **swing**, not a planted one. What was wrong, and what `swingClear` (on) does, all in the planted gait:
- The running leg hung from the hips as they were, so low hips (slowing, turning, guarding) pushed the swinging foot onto the floor. It now hangs from where a run carries the hips, and the toes keep 2.2% of height clear until the foot's own way down.
- The foot was still travelling as it touched. It now has reached its spot by then and comes straight down on it.
- The spot could be out of the leg's reach, so the foot was drawn short and dragged out to it. The spot is brought in to what the leg reaches from where the hips will be.
- At toe-off with the leg at full stretch the foot was pulled along the floor. It now peels up first (`pgPeel`).
- The easing at a cut or crossover pulled a foot in the air down to the floor, and went on sliding a foot that had landed. Neither now.
- A swing could miss its end on the step clock and go on for seconds (probably the 4.7 m drag in the watched 2v2 game). It now ends as its phase comes round.
Left: the foot turning on its ball as the hips turn (the heel swings, the toe stays), and the layup gather's own steps (M68). Count: `node mediator/checks/skate-count.js 3 60`; film: `node tools/swing-sheet.js DIR`; sheet: `foot-skate/m109-feet-off-on.png`.

## 11. M68 (19 Dec 2026): the gather's two steps, built (`gatherSteps`, `src/anim.js` `animPGGatherPlan`)

9.3's fix. The gather knows when the man leaves the floor and where his run takes him until then, so the feet are planned backwards from the take-off:
- The plant foot lands at most 0.4 of the gather before the jump (0.13 s of 0.34), sooner when he would run past what the leg reaches; ahead of the hips as it lands, behind them as it pushes off. It stays there.
- The penultimate foot is the one already down, if the leg still reaches it until about then; else the one nearest its landing. When the plant foot has the weight it comes through low under the hips.
- Each spot is fixed as the foot lifts. Only a shove from another body (the game moves a man up to 29 cm in one frame when bodies overlap) moves the spot of a foot still on its way through the air (not one coming straight down, 11.1), or costs him another quick step.
- The running bounce dies away in the gather: the hips do only the gather's sink (with the bounce restarted by each step they sank 8 cm more).
- From a standstill (under 15 cm to travel) he goes up from both feet, without a step.

The bug log's planted flag now leaves out a foot in its swing. Numbers: `node tools/gather-steps.js [--off]` (in `npm run check:gather`); look: `npm run sheet:gather`, off above on; `foot-skate/m68-layup-off-on.png`, `m68-dunk-off-on.png`.

### 11.1 M125 (19 Dec 2026): a bumped man's landing foot stays where it comes down (inside `gatherSteps`)
A shove moved the spot of a foot that was already over it and coming straight down, so it jumped 5 to 21 cm along the floor as it landed. Such a foot (`F.down`) now keeps its spot. If a shove means the plant foot will not last to the take-off, he takes one quick extra step (0.04 to 0.1 s) while there is still time, at 0.1 s to the jump at the latest; a man nobody touched never does. `gather-steps.js` also counts feet moved in their last 5 cm of coming down, and the extra steps. Pictures: `foot-skate/m125-landing-before-after.png`, `m125-extra-step.png`.
