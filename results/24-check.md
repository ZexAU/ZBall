# 24 check: the new man in a copy of the real game

For CJ, in five lines:
1. The main result holds up. When he leads the body, he is the sandbox's man: my own scripts give the same starts, turns and stops, and body and man are never apart.
2. The page is the build that was measured, file for file. Under the same keys he moves like Trial A2, but he is about half as big on the screen.
3. One real fault is not in the data. When the ball changes hands, the man who lost it stays drawn where he lost it, 3 to 4 m from his real body in the middle case. It does not show in "In the game 1", because he is alone there.
4. Two rows of the map are too kind. A heavy defender who runs into him hardly moves him (0.35 m, against 1.87 m today), and tiredness and dribble moves do not slow him at all.
5. The same seed gives the same game, twice in Node and in the browser. The missing sprint explains most of the lost dunks, not all.

Written by the checker, 23 December 2026 by this machine's clock. Main at e43ad30, the patch and `make-man.py` on a fresh clone. Scripts and output: `work/24-checker/`.

**Order of work.** I read the data file, the patch and the build scripts, steered the page, and rebuilt question 2 with my own code. Only then did I open the researcher's measuring scripts. The later tests (dunks, map, same seed) were written after I had seen some of them. The conclusion was not opened before this file was pushed.

## 1. The page beside Trial A2 (`steer-page.js`, `look-*.jpg`)

The six published files have the same checksums as the ones I built from the patch. I pressed the same keys at the same moments in both pages, in Chromium with software drawing. No real pad and no human hand: I judged from stills and from where he was.

| Same keys | Trial A2 | New man in the game | Today's man |
|---|---|---|---|
| 1.4 s to the right, metres run | 5.04 | 4.60 | 6.15 |
| thrown right back: runs on, m | 1.04 | 0.94 | 1.51 |
| let go: metres still run | 1.19 | 1.16 | 1.59 |
| body to drawn man, most, m | 0 | 0 | 0 |

One run each, so differences of this size between the first two columns say nothing. The spread is in part 2.

What I saw:
- **Thrown right back:** the new man runs on, sinks, puts a foot out and turns through a standing pose, as in Trial A2. Today's man drops lower and swings a leg back.
- **Side to side:** he stays low and moves little, as in Trial A2. Today's man covers much more floor.
- **Size on the screen:** he is about half as tall in the picture as in Trial A2, and wears the game's full body instead of a stick figure. The same movement is harder to see. That is a difference in the pages, not in him.
- I saw no jump, no broken limb and no foot through the floor in the stills.

## 2. Question 2 rebuilt (`ways.js`, `ways.txt`)

My own code and measures: 40 moments a case, any direction, the stick thrown over at once (the researcher used 12 moments, and 0.1 s for the stick). Middle value, and the range it lies in with 95% certainty.

| | Sandbox | 1 he leads | 2 game leads | 3 by the moment | Today (body) |
|---|---|---|---|---|---|
| 1.5 m/s after, s | 0.17 (0.17-0.18) | 0.17 (0.17-0.19) | 0.15 | 0.15 | 0.07 |
| 3.5 m/s after, s | 0.53 (0.51-0.55) | 0.52 (0.51-0.57) | 0.32 | 0.32 | 0.12 |
| right back, 3.5 m/s after, s | 1.31 (1.27-1.35) | 1.30 (1.26-1.35) | 1.12 | 1.23 | 0.82 |
| right back, runs on, m | 1.16 (1.03-1.19) | 1.16 (1.00-1.20) | 1.45 | 1.18 | 1.58 |
| let go: stands after, s | 0.97 (0.78-1.92) | 0.97 (0.73-0.97) | 2.23 | 2.13 | 0.71 |
| joins, side to side 0.8 s, fit mid / 9 in 10 under | 3.60 / 7.37 | 3.58 / 7.19 | 2.96 / 6.58 | 2.91 / 7.11 | – |
| joins, quick stick, fit mid / 9 in 10 under | 2.48 / 5.52 | 2.47 / 5.60 | 2.69 / 5.99 | 2.61 / 6.01 | – |
| body to man, start, cm mid / most | 0 / 0 | 0 / 0 | 41 / 88 | 41 / 88 | – |
| body to man, side 0.45 s, cm mid / most | 0 / 0 | 0 / 0 | 49 / 162 | 13 / 114 | – |
| body to man, quick stick, cm mid / most | 0 / 0 | 0 / 0 | 42 / 250 | 11 / 88 | – |

