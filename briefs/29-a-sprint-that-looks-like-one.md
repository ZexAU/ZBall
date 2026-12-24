# 29: A sprint that looks like one, not like a faster jog

CJ, 24 Dec 2026, 17:24, steering topic 27's page: "K L don't look like they're sprinting, just a faster jog". K is the worked-out stride, L the stretched recording. On the old sandbox, 23 Dec, he had said the same: "sprinting is just a fast version of it". And 23 Dec, 23:45, on what he wants to see: "raises back into a sprint".

**CJ, 17:25, on what matters most: "biggest thing is lean and ball. you can't bounce a ball comfortable while running like a jog".** So these two come first, before arms and knees.

So the legs are not the question any more: topic 27 set stride, time on the ground and knees to measured numbers, and the feet hold. What it left as "the least true part": both men wear the trunk and arms of one jogging man, lean 3 to 11 degrees once they run, begin with 0.47 s of the jog's own start, and speed up at 4 m/s² at most. What was measured on people: the trunk 33 to 34 degrees over on the second step and about 10 at top speed; the upper arm 64 degrees forward and 69 back on the first step; professional players 3.35 m/s² on average and 7.7 at most over 10 m, 5 m in 1.04 s, 10 m in 1.77 s.

Find out:
1. **What tells an eye "sprint" from "fast run"?** Look at real pictures and measurements of starts (steps 1 to 8) and of a run at 6 to 7 m/s: trunk, head, how low the hips are, how far the feet land behind or under him, the push off the toes with the leg stretched, arms (how far, elbow angle, hands), the first step's length. Say which of these our K and L have and which not, with numbers for both.
2. **The start, tried first.** R2 from a stand, out of a jog and out of the 180: he drops, leans, drives out with short hard steps under him that grow longer, arms pumping, and rises over about eight steps. He gets there as soon as a player does, no sooner.
3. **At top speed:** the same legs with a sprinter's arms and trunk, tall, not leaning like a jogger.
4. **The ball at speed.** In topic 27 it bounced 0.57 m ahead of his hips and 0.28 m beside him, once a stride, caught at the waist: a jogger's dribble, sped up. A player at full speed pushes it out in front with a stretched arm and runs onto it, one bounce for two or three strides, higher, the hand behind the ball and not on top; between touches both arms run. Try that in `ball.js`: it is pushed forward and down, never carried, the hand only pushes away from the palm; it flies as a free ball, so it is really out there for a defender. How far ahead, how high and how often: from pictures and numbers where there are any, else from what the flight allows at 6 and 7 m/s, and say which. The first push out of a stand or a turn (he throws it ahead and goes after it) belongs to it. A turn or a stop asked for while the ball is out there: he can do it only once he has it again, as in a real sprint; say how long that is.
5. **How he comes out of it:** the effort goes out of the arms first, then the legs; a hard stop looks as if there was speed to stop.
6. Which one of these matters most? Take them away one at a time and look again.

Deliver: a page over topic 27's, "The sprint 2", private: three men behind new letters: L as he was; L with the lean and start of question 2 and the ball of question 4; L with all of 2 to 5. He starts with the ball in his hand. The camera near enough to see him, turned by the right stick, the runs long enough to reach top speed (a 28 m court, he may start at one end by a button). R2 to sprint, with and without the ball. Buttons of `tools/motion-oneshot/trial/trial.js` for "this one" and "that was weird", also on the pad (cross up and down; his pad has no touchpad). Try it as claude.ai serves it (HANDBOOK, "A page for CJ").

How: about four hours, the lean and the ball first on the page. Built on Trial A6 (`motion-oneshot`, commit 9fa8dbd) and topic 27's `sprint.js` and `stride.js`. Push at least every 30 minutes.

Read, on `motion-oneshot`: `tools/motion-oneshot/`; here: results 27 and its check if it is there, `work/27-researcher/`; the open web for numbers and pictures (sources named; no pictures copied). Not `mediator/`, `docs/DECISIONS.md`, `docs/STATE.md`, commit texts.

The checker steers the page first, without the key, and writes for each letter: jog, fast run or sprint? Then he measures the start of each beside the published numbers with scripts of his own, and counts how often the ball at speed is lost, helped in the air or carried.
