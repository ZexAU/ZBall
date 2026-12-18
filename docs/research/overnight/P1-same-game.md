# P1: Is it the same game on every screen?

1. No. On a screen faster than 120 pictures a second (144, 165, 240) the bots you play with and against throw some passes to nobody: 1 in 10 at 144, 1 in 4 at 165, half at 240.
2. On those same screens your own jump button on defence sometimes does nothing: about 1 press in 7 is lost at 144, 1 in 4 at 165, half at 240. A bot guarding the ball loses his jump too, at 240 every time.
3. At 30, 60 and 120 none of that happens. At 144 the game has clearly more turnovers; at 240 it falls apart (scoring drops by about half when only bots play).
4. Watching bots is safe: with the new camera on, every screen plays exactly the same game as the overnight runs. It is only the games you play yourself (and the one behind the main menu) that still differ.
5. Your shot timing is fair at every rate, only blurrier at 30. Firefox does not play worse or better that we could see, but from the same start it soon plays a different game from Chrome.

## For the Mediator

**What was run.** The code is the branch `overnight` (last change under `src/`: 42a754d). `main` (d271b9e) has newer dunk and hoop code, not run here; its `src/loop.js` differs in one drawing line, and `players.js`, `control.js`, `passing.js`, `input.js` are the same. Chromium 153, Firefox 162, Node 22, 2 cores. 2v2, full court, default builds and IQ, 4-minute games.

**How.** The game's own `frame()` (`src/loop.js:103`) was called with a made-up clock that ticks at exactly the chosen rate (as `tools/director-check.js` does), with WebGL drawing replaced by nothing. "Headless" is one input before every physics step, as `sim/` and the overnight run do. It is not a real monitor: the frame times were perfectly even unless it says otherwise. No run used a live `requestAnimationFrame`.

**Checks on the method**
- Drawing changes nothing: the pose, skeleton, sound and panel code on against off gave the same positions at every step in 7 of 7 comparisons (30, 60 and 144; with and without a person; 1- and 2-minute games).
- The same frame loop also runs in Node on the sim's stubs. Of 114 page games played again in Node, 89 ended bit for bit the same; the other 25 split off through rounding (part 4). So Node was used for the larger counts.

### The one cause behind lines 1 to 3

Physics runs 120 steps a second. `loop.js:118` asks everybody for input once per drawn frame, `loop.js:122` then runs 0, 1 or more steps. Above 120 frames a second some frames run **no step**: 16.7% at 144, 27% at 165 (arithmetic), 50% at 240. What was asked for in such a frame is replaced by the next frame's input before any step has seen it. Some presses are kept until a step reads them, some are not:

| Press | Kept? | Where |
|---|---|---|
| Cross with the ball (or as the ball handler off a loose ball) | kept 0.12 s | `control.js:13` |
| Square, lob, bounce, shot | the press is kept | `control.js:41-46` |
| **the stick that aims that pass** | **not kept**: `frameInput` is overwritten, and the pass reads its direction when the step runs | `control.js:12`, `passing.js:21-27` |
| **Cross guarding the ball** (person, online friend, bot) | **not kept** | `players.js:346`, read at `defender.js:148` |
| **Cross as the off-ball man or the helper** (person, friend) | **not kept** | `players.js:344-345`, read at `teammate.js:117`, `help.js:213` |

A bot points the stick at his man for one frame only, together with the press (`bot.js:740-750`), then cuts or stands. If the next frame comes before the step, the pass goes where the next stick or his body points: the log says "aim 7.0 m ahead" instead of "to target". A bot's jump on the ball is also asked once (`bot.js:961`).

Passes by bots, 3 seeds of 3 minutes each, counted from the log line "Chest pass ... to target / aim 7.0 m ahead":

| | headless | 30 | 60 | 120 | 144 | 165 | 240 | 240, directorCam 1 |
|---|---|---|---|---|---|---|---|---|
| passes | 169 | 192 | 191 | 169 | 171 | 222 | 294 | 169 |
| at nobody | 0 | 1 | 2 | 0 | 17 (10%) | 53 (24%) | 156 (53%) | 0 |

With frame times varying by 10%: 144: 16 of 168; 240: 132 of 267.

A person's Cross on defence (held 80 ms, pressed at random moments in a 2v2, 3 x 500 s; became a jump within 0.26 s):

