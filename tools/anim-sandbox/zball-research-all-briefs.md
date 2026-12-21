# ZBall research: all 11 briefs

Four ZBall game briefs and seven motion briefs, exported as Markdown on Dec 15, 2026 and joined into one file. Each brief is unchanged apart from its headings, which sit one level lower so they nest under it.

Note: Motion brief 1 (gait) had one embedded chart; the export keeps only its caption, and the data behind it is in that brief's tables.

## Contents

- **ZBall game briefs**
  - [ZBall Brief 1: Hand and ball positions during dribble moves](#zball-brief-1-hand-and-ball-positions-during-dribble-moves)
  - [ZBall Brief 2: What decides contested actions](#zball-brief-2-what-decides-contested-actions)
  - [ZBall Brief 3: Shooting and possession benchmarks](#zball-brief-3-shooting-and-possession-benchmarks)
  - [ZBall Brief 4: Athletic limits by height](#zball-brief-4-athletic-limits-by-height)
- **Motion briefs**
  - [Brief 1: Gait parameters as a function of speed](#brief-1-gait-parameters-as-a-function-of-speed)
  - [Brief 2: Starting, stopping, turning and cutting](#brief-2-starting-stopping-turning-and-cutting)
  - [Brief 3: Jumping and landing](#brief-3-jumping-and-landing)
  - [Brief 4: Athletic moves for a procedural skeleton (spin, juke, defensive slide, backflip)](#brief-4-athletic-moves-for-a-procedural-skeleton-spin-juke-defensive-slide-backflip)
  - [Brief 5: Standing still, posture and secondary motion](#brief-5-standing-still-posture-and-secondary-motion)
  - [Brief 6: Body proportions and joint limits](#brief-6-body-proportions-and-joint-limits)
  - [Brief 7: How games and robots make procedural motion look natural](#brief-7-how-games-and-robots-make-procedural-motion-look-natural)

# ZBall game briefs

## ZBall Brief 1: Hand and ball positions during dribble moves

Source doc: https://claude.ai/artifact/5JZ8G89zbNQLwp9AvRbzoC

Dec 15, 2026 @CJ

Real dribbles touch the ball at about 0.38 to 0.40 of player height and release it at about 0.30 to 0.33, at 1 to 1.7 bounces per second, with the ball in the air only about 0.25 s per bounce. In hand switches the receiving hand hangs low and reaches for the ball only about 70 ms before contact, palm on its upper outer side. Most numbers come from my own measurements of an open motion-capture dataset that tracks the ball and the hands together (BallPlay-M, 24 bounces), checked against a 250 Hz lab study of 40 players.

- **Strongest numbers:** contact and release heights, which two independent ball-tracked sources agree on.
- **Weakest:** the front crossover (one tracked example) and anything at a true sprint.
- **Missing:** protect dribble and hesitation (no tracked source), and frame-measured video, which I couldn't do (YouTube blocked my browser).
- **Conventions:** S is standing height. Hand positions are relative to the same-side shoulder, in metres, as forward, outward, up. Every row names its source; "measured" means I measured it from BallPlay-M clips.

### Sources that track the hand and the ball together

One open dataset tracks hand and ball together at high frame rate: BallPlay-M, released with [SkillMimic (Wang et al., CVPR 2025)](https://arxiv.org/html/2408.15270v2). Most of the numbers in this doc are my own measurements from its clips. Two lab studies give independent checks.

| Source | What it captures | Ball tracked | Hands tracked | Rate | Players | Use here |
| --- | --- | --- | --- | --- | --- | --- |
| [BallPlay-M subset (SkillMimic repo, Apache 2.0)](https://ingrid789.github.io/SkillMimic/) | Dribble clips: speed dribble, curving dribble, behind-the-back, between-the-legs (2 styles), between-the-legs into turn, spin | Yes, optical markers on the ball | Yes, body markers plus inertial gloves for fingers | Captured 120 fps; released subset 60 fps | Not published (one fixed skeleton, about 1.77 m tall) | Main source: 24 bounces measured |
| [Hirata, Sawamura, Ae, Kobayashi, ISBS 2011](https://ojs.ub.uni-konstanz.de/cpa/article/view/4779) | 10 m dribble as fast as possible | Yes, markers on body and ball | Yes, body markers | 250 Hz Vicon | 10 skilled, 30 unskilled men | Contact time, catch and release heights |
| [Occlusion goggles crossover study, TU Dublin](https://arrow.tudublin.ie/cgi/viewcontent.cgi?article=1107&context=tfschhmtart) | Stationary crossover sequences | Not stated | Yes, 69 markers incl. 3rd metacarpal | Vicon, rate not stated | 15 elite Irish men | Hand heights in a crossover |
| [Hang-Time HAR (arXiv 2305.13124)](https://arxiv.org/html/2305.13124) | Dribbling while standing, walking, running | No | One wrist sensor | Inertial | 3 experts, 3 novices | Dribbles per second |
| [Parvinpour et al. 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13724805) | Running while dribbling at self-paced speed | No | No | Gait sensors | 24 youth players | Steps per bounce |
| [Liu and Hodgins 2018](https://libliu.info/Basketball/Basketball.pdf) | Mocap dribbles, ball trajectory simulated, not captured | No | Yes | Mocap | Not stated | Dribble periods only (cross-check) |

How I measured BallPlay-M:

- I read the released clips directly (ball centre, 53 joint positions, and the dataset's own per-frame hand-ball contact label). I confirmed the 60 fps time base: the ball's free-fall acceleration between touches comes out at 9.2 to 9.6 m/s².
- Contact start ("catch") and end ("release") come from the dataset's contact label. Palm centre is the mean of the wrist, index, middle and pinky base joints. While the ball is held, palm centre sits 0.15 to 0.18 m from the ball centre.
- Heights are given as a fraction of standing height S. S = 1.77 m is my estimate from the skeleton template (head joint at 1.64 m plus the head sphere), not a published value. On this skeleton the knee is at 0.27 S, the hip joint at 0.53 S and the shoulder at about 0.80 S.
- Hand positions are relative to the same-side shoulder, in body axes: forward, outward (away from the body midline) and up, in metres.
- The between-the-legs clips use a lower body posture, so they are the most likely to reflect one performer's style.

What this source can't tell you: how many people performed the clips, their height, or their skill level. Treat every BallPlay-M number as one well-captured performer, not a population. The released subset has no plain front crossover; the closest is one front hand switch at the end of the between-the-legs-into-turn clip.

### Crossover: the receiving hand

The receiving hand does not pre-position early. In every hand switch measured, it hangs almost straight down beside the hip while the ball is pushed and bounces, then moves about 0.1 m outward to meet the ball low on its rise. It is within 10 cm of the catch point only 50 to 83 ms before contact, and the palm lands on the upper outer side of the ball, never under it.

The front crossover itself has only one clean example in the data (BallPlay-M, the left-to-right switch at the end of the between-the-legs-into-turn clip). The pooled rows below add the other 11 hand switches (behind-the-back, between-the-legs and spin), which share the same receiving-hand pattern.

#### Receiving hand relative to its own shoulder (metres; forward, outward, up)

| Event | Front crossover, n = 1 | All hand switches, n = 12: mean (range) | Source |
| --- | --- | --- | --- |
| Push (other hand releases) | 0.11, 0.04, −0.51 | −0.05, 0.04, −0.54 (fwd −0.16 to 0.14) | BallPlay-M, measured |
| Bounce | 0.15, 0.05, −0.51 | −0.04, 0.07, −0.54 (out 0.00 to 0.15) | BallPlay-M, measured |
| Contact (catch) | 0.14, 0.11, −0.51 | −0.02, 0.18, −0.51 (out 0.11 to 0.26) | BallPlay-M, measured |
| Top of the ball's rise, ball still in hand | not in clip | 0.10, 0.34, −0.32 (n = 8) | BallPlay-M, measured |

An up value of −0.54 m is the whole arm hanging straight down on this skeleton (upper arm 0.25 m, forearm 0.24 m, wrist to palm centre about 0.05 m).

#### Distances and timing around the switch

| Measure | Front crossover, n = 1 | All hand switches, n = 12: mean (range) | Source |
| --- | --- | --- | --- |
| Receiving palm to ball centre at the push (m) | 0.67 | 0.41 (0.29 to 0.67) | BallPlay-M, measured |
| Receiving palm to ball centre at the bounce (m) | 0.80 | 0.47 (0.30 to 0.80) | BallPlay-M, measured |
| Receiving palm within 10 cm of its catch point, before contact (ms) | 83 | 71 (50 to 83) | BallPlay-M, measured |
| Push to bounce (ms) | 100 | 58 (17 to 117) | BallPlay-M, measured |
| Bounce to contact (ms) | 117 | 111 (83 to 167) | BallPlay-M, measured |
| Bounce point: ahead of, and to the right of, the ankle midpoint (m) | 0.69 ahead, 0.28 left | Depends on the move; see next section | BallPlay-M, measured |
| Ball centre height at contact (fraction of standing height S) | 0.30 S | 0.24 S (0.16 to 0.36 S) | BallPlay-M, measured; S = 1.77 m estimated |

#### Where the palm sits on the ball

I measured the angle of the line from palm centre to ball centre: −90° means the ball is straight below the palm (palm on top), 0° means beside it, and positive means the hand is under the ball.

| Moment | Front crossover, n = 1 | All hand switches, n = 12: mean (range) | Reading |
| --- | --- | --- | --- |
| Contact by receiving hand | −24° | −36° (−58° to −16°) | Palm on the upper outer side of the ball |
| Release by pushing hand | −41° | −49° (−68° to −29°) | Palm more on top, pushing down and across |

No hand switch had the hand under the ball (no positive angle), so nothing here would be called a carry.

#### Independent check: hand heights in an elite stationary crossover

| Measure | Value (mm, mean (SD)) | n | Source |
| --- | --- | --- | --- |
| Peak height of the dominant hand's 3rd knuckle, before training | 1129 (82) | 5 | [Occlusion goggles study, TU Dublin](https://arrow.tudublin.ie/cgi/viewcontent.cgi?article=1107&context=tfschhmtart) |
| Same, after training | 1255 (84) | 5 | Same |
| Peak height, non-dominant hand, before training | 1221 (93) | 5 | Same |
| Lowest height of the dominant hand, before training | 827 (56) | 5 | Same |

That study did not report player height, frame rate, ball position or timing. If the players were about 1.90 m tall (my assumption, not stated), the hand travels between about 0.44 S and 0.60 to 0.66 S. That is higher than BallPlay-M's receiving hand at contact (shoulder at about 0.80 S minus 0.51 m, or about 0.51 S). The difference is expected: the Dublin numbers are the top of the hand's whole travel, BallPlay-M's are the moment of first contact.

Not measured anywhere I could find: the receiving hand's position at the ball's flight apex for a front crossover. In every measured switch the ball is caught on the way up, before any apex, so that event doesn't occur.

### Between-the-legs, behind-the-back, spin and hesitation

The three moves with data differ mainly in where the ball bounces and how low it is caught. Between-the-legs is the fastest and lowest (catch at about 0.19 S, 0.67 s per bounce); behind-the-back bounces about 0.17 m behind the ankles; the spin transfer keeps a normal front dribble height while the body turns about 350°. No source I found measures a hesitation dribble.

| Measure | Between-the-legs | Behind-the-back | Spin transfer | Source |
| --- | --- | --- | --- | --- |
| Bounces measured | 7 (3 clips) | 3 (1 clip) | 1 (1 clip) | BallPlay-M, measured |
| Body speed (m/s) | 0.26 to 0.58 stationary; 1.68 in the turn clip | 0.12 to 0.24 | 1.73 | BallPlay-M, measured |
| Body turn during clip | under 50° | about 100° | 354°, peak 472°/s | BallPlay-M, measured |
| Bounce to bounce (s) | 0.67 (0.58 to 0.72) | 0.70 (0.67 to 0.75) | 0.85 | BallPlay-M, measured |
| Push to bounce (ms) | 40 (17 to 50) | 61 (50 to 67) | 117 | BallPlay-M, measured |
| Bounce to contact (ms) | 93 (83 to 117) | 144 (133 to 167) | 150 | BallPlay-M, measured |
| Bounce point vs ankle midpoint (m): ahead; to the right | 0.10 ahead (0.05 to 0.18); 0.05 left | 0.17 behind (0.06 to 0.24); 0.07 right | 0.72 ahead; 0.11 left | BallPlay-M, measured |
| Feet apart at the bounce (m) | 0.90 to 1.03 | 0.79 to 0.86 | 0.33 | BallPlay-M, measured |
| Ball centre at release (fraction of S) | 0.14 S (0.10 to 0.19) | 0.20 S (0.17 to 0.22) | 0.36 S | BallPlay-M, measured |
| Ball centre at contact (fraction of S) | 0.19 S (0.16 to 0.22) | 0.30 S (0.27 to 0.34) | 0.36 S | BallPlay-M, measured |
| Ball speed down at release (m/s) | 3.3 (2.4 to 4.5) | 4.0 (3.9 to 4.2) | 4.3 | BallPlay-M, measured |
| Ball speed up just before contact (m/s) | 2.3 (1.9 to 3.3) | 2.5 (2.4 to 2.7) | 3.1 | BallPlay-M, measured |
| Palm angle at contact (−90° = on top) | −36° (−58° to −16°) | −41° (−53° to −25°) | −34° | BallPlay-M, measured |
| Receiving palm within 10 cm of catch point before contact (ms) | 74 (50 to 83) | 67 (50 to 83) | 50 | BallPlay-M, measured |

Notes on each move:

- **Between-the-legs:** the ball passes under the body with the feet about 1 m apart, bouncing roughly on the line between the ankles. Both hands work below hip height: the receiving hand waits slightly behind the shoulder line (forward −0.06 to −0.16 m) and hanging straight down. Liu and Hodgins 2018 include between-the-legs in their skill graph, but their ball path is simulated, so I use them only as a cross-check.
- **Behind-the-back:** the pushing hand sends the ball down and across behind the body; the receiving hand catches it 0.15 to 0.26 m out from its own shoulder, hanging low. These clips are nearly stationary; I have no behind-the-back at speed.
- **Spin:** the hand change happens near the end of the turn, with a normal-height front bounce 0.72 m ahead of the feet. One clip only; treat as an example, not a range.
- **Hesitation:** not covered by any tracked source I found. The closest numbers are the same-hand dribble rows in the next sections. A hesitation in a game model is a same-hand dribble with the body speed dropped and the cycle stretched, which those rows let you bound.

Other things I couldn't find: a front crossover at speed with ball tracking (beyond the single example above), and any of these moves measured on more than one performer with the ball tracked.

### Dribble timing

A dribble runs at about 1 to 1.7 bounces per second, and the ball spends most of each cycle in the hand. In the tracked data the ball is in the air for only about 0.2 to 0.25 s per bounce (push to floor about 0.08 s, floor to hand about 0.16 s); the rest of the cycle is the hand riding the ball up and pushing it back down. No source gives a measured bounce rate at a true sprint.

#### Bounce rate by situation

| Situation | Bounce period (s) | Rate (bounces/s) | n | Source | Notes |
| --- | --- | --- | --- | --- | --- |
| Stationary, one hand | 0.75 | 1.33 | not stated | [Liu and Hodgins 2018](https://libliu.info/Basketball/Basketball.pdf), Table 1 | Rate is my 1/period |
| Stationary, paced by metronome | 0.70 (set) | 1.43 | 12 skilled, 11 unskilled | [Katsuhara et al. 2010](https://journals.sagepub.com/doi/10.2466/pms.110.2.469-478) | Tempo imposed, not chosen |
| Stationary hand-switch moves (between-the-legs, behind-the-back) | 0.58 to 0.75 | 1.3 to 1.7 | 8 cycles, 1 performer | BallPlay-M, measured |  |
| Mixed standing, walking, running (game-like practice) | about 0.9 to 1.0 | 1.01 to 1.10 | 3 experts, 3 novices | [Hang-Time HAR](https://arxiv.org/html/2305.13124), Table 8 | Counted from one wrist; dribbles by the other hand may be missed |
| Jogging, self-paced (youth) | about 0.69 (derived) | about 1.46 (derived) | 24 | [Parvinpour et al. 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13724805) | Measured 2.13 ± 0.3 steps per bounce (range 1.1 to 3) and 0.644 s per stride; period = 2.13 × 0.322 s, my derivation |
| Running dribble | 0.60 | 1.67 | not stated | Liu and Hodgins 2018, Table 1 | Speed not stated |
| Moving dribble at 1.3 to 3.0 m/s (jog to run) | 0.90 to 1.10 | 0.9 to 1.1 | 4 complete cycles, 1 performer | BallPlay-M, measured | Body speed from pelvis |
| Sprint (as fast as possible over 10 m) | not reported | not reported | 10 skilled | [Hirata et al. 2011](https://ojs.ub.uni-konstanz.de/cpa/article/view/4779) | Only contact time and heights reported; see below |

The two moving-dribble sources disagree: BallPlay-M's performer bounces about once per second at 1.3 to 3 m/s, while Liu and Hodgins' running clip and the youth step count imply about 1.5 to 1.7 per second. Both are plausible styles; they are shown side by side, not averaged.

#### Phases within one same-hand bounce while moving

| Phase | Duration, mean (range) | n | Source |
| --- | --- | --- | --- |
| Push: release to floor | 83 ms (50 to 133) | 11 | BallPlay-M, measured |
| Floor to first hand contact | 158 ms (83 to 250) | 11 | BallPlay-M, measured |
| Hand contact (first touch to release), dataset contact label | 0.65 s (0.47 to 0.78) | 7 | BallPlay-M, measured |
| Hand contact, skilled players dribbling as fast as possible | 0.39 ± 0.02 s | 10 | Hirata et al. 2011 |
| Hand contact, unskilled players, same task | 0.28 ± 0.07 s | 30 | Hirata et al. 2011 |
| Ball speed down at release | 5.1 m/s (4.4 to 7.8) | 11 | BallPlay-M, measured |
| Ball speed up just before contact | 3.2 m/s (2.2 to 3.9) | 11 | BallPlay-M, measured |

The contact times disagree: about 0.65 s in BallPlay-M against 0.39 s in Hirata's sprinting players. Two likely reasons, both inferred: Hirata's task was a sprint, and BallPlay-M's contact label may count a few frames where the hand is a centimetre or two from the ball. The speeds hang together physically (my check): a ball released at 0.53 m going down at 5.1 m/s hits the floor at about 5.8 m/s; with a restitution of 0.81 (the value SkillMimic uses in its simulator) it leaves at 4.7 m/s and has slowed to about 3.4 m/s by 0.67 m, close to the 3.2 m/s measured at contact.

The skilled-versus-unskilled result matters for a model: skilled players keep the ball in the hand longer (0.39 vs 0.28 s, Hirata) and Katsuhara et al. report the same for stationary bouncing. Longer contact is how good handlers control where the ball goes.

### Ball height at contact

In a normal or speed dribble the hand first touches the ball at about 0.38 to 0.40 of standing height and lets go at about 0.30 to 0.33. Two independent ball-tracked sources agree on this closely (BallPlay-M 0.38 and 0.30; Hirata 0.40 and 0.33 for skilled players). No tracked source measures a protect dribble; the lowest measured dribble, between-the-legs, is caught at about 0.19.

All BallPlay-M heights are the ball's centre; add 0.12 m (about 0.07 S) for the top of the ball. S = 1.77 m is my estimate of that skeleton's height. Hirata et al. give heights as a percentage without naming the base; I read it as percent of body height because the values line up with BallPlay-M, but that is my inference.

| Dribble | First contact | Top of the ball's rise in the hand | Release | n | Source |
| --- | --- | --- | --- | --- | --- |
| Speed dribble, skilled, 10 m as fast as possible | 0.403 ± 0.029 | not reported | 0.325 ± 0.022 | 10 | [Hirata et al. 2011](https://ojs.ub.uni-konstanz.de/cpa/article/view/4779) |
| Speed dribble, unskilled, same task | 0.560 ± 0.074 | not reported | 0.423 ± 0.064 | 30 | Hirata et al. 2011 |
| Moving dribble, 1.3 to 3.0 m/s | 0.38 (0.26 to 0.50) | 0.665 (0.57 to 0.71) | 0.30 (0.20 to 0.42) | 11 bounces (top: 7) | BallPlay-M, measured |
| Normal stationary dribble | 0.40 | 0.53 | 0.31 | 1 bounce | BallPlay-M, measured |
| Spin transfer | 0.36 | not in clip | 0.36 | 1 | BallPlay-M, measured |
| Behind-the-back | 0.30 (0.27 to 0.34) | 0.49 (0.46 to 0.53) | 0.20 (0.17 to 0.22) | 3 | BallPlay-M, measured |
| Between-the-legs (nearest measured low dribble) | 0.19 (0.16 to 0.22) | 0.38 (0.32 to 0.52) | 0.14 (0.10 to 0.19) | 7 | BallPlay-M, measured |
| Protect dribble | not measured | not measured | not measured | 0 | No tracked source found |

For scale on the BallPlay-M skeleton: knee 0.27 S, hip joint 0.53 S, shoulder about 0.80 S. So a normal dribble is first touched a little above the knee-to-hip midpoint, rides up to about hip-to-belly height, and leaves the hand just above the knee. Unskilled players touch and release higher (Hirata), which is a usable skill lever.

Release is lower than first contact on average in both sources and in 21 of the 24 BallPlay-M bounces: the hand meets the ball, rides it up, reverses, and follows it down before letting go. The 3 exceptions (release 0 to 0.03 m higher) are a front hand switch, the spin transfer and one fast moving bounce.

### Video measurement: not done

I could not measure any video, so there are no frame-measured rows from 3 or more players in this doc. YouTube asked my browser to sign in to prove it wasn't a bot, and downloads from YouTube are blocked in my working environment, so I stopped there rather than sign in.

What that leaves open, and what video would add if you or someone on your side can step through clips frame by frame:

- A front crossover from several players, at game speed. Three things are easy to read from a side-on clip with a known frame rate: frames from push to bounce to contact, ball height at contact relative to the player's height in pixels, and how far the receiving hand moves in the last frames before contact.
- A protect dribble and a hesitation, which no tracked source covers.
- Slow-motion highlight clips are a trap for timing: many are frame-interpolated or slowed by an unstated factor. Use only clips whose capture rate is stated (for example "shot at 240 fps") and whose playback rate you can confirm.

### What this means for a game model

Drive the dribble from three things: release height and speed, a floor restitution, and a contact height. Timing then falls out of the physics, and skill mostly shows up as a lower touch, a lower release and a longer hand contact. Ranges marked "estimate" are my suggestions where no source measures the case.

#### Heights (S = player height)

| Dribble | First contact | Release | Basis |
| --- | --- | --- | --- |
| Normal or speed, rating 99 | 0.38 to 0.40 S | 0.30 to 0.33 S | BallPlay-M and Hirata skilled |
| Normal or speed, rating 25 | 0.56 S | 0.42 S | Hirata unskilled |
| Behind-the-back | 0.30 S | 0.20 S | BallPlay-M |
| Between-the-legs | 0.19 S | 0.14 S | BallPlay-M |
| Protect | 0.20 to 0.28 S (estimate) | 0.14 to 0.20 S (estimate) | Bounded by between-the-legs and behind-the-back; not measured |

Interpolate contact and release height linearly with the ball-handling rating between the rating-25 and rating-99 rows; the linear form is my suggestion.

#### Timing from the physics

Use release speed vᵣ downward 4 to 5 m/s for a normal dribble (up to about 7.8 m/s for a hard push), ball radius R = 0.12 m, g = 9.81 m/s² and restitution e ≈ 0.81 (SkillMimic's simulator value; it reproduces the measured contact speeds). Then:

```latex
t_{down} = \frac{-v_r + \sqrt{v_r^2 + 2g\,(h_r - R)}}{g}, \qquad v_{up} = e\,\sqrt{v_r^2 + 2g\,(h_r - R)}
```

```latex
t_{up} = \frac{v_{up} - \sqrt{v_{up}^2 - 2g\,(h_c - R)}}{g}, \qquad T_{cycle} = t_{down} + t_{up} + t_{contact}
```

- Check against the data: with hᵣ = 0.53 m, vᵣ = 5.1 m/s and h\_c = 0.67 m this gives t\_down ≈ 75 ms and t\_up ≈ 135 ms, against 83 and 158 ms measured (mean of the moving bounces).
- Hand contact t\_contact: 0.39 s for a skilled sprinting dribble, up to about 0.65 s at a jog (BallPlay-M); unskilled about 0.28 s. Let skill lengthen contact, since longer contact is how skilled players control the ball.
- Resulting rate: stationary 1.3 to 1.5 bounces/s; moving 1.0 to 1.7 bounces/s, with about 2 steps per bounce (range 1 to 3). A between-the-legs or behind-the-back cycle is 0.58 to 0.75 s.
- Sprint rate is not measured anywhere I found. Holding about 2 steps per bounce at sprint step rates is a reasonable placeholder (estimate).

#### Receiving hand in a crossover and other hand switches

- Before the switch, keep the receiving hand relaxed near its hang pose: about 0.04 m out from the shoulder, arm nearly straight down.
- Start the reach about 70 ms (50 to 83 ms) before predicted contact. Move the palm 0.10 to 0.18 m outward to meet the ball at the contact height above, while the ball is still rising at 2 to 3.4 m/s.
- Put the palm on the upper outer side of the ball at contact: the palm-to-ball-centre line about 36° below horizontal (range 16° to 58°). At release the pushing palm is more on top (about 49° below horizontal).
- Bounce points relative to the ankle midpoint: same-hand moving dribble 0.54 m ahead (0.2 to 0.9) and 0.36 m to the dribbling-hand side; between-the-legs 0.10 m ahead on the line between the feet, with the feet about 1 m apart; behind-the-back 0.17 m behind, near the midline; front crossover 0.69 m ahead and 0.28 m toward the pushing hand's side (n = 1).

#### What to treat as provisional

Everything for the front crossover rests on one tracked example, and every BallPlay-M number comes from one performer of unpublished height and level. The heights are the safest numbers here, since two independent ball-tracked sources agree on them.

### Sources

- [Wang et al., SkillMimic: Learning Basketball Interaction Skills from Demonstrations (CVPR 2025), dataset description](https://arxiv.org/html/2408.15270v2). BallPlay-M subset released in the SkillMimic code repository under Apache 2.0; [project page](https://ingrid789.github.io/SkillMimic/).
- [Hirata, Sawamura, Ae and Kobayashi, Comparison of the hand-dribbling motion between skilled and unskilled subjects, ISBS 2011](https://ojs.ub.uni-konstanz.de/cpa/article/view/4779).
- [The Impact of Spatial Occlusion Goggles on the Basketball Crossover Dribble, TU Dublin](https://arrow.tudublin.ie/cgi/viewcontent.cgi?article=1107&context=tfschhmtart).
- [Katsuhara, Fujii, Kametani and Oda, Spatiotemporal characteristics of rhythmic, stationary basketball bouncing in skilled and unskilled players, Perceptual and Motor Skills 2010](https://journals.sagepub.com/doi/10.2466/pms.110.2.469-478) (abstract only).
- [Hang-Time HAR: basketball activity recognition with wrist-worn inertial sensors (arXiv 2305.13124)](https://arxiv.org/html/2305.13124).
- [Parvinpour, Shafizadeh, Maleki and Davids, Effects of task constraints and experience level on running in young basketball players, 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13724805).
- [Liu and Hodgins, Learning Basketball Dribbling Skills Using Trajectory Optimization and Deep Reinforcement Learning, SIGGRAPH 2018](https://libliu.info/Basketball/Basketball.pdf).
- Checked and not usable for these numbers: [Dribble accuracy and arm coordination by expertise and tempo (IJERPH 2023)](https://www.mdpi.com/1660-4601/20/10/5788) (no tempo or height values), [Hashizume, Ae and Takenaka, dribble with a cutting motion (ISBS)](https://ojs.ub.uni-konstanz.de/cpa/article/download/6030/5511) (values only in figures), and [Liu, Lau and Tang 2023 (JGED)](https://jged.uns.ac.rs/index.php/jged/article/download/429/1255/1170) (ball not tracked).

---

## ZBall Brief 2: What decides contested actions

Source doc: https://claude.ai/artifact/V5sRJtyuGPER2pUzZDTr9R

Dec 15, 2026

Research for ZBall on steals, blocks and contests, post-ups and box-outs, first step against lateral slide, and which moves beat which. Every row names its source by author, year and publication or site, so it can be looked up.

**How to read the tags**

- **Measured:** a number from a study or tracking data.
- **Rule:** a hard condition from the NBA rulebook or FIBA Official Basketball Rules 2024 (NFHS where clearer).
- **Coaching:** coaching consensus, qualitative.
- **Derived:** my own arithmetic on sourced numbers; the method is given.
- **Inferred:** my judgment, not in any source.

**What could not be reached:** NBA.com stats tables (box outs, hustle, drives, closest-defender dashboards) load by script and could not be read, and the stats API was not available from here. Where those numbers appear, they are quoted from papers or articles that cite them, with the season.

---

### 1. Steals on the dribble

#### 1.1 Per-attempt steal and foul rates: no public data

Nobody publishes reach-in attempts. The NCAA counts only successful steals; NBA play-by-play has no reach-in foul type; Synergy and Second Spectrum per-attempt data is not public. An analytics piece on the payoff of gambling for steals (Nylon Calculus, 2015) lists steal success per attempt as unknown. So per-attempt success and foul rates have to be calibrated from the proxies below.

#### 1.2 League proxies

| Metric | Value | Sample | Source |
| --- | --- | --- | --- |
| Steals per team-game | 7.3 to 8.4 (2020-21 to 2025-26); 8.2 in 2024-25, 8.4 in 2025-26 | Full NBA seasons | Basketball-Reference league averages |
| Steals per 100 possessions | about 8.3 (2024-25), 8.45 (2025-26) | Steals ÷ pace × 100 | Derived from Basketball-Reference |
| Share of turnovers that are steals | about 57 to 58% | 8.2/14.3 and 8.4/14.5 per game | Derived from Basketball-Reference |
| Steals as share of possessions | 8.0% (18,950 steals / 236,547 possessions) | 2016-17 season | Squared2020 (2017) |
| On-ball ("lost ball") vs off-ball (pass) steals | 35% on-ball (6,586), 64% off-ball (12,154) | 18,950 steals, 2016-17 | Squared2020 (2017) |
| On-ball steals per 100 possessions | about 2.8 | 6,586 / 236,547 | Derived |
| Dribbles per possession | about 9.6 | SportVU, 2013-14 and 2014-15 | Nylon Calculus (2015) |
| On-ball steals per dribble | about 0.3% (1 per \~345 dribbles) | Mixes 2016-17 steals with 2013-15 dribbles; "lost ball" also includes drive and post strips | Derived, order of magnitude only |
| Steals that become transition | 67.4%, at 138.2 points per 100 plays | League average, season not labelled | Cleaning the Glass |
| Personal fouls per team-game | 18.6 (2024-25), 19.9 (2025-26) | Full seasons | Basketball-Reference |

#### 1.3 Deflections to steals (NBA hustle stats)

| Case | Deflections | Steals | Steals per deflection (derived) | Source |
| --- | --- | --- | --- | --- |
| Average player, early 2016-17 (≥200 min) | \~2.5 per 40 min | \~1.3 per 40 min | \~0.52 (R² 0.61 between the two) | Nylon Calculus (2016) |
| OKC 2024-25, league leader | 1,722 (21/game) | 847 | \~0.49 | Sports Illustrated; NBA.com stat leaders |
| Hornets 2022-23 (13 games) | 17.9/game | 7.4/game | \~0.41 | NBA.com Hornets |
| Dejounte Murray 2021-22 | 4.1/game | 2.1/game | \~0.51 | NBA.com |
| Dyson Daniels 2024-25 (to 24 Feb) | 316 (record) | 156 | \~0.49 | Last Word on Sports (2025) |
| Alex Caruso 2023-24 | 3.7/game | 1.7/game | \~0.46 | Wharton paper (2025) |

Team deflections range about 13 to 21 per game (NBA.com, 2020-21 and 2021-22).

#### 1.4 What predicts steals: quickness, not raw length

| Finding | Value | Sample | Source |
| --- | --- | --- | --- |
| Wingspan vs rookie steals | r = 0.01 (frontcourt), −0.04 (backcourt) | 243 / 418 draftees, combines 1999-2018 | García-Rubio et al. 2020, IJERPH |
| Running vertical vs steals | r = 0.07 | same | García-Rubio et al. 2020 |
| Lane agility time vs STL% | r = −0.589 (faster players steal more) | 2013 combine class; n not stated, likely small | Huyvaert, Teramoto, Rieger & Cross |
| Wingspan vs STL/100 | r = −0.18 all; 0.005 guards; 0.14 wings; −0.02 centres | 339 players ≥500 min, 2024-25 | Derived from SCORE Network wingspan dataset |
| Wingspan minus height vs STL/100 | r = 0.12 all; 0.35 wings (+0.089 STL/100 per inch) | same | Derived, same dataset |
| Mean STL/100 by wingspan | <80 in 1.73; 80-83 1.75; 83-86 1.67; 86-89 1.53; ≥89 1.39 | same | Derived, same dataset |
| STL% record-level seasons | Daniels 4.17 (2024-25), Thybulle 3.40 (2021-22) | Season leaders | Basketball-Reference |

#### 1.5 Hand speed and reaction (no steal-specific measurement exists)

| Metric | Value | Sample | Source |
| --- | --- | --- | --- |
| Hand response to a light | 279-287 ms ± 57-68 (agility-sport athletes incl. basketball); 294-310 ms (others) | 37 vs 10 national-level athletes | Pojskic et al. 2019 |
| Step plus hand response | 453-474 ms | same | Pojskic et al. 2019 |
| Choice reaction (complex) | 649-700 ms vs 819-867 ms for non-agility athletes | same | Pojskic et al. 2019 |
| Fastest arm strike (boxing jab, proxy upper bound) | 7.16 ± 0.48 m/s elite; 6.32 ± 0.42 m/s junior | 16 boxers | Boxing jab kinematics study (PMC) |
| Hand-on-ball time per dribble | 0.39 ± 0.02 s skilled; 0.28 ± 0.07 s unskilled | 10 vs 30 | ISBS proceedings, dribble study |
| Catch / release height in dribble | 40.3% / 32.5% skilled vs 56.0% / 42.3% unskilled (paper doesn't say % of what; likely body height) | same | same |

**Not found anywhere:** steal risk by ball side (near vs far, body between), dribble height or protect stance.

#### 1.6 Rules that decide a reach-in

- **Rule:** contact on the dribbler's hand while that hand is on the ball is legal (NBA Rule 12B I(5)). So a reach-in that hits only ball, or hand-on-ball, is clean.
- **Rule:** hand, forearm or body checks on a ball handler are fouls (NBA 12B I(2)); FIBA 33.11 makes it a foul to keep a hand on, jab, hook or push.
- **Rule:** contact from behind is a foul even when going for the ball (FIBA 33.13). A beaten defender reaching back at a crossover fouls.

---

### 2. Shot blocks and contests

#### 2.1 Release height and release time

| Shot | Release height | Time | Other | Sample | Source |
| --- | --- | --- | --- | --- | --- |
| Jump shot at 2.8 / 4.6 / 6.4 m | 2.46 / 2.38 / 2.33 m (about 134 / 129 / 127% of height, derived; players 1.84 m) | Movement start to release 0.675 / 0.641 / 0.573 s | Angle 78.9 / 65.6 / 69.3°; ball speed 4.39 / 5.75 / 6.89 m/s; long shots released on the way up, close shots at or after peak | 10 expert males | Okazaki & Rodacki 2012 |
| Jump shot, 2PT / 3PT | 1.37-1.39 × body height (2PT); 1.47 × (accurate 3PT) vs 1.35 × (less accurate) | — | Release angle 44-54° | 29 college-age males, 1,740 shots | Cabarkapa et al. 2021 |
| Free throw | 1.12 × vs 1.17 × height (more accurate) | — | Angle \~51-52° | 34 males | Frontiers in Sports and Active Living 2023 |
| Catch to release, \~5 m | — | 896 ms open → 817 ms contested; jump 249 → 277 ms | Accuracy 52.2 → 51.3% (not significant) | 13 youth females, 624 shots | van Maarseveen & Oudejans 2018 |
| Catch to release, NBA | — | Average \~0.60 s; Curry \~0.40 s; amateurs >1.0 s | Vendor figure, no method given | none stated | Spalding Smart Basketball |
| Jump shot take-off phase | Jump height 0.365 m | 0.18 ± 0.03 s | — | 20 juniors | JSSM jump shot study |
| Layups and floaters | **No data found** |  |  |  |  |

#### 2.2 Block rate against length and jump

| Finding | Value | Sample | Source |
| --- | --- | --- | --- |
| Wingspan vs BLK/100 | r = 0.665 all; 0.47 wings; 0.47 centres; 0.16 guards; ≈ +0.14 BLK/100 per inch | 339 players ≥500 min, 2024-25 (≥1000 min: n=254, r = 0.68) | Derived from SCORE Network dataset |
| Fit | BLK/100 = 0.166·height(in) + 0.086·(wingspan − height); R² = 0.48 | same | Derived |
| Mean BLK/100 by wingspan | <80 in 0.53; 80-83 0.68; 83-86 1.07; 86-89 1.74; ≥89 2.54 | same | Derived |
| Wingspan vs rookie blocks | r = 0.368 frontcourt, 0.237 backcourt; running vertical r = 0.03 | Draftees 1999-2018 | García-Rubio et al. 2020 |
| Max vertical vs BLK% | r = −0.593 (likely confounded: centres jump less, block more) | 2013 class | Huyvaert et al. |
| Defender wingspan on contested shots | ≈ −0.75 pp FG% near basket and ≈ −0.55 pp on 3s per extra inch | 366 players, SportVU 2013-15 | Nylon Calculus (2017) |
| BLK% record | Manute Bol 10.81 (1986-87) | Season | Basketball-Reference |

**Combine averages by position** (DraftExpress database; years not stated)

| Position | n | Height (no shoes) | Wingspan | Standing reach | No-step vertical | Max vertical |
| --- | --- | --- | --- | --- | --- | --- |
| PG | 399 | 6′1½″ | 6′5¾″ | 8′1¾″ | 29.7″ | 35.8″ |
| SG | 366 | 6′4″ | 6′8½″ | 8′5¼″ | 30.4″ | 36.3″ |
| SF | 336 | 6′6¼″ | 6′10¾″ | 8′8¼″ | 29.9″ | 35.4″ |
| PF | 418 | 6′7¾″ | 7′1″ | 8′10¾″ | 29.1″ | 34″ |
| C | 281 | 6′10″ | 7′3″ | 9′1¾″ | 27.8″ | 31.8″ |

Pro countermovement jump heights (Cabarkapa et al. 2023): centres 34.4 cm, forwards 39.0, guards 38.7, all 38.0 cm.

#### 2.3 FG% by closest defender (NBA bands: very tight 0-2 ft, tight 2-4, open 4-6, wide open 6+)

The two 3P% series disagree on very tight vs tight; both are shown.

| Season | Very tight | Tight | Open | Wide open | Source |
| --- | --- | --- | --- | --- | --- |
| 3P%, 2016-17 | 26.4% | 31.2% | 35.4% | 38.1% | NBA.com dashboard, quoted in van Maarseveen & Oudejans 2018 |
| 3P%, 2022-23 | 29.3% (eFG 44%) | 29.4% (44%) | 34.6% (52%) | 38.6% (58%) | Breakthrough Basketball citing NBA data; no sample sizes |
| 3PA share, 2015-16 | 1.7% of 3PA | 17% | 41.7% | 39.4% (38.6% made) | CBS Sports, SportVU |
| 3P%, 2014-15 (bins 0-3 / 3-6 / 6-9 / 9+ ft, model-predicted) | 29% (6% of 3PA) | 34% (54%) | 37% (28%) | 39% (12%) | The Sport Journal, 32,511 3PA |

Other shooting context, 2024-25: catch-and-shoot 3P 37.4%, pull-up 3P 32.9% (NBA.com).

**Contest as noise, not a flat penalty:** tightly contested threes (<4 ft) had **+56% depth variance and +38% left-right variance** against open (>6 ft), and fell short more often (Daly-Grafstein & Bornn 2019, 50,916 3PA, SportVU 2014-15).

#### 2.4 Hand up vs hand down (Csapo & Raab 2014, PLoS ONE)

94,056 FGA from 666 NBA games, 2011-12 to 2013-14, hand-coded. Open = no defender within 5 ft; guarded = 3-5 ft; pressured = within 3 ft, hand down; contested = within 3 ft, hand up. FG% (FGA):

| Location | Open | Guarded | Pressured (hand down) | Contested (hand up) | Altered |
| --- | --- | --- | --- | --- | --- |
| Lower paint | 91.0% (1,622) | 81.3% (1,573) | 69.8% (10,850) | 49.6% (13,913) | 43.0% (2,324) |
| Upper paint / high post | 45.3% (1,065) | 45.1% (1,166) | 40.4% (2,154) | 39.2% (6,405) | 26.7% (752) |
| Mid-range | 44.3% (1,454) | 43.0% (1,478) | 41.5% (2,917) | 37.0% (11,067) | 20.8% (1,014) |
| Three | 41.7% (3,359) | 38.8% (3,101) | 33.6% (2,428) | 34.1% (11,844) | 3.7% (27) |

The paper counts fouled misses, so its FG% runs a little low. A second defender cost about 4.2 pp more. **Where sources disagree:** at the rim a raised hand is worth about 20 pp, but on threes hand up vs hand down made no difference here, while the distance bands above show a 9 to 12 pp drop from wide open to very tight.

Check I ran: I reopened this table at its source and the cells above match.

#### 2.5 Lab studies of shooting over a defender

| Finding | Value | Sample | Source |
| --- | --- | --- | --- |
| 1.95 m defender present | Release angle 47.0° vs 44.7°; shorter flight; faster release; jump height unchanged | 10 Spanish first-division pros | Rojas et al. 2000 |
| Obstacle 40 cm above shooter's reach vs at reach | −10.8 pp accuracy; +7.2° entry angle; jump +2.3 cm | 19 elite guards, 5.4 m | Kambič et al. 2022 |
| Early vs late closeout hand | Hand up before shot motion: 23% made (12/52); after: 48% (49/102) | NBA Finals catch-and-shoot 3s, small, uncontrolled | Coach charting, via Breakthrough Basketball (weak) |

#### 2.6 Rim protection

| Metric | Value | Source |
| --- | --- | --- |
| League rim FG% and share | 66.3% on 31.2% of FGA (season not labelled) | Cleaning the Glass |
| Restricted area, 2018-19 | 63% FG, about 33% of shots | NBA.com |
| Uncontested / one contester / two+ at rim | ≈90% / ≈60% / ≈40% (author calls it rough); centres contest \~60% of rim shots | Nylon Calculus 2015, SportVU 2014-15 |
| Best opponent rim FG% | Gobert 41.0% (2015-16); Gobert 53.1% (2018-19) | CBS Sports; NBA.com |
| Worst | Kanter 68.4% (2020-21, ≥4 rim contests/game) | Sports Illustrated |
| Division I guarded vs unguarded FG% | Men's bigs 45.2 vs 67.0; guards 39.3 vs 55.0; 78-81% of FGA guarded | ShotTracker |

No published closeout speeds were found. Second Spectrum's expected-FG model uses defender hand distance, hand height relative to ball, contest angle, sight-line block and defender speed, but publishes no effect sizes.

#### 2.7 Pump fakes and hang time

| Finding | Value | Sample | Source |
| --- | --- | --- | --- |
| Block jump point of no return | 462 ms before the shooter's release (authors' correction: 332 ms before movement starts); about half of jumps could still be stopped at that point | 21 sport-science students | Wickemeyer, Güldenpenning & Weigelt 2025, PLoS ONE |
| Ball lift on a pump fake | Chest height gives about a 50% chance the defender starts a wrong response; head height or above and the defender can't stop | same | same |
| Key-press version | Point of no return 177-187 ms before release; no gain with practice | lab | Wickemeyer et al. 2024, Psychological Research |
| Shot fakes in NBA games | 73% judged successful for the attacker; about 1 in 10 points came after a shot fake; better when the shooter started open | 45 games | Human Movement Science 2022 |
| Reading a fake | Correct reads fixate on hips and legs; errors on ball and head | video occlusion study | Human Movement Science 2022 (Brighton) |
| Defender airtime | t = 2√(2h/g): 0.34-0.39 m jump → 0.53-0.56 s | — | Derived from Cabarkapa 2023 jump heights |

#### 2.8 Goaltending (decides whether a block is legal)

- **Rule (NBA Rule 11):** illegal to touch the ball on its downward flight with a chance to score, above the ring inside its cylinder, after it touches the backboard above ring level, or pinned to the board after release.
- **Rule (FIBA Art. 31):** illegal to touch it while completely above the ring and falling, or after it hits the backboard; the restriction ends when the ball touches the ring or can no longer go in.

---

### 3. Post-ups and box-outs

#### 3.1 Shoe-on-hardwood friction (sources disagree because methods differ)

| Value | Type | Conditions | n | Source |
| --- | --- | --- | --- | --- |
| 0.83 (herringbone), 1.16 (stippled herringbone) | Kinetic translational COF | Varnished maple, \~840 N load, cleaned soles | 9 shoes | Valiant (Nike), ISBS proceedings |
| 1.00 (cleated) vs 0.87 (smooth) | Translational COF | Robotic tester | 2 shoes | Wannop, Worobets & Stefanyshyn, ISB 2009 |
| Rotational moment 23.87 vs 16.12 Nm | Rotational traction | same | 2 shoes | same |
| 0.95 | Dynamic COF | Polyurethane, not wood | n/r | Frederick, ISBS |
| 0.24-0.57 dry, 0.14-0.41 wet | Slip-test COF | Rubber heel pieces, not real outsoles; untreated maple | 15 designs | Yadav et al. 2025, Applied Mechanics |
| Agility stops improving above COF 0.5; curved running plateaus above 0.8 | Performance thresholds | cited studies | — | Pedroza 2010; Luo & Stefanyshyn 2011 (via Nike Sport Research Review) |

The slip-test range is for safety testing, not playing traction. Real outsoles on clean maple sit around 0.85-1.15.

#### 3.2 Push forces (no basketball post-up force study exists)

| Measure | Value | Sample | Source |
| --- | --- | --- | --- |
| Isometric horizontal push, sprint-start posture | 10.09 ± 1.57 N/kg (athletes); 6.18 ± 0.89 N/kg (untrained) | 16 U23 pro footballers + 16 students | Dello Iacono et al. 2022, Biology of Sport |
| Sprint horizontal F0, basketball | Men high level 6.98 ± 1.06 N/kg (v0 8.56 m/s); women 6.32 N/kg | 12 / 16 / 17 players | Jiménez-Reyes et al. 2018, PeerJ |
| Peak lateral jump force | 9.2-9.6 N/kg (\~830-910 N) | 20 pros | Lateral jump study (PMC, 2022) |
| Rugby scrum, one player on a machine | \~1,000-2,000 N sustained; live scrums \~50% of machine force | 26 studies | Rugby scrum systematic review |
| Scrum force vs mass | Strongly related to body mass; vertical jump not related | same | same |
| Sled push F0 | 597.8 ± 126.2 N | 22 semi-pro rugby players, 102.5 kg | Heather et al. 2023, Frontiers |
| Sumo initial impact | Peak 577 N; centre-of-mass speed before impact 0.36-0.87 m/s | 12 wrestlers, 82-230 kg (abstract only) | Kondo et al. 1998 |

Derived: 10 N/kg is about 1.0 body weight horizontally, which needs friction ≈ 1, consistent with the outsole values above.

#### 3.3 How much contact happens in basketball

German first division 2020-21, 10 games, 2,069 coded contacts (Frontiers 2024): centres 40.5% of contacts; screens 25.7%, box-outs 22.9%, fights for position 18.0%; 81.4% of contacts displaced a player; contact on torso 48.1%, arms 38.4%. No forces measured.

#### 3.4 Box-outs and rebounding position

| Item | Value | Sample | Source |
| --- | --- | --- | --- |
| Contested rebound definition | Opponent within 3.5 ft of rebounder | — | NBA.com glossary |
| Box-out battle and winning | Winner of box-outs won 56% of playoff games; team with more rebounds won 67% of regular-season games | 2017-18, hand-charted | 82games |
| Fewest box outs | Minnesota 19.8 per game (likely 2017-18); Towns 6.0 | season | Star Tribune |
| Contested share | \~43% of offensive-miss rebounds contested; \~57% of defensive rebounds uncontested | SportVU 2014-15 | Nylon Calculus |
| Contested-rebound win % | Durant 74.9%, LeBron 74.0%, Jeremy Lin 46.5% | 2013-14 | Bleacher Report |
| Offensive rebound rate by shot distance | <6 ft 36%; 6-10 ft 28%; 10-22 ft 21.5%; >22 ft 25.5% | >11,000 misses, SportVU | Maheswaran et al., MIT Sloan 2012 |
| Where misses can be reached | 97.5% cross 8 ft height within 14.2 ft of the rim; almost all rebounds secured below 8 ft | same | same |
| Rebound landing | About 80% within 8 ft of rim; corner-3 misses average 7.3 ft and go weak side only 56% | \~95k rebounds, SportVU | Goldsberry, Grantland 2014 |
| Long rebounds | 41% of missed threes vs \~20% of missed twos | 2019-20, hand-tracked | Nylon Calculus |
| Size vs rebounds (backcourt) | Weight r = 0.28 (off) / 0.21 (def); wingspan 0.26 / 0.14; height 0.24 / 0.12 | Draftees 1999-2018 | García-Rubio et al. 2020 |
| Size vs rebounds (frontcourt) | Wingspan only 0.09 / 0.05 | same | same |
| Height ceiling | Best defensive rebound % per height rises to \~28-30 at 6′6″-6′8″, then flat (22-27 at 7′0″-7′2″) | \~2,042 NCAA players, 2006 | kenpom |

No study measures box-out success (how often the boxed-out player is denied) against mass or strength.

#### 3.5 Post-up efficiency (context)

| Item | Value | Source |
| --- | --- | --- |
| Post-up frequency | 11.8 per 100 half-court possessions (2013-14) → 4.0 (2025-26) | ESPN 2025, GeniusIQ tracking |
| Efficiency | About 103-106 points per 100 post-ups now (text says 103.9, table 105.8); 89 in the mid-2010s | same |
| Comparison, 2025-26 | Isolation 99.7 points per 100; pick-and-roll 99.4 | same |
| Mismatch share | 55% of post-ups now against mismatches (31% in 2013-14) | same |

---

### 4. First step against lateral slide

#### 4.1 NBA Draft Combine agility and speed

| Test | Value | n | Source |
| --- | --- | --- | --- |
| Lane agility | Frontcourt 11.67 ± 0.56 s; backcourt 11.15 ± 0.67 s | 223 / 406 | García-Rubio et al. 2020 |
| Lane agility | 11.1 ± 0.4 s (range 10.3-12.2) | \~100 (2011-12 to 2020-21) | Morrison et al. 2022, Sports Medicine |
| Reactive shuttle | 3.11 ± 0.18 s (front) / 3.06 ± 0.16 s (back); also 3.0 ± 0.2 s (range 2.3-3.7) | 58 / 131; \~100 | García-Rubio 2020; Morrison 2022 |
| ¾-court sprint | 3.35 ± 0.13 s / 3.23 ± 0.10 s (about 6.8-7.1 m/s average, derived from 22.86 m) | 225 / 409 | García-Rubio 2020 |
| Best recorded | Lane agility 9.65 s (Brewer, 2001); ¾ sprint 2.87 s (Carter, 2024); reactive shuttle 2.58 s (Nelson, 2025) | — | Topend Sports compilation, not an official list |
| Division I mid-major | Lane agility 10.16 ± 0.33 s (back), 10.95 ± 0.78 s (front) | 6 / 4 | Lockie et al. 2020, IJES |

Agility vs outcomes: the only link found is lane agility vs STL% (r = −0.589, Huyvaert). Lane agility vs college minutes: r = −0.32, not significant (Lockie). Nothing links combine agility to drives, blow-bys or isolation efficiency.

#### 4.2 First step (lateral start, times after reaction)

| Step pattern | Centre of mass 25 cm | 50 cm | 100 cm | 5 m | Source |
| --- | --- | --- | --- | --- | --- |
| Jab step | 0.14 s | 0.25-0.27 s | 0.40 s | 1.24-1.25 s | Journal of Human Kinetics, 22 team and racquet athletes |
| Counter step | 0.20 s | 0.28-0.31 s | 0.43-0.44 s | 1.21 s | same |
| Pivot crossover | 0.17-0.18 s | 0.27-0.28 s | 0.43-0.45 s | 1.26-1.27 s | same |
| Gravity step | 0.19-0.20 s | 0.34 s | 0.50 s | 1.29-1.31 s | same |

Simple reaction time in that study: 0.244-0.255 s. A second study found the crossover start about 0.05 s faster than jab or gravity step over 2.7-27 m (Ostarello et al. 2002, n=21). Sprint 5 m ≈ 1.0-1.1 s and 10 m ≈ 1.83 s in many basketball studies (Morrison 2022 review), but start methods vary.

#### 4.3 Lateral slide

| Measure | Value | Sample | Source |
| --- | --- | --- | --- |
| 5-5 shuffle (10 m, one reversal) | 2.67 ± 0.07 s fast group; 2.87 ± 0.08 s slow (≈3.5-3.75 m/s average, derived) | 140 pro and D-I players, \~2.0 m, 98 kg | Lateral jump study (PMC, 2022) |
| What made shufflers fast | Only relative lateral force (9.51 vs 8.93 N/kg); fast group lighter (96.1 vs 100.7 kg) | same | same |
| Single reactive sidestep | Peak lateral speed 2.45-2.55 m/s; 50 cm covered in 481-537 ms; peak force \~731-747 N (\~1.0 BW, derived) | 10 ball-sport males, 73.9 kg | Wakatsuki & Yamada 2020 |
| Sidestep start | 230-253 ms to step initiation; a preparatory hop cuts this 13-15% and raises step speed 19-22% | 15 college basketball players | Fujimoto et al. 2021 |
| Push-off, sidestep vs crossover at 3.0 m/s | 0.56 BW vs 0.45 BW (run 0.33) | 9 badminton players | Kuntze et al. 2009 |
| Defensive slide stride | 0.80-1.00 m, depends on shoe friction | lab | Wang et al. 2024, Applied Sciences |

#### 4.4 The 1-on-1 lab data (closest thing to a blow-by rate)

| Finding | Value | Sample | Source |
| --- | --- | --- | --- |
| Defender loaded vs unloaded | Guard success 79% unloaded vs 30% loaded (loaded = >1.2 body weight on a foot in the 400 ms before moving) | 1-on-1 trials, skilled university players | Fujii et al. 2015, Scientific Reports |
| Same, other report | 68.0% vs 39.1% (p = 0.067, not significant) | 10 players, 16 pairs, 96 trials | Fujii et al. 2015, PLoS ONE |
| What separates beaten from stopped | Gap in initiation time and in lateral peak speed between defender and dribbler | lab | Fujii et al. 2014, Sports Biomechanics |
| Win criterion | Attacker wins at 0.5 m past the defender (about shoulder width) | model | Fujii et al. 2015 |
| Geometry | Start 0.85 m apart; attacks succeed 44%; attacker-defender-basket angle jumps from \~0° to \~90° between 0.5 m and −0.5 m in successful drives; failed attackers never closed inside \~0.5 m | 4 under-15 players | Esteves et al. 2015, Human Movement Science |
| Defender stance | Foot-forward stance biases which side the attacker drives | 32 players | Esteves 2012 |
| Skilled vs novice defenders | Skilled are faster to react and move, but pick up cues at the same time (advantage is motor) | lab | Fujii et al. 2014, EJSS |

**Blow-by rates:** no public stat exists (NBA, Synergy or academic). Best proxies are drives per game and drive FG% (e.g., Harden 17.1 drives/game at 52.8% in 2017-18, NBA.com), isolation at about 99.7 points per 100 (ESPN 2025) and the lab criteria above.

---

### 5. Which moves beat which

| Matchup | Move A wins when (measurable X) | Tag and source |
| --- | --- | --- |
| Spin vs defender who has cut off the lane | Defender is committed with momentum toward the attacker's original line and there is body contact to pivot around. If the defender has legal guarding position at contact (both feet down, torso square, set before contact, not moving toward the dribbler) and contact is on the torso, it's a charge whatever the spin. Hand under the ball during the spin is a gather and starts the two-step count. In the post, lifting the pivot foot before the dribble leaves the hand is a travel. | Rule: FIBA 33.4, NBA 12B and Comments II.A.2, NBA Rule 4 gather. Measured, single player: LeBron 44 of 58 drive-spin possessions scored, assisted or drew a foul; failures came without body contact (ESPN, Second Spectrum) |
| Hesitation vs closing or retreating defender | Defender is loaded (>1.2 body weight on a foot) or moving away from the attacker's path at re-acceleration, and the attacker reaches 0.5 m separation before the defender's start delay ends | Measured: Fujii 2015 (30-39% vs 68-79% guard success). Coaching: works on a defender who is rising out of stance or overplaying (Breakthrough Basketball). Pause length: **not measured** |
| Crossover vs lateral slide | Defender starts later than the dribbler and the dribbler's lateral peak speed is higher; ball stays low and the body shields it. Crossover plant lasts 0.24-0.25 s at a 45-50° cut. Skilled dribblers accelerate through the cut; others slow first | Measured: Fujii 2014; Wang et al. 2024; Hashizume, Ae & Takenaka. Coaching: below the knees |
| Reach-in vs exposed crossover | Defender's hand reaches the ball's crossing path before the dribbler's other hand; touching only ball or hand-on-ball is clean, body or arm contact is a foul, from behind is a foul | Rule: NBA 12B I(5), I(2); FIBA 33.11, 33.13. Success rate: **not measured** |
| Jump stop vs charge | Primary defender: charge if set legally before contact. NBA secondary defender: must be fully outside the 4 ft arc (heels over the line don't count) and set before the upward motion starts; exempt if the catch was in the lower defensive box. FIBA: no charge if any defender foot touches the 1.30 m semicircle and the attacker is airborne shooting or passing; a grounded jump stop is not covered | Rule: NBA Comments II.C; FIBA 2.5.7, 33.10. Coaching: a stride stop avoids pitching forward into the help |
| Pump fake vs shot blocker | The defender's jump started more than \~460 ms before projected release, so it can't be stopped; the shooter then has the defender's airtime (\~0.53-0.56 s) to go. Chest-height fake ≈ 50% wrong jumps | Measured: Wickemeyer 2025; NBA shot fakes 73% successful (HMS 2022). Rule: a defender jumping toward or sideways into the shooter fouls; a shooter launching forward or sideways into an airborne defender gets a no-call or offensive foul (NBA, since 2021-22) |
| Euro step vs help defender | The help defender steps in for a charge or times a block on the first step; two steps after the gather. If the help defender has no legal guarding position (NBA arc, FIBA semicircle), contact is a block | Rule plus Coaching. Step lengths and timing: **not measured** |
| Step-back vs closeout | Defender's speed toward the shooter at the step-back is still positive, so separation reaches the 4-6+ ft bands (3P% 26-29% → 38-39%) | Measured bands; Coaching (Breakthrough Basketball); extending an arm on contact is an offensive foul |
| Closeout vs blow-by and shot fake | Defender arrives faster than they can stop; coaching rule is sprint then chop steps after about two thirds of the distance, two hands high | Coaching: FIBA WABC Level 1. Closeout speeds: **not measured** |
| Post seal vs front or denial | Denier's front foot ahead of the post invites a seal; fronting invites a lob | Coaching: FIBA WABC. Rule: hip or shoulder displacement is a foul by either player (FIBA 33.12); NBA allows a forearm or bent-elbow hand on a posted-up player |
| Box-out vs crash | Box-out holds through the window when the ball comes down, mostly within 8 ft of the rim | Measured landing zones; Coaching technique. Box-out success: **not measured** |
| Head or pass fake vs on-ball defender | Adds 22 ms to the defender's reaction (34 ms at a 300 ms lead; 63 ms with a degraded view); basketball experts lose it right after seeing a fake | Measured: Kunde, Skirde & Weigelt 2011; Polzien et al. 2021; Weigelt et al. 2017 |
| Screen vs over / under / switch | Screen legal only if stationary, inside the cylinder, both feet down; 1 to 2 normal steps of space against a moving opponent | Rule: FIBA 33.7, NBA 12B III. Coverage trade-offs: Coaching only |

#### 5.1 Contact rules to hard-code

| Condition | Value | Source |
| --- | --- | --- |
| Legal guarding position | Both feet on floor, torso facing; against a ball handler time and distance don't apply | FIBA 33.3-33.4; NFHS 4-23 |
| Guarding off the ball | At least 1 normal step of space, at most 2 | FIBA 33.5; NFHS |
| Airborne shooter | Defender must be in the path before upward motion (NBA) or before take-off (FIBA/NFHS) | NBA Comments II.A.2; FIBA 33.6 |
| Same direction | Trailing player is responsible for contact | NBA Comments II.A.3 |
| NBA restricted area | 1.22 m (4 ft) from basket centre; line counts as inside | NBA Comments II.C |
| FIBA no-charge semicircle | 1.30 m to outer edge (about 1.25 m inner, inferred); line counts as inside | FIBA 2.5.7 |
| Verticality | Defender may jump straight up or slightly back; block if jumping toward or sideways, leaning arms forward, jackknifing legs, or grounded with arms up at contact | NBA Rule Authority; FIBA 33.2 |
| Steps after gather | 2; a one-foot to two-foot landing counts as step 2 with no pivot | NBA Rule 10 XIII; FIBA 25.2.1 |
| Back-to-basket dribble | 5 s limit below the free-throw line extended | NBA Rule 10 XVI |

---

### 6. What this means for a game model

These are my proposed formulas, built on the numbers above. Calibration targets are what the game should reproduce in aggregate.

**Steals**

- Resolve a reach-in by timing, not a roll: the steal happens if the defender's hand reaches the ball's path while it is off the handler's hand. Use t\_hand = reaction (0.25-0.30 s, Pojskic) + distance ÷ hand speed (cap at \~6-7 m/s, boxing upper bound). The handler's hand is on the ball about 0.39 s per dribble when skilled; ball exposure is the rest of the cycle.
- Ball on the far side with the body between is unreachable unless the defender's capsule passes through the handler's (a foul). This is inferred; no study measures it.
- Contact on ball or hand-on-ball is clean; contact on arm or body is a foul; from behind is a foul.
- Calibration targets: \~0.4-0.55 steals per deflection; \~2.8 on-ball steals per 100 possessions; steals ≈ 57% of turnovers; on-ball steals \~0.3% per dribble.
- Rating mapping: let the quickness rating (lane agility, 9.65-12.2 s) drive steal success, and wingspan minus height add a little for wings (+0.09 STL/100 per inch). Raw wingspan should add almost nothing.

**Blocks**

- Block possible only if the defender's hand height at time t (standing reach + jump curve, airtime 2√(2h/g)) is at or above the ball at t, the ball is still rising and hasn't hit the board above the rim, and the defender's centre of mass isn't moving toward the shooter (else foul).
- Release targets: jump shot release at 1.35-1.47 × height, movement-start to release 0.57-0.68 s, catch to release \~0.6 s NBA average (0.4 s elite).
- Calibration: BLK/100 should rise \~0.14 per inch of wingspan; mean \~0.5 for <80 in and \~2.5 for ≥89 in.

**Contests**

- Apply the contest as release noise: at <4 ft, multiply depth SD by about 1.25 and lateral SD by about 1.17 (√1.56, √1.38), with a short bias, rather than a flat percentage cut.
- Targets: 3P% \~38-39% wide open, \~35% open, \~29-31% tight, \~26-29% very tight. At the rim: \~90% open, \~70% hand down within 3 ft, \~50% hand up within 3 ft, \~40% with two contesters. Each inch of defender wingspan ≈ −0.75 pp at the rim.
- A contest also speeds the shooter up (\~80 ms) and raises the arc \~2-7°.

**Pump fakes**

- If the defender's block jump began more than \~460 ms before projected release, it can't be cancelled. A fake raised to chest height triggers a wrong jump about half the time; head height or above, nearly always if the defender is reading the ball.

**Post-ups and box-outs**

- Maximum push before slipping: F ≤ μ × N with μ ≈ 0.85-1.15 on clean maple. Trained push ≈ 10 N/kg (≈1 body weight), untrained ≈ 6 N/kg; lateral ≈ 9-9.6 N/kg.
- Displacement happens when the attacker's push exceeds what the defender can hold, i.e. min(defender's push, μ × defender weight). With equal technique, heavier wins, as in scrum data.
- Box-outs matter within \~2.4 m (8 ft) of the rim where \~80% of rebounds land; 97.5% of misses cross 8 ft of height within 4.3 m (14.2 ft). Long rebounds: \~41% of missed threes vs \~20% of twos. Offensive rebound rate \~25-36% depending on shot distance.

**First step against slide**

- Attacker beats the defender when separation reaches \~0.5 m past the defender's shoulder before the defender closes it: separation(t) = x\_attacker(t) − x\_defender(t − defender start delay).
- Defender start delay ≈ 0.23-0.32 s; add \~50% to it (or halve the defender's acceleration) when the defender is loaded above 1.2 body weight, matching 30-39% vs 68-79% guard success. Add 20-35 ms after a head fake (≈0 if the previous action was also a fake).
- Attacker first step: jab step moves the centre of mass 25 cm in 0.14 s and 1 m in 0.40 s; crossover start \~0.05 s faster over longer runs.
- Defender slide: single-step peak \~2.5 m/s; shuffle with a reversal averages \~3.5-3.75 m/s; slide stride 0.8-1.0 m.

---

### 7. Gaps and disagreements

**Data that doesn't exist publicly**

- Steal success and foul rate per reach-in attempt.
- Steal risk by ball side, dribble height or protect stance.
- Measured defender hand speed during steals.
- Layup and floater release heights, times and arcs.
- Closeout speeds.
- A blow-by or "defender beaten" stat.
- Box-out success against mass or strength; push forces in a basketball post.
- Hesitation pause length, euro-step step lengths and timing, spin-move timing.
- Recent league-wide closest-defender FG% with attempt counts (needs the NBA.com stats API).

**Where sources disagree**

- Very tight vs tight 3P%: 26.4 vs 31.2% (2016-17) against 29.3 vs 29.4% (2022-23).
- Hand up vs hand down on threes: no difference in Csapo & Raab, but a 9-12 pp drop across the distance bands.
- Fujii 1-on-1 guard success: 79% vs 30% in one report, 68% vs 39% (not significant) in the other.
- Vertical jump vs blocks: Huyvaert finds a negative correlation, very likely because centres jump less and block more.
- Shoe friction: 0.83-1.16 on real outsoles against 0.24-0.57 in heel slip tests.

**Caveats**

- Most perception and reaction studies use students or novices, video and button presses, so the millisecond values are lab effects, not live on-court delays.
- The 1-on-1 lab samples are small.
- The spin-move data is one player.
- Wingspan correlations marked derived were computed from a public dataset that mixes combine and reported wingspans.

---

## ZBall Brief 3: Shooting and possession benchmarks

Source doc: https://claude.ai/artifact/RXpvDRSbFgRMQbxVN5TFUK

Dec 15, 2026 @CJ

### Summary

Real three-point shooting never drops below about 27-30%, even with a defender within 2 ft, so ZBall bots at 13-19% sit at roughly half the worst real contested rate. Real possessions also rarely end with a dead dribble: the most generous NBA proxy is about 10% of drives, against the bots' 30-40% of possessions.

| Benchmark | Real value | ZBall bots now | Gap |
| --- | --- | --- | --- |
| NBA 3P%, defender 0-4 ft | 29.3-29.5% | 13-19% | bots about 10-16 points low |
| NBA 3P%, defender 6+ ft | 38.5-39.1% | 13-19% | bots about 20-25 points low |
| NCAA D1 men 3P%, all shots | 33.8-33.9% | 13-19% | bots about 15-20 points low |
| High school 3P% (weak data) | about 30% | 13-19% | bots about 11-17 points low |
| Drives ending in no pass, shot or turnover (NBA, upper bound) | at most 10.2% | 30-40% of possessions forced pickups | bots about 3-4 times too high |
| 3x3 possessions ending in turnover or violation | 11.4-15.6% | not measured | for comparison |

Every figure is sourced in the sections below. NBA tracking figures were summed by me from per-player season totals, because stats.nba.com could not be reached from this environment; the 2023-24 sums were re-checked and match Basketball-Reference's league totals.

### Three-point percentage by closest defender distance

NBA three-point accuracy falls about 10 points from wide open (39%) to tight (29%), and barely moves between 2-4 ft and 0-2 ft. Very tight threes are rare: under 0.5% of attempts.

**NBA regular season, NBA.com tracking buckets** (3PM/3PA; computed by me: summed every player in the per-player tracking totals, [gabriel1200/player\_sheets](https://github.com/gabriel1200/player_sheets); 2023-24 re-checked and matches)

| Season | 0-2 ft very tight | 2-4 ft tight | 4-6 ft open | 6+ ft wide open | Share of 3PA (VT / T / O / WO) |
| --- | --- | --- | --- | --- | --- |
| 2025-26 | 32.4% (96/296) | 30.3% (2,464/8,133) | 33.8% (11,780/34,836) | 38.5% (18,266/47,415) | 0.3 / 9.0 / 38.4 / 52.3% |
| 2024-25 | 29.3% (115/392) | 29.3% (2,676/9,131) | 34.1% (12,221/35,828) | 38.9% (18,242/46,948) | 0.4 / 9.9 / 38.8 / 50.9% |
| 2023-24 | 27.1% (108/399) | 29.6% (2,636/8,891) | 35.0% (11,008/31,418) | 39.1% (17,460/44,615) | 0.5 / 10.4 / 36.8 / 52.3% |
| 2022-23 | 29.3% (94/321) | 29.4% (2,544/8,652) | 34.6% (11,652/33,629) | 38.7% (15,956/41,253) | 0.4 / 10.3 / 40.1 / 49.2% |

Other sources agree: [Breakthrough Basketball](https://www.breakthroughbasketball.com/training/openshooting23data) gives 29.3 / 29.4 / 34.6 / 38.6% for 2022-23 (no sample sizes), and [CBS](https://www.cbssports.com/nba/news/wide-open-3s-and-ranking-how-each-nba-team-fared-at-making-defenses-pay) gives 38.6% wide open for 2015-16.

**A second NBA definition of contest, side by side** ([Csapo & Raab 2014, PLoS ONE](https://pmc.ncbi.nlm.nih.gov/articles/PMC4256225/), Vantage Sports hand-charted data, 666 games, 2011-12 to 2013-14). Its buckets are not the same as NBA tracking's.

| Defense level (Vantage definition) | 3P% | 3PA |
| --- | --- | --- |
| Open: no defender within 5 ft | 41.65% | 3,359 |
| Guarded: defender 3-5 ft | 38.83% | 3,101 |
| Pressured: within 3 ft, hand down | 33.61% | 2,428 |
| Contested: within 3 ft, hand up | 34.09% | 11,844 |

**College, amateur and unguarded reference points**

| Level and measure | 3P% | Sample | Source |
| --- | --- | --- | --- |
| NCAA D1 men, all 3PA, 2025-26 | 33.9% | 259,906 3PA | computed by me from [ESPN box scores (sportsdataverse)](https://github.com/sportsdataverse/sportsdataverse-data/releases/tag/espn_mens_college_basketball_team_boxscores), D1-vs-D1 regular season |
| NCAA D1 men, all 3PA, 2025-26 | 34.1% | not given | [AP via WTOP](https://wtop.com/ncaa-basketball/2026/03/the-3-pointer-changed-college-basketball-and-attempts-keep-ticking-up-heading-into-march-madness/) (SportRadar); differs from the row above by 0.2 points, likely a different game set |
| NCAA D1 men, all 3PA, 2024-25 | 33.8% | 254,993 3PA | computed, as above |
| NCAA D1, unguarded catch-and-shoot, 2024-25 | 37% | not given; median team | [CBS (Trotter, Jan 2025)](https://www.cbssports.com/college-basketball/news/trotters-10-trends-michigan-state-defending-3-pointers-xavier-wins-chess-match-and-other-top-takeaways/) |
| NCAA D1, guarded catch-and-shoot, 2024-25 | 32% | not given; median team | same |
| NCAA D1, guarded catch-and-shoot, about 2023-24 | 31.5% | not given; average team, Synergy | [The Champaign Room](https://www.thechampaignroom.com/2023/12/14/23999192/illini-find-success-against-fau-struggle-at-tennessee-shannon-underwood-domask-msg-hawkins-dainja) |
| High school, national average (weak) | about 29.5% (109/369, per team, my division) | unclear unit, source not named | [Cronkite News 2025](https://cronkitenews.azpbs.org/2025/04/02/lets-let-it-fly-arizona-high-school-basketball-coaches-3-point/) |
| High school (weak) | about 30% | none, unsourced | [Wharton student paper 2023](https://wsb.wharton.upenn.edu/wp-content/uploads/2023/05/Kostacos_2023_Basketball_HS.pdf) |
| Czech women's U19, long shots over 6.75 m | 23.3% | 30 shots | [PMC9732519](https://pmc.ncbi.nlm.nih.gov/articles/PMC9732519/) (tiny sample; "made" includes fouled) |
| Czech women's 2nd division, long shots | 36.4% | 55 shots | same |
| NBA Three-Point Contest, unguarded but timed | 52.8% | 6,261 shots, about 30 contests 1986-2016 | [NBA.com](https://www.nba.com/news/everything-you-ever-wanted-know-about-three-point-contest-history) |
| NBA free throws, 2024-25 (no defense) | 78.0% | 53,312 FTA | computed from player totals; Basketball-Reference .780 |
| NCAA D1 men free throws, 2024-25 | 72.2% | 215,799 FTA | computed from ESPN box scores |

No published pickup or rec-league three-point percentage was found.

### Catch-and-shoot against pull-up

Pull-up threes run about 4 points below catch-and-shoot threes in the NBA (33-34% against 37-38%), and about 3-8 points below in college. About 70% of NBA threes are catch-and-shoot.

| Level and season | Catch-and-shoot 3P% | Pull-up / off-dribble 3P% | C&S share of 3PA | Source |
| --- | --- | --- | --- | --- |
| NBA 2025-26 | 37.0% (24,211/65,373) | 33.0% (8,082/24,481) | 71.9% | computed from [player tracking totals](https://github.com/gabriel1200/player_sheets) |
| NBA 2024-25 | 37.3% (24,117/64,666) | 33.0% (8,847/26,839) | 69.9% | same |
| NBA 2023-24 | 37.7% (22,948/60,893) | 33.7% (7,966/23,631) | 70.5% | same (re-checked) |
| NBA 2022-23 | 36.9% (22,054/59,693) | 33.8% (7,812/23,097) | 70.9% | same |
| NCAA D1 men, 2024-25 | 37% unguarded, 32% guarded | 29% | not given | [CBS](https://www.cbssports.com/college-basketball/news/trotters-10-trends-michigan-state-defending-3-pointers-xavier-wins-chess-match-and-other-top-takeaways/), median team |
| NCAA D1, season not stated | not given | men 31.2%, women 27.1% | 48.1% of men's FGA are C&S (all distances) | [ShotTracker](https://shottracker.com/blog-off-the-dribble-vs-catch-and-shoot-division-i-basketball/), [ShotTracker on shot selection](https://shottracker.com/blog-high-school-basketball-vs-ncaa-shot-selection/) |

NBA tracking defines catch-and-shoot as a jump shot from more than 10 ft with no dribble before it, and a pull-up as a jump shot from more than 10 ft after one or more dribbles. NBA catch-and-shoot split by defender distance (for example, wide-open catch-and-shoot) needs two filters at once on stats.nba.com and could not be obtained.

### FG% by shot zone and contest

Contest matters most at the rim: lower-paint shots drop from 91% open to 50% with a hand up, while threes drop only from 42% to 34%. Corner threes beat above-the-break threes by about 3 points.

**NBA by zone** (computed by me from shot-level data, [DomSamangy/NBA\_Shots\_04\_25](https://github.com/DomSamangy/NBA_Shots_04_25); matches the tracking totals)

| Zone | 2024-25 FG% (FGM/FGA) | 2023-24 FG% (FGM/FGA) |
| --- | --- | --- |
| Restricted area (rim) | 66.4% (40,603/61,190) | 66.3% (42,884/64,669) |
| Paint, non-restricted area | 44.4% (19,734/44,475) | 44.1% (18,982/43,089) |
| Short mid-range, 8-16 ft | 43.4% (4,744/10,921) | 43.1% (5,183/12,026) |
| Long mid-range, 16-24 ft | 39.9% (4,181/10,481) | 40.7% (5,110/12,563) |
| Left corner 3 | 38.6% (4,706/12,188) | 38.6% (4,448/11,523) |
| Right corner 3 | 39.0% (4,443/11,397) | 39.4% (4,185/10,628) |
| Above-the-break 3 | 35.3% (24,143/68,358) | 36.0% (22,939/63,770) |
| Backcourt heave | 2.3% (12/517) | 1.8% (8/433) |
| All shots | 46.7% (102,566/219,527) | 47.4% (103,739/218,701) |

[Basketball-Reference](https://www.basketball-reference.com/leagues/NBA_2025.html) uses distance bands instead, for 2024-25: 0-3 ft .696, 3-10 ft .461, 10-16 ft .443, 16 ft to the arc .400, all threes .360, corner threes .388.

**NBA by zone and contest together** ([Csapo & Raab 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4256225/), Vantage Sports, 94,056 shots, 2011-12 to 2013-14; FG% with FGA in brackets)

| Zone | Open (none within 5 ft) | Guarded (3-5 ft) | Pressured (under 3 ft, hand down) | Contested (under 3 ft, hand up) |
| --- | --- | --- | --- | --- |
| Lower paint | 91.0% (1,622) | 81.3% (1,573) | 69.8% (10,850) | 49.6% (13,913) |
| Upper paint / high post | 45.3% (1,065) | 45.1% (1,166) | 40.4% (2,154) | 39.2% (6,405) |
| Mid-range wing and corners | 44.3% (1,454) | 43.0% (1,478) | 41.5% (2,917) | 37.0% (11,067) |
| Three-pointers | 41.7% (3,359) | 38.8% (3,101) | 33.6% (2,428) | 34.1% (11,844) |

The same paper's blocked, goaltended or fouled category made 14.4% of 15,133 attempts, and its "altered" column does not add up on the published page, so it is left out. It also has a published correction (PLoS ONE e0124982) that I did not check.

**NBA all shots by tracking defender distance** (computed from [player tracking totals](https://github.com/gabriel1200/player_sheets), 2024-25)

| Closest defender | FGA | FG% | eFG% | 2P% |
| --- | --- | --- | --- | --- |
| 0-2 ft | 14,748 | 46.0% | 46.4% | 46.5% |
| 2-4 ft | 84,603 | 51.5% | 53.1% | 54.2% |
| 4-6 ft | 65,508 | 44.2% | 53.5% | 56.3% |
| 6+ ft | 54,260 | 42.5% | 59.3% | 66.0% |

Raw FG% rises with tighter defense only because tight shots are mostly at the rim; compare eFG% or the per-zone table instead.

### Half-court possession outcomes: 1v1, 2v2 and 3x3

No published dataset counts how often a handler picks up the dribble without passing or shooting; the closest proxies all put it at 10% or less. Real small-sided possessions are short (5-6 s of a 12 s clock in 3x3), usually end in a shot, and lose the ball 10-19% of the time.

**FIBA 3x3** (12 s shot clock; a possession restarts after an offensive rebound, so shots per possession sit below 1)

| Measure | Value | Sample | Source |
| --- | --- | --- | --- |
| Possessions per team-game | 30.3 | 48 games, Men's World Cup 2019 | [Boros et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9690679) |
| Possessions per team-game, winners / losers | 31.9 / 29.8 | 8 games, Men's World Cup 2017 | [Conte et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6561230) |
| Points per possession | 0.55 | 48 games, 2019 | Boros 2022 |
| Points per possession, winners / losers | 0.56 / 0.47 | 8 games, 2017 | Conte 2019 |
| Shot attempts per possession | 0.77 (men) / 0.72 (women) | 38 team-games / 50 team-games | computed by me from [World Tour LA 2019](https://worldtour.fiba3x3.com/2019/los-angeles/stats/teams) and [Women's Series 2024](https://womensseries.fiba3x3.basketball/2024/stats/teams) |
| Turnovers per possession | 0.156 (men) / 0.192 (women) | same | same |
| Attacks ending in a violation, turnover or ball out of bounds | 15.6% | 315 attacks, Men's World Cup 2017 | [Ortega et al. 2021](https://digitum.um.es/digitum/bitstream/10201/145846/1/Technical-Tactical%20Performance%20Indicators%20During%20the%20Phases%20of%20Play%20in%203x3%20Basketball.pdf) |
| Attacks ending in a violation or turnover | 11.4% | 298 attacks, Women's World Cup 2023 | [Ramos-Tomás et al. 2024](https://revistaselectronicas.ujaen.es/index.php/JUMP/article/download/9173/9025/64133) |
| Attacks scoring 0 / 1 / 2 points | 67.6% / 21.6% / 10.5% | 315 attacks, 2017 | Ortega 2021 |
| Average possession length | 6.17 s | 315 attacks, 2017 | Ortega 2021 |
| Average possession length | 5.4 s | 84 games, elite German 2020-21 | [Willberg et al. 2023](https://www.iat.uni-leipzig.de/datenbanken/iks/dbb/Record/4082858) |
| Passes per possession | 1.4 | 84 games | Willberg 2023 |
| Last action before the shot: dribble / pass | 53.4% / 41.0% | 315 attacks, 2017 | Ortega 2021 |
| Attacks with at least one 1-on-1 | 56.7% (1-on-1 finished 76.2% of attacks, 44.1% success) | 298 attacks, 2023 | Ramos-Tomás 2024 |
| Inside-arc (1 pt) / outside-arc (2 pt) FG% | 55.7% / 21.3% (men); 51.8% / 28.4% (women) | as above | computed from FIBA event pages |
| Outside-arc share of attempts | 43.0% (men) / 34.7% (women) | as above | same |
| Offensive rebound rate | 35.7% (men) / 29.1% (women) | as above | same |

The 3x3 "2-pointer" arc is 6.75 m, the same as the FIBA three-point line, so its 21-28% is a three-point rate under small-sided defense. Ortega counts every attacking phase (39.4 per game), so its per-attack rates are not directly comparable with the per-possession rows.

**NBA isolations and drives, 2025-26** (Synergy and NBA.com tracking team tables republished by fantasyteamadvice.com, e.g. [isolation PPP](https://fantasyteamadvice.com/nba/stats/team-stats/playtype/team-isolation-points-per-possession?season=2025), [drive passes](https://fantasyteamadvice.com/nba/stats/team-stats/tracking/team-drive-passes-per-game?season=2025); summed across 30 teams by me)

| Measure | Value |
| --- | --- |
| Isolation possessions per team-game | 8.1 (7.2% of play types) |
| Points per isolation possession | 0.93 |
| Isolation FG% | 42.6% |
| Shot attempts per isolation possession | 0.78 |
| Isolations ending in a turnover / free throws / any score | 10.3% / 13.9% / 44.3% |
| Drives per team-game | 48.0 |
| Drives ending in a pass / shot attempt / turnover | 37.8% / 45.5% / 6.5% |
| Drives ending in none of those (free throws and resets; upper bound for a dead dribble) | 10.2%, derived |
| Points per drive | 0.58 |

**Dead-dribble proxies**

| Measure | Value | Source |
| --- | --- | --- |
| 5-second closely guarded violations, NBA 2025-26 | under 0.05 per team-game | [fantasyteamadvice defense tables](https://fantasyteamadvice.com/nba/stats/team-stats/defense/team-shot-clock-violations-per-game?season=2025) |
| Shot clock violations, NBA 2025-26 | 0.67 per team-game, about 0.7% of possessions (my division by pace 98.9) | same |
| Touches in attacking position ending in pass / shot / foul drawn / turnover | 61% / 29% / 6% / 4% | [82games.com](https://www.82games.com/dribbles.htm), about 2005-06, hand-charted |
| Shots by dribbles taken: 0 / 1 / 2 / 3+ | 42% / 17% / 11% / 19% (FG% .484 / .475 / .500 / .457) | same; 6+ dribbles .398 FG% |
| Dribbles per touch / seconds per touch | 2.34 / 3.04 s | NBA tracking 2025-26 via fantasyteamadvice |

**Shot clock use**

| Measure | Value | Source |
| --- | --- | --- |
| NBA average possession / time to shot, 2025-26 | 14.2 s / 11.6 s (9.7 s after a defensive rebound, 15.2 s after a made basket) | [inpredictable possession](https://stats.inpredictable.com/nba/ssnTeamPoss.php), [shot timing](https://stats.inpredictable.com/nba/ssnTeamShot.php) |
| NBA points per 100 possessions by clock used, 2003-04 | 0-10 s 112.3; 11-15 s 102.3; 16-20 s 100.6; 21+ s 91.8 | [82games.com](http://www.82games.com/clock.htm) |
| 3x3 average possession | 5.4-6.2 s of 12 s | rows above |

**1v1 and 2v2 drills** (small-sided game studies; per player per minute unless stated)

| Format | Shots | Turnovers | Sample | Source |
| --- | --- | --- | --- | --- |
| 1v1, 15 x 6 m court | 2.5-2.7 per min | no format effect, values not printed | 10 female U16 players | [Clemente et al. 2021](https://hrcak.srce.hr/file/371682) |
| 2v2, same court | 1.15-1.45 per min | 0.45-0.60 lost balls per min | same | same |
| 2v2 against 4v4 | 15 against 7 per player per game; 20 against 12 dribbles | not reported | 16 elite juniors | [Klusemann et al. 2012](https://core.ac.uk/download/357371684.pdf) |

No study gives possession-level outcomes for true 1v1 or 2v2 half-court play.

### Shot release mechanics and error spread

A skilled three-point shooter releases at about 46-53° and 8.6-8.7 m/s, with a shot-to-shot spread of about 0.09 m/s and 1.2°, which lands about 10 cm deep and 9.5 cm sideways (1 SD) at the rim. Speed error, not angle error, decides most makes near a 45-50° release.

**Release conditions, three-pointers**

| Measure | Value | Subjects | Source |
| --- | --- | --- | --- |
| Release angle | 49.7 ± 2.7° | 12 HS and college men, 75 shots each, 6.75 m | [Slegers, Lee & Wong 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8256521/) |
| Release speed | 8.71 ± 0.14 m/s | same | same |
| Within-player SD of speed / angle | 0.089 m/s (range 0.05-0.13) / 1.2° | same | same; speed SD correlates with 3P% at r = -0.96, angle SD only r = -0.41 |
| Release angle, made vs missed (medians) | 53° vs 48° | 29 recreational men, 10 shots each, 41.7% made | Cabarkapa et al. 2022, Biomechanics 2(3):352-360 |
| Release angle / speed, 72% shooter | 46.1° / 8.61 m/s | Japanese D1 college | [Inaba et al. 2017](https://www.scitepress.org/papers/2017/65055/pdf/index.html) |
| Release angle / speed, 34% shooter | 50.4° / 8.75 m/s | same | same |
| Release height ÷ standing height | 1.19-1.20 | 24 men, stationary 3PT | Cabarkapa, Cabarkapa & Fry 2026, Front Sports Act Living 8:1732293 |
| Release height | guards 2.30 m, forwards 2.52 m, centres 2.23 m | 15 players, 6.40 m | Miller & Bartlett 1996, J Sports Sci 14:243 (secondary, as cited by Kizilhan 2023) |
| Release relative to jump apex | 0.08 ± 0.05 s before apex beyond 5.49 m; 0.04 s after apex inside 3.66 m | 15 made shots, Universiade | [Miller & Bartlett, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/2817/2662) |
| Ball lift to release | 0.57 s (far) / 0.64 s (mid) / 0.68 s (close) | 10 men | [Okazaki & Rodacki 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3737873) |
| Take-off (push-off) time / jump height | 0.18 s / 0.37 m | 20 junior men | Struzik et al. 2014, J Hum Kinet 42:73 |

Several 2D-video studies report three-point release speeds of 6.3-7.0 m/s (Okazaki 2012, Amaro 2025, Miller & Bartlett ISBS). Those are below the physical minimum of about 8.4-8.7 m/s for those distances, so they are left out as measurement errors.

**At the rim**

| Measure | Value | Sample | Source |
| --- | --- | --- | --- |
| Entry angle, made vs missed threes | 45° vs 45°, no difference | 29 recreational men | Cabarkapa 2022 |
| Target entry angle and depth | 45°, 11 in past the front of the rim, centred left-right | Noah's shot database, "hundreds of millions" of shots | [Noah methodology](https://noahbasketball.com/methodology) |
| "Guaranteed make" zone: 45°, ±2 in left-right, 7-14 in depth | 85.2% made | about 50,000 NBA threes a season, 2014-16 | [Daly-Grafstein & Bornn 2019](https://arxiv.org/abs/1808.04871) |
| Depth spread from a ±2° arc error | over 15.5 in at 55°; under 4 in at 45° | Noah, method not given | [Noah on arc](https://noahbasketball.com/blog/the-science-of-shooting-arc) |
| Front-back position SD at the rim, threes | 10.3 cm (mean 5.2 cm long) | 10 college men, 50 shots each | Inaba 2017 |
| Left-right position SD at the rim, threes | 9.5 cm | same | same |
| Front-back / left-right SD, free throws | 9.2 cm / 6.4 cm | same | same |
| Backspin | 1.72 ± 0.33 rev/s (about 103 rpm; range 1.08-2.41) | 26 college players, 25 shots each | Slegers & Love 2022, J Sports Sci, doi 10.1080/02640414.2022.2080164 |
| Backspin, free throws | 0.57 ± 0.10 rev/s | 15 college players | [Mullineaux & Uhl 2009](https://media.isbweb.org/images/conf/2009/data/pdf/47.pdf) |

No made-vs-missed backspin numbers were found. Slegers & Love found that spin-axis tilt, not spin rate, predicts sideways error.

**Effect of a defender on the release**

| Effect | Value | Sample | Source |
| --- | --- | --- | --- |
| Rim error variance, tight (under 4 ft) vs open (over 6 ft) | depth variance +56%, left-right variance +38%, misses biased short | 50,916 NBA threes | Daly-Grafstein & Bornn 2019 |
| Release angle with vs without a 1.95 m defender | 47.0° vs 44.7° | 10 Spanish pros | Rojas et al. 2000, Ergonomics 43:1651 (secondary, via Kambčič 2022) |
| Shot release time, undefended vs defended | 861 ms vs 781 ms; accuracy 58% vs 50% | 12 elite players | [Vickers et al. 2019](https://doi.org/10.3389/fpsyg.2019.02424) |
| Higher obstacle (reach + 40 cm) | entry angle +7.2°, 10.8 points less efficient | 19 elite guards | Kambčič et al. 2022, J Hum Kinet 83:23 |

**Make window from projectile physics** (my calculation, not a source: point-mass flight from a 2.3 m release, rim 3.05 m, 0.4570 m rim, 0.239 m ball, 0.5 ms steps; "swish" means no rim contact; "centre in rim" means the ball's centre passes inside the rim, a loose upper bound that ignores rim bounces)

| Release angle, 7.24 m (NBA) | Speed to rim centre, no drag | Entry angle | Swish speed window | Centre-in-rim speed window | Swish angle window at best speed |
| --- | --- | --- | --- | --- | --- |
| 45° | 8.90 m/s | 38.4° | ±0.020 m/s (±0.22%) | ±0.124 m/s (±1.40%) | -0.8° / +7.6° |
| 50° | 8.89 m/s | 44.6° | ±0.032 m/s (±0.36%) | ±0.127 m/s (±1.43%) | -5.2° / +2.0° |
| 55° | 9.03 m/s | 50.7° | ±0.042 m/s (±0.47%) | ±0.132 m/s (±1.46%) | ±1.0° |

Minimum release speed is 8.87 m/s at 47.6° from 7.24 m, and 8.60 m/s from 6.75 m (FIBA); the 6.75 m windows are nearly the same. The sideways swish limit is about ±10.8 cm at the rim, or ±0.85° of aim. A drag case (Cd 0.5) adds about 0.6 m/s, which overshoots Slegers' measured 8.71 m/s, so the no-drag figures fit real shooters better.

### What this means for a game model

The targets below are my recommendations drawn from the tables above; anything not read straight off a source is marked as an estimate.

**Three-point targets for an average shooter** (NBA-level rating; scale down about 4-5 points for college and about 8 for high school)

| Situation | Target 3P% | Based on |
| --- | --- | --- |
| Catch-and-shoot, 6+ ft | 39-41% | NBA wide open 38.5-39.1%, mostly catch-and-shoot (estimate) |
| Catch-and-shoot, 4-6 ft | 35-36% | NBA open 33.8-35.0% |
| Any, 2-4 ft | 29-30% | NBA tight 29.3-30.3% |
| Any, 0-2 ft | 27-32% | NBA very tight 27.1-32.4% on about 300-400 3PA a season |
| Pull-up, any distance | catch-and-shoot minus 4 points | NBA 33.0-33.8% vs 36.9-37.7% |
| Overall mix | 35-37% (NBA), 33-34% (college) | NBA 36.0-36.6%, NCAA D1 33.8-33.9% |
| Floor for any real level | about 27% | the lowest sourced 3P% bucket |

**Shot noise model** (estimate: my calculation from the make window above and the measured spreads)

- Model each shot as release speed v \~ N(v\*, σv) and aim angle \~ N(0, σa), with release angle error \~ N(0, 1.2°) as a minor term near a 45-50° release.
- Measured lab spread for a good shooter: σv = 0.089 m/s (about 1%), σa about 0.8° (from Inaba's 9.5 cm sideways SD at 7 m).
- Using the loose centre-in-rim window (±0.127 m/s, ±0.23 m sideways), make chance P = \[2Φ(0.127/σv) - 1\] × \[2Φ(0.2285/(7.24 × σa in radians)) - 1\]. Scaling both lab spreads by k gives: k = 1 → 83%; k = 1.5 → 57%; k = 2 → 39%; k = 3 → 20%; k = 4 → 12%.
- So a wide-open real three (39%) behaves like roughly twice the lab spread in game conditions, and 13-19% matches roughly three to four times the lab spread. If ZBall's noise is already near twice the lab spread, look instead for a short bias, missing rim bounces, or release speeds below the 8.6-8.9 m/s minimum.
- Defender effect: multiply depth variance by 1.56 (σ × 1.25) and sideways variance by 1.38 (σ × 1.17) for a defender under 4 ft, and shift the mean short; that is Daly-Grafstein & Bornn's measured change. Optionally raise release angle by about 2° and cut release time by about 80 ms under a close contest (Rojas, Vickers).
- Ratings: map a shooting rating to σv between about 0.05 m/s (best lab shooter) and 0.13 m/s (worst in Slegers' skilled group), then multiply by the in-game factor (about 2) and the contest factor. Speed spread matters far more than angle spread (r = -0.96 against -0.41).
- Release: angle 46-53°, height 1.2 × standing height, about 0.1 s before the jump apex for threes, 0.57 s from ball lift to release, backspin about 1.7 rev/s.

**Zone targets for other shots**: rim 66% (91% open down to 50% with a hand up in the lower paint), short mid 43%, long mid 40%, corner three 39%, above-the-break three 35-36%.

**Possession targets for 1v1 and 2v2 half court** (estimate: 3x3 and NBA isolation are the nearest real data)

| Outcome | Target | Based on |
| --- | --- | --- |
| Shot attempt per possession | 0.72-0.78 | 3x3 0.72-0.77; NBA isolation 0.78 |
| Turnover per possession | 10-19% | NBA isolation 10.3%; 3x3 15.6-19.2% |
| Free throws drawn | about 10-14% | NBA isolation 13.9%; 3x3 0.10 FTA per possession |
| Dribble ended with no pass, shot or turnover | 5-10% at most, followed by a pass or shot within about 1-2 s (estimate) | NBA drives at most 10.2%; 5-second calls under 0.05 per game |
| Points per possession | 0.45-0.60 (3x3 scoring) or 0.90-0.95 (NBA isolation) | 3x3 0.47-0.56; NBA isolation 0.93 |
| Possession length | 5-6 s on a 12 s clock; under 1% shot clock violations | 3x3 5.4-6.2 s; NBA 0.7% of possessions |
| 1v1 shot rate | about 2.5 shots per player per minute of play | Clemente 2021 drills |

At 30-40% forced pickups, ZBall bots are 3-4 times the most generous real proxy. Real handlers who stop dribbling almost always pass (38% of NBA drives and 61% of attacking touches end in a pass), so a bot that picks up should usually pass or shoot rather than hold.

### Gaps and sources

The biggest gaps are a direct dead-dribble rate and true 1v1 possession data; neither appears to be published.

**Not found**

- How often a handler picks up the dribble without passing or shooting, in any league or study.
- Possession-level outcomes for real 1v1 or 2v2 half-court games (only per-minute drill counts exist).
- NBA catch-and-shoot 3P% split by defender distance, shot distribution by dribble count and touch time, and the full FGA and FG% table by shot clock range. All need stats.nba.com, which could not be reached from here.
- Shot clock violations and dribbles per possession in FIBA 3x3.
- Pickup or rec-league 3P%, and a reliable high school figure.
- Made-vs-missed backspin, Brancazio's and Tran & Silverberg's numeric error margins, and the Okazaki, Rodacki & Satern 2015 review (behind a check page).
- Untimed practice 3P% for pros.

**Sources opened**

- NBA tracking totals per player and team: [gabriel1200/player\_sheets](https://github.com/gabriel1200/player_sheets)
- NBA shot-level data: [DomSamangy/NBA\_Shots\_04\_25](https://github.com/DomSamangy/NBA_Shots_04_25)
- [Basketball-Reference, 2024-25 league page](https://www.basketball-reference.com/leagues/NBA_2025.html) and [2023-24](https://www.basketball-reference.com/leagues/NBA_2024.html)
- [Csapo & Raab 2014, PLoS ONE](https://pmc.ncbi.nlm.nih.gov/articles/PMC4256225/)
- [ESPN college box scores, sportsdataverse](https://github.com/sportsdataverse/sportsdataverse-data/releases/tag/espn_mens_college_basketball_team_boxscores)
- [ShotTracker, off-the-dribble vs catch-and-shoot](https://shottracker.com/blog-off-the-dribble-vs-catch-and-shoot-division-i-basketball/)
- [Conte et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6561230), [Boros et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9690679), [Sansone et al. 3x3 review](https://opus.lib.uts.edu.au/bitstream/10453/172582/2/Clean_Manuscript_Review%203x3%20basketball_Revision_1_25_05%5b73%5d.pdf)
- [FIBA 3x3 World Tour LA 2019 team stats](https://worldtour.fiba3x3.com/2019/los-angeles/stats/teams), [Women's Series 2024 team stats](https://womensseries.fiba3x3.basketball/2024/stats/teams)
- [82games.com dribbles](https://www.82games.com/dribbles.htm), [82games.com shot clock](http://www.82games.com/clock.htm)
- [inpredictable possession timing](https://stats.inpredictable.com/nba/ssnTeamPoss.php)
- [Slegers, Lee & Wong 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8256521/), [Okazaki & Rodacki 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3737873), [Inaba et al. 2017](https://www.scitepress.org/papers/2017/65055/pdf/index.html)
- [Daly-Grafstein & Bornn 2019](https://arxiv.org/abs/1808.04871), [Noah methodology](https://noahbasketball.com/methodology)

Papers cited by DOI or journal reference in the tables above were read as abstracts or full text where noted; rows marked secondary were not read in the original.

---

## ZBall Brief 4: Athletic limits by height

Source doc: https://claude.ai/artifact/AjR4yfhbdcxivTVnJYc9jN

Research as of Dec 15, 2026. Covers quickness, strength, wingspan and reach spread, and in-game fatigue, by height band, to finish the rating ceilings.

### How to read this

- **Height** is barefoot. Each band is ±5 cm: 1.65 = 160–170 cm, 1.75 = 170–180, 1.85 = 180–190, 1.95 = 190–200, 2.05 = 200–210, 2.15 = 210–220, 2.25 = 220–230 cm.
- **\[Est\]** marks a value I estimated, with the method next to it.
- **\[DS\]** marks a value read from a copy of the NBA.com combine table (Hugging Face dataset, seasons about 2000–2015) by a language model, not by a script. Treat these as likely but check them before you hard-code them.
- Source IDs (S1, S2…) are listed in full at the end.
- The official NBA.com combine pages could not be read from here (blocked host), so no per-player table was computed from raw data. The biggest single improvement to this brief would be downloading that table and fitting the bands yourself.

### Summary by height band

Typical = drafted-level combine player. Best = best measured value found for that band. Details and sources are in the sections below.

| Band (m) | Lane agility typical / best (s) | Shuttle typical / best (s) | Bench 185 lb typical / best (reps) | Mass typical (kg) | Wingspan 5th–50th–95th (cm) | Standing reach 5th–50th–95th (cm) |
| --- | --- | --- | --- | --- | --- | --- |
| 1.65 | 11.1 \[Est\] / no data | 3.0 \[Est\] / no data | 9 \[Est\] / no data | 67 \[Est\] | 166–176–185 \[Est\] | 211–219–226 \[Est\] |
| 1.75 | 11.1 / 10.44 | 3.0 / 2.88 | 9 / 13 | 75 \[Est\] | 176–186–195 \[Est\] | 225–233–240 \[Est\] |
| 1.85 | 11.1 / 9.65 (9.97 modern) | 3.05 / no reliable value | 9 / 21 (24?) | 84 | 186–196–205 \[Est\] | 239–246–254 \[Est\] |
| 1.95 | 11.25 / 10.08 | 3.05 / 2.64 | 10 / 26 | 93 | 196–206–215 \[Est\] | 253–260–268 \[Est\] |
| 2.05 | 11.7 / 9.99 | 3.1 / 2.58 | 12.5 / 26 (27?) | 106 | 206–216–225 \[Est\] | 266–274–281 \[Est\] |
| 2.15 | 12.2 \[Est\] / 10.82 | 3.15 \[Est\] / 2.69 | 12 / 19 | 119 \[Est\] | 216–226–235 \[Est\] | 280–288–295 \[Est\] |
| 2.25 | 12.6 \[Est\] / 11.19 | 3.2 \[Est\] / 3.01 | no data | 132 \[Est\] | 226–236–245 \[Est\] | 294–301–309 \[Est\] |

The 1.65 band has no NBA combine player at all (shortest found: Nate Robinson, 172 cm). The 2.25 band has about three (Tacko Fall, Zach Edey, Rocco Zikarsky), and only Edey has agility times.

### 1. Quickness

#### 1a. Lane agility (s)

**All-time combine top 5** (S4, verified against the page)

| Rank | Player, year | Time (s) | Barefoot height | Band | Source |
| --- | --- | --- | --- | --- | --- |
| 1 | Jamison Brewer, 2001 | 9.65 | 189 cm \[DS\] | 1.85 | S4, DS |
| 2 | Jordan Bone, 2019 | 9.97 | not found (listed 6'3" in shoes) | 1.85 likely | S4 |
| 3 | Grant Nelson, 2023 | 9.99 | 208 cm (6'10") | 2.05 | S4, S14 |
| 4 | Norris Cole, 2011 | 10.07 | not found | 1.85 likely | S4 |
| 5 | C.J. Leslie, 2013 | 10.19 | 202 cm \[DS\] | 2.05 | S4, DS |

Brewer's 9.65 is 0.32 s clear of anyone else in 25 years. Early-2000s hand timing may not match later electronic timing, so two record values are shown side by side: 9.65 (all-time) and 9.97 (since 2002).

**Best by band**

| Band | Best (player, year, height) | Runner-up | Source |
| --- | --- | --- | --- |
| 1.65 | No data | – | – |
| 1.75 | 10.44 John Lucas III, 2005 (176 cm, 70 kg) \[DS\] | 10.49 Isaiah Thomas, 2011 (175 cm); 10.75 Nate Robinson, 2004 (172 cm) \[DS\] | DS |
| 1.85 | 9.65 Brewer, 2001 (189 cm); modern 9.97 Bone, 2019 (height unverified) | 10.59 Peyton Siva, 2013 (182 cm) \[DS\] | S4, DS |
| 1.95 | 10.08 Maurice Evans, 2001 (194 cm) \[DS\] | 10.22 Devin Booker, 2015 (height not found); 10.42 Zach LaVine, 2014 (194 cm) \[DS\] | S4, DS |
| 2.05 | 9.99 Grant Nelson, 2023 (208 cm, 101 kg) | 10.19 C.J. Leslie, 2013 (202 cm) \[DS\] | S4, S14, DS |
| 2.15 | 10.82 Cody Zeller, 2013 (210 cm, on the 2.05/2.15 edge) \[DS\] | 11.83 Loren Woods, 2001 (215 cm) \[DS\] | DS |
| 2.25 | 11.19 Zach Edey, 2024 (223 cm, 136 kg) | Tacko Fall tested in 2019 but no agility time was found | S13 |

**Typical, by position** (S1, combine 2000–2018, mean ± SD)

| Position | Mean height (cm) | Drafted (n) | Undrafted (n) | Source |
| --- | --- | --- | --- | --- |
| PG | 186.3 | 11.1 ± 0.45 (184) | 11.4 ± 0.57 (507) | S1 |
| SG | 192.5 | 11.2 ± 0.47 (270) | 11.5 ± 0.68 (591) | S1 |
| SF | 198.1 | 11.3 ± 0.49 (253) | 11.6 ± 0.85 (394) | S1 |
| PF | 203.5 | 11.6 ± 0.54 (270) | 11.9 ± 0.71 (581) | S1 |
| C | 207.9 | 11.9 ± 0.63 (183) | 12.3 ± 0.68 (377) | S1 |
| Backcourt, drafted | 194 | 11.15 ± 0.67 (406) | – | S2 |
| Frontcourt, drafted | 208 | 11.67 ± 0.56 (223) | – | S2 |
| All, 10-year summary | 197.7 | 11.1 ± 0.4, range 10.3–12.2 (n not stated) | – | S3 |

The band "typical" values in the summary come from this table. \[Est\] Method: matched each position's mean height to a band, then fitted typical(h) ≈ 11.1 + 0.0015·(h − 186)² for 186–208 cm (fits all five drafted means within 0.05 s). Below 186 cm I held it flat at 11.1, since the shortest players are not slower. Above 208 cm I extrapolated linearly at about +0.05 s per cm, because the curve overshoots badly at 2.25 m.

#### 1b. Shuttle run (s)

The NBA's "modified lane agility" field is the shuttle run, not a separate lane drill (S15 labels Brogdon's 2.64 that way, and DS stores Zeller's shuttle under that field). It has run every year from 2013 to 2025. The 2020 remote combine used a different procedure, so Devon Dotson's 2.22 is excluded (S4).

| Rank | Player, year | Time (s) | Height | Band | Source |
| --- | --- | --- | --- | --- | --- |
| 1 | Grant Nelson, 2025 | 2.58 (on3 called it unofficial) | 208 cm | 2.05 | S4, S14 |
| 2 | Malcolm Brogdon, 2016 | 2.64 | listed 6'5" in shoes; about 193 cm barefoot \[Est: shoes ≈ 2.5 cm\] | 1.95 | S4, S5 |
| 3 | Cody Zeller, 2013 | 2.69 | 210 cm | 2.05/2.15 edge | S4, DS |
| 4 | Frank Jackson, 2017 | 2.70 | not found | – | S4 |
| 5 | Devin Booker, 2015 | 2.75 | not found | – | S4 |

Other band bests: 1.75 band, Tyler Ulis 2016, 2.88 s at 175 cm (S5, S12). 2.25 band, Zach Edey 2024, 3.01 s (S13).

| Typical | Value (s) | n | Source |
| --- | --- | --- | --- |
| All, 10-year summary | 3.0 ± 0.2, range 2.3–3.7 | not stated | S3 |
| Backcourt, drafted | 3.06 ± 0.16 | 131 | S2 |
| Frontcourt, drafted | 3.11 ± 0.18 | 58 | S2 |

By band \[Est, from the backcourt and frontcourt means mapped by height\]: about 3.0 for 1.65–1.85, 3.05 for 1.95, 3.1 for 2.05, 3.15–3.2 for 2.15–2.25.

#### 1c. Reaction time

No study found measures reaction time against height. Splits exist only by position or level, and the position effect is small.

| Measure | Group (n, level) | Value | Source |
| --- | --- | --- | --- |
| Simple visual RT, finger | Athletes incl. basketball (9, national) vs controls (16) | 242 ± 24 ms vs 356 ± 74 ms | S20 |
| Choice visual RT, finger | Same | 356 ± 43 ms vs 467 ± 89 ms | S20 |
| Simple / 2-choice / 4-choice RT | Handball goalkeepers, expert (15) vs novice (15) | 193 / 218 / 281 ms vs 213 / 259 / 321 ms | S21 |
| Whole-body response to a defensive stimulus (includes movement) | Swiss top leagues (8) vs university (8) | 446–736 ms vs 569–840 ms, slower as the stimulus moves from 0° to 90° off centre | S22 |
| RT by position | Brazilian pros (53: 14 G, 25 F, 14 C) | Only one of three tasks differed; centres slowest. No ms values in the abstract | S23 |
| Reactive agility test: total / response / decision time | Australian semi-pro, backcourt vs frontcourt | 2.10 s / 367 ms / 128 ms vs 2.09 s / 368 ms / 129 ms | S3 (Tab 9) |
| Same test, starters vs non-starters | Same | 2.00 s / 308 ms / 111 ms vs 2.18 s / 427 ms / 146 ms | S3 (Tab 9) |
| Reactive Y-agility, dominant leg | Bosnian D1/D2: G / F / C | 1.94 / 1.95 / 2.04 s | S3 (Tab 9) |
| Physiological floor, auditory | Sprinters (9) | Under 100 ms in 20% of starts | S24 |
| Physiological floor, auditory | Finnish national sprinters (7) | Minimum about 80 ms; authors propose an 80–85 ms limit | S25 |

&#91;Est\] Visual RT runs about 20–40 ms slower than auditory, which puts a visual floor near 110–130 ms. This is an inference, not a basketball measurement. Skill level (starters vs bench) moves reactive times far more than position or height does.

### 2. Strength

#### 2a. Bench press, reps at 185 lb (84 kg)

Published 2000–2015 only. 2016 and 2019 have no official results; 2023–2025 list none (S4–S9). DS leaves 2014 blank while S4 lists Patric Young at 25 reps that year.

| Rank | Player, year | Reps | Height | Band | Source |
| --- | --- | --- | --- | --- | --- |
| 1 | Jason Keep, 2003 | 27 | not verified | probably 2.05 | S4, S10, S11 |
| 2= | Joey Graham, 2005 | 26 | 196 cm \[DS\] | 1.95 | S4, S10 |
| 2= | Josh Duncan, 2008 | 26 | 203 cm \[DS\] | 2.05 | S4, S10 |
| 2= | Kenny Adeleke, 2006 | 26 | not found | – | S4, S10 |
| 2= | JP Batista, 2006 | 26 | not found | – | S10 only |
| 6= | Russell Carter 2007, Patric Young 2014, and others | 25 | – | – | S4, S10 |

**Best by band:** 1.75, 13 reps (Nate Robinson, Andre Barrett, Isaiah Thomas) \[DS\]. 1.85, 21 reps (Stanley Burrell 2008, 187 cm) \[DS\]; J.R. Bremer did 24 in 2002 (S10) but his barefoot height was not found. 1.95, 26 (Graham). 2.05, 26 (Duncan), possibly 27 (Keep). 2.15, 19 (Meyers Leonard 2012, 213 cm) \[DS\]. 2.25, no data.

| Typical | Drafted | Undrafted | Source |
| --- | --- | --- | --- |
| PG (186 cm) | 9.1 ± 4.5 | 9.7 ± 5.2 | S1 |
| SG (192.5 cm) | 9.7 ± 4.8 | 10.6 ± 5.4 | S1 |
| SF (198 cm) | 10.5 ± 5.0 | 11.0 ± 5.5 | S1 |
| PF (203.5 cm) | 12.9 ± 5.2 | 12.9 ± 5.4 | S1 |
| C (208 cm) | 12.0 ± 5.0 | 12.2 ± 5.7 | S1 |
| Backcourt / frontcourt, drafted | 9.73 ± 4.81 (345) | 12.03 ± 5.19 (198) | S2 |
| All, 10-year summary | 8.8 ± 4.7, range 0–20 | – | S3 |

Reps peak at power forward and fall off for the tallest players. The tallest show extreme lows: Martynas Andriuskevicius 0 reps at 217 cm, Peter Ramos and others 2 reps \[DS\]. A likely reason is the longer bar path for long arms, so reps understate force for tall players (interpretation, not measured).

#### 2b. Body mass by height

| Position | Drafted (kg) | Undrafted (kg) | Source |
| --- | --- | --- | --- |
| PG (186 cm) | 85.4 ± 6.8 | 81.8 ± 7.3 | S1 |
| SG (192.5 cm) | 91.1 ± 6.5 | 87.7 ± 8.0 | S1 |
| SF (198 cm) | 97.0 ± 6.9 | 94.4 ± 8.5 | S1 |
| PF (203.5 cm) | 105.9 ± 8.2 | 102.3 ± 9.5 | S1 |
| C (208 cm) | 111.5 ± 8.9 | 110.2 ± 12.4 | S1 |

These imply a body mass index of about 24.6 for guards rising to about 25.8 for centres. The band typical values in the summary use mass = BMI × height² with BMI 24.5 up to 1.95 m, 25.3 at 2.05, 25.8 at 2.15 and 26 at 2.25 \[Est\]. That model lands within 1 kg of Tacko Fall (131 kg) and within 4–7 kg of Zach Edey (136–139 kg).

**Extremes by band**

| Band | Lightest | Heaviest | Source |
| --- | --- | --- | --- |
| 1.75 | Tyler Ulis 2016, 67.7 kg (combine weight record low) | Jason Gardner 85.3 kg; Isaiah Thomas 84.4 kg \[DS\] | S11, S12, DS |
| 1.85 | Russ Smith 2014, 72.6 kg (182 cm) \[DS\] | not found | DS |
| 2.05 | not found | Dexter Pittman 2010, 137.3 kg (207 cm) \[DS\] | DS, S11 |
| 2.15 | Zhou Qi 2016, 94.8 kg (S12 gives 219 cm; S5 gives 216 cm) | Aaron Gray 2007, 122.9 kg \[DS\] | S5, S12, DS |
| 2.25 | Rocco Zikarsky 2025, 116.6 kg (221 cm) | Zach Edey 2023, 139.0 kg (222 cm) | S7, S9 |

Sources disagree on the heaviest-ever: S11 gives Pittman and Isaac Haas at 303 lb (137.4 kg) as the joint record, while S7 lists Edey at 306.4 lb (139.0 kg) in 2023.

#### 2c. Force and power

No combine force data is public. These are force-plate countermovement jump (CMJ) studies in pro and college players.

| Group (n, level) | Mass (kg) | Jump (cm) | Peak force (N) | Peak power (W) | Power (W/kg) | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Spanish 1st division (39) | 95.0 | 39.2 | 2471 | 5520 | 57.2 | S26 |
| Spanish 4th division (39) | 88.5 | 36.0 | 2182 | 4718 | 53.8 | S26 |
| Same pool, guards | 82.5 | 38.9 | 2172 | 4763 | 57.7 | S26 |
| Same pool, forwards | 93.0 | 37.2 | 2357 | 5082 | 54.9 | S26 |
| Same pool, centres | 102.3 | 36.6 | 2450 | 5511 | 53.9 | S26 |
| European top-tier, centres (5), 2.08 m | 105.2 | 34.4 | 2497 | 5095 | 46.5 | S27 |
| Pros later NBA-drafted (10) vs not (76) | – | 37.3 vs 37.2 | mean propulsive 2183 vs 1977 | 5719 vs 5140 | no difference per kg | S28 |
| NCAA D1 (12, 219 tests), 197 cm | 94.5 | 41.5 | 2459 → 2545 over a season | – | – | S29 |

S27 also reports guards (n = 15) at 2.03 m and forwards at 1.94 m, which looks like the two labels are swapped, so only its centre row is shown.

Other strength values (S3, Tab 10): bench 1RM 79–112 kg in pro teams and 84–102 kg in NCAA D1; back squat 1RM 119–156 kg in NCAA D1 and 153 ± 26 kg for D1 players who reached the NBA; braking rate of force development about 7,500–8,300 N/s in NCAA D1 (S29). No basketball isometric mid-thigh pull peak force was found.

### 3. Wingspan and standing reach

#### 3a. Large-sample distributions

| Sample | n | Height (cm) | Wingspan (cm) | Reach (cm) | Source |
| --- | --- | --- | --- | --- | --- |
| DraftExpress NBA-scouted men | 2,990 | 195.9 ± 9.1 | 206.7 ± 10.8 | – | S16 |
| Combine, 10-year summary | not stated | 197.7 ± 7.6 | 210 ± 8.6 | – | S3 |
| Combine 2018–19 | – | 196 ± 8 | 210 ± 10 | 261 ± 13 | S17 |
| Drafted backcourt 1999–2018 | 457 | 194 ± 7 | 208 ± 12 | – | S2 |
| Drafted frontcourt 1999–2018 | 262 | 208 ± 4 | 220 ± 6 | – | S2 |

By position (S1, drafted, mean ± SD): PG 186.3 cm tall, wingspan 198.0 ± 7.3, reach 247.8 ± 8.2. SG 192.5, 204.5 ± 6.2, 256.4 ± 6.7. SF 198.1, 209.9 ± 6.6, 264.1 ± 7.6. PF 203.5, 216.0 ± 5.6, 272.0 ± 5.5. C 207.9, 221.4 ± 7.3, 278.2 ± 6.4. Drafted players average about 2 cm more wingspan than undrafted players at the same position.

#### 3b. Regressions

| Model | Fit | Spread | n | Source |
| --- | --- | --- | --- | --- |
| Wingspan on height, NBA-scouted | W = 10.80 + 1.00·H, R² = 0.71 | residual SD ≈ 5.8 cm \[Est: 10.8·√(1 − 0.71)\] | 2,990 | S16 |
| Wingspan on height, US Army men | W = 2.94 + 1.02·H, R² = 0.68 | residual SD ≈ 4.8 cm \[Est, same method\] | 4,082 | S16 (ANSUR II) |
| Reach on height and wingspan (2014 combine, converted to cm) | R = 0.656·H + 0.590·W + 8.47 | not reported; ≈ 3 cm \[Est\] | about 60 | S18 |
| Reach on wingspan only | R = 46.8 + 1.032·W (cm) | residual SE 4.2 cm | 47 | S19 |
| Reach on height, from the 10 position means | R ≈ 1.38·H − 9 | within-position SD 5.5–8.2 cm | – | \[Est, my fit to S1\] |

The slope of wingspan on height is the same in NBA players and soldiers (about 1.0); NBA players simply sit about 5 cm higher (+10.8 vs +5.8 cm) with a slightly wider spread (S16).

**Band percentiles in the summary table** \[Est\]: wingspan mean = H + 10.8, 5th/95th = mean ∓ 1.645 × 5.8 cm, assuming normal residuals. Reach median from R ≈ 1.38·H − 9, 5th/95th = ∓ 7.4 cm (reach SD given height ≈ 4.5 cm, combining the wingspan spread and a 3 cm residual). A second reach fit (S18 with W = H + 10.8, giving 1.246·H + 14.8) agrees within 2 cm up to 1.95 m but runs 6 cm lower at 2.25 m; the first fit matches Fall, Gobert and Bamba better. Bands 1.65 and 2.25 are extrapolations.

#### 3c. Records

| Player, year | Height (cm) | Wingspan (cm) | Ape index (cm) | Reach (cm) | Band | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Tacko Fall, 2019 (combine records for wingspan and reach) | 226.7 | 249.6 | +22.9 | 311.2 | 2.25 | S30 |
| Zach Edey, 2023 | 221.6 | 239.4 | +18.4 | – | 2.25 | S31 |
| Mo Bamba, 2018 | 211.5 (nbadraft.net: 212.7) | 238.8 | +27.3 | 293.4 | 2.15 | S31, S32 |
| Rudy Gobert, 2013 | 214.6 \[DS\] | 235.0 \[DS\] | +20.3 | 292.1 \[DS\] | 2.15 | DS |
| Mark Williams, 2022 | – | – | – | 297.2 (2022 class leader) | 2.15 likely | S33 |
| John Riek, 2008 | 209.6 | 235.6 | +26.0 | – | 2.05 | S31 |
| Doug Wrenn, 2003 (largest ape index found) | 197.5 | 232.4 | +34.9 | – | 1.95 | S31 |
| Nate Robinson, 2004 | 172.1 \[DS\] | 185.4 \[DS\] | +13.3 | 232.4 \[DS\] | 1.75 | DS |
| Isaiah Thomas, 2011 | 174.6 \[DS\] | 187.3 \[DS\] | +12.7 | 232.4 \[DS\] | 1.75 | DS |
| Pierre Jackson, 2013 (smallest combine wingspan) | 176.5 \[DS\] | 177.8 \[DS\] | +1.3 | 228.6 \[DS\] | 1.75 | DS, S34 |
| Sviatoslav Mykhailiuk, 2018 (most negative ape found) | 199.4 | 194.9 | −4.4 | – | 1.95 | S32 |
| Victor Wembanyama (no combine) | 221.0 (team, barefoot) | about 244 (unofficial) | about +23 | not found | 2.25 | S35 |
| Manute Bol (no combine, unverified) | about 229–231 | 259 | about +28 | 318 | 2.25 | S36 |

With the S16 spread, Wrenn sits about +4.2 SD above the mean and Mykhailiuk about −2.6 SD below it. The S16 wingspan-to-height ratio ranges from 0.94 to 1.12.

#### 3d. General population, for context

US Army ANSUR II men (n = 4,082): stature 175.6 ± 6.9 cm, span 181.4 ± 8.5 cm (S16). Standing grip reach (to the centre of the fist) 5th / 50th / 95th: 197.3 / 213.9 / 233.4 cm, SD 9.8 cm (S37). Fingertip reach would be about 8–10 cm higher \[Est from hand length\], or about 1.27 × stature, against about 1.33 × height for combine players (S1).

### 4. Endurance: in-game drop in speed and jump

No public NBA speed-by-quarter data was found. These come from tracking and time-motion studies plus pre/post-game tests.

| Measure | Sample, level | Value | Source |
| --- | --- | --- | --- |
| High-intensity activity, % of live time, by quarter | Elite U19 (18, 6 play-off games) | 17.6 → 16.5 → 16.7 → 13.6 (about −22% Q1 to Q4). Guards 19.2 → 14.3, forwards 18.0 → 14.1, centres 15.6 → 12.5 | S38 |
| Heart rate by quarter | Same | 173 / 173 / 173 / 167 bpm; 91% of max over the match | S38 |
| Sprints and jumps per game | Same | Sprints G 67, F 56, C 43; jumps 41 / 41 / 49 | S38 |
| Peak 1-minute demands, Q1 vs Q4 | Elite juniors (13, 270 quarters) | Distance 139.8 → 129.1 m (−7.7%); high-speed running −21%; 5-min high-speed running −27%; accelerations no significant change | S39 |
| Second half vs first half | Junior starters (10) | Sprint count −23%; high-intensity activity −13%; repeated-sprint time 2.1–2.9% slower after the match | S40 |
| Distance by quarter | Professional (5) | 1653 / 1591 / 1531 / 1504 m (−9%) | S41 |
| Distance per playing minute, Q1 → Q4 | Youth | Guards 80.5 → 70.0, forwards 78.9 → 69.2, centres 73.5 → 64.2 m/min (about −13%) | S41 |
| Max speed in a game | Semi-pro (1 game) | Guards 6.6, forwards 6.2, centres 5.9 m/s | S41 |
| Jump height, pre vs post game | Pros (8) | No significant change | S42 |
| Jump height, pre vs post simulated 3x3 tournament | National team (7) | 44.4 → 43.5 cm (−2%) | S43 |
| Jump height after repeated-sprint drill | Pros (12) | 43.2 → 37.6 cm (−9 to −12%) | S44 |
| Jump height after repeated sprints, recovery | Recreational (25) | −5.8% at 2 min, −3.4% at 15 min | S45 |
| Recovery after a match | Review, 44 studies / review | Sprint impaired up to 24 h, jump up to 48 h | S46, S47 |
| NBA average speed (SportVU) | 2013–14 season, 548 player records | Offence 7.0–7.4 km/h; defence 5.9–6.3 km/h | S48 |

Sources disagree on size, and the split is by setting: real games move jump height 0 to −2%, while lab repeated-sprint protocols drop it 6–12%. How much players run at high intensity drops far more clearly (−8 to −27% Q1 to Q4) than their best single effort does. One NBA study (arXiv 2112.14649) found in-game exertion explained under 1% of variation in performance.

### 5. Gaps

- **1.65 m band:** no combine data at any test. Every value there is extrapolated.
- **2.25 m band:** one player (Edey) with agility and shuttle times; no bench data.
- **Barefoot heights missing** for several record holders: Bone, Cole, Booker, Brogdon, Bremer, Keep. Their bands are inferred from listed heights in shoes.
- **No raw per-player fit.** The official NBA.com combine tables could not be read here; band percentiles for wingspan and reach are derived from a regression, not counted directly.
- **Reaction time by height** does not exist in the literature found; only by position.
- **Force:** no combine force-plate or isometric pull data is public, and no NBA force tables from P3 or Sparta were found.
- **Fatigue:** no NBA quarter-by-quarter speed data; most quarter splits are from junior or semi-pro players.

### 6. What this means for a game model

These are the formulas I'd start from. h is barefoot height in cm.

**Lane agility (s), lower is better**

- Typical: 11.1 for h ≤ 186; 11.1 + 0.0015·(h − 186)² for 186–208; 11.83 + 0.05·(h − 208) above 208. SD ≈ 0.5.
- Ceiling (rating 99 at the best-suited height): 9.97 s (modern record) across about 180–208 cm. Above 208 cm, raise the ceiling by about 0.08 s per cm, so about 10.6 at 2.15 m and 11.2 at 2.23 m (Edey). Below 180 cm, the 10.4 s record reflects only a handful of players, so I'd keep the ceiling near 10.0–10.2 rather than penalise short players.
- If you want Brewer's 9.65 in the game, treat it as a one-off outlier above 99.

**Shuttle (s):** typical 3.0 + 0.004·max(0, h − 195); ceiling 2.58 at about 2.05 m, 2.64 near 1.95 m, about 3.0 at 2.25 m.

**Reaction time:** independent of height. Simple RT 190–250 ms for trained players, choice RT 280–360 ms, hard floor about 110–130 ms for visual cues. Let skill, not size, drive it. Reactive agility totals run about 5% slower for centres, which your movement model already produces through slower steps.

**Strength**

- Convert bench reps to a 1RM with the Epley formula: 1RM ≈ 84 kg × (1 + reps/30). Typical 10 reps ≈ 112 kg; the 27-rep record ≈ 160 kg. Epley loses accuracy above about 10 reps, so treat the top end as approximate.
- Typical reps: 9 for guards rising to about 12.5 at 2.05 m, flat or slightly lower above that. Ceiling: about 26 reps from 1.95 to 2.05 m, about 20 at 2.15 m and below 1.85 m, about 13 at 1.75 m.
- For push force in post-ups, peak CMJ force of 2,200–2,500 N (23–27 N/kg) is a defensible base, scaling with mass.

**Body mass:** mass = BMI × (h/100)², with BMI 24.5 up to 195 cm rising to about 26 at 225 cm; SD about 8 kg. Plausible range per band is about ±15 kg around that, for example Ulis at 68 kg and Edey at 139 kg.

**Wingspan:** W = h + 10.8 + 5.8·z. Use z from −1.645 to +1.645 for the 5th to 95th percentile. Real extremes run from z ≈ −2.6 (Mykhailiuk, −4.4 cm) to z ≈ +4.2 (Wrenn, +34.9 cm), so clamp z to about −2.7 to +4.3.

**Standing reach:** R = 0.656·h + 0.590·W + 8.47, ± about 3 cm. This keeps reach consistent with the wingspan you rolled. Check point: Tacko Fall gives 309 cm against a measured 311 cm.

**Stamina**

- Fatigue should mainly cut how often and how long players run hard, not their single best effort: plan on −10 to −25% in high-speed running from Q1 to Q4 at full minutes.
- Per-effort caps: sprint speed about −2 to −3% and vertical 0 to −2% at end-of-game fatigue. Repeated hard efforts without rest (dense 1v1 play) can push vertical down 6–12%, recovering to about −3% within 15 minutes.
- Centres start with lower high-intensity output (about 15–16% of live time vs 18–19% for guards) and lose a similar share.

### Sources

- S1: Cui et al. 2019, Frontiers in Psychology 10:2359, combine 2000–2018 by position — https://pmc.ncbi.nlm.nih.gov/articles/PMC6820507
- S2: Drafted frontcourt vs backcourt, 1999–2018 — https://pmc.ncbi.nlm.nih.gov/articles/PMC7601684
- S3: Review with 10-year combine summary (Tab 3), reactive agility (Tab 9), 1RM strength (Tab 10) — https://pmc.ncbi.nlm.nih.gov/articles/PMC9213321
- S4: Topend Sports, all-time combine bests since 2000 — https://topendsports.com/sport/basketball/testing-draft-results.htm
- S5: Topend Sports 2016 results — https://www.topendsports.com/sport/basketball/testing-draft-results-2016.htm
- S6: Topend Sports 2019 results — https://www.topendsports.com/sport/basketball/testing-draft-results-2019.htm
- S7: Topend Sports 2023 results — https://www.topendsports.com/sport/basketball/testing-draft-results-2023.htm
- S8: Topend Sports 2024 results — https://www.topendsports.com/sport/basketball/testing-draft-results-2024.htm
- S9: Topend Sports 2025 results — https://www.topendsports.com/sport/basketball/testing-draft-results-2025.htm
- S10: Combine bench press list — https://thebarbell.com/nba-combine-bench-press/
- S11: Wikipedia, NBA draft combine — https://en.wikipedia.org/wiki/NBA\_draft\_combine
- S12: CBS Sports on Tyler Ulis and Zhou Qi — https://www.cbssports.com/nba/news/at-opposite-extremes-tyler-ulis-and-zhou-qi-test-the-limits-of-nba-size
- S13: Bleacher Report, Zach Edey 2024 combine — https://bleacherreport.com/articles/10121208-zach-edey-nba-combine-2024-measurements-analysis-and-impressions
- S14: On3, Grant Nelson shuttle record — https://www.on3.com/pro/news/grant-nelson-sets-nba-combine-record-in-shuttle-run
- S15: 247Sports, 2016 strength and agility results — https://247sports.com/nba/cleveland-cavaliers/ContentGallery/official-results-of-the-nba-combine-strength-and-agility-testing-45334380/
- S16: Monson et al. 2018, wingspan and height in NBA prospects and ANSUR II — https://core.ac.uk/download/232707358.pdf
- S17: Combine 2018–19 values as cited — https://pmc.ncbi.nlm.nih.gov/articles/PMC7241640
- S18: Standing reach regression, 2014 combine — https://sportemind.wordpress.com/2014/05/22/standing-reach/
- S19: Textbook reach-on-wingspan example (n = 47) — https://www.studocu.com/en-us/messages/question/2804934/standing-reach-in-the-nba-standing-reach-measures-how-high-someone-can-reach-with-their-hands
- S20: Simple and choice RT in athletes — https://pmc.ncbi.nlm.nih.gov/articles/PMC11207928
- S21: Handball goalkeeper RT — https://pmc.ncbi.nlm.nih.gov/articles/PMC4915076
- S22: Whole-body defensive response — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10858043/
- S23: Brazilian NBB RT by position — https://repositorio.unesp.br/handle/11449/213666
- S24: Sprint starts and minimum auditory RT — https://repository.lboro.ac.uk/articles/journal\_contribution/Sprint\_starts\_and\_the\_minimum\_auditory\_reaction\_time/9629570
- S25: World Athletics, sprint start research — https://worldathletics.org/news/news/iaaf-sprint-start-research-project-is-the-100
- S26: Spanish 1st vs 4th division CMJ — https://pmc.ncbi.nlm.nih.gov/articles/PMC12121892
- S27: European top-tier CMJ by position — https://pmc.ncbi.nlm.nih.gov/articles/PMC10398786/
- S28: NBA-drafted vs not, force plate — https://ro.ecu.edu.au/ecuworks2022-2026/8883
- S29: NCAA D1 season force-plate monitoring — https://pmc.ncbi.nlm.nih.gov/articles/PMC10529540/
- S30: NBA.com, combine top measurements — https://www.nba.com/news/nba-draft-combine-top-measurements-prospects
- S31: NBA.com, largest combine wingspans — https://api-hub.nba.com/news/nba-draft-combine-largest-wingspans
- S32: nbadraft.net 2018 measurement analysis — https://www.nbadraft.net/2018-nba-draft-combine-measurement-analysis
- S33: Topend Sports 2022 results — https://www.topendsports.com/sport/basketball/testing-draft-results-2022.htm
- S34: FanSided, combine extremes — https://fansided.com/nba/the-biggest-and-smallest-vertical-leaps-winspans-and-more-in-nba-draft-combine-history
- S35: NBA.com, Wembanyama official height; SI on wingspan — https://www.nba.com/news/victor-wembanyama-officially-listed-at-7-foot-3-5-inches-tall ; https://www.si.com/nba/2023/06/22/victor-wembanyama-wingspan-height-projected-no-1-nba-draft-pick-san-antonio-spurs
- S36: Wikipedia, Manute Bol — https://en.wikipedia.org/wiki/Manute\_Bol
- S37: ANSUR II summary tables (NC State Ergonomics Center) — https://ergocenter.ncsu.edu/wp-content/uploads/sites/358/2026/02/01-Anthropometry-Summary-Tables.pdf
- S38: Ben Abdelkrim et al., U19 time-motion — https://pmc.ncbi.nlm.nih.gov/articles/PMC2658931
- S39: Peak demands Q1 vs Q4, elite juniors — https://pmc.ncbi.nlm.nih.gov/articles/PMC9039040/
- S40: Official match and repeated-sprint ability in juniors — https://pureportal.bcu.ac.uk/en/publications/the-effect-of-an-official-match-on-repeated-sprint-ability-in-jun/
- S41: Review of basketball activity demands — https://pmc.ncbi.nlm.nih.gov/articles/PMC7058381
- S42: Pro CMJ pre vs post game — https://lida.sport-iat.de/ta/Record/4089852?lng=en
- S43: 3x3 national team tournament CMJ — https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2024.1447343/pdf
- S44: Pro CMJ after repeated sprints — https://pmc.ncbi.nlm.nih.gov/articles/PMC8805359
- S45: Recreational CMJ after repeated sprints — https://pmc.ncbi.nlm.nih.gov/articles/PMC10351699
- S46: Systematic review of post-match fatigue — https://pubmed.ncbi.nlm.nih.gov/39374409/
- S47: Edwards et al. 2018, fatigue in basketball — https://pmc.ncbi.nlm.nih.gov/articles/PMC5969183
- S48: NBA SportVU speed, 2013–14 — https://pmc.ncbi.nlm.nih.gov/articles/PMC4501835
- DS: NBA.com combine table copy (Hugging Face, Haleshot/nba-history) — https://huggingface.co/datasets/Haleshot/nba-history

---

# Motion briefs

## Brief 1: Gait parameters as a function of speed

Source doc: https://claude.ai/artifact/VpawJMSPXfFvAYQZVydkCu

Dec 15, 2026 @CJ

### Summary

Most placeholders have the right shape, but seven need changing: the cadence formula, the walk-to-run blend, running pelvis bounce, pelvis roll, thorax rotation, toe-off foot angle and sprint swing clearance.

Biggest corrections:

- **Cadence:** one straight line can't cover walking and running. It is 8–19% too high in slow walking, 6–11% too low at 2.5–3 m/s and 6–13% too high above 5 m/s. Use a separate walking power law and a running curve (section 1).
- **Walk-to-run:** people switch gait at a Froude number near 0.45 (about 2.0–2.1 m/s for your 0.972 m leg), and duty factor jumps in one or two steps. A 1.9–3.2 m/s parameter blend has no support.
- **Pelvis roll goes the wrong way:** it is about ±0.035 rad walking and ±0.12–0.14 rad running, roughly 3–4 times larger, not smaller.
- **Thorax:** walking thorax yaw is smaller than the placeholder and shrinks with speed. In running, the thorax turns nearly in phase with the pelvis; the counter-rotation comes from the arms.
- **Toe-off foot angle:** healthy adults reach about 70° (1.22 rad) between foot and ground, not 0.45–0.7 rad.
- **Sprint swing clearance:** the heel rises to about 0.42–0.52 × H in sprinting (computed), so 0.24 × H is jog-level.
- **Running pelvis bounce:** about ±0.026 × H at 3 m/s, falling to about ±0.011 × H at top speed, rather than a fixed ±0.020 × H.

Main gaps: no measured swing heel height in running, no full-cycle sprint pelvis and thorax ranges, no jogging arm data, and no walking trunk lean against speed. Several figures below are computed from published numbers and are marked **\[computed\]** with the method.

Notation: H = body height, L = leg length (≈ 0.53 × H), g = 9.81 m/s², v = speed, Froude number Fr = v²/(gL), dimensionless speed v\* = v/√(gL), dimensionless cadence f\* = f/√(g/L). Cadence f is in steps per second (two steps per stride). Duty factor (DF) = one foot's contact time ÷ stride time. "±" means half the peak-to-peak range.

### 1. Cadence and step length against speed

Walking cadence follows a Froude-scaled power law; running cadence rises slowly to about 7 m/s and then steeply, while step length levels off near 2.0–2.25 m (about 2.2 × L).

*Chart: The straight-line placeholder misses measured cadence by up to 19% (31 study means from the tables below (8 studies, 0.9–10.6 m/s); lines computed from the placeholder and the recommended laws for a 0.93 m leg)*

**Walking**

| Speed (m/s) | Cadence (steps/s) | Step length (m) | Placeholder error | n, population | Source |
| --- | --- | --- | --- | --- | --- |
| 0.89 / 1.12 / 1.34 / 1.56 / 1.79 / 2.01 / 2.24 | 1.60 / 1.76 / 1.89 / 2.03 / 2.15 / 2.33 / 2.44 | 0.56 / 0.64 / 0.71 / 0.77 / 0.83 / 0.86 / 0.92 **\[computed: v ÷ f\]** | +19 / +13 / +9 / +6 / +3 / −2 / — % | 76 adults aged 21–40 (38 M, 38 F), treadmill, H 1.707 m; n falls to 34 at 2.01 and 7 at 2.24 m/s | [Tudor-Locke et al. 2019, CADENCE-adults](https://pmc.ncbi.nlm.nih.gov/articles/PMC6337834) |
| 0.93 / 1.31 / 1.61 / 1.86 (Fr 0.1 / 0.2 / 0.3 / 0.4) | 1.68 / 1.93 / 2.10 / 2.24 **\[computed from stride ÷ L\]** | stride/L = 1.26 / 1.54 / 1.74 / 1.89 | +16 / +8 / +4 / +2 % | 10 adults (5 M, 5 F), treadmill, L 0.88 m | [Donelan & Kram 1997](https://www.sfu.ca/locomotionlab/assets/dynsimwalk1997.pdf) |
| 1.0 | 1.66 | stride 1.16–1.20 | +16 % | 8 men, treadmill | [Nilsson & Thorstensson 1987 (abstract)](https://ngdc.cncb.ac.cn/openlb/publication/OLB-PM-03565038) |
| Fitted law | — | s/L = 1.22 · v\*^0.54 | — | 14 young adults, overground, L 0.954 m | [Collins & Kuo 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3756042) |
| Pooled fit **\[computed: log–log regression of the Tudor-Locke and Donelan & Kram points\]** | f\* = 0.82 · v\*^0.43 | s/L = 1.22 · v\*^0.57 | — | 10 points | this brief |

The pooled fit and Collins & Kuo's independent law agree closely: at 1.0 / 1.4 / 2.0 m/s they give 1.65 / 1.91 / 2.23 and 1.57 / 1.84 / 2.16 steps/s respectively.

**Running and sprinting**

| Speed (m/s) | Cadence (steps/s) | Step length (m) | Placeholder error | n, population | Source |
| --- | --- | --- | --- | --- | --- |
| 2.5 / 3.0 / 3.5 / 4.0 / 4.5 / 5.0 | 2.70 / 2.80 / 2.88 / 3.00 / 3.10 / 3.22 | 0.93 / 1.07 / 1.22 / 1.34 / 1.46 / 1.56 | −11 / −8 / −5 / −3 / 0 / +1 % | 47 recreational runners (37 M, 10 F), treadmill, H 1.77 m; rearfoot strikers shown, forefoot within ±0.05 steps/s | [Ekizos, Santuz & Arampatzis 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8593104) |
| 2.5 / 3.06 / 3.61 | 2.70 / 2.77 / 2.86 **\[computed: 1 ÷ (contact + flight)\]** | — | −10 / −6 / −2 % | 115 recreational runners (87 M, 28 F), treadmill | [Patoz et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9760857) |
| 3.49 / 5.17 / 6.96 / 8.99 | 2.62 / 2.94 / 3.50 / 4.36 **\[computed: 2 × stride frequency\]** | 1.31 / 1.71 / 2.00 / 2.05 | +5 / +13 / +12 / +6 % | 9 experienced runners (5 M, 4 F; 7 at top speed), overground, H 1.76 m, L 0.93 m | [Dorn, Schache & Pandy 2012, Table 2](https://cob.silverchair.com/jeb/article-pdf/215/11/1944/1445059/1944.pdf) |
| 8.0 | 3.90 | stride 4.10 | +10 % | 8 men, treadmill | [Nilsson & Thorstensson 1987 (abstract)](https://ngdc.cncb.ac.cn/openlb/publication/OLB-PM-03565038) |
| 3.1–10.0 (fit) | f = 0.31v + 1.58 | — | 0 to +2 % (the placeholder nearly equals this line) | 40 (20 M, 20 F), sprinters, team-sport and recreational, overground | [Clark, Meng & Stearne 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7595692) |
| 7.67 / 8.44 / 9.37 (top speed by group) | 3.83 / 4.14 / 4.34 | 2.00 / 2.04 / 2.17 | +8 / +6 / +8 % | 50 male club to sub-elite sprinters, H 1.79 m | [Paradisis et al. 2019](https://eprints.glos.ac.uk/7917/1/7917%20Bissas%20%282019%29%20Sprint%20mechanical%20differences%20at%20maximal%20running%20speed.pdf) |
| 9.58 F / 10.59 M (top speed) | 4.62 / 4.71 | 2.08 / 2.25 | +8 / +9 % | 38 elite US 100 m sprinters | [Murphy et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8580521) |
| Pooled fit **\[computed: quadratic through all rows above\]** | f\* = 0.744 + 0.068 v\* + 0.0407 v\*² | v ÷ f | spread between studies about ±6 % | — | this brief |

Placeholder error = (placeholder − measured) ÷ measured, with the placeholder scaled to each sample's leg length **\[computed\]**.

Treadmill recreational runners (Ekizos, Patoz) use about 10 % higher cadence at 3.5 m/s than Dorn's overground runners (2.88 against 2.62 steps/s). Both are real; the pooled fit sits between them. Clark's all-speeds line is fitted only from 3.1 m/s up and averages across sprinters and recreational runners, which is why it matches the placeholder yet misses both the slow-running and top-speed data.

**How speed is shared out:** below about 7 m/s, runners go faster mostly by lengthening steps; above 7 m/s step length levels off at about 2.0–2.25 m and cadence takes over (Dorn 2012).

**Scaling with body size:** Froude scaling (cadence ∝ √(g/L)) holds for walking (Donelan & Kram 1997; Collins & Kuo 2013). For running, normalised cadence clusters tightly (f\* ≈ 0.80–0.84, SD 0.04; Patoz 2022), and youth runners with longer legs use lower cadence at the same speed ([Taylor-Haas et al. 2022](https://digitalcommons.memphis.edu/facpubs/18453)). Your √(0.972 / L) factor is the right form; keep it.

### 2. Duty factor and flight time against speed

Duty factor falls from about 0.66 in slow walking to 0.57 just before the switch, jumps to about 0.42 on the first running steps, then falls to about 0.24 at 9 m/s and 0.21 at 10.6 m/s. Flight time per step rises to about 0.13–0.15 s by 5 m/s and stays there to top speed.

| Speed (m/s) | Duty factor | Contact per step (s) | Flight per step (s) | n, population | Source |
| --- | --- | --- | --- | --- | --- |
| 0.25 / 0.5 / 0.75 / 1.0 | 0.77 / 0.71 / 0.68 / 0.66 | — | 0 | 10 adults | [Donelan & Kram 1997](https://www.sfu.ca/locomotionlab/assets/dynsimwalk1997.pdf) |
| 0.93 / 1.31 / 1.61 / 1.86 (Fr 0.1–0.4) | 0.66 / 0.64 / 0.63 / 0.62 | — | 0 | same | same |
| last walking step before switch (≈ 2.1) | 0.55–0.58 | — | 0 | 20 women | [Segers et al. (manuscript)](https://core.ac.uk/download/55792124.pdf) |
| first running step after switch | 0.41–0.43 | — | — | same | same |
| 2.5 / 5.0 | 0.41 / 0.32 rearfoot; 0.37 / 0.29 forefoot **\[computed: paper's contact ÷ step time, halved\]** | 0.307 / 0.198 rearfoot; 0.270 / 0.184 forefoot | 0.063 / 0.113 rearfoot; 0.096 / 0.132 forefoot | 47 recreational runners | [Ekizos et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8593104) |
| 2.5 / 3.06 / 3.61 | 0.377 / 0.347 / 0.326 | 0.279 / 0.250 / 0.228 | 0.092 / 0.111 / 0.122 | 115 recreational runners | [Patoz et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9760857) |
| 3.49 / 5.17 / 6.96 / 8.99 | 0.32 / 0.28 / 0.25 / 0.26 **\[computed\]** | 0.243 / 0.188 / 0.145 / 0.118 | 0.14 / 0.15 / 0.14 / 0.11 **\[computed: step time − contact\]** | 9 experienced runners | [Dorn et al. 2012](https://cob.silverchair.com/jeb/article-pdf/215/11/1944/1445059/1944.pdf) |
| 7.67 / 8.44 / 9.37 | 0.26 / 0.26 / 0.23 **\[computed\]** | 0.134 / 0.124 / 0.107 | 0.127 / 0.118 / 0.124 | 50 male sprinters | [Paradisis et al. 2019](https://eprints.glos.ac.uk/7917/1/7917%20Bissas%20%282019%29%20Sprint%20mechanical%20differences%20at%20maximal%20running%20speed.pdf) |
| 9.58 F / 10.59 M | 0.22 / 0.21 **\[computed\]** | 0.095 / 0.090 | 0.123 / 0.124 | 38 elite sprinters | [Murphy et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8580521) |
| 3.1–10 (fit) | — | Tc = 0.78 · v^−0.89 | — | 40 | [Clark et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7595692) (exponent sign reconstructed from garbled web text; checks against Dorn within 5 %) |
| 2.5–10.6 (pooled fit) **\[computed: power-law fit to the rows above\]** | — | Tc = 0.626 · v^−0.775 (within about 10 %) | — | — | this brief |

Clark's fit overstates contact time below 3 m/s (0.345 s against a measured 0.27–0.31 s at 2.5 m/s), so the pooled fit is the safer choice across the whole range.

The placeholders hold up well here: 0.62 is right for mid-speed walking and 0.40 for slow running at 2.5 m/s. Only the 9 m/s value is high: measured duty factor there is about 0.23–0.26, so use 0.24.

### 3. Walk-to-run transition

People switch from walking to running at about 1.85–2.15 m/s, a Froude number near 0.45, and the switch is done within one or two steps.

| Walk→run (m/s) | Run→walk (m/s) | Froude number | n, protocol | Source |
| --- | --- | --- | --- | --- |
| 1.98 | — | 0.45 (reported) | 9 (7 M, 2 F), L 0.89 m; treadmill, 0.1 m/s steps of 30 s | [Kram, Domingo & Ferris 1997](https://cob.silverchair.com/jeb/article/200/4/821/7425/Effect-of-reduced-gravity-on-the-preferred-walk) |
| 1.88 (range 1.30–2.55), pooled | "somewhat lower" | ≈ 0.37 **\[computed, L ≈ 0.97 m\]** | 18 men; treadmill at ±0.05–0.11 m/s²; transition speed tended to rise with leg length | [Thorstensson & Roberthson 1987 (abstract)](https://scilit.com/publications/2fcdc6ab0cc85657ffb4c87f7ee78130) |
| 1.93 ± 0.14 | 1.85 ± 0.10 | 0.43 / 0.40 **\[computed, L 0.88 m\]** | 8–9 of 11 (6 M, 5 F) | [Hreljac et al. 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC3778697) |
| 2.10–2.16 | 2.12–2.19 | 0.50 / 0.53 **\[computed, L 0.914 m\]** | 20 women; treadmill at ±0.05–0.1 m/s² | [Segers et al. (manuscript)](https://core.ac.uk/download/55792124.pdf) |
| 1.84 | 1.79 | — | 5 men | [Hagio, Fukuda & Kouzaki 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4322718) |
| mixes of walking and running at average speeds of 1.9–3.0 | — | — | 14 (11 M, 3 F), overground trials over hundreds of metres; the running share rises gradually with average speed | [Baker, Long & Srinivasan, preprint](https://arxiv.org/html/2501.00720v3) |

**How abrupt it is** (Segers et al., walk→run at 0.05–0.1 m/s²):

| Measure | Last walk step | Transition step | First run step |
| --- | --- | --- | --- |
| Duty factor | 0.55–0.58 | 0.46–0.47 | 0.41–0.43 |
| Cadence (steps/s) | 1.87–1.96 | 2.37–2.41 | 1.97–2.04 |
| Step length (m) | 1.09–1.12 | 0.87–1.12 | 1.04–1.09 |

Duty factor changes as a step, while cadence and step length stay nearly continuous apart from one short, quick transition step. Run→walk mirrors this, with duty factor rising from about 0.46 to 0.55 on the transition step.

**Hysteresis is small and its sign varies:** run→walk is 0.05–0.08 m/s lower in Hreljac and Hagio, "somewhat lower" in Thorstensson, and 0.01–0.07 m/s higher in Segers.

**Sources disagree on walking cadence near the switch:** Segers' last walking step at about 2.1 m/s runs at 1.9 steps/s, while steady treadmill walking at 2.0 m/s runs at 2.33 steps/s (Tudor-Locke 2019). Both are shown because accelerating walkers may stretch their steps before switching.

The placeholder 1.9–3.2 m/s blend is too wide if it blends parameters. The only support for a wide band is Baker et al.: overground, people mix whole walking and running bouts between about 1.9 and 3.0 m/s, but each step is still clearly one gait or the other.

### 4. Vertical movement of the pelvis and centre of mass

Walking bounce grows with speed, from about ±0.010 × H at 1 m/s to ±0.015 × H at 2.2 m/s. Running bounce is largest when jogging, about ±0.025 × H, and shrinks to about ±0.012 × H at top speed.

| Gait, speed (m/s) | Peak-to-peak (cm) | ± as fraction of H | n, population | Source |
| --- | --- | --- | --- | --- |
| Walk 1.0 | ≈ 3.4 **\[computed: linear interpolation of the next two rows\]** | ≈ 0.010 | — | — |
| Walk 1.35 (preferred) | 3.89 ± 1.15 (sacrum) | 0.0115 **\[computed: ÷ mean H\]** | 26 adults (12 M, 14 F), H 1.69 m | [Pelvic breadth and locomotor kinematics in human evolution, Anat Rec 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC6560644) |
| Walk 2.19 (fastest walk) | 5.03 ± 1.46 (sacrum) | 0.0149 **\[computed\]** | same | same |
| Run 2.78 | 9.14 experts / 8.23 novices (whole-body CoM) | 0.025 / 0.022 **\[computed\]** | 25 male runners, H 1.80–1.83 m | [Fadillioglu et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9687194) |
| Run 4.17 | 9.51 / 8.14 | 0.026 / 0.022 **\[computed\]** | same | same |
| Run 2.8 → 5.0, drop during contact only | 7.5 → 5.9 **\[computed from the paper's slope of −0.20 cm per km/h\]** | — | 10 elite + 10 trained men | [Burns et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8131362) |
| Sprint 7.67 (top speed, slower group) | ≈ 5.2 **\[computed, see below\]** | 0.015 | 50 male sprinters, H 1.79 m | [Paradisis et al. 2019](https://eprints.glos.ac.uk/7917/1/7917%20Bissas%20%282019%29%20Sprint%20mechanical%20differences%20at%20maximal%20running%20speed.pdf) |
| Sprint 9.37 (top speed, faster group) | ≈ 4.3 **\[computed\]** | 0.012 | same | same |

**How the sprint rows were computed:** Paradisis reports contact and flight times but not bounce. The standard sine-wave spring-mass model turns those into a contact drop (Fmax/mg = (π/2)(tf/tc + 1); drop = Fmax·tc²/(mπ²) − g·tc²/8) plus a flight rise of g·tf²/8. This gives 2.45 + 1.89 cm at 9.37 m/s and 3.26 + 1.98 cm at 7.67 m/s. These are model estimates, not measurements.

Other studies agree on the direction: walking bounce rises with speed ([Wurdeman et al. 2017](https://www.nature.com/articles/s41598-017-17532-6.pdf), n = 10; [Dewolf et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6842866), n = 10), and running bounce falls with speed between 8 and 14 km/h ([Meyer et al. 2023](https://infoscience.epfl.ch/record/303314/files/a-2044-4805.pdf), n = 29).

**Timing:**

- **Walking:** the centre of mass rises through early single support and falls in late single support, so it peaks near mid-stance (about 30 % and 80 % of the stride) and bottoms out just after each heel strike, during double support ([Tesio & Rota 2019](https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2019.00999/full); [Adamczyk & Kuo 2009](https://cob.silverchair.com/jeb/article-pdf/1558857/2668.pdf)). The stride percentages are inferred.
- **Running:** the lowest point falls mid-contact, when vertical force peaks, and the highest point falls mid-flight ([Schepens, Willems & Cavagna 1998](https://pmc.ncbi.nlm.nih.gov/articles/PMC2231007)). Above about 3 m/s (11 km/h), flight lasts longer than contact.

Both placeholder timings are right. The walking amplitude is right at about 1.35 m/s; the running amplitude should depend on speed.

### 5. Pelvis rotation in three axes

Pelvis twist grows modestly with speed, but pelvis roll is 3–4 times larger in running than in walking, and tilt is about 4 times larger. All three ranges are bigger in women.

| Axis | Gait, speed (m/s) | Peak-to-peak (°) | ± (rad) | n, population | Source |
| --- | --- | --- | --- | --- | --- |
| Twist | Walk 0.40 → 1.47, treadmill | 11 → 19 | 0.096 → 0.166 | 9 young women | [Yang 2012 PhD thesis, Waseda](https://waseda.repo.nii.ac.jp/record/22647/files/Honbun-6095.pdf) |
| Twist | Walk 0.28 → 1.53 | "amplitude" 5.7 → 10.1 **\[computed from the paper's regression; whether it is peak-to-peak is not stated\]** | 0.05 → 0.09 if peak-to-peak | 12 healthy controls | [Huang et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC3048239) |
| Twist / roll / tilt | Walk, self-selected, overground | 10.9–11.4 / 3.4–4.6 / 2.3–2.4 | 0.095–0.10 / 0.030–0.040 / 0.020 | 23 adults (9 M, 14 F) | [Lim & Lee 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5909015) |
| Twist / roll / tilt | Same speed, treadmill | 6.7–8.9 / 3.2–4.5 / 2.0–2.1 | 0.059–0.078 / 0.028–0.040 / 0.018 | same | same |
| Twist | Walk 1.39 | 5.2; extremes at 13 % and 64 % of the stride | 0.045 | 201 adults | [Huthwelker et al. 2023](https://www.unimedizin-mainz.de/fileadmin/kliniken/physik_therapie/Dokumente/Praevention/IPTPR/Huthwelker_Reference_values_gait_HMS_2023.pdf) |
| Twist / roll / tilt | Run 2.78 / 3.33 / 3.89 | 14.2 / 15.8 / 17.0; 14.0 / 15.5 / 16.5; 8.2–8.7 | 0.124–0.148 / 0.122–0.144 / 0.072–0.076 | 22 female recreational runners | [Kovše et al. 2025](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1721641/full) |
| Twist (IMU) | Run ≈ 3.0 → 4.75 | 16.4 → 18.9 (M); 17.9 → 20.8 (F) | 0.143 → 0.182 | 86 junior elite runners | [Lang et al. 2023](https://mdpi.com/2075-4663/11/10/204) |
| Change with speed | Run 3.3–5.6 | twist +3.7 to 4.3 ° per m/s; roll +0.6 (not significant); tilt +0.3 to 0.9; mean forward tilt +1.4 to 1.5 ° per m/s | — | 28 runners (14 elite) | [Preece, Mason & Bramah](https://salford-repository.worktribe.com/OutputFile/1494422) |
| Twist / roll / tilt, stance only | Sprint 7.53 (accelerating) / 9.32 (top speed) | 16.2 / 14.0; 12.3 / 9.1; 4.8 / 4.8 | 0.141 / 0.122; 0.107 / 0.079; 0.042 | 11 male sprinters | [Ota et al. 2021, ISBS](https://core.ac.uk/download/478536352.pdf) **\[inferred: the PDF text lost its row labels; mapping checked against the paper's stated findings\]** |
| Roll / rotation | Accelerating sprint to ≈ 10 | roll "decreased from 8.8°"; rotation rose to 23.5° then settled near 16° (segment not stated) | ≈ 0.077; ≈ 0.14–0.20 | 12 male sprinters | [Nagahara et al. 2018 (abstract)](https://www.iat.uni-leipzig.de/datenbanken/iks/dvmf/Record/4054485) |

Treadmill and overground walking differ by up to 40 % in twist (Lim & Lee), and Yang's 9 women show about three times the twist of Huthwelker's 201 adults at the same speed. Women have larger roll and twist than men at all walking and running speeds ([Bruening et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7440644), n = 48), and the running rows above are all from women, so men will sit lower.

**Timing:**

- **Walking twist:** the extremes fall just after each heel strike, with the leading leg's side forward (Huthwelker 2023).
- **Running roll** ([Preece et al., coordinated movement of the spine and pelvis](https://salford-repository.worktribe.com/OutputFile/1495107), n = 28, 3.9 m/s): the free side is already dropped at contact, drops further just after contact, passes level at about 22 % of the stride and is raised by toe-off. It barely moves in flight.
- **Running tilt:** two cycles per stride, with the most backward tilt at 14 % (early stance) and the most forward tilt at 28 % (early flight, together with peak hip extension at 29 %).
- **Running twist:** the pelvis turns slightly toward the stance leg in early stance, then away from it.

### 6. Thorax counter-rotation

In walking, thorax yaw (in the world frame) shrinks as speed rises while the thorax swings further out of phase with the pelvis, reaching near anti-phase at about 1.5 m/s. In running, thorax yaw roughly triples and turns nearly in phase with the pelvis, leading it slightly.

**Amplitude**

| Measure | Speed (m/s) | Value | ± (rad) | n | Source |
| --- | --- | --- | --- | --- | --- |
| Thorax yaw, peak-to-peak, world frame | Walk 0.40 → 1.47 | 12° → 6° | 0.105 → 0.052 | 9 women | [Yang 2012](https://waseda.repo.nii.ac.jp/record/22647/files/Honbun-6095.pdf) |
| Thorax yaw "amplitude" | Walk 0.28 → 1.53 | 11.5° → 7.8° **\[computed from regression\]** | — | 12 | [Huang et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC3048239) |
| T7 vertebra yaw range | Walk 1.39 | 14.6°; extremes at 47.6 % and 98.5 % | 0.127 | 201 | [Huthwelker et al. 2023](https://www.unimedizin-mainz.de/fileadmin/kliniken/physik_therapie/Dokumente/Praevention/IPTPR/Huthwelker_Reference_values_gait_HMS_2023.pdf) |
| Shoulder-girdle yaw "amplitude" | Walk 1.5 / run 3.0 | 8.1° / 23.75° (peak-to-peak or half not stated) | 0.071 / 0.207 if peak-to-peak | 10 | [Pontzer et al. 2009](https://cob.silverchair.com/jeb/article-pdf/1267759/523.pdf) |
| Upper-body yaw per stride (IMU) | Run ≈ 3.0 → 4.75 | M 34.3° → 38.4°; F 38.8° → 44.8° | 0.30 → 0.39 | 86 | [Lang et al. 2023](https://mdpi.com/2075-4663/11/10/204) |
| Thorax yaw range, change with speed | Run 3.3–5.6 | +3.4° per m/s | +0.030 per m/s | 28 | [Preece, Mason & Bramah](https://salford-repository.worktribe.com/OutputFile/1494422) |
| Thorax roll | Sprint acceleration | decreases from 15.3° | ≈ 0.13 | 12 | [Nagahara et al. 2018 (abstract)](https://www.iat.uni-leipzig.de/datenbanken/iks/dvmf/Record/4054485) |

**Phase between thorax and pelvis yaw**

| Gait, speed (m/s) | Relative phase | n | Source |
| --- | --- | --- | --- |
| Walk, slow → 1.5 | ≈ −20° (near in phase) → ≈ −140° | healthy adults | Lamoth et al. 2002, as cited in [van Diën et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7877281) |
| Walk 1.08 | −101 ± 39° | — | Prins et al. 2016, as cited in the same review |
| Walk 0.28 → 1.53 | ≈ 43° → 134° **\[computed from regression\]** | 12 | [Huang et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC3048239) |
| Walk 0.40 → 1.47 | time spent in phase falls from 74 % to 43 % of the stride | 9 | [Yang 2012](https://waseda.repo.nii.ac.jp/record/22647/files/Honbun-6095.pdf) |
| Walk 1.12–1.56 | near 180° (C7 and T8 against the sacrum) | 38 | [Wessel et al. 2013](https://bmcmusculoskeletdisord.biomedcentral.com/articles/10.1186/1471-2474-14-345) |
| Walk 1.5 | 149 ± 42° (pelvis against shoulders) | 10 | [Pontzer et al. 2009](https://cob.silverchair.com/jeb/article-pdf/1267759/523.pdf) |
| Walk 1.39 | ≈ 125° **\[computed from the peak times of pelvis (13 %) and T7 (47.6 %)\]** | 201 | [Huthwelker et al. 2023](https://www.unimedizin-mainz.de/fileadmin/kliniken/physik_therapie/Dokumente/Praevention/IPTPR/Huthwelker_Reference_values_gait_HMS_2023.pdf) |
| Run 3.9 | thorax leads by 4 ± 6 % of the stride (≈ 15°) | 28 | [Preece et al., spine and pelvis coordination](https://salford-repository.worktribe.com/OutputFile/1495107) |
| Run 2.2–5.4 | upper trunk leads pelvis by 1.5–34 % of the stride; lead grows by 1.23 % per 0.45 m/s | 20 | [Li et al. 2015, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/6591/5952) |
| Sprint (accelerating) | thorax and pelvis "rotated in phase" | 12 | [Nagahara et al. 2014, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/6065/5545) |
| Run 3.0 | 93.9 ± 60.9° (pelvis against shoulders) | 10 | [Pontzer et al. 2009](https://cob.silverchair.com/jeb/article-pdf/1267759/523.pdf); this value is printed twice in the table and may be a typo |

Pontzer's running value disagrees with Preece, Li and Nagahara, who all find near in-phase motion. In running, the arms supply the counter-rotation against the legs, not the thorax.

### 7. Trunk forward lean

Steady running uses about 5–10° of forward lean, rising only about 1° per m/s. Acceleration dominates: sprinters lean about 50–56° at the first touchdown, straighten about 4–5° per step over the first four steps, and level off by step 14–16.

**Steady state** (lean from vertical)

| Condition | Lean | n | Source |
| --- | --- | --- | --- |
| Run 3.0 m/s, preferred | ≈ 9° (sacrum-to-C7 line) | — | Warrener et al. 2021, as cited in [Carson et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11135760/) |
| Run, most economical runners | 5.9° | — | Williams & Cavanagh 1987, as cited (same page) |
| Run 3.58 m/s, told to stay upright | 4.9 ± 1.0° | 16 | [Carson et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11135760/) |
| Run 3.3–5.6 m/s, change with speed | thorax about +1° per m/s (recreational), about 0 (elite); pelvis forward tilt +1.4° per m/s | 28 | [Preece, Mason & Bramah](https://salford-repository.worktribe.com/OutputFile/1494422) |
| Top-speed sprint 7.7–9.4 m/s | 9–11° at touchdown, 6–7° at take-off **\[computed: 90° − reported trunk angle from horizontal, 79–81° and 83–84°\]** | 50 men | [Paradisis et al. 2019](https://eprints.glos.ac.uk/7917/1/7917%20Bissas%20%282019%29%20Sprint%20mechanical%20differences%20at%20maximal%20running%20speed.pdf) |
| Sprint, steps 24–25 at 10.0 m/s | upper trunk 14°, lower trunk 5° **\[computed from 75.7° and 84.7° from horizontal\]** | 12 men | [Nagahara et al. 2014, Biol Open](https://pmc.ncbi.nlm.nih.gov/articles/PMC4133722) |

**During acceleration**

| Condition | Lean | n | Source |
| --- | --- | --- | --- |
| Block start, touchdown of steps 1–4 (IMU at T1) | elite 56.2 / 50.9 / 45.9 / 41.8°; sub-elite 67.3 → 54.7° | 10 | [Donaldson, Bayne & Bezodis 2020, ISBS](https://core.ac.uk/download/327694198.pdf) |
| Same, take-off of steps 1–4 | elite 49.6 / 42.5 / 41.3 / 33.4° | same | same |
| World-class 60 m start, step 1 touchdown | ≈ 50° **\[computed: set position −19° from horizontal plus 59° of rotation gives 40° from horizontal\]** | 15 | [Bezodis et al. 2019](https://www.frontiersin.org/articles/10.3389/fspor.2019.00023/pdf) |
| Steps 1–3 | trunk straightens about 4° per step at touchdown while speed rises 0.88 m/s per step | 5 | [von Lieres und Wilkau et al. 2018](https://cronfa.swansea.ac.uk/Record/cronfa39890/Download/0039890-08052018093340.pdf) |
| Accelerating sprint to 10 m/s | upper and lower trunk angles level off by step 14–16, before top speed at step 23 | 12 men | [Nagahara et al. 2014, Biol Open](https://pmc.ncbi.nlm.nih.gov/articles/PMC4133722) |
| Peak horizontal acceleration | 7.14 ± 1.03 m/s² | 15 | [Brooks, Weyand & Clark 2020, ISBS](https://core.ac.uk/download/327694105.pdf) |

These starts are from blocks or a crouch; team-sport standing starts will begin more upright. I found no clean whole-trunk lean against walking speed. Thorax inclination of 8.6–16.1° in [Leardini et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3812214/) includes the curve of the upper back, so it is not usable as lean.

### 8. Arm swing and elbow angle

Thorax-relative shoulder swing is only about ±0.22–0.26 rad in walking but reaches about ±1.0–1.2 rad in sprinting. Each arm swings forward with the opposite leg.

| Measure | Speed (m/s) | Value | ± (rad) | n | Source |
| --- | --- | --- | --- | --- | --- |
| Shoulder flexion–extension range (markers, humerus against thorax) | Walk 1.0 / 1.17 / 1.5 / 2.0 | 27.1 / 24.9 / 28.4 / 30.0° | 0.24 / 0.22 / 0.25 / 0.26 | 20 men | [Kim et al. 2025](https://mdpi.com/2076-3417/15/12/6593) |
| Elbow flexion–extension range | same | 13.8 / 14.3 / 15.9 / 17.3° | 0.12 / 0.12 / 0.14 / 0.15 | same | same |
| Arm swing, peak flexion to peak extension (IMU on the arm, includes trunk motion), age 30–40 | Walk 1.43 / 1.75 | 53.4 / 64.6° | 0.47 / 0.56 | 12 | [Mirelman et al. 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4549059) |
| Elbow range | Run 4.4 | 38.8 ± 12.6° | 0.34 | — | Tartaruga et al., as cited in [Wilk et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11656458) |
| Shoulder / elbow range | Sprint steps 1–2 from blocks | 46–55° / 54–67° | 0.40–0.48 / 0.47–0.59 | American-football players | Lockie et al., as cited in [Macadam et al. 2020](https://docs.nsca-japan.or.jp/pdf/27_1_49-58.pdf) |
| Shoulder range | Top-speed sprint (200 m race) | 135° (1st place) / 118° (8th) | 1.18 / 1.03 | race finalists | Mann & Herman 1985, as cited in [Macadam et al. 2020](https://docs.nsca-japan.or.jp/pdf/27_1_49-58.pdf) |
| Elbow range | same | 84° / 67° | 0.73 / 0.58 | same | same |

The marker and IMU rows disagree by about a factor of two because they measure different things: the IMU angle includes the thorax turning underneath the arm. For a rig with a shoulder joint on the thorax bone, use the marker values.

**Phase and frequency:**

- Each arm swings forward with the opposite leg ([Pontzer et al. 2009](https://cob.silverchair.com/jeb/article-pdf/1267759/523.pdf)).
- Left and right arms are half a cycle apart, and the arm lags the trunk by about 30 % of the cycle, independent of speed (Mirelman 2015).
- Below about 0.5 m/s the arms swing twice per stride; from about 0.8 m/s they swing once per stride ([Tester et al. 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3362672)).

No open source gave shoulder range for jogging, or the mean elbow angle in walking, running or sprinting; only ranges were found. The placeholder means (0.3 rad walking, 1.35–1.6 rad running) are unverified but plausible.

### 9. Foot motion

A walking foot needs three height targets, not one: about 0.01 × H minimum toe clearance, a late-swing toe peak near 0.07–0.09 × H, and a heel apex of 0.09–0.17 × H (sources disagree). In sprinting the heel reaches buttock level, about 0.42–0.52 × H (computed). Toe-off foot angle is about 70°, and foot strike shifts from heel toward forefoot above about 5 m/s.

**Swing clearance in walking**

| Measure | Value | Speed | n, population | Source |
| --- | --- | --- | --- | --- |
| Minimum toe clearance | 1.29 cm | natural | 11 young adults | [Winter 1992 (abstract)](https://scilit.com/publications/40885881f1e17edcd706b6876b6eb323) |
| Minimum toe clearance, overground | 8.5 / 10.2 / 14.6 mm; about +4 mm per m/s | slow / preferred / fast | 14 adults aged 20–35 | [Schulz 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC5375113) |
| Peak heel height | ≈ 160 mm, about 0.1 s into swing (read from a figure caption) | preferred | same | same |
| Toe clearance, treadmill | −4.3 mm per m/s | 0.9–1.8 m/s | 12 adults, H 1.72 m | [Miller, Feiveson & Bloomberg (NASA)](https://ntrs.nasa.gov/api/citations/20070005108/downloads/20070005108.pdf) |
| Late-swing toe peak | +59.1 mm per m/s; about 80–160 mm (read from axis ranges) | 0.9–1.8 m/s | same | same |
| Heel apex / early toe peak / late toe peak / minimum toe (shoe IMU) | 0.29 m (men 0.32, women 0.27) / 0.07 m / 0.13 m (men 0.16, women 0.11) / 0.02 m | ≈ 1.24 m/s | 554 adults aged 66–71 | [Dadashi et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3926567/) |

The lab marker measure (Schulz 2011) and the shoe-sensor measure disagree on heel apex (0.16 m against 0.29 m); the sensor figure is from older adults and may include sensor height. Taking H ≈ 1.70 m **\[assumed\]**, the heel apex is 0.09–0.17 × H, the early toe peak about 0.04 × H and the late toe peak 0.065–0.09 × H **\[computed\]**.

**Swing knee flexion and heel height in running**

| Speed (m/s) | Peak swing knee flexion (°) | n, population | Source |
| --- | --- | --- | --- |
| Walk 1.2 / run 3.2 / 3.9 / elite sprint | ≈ 60 / 90 / 105 / up to 130 | Gillette lab; elite values from Mann & Hagy | [Novacheck 1998](https://core.ac.uk/download/357229176.pdf) |
| 2.5 / 3.5 / 4.5 | 93.5 ± 10.4 / 108.7 ± 10.7 / 119.1 ± 10.4 | 28 recreational runners | [Fukuchi et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5426356/) |
| 6.3 / 7.3 / 8.4 / 9.4 / 9.9 (treadmill) | 135 / 137 / 139 / 140 / 138 **\[computed: 180 − reported included angle\]**; no significant speed effect | 6 national-level sprinters | [Kivi et al. 2001](https://ojs.ub.uni-konstanz.de/cpa/article/view/3786/3506) |
| Elite 200 m finalists | ≈ 137–143 **\[computed, same way\]** | 3, from Mann & Herman 1985 | [Kivi 2007 thesis](https://era.library.ualberta.ca/items/1667fdaf-4907-4151-aabc-1f9362bc4f62/download/f19df5e9-ef5c-4234-b7e3-789bb40d1243) |
| 8.2–10.0 | ≈ 112–131 at the other foot's touchdown **\[inferred: angle convention not stated\]** | 98 college athletes | [Clark et al. 2025](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1535798/full) |

No study measured swing heel height in running, so it was computed with planar forward kinematics **\[computed\]**: thigh 0.245 H, shank 0.246 H, ankle height 0.039 H and foot 0.152 H (Drillis–Contini ratios as tabulated by Winter, not re-checked), hip 0.49–0.54 H above ground, thigh 5–15° forward at peak knee flexion. Heel apex comes out at 0.28–0.32 × H at 2.5 m/s, 0.35–0.39 × H at 3.5 m/s, 0.38–0.42 × H at 4.5 m/s and 0.42–0.52 × H in sprinting, where the heel sits 0.14–0.18 × H behind the hip, at buttock level. The ankle is about 0.05 × H below the heel in these poses.

**Heel-off, toe-off and contact angle**

| Measure | Value | n, population | Source |
| --- | --- | --- | --- |
| Heel rise starts, walking | 39.5 / 36.6 / 33.8 % of stride at 1.11 / 1.38 / 1.78 m/s | 15 adults | [Salminen et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11260980) |
| Heel rise starts, walking | 61.1 / 58.8 / 50.3 % of stance (slow / normal / fast), ≈ 38 / 35 / 29 % of stride **\[computed with assumed stance fractions 62 / 60 / 58 %\]** | 10 adults | [Caravaggi et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2972539/table/tbl2) |
| Foot-to-ground angle at toe-off, walking | 70.2 ± 5.2° (1.22 rad) at age 20–29; 66–71° to age 69; 55.2° at 70–89 | 292 adults (41 aged 20–29), APDM foot IMU | [Fang et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5792878/) (checked by me) |
| Foot-to-ground angle at contact, walking | 24.0 ± 5.9° (men 27.6°, women 20.2°), age 20–29 | same | same |
| Toe-off foot angle, walking at 0.73 m/s | 42.1 ± 8.1° | 96 frail older inpatients | [Schülein et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5327552) |
| Heel-strike foot angle | 24.4 ± 5.3° | 554 older adults | [Dadashi et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3926567/) |
| Toe-off foot pitch | walk 1.3 m/s ≈ 66°; run 3.5 m/s ≈ 62°; sprint ≈ 76° **\[computed: shank angle + ankle plantarflexion from section 11, with 10° forward pelvis tilt assumed\]** | — | this brief |

**Foot-strike angle in running** (+ = toes up; 102 recreational runners on a treadmill, [Forrester & Townend 2015](https://repository.lboro.ac.uk/articles/The_effect_of_running_velocity_on_footstrike_angle_-_a_curve-clustering_approach/9564548/files/17196884.pdf))

| Speed (m/s) | 2.22 | 3.11 | 4.00 | 4.89 | 5.33 | 5.78 | 6.11 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Heel strikers, angle (°), n = 35 | 19.8 | 22.7 | 24.4 | 25.0 | 24.9 | 24.5 | 23.8 |
| Switchers, angle (°), n = 37 | 13.1 | 15.8 | 15.6 | 12.5 | 9.9 | 6.6 | 2.6 |
| Forefoot strikers, angle (°), n = 30 | −7.0 | −6.0 | −5.3 | −4.9 | −4.9 | −4.8 | −4.9 |
| % rearfoot / midfoot / forefoot | 69 / 25 / 6 | 69 / 25 / 6 | 68 / 25 / 7 | 70 / 25 / 5 | 55 / 38 / 7 | 51 / 45 / 4 | 47 / 47 / 6 |

Other foot-strike sources, side by side:

| Source | Speed | Finding | n |
| --- | --- | --- | --- |
| [Fukuchi et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5426356/) | 2.5 / 3.5 / 4.5 m/s | rearfoot 68 / 68 / 61 %, midfoot 14 / 18 / 21 %, forefoot 18 / 14 / 18 %; speed effect not significant | 28 |
| [Breine et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC9524621/) | 3.2 → 6.2 m/s overground | 42 of 52 heel strikers at 3.2 m/s; about a third moved toward midfoot or forefoot as speed rose; persistent heel strikers kept about 22° | 52 |
| Hasegawa 2007, tabulated in [Bovalino & Kingsley 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8581084) | elite half marathon pace | rearfoot 74.9 %, midfoot 23.7 %, forefoot 1.4 % | 283 |
| Hanley 2021, same review | world 10,000 m final | rearfoot 0 %, midfoot 42 %, forefoot 50 % | 12 |
| [Novacheck 1998](https://core.ac.uk/download/357229176.pdf) | distance running against sprinting | about 80 % of distance runners strike heel first; elite sprinters land on the forefoot and "the hindfoot may never contact" | review |
| [Clark et al. 2025](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1535798/full) | 8.2–10.0 m/s | foot angle at touchdown −5.7° (slowest group) to +8.6° (fastest); sign convention not stated | 98 |

### 10. Step width

Walking step width is about 0.13 × L (about 12 cm) and barely changes with speed. Running narrows it to about 0.04 × L at 3 m/s and to about zero by 4.5 m/s, with a slight crossover in some men. Sprinting data conflict.

| Gait, speed (m/s) | Step width (between the feet's centrelines) | n | Source |
| --- | --- | --- | --- |
| Walk 1.25 | 0.13 ± 0.03 × L (≈ 12 cm) | 10 adults, L 0.93 m | [Donelan, Kram & Kuo 2001](https://www.sfu.ca/locomotionlab/assets/stepwidth2001.pdf) |
| Walk 1.51 | 0.168 ± 0.044 m; little dependence on speed (R² 0.06, not significant) | 14 young adults | [Collins & Kuo 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3756042) |
| Walk 0.1–1.1 | 0.132 × L; no significant speed effect | 8 adults | [Wu et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6889403) |
| Run 3.0 | 3.95 % of L (3.6 ± 2.6 cm) | 10 adults | [Arellano & Kram 2011](https://grants.hhp.uh.edu/arellano/docs/J%20Biomech%202011%20Arellano.pdf) |
| Run 2.68 → 4.47 | "base of gait" ≈ +1.4 → −0.1 cm (women), +1.2 → −0.6 cm (men) **\[computed from the paper's regression coefficients\]**; men cross the midline at 4.47 m/s | 166 college athletes | [Stiffler-Joachim et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7740069) |
| Sprint from blocks, first 50 m (mean 8.2 m/s) | 0.15 ± 0.05 m (8.9 ± 3.0 % of H); narrows over the first 14 steps; wider steps go with faster sprinters (r = 0.48) | 17 male athletes | [Nagahara et al. 2016](https://scitepress.org/PublishedPapers/2016/60585/pdf/index.html) |

These sources measure width differently, so don't average them: Arellano measured feet against the midline, Stiffler-Joachim against the line of the body's weight, and Nagahara across a sprint that is still accelerating. No study measured step width at steady top speed. Arellano & Kram did not test crossover; they only suggest it may cost more energy.

Walking widths in Collins & Kuo (0.168 m) are wider than in Donelan et al. (about 0.12 m); the difference may reflect overground against treadmill walking.

### 11. Joint angle curves

For walking, one paper gives every sagittal key-point (angle and timing) as a regression on speed, ready to code. For running and sprinting, key values exist at 2.5–9.9 m/s, but their timing within the cycle doesn't; it has to come from the downloadable data.

**Walking key-points against speed** ([Moissenet, Leboeuf & Armand 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6606631), 54 adults aged 19–67, 0.5–1.75 m/s). Each key-point's angle and timing = β0 + β1·v\* + β2·age + β3·sex + β4·BMI; the paper's Table 2 has every coefficient. Values below are evaluated for age 30, sex 0.5, BMI 22.5, L 0.91 m **\[computed\]**. Each cell is angle (°) @ % of stride; flexion and dorsiflexion are positive.

| Key-point | 0.8 m/s | 1.3 m/s | 1.8 m/s |
| --- | --- | --- | --- |
| Hip at foot strike | 21.6 @ 0 | 25.1 @ 0 | 28.5 @ 0 |
| Hip max extension | −11.3 @ 56 | −14.1 @ 53 | −17.0 @ 51 |
| Hip at foot off | −1.5 @ 66 | −6.4 @ 63 | −11.4 @ 59 |
| Hip max swing flexion | 23.2 @ 89 | 25.5 @ 88 | 27.8 @ 88 |
| Knee loading peak | 5.7 @ 12 | 10.9 @ 13 | 16.2 @ 14 |
| Knee stance minimum | 0.2 @ 37 | −0.2 @ 38 | −0.6 @ 39 |
| Knee at foot off | 36.3 @ 66 | 34.3 @ 63 | 32.2 @ 59 |
| Knee peak swing | 50.3 @ 74 | 53.9 @ 73 | 57.5 @ 71 |
| Ankle loading minimum | −5.3 @ 6 | −4.6 @ 6 | −4.0 @ 6 |
| Ankle peak dorsiflexion | 15.2 @ 49 | 14.8 @ 46 | 14.4 @ 44 |
| Ankle peak plantarflexion | −12.8 @ 67 | −15.4 @ 65 | −18.0 @ 62 |
| Ankle max in swing | 5.7 @ 84 | 5.2 @ 84 | 4.9 @ 84 |

Textbook normal curves run higher at the knee: about 20° at loading and 60° in early swing (Coutts 1999, tabulated in [Brunnekreef et al. 2005](https://pmc.ncbi.nlm.nih.gov/articles/PMC555760/table/T3); [Novacheck 1998](https://core.ac.uk/download/357229176.pdf)). The regression values are means over a wide age range, so a lively animation may want the textbook knee peaks.

**Key values from walk to sprint** (hip relative to pelvis; knee as flexion)

| Variable | Walk ≈ 1.3 m/s | Jog ≈ 3 m/s | Run ≈ 5 m/s | Sprint 8–9 m/s |
| --- | --- | --- | --- | --- |
| Toe-off (% of stride) | 62.8 (Moissenet \[computed\]); 62 (Mann & Hagy) | 39 at 3.2 (Novacheck); 31.8 at 3.5 (Dorn) | 27.2 at 5.2 (Dorn) | 25.0 at 7.0, 25.4 at 9.0 (Dorn); 22 elite (Mann & Hagy) |
| Hip max flexion (°) | 25.5 @ 88 % | 43.8 at 2.5; 52.8 at 3.5 (Fukuchi) | 60.5 at 4.5 (Fukuchi); 56 at 6.3 (Kivi) | 62–67 at 8.4–9.4 (Kivi); thigh 63–76° forward of vertical (Clark 2025) |
| Hip max extension (°) | −14.1 @ 53 % | −3.6 at 2.5; −8.0 at 3.5 (Fukuchi) | −11.8 at 4.5 (Fukuchi); −21 at 6.3 (Kivi) | −21 (Kivi); thigh 28–35° behind vertical (Clark 2025) |
| Knee in loading (°) | 10.9 @ 13 % (textbook 20) | ≈ 45 at 3.2 (Novacheck) | not found | extends to ≈ 20 at push-off (Novacheck) |
| Knee at toe-off (°) | 34.3 | ≈ 25 (Novacheck) | 31 at 6.3 (Kivi) | 37–38 (Kivi) |
| Peak swing knee (°) | 53.9 @ 73 % (textbook 60) | 93.5 at 2.5; 108.7 at 3.5 (Fukuchi) | 119.1 at 4.5; 135 at 6.3 | 139–140 (Kivi); 137–143 (Mann & Herman) |
| Ankle peak dorsiflexion (°) | 14.8 @ 46 % | 26.4–26.5 (Fukuchi; no speed effect) | 26.8 at 4.5 | ≈ 10 in stance (Mann 1986, cited in Kivi 2007) |
| Ankle peak plantarflexion (°) | −15.4 @ 65 % | −16.6 at 2.5; −20.5 at 3.5 | −23.2 at 4.5 | ≈ −24 (Mann 1986) / −14.2 (Hoskisson 1991), both cited in Kivi 2007 |

Sources for this table: [Fukuchi et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5426356/) (n = 28); [Kivi et al. 2001](https://ojs.ub.uni-konstanz.de/cpa/article/view/3786/3506) (n = 6; knee values computed as 180 − included angle); [Dorn et al. 2012](https://cob.silverchair.com/jeb/article-pdf/215/11/1944/1445059/1944.pdf) (n = 9); [Clark et al. 2025](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1535798/full) (n = 98); [Novacheck 1998](https://core.ac.uk/download/357229176.pdf); [Mann & Hagy 1980 (abstract)](https://pubmed.ncbi.nlm.nih.gov/7416353/); [Kivi 2007 thesis](https://era.library.ualberta.ca/items/1667fdaf-4907-4151-aabc-1f9362bc4f62/download/f19df5e9-ef5c-4234-b7e3-789bb40d1243). Novacheck's 3.2 m/s toe-off (39 %) and Dorn's 3.5 m/s value (31.8 %) disagree; neither source explains the gap.

**Thigh angle against speed, 3.1–10 m/s** ([Clark, Meng & Stearne 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7595692), n = 40), in radians from vertical: peak forward swing θ = 0.102v + 0.273 (R² 0.51); peak backward swing θ = 0.020v + 0.367; at touchdown θ = 0.033v + 0.335 (R² 0.33). At 9 m/s these give 68° forward and 31° back, matching Clark 2025.

**Downloadable data**

| Dataset | Contents | Speeds | n | Format | Licence |
| --- | --- | --- | --- | --- | --- |
| [Fukuchi 2017 running](https://doi.org/10.6084/m9.figshare.4543435) | raw marker data plus processed angles, moments and powers, 101 points per cycle | treadmill 2.5 / 3.5 / 4.5 m/s | 28 | c3d, tab-separated text | CC BY 4.0 |
| [Fukuchi 2018 walking](https://doi.org/10.6084/m9.figshare.5722711) ([article](https://pmc.ncbi.nlm.nih.gov/articles/PMC5922232)) | raw and processed angles and kinetics | overground self-selected ±30 %; treadmill at 8 speeds, 40–145 % of preferred | 42 (24 young, 18 older) | c3d, text, xlsx | article CC BY; data not stated |
| [Moissenet & Schreiber 2019](https://doi.org/10.6084/m9.figshare.7734767) ([article](https://pmc.ncbi.nlm.nih.gov/articles/PMC6610108)) | markers, forces, muscle activity | 0–0.4, 0.4–0.8, 0.8–1.2 m/s, self-selected, fast | 50 | c3d | CC BY 4.0; metadata CC0 |
| [Moissenet 2019 model and code](https://doi.org/10.5281/zenodo.1475166) | the walking key-point regressions above | walking | 54 | MATLAB | not stated |
| [Moore et al. 2015](https://zenodo.org/record/13030) ([article](https://pmc.ncbi.nlm.nih.gov/articles/PMC4419525)) | treadmill walking with perturbations | 0.8 / 1.2 / 1.6 m/s | 15 | text, YAML | not stated |
| [Hamner & Delp 2013](https://simtk.org/home/nmbl_running) | motion capture, forces, OpenSim models | 2 / 3 / 4 / 5 m/s | 10 men | zip (OpenSim) | MIT use agreement |
| [Dorn et al. 2012](https://simtk.org/home/runningspeeds) | running data plus musculoskeletal model | 3.5 / 5.2 / 7.0 / 9.0 m/s | 9 | zip | MIT use agreement |
| [van der Zee, Mundinger & Kuo 2022](https://doi.org/10.6084/m9.figshare.c.5897423.v1) ([article](https://pmc.ncbi.nlm.nih.gov/articles/PMC9669008/)) | 33 conditions including imposed step widths 0–0.4 m | 0.7–2.0 m/s | 10 | c3d, mat | article CC BY 4.0 |
| [CGA normative gait database (Kirtley)](https://clinicalgaitanalysis.com/data/) | about a dozen contributed normal sets | mostly self-selected walking; one set 0.75–1.75 m/s | various | gcd, xls, text, mat | free with acknowledgement |

The Dorn set is the only open data that reaches sprint speed, and is the best source for cycle timing of the running and sprint peaks. I could not download any of these files from here, so no curves were fitted to raw data.

### Placeholder check

Of 14 checks (the 12 placeholders, with pelvis bounce and swing clearance split into walk and run), 2 hold as they are, 6 need a speed term or a small fix, and 6 should be replaced; three quantities the sandbox lacks are added. Angles in radians; H = height, L = leg length, v\* = v/√(gL), Fr = v²/(gL). Figures for a 0.972 m leg are **\[computed\]** from the recommended formulas.

| Quantity | Current | Recommended | Verdict | Evidence |
| --- | --- | --- | --- | --- |
| Cadence (steps/s) | 1.55 + 0.33v, × √(0.972 / L) | Walk: f = 0.82 · v\*^0.43 · √(g/L). Run: f = (0.744 + 0.068v\* + 0.0407v\*²) · √(g/L). For L = 0.972: 1.60 / 1.85 / 2.16 at 1.0 / 1.4 / 2.0 m/s walking; 2.70 / 3.05 / 3.52 / 4.09 at 3 / 5 / 7 / 9 m/s running | Replace | Section 1: Tudor-Locke 2019, Donelan & Kram 1997, Collins & Kuo 2013, Ekizos 2021, Patoz 2022, Dorn 2012, Paradisis 2019, Murphy 2021 |
| Step length | speed / cadence | Keep. With the new cadence it gives 1.11 / 1.64 / 1.99 / 2.20 m at 3 / 5 / 7 / 9 m/s, levelling off near 2.2 × L | Keep | Section 1: Dorn 2012, Murphy 2021 |
| Duty factor | 0.62 walk, 0.40 jog, 0.27 at 9 m/s | Walk: 0.67 − 0.13 · Fr (0.66 → 0.62). Run: Tc · f / 2 with Tc = 0.626 · v^−0.775 · √(L/0.93) s, giving 0.41 at 2.5, 0.28 at 5, 0.24 at 9, 0.21 at 10.6 m/s | Adjust | Section 2: Donelan & Kram, Patoz, Dorn, Paradisis, Murphy |
| Walk-to-run | blend over 1.9–3.2 m/s | Switch at Fr ≈ 0.45: v = 0.67 · √(gL) = 2.07 m/s for L 0.972. Duty factor steps from about 0.57 to 0.42 over 1–2 steps; cadence and step length stay continuous. Run→walk optionally 0.05–0.1 m/s lower | Replace | Section 3: Kram 1997, Hreljac 2007, Segers, Thorstensson 1987 |
| Pelvis vertical, walk | ±0.011 × H, peak at mid-stance | ±H · (0.0115 + 0.004 · (v − 1.35)): 0.010 × H at 1.0 to 0.015 × H at 2.2 m/s. Timing confirmed | Adjust | Section 4: Pelvic breadth study 2017 (n = 26) |
| Pelvis vertical, run | ±0.020 × H, trough at mid-stance | ±H · (0.026 − 0.0023 · (v − 3)), clamped to 0.011–0.027 × H: 0.026 at 3, 0.022 at 5, 0.011 at 9.4 m/s. Timing confirmed | Adjust | Section 4: Fadillioglu 2022; Paradisis 2019 \[computed\] |
| Pelvis twist (yaw) | ±0.08 walk → ±0.13 sprint | Walk ±(0.045 + 0.035v): 0.08 at 1.0, 0.10 at 1.5. Run ±0.12 at 3 rising to ±0.15 by 4–5 m/s. Sprint ±0.12–0.14. End points hold; add the running peak | Adjust | Section 5: Yang 2012, Lim & Lee 2018, Kovše 2025, Lang 2023, Ota 2021 |
| Pelvis roll (hip drop) | ±0.06 walk → ±0.035 sprint | Walk ±0.035 (women ±0.04). Run ±0.12–0.14. Sprint ±0.08–0.10 | Replace | Section 5: Lim & Lee 2018, Kovše 2025, Ota 2021, Nagahara 2018 |
| Thorax counter-rotation | ±0.12 walk → ±0.20 sprint | World frame. Walk ±max(0.05, 0.10 − 0.03v), lagging the pelvis by 20° + 80° · v (capped at 150°). Run ±0.20–0.30, nearly in phase, thorax leading by about 15°. Sprint ±0.15–0.20 (sparse data) | Replace | Section 6: Yang 2012, Huang 2010, Lamoth 2002, Preece, Lang 2023, Nagahara 2014 |
| Arm swing (shoulder) | ±0.32 walk, ±0.6 jog, ±1.0 sprint | Thorax-relative: walk ±(0.20 + 0.03v), about ±0.24. Jog ±0.4–0.6 (unverified). Sprint ±1.0–1.15. Keep ±0.32 only if the arm angle includes trunk turn | Adjust | Section 8: Kim 2025, Mirelman 2015, Mann & Herman 1985 |
| Elbow flexion | 0.3 walk, 1.35–1.6 run | Means unverified but plausible; keep. Add swing range: ±0.07 walk, ±0.17 at 4 m/s, ±0.3–0.37 sprint | Keep | Section 8: Kim 2025, Tartaruga, Mann & Herman |
| Toe-off heel rise (foot pitch) | 0.45–0.7 rad | 1.05–1.25 rad foot-to-ground, rising slightly with speed. Use 0.7–0.95 only for slow or elderly walking | Replace | Section 9: Fang 2018 (70.2° at age 20–29), Schülein 2017, computed |
| Swing clearance, walk | 0.045 × H | Three targets: minimum toe 0.01 × H; late toe peak 0.07 × H + 0.035 × H · (v − 1.3); heel apex 0.09–0.17 × H just after toe-off. 0.045 × H matches only the early toe peak | Adjust | Section 9: Winter 1992, Schulz 2011, Miller (NASA), Dadashi 2013 |
| Swing clearance, sprint | up to 0.24 × H | Heel apex h/H = 0.48 − 0.26 · exp(−(v − 2)/2): 0.28 at 2.5, 0.36 at 3.5, 0.40 at 4.5, 0.47 at 9 m/s. Ankle about 0.05 × H lower | Replace | Section 9: computed from Fukuchi 2017 and Kivi 2001 knee angles |
| Trunk forward lean | none | Run 0.10 + 0.017 · (v − 3), capped at 0.17; walk about 0.05 (assumed). Add 1.25 · atan(a/g) during acceleration, smoothed over about 0.2 s | New | Section 7: Donaldson 2020, Bezodis 2019, Paradisis 2019, Nagahara 2014 |
| Step width | none | Walk 0.13 × L at all speeds. Run 0.04 × L at 3 m/s falling to 0 by 4.5–5 m/s. Sprint 0.02–0.04 × H as a default, range 0–0.09 × H | New | Section 10: Donelan 2001, Arellano & Kram 2011, Stiffler-Joachim 2020, Nagahara 2016 |
| Foot angle at contact | none | Walk 0.42 rad (heel first). Run 0.35–0.40 up to 5 m/s, fading to 0 at 6–6.5 and −0.09 (forefoot) from 7 m/s | New | Section 9: Fang 2018, Forrester & Townend 2015, Breine 2019 |

The trunk lean coefficient bears on Brief 2's placeholder (0.9 × a/g, capped at 0.45 rad): elite first-step lean of about 0.87–0.98 rad at about 7 m/s² suggests a larger coefficient and a higher cap, at least for block or crouch starts.

### What this means for a procedural model

Run two gait modes with their own laws, switch between them at Fr ≈ 0.45 with a short crossfade, and derive timing from contact and flight times so every pose parameter hangs off one clock. Symbols: L = leg length (≈ 0.53 × H), g = 9.81, v\* = v/√(gL), Fr = v²/(gL), φ = gait phase (0 at right heel strike, 1 per stride), a = forward acceleration.

**1. Gait clock**

```latex
f_{walk} = 0.82\,v^{*\,0.43}\sqrt{g/L}
```

```latex
T_c = 0.626\,v^{-0.775}\sqrt{L/0.93},\qquad f_{run} = \frac{1}{T_c + T_f}
```

- Running flight time T\_f ramps from about 0.07 s at 2.5 m/s to 0.13–0.14 s at 5–7 m/s and holds near 0.12–0.13 s to top speed. Alternatively use f\_run = (0.744 + 0.068v\* + 0.0407v\*²) · √(g/L) and set T\_f = 1/f − T\_c; the two agree within about 2 %.
- Step length = v / f.
- Duty factor: walk 0.67 − 0.13 · Fr; run T\_c · f / 2. Place stance key-points in \[0, DF\] and swing key-points in \[DF, 1\] of each leg's cycle.
- Frequencies scale with √(g/L), times with √(L/g); this is how height enters everything.

**2. Walk-run switch:** switch at v\_t = 0.67 · √(gL) (2.07 m/s for L 0.972), and back to walking 0.05–0.1 m/s lower. Crossfade the two pose sets over one or two steps rather than blending them across a speed band, because stance knee, duty factor and toe-off timing change discontinuously. For variety between about 1.9 and 3.0 m/s, alternate whole walking and running bouts.

**3. Pelvis and centre of mass**

- Vertical, walk: y = −A\_w · cos(4π(φ − 0.30)), A\_w = H · (0.0115 + 0.004 · (v − 1.35)), clamped to 0.008–0.016 × H. Peaks at mid-stance, troughs just after each heel strike.
- Vertical, run: A\_r = H · (0.026 − 0.0023 · (v − 3)), clamped to 0.011–0.027 × H, trough at mid-contact and apex at mid-flight. A physical alternative: flight rise = g · T\_f² / 8 and a spring-mass drop during contact.
- Twist: walk ±(0.045 + 0.035v), extremes just after heel strike; run ±0.12–0.15; sprint ±0.12–0.14.
- Roll: walk ±0.035, free side lowest in loading at 10–15 %; run ±0.12–0.14, free side already low at contact, level at about 22 %, raised by toe-off, flat in flight; sprint ±0.08–0.10.
- Tilt: two cycles per stride; walk ±0.02, run ±0.075 (backward peak at 14 %, forward at 28 %), plus a mean forward tilt rising about 0.025 rad per m/s when running.

**4. Thorax:** drive world-frame thorax yaw as θ\_T = A\_T · sin(2πφ + φ\_pelvis + Δ), with walk A\_T = max(0.05, 0.10 − 0.03v) and Δ = clamp(20° + 80° · v, 20°, 150°); run A\_T = min(0.30, 0.20 + 0.03 · (v − 3)) and Δ ≈ 15° (thorax leading). If your rig rotates the thorax relative to the pelvis, apply θ\_T − θ\_pelvis; in walking that relative angle is larger than either one alone.

**5. Trunk lean**

```latex
\lambda = \lambda_{ss}(v) + 1.25\,\arctan(a/g)
```

with λ\_ss ≈ 0.05 rad walking (assumed) and 0.10 + 0.017 · (v − 3) rad running (capped at 0.17), smoothed with a time constant of about 0.2 s. The 1.25 is my calibration to elite first-step leans of 0.87–0.98 rad, not a published model. Within each stance, lean eases about 0.02–0.10 rad from touchdown to take-off.

**6. Arms:** thorax-relative shoulder swing walk ±(0.20 + 0.03v), jog ±0.4–0.6, sprint ±1.0–1.15, each arm in phase with the opposite hip's flexion. Elbow mean 0.3 rad walking and 1.35–1.6 rad running, with swing ranges of ±0.07, ±0.17 (4 m/s) and ±0.3–0.37 (sprint). Below 0.6 m/s you can switch to two arm swings per stride.

**7. Legs and feet**

- Walking joint curves: code the Moissenet 2019 key-point regressions (section 11) and join them with a smooth periodic spline. Consider the textbook knee peaks (20° loading, 60° swing) for a livelier look.
- Running knee: peak swing flexion P(v) = 140° − 72° · exp(−(v − 1.5)/2.2), which gives 93° at 2.5, 108° at 3.5, 119° at 4.5 and 138° at 9 m/s **\[computed fit to Fukuchi and Kivi\]**.
- Running thigh (3–10 m/s): peak forward 0.102v + 0.273 rad, peak back 0.020v + 0.367 rad, touchdown 0.033v + 0.335 rad from vertical (Clark 2020).
- Swing foot: in walking, set minimum toe clearance 0.01 × H, late toe peak 0.07 × H + 0.035 × H · (v − 1.3) and heel apex 0.09–0.17 × H. In running, heel apex h/H = 0.48 − 0.26 · exp(−(v − 2)/2). Better still, get foot height from the thigh and knee curves through forward kinematics so they never disagree.
- Heel-off in walking at about 0.6 × stance (39 % of stride at 1.1 m/s, 34 % at 1.8 m/s); toe-off foot pitch 1.05–1.25 rad.
- Foot angle at contact: walk 0.42 rad; run 0.35–0.40 to 5 m/s, then fading to 0 at 6–6.5 m/s and −0.09 rad from 7 m/s. Expose a strike-style parameter: heel strikers hold 0.35–0.44 rad to 6 m/s; forefoot strikers sit at −0.09 to −0.12 rad at every speed.
- Step width (foot centreline to centreline): walk 0.13 × L; run max(0, 0.04 × L − 0.012 × L · (v − 3)); sprint 0.02–0.04 × H by default.

**8. Expected spread:** treadmill and overground values differ by 5–10 %, and population differences (recreational against trained, women against men) are of the same size. Expose a per-player style multiplier of about ±6 % on cadence and ±20 % on the rotation amplitudes so that no two players move identically.

### Sources

Pages opened for this brief. Some primary texts (Winter 1991, Grieve & Gear 1966, Orendurff 2004, Gard et al. 2004, Hinrichs 1987, Weyand 2000 full text, Hunter et al. 2004) could not be reached; values attributed to them only appear where another opened page cites them, and are marked "as cited".

**Cadence, duty factor and transition**

- [Tudor-Locke et al. 2019, Walking cadence and intensity in 21–40 year olds (CADENCE-adults)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6337834)
- [Donelan & Kram 1997, Reduced gravity and the kinematics of human walking](https://www.sfu.ca/locomotionlab/assets/dynsimwalk1997.pdf)
- [Collins & Kuo 2013, Two independent contributions to step variability](https://pmc.ncbi.nlm.nih.gov/articles/PMC3756042)
- [Nilsson & Thorstensson 1987, Adaptability in frequency and amplitude of leg movements (abstract)](https://ngdc.cncb.ac.cn/openlb/publication/OLB-PM-03565038)
- [Ekizos, Santuz & Arampatzis 2021, Runners' strategies for increased speeds](https://pmc.ncbi.nlm.nih.gov/articles/PMC8593104)
- [Patoz et al. 2022, Duty factor and step frequency in running](https://pmc.ncbi.nlm.nih.gov/articles/PMC9760857)
- [Dorn, Schache & Pandy 2012, Muscular strategy shift in human running](https://cob.silverchair.com/jeb/article-pdf/215/11/1944/1445059/1944.pdf)
- [Clark, Meng & Stearne 2020, Whip from the hip](https://pmc.ncbi.nlm.nih.gov/articles/PMC7595692)
- [Paradisis et al. 2019, Sprint mechanical differences at maximal running speed](https://eprints.glos.ac.uk/7917/1/7917%20Bissas%20%282019%29%20Sprint%20mechanical%20differences%20at%20maximal%20running%20speed.pdf)
- [Murphy et al. 2021, Elite American 100 m sprinters](https://pmc.ncbi.nlm.nih.gov/articles/PMC8580521)
- [Taylor-Haas et al. 2022, Cadence in youth runners predicted by leg length and speed](https://digitalcommons.memphis.edu/facpubs/18453)
- [Kram, Domingo & Ferris 1997, Reduced gravity and the walk–run transition speed](https://cob.silverchair.com/jeb/article/200/4/821/7425/Effect-of-reduced-gravity-on-the-preferred-walk)
- [Thorstensson & Roberthson 1987, Speed of transition between walking and running (abstract)](https://scilit.com/publications/2fcdc6ab0cc85657ffb4c87f7ee78130)
- [Hreljac et al. 2007, When does a gait transition occur?](https://pmc.ncbi.nlm.nih.gov/articles/PMC3778697)
- [Segers et al., Spatiotemporal characteristics of the walk-to-run and run-to-walk transition](https://core.ac.uk/download/55792124.pdf)
- [Hagio, Fukuda & Kouzaki 2015, Muscle synergies and gait transition](https://pmc.ncbi.nlm.nih.gov/articles/PMC4322718)
- [Baker, Long & Srinivasan, Overground gait transitions are not sharp (preprint)](https://arxiv.org/html/2501.00720v3)

**Pelvis, thorax, trunk and arms**

- [Pelvic breadth and locomotor kinematics in human evolution, Anat Rec 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC6560644)
- [Fadillioglu et al. 2022, Biomechanical parameters by runner expertise and speed](https://pmc.ncbi.nlm.nih.gov/articles/PMC9687194)
- [Burns et al. 2021, Bouncing behaviour of sub-four-minute milers](https://pmc.ncbi.nlm.nih.gov/articles/PMC8131362)
- [Wurdeman et al. 2017](https://www.nature.com/articles/s41598-017-17532-6.pdf); [Dewolf et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6842866); [Meyer et al. 2023](https://infoscience.epfl.ch/record/303314/files/a-2044-4805.pdf)
- [Tesio & Rota 2019, The motion of body centre of mass during walking](https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2019.00999/full); [Adamczyk & Kuo 2009](https://cob.silverchair.com/jeb/article-pdf/1558857/2668.pdf); [Schepens, Willems & Cavagna 1998](https://pmc.ncbi.nlm.nih.gov/articles/PMC2231007)
- [Yang 2012 PhD thesis, Waseda University](https://waseda.repo.nii.ac.jp/record/22647/files/Honbun-6095.pdf)
- [Huang et al. 2010, Gait adaptations in low back pain](https://pmc.ncbi.nlm.nih.gov/articles/PMC3048239)
- [Lim & Lee 2018, Pelvic motion overground and on a treadmill](https://pmc.ncbi.nlm.nih.gov/articles/PMC5909015)
- [Huthwelker et al. 2023, Reference values of gait](https://www.unimedizin-mainz.de/fileadmin/kliniken/physik_therapie/Dokumente/Praevention/IPTPR/Huthwelker_Reference_values_gait_HMS_2023.pdf)
- [Kovše et al. 2025, Pelvic kinematics with speed, incline and fatigue in female runners](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1721641/full)
- [Lang et al. 2023, IMU running kinematics in junior elite runners](https://mdpi.com/2075-4663/11/10/204)
- [Preece, Mason & Bramah, Spine and pelvis of elite runners as speed increases](https://salford-repository.worktribe.com/OutputFile/1494422); [Preece et al., Coordinated movement of the spine and pelvis during running](https://salford-repository.worktribe.com/OutputFile/1495107)
- [Ota et al. 2021, Pelvic motion in acceleration and maximum velocity phases (ISBS)](https://core.ac.uk/download/478536352.pdf)
- [Nagahara et al. 2018, Thorax and pelvis in accelerated sprinting (abstract)](https://www.iat.uni-leipzig.de/datenbanken/iks/dvmf/Record/4054485); [Nagahara et al. 2014, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/6065/5545); [Nagahara et al. 2014, Biol Open](https://pmc.ncbi.nlm.nih.gov/articles/PMC4133722)
- [Bruening et al. 2020, Sex differences in pelvis and trunk motion](https://pmc.ncbi.nlm.nih.gov/articles/PMC7440644)
- [Pontzer et al. 2009, Control and function of arm swing](https://cob.silverchair.com/jeb/article-pdf/1267759/523.pdf)
- [van Diën et al. 2021, review citing Lamoth et al. 2002 and Prins et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC7877281)
- [Wessel et al. 2013](https://bmcmusculoskeletdisord.biomedcentral.com/articles/10.1186/1471-2474-14-345); [Li et al. 2015, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/6591/5952)
- [Carson et al. 2024, citing Warrener 2021 and Williams & Cavanagh 1987](https://pmc.ncbi.nlm.nih.gov/articles/PMC11135760/)
- [Donaldson, Bayne & Bezodis 2020, ISBS](https://core.ac.uk/download/327694198.pdf); [Bezodis et al. 2019](https://www.frontiersin.org/articles/10.3389/fspor.2019.00023/pdf); [von Lieres und Wilkau et al. 2018](https://cronfa.swansea.ac.uk/Record/cronfa39890/Download/0039890-08052018093340.pdf); [Brooks, Weyand & Clark 2020, ISBS](https://core.ac.uk/download/327694105.pdf); [Leardini et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3812214/)
- [Kim et al. 2025, Arm swing at the shoulder and elbow](https://mdpi.com/2076-3417/15/12/6593); [Mirelman et al. 2015, Arm swing across ages](https://pmc.ncbi.nlm.nih.gov/articles/PMC4549059); [Tester et al. 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3362672)
- [Macadam et al. 2020, review citing Mann & Herman 1985 and Lockie et al.](https://docs.nsca-japan.or.jp/pdf/27_1_49-58.pdf); [Wilk et al. 2024, citing Tartaruga et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC11656458)

**Feet, step width and joint curves**

- [Winter 1992, Foot trajectory in human gait (abstract)](https://scilit.com/publications/40885881f1e17edcd706b6876b6eb323); [Schulz 2011, Minimum toe clearance and gait speed](https://pmc.ncbi.nlm.nih.gov/articles/PMC5375113); [Miller, Feiveson & Bloomberg, Toe trajectory on a treadmill (NASA)](https://ntrs.nasa.gov/api/citations/20070005108/downloads/20070005108.pdf)
- [Dadashi et al. 2013, Foot clearance from shoe sensors](https://pmc.ncbi.nlm.nih.gov/articles/PMC3926567/); [Schülein et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5327552); [Fang et al. 2018, Reference gait values from APDM sensors](https://pmc.ncbi.nlm.nih.gov/articles/PMC5792878/)
- [Salminen et al. 2024, Heel rise detection](https://pmc.ncbi.nlm.nih.gov/articles/PMC11260980); [Caravaggi et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2972539/table/tbl2)
- [Novacheck 1998, The biomechanics of running](https://core.ac.uk/download/357229176.pdf); [Fukuchi et al. 2017, Public dataset of running biomechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC5426356/); [Kivi et al. 2001](https://ojs.ub.uni-konstanz.de/cpa/article/view/3786/3506); [Kivi 2007 thesis](https://era.library.ualberta.ca/items/1667fdaf-4907-4151-aabc-1f9362bc4f62/download/f19df5e9-ef5c-4234-b7e3-789bb40d1243); [Clark et al. 2025, Angular kinematics in top-speed sprinting](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1535798/full)
- [Forrester & Townend 2015, Running velocity and footstrike angle](https://repository.lboro.ac.uk/articles/The_effect_of_running_velocity_on_footstrike_angle_-_a_curve-clustering_approach/9564548/files/17196884.pdf); [Breine et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC9524621/); [Bovalino & Kingsley 2021 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8581084)
- [Donelan, Kram & Kuo 2001, Preferred step width](https://www.sfu.ca/locomotionlab/assets/stepwidth2001.pdf); [Wu et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6889403); [Arellano & Kram 2011](https://grants.hhp.uh.edu/arellano/docs/J%20Biomech%202011%20Arellano.pdf); [Stiffler-Joachim et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7740069); [Nagahara et al. 2016](https://scitepress.org/PublishedPapers/2016/60585/pdf/index.html)
- [Moissenet, Leboeuf & Armand 2019, Sagittal gait kinematics predicted from speed](https://pmc.ncbi.nlm.nih.gov/articles/PMC6606631); [Brunnekreef et al. 2005, citing Coutts 1999](https://pmc.ncbi.nlm.nih.gov/articles/PMC555760/table/T3); [Mann & Hagy 1980 (abstract)](https://pubmed.ncbi.nlm.nih.gov/7416353/)

---

## Brief 2: Starting, stopping, turning and cutting

Source doc: https://claude.ai/artifact/XQe7UW4opBYTT2r6mPrTfJ

Dec 15, 2026 @CJ

### Placeholder check

Three of the six placeholders need changing: braking is too strong as a sustained value, the trunk lean cap is too low for the first steps, and the cut timing should scale with angle and include a braking step before the plant. H = body height. Values marked \[est.\] are my own fits or arithmetic on the cited numbers.

| Quantity | Current | Recommended | Verdict | Main source |
| --- | --- | --- | --- | --- |
| Start acceleration | 4 + 0.45 × vmax m/s² (7.8 at 8.5 m/s) | a0 = vmax / τ, τ = 1.15–1.2 s (7.1–7.8 m/s² for vmax 8.0–9.3). Acceleration then falls linearly with speed: a = a0 (1 − v / vmax) | Close but 3–8% high, and it rises with vmax where the data stay flat | [Dobbin 2022](https://e-space.mmu.ac.uk/628517/3/Sprint%20mechanical%20properties%20of%20professional%20rugby%20league%20.pdf), [Li 2025](https://ojs.srce.hr/index.php/kinesiology/article/view/34245/17882), [Samozino 2016](https://scispace.com/pdf/a-simple-method-for-measuring-power-force-velocity-497qtuipgy.pdf) |
| Braking | 6.5–11 m/s² | Average over a stop 4.2–5.3 m/s²; instantaneous peak 8.4–10.3 m/s²; braking ramps up, early 3.8–4.7 and late 5.5–6.2 m/s² | Peak range is right; too high as a sustained value (a stop from 8.5 m/s would take 4.5 m instead of about 7 m) | [Harper 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351), [Chen 2024](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11812162/), [Lin 2025](https://e-space.mmu.ac.uk/641040/1/ejsc.70014.pdf) |
| Lean from acceleration | 0.9 × a / g, cap 0.45 rad | Trunk segment: 0.86, 0.77, 0.72 rad at toe-off of steps 1–3. Fit \[est.\]: trunk lean = lean\_steady(v) + 0.61 × √(a / a0). The 0.45 rad cap fits the whole-body force line (asin of RFmax ≈ 0.45), not the trunk | Cap too low for the trunk in the first 3–5 steps | [Standing & Maulder 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5358026), [Haugen 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6655540) |
| Cut timing | 0.12 s plant + 0.18 s push-off (0.30 s) | Final plant contact ≈ 0.10 + 0.0023 × angle(°) s \[est. fit\]: 0.20 s at 45°, 0.30 s at 90°, 0.51 s at 180°. Add a penultimate braking contact of 0.19–0.20 s before a 90° cut | Right for 90°, too long for 45°; missing the braking step | [Dos'Santos 2021a](https://salford-repository.worktribe.com/OutputFile/1486606), [Dos'Santos 2021b](https://pmc.ncbi.nlm.nih.gov/articles/PMC8363537) |
| Plant split (brake vs push) | 0.12 / 0.18 s | No measured split found. Speed within a 90° plant falls 0.63 m/s, then recovers 0.43 m/s, so keep a 40:60 split as a placeholder | Unverified | [Suzuki, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/5662/5154) |
| Pelvis drop in plant | 0.05 × H | About 0.03 × H during the plant (4.9 cm, 42% → 39% of height; men 2.9 cm, women 6.9 cm), from a pelvis already lowered on the approach | Slightly high; n = 6 in-game cuts only | [Sasaki 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4519200) |

### 1. Acceleration from standing

Team-sport athletes from a standing start take steps of about 1.0, 1.1 and 1.3 m at roughly 4.5–4.7 steps/s, with the trunk leaning 0.86 rad (49°) from vertical at the first toe-off. No open source gives a step-by-step table for steps 4–8 in team-sport athletes, so those rows use track sprinters' 4-step averages.

#### Step by step

| Step | Step length (m) | Step freq (Hz) | Contact (s) | Flight (s) | Step speed (m/s) | Trunk lean from vertical, toe-off | Population (n) | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.98 | 4.53 | 0.180 | 0.042 | ≈4.4 \[est. SL×SF\] | 49° (0.86 rad) | Team-sport men, split standing start (10) | [Standing & Maulder 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5358026) |
| 2 | 1.12 | 4.74 | 0.160 | 0.049 | ≈5.3 \[est.\] | 44° (0.77 rad) | same | same |
| 3 | 1.27 | 4.67 | 0.150 | 0.063 | ≈5.9 \[est.\] | 41° (0.72 rad) | same | same |
| 1–3 (per step) | ≈1.05 \[est. stride/2\] | — | 0.17–0.23 | 0.05–0.06 | hip 5.4–6.0 at step-3 toe-off | — | Field-sport men, standing (20) | [Murphy, Lockie & Coutts 2003](https://pmc.ncbi.nlm.nih.gov/articles/PMC3963247) |
| 1–4 mean | 1.18 \[est.\] | 4.65 | — | — | 6.5 at end of step 4 | — | Track sprinters, blocks (12) | [Nagahara 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5450322) |
| 5–8 mean | 1.58 \[est.\] | 4.77–4.87 (peak at step 8) | — | — | 8.3 at end of step 8 | — | same; freq from soccer (37) and sprinters | Nagahara 2017; [Murata 2018](https://www.mdpi.com/2075-4663/6/4/169); [Nagahara 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4133722) |
| 17–20 | 1.83 | — | 0.047 s shorter than steps 1–4 | 0.045 s longer | 8.54 | — | Soccer players (37) | Murata 2018 |
| ≈25 (max speed) | 2.03–2.10 | — | 0.090 | — | 10.0 | ≈14° (0.24 rad) | Track sprinters (12) | Nagahara 2014, 2017 |

Track sprinters' acceleration has two breakpoints, at step 4.4 ± 0.9 and step 14.1 ± 2.0, where the trunk and step pattern change ([Nagahara 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4133722)). Rugby players from standing reach 3.4–3.6 m/s in step 1, the same as sprinters from blocks, but gain less speed over the first three contacts (2.5–2.6 against 3.3 m/s; [Wild 2018](https://cronfa.swansea.ac.uk/Record/cronfa40694/Download/0040694-12062018135404.pdf), n = 48).

#### Speed curve (force-velocity profile)

Speed from standing follows v(t) = vmax (1 − e^(−t/τ)), so a0 = vmax / τ and acceleration falls linearly with speed ([Samozino 2016](https://scispace.com/pdf/a-simple-method-for-measuring-power-force-velocity-497qtuipgy.pdf)).

| Population (n) | F0 = a0 (m/s²) | V0 (m/s) | τ (s) | RFmax | Source |
| --- | --- | --- | --- | --- | --- |
| Junior male basketball (19) | 7.58 ± 1.19 | 8.82 ± 0.65 | 1.16 \[est. V0/F0\] | — | [Li 2025](https://ojs.srce.hr/index.php/kinesiology/article/view/34245/17882) |
| Pro rugby league, forwards / backs (132) | 7.7 / 7.8 | 8.93 / 9.27 | 1.16 / 1.19 \[est.\] | 44.5–45.5% | [Dobbin 2022](https://e-space.mmu.ac.uk/628517/3/Sprint%20mechanical%20properties%20of%20professional%20rugby%20league%20.pdf) |
| Female soccer (116) | 7.1 | 8.03 | 1.10 | — | [Vescovi & Jovanović 2021](https://www.frontiersin.org/articles/10.3389/fspor.2021.629694) |
| Elite track sprinters (9) | ≈8.1 \[est.\] | 10.05 | 1.24 | — | Samozino 2016 |
| National-team men, many sports (666) | 7–10 | 7.5–11 | — | 41–52% | [Haugen 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6655540) |
| Basketball + volleyball (99) | 12.96 (median; implausible, IQR to 28) | 7.97 | — | 0.50 | [2024 COD study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11595913/) |

Gate-timed tests miss about 0.3 s of the start: matching Standing & Maulder's 5 m in 1.10 s with vmax 8.5 and τ 1.15 needs that offset \[est.\]. Basketball players test at 5 / 10 / 20 m in about 1.05–1.07 / 1.78–1.83 / 3.08–3.16 s ([Morrison 2022 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9213321/table/Tab7)).

#### What happens in real basketball games

Players rarely reach test speeds in games: peak game speed is 5.6–6.7 m/s, and court tracking shows peak accelerations of 3.1–4.6 m/s². Tracking systems smooth these heavily, so they understate true peaks.

| Quantity | Value | Population (n) | Source |
| --- | --- | --- | --- |
| Max game speed | guards 6.67, centres 5.92 m/s | Experienced men, 15 Hz GPS (25) | [Puente 2017](https://pubmed.ncbi.nlm.nih.gov/27467516/) |
| Peak game speed | 5.6–6.1 m/s | Euroleague reserve team, LPS (13) | [García 2020](https://jssm.org/jssm-19-256.xml%3EFulltext) |
| Peak game acceleration | centres 3.1–3.2, forwards 3.3–3.4, guards 3.4–3.5 m/s² | Elite U18 men, 20 Hz LPS (94) | [Vázquez-Guerrero 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6720027/) |
| Mean peak acceleration | guards 4.55 m/s² | U18 women (48) | [Reina 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6680831) |

### 2. Deceleration and stopping

A maximal stop takes about 3 steps from 4.4 m/s and 6–7 steps from 7+ m/s, covers 3–8 m in 1.0–2.0 s, and averages 4.2–5.3 m/s². Braking is stronger than accelerating: instantaneous peaks reach 8.4–10.3 m/s², and in soccer games peak decelerations exceed peak accelerations.

#### Stopping distance, time and steps

Two groups of studies disagree on average deceleration, so both are shown. Graham-Smith's laser data give 3.3–3.4 m/s²; the radar studies give 4.2–5.3 m/s².

| Approach speed (m/s) | Distance (m) | Time (s) | Steps | Avg decel (m/s²) | Peak decel (m/s²) | Population (n) | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4.4 | 2.93 | — | ≈3 | 3.3 \[est. v²/2d\] | — | Men, laser (9) | [Graham-Smith 2018](https://commons.nmu.edu/cgi/viewcontent.cgi?article=1394&context=isbs); steps from [Harper slides](https://sprinz.aut.ac.nz/__data/assets/pdf_file/0010/977059/Keynote-Deceletation_Damian-Harper.pdf) |
| 5.8 / 6.7 | 4.94 / 6.61 | — | — | 3.4 \[est.\] | — | same | same |
| 7.2 | 7.93 | — | ≈6 | 3.3 \[est.\] | — | same | same |
| 5.31 / 6.61 / 7.70 | 3.03 / 5.04 / 7.76 | 1.01 / 1.35 / 1.67 | — | 4.74 / 4.55 / 4.21 | — | Collegiate men, radar (18) | [Chen 2024](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11812162/) |
| 7.05 | 6.87 | 1.97 | 7.2 ± 1.5 | 4.87 | 6.15 | Team-sport men, radar + force plates (32) | [Lin 2025](https://e-space.mmu.ac.uk/641040/1/ejsc.70014.pdf) |
| 7.17–7.35 | 6.53–6.86 | 1.47–1.50 | — | 4.39–4.44 (early 3.8, late 5.5–6.0) | 8.40–8.48 | University team-sport athletes, radar (38) | [Harper 2022 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351); [Harper 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12913331/) |
| 8.68 | 7.62 | 1.52 | — | 5.28 (early 4.7, late 6.2) | 10.25 | Faster team-sport athletes (n not shown) | Harper 2020 data, via [slides](https://sprinz.aut.ac.nz/__data/assets/pdf_file/0010/977059/Keynote-Deceletation_Damian-Harper.pdf) |

Game data from other sports: soccer peak decelerations are −5.7 to −6.3 m/s² against accelerations of 4.4–4.7 m/s², and AFL players in a maximal braking drill shed 8.0 m/s in 2.1 s with a mean peak of −5.3 m/s² ([Harper 2022 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351)). No study reports peak in-game deceleration for male basketball players; they report only counts beyond ±2 m/s² (about 10 of each in the busiest minute; [García 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8919871), n = 13).

#### Braking steps and posture

The first braking steps are short contacts (0.14–0.16 s) and the later ones lengthen past 0.22 s, as the knee sinks from 35° at touchdown to 93°. I found no measured backward trunk angle while braking. The force vector tilts back about 22–25° from vertical, which matches atan(a/g) for a 4.4–4.9 m/s² deceleration.

| Quantity | Value | Population (n) | Source |
| --- | --- | --- | --- |
| Contact time, braking steps 1–6 | 160, 150, 170, 225, then 225+ ms | Not named on slides | [Harper slides](https://sprinz.aut.ac.nz/__data/assets/pdf_file/0010/977059/Keynote-Deceletation_Damian-Harper.pdf) |
| First braking step contact | 0.14 ± 0.03 s | Team-sport men (32) | [Lin 2025](https://e-space.mmu.ac.uk/641040/1/ejsc.70014.pdf) |
| Knee flexion, first braking step | 35° at touchdown, 93° peak | same | same |
| Ground force, first braking step | peak vertical 3.97 BW, horizontal −1.84 BW | same | same |
| Force vector tilt backward | mean 22°, peak 25° from vertical \[est. asin of 0.38 and 0.43\] | same | same |
| Foot ahead of COM at braking contact | 0.39 / 0.40 / 0.44 m at 3.6 / 5.8 / 6.5 m/s approach | One soccer player | Jordan et al., via Harper 2022 review |
| COM during a 13 m stop | 30 cm behind the foot; COM height 86 cm; forward-back excursion 48 cm | Adults (16) | Cesar & Sigward, via Harper 2022 review |
| Steps braking into a turn (20 m approach) | 2.9 at 45°, 5.4 at 90°, 6.3 at 180° | Soccer (23) | via Harper 2022 review |

### 3. Turning while running

On wide bends (r ≈ 38–45 m) the mean whole-body lean comes within 0.3–2° of tan(lean) = v² / (g r), with a ±2.5–4° sway on top that alternates each step. On tight curves (r ≤ 3.5 m) the formula and the measurements part ways, because the centre of mass (COM) runs on a smaller radius than the feet and the torso leans less than the whole body. Predicted values below are my arithmetic, atan(v² / g r) with g = 9.81.

#### Lean against the prediction

| Study (n) | Radius (m) | Speed (m/s) | Measured lean | Predicted | Difference | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Male sprinters (7) | 37.72 | 9.36 | Touchdown: inside leg 10.3°, outside 15.2°, mean 12.75° | 13.3° | −0.6° | [Churchill, Salo & Trewartha 2015](https://core.ac.uk/download/42540482.pdf) |
| Sprinters, lane 2 (9) | 37.72 | 9.32 | mean 12.5° | 13.2° | −0.7° | [Churchill, Trewartha & Salo 2018](https://core.ac.uk/download/145638032.pdf) |
| same, lane 5 | 41.41 | 9.33 | mean 11.8° | 12.1° | −0.3° | same |
| same, lane 8 | 45.10 | 9.53 | mean 10.55° | 11.6° | −1.0° | same |
| Soccer players (8) | 3.5 | 5.4 (probably approach speed) | Torso about 22–23° | 40.3° | about −17° | [Smith, Brice & Dyson 2007](https://www.jssm.org/suppls/10/Suppl.10.44-46.php) |
| Men (13) | 2.5 | 3.6 (COM) | Ground-force angle 36.5° from vertical (a force angle, not a body angle) | 27.8° | +8.7°; matching it needs a COM radius of about 1.8 m \[est.\] | [Luo & Stefanyshyn 2012](https://cob.silverchair.com/jeb/article-pdf/215/24/4314/1871868/4314.pdf) |
| Walking (5) | 0.5–2.0 | — | Body tilt about 21° at 0.4 g | 21.8° | about −1° | [Imai 2001](https://www.doi.org/10.1007/S002210000533) |

On the straight, the same sprinters sway ±3.5–4° each step ([Churchill 2015](https://core.ac.uk/download/42540482.pdf)). The bend adds the inward mean lean on top of that sway, so the outside-leg step always leans further in.

#### Maximum speed, lateral acceleration and turn rate against radius

Runners hold about 0.5 g sideways at r = 6 m, rising to about 0.9 g at r = 1 m. The tightest turns are the fastest in turn rate (171°/s at r = 1 m) but the slowest in speed. Lateral acceleration and turn rate are my arithmetic (v²/r and v/r).

| Radius (m) | Max speed (m/s) | Speed loss vs straight | Lateral accel | Turn rate | Population (n) | Source |
| --- | --- | --- | --- | --- | --- | --- |
| straight | 7.70 | — | — | — | Recreational men (5) | [Chang & Kram 2007](https://journals.biologists.com/jeb/article/210/6/971/17323/Limitations-to-maximum-running-speed-on-flat) |
| 6 | 5.66 | −26% | 0.54 g | 54°/s | same | same |
| 4 | 5.07 | −34% | 0.66 g | 73°/s | same | same |
| 3 | 4.49 | −42% | 0.69 g | 86°/s | same | same |
| 2 | 3.77 | −51% | 0.72 g | 108°/s | same | same |
| 1 | 2.99 | −61% | 0.91 g | 171°/s | same | same |
| 2.5 | 3.6 | — | 0.53 g | 82°/s | Men (13) | [Luo & Stefanyshyn](https://cob.silverchair.com/jeb/article-pdf/215/24/4314/1871868/4314.pdf) |
| 9.15 | 6.27–6.45 (average over a 17 m arc from a start) | −4 to −6% | about 0.46 g | about 40°/s | U-20 soccer (28) | [Loturco 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7433323) |
| 17.2 | 8.21 (straight 9.12) | −10% | 0.40 g | 27°/s | NCAA sprinters (9) | [Diaz 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11093109/) |
| 36.5 | 8.75 | −4.1% | 0.21 g | 13.7°/s | same | same |
| 37.72 | 9.39 (straight 9.86) | −4.7% | 0.24 g | 14.3°/s | Sprinters (7) | [Churchill 2015](https://core.ac.uk/download/42540482.pdf) |

Chang & Kram fitted v\_curve / V0 = 0.746 × (R g / V0²)^0.363. That fit reaches full speed at R g / V0² ≈ 2.24 (about 13.5 m for V0 = 7.7 m/s), yet Diaz still finds a 10% loss at 17.2 m in faster runners, so the fit underestimates the loss on wider curves \[est.\].

#### Inside and outside leg

| Quantity | Inside leg | Outside leg | Population (n) | Source |
| --- | --- | --- | --- | --- |
| Contact time, r = 1–6 m | 0.203 → 0.290 s | 0.190 → 0.261 s (straight 0.159) | Recreational men (5) | [Chang & Kram 2007](https://journals.biologists.com/jeb/article/210/6/971/17323/Limitations-to-maximum-running-speed-on-flat) |
| Step frequency, r = 1–6 m | about 3.72 steps/s, unchanged; steps shorter | same | same | same |
| Contact time, r ≈ 37–42 m | 0.108–0.125 s | 0.096–0.112 s (about 7–13 ms shorter) | Sprinters (6–12 per study) | [Churchill 2015](https://core.ac.uk/download/42540482.pdf), [Alt 2015](https://www.pubmed.gov/25495196/), [Ohnuma 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6006540), [Ishimura 2010](https://ojs.ub.uni-konstanz.de/cpa/article/view/4574/4261) |
| Step length / frequency, r = 37.72 m | 2.16 m / 4.39 Hz | 2.12 m / 4.46 Hz (straight 2.20 m / 4.5 Hz) | Sprinters (7) | Churchill 2015 |
| COM turn during one contact | 4.1° | 2.5° | same | same |
| Peak hip adduction / ankle eversion / hip external rotation, r = 36.5 m | 13.8° / 12.7° / 21.6° | 5.5° / 2.6° / 12.9° (straight 8.8 / 6.6 / 16.7) | Sprinters (6) | Alt 2015 |
| Contact time, r = 6 and 18 m, 2–6 m/s | no difference | no difference | Recreational runners (11) | [Mesquita 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10861085/) |

#### Head and trunk lead the turn

The head turns toward the new path about 0.2–0.26 s before the body does, by 15–40°, and gaze leads by about 0.56 s. All of this was measured in walking; I found no running data.

| Quantity | Value | Population (n) | Source |
| --- | --- | --- | --- |
| Head yaw peak before a 90° corner | 240 ± 60 ms ahead of the path; head leads trunk by 0.44 s; peak head yaw 36 ± 11° | Adults walking 1.33 m/s (6) | [Grasso 1998](https://web.math.princeton.edu/~sswang/CB-pediatric/grasso_berthoz98_locomotor-children.pdf) |
| Gaze and head lead over pelvis heading | gaze 557 ms and 27.5°; head 264 ms and 14.8°, regardless of curvature and speed | Walking about 0.8 m/s (10) | [Authié 2015](https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2015.00312/full) |
| Head anticipation, 45–180° turns | starts about 1.1 m before the turn; head yaw vs heading 12.7–40.5° | Walking 1.42 m/s (24) | [Sreenivasa 2008](https://link.springer.com/article/10.1007/s00221-008-1525-3) |

Converted to running \[est.\]: a 0.2–0.26 s lead is about one step at 3.7 steps/s.

### 4. Cutting at 45° and 90°

A 45° cut is one plant of about 0.20 s with almost no speed lost; a 90° cut is a 0.19–0.20 s braking step followed by a 0.25–0.31 s plant, losing about a quarter of the speed. Athletes also turn less than the cone layout asks: the COM path turns about 70% of the nominal angle, and less at higher speed.

#### Contact times and speeds

PFC is the penultimate (second-to-last) foot contact; FFC is the final plant.

| Cut | Approach (m/s) | PFC (s) | FFC plant (s) | Speed at FFC → exit (m/s) | Population (n) | Source |
| --- | --- | --- | --- | --- | --- | --- |
| 45° | 5.22 | — | 0.203 ± 0.025 | 5.06 → 5.27 | Male team sport (27) | [Dos'Santos 2021a](https://salford-repository.worktribe.com/OutputFile/1486606) |
| 45° | 5.83 | — | 0.157 ± 0.019 | — | Soccer, men and women | Havens & Sigward 2014, via [Dos'Santos 2018 review](https://salford-repository.worktribe.com/OutputFile/1490896) |
| 45° | 3.95 | — | 0.28 ± 0.03 | — | Recreational soccer men (20) | [Sankey 2020](https://researchonline.ljmu.ac.uk/id/eprint/12401/3/Whole-body%20dynamic%20stability%20in%20side%20cutting%20implications%20for%20markers%20of%20lower%20limb%20injury%20risk%20and%20change%20of%20direction%20performance.pdf) |
| 45° | 2 / 3 / 4 / 5 | — | 0.45 / 0.28 / 0.24 / 0.20 | — | Active women (14) | Vanrenterghem 2012, via review |
| 45° reactive | — | — | 0.23–0.26 (live opponent); 0.42–0.51 (video cue) | — | Elite female basketball (12) | Spiteri 2014/15, via review |
| 60° | 5.83 / 4.49 | — | 0.206 / 0.235 | — | Male basketball (7) | Kimura & Sakurai 2013, via review |
| 90° | 4.51 | — | 0.302 ± 0.039 | 3.43 → 3.29 | Male team sport (27) | Dos'Santos 2021a |
| 90° | 4.58 | 0.202 ± 0.041 | 0.307 ± 0.058 | 3.45 → 3.30 | Male multidirectional (61) | [Dos'Santos 2021b](https://pmc.ncbi.nlm.nih.gov/articles/PMC8363537) |
| 90° | 4.40 | 0.192 ± 0.038 | 0.261 ± 0.045 | — | Female soccer (22) | [Jones, Herrington & Graham-Smith 2016](https://salford-repository.worktribe.com/OutputFile/1494081) |
| 90° | — | — | 0.252 ± 0.059 | — | Soccer | Havens & Sigward 2014, via review |
| 90° into a defensive shuffle | — | — | 0.32–0.35 | — | Female basketball | Spiteri 2015, via review |

In a field test, U17 soccer players slowed from 6.65 to 6.06 m/s for a 45° cut and from 6.40 to 4.25 m/s for a 90° cut, decelerating over 4.3 and 7.1 m ([Hader 2015](https://hrcak.srce.hr/file/206957), [Hader 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4773143), n = 12). Within a 90° plant, speed dips 0.63 m/s and recovers 0.43 m/s before toe-off ([Suzuki, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/5662/5154), n = 20). The COM path turned 30.6° for a nominal 45° cut and 63.4° for a 90° cut ([Havens 2013](https://digitallibrary.usc.edu/asset-management/2A3BF1LG0ZEA), n = 25).

#### Body lowering and joint angles in the plant

The knee meets the ground at 15–27° and bends to 50–64°; the penultimate braking step bends much deeper, to about 104°. The only absolute COM drop comes from six in-game defensive cuts. Havens and Dos'Santos disagree on knee flexion at 90°, so both are shown.

| Quantity | 45° | 90° | Population (n) | Source |
| --- | --- | --- | --- | --- |
| Knee flexion at plant contact | 27.4° | 23.5° | Male team sport (27) | [Dos'Santos 2021a](https://salford-repository.worktribe.com/OutputFile/1486606) |
| Knee flexion at plant contact | 25.2° | 14.7° | Soccer (25) | [Havens 2013](https://digitallibrary.usc.edu/asset-management/2A3BF1LG0ZEA) |
| Peak knee flexion, plant | 55.8° | 64.2° (62.5° in n = 61) | Male team sport | Dos'Santos 2021a, 2021b |
| Peak knee flexion, plant | ≈42° \[est. contact + excursion\] | ≈50° \[est.\] | Soccer (25) | Havens 2013 |
| Peak knee flexion, penultimate vs plant | — | 104° vs 62° | Female soccer (22) | [Jones 2016](https://salford-repository.worktribe.com/OutputFile/1494081) |
| Hip flexion at plant contact | 46–53° | 32–47° | Soccer, team sport | Havens 2013, Dos'Santos 2021a |
| COM height at contact → lowest → toe-off | 42% → 39% → 42% of H; drop 4.9 ± 2.5 cm (men 2.9, women 6.9) | angle not set | In-game defensive cuts (6) | [Sasaki 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4519200) |
| COM height and performance | Lower COM in the plant goes with sharper cuts and faster 505 times (r = 0.54); no raw heights |  | Women (36); college basketball men (14) | [DeRosia 2023](https://digitalcommons.wku.edu/ijesab/vol8/iss11/49), [Sasabe 2022](https://www.jstage.jst.go.jp/article/ijshs/20/0/20_202205/_article/-char/en) |

#### Foot placement, trunk and pelvis

The plant foot lands about 0.17–0.24 × H to the side of the COM, the trunk leans toward the new direction, and the pelvis has already rotated part of the way.

| Quantity | 45° | 90° | Population (n) | Source |
| --- | --- | --- | --- | --- |
| Lateral foot distance at contact | — | 0.308 ± 0.051 m, ≈0.17 × H \[est. with H = 1.77 m\] | Male (61) | [Dos'Santos 2021b](https://pmc.ncbi.nlm.nih.gov/articles/PMC8363537) |
| Foot to extrapolated COM, side to side | 0.428 m, ≈0.24 × H \[est. with H = 1.8 m\] | — | Male (20) | [Sankey 2020](https://researchonline.ljmu.ac.uk/id/eprint/12401/3/Whole-body%20dynamic%20stability%20in%20side%20cutting%20implications%20for%20markers%20of%20lower%20limb%20injury%20risk%20and%20change%20of%20direction%20performance.pdf) |
| COM to centre-of-pressure separation, side to side | over 0.25 × H, larger at 90° |  | Soccer (25) | Havens 2013 |
| Trunk lean toward new direction at contact | 9.3°, then 4.8° more during stance | 15.2°, then 8.9° more | Soccer (25) | Havens 2013 |
| Lateral trunk flexion at contact (sign not defined) | 20.9° | 15–18°, peak 26.6° | Male team sport (27, 61) | Dos'Santos 2021a, 2021b |
| Pelvis rotated toward new direction | 7–14° | 34–49° (37° at 110°) | Soccer and team sport | Havens & Sigward 2015 via review; [Sigward 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4387120); Dos'Santos 2021b |
| Hip abduction at contact | 2.5–7.4° | 17–24° | Soccer (25, 45) | Havens 2013, Sigward 2015 |

### 5. Turning 180°

Running into a 180° turn takes two long contacts after the braking steps: a deep penultimate step (0.35–0.44 s, knee to 100–120°) that does much of the braking, then a turning plant (0.38–0.57 s, knee to 64–69°). Turning on the spot from standing takes young adults about 3 steps and 2.3 s at a relaxed pace, with the head turning first.

#### While running (505 and shuttle turns)

| Quantity | Value | Population (n) | Approach (m/s) | Source |
| --- | --- | --- | --- | --- |
| Penultimate / final contact | 0.382 / 0.517 s | Female soccer (22) | 4.03 | [Jones, Herrington & Graham-Smith 2016](https://salford-repository.worktribe.com/OutputFile/1494081) |
| Penultimate / final contact, fast vs slow athletes | 0.35–0.39 vs 0.39–0.44 s / 0.38–0.39 vs 0.56–0.57 s | Men (40) | — | [Dos'Santos 2016/17](https://salford-repository.worktribe.com/OutputFile/1493836) |
| Final contact | 0.510 ± 0.083 s; speed 4.00 → 2.68 at contact → 2.20 m/s exit | Male team sport (27) | 4.00 | [Dos'Santos 2021a](https://salford-repository.worktribe.com/OutputFile/1486606) |
| Final contact, basketball | 0.42–0.47 s | Female basketball | — | Spiteri 2015, via [Dos'Santos 2018 review](https://salford-repository.worktribe.com/OutputFile/1490896) |
| Peak knee flexion, penultimate vs final | 122° vs 69° | Female soccer (22) | — | Jones 2016 |
| Peak knee flexion, penultimate vs final | 102–114° vs 64–69° | Team sport (52) | — | [Thomas 2020](https://e-space.mmu.ac.uk/626027/9/EffectofAsymmetryonBiomechanicalCharacteristicsDuring180-DegreeChangeofDirectionThomasetal.2020%20e.pdf) |
| Speed lost per contact | penultimate 1.4–1.6 m/s, final 2.1–2.2 m/s | Female soccer (18) | 3.88 | [Jones 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5968983) |
| Braking steps before the turn | 6.3 from a 20 m approach; 8–10 steps in the whole 505 test | Soccer (23); college basketball (40) | — | via [Harper 2022 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351) |
| 505 test time | 2.47 s traditional, 2.73 s modified | Men (61) | — | [Dos'Santos 2020](https://e-space.mmu.ac.uk/626014/3/Biomec%20determinants%20of%20mod%20and%20tra%20505%20-%20JSCR%20-%20R2.pdf) |

Two foot patterns appear: a "dual contact" where the penultimate foot stays down while the final foot braces, and a turn with a short flight between the two contacts ([Dos'Santos PFC review](https://e-space.mmu.ac.uk/626016/3/The%20role%20of%20the%20PFC%20-%20R2.pdf)). I found no data on how often players use a crossover against an open step for a running 180°.

#### On the spot or from a walk

| Quantity | Value | Population (n) | Source |
| --- | --- | --- | --- |
| Steps for a 180° standing turn | 3.25 ± 0.41 young, 4.33 ± 0.49 older | 20 young (22 y), 20 older (67 y) | [Khobkhun 2022](https://mdpi.com/2076-3417/12/11/5474) |
| Turn speed and duration | 79°/s young, about 2.3 s per turn \[est. 180 ÷ speed\] | same | same |
| Onset order (young) | head 0.48 s, thorax 0.53, pelvis 0.58, leading foot 0.62, trailing foot 0.86 s | same | same |
| Steps and duration, turn in place | 4.1 steps, 2.2 s | Healthy older (16) | [McNeely & Earhart 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3912574) |
| Turn type | Young adults used only pivot (spin) turns in the timed up-and-go | Young (20) | [Thigpen 2000](https://pubmed.ncbi.nlm.nih.gov/11087304/) |
| Spin vs step turn | Spin: pivot on the stance (front) foot toward its side, narrow base. Step: step the other foot out toward the new direction, wide base. The choice depends on which foot is in front when the cue comes, and the turn starts within one step | Healthy adults walking | Hase & Stein 1999 (abstract, J Neurophysiol) |

### What this means for a procedural model

Drive every transition from one physical state (speed v, acceleration a, turn radius r) and derive the pose from it, rather than timing each move separately. Each formula below is a fit or a reading of the tables above; fits marked \[est.\] rest on a few points and should be checked in the sandbox. H is body height, angles are in radians unless marked.

#### Starting

Speed follows a first-order curve with a time constant of about 1.15 s, so acceleration is highest at the first step and falls linearly with speed.

```latex
v(t) = v_{max}\left(1 - e^{-t/\tau}\right), \quad a = \frac{v_{max}}{\tau}\left(1 - \frac{v}{v_{max}}\right), \quad \tau \approx 1.15\ \text{s}\ (1.10\text{--}1.20)
```

- **Cadence:** near its maximum from the first step, about 4.5–4.8 steps/s, scaled by √(0.972 / leg length). Step length = v / cadence, so it grows from about 0.55 × H at step 1 to 0.70 × H at step 3. Blend to the Brief 1 steady-state cadence as a falls toward 0. Brief 1's formula gives only about 3 steps/s at 4.4 m/s, so using it during acceleration makes the first steps far too long and slow.
- **Contact time:** 0.18, 0.16, 0.15 s for steps 1–3, falling toward 0.09–0.10 s at top speed; flight 0.04 s rising to about 0.06 s by step 3.
- **Trunk lean** \[est. fit to three points\]: lean = lean\_steady(v) + 0.61 × √(a / a0), with lean\_steady ≈ 0.25 rad. This gives 0.81, 0.73 and 0.46 rad at 0.2, 0.55 and 2.4 s, against 0.86 and 0.72 measured at steps 1 and 3. Keep the 0.45 rad cap only for the whole-body line from foot to COM.
- **Game realism:** basketball players peak at 5.6–6.7 m/s in games, well under their 8–9 m/s test speeds, so most on-court starts end before the curve flattens.

#### Stopping

```latex
a_{brake} \approx 4.5\ \text{m/s}^2\ (4.2\text{--}5.3), \quad t_{stop} \approx \frac{v}{a_{brake}}, \quad N_{steps} \approx \max(1,\ 1.25\,v - 2.5)
```

- **Profile:** ramp braking from about 0.85 × a\_brake early in the stop to 1.3 × a\_brake in the last steps (early 3.8–4.7, late 5.5–6.2 m/s²). Clamp instantaneous peaks to 8.5–10 m/s². The step count is \[est.\] from 3 steps at 4.4 m/s and 6–7 steps at 7.0–7.2 m/s.
- **Braking steps:** contacts of 0.15 s for the first two steps, lengthening to 0.17 then 0.225+ s; plant each foot 0.39–0.44 m (≈0.22–0.25 × H \[est.\]) ahead of the COM.
- **Posture:** tilt the foot-to-COM line back by atan(a / g) ≈ 0.42–0.50 rad. Bend the knee from about 0.6 rad at touchdown to 1.6 rad on the first braking step, which lowers the pelvis. The trunk's own backward angle was not measured; I'd keep it close to upright and let the legs carry the tilt \[est.\].

#### Turning while running

```latex
\tan\theta_{lean} = \frac{v^2}{g\, r_{COM}}, \qquad \frac{v_{max}(r)}{V_0} = \min\!\left(1,\ 0.746\left(\frac{r g}{V_0^2}\right)^{0.363}\right), \qquad \omega = \frac{v}{r}
```

- **Lean:** use the COM path radius, which on tight turns sits inside the foot path (about 1.8 m for a 2.5 m foot path \[est. from one study\]). Apply it to the whole-body foot-to-COM line; on tight turns the torso leans less, about 0.4 rad where the body line reaches 0.7 rad \[est. from Smith 2007\].
- **Grip limit:** cap lateral acceleration at about 0.9 g at r = 1 m, 0.7 g at 2–3 m, 0.5 g at 6 m and 0.4 g at 17 m. Slow the figure to v\_max(r) when it asks for a tighter turn than the cap allows. The speed fit underestimates the loss above about 13 m, so blend toward a 10% loss at 17 m for fast runners.
- **Per step:** add a ±0.05–0.07 rad side sway each step, with the outside-leg step leaning further in. Lengthen inside-leg contact 7–13% and lower its step frequency slightly; add about 0.08 rad extra hip adduction on the inside leg.
- **Head lead:** yaw the head toward the new heading about 0.25 s (about one step) ahead of the pelvis, by up to 0.25–0.7 rad, with the trunk between them \[est. from walking data\].

#### Cutting

```latex
t_{plant}(\theta, v) \approx \left(0.10 + 0.0023\,\theta_{deg}\right)\left(\frac{v_\theta}{v}\right)^{0.7}\ \text{s}, \qquad v_\theta = 5.6 - 0.009\,\theta_{deg}\ \text{m/s}
```

- **Plant time** \[est.\]: the angle term fits Dos'Santos 2021a (0.20 s at 45°, 0.30 at 90°, 0.51 at 180°), measured at each angle's own approach speed, which vθ approximates (5.2, 4.5 and 4.0 m/s). The speed term fits Vanrenterghem's 45° data from 3 to 5 m/s and underestimates at 2 m/s.
- **Braking step:** for cuts of 60° or more, add a penultimate contact of 0.19–0.20 s with the knee bending to about 1.8 rad.
- **Executed angle:** turn the COM path by about 0.7 × the requested angle per cut, less at higher speed, and let the next steps finish the turn.
- **Speed out:** about 100% of approach speed at 45°, 72% at 90°, 55% at 180° (interpolate between).
- **Pose at plant contact:** foot 0.17 × H to the side of the pelvis at 90° (up to about 0.24 × H from the extrapolated COM); trunk leaning toward the new direction 0.16 rad at 45° and 0.27 rad at 90°, adding 0.08 and 0.15 rad during stance; pelvis already rotated 0.12–0.25 rad at 45° and 0.6–0.85 rad at 90°; knee 0.25–0.45 rad at contact, bending to 0.9–1.1 rad.
- **Pelvis drop:** 0.03 × H during the plant (0.016 × H men, 0.04 × H women), from a pelvis already lowered on the approach.

#### Turning 180°

- **Running:** braking steps as in Stopping, then a penultimate contact of 0.35–0.44 s with the knee bending to 1.8–2.1 rad, then a turning plant of 0.38–0.57 s with the knee to 1.1–1.2 rad. Exit at about 0.55 × approach speed.
- **On the spot:** about 3 steps; pivot on the front foot (a spin turn) toward its own side, otherwise step the free foot out toward the new direction. Start the rotation top-down: head, then thorax about 0.05 s later, pelvis 0.05 s after that, leading foot 0.04 s after, trailing foot about 0.25 s after the leading foot. A relaxed turn takes about 2.3 s; no data exist for an athletic turn on the spot, so a sandbox speed-up is a guess.

### Gaps

These questions had no open data; each is a candidate for frame-measured video.

- **Backward trunk angle while braking:** no study measured it; only the force-vector tilt is known.
- **Steps 4–8 from a standing start in team-sport athletes:** published only in figures; the table uses track-sprinter averages.
- **COM drop in controlled cuts and in basketball:** the only absolute value is 6 in-game cuts (Sasaki 2015); no standing-COM baseline was verified.
- **Braking against push-off split within the plant step:** not reported in any source opened.
- **Head and trunk lead in running turns:** only walking data.
- **Lean on tight turns with speed measured:** no study gives whole-body lean at r = 1–6 m.
- **Peak in-game deceleration for male basketball players, and basketball τ from radar:** only juniors (Li 2025) and count data.
- **Crossover against open-step turns at 180°, and an athletic 180° turn on the spot:** no timing data.
- **Not opened** (paywalled or blocked): Greene 1985, Hamill 1987, Hunter 2004, Hewit 2011, Hader 2016 deceleration paper, Judson curve-sprint papers, Thigpen 2000 and Akram 2010 full texts, Spiteri and Kimura originals (their values come via the Dos'Santos 2018 review).

### Sources

Every row above links the page its numbers came from. "Via review" means the number came from a review's summary and the original was not opened. The two reviews used most:

- [Dos'Santos et al. 2018, The effect of angle and velocity on change of direction biomechanics: an angle-velocity trade-off, Sports Med](https://salford-repository.worktribe.com/OutputFile/1490896)
- [Harper et al. 2022, review of horizontal deceleration in team sports](https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351)
- [García et al. 2020, JSSM 19:256 (corrected link for the game-speed row)](https://jssm.org/jssm-19-256.xml)

---

## Brief 3: Jumping and landing

Source doc: https://claude.ai/artifact/KXr6kyhvvM5aYjynVuAeTg

Dec 15, 2026 @CJ

Four of the six placeholders need changing and the arm upswing needs re-timing. The standing jump's dip is about 2.5× too fast and too shallow, the arm backswing is too small, and landing absorption is about twice as long as measured. The landing pelvis drop of 0.08 × H holds as a middle value.

**Gaps:** no measured knee tuck at the apex of an ordinary jump, no dip timing for quick in-game jumps, no basketball curve of jump height against approach speed, and only thin data on penultimate-step lowering. The formulas below mark every value I estimated.

### Placeholder check

| Placeholder | Current | Recommended | Verdict | Basis |
| --- | --- | --- | --- | --- |
| Dip duration (start to bottom) | 0.17 s | 0.45 s for a full standing jump (lab range 0.41–0.61 s) | Too short by about 2.5× | [Ferreira 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10464753), [Vaverka 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260575), [McHugh 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11208864) |
| Push-off duration (bottom to takeoff) | Not set | 0.27 s (0.26–0.30 s) | New value | Same three sources |
| Pelvis drop in dip | 0.12 × H | 0.17 × H default; 0.05 × H for a quick, shallow elite dip up to 0.20 × H for a deep one | Too shallow for a full jump | [McHugh 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11208864), [Mandic 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4355311), [Sánchez-Sixto 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6316300); NBA low end estimated from [Rauch 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7504515) knee angles |
| Arm backswing at bottom of dip | −0.75 rad | −1.15 rad (−67°) | Too small | [McErlain-Naylor 2014](https://repository.lboro.ac.uk/articles/Determinants_of_countermovement_jump_performance_a_kinetic_and_kinematic_analysis/9617123/files/17264789.pdf); [Ridgway 1990](https://ojs.ub.uni-konstanz.de/cpa/article/download/4298/3995) reports more (−1.9 to −2.1 rad, weaker source) |
| Arm upswing | About 2.7 rad on the way up | 1.8 rad at takeoff, then peak about 2.5–2.7 rad roughly 0.1 s into flight | Keep 2.7 as the in-flight peak only; takeoff value is lower | Takeoff from McErlain-Naylor 2014; in-flight peak and its timing are my estimate |
| Landing absorption time | 0.4 s | 0.20 s to deepest knee bend (0.17–0.26 s), then about 0.4–0.6 s back to standing | Too long for the absorbing part | [Heebner 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5763249), [Bates 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC4166408); recovery time estimated from [Rojano Ortega 2010](https://www.jssm.org/jssm-09-282.xml-Fulltext) |
| Landing pelvis drop | 0.08 × H | 0.08 × H for a natural landing from a 0.3–0.5 m jump; scale from 0.06 × H (stiff, low) to 0.14 × H (soft or high) | Confirmed as a middle value, but should scale | Geometric estimate from knee angles in [Verniba 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5243232) and Heebner 2017; [Lyle 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3947591) gives 0.06–0.07 × H one-legged |

### 1. Countermovement jump timing and dip depth

A self-selected maximal countermovement jump takes about 0.41–0.70 s to reach the bottom and another 0.26–0.30 s to push off, with the centre of mass dropping about 0.16–0.20 × height. The sandbox's 0.17 s dip and 0.12 × H drop are both too small for a maximal standing jump.

**Phase durations (force-plate, maximal effort)**

| Source | n, population | Unweighting (s) | Braking (s) | Dip total (s) | Propulsion (s) | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| [Ferreira et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10464753) | 21 combat athletes (men) | 0.29–0.31 | 0.16–0.17 | 0.45–0.47 (sum) | 0.29–0.30 | Hands on hips; 3 test days |
| [Ferreira et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10464753) | 21 active men | 0.29–0.30 | 0.12–0.16 | 0.41–0.46 (sum) | 0.26 | Hands on hips |
| [Vaverka et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260575) | 18 elite volleyball men, H 1.92 m | 0.39 | 0.21 | 0.61 (sum) | 0.26 | No arm swing |
| [Vaverka et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260575) | same | 0.42 | 0.16 | 0.58 (sum) | 0.29 | With arm swing; total 0.86 s |
| [McHugh et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11208864) | 10 men, H 1.81 m | – | – | 0.70 ± 0.19 | 0.30 ± 0.03 | Self-selected depth |
| [McHugh et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11208864) | same | – | – | 0.95 ± 0.37 | 0.43 ± 0.09 | Deep countermovement |

Dip totals marked "sum" are unweighting plus braking, added by me. Unweighting start depends on each lab's force threshold, so the Vaverka and McHugh dips include a slower first part. [Harman et al. 1990](https://pubmed.ncbi.nlm.nih.gov/2287261/) (18 men) adds that peak upward velocity comes about 0.03 s before takeoff and peak power about 0.07 s before.

**Dip depth (centre-of-mass drop, start to lowest point)**

| Source | n, population | Depth | Normalised | How normalised |
| --- | --- | --- | --- | --- |
| [McHugh et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11208864) | 10 men, H 1.81 m | 0.36 m self-selected (0.27 shallow, 0.47 deep) | 0.20 × H (0.15, 0.26) | Divided by mean height (mine) |
| [Mandic et al. 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4355311) | 11 pro basketball men, H 1.93 m | 0.335 m no arms; 0.305 m with arms | 0.17 × H; 0.16 × H | Divided by mean height (mine) |
| [Sánchez-Sixto et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6316300) | 29 basketball/soccer men, H 1.75 m | 0.32 × leg length | about 0.17 × H | Estimated with leg length ≈ 0.53 × H |

Mandic found the depth that maximised height was deeper than preferred (0.42 m without arms, 0.35 m with arms), but preferred depth cost under 1 cm of height. Jump height barely changes between self-selected and deep dips, so depth is a style choice.

**Joint angles at the lowest point** (included angle, 180° = straight)

| Source | n | Hip | Knee | Ankle |
| --- | --- | --- | --- | --- |
| [McErlain-Naylor et al. 2014](https://repository.lboro.ac.uk/articles/Determinants_of_countermovement_jump_performance_a_kinetic_and_kinematic_analysis/9617123/files/17264789.pdf) | 18 active men, with arm swing | 75 ± 15° | 81 ± 16° | 84 ± 9° |
| [Vaverka et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260575) | 18 volleyball men, with arm swing | 79 ± 10° | 72 ± 18° | 78 ± 7° |

So the knee bends to roughly 100–110° of flexion and the trunk leans well forward (hip at about 75–80°). No source gave dip timing for a quick in-game jump (a rebound or tip); that is a gap.

NBA players dip less. [Rauch et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7504515) measured 178 NBA players (H 2.00 m, jump 0.69 m): from standing to the bottom the knee flexed only 49 ± 11°, the hip 41 ± 18° and the ankle 16 ± 5°, in three distinct styles (knee change 41°, 51° and 60°). Lab groups above reach about 100–110° of knee flexion. The game model should allow a shallower, quicker dip for elite players.

### 2. Arm swing in jumping

The arms swing back to about −67° (−1.17 rad) at the bottom of the dip and are only at about +100° (1.8 rad) when the feet leave the ground; the arm swing adds 0.06–0.14 m, or roughly 15–38%, to jump height. The sandbox's −0.75 rad backswing is too shallow, and its 2.7 rad upswing is well past what is measured at takeoff.

**Shoulder angle at key events** (0 = arm hanging along the trunk, positive = forward and up)

| Source | n, population | Bottom of dip | Takeoff | Notes |
| --- | --- | --- | --- | --- |
| [McErlain-Naylor et al. 2014](https://repository.lboro.ac.uk/articles/Determinants_of_countermovement_jump_performance_a_kinetic_and_kinematic_analysis/9617123/files/17264789.pdf) | 18 active men, jump 0.55 m | −67 ± 26° (−1.17 rad) | +103 ± 37° (1.80 rad) | Angle to the hip–shoulder line; bottom value is the minimum |
| [Ridgway 1990](https://ojs.ub.uni-konstanz.de/cpa/article/download/4298/3995) | 6 elite female volleyball | −118° (−2.06 rad) | +96° (1.67 rad) | Training jump; scanned table, angle reference not legible |
| [Ridgway 1990](https://ojs.ub.uni-konstanz.de/cpa/article/download/4298/3995) | 6 recreational female volleyball | −107° (−1.87 rad) | +141° (2.46 rad) | Same caveat |

The two sources disagree on how far back the arms go (−67° against −107 to −118°). The Ridgway values come from a poorly scanned conference table and may use a different zero, so treat McErlain-Naylor as the stronger figure. Neither source gives the peak angle reached after takeoff; arms keep rising briefly in flight, but I found no measured value.

**Timing**

| Source | n | Event | Timing |
| --- | --- | --- | --- |
| [Vaverka et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260575) | 18 elite volleyball men | Upward arm swing starts | 76 ± 3% of total movement time (about 0.66 s of 0.86 s) |
| [Vaverka et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260575) | same | Bottom of dip (start of push-off) | About 67% of total time (0.58 s of 0.86 s, my calculation from phase means) |
| [Lees et al. 2004](https://pubmed.ncbi.nlm.nih.gov/15519601/) | 20 men | Energy build-up | Arms gain energy early in the jump and pass it to the body late in push-off |

So the arms are still near full backswing at the bottom of the dip, start upward about 0.08 s later (estimated from the Vaverka means), and are travelling fastest around takeoff.

**Contribution to jump height**

| Source | n, population | Without arms | With arms | Gain |
| --- | --- | --- | --- | --- |
| [Lees et al. 2004](https://pubmed.ncbi.nlm.nih.gov/15519601/) | 20 men | – | – | +0.086 m; 72% from faster takeoff, 28% from higher takeoff position |
| [Vaverka et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260575) | 18 elite volleyball men | 0.379 m | 0.522 m | +0.143 m (+38%) |
| [Mandic et al. 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4355311) | 11 pro basketball men | 0.37–0.38 m | 0.43–0.44 m | About +0.06 m (+16%, my calculation) |
| [Connell 2013](https://core.ac.uk/download/33794174.pdf) (PhD thesis) | basketball men, n not in the part read | – | – | About +0.062 m |

The gain spread is large: +16% in pro basketball players, +38% in elite volleyball players, whose jumps are trained around a big arm swing. [Harman et al. 1990](https://pubmed.ncbi.nlm.nih.gov/2287261/) (18 men) also found the arm swing added more height than the countermovement did.

### 3. Running jump against standing jump

Across the groups below, run-up jumps reach about 0.62–0.78 m against 0.38–0.55 m for standing jumps in the section 1 and 2 groups (different people, so only a rough gap), but most of the approach speed is thrown away: takeoff contact lasts 0.22–0.36 s and horizontal speed roughly halves in a two-foot takeoff. One-foot and two-foot jumps reach about the same height overall.

**Running jump data**

| Source | n, population | Takeoff | Approach speed | Contact time | Jump height |
| --- | --- | --- | --- | --- | --- |
| [Sugiyama et al. 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4234967) | 27 college basketball men, H 1.76 m | One foot, 6 m run | 7.9 m/s peak (as reported) | 0.233 s (0.054 down, 0.179 up) | 0.72 m dominant leg, 0.68 m other leg |
| [Tai et al. 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC12843030/) | 25 active men, H 1.80 m | One foot, 3–9 m run | 3.4–4.5 m/s at touchdown | Not given | 0.71–0.78 m; faster approach +3–7 cm |
| [Gutiérrez-Dávila et al.](https://core.ac.uk/download/148655606.pdf) | 23 volleyball and basketball men | Two foot (hop or step-close) | 2.9–3.1 m/s at touchdown, 1.5–1.7 m/s at takeoff | 0.30 s hop, 0.36 s step-close | Not given; centre of mass rises 0.41 m during contact |
| [Liu & Zaferiou 2025](https://www.frontiersin.org/articles/10.3389/fspor.2025.1597058/full) | 21 basketball players (15 men), H 1.81 m | Approach jump (style not checked) | 3.8 m/s at first contact | No link with height | 0.62 m; 0.58 m holding a ball |
| [Mateos-Padorno et al. 2021](https://accedacris.ulpgc.es/bitstream/10553/106692/2/Kinematic%20analysis%20of%20the%20final%20stride%20approach%20in%20Spanish%20elite%20high%20jumpers%20%281%29.pdf) | 14 elite high jumpers | One foot | 7.0 m/s last step (men) | 0.22 s last, 0.27–0.30 s penultimate | Not used (bar clearance) |

**One foot against two feet.** [Vint & Hinrichs 1996](https://researchgate.net/profile/Richard-Hinrichs-2/publication/288544133_Differences_between_One-Foot_and_Two-Foot_Vertical_Jump_Performances/links/591b901c4585153b614fa759/Differences-between-One-Foot-and-Two-Foot-Vertical-Jump-Performances.pdf) (14 subjects, 4-step approach) found overall reach heights about equal. Two-foot jumps rise about 9 cm more after takeoff; one-foot jumps start higher because the swing leg and arms are already raised. Sugiyama's one-foot ground phase is mostly push (0.18 of 0.23 s), so the plant is a short, stiff collapse.

**Penultimate step lowering.** Data are thin. [Papadopoulos et al.](https://ojs.ub.uni-konstanz.de/cpa/article/view/2950/2797) filmed one elite long jumper and one high jumper and reported the centre of mass lowered 0.03–0.04 m in the last strides, though their own tables partly contradict that. In elite high jumpers the last two steps shorten to about 1.0–1.1 × H ([Mateos-Padorno et al. 2021](https://accedacris.ulpgc.es/bitstream/10553/106692/2/Kinematic%20analysis%20of%20the%20final%20stride%20approach%20in%20Spanish%20elite%20high%20jumpers%20%281%29.pdf)). I found no basketball-specific lowering value.

**How speed converts into height.** In Tai's data, raising touchdown speed from about 3.4 to 4.5 m/s added only 3–7 cm. In Gutiérrez-Dávila's two-foot takeoff, horizontal speed fell from about 3.0 to 1.6 m/s while the body rose. [Stefanyshyn & Nigg 1998](https://pubmed.ncbi.nlm.nih.gov/9531006/) (5 basketball players) found joint power patterns in running jumps match standing jumps, with the ankle as the largest source. No study I read gives a clean height-versus-speed curve for basketball; an optimum near 4 m/s for one-foot jumps is my inference from Tai's flat results, not a measured value.

### 4. In flight

The body leaves the ground almost straight with the toes pointed, and the knee is back to nearly straight about 50 ms before touchdown; I found no measured tuck angle at the apex of an ordinary vertical jump. That apex value is a gap.

| Moment | Source | n, task | Hip | Knee | Ankle |
| --- | --- | --- | --- | --- | --- |
| Takeoff | [McErlain-Naylor et al. 2014](https://repository.lboro.ac.uk/articles/Determinants_of_countermovement_jump_performance_a_kinetic_and_kinematic_analysis/9617123/files/17264789.pdf) | 18 men, CMJ with arms | 172° included (about 8° flexion) | 174° included (about 6° flexion) | 137° included (pointed) |
| Straightest before contact | [Li et al. 2023](https://par.nsf.gov/servlets/purl/10498700) | 52 recreational athletes, 30 cm jump-down | – | 6–8° flexion, 52–58 ms before contact (two feet); 2–5°, 42–46 ms (one foot) | – |
| Initial contact | [Li et al. 2023](https://par.nsf.gov/servlets/purl/10498700) | same | – | 16–18° (two feet); 9–10° (one foot) | – |
| Initial contact | [Heebner et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5763249) | 65 military operators, five tasks | 20–49° flexion | 15–32° flexion | 8–28° plantarflexion (toes first) |
| Initial contact | [Lyle et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3947591) | 28 teen soccer players, one-leg 30 cm drop | 30–31° | 15–16° | 29–30° plantarflexion |

In the stop-jump task, where people jump forward then up, hip flexion at contact was larger (49°) than in a plain drop (22°), because the trunk is still leaning forward.

**Flight time** follows directly from jump height h: t = 2 × √(2h / g). A 0.55 m jump gives 0.67 s and a 0.38 m jump gives 0.56 s.

**Gap: tuck at the apex.** Takeoff and pre-contact angles are both near-straight, so any knee bend in flight happens in the middle and is undone by about 50 ms before contact. A knee bend of about 30–60° near the apex is a starting guess for the sandbox only; I did not measure any footage. A frame-by-frame video study would be needed to fill this.

### 5. Landing

The knee touches down bent about 10–30°, reaches its deepest bend about 0.18–0.26 s later, and that deepest bend grows with drop height and with how soft the person chooses to land. The sandbox's 0.4 s absorption is about twice the measured time to deepest knee bend.

**Time from touchdown to deepest bend or end of absorption**

| Source | n, population | Task | Time |
| --- | --- | --- | --- |
| [Heebner et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5763249) | 65 military operators | Two-foot drop, 76 cm | 0.23 ± 0.07 s to peak knee flexion |
| [Heebner et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5763249) | same | Two-foot stop jump | 0.24 ± 0.06 s |
| [Heebner et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5763249) | same | One-foot drop 46 cm / stop jump / forward hop | 0.23 / 0.26 / 0.18 s |
| [Bates et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC4166408) | 239 teen female basketball players | Drop jump from 31 cm, first and second landing | 0.20 ± 0.04 s and 0.17 ± 0.04 s landing phase |
| [Rojano Ortega et al. 2010](https://www.jssm.org/jssm-09-282.xml-Fulltext) | 30 semi-pro footballers | Landing from a maximal CMJ | 0.144 ± 0.033 s impact absorption phase; full settle near 1 s |
| [Ferreira et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10464753) | 42 men | Landing from a maximal CMJ | 0.23–0.41 s landing phase (force-plate definition) |

The definitions differ: Rojano Ortega stops at the second force peak, Ferreira runs to a force threshold, Heebner uses the knee angle. For animation, time to deepest knee bend (about 0.2 s) is the most useful.

**Deepest knee bend against drop height and landing style** (degrees of flexion)

| Source | n | Drop height | Stiff | Natural | Soft |
| --- | --- | --- | --- | --- | --- |
| [Verniba et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5243232) | 20 men, H 1.72 m | 22 cm | 45° | 51° | 75° |
| [Verniba et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5243232) | same | 44 cm | 59° | 67° | 88° |
| [Caster (ISBS)](https://ojs.ub.uni-konstanz.de/cpa/article/view/1679/1581) | 7 subjects | 15 / 30 / 45 / 60 cm | – | 62° / 70° / 73° / 80° | – |
| [Heebner et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5763249) | 65 men | 76 cm drop; stop jump | – | 92°; 102° | – |
| [Zhang et al. 2025](https://peerj.com/articles/19490) | 18 male athletes, H 1.74 m | 30 / 45 / 60 cm | – | Knee travel 64–70° / 65–75° / 66–80° | – |

Zhang's values are range of motion during landing rather than the deepest angle, and split by people who land hip-first (smaller) or knee-first (larger). Across studies the deepest knee bend rises about 0.4–0.7° per cm of drop height (my calculation from Verniba and Caster), and the stiff-to-soft spread at one height is about 30°.

**Centre-of-mass drop during landing**

| Source | n | Task | Drop | Normalised |
| --- | --- | --- | --- | --- |
| [You & Huang 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9465758/) | 24 lacrosse men, H 1.72 m | Drop jump from 42 cm, stiff / self-selected / soft | 0.23 / 0.37 / 0.43 m | 0.13 / 0.22 / 0.25 × H (mine) |
| [You & Huang 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9465758/) | same | Ground contact time | 0.29 / 0.45 / 0.52 s | – |
| [Lyle et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3947591) | 28 teen soccer players | One-leg drop jump from 30 cm | 0.106 m girls, 0.122 m boys | About 0.06–0.07 × H (estimated, H ≈ 1.7 m assumed) |

These are drop jumps, where people sink and then jump again, so they overstate a plain landing. I found no direct measure of centre-of-mass drop in a plain two-foot landing. A geometric estimate from the knee angles above (thigh and shank each about 0.245 × H, shank taking 40% of the knee bend and thigh 60%, measured from a 20° touchdown bend) gives about 0.08 × H at 70° knee flexion and about 0.14 × H at 90°; that is my calculation, not a measurement.

### What this means for a procedural model

Drive the whole jump from the rated jump height h, body height H and two style knobs: dip depth fraction k and landing softness s. Everything below marked (est.) is my fitting or geometry, not a measured curve.

**Takeoff speed and flight** (physics, exact)

```latex
v_0 = \sqrt{2 g h}, \qquad T_{flight} = \frac{2 v_0}{g}
```

**Dip** (k = 0.17 default; 0.05 for a quick elite dip; 0.20 deep)

```latex
d = k H, \qquad t_{dip} \approx 0.45\ \text{s}
```

- Pelvis path: ease down over t\_dip, with the last 35% as braking (braking is 0.12–0.21 s of the dip in the data). A cosine ease is fine.
- No lab source gives a shorter dip for a quick in-game jump. Scaling t\_dip down with k (for example 0.25 s at k = 0.08) is a placeholder (est.).

**Push-off** (est., from constant-acceleration kinematics; it reproduces the measured 0.26–0.30 s)

```latex
t_{push} \approx \frac{2\,(d + 0.06H)}{v_0}
```

The 0.06 × H term is the extra rise from heel lift and raised arms at takeoff (est.). For H = 1.8 m, k = 0.17 and h = 0.5 m this gives 0.27 s.

**Arms** (shoulder angle, 0 = hanging, + = forward and up)

1. Start of dip to bottom: 0 to −1.15 rad, easing in.
2. Hold near −1.15 rad until about 0.08 s after the bottom.
3. Swing up to 1.8 rad at takeoff, fastest near takeoff.
4. Peak about 2.5–2.7 rad about 0.1 s into flight, then drift down toward 1.0–1.5 rad before landing (est.).
5. Without an arm swing, use h / 1.16 (pro basketball, Mandic) as the jump height.

**Legs in flight**

- Leave the ground with hip and knee about 6–8° short of straight and the ankle pointed.
- Optional tuck: knee up to 30–60° near the apex (est., unmeasured).
- Re-straighten the knee to about 5° by 55 ms before contact, then let it bend to 15–20° at contact, toes first, ankle 20–30° plantarflexed.

**Landing** (drop height = jump height h in cm; s = 0 stiff, 0.2 natural, 1 soft)

```latex
\theta_{knee,max} \approx 32^\circ + 0.65\,h_{cm} + 28^\circ s
```

This is my fit (est.) to Verniba 2017. It lands within 2° of all six Verniba values (for example 52° against 51° natural at 22 cm, 89° against 88° soft at 44 cm) and gives 87° against Heebner's 92° at 76 cm. Caster's small sample bends about 15° more at 15 cm, so low hops may need a floor near 50°.

- Time to deepest bend: 0.20 s, nearly independent of height in the data.
- Pelvis drop from the knee angle (est., geometry with thigh and shank 0.245 × H, shank taking 40% of the bend):

```latex
\Delta y \approx 0.245H\left[(1-\cos 0.4\theta) + (1-\cos 0.6\theta)\right] - 0.008H
```

This gives 0.08 × H at 70° and 0.14 × H at 90°.

- Recovery to standing over 0.4–0.6 s with a critically damped spring (est.).

**Running jumps**

- One-foot plant: 0.23 s contact, about 0.05 s collapsing and 0.18 s pushing.
- Two-foot plant: 0.30 s (hop in) to 0.36 s (step-close), horizontal speed roughly halving.
- Height gain from approach speed is small past about 4 m/s (3–7 cm across 3.4–4.5 m/s in Tai 2026). A run-up multiplier of about 1.2–1.4 × standing height is a cross-study estimate.
- Penultimate step: lower the pelvis about 0.02 × H and make the last step about 1.0 × H long (thin data).

### Sources

All pages below were opened on 15 December 2026. Where only an abstract or part of a paper was readable, the table rows say so.

- [Bates et al. 2013, Clinical Biomechanics](https://pmc.ncbi.nlm.nih.gov/articles/PMC4166408): drop jump landing phases, 239 teen players
- [Caster, ISBS proceedings](https://ojs.ub.uni-konstanz.de/cpa/article/view/1679/1581): knee flexion against drop height, 7 subjects
- [Connell 2013, PhD thesis, University of Chester](https://core.ac.uk/download/33794174.pdf): arm swing in basketball players (partly read)
- [Ferreira et al. 2023, Int J Exerc Sci](https://pmc.ncbi.nlm.nih.gov/articles/PMC10464753): CMJ phase durations, 42 men
- [Gutiérrez-Dávila et al., two-foot approach landing styles](https://core.ac.uk/download/148655606.pdf): two-foot run-up takeoff, 23 men (tables partly garbled)
- [Harman et al. 1990, abstract](https://pubmed.ncbi.nlm.nih.gov/2287261/): arm swing and countermovement effects, 18 men
- [Heebner et al. 2017, J Athletic Training](https://pmc.ncbi.nlm.nih.gov/articles/PMC5763249): landing angles and time to peak knee flexion, 65 men
- [Lees et al. 2004, J Biomech, abstract](https://pubmed.ncbi.nlm.nih.gov/15519601/): arm swing mechanism, 20 men
- [Li et al. 2023, J Appl Biomech](https://par.nsf.gov/servlets/purl/10498700): knee before and at touchdown, 52 athletes
- [Liu & Zaferiou 2025, Frontiers](https://www.frontiersin.org/articles/10.3389/fspor.2025.1597058/full): basketball approach jumps, 21 players
- [Lyle et al. 2013, J Biomech](https://pmc.ncbi.nlm.nih.gov/articles/PMC3947591): one-leg landing, 28 teens
- [Mandic et al. 2015, J Electromyogr Kinesiol](https://pmc.ncbi.nlm.nih.gov/articles/PMC4355311): preferred and optimal dip depth, 11 pro basketball players
- [Mateos-Padorno et al. 2021, Int J Perf Anal Sport](https://accedacris.ulpgc.es/bitstream/10553/106692/2/Kinematic%20analysis%20of%20the%20final%20stride%20approach%20in%20Spanish%20elite%20high%20jumpers%20%281%29.pdf): high jump last strides, 14 jumpers
- [McErlain-Naylor et al. 2014, J Sports Sci](https://repository.lboro.ac.uk/articles/Determinants_of_countermovement_jump_performance_a_kinetic_and_kinematic_analysis/9617123/files/17264789.pdf): CMJ joint and shoulder angles, 18 men
- [McHugh et al. 2024, Transl Sports Med](https://pmc.ncbi.nlm.nih.gov/articles/PMC11208864): dip depth and durations, 10 men
- [Papadopoulos et al., ISBS proceedings](https://ojs.ub.uni-konstanz.de/cpa/article/view/2950/2797): penultimate step in two elite jumpers
- [Rauch et al. 2020, IJERPH](https://pmc.ncbi.nlm.nih.gov/articles/PMC7504515): CMJ strategies in 178 NBA players
- [Ridgway 1990, ISBS proceedings](https://ojs.ub.uni-konstanz.de/cpa/article/download/4298/3995): volleyball arm angles (poor scan)
- [Rojano Ortega et al. 2010, J Sports Sci Med](https://www.jssm.org/jssm-09-282.xml-Fulltext): CMJ landing absorption, 30 players
- [Sánchez-Sixto et al. 2018, Sports](https://pmc.ncbi.nlm.nih.gov/articles/PMC6316300): dip depth by leg length, 29 men
- [Stefanyshyn & Nigg 1998, abstract](https://pubmed.ncbi.nlm.nih.gov/9531006/): joint energy in running jumps
- [Sugiyama et al. 2014, J Sports Sci Med](https://pmc.ncbi.nlm.nih.gov/articles/PMC4234967): one-leg running jumps, 27 basketball players
- [Tai et al. 2026, Life](https://pmc.ncbi.nlm.nih.gov/articles/PMC12843030/): one-leg approach speed and distance, 25 men
- [Vaverka et al. 2016, J Hum Kinet](https://pmc.ncbi.nlm.nih.gov/articles/PMC5260575): arm swing timing and gain, 18 volleyball players
- [Verniba et al. 2017, Sports Med Open](https://pmc.ncbi.nlm.nih.gov/articles/PMC5243232): knee flexion by drop height and style, 20 men
- [Vint & Hinrichs 1996, J Appl Biomech, abstract](https://researchgate.net/profile/Richard-Hinrichs-2/publication/288544133_Differences_between_One-Foot_and_Two-Foot_Vertical_Jump_Performances/links/591b901c4585153b614fa759/Differences-between-One-Foot-and-Two-Foot-Vertical-Jump-Performances.pdf): one-foot against two-foot jumps, 14 subjects
- [You & Huang 2022, J Hum Kinet](https://pmc.ncbi.nlm.nih.gov/articles/PMC9465758/): landing depth by style, 24 men
- [Zhang et al. 2025, PeerJ](https://peerj.com/articles/19490): joint range in landing by height, 18 athletes

---

## Brief 4: Athletic moves for a procedural skeleton (spin, juke, defensive slide, backflip)

Source doc: https://claude.ai/artifact/UQA7NRB2LqHPFYSDx8wgdz

Dec 15, 2026 @CJ

### Summary

Three placeholders hold up, four need changing, and the backflip timing needs the biggest rework. Data is thin: no study measures a basketball spin move's rotation rate, so several values below are inferred from nearby movements and marked as such.

Biggest corrections:

- **Backflip rotation is continuous, not 8% to 84%.** The body leaves the floor already about 45° rotated (inferred), spins fastest at peak tuck around 40% of flight, and lands about 15° short of upright, finishing the turn in the landing crouch.
- **Backflip flight is lopsided.** The apex comes at about 41% of flight because the gymnast lands with the centre of mass about 0.45 m lower than at takeoff.
- **Backflip tuck starts at takeoff** (knees already 34–41° bent) and peaks at about 37–41% of flight, not a plateau from 12% to 72%.
- **Defensive stance is shallower than the placeholder:** pelvis about 0.09 × H below standing, not 0.13 × H. 0.13 × H needs about 85–90° of knee bend; measured stances sit at 60–70°.
- **Elite lateral shuffle is faster:** about 3.5 m/s peak (3.0–4.0), about 3.0 m/s for recreational players.
- **Spin at 0.62 s fits a 180–270° spin**, which is what a basketball spin usually turns through. A full 360° would take about 0.8–1.0 s (inferred).

Main gaps: no measured spin rotation rate, arm tuck or head lag in a basketball spin; no basketball jab-step kinematics; no measured defensive stance width, step frequency curve or vertical bob; no hip and knee angles at full tuck in a standing backflip. Frame-by-frame video measurement of 3 athletes was not done in this pass, so that option in the brief is still open for the spin and jab step.

### Placeholder check

Each current value beside the recommended one. "Inferred" means worked out from the cited data rather than measured; the section for each move shows how.

| Move | Quantity | Current | Recommended | Verdict | Basis |
| --- | --- | --- | --- | --- | --- |
| Spin | Total duration | 0.62 s | 0.55–0.75 s for a 180–270° spin; 0.8–1.0 s for a full 360° (inferred) | Keep for 270° | Pivot-foot contact in a 180° turn 0.46–0.53 s ([505 turn study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8225134)); pirouette 0.85–1.07 s per 360° ([Acta Bioeng.](https://actabio.pwr.edu.pl/fcp/6GBUKOQtTKlQhbx08SlkTUARAUWRuHQwFDBoIVURNWH5QFVZpCFghUHcKVigEQUw/302/public/publikacje/v23-1-2021/1.pdf)) |
| Spin | Wind-up | 0.3 rad | 0.2–0.3 rad trunk counter-rotation (inferred) | Keep | No spin data. Nearest measure: torso counter-rotation of about 12° (0.21 rad) before a handball fake-cut ([PMC13333400](https://pmc.ncbi.nlm.nih.gov/articles/PMC13333400/)) |
| Spin | Arm tuck, elbow | 2.0 rad | 2.0 rad, no measured value | Keep (design choice) | None found for any turn |
| Defense | Stance width | 5.2 × hip-joint half-width | Same value, about 0.27 × H (range 0.22–0.32 × H); state it in H | Keep | Your conversion checks out: 0.47–0.52 m at H = 1.80 m. Only qualitative "wider than shoulders" sources exist ([Miyazaki Univ. stance study](https://miyazaki-u.repo.nii.ac.jp/record/4530/files/a31.32_pp.11-21.pdf)) |
| Defense | Pelvis below standing | 0.13 × H | 0.09 × H (range 0.07–0.13 × H, inferred) | Change | Measured stances 60–70° knee flexion ([Miyazaki Univ. stance study](https://miyazaki-u.repo.nii.ac.jp/record/4530/files/a31.32_pp.11-21.pdf), [JSSM 2024 shuffle study](https://www.jssm.org/volume23/iss2/cap/jssm-23-418.pdf), [MDPI brace study](https://www.mdpi.com/2673-7078/6/1/13)); converted with standard segment lengths |
| Defense | Max lateral speed | about 3 m/s | 3.5 m/s elite (3.0–4.0), 3.0 m/s recreational | Change | Elite 5-5 shuffle test averages 3.5–3.75 m/s including a reversal ([Sports 2022](https://www.mdpi.com/2075-4663/10/11/186)) |
| Backflip | Rotation window | 8% to 84% of flight | Continuous 0–100%: about 45° done at takeoff, about 345° at touchdown (inferred) | Change | Takeoff angular velocity 4.4 rad/s ([Król 2020](https://johk.pl/wp-content/uploads/2023/04/10078-75-2020-v75-2020-04.pdf)); about 300° turned in the air ([Miyazaki & Fujii](https://ojs.ub.uni-konstanz.de/cpa/article/view/6059/5539)); landing 12–15° short of upright ([Mkaouer 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9887589/)) |
| Backflip | Tuck window | 12% to 72% of flight | Starts at 0% (knees 34–41° bent at takeoff), tightest at 37–41%, open by 85–90% (opening inferred) | Change | [Mkaouer 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4096086/); [Miyazaki & Fujii](https://ojs.ub.uni-konstanz.de/cpa/article/view/6059/5539) |

### 1. Spin move (reverse pivot)

A basketball spin turns about 180–270° in roughly 0.5–0.75 s, with the pelvis dropping about 0.07 × H. Only the pelvis height comes from basketball players; timing and rotation rate come from 180° field-sport turns, standing turns and pirouettes.

| Quantity | Value | n, who | Source |
| --- | --- | --- | --- |
| Pelvis height in a basketball spin: min / mean / max | 78.8 / 86.7 / 92.1 cm (± 6.6–7.4) | 14 pro male guards and forwards, H = 1.89 m | [Hrčak (Croatian pro players)](https://hrcak.srce.hr/file/387181) |
| Pelvis range in that spin | 13.3 cm = 0.070 × H (inferred: max minus min, divided by H) | same | same |
| Inside-knee angle minimum; peak knee angular velocity | 112 ± 10° (convention not stated); 329 ± 91°/s | same | same |
| Pivot-foot contact time in a 180° turn (505 test) | 0.46–0.53 s | 25 male soccer and rugby players, H = 1.76–1.80 m | [505 turn study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8225134) |
| Same turn: speed in / at plant / out | 3.96–4.09 / 2.60–2.70 / 2.14–2.27 m/s | same | same |
| Same turn: pelvis rotation; forward trunk lean at plant | 77–92°; 32–42° | same | same |
| Single pirouette, 360° | 1.07 ± 0.29 s classical; 0.85 ± 0.15 s jazz | 16 female dancers | [Acta Bioeng. 2021](https://actabio.pwr.edu.pl/fcp/6GBUKOQtTKlQhbx08SlkTUARAUWRuHQwFDBoIVURNWH5QFVZpCFghUHcKVigEQUw/302/public/publikacje/v23-1-2021/1.pdf) |
| Mean pirouette rotation rate | 336°/s classical; 424°/s jazz (inferred: 360° ÷ duration) | same | same |
| Peak head yaw rate, standing 180° turn | 137 ± 24 (3 s turn), 181 ± 20 (2 s), 272 ± 48°/s (1.5 s) | 21 young adults | [LJMU turn study](https://researchonline.ljmu.ac.uk/id/eprint/14838/3/The%20Effect%20of%20Different%20Turn%20Speeds%20on%20Whole-Body%20Coordination%20in%20Younger%20and%20Older%20Healthy%20Adults.pdf) |
| Onset order, fast standing turn | head 520 ± 50 ms, trunk 550 ± 60, pelvis 570 ± 40, lead foot 690 ± 80, trail foot 890 ± 110 ms | same | same |
| Peak head–trunk separation | 16.5° slow, 17.6° moderate, 21.8 ± 7.7° fast | same | same |
| Steps per 180° standing turn | 4.3 slow, 3.4 moderate, 2.95 fast | same | same |
| Spotting: share of turn time the head holds its fixation | 0.68 ± 0.07 at about 270°/s | 23–25 dancers | [Bern spotting study](https://boris.unibe.ch/195736/1/1-s2.0-S0167945724000344-main.pdf) |
| Upper bound on whole-body spin rate | about 1800°/s (skating jump, arms tight) | Olympic men | [ISBS 1998](https://ojs.ub.uni-konstanz.de/cpa/article/download/978/892) |

The Croatian study also lists a "first-step velocity" of 7.76 m/s, which is implausible for one step; it is left out.

**Pivot foot.** No study names it. Coaching convention ([Basketball Army](https://basketballarmy.com/how-to-do-a-basketball-spin-move-in-basketball/)) is to plant the inside foot (the one nearer the defender) and reverse-pivot on its ball, back to the defender. For a right-hand dribble spinning left, that means: plant the left foot, turn clockwise seen from above, swing the right leg round as the second step, and switch the ball to the left hand after about 180°.

**Head spotting.** In fast turns the head starts about 30 ms before the trunk and 50 ms before the pelvis, and leads the trunk by up to about 20–25°. Dancers hold the gaze for about two thirds of the turn, then snap the head round. Basketball spotting is unmeasured.

**Arm pull-in.** No elbow or shoulder angle was found for any turn. Pulling the arms in lowers the moment of inertia and speeds the spin (physics, not measured).

### 2. Juke or jab step

A fake lasts about 0.20–0.25 s, and the real cut that follows plants for about 0.27–0.29 s with the foot about 0.24 × H to the side of the centre of mass. The data comes from handball and soccer; no basketball jab-step kinematics were found.

| Quantity | Value | n, who | Source |
| --- | --- | --- | --- |
| Fake phase duration | 0.21 s elite vs 0.25 s professional | 5 elite (H = 1.96 m) + 5 pro (H = 1.92 m) male handball players | [Handball single fake](https://pmc.ncbi.nlm.nih.gov/articles/PMC10123706/) |
| Real phase after the fake | 0.77 vs 0.80 s; whole fake plus cut about 0.98–1.05 s (inferred: sum) | same | same |
| Fake step length | 1.06 m vs 1.34 m = 0.54 × H vs 0.69 × H (inferred: ÷ H) | same | same |
| Centre-of-mass shift during the fake (direction not defined in the paper) | 0.78 vs 0.93 m | same | same |
| Trunk angle | about 15° from vertical (74.4–75.4° to the ground) | same | same |
| Cut-step contact time after a fake | 273 ± 31 ms skilled vs 288 ± 34 ms | 49 + 47 handball players, men and women, H = 1.78 m | [Handball fake-cut](https://pmc.ncbi.nlm.nih.gov/articles/PMC13333400/) |
| Sideways centre-of-mass speed at toe-off; cut angle | 2.41 ± 0.26 m/s; 46–51° | same | same |
| Approach / exit speed | 3.0–3.2 / 3.2–3.4 m/s | same | same |
| Knee flexion at foot strike / peak | 25° / 56°; vertical centre-of-mass speed at strike −1.43 m/s | same | same |
| Deceptive cues before the cut: torso lean, torso rotation, head lean (toward the fake side) | −14.5 to −16.7°; −11.8 to −12.5° (−122°/s at strike); −12.4 to −16.5° | same | same |
| Soccer 90° sidestep: stance time at about 4 m/s | 0.28 ± 0.03 s | 20 male recreational players, H = 1.80 m | [LJMU side-cut study](https://researchonline.ljmu.ac.uk/id/eprint/12401/3/Whole-body%20dynamic%20stability%20in%20side%20cutting%20implications%20for%20markers%20of%20lower%20limb%20injury%20risk%20and%20change%20of%20direction%20performance.pdf) |
| Same: foot placed sideways from the extrapolated centre of mass | 0.428 ± 0.059 m = 0.24 × H (inferred: ÷ 1.80 m) | same | same |
| Basketball ready stance: centre-of-mass height before a step | 57.3% of H without a dip, 55.3% with a knee-bend dip (a 2% of H drop) | 15 male college players | [Frontiers 2021](https://www.frontiersin.org/articles/10.3389/fspor.2021.670649/full) |
| Same: dip cycle; step start | 395 ± 7 ms; 230–253 ms | same | same |

**What sells the fake.** Two rugby studies disagree on the centre of mass, shown side by side:

| Study | Head and upper trunk | Centre of mass | Outside foot | n |
| --- | --- | --- | --- | --- |
| [Brault et al. 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3372470/) | Yaw exaggerated | Shift kept small | Displacement exaggerated | 8 attackers filmed, 14 expert defenders |
| [Nottingham deceptive sidestep study](https://nottingham-repository.worktribe.com/output/36862488/the-kinematics-of-false-intent-conveyed-by-deceptive-sidestep-actions) | More head roll; less thorax roll and yaw | Shift larger | Displacement larger | 6 players, 144 deceptive + 144 genuine trials |

In Brault's study, defenders read the cues in this order before the real direction change: outside foot 283 ms, centre of mass 183 ms, head yaw 158 ms, upper-trunk yaw 142 ms. Neither paper's numbers in degrees or metres could be opened (bot walls on the full texts).

### 3. Defensive slide

The slide is a sideways gallop: a push off the trail leg, a short flight above about 1 m/s, and a brief double support, with knees bent about 60–70° and elite peak speed about 3.5 m/s. No study measures stance width, a step-frequency curve or vertical bob directly.

**Stance and posture**

| Quantity | Value | n, who | Source |
| --- | --- | --- | --- |
| Habitual defensive stance | about 70° knee flexion, 70° hip flexion; width "wider than shoulders" (no number) | 19 female university players | [Miyazaki Univ. stance study](https://miyazaki-u.repo.nii.ac.jp/record/4530/files/a31.32_pp.11-21.pdf) |
| Coaching range quoted in the same paper | knee flexion 20–45° | literature | same |
| Shuffle protocol knee flexion | held at about 60° | 18 male college athletes, H = 1.77 m | [JSSM 2024 shuffle study](https://www.jssm.org/volume23/iss2/cap/jssm-23-418.pdf) |
| Peak knee flexion, paced shuffle at 80% of max tempo | 62.2 ± 9.0° | 10 (8 men, 2 women) | [MDPI brace study](https://www.mdpi.com/2673-7078/6/1/13) |
| Lab ready stance ankle-to-ankle width (set by protocol) | 0.10 × H | 15 male college players, H = 1.74 m | [Frontiers 2021](https://www.frontiersin.org/articles/10.3389/fspor.2021.670649) |
| Trunk | leaning forward, arms out at hip height (no angle) | 19 men, H = 1.77 m | [PMC13022245](https://pmc.ncbi.nlm.nih.gov/articles/PMC13022245/) |
| Pelvis drop from knee angle (inferred) | 60–70° knee flexion → hip joint about 0.07–0.09 × H lower; wide stance adds about 0.01 × H; 0.13 × H needs about 85–90° | calculation | Textbook segment lengths (thigh about 0.245 × H, shank about 0.246 × H), shank tilted 25–30° forward |

**Stepping**

| Quantity | Value | n, who | Source |
| --- | --- | --- | --- |
| Lateral stride length in a slide | 0.80 / 0.94 / 1.00 m = 0.45 / 0.53 / 0.56 × H (inferred: ÷ 1.784 m), on shoe friction 0.8 / 1.0 / 1.2 | 12 male varsity players | [Applied Sciences 2024](https://www.mdpi.com/2076-3417/14/7/2869) |
| Contact time per foot, same slide | 0.48–0.55 s (table says ms; values are seconds) | same | same |
| Contact time, decelerating shuffle step at 2.0–2.1 m/s | 0.36 ± 0.06 s men; 0.32 ± 0.08 s women | 12 men + 10 women | [KJSS](https://kjss.sports.re.kr/assets/pdf/1084/journal-37-2-367.pdf) |
| Paced shuffle tempo | 2 Hz steps (metronome; measured rate not reported) | 20 male college players, H = 1.83 m | [PMC13424110](https://pmc.ncbi.nlm.nih.gov/articles/PMC13424110/) |
| Sideways gait change | walk with double support below about 0.97 m/s; gallop with both double support and a flight phase above it | Yamashita et al. | [KAKEN project record](https://kaken.nii.ac.jp/en/grant/KAKENHI-PROJECT-11J02093) |
| Who pushes | walking: trail leg pushes, lead leg brakes; galloping (1.0–3.0 m/s): both legs brake then push, trail leg has the longer flight | 7 men | [PubMed 28454909](https://pubmed.ncbi.nlm.nih.gov/28454909/) |
| Ground force in a defensive shuffle | staying foot 1.26 BW vertical, 0.74 BW sideways; leaving foot 0.72 / 0.28 BW | 3 men | [ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/1981/1849) |

Coaching sources agree on the pattern: feet never fully meet, the trail leg pushes rather than drags, and the feet are briefly airborne under the hips ([Breakthrough Basketball](https://www.breakthroughbasketball.com/defense/step-slide), [NSCA](https://www.nsca.com/contentassets/1faf69b140e4472a870f6d8b7415d1f4/taft-lee.pdf), [SimpliFaster](https://simplifaster.com/articles/deconstructing-preformance-training-basketball-defense/)). They also say defenders switch to a crossover run beyond about 4 yards ([Breakthrough Basketball](https://www.breakthroughbasketball.com/defense/debunking-cross-feet.html)).

**Speed**

| Test | Time | Average speed (inferred) | n, who | Source |
| --- | --- | --- | --- | --- |
| 5-5 shuffle: 10 m, one reversal, no crossing | 2.67 ± 0.07 s fast group; 2.87 ± 0.08 s slow group | 3.5–3.75 m/s including the reversal | 140 NBA, G-League, EuroLeague and NCAA D1 players, H = 2.0 m | [Sports 2022](https://www.mdpi.com/2075-4663/10/11/186) |
| 2-2 shuffle: 5 m, one reversal | 1.34 ± 0.10 s | about 3.7 m/s on the nominal distance, about 3.0–3.4 m/s for actual centre-of-mass travel (estimate) | 10 NZ NBL players, H = 1.97 m | [JHK NBL test study](https://jhk.termedia.pl/Reliability-and-Feasibility-of-Change-of-Direction-Testing-nin-National-Basketball,200868,0,2.html) |
| Controlled sidestep and crossover tasks | — | 3.0 ± 0.3 m/s achieved | 9 male badminton players | [JSSM badminton study](https://www.jssm.org/jssm-08-1.xml-Fulltext) |
| 3/4-court forward sprint, 22.86 m (for comparison) | 3.20 ± 0.09 s NBA combine | about 7.1 m/s | combine cohort | [PMC7241640](https://pmc.ncbi.nlm.nih.gov/articles/PMC7241640) |

A reversal costs time, so peak shuffle speed must be at least the 3.5 m/s average for elite players. No study measured peak shuffle speed or vertical bob directly.

### 4. Standing backflip

A standing back tuck takes off at 2.4–3.0 m/s, flies for about 0.60–0.65 s and lands in a crouch with the centre of mass about 0.45 m below its takeoff height. Takeoff and flight figures are measured; the rotation and tuck timing are derived, because no study plots somersault angle against time for this skill.

**Takeoff and flight** (two research groups disagree on height, shown side by side)

| Study (n, who) | Takeoff vertical speed | Centre-of-mass rise | Flight time | Source |
| --- | --- | --- | --- | --- |
| Mkaouer 2014 (5 elite men, H = 1.65 m), arm swing 270° / 180° / 90° | 2.93 / 2.71 / 2.99 m/s | 0.51 / 0.44 / 0.48 m = 0.27–0.31 × H (inferred) | 0.63 / 0.58 / 0.63 s | [PMC4096086](https://pmc.ncbi.nlm.nih.gov/articles/PMC4096086/) |
| Król 2020 (11 elite: 9 women, 2 men, H = 1.64 m) | 2.43 ± 0.21 (force plate); 2.32 (cameras) m/s | 0.30 ± 0.05 m = 0.18 × H (inferred) | 0.61 ± 0.03 s | [JHK 2020](https://johk.pl/wp-content/uploads/2023/04/10078-75-2020-v75-2020-04.pdf) |
| Król 2016 (1 female gymnast) | 2.52 m/s | 0.32 m | 0.625 s | [PAR 2016](https://www.physactiv.eu/index.php/par/article/download/144/227) |
| Abahnini 2023 (7 gymnasts, H = 1.62 m; 11 parkour athletes, H = 1.72 m) | 2.68–2.79 gymnasts; 2.89–3.01 parkour | 0.54 / 0.51 m | not reported | [Acta Bioeng. 2023](https://actabio.pwr.edu.pl/d/qGBUJIA1JEFR3CkV0ShNDPF0WUXJuXl1QS2lDQTkeHm9ZFUh5RhVtW3cKVigEQR1BRxkaOBMdHUBTMRNEA1tYIDxeHmleCHgObQJEaERBQhFCUElqCh8CDB1nHA/30.pdf) |

**The lopsided flight (inferred from Król 2016).** Centre-of-mass heights: 0.97 m standing, 0.71 m at the bottom of the dip, 1.10 m at takeoff, 1.38 m at the apex, 0.65 m at touchdown. Rise time is 2.52 ÷ 9.81 = 0.257 s and the 0.73 m fall takes 0.386 s, 0.643 s in all against 0.625 s measured. So the apex sits at about 41% of flight.

**Rotation**

| Quantity | Value | n | Source |
| --- | --- | --- | --- |
| Whole-body angular velocity at toe-off | 4.38 ± 0.30 rad/s | 11 | [Król 2020](https://johk.pl/wp-content/uploads/2023/04/10078-75-2020-v75-2020-04.pdf) |
| Same | 4.0–4.4 rad/s | 1 | [Król 2016](https://www.physactiv.eu/index.php/par/article/download/144/227) |
| Angular momentum at toe-off; moment of inertia (open) | 53.1 ± 8.2 kg·m²/s; 12.1 kg·m² | 11 | Król 2020 |
| Back tuck from a 0.3 m box: takeoff to tightest tuck | 0.225–0.272 s, 116–134° turned | 9 male university gymnasts, H = 1.66 m | [Miyazaki & Fujii](https://ojs.ub.uni-konstanz.de/cpa/article/view/6059/5539) |
| Same: tightest tuck to touchdown | 0.386–0.415 s, 161–184° turned | same | same |
| Derived from that study | tightest tuck at 37–41% of flight; about 300° turned in the air | same | inferred: phase durations ÷ total |
| Body tilt at touchdown | 74.9–77.6°, read as 12–15° short of upright (the paper's reference angle is ambiguous) | 6 men | [Mkaouer 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9887589/) |
| Rotation already done at toe-off | about 45° ± 15° (inferred: 360 − 300 in the air − 15 short at landing) | — | inferred |
| Peak tucked angular velocity | about 10–13 rad/s (inferred: angular momentum 49–53 ÷ tucked inertia 4–5 kg·m²) | — | inferred; tucked inertia from a [diving study](https://ojs.ub.uni-konstanz.de/cpa/article/view/5312/4883) |

**Tuck, arms and countermovement**

| Quantity | Value | n | Source |
| --- | --- | --- | --- |
| Knee at toe-off | 139–146° (34–41° of flexion: tucking has already started) | 5 | [Mkaouer 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4096086/) |
| Hip at toe-off | 179.2–179.5° (fully extended) | 5 | same |
| Shoulder at toe-off | 129–162°, still swinging up at about 1130–1170°/s | 5 | same |
| Countermovement duration | 0.92 ± 0.19 s; 1.02 s | 11; 1 | Król 2020; Król 2016 |
| Push-off (hip extension start to toe-off) | 0.33 ± 0.05 s; 0.325 s | 11; 1 | same |
| Dip depth | 0.26 m, about 27% of standing centre-of-mass height | 1 | Król 2016 |
| Peak push-off force | about 2.6–3.3 × body weight | 5 | Mkaouer 2014 |
| Landing knee (fallback: double back on floor) | 153° at touchdown, 98° at lowest point, 55° of flexion in about 0.10 s | 10 men | [ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/2936/2783) |

Not found: hip and knee angles at full tuck, when the gymnast starts to open out, arm-swing timing before toe-off, and the knee angle at touchdown in a standing back tuck.

### What this means for a procedural model

These are the curves and ranges I'd use. Anything not tied to a source row above is a design assumption and says so.

#### Spin

Drive the spin from a target angle and a mean rotation rate, with a minimum-jerk profile so it starts and ends softly. Mean rate about 7.9 rad/s (450°/s) gives 0.60 s for 270° and 0.80 s for 360°; a rating can move it between about 6 and 9 rad/s (inferred from pirouette and turn data, not tied to height by any source).

```latex
T = \theta_{total} / \omega_{mean}, \qquad \theta(t) = \theta_{total}\,(10u^3 - 15u^4 + 6u^5),\; u = t/T
```

- Peak rate is 1.875 × the mean, about 14.7 rad/s (845°/s): well under a skater's 1800°/s.
- Wind-up: counter-rotate the trunk about 0.25 rad and lean about 0.25 rad toward the fake side in the 0.10–0.15 s before the plant (timing is an assumption).
- Pivot on the ball of the inside foot; the other leg swings round as the second step. For 270°+ add a third short step.
- Pelvis: lower by 0.07 × H peak to trough, lowest near the plant (timing assumed).
- Head: start the head 30–50 ms before the pelvis, keep |head yaw − trunk yaw| ≤ 0.4 rad, hold the gaze target for the first 65–70% of the turn, then snap to the new target.
- Arms: elbow 2.0 rad is a design choice; tighter arms can justify a faster spin.

#### Juke or jab step

- Fake: 0.20–0.25 s. Foot lands about 0.24 × H to the side of the centre of mass; pelvis dips about 0.02 × H.
- Sell it with the head and upper trunk: about 0.2–0.3 rad of yaw and lean toward the fake side, with the pelvis kept quieter (Brault). The other rugby study shows a bigger centre-of-mass shift, so a rating could scale pelvis shift between the two.
- Real cut: plant for 0.27–0.29 s, knee 25° at strike flexing to about 56°, exit sideways at about 2.4 m/s.

#### Defensive slide

```latex
W_{rest} = 0.27H, \quad \Delta y_{pelvis} = -0.09H, \quad s \approx 0.5H, \quad f = v/s \;(\le 3.5\ \text{Hz}), \quad v_{max} \in [3.0, 4.0]\ \text{m/s}
```

- Stride s is the sideways travel per cycle (0.45–0.56 × H measured at moderate speed). Above the 3.5 Hz cap, lengthen the stride instead (cap is inferred).
- Feet: oscillate the gap between about 0.15 × H (trail foot arriving) and 0.15 × H + s (lead foot landing); never let them meet (inferred from the stride data and coaching sources).
- Below about 1 m/s use a stepping walk with double support; above it, a gallop with a short flight and a brief double support. The trail leg pushes, the lead leg catches.
- Knees about 60–70°, hips about 70°, trunk leaning forward (angle unmeasured; about 0.3–0.4 rad is an assumption).
- Vertical bob: 0.01–0.02 × H as a pure assumption to tune by eye.
- To link to a sprint rating, peak lateral speed is roughly 0.45 × top sprint speed (weak inference from test averages).

#### Standing backflip

Use physics for the flight and integrate rotation from angular momentum, so the spin speeds up in the tuck by itself.

```latex
T_{flight} = \frac{v_0 + \sqrt{v_0^2 + 2g\,\Delta h}}{g}, \qquad v_0 \in [2.4, 3.0]\ \text{m/s}, \quad \Delta h \approx 0.45\ \text{m} \approx 0.27H
```

```latex
\omega(t) = \frac{L}{I(t)}, \quad I(t) = I_{open}\,[1 - \tfrac{2}{3}k(t)], \quad \int_0^{T} \omega\,dt = 2\pi - \theta_0 - \theta_{short}
```

- With v0 = 2.52 m/s this gives T = 0.65 s against 0.625 s measured. A first guess for v0 from a vertical rating is √(2g × standing jump height) (assumption: the measured rises of 0.30–0.51 m are close to standing jump heights).
- θ0 ≈ 0.8 rad already turned at toe-off; θshort ≈ 0.25 rad left at touchdown, finished in the landing crouch. Solve for L each jump so the integral comes out right.
- Tuck amount k: 0.3 at toe-off, 1 by 20% of flight, hold to 60%, back to 0 by 85–90% (timing inferred; full-tuck joint angles unmeasured, so pick them by eye). The 3× inertia ratio matches the measured 12 kg·m² open against 4–5 kg·m² tucked.
- Before takeoff: about 0.9 s countermovement, the last 0.33 s pushing; arms swing overhead and are still rising at toe-off.
- Landing: touch down in a crouch with the centre of mass 0.45 m below takeoff height; knee flexes about 55° over about 0.10 s (fallback data).

Reference somersault angle against normalised flight time (inferred; 0° = upright standing, 360° = upright again):

| τ (share of flight) | 0 | 0.1 | 0.2 | 0.3 | 0.41 | 0.5 | 0.6 | 0.7 | 0.8 | 0.9 | 1.0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Angle (°) | 45 | 63 | 95 | 135 | 177 | 220 | 258 | 290 | 316 | 333 | 345 |

I ran the integration with T = 0.63 s and that tuck profile: it gives 4.8 rad/s at toe-off (measured 4.4), a peak of 11.6 rad/s, and angles within 10° of this table, so either can drive the animation.

### Sources and method

Every number above comes from a paper or lab report whose full text was opened; sample sizes and links sit beside each row. No video was measured frame by frame in this pass.

Could not be read (bot walls or refused automated access), so their numbers are missing:

- Brault et al. full text on HAL (centre-of-mass shift in metres, yaw in degrees)
- The Nottingham deceptive sidestep paper and its ScienceDirect version
- Petway et al. on lateral movement (Lancashire repository)
- Iizuka 2020 on the standing back somersault (J-STAGE)
- A pirouette angular-momentum paper on Taylor & Francis

Suggested next step for the gaps: frame-measure the spin move and jab step from high-frame-rate video of at least 3 players (spin duration, rotation rate, head lag, elbow angle, jab lateral distance), which no paper covers.

---

## Brief 5: Standing still, posture and secondary motion

Source doc: https://claude.ai/artifact/G8QdPzs12QoxbfDV3i4xRu

Dec 15, 2026 @CJ

### Summary

The idle placeholders are mostly too regular rather than wrongly sized. Real standing is a small random sway plus a posture change every 20–30 seconds, not one slow sine.

- **Sway:** ±0.006 × H as a 0.1 Hz sine is about 2 times too large front-back and 5 times too large side to side for still standing. Use random sway with RMS 0.0019 × H (AP) and 0.0009 × H (ML), with its power between 0.05 and 0.5 Hz.
- **Weight shifts:** this is the missing layer. People fidget about once a minute, make a larger shift every 3–5 minutes, and spend about half of relaxed standing with about 90% of their weight on one leg.
- **Breathing rate:** 0.27 Hz is confirmed; 0.25 Hz is the better default. Right after maximal effort it reaches about 1.0 Hz with about 6 times the depth.
- **Chest pitch:** ±0.015 rad fits if it drives the whole upper back. It is about 2 times too large for a single chest bone, where ±0.007 rad fits.
- **Head:** it pitches 4–9° in walking and about 14° in running, opposite to the bob, as if aiming at a point 1 m ahead.

**Gaps:** minute-by-minute breathing rate and depth after one short sprint; shoulder rise in heavy breathing; how long people hold a one-leg stance and how the pelvis tilts in it; head-to-trunk gain numbers in running; breath-to-breath variation and the inhale-to-exhale ratio. Prieto 1996, Hirasaki 1999 and Pozzo 1990 could not be read in full here; Pozzo and Cromwell values come from a review's tables.

### 1. Postural sway in quiet standing

Real quiet-standing sway is tiny. The body's centre of mass (COM) moves about 3 mm front-to-back (AP) and 1.5 mm side to side (ML), RMS, and its power is spread between about 0.05 and 0.5 Hz rather than sitting at one frequency. The pelvis follows the COM. The centre of pressure (COP) under the feet moves more and faster than the COM, so COP numbers overstate how much the body visibly moves.

**Centre of mass (closest to what the pelvis does)**

| Quantity | AP | ML | n, population | Condition | Source |
| --- | --- | --- | --- | --- | --- |
| COM position "RMS" | 3.25 ± 1.09 mm | 1.51 ± 0.62 mm | 12 men, 23 y, 174.8 cm | eyes open, heels 15 cm apart, 30 s, motion capture | [Sonobe & Inoue 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10222371/), Tables 2–3. The paper labels the row RMS but does not define it. |
| COM position as a fraction of height | 0.0019 × H | 0.00086 × H | same | same | Computed: the row above divided by 1748 mm mean height |
| COM velocity | 2.36 ± 0.59 mm/s | 1.55 ± 0.53 mm/s | same | same | same |
| Size of one sway (one direction, reversal to reversal) | 0.13° eyes open, 0.23° eyes closed (0.0023 and 0.0040 rad) | – | 10 adults, 25–50 y | feet side by side, 6 × 40 s | [Loram et al. 2005](https://pmc.ncbi.nlm.nih.gov/articles/PMC1456055) |
| Duration of one sway | 1–1.5 s | – | same | same | same |
| COM reversal frequency | peak 0.25 Hz, mean 0.45 Hz | – | same | same | same |

**Centre of pressure (force-plate numbers, for comparison)**

| Quantity | AP | ML | n, population | Condition | Source |
| --- | --- | --- | --- | --- | --- |
| COP RMS | 4.52 ± 1.52 mm | 4.04 ± 1.39 mm | 20, age 21–39 | eyes open, feet at 20°, heels about 2 cm apart, 3 × 30 s | [Cavalheiro et al. 2009](https://biomedical-engineering-online.biomedcentral.com/track/pdf/10.1186/1475-925X-8-35), Table 2 |
| COP RMS | 2.86 mm | 1.32 mm | 10, age about 28 | eyes open, 60 s | [de Freitas et al. 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2753839) † |
| COP RMS | about 3.8 mm | about 2.1 mm | 100, age 20–40 | eyes open | [PMC4619896](https://pmc.ncbi.nlm.nih.gov/articles/PMC4619896/) †, back-transformed from the paper's log values (estimate) |
| COP range | 21.1 ± 5.6 mm | 19.8 ± 6.4 mm | 20 | as Cavalheiro above | Cavalheiro 2009 |
| COP mean velocity | 6.15 ± 1.32 mm/s | 5.40 ± 1.05 mm/s | 20 | as above | Cavalheiro 2009 |
| COP mean velocity | 6.4 mm/s | 5.2 mm/s | 100, age 19–28 | eyes open, 5 × 60 s | [Posturographic standards, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170532/), Results |
| COP mean frequency | 0.21 ± 0.06 Hz | 0.22 ± 0.07 Hz | 20 | as Cavalheiro | Cavalheiro 2009 |
| Frequency below which 50% of power lies | 0.083 Hz | 0.11 Hz | 20 | as Cavalheiro | Cavalheiro 2009 |
| Frequency below which 80% of power lies | 0.25 Hz | 0.30 Hz | 20 | as Cavalheiro | Cavalheiro 2009 |
| Frequency below which 50% of power lies | 0.32–0.33 Hz | – | 15 men, 900 trials | eyes open, 70 s | [Yamamoto et al. 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4393163/) † |
| Frequency below which 95% of power lies | 1.14 ± 0.29 Hz | – | same | same | same |

The two 50%-power frequencies disagree by a factor of three (0.08–0.11 Hz against 0.32–0.33 Hz). Trial length and filtering differ between the studies, so both are shown. Closing the eyes makes each sway about 1.8 times larger (Loram 2005). Prieto et al. 1996, the classic reference, could not be read in full here.

† Read once from the source page; not re-opened for a second check.

### 2. Breathing

Adults breathe 14.6–16 times a minute at rest (0.24–0.27 Hz), and a quiet breath moves the front of the chest only 2–3 mm. After maximal effort, breathing reaches about 59 breaths a minute with roughly six times the resting volume per breath.

**Rate**

| Quantity | Value | n, population | Condition | Source |
| --- | --- | --- | --- | --- |
| Textbook normal range | 12–20 /min (0.20–0.33 Hz) | not stated | resting adult | [StatPearls, Physiology, Respiratory Rate](https://www.statpearls.com/point-of-care/28422) † |
| Measured rate | 15.4 ± 3.6 /min sitting, 14.6 ± 3.7 /min supine | 100 healthy adults, 20–74 y | quiet breathing | [Kaneko & Horie 2012](https://rc.rcjournal.com/content/57/9/1442) † |
| Measured rate | 16.0 /min | 14 young men | quiet standing | [Hagio et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5973601) † |
| Peak rate at exhaustion | 59 ± 10 /min (about 1.0 Hz) | 10 trained male cyclists and triathletes | ramp test to exhaustion | [Girardi et al. 2026](https://kar.kent.ac.uk/115709/11/Girardi%20et%20al%202026.pdf) † |
| Voluntary hyperventilation | 52–59 /min | 66 athletes and controls | standing | [Malakhov et al. 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4267484) † |
| Recovery after sprints | ventilation falls fast for the first 2–3 min, then slowly; no numbers in the text | 8 men | after repeated 10 s cycling sprints | [Yano et al. 2009](https://www.biomed.cas.cz/physiolres/pdf/58/58_529.pdf) † |

Textbooks say 12–20; measured means are 14.6–16. Ward-recorded rates cluster at 18 and 20 because they are often estimated rather than counted ([Badawy et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5812442) †).

**Chest movement per breath**

| Quantity | Value | n, population | Condition | Source |
| --- | --- | --- | --- | --- |
| Tidal volume at rest | 0.52–0.56 L | 15 healthy men | supine and sitting | [Takashima et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5300799), Results |
| Tidal volume at exhaustion | 3.15 ± 0.63 L | 10 trained men | ramp to exhaustion | Girardi 2026 † |
| Front-back movement, upper rib cage | 1.91 ± 1.37 mm | 15 men | sitting, quiet breathing | Takashima 2017, Table 3 |
| Front-back movement, lower rib cage | 2.81 ± 1.14 mm | same | same | same |
| Front-back movement, abdomen | 4.79 ± 2.60 mm | same | same | same |
| Vertical movement, upper and lower rib cage | 1.94 and 2.58 mm | same | same | same |
| Quiet breath as a share of a deep breath | thorax 10.9–18.1%, abdomen 20.6–23.1% | 100 | sitting | Kaneko & Horie 2012 |
| Sternum angle, full inhale to full exhale | 5.8 ± 2.0° | 40 adults | standing, radiographs | [Burgos et al. 2021](https://www.frontiersin.org/journals/medicine/articles/10.3389/fmed.2021.699357/full) † |
| Thoracic curve (T1–T12), full inhale vs full exhale | 36.8° vs 52.6°, a change of 15.9 ± 4.6° | same | same | same |
| Trunk and leg rotation per quiet breath | about 0.5° | not stated in the abstract | quiet standing | [Hodges et al. 2002](https://link.springer.com/doi/10.1007/s00221-002-1040-x), abstract |

Takashima does not say whether the millimetre values are peak to peak; they are treated here as the movement over one breath. No study measured chest movement while standing, so the sitting values are the closest.

**Angles inferred for a quiet breath** (estimate: the full-range angles scaled by the 11–18% quiet-to-deep ratio, assuming linear scaling)

| Quantity | Peak to peak | As ± amplitude |
| --- | --- | --- |
| Sternum pitch | 0.6–1.0° | ±0.005–0.009 rad |
| Thoracic spine extension, spread over T1–T12 | 1.7–2.9° | ±0.015–0.025 rad |

The second row agrees with Hodges' 0.5° of trunk motion only loosely, because Hodges measured the trunk as a whole relative to the legs.

### 3. Weight shifting in relaxed standing

Left to stand as they like, people change posture about every 20–30 seconds, and most of them spend part of the time with about 90% of their weight on one leg. Over 30 minutes the COP spreads about 5 times wider than in a 30–60 s "stand still" trial.

**Kinds of posture change over 30 minutes** (Duarte 2000 thesis, 10 young adults, 30 min unconstrained standing, first minute excluded; [source](https://bmclab.pesquisa.ufabc.edu.br/pubs/duarte00.pdf), Table 1 and text)

| Kind | What it looks like | Count per 30 min (AP / ML) | Mean interval (AP / ML) | COP amplitude (AP / ML) | Duration |
| --- | --- | --- | --- | --- | --- |
| Fidget | quick move away and back to the same place | 30 ± 8 / 36 ± 12 | 59 ± 15 s / 49 ± 16 s | 35 ± 20 / 32 ± 36 mm | at most 4 s (detection rule) |
| Shift | quick step-like move to a new average position | 6 ± 5 / 9 ± 7 | 316 ± 292 s / 199 ± 148 s | 17 ± 15 / 22 ± 38 mm | at most 5 s (detection rule) |
| Drift | slow continuous creep of the average position | 6 ± 3 / 3 ± 2 | 319 ± 173 s / 529 ± 333 s | 16 ± 8 / 12 ± 7 mm | 178 ± 199 s / 165 ± 187 s |

The detection rules come from [Duarte's book chapter](https://bmclab.pesquisa.ufabc.edu.br/pubs/pmcvii.pdf), p. 231. A drift of 16 mm over about 170 s is roughly 0.1 mm/s (computed).

**Overall rate and spread**

| Quantity | Value | n | Condition | Source |
| --- | --- | --- | --- | --- |
| All posture changes | about 2 per minute | 5 | 30 min, four load and vision conditions | Duarte 2000 thesis, ch. 4 |
| All posture changes | about 1 every 20 s (3 per minute) | not stated | 30 min | Duarte chapter, p. 229 |
| COP SD, 30 min unconstrained | 14–20 mm AP, 17–26 mm ML | 5 and 6 | vision or no vision, load or none, hard or soft surface | Duarte 2000 thesis, Tables 2–3 |
| COP mean frequency, 30 min | 0.26–0.38 Hz | 5 and 6 | same | same |
| COP area, 30 min vs 40 s still | 10% vs 0.5% of the base of support | not stated | figure | Duarte chapter, Fig. 10.1 |
| Multi-region COP patterns per 30 min | young 6, elderly 1 | 14 + 14 | 30 min | Freitas et al. 2005, cited in the chapter |

The two overall rates disagree (2 vs 3 per minute). They come from different counting methods, so both are shown.

**Loading one leg** (asymmetry index ADP: 0 = even, ±1 = all weight on one foot; share on the loaded leg = (1 + |ADP|) / 2, computed)

| Quantity | Value | n | Condition | Source |
| --- | --- | --- | --- | --- |
| Mean asymmetry, told to stand still | 0.05 women, 0.04 men (about 52/48) | 41 young adults | 3 × 70 s | [Prado-Rico 2015 thesis](https://bmclab.pesquisa.ufabc.edu.br/pubs/janina15.pdf), exp. 1 |
| Mean asymmetry, relaxed | 0.33 women, 0.17 men (about 67/33 and 59/41) | same | 16 min watching a video or reading | same |
| People with two-mode pattern | 34 of 41 (83%), extra peaks at about ±0.8 (90% of weight on one leg) | same | relaxed | same |
| Time near even (within ±0.1) | 53% relaxed, 84% still | same | same | same |
| Time in a strongly one-legged stance | women 37%, men 14% | cited from Prado-Rico & Duarte 2019 | relaxed | [Energetic-cost paper](https://europepmc.org/api/getPdf?pmcid=PMC7619477) † |
| Workers over 4 h | 51% of observations with over 80% of weight on one foot | 10 | standing work | [Wiggermann 2013](https://stacks.cdc.gov/view/cdc/195095/cdc_195095_DS1.pdf) † |

No study found here measures how long a person holds one leg loaded before switching. The fidget and shift intervals, about 50 s to 5 min, are the closest guide.

### 4. Head stabilization while walking and running

The head is not held rigid. It pitches 8–9° peak to peak in walking and about 14° in running, and that pitch mostly cancels the up-and-down bob so the eyes stay on a point about 1 m ahead. In yaw and in running pitch, the head moves less than the trunk.

**Amplitudes**

| Quantity | Walking | Running | n, population | Condition | Source |
| --- | --- | --- | --- | --- | --- |
| Head pitch in space, peak to peak | 9 ± 3° | 14 ± 4° | 10 adults | walking, walking and running in place, hopping | Pozzo et al. 1990, via [Dunbar et al. 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2768006), Table 2 |
| Head pitch in space, peak to peak | 8 ± 2° | – | not given in the table | walking | Cromwell & Wellmon 2001, via Dunbar 2008, Table 2 |
| Head pitch in space, peak to peak | 3.6–4.0° (range 1.8–7.2°) | – | 11 adults | treadmill, 1.8 m/s | [Peters, van Emmerik & Bloomberg (NASA)](https://ntrs.nasa.gov/api/citations/20080026154/downloads/20080026154.pdf) |
| Head pitch, upper limit across all tasks | under 20°, under 140°/s | same as above | 10 | four tasks | [Pozzo et al. 1990](https://www.doi.org/10.1007/BF00230842), abstract |
| Head vertical movement | 5–9 cm | 7–16 cm | 10 | as Pozzo | Pozzo 1990, via Dunbar 2008 |
| Upper-back (C7) vertical movement | 4.9–5.4 cm | – | 11 | 1.8 m/s treadmill | Peters et al. |
| Head pitch velocity, peak | 30 ± 8°/s (Pozzo); 9 ± 3°/s (Cromwell 2004) | 72 ± 20°/s | as above | as above | Dunbar 2008, Table 3 |
| Trunk pitch, peak to peak | 4 ± 1° | – | – | walking | Cromwell & Wellmon 2001, via Dunbar 2008 |
| Trunk pitch velocity, peak | 68 ± 21°/s | 147 ± 22°/s | – | treadmill | Lieberman et al. 2006, via Dunbar 2008 |
| Head pitch SD vs trunk pitch SD | head at most 2.2° | head at most 2.9°, trunk up to 7.2° | 5 | self-chosen pace | [Green 2009 thesis](https://core.ac.uk/download/190328136.pdf) † |
| Head yaw SD | under 2.7° | under 3.6°; trunk yaw at least as large | 5 | same | same |
| Thorax and pelvis twist range vs speed | – | thorax +3.4°, pelvis +3.7–4.3° per 1 m/s | 28 runners | 3.3–5.6 m/s | [Preece et al. 2016](https://salford-repository.worktribe.com/OutputFile/1494422) † |

The walking head-pitch values disagree by about a factor of two: 8–9° from Pozzo and Cromwell against 3.6–4.0° from Peters on a treadmill. Pozzo's running value comes from running in place, not running forward. The Pozzo and Cromwell figures were read from Dunbar's review tables, not the original papers.

**Timing and strategy**

| Finding | Value | n | Source |
| --- | --- | --- | --- |
| Head pitch vs vertical bob | opposite phase: the head pitches down as the body rises; peak pitch lags the lowest point by 12.5 ± 2.9% of a step | 11 | Peters et al. |
| Head yaw vs sideways sway | roughly opposite phase; too variable to time | 11 | Peters et al. |
| Strategy by speed | below 1.2 m/s, head pitch in space barely changes; above 1.2 m/s, head pitch actively cancels the vertical bob | not given | [Hirasaki et al. 1999](https://read.qxmd.com/read/10442403/effects-of-walking-velocity-on-vertical-head-and-body-movements-during-locomotion), abstract |
| Head bob frequency | 1.4 Hz at 0.6 m/s to 2.5 Hz at 2.2 m/s | not given | same |
| Point the eyes stay on | about 1.0 m ahead, walking at 1.67 m/s | 5 | [Moore et al. 1999](https://scholars.mssm.edu/en/publications/effect-of-viewing-distance-on-the-generation-of-vertical-eye-move-2/) † |
| Point the eyes stay on | 40–100 cm ahead, walking | not given | Hirasaki, cited by [Zubair et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4986613) † |

A check on these numbers (computed): a 5 cm bob with the eyes held on a point 1 m ahead needs about 2.9° of head pitch, close to Peters' measured 3.6–4.0°.

### 5. How sway and breathing scale with body size

Height explains little of real sway: body measurements account for under 20% of the variation between people. Keeping the sway angle fixed, so that displacement grows in proportion to height, is a reasonable model choice, but it is a modelling assumption rather than a measured law.

| Finding | Value | n | Source |
| --- | --- | --- | --- |
| Height vs ML COP RMS, eyes open | r = 0.40, adjusted r² = 0.12 | 100, age 20–40 | [PMC4619896](https://pmc.ncbi.nlm.nih.gov/articles/PMC4619896/) † |
| Height vs sway velocity and area | r² = 0.10 and 0.11 | same | same |
| All body measurements together | under 20% of variance in any sway measure; body mass never entered a model | same | same |
| Parameters free of body-size effects | only 11 of 55, after testing height, weight, foot width, base of support and foot angle | 50 | [Chiari et al. 2002](https://cris.unibo.it/handle/11585/875172), abstract † |
| Natural frequency of the standing body as an inverted pendulum | ω₀ = √(g / COM height), about 3 rad/s for a 70 kg, 1.70 m person, giving a 0.4–0.5 Hz upper limit for sway | worked example | [Duarte chapter](https://bmclab.pesquisa.ufabc.edu.br/pubs/pmcvii.pdf), Table 10.2 |
| Public dataset to fit your own scaling | 163 people, 140–190 cm tall, age 18–85, 60 s trials at 100 Hz, firm and foam, eyes open and closed | 163 | [Santos & Duarte 2016](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5101613/); data on figshare, DOI 10.6084/m9.figshare.3394432 |

The pendulum formula implies sway frequency falls with the square root of height: a 2.10 m player sways about 9% slower than a 1.75 m one (computed). No study found here links breathing movement or rate to height. Chest movement is assumed here to scale with chest size, which is an inference.

### 6. Placeholders: current vs recommended

Two of the four placeholders need changing, one is confirmed, and one depends on which bone it drives. H is body height. Values converted to fractions of H use 1.75 m where the source gave no height (estimate).

| Quantity | Current | Recommended | Verdict | Source |
| --- | --- | --- | --- | --- |
| Pelvis sway amplitude | ±0.006 × H, one sine | Still standing: random sway with RMS 0.0019 × H front-back and 0.0009 × H side to side, so peaks reach about ±0.005 × H and ±0.0025 × H. Relaxed idle: add the weight-shift events below, which bring total spread to about 0.011 × H (AP) and 0.013 × H (ML) SD over minutes. | Correct. As a sine, ±0.006 × H has an RMS of 0.0042 × H: about 2 times too large front-back and 5 times too large side to side for still standing. | Sonobe & Inoue 2023; Loram 2005; Duarte 2000, Tables 2–3 |
| Pelvis sway frequency | about 0.1 Hz | Noise with its power between 0.05 and 0.5 Hz: one sway lasts 1–1.5 s, COM direction reversals peak at 0.25 Hz. | Correct. 0.1 Hz is inside the band but a single slow sine reads as rocking, not standing. | Loram 2005; Cavalheiro 2009 |
| Breathing rate at rest | about 0.27 Hz | 0.25 Hz (15 per minute) as the default, 0.24–0.27 Hz between people | Confirm | Kaneko & Horie 2012; Hagio 2018 |
| Breathing rate after sprinting | none | up to about 1.0 Hz (59 per minute) right after maximal effort, falling fast over the first 2–3 min | New | Girardi 2026; Yano 2009 |
| Chest pitch per breath | ±0.015 rad | Sternum or rib-cage bone: ±0.007 rad. Thoracic spine extension spread over the upper back: ±0.015–0.025 rad in total. After maximal effort: up to ±0.05 rad on the sternum. | Keep ±0.015 rad if it drives spine extension; correct to ±0.007 rad if it drives one chest bone. Both are inferences. | Burgos 2021; Kaneko & Horie 2012; Takashima 2017 |
| Chest and belly forward movement | none | upper chest ±1.0 mm, lower chest ±1.4 mm, belly ±2.4 mm at rest (about 6 times more after maximal effort, estimate) | New | Takashima 2017; Girardi 2026 |
| Weight-shift events | none | fidget every 50–60 s, 30–35 mm; shift every 200–320 s, 17–22 mm; drift every 5–9 min, 12–16 mm over about 3 min | New | Duarte 2000 thesis |
| Loading one leg | none | in relaxed idle, about half the time near even, the rest near 90% of weight on one leg | New | Prado-Rico 2015 |
| Head pitch in space, walking | none | 4–9° peak to peak, opposite to the vertical bob | New | Peters et al.; Pozzo 1990; Cromwell 2001 |
| Head pitch in space, running | none | about 14° peak to peak, under 20° | New | Pozzo 1990 |
| Head yaw in running | none | SD under 3.6°, no more than the trunk | New | Green 2009 |

### 7. What this means for a procedural model

Build the idle from three layers: a small, random sway; occasional weight-shift events on top; and breathing that speeds up and deepens with an exertion value. Keep the head on a gaze target when moving. Items marked *design* are modelling choices, not measurements.

**Sway (still standing)**

- Tilt the whole body about the ankles as an inverted pendulum by an angle θ. This makes displacement scale with H by itself.
- Front-back: θ\_AP RMS = 0.0035 rad (0.2°). Side to side: shift the pelvis sideways over planted feet, RMS 0.0009 × H, because side-to-side balance is done at the hips ([Winter et al. 1998](https://pubmed.ncbi.nlm.nih.gov/9744933/)). Both are computed from Sonobe & Inoue 2023 with COM height 0.55 × H (estimate).
- Drive each axis with unit-RMS noise. *Design:* sum three sines at 0.07, 0.19 and 0.37 Hz, weights 1, 0.7 and 0.4, random phases, renormalised to RMS 1. Or low-pass white noise with a corner near 0.25 Hz.
- Scale all sway frequencies by √(1.75 / H) to follow the pendulum law. The effect is small.

```latex
\theta_{AP}(t) = 0.0035 \, n_{AP}(t), \qquad x_{ML}(t) = 0.0009\,H\, n_{ML}(t), \qquad f_i \propto \sqrt{1.75 / H}
```

**Weight shifts (relaxed idle)**

- Run three random event streams per axis, each a Poisson process. Rates from Duarte 2000, sizes converted at H = 1.75 m:
  - Fidget: about 1 per 55 s; pelvis moves 0.019 × H and returns. *Design:* raised-cosine out and back over 2–4 s.
  - Shift: about 1 per 250 s; pelvis baseline steps 0.011 × H. *Design:* ease over 1–3 s. The real duration of one shift is not measured.
  - Drift: about 1 per 400 s; baseline creeps 0.008 × H over about 170 s.
- Add a stance state: even, left loaded or right loaded. The share of weight on the loaded leg w is 0.5 or about 0.9 (Prado-Rico 2015). Spend about half the relaxed time loaded.
- Put the pelvis over the weighted average of the feet (derived from static balance):

```latex
x_{pelvis} = (2w - 1)\, \tfrac{1}{2} W_{stance}
```

- At w = 0.9 that places the pelvis 80% of the way from the middle toward the loaded foot. *Design, no data found:* drop the unloaded hip and bend the unloaded knee slightly.

**Breathing**

- Keep an exertion value E between 0 and 1. Set it from recent sprinting, and let it decay with a time constant τ of 60–90 s. That τ is inferred from ventilation falling fast for 2–3 min (Yano 2009).
- Rate: f\_b = 0.25 + 0.75 × E Hz, which reaches 1.0 Hz at exhaustion.
- Depth: s = 1 + 5 × E, from the roughly 6-fold rise in volume per breath (computed from Takashima 2017 and Girardi 2026).
- Per breath: sternum pitch s × 0.007 rad, capped at 0.05 rad; thoracic extension s × 0.015–0.02 rad spread over the upper back; chest forward s × 1.0–1.4 mm; belly forward s × 2.4 mm. Scale millimetres by H / 1.75 (estimate).
- *Design, not sourced here:* vary each breath's length by about ±10%, and make the inhale shorter than the exhale.

```latex
E(t) = E_0\, e^{-t/\tau}, \qquad f_b = 0.25 + 0.75E \ \text{Hz}, \qquad s = 1 + 5E
```

**Head**

- Below 1.2 m/s, hold head pitch in space nearly constant by cancelling trunk pitch (Hirasaki 1999).
- Above 1.2 m/s, aim the head at a point about 1 m ahead at standing eye height. This gives head pitch opposite to the bob without extra rules. A small spring adds the 12% lag Peters measured.
- Clamp head pitch to 20° peak to peak and 140°/s (Pozzo 1990). In running, aim for about 14° peak to peak.
- Yaw: head yaw in space = k × thorax yaw. *Design:* k = 0.3–0.5. The data only say head yaw is no larger than trunk yaw, with an SD under 3.6° in running (Green 2009).

### Sources

† in the tables marks values read once from the source page and not re-opened for a second check. Every other source was opened and its numbers checked against the page.

- [Badawy et al. 2017, respiratory rate recording](https://pmc.ncbi.nlm.nih.gov/articles/PMC5812442)
- [Burgos et al. 2021, thoracic spine and sternum in breathing](https://www.frontiersin.org/journals/medicine/articles/10.3389/fmed.2021.699357/full)
- [Cavalheiro et al. 2009, COP features in young adults](https://biomedical-engineering-online.biomedcentral.com/track/pdf/10.1186/1475-925X-8-35)
- [Chiari et al. 2002, anthropometry and stabilometry](https://cris.unibo.it/handle/11585/875172)
- [de Freitas et al. 2009, quiet standing COP](https://pmc.ncbi.nlm.nih.gov/articles/PMC2753839)
- [Duarte 2000 thesis, unconstrained standing](https://bmclab.pesquisa.ufabc.edu.br/pubs/duarte00.pdf)
- [Duarte, book chapter on posturography](https://bmclab.pesquisa.ufabc.edu.br/pubs/pmcvii.pdf)
- [Dunbar et al. 2008, head stabilization review tables](https://pmc.ncbi.nlm.nih.gov/articles/PMC2768006)
- [Energetic cost of asymmetric standing](https://europepmc.org/api/getPdf?pmcid=PMC7619477)
- [Girardi et al. 2026, breathing at exhaustion](https://kar.kent.ac.uk/115709/11/Girardi%20et%20al%202026.pdf)
- [Green 2009 thesis, head and trunk in running](https://core.ac.uk/download/190328136.pdf)
- [Hagio et al. 2018, breathing and sway](https://pmc.ncbi.nlm.nih.gov/articles/PMC5973601)
- [Hirasaki et al. 1999, walking speed and head movement (abstract)](https://read.qxmd.com/read/10442403/effects-of-walking-velocity-on-vertical-head-and-body-movements-during-locomotion)
- [Hodges et al. 2002, postural compensation for breathing (abstract)](https://link.springer.com/doi/10.1007/s00221-002-1040-x)
- [Kaneko & Horie 2012, chest and abdominal breathing movement](https://rc.rcjournal.com/content/57/9/1442)
- [Loram et al. 2005, COM sway in quiet standing](https://pmc.ncbi.nlm.nih.gov/articles/PMC1456055)
- [Malakhov et al. 2014, hyperventilation rate](https://pmc.ncbi.nlm.nih.gov/articles/PMC4267484)
- [Moore et al. 1999, viewing distance in walking (abstract)](https://scholars.mssm.edu/en/publications/effect-of-viewing-distance-on-the-generation-of-vertical-eye-move-2/)
- [Peters, van Emmerik & Bloomberg, gaze stabilization in walking (NASA)](https://ntrs.nasa.gov/api/citations/20080026154/downloads/20080026154.pdf)
- [Posturographic standards, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170532/)
- [Pozzo et al. 1990, head stabilization (abstract)](https://www.doi.org/10.1007/BF00230842)
- [Prado-Rico 2015 thesis, asymmetric standing](https://bmclab.pesquisa.ufabc.edu.br/pubs/janina15.pdf)
- [Preece et al. 2016, trunk rotation and running speed](https://salford-repository.worktribe.com/OutputFile/1494422)
- [Santos & Duarte 2016, public balance dataset](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5101613/)
- [Sonobe & Inoue 2023, COM estimation in standing](https://pmc.ncbi.nlm.nih.gov/articles/PMC10222371/)
- [StatPearls, respiratory rate](https://www.statpearls.com/point-of-care/28422)
- [Sway and anthropometry, n = 100](https://pmc.ncbi.nlm.nih.gov/articles/PMC4619896/)
- [Takashima et al. 2017, chest wall motion by posture](https://pmc.ncbi.nlm.nih.gov/articles/PMC5300799)
- [Wiggermann 2013, weight distribution in standing work](https://stacks.cdc.gov/view/cdc/195095/cdc_195095_DS1.pdf)
- [Winter et al. 1998, stiffness control of balance (abstract)](https://pubmed.ncbi.nlm.nih.gov/9744933/)
- [Yamamoto et al. 2015, sway frequency](https://pmc.ncbi.nlm.nih.gov/articles/PMC4393163/)
- [Yano et al. 2009, ventilation after sprints](https://www.biomed.cas.cz/physiolres/pdf/58/58_529.pdf)

---

## Brief 6: Body proportions and joint limits

Source doc: https://claude.ai/artifact/5rcjNXaL835t3CkXByBi6q

Dec 15, 2026 @CJ

### Summary

The leg placeholders are right, but the arm chain and head need fixing, and the current shoulders plus arms already give an NBA-length wingspan (1.07 × H) rather than an average one (1.03 × H).

- **Legs:** thigh 0.245, shank 0.246 and ankle height 0.039 match Drillis and Contini and sit within 1–3% of de Leva's joint-centre lengths. Keep them, but let the shank grow with height (tall athletes have relatively longer shins).
- **Hand is too short:** 0.095 should be about 0.108 (wrist joint to fingertip), backed by three independent sources.
- **Upper arm is a little long for a joint-centre rig:** 0.172 should be about 0.163 if the shoulder joint sits at the glenohumeral centre. The often-quoted 0.186 is measured between bony landmarks, not joint centres.
- **Shoulder joint width is too wide for an average person:** with joint-centre arm lengths, a half-width of about 0.095 reproduces the average wingspan. The current 0.118 matches the outer edge of the shoulder bone (biacromial breadth), not the joint centre.
- **Basketball build:** NBA wingspan is 1.06 × H against 1.03 × H for US Army men. Put the extra length in the arm segments, not the shoulders.
- **Head:** a single sphere of radius 0.062 is too big for the cranium. Use an ellipsoid, and scale the head with height more slowly than the body.
- **Joint limits:** knee flexion needs at least 150° (2.6 rad) or sprint swing clips, and hip flexion should depend on knee angle (hamstrings).

**Gaps:** ANSUR II raw files and the Winter figure could not be opened as text here, so some ANSUR values are medians from a summary table and the Winter widths are flagged. No study gave the ankle joint's fore-aft position along the foot, the joint-centre shoulder width, or NBA sitting height.

### Placeholder check

All values are fractions of standing height H for an average adult man (about 1.75 m) unless the row says otherwise. "Calc" means my own arithmetic from the cited numbers; "est" means an estimate, with the reasoning in the row.

| Quantity | Current | Recommended | Spread across sources | Main source | Note |
| --- | --- | --- | --- | --- | --- |
| Thigh (hip joint to knee joint) | 0.245 | **0.245** (keep), +0.001 per 10 cm of extra height | 0.232 (ANSUR II, calc) to 0.245 (Drillis-Contini); de Leva 0.2425 | de Leva 1996; Drillis-Contini | ANSUR value uses bony landmarks, so it runs short |
| Shank (knee joint to ankle) | 0.246 | **0.246** at 1.75 m, +0.0038 per 10 cm | 0.238 (ANSUR II, calc) to 0.253 (de Leva, knee to ankle joint centre) | Drillis-Contini; Saco-Ledo 2021 for the slope | Tall athletes gain most leg length in the shin |
| Ankle height | 0.039 | **0.040** | 0.039 (Winter figure; ANSUR women) to 0.043 (Contini 1972 men, secondary source); ANSUR men 0.042 | ANSUR II medians | Keep 0.039 if the ankle joint sits slightly below the malleolus bump |
| Heel to ankle | 0.030 | **0.030** (keep, est) | No direct source found | Lautzenheiser 2019 (talar head 77–80 mm in front of heel, n=16) | Est: talar head is about 25 mm in front of the ankle axis, so about 53 mm, or 0.030 × H |
| Ankle to ball | 0.075 | **0.079** (calc) | Ball (1st metatarsal head) at 0.69–0.74 of foot length from the heel | ANSUR II ball-of-foot length; J Foot Ankle Res 2018 | 0.72 × 0.152 − 0.030 |
| Toes (ball to tip) | 0.035 | **0.043** (calc) | 0.039–0.047 | as above | Whole foot should be 0.152, not the current 0.140 |
| Hip-joint half-width | 0.052 | **0.050** (calc) | 0.049 (Hara 2016 CT formula, calc) to 0.055 (H-Anim default skeleton) | Hara et al. 2016, n=120 | Formula: half-width = 8 mm + 0.086 × leg length |
| Shoulder half-width (joint centres) | 0.118 | **0.095** (est) | 0.091 (wingspan closure, calc) / 0.1125 (H-Anim) / 0.118 (half biacromial, ANSUR men) | ANSUR II span and biacromial; de Leva arm lengths | 0.118 is the bony edge, not the joint centre. Keep 0.118–0.145 for the shoulder surface of the mesh |
| Upper arm (shoulder joint to elbow joint) | 0.172 | **0.163** | 0.159 (de Leva women) to 0.163 (ANSUR, calc); bony landmarks give 0.186–0.191 | de Leva 1996 | NBA build: 0.167 |
| Forearm (elbow joint to wrist joint) | 0.152 | **0.154** | 0.145 (Contini 1972) to 0.1545 (de Leva men); ANSUR 0.152 men, 0.147 women | de Leva 1996 | NBA build: 0.157 |
| Hand (wrist joint to fingertip) | 0.095 | **0.108** | 0.098 (de Leva women) to 0.110 (ANSUR men); NBA combine 0.112–0.114 | de Leva 1996; ANSUR II | Biggest correction: current hand is 12% short |
| Head radius | 0.062 (sphere) | **Ellipsoid 0.065 tall × 0.057 deep × 0.044 wide**, or sphere 0.055 for the cranium only | 0.044 (half head breadth) to 0.065 (half vertex-to-chin) | ANSUR II; Drillis-Contini | Scale with H^0.3 rather than H (inference below) |

**Wingspan check (calc):** span ≈ 2 × (shoulder half-width + upper arm + forearm + hand). Current values give 2 × 0.537 = 1.074 × H. Recommended values give 2 × 0.520 = 1.040 × H, close to the ANSUR men's 1.032. NBA build values (upper arm 0.167, forearm 0.157, hand 0.110) give 2 × 0.529 = 1.058 × H, matching the combine mean of 1.06.

### Segment lengths by source

The sources measure different things: Drillis-Contini and ANSUR II use bony landmarks on the skin, while de Leva gives joint-centre to joint-centre lengths, which is what a rig needs. That alone explains most of the disagreement in the arm.

**Samples:** Drillis-Contini 1966, 12 healthy US men aged 20–40 (1970 series added 9 men, 8 women). de Leva 1996, adjusting Zatsiorsky's data: 100 men (stature 1.741 m) and 15 women (1.735 m), mostly Russian physical-education students. ANSUR II 2012, US Army: 4,082 men, 1,986 women; mean stature 1.756 m men, 1.628 m women.

| Segment (endpoints) | Drillis-Contini (Winter figure) | Contini 1972 text | de Leva men | de Leva women | ANSUR II men (calc) | ANSUR II women (calc) |
| --- | --- | --- | --- | --- | --- | --- |
| Head, vertex to chin | 0.130 | 0.130 M / 0.125 F | – | – | – | – |
| Head, vertex to mid-gonion (jaw angle) | – | – | 0.117 | 0.115 | – | – |
| Head, vertex to C7 (cervicale) | – | – | 0.1395 | 0.1405 | 0.136 | 0.144 |
| Upper trunk, suprasternale to xiphoid | – | – | 0.098 | 0.082 | – | – |
| Middle trunk, xiphoid to navel | – | – | 0.124 | 0.118 | – | – |
| Lower trunk, navel to mid hip joints | – | – | 0.084 | 0.105 | – | – |
| Trunk, mid shoulder joints to mid hip joints | – | – | 0.296 | 0.287 | – | – |
| Upper arm | 0.186 \* | 0.189 | 0.162 | 0.159 | 0.191 (acromion to radiale) | 0.191 |
| Forearm | 0.146 \* | 0.145 | 0.1545 | 0.1523 | 0.152 (radiale to stylion) | 0.147 |
| Hand, wrist to fingertip | 0.108 \* | 0.128 | 0.108 | 0.098 | 0.110 | 0.111 |
| Hand, wrist to 3rd knuckle | – | – | 0.0495 | 0.045 | – | – |
| Thigh | 0.245 | 0.245 | 0.2425 | 0.212 | 0.232 (trochanterion to femoral epicondyle) | 0.232 |
| Shank | 0.246 \* | – | 0.249 (to lateral malleolus) / 0.253 (to ankle joint) | 0.249 / 0.253 | 0.238 (epicondyle to malleolus) | 0.247 |
| Foot length, heel to toe tip | 0.152 | 0.152 M / 0.151 F | 0.148 | 0.132 | 0.154 | 0.151 |

\* Widely reproduced value from Winter's Figure 4.1. The figure is an image in every copy I could open, so these were not checked as text; read them off the figure in the [Illinois course PDF](https://courses.grainger.illinois.edu/me481/sp2021/Anthro-Winter.pdf) before relying on them.

de Leva's women's thigh (0.212) comes from only 15 women and is out of line with every other source. Use the men's value for both sexes.

#### Heights of landmarks above the floor

These set where the rig's joints sit vertically when standing.

| Landmark | Drillis-Contini men | Drillis-Contini women | ANSUR II men (calc) | ANSUR II women (calc) | Rig joint it sets |
| --- | --- | --- | --- | --- | --- |
| Tragion (ear) to top of head | – | – | 0.075 below vertex | 0.078 below vertex | Head pivot (skull base) at about 0.925 |
| Chin | 0.870 | 0.875 | – | – | – |
| C7 (cervicale) | – | – | 0.864 | 0.856 | Neck base |
| Shoulder (acromion) | 0.819 | 0.825 | 0.820 | 0.820 | Shoulder joint about 0.020 lower (de Leva: 34.5 mm below acromion) |
| Suprasternale | – | – | 0.818 | 0.815 | Top of upper trunk |
| Elbow | 0.630 | 0.632 | 0.617 | 0.616 | – |
| Wrist | 0.485 | 0.480 | – | – | – |
| Hip (greater trochanter) | 0.530 | 0.524 | 0.512 | 0.518 | Hip joint centre about 0.5 cm away |
| Knee | 0.285 | 0.282 | 0.280 (femoral epicondyle) | 0.286 | – |
| Ankle | 0.039 \* / 0.043 | 0.048 | 0.042 (lateral malleolus) | 0.039 | – |

Drillis-Contini heights are from Contini 1972 as listed in a secondary source (Maccallini 2023); the 0.039 ankle is the Winter figure value. ANSUR II heights are medians (or means where the report was readable) divided by mean stature. Sitting height is 0.523 × H for men and 0.526 × H for women (ANSUR II medians).

### Foot geometry

The current foot totals 0.140 × H, about 8% shorter than every source (0.148–0.154). The missing length belongs in the toes and the forefoot.

| Quantity | Value | Unit | n / population | Source | Note |
| --- | --- | --- | --- | --- | --- |
| Foot length | 0.152 men, 0.151 women | × H | 12 men (Drillis-Contini) | Drillis-Contini via MDPI Healthcare 2022 table | – |
| Foot length | 0.154 men, 0.151 women (calc) | × H | 4,082 men, 1,986 women | ANSUR II medians | Flat across stature in elite athletes (about 14.8%, Saco-Ledo 2021) |
| Ball of foot (1st metatarsal head) from heel | 0.741 men, 0.740 women (calc) | × foot length | ANSUR II | ANSUR II report (ball-of-foot length 200.9 mm / foot length 271 mm) | – |
| Metatarsal heads from heel | 1st 0.693, 2nd 0.699, 3rd 0.677, 4th 0.640, 5th 0.597 | × insole length | not stated | J Foot Ankle Res 2018, Table 2 | Insole is slightly longer than the foot, so true fractions are a little higher. The ball line slants: the 5th head is about 0.10 of foot length behind the 1st |
| Talar head centre from heel | 77–80 | mm | 16 adults | Lautzenheiser 2019 | Upper bound for the ankle joint, which sits behind the talar head |
| Ankle joint, fore-aft position | Not found | – | – | – | Est 0.19–0.22 of foot length from the heel (about 0.030 × H), from the talar head bound |
| Foot width | 0.055 \* | × H | – | Winter figure | Not checked as text |

**For the rig (calc):** heel to ankle 0.030, ankle to ball 0.079, ball to tip 0.043, total 0.152. If the toe joint is a single hinge, angle it about 15° from perpendicular to the foot's long axis (inner side forward) to follow the slanted ball line: the 1st and 5th heads differ by about 0.10 × foot length across a foot width of about 0.36 × foot length, and atan(0.10 / 0.36) ≈ 15° (calc, est).

### Hip and shoulder widths

The hip-joint width placeholder is close; the shoulder placeholder measures the bone's outer edge rather than the joint centre.

#### Hip joint centres

| Method | Inter-hip-joint distance | n / population | Source | Note |
| --- | --- | --- | --- | --- |
| CT scans | half-width = 8 mm + 0.086 × leg length; about 171 mm full for a 900 mm leg (calc), or 0.098 × H at 1.75 m (calc) | 120 people aged 16–40, Melbourne | Hara et al. 2016 | Best basis for scaling: grows with leg length, not height |
| Bell & Brand regression | 0.72 × inter-ASIS width (calc from 0.36 lateral each side) | small cadaver and X-ray samples | HAS-Motion wiki summary | Needs pelvis width, which the rig doesn't have |
| Harrington regression | 0.66 × inter-ASIS width + 14.6 mm (calc) | as reported | HAS-Motion wiki summary | Same |
| Bell and Harrington applied to Kirkwood's pelvis width (283 mm) | 201–204 mm (calc) | 10 people, mean age 65.5 | Kirkwood et al. 1999 | Older sample with a wider measured pelvis; likely high for athletes |
| H-Anim default skeleton | 0.109 × H (calc, 0.191 m at 1.75 m) | spec default, not a study | H-Anim (ISO 19774) | – |

The often-quoted Winter "hip width" of 0.191 × H is the outside of the hips, not the joint centres; ANSUR standing hip breadth is 0.196 men and 0.217 women (calc). Use it for the mesh, not the joints.

#### Shoulders

| Measure | Men | Women | n / population | Source | Note |
| --- | --- | --- | --- | --- | --- |
| Biacromial breadth (outer edges of the shoulder bone) | 0.236 × H (calc) | 0.224 × H (calc) | 4,082 / 1,986 | ANSUR II medians | Half = 0.118, which matches the placeholder |
| Biacromial breadth | 0.259 × H \* | – | 12 men | Winter figure (Drillis-Contini) | Not checked as text; landmark may differ from ANSUR's |
| Bideltoid breadth (outside of the deltoid muscles) | 0.290 × H (calc) | 0.276 × H (calc) | ANSUR II | ANSUR II medians | Widest shoulder surface for the mesh |
| Shoulder joint below the acromion | 34.5 mm men, 33.7 mm women | – | de Leva samples | de Leva 1996 | Along the upper arm |
| Shoulder joint versus a point straight below the acromion marker | true centre is 24 ± 8 mm more lateral and 11 ± 5 mm more posterior | 20 men, MRI | Campbell et al. 2008 | Markers on the top of the acromion, not its outer edge |  |
| H-Anim default shoulder joints | 0.225 × H (calc) | – | spec default | H-Anim | – |
| Joint-centre width implied by wingspan | 0.182 × H (calc) | – | ANSUR span 1.032, de Leva arm 0.425 per side | calc | 1.032 − 2 × 0.425 |

No study I found measures the distance between the two shoulder joint centres directly. The two indirect routes disagree: the wingspan calculation gives 0.182 × H, while the bony breadth minus the humeral head suggests about 0.20 × H (est). Part of the gap may be de Leva's arm lengths running long, since his sample was athletic students. A full width of 0.19 × H (half 0.095) sits between the two and keeps the wingspan within 1% of ANSUR, so I recommend it as an estimate.

### Athletes and basketball players

NBA prospects have arms about 3% longer relative to height than the general population (wingspan 1.06 × H against 1.03), slightly longer legs, and slightly larger hands. Within any group, wingspan scales about one to one with height, so the extra length is selection, not a side effect of being tall.

| Quantity | Basketball | General population | n | Source | Note |
| --- | --- | --- | --- | --- | --- |
| Wingspan / height | 1.06 ± 0.03 (NBA prospects) | 1.03 ± 0.03 men, 1.02 ± 0.03 women (ANSUR II) | 2,990 NBA; 4,082 / 1,986 ANSUR | Monson, Brasil & Hlusko 2018 | NBA mean height 195.9 cm, wingspan 206.7 cm |
| Wingspan / height by position (drafted 2000–2018, calc from means) | PG 1.063, SG 1.062, SF 1.060, PF 1.061, C 1.065 | – | 183–270 per position | Cui et al. 2019 | Barefoot height. Flat across positions |
| Wingspan / height, European professionals (calc) | 1.022 | 1.022 (Polish youth players) | 35 / 35 | PMC5969204 | Disagrees with NBA data: not every pro league is selected for long arms |
| Wingspan / height by stature (calc) | – | 1.021, 1.020, 1.020, 1.021, 1.018 from 160–169 cm up to 200–209 cm | 1,357 elite Spanish athletes, all sports | Saco-Ledo et al. 2021 | Flat with height |
| Slope of wingspan on height | 1.00 | 1.02 men, 1.06 women | as Monson | Monson 2018 | Within a group, span grows one for one with height |
| Standing reach / height (calc) | 1.330 (PG) to 1.338 (C); 1.33 (2018–19 combine) | No fingertip reach data found | as Cui; Lockie 2020 | Cui 2019; Lockie 2020 | Not comparable with ANSUR grip reach (1.22) |
| Hand length / height (calc) | 0.112–0.114 | 0.110 (ANSUR men); 0.108–0.109 (Spanish athletes, flat with height) | as above | Cui 2019; ANSUR II; Saco-Ledo 2021 | Combine landmarks may differ from ANSUR's |
| Sitting height / height (calc) | 0.516 (Turkish university players) | 0.522 (sedentary students); 0.523 men (ANSUR II) | 31 / 35 men aged about 21 | Coll Antropol 2009 | Lower means relatively longer legs. No NBA data found |
| Sitting height / height by stature | – | 0.534 at about 167 cm falling to 0.510 at about 204 cm | 1,357 elite athletes | Saco-Ledo 2021 | About −0.0064 per 10 cm (calc) |
| Shin / height across stature | – | 0.219 rising to 0.233 from about 167 to 204 cm; thigh only 0.256 to 0.260 | 1,357 | Saco-Ledo 2021 | Extra leg length goes mostly into the shank |
| Shoulder width (biacromial) / height (calc) | 0.224 (Turkish players); 0.222 (Polish pros) | 0.217 (Turkish controls); 0.236 men (ANSUR II) | 31 / 35 / 35 | Coll Antropol 2009; PMC5969204; ANSUR II | Sources conflict; treat shoulder width as roughly constant in proportion |
| Head size with height | – | head mass grows with height^0.8–0.99, legs with height^2.3–2.6 | 17,126 US adults (DXA) | Schuna et al. 2014 | Head is relatively smaller in tall people |

Norton & Olds 2001 give 1998–99 NBA heights of 200.3 ± 9.3 cm for US-born players (n=516) and 211.1 ± 8.4 cm for international players (n=24), but no proportions.

### Joint ranges of motion

Clinical norms vary by 10–20° between sources because of measuring position and method, and real athletic motion reaches past some of them, so the rig limits below sit at the top of the clinical range or at the measured athletic peak. Angles in degrees; rig limits also in radians.

**Source key:** R&A = Roaas & Andersson 1982, passive, about 100 Swedish men aged 30–40. B&A = Boone & Azen 1979, 109 males (as reprinted by R&A or Boone et al.). AAOS = 1965 reference values. CDC = Soucie et al. normative study, ages 20–44, men (M) and women (F), over 600 people. PP = Physiopedia's reprint of AAOS and VA rating limits (reference values, not population means). Kim = 101 Korean students in their 20s.

| Joint and motion | Values by source | Rig limit | Note |
| --- | --- | --- | --- |
| Hip flexion, knee bent | R&A 120 ± 8 · B&A 121 ± 6 · AAOS 113 · CDC M 130, F 134 · Kim M 114, F 120 | 125° (2.18) | Falls to about 75° with the knee straight (see coupling) |
| Hip extension | R&A 9 ± 5 · B&A 12 ± 5 · CDC M 17, F 18 · AAOS 28 | 20° (0.35) | Sprint toe-off reaches about 16° (Miyashiro 2019) |
| Hip abduction | R&A 39 ± 7 · B&A 41 ± 6 · AAOS 48 | 45° (0.79) | – |
| Hip adduction | R&A 31 ± 7 · B&A 26 ± 4 · AAOS 31 | 30° (0.52) | – |
| Hip internal rotation | R&A 33 ± 8 (prone) · B&A 44 ± 5 (seated) · NCAA basketball 33 ± 10 (n=50) | 40° (0.70) | Hogg 2018, 339 NCAA athletes |
| Hip external rotation | R&A 34 ± 7 · AAOS 48 · Kim M 64 ± 14 · NCAA basketball 39 ± 12 | 50° (0.87) | Position matters a lot |
| Knee flexion | R&A 144 ± 6 · B&A 141 ± 5 · CDC M 138, F 142 · AAOS 134 | 155° (2.71) | Sprint swing reaches about 148° (79 sprinters); deep squat 153° on CT (n=1) |
| Knee hyperextension | CDC M 1, F 2 · AAOS 10 · R&A about 2 | 5° (0.09) | – |
| Ankle dorsiflexion, knee straight | Kim M 8 ± 5, F 12 ± 6 | 15° (0.26) | Calf muscle (gastrocnemius) limits it |
| Ankle dorsiflexion, knee bent | Kim M 16 ± 6, F 21 ± 7 · kneeling 40 ± 11 (n=30) · overhead squat about 30 (n=70) | 35° (0.61) | Body weight pushes it past the passive norm |
| Ankle dorsiflexion, knee unspecified | R&A 15 ± 6 · B&A 12 ± 4 · CDC M 13, F 14 · AAOS 18 | – | – |
| Ankle plantarflexion | R&A 40 ± 8 · B&A 44 ± 4 · CDC M 55, F 62 · AAOS 48 | 55° (0.96) | Wide spread between sources |
| Foot inversion | R&A 28 ± 7 · AAOS 33 ± 5 | 30° (0.52) | – |
| Foot eversion | R&A 28 ± 5 · AAOS 18 ± 5 | 20° (0.35) | Sources disagree; lower limit protects against ugly ankle rolls |
| Shoulder flexion | CDC M 169, F 172 · Boone 168 · cadets 166 ± 8 active, 171 ± 8 passive (622 aged about 19) | 175° (3.05) | Includes shoulder-blade motion |
| Shoulder extension | PP 40–60 | 60° (1.05) | Sprint arm swing (±1.0 rad in Brief 1) fits |
| Shoulder abduction | Boone 185 · PP 160–180 | 180° (3.14) | – |
| Shoulder external rotation, arm out at 90° | cadets 99 ± 11 · PP 90 | 100° (1.75) | Arm at side: 77–82 |
| Shoulder internal rotation, arm out at 90° | cadets 55 ± 13 active, 59 ± 14 passive · PP 70 | 65° (1.13) | – |
| Shoulder horizontal adduction | Not found in degrees | 130° (2.27), est | Gap |
| Elbow flexion | CDC M 145, F 150 · Boone 145 · PP 140–150 | 150° (2.62) | Spin-move tuck at 2.0 rad fits |
| Elbow hyperextension | CDC M 1, F 5 · Boone 1 | 5° (0.09) | – |
| Forearm pronation / supination | CDC M 77 / 85, F 82 / 91 · PP 80–90 each | 85° / 90° (1.48 / 1.57) | – |
| Wrist flexion / extension | PP 60–80 / 60–70 | 75° / 70° (1.31 / 1.22) | AAOS reference only |
| Wrist radial / ulnar deviation | PP 20 / 30 | 20° / 30° (0.35 / 0.52) | – |
| Neck flexion | young adults 47 ± 10 (n=20, CROM) · meta-analysis 61 · VA 45 | 50° (0.87) | Zarate-Tejero 2023; Chen 1999 |
| Neck extension | young adults 68 ± 8 · meta-analysis 77 · VA 45 | 70° (1.22) | – |
| Neck side bend, each side | 39–45 (Ferrario 2002, n=60, half of total arc) · VA 45 | 40° (0.70) | – |
| Neck rotation, each side | 78–81 (Ferrario 2002) · VA 80 | 80° (1.40) | Head-spotting in spins needs most of this |
| Trunk (thoracolumbar) flexion | VA 90 | 90° (1.57) total | Spread over the spine segments |
| Trunk extension | VA 30 | 30° (0.52) total | – |
| Trunk side bend, each side | VA 30 | 30° (0.52) total | – |
| Trunk rotation, each side | VA 30 · thoracic, seated 42 ± 9 to 55 ± 9 (Johnson 2012, n=46) | 45° (0.79) total | Nearly all from the thoracic spine: about 5–7° per thoracic level (Wilke 2017 cadavers; Gregersen 1967 in vivo) |

#### Joints that limit each other

Two-joint muscles make some limits depend on a neighbouring joint. Ignoring this is a common reason procedural legs look wrong.

| Coupling | Evidence | n | Source | Note |
| --- | --- | --- | --- | --- |
| Hip flexion with the knee straight (hamstrings) | With the hip held at 90°, knee extension falls short by 17 ± 9° in men and 10 ± 6° in women | 123 students aged 18–24 | PMC6158462 | So straight-leg hip flexion is about 70–90° (inference, not measured) |
| Ankle dorsiflexion with the knee straight (calf) | About 8–9° less than with the knee bent | 101 | Kim (PMC4415844) | – |
| Knee flexion with the hip extended (rectus femoris) | Clinical test flags under 67° as tight | cut-off table | BMC Sports Sci Med Rehabil 2021 | Passive test with gravity only. Sprinters reach 130°+ knee flexion near neutral hip, so couple this gently |

#### Peak angles in real athletic motion

| Activity | Joint | Value | n / population | Source |
| --- | --- | --- | --- | --- |
| Maximal sprint, swing | Knee flexion | about 148° (included angle 31.6 ± 5.6°) | 79 male sprinters | Miyashiro 2019 |
| Maximal sprint, touchdown | Knee flexion | about 28° | same | same |
| Maximal sprint, toe-off | Hip extension | about 16° | same | same |
| Maximal sprint | Thigh forward from vertical | 76 ± 6° track, 63–65° team sport | 98 male college athletes | Clark 2025 |
| Maximal sprint | Thigh back from vertical | 28 ± 7° track, 34–35° team sport | same | same |
| Overhead deep squat | Knee / hip / ankle | 123 ± 18° / about 120° / about 30° | 70 young adults | MDPI Applied Sciences 2023 |
| Kneeling | Knee / ankle dorsiflexion | 143 ± 22° / 40 ± 11° | 30 young adults | PMC3468826 |

Thigh angles from vertical are not hip angles: true hip flexion is larger by the forward tilt of the pelvis.

### What this means for a procedural model

Build the skeleton from three player ratings (height H, wingspan ratio A, and sex or build) and derive every bone from them, rather than scaling one template uniformly. Everything here is fitted to the sources above; the scaling exponents and the coupling curves are estimates and say so.

**1. Legs, with stature allometry.** Let d = (H − 1.75 m) / 0.10 m, the number of 10 cm steps above an average man.

- ankle height = 0.040 × H
- shank = (0.246 + 0.0038 × d) × H
- thigh = (0.245 + 0.0011 × d) × H
- hip joint height = sum of the three; at 2.08 m this gives 0.547 × H against 0.531 at 1.75 m (calc)
- hip-joint half-width = 0.008 m + 0.086 × hip joint height (Hara 2016 form; using hip height as leg length is an assumption)

**2. Trunk, neck and head take what is left.** Place the skull-base pivot at 0.925 × H and the neck base (C7) at 0.864 × H. Split the hip-to-shoulder span 0.28 / 0.41 / 0.31 for lower, middle and upper trunk (de Leva men, calc from 145.7 / 215.5 / 170.7 mm). For tall players, shorten the trunk by whatever the legs gained, so height stays exact.

- Head: ellipsoid radii 0.065 tall, 0.057 deep, 0.044 wide (× 1.75 m at reference). Scale them by (H / 1.75)^0.3 rather than by H. The exponent is an inference: head mass grows with H^0.8–0.99 (Schuna 2014), and linear size goes as the cube root of mass. A 2.08 m centre then gets a head 5% bigger than average, not 19%.

**3. Arms from the wingspan rating.** Shoulder half-width s = 0.095 × H. Arm length per side = (A × H) / 2 − s. Split it upper arm 0.384, forearm 0.362, hand 0.254 (de Leva men, calc from 0.163 / 0.154 / 0.108).

- A = 1.03 gives upper arm 0.161, forearm 0.152, hand 0.107 (× H)
- A = 1.06 (NBA mean) gives 0.167, 0.157, 0.110
- A = 1.09 (one SD above NBA mean) gives 0.173, 0.163, 0.114
- Check against standing reach: with the shoulder at rest, an overhead arm reaches about 0.80 + 0.435 = 1.24 × H (calc), but combine reach is 1.33 × H. Raise the shoulder joint up to about 0.09 × H as the arm goes overhead, since the collarbone and shoulder blade lift (est; shoes may account for part of the gap)

**4. Feet.** Foot length 0.152 × H, flat with stature: heel to ankle 0.030, ankle to ball 0.079, ball to toe tip 0.043. Toe hinge slanted about 15°.

**5. Joint limits.** Use the rig limits in the joint table as hard clamps, applied after the springs, and add three soft couplings (shapes are estimates):

- hip flexion max = 75° + 50° × min(1, knee flexion / 60°), so a straight leg stops near 75° and a bent one reaches 125°
- ankle dorsiflexion max = 15° + 20° × min(1, knee flexion / 45°)
- knee flexion max = 155° − 1.0 × max(0, hip extension in degrees), which leaves room for the sprint heel kick at a near-neutral hip

Put most trunk rotation in the thoracic segments (about 5–7° per level, sourced) and little in the lumbar ones; I could not source a measured lumbar figure, so a 20% lumbar share is an estimate. Use soft limits (a spring that stiffens over the last 10–15°) rather than hard stops, because hard stops make springy joints visibly bounce at the limit.

### Sources

Pages opened during this research. Items marked "summary" were read as summary tables rather than the original report.

**Segment lengths and widths**

- [Winter, Biomechanics and Motor Control of Human Movement, ch. 4 (Illinois course PDF)](https://courses.grainger.illinois.edu/me481/sp2021/Anthro-Winter.pdf): Figure 4.1 is an image; Table 4.1 endpoints read as text
- [Contini 1972, Body Segment Parameters Part II (O&P Library)](https://the.oandplibrary.org/items/show/179763)
- [Maccallini 2023, Human proportions (Contini landmark heights, secondary)](https://paolomaccallini.wordpress.com/2023/05/13/human-proportions/)
- [MDPI Healthcare 2022, Table 4 (Drillis-Contini thigh and foot)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9602786/table/healthcare-10-02054-t004)
- [de Leva 1996, J Biomech 29:1223–1230 (PDF)](https://ebm.ufabc.edu.br/wp-content/uploads/2013/12/Leva-1996.pdf)
- [ANSUR II report, Gordon et al. 2014 (DTIC)](https://apps.dtic.mil/sti/tr/pdf/ADA611869.pdf): first seven chapters readable
- [ANSUR II summary tables, NC State Ergonomics Center](https://www.ergocenter.ncsu.edu/wp-content/uploads/sites/18/2017/09/Anthropometric-Summary-Data-Tables.pdf) (summary)
- [ANSUR II data explorer](https://ergoassessment.cam/ansur-2-data-explorer/) (summary, medians)
- [ANSUR II 2009 pilot (DTIC)](https://apps.dtic.mil/sti/pdfs/ADA498172.pdf)
- [Metatarsal head positions, J Foot Ankle Res 2018, Table 2](https://jfootankleres.biomedcentral.com/articles/10.1186/s13047-018-0271-4/tables/2)
- [Lautzenheiser 2019, talus location from surface markers](https://anthropology.washington.edu/sites/anthropology/files/documents/research/american_j_phys_anthropol_-_2019_-_lautzenheiser_-_estimating_the_in_vivo_location_of_the_talus_from_external_surface.pdf)
- [Heel-to-ball length (PubMed 19767544)](https://pubmed.ncbi.nlm.nih.gov/19767544/)
- [Hip joint landmark regressions, HAS-Motion wiki](https://wiki.has-motion.com/Hip_Joint_Landmarks) (summary of Bell and Harrington)
- [Kirkwood et al. 1999, hip joint centre determination](https://ic.unicamp.br/~stolfi/EXPORT/projects/neuromat/00-DATA/2020-03-03-arthur-walks/Radiographic_and_non-invasive_determination_of_the.pdf)
- [Hara et al. 2016, hip joint centre from CT](https://salford-repository.worktribe.com/OutputFile/1493348)
- [Campbell et al. 2008, glenohumeral joint centre, ISBS](https://ojs.ub.uni-konstanz.de/cpa/article/view/2016/1882)
- [H-Anim body dimensions (ISO 19774)](https://web3d.org/files/specifications/19774/V1.0/HAnim/BodyDimensionsAndLOAs.html)

**Athletes and basketball**

- [Monson, Brasil & Hlusko 2018, NBA wingspan](https://core.ac.uk/download/232707358.pdf)
- [Cui et al. 2019, NBA draft combine by position](https://pmc.ncbi.nlm.nih.gov/articles/PMC6820507)
- [Lockie et al. 2020, 2018–19 combine](https://pmc.ncbi.nlm.nih.gov/articles/PMC7241640)
- [Polish professional and youth players](https://pmc.ncbi.nlm.nih.gov/articles/PMC5969204/)
- [Saco-Ledo et al. 2021, body proportions by stature in elite athletes](https://www.researchgate.net/publication/351161059_Body_proportions_according_to_stature_groups_in_elite_athletes)
- [Turkish university basketball players, Coll Antropol 2009](https://scispace.com/pdf/anthropometric-characteristics-of-young-turkish-male-3mhet9yb6f.pdf)
- [Schuna et al. 2014, segment mass scaling with height](https://pmc.ncbi.nlm.nih.gov/articles/PMC4638414)
- [Norton & Olds 2001, morphological evolution of athletes](https://www.researchgate.net/profile/Kevin-Norton-3/publication/11766594_Morphological_Evolution_of_Athletes_Over_the_20th_Century/links/0912f51143a64601d9000000/Morphological-Evolution-of-Athletes-Over-the-20th-Century.pdf)

**Joint range of motion**

- [Roaas & Andersson 1982, with AAOS 1965 and Boone & Azen 1979](https://actaorthop.org/actao/article/download/28654/33535/82106)
- [CDC normative joint range of motion study](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html)
- [Physiopedia, range of motion normative values](https://www.physio-pedia.com/Range_of_Motion_Normative_Values) (reference values)
- [Kim et al., hip and ankle range in Korean students](https://pmc.ncbi.nlm.nih.gov/articles/PMC4415844/)
- [Hogg 2018, hip rotation in NCAA athletes](https://pmc.ncbi.nlm.nih.gov/articles/PMC6089031)
- [Boone et al. upper-limb table](https://pmc.ncbi.nlm.nih.gov/articles/PMC1713230/table/T2)
- [Vairo 2012, shoulder range in cadets](https://bmcsportsscimedrehabil.biomedcentral.com/track/pdf/10.1186/1758-2555-4-33)
- [Zarate-Tejero 2023, cervical range by age](https://pmc.ncbi.nlm.nih.gov/articles/PMC9967952)
- [Ferrario 2002, 3D cervical range](https://read.qxmd.com/read/11853078/active-range-of-motion-of-the-head-and-cervical-spine-a-three-dimensional-investigation-in-healthy-young-adults)
- [Johnson 2012, thoracic rotation](https://pmc.ncbi.nlm.nih.gov/articles/PMC3418115)
- [Wilke 2017, thoracic segment range (cadaver)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5433776)
- [Hamstring length, passive knee extension test](https://pmc.ncbi.nlm.nih.gov/articles/PMC6158462/)
- [Muscle length cut-offs, BMC Sports Sci Med Rehabil 2021](https://bmcsportsscimedrehabil.biomedcentral.com/articles/10.1186/s13102-021-00242-y/tables/4)
- [Miyashiro 2019, sprint kinematics](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2019.00037/pdf)
- [Clark 2025, thigh angles in sprinting](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1535798/full)
- [Overhead deep squat kinematics, MDPI Applied Sciences 2023](https://www.mdpi.com/2076-3417/13/12/7285/html)
- [Kneeling kinematics](https://pmc.ncbi.nlm.nih.gov/articles/PMC3468826)
- [Kothurkar 2023, deep squat knee flexion on CT](https://pmc.ncbi.nlm.nih.gov/articles/PMC10151221/)

**Could not open:** ANSUR II raw data files (blocked here), Dumas, Chèze & Verriest 2007, Youdas 1992 values, McKay 2017 tables, White & Panjabi per-level values, Greene & Heckman 1994.

---

## Brief 7: How games and robots make procedural motion look natural

Source doc: https://claude.ai/artifact/K71TpUz5fEtGWydg3rqSz4

Dec 15, 2026 @CJ

### Summary

The biggest wins for a formula-driven skeleton are cheap and come from games, not from machine learning: lock the stance foot to the ground, drive the gait clock by distance travelled, put every target through a critically damped spring parameterised by half-life, smooth every move change with inertialization, and derive lean from the root's own acceleration.

Robot teams add one more idea that carries over well: decide where the next foot lands from the body's momentum (the Raibert rule or the capture point), so starts, stops and cuts look caused by physics rather than scripted. The modern robot look itself (Figure, Boston Dynamics, Unitree) comes from reinforcement learning that imitates human motion capture, which CJ's sandbox can't use directly but can copy in spirit: a phase clock with soft contact windows, and penalties on jerk and foot slip.

Each method below has a plain summary and links to the talk, paper or author's post. The last two sections say what carries over and in what order to try it.

### Game techniques

Games solve two problems: feet that slide or pop, and poses that snap when the character changes what it's doing. The methods below are listed from the most procedural (useful to CJ as is) to the most data-driven.

| Method | What it does | Fits a no-mocap procedural rig? | Where to read |
| --- | --- | --- | --- |
| Critically damped springs | Smooth any value toward a moving target with no overshoot, framerate-independent, tuned by one half-life in seconds | Yes, directly | [Holden, Spring-It-On](https://theorangeduck.com/page/spring-roll-call) |
| Spring-based movement model | Root velocity follows the stick through a critical spring; the same spring predicts the future path | Yes, directly | [Spring-It-On, Controllers](https://theorangeduck.com/page/spring-roll-call); [Fitting Code Driven Displacement Revisited](https://theorangeduck.com/page/fitting-code-driven-displacement-revisited) |
| Inertialization | On a move change, jump to the new pose at once and decay the old pose's offset and velocity to zero | Yes, directly | [Bollo, GDC 2018](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions) |
| Dead blending | Extrapolate the old motion forward and cross-fade it into the new one | Yes, directly | [Holden, Dead Blending](https://theorangeduck.com/page/dead-blending) |
| Inertial easing | A smoothstep-shaped ease re-fitted whenever the target moves; S-curve, reaches target in a fixed time | Yes, for blend weights | [Holden, Inertial Easing](https://theorangeduck.com/page/inertial-easing) |
| Foot locking with two-bone IK | Pin the toe in world space while it's in contact; release with inertialization when contact ends or it drifts too far | Yes, directly | [Holden, Inverse Kinematics and Foot Locking](https://theorangeduck.com/page/inverse-kinematics-foot-locking) |
| Distance matching | Advance the animation by distance moved, not by time, so feet match ground speed (especially in starts and stops) | Yes, as "phase from distance" | [Lyra animation guide](https://www.unrealengine.com/tech-blog/adapting-lyra-animation-to-your-ue5-game) |
| Stride, orientation and slope warping | Stretch stride length to match speed; turn legs toward travel while the chest keeps facing aim; tilt feet to the floor | Yes, the ideas | [Unreal pose warping](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine) |
| Procedural lean | Tilt the spine by atan(acceleration / g), including centripetal v² / r in turns, smoothed and scaled down | Yes, directly | [Vulkan tutorial, physics-driven lean](https://docs.vulkan.org/tutorial/latest/Advanced_glTF/Procedural_Animation_IK/06_physics_driven_lean.html) |
| Few-keyframe procedural animation | Pose from a handful of key poses plus springs, IK and gait-synced blending | Yes, the closest match to CJ's setup | [Rosen, GDC 2014](https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach) |
| Motion matching | Search a mocap database each few frames for the pose that best matches the current pose and desired future path | Only with mocap | [Clavet, GDC 2016](https://www.gdcvault.com/play/1022985/Motion-Matching-and-The-Road) |
| Learned motion matching | Replace motion matching's database with small networks | Only with mocap | [Ubisoft La Forge](https://www.ubisoft.com/en-us/studio/laforge/news/3NWqwcMU9lMfumgfPAEfka/learned-motion-matching) |
| Phase-functioned networks | A neural network whose weights are a function of the gait phase | Idea only | [Holden, Komura and Saito](https://history.siggraph.org/?p=102337) |
| Local motion phases | A separate phase per limb, driven by its own contacts, for asynchronous moves like basketball | Idea only, but very relevant | [Starke et al., SIGGRAPH 2020](https://history.siggraph.org/?p=78734) |

#### What each one is for

- **Critically damped springs:** The workhorse. Holden's article gives an exact, stable update and replaces stiffness and damping with a half-life, which is far easier to tune. It also covers velocity springs, timed springs and quaternion springs, and shows the same spring used for smoothing, filtering, controllers, inertialization and extrapolation.
- **Spring-based movement model:** The root's velocity chases the desired velocity through a critical spring. Holden fits the half-life from real starts and stops, including Usain Bolt's 100 m, which gives about 1.7 to 2.0 s. That is a ready-made way to tie Brief 2's acceleration numbers to one parameter.
- **Inertialization:** At a transition, the new move is used at once and the difference from the old pose (and its velocity) decays smoothly to zero. Bollo's talk gives the math for both vectors and quaternions. It avoids evaluating two moves at once, and it hides discontinuities without the mushy look of a cross-fade.
- **Dead blending:** A simpler alternative that only needs the old pose and velocity: extrapolate it, then cross-fade into the new move. Holden notes it can look less poppy at knees but can slide feet if the extrapolation runs too long.
- **Foot locking with IK:** Mark contact from toe speed and height, freeze the contact point in world space, and solve two-bone IK to it. When contact ends or the gap gets too big, unlock and inertialize the target. Holden's version derives the heel from the toe, clamps reach softly to stop hyperextension, and uses a knee side vector instead of a pole target.
- **Distance matching and stride warping:** Both attack foot sliding at the source. Distance matching advances the clip by distance moved, so the gait clock can't drift from root speed. Stride warping stretches the step to match speed. Epic's Lyra guide suggests keeping play-rate and stride-warp changes within about 15 to 20%; beyond that, a different gait looks better than a stretched one.
- **Orientation warping:** Turn the legs toward the direction of travel while the upper body keeps facing its target, splitting the twist over the spine. For a basketball figure, this is how to run one way while facing another.
- **Procedural lean:** Lean equals atan(horizontal acceleration / g), pointing into the acceleration, with v² / r added in turns. The Vulkan tutorial suggests scaling the physical lean by 0.3 to 0.7, smoothing it, and spreading it across several spine joints.
- **Motion matching and its learned versions:** The industry standard for natural locomotion today, but they need hours of motion capture. They matter to CJ mostly as a source of ideas: the desired future path, and features matched on pose and velocity.
- **Phase-based networks:** The lesson for a procedural rig is the phase variable. Starke's local motion phases give each limb its own clock, set by its own contacts, which suits crossovers, spins and one-foot plants where the limbs don't share one cycle.

### Robotics

Humanoid teams have mostly moved from hand-built controllers to reinforcement learning (RL) in simulation, and the human look now comes from rewarding the robot for tracking human motion capture or an animator's reference. The older model-based tools still explain why the motion is believable: where the foot lands is chosen from the body's momentum.

| Team or method | How the natural look is produced | Where to read |
| --- | --- | --- |
| Figure (Figure 02) | RL in simulation, rewarded for mimicking human walking reference trajectories; heel strike, toe-off and arm swing come from that reference, plus rewards for speed tracking, low power and robustness; randomized physics; kHz torque control on the robot (March 2025) | [Figure, Natural Humanoid Walk Using RL](https://figure.ai/news/reinforcement-learning-walking) |
| Boston Dynamics (Atlas) | RL policies, with the RAI Institute, that use human motion capture and animation as references for walking, running and crawling; for tasks, the policy is rewarded for staying as close to a reference animation as possible | [Walk, run, crawl, RL fun](https://bostondynamics.com/video/walk-run-crawl-rl-fun/); [Training a humanoid robot for hard work](https://bostondynamics.com/blog/training-a-humanoid-robot-for-hard-work/) |
| Agility Robotics (Digit) | A small whole-body control network trained in simulation that takes hand and torso targets; Agility says it aims for precise, stable work rather than human-like style (August 2025) | [Training a whole-body control foundation model](https://www.agilityrobotics.com/content/training-a-whole-body-control-foundation-model) |
| Oregon State and Agility (Cassie) | No reference motion at all: rewards built from periodic contact windows on a gait clock, which give walking, running, hopping and skipping from a few parameters | [Siekmann et al., Periodic Reward Composition](https://arxiv.org/abs/2011.01387) |
| Unitree G1 (CMU, NVIDIA: ASAP) | Human motion retargeted to the robot, tracked by an RL policy, then corrected for real-world physics | [He et al., ASAP, RSS 2025](https://arxiv.org/abs/2502.01143) |
| Disney Research (bipedal character) | Artists author reference gaits at several speeds; a procedural gait generator blends them by commanded speed and turn rate, with step frequency an output of the generator; RL imitates the result. Walking runs on a cycling phase, one-off moves on a phase that runs 0 to 1 | [Grandia et al.](https://arxiv.org/html/2501.05204v1) |
| AMP (Berkeley) | A learned "style critic" trained on motion clips rewards motion that looks like the data, so the character picks and blends styles without a clip schedule | [Peng et al., SIGGRAPH 2021](https://xbpeng.github.io/projects/AMP/) |
| Legged Gym (ETH Zurich) | Reward terms for smoothness: penalties on joint acceleration, torque and action rate, a penalty on vertical body bounce, and a reward on foot air time that the authors say makes the gait look better | [Rudin et al., CoRL 2021](https://ar5iv.labs.arxiv.org/html/2109.11978) |
| Capture point | The point where a stepping robot must place its foot to come to a stop, given its center-of-mass position and speed; used for push recovery and step planning | [Pratt et al., Humanoids 2006](https://cs.utexas.edu/~shivaram/readings/b2hd-PrattCDG2006.html) |

Two patterns stand out. Disney's split into perpetual, periodic and episodic motions is almost exactly CJ's split into idle, gait and one-off moves (jump, spin, backflip). And the Cassie work shows that a gait clock with soft contact windows, not a reference clip, is enough to define a whole family of gaits.

### What carries over from robotics

A robot must obey physics, so its motion stays believable; an animated skeleton can cheat, which is why it often looks floaty. These robot ideas restore the physics cues without simulating anything.

- **Momentum decides foot placement:** Place the next foot from the body's velocity, not from the gait clock alone. Raibert's hopping-robot rule puts the foot ahead of the hip by about half the stance time times speed, plus a correction proportional to the speed error (from Raibert's 1986 book *Legged Robots That Balance*; not opened for this doc). The capture point gives the spot where one step would bring the body to rest. Use the first for steady running and cuts, the second for stops and braking steps.
- **Gait clock with soft contact windows:** Siekmann's Cassie rewards describe each foot as "should be on the ground" or "should be in the air" over phase windows with smooth edges. In a procedural rig, the same windows can blend stance and swing weights, so the duty factor from Brief 1 becomes one parameter that shifts the window edges.
- **Periodic, perpetual and episodic motions:** Disney runs walking on a cycling phase, idle on continuous input, and one-off moves on a phase that runs once from 0 to 1. Each one-off move in CJ's sandbox (jump, spin, juke, backflip) can be a 0-to-1 phase with its own curves, entered and left through inertialization.
- **Generator outputs the step rate:** In Disney's gait tool, step frequency is an output of the generator, not a fixed input. Tie cadence to speed and leg length (Brief 1), and let phase advance by distance travelled divided by stride length, so the feet can't slide.
- **Smoothness penalties become limits:** Robot rewards punish joint acceleration, torque, action rate and body bounce. In a rig, the same goal is met by limiting joint velocity and acceleration after the springs, and by capping how fast any target may change.
- **Foot air time and no foot slip:** Robots are rewarded for clean, decisive steps and penalised for feet moving while loaded. Foot locking enforces the second; a minimum swing time stops tiny shuffling steps.
- **Reference plus correction:** Figure, Boston Dynamics and Disney all track a reference and let physics correct it. CJ's formulas are the reference; springs, IK and foot locking are the correction layer.
- **Show functions as a separate layer:** Disney drives eyes and antennas open-loop on top of the body. Breathing, head look-at and small idle motions can sit in the same kind of additive layer, kept out of the locomotion math.

### Recommended order for the sandbox

Start with what removes the most obvious faults (sliding feet and snapping poses), then add physics cues, then the athletic moves. Each step builds on the sandbox's existing gait clock, two-bone IK and joint springs.

1. **Lock the feet and drive phase by distance:** Advance the gait phase by distance moved divided by stride length, pin each stance foot in world space, and release it with a short inertialized blend. This alone removes most foot sliding. Source: Holden's foot locking article, Lyra's distance matching.
2. **Switch every joint spring to a critically damped spring tuned by half-life:** Use Holden's exact update, so behaviour doesn't change with frame rate, and add caps on joint velocity and acceleration after the spring, in the spirit of the robots' smoothness penalties.
3. **Put the root on a velocity spring and derive lean from it:** Root velocity chases the requested velocity through one critical spring, fitted to Brief 2's starts and stops. Trunk lean follows atan(acceleration / g) plus the turn term v² / r, scaled down and smoothed. Lean then comes for free in starts, stops and curves.
4. **Inertialize every move change:** When the figure goes from run to jump, land to run, or into a spin, switch to the new pose at once and decay the difference. Treat each one-off move as a phase that runs from 0 to 1, as Disney does. Try dead blending if a move has no clean target pose.
5. **Choose foot placement from momentum:** Use a Raibert-style rule for running steps and the capture point for braking steps and stops, so the number and length of stopping steps follow from speed instead of a script. Cuts become a plant foot placed outside the body's path.
6. **Split facing from travel:** Add orientation warping, legs toward travel and chest toward the target, for the defensive slide, backpedal and running while looking at the ball.
7. **Give limbs their own phases for basketball moves:** For spins, jukes and crossovers, give each leg (and later the dribbling arm) its own phase set by its own contacts, following Starke's local motion phases.
8. **Later, for ZBall:** If the game needs real physics, have a simulated body track the procedural pose as a reference, the way Figure and Boston Dynamics track mocap. Motion matching only makes sense if mocap data is added.

Open question: the Raibert rule above is described from memory, so its constant should be checked against the book or tuned by eye before relying on it.

### Sources

All pages below were opened on 15 December 2026. Dates are the authors' own where given.

**Games**

- [Spring-It-On: The Game Developer's Spring-Roll-Call](https://theorangeduck.com/page/spring-roll-call), Daniel Holden
- [Fitting Code Driven Displacement Revisited](https://theorangeduck.com/page/fitting-code-driven-displacement-revisited), Daniel Holden, February 2026
- [Inverse Kinematics and Foot Locking](https://theorangeduck.com/page/inverse-kinematics-foot-locking), Daniel Holden, July 2026
- [Dead Blending](https://theorangeduck.com/page/dead-blending), Daniel Holden, February 2023
- [Inertial Easing](https://theorangeduck.com/page/inertial-easing), Daniel Holden, March 2026
- [Inertialization: High-Performance Animation Transitions in Gears of War](https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions), David Bollo, GDC 2018
- [Animation Bootcamp: An Indie Approach to Procedural Animation](https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach), David Rosen, GDC 2014
- [Motion Matching and The Road to Next-Gen Animation](https://www.gdcvault.com/play/1022985/Motion-Matching-and-The-Road), Simon Clavet, GDC 2016
- [Learned Motion Matching](https://www.ubisoft.com/en-us/studio/laforge/news/3NWqwcMU9lMfumgfPAEfka/learned-motion-matching), Ubisoft La Forge, July 2020
- [Phase-Functioned Neural Networks for Character Control](https://history.siggraph.org/?p=102337), Holden, Komura and Saito
- [Local Motion Phases for Learning Multi-Contact Character Movements](https://history.siggraph.org/?p=78734), Starke, Zhao, Komura and Zaman
- [Pose Warping in Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine), Epic Games
- [Adapting Lyra Animation to Your UE5 Game](https://www.unrealengine.com/tech-blog/adapting-lyra-animation-to-your-ue5-game), Epic Games
- [Physics-Driven Procedural Lean](https://docs.vulkan.org/tutorial/latest/Advanced_glTF/Procedural_Animation_IK/06_physics_driven_lean.html), Vulkan tutorial

**Robotics**

- [Natural Humanoid Walk Using Reinforcement Learning](https://figure.ai/news/reinforcement-learning-walking), Figure, March 2025
- [Walk, Run, Crawl, RL Fun](https://bostondynamics.com/video/walk-run-crawl-rl-fun/), Boston Dynamics with the RAI Institute
- [Training a Humanoid Robot for Hard Work](https://bostondynamics.com/blog/training-a-humanoid-robot-for-hard-work/), Boston Dynamics
- [Training a Whole-Body Control Foundation Model](https://www.agilityrobotics.com/content/training-a-whole-body-control-foundation-model), Agility Robotics, August 2025
- [Sim-to-Real Learning of All Common Bipedal Gaits via Periodic Reward Composition](https://arxiv.org/abs/2011.01387), Siekmann, Godse, Fern and Hurst
- [ASAP: Aligning Simulation and Real-World Physics](https://arxiv.org/abs/2502.01143), He et al., RSS 2025
- [Design and Control of a Bipedal Robotic Character](https://arxiv.org/html/2501.05204v1), Grandia et al., Disney Research
- [AMP: Adversarial Motion Priors for Stylized Physics-Based Character Control](https://xbpeng.github.io/projects/AMP/), Peng et al., SIGGRAPH 2021
- [Learning to Walk in Minutes Using Massively Parallel Deep RL](https://ar5iv.labs.arxiv.org/html/2109.11978), Rudin et al., CoRL 2021
- [Capture Point: A Step toward Humanoid Push Recovery](https://cs.utexas.edu/~shivaram/readings/b2hd-PrattCDG2006.html), Pratt et al., Humanoids 2006

---
