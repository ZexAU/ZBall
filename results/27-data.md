# 27 data: a sprint for the new man, tried two ways

For CJ, in five lines:
1. The page "The sprint" is in your folder Play now: three men behind K, L and M. Hold R2 (or Shift) to sprint, pick a top speed of 6, 7 or 8 m/s, with the ball or without.
2. Measured on people: from 5 to 7 m/s the stride gets longer, above 7 it mostly gets quicker. At 7 m/s a man of 1.90 m takes about 3.3 steps a second of 2.1 m, each foot down 0.155 s.
3. Both ways hold those strides to within 2% from 5 to 11 m/s, and a planted foot moves 0.7 cm at most in a steady run. From the stick to 95% of 7 m/s takes 1.9 s and 9 m.
4. With the ball on a straight line, 0 of 108 flights needed help at 6, 7 and 8 m/s. With the stick thrown about, 11 to 13% did; as he is now, 2%.
5. No measurement was found of how far ahead or how often a fast dribble bounces, nor of how far the arms swing at each speed. Nobody has steered the page by hand yet.

Written by the researcher, 24 December 2026. No interpretation here; that is in 27-conclusion.md, with the letter key.

## What was studied

- Game code: `motion-oneshot` at 13f2531, only `tools/motion-oneshot/` and the header and code of `tools/mocap/real.js`. Its pool, arms, man and ball files are the same, byte for byte, as at 88ad46a, which `trial-a5.json` names as Trial A5. Nothing there was changed.
- Read in lab: results 04, 11, 13, 20 and 23 with their checks, and the scripts of 04, 13, 20 and 23 in `work/`. Seen by accident: a few commit titles on lab, and CJ's remarks quoted inside the code's list of clips.
- Recordings: ACCAD, Male 1 and Female 1, "Running" (CC BY 3.0). No new search for recordings was made.
- Everything is in `work/27-researcher/`; `README.md` there says which script made which table. The tables are in `out/`.
- The page: https://claude.ai/artifact/9zjYMpFs8c4C3LgGDQhNMW (private).

## 1. What a sprint is, out of published measurements

How these were read: as an automatic summary of the paper's full text, not the text itself, unless it says otherwise. Look a number up before building on it. Titles and authors were checked on PubMed.

