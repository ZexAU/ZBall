# Shot calibration tables

Made by `npm run calibrate` on 2026-12-14. Every number here is measured from the game's real physics:
one shot at every aim point on a 2.5 cm grid from every spot, then exact sums over that make map.
Re-run after changing anything that moves the ball in flight or off the rim.

Tuning it was made with: release angles 58° near, 49° far, min entry 42°, max apex 5.6 m, spin 19 rad/s, drag 0.0147, rim bounce 0.76, rim grip 1, board bounce 0.92, aim depth 0.03 m.

## 1. What the current shot quality slider produces

Straight-on jump shot (released 3.3 m high), meter bias 0, aim spread as in `basketAim()`: (1 - quality) x 32 cm long, 0.6 of that across. Quality 1 is a green release today; quality 0.7 is the default when there is no meter.

| distance | q 1 | q 0.95 | q 0.9 | q 0.85 | q 0.8 | q 0.7 | q 0.6 | q 0.5 | q 0.4 | q 0.3 | q 0.2 | q 0 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.75 m | 100% | 100% | 100% | 100% |  99% |  92% |  81% |  70% |  60% |  52% |  45% |  35% |
| 1.5 m | 100% | 100% | 100% | 100% |  98% |  86% |  70% |  57% |  47% |  39% |  34% |  26% |
| 2.5 m | 100% | 100% | 100% |  99% |  96% |  82% |  66% |  53% |  43% |  36% |  30% |  23% |
| 3.5 m | 100% | 100% | 100% |  99% |  96% |  80% |  63% |  49% |  39% |  32% |  27% |  21% |
| 4.5 m | 100% | 100% | 100% |  99% |  95% |  77% |  59% |  45% |  35% |  29% |  24% |  18% |
| 5.5 m | 100% | 100% | 100% |  97% |  90% |  71% |  53% |  40% |  31% |  25% |  21% |  16% |
| 6.25 m | 100% | 100% | 100% |  99% |  94% |  76% |  58% |  44% |  35% |  28% |  23% |  17% |
| 6.75 m | 100% | 100% | 100% |  99% |  93% |  72% |  53% |  39% |  30% |  24% |  20% |  15% |
| 7.5 m | 100% | 100% | 100% |  96% |  88% |  68% |  50% |  38% |  29% |  23% |  19% |  14% |
| 8.5 m | 100% | 100% | 100% |  99% |  93% |  74% |  54% |  40% |  31% |  24% |  20% |  15% |
| 10 m | 100% | 100% | 100% |  97% |  90% |  69% |  50% |  36% |  28% |  22% |  18% |  13% |

## 2. Aim spread needed for a wanted make chance

The inverse, which is what the stats model uses: for each distance, the long spread (cm, 1 standard deviation; across is 0.6 of it) that makes the target share of straight-on jump shots. In brackets, the shot quality that gives that spread in the current formula (negative means the slider cannot reach it today).

