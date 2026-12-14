# Motion-capture pipeline (the jump shot first; layups, dunks, gait and pivots next)

Animations are driven by **measured reference**, and checked against it **by numbers**, not by looking at pictures. The jump shot is
the first move through it. Everything below is in `tools/mocap/` unless named.

## The idea in four steps

1. **Source** a clip with a licence we can use (record it below). Fetch it with `curl` from raw.githubusercontent.com (CMU's own site is not reachable from the cloud sessions).
2. **Retarget** (`extract.js`): BVH forward kinematics (`bvh.js`), then each joint into OUR skeleton's body frame: origin on the floor under the pelvis,
   +x left, +y up, +z the way the hips face (the same local frame as `src/anim.js`), all in **shares of standing height**. The shooter's turn about the
   vertical and the jump's own height are taken out (the game's physics owns both; y is measured from the lowest ankle). Every bone keeps the capture's
   *direction* and takes OUR skeleton's length (`skelBuild` proportions), so the reference has our body's proportions and a joint-by-joint comparison is fair.
3. **Build** (`build-shot.js`): name the events (dip, take-off, release, apex, landing) from the data, apply the listed **form corrections**, fit Hermite
   tracks (`fit.js`, `src/moves.js` format, 0.002 of height tolerance) to every drawn joint, and write `src/shotref.js` (generated, do not edit),
   `data/reference/jumpshot.json` (the shared reference format) and `tools/mocap/shot-ref-joints.json` (for the strips).
4. **Play and compare** (`src/shotpose.js`, `src/anim.js animShotRef`, `shotPath` in `src/shooting.js`): the game reads the reference on a clock that lines the
   capture's take-off, release and landing up with the game's (`shotClockMap`), turns the reference joints into the rig's numbers (`shotRig`: pelvis, torso, head,
   feet, knee poles, hand targets, elbow poles, hand direction), and the ball rides the capture's shooting hand before the release.
   `node tools/mocap/shot-compare.js` (npm run check:shotref) plays the move on a 1.75, 1.90 and 2.08 m build, reads every DRAWN joint each frame, puts it in the
   body frame and reports RMS and maximum error per joint against the reference at the matching moment, plus the hand's direction in degrees, and the guide hand's
   height above the head. Tolerances: 0.03 RMS / 0.07 max of height (elbows 0.05 / 0.12, hand direction 12 / 30 deg, guide fingertips at most 0.09 above the head centre).

`npm run check:traj` (the numbers-first check, `tools/traj-check.js`) plays the same move and compares the **whole curve** of every channel to `data/reference/jumpshot.json`
(this pipeline's file, the first 0.2 of phase is null: the game blends into the capture and gathers the ball there) and `jumpshot-lab.json` (published lab bands, widened to include the capture
where it sits outside a lab average, with the numbers in its `capture_note`), plus generic snap and range rules. Both checks are part of `npm run check`.
The clock has four marks (take-off, release, apex, landing) so the hop's top lines up too. Blends: legs, hips, torso and head blend into the capture over 0.08 s from the take-off, the arms over 0.2 s,
and at the end of the clip the last pose is held and let go over 0.35 s, so nothing snaps to the old pose.

`node tools/mocap/shot-strips.js DIR` renders true side, front and top strips at matched moments with the reference skeleton under each, for a reviewer
(a second pair of eyes that has not seen the code: give it the images and a one-line description of correct form). The strips are only a cross-check:
reviewers disagree with each other on small stick figures, so **the numbers are the gate**.

## What stays the game's, on purpose

- The **release point and time** (`plAnchor('shoot')`, `shotReleaseTime`): the reference's shooting palm is moved to the game's release anchor (a ball radius of palm offset
  included) with a weight that grows from the set point to the release, holds just after it and fades by 0.3 s. Size of the move: 13.8% of height. The make roll,
  contest and launch velocity read the same numbers as before.
- The **hop** (`jumpSpeed`): the capture jumps 0.25 H, the game about 0.55 H. The clock stretches the capture between take-off, release and landing.
- The **gather**: the ball comes from the hold anchor to the capture's hand over `shotGatherTime`, so the shooting hand is compared from the set point on.

