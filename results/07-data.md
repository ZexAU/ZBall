# 07 data: recordings of a catch, a shot off the catch, a dribble on the move and a finish

For CJ, in five lines:
1. I put 149 files on the 1.90 m skeleton and looked at a strip of each. 8 are the same recording under a second name, so that is 141 different clips: 90 are in the tables, 51 were turned down.
2. Two sources had what we need under terms that allow a sold game: CMU (no ball in the files) and BallPlay-M (the ball is in every file).
3. Catches with the ball recorded: 12 standing and 7 running, one man, all from BallPlay-M. The running ones are balls dropping from above, not flat passes.
4. Catch into a jump shot: two, both in one CMU file (86_14), feet set, no ball recorded. None stepping into it.
5. No dunk and no basketball block in anything I could open. One chest pass, standing still.

## 1. Where this comes from

- Game repo, `main` at commit b62a96f35b8376f76d3c534c3c17ea0d574f6713: only `docs/handoff-assets/research-briefs/motion-brief-11-result.md` was read.
- Tools: branch `motion-oneshot` at 3b89a2d8bcd5702c5f76d9aa3202d5df25d5449f. My loader also runs `motion.js` from there, because `real.js` needs it. That file is not on the Read list. I ran it and did not read it.
- By accident I saw the first lines of `results/05-data.md` while looking up how result files start. They name the size of that job's search and which sources it could not open. Nothing here is taken from it.
- CMU files: GitHub copy `una-dinosauria/cmu-mocap` at 09a07f5 (the cgspeed BVH version). CMU's page asks "Please don't crawl this database!", so its server was left alone.
- BallPlay-M files: `wyhuai/SkillMimic` at 75e9646 and `wyhuai/SkillMimic-V2` at 8b82f86.
- Everything can be fetched again with `work/07-researcher/fetch.sh DIR` (tried: 80 CMU and 112 BallPlay-M files came back the same as the ones measured). No recording is saved in this repo.

### Terms

| source | words | address | reached |
|---|---|---|---|
| CMU | "You may include this data in commercially-sold products," (the sentence goes on: but not resell the data itself) | https://mocap.cs.cmu.edu/ | page read; files through GitHub |
| BallPlay-M | "perpetual, worldwide, non-exclusive, no-charge, royalty-free, irrevocable copyright license" (Apache 2.0) | https://github.com/wyhuai/SkillMimic, file LICENSE; the V2 repo has the same licence | yes |
| ACCAD | "licensed under a Creative Commons Attribution 3.0 Unported License" | https://accad.osu.edu/research/motion-lab/mocap-system-and-data | yes; clip names read, none with a ball, no clip opened |
| 100STYLE | licence field "cc-by-4.0" | https://zenodo.org/api/records/8127870 | yes; list of all files in 100STYLE.zip read, ways of walking and running only, no clip opened |

The Apache licence covers the BallPlay-M repo as a whole. The repo has no separate word on the recordings. That it covers them is my reading, not legal advice.

## 2. How each number was made

- **Search:** the whole CMU index (2,548 files) was searched for ball, basketball, catch, throw, pass, shoot, dribble, lay, dunk, rebound, block, toss, jump, grab and like words. All released BallPlay-M files were listed.
- **Skeleton:** `load.js` puts each clip on the 1.90 m skeleton. "leg" is hip to ankle of the recorded man in metres; "scale" is our leg divided by his. No body heights are given by either source.
- **Speeds and lengths are the recorded man's own.** Multiply by the scale to get them on the 1.90 m man.
- **Speed:** how far the middle of the hips goes over the floor in 0.4 s, divided by 0.4. Start, middle and end are the first, middle and last whole 0.4 s in the window. Top is the highest.
- **Feet land:** heel or ball of the foot under 4.5 cm (1.90 m man) and slower than 1.1 m/s. L and R with the second. The first one named is the foot that begins. A foot already down when the clip starts is not listed.
- **Strides:** from one landing of a foot to the next landing of the same foot, both inside the window. In clips where he stands or pivots, small shuffles count too.
- **Both feet up:** 0.1 s or longer. In a clip's first or last moments this can be the edge of the file.
- **Head:** how far the nose is turned from where the hips face, in degrees, + is to his left.
- **Hands apart:** from the middle of wrist and knuckles of one hand to the same point of the other.
- **Met:** the first picture where the ball leaves free flight (more than 15 m/s² away from falling) with a hand within 0.35 m. **Flag:** the file's own touch mark, 0 to 0.10 s later.
- **Usable part:** the seconds and pictures in the tables. Pictures count from 0; for CMU the T-pose picture at the start of the file is left out, so add 1 for the number in the BVH.

### True pictures a second

| who | stamped | how fast things fall at that rate (should be 9.8 m/s²) | true rate |
|---|---|---|---|
| BallPlay-M | 60 | ball in the air: 8.4 to 10.2, mostly 9.4 to 9.9 | 60 |
| CMU 102 | 120 | body, middle of 75 falls: 10.2 (single short falls are off, 9.0 and 21.2 in 102_19) | 120 |
| CMU 86 | 120 | 9.2, 9.3, 9.2, 9.2 in 86_14 | 120 |
| CMU 06, 124, 13, 14 | 120 | 8.3, 9.2, 9.1, 9.3 | 120 |
| CMU 33, 34 | 120 | 32 to 33 at 120; 6.9 to 9.3 at 60 | **60** |
| CMU 141 | 120 | 34 to 40 at 120 (from 141_04) | **60** |
| CMU 143 | 120 | 11.5 at 60 | **60** (known) |
| CMU 15, 22, 23, 79, 111, 113 | 120 | no falls in these clips | not tested |

The 60-a-second people are read at 60 in all tables.

## 3. The clips, measured

The three clips to rebuild first: CMU 102_19 (whole), CMU 86_14 (8.0 to 10.6 s), BallPlay-M `031_015pickle_layup_001_001` (whole).

### 3.1 Catches, ball recorded, standing

