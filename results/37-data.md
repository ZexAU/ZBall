# 37: a sprinter's legs, the data

1. The new page is "The sprint 3" (private, in ZBall > Play now): https://claude.ai/artifact/JzCgV9GPoTfZXVFwYvidJP . Three men, letters E, G and J; he starts at one end of the court.
2. Yes, there is a free recording of real sprinters with their feet in it (7.7 to 9.7 m/s). But its licence forbids use in anything that is sold, so it was only used to measure, and nothing of it is in the page.
3. The tables below have every joint of the leg for real sprinters, real distance runners and our three men, measured the same way.
4. Without R2 the new men are the old one exactly. With R2 no foot slides more than before, the new legs never put a foot into the floor, and they leap less often than before (small dips in sharp turns come from the recorded turns; the old man has them too).
5. The page was tried in a browser set up like claude.ai's, not on claude.ai itself, and nobody has judged it yet. Films: `work/37-researcher/films/`.

No interpretation here. Which man is behind which letter is in `37-conclusion.md`, so a checker can watch first.

## What was studied
- Game: branch `motion-oneshot`, checkout a264572; the man is Trial A7's, files of 3ff27cb. Read only, nothing changed. Scripts and raw output: `work/37-researcher/` (its README says which does what).
- Physics 120 steps a second, one man, no contact, node 22. Names here: **B** = B of Trial A7 as he is, **one** = way one, **two** = way two.
- The Mediator's script run again gave his numbers for Trial A7: 3.29 and 3.19 steps a second, foot past straight down 43 and 46% of the time, most 172 and 173, ankle 145 and 146; plain run 2.67, 32%, 150, 147.

**How to read the angles.** Thigh: from straight down, ahead / behind. Knee: how far folded, 0 = straight. Foot: 0 = flat, 90 = toes straight down, more than 90 = toes point backwards. Ankle: 90 as he stands, more = toes pointed.

## 1. What a fast man's legs do
### Measured here on free recordings (the same ruler as for our men)
AthleticsPose (Suzuki, Tanaka, Yeung, Fujii 2025, arXiv 2507.12905; github.com/SZucchini/AthleticsPose), 60 pictures a second, markers on heel, toe and ball of the foot. Licence CC BY-NC-SA 4.0. The number of pictures a second was checked with how fast things fall (`fps37.py`): about 60 for sprints; one day of the distance runners reads 27 to 29 and was taken as 30.

| who | speed | steps/s | on the floor | thigh ahead / behind | knee most | foot past straight down | past 120 | foot most | ankle in the air most / least | ankle height, legs |
|---|---|---|---|---|---|---|---|---|---|---|
| sprinters, 9 people, 119 strides | 8.60 | 4.34 | 0.082 s | 71 / 30 | 147 | 41% of the time | 28% | 156 | 135 / 96 | 0.85 |
| two slowest of them, 26 strides | 7.79 | 4.06 | 0.098 | 71 / 31 | 151 | | | 156 | 134 / 101 | |
| sprinters speeding up, 22 strides of 4 people | 7.14 | 4.56 | 0.122 | 63 / 37 | 135 | | | 145 | 132 / 86 | |
| the same, earlier | 4.26 | 4.07 | 0.175 | | 112 | | | | | |
| distance runners, 6 people, 634 strides | 3.90 | 2.95 | 0.152 | 43 / 26 | 116 | 26% | 6% | 119 | 121 / 90 | 0.61 |

From leaving the floor (first column) to landing (last), in tenths:

