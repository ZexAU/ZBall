# 11 data: Trial A, all recordings in one pool

For CJ, in five lines:
1. The page is made: a man who stands, starts, jogs, stops, turns, cuts and answers a stick thrown side to side, from 177 s of recordings (353 s with the mirror).
2. Over 210 s of scripted stick, 43% of the pictures are the recording alone, 44% are partly a blend, 49% are partly corrected by formula (the last two overlap). Nothing is sped up or slowed.
3. The first thing moves after 0.03 to 0.22 s. From standing he is at 1.5 m/s after 0.18 to 0.33 s, and at 4 m/s after 0.55 to 0.87 s.
4. Side to side every 0.3 s he gets about 0.2 to 0.3 m a throw; every 1 s about 1.4 m. His feet are 0.91 to 1.10 m apart at most; the real player's feints 1.08 to 1.27 m.
5. The poorest fits are in side to side, the turn-round, and starting backwards. Measured by script and looked at in strips; nobody has steered it with a pad.

## What was studied and built

- Code read: branch `motion-oneshot` at 2e70826. Nothing changed there. Results 08 was read as the brief allows.
- All files are in `work/11-researcher/`: `build-data.js` (makes the pool), `man.js` (the man), `page.html` + `build-page.js` (make `trial-a.html`), `run.js` (the scripted stick), `measure.js` (these numbers), `fuzz.js`, `browser.js`, `film.js` + `look.js` + `strips.py` (strips).
- Page: https://claude.ai/artifact/CxsxhfoKRSU752CUCLBMHn (private). Same file as `trial-a.html`, 2.34 MB. three.js 0.170.0 comes from jsdelivr.
- Recordings: 176 CMU files in .bvh form, from the GitHub copy Shriinivas/cmubvh. That is more than `fetch-real.sh` lists.
- Pool: 89 pieces, 176.7 s, mirrored 353.3 s, 21,200 moments at 60 a second. By person: 102 60.0 s, 16 57.8, 127 35.6, 143 14.3, 104 5.4, 09 3.5.
- Left out by hand: 102_29 (pivot with shots), 102_09, the pump-fake parts of 102_18 to 21, 127_19 (stop with a flung arm), 127_21 to 38 (dives, jumps, ducks), most of 143 (walks, chores).

How it goes: about 8 times a second, and at once when the stick changes, every moment in the pool gets a cost. The cost compares feet, hips, hands and their speeds with the man now, and the recording's path 0.15, 0.3, 0.5 and 0.8 s ahead with the path the stick asks for. The cheapest moment plays next, at its own speed. The difference in pose fades out over a short time. The body goes where the recording goes; code may turn it by at most 2.6 rad/s. A planted foot is held in place by bending the leg. While the stick changes quickly, low and wide moments cost less. The weights are at the top of `man.js`, set by hand from strips and numbers.

## How to repeat

`node build-data.js GAME RAW pool.js`, then `node measure.js GAME RAW > numbers.txt` (about 10 s), `node fuzz.js GAME RAW > fuzz.txt`, `node build-page.js`. The stick is scripted at 120 a second and takes 0.1 s to go over. W is forward, D right. "0.6", "2.4" and so on at the start of a line are the second at which the stick moves.

## 1. How the picture is made

| Share of pictures, 210 s | |
|---|---|
| recording alone, at its own speed | 42.9% |
| partly a blend of two (joints on average more than 3 cm off the recording) | 44.3% |
| partly by formula (an ankle held more than 5 cm off, body turned faster than 0.8 rad/s, or hips lowered more than 3 cm) | 49.3% |
| sped up or slowed | 0%, by construction |

Blend and formula overlap, so the rows add to more than 100. The limits are my choice; tighter limits give a smaller first row. Changes of piece: 2.73 a second. Per case, `rec%`, `blend%` and `ours%` stand in the tables below. In side to side the recording alone is 11 to 24%.

## 2. Beside the real player

His own recordings, measured with the same code:

```
REAL, his own recordings (feints 102_13 14 16 17, slide 102_28, starts 102_30 32)
102_13 hips low 0.79 mid 0.86 feet apart most 1.13 step mid 1.34 most 1.53 time 0.32 | toe moves while down cm mid/p90 2.0 3.3 worst jump m/s 5.6 legs touch% 0.0 crossed% 12.0
102_14 hips low 0.76 mid 0.89 feet apart most 1.08 step mid 1.38 most 1.51 time 0.31 | toe moves while down cm mid/p90 1.0 4.5 worst jump m/s 5.1 legs touch% 0.0 crossed% 3.6
102_16 hips low 0.74 mid 0.85 feet apart most 1.22 step mid 1.44 most 1.61 time 0.30 | toe moves while down cm mid/p90 2.3 5.5 worst jump m/s 5.4 legs touch% 0.0 crossed% 5.2
102_17 hips low 0.73 mid 0.79 feet apart most 1.27 step mid 1.33 most 1.41 time 0.29 | toe moves while down cm mid/p90 4.3 6.3 worst jump m/s 5.1 legs touch% 0.0 crossed% 7.5
102_28 hips low 0.63 mid 0.80 feet apart most 1.14 step mid 0.98 most 1.32 time 0.22 | toe moves while down cm mid/p90 4.5 8.4 worst jump m/s 9.6 legs touch% 0.0 crossed% 0.0
102_30 hips low 0.79 mid 0.85 feet apart most 1.18 step mid 1.20 most 1.56 time 0.30 | toe moves while down cm mid/p90 2.0 2.3 worst jump m/s 14.7 legs touch% 0.0 crossed% 0.0
102_32 hips low 0.76 mid 0.88 feet apart most 1.12 step mid 1.17 most 1.51 time 0.29 | toe moves while down cm mid/p90 2.3 4.0 worst jump m/s 4.9 legs touch% 0.0 crossed% 3.6
```

Ours is in the tables of 3 ("hips low", "feet most", "step", "time"). The real clips are whole clips, ours is the time of the stick going side to side, so the middle values do not cover the same kind of stretch. At 0.3 s from standing and from a jog the step time reads 0.03 s: the feet land almost together there, so "step time" says little.

## 3. Side to side, starts, stops, turns

"Gets" is the width his body covers in one throw (middle value). "Steps a flip" counts feet put down in one throw. "Then held" counts from the last change of the stick.

```
SIDE TO SIDE
stand 0.3 gets 0.19 m a flip, top 1.5 m/s, push p90 9.9 steps a flip 1.2 | hips low 0.71 mid 0.75 feet most 0.91 step 0.85 most 1.07 time 0.03 | then held: 1.5 at 0.46 4 at 0.99 | rec% 11 blend% 74 ours% 80 crossed% 0 changes/s 6.7
stand 0.45 gets 0.92 m a flip, top 3.7 m/s, push p90 10.2 steps a flip 1.3 | hips low 0.63 mid 0.81 feet most 0.93 step 0.90 most 1.39 time 0.38 | then held: 1.5 at 0.67 4 at 1.18 | rec% 15 blend% 75 ours% 75 crossed% 0 changes/s 6.2
stand 0.6 gets 1.09 m a flip, top 3.7 m/s, push p90 10.1 steps a flip 1.9 | hips low 0.71 mid 0.79 feet most 0.91 step 0.97 most 1.37 time 0.17 | then held: 1.5 at 0.53 4 at 1.05 | rec% 19 blend% 57 ours% 74 crossed% 1 changes/s 4.5
stand 0.8 gets 1.00 m a flip, top 3.4 m/s, push p90 9.5 steps a flip 2.4 | hips low 0.71 mid 0.82 feet most 1.01 step 0.97 most 1.54 time 0.35 | then held: 1.5 at 0.75 4 at 1.30 | rec% 14 blend% 61 ours% 83 crossed% 3 changes/s 3.8
stand 1 gets 1.37 m a flip, top 4.0 m/s, push p90 10.1 steps a flip 3.0 | hips low 0.68 mid 0.86 feet most 1.03 step 0.74 most 1.56 time 0.32 | then held: 1.5 at 0.60 4 at 1.08 | rec% 24 blend% 58 ours% 67 crossed% 0 changes/s 3.5
jog   0.3 gets 0.27 m a flip, top 1.9 m/s, push p90 10.4 steps a flip 0.8 | hips low 0.73 mid 0.83 feet most 0.99 step 0.80 most 0.81 time 0.03 | then held: 1.5 at 0.46 4 at 0.94 | rec% 14 blend% 72 ours% 81 crossed% 0 changes/s 7.2
jog   0.45 gets 0.53 m a flip, top 2.4 m/s, push p90 9.0 steps a flip 1.9 | hips low 0.68 mid 0.81 feet most 0.99 step 1.02 most 1.26 time 0.21 | then held: 1.5 at 0.66 4 at 1.14 | rec% 21 blend% 66 ours% 72 crossed% 0 changes/s 5.4
jog   0.6 gets 0.58 m a flip, top 2.6 m/s, push p90 9.7 steps a flip 2.1 | hips low 0.63 mid 0.82 feet most 0.99 step 0.96 most 1.86 time 0.23 | then held: 1.5 at 0.37 4 at 0.76 | rec% 16 blend% 60 ours% 76 crossed% 3 changes/s 4.5
jog   0.8 gets 1.66 m a flip, top 4.0 m/s, push p90 10.2 steps a flip 2.8 | hips low 0.68 mid 0.85 feet most 1.10 step 1.03 most 1.71 time 0.28 | then held: 1.5 at 0.74 4 at 1.25 | rec% 23 blend% 58 ours% 66 crossed% 2 changes/s 3.8
jog   1 gets 1.36 m a flip, top 4.1 m/s, push p90 9.9 steps a flip 3.5 | hips low 0.75 mid 0.88 feet most 1.05 step 1.05 most 1.38 time 0.27 | then held: 1.5 at 0.71 4 at 1.26 | rec% 22 blend% 62 ours% 67 crossed% 1 changes/s 3.5
```

