Setup took 1 minute before checking began; the check took 34.

1. **Partly met.** The body answers at once, L2 is his own low dribble, every L2 press just after a shot leaves the shot alone, and the camera no longer jerks. One phrase of "Passes if" is not met: the bar is not "always the same".
2. The bar comes 0.20 s after the press in 63 of 100 shots. In 37 of 100 it is later, and in 25 of 100 more than a tenth later (the latest 0.59 s after the press), because he does not have the ball in his hand yet. The Spec allows this; CJ's words may not.
3. From the moment the bar appears the timing is always the same: held 0.48 s, all 770 shots of the four cases were green.
4. Rare but ugly: standing in L2, once in 180 shots the ball bounced 1.8 m away from him, he stood there, and the shot came 2.1 s after the press.
5. Changes nobody asked for are small. Without L2 and without a shot he is the same to the last digit, and so is today's man.

Build be02cece, version before 3d3608f1. Scripts and raw output: `work/35-checker/` (output in `out/`, pictures in `pics/`). "Counted" is measured in the game run without a picture; "looked at" is a picture I saw. I read only the M205 part named in the brief before judging, and CLAUDE.md, which names other finished tasks in passing.

## Findings, the worst first

**1. The bar is late in more than a third of the shots, by an amount he cannot see coming.** Counted, `node bar.js build 200`, table 1. The later ones are those with the ball on its way to the floor or back at the press. The spread is about the same standing (76 of 200 later) as at a jog (74 of 184), out of a 180 (74 of 194) and out of L2 (62 of 192). The worst are 0.51, 0.59, 0.59 and 0.51 s after the press. It is what Spec (1) asks for ("or when he has the ball in his hands if that is later"), so it is not a building mistake: the Spec and "always the same" do not agree. In the version before, the bar was at once and always the same, and the wait was hidden after it.

**2. In L2 the ball can get away from him.** Counted, `node lostshot.js build 60`, shot 24: he stands, L2 held, the shot asked as the ball comes up from the floor. The ball bounces on, 1.84 m from him at the farthest, he does not go after it, no bar shows, and he has the ball 2.09 s after the press. In 120 more shots of the same kind with other sticks (`lostshot.js build 60 101` and `102`) it did not happen: 1 of 180. Without a shot the ball was over 1.2 m from him in 3 of 300 L2 holds, at most 1.31 m for 0.2 s, and in 1 of 300 of the same sticks without L2 (`stray.js`). In five minutes of random pad alone, once, 1.41 m for 0.3 s.

**3. The zoom still turns round when he runs to and fro 9.5 m or more from the rim.** Counted, `cam2.js`: runs of about 2.5 to 3 m each way. At 4 to 8 m from the rim it is cured (28 to 43 turns a minute before, 4 now, 0 to 2 on the large screen). From about 9.5 m out to 12.4 m it is mostly still 28 to 41 a minute, against 13 to 60 before. In ordinary play it turned 10.4 times a minute at 1280 x 800 and 4.6 at 2560 x 1300, against 22.6 and 15.8 (repeats of the build gave 8.6 and 9.8, so the figure moves a good deal from run to run). It turns smoothly; it is not a jerk.

**4. With a defender on him his hand leaps in one step now and then.** Counted, `guard.js build l2`: in 2 of 40 holds a hand goes at about 40 m/s for two steps, 0.32 s after L2 is pressed. That is about 60 cm in a sixtieth of a second. I did not look at a picture of it. The version before had at most 18 m/s in the same scenes.

**5. With a defender on him he turns away a little later than the game's own protect did.** Middle 0.59 s against 0.38 s until he is side on, worst 1.04 against 0.74 (`guard.js`). After that he is turned 141 degrees from him in the middle, as before (140), and the ball is on the far side: nearer to the defender than his body in 2 of 100 steps of the random pad. The ball was lost during the hold once in both versions. He does it by his own steps, his planted foot slides 0.4 cm in the middle, 7.6 at most.

**6. Small change nobody asked for:** L2 held and X without the ball (a jump). His arms and trunk are now posed otherwise in the air, because the game now takes L2 as its defensive stance there (`nmInput`, src/newman/newman.js, no longer takes L2 away when he has no ball). Height, distance and time of the jump are the same (`jumplow.js`: 109.8 cm, 372 cm, 0.83 s in both).

