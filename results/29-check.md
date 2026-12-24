# 29: a sprint that looks like one, the check

1. The main numbers hold up. Rebuilt with my own scripts on the men taken out of the published page: the start, the run at 7 m/s and the ball at speed come out the same.
2. Steered without the key: two of the three men start like sprinters, one like a jogger. At full speed without the ball only one looks like a sprint, and only just.
3. One table does not hold up as a rate: "0 helped balls" for N in turns and stops. It is true for one run-up; with other run-ups the page's own man had his ball helped in up to 6 of 10 tries.
4. The data leaves out that the new men are slower off the stick: 5 m after 1.43 s, the old man after 1.30. And in the new start the ball comes up right beside the face, sometimes through the edge of the head.
5. Not checked: claude.ai itself, a real pad, film instead of stills, and most of the published sources (I opened three).

Men: N2, N and L are the data's names. On the page H = N2, P = N, T = L (read from the page's code after the steering was written down and pushed).

## Steered without the key
`work/29-checker/blind.md`, `steer.js`, stills in `pictures/`. A copy of the published page, without RTCPeerConnection, seen from the side; written before I opened any script.

| letter | start | full speed, no ball | full speed, ball | stick let go |
|---|---|---|---|---|
| H | sprint | fast run (hanging upper arm, hand at the waist) | sprint-like | sits down into it, short |
| P | sprint, cannot be told from H | sprint, only just: the front hand comes up to the face, the legs are H's | sprint-like, arms pump behind the ball | longest, sinks deepest |
| T | jog | fast run | jog, the ball at his waist | runs out like a jogger |

This is one reading of stills by Claude, not by a person, and I had read the data first, so I knew what differences to expect.

## Rebuilt with my own code
All on the men cut out of `the-sprint-2.html` (`men.js`), from the places of joints and ball only.

**The start, no ball** (`start.js`, `start.txt`)

| | data | mine |
|---|---|---|
| speed at 0.25 / 0.5 / 1 / 1.5 / 2 s, N | 0.8 2.5 4.9 6.3 7.0 | 0.8 2.4 4.9 6.3 7.0 |
| the same, L | 2.4 3.7 5.1 6.1 6.7 | 2.3 3.7 5.0 6.1 6.7 |
| 5 and 10 m from 0.5 m on, N; L | 1.03, 1.77; 1.08, 1.86 | 1.04, 1.77; 1.08, 1.85 |
| step length 1 to 8, N | .93 .75 .98 1.18 1.44 1.65 1.85 2.06 | .93 .75 .98 1.18 1.44 1.65 1.86 2.07 |
| trunk at landing 1 to 8, N | 39 38 34 28 22 16 10 9 | 39 38 34 28 22 16 10 9 |
| **5 and 10 m from the stick, N; L** | **not given** | **1.43, 2.16; 1.30, 2.08** |