```
HELD FROM EACH MOMENT: D and A in turn every 0.45, then held, the last change 0.1 to 0.45 after the one before
0.1 1.5 at 0.38 4 at 1.15 first 0.02
0.15 1.5 at 0.37 4 at 1.13 first 0.02
0.2 1.5 at 0.43 4 at 0.94 first 0.02
0.25 1.5 at 0.52 4 at 1.03 first 0.02
0.3 1.5 at 0.58 4 at 1.14 first 0.03
0.35 1.5 at 0.65 4 at 1.15 first 0.03
0.4 1.5 at 0.67 4 at 1.19 first 0.03
0.45 1.5 at 0.76 4 at 1.28 first 0.02
```

```
STARTS from standing. first = first thing that moves (3 cm), then 1.5 m/s and 4 m/s that way
W   0.6 first 0.03 1.5 m/s 0.22 4 m/s 0.71 rec% 74 blend% 23 ours% 17 slide 0
W   0.8 first 0.06 1.5 m/s 0.26 4 m/s 0.74 rec% 75 blend% 22 ours% 22 slide 1
W   1.1 first 0.06 1.5 m/s 0.27 4 m/s 0.76 rec% 68 blend% 28 ours% 23 slide 3
WD  0.6 first 0.03 1.5 m/s 0.23 4 m/s 0.69 rec% 69 blend% 21 ours% 23 slide 0
WD  0.8 first 0.06 1.5 m/s 0.30 4 m/s 0.87 rec% 69 blend% 23 ours% 25 slide 1
WD  1.1 first 0.07 1.5 m/s 0.29 4 m/s 0.63 rec% 72 blend% 24 ours% 22 slide 1
D   0.6 first 0.03 1.5 m/s 0.18 4 m/s 0.68 rec% 57 blend% 25 ours% 39 slide 0
D   0.8 first 0.06 1.5 m/s 0.25 4 m/s 0.77 rec% 53 blend% 29 ours% 45 slide 0
D   1.1 first 0.06 1.5 m/s 0.32 4 m/s 0.63 rec% 50 blend% 40 ours% 42 slide 1
SD  0.6 first 0.02 1.5 m/s 0.18 4 m/s 0.77 rec% 61 blend% 23 ours% 36 slide 3
SD  0.8 first 0.06 1.5 m/s 0.33 4 m/s 0.69 rec% 55 blend% 35 ours% 37 slide 2
SD  1.1 first 0.05 1.5 m/s 0.21 4 m/s 0.80 rec% 65 blend% 27 ours% 32 slide 0
S   0.6 first 0.02 1.5 m/s 0.22 4 m/s 0.74 rec% 63 blend% 31 ours% 28 slide 2
S   0.8 first 0.05 1.5 m/s 0.25 4 m/s 0.75 rec% 63 blend% 31 ours% 29 slide 2
S   1.1 first 0.05 1.5 m/s 0.24 4 m/s 0.75 rec% 63 blend% 31 ours% 29 slide 2
SA  0.6 first 0.02 1.5 m/s 0.29 4 m/s 0.63 rec% 60 blend% 33 ours% 33 slide 1
SA  0.8 first 0.05 1.5 m/s 0.31 4 m/s 0.62 rec% 60 blend% 34 ours% 34 slide 0
SA  1.1 first 0.05 1.5 m/s 0.32 4 m/s 0.71 rec% 49 blend% 39 ours% 44 slide 1
A   0.6 first 0.03 1.5 m/s 0.22 4 m/s 0.55 rec% 62 blend% 32 ours% 33 slide 0
A   0.8 first 0.07 1.5 m/s 0.26 4 m/s 0.58 rec% 53 blend% 38 ours% 37 slide 0
A   1.1 first 0.07 1.5 m/s 0.26 4 m/s 0.58 rec% 53 blend% 37 ours% 37 slide 0
WA  0.6 first 0.03 1.5 m/s 0.22 4 m/s 0.72 rec% 69 blend% 23 ours% 22 slide 0
WA  0.8 first 0.06 1.5 m/s 0.18 4 m/s 0.75 rec% 71 blend% 28 ours% 22 slide 2
WA  1.1 first 0.06 1.5 m/s 0.19 4 m/s 0.74 rec% 65 blend% 30 ours% 29 slide 2
```

