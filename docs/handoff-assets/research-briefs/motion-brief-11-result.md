# ZBall motion brief 11: mocap clip catalogue

Dec 16, 2026 · @CJ

## Summary

Two sources cover the top three movements and allow use in a commercial game: the CMU database (stops, cuts, starts, basketball subject 102) and ACCAD's Open Motion Project (a full set of running cuts at 45°, 90° and 135°, plus run-to-stand and run-turn-around-run). Nothing open covers basketball jump stops, jab steps or closeouts beyond a handful of CMU clips.

- **Best for movements 1 to 3:** CMU 127\_05 "Run to Quick Stop" (about 4.5 m/s), CMU 104\_56 "RunStop", CMU 143\_42 (an unlabelled run, 180° plant, run back), ACCAD's C11 to C16 running cuts, and CMU 16\_51 to 16\_54 running 90° turns.
- **Licence:** CMU allows shipping in a commercial game but not reselling the data. ACCAD (CC BY 3.0) and 100STYLE (CC BY 4.0) need attribution. HDM05 is CC BY-SA 3.0. AMASS, LaFAN1, Bandai Namco, SFU and BMLmovi are non-commercial. KIT has no licence at all. Epic's Game Animation Sample is Unreal-only.
- **Main gaps:** no source states approach speed (CMU speeds below are my own estimates from the root path); only KIT gives subject heights; CMU's capture area is about 3 × 8 m, so run-ups are short; lab cutting data covers one stride; several CMU subjects labelled 120 fps are really 60 fps.
- **Not checked:** files inside Zenodo, figshare and Google Drive archives (blocked from here), Epic's and Mixamo's clip names (behind accounts). Those clips are marked unchecked.

Conventions: **(est.)** means measured by me from the downloaded BVH root trajectory or inferred, not stated by the source. "fN" is a frame number in the source's own numbering (CMU: AMC frame N, which is BVH frame N in the cgspeed conversion because that adds a T-pose as frame 0). "Index ✓" means the clip id and description were found in the source's own list.

## Sources

Sorted by usefulness for movements 1 to 6. "Game use" means shipping or tuning a commercial game; this is a reading of each licence's words, not legal advice. Pages were read on 16 Dec 2026.

