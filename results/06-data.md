# 06 data: recordings of standing ready, a defensive slide, running backwards and a pivot

For CJ, in five lines:
1. I opened 114 recordings on the skeleton and looked at a strip of each. Each is named below, in a table or in the list of clips turned down, and every strip is saved.
2. The clips come from three collections whose terms allow use in a sold game. One (CMU) I have first hand; the other two (ACCAD, 100STYLE) only as a copy somebody else worked over.
3. That copy has the planted feet nailed to the floor by its maker, so how far a foot slides can only be read from the CMU clips.
4. The stamp in the CMU files (120 pictures a second) is wrong for some people. I tested it by how fast they fall.
5. No recording is saved here: only ids, a script that fetches them, strips and numbers.

## How this was done

- Date: 22 December 2026. Commit of main studied: `b62a96f35b8376f76d3c534c3c17ea0d574f6713`, only the files the brief lists. The retarget is `tools/mocap/real.js` of the branch motion-oneshot at `3b89a2d`, unchanged on disk.
- Search: 2,539 CMU clips read by numbers (`scan.py`, `scan2.py`), which found 492 clips with a stand, 134 with a slide, 100 with a backwards part and 521 with a pivot, by loose rules. From those lists, the CMU index and the other two catalogues I chose the ones to open. **The clips that were not chosen were not looked at**, so "I found none" means none among these lists and names.
- Opened = put on the 1.90 m man (`dump.js` for CMU, `pixdump.py` for the rest), drawn from the side and the front (`strip.py`), and looked at. Strips: `work/06-researcher/strips/`. Numbers: `measure.py`, `rawslide.py`, `turns.py`, `speed.py`; their output is `work/06-researcher/measured.txt`.
- **All lengths and speeds are on the 1.90 m man** (hip to ankle 0.947 m) unless "own size" is written. To get his own size, divide by the scale in the tables. Time is not changed.
- Seconds count from the first picture after the T pose. **Picture number** = the file's own pictures counted from 1. CMU: picture 1 is the T pose, so picture = seconds x 120 + 2. ACCAD and 100STYLE copy: picture = seconds x 60 + 1.
- Speed = the hips over the floor, smoothed over 0.25 s; start, middle and end are each a mean of up to 0.3 s. "Left" and "right" are his own.
- Strides = landings of the foot that lands most, less one. A foot is down when its heel or ball is under 4.5 cm and slower than 1.1 m/s, the rule of the project's `real-measure.js`. In fast slides one real landing can be counted twice, so take strides there as plus or minus 2.
- Hips' height: this man stands at about 97-104 cm, depending on the clip.

### By accident
While looking at how result files are laid out I printed the first lines of `results/08-data.md` (its five lines for CJ and the date). They say that a number exists for how far a foot may slide; I did not see the number. The clips had been chosen and measured before that.

## Sources and terms

