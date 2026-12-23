# 21 check: is RoboMoCap really too calm for our man?

For CJ, in five lines:
1. Yes. With my own reader and my own rule for a turn, D54's people come in at 1.5 m/s (middle), 2.9 at the very most, and never get their hips down to 80 cm. The main table holds up.
2. ACCAD's three come in at 3.2 to 4.3 and sink to 74 to 81 cm on the same measure. In my strips the difference is plain to see: they sink into the turn, RoboMoCap's people stop nearly standing.
3. The speed is not a fault of the file or of the clock: in standing jumps the bodies in these files fall at 8.9 to 9.6 m/s², close to the true 9.8. At the 90 pictures a second some files name it would be about 5.
4. Two things do not hold up: "mostly one long step", and the calls on which sessions have good feet. Neither changes the main point.
5. Stopping after question 1 was what the brief asks for. There is no Trial A3 to steer, so questions 2 to 5 are open, not answered.

Written by the checker, 23 December 2026 by this machine's clock. Up to the last part, written before opening 21-conclusion.md.

## What I did, in order
1. Read the handbook, the brief and 21-data.md.
2. Wrote `stick.py`, `run.py`, `strip.py` and `steps.py` and got their numbers, **before** opening the researcher's scripts. My reader works out the joints from the BVH itself and does not use the game's `real.js`.
3. Then read `turns.js` and `convert.py` and ran them again.

The brief says two sessions; I took all 14 of D54, because the files are small, seven of D53, D55, D47 and D45, and four each of D31, D43 and D56: 189 MB in all, none of it in the repo.
The comparison with ACCAD and 102 uses the pieces in Trial A2's pool (`pool-turns.js`), as the researcher's does. I did not go back to ACCAD's own files, so an error in that pool would be in both our tables.

**Not blind in one place:** while looking for how to steer the page I read `work/20-checker/seen-first.md`, which says what topic 20's checker saw in Trial A2, before I steered it myself.

## Steering first
Trial A3 does not exist, so only A2 could be steered: real keys, the page's clock stepped, stills 0.12 s apart (`a2-steered.jpg`). Stills, not a moving man, and one try of each.
- **W then S:** runs on upright for about half a second, then drops low within one or two pictures, comes back up tall.
- **D then A:** brakes on a wide stance, a foot out against his way; reads as a plant. About half a second later he is folded far over.
- **Side to side every 0.6 s:** wide and low, comes up between.
- **Let go:** ends upright, feet close, arms in. No ready stance.

## Question 1, rebuilt

| | turns, mine / his | in m/s, middle (most), mine | his | out, mine | his | hips lowest cm, mine | his |
|---|---|---|---|---|---|---|---|
| D54, 14 people | 206 / 151 | 1.5 (2.9) | 1.6 (2.8) | 1.7 | 1.8 | 93 (85) | 93 (87) |
| ACCAD Male 1 | 7 / 7 | 4.3 (4.8) | 4.3 (4.7) | 4.1 | 4.1 | 78 (71) | 80 (74) |
| ACCAD Male 2 | 6 / 6 | 3.3 (3.7) | 3.3 (3.7) | 3.3 | 3.4 | 74 (71) | 78 (73) |
| ACCAD Female 1 | 7 / 6 | 3.2 (4.0) | 3.7 (4.0) | 3.4 | 3.4 | 81 (54) | 82 (57) |
| 102, basketball | 10 / 9 | 2.5 (3.6) | 2.7 (3.5) | 3.3 | 3.7 | 70 (61) | 74 (63) |

- I find more turns because my rule has no least change of speed, so slow ones count too. My hips are measured from the resting toe, which puts the pool's people about 3 cm lower than his.
- At 2.5 m/s or more coming in: 1 of my 206 (his 2 of 151). Hips at 80 cm or lower: none in either.
- Speed session by session (99% value): the same as his to 0.1 m/s in all 14.
- **The hardest push** (largest change of speed in the turn, middle): D54's sessions 4 to 7 m/s², ACCAD's three 10 to 13, 102 9. That is a second, separate sign that these are calm turns.
- **Strips** (`strips.png`, three from the pool, then the six fastest I could pick from five sessions): in RoboMoCap the front leg is nearly straight and the hips stay up while the speed runs out, and he spends 0.2 to 0.9 s at under 0.7 m/s (middle of each session with more than one turn, except session 14). ACCAD's men have a bent back leg; Male 1 and Female 1 hardly spend any time that slow, Male 2 about 0.3 s.

## Can the files be trusted?
- **Clock and size:** in D31 (jump straight up) the hips should speed up downwards at 9.8 m/s². At 120 pictures a second I get 9.3, 9.2, 9.6 and 8.9 for four people (50 jumps). Session 1 is one whose file says 90, and it needs 120 like the rest. So 120 is right, and the sizes in the files are at most about a tenth too small.
- **Size on our man:** his doubt about leg length is fair, but it cannot rescue the data. To reach ACCAD's 3.3 m/s the middle turn would have to be scaled up twice as much.
- **Refused files:** I saw the same. The larger files are sent on to us.aws.cdn.hf.co, which is closed here. I tried once and went no further.

## Mistakes and weak places

