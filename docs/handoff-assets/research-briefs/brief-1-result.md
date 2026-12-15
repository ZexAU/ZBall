ZBall Brief 1: Hand and ball positions during dribble moves
 
Real dribbles touch the ball at about 0.38 to 0.40 of player height and release it at about 0.30 to 0.33, at 1 to 1.7 bounces per second, with the ball in the air only about 0.25 s per bounce. In hand switches the receiving hand hangs low and reaches for the ball only about 70 ms before contact, palm on its upper outer side. Most numbers come from my own measurements of an open motion-capture dataset that tracks the ball and the hands together (BallPlay-M, 24 bounces), checked against a 250 Hz lab study of 40 players.
Strongest numbers: contact and release heights, which two independent ball-tracked sources agree on.
Weakest: the front crossover (one tracked example) and anything at a true sprint.
Missing: protect dribble and hesitation (no tracked source), and frame-measured video, which I couldn't do (YouTube blocked my browser).
Conventions: S is standing height. Hand positions are relative to the same-side shoulder, in metres, as forward, outward, up. Every row names its source; "measured" means I measured it from BallPlay-M clips.
Sources that track the hand and the ball together
One open dataset tracks hand and ball together at high frame rate: BallPlay-M, released with SkillMimic (Wang et al., CVPR 2025). Most of the numbers in this doc are my own measurements from its clips. Two lab studies give independent checks.
Source
 | What it captures
 | Ball tracked
 | Hands tracked
 | Rate
 | Players
 | Use here
 | 
BallPlay-M subset (SkillMimic repo, Apache 2.0)
 | Dribble clips: speed dribble, curving dribble, behind-the-back, between-the-legs (2 styles), between-the-legs into turn, spin
 | Yes, optical markers on the ball
 | Yes, body markers plus inertial gloves for fingers
 | Captured 120 fps; released subset 60 fps
 | Not published (one fixed skeleton, about 1.77 m tall)
 | Main source: 24 bounces measured
 | 
Hirata, Sawamura, Ae, Kobayashi, ISBS 2011
 | 10 m dribble as fast as possible
 | Yes, markers on body and ball
 | Yes, body markers
 | 250 Hz Vicon
 | 10 skilled, 30 unskilled men
 | Contact time, catch and release heights
 | 
Occlusion goggles crossover study, TU Dublin
 | Stationary crossover sequences
 | Not stated
 | Yes, 69 markers incl. 3rd metacarpal
 | Vicon, rate not stated
 | 15 elite Irish men
 | Hand heights in a crossover
 | 
Hang-Time HAR (arXiv 2305.13124)
 | Dribbling while standing, walking, running
 | No
 | One wrist sensor
 | Inertial
 | 3 experts, 3 novices
 | Dribbles per second
 | 
Parvinpour et al. 2026
 | Running while dribbling at self-paced speed
 | No
 | No
 | Gait sensors
 | 24 youth players
 | Steps per bounce
 | 
Liu and Hodgins 2018
 | Mocap dribbles, ball trajectory simulated, not captured
 | No
 | Yes
 | Mocap
 | Not stated
 | Dribble periods only (cross-check)
 | 
