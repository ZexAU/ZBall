# The hand that takes the ball on a hand change

Task T1 in `mediator/TASKS-archive.md`, issue #249. Animation of the receiving hand in a crossover, between the legs, behind the back and the
body-turn hand change. Checked with `npm run check:crossover` (part of `npm run check`), looked at with `npm run sheet:crossover`.

## What was wrong (live games, 14 Dec, after PR 247)

On a crossover the hand that takes the ball was 26 to 38 cm (horizontal) behind the ball in the last frame before the catch and
36 to 56 cm from its own catch point when the ball was pushed, then moved 14 to 21 cm in one frame (10 to 13 m/s) to get onto the
ball ("worm arm"). Measured in the real frame loop on the drawn skeleton, 60 crossovers (1.75, 1.95, 2.15 m, both hands, standing
and on the move), table below.

## The cause (root cause, not a workaround)

Three facts were wrong, all in how the hand change was authored. None of them is a limit, clamp or timer that was missing.

1. **One hand marker served both hands.** The hand marker (`playerHandPos`, `src/handling.js`) is the hand that has the ball. At
   the push `stance.hand` flips, so the marker, which was on the releasing hand, had to travel to the receiving side through the
   body in the time the ball takes to bounce (about 0.25 s), at the hand speed limit. The receiving hand did not exist until the
   push. A real receiving hand is a different hand and is already at its catch point when the ball is pushed.
2. **The catch point was out of that hand's reach.** `MOVES.cross.catch` (`src/stance.js`) put the ball 0.42 m out and 0.40 m in
   front of the body centre: 0.44 m horizontally and 0.8 m below the receiving shoulder. The arm cap in the hand's target
   (`dribbleArmMax`, `dribbleHandTarget`) correctly keeps the elbow bent, so it pulled the hand to 0.1 m from the shoulder, 0.3 m
   short of the ball. A real receiving palm hangs within about 0.06 body heights of its own shoulder (table 2).
3. **The hand's smoothing ran in world space.** The glide that stops pops (`glideHand`) trailed a moving player by speed over rate
   (0.1 m at 3 m/s) because the hand is on the body but was smoothed as if it were not. The lag applied to every dribble move.

After the catch the marker also slid to the normal dribble anchor while the ball was still 0.15 m away from it (the ball is sprung
there), which was the 14 to 21 cm one-frame snap at contact.

## The fix

- `recvHand` (`src/handling.js`): from the moment a hand change is called (wait or carry) the receiving hand goes to its catch
  point, in the body's frame, at a hand's speed. The skeleton draws it (`drawSkeletons`, `ctl.recv`). At the push the marker carries
  on from it. The releasing arm relaxes over the 0.14 s swap instead of dropping to rest in one frame (`skelHandSwap`).
- `glideHand` smooths in the body's frame (side, forward, height), so a hand that has arrived travels with the player.
- While the hand has the ball (`ctl.phase === 'hand'`) the marker is on the ball, wherever the catch left it.
- The crossover's carry and catch points come from the capture (table 2): carry 0.22 m out, 0.30 m forward; catch 0.27 m out,
  0.11 m forward (scaled with the body, as every anchor). Heights are untouched (`moveLow`, CJ 14 Dec: dribble at normal height in
  every state), ball physics, the push solver, `dribbleHandSpeed` and `dribbleArmMax` are untouched. Between the legs, behind the
  back and the body-turn change use the new receiving hand and smoothing; their anchors are unchanged (see the numbers below: they
  improve without it, behind the back is the one that still needs its own capture).

## Reference: a real crossover (pass line 1)

Source: CMU Graphics Lab Motion Capture Database, subject 06, trial 12 "forward dribble, 90-degree right turns, crossover dribble"
and trial 14 "crossover dribble, shoot" (BVH conversion by cgspeed, mirrored at github.com/Shriinivas/cmubvh, free for all uses;
`data/reference/sources.json` id `cmu06`). The tool `tools/mocap/crossover-ref.js` finds every hand change in those clips (a
palm's low point followed by the other palm's high point, at least 0.18 stature apart sideways: four crossovers, two each way) and
writes `data/reference/dribble-crossover-hand.json`. **The ball was not captured**: the ball is where a palm is while that hand has
it; between touches it flies from the releasing palm to the receiving palm, horizontally at constant speed, vertically a drop, a
bounce (restitution 0.8) and a rise, with the push speed solved so the flight lasts the captured time. Distances are horizontal, in
cm for the 1.8 m subject (stature from the capture; the check scales them by build height).

