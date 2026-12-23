# 16: While a set move plays, which body parts may our calculations still move, and who decides where the man is?

CJ, 23 Dec 2026, 23:45, on the game as it is: "still floaty. it comes from having no animation which should enforce movement, rather than trying to brake. that's what the 180 pivot is for, the player kicks their leg down, comes to a halt and raises back into a sprint. without that, any 180 movement is going to feel like we're on ice and unrealistic". 24 Dec, 00:09: "yeah the lock in is the 15-70% i mentioned. if you're 15% into a lock, you can pivot out of it with a new direction. if you're 70% out of it you can blend into a new one". 00:10: "explore the concept of having a set animation such as ours, and what we would need to seamlessly blend our body part calculations into the next". Before, 22:58: "adding transitions in theory is good, but only if we have  the animations in between. our transitions simply calculate how fast one goes to the other, it doesn't use the measurements to create realistic transitions and movements from one pose to the next, it just goes."

Words used here:
- **Set move:** a recorded movement that carries the whole man, body and place, for a while. The example all through is the 180: at a jog he kicks a leg down in front, halts on it, sinks, and drives back out.
- **Calculated:** what our code works out itself for each body part: where a foot comes down and stays, the leg to it, hips, lean, arms, hands to a ball, head.
- **0% and 100%** of the 180: the leg starts to go out; the push foot leaves the floor.

Known:
- In the game the body leads today: `src/player.js` and `src/movereal.js` decide speed and place, 120 times a second, and the drawing follows (`src/anim.js`, `src/skeleton.js`). Its hands go to the ball by calculation (dribble, catch, shot, block, poke), its feet are planted by calculation, two bodies push each other (`src/contact.js`), and bots reckon ahead how a body will move (`legsStep` in `src/bot.js`).
- The jump shot in the air is posed from a recording already (`src/shotpose.js`, `docs/mocap-pipeline.md`), and a dunk, layup and gather are moves with marks on a time line (`src/moves.js`, `src/finishing.js`). There the question has been met before, for the arms.
- A man driven wholly by searched recordings exists: Trial A (`work/11-researcher/`, results 11 with its check). CJ, 24 Dec, 00:14: "huh yeah trial A is kinda sick". There the recording carries the body. Question 1 and 3 count for him too.
- Online, one computer's game is the real one and the other draws what it is sent (`src/net.js`, `docs/online.md`).
- Men differ: 1.65 to 2.25 m, long and short arms, ratings from 25 to 99 for quickness and speed.

Find out:
1. Part by part (planted foot, swinging leg, hips' height, lean, trunk's turning, free arm, ball arm, head, the body's place and speed): what happens to a set 180 if that part goes on being calculated? Which parts can be, with nothing to see; which only within limits (say which); which must be left to the recording, or it falls apart? Try it on the 180 in the sandbox, changing one part at a time by a small, a middling and a large amount, and look.
2. A dribble through a 180. The recordings have no ball. What would the ball arm and the ball do from the leg's landing to the push, what must be calculated, and where does it fight the recorded trunk and shoulder? The same for a man who holds the ball, and for a guard with his hands up.
3. Who leads? Lay out the ways: the recording moves the body; the body moves and the recording is stretched to it; both, handed over at marks. For each, what it means for: the same distance every time, a line on the floor or the edge of the court, another body in the way, bots who reckon ahead, ratings, online. With numbers where you can get them: how far does the 180 carry him at 3, 4.5 and 7 m/s, and how much does the start of the stride change that?
4. Other bodies: the same 180 on 1.75, 1.90 and 2.15 m, and as done by a quick and a slow man. What may be stretched, in size and time, before it stops looking real?
5. How do others keep hands, feet and look calculated on top of recorded movement (partial blending, additive layers, full body IK, warping of motion to a target)? Sources you opened, with what they say goes wrong.
6. What must a set move carry with it, written down once per move, so that the rest of the code can work with it (marks, which foot is down when, where he will be, which parts are free from when to when)? Give the list for the 180, filled in.

Conclusion: a plain table, body part by body part: recorded, calculated, or handed over at which moment, with how sure you are.

How: about three hours. Push at least every 30 minutes.

Read, on main (say which commit): the files named above, `src/dribble.js`, `src/handling.js`, `src/stance.js`, `src/tuning.js`, `docs/movement-animation.md`, `docs/mocap-pipeline.md`, `docs/online.md`. On `motion-oneshot` at 2e70826: `tools/motion-oneshot/`, `tools/mocap/`. On this branch: results 08, 11 and 13 with their checks, and the scripts of 11 and 13. Not `mediator/`, `docs/DECISIONS.md`, `docs/STATE.md`, commit texts.

The checker rebuilds question 1 for four parts of his choice and the distances of question 3, and tries to break the table: one part it calls free that is not, one it calls recorded that need not be.
