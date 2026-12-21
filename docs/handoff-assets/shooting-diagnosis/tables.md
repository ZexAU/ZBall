## A. Stationary shooter (the shooting drill, no rules)


| Scenario | Threes released | Made | 3P% of releases (95% CI) | Fouled on a miss | 3P% as the game counts it (a fouled miss is free throws, no attempt) | Model chance | Green | Avg contest | Blocked |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stat75 | 2253 | 1887 | 83.8% ±1.5 | 0% | - | 84.3% | 68.5% | 0.00 | 0.0% |
| stat75-t45 | 2216 | 1681 | 75.9% ±1.8 | 0% | - | 76.3% | 51.4% | 0.00 | 0.0% |
| stat75-t0 | 2327 | 2202 | 94.6% ±0.9 | 0% | - | 94.9% | 100.0% | 0.00 | 0.0% |
| stat75-avgdef | 2016 | 796 | 39.5% ±2.1 | 0% | - | 39.3% | 57.5% | 0.54 | 0.0% |
| stat75-r50 | 2110 | 1240 | 58.8% ±2.1 | 0% | - | 59.1% | 54.7% | 0.00 | 0.0% |
| stat75-r99 | 2279 | 2086 | 91.5% ±1.1 | 0% | - | 90.6% | 87.5% | 0.00 | 0.0% |

| Scenario | Releases | Offset from the green centre, ms (mean / sd) | Early / green / late | Meter reading minus the bot's planned hold, ms | Model chance | Model chance with the mean offset removed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| stat75 | 2253 | 12.4 / 30.0 | 6.2% / 68.5% / 25.3% | - | 84.3% | 87.7% |
| stat75-t45 | 2216 | 12.4 / 44.8 | 15.2% / 51.4% / 33.4% | - | 76.3% | 78.7% |
| stat75-t0 | 2327 | 11.4 / 0.0 | 0.0% / 100.0% / 0.0% | - | 94.9% | 94.9% |
| stat75-avgdef | 2016 | 12.2 / 30.1 | 9.4% / 57.5% / 33.1% | - | 39.3% | 39.6% |
| stat75-r50 | 2110 | 12.4 / 30.0 | 10.0% / 54.7% / 35.3% | - | 59.1% | 58.1% |
| stat75-r99 | 2279 | 12.3 / 30.0 | 2.1% / 87.5% / 10.5% | - | 90.6% | 90.9% |

| Outcome | stat75 | stat75-t45 | stat75-t0 | stat75-avgdef | stat75-r50 | stat75-r99 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Swish | 71.2% | 64.4% | 80.5% | 33.0% | 50.1% | 78.2% |
| Rim in (rim or glass first) | 12.6% | 11.5% | 14.1% | 6.4% | 8.7% | 13.3% |
| Rim out, short | 1.6% | 3.2% | 0.7% | 6.3% | 4.3% | 0.9% |
| Rim out, long | 6.7% | 7.7% | 1.8% | 23.6% | 16.0% | 3.3% |
| Rim out, left | 3.6% | 6.4% | 1.3% | 13.2% | 9.1% | 1.8% |
| Rim out, right | 3.3% | 5.1% | 1.1% | 15.1% | 9.7% | 2.1% |
| Off the board only | 0.6% | 0.9% | 0.2% | 1.2% | 0.8% | 0.3% |
| Airball (touched nothing) | 0.4% | 0.9% | 0.2% | 1.1% | 1.3% | 0.1% |
| Shots | 2253 | 2216 | 2327 | 2016 | 2110 | 2279 |

| Scenario | Meter | Shots | Share | 3P% | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| stat75 | green | 1543 | 68.5% | 95.5% | 94.9% |
| stat75 | early | 140 | 6.2% | 62.1% | 61.6% |
| stat75 | late | 570 | 25.3% | 57.4% | 61.3% |
| stat75-t45 | green | 1138 | 51.4% | 95.2% | 94.9% |
| stat75-t45 | early | 337 | 15.2% | 55.5% | 57.4% |
| stat75-t45 | late | 741 | 33.4% | 55.5% | 56.4% |
| stat75-t0 | green | 2327 | 100.0% | 94.6% | 94.9% |
| stat75-avgdef | green | 1159 | 57.5% | 51.6% | 49.7% |
| stat75-avgdef | early | 190 | 9.4% | 26.3% | 26.8% |
| stat75-avgdef | late | 667 | 33.1% | 22.2% | 24.7% |
| stat75-r50 | green | 1154 | 54.7% | 83.8% | 84.1% |
| stat75-r50 | early | 211 | 10.0% | 27.5% | 29.5% |
| stat75-r50 | late | 745 | 35.3% | 28.9% | 28.8% |
| stat75-r99 | green | 1993 | 87.5% | 95.0% | 94.9% |
| stat75-r99 | early | 47 | 2.1% | 68.1% | 61.0% |
| stat75-r99 | late | 239 | 10.5% | 66.9% | 61.2% |

| Scenario | Model chance (mean) | If no contest | If every release green | If no drift | If none of the three | Mean contest logit | Mean meter logit | Mean drift logit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stat75 | 84.3% | 84.3% | 94.9% | 84.3% | 94.9% | 0.00 | -0.77 | 0.00 |
| stat75-t45 | 76.3% | 76.3% | 94.9% | 76.3% | 94.9% | 0.00 | -1.29 | 0.00 |
| stat75-t0 | 94.9% | 94.9% | 94.9% | 94.9% | 94.9% | 0.00 | 0.00 | 0.00 |
| stat75-avgdef | 39.3% | 79.7% | 62.1% | 39.3% | 94.9% | -2.26 | -1.08 | 0.00 |
| stat75-r50 | 59.1% | 59.1% | 84.1% | 59.1% | 84.1% | 0.00 | -1.17 | 0.00 |
| stat75-r99 | 90.6% | 90.6% | 94.9% | 90.6% | 94.9% | 0.00 | -0.31 | 0.00 |

| Scenario | Unblocked shots | Rolled as a make | Went in | Rolled make, missed | Rolled miss, went in |
| --- | ---: | ---: | ---: | ---: | ---: |
| stat75 | 2253 | 83.7% | 83.8% | 0 (0.0%) | 2 (0.1%) |
| stat75-t45 | 2216 | 75.9% | 75.9% | 0 (0.0%) | 0 (0.0%) |
| stat75-t0 | 2327 | 94.6% | 94.6% | 0 (0.0%) | 1 (0.0%) |
| stat75-avgdef | 2016 | 39.3% | 39.5% | 0 (0.0%) | 4 (0.2%) |
| stat75-r50 | 2110 | 58.8% | 58.8% | 0 (0.0%) | 0 (0.0%) |
| stat75-r99 | 2279 | 91.4% | 91.5% | 0 (0.0%) | 3 (0.1%) |

| Scenario | Shots | Release speed m/s (mean ± sd) | Release angle ° (mean ± sd) | Release height m | Aim speed error m/s (mean / sd), all | same, rolled makes only | Angle error sd ° | Side error sd ° | Aim long m (mean / sd) | Aim side m (mean / sd) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stat75 | 2253 | 8.78 ± 0.22 | 49.2 ± 0.2 | 3.26 ± 0.03 | 0.017 / 0.060 | 0.004 / 0.021 | 0.08 | 0.64 | 0.05 / 0.08 | -0.00 / 0.08 |
| stat75-t45 | 2216 | 8.78 ± 0.22 | 49.2 ± 0.2 | 3.25 ± 0.05 | 0.017 / 0.070 | 0.004 / 0.021 | 0.10 | 0.82 | 0.05 / 0.10 | -0.00 / 0.10 |
| stat75-t0 | 2327 | 8.76 ± 0.21 | 49.2 ± 0.2 | 3.26 ± 0.00 | 0.007 / 0.038 | 0.004 / 0.022 | 0.06 | 0.40 | 0.04 / 0.05 | -0.00 / 0.05 |
| stat75-avgdef | 2016 | 8.81 ± 0.24 | 49.2 ± 0.2 | 3.26 ± 0.03 | 0.049 / 0.102 | 0.005 / 0.022 | 0.14 | 1.19 | 0.10 / 0.15 | 0.01 / 0.14 |
| stat75-r50 | 2110 | 8.79 ± 0.23 | 49.2 ± 0.2 | 3.26 ± 0.03 | 0.033 / 0.087 | 0.004 / 0.021 | 0.13 | 1.01 | 0.08 / 0.12 | 0.00 / 0.12 |
| stat75-r99 | 2279 | 8.77 ± 0.22 | 49.2 ± 0.2 | 3.26 ± 0.03 | 0.010 / 0.045 | 0.004 / 0.021 | 0.06 | 0.48 | 0.04 / 0.06 | 0.00 / 0.06 |

| Scenario | Roll | Shots | Went in | Closest-point long m (mean) | sd | side m (mean) | sd | Closest approach m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stat75 | rolled make | 1885 | 100.0% | 0.028 | 0.022 | -0.001 | 0.021 | 0.047 |
| stat75 | rolled miss | 368 | 0.5% | 0.053 | 0.164 | -0.008 | 0.169 | 0.272 |
| stat75-t45 | rolled make | 1681 | 100.0% | 0.028 | 0.022 | 0.001 | 0.021 | 0.047 |
| stat75-t45 | rolled miss | 535 | 0.0% | 0.023 | 0.168 | -0.015 | 0.186 | 0.280 |
| stat75-t0 | rolled make | 2201 | 100.0% | 0.028 | 0.022 | -0.000 | 0.021 | 0.048 |
| stat75-t0 | rolled miss | 126 | 0.8% | 0.005 | 0.213 | -0.008 | 0.172 | 0.295 |
| stat75-avgdef | rolled make | 792 | 100.0% | 0.029 | 0.021 | 0.000 | 0.021 | 0.048 |
| stat75-avgdef | rolled miss | 1224 | 0.3% | 0.048 | 0.165 | 0.009 | 0.170 | 0.271 |
| stat75-r50 | rolled make | 1240 | 100.0% | 0.028 | 0.022 | 0.001 | 0.021 | 0.047 |
| stat75-r50 | rolled miss | 870 | 0.0% | 0.047 | 0.162 | -0.002 | 0.178 | 0.276 |
| stat75-r99 | rolled make | 2083 | 100.0% | 0.028 | 0.021 | 0.000 | 0.021 | 0.047 |
| stat75-r99 | rolled miss | 196 | 1.5% | 0.049 | 0.156 | 0.011 | 0.181 | 0.265 |

