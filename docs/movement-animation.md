# Basketball movement for procedural animation

Research for the animation work: how real players move their feet, hips, shoulders and arms in
the moves ZBall already simulates (or soon will), and how a procedural, auto-rigged body can
produce each move from the physics state alone. It is written for three pieces of work that run
in parallel:

- **The stick skeleton** (joints, two-bone IK, hand targets): Part 3.1 and the "Rig" lines of
  each move in Part 2.
- **The locomotion base** (procedural cycles from velocity and stance): Part 3 is the recipe,
  Part 2 says what each gait must look like, Part 4 covers the transitions.
- **The reach-for-ball state**: Part 3.8 (arms) and Part 5.

It builds on [stance-and-movement.md](stance-and-movement.md), which settled *how fast* players
move in each direction and *when* they plant and turn. This file is about *what the body looks
like* while that happens. The animation layer never changes gameplay: physics decides where the
body is, the rig only draws it (see "Ground rules" below).

## The short version

- **Physics owns the root, animation owns the limbs.** The capsule's position, `pl.vx/vz`,
  `pl.yaw`, `stance.mode`, `pl.plantT` and `pl.grounded` are the only inputs. Nothing in the
  rig feeds back into movement, so outcomes stay "stupid predictable" (design principle 1).
- **Two yaws, not one.** Facing (`pl.yaw`, where the chest points) and travel (the velocity
  direction) are already separate in the sim. The legs follow travel, the torso follows facing,
  and the twist between them is spread down the spine. That one rule produces slides,
  backpedals, crossover steps and the slide-to-sprint turn without separate clips.
- **Gait is chosen from the angle between facing and travel, and from speed.** Under about 60°
  it is a run, from about 60° to 120° a slide (push step), over 120° a backpedal. A sideways
  move above slide speed, or with the hips open, is a crossover step. Part 3.2 has the table.
- **Stride phase advances with distance, not time** (the "stride wheel"). This keeps the
  cadence tied to the ground the body covers, but it does **not** stop feet skating: the classic gait
  in play draws feet relative to the hips and caps the stance sweep at 0.15 of height, so a planted
  foot glides at 40 to 55% of body speed (36 to 69 cm per stance against 3 to 5 cm in real running
  capture). Measurements, cause and proposed fixes: `docs/research/foot-skate.md`. Stride length grows
  with speed first, then cadence takes over near sprint speed.
- **Classic gait is the only gait in play (CJ, 14 Dec).** `AP.animClassic` is forced true (a saved value is ignored) and has no UI. The world-planted stride gait of PR 215 (and the `Built` notes below on stance/swing feet) stays in `anim.js`, unused, because a later mocap-driven rework may reuse it. It was shelved because the arm swing looked like karate chops; a stride gait must get its arms from capture data, not from the stride wheel.
- **The planted gait (T30, 16 Dec), selectable beside classic.** Animation panel > Gait: Classic (the default) or Planted.
  It is the motion sandbox's foot model (`tools/anim-sandbox/`) in `anim.js` (`animPGParams`, `animRunLeg`, `animPGFeet`,
  `animPGSync`): each foot is fixed on the floor while it is down (place, direction and angle) and swings to a spot predicted
  from the game's velocity; cadence and duty come from measured walking and running laws, not from distance; running feet follow
  the measured thigh and knee curves, land heel first and roll onto the ball at push-off; a foot lifts at toe-off when the leg is
  at full stretch. Hips, torso, arms, pivot, cut plant, air, shots and the gather are the same layers as classic, on top. The
  skeleton takes two optional pose fields for it, `footYawL/R` and `footPitchL/R` (classic leaves them unset and draws as
  before). `ZBALL_GAIT=planted` runs any tool in `tools/` on it. Measured: `mediator/TASKS-archive.md` T30 Results.
- **The new body (T30 step 4, 16 Dec).** With Gait on Planted every figure is drawn as the sandbox's character: its proportions
  (`sbDims`, the sandbox's `dims()`) and the design chat's skinned low-poly body (`src/charrig.js`, 19 bones). `skelPose` solves the
  game's pose on those proportions and `sbJointsFrom` (`src/sbody.js`) turns it into the sandbox's joint object, which drives the body;
  the stick joints are still placed (hidden) so the tools that read them check what the body follows. Built the first time it is drawn,
  never at load (a mesh made at load would move the seeded headless sim). The pose layers are still the game's (`anim.js`): the
  sandbox's layers then followed (T30 steps 5a to 9, 16 Dec): hips (height, walk vault, spring-mass run bounce, sway), trunk (lean from
  speed and acceleration, bank from the path's curve, hip twist, chest counter-rotation), pelvis roll and tilt (pose fields hipRoll,
  hipPitch), knee aim, head lead, arms (animPGArms; slider animPGSwing), a body turn-rate limit (animTurnRate) and planted feet that pivot
  on the ball. Each is on top of the game's own layers (stance, pivot, cut plant, landing, shots, ball hand), which still take over.
- **Built (anim.js):** each foot is `stance` (locked at a world point, heel rolls up when far behind the hips) or `swing` (eased from its liftoff point to a landing spot predicted from velocity). The stride wheel decides when; a start has a minimum cadence, a stop or turn on the spot finishes the step then steps any foot left out of place back under the hips. Duty drops with speed (flight phase at sprint) and a stance never covers more than 0.58 H.
- **Feet are planted in world space and solved with IK.** Each foot is either locked to the
  floor or swinging toward a predicted landing spot. The landing spot comes from the velocity at
  touchdown, so it stays right when the player changes direction mid-stride.
- **Lean comes from acceleration, smoothed by a critically damped spring.** Real tilt is about
  `atan(a / g)`. ZBall's accelerations are game-fast (38 m/s² `accel`), so the rig needs a
  "felt acceleration" gain and a clamp, or every start would tip the body 75°.
- **Discrete moves are short overlays on top of the cycle.** A plant, jab, drop step, pivot,
  euro step, closeout chop or jump stop is a scripted foot sequence of 0.1 to 0.5 s, triggered
  by a sim event, blended in and out with inertialization. The base cycle never has to "know"
  about them.

## Ground rules from the design principles

1. **No root motion.** The sim moves the capsule; the rig never moves it. If a move needs the
   body to travel (a drop step, a euro step), the sim must move it and the rig follows.
2. **Animation is cosmetic and deterministic.** It reads sim state and its own smoothed state.
   It does not read input directly and does not affect the headless sim (`npm run sim` should
   not need the rig at all).
3. **Every feel value is a slider** (principle 7): stride lengths, lean gain, pelvis drop,
   spring half-lives. Part 6 lists them.
4. **Log what it decides** (principle 8): gait changes and discrete moves get a line in the
   session log under an `ANIM` tag, with the reason (`gait slide -> crossover: 2.9 m/s sideways,
   hips open`).

---

## Part 1. What the body does in every basketball move

These apply to all moves below and are the defaults the rig falls back to.

### 1.1 The athletic stance

