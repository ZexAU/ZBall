# 07: Which recordings show a catch, a shot off the catch, a dribble on the move and a finish?

CJ, 23 Dec 2026, on 102_19: "6 is definitely a catch, his head turns to look at it ... then there's a brief delay, then he brings it across his body to start the dribble".

This topic looks for recordings and describes them. It does not say how the game should move, and it changes nothing in the game.

Known:
- In use now: the jump shot and the crossover of CMU subject 06; 102_18 and 102_19 to look at as a catch. The CMU recordings do not hold the ball itself. BallPlay-M (Apache 2.0) does, with dribbles and shots.
- `motion-brief-11-result.md` (under Read) lists sources, licences and clip names. Its clips were mostly picked from labels and the path of the hips; few were looked at on a body. Start there and go past it: search the whole CMU index, not only its picks, and open the archives it could not (on 23 Dec the page of 100STYLE on Zenodo answered from a chat's shell; its smaller archive, `100STYLE.zip`, is 1.5 GB).
- Two faults were found in CMU files used here: person 143 is stamped 120 pictures a second and was recorded at 60, and person 127's floor climbs. The test for the first: how fast he falls while both feet are off the floor (gravity is 9.8 m/s²).
- The tools under Read put a BVH file on this project's 1.90 m skeleton, find the feet that are down, and draw strips.

Find out:
1. Which clips show a man catching a pass, standing and on the move? In which is the ball recorded, so that the moment of the catch is certain?
2. Which show a catch into a jump shot, feet set and stepping into it?
3. Which show a dribble at a jog and at a run, with either hand, and a hand change on the move?
4. Which show a layup, a dunk, a rebound with both hands, a block or a chest pass, from the approach to the landing?
5. For each: is the ball in the recording, and if not, how can one tell when it is in the hands?

How:
1. Only sources whose terms allow use in a game that may be sold one day: read the terms yourself and quote the line, under 15 words, with its address. A good clip under other terms goes in a list of its own, "not usable", and nothing of it is saved here.
2. Open every clip you name: put it on the skeleton, draw a strip (side and front) and look at it. A clip you only read about is marked "not opened".
3. For each clip opened: source, id, first and last usable picture, the true pictures a second and how you know, height or leg length and the scale used, speed along the way (start, middle, end), whole strides in it, which foot begins, what the head and arms do, what is wrong with it, and what comes before and after the usable part.
4. Say how many you opened and turned down, with the reason in a few words each.
5. Save the ids, a fetch script and small strips in work/ (each under 300 KB, 10 MB in all). Never the recordings themselves.
6. About two hours. Push at least every 30 minutes. If a source cannot be reached, say so and go on with the others.

07-data.md: the tables. 07-conclusion.md: for each question the best three clips in order and why, what is still missing, and whether that can be found at all. The checker rebuilds speed, pictures a second and stride count of the three most important clips with its own code, and looks at their strips.

Read:
- `docs/handoff-assets/research-briefs/motion-brief-11-result.md` on main.
- On the branch `motion-oneshot`, at commit 3b89a2d8bcd5702c5f76d9aa3202d5df25d5449f and no later: `tools/mocap/` (`bvh.js`, `real.js`, `fetch-real.sh`), `tools/motion-oneshot/` (`real-build.js`, `real-measure.js`, `real-moves.js`, `sheet.js`), and in `docs/mocap-pipeline.md` the section "Whole-body clips". Take them with `git clone --depth 60 --single-branch --branch motion-oneshot https://github.com/ZexAU/ZBall motion`, then `git -C motion checkout 3b89a2d8bcd5702c5f76d9aa3202d5df25d5449f`.
