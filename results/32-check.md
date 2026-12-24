Setup took 1 minute before checking began; the check took 35.

1. **The timing is right. Met.** In all 2,923 graded shots of his that I counted (up to 200 for each of five holds, standing, jogging and out of the 180) the green comes at the same holds as with today's man, wherever the ball is. No shot of his that was let through left later than 0.95 s.
2. **The hoop is there for most shots, not for all. Partly met.** Shooting from up to 8 m, the rim was in the picture at the tilt for 112 of 127 shots; before the build it was 5 of 44. The misses are all shots he pulls up for while running in.
3. **The camera moves abruptly at the top of nearly every shot's flight.** It stands still while the ball goes up, then starts off at about 6 m/s from one picture to the next and slides about 1 m. On a shot from a run it can start at 15 to 49 m/s. The version before does not do this.
4. **L2 pressed just after the tilt can swallow the shot.** 32 of 60 shots never went when L2 came 0.02 s after it; today's man lost none, and the version before lost none that early.
5. **He is the man of Trial A6, a new bug log plays again from every save, and the normal game is unchanged.** Ten minutes of random pad gave no error and no hang.

Judgement of "Passes if": the shot's timing **met**; he sees the hoop **partly met**; he is the man of Trial A6 **met**. Of the Spec, (3), the camera, is only partly met ("moves smoothly"); (1), (2), (4), (5), (6) and (7) hold up in what I ran.

The build: 27dc8bd9. The version before: 43d806b7. Scripts and raw output: `work/32-checker/` (`out/` holds what they printed).

# Findings, the worst first

## 1. The camera lurches when the ball is at the top of its flight
Seen in numbers from the real page (`cam32.js`, a made-up pad, 60 pictures a second, 5 minutes each; read with `more.js`), and picture by picture for one shot (`oneshot.js`). I did not watch it as a film.

- While the shot goes up the aim is held. The moment the ball stops rising, the aim is let go and goes to another place at once. The camera is at rest in one picture and at 6 to 7 m/s in the next (middle of all shots up to 8 m), over 2 m/s in 104 of 127 shots. It goes on for 1.1 to 1.2 m in the next second, 2.9 at most. That is while the ball is on its way down to the rim, which is when he watches it.
- In the version before the camera also moves in that second (1.0 m), but it does not start with a jerk: 0 of 44 shots over 2 m/s.
- **Harder still on shots from a run.** The camera started at more than 15 m/s, 49 at most, in 62 shots over all my runs. In every one of them he had moved more than 2 m since the shot began; none of the 260 shots with less movement did it (`put.js`, `out/put.txt`).
- Where, for the hard ones: `src/newman/newman.js:23`. More than 2 m since the last look counts as "he was put somewhere else", and then the picture is there at once. The last look (`A.p`) is not kept up while the aim is held (line 21), so a shooter who drifts 2 m counts as put somewhere else.
- Where, for the ordinary ones: line 21 holds the aim until the ball falls, and line 22 onward then gives a new aim with nothing to ease it but the usual following.

## 2. L2 soon after the tilt swallows the shot
`odd-l2b.js`, 60 shots each, held 0.48 s, L2 pressed at some moment after the tilt and kept until 0.7 s. How many never went:

| L2 pressed after | today's man | him, before | him, this build |
|---|---|---|---|
| 0.02 s | 0 | 0 | **32** |
| 0.05 s | 0 | 0 | **27** |
| 0.15 s | 0 | 25 | 16 |
| 0.20 s | 0 | 23 | 13 |
| 0.30 s | 0 | 20 | 7 |

- The fault itself is older than M202. What is new is that it now also reaches the first tenth of a second, where the version before lost none. Later than that it has become rarer.
- Where: `nmGive` (`src/newman/newman.js:148`) sets `NM.ask` to null. L2 gives the ball to the game's own dribble, and the shot he asked for is forgotten with it. That is read from the code; the counts are run.
- L2 held all along, or let go at the tilt, is fine: 60 of 60 went, all graded green.

## 3. The rim is missing when he pulls up while running in
`cam32.js` and `camread.js`; "in the picture" means the whole ring, and not behind the controls panel.

- Shots from up to 8 m: 38 of 42 at 1280 x 800, 36 of 44 at 1920 x 1080, 38 of 41 at 2560 x 1440.
- All 15 misses were taken at 7.9 to 8.0 m, as he came in from farther out. The hoop begins to come into the picture at 11 m and needs about half a second to get there. Then the shot begins and the aim is held as it is.
- In those 15 the rim came into the picture before the ball was down. At worst it was there for a third of the shot (34%).
- With shots allowed from up to 10.5 m, it was missing at the tilt for 55 of 224. Those are nearly all from 10 m and more, which is farther than people usually shoot.
- He himself was in the picture in every picture of every shot.

## 4. The camera still moves in the first third of a second of a shot
The Spec says never while a shot is on its way up. After the shot begins there is still 0.5 m to go (middle; 1.2 at most, shots up to 8 m). After 0.15 s it is 0.2 m, after 0.3 s 0.06 m. It settles smoothly. The version before had 1.2 m to go and never settled.