| Scenario | Where | Threes | 3P% | Model chance |
| --- | ---: | ---: | ---: | ---: |
| stat75 | corner (6.6 to 7.2 m) | 1212 | 83.7% | 84.4% |
| stat75 | 6.75 to 7.5 m, above the break | 642 | 85.0% | 84.5% |
| stat75 | 7.5 m and more | 399 | 82.0% | 83.6% |
| stat75-t45 | corner (6.6 to 7.2 m) | 1194 | 75.5% | 76.6% |
| stat75-t45 | 6.75 to 7.5 m, above the break | 630 | 77.1% | 76.2% |
| stat75-t45 | 7.5 m and more | 392 | 74.7% | 75.4% |
| stat75-t0 | corner (6.6 to 7.2 m) | 1252 | 94.2% | 95.0% |
| stat75-t0 | 6.75 to 7.5 m, above the break | 661 | 95.9% | 95.0% |
| stat75-t0 | 7.5 m and more | 414 | 94.0% | 94.3% |
| stat75-avgdef | corner (6.6 to 7.2 m) | 1085 | 45.5% | 44.0% |
| stat75-avgdef | 6.75 to 7.5 m, above the break | 573 | 31.8% | 34.6% |
| stat75-avgdef | 7.5 m and more | 358 | 33.5% | 32.5% |
| stat75-r50 | corner (6.6 to 7.2 m) | 1139 | 57.7% | 58.7% |
| stat75-r50 | 6.75 to 7.5 m, above the break | 601 | 60.1% | 60.9% |
| stat75-r50 | 7.5 m and more | 370 | 60.0% | 57.7% |
| stat75-r99 | corner (6.6 to 7.2 m) | 1227 | 91.7% | 91.0% |
| stat75-r99 | 6.75 to 7.5 m, above the break | 650 | 91.7% | 90.4% |
| stat75-r99 | 7.5 m and more | 402 | 90.8% | 89.9% |

## B. Bot games


| Scenario | Games | Possessions | Field goal attempts | Threes share of attempts | Three attempts | Threes made | 3P% (the box score, as the tuner reads it) | Points per possession |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand (half) | 48 | 1255 | 1089 | 44% | 475 | 152 | 32.0% ±4.2 | 1.378 |
| mix-hand (full) | 48 | 1545 | 895 | 33% | 291 | 34 | 11.7% ±3.7 | 0.835 |
| mix-hand (both) | 96 | 2800 | 1984 | 39% | 766 | 186 | 24.3% ±3.0 | 1.078 |
| mix-gunner (half) | 48 | 1365 | 1335 | 60% | 798 | 232 | 29.1% ±3.2 | 1.298 |
| mix-gunner (full) | 48 | 1612 | 970 | 42% | 409 | 52 | 12.7% ±3.2 | 0.787 |
| mix-gunner (both) | 96 | 2977 | 2305 | 52% | 1207 | 284 | 23.5% ±2.4 | 1.021 |
| mix-slasher (half) | 48 | 1433 | 1164 | 24% | 275 | 100 | 36.4% ±5.7 | 1.272 |
| mix-slasher (full) | 48 | 1652 | 958 | 34% | 329 | 22 | 6.7% ±2.7 | 0.764 |
| mix-slasher (both) | 96 | 3085 | 2122 | 28% | 604 | 122 | 20.2% ±3.2 | 1.000 |
| games-half | 32 | 1663 | 1458 | 42% | 607 | 196 | 32.3% ±3.7 | 1.375 |
| games-full | 32 | 1995 | 1153 | 34% | 392 | 46 | 11.7% ±3.2 | 0.894 |
| games-gunner | 32 | 1934 | 1989 | 58% | 1147 | 274 | 23.9% ±2.5 | 1.261 |
| games-slasher | 32 | 2021 | 1718 | 31% | 539 | 141 | 26.2% ±3.7 | 1.185 |
| games-hand-gunner | 32 | 1897 | 1826 | 49% | 897 | 239 | 26.6% ±2.9 | 1.190 |
| games-half-histfix | 32 | 1597 | 1369 | 34% | 466 | 293 | 62.9% ±4.4 | 1.889 |
| games-gunner-histfix | 32 | 1872 | 1672 | 63% | 1060 | 369 | 34.8% ±2.9 | 1.658 |
| games-slasher-histfix | 32 | 1762 | 1306 | 18% | 233 | 130 | 55.8% ±6.4 | 1.894 |
| games-full-histfix | 32 | 1550 | 1469 | 3% | 40 | 6 | 15.0% ±11.1 | 1.761 |
| games-half-crowd0 | 32 | 1592 | 1446 | 41% | 598 | 166 | 27.8% ±3.6 | 1.302 |
| games-half-nocrowd | 32 | 1410 | 1358 | 35% | 469 | 110 | 23.5% ±3.8 | 1.170 |
| games-half-histfix-nocrowd | 32 | 1427 | 1374 | 7% | 90 | 39 | 43.3% ±10.2 | 1.481 |

| Scenario | Threes | Released | Missed | Fouled on the miss | of all released | of all misses | 3P% of releases |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | restart (first second) | 356 | 281 | 4 | 1.1% | 1.4% | 21.1% |
| mix-hand | other threes | 558 | 447 | 148 | 26.5% | 33.1% | 19.9% |
| mix-gunner | restart (first second) | 472 | 353 | 0 | 0.0% | 0.0% | 25.2% |
| mix-gunner | other threes | 891 | 726 | 157 | 17.6% | 21.6% | 18.5% |
| mix-slasher | restart (first second) | 194 | 146 | 2 | 1.0% | 1.4% | 24.7% |
| mix-slasher | other threes | 515 | 441 | 104 | 20.2% | 23.6% | 14.4% |
| games-half | restart (first second) | 456 | 348 | 4 | 0.9% | 1.1% | 23.7% |
| games-half | other threes | 286 | 198 | 131 | 45.8% | 66.2% | 30.8% |
| games-full | restart (first second) | 3 | 1 | 0 | 0.0% | 0.0% | 66.7% |
| games-full | other threes | 481 | 437 | 98 | 20.4% | 22.4% | 9.1% |
| games-gunner | restart (first second) | 640 | 511 | 0 | 0.0% | 0.0% | 20.2% |
| games-gunner | other threes | 670 | 525 | 163 | 24.3% | 31.0% | 21.6% |
| games-slasher | restart (first second) | 414 | 338 | 3 | 0.7% | 0.9% | 18.4% |
| games-slasher | other threes | 191 | 126 | 63 | 33.0% | 50.0% | 34.0% |
| games-hand-gunner | restart (first second) | 566 | 442 | 5 | 0.9% | 1.1% | 21.9% |
| games-hand-gunner | other threes | 460 | 345 | 124 | 27.0% | 35.9% | 25.0% |
| games-half-histfix | restart (first second) | 195 | 106 | 62 | 31.8% | 58.5% | 45.6% |
| games-half-histfix | other threes | 519 | 315 | 186 | 35.8% | 59.0% | 39.3% |
| games-gunner-histfix | restart (first second) | 469 | 338 | 0 | 0.0% | 0.0% | 27.9% |
| games-gunner-histfix | other threes | 970 | 732 | 378 | 39.0% | 51.6% | 24.5% |
| games-slasher-histfix | restart (first second) | 18 | 13 | 13 | 72.2% | 100.0% | 27.8% |
| games-slasher-histfix | other threes | 663 | 538 | 435 | 65.6% | 80.9% | 18.9% |
| games-full-histfix | restart (first second) | 1 | 0 | 0 | 0.0% | - | 100.0% |
| games-full-histfix | other threes | 61 | 56 | 23 | 37.7% | 41.1% | 8.2% |
| games-half-crowd0 | restart (first second) | 458 | 365 | 2 | 0.4% | 0.5% | 20.3% |
| games-half-crowd0 | other threes | 230 | 157 | 88 | 38.3% | 56.1% | 31.7% |
| games-half-nocrowd | restart (first second) | 406 | 324 | 0 | 0.0% | 0.0% | 20.2% |
| games-half-nocrowd | other threes | 80 | 52 | 17 | 21.3% | 32.7% | 35.0% |
| games-half-histfix-nocrowd | restart (first second) | 13 | 12 | 0 | 0.0% | 0.0% | 7.7% |
| games-half-histfix-nocrowd | other threes | 87 | 49 | 10 | 11.5% | 20.4% | 43.7% |

| Scenario | Threes released | Made | 3P% of releases (95% CI) | Fouled on a miss | 3P% as the game counts it (a fouled miss is free throws, no attempt) | Model chance | Green | Avg contest | Blocked |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 914 | 186 | 20.4% ±2.6 | 16.6% | 24.4% ±3.0 | 19.2% | 56.0% | 0.65 | 0.3% |
| mix-gunner | 1363 | 284 | 20.8% ±2.2 | 11.5% | 23.5% ±2.4 | 20.0% | 54.0% | 0.67 | 8.7% |
| mix-slasher | 709 | 122 | 17.2% ±2.8 | 15.0% | 20.2% ±3.2 | 14.0% | 58.5% | 0.67 | 0.3% |
| games-half | 742 | 196 | 26.4% ±3.2 | 18.2% | 32.3% ±3.7 | 25.8% | 57.1% | 0.68 | 0.3% |
| games-full | 484 | 46 | 9.5% ±2.6 | 20.2% | 11.9% ±3.2 | 7.0% | 58.5% | 0.63 | 0.4% |
| games-gunner | 1310 | 274 | 20.9% ±2.2 | 12.4% | 23.9% ±2.5 | 25.3% | 55.9% | 0.68 | 16.3% |
| games-slasher | 605 | 141 | 23.3% ±3.4 | 10.9% | 26.2% ±3.7 | 26.0% | 56.5% | 0.67 | 0.0% |
| games-hand-gunner | 1026 | 239 | 23.3% ±2.6 | 12.6% | 26.6% ±2.9 | 24.6% | 56.1% | 0.69 | 1.9% |
| games-half-histfix | 714 | 293 | 41.0% ±3.6 | 34.7% | 62.9% ±4.4 | 41.2% | 57.4% | 0.51 | 0.1% |
| games-gunner-histfix | 1439 | 369 | 25.6% ±2.3 | 26.3% | 34.8% ±2.9 | 25.0% | 58.2% | 0.67 | 9.5% |
| games-slasher-histfix | 681 | 130 | 19.1% ±3.0 | 65.8% | 55.8% ±6.4 | 20.9% | 57.3% | 0.69 | 0.0% |
| games-full-histfix | 62 | 6 | 9.7% ±7.4 | 37.1% | 15.4% ±11.3 | 11.0% | 58.1% | 0.38 | 0.0% |
| games-half-crowd0 | 688 | 166 | 24.1% ±3.2 | 13.1% | 27.8% ±3.6 | 25.3% | 55.8% | 0.68 | 0.4% |
| games-half-nocrowd | 486 | 110 | 22.6% ±3.7 | 3.5% | 23.5% ±3.8 | 23.8% | 53.1% | 0.70 | 0.2% |
| games-half-histfix-nocrowd | 100 | 39 | 39.0% ±9.6 | 10.0% | 43.3% ±10.2 | 36.0% | 59.0% | 0.55 | 2.0% |

