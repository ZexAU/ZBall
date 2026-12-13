# Shot calibration tables

Made by `npm run calibrate` on 2026-12-13. Every number here is measured from the game's real physics:
one shot at every aim point on a 2.5 cm grid from every spot, then exact sums over that make map.
Re-run after changing anything that moves the ball in flight or off the rim.

Tuning it was made with: release angles 58° near, 49° far, min entry 42°, max apex 5.6 m, spin 19 rad/s, drag 0.013, rim bounce 0.7, rim grip 0.5, board bounce 0.85, aim depth 0.03 m.

## 1. What the current shot quality slider produces

Straight-on jump shot (released 3.3 m high), meter bias 0, aim spread as in `basketAim()`: (1 - quality) x 32 cm long, 0.6 of that across. Quality 1 is a green release today; quality 0.7 is the default when there is no meter.

| distance | q 1 | q 0.95 | q 0.9 | q 0.85 | q 0.8 | q 0.7 | q 0.6 | q 0.5 | q 0.4 | q 0.3 | q 0.2 | q 0 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.75 m | 100% | 100% | 100% | 100% |  99% |  94% |  84% |  73% |  63% |  55% |  48% |  37% |
| 1.5 m | 100% | 100% | 100% | 100% |  98% |  86% |  72% |  59% |  49% |  41% |  35% |  27% |
| 2.5 m | 100% | 100% | 100% |  99% |  96% |  82% |  66% |  53% |  44% |  37% |  31% |  24% |
| 3.5 m | 100% | 100% | 100% |  97% |  91% |  73% |  57% |  45% |  37% |  30% |  26% |  20% |
| 4.5 m | 100% | 100% | 100% |  99% |  94% |  76% |  59% |  45% |  36% |  29% |  24% |  18% |
| 5.5 m | 100% | 100% | 100% |  99% |  93% |  75% |  56% |  43% |  33% |  27% |  23% |  17% |
| 6.25 m | 100% | 100% | 100% |  97% |  89% |  68% |  50% |  37% |  29% |  23% |  19% |  15% |
| 6.75 m | 100% | 100% | 100% |  97% |  89% |  68% |  49% |  36% |  28% |  22% |  19% |  14% |
| 7.5 m | 100% | 100% | 100% |  99% |  93% |  71% |  52% |  38% |  29% |  23% |  19% |  14% |
| 8.5 m | 100% | 100% | 100% |  99% |  95% |  75% |  56% |  42% |  32% |  26% |  21% |  16% |
| 10 m | 100% | 100% | 100% |  97% |  88% |  66% |  47% |  34% |  26% |  20% |  17% |  12% |

## 2. Aim spread needed for a wanted make chance

The inverse, which is what the stats model uses: for each distance, the long spread (cm, 1 standard deviation; across is 0.6 of it) that makes the target share of straight-on jump shots. In brackets, the shot quality that gives that spread in the current formula (negative means the slider cannot reach it today).

