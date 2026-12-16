# Against: the evidence doesn't support the claim, and the current setup can't show that it holds

**Bottom line:** The claim is that the system reproduces real cutting mechanics without the drawn body exceeding real forces, slipping, falling or overstretching. The results contradict that directly in several places. The things that do pass are mostly things the planner controls directly, so passing them doesn't show that real mechanics come out of the system.

## 1. The passes are mostly the plan scoring itself

- **Contact time** (−1% to +2%), **pelvis angle** (within 0.01 rad), **direction after launch** and **visible brake** are all set by the planner. The version without floor loading also matched contact time within 2%, while its exit speeds were badly wrong and it had 10 falls. So contact time can't tell a working system from a broken one.
- Target 6 says forces are "measured on the drawn body". The other targets don't say what they are measured on. If exit share is read off the planned centre of mass, then 19 of 21 exit passes tell us nothing about the drawn body.

## 2. The drawn body isn't doing what the plan says (the "two models" worry is real)

- The plan caps horizontal push at 1.8 body weights (BW). The drawn body reaches **1.79–4.32 BW**. Every case in the per-case table fails the 1.9 BW limit, the lowest at 1.93.
- Divide each row's peak horizontal by its peak vertical: every row comes out between **1.10 and 2.1**. With grip μ = 1.0, nothing above 1.0 is possible. The peaks may not happen at the same instant, so this is only a rough check, but it fails everywhere. Example: 45° at 4.5 m/s gives 3.99 horizontal over 2.00 vertical.
- "Zero slips" only holds because the slip judge ignores anything shorter than 0.05 s. That's 6 physics steps, which is a quarter of a 45° plant. A 4 BW sideways push on a 2 BW vertical load is a slip however short it is. Here the judge is hiding the failure it exists to catch.
- **The force pattern is the wrong way round compared with real players.** In a real first braking step, vertical peaks at 3.97 BW and horizontal at 1.84, a ratio of about 0.46. A real jump stop runs about 0.68. The plan asks for 0.9 of grip on only about 2 BW vertical. The drawn body then delivers too little vertical and far too much horizontal. Real players get their sideways force by loading the floor much harder. This system pushes sideways close to the grip limit on a light load.

## 3. Knees and overstretch point to a plan the legs can't follow

- In the tabulated cases, **no plant knee is within the reference range**. At 45° the plant knee is 0.31–0.49 rad, almost straight, against a reference of 1.1–1.2. The brief's headline ("up to 1.25–1.49") leaves this out. From 90° up, plant knees are too deep. Only one penultimate knee is in range (180° at 4.5 m/s, 2.08).
- Here is a consistent story, though it is still a hypothesis. At 45° and 60° the plan moves the centre of mass sideways faster than the foot can follow. The leg straightens, inverse kinematics runs out of reach, the pelvis spring snaps, and you get a force spike and a catch step. That fits the overstretch catches at 45° and 60° at 6 m/s and the 3–4 BW spikes at 45°. Deep knees at 90° and above are the same problem the other way round: the centre-of-mass path ignores leg length.
- The early pelvis turn had to be switched off because it caused 8 falls. Real players do turn early. If the drawn body falls when it does what athletes do, its balance doesn't come from the plan.

## 4. Real play is worse than the sweep

- **Recording 1:** 2 falls in 5 cuts, both slips. **Recording 2:** 8 catch steps in a single 79° cut.
- The centre of mass is behind the rear heel more often with the planner than without it: 22.7% against 15.1%, and 17.8% against 12.9%. On target 7 the planner makes things worse.
- The sweep uses one clean stick flick from a steady speed, run once per case. Because the system is deterministic, 21 runs say nothing about sensitivity to flick timing, frame phase or stick paths near the 35°/33 ms threshold. Real input does exactly that.

## 5. On the architecture

