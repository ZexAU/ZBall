# 05 data: recordings of hard stops, turns right round and sharp cuts

For CJ, in five lines:
1. I searched all 2,548 recordings of the CMU library by computer, then put 102 of them on the game's 1.90 m skeleton. I looked at strips of 94; the other 8 I know by numbers only.
2. CMU is the only library I could open. The others with good terms (100STYLE, ACCAD, HDM05, RoboMoCap) are blocked from this chat's machine, so they are "not opened" here.
3. Eleven recordings stop on foot from 4 m/s or more to under 1 m/s in under a second (one more does it out of a hop). One true run turns right round on a planted foot. No recording cuts 45, 90 or 135° on one single step at 3 m/s or more.
4. All speeds are at game size. The real men were smaller, so they were 8 to 22% slower; the real speed is in brackets where it matters.
5. For the checker, the three most important clips are **127_20** (stop), **143_42** (right round) and **16_52** (cut of about 90°).

## What was used

- Date: 22 December 2026 by this machine's clock.
- main at b62a96f35b8376f76d3c534c3c17ea0d574f6713: only `motion-brief-11-result.md` was read. motion-oneshot at 3b89a2d8bcd5702c5f76d9aa3202d5df25d5449f: only the listed files were read (`motion.js` ran because the tools need it; I did not open it).
- Recordings: the BVH files of CMU at `github.com/una-dinosauria/cmu-mocap`, commit 09a07f54f3bb (the cgspeed conversion). `work/05-researcher/fetch.sh DIR` fetches the 102 clips named in `clips.txt`. I ran it: the clips came down, and 127_05 was the same file byte for byte.
- **By accident I saw part of another topic:** while looking up how a result file is laid out, I opened the start of `results/08-data.md` and the first lines of `results/08-conclusion.md`. All clips had been picked and measured before that, and nothing from them is used here.

## Sources and their terms

| Source | Line in its terms (my reading of the page) | Address | Opened? |
|---|---|---|---|
| CMU | "You may include this data in commercially-sold products"; but not "resell this data directly, even in converted form" | https://mocap.cs.cmu.edu/ | Yes, all of it searched |
| 100STYLE | "licensed under a Creative Commons Attribution 4.0 International License" | https://www.ianxmason.com/100style/ | Not opened: zenodo.org is blocked here |
| ACCAD (Ohio State) | "licensed under a Creative Commons Attribution 3.0 Unported License" | https://accad.osu.edu/research/motion-lab/system-data | Not opened: blocked here |
| HDM05 | "Creative Commons Attribution-ShareAlike 3.0 Unported License": changed clips must be shared under the same licence | https://resources.mpi-inf.mpg.de/HDM05/index.html | Not opened: blocked here |
| RoboMoCap | "This dataset is licensed under CC BY 4.0." | https://huggingface.co/datasets/BitRobot/robomocap | Not opened: blocked here |
| Environment-aware Motion Matching | CC BY 4.0 according to a list of data sets; I did not read its own page | https://zenodo.org/records/17220516 | Not opened: blocked here |
| BONES-SEED | Free only for companies under $1M a year, ends above that, needs a sign-up | https://bones.studio/info/seed-license | Not opened |

The web pages came through a page reader. CMU's words I took from that reader too; its site is blocked from the machine itself.

What the index of ACCAD lists (names only, **not opened**): Male 2 has "Run to stand" (2), "Run backward, turn around, run forward" (9), "Run backward, stop, run forward" (10), run and turn left 90, 45, 135 and right 90, 45, 135 (11 to 16), "Run, change direction, run" (17) and "Run to crouch" (25). Male 1 has "Run, turn around, run". Female 1 has "Run, turn around midway, run".

**Not usable** (terms forbid selling, or forbid changed copies; nothing saved): AMASS, LaFAN1, Bandai Namco, SFU, HiPHI, Embody 3D, PFNN's data, PerMo. I opened no clip of theirs, so I name no single clips.

## How it was measured

- **Search:** my own reader ran over all 2,548 files (`scan_load.py`, `scan_events.py`, `scan_back.py`; output in `events.tsv`, `scan-back.txt`). It looked for quick losses of speed and for paths that bend fast or go out and back.
- **On the skeleton:** the project's own tools (`open.js` runs `real.js`), 120 pictures a second. Two lists were widened in memory only: persons and clips really recorded at 60, and floor correction for person 128 as well as 127.
- **Scale:** the skeleton's leg (0.947 m) over the man's leg. It is given for each clip.
- **Speed:** hips along the floor, smoothed twice over 0.1 s. The first and last 0.1 s of a file are less sure.
- **Foot down:** heel or ball under 4.5 cm and slower than 1.1 m/s. In brackets the same foot by a strict rule (4 cm, 0.6 m/s) and by a loose one (5.5 cm, 1.8 m/s). "+" means it is still down when the file ends.
- **Slide:** the farthest the ball of the foot moves while it is down.
- **True pictures a second:** how fast he falls while both feet are off the floor. Near 9.8 the stamp of 120 is right; near 39 it was recorded at 60. With one to three flights this is rough, but the two cases are four times apart. Results for each person are in `scan-fall.txt`.
- **Left and right turns:** + is to his left. The outside foot of a left turn is the right foot. For a turn of 180° the side is taken from the small arc of the hips' path.
- **Check with a second reader:** the biggest gap in speed between my reader and the project's was 0.08 m/s (16_52), 0.20 (127_20), 0.29 (143_42) and 0.31 (142_14).

Pictures a second, by person: right at 120: 16, 38, 102, 104, 127, 128, 124, 35, 09. Really 60: 33, 34, 74, 75, 77, 84, 87, 88, most of 89, 106, 139, 141, 143, and the clips 121_08, 121_09, 121_11. CMU's own page says 120 for all of 143, which does not fit the fall (37). 142_14 is never in the air, so **120 is assumed** there from the running clips of the same man (up to 10). 104 and 128 read somewhat high (up to 12.5 and 16) but far from 39.

## Table 1. Every clip worth keeping or already in use