| clip | seconds | pictures (at the true rate) | leg, scale | speed start / middle / end / top, m/s | way, m | strides | feet land (s) | both feet up (s) | head start / middle / end | hands apart start / middle / end / least, m |
|---|---|---|---|---|---|---|---|---|---|---|
| 003_008pickle_catch_013 | 0.00-1.68 | 0-101 at 60 | 0.827 x1.145 | 0.1 / 0.4 / 0.1 / 0.4 | 0.4 | 0 | R0.91 | none | 26 / -8 / -25 | 0.55 / 0.30 / 0.34 / 0.28 |
| 003_008pickle_catch_017 | 0.00-2.92 | 0-175 at 60 | 0.827 x1.145 | 0.1 / 0.6 / 0.1 / 0.7 | 1.0 | 1 | R0.53 L0.90 R1.88 | none | 46 / 3 / -28 | 0.56 / 0.39 / 0.39 / 0.24 |
| 003_008pickle_catch_016 | 0.00-1.93 | 0-116 at 60 | 0.827 x1.145 | 0.5 / 0.7 / 0.5 / 1.0 | 1.0 | 0 | R0.79 | none | -54 / 29 / 20 | 0.52 / 0.35 / 0.37 / 0.32 |
| 003_008pickle_catch_012 | 0.00-1.98 | 0-119 at 60 | 0.827 x1.145 | 0.4 / 0.2 / 0.0 / 0.5 | 0.5 | 0 | none | none | -15 / 13 / 6 | 0.54 / 0.35 / 0.35 / 0.29 |
| 003_008pickle_catch_014 | 0.00-2.05 | 0-123 at 60 | 0.827 x1.145 | 0.1 / 0.6 / 0.0 / 0.6 | 0.6 | 0 | L0.39 R0.99 | none | -55 / 13 / 35 | 0.57 / 0.32 / 0.39 / 0.29 |
| 003_008pickle_catch_015 | 0.00-1.80 | 0-108 at 60 | 0.827 x1.145 | 0.1 / 0.5 / 0.0 / 0.8 | 0.6 | 0 | R0.55 L1.02 | none | 6 / 21 / 21 | 0.45 / 0.36 / 0.35 / 0.25 |
| 003_008pickle_catch_018 | 0.00-1.63 | 0-98 at 60 | 0.827 x1.145 | 0.2 / 0.3 / 0.1 / 0.6 | 0.4 | 0 | none | none | -24 / -1 / -4 | 0.54 / 0.26 / 0.36 / 0.26 |
| 003_008pickle_catch_019 | 0.00-0.95 | 0-57 at 60 | 0.827 x1.145 | 0.0 / 0.1 / 0.1 / 0.1 | 0.1 | 0 | none | none | -45 / -48 / -29 | 0.51 / 0.33 / 0.29 / 0.27 |
| 003_008pickle_catch_020 | 0.00-1.78 | 0-107 at 60 | 0.827 x1.145 | 0.1 / 0.1 / 0.1 / 0.1 | 0.1 | 0 | none | none | -48 / -31 / -40 | 0.57 / 0.27 / 0.35 / 0.22 |
| 003_008pickle_catch_021 | 0.00-2.02 | 0-121 at 60 | 0.827 x1.145 | 0.1 / 0.6 / 0.0 / 0.7 | 0.6 | 0 | L0.57 R0.96 | none | -52 / -1 / 3 | 0.57 / 0.50 / 0.40 / 0.36 |
| 003_008pickle_catch_022 | 0.00-1.62 | 0-97 at 60 | 0.827 x1.145 | 0.2 / 0.6 / 0.2 / 0.7 | 0.6 | 0 | R0.75 | none | 33 / -15 / 30 | 0.53 / 1.12 / 0.36 / 0.34 |
| 003_008pickle_catch_023 | 0.00-1.98 | 0-119 at 60 | 0.827 x1.145 | 0.2 / 0.6 / 0.0 / 1.1 | 0.8 | 0 | L0.79 R1.05 | 0.54-0.79 | 34 / -17 / -12 | 0.60 / 0.30 / 0.34 / 0.30 |

### 3.2 Catches, ball recorded, running

| clip | seconds | pictures (at the true rate) | leg, scale | speed start / middle / end / top, m/s | way, m | strides | feet land (s) | both feet up (s) | head start / middle / end | hands apart start / middle / end / least, m |
|---|---|---|---|---|---|---|---|---|---|---|
| 002_025pickle_rebound_11 | 0.00-1.37 | 0-82 at 60 | 0.827 x1.145 | 2.8 / 1.9 / 0.2 / 2.8 | 2.2 | 1 | R0.05 L0.50 R0.68 | 0.33-0.50 | -17 / -27 / 2 | 0.84 / 0.40 / 0.39 / 0.29 |
| 002_025pickle_rebound_6 | 0.00-1.20 | 0-72 at 60 | 0.827 x1.145 | 3.0 / 2.1 / 0.5 / 3.0 | 2.2 | 1 | R0.20 L0.49 R0.67 | none | -10 / -12 / 8 | 0.60 / 0.39 / 0.38 / 0.32 |
| 002_025pickle_rebound_17 | 0.00-1.48 | 0-89 at 60 | 0.827 x1.145 | 1.3 / 2.7 / 0.8 / 2.8 | 2.6 | 1 | R0.19 L0.82 R1.05 | 0.66-0.82 | -27 / -25 / -21 | 0.59 / 0.34 / 0.37 / 0.24 |
| 002_025pickle_rebound_7 | 0.00-1.07 | 0-64 at 60 | 0.827 x1.145 | 2.4 / 1.8 / 0.6 / 2.4 | 1.7 | 1 | R0.04 L0.40 R0.59 | 0.26-0.40 | 0 / -12 / -7 | 0.70 / 0.38 / 0.38 / 0.33 |
| 002_025pickle_rebound_10 | 0.00-1.57 | 0-94 at 60 | 0.827 x1.145 | 2.4 / 1.2 / 0.1 / 2.4 | 2.0 | 1 | R0.22 L0.44 R0.84 | none | -7 / -14 / 21 | 0.64 / 0.40 / 0.38 / 0.32 |
| 002_025pickle_rebound_9 | 0.00-0.82 | 0-49 at 60 | 0.827 x1.145 | 2.3 / 1.6 / 1.0 / 2.3 | 1.3 | 0 | L0.19 R0.43 | 0.00-0.19 | 2 / -27 / -26 | 0.62 / 0.34 / 0.40 / 0.28 |
| 002_025pickle_rebound_5 | 0.00-0.92 | 0-55 at 60 | 0.827 x1.145 | 2.1 / 1.6 / 0.7 / 2.1 | 1.3 | 0 | L0.33 R0.50 | 0.15-0.33 | -7 / 12 / 35 | 0.76 / 0.34 / 0.38 / 0.31 |

### 3.3 Catches, no ball recorded

| clip | seconds | pictures (at the true rate) | leg, scale | speed start / middle / end / top, m/s | way, m | strides | feet land (s) | both feet up (s) | head start / middle / end | hands apart start / middle / end / least, m |
|---|---|---|---|---|---|---|---|---|---|---|
| 102_19 | 0.00-1.00 | 0-120 at 120 | 0.780 x1.214 | 0.6 / 1.0 / 2.3 / 2.3 | 1.4 | 1 | R0.14 L0.68 R1.00 | none | -46 / 25 / -20 | 0.34 / 0.23 / 0.64 / 0.22 |
| 102_19 | 0.00-1.88 | 0-225 at 120 | 0.780 x1.214 | 0.6 / 2.8 / 3.9 / 3.9 | 4.5 | 3 | R0.14 L0.68 R1.00 L1.31 R1.59 | 1.49-1.59 | -46 / -28 / -14 | 0.34 / 0.65 / 0.48 / 0.22 |
| 102_18 | 0.00-1.00 | 0-120 at 120 | 0.780 x1.214 | 0.3 / 1.1 / 2.3 / 2.3 | 1.2 | 0 | R0.69 | none | 5 / -45 / 4 | 0.38 / 0.22 / 0.71 / 0.21 |
| 102_18 | 0.00-1.91 | 0-229 at 120 | 0.780 x1.214 | 0.3 / 2.6 / 3.9 / 3.9 | 4.5 | 2 | R0.69 L1.09 R1.38 L1.71 | 1.28-1.38 1.57-1.71 | 5 / 8 / -23 | 0.38 / 0.81 / 0.61 / 0.21 |
| 143_20 | 1.00-4.00 | 60-240 at 60 | 0.737 x1.284 | 0.1 / 0.3 / 0.0 / 0.4 | 0.6 | 0 | L2.94 | none | 14 / 8 / 29 | 0.24 / 0.10 / 0.33 / 0.01 |
| 143_20 | 5.80-9.00 | 348-540 at 60 | 0.737 x1.284 | 0.1 / 0.1 / 0.3 / 0.8 | 1.2 | 1 | R6.52 L6.91 L8.82 | none | 16 / -8 / 23 | 0.20 / 0.28 / 0.44 / 0.04 |
| 143_22 | 1.80-6.50 | 108-390 at 60 | 0.737 x1.284 | 0.0 / 1.9 / 0.5 / 2.1 | 3.4 | 6 | R2.64 L3.02 R3.78 L4.20 R4.57 L4.87 R5.02 R6.13 | 4.45-4.57 | 14 / 11 / 6 | 0.25 / 0.33 / 0.30 / 0.06 |
| 143_22 | 12.00-15.00 | 720-900 at 60 | 0.737 x1.284 | 0.0 / 0.5 / 0.1 / 0.7 | 1.1 | 2 | R12.69 L13.06 R14.12 L14.67 | none | 17 / 8 / 18 | 0.19 / 0.19 / 0.19 / 0.05 |