Real clips, from 0.3 m/s: 1.5 m/s after 0.32 to 0.46 s (one 0.99), 4 m/s after 0.94 to 1.63 s. The two are not timed from the same event: ours from the stick, his from the first slow movement.

```
LET GO from a jog
2.4 first 0.07 stands after 1.05 way 2.12 m rec% 48 slide 0
2.5 first 0.06 stands after 0.97 way 1.96 m rec% 12 slide 0
2.6 first 0.06 stands after 1.33 way 2.37 m rec% 45 slide 0
2.7 first 0.06 stands after 1.13 way 2.30 m rec% 51 slide 0
2.8 first 0.06 stands after 1.03 way 2.13 m rec% 49 slide 0
```

```
W THEN S, W THEN D
S 2.4 first 0.03 1.5 m/s 0.95 4 m/s 1.33 overrun 1.50 m hips low 0.87 feet 0.89 rec% 36 blend% 49 ours% 57 slide 0 to 143_02 127_18m 143_42 102_11m 102_30 16_46
S 2.5 first 0.04 1.5 m/s 0.95 4 m/s 1.29 overrun 1.47 m hips low 0.87 feet 0.90 rec% 36 blend% 48 ours% 54 slide 0 to 127_16m 127_18m 143_42 102_11m 102_18 16_46 16_45
S 2.6 first 0.04 1.5 m/s 1.02 4 m/s 1.47 overrun 1.47 m hips low 0.68 feet 0.99 rec% 34 blend% 57 ours% 63 slide 0 to 102_04 143_42m 127_18m 102_20 102_26m 102_11 127_06
S 2.7 first 0.03 1.5 m/s 1.01 4 m/s 1.52 overrun 1.63 m hips low 0.78 feet 0.86 rec% 36 blend% 38 ours% 63 slide 0 to 143_02m 143_42m 143_42m 102_19m 16_46m
S 2.8 first 0.03 1.5 m/s 0.93 4 m/s 1.50 overrun 1.16 m hips low 0.72 feet 0.98 rec% 37 blend% 53 ours% 53 slide 1 to 143_02m 127_17m 143_42m 102_27 102_12 16_46m 16_45m
D 2.4 first 0.03 1.5 m/s 0.38 4 m/s 1.02 overrun 1.98 m hips low 0.77 feet 1.14 rec% 47 blend% 40 ours% 41 slide 1 to 102_31 102_33 127_07 127_07m 16_46m
D 2.5 first 0.03 1.5 m/s 0.39 4 m/s 0.74 overrun 1.93 m hips low 0.79 feet 1.13 rec% 65 blend% 30 ours% 27 slide 0 to 127_11m 102_32m 16_45m 16_45m
D 2.6 first 0.02 1.5 m/s 0.19 4 m/s 0.75 overrun 1.99 m hips low 0.81 feet 1.05 rec% 63 blend% 27 ours% 22 slide 0 to 127_16 102_18m 16_46m 16_45m
D 2.7 first 0.02 1.5 m/s 0.17 4 m/s 0.59 overrun 2.36 m hips low 0.79 feet 1.16 rec% 62 blend% 34 ours% 33 slide 0 to 102_02m 102_04 102_32m 16_45m 16_45m 16_46m
D 2.8 first 0.03 1.5 m/s 0.24 4 m/s 0.70 overrun 2.08 m hips low 0.77 feet 1.12 rec% 62 blend% 36 ours% 31 slide 1 to 102_04 102_32m 102_18m 16_46m 16_46m 16_46m
A 2.4 first 0.03 1.5 m/s 0.17 4 m/s 0.68 overrun 2.21 m hips low 0.80 feet 1.18 rec% 55 blend% 35 ours% 42 slide 0 to 102_04m 102_02 102_19m 16_45m 16_45m
A 2.5 first 0.03 1.5 m/s 0.29 4 m/s 0.69 overrun 1.87 m hips low 0.78 feet 1.13 rec% 63 blend% 35 ours% 35 slide 0 to 102_02 102_04m 102_32 16_45 16_45 16_45
A 2.6 first 0.02 1.5 m/s 0.21 4 m/s 0.63 overrun 1.52 m hips low 0.80 feet 1.13 rec% 66 blend% 31 ours% 25 slide 0 to 102_04m 102_32 16_45 16_45 16_45
A 2.7 first 0.02 1.5 m/s 0.18 4 m/s 0.52 overrun 1.53 m hips low 0.84 feet 1.13 rec% 66 blend% 32 ours% 33 slide 1 to 102_04m 102_32 16_45 16_45 16_45
A 2.8 first 0.03 1.5 m/s 0.36 4 m/s 1.01 overrun 1.85 m hips low 0.76 feet 1.14 rec% 49 blend% 42 ours% 41 slide 0 to 102_31m 102_33m 127_08m 127_07m 16_45m 16_45m
SD 2.4 first 0.03 1.5 m/s 0.62 4 m/s 1.02 overrun 1.46 m hips low 0.76 feet 0.99 rec% 47 blend% 30 ours% 51 slide 1 to 143_02 16_41m 102_14m 16_45 16_45
SD 2.5 first 0.04 1.5 m/s 0.63 4 m/s 1.16 overrun 1.49 m hips low 0.78 feet 0.87 rec% 44 blend% 42 ours% 45 slide 1 to 127_16m 16_41m 102_03m 102_30m 16_45 16_46
SD 2.6 first 0.04 1.5 m/s 0.61 4 m/s 1.14 overrun 1.26 m hips low 0.78 feet 0.99 rec% 46 blend% 43 ours% 44 slide 0 to 102_04 16_41m 102_03m 102_30m 16_46 16_46
SD 2.7 first 0.03 1.5 m/s 0.60 4 m/s 1.18 overrun 1.39 m hips low 0.76 feet 0.99 rec% 63 blend% 29 ours% 34 slide 0 to 143_02m 16_43 102_14m 16_45m
SD 2.8 first 0.03 1.5 m/s 0.64 4 m/s 1.28 overrun 1.40 m hips low 0.81 feet 0.87 rec% 52 blend% 39 ours% 37 slide 1 to 143_02m 16_43 102_31 127_07 16_45 16_45
```