| distance |  95% |  90% |  80% |  70% |  60% |  50% |  40% |  30% |  20% |  10% |   5% |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.75 m | 8.6 (0.73) | 10.3 (0.68) | 13.2 (0.59) | 16.1 (0.50) | 19.2 (0.40) | 23.1 (0.28) | 28.3 (0.12) | 36.1 (-0.13) | 49.2 (-0.54) | 77.0 (-1.41) | 114.0 (-2.56) |
| 1.5 m | 7.4 (0.77) | 8.7 (0.73) | 10.8 (0.66) | 12.9 (0.60) | 15.2 (0.52) | 18.2 (0.43) | 22.1 (0.31) | 28.4 (0.11) | 39.8 (-0.24) | 65.2 (-1.04) | 98.4 (-2.07) |
| 2.5 m | 6.8 (0.79) | 8.0 (0.75) | 10.0 (0.69) | 12.0 (0.63) | 14.1 (0.56) | 16.8 (0.47) | 20.4 (0.36) | 25.9 (0.19) | 36.1 (-0.13) | 59.4 (-0.86) | 90.2 (-1.82) |
| 3.5 m | 6.7 (0.79) | 7.8 (0.76) | 9.6 (0.70) | 11.4 (0.64) | 13.4 (0.58) | 15.7 (0.51) | 18.9 (0.41) | 23.7 (0.26) | 32.7 (-0.02) | 54.2 (-0.69) | 82.6 (-1.58) |
| 4.5 m | 6.5 (0.80) | 7.5 (0.77) | 9.1 (0.71) | 10.7 (0.66) | 12.5 (0.61) | 14.7 (0.54) | 17.5 (0.45) | 21.7 (0.32) | 29.6 (0.08) | 48.9 (-0.53) | 74.8 (-1.34) |
| 5.5 m | 5.3 (0.83) | 6.4 (0.80) | 8.1 (0.75) | 9.7 (0.70) | 11.5 (0.64) | 13.5 (0.58) | 16.0 (0.50) | 19.8 (0.38) | 26.6 (0.17) | 44.6 (-0.39) | 69.5 (-1.17) |
| 6.25 m | 6.2 (0.81) | 7.2 (0.77) | 8.9 (0.72) | 10.6 (0.67) | 12.4 (0.61) | 14.5 (0.55) | 17.2 (0.46) | 21.3 (0.33) | 28.7 (0.10) | 47.1 (-0.47) | 72.4 (-1.26) |
| 6.75 m | 5.9 (0.82) | 6.9 (0.78) | 8.4 (0.74) | 9.9 (0.69) | 11.5 (0.64) | 13.3 (0.58) | 15.7 (0.51) | 19.2 (0.40) | 25.5 (0.20) | 42.9 (-0.34) | 67.5 (-1.11) |
| 7.5 m | 5.1 (0.84) | 6.1 (0.81) | 7.7 (0.76) | 9.3 (0.71) | 10.9 (0.66) | 12.9 (0.60) | 15.3 (0.52) | 18.8 (0.41) | 24.9 (0.22) | 41.0 (-0.28) | 64.0 (-1.00) |
| 8.5 m | 6.0 (0.81) | 7.0 (0.78) | 8.6 (0.73) | 10.1 (0.68) | 11.8 (0.63) | 13.6 (0.57) | 16.0 (0.50) | 19.5 (0.39) | 25.7 (0.20) | 42.1 (-0.32) | 65.4 (-1.04) |
| 10 m | 5.3 (0.83) | 6.3 (0.80) | 7.9 (0.75) | 9.4 (0.71) | 10.9 (0.66) | 12.7 (0.60) | 15.0 (0.53) | 18.2 (0.43) | 23.6 (0.26) | 38.1 (-0.19) | 59.7 (-0.87) |

## 3. How forgiving the rim is from each spot

The make region of the aim grid: its area, and the shortest and longest dead-straight aims (no side error) that still went in. Bigger = more forgiving. The make region is not always one piece: from straight on, aims far long can bank in off the glass, so the longest make can sit well past a gap of misses. "No makes" means the release solver cannot find a flight from there (a set shot released below the rim from 0.75 m), not that the rim is closed.

