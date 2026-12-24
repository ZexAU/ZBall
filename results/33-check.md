# 33: check of "with the ball he is a basketball player"

1. The main numbers hold up. My own scripts give the same leaps of the hand, the same 180 from a stand, the same answer to the stick, within a few hundredths of a second or half a centimetre.
2. Films without names: I called all six films of recorded players "player". Way two was called "not" four times of four. Way one was called "not" four times of five. F passed as a player twice of three, both times walking.
3. "About to fall, then upright" is what recorded players do too: they tip 42 to 62 degrees in a start and give back 8 to 21 in the next half second. The data file does not say this, so its row 4 reads like a fault that is not one by itself.
4. Way one has two faults the data file leaves out: about 1 touch in 20 lasts longer than 0.8 s (up to 1.4 s), and on some sticks the ball is loose for about a second.
5. One row does not hold up: hips height in the run. And I could look only at still pictures, not at a running film.

Studied: `motion-oneshot` 3d6ba2c, men from `work/33-researcher/` as on lab 7d4c046, node 22. My scripts and raw output: `work/33-checker/`. I built the films and measured before I read the researcher's measuring scripts. To drive and draw the men I had to use their `men33.js`, `draw33.js`, `pool19.js` and `clean.js`, and I read `film33.js` and `body.js` early for that.

## 1. Films without names
`blind.js`, `blind2.js`, my words before the keys in `blind.md`, keys in `blind/key.json` and `blind2/key.json`. Same body, ball, light and cameras, turned by a random angle. Twelve films, then six more because way one had come up only once. The four runs are 2.4 s shown twice, since no recorded run lasts 5 s.

| who | films | called "player" | called "not" |
|---|---|---|---|
| recorded player | 06_11, 06_13, 06_12, 06_10, 102_32, 06_02 | 6 | 0 |
| way one | run, 3 stands, walk | 1 (walk) | 4 |
| way two | stand, run, 2 walks | 0 | 4 |
| F | run, 2 walks | 2 (walks) | 1 |

Why, in short:
- **Way two**: the hips, feet and off arm go on by themselves under an arm that dribbles. Standing, only the arm lives.
- **Way one**: arms, back and shoulders look like a player's. What gave it away standing is feet nailed to one spot. In the run the off arm sticks out like a wing and the same stride comes back.
- **F**: walking, the shoulder dips to the ball and the off arm answers. In the run he is a jogger.

Hold this loosely. I saw 12 to 24 pictures of each, 1/12 s apart. I knew the make-up of the lots roughly and had read the data file. In the second lot I already knew that recorded men walk round on the spot, so "feet nailed" was partly a clue to the recording and not to the quality. Several calls were guesses, marked so.

## 2. CJ's seven points, my own script
`seven.js` (24 starts in 8 directions, 24 turns, forward taken from the hips only), `sixty.js`, `starts.js`, `flight.js`, `odd.js`.