| | | | | | | | | | | | |
|---|---|---|---|---|---|---|---|---|---|---|---|
| sprinters 7.79: thigh | -20 | -31 | -24 | -10 | 13 | 41 | 64 | 71 | 58 | 42 | 32 |
| knee | 26 | 32 | 69 | 108 | 141 | 151 | 131 | 95 | 46 | 21 | 30 |
| ankle | 114 | 134 | 132 | 125 | 118 | 110 | 104 | 101 | 104 | 108 | 102 |
| speeding up 7.14: thigh | -32 | -37 | -27 | -13 | 7 | 31 | 52 | 63 | 58 | 43 | 29 |
| knee | 18 | 25 | 60 | 94 | 123 | 135 | 127 | 104 | 70 | 44 | 36 |
| ankle | 109 | 131 | 130 | 125 | 117 | 107 | 96 | 91 | 86 | 89 | 91 |
| distance 3.90: thigh | -18 | -26 | -21 | -8 | 12 | 32 | 42 | 41 | 33 | 25 | 23 |
| knee | 19 | 20 | 44 | 78 | 107 | 115 | 98 | 67 | 33 | 15 | 26 |
| ankle | 105 | 119 | 119 | 117 | 112 | 105 | 100 | 97 | 95 | 94 | 91 |

One man differs from stride to stride by about 2 to 5 degrees. All tables: `out/real.txt`, `out/air.txt`.

### Published
Read through a page-reading tool's summary, not page by page.

| who | speed | what | source |
|---|---|---|---|
| **team-sport players** | 8.2 to 9.3 | thigh 63 to 65 ahead, 34 to 36 behind; foot about flat as it lands (-6 to 0); other knee 62 to 68 folded at that moment | Clark and others 2025, PMC11994691 |
| **track sprinters**, same study | 9.3, 10.0 | thigh 76 ahead, 28 to 29 behind; toes up 5 to 9 as it lands; other knee 49 to 53 | same |
| 79 sprinters | 9.90 | 4.60 steps/s, floor 0.103 to 0.105 s, knee 148, thigh 70, ankle 123 landing, 147 leaving | Miyashiro 2019, fspor.2019.00037 |
| 26 sprinters | 10.6 | 4.56 steps/s, floor 0.096 s, knee 140, ankle 127 landing, 147 leaving | PMC8008308 |
| 7 healthy sprinters, treadmill | 7.5 | 3.52 steps/s, step 2.14 m, floor 0.112 s | jkinesiol.org, no. 563 |
| steps against speed | 7.0 | 3.75 steps/s (0.31 x speed + 1.58) | Clark, Meng, Stearne 2020, PMC7595692 |
| **basketball players**, first 5 m | start | 4.16 steps/s the fast group, 3.67 the slow; floor 0.13, 0.14 s | PMC13471112 |
| time on the floor | 3.9, 7.3, 9.1 | 0.189, 0.131, 0.111 s | Schache 2019, jeb209460 |
| running against sprinting | | knee 90 in a run, 105 in a sprint, up to 130 trained; the ankle comes up less in a sprint, level is not needed | Novacheck 1998 |
| rugby against sprinters | 8.65, 8.89 | knee opens more slowly in rugby (1030 against 1176 degrees a second) | Kenneally-Dabrowski |

Not found: a published ankle curve in numbers for the whole time in the air; feet of basketball players at full speed. AthletePose3D also has fast running, but its files need a signed form and were not opened. A coaching paper (Seagrave) could not be opened.

## 2 and 3. Our three men
Full speed, straight, R2 held (`node legs37.js`, `out/legs.txt`; ball in brackets):

| | speed | steps/s | on the floor | thigh ahead / behind | knee most | foot past straight down | past 120 | foot most | ankle up | lands ahead / leaves behind, cm |
|---|---|---|---|---|---|---|---|---|---|---|
| B | 7.0 (6.7) | 3.29 (3.20) | 0.102 (0.101) | 56/26 (54/32) | 110 (110) | 42% (42) | 35% (36) | 172 (183) | 56 cm (56) | 19/49 (17/51) |
| one | 7.0 (6.7) | 3.59 (3.48) | 0.105 (0.096) | 64/37 (62/37) | 131 (129) | 32% (33) | 0 (0) | 119 (119) | 67 (66) | 19/50 (15/50) |
| two | 7.0 (6.7) | 3.59 (3.48) | 0.105 (0.096) | 66/38 (64/38) | 136 (134) | 40% (40) | 23% (23) | 146 (143) | 70 (69) | 19/50 (15/50) |

