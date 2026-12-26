Anderson Rohr, free mocap pack 09, Basketball (CJ downloaded it 27 Dec 2026; C:\Games\Claude\ZBall\mocap-raw). Terms as on his page: free for personal and commercial projects, no credit needed; not to be passed on or sold as a pack. **This repo can be read by others: never commit the .fbx files or whole clips turned into another file.** 60 pictures a second, a full skeleton with fingers, no ball in the files.
Seconds in the file: 01 stationary dribble 23.6, 02 to 07 dribbles 9.4, 10.4, 28.5, 20.2, 14.8, 18.9, 12 defensive stance 19.3. Not looked at yet: 08 to 11 passes, 13 to 15 blocks, 16 lay-up, 17, 18, 21, 22, 23 shots, 19, 20 dunks.
ex.mjs reads the joints (three.js FBXLoader), make.py scales him to 1.9 m, works the ball out of the hands and writes the page's data; the-real-player.html is the page.
He starts each clip in a T-pose and walks to his place: the first 1.8 s are cut. In the stationary dribble he changes hands, shifts his feet and steps; the shoulder of the right arm goes 14 to 24 cm up and down in 2 s: a real player's does too, with his whole body.

**What the Mediator saw, in strips** (27 Dec 01:3x; `see.js`, `sheet.py`: every 0.2 to 0.6 s, then two bounces at 15 a second, front and side). CJ on the first: "you're right, it looks like a drunk man found a basketball on his way home from the bar".
- Stationary dribble: tall, nearly straight legs, upper back bent, neck forward, eyes down all the time, big lazy dribble to the chest, never settles. The shoulder drops, but the whole body goes with it: the other shoulder rises, back and knees give.
- Dribble 2: the calmest. 2.8 to 4.4 s: left hand, small bounce, feet still, upright: somebody waiting, not somebody about to attack.
- Dribble 4, 11.6 to 16.4 s, and Dribble 6, 13.2 to 16 s: low and wide, ball through the legs from hand to hand, the best of him; a move, not a stand. For the hand changes.
- Dribbles 1, 3, 5: shuffles, spins, hands in front, hunched.
- Defensive stance: head up, wide, arms out, slides. For the guard.
No clip has a low, protected stand with the ball held for more than a bounce or two.
