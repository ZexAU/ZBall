# 12 data: Trial B

1. The trial runs: 43 moves picked by hand (82 s), each also mirrored, with a plan of 2433 moments and about 35 places to go on from each.
2. After the stick changes, 58% of the pictures are recorded movement and 42% are a blend. None are off their own speed by more than a quarter.
3. A formula works on top of that: in 56% of the pictures the way he runs is bent by more than 20 degrees a second. Only 3% are untouched apart from the nailed foot.
4. Stick side to side, then held: under way (1.5 m/s) in 0.9 to 1.6 s in the middle, 2.4 s at worst. The first thing that moves shows in 0.03 to 0.17 s.
5. Everything here is from scripted sticks and from strips looked at. Nobody has steered him by hand yet, and the time to draw a picture was not measured.

## How it was made
- Recordings: CMU, by `tools/mocap/fetch-real.sh`, on the 1.90 m skeleton by `real.js` `retarget()`, both from `motion-oneshot` at 2e70826, unchanged.
- The moves and their seconds: `work/12-researcher/moves.js`. The player's (102), joggers' (09, 16) and four clips of 16 and 127 for stopping. The calm man's turn (143_42) was tried and taken out.
- The plan (`plan.js`): a "place" is every 1/30 s of a move. Two places may be joined if the same foot is down, the gap in pose and speed counts under 27 cm, and no joint's speed jumps too much. Up to 80 joins a place are kept. 2433 places, 35.0 joins each; without any: 5; nearest join, cm: 10% 50% 90% 4.9 11.1 16.7. "Gap" is my own measure: joints' distance with their speeds counted in, in cm.
- For 72 ways of the stick and three aims (run, stop, ready) the plan holds how good each place is. The man (`man.js`) compares going on with every listed join 30 times a second.
- What a join leaves over dies away with a half-life of 0.075 s. The planted foot is nailed to the floor and the leg is worked out to fit. His way may be bent up to 57 degrees a second while he runs, and a move may run at 0.92 to 1.15 of its speed.
- "Ready", the low wide look, is aimed for when the stick is thrown by more than 100 degrees soon after the last throw. It gives way to the run between 0.15 and 0.35 s after the stick last changed.
- Settings are in `params.js` and `man.js`. They were tuned on nearly the same sticks as the ones measured here, so these numbers are likely kinder than a fresh script's.

To repeat: `node build.js <motion-oneshot clone> <captures>; node plan.js; node measure.js <motion-oneshot clone>; node page.js`, in `work/12-researcher/`. Running `plan.js` again gave the same file. The sticks are in `sticks.js`. All tables below are from `measure.txt`.

## 1. What the picture is made of
From the moment the stick changes. "Blend" means the joints are on average more than 2 cm from the recording because a join is still dying away. "Recorded" is the rest. A picture counts as recorded even when his way is bent or his planted leg is worked out.
```
group                         recorded   blend   foot gave way   speed off by over a quarter   speed off by over 5%   of the recorded and blended: way bent by formula, over 20 deg/s   joins a second   the player's own clips
starts                             66%     34%              0%                            0%                    92%                                     63%                                    1.65                     84%
let go                             52%     48%              0%                            0%                     4%                                      6%                                    2.80                     56%
W then S                           68%     32%              0%                            0%                    68%                                     94%                                    2.00                      0%
W then D or A                      75%     25%              0%                            0%                     7%                                     83%                                    1.25                      0%
side to side, from standing        44%     56%              0%                            0%                    86%                                     35%                                    3.36                     66%
side to side, from a jog           53%     47%              0%                            0%                    75%                                     47%                                    2.75                     62%
let go, then push                  73%     27%              0%                            0%                    69%                                     88%                                    1.73                      0%
all                                58%     42%              0%                            0%                    75%                                     56%                                    2.47                     51%
recorded, own speed within 5%, way not bent (nothing done to it but the nailed foot): 3%   way bent: middle rate when bent 57.3 deg/s; blend counted at 1 cm / 5 cm instead of 2: 52% 25%
joins: 410  size of the gap, cm: middle 11.2  9 in 10 under 16.7  largest 24.6  over 15: 21%  nothing in the plan: 0
time between two joins, s: middle 0.22  1 in 10 under 0.13
```

