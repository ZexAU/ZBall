# 09 check: a bot guard whose man catches and goes at once

1. The main finding holds on my own staging: the bot is passed because he is still running out at the man when he first sees him go. Take away only that outward speed and he is passed in 0 of 36 and 2 of 36.
2. The comparison with Red 1's own guarding does not hold as it is told. He is "passed" less in the check's count, but late in the drive he stands 1.5 to 1.8 m to the side of the man's way: the lane is open and the count does not see it.
3. The size of every number depends on the script's way of driving. A man who picks his line at the catch and ignores the guard gets by both guards about equally often, and "brakes 3 and no reach" then no longer closes the lane.
4. "Brakes 3" alone does not help on my starts (passed 68 of 70 away from him, against 48 of 70 as it is). Only together with no reach for the ball does it work.
5. How sure: 70 different starts, one a game, for the main lines; 36 for the rest. Not checked: 5v5, fouls on, other bodies, a real person, table 4.

## 1. What I did
- Commit 9e3b863 of main, nothing in the game changed. I built `work/09-checker/stage.js` and ran it before I opened the researcher's scripts. Only the "turned to face him" variants and the 2 m limit on the count came after.
- **My staging.** One catch a game, so every seed is a different start. Blue 1 runs at 55 to 100% of the stick to a random spot 5 to 7.5 m from the rim, on the other side than the passer, and calls at a random moment. The passer stands still. At the catch (36 starts): the man at 0 to 4.3 m/s, 4.2 to 7.4 m from the rim, the guard 1.3 to 3.3 m off at 1.0 to 4.1 m/s.
- Each variant is the same game again up to 0.5 s before the catch, as the researcher did.
- **Three ways to drive.** "Check's rule": he bends 0.9 rad round a guard who is in front and nearer than 2.2 m. "Blind 52" and "blind 40": he picks a line 52 or 40 degrees off the straight one at the catch, keeps it for 1.6 m, then runs at the rim, whatever the guard does.
- He never shoots, and the spell ends 1.2 m from the rim. The check's man starts to shoot at 2.6 m. So I count "passed" (the check's meaning: guard less than 0.15 m ahead, man under 3.5 m from the rim) only while the man is 2 m or more from the rim. Without that limit a guard who stood in front the whole way counts as passed under the rim: "stopped at 0.455 s" went from 0 to 20 of 36.
- "Wide or behind" is my second count: when the man is 2.5 m from the rim, the guard is behind him, or more than 1 m to the side of his straight way to the rim.

## 2. The counts again
### Table A. The check's rule, seeds 101 to 140 and 201 to 240 (70 starts). Passed; in brackets wide or behind, of those who got to 2.5 m
| | away from him | to his side |
|---|---|---|
| bot as it is | 48 of 70 (45 of 45) | 61 of 70 (53 of 53) |
| own guarding | 1 of 70 (59 of 59) | 10 of 70 (43 of 48) |
| brakes 3 | 68 of 70 (68 of 68) | 38 of 70 (44 of 50) |
| no reach | 40 of 70 (40 of 62) | 47 of 70 (44 of 54) |
| brakes 3 and no reach | 0 of 70 (25 of 69) | 15 of 70 (36 of 48) |
| speed taken away at 0.455 s, no reach | 0 of 70 (0 of 51) | 4 of 70 (8 of 42) |

As it is, away: 17 of the 70 end within 0.6 s with the ball lost off a body. That is not good guarding, and it is why 48 is lower than the researcher's 22 of 24.

### Table B. A man who does not look at the guard (36 starts, passed)
| | blind 52, away | blind 52, his side | blind 40, away | blind 40, his side |
|---|---|---|---|---|
| bot as it is | 30 | 32 | 11 (25 lost at once) | 33 |
| own guarding | 34 | 25 | 26 | 30 |
| brakes 3 | 35 | 29 | 28 | 28 |
| no reach | 20 | 23 | 16 (15 lost at once) | 28 |
| brakes 3 and no reach | 15 | 22 | 29 | 26 |
| no plants, brakes and curves without limit | 2 | 7 | not run | not run |
| speed taken away at 0.455 s, no reach | 25 (11 while he is 2.5 m or more out) | 3 | not run | not run |

