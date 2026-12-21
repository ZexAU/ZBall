# Motion sandbox: skeleton proportions and body shapes

Exported 15 Dec 2026 from the Motion sandbox (https://claude.ai/artifact/4GP74GhkPXRNfnPwPTBfb9), after step 1 (body proportions and joint limits).

This file has two parts:

- **Part A, mechanical skeleton:** joint positions, bone lengths, joint limits and segment masses. These drive the motion and the physics test. **Change them only after checking them against the research** (motion brief 6).
- **Part B, appearance:** the shapes drawn around the skeleton. These are placeholders and are **free to change**. Nothing in the motion or physics reads them.

Conventions: metres, Y up, the figure faces +Z, +X is the figure's left. H = standing height. A = wingspan ÷ H (default 1.06, the NBA mean). d = (H − 1.75 m) ÷ 0.10 m. "× H" values in brackets are fractions of height. All joints are **joint centres**, not bony landmarks.

---

## Part A: mechanical skeleton (check, don't restyle)

### A1. Bone lengths and offsets

Values at three heights, wingspan 1.06. Formula column shows how each is derived.

S = shoulder-joint height − standing hip-joint height = 0.80·H − stand. arm = A·H/2 − shW.

| Quantity | H = 1.75 m | H = 1.98 m (default) | H = 2.15 m | Formula |
|---|---|---|---|---|
| Thigh (hip joint → knee joint) | 0.429 m (0.245) | 0.490 m (0.248) | 0.536 m (0.249) | (0.245 + 0.0011·d) × H |
| Shin (knee joint → ankle joint) | 0.430 m (0.246) | 0.504 m (0.255) | 0.562 m (0.261) | (0.246 + 0.0038·d) × H |
| Ankle joint height above floor | 0.070 m (0.040) | 0.079 m (0.040) | 0.086 m (0.040) | 0.040 × H |
| Heel (back of heel → ankle, along the foot) | 0.052 m (0.030) | 0.059 m (0.030) | 0.065 m (0.030) | 0.030 × H |
| Ankle → ball of foot | 0.138 m (0.079) | 0.156 m (0.079) | 0.170 m (0.079) | 0.079 × H |
| Ball → toe tip | 0.075 m (0.043) | 0.085 m (0.043) | 0.092 m (0.043) | 0.043 × H |
| Hip joint half-width (midline → each hip joint) | 0.088 m (0.050) | 0.100 m (0.051) | 0.110 m (0.051) | 0.008 m + 0.086 × (ankle + thigh + shin) |
| Hip-joint centre → spine base | 0.138 m (0.079) | 0.150 m (0.076) | 0.158 m (0.073) | 0.28 × S |
| Spine base → mid-spine | 0.202 m (0.115) | 0.219 m (0.111) | 0.231 m (0.107) | 0.41 × S |
| Mid-spine → shoulder joints (vertical, chest frame) | 0.153 m (0.087) | 0.166 m (0.084) | 0.175 m (0.081) | 0.31 × S |
| Mid-spine → neck base (C7) | 0.265 m (0.151) | 0.293 m (0.148) | 0.312 m (0.145) | 0.864·H − (stand + spineB + lumbar) |
| Neck base → skull pivot | 0.107 m (0.061) | 0.133 m (0.067) | 0.153 m (0.071) | (H − headTop) − 0.864·H |
| Shoulder joint half-width | 0.166 m (0.095) | 0.188 m (0.095) | 0.204 m (0.095) | 0.095 × H |
| Upper arm (shoulder → elbow joint) | 0.292 m (0.167) | 0.331 m (0.167) | 0.359 m (0.167) | 0.384 × arm |
| Forearm (elbow → wrist joint) | 0.276 m (0.157) | 0.312 m (0.157) | 0.339 m (0.157) | 0.362 × arm |
| Hand (wrist joint → fingertip) | 0.193 m (0.111) | 0.219 m (0.111) | 0.238 m (0.111) | 0.254 × arm |
| Head ellipsoid half-height | 0.114 m (0.065) | 0.118 m (0.060) | 0.121 m (0.056) | 0.065 × 1.75 m × (H/1.75)^0.3 |
| Head ellipsoid half-depth | 0.100 m (0.057) | 0.103 m (0.052) | 0.106 m (0.049) | 0.057 × 1.75 m × (H/1.75)^0.3 |
| Head ellipsoid half-width | 0.077 m (0.044) | 0.080 m (0.040) | 0.082 m (0.038) | 0.044 × 1.75 m × (H/1.75)^0.3 |
| Skull pivot → top of head | 0.131 m (0.075) | 0.136 m (0.069) | 0.140 m (0.065) | 0.075 × 1.75 m × (H/1.75)^0.3 |
| Skull pivot → head centre (up / forward) | 0.018 m (0.010) | 0.018 m (0.009) | 0.019 m (0.009) | up: headTop − headT; forward: 0.004 × H |
| Standing hip-joint height | 0.908 m (0.519) | 1.049 m (0.530) | 1.156 m (0.538) | ankle + 0.975 × (thigh + shin) |

### A2. Standing landmark heights (measured in the sandbox, standing still)

Measured from the live skeleton at idle, so they include the slight knee bend and idle sway (±1 cm).

| Landmark | H = 1.75 m | H = 1.98 m | H = 2.15 m | Research target (× H) |
|---|---|---|---|---|
| Top of head | 1.745 m (0.997) | 1.984 m (1.002) | 2.150 m (1.000) | 1.000 |
| Skull pivot (ear level) | 1.613 m (0.922) | 1.848 m (0.933) | 2.011 m (0.935) | 0.925 (tragion 0.075 below vertex) |
| Neck base (C7) | 1.507 m (0.861) | 1.715 m (0.866) | 1.858 m (0.864) | 0.864 |
| Shoulder joint | 1.395 m (0.797) | 1.589 m (0.802) | 1.721 m (0.800) | 0.80 (acromion 0.82, joint about 0.02 lower) |
| Mid-spine (ribcage bend point) | 1.242 m (0.710) | 1.422 m (0.718) | 1.546 m (0.719) | — |
| Spine base | 1.040 m (0.594) | 1.203 m (0.607) | 1.315 m (0.611) | — |
| Hip-joint centre | 0.902 m (0.516) | 1.053 m (0.532) | 1.157 m (0.538) | straight leg: 0.531 at 1.75 m, 0.542 at 1.98 m (shins grow with height); the idle knee bend lowers it about 0.0125 × H |
| Knee joint | 0.487 m (0.278) | 0.574 m (0.290) | 0.635 m (0.295) | 0.28 (femoral epicondyle) |
| Ankle joint | 0.070 m (0.040) | 0.081 m (0.041) | 0.086 m (0.040) | 0.040 |

Checks: wingspan = 2 × (shW + ua + fa + hand) = 1.06 × H at every height; foot length = heel + ball + toe = 0.152 × H.

### A3. How the joints connect

The skeleton is a set of joint frames. Each line gives the parent, then the offset in the parent's frame.

| Joint | Parent | Offset (in parent frame) |
|---|---|---|
| Pelvis frame (origin = midpoint of the hip joints) | world | height from the gait model; leans and twists with motion |
| Hip joint, left / right | pelvis | (±hipW, 0, 0) |
| Spine base | pelvis | (0, spineB, 0) |
| Mid-spine | spine base | (0, lumbar, 0); lumbar joint takes 20% of trunk twist, 50% of bend and side-bend |
| Chest frame / neck base | mid-spine | (0, thor, 0); thoracic joint takes 80% of trunk twist, 50% of bend and side-bend |
| Shoulder joint, left / right | mid-spine, chest frame | (±shW, shY, −0.01·H) |
| Elbow, wrist, fingertip | shoulder | along the arm: ua, then fa, then hand |
| Skull pivot | neck base | (0, neck, 0) in the head frame (head turns and nods about the neck base) |
| Head centre | skull pivot | (0, headCY, headCZ) |
| Knee | hip | two-bone IK to the ankle target; thigh, then shin |
| Ankle | knee | IK end point; planted feet are locked to the floor |
| Heel / ball / toe tip | ankle | heel −0.030·H back; ball +0.079·H forward; toe tip +0.043·H past the ball; sole about 0.040·H below the ankle |

### A4. Joint limits

Arms, neck and trunk are angle-driven and get soft limits (resistance builds over the last 0.2 rad, about 11°). Legs are positioned by IK, so their limits are checked and logged only. Overshoots above 5° are logged as "Joint limits" in the physics test.

| Joint | Limit | Enforced or logged |
|---|---|---|
| Shoulder swing (flexion / extension) | +175° / −60° | soft limit |
| Shoulder raise (abduction / adduction) | +180° / −20° | soft limit |
| Shoulder twist | +90° / −65° | soft limit |
| Elbow | 0 to 150° (5° hyperextension) | soft limit |
| Neck turn | ±80° | soft limit |
| Neck bend (forward / back) | +50° / −70° | soft limit |
| Trunk twist | ±45° | soft limit |
| Trunk bend (forward / back) | +90° / −30° | soft limit |
| Trunk side bend | ±30° | soft limit |
| Hip flexion | 75° + 50° × min(1, knee flexion ÷ 60°) (straight leg stops near 75°, bent leg reaches 125°) | logged |
| Hip extension | 20° | logged |
| Knee flexion | 155° − (hip extension in degrees) | logged |
| Ankle toes up (dorsiflexion) | 15° + 20° × min(1, knee flexion ÷ 45°) | logged |
| Ankle toes down (plantarflexion) | 55° | logged |

### A5. Segment masses (used for the centre of mass)

Fractions of body mass (Winter / Dempster tables). The point is where along the segment its mass centre sits.

| Segment | Mass fraction | Mass centre |
|---|---|---|
| Head and neck | 0.081 | head centre |
| Pelvis | 0.142 | halfway hip-joint centre → spine base |
| Abdomen | 0.139 | halfway spine base → mid-spine |
| Thorax | 0.216 | halfway mid-spine → neck base |
| Upper arm (each) | 0.028 | 43.6% from shoulder |
| Forearm (each) | 0.016 | 43.0% from elbow |
| Hand (each) | 0.006 | 50% wrist → fingertip |
| Thigh (each) | 0.100 | 43.3% from hip |
| Shin (each) | 0.0465 | 43.3% from knee |
| Foot (each) | 0.0145 | 50% heel → toe tip |

### A6. Open questions for whoever checks these

1. **Shoulder joint half-width 0.095 × H** is an estimate. No study measures it directly. The research brief took it between a wingspan-closure value (0.091) and bony shoulder breadth minus the humeral head (about 0.10).
2. **Trunk split:** the brief's 0.28 / 0.41 / 0.31 split of the hip-to-shoulder span is mapped onto three spine joints. The mid-spine (the ribcage bend point) lands about 0.72 × H. Is that a sensible place for the thoracolumbar bend?
3. **Neck base at 0.864 × H is C7**, the back of the neck. The front of the neck starts lower (suprasternale about 0.818 × H). Should the rig's neck pivot sit at C7 or lower?
4. **Hip half-width** uses Hara 2016's leg-length formula with hip-joint height standing in for leg length. That is the brief's own assumption.
5. **Standing knee bend:** idle stance keeps the knee at 97.5% of full leg length, which lowers the hip joint about 0.0125 × H (2.5 cm at 1.98 m) below the straight-leg height. Too much, too little?
6. **Ankle fore-aft position in the foot (heel 0.030 × H)** has no direct source; it is inferred from the talar head position.
7. **Head scaling with H^0.3** is the brief's inference from head-mass data, not a measured law.

---

## Part B: appearance (free to change)

All shapes below are cosmetic. They are placed from the joint positions every frame and can be swapped for anything (better primitives, a skinned mesh, a different style), as long as they follow the same joints.

### B1. Rules for changing the look

- **Don't touch** these parts of the code: `dims()` (bone lengths), `computeJ()` (joint positions), `ik()`, the joint limits (`LIM`, `lim()`, `legLimits()`), `comOf()` (masses), `footPts()` (the foot contact area used by the balance check), the gait, moves, springs or physics test.
- **Free to change:** `buildRig()` (which shapes exist, their sizes and materials), `drawJ()` (where each shape sits relative to the joints), the materials in `M`, and the head's visor.
- Every frame, `drawJ(J)` receives a joint object `J`. The same fields come from the animation (`computeJ`) and from the ragdoll when he falls (`ragdollJ`), so any new shape must use only these fields:
  - points: `P0` (hip-joint centre), `sb` (spine base), `mid` (mid-spine), `nb` (neck base), `nt` (skull pivot), `head` (head centre), and per side `[1]` left / `[-1]` right: `hip`, `knee`, `ank`, `heel`, `ball`, `toeA`, `tip`, `sh`, `el`, `wr`, `hd` (fingertip)
  - directions: `PU` / `PL` (pelvis up / left), `CU` / `CL` (chest up / left), `fl[s]` (foot left axis), `side[s]` (arm side axis)
  - rotations: `qL` (lower-spine frame), `cq` (chest frame), `hq` (head frame)
- Shapes should stay inside the body's real outline so the figure doesn't look wider than its skeleton: shoulder surface about 0.13–0.145 × H from the midline, chest breadth about 0.18 × H, hip breadth about 0.196 × H, foot width about 0.055 × H.
- Shapes don't cast into the physics: the balance check uses `footPts()`, not the shoe mesh. If the shoe gets wider or longer, tell the mechanical side so the contact area can match.

### B2. Current shapes

| Shape | Primitive | Size | Attached between / at | Material |
|---|---|---|---|---|
| Head | ellipsoid | half-width headWd, half-height headT, half-depth headD | head centre, head frame | skin |
| Visor | box | 1.55·headWd × 0.22·headT × 0.45·headD | head frame, (0, 0.12·headT, 0.8·headD) | dark |
| Neck | capsule | radius 0.029·H, length neck + 0.03·H | neck base (0.03·H below) → skull pivot | skin |
| Shoulder bar | capsule | radius 0.034·H, length 2·shW − 0.01·H | between shoulder joints, raised 0.012·H | jersey |
| Ribcage | ellipsoid | 0.090 × 0.095 × 0.062 (× H, half-axes) | mid-spine + 0.03·H up the chest, chest frame | jersey |
| Stomach | ellipsoid | 0.074 × 0.095 × 0.054 (× H) | 30% from spine base to mid-spine, lower-spine frame | jersey |
| Pelvis / shorts | capsule | radius 0.064·H, length 2·hipW | hip joint → hip joint | shorts |
| Shorts leg | capsule | radius 0.037·H, length 0.5·thigh | hip → halfway to knee | shorts |
| Thigh | capsule | radius 0.031·H, length thigh | hip → knee | skin |
| Shin | capsule | radius 0.025·H, length shin | knee → ankle | skin |
| Sleeve | capsule | radius 0.027·H, length 0.3·ua | shoulder → 30% to elbow | jersey |
| Upper arm | capsule | radius 0.023·H, length ua | shoulder → elbow | skin |
| Forearm | capsule | radius 0.019·H, length fa | elbow → wrist | skin |
| Hand | box | 0.046·H wide × hand long × 0.020·H thick | wrist → fingertip | skin |
| Shoe (rear) | box | 0.050·H wide × (heel + ball) long × 0.034·H thick | heel point → ball point | shoe |
| Shoe (toe) | box | 0.048·H wide × toe long × 0.022·H thick | ball → toe tip | shoe |

Materials: skin #e6ddd0, jersey #ff6a1f, shorts #1c2b3d, shoe #f3f3f1, dark #10151c (all MeshStandardMaterial, roughness 0.4–0.75).

Known rough spots: hands are flat paddles; the torso is three overlapping ellipsoids; there are no knee, elbow or ankle shapes, so the capsule ends meet bluntly; the head has no jaw or face.

---

## Appendix: raw values (JSON)

Every value from `dims()` at the three heights (metres), plus the measured standing landmark heights.

```json
{
 "1.75": {
  "H": 1.75,
  "ankle": 0.07,
  "shin": 0.4305,
  "thigh": 0.4287,
  "heel": 0.0525,
  "ball": 0.1383,
  "toe": 0.0752,
  "leg": 0.8592,
  "stand": 0.9078,
  "hipW": 0.0879,
  "headT": 0.1138,
  "headD": 0.0998,
  "headWd": 0.077,
  "headR": 0.0968,
  "headTop": 0.1313,
  "spineB": 0.1378,
  "lumbar": 0.2018,
  "shY": 0.1526,
  "thor": 0.2646,
  "neck": 0.1067,
  "headCY": 0.0175,
  "headCZ": 0.007,
  "shW": 0.1663,
  "ua": 0.2923,
  "fa": 0.2756,
  "hand": 0.1934,
  "standing": {
   "hipJointCentre": 0.9025,
   "spineBase": 1.0403,
   "midSpine": 1.2421,
   "neckBase": 1.5067,
   "skullPivot": 1.6134,
   "headCentre": 1.6309,
   "headTop": 1.7447,
   "shoulderJoint": 1.395,
   "knee": 0.4872,
   "ankle": 0.07
  }
 },
 "1.98": {
  "H": 1.98,
  "ankle": 0.0792,
  "shin": 0.5044,
  "thigh": 0.4901,
  "heel": 0.0594,
  "ball": 0.1564,
  "toe": 0.0851,
  "leg": 0.9945,
  "stand": 1.0488,
  "hipW": 0.1003,
  "headT": 0.118,
  "headD": 0.1035,
  "headWd": 0.0799,
  "headR": 0.1005,
  "headTop": 0.1362,
  "spineB": 0.1498,
  "lumbar": 0.2194,
  "shY": 0.1659,
  "thor": 0.2926,
  "neck": 0.1331,
  "headCY": 0.0182,
  "headCZ": 0.0079,
  "shW": 0.1881,
  "ua": 0.3307,
  "fa": 0.3118,
  "hand": 0.2188,
  "standing": {
   "hipJointCentre": 1.053,
   "spineBase": 1.2028,
   "midSpine": 1.4222,
   "neckBase": 1.7146,
   "skullPivot": 1.8476,
   "headCentre": 1.8657,
   "headTop": 1.9838,
   "shoulderJoint": 1.5887,
   "knee": 0.5742,
   "ankle": 0.0805
  }
 },
 "2.15": {
  "H": 2.15,
  "ankle": 0.086,
  "shin": 0.5616,
  "thigh": 0.5362,
  "heel": 0.0645,
  "ball": 0.1699,
  "toe": 0.0924,
  "leg": 1.0978,
  "stand": 1.1563,
  "hipW": 0.1098,
  "headT": 0.121,
  "headD": 0.1061,
  "headWd": 0.0819,
  "headR": 0.103,
  "headTop": 0.1396,
  "spineB": 0.1578,
  "lumbar": 0.2311,
  "shY": 0.1747,
  "thor": 0.3123,
  "neck": 0.1528,
  "headCY": 0.0186,
  "headCZ": 0.0086,
  "shW": 0.2042,
  "ua": 0.3591,
  "fa": 0.3386,
  "hand": 0.2376,
  "standing": {
   "hipJointCentre": 1.1568,
   "spineBase": 1.3146,
   "midSpine": 1.5457,
   "neckBase": 1.8578,
   "skullPivot": 2.0106,
   "headCentre": 2.0292,
   "headTop": 2.1502,
   "shoulderJoint": 1.721,
   "knee": 0.6351,
   "ankle": 0.0865
  }
 }
}
```