| Scenario | Releases | Offset from the green centre, ms (mean / sd) | Early / green / late | Meter reading minus the bot's planned hold, ms | Model chance | Model chance with the mean offset removed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 914 | 13.0 / 30.2 | 9.3% / 56.0% / 34.7% | 12.6 (n 914) | 19.2% | 19.5% |
| mix-gunner | 1363 | 13.1 / 30.7 | 11.0% / 54.0% / 35.0% | 12.6 (n 1363) | 20.0% | 20.3% |
| mix-slasher | 709 | 12.6 / 28.6 | 8.5% / 58.5% / 33.0% | 12.5 (n 709) | 14.0% | 14.3% |
| games-half | 742 | 12.1 / 30.0 | 9.4% / 57.1% / 33.4% | 12.5 (n 742) | 25.8% | 26.1% |
| games-full | 484 | 11.3 / 30.0 | 9.9% / 58.5% / 31.6% | 12.7 (n 484) | 7.0% | 6.8% |
| games-gunner | 1310 | 12.3 / 30.3 | 10.1% / 55.9% / 34.0% | 12.5 (n 1310) | 25.3% | 25.6% |
| games-slasher | 605 | 12.1 / 30.4 | 9.9% / 56.5% / 33.6% | 12.6 (n 605) | 26.0% | 26.4% |
| games-hand-gunner | 1026 | 11.9 / 30.6 | 10.6% / 56.1% / 33.2% | 12.5 (n 1026) | 24.6% | 24.9% |
| games-half-histfix | 714 | 12.3 / 31.1 | 10.2% / 57.4% / 32.4% | 12.5 (n 714) | 41.2% | 41.9% |
| games-gunner-histfix | 1439 | 11.6 / 29.6 | 9.2% / 58.2% / 32.7% | 12.5 (n 1438) | 25.0% | 25.4% |
| games-slasher-histfix | 681 | 11.8 / 29.4 | 9.0% / 57.3% / 33.8% | 12.4 (n 681) | 20.9% | 21.2% |
| games-full-histfix | 62 | 6.1 / 29.5 | 17.7% / 58.1% / 24.2% | 12.4 (n 62) | 11.0% | 11.1% |
| games-half-crowd0 | 688 | 13.1 / 30.5 | 9.6% / 55.8% / 34.6% | 12.5 (n 688) | 25.3% | 25.4% |
| games-half-nocrowd | 486 | 14.2 / 29.6 | 8.4% / 53.1% / 38.5% | 12.4 (n 486) | 23.8% | 24.5% |
| games-half-histfix-nocrowd | 100 | 13.5 / 31.8 | 8.0% / 59.0% / 33.0% | 12.6 (n 100) | 36.0% | 37.3% |

| Scenario | Threes | Count | Share | 3P% | Model chance | Contest at release | Defender the bot saw when it began the shot, m | Contest the bot expected | True contest when it began | Defender at release, m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | at the restart (check ball, first second) | 356 | 38.9% | 21.1% | 21.3% | 0.73 | 6.16 | 0.03 | 0.48 | 0.99 |
| mix-hand | all other threes | 558 | 61.1% | 19.9% | 17.9% | 0.60 | 1.01 | 0.54 | 0.39 | 0.89 |
| mix-gunner | at the restart (check ball, first second) | 472 | 34.6% | 25.2% | 21.0% | 0.73 | 5.55 | 0.08 | 0.48 | 1.00 |
| mix-gunner | all other threes | 891 | 65.4% | 18.5% | 19.6% | 0.63 | 1.46 | 0.53 | 0.31 | 1.01 |
| mix-slasher | at the restart (check ball, first second) | 194 | 27.4% | 24.7% | 21.3% | 0.72 | 6.18 | 0.03 | 0.48 | 0.99 |
| mix-slasher | all other threes | 515 | 72.6% | 14.4% | 11.3% | 0.64 | 0.70 | 0.58 | 0.40 | 0.95 |
| games-half | at the restart (check ball, first second) | 456 | 61.5% | 23.7% | 21.1% | 0.73 | 6.23 | 0.03 | 0.48 | 1.00 |
| games-half | all other threes | 286 | 38.5% | 30.8% | 33.3% | 0.60 | 0.97 | 0.57 | 0.39 | 0.78 |
| games-full | at the restart (check ball, first second) | 3 | 0.6% | 66.7% | 22.9% | 0.73 | 0.40 | 0.00 | 0.50 | 1.00 |
| games-full | all other threes | 481 | 99.4% | 9.1% | 6.9% | 0.63 | 0.98 | 0.55 | 0.38 | 0.96 |
| games-gunner | at the restart (check ball, first second) | 640 | 48.9% | 20.2% | 20.9% | 0.73 | 5.21 | 0.09 | 0.49 | 1.00 |
| games-gunner | all other threes | 670 | 51.1% | 21.6% | 29.5% | 0.63 | 1.74 | 0.57 | 0.24 | 0.89 |
| games-slasher | at the restart (check ball, first second) | 414 | 68.4% | 18.4% | 21.3% | 0.72 | 6.66 | 0.01 | 0.49 | 0.99 |
| games-slasher | all other threes | 191 | 31.6% | 34.0% | 36.1% | 0.56 | 0.78 | 0.58 | 0.34 | 0.81 |
| games-hand-gunner | at the restart (check ball, first second) | 566 | 55.2% | 21.9% | 21.1% | 0.73 | 4.86 | 0.16 | 0.49 | 0.99 |
| games-hand-gunner | all other threes | 460 | 44.8% | 25.0% | 29.0% | 0.64 | 1.22 | 0.55 | 0.28 | 0.93 |
| games-half-histfix | at the restart (check ball, first second) | 195 | 27.3% | 45.6% | 46.0% | 0.49 | 0.91 | 0.62 | 0.50 | 0.70 |
| games-half-histfix | all other threes | 519 | 72.7% | 39.3% | 39.4% | 0.52 | 0.97 | 0.57 | 0.46 | 0.75 |
| games-gunner-histfix | at the restart (check ball, first second) | 469 | 32.6% | 27.9% | 21.2% | 0.73 | 1.30 | 0.62 | 0.48 | 1.00 |
| games-gunner-histfix | all other threes | 970 | 67.4% | 24.5% | 26.8% | 0.65 | 1.30 | 0.59 | 0.36 | 0.86 |
| games-slasher-histfix | at the restart (check ball, first second) | 18 | 2.6% | 27.8% | 45.9% | 0.43 | 1.16 | 0.62 | 0.40 | 0.66 |
| games-slasher-histfix | all other threes | 663 | 97.4% | 18.9% | 20.2% | 0.70 | 0.86 | 0.62 | 0.48 | 0.72 |
| games-full-histfix | at the restart (check ball, first second) | 1 | 1.6% | 100.0% | 82.5% | 0.26 | 0.93 | 0.63 | 0.49 | 0.70 |
| games-full-histfix | all other threes | 61 | 98.4% | 8.2% | 9.8% | 0.38 | 0.92 | 0.54 | 0.34 | 0.84 |
| games-half-crowd0 | at the restart (check ball, first second) | 458 | 66.6% | 20.3% | 20.9% | 0.73 | 6.71 | 0.01 | 0.48 | 0.99 |
| games-half-crowd0 | all other threes | 230 | 33.4% | 31.7% | 34.0% | 0.59 | 0.92 | 0.52 | 0.39 | 0.80 |
| games-half-nocrowd | at the restart (check ball, first second) | 406 | 83.5% | 20.2% | 20.7% | 0.73 | 6.84 | 0.01 | 0.48 | 1.00 |
| games-half-nocrowd | all other threes | 80 | 16.5% | 35.0% | 39.3% | 0.54 | 1.16 | 0.33 | 0.23 | 0.89 |
| games-half-histfix-nocrowd | at the restart (check ball, first second) | 13 | 13.0% | 7.7% | 20.3% | 0.73 | 1.30 | 0.63 | 0.19 | 0.99 |
| games-half-histfix-nocrowd | all other threes | 87 | 87.0% | 43.7% | 38.4% | 0.53 | 1.13 | 0.33 | 0.30 | 0.94 |

| Scenario | Threes | Contest | near (hand distance) | front (angle) | high (ball above hand) | effort | rating | closeout | Defender m | Angle off the line ° | Contest over 0.5 | Contest under 0.1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 914 | 0.65 | 0.99 | 0.91 | 1.00 | 1.00 | 0.70 | 1.03 | 0.75 | 22 | 88.5% | 5.6% |
| mix-gunner | 1363 | 0.67 | 0.96 | 0.95 | 0.99 | 0.99 | 0.70 | 1.03 | 0.83 | 17 | 90.9% | 4.0% |
| mix-slasher | 709 | 0.67 | 0.99 | 0.93 | 1.00 | 1.00 | 0.70 | 1.03 | 0.76 | 19 | 90.4% | 3.8% |
| games-half | 742 | 0.68 | 1.00 | 0.94 | 1.00 | 1.00 | 0.70 | 1.03 | 0.72 | 19 | 92.3% | 2.4% |
| games-full | 484 | 0.63 | 0.97 | 0.89 | 1.00 | 1.00 | 0.70 | 1.03 | 0.80 | 26 | 84.9% | 7.0% |
| games-gunner | 1310 | 0.68 | 0.98 | 0.96 | 1.00 | 1.00 | 0.70 | 1.03 | 0.75 | 15 | 93.5% | 2.8% |
| games-slasher | 605 | 0.67 | 1.00 | 0.93 | 1.00 | 1.00 | 0.70 | 1.03 | 0.74 | 17 | 91.6% | 5.6% |
| games-hand-gunner | 1026 | 0.69 | 0.99 | 0.96 | 1.00 | 1.00 | 0.70 | 1.03 | 0.77 | 16 | 94.5% | 1.8% |
| games-half-histfix | 714 | 0.51 | 1.00 | 0.72 | 1.00 | 1.00 | 0.70 | 1.02 | 0.64 | 49 | 59.0% | 4.8% |
| games-gunner-histfix | 1439 | 0.67 | 0.97 | 0.96 | 1.00 | 1.00 | 0.70 | 1.03 | 0.73 | 21 | 92.6% | 2.5% |
| games-slasher-histfix | 681 | 0.69 | 1.00 | 0.96 | 1.00 | 1.00 | 0.70 | 1.02 | 0.57 | 37 | 95.9% | 2.6% |
| games-full-histfix | 62 | 0.38 | 0.97 | 0.55 | 1.00 | 1.00 | 0.70 | 1.02 | 0.73 | 61 | 38.7% | 19.4% |
| games-half-crowd0 | 688 | 0.68 | 1.00 | 0.95 | 1.00 | 1.00 | 0.70 | 1.03 | 0.74 | 18 | 93.2% | 2.2% |
| games-half-nocrowd | 486 | 0.70 | 1.00 | 0.96 | 1.00 | 1.00 | 0.70 | 1.03 | 0.78 | 13 | 95.1% | 2.1% |
| games-half-histfix-nocrowd | 100 | 0.55 | 0.96 | 0.81 | 0.99 | 1.00 | 0.70 | 1.03 | 0.82 | 38 | 74.0% | 12.0% |

