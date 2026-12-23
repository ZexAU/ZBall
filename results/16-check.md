# 16 check: does the data on calculated parts in a set 180 hold up?

For CJ, in five lines:
1. The main numbers hold up. From the raw recordings, with my own code, I get the same leg reach (mostly within 3 cm, 6 at worst) and the same distances.
2. One big number does not hold up: "the game's own stopping law leaves the leg 1.6 to 1.9 m short". That test started the game's plant when the foot leaves the floor. Started when the foot lands, the body is at most 17 cm off and the leg is never too short.
3. A part called free that is not, as written: hips up to 15 cm lower. Eased in as fast as the test did (0.1 s), the floor would have to push with over 4 times his weight. Eased in over 0.35 s it is fine. Turned shoulders have the same problem.
4. A part called not free that partly is: the body's place. Moved together with the push foot's landing spot, 10 cm on or short costs the leg nothing. The two are one choice, made before the foot lands.
5. "About 0.2 m from landing to the furthest point at any speed" holds for running speed, but it does change with the speed he still has at the landing: about 11 cm for each m/s.

Written by the checker, 23 December 2026. Everything down to "Against the conclusion" was written from `16-data.md` and its scripts, before `16-conclusion.md` was opened.

## 1. What I did

- Raw ACCAD marker files (Male2 C16 = M2, Male1 C17 = M1), fresh downloads, my own file reader and body (`c3d.py`, `body.py`). No game or sandbox code, and not the sandbox's man: the recorded person scaled by 1.10 and 1.12. Hip joints by a rule from hip width; knees and ankles are the outer markers.
- I wrote and ran the four parts, the hips' and shoulders' easing test and the game's law before reading the researcher's scripts. The start-of-the-plant test, the rate test and the football script came after.
- Four parts of my choice: **body's place, hips' height, push foot's spot, shoulders' turning**. Then lean, free arm and head more quickly.
- Football: trials 7, 8, 9 of all 11 players, from the hip and ankle markers (`fb.py`).
- Game: `main` at 31c41b1. `movereal.js`, `tuning.js`, `player.js` and `bot.js` are the same there as at the researcher's db9e223. Sandbox: 2e70826.
- I did not rebuild CMU 143_42.

## 2. Verdict, table by table

| Part of 16-data.md | Verdict | Why |
|---|---|---|
| 2, one part at a time | **Holds up with a warning** | Leg reach rebuilt (section 3). Warnings in sections 4 to 6 |
| ... its row "the game's own plant law" | **Does not hold up** | Section 4 |
| 2, several parts at once | **Holds up with a warning** | Script read, not rebuilt. It contains the 0.1 s easing of section 5 |
| 2, differences left at a mark | **Holds up with a warning** | Script read, not rebuilt. Leg numbers only, as the researcher says |
| 3, the ball | **Holds up with a warning** | Script and output read; I worked out the 0.46 s bounce again by hand. Left out of the table: with a held ball the hand moves at 7.2 to 7.3 m/s, with a guard's hands up at 9.3 to 10.7 m/s (`ball-M1.txt`, `ball-M2.txt`), because the hands are put there in about 0.13 s |
| 4, where he is in the move | **Holds up** | Section 3. The distance from 0% hangs on how "the foot leaves" is timed: my 0% is about 0.05 s later in M2, and that alone makes 0.59 m out of 0.70 |
| 4, how far the 180 carries | **Holds up** | Game rows rebuilt to within 4 cm. Sandbox rows: his script gives the same output again |
| 4, real men | **Holds up with a warning** | Section 7 |
| 4, three ways to lead | **Holds up with a warning** | The "1.75 to 1.9 m short" under B falls with section 4, and "feet: as recorded" under A and C is true only where nothing blocks him |
| 5, time | **Holds up with a warning** | Section 8 |
| 5, height | **Holds up** as arithmetic | It is scaling; no taller or shorter man was looked at |
| 5, longer or shorter way | **Holds up** | Script read; my test of body and foot together agrees |
| 6, how others do it | **Holds up** for the three I opened | Section 9 |
| 7, what the move carries | **Holds up with a warning** | Two lines should change: hips' height, and the body's place |

