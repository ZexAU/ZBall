Setup took 1 minute before checking began; the check took 28.

1. Partly met. He is the man of A5, exactly, and he shoots, lays it in, picks up his rebound and goes on. What falls short is the shot's timing and one of the task's own speed limits.
2. A shot held as long as CJ holds it today comes out early. Held 0.46 or 0.50 s, today's man was green 50 times of 50, this man 0 of 50.
3. Shooting from farther out than a layup, the hoop is not in the picture when the shot begins (the near camera the Spec asks for).
4. In 1,400 changes of hands no ball got stuck or lost, no standing foot glided over 1 cm and he always had his body back. But at every one of the 200 jump shots a joint goes faster than the limit of 1.5 times. In the pictures it is a quick gather, not a pop.
5. With the switch off nothing changed: the same games to the last digit. I could not open his real link: this workspace may not reach GitHub Pages.

Build 1d1b028e, version before a721973f. Scripts and raw output: `work/28-checker/`, pictures in `work/28-checker/pics/`. I read the task without its Results before writing everything above "Against the Results".

## 1. Is "Passes if" met?

| Part | Verdict | On what |
|---|---|---|
| "it is the man of A5" | met, as far as numbers go | same joints as A5's own files, table 1 |
| he shoots | met, with a warning | goes out, same percentages, but the timing CJ knows is wrong (finding 1) and the hoop is out of sight (finding 2) |
| he lays it in | met | 200 layups asked for, 200 left his hand (4 of them became jump shots) |
| gets his rebound and goes on | met | 600 loose, caught and jumped-for balls, all became his dribble |
| nothing jumps so that it bothers him | partly: only CJ can say | feet hold; joints go over the 1.5 limit (finding 3) |

## 2. Findings, the worst first

**1. The same hold of the stick gives an earlier shot than with today's man.** `node green.js` (`out/green.txt`), 50 shots off the dribble for each length of hold:

| stick held | today's man green | him green | his meter when let go, lowest / middle / highest (green is 74 to 86%) |
|---|---|---|---|
| 0.42 s | 0 of 50 | 0 of 50 | 14 / 35 / 53% |
| 0.46 s | 50 of 50 | 0 of 50 | 14 / 42 / 60% |
| 0.50 s | 50 of 50 | 0 of 50 | 14 / 47 / 65% |
| 0.54 s | 0 of 49 | 5 of 50 | 14 / 54 / 74% |
| 0.58 s | 0 of 50 | 18 of 50 | 17 / 63 / 81% |
| 0.62 s | not comparable | 15 of 50 | 24 / 68 / 88% |

- No length of hold I tried works for him more than 18 times in 50, because the wait depends on where the ball is in the dribble.
- Reason, read in the code: today's meter counts from the moment the stick is tilted (`src/control.js:17` to `:30`). His starts at zero when he has the ball (`stickShot.t0 = null` in `nmBall`, `src/newman/newman.js`), with the comment "the meter runs from here, where he sees it begin". So it is on purpose, and somebody who watches the meter can still hit it: let go by the meter he makes as many as today's man (table 4).
- The Spec allows "a touch later when the ball is on its way down". This is different: it also happens with the ball in his hand, because the first 0.12 s of the tilt no longer count.

**2. The hoop is not in the picture when he shoots.** `node view.js` (`out/view.txt`), the visit's own camera (4.1 m of court) at 1280 x 800 and 1920 x 1080: from ten spots the rim was in the picture as the shot began from one, close to the right hoop. At the normal zoom (13 m) it was in from all ten. The Spec asked for the near camera, so this is its price, not a slip. Zooming out is the way round it.

**3. Pass line 3's speed limit is not kept as he goes over to the game's moves.** Table 2, "over 1.5". Jump shot 200 of 200 (middle 3.0 times, most 5.4), L2 with the ball 185 of 194, layup 189 of 200, dunk 181 of 200. Coming back to him it is mostly kept (shot 21 of 200, layup 10 of 200, dunk 4 of 200), except after a jump for the ball (99 of 200).
- Most of it is the game's own shot being quick: the hips themselves go from 0.2 to 5.7 m/s in one step as he jumps from standing.
- Every single picture of one shot, one layup and one L2 (`pics/shot-close.jpg`, `pics/layup-close.jpg`, `pics/shield-close.jpg`): I looked at the first two closely and saw a very fast gather, about a tenth of a second, and no picture where he is suddenly somewhere else.
- I also ran today's man through the same script, but how I read his joints gives leaps of a metre in plain dribbling, so I do not trust that comparison and draw nothing from it.

**4. While the game brings the ball up for a jump shot it floats a little off his hand.** The nearer palm is at most 22 cm from the ball's middle in the middle case, 38 cm in the worst (the ball's radius is 12 cm). It is short: in 20 shots, 0 to 13 steps of 1/120 s with more than 6 cm of air. In `pics/shot-close.jpg` it shows at 1.38 s, for a picture or two.

