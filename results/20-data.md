# 20 data: Trial A with fewer and with more recordings

For CJ, in five lines:
1. Taking hard changes of direction out of the old pool changed almost nothing. Putting 114 s of ACCAD's turns, stops and side pushes in did: when he is thrown right back, poor joins fall from 24% to 3%.
2. In that turn he now sets a foot well ahead and turns on it in 42% of tries (0% before), and stands tall for 0.04 s instead of 0.30 s. He still runs on 1.25 m (1.35 before).
3. Side to side is only partly better: poor joins every 0.8 s fall from 46% to 33%, but he stays more upright, and every 0.6 s he covers less than half the ground.
4. One man can be seen to change into another: his trunk's lean moves 17 to 21° when the piece's person changes, 2 to 3° when it does not.
5. RoboMoCap could not be opened: huggingface.co is refused from here. Scripts and still pictures only; nobody has steered the new man with a pad.

Written by the researcher, 23 December 2026 by this machine's clock. No interpretation here; that is in 20-conclusion.md.

## What was used

- Game code: `motion-oneshot` at 2e70826, `tools/mocap/` and `tools/motion-oneshot/`. Nothing changed there. The old pool was built again from the CMU files and came out the same byte for byte.
- `man2.js` is Trial A's `man.js` as a function of the pool, with a few switches (`make-man2.py` lists every change). With the old pool he is the same man in every joint (`same.js`: largest difference 0).
- **Pools:** old, 176.7 s. `pool-turns.js`, 290.5 s: old plus 40 pieces of ACCAD. `pool-all.js`, 403.7 s: also ACCAD's starts, runs, backpedals, ready stands and quick steps. All are mirrored in use.
- **Trial A2** is `pool-turns.js` with ACCAD's pieces counted as equals of player 102's. Trial A makes other people's pieces dearer just after the stick moves. No other weight was changed.
- Every fixed case is played from 12 moments, 0.07 s apart. Middle values unless it says otherwise.

### What the numbers mean
- **Fit:** the search's own measure of how far apart the two poses are at a change, **without** its likes and dislikes for certain people and pieces. **Poor** is over 4. The brief's 1.0, 3.5 and 4.5 (64% poor) include the likes; I get 0.88, 3.61 and 4.78 (68%) that way. The likes change when a piece becomes an equal, so the plain fit is the fair one here.
- **Easy:** a new way every 1.5 to 3 s. **Quick:** every 0.3 to 1 s. Four minutes each.
- **Plants:** one foot is set 25 cm or more ahead of the hips, is down while he goes from forward to back, and takes 40% or more of the change of speed. My own limits.
- **Tall:** time under 1.2 m/s with the hips above 88 cm.
- **Hard change of direction:** the way he goes differs by 45° or more, 1 m/s or more on both sides, speed over the floor changed by 2 m/s or more (`hard.js`). The old pool has 25 (33.4 s), the fuller one 49 (70.1 s).

## 1. Take out before you put in

### From the old pool (`takeout.js`, 8 draws each; lowest and highest in brackets)

| | all kept | three quarters | half | a quarter | none | as many seconds cut elsewhere |
|---|---|---|---|---|---|---|
| poor joins, easy stick % | 4.5 | 4.8 (3.1 to 6.6) | 5.2 (4.2 to 6.3) | 4.7 (4.0 to 6.7) | 5.1 | 4.8 (4.4 to 5.4) |
| poor joins, quick stick % | 24.8 | 25.9 (24.5 to 26.6) | 26.6 (25.0 to 30.7) | 31.5 (25.4 to 32.2) | 30.0 | 26.0 (21.7 to 31.5) |
| poor joins, side to side 0.8 s % | 45.9 | 43.2 (37.6 to 46.6) | 40.3 (35.6 to 48.1) | 38.2 (32.1 to 39.9) | 33.7 | 39.6 (35.9 to 48.2) |
| poor joins, W then S % | 24.4 | 24.4 (16.1 to 25.6) | 23.5 (16.0 to 26.6) | 21.7 (15.1 to 26.6) | 15.1 | 23.5 (18.9 to 27.6) |
| W then S: 1.5 m/s back after s | 0.97 | 0.98 | 0.99 | 0.99 | 0.96 | 0.98 |
| W then S: runs on m | 1.35 | 1.35 | 1.35 | 1.35 | 1.29 | 1.46 |
| W then S: tall for s | 0.30 | 0.30 | 0.33 | 0.23 | 0.22 | 0.29 |