Table 1: the receiving palm, per crossover. "to catch point" is its own palm at the catch; "to ball" is the modelled ball.

| trial, time | hands | flight | bounce at | to catch point: push | bounce | mid-rise | to ball: push | bounce | mid-rise | contact |
|---|---|---|---|---|---|---|---|---|---|---|
| 06_12 1.32 s | R to L | 0.55 s | 0.26 | 4 | 8 | 2 | 50 | 32 | 19 | 0 |
| 06_12 2.18 s | L to R | 0.37 s | 0.37 | 28 | 23 | 12 | 39 | 18 | 9 | 0 |
| 06_14 0.36 s | R to L | 0.33 s | 0.35 | 8 | 5 | 4 | 49 | 26 | 12 | 0 |
| 06_14 0.43 s | L to R | 0.27 s | 0.40 | 20 | 9 | 3 | 43 | 26 | 13 | 0 |
| **range** | | 0.27 to 0.55 | 0.26 to 0.40 | **4 to 28** | **5 to 23** | **2 to 12** | 39 to 50 | **18 to 32** | **9 to 19** | 0 |

Table 2: where the receiving palm is against its own shoulder and the hips, in body heights H (stature), at the push, near the
bounce and at the catch. Out = sideways, away from the body centre; forward is positive.

| crossover | palm from shoulder at push (out, fwd) | near bounce | at catch | palm from hip at catch (out, fwd) | palm height at push, at catch |
|---|---|---|---|---|---|
| 06_12 R to L | 0.05, 0.03 | 0.01, 0.08 | 0.02, 0.06 | 0.15, 0.07 | 0.57, 0.70 |
| 06_12 L to R | 0.00, 0.04 | -0.02, 0.08 | 0.05, 0.16 | 0.17, 0.21 | 0.55, 0.61 |
| 06_14 R to L | 0.02, 0.00 | -0.02, 0.05 | 0.01, 0.06 | 0.15, 0.15 | 0.55, 0.63 |
| 06_14 L to R | 0.02, 0.04 | 0.03, -0.01 | 0.06, -0.05 | 0.15, 0.05 | 0.52, 0.58 |

The receiving hand hangs almost straight under its own shoulder from the push on, 0.14 to 0.29 H below it with the arm 0.88 to
0.94 of its length at the push (elbow 120 to 140 degrees), and does not travel: the ball comes to it. The releasing palm at the
push is 0.11 to 0.12 H out and 0.09 to 0.19 H forward of the hips. Fastest receiving palm over the flight: 2.2 m/s. The sideways
distance between the two palms (release to catch) is 0.47 to 0.50 m. The subject's hips are at 0.65 H at the push (standing:
0.66 H), so the move is a hand change, not a crouch.

Limits of this reference: one subject, four crossovers, a ball that was modelled. The subject catches higher (palm 0.58 to 0.70 H)
than the game does (palm 0.47 H at 1.95 m, `moveLow` 0.75 m), which is CJ's 14 Dec choice of dribble height and is not changed
here; so the game's arm is straighter at the catch than the subject's. The check uses the measured range with 25% slack.

## Before and after, live game (pass line 2)

`node tools/crossover-hand-check.js` plays 60 crossovers (1.75, 1.95, 2.15 m; ball in the right or left hand; standing and on the
move; the move called with the ball in the hand or in the air, five different phases), reads the drawn receiving palm in the body's
frame, and compares with table 1 scaled by height. Horizontal palm-to-ball distance in cm; reference range in brackets.

