# 06 check: recordings of standing ready, a defensive slide, running backwards and a pivot

For CJ, in five lines:
1. The numbers of 102_28 (the slide) and of the run backwards with a turn hold up: I rebuilt speed, strides, turn and foot slide with my own code and got the same picture.
2. One real mistake: person 139 (the same man as 77) was recorded at 60 pictures a second, not 120. His pivot on the right foot (139_33) is half as fast and lasts twice as long as the table says.
3. That also touches his standing clips 77_02 and 77_03, which are probably slow by the same half; I could not prove it on those two.
4. The first-hand ACCAD files can be fetched now. From them the foot slide in a run backwards, which the data calls impossible to know, is mostly 0.2 to 2.5 cm, and up to 6 cm in one man's slow turn.
5. Speeds given for the "end" and "start" of a clip are often too low. The highest speeds are right.

## What I did

- 22 December 2026. I read the handbook, the brief and `06-data.md`, wrote my own reader and measures (`bvhown.py`, `rebuild.py`, `c3down.py`, `accad.py` in `work/06-checker/`), and ran them before I opened the researcher's scripts. The test of person 139's pace came after.
- Their numbers were known to me from `06-data.md`, so the code was blind but I was not.
- Files: the same CMU copy (the check sums of 102_28 and 139_33 agree) and, new, the first-hand ACCAD files from accad.osu.edu: body files at 30 pictures a second and marker files at 120. `fetch.sh` gets them; all printed numbers are in `output.txt`.
- Speeds below are on the 1.90 m man, as in the data, unless "own size" is written.

## The three clips, rebuilt

### CMU 102_28, the slide: holds up

| | Data | Mine |
|---|---|---|
| Pictures, scale, his leg | 704, 1.214, 0.780 m | 704 with the T pose, 1.214, 0.780 m |
| Highest speed, middle speed | 3.50, 2.03 m/s | 3.50, 2.03 m/s |
| Start, end | 0.64, 0.41 m/s | **0.98, 0.58 m/s** |
| Changes side at | 1.03, 2.52, 4.08 s | 1.04, 2.53, 4.08 s |
| Hips | 63-97 cm | 63-97 cm |
| Strides | 10, right first | 8 to 10 by foot and rule; right first |
| Longest foot slide, own size (left, about 3.6-4.5 s) | 13 / 16 cm | 15 cm from 3.75 to 4.05 s, toe joint about 1 cm over its low level the whole time |

The long slide is real, and it is one push: the left foot goes about 15 cm in 0.3 s just before he turns back, then stands still for 0.4 s. The right foot goes about 8 cm in the same moment. How many cm are printed depends on the rule for "down" (my rule cuts the left one in two, 5 and 4 cm), so take 13-16 cm as the size and not as an exact number.

Pictures a second: 120 is right. In the quick parts of 102_28 and 102_16 he accelerates downwards at 9.4 and 9.7 m/s², and six flights of 102_16 give 9.7.

Strips (theirs, and one of mine without the retarget): a low side-on slide, first and last picture nearly upright. As described.

### CMU 139_33 = 77_33, the pivot on the right foot: the pivot is there, the clock is wrong

The turn, the foot and the strip hold up: right foot down from 8.84 to 11.13 s of the file, 171° (data 178°); again from 18.40 to 20.47 s, 178°; toe joint moves 8 cm (data 8 and 9). It is a hunched creep and he walks on out of it.

**The clip was recorded at 60 pictures a second.** Four things say so:

| Test | Person 139, read at 120 | People recorded at 120 | People recorded at 60 (143, 141), read at 120 |
|---|---|---|---|
| Fall in the flights of a run | 139_10 40.3, 139_12 31.9, 139_13 30.1 m/s² (5, 12, 27 flights) | 9.5-10.5 (35_17, 16_35, 102_16, 09_01) | 29-44 (141_02: 16, unclear) |
| Deepest downward acceleration in a run | 30-34 m/s² | 9.7-10.7 | 28-34 |
| Steps in a run | about 5 a second, each 0.7 m | 2.5-2.7 (102_16: 3.5) | 5.1-5.7 |
| Foot in the air in one walking step | **139_33 itself: 0.29 s**, at 0.65 m/s own size | 0.50-0.64 s | 0.27-0.33 s, walking fast |

Nobody who creeps along at 0.65 m/s swings his foot through in 0.29 s. At 60 it is 0.58 s, like the others.

Why the data missed it: `fall.py` throws away every flight shorter than 9 pictures, and the flights of 139_10 are 8 pictures long. It was left with one flight reading 5.9, which was not a proof of 120. I ran it both ways: with 9 pictures it gives that one flight, with 5 pictures it gives seven flights and 49.6. The other argument, "1.6-2.1 steps a second", fits a quick walk but not a creep.

