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

**Overtaken, 24 Dec 2026:** this part (14 Dec) turned motion matching down because "there is no capture data". There was from 15 Dec on, and nobody came back to it until Trial A (`lab`, topic 11), which is the way the new body goes now (`docs/DECISIONS.md`, "The new body is Trial A's way"). What follows is kept as it was written.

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

## Hands when the ball changes hands (M160, `catchArms`)

Which part of `src/skeleton.js` draws a man depends on who has the ball, and each part used to aim his hands anew: they were at the ball's place in one picture, and now and then an arm pointed across the court at
where a hand had been the last time. Each figure now keeps where its own hands were drawn (`rig.arms`, in the body's frame); when another part takes over, or what he does with the ball changes, each hand goes from there
at a hand's speed (`dribbleHandSpeed`, `skelCarry`). From the catch until the ball is where he holds or dribbles it, his palms are on the ball (`skelTake`). Drawn only. `node tools/catch-arms.js` counts it (bots, `--person`,
`--gait classic`, `--frame` for the game's own loop), `node tools/meet-sheet.js OUT --catch 1` draws it. A tool that draws the man on the ball must set the hand marker before each picture, as `frame()` does; `meet-sheet.js` did not until
M160 and showed straight arms the game never drew (`swing-sheet.js` and `dribble-touch-sheet.js` not until M168).

M168: the hand that waits for a hand change (`ctl.recv`, a place on the floor) counts only while that hand change is on (`skelSwapOn`). One cut short used to leave it behind, and the man held the ball, dunked or caught a later
pass with that arm out to where the old crossover had been. And where the ball goes over to the other hand, the hands are eased (`skelHandSwap`) from where they were drawn, not from where they had been wanted.

M169 (`catchHandsOut`, needs `catchArms`): the man a pass is for sees it coming. Until `meetReact` (0.2 s) after the passer begins (the first picture of the wind-up; the team-mate's pass to you, its release)
his arms go on as they were; then both palms go out toward where the ball will reach him, either side of it (`skelOut` in `src/skeleton.js`): before the release toward the passer's hands at the height that kind
of pass arrives, after it along the ball's own flight (gravity and the floor's bounce) to where it first comes within 0.55 m of him as he runs. As far out as he comfortably takes it (0.72 of his arm), no lower than
his chest (0.64 of his height), never more than 80 degrees round from his front, and the hand across his body no further from its own shoulder than that either. From the passer's beginning to the catch his hands
move at a hand's speed every picture (M160's carry), and at the catch M160 takes over from where they are. The planted gait's own pose no longer puts the catching hand at the hold while the ball flies
(`src/anim.js`, the team-mate's `ballHand`). Drawn only. `node tools/catch-arms.js --pass` counts it, `node tools/catch-out-sheet.js OUT` draws off above on. Not done: a loose ball he goes for (no passer, and
several parts of the game draw the men who go for one).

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
direction come from the capture (`animShotRef` in `src/anim.js`), the ball rides the capture's shooting hand (`shotPath`), and `npm run check:shotref` compares every drawn joint to it. With the planted look the pose is worked out for the drawn body itself, any height and wingspan (M157, `AP.shotBody`). The paragraphs below still describe the shot's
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

## Where the drawn body jumps, M19 (17 Dec 2026)

Measured with `tools/anim-sandbox/harness/plan-vs-body.py --part 19` on `Animation` 714795f ("Planted cuts" on, falls on, agility 70),
over the same runs as M17: `cut-check.py`'s 21-case sweep (the cut from 0.5 s before to 0.5 s after) and CJ's two recordings (from 0.5 s
on). Same spike rule as M17: the drawn de Leva centre of mass, Butterworth 2nd order forward and backward at 20 Hz, central
differences, a frame is a spike if horizontal |a_h|/g or vertical 1 + a_y/g is over 1.9, and neighbouring frames merge into one spike
(the frame with the largest value speaks for it). Measure only. One read hook added to the page: `C.pyParts` (the pelvis height's terms,
written each step, read by nothing in the page); with it the drawn body is unchanged (the spike list is identical on the page before it).

**Count: 445, not M17's 435.** The page changed in M18 (the planted-cut takeover at the next touchdown). The same tool on the page
before M18 gives 435, case for case M17's numbers; on the current page 16 sweep cases and the arc recording change (for example 90@6
13 to 19, 45@3 13 to 10, arc 106 to 110).

