# 15 check: out of a set move

For CJ, in five lines:
1. The numbers were honestly made: their scripts give the same tables again, and my own code finds the same 180 in the recordings and mostly the same ways out at 70%.
2. One thing changes the picture: the data's stick goes over at once, like a key. With a thumb stick that takes 0.1 s, the 180 comes about 0.3 s later than the data says, and then it is slower than Trial A without it.
3. The "before 15%" window is short for a thumb: with a 0.1 s stick he must start by about 6 to 8% of the move, some 0.05 s after the leg starts out. After that he is held to 70%.
4. A, the plain fade, has a fault the data does not name: at 0.13 to 0.18 s after he is let out, a hand flies up to half a metre in one picture. It shows in 40 of 48 plays to the other side and half ahead.
5. The way C holds the foot is real (0 to 3 cm everywhere), but it takes about twice as long to 3.5 m/s in most directions. I steered with keys and looked at still pictures; nobody has yet used a thumb stick.

Written by the checker, 23 December 2026. Sections 1 to 6 were written from `15-data.md`, before `15-conclusion.md` was opened. Game: branch `motion-oneshot` at 2e70826. Scripts and output: `work/15-checker/`.

**Order kept:** page first (`seen-first.md`, pushed before any number), then my own numbers for questions 1 and 3, then their measuring scripts. To play their man I first had to read the man himself (`a-patch.js`, `a-set.js`) and the page's source.
**Seen by accident:** the first five lines of `14-check.md`, another topic's result, which I opened by mistake after all numbers below were made. One of them speaks of a hand that flips in another join. My finding on the hand was made before that. I also saw commit titles in `git log`.

## 1. What I saw on the page

Real key presses on `set-moves.html`, the clock stepped, a picture each 0.1 s, one jog (`strips/`). I did not compare the file with the published page.

- **The 180:** the same in A, B and C. He jogs on for about 0.3 s, the leg goes out, lands, he sinks, stays low side-on, drives back. It reads as a real plant.
- **To the side he was turning to:** A and B look alike: low, long, gone at once. C comes up, takes a small step, then goes, clearly later.
- **To the other side:** A and B go through a wide low stance. C stands up tall and turns on short steps, more a walk than a drive.
- **Ahead again:** A and B alike. C steps, more upright.
- **Let go:** A and B freeze in the lunge for as long as I looked (1 s). C pulls the foot in and comes to a half-bent stance. C is the better stop.
- **Crouch:** all three end in the same squat.
- On a 640-wide window the help text covers his head for part of the jog.

## 2. Question 1 rebuilt from the raw markers

My own code on fresh downloads, waist markers, no game code (`q1.py`, `q1.txt`). Theirs / mine:

| recording | whole s | leg lands % | body halts % | lowest % | hips turned at 70% |
|---|---|---|---|---|---|
| Female1 C17 | 1.43 / 1.38 | 12 / 13 | 43 / 51 | 47 / 52 | 154 / 161° |
| Male1 C17 | 0.83 / 0.88 | 37 / 38 | 69 / 75 | 74 / 76 | 96 / 93° |
| Male2 C16 | 0.74 / 0.76 | 22 / 24 | 57 / 57 | 71 / 71 | 51 / 54° |
| Football 8 | 0.94 / 0.95 | 27 / 29 | 64 / 65 | 35 / 37 | 76 / 80° |
| Football 9 | 0.91 / 0.90 | 23 / 28 | 67 / 66 | 25 / 25 | 58 / 59° |
| 135 Male1 C16 | **0.38 / 0.63** | 29 / 34 | 80 / never, slowest at 64 | **7 / 45** | |
| 135 Male1 C13 | 0.86 / 0.85 | 28 / 28 | 68 / 69 | 36 / 38 | |
| 135 Male2 C13 | 0.82 / 0.87 | 21 / 21 | 65 / 66 | 37 / 38 | |