One of his clips does not fit: in 139_28 ("Walking") the foot is in the air 0.59 s as stamped, so that clip may be at 120. The pace is therefore a matter of the clip, not only of the man. 139_33 is tested by itself above.

Corrected rows of Table 4 (time doubled, speed halved; the picture numbers stay right):

| Pictures | True length of the hold on the pivot foot | Turn | Speed start / middle / end in the data | True, about (from my values) | Walks out at |
|---|---|---|---|---|---|
| 1058-1370 | right, 4.6 s | 171-178° | 0.91 / 0.47 / 1.03 | 0.3 / 0.2 / 0.5 | 0.5 m/s |
| 2210-2486 | right, 4.1 s | 177-188° | 0.69 / 0.61 / 0.64 | 0.3 / 0.3 / 0.4 | 0.35 m/s |
| 230-422 | left, 3.0 s | 190-198° | 1.18 / 0.99 / 1.41 | 0.4 / 0.4 / 0.7 | 0.7 m/s |

### ACCAD Male1_C09, running back and opening the hips: holds up, now first hand

| | Data (the worked-over copy) | Mine, first-hand body file | Mine, first-hand markers, own size |
|---|---|---|---|
| Pictures a second | 60 | 30 | 120 |
| Highest speed | 5.15 m/s | 5.0-5.2 | 4.9 |
| Most backwards | 3.2 | 3.2 | 3.1 |
| Start / middle / end | 2.33 / 3.49 / 3.69 | **3.0 / 3.6 / 4.9** (straight line over 0.3 s) | |
| Turn | 185°, to his right | to his right, 171° first to last picture | to his right, about 170-180° |
| Slowest in the turn | 2.8 | | 2.8 |
| Left foot, then right | yes | yes | yes |
| Strides | 3, left first | 2 to 3, left first | |

His own leg is 0.923 m and the scale 1.025, so the speeds were not off by an unknown size after all. For the other two: Female1 0.802 m, 1.180, highest 5.0-5.2 m/s (data 5.11); Male2 0.857 m, 1.105, highest 3.8-3.9 (data 3.84). Their turns go the way the data says, right for Female1 and left for Male2.

The marker file holds a longer take (5.9 s), but all four hip markers are seen for only 1.85 s of it, so no more run backwards is won. Fall in it: 12-13 m/s² over three very short flights. That fits 120 and rules out 60 or 240.

## Foot slide in the run backwards: it can be measured

From the toe marker of the first-hand files (`accad.py`), own size, landing to lift. For the 1.90 m man multiply by the scale above.

| Clip | Times down | cm, each | In the turn itself |
|---|---|---|---|
| Male1 C9 | 6 | 0.2 to 2.4 | left 2.4, right 1.9 |
| Female1 C9 | 6 | 0.5 to 1.2 (furthest 2.4) | left 0.8, right 0.9 |
| Male2 C9 | 6 | 1.1 to 4.1 (furthest 6.0) | right 3.0, left 4.1 |
| Male2 C7, straight back | 5 | 0.7 to 2.1 | - |
| Female1 C7, straight back | 10 | 0.3 to 3.8 | - |
| Male1 C10, back, stop, forward | 15 | 0.1 to 2.5 | - |

The marker on the outer edge of the foot moves more, up to 8 cm for Male2, because the foot turns and tips. A foot that turns moves its marker without slipping. So the sentence in the data, "cannot be measured from this copy", is right about the copy, but the first-hand files give the number.

## Table by table

