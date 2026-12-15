# ZBall animation brief (for an outside rig chat)

Taken from the repo (github.com/zexau/zball, main plus the `uk73d9` foot-skate branch), not from memory. File names are real; "our reading" marks opinion.

## 0. One-paragraph picture
ZBall is a browser basketball game (Three.js, Rapier physics, no build step). The body is a **procedural stick skeleton rebuilt from scratch every frame**: physics owns where the body is, `anim.js` produces a pose from velocity and state, `skeleton.js` turns the pose into joints with two-bone IK, and cylinders and spheres draw it. No GLTF, no `THREE.Bone`, no skinning, no clips. The one mocap-driven move is the jump shot.

## 1. The rig
- **Built in code, plain meshes.** `skelRig()` in `src/skeleton.js` makes a `THREE.Group` of 16 unit-cylinder meshes (bones, 8 sides) and 14 sphere meshes (joints) plus a head sphere and a nose sphere. Each frame `skelDraw()` stretches each cylinder between two joint positions (`setFromUnitVectors`). There is no bone hierarchy: joints are world positions recomputed each frame.
- **Joints solved per figure (23 points):** pelvis, chest, neck, head, nose; per side hip, knee, ankle, toe; shoulder, elbow, wrist, palm, fingertip. Drawn: 16 bones. The wrist is a real hinge (flex angle, or a full 3-axis hand direction for the shot).
- **Proportions come from height and wingspan** (`skelBuild(H, W)`): fractions of height (shoulders 0.82 H, hips 0.52 H, thigh 0.245 H, shin about 0.24 H, hand 0.108 H, head radius 0.062 H). **The arm length is not free:** it is the game's reach model (`reach.js`), so a drawn hand can touch exactly what the game lets that player touch. Builds range about 1.65 to 2.25 m; each player keeps their own body and colour.
- Two-bone IK with a pole vector (`ik2`), a shoulder "shrug" that lets the shoulder rise up to 0.06 H toward a far target, and a cap on how fast the elbow can swivel (0.12 rad per drawn frame) so it cannot flip sides.

## 2. Current approach: how poses are produced
Per frame, per figure (you, teammate, defender, help defender; in practice up to four):
1. `animDrive()` (`src/anim.js`) reads the sim: velocity, yaw, stance (square, defend, jog, sprint, protect), grounded, planted, ball state, shot clock `u`, gather progress, pivot foot.
2. `animStep()` builds a pose in the character's local frame: pelvis position, hip yaw, torso pitch/roll/yaw, head yaw, two foot targets, two knee poles, two hand targets plus weights, elbow poles.
3. `skelPose()` (`src/skeleton.js`) solves legs and arms with IK to those targets, and the game's own hand markers (dribble, hold, reach, block) override the hands.

**Techniques in use (all procedural unless stated):**
- **Gait: the "classic" stride wheel.** Phase advances with distance travelled; each foot is placed relative to the hips, swept back during stance and eased forward in swing:
```js
const stepLen = Math.max(0.25, (0.45 + 0.24 * sp) * (1 - 0.45 * S.slide) * sc * AP.animStride);
const duty = animLerp(animLerp(0.62, 0.24, animSmooth(1.8, 6.5, sp)), 0.5, S.slide);  // share of a step a foot is down
S.phase = (S.phase + sp * dt / (2 * stepLen)) % 1;
const A = Math.min(stepLen * duty, (S.slide > 0.5 ? 0.11 : 0.15) * H) * k;  // half the planted foot's sweep
// stance: along = A*(1-2t) ; swing: along = -A + 2A*smooth(t), lift = sin(pi * t^0.75)
```
- **Two yaws:** legs follow travel, shoulders follow facing, twist spread down the spine; gait is picked from the angle between them (run under 60 degrees, slide 60 to 120, backpedal over 120, crossover when sideways and fast) with hysteresis.
- **Smoothing and blending:** critically damped easing (`animDamp(cur, target, rate, dt)`), smoothstep weights, "inertialization" at foot switches (keep the old-to-new offset and decay it at `exp(-16 dt)`), a hip-speed limit (`animPelvisRate` 2.5 m/s), a leg-reach clamp that lowers the hips or pulls a foot in, lean from eased acceleration.
- **Hermite keyframed moves** (`src/moves.js`): `trackMake/trackAt` cubic Hermite tracks with named marks (release, apex). Used for the dunk and layup hand paths, the shot gather and the raised block arm.
- **Mocap-fitted curves for the jump shot only.** A CMU capture is retargeted onto our skeleton, fitted to Hermite tracks (`tools/mocap/build-shot.js`, output `src/shotref.js`), played on a clock that lines the capture's take-off, release, apex and landing up with the game's (`shotClockMap` in `src/shotpose.js`), and blended in over the procedural pose:
```js
w = animSmooth(0, 0.2, S.airT); wb = animSmooth(0, 0.08, S.airT);        // arms 0.2 s, body 0.08 s
R = shotRig(shotRefJ(tm, lefty), H);                                     // reference joints -> rig numbers
P0.pelvis = B3(P0.pelvis, R.pelvis);  P0['foot'+s] = B3(P0['foot'+s], R['foot'+s]);  // etc. for every channel
```
  The clip is held at its last pose and faded out over 0.35 s. Every deviation from the capture is a listed "form correction". `npm run check:shotref` and `check:shotlive` compare every drawn joint to the reference by RMS and max error.