## 3. Trying to break the cause
All with the check's rule, no reaches, 36 starts, one change at 0.455 s, where he is, unless said.
| change | away | to his side |
|---|---|---|
| nothing but a plant dropped | 21 | 24 |
| all his speed taken away | 0 | 2 |
| **only the part of his speed toward the man taken away** | **0** | **2** |
| only the part across taken away | 18 | 19 |
| half his speed taken away | 4 | 5 |
| his speed kept, but set 0.6 m further back | 5 | 9 |
| his speed kept, but set on the line to the rim, as far off as he was | 0 (35 lost at once) | 24 |
| on his place at 0.24 s, standing | 0 | 1 |
| on his place at 0.24 s, with the speed he had | 0 (35 lost at once) | 27 |
| on his place at 0.455 s, with the speed he had | 3 (18 lost at once) | 19 |

- I could not break it. Not the plants, not being off the line, not the speed across: it is the speed out at the man.
- But speed is half of it. 0.6 m more room at the same speed does nearly as much as half the speed. The fair wording is: too fast **for how near he is** when the man goes.
- **What he knows** matters too. With no reaction time: away 1 of 36, but 31 of the 36 end at once off a body, so that number proves little; to his side 20 of 36, hardly better than 31. No guess ahead: 24 and 27 of 36, no gain here (the researcher has 16 of 24 against 22, away).
- **His body.** No plants changes nothing (21 and 26). No plants and no limit on brakes and curves: 3 and 4 of 36. The same as the researcher found.
- **The switches.** The researcher has `freshEyes` 0 at 6 of 24 and 3 of 23; I get 17 and 14 of 36. Both at 0: 22 and 15 of 36, where the researcher has 3 of 23 and 14 of 23. `guardArrive` 0, away: 29 of my 36 are lost at once. The order of the switches depends on the starts, so nothing should rest on it.
- Turning him to face the man and squaring him up, which the researcher's "on his place" also does without saying so, changes nothing (I ran it with and without).

## 4. Mistakes and gaps in the data
- **"Not passed" holds two different things.** In the researcher's own rows many of these are the first dribble hitting the guard's body within 0.6 s: `guardArrive` 0 to his side, 18 of the 20 not passed; on his place and still, to his side, 12 of 21; at 1, 2 and 3 m/s, 15 of 21 each; man speeding up at 10, to his side, 10 of 19. The tables do not say so. The low numbers "to his side" in the lower part of table 6 are mostly this. `work/09-checker/out/redo.txt` has it for every line.
- **The count misses a guard who is wide.** In the researcher's rows for table 2, one second after the catch, Red 1's own guard is ahead of the man but more than 1 m to the side in 13 of 22 (away) and 14 of 26 (to his side), and behind in 8 and 12. The bot is behind in 27 of 28 and 26 of 26. So the bot is beaten worse, but the other is beaten too. The data notes this only for the top of the key.
- **Few starts.** Rounded to 0.1 m there are 12 different starts among the 24 catches. The data says so itself. The men there ran at about 4.3 m/s with the guard about 2.9 m off; mine vary more, and that is where the numbers part.
- Table 5's own-guarding line "away" is from other seeds than the rest of the column. It is marked.
- Table 7 has no script saved. Made again from the raw rows, with more variants in it than the researcher took: away 19, 14, 60, 100 and 96%, to his side 16, 10, 71, 86 and 0%. The same shape.
- The printed tables 3 to 6 and 8 match the raw rows. The patches do what their names say.
- The step-by-step table in part 3 matches the raw trace at the nine moments I read.

## 5. Table by table
| table | verdict |
|---|---|
| 1, the check unchanged | holds up: I ran it again and got every number the same (`out/check-unchanged.txt`) |
| 2, how the spells end | holds up with a warning: "open" is not a fair measure between the two guards |
| 3, other catches | holds up with a warning: the same count, 3 to 16 catches a line |
| 4, a slower man | not rebuilt; matches its raw rows |
| Part 3, one drive step by step | holds up, for the one catch it is |
| 5, "brakes 3 and no reach" | holds up for this script's way of driving; does not hold up for a man who ignores the guard |
| 5, "brakes 3" alone | does not hold up on other starts |
| 5, no reach alone is worth nothing | holds up with a warning: small gain on my starts (47 against 61 of 70 to his side) |
| 5, plants worth nothing; free body | holds up |
| 5, reaction time | holds up with a warning: helps, but many spells end at once |
| 5, the switches | does not hold up as sizes |
| 6, speed taken away at 0.455 s | holds up, the firmest line in the file |
| 6, on his place at 1 to 3 m/s | away: with a warning; to his side: does not hold up as good guarding, 15 of 21 are balls lost at once |
| 7, outward speed and how often he is passed | holds up with a warning: mixed variants, as it says |
| 8, new seeds | holds up for the check's rule, with the warnings above |
| Real defenders | holds up: see below |

