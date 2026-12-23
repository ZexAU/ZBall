# 12: Trial B: can a man be driven well by hand-picked moves that are only joined by recorded movement?

CJ, 23 Dec 2026, 22:58, after steering the sandbox's man on the branch `motion-oneshot`: "baby steps and very dainty transitions. he's too polite, like transitions are trying not to disturb people seated at a restaurant"; "moving the stick in ways that he doesn't expect (side to side) the movemetns do nothing, instead a transition look that can interrupt itself to make sure when you commit to something, it's ready to go"; "adding transitions in theory is good, but only if we have  the animations in between. our transitions simply calculate how fast one goes to the other, it doesn't use the measurements to create realistic transitions and movements from one pose to the next, it just goes."

This topic tries one way: a small set of moves picked by hand from the recordings, with a plan of which moment of which move leads into which other, so that from every move to every other there is recorded movement in between, and a blend only where two pieces already lie close. Where the stick is thrown about, he falls into a low, ready look taken from the player's own feints and stance, which can be broken off at any step, and out of which he goes with full force once the stick stays. It is a trial in the sandbox, nothing for the game.

Known:
- The recordings: CMU, `tools/mocap/fetch-real.sh` (address and terms in it), put on our skeleton by `tools/mocap/real.js` (1.90 m, 120 pictures a second). Person 102 is a basketball player: 33 clips, 71 s; his hips are more than 10 cm under a stand for 30 s of it, and he pushes hard to the side (over 4 m/s²) 37 times. CJ steers only some of his clips today. A mirror doubles everything. Joggers he likes: 16_35, 16_36, 09_01, 09_04, 09_07. Persons 139, 141 and 143 are recorded at 60 pictures a second.
- CJ on single clips, so far: feints 102_13, 14, 16, 17 good; 102_18 and 19 "good transition example"; starts 102_30 and 102_32 "are great"; turns 102_03, 04, 33 good; 102_05 turned down; 102_28 (stance and slide) good; stop 16_08 "good a bit unbalanced".
- What the real player does in those four feints: hips 16 to 22 cm lower at the lowest, feet 1.2 to 1.4 m apart, steps of 1.3 to 1.4 m in about 0.3 s, and his body goes from about 1.2 m/s to one side to 1.4 to the other in 0.6 to 0.85 s, at 6 to 7 m/s².
- The game's body today: speeds up at 7 m/s², brakes at 6, jogs at 4.5 m/s. In this trial the man may carry the body himself, within what a real one does.
- The first thing that moves should show within about 0.1 to 0.25 s of the stick (CJ, 16 and 23 Dec).
- One man made of hand-joined clips exists (`real-man.js`, `real-cuts.js`: three starts, four stops, one turn, an upright stand). He is the one CJ describes above. Use from him what you like; the turn 143_42 is a calm man's, no player's.

Try, by steering, and deliver:
1. A sandbox page of its own: one HTML page with the drawn man on the court, the keys W A S D and a pad's stick, nothing to set, called only "Trial B". Say nowhere on it how it works. Publish it private to CJ and give its address in the conclusion; keep the page's file in `work/12-researcher/` too. If a page cannot be published from this chat, the file is enough.
2. He stands (alive, ready), starts any way, jogs, stops, turns round, cuts to a side, and has an answer to a stick thrown side to side. No ball.
3. The same stick through a script (120 a second; the stick takes 0.1 s to go over): start in eight directions; let go; W then S; W then D held; D and A in turn every 0.3, 0.45, 0.6, 0.8 and 1 s from standing and from a jog; let go for 0.1 to 0.5 s and push off to the side or back.

Find out, on those:
1. How much of the picture is recorded movement at its own speed (within a quarter), how much is sped up or slowed more than that, how much is a blend between two, and how much is worked out by formula.
2. Hips, width of the feet, length and time of steps, beside the real player's own.
3. The stick side to side: how far he gets, how many steps, and what he does in place of getting there. When the stick then stays on one side: how long till he is under way (1.5 m/s) and at a jog, from each moment.
4. From the stick to the first thing that moves; planted feet that slide; joints that jump; feet across each other.
5. Where it runs out of recordings: which changes had nothing good to use, listed, with the nearest there was.
6. What it costs in the browser: memory, time a picture.
7. What speaks against this way, in your own judgement, for one man now and for ten men with a ball later.

How: about three hours. The eye decides, not the lines: draw strips (side and front, the real player's nearest clip above ours) and look at them before you believe a number. Push at least every 30 minutes. A rough trial that shows the feel is worth more than a clean one that stands still.

Read, on the branch `motion-oneshot` at 2e70826: `tools/mocap/` (`real.js`, `bvh.js`, `fetch-real.sh`), and in `tools/motion-oneshot/`: all of it. Results 08 on this branch (how others do it, with its check). Not: other topics' briefs or results, `mediator/`, `docs/`, commit texts: they hold what others believe about this.

The checker steers the page himself first, writes down what he sees in plain words, then rebuilds questions 1 to 3 with a stick script of his own.
