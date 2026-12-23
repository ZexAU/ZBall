# 14 data: how a jogging man gets into a set move, from any moment of his stride

For CJ, in five lines:
1. I built five ways to get from your jog into a recorded 180 and threw the stick back at sixteen moments of a stride, at 3 and 4.5 m/s, on a computer. No real pad was used.
2. At 4.5 m/s the leg is on its way 0.13 to 0.18 s after the throw (middle), and he halts at 0.57 to 0.63 s. The first change shows at 0.07 to 0.08 s.
3. The plain fade drags his feet 23 cm more than the recording does. The two best ways drag them 1 and 4 cm more.
4. The hardest moments are just after a foot has left the floor. There the two best ways need 0.70 s to the halt and he runs on 1.8 m.
5. The page shows three of the ways, called A, B and C. The turn in it is partly put together: legs and hips from a football player, trunk, arms and head from another man.

Written by the researcher, 23 December 2026. No interpretation here; that is in 14-conclusion.md.

## 1. What was used

- Game: branch `motion-oneshot` at 2e70826, unchanged. The jog is `tools/motion-oneshot/real-man.js` on `body.js`. Only `tools/motion-oneshot/` and `tools/mocap/` were read there.
- Lab: results 08, 11, 13 and their checks, scripts of 13. Recordings downloaded again from 13's sources.
- Everything of this job is in `work/14-researcher/`. Numbers below come from `measured.txt`, `other.txt`, `far.txt`, `base.txt`, `start.txt` there.

### The set moves (`build-moves.js` makes `moves-data.js`)
0% is taken as the moment the kicking foot passes the standing one, 100% as the push foot leaving the floor. "Halt" is the first moment he goes forward at under 0.15 m/s.

| Name | Recording | Speed at 0% | 0% to landing / halt / 100% | Hips at 0% |
|---|---|---|---|---|
| p9 | football PP11 trial 9 | 4.1 m/s | 0.16 / 0.52 / 0.86 s | 80 cm |
| p8 | football PP11 trial 8 | 2.8 | 0.20 / 0.52 / 0.89 | 86 |
| m1 | ACCAD Male1 C17 | 2.2 | 0.20 / 0.50 / 0.76 | 90 |
| m2 | ACCAD Male2 C16 | 1.2 | 0.14 / 0.35 / 0.73 | 96 |
| f1 | ACCAD Female1 C17 | 2.5 | 0.19 / 0.45 / 0.96 | 88 |
| c135a, b, c | ACCAD Male1 C16, Male1 C13, Male2 C13 | 2.5, 2.5, 2.8 | halt 0.52, 0.43, 0.67 | 79, 81, 89 |
| stop, start | CMU 127_20, 104_06 | 4.3, 0.6 | | |

- **Hybrid:** p8 and p9 have no recorded trunk, arms or head. Theirs are m1's, matched at the same marks and turned with the hips.
- Changed against the recordings: each footfall is put on the floor by one number. One bad picture of p9 (1.51 s) is replaced by the mean of its neighbours. A mirror image serves the other foot.
- m2 is a third whole-body 180. The brief names only two.
- The jog's hips stand at 94 to 104 cm at 4.5 m/s, 93 to 106 at 3. It takes 3.12 and 2.46 steps a second.

### The five ways (`way-in.js`)
The throw counts after 0.05 s. All times below are from the start of the throw, so they include it.

- **a, plain fade:** jog and set move mixed over 0.25 s, feet too, from its 0%.
- **b, at once:** the set move from 0%. What each body part and its speed were off dies out in 0.35 s. A foot the set move has down is held, and picked up again if it is more than 15 cm off.
- **c, wait and warp:** the jog goes on, up to 1.3 times as fast, until the foot that fits lands. The set move begins there; leftovers die out in 0.15 s.
- **d, worked out:** from the picture and speed he has, one smooth curve for every body part to the set move's picture (at least 0.18 s). No recording in between.
- **e, mixture:** waits for the same foot, but the jog is mixed all through that last step with the set move's own recorded step. Braking, the foot's spot and the hips' height are worked out.
- In c, d and e, if the fitting foot has already just landed he goes in from it (first 34% of the step in c and d, 50% in e). In d and e the hips come down over at least 0.30 s.
- a and b pick the side whose picture is nearest. c, d and e pick the side by the foot that lands next.

## 2. How far he is from the 0% picture (question 1)

Middle of sixteen moments, three jogs each, hips laid on hips. Moment by moment: `far.txt`.

| | jog 4.5, p9 | jog 4.5, m1 | jog 3, p8 | jog 3, m1 |
|---|---|---|---|---|
| Kicking foot | 34 cm | 45 | 33 | 45 |
| Standing foot | 113 cm | 71 | 81 | 67 |
| Hips too high by | 19 cm | 9 | 14 | 10 |
| Hips turned | 59° | 22° | 41° | 24° |
| Trunk leaned | 33° | 31° | 32° | 31° |
| Chest turned | 69° | 33° | 53° | 31° |
| Hands | 62 cm | 53 | 52 | 50 |
| Head | 47 cm | 43 | 46 | 43 |
| Body too fast by | 0.7 m/s | 2.7 | 0.4 | 1.1 |
| Kicking foot's speed off by | 8.0 m/s | 3.3 | 5.7 | 1.9 |