| | A6 | F | way one | way two | recorded player |
|---|---|---|---|---|---|
| 1. standing, biggest step of the fingertip in 1/120 s, cm | 9.4 | 10.4 | 6.1 | 4.4 | - |
| ... fastest fingertip in a bounce, m/s, middle / 90% (all at 60 a second) | 7.1 / 8.8 | 6.4 / 7.9 | 4.6 / 7.2 | 4.7 / 4.7 | 4.2 / 4.9 |
| ... biggest change of it in 1/60 s round the push, m/s | 4.4 / 6.4 | 4.8 / 7.0 | 1.7 / 2.2 | 2.1 / 2.1 | 1.3 / 1.5 |
| ... the same in a run | 5.8 / 9.2 | 4.5 / 5.6 | 4.0 / 4.6 | 2.3 / 3.4 | 3.6 / 4.7 |
| 2. 180 from a stand: backward, m, middle (worst) | 3.88 (3.89) | 0.00 (3.99) | 0.00 (0.05) | 0.00 (0.00) | none recorded |
| ... tries of 24 with more than 0.5 m backward | 24 | 5 | 0 | 0 | |
| ... faces the new way after, s | 1.58 | 0.37 | 0.77 | 0.48 | |
| 3. standing, elbow behind the shoulder, ball on the hand, middle / most, cm | 12 / 20 | 11 / 30 | 11 / 18 | 9 / 13 | most in a bounce 16 (9 to 19) |
| 4. start straight ahead, trunk tips most, degrees (10 to 90%) | 43 (42 to 45) | 53 (45 to 58) | 51 (42 to 52) | 44 (40 to 52) | 56 (42 to 62) n8 |
| ... gives back in half a second, degrees | 10 (8 to 15) | 27 (9 to 38) | 14 (9 to 21) | 4 (2 to 11) | 15 (8 to 21) n8 |
| 5. start in 8 directions, ball in hand, least ahead of the hips the way he goes, cm, middle (worst) | -7 (-70) | -19 (-67) | 6 (-81) | 12 (-58) | - |
| ... longest on the hand, s, middle (worst) | 0.42 (0.52) | 0.52 (0.69) | 0.53 (0.66) | 0.53 (0.61) | 0.46 (0.38 to 0.52), runs |
| 6. off hand standing, to and fro / up and down, cm | 11 / 2 | 31 / 15 | 25 / 9 | 29 / 3 | 29 / 6 in a bounce |
| 7. ball shoulder up and down over 30 s standing, cm | 1.2 | 24.3 | 9.4 | 1.9 | 3 (2 to 7) in one bounce |

- **Point 1 holds up.** The hand of both new men changes speed at the push far less than A6's or F's, and comes near a recorded player's when standing. One in ten of way one's bounces still reaches 7.2 m/s; nine in ten of the standing players' stay under 4.9.
- **Point 2 holds up**, also with the stick half out. With half a stick way one did not face the new way within 2.5 s in 2 tries of 24.
- **Point 4 holds up with a warning.** Recorded starts lean as much and come back up as much. Way two, the one that hardly comes back up, is the least like them.
- **Point 5 holds up with a warning.** The data file starts him straight ahead only. When he starts to the side or behind him, every one of the men still has the ball far behind his hips on some tries. Measured along where his hips face, way one's worst is 4 cm behind, way two's 24, A6's 66 and F's 51.
- **Points 3, 6 and 7 hold up.** F's standing numbers move a lot with the stretch measured (shoulder 18.6 there, 24.3 here).

## 3. The tables of the data file, one by one

| table | says | why |
|---|---|---|
| 1. Stands | holds up | same places within the spread, from the recordings before mending. The "stands" are a mix of 06 pieces under 0.7 m/s |
| 1. Runs | holds up with a warning; **hips height does not hold up** | see below. The run numbers of our men are one steady run, one starting hand; way one goes round four short pieces of 102 |
| 2. Seven points | holds up with a warning | no column for the recorded player, so rows 4 and 5 cannot be read as better or worse from the table alone |
| 2. 180 without the ball | not checked | |
| 3. Answer to the stick | holds up | my `turns.js`: 90 left / right / 180: way one 0.35 / 0.53 / 1.41, way two 0.49 / 0.47 / 1.19, A6 0.55 / 0.48 / 1.23, F 0.46 / 0.50 / 1.04. Way one's 180 at worst 2.06 s |
| 4. Ball and joints | holds up with a warning | two things left out, below |
| From the web, other recordings | not checked | I did not open the sources |
| 5. Films, 6. page | not checked | the films I did not open, since they have names on them. For the page see the last part |

**Hips height in the run.** For players it is the middle of the whole bounce; for our men `ours-table.js` takes it at the one moment the ball leaves the hand. By one ruler (middle of the run): players 87 cm, way one **92** (the table says 101), F 98, A6 99, way two 99 (says 100). So way one runs lower than the others, nearer to the players, and the table hides it.