**Sources.** Leidersdorf I read in full; Fujii and Harper came to me as an automatic reading of the page itself, asked for exact quotes. [Fujii 2015](https://doi.org/10.1371/journal.pone.0128571): 35 guarded, 36 past, 68.0% and 39.1%, p = 0.067, area 2.4 by 3.6 m, 10 university players; the page I got did not show the counts 17 of 25 and 18 of 46, though they fit the percentages. [Harper 2022](https://doi.org/10.1007/s40279-022-01693-0): -4.44 and -8.48 m/s², 1.50 s, 6.86 m. [Leidersdorf 2022](https://doi.org/10.3390/sports10110186), its full text from PubMed: 2.67 and 2.87 s over 10 m with one turn. None of them is a close-out, as the data says, so none tells how often the man should get by after a catch.

## 6. Not checked
- 5v5, fouls on, other bodies, other guards than Red 1, a real person on the pad.
- Table 4 and a man slowed as a body is (I ran only "speeds up at 10", 10 and 25 of 36).
- What any of the changes costs elsewhere.
- In `stage.js` the variant `own_brakes3` is only own guarding run again, a repeat to see that a rerun gives the same rows. It does.

## 7. To run it again
In `work/09-checker/`: `GAME=<main at 9e3b863> DRIVE=check sh all.sh <name> 101 140`, or `ANG=52` or `ANG=40` in place of `DRIVE=check`; then `python3 tab2.py out/<name>.jsonl`. The raw rows are packed (`gunzip` first). `redo.py` and `trace_look.py` read the researcher's rows.

## 8. Against the conclusion
Written after everything above was pushed. I changed nothing above.
| what the conclusion says | does the data support it? |
|---|---|
| The main cause: he still runs out at the man when he first sees him go | **Yes.** Also on my starts, and it is only the speed toward the man that counts. "Both at once, not there yet and still at speed" (its part 5) is the right wording; line 1 alone is too short |
| He plans his run to stop only just at his place, which fails for a man who goes | **Yes for the mechanism.** Planning for softer brakes alone does not cure it on my starts (68 of 70 away) |
| Reaching for the ball is a second cause that shows only when he comes slower | **Yes.** On my starts it also counts a little by itself |
| Fixing only his eyes or his plants does not cure it | **Plants: yes. Eyes: yes** for the size, but part of what no reaction time "saves" is balls lost at once off a body |
| With both causes gone he is passed 1 to 3 times in 23 to 27, so a cure can easily go too far | **No.** That is so only for a man who drives by the check's rule. A man who picks his line and ignores the guard still gets by 15 to 29 of 36. And of those who got to 2.5 m by the check's rule, 25 of 69 and 36 of 48 had the guard wide of their way |
| The count is fair about the bot | **Yes for the bot, no for comparing him with Red 1's own guarding,** who is beaten wide and not counted. The conclusion does not say this |
| Red 1's own guarding is passed less, most likely because he is slower at that moment | **Not shown,** and it says so itself. Much of the "less" comes from the count. With a man who ignores the guard there is no clear gap |
| The two part in the first step after the catch: the bot adds the old run to his aim, the other plants | **Yes for the one catch followed.** It is worth little by itself (no guess ahead: no gain on my starts) |
| Why the switches looked odd: without `freshEyes` a wrong step holds him back, an accident | **A guess.** No table shows it, and it should be marked so. The switches came out otherwise on my starts |
| Without `guardArrive` he flies past, which closes his own side | **Partly.** The low number there is 18 of 20 balls lost off a body in 0.6 s, not a closed side |
| The man stops and starts harder than a body can, so a person's number is probably lower | **Yes as a guess.** The body numbers are in the data; nobody played it |
| Real defenders are passed in about half; today 9 in 10 on the first kind and 1 in 10 on the second | **The half: yes, for a man already dribbling in a narrow lane, not after a catch. The 1 in 10: weak,** because to his side more than half of those not passed (12 of 21) are balls lost at once. Its "half to two thirds" and "3 in 10" are marked as guesses |

**In short:** the cause stands. What does not stand is how good the guard looks once it is taken away, and how much better Red 1's own guarding looks than the bot's. Both rest on one way of driving and on a count that misses a guard who is wide.