| distance |  95% |  90% |  80% |  70% |  60% |  50% |  40% |  30% |  20% |  10% |   5% |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.75 m | 9.0 (0.72) | 10.8 (0.66) | 14.0 (0.56) | 17.0 (0.47) | 20.4 (0.36) | 24.5 (0.23) | 30.0 (0.06) | 38.1 (-0.19) | 51.6 (-0.61) | 80.2 (-1.51) | 118.4 (-2.70) |
| 1.5 m | 7.5 (0.77) | 8.8 (0.73) | 11.0 (0.66) | 13.2 (0.59) | 15.7 (0.51) | 18.8 (0.41) | 23.0 (0.28) | 29.6 (0.08) | 41.4 (-0.29) | 67.4 (-1.11) | 101.4 (-2.17) |
| 2.5 m | 6.6 (0.79) | 7.8 (0.75) | 9.9 (0.69) | 11.9 (0.63) | 14.2 (0.56) | 17.0 (0.47) | 20.7 (0.35) | 26.6 (0.17) | 37.5 (-0.17) | 62.0 (-0.94) | 94.2 (-1.94) |
| 3.5 m | 5.4 (0.83) | 6.5 (0.80) | 8.4 (0.74) | 10.2 (0.68) | 12.2 (0.62) | 14.6 (0.54) | 17.8 (0.44) | 22.6 (0.29) | 31.8 (0.01) | 54.5 (-0.70) | 84.3 (-1.63) |
| 4.5 m | 6.2 (0.81) | 7.3 (0.77) | 9.0 (0.72) | 10.7 (0.67) | 12.5 (0.61) | 14.7 (0.54) | 17.6 (0.45) | 21.8 (0.32) | 29.9 (0.07) | 50.8 (-0.59) | 79.1 (-1.47) |
| 5.5 m | 6.0 (0.81) | 7.1 (0.78) | 8.8 (0.73) | 10.4 (0.68) | 12.1 (0.62) | 14.2 (0.56) | 16.8 (0.47) | 20.8 (0.35) | 28.2 (0.12) | 48.2 (-0.51) | 75.5 (-1.36) |
| 6.25 m | 5.2 (0.84) | 6.2 (0.81) | 7.8 (0.75) | 9.4 (0.71) | 11.0 (0.66) | 12.9 (0.60) | 15.2 (0.52) | 18.7 (0.42) | 25.0 (0.22) | 43.4 (-0.36) | 69.7 (-1.18) |
| 6.75 m | 5.2 (0.84) | 6.2 (0.81) | 7.8 (0.76) | 9.2 (0.71) | 10.8 (0.66) | 12.6 (0.61) | 14.9 (0.53) | 18.2 (0.43) | 24.3 (0.24) | 42.3 (-0.32) | 68.7 (-1.15) |
| 7.5 m | 5.9 (0.81) | 6.9 (0.79) | 8.4 (0.74) | 9.8 (0.69) | 11.3 (0.65) | 13.1 (0.59) | 15.4 (0.52) | 18.7 (0.42) | 24.5 (0.23) | 41.2 (-0.29) | 65.9 (-1.06) |
| 8.5 m | 6.4 (0.80) | 7.4 (0.77) | 8.9 (0.72) | 10.4 (0.67) | 12.1 (0.62) | 14.0 (0.56) | 16.5 (0.48) | 20.2 (0.37) | 27.0 (0.16) | 45.7 (-0.43) | 71.9 (-1.25) |
| 10 m | 5.2 (0.84) | 6.1 (0.81) | 7.6 (0.76) | 9.0 (0.72) | 10.5 (0.67) | 12.2 (0.62) | 14.3 (0.55) | 17.4 (0.46) | 22.6 (0.29) | 37.2 (-0.16) | 60.2 (-0.88) |

## 3. How forgiving the rim is from each spot

The make region of the aim grid: its area, and the shortest and longest dead-straight aims (no side error) that still went in. Bigger = more forgiving. The make region is not always one piece: from straight on, aims far long can bank in off the glass, so the longest make can sit well past a gap of misses. "No makes" means the release solver cannot find a flight from there (a set shot released below the rim from 0.75 m), not that the rim is closed.

| spot | 0°, 3.3 m | 45°, 3.3 m | 85°, 3.3 m | 0°, 2.4 m | 45°, 2.4 m | 85°, 2.4 m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.75 m | 2863 cm², -15 to 90 cm | 2800 cm², -15 to 18 cm | 2050 cm², -15 to 25 cm | no makes | no makes | 413 cm², only off-line |
| 1.5 m | 2169 cm², -15 to 90 cm | 1950 cm², -15 to 18 cm | 1363 cm², -10 to 18 cm | 2663 cm², -10 to 90 cm | 2806 cm², -10 to 33 cm | 1806 cm², -10 to 33 cm |
| 2.5 m | 1894 cm², -18 to 90 cm | 1569 cm², -15 to 15 cm | 944 cm², -18 to 15 cm | 2169 cm², -13 to 90 cm | 1981 cm², -13 to 18 cm | 1000 cm², -13 to 18 cm |
| 3.5 m | 1563 cm², -18 to 85 cm | 1313 cm², -18 to 15 cm | 613 cm², -18 to 15 cm | 1819 cm², -15 to 90 cm | 1606 cm², -13 to 30 cm | 800 cm², -8 to 15 cm |
| 4.5 m | 1394 cm², -18 to 85 cm | 1225 cm², -10 to 15 cm | 613 cm², -10 to 15 cm | 1538 cm², -15 to 88 cm | 1419 cm², -13 to 15 cm | 594 cm², -15 to 15 cm |
| 5.5 m | 1281 cm², -18 to 78 cm | 1119 cm², -8 to 15 cm | 531 cm², -8 to 15 cm | 1319 cm², -15 to 88 cm | 1244 cm², -13 to 18 cm | 513 cm², -15 to 15 cm |
| 6.25 m | 1131 cm², -5 to 80 cm | 1094 cm², -5 to 13 cm | 488 cm², -5 to 13 cm | 1200 cm², -8 to 80 cm | 1231 cm², -8 to 15 cm | 531 cm², -8 to 15 cm |
| 6.75 m | 1113 cm², -18 to 78 cm | 1044 cm², -5 to 15 cm | 456 cm², -5 to 15 cm | 1044 cm², -18 to 78 cm | 1081 cm², -5 to 15 cm | 469 cm², -5 to 15 cm |
| 7.5 m | 1013 cm², -8 to 78 cm | 1081 cm², -8 to 15 cm | 506 cm², -8 to 15 cm | 1025 cm², -15 to 78 cm | 1044 cm², -5 to 15 cm | 438 cm², -5 to 15 cm |
| 8.5 m | 1175 cm², -18 to 78 cm | 1038 cm², -10 to 15 cm | off court | 1056 cm², -18 to 78 cm | 1050 cm², -8 to 15 cm | off court |
| 10 m | 869 cm², -18 to 78 cm | 969 cm², -5 to 30 cm | off court | 913 cm², -18 to 78 cm | 963 cm², -15 to 15 cm | off court |

