# First headless calibration readout (13 Dec, cloud, main at 9b95c7c)

Shooting drill (`npm run sim`): a scripted shooter, all ratings 75, 45 ms timing spread, spots spread evenly over five zones. It is not a real match yet (no rules, no shot selection), so this is a first check of the shot model, not a league box score.

## With the average defender: 200 matches x 10 min, 28,571 shots

| Zone | FG% | Model chance | Green | Avg contest |
|---|---|---|---|---|
| Close (under 3 m) | 33.5% | 33.3% | 41.5% | 0.53 |
| Mid-range (3 to 5 m) | 32.1% | 32.2% | 41.6% | 0.55 |
| Long two | 33.0% | 32.0% | 41.2% | 0.55 |
| Corner three | 37.1% | 37.0% | 43.5% | 0.49 |
| Three above the break | 31.9% | 31.3% | 41.3% | 0.55 |
| **All threes** | **34.7%** (target 30-40%) | 34.4% | | |
| All twos | 32.9% | 32.5% | | |

Per match, three-point % has a median of 34.5% and the middle 80% runs from 26% to 42%.

## No defender: 100 matches x 10 min, 15,646 shots

Every zone lands at 76 to 78%: twos 78.2%, threes 76.3%.

## What it says

- **The make map is in step.** FG% matches the model's rolled chance in every zone, to within about 1 point.
- **Distance barely matters.** With all three range ratings at 75, an open shot goes in about 77% from anywhere inside 7.5 m, and a close shot is no easier than a three. Real open shots run roughly 60-70% at the rim, 40-45% mid-range and 37-40% from three. So either the range ratings need to carry the difference (a typical player rated higher close than from three), or the model needs a distance term of its own. That is CJ's call.
- **The contest decides almost everything.** By contest: 0 to 0.2 gives 72%, 0.4 to 0.6 gives 41%, and 0.6 to 0.8 gives 11%. In this drill the defender is nearly always on the shooter (about 88% of shots are contested 0.4 or more), which is why threes land in the 30-40% target. Real shot selection would take more open shots.
- **Timing:** about 42% of releases are green with the defender and 52% without (the contest shrinks the green). Green shots go in 63% of the time, early or late ones 12 to 14%.
- **Speed:** 80x real time per thread here (133x with no defender), and a 10 minute match takes about 7 s on one core.

Files: `drill-200-avg-defender.json` and `drill-100-no-defender.json` (the summaries), and `drill-200-avg-defender-shots.csv.gz` (every shot).

# Update, 14 Dec: twos easier by distance (twoDistScale 2)

CJ's call: close and mid-range shots should go in more than threes. Twos now get the real league curve's gap to an above-the-break three, doubled (at 1x the gap shrank to 4 points in the drill, and 3x overshot). Threes are untouched.

| Zone | Before | After, with defender | Real league average | After, no defender |
|---|---|---|---|---|
| 1.2 to 3 m | 33.5% | 50.2% | 46% (3-10 ft) | 88.5% |
| 3 to 5 m | 32.1% | 43.7% | 44% (10-16 ft) | 85.1% |
| 5 m to the arc | 33.0% | 39.6% | 40% | 82.5% |
| All threes | 34.7% | 34.8% | 35% | 77.2% |

Files: `drill-200-avg-defender-twos2x.json` and `drill-100-no-defender-twos2x.json`.

# Update, 14 Dec: ball physics to real numbers (FIBA floor, board and ring bounce, ring size, rim grip, drag Cd 0.54, spin lift)

Make map re-measured with `npm run calibrate`. Shooting drill, average defender, 200 matches (28,652 shots):

| Zone | Before (twos2x) | After | Model chance |
|---|---|---|---|
| Close (under 3 m) | 50.2% | 51.2% | 51.1% |
| Mid-range (3 to 5 m) | 43.7% | 43.9% | 43.7% |
| Long two | 39.6% | 39.4% | 38.9% |
| Corner three | 37.4% | 36.8% | 37.0% |
| Three above the break | 31.8% | 32.2% | 31.6% |
| **All threes** | 34.8% | **34.6%** | 34.5% |

After merging main (bots, reach, locomotion): 120 matches, threes 35.0%, twos 45.3%. File: `drill-200-avg-defender-realphysics.json`.