| Scenario | Threes with a plan | Bot's expected make (at the decision) | Model chance at release | Actual | Contest the bot expected | Contest at release | Score lead over the next option | Next best option |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 914 | 43.4% | 19.2% | 20.4% | 0.34 | 0.65 | 1.36 | none 52%, attack 34%, drive 15% |
| mix-gunner | 1363 | 43.0% | 20.0% | 20.8% | 0.37 | 0.67 | 2.50 | drive 64%, none 33%, attack 2% |
| mix-slasher | 709 | 29.4% | 14.0% | 17.2% | 0.43 | 0.67 | 0.79 | none 73%, attack 22%, drive 4% |
| games-half | 742 | 62.4% | 25.8% | 26.4% | 0.24 | 0.68 | 1.48 | attack 50%, none 32%, drive 18% |
| games-full | 484 | 9.7% | 7.0% | 9.5% | 0.55 | 0.63 | 0.37 | none 87%, drive 8%, attack 6% |
| games-gunner | 1310 | 55.8% | 25.3% | 20.9% | 0.33 | 0.68 | 2.51 | drive 87%, none 10%, attack 4% |
| games-slasher | 605 | 66.2% | 26.0% | 23.3% | 0.19 | 0.67 | 0.79 | attack 53%, none 32%, drive 14% |
| games-hand-gunner | 1026 | 55.3% | 24.6% | 23.3% | 0.33 | 0.69 | 1.94 | attack 45%, drive 38%, none 17% |
| games-half-histfix | 714 | 34.6% | 41.2% | 41.0% | 0.58 | 0.51 | 0.48 | none 90%, attack 6%, drive 4% |
| games-gunner-histfix | 1439 | 32.4% | 25.0% | 25.6% | 0.60 | 0.67 | 0.89 | drive 63%, none 32%, attack 5% |
| games-slasher-histfix | 681 | 26.6% | 20.9% | 19.1% | 0.62 | 0.69 | 0.49 | none 100%, attack 0% |
| games-full-histfix | 62 | 9.5% | 11.0% | 9.7% | 0.54 | 0.38 | 0.26 | none 89%, drive 6%, attack 5% |
| games-half-crowd0 | 688 | 66.8% | 25.3% | 24.1% | 0.18 | 0.68 | 1.48 | attack 59%, none 21%, drive 19% |
| games-half-nocrowd | 486 | 76.7% | 23.8% | 22.6% | 0.06 | 0.70 | 1.44 | attack 70%, drive 30% |
| games-half-histfix-nocrowd | 100 | 53.7% | 36.0% | 39.0% | 0.37 | 0.55 | 0.52 | attack 63%, drive 37% |

| Outcome | mix-hand | mix-gunner | mix-slasher | games-half | games-full | games-gunner | games-slasher | games-hand-gunner | games-half-histfix | games-gunner-histfix | games-slasher-histfix | games-full-histfix | games-half-crowd0 | games-half-nocrowd | games-half-histfix-nocrowd |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Swish | 16.3% | 16.4% | 13.5% | 21.3% | 6.4% | 16.5% | 18.5% | 18.3% | 33.2% | 20.8% | 16.4% | 8.1% | 19.6% | 17.1% | 34.0% |
| Rim in (rim or glass first) | 4.0% | 4.5% | 3.7% | 5.1% | 3.1% | 4.4% | 4.8% | 5.0% | 7.8% | 4.9% | 2.6% | 1.6% | 4.5% | 5.6% | 5.0% |
| Rim out, short | 10.9% | 10.6% | 16.9% | 4.9% | 24.8% | 4.0% | 5.0% | 4.2% | 3.8% | 6.0% | 13.4% | 32.3% | 3.1% | 1.6% | 3.0% |
| Rim out, long | 24.5% | 21.8% | 16.8% | 32.9% | 15.7% | 26.0% | 30.9% | 32.0% | 25.1% | 27.9% | 31.7% | 11.3% | 31.3% | 36.2% | 21.0% |
| Rim out, left | 20.2% | 16.1% | 20.6% | 16.7% | 17.8% | 14.7% | 19.5% | 19.5% | 14.3% | 15.1% | 10.6% | 17.7% | 19.5% | 19.3% | 15.0% |
| Rim out, right | 18.3% | 17.0% | 22.0% | 17.1% | 20.5% | 15.3% | 17.7% | 17.1% | 13.7% | 13.0% | 22.2% | 16.1% | 18.2% | 18.1% | 16.0% |
| Off the board only | 1.5% | 1.5% | 1.1% | 1.3% | 0.8% | 2.1% | 3.1% | 1.9% | 1.7% | 2.0% | 2.1% | 1.6% | 2.8% | 1.2% | 3.0% |
| Airball (touched nothing) | 3.8% | 3.4% | 5.1% | 0.4% | 10.5% | 0.7% | 0.5% | 0.3% | 0.3% | 0.8% | 1.0% | 11.3% | 0.7% | 0.6% | 1.0% |
| Blocked | 0.3% | 8.7% | 0.3% | 0.3% | 0.4% | 16.3% | 0.0% | 1.9% | 0.1% | 9.5% | 0.0% | 0.0% | 0.4% | 0.2% | 2.0% |
| Shots | 914 | 1363 | 709 | 742 | 484 | 1310 | 605 | 1026 | 714 | 1439 | 681 | 62 | 688 | 486 | 100 |

| Scenario | Meter | Shots | Share | 3P% | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| mix-hand | green | 512 | 56.0% | 26.6% | 23.8% |
| mix-hand | early | 85 | 9.3% | 5.9% | 13.0% |
| mix-hand | late | 317 | 34.7% | 14.2% | 13.5% |
| mix-gunner | green | 736 | 54.0% | 24.7% | 24.6% |
| mix-gunner | early | 150 | 11.0% | 17.3% | 16.7% |
| mix-gunner | late | 477 | 35.0% | 15.9% | 14.1% |
| mix-slasher | green | 415 | 58.5% | 19.0% | 16.0% |
| mix-slasher | early | 60 | 8.5% | 11.7% | 11.5% |
| mix-slasher | late | 234 | 33.0% | 15.4% | 11.2% |
| games-half | green | 424 | 57.1% | 34.7% | 31.5% |
| games-half | early | 70 | 9.4% | 12.9% | 18.1% |
| games-half | late | 248 | 33.4% | 16.1% | 18.3% |
| games-full | green | 283 | 58.5% | 11.3% | 8.7% |
| games-full | early | 48 | 9.9% | 4.2% | 6.5% |
| games-full | late | 153 | 31.6% | 7.8% | 4.0% |
| games-gunner | green | 732 | 55.9% | 24.7% | 31.0% |
| games-gunner | early | 132 | 10.1% | 13.6% | 19.3% |
| games-gunner | late | 446 | 34.0% | 16.8% | 17.7% |
| games-slasher | green | 342 | 56.5% | 27.2% | 31.7% |
| games-slasher | early | 60 | 9.9% | 20.0% | 20.2% |
| games-slasher | late | 203 | 33.6% | 17.7% | 18.1% |
| games-hand-gunner | green | 576 | 56.1% | 27.8% | 29.5% |
| games-hand-gunner | early | 109 | 10.6% | 22.9% | 19.0% |
| games-hand-gunner | late | 341 | 33.2% | 15.8% | 18.2% |
| games-half-histfix | green | 410 | 57.4% | 53.4% | 52.2% |
| games-half-histfix | early | 73 | 10.2% | 30.1% | 29.3% |
| games-half-histfix | late | 231 | 32.4% | 22.5% | 25.5% |
| games-gunner-histfix | green | 837 | 58.2% | 29.9% | 30.0% |
| games-gunner-histfix | early | 132 | 9.2% | 22.0% | 19.4% |
| games-gunner-histfix | late | 470 | 32.7% | 19.1% | 17.7% |
| games-slasher-histfix | green | 390 | 57.3% | 23.6% | 25.0% |
| games-slasher-histfix | early | 61 | 9.0% | 6.6% | 14.4% |
| games-slasher-histfix | late | 230 | 33.8% | 14.8% | 15.6% |
| games-full-histfix | green | 36 | 58.1% | 13.9% | 14.0% |
| games-full-histfix | early | 11 | 17.7% | 9.1% | 8.5% |
| games-full-histfix | late | 15 | 24.2% | 0.0% | 5.7% |
| games-half-crowd0 | green | 384 | 55.8% | 27.6% | 30.8% |
| games-half-crowd0 | early | 66 | 9.6% | 19.7% | 20.0% |
| games-half-crowd0 | late | 238 | 34.6% | 19.7% | 17.9% |
| games-half-nocrowd | green | 258 | 53.1% | 28.7% | 29.1% |
| games-half-nocrowd | early | 41 | 8.4% | 22.0% | 18.5% |
| games-half-nocrowd | late | 187 | 38.5% | 14.4% | 17.6% |
| games-half-histfix-nocrowd | green | 59 | 59.0% | 49.2% | 45.3% |
| games-half-histfix-nocrowd | early | 8 | 8.0% | 12.5% | 17.1% |
| games-half-histfix-nocrowd | late | 33 | 33.0% | 27.3% | 24.1% |