**Strides.** [Dorn, Schache and Pandy 2012](https://doi.org/10.1242/jeb.064527), 9 runners of 1.76 m. (Its published correction is about the units on one axis of figure 2B.)

| Speed, m/s | Stride (two steps), m | Strides a second | Foot on the ground, s |
|---|---|---|---|
| 3.49 | 2.62 | 1.31 | 0.243 |
| 5.17 | 3.42 | 1.47 | 0.188 |
| 6.96 | 3.99 | 1.75 | 0.145 |
| 8.99 | 4.10 | 2.18 | 0.118 |

Brought to a man of 1.90 m and to round speeds (lengths times 1.08, speeds and times by its root; the bringing over is mine):

| Speed, m/s | Stride, m | Stride, s | Steps a second | Foot on the ground, s |
|---|---|---|---|---|
| 5 | 3.54 | 0.707 | 2.8 | 0.205 |
| 6 | 3.94 | 0.657 | 3.0 | 0.178 |
| 7 | 4.26 | 0.608 | 3.3 | 0.155 |
| 8 | 4.39 | 0.549 | 3.6 | 0.139 |

Two others beside it: [Hamner and Delp 2013](https://doi.org/10.1016/j.jbiomech.2012.11.024), 10 men at 5.0 m/s: 3.00 m, 1.62 a second, 0.236 s. [Clark, Meng and Stearne 2020](https://doi.org/10.1242/bio.053546), 40 people: 0.204 s on the ground and 3.0 steps a second at 4.8 m/s, 0.144 s and 3.7 at 6.9, 0.122 s and 4.2 at 8.2.

**The rest of the body.**

| What | Numbers | Source |
|---|---|---|
| Knee lift: thigh before the vertical | 45° at 5 m/s, 51° at 6, 57° at 7, 62° at 8 | the line in Clark 2020 (0.102 × speed + 0.273 rad) |
| Thigh behind the vertical | 27° at 5, 29° at 7, 30° at 8 | the same (0.020 × speed + 0.367 rad) |
| The same at top speed, players of team sports at 8.2, 8.8 and 9.3 m/s | front 63 to 65°, behind 34 to 36° | [Clark and others 2025](https://doi.org/10.3389/fspor.2025.1535798) |
| Most bend of the knee in the air | about 90° running, 105° sprinting, up to 130° in trained sprinters | Novacheck 1998, a review ([copy](https://core.ac.uk/download/357229176.pdf)) |
| Part of the stride with the foot down | walk 62%, run 31%, sprint 22% | Mann and Hagy 1980 ([PubMed](https://pubmed.ncbi.nlm.nih.gov/7416353/), abstract) |
| Lean of the trunk, 33 athletes | 33 to 34° on the second step, about 10° at top speed; the table was hard to read | [Osterwald and others 2021](https://doi.org/10.3390/sports9100137) |
| Arms, first step of a sprint | upper arm 64° forward, 69° back | [Ito and others](http://www.ritsumei.ac.jp/~isaka/ronbun/ito.pdf) |
| Arms at 5, 6, 7, 8 m/s | not found | |

**How soon he gets there.**

| What | Numbers | Source |
|---|---|---|
| 11 professional players (5 against 5), 10 m sprint | top 6.34 m/s; 3.35 m/s² on average, 7.7 at most | [Cabarkapa and others 2024](https://doi.org/10.3389/fspor.2024.1394739) |
| Grown players, from a stand | 5 m in 1.04 s, 10 m in 1.77 s, 20 m in 3.10 s | one study in the review by [Morrison and others 2022](https://doi.org/10.1007/s40279-021-01626-3), table 7 |
| 12 trained sprinters | 6.5 m/s after 4.7 m, 8.3 after 11 m, 9.2 after 18 m, 10.0 after 43 m | [Nagahara and others 2017](https://doi.org/10.1242/bio.024281) |
| Out of a turn | no speeds found, only times over a whole test | |

**How he slows.**

| What | Numbers | Source |
|---|---|---|
| 27 players of team sports, from 7.4 to 7.8 m/s | 4.2 to 5.0 m/s² on average | [Harper and others 2020](https://doi.org/10.3390/sports8060076) |
| The professional players above, after 10 m | 1.46 s to a stop (5 against 5), 1.68 s (3 against 3) | Cabarkapa 2024 |
| Room to stop | 2.9 m after a sprint of 5 m, 7.9 m after 20 m | studies in the review by [Harper and others 2022](https://doi.org/10.1007/s40279-022-01693-0), table 3 |

**With the ball.**

| What | Numbers | Source |
|---|---|---|
| Boys of 8 to 10, 20 m | 4.11 s without, 4.83 s with it | [Conte and others 2020](https://doi.org/10.5114/biolsport.2020.95637) |
| Players of 16 to 18, 20 m | 7 to 10% slower with it | a conference paper, Konstanz archive no. 3493 |
| Grown players | about 5% slower | the introduction of a paper on [PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC11757884/); only a snippet read |
| How far in front | "several feet ahead of you", at least waist high: a coach's words, not a measurement | [Coach's Clipboard](https://www.coachesclipboard.net/Dribbling.html) |
| How often it bounces at 5 to 8 m/s | not found. One study of just this (Shafizadeh, Sheffield Hallam) refused to open | |
| The recorded player of topic 23, 4.46 m/s | caught 0.72 m and let go 0.69 m up; 0.67 s on the ball at a time | 23-data.md |

## 2. The two ways

Both are one more piece in A5's pool that is **written while he runs**: 2.2 s of strides for the speed he has and the one he is to have, written again whenever the stick or R2 changes. How A5 goes into and out of a piece, holds a foot to the floor and handles the ball stays as it is.

- **Way (a), stretched.** ACCAD Male 1's run (take C3, 5.45 m/s), from 5.2 to 6.2 m/s faded over to the legs of his faster run (C22, 6.07 m/s, a box in his arms). Stretched in time and length to the table above; thighs higher, arms swung 1.35 times as wide, more lean.
- **Way (b), worked out.** Thigh, knee and sole follow curves drawn through the numbers above. Trunk and arms are the recorded ones of C3.
- Both: the foot is pinned while it is down, and the leg reaches for it. The hips rise and fall as a body does that flies freely between pushes. He leans up to 34° more as he speeds up, and into a bend.
- Both go in from 3.7 m/s and hand back to the recordings at 4.5 (5.0 if only R2 is let go).
- Mine, not measured: the way of speeding up (4 m/s² at most, fading as he nears his top), braking (6 m/s²), the width of the arms, how far ahead the ball goes, and that he slows before a turn of more than 52°.
- With the ball the page takes 5% off the top speed.

## 3. Measured on the drawn man

120 pictures a second. "Still" is the time in which the ball of the foot moves slower than 0.5 m/s; it is a little shorter than the time on the ground. "Leap" is the hardest change of any joint's speed from one picture to the next.

**Steady on a straight line** (`out/steady.txt`; published numbers in brackets)

| Way, m/s | Stride s | Stride m | Still, s (on the ground) | Foot slides, most, cm | Thigh up | Thigh back | Knee | Hips, cm | Leap, 99 in 100 |
|---|---|---|---|---|---|---|---|---|---|
| a 5 | 0.708 (0.707) | 3.54 (3.54) | 0.192 (0.205) | 0.3 | 50° (45) | 30° (27) | 115° | 91 to 100 | 4.2 |
| a 6 | 0.658 (0.657) | 3.95 (3.94) | 0.158 (0.178) | 0.3 | 55° (51) | 32° (28) | 110° | 91 to 99 | 5.0 |
| a 7 | 0.617 (0.608) | 4.32 (4.26) | 0.142 (0.155) | 0.4 | 63° (57) | 35° (29) | 109° | 91 to 99 | 5.6 |
| a 8 | 0.550 (0.549) | 4.40 (4.39) | 0.108 (0.139) | 0.4 | 68° (62) | 38° (30) | 113° | 88 to 98 | 5.6 |
| a 10 | 0.450 (0.443) | 4.50 (4.43) | 0.092 (0.123) | 0.4 | 78° | 42° | 114° | 87 to 97 | 6.2 |
| b 5 | 0.708 | 3.54 | 0.192 | 0.2 | 44° | 34° | 100° | 91 to 100 | 3.9 |
| b 6 | 0.658 | 3.95 | 0.158 | 0.3 | 51° | 36° | 106° | 91 to 99 | 4.7 |
| b 7 | 0.608 | 4.26 | 0.142 | 0.4 | 60° | 40° | 112° | 89 to 99 | 5.2 |
| b 8 | 0.550 | 4.40 | 0.125 | 0.3 | 67° | 42° | 116° | 88 to 98 | 6.6 |
| b 10 | 0.442 | 4.42 | 0.100 | 0.7 | 77° | 47° | 117° | 85 to 97 | 8.0 |

The times are counted in pictures of 0.008 s, so the third figure is loose.

**The same ruler on the real recordings and on A5** (`out/real.txt`)

| Who | m/s | Stride s | Stride m | Still, s | Thigh up, back | Knee | Hips, cm | Leap |
|---|---|---|---|---|---|---|---|---|
| Male 1, run | 5.45 | 0.658 | 3.62 | 0.125 | 59°, 41° | 132° | 92 to 104 | 15.8 |
| Male 1, run with a box | 6.07 | 0.532 (fitted) | 3.23 | 0.083 | 56°, 32° | 119° | 91 to 103 | 11.0 |
| Female 1, run | 5.22 | 0.722 (fitted) | 3.77 | 0.117 | 62°, 51° | 133° | 87 to 103 | 10.8 |
| A5 as he is | 4.26 | 0.700 | 3.02 | 0.167 | 45°, 33° | 114° | 93 to 104 | 3.0 |

- The recordings are one stride or a little more each, not smoothed; that is part of their large leaps. Their speeds are for the 1.90 m body.
- For the question "a film played too fast": A5's own stride of 3.02 m, only played faster, would make 4.6 steps a second at 7 m/s. The longer recorded one (3.62 m) would make 3.9. Measured on people: 3.3.
- Side by side at the same moments of the stride: `out/same-phases.png` (real, A5, a and b). The starts, stops and turns: `out/joins.png`.

**Into it and out of it, without the ball** (`out/join-a.txt`, `join-b.txt`; both ways give nearly the same)

| | top 6 | top 7 | top 8 | A5, no sprint |
|---|---|---|---|---|
| From a stand: sprint begins after | 0.47 s at 3.7 m/s | the same | the same | |
| Speed 1, 1.5, 2 s after the stick | 4.7, 5.5, 5.9 | 5.1, 6.1, 6.7 | 5.3, 6.7, 7.5 | 4.2, 4.7, 4.5 |
| 95% of top after | 1.7 s, 7 m | 1.9 s, 9 m | 2.1 s, 11 m | |
| R2 pressed while he jogs: 95% after | 0.8 s | 1.2 s | 1.4 s | |
| Stick let go: under 0.5 m/s after | 1.2 to 1.3 s, 4 m | 1.3 to 1.7 s, 5.2 to 5.8 m | 1.5 to 1.8 s, 6.5 to 7.1 m | 0.6 to 0.8 s, 1.2 m |
| Turn of 45°: slowest, on the new way after | 6.0 m/s, 0.4 s | 7.0, 0.5 s | 8.0, 0.6 to 0.8 s | 4.1, 0.3 s |
| Turn of 90° | 3.0 to 3.9, 1.0 to 1.1 s | 3.3 to 3.6, 1.2 to 1.6 s | 2.8 to 3.5, 1.4 to 1.6 s | 3.0, 0.7 s |
| Turned right round | 0, 1.4 s | 0, 1.5 s | 0, 1.7 s | 0.1, 0.8 s |
| A bend of 50° a second, held | stays in it | stays in it | leaves it after 4.4 s | |

- Feet in all these runs: 1.5 cm at most while planted, 0.9 cm within 0.3 s of a join. Joints: leaps up to 13 in both ways, against 5.4 for A5. The largest of way (a) sit at the hand-over while braking, that of way (b) is one ankle, 0.1 s after the stick is let go at 7 m/s.

**A stick thrown about** (`out/wild.txt`): 240 s for each, a new way every 0.4 to 2 s, R2 on and off, a hand change every 0.6 to 3 s. He sprints 43 to 50% of the time, with 132 to 156 joins.

| | Leap, 99 in 100 | Pictures with a leap over 9 (of 28,800) | Foot slides: 95 in 100, most | Ball slipped from the hand | Flights helped |
|---|---|---|---|---|---|
| a, top 7 | 5.6 | 17; with the ball 22 | 0.7, 2.5 cm | 3 | 44 of 340 |
| b, top 7 | 5.1 | 9; 19 | 0.7, 2.4 cm | 3 | 37 of 345 |
| a, top 8 | 6.0 | 31; 42 | 0.7, 2.7 cm | 5 | 43 of 343 |
| b, top 8 | 5.5 | 13; 26 | 0.7, 3.5 cm | 6 | 46 of 348 |
| A5 | 4.3 | 1; 4 | 0.6, 3.2 cm | 1 | 6 of 351 |

"Helped" is `ball.js`'s own small push on a ball he could not reach. The farthest a ball was brought is about 3 m in all three men, A5 too.

## 4. The ball in a sprint

`ball.js` got three changes: it hears of R2, it lets the ball go up to 0.22 m farther ahead the faster he is over 5 m/s, and it is told where a bend takes him.

| Straight line | Bounces a second | Bounce ahead of his hips | Beside him | Caught at | In the hand | Helped | Palm off the ball, most |
|---|---|---|---|---|---|---|---|
| a, 6 / 7 / 8 | 1.6 / 1.8 / 1.8 | 0.47 / 0.57 / 0.58 m | 0.28 to 0.30 m | 0.81 to 0.84 m | 0.27 to 0.31 s | 0 of 54 | 4.4 cm |
| b, 6 / 7 / 8 | 1.6 / 1.6 / 1.6 | 0.47 / 0.57 / 0.57 m | 0.28 to 0.29 m | 0.80 to 0.86 m | 0.30 to 0.31 s | 0 of 54 | 5.0 cm |
| a and b, 9 and 10 | 1.6 to 1.8 | 0.59 to 0.61 m | 0.30 m | 0.77 to 0.85 m | 0.29 to 0.31 s | 0 of 73 | 7.1 cm |
| A5, 4.4 | 1.5 | 0.37 m | 0.27 m | 0.72 m | 0.35 s | 0 of 18 | 3.8 cm |

- Stops, starts and turns at 7 m/s (`out/ball-turns.txt`, both hands): no ball slipped from the hand. Helped: way (a) 4 of 186 flights, way (b) 11 of 180. Of the 11, 5 were in the held bend.
- His trunk bends up to 45° to the ball in both ways, 36 to 44° in A5.

## 5. Checks and what was not done

- M on the page against A5's own files: 16,320 pictures over 17 sticks, farthest joint apart 0; with the ball in either hand 32,640 pictures, farthest joint or ball apart 0 (`out/same.txt`).
- The page was opened as claude.ai shows it: in a closed frame, without the browser part claude.ai takes away, at a wide and a phone size. Every button, the keys, a made-up pad (R2, L2, the ball button) and two thumbs were pressed. Read back each time: the man, the top speed, the ball, and that he really sprints or, for one letter, does not (`out/page.txt`, all good). It has not been opened on claude.ai itself.
- Not done: a real pad; anybody's eye but mine; a hand change watched in slow motion; the sprint next to a defender; frames a second on a phone.
- How sure: the strides, feet, joins and ball are counted. The published numbers are as sure as an automatic summary. The lean and the arms are partly my guess.
