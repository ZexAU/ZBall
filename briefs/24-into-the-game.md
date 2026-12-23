# 24: The shortest way to get the new man into the real game, in some capacity

CJ, 24 Dec 2026, 01:19: "the past 2 have been hoooly shit it's getting real. but yes, even if we have to pause half the game to get this man in in some capacity, we'll do it".

The man exists only in a sandbox page. This topic finds what stands between him and the game, and tries the first step on a copy. Nothing goes to main.

Known:
- **The man: Trial A2** (`work/20-researcher/`; how he works: results 11 and 20 with their checks). He is steered by a stick, picks the best next piece out of about five minutes of recordings some eight times a second, and the recording carries his body: place and speed come out of him. In the works beside this: tags on his pieces, a planted 180, and a ball worked out on top of him (Ball trial C, results 18 with its check).
- **The game** works the other way round: `src/player.js` and `src/movereal.js` decide place and speed 120 times a second in the physics (Rapier), and `src/anim.js`, `src/skeleton.js`, `src/charrig.js`, `src/sbody.js` draw a man on it. Rules, contact, bots, reach, dribble, shots, fatigue, stats, the bug log's replay and online play all read that body.
- Topic 16 (with its check) looked at who should lead in a 180: the game while he brakes, the recording over the planted foot, then the game again. CJ on the principle, 23 Dec, 23:45: "it comes from having no animation which should enforce movement, rather than trying to brake".
- What must hold in the end: the same inputs give the same game (seeded, in Node and in the browser), and a guest online sees what the host has.

Find out:
1. **The map.** Every place in the game that writes or reads the body's place, speed, facing, stance, planted foot or height, by file, in groups: goes on working if the man supplies them; needs a small change; breaks. Say for each group how you know (try it where you can).
2. **Three ways in, on a copy of main, in Practice, CJ alone on the floor, no ball first:**
   a. *The man leads:* his search supplies place, speed and facing to the physics body; walls and lines can stop him.
   b. *The game leads, he follows:* the game moves the body as today, and he is steered so that he stays with it, may stray a little and is pulled back gently.
   c. *Handed over:* as topic 16 says, by the moment.
   For each: does he still feel like the sandbox's man (stick to first movement, to 1.5 and 3.5 m/s, thrown right back, side to side, poor joins)? How far do body and man part? What did you have to switch off?
3. The best one of them with the ball: what does a dribble, a shot begun, a dunk's gather need from him; where can the game's own animation take over for now, and how does it look at the hand-over (shot, dunk, layup, pass, catch, pivot)?
4. A second man, a bot steered by the same kind of stick: what do two bodies that touch do to him? What does a bot get wrong because he moves differently (list, not mend)?
5. Different bodies (1.75, 1.90, 2.15 m; quickness and speed 40, 75, 99): what of it can he take, and what has to wait?
6. Cost: ten men in the browser and in the headless game, memory, the time to load; the same seed twice, in Node and in the browser: the same game?
7. **The order of steps,** the smallest first, each something CJ can play and judge by feel, with what is switched off or paused while it lasts, and which of the game's present parts would have to be done over. What would you put in his hands first, and why?

Deliver: a page or a build of the copy, private to CJ, with the best way of 2: Practice, him alone, pad and keys, called "In the game 1". Its address in the conclusion, its files in `work/24-researcher/` (a patch against the commit of main you took, not a copy of the game).

How: about four hours; the page of question 2 comes before the later questions. Push at least every 30 minutes.

Read, on main (say which commit): `src/`, `sim/`, `tools/regression.js`, `tools/page.js`, `docs/movement-animation.md`, `docs/online.md`, `docs/headless-sim.md`, `CLAUDE.md` ("Key systems" only). On this branch: results 11, 16, 18 and 20 with their checks, and the scripts of 11, 18 and 20. Not `mediator/`, `docs/DECISIONS.md`, `docs/STATE.md`, commit texts.

The checker steers the page first beside Trial A2's own and writes what he sees, then rebuilds question 2 for the way chosen, tries to break the map of question 1 at five places of his choice, and runs the same seed twice.