### 3.4 Catch into jump shot, and other jump shots

| clip | seconds | pictures (at the true rate) | leg, scale | speed start / middle / end / top, m/s | way, m | strides | feet land (s) | both feet up (s) | head start / middle / end | hands apart start / middle / end / least, m |
|---|---|---|---|---|---|---|---|---|---|---|
| 86_14 | 8.00-10.60 | 960-1272 at 120 | 0.902 x1.049 | 0.0 / 0.0 / 0.1 / 0.2 | 0.3 | 0 | L10.05 R10.05 | 9.82-10.05 | 4 / -1 / -11 | 0.32 / 0.26 / 0.53 / 0.19 |
| 86_14 | 11.60-13.80 | 1392-1656 at 120 | 0.902 x1.049 | 0.1 / 0.1 / 0.1 / 0.2 | 0.4 | 1 | R13.33 L13.34 L13.68 | 13.09-13.33 | 0 / 4 / -5 | 0.34 / 0.25 / 0.59 / 0.25 |
| 86_14 | 15.00-20.00 | 1800-2400 at 120 | 0.902 x1.049 | 0.1 / 0.7 / 0.7 / 0.8 | 2.5 | 2 | L17.16 R18.05 L18.88 R19.77 | none | 0 / 9 / 28 | 0.40 / 0.50 / 0.54 / 0.22 |
| 86_14 | 5.00-7.20 | 600-864 at 120 | 0.902 x1.049 | 0.5 / 0.2 / 0.3 / 0.5 | 0.6 | 3 | R5.38 L5.77 R6.47 L6.50 L6.96 | 6.24-6.47 | 9 / 2 / -2 | 0.58 / 0.27 / 0.60 / 0.26 |
| 005_014pickle_shot_001 | 0.00-1.72 | 0-103 at 60 | 0.827 x1.145 | 0.1 / 0.1 / 0.1 / 0.5 | 0.4 | 1 | R0.24 R1.12 L1.12 | 0.67-1.12 | -12 / -33 / -24 | 0.36 / 0.27 / 0.60 / 0.26 |
| 006_014pickle_shot_003 | 0.00-1.60 | 0-96 at 60 | 0.827 x1.145 | 0.1 / 0.1 / 0.1 / 0.5 | 0.3 | 0 | L0.95 R0.95 | 0.56-0.95 | -20 / -30 / -26 | 0.34 / 0.28 / 0.59 / 0.26 |
| 007_014pickle_shot_005 | 0.00-1.65 | 0-99 at 60 | 0.827 x1.145 | 0.2 / 0.2 / 0.1 / 0.5 | 0.3 | 0 | R1.18 L1.20 | 0.75-1.18 | -17 / -32 / -24 | 0.35 / 0.33 / 0.69 / 0.27 |
| 009_006pickle_dribble2shot | 0.00-3.33 | 0-200 at 60 | 0.827 x1.145 | 2.5 / 0.7 / 0.7 / 2.5 | 4.0 | 6 | L0.23 R0.62 L0.97 R1.43 L1.71 L2.56 R2.58 R3.08 | 2.15-2.56 | 2 / -3 / -16 | 0.83 / 0.38 / 0.29 / 0.26 |
| 06_15 | 0.00-4.53 | 0-544 at 120 | 0.866 x1.093 | 0.1 / 0.4 / 0.6 / 0.6 | 1.3 | 3 | L1.45 R2.06 L3.07 R3.07 L4.19 | 2.77-3.07 | 13 / -40 / -38 | 0.85 / 0.22 / 0.48 / 0.21 |
| 124_03 | 2.00-5.20 | 240-624 at 120 | 0.848 x1.117 | 0.2 / 0.9 / 0.1 / 0.9 | 1.0 | 2 | L3.09 R3.73 L4.21 R4.24 | 4.08-4.21 | -10 / -21 / -43 | 0.81 / 0.30 / 0.90 / 0.26 |
| 124_04 | 3.00-5.30 | 360-636 at 120 | 0.848 x1.117 | 0.1 / 0.1 / 0.0 / 0.3 | 0.3 | 0 | L4.52 R4.58 | 4.40-4.52 | -42 / -20 / -27 | 0.27 / 0.32 / 0.48 / 0.24 |
| 124_05 | 1.00-4.60 | 120-552 at 120 | 0.848 x1.117 | 0.0 / 1.1 / 0.1 / 1.2 | 1.5 | 2 | L2.54 R2.98 L3.68 R3.71 | 3.17-3.68 | -37 / -20 / -30 | 0.46 / 0.38 / 0.26 / 0.26 |

### 3.5 Dribbles, ball recorded

| clip | seconds | pictures (at the true rate) | leg, scale | speed start / middle / end / top, m/s | way, m | strides | feet land (s) | both feet up (s) | head start / middle / end | hands apart start / middle / end / least, m |
|---|---|---|---|---|---|---|---|---|---|---|
| 013_018pickle_run_3 | 0.00-1.33 | 0-80 at 60 | 0.827 x1.145 | 2.7 / 3.2 / 3.0 / 3.2 | 3.9 | 2 | R0.12 L0.46 R0.86 L1.23 | 0.00-0.12 0.76-0.86 | -5 / -12 / -9 | 0.66 / 0.59 / 0.74 / 0.37 |
| 013_018pickle_run2_3 | 0.00-1.33 | 0-80 at 60 | 0.827 x1.145 | 1.3 / 2.5 / 2.8 / 2.8 | 2.9 | 0 | R0.63 L1.02 | none | 0 / 8 / -6 | 0.51 / 0.63 / 0.58 / 0.48 |
| 013_018pickle_pick2run_3 | 0.00-2.17 | 0-130 at 60 | 0.827 x1.145 | 0.1 / 1.8 / 2.2 / 2.2 | 3.1 | 2 | L0.67 R1.25 L1.65 R2.09 | none | 12 / -14 / 7 | 0.62 / 0.74 / 0.81 / 0.54 |
| 012_018pickle_pick2rrun_2 | 0.00-2.67 | 0-160 at 60 | 0.827 x1.145 | 0.9 / 1.9 / 2.1 / 2.1 | 4.3 | 3 | R0.18 L1.02 R1.52 L1.95 R2.32 | 1.42-1.52 | -42 / -36 / -16 | 0.42 / 0.69 / 0.70 / 0.42 |
| 011_018pickle_lrun_1 | 0.00-1.83 | 0-110 at 60 | 0.827 x1.145 | 2.6 / 1.8 / 1.7 / 2.6 | 3.7 | 2 | L0.29 R0.70 L1.09 R1.47 | 0.98-1.09 | -2 / 23 / 11 | 0.53 / 0.74 / 0.84 / 0.36 |
| 043_018pickle_llegturn_35 | 0.00-1.75 | 0-105 at 60 | 0.827 x1.145 | 1.2 / 1.4 / 1.0 / 1.9 | 2.3 | 2 | L0.24 R0.65 L0.85 R1.36 | none | 1 / 36 / -2 | 0.42 / 0.44 / 0.61 / 0.42 |
| 040_018pickle_rturnover_30 | 0.00-2.25 | 0-135 at 60 | 0.827 x1.145 | 1.3 / 1.4 / 1.2 / 2.0 | 3.4 | 3 | R0.18 L0.67 R1.27 L1.77 R2.19 | none | -4 / -34 / -5 | 0.68 / 0.70 / 0.82 / 0.39 |
| 041_018pickle_pick2back_7 | 0.00-4.08 | 0-245 at 60 | 0.827 x1.145 | 0.1 / 0.3 / 0.1 / 0.4 | 0.8 | 0 | L1.07 R1.87 | none | -13 / -17 / -18 | 0.38 / 0.82 / 0.77 / 0.38 |
| 044_006pickle_lleg_2 | 0.00-2.80 | 0-168 at 60 | 0.827 x1.145 | 0.4 / 0.2 / 0.2 / 0.4 | 0.7 | 0 | R0.04 L0.55 | none | -21 / -22 / -11 | 0.36 / 0.51 / 0.49 / 0.34 |
| 045_017pickle_lleg_008 | 0.00-1.75 | 0-105 at 60 | 0.827 x1.145 | 0.4 / 0.2 / 0.2 / 0.4 | 0.4 | 0 | L0.06 | none | 21 / 11 / 18 | 0.74 / 0.64 / 0.80 / 0.40 |

