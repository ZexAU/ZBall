# 27 check: a sprint for the new man

For CJ, in five lines:
1. The strides hold up: at 7 m/s my own count gives 3.3 steps a second of 2.13 m, and the planted foot stays put to about a centimetre.
2. The start does not hold up as written. "1.9 s and 9 m to 95% of 7 m/s" is one start, from one stance. From 100 stances, 22 began to sprint only after more than 1 s; those take about 3.1 s and 13 m.
3. It happens when he has to turn round first. On the page he then runs at 3.3 to 4 m/s for over a second with R2 held, and it looks as if the button did nothing.
4. The legs look like a sprint, the arms do not: his hands never come nearer than 33 cm below the shoulder, and in the jog of today they come to 13 cm.
5. With the ball and a wild stick, 11 to 14% of the flights are helped, as he says. But his count of joints that leap leaves out the arms and trunk when there is a ball, and does not say so.

Written by the checker, 24 December 2026. Scripts and tables: `work/27-checker/`.

## How it was checked

- First the page, steered with keys in a closed frame as claude.ai shows it, without the browser part claude.ai takes away; its clock was stepped by hand so that every picture could be looked at. Not on claude.ai itself, not with a pad, and not at true speed: what I say of the look comes from still pictures in a row.
- Then the numbers, with scripts of my own that take the three men out of the page's own file. Only after that the researcher's scripts.
- Not blind: the page's code names the ways behind the letters (K is way b, L way a, M is A5), and I read 27-data.md before I steered.
- `motion-oneshot` was at 6a4133b when I cloned it; A5's files were taken from 13f2531, as the researcher's. The titles of a few commits on lab went past me.

## 1. What I saw on the page

Top 7 m/s, K and L with and without the ball, M's start and stop without. (`out/seen-1.jpg`, `out/seen-2.jpg`, `out/flat-out.png`, speeds in `out/steer.txt`.) The run hit its time limit there, so M's turns and M with the ball were not steered on the page.

- **The start is two different things.** In 7 of my 12 starts of K and L he leapt to 4 m/s, then ran on at 3.3 to 3.7 for a second, and only after 1.6 s or more went into the sprint. In the other 5 he was in it after 0.6 to 0.8 s. Same key, same letter; what differed was how he stood.
- **Flat out, the legs look like running fast, not like a film played too fast.** Long steps, a high front knee, the back leg nearly straight at push-off, both feet off the floor between steps.
- **K and L are hard to tell apart.** The clearest difference is the foot in the air: K holds it toes down, hooked, at a right angle to the shin; L lets it trail in line, which is nearer the recordings.
- **The arms do not run flat out.** They swing low and mostly behind him. The front hand stays at belly height.
- **He is upright** at full speed (7 to 8° of lean), more upright than the jogger M (14°). That agrees with the measurements (about 10° at top speed), but beside M it may look less eager.
- **The stop and the turn right round** read well in still pictures: he sits back and sets a foot far in front.
- **The ball** stays by his hand and in front of him, and I saw no picture with it inside a leg.

## 2. The most important numbers, made again

### Strides, ground time, slipping (`out/steady.txt`)

My rule for "foot down": its lowest point within 1.5 cm of the lowest it ever gets, and the ball of the foot slower than 1 m/s.

| Man, m/s | Stride s, mine (his) | Stride m, mine (his) | On the ground s, mine (published) | Slower than 0.5 m/s, s, mine (his) | Foot slides, most, cm, mine (his) |
|---|---|---|---|---|---|
| L (a) 6 | 0.657 (0.658) | 3.94 (3.95) | 0.170 (0.178) | 0.156 (0.158) | 1.6 (0.3) |
| L (a) 7 | 0.608 (0.617) | 4.25 (4.32) | 0.146 (0.155) | 0.136 (0.142) | 1.4 (0.4) |
| L (a) 8 | 0.549 (0.550) | 4.39 (4.40) | 0.126 (0.139) | 0.118 (0.108) | 1.6 (0.4) |
| K (b) 6 | 0.657 (0.658) | 3.94 (3.95) | 0.175 (0.178) | 0.160 (0.158) | 1.0 (0.3) |
| K (b) 7 | 0.608 (0.608) | 4.26 (4.26) | 0.151 (0.155) | 0.141 (0.142) | 1.1 (0.4) |
| K (b) 8 | 0.549 (0.550) | 4.39 (4.40) | 0.132 (0.139) | 0.121 (0.125) | 1.5 (0.3) |
| M (A5) | 0.716 (0.700) | 3.01 (3.02) | 0.189 | 0.173 (0.167) | 1.3 |

