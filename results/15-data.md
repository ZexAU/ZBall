# 15 data: out of a set move

For CJ, in five lines:
1. The 180 was put into Trial A's man and into the game's jogger, with three ways out of it each. 0 to 100% is measured in eight recordings.
2. At 15% the leg is still in the air in seven of the eight. In the quick 180s the body comes to its halt at 57 to 69% of the move, in the slow deep one at 43%.
3. Let out at 70% on Trial A's man: under way (1.5 m/s) after 0.11 to 0.34 s and at 3.5 m/s after 0.38 to 0.82 s, depending on the way out and the direction.
4. The foot he stands on slides 26 to 56 cm in the plain fade when he runs off, 0 to 30 cm when the search is let loose, 0 to 3 cm when the next step is worked out.
5. All of it is scripted sticks, one play a case unless a count is given, and strips looked at. Nobody steered it by hand. The meaning is in 15-conclusion.md.

Studied: `motion-oneshot` at 2e70826; Trial A as in `work/11-researcher/` on lab. All scripts and output are in `work/15-researcher/`. Recordings: ACCAD Male1, Male2, Female1; football (PP11 trials 8 and 9, legs and hips only); CMU through Trial A's pool.

The brief was changed while I worked: Trial A became the first man to try. The jogger's part was made before that and is kept as the second man.

**Seen by accident:** titles of commits in `git log`, and a few mentions of `docs/` in comments in the code. I opened none of those files. I also used topic 12's page source for the court drawing. That source was not on the brief's list.

## Method

- **0%** = the leg that goes out passes the hips; **100%** = that foot leaves the floor after the push. Found by `tenths.py`, output `tenths.txt`.
- Male1's right foot sat 10 to 14 degrees wrong in the recording's skeleton. `fixfeet.js` turns it back; without that its contacts are missed.
- **The set move** is Male1 C17 and its mirror image, so either foot can be kicked down. It is the upright, quick one: 0.83 s.
- **On Trial A's man** (`a-patch.js`, `a-set.js`): 11's files are unchanged. The 180 is added to the pool, but the search cannot find it. Thrown back over 137° at more than 2.8 m/s, the piece that plays runs on for up to 0.4 s, to the moment and foot that fit best. Then the 180 plays without search.
- **On the jogger** (`set-man.js`): the same move, started when the leg passes the hips.
- **Let go** counts after 0.08 s in the middle, because a stick thrown over also passes the middle. For the 15% the moment he let go counts.
- **The numbers** (`a-cases.js`, `cases.js`): "under way" is 1.5 m/s along the stick, for good, from the moment he is let out. "Push" is the change of the hips' speed over 0.05 s; for scale, the jogger's plain jog shows 9.3 m/s².

| | A | B | C |
|---|---|---|---|
| Before 15%, Trial A | leg finishes as a jog step the old way, then the search hears the stick | the search hears it at once | the landing of the leg that is out is worked out |
| Before 15%, jogger | the same, then the jog hears the stick | the jog is bent at once, leftover dies out | the landing is worked out |
| From 70%, Trial A | search picks; old and new are mixed 0.25 s; feet not held | search picks; leftover dies out; feet held | the next landing is worked out: place, time, hips, arms |
| From 70%, jogger | the recorded start, mixed 0.25 s, feet not held | the recorded start at once, leftover halves every 0.1 s, foot held | the next landing is worked out |

## 1. Each recording (`tenths.txt` has every tenth)