| Scenario | Model chance (mean) | If no contest | If every release green | If no drift | If none of the three | Mean contest logit | Mean meter logit | Mean drift logit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 19.2% | 60.6% | 37.0% | 19.2% | 77.0% | -2.76 | -1.13 | -0.00 |
| mix-gunner | 20.0% | 62.6% | 39.7% | 20.0% | 80.2% | -2.78 | -1.18 | 0.00 |
| mix-slasher | 14.0% | 50.0% | 28.5% | 14.0% | 65.9% | -2.87 | -1.06 | 0.00 |
| games-half | 25.8% | 78.7% | 49.2% | 25.8% | 94.5% | -2.90 | -1.10 | 0.00 |
| games-full | 7.0% | 30.3% | 14.5% | 7.1% | 46.6% | -2.69 | -1.06 | -0.00 |
| games-gunner | 25.3% | 78.1% | 49.3% | 25.3% | 94.5% | -2.88 | -1.14 | -0.00 |
| games-slasher | 26.0% | 78.5% | 49.6% | 26.0% | 94.7% | -2.85 | -1.12 | 0.00 |
| games-hand-gunner | 24.6% | 78.2% | 48.6% | 24.6% | 94.4% | -2.92 | -1.13 | 0.00 |
| games-half-histfix | 41.2% | 78.9% | 63.3% | 41.2% | 94.5% | -2.16 | -1.09 | 0.00 |
| games-gunner-histfix | 25.0% | 78.2% | 47.5% | 25.0% | 94.1% | -2.91 | -1.07 | 0.00 |
| games-slasher-histfix | 20.9% | 75.3% | 43.1% | 20.9% | 93.0% | -2.95 | -1.09 | 0.00 |
| games-full-histfix | 11.0% | 26.1% | 20.0% | 11.0% | 39.1% | -1.50 | -1.03 | 0.00 |
| games-half-crowd0 | 25.3% | 78.1% | 49.4% | 25.3% | 94.6% | -2.89 | -1.14 | 0.00 |
| games-half-nocrowd | 23.8% | 77.4% | 49.3% | 23.8% | 94.7% | -2.90 | -1.20 | 0.00 |
| games-half-histfix-nocrowd | 36.0% | 78.5% | 58.0% | 36.0% | 94.3% | -2.36 | -1.07 | 0.00 |

| Scenario | Unblocked shots | Rolled as a make | Went in | Rolled make, missed | Rolled miss, went in |
| --- | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 911 | 19.8% | 20.4% | 0 (0.0%) | 6 (0.7%) |
| mix-gunner | 1244 | 21.9% | 22.8% | 0 (0.0%) | 12 (1.0%) |
| mix-slasher | 707 | 15.3% | 17.3% | 0 (0.0%) | 14 (2.0%) |
| games-half | 740 | 26.1% | 26.5% | 0 (0.0%) | 3 (0.4%) |
| games-full | 482 | 7.5% | 9.5% | 1 (0.2%) | 11 (2.3%) |
| games-gunner | 1097 | 24.2% | 25.0% | 0 (0.0%) | 8 (0.7%) |
| games-slasher | 605 | 23.0% | 23.3% | 0 (0.0%) | 2 (0.3%) |
| games-hand-gunner | 1007 | 23.2% | 23.7% | 0 (0.0%) | 5 (0.5%) |
| games-half-histfix | 713 | 41.1% | 41.1% | 0 (0.0%) | 0 (0.0%) |
| games-gunner-histfix | 1302 | 28.0% | 28.3% | 0 (0.0%) | 4 (0.3%) |
| games-slasher-histfix | 681 | 19.1% | 19.1% | 0 (0.0%) | 0 (0.0%) |
| games-full-histfix | 62 | 9.7% | 9.7% | 0 (0.0%) | 0 (0.0%) |
| games-half-crowd0 | 685 | 23.9% | 24.2% | 0 (0.0%) | 2 (0.3%) |
| games-half-nocrowd | 485 | 22.3% | 22.7% | 0 (0.0%) | 2 (0.4%) |
| games-half-histfix-nocrowd | 98 | 39.8% | 39.8% | 0 (0.0%) | 0 (0.0%) |

| Scenario | Shots | Release speed m/s (mean ± sd) | Release angle ° (mean ± sd) | Release height m | Aim speed error m/s (mean / sd), all | same, rolled makes only | Angle error sd ° | Side error sd ° | Aim long m (mean / sd) | Aim side m (mean / sd) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 914 | 11.39 ± 3.87 | 44.7 ± 6.6 | 3.26 ± 0.03 | -0.002 / 0.636 | 0.005 / 0.022 | 0.12 | 1.03 | 0.11 / 0.16 | -0.01 / 0.15 |
| mix-gunner | 1363 | 11.06 ± 3.73 | 45.3 ± 6.3 | 3.26 ± 0.03 | 0.040 / 0.653 | 0.006 / 0.022 | 0.18 | 1.07 | 0.11 / 0.16 | 0.00 / 0.16 |
| mix-slasher | 709 | 12.98 ± 4.35 | 42.0 ± 7.3 | 3.26 ± 0.03 | 0.005 / 0.805 | 0.003 / 0.020 | 0.17 | 0.93 | 0.08 / 0.16 | -0.00 / 0.16 |
| games-half | 742 | 9.02 ± 0.26 | 49.0 ± 0.6 | 3.26 ± 0.03 | 0.081 / 0.112 | 0.005 / 0.023 | 0.10 | 1.18 | 0.14 / 0.16 | -0.00 / 0.15 |
| games-full | 484 | 15.34 ± 3.76 | 37.3 ± 5.6 | 3.26 ± 0.04 | -0.138 / 1.111 | 0.006 / 0.018 | 0.22 | 0.66 | 0.07 / 0.16 | 0.01 / 0.16 |
| games-gunner | 1310 | 9.00 ± 0.29 | 49.0 ± 0.5 | 3.26 ± 0.05 | 0.080 / 0.114 | 0.006 / 0.021 | 0.13 | 1.19 | 0.14 / 0.16 | 0.00 / 0.15 |
| games-slasher | 605 | 9.02 ± 0.27 | 49.1 ± 0.2 | 3.26 ± 0.03 | 0.078 / 0.113 | 0.005 / 0.023 | 0.15 | 1.26 | 0.14 / 0.16 | -0.00 / 0.16 |
| games-hand-gunner | 1026 | 9.01 ± 0.30 | 49.0 ± 0.7 | 3.26 ± 0.04 | 0.078 / 0.111 | 0.006 / 0.022 | 0.16 | 1.23 | 0.14 / 0.16 | -0.00 / 0.15 |
| games-half-histfix | 714 | 9.01 ± 0.26 | 48.9 ± 0.5 | 3.26 ± 0.03 | 0.062 / 0.099 | 0.008 / 0.023 | 0.17 | 1.06 | 0.12 / 0.14 | 0.00 / 0.13 |
| games-gunner-histfix | 1439 | 9.08 ± 0.33 | 49.0 ± 0.6 | 3.26 ± 0.04 | 0.068 / 0.117 | 0.005 / 0.022 | 0.19 | 1.17 | 0.13 / 0.17 | -0.00 / 0.15 |
| games-slasher-histfix | 681 | 9.32 ± 0.32 | 48.8 ± 0.6 | 3.26 ± 0.03 | 0.049 / 0.129 | 0.002 / 0.024 | 0.32 | 1.13 | 0.10 / 0.19 | 0.03 / 0.15 |
| games-full-histfix | 62 | 13.85 ± 3.63 | 38.6 ± 6.0 | 3.25 ± 0.03 | -0.081 / 0.972 | -0.002 / 0.017 | 0.29 | 0.68 | 0.05 / 0.16 | -0.00 / 0.14 |
| games-half-crowd0 | 688 | 9.03 ± 0.25 | 49.0 ± 0.6 | 3.26 ± 0.03 | 0.080 / 0.108 | 0.007 / 0.023 | 0.10 | 1.24 | 0.14 / 0.15 | -0.01 / 0.16 |
| games-half-nocrowd | 486 | 9.07 ± 0.20 | 49.0 ± 0.3 | 3.26 ± 0.03 | 0.093 / 0.108 | 0.009 / 0.022 | 0.06 | 1.19 | 0.16 / 0.15 | -0.01 / 0.15 |
| games-half-histfix-nocrowd | 100 | 8.92 ± 0.38 | 49.1 ± 0.7 | 3.26 ± 0.03 | 0.049 / 0.106 | 0.006 / 0.021 | 0.13 | 1.12 | 0.10 / 0.15 | 0.00 / 0.14 |

| Scenario | Roll | Shots | Went in | Closest-point long m (mean) | sd | side m (mean) | sd | Closest approach m |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | rolled make | 180 | 100.0% | 0.027 | 0.024 | 0.002 | 0.019 | 0.047 |
| mix-hand | rolled miss | 731 | 0.8% | -0.109 | 0.637 | -0.009 | 0.167 | 0.416 |
| mix-gunner | rolled make | 272 | 100.0% | 0.028 | 0.023 | -0.001 | 0.021 | 0.049 |
| mix-gunner | rolled miss | 972 | 1.2% | -0.115 | 0.637 | 0.004 | 0.169 | 0.415 |
| mix-slasher | rolled make | 108 | 100.0% | 0.022 | 0.023 | -0.003 | 0.022 | 0.047 |
| mix-slasher | rolled miss | 599 | 2.3% | -0.182 | 0.662 | -0.004 | 0.168 | 0.438 |
| games-half | rolled make | 193 | 100.0% | 0.026 | 0.024 | -0.000 | 0.020 | 0.047 |
| games-half | rolled miss | 547 | 0.5% | 0.081 | 0.149 | -0.003 | 0.170 | 0.270 |
| games-full | rolled make | 36 | 97.2% | 0.025 | 0.027 | -0.003 | 0.017 | 0.048 |
| games-full | rolled miss | 446 | 2.5% | -0.397 | 0.939 | 0.003 | 0.153 | 0.646 |
| games-gunner | rolled make | 266 | 100.0% | 0.030 | 0.022 | -0.000 | 0.022 | 0.050 |
| games-gunner | rolled miss | 831 | 1.0% | 0.074 | 0.154 | 0.000 | 0.171 | 0.271 |
| games-slasher | rolled make | 139 | 100.0% | 0.028 | 0.024 | 0.002 | 0.023 | 0.050 |
| games-slasher | rolled miss | 466 | 0.4% | 0.075 | 0.151 | -0.006 | 0.179 | 0.274 |
| games-hand-gunner | rolled make | 234 | 100.0% | 0.027 | 0.023 | -0.001 | 0.020 | 0.048 |
| games-hand-gunner | rolled miss | 773 | 0.6% | 0.075 | 0.147 | -0.006 | 0.173 | 0.268 |
| games-half-histfix | rolled make | 293 | 100.0% | 0.031 | 0.023 | 0.001 | 0.021 | 0.051 |
| games-half-histfix | rolled miss | 420 | 0.0% | 0.076 | 0.146 | 0.002 | 0.171 | 0.267 |
| games-gunner-histfix | rolled make | 365 | 100.0% | 0.028 | 0.023 | 0.002 | 0.021 | 0.049 |
| games-gunner-histfix | rolled miss | 937 | 0.4% | 0.064 | 0.166 | -0.002 | 0.168 | 0.275 |
| games-slasher-histfix | rolled make | 130 | 100.0% | 0.026 | 0.023 | 0.001 | 0.022 | 0.048 |
| games-slasher-histfix | rolled miss | 551 | 0.0% | 0.033 | 0.190 | 0.041 | 0.162 | 0.283 |
| games-full-histfix | rolled make | 6 | 100.0% | 0.036 | 0.016 | -0.006 | 0.024 | 0.047 |
| games-full-histfix | rolled miss | 56 | 0.0% | -0.446 | 0.968 | -0.004 | 0.140 | 0.693 |
| games-half-crowd0 | rolled make | 164 | 100.0% | 0.031 | 0.024 | -0.000 | 0.022 | 0.051 |
| games-half-crowd0 | rolled miss | 521 | 0.4% | 0.080 | 0.142 | -0.010 | 0.177 | 0.271 |
| games-half-nocrowd | rolled make | 108 | 100.0% | 0.029 | 0.026 | -0.000 | 0.022 | 0.052 |
| games-half-nocrowd | rolled miss | 377 | 0.5% | 0.094 | 0.134 | -0.010 | 0.171 | 0.268 |
| games-half-histfix-nocrowd | rolled make | 39 | 100.0% | 0.028 | 0.019 | 0.001 | 0.019 | 0.046 |
| games-half-histfix-nocrowd | rolled miss | 59 | 0.0% | 0.043 | 0.161 | 0.001 | 0.172 | 0.269 |