## 3. The numbers I rebuilt

Leg too short, cm. Researcher / mine (`rebuild.txt`).

| Change | M2 | M1 |
|---|---|---|
| Body 3 cm short, feet stay | 0 / 1.7 | 1.1 / 1.9 |
| Body 10 cm short | 2.0 / 6.1 | 3.7 / 6.7 |
| Body 25 cm short | 12 / 16 | 12 / 18 |
| Body 3, 10, 25 cm on | 0 / 0 | 0 / 0 |
| Hips 3 cm higher | 2.4 / 2.3 | 2.5 / 2.3 |
| Hips 8 cm higher | 7.1 / 6.2 | 6.7 / 6.3 |
| Hips 3, 8, 15 cm lower | 0 / 0 | 0 / 0 |
| Push foot 3 cm further out | 0 / 1.7 | 1.7 / 1.9 |
| Push foot 10 cm further out | 2.1 / 6.1 | 6.0 / 6.7 |
| Push foot 25 cm further out | 12 / 16 | 16 / 18 |
| Push foot 10 cm to the side | 0 / 3.0 | 0.3 / 0.8 |
| Push foot 25 cm to the side | 3.3 / 9.2 | 2.6 / 3.9 |

- Mine are higher, most of all in M2. My leg has less spare length in M2 (I count from what the recorded leg reaches, he counts from a straight leg of the man). So **"10 cm short" costs 2 to 7 cm, not 2 to 4**, and "10 cm to the side" is not surely free.
- **Balance** gives the same picture where it matters: body 25 cm on 17.5 / 10.3 cm, push foot 25 cm nearer 20 / 9.5 cm, as recorded 0.7 / 0.9. My numbers for M1 are mostly half of his. Middling changes in M1 do not come out in the same order. So the warning "trust the ranking" should be stronger: only the large changes can be trusted.

Distances on the 1.90 m man:

| | Researcher | Mine |
|---|---|---|
| Body's middle, 0% to furthest, M2 / M1 | 0.70 / 1.00 m | 0.59 / 1.00 m |
| Landing to furthest, own size, M2 / M1 | 0.13 / 0.19 m | 0.13 / 0.21 m |
| Speed at 0%, M2 / M1 | 1.87 / 2.87 m/s | 1.86 / 2.80 m/s |
| Hips at the lowest shown mark, M2 / M1 | 78 / 83 cm | 80 / 83 cm |
| Game, rating 75, at 3, 4.5, 7 m/s | 0.64, 1.58, 3.99 m | 0.61, 1.57, 3.95 m |
| Game, rating 25 | 1.05, 2.61, 6.58 m | 1.06, 2.61, 6.59 m |
| Game, rating 99 | 0.52, 1.15, 3.00 m | 0.52, 1.15, 3.01 m |
| Sandbox, spread by the stride | 1.0, 0.9, 2.8 m | his script again: the same |

The spread comes almost wholly from the moment of the stride: in one set of 24 moments alone it is already 0.97, 0.86 and 2.71 m.

## 4. Does not hold up: "the game's law leaves the leg 1.6 to 1.9 m short"

`parts.py`, `gamepath`, starts the game's plant at 0%, when the foot **leaves** the floor. In the game the plant is the time the foot is **on** the floor (`src/movereal.js`, `realPlantDown`). So the game's man was done with his plant when the recorded foot had been down for only 0.08 to 0.15 s, and then ran away at full speed for the rest of the test. Most of the 1.6 to 1.9 m is that run.

I put the same law on the same feet twice (`align.py`):