The goal is that "movement must come from what the body parts actually do". This system does the reverse: the centre of mass is authored first and the body is fitted afterwards. Nothing feeds back from the body to the plan, so the judge records failures after the fact and can't prevent them. Catches, knees outside the reference range and force spikes are all signs of the fitter trying to make an impossible plan look possible.

## Where my side is weak

- The trend is clearly good. Exit share went from 11 of 21 to 19 of 21 in range, falls from 10 to 1, and the brake shows within 100 ms in every case. Floor loading did real work.
- The force spikes could be partly a measurement artefact. If ground force is taken from the drawn centre of mass by finite differences at 120 Hz, one pelvis step gets amplified. Real force-plate data is low-pass filtered. If the spikes disappear after the same filtering, my strongest point gets much weaker.
- Centre-of-mass-first planning isn't wrong in principle; robot walkers use it. My objection is to this version, which plans without footholds, leg reach or feedback. A planner that chooses footholds and the centre-of-mass path together under those limits could succeed.
- Several misses may come from bad targets rather than a bad system (see below). That counts against the claim as written, but not necessarily against the approach.

## (1) What I'd measure next

1. **Plan against body, frame by frame.** Log how far the drawn centre of mass drifts from the plan in each phase. Log grip use (horizontal ÷ vertical) every frame with no 0.05 s grace, after a filter like a force plate's (about 15–20 Hz). Check the angle between the implied force and the line from the stance foot to the centre of mass: if they don't line up, the legs aren't producing the movement. This answers "two models?" directly.
2. **An impulse budget for each case.** Log the speed going into the plant. From contact time, μ and the planned vertical profile, work out the best exit speed physics allows, and compare it with the target. A rough estimate for 90° at 6 m/s: assume the 1.8 BW peak is shaped like half a sine wave, so it averages about 1.15 BW. That gives about 3.5 m/s of total velocity change in 0.307 s. The bottom of the target band, 3.19 m/s in the new direction, is then only reachable if the body enters the plant below about 1.4 m/s. The misses at 90° and 120° at 6 m/s are probably the plan hitting its own force cap. And at 4.5 m/s it is unclear how the passing 90° case gets through.
3. **Robustness.** Jitter each sweep case (flick timing across frames, flick angle ±10°, re-flicks mid-cut, flicks near the 35°/33 ms threshold). Record far more real-play cuts than 6, and report catches and falls per cut with an error range.

## (2) Targets that are unrealistic or wrongly defined

- **Target 1 (contact time ±15% of the fitted formula):** this is an input, not a test. The tolerance is also narrower than the disagreement between studies. Falch 2020's measured players are 26–45% below the formula at every angle, so real people would fail it.
- **Target 2 (exit share):** the denominator is a design guess, not a measurement, and the reference shares come from different studies with different definitions of approach speed. Combined with the contact times from target 1 and μ = 1.0, it is barely possible or impossible at 90–120° from high speed. It should be scored on speed measured going into the plant, or on impulse.
- **Target 5 (slip definition):** the 0.05 s grace makes it blind to exactly the spikes that matter. "Zero catches" in every case may also be unrealistic: a real player coming into a 180° turn at 6 m/s takes extra braking steps. The target should separate legitimate stutter steps from overstretch recoveries.
- **Target 6 (forces and knees):** it only sets upper limits. A body that barely loads the floor passes the vertical limit, even though real braking peaks are around 4 BW. It needs a per-frame grip ratio, impulse checks and lower limits. The 1.9 BW horizontal cap is barely above one study's mean peak (1.84), so it leaves no room for differences between players. A single plant-knee range of 1.1–1.2 rad across 45°–180° is almost certainly wrong at 45°. Penultimate-step references "from about 60°" shouldn't be applied to the 45° cases.
- **Speed range generally:** 6 m/s into 135–180° is outside the reference data; the real 180° arrives at 2.68 m/s. The populations also differ: soccer players against a 1.98 m, 98 kg basketball player. Those targets are extrapolations, not references.
- **Target 7:** two recordings with 6 cuts between them are too few for "no catches, falls or slips" to mean anything either way.