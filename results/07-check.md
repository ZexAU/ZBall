# 07 check: is the data on catches, shots, dribbles and finishes right?

For CJ, in five lines:
1. The numbers hold up. I rebuilt all 97 table rows with my own code. The three key clips (102_19, 86_14, layup_001_001) come out the same in speed, pictures a second and strides.
2. The list of clips does not hold up in full. Nine BallPlay-M recordings with the ball in them were never fetched, looked at or named: two chest passes, a one-dribble jump shot and six standing shots.
3. So "one chest pass" is wrong: there are three. There is still no dunk, no block, and no catch into a shot with the ball recorded.
4. 102_19, 102_18 and 86_14 look like catches, but no ball is in them. In 102_19 and 102_18 a man who already holds the ball and jabs it out would look much the same.
5. In layup_001_001 the left hand never touches the ball. It is a one-handed pick-up from the dribble.

## 1. What I did, and in what order

- Read HANDBOOK.md, the brief and 07-data.md. I ran the researcher's `fetch.sh` to get the same files (80 CMU, 112 BallPlay-M), and read that script to do so.
- Wrote my own reader (`work/07-checker/mine.py`): the recorded man at his own size, no 1.90 m skeleton, none of the researcher's code or the project's tools. The three clips and all table rows were measured before I opened the researcher's other scripts.
- Then read those scripts, looked at 6 of the researcher's strips (102_19 twice, 102_08, 86_14 at 8.0 s, catch_013, rebound_11) and the strip of layup_001_001, and compared the fetched files with the full file lists of both BallPlay-M repos at the same commits.
- Not opened when this part was written: 07-conclusion.md.

## 2. The three clips, rebuilt

| clip | what | data file | mine |
|---|---|---|---|
| 102_19, whole | speed start / middle / end / top, m/s | 0.6 / 2.8 / 3.9 / 3.9 | 0.6 / 2.8 / 3.9 / 3.9 |
| | way | 4.5 m | 4.6 m |
| | strides, landings | 3; R0.14 L0.68 R1.00 L1.31 R1.59 | 3; R0.13 L0.65 R1.00 L1.31 R1.60 |
| 86_14, 8.0 to 10.6 | speed | 0.0 / 0.0 / 0.1 / 0.2 | 0.1 / 0.0 / 0.1 / 0.2 |
| | strides, landing | 0; both feet 10.05 | 0; both feet 10.04 to 10.11 |
| | feet leave the floor | 9.82 | 9.75 to 9.82 |
| layup_001_001, whole | speed | 1.9 / 2.3 / 0.6 / 2.4 | 1.9 / 2.2 / 0.6 / 2.4 |
| | way | 4.4 m | 4.4 m |
| | strides, landings | 4; R0.19 L0.63 R1.21 L1.71 L2.38 R2.41 | 4; R0.20 L0.65 R1.22 L1.72 L2.38 R2.43 |
| | bounce, ball met, let go | 0.72, 0.87, 2.13 | 0.72, 0.87, 2.13 |

I tried three settings for "foot down" (3, 4.5 and 6 cm). The stride counts of these three did not change.

True pictures a second:
- **86_14: 120.** The body falls at 9.3, 9.3, 9.3 and 9.4 m/s² in four jumps.
- **layup_001_001: 60.** The body falls at 9.8 and the ball at 9.5.
- **102: 120, less directly.** 102_19 has no jump long enough to test. Over all the 102 files I found 11 stretches of about 0.1 s or longer, middle value 9.6. One or two are far off, because running steps are short. At 60 pictures a second the value would be about 2.4, so 60 is ruled out.

## 3. Table by table

