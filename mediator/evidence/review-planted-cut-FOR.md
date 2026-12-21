# Argument FOR: the planner can reproduce real cutting mechanics

**Position.** The results don't show that the claim is already met. They show that the claim's central mechanism is right, and that the failures are of two kinds that can both be fixed:

- the fitted body drifts away from the plan, which is an implementation problem in the fitting layer;
- several pass lines are defined in a way that a real athlete would fail too.

## 1. A controlled experiment supports the core mechanism

The clearest evidence is the comparison between versions 1 and 2, because only one thing changed between them:

- **Version 1 (no floor loading):** 10 falls and 2 slips, with exit share out of range in 10 of 21 cases.
- **Raising the push without loading the floor:** made things worse, with falls in 14 and then 19 of 21 cases.
- **Version 2 (floor loading added):** falls dropped to 1, slips to 0, and exit share was in range in 19 of 21.

The claim's specific mechanism is this: the centre of mass drops into the plant, so the floor pushes back harder, so the friction limit rises and the foot can push sideways harder. Version 2 adds exactly that mechanism and nothing else, and the failures largely disappear. Simply asking for more push fails. Because the system is deterministic, none of these differences is noise.

Everything the planner controls directly passes in all 21 cases, across 45–180° and 3–6 m/s:

- **Plant contact time:** −1% to +2% of target.
- **Pelvis turn at the plant:** within 0.01 rad of 0.45 × the turn angle.
- **Direction after launch:** at most 3.4° off.
- **First visible brake:** 25 to 83 ms after the stick flick.

## 2. The force overshoot looks like a measurement artefact, not a demand from the plan

This is the hardest result for my side, so I'll take it head on. The planned horizontal peak is 1.80 body weights everywhere. The drawn body peaks at up to 4.32. There are four reasons to think this comes from the fitting layer and the way it is measured.

**Differentiating twice at 120 Hz amplifies tiny position errors.** If the drawn centre of mass jumps by just 1 mm for a single frame, the second difference reads 2 × 0.001 × 120² ≈ 29 m/s², which is about 2.9 g of fake acceleration. The biggest overshoot (4.32 − 1.80 ≈ 2.5 g) needs less than 1 mm of single-frame jitter. Springs on the pelvis, trunk and arms, plus two-bone IK snapping at reach limits, easily produce that much.

**The spikes are short.** They last under 0.05 s, which is fewer than 6 frames. That is the signature of a transient, not of sustained force. The judge agrees: no slip was logged.

**The pattern doesn't fit "the plan asks too much".** The 45° cut is the easiest manoeuvre, yet it shows drawn peaks of 3.88–3.99. Meanwhile the 180° cut at 3 m/s, which has the most braking to do, shows only 1.93. If the plan were demanding too much, the overshoot would grow with the work done, and it doesn't.

**Real force-plate peaks are filtered; these are not.** The reference values come from low-pass-filtered force-plate data. Pass line 6 compares them with an unfiltered second derivative of a drawn body. That is not a like-for-like comparison.

To the author's question "is the body following the plan, or are two models running side by side": currently, partly two. That is a consistency bug with a known fix, not a flaw in the architecture. The fix is to make the fitted body's centre of mass a hard task in the IK and pelvis solve, instead of letting springs approximate it.

## 3. The structure is physically right

The author asks whether "plan the centre of mass, then fit a body" fits the goal that movement must come from what the body parts actually do. Physics answers this directly: the centre of mass moves only because of external force. Its acceleration equals the ground reaction force divided by mass, minus gravity.

That means a centre-of-mass plan whose horizontal push is limited by the friction cone (0.9 × μ × floor push-back) is a ground-force plan. The planner owns exactly the quantity that real physics says drives the body. What the limbs decide is where and when that force can act: foot placement, leg reach and joint limits. That split is the standard one in legged robotics, where a centroidal plan is followed by a whole-body controller. The missing piece here is that the planner should be told about reach. That is a feedback link to add, not a reason to turn the structure upside down.

## 4. The two exit-share failures are a target problem

Both exit failures are at 6 m/s (90° and 120°), the one speed where the denominator is an extrapolated design estimate. Here is a rough momentum budget for the plant. It is my estimate, assuming a half-sine force profile with about 2.0 body weights vertical and 1.8 horizontal at peak, which averages roughly 1.15 g horizontal.

**90° (0.30 s plant).** The plant can change velocity by about 1.15 × 9.81 × 0.30 ≈ 3.4 m/s.

- The target exit is 0.745 × 4.79 ≈ 3.57 m/s, all of it in the new direction.
- Even starting the plant at zero speed, that needs more than the plant can supply.
- At 4.5 m/s entry, the target is 3.35 m/s, which just fits. That case passes.