| | 30 | 60 | 120 | 144 | 165 | 240 |
|---|---|---|---|---|---|---|
| guarding the ball | 171 of 171 | 166 of 166 | 147 of 147 | 109 of 128 (85%) | 85 of 114 (75%) | 55 of 93 (59%) |
| helping | 154 of 154 | 181 of 181 | 182 of 182 | 155 of 179 (87%) | 112 of 164 (68%) | 41 of 87 (47%) |
| off the ball | 73 of 74 | 33 of 34 | 56 of 57 | 56 of 66 (85%) | 36 of 49 (73%) | 21 of 41 (51%) |
| average delay, press to jump | 17 ms | 8 ms | 4 ms | 4 ms | 3 ms | 2 ms |

With frame times varying by 10%, guarding the ball: 133 of 175 at 144, 47 of 77 at 240.

An on-ball bot's jump, 43 games each: 936 of 937 at 30, 819 of 820 at 60, 719 of 913 (79%) at 144, **0 of 972 at 240**. At 240 it is every one because the steps fall on every second frame and he always decides on the frame after a step; with uneven frames some would get through (not measured for the bot).

A real 120 Hz screen: with perfectly even frames nothing is lost; with times varying by 10%, 2.3 to 2.6% of frames had no step and 4 of 69 bot jumps were lost. At 100 and 60 with the same variation: none.

### 1. Every place where the game depends on frames, the wall clock, the window or the camera

From reading, with the effect measured where a number is given.

| Where | What | Who | Direction |
|---|---|---|---|
| `loop.js:118`, `players.js:340-347` | everybody is asked once a frame; not while watching with `directorCam` 1 (`dircam.js` `dirSteps`, before each step) | person, friend, bots in a game you play, and the menu's background game (`dirWanted` is false there) | under 120: input is older and held for longer; over 120: the losses above |
| `bot.js:262` | a bot thinks again "0.1 s later", at the first frame after that | bots | fewer thoughts at low rates (by reading) |
| `bot.js:386`, `:913` | he remembers where his man was once a frame, and reads the newest memory older than his reaction time | bots, both ends | up to one frame later at low rates |
| `bot.js:248`, `:864` | he lets go of the shot at the first frame past his planned time | bots | later at low rates: green 53% at 30 against 60% headless |
| `control.js:30`, `:35` | the shot's first tilt and the 0.1 s shot delay are timed at frames | person, bots | both ends of a hold round to frames: blur, not bias |
| `input.js:43-57` | the pad is looked at once a frame | person | a press shorter than a frame can be missed: at 30, 25 ms presses were unseen about a quarter of the time, 40 ms never. Keyboard presses are events (`input.js:15`) and are not missed this way |
| `loop.js:106`, `:120-127` | at most 0.1 s and 10 steps a frame; the rest of the time is dropped | both | the game runs slow under about 12 frames a second: 0.67 of real time at 8, 0.83 at 10, 0.98 at 12, 1.00 from 15 |
| `control.js:42`, `loop.js:118` | double Square (320 ms) is on the wall clock; with `directorCam` 1 on the game's | person, bots | in fast watching with `directorCam` 0 the window covers more game time; 0 recalls seen in 12 two-minute games at 1x, 2x and 4x |
| `players.js:346` with watch speed 2 and 4, `directorCam` 0 | one input for 4 or 8 steps | bots | at 4x: 25 late shots of 32, against 7 of 17 at 1x (4 seeds) |
| `players.js` `watchFrame` | next game 4 s after the horn, wall clock (`directorCam` 1: game clock) | watching | none on play |
| `net.js:412-414` | "30 snapshots a second" counts whole frames and drops the remainder | online friend | by its own counter: 21 a second at 30, 26 at 60, 27 at 120, 29 at 144. No connection was tested |
| `net.js:61`, `:396-397` | friend's input let go after 300 ms; the 2 s countdown: wall clock | online | real time, not frames |
| `net.js:97`, `:105` | the friend's shot hold is timed at his own frames | online friend | the same blur as below, at his rate |
| `input.js:165`, `camera.js:29-30`, `player.js:63`, `stance.js:89` | the stick is turned by the camera's angle; Q/E turn it over about 0.3 s | person | the direction "up" means changes while it turns; eased by time, so not by rate |
| same, through `botStick` (`bot.js:102`) | a bot turns his stick by the camera and the game turns it back | bots | cancels: the camera moves only after the frame's steps |
| `camera.js:33` | the height shown is fixed, the width follows the window's shape | person | a narrow window shows less court sideways; no state changes |
| `mouse.js:17`, `:90`, `:105`, `:111` | mouse grabs, throws (last 120 ms, wall clock) and camera drags use the window and the camera | person, test tools | not in a pad game; off with `directorCam` 1 while watching |
| `panel.js:25` | the physics rate is a setting (60, 120, 240) | everybody | a different rate would be a different game; it moves the 120 line above. Not measured |
| `panel.js:608`, `ui.js:26` | panel and help closed on small windows | person | picture only |