My slide is larger because my rule also counts the moments in which the foot lands and leaves. A5 has the same 1.3 cm by that rule, so the sprint is no worse.

### The start (`out/starts.txt`)

100 stances, reached by a little walk and a stop; then the stick to any side with R2 held. Top 7.

| | Sprint begins, s: middle, 9 in 10 | Later than 1 s | 95% of top after, s: middle, 9 in 10 | Metres: middle, 9 in 10 |
|---|---|---|---|---|
| Researcher, one stance | 0.47 | | 1.9 | 9 |
| K | 0.63, 1.66 | 22 of 100 | 2.02, 3.08 | 9.2, 13.3 |
| L | 0.66, 1.66 | 22 of 100 | 2.05, 3.08 | 9.2, 13.2 |
| K with the ball | 0.63, 1.66 | 19 of 100 | 1.93, 3.00 | 8.5, 12.6 |

By how far he must turn, middle value for K: 0.49 s up to 45°, 0.57 s to 90°, 0.64 s to 135°, 1.66 s beyond.

Why (`out/why.txt`, one late start): the sprint takes him only above 3.7 m/s, running within about 29° of the stick, and in a pose near enough to the sprint's. After a turn the recordings carry him at 2.9 to 3.9 m/s, so he hangs about that line. For some of that time he was above 3.7 and still not taken; which of the other two conditions held him back I did not find out.

### The wild stick (`out/wild.txt`)

240 s each, two sticks of my own.

| | Flights helped, mine | His | Slipped from the hand | A joint leaps over 9 m/s, of 28,800 pictures: no ball | With the ball |
|---|---|---|---|---|---|
| K (b), top 7 | 13%, 11% | 11% | 2, 4 | 26, 16 | 117, 110 |
| L (a), top 7 | 12%, 13% | 13% | 1, 4 | 21, 38 | 146, 107 |
| K (b), top 8 | 13%, 12% | 13% | 4, 1 | not run | 124, 121 |
| L (a), top 8 | 14%, 11% | 13% | 2, 2 | not run | 151, 138 |
| M (A5) | 3%, 5% | 2% | 0, 3 | 16, 19 | 59, 65 |

- The help is real help: nearly every helped flight got pushes that add up to 0.5 m/s or more.
- With the ball my leaps are about five times his. His script skips elbows, wrists, trunk and head as soon as there is a ball (`wild27.js`, the line with `elbow|wrist|mid|neck|head`), and he has no heels in his list. Most of mine are the wrist and elbow. A5 has them too, about half as many.
- Without the ball nearly all of A5's leaps are heels; leave the heels out and A5 has 2 and 0, against his 1.

## 3. Three published numbers, looked up again