| table | verdict | why |
|---|---|---|
| Terms | holds up, with a warning | The Apache text, the ACCAD line and the Zenodo licence field are there. CMU's own page did not answer me, so I could not see the quoted line. The READMEFIRST.txt in the GitHub copy says "free for use in research and commercial projects worldwide". |
| True pictures a second | holds up, with a warning | Confirmed for BallPlay-M, 86, 102, 124, 13, 14 (120 or 60 as said), and for 141 (39 to 40 at 120, so 60). For 33 I found one short fall (36 at 120, so 60). For 34 and 143 I found no usable fall, so I did not confirm them. For 06 only one jump is good, in 06_15: 9.7. |
| 3.1 Catches standing | holds up | All 12 rows match. |
| 3.2 Catches running | holds up, with a warning | All 7 rows match. The balls start 2.7 to 3.3 m up (his own size) and drop, as the data says. They are rebounds by name and by look, not passes. |
| 3.3 Catches, no ball | holds up, with a warning | Numbers match (102_18 ends at 3.7 by mine, 3.9 by his). That they are catches is a reading, see section 4. |
| 3.4 Jump shots | holds up, with a warning | Numbers match. The list misses 7 shots, see section 5. |
| 3.5 Dribbles with ball | holds up | All 10 rows match. In lrun_1 and llegturn_35 I count one stride more, from a landing in the last 0.03 s. |
| 3.6 Dribbles, no ball | holds up, with a warning | Speeds match, but the stride counts of the slow turning clips depend on the setting: 06_10 is 10 in the table and 5 by mine, 06_11 is 9 and 7. 102_30 is 2 and 4, 102_08, 102_10, 102_14 and 102_17 differ by 1, mostly from a landing at the very start or end. Start speeds of the spins 102_11, 12 and 15 are 0.2 to 0.3 m/s higher by mine. |
| 3.7 Finishes, rebounds, pass | holds up as numbers, does not hold up as a full list | All rows match within 0.2 m/s. Two more chest passes exist, see section 5. |
| 3.8 Ball meets and leaves the hands | holds up | Every "met", let-go and bounce time I compared is the same to 0.02 s. |
| 4 What one sees | holds up, with a warning | It fits the seven strips I looked at. Strips of 06_03, 06_06, 06_07, 06_09, 06_10 and 06_11 are not in the folder, so those lines can't be checked by eye. |
| 5 Turned down | holds up, with a warning | The 8 copies are copies. The turned-down `002_015`, `002_022` and `002_023` rebounds never leave the floor, as said. No strips of the 51 were saved, so the CMU ones rest on his word. |
| 7 Not opened | does not hold up | It leaves out the nine recordings in section 5, and the data says "All released BallPlay-M files were listed". |
| 8 Hands apart | holds up | 102_19 and 86_14 match to 0.01 m. |

I found no mistake in his scripts that changes a number. One limit to know: his landing times come from the feet after they are put on the 1.90 m skeleton, mine from the recorded feet. They still agree to about 0.03 s.

## 4. Are 102_19, 102_18 and 86_14 catches?

- **86_14: most likely yes.** His hands open to 0.48 m, reach out in front, close to 0.20 m, and he shoots 1.0 s later. The same pattern comes three times, and each time the hands are 0.40 m or more apart just before.
- **102_19: likely, not proven.** Both hands shoot out to his right at up to 4 m/s, slow to about 1 m/s at 0.20 s and close from 0.35 to 0.24 m. His head starts 49° to the right, where the hands go, and swings away after. That fits a catch. But CMU calls it a feint, and he starts with his hands only 0.34 m apart. Another clip, 102_01, starts at 0.34 m too, and the data lists that one as starting with the ball. In 102_20, where he surely holds it, the gap stays at 0.22 to 0.27 m for two seconds, so a 0.11 m change speaks for empty hands at the start.
- **102_18: a little weaker.** His hands close from 0.38 to 0.24 m, but his head faces straight ahead until 0.25 s and never turns to the side the hands go.

So the moment of the catch in these two is a guess from the hands, good to about 0.05 s if it is a catch at all.

## 5. The nine recordings that were missed

All are in `wyhuai/SkillMimic-V2` at 8b82f86, folder `tasks/data/motions/Sigraph_experiment/ablation3/`, under the same Apache licence. The ball is in every one. It falls at 9.6 to 10.2 m/s², so 60 pictures a second is right. Same leg length as the rest (0.827 m). I fetched them and drew them (`strip-missed-a.jpg`, `strip-missed-b.jpg`).

| file | seconds | what happens | let go | wrong with it |
|---|---|---|---|---|
| Chestpass/016pickle_chestpass | 0 to 2.00 | Stands, ball at the belly, lifts it to the chest, elbows out, dips, pushes it out with both hands, arms drop | 1.42 | no step; no catch before it |
| Chestpass/016pickle_pass_014 | 0 to 1.58 | The same recording as the one above, starting 0.42 s later | 1.00 | a copy |
| Chestpass/016pickle_pass_016 | 0 to 1.42 | The same action again, a second take, with a short step of the right foot at 0.57 | 0.83 | small step only |
| Jumpshot/022pickle_shot_6 | 0 to 2.33 | One right-hand dribble (bounce 0.43), both hands on it at 0.60, lands right 0.98 and left 1.15, jumps 1.42, lands 1.87 | 1.73 | no catch; top speed 1.8 m/s |
| Setshot/011pickle_shot_003, 005, 007, 008 | 0 to 1.98, 2.05, 2.50, 2.22 | Stands, brings the ball up over the head, dips, shoots with the feet on the floor | 1.10, 1.12, 1.43, 1.10 | no catch, no jump |
| Setshot/011pickle_shot_010, 012 | 0 to 1.45 | The same with a hop, feet up 1.13 to 1.32 and 1.13 to 1.40 | 1.10, 1.13 | no catch |

What this changes:
- Chest passes: three recordings, not one. The first two in this table are fuller than pass_001 (0.83 s), because the wind-up is in them.
- Stepping into a jump shot with the ball recorded: shot_6 shows it, but after a dribble. There is still none after a catch.
- Nothing changes for dunks, blocks, catches or rebounds.