1. **"Mostly one long, calm step" is not shown.** His count is right as a count (144 of 151 with at most one landing), but it splits into **73 with no landing at all and 71 with one**. It starts only when he is already under 80% of his speed. Looking back a full 0.8 s from the slowest moment, my D54 turns have 0, 1, 2, 3 or more landings in 50, 82, 69 and 5 cases, so about a third take two steps or more. ACCAD's do too, and more often (19 of 20). The planted foot "30 cm ahead" is also a middle that hides two kinds: in 46 of the 151 it is 10 cm ahead or less, and sessions 7 and 9 have it level with the hips. What does hold is slow and upright.
2. **The zeros in the slide column are not good feet.** `turns.js` skips every picture where the toe is over 4 cm, and a planted foot with no picture left is written down as 0 cm. In D54 session 14 that is 47 of 68 plants, in D53 session 14 24 of 55, in D54 session 12 48 of 192. Left out instead (`slip0.js`): D54_014 goes from 0.0/0.8 to 0.6/1.0 on only 21 plants, D54_012 from 1.7/3.7 to 2.5/3.8, D53_014 from about 0/2 to 1.1/8.3. The 0.0 and 0.2 values of D55_013, D47_012 and D45_014 look like the same thing; I did not recount those.
3. **Which sessions slide depends on the measure.** Mine only counts a foot while its toe is slow (under 0.8 m/s), so it is kinder. It gives 0.8 to 2.5 cm in the middle and 2.8 to 6.0 in the worst tenth for all 14, and 1.5 to 2.6 and 2.9 to 4.3 for ACCAD and 102. So RoboMoCap's feet are close to the pool's or somewhat worse, not split cleanly into good and bad sessions.
4. **"Turns" are not all "plant and change direction".** Both our rules also count curves and turning round to go back to the start. That pulls the middle down a little. It does not touch the "most" values, which are low as well.
5. **Only D54 covers all the people.** D53, D55, D47 and D45 were opened for the three men only. He says so. "RoboMoCap has no low stance" is therefore shown for three people, not for fourteen.

## Two actions he did not open
I looked at two others whose instructions sound livelier, four sessions each, for speed only:
- **D56**, "move freely as if avoiding someone: change speed and direction whenever you like": 68 turns, in at 1.2 (most 1.8), hips 94.
- **D43**, "run hard along the straight sections": top speed (99%) 1.0 to 2.1 m/s, 32 turns, in at 1.3 (most 2.5).

Neither is faster than D54. The other actions I have not looked at.

## Table by table

| Table in 21-data.md | Verdict |
|---|---|
| 2, turns beside ACCAD and 102 | **Holds up.** Rebuilt with my own code; the gap is far bigger than any doubt about size |
| 2, the bullet "one step or many" and "30 cm ahead" | **Does not hold up** as a description of the movement (point 1 above); the counts themselves are right |
| 3, session by session: speed, turns, in, hips | **Holds up** |
| 3, slide, and the list of good and bad sessions | **Does not hold up** for 14, **with a warning** for the rest (points 2 and 3) |
| 4, stops, low stance, bounds, shuffles: speed and hips | **Holds up with a warning.** In the seven of its twelve sessions I opened, speed agrees to 0.1 m/s and hips to about 4 cm, but it is three people. In D45_003 my floor was thrown out by the lost skeleton, so I have only the speed there. His stop times I did not rebuild |
| 4, slide | **With a warning:** the zeros, as above |
| 5, the strips | **Holds up.** My own strips, picked by my own list, show the same |

His scripts run again give the same lines for all 14 of D54, D53_014 and the pool.

## Question 3
The brief asks me to rebuild it. There is nothing to rebuild: no piece of RoboMoCap was put into a pool. By the brief's own words ("if they are no good, say so and stop there") that is right.

## Not checked
The markers and the cleaned body (closed to us). The videos. His stop times. The head-sensor agreement of 0.81 to 1.00 (I saw 0.99 for session 2 only). His count of 17 sessions with a lost skeleton beyond reading his output, where it is right. ACCAD's own files.

## Scripts
`work/21-checker/`: `python3 run.py DATA LAB` gives `numbers.txt` (DATA holds the BVH files named D54_002.bvh and so on), `steps.py` the landings, `low.py` the other actions, `strip.py` the strips, `slip0.js` the slide without empty plants, `steer.js` the stills of A2.

## Against the conclusion
Written after the part above was pushed. No number above was changed; one sentence about how long they are slow, in the strips paragraph, was made more exact.

| Answer in 21-conclusion.md | Does the data support it? |
|---|---|
| Nothing for turns; too calm | **Yes.** Speed, hip height, hardest push and strips all say so, in his numbers and in mine |
| Nothing for stops or low side to side | **Partly.** True of the three men. Eleven people were not looked at there, and the short version at the top of his file does not say that; his "how sure" does |
| "About half the speed of ACCAD's people" | **Yes.** 1.5 to 1.6 against 3.2 to 4.3 |
| "One step, but a soft one" | **Soft, yes. One step, no.** About a third of the turns take two landings or more in the last 0.8 s |
| "Feet fine in about half the sessions" | **Not shown.** Some of the good sessions are empty measurements. It does not matter to his answer, as he says himself |
| No better person to pick; session 2 is the best | **Yes, for D54.** Session 2 has the fastest turns in my list too |
| No Trial A3 | **Yes,** as the brief asks |
| "It could make him slower and taller" in the pool | **Not tested,** and he says so. A search that weighs speed might just as well never pick these pieces |
| "Opening the refused host is not worth it" | **Mostly.** Better files would not make the people faster, and the jumps show that clock and size are about right. It is the only way to learn how good the feet are |
| Sizes unsure by "about a tenth" | **Yes.** The jumps give the same: up to about a tenth |
| What is still missing, and to record it or look at the paid pack | **Advice, not a finding of this data.** I did not open topic 20's list or topic 13, so I did not check the items or the price |

**In all:** the main answer stands: leave RoboMoCap out for hard turns. Read "nothing for low side to side" as "nothing in the three men we opened".