| The game's plant starts | Body off at 67% | at 90% | at 100% | Leg too short |
|---|---|---|---|---|
| at 0% (as the researcher), M2 / M1 | −42 / −80 cm | −131 / −181 | −160 / −210 | 132 / 176 cm |
| **when the foot lands**, M2 / M1 | +6 / +5 cm | +16 / +14 | +5 / +17 | **0 / 0** |

(Plus = further on than the recorded man, minus = already further back.)

- With the right start the law and the recording differ by 5 to 17 cm. The game's man turns back later and more weakly during the plant: he leaves it at a tenth of his speed, the recorded man at 1.8 to 1.9 m/s.
- **It is still not right.** The balance is off by 18 to 32 cm on average with the run after the plant, 9 to 11 cm without it. He would hang over the foot.
- So the finding changes from "comes apart" to "fits the legs, but the push is wrong". That is a law one could correct, not a wall.
- Not tested: the braking steps before the landing. I took the recording's own place up to there.

## 5. Called free, but not as written: hips' height, and turned shoulders

The researcher's balance number looks only from landing to lift, and only at how far, not at how hard. Every change (but not the body's place, see section 6) comes in over 12% of the move, about 0.1 s.

| Hips lower by | Eased in over | Hardest push up from the floor, M2 / M1 |
|---|---|---|
| as recorded | | 1.6 / 1.8 of his weight |
| 8 cm | 0.10 s | 3.0 / 3.0 |
| 15 cm | 0.10 s | **4.3 / 4.3** |
| 15 cm | 0.35 s (gone in by the landing) | 1.6 / 1.6 |

Shoulders: the twist the feet must give, for a 90 kg man. **My body is rough here; trust the jump, not the number.**

| Shoulders | Eased in 0.1 s, M2 / M1 | Eased in 0.35 s |
|---|---|---|
| as recorded | 51 / 120 Nm | |
| 10° on | 164 / 239 | 43 / 107 |
| 25° on | 336 / 416 | 58 / 93 |
| 25° behind | 303 / 291 | 96 / 154 |

- So the table needs a second column: not only how far, but **how fast** a part may be changed. For hips and shoulders: spread it over about 0.35 s, in practice from 0% to the landing.
- **Free arm:** fine for legs and balance, as he says. Put at the side in 0.1 s, though, the hand moves at 7 to 8 m/s against the hips, where the recorded one does 2.3 to 2.6. "Within the arm's own speed" is the right limit, and his own test broke it.

## 6. Other weak spots in the scripts

- **The body's place was eased in over 67% of the move, not 12%.** The text says every change is faded in over the first 12%. This does not spoil the numbers (mine used 12% and also 40%), but the parts were not treated alike, so the order between body's place and the rest is less sure than it looks.
- **The head test could not fail.** Only the nose point is turned, and it carries no weight in the sum, so slide, leg and balance are bound to come out unchanged. I turned the whole head about the neck by 50°: balance 0.9 / 0.9 against 0.7 / 0.9. The answer is right, the test was not one.
- **The zeros for lean, shoulders, arm and head** in the slide, leg and knee columns are also bound to be zero: those tests do not touch the hips or the legs. Only the balance number says anything there.

### Called not free, but partly free: the body's place
Body and the push foot's landing spot moved **together**, the inside foot left as recorded, eased in by the landing (`breakit.txt`):

| Moved by | Leg too short, M2 / M1 | Balance, M2 / M1 | Body alone: leg | Body alone: balance |
|---|---|---|---|---|
| as recorded | 0 / 0 | 0.7 / 0.9 | | |
| 10 cm on | 0 / 0 | 2.0 / 1.3 | 0 / 0 | 8.0 / 1.2 |
| 10 cm short | 0 / 0 | 1.4 / 0.7 | 6.1 / 6.7 | 0.7 / 2.7 |
| 25 cm on | 0 / 0 | 5.5 / 2.0 | 0 / 0 | 24 / 8.8 |
| 25 cm short | 0 / 0 | 6.0 / 1.4 | 16 / 18 | 7.9 / 8.4 |