Looked for and not found: the window's size, the drawn pose or the sound changing the game.

### 2. The same 2v2 at each rate

Average plus or minus the spread between seeds. Bold: more than 2 standard errors from headless, with that number. With 15 lines and 4 columns about three bold ones would come by chance: under 3 is weak. Steals, turnovers and shots are per 100 possessions.

**Nobody plays, `directorCam` 0, 43 seeds** (Node)

| | headless | 30 fps | 60 fps | 144 fps | 240 fps |
|---|---|---|---|---|---|
| games | 43 | 43 | 43 | 43 | 43 |
| points a possession | 0.96 ± 0.18 | 0.92 ± 0.19 | 0.93 ± 0.14 | 0.89 ± 0.13 **(-2.1)** | 0.50 ± 0.09 **(-14.8)** |
| passes a possession | 1.81 ± 0.26 | 1.65 ± 0.22 **(-3.2)** | 1.80 ± 0.22 | 1.64 ± 0.21 **(-3.5)** | 1.23 ± 0.07 **(-14.0)** |
| steals per 100 | 23.6 ± 6.4 | 25.9 ± 6.5 | 24.9 ± 5.5 | 20.3 ± 5.7 **(-2.5)** | 11.0 ± 3.3 **(-11.5)** |
| turnovers per 100 | 36.3 ± 6.1 | 37.0 ± 6.4 | 35.4 ± 6.2 | 41.9 ± 5.8 **(+4.4)** | 70.3 ± 3.9 **(+30.9)** |
| dunks per 100 | 26.1 ± 8.5 | 25.4 ± 8.3 | 26.7 ± 7.6 | 25.8 ± 6.7 | 11.7 ± 3.7 **(-10.2)** |
| layups per 100 | 8.02 ± 4.95 | 9.42 ± 3.69 | 8.45 ± 4.70 | 7.33 ± 4.04 | 4.01 ± 2.54 **(-4.7)** |
| jump-shot twos per 100 | 16.0 ± 5.6 | 16.5 ± 6.4 | 14.5 ± 7.3 | 13.7 ± 5.4 | 8.33 ± 3.09 **(-7.8)** |
| threes per 100 | 18.3 ± 6.3 | 16.8 ± 5.2 | 19.2 ± 6.0 | 14.8 ± 5.1 **(-2.9)** | 7.88 ± 2.63 **(-10.0)** |
| shots blocked per 100 | 1.18 ± 1.45 | 1.44 ± 1.76 | 0.65 ± 1.39 | 0.90 ± 1.42 | 0.02 ± 0.16 **(-5.2)** |
| field goals made % | 62.4 ± 9.4 | 60.2 ± 12.1 | 60.0 ± 10.8 | 65.6 ± 10.9 | 70.5 ± 9.0 **(+4.1)** |
| jump shots made % | 60.6 ± 15.4 | 54.1 ± 15.0 | 57.2 ± 13.1 | 63.6 ± 14.7 | 72.2 ± 11.9 **(+3.9)** |
| meter green % | 60.4 ± 16.6 | 53.2 ± 14.3 **(-2.2)** | 61.1 ± 11.9 | 62.8 ± 13.0 | 67.8 ± 12.1 **(+2.3)** |
| meter late % | 29.8 ± 15.9 | 37.9 ± 12.3 **(+2.6)** | 31.5 ± 13.0 | 28.8 ± 12.2 | 24.2 ± 11.1 |
| bot reaches per 100 | 67.2 ± 12.1 | 60.8 ± 10.7 **(-2.6)** | 67.9 ± 12.3 | 57.2 ± 12.3 **(-3.8)** | 24.6 ± 6.0 **(-20.7)** |
| bot jumps lost % | 0.18 ± 0.82 | 0.11 ± 0.73 | 0.12 ± 0.76 | 21.3 ± 10.1 **(+13.7)** | 100.0 ± 0.0 **(all)** |

**A scripted person as Blue 1 with three bots, 43 seeds** (Node; 42 at 144). He drives, shoots, passes, guards with L2 and presses Cross about 0.2 s after a shot starts; he is no CJ, only the same hands at every rate.