| recording | whole s | 15 to 70% s | leg lands | body halts | lowest | other foot down |
|---|---|---|---|---|---|---|
| Female1 C17, deep | 1.43 | 0.78 | 12% | 43% | 47% | 25 to 71, 75 to 80% |
| Male1 C17 | 0.83 | 0.46 | 37% | 69% | 74% | to 69%, from 82% |
| Male2 C16 | 0.74 | 0.41 | 22% | 57% | 71% | to 52%, from 98% |
| Football 8 | 0.94 | 0.52 | 27% | 64% | 35% | to about 27% |
| Football 9 | 0.91 | 0.50 | 23% | 67% | 25% | 6 to 30% |
| 135, Male1 C16 | 0.38 | 0.21 | 29% | 80% | 7% | from 91% |
| 135, Male1 C13 | 0.86 | 0.47 | 28% | 68% | 36% | 9 to 32, 48 to 54, from 94% |
| 135, Male2 C13 | 0.82 | 0.45 | 21% | 65% | 37% | to 28, 47 to 88% |

Male1 C17, the one used, tenth by tenth (speed is along the way he came; "behind" is hips behind the planted foot):

| % | feet down | speed m/s | hips turned | hips behind the foot cm | hips high cm |
|---|---|---|---|---|---|
| 0 | rear | 2.6 | 0° | 7 | 93 |
| 10 | rear | 1.9 | 12° | 35 | 90 |
| 20 | rear | 1.6 | 31° | 61 | 92 |
| 30 | rear | 1.4 | 67° | 68 | 91 |
| 40 | both | 1.3 | 91° | 61 | 86 |
| 50 | both | 0.9 | 92° | 51 | 83 |
| 60 | both | 0.4 | 95° | 45 | 83 |
| 70 | front | -0.1 | 96° | 43 | 83 |
| 80 | front | -0.6 | 98° | 46 | 83 |
| 90 | both | -1.2 | 109° | 55 | 85 |
| 100 | new one | -1.7 | 124° | 67 | 86 |

At 70% the hips are 38 to 43 cm behind the planted foot in all the 180s but Female1's, where they are 5 cm ahead of it. They have turned 154° (Female1), 96°, 51°, 76° and 58° (football 9).

**Another place for the two ends** (jogger, way C; `both.js`, `both.txt`). Rows are the average of side, other side and ahead:

| recording, let out at | held after the start s | speed he leaves with | s to 3.5 m/s |
|---|---|---|---|
| Male1, 70% (just past the halt) | 0.58 | 0.23 | 0.54 |
| Male1, 60% | 0.50 | 0.54 | 0.54 |
| Male1, 50% | 0.42 | 1.30 | 0.57 |
| Female1, 70% | 0.99 | 1.08 | 0.51 |
| Female1, 45% (just past the halt) | 0.64 | 1.40 | 0.51 |

Breaking off at 20, 30 and 36% instead of 15% (the leg lands at 37%), jogger, way C: sideways 1.5 m/s after 0.26 to 0.33, 0.39 to 0.40 and 0.24 to 0.44 s, against 0.23 to 0.26 s at 15%. The largest one-picture jerk of a joint is 21 cm at 36%, 8 cm at 15% (sideways).

## 2. Before 15%

Trial A's man (`a-early.txt`; 5, 10 and 14%, both sides), seconds to 1.5 / 3.5 m/s after the stick:

| stick | A | B | C |
|---|---|---|---|
| ahead | never under 1.5 | never under 1.5 | never under 1.5; 3.5 after 0.23 to 0.32 |
| the way he would have turned | 0.32 to 0.33 / 0.61 to 0.63 | 0.15 to 0.33 / 0.38 to 0.63 | 0.33 to 0.39 / 0.63 to 0.68 |
| the other side | 0.59 to 0.62 / 0.99 to 1.01 | 0.17 to 0.35 / 0.38 to 0.61 | 0.28 / 0.88 |
| hardest push, sideways, m/s² | 13 to 35 | 14 to 24 | 11 to 15 |

Let go, first standing: B 0.57 to 0.61 s. A stands in 0.92 s once; in the other runs of A, and in all of C, the measure gives 2.5 to 3.3 s. On the strip C is down and still by about 0.4 s, so there the measure catches a later small shift. I did not separate the two.