- **Dribble hand:** the ball is simulated by physics, the hand is drawn to follow it (hand speed cap `dribbleHandSpeed` 11 m/s for 1.9 m, elbow kept bent). Hand-change (crossover) catch and carry points come from capture data.
- **Checks, numbers first:** `check:pose` (hips not on the floor, nothing through the floor, bone lengths kept, every viewer entry, every frame), `check:crossover`, `check:gather`, `check:dunk`, `check:footskate`.

## 3. Motions today and their state
| Motion | How it's made | State / known problems |
|---|---|---|
| Idle, walk, jog, sprint, backpedal, slide, crossover step | Classic stride wheel (above), stance shapes | **Planted feet slide (section 6).** Walk: the world-planted "stride gait" (PR 215) was shelved on CJ's call (14 Dec; PR 234) because its arm swing looked like "karate chops"; the classic walk is the only one in play. |
| Plant, cut, slide reversal | A world-locked plant foot for 0.06 to 0.45 s, then inertialized push-off | Works only when the sim flags a plant and speed is above 0.8 m/s; p90 foot slide about 80 cm on cuts |
| Pivot foot | Foot locked in the world, free foot steps on an arc (`src/pivot.js`, `anim.js`) | The one place feet are close to real (6 cm slide in bot games) |
| Jump, air, landing | Procedural tuck, knee dip on landing scaled by fall speed | Basic |
| Jump shot | **CMU mocap**, retargeted and fitted | Best motion in the game; one capture subject, knees stay bent in the air, set shots and free throws on the floor are still procedural |
| Dribble moves (control, crossover, between the legs, behind the back, hesitation, spin) | Ball physics plus hand-follows-ball; catch/carry points from capture | Crossover hand fixed 15 Dec (palm to ball 0.15 to 0.18 m, checked in 60 live crossovers); body stays procedural. Separate standalone prototype in `demo/dribble/` (ball-first solve, planted feet, PD momentum layer) is not in the game |
| Dunk, layup, **gather** | Hermite keyframes (`dunkMove`, `layupMove`) plus a gather phase (hips sink 9 cm, speed brakes to 70%) | **The gather has no foot logic**: the feet keep running the gait while the body glides in, no penultimate step, no plant (section 6) |
| Passes, catch, rebound, block, poke | Procedural arm targets (`handTargets`, `armRaiseTip`) | Arms only, legs keep the gait |
| Animation viewer | Tools > Animations: about 30 scripted-bot demos plus every dribble move, slow motion, cameras, debug readout | Dev tool |

## 4. Control: who drives what, and online
- **Players and bots press the same buttons.** `applyControl(inp, now)` (`src/control.js`) takes one pad-shaped object (left stick, sprint, protect, jump, shoot, pass, right stick) from a gamepad, keyboard or a `Bot`. Bots use the same path as humans.
- **Frame order** (`src/loop.js`): input, then fixed physics steps (120 Hz, `P.hz`, accumulator), then the render frame interpolates the last two physics states, then `updateAnim(dt)` builds poses, then `drawSkeletons()`. Animation is **drawn only**: it reads sim state, never writes it, uses no `Math.random`, and the headless sim runs without it. Physics accelerates a body at 38 m/s2 and stops it at 50 m/s2 (real athletes peak around 9.7), so the sim's motion is far snappier than any legs can follow.
- **Online** (`src/net.js`): host-authoritative PeerJS/WebRTC. The host sends 30 Hz snapshots (ball, players, hoops, game state, builds); the guest steps no physics, interpolates between snapshots and **runs `updateAnim` locally from that state**. No pose data is sent, so any pose must be a pure function of replicated state. `npm run check:snapshot` draws guest frames from host snapshots mid-shot, dunk and pivot with no browser.