| build | n | palm to catch point at push (ref) | to ball at bounce (ref) | to ball mid-rise (ref) | to ball, last frame before catch | to ball at contact | most the palm moves in a frame |
|---|---|---|---|---|---|---|---|
| before 1.75 m stand | 10 | 35 to 36 (3 to 27) | 36 to 37 (18 to 31) | 27 to 28 (9 to 19) | 26 to 27 | 12 to 12 | 17 to 17 |
| before 1.75 m move | 10 | 35 to 47 (3 to 27) | 40 to 40 (18 to 31) | 32 to 32 (9 to 19) | 32 to 32 | 19 to 19 | 14 to 16 |
| before 1.95 m stand | 10 | 40 to 40 (4 to 30) | 41 to 42 (20 to 35) | 30 to 30 (10 to 21) | 30 to 30 | 13 to 14 | 19 to 19 |
| before 1.95 m move | 10 | 40 to 54 (4 to 30) | 46 to 47 (20 to 35) | 37 to 37 (10 to 21) | 37 to 37 | 22 to 23 | 16 to 18 |
| before 2.15 m stand | 10 | 44 to 44 (4 to 33) | 45 to 46 (22 to 38) | 33 to 33 (11 to 23) | 33 to 34 | 15 to 16 | 21 to 21 |
| before 2.15 m move | 10 | 42 to 56 (4 to 33) | 48 to 49 (22 to 38) | 37 to 37 (11 to 23) | 38 to 38 | 21 to 22 | 18 to 20 |
| after 1.75 m stand | 10 | 0 to 2 (3 to 27) | 30 to 31 (18 to 31) | 17 to 18 (9 to 19) | 3 to 4 | 1 to 3 | 2 to 2 |
| after 1.75 m move | 10 | 4 to 17 (3 to 27) | 30 to 30 (18 to 31) | 17 to 17 (9 to 19) | 3 to 3 | 1 to 4 | 4 to 5 |
| after 1.95 m stand | 10 | 0 to 2 (4 to 30) | 33 to 35 (20 to 35) | 18 to 19 (10 to 21) | 3 to 3 | 0 to 4 | 2 to 2 |
| after 1.95 m move | 10 | 1 to 11 (4 to 30) | 33 to 35 (20 to 35) | 17 to 19 (10 to 21) | 3 to 4 | 1 to 5 | 4 to 6 |
| after 2.15 m stand | 10 | 0 to 0 (4 to 33) | 36 to 36 (22 to 38) | 21 to 21 (11 to 23) | 4 to 4 | 0 to 0 | 3 to 3 |
| after 2.15 m move | 10 | 1 to 15 (4 to 33) | 36 to 37 (22 to 38) | 19 to 20 (11 to 23) | 3 to 3 | 1 to 5 | 4 to 6 |

Contact is the first frame after the catch (the hand has the ball). Distances are cm, horizontal, palm centre to ball centre; the check
fails a value above its range plus 25% (and contact above 8 cm, about half a hand plus a frame of travel; the capture has no ball, so
that limit is geometry, not data). The "before" run is `main` at 9458556 with the same tool. Raw rows: `/mnt/project-files/crossover-hand/`.

Contact sheets (12 tiles per row: before the call, the call, before the push, the push, three in the flight, the last frame before the
catch, the catch, and 5, 12 and 24 frames after; 10 rows: three builds standing and on the move, right and left hands):
`crossover-before.png` and `crossover-after.png` in `/mnt/project-files/crossover-hand/` (`npm run sheet:crossover`).

## Bot sims (pass line 5)

120 bot-vs-bot half-court games of 5 minutes, seeds 1000 to 1119, before (main) and after, `node sim/cli.js --rules half --home bot --away bot`:

| | possessions a game (home / away) | turnovers (home / away) | steals (home / away) | points per possession (home / away) |
|---|---|---|---|---|
| before | 33.1 / 32.6 | 364 / 390 | 285 / 311 | 1.382 / 1.366 |
| after | 33.2 / 32.8 | 359 / 376 | 274 / 295 | 1.421 / 1.396 |

Total turnovers 754 to 735 (a difference of 19 against a count noise of about 39); pace unchanged. Points per possession rose by 0.03 to
0.04 on both sides, which is the same size as the spread between two seeds ranges of 120 games, and is listed for the checker, not explained.


## Second reference: BallPlay-M (T1c, 15 Dec)