- The feet change most with the moment: against p9 the kicking foot is 8 to 68 cm off, the standing foot 83 to 126.
- Trunk (30 to 35° against p9) and head (46 to 48 cm) are off by about the same at every moment.

## 3. The five ways compared (question 3)

Sixteen moments, three jogs: middle [least to most].

**Jog 4.5 m/s into p9**

| | a | b | c | d | e |
|---|---|---|---|---|---|
| First change seen, s | 0.07 | 0.07 | 0.08 | 0.07 | 0.07 |
| Leg going out, s | 0.17 [0.11–0.19] | 0.13 [0.05–0.18] | 0.18 [0.07–0.28] | 0.17 [0.08–0.25] | 0.16 [0.05–0.20] |
| Kicking foot lands, s | 0.26 | 0.33 | 0.24 | 0.24 | 0.24 |
| Halt, s | 0.57 | 0.57 | 0.63 [0.57–0.72] | 0.63 [0.57–0.72] | 0.63 [0.57–0.71] |
| Runs on, m | 1.29 | 1.29 | 1.50 [1.20–1.84] | 1.54 [1.20–1.86] | 1.50 [1.20–1.86] |
| Feet slide more than recorded, cm | 22.7 [13–46] | 0.1 [0–2] | 2.7 [2–5] | 1.4 [0–4] | 3.9 [1–6] |
| Biggest jump in speed in 1/120 s, m/s | 4.2 | 7.8 | 6.8 | 5.8 [3.3–10.3] | 5.5 [3.1–8.0] |
| Hardest pull on any joint, m/s² | 148 | 254 | 258 | 199 | 219 |
| Leg too short for its foot by, cm | 0 | 8.5 [3–19] | 1.2 | 0.1 [0–5.5] | 0.1 [0–2.4] |
| Pictures as recorded, to the halt | 60% | 29% | 25% | 65% | 33% |
| Shins nearest each other, cm | 18 | 8 | 12 | 15 | 13 |

**Jog 3 m/s into p8**

| | a | b | c | d | e |
|---|---|---|---|---|---|
| Leg going out, s | 0.17 | 0.14 | 0.23 [0.09–0.37] | 0.22 [0.09–0.36] | 0.18 [0.05–0.29] |
| Halt, s | 0.57 | 0.57 | 0.71 [0.64–0.84] | 0.71 [0.64–0.84] | 0.71 [0.63–0.80] |
| Runs on, m | 1.03 | 1.03 | 1.25 | 1.22 | 1.17 |
| Feet slide more than recorded, cm | 16.4 | 0 | 2.1 | 1.3 | 1.9 |
| Biggest jump in speed, m/s | 3.2 | 6.3 | 4.7 | 3.8 [1.7–21.3] | 3.2 [2.3–4.8] |
| Pictures as recorded | 60% | 42% | 34% | 61% | 59% |

- To compare: the biggest jump in speed is 4.2 in p9 itself and 5.8 in p8, 2.5 in the jog at 4.5 and 4.3 at 3. The hardest pull is 104, 67, 95 and 61.
- "As recorded" means the joints are on average within 3 cm of the recording's picture, from the join to the halt. It includes the part after the join, so a high share in d comes from its short curve.
- "Slide more than recorded": the set moves' own feet move while down (p9 107 cm, p8 47 cm added up over the clip), partly real, partly the toe turning. That part is left in for all ways.
- Hardest braking at 4.5: 1.9 to 2.2 g in the middle of the runs (p9 itself: 1.94 g).

**Moment by moment, e at 4.5 m/s** (0 = left foot lands, 0.5 = right foot lands):

| Moment | 0 | .06 | .13 | .19 | .25 | .31 | .38 | .44 |
|---|---|---|---|---|---|---|---|---|
| Leg going out, s | .11 | .08 | .05 | .20 | .18 | .16 | .17 | .13 |
| Halt, s | .57 | .57 | .57 | .70 | .68 | .63 | .63 | .57 |
| Runs on, m | 1.20 | 1.21 | 1.26 | 1.82 | 1.69 | 1.52 | 1.50 | 1.27 |

The other half stride is the same within 0.02 s and 3 cm. For d the late moments begin earlier: at .13 it already needs 0.23 s and 0.70 s.

**What is seen at the join** (strips in `strips/`, frames of the page from three of the six moments):
- a: both feet skate under him while he folds.
- b: he hangs for a moment. The standing foot comes down late and the body is ahead of it.
- c: the jog runs on, then trunk and hips drop quickly.
- d and e: he plants, the leg goes out, he sinks and his trunk turns. I could hardly tell d from e on the strips.

## 4. Recordings put in and left out (question 4)

Distance to the nearest recorded way in, cm a joint, with 0.1 s of speed difference counted in. Yardstick: two strides of the jog at the same moment are 2.0 (4.5 m/s) and 3.6 (3 m/s) apart.

