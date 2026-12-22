# 05: Which recordings show a hard stop, a turn right round and a sharp cut?

CJ, 23 Dec 2026, on the stop of 127_05: "is like full sprint into oh shit there's a tiger in front of me"; "SS3 into a body turn into a sprint would make a good 180 pivot type thing".

This topic looks for recordings and describes them. It does not say how the game should move, and it changes nothing in the game.

Known:
- In use now: stops 16_08 and 16_57 (both ease down over about a second); tight turns 102_03, 102_04, 102_33. Looked at: 127_05 (5 m/s to under 1 in about 0.8 s, arms flailing) and 143_02 (easy, from 3.4 m/s). Not opened yet: 127_15 to 127_20, whose labels say run, turn or stop, and run again.
- `motion-brief-11-result.md` (under Read) lists sources, licences and clip names. Its clips were mostly picked from labels and the path of the hips; few were looked at on a body. Start there and go past it: search the whole CMU index, not only its picks, and open the archives it could not (on 23 Dec the page of 100STYLE on Zenodo answered from a chat's shell; its smaller archive, `100STYLE.zip`, is 1.5 GB).
- Two faults were found in CMU files used here: person 143 is stamped 120 pictures a second and was recorded at 60, and person 127's floor climbs. The test for the first: how fast he falls while both feet are off the floor (gravity is 9.8 m/s²).
- The tools under Read put a BVH file on this project's 1.90 m skeleton, find the feet that are down, and draw strips.

Find out:
1. Which clips stop from 4 m/s or more in under a second, and what do the arms do? Which of them end standing, balanced?
2. Which run, turn right round (150 to 180 degrees) and run back, with the plant step whole?
3. Which cut by 45, 90 and 135 degrees at 3 m/s or more, by the outside foot and by the inside foot?
4. Which turn tightly as plain movement, with no dodge and no ball?
5. For each: how long is the plant foot down, and how far does it slide?

How:
1. Only sources whose terms allow use in a game that may be sold one day: read the terms yourself and quote the line, under 15 words, with its address. A good clip under other terms goes in a list of its own, "not usable", and nothing of it is saved here.
2. Open every clip you name: put it on the skeleton, draw a strip (side and front) and look at it. A clip you only read about is marked "not opened".
3. For each clip opened: source, id, first and last usable picture, the true pictures a second and how you know, height or leg length and the scale used, speed along the way (start, middle, end), whole strides in it, which foot begins, what the head and arms do, what is wrong with it, and what comes before and after the usable part.
4. Say how many you opened and turned down, with the reason in a few words each.
5. Save the ids, a fetch script and small strips in work/ (each under 300 KB, 10 MB in all). Never the recordings themselves.
6. About two hours. Push at least every 30 minutes. If a source cannot be reached, say so and go on with the others.

05-data.md: the tables. 05-conclusion.md: for each question the best three clips in order and why, what is still missing, and whether that can be found at all. The checker rebuilds speed, pictures a second and stride count of the three most important clips with its own code, and looks at their strips.

Read:
- `docs/handoff-assets/research-briefs/motion-brief-11-result.md` on main.
- On the branch `motion-oneshot`, at commit 3b89a2d8bcd5702c5f76d9aa3202d5df25d5449f and no later: `tools/mocap/` (`bvh.js`, `real.js`, `fetch-real.sh`), `tools/motion-oneshot/` (`real-build.js`, `real-measure.js`, `real-moves.js`, `sheet.js`), and in `docs/mocap-pipeline.md` the section "Whole-body clips". Take them with `git clone --depth 60 --single-branch --branch motion-oneshot https://github.com/ZexAU/ZBall motion`, then `git -C motion checkout 3b89a2d8bcd5702c5f76d9aa3202d5df25d5449f`.