## 5. The zoom goes in and out a lot while he runs about
- The view turned from closer to wider or back (by more than 0.25 m) about 20 times a minute, a fifth to a third of them within 2 s of the last turn. The version before kept one zoom. This follows from keeping two things in the picture while he moves. Whether it bothers CJ is his to say; I only counted it.
- It does not hunt by itself. Dribbling on the spot for 10 s with X now and then, he stays within 1 pixel on the screen in six of seven spots (`still.js`). At the exact middle of the floor he slid 71 pixels, slowly (0.3 m/s at most).
- Jogging to and fro near the 11 m line for 20 s turned the zoom 11 times, about once for each change of direction.

## 6. The ball leaves the top of the picture on some shots
At 2560 x 1440 the ball was out of the picture for part of its flight in 14 of 41 shots, at 1920 x 1080 in 9 of 44, at 1280 x 800 in 2 of 42. The version before: 40 of 44. The Spec asks for him and the rim, not for the ball.

## What holds up
- **A press a little off** (`odd32.js`, 60 each, spots about 7 to 10 m out): a tap, a release at 0.1 or 0.2 s, and a hold too long are graded early or late as they should be; letting go and tilting again keeps the first grade, as with today's man. One small difference: a tap of 0.1 s reads 18% with him and 32% with today's man. Both are far too early, and it changes nothing about green.
- **After a very early release the ball leaves later than today**: middle 0.44 s after the tilt against 0.13 to 0.20. The Spec allows it.
- **The grade reaches the ball.** 150 standing shots a hold: let go at 0.42 s (early) 94 went in, today's man 100; at 0.48 s (green) 145 and 145 (`out/g-make.txt`).
- **Percentages** with the build's own tool, 200 shots a spot, him and today's man: 96.5 and 98.5 close, 98.5 and 98.0 middle, 93.5 and 95.0 three. All inside the spread.
- **Trial A6.** I compared his files with commit 9fa8dbd myself: arms and both recordings are the same, `man.js` differs in the one line at its top, `ball.js` in that, the written-out cubes and the game-only part. The build's own tool: joints and ball 0.000 mm apart over 20 sticks of 20 s.
- **A knocked ball** keeps 4.85 m/s to the end of the step, 20 of 20 (the build's tool).
- **Bug logs.** A new one of 90 s with him turned off and on in the middle plays again within 0.5 mm from its start and all nine later saves. CJ's own log of 19:10 cannot play with this build, because it was made with A5's movements. With the version before plus only this build's mend for logs, it plays from its start and from saves 5 and 6 within 0.5 mm (`cjlog.js`; before the mend, 0 parted and 6 stopped with an error).
- **Shots, layups, dunks, pick-ups and L2:** all went out and he went on after each. The build's tool ends with "94 over the line" for quick joints at a change of hands. It says the same 94 on the version before, so that is not new.
- **The page:** a plain visit asks for none of his files; the controls panel says what the buttons do with him and goes back with today's man; the wheel zooms at once and stays as set.

# What else changed that nobody asked for
- The lurch (finding 1) and the lost shots in the first tenth of a second with L2 (finding 2).
- The zoom going in and out (finding 5) comes with what was asked.
- The middle time from tilt to the ball leaving fell from 0.69 to 0.56 s in the build's own 40-shot test, less than a quarter. The reason, from the code: with the ball in his hand he now takes it up at the tilt, and no longer pushes it down once more first.
- The normal game: nothing. Six full-court games and two 5v5 games came out the same in every number but the computer's own running time. The regression equals the baseline, and `npm run check` passed.

# Tables

## The same hold, him and today's man (`green32.js`)
200 shots a hold in each case; the same cases for both men. Those that became a layup are left out. Green is given as green / counted.

| Hold | standing, today | standing, him | jogging, today | jogging, him | out of the 180, today | out of the 180, him |
|---|---|---|---|---|---|---|
| 0.42 s | 0 / 200 | 0 / 200 | 0 / 187 | 0 / 185 | 0 / 197 | 0 / 198 |
| 0.46 s | 200 / 200 | 200 / 200 | 189 / 189 | 190 / 190 | 198 / 198 | 196 / 196 |
| 0.50 s | 200 / 200 | 200 / 200 | 187 / 187 | 185 / 185 | 197 / 197 | 198 / 198 |
| 0.54 s | 0 / 200 | 0 / 200 | 0 / 189 | 0 / 190 | 0 / 198 | 0 / 196 |
| 0.58 s | 0 / 200 | 0 / 200 | 0 / 187 | 0 / 187 | 0 / 199 | 0 / 198 |

The meter read the same number for both men at every hold. Each shot had exactly one grade. Nearer in, 40 jogging shots a hold from about 4 to 7 m gave the same result (`out/g-mid.txt`).
The version before, jogging, 50 a hold: him 0 green at 0.46 and 0.50 s, and 20 of 43 green at 0.58 s, where today's man has none.

## From the tilt to the ball leaving, in seconds

| Case | today, middle | him, middle | him, 90 in 100 under | him, worst |
|---|---|---|---|---|
| standing, held 0.46 | 0.47 | 0.55 | 0.80 | 0.85 |
| jogging, held 0.46 | 0.47 | 0.50 | 0.74 | 0.88 |
| out of the 180, held 0.46 | 0.47 | 0.53 | 0.76 | 0.88 |
| out of the 180, held 0.58 (the worst of all) | 0.60 | 0.60 | 0.73 | 0.95 |
| the shoot button (200) | 0.41 | 0.50 | 0.72 | 0.84 |
| the shoot button, version before (100) | 0.41 | 0.53 | 0.72 | 0.79 |

## The camera, five minutes each

| Run | shots | rim in at the tilt | camera at the top of the flight starts at, middle / most | zoom turns a minute |
|---|---|---|---|---|
| this build, 1280 x 800, shots to 8 m | 42 | 38 | 6.0 / 15.9 m/s | 21.6 |
| this build, 1920 x 1080, turned a quarter, to 8 m | 44 | 36 | 7.1 / 16.5 | 20.8 |
| this build, 2560 x 1440, to 8 m | 41 | 38 | 6.6 / 15.6 | 19.8 |
| version before, 2560 x 1440, to 8 m | 44 | 5 | 0.0 / 0.1 | 0 |
| this build, 1280 x 800, to 10.5 m | 45 | 36 | 5.5 / 37.9 | 23.2 |
| this build, 1920 x 1080, turned half, to 10.5 m | 44 | 34 | 5.4 / 40.1 | 20.4 |
| this build, 2560 x 1440, to 10.5 m | 43 | 29 | 5.0 / 43.6 | 21.4 |
| the same, controls panel shut | 43 | 29 | 5.0 / 41.0 | 17.8 |
| this build, 2560 x 1440, turned a quarter, to 10.5 m | 49 | 41 | 4.9 / 32.7 | 21.0 |

(`out/put.txt` takes the fastest of four pictures round the top, so its numbers are a little higher, up to 49.)

How tall he is on the screen at 2560 x 1440: 545 pixels before, always; now 421 in the middle, from 233 to 545.

## Ten minutes of random pad (`rand32.js`, two of 5 minutes, all buttons, both sticks)
No error, nothing not a number, the ball never away, no joint more than 2 cm under the floor, the body never stuck with the game's own animation for 6 s. The longest wait for the ball after asking was 0.37 s. 76 shots.

# What I looked at, counted, read, and did not check
- **Looked at:** two shots as strips of pictures, `shot-2560-standing-ball-in-the-air.jpg` and `shot-1280-running.jpg`. The meter fills from the tilt while the ball is still on the floor; he, the rim and the meter are in the picture and beside the controls panel. Until the ball is back in his hand his body shows nothing of the shot; only the meter does.
- **Counted, not looked at:** the camera, the random pad, everything in the tables.
- **Not checked:** a real pad, Firefox, the live link, how the lurch feels to play. Layup and dunk timing I only saw go out, not timed against today's man.

# Against the Results
Written after everything above was pushed. Nothing above was changed for it.

**Where they agree with me**
- Line 1: green at the same holds, the meter the same to the percent, him 0 before. Same here on 2,923 shots.
- Line 2: no jump shot over 1.0 s any more. My worst was 0.95 s, theirs 0.94. The reason they give (he pushed the ball down once more during the first tenth of a second) fits the code.
- Line 4: my runs of the same tools gave the same numbers, percentages included.
- Line 5: CJ's log plays again only with A5's files and the mend; I built that copy myself and it did, from saves 0, 5 and 6. They tried all seven. A new log plays from every save.
- Line 6: the regression and `npm run check`. I add eight games played side by side in both versions, the same.
- They say themselves that an early shot now leaves 0.40 s after he has the ball and no longer at once. I measured the same.

**Where they do not**
- **Line 3, the hoop.** They have the rim in at the tilt from 20 of 20. Their ten spots start with the ball after he has stood there for a second, and their "run" is half a second across the floor. Coming in from farther out I miss it in 15 of 127 shots. Their line "the rest just after he ran in" says the same thing for dribbling, but not that shots are taken there.
- **The lurch at the top of the flight is not in the Results.** They say the aim is fixed while the shot goes up, which is true, and stop measuring when the ball starts down. That is the moment the camera starts off. Their "at most 13.9 m/s and 16.7" comes from two minutes of running with no shots in it. With shots I get up to 49.
- **L2 soon after the tilt is not in the Results.** Their tests never press it during a shot.

**What they add that I did not check:** layups take up to 1.52 s from the tilt (today's man 1.35), and a layup in range now starts 0.1 s sooner than today's man's. The Spec says a finish near the rim stays as today, so that tenth of a second is a small difference from it, by their own words.