## What holds up

- **His body answers at once.** The first movement of 2 cm comes 0.04 s after the press in the middle (standing, jogging, out of a 180) and 0.07 s out of L2; before it was 0.10 to 0.18 s. He never stands still in the beat: no shot of 770 had even one hundredth of a second without movement. Looked at (`pics/build-shot.png`, a shot out of a jog, a picture every 0.05 s): ball up from the first picture on, knees bent, the bar appears at 0.20 s as his feet leave the floor.
- **The ball leaves at the top.** Let go in the green it goes 0.68 s after the press in the middle, with the body almost still in the air (0.2 to 0.3 m/s down); before 0.68 m/s up.
- **The green is as wide and as far in.** Green at holds of 0.46, 0.48 and 0.50 s from the bar, partly at 0.44, as wide as before and up to one physics step later (`chance.js`). The chance the game shows is the same standing (90.6 against 90.7 of 100) and at a jog (59.1 against 58.0).
- **Let go before the bar is there:** a shot graded 0, Early, in all 120 tries of up to 0.1 s; it always goes, 0.60 s after the press in the middle.
- **L2 is his own low dribble.** He goes where the stick points: 5 to 7 degrees off in the middle, against 89 to 178 before. No faster than 2.0 m/s, hips at 79 to 81 cm against 86 to 89. From 4.2 m/s he is at 3.3 after 0.15 s and about 2.3 after 0.3 s, not at 1.8 at once. Looked at (`pics/build-l2.png`, the stick going round): he steps round and the ball stays with him; his trunk is low at first and more upright later in the turn.
- **In and out of L2.** X changes hands 40 of 40 times (0 of 40 before), 0.28 s in the middle. L2 0.02 to 0.3 s after the press: 360 of 360 shots went (232 of 360 before). A tap of L2 at a run costs him 0.6 m/s, not 1.9.
- **Turning about in L2** takes 0.95 s in the middle until he faces the new way, as without L2 (1.06). A quarter turn takes 0.48 s (`turn.js`).
- **The camera does not jerk.** Its speed changes by at most 0.8 m/s from one picture to the next, against 12 to 26 before, and over 1.5 m/s in 0 pictures, against 82 and 75 (table 3). At 144 pictures a second at most 0.2.
- **The rim is there before the pull-up.** Out of a run, 6 to 9.4 m out: 120 of 120, against 44 of 120 before, at both sizes.
- **The page works.** The build's own page test ran through with 0 errors.

## Tables

**Table 1. 200 shots a case, let go 0.48 s after the bar appears** (seconds after the press; shots that became a layup left out)

| case | shots | first movement, middle / worst | bar at 0.20 | later | over 0.1 later | latest bar | ball leaves, middle / worst | green |
|---|---|---|---|---|---|---|---|---|
| standing | 200 | 0.04 / 0.17 | 124 | 76 | 52 | 0.51 | 0.68 / 1.00 | 200 |
| jogging | 184 | 0.04 / 0.37 | 110 | 74 | 32 | 0.59 | 0.68 / 1.07 | 184 |
| out of the 180 | 194 | 0.04 / 0.38 | 120 | 74 | 59 | 0.59 | 0.68 / 1.08 | 194 |
| out of L2 | 192 | 0.07 / 0.22 | 130 | 62 | 49 | 0.51 | 0.68 / 1.00 | 192 |

The version before: bar at 0.00 to 0.02 s (out of L2 about 0.11), ball leaves in the middle after 0.50, 0.54, 0.51 and 0.60 s, worst 0.86, 0.94, 0.97 and 1.66.

**Table 2. Ten minutes of random pad with much L2** (`pad.js`, one run each)

| | alone, 5 min | defender on, 5 min |
|---|---|---|
| errors, broken numbers | 0 | 0 |
| time in L2, counted from 0.6 s after the press | 78 s | 47 s |
| speed in L2, most | 2.07 m/s | 2.26 m/s (over 2.1 in 0.6 of 100 steps) |
| hips, middle | 79 cm | 77 cm |
| toes apart, most | 131 cm | 176 cm |
| shots asked / swallowed | 41 / 0 | 40 / 0 |
| ball lost out of the dribble | 0 | 1 |
| facing the defender | - | 0 of 100 |

