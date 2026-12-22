# 05 check: does the data on stops, turns and cuts hold up?

For CJ, in five lines:
1. Yes, mostly. I rebuilt the three main clips (127_20, 143_42, 16_52) with my own code before opening the researcher's scripts. Speed, pictures a second and stride count all match.
2. My own search of all 2,548 CMU recordings found the same eleven stops on foot, and no cut of 45° or more in one step at 3 m/s. Those two answers hold for CMU.
3. The eleven stops count at game size. At the real men's speed only six start from 4 m/s: 127_05, 127_18, 127_19, 127_20, 104_56 and 104_57.
4. The turn in 143_42 is real, but it is a stop and a turn, not a quick pivot: both feet are down for half a second, and he is under 1 m/s for about 0.8 s.
5. "Blocked" is out of date for two sources: today the pages of 100STYLE and ACCAD open from this machine. ACCAD lists runs with turns of 45, 90 and 135° by name. Nobody has opened those clips.

## What I did

- Own reader and measures: `work/05-checker/chk.py` (its output for the three clips is `main.txt`, for others `stops.txt` and `turns.txt`). Own search: `scan.py`, output `scan.tsv`. Arms and balance: `hands.py`, `hands.txt`. Turn by foot: `share.py`, `share.txt`. Own strips: `strip.py`.
- Same source as the researcher: `una-dinosauria/cmu-mocap` at 09a07f54f3bb, all 2,548 files. Both of us therefore share any fault in that conversion.
- I read the researcher's scripts only after my own numbers for the three clips and my own search were done.
- Strips I looked at: the researcher's of 127_20, 143_42, 16_52, 127_19 and 127_05, and my own of 143_42 and 94_15. I did not look at the others.

## The three main clips

Data / mine. Speeds are m/s at game size.

| | 127_20 (stop) | 143_42 (right round) | 16_52 (cut) |
|---|---|---|---|
| Leg m, scale | 0.856, 1.106 / the same | 0.737, 1.284 / 0.737, 1.285 | 0.836, 1.132 / the same |
| Pictures a second | 120 / 120 | 60 / 60 | 120 / 120 |
| How I know | Too little time in the air in this clip. Other clips of the same man fall at 5.0 to 10.0 | Falls at 7.4 if read at 60, at 28.9 if read at 120 (seven flights) | One flight of 6 pictures, too short to use. Other clips of the same man fall at 6.8 to 12.9 |
| Speed | top 4.5 / 4.4 | in 3.2, least 0.2, out 3.4 / 3.1, 0.3, 3.35 | in 3.9, least 2.3, out 3.3 / 3.7 to 4.1, 2.4, 3.3 |
| Main number | 4 to 1 m/s in 0.58 s and 1.45 m / 0.62 s and 1.56 m | path turns 187°, hips 184° / 179° (4.17 to 5.75 s); hips 164° in that shorter time | path turns 88°, hips 79° / 89°, 79° |
| Landings, whole strides | 5, 2 / 5, 2 | 11, 5 / 11, 5 | 7, 3 / 7, 3 |
| Landing times | all within 0.01 s | all within 0.05 s | all within 0.01 s |
| On the strip | Brakes over three steps, ends upright, left foot in front, then walks on | Runs in, sets the feet, swings to his left, runs out | Short braking steps, then a bend spread over four steps |

## Table by table

**Sources and terms: holds up with a warning.**
- ACCAD: its page opened here and says "licensed under a Creative Commons Attribution 3.0 Unported License", as quoted.
- 100STYLE: its Zenodo page (record 8127870) opened here and says Creative Commons Attribution 4.0.
- So "blocked" was true of the researcher's machine and is not true of this one. I checked that the pages open, not that the archives download.
- HDM05 answered 403 and RoboMoCap's host is still blocked. CMU's own site answered 503, so I could not read its line about selling. The note packed with the converted files says "free for use in research and commercial projects worldwide", which agrees.

**How it was measured: holds up with a warning.**
- The text says the search ran over all 2,548 files. The first search did. The second one, for out-and-back runs, leaves out a list of persons (05, 20, 21, 43, 60, 61, 94, and the doubled numbers) in `scan_back.py`, and the data file does not say so.
- That hid one clip: **94_15**, labelled "Unknown". He runs to and fro at up to 3.1 m/s (real man 2.5) and turns right round several times, at a true 120 pictures a second (many flights near 9). I drew two of its turns: he moves with leaps and arms held wide, like a dance, and in the one I measured his body spins about 300°, more than the turn needs. It is no better than 143_42 for this purpose, but it should be on the list.
- The persons called 60 a second: I tested 143 myself and agree. I used the rest of that list as given.
- Person 142 is safer than the data says. Four long flights in 142_21 fall at 9.0 to 9.9, so 120 is right for him, unless 142_14 was recorded differently from his other clips.

**Table 1: holds up with a warning.**
- Scale, speed, strides and first foot match in the three clips above. In 31 other clips I compared scale and speed only, and saw no gap that changes an answer.
- The fall in one single clip is weak evidence: my values and the data's differ by several m/s² where he is in the air for under 0.1 s. It is still enough to tell 60 from 120.
- I did not check the columns for the head.

**Table 2, stops: holds up with a warning.**