| Scenario | Where | Threes | 3P% | Model chance |
| --- | ---: | ---: | ---: | ---: |
| mix-hand | corner (6.6 to 7.2 m) | 84 | 25.0% | 20.8% |
| mix-hand | 6.75 to 7.5 m, above the break | 206 | 35.9% | 34.5% |
| mix-hand | 7.5 m and more | 624 | 14.6% | 14.0% |
| mix-gunner | corner (6.6 to 7.2 m) | 99 | 13.1% | 13.1% |
| mix-gunner | 6.75 to 7.5 m, above the break | 361 | 28.3% | 32.1% |
| mix-gunner | 7.5 m and more | 903 | 18.7% | 16.0% |
| mix-slasher | corner (6.6 to 7.2 m) | 74 | 9.5% | 8.0% |
| mix-slasher | 6.75 to 7.5 m, above the break | 106 | 42.5% | 40.8% |
| mix-slasher | 7.5 m and more | 529 | 13.2% | 9.5% |
| games-half | corner (6.6 to 7.2 m) | 24 | 20.8% | 33.2% |
| games-half | 6.75 to 7.5 m, above the break | 247 | 32.8% | 34.5% |
| games-half | 7.5 m and more | 471 | 23.4% | 20.9% |
| games-full | corner (6.6 to 7.2 m) | 113 | 15.9% | 13.1% |
| games-full | 6.75 to 7.5 m, above the break | 21 | 38.1% | 36.2% |
| games-full | 7.5 m and more | 350 | 5.7% | 3.3% |
| games-gunner | corner (6.6 to 7.2 m) | 12 | 16.7% | 23.0% |
| games-gunner | 6.75 to 7.5 m, above the break | 534 | 20.2% | 30.2% |
| games-gunner | 7.5 m and more | 764 | 21.5% | 21.9% |
| games-slasher | corner (6.6 to 7.2 m) | 2 | 0.0% | 17.2% |
| games-slasher | 6.75 to 7.5 m, above the break | 151 | 38.4% | 39.4% |
| games-slasher | 7.5 m and more | 452 | 18.4% | 21.6% |
| games-hand-gunner | corner (6.6 to 7.2 m) | 10 | 30.0% | 36.8% |
| games-hand-gunner | 6.75 to 7.5 m, above the break | 391 | 25.1% | 29.5% |
| games-hand-gunner | 7.5 m and more | 625 | 22.1% | 21.3% |
| games-half-histfix | corner (6.6 to 7.2 m) | 23 | 26.1% | 32.2% |
| games-half-histfix | 6.75 to 7.5 m, above the break | 486 | 47.7% | 47.8% |
| games-half-histfix | 7.5 m and more | 205 | 26.8% | 26.7% |
| games-gunner-histfix | corner (6.6 to 7.2 m) | 16 | 31.3% | 21.4% |
| games-gunner-histfix | 6.75 to 7.5 m, above the break | 511 | 26.4% | 32.3% |
| games-gunner-histfix | 7.5 m and more | 912 | 25.1% | 21.0% |
| games-slasher-histfix | corner (6.6 to 7.2 m) | 2 | 50.0% | 55.2% |
| games-slasher-histfix | 6.75 to 7.5 m, above the break | 100 | 35.0% | 36.1% |
| games-slasher-histfix | 7.5 m and more | 579 | 16.2% | 18.1% |
| games-full-histfix | corner (6.6 to 7.2 m) | 18 | 22.2% | 23.2% |
| games-full-histfix | 6.75 to 7.5 m, above the break | 4 | 50.0% | 46.4% |
| games-full-histfix | 7.5 m and more | 40 | 0.0% | 2.0% |
| games-half-crowd0 | corner (6.6 to 7.2 m) | 27 | 25.9% | 30.6% |
| games-half-crowd0 | 6.75 to 7.5 m, above the break | 190 | 34.2% | 35.5% |
| games-half-crowd0 | 7.5 m and more | 471 | 20.0% | 20.9% |
| games-half-nocrowd | corner (6.6 to 7.2 m) | 19 | 26.3% | 33.8% |
| games-half-nocrowd | 6.75 to 7.5 m, above the break | 56 | 37.5% | 42.9% |
| games-half-nocrowd | 7.5 m and more | 411 | 20.4% | 20.7% |
| games-half-histfix-nocrowd | corner (6.6 to 7.2 m) | 10 | 50.0% | 32.2% |
| games-half-histfix-nocrowd | 6.75 to 7.5 m, above the break | 59 | 44.1% | 43.9% |
| games-half-histfix-nocrowd | 7.5 m and more | 31 | 25.8% | 22.3% |

**mix-hand**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 1 | 0.1% | 0.0% | 41.3% | 0.60 | 100.0% |
| 0.6 to 1.2 m (2-4 ft) | 867 | 94.9% | 19.1% | 18.7% | 0.66 | 55.9% |
| 1.2 to 1.8 m (4-6 ft) | 46 | 5.0% | 43.5% | 28.9% | 0.57 | 56.5% |
| 1.8 m and more (6+ ft) | 0 | 0.0% | - | - | - | - |

**mix-hand**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 914 | 100.0% | 20.4% | 0.01 | 19.2% |

**mix-gunner**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 1159 | 85.0% | 17.0% | 17.0% | 0.70 | 53.5% |
| 1.2 to 1.8 m (4-6 ft) | 177 | 13.0% | 41.2% | 34.5% | 0.49 | 56.5% |
| 1.8 m and more (6+ ft) | 27 | 2.0% | 51.9% | 54.8% | 0.36 | 59.3% |

**mix-gunner**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 1363 | 100.0% | 20.8% | 0.04 | 20.0% |

**mix-slasher**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 669 | 94.4% | 17.8% | 14.6% | 0.67 | 57.5% |
| 1.2 to 1.8 m (4-6 ft) | 37 | 5.2% | 8.1% | 4.3% | 0.61 | 73.0% |
| 1.8 m and more (6+ ft) | 3 | 0.4% | 0.0% | 16.8% | 0.45 | 100.0% |

**mix-slasher**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 709 | 100.0% | 17.2% | 0.01 | 14.0% |

**games-half**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 726 | 97.8% | 26.2% | 25.6% | 0.68 | 57.0% |
| 1.2 to 1.8 m (4-6 ft) | 15 | 2.0% | 33.3% | 32.2% | 0.60 | 60.0% |
| 1.8 m and more (6+ ft) | 1 | 0.1% | 100.0% | 52.4% | 0.46 | 100.0% |

**games-half**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 742 | 100.0% | 26.4% | 0.00 | 25.8% |

**games-full**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 1 | 0.2% | 0.0% | 1.0% | 0.00 | 100.0% |
| 0.6 to 1.2 m (2-4 ft) | 438 | 90.5% | 7.3% | 4.4% | 0.64 | 57.5% |
| 1.2 to 1.8 m (4-6 ft) | 42 | 8.7% | 28.6% | 29.8% | 0.56 | 66.7% |
| 1.8 m and more (6+ ft) | 3 | 0.6% | 66.7% | 71.7% | 0.20 | 66.7% |

**games-full**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 484 | 100.0% | 9.5% | 0.04 | 7.0% |

**games-gunner**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 1 | 0.1% | 100.0% | 92.9% | 0.00 | 100.0% |
| 0.6 to 1.2 m (2-4 ft) | 1182 | 90.2% | 19.6% | 24.2% | 0.69 | 55.8% |
| 1.2 to 1.8 m (4-6 ft) | 119 | 9.1% | 31.1% | 34.0% | 0.57 | 55.5% |
| 1.8 m and more (6+ ft) | 8 | 0.6% | 50.0% | 46.0% | 0.44 | 62.5% |

**games-gunner**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 1309 | 99.9% | 20.9% | 0.00 | 25.3% |
| set / ? | 1 | 0.1% | 0.0% | 0.00 | 8.4% |

**games-slasher**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 601 | 99.3% | 23.0% | 25.9% | 0.67 | 56.6% |
| 1.2 to 1.8 m (4-6 ft) | 4 | 0.7% | 75.0% | 41.8% | 0.47 | 50.0% |
| 1.8 m and more (6+ ft) | 0 | 0.0% | - | - | - | - |

**games-slasher**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 605 | 100.0% | 23.3% | 0.00 | 26.0% |

**games-hand-gunner**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 941 | 91.7% | 22.7% | 24.1% | 0.70 | 55.9% |
| 1.2 to 1.8 m (4-6 ft) | 84 | 8.2% | 29.8% | 30.6% | 0.59 | 59.5% |
| 1.8 m and more (6+ ft) | 1 | 0.1% | 0.0% | 22.1% | 0.45 | 0.0% |

**games-hand-gunner**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 1026 | 100.0% | 23.3% | 0.01 | 24.6% |

**games-half-histfix**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 701 | 98.2% | 41.1% | 41.5% | 0.51 | 57.5% |
| 1.2 to 1.8 m (4-6 ft) | 13 | 1.8% | 38.5% | 27.4% | 0.61 | 53.8% |
| 1.8 m and more (6+ ft) | 0 | 0.0% | - | - | - | - |