| Table | Verdict | Why |
|---|---|---|
| Sources and terms | Holds up | I read the licence lines of ACCAD (CC BY 3.0) and 100STYLE (CC BY 4.0) on their own pages. CMU's page did not answer me, so its line is not checked again. |
| Pictures a second | **Does not hold up for 139 = 77**; holds up for 102, 143, 141 | See above. The step test also supports 120 for 82, 40, 41, 69, 113, 137 and 144, which the data leaves open: the foot is in the air 0.43-0.62 s. For 140 there is one single step to go by (0.49 s in 140_06): 120 is likely, not proved. 131 and 135 are uneven (0.41 and 0.40 s). 06, 21, 86, 75, 88 and 15 not tested, or without a clear answer. |
| 1a At ease | Holds up with a warning | 77_02, 82_08, 113_21: scale and sway agree within 2 cm. 77_02 is probably 60 pictures a second: then it lasts 15.6 s and he moves half as fast. |
| 1b Ready | Holds up with a warning | 140_07 and 140_06: scale, lean, sway and feet apart agree within 2 cm and 1°. The drop from upright to low in 140_06 is on my strip. Same doubt on 77_03 (then 12.4 s). Not checked: the other rows. |
| 2a Going down | Holds up with a warning | 77_03's 0.54 s would be about 1.1 s. 140_06 seen on the strip, its time not rebuilt. |
| 2b The slide | Holds up, but not "start" and "end" | 102_23, 24, 25, 28: highest speed the same to 0.01 m/s, direction the same, so the note that the index names the sides the other way round holds. The start is too low in all four and the end in three. 102_26, 27, 06 and the ACCAD rows not checked. |
| 3 Running backwards | Holds up, but not "start" and "end" | Clips with a turn rebuilt first hand. The clips are cut while he runs, so he does not start slow. Male1_C09 ends at 4.9 m/s, not 3.7. |
| 4 Pivot | 102_29 holds up; **the speeds and times of 139_33 do not** | 102_29: my turns are 112, 248, 169, 243, 265, 94° against 110, 245, 170, 240, 265, 85. The rest not checked. |
| 5 Foot slide | Holds up with a warning | The middles agree. The highest value depends on the rule: for 102_23 the data has 18.7 cm, my rule gives 10. "Cannot be measured" for ACCAD no longer stands. |

## Mistakes in the scripts

1. `fall.py`: flights under 9 pictures are dropped, and falls under 3 m/s² are dropped too. The first hides runs recorded at 60 with short flights (person 139). The second makes the few-flight rows look better than they are.
2. `measure.py`: the hips' path is smoothed over 0.25 s with its first and last place repeated. That pulls the speed towards nought at the edges of a file, by a third or so, and only there. It changes "start" and "end" wherever the usable part begins or ends with the file. Highest and middle speeds are untouched.
3. `dump.js`: person 139 is missing from the list of people at 60 (`SIXTY`), so his track is laid out at the wrong pace. Anyone who uses 139_33 or 77_33 from it gets it at double speed.

## Not checked

- The pace of 77_02 and 77_03 by themselves: he takes no full step in them.
- The search (2,539 clips by numbers) and the clips turned down. So "not seen" is still "not seen among those opened".
- Most strips: of the researcher's I looked at the four of the three main clips only.
- The first-hand 100STYLE files. Its page on Zenodo answers (`100STYLE.zip`, 1.47 GB), but I did not fetch it, so the other 95 styles are still unopened.
- HDM05: its site refused me too.

## Against the conclusion

Opened only after the check above was pushed (`06-conclusion.md`).

| Answer | Does the data support it? |
|---|---|
| 1. At ease: 77_02, 113_21, 82_08 | Yes for 113_21 and 82_08, and the pace of 82 is now supported by his steps. 77_02 with a warning: at 60 pictures a second he lasts 15.6 s and is calmer still. That does not spoil the choice, but it must not be played at 120 before the pace is settled. |
| 1. Ready: 140_07, 140_06, 77_03 | Yes for the first two. 77_03 has the same doubt about its pace. "Nobody holds high, wide hands" is true of the clips opened, no more. |
| 2. Slide: 102_28, then 102_23, then 102_24 with 102_25 | Yes. The changes of side, the stop and the rise are all there in my own numbers. This is the surest answer of the five. |
| 3. Hips opening: Male1_C09, Female1_C09, Male2_C9 | Yes, and now surer than it says: speeds, turn and side are the same in the first-hand files. The files are no longer missing. "3.7 m/s at the end" is too low, he leaves at 4.9. |
| 4. Pivot: 139_33 first | **Only half.** Right foot, forward, half a turn and a walk out of it: yes. But it is a slow creep, 4 to 5 s on the foot and about 0.35-0.5 m/s out of it, not 2.3 s and 0.6-1.0 m/s. The reason to put it first (low, and he walks on) stands, the order is a matter of taste. Used as it is stamped, it would play at double speed. |
| 4. 102_15 second, 135_02 third, 102_29 the only basketball pivot | 102_29: yes, rebuilt. 102_15 and 135_02: not rebuilt by me. |
| 5. Foot slide: 2-4 cm as a rule, 13-19 cm at most in a slide | Yes for the usual foot and for 102_28. The 19 cm of 102_23 is weak: my rule gives 10. |
| 5. "Runs backwards: not known" | **Out of date.** First-hand markers give mostly 0.2 to 2.5 cm, most 4 cm from landing to lift and 6 cm at the furthest (Male2, in the turn). |

"Fairly sure" for person 102 is fair. Under "Less sure" the conclusion names 140 and 82, but the one whose pace was wrong is 139 = 77, and it is not named there.