- So up to the landing, where he stops can be chosen within about 10 cm either way, if the foot is aimed with it. After the landing it is fixed. This is tighter proof of what the "longer or shorter way" table hints at.
- **What is really recorded is how he moves against the planted foot.** I replaced the body's path by one smooth curve that has only the right place, speed and push at 0% and at 100%. It left the recording by up to 7 cm (M2) and 20 cm (M1), and balance went to 11 and 5.8 cm. The legs still reached. So a simple curve through the ends is not enough.

## 7. Real men

| | Researcher | Mine |
|---|---|---|
| Half turns found | 32 | the same 32 |
| Landing to furthest, middle | 0.19 to 0.20 m | 0.16 m |
| least to most | 0.05 to 0.29 | 0.03 to 0.26 |
| Grows with top speed | −0.002 m per m/s | +0.005 |
| **Grows with speed at the landing** | not given | **+0.11 m per m/s, scatter 0.03 (they go together at 0.88)** |
| Turning foot down, middle | 0.54 s | 0.47 s |
| Top speed to furthest, middle | 2.0 to 2.3 m | 2.1 m |

- My foot must be slower before I call it down, so I start later. That explains the 3 cm.
- "The same at any speed" is true because these men all brake to 0.4 to 2.3 m/s before the foot lands. A man who lands faster goes further on. A set move therefore needs a fixed **landing speed**, not just a fixed distance.
- The smallest values are doubtful. In five trials his footfall finder leaves only 0.03 to 0.11 s, and in two more 0.15 s, between the turning foot's last two times down. That is one landing cut in two, or a shuffle.

## 8. Playing it faster or slower

Balance outside the feet, cm, same path (`align.txt`):

| Played at | 0.6 | 0.8 | 0.9 | 1.0 | 1.1 | 1.2 | 1.3 |
|---|---|---|---|---|---|---|---|
| M2, researcher / mine | 7.3 / 8.0 | 2.9 / 1.9 | 0.6 / 1.0 | 0.4 / 0.8 | 3.4 / 5.0 | 8.9 / 12 | 16 / 20 |
| M1, researcher / mine | 13 / 11 | 6.8 / 5.6 | 3.4 / 2.5 | 2.8 / 0.8 | 7.9 / 1.1 | 16 / 4.3 | 25 / 11 |

- The shape holds: faster goes wrong sooner than slower. **The edge at 10% does not hold for M1**: in my rebuild M1 at 1.1 is as good as recorded and 1.2 is about as far off as M2 at 1.1.
- It is a limit of the sums, not of the eye. Nobody watched it. And it is a limit for one recording kept in its own path and lean: real men in the football set have the foot down anywhere from 0.21 to 0.68 s by my count.

## 9. Sources I opened

Through a page reader.
- **Holden:** says what the table says. Left out: he goes on to prefer letting the body and the drawn man each move freely and pulling them together gently.
- **Kovar, footskate:** says what the table says.
- **PMC8196559:** 5.40 ± 0.47 m/s, 1.22 ± 0.17 s and the step lengths are right. But "college basketball players" is generous: 40 students who play, 23 of them for fun, under three times a week. The step lengths are for the faster and the slower 13.

## 10. Not checked

The CMU clip, the ball tables with my own code, the sandbox's steered man beyond running the script again, other sources, anything in the game itself or in moving pictures. My limits: outer knee and ankle markers, a hip rule, and point weights.

## 11. How to do it again

In `work/16-checker/`: put the two ACCAD zips in `/tmp/a` (folders `Male1Running-c3d`, `Male2Running-c3d`), run `rebuild.py`, `breakit.py`, `ease.py`, `align.py`, `law.py`. For football `fetch_fb.py` takes only the 33 files it needs, then `fb.py`. The `.txt` files are the output used here.

## Against the conclusion

