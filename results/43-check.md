# 43 check: can the guard be trusted?

1. The numbers in 43-data.md are right: what I built again or ran again came out the same or close. No fault in the scripts changes the answer.
2. Of ten small faults of my own in F, the guard alone finds 6, three of them only just. It misses the knee that shakes after a left turn, a trembling hand, a glide as he stands and a crooked trunk in left bends.
3. Beside the old man on the same stick, 8 of 10 give an alarm. But that works only while both men do the same: set F off 0.1 s later, with no fault in him, and it gives 4,813 new alarms.
4. On a real basketball player it had never seen (CMU 78, 74 s) it finds 15 faults. F in as much time has 27 to 43. So it does tell F from a player, but a player does not pass it either.
5. The exam, marked again my way: on 13 of 28 complaints the blamed man stands out by the right measure. Blame dealt out at random gives 5. There is something in the numbers, but it is far from a guard.

Studied: `motion-oneshot` at c63f820, `main` at 1fccf47 (only `docs/DECISIONS.md` and `docs/review-lessons.md`, for CJ's words). Scripts and raw output: `work/43-checker/`.

**What I had seen that could steer me:** the researcher's exam table is inside `43-data.md`, so my second marking is not blind. `43-conclusion.md` was not open until this was pushed. I looked at `work/42-mediator/cj-notes.md` after my own first run was started.

## 1. Built again before I read the scripts
My own driver, stick and sums (`drive.js`, `stand.js`; `out/rebuild-a.txt`, `rebuild-b.txt`, `stand.txt`). For how F is started I used `men33.js` of topic 33.

| Number | 43-data.md | Mine |
|---|---|---|
| F loses the ball for good, 180 min of wild stick | 10 | 5 (another stick; mine must be over 2 m away for 5 s on end, theirs once) |
| Forearm longer than it is, worst | 20 cm | 14.5 cm; and up to 19 cm too short |
| F turns by himself in 10 s of standing | 42.9 degrees | 42.1; 111 in 60 s |
| One shoulder under the other as he stands, worst | 21.4 cm | 23.3 |

All four **hold up.** The forearm is rarely so long: 99 of 100 pictures are within 1.3 cm, 999 of 1,000 within about 5.

Run again with their scripts: the fifteen idles came out the same to the letter; F's 235 faults and 10.9% come out of the saved report; the 13 held-out CMU people that are in no other group give the same 13 faults.

## 2. Ten faults of my own
`plant10.js`, written and pushed before it was run. "Alone" is the researcher's own rule: a fault that is new, twice as frequent, or half as bad again than in F's report. "Beside" is `same.js`, 4 wild minutes.

**A mistake of mine:** in the first run faults 4, 5, 9 and 10 switched on in one picture, and in 4 the ball did not go along. The guard partly caught that jump and not the fault. I put them in again, coming on over 0.3 s; the table shows those. First run: `out/planted10.txt`; second: `out/planted-soft.txt`.

| | Planted | Alone | Beside: new alarms, half seconds |
|---|---|---|---|
| 1 | left forearm jumps 20 degrees for 0.1 s, one join in forty | just: hand snap in stops 3.8% | 44, hand |
| 2 | right knee shakes 1 cm as he stands, only after a left turn | **missed** | 2 |
| 3 | head nods 12 degrees as he runs, ball in the left hand | found: head up 2.8% | 51, head |
| 4 | he glides 6 cm to the side as he stands, every 8 s | **missed** | **none** |
| 5 | left foot points 35 degrees out as he walks | just: foot slides in starts 1.8% | 37, foot |
| 6 | ball 8 cm out from the left palm at a run | found: ball bent 37%, was 9% | 109, ball |
| 7 | he stands still for 4 pictures, one join in twenty-five | found: hips snap in turns 13%, was 7% | 679 |
| 8 | the free hand trembles 0.8 cm as he stands | **missed** | **none** |
| 9 | trunk 12 degrees more to the left, only in left bends | **missed** | 212, trunk |
| 10 | feet skate: carried on 15% faster than his legs walk | just: foot slides 6% going straight | 490, 26 of them the slide |

Alone 6 of 10, beside 8 of 10. Knee after a left turn is the brief's own example.

**How much of "alone" is chance?** F against himself with other seeds, nothing planted: 2, 5 and 6 "new or much worse" faults (`null.js`, `out/null.txt`). So one or two such lines prove nothing to a reader who does not know what to look for. For 9 the only new line was "head up 0.9%", which also comes with nothing planted: I count it as missed.

**What "beside" is worth.** It also says how much of the time two men are more than 1 mm apart. That sees any change at all, by the way it is made, so it does not show that a change is a fault. Its alarms do, but only on the same path. With F set off 0.1 s later the alarms of my first ten drown: nothing planted 4,813, with a fault 4,815 to 7,169.

## 3. Recordings it has not seen
CMU people who are in none of the researcher's groups (`unseen.js`, `out/unseen.txt`), judged by the guard's own rule, foot in the floor left out.

| Who | Time | Faults | Over a limit, share of looks |
|---|---|---|---|
| CMU 78, basketball: runs, turns, spins, feints, guards | 74 s | 15 | 1.3% |
| CMU 17, acted walks | 7.9 min | 5 | 0.3% |
| CMU 40, 41, 56, 10, walking | 7.9 min | 2 | 0.0 to 0.1% |
| CMU 128, runs and stops | 12 s | 1 | 0.5% |

- **Quiet on walkers, not on a ball player.** The player's 15: arm in trunk, leg and other arm; hips low; neck, shoulder, head and elbow speed; trunk to the side; and more. Those are what a low, quick dribbler does.
- **F for as long as the player,** ball measures left out (`fair.js`): 27 to 43 faults on the wild stick, 29 to 39 on a tame one; over a limit in 11 to 13% and 5.5 to 7.2% of looks, against his 1.3%. This is the best argument for the guard: the gap is real.
- **These recordings would mend the weak spot.** `43-data.md` says that people with a ball and people who run fast are few. CMU 78 is 34 short takes of just that, up to 5.9 m/s, from the same source, and was not used. He carries no ball in the file, only his body.

## 4. The exam, marked again
`mark-again.js`, `out/mark-again.txt`: 28 complaints that some measure could see. Found means that the right measure is a fault on the man he blamed and comes at least twice as often as on the middle one of the others.

- The right measure is a fault on the blamed man: 19 of 28. He also stands out by it: **13 of 28.**
- By chance: the same rule with the blame dealt out at random, 400 times: 5 in the middle, 10 at most (`chance.js`). So 13 is more than luck.
- The 13: L2 stance, carrying, double dribble, short arm swings, hand teleports, offhand still, stiff arm (twice), slowly rotates, shoulder drops, and the three of the sprint's start.
- Missed outright: knees in (A5; N and F), elbow bent backwards, arm past full, walking backwards from a stand, watching the ball, chicken flap, the dishes, toes backwards.
- The researcher is harder on the tool ("only 3 of 21 told apart"), because they ask whether others have the fault at all and I ask how often. Mine is the kinder reading: it may pick the best of several situations, and several rows are about the same stand or the same three men.

**Left out of the researcher's list:** "the bounce is weird" (24 Dec 23:14). And two praises: "E is slinky as hell" (24 Dec 02:34) and "N seems to dribble well" (26 Dec 02:51). They make line 3 of the data stronger: E has the most faults of all men, 252.

## 5. Mistakes and weak spots in the scripts
1. **One loose person sets a limit.** The limit is the second-highest person's, in a "standing" that takes in anything done on the spot. So as he stands a foot may slide 47 cm a second, both feet planted he may turn 155 degrees in a second, and a hand may snap 15 times as hard as the middle person's. That is why the glide and the trembling hand pass (`out/limits-look.txt`).
2. **15 of the 73 measures are a fault on none of the 22 men** (`out/chance.txt`). Some rightly (thigh, shin). But among them are the measures for the complaints it missed: elbow behind the shoulder, free arm wild (up and down, to and fro), ball off the palm, hand under the ball. As they stand they can't find anything.
3. **The knee shake is almost never looked at** (7 of 422 half seconds, as the data says). That is how both his "shake" and my knee get through.
4. **"18 others held out" is not quite so.** CMU 06 is also among the 28 the limits come from, with other takes. And the "3 times as often as held-out people" in the fault rule comes partly from the same people it is then tried on. Neither helped the tool: 06 has the most faults of the group, and without those rates the count hardly moves (48 instead of 46, `out/unseen-rate0.txt`).
5. **Something left out of Part 8.** F locked against F with the new stop is "the same to the picture" in all 120 runs without a stop: true. But the same output says that the wild stick was the same in 0 of 5 minutes and apart 93.7% of the time (`out/same-Flock-Fstop.txt`; mine, 2 minutes: 96.8%). After the first stop he is somewhere else, so as he is really played nothing can be held against the old one.

## 6. Table by table

| Part of 43-data.md | |
|---|---|
| 1, the exam written first | holds up with a warning: three of his sayings are missing. The order (exam, limits, men) is as told, by the commits |
| 2, the fifteen idles | holds up, the same to the letter |
| 3, the tool and its limits | holds up with a warning: points 1, 2 and 4 above |
| 4, recorded people | holds up; a ball player does worse than its walkers |
| 5, the men | holds up. The number of faults is no grade: it hardly changes from 10 to 180 minutes, but is 27 to 43 in 74 s |
| 6, the exam marked | holds up: the count is right by its own rule, and the rule says little where all men have the fault |
| 7, the idles against his notes | holds up; the "after the fact" list is rightly called no proof |
| 8, planted faults | the table holds up with a warning. "Does better beside the old one" holds only while both men are on the same path |
| 9, the films | holds up with a warning: I looked at one still each from 6 of 59 |

## Not checked
- The runs on the other 21 men, the 180 minutes of F and the 21 running people were not run again. RoboMoCap and BallPlay were not fetched.
- "Later" was run only with my first ten, not with the four put in again.
- Whether CJ would see my ten faults. The sizes are my guess.

## Against the conclusion
Opened after everything above was pushed (commit 7ae7337). Since then only two slips in numbers were put right above (27 for 29, 48 for 47).

| What it says | Does the data support it? |
|---|---|
| Not to be trusted alone, as a judge | **Yes.** My ten faults, the new ball player and my own marking say the same |
| The Mediator may not say "this can't be wrong in another spot" | **Yes** |
| "It can say for sure what did not change" | **Only for the set runs on the stick, up to the first place that differs.** After one stop the wild stick was apart 94% of the time and no minute was the same. The conclusion warns of this for the locked idle, but calls the new stop a clean case: in play it is not |
| "It caught all twelve small faults" | **Too kind.** That any change shows as "apart" is how the tool is made. As an alarm it caught 8 of my 10, and one of those with only 2 half seconds. The glide and the trembling hand show as "different" with nothing said about what is wrong |
| Real breaks: ball lost, forearm, back level with the floor | **Yes**, I built the first two again and saw his back at 90 degrees and more. How often he loses the ball depends on the stick and the count: 5 in 180 minutes by mine, 10 by theirs |
| An alarm tells little, because every man alarms nearly everywhere | **Mostly.** That an alarm is there says little. How often it comes says more: 13 of 28 against 5 by chance |
| It cries at a ball player who runs | **Yes**, and at a second one: CMU 78, 15 faults |
| "There is too little film of people running with a ball" | **Not quite.** CMU 78 is there, free, and was not used. It has the body, not the ball |
| Fewest alarms is not best | **Yes**, and the other way round too: E, "slinky as hell", has the most faults |
| `same.js` before every new man, showing only the places that differ | **Yes, with the table of places from the set runs only.** Its list of alarms from the wild stick should not be used once the two men have parted |
| Mend the three breaks first, "they need nobody's taste" | **For the lost ball, yes.** The other two are rare moments of a man CJ praised; whether he sees them was not asked |
| Knees and shoulder: what he does all the time, not his worst moment | **A lead, as it says.** Not tested here. It fits what I found: limits set by somebody's worst moment let the glide and the tremble through |

**What I would add:** the limits are the part to mend before the measures. A limit from what a person does most of the time, by kind of stand, and with CMU 78 among the people, might find more and cry less. That is a guess; nobody has run it.
