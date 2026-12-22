# 04 check: recordings with a full run, and a start into it

For CJ, in five lines:
1. The numbers hold up. I rebuilt speed, strides and pictures a second of the three best runs with my own code, and got the same within about 0.1 m/s and 0.02 s a stride.
2. The weakest of the three is ACCAD Male 1 C3 "Run". It is a 5.0 m/s run on average, not "5 or more": it goes between 4.9 and 5.2, and his whole body, not only his hips, averages 4.96.
3. No run at 6 m/s or more: I searched all 2,548 CMU files and ACCAD's again. Every faster CMU reading is a wrong picture rate, a jump in the file, or tumbling.
4. The starts are right: each moment I checked is within about 0.1 s. None starts from standing upright and shows 5 m/s for longer than an instant.
5. One clip was in the search list but never opened: ACCAD Male 1 C15. He eases from 3.9 to 3.0 and goes up to 4.8 without a stop, but through a turn, so it is not the clean change you want.

## What I did, and in which order

- Read HANDBOOK.md, the brief and 04-data.md. Then rebuilt the numbers with my own code, then read the researcher's scripts. 04-conclusion.md was not open until this file was pushed.
- Looked at before the rebuild, besides 04-data.md: the names of the researcher's files, and the project's own `bvh.js` and `real.js`, which the brief lists. My reader is written apart from them.
- **Seen by accident:** the first lines of results/03-check.md, when I looked up how a check is laid out. It is about the check ball and has no bearing here.
- Recordings fetched again from ACCAD's own site and from the GitHub copy of CMU. Speed here is a straight line fitted to the hips over 0.4 s, only where the whole 0.4 s is there. The researcher takes end minus start over 0.4 s, and shorter at the ends.
- Scripts, raw numbers and four strips of my own: work/04-checker (README.md there).

## The three most important clips, rebuilt

All on the 1.90 m man. The leg of the project's man was read from motion.js: 0.9469 m, as the researcher used.

| | A. Male 1 C3 "Run" | B. Female 1 C3 "Run" | C. Male 1 C22 "Run with box" |
| --- | --- | --- | --- |
| Size, theirs / mine | 1.025 / 1.025 | 1.180 / 1.180 | 1.025 / 1.025 |
| Speed start, middle, end: theirs | 5.1, 5.0, 5.3 | 5.2, 5.5, 5.7 | 5.6, 5.6, 5.5 |
| Mine, ACCAD's skeleton file (30 a second) | 5.0, 5.1, 5.05 | 5.5, 5.4, 5.55 (short file) | 5.6, 5.7, 5.6 |
| Mine, marker file (120 a second) | 5.0, 5.1, 5.0 | 5.2, 5.5, 5.5 | 5.6, 5.75, 5.65 |
| Lowest and top, mine, marker file | 4.94, 5.16 | 5.24, 5.64 | 5.57, 5.78 |
| Body's middle, straight through (skeleton file) | 4.96 | 5.49 | 5.58 |
| Speed of each stride, theirs | R 5.01, L 5.06 | R 5.45, L 5.50, R 5.52 | R 5.67, L 5.74 |
| Mine, marker file | R 5.00, L 5.06 | R 5.43, L 5.48, R 5.50 | R 5.66, L 5.73 |
| Time of a stride, mine | 0.64, 0.66 s | 0.71, 0.73, 0.72 s | 0.535, 0.54 s |
| Whole strides in it, theirs / mine | 2.3 / 2.3 | 2.2 / 2.2 | 2.2 / 2.2 |
| Fall in its own running flights, mine | 11.1 to 11.8 | 11.2 to 13.0 | 8.7 to 11.9 |
| Fall in the same person's jump, mine | 9.6 (0.40 s in the air), 10.0 (0.29 s) | 10.1 (0.36 s) | as A |

- **Pictures a second: right.** The jumps settle it. The running flights read a little high because they last only 0.08 to 0.15 s and I use markers, not a true middle of the body. A wrong rate of 60 would read about 40.
- **Strides:** "2.3" is the length of the clip divided by the time of a stride. As whole strides you can cut and loop, each clip has two.
- **Strips:** all three show what the table says: which foot begins, the hands on the box in C, the high wide arms in B, the left hand out in front in A. I drew A, B and C again from ACCAD's skeletons (work/04-checker/strips), and the poses agree.