## 4. Angle and release height at the default quality (0.7)

Same spread from different spots. Angle 0 is straight on, 85 is nearly level with the rim (the corner three is about here). A set shot is released 2.4 m high.

| distance | 0°, 3.3 m | 45°, 3.3 m | 85°, 3.3 m | 0°, 2.4 m | 45°, 2.4 m | 85°, 2.4 m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0.75 m |  94% |  93% |  91% |   0% |   0% |   0% |
| 1.5 m |  86% |  84% |  84% |  91% |  92% |  91% |
| 2.5 m |  82% |  79% |  79% |  87% |  78% |  78% |
| 3.5 m |  73% |  73% |  70% |  83% |  76% |  74% |
| 4.5 m |  76% |  76% |  76% |  79% |  75% |  70% |
| 5.5 m |  75% |  72% |  72% |  73% |  67% |  66% |
| 6.25 m |  68% |  67% |  66% |  75% |  73% |  71% |
| 6.75 m |  68% |  66% |  66% |  68% |  66% |  67% |
| 7.5 m |  71% |  71% |  72% |  64% |  66% |  66% |
| 8.5 m |  75% |  72% | off court |  70% |  68% | off court |
| 10 m |  66% |  64% | off court |  63% |  63% | off court |

## 5. The proposed model's chances, delivered through this map

makeChance() for an average shooter (ratings 70), open, by meter result, and the long spread (cm) the map says delivers it straight on.

| distance | green | edge | half off | worst |
| --- | ---: | ---: | ---: | ---: |
| 0.75 m |  78% / 14.6 cm |  66% / 18.3 cm |  39% / 30.5 cm |  18% / 56.1 cm |
| 1.5 m |  68% / 13.5 cm |  54% / 17.4 cm |  28% / 31.1 cm |  12% / 61.1 cm |
| 2.5 m |  60% / 14.1 cm |  46% / 18.5 cm |  22% / 34.8 cm |   9% / 68.7 cm |
| 3.5 m |  60% / 12.3 cm |  45% / 16.2 cm |  21% / 30.2 cm |   8% / 62.1 cm |
| 4.5 m |  58% / 12.9 cm |  43% / 16.6 cm |  20% / 29.6 cm |   8% / 60.3 cm |
| 5.5 m |  56% / 12.9 cm |  41% / 16.5 cm |  19% / 29.6 cm |   7% / 60.4 cm |
| 6.25 m |  54% / 12.0 cm |  40% / 15.4 cm |  18% / 27.2 cm |   7% / 57.4 cm |
| 6.75 m |  53% / 12.0 cm |  39% / 15.3 cm |  17% / 27.1 cm |   6% / 58.0 cm |
| 7.5 m |  49% / 13.3 cm |  35% / 17.0 cm |  15% / 30.3 cm |   6% / 61.8 cm |
| 8.5 m |  44% / 15.5 cm |  30% / 20.2 cm |  12% / 38.7 cm |   5% / 76.2 cm |
| 10 m |  31% / 16.9 cm |  20% / 22.6 cm |   8% / 45.2 cm |   3% / 86.9 cm |