**Pulled in flight.** By my sums, on a harder stick: more than 2 cm in 5.8% of A6's flights, 17.2% of F's, 31.3% of way one's and 25.6% of way two's; more than 10 cm in 3.3, 8.6, 16.6 and 15.8%. The order is the file's. So "a free ball" is true of the fall (9.81, and the floor gives back 0.8) but not sideways: `touch.js` may turn it by up to 1 m/s at the floor and then pull it at up to 30 m/s2, or 90 when it is far off.

**Left out: the ball stays on the hand too long.** Ten minutes of random sticks a man (`odd.js`): longer than 0.8 s in 43 of 801 touches of way one, 1 of 746 of way two, 1 of 833 of F, none of A6. Way one's longest is 1.41 s. The recorded players' middle is 0.46 s, 90% under 0.6. The researcher's own `wild-one.txt` prints 1.34 s, but the data file does not mention it.

**Left out: way one's loose balls.** The file says no flight over 1 s. In my ten minutes the ball was in the air longer than 0.8 s six times, the longest 1.10 s, and in another run 1.23 s. About once in 100 seconds of wild stick, he loses it for a moment and it is drawn back.

## Not checked
Firefox, a real pad, the page on claude.ai, the page's camera, whether the visit is really kept; topic 19's reading of when the hand touches the ball in 102 and 06, on which every "recorded player" number about touches rests (the recordings hold no ball); the ball in the legs; the feet.

# Against the conclusion
Written after the part above was pushed. The conclusion asks the checker to steer the page before reading its key. I read the whole file in one go, so I saw the key first.

| the conclusion says | supported? |
|---|---|
| Both ways end the walk backward | yes, 24 tries of 24, full and half stick |
| The hand jumps about half as hard as he lets go | yes. By my sums 1.6 times less for way one, 2 times for way two, and more than that standing |
| One thing decides trunk, shoulders, arms and ball | yes, read in `touch.js` |
| Way two answers like A6 | yes |
| Way two's ball is nearly always near him | yes: over 80 cm away 0.1% of the time |
| Way one's 180 in a run is slower, about 1.5 s against 1.2 | yes, 1.4 to 1.5, at worst 2.1 |
| Fall and catch at the start: way two "mended", way one "not mended" | **the numbers yes, the words no.** Recorded players tip 56 degrees and give back 15. Way one does what they do (51 and 14). Way two gives back 4, and is the odd one out. The conclusion says itself that a deep lean is not wrong, but still counts way one's start against it in points 2 and 3 |
| Ball left behind: mostly mended in both | only straight ahead. Starting to the side or back, both still have the ball far behind on some tries |
| Way one "is a player from head to foot" | yes for whose body it is. For how he looks, only partly: four of my five films of him were "not" |
| Way one's "sometimes the ball is pulled back" | yes, and it is more: he also keeps it on the hand over 0.8 s in 1 touch of 20, which the conclusion does not say |
| Way two may look too regular, his legs are a runner's | yes. That is what gave him away in four films of four |
| In a run way two leans 41 degrees as player 102 does | yes for the lean (102: 37 in the middle by my sums). But his hips are 99 cm high, the player's 87, way one's 92. It is a player's lean on a runner's legs |
| Way two is the safer one | yes, for the stick and the ball |
| Way two is the one to build on (called a guess) | **not settled by this data.** The brief's question is whether he looks like a basketball player. On that, way two did worst in my films, below F. What speaks for him is answer and control, not looks |

What the data does support: way two is the better behaved, way one is the nearer to a player in the start, the hips and the upper body, and neither yet passes for one. The test was small and on still pictures, so CJ's own eye on G and J outweighs it.

**The page.** I built it again from the repo with the settings of commit 8cd47c4 and ran the researcher's page test. The test was cut off by my time limit before its last part, so I have its pictures and not its printout. In the pictures I looked at, the camera turns and zooms by key and by pad, the man runs by key and by pad, and the kept time goes up (`work/33-checker/page/sheet.jpg`). `lot.json` and the build agree with the key: G way two, J way one, V Ball trial F. I did not open the published page, and did not check that a kept visit plays back.
