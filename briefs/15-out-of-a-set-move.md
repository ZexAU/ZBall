# 15: How does he break off a set move before 15%, and flow out of it from 70%, when nobody knows what comes next?

CJ, 23 Dec 2026, 23:45, on the game as it is: "still floaty. it comes from having no animation which should enforce movement, rather than trying to brake. that's what the 180 pivot is for, the player kicks their leg down, comes to a halt and raises back into a sprint. without that, any 180 movement is going to feel like we're on ice and unrealistic". 24 Dec, 00:09: "yeah the lock in is the 15-70% i mentioned. if you're 15% into a lock, you can pivot out of it with a new direction. if you're 70% out of it you can blend into a new one". 00:10: "explore the concept of having a set animation such as ours, and what we would need to seamlessly blend our body part calculations into the next". Before, 22:58: "adding transitions in theory is good, but only if we have  the animations in between. our transitions simply calculate how fast one goes to the other, it doesn't use the measurements to create realistic transitions and movements from one pose to the next, it just goes."

Words used here:
- **Set move:** a recorded movement that carries the whole man, body and place, for a while. The example all through is the 180: at a jog he kicks a leg down in front, halts on it, sinks, and drives back out.
- **Calculated:** what our code works out itself for each body part: where a foot comes down and stays, the leg to it, hips, lean, arms, hands to a ball, head.
- **0% and 100%** of the 180: the leg starts to go out; the push foot leaves the floor.

His rule: before 15% a new direction breaks the move off; from 15 to 70% it plays on, whatever the stick does; from 70% the next move is blended in.

Known:
- The recordings of a 180 (topic 13's data and check say where, how to load them with `work/13-researcher/to_bvh.py`, and which seconds): ACCAD Female1 C17 (deep, slow: in 3.0 to 3.4 m/s, one foot down 1.2 s), ACCAD Male1 C17 (upright, quick: in 2.7 to 2.9, 0.54 s), football PP11 trials 8 and 9 (4.5 and 5.5 m/s in, 0.7 s; legs and hips only). 135s: ACCAD Male1 C16 and C13, Male2 C13.
- The man under the stick: `tools/motion-oneshot/` on the branch `motion-oneshot` at 2e70826: `real-man.js` (his jog out of five recorded clips, one clock for all strides: left foot lands at 0, right at a half; planted feet; the leg worked out to them), `body.js`, `steer.js`. CJ calls the jog "near perfect". He jogs at 4.5 m/s, a stride is about 0.7 s.
- **A second man under the stick: Trial A** (`work/11-researcher/`: `man.js`, `pool.js`, `page.html`; results 11 with its check). CJ steered him on 24 Dec, 00:14: "huh yeah trial A is kinda sick". 00:15, after the other trial too: "trial A, no question". Trial A has no planted 180: thrown back, he brakes upright and turns. **He is the man to try this on first;** the jogger of `real-man.js` second.
- The stick goes over in about 0.1 s. Something should be seen within 0.1 s, the leg on its way within about 0.25 s.
- With a foot down for 0.7 s, 15 to 70% is about 0.4 s.
- What others do: results 08, with its check.

Find out, by trying it on the 180:
1. **What is his body doing at each tenth of the move?** Which foot carries, how fast the body goes and turns, where the weight is over the foot, in each recording and in the football players. Where is it bodily possible to do something else, and what? Do 15 and 70% fall where a body allows it, or do the two ends belong to a moment (the leg lands; the body starts back) that lies at another share in each recording? CJ's rule stands; say what it means picture by picture, and if another place feels the same and works better, show both.
2. **Before 15%.** The stick goes on ahead again, to a side, or is let go, at 5, 10 and 15%. The leg is on its way out. Try at least: the leg finishes as an ordinary step; the step is bent to the new way by calculation; the leftover dies out into the jog. What does it look like, and how long till he is under way?
3. **From 70%.** He may want: back at a sprint, a side, another 180, a stop, a crouch. For each: which picture and which speed does he leave with, what is the nearest recorded thing after it, and what has to be calculated to get there? Try at least: a fade; the leftover dying out; our calculations placing the next foot and leading hips and arms to the next move's own first landing.
4. **A held stick against a tapped one:** what he holds at 70% counts. How does it feel if he already leans toward it from 40%, within what the recorded pose allows? Is there a small answer to the stick inside the lock (head, shoulders, arms) that is true to a body and does not break the move?
5. A bump by another man at 30, 50 and 60%: what must the set move give up, and how does he go on from there?
6. In Trial A: is the search, let loose again at 70%, a good way out by itself? And before 15%?
7. Two 180s in a row, and ten at random moments: what adds up (drift, wrong foot, crossed legs)?

Deliver a page private to CJ: the 180 with two or three ways out that clearly differ, called only A, B, C, under his stick or, if that takes too long, played at full and half speed for six cases. Nothing to set. Its address in the conclusion, its file in `work/15-researcher/`.

How: about three hours. Use the simplest way in there is; that is another topic's work. Judge by strips and film first, then by numbers. Push at least every 30 minutes.

Read, on `motion-oneshot` at 2e70826: `tools/motion-oneshot/`, `tools/mocap/`. On this branch: results 08, 11, 12 and 13 with their checks, and the scripts of 11 and 13. Not `mediator/`, `docs/`, commit texts.

The checker looks at the page first and writes what he sees, then tries break-offs and ways out at moments of his own, and rebuilds questions 1 and 3.
