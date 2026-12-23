# 14: How does a jogging man get into a set move, from any moment of his stride, with no seam?

CJ, 23 Dec 2026, 23:45, on the game as it is: "still floaty. it comes from having no animation which should enforce movement, rather than trying to brake. that's what the 180 pivot is for, the player kicks their leg down, comes to a halt and raises back into a sprint. without that, any 180 movement is going to feel like we're on ice and unrealistic". 24 Dec, 00:09: "yeah the lock in is the 15-70% i mentioned. if you're 15% into a lock, you can pivot out of it with a new direction. if you're 70% out of it you can blend into a new one". 00:10: "explore the concept of having a set animation such as ours, and what we would need to seamlessly blend our body part calculations into the next". Before, 22:58: "adding transitions in theory is good, but only if we have  the animations in between. our transitions simply calculate how fast one goes to the other, it doesn't use the measurements to create realistic transitions and movements from one pose to the next, it just goes."

Words used here:
- **Set move:** a recorded movement that carries the whole man, body and place, for a while. The example all through is the 180: at a jog he kicks a leg down in front, halts on it, sinks, and drives back out.
- **Calculated:** what our code works out itself for each body part: where a foot comes down and stays, the leg to it, hips, lean, arms, hands to a ball, head.
- **0% and 100%** of the 180: the leg starts to go out; the push foot leaves the floor.

Known:
- The recordings of a 180 (topic 13's data and check say where, how to load them with `work/13-researcher/to_bvh.py`, and which seconds): ACCAD Female1 C17 (deep, slow: in 3.0 to 3.4 m/s, one foot down 1.2 s), ACCAD Male1 C17 (upright, quick: in 2.7 to 2.9, 0.54 s), football PP11 trials 8 and 9 (4.5 and 5.5 m/s in, 0.7 s; legs and hips only). 135s: ACCAD Male1 C16 and C13, Male2 C13.
- The man under the stick: `tools/motion-oneshot/` on the branch `motion-oneshot` at 2e70826: `real-man.js` (his jog out of five recorded clips, one clock for all strides: left foot lands at 0, right at a half; planted feet; the leg worked out to them), `body.js`, `steer.js`. CJ calls the jog "near perfect". He jogs at 4.5 m/s, a stride is about 0.7 s.
- **A second man under the stick: Trial A** (`work/11-researcher/`: `man.js`, `pool.js`, `page.html`; results 11 with its check). CJ steered him on 24 Dec, 00:14: "huh yeah trial A is kinda sick". 00:15, after the other trial too: "trial A, no question". Trial A has no planted 180: thrown back, he brakes upright and turns. **He is the man to try this on first;** the jogger of `real-man.js` second.
- The stick goes over in about 0.1 s. Something should be seen within 0.1 s, the leg on its way within about 0.25 s.
- What others do about joins: results 08, with its check. It has no trial on our own recordings.

Find out, by trying it on the 180:
1. The stick is thrown back at sixteen moments of a stride, at 3 and 4.5 m/s. How far is he then from the first picture of the set move, body part by body part (feet, hips, trunk, arms, head: place, turning, speed)? Which parts are the trouble, and at which moments of the stride?
2. Try at least these ways in, on the same sixteen moments, each done as well as you can in the time:
   a. a plain fade over a fixed time;
   b. the set move at once, the leftover of every joint and its speed dying out by itself;
   c. wait for the foot that fits, and make the last step shorter, longer, quicker or slower so that he arrives in the first picture;
   d. **our calculations build the way in:** from the picture he is in, the last step is worked out (where the foot comes down, hips, lean, arms) so that it ends in the set move's first picture with its speed;
   e. anything better you find, mixtures too.
3. For each: the time from the stick to the leg going out and to the halt; how far he runs on; feet that slide; joints that jump, in place and in speed; how much of the picture is recorded; and what a person sees at the join. Which moments of the stride does no way solve?
4. How many recorded ways in would do away with the join (one for each foot, two moments, two speeds)? Show it by leaving out and putting in the ones there are.
5. In Trial A the next piece is searched for many times a second. Can a set move simply lie in that pool and be chosen like any other, with his lock on top, or does it need a way in of its own? Try both.
6. Does the best way still work if the set move is another one: a 135, a hard stop, a start?

Deliver a page private to CJ: the 180 done two or three ways that clearly differ, called only A, B, C, under his stick or, if that takes too long, played from six moments of the stride at full and half speed, side by side. Nothing to set. Its address in the conclusion, its file in `work/14-researcher/`.

How: about three hours. Judge by strips and film first, then by numbers. Push at least every 30 minutes.

Read, on `motion-oneshot` at 2e70826: `tools/motion-oneshot/`, `tools/mocap/`. On this branch: results 08, 11 and 13 with their checks, and the scripts of 11 and 13. Not `mediator/`, `docs/`, commit texts.

The checker looks at the page first and writes what he sees, then throws the stick at moments of his own and rebuilds question 3 for the two best ways.