```
LET GO, THEN OFF AGAIN
D 0.1 first 0.04 1.5 at 0.32 4 at 0.63 rec% 59 slide 0
D 0.2 first 0.04 1.5 at 0.28 4 at 0.91 rec% 62 slide 1
D 0.3 first 0.04 1.5 at 0.24 4 at 0.65 rec% 49 slide 1
D 0.4 first 0.05 1.5 at 0.20 4 at 0.84 rec% 66 slide 1
D 0.5 first 0.03 1.5 at 0.37 4 at 0.77 rec% 56 slide 1
S 0.1 first 0.22 1.5 at 1.05 4 at 1.51 rec% 33 slide 0
S 0.2 first 0.10 1.5 at 0.81 4 at 1.28 rec% 35 slide 0
S 0.3 first 0.06 1.5 at 0.64 4 at 1.18 rec% 45 slide 1
S 0.4 first 0.06 1.5 at 0.60 4 at 1.10 rec% 42 slide 1
S 0.5 first 0.04 1.5 at 0.54 4 at 1.09 rec% 46 slide 1

ALL 210s recorded only % 42.9 some blend % 44.3 some of ours % 49.3 | changes a second 2.73 pose cost mid/p90/most 2.73 7.15 12.20 | first mid/p90/most 0.03 0.06 0.22 | toe slide cm mid/p90/p98/most 0.0 0.4 2.2 6.4 | jump% 4.52 worst 13.6 legs touch% 0.2 crossed% 1.9
MEANS start 1.5 0.25 4 0.70 stop 1.10 2.18 m turn 1.5 0.53 4 1.01 back 0.97 1.42 side 0.19 0.92 1.09 1.00 1.37 0.27 0.53 0.58 1.66 1.36
```