### 3.6 Dribbles, no ball recorded

| clip | seconds | pictures (at the true rate) | leg, scale | speed start / middle / end / top, m/s | way, m | strides | feet land (s) | both feet up (s) | head start / middle / end | hands apart start / middle / end / least, m |
|---|---|---|---|---|---|---|---|---|---|---|
| 102_01 | 0.00-2.30 | 0-276 at 120 | 0.780 x1.214 | 0.2 / 2.7 / 3.3 / 3.5 | 4.8 | 3 | L0.82 R1.24 L1.57 R1.88 L2.23 | 1.10-1.24 1.47-1.57 1.77-1.88 2.08-2.23 | -7 / -23 / -12 | 0.34 / 0.53 / 0.56 / 0.28 |
| 102_02 | 0.00-1.44 | 0-173 at 120 | 0.780 x1.214 | 2.2 / 3.3 / 3.2 / 3.3 | 4.1 | 3 | R0.01 L0.34 R0.68 L0.97 R1.33 | 0.57-0.68 1.18-1.33 | -2 / -2 / -32 | 0.29 / 0.51 / 0.38 / 0.29 |
| 102_03 | 0.00-1.26 | 0-151 at 120 | 0.780 x1.214 | 1.0 / 2.5 / 2.9 / 3.0 | 2.7 | 2 | R0.17 L0.53 R0.89 L1.20 | 0.78-0.89 1.10-1.20 | -7 / -6 / -4 | 0.26 / 0.46 / 0.73 / 0.25 |
| 102_04 | 0.00-1.38 | 0-166 at 120 | 0.780 x1.214 | 0.9 / 2.5 / 2.5 / 2.7 | 2.7 | 2 | L0.14 R0.54 L0.84 R1.21 | 1.07-1.21 | -15 / 8 / -12 | 0.27 / 0.59 / 0.43 / 0.27 |
| 102_05 | 0.00-0.90 | 0-108 at 120 | 0.780 x1.214 | 4.6 / 4.5 / 4.3 / 4.6 | 4.0 | 1 | R0.12 L0.44 R0.76 | 0.00-0.12 0.28-0.44 0.58-0.76 | -7 / -26 / -8 | 0.53 / 0.41 / 0.44 / 0.41 |
| 102_06 | 0.00-1.17 | 0-140 at 120 | 0.780 x1.214 | 4.3 / 4.1 / 3.8 / 4.3 | 4.7 | 2 | R0.08 L0.40 R0.72 L1.07 | 0.25-0.40 0.54-0.72 0.88-1.07 | -15 / -18 / -5 | 0.54 / 0.50 / 0.55 / 0.39 |
| 102_07 | 0.00-0.93 | 0-111 at 120 | 0.780 x1.214 | 4.4 / 4.6 / 4.1 / 4.6 | 3.9 | 1 | L0.17 R0.48 L0.82 | 0.00-0.17 0.34-0.48 0.64-0.82 | 4 / -6 / -14 | 0.78 / 0.59 / 0.32 / 0.31 |
| 102_08 | 0.00-1.16 | 0-139 at 120 | 0.780 x1.214 | 4.1 / 3.8 / 2.9 / 4.1 | 4.2 | 1 | R0.17 L0.47 R0.78 | 0.00-0.17 0.34-0.47 0.60-0.78 0.96-1.17 | -28 / -10 / -15 | 0.57 / 0.71 / 0.61 / 0.26 |
| 102_10 | 0.00-0.80 | 0-96 at 120 | 0.780 x1.214 | 4.5 / 4.6 / 4.5 / 4.6 | 3.6 | 0 | L0.12 R0.42 | 0.00-0.12 0.26-0.42 0.57-0.81 | -13 / -15 / -12 | 0.57 / 0.42 / 0.35 / 0.31 |
| 102_11 | 0.00-1.44 | 0-173 at 120 | 0.780 x1.214 | 3.1 / 1.8 / 2.6 / 3.1 | 3.5 | 3 | L0.01 L0.33 R0.54 L0.81 R1.07 | 0.16-0.33 | -12 / -42 / -12 | 0.67 / 0.94 / 0.28 / 0.28 |
| 102_12 | 0.00-1.42 | 0-170 at 120 | 0.780 x1.214 | 2.9 / 3.0 / 3.5 / 3.5 | 4.3 | 3 | L0.05 L0.35 R0.54 L0.90 R1.18 | 0.21-0.35 0.80-0.90 1.07-1.18 | 12 / -11 / -17 | 0.83 / 0.41 / 0.38 / 0.31 |
| 102_13 | 0.00-1.26 | 0-151 at 120 | 0.780 x1.214 | 2.5 / 3.5 / 4.0 / 4.0 | 4.2 | 2 | L0.11 R0.37 L0.68 R1.00 | 0.87-1.00 | 16 / 1 / -33 | 0.85 / 0.76 / 0.46 / 0.36 |
| 102_14 | 0.00-1.62 | 0-195 at 120 | 0.780 x1.214 | 2.1 / 3.3 / 3.5 / 3.7 | 4.8 | 3 | R0.27 L0.57 R0.87 L1.18 R1.50 | 0.07-0.27 0.77-0.87 1.04-1.18 1.35-1.50 | -10 / -28 / -12 | 0.57 / 0.70 / 0.62 / 0.29 |
| 102_15 | 0.00-1.48 | 0-178 at 120 | 0.780 x1.214 | 2.7 / 2.4 / 2.9 / 3.0 | 3.8 | 3 | R0.14 R0.43 L0.63 R0.94 L1.27 | 0.33-0.43 1.14-1.27 | -34 / -11 / -5 | 0.64 / 0.43 / 0.43 / 0.35 |
| 102_16 | 0.00-1.77 | 0-212 at 120 | 0.780 x1.214 | 1.6 / 3.0 / 3.8 / 3.8 | 4.8 | 3 | R0.33 L0.72 R1.01 L1.31 R1.60 | 0.00-0.33 1.18-1.31 1.48-1.60 | -4 / -41 / -26 | 0.68 / 0.73 / 0.28 / 0.28 |
| 102_17 | 0.00-1.46 | 0-175 at 120 | 0.780 x1.214 | 1.6 / 3.0 / 4.1 / 4.1 | 4.2 | 2 | L0.23 R0.58 L0.88 R1.14 | 0.00-0.23 1.34-1.47 | 53 / -15 / -17 | 0.70 / 0.96 / 0.72 / 0.38 |
| 102_30 | 0.00-1.77 | 0-213 at 120 | 0.780 x1.214 | 0.7 / 3.2 / 3.8 / 4.0 | 4.6 | 2 | L0.54 R0.86 L1.12 R1.42 | 1.31-1.42 1.62-1.78 | -17 / 6 / -25 | 0.28 / 0.57 / 0.60 / 0.27 |
| 102_31 | 0.00-1.90 | 0-228 at 120 | 0.780 x1.214 | 1.8 / 2.2 / 3.6 / 3.6 | 4.9 | 4 | L0.15 R0.54 L0.78 R1.14 L1.38 R1.68 | 0.43-0.54 1.04-1.14 | 4 / -46 / -13 | 0.55 / 0.74 / 0.31 / 0.31 |
| 102_32 | 0.00-2.53 | 0-304 at 120 | 0.780 x1.214 | 0.1 / 2.2 / 3.5 / 3.5 | 5.0 | 4 | R0.76 L1.18 R1.38 L1.72 R2.01 L2.30 | 1.07-1.18 1.89-2.01 2.17-2.30 | -1 / -1 / -22 | 0.28 / 0.49 / 0.87 / 0.27 |
| 102_33 | 0.00-1.82 | 0-219 at 120 | 0.780 x1.214 | 0.1 / 1.5 / 3.4 / 3.4 | 2.9 | 1 | L0.92 R1.28 L1.57 | none | 40 / 46 / 48 | 0.30 / 0.90 / 0.63 / 0.30 |
| 102_20 | 0.00-5.04 | 0-605 at 120 | 0.780 x1.214 | 0.1 / 0.1 / 3.6 / 3.8 | 5.1 | 8 | R1.62 R2.50 R3.11 L3.33 R3.39 R3.71 L4.03 R4.33 L4.61 R4.95 | 4.78-4.95 | -36 / -46 / -3 | 0.24 / 0.27 / 0.70 / 0.20 |
| 102_21 | 0.00-4.32 | 0-518 at 120 | 0.780 x1.214 | 0.1 / 0.1 / 3.6 / 3.6 | 4.6 | 4 | R2.07 R2.71 L3.01 R3.33 L3.65 R3.96 | 3.85-3.96 4.17-4.33 | -24 / -48 / -29 | 0.25 / 0.19 / 0.60 / 0.18 |
| 06_02 | 0.00-6.00 | 0-720 at 120 | 0.866 x1.093 | 0.1 / 1.5 / 0.0 / 1.5 | 5.0 | 5 | L1.62 R2.36 L2.89 R3.38 L3.92 R4.40 L4.94 | none | -32 / -22 / -82 | 0.71 / 0.63 / 0.55 / 0.52 |
| 06_03 | 0.00-4.38 | 0-526 at 120 | 0.866 x1.093 | 0.2 / 1.1 / 1.4 / 1.4 | 4.2 | 4 | R0.96 L1.76 R2.34 L2.92 R3.45 L3.99 | none | -8 / -37 / -24 | 0.77 / 0.75 / 0.59 / 0.53 |
| 06_04 | 0.00-3.29 | 0-395 at 120 | 0.866 x1.093 | 1.1 / 1.4 / 1.3 / 1.5 | 4.4 | 4 | R0.04 L0.72 R1.27 L1.79 R2.30 L2.82 | none | 15 / 9 / 55 | 0.64 / 0.59 / 0.67 / 0.46 |
| 06_05 | 0.00-3.20 | 0-384 at 120 | 0.866 x1.093 | 0.8 / 1.3 / 1.3 / 1.5 | 3.9 | 4 | L0.16 R0.80 L1.35 R1.84 L2.38 R2.84 | none | -34 / -16 / 9 | 0.77 / 0.57 / 0.45 / 0.42 |
| 06_06 | 0.00-3.34 | 0-401 at 120 | 0.866 x1.093 | 0.9 / 1.3 / 1.3 / 1.4 | 3.9 | 4 | R0.43 L0.96 R1.48 L2.00 R2.52 L3.08 | none | -54 / -16 / -5 | 0.62 / 0.63 / 0.60 / 0.57 |
| 06_07 | 0.00-4.79 | 0-575 at 120 | 0.866 x1.093 | 0.0 / 1.2 / 1.1 / 1.5 | 4.6 | 5 | L1.45 R1.95 L2.42 R2.88 L3.38 R3.85 L4.36 | none | -86 / 14 / -2 | 0.93 / 0.67 / 0.65 / 0.56 |
| 06_08 | 0.00-2.84 | 0-341 at 120 | 0.866 x1.093 | 0.7 / 1.3 / 1.4 / 1.6 | 3.3 | 5 | R0.46 L0.89 R1.23 L1.49 R1.95 L2.20 R2.66 | 1.12-1.23 1.84-1.95 2.51-2.66 | -1 / 8 / 10 | 0.67 / 0.73 / 0.61 / 0.58 |
| 06_09 | 0.00-2.50 | 0-300 at 120 | 0.866 x1.093 | 1.1 / 1.6 / 1.3 / 1.7 | 3.5 | 5 | R0.41 L0.68 R1.05 L1.31 R1.74 L1.96 R2.38 | 0.27-0.41 1.62-1.74 2.25-2.38 | -12 / -1 / 1 | 0.59 / 0.54 / 0.59 / 0.54 |
| 06_10 | 0.00-9.27 | 0-1112 at 120 | 0.866 x1.093 | 1.0 / 0.1 / 1.4 / 1.6 | 4.3 | 10 | L0.10 R0.75 L1.34 R1.78 R2.82 L3.73 R4.24 L5.33 R5.88 R7.49 L8.55 R9.17 | none | -2 / 9 / -2 | 0.62 / 0.61 / 0.66 / 0.40 |
| 06_11 | 0.00-9.54 | 0-1145 at 120 | 0.866 x1.093 | 1.0 / 0.2 / 1.4 / 1.4 | 4.9 | 9 | R0.35 L0.88 R1.35 L1.82 L3.67 R4.74 L5.22 R6.33 L8.14 R8.70 L9.22 | none | -5 / -28 / -38 | 0.64 / 0.68 / 0.58 / 0.47 |
| 06_12 | 0.00-10.18 | 0-1221 at 120 | 0.866 x1.093 | 0.2 / 0.2 / 1.4 / 1.5 | 4.9 | 7 | L0.67 R1.22 L1.65 R2.08 L2.64 L3.57 L7.87 L9.15 R9.74 | none | -9 / 0 / -11 | 0.87 / 0.60 / 0.53 / 0.34 |
| 06_14 | 0.00-3.98 | 0-478 at 120 | 0.866 x1.093 | 0.5 / 0.6 / 0.6 / 0.7 | 1.6 | 3 | L0.17 R0.59 L1.24 R1.93 R3.79 | none | -18 / -26 / -7 | 0.82 / 0.27 / 0.39 / 0.21 |