The other files in the two repos that he did not fetch are getting up off the floor, picking the ball up, running without a ball, household objects, a demo file, or copies under new names. I went by name for the getting-up, household and most pick-up files, and by comparing for the renamed dribbles, shots and lay-ups.

## 6. Smaller points

- layup_001_001: from 0.87 to 2.13 s the left hand is never nearer than 0.27 m to the ball. "Gathers at 0.87" means the right hand alone. In layup_013_008 and layup_007_019 both hands are on it.
- On the 1.90 m skeleton the ball sits up to a hand's length off the hand in some pictures of the layup strip (1.46 to 1.94 s). In the recording it is in the hand. That comes from the longer arms, so the ball must be tied to the hand if the clip is used.
- "One man" in BallPlay-M rests on equal leg lengths. The files may have been fitted to one body, so it proves little. The data file says this was not checked.

## 7. How sure, and what I did not check

- Sure: speeds, ball times, rates of the three clips, and that the nine recordings exist and were left out.
- Likely: my reading of what the nine show, from 12 pictures each.
- Not checked: the head angles, except 102_19, 102_18 and 86_14 (within about 4° there); which hand dribbles in the 102 runs; the 51 turned-down clips by eye; the paper's counts; the sources he could not reach.

Scripts and output: `work/07-checker/` (`check.py` three clips, `all.py` every row, `more.py` rates, ball and copies, `heads.py` hands and head, `extra.py` and `strip.py` the missed files, `rest.py` nearest copies and turned-down rebounds, `handrule.py` the hand test of section 8). No recording is saved.

## 8. Against the conclusion

Written after sections 1 to 7 were pushed. For this part I also looked at the strips of rturnover_30 and 102_06.

| answer | does the data support it? |
|---|---|
| 1. Catch, standing: catch_013, 017, 016 | **Yes.** Times, small steps and two hands are right. |
| 1. Catch on the move: rebound_11, rebound_6, then 102_19 | **Yes, with a warning.** The two rebounds are falling balls, as it says. 102_19 is "likely", as it says. Line 1 for CJ, "You were right", is stronger than that and should be read as "likely right". |
| 2. Catch into a jump shot: 86_14 twice, feet set | **Yes.** 1.0 s from hands closing to take-off, a low hop, no ball. |
| 2. Stepping in: not found, nearest is dribble2shot | **Partly.** Not found is right. But `022pickle_shot_6` was missed and is a second near one, ball recorded: one dribble, right foot then left, up at 1.42. |
| 3. Dribble at a jog, right hand: run_3, run2_3, lrun_1 | **Yes.** |
| 3. Dribble at a run, right hand: 102_06, 102_07, 102_30 | **Speeds yes, the hand is a reading.** On the strip of 102_06 the right hand does stay in front. I did not check the other two. |
| 3. Left hand: 102_19 from 0.75 s, 06_04, 102_04 | **Weak, and it says so.** The left hand goes down fast at 0.80 s in 102_19 (4.3 m/s). Nothing shows that it stays the left. |
| 3. Hand change: rturnover_30, llegturn_35, 06_12 | **Yes** for the first two, the ball shows it. 06_12 rests on its CMU label. |
| 4. Lay-up: layup_001_001, layup_013_008, 124_06 | **Yes, with a warning.** In the first the left hand never touches the ball, so it does not show a two-handed gather. layup_013_008 does. |
| 4. Rebound: rebound_1, 4, 14 | **Yes.** |
| 4. Chest pass: "only pass_001" | **No.** `016pickle_chestpass` and `016pickle_pass_016` are two more, longer, with the wind-up in them. I would put `016pickle_chestpass` first. "A chest pass with a step" is still missing, but for the short step in pass_016. |
| 4. No dunk, no block | **Yes**, for what could be opened. The missed files hold none. |
| 5. How to tell without a ball, "to about 0.05 s" | **Partly.** It says this was never tested, so I tested it on the 19 catches that have the ball: take the moment the hands stop closing and compare it with the moment the ball is met. |
| What may still be found | **Yes, but** one place was nearer than it says: the Sigraph folder of the V2 repo, which is out now. |

The test of the hand rule (`handrule.py`): for the 17 two-handed catches it is within 0.05 s in 12, and at worst 0.15 s late. For the two one-handed catches (021, 022) it fails, more than 0.5 s late. So for 102_19, 102_18 and 86_14 the moment is good to about 0.05 s most of the time, and it can be up to 0.15 s late. The rule tells when, if there was a catch. It does not prove that there was one.

**What stands:** the order of the best clips for questions 1, 2 and 3, and for lay-up and rebound.
**What to change:** the chest pass answer, and add `022pickle_shot_6` beside dribble2shot.
