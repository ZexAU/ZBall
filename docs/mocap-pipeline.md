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
| Shooting elbow bend turned toward down and a little forward from the set point to just after the release (up to 10 % of height closer to the shoulder-to-wrist line) | the capture's subject carries the elbow out; a bent-out arm instead of a tight one |
| Wrist bend kept when an arm is moved | the hand turns with the forearm, so a moved arm does not get a bent wrist |
| Guide arm smoothed over 0.14 s from just before the landing | the capture's guide hand drops about 11 m/s in two frames at touchdown; every correction also fades in and out so no frame jumps |

## Why the off hand rose (the diagnosis)

Measured on the old game before this change (fingertips above the head centre, share of height, jump shot, 1.9 m build): **shooting hand +0.400, off hand +0.219**.
Cause, in `src/anim.js`: the guide hand's target was *the ball's position plus a small offset to its inner side* (`guide = bh - ballSide*r*1.1, bh.y + r*0.6`), and the ball's path ends at the
release anchor, which is 1.18 H high (0.28 H above the head centre). So the guide hand rode the ball all the way overhead by construction; the checks only looked at its sideways
place (`guideSide`), never its height. Now: the guide hand comes from the reference, capped (+0.066 measured, `check:shotref` fails above 0.09), and the old
"on the ball until it leaves" code remains only for set shots and free throws on the floor.

## The shot in a live game (what the viewer check could not see)

`npm run check:shotlive` (`tools/mocap/shot-live.js`, also part of `check:shotref` and `npm run check`) plays real shots in a live game: rules on, the ball
dribbled first, the player standing, running at the rim, going sideways or backing in, either dribble hand, 1.75 to 2.08 m. It reads the drawn joints
in the drawn hips' frame and gates: the ball leaves the **shooting** hand (`LOCK`), the ball goes from the dribble to the pocket without a step
(`HANDOFF`), every joint against the reference (the same tolerances as `check:shotref`, from the set point on), the shooting elbow's sideways offset
from the reference (`ELBOW`), and the way out: no arm joint over 11 body heights per second and no 6 H/s jump in one frame for 2.2 s after the release
(`EXIT`). `--more` plays eight, `--all` 24, `--only=1.9:-1:run` one (build:dribble hand:approach), `--dump=1.3:1.5` prints the frames.

**Its clock is its own (M152)**, so every run gives the same numbers. What is drawn hangs on where the pictures fall between two physics steps, and a page's own
clock put that anywhere. It starts at `1000:0.5` (the clock's ms, and how far the first picture is into a step); `--start=MS[:PART],...` checks other starts.
With `--gait classic` one start is known to fail and is named in every run (`--start=2204.2`, 1.75 m, left-hand dribble, sideways): the drawn elbow really
does point out there. `--bad-elbow`, `--bad-guide` and `--bad-foot` prove the check still catches an elbow out, a guide hand up and a foot moved.

**It plays the look CJ plays (M156)**, the planted gait and its body (`src/sbody.js`). That body has shorter arms (shoulder to palm 0.37 of his height, the stick figure's 0.44) and
narrower shoulders and hips, so the recording is put on it by the same steps and corrections: `node tools/mocap/build-shot.js --new-body` writes `tools/mocap/shot-ref-newbody.json`
(1.75, 1.90, 2.08 m; for the check only). The check compares the drawn body's lengths with the file's and says so when `sbDims` has changed and it must be built again.
`--gait classic` still plays the classic look against `src/shotref.js`. Two measures are the new body's only: `bend` (the shooting elbow's angle: an arm locked straight
moves its elbow little) and `FOOT` (a foot that is down after the landing does not slide). The recorded man lands and stands; from the landing on, the legs of one who walks on are the gait's and not compared.
`--strip=DIR` draws each shot beside the recording and the classic look.

**Known faults of the new body** (`FAULTS` in the tool, by height; printed in every run, failing when they get worse): the shooting arm is locked straight (178 degrees) from just before the release until after the
landing (by then the recording's elbow is bent to 98 to 104), its shoulder is pulled up to 0.07 of his height out of place and the hand is up to 0.08 too far out; the guide hand is 0.05 too far forward, the feet 0.03 each too wide, the right knee 0.06 out.
Cause: `shotRig` (`src/shotpose.js`) and the reference it reads put hands and feet where they were on the stick figure's longer arms and wider hips. Tried in a copy of the tool: with the drawn body's lengths all are inside their limits
except the guide fingertips' last moment (0.084 at 3.85), and the guide fingertips then jump by 7.6 to 8.2 H/s in one frame 0.68 s after the release (limit 7).

What it found, and the fix for each:

- **Wrong hand.** The shot was mirrored to whichever hand dribbled (`stance.hand`). Now `P.shootHand` (tuning, default right) decides it: the ball path, the
  reference side, the arm roles. The ball starts the gather from where it is (`pd.from`, `shotStart`), not from the hold point, and the hand that carries the
  ball marker changes over 0.14 s as the ball crosses the body (`skelHandSwap`).
- **Worm arms after the release.** (1) The shot's own arm code stops 1.2 s after the release while the clip's last pose is still fading out, so the pose under
  the fade stepped. The arms (hands, elbow bend direction, hand direction) now go through a smoother from the start of the fade, which lets go over its last
  0.4 s (`animShotExit`). (2) The elbow was solved a second time to fit the hand's direction, with the pole measured on a new arm line; a folded arm
  (hand near the shoulder, as at the end of the clip) flipped its elbow across in one frame. The second and third solves now keep the first solve's elbow
  side (`src/skeleton.js`), and a pole lying along the arm is mixed with the default bend. (3) A rebound reach cut off in one frame (the hands were up at
  58 % weight and dropped to 0): a reach that ends now lowers over 0.25 s, comes up over 0.25 s after a shot's arms are released, and the shooter does
  not reach for the rebound while the shot's clip plays (`src/reach.js`, drawn only). (4) The capture's own recovery swing after the landing (arms flung
  wide) read as a flail, so the clip is held at the landing plus 0.12 s (`SHOT_HOLD`) and faded from there.
- **Known limits.** The elbow gate starts 0.11 s before the release: in the gather just before it, a left-dribbled shot swings the elbow up to
  0.16 H out for about 0.05 s while the ball crosses the body. After the fade the arms go to the game's idle pose (elbows out, "hands on hips"), which is not
  part of the shot. One capture subject. Off-hand layups and floaters are only planned (`docs/movement-animation.md`).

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