### 3.7 Finishes, rebounds, pass

| clip | seconds | pictures (at the true rate) | leg, scale | speed start / middle / end / top, m/s | way, m | strides | feet land (s) | both feet up (s) | head start / middle / end | hands apart start / middle / end / least, m |
|---|---|---|---|---|---|---|---|---|---|---|
| 031_015pickle_layup_001_001 | 0.00-2.67 | 0-160 at 60 | 0.827 x1.145 | 1.9 / 2.3 / 0.6 / 2.4 | 4.4 | 4 | R0.19 L0.63 R1.21 L1.71 L2.38 R2.41 | 1.07-1.21 1.60-1.71 2.04-2.38 | -27 / 2 / -52 | 0.54 / 0.34 / 0.89 / 0.32 |
| 034_015pickle_layup_013_008 | 0.00-2.67 | 0-160 at 60 | 0.827 x1.145 | 1.9 / 1.7 / 0.2 / 2.2 | 3.9 | 5 | R0.23 L0.60 L0.92 R1.18 L1.50 L2.24 R2.37 | 1.72-2.24 | -26 / -25 / -16 | 0.85 / 0.38 / 0.80 / 0.29 |
| 034_023pickle_layup_007_019 | 0.00-2.28 | 0-137 at 60 | 0.827 x1.145 | 1.0 / 1.9 / 1.4 / 2.5 | 4.1 | 4 | R0.07 L0.44 L0.77 R1.02 L1.35 L2.10 | 1.63-2.10 | -26 / -26 / -11 | 0.59 / 0.43 / 1.29 / 0.33 |
| 124_06 | 1.00-4.60 | 120-552 at 120 | 0.848 x1.117 | 0.2 / 3.3 / 0.5 / 3.3 | 4.5 | 4 | R2.20 L2.80 R2.96 L3.77 R3.79 L4.33 | 2.62-2.80 3.09-3.77 | -24 / -15 / -4 | 0.36 / 0.49 / 0.29 / 0.26 |
| 002_025pickle_rebound_1 | 0.00-1.70 | 0-102 at 60 | 0.827 x1.145 | 0.3 / 1.2 / 0.1 / 1.6 | 1.4 | 1 | R0.37 L1.14 R1.18 | 0.66-1.14 | -42 / -28 / -10 | 0.89 / 0.35 / 0.38 / 0.32 |
| 002_025pickle_rebound_4 | 0.00-1.45 | 0-87 at 60 | 0.827 x1.145 | 1.5 / 1.1 / 0.0 / 1.5 | 1.2 | 1 | R0.14 L0.82 R0.83 | 0.34-0.82 | -17 / -30 / -15 | 1.01 / 0.44 / 0.46 / 0.39 |
| 002_025pickle_rebound_14 | 0.00-1.25 | 0-75 at 60 | 0.827 x1.145 | 0.6 / 1.7 / 0.7 / 1.7 | 1.4 | 1 | R0.34 L0.85 R0.97 | 0.61-0.85 | -15 / -8 / -21 | 0.76 / 0.33 / 0.38 / 0.29 |
| 002_025pickle_rebound_12 | 0.00-0.83 | 0-50 at 60 | 0.827 x1.145 | 0.9 / 0.8 / 0.5 / 0.9 | 0.6 | 0 | L0.50 R0.55 | 0.08-0.50 | -31 / -20 / -21 | 0.62 / 0.30 / 0.42 / 0.30 |
| 002_025pickle_rebound_19 | 0.00-0.92 | 0-55 at 60 | 0.827 x1.145 | 1.4 / 1.2 / 0.7 / 1.4 | 1.0 | 0 | L0.43 R0.52 | 0.11-0.43 | -17 / -23 / -9 | 0.57 / 0.38 / 0.38 / 0.30 |
| 002_025pickle_rebound_20 | 0.00-1.25 | 0-75 at 60 | 0.827 x1.145 | 0.8 / 1.4 / 0.6 / 1.5 | 1.2 | 1 | L0.17 L0.67 R0.81 | 0.48-0.67 | 13 / 7 / -44 | 0.65 / 0.30 / 0.34 / 0.27 |
| 002_025pickle_rebound_8 | 0.00-1.58 | 0-95 at 60 | 0.827 x1.145 | 0.4 / 1.0 / 0.1 / 1.0 | 0.9 | 1 | R0.54 L0.88 R1.26 | none | -27 / -13 / -44 | 0.56 / 0.25 / 0.39 / 0.25 |
| 002_025pickle_rebound_16 | 0.00-1.20 | 0-72 at 60 | 0.827 x1.145 | 1.3 / 1.6 / 1.0 / 1.7 | 1.5 | 1 | L0.12 R0.63 L0.87 | 0.43-0.63 | -12 / -44 / -26 | 0.68 / 0.31 / 0.40 / 0.28 |
| 002_023pickle_rebound_3 | 0.00-1.30 | 0-78 at 60 | 0.827 x1.145 | 1.1 / 0.6 / 0.1 / 1.1 | 0.8 | 0 | R0.34 | none | -22 / -5 / -8 | 1.07 / 0.28 / 0.41 / 0.28 |
| 004_016pickle_pass_001 | 0.00-0.83 | 0-50 at 60 | 0.827 x1.145 | 0.0 / 0.0 / 0.0 / 0.1 | 0.1 | 0 | none | none | -7 / -11 / -14 | 0.35 / 0.40 / 0.66 / 0.33 |

