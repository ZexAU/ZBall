# 04 data: recordings with a full run, and a start into it

For CJ, in five lines:
1. 74 recordings were put on the 1.90 m man and looked at, out of four libraries searched by speed (CMU, ACCAD, HDM05, 100STYLE).
2. Three ACCAD recordings hold two whole strides at a steady 5 m/s or more on our man. No recording found holds 6, 7 or 8 m/s.
3. Starts from standing with the first three steps whole exist up to about 5 m/s; one start from a split stance goes on to about 6 m/s.
4. Speeds here are on the 1.90 m man. The person's own speed is that number divided by "size".
5. Five more people in the CMU files were recorded at 60 pictures a second though the files say 120, so clips that look very fast there are not.

Studied: ZBall main at b62a96f35b8376f76d3c534c3c17ea0d574f6713 (one file, motion-brief-11-result.md) and motion-oneshot at 3b89a2d. Repeat it with work/04-researcher/README.md.

## How it was measured

- **On the man:** CMU clips went through the project's own `real.js`, unchanged. ACCAD and HDM05 have other skeletons, so they went through `bvh-open.py` and `amc-open.py`, written here to do the same: made bigger by our leg over theirs; ankles stay; trunk, arms and head keep their directions and get our lengths. Nothing is smoothed. ACCAD's 30 pictures a second are joined by straight lines.
- **Speed:** the hips along the floor over 0.4 s. In the first and last 0.2 s of a clip the window is shorter, so those numbers carry the push of a single step and can read up to about 0.4 too high or low. "Top" in the tables is from full windows only.
- **Strides:** from a foot at its farthest ahead of the hips to the same foot there again. Its speed is the distance of the hips over that time. This also works at 30 pictures a second, where the project's feet-are-down rule often finds nothing.
- **Pictures a second:** how fast the body falls while both feet are off the floor, in the person's own metres. 9.8 means that the rate and the size are both right.
- **Leg** = thigh + shin of the recording's skeleton. Ours is 0.947 m. "Tall" is a guess: 1.90 m divided by size. No source used gives a height for these people (100STYLE's actor is given as 182 cm in motion brief 11; I did not see that myself).
- A clip's file name in CMU is `subject_number`. Picture 0 of a CMU file is a T pose, so 0.00 s is picture 1.

## Sources and terms

