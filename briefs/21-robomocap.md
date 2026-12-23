# 21: What does RoboMoCap give Trial A?

CJ, 24 Dec 2026, 00:56, on the site that was closed to us: "done. i just told the director to do it and it prompted me with an environment update to approve". huggingface.co is therefore open to the research chats now. If it still refuses, stop, run `python3 job.py stuck 21-researcher "huggingface.co is still refused"`, and do not go round it.

Known:
- **The man: Trial A** (`work/11-researcher/`, results 11 with its check): all recordings lie in one pool, and many times a second the piece is looked for that fits how he moves now and where the stick wants him. CJ: "trial A, no question"; "i feel like this system is getting us somewhere".
- **Trial A2** (`work/20-researcher/`, results 20 with its check if it is in): the same man with 114 s of ACCAD's turns, stops and side pushes. By its researcher: thrown right back, poor joins fall from 24 to 3%; side to side is only partly better; one can see him change from one person into another, and trunk and arms brought half way to one posture cut that by about 40% (numbers only, not looked at).
- **RoboMoCap** (https://huggingface.co/datasets/BitRobot/robomocap, CC BY 4.0, so usable in a sold game with the source named; terms checked in topic 13): 14 people, 7 by 7 m, 53 markers, 120 pictures a second. By its own list: D54 run, plant, change direction sharply (about 21 min, 14 sessions); D53 run, then stop quickly (13 min); D55 low athletic stance, shuffles (12.5 min); D45 quick side shuffle (20 min); D47 sideways bounds (12 min). About 3.7 MB a session. Some of its BVH files are said to have empty skeletons. The checker of topic 13 did not find these numbers on the page as he could read it: see first whether they are there. The whole set is over 5 TB: take single sessions only, 300 MB at most in all.
- CJ on this man: he used the L2 stance for normal movement; tags that lean the search are being made in another task. His 180: "the player kicks their leg down, comes to a halt and raises back into a sprint".

Find out:
1. Two sessions of D54 and one each of D53 and D55 first, on our man, as strips. Do planted feet hold? How fast do they go in and out, how low, on one hard step or on many small ones? Is it a player's movement or a careful one ("too polite" is what CJ turned down before)? If they are no good, say so and stop there.
2. If they are good: which **one person** has the most of what topic 20's shopping list asks for (its list of ten)? Tick the list off for him or her: found, near, missing.
3. Put that one person's pieces into A2's pool, then those of the best two others. After each: poor joins and how far apart the poses are, the turn right back (planted or not, how far he runs on, how long he stands tall), side to side every 0.45, 0.6 and 0.8 s, how soon he is off the mark, planted feet, changes of person. The scripts of topics 11 and 20 measure these; use them, so that the numbers stand beside theirs.
4. The same with trunk and arms brought half way to one posture. Look at it: does it take the strength out of the basketball player?
5. What is still missing after that?

Deliver a page private to CJ, called only "Trial A3". Nothing to set. Its address in the conclusion, its file in `work/21-researcher/`. Name RoboMoCap, ACCAD and CMU as sources at the foot of the page.

How: about three hours. Strips before numbers. Do not put raw downloads into the repo, only what the page needs. Push at least every 30 minutes.

Read, on this branch: results 11, 13 and 20 with their checks, the scripts of 11, 13 and 20. On `motion-oneshot` at 2e70826: `tools/mocap/`, `tools/motion-oneshot/`. Not other briefs or results from 14 on, `mediator/`, `docs/`, commit texts.

The checker steers A2 and A3 first and writes what he sees, then opens two sessions himself and rebuilds questions 1 and 3 with a stick script of his own.
