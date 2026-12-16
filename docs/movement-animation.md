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

## The sandbox's movement, piece by piece (M1, 16 Dec 2026)

Read from `tools/anim-sandbox/index.html` on `Animation` at 51b7f3a (1,526 lines; 77 `function` declarations and 34
`const NAME = {` / `const NAME = [` tables), against the game on the same commit. Line numbers are the sandbox file's unless
a game file is named. Measure and write only: nothing in the game, the sandbox or the tools changed.

### a. Inventory

Groups: **movement planning** decides where the body's centre goes, how fast, and which way it faces; **foot planning**
decides where and when the feet step; **body pose**, **drawing only**, **test harness** and **UI** are the rest. Status (for
the first two groups): **in the game** (same logic), **imitated** (the game does something to look like it; how it differs),
**missing**.

| Line | Kind | Name | Group | What it does | Status in the game (`Animation` 51b7f3a) |
|---|---|---|---|---|---|
| 142 | const | `P` | movement planning | Settings: height, wingspan, mass, top sprint 8.5 m/s, vertical, agility 25-99, turn preparation, spring response, time scale | imitated: the game's builds and ratings (`src/ratings.js:51` quickness from `accel`, `src/stance.js:50` sprint top `P.sprintSpeed` 7.0); different scales (sandbox top is peak speed, game sprintSpeed is a 3/4-court average; agility vs quickness) |
| 143 | const | `LY` | UI | Layer switches (spring, body, plant, stride, antic) | - |
| 144 | const | `DBG` | drawing only | Debug view switches | - |
| 163 | function | `dims` | body pose | Body dimensions from height and wingspan | in the game: `src/sbody.js:13` sbDims (T30 port) |
| 238 | const | `BONES` | drawing only | Bone list of the skinned body | - |
| 244 | function | `bQ` | drawing only | Bone orientation helper | - |
| 248 | function | `boneFrames` | drawing only | Bone frames from joints | - |
| 262 | function | `applyFrames` | drawing only | Apply bone frames to the mesh | - |
| 269 | function | `bindJ` | drawing only | Bind pose | - |
| 285 | const | `STYLES` | drawing only | Body mesh styles | - |
| 292 | const | `DETAIL` | drawing only | Mesh detail levels | - |
| 294 | function | `makeBody` | drawing only | Builds the skinned mesh | - |
| 301 | function | `loft` | drawing only | Mesh lofting (inside makeBody) | - |
| 410 | function | `buildRig` | drawing only | Builds the rig | - |
| 419 | function | `place` | drawing only | Places a limb mesh | - |
| 425 | function | `ik` | body pose | Two-bone IK | - |
| 437 | const | `feet` | foot planning | The two feet (state, plant spot, yaw, swing) | in the game: `src/anim.js`:207 (`S.pf`), animation only: the game's body is the physics capsule |
| 438 | const | `C` | movement planning | Character state: COM position and velocity, facing, gait phase, jump, landing, cut, move | imitated: the game splits it: body state `pl` (`src/player.js`:58, capsule velocity and facing) and the pose state per player in `src/anim.js` (`ANIM[who]`, phase and feet); cut state `pl.rp` (`src/movereal.js`:32) |
| 440 | const | `S` | body pose | Pose springs (pelvis height, trunk, head) | in the game: `src/anim.js` `S.pg*` springs (e.g. `src/anim.js`:637) |
| 442 | const | `AS` | body pose | Arm springs | in the game: `src/anim.js`:355 (`S.pgAS`) |
| 443 | function | `resetFeet` | foot planning | Puts both feet planted under the body | in the game: `src/anim.js`:207 (`S.pf` set up from `home`) |
| 448 | const | `markers` | drawing only | Footprint meshes | - |
| 451 | function | `mark` | drawing only | Footprint markers (touches meshes) | - |
| 459 | const | `CMD` | test harness | Command state: mode, demo reel, shuttle goal, course index | - |
| 461 | const | `COURSE` | test harness | Cut course waypoints | - |
| 462 | const | `REEL` | test harness | Demo reel playlist | - |
| 463 | function | `readInput` | movement planning | The input: a unit direction, a mode (walk, jog, sprint, def) and a speed cap, from the command buttons, the shuttle and the course (no stick) | imitated: the game reads the pad (`src/input.js:81` frameInput, set at `src/control.js:12`); the wish direction from the stick is built at `src/player.js`:70; top speed per stance at `src/stance.js:32` and `:50`. The game's stick is analog with R2 for sprint; the sandbox has no analog magnitude |
| 481 | function | `demoTick` | test harness | Demo reel: changes mode and fires moves at random (Math.random) | - |
| 496 | function | `jump` | movement planning | Jump command | imitated: `src/player.js`:123 (the game's jump takes off at once at P.jumpSpeed) |
| 497 | function | `flip` | movement planning | Backflip command | missing |
| 503 | function | `startJump` | movement planning | Plans the dip and push-off before take-off | missing: the game takes off on the press (`src/player.js`:123), no planned dip |
| 513 | function | `startLanding` | movement planning | Plans the landing absorption (knee bend, COM path) | imitated: `src/anim.js`:450 landDip, a pose-only dip; it does not move the body |
| 520 | function | `landPlanY` | movement planning | COM height through the landing | imitated: `src/anim.js`:450 (pose only) |
| 524 | function | `jumpPlanY` | movement planning | COM height through the dip and push-off | missing |
| 528 | function | `launch` | movement planning | Take-off: velocity, feet to air state | imitated: `src/player.js`:123 |
| 538 | function | `spin` | movement planning | Spin move around a planted foot | missing: the game's dribble moves (`src/stance.js:197` MOVES) have no spin |
| 542 | function | `juke` | movement planning | Juke side-step (sideways push) | missing: closest is the hesitation, `src/stance.js:204`, which is a speed cut, not a side-step |
| 553 | function | `gaitParams` | foot planning | Gait clock: walk or run, step frequency and duty from speed, hard-start steps | in the game: `src/anim.js`:174 animPGParams (animation only) |
| 581 | function | `runLeg` | foot planning | Running thigh and knee angle curves | in the game: `src/anim.js`:193 animRunLeg |
| 587 | function | `landTarget` | foot planning | Where a swinging foot lands: half a stance ahead, running leg angles, accelerating and capture-point braking spots | in the game: `src/anim.js`:242 `land` (T36 capped the braking spot at 0.2 H) |
| 612 | function | `idleTarget` | foot planning | Standing: the home spot under each hip | in the game: `src/anim.js`:205 `home` |
| 617 | function | `lift` | foot planning | Starts a foot's swing | in the game: `src/anim.js`:240 `liftF` |
| 619 | function | `plantedAnkle` | foot planning | Ankle position of a planted foot rolling onto its ball | in the game: `src/anim.js`:215 (roll inside `out`) |
| 622 | function | `updateFeet` | foot planning | The foot planner each step: lift on the clock, at full stretch, idle steps; swing and land; touchdowns | in the game: `src/anim.js`:201 animPGFeet, but as drawing only (it runs in the render frame, not the physics step, and moves no body) |
| 707 | function | `armTarget` | body pose | Arm swing targets | in the game: `src/anim.js`:353 animPGArms |
| 738 | const | `LIM` | body pose | Joint limit table | - |
| 740 | const | `LNAME` | UI | Joint names for the log | - |
| 741 | function | `soft` | body pose | Soft joint-limit curve | - |
| 742 | function | `lim` | body pose | Clamps an angle-driven joint to its limit | - |
| 745 | function | `jointHit` | test harness | Logs a joint-limit overshoot | - |
| 746 | function | `legLimits` | test harness | Checks leg joints against limits | - |
| 763 | function | `neutralComY` | movement planning | Height of the standing pose's centre of mass | missing: the game's root is the physics capsule (`src/player.js`:147), not a centre of mass |
| 772 | function | `slipY` | body pose | Spring-mass running bounce of the pelvis | in the game: `src/anim.js`:164 animSlipY (pose only) |
| 788 | const | `TUNE` | movement planning | Cut thresholds: 30 deg, 1.1 m/s, pivot rate | imitated: `src/tuning.js:59` realCutMin 40 deg, `:61` realPlantSpeed 2.0 m/s |
| 795 | const | `TURN` | movement planning | Sharp-turn script values (side-on angle, braking, penultimate step, plant push, drive) | missing |
| 818 | function | `sharpYaw` | movement planning | Facing through a sharp turn (side-on, held, turned by the drive) | missing |
| 822 | function | `sharpDrop` | movement planning | Pelvis drop through a sharp turn | missing |
| 828 | function | `sharpAcc` | movement planning | COM acceleration through a sharp turn (braking step, penultimate step, plant push toward vOut) | missing |
| 836 | function | `sharpPredict` | movement planning | Predicts the COM along the sharp-turn plan | missing |
| 840 | function | `sharpTarget` | foot planning | Landing spots for the sharp turn's scripted steps | missing |
| 850 | function | `sharpTick` | movement planning | Runs the sharp turn (135 deg+ at 2.5 m/s+): takes over at a touchdown, scripts the steps, hands back to the gait | missing |
| 895 | function | `cutTick` | movement planning | Direction changes over 30 deg: brake to approach speed 5.6 - 0.009 x angle, penultimate step (60 deg+), plant 0.10 + 0.0023 x angle s, exit 100% / 72% / 55% at 45 / 90 / 180 deg; free to re-aim until the plant | imitated: `src/movereal.js`:32 realStep (different: braking at realDecel to a fixed entry, plant times from a table, exits 80% / 50% / 10%, no penultimate step, no re-sync to the planted foot) |
| 933 | function | `locomote` | movement planning | Speeding up first-order (tau 1.15 s), braking ramp (brakeRate up to 4.5 m/s2, 0.85x to 1.3x), sideways grip falling 0.9 g to 0.4 g with speed, 0.85 g friction circle, 4 m/s2 push in a cut | imitated: `src/player.js`:97 to :114 (rate from `src/stance.js`; speeding up at accel 38 m/s2) plus `src/movereal.js`:85 realLimit (braking at 6 m/s2, constant grip 10 m/s2) |
| 952 | function | `step` | movement planning | The 120 Hz tick: reads input, moves, cuts, facing, jump/land/air, gait clock, then the pose targets and the joints | imitated: split in the game between `src/player.js`:61 stepPlayer (movement, in the physics step) and `src/anim.js`:395 animStep (pose, in the render frame) |
| 1128 | function | `computeJ` | body pose | Joint positions from the pose state | imitated: `src/skeleton.js:68` skelPose (the game's IK), drawn by `src/sbody.js` |
| 1169 | function | `drawJ` | drawing only | Updates the mesh from joints | - |
| 1173 | function | `comOf` | body pose | Centre of mass of a pose | missing |
| 1179 | function | `footPts` | test harness | Foot outline points (balance check) | - |
| 1183 | function | `hull` | test harness | Convex hull of the support | - |
| 1190 | function | `hullOut` | test harness | Distance outside the support | - |
| 1195 | const | `PH` | test harness | Physics check state | - |
| 1197 | function | `fail` | test harness | Records a failed check (writes the log in the page) | - |
| 1205 | function | `physCheck` | test harness | Balance, slip, step and mid-air checks | - |
| 1236 | function | `onLanded` | test harness | Landing checks | - |
| 1244 | const | `ACTS` | UI | Action names | - |
| 1245 | const | `TESTS` | test harness | Test definitions | - |
| 1248 | const | `TEST` | test harness | Test state | - |
| 1251 | function | `startTest` | test harness | Starts a test | - |
| 1260 | function | `testTick` | test harness | Advances a test | - |
| 1269 | function | `endTest` | test harness | Ends a test | - |
| 1277 | const | `TYPE` | test harness | Failure type names | - |
| 1278 | function | `settingsLine` | test harness | Settings summary for a result | - |
| 1282 | function | `resultLine` | test harness | Result summary | - |
| 1287 | function | `testStatus` | UI | Test status in the page | - |
| 1293 | const | `RGN` | test harness | Ragdoll node names | - |
| 1294 | const | `RGL` | test harness | Ragdoll links | - |
| 1297 | const | `RG` | test harness | Ragdoll state | - |
| 1299 | function | `jPts` | test harness | Joint points for the ragdoll | - |
| 1301 | function | `startRagdoll` | test harness | Starts the ragdoll on a fall | - |
| 1310 | function | `ragdollStep` | test harness | Ragdoll step | - |
| 1322 | function | `ragdollJ` | test harness | Joints from the ragdoll | - |
| 1346 | function | `recover` | test harness | Recovers from the ragdoll | - |
| 1362 | function | `drawOverlay` | drawing only | Debug overlay | - |
| 1374 | function | `stepGraph` | drawing only | Height graph data | - |
| 1376 | function | `drawGraph` | drawing only | Height graph | - |
| 1387 | const | `layerDefs` | UI | Layer switch definitions | - |
| 1398 | const | `modeDefs` | UI | Mode buttons and keys 1 to 6 | - |
| 1400 | function | `setMode` | UI | Sets the movement mode | - |
| 1403 | const | `actDefs` | UI | Action buttons and keys | - |
| 1406 | function | `setDemo` | UI | Demo reel on or off | - |
| 1413 | const | `sliderDefs` | UI | Body sliders | - |
| 1422 | const | `gameDefs` | UI | Game-feel sliders (agility, turn preparation) | - |
| 1431 | const | `physDefs` | UI | Physics view switches | - |
| 1439 | function | `renderLog` | UI | Writes the log in the page | - |
| 1451 | function | `reportText` | UI | Copyable report | - |
| 1465 | const | `dbgDefs` | UI | Debug view switches | - |
| 1469 | const | `moveKeys` | UI | Keys for moves (Space, E, Q, F) | - |
| 1481 | function | `stateName` | UI | Current activity name | - |
| 1484 | function | `stats` | UI | Stats readout | - |
| 1492 | function | `resize` | drawing only | Window resize | - |
| 1497 | function | `frame` | movement planning | The page loop: fixed 120 Hz steps from real time | imitated: `src/loop.js:114` (the game's fixed physics step, same 120 Hz) |

Can the planner be read apart from its drawing? Yes, by function: the planning functions (`readInput`, `cutTick`, the
`sharp*` family, `locomote`, `startJump`, `launch`) and the foot planner (`gaitParams` to `updateFeet`) write only `C` and
`feet`. Two catches: `step` (952 to 1126) does the planning (952 to 1027) and the pose (1029 to 1126) in one function, and
the sharp turn reads foot touchdowns (`sharpTick`, 856 to 866: it takes over "at a touchdown"), so the foot planner is part of
the movement, not only of the drawing. The stop condition does not apply.

### b. What the planner needs and gives

| | Sandbox (line) | The game today | What differs |
|---|---|---|---|
| Input: direction | `readInput` 463: a unit direction from the shuttle, course or idle; read at `step` 954 | the pad: `src/input.js:81` frameInput, set at `src/control.js:12`; wish direction at `src/player.js:70` | the game's stick is analog (magnitude matters); the sandbox's direction is always unit length or zero |
| Input: mode and speed | `inp.mode` and `inp.cap`, turned into a speed at 958 (walk 1.6, jog min(4.2, 0.6 top), sprint top) | stance top speeds: `src/stance.js:32` jog `P.jogSpeed` 4.5, `:50` sprint `P.sprintSpeed` 7.0 with R2 | the sandbox's top 8.5 m/s is a peak speed; the game's 7.0 is a 3/4-court average (`docs/physical-limits.md`) |
| Ratings | `P.agi` 25 to 99 (142) through `agiK` 789 (plant and step times 1.2x to 0.8x) and `plantAcc` 813; `P.top`, `P.vert` | quickness as `P.accel` (`src/ratings.js:51`, 38 at 75); `realQ` in `src/movereal.js:16`; speed as `P.sprintSpeed`; vertical as `P.jumpSpeed` | a mapping from quickness (and speed) to agility is needed; there is none today |
| Body size | `P.H`, `P.A` through `dims` 163 | `P.plHeight`, `P.plWingspan`; `src/sbody.js:13` sbDims (same formulas, T30) | the same |
| Time step | fixed 1/120 s (`PHYS_DT` 1496) on its own clock `perfT` (951, 953) | fixed physics step at `P.hz` 120 (`src/loop.js:114`), `simTime` | same rate; but the game's foot planner runs in the render frame (`src/anim.js:966` updateAnim), not the physics step |
| Floor contact | its own: `C.air` (1012 to 1017), feet `state` | `pl.grounded` from the character controller (`src/player.js:147`) | the game's contact comes from physics collisions |
| Output: centre position | `C.pos += C.vel * dt` (976), the centre of mass's path | the kinematic capsule moved by the character controller (`src/player.js:147`), which also blocks against bodies and walls | **who owns the position**: the sandbox integrates it; the game asks the controller, and contact (`src/player.js:116`), the pivot (`src/pivot.js:44`) and the rules can change it |
| Output: velocity | `locomote` 933 (called at 975) / `sharpAcc` 828 (called at 973) | `pl.vx`, `pl.vz`: `src/player.js:97` to `:114`, `src/movereal.js:32` and `:85` | different laws (part a: `locomote`, `cutTick`) |
| Output: facing | `C.yaw`, 980 to 1003 (cut and sharp-turn facing, rate limits) | `pl.yaw` at `src/player.js:184` (stance turn rate); the drawn body's turn limit at `src/anim.js:443` | the game's facing can snap about 96 deg in a frame; the sandbox plans facing through cuts |
| Output: gait phase | `C.phase` (1018 to 1025) | `S.phase` in `src/anim.js:270` (drawing only) | in the sandbox the sharp turn pauses the clock (1025); the game's clock is never paused |
| Output: foot plants | `feet[].plant` (683) | `S.pf` in `src/anim.js:201` animPGFeet (drawing only); the rules' footfalls are separate: `src/pivot.js:34` stepFootfall | two foot systems in the game (drawn feet, rules footfalls) against one in the sandbox |
| Output: pelvis drop | `base` and `pY` (1031 to 1064), `C.ppos` (1069) | `P0.pelvis` at `src/anim.js:649` (drawing only) | the same idea; the sandbox places the pelvis from the centre of mass (`comOff`, 1121 to 1123), the game from the capsule |
| Coordinates | world x, z; `fwdV(y) = (sin y, 0, cos y)`, `leftV` = +x local left (138, 139) | the same convention (`src/anim.js:77` animToLocal, +x left) | none |

### c. Can it run without a browser?

The planning and foot-planning functions use only `THREE.Vector3` and `Quaternion` arithmetic (`V`, 128) and plain numbers.
The headless sim loads real three.js math (`sim/context.js:32`), so they would run there as they are. What would not:
- `mark` (451) touches meshes; it is called from `updateFeet` (683) and `step` (1015).
- `demoTick` (481) calls `Math.random` (483, 486); the game's random draws are recorded by the bug log and must not change.
- `step` calls the harness: `testTick` (953) and `physCheck` (1124), which reaches `fail` and `renderLog` (page DOM, 1197 to
  1204).
- Everything in the drawing, harness and UI groups.
So: the planner runs headless once those four calls are left out. The game's online snapshot and replay would also need the
planner's state (`C.cut`, `C.jump`, `feet`) as data: it is plain objects and vectors, which the snapshot can carry.

### d. What the sandbox does not have yet (CJ's four concerns, `mediator/TASKS.md` requests list)

1. **Stop into stillness on a released stick** ("brace and stop much faster"): **missing.** A stop is `locomote`'s braking
   (933 to 948: `brakeRate` at most 4.5 m/s2, ramping 0.85x to 1.3x through the stop) with the landing foot at the capture
   point (`landTarget`, 587 to 611). There is no braced stop. The sandbox's input never lets go of the stick while running:
   the shuttle lowers its speed cap near the end (476 to 477) and turns 180 deg; only Stand gives a zero direction (466).
2. **Small shifts that are not a stop**: **missing.** Below `TUNE.cutMinDeg` 30 deg or `cutMinSpeed` 1.1 m/s (788) a change is
   only steered by `locomote`'s grip limit; standing, `idleTarget` (612) re-steps the feet. Nothing tells a small shift apart.
3. **A body push-off on a start**: **partly.** A start has hard-start steps (`gaitParams` 553, quick short steps), the foot
   landing behind the centre of mass (`landTarget`, accelerating branch), and the trunk lean 1.25 atan(a/g) (1075), with
   first-order speed-up (tau 1.15 s, 933). There is no planned push-off of the body from standing like the sharp turn's drive
   (`TURN.drive`, 795).
4. **The legs on a 90 deg cut**: **present.** `cutTick` (895) gives a penultimate step from 60 deg, a plant 0.10 + 0.0023 x
   angle s, the hips pre-turned (994), a cut lean (1076) and a flat run through it (1052); the feet follow
   `landTarget` and `updateFeet`.

**Where its input comes from:** `readInput` (463), fed by the mode buttons and keys 1 to 6 (`modeDefs` 1398, `setMode` 1400),
the demo reel (`demoTick` 481) and move keys (`moveKeys` 1469). A controller would plug in at `readInput`: return the stick as
a direction relative to the camera, a mode from the stick's magnitude and R2, and a cap.

### e. Options (a proposal for the Mediator and CJ)

1. **The planner owns the position.** Port `C`, `locomote`, `cutTick`, the `sharp*` family and the foot planner into `src/`,
   run them in the physics step, and set the capsule's velocity from the planner each step (the capsule follows; collisions
   still stop it). Changes: `src/player.js` and `src/defender.js` movement blocks; the foot planner moves out of the render
   frame (`src/anim.js:201`) into game state. Risks: online (the planner's state and feet go in the snapshot), the rules'
   footfalls (`src/pivot.js:34`) would have two foot systems to reconcile, the headless sim and regression baseline change,
   bots are tuned on instant movement. Size: large (several tasks).
2. **The planner runs beside the game and steers the capsule.** The planner keeps its own centre position and velocity; the
   game drives the capsule toward it each step and pulls the planner back when contact, the pivot or a wall stops the capsule.
   Changes: fewer game files. Risks: the two positions drift apart under contact, and every resync rule is a new place for bugs;
   online and headless as in 1. Size: medium.
3. **Rewrite the planner's rules into the game's own code** (`src/movereal.js`, `src/anim.js`), as T36 step 1 did, but with the
   sandbox's numbers and phases (approach speed, penultimate step, plant times, exits, the 4 m/s2 push, first-order starts,
   the braking ramp, the sharp-turn script). Changes: the smallest structure change. Risks: drifting into imitation again (step 1
   did) unless a side-by-side comparison with the sandbox is the judge; the sharp turn's touchdown takeover needs the foot planner
   in the physics step anyway. Size: medium, plus the comparison tool.

## The sandbox's drawn balance, M5 (16 Dec 2026)

Measured with `tools/anim-sandbox/harness/balance.py` on `Animation` 7e16254 (sandbox `tools/anim-sandbox/index.html`): the
sandbox stepped headless at 120 Hz; after each step the drawn joints the page has just computed for drawing (`PH.J`, from
`computeJ`, 1210) give the **drawn body's centre of mass**, with the segment table of de Leva (1996, J Biomech 29(9):1223-1230,
Table 4, males: head 6.94%, upper / middle / lower trunk 15.96 / 16.33 / 11.17%, upper arm 2.71, forearm 1.62, hand 0.61, thigh
14.16, shank 4.33, foot 1.37; centres 59.76, 29.99, 45.02, 61.15, 57.72, 45.74, 79.00, 40.95, 44.59, 44.15% from the first
point). Joints mapped: suprasternale = `nb`, xiphoid = `mid`, omphalion = `sb`, mid-hip = `P0`, the head's centre = `head`, MET3
= `hd`, heel and toe tip = `heel`, `tip`. Measure only: the page's movement, feet and pose are unchanged.

**What is measured.** Along the direction of travel (the velocity above 0.3 m/s, else the facing): the centre against the
midpoint of the planted feet (both feet if none is planted), against the rearmost planted heel and the foremost planted toe;
with both feet down, the distance outside the support area (hull of both drawn feet, the sandbox's own foot width 0.026 H);
the centre against the movement root `C.pos`; trunk pitch (pelvis `P0` to neck base `nb`, forward positive); every foot lift
and its reason (`clock`: the gait clock, 719; `past-lift-point`: a planted foot past the clock's lift point, 722;
`overstretch`: the leg overstretched or the hip over-extended behind, 727; `missed-step`: both feet down too long, 732;
`idle`: a standing re-step, 739; `turn-script`, `turn-handback`: the scripted sharp turn, 958 to 971). A "catch" is any
lift that is not a gait-clock step (idle steps included, listed apart). Joint-limit hits are the `joint` entries of the
sandbox's own failure log. Phases are read from the motion (`label()` in the tool): standing (under 0.3 m/s), start (within
1.5 s of standing and speeding up), stop (standing again within 2 s and slowing), 180 (a cut of 135 deg or more), cut (30 to
135 deg, `cutTick`), circle (heading turning faster than 20 deg/s above 1 m/s, outside a cut), straight walk / jog / sprint
(under 2.0, 2.0 to 4.6, over 4.6 m/s), move (spin, juke), air.

**Two facts behind the numbers.** (1) The drawn centre is the movement root, by construction: each step the pelvis is
placed so that the drawn centre (the sandbox's own Winter / Dempster table, `comOf`, 1255) lands on `C.pos` (`comOff`, 1203,
used at 1151). Measured with de Leva, the drawn centre stays within 1 cm of the root in every phase of CJ's recording (medians -0.7 to +0.5 cm).
In the nine tests the medians stay within 1.5 cm, apart from Defense (up to 3.1 cm, its side shuffle). So "the legs in front of the weight" is where the feet are put and how the trunk is posed around a centre that the movement
moves; the body is never drawn off its centre. (2) The sandbox's balance check (`physCheck`, 1287) already uses the drawn
joints (`comOf(J)`, 1290), but its standing check runs only below 1 m/s with both feet down (`hs<1`, 1313), and its step check only
looks sideways (the foot's outer edge, 1307 to 1309), so a centre behind the feet while moving is never flagged.

### Results by phase

Centre and heel distances in cm, positive = ahead along travel. "Behind rear heel" is the share of steps with a planted foot in
which the centre is behind the heel of the rearmost planted foot. "Outside support" is the share of both-feet-down steps with
the centre outside the hull.

**stick-2026-12-16-circle.json** (1921 steps, 16.0 s; lifts {'clock': 22, 'idle': 3, 'overstretch': 15, 'past-lift-point': 8, 'turn-handback': 1, 'turn-script': 2}; failure log {'joint': 27, 'slip': 1, 'step': 2})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 1.73 | -27 / -9 / -9 | 19% | -12 / 6 / 6 | 3% of 133 steps | 0.3 | -0.03 / 0.00 / 0.01 | 0% | 3 (idle 3) | 0 |
| start | 2.07 | -25 / 4 / 26 | 25% | -17 / 16 / 43 | 0% of 3 steps | -0.1 | 0.06 / 0.22 / 0.48 | 0% | 0 (–) | 3 |
| jog straight | 0.56 | -16 / 19 / 33 | 21% | -10 / 29 / 56 | – | 0.1 | 0.10 / 0.16 / 0.22 | 0% | 0 (–) | 1 |
| sprint straight | 0.15 | 25 / 29 / 56 | 0% | 47 / 62 / 73 | – | -0.7 | 0.40 / 0.44 / 0.46 | 0% | 0 (–) | 1 |
| 180 | 1.98 | -25 / 5 / 54 | 17% | -14 / 29 / 70 | 13% of 39 steps | -0.0 | -0.18 / 0.43 / 0.80 | 19% | 4 (overstretch 1, turn-handback 1, turn-script 2) | 3 |
| cut | 5.54 | -20 / 14 / 57 | 18% | -8 / 28 / 72 | 26% of 42 steps | -0.0 | 0.11 / 0.24 / 0.40 | 0% | 11 (overstretch 11) | 16 |
| circle | 3.23 | -12 / 14 / 44 | 11% | -1 / 26 / 60 | 13% of 23 steps | -0.1 | 0.12 / 0.24 / 0.37 | 0% | 11 (overstretch 3, past-lift-point 8) | 3 |
| stop | 0.76 | -73 / -37 / 31 | 85% | -60 / -29 / 52 | 100% of 15 steps | 0.5 | -0.02 / 0.09 / 0.21 | 0% | 0 (–) | 0 |

**test Walk** (1921 steps, 16.0 s; lifts {'clock': 27, 'idle': 3}; failure log {'joint': 6})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 0.93 | -11 / -7 / 7 | 14% | -3 / 8 / 14 | 0% of 34 steps | 0.5 | -0.02 / -0.01 / 0.01 | 0% | 3 (idle 3) | 0 |
| start | 2.98 | -20 / -3 / 15 | 14% | -6 / 22 / 46 | 0% of 93 steps | 0.1 | 0.04 / 0.10 / 0.11 | 0% | 0 (–) | 0 |
| walk straight | 11.69 | -30 / -10 / 12 | 29% | -16 / 18 / 49 | 0% of 398 steps | 0.2 | 0.04 / 0.04 / 0.07 | 0% | 0 (–) | 5 |
| stop | 0.41 | -33 / -13 / -2 | 45% | -18 / 2 / 13 | 0% of 3 steps | 0.5 | 0.02 / 0.04 / 0.04 | 0% | 0 (–) | 1 |

Not in this run: jog straight, sprint straight, 180, circle.

**test Cuts** (2881 steps, 24.0 s; lifts {'clock': 53, 'idle': 1, 'overstretch': 3, 'past-lift-point': 4, 'turn-handback': 2, 'turn-script': 4}; failure log {'joint': 22, 'slip': 2})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 0.08 | -9 / -9 / -4 | 0% | 7 / 8 / 9 | 0% of 8 steps | 0.3 | 0.00 / 0.00 / 0.00 | 0% | 1 (idle 1) | 0 |
| start | 2.05 | -26 / 4 / 21 | 28% | -16 / 12 / 37 | 0% of 3 steps | 0.1 | 0.08 / 0.17 / 0.27 | 0% | 0 (–) | 0 |
| jog straight | 11.24 | -20 / 18 / 41 | 20% | -9 / 27 / 59 | – | 0.1 | 0.05 / 0.14 / 0.23 | 0% | 0 (–) | 8 |
| 180 | 4.04 | -23 / 10 / 45 | 15% | -10 / 36 / 67 | 8% of 84 steps | -0.2 | -0.20 / 0.18 / 0.81 | 19% | 6 (turn-handback 2, turn-script 4) | 4 |
| cut | 4.41 | -17 / 18 / 48 | 15% | -5 / 31 / 61 | 100% of 2 steps | 0.2 | -0.03 / 0.14 / 0.35 | 4% | 2 (overstretch 2) | 8 |
| circle | 2.14 | -23 / 10 / 35 | 23% | -9 / 20 / 50 | 20% of 25 steps | 0.0 | 0.08 / 0.17 / 0.25 | 0% | 5 (overstretch 1, past-lift-point 4) | 2 |
| stop | 0.04 | 19 / 19 / 20 | – | – | – | -0.0 | 0.10 / 0.12 / 0.14 | 0% | 0 (–) | 0 |

Not in this run: sprint straight.

**test Jog** (1921 steps, 16.0 s; lifts {'clock': 34, 'turn-handback': 2, 'turn-script': 6}; failure log {'joint': 13})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 0.08 | -9 / -8 / -7 | 0% | 6 / 7 / 7 | 0% of 10 steps | 0.3 | 0.00 / 0.00 / 0.00 | 0% | 0 (–) | 0 |
| start | 2.63 | -25 / 8 / 34 | 22% | -11 / 18 / 53 | 0% of 4 steps | -0.0 | 0.09 / 0.21 / 0.29 | 0% | 0 (–) | 1 |
| jog straight | 8.07 | -20 / 18 / 42 | 20% | -9 / 28 / 60 | – | 0.1 | 0.04 / 0.13 / 0.21 | 0% | 0 (–) | 6 |
| 180 | 5.04 | -25 / 7 / 43 | 17% | -16 / 35 / 74 | 4% of 129 steps | 0.4 | -0.23 / 0.16 / 0.78 | 25% | 8 (turn-handback 2, turn-script 6) | 6 |
| stop | 0.18 | 18 / 19 / 20 | – | – | – | -0.1 | 0.08 / 0.13 / 0.16 | 0% | 0 (–) | 0 |

Not in this run: sprint straight, circle.

**test Sprint** (2161 steps, 18.0 s; lifts {'clock': 38, 'past-lift-point': 5, 'turn-handback': 4, 'turn-script': 8}; failure log {'joint': 32})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 0.04 | -9 / -9 / -8 | 0% | 6 / 6 / 7 | 0% of 5 steps | 0.2 | 0.00 / 0.00 / 0.00 | 0% | 0 (–) | 0 |
| start | 3.38 | -6 / 22 / 44 | 7% | 1 / 29 / 71 | 0% of 2 steps | -0.5 | 0.16 / 0.40 / 0.52 | 0% | 3 (past-lift-point 3) | 8 |
| sprint straight | 3.27 | -7 / 21 / 49 | 17% | -7 / 38 / 71 | – | -0.3 | 0.23 / 0.32 / 0.41 | 0% | 2 (past-lift-point 2) | 9 |
| 180 | 8.39 | -22 / 11 / 48 | 14% | -11 / 35 / 73 | 3% of 175 steps | -0.2 | -0.21 / 0.16 / 0.80 | 21% | 12 (turn-handback 4, turn-script 8) | 5 |
| stop | 2.93 | -21 / 18 / 54 | 22% | -12 / 29 / 73 | – | 0.1 | 0.01 / 0.14 / 0.24 | 0% | 0 (–) | 10 |

Not in this run: jog straight, circle.

**test Defense** (1200 steps, 10.0 s; lifts {'clock': 34, 'idle': 1}; failure log {'joint': 6, 'step': 1})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 1.26 | -9 / -9 / -9 | 0% | 6 / 6 / 6 | – | 0.0 | 0.46 / 0.47 / 0.48 | 0% | 1 (idle 1) | 0 |
| start | 6.13 | -36 / -13 / 34 | 56% | -34 / -16 / 35 | 0% of 32 steps | 0.3 | 0.09 / 0.18 / 0.25 | 0% | 0 (–) | 6 |
| walk straight | 0.05 | -15 / -12 / -11 | 100% | -13 / -10 / -9 | – | 1.5 | 0.13 / 0.14 / 0.14 | 0% | 0 (–) | 0 |
| jog straight | 0.01 | -24 / -24 / -24 | 100% | -23 / -23 / -23 | – | 3.1 | 0.06 / 0.06 / 0.06 | 0% | 0 (–) | 0 |
| stop | 2.55 | -14 / 10 / 31 | 20% | -12 / 16 / 36 | 0% of 67 steps | -1.3 | -0.28 / -0.04 / 0.14 | 49% | 0 (–) | 0 |

Not in this run: sprint straight, 180, circle.

**test Jump** (1990 steps, 16.6 s; lifts {}; failure log none)

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 9.25 | -9 / -5 / -5 | 0% | 6 / 10 / 10 | 0% of 1110 steps | 0.2 | -0.01 / 0.01 / 0.38 | 0% | 0 (–) | 0 |
| air | 7.33 | -8 / -2 / 8 | 0% | 5 / 9 / 10 | 0% of 410 steps | 0.4 | -0.09 / 0.01 / 0.58 | 25% | 0 (–) | 0 |

Not in this run: start, jog straight, sprint straight, 180, circle, stop.

**test Backflip** (1990 steps, 16.6 s; lifts {}; failure log {'air': 10})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 9.25 | -9 / -7 / -7 | 0% | 6 / 8 / 8 | 0% of 1110 steps | 0.3 | -0.01 / 0.01 / 0.38 | 0% | 0 (–) | 0 |
| air | 7.33 | -48 / -7 / 43 | 0% | 5 / 7 / 8 | 0% of 410 steps | -0.1 | -1.02 / 0.20 / 1.12 | 19% | 0 (–) | 0 |

Not in this run: start, jog straight, sprint straight, 180, circle, stop.

**test Spin** (1480 steps, 12.3 s; lifts {'idle': 20}; failure log {'slip': 5})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 9.25 | -9 / -9 / -9 | 0% | 6 / 6 / 6 | 0% of 1055 steps | 0.3 | -0.01 / 0.00 / 0.01 | 0% | 0 (–) | 0 |
| move | 3.08 | -10 / -10 / -9 | 0% | 4 / 4 / 5 | 0% of 25 steps | 0.8 | -0.01 / -0.00 / 0.01 | 0% | 20 (idle 20) | 0 |

Not in this run: start, jog straight, sprint straight, 180, circle, stop.

**test Juke** (1434 steps, 11.9 s; lifts {'clock': 27, 'overstretch': 3, 'past-lift-point': 6}; failure log {'joint': 13, 'slip': 4, 'step': 1})

| Phase | s | Centre vs feet midpoint, cm (p10 / 50 / 90) | Behind rear heel | Centre vs rear heel, cm | Outside support (both down) | Centre vs root, cm (fwd, median) | Trunk pitch, rad (p10 / 50 / 90) | Trunk back | Catches (reasons) | Joint-limit hits |
|---|---|---|---|---|---|---|---|---|---|---|
| standing | 0.08 | -9 / -8 / -7 | 0% | 6 / 7 / 7 | 0% of 10 steps | 0.3 | 0.00 / 0.00 / 0.00 | 0% | 0 (–) | 0 |
| start | 1.32 | -33 / 3 / 32 | 24% | -20 / 17 / 52 | 0% of 4 steps | -0.1 | 0.03 / 0.21 / 0.26 | 0% | 0 (–) | 0 |
| jog straight | 3.33 | -16 / 18 / 43 | 16% | -6 / 29 / 58 | 0% of 25 steps | 0.0 | 0.09 / 0.17 / 0.26 | 0% | 3 (past-lift-point 3) | 0 |
| 180 | 0.44 | -17 / 18 / 46 | 19% | -8 / 31 / 62 | – | -0.0 | 0.07 / 0.15 / 0.21 | 0% | 0 (–) | 0 |
| cut | 2.88 | -11 / 19 / 52 | 8% | 2 / 31 / 63 | 50% of 2 steps | 0.2 | 0.01 / 0.19 / 0.34 | 1% | 3 (overstretch 3) | 5 |
| circle | 1.44 | -22 / 6 / 35 | 32% | -9 / 8 / 36 | 25% of 12 steps | 0.1 | 0.07 / 0.17 / 0.27 | 0% | 3 (past-lift-point 3) | 0 |
| move | 2.46 | -24 / 8 / 35 | 29% | -12 / 15 / 50 | – | 0.2 | 0.04 / 0.14 / 0.24 | 0% | 0 (–) | 8 |

Not in this run: sprint straight, stop.

### Against the reference (Brief 2, motion brief 9)

| Phase | Reference | Sandbox drawn body (CJ's recording; tests) | Where it differs |
|---|---|---|---|
| standing | Centre inside the feet (quiet standing; no distance given in the briefs) | Inside the support by 5.6 to 6.8 cm (p90 / median); 9 cm behind the feet's midpoint, about over the ankles. Outside 3% of both-down steps (idle re-steps). Tests: inside in every both-down step, 5 to 9 cm behind the midpoint | Matches (inside). |
| start | Trunk 0.86, 0.77, 0.72 rad at toe-off of steps 1 to 3 (Brief 2, start table); fit 0.81 at 0.2 s, 0.73 at 0.55 s, 0.46 at 2.4 s | Trunk median 0.22 rad, p90 0.48 (recording); 0.10 to 0.40 medians in the tests (Sprint start 0.40, Walk 0.10). Centre 4 cm ahead of the feet's midpoint (median), behind the rear heel 25% | **Far too upright:** 0.4 to 0.6 rad less lean than the first steps. |
| jog straight | Trunk lean_steady about 0.25 rad [est., Brief 2 fit] | Trunk median 0.16 (recording), 0.13 to 0.17 (Jog, Cuts, Juke tests); centre 19 cm ahead of the feet's midpoint | Slightly upright (0.08 to 0.12 rad less). |
| sprint straight | The same steady lean about 0.25 rad [est.]; foot lands 0.39 to 0.44 m ahead of the centre at braking contact only | Trunk median 0.44 (recording, 0.15 s only), 0.32 (Sprint test); centre 29 / 21 cm ahead of the feet's midpoint | Leans more than the estimate (0.07 to 0.19 rad). Thin evidence: 0.15 s in the recording. |
| 180 | Penultimate step upright or leaning back; 36 to 42 deg (0.63 to 0.73 rad) trunk inclination at the 180 plant contact (motion brief 9, plant table); centre behind the feet while braking | Trunk p10 / 50 / 90: -0.18 / 0.43 / 0.80; leans back (under -0.05 rad) 19% of the time. Centre 5 cm ahead of the feet's midpoint (median), behind the rear heel only 17%; outside the support in 13% of both-down steps. Tests: trunk median 0.15 to 0.18, behind the rear heel 14 to 19% | Range spans the reference, but the centre is mostly **ahead** of the feet where the reference has it behind them while braking; the back lean (19%) is the "leans back" CJ sees. |
| circle | Lean into the turn, tan(lean) = v^2 / (g r) (Brief 2); no forward-back number | Not measured sideways (pitch only): trunk median 0.24; **3.4 catches a second** (8 past-lift-point, 3 overstretch in 3.2 s); half the turning time is spent in `cut` instead (5.5 s, 11 overstretch catches, 16 of 27 joint-limit hits) | The circle is run as a chain of cuts with catch steps (M6's subject). The inward lean was not measured here. |
| stop | Centre behind the feet over 90% of the time, 30 cm behind the foot in a 13 m stop; trunk near upright (motion brief 9 line 277, Brief 2 stopping table) | Centre behind the rear heel 85% of the time, 29 cm behind it (median), 37 cm behind the feet's midpoint; trunk 0.09 rad; outside the support in all 15 both-down steps (17 to 21 cm) | **Matches** (85% against over 90%; 29 against 30 cm). |

Tests not in the recording: Walk (start, walk straight, stop: centre 3 to 13 cm behind the feet's midpoint, trunk 0.04
to 0.10); Defense (side steps: the tool's "start" label covers its shuffle, centre behind the rear heel 56%); Jump, Backflip
(standing and air only, centre within 8 cm behind the midpoint); Spin (20 idle re-steps while spinning in place, 5 slips);
Juke (catches 3 in jog, 3 in cut, 3 in circle).

**Short answer for CJ.** The body's weight is always drawn exactly where the movement puts it; the legs are not drawn in
front of it in a straight run, and in a stop they are in front by about 30 cm, as in real stops. What differs: (1) on starts
he stands far too upright (0.22 rad against about 0.8 rad of real lean), so the feet run out ahead of a body that is not
falling into the run; (2) in a 180 the trunk leans back about a fifth of the time and the weight sits over or ahead of the
feet where a real player keeps it behind them while braking; (3) turning that is not a straight 180 (cuts and circles) is a
run of catches: in CJ's 16 s recording 23 of the 48 moving foot lifts were catch steps (15 overstretch, 8 past the lift point),
about 1.4 a second overall and 3.4 a second while circling, and 16 of the 27 joint-limit hits came in cuts.

**Not measured:** sideways lean in curves; the extrapolated centre (centre plus velocity over the pendulum frequency), which is
what balance needs in motion; foot-to-centre distance at the moment of touchdown only (the numbers are over the whole phase).

## Plan against body, M17 (17 Dec 2026)

Measured with `tools/anim-sandbox/harness/plan-vs-body.py` on `Animation` af82e6e ("Planted cuts" on, falls on, agility 70), over
`cut-check.py`'s 21-case sweep and CJ's two recordings. Measure only; the one hook added to the page, `pcPlantDistK` (the plant
foot's distance multiplier, 1 = as built), changes nothing at 1 (`cut-check.py` output identical with and without it).

**Method.** Each frame (120 Hz): the plan is the movement root `C.pos` (horizontal) and the height the pelvis placement aims the centre
of mass at (`C.ppos.y + C.comOff.y`); the drawn centre of mass is M5's de Leva computation on the drawn joints. Filter: Butterworth, 2nd
order run forward and backward (`scipy.signal.butter(2, fc / 60)` + `filtfilt`: 4th-order zero-lag), fc 20 Hz and 50 Hz, fs 120 Hz, on
each coordinate of the drawn centre of mass; acceleration by central differences; implied force per body weight: vertical
1 + a_y / g, horizontal |a_h| / g. Coefficients: 20 Hz b = [0.155051, 0.310102, 0.155051], a = [1, -0.620204, 0.240408]; 50 Hz
b = [0.689306, 1.378612, 0.689306], a = [1, 1.279632, 0.477592]. Frame events: a foot's touchdown or lift, a catch (overstretch, past
the lift point, missed step), a planted leg past 0.97 of its length from hip to ankle (where `ik` starts softening).

**What it says, in short.**
- **The drawn body's pushes are mostly a measuring artefact of the drawn pose, not a real push.** The plan never goes past 1.8 body
  weights; the drawn centre of mass jumps from frame to frame. Raw peaks are 10 to 33 body weights horizontal in the sweep; even at
  20 Hz they are 2.5 to 4.3 horizontal and 2.5 to 17.9 vertical (CJ's arc recording: 13.3 and 21.8), grip use is over 1.0 on 7 to
  33% of the frames with a foot down, and 171 of the 435 spikes over 1.9 come in plain running, outside any cut. The spikes sit on
  frames where a planted leg is at its reach limit (204), on touchdowns and lifts (186), or on no event (164). The drawn centre of
  mass rides 2.6 to 3.8 cm under the height the plan aims at (medians by phase), and 0.5 to 1.9 cm off the planned path horizontally.
- **A real-speed exit from one plant at 6 m/s:** with the floor push-back the drawn body shows (a generous bound, since it includes the
  spikes), one plant allows the reference exit at 120 to 180 deg, not at 90 deg (0.62 of the approach against 0.745), and at 45 and 60
  deg one plant cannot turn the run fully (Brief 2: the next steps finish the turn).
- **Knees:** the plant knee follows both the planned hip drop and the plant foot's distance (0.5x to 1.5x the drop: 0.72 to 1.74 rad;
  0.8x to 1.2x the distance: 1.73 down to 0.80 rad); the penultimate knee follows the drop only (1.29 to 2.08 rad; the distance moves it
  under 0.05).
- **Recording 2's 79 deg cut is triggered once**, at 13.983 s, and then sits in its braking phase for 2.6 s: the planned turn takes over
  only at a touchdown while the other foot is in the air on the turn side, and in this cut every touchdown is followed one frame later
  by an overstretch lift of the other foot, so the takeover never comes. Meanwhile the braking phase holds the speed at 2.82 m/s, also
  after the stick is let go (15.19 s), and every step is an overstretch catch, until the 2.2 s fallback lets the cut run its plain end.

**Part 1, sweep and recordings** (window: the cut from 0.5 s before to 0.5 s after; the recordings from 0.5 s on). Peaks in body weights; grip = horizontal / vertical on frames with a foot down; angle = implied force against the stance-foot-to-centre line, median / 90th percentile, 20 Hz.

| Case | Window, s | Horizontal peak raw / 20 / 50 Hz | Vertical peak raw / 20 / 50 Hz | Grip peak raw / 20 Hz | Grip over 1.0, share raw / 20 Hz | Force-line angle, deg | Spikes over 1.9 (20 Hz) / with no event |
|---|---|---|---|---|---|---|---|
| 45@3 | 2.5 to 5.433 | 17.8 / 2.63 / 10.9 | 7.3 / 2.72 / 5.4 | 32.2 / 12.9 | 21% / 16% | 16 / 66 | 13 / 7 |
| 60@3 | 2.5 to 5.475 | 21.9 / 2.53 / 13.6 | 7.3 / 2.65 / 5.4 | 26.8 / 10.2 | 20% / 17% | 15 / 62 | 12 / 7 |
| 90@3 | 2.5 to 5.567 | 26.6 / 2.74 / 16.8 | 8.0 / 2.52 / 7.8 | 30.2 / 5.6 | 21% / 18% | 16 / 65 | 12 / 8 |
| 120@3 | 2.5 to 5.708 | 11.6 / 2.71 / 7.7 | 7.6 / 2.75 / 5.6 | 24.2 / 6.4 | 20% / 14% | 16 / 59 | 9 / 5 |
| 135@3 | 2.5 to 5.783 | 10.0 / 2.89 / 7.3 | 8.6 / 3.01 / 7.3 | 24.2 / 9.4 | 20% / 15% | 17 / 61 | 10 / 7 |
| 150@3 | 2.5 to 5.85 | 15.7 / 3.03 / 12.9 | 7.6 / 2.87 / 5.7 | 24.2 / 7.4 | 18% / 14% | 16 / 62 | 11 / 8 |
| 180@3 | 2.5 to 5.6 | 11.7 / 3.23 / 8.9 | 21.2 / 6.16 / 16.9 | 24.2 / 9.1 | 26% / 18% | 20 / 84 | 12 / 5 |
| 45@4.5 | 2.5 to 5.008 | 21.0 / 3.43 / 15.0 | 10.3 / 2.93 / 8.8 | 8.4 / 12.7 | 25% / 22% | 19 / 108 | 14 / 7 |
| 60@4.5 | 2.5 to 5.05 | 25.5 / 3.10 / 16.3 | 10.3 / 3.15 / 9.7 | 29.2 / 10.8 | 28% / 24% | 19 / 111 | 16 / 6 |
| 90@4.5 | 2.5 to 5.142 | 31.7 / 3.20 / 19.9 | 10.3 / 4.37 / 11.7 | 131.6 / 3.9 | 24% / 22% | 21 / 100 | 12 / 4 |
| 120@4.5 | 2.5 to 5.283 | 17.3 / 3.58 / 12.4 | 10.4 / 5.94 / 12.0 | 38.9 / 5.2 | 30% / 22% | 18 / 101 | 14 / 7 |
| 135@4.5 | 2.5 to 5.358 | 15.4 / 3.02 / 10.7 | 12.3 / 6.98 / 12.1 | 9.7 / 9.2 | 32% / 25% | 17 / 108 | 15 / 7 |
| 150@4.5 | 2.5 to 5.425 | 15.4 / 3.28 / 10.3 | 13.5 / 8.47 / 12.3 | 50.1 / 9.1 | 33% / 24% | 16 / 79 | 15 / 7 |
| 180@4.5 | 2.5 to 5.567 | 18.0 / 3.57 / 17.6 | 15.3 / 11.85 / 14.8 | 12.3 / 5.0 | 25% / 19% | 18 / 81 | 18 / 7 |
| 45@6 | 2.5 to 5.275 | 31.2 / 3.30 / 26.2 | 9.3 / 3.80 / 8.7 | 11.0 / 9.0 | 27% / 22% | 19 / 87 | 17 / 3 |
| 60@6 | 2.5 to 5.317 | 26.8 / 3.05 / 16.3 | 9.3 / 3.81 / 7.3 | 33.9 / 16.9 | 26% / 24% | 19 / 96 | 17 / 3 |
| 90@6 | 2.5 to 5.408 | 33.0 / 3.01 / 20.8 | 8.8 / 5.72 / 8.1 | 26.2 / 3.4 | 24% / 24% | 24 / 101 | 13 / 3 |
| 120@6 | 2.5 to 5.55 | 13.0 / 2.75 / 9.1 | 11.3 / 5.70 / 10.5 | 12.2 / 13.7 | 31% / 22% | 20 / 82 | 11 / 2 |
| 135@6 | 2.5 to 5.625 | 12.6 / 3.06 / 10.5 | 13.8 / 6.81 / 12.5 | 41.9 / 7.8 | 33% / 24% | 19 / 79 | 14 / 4 |
| 150@6 | 2.5 to 5.692 | 13.3 / 3.26 / 11.1 | 14.0 / 7.93 / 12.3 | 100.6 / 7.3 | 30% / 22% | 19 / 73 | 15 / 4 |
| 180@6 | 2.5 to 5.55 | 33.0 / 4.29 / 25.0 | 97.2 / 17.88 / 71.8 | 15.9 / 9.7 | 28% / 23% | 23 / 130 | 24 / 6 |
| sharp-turns-arc | 0.5 to 20.7 | 93.9 / 13.29 / 78.2 | 169.9 / 21.78 / 137.4 | 41.5 / 27.6 | 35% / 30% | 27 / 116 | 106 / 31 |
| stand-after-running | 0.5 to 26.225 | 39.0 / 3.40 / 25.1 | 37.1 / 13.10 / 35.0 | 47.5 / 18.5 | 11% / 7% | 7 / 41 | 35 / 16 |

Spikes over 1.9 body weights (20 Hz), all 435 of them, by phase: run 171, cut:plant 91, cut:exit 91, cut:brake 46, cut:pre 33, cut:pen 3. Events within 2 frames (a spike can have several): reach-limit 204, none 164, lift 102, touchdown 84, catch:past-lift-point 7, catch:overstretch 4.

**Drift, drawn centre of mass minus the plan** (horizontal: against `C.pos`; vertical: against the height the pelvis placement aims at, `C.ppos.y + C.comOff.y`), cm, range over all 23 runs:

| Phase | Horizontal median | Horizontal max | Vertical median | Vertical max (abs) |
|---|---|---|---|---|
| cut:brake | 0.6 to 1.1 | 1.3 to 2.7 | -3.7 to -3.5 | 3.8 to 4.1 |
| cut:exit | 0.9 to 1.9 | 1.4 to 2.4 | -3.6 to -3.3 | 3.6 to 4.2 |
| cut:pen | 0.6 to 1.0 | 0.6 to 1.5 | -3.6 to -3.1 | 3.2 to 3.8 |
| cut:plant | 0.9 to 1.9 | 1.7 to 2.4 | -3.5 to -2.6 | 3.1 to 3.6 |
| cut:pre | 0.5 to 0.9 | 0.7 to 1.6 | -3.5 to -3.4 | 3.7 to 3.9 |
| run | 1.0 to 1.2 | 1.4 to 4.3 | -3.8 to -3.4 | 3.9 to 4.2 |

**Part 2, impulse budget** (speeds in m/s; each contact from its foot's touchdown to its lift, so the penultimate and the plant overlap in double support; friction allows mu (1.0) x the floor's push-back summed over the contact, the push-back taken from the drawn body at 20 Hz):

| Case | Penultimate: in, out, change / allowed | Plant: in, out, change / allowed | First exit step: change / allowed | Best exit from one plant (share) | Reference exit (share) |
|---|---|---|---|---|---|
| 45@3 | 2.48, 2.41, 0.34 / 1.35 | 2.47, 2.81, 2.05 / 3.08 | 0.22 / 2.11 | 4.28 (1.54) | 2.78 (1.000) |
| 60@3 | 2.48, 2.35, 0.29 / 1.36 | 2.47, 2.58, 2.53 / 3.76 | 0.46 / 1.80 | 4.33 (1.55) | 2.54 (0.915) |
| 90@3 | 2.48, 2.28, 0.27 / 1.55 | 2.47, 2.10, 3.25 / 4.68 | 0.52 / 2.12 | 3.97 (1.43) | 2.07 (0.745) |
| 120@3 | 2.48, 1.29, 1.52 / 3.67 | 2.47, 1.93, 3.82 / 5.49 | 0.54 / 2.25 | 3.82 (1.37) | 1.89 (0.680) |
| 135@3 | 2.48, 0.80, 2.23 / 4.88 | 2.47, 1.83, 3.99 / 5.75 | 0.56 / 2.37 | 3.73 (1.34) | 1.80 (0.647) |
| 150@3 | 2.48, 0.53, 2.49 / 5.55 | 2.47, 1.74, 4.08 / 5.89 | 0.58 / 2.56 | 3.62 (1.30) | 1.71 (0.615) |
| 180@3 | 2.48, 0.37, 2.85 / 6.85 | 2.47, 1.56, 4.04 / 5.87 | 0.69 / 4.42 | 3.39 (1.22) | 1.53 (0.550) |
| 45@4.5 | 3.87, 3.82, 0.37 / 1.29 | 3.86, 4.21, 2.36 / 3.46 | 0.53 / 1.23 | 4.86 (1.16) | 4.17 (1.000) |
| 60@4.5 | 3.87, 3.76, 0.30 / 1.30 | 3.86, 3.85, 2.86 / 3.92 | 0.77 / 1.26 | 3.98 (0.95) | 3.82 (0.915) |
| 90@4.5 | 3.87, 3.08, 0.82 / 1.48 | 3.27, 2.83, 4.05 / 4.90 | 0.59 / 1.79 | 3.66 (0.88) | 3.11 (0.745) |
| 120@4.5 | 3.87, 1.64, 2.63 / 3.79 | 2.93, 2.87, 5.03 / 5.97 | 0.53 / 1.77 | 3.93 (0.94) | 2.84 (0.680) |
| 135@4.5 | 3.87, 1.07, 3.42 / 4.79 | 2.79, 2.73, 5.10 / 6.51 | 0.54 / 1.75 | 4.23 (1.01) | 2.70 (0.647) |
| 150@4.5 | 3.87, 0.73, 3.97 / 5.71 | 2.89, 2.60, 5.30 / 7.05 | 0.56 / 1.83 | 4.39 (1.05) | 2.57 (0.615) |
| 180@4.5 | 3.68, 0.70, 4.38 / 7.65 | 3.56, 2.22, 5.78 / 8.10 | 0.61 / 1.98 | 4.54 (1.14) | 2.19 (0.550) |
| 45@6 | 4.89, 4.86, 0.37 / 1.28 | 4.89, 5.23, 2.40 / 3.44 | 0.89 / 0.79 | no full turn | 5.20 (1.000) |
| 60@6 | 4.76, 4.66, 0.30 / 1.29 | 4.75, 4.66, 2.90 / 3.93 | 1.12 / 0.99 | no full turn | 4.63 (0.915) |
| 90@6 | 4.49, 3.69, 0.82 / 1.47 | 3.88, 2.91, 4.08 / 4.89 | 0.99 / 1.76 | 2.97 (0.62) | 3.57 (0.745) |
| 120@6 | 4.22, 1.78, 2.92 / 4.13 | 3.28, 2.69, 5.04 / 5.98 | 0.68 / 1.63 | 3.62 (0.80) | 3.07 (0.680) |
| 135@6 | 4.08, 1.11, 3.73 / 5.12 | 2.98, 2.87, 5.40 / 6.52 | 0.62 / 1.63 | 4.07 (0.93) | 2.84 (0.647) |
| 150@6 | 3.95, 0.74, 4.03 / 5.71 | 2.91, 2.65, 5.37 / 7.05 | 0.64 / 1.65 | 4.38 (1.03) | 2.61 (0.615) |
| 180@6 | 3.96, 0.72, 4.68 / 8.47 | 3.84, 2.22, 6.07 / 8.12 | 0.91 / 2.05 | 4.28 (1.07) | 2.19 (0.550) |

**Part 3, knee depth** (rad; the plant knee's deepest bend in the plant contact, the penultimate knee's in its contact; drop = the planned hip drop, foot = the plant foot's distance from the centre of mass, each scaled alone):

| Case | Setting | Plant knee | Penultimate knee | Lowest centre of mass, m | Plant foot to centre at touchdown, m |
|---|---|---|---|---|---|
| 90@4.5 | drop x0.5 | 0.94 | 1.29 | 0.929 | 0.698 |
| 90@4.5 | drop x1 | 1.41 | 1.63 | 0.831 | 0.698 |
| 90@4.5 | drop x1.5 | 1.74 | 1.90 | 0.733 | 0.699 |
| 90@4.5 | foot x0.8 | 1.63 | 1.62 | 0.831 | 0.569 |
| 90@4.5 | foot x1.2 | 1.06 | 1.64 | 0.831 | 0.828 |
| 90@6 | drop x0.5 | 0.72 | 1.36 | 0.929 | 0.698 |
| 90@6 | drop x1 | 1.25 | 1.69 | 0.829 | 0.699 |
| 90@6 | drop x1.5 | 1.61 | 1.97 | 0.731 | 0.698 |
| 90@6 | foot x0.8 | 1.53 | 1.68 | 0.829 | 0.569 |
| 90@6 | foot x1.2 | 0.80 | 1.70 | 0.830 | 0.828 |
| 135@4.5 | drop x0.5 | 1.02 | 1.38 | 0.879 | 0.863 |
| 135@4.5 | drop x1 | 1.43 | 1.78 | 0.771 | 0.863 |
| 135@4.5 | drop x1.5 | 1.74 | 2.08 | 0.663 | 0.863 |
| 135@4.5 | foot x0.8 | 1.73 | 1.76 | 0.771 | 0.694 |
| 135@4.5 | foot x1.2 | 0.95 | 1.81 | 0.771 | 1.033 |
| 135@6 | drop x0.5 | 0.97 | 1.36 | 0.878 | 0.909 |
| 135@6 | drop x1 | 1.39 | 1.75 | 0.770 | 0.909 |
| 135@6 | drop x1.5 | 1.71 | 2.05 | 0.662 | 0.908 |
| 135@6 | foot x0.8 | 1.73 | 1.73 | 0.770 | 0.731 |
| 135@6 | foot x1.2 | 0.85 | 1.78 | 0.770 | 1.087 |

**Part 4, recording 2's 79 deg cut:** cut objects [1], started at [13.983] s, active 13.983 to 17.317 s; triggered more than once: **no**. Frames with a lift or touchdown:

| t, s | Stick x, y, R2 | Flick read at, s | Cut | Lifts | Touchdowns | Speed, m/s |
|---|---|---|---|---|---|---|
| 13.825 | 0.993, -0.612, 1 | -9 | – | -1:overstretch | – | 2.798 |
| 13.892 | 0.972, -0.647, 1 | -9 | – | – | 1 | 2.808 |
| 13.983 | 0.001, -1.0, 1 | 13.992 | #1 brake 78.9 planted | – | – | 2.823 |
| 14.142 | -0.887, -0.769, 1 | 14.017 | #1 brake 78.9 planted | – | -1 | 2.823 |
| 14.15 | -0.887, -0.769, 1 | 14.017 | #1 brake 78.9 planted | 1:overstretch | – | 2.823 |
| 14.492 | -1.0, -0.142, 1 | 14.017 | #1 brake 78.9 planted | – | 1 | 2.823 |
| 14.5 | -1.0, -0.138, 1 | 14.017 | #1 brake 78.9 planted | -1:overstretch | – | 2.823 |
| 14.842 | -1.0, -0.019, 1 | 14.017 | #1 brake 78.9 planted | – | -1 | 2.823 |
| 14.85 | -1.0, -0.019, 1 | 14.017 | #1 brake 78.9 planted | 1:overstretch | – | 2.823 |
| 15.192 | 0.059, 0.013, 0 | 14.017 | #1 brake 78.9 planted | – | 1 | 2.823 |
| 15.2 | 0.059, 0.013, 0 | 14.017 | #1 brake 78.9 planted | -1:overstretch | – | 2.823 |
| 15.542 | 0.011, 0.013, 0 | 14.017 | #1 brake 78.9 planted | – | -1 | 2.823 |
| 15.55 | 0.011, 0.013, 0 | 14.017 | #1 brake 78.9 planted | 1:overstretch | – | 2.823 |
| 15.892 | 0.012, 0.011, 0 | 14.017 | #1 brake 78.9 planted | – | 1 | 2.823 |
| 15.9 | 0.012, 0.011, 0 | 14.017 | #1 brake 78.9 planted | -1:overstretch | – | 2.823 |
| 16.242 | 0.012, 0.012, 0 | 14.017 | #1 pen 78.9 planted | – | -1 | 2.629 |
| 16.25 | 0.012, 0.012, 0 | 14.017 | #1 pen 78.9 planted | 1:overstretch | – | 2.596 |
| 16.583 | 0.014, 0.013, 0 | 14.017 | #1 plant 78.9 planted | – | 1 | 1.436 |
| 16.592 | 0.014, 0.013, 0 | 14.017 | #1 plant 78.9 planted | -1:overstretch | – | 1.395 |
| 16.833 | 0.013, 0.012, 0 | 14.017 | #1 plant 78.9 planted | 1:clock | – | 0.26 |
| 16.9 | 0.012, 0.012, 0 | 14.017 | #1 plant 78.9 planted | – | -1 | 0.543 |
| 17.308 | 0.012, 0.013, 0 | 14.017 | #1 exit 78.9 planted | – | 1 | 0.785 |
| 17.392 | 0.014, 0.012, 0 | 14.017 | – | -1:overstretch | – | 0.5 |
| 17.417 | 0.014, 0.014, 0 | 14.017 | – | 1:past-lift-point | – | 0.41 |

Filter check (a step of 1 mm in the centre of mass's height for one frame, standing still): {"raw": {"peak_vertical_bw": 2.46789, "min_vertical_bw": -1.93578, "peak_accel_m_s2": 28.8}, "20Hz": {"peak_vertical_bw": 1.11296, "min_vertical_bw": 0.75654, "peak_accel_m_s2": 2.3883}, "50Hz": {"peak_vertical_bw": 1.73874, "min_vertical_bw": -0.9235, "peak_accel_m_s2": 18.8695}}