- **The main facts stand.** At 15% the leg is in the air in seven of eight. The quick 180s halt at 57 to 75%, the deep one near the middle. At 70% the hips are 41 to 45 cm behind the foot in the quick ones (theirs 38 to 43).
- **The deep one's halt is less exact than 43%.** With the whole body's middle it is about 47%, with the waist markers 51% (`halt.py`). He creeps there, so the moment is soft.
- **The row Male1 C16 does not hold up.** It gives the hard foot 0.27 s on the floor. Topic 13 and its check both have 0.43 s, and I get 0.42 s. The move there is about 0.63 s, not 0.38, and 15 to 70% is 0.35 s, not 0.21. I did not find where it goes wrong; the feet of that clip were turned by `fixfeet.js` first.

## 3. The stick that goes over at once

The brief says the stick goes over in about 0.1 s. In `a-cases.js` and `cases.js` it jumps from one end to the other in a single picture. The data does not say so. It is right for keys, not for a thumb.

**Thrown back at a jog, Trial A's man, 16 moments each, middle (least to most)** (`why.js`):

| | s to 1.5 m/s back | s to 3.5 | goes on the old way m | leg starts out after s |
|---|---|---|---|---|
| at once, Trial A as it is | 0.87 (0.78 to 1.05) | 1.19 (1.13 to 1.41) | 1.35 | |
| at once, with the 180 | 0.82 (0.72 to 0.92) | 1.32 (1.22 to 1.41) | 1.31 | 0.04 (0.00 to 0.14) |
| in 0.1 s, Trial A as it is | 0.91 (0.88 to 1.00) | 1.24 (1.20 to 1.45) | 1.52 | |
| **in 0.1 s, with the 180** | **1.14 (0.88 to 1.31)** | **1.64 (1.38 to 1.80)** | **2.14 (1.51 to 2.49)** | **0.32 (0.09 to 0.48)** |

- At once, I get the data's numbers. With 0.1 s, the brief's "leg on its way within 0.25 s" is missed in the middle case. Throwing later in the jog gives the same.
- Likely cause, from reading `a-set.js`: the 180 is asked for only when the stick is 70% of the way over. Until then Trial A's search hears a half-way stick and may start to brake, so the next good moment is further off. I did not test a cure.

**How late can he still break it off?** (`more.js`, 8 throws a case, way B, second stick):

| second stick goes over in | to a side | ahead again or let go |
|---|---|---|
| at once | any time to 15% | any time to 15% |
| 0.05 s | up to 10%, half at 12% | up to 10% |
| 0.1 s | up to 8% | up to 6% |

Later than that he is held to 70%: 0.6 to 0.8 s from the stick to 1.5 m/s.

## 4. Question 3 rebuilt, with moments of my own

The stick changes at 45% (they: 60%), goes over in 0.1 s, 16 throws a case, both feet. He leaves at 70% (`q3.js`, `late45.txt`). Middle values, theirs / mine:

| to | way | s to 1.5 | s to 3.5 | foot slides on the floor cm |
|---|---|---|---|---|
| turn side | A | 0.12 / 0.13 | 0.38 / 0.38 | 40 / 41 |
| | B | 0.11 / 0.12 | 0.39 / 0.39 | 30 / 29 |
| | C | 0.34 / 0.36 | 0.82 / 0.83 | 1 / 2 |
| other side | A | 0.23 / 0.25 | 0.43 / 0.48 | 29 / 29 |
| | B | 0.13 / 0.15 | 0.65 / 0.53 | 0 / 0 |
| | C | 0.19 / 0.19 | 0.77 / 0.78 | 0 / 0 |
| half ahead, turn side | A | 0.13 / 0.16 | **0.38 / 0.73** | 26 / 28 |
| | B | 0.13 / 0.11 | 0.38 / 0.47 | **23 / 0** |
| | C | 0.16 / 0.18 | 0.55 / 0.57 | 3 / 3 |
| half ahead, other side | A | 0.20 / 0.22 | 0.48 / 0.49 | 56 / 49 |
| | B | 0.21 / 0.20 | 0.49 / 0.49 | 4 / 1 |
| | C | 0.20 / 0.20 | 0.82 / 0.83 | 2 / 2 |
| ahead (another 180) | A | 0.15 / 0.17 | 0.38 / 0.39 | 41 / 37 |
| | B | 0.16 / 0.17 | 0.39 / 0.40 | 17 / 12 |
| | C | 0.18 / 0.20 | 0.82 / 0.83 | 3 / 3 |