**The ball in a straight sprint, 9 s, both hands** (`ball.js`, `ball.txt`; the page's top with the ball, 6.65 m/s)

| | N in the data (at 7) | mine, N | L in the data (at 7) | mine, L |
|---|---|---|---|---|
| s from bounce to bounce | 0.83 | 0.78 to 0.81 | 0.63 | 0.62 to 0.63 |
| lands ahead m | 1.29 | 1.24 | 0.57 | 0.55 |
| let go ahead m, m/s | 0.78, 10.1 | 0.77, 9.4 to 9.7 | 0.56, 7.0 | 0.55, 6.7 |
| hand on it s | 0.19 | 0.17 | 0.26 | 0.26 |
| helped in flight | 0 of 8 | 0 of 26 | 0 of 10 | 0 of 32 |

In the air the ball follows gravity in every picture. The first bounce keeps 0.54 of the speed along the floor and 0.8 of the speed up. No ball was lost or carried from below in the straight sprint (`hands.js`). The push goes 22 degrees off "straight away from the palm" in the middle, under 65 in 95 of 100 pictures (`lean-ball.js`): a push with a good deal of grip in it, not a clean one.

## Table by table
**1, published numbers: holds up, with a warning.** I opened three through the same kind of page-reading tool. PMC5358026: all numbers agree. Nagahara (PMC4133722): agrees; it also says steps a second stay the same from step 4 on, while N's fall from about 4.3 to 3.3. Wild 2023: agrees (trunk is given as 50 degrees, so 40 from upright if it is measured from the floor, which the tool could not confirm). The others were not opened. Warning: the clocks differ. PMC5358026 starts 0.5 m before the light, as here; Wild starts it when the back foot lifts.

**2, the start: holds up, with two warnings.**
- *The light hides the slow beginning.* N spends his first 0.4 s putting a foot back and leaning. From the stick he is 0.13 s later than L at 5 m and 0.08 s later at 10 m. A player feels the stick, not the light. "95% of top sooner" (1.68 against 1.92 s) is true as well.
- *Where the foot lands* depends on what landing means. With the toe down and still I get 0.02 to 0.07 m ahead of his middle at steps 1 to 3, as the data does (0.03 to 0.09). But the foot is already within 5 cm of the floor, 0.3 to 0.4 m ahead, for 0.08 to 0.09 s before that, and is drawn back (`com.js`). A force plate or an eye may put the landing earlier.

**3, at 7 m/s: holds up.** Trunk 6 to 8, step 2.13 m, upper arm 36 before and 70 behind for N, 8 and 65 for L. N's elbow goes from 73 to 98 degrees (set: 78 and 98). The thigh comes up to 56 degrees in N and 58 to 63 in L: the new man's knees are not higher.

**4, the ball at speed: holds up.** One warning, on the sentence about two strides a bounce. Two strides at 7 m/s last 1.21 s. A ball that rises to 1.5 or 1.6 m gives that only if he lets it fall again to about 0.9 to 1.0 m before he takes it. Met near the top, as he does now, it gives about 0.85 s (worked out, not tried).

**5, turns and stops: the times hold up, the count of helped balls does not hold up.**
- Times (`hands.js`, 16 tries each): N 90 degrees 1.75 s, 180 degrees 2.09 s, let go 1.82 s and 7.3 m (data 1.62, 2.01, 1.90 and 7.2). L let go 1.43 s and 5.3 m (1.48, 5.4). So the new man needs about 2 m more to stop with the ball.
- His script run again gives the same 0 of 71. But every one of its tries stands 0.6 s and then runs the same run-up, so it looks at one dribble at ten places. The page's man, with a stand of 0.5 s, 80 tries each (`helped.js`, `helped.txt`), tries in which a ball was helped:

| | 90 one way | 90 the other way | 180 | let go |
|---|---|---|---|---|
| N | 41 of 80 | 3 | 48 | 15 |
| N2 | 16 | 16 | 20 | 1 |
| L | 5 | 13 | 16 | 5 |

- With stands of 0.5, 0.6, 0.7 and 0.8 s and a 180 (`runups.js`): N 6, 0, 1, 1 of 16; N2 1, 0, 1, 0; L 3, 2, 3, 4. His own way of starting the ball gives N 0 of 64. So N's rate goes from nothing to more than half by how the run-up falls out, and no single number is right. In these four run-ups L is helped more often than N (12 of 64 against 8), so this is not a mark against the new ball alone.
- The most a ball was steered: N 1.26 m, N2 1.09, L 0.23.

**6, a stick thrown about: holds up.** Run again: the same numbers for N and N2. With my own sticks, 120 s each: helped N 16 of 173, N2 17 of 172, L 17 of 175; lost N 2, N2 1, L 0. Lost balls are few for all, but the new ball does get lost: the data's own second set says so too.

**7, one part taken away: holds up as arithmetic, with a warning.** Run again, the same to the last digit. But centimetres between joints are not what an eye sees: the measure counts arms, trunk and legs by how many joints it has for each, and the data itself says the start and the lean could not be taken away whole. It cannot say alone which part matters most.

**8, the page: holds up as far as I went.** It opens without RTCPeerConnection, all three letters sprint with and without the ball (6.6 to 6.7 and 7.0 m/s), "Start at one end" and "Take the ball away" work, no errors. I did not try the pad, touch, or the buttons "This one" and "That was weird".

## What the data does not mention
- **The ball at his face.** In the first 2 s of a sprint with the ball, over 20 starts (`lean-ball.js`), the gap between ball and head for N and N2 is 0.08 m in the middle, under 0.15 m in 15 of 20, and at the least the ball is 0.03 m inside the head. L: never under 0.45 m. He is bent low while the ball rises to 1.2 to 1.4 m. It shows on the page (`pictures/start-with-ball.jpg`, H and P, pictures 10 to 13).
- **The time from the stick.** See table 2.

## Not checked
claude.ai and its store; a real pad; the page as film; Rapier and other players; man K; most of the published sources. Where the foot lands (`com.js`) was not measured for N2 and K.

## Against the conclusion
Written after the check above was pushed. The key agrees with what I read from the page's code, and my blind reading agrees with it: T is the old man and looked like a jogger.

**The data supports**
- K and L start upright, with long steps, a lot of air and the ball beside them. Their own numbers say so.
- The start is that of a player: lean, step length, floor time and air time sit beside the published numbers.
- At full speed without the ball only the arms tell H and P apart. I saw the same without the key.
- The wait for the ball, the 2 m more to stop, and the free ball on a straight run.
- Steps a second (3.3) are too slow for a sprinter. I would add the knees, which come no higher than L's.

**Supported with a warning**
- "As quick as the rugby backs (1.03 s)." Their clock starts when the back foot lifts, his at a light 0.5 m on. Counted their way he needs about 1.06 s (1.43 less the 0.37 s until his back foot leaves). Close enough, but not the same measurement.
- "For 2 strides the ball would have to rise to 1.5 to 1.6 m." Only if he takes it on its way down, at about 0.9 to 1.0 m.
- "Rises to chest or shoulder height." True at full speed. In the start he is bent low, and the ball comes up beside his face.
- The order ball, start, arms, slowing down. It fits my own look at the stills, but it is a judgement; the centimetres do not prove it.

**The data does not support**
- "The new man still wins over 5 and 10 m." Only from the light. From the stick he is 0.13 s behind the old man at 5 m and 0.08 s behind at 10 m.
- "P is also the cleaner one with the ball: 0 helped balls in the turns and stops." That is one run-up. Over other run-ups P had more helped balls than H (8 of 64 tries against 2; with a 0.5 s stand 107 of 320 against 53). This should not be a reason to take P.
- "Either alone changes less than both" (start and lean). No run took both away together, so there is no number for it.

**What to look at first if it goes on:** the ball at his face in the start, then the first 0.4 s after the stick, then helped balls in turns counted over several run-ups.