Pictures are numbered as in the BVH file, where 0 is the T pose. Times in seconds in all tables start at picture 1. "Fall" is in m/s², with the number of flights. A whole stride is one foot's landing to the same foot's next landing. Hands: how far each swings front to back, and its highest point against the base of the neck. Head: against the hips, + to the left; nose down is minus (the skeleton's nose points a little down even when he looks ahead).

| Clip | Usable pictures | True a second | Fall (flights) | Man's leg m, scale | m/s start, middle, end | Whole strides | First foot to land | Tightest bend, m radius over 45° | Arms | Head | Before | After | Seen, and what is wrong |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 127_05 | 1 to 175 | 120 | 7.4 (2) | 0.856, x1.106 | 5.0, 3.4, 0.7 | 3 (7 landings) | right | - | L 61, -25 cm; R 69, +21 cm | head to hips -73 to +3, nose up or down -48 to -14 | the file starts here | he does 0.5 m/s half a second after | Whole body pitches forward, then he creeps on. Arms flail. Sound to 1.45 s for the slowing; the rest shuffles. The file ends as he comes to rest |
| 127_19 | 1 to 313 | 120 | 8.3 (2) | 0.856, x1.106 | 4.0, 0.7, 0.2 | 3 (7 landings) | left | - | L 64, +15 cm; R 87, +28 cm | head to hips -40 to -4, nose up or down -32 to -7 | the file starts here | he does 0.7 m/s half a second after | Arms fly up one after the other. The last right foot skids. Stands, then runs on |
| 127_20 | 1 to 235 | 120 | 6.5 (2) | 0.856, x1.106 | 3.6, 2.1, 0.3 | 2 (5 landings) | right | - | L 52, -30 cm; R 71, -25 cm | head to hips -7 to +21, nose up or down -29 to -9 | the file starts here | he does 1.2 m/s half a second after | Trunk leans a little back and to the side while braking. One foot ends in front of the other. Runs on afterwards |
| 127_18 | 1 to 235 | 120 | 10.6 (1) | 0.856, x1.106 | 3.8, 1.3, 0.2 | 2 (5 landings) | left | - | L 47, -39 cm; R 86, -41 cm | head to hips -16 to +4, nose up or down -21 to -4 | the file starts here | he does 0.9 m/s half a second after | First braking foot skids 10 cm. Ends feet side by side. Runs on afterwards |
| 127_17 | 1 to 380 | 120 | 8.9 (1) | 0.856, x1.106 | 4.3, 0.1, 3.7 | 2 (6 landings) | right | - | L 50, -22 cm; R 71, -33 cm | head to hips -12 to +3, nose up or down -21 to -5 | the file starts here | the file ends here or within 0.25 s | A slower run in. Ends feet side by side. Runs on afterwards (in the usable part) |
| 128_07 | 1 to 345 | 120 | never in the air | 0.862, x1.098 | 3.9, 0.1, 4.0 | 2 (5 landings) | right | - | L 57, -31 cm; R 71, -37 cm | head to hips -8 to +5, nose up or down -34 to -18 | the file starts here | the file ends here or within 0.25 s | Starts already slowing, under 4 m/s, then runs off. Floor correction added by me |
| 102_25 | 85 to 296 | 120 | 10.8 (2) | 0.780, x1.214 | 2.0, 3.7, 0.2 | 2 (6 landings) | left | - | L 53, -35 cm; R 36, -27 cm | head to hips -62 to -34, nose up or down -32 to -18 | he does 0.1 m/s half a second before | the file ends here or within 0.25 s | Sideways defender, low; ends in a low stance, not upright |
| 102_24 | 97 to 265 | 120 | 11.4 (2) | 0.780, x1.214 | 3.7, 2.8, 0.2 | 1 (4 landings) | right | - | L 21, -38 cm; R 44, -37 cm | head to hips +18 to +44, nose up or down -34 to -20 | he does 0.9 m/s half a second before | he does 1.0 m/s half a second after | The same to the other side; pushes back after |
| 102_23 | 133 to 295 | 120 | 9.8 (2) | 0.780, x1.214 | 3.9, 3.0, 0.4 | 1 (4 landings) | right | - | L 47, -24 cm; R 34, -23 cm | head to hips +14 to +40, nose up or down -30 to -19 | he does 0.7 m/s half a second before | he does 0.5 m/s half a second after | The same; right foot skids 22 cm; never still |
| 104_56 | 1 to 368 | 120 | 12.8 (2) | 0.801, x1.181 | 5.6, 1.0, 0.1 | 2 (6 landings) | right | - | L 73, -37 cm; R 82, -35 cm | head to hips -11 to +15, nose up or down -34 to -14 | the file starts here | the file ends here or within 0.25 s | The top speed lies in the first tenth of a second, where the smoothing is weak. Easy stop, stands to the end |
| 104_57 | 1 to 383 | 120 | 10.2 (2) | 0.801, x1.181 | 5.4, 0.8, 0.0 | 2 (6 landings) | right | - | L 81, -35 cm; R 82, -36 cm | head to hips -11 to +16, nose up or down -42 to -8 | the file starts here | the file ends here or within 0.25 s | Easy stop, stands to the end |
| 16_08 | 1 to 238 | 120 | 9.2 (2) | 0.836, x1.132 | 3.7, 1.5, 0.1 | 1 (4 landings) | right | - | L 40, -26 cm; R 27, -36 cm | head to hips -12 to +0, nose up or down -21 to -15 | the file starts here | the file ends here or within 0.25 s | In use now. Easy stop, file ends soon after |
| 143_02 | 1 to 208 | 60 | 12.7 (2) | 0.737, x1.284 | 3.2, 0.6, 0.0 | 2 (6 landings) | left | - | L 36, -29 cm; R 31, -42 cm | head to hips +0 to +88, nose up or down -25 to -15 | the file starts here | the file ends here or within 0.25 s | Under 4 m/s. Looks to the side at the end |
| 143_42 | 151 to 436 | 60 | 8.6 (7) | 0.737, x1.284 | 1.6, 0.3, 2.0 | 5 (11 landings) | left | - | L 48, -30 cm; R 41, -40 cm | head to hips +1 to +64, nose up or down -31 to -17 | he does 0.3 m/s half a second before | he does 0.4 m/s half a second after | About one second below 1 m/s in the middle of the turn |
| 142_14 | 235 to 1657 | 120 | 1.5 (4) | 0.812, x1.166 | 2.1, 1.4, 0.1 | 17 (35 landings) | right | - | L 71, -31 cm; R 58, -50 cm | head to hips -37 to +36, nose up or down -59 to +5 | he does 0.3 m/s half a second before | the file ends here or within 0.25 s | A hurried walk, one foot always down, three turns in a row |
| 141_34 | 107 to 295 | 60 | never in the air | 0.745, x1.272 | 1.6, 2.7, 0.6 | 3 (8 landings) | right | - | L 47, -38 cm; R 51, -57 cm | head to hips -5 to +21, nose up or down -49 to -29 | he does 0.3 m/s half a second before | he does 0.1 m/s half a second after | Turns and then stands; both feet skid 12 to 18 cm |
| 139_10 | 217 to 685 | 60 | 10.7 (9) | 0.781, x1.213 | 1.1, 0.5, 2.3 | 6 (14 landings) | right | 0.5 | L 73, +1 cm; R 61, +13 cm | head to hips -174 to +165, nose up or down -87 to -39 | he does 0.3 m/s half a second before | the file ends here or within 0.25 s | Stops and wanders about 4 s before going back; hunched, looks at the floor |
| 38_03 | 9 to 565 | 120 | 10.7 (8) | 0.779, x1.216 | 1.6, 1.9, 2.5 | 6 (13 landings) | right | 0.5 | L 44, -37 cm; R 29, -43 cm | head to hips -1 to +38, nose up or down -50 to -28 | the file starts here | he does 1.3 m/s half a second after | Goes round in an arc |
| 143_04 | 188 to 931 | 60 | 7.0 (9) | 0.737, x1.284 | 1.4, 2.3, 2.0 | 18 (38 landings) | left | 0.7 | L 50, -34 cm; R 47, -37 cm | head to hips -42 to +44, nose up or down -39 to -19 | he does 0.3 m/s half a second before | he does 1.1 m/s half a second after | A figure of eight |
| 139_12 | 127 to 415 | 60 | 10.4 (17) | 0.781, x1.213 | 1.0, 1.5, 1.5 | 5 (11 landings) | left | 0.5 | L 64, -48 cm; R 49, -54 cm | head to hips +0 to +43, nose up or down -69 to -52 | he does 0.1 m/s half a second before | he does 0.2 m/s half a second after | Hunched, arc |
| 139_13 | 472 to 757 | 60 | 10.4 (28) | 0.781, x1.213 | 1.2, 2.1, 2.0 | 5 (12 landings) | right | 0.6 | L 63, -48 cm; R 62, -52 cm | head to hips +15 to +55, nose up or down -54 to -42 | he does 0.7 m/s half a second before | he does 0.7 m/s half a second after | Hunched, arc |
| 102_28 | 25 to 697 | 120 | 8.4 (8) | 0.780, x1.214 | 1.3, 2.5, 0.5 | 9 (19 landings) | right | 3.4 | L 54, -20 cm; R 70, -24 cm | head to hips -27 to -1, nose up or down -28 to -7 | the file starts here | the file ends here or within 0.25 s | Defender: goes back without turning his body |
| 16_41 | 1 to 159 | 120 | 9.7 (3) | 0.836, x1.132 | 3.0, 1.9, 2.8 | 1 (4 landings) | left | 0.7 | L 23, -36 cm; R 26, -31 cm | head to hips -11 to +15, nose up or down -34 to -14 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 16_42 | 1 to 206 | 120 | 10.1 (1) | 0.836, x1.132 | 2.9, 1.9, 2.5 | 1 (4 landings) | left | 0.3 | L 15, -36 cm; R 23, -29 cm | head to hips -14 to +7, nose up or down -30 to -14 | the file starts here | the file ends here or within 0.25 s | Sharpest path of the running turns; slows to 1.6 m/s |
| 16_43 | 1 to 209 | 120 | 9.4 (4) | 0.836, x1.132 | 2.8, 2.3, 2.8 | 2 (5 landings) | left | 0.8 | L 33, -35 cm; R 20, -33 cm | head to hips -39 to +3, nose up or down -34 to -22 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 16_44 | 1 to 215 | 120 | 8.7 (5) | 0.836, x1.132 | 2.5, 2.3, 2.3 | 2 (5 landings) | right | 0.9 | L 20, -29 cm; R 18, -36 cm | head to hips -23 to +2, nose up or down -28 to -12 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 16_51 | 1 to 177 | 120 | 9.1 (1) | 0.836, x1.132 | 4.3, 2.7, 3.0 | 3 (7 landings) | left | 1.1 | L 28, -35 cm; R 23, -39 cm | head to hips -21 to +11, nose up or down -35 to -26 | the file starts here | the file ends here or within 0.25 s | Short braking steps first |
| 16_52 | 1 to 172 | 120 | never in the air | 0.836, x1.132 | 4.1, 2.7, 3.2 | 3 (7 landings) | left | 1.1 | L 34, -26 cm; R 34, -35 cm | head to hips -34 to -4, nose up or down -40 to -28 | the file starts here | the file ends here or within 0.25 s | Short braking steps first |
| 16_53 | 1 to 142 | 120 | never in the air | 0.836, x1.132 | 3.6, 2.9, 3.1 | 2 (5 landings) | right | 1.9 | L 29, -38 cm; R 23, -35 cm | head to hips -13 to +18, nose up or down -41 to -31 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 16_54 | 1 to 137 | 120 | 10.7 (1) | 0.836, x1.132 | 3.4, 2.7, 3.7 | 1 (4 landings) | right | 1.3 | L 33, -21 cm; R 25, -32 cm | head to hips -7 to +16, nose up or down -36 to -27 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 16_39 | 1 to 147 | 120 | 8.9 (3) | 0.836, x1.132 | 3.1, 3.3, 3.0 | 1 (3 landings) | left | - | L 16, -35 cm; R 20, -39 cm | head to hips -16 to -6, nose up or down -28 to -19 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 16_40 | 1 to 194 | 120 | 9.8 (3) | 0.836, x1.132 | 2.8, 2.7, 2.8 | 1 (4 landings) | left | 4.8 | L 21, -36 cm; R 24, -37 cm | head to hips -12 to +6, nose up or down -26 to -18 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 16_49 | 1 to 127 | 120 | 8.7 (3) | 0.836, x1.132 | 4.7, 4.6, 4.6 | 1 (4 landings) | right | - | L 24, -32 cm; R 27, -35 cm | head to hips -8 to +6, nose up or down -31 to -21 | the file starts here | the file ends here or within 0.25 s | Small turn |
| 16_50 | 1 to 129 | 120 | 7.9 (3) | 0.836, x1.132 | 4.5, 4.1, 4.1 | 1 (3 landings) | left | - | L 23, -22 cm; R 20, -36 cm | head to hips -5 to +4, nose up or down -31 to -18 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 16_37 | 1 to 183 | 120 | 8.5 (4) | 0.836, x1.132 | 2.7, 2.5, 2.9 | 1 (4 landings) | left | - | L 21, -35 cm; R 18, -36 cm | head to hips -8 to +4, nose up or down -22 to -15 | the file starts here | the file ends here or within 0.25 s | Small turn |
| 16_38 | 1 to 167 | 120 | 8.7 (3) | 0.836, x1.132 | 2.9, 3.1, 3.2 | 1 (3 landings) | left | - | L 23, -31 cm; R 14, -34 cm | head to hips -15 to +1, nose up or down -24 to -19 | the file starts here | the file ends here or within 0.25 s | Small turn |
| 16_48 | 1 to 128 | 120 | 9.4 (4) | 0.836, x1.132 | 4.5, 4.4, 4.4 | 1 (4 landings) | left | - | L 27, -34 cm; R 25, -38 cm | head to hips -9 to +4, nose up or down -31 to -24 | the file starts here | the file ends here or within 0.25 s | Small turn |
| 127_09 | 1 to 197 | 120 | 8.6 (4) | 0.856, x1.106 | 3.6, 4.2, 2.4 | 2 (5 landings) | right | 6.8 | L 42, -25 cm; R 65, -37 cm | head to hips -35 to -6, nose up or down -27 to -13 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 127_10 | 1 to 167 | 120 | 7.2 (4) | 0.856, x1.106 | 3.7, 4.7, 3.0 | 2 (5 landings) | right | - | L 55, -25 cm; R 61, -36 cm | head to hips -38 to -5, nose up or down -29 to -23 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 127_11 | 1 to 200 | 120 | 7.0 (3) | 0.856, x1.106 | 3.5, 3.1, 2.6 | 2 (6 landings) | right | 1.5 | L 43, -26 cm; R 52, -42 cm | head to hips -13 to +24, nose up or down -34 to -18 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 127_12 | 1 to 177 | 120 | 9.8 (4) | 0.856, x1.106 | 3.7, 4.1, 3.2 | 2 (5 landings) | left | - | L 40, -27 cm; R 44, -31 cm | head to hips -13 to +10, nose up or down -26 to -13 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 127_15 | 1 to 163 | 120 | 9.1 (3) | 0.856, x1.106 | 3.3, 3.9, 2.7 | 1 (4 landings) | right | 3.3 | L 36, -31 cm; R 51, -44 cm | head to hips -17 to +7, nose up or down -28 to -19 | the file starts here | the file ends here or within 0.25 s | Nothing seen |
| 127_16 | 1 to 257 | 120 | 9.3 (3) | 0.856, x1.106 | 3.7, 3.6, 0.6 | 3 (7 landings) | left | 5.5 | L 48, -26 cm; R 72, -35 cm | head to hips -26 to +18, nose up or down -36 to -14 | the file starts here | the file ends here or within 0.25 s | Turns, then slows; not yet still at the end |
| 127_13 | 1 to 184 | 120 | 9.8 (3) | 0.856, x1.106 | 3.7, 3.1, 3.6 | 2 (5 landings) | left | - | L 58, -29 cm; R 42, -33 cm | head to hips -17 to -0, nose up or down -33 to -17 | the file starts here | the file ends here or within 0.25 s | Side-step, ends in the first direction |
| 127_14 | 1 to 151 | 120 | 6.2 (3) | 0.856, x1.106 | 4.0, 4.3, 4.2 | 1 (4 landings) | left | - | L 56, -37 cm; R 52, -40 cm | head to hips -13 to +9, nose up or down -33 to -21 | the file starts here | the file ends here or within 0.25 s | Side-step, ends in the first direction |
| 102_31 | 1 to 229 | 120 | 11.5 (3) | 0.780, x1.214 | 1.4, 2.6, 4.4 | 2 (6 landings) | left | 1.4 | L 78, -16 cm; R 43, -28 cm | head to hips -46 to +6, nose up or down -30 to -20 | the file starts here | the file ends here or within 0.25 s | Basketball drive |
| 102_32 | 85 to 301 | 120 | 8.2 (3) | 0.780, x1.214 | 1.4, 3.4, 4.3 | 2 (6 landings) | right | 2.1 | L 85, -27 cm; R 47, -25 cm | head to hips -30 to +27, nose up or down -34 to -13 | he does 0.2 m/s half a second before | the file ends here or within 0.25 s | Basketball drive |
| 102_26 | 73 to 433 | 120 | 9.2 (5) | 0.780, x1.214 | 2.3, 2.6, 2.5 | 5 (12 landings) | right | 0.1 | L 67, -24 cm; R 89, -10 cm | head to hips -18 to +49, nose up or down -36 to -14 | he does 0.6 m/s half a second before | the file ends here or within 0.25 s | Defender zigzag, body does not turn with the path |
| 102_16 | 1 to 212 | 120 | 8.7 (3) | 0.780, x1.214 | 2.2, 3.9, 4.3 | 2 (5 landings) | right | 0.3 | L 69, -8 cm; R 46, -42 cm | head to hips -52 to +6, nose up or down -38 to -7 | the file starts here | the file ends here or within 0.25 s | Fake first |
| 102_17 | 1 to 176 | 120 | 13.5 (1) | 0.780, x1.214 | 2.4, 3.9, 5.3 | 1 (4 landings) | left | 1.0 | L 85, -1 cm; R 47, -27 cm | head to hips -68 to +58, nose up or down -41 to -16 | the file starts here | the file ends here or within 0.25 s | Fake first |
| 102_03 | 1 to 152 | 120 | 10.0 (2) | 0.780, x1.214 | 1.2, 2.8, 3.4 | 1 (4 landings) | right | 0.8 | L 77, -21 cm; R 41, -26 cm | head to hips -17 to +23, nose up or down -30 to -10 | the file starts here | the file ends here or within 0.25 s | In use now. One arm swings more than the other, as with a ball |
| 102_04 | 1 to 166 | 120 | 11.4 (2) | 0.780, x1.214 | 1.1, 3.1, 2.5 | 1 (4 landings) | left | 0.5 | L 60, -19 cm; R 27, -46 cm | head to hips -44 to +8, nose up or down -30 to -17 | the file starts here | the file ends here or within 0.25 s | In use now. The same |
| 102_33 | 73 to 219 | 120 | never in the air | 0.780, x1.214 | 1.1, 3.2, 4.7 | 1 (3 landings) | left | 1.3 | L 94, -13 cm; R 58, -38 cm | head to hips +11 to +63, nose up or down -35 to -17 | he does 0.1 m/s half a second before | the file ends here or within 0.25 s | In use now. The same; from standing |
| 102_02 | 1 to 173 | 120 | 12.9 (3) | 0.780, x1.214 | 1.8, 3.8, 3.5 | 2 (5 landings) | right | - | L 73, -23 cm; R 41, -26 cm | head to hips -29 to +15, nose up or down -35 to -14 | the file starts here | the file ends here or within 0.25 s | Small turn; the same arms |

"-" for the bend: it never turns 45° while moving faster than 0.8 m/s. "Never in the air" means the fall could not be tested in that clip; the person's other clips were used.

## Table 2. Stops

| Clip | Top m/s (real man) | Seconds from 4 to 1 m/s | From 3 to 1 | Metres from 4 to 1 | Mean slowing, m/s² | Under 0.3 m/s from | Hips lowest | Trunk lean, least/most (forward +) | Highest hand, over the neck (cm) | Hand farthest to the side (cm) | Hips off the middle of the feet when he stands |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 127_05 | 5.4 (4.8) | 0.59 | 0.37 | 1.58 | 5.2 | 2.97 | 65 cm | -1/49 | R21 | R68 | 7 cm |
| 127_19 | 4.6 (4.2) | 0.63 | 0.45 | 1.49 | 4.8 | 1.80 | 76 cm | 4/27 | R28 | L58 | 5 cm |
| 127_20 | 4.5 (4.1) | 0.58 | 0.39 | 1.45 | 5.2 | 1.49 | 79 cm | -7/8 | R-25 | L52 | 6 cm |
| 127_18 | 4.6 (4.1) | 0.72 | 0.42 | 1.88 | 4.2 | 1.51 | 83 cm | -2/20 | R-44 | R38 | 6 cm |
| 102_25 | 4.3 (3.5) | 0.62 | 0.33 | 1.63 | 4.9 | 2.25 | 73 cm | 40/51 | L-46 | L52 | 3 cm |
| 102_24 | 4.3 (3.5) | 0.63 | 0.33 | 1.73 | 4.8 | 1.98 | 67 cm | 35/53 | L-48 | L49 | 19 cm |
| 102_23 | 4.1 (3.4) | 0.63 | 0.35 | 1.62 | 4.8 | never | 71 cm | 26/50 | L-33 | L60 | 22 cm |
| 104_57 | 5.3 (4.5) | 0.90 | 0.57 | 2.24 | 3.4 | 1.90 | 88 cm | -2/12 | L-35 | R41 | 12 cm |
| 16_08 | 4.1 (3.6) | 0.93 | 0.57 | 2.33 | 3.2 | 1.54 | 89 cm | -4/5 | L-26 | R28 | 8 cm |
| 104_56 | 5.6 (4.8) | 0.97 | 0.62 | 2.46 | 3.1 | 1.87 | 89 cm | -1/9 | L-37 | R38 | 4 cm |
| 127_17 | 4.2 (3.8) | 0.77 | 0.42 | 2.06 | 3.9 | 1.19 | 82 cm | -6/19 | L-41 | L28 | 6 cm |
| 128_07 | 3.8 (3.4) | never at 4 | 0.39 | 0.74 | 5.1 | 1.01 | 81 cm | -2/4 | R-47 | R27 | 7 cm |
| 128_08 | 2.4 (2.1) | never at 4 | - | 0.85 | 2.9 | 0.92 | 89 cm | -2/3 | R-44 | L28 | 10 cm |
| 128_05 | 3.1 (2.8) | never at 4 | 0.56 | 1.07 | 3.7 | never | 82 cm | -10/45 | L-35 | R34 | 39 cm |
| 128_06 | 3.2 (2.9) | never at 4 | 0.48 | 0.89 | 4.1 | never | 81 cm | -4/44 | L-24 | R35 | 41 cm |
| 104_09 | 3.8 (3.2) | never at 4 | 0.72 | 1.41 | 2.8 | 2.29 | 89 cm | -3/6 | R-33 | R26 | 9 cm |
| 104_10 | 3.9 (3.3) | never at 4 | 0.75 | 1.48 | 2.7 | 2.24 | 90 cm | -2/7 | R-33 | L28 | 11 cm |
| 143_02 | 3.6 (2.8) | never at 4 | 0.52 | 1.06 | 3.9 | 1.93 | 87 cm | 8/16 | L-39 | L32 | 10 cm |
| 16_57 | 3.8 (3.4) | never at 4 | 0.87 | 1.68 | 2.4 | 1.69 | 91 cm | -1/4 | L-30 | R26 | 3 cm |
| 141_02 | 3.7 (2.9) | never at 4 | 0.72 | 1.40 | 2.8 | never | 88 cm | -9/-3 | L-42 | L39 | 1 cm |
| 127_21 | 4.1 (3.7) | 0.70 | 0.44 | 1.85 | 4.3 | never | 77 cm | -5/34 | L-13 | R69 | 42 cm |
| 127_22 | 4.2 (3.8) | 1.01 | 0.29 | 3.05 | 3.0 | never | 74 cm | 1/38 | L-23 | L59 | 21 cm |
| 124_06 | 4.3 (3.9) | 1.16 | 0.89 | 2.43 | 2.7 | 4.62 | 77 cm | -7/29 | R57 | R74 | 13 cm |
| 75_02 | 3.8 (3.4) | never at 4 | 0.23 | 0.48 | 8.9 | 2.10 | 75 cm | -1/6 | L-24 | R32 | 11 cm |
| 127_16 | 4.5 (4.0) | 1.42 | 0.53 | 4.26 | 2.1 | never | 84 cm | -5/26 | L-31 | L36 | 7 cm |

"Never" can mean that he runs on or that the file ends. 127_21, 127_22 and 75_02 land from a hop; 124_06 lands from a lay-up; 102_23, 102_24 and 102_25 slide sideways as defenders.

What the arms do, seen on the strips and in the hand heights:

| Clip | Arms | How he ends |
|---|---|---|
| 127_05 | Flail: right hand goes 21 cm above the neck and 68 cm to the side | Pitched forward (49°), creeps on at 0.5 to 0.9 m/s, still only at 2.97 s |
| 127_19 | Flail one after the other: right hand 28 cm above the neck at about 0.8 s, left hand up at about 1.2 s | Still at 1.80 s, stands to about 2.7 s, then runs |
| 127_20 | Stay below the neck; left hand reaches out in front and to the side | Still at 1.49 s, upright, one foot in front, hips 6 cm off the middle of the feet; walks on from about 2.0 s |
| 127_18 | Low | Still at 1.51 s, feet together, 6 cm off the middle; runs from about 2.5 s |
| 127_17 | Low, calm | Still at 1.19 s, feet together, 6 cm off; runs from about 2.4 s |
| 104_57 | Run swing that dies out | Still at 1.90 s, stands to the end (3.20 s) |
| 104_56 | The same | Still at 1.87 s, stands to the end (3.07 s) |
| 16_08 | Small run swing that dies out | Still at 1.54 s, file ends at 1.99 s |
| 102_25, 102_24 | Low, out to the sides | Still, but in a low sideways stance |

**Feet during the stops** (foot, landing time, time down with strict to loose rule, slide, speed as it lands). The last feet stay down because he stands.

| Clip | Footfalls |
|---|---|
| 127_20 | R 0.32, 0.17 s (0.15 to 0.22), 3 cm, 4.1; L 0.59, 0.17 s (0.11 to 0.20), 6 cm, 4.1; R 0.86, 0.31 s (0.28 to 0.35), 3 cm, 2.7; L 1.01, 1.71 s (1.67 to 1.74), 5 cm, 2.0; R 1.39, 1.02 s (0.97 to 1.07), 3 cm, 0.5 |
| 127_18 | R 0.33, 0.28 s (0.19 to 0.31), 10 cm, 4.0; L 0.60, 0.46 s (0.42 to 0.53), 6 cm, 3.4; R 0.94, 1.58 s (1.55 to 1.62), 6 cm, 1.5; L 1.32, 1.48 s (1.44 to 1.58), 6 cm, 0.6 |
| 127_19 | R 0.32, 0.16 s (0.13 to 0.18), 2 cm, 4.3; L 0.57, 0.17 s (0.13 to 0.19), 5 cm, 4.2; R 0.82, 0.16 s (- to 0.23), 10 cm, 2.6; L 0.96, 0.47 s (0.45 to 0.52), 6 cm, 1.7; R 1.12, 1.98 s (0.97 to 2.02), 14 cm, 1.6; L 1.62, 1.77 s (1.72 to 1.84), 5 cm, 0.5 |
| 127_05 | R 0.43, 0.08 s (0.07 to 0.12), 2 cm, 5.0; L 0.61, 0.07 s (- to 0.11), 3 cm, 3.7; R 0.75, 0.06 s (- to 0.10), 4 cm, 3.3; L 0.87, 0.82 s (0.75 to 0.86), 5 cm, 2.4; R 0.99, 1.47 s (1.43 to 1.49), 8 cm, 2.1; L 2.16, 1.07+ s (1.04 to 1.09), 2 cm, 0.6; R 2.75, 0.47+ s (0.46 to 0.53), 2 cm, 0.3 |
| 127_17 | R 0.07, 0.19 s (0.16 to 0.22), 3 cm, 4.0; L 0.34, 0.27 s (0.21 to 0.30), 7 cm, 3.5; R 0.58, 1.80 s (1.76 to 1.84), 5 cm, 2.4; L 0.88, 1.83 s (1.82 to 1.88), 3 cm, 0.9 |
| 104_57 | L 0.53, 0.20 s (0.17 to 0.28), 8 cm, 3.7; R 0.88, 0.18 s (0.17 to 0.32), 3 cm, 2.7; L 1.14, 0.78 s (0.67 to 2.07), 9 cm, 2.1; R 1.56, 1.64+ s (1.62 to 1.68), 3 cm, 0.9; L 2.06, 1.14+ s (1.13 to 2.07), 1 cm, 0.2 |
| 104_56 | L 0.56, 0.17 s (0.16 to 0.25), 5 cm, 4.0; R 0.78, 0.23 s (0.15 to 0.26), 8 cm, 3.5; L 1.07, 0.41 s (0.34 to 0.47), 10 cm, 2.5; R 1.37, 1.70+ s (1.62 to 1.72), 9 cm, 1.6; L 1.70, 1.37+ s (1.36 to 1.41), 3 cm, 0.5 |
| 16_08 | R 0.29, 0.17 s (0.15 to 0.20), 1 cm, 3.6; L 0.59, 0.33 s (0.28 to 0.36), 5 cm, 3.0; R 0.87, 1.12+ s (0.75 to 1.14), 16 cm, 2.3; L 1.24, 0.75+ s (0.72 to 0.78), 3 cm, 0.9 |
| 102_25 | L 1.60, 0.07 s (- to 0.11), 1 cm, 3.6; R 1.70, 0.16 s (0.06 to 0.18), 8 cm, 3.1; L 1.86, 0.61+ s (0.58 to 0.62), 6 cm, 1.8; R 1.95, 0.52+ s (0.51 to 0.52), 5 cm, 1.4 |
| 102_24 | L 1.12, 0.13 s (0.12 to 0.16), 3 cm, 4.2; R 1.43, 1.29+ s (0.85 to 1.30), 14 cm, 3.2; L 1.56, 1.16+ s (1.15 to 1.18), 6 cm, 2.4 |
| 102_23 | L 1.46, 0.14 s (0.12 to 0.16), 4 cm, 4.1; R 1.73, 0.82 s (0.57 to 1.24), 22 cm, 3.2; L 1.84, 1.12+ s (1.11 to 1.12), 8 cm, 2.6 |

## Table 3. Right round and back

| Clip | Seconds | Path turns | Hips turn | m/s in, least, out (real man in) | Each footfall: foot, side of the turn, landing time: share of the turn until the next landing, time down (strict to loose rule), ball of the foot moves |
|---|---|---|---|---|---|
| 143_42 | 3.40-6.50 | +187 left | +184 | 3.2 0.2 3.4 (2.5) | R outside 3.40: +4°, 0.21 s (0.18 to 0.24), 2 cm; L inside 3.79: -3°, 0.20 s (0.17 to 0.24), 3 cm; R outside 4.14: +3°, 0.17 s (0.13 to 0.23), 4 cm; L inside 4.32: -7°, 0.69 s (0.64 to 0.81), 8 cm; R outside 4.52: +169°, 0.82 s (0.79 to 0.85), 4 cm; L inside 5.32: +12°, 0.44 s (0.40 to 0.60), 5 cm; R outside 5.83: +8°, 0.26 s (0.23 to 0.29), 2 cm; L inside 6.25: +0°, 0.24 s (0.23 to 0.28), 3 cm |
| 142_14 | 3.20-5.20 | +182 left | -181 | 3.1 0.1 2.8 (2.7) | R outside 3.27: +5°, 0.22 s (0.16 to 0.31), 4 cm; L inside 3.55: -10°, 0.31 s (0.28 to 0.33), 4 cm; R outside 3.88: +21°, 0.29 s (0.27 to 0.34), 5 cm; L inside 4.02: +158°, 0.53 s (0.50 to 0.56), 7 cm; R outside 4.46: +5°, 0.31 s (0.15 to 0.44), 2 cm; L inside 4.80: +3°, 0.37 s (0.35 to 0.40), 3 cm; R outside 5.19: +1°, 0.24 s (0.21 to 0.28), 2 cm |
| 142_14b | 6.10-8.30 | +175 left | -178 | 2.7 0.0 2.7 (2.3) | L inside 6.14: -10°, 0.40 s (0.37 to 0.42), 6 cm; R outside 6.53: +7°, 0.40 s (0.36 to 0.45), 9 cm; L inside 6.82: +43°, 0.88 s (0.83 to 0.89), 7 cm; R outside 7.09: +136°, 0.17 s (0.07 to 0.28), 1 cm; R outside 7.53: +2°, 0.48 s (0.42 to 0.60), 4 cm; L inside 7.95: -3°, 0.38 s (0.36 to 0.40), 4 cm |
| 142_14c | 9.20-11.20 | +176 left | -179 | 2.8 0.1 2.6 (2.4) | L inside 9.27: -8°, 0.38 s (0.35 to 0.40), 5 cm; R outside 9.66: +12°, 0.42 s (0.38 to 0.55), 9 cm; L inside 9.91: +160°, 0.63 s (0.60 to 0.65), 8 cm; R outside 10.47: +16°, 0.10 s (- to 0.40), 0 cm; R outside 10.68: +3°, 0.07 s (- to 0.40), 1 cm; L inside 10.78: -6°, 0.40 s (0.38 to 0.43), 4 cm; R outside 11.14: -1°, 0.21 s (0.07 to 0.26), 1 cm |
| 102_28 | 2.00-3.40 | +180 left | -10 | 3.0 0.0 3.4 (2.5) | L inside 2.02: +2°, 0.12 s (0.07 to 0.15), 2 cm; R outside 2.26: +1°, 0.14 s (0.08 to 0.75), 6 cm; L inside 2.30: +7°, 0.57 s (0.55 to 0.60), 3 cm; R outside 2.44: +167°, 0.53 s (0.48 to 0.75), 6 cm; L inside 3.12: +7°, 0.20 s (0.18 to 0.22), 1 cm; R outside 3.29: -2°, 0.14 s (0.11 to 0.17), 7 cm |
| 102_28b | 3.40-5.00 | -182 right | +21 | 3.4 0.0 3.6 (2.8) | L outside 3.58: -4°, 0.95 s (0.57 to 0.97), 20 cm; R inside 3.67: -181°, 0.75 s (0.63 to 0.78), 18 cm; R inside 4.67: -8°, 0.20 s (0.17 to 0.23), 4 cm; L outside 4.83: +7°, 0.17 s (0.15 to 0.20), 2 cm |
| 141_34 | 3.00-5.20 | +201 left | -204 | 2.8 0.1 0.6 (2.2) | R outside 3.33: +11°, 0.61 s (0.57 to 0.64), 12 cm; L inside 3.81: +44°, 0.83 s (0.66 to 0.94), 18 cm; R outside 4.24: +108°, 0.98+ s (0.90 to 1.04), 6 cm; L inside 4.82: +44°, 0.41+ s (0.40 to 0.44), 5 cm |
| 139_10 | 5.00-9.90 | -170 right | +176 | 2.5 0.0 2.4 (2.1) | R inside 5.13: +13°, 0.23 s (0.19 to 0.28), 4 cm; L outside 5.48: -39°, 0.64 s (0.54 to 0.80), 6 cm; R inside 5.80: +142°, 0.90 s (0.85 to 0.97), 4 cm; L outside 6.58: -38°, 0.96 s (0.91 to 2.97), 6 cm; R inside 7.22: -182°, 1.84 s (1.82 to 1.94), 2 cm; L outside 7.91: -75°, 1.52 s (1.42 to 2.97), 5 cm; R inside 9.47: +8°, 0.35 s (0.33 to 0.39), 4 cm |
| 38_03 | 1.00-3.60 | +180 left | +187 | 3.8 1.3 2.9 (3.1) | L inside 1.12: +3°, 0.25 s (0.22 to 0.28), 4 cm; R outside 1.52: +30°, 0.22 s (0.17 to 0.23), 7 cm; L inside 1.84: +46°, 0.35 s (0.28 to 0.42), 4 cm; R outside 2.23: +14°, 0.28 s (0.15 to 0.33), 8 cm; L inside 2.57: +32°, 0.38 s (0.35 to 0.41), 4 cm; R outside 2.91: +41°, 0.30 s (0.26 to 0.33), 6 cm; L inside 3.28: +11°, 0.33 s (0.23 to 0.36), 7 cm |
| 139_12 | 3.40-6.10 | +180 left | +205 | 2.6 1.3 2.8 (2.1) | L inside 3.44: +4°, 0.17 s (0.11 to 0.28), 2 cm; R outside 3.74: +44°, 0.27 s (0.23 to 0.30), 5 cm; L inside 4.19: +14°, 0.24 s (0.17 to 0.34), 2 cm; R outside 4.48: +56°, 0.31 s (0.28 to 0.34), 3 cm; L inside 4.88: +35°, 0.33 s (0.31 to 0.37), 4 cm; R outside 5.33: +23°, 0.27 s (0.24 to 0.29), 3 cm; L inside 5.73: +5°, 0.28 s (0.25 to 0.32), 5 cm |
| 139_13 | 9.60-11.90 | +174 left | +181 | 2.4 1.4 3.1 (1.9) | L inside 9.68: +3°, 0.13 s (- to 0.25), 1 cm; R outside 9.92: +47°, 0.25 s (0.22 to 0.28), 3 cm; L inside 10.30: +24°, 0.30 s (0.27 to 0.38), 4 cm; R outside 10.63: +58°, 0.29 s (0.27 to 0.33), 3 cm; L inside 11.05: +22°, 0.27 s (0.23 to 0.32), 3 cm; R outside 11.44: +19°, 0.25 s (0.23 to 0.28), 3 cm; L inside 11.86: -0°, 0.23 s (0.19 to 0.28), 4 cm |
| 143_04 | 9.00-11.30 | +221 left | +224 | 2.3 1.7 2.9 (1.8) | L inside 9.05: +24°, 0.27 s (0.23 to 0.31), 4 cm; R outside 9.38: +29°, 0.24 s (0.21 to 0.27), 6 cm; L inside 9.69: +31°, 0.26 s (0.22 to 0.32), 5 cm; R outside 9.98: +38°, 0.29 s (0.25 to 0.33), 6 cm; L inside 10.31: +36°, 0.29 s (0.24 to 0.33), 6 cm; R outside 10.65: +35°, 0.24 s (0.21 to 0.27), 5 cm; L inside 10.98: +29°, 0.23 s (0.18 to 0.26), 4 cm; R outside 11.29: -0°, 0.22 s (0.20 to 0.24), 4 cm |
| 104_33 | 5.40-8.00 | -176 right | -211 | 2.6 1.3 2.4 (2.2) | L outside 5.61: -41°, 0.37 s (0.29 to 0.40), 9 cm; R inside 6.08: +2°, 0.10 s (0.08 to 0.28), 2 cm; R inside 6.26: -1°, 0.08 s (- to 0.28), 3 cm; L outside 6.28: -57°, 0.38 s (0.22 to 0.44), 6 cm; R inside 6.68: -4°, 0.07 s (0.07 to 0.07), 4 cm; L outside 7.07: -51°, 0.42 s (0.33 to 0.47), 6 cm; R inside 7.42: -25°, 0.39 s (0.37 to 0.47), 5 cm; L outside 7.82: -2°, 0.41 s (0.38 to 0.44), 8 cm |
| 54_08 | 2.80-4.70 | +173 left | +177 | 2.4 1.5 2.5 (2.0) | R outside 2.92: +19°, 0.27 s (0.24 to 0.28), 8 cm; L inside 3.24: +6°, 0.25 s (0.18 to 0.28), 5 cm; R outside 3.53: +43°, 0.26 s (0.18 to 0.28), 6 cm; L inside 3.79: +22°, 0.27 s (0.22 to 0.32), 6 cm; R outside 4.07: +42°, 0.25 s (0.24 to 0.28), 6 cm; L inside 4.33: +40°, 0.31 s (0.27 to 0.32), 4 cm |

Seen on the strips: 143_42 runs in, puts the left foot down (4.32 s), sets the right foot across the way (4.52 s), swings round to his left over it and runs back. 142_14 is a man in a hurry who walks: he turns his body to his **right** each time, though the small arc of the path counts as left. So "inside" and "outside" say little there. 102_28 goes back without turning his body. The rest go round in an arc, or stop first.

## Table 4. Cuts and turns up to about 60°

| Clip | Seconds | Path turns | Hips turn | m/s in, least, out (real man in) | Each footfall: foot, side of the turn, landing time: share of the turn until the next landing, time down (strict to loose rule), ball of the foot moves |
|---|---|---|---|---|---|
| 127_15 | 0.00-1.35 | +59 left | +68 | 4.2 2.6 4.4 (3.8) | R outside 0.33: +28°, 0.22 s (0.18 to 0.25), 4 cm; L inside 0.67: +9°, 0.17 s (0.15 to 0.20), 2 cm; R outside 0.96: +20°, 0.20 s (0.15 to 0.23), 5 cm; L inside 1.25: +1°, 0.11+ s (0.10 to 0.12), 2 cm |
| 127_11 | 0.00-1.66 | +52 left | +58 | 4.4 2.5 3.7 (4.0) | R outside 0.30: +11°, 0.16 s (0.13 to 0.18), 2 cm; L inside 0.57: +0°, 0.12 s (0.09 to 0.14), 3 cm; R outside 0.76: +29°, 0.16 s (0.12 to 0.18), 3 cm; L inside 0.93: +9°, 0.23 s (0.19 to 0.27), 3 cm; R outside 1.26: +7°, 0.20 s (0.17 to 0.23), 4 cm; L inside 1.54: -1°, 0.12+ s (0.11 to 0.14), 1 cm |
| 127_16 | 0.00-1.40 | -46 right | -50 | 4.5 2.4 3.7 (4.0) | L outside 0.01: -11°, 0.19 s (0.17 to 0.23), 3 cm; R inside 0.34: -1°, 0.17 s (0.16 to 0.21), 2 cm; L outside 0.59: -25°, 0.15 s (0.12 to 0.19), 2 cm; R inside 0.88: -5°, 0.22 s (0.19 to 0.24), 2 cm; L outside 1.22: -3°, 0.33 s (0.30 to 0.38), 7 cm |
| 127_09 | 0.00-1.64 | -40 right | -38 | 4.5 2.4 4.1 (4.1) | R inside 0.32: -3°, 0.20 s (0.19 to 0.23), 2 cm; L outside 0.61: -19°, 0.17 s (0.13 to 0.19), 5 cm; R inside 0.87: -5°, 0.18 s (0.17 to 0.22), 2 cm; L outside 1.18: -6°, 0.18 s (0.16 to 0.23), 4 cm; R inside 1.43: +5°, 0.22+ s (0.20 to 0.23), 1 cm |
| 127_10 | 0.00-1.39 | -35 right | -42 | 4.6 2.9 4.3 (4.2) | R inside 0.34: -5°, 0.16 s (0.14 to 0.17), 3 cm; L outside 0.58: -14°, 0.16 s (0.14 to 0.17), 3 cm; R inside 0.85: +4°, 0.15 s (0.12 to 0.17), 2 cm; L outside 1.10: -6°, 0.13 s (0.10 to 0.16), 4 cm; R inside 1.31: +1°, 0.09+ s (0.08 to 0.11), 2 cm |
| 127_12 | 0.00-1.47 | +31 left | +36 | 4.4 3.1 4.4 (4.0) | L inside 0.03: -3°, 0.23 s (0.22 to 0.25), 3 cm; R outside 0.38: +16°, 0.17 s (0.15 to 0.20), 2 cm; L inside 0.73: +7°, 0.12 s (0.09 to 0.17), 1 cm; R outside 1.05: +11°, 0.19 s (0.15 to 0.22), 3 cm; L inside 1.38: +1°, 0.10+ s (0.08 to 0.12), 3 cm |
| 16_39 | 0.00-1.22 | -41 right | -49 | 3.5 2.8 3.4 (3.1) | L outside 0.26: -22°, 0.18 s (0.16 to 0.23), 2 cm; R inside 0.62: -7°, 0.20 s (0.17 to 0.24), 2 cm; L outside 0.97: -4°, 0.23 s (0.18 to 0.25), 4 cm |
| 16_40 | 0.00-1.61 | -39 right | -44 | 2.9 2.3 3.0 (2.5) | L outside 0.23: -29°, 0.23 s (0.20 to 0.28), 3 cm; R inside 0.61: -2°, 0.22 s (0.20 to 0.27), 2 cm; L outside 1.01: -7°, 0.25 s (0.19 to 0.29), 5 cm; R inside 1.37: +4°, 0.24 s (0.21 to 0.26), 2 cm |
| 16_50 | 0.00-1.07 | -37 right | -42 | 4.6 3.9 4.4 (4.0) | L outside 0.20: -19°, 0.17 s (0.13 to 0.20), 4 cm; R inside 0.51: -7°, 0.14 s (0.13 to 0.19), 2 cm; L outside 0.78: -10°, 0.17 s (0.14 to 0.21), 4 cm |
| 16_49 | 0.00-1.05 | -27 right | -40 | 4.8 4.1 4.8 (4.2) | R inside 0.07: +1°, 0.14 s (0.12 to 0.17), 1 cm; L outside 0.33: -18°, 0.17 s (0.14 to 0.19), 2 cm; R inside 0.60: -5°, 0.15 s (0.12 to 0.17), 2 cm; L outside 0.88: -5°, 0.16 s (0.13 to 0.18), 3 cm |
| 16_48 | 0.00-1.06 | +26 left | +49 | 4.8 4.3 4.8 (4.3) | L inside 0.21: -2°, 0.09 s (0.07 to 0.12), 2 cm; R outside 0.47: +17°, 0.13 s (0.12 to 0.16), 1 cm; L inside 0.71: +6°, 0.15 s (0.12 to 0.19), 1 cm; R outside 1.00: -0°, 0.07+ s (0.06 to 0.08), 2 cm |
| 16_37 | 0.00-1.52 | +30 left | +41 | 3.1 2.4 3.0 (2.7) | L inside 0.30: +16°, 0.20 s (0.17 to 0.28), 2 cm; R outside 0.68: +11°, 0.21 s (0.19 to 0.27), 1 cm; L inside 1.07: -2°, 0.23 s (0.19 to 0.28), 2 cm; R outside 1.45: -1°, 0.08+ s (0.07 to 0.10), 1 cm |
| 16_38 | 0.00-1.39 | +31 left | +45 | 3.2 2.7 3.2 (2.9) | L inside 0.33: +14°, 0.23 s (0.19 to 0.26), 4 cm; R outside 0.72: +11°, 0.20 s (0.18 to 0.26), 2 cm; L inside 1.07: -1°, 0.26 s (0.22 to 0.28), 5 cm |
| 128_02 | 0.00-1.38 | +11 left | +27 | 4.4 3.6 4.7 (4.0) | L inside 0.01: -3°, 0.20 s (0.17 to 0.23), 2 cm; R outside 0.32: +12°, 0.18 s (0.16 to 0.22), 2 cm; L inside 0.62: -4°, 0.17 s (0.15 to 0.21), 3 cm; R outside 0.91: +7°, 0.17 s (0.14 to 0.20), 2 cm; L inside 1.22: +0°, 0.17+ s (0.17 to 0.19), 2 cm |
| 128_03 | 0.00-1.36 | -23 right | -22 | 4.3 3.6 4.9 (3.9) | L outside 0.02: -9°, 0.22 s (0.17 to 0.24), 3 cm; R inside 0.38: +5°, 0.19 s (0.17 to 0.23), 2 cm; L outside 0.74: -18°, 0.20 s (0.17 to 0.23), 2 cm; R inside 1.05: -1°, 0.19 s (0.17 to 0.23), 2 cm |
| 127_13 | 0.00-1.53 | -3 right | +6 | 4.2 3.0 4.4 (3.8) | L outside 0.03: +2°, 0.23 s (0.19 to 0.27), 4 cm; R inside 0.35: +17°, 0.20 s (0.17 to 0.23), 3 cm; L outside 0.69: -19°, 0.25 s (0.21 to 0.28), 3 cm; R inside 0.98: -1°, 0.23 s (0.18 to 0.25), 4 cm; L outside 1.35: -2°, 0.19+ s (0.18 to 0.21), 3 cm |
| 127_14 | 0.00-1.25 | -4 right | -2 | 4.3 3.5 4.5 (3.9) | L outside 0.23: -16°, 0.19 s (0.16 to 0.21), 4 cm; R inside 0.46: -4°, 0.18 s (0.17 to 0.21), 3 cm; L outside 0.75: +4°, 0.18 s (0.16 to 0.21), 4 cm; R inside 1.03: +10°, 0.20 s (0.17 to 0.22), 4 cm |

## Table 5. Turns of about 70 to 100°

| Clip | Seconds | Path turns | Hips turn | m/s in, least, out (real man in) | Each footfall: foot, side of the turn, landing time: share of the turn until the next landing, time down (strict to loose rule), ball of the foot moves |
|---|---|---|---|---|---|
| 16_51 | 0.00-1.48 | +93 left | +87 | 4.3 2.3 3.0 (3.8) | L inside 0.17: -1°, 0.11 s (0.09 to 0.13), 2 cm; R outside 0.33: +14°, 0.10 s (0.07 to 0.12), 3 cm; L inside 0.47: -2°, 0.10 s (0.07 to 0.12), 3 cm; R outside 0.59: +27°, 0.20 s (0.17 to 0.22), 3 cm; L inside 0.80: +20°, 0.25 s (0.21 to 0.27), 4 cm; R outside 1.08: +28°, 0.22 s (0.20 to 0.23), 2 cm; L inside 1.34: +6°, 0.14+ s (0.13 to 0.15), 1 cm |
| 16_52 | 0.05-1.43 | +88 left | +79 | 3.9 2.3 3.3 (3.4) | L inside 0.09: +2°, 0.10 s (0.08 to 0.12), 2 cm; R outside 0.27: +10°, 0.07 s (- to 0.09), 2 cm; L inside 0.35: +1°, 0.12 s (0.09 to 0.13), 2 cm; R outside 0.48: +28°, 0.23 s (0.19 to 0.25), 5 cm; L inside 0.72: +22°, 0.23 s (0.19 to 0.26), 2 cm; R outside 0.99: +20°, 0.21 s (0.17 to 0.23), 3 cm; L inside 1.25: +5°, 0.19+ s (0.18 to 0.20), 2 cm |
| 16_53 | 0.00-1.18 | -73 right | -66 | 3.7 2.8 3.2 (3.2) | R inside 0.13: -0°, 0.12 s (0.11 to 0.15), 1 cm; L outside 0.29: -28°, 0.17 s (0.16 to 0.20), 3 cm; R inside 0.51: -12°, 0.20 s (0.17 to 0.23), 2 cm; L outside 0.76: -27°, 0.19 s (0.16 to 0.22), 4 cm; R inside 1.02: -6°, 0.17+ s (0.16 to 0.19), 2 cm |
| 16_54 | 0.00-1.14 | -74 right | -78 | 3.5 2.6 3.7 (3.1) | R inside 0.14: -4°, 0.13 s (0.12 to 0.16), 2 cm; L outside 0.30: -37°, 0.22 s (0.20 to 0.24), 3 cm; R inside 0.56: -19°, 0.20 s (0.17 to 0.26), 2 cm; L outside 0.84: -14°, 0.18 s (0.17 to 0.23), 2 cm |
| 16_41 | 0.00-1.32 | +78 left | +92 | 3.3 1.8 2.8 (2.9) | L inside 0.27: +3°, 0.22 s (0.15 to 0.28), 9 cm; R outside 0.56: +51°, 0.28 s (0.24 to 0.33), 4 cm; L inside 0.93: +24°, 0.25 s (0.17 to 0.28), 3 cm; R outside 1.27: +0°, 0.06+ s (- to 0.07), 1 cm |
| 16_42 | 0.00-1.71 | +90 left | +102 | 3.1 1.6 2.9 (2.7) | L inside 0.28: -2°, 0.24 s (0.22 to 0.28), 5 cm; R outside 0.59: +49°, 0.32 s (0.23 to 0.35), 7 cm; L inside 0.81: +35°, 0.38 s (0.31 to 0.45), 5 cm; R outside 1.30: +7°, 0.23 s (0.19 to 0.27), 2 cm |
| 16_43 | 0.00-1.74 | -85 right | -86 | 3.1 2.2 3.0 (2.8) | L outside 0.31: -11°, 0.13 s (0.11 to 0.17), 2 cm; L outside 0.64: -30°, 0.21 s (0.17 to 0.25), 3 cm; R inside 0.82: -30°, 0.21 s (- to 0.45), 3 cm; L outside 1.22: -17°, 0.23 s (0.22 to 0.27), 3 cm; R inside 1.55: -1°, 0.20+ s (0.17 to 0.22), 2 cm |
| 16_44 | 0.00-1.79 | -90 right | -90 | 2.7 1.7 2.8 (2.4) | R inside 0.27: -3°, 0.22 s (0.19 to 0.30), 2 cm; L outside 0.57: -44°, 0.23 s (0.20 to 0.28), 2 cm; R inside 0.92: -25°, 0.23 s (0.20 to 0.29), 3 cm; L outside 1.27: -18°, 0.27 s (0.23 to 0.29), 4 cm; R inside 1.62: +4°, 0.18+ s (0.17 to 0.20), 2 cm |
| 102_26 | 0.60-2.00 | +93 left | -77 | 2.5 1.1 2.5 (2.1) | R outside 0.72: +10°, 0.22 s (0.19 to 0.23), 6 cm; L inside 0.85: +7°, 0.19 s (0.16 to 0.21), 4 cm; L inside 1.17: +13°, 0.48 s (0.46 to 0.51), 5 cm; R outside 1.23: +59°, 0.16 s (0.10 to 0.20), 5 cm; R outside 1.55: +8°, 0.25 s (0.21 to 0.28), 4 cm; L inside 1.93: +0°, 0.21 s (0.17 to 0.23), 3 cm |
| 102_26b | 2.00-3.60 | -99 right | +82 | 2.7 0.8 2.7 (2.3) | R inside 2.04: -6°, 0.19 s (0.17 to 0.21), 6 cm; L outside 2.35: -3°, 0.38 s (0.34 to 0.39), 6 cm; R inside 2.42: -101°, 0.58 s (0.57 to 0.62), 5 cm; L outside 2.98: +7°, 0.17 s (0.12 to 0.19), 4 cm; R inside 3.28: +1°, 0.22 s (0.21 to 0.23), 6 cm; L outside 3.44: +4°, 0.20 s (0.13 to 0.24), 4 cm |
| 102_31 | 0.00-1.90 | -71 right | -28 | 3.6 1.4 4.8 (3.0) | L outside 0.15: -19°, 0.28 s (0.27 to 0.30), 2 cm; R inside 0.54: -13°, 0.23 s (0.19 to 0.25), 5 cm; L outside 0.78: -38°, 0.26 s (0.24 to 0.28), 2 cm; R inside 1.14: -15°, 0.21 s (0.19 to 0.23), 2 cm; L outside 1.38: +0°, 0.21 s (0.18 to 0.22), 3 cm; R inside 1.68: +9°, 0.19 s (0.17 to 0.21), 4 cm |
| 102_32 | 0.80-2.50 | +97 left | +64 | 2.8 1.6 4.4 (2.3) | L inside 1.18: +14°, 0.17 s (0.10 to 0.20), 4 cm; R outside 1.38: +26°, 0.27 s (0.24 to 0.29), 5 cm; L inside 1.72: +18°, 0.17 s (0.15 to 0.20), 2 cm; R outside 2.01: +15°, 0.17 s (0.15 to 0.18), 3 cm; L inside 2.30: +2°, 0.19 s (0.15 to 0.21), 4 cm |

102_26 and 102_31, 102_32 are basketball moves (defender, drives). In 102_26 one step does most of a turn of about 95°, but at 2.0 to 2.1 m/s, and his body does not turn with the path. **135°:** no single clip found, only bends over many steps.

## Table 6. The tight turns in use now, and their neighbours

| Clip | Seconds | Path turns | Hips turn | m/s in, least, out (real man in) | Each footfall: foot, side of the turn, landing time: share of the turn until the next landing, time down (strict to loose rule), ball of the foot moves |
|---|---|---|---|---|---|
| 102_03 | 0.00-1.26 | +71 left | +45 | 1.8 1.1 3.9 (1.5) | R outside 0.17: +39°, 0.36 s (0.33 to 0.38), 5 cm; L inside 0.53: +24°, 0.24 s (0.20 to 0.27), 4 cm; R outside 0.89: +8°, 0.21 s (0.18 to 0.24), 2 cm; L inside 1.20: +1°, 0.07+ s (- to 0.07), 2 cm |
| 102_04 | 0.00-1.38 | -79 right | -72 | 2.1 1.1 3.6 (1.7) | L outside 0.14: -53°, 0.32 s (0.31 to 0.33), 3 cm; R inside 0.54: -10°, 0.23 s (0.19 to 0.24), 3 cm; L outside 0.84: -18°, 0.23 s (0.23 to 0.25), 3 cm; R inside 1.21: -2°, 0.18+ s (0.17 to 0.19), 4 cm |
| 102_33 | 0.80-1.82 | -37 right | -3 | 2.4 1.7 4.8 (2.0) | L outside 0.92: -30°, 0.32 s (0.30 to 0.33), 2 cm; R inside 1.28: -12°, 0.23 s (0.20 to 0.25), 3 cm; L outside 1.57: +5°, 0.23 s (0.21 to 0.24), 4 cm |
| 102_02 | 0.00-1.44 | +25 left | +42 | 3.5 1.7 4.3 (2.9) | R outside 0.01: -6°, 0.28 s (0.27 to 0.31), 3 cm; L inside 0.34: +6°, 0.23 s (0.21 to 0.24), 3 cm; R outside 0.68: +18°, 0.21 s (0.18 to 0.23), 5 cm; L inside 0.97: +6°, 0.22 s (0.19 to 0.23), 4 cm; R outside 1.33: -0°, 0.12+ s (0.11 to 0.13), 2 cm |
| 102_16 | 0.00-1.77 | +24 left | +27 | 2.2 1.3 5.1 (1.8) | R outside 0.33: +45°, 0.35 s (0.30 to 0.38), 7 cm; L inside 0.72: +1°, 0.19 s (0.16 to 0.24), 3 cm; R outside 1.01: -10°, 0.17 s (0.16 to 0.19), 3 cm; L inside 1.31: -10°, 0.17 s (0.15 to 0.18), 2 cm; R outside 1.60: -8°, 0.17+ s (0.14 to 0.18), 5 cm |
| 102_17 | 0.00-1.46 | -20 right | +14 | 2.4 1.5 5.3 (2.0) | L outside 0.23: -35°, 0.28 s (0.25 to 0.30), 4 cm; R inside 0.58: +2°, 0.20 s (0.11 to 0.23), 7 cm; L outside 0.88: +15°, 0.19 s (0.12 to 0.24), 4 cm; R inside 1.14: +7°, 0.20 s (0.18 to 0.21), 5 cm |

Person 102 is "Basketball" in CMU's index, and only 102_10 is named as without a ball. A ball is not in the files, so whether he had one **cannot be told**. In 102_03, 102_04 and 102_33 the left hand swings farther than the right (77 to 41 cm, 60 to 27, 94 to 58). In 16_41 to 16_44 both swing about the same, 15 to 33 cm.

## Opened and turned down

102 opened, 54 in Table 1, **48 turned down** (some of these still have a row in Tables 2 to 4 for their numbers):

| Clips | Why |
|---|---|
| 104_09, 104_10, 16_57 (in use now), 141_02, 128_05, 128_06, 128_08 | Stop, but never at 4 m/s; the 128 ones start already slowing |
| 127_21, 127_22, 75_02, 124_06 | Land from a hop, jump or lay-up |
| 104_01, 104_55, 104_18, 09_10, 20_10 | The recording jumps or starts in a T pose; the "stop" is not real |
| 35_22 | The last pictures are frozen |
| 107_07, 75_15, 135_05 | Standing jump and walk; jumps; slow lunges |
| 121_08, 121_09, 121_11, 121_19, 121_29 | Acrobatics |
| 61_05 | Salsa |
| 104_32, 104_33, 54_08 | Acted or styled walks |
| 111_24, 77_12, 77_13 | Walks round in an arc; 77_12 and 77_13 are the same recordings as 139_12 and 139_13 |
| 102_11, 102_12, 102_15 | Spin moves, the body goes round about 300° |
| 102_13, 102_14, 102_18, 102_19, 102_20, 102_21 | Fakes, with little change of way |
| 128_02, 128_03 | Turn only 11 and 23° |
| 102_05, 102_06, 102_07, 102_10, 127_08 | Opened only to compare how the arms swing |

Known by numbers only, no strip looked at: 104_01, 77_12, 77_13, 102_05, 102_06, 102_07, 102_10, 127_08.

The same recordings stand in CMU under two numbers: 106 = 141, 77 = 139, 78 = 102, 84 = 74, 85 = 117, 90 = 121, 91 = 105.

## How sure

- **Good:** speeds, times and strides of clips from persons 16, 102, 127 (many flights at the right fall speed, two readers agree within about 0.3 m/s).
- **Fair:** time a foot is down. The strict and loose rules differ by up to 0.1 s for most running steps, more for standing feet. Slide is good to a few cm: the ball of the foot also rolls.
- **Weak:** the picture rate of 142_14; the first tenth of a second of 104_56; the floor of person 128 (my own correction).
- **Not checked:** whether my search missed a clip that slows or turns more gently than its limits; nothing was tried in the game; finger and toe quality; the blocked sources.

Files in `work/05-researcher/`: `per_clip.py` (Table 1), `measure.py` (Tables 2 to 6), `stop_feet.py`, `strip.py`, `strips/` (one picture a clip), and the typed remarks in `write_data.py`.
