# Brief 2: Starting, stopping, turning and cutting

Dec 15, 2026 @CJ

## Placeholder check

Three of the six placeholders need changing: braking is too strong as a sustained value, the trunk lean cap is too low for the first steps, and the cut timing should scale with angle and include a braking step before the plant. H = body height. Values marked \[est.\] are my own fits or arithmetic on the cited numbers.

| Quantity | Current | Recommended | Verdict | Main source |
| --- | --- | --- | --- | --- |
| Start acceleration | 4 + 0.45 × vmax m/s² (7.8 at 8.5 m/s) | a0 = vmax / τ, τ = 1.15–1.2 s (7.1–7.8 m/s² for vmax 8.0–9.3). Acceleration then falls linearly with speed: a = a0 (1 − v / vmax) | Close but 3–8% high, and it rises with vmax where the data stay flat | [Dobbin 2022](https://e-space.mmu.ac.uk/628517/3/Sprint%20mechanical%20properties%20of%20professional%20rugby%20league%20.pdf), [Li 2025](https://ojs.srce.hr/index.php/kinesiology/article/view/34245/17882), [Samozino 2016](https://scispace.com/pdf/a-simple-method-for-measuring-power-force-velocity-497qtuipgy.pdf) |
| Braking | 6.5–11 m/s² | Average over a stop 4.2–5.3 m/s²; instantaneous peak 8.4–10.3 m/s²; braking ramps up, early 3.8–4.7 and late 5.5–6.2 m/s² | Peak range is right; too high as a sustained value (a stop from 8.5 m/s would take 4.5 m instead of about 7 m) | [Harper 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351), [Chen 2024](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11812162/), [Lin 2025](https://e-space.mmu.ac.uk/641040/1/ejsc.70014.pdf) |
| Lean from acceleration | 0.9 × a / g, cap 0.45 rad | Trunk segment: 0.86, 0.77, 0.72 rad at toe-off of steps 1–3. Fit \[est.\]: trunk lean = lean\_steady(v) + 0.61 × √(a / a0). The 0.45 rad cap fits the whole-body force line (asin of RFmax ≈ 0.45), not the trunk | Cap too low for the trunk in the first 3–5 steps | [Standing & Maulder 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5358026), [Haugen 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6655540) |
| Cut timing | 0.12 s plant + 0.18 s push-off (0.30 s) | Final plant contact ≈ 0.10 + 0.0023 × angle(°) s \[est. fit\]: 0.20 s at 45°, 0.30 s at 90°, 0.51 s at 180°. Add a penultimate braking contact of 0.19–0.20 s before a 90° cut | Right for 90°, too long for 45°; missing the braking step | [Dos'Santos 2021a](https://salford-repository.worktribe.com/OutputFile/1486606), [Dos'Santos 2021b](https://pmc.ncbi.nlm.nih.gov/articles/PMC8363537) |
| Plant split (brake vs push) | 0.12 / 0.18 s | No measured split found. Speed within a 90° plant falls 0.63 m/s, then recovers 0.43 m/s, so keep a 40:60 split as a placeholder | Unverified | [Suzuki, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/5662/5154) |
| Pelvis drop in plant | 0.05 × H | About 0.03 × H during the plant (4.9 cm, 42% → 39% of height; men 2.9 cm, women 6.9 cm), from a pelvis already lowered on the approach | Slightly high; n = 6 in-game cuts only | [Sasaki 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4519200) |

## 1. Acceleration from standing

Team-sport athletes from a standing start take steps of about 1.0, 1.1 and 1.3 m at roughly 4.5–4.7 steps/s, with the trunk leaning 0.86 rad (49°) from vertical at the first toe-off. No open source gives a step-by-step table for steps 4–8 in team-sport athletes, so those rows use track sprinters' 4-step averages.

### Step by step

| Step | Step length (m) | Step freq (Hz) | Contact (s) | Flight (s) | Step speed (m/s) | Trunk lean from vertical, toe-off | Population (n) | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.98 | 4.53 | 0.180 | 0.042 | ≈4.4 \[est. SL×SF\] | 49° (0.86 rad) | Team-sport men, split standing start (10) | [Standing & Maulder 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5358026) |
| 2 | 1.12 | 4.74 | 0.160 | 0.049 | ≈5.3 \[est.\] | 44° (0.77 rad) | same | same |
| 3 | 1.27 | 4.67 | 0.150 | 0.063 | ≈5.9 \[est.\] | 41° (0.72 rad) | same | same |
| 1–3 (per step) | ≈1.05 \[est. stride/2\] | — | 0.17–0.23 | 0.05–0.06 | hip 5.4–6.0 at step-3 toe-off | — | Field-sport men, standing (20) | [Murphy, Lockie & Coutts 2003](https://pmc.ncbi.nlm.nih.gov/articles/PMC3963247) |
| 1–4 mean | 1.18 \[est.\] | 4.65 | — | — | 6.5 at end of step 4 | — | Track sprinters, blocks (12) | [Nagahara 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5450322) |
| 5–8 mean | 1.58 \[est.\] | 4.77–4.87 (peak at step 8) | — | — | 8.3 at end of step 8 | — | same; freq from soccer (37) and sprinters | Nagahara 2017; [Murata 2018](https://www.mdpi.com/2075-4663/6/4/169); [Nagahara 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4133722) |
| 17–20 | 1.83 | — | 0.047 s shorter than steps 1–4 | 0.045 s longer | 8.54 | — | Soccer players (37) | Murata 2018 |
| ≈25 (max speed) | 2.03–2.10 | — | 0.090 | — | 10.0 | ≈14° (0.24 rad) | Track sprinters (12) | Nagahara 2014, 2017 |

Track sprinters' acceleration has two breakpoints, at step 4.4 ± 0.9 and step 14.1 ± 2.0, where the trunk and step pattern change ([Nagahara 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4133722)). Rugby players from standing reach 3.4–3.6 m/s in step 1, the same as sprinters from blocks, but gain less speed over the first three contacts (2.5–2.6 against 3.3 m/s; [Wild 2018](https://cronfa.swansea.ac.uk/Record/cronfa40694/Download/0040694-12062018135404.pdf), n = 48).

### Speed curve (force-velocity profile)

Speed from standing follows v(t) = vmax (1 − e^(−t/τ)), so a0 = vmax / τ and acceleration falls linearly with speed ([Samozino 2016](https://scispace.com/pdf/a-simple-method-for-measuring-power-force-velocity-497qtuipgy.pdf)).

| Population (n) | F0 = a0 (m/s²) | V0 (m/s) | τ (s) | RFmax | Source |
| --- | --- | --- | --- | --- | --- |
| Junior male basketball (19) | 7.58 ± 1.19 | 8.82 ± 0.65 | 1.16 \[est. V0/F0\] | — | [Li 2025](https://ojs.srce.hr/index.php/kinesiology/article/view/34245/17882) |
| Pro rugby league, forwards / backs (132) | 7.7 / 7.8 | 8.93 / 9.27 | 1.16 / 1.19 \[est.\] | 44.5–45.5% | [Dobbin 2022](https://e-space.mmu.ac.uk/628517/3/Sprint%20mechanical%20properties%20of%20professional%20rugby%20league%20.pdf) |
| Female soccer (116) | 7.1 | 8.03 | 1.10 | — | [Vescovi & Jovanović 2021](https://www.frontiersin.org/articles/10.3389/fspor.2021.629694) |
| Elite track sprinters (9) | ≈8.1 \[est.\] | 10.05 | 1.24 | — | Samozino 2016 |
| National-team men, many sports (666) | 7–10 | 7.5–11 | — | 41–52% | [Haugen 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6655540) |
| Basketball + volleyball (99) | 12.96 (median; implausible, IQR to 28) | 7.97 | — | 0.50 | [2024 COD study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11595913/) |

Gate-timed tests miss about 0.3 s of the start: matching Standing & Maulder's 5 m in 1.10 s with vmax 8.5 and τ 1.15 needs that offset \[est.\]. Basketball players test at 5 / 10 / 20 m in about 1.05–1.07 / 1.78–1.83 / 3.08–3.16 s ([Morrison 2022 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9213321/table/Tab7)).

### What happens in real basketball games

Players rarely reach test speeds in games: peak game speed is 5.6–6.7 m/s, and court tracking shows peak accelerations of 3.1–4.6 m/s². Tracking systems smooth these heavily, so they understate true peaks.

| Quantity | Value | Population (n) | Source |
| --- | --- | --- | --- |
| Max game speed | guards 6.67, centres 5.92 m/s | Experienced men, 15 Hz GPS (25) | [Puente 2017](https://pubmed.ncbi.nlm.nih.gov/27467516/) |
| Peak game speed | 5.6–6.1 m/s | Euroleague reserve team, LPS (13) | [García 2020](https://jssm.org/jssm-19-256.xml%3EFulltext) |
| Peak game acceleration | centres 3.1–3.2, forwards 3.3–3.4, guards 3.4–3.5 m/s² | Elite U18 men, 20 Hz LPS (94) | [Vázquez-Guerrero 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6720027/) |
| Mean peak acceleration | guards 4.55 m/s² | U18 women (48) | [Reina 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6680831) |

## 2. Deceleration and stopping

A maximal stop takes about 3 steps from 4.4 m/s and 6–7 steps from 7+ m/s, covers 3–8 m in 1.0–2.0 s, and averages 4.2–5.3 m/s². Braking is stronger than accelerating: instantaneous peaks reach 8.4–10.3 m/s², and in soccer games peak decelerations exceed peak accelerations.

### Stopping distance, time and steps

Two groups of studies disagree on average deceleration, so both are shown. Graham-Smith's laser data give 3.3–3.4 m/s²; the radar studies give 4.2–5.3 m/s².

| Approach speed (m/s) | Distance (m) | Time (s) | Steps | Avg decel (m/s²) | Peak decel (m/s²) | Population (n) | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4.4 | 2.93 | — | ≈3 | 3.3 \[est. v²/2d\] | — | Men, laser (9) | [Graham-Smith 2018](https://commons.nmu.edu/cgi/viewcontent.cgi?article=1394&context=isbs); steps from [Harper slides](https://sprinz.aut.ac.nz/__data/assets/pdf_file/0010/977059/Keynote-Deceletation_Damian-Harper.pdf) |
| 5.8 / 6.7 | 4.94 / 6.61 | — | — | 3.4 \[est.\] | — | same | same |
| 7.2 | 7.93 | — | ≈6 | 3.3 \[est.\] | — | same | same |
| 5.31 / 6.61 / 7.70 | 3.03 / 5.04 / 7.76 | 1.01 / 1.35 / 1.67 | — | 4.74 / 4.55 / 4.21 | — | Collegiate men, radar (18) | [Chen 2024](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11812162/) |
| 7.05 | 6.87 | 1.97 | 7.2 ± 1.5 | 4.87 | 6.15 | Team-sport men, radar + force plates (32) | [Lin 2025](https://e-space.mmu.ac.uk/641040/1/ejsc.70014.pdf) |
| 7.17–7.35 | 6.53–6.86 | 1.47–1.50 | — | 4.39–4.44 (early 3.8, late 5.5–6.0) | 8.40–8.48 | University team-sport athletes, radar (38) | [Harper 2022 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351); [Harper 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12913331/) |
| 8.68 | 7.62 | 1.52 | — | 5.28 (early 4.7, late 6.2) | 10.25 | Faster team-sport athletes (n not shown) | Harper 2020 data, via [slides](https://sprinz.aut.ac.nz/__data/assets/pdf_file/0010/977059/Keynote-Deceletation_Damian-Harper.pdf) |

Game data from other sports: soccer peak decelerations are −5.7 to −6.3 m/s² against accelerations of 4.4–4.7 m/s², and AFL players in a maximal braking drill shed 8.0 m/s in 2.1 s with a mean peak of −5.3 m/s² ([Harper 2022 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351)). No study reports peak in-game deceleration for male basketball players; they report only counts beyond ±2 m/s² (about 10 of each in the busiest minute; [García 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8919871), n = 13).

### Braking steps and posture

The first braking steps are short contacts (0.14–0.16 s) and the later ones lengthen past 0.22 s, as the knee sinks from 35° at touchdown to 93°. I found no measured backward trunk angle while braking. The force vector tilts back about 22–25° from vertical, which matches atan(a/g) for a 4.4–4.9 m/s² deceleration.

| Quantity | Value | Population (n) | Source |
| --- | --- | --- | --- |
| Contact time, braking steps 1–6 | 160, 150, 170, 225, then 225+ ms | Not named on slides | [Harper slides](https://sprinz.aut.ac.nz/__data/assets/pdf_file/0010/977059/Keynote-Deceletation_Damian-Harper.pdf) |
| First braking step contact | 0.14 ± 0.03 s | Team-sport men (32) | [Lin 2025](https://e-space.mmu.ac.uk/641040/1/ejsc.70014.pdf) |
| Knee flexion, first braking step | 35° at touchdown, 93° peak | same | same |
| Ground force, first braking step | peak vertical 3.97 BW, horizontal −1.84 BW | same | same |
| Force vector tilt backward | mean 22°, peak 25° from vertical \[est. asin of 0.38 and 0.43\] | same | same |
| Foot ahead of COM at braking contact | 0.39 / 0.40 / 0.44 m at 3.6 / 5.8 / 6.5 m/s approach | One soccer player | Jordan et al., via Harper 2022 review |
| COM during a 13 m stop | 30 cm behind the foot; COM height 86 cm; forward-back excursion 48 cm | Adults (16) | Cesar & Sigward, via Harper 2022 review |
| Steps braking into a turn (20 m approach) | 2.9 at 45°, 5.4 at 90°, 6.3 at 180° | Soccer (23) | via Harper 2022 review |

## 3. Turning while running

On wide bends (r ≈ 38–45 m) the mean whole-body lean comes within 0.3–2° of tan(lean) = v² / (g r), with a ±2.5–4° sway on top that alternates each step. On tight curves (r ≤ 3.5 m) the formula and the measurements part ways, because the centre of mass (COM) runs on a smaller radius than the feet and the torso leans less than the whole body. Predicted values below are my arithmetic, atan(v² / g r) with g = 9.81.

### Lean against the prediction

| Study (n) | Radius (m) | Speed (m/s) | Measured lean | Predicted | Difference | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Male sprinters (7) | 37.72 | 9.36 | Touchdown: inside leg 10.3°, outside 15.2°, mean 12.75° | 13.3° | −0.6° | [Churchill, Salo & Trewartha 2015](https://core.ac.uk/download/42540482.pdf) |
| Sprinters, lane 2 (9) | 37.72 | 9.32 | mean 12.5° | 13.2° | −0.7° | [Churchill, Trewartha & Salo 2018](https://core.ac.uk/download/145638032.pdf) |
| same, lane 5 | 41.41 | 9.33 | mean 11.8° | 12.1° | −0.3° | same |
| same, lane 8 | 45.10 | 9.53 | mean 10.55° | 11.6° | −1.0° | same |
| Soccer players (8) | 3.5 | 5.4 (probably approach speed) | Torso about 22–23° | 40.3° | about −17° | [Smith, Brice & Dyson 2007](https://www.jssm.org/suppls/10/Suppl.10.44-46.php) |
| Men (13) | 2.5 | 3.6 (COM) | Ground-force angle 36.5° from vertical (a force angle, not a body angle) | 27.8° | +8.7°; matching it needs a COM radius of about 1.8 m \[est.\] | [Luo & Stefanyshyn 2012](https://cob.silverchair.com/jeb/article-pdf/215/24/4314/1871868/4314.pdf) |
| Walking (5) | 0.5–2.0 | — | Body tilt about 21° at 0.4 g | 21.8° | about −1° | [Imai 2001](https://www.doi.org/10.1007/S002210000533) |

On the straight, the same sprinters sway ±3.5–4° each step ([Churchill 2015](https://core.ac.uk/download/42540482.pdf)). The bend adds the inward mean lean on top of that sway, so the outside-leg step always leans further in.

### Maximum speed, lateral acceleration and turn rate against radius

Runners hold about 0.5 g sideways at r = 6 m, rising to about 0.9 g at r = 1 m. The tightest turns are the fastest in turn rate (171°/s at r = 1 m) but the slowest in speed. Lateral acceleration and turn rate are my arithmetic (v²/r and v/r).

| Radius (m) | Max speed (m/s) | Speed loss vs straight | Lateral accel | Turn rate | Population (n) | Source |
| --- | --- | --- | --- | --- | --- | --- |
| straight | 7.70 | — | — | — | Recreational men (5) | [Chang & Kram 2007](https://journals.biologists.com/jeb/article/210/6/971/17323/Limitations-to-maximum-running-speed-on-flat) |
| 6 | 5.66 | −26% | 0.54 g | 54°/s | same | same |
| 4 | 5.07 | −34% | 0.66 g | 73°/s | same | same |
| 3 | 4.49 | −42% | 0.69 g | 86°/s | same | same |
| 2 | 3.77 | −51% | 0.72 g | 108°/s | same | same |
| 1 | 2.99 | −61% | 0.91 g | 171°/s | same | same |
| 2.5 | 3.6 | — | 0.53 g | 82°/s | Men (13) | [Luo & Stefanyshyn](https://cob.silverchair.com/jeb/article-pdf/215/24/4314/1871868/4314.pdf) |
| 9.15 | 6.27–6.45 (average over a 17 m arc from a start) | −4 to −6% | about 0.46 g | about 40°/s | U-20 soccer (28) | [Loturco 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7433323) |
| 17.2 | 8.21 (straight 9.12) | −10% | 0.40 g | 27°/s | NCAA sprinters (9) | [Diaz 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11093109/) |
| 36.5 | 8.75 | −4.1% | 0.21 g | 13.7°/s | same | same |
| 37.72 | 9.39 (straight 9.86) | −4.7% | 0.24 g | 14.3°/s | Sprinters (7) | [Churchill 2015](https://core.ac.uk/download/42540482.pdf) |

Chang & Kram fitted v\_curve / V0 = 0.746 × (R g / V0²)^0.363. That fit reaches full speed at R g / V0² ≈ 2.24 (about 13.5 m for V0 = 7.7 m/s), yet Diaz still finds a 10% loss at 17.2 m in faster runners, so the fit underestimates the loss on wider curves \[est.\].

### Inside and outside leg

| Quantity | Inside leg | Outside leg | Population (n) | Source |
| --- | --- | --- | --- | --- |
| Contact time, r = 1–6 m | 0.203 → 0.290 s | 0.190 → 0.261 s (straight 0.159) | Recreational men (5) | [Chang & Kram 2007](https://journals.biologists.com/jeb/article/210/6/971/17323/Limitations-to-maximum-running-speed-on-flat) |
| Step frequency, r = 1–6 m | about 3.72 steps/s, unchanged; steps shorter | same | same | same |
| Contact time, r ≈ 37–42 m | 0.108–0.125 s | 0.096–0.112 s (about 7–13 ms shorter) | Sprinters (6–12 per study) | [Churchill 2015](https://core.ac.uk/download/42540482.pdf), [Alt 2015](https://www.pubmed.gov/25495196/), [Ohnuma 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6006540), [Ishimura 2010](https://ojs.ub.uni-konstanz.de/cpa/article/view/4574/4261) |
| Step length / frequency, r = 37.72 m | 2.16 m / 4.39 Hz | 2.12 m / 4.46 Hz (straight 2.20 m / 4.5 Hz) | Sprinters (7) | Churchill 2015 |
| COM turn during one contact | 4.1° | 2.5° | same | same |
| Peak hip adduction / ankle eversion / hip external rotation, r = 36.5 m | 13.8° / 12.7° / 21.6° | 5.5° / 2.6° / 12.9° (straight 8.8 / 6.6 / 16.7) | Sprinters (6) | Alt 2015 |
| Contact time, r = 6 and 18 m, 2–6 m/s | no difference | no difference | Recreational runners (11) | [Mesquita 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10861085/) |

### Head and trunk lead the turn

The head turns toward the new path about 0.2–0.26 s before the body does, by 15–40°, and gaze leads by about 0.56 s. All of this was measured in walking; I found no running data.

| Quantity | Value | Population (n) | Source |
| --- | --- | --- | --- |
| Head yaw peak before a 90° corner | 240 ± 60 ms ahead of the path; head leads trunk by 0.44 s; peak head yaw 36 ± 11° | Adults walking 1.33 m/s (6) | [Grasso 1998](https://web.math.princeton.edu/~sswang/CB-pediatric/grasso_berthoz98_locomotor-children.pdf) |
| Gaze and head lead over pelvis heading | gaze 557 ms and 27.5°; head 264 ms and 14.8°, regardless of curvature and speed | Walking about 0.8 m/s (10) | [Authié 2015](https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2015.00312/full) |
| Head anticipation, 45–180° turns | starts about 1.1 m before the turn; head yaw vs heading 12.7–40.5° | Walking 1.42 m/s (24) | [Sreenivasa 2008](https://link.springer.com/article/10.1007/s00221-008-1525-3) |

Converted to running \[est.\]: a 0.2–0.26 s lead is about one step at 3.7 steps/s.

## 4. Cutting at 45° and 90°

A 45° cut is one plant of about 0.20 s with almost no speed lost; a 90° cut is a 0.19–0.20 s braking step followed by a 0.25–0.31 s plant, losing about a quarter of the speed. Athletes also turn less than the cone layout asks: the COM path turns about 70% of the nominal angle, and less at higher speed.

### Contact times and speeds

PFC is the penultimate (second-to-last) foot contact; FFC is the final plant.

| Cut | Approach (m/s) | PFC (s) | FFC plant (s) | Speed at FFC → exit (m/s) | Population (n) | Source |
| --- | --- | --- | --- | --- | --- | --- |
| 45° | 5.22 | — | 0.203 ± 0.025 | 5.06 → 5.27 | Male team sport (27) | [Dos'Santos 2021a](https://salford-repository.worktribe.com/OutputFile/1486606) |
| 45° | 5.83 | — | 0.157 ± 0.019 | — | Soccer, men and women | Havens & Sigward 2014, via [Dos'Santos 2018 review](https://salford-repository.worktribe.com/OutputFile/1490896) |
| 45° | 3.95 | — | 0.28 ± 0.03 | — | Recreational soccer men (20) | [Sankey 2020](https://researchonline.ljmu.ac.uk/id/eprint/12401/3/Whole-body%20dynamic%20stability%20in%20side%20cutting%20implications%20for%20markers%20of%20lower%20limb%20injury%20risk%20and%20change%20of%20direction%20performance.pdf) |
| 45° | 2 / 3 / 4 / 5 | — | 0.45 / 0.28 / 0.24 / 0.20 | — | Active women (14) | Vanrenterghem 2012, via review |
| 45° reactive | — | — | 0.23–0.26 (live opponent); 0.42–0.51 (video cue) | — | Elite female basketball (12) | Spiteri 2014/15, via review |
| 60° | 5.83 / 4.49 | — | 0.206 / 0.235 | — | Male basketball (7) | Kimura & Sakurai 2013, via review |
| 90° | 4.51 | — | 0.302 ± 0.039 | 3.43 → 3.29 | Male team sport (27) | Dos'Santos 2021a |
| 90° | 4.58 | 0.202 ± 0.041 | 0.307 ± 0.058 | 3.45 → 3.30 | Male multidirectional (61) | [Dos'Santos 2021b](https://pmc.ncbi.nlm.nih.gov/articles/PMC8363537) |
| 90° | 4.40 | 0.192 ± 0.038 | 0.261 ± 0.045 | — | Female soccer (22) | [Jones, Herrington & Graham-Smith 2016](https://salford-repository.worktribe.com/OutputFile/1494081) |
| 90° | — | — | 0.252 ± 0.059 | — | Soccer | Havens & Sigward 2014, via review |
| 90° into a defensive shuffle | — | — | 0.32–0.35 | — | Female basketball | Spiteri 2015, via review |

In a field test, U17 soccer players slowed from 6.65 to 6.06 m/s for a 45° cut and from 6.40 to 4.25 m/s for a 90° cut, decelerating over 4.3 and 7.1 m ([Hader 2015](https://hrcak.srce.hr/file/206957), [Hader 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4773143), n = 12). Within a 90° plant, speed dips 0.63 m/s and recovers 0.43 m/s before toe-off ([Suzuki, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/5662/5154), n = 20). The COM path turned 30.6° for a nominal 45° cut and 63.4° for a 90° cut ([Havens 2013](https://digitallibrary.usc.edu/asset-management/2A3BF1LG0ZEA), n = 25).

### Body lowering and joint angles in the plant

The knee meets the ground at 15–27° and bends to 50–64°; the penultimate braking step bends much deeper, to about 104°. The only absolute COM drop comes from six in-game defensive cuts. Havens and Dos'Santos disagree on knee flexion at 90°, so both are shown.

| Quantity | 45° | 90° | Population (n) | Source |
| --- | --- | --- | --- | --- |
| Knee flexion at plant contact | 27.4° | 23.5° | Male team sport (27) | [Dos'Santos 2021a](https://salford-repository.worktribe.com/OutputFile/1486606) |
| Knee flexion at plant contact | 25.2° | 14.7° | Soccer (25) | [Havens 2013](https://digitallibrary.usc.edu/asset-management/2A3BF1LG0ZEA) |
| Peak knee flexion, plant | 55.8° | 64.2° (62.5° in n = 61) | Male team sport | Dos'Santos 2021a, 2021b |
| Peak knee flexion, plant | ≈42° \[est. contact + excursion\] | ≈50° \[est.\] | Soccer (25) | Havens 2013 |
| Peak knee flexion, penultimate vs plant | — | 104° vs 62° | Female soccer (22) | [Jones 2016](https://salford-repository.worktribe.com/OutputFile/1494081) |
| Hip flexion at plant contact | 46–53° | 32–47° | Soccer, team sport | Havens 2013, Dos'Santos 2021a |
| COM height at contact → lowest → toe-off | 42% → 39% → 42% of H; drop 4.9 ± 2.5 cm (men 2.9, women 6.9) | angle not set | In-game defensive cuts (6) | [Sasaki 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4519200) |
| COM height and performance | Lower COM in the plant goes with sharper cuts and faster 505 times (r = 0.54); no raw heights |  | Women (36); college basketball men (14) | [DeRosia 2023](https://digitalcommons.wku.edu/ijesab/vol8/iss11/49), [Sasabe 2022](https://www.jstage.jst.go.jp/article/ijshs/20/0/20_202205/_article/-char/en) |

### Foot placement, trunk and pelvis

The plant foot lands about 0.17–0.24 × H to the side of the COM, the trunk leans toward the new direction, and the pelvis has already rotated part of the way.

| Quantity | 45° | 90° | Population (n) | Source |
| --- | --- | --- | --- | --- |
| Lateral foot distance at contact | — | 0.308 ± 0.051 m, ≈0.17 × H \[est. with H = 1.77 m\] | Male (61) | [Dos'Santos 2021b](https://pmc.ncbi.nlm.nih.gov/articles/PMC8363537) |
| Foot to extrapolated COM, side to side | 0.428 m, ≈0.24 × H \[est. with H = 1.8 m\] | — | Male (20) | [Sankey 2020](https://researchonline.ljmu.ac.uk/id/eprint/12401/3/Whole-body%20dynamic%20stability%20in%20side%20cutting%20implications%20for%20markers%20of%20lower%20limb%20injury%20risk%20and%20change%20of%20direction%20performance.pdf) |
| COM to centre-of-pressure separation, side to side | over 0.25 × H, larger at 90° |  | Soccer (25) | Havens 2013 |
| Trunk lean toward new direction at contact | 9.3°, then 4.8° more during stance | 15.2°, then 8.9° more | Soccer (25) | Havens 2013 |
| Lateral trunk flexion at contact (sign not defined) | 20.9° | 15–18°, peak 26.6° | Male team sport (27, 61) | Dos'Santos 2021a, 2021b |
| Pelvis rotated toward new direction | 7–14° | 34–49° (37° at 110°) | Soccer and team sport | Havens & Sigward 2015 via review; [Sigward 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4387120); Dos'Santos 2021b |
| Hip abduction at contact | 2.5–7.4° | 17–24° | Soccer (25, 45) | Havens 2013, Sigward 2015 |

## 5. Turning 180°

Running into a 180° turn takes two long contacts after the braking steps: a deep penultimate step (0.35–0.44 s, knee to 100–120°) that does much of the braking, then a turning plant (0.38–0.57 s, knee to 64–69°). Turning on the spot from standing takes young adults about 3 steps and 2.3 s at a relaxed pace, with the head turning first.

### While running (505 and shuttle turns)

| Quantity | Value | Population (n) | Approach (m/s) | Source |
| --- | --- | --- | --- | --- |
| Penultimate / final contact | 0.382 / 0.517 s | Female soccer (22) | 4.03 | [Jones, Herrington & Graham-Smith 2016](https://salford-repository.worktribe.com/OutputFile/1494081) |
| Penultimate / final contact, fast vs slow athletes | 0.35–0.39 vs 0.39–0.44 s / 0.38–0.39 vs 0.56–0.57 s | Men (40) | — | [Dos'Santos 2016/17](https://salford-repository.worktribe.com/OutputFile/1493836) |
| Final contact | 0.510 ± 0.083 s; speed 4.00 → 2.68 at contact → 2.20 m/s exit | Male team sport (27) | 4.00 | [Dos'Santos 2021a](https://salford-repository.worktribe.com/OutputFile/1486606) |
| Final contact, basketball | 0.42–0.47 s | Female basketball | — | Spiteri 2015, via [Dos'Santos 2018 review](https://salford-repository.worktribe.com/OutputFile/1490896) |
| Peak knee flexion, penultimate vs final | 122° vs 69° | Female soccer (22) | — | Jones 2016 |
| Peak knee flexion, penultimate vs final | 102–114° vs 64–69° | Team sport (52) | — | [Thomas 2020](https://e-space.mmu.ac.uk/626027/9/EffectofAsymmetryonBiomechanicalCharacteristicsDuring180-DegreeChangeofDirectionThomasetal.2020%20e.pdf) |
| Speed lost per contact | penultimate 1.4–1.6 m/s, final 2.1–2.2 m/s | Female soccer (18) | 3.88 | [Jones 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5968983) |
| Braking steps before the turn | 6.3 from a 20 m approach; 8–10 steps in the whole 505 test | Soccer (23); college basketball (40) | — | via [Harper 2022 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351) |
| 505 test time | 2.47 s traditional, 2.73 s modified | Men (61) | — | [Dos'Santos 2020](https://e-space.mmu.ac.uk/626014/3/Biomec%20determinants%20of%20mod%20and%20tra%20505%20-%20JSCR%20-%20R2.pdf) |

Two foot patterns appear: a "dual contact" where the penultimate foot stays down while the final foot braces, and a turn with a short flight between the two contacts ([Dos'Santos PFC review](https://e-space.mmu.ac.uk/626016/3/The%20role%20of%20the%20PFC%20-%20R2.pdf)). I found no data on how often players use a crossover against an open step for a running 180°.

### On the spot or from a walk

| Quantity | Value | Population (n) | Source |
| --- | --- | --- | --- |
| Steps for a 180° standing turn | 3.25 ± 0.41 young, 4.33 ± 0.49 older | 20 young (22 y), 20 older (67 y) | [Khobkhun 2022](https://mdpi.com/2076-3417/12/11/5474) |
| Turn speed and duration | 79°/s young, about 2.3 s per turn \[est. 180 ÷ speed\] | same | same |
| Onset order (young) | head 0.48 s, thorax 0.53, pelvis 0.58, leading foot 0.62, trailing foot 0.86 s | same | same |
| Steps and duration, turn in place | 4.1 steps, 2.2 s | Healthy older (16) | [McNeely & Earhart 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3912574) |
| Turn type | Young adults used only pivot (spin) turns in the timed up-and-go | Young (20) | [Thigpen 2000](https://pubmed.ncbi.nlm.nih.gov/11087304/) |
| Spin vs step turn | Spin: pivot on the stance (front) foot toward its side, narrow base. Step: step the other foot out toward the new direction, wide base. The choice depends on which foot is in front when the cue comes, and the turn starts within one step | Healthy adults walking | Hase & Stein 1999 (abstract, J Neurophysiol) |

## What this means for a procedural model

Drive every transition from one physical state (speed v, acceleration a, turn radius r) and derive the pose from it, rather than timing each move separately. Each formula below is a fit or a reading of the tables above; fits marked \[est.\] rest on a few points and should be checked in the sandbox. H is body height, angles are in radians unless marked.

### Starting

Speed follows a first-order curve with a time constant of about 1.15 s, so acceleration is highest at the first step and falls linearly with speed.

```latex
v(t) = v_{max}\left(1 - e^{-t/\tau}\right), \quad a = \frac{v_{max}}{\tau}\left(1 - \frac{v}{v_{max}}\right), \quad \tau \approx 1.15\ \text{s}\ (1.10\text{--}1.20)
```

- **Cadence:** near its maximum from the first step, about 4.5–4.8 steps/s, scaled by √(0.972 / leg length). Step length = v / cadence, so it grows from about 0.55 × H at step 1 to 0.70 × H at step 3. Blend to the Brief 1 steady-state cadence as a falls toward 0. Brief 1's formula gives only about 3 steps/s at 4.4 m/s, so using it during acceleration makes the first steps far too long and slow.
- **Contact time:** 0.18, 0.16, 0.15 s for steps 1–3, falling toward 0.09–0.10 s at top speed; flight 0.04 s rising to about 0.06 s by step 3.
- **Trunk lean** \[est. fit to three points\]: lean = lean\_steady(v) + 0.61 × √(a / a0), with lean\_steady ≈ 0.25 rad. This gives 0.81, 0.73 and 0.46 rad at 0.2, 0.55 and 2.4 s, against 0.86 and 0.72 measured at steps 1 and 3. Keep the 0.45 rad cap only for the whole-body line from foot to COM.
- **Game realism:** basketball players peak at 5.6–6.7 m/s in games, well under their 8–9 m/s test speeds, so most on-court starts end before the curve flattens.

### Stopping

```latex
a_{brake} \approx 4.5\ \text{m/s}^2\ (4.2\text{--}5.3), \quad t_{stop} \approx \frac{v}{a_{brake}}, \quad N_{steps} \approx \max(1,\ 1.25\,v - 2.5)
```

- **Profile:** ramp braking from about 0.85 × a\_brake early in the stop to 1.3 × a\_brake in the last steps (early 3.8–4.7, late 5.5–6.2 m/s²). Clamp instantaneous peaks to 8.5–10 m/s². The step count is \[est.\] from 3 steps at 4.4 m/s and 6–7 steps at 7.0–7.2 m/s.
- **Braking steps:** contacts of 0.15 s for the first two steps, lengthening to 0.17 then 0.225+ s; plant each foot 0.39–0.44 m (≈0.22–0.25 × H \[est.\]) ahead of the COM.
- **Posture:** tilt the foot-to-COM line back by atan(a / g) ≈ 0.42–0.50 rad. Bend the knee from about 0.6 rad at touchdown to 1.6 rad on the first braking step, which lowers the pelvis. The trunk's own backward angle was not measured; I'd keep it close to upright and let the legs carry the tilt \[est.\].

### Turning while running

```latex
\tan\theta_{lean} = \frac{v^2}{g\, r_{COM}}, \qquad \frac{v_{max}(r)}{V_0} = \min\!\left(1,\ 0.746\left(\frac{r g}{V_0^2}\right)^{0.363}\right), \qquad \omega = \frac{v}{r}
```

- **Lean:** use the COM path radius, which on tight turns sits inside the foot path (about 1.8 m for a 2.5 m foot path \[est. from one study\]). Apply it to the whole-body foot-to-COM line; on tight turns the torso leans less, about 0.4 rad where the body line reaches 0.7 rad \[est. from Smith 2007\].
- **Grip limit:** cap lateral acceleration at about 0.9 g at r = 1 m, 0.7 g at 2–3 m, 0.5 g at 6 m and 0.4 g at 17 m. Slow the figure to v\_max(r) when it asks for a tighter turn than the cap allows. The speed fit underestimates the loss above about 13 m, so blend toward a 10% loss at 17 m for fast runners.
- **Per step:** add a ±0.05–0.07 rad side sway each step, with the outside-leg step leaning further in. Lengthen inside-leg contact 7–13% and lower its step frequency slightly; add about 0.08 rad extra hip adduction on the inside leg.
- **Head lead:** yaw the head toward the new heading about 0.25 s (about one step) ahead of the pelvis, by up to 0.25–0.7 rad, with the trunk between them \[est. from walking data\].

### Cutting

```latex
t_{plant}(\theta, v) \approx \left(0.10 + 0.0023\,\theta_{deg}\right)\left(\frac{v_\theta}{v}\right)^{0.7}\ \text{s}, \qquad v_\theta = 5.6 - 0.009\,\theta_{deg}\ \text{m/s}
```

- **Plant time** \[est.\]: the angle term fits Dos'Santos 2021a (0.20 s at 45°, 0.30 at 90°, 0.51 at 180°), measured at each angle's own approach speed, which vθ approximates (5.2, 4.5 and 4.0 m/s). The speed term fits Vanrenterghem's 45° data from 3 to 5 m/s and underestimates at 2 m/s.
- **Braking step:** for cuts of 60° or more, add a penultimate contact of 0.19–0.20 s with the knee bending to about 1.8 rad.
- **Executed angle:** turn the COM path by about 0.7 × the requested angle per cut, less at higher speed, and let the next steps finish the turn.
- **Speed out:** about 100% of approach speed at 45°, 72% at 90°, 55% at 180° (interpolate between).
- **Pose at plant contact:** foot 0.17 × H to the side of the pelvis at 90° (up to about 0.24 × H from the extrapolated COM); trunk leaning toward the new direction 0.16 rad at 45° and 0.27 rad at 90°, adding 0.08 and 0.15 rad during stance; pelvis already rotated 0.12–0.25 rad at 45° and 0.6–0.85 rad at 90°; knee 0.25–0.45 rad at contact, bending to 0.9–1.1 rad.
- **Pelvis drop:** 0.03 × H during the plant (0.016 × H men, 0.04 × H women), from a pelvis already lowered on the approach.

### Turning 180°

- **Running:** braking steps as in Stopping, then a penultimate contact of 0.35–0.44 s with the knee bending to 1.8–2.1 rad, then a turning plant of 0.38–0.57 s with the knee to 1.1–1.2 rad. Exit at about 0.55 × approach speed.
- **On the spot:** about 3 steps; pivot on the front foot (a spin turn) toward its own side, otherwise step the free foot out toward the new direction. Start the rotation top-down: head, then thorax about 0.05 s later, pelvis 0.05 s after that, leading foot 0.04 s after, trailing foot about 0.25 s after the leading foot. A relaxed turn takes about 2.3 s; no data exist for an athletic turn on the spot, so a sandbox speed-up is a guess.

## Gaps

These questions had no open data; each is a candidate for frame-measured video.

- **Backward trunk angle while braking:** no study measured it; only the force-vector tilt is known.
- **Steps 4–8 from a standing start in team-sport athletes:** published only in figures; the table uses track-sprinter averages.
- **COM drop in controlled cuts and in basketball:** the only absolute value is 6 in-game cuts (Sasaki 2015); no standing-COM baseline was verified.
- **Braking against push-off split within the plant step:** not reported in any source opened.
- **Head and trunk lead in running turns:** only walking data.
- **Lean on tight turns with speed measured:** no study gives whole-body lean at r = 1–6 m.
- **Peak in-game deceleration for male basketball players, and basketball τ from radar:** only juniors (Li 2025) and count data.
- **Crossover against open-step turns at 180°, and an athletic 180° turn on the spot:** no timing data.
- **Not opened** (paywalled or blocked): Greene 1985, Hamill 1987, Hunter 2004, Hewit 2011, Hader 2016 deceleration paper, Judson curve-sprint papers, Thigpen 2000 and Akram 2010 full texts, Spiteri and Kimura originals (their values come via the Dos'Santos 2018 review).

## Sources

Every row above links the page its numbers came from. "Via review" means the number came from a review's summary and the original was not opened. The two reviews used most:

- [Dos'Santos et al. 2018, The effect of angle and velocity on change of direction biomechanics: an angle-velocity trade-off, Sports Med](https://salford-repository.worktribe.com/OutputFile/1490896)
- [Harper et al. 2022, review of horizontal deceleration in team sports](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351)
- [García et al. 2020, JSSM 19:256 (corrected link for the game-speed row)](https://jssm.org/jssm-19-256.xml)