Jogger (`early.txt`): sideways A and B 0.53 to 0.73 / 0.76 to 0.92 s with a push of 19 m/s²; C 0.19 to 0.26 / 0.57 to 0.84 s with 11 to 13. Let go: A and B 0.98 to 1.00 s, C 0.87 to 1.19 s. A and B look the same on the strip (`strips/early.jpg`).

## 3. From 70%

He leaves with 0.2 m/s, hips 83 cm high and 96° turned, on the front foot. "Turn side" is the side he was turning to. "Another 180" is the stick ahead again.

Trial A's man (`a-late.txt`, `strips/a-late.jpg`): s to 1.5 / 3.5 m/s; how far the foot he stands on slides in the first 0.25 s; hardest push.

| to | A | B | C |
|---|---|---|---|
| back | 0.17 / 0.67; 1 cm; 17 | the same | the same |
| turn side | 0.12 / 0.38; 40 cm; 14 | 0.11 / 0.39; 30 cm; 17 | 0.34 / 0.82; 1 cm; 15 |
| other side | 0.23 / 0.43; 29 cm; 14 | 0.13 / 0.65; 0 cm; 24 | 0.19 / 0.77; 0 cm; 15 |
| half ahead, turn side | 0.13 / 0.38; 26 cm; 14 | 0.13 / 0.38; 23 cm; 15 | 0.16 / 0.55; 3 cm; 15 |
| half ahead, other side | 0.20 / 0.48; 56 cm; 12 | 0.21 / 0.49; 4 cm; 25 | 0.20 / 0.82; 2 cm; 10 |
| another 180 | 0.15 / 0.38; 41 cm; 12 | 0.16 / 0.39; 17 cm; 12 | 0.18 / 0.82; 3 cm; 11 |
| stop | wide lunge, held; 8 cm | wide lunge, held; 0 cm | foot stepped in, 0.37 s; 0 cm |
| crouch | 23 cm | 3 cm | 0.37 s; 0 cm |

- "Back" is the recording itself running on to its next landing, then the search.
- What the search picks (A and B): 102_25 and 102_26 to the sides, 102_27 ahead, 102_24 for the stop. C lands into 102_32, 102_11 and 102_15.
- **Not tried:** a sprint. Neither man has one; "back" is at the jog's 4.5 m/s.
- Crouch is one picture (Male1 C26), not a recording that plays.

Jogger (`late.txt`): back 0.17 / 0.61. Sideways and ahead A and B 0.15 to 0.22 / 0.43 to 0.50, C 0.20 to 0.23 / 0.50 to 0.62. The foot slides 21 to 56 cm in A, 0 to 1.4 in B and C. Legs cross for 0.3 to 0.4 s in C to the other side and ahead.

**Nearest recorded picture to go on from**, in 83 ACCAD clips and their mirrors (`near.js`, `near.txt`; average distance of joints with their speed counted in, my own measure). Under about 17 cm looked usable to me.

| leaving at | back | turn side | other side | ahead | stop | crouch |
|---|---|---|---|---|---|---|
| 15% | 18 (itself another take) | 20 | 27 | 24 | 21 | 26 |
| 70% | itself; else 17 | 20 | 37 | 24 | 15 | 14 |

## 4. Held or tapped, and a small answer inside the lock (jogger only, way C; `small.txt`)

The stick changes at 36% and stays; he is let out at 70%.

| | first 3 cm he differs from a man whose stick stayed back | 1.5 m/s after 70%, turn side / other / ahead |
|---|---|---|
| nothing inside the lock | 0.29 s | 0.21 / 0.23 / 0.20 |
| head and shoulders to the stick | 0.02 s (turn side), 0.01 (ahead) | the same |
| and 5 cm of lean from 40% | 0.02, 0.13 (other side), 0.01 | 0.20 / 0.23 / 0.21 |
| and 10 cm | 0.02, 0.10, 0.01 | 0.20 / 0.23 / 0.20 |