In the air, tenths, no ball:

| | | | | | | | | | | | |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B: thigh | -18 | -23 | -16 | -2 | 22 | 45 | 55 | 50 | 38 | 31 | 22 |
| knee | 29 | 34 | 63 | 92 | 108 | 105 | 85 | 48 | 17 | 19 | 38 |
| ankle | 115 | 169 | 178 | 164 | 158 | 144 | 92 | 91 | 97 | 93 | 75 |
| one: thigh | -19 | -35 | -19 | -1 | 27 | 52 | 63 | 59 | 43 | 30 | 22 |
| knee | 27 | 19 | 72 | 107 | 129 | 126 | 101 | 60 | 26 | 24 | 38 |
| ankle | 119 | 141 | 115 | 99 | 92 | 89 | 88 | 88 | 87 | 86 | 75 |
| two: thigh | -19 | -36 | -25 | -9 | 13 | 39 | 58 | 64 | 51 | 30 | 22 |
| knee | 27 | 16 | 60 | 97 | 124 | 132 | 119 | 90 | 52 | 25 | 38 |
| ankle | 119 | 144 | 132 | 123 | 114 | 106 | 99 | 96 | 91 | 88 | 75 |

Stride after stride, left leg (`out/first.txt`): knee of B 109 to 110, of one 131 every time, of two 125 to 136; thigh 56, 64, 62 to 66.

First ten steps after R2 from standing, no ball (steps one to five are the same in length and time for all three):

| step | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| speed | 0.3 | 2.2 | 3.4 | 4.5 | 5.4 | 6.0 | 6.6 | 6.9 | 7.0 | 7.0 |
| length m, B | -0.39 | 0.93 | 0.75 | 0.98 | 1.18 | 1.44 | 1.65 | 1.85 | 2.06 | 2.13 |
| one, two | -0.39 | 0.93 | 0.75 | 0.98 | 1.18 | 1.40 | 1.60 | 1.72 | 1.88 | 1.94 |
| steps/s, B | 8.0 | 3.3 | 4.6 | 4.3 | 4.3 | 4.3 | 3.8 | 3.5 | 3.3 | 3.3 |
| one, two | 8.0 | 3.3 | 4.6 | 4.3 | 4.3 | 4.3 | 4.0 | 3.8 | 3.8 | 3.5 |
| on the floor s, B | .16 | .22 | .18 | .18 | .17 | .15 | .15 | .12 | .10 | .10 |
| one, two | .16 | .22 | .18 | .18 | .17 | .15 | .13 | .12 | .10 | .10 |
| knee, B | 44 | 96 | 97 | 99 | 98 | 97 | 96 | 95 | 104 | 108 |
| one | 44 | 93 | 103 | 105 | 109 | 112 | 114 | 115 | 125 | 130 |
| two | 44 | 95 | 110 | 119 | 119 | 123 | 126 | 129 | 135 | 129 |
| foot most, B | 28 | 166 | 154 | 151 | 150 | 156 | 174 | 180 | 172 | 171 |
| one | 28 | 114 | 98 | 92 | 90 | 93 | 112 | 108 | 111 | 116 |
| two | 28 | 114 | 103 | 99 | 103 | 128 | 129 | 139 | 144 | 141 |

(Step 1 is the foot put back. All three: 4.47 steps a second over the first 5 m, 5 m after 1.43 s from the button.)

How it is made: `sprint-legs.js` is a file of its own. While a foot is in the air it gives thigh, knee and foot from drawn curves; the foot's way is bent at both ends so that it leaves the floor where it stood and lands where it is to stand. Way one: P's own thigh, more lift, more fold, toes up at once. Way two: all three from curves drawn by hand in round numbers near the recordings above, with a throw of the dice each stride (thigh 3.5, knee 6, ankle 5 degrees at most). Steps are quicker by up to 9% from 3.5 m/s up. The curve for the very first step is a guess; no source had it. Trunk, arms and ball are P's.