What the strips show (`strip-side.png`, `strip-turn.png`, `strip-start.png`; real above, ours under, side and front):
- Every 0.3 s: he stays low and wide and shifts from foot to foot, mostly from 102_28, 102_20 and 102_23.
- Every 0.6 s: he pushes off and leaves in a run, brakes, passes through a more upright moment (143_42, 127_18), then leaves the other way. The real feints (102_16, 102_17) stay lower through the middle.
- W then S: he brakes upright for about 0.4 s, drops low, spins through 102_11, and runs out.
- W then D: two shorter braking steps (127_16), then a low push (102_18).
- Starts forward and right look like the real starts. Start backwards spins at once through 102_15.

## 4. First movement, sliding, jumping, crossing

| | |
|---|---|
| stick to first joint 3 cm away from where it would have been | middle 0.03 s, 90% within 0.06, most 0.22 |
| toe of a planted foot moves | middle 0.0 cm, 90% within 0.4, 98% within 2.2, most 6.4 |
| the same in his real clips | middle 1.0 to 4.5 cm, 90% within 2.3 to 8.4 |
| pictures where a joint's speed changes by more than 2.5 m/s in 1/120 s | 4.5% |
| worst such change | 13.6 m/s (right toe, side to side every 0.8 s); real clips 4.9 to 14.7 |
| legs touch or go through each other | 0.2% |
| feet across each other by more than 10 cm | 1.9%; real clips 0 to 12% |

Ten minutes of random stick (`fuzz.txt`): no broken pictures. Fastest 5.3 m/s. Push: middle 5.0, 90% under 9.7, 99% under 13.7 m/s². A foot under the floor in 0.32% of foot pictures. A low foot that is dragged in 13.6%; real clips 2 to 33%. Person 102 plays 67% of the time. 53 recordings are used, 35 never.

## 5. Where the recordings run out

The body cost says how far the new moment is from the man now. A jog into the same jog costs 0.1 to 0.6. Over 6 I call poor; that line is my choice. Columns: changes, how many over 6, middle, most.

```
CHANGES BY KIND OF STICK: how many, over 6, body cost mid and most
side             125 27 3.9 12.2
side jog         127 34 3.8 10.8
start S          12 3 1.6 10.7
let go, then S   27 8 3.6 9.9
start SD         12 3 2.1 9.6
held             47 3 2.7 8.8
W>S              33 8 4.4 8.2
start SA         12 3 1.0 7.6
start A          14 2 2.4 7.0
stop             16 0 0.6 5.9
start D          12 0 2.8 5.7
let go, then D   22 0 1.0 5.2
W>SD             27 0 2.0 5.2
start WD         10 0 0.9 5.1
W>D              25 0 0.8 5.1
W>A              27 0 0.8 4.1
start W          12 0 0.3 3.3
start WA         12 0 0.7 3.3
```