Fit: lower is better. My metres a throw count two throws together, so I do not set them beside the data's; way 1 and the sandbox agree there too (`ways.txt`).

- **Way 1 is the sandbox's man.** No difference larger than the spread in any row.
- **Ways 2 and 3 change him,** in the direction the data says.
- **The far end is worse than the data's.** I found him 2.5 m from the body in way 2, against its 1.5 m. 2.5 m is where the patch puts him down anew (`manFar`), so that is the limit, not 1.5.
- **Letting go is uneven, in the sandbox too:** he stands after 0.7 to 1 s most times, but about 2 s in a good part of them. The data's table gives only the middle; its raw output has the 2.20.

## 3. Five places on the map

| Place | The data says | What I found | |
|---|---|---|---|
| Change of ball (`players.js` binds the roles; `manDrawn` in the patch) | not in the map | **Broken when only the man on the ball is such a man** (`manTwo` 0). His `act` stays on when he becomes the defender, so his last pose is drawn where he lost the ball. In six games of 3 minutes that was the case 97% of live time, middle 3.2 to 3.7 m from his body, 12.5 m at most. Seen in the browser too: both men drawn inside each other, the defender's ring on the floor elsewhere (`left-behind.jpg`). With `manTwo` 1 he is drawn where he is. The body and the rules are right; only the picture is wrong. | does not hold up |
| `contact.js:41`, `player.js:127` | goes on working, tried | He never parts from his body, true. But the shove is not the same: a 130 kg defender running into him as he stands moves him 0.35 m in 2 s, today's man 1.87 m. With 80 kg: 0.27 against 0.62 m. Middle of nine lines of approach (`shove.js`). When he runs at the defender there is little difference. | holds with a warning: belongs under "needs a small change" |
| `player.js:68`, tiredness | does not slow him, read only | Tried, and true. Bar held empty with R2: today 7.00 falls to 5.25 m/s; he stays at 4.97. The researcher's own try (`breaks.txt`, "tired out") shows 7.00 for today's man, so the bar was not empty there and it proves nothing. The data rightly marks this "read". | holds up |
| `player.js:79`, dribble moves and the reach | does not slow him, read only | Tried: with every speed the game asks for cut to 0.4, today's man does 1.80 m/s, he does 4.97. | holds up |
| The dunk, `finishing.js:133` | needs closing speed | Same counts: 35 dunks begun today, 5 with him (seeds 1 to 6). With today's man held to 5.05 m/s on R2: 11. So the sprint explains about 24 of the 30 lost dunks. The other 6 may be chance or something else. | holds with a warning: "because he does not sprint" is most of it |

Not tried by me: the pivot foot (only four cases came up), the lob, the throw-in limits, the guest, the helpers.

## 4. The same seed twice (`twice.js`, seeds 31 and 32, 60 s each)

- **Node twice:** every number the same, bots and alone.
- **Node against Chromium:** the same pieces picked (250 to 410 a run), the same points. Places of the two bodies and the ball: the same in three runs, one number of 64,800 apart by 2e-16 m in the fourth.
- **A warning:** his joints, speeds and facings do differ in the last digits, up to 1.4e-12 here. The data's headline figure is for places only. It is far too small to see, but his choice of piece reads those numbers, so one choice could tip in a long game. Nobody has run longer than a minute.

## 5. Table by table

