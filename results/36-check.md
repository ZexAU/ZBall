# 36: V with his head up and a loose off arm, the check

1. The head holds up: nose and face 4 to 5 below level standing, walking and running, where V has 17, 29 and 16. In the unnamed films the two mended men never seem to look at the ball, V does.
2. V is untouched: ball, legs, trunk and shoulders are 0.000000 mm apart in my own 180 s of wild stick.
3. The free arm's sizes hold up (running 81 cm to and fro, elbow 56), but **its timing does not: it comes about 0.13 s behind the leg.** With his own knee furthest forward the hand is 20 cm ahead of the shoulder; player 102's is 48 cm behind it.
4. So in a steady run the free hand is in or at his thigh: the fingertips 11% of the time, V 0%. The data's table counts only the wrist, and only in wild play.
5. Head and arm still have faults at a few moments: the arm leaps when a hand change starts (up to 25 m/s in one step), and the neck's skin creases in a fast turn from a stand. No person has judged any of this, and I saw strips, not a running film.

## How it was checked
- Order: the mixed films first (notes pushed in `work/36-checker/blind.md` before the key was opened), then my own code, then the researcher's scripts, last the conclusion. Before my numbers I read only `men36.js` and `men33.js`, to know how to drive the men, and the Mediator's two scripts.
- Game 3d6ba2c. My sticks and seeds: 24 s each standing, walking, running, and 6 times 30 s wild (`run.js`, `look.js`, `look2.js`, `turns.js`, `body.js`, `lag.js`, `phase.js`, `rec.js`; output in `work/36-checker/out/`).
- The researcher's leap, turn, faults, nose, arm102 and table scripts give the saved outputs again, letter for letter.

## The films, without names
All 21 men named rightly from the pictures (7 films, 3 men). What I wrote before the key:

| man | does he look at the ball | the free arm |
|---|---|---|
| V | standing and changing hands: yes, head cocked over to it. Walking: at the floor before his feet | standing folded before the hip, still; running folded tight at the chest, pumping up and down |
| head up | no, level | as V |
| head up, loose arm | no, level | hangs a little out and open; walking and running it swings from behind the hip to the front |

Most at ease: the man with both in stand, walk, run, about, stand-about and run-hands. In `hands` (changes standing) the man with the head alone, by a little: with the loose arm the free hand is held out ahead, nearly straight, at hip height at about 1.8 to 2.1 s, like a man feeling his way.

## Table by table

| data | verdict | mine |
|---|---|---|
| 1. The nose is tipped down | **holds up with a warning** | 09: 5, 143: 16, 104: 18, 16: 19, 127: 21, 102: 22; middle of the six men 18. The angle neck, head, nose is 80 to 82 in all of them, so the nose is no measured point: right. The face as drawn is 9 lower: right. But "about 20" is six men from 5 to 22, and it can't be split into skeleton and real gaze. The data says so in its text; its first five lines do not |
| 2. What the head does | **holds up** (read in the code) | 69, 80, 544 and 54 are in `up36.js` as told |
| 3. Head | **holds up** | the same to the degree. Angle to the ball: I measured from the face as drawn, 90 / 82 / 76, and for V 55 / 52 / 61 where the data has 63 / 61 / 70 from the nose |
| 3. Free arm, sizes | **holds up** | standing 46 / 16, 9 and 11 cm; walking 54 / 28, 78 and 28; running 56 / 27, 81 and 27. 102 running 54 / 47, 91 and 38; walking 58 / 58, 98 and 43 |
| 3. "Against the leg of its own side" | **does not hold up** for what is seen | see below |
| 4. V untouched | **holds up** | 0.000000 mm |
| 4. Arm with the ball | **holds up with a warning** | at most 3.3 cm, not 1.46, in my sticks; over 0.5 cm only in the first 4 steps (0.03 s) after a catch |
| 4. Head's speed | **holds up with a warning** | 99%: 543, the same; most 747, not 593. The 544 is a limit on its own turning, not on what is seen |
| 4. Leaps | **holds up** | 99 / 99.9% / most: 5.3 / 9.2 / 25 against V's 5.6 / 10.6 / 42. So fewer in all, but new ones: 14 over 13 m/s where V has at least 3 less, most in the first two steps after the ball leaves the hand for a change; the worst 25 where V has 4 |
| 4. Wrist in the thigh | **does not hold up** as a measure of the hand in the leg | see below |
| 4. Elbow the wrong way | **holds up** | 0.9%, V 0.5% |
| Turns | **holds up with a warning** | the new head is first in 24, 24, 24 and 7 of 24. The table leaves out V's own count, which `turn-F.txt` has: 19, 24, 18 and **15 of 24**. In a 180 from a stand the mend made the head first less often than V's, not more (mine: 18 to 7) |
| 5. V's other faults | **holds up** | the 180 goes backward in 5 of 24 at my moments, 3.9 to 4 m each. The push and shoulder numbers I only ran again, with the researcher's script |
| 6. Page | **holds up** | built again from the scripts with the commit named, tried in the same kind of frame: every key, button and pad control changed the picture, no errors, each letter is the man meant. I did not open the published page |

