# 29: a sprint that looks like one, the data

1. The new page is "The sprint 2" (private, in ZBall > Play now): https://claude.ai/artifact/NUgaHb96NdFonMrd7sA5Wm . Three men, letters H, P and T; he starts at one end with the ball.
2. There are three things to measure in it: the start (steps 1 to 8), the run at 7 m/s, and the ball at speed. The tables below have each of them for every man.
3. Published numbers were found for starts, for running at about 7 m/s and for a slow dribble. None was found for how far ahead a dribble at full speed lands, or for what makes an eye say "sprint".
4. So the ball at speed is worked out from flight (gravity and a bouncing floor), not copied from a measured player.
5. The page was tried in a browser set up like claude.ai's. It has not been opened on claude.ai itself, and no person has judged it.

No interpretation here; which man is behind which letter is in `29-conclusion.md`, so a checker can steer the page before reading it.

## What was studied
- Game: branch `motion-oneshot`, checkout 6a4133b. `man-a/man.js`, `ball.js` and the pools there are the same as at 9fa8dbd (Trial A6), by `git diff`. Read only.
- Topic 27: `work/27-researcher/` (its way a = letter L, its way b = letter K) and that page.
- Scripts: `work/29-researcher/` (its README says which does what). `export GAME=<that checkout>` first. Physics 120 steps a second, one man, no contact, node 22.
- Names here: **K, L** the men of topic 27; **N2** = L with a new start, lean, driving arms and the new ball; **N** = N2 with new arms and trunk at full speed and a new way of slowing down. "Top 7" is 7.0 m/s without and 6.65 with the ball.
- L here is L there: `node same29.js`, 7 sticks x 960 steps, with and without the ball: farthest joint or ball apart 0. (The ball compared with is Trial A6's with topic 27's three changes. The ball file kept in 27's folder was made from the ball before A6, so the ball on the old page and here can differ in small ways.)

## 1. Published numbers (web)
Read through a page-reading tool's summary, not page by page, unless said. Trunk in degrees from upright.

| who | first steps | source |
|---|---|---|
| rugby backs, first 4 steps | step 1.32 m, 4.28 a second, on the floor 0.164 s, in the air 0.068; foot lands 0.12 m ahead, leaves 0.74 behind; trunk about 40; 5 m in 1.03 s | Wild 2023, research.stmarys.ac.uk/id/eprint/6034 |
| team-sport men, steps 1, 2, 3 | 0.98, 1.12, 1.27 m; 4.5 to 4.7 a second; floor 0.18, 0.16, 0.15 s; air 0.04 to 0.06; 5 m 1.10 s, 10 m 1.83 | PMC5358026 |
| academy rugby | 1.27 m, floor 0.14, air 0.09 s, 4.25 a second | Calderbank, J Sport Exerc Sci |
| sprinters | foot lands behind his middle until step 4, later up to 0.26 m ahead; trunk near upright by about step 25 | Nagahara, PMC4133722 |
| sprinters, trunk per step 1 to 4 | elite 56 to 33, sub-elite 67 to 49 (out of blocks) | core.ac.uk 327694198 |
| upper arm at the start | 64 before, 69 behind | Ito, Ritsumeikan |
| running at 6.9 m/s | 3.7 steps a second | Clark 2020, taken from topic 27 |
| boys dribbling at a jog | 2.13 steps a bounce (1.1 to 3) | Parvinpour, Shafizadeh, PMC13724805 |
| speed dribble, coaches | ball "several feet" ahead, at least waist high; at full speed up to shoulder, even chin | coachesclipboard.net, breakthroughbasketball.com |
| a ball on the floor | keeps little of its slip: rebound along the floor 0.1 to 0.2 for most balls | Cross |

Not found: a measured study of what an eye uses to tell a sprint; elbow angles through the stride at speed; distance ahead of a full-speed dribble. One paper (Shafizadeh, Sheffield Hallam) could not be opened.

## 2. The start, from a stand, top 7, no ball (`node start29.js K,L,N,N2`, `out/start.txt`, `out/start-k.txt`)
Speed after the stick, and time over 5 and 10 m from a light 0.5 m on:

| man | speed at 0.25 / 0.5 / 1 / 1.5 / 2 s | 5 m | 10 m | 95% of top |
|---|---|---|---|---|
| K | 2.4 3.7 5.1 6.1 6.7 | 1.08 | 1.85 | 1.91 s |
| L | 2.4 3.7 5.1 6.1 6.7 | 1.08 | 1.86 | 1.92 s |
| N, N2 | 0.8 2.5 4.9 6.3 7.0 | 1.03 | 1.77 | 1.68 s |

Per step (N and N2 are alike here but for the arms of the first 0.2 s). N first puts one foot 0.39 m back; step 1 is the one after that:

| step | length m: K, L, N | trunk as the foot lands: K, L, N | foot lands ahead m: K, L, N | in the air before s: K, L, N | hips m: L, N | upper arm before / behind: L; N |
|---|---|---|---|---|---|---|
| 1 | 1.41 1.52 0.93 | 26 24 39 | 0.26 0.32 0.03 | .133 .117 .075 | 0.94 0.89 | -17/-72; 22/-109 |
| 2 | 1.70 1.73 0.75 | 16 16 38 | 0.27 0.25 0.07 | .158 .158 .033 | 0.95 0.88 | -6/-70; 25/-107 |
| 3 | 1.90 1.91 0.98 | 14 14 34 | 0.32 0.29 0.09 | .158 .175 .050 | 0.94 0.89 | 1/-68; 30/-102 |
| 4 | 2.01 2.02 1.18 | 11 11 28 | 0.34 0.29 0.17 | .167 .167 .050 | 0.94 0.90 | 5/-67; 37/-95 |
| 5 | 2.08 2.09 1.44 | 11 11 22 | 0.34 0.34 0.17 | .167 .158 .083 | 0.95 0.92 | 6/-66; 43/-89 |
| 6 | 2.12 2.12 1.65 | 7 8 16 | 0.36 0.29 0.25 | .158 .175 .100 | 0.94 0.94 | 7/-65; 45/-82 |
| 7 | 2.13 2.13 1.85 | 8 8 10 | 0.34 0.33 0.18 | .167 .158 .150 | 0.95 0.96 | 8/-65; 38/-73 |
| 8 | 2.13 2.13 2.06 | 6 7 9 | 0.38 0.25 0.15 | .167 .175 .183 | 0.95 0.97 | 8/-65; 36/-70 |

Upper arm in degrees from upright (minus = behind). Floor time N: 0.19 s at step 1 to 0.12 at step 8; L 0.23 to 0.125.
Out of a jog, 95% of top after: L 1.18 s, N 0.78. Out of the 180: both have turned round after 0.69 s; the sprint begins at 1.33 (K), 1.36 (L), 0.85 (N) s, and 5 m from there take 1.33, 1.34, 1.24 s.

## 3. At 7 m/s (last rows of the same tables)
| | K | L | N |
|---|---|---|---|
| trunk | 6 to 8 | 6 to 8 | 6 to 9 |
| step m, steps a second | 2.13, 3.3 | 2.13, 3.3 | 2.12, 3.3 |
| upper arm before / behind | -11 / -65 | 8 / -65 | 36 / -70 |
| foot lands ahead m | 0.34 to 0.38 | 0.25 to 0.33 | 0.15 to 0.19 |
| foot leaves behind m, knee then | 0.50 to 0.58, 164 to 170 | 0.54 to 0.61, 164 to 171 | 0.56 to 0.60, 157 |

N2 has L's arms here. N's elbow is set to 78 degrees in front and 98 behind (`A29`, `stride29.js`): a chosen number, from words of coaches, not from a measurement.

## 4. The ball at speed, straight line, both hands (`TOPS=6,7 node ball-run29.js L N N2`, `out/ball.txt`)
| man, speed | bounces a second | strides a bounce | hand on it s | in the air s | let go: ahead m, speed | on the floor ahead m | highest m | met at m | helped |
|---|---|---|---|---|---|---|---|---|---|
| K 7 | 1.54 | 1.07 | 0.30 | 0.35 | 0.57, 7.0 | 0.57 | 0.85 | 0.87 | 0 of 10 |
| L 6 | 1.54 | 0.99 | 0.31 | 0.34 | 0.48, 6.0 | 0.47 | 0.79 | 0.81 | 0 of 10 |
| L 7 | 1.60 | 1.03 | 0.26 | 0.37 | 0.56, 7.0 | 0.57 | 0.86 | 0.88 | 0 of 10 |
| N 6 | 1.25 | 1.22 | 0.18 | 0.62 | 0.72, 8.4 | 1.17 | 1.34 | 1.34 | 0 of 7 |
| N 7 | 1.20 | 1.37 | 0.19 | 0.64 | 0.78, 10.1 | 1.29 | 1.26 | 1.26 | 0 of 8 |
| N2 6 | 1.36 | 1.12 | 0.13 | 0.60 | 0.72, 8.4 | 1.19 | 1.23 | 1.24 | 0 of 7 |
| N2 7 | 1.13 | 1.45 | 0.20 | 0.68 | 0.79, 10.2 | 1.32 | 1.30 | 1.30 | 0 of 8 |

- "Helped" = the ball was pushed in flight, which a free ball never is. A stride is two steps. Trunk turned to the ball: L up to 24 to 37 degrees, N and N2 2 to 7.
- The brief asked for one bounce every 2 to 3 strides. The flight sets it: a ball that rises to 1.3 m gives about 0.8 s from push to push, 1.4 strides (2.7 steps) at 7 m/s. Two strides would need a ball that rises to about 1.5 to 1.6 m (worked out, not tried).
- Chosen, not measured: the ball keeps 0.54 of its speed along the floor at its first bounce (a hollow ball without spin, Cross's 0.15); highest point aimed at 1.30 m; hand on it about 0.19 s.

## 5. Turns and stops with the ball, at 6.65 m/s, 20 each: ten moments, both hands (`ball-turns29.js`, `out/turns.txt`)
"Waits" = he runs on until he has the ball again. "Done" = within 15 degrees of the new way, or under 0.5 m/s.

| stick | L: waits mid/most s, done s, metres, helped | N2 | N |
|---|---|---|---|
| 45 | .25/.28, 0.57, 3.8, 5 of 73 | .38/.72, 1.07, 7.2, 0 of 68 | .34/.66, 1.08, 7.2, 0 of 71 |
| 90 | .20/.28, 1.34, 6.5, 3 of 74 | .38/.72, 1.45, 7.4, 5 of 73 | .34/.67, 1.62, 7.8, 0 of 71 |
| 180 | 0, 1.52, 5.0, 1 of 71 | .39/.72, 1.96, 7.0, 4 of 68 | .34/.68, 2.01, 7.7, 0 of 71 |
| let go | .19/.22, 1.48, 5.4, 0 of 73 | .34/.68, 1.72, 7.1, 4 of 70 | .33/.66, 1.90, 7.2, 0 of 71 |
| R2 let go | 0, 0 of 79 | .38/.71, 1 of 78 | .34/.66, 0 of 77 |
| from a stand | 0, 0 of 73 | .23/.38, 0 of 55 | .23/.38, 0 of 58 |
| jog, then R2 | 0, 0 of 73 | 0, 0 of 61 | 0, 0 of 62 |

Mid is over the turns in which he had to wait (N, N2: 18 of 20; from a stand 12). Balls lost (slips): 0 in all of them.

## 6. A stick thrown about (`node wild29.js MAN 6 7`: 6 runs of 20 s, R2 on and off, hand changes)
| | balls lost in 120 s | flights helped | joint jumps over 9 m/s in one picture, no ball / ball | biggest | foot slides, 95 of 100 |
|---|---|---|---|---|---|
| L | 0 (second set of sticks: 1) | 13 of 171 (15 of 170) | 7 / 15 (7 / 11) | 14 | 0.7 cm |
| N2 | 0 | 11 of 169 | 21 / 17 | 21 | 0.6 cm |
| N | 0 (2) | 19 of 169 (14 of 164) | 13 / 17 (11 / 8) | 24 | 0.6 cm |

In brackets a second set of sticks (the same script with its seed 9001 changed to 70001). For L the two sets were run side by side and which printed first was not noted, so its two numbers may be the wrong way round. The farthest a helped ball was steered: L 1.3 m, N 2.7 m (once).

## 7. One part taken away from N at a time (`node ablate29.js`, `out/ablate.txt`; pictures in `work/29-researcher/pictures/`)
Mean distance of the joints from N's, cm, seen from the hips:

| taken away | first 1.5 s: arms, trunk, legs, all | at 7 m/s: arms, trunk, legs, all | after letting go | ball: start, 7 m/s |
|---|---|---|---|---|
| the short hard steps (start) | 5.7 6.0 7.0 **6.2** | 3.6 2.7 4.1 3.5 | 12.6 | 29 63 |
| the lean | 6.0 8.6 2.6 **5.5** | 0 | 0 | 15 39 |
| all the arms | 22.0 0 0 **8.0** | 18.0 1.0 0.1 6.8 | 4.3 | 3 10 |
| arms and trunk at full speed only | 1.4 0 0 0.5 | 17.9 1.0 0.1 6.8 | 4.3 | 0 22 |
| the new ball | 0 | 0 | 0 | 62 64 |
| the way he slows down | 0 | 0 | 13.4 | 0 0 |
| everything (L) | 32.6 13.3 28.8 **26.0** | 18.0 2.4 5.4 9.2 | 29.8 | 65 62 |

- Without the start he needs 2.46 s to 95% of top (N 1.68) and 5 m take 1.21 s; his steps are still short.
- Without "the lean" he still leans 32 to 21 degrees over steps 1 to 4 (N 39 to 28), because the lean that his speeding up asks for is left in. Without "the start" the step back and the short steps stay; the push is weaker and the hips stay up. So neither row is the whole of its part.
- The ball's cm at 7 m/s also hold the bounce being at another moment, so 39 and 63 there are not a changed dribble.

## 8. The page
Built by `build-page29.js` from Trial A5/A6's page, `trial/trial.js` and the men above. Changes: letters H, P, T fixed (the lot was drawn once by a random generator, when it was built); ball or no ball kept on a change of man; "Start at one end" (Y or triangle, R); camera nearer (he fills half the height), turned by right stick, mouse, Q and E; more floor round the lines. One top speed only, 7.

`page29.js`, RTCPeerConnection removed, sandboxed frame, stepped clock: all good at 1280 x 720 and on a 390 x 780 touch screen. Read back for each letter, with and without the ball: the right parts are switched on, Shift sprints to 6.6 to 7.0 m/s, he stands again on the floor that is there. Pad: R2, L2, cross in all four directions, A, B, Y, right stick. Six weird moments played again from the store's record in a fresh page: 0 pictures apart; the biggest record 184 KB (the store takes 256).
The wide and touch parts were run on the very file that was published; the long part (weird moments that begin in a sprint) on the build before it, which differs only in help words and the width of a panel.
One step takes 0.1 ms in the middle, 9 to 10 in the slowest of 100, 18 at most; L's are the same (`time29.js`).

## How sure, and what was not checked
- Sure: everything counted on our own men (it repeats exactly). Less sure: the published numbers, read through summaries; most are of sprinters or rugby players, not basketball players with a ball.
- Not checked: the page on claude.ai itself and its store there; a real pad; Rapier or the game; other players near him; top speeds of 6 and 8 on the new page; steps a second (3.3, against 3.7 measured) were left as topic 27 has them.
- The stop and first steps were looked at in stills from the side only, never as film by me.
- The new page stands beside topic 27's, not over it: the old one was already in "Trials, done", and publishing over it would have replaced a page CJ has judged.