With head and shoulders alone, "other side" shows no early difference (0.29 s): by then he already looks that way. The push stays the same (11 to 12 m/s²).
**Tapped:** a stick thrown aside and back before 70% gives the plain 180, because only the stick at 70% is read. That follows from the code; I ran no separate case. Not tried on Trial A, and not on the page.

## 5. A bump at 30, 50 and 60%, from four sides

At 0.7 m/s and more the set move is given up. That line is my setting, not a finding.

| hit m/s | jogger (`bump.txt`): a catching step is worked out | Trial A (`a-bump.txt`): the search is let loose |
|---|---|---|
| 0.5 | plays on, hips 2 cm off; back under way 0.26 to 0.51 s | plays on; 0.25 to 0.50 s |
| 1 | hips pushed 6 to 41 cm; 0.47 to 0.68 s | 0.13 to 1.00 s |
| 1.5 | 14 to 52 cm; 0.45 to 0.71 s | 0.07 to 0.73 s |
| 2.5 | 32 to 75 cm; 0.38 to 0.76 s; push 20 to 36 m/s² | 0.00 to 0.93 s; push 24 to 52 m/s² |

The push includes the hit itself. Trial A's bump strips were not made; the jogger's are in `strips/bump.jpg`.

## 6. The search let loose, in Trial A

This is way B in the tables of 2 and 3. A turn thrown at a jog, seven moments 0.1 s apart (`a-plain.txt`):

| | to 1.5 m/s back, s | to 3.5 | goes on the old way m |
|---|---|---|---|
| Trial A as it is | 0.80 to 0.92 | 1.12 to 1.26 | 1.27 to 1.45 |
| with the 180 in it | 0.72 to 0.92 | 1.22 to 1.42 | 1.06 to 1.65 |

With the 180 he waits up to 0.12 s for the right foot in these seven.

## 7. Two in a row, and ten at random moments

| | Trial A, B | Trial A, C | jogger, B | jogger, C |
|---|---|---|---|---|
| runs of two / of ten | 20 / 8 | 20 / 8 | 40 / 12 | 40 / 12 |
| throws of the ten that became a set move | 57 of 80 | 53 of 80 | 71 of 120 | 70 of 120 |
| kicked down left / right (ten) | 31 / 26 | 33 / 20 | 39 / 32 | 32 / 38 |
| wait for the foot, middle / most, s (ten) | 0.08 / 0.40 | 0.08 / 0.38 | 0.12 / 0.35 | 0.13 / 0.37 |
| after the last throw to 1.5 m/s, middle / most (ten) | 1.16 / 1.25 | 1.02 / 1.13 | 0.86 / 1.11 | 0.91 / 1.10 |
| furthest off the straight line, m, two / ten | 0.96 / 1.63 | 1.08 / 1.69 | 0.73 / 2.21 | 0.73 / 1.57 |
| legs crossed, % of the time (ten) | 1.0 | 1.9 | 3.4 | 4.8 |
| most crossed cm (ten) | 27 | 61 | 39 | 36 |
| planted foot slides at most cm | 0.1 | 0.1 | 1.5 | 1.5 |

Files: `a-many.txt`, `many.txt`. The throws that did not become a set move came while he was too slow or still in the last one.

A random stick for 60 s on each way (`a-fuzz.js`, `a-fuzz.txt`): no broken numbers. A joint moved over 15 cm in 1/120 s twice in B, never in A or C.

## The page

`set-moves.html`, built by `page-build.js` from `page.template.html`. Tested by `page-test.js` in headless Chromium with real key presses at computer size, and looked at in phone size: no errors, all three ways left the 180 at 70%. A gamepad and a real thumb were not tested. `page-jogger.html` is the same page with the jogger; it is not published.

## How sure

- **Sure:** the marks of question 1 to about one tenth of a move, and that feet hold in C.
- **Fairly sure:** the order of the ways within a table. Each case is one moment of one jog; topic 11's check found that the same throw can give half to double in Trial A.
- **Not checked:** other set moves than the 180, other speeds than a jog, how any of it feels in the hand.
