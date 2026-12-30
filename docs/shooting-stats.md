# Shooting statistics

Status: **in play** (13 December 2026). Turn it off with "Shot stats on" in the Shot stats folder
of the tuning panel to get the older system back. The model is `src/shotmodel.js`, the measured make
map the game aims from is `src/shotmap.js` (generated), the calibration harness is
`tools/calibrate.js`, and its tables are in [tools/calibration/tables.md](../tools/calibration/tables.md).
The decisions behind it are at the end.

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

The director's anchors (13 December 2026):

- **A wide-open green from a range you are competent in goes in 95%.** Missing one feels awful.
- **A max-rated shooter with a defender within about 2 m drops to about 60% on a green.** Revised 14 December 2026: a green three over a strong contest (0.65) goes in **about 40%** (41% for a 99 shooter, 35% for a 75). The green is the shooter's skill and the hand in the face the defender's, so the contest bites hardest on a green (`contestGreenLogit` -5.0); off the green it takes only `contestOffGreen` (0.6) of the finish rate (-4.1), which keeps the drill's threes at about 32%. The tables below are from before the revision.
- **Off the green it falls away from there.** Ratings widen or narrow the green window, and
  contests shrink it too.

So the model starts from the open green and takes away. All effects add in **log-odds** (logit),
the standard way to stack effects on a chance: nothing ever leaves 0-100%, and each part can be
listed in the log ("open green 95%, contest 0.61 -2.54 = 60%").

```
chance = open green 95%
       - (75 - rating) x 0.05            only below "competent" (75) for that range: close, mid, three
       - deep shots                      past 7.5 m, 3x the real curve's drop (10 m green: 67%)
       + contest x -5.0 on a green,      0 open .. 1 hand in face; up to 1.2x harder for low ratings
                 x -4.1 x 0.6 off it     (finishes: -4.1 x the dunk or layup share)
       + off the green                   just outside -2.2 (95 -> 68%), worst release -5.5 (-> 7%)
       + drift x -0.4 per m/s            moving, ungathered shots only
       clamped to 1%..99%

green window = panel green x (1 + (rating - 75) x 1.5%) x (1 - contest x 0.5)
```

Contest is a number 0..1 that the defender work provides: 0 is nothing bothering the shot, 1 is
the best possible contest (tall, long, jumping on time, hand in the face). It is worked out there
from the defender's height, reach, block rating, vertical, and whether and when they jump, so an
average defender at 2 m contests less than a strong one. The "about 60% at 2 m" anchor is a strong,
well-timed close-out, about 0.6. For tests the model also has a distance-only stand-in that treats
every defender as a strong one (none from 3.5 m out, full at 0.9 m; 2 m is 0.61); the "Defender"
columns below use it, so they are the strong-defender case.

What it gives for a 7 m three (all sliders):

| Three rating | Open green | Defender 3 m | Defender 2 m | Defender 1 m | Just off green, open | Half off, open | Worst, open | Green window open / 2 m |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 99 | 95% | 93% | 60% | 24% | 68% | 29% | 7% | 98 / 68 ms |
| 85 | 95% | 93% | 57% | 20% | 68% | 29% | 7% | 83 / 57 ms |
| 75 (competent) | 95% | 92% | 55% | 18% | 68% | 29% | 7% | 72 / 50 ms |
| 60 | 90% | 85% | 33% | 7% | 50% | 16% | 4% | 56 / 39 ms |
| 45 | 81% | 72% | 17% | 3% | 32% | 8% | 2% | 40 / 27 ms |

At or above competent, ratings show up in the green window and in how well a shooter holds up
against a contest; below it they also lower the chance itself. The real-life league numbers in
section 1 now only shape how fast deep shots fall off, since the director chose an arcade green
over real-life odds.

### Against the defender model

Contest values from the defender work's sweep (PR 16, `tools/defense-sweep.md`, 13 December 2026,
our jump shot, defender jumping on time unless it says otherwise), run through `makeChance()` for a
7 m three. The green window also shrinks with contest, which is not in these numbers: a contested
green is harder to hit as well as less likely to drop.