## Feet, floor, leaps
`feet.sh` (`out/feet.txt`): start, stop, turns of 45, 90 and 180, easing off, R2 out of a run; 8 runs of each, half with the ball. 2.00 cm is a sole on the floor. A leap is the change of a joint's speed from one step of the physics to the next, m/s.

| | most slide, stop only | most slide, all others | lowest point | most leap of a leg: start, stop, 45, 90, 180, easing off, out of a run |
|---|---|---|---|---|
| B | 7.3 cm | 3.9 | -0.57 (turn of 90) | 12.5, 11.0, 12.6, 11.6, 11.0, 11.0, 12.9 |
| one | 7.2 | 3.9 | 1.10 (stop) | 7.7, 10.6, 7.8, 10.6, 12.7, 7.7, 9.3 |
| two | 6.9 | 3.9 | -0.49 (turn of 90) | 7.7, 11.0, 7.7, 11.0, 11.0, 7.7, 9.3 |

Ball lost: never, all three. Pictures (of 120 a second) in which the ball is helped: B 2 in the turn of 90, else none; one 18 in the stop, 40 in the 90, 9 in the 180; two 18, 42, 9.

Anything on the stick, 16 runs of 30 s for each man (`wild37.js`, `out/wild.txt`): joints of the leg that leap more than 6 cm a step beyond a steady way: B 457, one 181, two 121 of 460544. Worst: B 24.7 cm, one 17.2, two 11.3. Lowest point while the sprint is on: 2.00 for all three. Lowest at any time: B -0.57, one -2.81, two -1.22; every one of these is in a recorded turn after the sprint is over, not in the new legs.

Without R2 (`same37.js`, `out/same.txt`): random stick, L2, ball away and back, hands changed, 12 runs of 40 s. Greatest difference of any joint or the ball between B and one, B and two: 0.

## 5. The plain run, and F of "With the ball 1"
`node plain37.js` (`out/plain.txt`), pictures `films/stills/plain-run-foot-mended.jpg`. "Mended": only the ankle turned afterwards on the finished film, to the recorded distance runners' curve. Not built in.

| | speed | steps/s | knee | foot past straight down | past 120 | foot most | ankle, tenths 1 to 5 in the air |
|---|---|---|---|---|---|---|---|
| Trial A7, plain run | 4.2 | 2.78 | 111 | 36% | 25% | 150 | 135 151 149 143 135 |
| the same, mended | | | | 27% | 0 | 118 | 130 121 117 112 105 |
| F, with the ball | 4.5 | 2.93 | 106 | 31% | 24% | 153 | 119 148 154 144 136 |
| the same, mended | | | | 26% | 0 | 119 | 119 121 117 112 105 |
| recorded distance runners | 3.9 | 2.95 | 116 | 26% | 6% | 119 | 119 119 117 112 105 |

Mended this simple way the toes come 0.4 (A7) and 1.1 cm (F) into the floor for a moment; leaps of the foot go from 5.7 to 5.0 m/s.

## The page
Tried by `page-test37.js` in a sandboxed frame, without RTCPeerConnection: every key, button and pad control held for a second, pictures before and after differ each time, no errors. Six sprints down the court (each man, with and without the ball): the page reads 7.0 m/s without and 6.7 with the ball, and says itself that the sprint's legs are on. The kept visit played again in node: 53 pieces, at most 4.8 cm off (the ball, once), man 0; second visit of 15 pieces 0.

## Not checked
- The page on claude.ai itself, with its real store, in Firefox, and with a real pad. If the store will not take a large piece, the page sends it again without the big part.
- What an eye says. Nobody but me has looked at the films.
- Two men in contact; tired or slow motion of the page.
- Papers were read through summaries, not page by page.