How I measured BallPlay-M:
I read the released clips directly (ball centre, 53 joint positions, and the dataset's own per-frame hand-ball contact label). I confirmed the 60 fps time base: the ball's free-fall acceleration between touches comes out at 9.2 to 9.6 m/s².
Contact start ("catch") and end ("release") come from the dataset's contact label. Palm centre is the mean of the wrist, index, middle and pinky base joints. While the ball is held, palm centre sits 0.15 to 0.18 m from the ball centre.
Heights are given as a fraction of standing height S. S = 1.77 m is my estimate from the skeleton template (head joint at 1.64 m plus the head sphere), not a published value. On this skeleton the knee is at 0.27 S, the hip joint at 0.53 S and the shoulder at about 0.80 S.
Hand positions are relative to the same-side shoulder, in body axes: forward, outward (away from the body midline) and up, in metres.
The between-the-legs clips use a lower body posture, so they are the most likely to reflect one performer's style.
What this source can't tell you: how many people performed the clips, their height, or their skill level. Treat every BallPlay-M number as one well-captured performer, not a population. The released subset has no plain front crossover; the closest is one front hand switch at the end of the between-the-legs-into-turn clip.
Crossover: the receiving hand
The receiving hand does not pre-position early. In every hand switch measured, it hangs almost straight down beside the hip while the ball is pushed and bounces, then moves about 0.1 m outward to meet the ball low on its rise. It is within 10 cm of the catch point only 50 to 83 ms before contact, and the palm lands on the upper outer side of the ball, never under it.
The front crossover itself has only one clean example in the data (BallPlay-M, the left-to-right switch at the end of the between-the-legs-into-turn clip). The pooled rows below add the other 11 hand switches (behind-the-back, between-the-legs and spin), which share the same receiving-hand pattern.
Receiving hand relative to its own shoulder (metres; forward, outward, up)
Event
 | Front crossover, n = 1
 | All hand switches, n = 12: mean (range)
 | Source
 | 
Push (other hand releases)
 | 0.11, 0.04, −0.51
 | −0.05, 0.04, −0.54 (fwd −0.16 to 0.14)
 | BallPlay-M, measured
 | 
Bounce
 | 0.15, 0.05, −0.51
 | −0.04, 0.07, −0.54 (out 0.00 to 0.15)
 | BallPlay-M, measured
 | 
Contact (catch)
 | 0.14, 0.11, −0.51
 | −0.02, 0.18, −0.51 (out 0.11 to 0.26)
 | BallPlay-M, measured
 | 
Top of the ball's rise, ball still in hand
 | not in clip
 | 0.10, 0.34, −0.32 (n = 8)
 | BallPlay-M, measured
 | 
An up value of −0.54 m is the whole arm hanging straight down on this skeleton (upper arm 0.25 m, forearm 0.24 m, wrist to palm centre about 0.05 m).
Distances and timing around the switch
Measure
 | Front crossover, n = 1
 | All hand switches, n = 12: mean (range)
 | Source
 | 
Receiving palm to ball centre at the push (m)
 | 0.67
 | 0.41 (0.29 to 0.67)
 | BallPlay-M, measured
 | 
Receiving palm to ball centre at the bounce (m)
 | 0.80
 | 0.47 (0.30 to 0.80)
 | BallPlay-M, measured
 | 
Receiving palm within 10 cm of its catch point, before contact (ms)
 | 83
 | 71 (50 to 83)
 | BallPlay-M, measured
 | 
Push to bounce (ms)
 | 100
 | 58 (17 to 117)
 | BallPlay-M, measured
 | 
Bounce to contact (ms)
 | 117
 | 111 (83 to 167)
 | BallPlay-M, measured
 | 
Bounce point: ahead of, and to the right of, the ankle midpoint (m)
 | 0.69 ahead, 0.28 left
 | Depends on the move; see next section
 | BallPlay-M, measured
 | 
Ball centre height at contact (fraction of standing height S)
 | 0.30 S
 | 0.24 S (0.16 to 0.36 S)
 | BallPlay-M, measured; S = 1.77 m estimated
 | 
Where the palm sits on the ball
I measured the angle of the line from palm centre to ball centre: −90° means the ball is straight below the palm (palm on top), 0° means beside it, and positive means the hand is under the ball.
Moment
 | Front crossover, n = 1
 | All hand switches, n = 12: mean (range)
 | Reading
 | 
Contact by receiving hand
 | −24°
 | −36° (−58° to −16°)
 | Palm on the upper outer side of the ball
 | 
Release by pushing hand
 | −41°
 | −49° (−68° to −29°)
 | Palm more on top, pushing down and across
 | 
No hand switch had the hand under the ball (no positive angle), so nothing here would be called a carry.
Independent check: hand heights in an elite stationary crossover
Measure
 | Value (mm, mean (SD))
 | n
 | Source
 | 
Peak height of the dominant hand's 3rd knuckle, before training
 | 1129 (82)
 | 5
 | Occlusion goggles study, TU Dublin
 | 
Same, after training
 | 1255 (84)
 | 5
 | Same
 | 
Peak height, non-dominant hand, before training
 | 1221 (93)
 | 5
 | Same
 | 
Lowest height of the dominant hand, before training
 | 827 (56)
 | 5
 | Same
 | 
That study did not report player height, frame rate, ball position or timing. If the players were about 1.90 m tall (my assumption, not stated), the hand travels between about 0.44 S and 0.60 to 0.66 S. That is higher than BallPlay-M's receiving hand at contact (shoulder at about 0.80 S minus 0.51 m, or about 0.51 S). The difference is expected: the Dublin numbers are the top of the hand's whole travel, BallPlay-M's are the moment of first contact.
Not measured anywhere I could find: the receiving hand's position at the ball's flight apex for a front crossover. In every measured switch the ball is caught on the way up, before any apex, so that event doesn't occur.
Between-the-legs, behind-the-back, spin and hesitation
The three moves with data differ mainly in where the ball bounces and how low it is caught. Between-the-legs is the fastest and lowest (catch at about 0.19 S, 0.67 s per bounce); behind-the-back bounces about 0.17 m behind the ankles; the spin transfer keeps a normal front dribble height while the body turns about 350°. No source I found measures a hesitation dribble.
Measure
 | Between-the-legs
 | Behind-the-back
 | Spin transfer
 | Source
 | 
Bounces measured
 | 7 (3 clips)
 | 3 (1 clip)
 | 1 (1 clip)
 | BallPlay-M, measured
 | 
Body speed (m/s)
 | 0.26 to 0.58 stationary; 1.68 in the turn clip
 | 0.12 to 0.24
 | 1.73
 | BallPlay-M, measured
 | 
Body turn during clip
 | under 50°
 | about 100°
 | 354°, peak 472°/s
 | BallPlay-M, measured
 | 
Bounce to bounce (s)
 | 0.67 (0.58 to 0.72)
 | 0.70 (0.67 to 0.75)
 | 0.85
 | BallPlay-M, measured
 | 
Push to bounce (ms)
 | 40 (17 to 50)
 | 61 (50 to 67)
 | 117
 | BallPlay-M, measured
 | 
Bounce to contact (ms)
 | 93 (83 to 117)
 | 144 (133 to 167)
 | 150
 | BallPlay-M, measured
 | 
Bounce point vs ankle midpoint (m): ahead; to the right
 | 0.10 ahead (0.05 to 0.18); 0.05 left
 | 0.17 behind (0.06 to 0.24); 0.07 right
 | 0.72 ahead; 0.11 left
 | BallPlay-M, measured
 | 
Feet apart at the bounce (m)
 | 0.90 to 1.03
 | 0.79 to 0.86
 | 0.33
 | BallPlay-M, measured
 | 
Ball centre at release (fraction of S)
 | 0.14 S (0.10 to 0.19)
 | 0.20 S (0.17 to 0.22)
 | 0.36 S
 | BallPlay-M, measured
 | 
Ball centre at contact (fraction of S)
 | 0.19 S (0.16 to 0.22)
 | 0.30 S (0.27 to 0.34)
 | 0.36 S
 | BallPlay-M, measured
 | 
Ball speed down at release (m/s)
 | 3.3 (2.4 to 4.5)
 | 4.0 (3.9 to 4.2)
 | 4.3
 | BallPlay-M, measured
 | 
Ball speed up just before contact (m/s)
 | 2.3 (1.9 to 3.3)
 | 2.5 (2.4 to 2.7)
 | 3.1
 | BallPlay-M, measured
 | 
Palm angle at contact (−90° = on top)
 | −36° (−58° to −16°)
 | −41° (−53° to −25°)
 | −34°
 | BallPlay-M, measured
 | 
Receiving palm within 10 cm of catch point before contact (ms)
 | 74 (50 to 83)
 | 67 (50 to 83)
 | 50
 | BallPlay-M, measured
 | 
Notes on each move:
Between-the-legs: the ball passes under the body with the feet about 1 m apart, bouncing roughly on the line between the ankles. Both hands work below hip height: the receiving hand waits slightly behind the shoulder line (forward −0.06 to −0.16 m) and hanging straight down. Liu and Hodgins 2018 include between-the-legs in their skill graph, but their ball path is simulated, so I use them only as a cross-check.
Behind-the-back: the pushing hand sends the ball down and across behind the body; the receiving hand catches it 0.15 to 0.26 m out from its own shoulder, hanging low. These clips are nearly stationary; I have no behind-the-back at speed.
Spin: the hand change happens near the end of the turn, with a normal-height front bounce 0.72 m ahead of the feet. One clip only; treat as an example, not a range.
Hesitation: not covered by any tracked source I found. The closest numbers are the same-hand dribble rows in the next sections. A hesitation in a game model is a same-hand dribble with the body speed dropped and the cycle stretched, which those rows let you bound.
Other things I couldn't find: a front crossover at speed with ball tracking (beyond the single example above), and any of these moves measured on more than one performer with the ball tracked.
Dribble timing
A dribble runs at about 1 to 1.7 bounces per second, and the ball spends most of each cycle in the hand. In the tracked data the ball is in the air for only about 0.2 to 0.25 s per bounce (push to floor about 0.08 s, floor to hand about 0.16 s); the rest of the cycle is the hand riding the ball up and pushing it back down. No source gives a measured bounce rate at a true sprint.
Bounce rate by situation
Situation
 | Bounce period (s)
 | Rate (bounces/s)
 | n
 | Source
 | Notes
 | 
Stationary, one hand
 | 0.75
 | 1.33
 | not stated
 | Liu and Hodgins 2018, Table 1
 | Rate is my 1/period
 | 
Stationary, paced by metronome
 | 0.70 (set)
 | 1.43
 | 12 skilled, 11 unskilled
 | Katsuhara et al. 2010
 | Tempo imposed, not chosen
 | 
Stationary hand-switch moves (between-the-legs, behind-the-back)
 | 0.58 to 0.75
 | 1.3 to 1.7
 | 8 cycles, 1 performer
 | BallPlay-M, measured
 |  | 
Mixed standing, walking, running (game-like practice)
 | about 0.9 to 1.0
 | 1.01 to 1.10
 | 3 experts, 3 novices
 | Hang-Time HAR, Table 8
 | Counted from one wrist; dribbles by the other hand may be missed
 | 
Jogging, self-paced (youth)
 | about 0.69 (derived)
 | about 1.46 (derived)
 | 24
 | Parvinpour et al. 2026
 | Measured 2.13 ± 0.3 steps per bounce (range 1.1 to 3) and 0.644 s per stride; period = 2.13 × 0.322 s, my derivation
 | 
Running dribble
 | 0.60
 | 1.67
 | not stated
 | Liu and Hodgins 2018, Table 1
 | Speed not stated
 | 
Moving dribble at 1.3 to 3.0 m/s (jog to run)
 | 0.90 to 1.10
 | 0.9 to 1.1
 | 4 complete cycles, 1 performer
 | BallPlay-M, measured
 | Body speed from pelvis
 | 
Sprint (as fast as possible over 10 m)
 | not reported
 | not reported
 | 10 skilled
 | Hirata et al. 2011
 | Only contact time and heights reported; see below
 | 
The two moving-dribble sources disagree: BallPlay-M's performer bounces about once per second at 1.3 to 3 m/s, while Liu and Hodgins' running clip and the youth step count imply about 1.5 to 1.7 per second. Both are plausible styles; they are shown side by side, not averaged.
Phases within one same-hand bounce while moving
Phase
 | Duration, mean (range)
 | n
 | Source
 | 
Push: release to floor
 | 83 ms (50 to 133)
 | 11
 | BallPlay-M, measured
 | 
Floor to first hand contact
 | 158 ms (83 to 250)
 | 11
 | BallPlay-M, measured
 | 
Hand contact (first touch to release), dataset contact label
 | 0.65 s (0.47 to 0.78)
 | 7
 | BallPlay-M, measured
 | 
Hand contact, skilled players dribbling as fast as possible
 | 0.39 ± 0.02 s
 | 10
 | Hirata et al. 2011
 | 
Hand contact, unskilled players, same task
 | 0.28 ± 0.07 s
 | 30
 | Hirata et al. 2011
 | 
Ball speed down at release
 | 5.1 m/s (4.4 to 7.8)
 | 11
 | BallPlay-M, measured
 | 
Ball speed up just before contact
 | 3.2 m/s (2.2 to 3.9)
 | 11
 | BallPlay-M, measured
 | 
The contact times disagree: about 0.65 s in BallPlay-M against 0.39 s in Hirata's sprinting players. Two likely reasons, both inferred: Hirata's task was a sprint, and BallPlay-M's contact label may count a few frames where the hand is a centimetre or two from the ball. The speeds hang together physically (my check): a ball released at 0.53 m going down at 5.1 m/s hits the floor at about 5.8 m/s; with a restitution of 0.81 (the value SkillMimic uses in its simulator) it leaves at 4.7 m/s and has slowed to about 3.4 m/s by 0.67 m, close to the 3.2 m/s measured at contact.
The skilled-versus-unskilled result matters for a model: skilled players keep the ball in the hand longer (0.39 vs 0.28 s, Hirata) and Katsuhara et al. report the same for stationary bouncing. Longer contact is how good handlers control where the ball goes.
Ball height at contact
In a normal or speed dribble the hand first touches the ball at about 0.38 to 0.40 of standing height and lets go at about 0.30 to 0.33. Two independent ball-tracked sources agree on this closely (BallPlay-M 0.38 and 0.30; Hirata 0.40 and 0.33 for skilled players). No tracked source measures a protect dribble; the lowest measured dribble, between-the-legs, is caught at about 0.19.
All BallPlay-M heights are the ball's centre; add 0.12 m (about 0.07 S) for the top of the ball. S = 1.77 m is my estimate of that skeleton's height. Hirata et al. give heights as a percentage without naming the base; I read it as percent of body height because the values line up with BallPlay-M, but that is my inference.
Dribble
 | First contact
 | Top of the ball's rise in the hand
 | Release
 | n
 | Source
 | 
Speed dribble, skilled, 10 m as fast as possible
 | 0.403 ± 0.029
 | not reported
 | 0.325 ± 0.022
 | 10
 | Hirata et al. 2011
 | 
Speed dribble, unskilled, same task
 | 0.560 ± 0.074
 | not reported
 | 0.423 ± 0.064
 | 30
 | Hirata et al. 2011
 | 
Moving dribble, 1.3 to 3.0 m/s
 | 0.38 (0.26 to 0.50)
 | 0.665 (0.57 to 0.71)
 | 0.30 (0.20 to 0.42)
 | 11 bounces (top: 7)
 | BallPlay-M, measured
 | 
Normal stationary dribble
 | 0.40
 | 0.53
 | 0.31
 | 1 bounce
 | BallPlay-M, measured
 | 
Spin transfer
 | 0.36
 | not in clip
 | 0.36
 | 1
 | BallPlay-M, measured
 | 
Behind-the-back
 | 0.30 (0.27 to 0.34)
 | 0.49 (0.46 to 0.53)
 | 0.20 (0.17 to 0.22)
 | 3
 | BallPlay-M, measured
 | 
Between-the-legs (nearest measured low dribble)
 | 0.19 (0.16 to 0.22)
 | 0.38 (0.32 to 0.52)
 | 0.14 (0.10 to 0.19)
 | 7
 | BallPlay-M, measured
 | 
Protect dribble
 | not measured
 | not measured
 | not measured
 | 0
 | No tracked source found
 | 
For scale on the BallPlay-M skeleton: knee 0.27 S, hip joint 0.53 S, shoulder about 0.80 S. So a normal dribble is first touched a little above the knee-to-hip midpoint, rides up to about hip-to-belly height, and leaves the hand just above the knee. Unskilled players touch and release higher (Hirata), which is a usable skill lever.
Release is lower than first contact on average in both sources and in 21 of the 24 BallPlay-M bounces: the hand meets the ball, rides it up, reverses, and follows it down before letting go. The 3 exceptions (release 0 to 0.03 m higher) are a front hand switch, the spin transfer and one fast moving bounce.
Video measurement: not done
I could not measure any video, so there are no frame-measured rows from 3 or more players in this doc. YouTube asked my browser to sign in to prove it wasn't a bot, and downloads from YouTube are blocked in my working environment, so I stopped there rather than sign in.
What that leaves open, and what video would add if you or someone on your side can step through clips frame by frame:
A front crossover from several players, at game speed. Three things are easy to read from a side-on clip with a known frame rate: frames from push to bounce to contact, ball height at contact relative to the player's height in pixels, and how far the receiving hand moves in the last frames before contact.
A protect dribble and a hesitation, which no tracked source covers.
Slow-motion highlight clips are a trap for timing: many are frame-interpolated or slowed by an unstated factor. Use only clips whose capture rate is stated (for example "shot at 240 fps") and whose playback rate you can confirm.
What this means for a game model
Drive the dribble from three things: release height and speed, a floor restitution, and a contact height. Timing then falls out of the physics, and skill mostly shows up as a lower touch, a lower release and a longer hand contact. Ranges marked "estimate" are my suggestions where no source measures the case.
Heights (S = player height)
Dribble
 | First contact
 | Release
 | Basis
 | 
Normal or speed, rating 99
 | 0.38 to 0.40 S
 | 0.30 to 0.33 S
 | BallPlay-M and Hirata skilled
 | 
Normal or speed, rating 25
 | 0.56 S
 | 0.42 S
 | Hirata unskilled
 | 
Behind-the-back
 | 0.30 S
 | 0.20 S
 | BallPlay-M
 | 
Between-the-legs
 | 0.19 S
 | 0.14 S
 | BallPlay-M
 | 
Protect
 | 0.20 to 0.28 S (estimate)
 | 0.14 to 0.20 S (estimate)
 | Bounded by between-the-legs and behind-the-back; not measured
 | 
Interpolate contact and release height linearly with the ball-handling rating between the rating-25 and rating-99 rows; the linear form is my suggestion.
Timing from the physics
Use release speed vᵣ downward 4 to 5 m/s for a normal dribble (up to about 7.8 m/s for a hard push), ball radius R = 0.12 m, g = 9.81 m/s² and restitution e ≈ 0.81 (SkillMimic's simulator value; it reproduces the measured contact speeds). Then:
Check against the data: with hᵣ = 0.53 m, vᵣ = 5.1 m/s and h_c = 0.67 m this gives t_down ≈ 75 ms and t_up ≈ 135 ms, against 83 and 158 ms measured (mean of the moving bounces).
Hand contact t_contact: 0.39 s for a skilled sprinting dribble, up to about 0.65 s at a jog (BallPlay-M); unskilled about 0.28 s. Let skill lengthen contact, since longer contact is how skilled players control the ball.
Resulting rate: stationary 1.3 to 1.5 bounces/s; moving 1.0 to 1.7 bounces/s, with about 2 steps per bounce (range 1 to 3). A between-the-legs or behind-the-back cycle is 0.58 to 0.75 s.
Sprint rate is not measured anywhere I found. Holding about 2 steps per bounce at sprint step rates is a reasonable placeholder (estimate).
Receiving hand in a crossover and other hand switches
Before the switch, keep the receiving hand relaxed near its hang pose: about 0.04 m out from the shoulder, arm nearly straight down.
Start the reach about 70 ms (50 to 83 ms) before predicted contact. Move the palm 0.10 to 0.18 m outward to meet the ball at the contact height above, while the ball is still rising at 2 to 3.4 m/s.
Put the palm on the upper outer side of the ball at contact: the palm-to-ball-centre line about 36° below horizontal (range 16° to 58°). At release the pushing palm is more on top (about 49° below horizontal).
Bounce points relative to the ankle midpoint: same-hand moving dribble 0.54 m ahead (0.2 to 0.9) and 0.36 m to the dribbling-hand side; between-the-legs 0.10 m ahead on the line between the feet, with the feet about 1 m apart; behind-the-back 0.17 m behind, near the midline; front crossover 0.69 m ahead and 0.28 m toward the pushing hand's side (n = 1).
What to treat as provisional
Everything for the front crossover rests on one tracked example, and every BallPlay-M number comes from one performer of unpublished height and level. The heights are the safest numbers here, since two independent ball-tracked sources agree on them.
Sources
Wang et al., SkillMimic: Learning Basketball Interaction Skills from Demonstrations (CVPR 2025), dataset description. BallPlay-M subset released in the SkillMimic code repository under Apache 2.0; project page.
Hirata, Sawamura, Ae and Kobayashi, Comparison of the hand-dribbling motion between skilled and unskilled subjects, ISBS 2011.
The Impact of Spatial Occlusion Goggles on the Basketball Crossover Dribble, TU Dublin.
Katsuhara, Fujii, Kametani and Oda, Spatiotemporal characteristics of rhythmic, stationary basketball bouncing in skilled and unskilled players, Perceptual and Motor Skills 2010 (abstract only).
Hang-Time HAR: basketball activity recognition with wrist-worn inertial sensors (arXiv 2305.13124).
Parvinpour, Shafizadeh, Maleki and Davids, Effects of task constraints and experience level on running in young basketball players, 2026.
Liu and Hodgins, Learning Basketball Dribbling Skills Using Trajectory Optimization and Deep Reinforcement Learning, SIGGRAPH 2018.
Checked and not usable for these numbers: Dribble accuracy and arm coordination by expertise and tempo (IJERPH 2023) (no tempo or height values), Hashizume, Ae and Takenaka, dribble with a cutting motion (ISBS) (values only in figures), and Liu, Lau and Tang 2023 (JGED) (ball not tracked).