Only the quick stick gets worse as pieces go, and its spread overlaps with cutting anything else. The way back does not get worse.

### The same from the fuller pool (`dose.js`, 5 draws each)

| | all 49 | half | a quarter | none | only ACCAD's out | only the old ones out |
|---|---|---|---|---|---|---|
| poor joins, easy % | 1.0 | 3.2 (2.0 to 3.4) | 3.4 (2.8 to 4.2) | 4.2 | 3.1 | 2.3 |
| poor joins, quick % | 16.9 | 21.7 (17.2 to 23.4) | 21.5 (20.4 to 22.2) | 24.2 | 22.1 | 17.7 |
| poor joins, side to side 0.8 s % | 33 | 33 (30 to 40) | 39 (26 to 47) | 43 | 46 | 32 |
| poor joins, W then S % | 2.9 | 5.4 (3.0 to 12.6) | 9.5 (4.3 to 12.4) | 28.2 | 9.6 | 2.9 |
| W then S: 1.5 m/s back after s | 0.81 | 0.90 | 0.91 | 0.88 | 0.93 | 0.81 |
| W then S: runs on m | 1.25 | 1.28 | 1.35 | 1.34 | 1.35 | 1.25 |
| W then S: plants % | 42 | 67 (42 to 67) | 25 (17 to 67) | 0 | 17 | 42 |
| W then S: tall for s | 0.04 | 0.03 | 0.11 | 0.36 | 0.38 | 0.04 |

Here the joins get steadily worse as pieces go. All the good comes from ACCAD's changes: without the old ones he is the same.

## 2. ACCAD put in

**Cleaning** (`clean.py`, `repair.py`, list in `clean.txt`). Where one of the four waist markers was lost, it was put back from the other three. This mattered: the leg of Male 2 C11 fell short of the recorded ankle by 7.9 cm before and 0.9 cm after. Left out:
- where a foot, ankle or knee marker was lost for over 0.1 s, or a joint jumped: the ends of Male 1 C10, C13, C15, C17 and C18, Male 2 C9, C10 and C17, Female 1 C18; the beginnings of Male 1 C9, Male 2 C11, C14, C15 and C16 (turn around), Female 1 C12; a moment in Female 1 C24;
- whole clips: with a box, hops and jumps, running into a crouch and out of one.

One take still has a doubt: Female 1's leg falls up to 6.7 cm short in her longest strides.

**In the pool:** from all three people C2 (stop), C9 to C18 (turns and cuts; Male 2 has two C16), C24 and C25 (side pushes). Every range is in `build2.js`.

| | A | ACCAD in, old likes | **A2** | A2 with the starts and the rest too |
|---|---|---|---|---|
| fit, easy: middle / poor % | 0.84 / 4.5 | 0.79 / 3.8 | **0.82 / 1.0** | 0.74 / 2.1 |
| fit, quick | 2.66 / 24.8 | 2.35 / 19.8 | **2.20 / 16.9** | 2.27 / 16.7 |
| fit, side to side 0.8 s | 3.79 / 45.9 | 3.29 / 37.1 | **3.17 / 33.0** | 3.07 / 30.7 |
| fit, W then S | 2.14 / 24.4 | 1.52 / 3.1 | **1.60 / 2.9** | 1.60 / 2.9 |
| W then S: 1.5 m/s back after s | 0.97 | 0.92 | **0.81** | 0.81 |
| W then S: 4 m/s back, middle / slowest tenth s | 1.43 / 1.49 | 1.51 / 1.81 | **1.33 / 1.63** | 1.33 / 1.63 |
| W then S: runs on m | 1.35 | 1.29 | **1.25** | 1.25 |
| W then S: plants % | 0 | 25 | **42** | 42 |
| W then S: most done by one foot % | 36 | 49 | **52** | 52 |
| W then S: tall for s | 0.30 | 0.06 | **0.04** | 0.04 |
| let go: stands after s / way m | 1.04 / 2.09 | 0.87 / 1.67 | **0.79 / 1.62** | 0.82 / 1.64 |
| start: 1.5 / 4 m/s after s | 0.23 / 0.71 | 0.23 / 0.77 | **0.23 / 0.82** | 0.22 / 0.97 |
| cuts to the side: 1.5 / 4 m/s after s | 0.43 / 0.91 | 0.49 / 0.93 | **0.43 / 0.89** | 0.43 / 0.89 |
| side to side 0.3 s: metres a throw | 0.19 | 0.21 | **0.20** | 0.21 |
| 0.6 s: metres / hips go the new way after s | 1.05 / 0.42 | 0.77 / 0.38 | **0.45 / 0.35** | 0.44 / 0.35 |
| 0.8 s: the same | 1.20 / 0.51 | 0.95 / 0.50 | **0.93 / 0.49** | 0.98 / 0.45 |
| 0.8 s: hips highest in a throw m | 0.89 | 0.89 | **0.90** | 0.91 |
| planted toe moves, worst 2% over cm | 1.4 | 1.1 | **1.0** | 1.1 |
| low foot dragged, % of pictures | 6.4 | 4.7 | **3.8** | 3.7 |
| ACCAD plays, % of the time | 0 | 27 | **46** | 49 |

