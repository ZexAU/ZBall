# Research briefs: realistic human motion for a procedural skeleton

Context for the researcher: we're building a standalone Three.js sandbox with one procedurally animated human figure and no ball. You press a button and the figure walks, jogs, sprints, slides in a defensive stance, jumps, spins, jukes or backflips. Nothing is keyframed or motion-captured. Every pose comes from formulas: a gait clock, foot placement with two-bone IK, damped springs on each joint, and parameters that scale with speed and body height. The goal is motion that looks semi-realistic, or at least smooth and presentable. Later this feeds ZBall, a physics-based basketball game where player ratings map to real physical quantities. The motion has to scale with height, sprint speed and vertical, so we need relationships, not single numbers.

Each brief ends with a list of the placeholder values the sandbox uses now. Please confirm them, correct them or replace them.

For every brief:
- Give numbers in tables, with units, sample sizes, and a source for every row (paper, dataset, or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side. Don't average them silently.
- Prefer values given as a function of speed, or normalized by height or leg length, over single values.
- End each brief with a short "what this means for a procedural model" section: the formulas, curves or ranges you'd use.

Brief 1 is the most urgent. Then 2, then the rest in any order.

---

## Brief 1: Gait parameters as a function of speed (most urgent)

This drives walking, jogging and sprinting. We need these from slow walk (about 1 m/s) to maximal sprint (about 9–10 m/s), ideally as curves or fitted formulas.

1. **Cadence** (steps per second) and **step length** against speed, and how both scale with leg length or height.
2. **Duty factor** (fraction of the stride each foot is on the ground) against speed, and the flight time per step when running.
3. **Walk-to-run transition** speed, and how abrupt the change in parameters is.
4. **Vertical movement of the pelvis or center of mass** over a stride: amplitude in walking and running, and where in the cycle the peaks and troughs fall.
5. **Pelvis rotation in all three axes** over the gait cycle: twist (yaw), hip drop (roll), tilt (pitch), with amplitudes and timing relative to foot contact.
6. **Thorax counter-rotation** against the pelvis: amplitude, and the phase lag between them.
7. **Trunk forward lean** against speed. Steady state and during acceleration are separate questions.
8. **Arm swing:** shoulder flexion and extension range, elbow angle (mean and range) against speed, and the phase relationship to the opposite leg.
9. **Foot motion:** swing-phase foot clearance, peak heel height in sprinting (the heel kicking toward the buttocks), heel-off timing within stance, toe-off angle, and the foot angle at contact (heel strike against forefoot, by speed).
10. **Lateral foot placement:** step width against speed, and how close sprinters' feet come to the midline.
11. **Joint angle curves** for hip, knee and ankle across one gait cycle at a walk, a jog and a sprint. Published normative curves are perfect, such as Winter's data or open gait datasets. Downloadable data is even better.

**Placeholders to check:**

| Quantity | Current formula or value |
|---|---|
| Cadence (steps/s) | 1.55 + 0.33 × speed (m/s), scaled by √(0.972 / leg length) |
| Step length | speed / cadence |
| Duty factor | 0.62 walking, 0.40 jogging, falling to 0.27 at 9 m/s |
| Walk-to-run blend | 1.9–3.2 m/s |
| Pelvis vertical | walk ±0.011 × H, peak at mid-stance; run ±0.020 × H, trough at mid-stance |
| Pelvis twist | ±0.08 rad walking to ±0.13 rad sprinting |
| Pelvis roll | ±0.06 rad walking to ±0.035 rad sprinting |
| Thorax counter-rotation | ±0.12 rad walking to ±0.20 rad sprinting |
| Arm swing | ±0.32 rad walking, ±0.6 rad jogging, ±1.0 rad sprinting |
| Elbow flexion | 0.3 rad walking, 1.35–1.6 rad running |
| Toe-off heel rise | 0.45–0.7 rad |
| Swing foot clearance | 0.045 × H walking, up to 0.24 × H sprinting |

---

## Brief 2: Starting, stopping, turning and cutting

These transitions are where procedural motion usually looks worst.

1. **Acceleration from standing:** step lengths and step times for the first 5–8 steps of a sprint start, and trunk lean during acceleration. Team-sport or basketball data beats track blocks.
2. **Deceleration and stopping:** how many steps it takes to stop from a jog and from a sprint, peak deceleration (m/s²), and the body posture while braking (backward lean, lowered pelvis).
3. **Turning while running:** body lean angle against speed and turn radius. Does it follow tan(lean) = v² / (g × r), and how far off is it? Also the maximum turn rate (deg/s) at different speeds.
4. **Cutting (sharp changes of direction, 45° and 90°):** plant-step duration, how far the center of mass drops, foot placement relative to the body, and how long the whole cut takes from plant to push-off.
5. **Turning on the spot (180°):** the step pattern and number of steps.

**Placeholders to check:** acceleration 4 + 0.45 × top speed m/s² (about 7.8 m/s² for an 8.5 m/s sprinter); braking 6.5–11 m/s²; lean from acceleration = 0.9 × a / g, capped at about 0.45 rad; cut takes a 0.12 s plant, then a 0.18 s push-off; pelvis drops 0.05 × H in the plant.

---

## Brief 3: Jumping and landing

1. **Countermovement jump timing:** duration of the dip (unweighting and braking), dip depth (knee angle or pelvis drop as a fraction of height), and propulsion time.
2. **Arm swing in jumping:** timing of the backswing and the forward-upward swing relative to the dip and takeoff, and how much the arms add to jump height.
3. **Running jump against standing jump:** one-foot against two-foot takeoff, the penultimate step lowering, and how horizontal speed converts into height.
4. **In flight:** knee and hip flexion (tuck) at the apex, and leg extension before landing.
5. **Landing:** knee flexion at contact and at maximum, time to maximum flexion (absorption time), and how these change with drop height.

**Placeholders to check:** dip 0.17 s; pelvis drops 0.12 × H in the dip; arms swing back to −0.75 rad during the dip, then to about 2.7 rad on the way up; landing absorption 0.4 s, with a pelvis drop of 0.08 × H.

---

## Brief 4: Athletic moves (spin, juke, defensive slide, backflip)

Data may be thin here. High-frame-rate video measured frame by frame is fine (at least 3 different athletes, with links and timestamps).

1. **Spin move (basketball reverse pivot):** total duration of a 360° spin, which foot pivots, the peak rotation speed (deg/s), how far the head leads or lags the body (spotting), and how far the arms pull in.
2. **Juke or jab step:** duration, lateral distance, and how much the center of mass drops.
3. **Defensive slide:** stance width as a fraction of height, pelvis height compared with standing, step frequency, and whether the feet move in a step-together pattern or something else. Also the maximum lateral speed.
4. **Standing backflip:** takeoff vertical velocity, flight time, rotation timing (when the rotation starts and when it is complete), and tuck timing.

**Placeholders to check:**

| Move | Current values |
|---|---|
| Spin | 0.62 s total, 0.3 rad wind-up, arms tucked with the elbow at 2.0 rad |
| Defense | stance width 5.2 × hip-joint half-width, pelvis 0.13 × H lower than standing, about 3 m/s maximum |
| Backflip | rotation from 8% to 84% of flight time, tucked from 12% to 72% of flight |

---

## Brief 5: Standing still, posture and secondary motion

This is what makes an idle figure look alive rather than frozen.

1. **Postural sway** when standing: amplitude and dominant frequency, front-back and side to side.
2. **Breathing:** chest movement amplitude and rate at rest and after sprinting.
3. **Weight shifting** in a relaxed stance: how often people shift weight, and by how much.
4. **Head stabilization:** how much the head pitch and yaw stay steady while the trunk moves during running.

**Placeholders to check:** pelvis sway ±0.006 × H at about 0.1 Hz; breathing at about 0.27 Hz, with ±0.015 rad chest pitch.

---

## Brief 6: Body proportions and joint limits

1. **Segment lengths as a fraction of height:** thigh, shank, foot (heel to ankle, ankle to ball, ball to toe), ankle height, pelvis width (hip-joint centers), shoulder width, upper arm, forearm, hand, trunk segments, neck, head. Drillis and Contini, or Winter's anthropometric tables, are fine. Note how athletes, and basketball players in particular, differ: longer arms and wingspan.
2. **Joint range of motion** for the hip, knee, ankle, shoulder, elbow and spine, as limits for the procedural system.

**Placeholders to check (fractions of height H):** thigh 0.245, shank 0.246, ankle height 0.039, heel-to-ankle 0.030, ankle-to-ball 0.075, toes 0.035, hip-joint half-width 0.052, shoulder half-width 0.118, upper arm 0.172, forearm 0.152, hand 0.095, head radius 0.062.

---

## Brief 7 (lower priority): Techniques used in games and robotics

We aren't asking for numbers here. We want the main methods with a short summary of each, and links to talks or papers.

1. How games make procedural or blended locomotion look natural: foot locking, inertialization, spring-damper smoothing, motion matching, stride warping, procedural leaning.
2. How humanoid robot teams (for example Boston Dynamics, Figure, Unitree, Agility) produce natural-looking motion, and which tricks could carry over to a non-physical animated skeleton.