Ball and hands tracked together (BallPlay-M, released with SkillMimic, CVPR 2025; measured by the research brief `research-briefs/brief-1-result.md`, 12 hand switches of which one is a plain front crossover; one performer, about 1.77 m; plus Hirata 2011 and a TU Dublin study as checks). It replaces CMU subject 06 for the approach, because CMU has no ball:

| What | Reference (hand switches, mean and range) | Source |
|---|---|---|
| Receiving palm at the push, from its own shoulder (fwd, out, up, m) | -0.05, 0.04, -0.54 | BallPlay-M |
| Receiving palm at the contact | -0.02, 0.18 (0.11 to 0.26), -0.51 | BallPlay-M |
| Within 10 cm of the contact position before contact | 71 ms (50 to 83) | BallPlay-M |
| Palm centre to ball centre at contact | 0.15 to 0.18 m | BallPlay-M |
| Palm angle at contact (-90 = on top) | -36 degrees (-58 to -16): upper outer side, never under | BallPlay-M |
| Ball speed down at release, up before contact | 5.1 (4.4 to 7.8), 3.2 (2.2 to 3.9) m/s | BallPlay-M |

What the game does (`recvHand`, `src/handling.js`): the receiving hand hangs straight down by the hip (0.03 m out of its shoulder, 0.04 m behind, scaled by height) from the call through the push and the bounce, then, from `RECV_LEAD` (0.19 s) before the ball reaches the catch point (the same flight estimate as the guided catch), eases out to the catch palm point, which is 0.14 m outward and 0.105 m above the ball centre there (`PALM_OUT`, `PALM_UP`), arriving as the ball does. After the catch (`ctl.settle`) the palm comes round to the top of the ball over the hand contact while the ball is carried out to the usual dribble place.

## Follow-up (T1b, T1c)

- Catch side follows `dribbleSide` and body scale (`CROSS_CATCH_SIDE` in `src/stance.js`, 0.27 m at the defaults); `npm run check:crossover` tests it at two slider values and two heights.
- **The ball's path ends in the hand (T1c).** After a hand change the ball is caught at the move's catch point, then carried out to the usual dribble place over the hand contact (`ANCHORS.dribbleSettle`, `src/stance.js`, set when the move completes) while the hand target moves with it. There is no gap to close and no pin: the old `hp.x = bp.x; hp.z = bp.z` in the hand phase is gone. Root cause (a catch anchor that was not where the hand is), not a workaround.
- The marker is not drawn on a palm while the ball is between the hands (`inFlight` in `src/skeleton.js`): it sweeps from the releasing hand to the receiving hand at a hand's speed (`src/handling.js`), the releasing arm relaxes, the receiving arm keeps its own target. `tools/dribble-scale-check.js` is main's, unchanged, and passes.
- The check also measures, every frame, that the drawn palm and the point the hand is sent to stay within the arm's length of the shoulder (T1e; 60 crossovers: 3.8 to 8.0 cm inside).
- The check tests every frame from 12 before the call to the catch for a forearm/hand or arm segment inside the ball or torso, and reports the biggest per-frame palm step including the call frame (limit: the largest receiving-palm step measured in the 12 BallPlay-M hand switches, 0.052 m per frame at 1.77 m, scaled by height; `tools/mocap/ballplay-palm-speed.py`; one performer).

## Known limits

- The receiving palm is up to 3.6 m/s relative to the body when the move is called with the ball already in the hand (the carry is
  0.07 s, `handContact`); the capture's receiving palm moves at 2.2 m/s at most.
- Between the legs and behind the back have no capture of their own here; their numbers are reported by the check for information.
  Behind the back is still 14 to 18 cm from the ball just before the catch (its catch point is behind the hip, out of an arm cap
  made for a hand in front). A follow-up issue is filed for it.
- The ball's path changed with the anchors (shorter sideways travel, nearer the body); see the bot sims above.
- The carry's forward distance is 0.30 m, not the 0.27 m the capture's mean suggests: at 0.27 m or less the headless sim and the browser
  disagree in one regression scene (a poke on a teammate's catch, `tools/regression.js` line 50) while each anchor change alone agrees.
  The capture's range for the releasing palm covers 0.17 to 0.36 m, so 0.30 is inside it. The browser and Node difference is a bug of its
  own, filed as an issue.