With the line at 1 cm instead of 2 the blend is 52%, at 5 cm it is 25%.

## 2. Hips, feet and steps
Centimetres and seconds. "Mid" is the middle value.
```
                                     hips mid   hips low   feet mid  feet most   step mid  step long  step time
player, feint 102_13                     86.3       78.9       70.0      112.5      134.5      152.6       0.32
player, feint 102_14                     88.9       76.3       68.5      107.6      124.6      151.4       0.30
player, feint 102_16                     85.1       73.8       71.5      121.8      143.6      161.4       0.30
player, feint 102_17                     78.9       73.0       68.8      127.3      133.4      140.6       0.29
player, low side to side 102_28          79.7       62.9       69.5      114.5       97.8      131.8       0.22
player, start 102_30                     84.2       79.4       55.7      118.2      119.5      155.6       0.32
player, start 102_32                     85.7       76.5       53.1      112.3      116.8      151.0       0.29
jogger 16_45                             98.7       93.1       65.1      101.4      159.5      159.5       0.36
jogger 09_01                             99.2       94.7       52.6       94.5      147.5      149.3       0.36
ours zig-stand-0.3                       80.4       63.5       91.4      101.9      107.1      118.6       0.39
ours zig-stand-0.45                      90.5       80.1       47.0      104.8      104.2      140.6       0.30
ours zig-stand-0.6                       90.8       68.5       41.4      107.5      119.7      138.7       0.34
ours zig-stand-0.8                       88.9       77.0       48.3      103.0      104.8      128.6       0.32
ours zig-stand-1                         86.3       76.2       56.9      118.9      108.3      140.4       0.31
ours zig-jog-0.3                         81.5       69.1       71.5       90.6       89.8       89.8       0.51
ours zig-jog-0.45                        85.5       70.9       60.0      110.4      123.5      131.7       0.25
ours zig-jog-0.6                         93.3       70.6       41.2       96.3       91.3      139.0       0.25
ours zig-jog-0.8                         91.9       67.7       61.4      101.8      104.9      142.4       0.34
ours zig-jog-1                           93.0       67.6       50.9       96.3       92.1      134.1       0.28
ours start0                              88.0       79.7       48.5      109.9      132.7      144.3       0.28
ours start90                             88.1       79.8       40.0      107.2      120.2      130.0       0.37
ours start180                            89.4       80.6       61.7      107.6      110.4      141.8       0.26
ours WS                                  94.2       84.0       51.2       96.7      109.9      143.2       0.33
ours WD                                  95.1       89.3       57.0      100.3      146.3      163.8       0.32
ours stop                                97.6       92.1       20.5       97.7      105.0      154.5       0.38
```

The player's rows are whole clips; ours start when the stick changes.