Every coaching source starts here: feet a little wider than the shoulders, knees bent, hips
back ("sit"), back fairly straight, weight on the balls of the feet, head up
([Breakthrough Basketball, step slide](https://www.breakthroughbasketball.com/defense/step-slide);
[Breakthrough, closeouts](https://www.breakthroughbasketball.com/defense/keys-close-outs)).

For the rig (starting values, not measurements):

| Pose value | Upright jog | Athletic stance (square, defend) | Low stance (closeout end, post) |
|---|---|---|---|
| Pelvis height, share of standing hip height | 0.97 | 0.85 | 0.78 |
| Feet apart, share of shoulder width | 0.7 (in line when running) | 1.3 | 1.5 |
| Trunk pitched forward | 5 to 10° | 20 to 30° | 30 to 35° |
| Knee bend at rest | 10° | 40 to 50° | 60° |

A "non-weighted" stance matters for timing too. In a 1-on-1 study, defenders whose vertical
force stayed below 120% of body weight before moving started their step sooner and guarded more
successfully than defenders who were "loaded" on their feet
([Fujii et al. 2015, PLoS ONE](https://pmc.ncbi.nlm.nih.gov/articles/PMC4449124)). For the
rig, that is a small, constant up-and-down bounce on the balls of the feet in stance (about 1
to 2 cm at 2 to 3 Hz, a feel value), not a frozen pose.

### 1.2 Lean: the body tilts so the force goes through the feet

To speed up, slow down or turn, the ground force has to point through the centre of mass, so
the body leans. For a constant horizontal acceleration `a`, the lean from vertical is
`atan(a / g)`. Real numbers: a hard sprint start (about 5 to 6 m/s²) leans about 30°; a
3 m/s² change leans about 17°.

Cutting studies add the shape of the lean: athletes lean and rotate the trunk **toward the new
direction**, more as the cut gets sharper. In a 90° cut, trunk lean at first contact was larger
and the pelvis rotated about 35° more than in a 45° cut, and more thorax rotation toward the new
direction went with faster cuts
([Dos'Santos et al. 2018, *Sports Medicine*](https://link.springer.com/article/10.1007/s40279-018-0968-3)).
Wide foot placement plus sideways trunk lean is what produces a sharp cut (and also the highest
knee loads), which is why it looks so distinctive
([Dos'Santos et al. 2019, *Sports Medicine*](https://pmc.ncbi.nlm.nih.gov/articles/PMC6851221)).

### 1.3 Braking happens over two steps

For cuts of 60° or more, most of the braking is done by the **penultimate** foot contact (the
step before the plant), and the final foot both brakes and pushes off. For 45° or less, braking
is shared more evenly. Sharper cuts have lower entry and exit speed, longer ground contact and
longer deceleration
([Dos'Santos et al. 2018](https://link.springer.com/article/10.1007/s40279-018-0968-3)).

For the rig: a plant is not one pose, it is two footfalls. The step before the plant lands
ahead of the body with the trunk leaning back; the plant foot lands wide on the outside with the
trunk leaning into the new direction.

### 1.4 Speed comes from longer steps first, then quicker ones

In sprinting, faster runners mostly hit the ground harder rather than swing their legs faster:
swing time stays nearly the same across speeds while ground contact gets shorter
([Weyand et al. 2000, *J Appl Physiol* 89:1991](https://pubmed.ncbi.nlm.nih.gov/11053354/)).
Step length and step rate trade off against each other between athletes, with vertical take-off
speed the main source of the trade-off
([Hunter et al. 2004, *Med Sci Sports Exerc* 36:261](https://pubmed.ncbi.nlm.nih.gov/14767249/)).

For the rig, a usable curve (starting values, roughly matching an adult basketball player):

| Speed | Step length | Steps per second | Ground contact share of a step |
|---|---|---|---|
| 1.5 m/s (walk) | 0.75 m | 2.0 | 0.6 (walking: both feet down part of the time) |
| 3.0 m/s | 1.15 m | 2.6 | 0.45 |
| 4.5 m/s (`jogSpeed`) | 1.45 m | 3.1 | 0.38 |
| 7.0 m/s (`sprintSpeed`) | 1.85 m | 3.8 | 0.28 |

Step length = speed ÷ step rate, so only one column needs to be a slider; the rig derives the
other. A taller player gets longer steps at the same speed (scale by leg length, `P.height`).

### 1.5 Arms

Running: arms swing opposite the legs, elbows bent near 90°, which cancels the twist the legs
put into the trunk. Defending: hands active and at about shoulder width, one usually higher to
contest or deny the pass, the other low toward the ball. With the ball: the dribble hand follows
the ball anchor and the off arm is a bar between the defender and the ball (that rule is already
in [stance-and-movement.md](stance-and-movement.md)).

---

## Part 2. Move by move

Each card gives the real mechanics, what in the sim tells the rig the move is happening, and how
the rig makes it. "Facing" is `pl.yaw` (or `def.yaw`); "travel" is the velocity direction;
"angle" is the difference between them.

### 2.1 Defensive slide (push step)

**Mechanics.** Push off the trail leg (the one away from the direction of travel) and reach with
the lead leg; the trail foot then recovers toward, but never all the way to, the lead foot. Feet
stay wide and never click together. The feet point straight ahead (toward facing), not the way
of travel. Head and hips stay level, with no bob. Breakthrough Basketball argues against the
classic "step-slide" where the trail foot drags along the floor: dragging is friction, so the
trail leg should **push and leave the floor**
([Breakthrough Basketball, why not to step-slide](https://www.breakthroughbasketball.com/defense/step-slide)).
In lab terms, the first thing to fire in a side step is hip abduction torque, then hip, knee and
ankle extension, and the trunk accelerates sideways early
([Fujii et al. 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4449124)).

**Sim signals.** `stance.mode` is `square` or `defend` (or the defender with `def.stance !==
'open'`), angle between about 60° and 120°, speed up to about `moveSide × jogSpeed` (2.9 m/s).

**Rig.**
- Gait: two-beat cycle, lead foot then trail foot, both landing with toes along facing.
- Lead foot lands about 1.3 to 1.5 shoulder widths from the trail foot; the trail foot lands
  back at about 1.0 shoulder width. One full cycle (both feet) moves the body 0.5 to 0.8 m
  (a feel value), so at 2.9 m/s that is roughly 4 to 5 cycles a second.
- Both feet off the floor for a moment at the top of the push at high slide speed; at low speed
  the trail foot can stay down (a short hop is not needed).
- Pelvis: athletic height, no vertical bob. Sideways sway is small and leads the feet (the hips
  move first, the feet catch up).
- Trunk: upright-forward 20 to 30°, slight lean into the slide from acceleration only (Part 3.6).
- Arms: wide and active; the lead-side hand a little higher (it is the one that meets a drive).
- Feet yaw: locked to facing ±10°. This is what makes it read as a slide and not a jog.

### 2.2 Shuffle (short, quick steps in stance)

**Mechanics.** The same as a slide, but with short, fast steps used to adjust position or to
reverse: stay balanced, keep a base, react. A slide is for moving; a shuffle is for staying in
front. Coaches split the two by distance: shuffle and slide for short distances (roughly under
15 feet), crossover step or turn and run for longer ones
([Breakthrough, crossover step](https://www.breakthroughbasketball.com/defense/defense-crossover-step)).

**Sim signals.** Stance mode as above, speed under about 1.2 m/s, or frequent reversals of
sideways velocity.

**Rig.** The slide cycle with shorter steps (0.25 to 0.35 m) and a quicker rate, and both feet
mostly down. At near-zero speed it fades into the stance bounce from Part 1.1. A reversal of
sideways velocity is a **slide reversal** (see 4.3), not a new cycle starting from scratch.

### 2.3 Backpedal

**Mechanics.** Short, quick steps backwards, about 70% of forward speed with shorter strides and
faster turnover (from [stance-and-movement.md](stance-and-movement.md) Part 1.1). Weight stays
over the balls of the feet; the trunk leans *forward* over the feet, not back, so the player can
stop and come forward.

**Sim signals.** Angle over about 120°.

**Rig.** The run cycle played on a backward travel direction with step length about 0.7 of
forward at the same speed and a higher cadence. Feet yaw stays near facing (toes toward the play).
Trunk pitch stays forward even while decelerating backward: clamp the acceleration lean so it
never tips the trunk back past upright.

### 2.4 Crossover step (defensive) and turn and run

**Mechanics.** For longer or faster lateral moves a defender opens the hips toward travel and
crosses the trail leg over in front, while the **shoulders stay square** to the ball handler.
The best defenders use a "continuous crossover", upper body facing the handler and lower body
running, while still in front, not only after being beaten. To stop, the outside foot is planted
flat, pointing straight ahead, outside the knee and wider than the shoulders, hips low, no
shoulder sway. To change direction, the feet are repositioned and the player pushes off the back
leg and crosses over the other way. Turn and run is the next step up: hips *and* shoulders face
travel, for recovering when beaten
([Breakthrough, crossover step](https://www.breakthroughbasketball.com/defense/defense-crossover-step)).
The same site argues against the defensive "drop step" pivot in favour of a quick re-placement of
the feet with shoulders square and level and the feet barely leaving the floor
([Breakthrough, the defensive drop step is dead](https://www.breakthroughbasketball.com/defense/defensive-drop-step)).

**Sim signals.** Stance square or defend and sideways speed above slide speed, or the hips open
(`stance.open`, `def.stance === 'open'`); turn and run is `stance.mode === 'jog'` or `sprint`
right after a square stance.

**Rig.** This is the clearest use of the two-yaw rule:
- Pelvis yaw turns toward travel (up to about 70 to 90° off facing for a crossover, fully to
  travel for turn and run).
- Shoulders stay on facing; the twist is spread down the spine (Part 3.5). Head stays on the ball.
- The legs run a normal run cycle along travel at the run step length for that speed.
- Entry: the first step is the trail leg crossing in front (see 4.1, slide to sprint).

### 2.5 Closeout

**Mechanics.** Sprint toward a shooter, then chop the feet (short, stutter steps) or quick-stop
to kill momentum, finishing in a balanced stance with a hand up to contest, matching the shooter
"feet to feet" and "belly button to belly button"
([Breakthrough, 5 keys to closeouts](https://www.breakthroughbasketball.com/defense/keys-close-outs)).
The final steps are short and the hips sink; the trunk leans back to brake while one arm rises.

**Sim signals.** A defender whose speed toward its target is high and whose distance to the
target is small, so it is braking hard (the defender's decel), or an explicit closeout state if
the AI adds one.

**Rig.**
- Run cycle during the approach.
- Below a distance threshold (about 2 m) and above a closing speed, switch to **chop steps**:
  step length drops to 0.2 to 0.3 m and cadence rises to 6 to 8 steps a second, feet wider.
- Pelvis lowers from run height to the low stance over the chops.
- Lean from deceleration tips the trunk back; clamp it at about 15° back of the stance pitch so
  the body never sits back on its heels.
- Contest arm: the arm on the shooter's shooting side rises to full reach at the end of the
  chops; the other stays low and wide.

### 2.6 Plant and cut (V-cut, L-cut, sharp change of direction)

**Mechanics.** Part 1.3: the step before the plant brakes with the trunk back; the plant foot
lands wide on the side away from the new direction, the trunk and pelvis rotate and lean toward
the new direction, and the push comes off that foot. Sharp cuts mean more braking, longer
contact and lower exit speed
([Dos'Santos et al. 2018](https://link.springer.com/article/10.1007/s40279-018-0968-3)). V-cuts
and L-cuts are the off-ball versions: walk the defender in, plant, then explode out with a change
of pace.

**Sim signals.** The plant is already a sim event: `pl.plantT > 0` with the "Plant:" log line
giving the angle and entry speed. A cut under `plantAngle` (100°) has no plant window but still
turns the velocity sharply; the rig can treat a large rate of change of travel direction at speed
as a soft cut.

**Rig.**
- When a plant starts, the swing foot (whichever is in the air) becomes the penultimate brake step
  if the plant is long enough, otherwise it is the plant foot.
- Plant foot target: outside the body by about 0.6 to 0.8 of shoulder width on the side *away*
  from the new direction, toes turned partly toward the new direction (about half the cut angle).
- Pelvis drops 5 to 8 cm during the plant, rotates toward the new direction ahead of the
  shoulders.
- Trunk leans into the new direction (from acceleration, Part 3.6), plus an extra roll of up to
  10 to 15° for sharp cuts.
- On release, the first stride is short and the cycle phase restarts from the plant foot.

### 2.7 Jump stop and stride stop

**Mechanics.** A jump stop lands both feet at the same time, low, knees bent, balanced. A stride
stop lands the outside foot first as a brake and then the inside foot; the inside shoulder points
at the rim and shields the ball
([Breakthrough, stride stops](https://www.breakthroughbasketball.com/coaching/teaching-stride-stops)).
The rules shape the footwork: a player who stops with both feet down at once may pivot on either
foot; one who lands one foot first may pivot only on that foot
([NBA Rule 10, Section XIII](https://official.nba.com/rule-no-10-violations-and-penalties)).

**Sim signals.** The player picks up the ball (`ctl.state` from `dribble` to `held`) while moving
and then comes to a stop; a landing (`pl.landT > 0`) with the ball held and low horizontal speed.

**Rig.**
- Jump stop: a short two-footed hop (0.05 to 0.1 m of air) with both feet landing about
  shoulder width plus apart, square to facing; pelvis drops to the low stance on contact and
  springs back up over about 0.2 s.
- Stride stop: two contacts, outside foot first (wide, as a brake), inside foot second; the
  pelvis and chest turn the inside shoulder toward the rim.
- Both set a **pivot foot** marker that the pivot overlay (2.8) uses: both feet eligible after a
  jump stop, the first-down foot after a stride stop. The sim owns this marker now (`ctl.pivot`,
  src/pivot.js, with the footfalls that decide the first-down foot): the rig only draws it.

### 2.8 Pivots (front and reverse)

**Mechanics.** One foot (the pivot) stays on the floor and spins on the ball of the foot; the
other steps around it. Front pivot: the chest leads, the body turns forward. Reverse pivot: the
back leads, the body turns away (used to protect or to see behind). Once the pivot foot is set
it cannot lift before the ball is released on a dribble
([NBA Rule 10](https://official.nba.com/rule-no-10-violations-and-penalties)).

**Sim signals.** Ball held, horizontal speed near zero, facing changing (`pl.yaw` turning).
Protect stance (`stance.mode === 'protect'`) turning away from the defender is effectively a
reverse pivot.

**Built (src/pivot.js for the rules, `animStep` for the drawing).** The sim plants the pivot foot and keeps the
body within a stride of it; the rig draws that foot at the sim's spot every frame (its heel rolls up a little
while the body turns over it). The free foot **steps**: it stays down until the body has moved or turned more than
0.15 H from where it belongs (opposite the pivot foot through the body, at least a stance apart), then lifts,
swings on an arc round the planted foot (the short way, so a reverse pivot sweeps it behind) and plants, taking
0.16 to 0.34 s by distance. While it is in the air the hips lean onto the planted foot; as it lands they dip a
touch (weight arriving). A pivot sits a little lower with a slight forward lean. The hips open toward the forward
foot, so the turn of the body is the result of the steps, not a spin. Drawn only: no rules or timings change.
Foot yaw and the 45° step threshold below are not built yet.

**Rig.**
- Lock the pivot foot's position; let its yaw follow the pelvis (it spins on the ball of the foot,
  so pivot around the forefoot, not the ankle).
- The free foot moves on an arc around the pivot foot at stance width, stepping when the angle it
  would have to cover exceeds about 45° (a feel value).
- Pelvis stays low and level; the ball moves with the chest, held at the hip away from the
  defender.

### 2.9 Jab step

**Mechanics.** From triple threat, a short, fast, aggressive step with the non-pivot foot at the
defender's lead foot, selling a drive: hips engaged, shoulder dropped, ball, chest, eyes and head
all moving toward the drive, ball kept close and not swung across the body. Balance has to stay
over the pivot foot so the player can shoot, drive or jab again
([Basketball For Coaches, jab step](https://www.basketballforcoaches.com/jab-step/)).

**Sim signals.** None yet. When a jab is added to the sim it should be a timed event (like
`ctl.move`) so the rig can play it.

**Rig.** A discrete overlay of about 0.25 to 0.35 s: the free foot steps 0.3 to 0.4 m forward
and lands flat, pelvis shifts toward it by about a third of the step, shoulders dip on the jab
side, head drops slightly, then everything returns. The pivot foot never moves.

### 2.10 Drop step (offensive, in the post)

**Mechanics.** Back to the basket, the player plants one foot as the pivot and swings the other
leg back and around the defender toward the basket ("drops" it), sealing the defender on the hip,
then drives the original pivot knee up into the finish. Baseline drop step: pivot on the inside
(baseline-side) foot, drop the outside leg. Middle drop step: pivot on the outside foot, drop the
inside leg. Hips stay low, the step is long
([Breakthrough, drop step](https://www.breakthroughbasketball.com/drills/drop-step)).

**Sim signals.** The L2 protect stance near the basket, with the stick pointing past the defender
toward the rim; not yet a sim move. It overlaps with the dunk/layup gather in `finishing.js`.

**Rig.** A pivot (2.8) with a long, low swing of the free foot (0.8 to 1.0 m) and a 90 to 120°
pelvis turn, the shoulder on the drop side leading and the off arm out as a bar; the ball moves
from the protect hip to both hands at the chest; then the gather or take-off pose.

### 2.11 Euro step

**Mechanics.** Gather with the dribble about one long stride from the defender, step one way
selling it with the whole body (shoulder dropped, head moving), then take a long step the other
way, sweeping the ball across the body (low, across the chest, or high, away from the defender's
hands), off arm protecting, and finish off that foot. Right side example: gather on the left foot,
step right toward the baseline, then left toward the middle, jump off the left foot
([Basketball For Coaches, euro step](https://www.basketballforcoaches.com/euro-step/)). It is
legal because a player who gathers while moving may take two steps
([NBA Rule 10](https://official.nba.com/rule-no-10-violations-and-penalties);
[Wikipedia, Euro step](https://en.wikipedia.org/wiki/Euro_step)).

**Sim signals.** Not a sim move yet. It needs the sim to move the body laterally over the two
gather steps; the rig must not invent that sideways travel.

**Rig.** Two forced footfalls driven by the sim's gather path: step 1 lands to one side of the
travel line with the trunk leaning that way (a fake, so add 5 to 10° of extra roll), step 2 lands
on the other side with the full cut lean of 2.6, ball sweeping between the hand anchors along the
path the sim chose. Take-off pose from the dunk/layup code.

### 2.12 Crossover dribble (the body under a hand change)

**Mechanics.** The ball crosses in front of the body low and quickly; the feet usually make a
small plant on the side the ball leaves from and push off toward the new side, the shoulders
dipping toward the new direction.

**Sim signals.** `ctl.move` with `phase`, `stance.hand` flipping, `MOVE` log lines.

**Rig.** Overlay: a short plant on the outside foot of the old side (like a small 2.6), shoulders
dip and roll toward the new hand over the move, and the off arm swaps sides as the ball crosses.
The hand itself follows the ball anchors the dribble code already computes.

---

## Part 3. The procedural rig, step by step

This is the order the locomotion base should evaluate each frame. Values marked "feel" are
sliders.

### 3.1 Inputs (read only)

| Signal | Where | Used for |
|---|---|---|
| Position, `vx`, `vz`, `vy` | `playerBody`, `pl` (and `defBody`, `def`) | root, speed, travel direction |
| `yaw` | `pl.yaw`, `def.yaw` | facing (chest) |
| Stance | `stance.mode`, `stance.open`, `def.stance` | gait choice, pelvis height, arms |
| Grounded, landing | `pl.grounded`, `pl.landT`, `pl.landVy` | air pose, landing squash |
| Plant | `pl.plantT` and the `STANCE` "Plant:" log | plant overlay |
| Ball | `ctl.state`, `stance.hand`, `ctl.move`, the hand anchors | arms, crossovers |
| Height | `P.height` | leg length scaling |
| Hand targets | `handTargets(who)` in `src/reach.js` | reach, catch, block and poke arms |

The stick skeleton in `src/skeleton.js` already provides proportions (`skelBuild`), two-bone IK
(`ik2`), the hand target priority and a simple stride (`skelGait`). This part is the recipe for
growing that stride into the full locomotion layer.

Derived each frame: speed; local velocity in the facing frame (forward and side components);
the angle between facing and travel; acceleration from the change of velocity, filtered (3.6);
yaw rate.

### 3.2 Gait selection

| Condition (angle between facing and travel, speed) | Gait |
|---|---|
| speed under about 0.2 m/s | stance idle (bounce in square/defend, relaxed otherwise) |
| angle under 60° | run (walk under about 2 m/s) |
| 60 to 120°, square/defend, speed under slide max | slide (shuffle under about 1.2 m/s) |
| 60 to 120°, speed above slide max, or hips open | crossover step |
| over 120° | backpedal |
| airborne | air pose (tuck legs by vertical speed, reach for landing) |

Blend gaits by weights that ease over about 0.1 to 0.15 s (feel) so a stick sweep through 60°
does not pop. The angle thresholds want hysteresis of about 10° so a player moving at exactly 60°
does not flicker.

### 3.3 Stride phase from distance (the stride wheel)

David Rosen's GDC 2014 Animation Bootcamp talk on Overgrowth shows a "stride wheel": the cycle
phase advances by the distance travelled divided by the stride length, not by time, so feet stay
in step with the ground at every speed, including while speeding up
([GDC Vault, An Indie Approach to Procedural Animation](https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach);
the [Unity forum thread](https://discussions.unity.com/t/surveyor-wheel-technique/540745) walks
through an implementation).

```
phase += horizontalDistanceThisFrame / strideLength(speed, gait)   // one stride = two steps
phase %= 1
```

`strideLength` comes from the Part 1.4 table for runs, the slide cycle length for slides, and so
on. At very low speed, let the phase continue to the next foot-down and then stop, so the player
never freezes mid-step.

### 3.4 Foot planting and IK

Each foot has a state: **planted** (locked at a world position, never moves) or **swinging**
(moving along an arc to a target). This is the standard fix for foot sliding in captured motion
too ([Kovar, Schreiner and Gleicher 2002, footskate cleanup](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup)),
and Rune Skovbo Johansen's semi-procedural locomotion system works the same way, computing foot
lift-off and landing times and planting on uneven ground
([Johansen 2009, Locomotion System](https://runevision.com/tech/locomotion/)).

- **Lift-off and landing** come from the phase: each foot is planted for the "ground contact
  share" of its step (Part 1.4) and swinging the rest.
- **Landing target** is predicted when the swing starts and updated during the swing:
  `hip position at landing time (position + velocity × time to land) + half a step along travel
  + the gait's sideways offset`. Updating it during the swing keeps feet right through a cut.
- **Swing arc**: lift height by gait (2 to 4 cm shuffle, 8 to 12 cm slide, 15 to 25 cm run,
  feel), fastest in mid-swing.
- **Foot yaw**: toward facing in slides and backpedals, toward travel in runs, blended by the
  gait weights. A planted foot keeps its yaw unless the pivot overlay turns it.
- **Two-bone IK** for each leg (hip, knee, ankle) with the knee pole pointing forward from the
  pelvis and slightly out. If the target is out of reach, the foot is pulled toward the hip rather
  than the leg snapping straight.
- **Safety**: if a planted foot ends up farther than about 1.2 leg lengths from the hip (a
  teleport, a big push), release it into a swing immediately.

### 3.5 Pelvis and spine: splitting the two yaws

- **Pelvis yaw** follows travel in runs and faces facing in slides; in the crossover step it sits
  part-way (this is "orientation warping": the legs follow the movement direction while the spine
  twists to keep the upper body on the facing, as Unreal describes for its own node,
  [Unreal pose warping docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine)).
- **Spine twist**: the difference between pelvis yaw and facing, spread over the spine joints
  (for example 20%, 30%, 50% from bottom to top), capped at about 90° total with the head adding
  the rest toward its look target.
- **Pelvis height** by stance (Part 1.1), lowered by plant, landing and chop-step overlays.
- **Pelvis bob**: two dips per stride, deepest just after each foot lands; about 2 to 4 cm in a
  run, near zero in a slide (coaches want level hips).
- **Pelvis sway** toward the planted foot: a few centimetres in a walk, little in a run.

### 3.6 Lean from acceleration

```
aRaw   = (v - vPrev) / dt                          // horizontal, world
aFelt  = springDamp(aRaw, halfLife)                // critically damped, halfLife ~0.08 s (feel)
tilt   = atan(gain × |aFelt| / g), clamped to maxLean
axis   = horizontal, perpendicular to aFelt
```

- ZBall's acceleration values are game values: `accel` 38 m/s², `decel` 50 m/s², `defAccel` 30
  m/s², while a real sprint start is closer to 5 or 6 m/s². A literal `atan(a/g)` would lean 75°.
  Start with `gain` about 0.15 and `maxLean` about 25° (feel), and let speeding up lean further
  than slowing down if it looks right.
- Add the **turn lean**: centripetal acceleration (speed × yaw rate of travel) falls out of the
  same formula, so a curving run banks into the turn with no extra code.
- In slides, lean is mostly sideways and small; clamp it lower (about 10°).
- Use a critically damped spring parameterised by half-life, not a lerp, so the lean settles
  without overshoot at any frame rate
([Holden, Spring-It-On](https://theorangeduck.com/page/spring-roll-call)).

### 3.7 Discrete moves as overlays

Plant, jump stop, stride stop, pivot, jab, drop step, euro step, closeout chops and the crossover
dribble are short scripts: a list of foot events (foot, target relative to the body, time) plus
pelvis, trunk and arm offsets over time. The script takes over foot targets while it runs, then
hands back to the cycle at the matching phase.

Blend in and out with **inertialization**: at the switch, record the offset between the old pose
and the new one and decay it to zero with a spring, which costs one pose evaluation instead of
two ([Bollo, GDC 2018, Inertialization in Gears of War](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions);
[Holden, Spring-It-On](https://theorangeduck.com/page/spring-roll-call)). For a procedural rig
this is simply: keep each joint's offset from the target and let it decay.

### 3.8 Arms and hands

- **Run**: counter-swing opposite the legs, amplitude growing with speed, elbows about 90°.
- **Slide and shuffle**: hands wide and up, small reactive motion; no swing.
- **Crossover step**: arms stay in the defensive shape, because the shoulders stay square.
- **With the ball**: the ball hand is an IK target on the dribble anchor (already computed by the
  dribble code); the off arm is an IK target between the ball and the nearest defender at
  chest height (the "bar").
- **Hand IK**: two-bone (shoulder, elbow, wrist) with the elbow pole down and out. When a target
  is beyond arm length, the shoulder and trunk lean toward it before the hand gives up: that is
  the reach-for-ball state (Part 5).

### 3.9 Logging

Log gait changes (`ANIM gait run -> slide: 74° from facing, 2.1 m/s`), overlay starts with their
trigger (`ANIM plant overlay: 140° cut at 4.3 m/s, outside foot left`) and any foot release for
safety. Nothing per frame.

---

## Part 4. Transitions

These are the moments players notice most. Each is driven by an existing sim signal.

### 4.1 Slide to sprint (opening the hips)

Real players use one of two first steps
([Breakthrough, crossover step](https://www.breakthroughbasketball.com/defense/defense-crossover-step)):

- **Crossover step**: the trail leg swings across in front, hips open toward travel, shoulders
  stay square at first. Used when moving sideways and staying in front.
- **Open step** (sometimes called a drop or swing step): the lead foot opens back and toward the
  new direction, the hips turn, and the player runs. Used when the target is behind (more than
  about 120° from facing).

Rig rule: when `stance.open` turns true or the stance changes from square/defend to jog/sprint,
look at the travel angle. Under about 120°, the trail foot is the next swing foot and its target
crosses in front of the lead foot (crossover). Over 120°, the lead foot's target is behind and to
the side and the pelvis turns first (open step). The hip turn rate itself is the sim's
`hipTurnRate`; the rig only decides which foot goes first.

### 4.2 Sprint to stance (stopping)

The outside leg plants flat, wide of the shoulders, pointing straight ahead, hips drop, and the
shoulders do not sway
([Breakthrough, crossover step](https://www.breakthroughbasketball.com/defense/defense-crossover-step)).
Rig: when the stance changes from jog or sprint to square or defend at speed, play a short brake
(two contacts as in 1.3), then settle into the athletic stance. The pelvis drops over the brake.

### 4.3 Slide reversal

Coaching: reposition the feet and push off the back leg the other way, without a pivot
([Breakthrough, crossover step](https://www.breakthroughbasketball.com/defense/defense-crossover-step);
[defensive drop step is dead](https://www.breakthroughbasketball.com/defense/defensive-drop-step)).
Rig: when sideways velocity changes sign, the current lead foot becomes the push foot. Plant it
wide (the stop foot), then restart the slide cycle in the other direction, lead foot first. Do
not reset the phase to zero; start from the planted foot so there is never a double step.

### 4.4 Run to stop with the ball

Jump stop or stride stop (2.7). Choosing between them is a sim choice (it affects pivot rights);
until the sim decides, default to a jump stop when the ball is picked up straight ahead and a
stride stop when the player is turning.

### 4.5 Landing

From `pl.landVy`: pelvis drops in proportion to landing speed (about 3 cm per m/s, clamped,
feel), feet plant where they are, and the drop recovers with a spring over about 0.2 s. A landing
straight into a slide skips the recovery and goes to stance height.

---

## Part 5. Notes for the reach-for-ball state

The reach state is built: see [reach.md](reach.md). `handTargets(who)` in `src/reach.js` gives each
palm target and a weight, and `src/skeleton.js` already solves the arms to it with `ik2`. The notes
below are about how the *rest of the body* can follow a reach, which the skeleton does not do yet.

- Reaching is a whole-body chain: the hand target goes first, then the elbow straightens, then
  the shoulder protracts (about 5 to 8 cm), then the trunk leans and rotates toward the ball, and
  only then a step. The rig can mirror that by giving each link a reach budget and spending them
  in that order.
- A loose ball on the floor: hinge at the hips before bending the knees for a ball in front, and
  squat with a wide base for a ball beside the feet; the off hand goes to the floor or the knee
  for balance.
- If the reach needs a step, that step is a sim decision (movement), not a rig one, so the reach
  state should ask the sim to move (or wait for it) rather than stretch the arm.
- A reach for a ball in the air uses the lean rule in reverse: leaning toward a high ball raises
  the shoulder, so a jump is often the better visual than a long lean.

---

## Part 6. Sliders (proposed)

All live in `DEFAULTS` with plain-language tooltips (design principle 7). Starting values are the
ones above.

| Slider | Start | What it does |
|---|---|---|
| `animStepLenJog` | 1.45 m | step length at jog speed; others scale from it |
| `animStepLenSprint` | 1.85 m | step length at sprint speed |
| `animSlideCycle` | 0.65 m | distance one slide cycle (both feet) covers |
| `animShuffleCycle` | 0.3 m | the same for a shuffle |
| `animGaitSlideAngle` | 60° | facing-to-travel angle where running becomes sliding |
| `animGaitBackAngle` | 120° | where sliding becomes backpedalling |
| `animGaitBlend` | 0.12 s | how fast gaits blend |
| `animStanceDrop` | 0.15 | how far the hips drop in a defensive stance (share of hip height) |
| `animLeanGain` | 0.15 | how much of the sim's acceleration shows as lean |
| `animLeanMax` | 25° | most the body leans |
| `animLeanHalfLife` | 0.08 s | how fast the lean follows |
| `animBob` | 0.03 m | hip bob in a run |
| `animFootLift` | 0.2 m | foot lift in a run (slides and shuffles use less) |
| `animLandDrop` | 0.03 m per m/s | how far a landing squashes |
| `animChopDist` | 2 m | distance from the target where a closeout starts chopping |

---

## Part 7. Procedural versus motion matching

Motion matching (Ubisoft's For Honor, then others) searches several minutes of motion capture
every few frames for the pose that best matches the current pose and the predicted future path,
and blends to it ([Clavet, GDC 2016, Motion Matching and the Road to Next-Gen Animation](https://www.gdcvault.com/play/1022985/Motion-Matching-and-The-Road)).
Learned motion matching replaces the database with small networks to save memory
([Holden et al. 2020, SIGGRAPH](https://www.theorangeduck.com/media/uploads/other_stuff/Learned_Motion_Matching.pdf)).

ZBall should stay procedural for now:

- There is no capture data, and a stick or primitive body reads better with clean procedural
  motion than with noisy capture.
- Physics already drives every position and velocity; motion matching normally wants the
  animation to drive or nudge the character, which design principle 1 rules out.
- Two ideas from that work still pay off here: **trajectory prediction** with a velocity spring
  (useful to pick the plant foot before the plant happens) and **inertialization** for the
  overlays (3.7). Unreal's stride and orientation warping
  ([Unreal pose warping docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine))
  are the same two ideas as 3.3 and 3.5, applied to captured clips.

If real capture is ever added, the procedural foot planting and lean layers in Part 3 still sit
on top of it unchanged.

---

## Sources

Coaching and rules
- Breakthrough Basketball: [why not to step-slide](https://www.breakthroughbasketball.com/defense/step-slide), [defensive crossover step](https://www.breakthroughbasketball.com/defense/defense-crossover-step), [the defensive drop step is dead](https://www.breakthroughbasketball.com/defense/defensive-drop-step), [5 keys to closeouts](https://www.breakthroughbasketball.com/defense/keys-close-outs), [drop step](https://www.breakthroughbasketball.com/drills/drop-step), [stride stops](https://www.breakthroughbasketball.com/coaching/teaching-stride-stops)
- Basketball For Coaches: [jab step](https://www.basketballforcoaches.com/jab-step/), [euro step](https://www.basketballforcoaches.com/euro-step/)
- [NBA Official Rule 10, Section XIII (traveling)](https://official.nba.com/rule-no-10-violations-and-penalties)
- [Wikipedia, Euro step](https://en.wikipedia.org/wiki/Euro_step)

Biomechanics
- Dos'Santos T, Thomas C, Comfort P, Jones PA (2018). The effect of angle and velocity on change of direction biomechanics: an angle-velocity trade-off. *Sports Medicine* 48:2235–2253. [link](https://link.springer.com/article/10.1007/s40279-018-0968-3)
- Dos'Santos T et al. (2019). The effect of training interventions on change of direction biomechanics associated with increased ACL loading: a scoping review. *Sports Medicine* 49:1837–1859. [PMC6851221](https://pmc.ncbi.nlm.nih.gov/articles/PMC6851221)
- Fujii K, Yamashita D, Kimura T, Isaka T, Kouzaki M (2015). Preparatory body state before reacting to an opponent: short-term joint torque fluctuation in real-time competitive sports. *PLoS ONE* 10(5):e0128571. [PMC4449124](https://pmc.ncbi.nlm.nih.gov/articles/PMC4449124)
- Weyand PG, Sternlight DB, Bellizzi MJ, Wright S (2000). Faster top running speeds are achieved with greater ground forces not more rapid leg movements. *J Appl Physiol* 89:1991–1999. [PubMed 11053354](https://pubmed.ncbi.nlm.nih.gov/11053354/)
- Hunter JP, Marshall RN, McNair PJ (2004). Interaction of step length and step rate during sprint running. *Med Sci Sports Exerc* 36(2):261–271. [PubMed 14767249](https://pubmed.ncbi.nlm.nih.gov/14767249/)
- Speed figures for slides and backpedals: see the sources in [stance-and-movement.md](stance-and-movement.md) Part 1.1.

Game animation
- Rosen D (2014). An Indie Approach to Procedural Animation. GDC Animation Bootcamp. [GDC Vault](https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach); stride wheel implementation discussed on the [Unity forum](https://discussions.unity.com/t/surveyor-wheel-technique/540745)
- Clavet S (2016). Motion Matching and the Road to Next-Gen Animation. GDC. [GDC Vault](https://www.gdcvault.com/play/1022985/Motion-Matching-and-The-Road)
- Bollo D (2018). Inertialization: High-Performance Animation Transitions in Gears of War. GDC. [GDC Vault](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions)
- Holden D, Kanoun O, Perepichka M, Popa T (2020). Learned Motion Matching. *ACM TOG* (SIGGRAPH). [PDF](https://www.theorangeduck.com/media/uploads/other_stuff/Learned_Motion_Matching.pdf)
- Holden D. Spring-It-On: The Game Developer's Spring-Roll-Call. [theorangeduck.com](https://theorangeduck.com/page/spring-roll-call)
- Johansen RS (2009). Automated Semi-Procedural Animation for Character Locomotion (thesis, Aarhus University). [runevision.com](https://runevision.com/tech/locomotion/)
- Kovar L, Schreiner J, Gleicher M (2002). Footskate cleanup for motion capture editing. SCA 2002. [project page](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup)
- Epic Games. Pose Warping in Unreal Engine (stride, orientation and slope warping). [docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine)

## Keyframed moves (src/moves.js) and the dunk

A **move** is a set of named tracks (cubic Hermite keyframes `{t, v, m}`: time, value, slope) plus named marks (events).
`moveMake(dur, tracks, marks)`, `moveAt(mv, 'track', t)`, `moveMark(mv, 'release')`. Pure, no game state, no randomness.
Tracks are continuous with explicit slopes, so a path has no corners: set the slope to 0 at a key to come to rest there.

**The dunk** (`dunkMove` in `src/finishing.js`, stored as `ctl.pending.move`, ground dunks and alley-oop dunks alike):
- **rise** (take-off to the top of the jump, `tA`): the ball is carried from the hold toward the rim target T. Two weight
  tracks (0 = hold, 1 = T): `wy` (up leads, fast at first, arrives at rest) and `wh` (across to the rim, lags, arrives at rest),
  so the hand goes up and over in an arc instead of straight up and hovering.
- **slam** (`top` to `release`): track `ws`, eases in from rest to the slam speed (distance = u squared, as before).
- **hang** (`release` to `hangEnd`): the hand stays on the rim (`dunkHang`).
- Make rates are unchanged: the top of the rise (position, time) is the same as before, so the contest, make roll and release
  see the same numbers. Only the path to and from the top changed.

**Querying it.** `finishTimeline(pd)` returns `{ top, release, hangEnd, slamDur, ballAt(t) }` (seconds since take-off, from the plan,
so a block or contest check can ask where the ball and hand will be and when it reaches the rim before the finish happens).
It answers for dunks and layups alike (a layup has `slamDur` 0 and ends at the release).

**The layup** (`layupMove`, `ctl.pending.move`, alley-oop layups too): the same two weight tracks as the dunk, but the hand is
still travelling up and forward at the release (end slopes above 0), so the ball is let go off the fingertips on the way up. The old
eased carry arrived at the top at 80% of the jump and hovered for the last fifth; that hover is gone. The release point and time
are unchanged (weights are 1 at `tA`), so the contest, make roll and shot velocity see the same numbers.

**The jump shot in the air is driven by motion capture** (`docs/mocap-pipeline.md`): `src/shotref.js` (generated) and `src/shotpose.js`. From take-off to the end of the clip the hips, torso, head, legs, guide arm and every elbow, wrist and hand
direction come from the capture (`animShotRef` in `src/anim.js`), the ball rides the capture's shooting hand (`shotPath`), and `npm run check:shotref` compares every drawn joint to it. The paragraphs below still describe the shot's
events, the free throw and the set shot; where they describe the jump shot's legs and arms, the capture now decides (the old leg and guide-hand code runs only on the floor).

**The jump shot** (`shotMove` in `src/shooting.js`, `pd.move`, free throws too) follows how a shooter moves: legs, then core, then arm, then wrist.
Named events on the move (`moveMark`): `dip` (ball at its lowest, in the hip pocket), `set` (set point: ball above the forehead, elbow under it),
`catapult` (elbow fully extended, wrist snapped; the ball is at the shooting anchor), `release` (the ball lets go).
- **Ball path** (body-relative, `shotPath`): tracks `w` (hold to set point over `shotGatherTime`, at most 55% of the release), `d` (the dip bump,
  0.3 m for a 1.9 m body) and `x` (the catapult: set point to anchor, speeding up). A tap shot's catapult ends at the release; a metered shot is timed
  to the green's centre (fill x green-at) and fully extended where the green starts, so a release in the green is always from the anchor and an early
  one shows a partly extended arm. The release point (`plAnchor('shoot')`) and time are untouched, so the contest, make roll and shot velocity are unchanged.
- **Legs** (drawn only, `anim.js`): the hips start low as the body leaves the floor (load, `loadDrop` over 0.14 s) while the feet stay planted until the
  legs are straight; then the legs stay straight (a hair short of locked) and the body vertical through the rise. The take-off itself cannot wait for a longer dip
  (the jump starts on the press, so the release timing stays what it was); the dip is shown in the first 0.14 s. The landing knee bend is 1.7x deeper after a shot.
- **Arms**: the elbow points under the ball and at the basket (`poleL/poleR` in the anim pose, read by `skelPose`); the guide hand stays on the ball until it leaves,
  then relaxes; the follow-through hand (gooseneck) is held until the shooter lands.
- **Free throw / set shot** (no jump): the knees and hips sink with the meter, then extend into the release (legs first), the shooter rises a touch and holds the follow-through.
- `shotTimeline(pd)` gives `{ ramp, release, marks, ballAt(t) }` from the current body; `shotAnim()` gives the body's view of the shot (`u`, `rel`).

**Jump shot targets (checked by numbers).** `npm run check:shot` (`tools/shot-pose-check.js`) reads the drawn skeleton at each named event on a 1.75, 1.90 and 2.08 m build
and compares included joint angles (180 = straight) and the ball's place to this table.

| Event | Measure | Target | Source |
|---|---|---|---|
| dip (first frame of the jump, the lowest hips) | knee 100 to 130, hip 125 to 160 | lab minimum: knee 108 +-9, hip 151 +-12 (adults); knee 104 to 110, hip 129 to 137 (C22) | OR18, C22 |
| drive (legs straight, body vertical) | knee 160 to 180, hip 165 to 180, trunk within 8 deg of vertical | lab maximum: knee 172 +-3, hip 180 | OR18 |
| set (ball at the set point) | elbow 55 to 100, shoulder 55 to 100; ball 0.05 to 0.25 H above the head centre, 0.04 to 0.22 H to the shooting side, at or ahead of the forehead | lab: elbow 60 +-14, shoulder 68 to 82 (C22). Ball placement: a coaching standard (ball above the forehead on the shooting side, elbow under it), no published number | C22, COACH |
| release | knee 160 to 180, hip 168 to 180, elbow 125 to 175, shoulder 100 to 150 | lab: knee 169 +-4, hip 178 +-8, elbow 135 +-8 (max 161), shoulder 119 +-7 | OR18 |
| follow-through (0.15 s after) | elbow 150 to 180, knee 150 to 180 | lab elbow max 161, held | OR18, COACH |
| landing (deepest) | knee 105 to 150 | no published angle (landing force 5.6 body weights); knees visibly absorb | COACH |

Sources: **OR18** Okazaki and Rodacki 2018, "Basketball jump shot performed by adults and children", *Human Movement* 19(1) 71-79, doi 10.5114/hm.2018.73615 (adults, mean 1.86 m: knee min 108 / max 172 / release 169,
hip min 151 / release 178, elbow min 58 / max 161 / release 135, shoulder min 30 / max 130 / release 119, wrist release 188; release height 2.43 m, 1.31 x stature; release at 87% of the movement).
**C22** Cabarkapa et al. 2022, "Differences in Biomechanical Characteristics between Made and Missed Jump Shots in Male Basketball Players", *Biomechanics* 2(3) 352-360, doi 10.3390/biomechanics2030028
(preparatory phase medians, 2-pt / 3-pt: knee 110 / 104, hip 135 / 130, elbow 60, shoulder 70 to 82, ankle 51 to 56; ball release angle 48 to 55 deg).
Also read: Okazaki and Rodacki 2012, *J Sports Sci Med* 11(2) 231-237 (release height 2.46 / 2.38 / 2.33 m at 2.8 / 4.6 / 6.4 m).

What the rig cannot do, and where we differ on purpose:
- **The wrist** is a hinge (PR 221) and, for the captured jump shot, a full three-axis hand direction (`whand`).
- **Jump height and release point are gameplay values** (`jumpSpeed` gives about 1 m, the lab shows 0.37 m; the release anchor is a full reach), so the release elbow is checked against a wider band than the lab's 135 and release height is not checked.
- **The dip is short.** The jump starts on the press, so the load is drawn over the first 0.14 s of the jump, not before it (a longer visible load would delay the release).
- **Set-point ball placement** has no published number; the ball range is a coaching standard (above the forehead on the shooting side, elbow under the ball) and the tolerance is mine.
- Proportional builds give identical angles, so the short and tall runs prove the scaling, not different body shapes.

**The block arm** (`ARM_RAISE`, `armRaiseK`, `armRaiseTip` in `src/moves.js`): a raised arm (the defender's, and yours when off the ball)
comes up from the ready position to the fingertips over `armRaiseTime`, at the full arm length. This is drawn only: block checks, contest
and contact use the full-reach arm as before, so block rates do not change. `blockTimeline(arm, vy, g, rise)` gives `tip(t)` for a jump.

## Dribble hand across heights (14 Dec)

The ball's dribble anchors are metres for a 1.9 m player scaled by `plScale()` (physics, unchanged): the ball peaks at 0.50 H, hip height, for every build. What did not scale was the drawn hand in flight: it followed the ball only 12 cm down, so the ball fell to the floor away from a hand hovering at the hip, and the arm reached out almost straight (150 to 178 deg). Now (`playerHandPos`, animation only): the hand rides the ball down to `dribbleRelease` x height (0.33 H, the demo's release 0.62 m for 1.88 m), waits, and comes up with the ball; the hand is held within `dribbleArmMax` (0.85) of the arm's bone length from the shoulder by tucking in sideways and forward, and by not dropping further than the arm reaches. The palm sits 2 cm above the ball surface (it was 5 cm). `npm run check:dribblescale`: heights 1.6 to 2.35 m, wingspans -0.05 to +0.2 m: apex share, palm gap, ball at the hip, elbow band. Sourced numbers: `data/reference/dribble-control.json` (COACH, catch 0.8 to 1.0 m at 1.88 m). Not changed: bots' dribble anchors (`anchorWorld`) are still unscaled metres.

**Dribble height per state (CJ, 14 Dec).** Measured in live entries: the ball's centre at the hand was 0.50 H in the jog dribble but 0.39 H in the control (guarded) dribble, 0.37 H in protect and 0.31 H in a crossover carry, so over a whole dribble the ball averaged knee height (0.22 to 0.30 H) on every build. CJ chose normal height for every state for now: `controlDribbleHeight` 0.9, `protectHeight` 0.9, `moveLow` 0.75 m (were 0.75, 0.7, 0.6), about 0.46 H at 1.9 m, scaled with the body. This is a gameplay change (a higher ball is easier to poke; the regression baseline moved). `check:dribblescale` now also tests the protect, guarded and sprint dribbles. **Parked, possible later split:** a lower guarded or protect dribble with its own stance (knees bent, body lowered as the player walks up to a defender), as a real player does. It needs its own animation, not just a lower ball and a stretched arm.

**Hand changes (issue 235).** On a crossover the ball hand changes side when the ball is pushed, and the drawn hand target jumped across the body in one frame (35 to 50 m/s). The drawn dribble hand is now slew-limited (`dribbleHandSpeed`, 11 m/s for a 1.9 m player, scaled with height, slider, 0 = off): a hand change sweeps across in about 0.1 s. Found by the reviewer: limiting only the hand marker moved the snap to the arm (the arm that takes the ball jumped onto the marker, wrist 25 to 46 m/s), so `skelPose` also slew-limits both arms' targets (state kept every frame, limit on only while dribbling, so a dribble starts from the pose before it); a hand riding the ball never needs more than the ball's speed, so contact holds (palm gap under 4 cm). `check:dribblescale` now measures palm and wrist speed per frame (limit scales with height) in protect, guard (hand changes), sprint, catch-run and cut, max 14 m/s. Animation only.

## The shooting hand and off-hand shots (plan, not built)

**Built (jump shot):** every primary jump shot is shot from the shooting hand, `P.shootHand` (+1 right, the default; -1 left; a slider in the shot
folder of the H panel), whichever hand was dribbling. The dribble hand only decides where the ball starts the gather; the ball is carried across to the
shooting pocket along the shot's own path with no step, and the hand that holds the ball marker changes over 0.14 s. A per-player hand (a build attribute,
so a left-hander can be a build) is the next step: `shootHand` would come from the build and the sliders would only set the default. The guide hand follows
the shooting hand (the reference is mirrored for a left-hander).

**Planned, off-hand cases (not built; each its own animation with its own reference):**
- Layups and finger rolls off the weak side: the shooting hand stays the near hand to the rim (inside hand) and not always the strong one. A layup from the
  right side is shot right-handed, from the left side left-handed: the rule is the side of the rim, then `shootHand` for a layup from the middle.
- Floaters and runners: the strong hand, from either side; the off hand is the guide.
- Dunks: either hand, by the side of approach; two-handed dunks later.
- Catch-and-shoot: the ball comes into the shooting hand's pocket (the gather above), with no dribble.
- Each needs a capture of that hand and a `LOCK` row in `shot-live.js`; until then `finishing.js` keeps `stance.hand` for layups and dunks.