### 3.8 When the ball meets and leaves the hands (BallPlay-M, seconds)

| clip | events |
|---|---|
| catch_012 | bounces 0.12, met 0.68, flag 0.73, both hands (bounce pass) |
| catch_013 | met 0.63, flag 0.67, both |
| catch_014 | bounces 0.08, met 0.68, flag 0.73, both (bounce pass) |
| catch_015 | met 0.40, flag 0.45, both |
| catch_016 | met 0.53, flag 0.55, both |
| catch_017 | met 0.50, flag 0.53, both |
| catch_018 | met 0.58, flag 0.67, overhead |
| catch_019 | met 0.53, flag 0.55, both |
| catch_020 | met 0.47, flag 0.50, both |
| catch_021 | met 0.58, flag 0.62, right hand first |
| catch_022 | met 0.58, flag 0.60, right hand alone, reaching wide |
| catch_023 | met 0.65, flag 0.65, both, in the air |
| rebound_11 | met 0.40, flag 0.42, both, in the air between two steps |
| rebound_6 | met 0.28, flag 0.32, both |
| rebound_17 | met 0.77, flag 0.78, both hands up, left nearer |
| rebound_7 | met 0.27, flag 0.28, both, in the air |
| rebound_10 | met 0.23, flag 0.23, both |
| rebound_9 | met 0.25, flag 0.25, both |
| rebound_5 | met 0.23, flag 0.25, both, in the air |
| rebound_1 | met 0.82, flag 0.85, both, in the air 0.66 to 1.14 |
| rebound_4 | met 0.57, flag 0.60, in the air 0.34 to 0.82 |
| rebound_14 | met 0.67, flag 0.67, in the air 0.61 to 0.85 |
| run_3 | right lets go 0.23, bounce 0.30, right meets 0.50, lets go 1.08, bounce 1.18 |
| run2_3 | right 0.08, bounce 0.13, meets 0.25; lets go 0.97, bounce 1.03, meets 1.15 |
| pick2run_3 | right 0.73, bounce 0.78, meets 0.95; lets go 1.62, bounce 1.68, meets 1.78 |
| pick2rrun_2 | right 1.08, bounce 1.13, meets 1.32; lets go 2.00, bounce 2.05, meets 2.12 |
| lrun_1 | right 0.17, bounce 0.27, meets 0.47; lets go 1.25, bounce 1.37, meets 1.62 |
| rturnover_30 | right 0.60, bounce 0.63, right 0.72; right lets go 1.38, bounce 1.48, **left** meets 1.63 |
| llegturn_35 | right 0.10, bounce 0.18, right 0.35; right 0.82, bounce 0.85, **left** 0.93; left 1.43, bounce 1.52, **right** 1.63 |
| layup_001_001 | right lets go 0.65, bounce 0.72, meets 0.87; lets go at the rim 2.13, right hand |
| layup_013_008 | right lets go 0.43, bounce 0.52, both meet 0.65; lets go 2.13, left hand |
| layup_007_019 | right lets go 0.28, bounce 0.33, meets 0.37; lets go 2.08, left hand |
| shot_001 / shot_003 / shot_005 | ball in hands from the start; let go 0.98 / 0.85 / 1.03 |
| dribble2shot | right lets go 0.42, bounce 0.50, meets 0.73; shot let go 2.43; ball comes back 3.22 |
| pass_001 | both hands, let go 0.32 |