## 3. The stick side to side
```
stick             over (m)   forward (m)   steps a second   speed to the side, 9 in 10 under   the stick's own way: share of time
zig-stand-0.3         2.06          0.36              0.9                              2.31                                   45%
zig-stand-0.45        1.68          6.91              2.9                              2.22                                   38%
zig-stand-0.6         4.73          3.75              2.3                              3.16                                   47%
zig-stand-0.8         2.94          8.14              3.0                              2.80                                   41%
zig-stand-1           3.06          4.85              3.2                              3.17                                   22%
zig-jog-0.3           1.06          2.38              0.9                              1.41                                   43%
zig-jog-0.45          3.79          6.01              3.2                              3.35                                   54%
zig-jog-0.6           3.82          4.12              3.0                              3.23                                   41%
zig-jog-0.8           5.59          4.75              3.0                              4.08                                   50%
zig-jog-1             6.74          5.76              3.4                              4.01                                   43%

   then the stick stays: seconds until he goes that way at 1.5, 3.5 and 4 m/s for good (after 2 to 9 throws, each period)
   standing every 0.3 s:    1.5 m/s: 0.91 / 1.58 / 2.42     3.5 m/s: 1.21 / 1.88 / 2.75     4 m/s: 1.32 / 1.96 / 2.88   (least / middle / most)
   standing every 0.45 s:   1.5 m/s: 0.05 / 0.89 / 1.66     3.5 m/s: 0.53 / 1.23 / 1.92     4 m/s: 0.62 / 1.35 / 1.99   (least / middle / most)
   standing every 0.6 s:    1.5 m/s: 0.72 / 1.50 / 2.43     3.5 m/s: 0.00 / 1.82 / 2.76     4 m/s: 1.45 / 1.91 / 2.88   (least / middle / most)
   standing every 0.8 s:    1.5 m/s: 0.71 / 1.02 / 1.41     3.5 m/s: 1.07 / 1.43 / 1.67     4 m/s: 1.19 / 1.54 / 1.81   (least / middle / most)
   standing every 1 s:      1.5 m/s: 0.74 / 1.32 / 1.74     3.5 m/s: 1.03 / 1.60 / 2.19     4 m/s: 1.12 / 1.74 / 2.42   (least / middle / most)
   jog      every 0.3 s:    1.5 m/s: 0.75 / 1.14 / 1.52     3.5 m/s: 1.10 / 1.39 / 1.82     4 m/s: 1.18 / 1.48 / 1.90   (least / middle / most)
   jog      every 0.45 s:   1.5 m/s: 0.28 / 1.43 / 1.99     3.5 m/s: 0.63 / 1.61 / 1.95     4 m/s: 0.97 / 1.84 / 2.38   (least / middle / most)
   jog      every 0.6 s:    1.5 m/s: 0.72 / 1.16 / 1.72     3.5 m/s: 1.01 / 1.63 / 2.02     4 m/s: 1.09 / 1.77 / 2.10   (least / middle / most)
   jog      every 0.8 s:    1.5 m/s: 0.83 / 1.13 / 2.20     3.5 m/s: 1.20 / 1.44 / 2.53     4 m/s: 1.31 / 1.65 / 2.65   (least / middle / most)
   jog      every 1 s:      1.5 m/s: 0.74 / 1.36 / 2.21     3.5 m/s: 1.02 / 2.02 / 2.53     4 m/s: 1.13 / 2.24 / 2.67   (least / middle / most)
```

A "least" of 0.05 or 0.00 s is a moment when he was already going that way.

What he does in place of getting there, by eye on the strips:
- **Every 0.3 s from standing** (`strips/zig-stand-0.3.jpg`): he drops, takes one long step to the side, then stays in the wide low stance. From 2.17 to 3.00 s his feet stay down and his hips move about 0.2 m.
- **Every 0.45 s from standing** (`strips/zig-stand-0.45.jpg`): the first throw takes him forward, 6.9 m over the whole script.
- **Every 0.45 to 1 s from a jog** (`strips/zig-jog-0.45.jpg`, `zig-jog-0.8.jpg`): he runs a curve. He goes low between throws only at times, and is upright in several pictures.

## 4. First thing that moves, sliding, jumping, crossing
```
   start0            0.05   0.07   0.03
   start45           0.11   0.12   0.09
   start90           0.17   0.17   0.16
   start135          0.17   0.17   0.16
   start180          0.17   0.17   0.17
   start-135         0.17   0.18   0.17
   start-90          0.16   0.17   0.15
   start-45          0.04   0.05   0.05
   stop              0.14   0.18   0.15
   WS                0.08   0.09   0.07
   WD                0.03   0.05   0.04
   WA                0.10   0.11   0.10
   gap-0.1-side      0.04   0.05   0.05
   gap-0.1-back      0.04   0.05   0.06
   gap-0.2-side      0.04   0.05   0.05
   gap-0.2-back      0.04   0.05   0.05
   gap-0.3-side      0.07   0.12   0.11
   gap-0.3-back      0.06   0.07   0.07
   gap-0.4-side      0.07   0.07   0.06
   gap-0.4-back      0.07   0.11   0.13
   gap-0.5-side      0.05   0.07   0.06
   gap-0.5-back      0.07   0.09   0.10
   middle 0.07   0.09   0.09   most 0.17   0.18   0.17
   ours: planted foot moves, cm: middle 0.0, 95 in 100 under 0.0, most 0.0;   bend of a joint's path in one picture, cm: 99 in 100 under 3.89, 999 in 1000 9.23, most 13.77;   feet across each other (over 5 cm) 3% of the time;   a low foot skims the floor 2.7%
   recordings: planted foot moves, cm: middle 3.2, 95 in 100 under 10.4, most 19.8;   bend of a joint's path in one picture, cm: 99 in 100 under 2.70, 999 in 1000 10.98, most 12.18;   feet across each other (over 5 cm) 6% of the time;   a low foot skims the floor 5.7%
   the worst: 13.8 cm zig-jog-0.8 9.02 kneeL 102_01m 0.51 | 13.1 cm zig-jog-0.8 9.01 kneeL 102_01m 0.50 | 11.9 cm zig-jog-0.45 4.76 kneeL 102_23m 0.09 | 11.2 cm zig-jog-0.45 4.77 kneeL 102_23m 0.10 | 10.5 cm WS 4.36 kneeR 09_04 0.02 | 10.1 cm zig-stand-1 4.30 kneeL 102_19m 0.07 | 9.9 cm zig-stand-1 4.31 kneeL 102_19m 0.08 | 9.8 cm zig-stand-0.3 1.76 kneeR 102_28m 0.09
```