| | headless | 30 fps | 60 fps | 144 fps | 240 fps |
|---|---|---|---|---|---|
| games | 43 | 43 | 43 | 42 | 43 |
| points a possession | 0.87 ± 0.15 | 0.88 ± 0.15 | 0.88 ± 0.10 | 0.79 ± 0.12 **(-2.8)** | 0.62 ± 0.12 **(-8.7)** |
| passes a possession | 1.11 ± 0.16 | 1.12 ± 0.14 | 1.09 ± 0.14 | 1.07 ± 0.14 | 1.03 ± 0.09 **(-2.7)** |
| steals per 100 | 23.8 ± 5.2 | 22.1 ± 5.7 | 23.5 ± 4.4 | 23.1 ± 5.4 | 19.3 ± 5.6 **(-3.8)** |
| turnovers per 100 | 41.8 ± 6.7 | 39.9 ± 5.7 | 41.0 ± 5.2 | 47.6 ± 4.2 **(+4.8)** | 59.8 ± 6.1 **(+13.1)** |
| dunks per 100 | 28.1 ± 4.9 | 28.9 ± 5.5 | 30.2 ± 6.5 | 24.0 ± 4.5 **(-4.1)** | 18.2 ± 4.1 **(-10.1)** |
| layups per 100 | 6.33 ± 3.00 | 5.31 ± 3.17 | 5.58 ± 2.94 | 5.31 ± 2.82 | 3.96 ± 2.67 **(-3.9)** |
| jump-shot twos per 100 | 17.6 ± 6.3 | 17.5 ± 5.6 | 16.5 ± 5.7 | 16.5 ± 5.5 | 13.2 ± 4.7 **(-3.6)** |
| threes per 100 | 10.1 ± 4.2 | 11.1 ± 4.3 | 10.1 ± 4.6 | 10.3 ± 4.0 | 7.03 ± 2.80 **(-4.0)** |
| shots blocked per 100 | 1.40 ± 1.57 | 1.65 ± 1.55 | 1.64 ± 1.93 | 1.47 ± 1.48 | 1.00 ± 0.96 |
| field goals made % | 65.9 ± 9.5 | 65.4 ± 9.5 | 66.4 ± 7.9 | 66.1 ± 8.5 | 68.8 ± 9.7 |
| jump shots made % | 56.6 ± 13.4 | 52.6 ± 12.5 | 56.8 ± 13.3 | 57.2 ± 15.4 | 63.9 ± 13.4 **(+2.5)** |
| meter green % | 59.7 ± 14.6 | 52.7 ± 14.2 **(-2.2)** | 57.9 ± 12.6 | 61.7 ± 12.5 | 65.0 ± 11.1 |
| meter late % | 28.3 ± 13.0 | 32.9 ± 14.2 | 28.2 ± 10.5 | 26.2 ± 11.7 | 21.4 ± 9.5 **(-2.8)** |
| bot reaches per 100 | 20.7 ± 6.2 | 18.3 ± 6.3 | 22.2 ± 5.7 | 19.5 ± 5.7 | 16.3 ± 4.1 **(-3.9)** |
| bot jumps lost % | 0.00 ± 0.00 | 0.16 ± 1.02 | 0.00 ± 0.00 | 4.29 ± 7.95 **(+3.5)** | 85.9 ± 14.2 **(+39.7)** |

"Bot jumps lost" in the person's table is bots' asked jumps less all jumps the game took, and some of those were the person's, so it is too low.

- **Larger than the spread between seeds:** at 240, with bots only, points, passes, steals, turnovers, dunks, twos, threes, bot reaches. With the person at 240: points, turnovers and dunks.
- **At 144** no difference is clearly larger than the spread of single games, but turnovers are surely up (+5.6 and +5.8 a hundred, 4.4 and 4.8 standard errors). Balls lost out of bounds: 12.4 a hundred headless, 10.3 at 60, **21.4 at 144, 58.9 at 240** (with the person 10.1, 9.2, 16.0, 35.2).
- **At 30** everything is inside the spread. Fewer passes (3.2 standard errors) is probably real; fewer greens and more late shots (2.2 to 2.6) fit the cause in the table above.
- **60** is not different from headless in any line.

**The real page, 10 seeds (1 to 10), all rates.** The same picture. Points a possession, headless / 30 / 60 / 144 / 240: `directorCam` 0: 0.91 / 0.97 / 0.97 / 0.88 / **0.57**; with the person: 0.81 / 0.89 / 0.85 / 0.79 / **0.60**. Turnovers a hundred: 38.6 / 37.4 / 38.1 / 43.4 / **67.9**; with the person: 44.4 / 37.7 / 40.5 / 47.0 / **58.8**. Seeds' spread: 0.06 to 0.17 points, 4 to 9 turnovers.
**`directorCam` 1, page, the same 10 seeds:** 30, 60, 144 and 240 gave the same score, passes, shots, meter and jumps in all 10 seeds; the games' lengths differ by 0 to 2 steps, the last frame's tail. It is the headless game too (equal step for step in Node; page against Node only up to rounding, part 4). `directorCam` does nothing in a game a person plays (`dirWanted` asks for `watch.on`), so that was not repeated.

