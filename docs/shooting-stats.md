# Shooting statistics: proposal

Status: **proposal**. Nothing here is wired into play yet. The model is in `src/shotmodel.js`
(not in `FILES` in `src/boot.js`), the calibration harness is `tools/calibrate.js`, and its
measured tables are in [tools/calibration/tables.md](../tools/calibration/tables.md). The open
design choices are listed at the end and need the director's call before the model goes in.

## The idea in one paragraph

Every shot gets a **make chance** first, worked out from plain, listed inputs: distance, the
shooter's rating for that range, how the meter was timed, how contested it was and how fast they
were drifting. Then the physics **delivers** that chance: a measured make map says exactly which
aim points go in from that spot, so the game can aim the shot so that it truly goes in that often.
After release the flight, rim and board are real, as now. This keeps design principle 1 ("outcome
first, physics after", "misses come from the shot grade") and turns it from a feel into a number
that can be tuned, logged and tested.

## 1. What real shooting looks like

League averages, 2024-25 NBA, from the league-average row of Basketball-Reference's team shooting
table ([NBA 2024-25 summary](https://www.basketball-reference.com/leagues/NBA_2025.html)):

| Distance | Share of shots | Made |
|---|---:|---:|
| 0-3 ft (0-0.9 m) | 22.6% | 69.6% |
| 3-10 ft (0.9-3 m) | 21.4% | 46.1% |
| 10-16 ft (3-4.9 m) | 9.1% | 44.3% |
| 16 ft to the line (4.9-7.2 m) | 4.8% | 40.0% |
| Three | 42.1% | 36.0% |
| Corner three (24.3% of threes) | | 38.8% |
| Above-the-break three (derived: the rest of the threes) | | 35.1% |
| Free throw | | 78.0% |

How much the shooter matters ([NBA.com, best shooters of 2024-25](https://www.nba.com/news/best-shooters-of-the-2024-25-season)):
catch-and-shoot threes average 37.4% and pull-up threes 32.9%; the best catch-and-shoot shooters on
volume make 44-47% (a few outliers 50%), the best pull-up three shooters 39-42%. Poor shooters who
still take threes sit around 28-31%. So the realistic spread on threes is roughly **29% to 45%**
around a 36% average.

How much the defence matters (NBA 2022-23 threes by distance to the nearest defender, quoted by
[Breakthrough Basketball](https://www.breakthroughbasketball.com/training/openshooting23data)):
0-2 ft 29.3%, 2-4 ft 29.4%, 4-6 ft 34.6%, 6+ ft 38.6%. A tight contest costs about **9 points** on
a three. Blocks are on top of that.

Zone names used below follow [Cleaning the Glass](https://cleaningtheglass.com/stats/guide/league_shooting):
rim (within 4 ft), short mid (4-14 ft), long mid (14 ft to the line), corner three, above-the-break
three. Our court is FIBA: the line is 6.75 m (6.6 m in the corners), shorter than the NBA's 7.24 m,
so our "line" three sits between the NBA long two and corner three in difficulty.

There is no good public league data past about 8 m, so the base curve's deep points are estimates
and marked as such in the code.

## 2. What the game does today, measured

`npm run calibrate` fired about 120,000 shots: from 11 distances, 3 angles round the hoop and 2
release heights, one shot at every aim point of a 2.5 cm grid (70 cm short to 90 cm long, 50 cm
either side). Each spot's make/miss grid is the **make map**. Any spread's make chance is then an
exact sum over the map. A check fired 400 normal randomised shots (through the game's own
`basketAim`) at 11 settings and matched the map within about 5 points every time, which is inside
the sampling noise of 400 shots (none was outside 2.5 standard errors).

What it shows (full tables in [tables.md](../tools/calibration/tables.md)):

- **A green release goes in 100% of the time from everywhere.** Green sets quality 1, which aims
  dead at the rim. That is the biggest gap from a stats system: today the meter is the only thing
  that matters.
- **The default quality 0.7 makes 66-94%** depending on distance, far above real shooting.
- **Distance barely matters past 4 m.** The ball is solved to drop into the rim at 42° or steeper
  from everywhere, so the rim is nearly as forgiving from 10 m as from 5 m (make region about
  900-1,400 cm² of aim from 4.5 m out). Real long shots are harder because people are less accurate from far,
  not because the rim shrinks. So the distance effect has to come from the model, not the physics.
- **Straight-on long misses can bank in.** From the top of the key, aims 50-90 cm long hit the
  glass and drop. From 45° and the corner they do not. So "late = long" is a little more forgiving
  straight on, which is real.
- **Corner shots have half the make region** (about 500 cm² against 1,100) because the rim is seen
  side-on, but because aim error is mostly long/short, the make chance at the same spread is only
  about 2 points lower.

## 3. The model

All effects add in **log-odds** (logit). That is the standard way to stack effects on a chance:
the same push moves 36% to 46% and 70% to 78%, so nothing ever leaves 0-100%, and each part can be
listed in the log ("base 35%, three rating 88 +0.25, early -0.66, contest -0.36 = 16%").

```
chance = base(distance)                  real league curve, average shooter, open, on time
       + rating(range) x 0.014 per point  ratings 0-99 per range: close, mid, three; 70 = average
       + meter                            green +0.6, edge of green 0, worst -2.2 (linear between)
       + contest x -0.9                   0 open .. 1 hand in face (from the defender thread)
       + drift x -0.25 per m/s            moving, ungathered shots only
       clamped to 1%..99%
```

What it gives (open unless said):

| | Mid 4.5 m, green | Mid, edge | Three 7.4 m, green | Three, edge | Three, green, hand in face |
|---|---:|---:|---:|---:|---:|
| Poor shooter (45) | 49% | 35% | 41% | 28% | 22% |
| Average (70) | 58% | 43% | 50% | 35% | 29% |
| Elite (95) | 66% | 52% | 58% | 43% | 36% |

"Edge" (just outside the green) is real life: an average shooter's open three goes in 35%,
an elite one 43%. The green is the game's reward on top. All these numbers are sliders.

### Where each input comes from

- **Distance and range**: from the release spot to the rim centre; behind the line = three.
- **Ratings**: per shooter, as `shooterRelease()` already allows. Ratings could also set the
  green window size and fill time (already per shooter), which is a separate choice below.
- **Meter**: `gradeMeter()` already computes how far outside the green a release was (`bad`,
  0..1) and early or late. The model takes those as they are.
- **Contest**: a number 0..1 from the defender thread. The model takes it as an input and does
  not care how it is worked out (distance and hand height at release is the natural choice).
  Blocks stay physical and separate.
- **Drift**: the moving-shot drift speed `gradeMeter()` already measures.

### Delivering the chance with real physics

Two ways, both using the make map (choice B below):

1. **Roll first.** Roll make or miss with the chance. Then aim at a point from the make map that
   gives that result: a make picks an aim point inside the make region, a miss picks one outside
   it, on the short side for an early release and the long side for a late one. Every shot then
   does exactly what was rolled, and the percentages are exact, not just on average. The ball's
   flight is still fully real.
2. **Set the spread.** Keep today's Gaussian aim, but choose its width from table 2 so that on
   average the chosen share goes in. Simpler, no roll, but any one shot can surprise, and early
   and late misses need the early/late bias folded into the table.

The map for a spot the grid did not fire from is interpolated between the nearest measured
distances and angles. The tables show the make region changes slowly between measured spots,
but that should be checked with `--check` at in-between spots before relying on it.

## 4. Keeping it calibrated

- `npm run calibrate` refires the grid (about 3.5 minutes on 3 cores) and rewrites
  `tools/calibration/make-map.json` and `tables.md`. Re-run it after changing anything that moves
  the ball in flight or off the rim (drag, spin, release angles, rim or board bounce and grip).
  The map stores every tuning value it was made with.
- `npm run calibrate -- --check` also fires real randomised shots and compares them with the map.
- `npm run calibrate -- --tables` rebuilds the tables from the saved map without shooting.

## 5. Choices for the director

**A. What a green release means.** *Decided 2026-12-13: option 1, big boost, still a percentage.*
1. *Big boost, still a percentage (as drafted).* Green adds a fixed amount: an average open green
   three is about 50%, elite 58%. Ratings always matter, the meter matters a lot.
2. *Green is a make when open.* Arcade-style: a green open shot goes in; contest and low ratings
   take it down from there. Ratings mostly act by shrinking or growing the green window.
3. *Green is real life.* The green gives the real percentage (36% three), off-green is worse.
   Most realistic, but timing a perfect release and missing two-thirds of the time can feel bad.

**B. How the chance is delivered.** Roll first (exact, misses still short or long by timing), or
set the spread (on average only). Recommendation: roll first.

**C. How strong a contest is.** Real life is about -0.42 logit (a tight contest takes 38.6% to
29.3%). Drafted at double that (-0.9) so it is felt in a game. A slider either way.

**D. How wide ratings spread.** Drafted to the real spread (a 45 three-point shooter about 28%
open, a 95 about 43%, before the green bonus). Games often widen this so ratings are felt more.

**E. Should ratings also change the meter?** The meter already supports a per-shooter green
window and fill time. Good shooters could get a wider green, poor ones a narrower one, on top of
or instead of the chance shift.