- Plain back, from 70%: 0.18 / 0.68 s, theirs 0.17 / 0.67.
- The throw's moment hardly matters here, because all plays leave with the same picture. **What matters is when the stick changes.** That is why two cells move.
- **A stick that changes after 70%** is not in the data. At 72%, C needs 0.43 to 0.51 s to 1.5 m/s in every direction but ahead (0.26 s), against 0.18 to 0.36 s above. A and B need 0.13 to 0.28 s. He has begun to drive back, and C has to undo it.

**The hand that flies, way A** (`jump.js`, `wrist.js`). 0.13 to 0.18 s after he is let out, a wrist moves up to 39 cm and a fingertip up to 57 cm in one picture. It happens in 16 of 16 plays half ahead to either side and 8 of 16 to the other side. B and C have none over 15 cm in those directions when the stick changes at 45%. After 72%, C has a smaller one half ahead to the turn side (14 to 27 cm). Their own table has the trace, a jerk of 26.6 cm at the wrist in `a-late.txt`, but the data does not mention it. "Never in A or C" in section 7 is true only of the one random minute they played.

## 5. Before 15%, let go, tapped, ten in a row

- **Break-offs at 3, 8 and 12%, stick at once** (`early-key.txt`): the same picture as the data. To the turn side A 0.33 to 0.42, B 0.16 to 0.27, C 0.30 to 0.40 s to 1.5 m/s. To the other side A 0.62 to 0.69, B 0.16 to 0.30, C 0.30 to 0.54. B is quickest. A pushes hardest, 40 m/s² to the turn side, about four times a plain jog.
- **Let go early:** the long "2.5 to 3.3 s" is indeed a later small shift. He is first under 0.3 m/s after 0.6 to 0.8 s in all three ways. From 70% the same shift makes A and B move again about 2.5 s later.
- **Tapped:** the data did not run it. I did: aside at 30% for 0.12 s and back. No joint differs from the plain 180 at all. The claim holds up.
- **Ten throws, my own dice, 12 runs** (`ten.js`): 61 to 62 of 120 become a 180 at once, 52 to 57 with a 0.1 s stick. The wait's middle goes from 0.07 to 0.10 s up to 0.17 to 0.18 s. Off the line at most 2.0 to 2.8 m, against their 1.6 to 1.7. Legs crossed most: B 28 cm, C about 60 cm, as theirs.

## 6. Mistakes and gaps, and table by table

1. The stick's speed (section 3) is not told, and it touches every time counted from the first throw or from a break-off.
2. Each case in tables 2 and 3 is one play. Within a table, differences under about 0.1 s mean nothing, and s to 3.5 can double.
3. The hand in A is left out.
4. The note in `near.js` says 27 clips; the output says 83. The 83 is right.
5. "Not tried: a sprint" is said plainly, so half of the brief's first wish in question 3 is open.