| Defender | Distance | Contest | 99 green | 75 green | 60 green | 45 green | 99 just off green |
|---|---:|---:|---:|---:|---:|---:|---:|
| Small guard | 2.5 m | 0.23 | 88% | 87% | 75% | 57% | 45% |
| Small guard | 2 m | 0.36 | 81% | 79% | 62% | 41% | 32% |
| Small guard | 1.3 m | 0.54 | 67% | 63% | 41% | 22% | 19% |
| Wing (default) | 2.5 m | 0.31 | 84% | 83% | 67% | 47% | 37% |
| Wing (default) | 2 m | 0.49 | 72% | 68% | 47% | 27% | 22% |
| Wing (default) | 1.3 m | 0.74 | 48% | 41% | 21% | 10% | 9% |
| Big | 2.5 m | 0.38 | 80% | 78% | 60% | 39% | 31% |
| Big | 2 m | 0.60 | 62% | 56% | 34% | 18% | 15% |
| Big | 1.3 m | 0.90 | 32% | 25% | 11% | 5% | 5% |
| Elite rim protector | 2.5 m | 0.42 | 77% | 74% | 55% | 34% | 27% |
| Elite rim protector | 2 m | 0.65 | 57% | 51% | 29% | 14% | 13% |
| Elite rim protector | 1.3 m | — | block | block | block | block | block |
| Wing, stays down | 2.5 m | 0.07 | 93% | 93% | 87% | 75% | 61% |
| Wing, stays down | 2 m | 0.13 | 92% | 91% | 83% | 69% | 55% |
| Wing, stays down | 1.3 m | 0.20 | 89% | 89% | 78% | 61% | 48% |

**In play (13 December 2026).** The director found most greens missing. The cause was the
defender: it guards 1.3 m in front and jumps at every shot, a contest of about 0.8 (block rating
70), which put a competent shooter's green at about 33%. The default defender is now an average
wing (1.98 m, 2.06 m wingspan, 0.70 m jump, block rating 50), which contests about 0.67 from the
same spot: a competent shooter's green against it is about 49%. A "Defender build" pick in the
panel switches between small guard, average wing, big and elite rim protector. The anchors and the
contest effect are unchanged.

