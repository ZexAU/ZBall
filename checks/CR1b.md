Holds up with a warning: a shooter on the move now leaves the floor with the drift `all` and `start` give him, nothing else changed when the switches are off, and nothing got stuck. The warning: he now slides about 0.2 m along the floor in the leg load at full drift speed, so near a line or against a man the load has effects that `all` does not have.

# Check of the R1 mend (`all2` at db4e903)

22 Dec 2026, 07:19 to 07:26 UTC. Staged headless cases, one seed, plus one drawn-feet probe. Nobody watched it. "Before the mend" is `all2` at HEAD~1; the two differ in src only in player.js and the generated bugroots.js.

## 1. Drift at take-off

54 cases: quickness 50, 75 and 99; sprint, jog and half stick; run at 0, 45, 90, -90, 135 and 180 degrees from the rim. m/s:

| Direction | all2 | all | start |
|---|---|---|---|
| At the rim, jog | 2.5 | 2.5 | 2.5 |
| At the rim, sprint, quickness 50 and 75 | 2.5 | 2.5 | a finish, not a jumper |
| At the rim, sprint, quickness 99 | 2.5 | a finish | a finish |
| 45 degrees in, jog | 3.04 | 3.08 | 3.08 |
| 45 degrees in, sprint | 3.04 | 2.93 to 3.12 | 2.71 to 3.12 |
| Sideways, both ways, sprint and jog | 1.8 | 1.8 | 1.8 |
| 135 degrees, sprint and jog | 2.14 | 2.16 | 2.16 |
| Away, all speeds | 1.2 | 1.2 | 1.2 |
| Half stick at the rim | 1.98 | 1.98 | 1.98 |

- Quickness changes none of all2's drifts.
- "A finish": those builds reach the gather range sooner. all2's man with the ball is at about 4.0 m/s after the same run-up where theirs is at 6.2 (4.3 at quickness 99). That is not the mend: all2 with shotLoadTime=0 gives the same drift within 0.04 m/s in all 54 cases.
- 3.04 is over the 2.5 cap because the caps are per direction (2.5 in and 1.8 sideways make 3.08). Same on `all`.
- Tilt to landing he travels 0.10 to 0.22 m further than all2 with shotLoadTime=0. A jog sideways: all2 1.68 m, all 1.53, start 1.96.

## 2. What it breaks or changes

**The line (the warning).** Moving at the sideline at 2.16 m/s, tilting this far from the point where the rules call him out:

| Gap | all2 | before the mend | all | start |
|---|---|---|---|---|
| 0.05 m | out | out | in | out |
| 0.10, 0.15 m | out | in | in | out |
| 0.20 m | in | in | in | out |
| 0.25 to 0.40 m | in | in | in | out |

So all2 is more forgiving than `start` and less than `all`. I staged the sideline, not the baseline; the rule is the same one.

**A man in the way.** Contact can push him over his drift in the load (1.8 up to 3.83). It did that before the mend too (up to 3.55), and `all` reaches 4.35 to 5.06 in the air. The mend makes it last: with nothing braking it, one jog sideways into a man left the floor at 2.65 against 1.05 before. The cap at the hop still holds (never over 3.08). A standing shooter with a man leaning on him creeps to 0.38 to 0.43 m/s by take-off (0.18 before; `all` gets 0.85 to 1.07 in the air).

**Speed gained in the load without contact: none.** The speed was flat in every such case.

**A shove in the load** (I added speed by hand) is no longer braked before the hop. Shoved to 6 m/s he slides 0.28 m, then is cut to 2.5 at the hop.

Fine:
- Standstill: 0 m/s, 0 m moved, green at 492 ms, as on all.
- Ran, then stopped before the tilt: 0. Stopping for only 10 steps: 1.8, as all has 1.84.
- Free throw (phase forced): never leaves the floor, 0 m/s. Set shot (split mode): still braked to 0 in 4 to 5 steps, as on all.
- Dead ball with rules on: run 1.8, settled 0.32, one step out 1.8, the same as all. At the end of the pivot's reach the stride limit slows him (1.81 to 0.73; all 1.81, start 0.82). No travel called.
- Protect stance (L2): 1.76, same as all and start.
- Poke in the load: ball loose, no hop, he can run again at once. Pass in the load: a pass from the floor, he brakes. Cross in the load: 1.8, no gain.
- Picked up off the floor with the shot buffered: no leg load, identical to before the mend.

**Further than a real plant?** I have no source for the number. He keeps full drift for the whole 83 ms, so he plants without slowing: 0.15 to 0.25 m of floor. The drawn feet do not plant either: in a run and a sideways jog the picture has both feet as "swing" for nearly the whole load, one toe moving 47 to 59 cm (31 cm before the mend, body 16 to 19 cm against 4 to 5). It looks like a stride into the shot, not legs loading. The missing plant was there before; the mend makes it bigger. No check looks at feet before the release. Worth a look by eye.

## 3. Switches

- The ten switches and ballOwnBody off: "Headless sim: same as baseline: behaviour unchanged." Exit 0.
- shotLoadTime=0 on all2 against r3-ball-body: printed output identical, 62 lines, byte for byte.
- By reading: no dice, no bot or person branch, and the new line only acts while hopIn is running.

## 4. The two checks, twice each on all2

- shot-live.js: passed, passed (4 live shots).
- traj-check.js --gait classic: passed, passed.

Neither looks at take-off speed or at feet in the load.

## Not checked

- Bot games, scores and percentages. Whether more drift changes makes or blocks.
- A real mate's pass caught and shot (I used a loose ball picked up). A whistle in the load. Online play. The baseline itself.
- Other seeds and body sizes. The planted gait in traj-check.
- How it looks or feels.