- **Again on six other thrown sticks** (`again.js`), poor joins: easy, A 3 to 5%, A2 0 to 2%. Quick, A 21 to 28%, A2 14 to 21%. The ranges only touch.
- **Which pieces:** Male 2's turn around 12% of the time and his right 135 8%; then Male 1 turn around 2.4%, Male 2 left 135 2.1%. Two clips of one man give nearly half of what is new. In ten random minutes A2 used 80 of 127 recordings.
- **What the search gains, the eye may not.** Joints on average, him against the new piece at the change: quick stick 19 cm in A, 21 in A2; side to side 0.8 s 19 and 23 cm. The search looks at feet, hips, neck and hands, and counts hands for little.
- Ten random minutes (`fuzz2.txt`): nothing broken. Fastest 5.3 m/s. Push, hardest 1%: 14.9 m/s² (A 14.3).

**The real men's turn right round**, same measure (`real-round.txt`): one foot takes 40 to 64% of it in the three ACCAD clips named "turn around" and 43% in 143_42, and is down 0.5 to 1.2 s. How far they run on cannot be compared: they begin to brake when they like, ours when the stick goes.

**What the strips show** (`strip-180.png`, `strip-side.png`; A above, A2 under it; piece and speed over each picture):
- W then S: A comes upright with his feet together (0.3 to 0.4 s) and then folds. A2 stands with his feet apart, one well ahead, and pushes back off it. His trunk is still upright. When player 102's start takes over he folds forward within 0.1 to 0.2 s.
- Side to side: A sinks low and wide in the middle (102_28). A2 mostly turns round on a wide stance, more upright. He stays nearer the spot.

**Got worse:** starts to 4 m/s (0.71 to 0.82 s), the slowest W then S, the low stance in side to side, distance every 0.6 s, and more changes of person (part 3).

## 3. Several people in one man

What they are like on our man, running at 2.8 to 4.8 m/s (`people.js`; steps a second are rough):

| | made bigger by | hips cm | trunk leans | elbow bend | wrist above hips cm |
|---|---|---|---|---|---|
| 102, basketball | 1.21 | 86 | **41°** | 63° | -2 |
| 127 | 1.11 | 87 | 27° | 95° | 9 |
| 16 | 1.13 | 95 | 14° | 111° | 18 |
| ACCAD Male 1 | 1.12 | 93 | 14° | 62° | 5 |
| ACCAD Male 2 | 1.11 | 94 | 8° | 86° | 10 |
| ACCAD Female 1 | 1.14 | 93 | **2°** | 108° | 21 |

104, 143 and 09 have 2.6 to 5 s each; they are in `people.txt`.

How far lean and wrists move over a change, both at over 2 m/s (`whos.js`, six minutes; middle values):

| | changes of person a second | lean, same person | lean, other person | wrists, same | wrists, other |
|---|---|---|---|---|---|
| A | 1.10 | 3.4° | 21.0° | 16 cm | 31 cm |
| A2 | 1.58 | 2.3° | 16.6° | 12 | 29 |
| A2, another person costs 0.5 more | 1.26 | 5.3° | 12.6° | 17 | 28 |
| costs 1 more | 0.97 | 3.0° | 9.1° | 15 | 27 |
| costs 2 more | 0.57 | 3.1° | 6.7° | 14 | 26 |
| everyone's trunk and arms half way to 102's | 1.65 | 2.0° | 9.7° | 17 | 26 |
| all the way to 102's | 1.58 | 1.5° | 4.5° | 19 | 25 |
| half way to the middle of all | 1.63 | 1.7° | 10.2° | 16 | 26 |