Right after release the chance is shown beside the shooter (for example "49%" over "Green ·
contest 0.67"), and the result is added when the shot ends.

### Where each input comes from

- **Distance and range**: from the release spot to the rim centre; behind the line = three.
- **Ratings**: per shooter and per range, carried next to `shooterRelease()`, which already lets
  each shooter have their own green window and fill time. `greenWindow()` sets the width.
- **Meter**: `gradeMeter()` already computes how far outside the green a release was (`bad`,
  0..1) and early or late. The model takes those as they are.
- **Contest**: a number 0..1 from the defender work, or the defender's distance, which
  `contestFromDistance()` turns into one. Blocks stay physical and separate.
- **Drift**: the moving-shot drift speed `gradeMeter()` already measures.

### Delivering the chance with real physics

**Roll first** (the director's choice). At release the game works out the chance, rolls it, and
then picks an aim point from the measured make map so the real flight does what was rolled:

- A **make** aims where shots went in from every measured spot around this one (the two nearest
  distances and angles), with a 5 cm margin of makes all round, clustered near the centre: mostly
  swishes, some rim-ins.
- A **miss** aims where shots missed from all those spots, with the same margin. It sits close to
  the edge of the make region (a rim-out) and farther out the worse the release: short for an
  early release, long for a late one, never so long or wide that it could bank in.
- The log says it all in one line, for example: `Chance (three from 7.0 m): open green 95%,
  contest 0.81 -3.62 = 34% | roll 0.16: MAKE, aim picked from the 6.75 m 0° / 7.5 m 0° maps`.
- If the physics ever disagrees with the roll, the log says so with a warning.

`npm run calibrate -- --verify-only` plays planned shots through the same code from random spots on
both halves, both release heights. On 3,714 shots, 3 did something other than the roll (0.08%):
the rim is chaotic right at the edge of the make region. About 0.4% of spots (a set shot from
under 1 m, deep corners) have no measured aim and fall back to the older spread aim.

Shots with no meter (the F admin key) count as on time. Mouse test shots still use the shot
quality slider.

## 3b. Over 75, the proposal on the shooting court (M213, `shotElite`, 0 in the normal game)

The page `?try=shots` (`src/shotlab.js`): five set-ups that start again by themselves, a shooter of 40, 75 or 99, a guard's height and block and vertical, and today's shooting ("Now") beside the
proposed one ("New"). CJ judges it there; his words are turned into the cells of `SHOT_ELITE` (`src/shotmodel.js`), and the table is locked here when he says it is close enough to real and fun. **Not
locked yet: this is the third proposal (30 Dec).** Outside the green there are steps and no slope, wider for a better shooter; past the second it is a miss, 1% for everybody (CJ, 30 Dec: "segmented", "stretch the
gap", "a higher room for error the better the player is"). A three from 7.2 m on New, in % (today at 75 in brackets):

| Rating | 40 | 60 | 75 | 90 | 99 |
|---|---|---|---|---|---|
| green, nobody near | 60 | 75 | 85 (95) | 94 | 99 |
| green, some hand (contest 0.35) | 20 | 37 | 56 (74) | 76 | 90 |
| green, strong hand (0.65) | 4 | 11 | 23 (35) | 40 | 55 |
| first step off the green, nobody near | 14 | 28 | 44 (62) | 66 | 82 |
| second step, nobody near | 4 | 9 | 16 (48) | 30 | 45 |
| width of a step, s | 0.015 | 0.024 | 0.03 | 0.04 | 0.048 |

Straight lines in log-odds between the cells; twos, deep shots, drift and a hand on a badly timed shot keep today's part. The board keeps every shot by combination (how early or late in s, the step, the hand, how fast
he moved, the game's chance, made): `SL.book` in `src/shotlab.js`, in the browser; "Copy all" gives it as text. Jump and set shots only. `node tools/shot-lab.js table` prints it and shoots it through the real game.

## 4. Keeping it calibrated

There are two levels of calibration:

- **Per shot (this harness).** The anchors in section 3 (95% for an open green, about 60% against a
  strong close-out at 2 m) are delivered exactly by the make map, so a shot's stated chance is
  its real chance.
- **League level (once matches run headless).** When the headless match simulation exists
  ([issue #1](https://github.com/ZexAU/ZBall/issues/1)), run many matches between evenly matched
  teams and tune the sliders until **team three-point percentage lands between 30% and 40%**
  overall, the same as real basketball. Per-shot anchors say how a single shot feels; this target
  makes sure that, after real shot selection, timing and defence, the game's box scores look
  like basketball. Tuning bot tendencies the same way is [issue #13](https://github.com/ZexAU/ZBall/issues/13).
  `npm run sim` ([headless-sim.md](headless-sim.md)) already prints the three-point percentage against this target;
  until real possessions exist it comes from a shooting drill, so treat it as a first check.
- **Twos by distance (14 December 2026).** The director's call: close and mid-range shots are easier than threes.
  A two gets the real curve's log-odds gap between its distance and an above-the-break three, times
  `twoDistScale` (the "Twos easier by distance" slider); threes are untouched. At 1 the gap was diluted by
  off-green misses and contests (twos only 4 points over threes in the drill), so the default is 2. Drill against
  the average defender, 200 matches, 28,960 shots:

  | Zone | Before | After | Real league average |
  |---|---|---|---|
  | 1.2 to 3 m | 33.5% | 50.2% | 46% (3-10 ft) |
  | 3 to 5 m | 32.1% | 43.7% | 44% (10-16 ft) |
  | 5 m to the arc | 33.0% | 39.6% | 40% (16 ft to the line) |
  | All threes | 34.7% | 34.8% | 35% |

  With no defender, twos go in 82 to 89% and threes 77%. An open green from three stays at 95%; an open green two
  is 97 to 99%.


- `npm run calibrate` refires the grid (about 3.5 minutes on 3 cores) and rewrites
  `tools/calibration/make-map.json` and `tables.md`. Re-run it after changing anything that moves
  the ball in flight or off the rim (drag, spin, release angles, rim or board bounce and grip).
  The map stores every tuning value it was made with.
- `npm run calibrate -- --check` also fires real randomised shots and compares them with the map.
- `npm run calibrate -- --tables` rebuilds the tables and `src/shotmap.js` from the saved map without shooting.
- `npm run calibrate -- --verify-only` checks planned makes and misses against the real physics.
- The game warns in the session log at start-up if flight or rim values differ from the ones the map
  was measured with.

## 5. Decisions (13 December 2026)

- **What a green means:** a big boost that is still a percentage, anchored at 95% open for a
  competent shooter and about 60% for a max-rated shooter with a defender at 2 m.
- **How the chance is delivered:** roll first, then aim so the shot does what was rolled.
- **Contest strength:** strong, so defence clearly matters (the anchors above set it).
- **Ratings:** spread the chance below competent and set the green window; contests shrink the
  green too.

The director calls this the foundation: more variables (shot types, fatigue, hot streaks, the
defender's own ratings) will come later and stack in the same way.

## Shot types

Every shot is one type from `SHOT_TYPES` in `src/shooting.js`, picked from the situation by `pickShotType`: the
free-throw line gives `freeThrow`, a finish gives `dunk` or `layup` (`oopDunk` / `oopLayup` off a lob), and the
shot stick gives `jumper`, which settles as `set` or `jumper` at the release from whether you are on the floor. Each type
owns its jump (`stick`, `never` or `finish`), its tap-shot release time, its facing lock and its pose (`shotPose()`,
read by `src/anim.js`).

The free throw is a set shot: the feet never leave the floor, in stick mode or split mode, and Cross does nothing on
the line. It releases from the standing shoot anchor (about 2.25 m instead of 3.26 m for the hop) and the hips sink
with the meter. The make chance is unchanged: `makeChance` reads the spot, not the type, and the make map has a 2.4 m
release height layer, so the aim still delivers what was rolled.

A jump shot's landing costs a recovery (`shotLandRecover`, `shotLandDrift`, `shotLandSpeed` in the Shooting panel):
for about 0.3 s after a full-height jump you move at a quarter of top speed, easing back to full, and cannot jump.
A smaller hop recovers faster, drift at landing (a fade or a moving shot) adds to it. It is the same body for people
and bots, so nobody can shoot and chase their own miss every time.

Next types to split out, each a new entry plus a line in `pickShotType`: fadeaway (released falling away, more drift
allowed away from the rim), floater (released rising, short range), hook, step-back, and a pull-up off the dribble.

## Bot release timing (M38, 17 Dec 2026, measure only)

`node tools/bot-release.js` (1v1 half court, 24 seeds; `--five` for Watch 5v5) notes, per bot jump shot, the bot's decision
(planned hold, drawn timing error), the meter at release and the shot record (defender distance, result). Settings as /test/.

- **Jump-shot decisions follow the rule** (a hold drawn around the green's centre with an error from the rating): drawn error mean
  0.5 ms, sd 30.0 ms (30.0 asked) in 1v1; 0.6 / 30.1 in 5v5; the same at every distance. The actual hold is about 12.5 ms longer than
  planned (one to two physics steps: the stick is let go on the first step past the hold), so they come out a little late
  (1v1: 9% early, 59% green, 33% late).
- **The early wide-open shots are finishes that never happened.** The bot decides a layup or dunk (`src/bot.js` 525) and taps the
  stick for `flickWindow + 0.05` s (`src/bot.js` 526). The game's own choice (`finishFor`, `src/finishing.js` 35) gives a finish only
  on the floor, in front of the rim, in range and closing; otherwise the tap is a jump shot, graded on the meter (`gradeMeter`,
  `src/shooting.js` 131) at 33%: 280 ms early, make chance a few per cent. The bot's check has neither the floor nor the behind-the-rim
  test, so it asks for a layup in the air after an offensive rebound. Of 120 such shots in 1v1 (today's Animation build), 69 were in
  the air, 14 behind the rim, 37 had the game's agreement at the decision (not traced further).
- On the 16 Dec build (099a203, the research room's run) these were 271 shots, and 179 of the 188 wide-open jump shots: that is the
  "179 of 188 early" measurement. Today: 20% of wide-open shots early, 61% green, 69% made (1v1).

## Why "the make map is out of date" is logged (M87, 18 Dec 2026)

A fresh calibration moved 392 of 147,290 aim points (0.27%): the map was not out of date. In 88 to 89 bot games per map the warning came mostly (81 of 104,
97 of 128) from jump shots let go behind the backboard's face: `spotFrame` caps the angle at 90 degrees, so they are rolled as close shots and the glass stops
them. The rest: heaves past 10 m (where the map ends) and balls a player took off the rim. From normal spots the roll and the physics disagreed on 4 of about
3,000 shots. Not fixed: see M87's proposals in `mediator/TASKS.md`.