Raw output for all 70 files: `work/07-researcher/measured-ballplay.txt`.

## 4. What one sees, and what is wrong

Seen on the strips in `work/07-researcher/strips/`. Every BallPlay-M name in short form is a file ending in that name, full names in 3. The full name of each `rebound_N` in this section starts with `002_025pickle_`.

| clip | what happens; head and arms | wrong with it | before and after the usable part |
|---|---|---|---|
| catch_013 | Stands, left foot ahead. Arms rise from the hips from about 0.3 s, both hands out at chest height, ball met, drawn in to the belly while the right foot steps up. Head turns from 26° left to 25° right of the hips. | nothing seen | before: 0.6 s waiting. After: stands holding it. No shot or dribble |
| catch_017 | As 013, higher ball. Left foot steps forward after the catch, then the right. | nothing seen | after: stands holding it |
| catch_016 | Starts turned side-on, meets the ball at head height, steps round and forward with it, 1.0 m/s at most. | nothing seen | after: still slowly moving, holding it |
| catch_012, 014 | Bounce passes, taken low to the belly, small step. | nothing seen | after: holds it |
| catch_015, 018, 019, 020 | High, overhead, short and quite still. | 019 is only 0.95 s | after: holds it |
| catch_021, 022 | Right hand first; 022 is one hand, wide, with a crouch. | not two-handed | after: holds it |
| catch_023 | Jumps for it, both hands overhead. | a high pass or a rebound, can't tell | lands and holds it |
| rebound_11 | Runs in at 2.8 m/s, both arms come up in front from 0.1 s, eyes up, meets the ball over his forehead in the air, lands left 0.50 then right 0.68, sinks deep, pulls the ball to the belly, stands. | ball falls from 3.6 m (1.90 m man), so not a pass thrown at him | starts mid-run, 0.4 s before the catch. After: stands in a stride, holding it |
| rebound_6 | Same at 3.0 m/s, ball met with right foot down, lands left 0.49, right 0.67. | same | only 0.28 s before the catch |
| rebound_17 | Longest run-in, 0.77 s: walks, reaches 2.8 m/s, jumps off the right foot, lands left 0.82, right 1.05. | same; still at 0.8 m/s at the end | speeds up inside the clip |
| rebound_7, 10, 9, 5 | Same at 2.1 to 2.4 m/s. | 9 and 5 are short | 0.23 to 0.27 s before the catch |
| 102_19 | Stands, left foot ahead, head 46° to the right. Hands go out to his right at up to 4 m/s, stop and close to 0.24 m at 0.20 s at chest height, draw in and cross to the left with the hands still 0.22 to 0.25 m apart until 0.53 s. Head swings to 27° left by 0.35 s. The hands part from 0.55 s and the left one goes down fast at 0.75 to 0.85 s. Runs off, 3.9 m/s at the end. | no ball. CMU calls it "FeintRightMoveLeft", so the catch is read from the hands | only 0.2 s before the catch. Ends in the run |
| 102_18 | The mirror: hands out to his left, close to 0.24 m at 0.20 s, held till 0.28 to 0.30 s, brought across to the right by 0.6 s, right hand goes down fast at 0.72 to 0.85 s. Head swings to 53° right by 0.43 s. | no ball. Labelled "FeintLeftMoveRight" | same |
| 143_20, 143_22 | Football. Two-hand catches at belly, chest and head height, then a throw. 143_22 also runs after one ball. | no ball; no basketball; 60 a second; hands get as close as 1 cm, so the hand test does not fit | after: throws it |
| 86_14, 8.0 to 10.6 | Stands with the feet level. Hands part to 0.48 m at 8.3, reach out in front to 1.33 m high at 8.7, close to 0.23 m at 8.80 (0.20 at 8.85), draw in and down to 0.93 m at 9.15, stay 0.23 to 0.28 m apart. Knees bend, hands rise, part from 9.78, right hand goes up to 1.82 m, left stays at 1.4 m. Off the floor 9.82 to 10.05, both feet land together. Head faces front all the way. | no ball. A low hop (0.23 s). Catch to jump is 1.0 s, so no hurry in it | before: a clap at 7.7, a shot at 6.2. After: hands drop, he waits for the next ball |
| 86_14, 11.6 to 13.8 | The same again: hands open 0.40 m, close to 0.26 at 12.15, hop 13.09 to 13.33. | same; catch to jump 0.95 s | after: a step, then waits |
| 86_14, 15 to 20 | A third catch, hands closing about 15.5 to 15.6, then he walks off dribbling with the right hand from about 16.1. | no ball; walking pace, 0.8 m/s | before: stands |
| shot_001, 003, 005 | Stands holding the ball, dips, jumps (0.39 to 0.45 s in the air), lets go near the top. | no catch | after: lands on both feet, arms come down |
| dribble2shot | One right-hand dribble at 2.5 m/s, gathers about 1.4 s, stops, jump shot in the air 2.15 to 2.56. | no catch before it | after: walks and catches his own ball at 3.22 |
| 06_14, 06_15, 124_03, 124_04, 124_05 | Shots after a dribble or from standing. 124_05 and 06_14 are in use now. | no ball, no catch | 124 clips begin and end standing |
| run_3 | Right-hand dribble at 2.7 to 3.2 m/s, two full dribbles nearly. Trunk leans forward, left arm bent at the side, head up. | 1.33 s only | starts and ends mid-run |
| run2_3, pick2run_3 | Same from a slow start (2.8 and 2.2 m/s at the end). | short | ends mid-run |
| pick2rrun_2, lrun_1 | The same bending to the right (2.1 m/s) and to the left (2.6 down to 1.7). Right hand in both. | nothing seen | end mid-run |
| rturnover_30 | Dribbles right, turns his back round, ball goes from right to left at 1.4 to 1.6 s. | bent low, 1.2 to 2.0 m/s | goes on with the left for 0.6 s |
| llegturn_35 | Between the legs, right to left, turn, left to right. | same | ends in the right hand |
| pick2back_7, lleg_2, lleg_008 | Hand changes nearly on the spot. | not on the move | ends holding |
| 102_05, 06, 07 | Runs at 3.8 to 4.6 m/s. In 06 and 07 the right hand stays in front and goes up and down, the left swings back. In 05 the hand is not clear. | no ball; under 1.2 s | start and end mid-run |
| 102_01, 02, 03, 13, 17, 30, 31, 32, 33 | Same, right hand by the arms, from standing or a jog up to 3 to 4 m/s. 01 and 30 start with the hands 0.27 to 0.34 m apart. | no ball | end mid-run |
| 102_04, 08, 14, 16 | Left hand out for part or all of it. Whether the ball changes hands can't be told for certain. | no ball | end mid-run |
| 102_11, 12, 15 | A full spin on the run, 1.8 to 3.5 m/s, hands seem to change. | no ball, change is a guess | end mid-run |
| 102_20, 21 | Holds the ball (hands 0.18 to 0.27 m), shot fake, breaks away at 3.6 m/s. | no catch, no ball | starts holding |
| 102_10 | "RunningNoBall". Both arms swing alike. The comparison for the runs above. | none | |
| 06_02, 03, 05 | Right-hand dribble walking, 1.3 to 1.5 m/s. | no ball | |
| 06_04 | **Left**-hand dribble walking, 1.1 to 1.5 m/s, 4 strides. | no ball | |
| 06_06 to 06_12 | Backwards, sideways, with turns; 06_12 has a crossover on the turn. Walking pace, right hand mostly. | no ball | |
| layup_001_001 | Right-hand dribble, gathers at 0.87, steps right 1.21, left 1.71, jumps off the left foot at 2.04, right knee up, right arm straight, lets go 2.13, lands left 2.38, right 2.41. Head looks up from 1.2 s. | slow: 2.4 m/s at most | starts mid-dribble at 1.9 m/s; ends standing, arm still up |
| layup_013_008, 007_019 | Spin, then a left-hand lay-up, in the air about 0.5 s. | 007_019 stops at the landing | start mid-dribble |
| 124_06 | Lay-up, 3.3 m/s, jumps 3.09 to 3.77. In use now. | no ball | starts and ends standing |
| rebound_1 | Two slow steps, crouches, jumps off the right foot, both hands up, ball met 0.82 on the way down, lands left 1.14 and right 1.18, pulls it to the belly. Eyes up. | one man alone, nobody to box out | starts standing; ends holding |
| rebound_4 | Same, in the air 0.34 to 0.82, one hand (left) reaches first. | starts bent, already moving | ends holding |
| rebound_14 | Lower jump (0.24 s). | small jump | ends moving, 0.7 m/s |
| pass_001 | Stands feet level, ball from the belly up to the chin and out with both hands, let go at 0.32 at about face height. | goes upwards, no step, 0.83 s | starts holding; ends arms down |

