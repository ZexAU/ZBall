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
(1.75, 1.90, 2.08 m; for the check only, the game works out its own). The check compares the drawn body's lengths with the file's and says so when `sbDims` has changed and it must be built again.
`--gait classic` still plays the classic look against `src/shotref.js`. Two measures are the new body's only: `bend` (the shooting elbow's angle: an arm locked straight
moves its elbow little) and `FOOT` (a foot that is down after the landing does not slide). The recorded man lands and stands; from the landing on, the legs of one who walks on are the gait's and not compared.
`--strip=DIR` draws each shot beside the recording and the classic look.

**The shot is worked out for the body that is drawn (M157, `AP.shotBody`, Animation > Jump shot fits the body; drawing only).** `src/shotref.js` is the recording on the stick figure; drawn on shorter arms it locked the
shooting arm straight after the release and pulled the shoulder up to 13 cm out (M156's eleven known faults; `ZBALL_GAIT=planted ZBALL_AP='{"shotBody":0}'` shows them). Now `build-shot.js` also writes `src/shotraw.js`, the directions of
the recorded man's bones before any correction, and `shotTable` (`src/shotpose.js`) puts them on the very body (any height and wingspan, once each, 2 to 15 ms) by `build-shot.js`'s steps. What that took besides the lengths:
- The release point in correction (1) is this body's own (`plAnchor`: higher with longer arms).
- `shotRig` leaned the trunk along the hips; `skelPose` leans it the way the shoulders face. The chest stood up to 0.02 of his height off, and a nearly straight arm showed it as 17 degrees at the elbow.
- The line of the shoulders tilts as recorded (`shoL`, `shoR` in the pose), and the palm is half of this hand from the wrist.
- The guide hand's jump 0.68 s after the release had three makers. (a) Its turn was the shortest way round from his forearm to ours, afresh each picture; after the landing the two point opposite ways and it flipped: it is now carried on from
  the picture before. (b) The 0.14 s mean of the joints' places shrank the hand to a quarter as it turned over: now the wrist's way, the elbow's side and the hand's direction are averaged and the arm is set on them. (c) The clip stopped dead
  at `SHOT_HOLD` and the smoother of the way out (`animShotExit`) began from rest: now the clip slows to a stop over its fade and the smoother takes over the arm's speed (`animExitSpring`).
  (a) and (b) are in `build-shot.js --new-body` too; `src/shotref.js` is built as before, byte for byte.

The ball's path before the release stays on `src/shotref.js` (`shotStickJ` in `shotBallRel`), whatever the switch. `node tools/mocap/shot-arm.js` plays 48 shots off and on (1.75 to 2.25 m, wingspan 0.98 to 1.12 of it, either shooting hand, standing and
running) and compares the ball in every physics step, the elbow's bend with `build-shot.js --one=H:W`'s, the shoulder and the jumps. **Known:** a left-handed shooter (`shootHand` -1, a slider only) has the ball in his right hand until it leaves,
since the release point is on the right for everybody; mending that moves the ball.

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
  wide) read as a flail, so the clip is held at the landing plus 0.12 s (`SHOT_HOLD`) and faded from there (planted look, M157: it slows to a stop over the fade).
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

## Whole-body clips: a real player beside the sandbox's man (M188, 23 Dec; branch `motion-oneshot`)

The mark the motion sandbox has to hit. 40 CMU captures on the sandbox's own 1.90 m skeleton, played beside our man, who is steered along the same path at the same speed. Shows and measures only: `motion.js` and `body.js` are untouched.