| Source | Licence and game use | Format, frame rate | Markers or skeleton | Subjects (height) | Free to download now |
| --- | --- | --- | --- | --- | --- |
| [CMU Graphics Lab](https://mocap.cs.cmu.edu/) ([FAQ](https://mocap.cs.cmu.edu/faqs.php)) | "free for all uses"; "You may include this data in commercially-sold products, but you may not resell this data directly, even in converted form." Attribution requested, not required. | ASF/AMC, C3D; BVH via the [cgspeed conversion](https://github.com/una-dinosauria/cmu-mocap). 120 Hz, but subjects 77/139, 141 and 143 behave like 60 Hz (est., from step timing); the BVH stamps every file 120 | 41 Vicon markers; 31-joint ASF per subject; fingers, clavicles and hip joints not captured. Units × 0.056444 = m | 109 subject numbers, 2,435 trials; 3 pairs are duplicates (78 = 102, 91 = 105, 77 = 139). No heights | Yes, no sign-up |
| [ACCAD Open Motion Project](https://accad.osu.edu/research/motion-lab/system-data) | CC BY 3.0: commercial use allowed with credit to ACCAD/The Ohio State University | C3D; BVH zips for Female 1, Male 1, Male 2. Rate not stated; AMASS copies are 120 Hz (inferred) | Vicon; 82 markers per AMASS | 3 main performers. No heights | Yes, direct zips |
| [HDM05](https://resources.mpi-inf.mpg.de/HDM05/index.html) | CC BY-SA 3.0: commercial use allowed; adapted clips you ship would have to be CC BY-SA too. Acknowledge and cite the [tech report](https://resources.mpi-inf.mpg.de/HDM05/07_MuRoClEbKrWe_HDM05.pdf) | C3D, ASF/AMC, 120 Hz; full takes plus about 1,500 [cut clips](https://resources.mpi-inf.mpg.de/HDM05/cuts/index.html) | 40 to 50 markers; ASF per actor | 5 male non-professionals. No heights | Yes |
| [100STYLE](https://www.ianxmason.com/100style/) | CC BY 4.0: commercial use allowed; credit "The 100STYLE Dataset - Ian Mason" | BVH, 60 fps (Xsens) | 28 joints, no fingers | 1 actor, 182 cm; 4.5 × 4.5 m area | Yes (Zenodo, 16 GB) |
| [KIT Whole-Body Database](https://motion-database.humanoids.kit.edu/) | **No licence stated**; "freely available" to the scientific community, KIT copyright line. Unclear for any game; ask KIT | C3D and MMM XML, 100 Hz | 56-marker set; MMM model | 40+ subjects; **each subject page gives height**, weight and segment lengths | Browse yes; download needs a free account |
| [AMASS](https://amass.is.tue.mpg.de/license.html) | "sole purpose of performing non-commercial scientific research"; "incorporation in a commercial product" prohibited; no redistribution | SMPL-H/SMPL-X .npz at each source's rate | MoSh++ body fits; shape as betas, not height | 300+ subjects across 15+ sub-datasets | No: registration |
| [SFU](https://mocap.cs.sfu.ca/) | "cannot be used for commercial products or resale" | BVH, C3D, FBX; rate not stated | 53 markers | 47 motions. No heights | Yes |
| [Ubisoft LaFAN1](https://github.com/ubisoft/ubisoft-laforge-animation-dataset) | CC BY-NC-ND 4.0: non-commercial, no derivatives | BVH, 30 fps; [60 fps re-solve](https://github.com/orangeduck/lafan1-resolved) same terms | About 22 joints (inferred) | 5. No heights | Yes |
| [Bandai Namco Research 1 and 2](https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset) | Main README CC BY-NC 4.0, sub-READMEs "All Rights Reserved": non-commercial at best | BVH, 30 fps; idling trimmed off | 21 joints (paper) | 3 professional actors. No heights | Yes |
| [Epic Game Animation Sample (GASP)](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-animation-sample-project-in-unreal-engine) | UE-Only Content (label from secondary sources; [Epic content licence](https://www.unrealengine.com/en-US/eula/content) §5(a)): commercial only in Unreal Engine products | Unreal assets, 500+ (plus 400 in UE 5.7); rate not stated | UE5 Mannequin | Not stated | Needs Epic account and Fab licence acceptance |
| [Mixamo](https://helpx.adobe.com/en/creative-cloud/faq/mixamo-faq.html) | Royalty-free for commercial games; no raw-file redistribution | FBX/DAE | Mixamo rig | Performers not disclosed | Needs Adobe ID |
| [Anderson Rohr free pack 09: Basketball](https://andersonrohr.gumroad.com/l/mocap_pack9) | Free for commercial projects, no attribution, no resale as a pack | FBX, 60 fps; inertial (Rokoko) | Rokoko, iClone, UE5 Manny | 1 performer, not named; 23 clips | $0 Gumroad checkout |
| [Nitschke et al. 2022](https://zenodo.org/records/6949012) ([paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC9912948)) | CC BY 4.0 | One zip, markers 175 Hz, forces 1750 Hz; OpenSim | 42 markers, Qualisys | 10 (1.76 ± 0.10 m) | Yes (zip contents not viewable from here) |
| [Scherpereel et al. 2023](https://repository.gatech.edu/entities/publication/20860ffb-71fd-4049-a033-cd0ff308339e) ([paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC10740031/)) | Attribution 4.0 International | C3D, TRC, MOT, 200 Hz | Modified Helen Hayes; OpenSim | 12 (176.7 ± 8.6 cm) | Yes per repository; file list not viewable |
| [Zhao et al. 2023, 183 athletes](https://pmc.ncbi.nlm.nih.gov/articles/PMC10126034/) | Article CC BY 4.0; data licence not stated (unclear) | C3D + MAT, 120 or 480 Hz | 45 markers; Visual3D | 183 incl. basketball players (men 186.2 ± 14.7 cm) | figshare, not checked |
| [Dimitrov et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10638431/) | CC BY 4.0 | TRC, MOT, 100 Hz; lower body | 35 markers | 10 (154 to 198 cm) | figshare, not checked |
| [Reznick et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8553836) | Article CC BY 4.0; data licence not stated (unclear) | MAT, 100 Hz; lower body, treadmill | Plug-in Gait lower body | 10 (1.73 m mean) | figshare, not checked |
| [IEEE DataPort, cuts in women's ultimate frisbee](https://ieee-dataport.org/node/2850) | CC BY 4.0 | Xsens .mvn (Xsens software only) | Xsens, lower body | 12 or 16 players (page conflicts) | Needs IEEE account |
| [ISB cutting movements (Neptune 1999)](https://isbweb.org/resources/data-resources/140-movement-data/511-cutting-movements) | Not stated | ASCII joint angles by % stance | Not stated | 10 (169 to 202 cm) | Needs ISB membership |
| [AddBiomechanics 1.0](https://addbiomechanics.org/download_data.html) | CC BY 4.0, credit per subset; Terms of Service not read | B3D (nimblephysics) | Rajagopal model | 273 | Yes; mostly walking and running, no cutting found |
| BallPlay-M ([SkillMimic](https://arxiv.org/html/2408.15270v2), in use) | Apache 2.0 | 60 fps released | Body markers + gloves | 1 skeleton (about 1.77 m, est.) | Yes; dribbles and shots, no footwork |

Not useful for these movements: Motorica (dance, non-commercial), Fit3D, Human3.6M, TotalCapture, AthletePose3D, AthleticsPose, SportsPose and SPL Open Data (all non-commercial or academic), Rokoko and Truebones free packs (no clear licence, no relevant clips found).

## Clips by movement

CMU descriptions are quoted from its [subject pages](https://mocap.cs.cmu.edu/subjects.php) and the cgspeed index. CMU speeds and frame ranges are pelvis horizontal speed from my parse of the [cgspeed BVH files](https://github.com/una-dinosauria/cmu-mocap), smoothed over 0.1 s, ±10 frames (est.; not checked by eye). ACCAD names come from ACCAD's per-performer PDFs, and AMASS-style file names with durations from the public [HumanML3D index](https://github.com/EricGuo5513/HumanML3D). No source states approach speed.

### 1. Run or jog to a stop, then standing

| Source | Subject | Clip | Movement frames | Approach speed | What happens | Index ✓ |
| --- | --- | --- | --- | --- | --- | --- |
| CMU | 127 | 127\_05 "Run to Quick Stop" (387 fr @120) | brake f60–145; adjustment steps to f300; still ≈f360 | 4.5–4.75 m/s (est.) | Hardest stop in CMU: 4.5 to 0.7 m/s in about 0.7 s, then small 0.5 m/s steps before standing | yes |
| CMU | 104 | 104\_56, 104\_57 "RunStop" (368, 384 fr @120) | under 0.5 m/s at f203 / f211; still f226–368 / f230–384 | 3.7–4.7 m/s (est.) | Run to stop, then about 1.2 s of quiet standing | yes |
| CMU | 104 | 104\_09, 104\_10 "JogStop" (349, 334 fr @120) | still f284–349 / f275–334 | 2.7–3.3 m/s (est.) | Jog-speed stop, then standing | yes |
| CMU | 16 | 16\_08, 16\_57 "run/jog, sudden stop" (239, 268 fr @120) | brake f40–190 / to f207; still to end | 3.0–3.6 m/s (est.) | Gradual stop; only about 0.4 s of standing | yes |
| CMU | 143 | 143\_02 "Run to Stop" (208 fr; labelled 120, probably 60) | brake f61–121; still f126–208 | 2.5–2.8 m/s if 60 fps (est.) | Run, then about 1.4 s standing | yes |
| CMU | 127, 128 | 127\_17/18 "Run Stop Run", 127\_19/20 "Run Quick Stop Run", 128\_07/08 "Run Stop Run" | still ≈f150–240 (127\_17), relaunch after | 2.1–4.0 m/s (est.) | Full stop, short stand, run again: pairs a stop with a re-launch | yes |
| CMU | 102 | 102\_23 "DefensiveStraightWithStop" | stop ≈f271–289 | 3.1 m/s (est.) | Basketball subject: angled defensive run brought to a stop | yes |
| ACCAD | Female 1, Male 1, Male 2 | "Run to stand" (F1 = C2, ≈5.4 s) | whole file | not stated | Run, decelerate, stand | yes |
| ACCAD | Male 2 | D3 "run to ready" (≈2.7 s) | whole file | not stated | Run straight into a fighting ready stance | yes |
| ACCAD | Female 1, Male 2 | C4 "Run to walk" (≈3.6–3.9 s) | whole file | not stated | Run slowing to a walk (gentle stop) | yes |
| HDM05 | 5 actors | scene 5-3 item 3 "running with acceleration and deceleration", HDM\_xx\_05-03\_0n (15 takes) | about the third quarter of each take (est.) | not stated | Run speeding up then slowing to a stop | yes |
| KIT | 9 subjects, 1.63–1.88 m | walking\_run01–10, e.g. [motion 364](https://motion-database.humanoids.kit.edu/details/motions/364/) (subject 348, F 1.64 m), [533](https://motion-database.humanoids.kit.edu/details/motions/533/) (424, M 1.86 m) | whole file, ≈3.5–5 s | not stated | "Run (jog) 4 steps, start with right"; starting and ending standing is inferred | yes |
| 100STYLE | 182 cm actor | StartStop\_FR.bvh, StartStop\_FW.bvh, Neutral\_TR1.bvh | trim per Frame\_Cuts.csv (not read) | run / walk | Repeated stops and starts (inferred from style name) | partly: style listed, file name from a third-party list |
| LaFAN1 (non-commercial) | 1, 2, 4, 5 | run1\_subject2/5, run2\_subject1/4, sprint1\_subject2/4 | not indexed | not stated | Long free-running takes; stops likely (inferred) | partly |
| Reznick 2021 | AB01–AB10 | walk-run transition trials (names not in article) | end of trial | 2.2 m/s to rest at 0.2 or 0.5 m/s² | Treadmill slows to rest; lower body only | no |

Avoid CMU 35\_22 "run/jog": its apparent stop is 11 frozen frames (f157–167).

### 2. Run into a 180° turn and away

| Source | Subject | Clip | Movement frames | Approach speed | What happens | Index ✓ |
| --- | --- | --- | --- | --- | --- | --- |
| CMU | 143 | 143\_42 "Run" (537 fr; labelled 120, probably 60) | brake f241–301; reversal f301–325; run back to f445; stop f481 | about 2.4 m/s each way if 60 fps (est.) | The only true out-and-back run with a planted reversal found; the label doesn't say so | yes (label only) |
| CMU | 141 | 141\_34 "Run" (314 fr; probably 60) | run ≈f81–264, then turns about 200° in place | about 2.2 m/s (est.) | Stand, run, stop, turn round | yes (label only) |
| CMU | 139 (= 77) | 139\_10 "Run" (77\_10 "careful run") | slow ≈f373; walk round f385–470; run back f540–690 | 2–2.4 m/s (est.) | Stop, walk round, run back: not a planted turn | yes |
| CMU | 102 | 102\_28 "DefensiveMoveSideToSide" | reversals ≈f127, f307, f487 | 2–2.9 m/s lateral (est.) | 180° reversals of a side slide, facing held | yes |
| ACCAD | Male 1 | "Run,turn around,run" (Running item 17) | whole file | not stated | Run, 180°, run back | yes (PDF) |
| ACCAD | Female 1 | "Run, turn around midway, run" (item 64) | whole file | not stated | Same | yes (PDF) |
| ACCAD | Female 1, Male 1, Male 2 | C9 "Run backward, turn around, run forward" (F1 ≈2.3 s, M2 ≈3.6 s) | whole file | not stated | Backpedal, open the hips, run forward: a defender's turn and run | yes |
| ACCAD | Male 2 | C17 "run change direction" (≈3.1 s) | whole file | not stated | Direction change; whether it is 180° is unclear | yes |
| HDM05 | 5 actors | scene 1-3, HDM\_xx\_01-03\_0n (19 takes): "\[5\] walking to running \[6\] turn around \[7\] run 5 steps" | middle of take (est.) | not stated | Turn-around between running sections | yes (tech report) |
| 100STYLE | 182 cm actor | Neutral\_FR.bvh (and other \*\_FR files) | not indexed | run | Forward running in a 4.5 m square, so turnarounds at the edges are likely (inferred) | partly |

### 3. Run into 45° and 90° cuts

CMU net turn is the change in travel heading (est.); speeds are in / lowest / out.

| Source | Subject | Clip | Turn frames | Net turn | Speed in / min / out | Index ✓ |
| --- | --- | --- | --- | --- | --- | --- |
| ACCAD | Male 2 | C11 run turn left 90, C12 left 45, C13 left 135, C14 right 90, C15 right 45, C16 right 135 (≈2.2–3.2 s each) | whole file | as named | not stated | yes |
| ACCAD | Female 1 | C11 left 90, C13 left 135, C14 right 90, C15 right 45, C16 right 135; C12 left 45 (inferred) | whole file | as named | not stated | yes (C12 by PDF only) |
| ACCAD | Male 1 | Running items 11–16, same six cuts | whole file | as named | not stated | yes (PDF) |
| CMU | 16 | 16\_51, 16\_52 "run, 90-degree left turn" | f51–153 / f39–140 | +87° / +86° | 3.2/2.1/2.5 · 3.0/2.1/2.7 m/s | yes |
| CMU | 16 | 16\_53, 16\_54 "run, 90-degree right turn" | f42–113 / f42–115 | −69° / −73° | 2.9/2.5/2.7 · 2.8/2.3/2.9 m/s | yes |
| CMU | 16 | 16\_41–44 "run/jog, 90-degree left/right turn" | f59–168 | +77° to −91° | 1.7–2.4 / 1.5–2.0 / 2.2–2.5 m/s | yes |
| CMU | 16 | 16\_37–40 "run/jog, veer left/right"; 16\_48–50 "run, veer" | f23–107 | 25–39° | 2.1–2.8; 3.6–4.0 m/s | yes |
| CMU | 127 | 127\_11 "Run Left", 127\_15 "Run Turn Left" | f52–129 / f45–133 | +54° / +57° | 3.6/2.8/3.0 · 3.5/2.8/2.7 m/s | yes |
| CMU | 102 | 102\_31 "RightDrive", 102\_32 "LeftDrive" | f55–146 / f121–263 | −72° / +88° | 2.2/2.0/2.8 · 1.4 to 3.4 m/s | yes |
| CMU | 102 | 102\_03, 102\_04 "SuperTightLeft/Right"; 102\_33 "RightTightTurn" | f25–166 | +66°, −81°, −55° | about 0.9–1.0 to 2.6–3.2 m/s | yes |
| CMU | 127 | 127\_13, 127\_14 "Run Side Step Left/Right" | ≈f55–110 | about 0° net; 0.6–0.95 m sideways | about 3.5 m/s | yes |
| Nitschke 2022 | 10 people × 3 trials (paper names participant 02, trial 130) | inside the Zenodo zip | one stride, plant to next same-foot contact (149 samples at 175 Hz) | 90° v-cut | not reported | no (zip not viewable) |
| Scherpereel 2023 | AB01–AB13 except AB04 | task "cutting" | not stated | 45° and 90° per a third-party summary, not confirmed | not stated | no |
| IEEE frisbee | 12–16 players | 422 in-game cuts, one .mvn per point | whole points | measured per cut | measured per cut | no (login) |
| LaFAN1, 100STYLE | — | run1/run2/sprint1/multipleActions1 takes; CrowdAvoidance\_FR, CrossOver\_FR | not indexed | not stated | not stated | partly |

### 4. Start from standing into a run

| Source | Subject | Clip | Movement frames | Speed reached | What happens | Index ✓ |
| --- | --- | --- | --- | --- | --- | --- |
| CMU | 104 | 104\_53, 104\_54 "StartRun" | moves ≈f88 / f62; 4.2 / 4.4 m/s at f258 / f231 | 4.2–4.4 m/s (est.) | Standing start to run in about 1.4 s; clip ends still running | yes |
| CMU | 104 | 104\_55 "StartRun" | moves ≈f170; use f1–431 only (f432–504 frozen) | 4.0 m/s (est.) | Same | yes |
| CMU | 104 | 104\_06, 104\_08 "StartJog" | moves ≈f57 / f83 | 3.0 m/s (est.) | Standing start to jog | yes |
| CMU | 102 | 102\_30 "SraightDriveFromStop" \[sic\] | 0.2 m/s at f1 to 4.1 m/s by f163 | 4.1 m/s (est.) | Basketball first step from a stopped stance | yes |
| CMU | 102 | 102\_20, 102\_21 "FakeShotBreakRight/Left" | fake f1–≈400; break to f565 / f484 | 3.4–4.0 m/s (est.) | Shot fake, first step, acceleration | yes |
| CMU | 143 | 143\_03 "Start to Run" (probably 60 fps) | still to ≈f133 | about 2.9 m/s at end (est.) | Standing start; ends while still accelerating | yes |
| ACCAD | Male 1, Male 2 | "Stand to run" (M2 = C1, ≈4.1 s) | whole file | not stated | Standing start into a run (Female 1 has none) | yes |
| ACCAD | Male 2; all three | "Ready to run"; "Crouch to run" (F1 C27 ≈3.3 s) | whole file | not stated | Start from an athletic ready stance or a crouch | yes |
| HDM05 | 5 actors | scene 5-3 acceleration; scene 1-3 walk to run | within takes (est.) | not stated | Travelling accelerations | yes |
| 100STYLE | 182 cm actor | StartStop\_FR.bvh, Neutral\_TR1.bvh | not indexed | run | Starts within the file (inferred) | partly |

### 5. Small adjustment steps, shuffles and defensive slides

Motion brief 4 already covers the defensive slide, so these are pointers only.

- **CMU 102\_27, 102\_28** "DefensiveMoveSideToSide": true lateral slides up to about 2.9 m/s, 102\_28 with three reversals; **102\_26** "DefensiveMoveZigZag"; **06\_08, 06\_09** "basketball - sideways dribble" (index ✓).
- **CMU 127\_05** frames 145–300: the small adjustment steps after a hard stop (est.).
- **ACCAD** C24, C25 "Quick side step left/right" (all three performers); Male 2 E3 to E10 and E19/E20 martial-arts advance, retreat, side step and dodge (index ✓).
- **HDM05** cut classes walkLeft2Steps / walkLeft3Steps (sideways, no cross-over) and shuffle2/4Steps (index ✓).
- **KIT** push-recovery stepping, e.g. motions 436 and 510–512 (standing): reactive balance steps (index ✓).
- **100STYLE** Neutral\_SR (sidestep run), BentKnees\_SR, Crouched\_SR, WideLegs\_SR as low-stance slide stand-ins (partly checked).
- **Rohr pack** 12\_Defensive\_Stance, 13\_Defense\_And\_Block (names from the product page).

### 6. Basketball footwork

No source has a labelled closeout. Jab steps are covered in motion brief 4; these are pointers.

| Source | Clip | What happens | Index ✓ |
| --- | --- | --- | --- |
| CMU | 102\_29 "Pivoting" (798 fr @120) | Repeated pivots: facing sweeps about ±180° while the pelvis stays inside about 0.8 × 0.6 m (est.) | yes |
| CMU | 127\_21, 127\_22 "Run Jump Stop Run" | Two-foot jump stop: airborne about f101–131, both feet down ≈f155–161, deep crouch, stand ≈f215, re-launch ≈f290–300 (est.). The hop is high, feet about 0.6 m up | yes |
| CMU | 102\_18, 102\_19 "FeintLeftMoveRight" / "FeintRightMoveLeft" | Feint then drive the other way: the nearest to a jab step | yes |
| CMU | 102\_11, 102\_12 "OffensiveMoveSpinLeft"; 102\_15 "…SpinRight" | Spin moves, about 300° of body rotation at 2–3.6 m/s (est.) | yes |
| CMU | 102\_23 "DefensiveStraightWithStop" | Run-up and stop: the nearest to a closeout (inferred) | yes |
| CMU | 124\_05 "Basketball Jump Shot", 124\_06 "Basketball Lay Up" | In use already; lay-up has about a 3.6 m/s approach (est.) | yes |
| ACCAD | Male 2 D3 "run to ready"; F1 C20 / M2 C19 "Run to jump to walk" | Closeout-like stop into a stance; run into a jump landing | yes |
| HDM05 | hopBothLegs, jumpDown cut classes | Two-foot landings | yes |
| Zhao 2023 | drop jump, hop down, L-cut (183 athletes incl. basketball) | Landings and hop-and-cut; best trial per task only | no |
| Rohr pack | 16\_Layup, 14/15\_Shot\_Block, 12\_Defensive\_Stance | Animator capture; no jump stop, pivot or jab step listed | names only |

## Top five clips for movements 1 to 3

All fifteen are free to download now, with no sign-up, under licences that allow a commercial game (CMU: no resale of the data; ACCAD and HDM05: attribution, and share-alike for HDM05).

| Movement | Rank | Clip | Why |
| --- | --- | --- | --- |
| 1. Run to stop, then stand | 1 | CMU 127\_05 "Run to Quick Stop" | Fastest approach (about 4.5 m/s, est.), hardest braking, and the settling steps after |
|  | 2 | CMU 104\_56 "RunStop" | Fast stop followed by about 1.2 s of quiet standing; 104\_57 is a second take |
|  | 3 | CMU 104\_09 "JogStop" | Same performer at about 3 m/s, so braking can be compared across speeds; 104\_10 is a second take |
|  | 4 | ACCAD "Run to stand" (Female 1 C2, Male 1, Male 2) | Three more performers doing the same task; CC BY 3.0 |
|  | 5 | ACCAD Male 2 D3 "run to ready" | Run straight into an athletic ready stance, the closest to a basketball stop |
| 2. Run into 180° and away | 1 | CMU 143\_42 "Run" | Real planted reversal at f301–325 between two runs; treat as 60 fps |
|  | 2 | ACCAD Male 1 "Run,turn around,run" | Described as exactly this task |
|  | 3 | ACCAD Female 1 "Run, turn around midway, run" | Same task, second performer |
|  | 4 | ACCAD C9 "Run backward, turn around, run forward" (Female 1, Male 2) | Defender's backpedal into a hip turn and run |
|  | 5 | HDM05 scene 1-3 takes, item 6 "turn around" | Five performers, 19 takes; position in the take is estimated |
| 3. 45° and 90° cuts | 1 | ACCAD Male 2 C11–C16 | Named left and right cuts at 45°, 90° and 135° from one performer |
|  | 2 | ACCAD Female 1 C11–C16 | Same set, second performer (C12 confirmed by PDF only) |
|  | 3 | CMU 16\_51–16\_54 "run, 90-degree left/right turn" | Measured turns of 69–89° at about 3 m/s with the speed drop through the turn (est.) |
|  | 4 | CMU 127\_11 "Run Left" and 127\_15 "Run Turn Left" | About 55° at 3.5 m/s, the nearest CMU has to a 45° cut at speed |
|  | 5 | CMU 102\_31 "RightDrive" / 102\_32 "LeftDrive" | Basketball subject, 72° and 88° drives |

If the KIT licence is cleared, its walking\_run takes add the only stop clips with measured heights (nine subjects, 1.63 to 1.88 m). The Nitschke 2022 90° v-cut (CC BY 4.0, 175 Hz with forces) is the best lab check of the plant step itself, once its zip can be opened.

## Licence problems

- **AMASS:** non-commercial research only, no redistribution, registration required. This covers every sub-dataset in its AMASS form, including its copies of CMU, ACCAD and HDM05. Take those three from their own sites instead, where the terms allow commercial use. Hugging Face mirrors of AMASS grant no rights.
- **CMU:** fine to ship inside a game; selling the data itself, even converted, is not allowed. Measuring the game's movement against it is allowed.
- **HDM05:** CC BY-SA 3.0. Measuring against it is fine; any retargeted HDM05 clip you ship would have to be released as CC BY-SA.
- **ACCAD and 100STYLE:** attribution required in the game's credits ("Open Motion Project by ACCAD/The Ohio State University"; "The 100STYLE Dataset - Ian Mason").
- **LaFAN1:** non-commercial and no derivatives. Using it privately as a yardstick for a commercial game is unclear.
- **Bandai Namco:** non-commercial at best, and its own READMEs conflict (CC BY-NC 4.0 against "All Rights Reserved").
- **KIT database:** no licence at all, only "freely available" and a copyright line. Ask KIT before relying on it, and note downloads need an account.
- **SFU, BMLmovi, Motion-X, AthletePose3D, AthleticsPose, SportsPose, Fit3D, Human3.6M, TotalCapture:** non-commercial or academic only.
- **Epic GASP:** commercial use only inside Unreal Engine products, and getting it means accepting the Fab licence. If ZBall isn't on Unreal, it can't be used.
- **Unclear data licences:** Zhao 2023 and Reznick 2021 (article CC BY, data not stated), GroundLink, ISB (membership), Rokoko and Truebones free packs.
- **Sign-ups I did not make:** KIT, AMASS, IEEE DataPort, ISB, Epic/Fab, Mixamo (Adobe ID), Rokoko (form), Gumroad checkout for the Rohr pack.

## Gaps

- **No approach speeds anywhere.** Every CMU speed in this doc is my estimate from the root path; ACCAD, HDM05 and KIT speeds still have to be measured.
- **No heights except KIT.** CMU, ACCAD and HDM05 give only skeleton bone lengths. CMU's basketball subject 102 has a small skeleton (hip joint about 0.75 m high, est.).
- **Short run-ups.** CMU's area is about 3 × 8 m and its longest straight path is about 5.5 m, so no clip has a top-speed stop. 100STYLE's area is 4.5 m square.
- **No labelled run-180-run in CMU,** and no open lab data for sport-speed 180° turns, standing sprint starts or defensive slides. A basketball 135° v-cut study with 62 youth players on Xsens ([Sensors 2025](https://www.mdpi.com/1424-8220/25/3/942)) shares data only on request.
- **No basketball closeouts or labelled jab steps** in any free source. Jump stops: CMU 127\_21/22 only.
- **Lab cuts cover one stride** around the plant (Nitschke) or stance only (ISB), so approach braking isn't captured.
- **CMU frame rates:** subjects 77/139, 141 and 143 are labelled 120 but step timing says 60 (est.); the cgspeed BVH stamps all files 120, so those play at double speed.
- **Unchecked files:** I couldn't open file lists inside Zenodo, figshare, Google Drive or SMARTech archives from here, so the Nitschke, Scherpereel, Zhao, Dimitrov and Reznick trials, the 100STYLE frame cuts, and the full LaFAN1 list are unchecked. Epic GASP and Mixamo clip names are behind accounts.

Pointers for motion brief 9 (ready stance, stop against re-launch), not researched further here: CMU 77\_03 "ready stance" (same data as 139\_03 "Looking Around", 60 fps), and the stop-then-run clips 127\_17–22 and 128\_05–08.

## What this means for a procedural model

This brief adds no new target values; it supplies the recordings to test Motion brief 2's braking, cut and turn values joint by joint. Keep those placeholders until the clips below are measured.

1. **Build one reference set:** the fifteen top clips, plus CMU 104\_53/54 (starts), 102\_29 (pivots), 127\_21 (jump stop) and 102\_27/28 (slides). Trim CMU frozen frames (104\_55 f432–504, 35\_22 f157–167) and treat 139, 141 and 143 as 60 fps.
2. **Put everything in game units:** CMU length × 0.056444 = metres. Scale distances by leg length L (hip-joint height from the skeleton) and times by √(L/g), so a 1.75 m reference can be compared with a 2.10 m player.
3. **Align by events, not by clip start:** detect foot contacts (toe within about 2 cm of the floor and nearly still), and set t = 0 at the braking plant, the cut plant or the reversal plant. Then compare pelvis speed, pelvis height drop, trunk pitch, knee flexion and foot placement relative to the pelvis, frame by frame.
4. **Fit stops as a function of speed:** from 127\_05, 104\_56/57, 104\_09/10, 16\_08/57 and 143\_02 (approach 2.5 to 4.7 m/s), measure stopping distance d, time and step count, and fit the mean deceleration a = v² / (2d). A first check (computed from the estimates above): 127\_05 drops 4.5 to 0.7 m/s in about 0.7 s, about 5.4 m/s², near the top of Motion brief 2's 4.2 to 5.3 m/s² average.
5. **Fit cut speed loss against angle:** in CMU 16\_51–54 the lowest speed is 66 to 86% of the entry speed for 69–89° turns at about 3 m/s (computed from the estimates above). Add ACCAD's 45°, 90° and 135° cuts to get the curve across angles.
6. **Ignore channels that weren't captured:** CMU fingers, clavicles and hip joints are zero, so shoulder elevation sits in the upper-arm joint; compare shoulder position, not clavicle angle.
7. **Check foot sliding before trusting foot contacts** in CMU subjects 102 and 104, where a rough check showed toe speeds of 0.3 to 0.4 m/s while on the floor (est.).

## Sources

- Working files with every page opened: /mnt/project-files/zball-research/brief11-work/ (A-cmu.md, B-game.md, C-academic.md, D-sportsci.md).
- [CMU home and licence](https://mocap.cs.cmu.edu/), [CMU FAQ](https://mocap.cs.cmu.edu/faqs.php), [CMU subject 102](https://mocap.cs.cmu.edu/search.php?subjectnumber=102), [cgspeed BVH mirror](https://github.com/una-dinosauria/cmu-mocap)
- [ACCAD Open Motion Project](https://accad.osu.edu/research/motion-lab/system-data), [ACCAD Male 2 martial arts walks and turns PDF](https://www.accad.ohio-state.edu/sites/accad.osu.edu/files/ACCAD_mocap_Data_Male2_MartialArtsWalksTurns.pdf)
- [HDM05](https://resources.mpi-inf.mpg.de/HDM05/index.html), [HDM05 cuts](https://resources.mpi-inf.mpg.de/HDM05/cuts/index.html), [HDM05 technical report](https://resources.mpi-inf.mpg.de/HDM05/07_MuRoClEbKrWe_HDM05.pdf)
- [KIT database](https://motion-database.humanoids.kit.edu/), [KIT FAQ](https://motion-database.humanoids.kit.edu/faq/)
- [AMASS licence](https://amass.is.tue.mpg.de/license.html), [AMASS paper](https://arxiv.org/pdf/1904.03278), [HumanML3D](https://github.com/EricGuo5513/HumanML3D)
- [100STYLE](https://www.ianxmason.com/100style/), [LaFAN1](https://github.com/ubisoft/ubisoft-laforge-animation-dataset), [Bandai Namco](https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset), [Epic GASP docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-animation-sample-project-in-unreal-engine), [Epic content licence](https://www.unrealengine.com/en-US/eula/content), [Mixamo FAQ](https://helpx.adobe.com/en/creative-cloud/faq/mixamo-faq.html), [Rohr basketball pack](https://andersonrohr.gumroad.com/l/mocap_pack9)
- [Nitschke 2022 data](https://zenodo.org/records/6949012), [Scherpereel 2023 record](https://repository.gatech.edu/entities/publication/20860ffb-71fd-4049-a033-cd0ff308339e), [Zhao 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10126034/), [Dimitrov 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10638431/), [Reznick 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8553836), [IEEE frisbee cuts](https://ieee-dataport.org/node/2850), [ISB cutting](https://isbweb.org/resources/data-resources/140-movement-data/511-cutting-movements), [AddBiomechanics](https://addbiomechanics.org/download_data.html)