If you use the literature's real average braking force (0.87 body weights), the plant can only supply about 2.6 m/s, so the target is even further out of reach. Either the real 72–77% figure comes from lower approach speeds, or real athletes spread the turn over several steps.

**120° (0.376 s plant).** To leave at about 3.07 m/s, the plant must be entered at about 1.8 m/s or less. From 4.5 m/s that is reachable. From 6 m/s, a single braking step can't shed that much speed.

So the failures sit exactly where the targets assume one braking step does more than the reference forces allow. The system is obeying physics that the targets ignore.

## 5. Knees and the real-play recordings

**Knees.** I'll concede that the knees bend deeper than the references. But several things point away from a fundamental problem:

- The references come from other athletes; the brief's own contact-time source is a study of soccer men. The figure here is 1.98 m tall and 98 kg, cutting at up to 6 m/s, so deeper flexion at higher speed is expected.
- The deepest bends happen at the highest speeds.
- At 45° the plant knee is 0.31–0.49 rad, well under the 1.1–1.2 reference. That reference comes from sharper cuts and shouldn't be applied at every angle.
- Knee depth depends directly on how far the plan drops the centre of mass into the plant, so it can be tuned.

**Recordings.** These are the weakest evidence for my side. One 79° cut producing 8 catch steps looks like a feedback loop, for example the cut being triggered again and again by jittery stick input near the 35°-in-33 ms threshold. A shortfall in mechanics would produce a graded deficit, not 8 catches in one cut. That's a guess until someone looks at a trace.

## 6. Where my case is honestly weak

- **The claim as written is not met yet.** It specifically promises that the drawn body won't exceed real forces, slip, fall or overstretch. Drawn force peaks, knee depth, 4 catches, 1 fall and both recordings all fail today.
- **Section 2 is an argument, not a measurement.** My explanation of the force spikes is plausible but untested. If filtering doesn't remove them, the "two models" concern stands.
- **Some passes are partly built in.** The planner sets contact time directly, so passing that line mostly shows that the drawn body didn't undo the plan.
- **Real play is worse than the test sweep.** Both recordings show the drawn centre of mass behind the rear heel more often than without the planner (22.7% against 15.1%, and 17.8% against 12.9%). The fitting layer is also fragile: turning the pelvis early caused 8 falls.

## (1) What I would measure next

1. **How far the drawn body departs from the plan.** Log drawn centre of mass minus planned centre of mass every frame. Then recompute the drawn body's forces with a force-plate-style low-pass filter (around 20–50 Hz), and check whether the spikes line up with foot switches, catch lifts or IK reach-limit frames.
   - If filtered peaks fall to about 1.9 or below and the drift is small, the force objection goes away.
   - If not, the author's "two models" concern is right.
2. **How the speed change is shared across the steps.** For 90° and 120° at 4.5 and 6 m/s, record the speed at plant entry and the speed change in the penultimate step, the plant and the exit step. Compare each with what friction allows: μ × floor push-back, added up over the contact.
   - That settles whether the 0.745 and 0.68 targets can be reached at all.
   - It also shows whether one extra braking step at 6 m/s would fix both failures.
3. **Where the deep knees come from.** Sweep the planned drop of the centre of mass and the distance from the planted foot to the centre of mass separately, and see which one the knee depth follows. That tells you whether the plan asks too much or the leg fitting is the problem. Alongside this, replay recording 2 with a trace of the stick and the cut detector to see whether the cut was triggered repeatedly.

## (2) Test targets I think are unrealistic or wrongly defined

- **#6, peak forces measured on the drawn body:** wrongly defined. It compares an unfiltered double derivative at 120 Hz with filtered force-plate data. It also leaves only 0.1 body weight of margin over a plan that already runs at the 1.8 cap. The knee part of this line is also wrong: references from 90–180° cuts on smaller athletes are applied at every angle, including 45°.
- **#2, exit share:** unrealistic at 6 m/s. The shares don't change with speed, the denominator is a design estimate, and at 90–120° the target needs more speed change than the system's own friction model allows from one plant (my estimate in section 4). The share should be measured against speed at plant entry, or the number of braking steps should be allowed to grow with speed.
- **#1, plant contact time:** the reference is less certain than the 15% tolerance. At 180° the fitted value is 0.51 s, while Falch 2020 measured 0.30–0.33 s. Passing within 2% proves the system hits whatever number it is given, not that the number is right.
- **#7, centre of mass behind the rear heel:** this measures the wrong thing. Hard braking puts the centre of mass behind the support, so better braking will raise this number. "Rear" is also ambiguous once a 180° turn reverses direction. The line should count falls and slips, not braking posture.
- **#5, zero catch steps:** probably too strict at 180° and at 6 m/s. Real athletes take adjustment steps there. A better line would separate catch steps that look like real adjustment steps from ones where the leg is overstretched.