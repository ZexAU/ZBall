# Character rig handoff: Hybrid low-poly body for the motion sandbox

From the character style lab, 15 Dec 2026. Style chosen: **Hybrid**.
Lab: https://claude.ai/artifact/Gwt62GBiBDXXPLczQZKNLS

## What it is

- One skinned mesh per player: flat-shaded low-poly, 1,520 triangles, one material, 19 bones.
- Bones use standard humanoid names, ready for glTF, Unity or Godot humanoids:
  `pelvis, spine_01, spine_02, neck_01, head`, then for each side (`_l` = the figure's left, +X):
  `thigh, calf, foot, ball, upperarm, lowerarm, hand`.
- Each frame, an adapter turns the joint object `J` into bone rotations. Animation (`computeJ`) and the ragdoll (`ragdollJ`) feed it the same way.
- **Appearance only (Part B).** It reads `dims()` fields and `J`, and writes neither. Bone lengths, joint centres, IK, limits, masses, `footPts()` and the physics are untouched.

## Install (3 steps)

1. Paste `character-rig.js` into the sandbox's module scope, after `dims()` and the helpers (`V`, `TAU`, `clamp`).
2. Replace `buildRig()` and `drawJ()` with:

```js
let body=null;
function buildRig(){
  if(body){scene.remove(body.mesh);body.dispose()}
  body=CharacterRig.makeBody(D,{H:P.H,W:P.W??98,A:P.A},1,true,CharacterRig.STYLES.hybrid);
  body.mesh.material.color.set(0x9a6845);   // skin tone, any colour
  scene.add(body.mesh);
}
function drawJ(J){body.update(J)}
```

3. Delete the old `M` materials, the `R` shapes and the visor. `place()` can stay because nothing else depends on it.

Arguments to `makeBody(D, build, detail, features, style)`:
- `detail`: 0, 1 or 2 (Low, Mid, High). Hybrid at Mid is 1,520 triangles.
- `features`: turns the nose and ears on or off.

When height, wingspan or weight changes, call `buildRig()` again. Changing weight only needs the mesh rebuilt, not a reset.

## Tested in the lab

- **Poses:** stand, walk, jog, sprint, defence, jump (arms overhead), backflip tuck, spin, juke and ragdoll. Nothing collapses at the shoulders, hips or knees.
- **Builds:** from 1.75 m / 140 kg to 2.20 m / 80 kg, wingspan 1.00–1.12.
- **glTF:** exports and loads back intact: 19 bones, names and skin weights, 54 KB per player. Call `body.restPose()` before exporting so the file's rest pose is the bind pose.
- **Cost:** about 0.01 ms per player per frame for the skinning update, against about 0.06 ms for the motion code.

## How weight works

- At a fixed height, girth grows with √weight, relative to 1.98 m / 98 kg (mass ≈ length × girth²).
- Body parts take different shares. The waist and belly gain the most. Thighs and upper arms gain about average. Forearms and calves gain less. Hands, feet and head barely change.
- Weight never moves a joint.

## Requests for the physics side

1. **Body mass setting `P.W`** (kg, default 98, about 65–155), next to `H` and `A`, with a slider, and included in `settingsLine()`. The install code already reads it, falling back to 98. Physics can ignore it, unless you want absolute mass to affect jumps or grip.
2. **Per-limb twist axes in `ragdollJ()`.** It sets `fl[s] = PL` and `side[s] = CL` for every limb. The skinned mesh reads these as limb twist, so the limbs twist slightly wrong when he falls. Suggested:
   - `side[s]`: from the plane of shoulder, elbow and wrist.
   - `fl[s]`: from (heel → ball) × up.
3. **Resting arm angle should widen with girth.** Add a rest-abduction offset in `armTarget()`, for example up to about +0.15 rad at the heaviest builds, driven by `P.W`. Above about 130 kg the arms currently hang inside the torso.
4. **For your information: physics flags with several builds running.**
   - Slips fire often when braking out of a sprint at the lane ends (needing 1.0–1.4× grip).
   - "Bad foot placement" fires often in defensive slides (5–25 cm).
   - They may be expected, but worth checking whether the thresholds are too sensitive.
5. **Contract.** Please keep `buildRig()` and `drawJ(J)` as the only appearance entry points, and keep the `dims()` field names and `J` field names stable. The rig depends on exactly those.

## Not done yet (next for the character side)

- Clothing (jersey, shorts, shoes) as layers on the same skeleton.
- Sticker faces on the reserved front of the head.
- A glTF download button. The artifact viewer blocks downloads, so it waits for a local or game build.
