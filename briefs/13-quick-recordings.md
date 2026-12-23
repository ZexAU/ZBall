# 13: Where else are there recordings of a man who changes direction quickly?

CJ, 23 Dec 2026, 22:58, after steering the sandbox's man on the branch `motion-oneshot`: "baby steps and very dainty transitions. he's too polite, like transitions are trying not to disturb people seated at a restaurant"; "moving the stick in ways that he doesn't expect (side to side) the movemetns do nothing, instead a transition look that can interrupt itself to make sure when you commit to something, it's ready to go"; "adding transitions in theory is good, but only if we have  the animations in between. our transitions simply calculate how fast one goes to the other, it doesn't use the measurements to create realistic transitions and movements from one pose to the next, it just goes."

This topic finds material. It builds nothing.

Known:
- In use: CMU, person 102, a basketball player (33 clips, 71 s), and joggers of persons 09, 16, 104, 127, 143. CMU was searched for turns and cuts: no cut on one hard step was found in it.
- Named before, but not opened: ACCAD (Ohio State; "Run turn left/right 45, 90, 135" by name; its site answers now), RoboMoCap (CC BY 4.0). 100STYLE is open to use, and too slow (no more than 3.5 m/s). Terms rule out LaFAN1, AMASS, Bandai Namco, SFU, HiPHI, Embody 3D.
- The game may be sold one day, so terms count.

Find out:
1. ACCAD's run turns, RoboMoCap, HDM05, and any other library whose terms allow a sold game: which clips show a quick change of direction, a cut on one hard step, a jab or feint, a jump stop, shuffling or being ready low? Open them, put them on our man (`real.js`; write a loader where needed) and draw strips. For each: seconds, speed in and out, angle, hips' lowest, width of the feet, terms.
2. Paid libraries: which sell basketball or quick footwork movement, how much of it, at what price, with which terms for a game that is sold? Only from their own pages; buy nothing, sign up for nothing.
3. Recording CJ or a friend: what does it take today to turn a phone's video, or a cheap set, into movement of this quality (feet that stay put, 60 pictures a second or more)? Which tools, price, terms, and measured errors at quick cuts.
4. For all: how many seconds of use for this, and what would still be missing (side to side at full force, stop and back, first step out of a stance)?

How: about two hours. Every number from a source you opened or a clip you measured. A site that refuses you: say so and go on. Push at least every 30 minutes.

Read, on the branch `motion-oneshot` at 2e70826: `tools/mocap/real.js`, `bvh.js`, `fetch-real.sh`, `tools/motion-oneshot/motion.js`, `real-measure.js`. Results 04 to 07 on this branch, their data files only for the lists of what was opened. Not `mediator/`, `docs/`, commit texts.

The checker opens the five best clips and every terms line that a choice would rest on.