### 3. For a person

**The shot meter** (alone, 4.6 m, rating 75, a stick held for exactly H ms from a random moment, 1,212 shots at each rate). The green is 72 ms wide.

| | 30 | 60 | 144 | 240 |
|---|---|---|---|---|
| the game's hold less the real one: average | +8.6 ms | +8.2 | +8.0 | +7.5 |
| and its spread | 13.4 ms | 6.8 | 4.4 | 3.3 |
| chance of green, held 480 ms (the centre) | 1.00 | 1.00 | 1.00 | 1.00 |
| 460 / 500 ms | 0.75 / 0.97 | 1.00 / 0.88 | 1.00 / 0.87 | 1.00 / 0.92 |
| 450 / 510 ms | 0.53 / 0.67 | 0.92 / 0.40 | 1.00 / 0.12 | 1.00 / 0.03 |
| a person aiming at the centre, off by 25 ms as a rule: greens | 78% | 80% | 79% | 79% |
| the same with a green half as wide (36 ms: a full contest) | **40%** | 48% | 49% | 46% |

The 8 ms is the same at every rate: one physics step, because the clock moves on before the hold is read (`handling.js:215`, `:244`). So the true centre is about 472 ms, not 480. (The half-wide green was set with `meterGreenSize`, not with a defender.)

**The input buffer** (0.25 s; Square pressed D ms before a catch). It still counts half the time at 245 to 255 ms at every rate. The edge is blurred from about 240 to 260 at 30, 235 to 265 at 60, 250 to 255 at 144 (20 tries a point). No difference a player would feel.

**Your poke** (right stick at a team-mate who has just caught it, the only poke a person presses, `pdefense.js`). Latest press that still steals: 96 ms after the catch is seen at 30, 112 at 60, 112 to 120 at 144. A steal from an opponent has no press: it comes from being near the ball (`defender.js`), so only the stick's delay matters (half a frame on average); not measured apart.

**Blocks.** The same timing is not the same result above 120: the press is sometimes lost (the table above). At 30 the jump comes about 13 ms later than at 144. How many blocks that costs was not measured: in the games they are too few (0.7 to 1.7 a hundred possessions).

### 4. Firefox against Chromium

**`Math` functions, 200,000 random inputs each.** Firefox 162 and Chromium 153 differ in the last digit in `hypot` (35% with two numbers, 7% with three), `atan2` (18%), `exp` (10%), `acos`, `log` (8%), `atan`, `asin` (6%), `tan` (4%), `sin`, `cos` (3%), `log10` (1%). `sqrt`, `pow` and `**` are the same. `src/` calls `hypot` 540 times, `sin` and `cos` 413, `atan2` 101, `exp` 40. Chromium and Node differ too: in all of these but `hypot` and `sqrt`, and in `pow`.

**In the game.** The same start, 1-minute 2v2 games with `directorCam` 1, WebGL replaced by a stub (checked in Chromium: the same game as with the real one):
- Firefox split from Chromium in 5 of 6 games, after 1,068 to 9,303 steps (9 to 78 s). Chromium and Node: 0 of 6.
- With only `Math.hypot` in Firefox replaced by a copy of Chromium's, **6 of 6 were the same game, step for step.** So in those games `hypot` alone carried the difference.
- In 4-minute games: Firefox and Chromium 10 of 10 different, Chromium and Node 25 of 114 (there `hypot` is the same, so it is one of the others).

**Where the last digit gets in.** The physics engine keeps shorter numbers than JavaScript, so nearly all of it is rounded away each step. It survives where two choices are *exactly* equal:
- `rules.js:310-321` (`inboundGoal`), at all five Firefox splits: while a throw-in is being fetched, the spot the on-ball bot wants can fall exactly on the thrower. Then "is he on my way" and "which side do I pass him" (`al < L`, `sd >= 0`) are decided by the last digit. This happened 44 to 82 times in each of the 5 games.
- `teammate.js:314-372`, where the off-ball bot picks a spot, at both Chromium-Node splits that were traced: seed 1, step 16,218, during a throw-in (`offBotPickInbound`), and seed 4, step 32,636, during a dribble (the two spots are neighbours on the 2 m circle of `offBotPickNear`). The spots tried lie on circles round him, so many cost the same walk, and once the lane and the room count as "enough" they score the same. The last digit picks the winner. That the scores are exactly equal is from reading, not printed out.

**Does it play differently on average?** Points a possession over 10 seeds: Firefox 0.88, Chromium 0.90, with a seed spread of 0.17. No sign of it; 10 games cannot show a small one.