| Table | Verdict |
|---|---|
| 1. The three ways | **Holds up.** Line 2 of its summary mixes ways: 26 cm is way 3's figure; way 2 alone is 33 to 54 cm, or 10 to 28 when held tight. |
| 2. The map | **Holds up with a warning.** Contact is too kindly placed, and the change of ball is missing. Its numbers in "breaks" came out the same when I ran the script again. |
| 3. With the ball | **Holds up with a warning.** Finishes the same in my own count, and the bots read the body, not the picture, so the fault in part 3 does not touch the numbers. Six games are few: shots, points and balls lost swing widely between pairs of seeds. The differences in points are not a finding. The hand-over distances come from one game of 90 s, some rows from 1 to 9 cases. |
| 4. A second man | **Touching: holds up** as measured (same output again), but each case is one run, and none tries weight. **Bots: holds up with a warning,** two games a cell; the last column's 65 and 32 degrees show how little one game says. |
| 5. Other bodies | **Holds up with a warning.** The table matches its raw output; I did not rebuild it. Five moments a case and a wide spread, so 0.60, 0.63 and 0.67 s for the three heights are not shown to differ. The tempo rows are far enough apart to stand. |
| 6. Cost | **Holds up.** Node here, with other programs just finished: 202 ms a second of game for ten, worst step 17 ms, unpacking 0.68 s, against its 145, 14.8 and 0.56. The download is right: 2.46 MB packed for the recordings. I did not time the browser. The worst step in Node is longer than a step of the game (8.3 ms). |

Also checked: with the patch in and `manIn` 0, `node tools/regression.js --node` says "same as baseline: behaviour unchanged".

## Not checked

A real pad and whether it feels right, other browsers, a phone, a real guest online, full court, 2v2 and 5v5.

**Seen by accident:** the names of the other result files, and three commit titles on lab. No findings in them.

# Against the conclusion

Written after the part above was pushed. The data as checked supports this much of `24-conclusion.md`.

| Its answer | Supported? |
|---|---|
| Let him lead (parts 1 and 7) | **Yes.** My own numbers say the same, and it is the only way that keeps the sandbox's man. How he feels on a real pad is still open, as it says. |
| By the moment: "the start is still today's" | **Yes** for the body. |
| "Nothing has to be torn out", one place to change | **Mostly.** One thing must be added: something that ends the man when his role changes. Without it a game with him on the ball only draws the defender in the wrong place. Contact needs work too. Neither is in its list of broken things. |
| Whole bot games play through | **Yes for the rules and the score.** To look at, not with him on one side only. |
| No sprint, so dunks nearly vanish | **Mostly.** The sprint explains about 24 of the 30 lost dunks. |
| Shots, layups, dunks and L2 left to the game: "in the stills it looks believable" | **Partly.** There are stills for a dribble, a jump shot, a layup and a dunk, none of L2. The dunk's are with both men of his kind. |
| The feet at the hand-over are the first thing to mend | **Yes, on thin numbers:** one game of 90 s. The half metre is how far apart the two poses are; the blend spreads it out, and a low foot then moves about 4 cm a picture. The two cures are marked untried, rightly. |
| He loses the ball about twice as often against today's defender, and not when both are his kind | **The numbers say so** (81 against 43 in six games; 21 in four). Too few games to build on, as it says itself. |
| The bots' list (part 4) | Points 1, 3 and 4 are measured, 3 and 4 on two games a cell. Points 2, 5 and 6 come from reading the code. |
| Two of him touching "is safe for the bodies" | **Yes.** To be added: a heavy man hardly moves him when he stands. |
| All three heights now; tempo for quickness | **Yes as a trial.** The heights are not shown to differ from each other. The settings for 40 and 99 are marked as a guess. |
| Same inputs, same game | **Yes** for a minute at a time. "The fifteenth place" is right for places. In his joints, speeds and facings I found differences up to the twelfth. It makes the rounding it proposes more worth doing, not less. |
| Ten men: no worry in the browser | **Its own numbers say so,** on this machine. I did not time the browser, and nobody has tried a phone. |
| The order of steps | **Reasonable, and nothing in the data speaks against it.** It is a judgement, not a result. Three things to put into it: before or in step 2, dribble moves must slow him, since today they do not; before step 4, the change of ball and the shove; and tiredness belongs in the "off" column until it reaches him. |

**In short:** the main choice stands. What is missing is the change of ball, the shove, and that dribble moves and tiredness do not reach him. The data did list the last two; the conclusion leaves them out.
