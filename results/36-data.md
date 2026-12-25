# 36: V with his head up and a loose off arm, the data

1. The page is "With the ball 2" (private, in ZBall > Play now): https://claude.ai/artifact/Vc3or8uCBBSjioWaNb9d5w . Three men, letters K, N and Z. It keeps your whole visit by itself.
2. The head: our skeleton's nose does point down, about 20 degrees in men who run straight on, and the game's body draws the face another 9 lower. Now the face is 4 to 5 below level.
3. The free arm: running, the hand now swings 81 cm to and fro with the elbow at 56 (V: 11 cm at 113; player 102: 86 cm at 53).
4. Ball, legs, trunk and answer to the stick are V's: 0.000000 mm apart in 180 s of wild stick.
5. The page was tried in a browser set up like claude.ai's, with a made-up pad. Not in Firefox, not with a real pad, and no person has judged the men.

No interpretation here. Which letter is which is in `36-conclusion.md` and `work/36-researcher/lot.json`: a checker opens neither before the films.

## What was studied
- Game: branch `motion-oneshot`, 3d6ba2c, read only. V = Ball trial F (`men33.js` 'F'). Scripts and raw output: `work/36-researcher/` (README there). 120 steps a second, node 22.
- The page is the build of the commit in `page-commit.txt`.
- **How it is built** (`up36.js`): V takes his step as always. Then head and off arm are laid over his joints, and nothing goes back into him or the ball. With both off it hands V's joints on untouched.

## 1. Is the nose tipped down? (`nose.js`, `nose.txt`)
Moments in which a man surely looks ahead: no ball, faster than 3 m/s, path straight, nose within 20 degrees of where he goes. Degrees below level, middle (10% to 90%).

| | nose | face as drawn | n |
|---|---|---|---|
| 09 | 5 (4 to 8) | 14 (13 to 17) | 80 |
| 143 | 16 (8 to 20) | 25 (18 to 29) | 98 |
| 104 | 18 (13 to 23) | 26 (22 to 32) | 42 |
| 16 | 18 (15 to 28) | 27 (23 to 37) | 255 |
| 127 | 21 (15 to 28) | 30 (23 to 37) | 332 |
| 102 | 22 (4 to 30) | 31 (12 to 40) | 55 |

- **The nose is no measured point of its own.** The angle neck, head, nose is 81 to 82 degrees in every CMU picture (72 to 73 in BallPlay). So it says only how far the neck leans, and a neck leans forward in a man who looks level.
- **The game draws the face lower than the nose says.** `fullbody.js` sets the face at right angles to the line neck to head, 9 degrees below the nose in CMU men, 17 in BallPlay's. V as drawn: standing 26, walking 40, running 25 below level, not 17, 29 and 16.
- How much of the 20 is the skeleton, and how much the man really looking at the floor ahead, can't be told from these: no recording says where the eyes were. Runner 09 has only 5.

**What good handlers do with their eyes.** Jr. NBA (jr.nba.com/how-to-dribble-a-basketball): "Keep your head up and your eyes on the game. Don't look at the ball." and "Use your body and your non-dribbling arm to shield the ball from defenders." I read it through a tool's summary. A review of eye-tracking in basketball (PMC12025553, not read to its end) gave only a study of defenders; I found no measured one of the man with the ball.

## 2. What the head does now
- With the stick: he looks where it points. Standing: at the basket if it is within 63 degrees of his front, else straight ahead. The page draws no basket; its place is that of the court's lines.
- At the ball only when a flight is nearly lost (loose, second bounce, over 0.75 s in the air, or over 55 cm out of reach), about half a second, then not again for 1 s.
- Neck: at most 69 degrees against the chest as a target (80 as a stop), at most 544 degrees a second by its own turning, and 54 degrees back against the trunk. These limits are my choice, not from a source.

## 3. The tables of the brief (`table36.js`, `table.txt`)
Steady stick, 20 s each, the Mediator's sums. Head up alone has the arm of V.

| head | V as he was | head up | head up, loose arm |
|---|---|---|---|
| nose below level: standing | 17 (12 to 25) | 4 | 4 |
| walking | 29 (23 to 46) | 5 | 5 |
| running | 16 (14 to 18) | 5 | 5 |
| face as drawn: standing / walking / running | 26 / 40 / 25 | 4 / 5 / 5 | 4 / 5 / 5 |
| angle between nose and ball: standing / walking / running | 63 / 61 / 70 | 90 / 82 / 76 | the same |

| off arm, 1 s stretches | V | loose arm | player 102 |
|---|---|---|---|
| running: elbow bent / moves, degrees | 113 / 27 | 56 / 27 | 53 / 48 |
| ... hand to and fro / up and down, cm | 11 / 28 | 81 / 27 | 86 / 41 |
| walking: elbow bent / moves | 43 / 33 | 54 / 27 | 56 / 58 |
| ... hand to and fro / up and down | 47 / 22 | 78 / 28 | 98 / 43 |
| standing: elbow bent / moves | 82 / 5 | 46 / 16 | (06: 51 / 20) |
| ... hand to and fro / up and down | 20 / 5 | **9 / 11** | (06: 29 / 5) |