**How a spike is split.** The drawn centre is the mass-weighted sum of 16 de Leva segment centres (head; upper, middle and lower trunk;
each side's upper arm, forearm, hand, thigh, shank, foot), so its acceleration is exactly the mass-weighted sum of the segments'
accelerations (each filtered the same way). Each spike's acceleration is projected on its own direction (horizontal direction, or up)
and split into parts: pelvis (lower trunk), trunk (head, upper and middle trunk), arms, and each thigh, shank and foot. The sum matches
the drawn centre's acceleration to a relative error of at most 7.5e-12 in every spike frame. The largest part then names what set
its motion:
- trunk or pelvis, vertical: the pelvis height `pY`, split into its five terms (read hook) plus the pose's centre relative to the pelvis:
  the planned height `base` (stance height, curve lean, braking dip, the cut's hip drop or the turn script's crouch), the pelvis
  spring's lag behind it (`S.pelY`), the running bounce (`slipY`), the hold-the-centre term (`neutralComY() - C.comOff.y`, which uses
  the pose's centre from the previous step) and the leg-reach cap (`S.con`). These six sum to the drawn centre's height; their
  accelerations sum to the drawn centre's within 7.4e-13 in every vertical spike frame. The largest term is named.
- trunk or pelvis, horizontal: the pelvis sits at `C.pos - C.comOff` (plus sway); the larger of the planned path's acceleration and the
  placement offset's (comOff) is named.
- trunk or pelvis when the pose on the pelvis is larger than what the pelvis carries: the trunk's own lean, twist and spine springs.
- a leg part: a touchdown or lift of that leg within 2 frames; else the IK at the reach limit if that planted leg is past 0.97 of its
  length; else the swing path (a swinging foot) or the IK following the hips (a planted foot).
- arms: the arm springs.

**What it says, in short.**
- **The jumps are where the pelvis is put, not in the legs.** In 403 of the 445 spikes the head and trunk, carried by the pelvis, are
  the largest part; a leg part is the largest in 37, the arms in 5.
- **Vertical spikes (346): the pelvis height.** The running bounce is the largest term in 141 (107 in plain running, nearly all in
  single support around mid-stance, gait phase 0 to 0.25 and 0.5 to 0.75; peaks 1.91 to 4.26, median 2.71 body weights). The pelvis
  spring's lag behind a moving planned height in 72. The hold-the-centre term and the pose one step apart in 37 (14 of them in
  flight in plain running). The planned height in 49 (25 of them the turn script's crouch). The leg-reach cap in 13.
- **Horizontal spikes (99): the pelvis placement.** The comOff offset (the drawn centre put back on the plan) in 52, mostly at the plant
  and the exit of cuts; the planned path's own acceleration in 27, nearly all at the plant; the trunk pose in 12; a swinging leg in 8.
- **The reach limit goes with the spikes, it rarely makes them.** 210 spikes have a planted leg past 0.97 of its length within 2
  frames (220 legs), but in only 6 is the IK at the reach limit the largest term. In 185 of the 220 legs the leg is too short for what
  is asked (needed over real length, median 1.05, up to 1.98) and the drawn ankle leaves the planted spot (median 5 cm, 90th
  percentile 36 cm, up to 97 cm, at 180@6). What asked for the reach: the body travelling on past a planted foot that is not lifted yet
  in 145, the foot's plant spot (landed within 0.05 s) in 44, the pelvis height in 22, the comOff offset in 9. Those legs were let go
  by the gait clock in 119, by the turn script's hand-back in 65, by an overstretch catch in 17.

**Not traced further without more read hooks** (the stop condition): which term of the planned height `base` moved (stance height,
curve lean, braking dip, cut drop), which trunk or arm spring moved, and what in the swing path planner set a swinging leg's motion.
The page exposes none of these separately; each needs one more read hook like `C.pyParts`.

Spikes over 1.9 body weights, by what moved the drawn centre and what set that motion (445 spikes; run = plain running, cut = any cut phase; vertical = the vertical force was over 1.9):

| What set the motion (largest term) | All | Run | Cut | Vertical | Horizontal |
|---|---|---|---|---|---|
| pelvis height: running bounce | 141 | 107 | 34 | 141 | 0 |
| pelvis height: pelvis spring lag | 72 | 29 | 43 | 72 | 0 |
| pelvis placement (comOff: the drawn centre put back on the plan) | 52 | 7 | 45 | 0 | 52 |
| pelvis height: pose and hold-the-centre term (one step apart) | 37 | 16 | 21 | 37 | 0 |
| planned path (C.pos) | 27 | 1 | 26 | 0 | 27 |
| pelvis height: planned height (base: the turn script's crouch) | 25 | 0 | 25 | 25 | 0 |
| pelvis height: planned height (base) | 24 | 1 | 23 | 24 | 0 |
| swing path (foot planner) | 22 | 9 | 13 | 14 | 8 |
| pelvis height: leg-reach cap | 13 | 9 | 4 | 13 | 0 |
| trunk pose on the pelvis (lean, twist and spine springs) | 12 | 1 | 11 | 5 | 7 |
| IK at the reach limit (drawn ankle pulled off the plant) | 6 | 2 | 4 | 5 | 1 |
| arm springs | 5 | 0 | 5 | 5 | 0 |
| IK following the hips (foot planted) | 4 | 0 | 4 | 4 | 0 |
| foot lift (this leg) | 3 | 1 | 2 | 0 | 3 |
| foot plant (this leg) | 2 | 2 | 0 | 1 | 1 |
| **Total** | 445 | 185 | 260 | 346 | 99 |

Part that moved the centre most, in body-mass-weighted acceleration along the spike's direction: trunk 403, thigh L 18, thigh R 10, shank L 8, arms 5, shank R 1.

Plain-running spikes (185) by gait phase (the gait clock `C.phase` mod 1, in quarters) and contact:

| Gait phase | Single support | Flight | Double support |
|---|---|---|---|
| 0.00 to 0.25 | 60 | 3 | 3 |
| 0.25 to 0.50 | 7 | 21 | 2 |
| 0.50 to 0.75 | 64 | 1 | 1 |
| 0.75 to 1.00 | 7 | 15 | 1 |

| Plain running: what set the motion | Single support | Flight | Double support |
|---|---|---|---|
| pelvis height: running bounce | 93 | 13 | 1 |
| pelvis height: pelvis spring lag | 26 | 3 | 0 |
| pelvis height: pose and hold-the-centre term (one step apart) | 2 | 14 | 0 |
| swing path (foot planner) | 6 | 3 | 0 |
| pelvis height: leg-reach cap | 5 | 0 | 4 |
| pelvis placement (comOff: the drawn centre put back on the plan) | 2 | 5 | 0 |
| foot plant (this leg) | 0 | 1 | 1 |
| IK at the reach limit (drawn ankle pulled off the plant) | 2 | 0 | 0 |
| trunk pose on the pelvis (lean, twist and spine springs) | 1 | 0 | 0 |
| pelvis height: planned height (base) | 0 | 1 | 0 |
| planned path (C.pos) | 1 | 0 | 0 |
| foot lift (this leg) | 0 | 0 | 1 |

Reach-limit spikes: 210 (a planted leg past 0.97 of its length within 2 frames), 220 legs. What asked for the reach: body travel 145, the foot's plant spot 44, pelvis height 22, pelvis offset 9. Which joint saturates: knee straight, leg too short: the drawn ankle leaves the plant 185, knee in the IK softening zone (0.97 to 1.0 of the leg) 35. How the leg was let go: clock 119, turn-handback 65, overstretch 17, turn-script 16, past-lift-point 2, idle 1.

<details><summary>Every reach-limit leg (220 rows)</summary>

| Case | t, s | Leg | Needed, m | Real, m | Needed/real | Knee, rad | Drawn ankle off the plant, cm | Asked by | Needed grew, vertical / horizontal, m (last 0.05 s) | Lifted after, ms (why) |
|---|---|---|---|---|---|---|---|---|---|---|
| 45@3 | 3.417 | L | 1.063 | 0.994 | 1.069 | 0.095 | 6.93 | the foot's plant spot (landed 8 ms before) | 0.0819 / 0.0866 | 200 (turn-handback) |
| 45@3 | 3.483 | L | 1.038 | 0.994 | 1.044 | 0.143 | 4.63 | pelvis height (hips rose or the foot sank away) | 0.0272 / 0.0034 | 83 (turn-handback) |
| 60@3 | 3.425 | L | 1.036 | 0.994 | 1.041 | 0.149 | 4.38 | the foot's plant spot (landed 8 ms before) | 0.0738 / 0.1104 | 233 (turn-handback) |
| 60@3 | 3.492 | L | 0.965 | 0.994 | 0.971 | 0.485 | 0.0 | the foot's plant spot (landed 50 ms before) | -0.0296 / -0.0364 | 192 (turn-handback) |
| 90@3 | 3.45 | L | 1.001 | 0.994 | 1.006 | 0.268 | 1.51 | the foot's plant spot (landed 8 ms before) | 0.0389 / 0.1024 | 300 (turn-handback) |
| 90@3 | 3.658 | L | 0.997 | 0.994 | 1.003 | 0.284 | 1.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0519 / 0.0714 | 50 (turn-handback) |
| 90@3 | 4.425 | L | 0.966 | 0.994 | 0.971 | 0.481 | 0.0 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0378 / 0.0332 | 8 (clock) |
| 120@3 | 3.783 | L | 0.999 | 0.994 | 1.005 | 0.274 | 1.42 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0519 / 0.0814 | 67 (turn-handback) |
| 120@3 | 4.558 | L | 1.0 | 0.994 | 1.006 | 0.27 | 1.48 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0519 / 0.025 | 25 (clock) |
| 120@3 | 4.717 | R | 0.978 | 0.994 | 0.984 | 0.391 | 0.27 | the foot's plant spot (landed 8 ms before) | 0.0044 / -0.0103 | 300 (clock) |
| 135@3 | 3.85 | L | 0.969 | 0.994 | 0.974 | 0.456 | 0.03 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0473 / 0.074 | 83 (turn-handback) |
| 135@3 | 4.633 | L | 0.992 | 0.994 | 0.998 | 0.308 | 0.97 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.051 / 0.026 | 42 (clock) |
| 150@3 | 3.792 | R | 1.003 | 0.994 | 1.008 | 0.26 | 1.64 | pelvis offset (comOff moved the hips) | 0.0084 / 0.0431 | 8 (turn-script) |
| 180@3 | 4.842 | L | 1.071 | 0.994 | 1.077 | 0.083 | 7.71 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0491 / 0.0801 | 8 (overstretch) |
| 180@3 | 4.842 | R | 0.971 | 0.994 | 0.976 | 0.442 | 0.06 | the foot's plant spot (landed 0 ms before) | -0.0015 / -0.0683 | 358 (clock) |
| 180@3 | 5.017 | R | 0.965 | 0.994 | 0.971 | 0.486 | 0.0 | pelvis height (hips rose or the foot sank away) | 0.0548 / -0.022 | 167 (clock) |
| 45@4.5 | 3.633 | L | 1.041 | 0.994 | 1.046 | 0.137 | 4.85 | the foot's plant spot (landed 8 ms before) | -0.0066 / -0.0129 | 200 (turn-handback) |
| 45@4.5 | 3.675 | L | 1.067 | 0.994 | 1.073 | 0.089 | 7.32 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0403 / 0.0473 | 67 (turn-handback) |
| 45@4.5 | 3.8 | L | 1.241 | 0.994 | 1.248 | 0.005 | 24.66 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0358 / 0.1216 | 8 (turn-handback) |
| 45@4.5 | 3.825 | L | 1.241 | 0.994 | 1.248 | 0.005 | 24.66 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0358 / 0.1216 | 8 (turn-handback) |
| 60@4.5 | 3.642 | L | 1.053 | 0.994 | 1.059 | 0.112 | 5.98 | the foot's plant spot (landed 8 ms before) | -0.0084 / -0.012 | 233 (turn-handback) |
| 60@4.5 | 3.717 | L | 1.001 | 0.994 | 1.006 | 0.268 | 1.51 | pelvis height (hips rose or the foot sank away) | 0.04 / 0.0309 | 83 (turn-handback) |
| 60@4.5 | 3.842 | L | 1.224 | 0.994 | 1.231 | 0.006 | 22.93 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0377 / 0.128 | 8 (turn-handback) |
| 60@4.5 | 3.867 | L | 1.224 | 0.994 | 1.231 | 0.006 | 22.93 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0377 / 0.128 | 8 (turn-handback) |
| 60@4.5 | 3.967 | R | 1.09 | 0.994 | 1.096 | 0.06 | 9.57 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0048 / 0.1086 | 58 (clock) |
| 60@4.5 | 3.983 | R | 1.12 | 0.994 | 1.126 | 0.036 | 12.59 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0033 / 0.1164 | 42 (clock) |
| 60@4.5 | 4.667 | R | 0.969 | 0.994 | 0.974 | 0.459 | 0.03 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.01 / 0.0884 | 33 (clock) |
| 90@4.5 | 3.8 | L | 0.979 | 0.994 | 0.984 | 0.386 | 0.29 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0452 / 0.1031 | 83 (turn-handback) |
| 90@4.5 | 3.933 | L | 1.257 | 0.994 | 1.264 | 0.004 | 26.24 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.046 / 0.145 | 8 (turn-handback) |
| 90@4.5 | 3.958 | L | 1.257 | 0.994 | 1.264 | 0.004 | 26.24 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.046 / 0.145 | 8 (turn-handback) |
| 120@4.5 | 3.992 | L | 1.01 | 0.994 | 1.016 | 0.229 | 2.21 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0556 / 0.1253 | 83 (turn-handback) |
| 120@4.5 | 4.025 | L | 1.136 | 0.994 | 1.142 | 0.028 | 14.18 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0533 / 0.1434 | 50 (turn-handback) |
| 120@4.5 | 4.075 | L | 1.298 | 0.994 | 1.305 | 0.002 | 30.35 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0555 / 0.14 | 8 (turn-handback) |
| 120@4.5 | 4.1 | L | 1.298 | 0.994 | 1.305 | 0.002 | 30.35 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0555 / 0.14 | 8 (turn-handback) |
| 120@4.5 | 4.9 | R | 1.071 | 0.994 | 1.077 | 0.082 | 7.76 | the foot's plant spot (landed 25 ms before) | -0.027 / -0.0175 | 208 (clock) |
| 135@4.5 | 4.083 | L | 1.133 | 0.994 | 1.139 | 0.029 | 13.81 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0562 / 0.1372 | 67 (turn-handback) |
| 135@4.5 | 4.15 | L | 1.357 | 0.994 | 1.365 | 0.001 | 36.26 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.057 / 0.1369 | 8 (turn-handback) |
| 135@4.5 | 4.175 | L | 1.357 | 0.994 | 1.365 | 0.001 | 36.26 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.057 / 0.1369 | 8 (turn-handback) |
| 135@4.5 | 4.175 | R | 0.972 | 0.994 | 0.977 | 0.434 | 0.08 | the foot's plant spot (landed 33 ms before) | 0.0951 / -0.0042 | 200 (clock) |
| 135@4.5 | 4.25 | R | 1.118 | 0.994 | 1.124 | 0.038 | 12.32 | pelvis height (hips rose or the foot sank away) | 0.0636 / 0.0412 | 125 (clock) |
| 135@4.5 | 4.975 | R | 1.118 | 0.994 | 1.124 | 0.038 | 12.32 | the foot's plant spot (landed 33 ms before) | -0.0772 / -0.0153 | 208 (clock) |
| 150@4.5 | 4.217 | L | 1.377 | 0.994 | 1.385 | 0.0 | 38.25 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0598 / 0.134 | 8 (turn-handback) |
| 150@4.5 | 4.242 | L | 1.377 | 0.994 | 1.385 | 0.0 | 38.25 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0598 / 0.134 | 8 (turn-handback) |
| 150@4.5 | 4.242 | R | 0.996 | 0.994 | 1.001 | 0.291 | 1.18 | the foot's plant spot (landed 33 ms before) | 0.1014 / -0.0036 | 208 (clock) |
| 150@4.5 | 4.317 | R | 1.148 | 0.994 | 1.155 | 0.023 | 15.4 | pelvis height (hips rose or the foot sank away) | 0.0715 / 0.0378 | 133 (clock) |
| 150@4.5 | 4.95 | R | 1.347 | 0.994 | 1.354 | 0.001 | 35.21 | the foot's plant spot (landed 0 ms before) | 0.217 / -0.0085 | 242 (clock) |
| 150@4.5 | 5.042 | R | 1.21 | 0.994 | 1.216 | 0.008 | 21.52 | the foot's plant spot (landed 25 ms before) | -0.0789 / -0.0126 | 217 (clock) |
| 180@4.5 | 3.983 | R | 0.985 | 0.994 | 0.991 | 0.348 | 0.57 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0188 / 0.1215 | 142 (turn-script) |
| 180@4.5 | 4.075 | R | 1.108 | 0.994 | 1.114 | 0.045 | 11.34 | pelvis offset (comOff moved the hips) | 0.0079 / 0.0491 | 42 (turn-script) |
| 180@4.5 | 4.125 | L | 1.011 | 0.994 | 1.017 | 0.224 | 2.31 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0642 / 0.1027 | 125 (turn-handback) |
| 180@4.5 | 4.125 | R | 1.144 | 0.994 | 1.151 | 0.024 | 15.0 | pelvis offset (comOff moved the hips) | 0.0163 / 0.0385 | 8 (turn-script) |
| 180@4.5 | 4.358 | L | 1.457 | 0.994 | 1.465 | 0.0 | 46.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0671 / 0.1343 | 8 (turn-handback) |
| 180@4.5 | 4.358 | R | 1.006 | 0.994 | 1.012 | 0.245 | 1.91 | the foot's plant spot (landed 8 ms before) | 0.1437 / -0.007 | 250 (clock) |
| 180@4.5 | 4.458 | R | 1.229 | 0.994 | 1.236 | 0.006 | 23.47 | pelvis height (hips rose or the foot sank away) | 0.0894 / 0.0278 | 150 (clock) |
| 180@4.5 | 5.092 | R | 1.605 | 0.994 | 1.614 | 0.0 | 61.01 | the foot's plant spot (landed 0 ms before) | 0.3594 / -0.0077 | 250 (clock) |
| 180@4.5 | 5.192 | R | 1.395 | 0.994 | 1.403 | 0.0 | 40.09 | the foot's plant spot (landed 25 ms before) | -0.133 / -0.0077 | 225 (clock) |
| 45@6 | 2.567 | R | 0.995 | 0.994 | 1.001 | 0.295 | 1.13 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0013 / 0.115 | 25 (clock) |
| 45@6 | 2.892 | L | 0.997 | 0.994 | 1.003 | 0.284 | 1.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0034 / 0.119 | 33 (clock) |
| 45@6 | 3.308 | L | 1.076 | 0.994 | 1.082 | 0.076 | 8.18 | the foot's plant spot (landed 0 ms before) | 0.181 / 0.0945 | 208 (turn-handback) |
| 45@6 | 3.35 | L | 1.102 | 0.994 | 1.108 | 0.049 | 10.79 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.023 / 0.0607 | 75 (turn-handback) |
| 45@6 | 3.583 | R | 1.127 | 0.994 | 1.133 | 0.032 | 13.24 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0182 / 0.1837 | 42 (clock) |
| 45@6 | 3.608 | R | 1.189 | 0.994 | 1.195 | 0.011 | 19.43 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0169 / 0.1816 | 17 (clock) |
| 45@6 | 3.625 | R | 1.215 | 0.994 | 1.222 | 0.007 | 22.08 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0199 / 0.1868 | 8 (clock) |
| 45@6 | 4.083 | L | 1.003 | 0.994 | 1.009 | 0.258 | 1.68 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0242 / 0.1387 | 17 (overstretch) |
| 45@6 | 4.183 | R | 0.998 | 0.994 | 1.004 | 0.279 | 1.34 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0085 / 0.1255 | 50 (clock) |
| 45@6 | 4.558 | L | 0.989 | 0.994 | 0.995 | 0.324 | 0.79 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0012 / 0.1275 | 25 (clock) |
| 60@6 | 2.567 | R | 0.995 | 0.994 | 1.001 | 0.295 | 1.13 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0013 / 0.115 | 25 (clock) |
| 60@6 | 2.892 | L | 0.997 | 0.994 | 1.003 | 0.284 | 1.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0034 / 0.119 | 33 (clock) |
| 60@6 | 3.317 | L | 1.239 | 0.994 | 1.245 | 0.005 | 24.41 | the foot's plant spot (landed 8 ms before) | 0.105 / 0.1057 | 233 (turn-handback) |
| 60@6 | 3.383 | L | 1.139 | 0.994 | 1.145 | 0.026 | 14.46 | the foot's plant spot (landed 42 ms before) | -0.0023 / -0.0963 | 200 (turn-handback) |
| 60@6 | 3.633 | R | 1.116 | 0.994 | 1.122 | 0.039 | 12.13 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0038 / 0.161 | 42 (clock) |
| 60@6 | 3.65 | R | 1.169 | 0.994 | 1.175 | 0.016 | 17.4 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0077 / 0.1547 | 17 (clock) |
| 60@6 | 3.675 | R | 1.192 | 0.994 | 1.199 | 0.011 | 19.75 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0108 / 0.1571 | 8 (clock) |
| 60@6 | 4.15 | L | 1.061 | 0.994 | 1.067 | 0.098 | 6.74 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0267 / 0.1465 | 17 (overstretch) |
| 60@6 | 4.3 | R | 1.009 | 0.994 | 1.014 | 0.234 | 2.1 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0058 / 0.1194 | 25 (clock) |
| 60@6 | 4.625 | L | 0.99 | 0.994 | 0.995 | 0.323 | 0.81 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0047 / 0.1189 | 17 (clock) |
| 90@6 | 2.567 | R | 0.995 | 0.994 | 1.001 | 0.295 | 1.13 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0013 / 0.115 | 25 (clock) |
| 90@6 | 2.892 | L | 0.997 | 0.994 | 1.003 | 0.284 | 1.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0034 / 0.119 | 33 (clock) |
| 90@6 | 4.075 | L | 1.02 | 0.994 | 1.025 | 0.194 | 3.0 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0345 / 0.1228 | 100 (turn-handback) |
| 90@6 | 4.125 | L | 1.107 | 0.994 | 1.113 | 0.045 | 11.27 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0374 / 0.1382 | 75 (turn-handback) |
| 90@6 | 4.2 | L | 1.366 | 0.994 | 1.374 | 0.001 | 37.18 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0435 / 0.155 | 8 (turn-handback) |
| 90@6 | 4.225 | L | 1.366 | 0.994 | 1.374 | 0.001 | 37.18 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0435 / 0.155 | 8 (turn-handback) |
| 90@6 | 4.292 | R | 1.008 | 0.994 | 1.014 | 0.237 | 2.06 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0464 / 0.0515 | 158 (overstretch) |
| 90@6 | 4.75 | L | 1.07 | 0.994 | 1.076 | 0.083 | 7.68 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0632 / 0.0137 | 33 (clock) |
| 90@6 | 4.9 | R | 1.047 | 0.994 | 1.053 | 0.123 | 5.43 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0245 / 0.0873 | 133 (overstretch) |
| 90@6 | 5.317 | L | 0.999 | 0.994 | 1.005 | 0.275 | 1.41 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.001 / 0.1139 | 42 (clock) |
| 120@6 | 2.567 | R | 0.995 | 0.994 | 1.001 | 0.295 | 1.13 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0013 / 0.115 | 25 (clock) |
| 120@6 | 2.892 | L | 0.997 | 0.994 | 1.003 | 0.284 | 1.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0034 / 0.119 | 33 (clock) |
| 120@6 | 4.25 | L | 1.019 | 0.994 | 1.025 | 0.196 | 2.96 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0586 / 0.1336 | 75 (turn-handback) |
| 120@6 | 4.342 | L | 1.292 | 0.994 | 1.299 | 0.002 | 29.76 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0572 / 0.1516 | 8 (turn-handback) |
| 120@6 | 4.367 | L | 1.292 | 0.994 | 1.299 | 0.002 | 29.76 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0572 / 0.1516 | 8 (turn-handback) |
| 120@6 | 5.158 | R | 1.055 | 0.994 | 1.061 | 0.108 | 6.21 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0832 / -0.004 | 133 (clock) |
| 120@6 | 5.483 | L | 1.008 | 0.994 | 1.013 | 0.239 | 2.01 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0042 / 0.1086 | 33 (clock) |
| 135@6 | 2.567 | R | 0.995 | 0.994 | 1.001 | 0.295 | 1.13 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0013 / 0.115 | 25 (clock) |
| 135@6 | 2.892 | L | 0.997 | 0.994 | 1.003 | 0.284 | 1.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0034 / 0.119 | 33 (clock) |
| 135@6 | 4.308 | L | 0.983 | 0.994 | 0.988 | 0.363 | 0.44 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0606 / 0.1158 | 100 (turn-handback) |
| 135@6 | 4.417 | L | 1.352 | 0.994 | 1.359 | 0.001 | 35.71 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0592 / 0.1443 | 8 (turn-handback) |
| 135@6 | 4.517 | R | 1.122 | 0.994 | 1.128 | 0.035 | 12.75 | pelvis height (hips rose or the foot sank away) | 0.064 / 0.0444 | 108 (clock) |
| 135@6 | 5.233 | R | 1.127 | 0.994 | 1.133 | 0.032 | 13.22 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.1115 / -0.0052 | 142 (clock) |
| 135@6 | 5.558 | L | 1.004 | 0.994 | 1.01 | 0.252 | 1.77 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0042 / 0.1049 | 33 (clock) |
| 150@6 | 2.567 | R | 0.995 | 0.994 | 1.001 | 0.295 | 1.13 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0013 / 0.115 | 25 (clock) |
| 150@6 | 2.892 | L | 0.997 | 0.994 | 1.003 | 0.284 | 1.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0034 / 0.119 | 33 (clock) |
| 150@6 | 3.4 | R | 1.05 | 0.994 | 1.056 | 0.117 | 5.74 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0288 / 0.1263 | 417 (turn-script) |
| 150@6 | 3.717 | R | 1.827 | 0.994 | 1.837 | 0.0 | 83.23 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0059 / 0.1075 | 117 (turn-script) |
| 150@6 | 3.808 | R | 1.957 | 0.994 | 1.968 | 0.0 | 96.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0073 / 0.0472 | 17 (turn-script) |
| 150@6 | 3.975 | L | 1.116 | 0.994 | 1.122 | 0.039 | 12.13 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0682 / 0.127 | 67 (turn-handback) |
| 150@6 | 3.975 | R | 1.964 | 0.994 | 1.975 | 0.0 | 96.93 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0085 / 0.042 | 8 (turn-script) |
| 150@6 | 4.008 | L | 1.256 | 0.994 | 1.263 | 0.004 | 26.2 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0621 / 0.1401 | 33 (turn-handback) |
| 150@6 | 4.142 | R | 1.15 | 0.994 | 1.156 | 0.022 | 15.51 | pelvis height (hips rose or the foot sank away) | 0.0745 / 0.0377 | 108 (clock) |
| 150@6 | 4.775 | R | 1.334 | 0.994 | 1.341 | 0.001 | 33.95 | the foot's plant spot (landed 33 ms before) | -0.018 / -0.0064 | 175 (clock) |
| 150@6 | 4.867 | R | 1.211 | 0.994 | 1.218 | 0.008 | 21.66 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.142 / -0.0023 | 142 (clock) |
| 150@6 | 5.183 | L | 1.002 | 0.994 | 1.007 | 0.263 | 1.59 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0043 / 0.1022 | 42 (clock) |
| 180@6 | 2.567 | R | 0.995 | 0.994 | 1.001 | 0.295 | 1.13 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0013 / 0.115 | 25 (clock) |
| 180@6 | 2.892 | L | 0.997 | 0.994 | 1.003 | 0.284 | 1.28 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0034 / 0.119 | 33 (clock) |
| 180@6 | 3.342 | R | 1.017 | 0.994 | 1.023 | 0.203 | 2.78 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0719 / 0.1694 | 100 (turn-script) |
| 180@6 | 3.375 | R | 1.076 | 0.994 | 1.082 | 0.076 | 8.19 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0484 / 0.1717 | 75 (turn-script) |
| 180@6 | 3.992 | L | 1.237 | 0.994 | 1.244 | 0.005 | 24.26 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0057 / 0.1053 | 133 (turn-script) |
| 180@6 | 4.108 | L | 1.377 | 0.994 | 1.385 | 0.0 | 38.28 | pelvis offset (comOff moved the hips) | 0.0174 / 0.0356 | 25 (turn-script) |
| 180@6 | 4.175 | L | 1.39 | 0.994 | 1.398 | 0.0 | 39.59 | pelvis offset (comOff moved the hips) | 0.0205 / 0.0245 | 8 (turn-script) |
| 180@6 | 4.217 | R | 1.033 | 0.994 | 1.039 | 0.155 | 4.18 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0778 / 0.0949 | 108 (turn-handback) |
| 180@6 | 4.275 | R | 1.224 | 0.994 | 1.231 | 0.006 | 22.98 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0684 / 0.1241 | 58 (turn-handback) |
| 180@6 | 4.342 | L | 1.023 | 0.994 | 1.028 | 0.185 | 3.26 | the foot's plant spot (landed 17 ms before) | 0.1385 / -0.0065 | 283 (overstretch) |
| 180@6 | 4.342 | R | 1.436 | 0.994 | 1.444 | 0.0 | 44.12 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0716 / 0.1408 | 8 (turn-handback) |
| 180@6 | 4.367 | L | 1.08 | 0.994 | 1.086 | 0.071 | 8.64 | the foot's plant spot (landed 42 ms before) | 0.1063 / 0.0021 | 258 (overstretch) |
| 180@6 | 4.367 | R | 1.436 | 0.994 | 1.444 | 0.0 | 44.12 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0716 / 0.1408 | 8 (turn-handback) |
| 180@6 | 4.442 | L | 1.233 | 0.994 | 1.24 | 0.005 | 23.83 | pelvis height (hips rose or the foot sank away) | 0.0904 / 0.0273 | 192 (overstretch) |
| 180@6 | 4.917 | R | 1.646 | 0.994 | 1.655 | 0.0 | 65.16 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0498 / 0.0073 | 8 (clock) |
| 180@6 | 5.042 | L | 1.624 | 0.994 | 1.633 | 0.0 | 62.95 | the foot's plant spot (landed 50 ms before) | -0.0643 / -0.0026 | 217 (clock) |
| 180@6 | 5.075 | L | 1.589 | 0.994 | 1.598 | 0.0 | 59.49 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0625 / 0.0281 | 175 (clock) |
| 180@6 | 5.158 | L | 1.435 | 0.994 | 1.443 | 0.0 | 44.04 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.178 / 0.0287 | 142 (clock) |
| 180@6 | 5.483 | R | 1.004 | 0.994 | 1.009 | 0.255 | 1.73 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0008 / 0.0969 | 33 (clock) |
| rec:sharp-turns-arc | 0.85 | L | 0.967 | 0.994 | 0.972 | 0.471 | 0.01 | the foot's plant spot (landed 42 ms before) | 0.0014 / -0.0003 | 33 (clock) |
| rec:sharp-turns-arc | 0.875 | L | 0.967 | 0.994 | 0.972 | 0.474 | 0.01 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0025 / -0.0002 | 8 (clock) |
| rec:sharp-turns-arc | 1.967 | L | 1.033 | 0.994 | 1.038 | 0.157 | 4.12 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0129 / 0.0975 | 8 (clock) |
| rec:sharp-turns-arc | 2.283 | R | 0.966 | 0.994 | 0.971 | 0.48 | 0.0 | the foot's plant spot (landed 17 ms before) | -0.0272 / -0.0131 | 208 (clock) |
| rec:sharp-turns-arc | 2.667 | L | 1.009 | 0.994 | 1.014 | 0.234 | 2.11 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0233 / 0.0807 | 50 (overstretch) |
| rec:sharp-turns-arc | 2.875 | R | 1.047 | 0.994 | 1.053 | 0.123 | 5.47 | the foot's plant spot (landed 0 ms before) | 0.0081 / 0.0484 | 300 (overstretch) |
| rec:sharp-turns-arc | 2.95 | R | 1.015 | 0.994 | 1.02 | 0.213 | 2.56 | the foot's plant spot (landed 17 ms before) | 0.0113 / -0.0228 | 283 (overstretch) |
| rec:sharp-turns-arc | 3.183 | R | 1.095 | 0.994 | 1.101 | 0.055 | 10.11 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0114 / 0.0984 | 8 (overstretch) |
| rec:sharp-turns-arc | 3.225 | R | 1.095 | 0.994 | 1.101 | 0.055 | 10.11 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0114 / 0.0984 | 8 (overstretch) |
| rec:sharp-turns-arc | 3.333 | L | 1.031 | 0.994 | 1.036 | 0.162 | 3.94 | the foot's plant spot (landed 0 ms before) | 0.0723 / 0.4106 | 400 (clock) |
| rec:sharp-turns-arc | 3.483 | L | 0.98 | 0.994 | 0.985 | 0.381 | 0.32 | pelvis height (hips rose or the foot sank away) | 0.017 / -0.0356 | 292 (clock) |
| rec:sharp-turns-arc | 3.567 | R | 1.051 | 0.994 | 1.057 | 0.116 | 5.79 | the foot's plant spot (landed 8 ms before) | 0.0496 / 0.0479 | 100 (past-lift-point) |
| rec:sharp-turns-arc | 3.7 | L | 1.022 | 0.994 | 1.027 | 0.189 | 3.15 | pelvis height (hips rose or the foot sank away) | 0.0509 / 0.0132 | 17 (clock) |
| rec:sharp-turns-arc | 3.75 | L | 1.022 | 0.994 | 1.027 | 0.189 | 3.15 | pelvis height (hips rose or the foot sank away) | 0.0509 / 0.0132 | 17 (clock) |
| rec:sharp-turns-arc | 4.6 | R | 1.056 | 0.994 | 1.062 | 0.105 | 6.32 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0329 / 0.0374 | 83 (clock) |
| rec:sharp-turns-arc | 5.783 | R | 1.028 | 0.994 | 1.034 | 0.168 | 3.75 | pelvis height (hips rose or the foot sank away) | 0.0524 / 0.0195 | 58 (turn-handback) |
| rec:sharp-turns-arc | 5.883 | R | 1.169 | 0.994 | 1.175 | 0.016 | 17.41 | pelvis offset (comOff moved the hips) | 0.0497 / 0.0924 | 8 (turn-handback) |
| rec:sharp-turns-arc | 5.908 | R | 1.169 | 0.994 | 1.175 | 0.016 | 17.41 | pelvis offset (comOff moved the hips) | 0.0497 / 0.0924 | 8 (turn-handback) |
| rec:sharp-turns-arc | 6.375 | R | 0.98 | 0.994 | 0.985 | 0.38 | 0.33 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.069 / 0.0131 | 8 (clock) |
| rec:sharp-turns-arc | 6.517 | L | 0.987 | 0.994 | 0.993 | 0.335 | 0.68 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0272 / 0.0488 | 142 (clock) |
| rec:sharp-turns-arc | 6.567 | L | 1.001 | 0.994 | 1.007 | 0.265 | 1.56 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0236 / 0.0662 | 125 (clock) |
| rec:sharp-turns-arc | 7.5 | R | 1.19 | 0.994 | 1.196 | 0.011 | 19.51 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0496 / 0.1332 | 8 (turn-handback) |
| rec:sharp-turns-arc | 8.2 | L | 1.135 | 0.994 | 1.141 | 0.028 | 14.04 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0079 / 0.1015 | 42 (clock) |
| rec:sharp-turns-arc | 8.958 | R | 0.997 | 0.994 | 1.002 | 0.286 | 1.25 | pelvis height (hips rose or the foot sank away) | -0.0009 / -0.1066 | 267 (turn-handback) |
| rec:sharp-turns-arc | 9.0 | R | 0.988 | 0.994 | 0.993 | 0.333 | 0.7 | pelvis height (hips rose or the foot sank away) | 0.0288 / 0.021 | 142 (turn-handback) |
| rec:sharp-turns-arc | 9.1 | R | 1.085 | 0.994 | 1.091 | 0.066 | 9.08 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0311 / 0.0664 | 92 (turn-handback) |
| rec:sharp-turns-arc | 9.192 | R | 1.339 | 0.994 | 1.346 | 0.001 | 34.44 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.046 / 0.1223 | 8 (turn-handback) |
| rec:sharp-turns-arc | 9.9 | L | 1.093 | 0.994 | 1.099 | 0.057 | 9.88 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0071 / 0.0846 | 50 (clock) |
| rec:sharp-turns-arc | 11.192 | L | 1.009 | 0.994 | 1.015 | 0.232 | 2.15 | pelvis height (hips rose or the foot sank away) | -0.0193 / -0.0325 | 217 (turn-script) |
| rec:sharp-turns-arc | 11.517 | R | 1.05 | 0.994 | 1.056 | 0.117 | 5.72 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0347 / 0.0876 | 125 (turn-handback) |
| rec:sharp-turns-arc | 11.542 | R | 1.116 | 0.994 | 1.122 | 0.039 | 12.18 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0124 / 0.1312 | 92 (turn-handback) |
| rec:sharp-turns-arc | 11.608 | R | 1.364 | 0.994 | 1.372 | 0.001 | 36.95 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0686 / 0.1496 | 17 (turn-handback) |
| rec:sharp-turns-arc | 11.642 | R | 1.413 | 0.994 | 1.421 | 0.0 | 41.86 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.1005 / 0.1527 | 8 (turn-handback) |
| rec:sharp-turns-arc | 11.8 | L | 1.201 | 0.994 | 1.208 | 0.009 | 20.69 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0176 / 0.078 | 50 (clock) |
| rec:sharp-turns-arc | 11.842 | L | 1.222 | 0.994 | 1.229 | 0.007 | 22.8 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0421 / 0.0889 | 8 (clock) |
| rec:sharp-turns-arc | 12.25 | R | 1.247 | 0.994 | 1.254 | 0.004 | 25.3 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0483 / -0.0042 | 58 (clock) |
| rec:sharp-turns-arc | 12.375 | L | 1.143 | 0.994 | 1.15 | 0.025 | 14.88 | the foot's plant spot (landed 0 ms before) | 0.1089 / -0.0337 | 242 (clock) |
| rec:sharp-turns-arc | 12.5 | L | 1.006 | 0.994 | 1.012 | 0.244 | 1.91 | the foot's plant spot (landed 42 ms before) | -0.1305 / -0.0077 | 200 (clock) |
| rec:sharp-turns-arc | 12.817 | R | 0.997 | 0.994 | 1.003 | 0.284 | 1.27 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0184 / 0.0616 | 67 (clock) |
| rec:sharp-turns-arc | 12.858 | R | 1.041 | 0.994 | 1.047 | 0.137 | 4.86 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.018 / 0.0745 | 42 (clock) |
| rec:sharp-turns-arc | 13.492 | R | 1.006 | 0.994 | 1.012 | 0.245 | 1.9 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0198 / 0.1392 | 25 (clock) |
| rec:sharp-turns-arc | 13.742 | L | 0.966 | 0.994 | 0.971 | 0.48 | 0.0 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0267 / 0.0574 | 117 (overstretch) |
| rec:sharp-turns-arc | 14.267 | R | 1.037 | 0.994 | 1.043 | 0.145 | 4.54 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0132 / 0.1029 | 42 (clock) |
| rec:sharp-turns-arc | 14.65 | L | 0.981 | 0.994 | 0.986 | 0.373 | 0.38 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0135 / 0.0509 | 8 (clock) |
| rec:sharp-turns-arc | 14.95 | R | 1.003 | 0.994 | 1.009 | 0.258 | 1.67 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.002 / 0.0707 | 50 (clock) |
| rec:sharp-turns-arc | 15.3 | L | 1.006 | 0.994 | 1.012 | 0.244 | 1.92 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0105 / 0.0649 | 58 (clock) |
| rec:sharp-turns-arc | 15.667 | R | 1.009 | 0.994 | 1.015 | 0.232 | 2.15 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0053 / 0.0827 | 50 (clock) |
| rec:sharp-turns-arc | 15.7 | R | 1.038 | 0.994 | 1.044 | 0.143 | 4.61 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0001 / 0.0944 | 33 (clock) |
| rec:sharp-turns-arc | 15.883 | L | 0.965 | 0.994 | 0.971 | 0.487 | 0.0 | the foot's plant spot (landed 0 ms before) | 0.005 / -0.0115 | 200 (clock) |
| rec:sharp-turns-arc | 15.983 | L | 1.031 | 0.994 | 1.037 | 0.161 | 3.99 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0044 / 0.0903 | 33 (clock) |
| rec:sharp-turns-arc | 16.4 | R | 1.044 | 0.994 | 1.05 | 0.13 | 5.14 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0167 / 0.1214 | 8 (clock) |
| rec:sharp-turns-arc | 16.7 | L | 1.036 | 0.994 | 1.042 | 0.148 | 4.45 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0038 / 0.0809 | 75 (clock) |
| rec:sharp-turns-arc | 16.95 | R | 0.993 | 0.994 | 0.998 | 0.306 | 1.0 | the foot's plant spot (landed 0 ms before) | -0.0132 / -0.0089 | 225 (clock) |
| rec:sharp-turns-arc | 17.0 | R | 1.006 | 0.994 | 1.012 | 0.244 | 1.92 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0258 / 0.056 | 75 (clock) |
| rec:sharp-turns-arc | 17.433 | L | 1.021 | 0.994 | 1.026 | 0.192 | 3.08 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0174 / 0.0749 | 58 (clock) |
| rec:sharp-turns-arc | 17.675 | R | 0.98 | 0.994 | 0.985 | 0.382 | 0.32 | the foot's plant spot (landed 0 ms before) | 0.0215 / -0.0214 | 192 (clock) |
| rec:sharp-turns-arc | 17.817 | R | 1.025 | 0.994 | 1.031 | 0.178 | 3.45 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0091 / 0.0956 | 17 (clock) |
| rec:sharp-turns-arc | 18.142 | L | 1.034 | 0.994 | 1.04 | 0.152 | 4.27 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0072 / 0.0858 | 50 (clock) |
| rec:sharp-turns-arc | 18.458 | R | 1.064 | 0.994 | 1.07 | 0.092 | 7.09 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0166 / 0.1055 | 42 (clock) |
| rec:sharp-turns-arc | 18.85 | L | 1.049 | 0.994 | 1.055 | 0.12 | 5.6 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0258 / 0.0665 | 58 (clock) |
| rec:sharp-turns-arc | 19.083 | R | 0.981 | 0.994 | 0.987 | 0.373 | 0.38 | the foot's plant spot (landed 0 ms before) | 0.0207 / -0.0195 | 192 (clock) |
| rec:sharp-turns-arc | 19.2 | R | 1.007 | 0.994 | 1.012 | 0.242 | 1.95 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0134 / 0.1012 | 33 (clock) |
| rec:sharp-turns-arc | 19.508 | L | 0.991 | 0.994 | 0.997 | 0.314 | 0.9 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0435 / 0.0552 | 92 (clock) |
| rec:sharp-turns-arc | 19.667 | L | 1.174 | 0.994 | 1.18 | 0.015 | 17.95 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0228 / 0.0853 | 8 (clock) |
| rec:sharp-turns-arc | 19.708 | L | 1.174 | 0.994 | 1.18 | 0.015 | 17.95 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0228 / 0.0853 | 8 (clock) |
| rec:stand-after-running | 9.95 | R | 0.965 | 0.994 | 0.97 | 0.489 | 0.0 | pelvis height (hips rose or the foot sank away) | 0.0056 / -0.0001 | 492 (overstretch) |
| rec:stand-after-running | 10.642 | L | 1.318 | 0.994 | 1.326 | 0.001 | 32.39 | pelvis height (hips rose or the foot sank away) | 0.0033 / -0.082 | 450 (clock) |
| rec:stand-after-running | 10.708 | L | 1.221 | 0.994 | 1.228 | 0.007 | 22.66 | pelvis height (hips rose or the foot sank away) | -0.0015 / -0.0808 | 392 (clock) |
| rec:stand-after-running | 10.708 | R | 1.268 | 0.994 | 1.275 | 0.003 | 27.37 | the foot's plant spot (landed 0 ms before) | 0.0049 / 0.0086 | 108 (past-lift-point) |
| rec:stand-after-running | 10.967 | R | 1.211 | 0.994 | 1.218 | 0.008 | 21.67 | the foot's plant spot (landed 8 ms before) | 0.0577 / 0.0102 | 692 (clock) |
| rec:stand-after-running | 11.458 | L | 1.301 | 0.994 | 1.308 | 0.002 | 30.62 | the foot's plant spot (landed 0 ms before) | 0.0228 / -0.0796 | 492 (clock) |
| rec:stand-after-running | 11.525 | L | 1.225 | 0.994 | 1.232 | 0.006 | 23.05 | the foot's plant spot (landed 33 ms before) | -0.0078 / -0.0949 | 458 (clock) |
| rec:stand-after-running | 11.525 | R | 0.984 | 0.994 | 0.99 | 0.354 | 0.52 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0137 / 0.0726 | 8 (clock) |
| rec:stand-after-running | 11.992 | R | 1.05 | 0.994 | 1.056 | 0.117 | 5.72 | the foot's plant spot (landed 17 ms before) | 0.0062 / 0.0067 | 325 (clock) |
| rec:stand-after-running | 12.342 | L | 1.012 | 0.994 | 1.017 | 0.223 | 2.34 | the foot's plant spot (landed 0 ms before) | 0.0075 / 0.0145 | 275 (clock) |
| rec:stand-after-running | 12.583 | L | 0.986 | 0.994 | 0.992 | 0.342 | 0.62 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0187 / 0.0542 | 42 (clock) |
| rec:stand-after-running | 13.25 | L | 0.994 | 0.994 | 1.0 | 0.299 | 1.07 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0119 / 0.0193 | 117 (clock) |
| rec:stand-after-running | 13.3 | L | 1.038 | 0.994 | 1.044 | 0.143 | 4.6 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0088 / 0.0443 | 75 (clock) |
| rec:stand-after-running | 13.783 | R | 0.97 | 0.994 | 0.975 | 0.452 | 0.04 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0342 / 0.0819 | 25 (overstretch) |
| rec:stand-after-running | 13.833 | R | 0.998 | 0.994 | 1.004 | 0.28 | 1.33 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0271 / 0.0975 | 8 (overstretch) |
| rec:stand-after-running | 14.017 | L | 1.004 | 0.994 | 1.01 | 0.252 | 1.77 | pelvis height (hips rose or the foot sank away) | 0.0177 / 0.0081 | 58 (turn-script) |
| rec:stand-after-running | 14.133 | L | 1.048 | 0.994 | 1.054 | 0.122 | 5.52 | body travel (C.pos) past the planted foot, which is not lifted yet | 0.0115 / 0.0322 | 8 (turn-script) |
| rec:stand-after-running | 14.383 | L | 1.027 | 0.994 | 1.033 | 0.173 | 3.6 | the foot's plant spot (landed 50 ms before) | -0.0072 / -0.0903 | 233 (turn-handback) |
| rec:stand-after-running | 14.525 | L | 0.981 | 0.994 | 0.986 | 0.375 | 0.36 | pelvis height (hips rose or the foot sank away) | 0.0485 / 0.029 | 58 (turn-handback) |
| rec:stand-after-running | 14.583 | L | 1.113 | 0.994 | 1.12 | 0.04 | 11.92 | pelvis offset (comOff moved the hips) | 0.0544 / 0.0796 | 8 (turn-handback) |
| rec:stand-after-running | 14.608 | L | 1.113 | 0.994 | 1.12 | 0.04 | 11.92 | pelvis offset (comOff moved the hips) | 0.0544 / 0.0796 | 8 (turn-handback) |
| rec:stand-after-running | 15.175 | R | 1.003 | 0.994 | 1.009 | 0.256 | 1.7 | the foot's plant spot (landed 0 ms before) | 0.0544 / 0.0053 | 333 (clock) |
| rec:stand-after-running | 15.433 | R | 0.967 | 0.994 | 0.973 | 0.471 | 0.01 | body travel (C.pos) past the planted foot, which is not lifted yet | -0.0297 / 0.068 | 50 (clock) |
| rec:stand-after-running | 15.625 | L | 1.027 | 0.994 | 1.033 | 0.171 | 3.66 | pelvis height (hips rose or the foot sank away) | -0.0113 / -0.0822 | 400 (idle) |

</details>

<details><summary>Every spike (445 rows)</summary>

| Case | t, s | Frames | Axis | Peak, BW | Phase | Gait phase | Contact | Part | Part's share | What set it | Pelvis-height terms, g (base / spring lag / bounce / hold-the-centre / reach cap / pose) | Events | Sum error |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 45@3 | 2.6 | 9 | v | 2.06 | run | 0.696 | single | trunk | 0.392 | pelvis height: running bounce | +0.00 / -0.00 / +1.05 / -0.03 / +0.00 / +0.04 | none | 2.3e-12 |
| 45@3 | 2.967 | 3 | v | 2.02 | run | 0.158 | single | trunk | 0.385 | pelvis height: running bounce | -0.58 / +0.61 / +0.98 / +0.03 / +0.00 / -0.02 | none | 1.4e-12 |
| 45@3 | 3.233 | 3 | v | 5.44 | cut:brake | 0.491 | flight | trunk | 0.425 | pelvis height: planned height (base) | +4.06 / +1.31 / -0.83 / +0.30 / -0.00 / -0.39 | touchdown | 4.4e-13 |
| 45@3 | 3.35 | 6 | v | 3.07 | cut:pen | 0.502 | single | trunk | 0.545 | pelvis height: pose and hold-the-centre term (one step apart) | +0.92 / +0.00 / +0.88 / +1.31 / -0.00 / -1.04 | none | 1.8e-12 |
| 45@3 | 3.417 | 2 | h | 2.51 | cut:plant | 0.502 | double | trunk | 0.391 | planned path (C.pos) |  | lift, reach-limit, touchdown | 2.8e-13 |
| 45@3 | 3.483 | 7 | v | 2.09 | cut:plant | 0.502 | single | arms | 0.597 | arm springs | +0.90 / +0.00 / -0.00 / +0.17 / +0.00 / +0.02 | lift, reach-limit | 1.0e-12 |
| 45@3 | 3.992 | 1 | v | 1.96 | cut:exit | 0.033 | flight | trunk | 0.376 | pelvis height: running bounce | -0.03 / +0.00 / +0.80 / +0.18 / -0.00 / +0.01 | none | 1.2e-12 |
| 45@3 | 4.233 | 3 | v | 2.3 | cut:exit | 0.34 | single | trunk | 0.436 | pelvis height: running bounce | +0.01 / -0.01 / +1.06 / +0.32 / -0.00 / -0.08 | lift | 8.0e-13 |
| 45@3 | 4.275 | 4 | v | 2.72 | cut:exit | 0.393 | flight | trunk | 0.386 | pelvis height: pelvis spring lag | -1.03 / +1.16 / +0.98 / +0.63 / -0.00 / -0.02 | lift | 1.4e-12 |
| 45@3 | 4.5 | 11 | v | 2.15 | run | 0.68 | single | trunk | 0.392 | pelvis height: running bounce | +0.00 / +0.02 / +1.12 / -0.00 / +0.00 / +0.01 | none | 5.7e-12 |
| 60@3 | 2.6 | 9 | v | 2.06 | run | 0.696 | single | trunk | 0.392 | pelvis height: running bounce | +0.00 / -0.00 / +1.05 / -0.03 / +0.00 / +0.04 | none | 2.3e-12 |
| 60@3 | 2.967 | 3 | v | 2.02 | run | 0.158 | single | trunk | 0.385 | pelvis height: running bounce | -0.55 / +0.57 / +0.98 / +0.03 / +0.00 / -0.02 | none | 1.1e-12 |
| 60@3 | 3.233 | 3 | v | 6.0 | cut:brake | 0.491 | flight | trunk | 0.423 | pelvis height: planned height (base) | +4.03 / +1.88 / -0.83 / +0.33 / -0.00 / -0.42 | touchdown | 2.6e-13 |
| 60@3 | 3.358 | 7 | v | 3.44 | cut:pen | 0.502 | single | trunk | 0.592 | pelvis height: pose and hold-the-centre term (one step apart) | +1.46 / +0.00 / +0.85 / +1.56 / +0.00 / -1.43 | none | 1.2e-12 |
| 60@3 | 3.425 | 1 | h | 2.36 | cut:plant | 0.502 | double | trunk | 0.361 | planned path (C.pos) |  | lift, reach-limit | 2.4e-13 |
| 60@3 | 3.492 | 8 | v | 2.17 | cut:plant | 0.502 | single | arms | 0.553 | arm springs | +0.95 / -0.00 / +0.00 / +0.40 / +0.00 / -0.18 | reach-limit | 1.7e-12 |
| 60@3 | 4.25 | 3 | v | 2.09 | cut:exit | 0.325 | single | trunk | 0.286 | pelvis height: running bounce | -0.05 / +0.01 / +0.95 / -0.19 / +0.00 / +0.36 | none | 1.6e-12 |
| 60@3 | 4.3 | 6 | v | 2.65 | cut:exit | 0.388 | flight | trunk | 0.42 | pelvis height: running bounce | +0.30 / -0.39 / +1.00 / +0.88 / +0.00 / -0.15 | lift | 2.0e-12 |
| 60@3 | 4.517 | 13 | v | 2.28 | run | 0.664 | single | trunk | 0.395 | pelvis height: running bounce | -0.00 / +0.19 / +1.09 / +0.01 / -0.00 / -0.01 | none | 4.1e-12 |
| 90@3 | 2.6 | 9 | v | 2.06 | run | 0.696 | single | trunk | 0.392 | pelvis height: running bounce | +0.00 / -0.00 / +1.05 / -0.03 / +0.00 / +0.04 | none | 2.3e-12 |
| 90@3 | 2.967 | 3 | v | 2.02 | run | 0.158 | single | trunk | 0.385 | pelvis height: running bounce | -0.47 / +0.50 / +0.98 / +0.03 / +0.00 / -0.02 | none | 9.5e-13 |
| 90@3 | 3.233 | 4 | v | 7.14 | cut:brake | 0.491 | flight | trunk | 0.42 | pelvis height: planned height (base) | +4.00 / +3.04 / -0.83 / +0.39 / -0.00 / -0.45 | touchdown | 1.0e-12 |
| 90@3 | 3.358 | 7 | v | 4.69 | cut:pen | 0.502 | single | trunk | 0.656 | pelvis height: pose and hold-the-centre term (one step apart) | +2.54 / +0.00 / +0.85 / +2.92 / +0.00 / -2.63 | none | 6.0e-13 |
| 90@3 | 3.45 | 1 | h | 2.39 | cut:plant | 0.502 | double | trunk | 0.368 | planned path (C.pos) |  | lift, reach-limit | 1.6e-13 |
| 90@3 | 3.5 | 7 | v | 2.07 | cut:plant | 0.502 | single | thigh R | 0.289 | swing path (foot planner) | +0.90 / -0.00 / +0.00 / +0.89 / -0.00 / -0.71 | none | 1.3e-12 |
| 90@3 | 3.583 | 4 | h | 2.52 | cut:plant | 0.502 | single | trunk | 0.422 | planned path (C.pos) |  | none | 8.4e-13 |
| 90@3 | 3.658 | 2 | v | 2.05 | cut:plant | 0.502 | single | trunk | 0.418 | trunk pose on the pelvis (lean, twist and spine springs) | +1.05 / +0.00 / -0.00 / -0.64 / +0.00 / +0.65 | reach-limit | 1.8e-12 |
| 90@3 | 4.425 | 2 | v | 2.39 | cut:exit | 0.416 | flight | trunk | 0.476 | pelvis height: pelvis spring lag | -8.70 / +9.48 / +0.25 / +0.74 / +0.00 / -0.39 | lift, reach-limit | 1.3e-12 |
| 90@3 | 4.575 | 18 | v | 2.52 | run | 0.605 | single | trunk | 0.467 | pelvis height: pelvis spring lag | +0.00 / +0.94 / +0.56 / +0.36 / -0.00 / -0.33 | none | 1.9e-12 |
| 120@3 | 2.6 | 9 | v | 2.06 | run | 0.696 | single | trunk | 0.392 | pelvis height: running bounce | +0.00 / -0.00 / +1.05 / -0.03 / +0.00 / +0.04 | none | 2.3e-12 |
| 120@3 | 2.967 | 3 | v | 2.02 | run | 0.158 | single | trunk | 0.385 | pelvis height: running bounce | -0.46 / +0.49 / +0.98 / +0.03 / +0.00 / -0.02 | none | 9.7e-13 |
| 120@3 | 3.142 | 1 | v | 1.95 | cut:brake | 0.377 | single | trunk | 0.239 | pelvis height: pelvis spring lag | +0.00 / +1.29 / -0.61 / -0.06 / +0.00 / +0.33 | none | 1.9e-12 |
| 120@3 | 3.233 | 4 | v | 7.39 | cut:brake | 0.491 | flight | trunk | 0.411 | pelvis height: planned height (base) | +3.99 / +3.23 / -0.83 / +0.34 / -0.00 / -0.34 | touchdown | 7.8e-13 |
| 120@3 | 3.358 | 9 | v | 4.8 | cut:pen | 0.502 | single | trunk | 0.552 | pelvis height: planned height (base: the turn script's crouch) | +3.17 / +0.00 / +0.85 / +1.42 / +0.00 / -1.66 | none | 1.7e-12 |
| 120@3 | 3.683 | 7 | h | 2.77 | cut:plant | 0.502 | single | trunk | 0.482 | planned path (C.pos) |  | lift | 7.1e-13 |
| 120@3 | 3.783 | 2 | v | 1.98 | cut:plant | 0.502 | single | trunk | 0.595 | trunk pose on the pelvis (lean, twist and spine springs) | +0.99 / -0.00 / +0.00 / -0.40 / +0.00 / +0.39 | reach-limit | 1.1e-12 |
| 120@3 | 4.558 | 3 | v | 2.57 | cut:exit | 0.4 | flight | trunk | 0.297 | pelvis height: pelvis spring lag | -26.86 / +28.29 / +0.47 / -0.66 / +0.00 / +0.33 | lift, reach-limit | 1.0e-12 |
| 120@3 | 4.717 | 18 | v | 2.73 | run | 0.599 | single | trunk | 0.485 | pelvis height: pelvis spring lag | +0.00 / +1.32 / +0.37 / +0.49 / +0.00 / -0.44 | reach-limit | 2.1e-12 |
| 135@3 | 2.6 | 9 | v | 2.06 | run | 0.696 | single | trunk | 0.392 | pelvis height: running bounce | +0.00 / -0.00 / +1.05 / -0.03 / +0.00 / +0.04 | none | 2.3e-12 |
| 135@3 | 2.967 | 4 | v | 2.02 | run | 0.158 | single | trunk | 0.385 | pelvis height: running bounce | -0.45 / +0.48 / +0.98 / +0.03 / +0.00 / -0.02 | none | 1.6e-12 |
| 135@3 | 3.142 | 1 | v | 1.98 | cut:brake | 0.377 | single | trunk | 0.246 | pelvis height: pelvis spring lag | +0.00 / +1.32 / -0.61 / -0.06 / +0.00 / +0.33 | none | 7.2e-13 |
| 135@3 | 3.233 | 4 | v | 7.51 | cut:brake | 0.491 | flight | trunk | 0.409 | pelvis height: planned height (base) | +3.99 / +3.33 / -0.83 / +0.34 / -0.00 / -0.31 | touchdown | 1.5e-12 |
| 135@3 | 3.358 | 9 | v | 4.95 | cut:pen | 0.502 | single | trunk | 0.406 | pelvis height: planned height (base: the turn script's crouch) | +3.26 / +0.00 / +0.85 / +0.09 / +0.00 / -0.25 | none | 1.2e-12 |
| 135@3 | 3.742 | 4 | h | 2.9 | cut:plant | 0.502 | single | trunk | 0.543 | planned path (C.pos) |  | lift | 7.6e-13 |
| 135@3 | 3.85 | 2 | v | 2.08 | cut:plant | 0.502 | single | trunk | 0.637 | trunk pose on the pelvis (lean, twist and spine springs) | +1.05 / -0.00 / +0.00 / -0.18 / +0.00 / +0.21 | reach-limit | 1.4e-12 |
| 135@3 | 4.633 | 3 | v | 3.0 | cut:exit | 0.39 | single | trunk | 0.303 | pelvis height: pelvis spring lag | -22.82 / +24.21 / +0.52 / -0.30 / -0.00 / +0.41 | lift, reach-limit | 9.5e-13 |
| 135@3 | 4.8 | 18 | v | 2.42 | run | 0.6 | single | trunk | 0.517 | pelvis height: pelvis spring lag | -0.00 / +1.01 / +0.35 / +0.56 / -0.00 / -0.50 | none | 1.7e-12 |
| 150@3 | 2.6 | 9 | v | 2.06 | run | 0.696 | single | trunk | 0.392 | pelvis height: running bounce | +0.00 / -0.00 / +1.05 / -0.03 / +0.00 / +0.04 | none | 2.3e-12 |
| 150@3 | 2.967 | 4 | v | 2.02 | run | 0.158 | single | trunk | 0.385 | pelvis height: running bounce | -0.45 / +0.48 / +0.98 / +0.03 / +0.00 / -0.02 | none | 1.7e-12 |
| 150@3 | 3.142 | 2 | v | 2.02 | cut:brake | 0.377 | single | trunk | 0.253 | pelvis height: pelvis spring lag | +0.01 / +1.36 / -0.61 / -0.05 / +0.00 / +0.32 | none | 3.1e-12 |
| 150@3 | 3.233 | 4 | v | 7.62 | cut:brake | 0.491 | flight | trunk | 0.408 | pelvis height: planned height (base) | +3.98 / +3.43 / -0.83 / +0.34 / -0.00 / -0.29 | touchdown | 5.8e-13 |
| 150@3 | 3.358 | 8 | v | 5.24 | cut:pen | 0.502 | single | trunk | 0.355 | pelvis height: planned height (base: the turn script's crouch) | +3.35 / +0.00 / +0.85 / -0.25 / +0.00 / +0.28 | none | 8.9e-13 |
| 150@3 | 3.792 | 4 | h | 2.97 | cut:plant | 0.502 | double | trunk | 0.485 | planned path (C.pos) |  | lift, reach-limit | 1.0e-12 |
| 150@3 | 3.917 | 1 | v | 2.02 | cut:plant | 0.502 | single | trunk | 0.701 | pelvis height: planned height (base: the turn script's crouch) | +0.96 / -0.00 / +0.00 / +0.11 / -0.00 / -0.05 | none | 1.8e-13 |
| 150@3 | 4.7 | 3 | v | 3.01 | cut:exit | 0.379 | single | trunk | 0.619 | pelvis height: pelvis spring lag | -16.02 / +17.19 / +0.68 / +1.35 / -0.00 / -1.19 | lift | 1.4e-12 |
| 150@3 | 4.867 | 16 | v | 2.6 | run | 0.588 | single | trunk | 0.489 | pelvis height: running bounce | -0.00 / +0.72 / +0.82 / +0.51 / -0.00 / -0.46 | none | 1.7e-12 |
| 150@3 | 5.133 | 2 | v | 2.39 | run | 0.923 | flight | trunk | 0.792 | pelvis height: pose and hold-the-centre term (one step apart) | +0.00 / +0.01 / +1.20 / +1.73 / +0.00 / -1.54 | lift | 9.1e-13 |
| 180@3 | 2.6 | 9 | v | 2.06 | run | 0.696 | single | trunk | 0.392 | pelvis height: running bounce | +0.00 / -0.00 / +1.05 / -0.03 / +0.00 / +0.04 | none | 2.3e-12 |
| 180@3 | 2.967 | 4 | v | 2.02 | run | 0.158 | single | trunk | 0.385 | pelvis height: running bounce | -0.43 / +0.47 / +0.98 / +0.03 / +0.00 / -0.02 | none | 1.6e-12 |
| 180@3 | 3.142 | 2 | v | 2.09 | cut:brake | 0.377 | single | trunk | 0.266 | pelvis height: pelvis spring lag | +0.01 / +1.43 / -0.61 / -0.04 / -0.00 / +0.31 | none | 1.2e-12 |
| 180@3 | 3.233 | 4 | v | 7.88 | cut:brake | 0.491 | flight | trunk | 0.407 | pelvis height: planned height (base) | +4.09 / +3.62 / -0.83 / +0.29 / +0.00 / -0.29 | touchdown | 2.1e-12 |
| 180@3 | 3.292 | 2 | v | 2.27 | cut:pre | 0.502 | single | trunk | 0.388 | pelvis height: running bounce | -0.03 / +0.27 / +0.84 / +0.34 / +0.00 / -0.14 | none | 5.1e-13 |
| 180@3 | 4.142 | 3 | h | 3.28 | cut:plant | 0.502 | double | trunk | 0.505 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift | 1.3e-12 |
| 180@3 | 4.842 | 11 | v | 5.13 | cut:exit | 0.514 | double | trunk | 0.404 | pelvis height: leg-reach cap | -0.08 / +0.00 / +0.21 / -0.54 / +4.66 / -0.12 | catch:overstretch, reach-limit, touchdown | 1.9e-12 |
| 180@3 | 5.017 | 2 | v | 2.69 | cut:exit | 0.71 | single | trunk | 0.556 | pelvis height: leg-reach cap | -0.14 / +0.00 / -0.17 / +0.88 / +1.83 / -0.73 | reach-limit | 1.0e-12 |
| 180@3 | 5.1 | 3 | v | 3.17 | cut:exit | 0.809 | single | trunk | 0.497 | pelvis height: pelvis spring lag | -0.74 / +1.39 / +1.04 / +0.96 / -0.04 / -0.44 | touchdown | 1.3e-12 |
| 180@3 | 5.242 | 12 | h | 15.48 | run | 0.983 | flight | trunk | 0.728 | pelvis placement (comOff: the drawn centre put back on the plan) |  | catch:past-lift-point, lift | 9.9e-13 |
| 180@3 | 5.317 | 3 | v | 3.05 | run | 0.077 | flight | trunk | 0.97 | pelvis height: pose and hold-the-centre term (one step apart) | -0.00 / +0.09 / +1.29 / +3.75 / +0.00 / -3.09 | touchdown | 1.5e-12 |
| 180@3 | 5.517 | 2 | v | 1.99 | run | 0.328 | single | trunk | 0.517 | pelvis height: running bounce | -0.00 / -0.01 / +0.84 / +0.37 / -0.00 / -0.21 | none | 1.4e-12 |
| 45@4.5 | 2.583 | 12 | v | 2.61 | run | 0.155 | single | trunk | 0.385 | pelvis height: running bounce | +0.00 / +0.00 / +1.60 / +0.02 / -0.00 / -0.01 | none | 2.1e-12 |
| 45@4.5 | 2.825 | 1 | v | 1.9 | run | 0.484 | flight | trunk | 0.504 | pelvis height: pose and hold-the-centre term (one step apart) | +0.00 / -0.00 / +0.51 / +0.75 / -0.00 / -0.35 | touchdown | 1.4e-12 |
| 45@4.5 | 2.958 | 10 | v | 2.66 | run | 0.665 | single | trunk | 0.383 | pelvis height: running bounce | +0.29 / -0.28 / +1.63 / -0.00 / +0.00 / +0.02 | none | 3.8e-12 |
| 45@4.5 | 3.2 | 4 | v | 6.22 | cut:brake | 0.992 | flight | trunk | 0.436 | pelvis height: planned height (base) | +4.09 / +1.97 / -0.98 / +0.78 / +0.00 / -0.64 | touchdown | 1.2e-12 |
| 45@4.5 | 3.25 | 7 | v | 3.13 | cut:pre | 0.003 | single | trunk | 0.461 | pelvis height: running bounce | +0.11 / +0.09 / +1.64 / +0.86 / +0.00 / -0.57 | none | 2.8e-12 |
| 45@4.5 | 3.633 | 1 | h | 2.47 | cut:plant | 0.003 | double | trunk | 0.399 | planned path (C.pos) |  | lift, reach-limit | 8.3e-13 |
| 45@4.5 | 3.675 | 9 | v | 2.45 | cut:plant | 0.003 | single | trunk | 0.334 | pelvis height: pose and hold-the-centre term (one step apart) | +1.10 / +0.00 / -0.00 / +1.38 / +0.00 / -1.03 | lift, reach-limit | 2.0e-12 |
| 45@4.5 | 3.8 | 3 | h | 3.49 | cut:plant | 0.003 | single | trunk | 0.488 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 4.0e-13 |
| 45@4.5 | 3.825 | 2 | h | 2.85 | cut:exit | 0.533 | single | trunk | 0.252 | trunk pose on the pelvis (lean, twist and spine springs) |  | lift, reach-limit, touchdown | 7.3e-13 |
| 45@4.5 | 4.183 | 2 | v | 2.19 | cut:exit | 0.044 | flight | trunk | 0.466 | pelvis height: running bounce | -0.08 / +0.00 / +1.15 / +0.33 / -0.00 / -0.21 | none | 1.6e-12 |
| 45@4.5 | 4.383 | 3 | v | 2.89 | cut:exit | 0.321 | flight | trunk | 0.808 | pelvis height: pose and hold-the-centre term (one step apart) | -0.02 / +0.00 / +0.66 / +3.20 / +0.00 / -1.95 | lift | 9.8e-13 |
| 45@4.5 | 4.45 | 9 | v | 2.88 | cut:exit | 0.413 | flight | trunk | 0.628 | pelvis height: pose and hold-the-centre term (one step apart) | +0.02 / -0.01 / +1.49 / +1.57 / +0.00 / -1.20 | none | 4.2e-12 |
| 45@4.5 | 4.625 | 13 | v | 2.93 | run | 0.656 | single | trunk | 0.396 | pelvis height: running bounce | +0.00 / +0.32 / +1.61 / +0.00 / +0.00 / -0.01 | none | 4.1e-12 |
| 45@4.5 | 4.983 | 9 | v | 2.74 | run | 0.152 | single | trunk | 0.381 | pelvis height: running bounce | -0.00 / +0.01 / +1.72 / +0.00 / +0.00 / +0.01 | none | 3.8e-12 |
| 60@4.5 | 2.583 | 12 | v | 2.61 | run | 0.155 | single | trunk | 0.385 | pelvis height: running bounce | +0.00 / +0.00 / +1.60 / +0.02 / -0.00 / -0.01 | none | 2.1e-12 |
| 60@4.5 | 2.825 | 1 | v | 1.9 | run | 0.484 | flight | trunk | 0.504 | pelvis height: pose and hold-the-centre term (one step apart) | +0.00 / -0.00 / +0.51 / +0.75 / -0.00 / -0.35 | touchdown | 2.2e-13 |
| 60@4.5 | 2.958 | 10 | v | 2.66 | run | 0.665 | single | trunk | 0.383 | pelvis height: running bounce | +0.32 / -0.31 / +1.63 / -0.00 / +0.00 / +0.02 | none | 2.8e-12 |
| 60@4.5 | 3.2 | 4 | v | 6.99 | cut:brake | 0.992 | flight | trunk | 0.438 | pelvis height: planned height (base) | +4.09 / +2.75 / -0.98 / +0.89 / +0.00 / -0.76 | touchdown | 1.9e-12 |
| 60@4.5 | 3.25 | 7 | v | 3.11 | cut:pre | 0.003 | single | trunk | 0.462 | pelvis height: running bounce | +0.05 / +0.11 / +1.64 / +0.88 / +0.00 / -0.57 | none | 2.1e-12 |
| 60@4.5 | 3.642 | 1 | h | 2.59 | cut:plant | 0.003 | double | trunk | 0.344 | planned path (C.pos) |  | lift, reach-limit | 3.5e-13 |
| 60@4.5 | 3.717 | 11 | v | 2.25 | cut:plant | 0.003 | single | arms | 0.693 | arm springs | +1.09 / -0.00 / +0.00 / +0.12 / +0.00 / +0.04 | lift, reach-limit | 2.2e-12 |
| 60@4.5 | 3.842 | 2 | h | 3.15 | cut:plant | 0.003 | single | trunk | 0.501 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 9.8e-13 |
| 60@4.5 | 3.867 | 1 | h | 2.4 | cut:exit | 0.533 | single | shank L | 0.399 | foot lift (this leg) |  | lift, reach-limit, touchdown | 3.9e-13 |
| 60@4.5 | 3.967 | 1 | h | 1.95 | cut:exit | 0.692 | single | trunk | 0.617 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 3.0e-13 |
| 60@4.5 | 3.983 | 1 | h | 2.11 | cut:exit | 0.717 | single | trunk | 0.58 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 8.7e-14 |
| 60@4.5 | 4.225 | 1 | v | 2.08 | cut:exit | 0.05 | flight | trunk | 0.424 | pelvis height: running bounce | -0.14 / +0.00 / +1.20 / +0.13 / -0.00 / -0.12 | none | 1.9e-12 |
| 60@4.5 | 4.425 | 3 | v | 3.04 | cut:exit | 0.325 | flight | trunk | 0.816 | pelvis height: pose and hold-the-centre term (one step apart) | -0.07 / +0.00 / +0.60 / +3.66 / +0.00 / -2.15 | lift | 3.0e-12 |
| 60@4.5 | 4.492 | 8 | v | 2.72 | cut:exit | 0.417 | flight | trunk | 0.615 | pelvis height: running bounce | -0.02 / -0.03 / +1.51 / +1.33 / +0.00 / -1.07 | none | 4.1e-12 |
| 60@4.5 | 4.667 | 13 | v | 3.15 | run | 0.658 | single | trunk | 0.402 | pelvis height: running bounce | +0.00 / +0.61 / +1.53 / +0.02 / +0.00 / -0.01 | reach-limit | 4.0e-12 |
| 60@4.5 | 5.025 | 9 | v | 2.71 | run | 0.151 | single | trunk | 0.382 | pelvis height: running bounce | -0.00 / +0.01 / +1.69 / +0.00 / +0.00 / +0.00 | none | 3.6e-12 |
| 90@4.5 | 2.583 | 12 | v | 2.61 | run | 0.155 | single | trunk | 0.385 | pelvis height: running bounce | +0.00 / +0.00 / +1.60 / +0.02 / -0.00 / -0.01 | none | 2.1e-12 |
| 90@4.5 | 2.825 | 1 | v | 1.9 | run | 0.484 | flight | trunk | 0.504 | pelvis height: pose and hold-the-centre term (one step apart) | +0.00 / -0.00 / +0.51 / +0.75 / -0.00 / -0.35 | touchdown | 1.5e-12 |
| 90@4.5 | 2.958 | 9 | v | 2.72 | run | 0.665 | single | trunk | 0.384 | pelvis height: running bounce | +1.03 / -0.99 / +1.66 / +0.00 / +0.00 / +0.02 | none | 2.7e-12 |
| 90@4.5 | 3.142 | 1 | v | 1.97 | cut:brake | 0.911 | flight | trunk | 0.436 | pelvis height: pelvis spring lag | +0.11 / +1.77 / -0.74 / +0.05 / +0.00 / -0.21 | none | 1.7e-12 |
| 90@4.5 | 3.2 | 4 | v | 21.95 | cut:brake | 0.987 | flight | trunk | 0.446 | pelvis height: planned height (base) | +17.42 / +5.06 / -1.68 / +3.09 / +0.00 / -2.94 | touchdown | 4.1e-13 |
| 90@4.5 | 3.258 | 8 | v | 4.54 | cut:pre | 0.998 | single | trunk | 0.434 | pelvis height: running bounce | +0.99 / +0.31 / +1.42 / +1.33 / +0.00 / -0.51 | none | 2.0e-12 |
| 90@4.5 | 3.667 | 2 | h | 2.86 | cut:plant | 0.998 | double | trunk | 0.412 | planned path (C.pos) |  | lift | 1.0e-12 |
| 90@4.5 | 3.708 | 7 | v | 2.13 | cut:plant | 0.998 | single | trunk | 0.378 | pelvis height: pose and hold-the-centre term (one step apart) | +0.91 / -0.00 / -0.00 / +1.36 / -0.00 / -1.14 | lift | 1.7e-12 |
| 90@4.5 | 3.8 | 9 | h | 2.54 | cut:plant | 0.998 | single | trunk | 0.414 | planned path (C.pos) |  | reach-limit | 2.0e-12 |
| 90@4.5 | 3.933 | 3 | h | 3.19 | cut:plant | 0.998 | single | trunk | 0.42 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 9.2e-13 |
| 90@4.5 | 3.958 | 2 | h | 2.71 | cut:exit | 0.532 | single | trunk | 0.411 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 5.6e-13 |
| 90@4.5 | 4.55 | 3 | v | 2.93 | cut:exit | 0.353 | flight | trunk | 0.427 | pelvis height: running bounce | -0.19 / -0.01 / +1.19 / +1.11 / +0.00 / -0.17 | lift | 2.2e-12 |
| 90@4.5 | 4.625 | 6 | v | 2.8 | cut:exit | 0.454 | flight | trunk | 0.443 | pelvis height: pelvis spring lag | -17.93 / +18.67 / +1.17 / +0.20 / +0.00 / -0.30 | none | 2.6e-12 |
| 90@4.5 | 4.767 | 15 | v | 4.03 | run | 0.646 | single | trunk | 0.413 | pelvis height: pelvis spring lag | -0.00 / +1.58 / +1.47 / +0.07 / -0.00 / -0.09 | none | 2.3e-12 |
| 90@4.5 | 5.133 | 6 | v | 2.66 | run | 0.144 | single | trunk | 0.385 | pelvis height: running bounce | +0.00 / +0.03 / +1.62 / +0.02 / +0.00 / -0.02 | none | 3.9e-12 |
| 120@4.5 | 2.583 | 12 | v | 2.61 | run | 0.155 | single | trunk | 0.385 | pelvis height: running bounce | +0.00 / +0.00 / +1.60 / +0.02 / -0.00 / -0.01 | none | 2.1e-12 |
| 120@4.5 | 2.825 | 1 | v | 1.9 | run | 0.484 | flight | trunk | 0.504 | pelvis height: pose and hold-the-centre term (one step apart) | +0.00 / -0.00 / +0.51 / +0.75 / -0.00 / -0.35 | touchdown | 5.8e-13 |
| 120@4.5 | 2.958 | 9 | v | 2.72 | run | 0.665 | single | trunk | 0.384 | pelvis height: running bounce | +1.04 / -1.00 / +1.66 / +0.00 / +0.00 / +0.02 | none | 3.1e-12 |
| 120@4.5 | 3.142 | 2 | v | 2.04 | cut:brake | 0.911 | flight | trunk | 0.436 | pelvis height: pelvis spring lag | +0.11 / +1.84 / -0.74 / +0.06 / +0.00 / -0.22 | none | 1.7e-12 |
| 120@4.5 | 3.2 | 4 | v | 22.21 | cut:brake | 0.987 | flight | trunk | 0.446 | pelvis height: planned height (base) | +17.42 / +5.32 / -1.68 / +3.13 / +0.00 / -2.98 | touchdown | 6.1e-13 |
| 120@4.5 | 3.258 | 7 | v | 4.55 | cut:pre | 0.998 | single | trunk | 0.432 | pelvis height: running bounce | +0.97 / +0.32 / +1.42 / +1.33 / +0.00 / -0.50 | none | 3.3e-12 |
| 120@4.5 | 3.833 | 4 | v | 2.41 | cut:plant | 0.998 | single | trunk | 0.53 | pelvis height: pose and hold-the-centre term (one step apart) | +0.94 / -0.00 / +0.00 / +1.82 / +0.00 / -1.34 | lift | 2.4e-12 |
| 120@4.5 | 3.883 | 9 | h | 3.15 | cut:plant | 0.998 | single | trunk | 0.412 | planned path (C.pos) |  | none | 1.6e-12 |
| 120@4.5 | 3.975 | 2 | v | 1.97 | cut:plant | 0.998 | single | thigh L | 0.576 | IK following the hips (foot planted) | +0.84 / +0.00 / -0.00 / -0.69 / +0.00 / +0.82 | none | 2.2e-12 |
| 120@4.5 | 3.992 | 1 | h | 1.93 | cut:plant | 0.998 | single | trunk | 0.39 | planned path (C.pos) |  | reach-limit | 2.1e-12 |
| 120@4.5 | 4.025 | 1 | v | 1.99 | cut:plant | 0.998 | single | trunk | 0.738 | pelvis height: planned height (base: the turn script's crouch) | +0.77 / -0.00 / -0.00 / +0.72 / +0.00 / -0.50 | reach-limit | 3.3e-13 |
| 120@4.5 | 4.075 | 1 | h | 2.73 | cut:plant | 0.998 | single | trunk | 0.394 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 7.1e-13 |
| 120@4.5 | 4.1 | 1 | h | 2.41 | cut:exit | 0.532 | single | trunk | 0.432 | trunk pose on the pelvis (lean, twist and spine springs) |  | lift, reach-limit, touchdown | 1.7e-12 |
| 120@4.5 | 4.725 | 3 | v | 2.29 | cut:exit | 0.393 | flight | trunk | 0.496 | pelvis height: running bounce | -0.17 / -0.15 / +1.34 / +0.67 / +0.00 / -0.40 | none | 6.8e-13 |
| 120@4.5 | 4.775 | 3 | v | 3.77 | cut:exit | 0.461 | flight | trunk | 0.442 | pelvis height: pelvis spring lag | -56.18 / +58.01 / +0.85 / +0.24 / -0.00 / -0.14 | none | 5.0e-13 |
| 120@4.5 | 4.9 | 18 | v | 5.65 | run | 0.629 | single | trunk | 0.439 | pelvis height: pelvis spring lag | -0.01 / +3.29 / +1.31 / +0.57 / +0.00 / -0.50 | reach-limit | 4.1e-12 |
| 120@4.5 | 5.275 | 5 | v | 2.62 | run | 0.137 | single | trunk | 0.386 | pelvis height: running bounce | +0.00 / +0.06 / +1.55 / +0.04 / +0.00 / -0.04 | none | 1.3e-12 |
| 135@4.5 | 2.583 | 12 | v | 2.61 | run | 0.155 | single | trunk | 0.385 | pelvis height: running bounce | +0.00 / +0.00 / +1.60 / +0.02 / -0.00 / -0.01 | none | 2.1e-12 |
| 135@4.5 | 2.825 | 1 | v | 1.9 | run | 0.484 | flight | trunk | 0.504 | pelvis height: pose and hold-the-centre term (one step apart) | +0.00 / -0.00 / +0.51 / +0.75 / -0.00 / -0.35 | touchdown | 2.0e-12 |
| 135@4.5 | 2.958 | 9 | v | 2.72 | run | 0.665 | single | trunk | 0.384 | pelvis height: running bounce | +1.05 / -1.00 / +1.66 / +0.00 / +0.00 / +0.02 | none | 2.5e-12 |
| 135@4.5 | 3.142 | 2 | v | 2.08 | cut:brake | 0.911 | flight | trunk | 0.436 | pelvis height: pelvis spring lag | +0.12 / +1.87 / -0.74 / +0.06 / +0.00 / -0.23 | none | 8.2e-13 |
| 135@4.5 | 3.2 | 4 | v | 22.34 | cut:brake | 0.987 | flight | trunk | 0.446 | pelvis height: planned height (base) | +17.42 / +5.45 / -1.68 / +3.15 / +0.00 / -3.00 | touchdown | 6.9e-13 |
| 135@4.5 | 3.258 | 7 | v | 4.56 | cut:pre | 0.998 | single | trunk | 0.432 | pelvis height: running bounce | +0.96 / +0.33 / +1.42 / +1.33 / +0.00 / -0.49 | none | 5.0e-12 |
| 135@4.5 | 3.925 | 11 | h | 3.5 | cut:plant | 0.998 | single | trunk | 0.424 | planned path (C.pos) |  | none | 2.4e-12 |
| 135@4.5 | 4.033 | 2 | v | 1.98 | cut:plant | 0.998 | single | thigh L | 0.555 | IK following the hips (foot planted) | +0.85 / -0.00 / +0.00 / -0.64 / +0.00 / +0.77 | none | 9.2e-13 |
| 135@4.5 | 4.083 | 1 | v | 1.93 | cut:plant | 0.998 | single | trunk | 0.722 | pelvis height: planned height (base: the turn script's crouch) | +0.73 / +0.00 / +0.00 / +0.61 / +0.00 / -0.41 | reach-limit | 5.4e-13 |
| 135@4.5 | 4.15 | 1 | h | 2.7 | cut:plant | 0.998 | single | trunk | 0.361 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 1.9e-13 |
| 135@4.5 | 4.175 | 1 | h | 2.32 | cut:exit | 0.532 | single | trunk | 0.449 | trunk pose on the pelvis (lean, twist and spine springs) |  | lift, reach-limit, touchdown | 1.7e-13 |
| 135@4.5 | 4.25 | 1 | h | 2.0 | cut:exit | 0.649 | single | trunk | 0.721 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 1.1e-12 |
| 135@4.5 | 4.8 | 2 | v | 2.13 | cut:exit | 0.391 | flight | shank L | 0.343 | swing path (foot planner) | -0.22 / -0.21 / +1.27 / -0.20 / +0.00 / +0.49 | none | 2.8e-12 |
| 135@4.5 | 4.842 | 3 | v | 3.77 | cut:exit | 0.447 | flight | trunk | 0.506 | pelvis height: pelvis spring lag | -49.69 / +51.07 / +0.87 / +1.24 / +0.00 / -0.72 | none | 1.5e-12 |
| 135@4.5 | 4.975 | 18 | v | 6.98 | run | 0.627 | single | trunk | 0.437 | pelvis height: pelvis spring lag | -0.02 / +4.39 / +1.35 / +0.92 / +0.00 / -0.66 | reach-limit | 1.0e-12 |
| 135@4.5 | 5.242 | 1 | v | 2.5 | run | 0.987 | flight | trunk | 0.5 | pelvis height: running bounce | +0.00 / -0.13 / +1.12 / +1.07 / -0.00 / -0.55 | touchdown | 5.4e-13 |
| 135@4.5 | 5.35 | 4 | v | 2.52 | run | 0.134 | single | trunk | 0.389 | pelvis height: running bounce | +0.00 / +0.08 / +1.43 / +0.07 / -0.00 / -0.06 | none | 2.2e-12 |
| 150@4.5 | 2.583 | 12 | v | 2.61 | run | 0.155 | single | trunk | 0.385 | pelvis height: running bounce | +0.00 / +0.00 / +1.60 / +0.02 / -0.00 / -0.01 | none | 2.1e-12 |
| 150@4.5 | 2.825 | 1 | v | 1.9 | run | 0.484 | flight | trunk | 0.504 | pelvis height: pose and hold-the-centre term (one step apart) | +0.00 / -0.00 / +0.51 / +0.75 / -0.00 / -0.35 | touchdown | 2.3e-12 |
| 150@4.5 | 2.958 | 9 | v | 2.72 | run | 0.665 | single | trunk | 0.384 | pelvis height: running bounce | +1.05 / -1.01 / +1.66 / +0.00 / +0.00 / +0.02 | none | 3.3e-12 |
| 150@4.5 | 3.142 | 3 | v | 2.14 | cut:brake | 0.911 | flight | trunk | 0.436 | pelvis height: pelvis spring lag | +0.10 / +1.95 / -0.74 / +0.07 / +0.00 / -0.23 | none | 3.3e-12 |
| 150@4.5 | 3.2 | 4 | v | 22.09 | cut:brake | 0.987 | flight | trunk | 0.446 | pelvis height: planned height (base) | +16.49 / +6.13 / -1.68 / +3.12 / +0.00 / -2.97 | touchdown | 5.9e-13 |
| 150@4.5 | 3.258 | 7 | v | 4.53 | cut:pre | 0.998 | single | trunk | 0.431 | pelvis height: running bounce | +0.89 / +0.38 / +1.43 / +1.32 / +0.00 / -0.48 | none | 3.6e-12 |
| 150@4.5 | 3.9 | 1 | v | 1.96 | cut:plant | 0.998 | double | trunk | 0.673 | pelvis height: pose and hold-the-centre term (one step apart) | +0.69 / +0.00 / +0.00 / +1.36 / +0.00 / -1.08 | none | 2.9e-13 |
| 150@4.5 | 3.967 | 13 | h | 3.55 | cut:plant | 0.998 | single | trunk | 0.428 | planned path (C.pos) |  | lift | 2.8e-12 |
| 150@4.5 | 4.092 | 2 | v | 1.93 | cut:plant | 0.998 | single | trunk | 0.554 | trunk pose on the pelvis (lean, twist and spine springs) | +0.84 / +0.00 / +0.00 / -0.43 / +0.00 / +0.52 | none | 1.5e-12 |
| 150@4.5 | 4.217 | 1 | h | 2.53 | cut:plant | 0.998 | single | trunk | 0.349 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 2.3e-13 |
| 150@4.5 | 4.242 | 1 | h | 2.19 | cut:exit | 0.532 | single | trunk | 0.442 | trunk pose on the pelvis (lean, twist and spine springs) |  | lift, reach-limit, touchdown | 7.6e-13 |
| 150@4.5 | 4.317 | 1 | h | 2.09 | cut:exit | 0.649 | single | trunk | 0.696 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 8.9e-13 |
| 150@4.5 | 4.867 | 1 | v | 2.17 | cut:exit | 0.39 | flight | shank L | 0.39 | swing path (foot planner) | -0.30 / -0.27 / +1.21 / +0.50 / +0.00 / +0.03 | none | 1.3e-12 |
| 150@4.5 | 4.908 | 3 | v | 4.05 | cut:exit | 0.446 | flight | trunk | 0.504 | pelvis height: pelvis spring lag | -66.09 / +67.63 / +0.83 / +1.42 / +0.00 / -0.73 | none | 1.4e-12 |
| 150@4.5 | 4.95 | 1 | h | 2.31 | run | 0.502 | single | thigh L | 0.391 | swing path (foot planner) |  | reach-limit, touchdown | 1.5e-13 |
| 150@4.5 | 5.042 | 19 | v | 8.48 | run | 0.625 | single | trunk | 0.445 | pelvis height: pelvis spring lag | -0.02 / +5.81 / +1.27 / +1.45 / +0.00 / -1.03 | reach-limit | 1.3e-12 |
| 150@4.5 | 5.417 | 5 | v | 2.63 | run | 0.131 | single | trunk | 0.387 | pelvis height: running bounce | +0.00 / +0.11 / +1.51 / +0.06 / -0.00 / -0.05 | none | 1.3e-12 |
| 180@4.5 | 2.583 | 12 | v | 2.61 | run | 0.155 | single | trunk | 0.385 | pelvis height: running bounce | +0.00 / +0.00 / +1.60 / +0.02 / -0.00 / -0.01 | none | 2.1e-12 |
| 180@4.5 | 2.825 | 1 | v | 1.9 | run | 0.484 | flight | trunk | 0.504 | pelvis height: pose and hold-the-centre term (one step apart) | +0.00 / -0.00 / +0.51 / +0.75 / -0.00 / -0.35 | touchdown | 1.8e-12 |
| 180@4.5 | 2.958 | 9 | v | 2.72 | run | 0.665 | single | trunk | 0.384 | pelvis height: running bounce | +1.08 / -1.04 / +1.66 / +0.00 / +0.00 / +0.02 | none | 2.9e-12 |
| 180@4.5 | 3.2 | 4 | v | 8.1 | cut:brake | 0.99 | flight | trunk | 0.44 | pelvis height: pelvis spring lag | +4.09 / +4.09 / -1.19 / +1.04 / +0.00 / -0.92 | touchdown | 6.2e-13 |
| 180@4.5 | 3.258 | 7 | v | 3.1 | cut:pre | 0.001 | single | trunk | 0.409 | pelvis height: running bounce | -0.03 / +0.27 / +1.59 / +0.51 / +0.00 / -0.24 | none | 3.8e-12 |
| 180@4.5 | 3.983 | 2 | v | 1.97 | cut:plant | 0.001 | double | trunk | 0.361 | pelvis height: planned height (base: the turn script's crouch) | +0.95 / +0.00 / +0.00 / +0.06 / -0.00 / -0.04 | reach-limit | 1.7e-12 |
| 180@4.5 | 4.075 | 4 | v | 1.98 | cut:plant | 0.001 | double | trunk | 0.436 | pelvis height: planned height (base: the turn script's crouch) | +0.99 / +0.00 / -0.00 / +0.37 / +0.00 / -0.37 | reach-limit | 1.8e-12 |
| 180@4.5 | 4.125 | 15 | h | 3.56 | cut:plant | 0.001 | double | trunk | 0.452 | planned path (C.pos) |  | lift, reach-limit | 2.9e-12 |
| 180@4.5 | 4.358 | 1 | h | 2.18 | cut:plant | 0.001 | single | trunk | 0.297 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 8.9e-13 |
| 180@4.5 | 4.458 | 1 | h | 2.19 | cut:exit | 0.647 | single | trunk | 0.683 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 1.0e-12 |
| 180@4.5 | 5.017 | 2 | h | 2.12 | cut:exit | 0.399 | flight | thigh L | 0.842 | swing path (foot planner) |  | none | 1.6e-12 |
| 180@4.5 | 5.033 | 1 | h | 3.03 | cut:exit | 0.421 | flight | trunk | 0.879 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 3.6e-13 |
| 180@4.5 | 5.05 | 2 | v | 3.31 | cut:exit | 0.444 | flight | trunk | 0.502 | pelvis height: pelvis spring lag | -104.86 / +106.54 / +0.28 / +0.81 / -0.00 / -0.45 | none | 2.3e-12 |
| 180@4.5 | 5.092 | 2 | h | 2.65 | run | 0.5 | single | thigh L | 0.45 | swing path (foot planner) |  | reach-limit, touchdown | 2.7e-13 |
| 180@4.5 | 5.192 | 20 | v | 11.85 | run | 0.634 | single | trunk | 0.442 | pelvis height: pelvis spring lag | -0.00 / +9.03 / +1.31 / +1.86 / -0.00 / -1.34 | reach-limit | 3.2e-12 |
| 180@4.5 | 5.558 | 6 | v | 2.64 | run | 0.127 | single | trunk | 0.389 | pelvis height: running bounce | +0.00 / +0.17 / +1.45 / +0.08 / +0.00 / -0.07 | none | 2.9e-12 |
| 45@6 | 2.567 | 13 | v | 3.01 | run | 0.657 | single | trunk | 0.355 | pelvis height: running bounce | -0.00 / -0.00 / +1.94 / -0.08 / -0.00 / +0.15 | reach-limit | 2.8e-12 |
| 45@6 | 2.892 | 13 | v | 3.03 | run | 0.139 | single | trunk | 0.372 | pelvis height: running bounce | +0.01 / -0.01 / +2.02 / -0.01 / +0.00 / +0.02 | reach-limit | 2.3e-12 |
| 45@6 | 3.125 | 5 | v | 13.02 | cut:brake | 0.482 | flight | trunk | 0.463 | pelvis height: pelvis spring lag | +4.34 / +8.98 / -1.48 / +2.49 / +0.00 / -2.31 | touchdown | 6.8e-13 |
| 45@6 | 3.175 | 10 | v | 3.05 | cut:pen | 0.494 | single | thigh L | 0.632 | swing path (foot planner) | -0.83 / +0.44 / +2.11 / -0.61 / +0.00 / +0.95 | none | 2.3e-12 |
| 45@6 | 3.308 | 2 | h | 2.93 | cut:plant | 0.494 | double | trunk | 0.387 | planned path (C.pos) |  | lift, reach-limit, touchdown | 6.3e-13 |
| 45@6 | 3.35 | 9 | v | 2.51 | cut:plant | 0.494 | single | thigh L | 0.29 | IK at the reach limit (drawn ankle pulled off the plant) | +1.09 / +0.00 / -0.01 / +1.08 / +0.00 / -0.66 | lift, reach-limit | 2.9e-12 |
| 45@6 | 3.583 | 1 | h | 2.43 | cut:exit | 0.675 | single | thigh L | 0.519 | swing path (foot planner) |  | reach-limit | 7.7e-13 |
| 45@6 | 3.608 | 2 | h | 3.35 | cut:exit | 0.715 | single | trunk | 0.596 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 1.5e-12 |
| 45@6 | 3.625 | 2 | h | 2.85 | cut:exit | 0.741 | single | trunk | 0.819 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit | 1.7e-13 |
| 45@6 | 3.825 | 2 | v | 2.05 | cut:exit | 0.042 | flight | trunk | 0.423 | pelvis height: running bounce | -0.09 / +0.00 / +1.23 / -0.08 / +0.00 / -0.01 | none | 2.3e-12 |
| 45@6 | 4.083 | 6 | v | 3.14 | cut:exit | 0.43 | single | trunk | 0.343 | pelvis height: running bounce | -0.01 / -0.00 / +2.03 / -0.04 / +0.00 / +0.16 | reach-limit | 3.7e-12 |
| 45@6 | 4.183 | 10 | v | 3.45 | cut:exit | 0.581 | single | trunk | 0.47 | pelvis height: pelvis spring lag | -2.19 / +2.74 / +1.79 / +0.79 / +0.00 / -0.68 | reach-limit | 3.9e-12 |
| 45@6 | 4.45 | 2 | v | 3.4 | run | 0.983 | flight | trunk | 0.559 | pelvis height: pose and hold-the-centre term (one step apart) | -0.00 / -0.04 / +1.65 / +1.96 / -0.00 / -1.17 | touchdown | 1.8e-12 |
| 45@6 | 4.558 | 12 | v | 3.05 | run | 0.146 | single | trunk | 0.361 | pelvis height: running bounce | -0.00 / -0.01 / +2.02 / -0.05 / -0.00 / +0.10 | reach-limit | 5.8e-12 |
| 60@6 | 2.567 | 13 | v | 3.01 | run | 0.657 | single | trunk | 0.355 | pelvis height: running bounce | -0.00 / -0.00 / +1.94 / -0.08 / -0.00 / +0.15 | reach-limit | 2.8e-12 |
| 60@6 | 2.892 | 13 | v | 3.03 | run | 0.139 | single | trunk | 0.372 | pelvis height: running bounce | +0.01 / -0.01 / +2.02 / -0.01 / +0.00 / +0.02 | reach-limit | 3.9e-12 |
| 60@6 | 3.125 | 4 | v | 17.16 | cut:brake | 0.482 | flight | trunk | 0.46 | pelvis height: pelvis spring lag | +0.51 / +17.18 / -1.69 / +3.10 / +0.00 / -2.93 | touchdown | 6.8e-13 |
| 60@6 | 3.225 | 10 | v | 3.23 | cut:pen | 0.494 | single | trunk | 0.717 | pelvis height: pose and hold-the-centre term (one step apart) | +0.61 / -0.02 / +1.03 / +2.67 / -0.00 / -2.07 | none | 2.7e-12 |
| 60@6 | 3.317 | 1 | h | 2.29 | cut:plant | 0.494 | double | trunk | 0.394 | planned path (C.pos) |  | lift, reach-limit | 9.7e-14 |
| 60@6 | 3.383 | 11 | v | 2.31 | cut:plant | 0.494 | single | arms | 0.484 | arm springs | +1.06 / -0.00 / +0.00 / -0.09 / -0.00 / +0.34 | lift, reach-limit | 2.7e-12 |
| 60@6 | 3.633 | 2 | h | 2.33 | cut:exit | 0.685 | single | thigh L | 0.711 | swing path (foot planner) |  | reach-limit | 1.5e-12 |
| 60@6 | 3.65 | 2 | h | 3.03 | cut:exit | 0.711 | single | trunk | 1.086 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 9.7e-13 |
| 60@6 | 3.675 | 1 | h | 2.76 | cut:exit | 0.748 | single | trunk | 0.743 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit | 4.1e-13 |
| 60@6 | 3.875 | 1 | v | 2.0 | cut:exit | 0.041 | flight | trunk | 0.454 | pelvis height: running bounce | -0.14 / -0.00 / +1.22 / +0.02 / -0.00 / -0.10 | none | 3.9e-13 |
| 60@6 | 4.15 | 8 | v | 3.0 | cut:exit | 0.447 | single | trunk | 0.363 | pelvis height: running bounce | -0.10 / +0.05 / +1.99 / +0.06 / -0.00 / -0.00 | reach-limit | 3.3e-12 |
| 60@6 | 4.217 | 2 | v | 2.69 | cut:exit | 0.545 | single | trunk | 0.515 | pelvis height: pelvis spring lag | -10.10 / +10.94 / +0.41 / +1.11 / -0.00 / -0.67 | none | 4.2e-12 |
| 60@6 | 4.3 | 8 | v | 3.1 | run | 0.669 | single | trunk | 0.409 | pelvis height: running bounce | +0.08 / +0.20 / +1.52 / +0.38 / +0.00 / -0.08 | reach-limit | 6.1e-12 |
| 60@6 | 4.517 | 2 | v | 3.01 | run | 0.991 | flight | trunk | 0.627 | pelvis height: pose and hold-the-centre term (one step apart) | -0.00 / -0.09 / +1.43 / +2.04 / -0.00 / -1.36 | touchdown | 1.4e-12 |
| 60@6 | 4.625 | 13 | v | 3.0 | run | 0.152 | single | trunk | 0.364 | pelvis height: running bounce | -0.00 / -0.01 / +1.99 / -0.08 / -0.00 / +0.10 | reach-limit | 7.5e-12 |
| 90@6 | 2.567 | 13 | v | 3.01 | run | 0.657 | single | trunk | 0.355 | pelvis height: running bounce | -0.00 / -0.00 / +1.94 / -0.08 / -0.00 / +0.15 | reach-limit | 2.8e-12 |
| 90@6 | 2.892 | 13 | v | 3.03 | run | 0.139 | single | trunk | 0.372 | pelvis height: running bounce | +0.01 / -0.01 / +2.02 / -0.01 / +0.00 / +0.02 | reach-limit | 4.8e-12 |
| 90@6 | 3.117 | 1 | v | 2.0 | cut:brake | 0.47 | flight | trunk | 0.768 | pelvis height: pelvis spring lag | -0.18 / +1.51 / -0.67 / +1.43 / +0.00 / -1.09 | touchdown | 1.1e-12 |
| 90@6 | 3.192 | 13 | v | 3.85 | cut:brake | 0.576 | single | trunk | 0.417 | pelvis height: pelvis spring lag | -10.22 / +11.91 / +1.23 / +0.18 / +0.00 / -0.24 | none | 2.9e-12 |
| 90@6 | 3.467 | 4 | v | 16.85 | cut:brake | 0.95 | flight | trunk | 0.445 | pelvis height: planned height (base) | +18.46 / -0.10 / -2.69 / +2.41 / +0.00 / -2.23 | touchdown | 2.5e-12 |
| 90@6 | 3.525 | 8 | v | 4.36 | cut:pre | 0.961 | single | trunk | 0.445 | pelvis height: running bounce | +1.07 / -0.02 / +1.63 / +1.24 / +0.00 / -0.57 | none | 2.9e-12 |
| 90@6 | 3.933 | 2 | h | 2.84 | cut:plant | 0.961 | double | trunk | 0.414 | planned path (C.pos) |  | lift | 6.6e-13 |
| 90@6 | 4.075 | 16 | h | 2.26 | cut:plant | 0.961 | single | trunk | 0.491 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 2.7e-12 |
| 90@6 | 4.125 | 1 | v | 1.95 | cut:plant | 0.961 | single | trunk | 1.005 | pelvis height: planned height (base: the turn script's crouch) | +0.82 / -0.00 / +0.00 / +0.72 / +0.00 / -0.58 | reach-limit | 1.1e-12 |
| 90@6 | 4.2 | 3 | h | 3.1 | cut:plant | 0.961 | single | trunk | 0.448 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 1.2e-12 |
| 90@6 | 4.225 | 1 | h | 2.13 | cut:exit | 0.532 | single | shank L | 0.424 | foot lift (this leg) |  | lift, reach-limit, touchdown | 2.6e-13 |
| 90@6 | 4.292 | 1 | h | 1.96 | cut:exit | 0.639 | single | trunk | 0.67 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 1.3e-12 |
| 90@6 | 4.525 | 1 | h | 2.21 | cut:exit | 0.977 | flight | trunk | 0.823 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 1.2e-12 |
| 90@6 | 4.567 | 1 | v | 2.05 | cut:exit | 0.037 | flight | trunk | 0.605 | pelvis height: pose and hold-the-centre term (one step apart) | -0.32 / -0.00 / +1.02 / +1.07 / -0.00 / -0.73 | none | 9.2e-13 |
| 90@6 | 4.75 | 5 | v | 2.51 | cut:exit | 0.302 | flight | trunk | 0.356 | pelvis height: running bounce | -0.23 / -0.00 / +1.42 / +0.07 / -0.00 / +0.25 | lift, reach-limit | 4.4e-12 |
| 90@6 | 4.9 | 5 | v | 4.25 | cut:exit | 0.519 | single | trunk | 0.43 | pelvis height: pelvis spring lag | -26.90 / +28.26 / +1.79 / +0.51 / +0.00 / -0.41 | reach-limit | 4.0e-12 |
| 90@6 | 5.142 | 4 | v | 3.97 | run | 0.869 | flight | trunk | 0.424 | pelvis height: running bounce | +0.00 / +0.03 / +2.36 / +0.83 / +0.00 / -0.23 | none | 2.7e-12 |
| 90@6 | 5.267 | 1 | v | 1.93 | run | 0.051 | single | trunk | 0.554 | pelvis height: pose and hold-the-centre term (one step apart) | -0.00 / -0.11 / +0.68 / +0.92 / -0.00 / -0.56 | none | 1.8e-12 |
| 90@6 | 5.317 | 10 | v | 2.87 | run | 0.124 | single | trunk | 0.289 | pelvis height: running bounce | -0.00 / -0.00 / +1.82 / -0.33 / +0.00 / +0.38 | reach-limit | 3.3e-12 |
| 120@6 | 2.567 | 13 | v | 3.01 | run | 0.657 | single | trunk | 0.355 | pelvis height: running bounce | -0.00 / -0.00 / +1.94 / -0.08 / -0.00 / +0.15 | reach-limit | 2.8e-12 |
| 120@6 | 2.892 | 13 | v | 3.03 | run | 0.139 | single | trunk | 0.372 | pelvis height: running bounce | +0.01 / -0.01 / +2.02 / -0.01 / +0.00 / +0.02 | reach-limit | 2.6e-12 |
| 120@6 | 3.117 | 1 | v | 2.03 | cut:brake | 0.47 | flight | trunk | 0.761 | pelvis height: pelvis spring lag | -0.21 / +1.57 / -0.67 / +1.44 / +0.00 / -1.10 | touchdown | 1.4e-12 |
| 120@6 | 3.167 | 14 | v | 3.59 | cut:brake | 0.541 | single | trunk | 0.461 | pelvis height: pelvis spring lag | +0.02 / +1.67 / +0.71 / +0.71 / -0.00 / -0.52 | none | 2.0e-12 |
| 120@6 | 3.467 | 4 | v | 17.0 | cut:brake | 0.95 | flight | trunk | 0.445 | pelvis height: planned height (base) | +18.47 / +0.04 / -2.69 / +2.43 / +0.00 / -2.25 | touchdown | 3.1e-12 |
| 120@6 | 3.525 | 8 | v | 4.35 | cut:pre | 0.961 | single | trunk | 0.444 | pelvis height: running bounce | +1.05 / -0.01 / +1.64 / +1.24 / +0.00 / -0.56 | none | 3.2e-12 |
| 120@6 | 4.083 | 2 | v | 2.13 | cut:plant | 0.961 | double | trunk | 0.617 | pelvis height: pose and hold-the-centre term (one step apart) | +0.73 / +0.00 / -0.00 / +1.64 / +0.00 / -1.24 | lift | 3.0e-13 |
| 120@6 | 4.117 | 3 | v | 2.05 | cut:plant | 0.961 | single | arms | 0.322 | arm springs | +1.00 / -0.00 / -0.00 / +0.60 / +0.00 / -0.55 | lift | 1.1e-12 |
| 120@6 | 4.167 | 7 | h | 2.93 | cut:plant | 0.961 | single | trunk | 0.411 | planned path (C.pos) |  | none | 2.7e-12 |
| 120@6 | 4.25 | 4 | v | 2.17 | cut:plant | 0.961 | single | thigh L | 0.563 | IK following the hips (foot planted) | +1.03 / -0.00 / -0.00 / -0.75 / +0.00 / +0.88 | reach-limit | 1.2e-12 |
| 120@6 | 4.342 | 1 | h | 2.3 | cut:plant | 0.961 | single | trunk | 0.401 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 1.2e-13 |
| 120@6 | 4.367 | 1 | h | 2.08 | cut:exit | 0.532 | single | trunk | 0.346 | trunk pose on the pelvis (lean, twist and spine springs) |  | lift, reach-limit, touchdown | 7.7e-13 |
| 120@6 | 4.958 | 7 | v | 2.56 | cut:exit | 0.397 | flight | trunk | 0.614 | pelvis height: running bounce | -0.34 / -0.02 / +1.46 / +1.41 / +0.00 / -0.95 | none | 4.6e-12 |
| 120@6 | 5.158 | 14 | v | 5.52 | run | 0.687 | single | trunk | 0.413 | pelvis height: pelvis spring lag | -0.03 / +3.24 / +1.29 / -0.17 / -0.00 / +0.19 | lift, reach-limit | 1.7e-12 |
| 120@6 | 5.483 | 12 | v | 2.96 | run | 0.159 | single | trunk | 0.348 | pelvis height: running bounce | -0.00 / +0.05 / +1.81 / -0.10 / +0.00 / +0.20 | reach-limit | 2.5e-12 |
| 135@6 | 2.567 | 13 | v | 3.01 | run | 0.657 | single | trunk | 0.355 | pelvis height: running bounce | -0.00 / -0.00 / +1.94 / -0.08 / -0.00 / +0.15 | reach-limit | 2.8e-12 |
| 135@6 | 2.892 | 13 | v | 3.03 | run | 0.139 | single | trunk | 0.372 | pelvis height: running bounce | +0.01 / -0.01 / +2.02 / -0.01 / +0.00 / +0.02 | reach-limit | 3.2e-12 |
| 135@6 | 3.117 | 1 | v | 2.05 | cut:brake | 0.47 | flight | trunk | 0.758 | pelvis height: pelvis spring lag | -0.22 / +1.59 / -0.67 / +1.45 / +0.00 / -1.10 | touchdown | 2.2e-12 |
| 135@6 | 3.167 | 17 | v | 3.63 | cut:brake | 0.541 | single | trunk | 0.46 | pelvis height: pelvis spring lag | -0.00 / +1.72 / +0.71 / +0.71 / -0.00 / -0.52 | none | 4.2e-12 |
| 135@6 | 3.467 | 4 | v | 16.98 | cut:brake | 0.95 | flight | trunk | 0.445 | pelvis height: planned height (base) | +18.48 / +0.02 / -2.69 / +2.43 / +0.00 / -2.25 | touchdown | 1.3e-12 |
| 135@6 | 3.525 | 8 | v | 4.33 | cut:pre | 0.961 | single | trunk | 0.443 | pelvis height: running bounce | +1.04 / -0.03 / +1.64 / +1.22 / +0.00 / -0.55 | none | 3.2e-12 |
| 135@6 | 4.15 | 2 | v | 1.95 | cut:plant | 0.961 | double | trunk | 0.341 | pelvis height: planned height (base: the turn script's crouch) | +0.86 / +0.00 / -0.00 / +0.56 / -0.00 / -0.47 | lift | 1.3e-12 |
| 135@6 | 4.2 | 10 | h | 3.21 | cut:plant | 0.961 | single | trunk | 0.425 | planned path (C.pos) |  | lift | 1.4e-12 |
| 135@6 | 4.308 | 3 | v | 2.08 | cut:plant | 0.961 | single | thigh L | 0.575 | IK following the hips (foot planted) | +0.95 / -0.00 / -0.00 / -0.66 / +0.00 / +0.79 | reach-limit | 2.5e-12 |
| 135@6 | 4.417 | 1 | h | 2.19 | cut:plant | 0.961 | single | trunk | 0.348 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 2.5e-12 |
| 135@6 | 4.517 | 1 | h | 1.96 | cut:exit | 0.65 | single | trunk | 0.829 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 3.4e-13 |
| 135@6 | 5.033 | 4 | v | 2.9 | cut:exit | 0.397 | flight | trunk | 0.621 | pelvis height: pose and hold-the-centre term (one step apart) | -0.43 / -0.02 / +1.47 / +2.05 / -0.00 / -1.16 | none | 1.5e-12 |
| 135@6 | 5.067 | 2 | v | 1.93 | cut:exit | 0.445 | flight | trunk | 0.373 | pelvis height: running bounce | -0.22 / -0.21 / +1.61 / -0.38 / +0.00 / +0.12 | none | 2.0e-12 |
| 135@6 | 5.233 | 15 | v | 6.82 | run | 0.686 | single | trunk | 0.42 | pelvis height: pelvis spring lag | -0.04 / +4.31 / +1.50 / +0.07 / -0.00 / -0.02 | lift, reach-limit | 2.5e-12 |
| 135@6 | 5.558 | 11 | v | 2.98 | run | 0.157 | single | trunk | 0.355 | pelvis height: running bounce | +0.00 / +0.06 / +1.83 / -0.07 / +0.00 / +0.16 | reach-limit | 5.4e-12 |
| 150@6 | 2.567 | 13 | v | 3.01 | run | 0.657 | single | trunk | 0.355 | pelvis height: running bounce | -0.00 / -0.00 / +1.94 / -0.08 / -0.00 / +0.15 | reach-limit | 2.8e-12 |
| 150@6 | 2.892 | 13 | v | 3.03 | run | 0.139 | single | trunk | 0.372 | pelvis height: running bounce | +0.01 / -0.01 / +2.02 / -0.01 / +0.00 / +0.02 | reach-limit | 1.6e-12 |
| 150@6 | 3.117 | 1 | v | 2.06 | cut:brake | 0.47 | flight | trunk | 0.755 | pelvis height: pelvis spring lag | -0.23 / +1.61 / -0.67 / +1.45 / +0.00 / -1.11 | touchdown | 6.8e-13 |
| 150@6 | 3.167 | 10 | v | 3.67 | cut:brake | 0.541 | single | trunk | 0.459 | pelvis height: pelvis spring lag | +0.00 / +1.76 / +0.71 / +0.71 / -0.00 / -0.52 | none | 1.5e-12 |
| 150@6 | 3.275 | 5 | v | 20.45 | cut:brake | 0.692 | single | trunk | 0.456 | pelvis height: planned height (base) | +17.33 / +0.71 / +1.61 / +2.70 / -0.00 / -2.90 | none | 1.2e-13 |
| 150@6 | 3.317 | 2 | h | 3.1 | cut:pen | 0.704 | single | trunk | 0.677 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 2.8e-13 |
| 150@6 | 3.4 | 6 | v | 3.7 | cut:pen | 0.704 | single | trunk | 0.445 | pelvis height: planned height (base: the turn script's crouch) | +3.36 / +0.00 / -0.60 / +0.28 / -0.00 / -0.34 | reach-limit | 3.2e-12 |
| 150@6 | 3.717 | 1 | v | 1.91 | cut:plant | 0.704 | double | trunk | 0.434 | pelvis height: planned height (base: the turn script's crouch) | +0.93 / -0.00 / -0.00 / +0.14 / +0.00 / -0.15 | reach-limit | 8.0e-13 |
| 150@6 | 3.808 | 6 | v | 2.03 | cut:plant | 0.704 | double | trunk | 0.345 | pelvis height: planned height (base: the turn script's crouch) | +1.00 / +0.00 / -0.00 / +0.27 / -0.00 / -0.23 | reach-limit | 2.4e-12 |
| 150@6 | 3.975 | 15 | h | 2.58 | cut:plant | 0.704 | single | trunk | 0.542 | planned path (C.pos) |  | lift, reach-limit | 3.1e-12 |
| 150@6 | 4.008 | 1 | v | 1.97 | cut:plant | 0.704 | single | trunk | 1.05 | pelvis height: pose and hold-the-centre term (one step apart) | +0.31 / -0.00 / -0.00 / +2.00 / +0.00 / -1.34 | reach-limit | 3.1e-12 |
| 150@6 | 4.142 | 1 | h | 2.15 | cut:exit | 0.649 | single | trunk | 0.927 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 1.5e-12 |
| 150@6 | 4.65 | 2 | v | 2.23 | cut:exit | 0.386 | flight | shank L | 0.225 | swing path (foot planner) | -0.57 / -0.05 / +1.42 / -0.06 / +0.00 / +0.49 | none | 2.6e-12 |
| 150@6 | 4.683 | 3 | v | 2.5 | cut:exit | 0.434 | flight | trunk | 0.548 | pelvis height: running bounce | -1.20 / +0.65 / +1.46 / +1.10 / -0.00 / -0.50 | none | 2.2e-12 |
| 150@6 | 4.775 | 1 | h | 1.94 | run | 0.566 | single | thigh L | 0.396 | swing path (foot planner) |  | reach-limit | 1.8e-13 |
| 150@6 | 4.867 | 17 | v | 7.95 | run | 0.699 | single | trunk | 0.42 | pelvis height: pelvis spring lag | -0.02 / +5.83 / +1.18 / -0.19 / -0.00 / +0.16 | lift, reach-limit | 3.3e-12 |
| 150@6 | 5.183 | 11 | v | 2.96 | run | 0.157 | single | trunk | 0.359 | pelvis height: running bounce | +0.00 / +0.08 / +1.80 / -0.06 / +0.00 / +0.14 | reach-limit | 3.3e-12 |
| 180@6 | 2.567 | 13 | v | 3.01 | run | 0.657 | single | trunk | 0.355 | pelvis height: running bounce | -0.00 / -0.00 / +1.94 / -0.08 / -0.00 / +0.15 | reach-limit | 2.8e-12 |
| 180@6 | 2.892 | 13 | v | 3.03 | run | 0.139 | single | trunk | 0.372 | pelvis height: running bounce | +0.01 / -0.01 / +2.02 / -0.01 / +0.00 / +0.02 | reach-limit | 3.2e-12 |
| 180@6 | 3.117 | 1 | v | 2.09 | cut:brake | 0.47 | flight | trunk | 0.744 | pelvis height: pelvis spring lag | -0.24 / +1.66 / -0.67 / +1.45 / +0.00 / -1.11 | touchdown | 3.6e-13 |
| 180@6 | 3.167 | 16 | v | 3.74 | cut:brake | 0.541 | single | trunk | 0.458 | pelvis height: pelvis spring lag | +0.00 / +1.84 / +0.71 / +0.71 / -0.00 / -0.52 | none | 3.0e-12 |
| 180@6 | 3.342 | 5 | v | 17.88 | cut:brake | 0.783 | single | trunk | 0.419 | pelvis height: planned height (base) | +17.84 / -1.27 / -0.09 / +1.51 / -0.00 / -1.12 | reach-limit | 2.7e-12 |
| 180@6 | 3.375 | 2 | h | 2.64 | cut:pre | 0.794 | single | trunk | 1.006 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 6.6e-14 |
| 180@6 | 3.575 | 2 | v | 2.29 | cut:pen | 0.794 | single | thigh R | 0.307 | swing path (foot planner) | +0.72 / -0.00 / +0.00 / +0.01 / -0.00 / +0.56 | none | 1.1e-12 |
| 180@6 | 3.608 | 2 | v | 2.06 | cut:pen | 0.794 | single | thigh R | 1.015 | swing path (foot planner) | +0.83 / +0.00 / -0.00 / -1.41 / +0.00 / +1.63 | none | 1.6e-12 |
| 180@6 | 3.992 | 4 | v | 2.04 | cut:plant | 0.794 | double | trunk | 0.458 | pelvis height: planned height (base: the turn script's crouch) | +1.07 / -0.00 / -0.00 / +0.22 / -0.00 / -0.25 | reach-limit | 1.8e-12 |
| 180@6 | 4.108 | 10 | h | 2.82 | cut:plant | 0.794 | double | trunk | 0.472 | planned path (C.pos) |  | reach-limit | 3.0e-12 |
| 180@6 | 4.175 | 5 | v | 2.14 | cut:plant | 0.794 | single | trunk | 0.608 | pelvis height: planned height (base: the turn script's crouch) | +1.04 / -0.00 / -0.00 / +0.40 / +0.00 / -0.30 | lift, reach-limit | 2.8e-12 |
| 180@6 | 4.217 | 4 | v | 2.16 | cut:plant | 0.794 | single | thigh R | 0.505 | IK at the reach limit (drawn ankle pulled off the plant) | +0.84 / +0.00 / +0.00 / -0.07 / -0.00 / +0.39 | reach-limit | 2.0e-12 |
| 180@6 | 4.275 | 2 | v | 1.93 | cut:plant | 0.794 | single | trunk | 1.342 | pelvis height: pose and hold-the-centre term (one step apart) | +0.47 / +0.00 / +0.00 / +2.25 / -0.00 / -1.78 | reach-limit | 8.0e-13 |
| 180@6 | 4.342 | 3 | h | 4.29 | cut:plant | 0.794 | single | trunk | 0.37 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 6.1e-13 |
| 180@6 | 4.367 | 2 | h | 3.8 | cut:exit | 0.032 | single | trunk | 0.532 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 8.8e-13 |
| 180@6 | 4.442 | 1 | h | 2.08 | cut:exit | 0.148 | single | trunk | 0.734 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 1.8e-12 |
| 180@6 | 4.692 | 1 | h | 2.63 | cut:exit | 0.516 | flight | trunk | 0.466 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 3.1e-13 |
| 180@6 | 4.708 | 1 | h | 1.98 | cut:exit | 0.54 | flight | trunk | 0.995 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 6.0e-13 |
| 180@6 | 4.917 | 2 | h | 2.28 | cut:exit | 0.842 | flight | trunk | 0.595 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit | 1.1e-12 |
| 180@6 | 5.042 | 2 | v | 3.95 | cut:exit | 0.023 | single | trunk | 0.656 | pelvis height: pelvis spring lag | -159.57 / +160.74 / +1.11 / +0.79 / -0.00 / -0.12 | reach-limit | 1.3e-12 |
| 180@6 | 5.075 | 2 | h | 2.6 | run | 0.071 | single | thigh L | 0.399 | IK at the reach limit (drawn ankle pulled off the plant) |  | reach-limit | 7.0e-14 |
| 180@6 | 5.158 | 19 | v | 9.3 | run | 0.191 | single | trunk | 0.392 | pelvis height: pelvis spring lag | -0.08 / +8.97 / -0.49 / -0.30 / -0.00 / +0.20 | lift, reach-limit | 1.8e-12 |
| 180@6 | 5.317 | 1 | v | 2.42 | run | 0.419 | flight | trunk | 0.554 | pelvis height: running bounce | +0.00 / -1.08 / +2.30 / +1.05 / +0.00 / -0.84 | none | 2.3e-12 |
| 180@6 | 5.483 | 11 | v | 2.95 | run | 0.66 | single | trunk | 0.367 | pelvis height: running bounce | +0.00 / +0.13 / +1.77 / -0.05 / +0.00 / +0.11 | reach-limit | 4.9e-12 |
| rec:sharp-turns-arc | 0.85 | 1 | h | 1.9 | run | 0 | single | trunk | 0.432 | planned path (C.pos) |  | lift, reach-limit | 6.3e-14 |
| rec:sharp-turns-arc | 0.875 | 2 | v | 2.21 | run | 0.678 | flight | trunk | 0.547 | pelvis height: running bounce | -0.02 / +0.02 / +1.27 / +0.44 / +0.00 / -0.50 | lift, reach-limit | 4.3e-14 |
| rec:sharp-turns-arc | 1.508 | 10 | v | 3.4 | run | 0.395 | flight | trunk | 0.499 | pelvis height: pose and hold-the-centre term (one step apart) | -0.00 / +0.00 / +1.38 / +1.58 / -0.00 / -0.56 | lift | 6.5e-13 |
| rec:sharp-turns-arc | 1.767 | 12 | v | 3.1 | run | 0.826 | flight | trunk | 0.331 | pelvis height: running bounce | +0.03 / -0.04 / +1.48 / -0.19 / -0.00 / +0.82 | lift | 6.0e-13 |
| rec:sharp-turns-arc | 1.967 | 13 | v | 3.07 | run | 0.154 | single | trunk | 0.339 | pelvis height: running bounce | +0.01 / +0.01 / +1.99 / -0.16 / -0.00 / +0.23 | reach-limit | 7.5e-13 |
| rec:sharp-turns-arc | 2.283 | 12 | v | 4.83 | run | 0.632 | single | trunk | 0.397 | pelvis height: pelvis spring lag | -29.84 / +31.85 / +1.67 / +0.27 / +0.00 / -0.12 | reach-limit | 9.5e-13 |
| rec:sharp-turns-arc | 2.667 | 23 | v | 3.5 | run | 0.151 | single | trunk | 0.304 | pelvis height: pelvis spring lag | -16.55 / +18.20 / +1.02 / -0.67 / -0.00 / +0.49 | reach-limit | 1.2e-12 |
| rec:sharp-turns-arc | 2.875 | 4 | v | 3.36 | run | 0.42 | flight | trunk | 0.566 | pelvis height: running bounce | -0.55 / +1.08 / +1.75 / +1.26 / +0.00 / -1.17 | reach-limit, touchdown | 5.7e-13 |
| rec:sharp-turns-arc | 2.95 | 3 | v | 2.57 | run | 0.514 | single | trunk | 0.385 | pelvis height: pelvis spring lag | -9.98 / +11.36 / +0.07 / +0.08 / -0.00 / +0.05 | reach-limit | 4.5e-13 |
| rec:sharp-turns-arc | 2.992 | 2 | v | 1.93 | run | 0.567 | single | trunk | 0.716 | pelvis height: pelvis spring lag | -16.46 / +16.70 / +0.69 / +0.71 / +0.00 / -0.71 | none | 4.0e-13 |
| rec:sharp-turns-arc | 3.075 | 3 | v | 4.26 | run | 0.67 | single | trunk | 0.504 | pelvis height: running bounce | +0.03 / -0.07 / +2.58 / +1.62 / -0.00 / -0.89 | touchdown | 4.9e-13 |
| rec:sharp-turns-arc | 3.183 | 2 | h | 3.81 | run | 0.803 | double | shank L | 0.709 | foot lift (this leg) |  | catch:past-lift-point, reach-limit | 2.1e-13 |
| rec:sharp-turns-arc | 3.225 | 7 | h | 11.89 | run | 0.852 | flight | trunk | 0.9 | pelvis placement (comOff: the drawn centre put back on the plan) |  | catch:overstretch, catch:past-lift-point, reach-limit | 7.5e-13 |
| rec:sharp-turns-arc | 3.267 | 2 | h | 3.32 | run | 0.901 | flight | thigh L | 0.512 | swing path (foot planner) |  | none | 3.0e-13 |
| rec:sharp-turns-arc | 3.333 | 4 | v | 3.62 | run | 0.977 | flight | thigh R | 0.326 | swing path (foot planner) | +0.77 / -1.19 / +1.42 / +0.35 / +0.00 / +1.26 | reach-limit, touchdown | 1.2e-12 |
| rec:sharp-turns-arc | 3.483 | 4 | v | 4.21 | run | 0.144 | single | trunk | 0.362 | pelvis height: leg-reach cap | -0.44 / +0.75 / +0.36 / -0.06 / +2.28 / +0.32 | reach-limit | 4.6e-13 |
| rec:sharp-turns-arc | 3.567 | 10 | v | 4.19 | run | 0.236 | double | trunk | 0.437 | pelvis height: leg-reach cap | -0.27 / -0.26 / -0.73 / +0.31 / +4.54 / -0.39 | catch:past-lift-point, reach-limit | 1.4e-12 |
| rec:sharp-turns-arc | 3.633 | 1 | h | 3.16 | run | 0.313 | single | trunk | 0.524 | pelvis placement (comOff: the drawn centre put back on the plan) |  | catch:past-lift-point | 2.6e-13 |
| rec:sharp-turns-arc | 3.658 | 2 | h | 2.88 | run | 0.344 | single | trunk | 0.857 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 4.5e-13 |
| rec:sharp-turns-arc | 3.7 | 4 | v | 11.6 | run | 0.397 | single | trunk | 0.418 | pelvis height: leg-reach cap | -0.10 / -0.09 / +1.20 / +1.21 / +9.09 / -0.70 | reach-limit | 2.5e-13 |
| rec:sharp-turns-arc | 3.75 | 5 | v | 3.96 | run | 0.463 | flight | trunk | 0.514 | pelvis height: running bounce | -0.06 / +0.01 / +1.76 / +1.62 / +0.63 / -1.01 | lift, reach-limit, touchdown | 7.4e-13 |
| rec:sharp-turns-arc | 3.892 | 6 | v | 3.61 | run | 0.671 | single | trunk | 0.429 | pelvis height: running bounce | +0.24 / -0.32 / +2.65 / +0.29 / +0.00 / -0.26 | none | 2.1e-12 |
| rec:sharp-turns-arc | 3.983 | 2 | v | 2.56 | run | 0.801 | single | trunk | 0.386 | pelvis height: running bounce | -0.28 / +0.19 / +1.52 / -0.18 / +0.00 / +0.31 | none | 1.1e-12 |
| rec:sharp-turns-arc | 4.267 | 14 | v | 4.59 | run | 0.172 | single | trunk | 0.311 | pelvis height: pelvis spring lag | -13.76 / +16.50 / +1.21 / -1.16 / -0.00 / +0.80 | none | 1.0e-12 |
| rec:sharp-turns-arc | 4.6 | 12 | v | 2.44 | run | 0.606 | single | trunk | 0.463 | pelvis height: running bounce | -0.01 / -0.09 / +1.46 / +0.31 / +0.00 / -0.21 | reach-limit | 7.9e-13 |
| rec:sharp-turns-arc | 4.842 | 3 | v | 2.88 | run | 0.943 | flight | trunk | 0.344 | pelvis height: running bounce | -0.07 / -0.04 / +1.97 / +0.04 / -0.00 / -0.02 | none | 2.4e-13 |
| rec:sharp-turns-arc | 5.025 | 15 | v | 3.92 | cut:brake | 0.189 | single | trunk | 0.244 | pelvis height: pelvis spring lag | -4.84 / +6.66 / +1.06 / -1.14 / -0.00 / +1.18 | none | 7.5e-13 |
| rec:sharp-turns-arc | 5.225 | 5 | v | 15.75 | cut:brake | 0.444 | flight | trunk | 0.404 | pelvis height: planned height (base) | +18.16 / -1.00 / -2.60 / +0.91 / +0.00 / -0.72 | touchdown | 2.8e-13 |
| rec:sharp-turns-arc | 5.258 | 1 | h | 2.79 | cut:pre | 0.454 | single | trunk | 0.888 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 3.6e-14 |
| rec:sharp-turns-arc | 5.275 | 3 | v | 3.32 | cut:pre | 0.454 | single | trunk | 0.458 | pelvis height: pose and hold-the-centre term (one step apart) | +0.80 / +0.01 / +0.70 / +1.38 / -0.00 / -0.57 | none | 9.6e-13 |
| rec:sharp-turns-arc | 5.783 | 7 | h | 3.65 | cut:plant | 0.454 | single | trunk | 0.382 | planned path (C.pos) |  | lift, reach-limit | 6.0e-13 |
| rec:sharp-turns-arc | 5.883 | 3 | h | 2.86 | cut:plant | 0.454 | single | trunk | 0.53 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 3.9e-13 |
| rec:sharp-turns-arc | 5.908 | 2 | h | 2.45 | cut:exit | 0.035 | single | trunk | 0.35 | trunk pose on the pelvis (lean, twist and spine springs) |  | lift, reach-limit, touchdown | 3.3e-13 |
| rec:sharp-turns-arc | 6.375 | 3 | v | 2.38 | cut:exit | 0.847 | flight | thigh R | 0.296 | swing path (foot planner) | -0.10 / -0.00 / +1.15 / -0.63 / +0.00 / +0.97 | lift, reach-limit | 9.3e-13 |
| rec:sharp-turns-arc | 6.408 | 2 | v | 2.16 | cut:exit | 0.902 | flight | trunk | 0.831 | pelvis height: pose and hold-the-centre term (one step apart) | -0.09 / +0.00 / +0.89 / +1.67 / +0.00 / -1.30 | none | 1.3e-12 |
| rec:sharp-turns-arc | 6.517 | 2 | v | 2.75 | cut:exit | 0.08 | single | thigh R | 0.315 | swing path (foot planner) | +0.77 / +0.05 / +0.96 / -0.27 / -0.00 / +0.24 | reach-limit | 8.2e-13 |
| rec:sharp-turns-arc | 6.567 | 5 | v | 21.79 | cut:exit | 0.155 | single | trunk | 0.408 | pelvis height: planned height (base: the turn script's crouch) | +13.87 / +1.74 / +3.76 / +2.37 / -0.00 / -0.94 | reach-limit | 3.5e-13 |
| rec:sharp-turns-arc | 6.758 | 5 | v | 19.0 | cut:brake | 0.418 | flight | trunk | 0.441 | pelvis height: planned height (base) | +17.20 / +4.34 / -3.61 / +2.95 / -0.00 / -2.87 | touchdown | 2.6e-13 |
| rec:sharp-turns-arc | 6.792 | 1 | h | 2.09 | cut:pre | 0.429 | single | trunk | 0.909 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 5.2e-14 |
| rec:sharp-turns-arc | 6.817 | 8 | v | 4.5 | cut:pre | 0.429 | single | trunk | 0.478 | pelvis height: running bounce | +0.97 / +0.09 / +1.82 / +1.37 / -0.00 / -0.75 | none | 2.1e-12 |
| rec:sharp-turns-arc | 7.308 | 10 | v | 2.54 | cut:plant | 0.429 | double | trunk | 0.548 | pelvis height: pose and hold-the-centre term (one step apart) | +1.07 / +0.00 / +0.00 / +1.76 / +0.00 / -1.29 | lift | 8.2e-13 |
| rec:sharp-turns-arc | 7.417 | 3 | h | 2.16 | cut:plant | 0.429 | single | trunk | 0.481 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 3.7e-13 |
| rec:sharp-turns-arc | 7.5 | 1 | h | 1.97 | cut:plant | 0.429 | single | trunk | 0.474 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 2.0e-13 |
| rec:sharp-turns-arc | 8.042 | 5 | v | 2.55 | cut:exit | 0.907 | flight | trunk | 0.539 | pelvis height: running bounce | -0.24 / -0.00 / +1.40 / +1.07 / +0.00 / -0.68 | none | 1.2e-12 |
| rec:sharp-turns-arc | 8.2 | 9 | v | 3.92 | cut:exit | 0.166 | single | trunk | 0.384 | pelvis height: pelvis spring lag | -28.01 / +29.39 / +1.57 / +0.13 / -0.00 / -0.17 | reach-limit | 8.8e-13 |
| rec:sharp-turns-arc | 8.3 | 3 | v | 3.22 | run | 0.326 | flight | trunk | 0.628 | pelvis height: pelvis spring lag | -10.59 / +11.92 / +0.51 / +0.83 / -0.00 / -0.46 | none | 6.4e-13 |
| rec:sharp-turns-arc | 8.442 | 5 | v | 19.15 | cut:brake | 0.531 | single | trunk | 0.441 | pelvis height: planned height (base) | +16.27 / +0.82 / +1.08 / +2.41 / -0.00 / -2.44 | touchdown | 4.0e-13 |
| rec:sharp-turns-arc | 8.5 | 3 | v | 3.6 | cut:pre | 0.542 | single | trunk | 0.311 | pelvis height: running bounce | +0.86 / -0.30 / +1.56 / -0.01 / -0.00 / +0.49 | none | 5.1e-13 |
| rec:sharp-turns-arc | 8.633 | 2 | v | 2.23 | cut:pre | 0.542 | flight | trunk | 0.988 | pelvis height: pose and hold-the-centre term (one step apart) | -0.03 / +0.00 / +0.04 / +3.08 / +0.00 / -1.86 | lift | 2.7e-13 |
| rec:sharp-turns-arc | 8.958 | 1 | h | 1.95 | cut:plant | 0.542 | double | trunk | 0.454 | planned path (C.pos) |  | reach-limit | 2.0e-13 |
| rec:sharp-turns-arc | 9.0 | 10 | v | 2.32 | cut:plant | 0.542 | double | trunk | 0.4 | pelvis height: planned height (base: the turn script's crouch) | +1.28 / +0.00 / +0.00 / +0.25 / +0.00 / -0.21 | reach-limit | 3.3e-13 |
| rec:sharp-turns-arc | 9.1 | 2 | v | 2.04 | cut:plant | 0.542 | single | trunk | 0.316 | pelvis height: planned height (base: the turn script's crouch) | +0.93 / -0.00 / +0.00 / -0.26 / +0.00 / +0.36 | lift, reach-limit | 3.0e-13 |
| rec:sharp-turns-arc | 9.192 | 2 | h | 2.48 | cut:plant | 0.542 | single | trunk | 0.358 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 1.5e-13 |
| rec:sharp-turns-arc | 9.708 | 2 | v | 2.01 | cut:exit | 0.854 | flight | thigh R | 0.342 | swing path (foot planner) | -0.20 / +0.00 / +1.20 / -0.36 / +0.00 / +0.38 | none | 3.3e-13 |
| rec:sharp-turns-arc | 9.742 | 3 | v | 2.52 | cut:exit | 0.909 | flight | trunk | 0.624 | pelvis height: running bounce | -0.18 / -0.00 / +1.34 / +1.33 / -0.00 / -0.96 | none | 3.9e-13 |
| rec:sharp-turns-arc | 9.9 | 8 | v | 4.18 | cut:exit | 0.17 | single | trunk | 0.379 | pelvis height: pelvis spring lag | -19.61 / +21.12 / +1.68 / +0.10 / -0.00 / -0.12 | reach-limit | 3.6e-13 |
| rec:sharp-turns-arc | 10.067 | 2 | v | 2.32 | run | 0.438 | flight | trunk | 0.657 | pelvis height: pelvis spring lag | -5.83 / +6.29 / +0.82 / +1.11 / +0.00 / -1.07 | none | 6.8e-13 |
| rec:sharp-turns-arc | 10.267 | 16 | v | 3.24 | cut:brake | 0.723 | single | trunk | 0.463 | pelvis height: pelvis spring lag | -8.02 / +9.64 / +0.43 / +0.11 / -0.00 / +0.07 | none | 7.1e-13 |
| rec:sharp-turns-arc | 10.5 | 12 | v | 2.08 | cut:brake | 0.038 | single | trunk | 0.439 | pelvis height: running bounce | -0.01 / -0.11 / +1.13 / +0.37 / -0.00 / -0.30 | none | 1.4e-12 |
| rec:sharp-turns-arc | 10.825 | 5 | v | 18.68 | cut:brake | 0.447 | flight | trunk | 0.39 | pelvis height: planned height (base) | +18.49 / +0.48 / -0.27 / -0.99 / +0.00 / -0.03 | catch:overstretch, touchdown | 3.9e-13 |
| rec:sharp-turns-arc | 10.858 | 1 | h | 2.71 | cut:pre | 0.457 | single | trunk | 0.884 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 8.9e-14 |
| rec:sharp-turns-arc | 10.883 | 2 | v | 2.91 | cut:pre | 0.457 | single | trunk | 0.329 | pelvis height: planned height (base: the turn script's crouch) | +1.00 / +0.02 / +0.43 / +0.26 / +0.00 / +0.21 | none | 6.0e-13 |
| rec:sharp-turns-arc | 11.192 | 5 | v | 3.92 | cut:pen | 0.457 | single | trunk | 0.481 | pelvis height: leg-reach cap | -0.14 / +0.00 / -0.00 / +0.82 / +2.91 / -0.67 | reach-limit | 7.7e-13 |
| rec:sharp-turns-arc | 11.517 | 16 | v | 2.3 | cut:plant | 0.457 | single | trunk | 0.663 | pelvis height: planned height (base: the turn script's crouch) | +0.96 / -0.00 / +0.00 / -0.34 / +0.49 / +0.18 | lift, reach-limit | 1.0e-12 |
| rec:sharp-turns-arc | 11.542 | 3 | h | 2.46 | cut:plant | 0.457 | single | trunk | 0.416 | pelvis placement (comOff: the drawn centre put back on the plan) |  | reach-limit | 2.2e-13 |
| rec:sharp-turns-arc | 11.608 | 6 | v | 26.2 | cut:plant | 0.457 | single | trunk | 0.461 | pelvis height: leg-reach cap | +0.39 / -0.00 / +0.00 / +4.41 / +24.48 / -4.08 | reach-limit | 2.6e-13 |
| rec:sharp-turns-arc | 11.642 | 2 | h | 2.42 | cut:plant | 0.457 | single | trunk | 0.389 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 1.6e-13 |
| rec:sharp-turns-arc | 11.8 | 3 | v | 21.99 | cut:exit | 0.241 | single | trunk | 0.415 | pelvis height: planned height (base: the turn script's crouch) | +19.48 / +0.00 / +0.98 / +1.87 / +0.00 / -1.35 | reach-limit | 1.1e-13 |
| rec:sharp-turns-arc | 11.842 | 3 | v | 13.14 | cut:exit | 0.297 | single | trunk | 0.397 | pelvis height: planned height (base: the turn script's crouch) | +10.53 / -0.00 / +0.47 / +1.69 / +0.00 / -0.56 | lift, reach-limit | 9.3e-14 |
| rec:sharp-turns-arc | 12.067 | 4 | v | 16.4 | cut:exit | 0.586 | flight | trunk | 0.403 | pelvis height: planned height (base: the turn script's crouch) | +14.46 / -0.00 / +0.61 / +0.62 / -0.00 / -0.30 | none | 2.4e-13 |
| rec:sharp-turns-arc | 12.25 | 7 | v | 2.24 | cut:exit | 0.832 | single | trunk | 0.256 | pelvis height: running bounce | -0.33 / -0.01 / +1.48 / -0.32 / +0.00 / +0.41 | lift, reach-limit | 9.2e-13 |
| rec:sharp-turns-arc | 12.375 | 2 | h | 2.79 | run | 0.016 | flight | thigh L | 0.55 | foot plant (this leg) |  | reach-limit, touchdown | 7.3e-14 |
| rec:sharp-turns-arc | 12.5 | 18 | v | 5.48 | run | 0.18 | single | trunk | 0.427 | pelvis height: pelvis spring lag | +0.56 / +2.41 / +1.54 / +0.35 / +0.00 / -0.39 | reach-limit | 6.0e-13 |
| rec:sharp-turns-arc | 12.817 | 10 | v | 3.28 | run | 0.627 | single | trunk | 0.372 | pelvis height: running bounce | -0.04 / -0.03 / +2.27 / +0.07 / -0.00 / +0.00 | reach-limit | 5.3e-13 |
| rec:sharp-turns-arc | 12.858 | 2 | v | 2.03 | run | 0.69 | single | trunk | 0.324 | pelvis height: running bounce | -0.06 / +0.03 / +1.13 / -0.30 / +0.00 / +0.23 | reach-limit | 9.7e-13 |
| rec:sharp-turns-arc | 13.017 | 4 | v | 2.93 | run | 0.944 | flight | thigh L | 0.302 | swing path (foot planner) | -0.04 / +0.00 / +2.11 / -0.83 / +0.00 / +0.68 | none | 9.7e-13 |
| rec:sharp-turns-arc | 13.183 | 9 | v | 3.06 | run | 0.216 | single | trunk | 0.383 | pelvis height: running bounce | -0.20 / +0.18 / +2.11 / -0.33 / -0.00 / +0.29 | none | 8.8e-13 |
| rec:sharp-turns-arc | 13.233 | 3 | v | 2.28 | run | 0.296 | flight | trunk | 0.377 | pelvis height: running bounce | -0.56 / +0.45 / +1.19 / -0.24 / -0.00 / +0.44 | lift | 7.5e-13 |
| rec:sharp-turns-arc | 13.492 | 14 | v | 3.54 | run | 0.672 | single | trunk | 0.337 | pelvis height: running bounce | +0.07 / +0.81 / +1.41 / -0.23 / +0.00 / +0.48 | reach-limit | 9.5e-13 |
| rec:sharp-turns-arc | 13.742 | 15 | v | 3.92 | run | 0.016 | single | trunk | 0.449 | pelvis height: pelvis spring lag | -10.95 / +13.05 / +0.78 / +0.63 / +0.00 / -0.59 | reach-limit | 1.6e-12 |
| rec:sharp-turns-arc | 14.058 | 3 | v | 3.96 | run | 0.445 | flight | trunk | 0.722 | pelvis height: pose and hold-the-centre term (one step apart) | -0.34 / +0.41 / +2.71 / +2.75 / -0.00 / -2.57 | none | 5.9e-13 |
| rec:sharp-turns-arc | 14.158 | 2 | v | 2.1 | run | 0.582 | single | shank L | 0.374 | swing path (foot planner) | -10.96 / +10.74 / +1.03 / -0.45 / +0.00 / +0.74 | none | 1.0e-12 |
| rec:sharp-turns-arc | 14.267 | 8 | v | 3.6 | run | 0.728 | single | trunk | 0.584 | pelvis height: pelvis spring lag | -5.74 / +7.25 / +1.14 / +1.02 / +0.00 / -1.06 | reach-limit | 1.1e-12 |
| rec:sharp-turns-arc | 14.433 | 18 | h | 13.87 | run | 0.953 | flight | trunk | 0.502 | pelvis placement (comOff: the drawn centre put back on the plan) |  | catch:past-lift-point, lift | 1.4e-12 |
| rec:sharp-turns-arc | 14.65 | 14 | v | 3.24 | run | 0.246 | single | trunk | 0.45 | pelvis height: running bounce | +0.28 / +0.17 / +1.60 / +0.41 / -0.00 / -0.22 | reach-limit | 1.3e-12 |
| rec:sharp-turns-arc | 14.95 | 10 | v | 2.67 | run | 0.663 | single | trunk | 0.356 | pelvis height: running bounce | +0.14 / -0.46 / +1.91 / -0.04 / -0.00 / +0.12 | reach-limit | 2.6e-12 |
| rec:sharp-turns-arc | 15.3 | 15 | v | 2.96 | run | 0.151 | single | trunk | 0.376 | pelvis height: running bounce | +0.29 / -0.20 / +1.84 / +0.06 / -0.00 / -0.02 | reach-limit | 3.6e-12 |
| rec:sharp-turns-arc | 15.592 | 1 | v | 1.92 | run | 0.564 | single | trunk | 0.582 | pelvis height: running bounce | +0.07 / -0.08 / +0.80 / +0.63 / -0.00 / -0.49 | none | 2.1e-12 |
| rec:sharp-turns-arc | 15.667 | 10 | v | 2.84 | run | 0.671 | single | trunk | 0.305 | pelvis height: running bounce | +0.01 / -0.05 / +1.85 / -0.42 / -0.00 / +0.46 | reach-limit | 1.5e-12 |
| rec:sharp-turns-arc | 15.7 | 1 | v | 1.97 | run | 0.718 | single | trunk | 0.37 | pelvis height: running bounce | -0.03 / -0.03 / +1.07 / -0.30 / +0.00 / +0.26 | reach-limit | 2.4e-12 |
| rec:sharp-turns-arc | 15.883 | 1 | v | 2.19 | run | 0.982 | flight | trunk | 0.706 | pelvis height: pose and hold-the-centre term (one step apart) | -0.30 / +0.36 / +0.76 / +1.50 / -0.00 / -1.14 | reach-limit, touchdown | 1.6e-12 |
| rec:sharp-turns-arc | 15.933 | 1 | v | 1.92 | run | 0.054 | single | trunk | 0.651 | pelvis height: pose and hold-the-centre term (one step apart) | -0.05 / +0.01 / +0.61 / +1.14 / +0.00 / -0.78 | none | 3.1e-13 |
| rec:sharp-turns-arc | 15.983 | 12 | v | 2.86 | run | 0.127 | single | trunk | 0.379 | pelvis height: running bounce | +0.19 / -0.27 / +1.93 / +0.12 / +0.00 / -0.10 | reach-limit | 2.3e-12 |
| rec:sharp-turns-arc | 16.4 | 19 | v | 5.25 | run | 0.719 | single | trunk | 0.419 | pelvis height: pelvis spring lag | -12.36 / +14.76 / +1.48 / +0.38 / +0.00 / -0.01 | reach-limit | 1.7e-12 |
| rec:sharp-turns-arc | 16.7 | 12 | v | 2.69 | run | 0.133 | single | trunk | 0.378 | pelvis height: running bounce | +0.36 / -0.48 / +1.76 / +0.12 / +0.00 / -0.08 | reach-limit | 2.3e-12 |
| rec:sharp-turns-arc | 16.95 | 2 | v | 2.72 | run | 0.477 | flight | trunk | 0.494 | pelvis height: planned height (base) | +8.60 / -8.52 / +1.10 / +1.03 / +0.00 / -0.50 | reach-limit, touchdown | 1.3e-12 |
| rec:sharp-turns-arc | 17.0 | 15 | v | 3.76 | run | 0.544 | single | trunk | 0.496 | pelvis height: pelvis spring lag | -3.73 / +5.89 / +0.26 / +1.05 / +0.00 / -0.71 | reach-limit, touchdown | 1.9e-12 |
| rec:sharp-turns-arc | 17.433 | 11 | v | 2.71 | run | 0.141 | single | trunk | 0.377 | pelvis height: running bounce | +0.23 / -0.52 / +1.93 / +0.17 / -0.00 / -0.10 | reach-limit | 1.2e-12 |
| rec:sharp-turns-arc | 17.675 | 3 | v | 3.4 | run | 0.483 | flight | trunk | 0.512 | pelvis height: running bounce | -0.13 / -0.04 / +2.17 / +1.23 / -0.00 / -0.83 | reach-limit, touchdown | 6.0e-13 |
| rec:sharp-turns-arc | 17.817 | 13 | v | 2.95 | run | 0.683 | single | trunk | 0.331 | pelvis height: running bounce | +0.24 / -0.15 / +1.84 / -0.36 / +0.00 / +0.39 | reach-limit | 2.9e-12 |
| rec:sharp-turns-arc | 18.142 | 14 | v | 3.29 | run | 0.147 | single | trunk | 0.37 | pelvis height: running bounce | +0.61 / -0.37 / +1.98 / +0.06 / -0.00 / +0.00 | reach-limit | 1.4e-12 |
| rec:sharp-turns-arc | 18.458 | 16 | v | 5.05 | run | 0.595 | single | trunk | 0.423 | pelvis height: pelvis spring lag | -12.25 / +14.75 / +1.53 / +0.33 / +0.00 / -0.30 | reach-limit | 7.7e-13 |
| rec:sharp-turns-arc | 18.85 | 15 | v | 3.11 | run | 0.143 | single | trunk | 0.361 | pelvis height: running bounce | -0.02 / +0.19 / +1.86 / +0.03 / -0.00 / +0.05 | reach-limit | 4.0e-13 |
| rec:sharp-turns-arc | 19.083 | 3 | v | 4.06 | run | 0.479 | flight | trunk | 0.514 | pelvis height: running bounce | -0.82 / +0.63 / +2.88 / +1.39 / -0.00 / -1.02 | reach-limit, touchdown | 2.7e-13 |
| rec:sharp-turns-arc | 19.2 | 11 | v | 2.73 | run | 0.646 | single | trunk | 0.372 | pelvis height: running bounce | +0.78 / -1.03 / +1.92 / +0.06 / -0.00 / +0.01 | reach-limit | 8.1e-13 |
| rec:sharp-turns-arc | 19.508 | 15 | v | 5.76 | cut:brake | 0.082 | single | trunk | 0.395 | pelvis height: pelvis spring lag | -18.00 / +21.40 / +1.30 / +0.20 / -0.00 / -0.13 | reach-limit | 1.3e-12 |
| rec:sharp-turns-arc | 19.667 | 1 | h | 2.1 | run | 0.297 | single | shank R | 0.846 | swing path (foot planner) |  | reach-limit | 2.0e-13 |
| rec:sharp-turns-arc | 19.708 | 4 | h | 5.7 | run | 0.352 | flight | trunk | 0.626 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit | 2.5e-13 |
| rec:sharp-turns-arc | 19.725 | 2 | h | 2.82 | run | 0.374 | flight | trunk | 0.858 | pelvis placement (comOff: the drawn centre put back on the plan) |  | none | 4.9e-13 |
| rec:sharp-turns-arc | 20.433 | 5 | v | 4.18 | run | 0.137 | single | trunk | 0.477 | pelvis height: pelvis spring lag | -11.85 / +14.06 / +0.84 / +0.82 / +0.00 / -0.69 | none | 8.8e-13 |
| rec:stand-after-running | 9.95 | 1 | v | 2.38 | run | 0 | double | trunk | 0.366 | pelvis height: running bounce | +0.00 / -0.00 / +1.30 / -0.01 / -0.00 / +0.09 | lift, reach-limit | 1.1e-13 |
| rec:stand-after-running | 10.092 | 1 | v | 1.98 | run | 0.773 | single | trunk | 0.474 | pelvis height: running bounce | +0.03 / -0.04 / +0.99 / +0.26 / +0.00 / -0.26 | none | 3.3e-13 |
| rec:stand-after-running | 10.642 | 1 | v | 2.0 | run | 0.245 | single | trunk | 0.532 | pelvis height: leg-reach cap | +0.34 / -0.12 / -0.15 / +0.27 / +0.96 / -0.31 | reach-limit | 2.5e-13 |
| rec:stand-after-running | 10.708 | 15 | v | 8.16 | run | 0.304 | double | trunk | 0.414 | pelvis height: leg-reach cap | -0.15 / +0.43 / -0.28 / +0.57 / +6.90 / -0.33 | catch:past-lift-point, reach-limit, touchdown | 2.3e-13 |
| rec:stand-after-running | 10.967 | 19 | v | 5.62 | run | 0.537 | double | trunk | 0.441 | pelvis height: leg-reach cap | -0.12 / +0.27 / +0.28 / +0.84 / +3.92 / -0.56 | lift, reach-limit | 2.7e-13 |
| rec:stand-after-running | 11.458 | 2 | v | 2.28 | run | 0.001 | single | trunk | 0.344 | pelvis height: leg-reach cap | -0.59 / +0.73 / +0.24 / -0.22 / +0.92 / +0.20 | reach-limit, touchdown | 9.9e-14 |
| rec:stand-after-running | 11.525 | 16 | v | 6.5 | run | 0.066 | double | trunk | 0.407 | pelvis height: leg-reach cap | -0.41 / +0.23 / +0.36 / +0.42 / +5.10 / -0.20 | lift, reach-limit | 1.7e-13 |
| rec:stand-after-running | 11.992 | 3 | v | 10.75 | run | 0.564 | single | trunk | 0.414 | pelvis height: leg-reach cap | +0.50 / -0.63 / -0.26 / +1.18 / +9.61 / -0.64 | reach-limit | 3.9e-14 |
| rec:stand-after-running | 12.175 | 10 | v | 3.14 | run | 0.789 | single | trunk | 0.402 | pelvis height: running bounce | +0.30 / -0.47 / +2.17 / +0.01 / +0.00 / +0.14 | none | 5.4e-13 |
| rec:stand-after-running | 12.342 | 3 | v | 2.67 | run | 0.001 | flight | trunk | 0.514 | pelvis height: running bounce | +0.05 / +0.30 / +1.30 / +0.61 / +0.00 / -0.60 | reach-limit, touchdown | 4.7e-13 |
| rec:stand-after-running | 12.533 | 7 | v | 2.42 | run | 0.246 | single | trunk | 0.241 | pelvis height: running bounce | -0.24 / +0.28 / +1.26 / -0.71 / +0.00 / +0.83 | none | 3.7e-13 |
| rec:stand-after-running | 12.583 | 1 | v | 1.91 | run | 0.31 | single | trunk | 0.47 | pelvis height: running bounce | -0.12 / +0.20 / +0.77 / -0.01 / +0.00 / +0.08 | reach-limit | 3.4e-13 |
| rec:stand-after-running | 12.875 | 5 | v | 2.06 | run | 0.683 | single | trunk | 0.418 | pelvis height: running bounce | +0.41 / -0.65 / +1.25 / +0.14 / +0.00 / -0.09 | none | 7.0e-13 |
| rec:stand-after-running | 12.933 | 1 | v | 1.98 | run | 0.757 | single | trunk | 0.417 | pelvis height: pelvis spring lag | +0.95 / -1.16 / +1.06 / +0.03 / +0.00 / +0.11 | none | 3.1e-13 |
| rec:stand-after-running | 13.25 | 4 | v | 2.19 | run | 0.164 | single | trunk | 0.396 | pelvis height: running bounce | +0.32 / -0.58 / +1.41 / -0.00 / -0.00 / +0.05 | reach-limit | 4.7e-13 |
| rec:stand-after-running | 13.3 | 3 | v | 2.16 | run | 0.229 | single | trunk | 0.317 | pelvis height: running bounce | +0.20 / -0.37 / +1.20 / -0.34 / +0.00 / +0.47 | reach-limit | 1.0e-12 |
| rec:stand-after-running | 13.5 | 2 | v | 2.54 | run | 0.49 | flight | trunk | 0.357 | pelvis height: running bounce | -0.08 / +0.20 / +0.93 / +0.53 / -0.00 / -0.04 | touchdown | 4.1e-13 |
| rec:stand-after-running | 13.783 | 1 | v | 1.91 | run | 0.858 | single | thigh R | 0.505 | IK at the reach limit (drawn ankle pulled off the plant) | -0.59 / +1.68 / -0.41 / -0.35 / -0.00 / +0.59 | reach-limit | 1.2e-13 |
| rec:stand-after-running | 13.833 | 4 | v | 4.17 | run | 0.921 | flight | trunk | 0.725 | pelvis height: pelvis spring lag | -13.31 / +15.80 / -0.78 / +4.29 / +0.00 / -2.84 | catch:overstretch, reach-limit | 3.9e-13 |
| rec:stand-after-running | 14.017 | 10 | v | 3.29 | cut:brake | 0.153 | single | trunk | 0.422 | pelvis height: pelvis spring lag | -4.43 / +5.50 / +0.94 / +0.39 / -0.00 / -0.10 | reach-limit | 6.3e-13 |
| rec:stand-after-running | 14.133 | 3 | v | 6.85 | cut:brake | 0.299 | single | trunk | 0.467 | pelvis height: planned height (base) | +3.58 / +3.31 / -1.53 / +1.65 / -0.00 / -1.16 | lift, reach-limit, touchdown | 2.8e-13 |
| rec:stand-after-running | 14.258 | 6 | v | 4.06 | cut:pen | 0.31 | single | trunk | 0.396 | pelvis height: planned height (base: the turn script's crouch) | +2.07 / +0.00 / +0.64 / +0.46 / +0.00 / -0.12 | none | 3.2e-13 |
| rec:stand-after-running | 14.383 | 1 | v | 1.91 | cut:plant | 0.31 | double | thigh L | 0.26 | IK at the reach limit (drawn ankle pulled off the plant) | +0.90 / +0.00 / -0.00 / -0.32 / +0.00 / +0.33 | reach-limit | 2.3e-13 |
| rec:stand-after-running | 14.492 | 11 | h | 2.75 | cut:plant | 0.31 | single | trunk | 0.595 | planned path (C.pos) |  | lift | 3.4e-13 |
| rec:stand-after-running | 14.525 | 1 | v | 1.93 | cut:plant | 0.31 | single | thigh L | 0.431 | IK at the reach limit (drawn ankle pulled off the plant) | +0.94 / -0.00 / +0.00 / -0.24 / -0.00 / +0.22 | reach-limit | 3.7e-13 |
| rec:stand-after-running | 14.583 | 3 | h | 4.11 | cut:plant | 0.31 | single | trunk | 0.39 | pelvis placement (comOff: the drawn centre put back on the plan) |  | lift, reach-limit, touchdown | 1.5e-13 |
| rec:stand-after-running | 14.608 | 1 | h | 2.53 | cut:exit | 0.53 | single | trunk | 0.482 | trunk pose on the pelvis (lean, twist and spine springs) |  | lift, reach-limit, touchdown | 1.8e-13 |
| rec:stand-after-running | 15.125 | 5 | v | 2.9 | cut:exit | 0.401 | flight | trunk | 0.61 | pelvis height: pose and hold-the-centre term (one step apart) | +0.72 / -0.00 / +1.13 / +1.23 / -0.00 / -1.18 | lift | 2.8e-13 |
| rec:stand-after-running | 15.175 | 5 | v | 14.33 | cut:exit | 0.479 | single | trunk | 0.421 | pelvis height: planned height (base: the turn script's crouch) | +15.40 / +0.00 / -3.08 / +2.18 / -0.00 / -1.18 | reach-limit, touchdown | 1.1e-13 |
| rec:stand-after-running | 15.292 | 5 | v | 3.59 | cut:exit | 0.633 | single | trunk | 0.393 | pelvis height: pelvis spring lag | -16.57 / +17.83 / +1.39 / +0.18 / -0.00 / -0.24 | none | 6.3e-13 |
| rec:stand-after-running | 15.383 | 2 | v | 2.03 | run | 0.752 | single | trunk | 0.537 | trunk pose on the pelvis (lean, twist and spine springs) | +0.08 / +0.55 / +0.11 / -0.10 / +0.00 / +0.39 | none | 5.1e-13 |
| rec:stand-after-running | 15.433 | 2 | v | 2.51 | run | 0.816 | single | shank L | 0.267 | swing path (foot planner) | -0.00 / +0.94 / -0.35 / -0.10 / -0.00 / +1.01 | reach-limit | 1.4e-13 |
| rec:stand-after-running | 15.625 | 2 | v | 2.12 | run | 0.054 | single | trunk | 0.431 | pelvis height: running bounce | +0.21 / -0.29 / +1.14 / +0.30 / +0.00 / -0.25 | reach-limit | 9.6e-13 |
| rec:stand-after-running | 15.983 | 3 | v | 2.94 | run | 0.407 | double | thigh R | 0.21 | foot plant (this leg) | +18.42 / -18.16 / +1.83 / -1.12 / +0.00 / +0.98 | lift, touchdown | 4.2e-13 |
| rec:stand-after-running | 16.025 | 2 | v | 2.25 | run | 0.413 | single | trunk | 0.608 | pelvis height: pelvis spring lag | -2.94 / +4.57 / -0.64 / +0.94 / -0.00 / -0.69 | lift | 4.5e-13 |

</details>

## A hand up, M204 (24 Dec 2026)

The game asks for a raised hand where a man standing straight would have it (`defArmAt`, `plArmAt`); he is drawn low in his stance. The shoulder made up all of the difference and stood up to 28 cm over the base of the neck. With
`shoulderKeep` (Animation, 1), in `src/skeleton.js`:
- **The shoulder** gives at most 4% of his height (7.6 cm at 1.90 m) toward a hand that goes up: the middle of 5 to 10 cm for a reach straight up, an estimate. Bone pins (Ludewig 2009, PMC2657311) give a free raise 6 degrees at the
  collarbone and 39 at the shoulder blade, which is less; the rest is the shrug of a man who reaches.
- **The body** gives the rest, only as much as the hand needs (`skelStretch`): the legs straighten as far as both feet allow (98.5% of their length), the trunk comes upright and bends 0.15 rad so that the raised arm's side is the high one.
- **The drawn hand** is short of the game's place by what is still missing. Contest, block and reach read `defArmAt`, never the drawing.
- In and out in `armRaiseTime` (0.18 s), the hips no faster than `animPelvisRate`; a hand let go comes down round the front in that time (`skelLower`).
- Not touched: the hand on the ball, a jump shot, a dunk's own shoulder, a hand that goes out or down (a poke, a low ball).
- **The other arms (M206).** A layup's hand, once the ball has left it (`hands.gone`): the shoulder gives no more than a real one, so the hand sinks with him as he lands; he does not stretch for it. It comes down like any raised hand when the follow-through is over.
- **Letting go (M206).** `skelLower` starts from where the hand was drawn, not from where it had been asked to be. It takes a hand that was being raised (`hands.up`), however far it got (k of the way up comes down in k of the time), and one drawn
  over its shoulder that `skelCarry` is not already taking somewhere. A pass, a catch and a dribble are `skelCarry`'s: straight from where the hand is to its rest. The way round the front is only for a hand whose way down would go through him.
- **The dunker's drop (M206).** In 2v2 the man who becomes the help defender is drawn before `ANIM.help` is his (src/help.js): for one picture he had no pose, or the last helper's, and stood a quarter of his height lower. He is drawn with his own pose, as in 5v5 since M90.
`node tools/hand-up.js` measures it (three bodies, on the ball, with L2, off the ball, two minutes of 2v2), `node tools/hand-up.js sheet DIR` draws it.

## The man of Trial A6 on the real court, M178, M202 and M205 (24 Dec 2026; Trial A5 until M202)

`?man=new` in the address (switch `newMan`, never saved, off everywhere else) opens Practice with him alone. His files (`src/newman/`, 4.7 MB) are asked for only then.

- **He leads.** `nmLead` (first thing in `stepPlayer`) steps him whole with the stick as it is, 120 a second: body, arms and, while it is his, the ball. The game's body, `ballBody`, `ctl` and `pl` are set from him. `man.js` and `ball.js`
  are commit 9fa8dbd of (Trial A6; 88ad46a was A5) `motion-oneshot`, plus `pick`, `onWay`, `lift` and `liftPalm` in `ball.js` (a ball that is not in his hand yet; the trial page has no such thing). `node tools/newman-check.js same` holds him beside A6's own files.
- **Maths of his own** (`maths.js`). With the ball he is as sensitive as weather: a difference in the 16th digit grows tenfold about every 0.7 s, and after 10 to 18 s he picks another step. Browsers and Node differ in just that digit, and
  rounding him each step (the first plan) parted him from the trial page after 3 s. Sines worked out from + - * / and the square root are the same everywhere, so he is.
- **The ball.** `NM.b` is his ball. Asked for a shot he gives it to the game's code as soon as it is in his hand and not on its way down (`nmHas`). A ball that is knocked away, or comes off another man, is not his from that step on (`nmLost`, `nmKeeps`). A ball won by the game's own rules is his from where it is.
- **The shot's timing (M202, M205).** With the ball in his hand he takes it up at the tilt itself (`atOnce`; where the flick window can still make a finish of it, it waits as before, `nmUnsure`); with the ball on its way his hips go down until he has it. **The bar appears and
  begins 0.2 s after the tilt (`NM_BEAT`), or when he has the ball if that is later**, and the grade is how long the stick is held from there; let go before it is there: 0%, far too early. What is left of the beat he spends on the floor (`ctl.pending.beat`, `shotBeat` in
  `src/shooting.js`): the ball goes up, the legs load, what he keeps of his run carries him, and he hops as the bar begins (`shotHop`), so a ball let go in the green leaves at the top. The shoot button the same. A shot off a catch and a finish at the rim have no beat.
  `node tools/newman-check.js bar`, `green`.
- **L2 with the ball is his own (M205, `nmLow`, `NM_LOW`).** `low` to `man.js`, which left alone looks the way he looked as it began and slides; so the way to look (`m.face`) is the stick's, and what makes the search lean ever more to sideways defence (`m.wrong`) is kept at 0. His hips
  go down to about 0.79 m and he meets the ball lower (`m.dip`, `m.under`). No faster than `protectSpeed` (`nmPace`); from a run he comes down to that by his own steps, about 0.5 s. With a defender on him (`protectFrom`) he turns side or back to that one with the ball on the far side, turned
  round his standing foot as well, since a recording that turns can be a second away. `stance.mode` is `protect` and a body pushes him as it does today's man. `node tools/newman-check.js l2`.
- **The camera of the visit (M202, M205, `nmFrame`, `NM_CAM`).** Within 11 m of the rim, or sooner if he runs at it, he, his jump and the rim are all in the picture, beside the open controls panel; farther out as near as ever (`NM_ZOOM`). The aim is kept from the beginning of a shot
  until the ball comes down. The picture has a speed of its own and never starts or stops at once; what the aim leaps fades; it is put there at once only when he was put somewhere else. It goes wider when it must, and nearer again only after 3 s in which that much was not needed. Any
  zoom by hand (wheel, tuning panel) wins from then on. `node tools/newman-page.js view`.
- **Bug logs (M202).** A save points at his recordings; they are found again and never written into (`bugConstOf`, `src/bugstate.js`), and `NM` is built anew. A log plays again only with the files of the man it was made with: one of Trial A5 needs a checkout from before M202 (with that mend).
- **The body goes to the game** for a jump shot, a layup, a dunk and a jump for the ball (`nmGameWants`; L2 with the ball was the game's own protect until M205). The planted gait starts on his feet (`nmSeedGame`) and the arms on his hands (`nmSeedArms`). Back in him he begins in the
  recorded moment whose feet, speed and height are nearest, his feet where the game's are (`nmComeBack`).
- **What is drawn** is worked out once a physics step (`nmPose`), the game's pose too, so a screen's speed decides nothing; a picture mixes the last two steps (`nmDraw`). At a change of hands the difference fades (`nmMix`), and so does what
  the game's pose leaps by itself in one step (it turns a shooter to the rim in one). `node tools/newman-check.js hand` counts feet and joints at every change.
- **One against one (M207, `src/newman/one.js`, state `OM`).** From the visit's pause menu or Play: half court, the game's own rules, first to 11 (`OM_TO`), no game clock, nobody tires. Whoever has the ball is the new man, whoever guards moves as today's guard, drawn
  in the new body, with guard M's ways from the trial page: `omStand` (where he stands), `omShield` (the ball away from a near man), `omEase`, `omSquare` (chest to a slow man), `omHold` and `omPush` (a man who backs in), `omBend` (help for a person who runs), `omReach` (the block from
  beside or behind). His lunge at the ball (`reachIn`) is off, as on the page. The bot with the ball is the page's (`omBot`), which brings a ball it took over out behind the arc. `omSwap` changes the two men over with the ball, `omPlaced` begins them anew at a check. L2 thrown back out of a
  run stops and turns him as fast as today's man (`omTurn`); Practice has not got that. `node tools/newman-check.js one`, `node tools/newman-page.js one`.
- **Not there yet:** a sprint, a pass, a team-mate, a guard of the new kind, online (in all of these today's man plays). The visit's player is 1.90 m with a 1.98 m wingspan, as his recordings are; the ratings are the player's own.