**games-half-histfix**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 714 | 100.0% | 41.0% | 0.00 | 41.2% |

**games-gunner-histfix**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 1285 | 89.3% | 23.9% | 23.6% | 0.69 | 58.4% |
| 1.2 to 1.8 m (4-6 ft) | 140 | 9.7% | 38.6% | 35.3% | 0.56 | 55.0% |
| 1.8 m and more (6+ ft) | 14 | 1.0% | 57.1% | 49.5% | 0.47 | 71.4% |

**games-gunner-histfix**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 1439 | 100.0% | 25.6% | 0.00 | 25.0% |

**games-slasher-histfix**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 680 | 99.9% | 19.0% | 20.8% | 0.69 | 57.2% |
| 1.2 to 1.8 m (4-6 ft) | 1 | 0.1% | 100.0% | 48.2% | 0.53 | 100.0% |
| 1.8 m and more (6+ ft) | 0 | 0.0% | - | - | - | - |

**games-slasher-histfix**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 681 | 100.0% | 19.1% | 0.00 | 20.9% |

**games-full-histfix**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 55 | 88.7% | 9.1% | 10.7% | 0.35 | 58.2% |
| 1.2 to 1.8 m (4-6 ft) | 7 | 11.3% | 14.3% | 13.6% | 0.56 | 57.1% |
| 1.8 m and more (6+ ft) | 0 | 0.0% | - | - | - | - |

**games-full-histfix**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 62 | 100.0% | 9.7% | 0.01 | 11.0% |

**games-half-crowd0**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 671 | 97.5% | 24.4% | 25.2% | 0.68 | 55.7% |
| 1.2 to 1.8 m (4-6 ft) | 17 | 2.5% | 11.8% | 30.2% | 0.63 | 58.8% |
| 1.8 m and more (6+ ft) | 0 | 0.0% | - | - | - | - |

**games-half-crowd0**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 688 | 100.0% | 24.1% | 0.00 | 25.3% |

**games-half-nocrowd**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 473 | 97.3% | 22.6% | 23.7% | 0.70 | 52.9% |
| 1.2 to 1.8 m (4-6 ft) | 13 | 2.7% | 23.1% | 28.4% | 0.60 | 61.5% |
| 1.8 m and more (6+ ft) | 0 | 0.0% | - | - | - | - |

**games-half-nocrowd**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 486 | 100.0% | 22.6% | 0.00 | 23.8% |

**games-half-histfix-nocrowd**

| Defender distance at release | Threes | Share | 3P% | Model chance | Avg contest | Green |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 to 0.6 m (0-2 ft) | 0 | 0.0% | - | - | - | - |
| 0.6 to 1.2 m (2-4 ft) | 78 | 78.0% | 39.7% | 38.3% | 0.54 | 59.0% |
| 1.2 to 1.8 m (4-6 ft) | 22 | 22.0% | 36.4% | 28.0% | 0.59 | 59.1% |
| 1.8 m and more (6+ ft) | 0 | 0.0% | - | - | - | - |

**games-half-histfix-nocrowd**

| Release | Threes | Share | 3P% | Mean drift m/s | Model chance |
| --- | ---: | ---: | ---: | ---: | ---: |
| jump / ? | 100 | 100.0% | 39.0% | 0.01 | 36.0% |

## C. Dead dribbles


| Scenario | Games | Possessions | Forced (box) | Forced (probe) | Forced per possession | Possessions with 1+ forced | Dribbles ended by a pick-up | of those forced | Turnovers per possession | Violations per possession |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 96 | 2800 | 824 | 824 | 29.4% | 29.2% | 1542 | 53.4% | 25.0% | 0.5% |
| mix-gunner | 96 | 2977 | 670 | 670 | 22.5% | 22.4% | 1340 | 50.0% | 25.7% | 0.5% |
| mix-slasher | 96 | 3085 | 829 | 829 | 26.9% | 26.6% | 2082 | 39.8% | 30.0% | 0.5% |
| games-half | 32 | 1663 | 440 | 440 | 26.5% | 26.3% | 939 | 46.9% | 8.3% | 1.4% |
| games-full | 32 | 1995 | 651 | 651 | 32.6% | 32.4% | 1108 | 58.8% | 36.5% | 0.0% |
| games-gunner | 32 | 1934 | 209 | 209 | 10.8% | 10.8% | 700 | 29.9% | 8.8% | 1.2% |
| games-slasher | 32 | 2021 | 364 | 364 | 18.0% | 17.9% | 1335 | 27.3% | 17.2% | 1.4% |
| games-hand-gunner | 32 | 1897 | 260 | 260 | 13.7% | 13.5% | 534 | 48.7% | 4.8% | 0.8% |
| games-half-histfix | 32 | 1597 | 783 | 783 | 49.0% | 48.8% | 1324 | 59.1% | 2.8% | 0.8% |
| games-gunner-histfix | 32 | 1872 | 531 | 531 | 28.4% | 28.4% | 875 | 60.7% | 4.2% | 1.9% |
| games-slasher-histfix | 32 | 1762 | 801 | 801 | 45.5% | 45.3% | 1735 | 46.2% | 5.3% | 0.7% |
| games-full-histfix | 32 | 1550 | 88 | 88 | 5.7% | 5.6% | 1209 | 7.3% | 4.7% | 0.0% |
| games-half-crowd0 | 32 | 1592 | 221 | 221 | 13.9% | 13.9% | 802 | 27.6% | 9.0% | 0.3% |
| games-half-nocrowd | 32 | 1410 | 0 | 0 | 0.0% | 0.0% | 623 | 0.0% | 8.8% | 0.0% |
| games-half-histfix-nocrowd | 32 | 1427 | 0 | 0 | 0.0% | 0.0% | 1045 | 0.0% | 6.5% | 0.0% |

| What the bot did in the 2 s after a forced pick-up | mix-hand | mix-gunner | mix-slasher | games-half | games-full | games-gunner | games-slasher | games-hand-gunner | games-half-histfix | games-gunner-histfix | games-slasher-histfix | games-full-histfix | games-half-crowd0 | games-half-nocrowd | games-half-histfix-nocrowd |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ball knocked loose by the defender | 0.1% | 0.3% | 0.4% | 0.2% | 0.3% | 0.0% | 1.1% | 0.0% | 0.0% | 0.0% | 0.1% | 0.0% | 0.0% | - | - |
| dead ball: out of bounds | 2.7% | 1.2% | 1.0% | 0.0% | 2.5% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 0.0% | 18.2% | 0.0% | - | - |
| shot (three) | 59.3% | 68.4% | 64.3% | 54.5% | 68.7% | 60.8% | 54.1% | 66.5% | 82.4% | 87.2% | 85.0% | 69.3% | 66.1% | - | - |
| shot (two) | 28.0% | 18.2% | 24.5% | 39.3% | 17.4% | 27.3% | 34.6% | 26.9% | 15.2% | 6.2% | 12.2% | 6.8% | 31.7% | - | - |
| still holding at 2 s | 9.8% | 11.9% | 9.9% | 5.9% | 11.2% | 12.0% | 10.2% | 6.5% | 2.4% | 6.6% | 2.6% | 5.7% | 2.3% | - | - |
| Forced pick-ups | 824 | 670 | 829 | 440 | 651 | 209 | 364 | 260 | 783 | 531 | 801 | 88 | 221 | 0 | 0 |

| Cause of the forced pick-up | mix-hand | mix-gunner | mix-slasher | games-half | games-full | games-gunner | games-slasher | games-hand-gunner | games-half-histfix | games-gunner-histfix | games-slasher-histfix | games-full-histfix | games-half-crowd0 | games-half-nocrowd | games-half-histfix-nocrowd |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| restart: the possession is under a second old | 62.5% | 65.4% | 68.2% | 46.1% | 75.7% | 22.0% | 47.8% | 59.2% | 77.1% | 11.3% | 10.7% | 46.6% | 60.2% | - | - |
| drive at a defender standing in the lane | 11.0% | 22.5% | 17.4% | 19.3% | 6.9% | 53.1% | 29.1% | 16.2% | 10.1% | 80.4% | 83.6% | 11.4% | 23.1% | - | - |
| walk to a spot past the defender (attack or reset) | 12.6% | 1.5% | 2.4% | 17.5% | 8.1% | 3.3% | 2.5% | 6.5% | 8.2% | 0.9% | 0.6% | 15.9% | 8.1% | - | - |
| other | 13.8% | 10.6% | 12.1% | 17.0% | 9.2% | 21.5% | 20.6% | 18.1% | 4.6% | 7.3% | 5.0% | 26.1% | 8.6% | - | - |
| Forced pick-ups | 824 | 670 | 829 | 440 | 651 | 209 | 364 | 260 | 783 | 531 | 801 | 88 | 221 | 0 | 0 |

| Scenario | Forced | Bounce to defender m | Handler to defender m | Cosine handler-defender vs handler-rim | Defender in the lane to the rim (cos > 0.8) | Handler speed m/s | Median dribble length s | Distance to rim m | In the protect stance | Before the clear |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 824 | 0.43 (limit 0.72) | 0.75 | 0.81 | 78.4% | 1.53 | 0.28 | 13.10 | 71.4% | 3.2% |
| mix-gunner | 670 | 0.46 (limit 0.72) | 0.75 | 0.82 | 78.1% | 1.76 | 0.28 | 15.73 | 56.6% | 3.4% |
| mix-slasher | 829 | 0.45 (limit 0.72) | 0.75 | 0.82 | 75.9% | 1.61 | 0.28 | 13.83 | 65.1% | 2.4% |
| games-half | 440 | 0.41 (limit 0.72) | 0.75 | 0.80 | 80.0% | 1.92 | 0.33 | 6.33 | 78.6% | 8.0% |
| games-full | 651 | 0.44 (limit 0.72) | 0.74 | 0.83 | 75.3% | 1.19 | 0.28 | 17.65 | 72.0% | 0.0% |
| games-gunner | 209 | 0.51 (limit 0.72) | 0.75 | 0.67 | 70.3% | 2.41 | 0.29 | 6.72 | 37.3% | 12.0% |
| games-slasher | 364 | 0.48 (limit 0.72) | 0.78 | 0.67 | 66.8% | 2.05 | 0.29 | 6.31 | 59.6% | 10.2% |
| games-hand-gunner | 260 | 0.38 (limit 0.72) | 0.75 | 0.81 | 81.5% | 2.02 | 0.28 | 6.79 | 85.8% | 12.3% |
| games-half-histfix | 783 | 0.49 (limit 0.72) | 0.73 | 0.80 | 73.1% | 1.73 | 0.28 | 7.03 | 83.8% | 2.2% |
| games-gunner-histfix | 531 | 0.56 (limit 0.72) | 0.70 | 0.79 | 91.0% | 2.52 | 0.27 | 7.50 | 15.1% | 7.3% |
| games-slasher-histfix | 801 | 0.57 (limit 0.72) | 0.70 | 0.80 | 90.0% | 2.55 | 0.27 | 7.44 | 42.9% | 1.5% |
| games-full-histfix | 88 | 0.44 (limit 0.72) | 0.77 | 0.77 | 73.9% | 1.47 | 1.28 | 15.67 | 58.0% | 0.0% |
| games-half-crowd0 | 221 | 0.26 (limit 0.42) | 0.70 | 0.86 | 85.1% | 1.77 | 0.28 | 6.63 | 91.4% | 2.3% |
| games-half-nocrowd | 0 |
| games-half-histfix-nocrowd | 0 |