- **Standing, the free hand goes to and fro against the shoulder less than V's did**, and up and down more. It also goes out as he tips over to the ball; the table does not show that, the film `stand.mp4` does.
- **One pull decides the arm:** each part is a weight on a spring, hung from the shoulder. It is pulled to one place, made from the feet (against the leg of its own side) and the trunk's lean while he goes, the shoulder line's tilt, a quick turn, and the ball when a hand change is asked for. Shoulder jolts push it as well.
- How the arm goes against the legs and how far it is bent comes from 102's runs (`arm102.txt`): upper arm 45 behind the plumb line with the trunk 39 forward, elbow 56.

## 4. Wild stick (`leap36.js`, 9 times 20 s, hand changes every 0.3 to 2.4 s)

| | V | head up, loose arm |
|---|---|---|
| anything but head and arms off V, ball too | - | 0.000000 mm |
| arm with the ball off V's, at most | - | 1.46 cm (just after a catch) |
| nose more than 25 below level, of the time | 25.0% | 3.3% |
| head turns, degrees a second, 50 / 99 / 99.9% / most | 71 / 593 / 939 / 1,159 | 62 / 543 / 551 / 593 |
| hands and elbows, change of speed in one step, m/s, 99 / 99.9% / most | 5.5 / 12.9 / 37 | 5.2 / 9.0 / 21 |
| free wrist within 8 cm of his thigh's middle line, of the time | 2.1% | 2.2% |
| free elbow bent the wrong way, of the time | 0.1% | **0.8%** |

- **It still leaps at times:** the largest, 21 m/s in one step where V has 11, is at the moment a hand change leaves the hand, when the arm goes over to V's. At least eight steps in the 180 s are over 13 m/s where V has 4 to 12.

**Turns** (`turn36.js`, 24 each; seconds until each has turned 45 degrees, middle)

| | head, V | head, new | chest | hips | new head first |
|---|---|---|---|---|---|
| run, 90 | 0.31 | 0.14 | 0.34 | 0.34 | 24 of 24 |
| run, 180 | 0.39 | 0.23 | 0.63 | 0.52 | 24 of 24 |
| stand, 90 | 0.11 | 0.12 | 0.28 | 0.21 | 24 of 24 |
| stand, 180 | 0.09 | 0.11 | 0.09 | 0.09 | **6 of 24** |

From a stand V's whole body is 45 degrees round after 0.09 s, so there the head comes 0.02 s after it in the middle.

## 5. V's other faults, only counted (`faults36.js`, `faults.txt`)

| | counted |
|---|---|
| 180 from a stand goes backward over 0.5 m | 6 of 24 (3.8 to 3.9 m each). In 5 of the 6 the ball was on its way down, and in 1 on its way up in the air; with the ball on its way up in the hand 0 |
| fingertip's biggest step at the push | 10.3 cm in 1/120 s (99%: 7.2); elsewhere at most 5.9 |
| ball shoulder up and down standing, 30 s | 33.8 cm; within one bounce 12.0 (10 to 17) |
| ... of that, in the recording alone | **1.3 cm within a bounce.** The rest is made by `hand.js`, which bends the trunk so that the hand reaches the ball |
| the arm **with** the ball nearly straight (elbow under 20) while he has it | standing 6%, walking 5%, running 2% of that time, at most 0.09 s |

In the front strips standing, V holds the ball far out to the side on a long arm for about 0.4 s in one bounce of the two looked at (3.40 to 3.87 s). That is unchanged in all three men.

## 6. Films and page
- `films/`: stand, walk, run, about (a 180 in a run), stand-about, hands (changes standing), run-hands. Side above, front below, 30 a second, the three at the same step, names on them.
- `films-mixed/`: the same without names, order by lot for each film. **`key.json` there is the key.**
- Page test (`page-test.txt`): sandboxed frame, no `RTCPeerConnection`, made-up pad: every key, button and pad control changed the picture, no errors. Nose and free elbow were read back from the running page for each letter and fit the man meant; those numbers are at the end of `page-test.txt`, and they give the letters away.
- The visit is kept in pieces of 5 s, each with the man's whole state; the biggest has 27,531 letters. Played again in node: 0.00 cm off at the end of every piece (`replay.txt`).

## Not checked
Firefox, a real pad, claude.ai itself and whether its store really keeps the visit (declared and set to CJ only); a man in front of him (there is none on the page); the free hand's palm, which our joints don't hold (only which way the fingers point); 102's touches, taken over from topic 19.

## Seen by accident
Commit titles on `lab` of topic 37 and names of other folders. Project memory is empty.