**5. Now and then a shot starts late.** Press to the ball leaving, `out/hand-table.txt`: him middle 0.57, 90% under 0.75, worst 1.57 s (200 shots); today's man 0.58, 0.60 and 1.13 s (40 shots). The Spec expects some of this.

**6. In his own visit he never dunked.** With the visit's player as he comes, R2 and the stick gave 60 layups out of 60 (asked for from 2.6 to 3.8 m). Today's man, asked the same way with no sprint before it, also 40 layups of 40. With a springier jump (5.6 m/s) it was 156 dunks and 44 layups of 200. With a player of CJ's own who jumps higher it may work; I did not have his saved players.

**7. Small.**
- The controls panel still says Cross jumps and Square passes in this visit, where Cross changes hands with the ball and Square does nothing (`pics/page-shot.jpg`). The pause menu's row says it right for Cross.
- About every 3 minutes a hand or heel flicks 20 to 70 cm for one step while he dribbles. A5 does it on its own files too (`node a5leap.js`: 7 times in 20 minutes, 20 to 36 cm), so it came with him.
- Slanting along a wall an arm can reach up to 30 cm through it (`out/wall.txt`).
- Settings changed inside the visit are not kept (`save` returns at once, `src/tuning.js`). That protects his normal link.

## 3. The long checks