| Ways in at hand | jog 3 | jog 4.5 |
|---|---|---|
| 1: m1, one foot, at 0% | 44 | 50 |
| 2: one for each foot | 43 | 48 |
| 4: each foot, two moments | 41 | 46 |
| 4: each foot, two speeds (p8, p9) | 48 | 50 |
| 8: each foot, two moments, two speeds | 47 | 48 |
| 12: the same and half way out | 45 | 48 |
| 52: also all pictures of the last 0.33 s before the standing foot lands | 30 | 30 |
| 130: every picture tried of all five | 28 | 30 |

- Waiting up to 0.2 s takes 1 to 5 cm off (one way in alone: up to 4 in the middle, 11 at the worst moment).
- Before the kicking foot lands, no recorded man comes closer to our jog than 22 cm. The turning recordings stay 26 to 41 cm away even 0.5 s before (`far.txt`, end).
- **Worked out, not recorded:** his own jog against itself. A way in 1/32 of a stride off is 7 cm away; 1/16, 12 to 15 cm; 1/8, 21 to 27 cm; 1/4, 35 to 45 cm. The same moment at 3 and at 4.5 m/s is 17 cm apart.
- Speed left out: from 4.5 m/s into m1 (recorded at 2.2) e brakes at 1.36 g where m1 itself has 1.06, and into p9 at 1.94 against 1.94.

## 5. Other set moves (question 5)

Same code, nothing tuned for them. Way e, jog 4.5 m/s, middle [most].

| | 135 (a) | 135 (b) | 135 (c) | hard stop |
|---|---|---|---|---|
| Leg going out, s | 0.17 [0.23] | 0.18 [0.24] | 0.24 [0.32] | not comparable |
| Halt, s | 0.68 [0.74] | 0.61 [0.68] | 0.89 [0.96] | 1.30 or not reached |
| Slide more than recorded, cm | 0.5 | 3.4 | 1.8 | 0 |
| Biggest jump in speed, m/s | 4.3 [8.3] | 5.3 [12.1] | 2.8 [7.8] | 4.9 [8.1] |
| Leg too short by, cm | 0 [5.6] | 1.4 [7.5] | 0 [11.9] | 0 [15.9] |

- d gives the same times within 0.03 s. Its worst jumps are bigger: up to 20 m/s in two of the 135s.
- The stop recording has two steps before he stands, and the measuring ended at 1.30 s. Its halt is therefore not known.
- **Start from a stand** (one try each, `start.txt`): b has the foot up at 0.11 s and 1 m/s at 0.17 s. d and e have it up at 0.38 s and 1 m/s at 0.35 s, because they look for a landing and a standing man has none.
- Into the older 180s at 4.5 m/s, e lets a leg fall short by up to 29 cm (m1) and 58 cm (f1) at the worst moment.

## 6. The page

- https://claude.ai/artifact/2wUGnqG9CKdgawn3BFyxLa, private to CJ. File: `page.html`, from `page-src.html`, `player.js`, `way-in.js` with `build-page.js`. Turn: p9. Jog: 4.5 m/s.
- It plays by itself from six moments a sixth of a stride apart, each at full and half speed. With stick, keys or finger he steers all three. Only a throw of more than 135° off his way, at over 2.5 m/s, gives the set move; it always turns 180°. While it plays the stick is not heard.
- Which is which is in 14-conclusion.md, so that the page can be judged first.
- The way back into the jog after the turn is a plain one I made for the page. It is not judged here.
- Checked: it plays through all six moments at both speeds and takes keys, without errors; pictures looked at from moments 1, 2, 4 and 5. One step of all three men takes 0.07 ms on average here. A real pad, a phone and a real graphics card were not tried.

## 7. How sure, and what was not checked

- Sure: times, distances and slides, as far as this code goes. The same script gives them again.
- Less sure: "what a person sees". That is one pair of eyes on strips and still frames, not on moving film at full speed.
- The choice of numbers in the ways (0.25, 0.35, 0.18, 0.30 s, 1.3 times) is mine, by trying. No full search was made.
- Not checked: the throw while he bends, at other speeds than 3 and 4.5, with a ball, or with another man in the way.
- d has rare bad moments: at 3 m/s into p8 one run jumps by 21 m/s, where a foot is set down.
- Credits: ACCAD, Open Motion Project, The Ohio State University (CC BY 3.0); Wilmes et al., Zenodo 3732988 (CC BY 4.0); CMU mocap.cs.cmu.edu.

## 8. How to repeat

In `work/14-researcher/`, with the game at 2e70826 and `GAME` set to its folder: `sh allq3.sh` (sections 3 and 5), `node far.js` (2 and 4), `node base.js`, `node start.js`, `node strip.js OUT.jpg p9 4.5 0.05,0.2 abcde`, `node build-page.js $GAME p9 page.html`. `moves-data.js` is there, so the recordings need not be fetched again; to rebuild it, use 13's scripts and `build-moves.js`.