| Scenario | Forced | Dribble began from a caught ball | Defender distance when the dribble began, m (mean) | median | Under the 1.3 m guard distance | Cosine (defender in the lane to the rim) | Pick-up within 0.6 s of the dribble starting | Median dribble length s | Defender was already within 1.3 m at the start | Bot's choice at the pick-up |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 824 | 100.0% | 1.18 | 1.30 | 32.0% | 0.74 | 60.9% | 0.28 | 28.5% | drive 49%, attack 34%, none 14%, reset 3% |
| mix-gunner | 670 | 100.0% | 1.27 | 1.30 | 21.2% | 0.82 | 77.5% | 0.28 | 18.4% | drive 74%, none 12%, attack 11%, reset 3% |
| mix-slasher | 829 | 100.0% | 1.28 | 1.30 | 22.7% | 0.82 | 73.2% | 0.28 | 20.0% | drive 71%, attack 14%, none 13%, reset 2% |
| games-half | 440 | 100.0% | 1.16 | 1.30 | 41.1% | 0.50 | 52.7% | 0.33 | 38.0% | attack 54%, drive 38%, reset 7%, none 2% |
| games-full | 651 | 100.0% | 1.24 | 1.30 | 24.0% | 0.92 | 72.0% | 0.28 | 22.6% | drive 60%, attack 22%, none 18% |
| games-gunner | 209 | 100.0% | 1.24 | 1.30 | 41.1% | 0.55 | 60.8% | 0.29 | 36.4% | drive 79%, attack 9%, reset 9%, none 3% |
| games-slasher | 364 | 100.0% | 1.17 | 1.30 | 41.5% | 0.51 | 56.9% | 0.29 | 36.0% | drive 76%, attack 12%, reset 8%, none 5% |
| games-hand-gunner | 260 | 100.0% | 1.16 | 1.30 | 40.4% | 0.48 | 63.5% | 0.28 | 35.8% | attack 53%, drive 35%, reset 12%, none 0% |
| games-half-histfix | 783 | 100.0% | 1.29 | 1.30 | 9.8% | 0.90 | 81.1% | 0.28 | 8.6% | attack 83%, drive 15%, reset 2%, none 1% |
| games-gunner-histfix | 531 | 100.0% | 1.42 | 1.52 | 15.3% | 0.79 | 88.1% | 0.27 | 12.6% | drive 89%, attack 5%, reset 5%, none 1% |
| games-slasher-histfix | 801 | 100.0% | 1.47 | 1.52 | 6.7% | 0.93 | 85.8% | 0.27 | 6.0% | drive 89%, attack 7%, none 2%, reset 1% |
| games-full-histfix | 88 | 100.0% | 1.47 | 1.30 | 21.6% | 0.81 | 37.5% | 1.28 | 17.0% | attack 59%, none 28%, drive 13% |
| games-half-crowd0 | 221 | 100.0% | 1.27 | 1.30 | 21.7% | 0.76 | 72.9% | 0.28 | 21.7% | attack 63%, drive 35%, reset 1% |
| games-half-nocrowd | 0 |
| games-half-histfix-nocrowd | 0 |

| Scenario | Forced pick-ups | In the first second of a possession | 1 to 2 s | 2 to 4 s | 4 to 8 s | Later than 8 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 824 | 62.5% | 11.5% | 13.2% | 10.8% | 1.9% |
| mix-gunner | 670 | 65.4% | 25.2% | 7.5% | 1.8% | 0.1% |
| mix-slasher | 829 | 68.2% | 17.6% | 10.5% | 2.7% | 1.1% |
| games-half | 440 | 46.1% | 16.4% | 18.6% | 15.0% | 3.9% |
| games-full | 651 | 75.7% | 7.2% | 5.4% | 9.1% | 2.6% |
| games-gunner | 209 | 22.0% | 57.4% | 16.3% | 3.8% | 0.5% |
| games-slasher | 364 | 47.8% | 27.7% | 18.7% | 4.9% | 0.8% |
| games-hand-gunner | 260 | 59.2% | 21.2% | 16.5% | 3.1% | 0.0% |
| games-half-histfix | 783 | 77.1% | 7.2% | 4.9% | 9.3% | 1.5% |
| games-gunner-histfix | 531 | 11.3% | 83.2% | 4.5% | 0.9% | 0.0% |
| games-slasher-histfix | 801 | 10.7% | 78.2% | 8.5% | 1.5% | 1.1% |
| games-full-histfix | 88 | 46.6% | 13.6% | 8.0% | 26.1% | 5.7% |
| games-half-crowd0 | 221 | 60.2% | 12.7% | 12.2% | 10.9% | 4.1% |
| games-half-nocrowd | 0 |
| games-half-histfix-nocrowd | 0 |

| Scenario | Restart pick-ups | Defender distance at the dribble start m | at the pick-up m | Dribble length s | Ball landed from the handler m | Angle between ball and defender ° | Ball to defender m | Defender speed m/s | Handler speed m/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mix-hand | 515 | 1.23 | 0.73 | 0.35 | 0.59 | 31 | 0.40 | 3.37 | 1.29 |
| mix-gunner | 438 | 1.22 | 0.75 | 0.34 | 0.60 | 33 | 0.44 | 2.78 | 1.47 |
| mix-slasher | 565 | 1.23 | 0.75 | 0.35 | 0.58 | 33 | 0.44 | 2.70 | 1.40 |
| games-half | 203 | 1.23 | 0.72 | 0.36 | 0.54 | 24 | 0.33 | 4.63 | 1.96 |
| games-full | 493 | 1.23 | 0.73 | 0.32 | 0.60 | 33 | 0.42 | 2.88 | 0.97 |
| games-gunner | 46 | 1.02 | 0.82 | 0.58 | 0.53 | 36 | 0.52 | 3.98 | 2.96 |
| games-slasher | 174 | 1.15 | 0.81 | 0.40 | 0.55 | 33 | 0.50 | 2.87 | 2.07 |
| games-hand-gunner | 154 | 1.23 | 0.73 | 0.38 | 0.54 | 24 | 0.34 | 4.85 | 1.97 |
| games-half-histfix | 604 | 1.29 | 0.73 | 0.29 | 0.52 | 41 | 0.48 | 4.62 | 1.56 |
| games-gunner-histfix | 60 | 0.97 | 0.84 | 0.42 | 0.52 | 43 | 0.58 | 4.61 | 3.27 |
| games-slasher-histfix | 86 | 1.22 | 0.79 | 0.40 | 0.45 | 40 | 0.56 | 4.47 | 3.26 |
| games-full-histfix | 41 | 1.68 | 0.73 | 0.42 | 0.53 | 31 | 0.40 | 4.72 | 1.46 |
| games-half-crowd0 | 133 | 1.28 | 0.70 | 0.30 | 0.56 | 16 | 0.24 | 4.67 | 1.93 |
| games-half-nocrowd | 0 |
| games-half-histfix-nocrowd | 0 |

**Why dribbles ended: mix-hand**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| forced pick-up (defender crowd) | 824 | 53.4% |
| gathered for a dunk | 681 | 44.2% |
| gathered for a layup | 37 | 2.4% |

**Why dribbles ended: mix-gunner**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| forced pick-up (defender crowd) | 670 | 50.0% |
| gathered for a dunk | 665 | 49.6% |
| gathered for a layup | 5 | 0.4% |

**Why dribbles ended: mix-slasher**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 1209 | 58.1% |
| forced pick-up (defender crowd) | 829 | 39.8% |
| gathered for a layup | 44 | 2.1% |

**Why dribbles ended: games-half**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 472 | 50.3% |
| forced pick-up (defender crowd) | 440 | 46.9% |
| gathered for a layup | 27 | 2.9% |

**Why dribbles ended: games-full**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| forced pick-up (defender crowd) | 651 | 58.8% |
| gathered for a dunk | 440 | 39.7% |
| gathered for a layup | 17 | 1.5% |

**Why dribbles ended: games-gunner**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 488 | 69.7% |
| forced pick-up (defender crowd) | 209 | 29.9% |
| gathered for a layup | 3 | 0.4% |

**Why dribbles ended: games-slasher**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 935 | 70.0% |
| forced pick-up (defender crowd) | 364 | 27.3% |
| gathered for a layup | 36 | 2.7% |

**Why dribbles ended: games-hand-gunner**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 266 | 49.8% |
| forced pick-up (defender crowd) | 260 | 48.7% |
| gathered for a layup | 8 | 1.5% |

**Why dribbles ended: games-half-histfix**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| forced pick-up (defender crowd) | 783 | 59.1% |
| gathered for a dunk | 519 | 39.2% |
| gathered for a layup | 22 | 1.7% |

**Why dribbles ended: games-gunner-histfix**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| forced pick-up (defender crowd) | 531 | 60.7% |
| gathered for a dunk | 344 | 39.3% |

**Why dribbles ended: games-slasher-histfix**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 910 | 52.4% |
| forced pick-up (defender crowd) | 801 | 46.2% |
| gathered for a layup | 24 | 1.4% |

**Why dribbles ended: games-full-histfix**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 1121 | 92.7% |
| forced pick-up (defender crowd) | 88 | 7.3% |

**Why dribbles ended: games-half-crowd0**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 550 | 68.6% |
| forced pick-up (defender crowd) | 221 | 27.6% |
| gathered for a layup | 31 | 3.9% |

**Why dribbles ended: games-half-nocrowd**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 594 | 95.3% |
| gathered for a layup | 29 | 4.7% |

**Why dribbles ended: games-half-histfix-nocrowd**


| Why the dribble ended | Count | Share |
| --- | ---: | ---: |
| gathered for a dunk | 1004 | 96.1% |
| gathered for a layup | 41 | 3.9% |