## 5. Turned down

51 different clips, all looked at:

| clips | why |
|---|---|
| BallPlay-M `001_022` pick_5 | walks and picks the ball up off the floor |
| `002_015` rebound_002, 005, 007, 009, 012, 014; `002_022` rebound_7, 9, 11; `002_023` rebound_6 | feet on the floor, or one hand |
| `002_025` rebound_2, 3 | the clip begins when he is already in the air |
| `002_025` rebound_13, 15, 18 | short, or weaker copies of the ones kept |
| CMU 102_22 to 102_28 | defence, no ball |
| 102_29 | pivots holding the ball, no catch |
| 102_09 | a standing pose for setting up |
| 06_13 | 41 s of low free-style dribbling on the spot |
| 15_12 | 75 s of acted-out odd jobs; the "lay-up" and "pass" are mimed standing |
| 22_22 to 22_25, 23_22 to 23_25 | catches keys or a wallet while walking; the catch is at the very edge or not to be seen |
| 141_10, 141_11, 141_28 | feet tilted, broken |
| 33_01, 33_02, 34_01, 34_02 | football, one-handed throws, nothing better than 143 |
| 111_33, 113_24, 79_91, 124_12 | other throws; 124_12 is an underhand toss |
| 13_10, 13_12, 14_07, 14_08, 14_09 | reaching up on tiptoe or small hops, no ball, no rebound |

8 files are the same recording as another one: `lrun_2` = `lrun_1`, `pick2rrun_3` = `pick2rrun_2`, `run_4` = `run_3`, `run2_5` = `run2_3`, `006_014 shot_001` = `shot_003`, `023pickle_layup_7` = `layup_007_019`, `layup_001_006` = `layup_001_001`, `042 rturnover_30` = `040 rturnover_30`.

## 6. Not usable (terms don't allow a sold game; none opened, nothing saved)

| source | words or what is known |
|---|---|
| PhysHOI BallPlay: back dribble, pass, rebound, toss and more, 25 pictures a second from video | "only may be used or intended for use non-commercially", LICENSE.txt in https://github.com/wyhuai/PhysHOI |
| AMASS, LaFAN1, Bandai Namco, SFU | non-commercial according to motion brief 11; I did not read these terms again |

## 7. Not opened

| what | why |
|---|---|
| The rest of BallPlay-M | not released: the README has it as "full dataset coming soon", box not ticked. The paper (arXiv 2408.15270v2) lists 12 catches, 31 rebounds, 59 dribbles, 23 shots, 10 passes and 19 lay-ups |
| 42 BallPlay-M `001_` pick files | picking the ball up off the floor; fetched, not drawn |
| HDM05, 14 cut "throwBasketball" clips (CC BY-SA 3.0 according to brief 11) | site refuses this machine |
| SimTK "Motion capture of basketball layup and of volleyball dive", https://simtk.org/projects/mocap-1-basket | host blocked; I saw no terms for the data |
| Anderson Rohr free pack 09, basketball, 23 clips | gumroad blocked; terms known from brief 11 only |
| Paid packs on TurboSquid, CGTrader, Fab | seen in a search only |
| CMU 78_xx | the index shows them as the same clips as 102 |
| CMU 26 to 41 "basketball signals" | referee signs |
| CMU 144 "blocks" | martial arts |

## 8. Is the ball in the hands? What can be measured

| | hands apart, m |
|---|---|
| BallPlay-M, ball held in both hands after a catch, end of clip | 0.29 to 0.40 |
| CMU 102_20 and 102_21, holding | middle value 0.23 and 0.20 |
| CMU 102_30 and 102_32, holding at the start | 0.27 to 0.28 |
| 102_19, 0.18 to 0.53 s | 0.22 to 0.25 |
| 102_18, 0.18 to 0.75 s | 0.21 to 0.27 |
| 86_14, 8.80 to 9.55 s | 0.20 to 0.28 |
| CMU 102_10, running without a ball | 0.31 to 0.61, middle value 0.50 |

A man's knuckles sit differently in the two sources, so the numbers of one can't be used for the other.

Hand test for a dribble: in 102_10 both hands swing from 0.33 m behind the chest to 0.16 m in front. In the runs marked "right hand" the left one swings back to about 0.4 m behind and the right one stays in front or at the side.

## 9. How sure

- Sure: BallPlay-M catch, let-go and bounce times, to one or two pictures (0.02 to 0.03 s), because the ball is recorded. The rates marked true in section 2.
- Likely: the catches in 102_19, 102_18 and 86_14. They rest on the hands only. 86_14 is helped by its label, "shooting basketball".
- Likely, less sure: which hand dribbles in the 102 runs. A guess: hand changes in 102_08, 11, 12, 14, 15, 16.
- Not checked: whether the man in BallPlay-M is one or more people (all files have the same leg length); finger positions; the BallPlay-M head beyond a test of two clips, where the turn was right to 3.4°.
- Strips are 12 pictures each. In the long football files (33, 34) and 15_12 things may have been missed between pictures.