## Table by table

| Table | Verdict | Why |
| --- | --- | --- |
| Sources and terms | Holds up | I read the ACCAD, CMU copy and 100STYLE lines myself, and the licence fields on Zenodo of HDM05, Motion Matching, SUSU, Maus and the university students. CMU's own site and its line on reselling were not tried. ACCAD asks to be named, HDM05 is share-alike |
| True pictures a second | Holds up, with a warning on the unsure ones | My own fall test gives 9 to 11 for 09, 16, 35, 102 and 104, and about 40 for 75, 139 and 143. For 141 my flights are too messy, but a stride of 0.36 s at that speed is only possible at half rate. 127 is mixed in my test (its floor climbs, which I did not mend); its clean flights read 8 to 11. **88 looks like 60 too** (middle 37 over 12 flights). **90 and 107 are not settled by me:** most of my flights there are not free falls |
| 1. Runs at 5 m/s or more | Holds up, with a warning | A is "about 5", see above. The end speed of A (5.3) and the start of B's skeleton file come from the shortened window; over full windows A ends at 5.0 |
| 2. How long each speed is held | Holds up, with a warning | The longest times count the shortened windows at both ends. Over full windows only: 5.0 m/s for 1.21 s (B), which is all that a 1.61 s clip can give; 5.5 m/s for 0.63 s (C); 6 m/s for 0.09 s (ericrun), not 0.28. The order does not change |
| 3. Starts | Holds up | 15 of the clips timed again: 2, 3 and 4 m/s come within 0.12 s of theirs, nearly all within 0.05; the steps within 0.03. 104_54 tops out at 4.9 over full windows, so its "5 at 2.01" is only the shortened window, as the table itself says |
| 4. Changes of speed | Holds up, with a warning | The stride speeds agree within 0.1 for all the clips I ran. Not in the table: Male 1 C15 (below) |
| Opened and turned down | Holds up where checked | Speeds of 16_45, 16_46, 104_48, 141_01 and Male 2 C3 agree. The other reasons I did not check |
| Not usable, Leads | Not checked | Except the Zenodo licence fields |

## "Nothing at 6, 7 or 8 m/s": searched again

Every BVH of CMU (2,548 files; ten are too short or have no legs to measure) and of ACCAD's three people. Top readings at the rate written in the file, and what they are:

| Clip | Reads | Really |
| --- | --- | --- |
| 143_01, 141_01 (= 106_01), 143_03, 141_03, 143_02, 141_02 | 6.7 to 7.9 | half: 60 pictures a second |
| 121_11 (= 90_11) | 7.1 for 0.27 s | falls at 35 to 38 in its two clean flights, so about 3.5 |
| 88_05 | 8.4 for 0.25 s | tumbling, falls at 34 in its one clean flight; about 4 |
| 104_01, 104_18 | 6.8 in their table | a jump of the hips in the first pictures, gone when the piece after it is taken alone |
| Fastest at a rate that is right: 102_07 (5.6), 127_08 and 102_10 (5.5), 102_05 (5.5) | | none reaches 6 |

100STYLE: I took four files out of the archive myself. Rushed_FR tops at 3.4 m/s (own size; theirs 3.5), Angry_FR 3.4, Neutral_FR 2.0, StartStop_FR 1.4. Same finding. HDM05, Motion Matching and SUSU speeds were not checked again.

## Mistakes found in the scripts

