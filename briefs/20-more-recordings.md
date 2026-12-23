# 20: Does Trial A get better with more recordings, and which ones would help most?

CJ, 24 Dec 2026, 00:32: "i feel like this system is getting us somewhere. it feels promising"; 00:33: "reminder, we're still in infinite usage week". Before, 23 Dec, 23:45: "without that, any 180 movement is going to feel like we're on ice and unrealistic".

The check of topic 11 says that too few recordings are the likely cause of what is weak in Trial A, and that nobody has tested it. This topic tests it.

Known:
- **The man: Trial A** (`work/11-researcher/`: `man.js`, `pool.js`, `build-data.js`, `run.js`, `measure.js`, `page.html`; results 11 with its check). All recordings lie in one pool, and many times a second the piece is looked for that fits how he moves now and where the stick wants him. CJ steered it and another trial without knowing how they work: 24 Dec 2026, 00:14, "huh yeah trial A is kinda sick"; 00:15, "trial A, no question"; 00:32, "i feel like this system is getting us somewhere. it feels promising".
- CJ's two rules for it: pieces get tags that lean the search and never shut one out ("like a jog might work as a transition into a run, but if it's forced as a jog, another anmation might skip past a good blend and look choppy", 00:21); and no sliders for him.
- Its weak spots: thrown right back he stands up tall and drifts on 1.1 to 1.6 m; side to side every 0.6 to 1 s he stands up in the middle. How far apart the two poses are at a change (his search's own measure; over 4 is a poor join), middle value: an easy stick 1.0, a quick one 3.5, side to side every 0.8 s 4.5, with 64% poor joins.
- More recordings, free to use in a sold game with the source named: topic 13, with its check (ACCAD first: about 29 s of turning; loader `work/13-researcher/to_bvh.py`, which puts them on our man through `real.js`; tennis first steps; football is legs only and does not belong in this pool). RoboMoCap (CC BY 4.0, on huggingface.co: D53 to D55, D45, D47; about 21 minutes of cuts and 12 of low shuffles) has never been opened: try it first; if the site is refused, say so in a line and go on.

Find out:
1. Take out before you put in: Trial A with a quarter, a half and all of its hard changes of direction, the same stick. Do the joins and the 180 get worse as pieces go? That says whether more would help at all.
2. Put in ACCAD's turns, stops and side pushes, cleaned where a marker slipped (say which were left out). Then whatever RoboMoCap gives. After each: joins, the 180 (does he plant now?), side to side, how soon he is under way, planted feet, how often the new pieces are played, and what got worse.
3. Do men of other sizes and habits mix in one man, or can one see him change from one person to another? What helps (size, posture, one person's pieces cheaper)?
4. Which changes still have nothing good after that? Give the shopping list: the ten recordings that would help most, each with the way in, the turn, the way out and speeds, by the joins that are worst now. It should be plain enough to hand to somebody who records.
5. How large may the pool grow before it is too slow or too heavy for a browser with ten men?

Deliver a page private to CJ, called only "Trial A2": the same man with the fuller pool. Nothing to set. Its address in the conclusion, its file in `work/20-researcher/`.

How: about three hours. Look at strips before you believe a number. Push at least every 30 minutes.

Read, on this branch: results 04, 05, 08, 11 and 13 with their checks, the scripts of 11 and 13. On `motion-oneshot` at 2e70826: `tools/mocap/`, `tools/motion-oneshot/`. Not other briefs or results from 14 on, `mediator/`, `docs/`, commit texts.

The checker steers A and A2 first and writes what he sees, without looking up which pieces are new, then rebuilds questions 1 and 2 with a stick script of his own.
