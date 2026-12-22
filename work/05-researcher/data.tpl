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
{{PERCLIP}}

"-" for the bend: it never turns 45° while moving faster than 0.8 m/s. "Never in the air" means the fall could not be tested in that clip; the person's other clips were used.

## Table 2. Stops

| Clip | Top m/s (real man) | Seconds from 4 to 1 m/s | From 3 to 1 | Metres from 4 to 1 | Mean slowing, m/s² | Under 0.3 m/s from | Hips lowest | Trunk lean, least/most (forward +) | Highest hand, over the neck (cm) | Hand farthest to the side (cm) | Hips off the middle of the feet when he stands |
|---|---|---|---|---|---|---|---|---|---|---|---|
{{STOPS}}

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
{{FEET}}

## Table 3. Right round and back

{{TH}}
{{BACK}}

Seen on the strips: 143_42 runs in, puts the left foot down (4.32 s), sets the right foot across the way (4.52 s), swings round to his left over it and runs back. 142_14 is a man in a hurry who walks: he turns his body to his **right** each time, though the small arc of the path counts as left. So "inside" and "outside" say little there. 102_28 goes back without turning his body. The rest go round in an arc, or stop first.

## Table 4. Cuts and turns up to about 60°

{{TH}}
{{C45}}

## Table 5. Turns of about 70 to 100°

{{TH}}
{{C90}}

102_26 and 102_31, 102_32 are basketball moves (defender, drives). In 102_26 one step does most of a turn of about 95°, but at 2.0 to 2.1 m/s, and his body does not turn with the path. **135°:** no single clip found, only bends over many steps.

## Table 6. The tight turns in use now, and their neighbours

{{TH}}
{{TIGHT}}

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