- **find.py cannot measure how long a jog was held.** It counts the jog only up to the first picture where the search window opens, so nearly every line in found.txt says "jog 0.0s" or "0.1s", whatever came before the run. The claim "a jog held for even one stride was not found" does not follow from that number.
- **The claim still stands by my own search.** I looked for the longest time in any 0.5 m/s wide band of jog speed within 2.5 s and within 6 s before or after 4.7 m/s, never under 1.8. At the true rate the longest are 0.67 and 0.63 s (Male 1 and Female 1 C9, but there they run **backwards** and then turn) and 0.50 s (Male 1 C15). A stride at that speed is about 0.7 s.
- **Male 1 C15 "Run turn right 45", listed in found.txt and not opened:** 3.9, down to 3.0 at 0.7 s, up to 4.8 at 1.5 s, no stop; strides 3.68, 3.28, 3.04, 3.41, 3.99. On my strip his feet come together and he leans over to push off sideways. A cut, not a jog into a run. Not better than what is in table 4 for a straight run.
- Nothing wrong found in the scaling, the skeleton readers, or the C3D reader: my own readers give the same legs, steps and speeds.
- "The hip markers alone give 2.2 s at 4.8 to 5.2" (A): 2.17 s is right. For the part outside the body's 1.5 s only some of the markers are seen; there the chest markers read 4.5 to 4.7. So he was still speeding up before it and easing off after it. Do not count on more than the 1.5 s.

## How sure, and what was not checked

- Sure: speeds, strides and rate of A, B and C; no steady 6 m/s in CMU or ACCAD; the starts.
- Not checked: heights (a guess from leg length in the data too), foot heights on the man, the HDM05 clips, clips under "Opened and turned down" beyond the five named, the leads.
- Not looked at: about 60 of the 77 strips. I looked at 15: the three runs, 102_10, 127_08, 127_06, 127_03, 104_06, 104_37, 104_53, 104_54, 102_30, ericrun, Male 1 C1, C5 and C27, Female 1 C17.

## Against the conclusion

*Added after this file was pushed and 04-conclusion.md was opened.*

| Its answer | Does the data support it? |
| --- | --- |
| 1. Male 1 C3 first: two whole strides at a steady 5 m/s, a man close to our size | **Yes, with a warning.** Two strides, 5.0 and 5.06. "Steady 5" is right as an average; it is not "5 or more" all along. Putting it first is a choice for size and calm arms, not for speed: B and C are both faster and just as steady |
| 1. Female 1 C3 second, Male 1 C22 third | **Yes.** 5.5 and 5.7, two strides each, arms as described. "8% slower steps" is the usual rule for a longer leg, worked out and not measured |
| 1. Nothing at 6, 7 or 8 m/s | **Yes** for CMU and ACCAD, searched again. For HDM05 only 34 takes were searched, so "nothing we may use" means "nothing in what was searched". Time at 6 m/s is 0.09 s over full windows, "under 0.3" is generous |
| 2. Starts into a jog: 104_06, 104_08, Male 1 C1 | **Yes.** Male 1 C1 tops at 4.1 and is back at 3.7 at the end; the conclusion leaves that out |
| 2. Starts into a fast run: 104_54, 127_03, Male 1 C27 | **Yes.** All three are still speeding up when they end, so none runs on into a steady run by itself. "The best join to the best run" (C27 to C3) fits by man and by speed, he passes 5.0 at about 2.2 s, but nobody has tried the join |
| 2. ericrun beside them | **Yes.** 0.8 to 6.2 m/s, five steps, arms straight out at first |
| 3. No jog to sprint, or back, with both parts whole | **Yes**, by my own search and not by the "jog" lengths in found.txt, which are wrong. The pieces listed, and their speeds, are right |
| 4. Only CMU 102 is a basketball player; nobody known to be 1.90 m | **Yes** as far as the data goes. Heights are guesses from leg length |
| Missing: 6 to 8 m/s must be recorded, bought or drawn | **A guess**, and marked as one. The data shows only that these libraries lack it |
| Missing: a longer run at 5 m/s "can probably be found" | **Not shown.** It rests on one treadmill set nobody opened, without arms and with unclear terms |
| Missing: "a runner has 5 to 9 m" of room; players' recordings have no clear terms | **Not in 04-data.md.** The first fits the lengths of the clips (5 m/s for 1.5 s is about 7.5 m), the second is from motion brief 11 |

In short: the answers to the four questions stand. The one line to read with care is "steady 5 m/s" for the best clip.