What follows from it: a seed, or a bug log's replay, is only sure to give the same game in the same browser. Two versions of the same browser were not compared.

### Found on the way (the same at every rate)

When a bot starts guarding the ball, his memory (`this.hist`) still begins with an entry from when he attacked. That one has no speed (`bot.js:386` writes none, `:913` does), and `bot.js:914` reads it, so his guard spot is not a number and he gives no stick for it. Counted in 3 four-minute games: 1,081 of 35,832, 1,212 of 37,982 and 1,339 of 38,466 asks (3%), in 49 to 61 spells a game. In a third of those asks a throw-in was on and `inboundGoal` gave him a spot anyway.

### Not checked

- A real monitor, a real pad, a live `requestAnimationFrame`, variable refresh, Safari, a phone. Which rate CJ's screen runs at is not known here.
- 5v5 and 1v1 at different rates: the same lines of code are used, nothing was counted. `main`'s newer dunk and hoop code.
- The guest's side online; the physics rate setting.
- Blocks, steals and reads of a person apart from the presses above.

### The scripts

Run inside the game's scope: in the page after `tools/page.js` `open(browser, ROOT, { freeze: true, noTitle: true })` with `page.evaluate(GAME(o))`, in Node after `sim/context.js` `createContext({ seed: 1 })` with `g.run(GAME(o))`. `o`: seed, fps (0: headless), cam, minutes 4, person. The drills in part 3 use the same loop with a pad that does one thing.

<details><summary>game.js</summary>

```js
// GAME(opts): source run inside the game's scope (the real page or sim/context.js): one 2v2 game, full court, default builds.
// opts { seed, fps (0: headless, one input a physics step), cam, minutes, person, draw, speed, jitter, trace }
module.exports = o => `(() => {
  const O = ${JSON.stringify(Object.assign({ cam: 1, minutes: 4, person: false, draw: false, speed: 1, jitter: 0, trace: 0, phase: 0 }, o))};
  if (O.hypot) { ${require('./v8hypot')} Math.hypot = __h; }
  const mk = seed => { let s = (seed * 7919 + 13) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const game = mk(O.seed), draw = mk(99), me = mk(O.seed + 5000), jit = mk(O.seed + 9000); let inGame = false;
  bug.rec = false; Math.random = () => inGame ? game() : draw();        // the game's numbers apart from three.js's ids
  let now = 1e6; try { Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); } catch (e) { performance.now = () => now; }
  renderer.render = () => {};
  P.directorCam = O.cam; P.gameMinutes = O.minutes; Object.assign(P, O.set || {});
  if (gameMenu.stopBackdrop) gameMenu.stopBackdrop(); gameMenu.close && gameMenu.close();
  const C = { block: 0, dJumpAsk: 0, dJumpGot: 0, dunkStart: 0, recall: 0, shotSeen: 0, poke: 0, reachIn: 0, meterG: 0, meterE: 0, meterL: 0, steps: 0, frames: 0, zero: 0, capped: 0, pJumpAsk: 0, pass: 0 };
  const tap = bugLogTap; bugLogTap = (tag, msg) => { if (tag === 'DEFEND' && msg.startsWith('Jump pressed')) C.dJumpGot++; if (tag === 'ADMIN' && msg.startsWith('Recall')) C.recall++; if (tag === 'PERF') C.capped++;
    if (tag === 'DEFEND' && msg.startsWith('Shot seen')) C.shotSeen++; if (tag === 'BOT' && msg.includes('reaches for the ball')) C.reachIn++; if (tag === 'SHOT' && msg.startsWith('Meter ')) { if (msg.includes(': GREEN')) C.meterG++; else if (msg.includes(': EARLY')) C.meterE++; else C.meterL++; } tap(tag, msg); };
  const pt = passTo; passTo = (k, t, d) => { if (k !== 'shot') C.pass++; return pt(k, t, d); };
  P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); if (!O.person) { watchSet(true, true); watch.speed = O.speed; }
  for (const b of new Set(players.map(p => p.bot).filter(Boolean))) { const f = b.defence.bind(b); b.defence = () => { const r = f(); if (r && r.jump) C.dJumpAsk++; return r; }; }
  inGame = true; rulesStart(); inGame = false;
  STATS.persist = false; STATS.keepAll = true;
  const hash = { h: 2166136261 }, fb = new Float64Array(1), ub = new Uint32Array(fb.buffer), put = v => { fb[0] = v; hash.h = Math.imul(hash.h ^ ub[0], 16777619) >>> 0; hash.h = Math.imul(hash.h ^ ub[1], 16777619) >>> 0; };
  const trace = [];
  const so = stepOnce, cf = controlFrame;
  controlFrame = (...a) => { inGame = true; try { return cf(...a); } finally { inGame = false; } };
  stepOnce = h => { inGame = true; so(h); inGame = false; C.steps++; const b = ballBody.translation(); put(b.x); put(b.y); put(b.z); for (const p of players) if (p.seat === undefined || p.seat <= 2) { const t = p.body.translation(); put(t.x); put(t.z); } if (O.trace && C.steps % O.trace === 0) trace.push(hash.h); };
  if (!O.draw) { renderState = () => ({ bp: ballMesh.position, pp: player.position }); drawSkeletons = drawFinishArm = updateNet = updateMeter = fxFrame = liveFrame = updateWallVisibility = () => {}; handMesh.position.set = () => {}; }
  ${require('./person.js')}
  const over = () => rules.phase === 'over' || simTime - t0 > O.minutes * 240 + 60; const t0 = simTime;
  const wall0 = now;
  if (O.fps) { now += 1; last = now; acc = O.phase / P.hz; while (!over() && C.frames < 1e7) { const dtf = 1000 / O.fps * (1 + O.jitter * (jit() * 2 - 1)); now += dtf; if (O.person) person(now - wall0); const n0 = C.steps; frame(now); if (C.steps === n0) C.zero++; C.frames++; } }
  else { const pad = O.person ? null : BOT_NEUTRAL; while (!over()) { now += 1000 / P.hz; if (O.person) person(now - wall0); controlFrame(O.person ? input.sample() : pad, simTime * 1000); stepOnce(1 / P.hz); } }
  const S = STATS.all, B = rules.box, n = f => S.filter(f).length, fg = s => !s.ft && s.fga !== false;
  return JSON.stringify({ o: O, hash: hash.h, trace, t: simTime - t0, wall: (now - wall0) / 1000, C, box: { home: B.home, away: B.away }, pct: 0,
    shots: { fga: n(fg), three: n(s => fg(s) && s.three && s.kind !== 'dunk' && s.kind !== 'layup'), dunk: n(s => fg(s) && /dunk/i.test(s.kind)), layup: n(s => fg(s) && /layup/i.test(s.kind)), two: n(s => fg(s) && !s.three && !/dunk|layup/i.test(s.kind)), ft: n(s => s.ft), made: n(s => fg(s) && s.made), jmade: n(s => fg(s) && s.made && !/dunk|layup/i.test(s.kind)), blocked: n(s => s.blocked) },
    meterAt: S.filter(s => s.meterAt != null).map(s => +s.meterAt.toFixed(4)), person: typeof PS === 'object' ? PS.n : null });
})()`;
```
</details>
<details><summary>person.js</summary>