- `tools/mocap/fetch-real.sh DIR` fetches the BVH files, `tools/mocap/real.js` puts one on our bones, `node tools/motion-oneshot/real-build.js DIR` writes `real-data.js` and prints every correction with its size.
- `node tools/motion-oneshot/real-check.js [move] [--write]`: the numbers, real beside ours, with a mark a line. `real-measure.js` is the judge: it reads joints only and looks for the feet that are down itself, in the same way for both men. `real-moves.js` says which clips make which move. `steer.js` holds our man's stick.
- The page (`tools/motion-oneshot/index.html`), row "Real player". Strips: `node tools/motion-oneshot/sheet.js --real` (`sheets/real-*.jpg`).
- **Mark**: near when our man's middle step is inside the real one's own spread (from the lowest to the highest of his clips' middle values, widened to the middle four fifths of all his steps), else far.

**The clips, looked at one by one.** Subject 102 is a basketball player; 16 and 09 are men running. All are what the library's index says. Used: jog 16_35, 16_36, 09_01, 09_04, 09_07, 143_01; run 102_10, 127_08; sudden stop 16_08, 16_57; wide turn 102_01, 02, 06, 07, 08 (08 moved from tight, CJ); tight turn 102_03, 04, 33; feint and go 102_13, 14, 16, 17 (18 and 19, a pump fake from standing, only to look at, CJ); slide 102_24, 25, 27, 28; defensive zig zag 102_26; pivot 102_29 (left foot down for all 6.6 s); start 102_20, 21 (the end of each), 30, 32.
Added 23 Dec after CJ turned down 102_05 ("goofy": the player slows from 5.6 to 4.7 m/s and throws his arms out). Subjects 127 and 143 are not basketball players. Jog 143_01 (3.9 m/s, five steps). Run 127_08 from 0.4 s on (5 to 5.6 m/s; the start of it is a hard launch); 127_07 to look at. Sudden stop 127_05 (5 m/s to under 1 in about 0.8 s, hard) and 143_02 (3.4 m/s to 0, easy), to look at until CJ has said. Run 102_05, 16_45, 16_46 can be watched but are not in the run's numbers. No clip looked at holds a run over 5 m/s for much longer than a second.
**Two faults in the recordings, found by CJ's eye ("R5 is in fast forward") and put right:** 143's files say 120 pictures a second but were recorded at 60, so he ran twice too fast (one picture put half way between each two). `real-build.js` now asks of every person how fast he falls while in the air: 143 fell at 44 m/s2 before and 11 now, the others 9 to 11 (gravity is 9.8); it fails if one is wrong. 127's floor climbs 0.5 to 1.3 cm a metre; it is levelled. Bigger by 1.106 (127) and 1.284 (143).
Left out: 102_09 (a calibration pose), 09_10 (broken: the body jumps a metre), 102_11, 12, 15 (spins: good, not on the list), 102_22, 23 (a defender running up the floor side-on), 102_31 (already moving at the start), the rest of 09 and 16 (more of the same).

**What was changed in the capture**, and nothing else. No smoothing; the time is as captured.

| Correction | Size |
|---|---|
| Picture 0 of each file dropped | the converter's own T pose |
| Made bigger by one number (our leg over his) | 102: 1.214 (his leg 0.780 m); 16: 1.132; 09: 1.101. Speeds grow by the same number |
| One shift up or down a clip, so that a standing foot stands on the floor | -0.4 to 1.7 cm |
| Knees: our hips are narrower and our two legs equally long (102's right shin is 5% longer than his left); the ankles stay where they were | knee turns by 2 to 5 degrees in the middle, 22 at most (102); under 1 (16, 09) |
| A leg longer than ours is cut to ours | 19 mm at most |
| Trunk, head, shoulders, arms: his directions, our lengths | the shrug of the shoulder blades is lost |
| Toes in line with the foot, bent where they meet the floor | the capture's toe marker jumps about |
| Turned and moved as one stiff piece | so that he runs down our floor |

Left as it is: the sole goes under the floor by 2 cm or less when running, up to 7 cm at the edge of a wide defensive step (the foot rolls on its side there; our foot cannot).
**Steps a second lean one way.** A man really 1.90 m tall would step about 10% slower than 102 does, and his feet would stay down about 10% longer.

**L2 spins him right round** (found, not mended; `node tools/motion-oneshot/spin.js` tries all 56 pairs of directions): hold L2, go back, then push forward. His hips turn 360 degrees while the game asks for 0. Forward then back turns them 168 and back again; other flips out of a backward slide 84 to 148.
Why: `motion.js`, "3. THE CUT". A slide is left out of the cut's own turn only when he goes sideways (`sliding`). Straight back or forward it is a cut, and the cut turns the hips by the whole way out plus what is between the way in and the hips: 180 + 180.

### The real player under the stick: his jog (M190, 23 Dec; `tools/motion-oneshot/real-man.js`)

`body.js` moves the body as before; `real-man.js` draws the man on it from strides of the clips CJ picked for a jog. On the page: "You steer the real player". How it works is at the top of the file; the tests:

- `node tools/motion-oneshot/real-check.js jog --steered`: he takes our man's place on the clips' own paths, and runs ten seconds at 4.5 m/s. Two new lines for every running move: how far the head nods and turns in a stride.
- `node tools/motion-oneshot/jog-check.js`: the strides and their ends, the join, straight on, curves and speed.
- `node tools/motion-oneshot/lean-fit.js`: how far the real one leans into a wide turn. `node tools/motion-oneshot/spot.js --steered`; `node tools/motion-oneshot/sheet.js --steered` (`sheets/steered-*.jpg`).

**Strides.** The clips hold three to five footfalls each, so "out of the middle" means whole strides with none of the cut steps at the ends: 16_35 two, 16_36 two, 09_01 one, 16_45 one. 16_46's is left out: its ends are 7.7 cm apart, two steps of that jog 5.4.

**What is changed, beyond the list above:**

| Correction | Size |
|---|---|
| The join: what a stride's two ends differ by, spread over the stride; a foot's over its swing, so that a planted foot keeps its recorded slide | 3.8 to 5.5 cm in the middle joint, 11 at most (a fingertip) |
| Person 16's trunk and head hang to his right in all six of his clips, standing still too: turned upright by one fixed turn | trunk 3.3 degrees, head 9.6 |
| Step rate drawn toward the line through the five clips | 2 in 100 at most |
| Where a leg is nearly straight, which way its knee points comes from the pictures around it | knee less than 4 cm off the line |
| The last 2 in 100 of a leg's length are used up gently; the heel comes up for it | 15 degrees at most, in the swing |

**Mixing.** Two strides of different people mixed swing their shoulders less than either; such mixes under 17.5 degrees are not used. Persons 16 and 09 hold their heads 9 degrees apart; he goes at most half way from one to the other from landing to landing, or the head bobs.

**The lean is physics.** In the five wide turns (4 to 14 degrees asked) the line from foot to hips leans 1.03 of atan(speed x turning / 9.81), trunk 0.57, hips 0.63, head 0.65 of it. No wide turn bends sharper than about 6 m from the middle; tighter than that the rule is carried on, not seen. It was measured over whole strides, so it is asked over the last stride (0.7 s) and never more than he is turning at that moment. Asked of each moment by itself, a quick 45 degree change of direction tipped his legs by 42 degrees at once and threw his feet across each other by up to 69 cm (CJ, 23 Dec); now 19 degrees, and no crossing in one such turn. Flicking the stick to and fro still crosses by up to 29 cm: that needs the sharp turn's own recordings.

**Not made here, made in M191 (below):** standing, starts, stops, the turn round, changing his mind in a step. Still not made: the sharp turn on the run, a sprint.

### He starts, stops, turns round, and finishes his step (M191, 23 Dec; `real-cuts.js`, `real-man.js`)

How it works is at the top of `real-man.js` (6 to 8). `real-cuts.js` holds the list of clips in use (`USED`); a clip CJ turns down comes out there and nowhere else. Tests: `node tools/motion-oneshot/go-check.js` (changes of move, flicks, taps, how long he takes to answer, the stand), `real-check.js start stop back --steered` (beside their clips), `jog-check.js` (the jog, unchanged), `sheet.js --go` (`sheets/go-*.jpg`).

New clips (all CMU): starts 104_06, 104_08; stops 127_18, 127_19 (one hand flies up, not used), 127_20; 143_42: a stand of 2 s, a start, a jog, a turn right round over planted feet, a jog back, a stop.

| Correction | Size |
|---|---|
| 104's floor sinks along his way: levelled | 0.8 cm a metre |
| 104's toe marker is lost while the foot swings (it spins round the ankle in 0.1 s): filled, foot against shin, from the good pictures around it | 157 of 674 and 115 of 628 foot pictures |
| A foot that points straight down keeps the way it was looking (only 104_06, 08, 127_18, 19, 20; a few pictures of the older clips have the same fault and are as CJ judged them) | a few pictures a swing |
| A sole the capture puts under the floor is lifted onto it, one number a footfall | 5 cm at most (104) |
| Every start, stop and turn also in a mirror, so that either foot can be first | |
| The last 0.4 s of a stop slowed to nothing | under 0.2 m/s |
| The stand (143_42, 1.4 s) goes round, its ends' difference spread over it | under 1 cm |
| Played 0.85 to 1.2 times as fast, steps of a start and a turn up to 1.25 times as long, to fit 4.5 m/s and CJ's 7 m/s2 | |
| A turn of less or more than the recorded 185 degrees: the turning scaled. The whole turn runs 2.5 times as fast as recorded (slider `FEEL.turn`; CJ, 23 Dec: at the recorded speed "he looks like he's being really polite at a restaurant"), and in it he hears the stick all the time, not only at the start and at 70% of a step | |
| The braking steps of the turn only 1.3 times as fast, and up to 2.1 times as long, begun at a later landing: at 2.5 times they were steps of 0.08 s (CJ, 23 Dec: "dainty little steps") | 2.8 steps to turn back, was 4.8 |
| A planted foot more than 4 cm out of his leg's reach is taken up and set down under him in 0.16 s, 7 cm high, instead of dragging: drawn by formula, no recording has it | only in fast flicks and changes |

**A bend starts off the outside foot.** What crossed his feet when the stick was flicked was the lean: it throws both feet outward, and the inside foot, landing first, came down across the other. So the outside foot comes down wide before the bend, off the inside foot he may only add 3 m/s2 of turning, and the last inside foot lands as if the bend were over. A held curve is not touched.

### All recordings in one pool, with tags (M197, 24 Dec; `tools/motion-oneshot/man-a/`)

Trial A2's man (branch `lab`, `work/11-researcher` and `work/20-researcher`) is the new body from here on. Many times a second he looks through every recording for the moment that fits best how his body moves now and where the stick wants him.

- **`clips.js` is the list the pool is built from.** Each part of each recording carries tags, as many as fit, each a little or a lot: casual, hard, run, cut, defence, walk, stand, stop. Every piece was looked at as a strip; what CJ said of it (M188) stands beside it. Change a tag there, then build again.
- **A tag leans, it never shuts out** (`lean` in `man.js`). What he is doing makes pieces that fit cheaper: L2 held, defence; standing, an easy stand; the stick held, turned gently or pushed part of the way, casual; thrown over, thrown back or off from standing at full push, hard, at once and for 1.4 s (about what a turn right round takes him to be running again). The longer he is in parts that do not fit, the dearer they get. A turn of up to 50 degrees at once counts as gentle.
- **With L2** the pace is 3 m/s and his hips are drawn to where he looked as L2 was pressed. Straight back there is no good recording of a slide.
- **Low hips while the stick is thrown about** are asked for from 0.87 m, the middle of the player's own feints 102_13, 14 and 16 (0.78 before).
- **Sources:** CMU, and the Open Motion Project, ACCAD, The Ohio State University (CC BY 3.0; it has to be named wherever this is shown). 102_29, the pivot, came over from Trial B, its first 1.15 s.
- Build: `node build-data.js GAME BVH-FOLDER A2-POOL pool.js` (A2-POOL: `pool-turns.js` in `lab`, for ACCAD's cleaned pieces), then `node build-page.js OUT.html`. Checks: `page-same.js` (is the page this man), `tune.js` (joins, defence without L2, how soon he is under way), `l2.js` (the eight ways with L2), `b-pieces.js` (Trial B's pieces in him), `measure.js`.

### The 180, started by a rule (M196, 24 Dec; Trial A4)

CJ steered three men behind letters and picked the one whose 180 is ordered, not found (topic 22 on `lab`). It is now in `man.js`, section "THE 180"; its settings are the line `const T`.

- **When:** a run of 2.8 m/s or more and the stick thrown right back (over 137 degrees), without L2. He plays on, 0.4 s at most, to the step that fits, then ACCAD Male1 C17 (`M1_C17x` in the pool, its right foot turned back) plays without a search. The search itself can never find that recording. In the first 28% he can call it off; at the halt (74%) the stick is heard again.
- **The stick is heard at once, as in A3.** That it is thrown back is known 0.06 s after it left the edge. By then the search has begun a stop; he goes back to the run he was in and starts the 180 from there. So nothing changes for a stick that is let go or thrown aside. Man A lived 10% faster to make up that time, and that made joints leap; it is gone.
- **The way out:** the search picks, old and new are mixed for 0.25 s, and the foot he stands on is held until the other one lands. Let go: the same, mixed for 0.4 s. A3's tags already make an easy stand cheap, so he comes up by himself; no step had to be worked out.
- **Arms at every change of piece:** what is left over is a turn of each arm bone that only gets smaller. Before, a hand could leap to the other side.
- **Tag `contact`:** a part that only makes sense against somebody, dear while `m.near` is not set (nothing sets it yet). Only 102_22 from 1.2 to 1.95 s has it.
- `retag.js` puts changed tags, and the 180, into `pool.js` without the recordings. Checks: `check-180/` (each file says what it does; `LAB=` a checkout of `lab`).

### The ball on the new man (M199, 24 Dec; Trial A5)

Ball trial F's dribble (branch `lab`, topic 23, version b: a hard turn waits for the ball) in Trial A4's man. CJ picked F for its long strides and for the hand change that waits. In files of its own: `ball.js` (the ball, the hand, what waits), `clips-ball.js` and `pool-ball.js` (the seven dribbling pieces, tag `dribble`: dear while he has no ball), `arms.js` (free arms).

- **How it goes together:** `Ball.go(ball, man, stick, dt)` steps both. The body is searched as ever; the ball is a free ball that a hand can only push; the arm on it is worked out. `Ball.take` takes it away. `Man.ahead` says where his shoulder and legs will be, an ordered 180 included, also one he still waits for.
- **No hand dribbles air.** Where a recording shows a dribbling arm (`ARMS` in `clips-ball.js`, marked by eye) a free arm is drawn: the average of the eight free arms in the pool whose legs, hips and trunk move most like his (`mend-arms.js`). It comes in and goes out as a turn. The arm that has the ball keeps the recorded one. Body, legs and the choice of piece are A4's to the joint.
- **An arm that lets go of the ball** is handed back to the man as a turn, with the speed it has. It is never longer than it is (F's was, 7% of the time).
- **The 180 with the ball:** the man is told when the ball will be back in his hand (`m.ballIn`) and takes the best step from then on, 0.24 s after he heard the throw at most (`T.ball`).
- **The ball stays low:** a push that would carry it over 1 m is dear (`high`, `wHigh`), and so is meeting it that high.
- **A low ball: he bends his knees** (`m.dip`, 25 cm at most). F only folded at the waist, missed a ball that bounced beside him by 8 cm, and it counted as lost.
- **Help** is worked out anew at each step from the ball as it would fly without any (`b.free`): nothing while that one is within his arm and 30 cm of trunk; what was given goes back; beyond that it is as good as lost and is brought just that near.
- **His own legs push the ball aside only softly** (8 m/s² at most, F 35 and more): the leg he kicks down in the 180 used to throw it out of the hand.
- **His stand:** once he rests in an easy stand he stays in it; its still stretch is played forth and back, slowly (`stay`, `sway` in `man.js`). Moments that lead to such a stretch are cheaper while he stands (`REST`).
- Build: `node build-ball.js POOL3` (lab, `work/23-researcher/pool3.js`), `node mend-arms.js` (after any change to the pool or to `ARMS`), `node build-page.js OUT.html`. Checks: `ball-check.js` (WHO `us`, `free`, `F` or `A4:<folder>`; `wild` is CJ's way to lose it) with `ball-table.js`; `check-180/ball.js`; `mended.js` and `ball-film.js` with `ball-strips.py` for strips. Results of CJ's presses: `node ../trial/read.js trial-a5.json DATA OUT`.

### Five mends CJ asked for on Trial A5 (M200, 24 Dec; Trial A6)

He marked four moments on Trial A5's page and sent a bug log for the fifth. Each had a cause of its own; nothing was cut from the pool and no pace was changed.

- **No 180 from a step backward** (`T.face`, `faces` in `man.js`): it begins only if he looks within 86 degrees of the way he runs. The recording comes to it running forward. Begun going backward he was spun half round his foot in 0.3 s, and the difference between his speed and the recording's was taken before he had turned, so 6 m/s too much was carried along. Of 200 throws right back, those that needed a turn of over 130 degrees were the ones over 5.2 m/s; the others need under 80, nothing lies between.
- **No ball slung** (`S.sling`, `calm` in `ball.js`): a ball too far out in the hand is brought in, one at his chest pushed off, only until it moves at 1.8 to 2.8 m/s against him. It had no top speed: up to 7 m/s, and he let go of it like that.
- **He waits for a ball he would leave behind** (`away`, `S.leave`, `S.waitFar`): also when the stick is turned too little to count as a hard turn, if the ball would come to his hand over 0.8 m from him. 0.28 s at most, only for a ball he pushed himself.
- **The free arm makes room** (`freeArm`, `S.behind`, `side`, `room`): its hand goes 25 cm behind his hips at most (a runner's: 29 in 99 of 100 pictures) and stays on its own side there; its forearm keeps clear of the ball arm's. It eases in and out. Only drawn: the search and the ball do not see it, so alone it changes nothing about his way or the ball's until the ball goes over to that hand.
- **He stands still as he dribbles** (`calmOf`, `S.quiet`, `wQuiet`): after the hand let go, the place it was meant to be followed the ball down to 0.69 m, lower than his arm reaches; as he then went for the ball his trunk bent down to that place, though the ball came up to his hand by itself. Now the trunk goes only as far as the meeting needs, and meeting it a little later is cheaper than bending. In full under 2.6 m/s, gone at 4: a jog bends as before.
- Checks: `man-a/check-marks/` (`marks.js` his moments, `tab.js` and `rate.js` random sticks, `turn180.js`, `stand.js`, `walk.js`; each says how at its top; the first argument is a folder with a man, so an older one can stand beside). `node build-page.js OUT.html` builds Trial A6 with A5 beside it (`trial-a6.json`); `trial-a5.json` as second argument builds A5.

### How he carries himself, two ways (M201, 24 Dec; the page "How he carries himself 1")

CJ, on the man in the game's full body: elbows tucked, short arms as he takes off, knees in as he stands. Measured against the real men in the pool at the same speeds (`check-carry/table.js`): A6 jogs with the elbows bent 106 degrees, the hands 114 cm up and 35 cm ahead of his hips, swinging 27 cm. ACCAD's two men: 76 degrees, 96 cm, 3 cm, 57 cm. In the full body A6's free arm lay over 1 cm inside the trunk 39% of the time.

- **Way one, worked out** (`carry.js`): a layer after the man and his ball. It changes the arms that have no ball, and the feet and knees of the stand; it writes only `m.carry`, so his way, his trunk, his hips and the ball are A6's to the bit. An arm goes forward as the leg across from it does, so a long stride has a long swing and a short step a small one, in the recording's own time. Four ways of carrying himself are mixed by what he does (stand, ready, run, the drive of a start); in a cut, the 180 and L2 most of the recorded arm stays. The upper arm goes out as far as it needs to clear the trunk of the game's body (`RING`, out of `src/charrig.js`) and the ball arm.
- **The stand in way one:** ankles 33 cm apart, the knees over them. A foot is moved only in the air: on its last step as he stops, or with a small step of its own. On the floor it stays.
- **Way two, other recordings** (tag `open` in `clips.js`, `wOpen` in `man.js`, 0 is A6): running, starting and standing he leans to player 102 and ACCAD's two men. Stands are tagged one by one, by where the knees are: leaning to those men alone brought stands with the knees 14 cm inside the feet. 102's dribbling arms get a free arm made only out of these men's (`node mend-arms.js open`, `arms-open.js`).
- **The game's full body on a trial page:** `"body": true` in the trial's json (`fullbody.js`; `src/charrig.js` and `src/sbody.js` go in as they are).
- Checks, in `check-carry/`: `table.js` (against the real men; `ball`), `same.js` (way one beside A6), `leaps.js` (leaps, arms in the trunk, foot slides), `pieces.js` (what way two is made of, how he goes), `flick.js`, `strips.py`. `node build-page.js OUT.html` builds this page (`trial-c1.json`).

### He sprints on R2 (M203, 24 Dec; the page "Trial A7")

P of The sprint 2 (`lab`, topic 29) in way one of M201. Without R2 he is that man to the bit.

- **The stride** (`man.js`, `next9`, `poseN`, `sprint-cycle.js`): one more piece of his pool, written 2 s ahead while he runs. Every picture comes out of the one before, so he can be asked for something else at any moment. `X9.top` 7 m/s, 5% less with the ball. T's stride is left out.
- **The off hand** (`carry.js`, `S.sprint`, `fast`; `Man.sprintRow`): in the sprint an arm with no ball is `carry.js`'s alone. It swings in time with the stride and as far as the step is long, in full from a step of 2 m, 0.8 of that beside the ball. P swung in full from the first step of 0.9 m, so his hand had to go twice as fast there. The strides still carry P's arms, and only the ball's arm shows them.
- **The ball clear of his head** (`byHead`, `S9.head`): the push is chosen knowing where his head will be as the ball comes up. Bent low, a ball as high as at full speed came up beside his face; now it is pushed lower and a little wider until he is up. At full speed it is P's.
- **He bends while the ball is out** (`bendTo`, `S9.spare`): as far toward the stick as still leaves his hand on the ball when it is back. A hard turn waits, as before.
- **R2 answers from any stance** (`wFaceFast`): with the stick behind him the search chose a recorded run backward and stayed in it, so he never faced the way he was to sprint. While R2 is held, facing the stick's way counts from the first moment. With the ball he also stood still in the middle of a 180 to wait for it, and began a sprint the old way while a turn waited; both are gone.
- Checks, in `check-sprint/` (each says how at its top; `LAB=<a checkout of lab>` puts H, P and T beside him): `same.js`, `hand.js`, `face.js`, `turn.js`, `press.js`, `ball.js`, `wild.js`, `again.js`, `strip.js`, `page.js`. `node build-page.js OUT.html trial-a7.json` builds the page. `page.html` now has R2, a court long and a camera that turns: an older trial built again gets them too.

### F stands with the ball, one stand (M209, 27 Dec; the page "F, part 1: idle")
`tools/motion-oneshot/man-f/`. **F is the master copy:** `man3.js`, `hand.js`, `pool3.js` are Ball trial F's (branch `lab`, `work/23-researcher`); man3.js only hands out a few more of its own names; hand.js has lines that count only while `b.still` or `b.calm` is set (standing, stopping), without them it is F's (`same.js LAB`: 0). `stand.js` lies round him.
- **When:** stick at rest and slower than 1.2 m/s, or already under 3.2 m/s if his braking recording would take him lower than the stand (`sinks`): some of them crouch 20 cm deeper and come up again, and that was a shoulder that dropped in some stops. His search stops, he comes over the foot he has down, the other steps to its place, turned as little as can be. One stand, turned round for the left hand; a hand change turns it round.
- **What:** the mean of 27 pictures (0.45 s) of 102_20, the recording CJ picked as "I", so nothing turns or repeats. Written as F writes any picture (a recording's frame plus a difference), so he goes out of it by F's own search in the step the stick goes over.
- **Not from the recording, ours:** hips 1.5 cm lower, knees 4.5 cm further out, face level. His hand's push goes through all of him a little later (hips down, trunk forward and over to the ball, the other shoulder up). His weight goes from foot to foot, he breathes, looks about: slow sines whose times do not fit together.
- **The ball** in the stand: met further ahead (0.48 m) as in I, a little higher and held for less long than F alone; then the arm is long enough and does not pull the shoulder down. He lets it go further out than he meets it and brings it back in his hand; place, height and time are new for each bounce (`bounce`). The palm goes round the ball by how fast the ball rises or falls (`grip`), so it cannot jump. All this only once he is in the stand (`still.in`); while he settles his hand holds the ball back as F's does, or it rolls on past him.
- **Stopping** (stick let go for 0.08 s, not yet in the stand): `b.calm`, the trunk no longer leans one shoulder after the ball.
- **The free arm** is in front of him, not across as in I, where it lay on the ball; it opens before the ball comes near (`clearOf`).
- `node still.js` (60 s after a run, a stop, a turn, a hand change), `same.js` (moving he is F: 0), `record.js` and `strip.py` (strips), `rounds.js` (his list of 27 Dec, a number a line), `build-page.js LAB OUT`, `page-test.js`.
- **Locked, 27 Dec** (CJ: "i'd say this is a very solid stopping point"): `node lock.js` plays a minute after a stop, a turn and a hand change against `lock.json` (every joint and the ball within 5 mm, and the numbers of `still.js`); `lock.js broken` shows that it catches a change. Run it after every later part of him. The picture is `strips/minute.jpg`.

### F comes to a stop, planned once (M210, 27 Dec; the page "F, part 2: the stop")
In `man-f/stand.js`, "THE STOP". Before it, F's search went on choosing braking recordings until he was slow, and some of them crouch or lunge.
- **When:** the stick let go for 0.045 s and faster than 0.35 m/s. The pool is not asked again until the stick goes over; then it is F's own search in that step, from where he is.
- **The plan** (`planStop`): a few thousand ways to stop are weighed at once: how long, how far, turned how much, two to four steps and when each foot lands. It costs when a foot is out of reach of his hips, when both are in the air, when a foot goes too fast, through the other leg or through the ball's way, and when the ball that is out of his hand comes back somewhere else than beside him. The last two steps are the stand's own feet.
- **Drawn** (`stopStep`): hips on that road, a foot that stands stays where it is, its heel comes up as he leaves it behind; trunk and arms go from the running pose to the stand's once, not past it (`P.more`), sitting back a little against the braking. No recording under it: the braking steps are made by me.
- **Three speeds** (`P.time`, `P.half`): casual under 2.7 m/s, full above, quick with L2 held (`step`'s `l2`), also when L2 comes within the first 0.25 s of the stop.
- **The ball** (`hand.js`, `b.still.stop`): the ball is pushed to where he will be (`aheadStop` knows it to the step), the hand stays above its middle, the arm keeps its bend, he does not change hands by himself.
- `man('before')` (`StandOf(F, ball, { stop: false })`) is M209's man, to the last digit. `lock.js` holds him to `lock.json`, and the new man to him from the moment he stands.
- `node stops.js [before] [l2] [OUT.json]`: the 24 stops against the lines of the task, and pictures for `strip.py`.
- **Locked, 28 Dec** (CJ: "yup seems good now", "honestly nothing stands out in the stand and transition to it"): `node lock-stop.js`, the 24 stops with and without L2 against `lock-stop.json` (every joint and the ball within 5 mm, every 0.1 s for 2 s); `lock-stop.js broken` shows that it catches a change. A later part that changes how he moves before the stick is let go (turns, the run) moves these stops too: then CJ looks at the stop again and it is written anew.

### F sets off, his first steps ours (M212, 28 Dec; the page "F, part 3: setting off")
`man-f/start.js`, a layer round `stand.js` (which only hands out `place`). Before it F's own search picked the start, out of recordings that sit down first, fold over or turn round tall and stiff.
- **When:** the stick goes over while he stands or stops. Let go in the middle of it: the stop, as from any run. Sent another way (over 0.8 rad) under 3 m/s he sets off anew from the feet he has; faster than that it is a turn, and turns are F's.
- **His way:** hips go where the stick says from the first step of the clock (`drive`: up to 8.8 m/s², less for a stick half over), facing comes after (`S.yaw`). Straight behind him he turns over the foot that steps.
- **His feet** (`times`, `phase`, `landing`): the foot in the air, or the one nearest to where he goes, steps first and goes there straight; the other pushes and lets go before his leg is too short for it (`reach`). Short quick steps, the recording's own by the fifth (`S.first`). A foot lands at a place in the world and stays there.
- **Trunk, free arm, how a leg swings:** one stride of a recorded run or walk of the speed asked (`GAIT`: 16_33, 16_31, 16_21, 143_42, 16_35, 143_01, 16_46), made to join on to itself and played as fast as his steps come. What he was before fades out of it; he leans into it as hard as he speeds up. **The first steps are made by us, not recorded.**
- **After the fourth step** F takes over in that recording at that picture (`hand`). His run is F's.
- **The ball** (`hand.js`, `b.off`, numbers in `START.ball`): `ahead` knows where he will be, so it is pushed there; held shorter, let go beside him or in front; the hand stays above it; the shoulder does not dive after it (`dive`), so the help on a ball that comes up short begins at 10 cm, not 30 (`short`); he does not change hands by himself unless his own hand has missed it. Fades out in 0.4 s after F has him. A push that slipped off half done still comes up 0.6 m high (`least`, counted in `b.lifts`: 0 in five rough minutes).
- `man('part2')` is the man before (6a5d953). `lock-stop.js` plays the stops from his start; `same.js` is about him.
- `node starts.js [part2] [OUT.json]`: 16 starts, four half over, four out of a stop, each at six moments of the bounce, against the lines of the task; `sheet.py` draws them under each other (`strips/starts-*.jpg`). `node wild.js`: pushed in the middle of a stop, and five minutes of a rough thumb.