Our planted foot reads 0.0 because it is nailed, so that number is no proof of quality. The recordings' own feet move 3.2 cm in the middle, on our skeleton.

How hard his body speeds up and brakes, m/s²:
```
   ours     middle 4.2  9 in 10 under 9.2  99 in 100 14.2  most 20.7
   player   middle 3.0  9 in 10 under 6.5  99 in 100 8.1  most 9.1
```

Starts, cuts and stops:
```
   start0            0.38   0.68   0.75
   start45           0.15   0.88   0.94
   start90           0.42   1.11   1.35
   start135          1.39   1.63   1.68
   start180          0.97   1.28   1.32
   start-135         0.95   1.31   1.35
   start-90          0.38   0.72   0.88
   start-45          0.28   0.64   0.71
   stop              0.72   0.78    metres run on 2.65
   WS                1.06   1.44   1.52
   WD                0.17   0.54   0.60
   WA                0.23   0.52   0.60
   gap-0.1-side      0.17   0.52   0.68
   gap-0.1-back      1.02   1.48   1.55
   gap-0.2-side      0.47   0.91   1.00
   gap-0.2-back      0.93   1.33   1.41
   gap-0.3-side      0.46   1.16   1.48
   gap-0.3-back      1.10   1.30   1.38
   gap-0.4-side      0.41   0.78   0.88
   gap-0.4-back      1.00   1.20   1.29
   gap-0.5-side      0.49   1.19   1.63
   gap-0.5-back      0.93   1.30   1.37
```

## 5. Where the recordings run out
No change was left with nothing in the plan, because the plan accepts gaps up to 27 cm. 21% of the 410 joins had a gap over 15 cm. The changes with nothing close, and the nearest there was:

| change | nearest there was | how it shows |
|---|---|---|
| turn round on the run (W then S) | joggers' quarter turns 16_41, 16_43, and bending | 0% of the player's clips; way bent in 94% of the pictures |
| cut to the side from a jog (W then D or A) | joggers' turns, mostly 16_48 | 0% of the player's clips; way bent in 83% |
| stop out of a jog | 16_08, reached over a 19.7 cm gap | upright, 2.65 m run on |
| reversal at speed, feet staying down (throws every 0.6 to 1 s) | joggers' turns 16_41, 16_43 joined to themselves, gaps 20 to 25 cm | he runs a curve and strays 4 to 8 m |
| start to the back | pivot 102_29, then 102_04, gap 20.8 cm | 0.95 to 1.39 s to 1.5 m/s |
| a steady jog by the player | joggers 16_45, 09_01, 09_04, 09_07 | another man's stride |