| spot | 0°, 3.3 m | 45°, 3.3 m | 85°, 3.3 m | 0°, 2.4 m | 45°, 2.4 m | 85°, 2.4 m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.75 m | 2669 cm², -15 to 90 cm | 2506 cm², -15 to 28 cm | 1850 cm², -15 to 28 cm | no makes | no makes | 425 cm², only off-line |
| 1.5 m | 2050 cm², -18 to 90 cm | 1981 cm², -15 to 30 cm | 1325 cm², -18 to 15 cm | 2819 cm², -10 to 90 cm | 2819 cm², -10 to 33 cm | 2094 cm², -10 to 33 cm |
| 2.5 m | 1738 cm², -18 to 85 cm | 1538 cm², -8 to 18 cm | 756 cm², -18 to 28 cm | 1975 cm², -13 to 90 cm | 1856 cm², -13 to 18 cm | 1231 cm², -13 to 30 cm |
| 3.5 m | 1469 cm², -18 to 75 cm | 1350 cm², -10 to 15 cm | 588 cm², -18 to 13 cm | 1675 cm², -15 to 88 cm | 1481 cm², -8 to 33 cm | 756 cm², -8 to 18 cm |
| 4.5 m | 1219 cm², -18 to 75 cm | 1206 cm², -10 to 15 cm | 581 cm², -10 to 15 cm | 1456 cm², -13 to 80 cm | 1244 cm², -13 to 15 cm | 506 cm², -15 to 15 cm |
| 5.5 m | 1081 cm², -18 to 70 cm | 1088 cm², -8 to 15 cm | 481 cm², -8 to 15 cm | 1081 cm², -15 to 73 cm | 1113 cm², -5 to 15 cm | 538 cm², -15 to 30 cm |
| 6.25 m | 1150 cm², -18 to 73 cm | 1150 cm², -8 to 15 cm | 544 cm², -8 to 15 cm | 869 cm², -15 to 75 cm | 975 cm², -3 to 15 cm | 444 cm², -8 to 15 cm |
| 6.75 m | 1038 cm², -8 to 70 cm | 1031 cm², -8 to 15 cm | 488 cm², -8 to 15 cm | 1025 cm², -15 to 78 cm | 1044 cm², -8 to 15 cm | 494 cm², -8 to 15 cm |
| 7.5 m | 925 cm², -5 to 70 cm | 1019 cm², -5 to 15 cm | 456 cm², -5 to 13 cm | 1006 cm², -15 to 75 cm | 1019 cm², -5 to 15 cm | 494 cm², -5 to 15 cm |
| 8.5 m | 956 cm², -18 to 73 cm | 1050 cm², -8 to 15 cm | off court | 906 cm², -15 to 75 cm | 956 cm², -5 to 13 cm | off court |
| 10 m | 819 cm², -5 to 70 cm | 913 cm², -5 to 15 cm | off court | 869 cm², -15 to 70 cm | 1006 cm², -3 to 15 cm | off court |

## 4. Angle and release height at the default quality (0.7)

Same spread from different spots. Angle 0 is straight on, 85 is nearly level with the rim (the corner three is about here). A set shot is released 2.4 m high.

| distance | 0°, 3.3 m | 45°, 3.3 m | 85°, 3.3 m | 0°, 2.4 m | 45°, 2.4 m | 85°, 2.4 m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.75 m |  92% |  91% |  91% |   0% |   0% |   0% |
| 1.5 m |  86% |  87% |  85% |  91% |  92% |  91% |
| 2.5 m |  82% |  77% |  77% |  86% |  83% |  83% |
| 3.5 m |  80% |  79% |  75% |  81% |  73% |  74% |
| 4.5 m |  77% |  76% |  77% |  78% |  69% |  68% |
| 5.5 m |  71% |  70% |  69% |  72% |  69% |  70% |
| 6.25 m |  76% |  74% |  74% |  64% |  60% |  63% |
| 6.75 m |  72% |  72% |  71% |  72% |  71% |  69% |
| 7.5 m |  68% |  66% |  65% |  69% |  68% |  68% |
| 8.5 m |  74% |  74% | off court |  65% |  65% | off court |
| 10 m |  69% |  67% | off court |  63% |  64% | off court |

## 5. The model's chances, delivered through this map

makeChance() for a 7 m three by three-point rating, and in brackets the long aim spread (cm) the 6.75 m straight-on map needs to deliver it. "Defender 2 m" is a green with a defender 2 m away at release.

| rating | open green | defender 3 m | defender 2 m | defender 1 m | just off green, open | half off, open | worst, open |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 99 |  95% (5.9) |  93% (6.4) |  60% (11.4) |  24% (22.2) |  68% (10.2) |  29% (19.7) |   7% (53.7) |
| 85 |  95% (5.9) |  93% (6.4) |  57% (12.0) |  20% (25.2) |  68% (10.2) |  29% (19.7) |   7% (53.7) |
| 75 |  95% (5.9) |  92% (6.4) |  55% (12.5) |  18% (27.8) |  68% (10.2) |  29% (19.7) |   7% (53.7) |
| 60 |  90% (6.9) |  85% (7.7) |  33% (18.0) |   7% (52.7) |  50% (13.4) |  16% (30.1) |   4% (82.7) |
| 45 |  81% (8.3) |  72% (9.6) |  17% (29.4) |   3% (92.9) |  32% (18.3) |   8% (49.0) |   2% (123.3) |