## The arm runs late
The pull aims against the leg, but the spring that carries it brings the hand 0.13 s later. A stride's swing one way lasts only about twice or three times that.

| running | hand ahead of the shoulder, own knee furthest forward | own knee furthest back | hand against foot |
|---|---|---|---|
| player 102 (13 and 15 peaks, few) | **-48 cm** | 11 | hand 0.08 s before the foot |
| V | 24 | 29 | hardly swings |
| loose arm | **20 cm** | 3 | hand 0.13 s after the foot |

So where 102's hand is far back as his knee comes up, ours is in front: arm and knee of the same side come forward nearly together. In `run.mp4`, front view, the free hand sits on the rising thigh for several pictures of each stride. That is measured. That it is the spring's lag, and not the aim, I take from the code; I did not try a mend.

**The hand in the leg** (within 8 cm of a thigh's middle line, either thigh, share of the time)

| | V, wrist / palm / fingertip | loose arm |
|---|---|---|
| standing | 0 / 0 / 0 | 0 / 0 / 0 |
| walking | 0 / 0 / 0.1 | 0.3 / 1.0 / 1.9 |
| **running straight** | 0 / 0 / 0 | **1.9 / 7.9 / 11.1** |
| wild | 1.4 / 1.1 / 1.1 | 2.5 / 3.3 / 2.9 |

8 cm is the data's own measure, about the thigh's half width; I did not test the drawn skins against each other.

## Mistakes in the scripts
- `leap36.js` counts the thigh by the wrist alone, and no script counts it in a steady run.
- `up36.js` keeps the hand 20 cm from the thigh only in the place it aims at, not where the arm really is.
- `turn36.js` prints V's "head first"; the data leaves it out.
- No others found that change a number.

## Also seen
- `stand-about` at 1.0 s: with the head far round before the chest, the neck's skin folds into sharp creases. V has none there.
- Standing, the neck is bent back against the trunk 31 in the middle and 44 in one of ten (V 30 and 33). In wild play it stands at its stop, 54, at least 1% of the time.

## Not checked
The published page, Firefox, a real pad, the two sources on what handlers do with their eyes, and the films as moving pictures.

## Against the conclusion
(Written after the part above was pushed.)

| answer | does the data support it |
|---|---|
| V no longer watches the ball; he looks where he goes | **Yes.** Films, my numbers and the code agree |
| Everything else is V | **Yes**, 0 apart. Just after a catch the arm with the ball is off by up to 3.3 cm for 0.03 s |
| "The free arm swings when he runs"; "close to player 102's: as wide, elbow as bent" | **Only in width and bend.** In time it is not 102's: the hand is in front when the knee of its own side is, and lies in the thigh for part of each stride. The conclusion does not mention this |
| The least trusted part is the standing arm | **Not supported as the order.** Standing it is clean and I found it the most at ease in the films; by the numbers the running arm is the weaker one. Changing hands standing it does look put on |
| Every face is drawn about 9 too low | **Yes** (17 in BallPlay's men by the data, which I did not rebuild) |
| ... and probably 10 to 20 more; tip all faces up by some 20 | **Open.** The six men run from 5 to 22 and nobody knows where their eyes were. It is marked as an estimate, and a trial would settle it. Nine is proved, 20 is not |
| V's folded arm is the stiff arm CJ means | A fair guess: 113 degrees and nearly still. Only CJ can say |
| The arm sometimes jerks when a hand change starts, V's own harder at its worst | **Yes**: 25 against 42 m/s |
| Don't mend the dipping shoulder | The 1.3 of 12 cm came out again with the researcher's script. That it is the slinkiness is a reading, as is the whole cost table: nothing was tried, and it says so |
| Next: if CJ takes Z, mend only the 180 | **I would put the running arm's timing first**: it is part of this mend, not one of V's old faults |