| Clip | 4 to 1 m/s, data / mine (s) | Still from, data / mine (s) | Top speed of the real man, mine |
|---|---|---|---|
| 127_05 | 0.59 / 0.61 | 2.97 / 2.95 | 4.7 |
| 127_19 | 0.63 / 0.67 | 1.80 / 1.81 | 4.1 |
| 127_20 | 0.58 / 0.62 | 1.49 / 1.54 | 4.0 |
| 127_18 | 0.72 / 0.77 | 1.51 / 1.53 | 4.0 |
| 127_17 | 0.77 / 0.84 | 1.19 / 1.23 | 3.7 |
| 104_57 | 0.90 / 0.93 | 1.90 / 1.90 | 4.6 |
| 104_56 | 0.97 / 0.98 | 1.87 / 1.87 | 4.7 |
| 16_08 | 0.93 / 0.97 | 1.54 / 1.56 | 3.6 |
| 102_23 | 0.63 / 0.68 | never / never | 3.3 |
| 102_24 | 0.63 / 0.68 | 1.98 / 1.99 | 3.4 |
| 102_25 | 0.62 / 0.66 | 2.25 / 2.27 | 3.5 |

- The list of eleven is right. Everything else my search found at the true picture rate was one of these under a second number (78_25 to 78_27), a cartwheel (88_05), or a file with a fault that the data already turned down (35_22, 104_55).
- 104_56, 104_57 and 16_08 pass "under a second" only just (0.90 to 0.98). A slightly different smoothing could push them over.
- 127_21: 0.70 s in the data, 1.18 s by mine. His speed hovers at 4 m/s, so the start of the count is arbitrary. It lands from a hop and is not one of the eleven.
- **A wrong label:** "Hips off the middle of the feet" is not the hips. `measure.py` uses the point halfway between hips and neck. For the hips alone I get 13 cm for 127_20 and 17 cm for 127_19, not 6 and 5. Read that column as rough balance, no finer.
- **"How he ends" for 127_05 misleads.** The 49° pitch is in the middle of the braking, near 1.1 s. By about 2 s he is upright, and he is upright when still (3° by my measure).
- Hand heights: I get the same order (127_19 and 127_05 throw a hand above the neck, the others do not), but my values are 8 to 28 cm higher, because I measured on the man's own bones and from another neck point. Use them to compare clips, not as heights.

**Feet during the stops: holds up.** For 127_20 all five landings match within 0.01 s, time down within 0.02 s and slide within 2 cm. I did not go through the other clips foot by foot.

**Table 3, right round: holds up with a warning.**
- 143_42 is right, and it is the only plain run in CMU that turns right round on set feet, by my search too.
- But "on a planted foot" says too much. The right foot is down from 4.52 to 5.33 s, and the left foot is down with it until 5.05 s. In those 0.5 s on both feet the hips turn about 73°. On the right foot alone they turn about 30° more. He is under 1 m/s for 0.77 s.
- "Share of the turn" by foot is not reliable where he almost stands: the way of travel has no clear direction there. Values such as -182° in 139_10 show it. The hips' turn is the safer number.

**Table 4, cuts up to about 60°: holds up with a warning.** I rebuilt 127_11, 127_15 and 127_16. The first two match within 3° for the whole path. For 127_16 I measured the whole clip and the data only its first 1.4 s, so the two cannot be compared. The rest I did not rebuild.

**Table 5, turns of 70 to 100°: holds up.** For 16_41 to 16_44 and 16_51 to 16_54 the whole turn matches within 2°. The most that one foot gives in 16_52 is 27° (data 28°). Over all of CMU, no stretch of 0.35 s turned 45° or more with 3 m/s before and after. The nearest was 16_51, 47° at about 2.5 m/s. The rows of person 102 I did not rebuild over the same seconds.

**Table 6, turns in use now: holds up.** 102_03 and 102_04 match within 2°. 102_33 I measured over the whole clip only. That a ball cannot be told from the files is right.

**Opened and turned down: holds up as far as I looked.** The reasons for 35_22, 104_55 and the copies under two numbers agree with what my search showed. I did not open the others.

## Not checked

- The head columns, the tightest bend, and most strips.
- Anything in ACCAD, 100STYLE or the other sources. Every "none found" here means "none in CMU".
- A cut whose sharp moment is blurred: both of us smooth the hips' path over 0.1 s twice, so a very sudden change of way looks a little rounder than it was.

## Against the conclusion

Read after the check above was pushed.

| Question | Does the data support the answer? |
|---|---|
| 1. Stops | **Yes.** 127_20 first is well backed: hardest, upright, clean feet. 127_19 as "fright, but he does stand" is backed too. One correction: 127_05 does not stay pitched forward. He is upright by about 2 s and then shuffles, so the reason to put it behind 127_19 is the shuffling, not the pitch. "Balanced" rests on the wrongly labelled column, so take it from the strips (I looked at 127_20 and 127_19: both stand). |
| 2. Right round | **Partly.** 143_42 as the best of CMU: yes. "On one planted foot, and nearly the whole turn happens on it": no. For the first 0.5 s both feet are down and share it. The conclusion's own warning, too slow for a fast pivot, is right and should weigh more than the first place. "CMU has no turn from 4 m/s or more": yes, my search agrees. The list lacks 94_15 (dance-like, no better). |
| 3. Cuts | **Yes.** No cut on one step at speed and no 135° in CMU, by my search too. The order of the 90° clips fits the numbers. All of them are bends over several steps, and 16_52 drops to about 2.4 m/s, so none answers CJ's question as asked (3 m/s or more all through). The inside-foot answer I did not test. |
| 4. Tight turns | **Yes for the path and speed** of 16_41, 16_42 and 16_44. That the arms are calm and even is from the data's numbers; I did not check it. |
| 5. Plant foot | **Yes for the three main clips**, within 0.05 s and 3 cm. The ranges for the other clips are the researcher's alone. |
| Can the rest be found? | **Open, and easier now.** The conclusion says ACCAD and Zenodo may be out of reach. Their pages open from this machine today, so the next step it names, ACCAD first, can be tried. What those clips show is still unknown. |