**Table 3. The camera through five minutes of play** (`cam.js`, 60 pictures a second)

| | before, 1280 x 800 | build | before, 2560 x 1300 | build |
|---|---|---|---|---|
| largest speed change, picture to picture, m/s | 25.9 | 0.64 | 12.4 | 0.78 |
| pictures over 1.5 m/s | 82 | 0 | 75 | 0 |
| zoom's largest speed change, m/s | 13.9 | 0.45 | 6.8 | 0.44 |
| zoom turns a minute (over 0.5 m) | 22.6 | 10.4 | 15.8 | 4.6 |
| most in the picture, top to bottom, m | 11.4 | 12.4 | 8.9 | 10.0 |
| rim there at the press | 45 of 47 | 44 of 44 | 46 of 46 | 42 of 42 |

**Table 4. Against the version before, what should not have changed** (`same.js`, the regression)

| | result |
|---|---|
| him, no L2, no shot, 20 sticks of 10 s | the same to the last digit, body and ball |
| today's man in the same visit, all buttons, 20 sticks | the same to the last digit |
| regression, headless | equals the baseline, and the baseline file is the same in both versions |
| him without the ball, L2 and jumps | differs only from a jump with L2 held on (finding 6) |

**Moved by more than a quarter, and why:** press to the ball leaving, standing, 0.50 to 0.68 s in the middle (the beat, asked for); the shoot key 0.50 to 0.59 s (the same beat, asked for).

## Not checked
CJ's own log of the four L2 holds (it lies in the mediator folder, which I may not read; I used holds of my own); `npm run check` in full; a shot straight off a catch; Firefox; how it feels on a real pad. The random pad was one run a case.

## Against the Results
Read after everything above was pushed. Nothing above is changed.

**They agree with me on:** the bar (0.20 s in 32 of 49, later in 17 by up to 0.23 s; with 770 shots I find the same share later, and up to 0.39 s); the ball leaving at 0.68 s in the middle; all green 0.48 s into the bar; every shot with L2 just after the press; X; the speed coming down; the hips; the camera without jerks and the rim before the pull-up; the zoom still turning far from the rim, which they say themselves; nothing changed without L2 and without a shot; today's man.

**Where not, and why:**
- **"First movement at once, most 0.03 s" is a fault of their tool.** `newman-check.js bar` compares a run with the shot against a run without it, but its `place` leaves a leftover of the last shot on the player (`pl.facingLock`), so the two runs differ from the start and the answer is always about 0. With that leftover cleared, their own 49 shots give 0.04 s in the middle and 0.25 at worst (`out/their-bar.txt` as it is, `out/their-bar-clean.txt` cleared). My 0.04 s stands. It is still quick, and far better than before, but the worst is not 0.03.
- **"Never without the ball" in L2:** true for whose ball it is, not for where it is. Their tool counts the state "dribble", and that stays while the ball is 1.8 m from him (finding 2).
- **Turned from a defender:** they say 0.03 s in the middle, 0.45 at worst, with a point 1 m away in place of a man. With the real defender I find 0.59 and 1.04. They count from 90 degrees and with a point that moves along with him, I from 80 degrees with a man who guards him; the same leftover may also play a part, which I did not test.
- **The hand that leaps with a defender on (finding 4)** is not in their list. They say they did not watch the real defender.

**What they name and I had missed:**
- **He is smaller in the picture.** I had only looked at the widest view. Measured now (`out/cam-middle-*`): the middle of the play shows 6.4 m top to bottom at 1280 x 800 against 4.6 before, and 4.9 against 4.4 at 2560 x 1300. So at the small size this moved by more than a quarter; the reason is the calmer zoom, which stays wide for 3 s before it goes nearer.
- **His feet turn to the rim on the floor during the beat** when he stands turned away, up to 12 cm (10 of 40 shots). I did not measure it.

My verdict stays: partly met, for the bar that is not always the same.