## 5. Outside clips: what is used, licences, Mixamo
- **CMU Graphics Lab Motion Capture Database** (BVH conversion by cgspeed, via github.com/Shriinivas/cmubvh): subject 124 trial 05 "Basketball Jump Shot" (drives the shot); subject 06 dribbling/crossover clips (06_12 to 06_14, catch/carry points); subject 124 clips 03, 04, 06 (shoot, free throw, layup) noted for later; CMU run/jog/walk (subjects 09, 16, 07) used only as a foot-skate yardstick. Licence: CMU states no restrictions on use of the original data; the credit line is kept in `src/shotref.js`. One subject per motion.
- **BallPlay-M** (released with SkillMimic, CVPR 2025; its repo is Apache 2.0): ball and hand tracked together, 60 fps. Used for **measurements only** (palm position at catch, palm to ball distance, hand speed), not played back. Our notes cover 12 hand switches from one performer of unknown height (assumed about 1.77 m). The dataset's own terms were not separately checked in the repo.
- **Published lab numbers** (Hirata 2011 dribble timing, Okazaki and Rodacki 2018 and Cabarkapa 2022 shot angles, combine data) are used as reference bands, with sources in `data/reference/sources.json`.
- **Raw BVH files are not committed**; only the fitted curves are.
- **Mixamo-style clips:** the repo has none and no docs about Mixamo. Facts only: our rig has no GLTF/FBX loader, no skinned mesh and a different skeleton (23 points, no hand or foot bones beyond the toe), so a clip would need retargeting onto it, which is exactly what `tools/mocap/extract.js` already does for BVH. Mixamo's licence is Adobe's, not checked here. Nothing in the project forbids outside clips, and the project's own rule is that a clip needs a recorded source and licence, and every deviation from it is listed.

## 6. Known problems, from `docs/research/foot-skate.md` (15 Dec, issue #271, measured on the drawn joints)
- **Every planted foot slides, all the time.** Real planted foot (CMU run/jog): 3 to 5 cm over a whole stance (walk 7 to 10 cm). Game: **36 to 69 cm.** Jog at 4 m/s: planted foot glides forward at about 2 m/s; sprint at 6 m/s about 2.4 m/s. Walk 45 cm, cut 49 cm (p90 80 cm), stopping: body moves 2 to 9 cm while the foot slides 14 to 26 cm.
- **Cause: the gait draws feet relative to the hips and never ties a foot to the floor.** The sweep `A` is capped at 0.15 H (0.285 m at 1.9 m) but zero skate needs 0.4 to 0.7 m. The closed-form model reproduces the measured foot speed within 0.03 m/s. A jog's stance foot moves at about 55% of body speed, sprint 40%, whatever the build.
- **Gather:** 45 measured gathers, planted-foot slide median 59 cm (40 to 85), a foot sliding in 67% of frames (jog layups 85 to 100%). No penultimate step, no plant before the jump. Proposed (not built): plant the stance foot in the world in the gait in play, then author the last two steps on top.
- **Stale claims:** `docs/movement-animation.md` says "feet never skate" and `dunk-approach.json` mentions a `gPen` stride that does not exist in the code.
- **Crossover hand (fixed):** the receiving hand used to be 26 to 38 cm behind the ball, then snapped 14 to 21 cm in one frame; fixed by giving the receiving hand its own catch point from the push.
- **Walk revert:** world-planted stride gait (PR 215) had planted feet but dragged them past 0.27 H and gave "karate chop" arms; shelved, classic restored (PR 234).

## 7. The look
- **Camera:** orthographic isometric by default (35.26 degrees, true isometric; yaw snaps in 90 degree steps; about 13 m of court visible vertically), with an optional perspective follow camera (FOV 50). Players are small on screen: an 1.9 m body is roughly 1/7 of the screen height.
- **Art style:** arcade, flat-lit, stick figures: coloured cylinder limbs, cream joint spheres, coloured head sphere with a small nose sphere for facing, drop shadows. Team body colours, per-player head shade.
- **Proportions:** realistic (anthropometric fractions, real height and wingspan per player, 1.65 to 2.25 m), not stylized. CJ's brief: realistic feel, arcade display.
- **Held to by CJ:** numbers over pictures (checks against reference data, not eyeballing), real-world accuracy for how moves look, and "descriptions are intent, not specs".

## 8. What we think causes the rigidity (our reading, not proven)
1. **No contact model in the gait.** Feet are offsets from the hips, so legs look like they pedal under a gliding body. This is the measured, biggest item (section 6) and the likely main cause of "slidey" and stiff.
2. **Sim motion is much snappier than legs can follow** (38/50 m/s2), and the pose is a pure function of the current velocity eased at rate 18. So starts, stops and cuts happen with no preparation (no anticipation, no push-off, no weight shift) and no follow-through. Real bodies lean and step before and after a change of speed; ours is drawn after the fact.
3. **Each part is its own layer with fixed timings** (gait, plant, pivot, gather, shot, dribble hand, block arm), blended by hand-made weights and decays. Handoffs between layers (gather to take-off, shot exit, dribble to shot) have needed many one-off smoothers. No shared motion state or transition system.
4. **Mostly authored sine/smoothstep curves, one mocap subject.** Only the jump shot has real motion data; walk, run, plant, gather and dunk are hand-authored, and the one earlier attempt at a better gait was dropped for arms that looked wrong.
5. **A very thin body** (stick bones, no torso volume, no hand or foot articulation) shows every joint error. Visual only, but hard to hide small errors.
6. **Hard limits on the drawn pose** (leg reach clamp, hip speed limit, hand speed caps) protect from stretching but also flatten motion.