| Source | Terms, in its own words | Read at | What was searched |
| --- | --- | --- | --- |
| CMU | "This data is free for use in research and commercial projects worldwide." | [READMEFIRST.txt of the BVH copy](https://github.com/una-dinosauria/cmu-mocap/blob/master/READMEFIRST.txt), which quotes CMU's home page | All 2,548 files, by the path of the hips. CMU's own site did not answer (connection reset), so its "may not resell this data" line is from motion brief 11, not seen by me |
| ACCAD, Ohio State | "licensed under a Creative Commons Attribution 3.0 Unported License" | [accad.osu.edu](https://accad.osu.edu/research/motion-lab/system-data) | All BVH files of Female 1, Male 1, Male 2 and "Figure Sprint", and the three Running sets of marker files (C3D) |
| HDM05 | "licensed under a Creative Commons Attribution-ShareAlike 3.0 Unported License" | the index page inside [its copy on Zenodo](https://zenodo.org/records/25236053) (the old site answers 403) | The 34 takes of scenes 01-03 and 05-03, the only ones with running in motion brief 11. A changed clip that is shipped must be given out under the same licence |
| 100STYLE | "For creative or commercial work please credit in an appropriate way." (CC BY 4.0) | [ianxmason.com/100style](https://www.ianxmason.com/100style/), [Zenodo](https://zenodo.org/records/8127870) | Every forward run (`_FR`), every change-of-gait file (`_TR`), all of Neutral and all of StartStop: 222 files. StartStop never passes 1.4 m/s |
| Environment-aware Motion Matching | licence field "cc-by-4.0" | [Zenodo 17220516](https://zenodo.org/records/17220516) | All 63 BVH files |
| SUSU children and adolescents | licence field "cc-by-4.0" | [Zenodo 21840566](https://zenodo.org/records/21840566) | The first running trial of 36 people |

The last three have nothing fast: top speed (own size) 3.5 m/s in 100STYLE (Rushed_FR), 3.4 in Motion Matching (a jump), 2.8 in SUSU. None of their clips was opened on the man.

## True pictures a second

| Who | File says | Fall, middle value (flights) | True rate |
| --- | --- | --- | --- |
| CMU 09, 16, 35, 102, 104, 127 | 120 | 10.7 (28), 8.9 (37), 10.1 (30), 10.2 (70), 11.6 (52), 9.0 (77) | 120 |
| CMU 128 | 120 | 13.0 (13) | 120, a little high, not explained |
| CMU 143 (after the project's own mend) | 120 | 8.7 (37) | 60, known before |
| CMU 139 (= 77), 141 (= 106), 75 | 120 | 41.3 (36), 33.9 (8), 38.5 (21) | **60** |
| CMU 33, 34 | 120 | 31.9 (5), 33.3 (2) | **60**, few flights |
| CMU 107, 90, 74, 84 | 120 | 40.1 (1), 38.1 (6), 27.1 (1), 27.1 (1) | Probably 60, too few flights to be sure |
| CMU 87, 88, 89 | 120 | mixed, 6 to 34 | Not settled. Acrobatics, not used |
| ACCAD Male 1, Female 1, Male 2 | C3D header 120, BVH 30 | 9.5 (jump of 0.62 s), 9.9 (0.40 s), 10.3 (0.64 s), in "run to jump to walk" | Right as written |
| ACCAD Male 1 in "run with box" itself | 120 | 10.8, 10.1, 9.9 | Right |
| ACCAD ericrun | 120 | 8.6, 9.1, 9.4, 10.6 | Right |
| HDM05 | 120 | No clean flight found | As the file name says, not proved |

The list for CMU is work/04-researcher/cmu-fall.tsv (225 clips).

## Table 1. Runs at 5 m/s or more, the best clips

| | A. ACCAD Male 1 C3 "Run" | B. ACCAD Female 1 C3 "Run" | C. ACCAD Male 1 C22 "Run with box" | D. CMU 102_10 (in use) | E. CMU 127_08 (in use from 0.4 s) |
| --- | --- | --- | --- | --- | --- |
| File | Male1_C03_Run.bvh; "Run C3 - Run.c3d" | "C3 - Run.c3d"; the BVH is shorter (1.17 s) | Male1_C22_RunWithBox.bvh; "Run C22 - run with box.c3d" | 102_10.bvh | 127_08.bvh |
| Usable pictures | BVH: all, 1.50 s. C3D 302 to 476 (all body markers seen) | C3D 6 to 199, 1.61 s | BVH: all, 1.17 s. C3D 298 to 421 | 1 to 97, 0.81 s | 49 to 139 |
| Rate | 30 (BVH), 120 (C3D) | 120 (C3D) | 30, 120 | 120 | 120 |
| Leg, size, tall (guess) | 0.923 m, 1.025, about 1.85 m | 0.802 m, 1.180, about 1.61 m | as A | 0.780 m, 1.214, about 1.57 m | 0.856 m, 1.106, about 1.72 m |
| Speed start, middle, end | 5.1, 5.0, 5.3 | 5.2, 5.5, 5.7 | 5.6, 5.6, 5.5 | 5.2, 5.6, 5.5 | 3.9, 5.1, 5.4 |
| Top; own size | 5.2; 5.1 | 5.6; 4.8 | 5.9; 5.7 | 5.6; 4.6 | 5.4; 5.0 |
| Speed of each stride | R 5.01, L 5.06 | R 5.45, L 5.50, R 5.52 | R 5.67, L 5.74 | L 5.48 | R 5.29 |
| Time of a stride | 0.63 to 0.67 s | 0.71 to 0.74 s | 0.53 s | 0.64 s | 0.63 s |
| Whole strides in it | 2.3 | 2.2 | 2.2 | 1.3 | 1.8 (1.2 from 0.4 s on) |
| First foot to come down | left at 0.03, then right | right at about 0.15 | right at about 0.2 | left at 0.10 | left at 0.05 |
| Trunk leans forward | 8° | 8° | 8° | 21° | 32° |
| Arms | Low. Elbows open, almost straight behind; the left hand reaches out in front more than the right | High and wide. Elbows up to the shoulders, hands cross in front of the chest | Both hands stay at the belly on a box | Bent, swing freely | Bent, close, swing freely |
| Head | Level, looks ahead | Level, looks ahead | Level | Level, a little down | Follows the lean, looks down |
| What is wrong | The left and right arm differ. On the man the feet are a few cm off the floor in places (30 pictures a second, rough floor) | Sways from side to side. Biggest stretch in size of the three. C3D put on bones by me, joints within about 3 cm | The arms cannot be used | Too short | Still speeding up |
| Before and after | Already running at the first picture. The markers begin and end part by part; hip markers alone give 2.2 s at 4.8 to 5.2 | Runs through the whole file; nothing before or after | Already running; ends running | Already running; ends running | Starts in a hard push; ends running |
| Strip | Male1_C03_Run.jpg, M1_C3.jpg | F1_C3.jpg, Female1_C03_Run.jpg | Male1_C22_RunWithBox.jpg, M1_C22.jpg | 102_10.jpg | 127_08.jpg |

## Table 2. How long each speed is held (on the 1.90 m man)

| At or over | Longest found, in s | Next |
| --- | --- | --- |
| 5.0 m/s | 1.58 (Female 1 C3) | 1.17 whole clip (Male 1 C22). Male 1 C3 lies between 4.9 and 5.3 for all 1.50 s, so it is over 5.0 for only 0.42 s at a time |
| 5.5 m/s | 0.92 (Male 1 C22, C3D) | 0.53 (ericrun, speeding up) |
| 6 m/s | 0.28 at most (ericrun, its last pictures, partly on the shorter window) | none |
| 7, 8 m/s | none | none |

CMU 104_01 and 104_18 read 6.8 m/s. That is a jump from a T pose into the first real picture, not a run. CMU 143_01, 141_01, 75_02 and 139_10 read 5 to 6 m/s only at the wrong rate; true tops are 4.0, 3.8, 3.2 and 3.0 on our man.

## Table 3. Starts

Times are from the start of the file. "Moves" is the last moment under 0.3 m/s. "Steps" are the moments a foot is farthest ahead.

| Clip | Rate; leg; size | Usable part (s; pictures) | Moves | 2, 3, 4, 5 m/s at | Top | Steps | First step | Arms and head | What is wrong; before and after |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CMU 104_54 StartRun | 120; 0.801; 1.181 | 0.30 to 2.08 (37 to 249) | 0.47 | 1.04, 1.21, 1.50, 2.01 (end window) | 4.7 | L 0.97, R 1.36, L 1.64, R 1.97 | left | Arms hang, then bent and pumping. Looks down while leaning | Stands upright before. Ends still speeding up |
| CMU 104_53 StartRun | same | 0.60 to 2.49 (73 to 299) | 0.68 | 1.27, 1.48, 1.85, no | 4.5 | L 1.18, R 1.56, L 1.87, R 2.18 | left | same | Stands upright before. Ends running at about 4.4 |
| CMU 104_55 StartRun | same | 1.40 to 3.55 (169 to 427) | 1.61 | 2.16, 2.37, 2.73, no | 4.4 | L 2.45, R 2.77, L 3.11 | left | same | Frozen pictures at the end of the file |
| CMU 127_03 Run | 120; 0.856; 1.106 | 0.90 to 2.77 (109 to 332) | 1.16 | 1.70, 1.93, 2.20, 2.55 (end window) | 5.0 | R 1.5 (short, by the strip), L 1.90, R 2.22, L 2.52 | right | Arms hang, then bent, small swing | Stands with one foot ahead. Floor climbs (real.js levels it). Ends speeding up |
| CMU 104_06 StartJog | as 104_54 | 0.40 to 2.60 (49 to 313) | 0.45 | 1.02, 1.52, no, no | 3.2 | L 0.91, R 1.37, L 1.75, R 2.17, L 2.58 | left | Arms bent, easy | Holds about 3.1 for two strides after the start |
| CMU 104_08 StartJog | same | 0.60 to 2.62 (73 to 315) | about 0.6 | reaches 3 | 3.4 | L about 0.9 (by the strip), R about 1.2 (lands 1.23), L 1.63, R 2.03, L 2.45 | left | same | Ends jogging |
| ACCAD Male 1 C1 Stand to Run | 30; 0.923; 1.025 | 1.00 to 3.50 (30 to 105) | 1.23 | 1.83, 2.08, 2.85, no | 4.1 | L 1.67, R 2.17, L 2.50, R 2.87, L 3.27 | left | Arms hang, then low swing, left reaches farther | Stands upright before. Ends at about 3.6 to 3.9 |
| ACCAD Male 2 C1 Stand to Run | 30; 0.857; 1.105 | 1.50 to 3.70 (45 to 111) | about 1.8 | reaches 3 | 3.6 | R 2.37, L 2.83, R 3.20, L 3.57 | right | Low swing | Stands upright before |
| ACCAD Male 1 C27 Crouch to Run | 30 and 120; 0.923; 1.025 | 0.70 to 2.83 (21 to 85) | 1.04 | 1.38, 1.57, 1.81, 2.26 | 5.6 | L 1.43, R about 1.8, L 2.03, R 2.30, L 2.60 | left | A hand pushes off the floor until 1.5; right arm flies up behind at 1.7 | Begins sitting on the heels. Ends upright at speed |
| ACCAD Female 1 C27 Crouch to Run | 30 and 120; 0.802; 1.180 | 0.50 to 2.90 (15 to 87) | 0.69 | 1.09, 1.41, 1.77, 2.72 | 5.0 | L 1.27, R 1.70, L 2.07, R 2.40, L 2.77 | left | High wide arms | Begins squatting with hands on the floor |
| ACCAD Male 2 D6 Ready to Run | 30; 0.857; 1.105 | 0.50 to 2.57 (15 to 77) | 0.64 | 1.07, 1.35, 1.68, no | 4.4 | R lands 0.90, L about 1.3 (by the strip), R 1.63, L 1.93, R 2.27 | right | Hands up in a guard, then low swing | Begins in a fighting stance, one foot ahead |
| ACCAD "Figure Sprint", ericrun.bvh | 120; 0.796; 1.190 | 0.35 to 1.78 (43 to 214) | in motion at 0.6 from the first picture | 0.40, 0.54, 0.76, 1.03 | 6.1 | R 0.68, L 0.93, R 1.18, L 1.43, R 1.68 | right | Both arms stick straight out in a T until about 0.35 s, then good bent pumping | Begins in a split stance, not standing. Pictures 215 to 7199 are frozen. Ends speeding up |
| CMU 102_30 (in use) | 120; 0.780; 1.214 | all (1 to 214) | moving at 0.6 at the first picture | 0.50, 0.67, 0.95, no | 4.8 | L 0.53, R 0.83, L 1.08, R 1.38, L 1.71 | left | Hands ready in front, then low. Leans 41° | Basketball player. The stand before it is cut off |
| CMU 102_32, 102_20, 102_21 (in use), 102_22 | same | 102_32 from 0.30; 102_20 from 3.20; 102_21 from 2.50; 102_22 from 0.30 | 0.3 and later | | 4.2, 4.6, 4.4, 4.7 | 3 to 5 | | Arms out to the sides | 102_32 curves; 102_20 and 21 come out of a fake; 102_22 is a defender who runs side-on |
| HDM05 mm_05-03_03 | 120; 0.788; 1.202 | 23.2 to 24.9 (2784 to 2988) | about 23.9 | | 4.6 | L 24.31, R 24.68, L 24.95 | left | Arm thrown up behind | Starts and brakes in one go, one stride at speed. Share-alike licence |
| CMU 16_55 | 120; 0.836; 1.132 | all (1 to 181) | already 1.0 at the first picture | 0.33, 0.57, 0.85, no | 4.8 | L 0.84, R 1.16, L 1.45 | | Good bent arms | The first step is under way when it begins |

## Table 4. Changes of speed without a stop

| Clip | Rate; size | From, to | Where | Strides | What is wrong |
| --- | --- | --- | --- | --- | --- |
| CMU 127_06 Run | 120; 1.106 | 3.0 to 4.9 | whole clip, 1.44 s | R 4.03, L 4.65 | Speeding up from the first picture; no steady jog before. Leans 31° |
| ACCAD Female 1 C17 Run, turn around | 30 and 120; 1.180 | 3.2 to 5.4 | 3.2 to 4.7 s | R 4.35, L 4.97, R 5.23 | Comes out of a turn. High wide arms |
| ACCAD Male 1 C5 Walk to Run | 30 and 120; 1.025 | 1.3 to 4.8 | change at about 1.1 to 2.2 s; whole clip good | L 2.12, R 3.35, L 4.19, R 4.64 | From a walk, not a jog |
| ACCAD Female 1 C5 Walk to Run | 30; 1.180 | 1.4 to 4.7 | 3.5 to 5.17 s | R 3.26, L 4.10 | From a walk |
| ACCAD Male 2 C5 Walk to Run | 30; 1.105 | 1.9 to 4.1 | 1.2 to 2.9 s | L 2.06, R 2.67, L 3.46, R 3.97 | From a walk; ends at a fast jog |
| CMU 102_16, 102_17, 102_13 | 120; 1.214 | 2.2 to 4.6; 2.4 to 5.0; 3.0 to 4.8 | whole clips | | A side-step or dodge first, leans over 40° |
| CMU 102_08 | 120; 1.214 | 5.1 down to 3.5 | whole clip, 1.17 s | R 4.75 | Runs a curve; basketball player |
| CMU 104_37 RunThrough | 120; 1.181 | 4.7 down to 3.5 | second half of 1.25 s | L 4.52 | Straight. Only the first easing off |
| CMU 127_10 Run Right | 120; 1.106 | 4.8 down to 3.3 | 0.7 to 1.40 s | R 4.67, L 4.58, R 4.12 | Short quick steps into a turn |
| ACCAD Male 1 C4, Female 1 C4, Male 2 C4 Run to Walk | 30; as above | 4.2, 4.3, 3.4 down to 1.0, 1.0, 1.7 | first 1.5 to 2 s | Male 1: 3.83, 3.14, 2.43, 1.58 | Ends in a walk. The leap down starts from under 4.5 |

The search for this went over every CMU and ACCAD file (find.py, list in found.txt): from 2 to 3.6 m/s up to 4.7 or more within 2.5 s, or the other way, without going under 1.8. A jog held for even one stride before or after a run at 4.7 or more was not found in any of them. Names in found.txt that are not in the tables above were not opened.

## Opened and turned down

| Clips | Why |
| --- | --- |
| CMU 102_05, 06, 07; 128_02, 128_03; 16_48 | Run a curve or a veer, or arms thrown out; 1.3 to 2 strides. 102_05, 06, 07 touch 5.3 to 5.6, then slow |
| CMU 127_07 | 3.9 rising to 5.1, never steady |
| CMU 104_48 | 5.3 falling to 4.4 in 1.0 s |
| CMU 16_45, 16_46 | Steady and clean but 4.6 and 4.7 m/s, 1.6 strides |
| CMU 09_01, 35_17, 141_01, 143_01; ACCAD Male 2 C3 | Good steady jogs: 4.0, 3.5, 3.7, 3.9 and 4.2 m/s. Male 2 C3 has 2.4 strides |
| CMU 139_10, 139_13, 75_02, 75_04 | 60 pictures a second, really 2.5 to 3.2 m/s; a careful run, a curve, a jump |
| CMU 104_01, 104_18 | Begin with a T pose; 104_01 is a jog, 104_18 a stumbling stop |
| CMU 127_04, 127_18, 141_03, 143_03 | Starts, clean, but slower to get going or end under 4 (127_04 reaches 4.7 after a walk) |
| CMU 127_05, 104_56, 104_57; ACCAD Male 1 C26 | Runs into a stop, not into a jog |
| ACCAD Female 1 C22, Male 2 C22 (with box) | 3.6 rising to 5.0; 5.0 to 5.3 but only 0.8 s. Hands on a box |
| ACCAD Male 1 C17, C23; Male 2 C27 | Out of a turn; out of putting a box down; out of kneeling |
| HDM05 mm_05-03_02, dg_05-03_01 | One stride at about 4, then a stop |

Opened: 74 recordings (48 CMU, 23 ACCAD, 3 HDM05). Strips of all of them are in work/04-researcher/strips, the numbers in opened.txt and hold.txt. In opened.txt "landings" is the project's feet-are-down rule, which misses many steps at 30 pictures a second; "feet ahead" is the count used here. Three ACCAD recordings have two strips, one from each kind of file.

## Not usable

| Source | Terms | Clip | Opened? |
| --- | --- | --- | --- |
| Ubisoft LaFAN1 | "Creative Commons Attribution-NonCommercial-NoDerivatives 4.0" ([its README](https://github.com/ubisoft/ubisoft-laforge-animation-dataset)) | "Sprint", 2 takes, and "Run" | not opened |
| Bandai Namco | "CC BY-NC 4.0" ([its README](https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset)) | runs | not opened |

## Leads not opened

| Lead | Why it matters | Why not opened |
| --- | --- | --- |
| Van Hooren and others 2024, according to PubMed ([DOI](https://doi.org/10.1016/j.dib.2024.110312)), data at osf.io/7qbxc | 19 people on a treadmill, up to a full minute at 5.0 m/s, marker files at 100 a second; most files begin at zero and speed up | osf.io was not among the sites opened for this job. Legs and trunk only, no arms. The paper says the data can be used "in case permission is granted", so the terms are not clear |
| Maus and others 2015, [Zenodo 4969580](https://zenodo.org/records/4969580), "cc-zero" | Long treadmill runs, markers on the whole body | Speed is not stated in the record. Markers in Matlab files |
| Male university students, [Zenodo 19720803](https://zenodo.org/records/19720803), "cc-by-4.0" | Has running, 120 a second | An archive inside the archive; left for time |
| Mixamo, Rohr basketball pack, Epic, KIT | See motion brief 11 | Behind accounts or a checkout |

## How sure, and what was not checked

- Sure: rates of ACCAD and of CMU 102, 104, 127, 139, 141, 75; that nothing in CMU or ACCAD holds 6 m/s; stride counts of clips A, B and C (seen on the strips and counted by the numbers).
- Less sure: heights (from leg length only); the last 0.2 s of any speed; foot heights of ACCAD clips on the man (a few cm); HDM05's rate.
- B on bones from its marker file is my own work with joints steady to about 3 cm (2 to 5 by joint). ACCAD's own BVH of the same run is shorter but shows the same (5.5 m/s).
- fetch.sh was run for its CMU and HDM05 parts. Its ACCAD part uses the same addresses that worked by hand, but the site was very slow the second time and I stopped it.
- Not checked: CMU clips under 2.9 m/s on our man for a wrong rate; HDM05 scenes other than two; ACCAD's C3D sets other than Running; whether the arms-out pose at the start of ericrun is real.
- Network: zenodo.org, accad.osu.edu and ianxmason.com were opened for this job with CJ's yes. mocap.cs.cmu.edu and resources.mpi-inf.mpg.de were opened too but gave nothing.