## Form corrections (the only places the reference is not the capture)

The CMU subject takes a two-handed-looking shot: **both hands go overhead together**, which is the "soccer throw-in" CJ reported. Corrected, each listed with its size by `build-shot.js`:

| Correction | Why |
|---|---|
| Release palm moved to the game's anchor (above) | the release point is fixed |
| Guide palm at most 0.02 H above the head centre (capture: up to 0.25 higher); after the release at most head height | a guide hand rests beside the ball at the forehead and never rides overhead with it |
| Guide elbow pointed low and out | the capture's elbow was up with the hand |
| Guide palm within 0.14 H of the midline from the release to just after the landing (capture: 0.38 wider) | it does not fling out while the shooter is in the air |
| Wrist bend kept when an arm is moved | the hand turns with the forearm, so a moved arm does not get a bent wrist |
| Guide arm smoothed over 0.14 s from just before the landing | the capture's guide hand drops about 11 m/s in two frames at touchdown; every correction also fades in and out so no frame jumps |

## Why the off hand rose (the diagnosis)

Measured on the old game before this change (fingertips above the head centre, share of height, jump shot, 1.9 m build): **shooting hand +0.400, off hand +0.219**.
Cause, in `src/anim.js`: the guide hand's target was *the ball's position plus a small offset to its inner side* (`guide = bh - ballSide*r*1.1, bh.y + r*0.6`), and the ball's path ends at the
release anchor, which is 1.18 H high (0.28 H above the head centre). So the guide hand rode the ball all the way overhead by construction; the checks only looked at its sideways
place (`guideSide`), never its height. Now: the guide hand comes from the reference, capped (+0.066 measured, `check:shotref` fails above 0.09), and the old
"on the ball until it leaves" code remains only for set shots and free throws on the floor.

## Source and licence

- **Clip**: CMU Graphics Lab Motion Capture Database, subject 124 trial 05, "Basketball Jump Shot" (790 frames, 120 Hz, 6.6 s). Subject 124 also has 03 Basketball Shoot, 04 Free Throw
  and 06 Lay Up (for later moves); subject 6 and 86 have basketball dribbling and shooting.
- **BVH conversion**: cgspeed's release, as mirrored at `github.com/Shriinivas/cmubvh` (path `Sequence-113-128/124/Data/124_05.zip`).
- **Licence**: the CMU database is free for all uses ("CMU places no restrictions on the use of the original dataset"; cgspeed adds none). Credit line kept in `src/shotref.js`:
  "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
- Raw BVH files are not committed (they are fetched); the generated reference is.

## Limits to know

- One capture subject, one trial. The knees stay bent in the air (about 150 deg) and the lean is the subject's; the published lab averages (OR18, C22) stay in `tools/shot-pose-check.js`
  as wide plausibility bands. More trials or subjects would give a spread (`sd`) instead of a single track.
- The rig's wrist is now three-axis (the hand direction is given outright, `whand`), the head can pitch (`headPitch`), everything else is the older rig.
- Right-handed capture; left-handed shooters get the mirror (`shotRefJ(tm, lefty)`).
- Only the jump shot (in the air) uses it. Set shots and free throws on the floor, layups, dunks, gait and pivots still run their own code.

## Using it for the next move (layup, dunk, gait, pivot)

1. Pick a clip (`124_06` lay up; dunk: none in CMU, so use hand-authored keys plus the same compare against a theorised target) and record source and licence here.
2. Copy `build-shot.js` for the move: new marks, corrections listed with their size, same `fit` and `extract`. Emit `src/<move>ref.js` and `data/reference/<move>.json`.
3. Drive the rig from `shotRig`-style numbers inside the move's phase in `anim.js` (blend in and out), keep the game's own anchors (release, rim) and bend the reference to them with a listed correction.
4. Add `tools/mocap/<move>-compare.js` on the `shot-compare.js` pattern: drawn joints against the reference by RMS and max per joint, on three builds.