Written after opening `16-conclusion.md`. Nothing above was changed because of it.

**In short:** the advice (the recording has the body from 0% to 100%, the game before and after, head and arms calculated) is supported. The strongest-sounding reason given for it is not.

### The table, part by part

| Part | Conclusion says | Does the data support it? |
|---|---|---|
| Head | Calculated, all the time | **Yes**, though the test in the data could not have failed. Mine could |
| Free arm | Calculated or recorded, eased in slowly | **Yes.** "Slowly" matters: 0.1 s is too fast |
| Ball arm | Calculated | **Yes** that it must be. Nothing shows how it looks |
| Swinging leg | Path free, landing not | **Yes** by his numbers; I did not rebuild it. In M1 our own path left the leg up to 3.4 cm short |
| Push foot | Spot chosen by 0%, held from 40% | **Yes, and there is more room than it says** if the body is aimed with the foot: 10 cm on is then possible too |
| Inside foot | Recorded | **Yes** in M2, weak in M1, as he says |
| Hips' height | Lower is safe, "Sure" | **Only in part.** Lower is safe for the leg. It is not safe if it comes in 0.1 s |
| Lean | 5°, or 15° toward the way out | **Partly.** Fits the balance number, but middling balance numbers are not firm |
| Trunk's turning | Shoulders 10° | **Yes if eased in over about 0.35 s**; not in 0.1 s |
| Body's place | 3 cm, "Sure" | **Yes against planted feet. No as a flat rule:** up to the landing it can move about 10 cm together with the foot |

### The other answers

| Answer | Supported? |
|---|---|
| "Today's stopping law throws him back while the recorded man still stands on his push foot" | **No.** That comes from starting the plant when the foot leaves the floor. Started at the landing, the game's man is slightly too far on, not back |
| Way B fails: "more than a metre and a half short" | **Not for that reason.** With the right start the leg reaches. What is left against B is the balance, 18 to 32 cm off. A better law that follows the recorded path would be B and C at once |
| "Even 10 cm costs 2 to 4 cm of leg" | **Roughly.** Mine says 6 to 7 cm |
| Way A leaves the distance to the stride | **Yes** for the sandbox's man, 0.9 to 2.8 m |
| Way C is best | **Supported as the safest of the three, not proved.** It rests on braking steps that arrive with the right foot and the right speed, which nobody has tried. He says so himself |
| The stop becomes 0.4 to 0.5 m longer | **Yes as a sum**, with braking at 6 m/s² up to 0% and these two recordings |
| "From the landing on about 20 cm further, however fast he came" | **Yes for running speed**, but only if he lands at about the same speed each time |
| About 10% faster or slower is the limit | **For one of the two recordings.** The other gives more room in my rebuild |
| A quick player needs a quicker recording or quicker braking | **Likely.** Real men do have the foot down for about half as long |
| One bounce between landing and push | **Yes** by time: 0.46 s of 0.53 s |
| "On the push side the ball goes through his own hip or knee" | **For M2, yes. For M1 only if pushed before about 40%**; later it is 0 to 11 cm clear. The inside hand also touches in M1 if pushed at 10 to 20% |
| A low bounce works "from about the landing on" | **For M1. For M2 a little later**, about 53% |
| Held ball and raised hands work on the recorded chest | **For balance in M2.** Weaker in M1 (7.3 and 4.9 against 2.8). Whether it looks right was not tested |
| Scale length by height, time by its root | **Yes as physics**, not looked at |
| "Same seconds for everyone is also harmless" | **A guess.** The tall man must push 13% harder; nobody looked |
| Allowances add up, one shared budget | **Likely.** I did not rebuild it |

### What I would change in the conclusion
1. Take out "more than a metre and a half short" and "throws him back".
2. Add to every row how fast the change may come in, not only how large it may be.
3. Write body and push foot as one choice: aimed together until the landing, fixed after it.
4. Add the speed at the landing to what each set move must carry.