**a. Line 2 on my own sticks** (`node same.js`, `out/same.txt`; the game's own picture loop, its real camera angle)

| who | where | pictures a second | sticks of 20 s | joints apart, most | ball apart, most |
|---|---|---|---|---|---|
| with the ball | open court | steps alone | 10 | 0 | 0.0005 mm |
| with the ball | open court | 30 | 10 | 0 | 0.0005 mm |
| with the ball | open court | 60 | 10 | 0 | 0.0005 mm |
| with the ball | open court | 144 | 10 | 0 | 0.0005 mm |
| without | open court | 60 and 144 | 5 and 5 | 0 | |
| L2, without | open court | 30 and 60 | 5 and 5 | 0 | |
| with the ball | from the corners, over the lines, up to the wall | 60 | 40 | 0 | 0.0007 mm |
| without | the same | 60 | 12 | 0 in 10 sticks | |

- A stick was compared until he came to a wall: 5 of the 40 open ones, 36 of the 40 near walls, 9 of the 12 without the ball.
- The two other sticks without the ball part by 3 cm at the arm. I looked at one: he had walked into the loose ball and picked it up, which the A5 side of my test does not know. The other I take to be the same, unchecked.
- "0" holds for A5's files with the build's own sines and with two cubes written out. With A5's files exactly as they are, the last digit differs and grows with the ball: 6 of 10 sticks part by more than 1 cm (at most 2.1 cm at that moment), and 9 of 10 with Node's own sines (2.9 cm). In the runs I saw step by step, that came after 7 to 19 s. So on CJ's trial page the same stick would slowly become another dribble by the same man. I count line 2 as met.
- At walls: held straight into one he stops at the same place as today's man (15.68 and 9.18 m), puts no foot down for three seconds and glides 0.1 cm. Slanting he runs along it. The ball stays inside. `pics/wall-new.jpg`.

**b. Two hundred changes of hands of each kind** (table 2, `node hand.js`, then `node sum.js`). No errors, nothing not a number. At the end of all 1,400 scenes he stood on the floor with his own body. Two of the 200 shots never left: the game began a finish and dropped it. One of today's 40 did the same.

**c. Random pad in Practice** (`node pad.js`, `out/pad-*.txt`; two runs of ten minutes, and a third with the pause menu's row used at random)
- No error, no man out of the world, no state that nothing leads out of.
- In one run the ball went up to 25 m: a shot tapped too early right under the rim, which the game sends off at 30 m/s. That is the game's own shot. The ball came back.
- The ball leaps 0.75 to 1.8 m in one picture when a shot is let go very early. Today's man does it as often (16 times in ten minutes, him 16 and 17; `node tap.js`). At holds of 0.3 to 0.6 s it is him more: at worst 94 to 150 cm against 23 to 80, because of finding 1.
- The row changed there and back at 60 random moments, half of them in a shot: no error, he goes on (`out/wait.txt`).

**d. The normal game, switch off**
- Regression in the browser and in Node: same as the baseline. `npm run check` ran through to its end with no failure (`out/npm-check.txt`).
- 4 games of 1v1 and 4 with a team-mate (`sim/cli.js`, seed 11, 3 minutes each), before and now: the same results file apart from the clock times.
- Online (`tools/net-test.js`): it fails, but it failed before as well. Before 6 lines, now 4, the same four about drawn sizes. The two others (a pass and a friend's shot) failed only in the version before; I ran each version once there, so I read that as chance.
- A plain visit asks for none of his files. After a visit with him the normal link has the same settings and the same stored values as before (`node visit.js`). A game with rules started inside the visit has today's man and no errors.

## 4. What else changed that nobody asked for

- With the switch off: nothing I could measure, so no number moved by a quarter.
- In the visit only: the player is 1.90 m with a 1.98 m wingspan instead of the default, the camera looks 0.8 m above the floor, and settings are not saved.

## 5. Tables

**Table 2. Changes of hands.** Speed: a joint's fastest in the quarter second after the change beside its fastest in the half seconds around it (at least 1 m/s). Foot: how far the standing foot glides.

| Kind (200 scenes each) | worked | change | how many | foot most, cm | speed middle / most | over 1.5 |
|---|---|---|---|---|---|---|
| Jump shot | 198 left his hand | to the game | 200 | 0.1 | 3.04 / 5.41 | 200 |
| | | back to him | 200 | 0 | 1.15 / 2.46 | 21 |
| Layup | 200 left his hand | to the game | 200 | 0.3 | 1.78 / 3.16 | 189 |
| | | back to him | 200 | 0 | 1.04 / 2.99 | 10 |
| Dunk (jump 5.6) | 200 left his hand | to the game | 200 | 0.1 | 1.81 / 3.04 | 181 |
| | | back to him | 200 | 0 | 1.01 / 2.13 | 4 |
| L2 with the ball | 200, ball kept in all | to the game | 194 | 0.1 | 2.51 / 8.64 | 185 |
| | | back to him | 200 | 0.5 | 1.23 / 5.40 | 48 |
| Loose ball picked up | 200 | ball to him | 177 | 0.6 | 1.51 / 6.27 | 90 |
| Ball caught | 200 | ball to him | 152 | 0.6 | 1.65 / 4.23 | 93 |
| Jump for a ball | 200 got it | back to him | 200 | 0 | 1.49 / 1.98 | 99 |

Changes in the first half second of a scene are not measured, so some counts are under 200.

**Table 3. Press to release by how he asks**, 25 each (`out/wait.txt`): all 125 went out. Stick held 0.45 s: middle 0.45, worst 0.93 s. O once: 0.40 and 0.75. Stick 0.1 s after X: 0.46 and 1.53.

**Table 4. Makes, let go by the meter, standing, 200 shots each** (`node make.js`)

| from | him | today's man | apart | two sigma |
|---|---|---|---|---|
| 2.5 m | 195 | 192 | 1.5 points | 3.5 |
| 5 m | 195 | 195 | 0 | 3.1 |
| 7.2 m | 188 | 182 | 3.0 points | 5.3 |

**The other pass lines.** 7: the Agent's own tool, run by me, records 30 s and plays it again with no difference (`out/replay.txt`). 5: not checked on GitHub Pages; from the build's folder in Chromium the Agent's tool passes every step. 6: I looked at strips of the shot, layup, dunk request, rebound, L2, wall and 180, but not beside the trial page.

**Not checked:** GitHub Pages itself, Firefox, a real pad, CJ's own saved players and settings, a slow computer, the start and side-to-side strips (made, not looked at).

## Against the Results

Written after the check above was pushed. Nothing above was changed.

**They agree with me**
- Line 2: the same man, joints 0 and ball 0.001 mm apart. They also say openly that A5's files get the build's sines and two cubes written out, and that he parts by a centimetre after 10 to 18 s without that. I found the same.
- Line 3's joint speed is reported as missed, with much the same numbers (40 of 40 shots, middle 2.5; I have 200 of 200, middle 3.0). They blame the game's own shot; I do too.
- Lines 1 and 7, and the percentages in line 4: the same outcome.
- They say that the usual player does not get up to dunk, that the hoop is often out of the picture, and that nothing set in the visit is saved.

**They differ, or leave something out**
1. **The shot's timing is not in the Results.** They give only the later release (middle 0.69 s against 0.48). That is the same cause seen from the other side: they let go when the meter is green, so the wait shows as a later shot. If the stick is held as long as today, the wait shows as an early shot, and 0 of 50 are green (finding 1). This is the thing CJ is most likely to meet and find nowhere.
2. **My press to release of 0.57 against 0.58 s (finding 5) hides that wait**, because I let go after a fixed time. For how much later a shot in the green leaves, their 0.21 s in the middle case is the better number.
3. **Standing foot:** they have at most 2.9 cm, I have at most 0.6 cm. Mine stops counting when the foot is lifted or after half a second, and skips the first half second of a scene. Both are inside the 5 cm.
4. **The Spec says "rounded each step"; they did it another way**, with sines of their own, and say so. I did not list it as a change. The reason holds up in my runs: he stays the same at 30, 60 and 144 pictures a second and the bug log plays again. The aim (Node and the browser agree) is met.
5. **Not in the Results:** the controls panel that says the old buttons, and the ball that floats off his hand for a moment as a shot begins.

**Where I was wrong**
- In table 3, "O once" is not O. It is the game's shoot key, F on the keyboard. O does nothing on the pad, as the Results say.
- I had not looked at the start and side-to-side strips. I have now (`pics/start-new.jpg`, `pics/side-new.jpg`): no leap and no broken limb in the pictures, one every tenth of a second.

**Still open after both:** a defender or team-mate switched on in Practice setup during his visit, and a phone. They say they did not try either, and neither did I.