- **Strides at each speed**, [Dorn, Schache and Pandy 2012](https://doi.org/10.1242/jeb.064527), table 2: every length, rate and ground time in his table is right. I got them from two copies of the paper, also through an automatic reader. The nine were five men and four women, and only seven of them ran at 8.99.
- **Knee lift**, according to PubMed, [Clark, Meng and Stearne 2020](https://doi.org/10.1242/bio.053546), read in the text itself: both lines are right. But the line for the thigh *behind* him explains almost nothing of the spread between people (R² 0.06; 0.51 for the front), so "27 to 30° behind" is a weak target. The same paper's line gives 3.75 steps a second at 7 m/s against the 3.3 he builds on, so his man takes long, slow steps for that speed: right for Dorn's runners made taller, at the low end of what people do.
- **Lean**, according to PubMed, [Osterwald and others 2021](https://doi.org/10.3390/sports9100137), table 3, read in the text itself: 34.3 and 33.0° on the second step, 10.6 and 9.9° at top speed. Right. The first step, which he does not give, is 48 and 46°.
- Also right, on the way: the professional players' 6.34 m/s, 3.35 and 7.69 m/s² and 1.46 s to a stop (according to PubMed, [Cabarkapa and others 2024](https://doi.org/10.3389/fspor.2024.1394739)). He leaves out their braking: 4.0 m/s² on average, 6.9 at most. The man on the page brakes at 4.2 to 5.3 on average.

## 4. His tables, one by one

| Table | Verdict |
|---|---|
| Strides, and brought to 1.90 m | **Holds up.** |
| The rest of the body | **Holds up with a warning:** two of its rows checked; the thigh behind him is a weak line. |
| How soon, how he slows, with the ball | **Holds up with a warning:** only the professional players looked up again. |
| Steady on a straight line | **Holds up with a warning.** The numbers are right, but the stride's time and length are put in from the published table, so that they come out within 2% shows the code works, not that he looks real. The row "a 7" (0.617 s, 4.32 m) is his counting in whole pictures; it is 0.608 and 4.25. The table leaves out the arms, which his own script does measure. |
| The recordings and A5 by the same ruler | **A5's row holds up.** The recordings I did not measure again. |
| Into it and out of it: from a stand | **Does not hold up** as a general answer. One stance, straight ahead. |
| Into it and out of it: stops and turns | **Holds up with a warning.** From 12 moments of the stride I get the same (top 7: stop in 1.3 to 1.7 s and 5.0 to 5.9 m; turn of 90° down to 2.8 to 4.2 m/s). What it does not say: after a turn of 90° he needs 2.3 to 2.8 s to be back at 95% of his speed, after a turn right round 3.3 to 3.5 s. |
| A stick thrown about | **Help and slipping hold up. The leaps with the ball do not:** arms, trunk and head are left out without a word. |
| The ball on a straight line | **Holds up.** 0 of 213 flights helped at 6, 7 and 8; 1.6 bounces a second; 0.43 to 0.58 m ahead of the hips. The ball never came inside a leg's middle line. His speeds are 6, 7 and 8 themselves; the page takes 5% off with the ball. |
| M is A5 | **Holds up.** 9,600 pictures of my own sticks without the ball, farthest joint apart 0. |

Other mistakes and gaps in the text:

- "He leans up to 34° more as he speeds up" is not what the code does. It adds 0.8 of the angle that belongs to the push, at most about 18° at 4 m/s². In the first second of the sprint his trunk leans 20 to 22° on average. The 34° are the published second step.
- "Arms swung 1.35 times as wide": measured at 7 m/s, L's upper arm goes 8° forward and 65° back, K's never comes forward of straight down (11° short of it, 65° back). A5 jogging: 3° and 55°. The one measurement in his own table, for a first step, is 64° forward and 69° back. The data does not say that the arms stay behind him.

## 5. How sure, and what was not checked

- Strides, slides, starts, turns and help are counted on the page's own men and repeat exactly. How often a late start comes in play depends on how often he must turn round first; my 100 stances turn him to every side equally.
- What I say of the look is one reader's eye on still pictures. Nobody has yet judged it moving at true speed.
- Not checked: the held bend, the ball in stops and turns, 9 and 10 m/s with the ball, the phone size, a real pad, the page on claude.ai, his sources other than the four above.

## Against the conclusion

Written after the part above was pushed; only then did I open 27-conclusion.md.

| What it says | Does the data support it? |
|---|---|
| He can sprint from what we have; not a film played too fast, up to 8 m/s | **Yes, for steady running.** The step rate and the pictures bear it out. The words leave out the start: when he must turn round first, he does not sprint for about 1.7 s. |
| Take the stretched way (L) | **Open.** In the numbers the two are as good as equal: same starts, stops, help and slides. The difference is the foot in the air. It is a matter of taste, and he calls it a guess himself. |
| 7 m/s suits him; professional players reach about 6.3 in 10 m | **Partly.** The 6.3 is right, but that is where 10 m got them, not their top speed. It does not point to 7 rather than 6 or 8. He calls this a guess too. |
| At 8 m/s starting and stopping take 18 of the 28 m; at 7, 9 m and more than 5 | **Yes, from a good stance.** At 7, after a turn round, it is 13 m to get there, not 9. |
| The ball stays with him on a straight line | **Yes.** |
| In hard turns it needs help about six times as often as now | **More often: yes. Six times: no.** By my sticks it is 11 to 14% against 3 to 5%, about three times. And this was a stick thrown about, not hard turns alone; those he measured apart, at 2 to 6% helped. |
| The joins hold; he goes in at a jog's speed on the step that fits | **Feet and legs: yes. Getting in: not always**, see the start. |
| The few hard leaps left are most likely in the braking steps | **Not shown.** With the ball most of them are in the wrists and elbows, which his count left out. |
| The arms are the least true part | **Yes**, and more so than he says: they hardly come in front of him at all. |
| Turns of more than about 50° take twice as long as now | **Yes.** 90°: 1.5 s against 0.8 to be on the new way. To have his speed back takes three times as long, but it is a higher speed. |
| 9 and 10 m/s break down | **Yes for 10** by my count (thighs 78 to 79°, 0.10 s on the ground). I did not run 9. |
| Next: try L and K at 7 with the ball, then the build | **The trial, yes. The build, not before the late start is mended:** a player who turns and holds R2 meets it at once. The arms can wait for the trial's answer. |