The 25 poorest, with the piece it left, the piece it took (the nearest there was, given the path asked for) and the moment in each. "m" means mirrored.

```
WORST FITS
side 0.8 at 3.63 102_12 0.79 > 102_23m 1.63 body 12.20 way 5.31
side 1 jog at 6.97 127_18 1.06 > 102_27 0.02 body 10.84 way 6.13
start S at 0.63 102_20 0.95 > 102_15 0.38 body 10.65 way 5.22
side 1 at 3.44 102_32 0.32 > 102_26m 0.02 body 10.65 way 5.02
start S at 0.86 102_20 1.18 > 102_15 0.40 body 10.63 way 5.11
side 0.6 jog at 5.66 102_12 0.65 > 102_28 3.88 body 10.24 way 3.87
start S at 1.16 102_20 0.91 > 102_15 0.40 body 10.20 way 4.60
side 0.8 at 5.23 102_12 0.78 > 102_23m 1.63 body 10.13 way 5.71
side 0.45 jog at 4.88 102_16m 0.74 > 127_16 1.62 body 10.08 way 2.99
side 0.45 at 4.38 102_12 0.83 > 127_20m 0.78 body 10.03 way 2.66
side 1 at 3.26 102_20m 3.88 > 102_32 0.13 body 10.03 way 9.89
gap 0.1 S at 3.25 127_17m 0.93 > 102_26m 0.02 body 9.88 way 7.42
side 0.6 jog at 4.43 102_30m 0.71 > 143_02 1.20 body 9.87 way 4.16
side 1 at 5.44 127_18m 0.82 > 102_28m 4.08 body 9.67 way 4.68
side 0.45 jog at 3.98 102_03m 0.56 > 127_18m 0.70 body 9.59 way 3.51
start SD at 0.63 102_20 0.95 > 102_15m 0.43 body 9.56 way 4.89
side 0.8 at 4.43 102_25m 0.83 > 102_25m 1.73 body 9.46 way 2.70
side 0.45 jog at 3.08 127_16 0.74 > 127_16 1.40 body 9.38 way 2.96
side 1 at 5.26 102_30 0.80 > 127_18m 0.63 body 9.30 way 7.55
side 0.6 jog at 4.52 143_02 1.28 > 102_28 3.98 body 9.13 way 5.04
start SD at 1.16 102_20 0.91 > 102_15m 0.45 body 9.01 way 4.12
side 1 jog at 6.66 102_30 0.68 > 127_18 0.75 body 8.93 way 7.57
held 0.4 at 3.43 102_12 0.77 > 102_23m 1.63 body 8.79 way 4.66
side 1 at 4.28 102_04 0.95 > 143_42 3.90 body 8.79 way 6.01
side 0.8 jog at 6.89 127_18 0.82 > 102_24 2.13 body 8.78 way 6.63
```

Turn-round while running: one recording in the pool (143_42). Spins: 102_11, 102_12, 102_15.

## 6. Cost in the browser

Chromium without a screen, on this container's processor (`browser.txt`):

| | |
|---|---|
| ordinary step, 120 a second | 0.013 ms, 99% within 0.1 |
| step with a search | 0.69 ms, 99% within 3.8 |
| pool in memory | 11.7 MB |
| all script memory | 22.5 MB |
| page to load | 2.34 MB and three.js |

Drawing time was not measured.

## How sure, and what was not checked

- The numbers come from one fixed script and one set of weights. A changed weight changes which piece plays: with other settings the way back after W then S went from 0.94 to 1.11 s to 1.5 m/s, and the stop from 0.91 to 1.33 s.
- Neighbouring cases differ by chance: W then S reaches 4 m/s after 1.29 to 1.52 s depending on the moment of the step.
- Sliding is judged by the toe only.
- Not checked: a real pad, a phone, a slow computer, more than one man, a ball.