Read by me on 22 December 2026 through a page reader (the sites refuse this computer's shell), so the words are as the reader gave them.

| Source | The line | Where | What I had |
|---|---|---|---|
| CMU Graphics Lab | "You may include this data in commercially-sold products," and "but you may not resell this data directly, even in converted form." | https://mocap.cs.cmu.edu/ | The BVH copy by Bruce Hahne, from github.com/una-dinosauria/cmu-mocap. 2,548 files |
| ACCAD, Ohio State | "licensed under a Creative Commons Attribution 3.0 Unported License." | https://accad.osu.edu/research/motion-lab/system-data | Not the first-hand files (site refused). A copy: github.com/fr4j4/pixel-series-mocap |
| 100STYLE | "This work is licensed under a Creative Commons Attribution 4.0 International License." | https://www.ianxmason.com/100style/ | Same copy. Five of the 100 styles, cut to 20 s |

ACCAD and 100STYLE ask for the maker to be named. CMU also asks not to resell the data itself.

**What the copy did** (`pixfit.py`): it moved the motion to one body with thigh 0.43 m and shin 0.40 m and held each planted foot still. Rebuilding its feet from that body leaves 0.07 mm (ACCAD) and 0.55 mm (100STYLE), so the feet were nailed, not recorded. The person's own height and leg are lost. ACCAD was also brought to 60 pictures a second. File names are right; a few of its descriptions are one row off.

## Pictures a second

The BVH stamp says 120 for every CMU clip. Test (`fall.py`): while both feet are off the floor a body falls at 9.8 m/s². Read at 120, 9.8 means the stamp is right and about 39 means the clip was recorded at 60.

| Person | Fall read at 120 | Flights | So |
|---|---|---|---|
| 102 (basketball) | 11.4 | 14 | 120 |
| 06 (basketball) | 8.6 | 2 | 120, few flights |
| 21 | 8.8 | 9 | 120 |
| 86 | 9.7 | 54 | 120 |
| 131 | 9.5 | 2 | 120, few flights |
| 135 | 7.1 | 2 | 120, few flights |
| 139 = 77 | 5.9 | 1 | 120. If it were 60 the fall would be 1.5. As stamped he also walks at 1.6-2.1 steps a second |
| 143 | 37.2 | 24 | **60** |
| 141 = 106 | 35.5 | 21 | **60** |
| 75 | 38.3 | 33 | **60** |
| 88 | 39.1 | 6 | **60** |
| 87, 89 | 30.9, 31.4 | 89: 26 | probably not 120; none used |
| 82, 140, 15, 40, 41, 69 | no flight | 0 | **not proved**; taken as 120 |
| 113, 137, 144 | 4.7, 6.1, 3.8 | 3, 4, 9 | not clear; taken as 120 (nearer 9.8 than 39) |
| ACCAD copy | Male1 10.8, Male2 8.6, Female1 9.0 | 3, 10, 7 | 60 as stamped |
| 100STYLE copy | 10.4-11.1 | 36 | 60 as stamped |

The same people under two numbers: 78 = 102, 91 = 105, 77 = 139, 117 = 85, 121 = 90, 106 = 141 (106_31 is 141_31). The same clip under two names is not a second clip.

## Table 1. Standing

Every one of these is one long hold, so "strides" is 0 unless given. Sway = how far the hips wander side to side or front to back, whole range.

### 1a. At ease

| Clip | Usable (s) | Pictures | Scale, his leg | Hips | Sway | Small movements, head, arms | What is wrong | Before and after |
|---|---|---|---|---|---|---|---|---|
| CMU 77_02 | 0-7.81 | 2-938 | 1.213, 0.781 m | 99-100 cm | 24 cm | Shifts weight, one small step with the left (5.9 s); arms hang; head turns 31° to one side and 43° to the other | Looks down most of the time | Starts and ends standing |
| CMU 82_08 | 0-8.3 | 2-998 | 1.179, 0.803 m | 96 cm | 6 cm | Almost still; head looks around, 35° and 65°; arms hang | Pace not proved | Then walks off, to 14.2 s |
| CMU 113_21 | 0-11.39 | 2-1368 | 1.196, 0.792 m | 97-101 cm | 28 cm | Slow weight shifts; feet never lift; arms hang | A woman; looks to one side the whole time (5 to 82°) | Starts and ends standing |
| CMU 137_41 | 0-11 | 2-1322 | 1.171, 0.809 m | 96-97 cm | 13 cm | Small turns of hips and head; arms down | Strong-man manner; feet creep 7-10 cm in 11 s | Goes on to 43 s, hands on hips |
| CMU 137_28 | 0-31 | 2-3720 | (same man) | upright | not measured | Shifts, small steps, hands on hips | Acted "normal wait" | Starts and ends standing |
| CMU 144_07 | 5-14.5 | 602-1742 | 1.268, 0.747 m | 92-100 cm | 37 cm | Steps on the spot, 9 strides, right first; arms ahead at waist | The index calls it "Left_Blocks"; feet 65 cm apart; not a rest | Longer clip |
| ACCAD Female1_A02_Sway | 0-12.03 | 1-722 | see above | 99-104 cm | 24 cm | Sways from foot to foot; arms loose | The copy | Whole clip |
| ACCAD Male1_A1_Stand | 0-5 | 1-301 | see above | 104 cm | 2 cm | Nothing moves | The copy; stiff | Moves off at the end |
| 100STYLE Neutral_ID | 0-15 | 1-900 | see above | 104 cm | 3 cm | Nothing moves but the head, 10° | The copy; stiff | Cut from a longer take |

### 1b. Ready: knees bent

| Clip | Usable (s) | Pictures | Scale, his leg | Hips | Trunk lean | Hands | Feet apart | Small movements, head | What is wrong | Before and after |
|---|---|---|---|---|---|---|---|---|---|---|
| CMU 140_07 | 0-10.29 | 2-1236 | 1.222, 0.775 m | 83-86 cm | 35-41° | 45 cm ahead of the hips, 4 cm lower than them | 51 cm | Weight shifts, range 23 cm; feet stay; head turns 18° and 30° | Hands low; pace not proved | Low from the first picture to the last |
| CMU 140_06 | 2.7-29.68 | 326-3563 | 1.222, 0.775 m | 75-91, middle 87 | 32-38° | 42 cm ahead, 7 cm lower | 54 cm | 7 small steps, left first (8.2 s); range 49 cm; head 26° and 37° | Hands low; pace not proved | **0-2.0 s he stands upright at 99 cm, then drops.** Ends low |
| CMU 77_03 | 2-8.2 | 242-985 | 1.213, 0.781 m | 91-94 cm | 37-43° | 42 cm ahead, 6 cm lower | 52 cm | One step (3.0 s), weight shifts 34 cm; head 25° and 64° | Knees bent only a little | Stands upright 0-0.9 s, then goes down. Ends low |
| ACCAD Male2_E8_Bounce | 0-7.53 | 1-453 | see above | 90-105, middle 97 | 7-11° | Fists 47 cm above the hips, 38 cm ahead | 64 cm | Bounces from foot to foot | A fighter's stance, one side forward; the copy | Whole clip in the stance |
| CMU 15_13 | 2-20 | 242-2402 | 1.105, 0.857 m | 80-100, middle 92 | 3-27° | Fists 50 cm above, 25 cm ahead | 71 cm | 18 steps, right first; up to 0.95 m/s | Boxing with punches; pace not proved | Goes on to 77.8 s |
| CMU 143_23 | 0-13.56 | 2-815 (60 a second) | 1.284, 0.737 m | 90-98, middle 97 | 9-25° | Fists 40 cm above, 33 cm ahead | 35 cm | Little | Legs nearly straight | Whole clip |
| 100STYLE Crouched_ID | 0-11.36 | 1-682 | see above | 90-92 cm | 21-26° | Hang, 27 cm ahead | 12 cm | Nothing moves | Feet together, arms hang; the copy | Whole clip |

BentKnees_ID (15 s) and WideLegs_ID were opened too: bent knees or wide feet, arms hanging, nothing moves.

**Not seen in any opened clip:** a hold of 3 s or more with knees bent, feet wide, trunk up and both open hands high and wide.

## Table 2. Into the stance, slide, out of the stance

### 2a. Going down and coming up

"Change" is the time in which the hips do the middle 80 % of the way.

| Clip | From-to (s) | Hips | Change |
|---|---|---|---|
| CMU 140_06 down | 2.0-3.0 | 99 to 75 cm, then settles at 82-90 | 0.46 s |
| CMU 77_03 down | 0.9-1.5 | 100 to 93 cm | 0.54 s |
| CMU 102_24 down, already moving sideways | 0.1-0.5 | 93 to 75 cm | 0.25 s |
| CMU 102_25 down, already moving sideways | 0.25-0.75 | 95 to 76 cm | 0.32 s |
| CMU 102_23 down, already moving | 0.25-1.0 | 94 to 73 cm | 0.44 s |
| CMU 102_23 up, after stopping | 1.95-2.95 | 72 to 96 cm | about 0.9 s, read from heights each 0.25 s |
| CMU 102_28 up, at the end of the slide | 5.4-5.85 | 80 to 95 cm or more | about 0.4 s, read the same way |
| ACCAD Male2_D1_StandToReady down | 0.7-1.8 | 102 to 93 cm, fists come up | 1.02 s |
| ACCAD Male2_D4_ReadyToRelax up | 1.4-1.85 | 96 to 103 cm, fists go down | 0.42 s |

### 2b. The slide

Person 102 is a basketball player: scale 1.214, his leg 0.780 m, 120 a second.

| Clip | Usable (s) | Pictures | Speed start / middle / end, most (m/s) | Direction | Strides, first foot | Hips | Arms and head | What is wrong | Before and after |
|---|---|---|---|---|---|---|---|---|---|
| **CMU 102_28** | 0-5.86 | 2-704 | 0.64 / 2.03 / 0.41, 3.50 | Sideways: right, left, right, left. **Changes side at 1.03, 2.52 and 4.08 s**; fastest each way 2.4, 3.2, 3.2, 3.5 m/s | 10, right | 63-97, middle 80 cm | Wrists 41 cm ahead and 7 cm under the hips; looks up to 31° to one side | Trunk leans 40-62°; soles dip under the floor on the big man (least -6.8 cm, before the project's own foot fix) | At 0 s already going down (90 cm, 71 cm at 0.25 s). Stops and rises to 95 cm |
| CMU 102_23 | 0-2.97 | 2-357 | 0.09 / 3.73 / 0.38, 3.89 | Slanting forward and left, both up to 3 m/s | 2, left | 71-97 cm | Arms low, 27 cm ahead | One way only; hips turn up to 28° | Stands, goes down, slides, stops about 2.3 s, stands up |
| CMU 102_24 | 0-2.72 | 2-327 | 0.28 / 3.31 / 0.64, 3.98 | Slanting forward and left | 2, left | 67-93 cm | Arms low, 34 cm ahead | One way only | Stands about 0.2 s, slides, stops about 1.9 s, holds low to the end |
| CMU 102_25 | 0-2.47 | 2-297 | 0.02 / 3.84 / 0.17, 4.18 | Slanting forward and right | 3, right | 73-95 cm | Arms low; looks 35-66° to one side | One way only | Stands about 0.4 s, slides, stops about 2.1 s, holds low |
| CMU 102_26 | 0-3.73 | 2-448 | 0.46 / 2.29 / 1.86, 2.61 | Zig-zag slanting **backwards**, up to 1.7 m/s back and 2.6 to each side | 6, left | 68-96 cm | Low, 36 cm ahead | Hips swing up to 75°; does not stop | In the slide from start to end |
| CMU 102_27 | 0-1.43 | 2-172 | 0.60 / 2.86 / 2.78, 3.64 | Right | 2, right | 71-92 cm | Low, 49 cm ahead | Short; does not stop | Begins from a stand, cut while moving |
| CMU 06_08, 06_09 | 0-2.85, 0-2.51 | 2-343, 2-302 | 0.63 / 1.41 / 1.18, 1.90 and 1.02 / 1.74 / 1.03, 2.07 | Left | 3, right (both) | 89-102 cm | One hand dribbles | Tall and slow; a ball in hand. Scale 1.093, leg 0.866 m | Moving from start to end |
| ACCAD Male1_C24, C25 | 0-2.96, 0-3.29 | 1-178, 1-198 | 0.01 / 2.24 / 0.02, 2.36 and 0.00 / 2.16 / 0.03, 2.37 | C24 left, C25 right | one side hop, left / right foot | 75-105, 73-105 cm | Arms swing out | One hop, not a slide; the copy | Stand, down, hop, stand |
| ACCAD Male2_C24 | 0-1.99 | 1-120 | 0.31 / 0.57 / 0.27, 1.79 | Left | one step | 80-102 cm | Hands at the chest | Same; the copy | Stand to stand |
| ACCAD Male2_E9 | 0-2.26 | 1-136 | 0.01 / 0.90 / 0.16, 1.25 | Left | one step | 90-100 cm | Fists up | Fighter's stance; the copy | Stance to stance |

The CMU index calls 102_24 "DefensiveRightStopToStop" and 102_25 "DefensiveLeftStopToStop", the other way round from my table. Mine are the man's own sides, read from his left and right hip joints. Why the index differs I don't know (a guess: it names the side of the attacker). It does the same with the spins: 102_15 is "SpinRight" and he turns to his left.

## Table 3. Running backwards and opening the hips

ACCAD rows: the copy, 60 a second, person's own height not known. "Opens" = 10 to 90 % of the half turn.

| Clip | Usable (s) | Pictures | Speed start / middle / end, most (m/s) | Strides, first foot | The turn | Arms, head, trunk | What is wrong | Before and after |
|---|---|---|---|---|---|---|---|---|
| **Male1_C09_RunBackTurnRunForward** | 0-1.82 | 1-110 | 2.33 / 3.49 / 3.69, 5.15 (most backwards 3.2) | 3, left | To his right, 185°. Opens 0.38-0.93 s = 0.56 s, left foot down, then the right. Slowest in the turn 2.8 m/s | Arms run; trunk leans 5-30° | Short; only about one stride backwards | Already running back; ends running forwards |
| **Female1_C09_RunBackwardsTurnRunForward** | 0-1.96 | 1-118 | 2.21 / 3.67 / 3.66, 5.11 (back 2.9) | 2, right | To her right, 192°, half done at 0.75 s; most of it 0.42-0.95 s. Left foot down, then the right. Slowest 2.7 | Elbows bent, upright | A woman; short | Same |
| **Male2_C9_RunBackwardsTurnRunForward** | 0-2.89 | 1-174 | 2.17 / 1.80 / 2.73, 3.84 (back 3.2) | 3, right | To his left, 189°. Opens 1.11-1.81 s = 0.70 s, right foot down, then the left. Slowest 1.5 | Head turns first, up to 80° | Slows down a lot | Same |
| Male1_C10, Male2_C10, Female1_C10 | 0-4.79, 0-3.83, 0-5.06 | 1-288, 1-230, 1-304 | back 3.4-3.5, forward 4.4-5.5 at most | 7, 4, 7 | None: stops and runs forward the way he faced | Arms run | No hips opening | Running back; ends running forwards |
| Male1_C07, Male2_C7, Female1_C07 | 0-2.49, 0-2.56, 0-3.09 | 1-150, 1-154, 1-186 | 2.13 / 3.47 / 2.46, 3.55; 1.61 / 3.49 / 2.71, 3.65; 1.62 / 3.49 / 2.33, 3.65 | 4, 3, 4; left first in all | None | Looks over the shoulder (up to 106°, 33°, 90°) | Speeds up and slows; no steady part of 2 s | Cut at both ends |
| Male2_C6_StandToRunBackwards | 3.3-5.42 | 199-326 | 0.1 / - / 2.37, 3.12 | 2, right | None | Upright | - | Stands 3.3 s first |
| Male1_C08, Male2_C8, Female1_C08 | 0-3, 0-3.19, 0-2.8 | 1-181, 1-192, 1-169 | Male2: 2.32 / 1.40 / 0.05, 3.23 | Male2: 2, left | None | - | - | Runs back, stops, stands |
| 100STYLE Neutral_BR | 0-20 | 1-1200 | 0.72 / 1.09 / 0.80, 1.60 | 28, left | None; goes round in a circle (573° in all) | Looks over both shoulders | Slow, always curving | Cut from a longer take |

CMU, first hand:

| Clip | Usable (s) | Pictures | Speed | What it is | What is wrong |
|---|---|---|---|---|---|
| 06_13 | 35.7-38.2 | 4286-4586 | 1.20 / 1.99 / 0.79, most back 2.1 m/s | Low, short steps back, hips 79-99 cm, 4 strides, left first. Scale 1.093 | He dribbles; bends 30-50° |
| 21_13 | 4.8-6.5 and 8.1-9.2 | 578-782, 974-1106 | most back 1.9 m/s | Blind man's bluff: backs up and turns. Scale 1.075, leg 0.881 m | Not a run |
| 141_31 | 0-11 (60 a second) | 2-662 | most back 1.8 m/s | Walks backwards, 9 strides, right first, then turns. Scale 1.272 | A walk; long foot slides |
| 09_12 | 9.5-12 | 1142-1442 | 1.1 to 0.4 m/s | Turns 163° in 0.97 s out of a walk back | A walk; nearly stops |
| 102_26 | see 2b | | 1.7 back | A slide slanting backwards | Not a run |

**Not seen in any opened CMU clip:** a real run backwards, or hips opening from backwards into a forward run.

## Table 4. Pivot

Forward = the free foot goes round in front; reverse = it goes round behind. Turn in degrees.

| Clip | Part (s) | Pictures | Foot that stays | Way | Turn | Speed of the hips start / middle / end | Hips | What comes after | What is wrong |
|---|---|---|---|---|---|---|---|---|---|
| CMU 102_29 | 0.2-1.1 / 1.1-2.4 / 2.4-3.2 / 3.2-4.5 / 4.5-5.8 / 5.8-6.6 | 26-134 / -290 / -386 / -542 / -698 / -799 | **Left**, all 6.65 s | reverse / forward / reverse / forward / reverse / forward | 110 / 245 / 170 / 240 / 265 / 85 | whole clip 0.04 / 0.38 / 0.73, most 1.61 | 71-103 cm | Ends on the same foot: **never steps out** | Only the left foot |
| **CMU 139_33 = 77_33** | 8.8-11.4 | 1058-1370 | **Right**, 2.33 s | forward | 178 | 0.91 / 0.47 / 1.03 | 87-93 cm | **Walks on out of it** with 0.9 m/s, right foot lifts 11.2 s | Not basketball: the index calls it "Sneaking" (77_33: "creeping with limp"); hands low; bends 46-53° |
| CMU 139_33 | 18.4-20.7 | 2210-2486 | **Right**, 2.07 s | forward | 177-188 | 0.69 / 0.61 / 0.64 | 86-96 cm | Walks on, 0.7 m/s | Same |
| CMU 139_33 | 1.9-3.5 | 230-422 | Left | forward | 190 | 1.18 / 0.99 / 1.41 | 88-95 cm | Walks on | Same |
| **CMU 102_15** | 0.43-0.63 on the right foot, in a spin from 0.14 to 0.94 | 54-78 | **Right**, 0.20 s | reverse | 300 in the whole spin | 2.83 / 2.88 / 2.58, most 3.69 | 76-95 cm | **Runs on out of it**, 3.5 m/s at 0.94 s | A spin on the run, not a pivot from a stand |
| CMU 102_11, 102_12 | 0.33-0.47 in spins of 1.4 s | 42-58 | Left | reverse | 291, 312 | 3.02 / 2.22 / 2.73 and 3.01 / 3.63 / 3.29 | 72-92 cm | Runs on, 2.7-3.3 m/s | Same, other foot |
| CMU 135_02 | 12.2-16.4 | 1466-1969 | **Right**, whole part | reverse | 157 | 1.12 / 0.15 / 0.03 | 67-90 cm | Holds a pose | Karate form, with fists and pauses |
| CMU 40_03 | 5.2-7.2 | 626-866 | Right, only 0.9 s; then it steps | reverse | 226 | 0.98 / 0.10 / 0.93 | 93-97 cm | Walks on, 0.9 m/s | Upright; three steps, not one pivot. Pace not proved |
| CMU 69_40 | 4.4-7.4 | 530-890 | Right | reverse | 180 | 0.5 / 0.4 / 0.2 | upright | Walks on | Turning in small steps. Pace not proved |
| CMU 06_11 | 1.3-4.7 | 158-566 | Right | to his right | 203 | 1.00 / 0.08 / 0.16 | 95-97 cm | Stands and dribbles | Upright, small steps |
| CMU 41_05, 86_04, 131_08 | 47.4-49.6, 50.6-52.1, 2.5-3.2 | | Left | reverse, forward, forward | 206, 238, 326 | under 1.1 | upright | - | Turns in a walk or a dance |

102_29: strides counted as landings of the free (right) foot are 8. First foot to move in all rows is the free one, except 139_33 at 8.8 and 18.4 s, where the right foot is set down first and then stays.
Step out of a stand with the ball (first step, no pivot before it): 102_18 (0.35-0.9 s), 102_20 (from 2.5 s), 102_21 (from 2.0 s), 102_30 (from 0.2 s), all with hips down to 71-80 cm. Opened, only 102_20 and 102_21 measured.

**Not seen:** a pivot from a stand on the right foot by a man with a basketball; or, in one take, a pivot on one foot that ends in a driving first step.

## Table 5. How far a planted foot slides

From the CMU recording itself, before anything is moved to the big man (`rawslide.py`), in **his own size, cm**. The toe joint, from landing to lift. "Inner" leaves out the first and last fifth of that time. For the 1.90 m man multiply by the scale. Toe joint down = within 2.5 cm of its own low level and slower than 1.0 m/s.

| Clip | Scale | Times down | Landing to lift: middle, most | Furthest from the landing place: middle, most | Inner: middle, most |
|---|---|---|---|---|---|
| *At ease* 82_08 (8.3 s) | 1.179 | 2 | 0.2, 0.2 | 0.6, 0.7 | 0.6, 0.7 |
| 77_02 (7.8 s) | 1.213 | 2 | 1.3, 1.4 | 1.8, 2.1 | 1.7, 1.7 |
| 113_21 (11.4 s) | 1.196 | 2 | 0.3, 0.4 | 1.8, 2.0 | 1.9, 2.4 |
| *Ready* 140_07 (10.3 s) | 1.222 | 2 | 1.2, 1.9 | 1.6, 2.4 | 0.7, 0.8 |
| 77_03 (6.2 s) | 1.213 | 3 | 2.7, 3.0 | 3.0, 3.0 | 0.8, 2.2 |
| *Slide* **102_28** | 1.214 | 12 | 2.9, **13.4** | 3.6, **15.9** | 2.1, 14.0 |
| 102_23 | 1.214 | 8 | 3.3, 18.7 | 3.4, 18.7 | 2.1, 7.5 |
| 102_24 | 1.214 | 9 | 2.1, 5.7 | 2.8, 5.7 | 1.2, 4.9 |
| 102_25 | 1.214 | 8 | 2.2, 5.6 | 2.3, 5.7 | 1.5, 5.4 |
| 102_26 | 1.214 | 13 | 3.2, 4.5 | 3.3, 4.5 | 1.4, 4.6 |
| 102_27 | 1.214 | 6 | 2.1, 4.7 | 2.8, 4.7 | 1.5, 4.8 |
| 06_08 | 1.093 | 8 | 2.4, 7.3 | 2.4, 7.3 | 0.5, 4.1 |
| 06_09 | 1.093 | 8 | 1.1, 2.7 | 1.1, 3.3 | 0.5, 1.1 |
| *Backwards* 06_13 (35.7-38.2) | 1.093 | 5 | 1.7, 2.5 | 1.9, 2.5 | 1.1, 1.9 |
| 21_13 (4-10) | 1.075 | 5 | 2.9, 6.2 | 2.9, 6.2 | 0.5, 5.7 |
| *Pivot foot* 102_29, left | 1.214 | 7 | 6, 15 | 7, 17 | 3, 13 |
| 139_33 right, 8.83-11.16 s | 1.213 | 1 | 8 | 8 | 8 |
| 139_33 right, 18.42-20.49 s | 1.213 | 1 | 9 | 9 | 10 |
| 102_15 right, 0.43-0.63 s | 1.214 | 1 | 3 | 3 | 2 |
| 135_02 right, 12.93-16.39 s | 1.130 | 2 | 2, 3 | 3, 3 | 1, 1 |

Where in 102_28 the longest ones are (own size, landing to lift / furthest):

| Foot | Down (s) | cm | He changes side at |
|---|---|---|---|
| Left | 3.58-4.51 | 13 / 16 | 4.08 s |
| Right | 3.67-4.41 | 13 / 15 | 4.08 s |
| Left | 5.28-5.86 | 8 / 8 | stops |
| Left | 0.68-1.34 | 5 / 7 | 1.03 s |
| Right | 2.40-2.98 | 4 / 7 | 2.52 s |
| the other seven | 0.12-0.41 long | 1-4 / 1-5 | - |

On the 1.90 m man after the retarget (`measure.py`, slightly different rule for "down") 102_28 gives landing to lift 4.4 cm in the middle and 15.1 at most, furthest 4.7 and 19.1.
A turning foot moves its toe joint although it does not slip: in the pivot rows turn and slip are not told apart.
**ACCAD and 100STYLE: cannot be measured from this copy**, so for a real run backwards and for the hips opening there is no number.
A marker suit has its own error, often about a centimetre once joints are worked out (a guess, not measured here). Values of 1-2 cm may be only that.

## Opened and turned down

114 opened. Besides the clips in the tables:

| Clip | Why not |
|---|---|
| 76_04 | The index calls it "defensive guard pose", but he cowers behind his arms; 3.5 s |
| 76_01, 76_02, 76_03, 76_09, 76_11 | Acted backing off or avoiding: walks and large steps backwards, no run |
| 13_17, 13_18, 14_01, 17_10 | Boxing on the move, no hold |
| 144_14, 144_15, 144_28 | Punches in a lunge, reaching spins |
| 144_11 | Squats down to 53 cm; not a stand |
| 141_20 | Feet sink into the floor; wanders |
| 40_10 | Waits for a bus: walks about |
| 141_33, 143_39, 143_40 | Slow sideways or backwards walk, 143_40 with crossed legs |
| 33_02, 34_02 | Football, no slide |
| 94_01, 94_05, 94_14 | Dance, by the look of it (the index says "Unknown") |
| 131_04, 131_10, 131_11, 131_12 | Dance-like turns |
| 85_04 | Breakdance |
| 104_12, 104_13 | Stumbling spins |
| 69_39 | Turning in small steps |
| 06_06, 06_07 | Backwards dribble at 1.5-1.7 m/s, upright |
| 06_12, 06_15 | Dribble with small-step turn; other ball work |
| 102_22 | Starts from a stand and goes up the floor, does not stop |
| 124_05 | A jump shot |
| Female1_D2_Wait | Gestures, walks about |
| Male2_D13, D14, D15, D16 | To and from a kneel; swaps feet in a fighter's stance |
| Male2_E1, E2 | Turn round in small steps |
| BentKnees_BR, BentKnees_SR, Neutral_SR | Circles; side running upright |

## Good by name, not opened

- **100STYLE, the other 95 styles**, and the whole takes: only five styles were got, and of LegsApart no strip was drawn.
- First-hand ACCAD and 100STYLE files: https://accad.osu.edu, https://zenodo.org/record/8127870 (refused here).
- HDM05: "Creative Commons Attribution-ShareAlike 3.0 Unported License." (https://resources.mpi-inf.mpg.de/HDM05/index.html). Share-alike binds what is made from it. Site refused.
- Rohr's basketball pack on Gumroad: lists a clip `12_Defensive_Stance`. Site refused; its terms were not read at the source by me.

## Not usable

Taken over from motion-brief-11 on main, **not opened, terms not read again by me**; nothing of them is saved: AMASS, LaFAN1, Bandai Namco, SFU, KIT, Epic's Game Animation Sample, Mixamo (needs an account), SPL's basketball data (not for sale).

## Not checked

- The pace of 82, 140, 15, 40, 41, 69 (no flight) and of 113, 137, 144 (unclear).
- The ACCAD and 100STYLE speeds against the first-hand files. The person's size is unknown, so those speeds could be off by the ratio of the person's leg to 0.83 m.
- Fingers, and whether the hands are open.
- Any clip in the game itself.
- Each CMU clip here against CMU's own files: only the BVH copy was read.

## Get it again

`bash work/06-researcher/fetch.sh FOLDER` gets the clips of `ids.txt` (it was run: 110 files, some minutes). Then `cache.py`, `dump.js`, `measure.py`; each script says how at its top. For the checker, the three most important:

| Clip | Pictures in the file | sha256 begins |
|---|---|---|
| 102_28.bvh | 704 | 455ccef9efad1734 |
| 139_33.bvh | 2998 | c33e4cc8c56c2a88 |
| Male1_C09_RunBackTurnRunForward.json.gz | 60 a second, 1.82 s | 90b2e75cf69a07b4 |