The share of time of each clip, and the clips never used:
```
   16_41 12.3%  16_45 9.6%  102_20 8.7%  102_01 7.4%  16_43 6.5%  102_02 6.4%  102_28 6.1%  16_48 4.6%  102_24 3.8%  102_32 3.5%  09_07 3.4%  09_01 2.7%  16_36 2.7%  102_26 2.3%  102_04 2.2%  102_22 2.2%  09_04 1.9%  16_46 1.5%  102_21 1.4%  102_29 1.4%  102_23 1.4%  16_08 1.2%  102_31 1.2%  127_05 0.9%  16_35 0.8%  102_25 0.6%  102_14 0.6%  16_52 0.5%  102_03 0.4%  102_19 0.4%  16_54 0.4%  102_30 0.4%  127_20 0.3%  102_17 0.1%  16_51 0.1%
   never used: 102_33 102_18 102_13 102_16 102_06 102_27 16_49 127_19
```

The worst joins (gap in cm, aim, from clip and second, to clip and second; "m" is mirrored):
```
   24.6 ready: 16_41 0.94 -> 16_41 0.3   in zig-stand-1
   23.2 ready: 102_32m 0.77 -> 102_23m 2.73   in zig-jog-0.8
   22.9 ready: 16_41m 0.81 -> 102_04m 0   in zig-jog-0.45
   22.8 ready: 102_20 3.34 -> 102_26m 0.17   in zig-jog-0.8
   22.0 run: 102_22m 1.31 -> 102_32 1.03   in start135
   21.5 ready: 16_41m 0.41 -> 16_08 1.07   in zig-jog-0.3
   21.4 ready: 102_32m 1.21 -> 16_36m 0.8   in zig-stand-0.8
   21.3 ready: 16_43m 0.86 -> 16_08m 0.97   in zig-stand-0.8
   21.2 ready: 16_43 0.41 -> 16_08m 1.03   in zig-stand-0.6
   21.0 run: 16_48 0.57 -> 16_08m 0.13   in zig-jog-0.45
   20.9 run: 102_21 3.04 -> 102_04 0.2   in zig-stand-0.3
   20.9 ready: 16_43 0.95 -> 16_41m 0.33   in zig-stand-1
   20.8 run: 102_29m 1.11 -> 102_04m 0.17   in start180
   20.8 run: 102_29 1.1 -> 102_04 0.17   in start-135
   20.5 ready: 102_31m 0.97 -> 16_41 0.77   in zig-stand-1
   20.2 run: 102_25m 0.54 -> 102_21m 2.77   in start-90
   20.1 ready: 16_41m 0.67 -> 102_20m 1.67   in zig-stand-1 zig-jog-0.6
   20.1 ready: 16_41 0.67 -> 102_20 1.67   in zig-jog-1
   20.0 ready: 16_43 0.81 -> 16_08 0.93   in zig-jog-0.8
   19.9 ready: 102_21 3.11 -> 102_03m 0.27   in zig-jog-0.6
   19.7 stop: 16_43m 0.37 -> 16_08 1   in stop
   19.6 run: 16_48 0.65 -> 09_04m 0.27   in zig-jog-0.6
   19.3 ready: 102_20m 3.97 -> 102_30m 0.5   in zig-stand-0.6
   19.2 run: 16_48 0.35 -> 16_36 0.13   in zig-jog-0.3
```

## 6. Cost in the browser
Measured in headless Chromium on a cloud machine with no graphics card.

| what | value |
|---|---|
| page | 3.32 MB, plus the drawing library three.js from the net |
| memory (script heap) | 27.6 MB |
| his movement, per step of 1/120 s | 0.017 ms, worst 0.6 ms |
| drawing a picture | not measured |

## How sure
- **Sure:** the counts in 1, 3 and 4, for these scripts and these definitions.
- **Less sure:** the steps in 2. They are found from foot contact, and slow or shuffled steps change the middle a lot.
- **By eye:** strips of the starts ahead and back, W then D, the stick side to side at 0.3, 0.45 and 0.8 s, and the page itself. The final strips for W then S, the stop, the start to the side and the 0.3 s let-go were made but only looked at in earlier versions.
- **Not checked:** the keys and a pad in a person's hands, the page at its published address, a phone, the feel.
- I saw the names of other topics' files, and opened the first 30 lines of `results/09-conclusion.md` for its layout only, after the trial was finished. Nothing here uses it.