What it costs:
- **One person cheaper** (`people-trials.txt`): W then S, 4 m/s back after 1.33 s becomes 1.56 (0.5), 1.71 (1) and 1.74 (2). Poor joins, easy stick: 1.0% becomes 2.3, 2.1 and 3.2.
- **Posture half way to the middle** (`posture-trials.txt`): W then S, starts and steps the same. Side to side 0.8 s 26% poor instead of 33, easy stick 2.0% instead of 1.0. It is a change to the recordings: trunk and arms are tilted by one fixed amount a person, the legs untouched. I looked at no strips of it.
- **Size:** all are made bigger by 1.10 to 1.28, so size does not tell them apart much. Slowing the smaller ones was not tried.

## 4. Where nothing fits, with A2

24 minutes of thrown stick, 1,926 throws (`needs.js`, `needs.txt`). A poor join within 0.9 s of the throw: A 42%, A2 31%. "Weight" is how often times how bad, added over the feet; the whole table by foot is in the file.

| He goes at | Stick sends him | Throws with a poor join | Weight |
|---|---|---|---|
| 2.2 to 3.5 m/s | back at 135° | 50 to 85% by foot | 6.7 |
| over 3.5 | back at 135° | 30 to 34% | 6.1 |
| 0.7 to 2.2 | back at 135° | 56 to 77% | 3.4 |
| over 3.5 | right back | 34 to 39% | 3.2 |
| 2.2 to 3.5 | right back | 47 to 84% | 3.0 |
| 2.2 to 3.5 | 90° | 23 to 58% | 2.3 |
| 2.2 to 3.5 | let go | 65% | 2.2 |
| 0.7 to 2.2 | let go | 57% | 2.1 |
| standing | backwards | 79% | 1.7 |
| over 3.5 | let go | 26% | 1.5 |
| over 3.5 | 90° | 13 to 23% | 1.2 |
| 0.7 to 2.2 | right back, outside foot | 62% | 0.9 |

Speeds are our man's. A person of about 1.80 m runs about a tenth slower for the same.

## 5. How large the pool may grow

Chromium without a screen on this container's processor, ten men, each with his own thrown stick, a search every 0.12 s (`size.js`). Larger pools are copies with every joint moved up to 4 cm.

| Recorded | Data to load | In memory | Made ready in | A picture, ten men: mean | 95% under | 99% under | Pictures over 8 ms |
|---|---|---|---|---|---|---|---|
| 4.8 min (A2) | 4 MB | 19 MB | 0.6 s | 1.4 ms | 3.9 | 7.3 | 1% |
| 9.7 min | 8 | 38 | 1.2 s | 2.5 | 7.2 | 12.8 | 4% |
| 19.4 min | 15 | 77 | 4.5 s | 4.6 | 14.1 | 26.9 | 17% |
| 38.7 min | 30 | 154 | 8.7 s | 7.4 | 22.8 | 39.5 | 32% |

A picture at 60 a second has 16.7 ms for everything. Searches are not spread out here; when several men search at once, that picture is dear. The very first pictures took up to 165 ms while the browser warmed up. Copies are not new movement, so a real pool of that size may cost somewhat more or less. No drawing, no phone.

## Not checked

A pad, a phone, the page at full speed. HDM05, tennis, V-cut and football were not put in. Whether other weights would do more than recordings. Strips of the posture trials. Why the old pool's hard changes matter so little.

## For a checker

Data: CMU files as in 11; ACCAD `Male1Running_c3d`, `Male2Running_c3d`, `Female1Running_c3d`, and for `pool-all.js` also `Male2MartialArtsStances_c3d` and `MartialArtsWalksTurns_c3d`, from accad.osu.edu (CC BY 3.0, name the source). Then `repair.py` (one person at a time), `node build2.js GAME RAW BVHDIR`, `cmp.js`. Both pools are in the folder, so questions 1 and 2 need no download, only the game's `real-measure.js` (`GAME=...`).