```js
// a scripted person on the real pad (navigator.getGamepads, as src/input.js reads it). Thinks 50 times a second on the wall clock with what the last drawn
// frame showed; every press and let-go has its own exact wall time; the pad shows at each frame what the hands are doing at that moment.
module.exports = `
  const gp = { connected: true, index: 0, id: 'script', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
  if (O.person) { navigator.getGamepads = () => [gp]; H1.ctrl = 'pad'; }
  const PS = { n: { cross: 0, shots: 0, layups: 0, passes: 0, calls: 0 }, q: [], next: 0, seenShot: null, plan: null, planT: 0, hold: 0, holdSince: 0, lastCall: 0, stick: [0, 0] };
  const at = (t, f) => { PS.q.push({ t, f }); PS.q.sort((a, b) => a.t - b.t); };
  const btn = (i, on) => { gp.buttons[i] = { pressed: on, value: on ? 1 : 0 }; }, press = (t, i, ms) => { at(t, () => btn(i, true)); at(t + ms, () => btn(i, false)); };
  const g01 = () => { let u = 0, v = 0; while (!u) u = me(); while (!v) v = me(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const go = (t, dx, dz, k, r2, l2) => { const s = botStick(dx, dz, k); at(t + 150, () => { gp.axes[0] = s.x; gp.axes[1] = -s.y; btn(7, !!r2); btn(6, !!l2); }); };
  const think = t => {
    const p = H1, pos = p === CTX.att ? playerBody.translation() : p === CTX.dfn ? defBody.translation() : p === CTX.off ? mate : p.h, H = attacks('home'), own = attacks('away'), b = ballBody.translation();
    if (p === CTX.att) {
      const inHand = ctl.state === 'held' || ctl.state === 'dribble';
      if (!inHand) { PS.plan = null; if (ctl.state === 'free') go(t, b.x - pos.x, b.z - pos.z, 1, Math.hypot(b.x - pos.x, b.z - pos.z) > 2); return; }
      if (t < PS.hold || ctl.pending) return;
      if (rules.inbound) { if (!PS.holdSince) PS.holdSince = t; if (t - PS.holdSince > 1200) { const s = botStick(mate.x - pos.x, mate.z - pos.z, 0.3); gp.axes[0] = s.x; gp.axes[1] = -s.y; press(t + 40, 2, 80); PS.hold = t + 700; PS.n.passes++; } else go(t, 0, 0, 0); return; }
      PS.holdSince = 0;
      const d = Math.hypot(H.x - pos.x, H.z - pos.z), t1 = defBody.translation(), gap = Math.hypot(t1.x - pos.x, t1.z - pos.z);
      if (!PS.plan) { const r = me(); PS.plan = r < 0.45 ? 'jumper' : r < 0.85 ? 'drive' : 'pass'; PS.planT = t + 500 + me() * 900; PS.spot = 4.5 + me() * 3.2; }
      if (PS.plan === 'pass' && d < 11 && t > PS.planT) { const s = botStick(mate.x - pos.x, mate.z - pos.z, 1); at(t + 1, () => { gp.axes[0] = s.x; gp.axes[1] = -s.y; }); press(t + 60, 2, 80); PS.hold = t + 600; PS.plan = null; PS.n.passes++; return; }
      const hold = (ms, dunk) => { at(t + 5, () => { gp.axes[2] = 0; gp.axes[3] = -1; if (dunk) btn(7, true); }); at(t + 5 + ms, () => { gp.axes[2] = 0; gp.axes[3] = 0; }); PS.hold = t + ms + 500; PS.plan = null; };
      if (PS.plan === 'jumper' && d < PS.spot + 0.4 && (t > PS.planT || rules.shot < 5) && (gap > 1.3 || t > PS.planT + 2500)) { PS.n.shots++; go(t - 150, 0, 0, 0); hold(Math.max(60, 480 + 30 * g01()), false); return; }
      if (PS.plan === 'drive' && d < 2.6) { PS.n.layups++; hold(160, me() < 0.4); return; }
      if (rules.shot < 4 && d < 9) { PS.n.shots++; hold(Math.max(60, 480 + 30 * g01()), false); return; }
      const far = PS.plan === 'drive' ? 0 : PS.spot; const side = gap < 1.6 ? 0.7 : 0, ux = (H.x - pos.x) / d, uz = (H.z - pos.z) / d;
      if (d > far) go(t, ux - uz * side, uz + ux * side, 1, d > 10 || PS.plan === 'drive'); else go(t, -uz, ux, 0.5);
      return;
    }
    PS.plan = null; PS.holdSince = 0;
    if (p === CTX.off) { const s = Math.sign(pos.z) || 1, gx = H.x - H.s * 4.5, gz = 4.8 * s, dx = gx - pos.x, dz = gz - pos.z, d = Math.hypot(dx, dz); go(t, dx, dz, d < 0.4 ? 0 : 1, d > 5); if (t - PS.lastCall > 2600 && d < 3) { PS.lastCall = t; press(t + 10, 2, 80); PS.n.calls++; } return; }
    // on defence: between his man and the rim, L2 held; a shot: Cross about 0.2 s after it starts
    const a = p === CTX.dfn ? playerBody.translation() : mate, hx = own.x - a.x, hz = own.z - a.z, hd = Math.hypot(hx, hz) || 1, gd = p === CTX.dfn ? 1.1 : 2, gx = a.x + hx / hd * gd - pos.x, gz = a.z + hz / hd * gd - pos.z, d = Math.hypot(gx, gz);
    if (p === CTX.dfn && ctl.state === 'free' && !(ctl.pending)) go(t, b.x - pos.x, b.z - pos.z, 1, true); else go(t, gx, gz, Math.min(1, d / 0.5), d > 4, d <= 4);
    const sh = ctl.pending && ctl.pending.kind === 'shot' ? ctl.pending.start : null;
    if (p === CTX.dfn && sh !== null && sh !== PS.seenShot) { PS.seenShot = sh; if (Math.hypot(a.x - pos.x, a.z - pos.z) < 2.2 && def.grounded) { PS.n.cross++; press(t + Math.max(80, 190 + 25 * g01()), 0, 80); } }
  };
  const person = t => { while (PS.next <= t) { const k = PS.next; while (PS.q.length && PS.q[0].t <= k) PS.q.shift().f(); think(k); PS.next += 20; } while (PS.q.length && PS.q[0].t <= t) PS.q.shift().f(); };
`;
```
</details>