| Part of 15-data.md | Verdict |
|---|---|
| 1. Each recording | holds up, except the row 135 Male1 C16, which does not |
| 1. Tenths of Male1 C17 | holds up: speed, turn and hips behind the foot the same within about a tenth of the move |
| 1. Another place for the two ends | holds up with a warning: their script gives the same output and the averages are right; jogger only, one play each |
| 2. Before 15% | holds up with a warning: true for keys; a thumb has about half the window |
| 3. From 70%, Trial A | holds up with a warning: single plays, stick changed at 60% only, the hand in A not named |
| 3. Jogger | holds up as printed; I only ran their script again |
| 3. Nearest recorded picture | not rebuilt; the data's numbers are those in the output |
| 4. Small answer inside the lock | holds up as printed, jogger only; the tap is now tested on Trial A |
| 5. Bump | holds up as printed; I only ran their scripts again |
| 6. The search let loose, a plain throw | **does not hold up for a thumb stick**: the 180 is then slower than Trial A as it is, not equal. For keys it holds up |
| 7. Two and ten in a row | holds up with a warning: shares and crossing the same, drift can be larger |
| The page | holds up: no errors with keys, all three ways leave as described |

**Not checked:** a gamepad or a thumb, phone size, the published page, bumps with my own code, the jogger with my own code, how any of it feels.

## 7. Against the conclusion

Written after the parts above were pushed, with `15-conclusion.md` open for the first time.

| Its answer | Does the data support it? |
|---|---|
| CJ's rule works; in the quick 180s 15% is "leg in the air", 70% "just stopped" | **Yes**, for what the body does; the halt lies at 57 to 75% in my rebuild. **As a rule for the thumb, only partly:** the early window is about 0.05 s with a 0.1 s stick, so he will often feel held although he answered at once. A way to count the stick from when it starts to move should be tried. |
| Tie the ends to the moments, not the numbers | **Reasonable.** The deep 180 lands at 12 to 13% and halts well before 70%: 43% by their count, 47 to 51% by mine. It rests on that one recording. |
| "Locked for a third of a second after he is ready" in the deep one | **Partly.** 0.27 to 0.38 s, depending on where the halt is put. |
| Keep 15%, do not wait till the leg lands | **Weakly.** One play a case, on the jogger only. |
| Before 15% on Trial A: B | **Yes.** Quickest from 16 moments too. Its "0.15 to 0.35 s" is for a key; I saw up to 0.40 s. |
| "Straight ahead again, all three just jog on" | **Yes for keys** and for a stick that comes early enough. |
| From 70%: B's movement with C's foot | **An idea, not a result**, and it says so. The parts are right: B is quick, C holds. In C, holding the foot goes with standing up and being late, so whether both can be had is open. |
| A stop and a crouch: C | **Yes for the stop**: numbers and my own look agree. **For the crouch weaker**: all three looked alike to me, and B's foot slides 3 cm. |
| A plain fade is out | **Yes, and more so:** besides the sliding foot, a hand flies up to half a metre in one picture. |
| Nothing recorded pushes out to the other side | **As far as the 83 ACCAD clips go.** The other sources were not searched. |
| Reading only the stick at 70%, a tap is harmless | **Yes**, now tested. A stick that comes just after 70% was not looked at: there C is late. |
| Head and shoulders only, no lean | **Partly.** It shows at once to the turn side and ahead. To the other side the data says 0.29 s, no better than nothing, and the conclusion leaves that out. The lean does help there: 0.10 to 0.13 s. So "leave it out" is not what the table says, if being seen at once is the aim. |
| A bump: give up from about 1 m/s | **A choice.** The line was set, not found, as the data says. |
| "The 180 does not make the turn quicker: both about 0.7 to 0.9 s" | **Only for a key.** With a 0.1 s stick the 180 is slower: 1.14 against 0.91 s. |
| Wait "usually about 0.1 s, at most 0.4 s" | **For a key.** With a 0.1 s stick the middle is nearly 0.2 s, and the leg starts 0.32 s after the thumb. |
| Drift up to 2.2 m, crossed legs rare | **Yes**; drift up to 2.8 m in my runs. |

**First thing to put right before CJ judges it with a pad:** what the man does while the stick is still on its way over. On the page with keys he gets the good case; with a pad he may get the slower one.
