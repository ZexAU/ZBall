# Physical limits by height (proposal, for CJ to approve)

Status: **direction chosen by CJ (14 Dec, section 4a). Built (#238): the speed and vertical restretch and height ceilings, `src/limits.js`, `npm run check:limits`; and (T14, section 4b) the quickness and strength ceilings and the body formulas from research brief 4. Not built: the advanced view, the Real limits indicator, the re-price, fatigue.** Issue: tied to #187 (tuning extremes). Numbers come from
`data/reference/physical-limits.json` (each with a source id in `sources.json`); every table below is printed by
`node tools/physical-limits.js`, which reads that file and the presets in `src/menu.js` and `src/panel.js`, so a change to
either shows up by re-running it. Anything I made up is marked **authored**.

## The short version

- A body's height predicts its other numbers well: standing reach (+1.41 m per m of height), weight (+123 kg per m), wingspan
  (+1.09 m per m), and, going the other way, **vertical falls 0.44 m per m of height** and **3/4-court sprint time rises 0.83 s
  per m**. Shorter players jump higher and run faster; that is the whole envelope idea.
- **Dunking** needs the hand 0.18 m over the rim (3.23 m) once the arm geometry of a dunk is paid for. Going by the game's own
  geometry, about **44% of combine players at 1.85 m can dunk, 10% at 1.75 m, 1% at 1.65 m**. The shortest height a
  record-best jump can dunk is about **1.64 m** (average wingspan). Spud Webb (listed 1.70 m, 42 in) is a plausibility check:
  the game would need 1.14 m of him, so it is a touch strict at 7 cm, not wrong.
- **Speed**: the best 3/4-court time ever at the combine is **2.87 s** (a guard). Along the height trend that is a cap of
  2.87 s up to about 1.95 m, rising to **3.03 s at 2.15 m and 3.11 s at 2.25 m**. In the game's units (quickness 38): **7.8 m/s for guards,
  7.3 m/s at 2.15 m, 7.1 m/s at 2.25 m**. Typical (not cap): 6.8 m/s at 1.85 m, 6.3 m/s at 2.15 m.
- **Presets that break a cap today**: **Slasher** (sprint 7.8 m/s = 2.84 s, faster than anyone ever tested; regular jump 1.27 m,
  past the 1.22 m record) and **Unicorn** (sprint 7.3 m/s at 2.21 m = 3.04 s, 0.04 s past the cap for that height; regular
  jump 1.27 m, a touch height of 4.28 m against a real 3.70 m). Balanced, Sharpshooter and Big are inside everything.
- **The regular jump is arcade high on purpose** (Balanced 1.08 m; a real average player's whole max vertical is 0.88 m). The
  dunk jump (0.65 x jump + 0.2 m run-up) lands on the real number (Balanced 0.90 m against 0.88 m, z +0.3). So limits should
  be measured on the **dunk-equivalent vertical**, and the menu should show that number, not the 108 cm it shows now.
- **Are the numbers simple enough for tonight?** Yes for height, reach, vertical, sprint and dunk feasibility: they are
  straight lines through five position means plus one record each, already computed. Not simple: quickness (needs a lane-drill
  run in the sim), strength (the combine's bench test is a weak proxy), and a published sprint-speed (m/s) source. See "Not
  covered".

## 1. Sources and what they can and cannot say

| Id | What | Used for |
|---|---|---|
| `combine-frontiers` | Frontiers in Psychology 2019, doi 10.3389/fpsyg.2019.02359: NBA draft combines 2000 to 2018, 3,610 players (1,160 drafted, 2,450 undrafted), per position, mean and sd | Every envelope |
| `slamdunk-combine` | PMC10906826: 16 dunk contest finalists against 16 eliminated players, same tests | What dunkers look like (finalists: 1.93 m tall, reach 2.58 m, max vertical **1.02 m**, sprint 3.15 s) |
| `combine-records` | Topend Sports, NBA.com combine data 2000 to 2025 | Records: max vertical 48 in (**1.219 m**, Keon Johnson 2021), no-step 41.5 in, sprint **2.87 s** (Devin Carter 2024), lane agility 9.65 s, bench 27 reps at 185 lb |
| `wiki-combine` | Wikipedia | Tallest 2.31 m, heaviest 137 kg, lightest 68 kg |
| `hoopsaddict-short` | Hoops Addict (no source named for its number) | Spud Webb plausibility check only |
| `epley85` | Epley's one-rep-max formula (from memory, not fetched) | Strength |

Limits of the data, all of which matter:

- **Combine players are NBA prospects**, an athletic slice of people. "X% can dunk" means "X% of players who are tested for the
  NBA". That is the right population for a game with NBA bodies, and the wrong one for a "random person" mode.
- **Only five position means** carry the height trend (1.86 m to 2.08 m). Heights outside that are extrapolated straight
  lines; they are marked in the tool output. The shortest (under 1.75 m) are the least trustworthy: vertical keeps rising
  as you go shorter only if selection allows it (Webb's 1.07 m at 1.70 m is above the line's 0.96 m: one outlier, not a test of the line).
- **Sprint and agility are printed to one decimal** (agility sd to two). Slopes carry about +-0.05 s of rounding.
- **The combine's "max vertical" is a two-step approach touch**: hand reach, not centre-of-mass rise. How much is arm and
  heel is not in any source I found, so it is left out. The game adds its jump straight onto standing reach, so the two are
  compared as they are.
- **The 3/4-court sprint is an average speed from a standing start** (21.5 m, 3.2 s = 6.7 m/s). Peak speed is higher
  (about 9 m/s if the first second is a 0.9 s time-constant ramp, **authored**, not sourced). The game reaches top speed in
  0.2 s, so **the game's sprint speed is an average speed over 3/4 court**, and the 3/4 time it makes (`game34()` in the tool) is what
  gets compared. The panel text "NBA players top out around 8 to 9 m/s" is about peak speed and not what the slider does.

## 2. The envelopes

Linear fits on height (m), `n`-weighted over the five positions, sd = within-position sd:

| Measure | at height h | sd |
|---|---|---|
| Standing reach | -14.7 + 140.9 h cm | 6.8 cm |
| Wingspan | -6.7 + 109.1 h cm | 6.4 cm |
| Weight | -146 + 123.3 h kg | 8.6 kg |
| Max vertical | 170.4 - 43.5 h cm | 9.2 cm |
| Standing (no-step) vertical | 121.4 - 25.2 h cm | 8.4 cm |
| 3/4-court sprint | 1.71 + 0.83 h s | 0.17 s |
| Lane agility | 4.74 + 3.51 h s | 0.64 s (rounded data) |

The game's own reach formula (0.5 h + 0.79 wingspan) lands within 2 cm of the real standing reach at every position mean, so
reach needs no change.

**Realistic range** = mean +-2 sd. **Cap** = the all-time record, moved along the height trend: the record's distance from the
pooled mean (vertical +0.37 m, sprint -0.47 s) is added to the mean at each height. Vertical is also never past 1.219 m and
sprint never under 2.87 s. (Authored rule, chosen because it fits the data: the 1.219 m and 2.87 s records are 3.6 sd and 2.5 sd
from the pooled mean, so "mean + 3 sd" would be wrong in both directions.)

| Height | Reach | Max vertical: mean (range) | Vertical cap | Dunk needs | % who clear | 3/4 sprint: mean (range) | Sprint cap | Game speed: typical (range), cap |
|---|---|---|---|---|---|---|---|---|
| 1.65 m* | 2.18 | 99 (80-117) cm | 122 | 121 cm | 1% | 3.08 (2.74-3.43) s | 2.87 s | 7.2 (6.4-8.2), 7.8 m/s |
| 1.75 m* | 2.32 | 94 (76-113) | 122 | 106 | 10% | 3.17 (2.82-3.51) | 2.87 | 7.0 (6.3-7.9), 7.8 |
| 1.85 m | 2.46 | 90 (71-108) | 122 | 91 | 44% | 3.25 (2.91-3.59) | 2.87 | 6.8 (6.1-7.7), 7.8 |
| 1.95 m | 2.60 | 86 (67-104) | 122 | 77 | 83% | 3.33 (2.99-3.68) | 2.87 | 6.6 (6.0-7.4), 7.8 |
| 2.05 m | 2.74 | 81 (63-100) | 118 | 62 | 98% | 3.42 (3.07-3.76) | 2.95 | 6.5 (5.8-7.2), 7.5 |
| 2.15 m* | 2.88 | 77 (58-95) | 114 | 48 | 99.9% | 3.50 (3.16-3.84) | 3.03 | 6.3 (5.7-7.0), 7.3 |
| 2.25 m* | 3.02 | 72 (54-91) | 109 | 33 | 100% | 3.58 (3.24-3.93) | 3.11 | 6.1 (5.6-6.8), 7.1 |

\* outside the 1.86 to 2.08 m the data covers: a straight-line extension.

Heights, weights and wingspans themselves: tallest ever tested 2.31 m, heaviest 137 kg, lightest 68 kg. The tuning
sliders' ends first matched these (height 1.6 to 2.35, weight 60 to 150); since M3 (16 Dec) height runs 1.50 to 2.40 m everywhere a
build is edited (`heightMin`, `heightMax` in `src/tuning.js`), past the data on purpose: CJ, 16 Dec, the values are approximations
shaped for game feel and "we can extrapolate down if the player wants to be tiny". Each capped rating's ceiling has a slider too
(Player > "Height limit: ...", `ceilScale*`): 1 is the data, 0 no height limit, 2 twice as far below 99; the best-suited height keeps 99. Typical wingspan is **+10 to +14 cm over height** (guards +12, centres
+13.5); Balanced's +8 cm is a short arm, Unicorn's +19 cm is +0.9 sd for its height. No record wingspan is sourced yet.

**Strength** (weak data: upper-body bench at a fixed 83.9 kg load; bench results stopped being published after 2015, and many players skip it). Turned into a
one-rep max with Epley, per body weight: **1.44 BW at 70 kg, 1.31 at 85 kg, 1.22 at 95 kg, 1.08 at 110 kg**, falling 0.009 BW per
kg (sd 0.16 BW). The record 27 reps is 159 kg (1.9 BW for a guard). So a 130 kg player lifts about the same absolute weight as a
95 kg one (117 against 116 kg at the mean). The game's push force is `weight x (0.55 + 0.65 x strength/99)` body weights,
**linear in weight**: a 130 kg player at strength 60 pushes 1.7x what a 76 kg player pushes, where the lifts are about 1.15x.
Bench is not a leg drive, so I would not tune hard to this; I would flatten the weight advantage (see 3, last bullet).

## 3. What the game gives today, against the limits

(`node tools/physical-limits.js`; z = standard deviations from the combine mean at that height.)

| Build | Height / wingspan | Regular jump | Dunk jump (full run) | Dunk palm vs 3.23 m | 3/4 sprint (game) | Verdict |
|---|---|---|---|---|---|---|
| Balanced | 1.90 / 1.98 | 1.08 m | 0.90 m (z +0.3) | 3.27 m, 4 cm spare | 3.16 s (z -0.8) | inside |
| Sharpshooter | 1.93 / 1.98 | 0.99 m | 0.84 m (z -0.2) | 3.22 m, 1 cm short | 3.25 s (z -0.4) | inside |
| **Slasher** | 1.96 / 2.06 | **1.27 m** | 1.03 m (z +1.9) | 3.50 m | **2.84 s (z -2.9)** | **sprint faster than the record (2.87 s); regular jump past the record (1.22 m)** |
| Big | 2.08 / 2.20 | 0.94 m | 0.81 m (z +0.1) | 3.46 m | 3.57 s (z +0.7) | inside (slowish) |
| **Unicorn** | 2.21 / 2.40 | **1.27 m** | 1.03 m (**z +3.1**) | 3.91 m | **3.04 s (z -3.0)**, cap 3.08 s | **sprint 0.04 s past the cap; jump at the cap; regular-jump touch 4.28 m against a real 3.70 m** |

Other things the numbers show:

1. **The regular jump is about 1.5x the real number** (Balanced 1.08 m, defenders 0.70 m, combine max vertical 0.88 m). The
   code already knows: `kitVertical` scales a defender's jump from yours. Rebounds, blocks and jump shots use it, so a Balanced
   player's hands go to 3.59 m against a real 3.41 m. The dunk jump, which scales it by 0.65, is the calibrated one.
2. **The rating face for Vertical shows the regular jump** ("108 cm"). Against a 1.22 m record that reads as "Slasher is past
   a world record", when its dunk jump of 1.03 m is a 97th-percentile athlete. Show the dunk-equivalent number.
3. **Presets keep real bodies** (weight, wingspan, reach): all within 1 sd except Unicorn's weight (109 kg at 2.21 m, -2.0 sd; a
   leaner 7-footer than any tested player).
4. **#187 (standing on the rim) is not caused by any preset.** It needs a slider outside the real range: the tuning panel
   allows jump speed to 12 m/s (a 7.3 m jump), sprint speed to 12 m/s (3/4 court in 2.4 s), acceleration to 150 m/s^2, gravity
   from 0, and the build "Vertical" rating past 99. A realism cap stops builds reaching them from player creation; it does not
   stop the panel, and it does not fix the rules and physics outliers underneath (that is #187's sweep, still open).
5. **Speed vs height**: the game charges taller bodies more for athleticism (`costBodyTrade`), which is the same idea as the
   cap, but it is a price, not a limit.

## 4. How the game could enforce the limits

Three options. They can be mixed; I first recommended C; CJ chose the B direction with hidden units, see 4a, which supersedes the recommendation.

| | Option | What it does | Good | Bad |
|---|---|---|---|---|
| A | **Hard caps only** | A build editor clamps each athletic rating to `cap(height)` | Simple, predictable, nothing to price | Many ratings stop meaning 99 (a 7-footer's top speed is 7.1, a guard's 7.8); sliders feel broken to hit a wall |
| B | **Rating scales with height** | A rating is a percentile at your height: 75 = average for your height, 99 = cap. Physical value = `typical(h) + z(rating) x sd(h)` | One number per stat, the same 0-99 for everyone, the cap is built in | Rewrites every stored build and bot, every preset's feel changes, prices (value is in absolute m/s) must be redone |
| **C** | **Absolute ratings, a cap per height, a soft zone before it** | Ratings keep meaning m/s and cm. The editor shows three zones per stat for your height: realistic (to +2 sd), stretch (to the cap, costs extra) and outside (refused) | Keeps every saved build and the sim's pricing, matches "the taller you are the more athleticism costs", the dunk question is just "can this body dunk" | Needs the data in code and a UI marker; outside-the-cap builds need a defined home |

How C would work:

- **`src/limits.js`**: a pure function `bodyLimits(h, ws, kg)` returning `{ typical, lo, hi, cap }` for dunk-vertical, 3/4 sprint
  (and so game speed), weight and strength. The numbers are generated from `data/reference/physical-limits.json` by a tool (the
  way `src/shotref.js` is generated from the capture), so the code never holds an unsourced number.
- **Player creation (My Player, menu, gallery)**: the three zones are drawn on the rating bar; going past `cap` is refused
  with the reason ("nobody that tall has been timed faster than 3.03 s"). Stretch costs a surcharge on top of the price
  curve (`costStretch`, a slider). Changing height to a shorter body keeps ratings (higher caps) and to a taller one clamps them,
  and says so.
- **A "can dunk" line** in the build screen and the tuning panel: "Reach 2.51 m + dunk jump 0.90 m = 3.41 m; a dunk needs
  3.23 m + 0.14 m of arm geometry: 4 cm to spare." It is a number, not a rule, so a short body with a high vertical shows it
  becoming possible as the vertical goes up, and a build that cannot dunk is told why.
- **Free play and tuning panel**: keep the sliders, add one toggle, "Real limits" (on in Versus and online; free play defaults
  off, so the sandbox stays a sandbox). Separately, the panel's slider ends should stop at values that cannot break the
  engine (jump below the rim-sit height, for instance), which is the actual #187 fix and is independent of realism.
- **Presets and bots**: every preset and every bot build must pass the cap (a check, `check:limits`, reading the same data).
  Slasher moves inside it; Unicorn becomes either the only named "special" (documented, outside the cap on purpose, as it is
  over the 99 overall cap now) or moves inside it.
- **Online**: the host validates a guest's build against the same function on join, and clamps it. The data is in code on both
  sides; nothing new goes in the snapshot.
- **Strength**: flatten the weight term to `weight^0.67` (the usual allometric rule: force follows muscle cross-section, not
  mass; **authored**, the combine data fits a gentler slope still), so a heavy player's push stays an advantage, not a runaway.
  Not before CJ says so: it changes box-outs and post-ups.

Cost of building C: about a day. `limits.js` plus the generator (small), the rating bar zones and error text (menu spec change,
needs `docs/menu-spec-players.md` edits), two checks (`check:limits`, a unit check of `bodyLimits`), the can-dunk line, and
re-pricing the stretch zone. It touches no gameplay value until CJ picks the numbers.

## 4a. Decision (CJ, 14 Dec, revised) and what it means

CJ, first: the player should only see ratings; an optional advanced view can show the real statistics.
CJ, then: **ratings stay absolute and mean the same at every height, so builds are predictable. Height only caps how high each
rating can go, locking short or tall bodies out of 99.** Scaling a rating to height "just confuses the system".

That is **option C with the units hidden, and no stretch zone**; option B (rating relative to height) is rejected. It supersedes
the earlier recommendations in this document where they differ.

- **A rating keeps its meaning.** Speed 75 is 7.0 m/s at any height, vertical 75 is the same take-off, as today
  (`ratings.js`). Nothing about how a rating becomes physics changes, so presets, saved builds, bots and the prices stay valid.
- **Height sets a ceiling per rating**: `maxRating(stat, height)` = the rating whose physical value equals the cap for that
  height (section 2). The editor will not go above it; the bar shows the ceiling as the end of the track. No units are shown.
  A change in height that lowers the ceiling clamps any rating above it, and says so once.
- **Where the ceilings fall today** (`node tools/physical-limits.js`, at quickness 38; the vertical rating is measured on the
  dunk jump, 0.65 x jump + 0.2 m):

  | Height | Speed ceiling (m/s, rating) | Vertical ceiling (dunk cm, rating) |
  |---|---|---|
  | 1.65 to 1.95 m | 7.76, **90** | 122, 113 (not binding) |
  | 2.05 m | 7.55, **86** | 118, 109 (not binding) |
  | 2.15 m | 7.33, **82** | 114, 104 (not binding) |
  | 2.25 m | 7.12, **77** | 109, **99** (just reaches it) |

  So at today's scales, **speed is the stat that bites**: nobody reaches speed 99 (it is 8.2 m/s, faster than the best ever
  tested), a guard tops at 90 and a 2.25 m player at 77. Vertical only starts to bite at the very tallest. Weight, reach and
  wingspan are body numbers, not ratings, so they are not capped by rating.
- **The 99 principle (CJ, 14 Dec): 99 must be reachable by the best-suited body.** "What else would 99 be if no one could
  reach it." So each physical rating's scale is stretched until **99 equals the highest cap any height allows**, with 75
  (Balanced) held where it is. A taller or heavier body is then locked out of 99 by its ceiling, but some body reaches it. Checked
  against every physical rating:

  | Rating | Today's 99 | Best-suited body's cap | Result |
  |---|---|---|---|
  | Speed | 8.2 m/s (past the record) | 7.76 m/s (guard, 2.87 s) | **Restretch**: 99 = 7.76 m/s, 0.032 m/s a point (was 0.05); Balanced stays 7.0 |
  | Vertical | take-off 5.2 m/s, dunk jump 1.10 m, and the editor lets it past 99 (cap is rating 113) | 1.22 m dunk jump (record; take-off 5.55 m/s) | **Restretch**: 99 = 1.22 m, 0.040 m/s a point (was 0.025); Balanced stays 4.6 m/s. Today's 99 becomes about rating 87 |
  | Quickness | accel 48 m/s^2 | **unknown**: lane agility (record 9.65 s) needs a lane drill in the sim to map | Leave as is until the drill exists; the same rule applies then |
  | Strength | 99 = 1.2 BW push | Light bodies reach higher relative strength (bench 1RM cap 2.03 BW at 68 kg, 1.59 at 116 kg, 1.44 at 130 kg), so a weight-based ceiling would be about 77 at 116 kg | **Open**: Big's 85 would exceed it. The bench data is weak (section 2), so do not enforce a strength ceiling yet; 99 stays reachable at every weight until a better source exists |
  | Height, wingspan, weight | 2.25 m, ape +0.20 m, 130 kg | tallest 2.31 m, heaviest 137 kg; ape record not sourced | Body numbers, not capped; 99 is reachable |
  | Skill ratings (shooting, handling, block, perimeter, rebound) | n/a | not physical | No limit by body; height and wingspan already help block and reach |

  The restretch moves every preset's speed and vertical rating (the physical values do not change, the number on the bar does)
  and the prices, so it ships with a re-price (`tools/rating-value.js`) and the preset and stored-build conversion
  (`rating = 75 + (value - Balanced) / new slope`). It lands before the ceilings.
- **Short body, high vertical gives dunks** with no extra rule: the vertical ceiling is the same 113+ for every height up to
  about 1.95 m, the shorter body just has less reach to add it to. The advanced view shows the can-dunk line ("reach 2.32 m +
  dunk jump 1.10 m against 3.23 m + 0.14 m of geometry").
- **Advanced view** (toggle on the build screen, off by default): the physical values behind the ratings, the ceiling for
  your height, the percentile among combine players, and the can-dunk line. Players, bots and the gallery never need it.
- **The caps lock out of 99, not out of the build.** Specials (Unicorn) stay explicit exceptions; the tuning panel stays raw.
- **Cost, much smaller than option B.** No build conversion and no price re-run. `bodyLimits(h)` (generated from the reference
  data), `maxRating(stat, h)`, the editor ceiling and clamp, the advanced view, and `check:limits` (every preset and bot at or
  under its ceiling). Slasher's speed (rating 91 at 7.8 m/s, accel 44) comes down to the 90 ceiling. Gameplay change for
  Slasher and for any stored build over a ceiling, so it needs the full regression sims.

## 4b. Quickness and strength ceilings, and the body formulas (research brief 4, T14)

Source: `research-briefs/brief-4-result.md` (the project files; it cites its own S1 to S48). Every number is in `data/reference/physical-limits.json`
under `brief4`, one entry per ceiling, each with `source`, the brief's section and a mark; `src/limits.js` is generated from it and its header names the
sections; `npm run check:limits` fails if an entry loses its source, section or mark or is missing from this list. Marks: **data** a measured value,
**DS** read from a copy of the NBA.com table by a language model (unverified), **Est** the brief's own estimate.

| Entry | What it gives | Brief section | Mark |
|---|---|---|---|
| `laneTypical` | typical drafted lane agility: 11.1 s to 1.86 m, 11.1 + 0.0015 (h - 186)^2 to 2.08 m, then +0.05 s per cm | 6 Lane agility | Est |
| `laneBest` | the quickness ceiling: 9.97 s (modern record, Bone 2019) from 1.80 to 2.08 m, +0.08 s per cm above, eased to 10.2 s at 1.65 m | 6 Lane agility; S4 | data (record), Est (the slopes) |
| `laneOutlier` | Brewer 2001, 9.65 s: deliberately above 99, not used | 1a | data |
| `shuttleBest` | band bests 2.88 (1.75 m), 2.64 (1.95), 2.58 (2.05), 2.69 (2.15), 3.01 s (2.25). Recorded, not used for a ceiling (below) | 1b, 6 | data, one DS |
| `reaction` | reaction time is not height dependent: **not capped** | 1c, 6 | Est |
| `benchReps` | 60 strength = the typical 10 reps at 185 lb (84 kg), 99 = 26.5 reps; Epley 1RM = 84 x (1 + reps / 30) | 2a, 6 | data |
| `benchCeiling` | best reps by height: 13 at 1.65 and 1.75 m, 21 at 1.85, 26.5 from 1.95 to 2.05, 19.5 at 2.15 and 2.25 m, straight lines between | 2a, 6 | Est (1.65 and 2.25 m: no data, held at the neighbour); DS (1.75, 1.85, 2.15 heights) |
| `bmi` | mass = BMI x h^2, BMI 24.5 to 1.95 m, 25.3 at 2.05, 25.8 at 2.15, 26 at 2.25 | 2b, 6 | Est |
| `wingspan` | W = h + 10.8 cm + 5.8 cm z, z clamped to -2.7 to 4.3 | 3b, 6; S16 | data (fit), Est (spread) |
| `reach` | R = 0.656 h + 0.590 W + 8.47 cm, +-3 cm | 3b, 6; S18 | data |

How the ceilings read (`ratingCeiling`, `src/ratings.js`):

- **Quickness** is linear in lane time: 75 is the typical drafted time at 1.90 m (Balanced, 11.12 s) and 99 is 9.97 s, 0.048 s per point. The ceiling is
  `75 + (11.12 - laneBest(h)) / 0.048`: 99 from 1.80 to 2.08 m, **87 at 2.15 m, 70 at 2.25 m**, 94 at 1.65 m. Accel per point is unchanged (38 + 1 per 2.4 points).
- **Strength** is linear in the Epley one-rep max: 60 (average, Balanced) is 10 reps, 99 is 26.5. The ceiling is **99 from 1.95 to 2.05 m, 94 at 2.08 m,
  82 at 2.15 m and above, 92 at 1.90 m, 86 at 1.85 m and 67 at 1.75 m and below**. The brief's "20 reps at 2.15 m" is 19.5 here, from the one measured 19 (Leonard).
  Strength is the one rating a **guard-height body cannot max**: the record lifters were 1.95 to 2.05 m, and a 1.85 m best of 21 reps is a rating of 86. 99 stays reachable by a 1.95 to 2.05 m body.
- **Weight on a height change** keeps the build: the weight is scaled by the typical mass at the new height over the typical mass at the old (`weightAtHeight`), which
  is the old height-squared rule up to 1.95 m and a heavier build above it (BMI rises to 26). A stored build's weight is never touched.
- **Wingspan and reach**: `limitWingspan` and `limitReach` are in `src/limits.js` for the advanced view and for the checks. The game keeps its own reach (0.5 h + 0.79 W):
  at the presets it is 1 to 5 cm above the brief's regression (Balanced +1.5, Slasher +2, Big +3, Unicorn +5), inside the regression's own 3 cm residual plus the 4 cm the brief's two reach fits
  disagree by, and it is nearer the one tall record the brief names (Fall: game 310 cm, regression 304.5, measured 311). Changing it would move every block and rebound for no gain, so it stays.
- **Shuttle** is recorded but does not cap. Only the 1.75 and 2.25 m bands have more than one or two players, and the 2.58 s record (a 2.05 m player, unofficial) would
  put every guard at about 85 of 99, against the standing decision that 99 is reachable by a guard in lane agility. The lane curve is the brief's own ceiling (its section 6).
- **Reaction time** is not capped by height (brief 1c: no study measures it against height; skill moves it far more).

**Unverified inputs (used as given).** DS: Burrell's 21 reps and 187 cm (1.85 m bench best), Robinson, Barrett and Thomas's 13 (1.75 m), Leonard's 19 at 213 cm (2.15 m),
Graham's and Duncan's heights (26 reps at 1.95 and 2.05 m), Lucas's 10.44 (not used). Est: every typical curve, the lane slopes above 2.08 m and below 1.80 m, the bench
ceiling at 1.65 and 2.25 m (held), the BMI curve, the wingspan spread. Keep's 27 reps has no verified height; 26.5 is half a rep over the verified 26. Brewer's 9.65 is hand-timed
early-2000s and 0.32 s clear of anyone since. **Brief errors found:** its check line "Tacko Fall gives 309 cm" is not what its formula gives (0.656 x 226.7 + 0.590 x 249.6 + 8.47 = 304.5 cm, 6.5 cm under
the measured 311); the check keeps the formula, not the line. Its 2.15 m lane ceiling is "about 10.6 s"; the formula it states gives 10.53.

**What the game's own lane drill says (`node tools/lane-drill.js`).** The combine drill played with the game's movement rules takes 13.4 s at Balanced (the real typical is 11.1 s) and quickness
barely moves it: accel 30 to 48 (rating 56 to 99) changes the time by only 0.34 s, where top speed 7.0 to 7.76 m/s changes it by 1.1 s. Cause: from a jog the game builds speed at `sprintAccel` (9 m/s^2) and
the slides and backpedals run at the jog speed, so accel only decides the first metre of each leg. So the quickness rating's lane time is **a face, defined by the anchor (Balanced 75 = typical, 99 = the record), not
something the sim reproduces**; the ceilings by height hold because they are on the rating. Making quickness move the game as much as the real drill does is a gameplay change (issue filed), not part of this task.

**Presets, before and after** (rating / the ceiling at that height; "cap" marks a rating over its ceiling; nothing else in the table changed):

| Build | Height | Speed | Vertical | Quickness | Strength |
|---|---|---|---|---|---|
| Balanced | 1.90 | 75 / 99 | 75 / 99 | 75 / 99 | 60 / 92 |
| Sharpshooter | 1.93 | 69 / 99 | 70 / 99 | 75 / 99 | 45 / 96 |
| Slasher | 1.96 | 97 / 98 | 85 / 98 | 89 / 99 | 65 / 99 |
| Big | 2.08 | 50 / 90 | 67 / 95 | 56 / 99 | 85 / 94 |
| Unicorn (special) | 2.21 | 84 (cap 81, from #256) / 81 | 85 / 91 | 75 / 77 | 70 / 82 |
| Defender: small guard | 1.85 | n/a | n/a | n/a | 50 / 86 |
| Defender: average wing | 1.98 | n/a | n/a | n/a | 60 / 99 |
| Defender: big | 2.11 | n/a | n/a | n/a | 80 / 89 |
| Defender: elite rim protector | 2.16 | n/a | n/a | n/a | **85 (cap 82) before, 82 now** / 82 |

Only the elite rim protector defender changed: strength 85 to 82, because a 2.16 m body's best bench is 19.5 reps. Balanced is 75 in speed, vertical and quickness and 60 in strength, as before.

**Fatigue: future task, not built.** From brief 4 section 4 and 6 (sources S38 to S48). Fatigue should mainly cut how often and how long players run hard, not their single best effort:
- high-speed running falls 10 to 25% from Q1 to Q4 at full minutes (elite U19: high-intensity share of live time 17.6, 16.5, 16.7, 13.6%, about -22%; peak one-minute high-speed running -21%; distance per playing minute about -13%);
- per-effort caps at end-of-game fatigue: sprint speed about -2 to -3%, vertical 0 to -2%; repeated hard efforts without rest (dense 1v1) can take vertical down 6 to 12%, recovering to about -3% within 15 minutes (pros after repeated sprints 43.2 to 37.6 cm; recreational -5.8% at 2 min, -3.4% at 15);
- centres start lower (high-intensity share 15 to 16% of live time against 18 to 19% for guards) and lose a similar share;
- real games move jump height 0 to -2% (pros pre and post game: no significant change; 3x3 tournament 44.4 to 43.5 cm), so an in-game vertical drop must be small; no NBA quarter-by-quarter speed data exists (these are junior, semi-pro and lab numbers);
- one NBA study found in-game exertion explained under 1% of performance variation, so any fatigue slider should default small.

## 5. Questions, with defaults taken (review when CJ is back)

1. **Cap rule**: the all-time record moved along the height trend (section 2). *Default taken.* Alternative: mean + 3 sd.
2. **Restretch the scales so 99 is reachable** for speed and vertical (the 99 principle above). *Decided by CJ.* Quickness
   and strength: built in section 4b (T14).
3. **Presets**: Slasher moves inside its ceiling (speed 7.8 to 7.7 m/s at quickness 44; regular jump at or under the record).
   Unicorn stays a labelled special. *Default taken.*
4. **Free play and the tuning panel** stay raw, with a "Real limits" indicator that turns red outside the envelope. The
   engine-safe slider ends (#187: jump speed to 12 m/s) are a separate, small fix. *Default taken.*
5. **Strength**: keep the formula until the ceilings exist; then flatten the weight term to `weight^0.67` (authored) if CJ
   agrees. *Not decided.*
6. **Quickness and acceleration** need a lane drill in the sim; follow-up.

## 6. Not covered, and what I am least sure of

- **Quickness and acceleration.** The game's 38 m/s^2 is five times a human's; the combine's lane agility (11.1 to 11.9 s) is
  the only anchor, and it needs a drill played in the headless sim to map to `accel`/`decel`. Follow-up.
- **Peak speed in m/s.** No tracking source was read; the 9 m/s peak is derived from the 3/4 time with an assumed ramp.
- **Record wingspan and standing reach** (Gobert, Bamba, Fall): the page I read lists the names, not the numbers.
- **The short end.** Below 1.75 m the line is extrapolated, and the one data point (Webb) is anecdotal.
- **Strength.** One weak test; no leg-press or squat data was found. Treat the strength section as direction only.
- **Reach gain in the air.** A combine "vertical" includes arm and heel stretch, not only body rise. No source found.

## 7. The tool

`node tools/physical-limits.js` prints every table above. It writes nothing and the game does not read it. When a
proposal is accepted, the generator that writes `src/limits.js` should come from the same fits so docs and code never drift.

## 8. Fixed sizes in the code, M4 (16 Dec)

CJ, 16 Dec: "it should only action things it can do. if a player build can't dunk, the bot shouldn't assume it can, this should
extend to everything". This section measures and lists; it changes no code. Every fix is a later task (the Mediator's call).

### 8.1 The literal list (part 1)

`node tools/fixed-sizes.js` lists every numeric literal over 0.01 in the 18 files that place, pose or judge a body (`anim`,
`skeleton`, `stance`, `dribble`, `handling`, `pivot`, `finishing`, `shooting`, `reach`, `contact`, `defender`, `pdefense`, `player`,
`teammate`, `bot`, `botiq`, `intercept`, `moves`), one row each (file, line, value, category, unit from its comment, the code);
`--summary` counts them. It finds 2,540, the same set a full JavaScript parser (acorn) finds (none missing, none extra). Each gets a
category by fixed rules written at the top of the tool, loose toward "candidate" so nothing is dropped:

| Category | Count | Meaning |
|---|---|---|
| derived | 296 | multiplies or divides something carrying this body's size or a rating (`H`, `sc`, `plHeight`, `reachArm`, `plScale`, `rate*` ...) |
| angle | 209 | an angle (deg, rad, yaw, turn ...) |
| share/prob | 267 | a probability, logit, blend or share |
| text | 247 | a number in a log line or a display format |
| index, colour | 8 | array index, hex colour |
| **candidate** | **1,513** | a length, height, time or speed, or a plain number whose meaning needs a reader |

Per file (candidates / all): anim 251/506, skeleton 78/140, stance 57/94, dribble 8/13, handling 66/110, pivot 11/27, finishing
113/187, shooting 86/155, reach 43/84, contact 41/58, defender 126/270, pdefense 31/49, player 54/107, teammate 123/199, bot 315/412,
botiq 45/52, intercept 36/45, moves 29/32.

**Not done (stated plainly):** a written "what it controls, and is it a problem at 1.50 m and 2.40 m" for each of the 1,513
candidates. That does not fit the task's size; the full list is the tool's output, and the judged rows below are the fixed sizes
found to place, size or judge a body. Two traps for anyone reading the list: anchors (`ANCHORS` in `handling.js`, the dribble,
protect and move hand positions in `stance.js`, and their tuning values) look like fixed metres but are written for 1.90 m and
scaled in `plAnchor` (`handling.js` 19, `plScale()`); the tuning values whose comment says "for a 1.9 m player" (`reachLow`,
`followReach`, `dribbleHandSpeed`) are scaled where used. `anchorWorld` (`handling.js` 23) is the unscaled twin: it is used for the
teammate's and the defender's hands, which are drawn from fixed 1.90 m anchors whatever their height.

### 8.2 Judged fixed sizes (part 1)

"Problem" means the value stays the same while the body it describes changes. 1.50 / 2.40 is what goes wrong at each end.

| File and line | Value | What it controls | At 1.50 m / 2.40 m |
|---|---|---|---|
| `player.js` 4 `PR` | 0.30 m | radius of every player's body capsule (only the half height `ph` follows height, `player.js` 39) | **Problem.** A 1.50 m and a 2.40 m player are equally wide: same shielding, contact, box-out and spacing. Everything built on `PR` inherits it (below). |
| `defender.js` 12 `DEF_GAP` | 2 x PR + 0.05 m | closest the defender's centre gets to the shooter's in a jump | Problem through `PR`. |
| `contact.js` 26 `CONTACT_GAP`; `tuning.js` `foulTouch` 0.04 | m past two radii | what counts as bodies touching (contact, fouls) | Problem through `PR`: touching is judged on fixed-width bodies. |
| `finishing.js` 26 to 31 `finishStandoff`; `tuning.js` `dunkStandoff` 0.45, `layupStandoff` 0.9, `layupReachFwd` 0.3 | m | how far from the rim the body stops at the top of a dunk or layup, where the layup leaves the hand | **Problem.** The same chest-to-rim gap and hand reach forward for every arm length; a long arm reaches further over the rim than the plan says, a short one less. |
| `tuning.js` `dunkRunLift` | 0.20 m | extra jump height from a full-speed run | Problem (mild): the same 20 cm for every body and rating. |
| `finishing.js` 347 `plShoulder` | 0.2 m sideways | the shoulder's side offset for the finish arm (its height is 0.82 H, scaled) | Problem: shoulders 20 cm from the middle at any height. |
| `bot.js` 566 | `b.y > 1.4` m | a bot defender only reaches for a dribble lower than 1.40 m | **Problem.** Fixed ball height, not the defender's reach or the handler's dribble height (a 2.40 m dribble tops out near 1.34 m, close to the line). |
| `tuning.js` `botStealRange` 1.3 (`bot.js` 566) | m | how close a dribble must be for a bot defender to go for it | **Problem.** Fixed, not the defender's arm. |
| `tuning.js` `defPokeReach` 0.8 (`defender.js` 232 to 244), `defender.js` 237 `b.y < 1.6` | m | how close and how low a dribble the defender can poke | **Problem.** Fixed reach and height, not the defender's arm or height. |
| `tuning.js` `stealReach` 0.9 (`reach.js` 205, `pdefense.js` 92) | m | your poke: distance from the poking hand to the ball | Not a problem: measured from the hand, which follows the body (`pokeHand(body)`). |
| `tuning.js` `defBlockRange` 2.5 (`defender.js` 143, `bot.js` 287, 614) | m | the defender jumps at a shot only within this distance | **Problem.** Distance only: a defender that cannot get a hand to the release still jumps, and a long one that could does not. |
| `tuning.js` `defArmLean` 0.35, `defContestClose` 0.5, `defContestRange` 2.6, `defContestHandFade` 0.8 | m | how far the raised hand reaches out, and how a contest fades with distance | Problem for a defender of another size (`defArmLean` is partly scaled through `presenceLength` and wingspan, `defender.js` 92). |
| `tuning.js` `defVertical` 0.7 | m | the defender's jump height (a number, not a rating) | Problem: the defender's jump is not tied to its height or a vertical rating. |
| `intercept.js` 139 to 143 (`icActor(..., 0.65, ...)`); `bot.js` 237 `< 0.65` | 0.65 m | how close the ball must pass to your hands for a chase or a rebound jump | Problem: a fixed hand radius; the height it uses is measured (standing reach plus jump). |
| `tuning.js` `mateCatch` 0.65 (`teammate.js` 108, 109) | m | how close a pass must pass the teammate to be caught | Problem for a teammate of another size (the teammate's catch for you is scaled, `handling.js` 223). |
| `help.js` 8 `HELP.grabHigh` 2.3, `grab` 0.55 (not in the 18 files) | m | the help defender's catch height and radius | Problem: fixed, not its body. |
| `handling.js` 146 `PALM_OUT` 0.14, `PALM_UP` 0.105, `RECV_LEAD` 0.19 | m | palm to ball at a catch | Not a problem: hand and ball size, not body size. |
| `tuning.js` `pivotRadius` 0.45 (`pivot.js` 16) | m | how far the body may stray from the pivot foot ("a full stride") | Problem: a stride is a share of leg length. (The tool marks one use as scaled; the limit itself is fixed.) |
| `anim.js` 180 | 0.16 m cap, 0.02 m floor | landing dip of the hips | Problem (small): the same dip for every leg length. |
| `anim.js` 146 | 0.35 m | a jump in position bigger than this (beyond the body's own speed) resets the gait | Not a problem at the ends (a teleport test). |
| `anim.js` 38 `animPelvisRate` 2.5, and the gait thresholds 0.15, 0.35, 0.8 m/s (`anim.js` 164, 227, 244, 259, 336) | m/s | how fast the hips may move, when the body counts as idle, stepping or planting | Problem (mild): the same speeds mean different stride rates for short and long legs. |
| `tuning.js` `armRaiseTime` 0.18, `shotGatherTime` 0.18, `dunkSlamTime` 0.07; `skeleton.js` 267 `SKEL_SWAP_T` 0.14 | s | times of body movements | Not a problem at the ends that the checks can see; real limb times do change with limb length (no source here). |
| `bot.js` 43 to 60 (`moveSpeed`, `smotherDist`, `protectDist`, `contestLead`, `blockLead`, `blockMargin`), `bot.js` 96 `crash` 1.8 | m, m/s | the bot's decision thresholds | Mixed: court distances are fine; `smotherDist` 0.75 and `protectDist` 1.25 are body gaps that should follow the bodies' reach. |
| `tuning.js` `layupRange` 2.8, `dunkRange` 3.0, `closeRange` 3.0, `boxRange`, `boxZone`, `postRange`, `restrictedArea`, `OFFB` (`teammate.js` 246) | m | distances on the court | Not a problem: court geometry, the same for every body (but see `dunkRange` in 8.4). |

### 8.3 The checks at the ends (part 2)

Body for each probe: height as named, wingspan = height + 0.08 m (Balanced's +8 cm), weight moved with height as the game menu does
(`weightAtHeight`), ratings over the new ceilings pulled down (at 2.40 m: speed 75 to 69, quickness 75 to 45). Browser checks are
run unchanged with a preload (`tools/at-height.js`: `M4_H=1.50 node --require ./tools/at-height.js tools/pose-check.js`) that sets this body after the page loads **and after the animation viewer's reset** (the viewer puts
every player on the 1.90 m reference body when it opens, `animview.js` 302; a first run without that ran at 1.90 m and was
discarded). Every row was run once; the rows marked "re-run" twice, with the result named.

| Check | 1.50 m | 2.40 m | 1.20 m (probe) |
|---|---|---|---|
| `check:pose` | **FAIL** (2): postup loop 1 frame 322, bone pelvis-chest 0.57 m, was 0.45; pivot-jumpstop loop 1 frame 291, pelvis-chest 0.45, was 0.57 | **FAIL** (4): postup loop 1 frame 336, pelvis-chest 0.57, was 0.72; postup loop 2 frame 97, pelvis 0.51 m off the floor (stands at 1.20, crouch 0.91, gait plant); pivot-jumpstop loop 1 frame 57, pelvis 0.53 m; frame 301, pelvis-chest 0.72, was 0.57 | pass |
| `check:gather` | pass (dunk: hips sink 5.6% of height, 6.3 to 1.2 m/s; layup 6.6%) | pass, re-run pass (dunk 5.4%, 6.1 to 4.3 m/s both runs; layup 6.0%, **5.6% on the re-run**: the check is not fully deterministic) | pass (dunk 7.5%, layup 6.7%) |
| `check:crossover` (its own `--heights`) | pass | pass | **FAIL**, re-run: FAIL (10): "1.2 m move palm moved 4 cm in one frame (max 4)", both runs; **flaky detail**: one measured range in the stand line differs between the two runs (bounce 14..16 vs 15..16 cm), so the check is not fully deterministic |
| `check:dunk`: `dunk-path-check` (`--set plHeight, plWingspan`) | pass, **but 0 dunks**: no body at this height can dunk, so nothing was tested | **FAIL**, re-run identical: "APEX slam not at the top" 5 of 135 (big, run-up 3 m, every angle: slam at 642 to 650 ms falling at 4.1 m/s, apex at 383 to 392 ms); "BALL teleports" 5 of 135 (slasher, run-up 1.4 m, every angle: ball moved 15 cm in one step, in the carry). Also: all 135 clean dunks scrape the rim front by up to 5.1 cm | pass, 0 dunks (as 1.50 m) |
| `check:dunk`: `dunk-window-check`, `dunk-choice-check` | cannot run at another height without changing the check: each sweeps its own bodies (1.80 to 2.25 m) and sets the height itself | same | same |
| `check:dribblescale` | cannot be pointed at another height: its own builds (1.60/1.65 to 2.35/2.40 m) all pass, so 2.35 m with a 2.40 m wingspan is covered; 1.50 m is not | covered by its 2.35/2.40 build: pass | not covered |
| `check:limits` | cannot run at another height (it sweeps 1.60 to 2.35 m itself); passes. M3's Results give the ceilings at 1.50 and 2.40 m (all 0 to 99) | same | ratings at 1.20 m are not checked |
| 1v1 headless game (`sim/cli.js --rules half --matches 1 --seed 1`), 1.90 m for comparison: 91 to 73, close shots 22/52 (42%), 2 steals | 36 to 34; **close shots 0/48 (0%)**, all shots 41%; offensive rebounds 9.7% of misses | 123 to 110, re-run identical; close shots 31/37 (84%); **the ball lost to 16 steals by home and 19 by away** (vs 2 and 4 at 1.90 m); blocked 18.9% of shots; offensive rebounds 61% | 20 to 21; close shots 1/57; all shots 28% |

The sim's 1v1 swaps which body each side plays (both sides' numbers move with `plHeight`); the game rows are what the sim prints,
not a claim about which side the set height played. One game each: a single game is deterministic (the re-run is identical) but
is one sample, not a rate.

### 8.4 Where bots choose an action (part 3)

| Action | Where | Asks the body model, or assumes? |
|---|---|---|
| Shot (jumper) | `bot.js` 338 to 353 (`decide`: `shotValue`, `contestHere`, `blockHere`) | **Asks.** Contest from the defender's real reach and the shooter's release height (`bot.js` 285); the block read runs the real block model with both bodies (`bot.js` 295 to 320, `iq.blockSeen`). The make chance itself comes from ratings and distance (`shotValue`), not the release height. |
| Dunk | `bot.js` 444 | **Assumes.** `iq.dunk(P.rateDunk) >= dunkRating (70)` and within `dunkRange - 0.4` m and closing over 1.5 m/s: the dunk **rating** and a fixed distance, not `dunkWindow`. The game then turns an impossible dunk into a layup (`finishing.js` 40 to 46, T28), so the body still gates the outcome, but the bot plans and values a dunk its body may not have (also `pickPlan`, `bot.js` 481: the rim plan is weighted by the dunk rating). |
| Layup | `bot.js` 445, 514 | Assumes a fixed range: within `layupRange - 0.4` m (2.4 m) and closing; no body term. |
| Drive | `bot.js` 355 to 360 | Assumes: the drive's value is the close-shot value at 1.0 m times the lane; no question of whether this body can finish (its dunk window, its height against the defender's). |
| Block (bot defender) | `bot.js` 614; the default defender `defender.js` 143 | **Assumes.** Jumps when the shooter is within `defBlockRange` (2.5 m) x `blockReach`; it does not ask whether its hand can reach the release (`blockLaunch` only times the jump after the choice). |
| Steal (bot defender) | `bot.js` 552 to 570 (`reachIn`) | **Assumes.** Fixed range `botStealRange` 1.3 m, fixed ball height under 1.4 m, handler speed under 3.5 m/s; the shield is measured (`pokeGuard`), the reach is not. |
| Rebound (offence: crash or not) | `bot.js` 179 to 216 | Assumes: crash rate from IQ and shot distance; the crash spot is fixed (1.8 m from the rim). No body term. |
| Rebound or loose ball (chase and jump) | `bot.js` 218 to 233; `intercept.js` 137 to 146 (`icBodies`) | **Asks.** Standing reach (0.5 H + 0.79 wingspan) plus the jump from `jumpSpeed`; the hand radius (0.65 m) is fixed. |
| Rebound (defender's jump) | `defender.js` 154 to 160 | Partly: `reboundAssist` with the defender's rebound rating; the jump height is `defVertical`, a fixed 0.7 m, not its body. |

### 8.5 What this means (for the Mediator; nothing here is decided)

- The body's **width** never changes (`PR`); every contact, shielding and foul rule inherits it.
- The **defender's** decisions and reaches are fixed numbers (poke reach, steal range and height, block range, jump height), while
  the player's own are mostly measured. A defender of another size plays exactly like a 1.98 m one.
- The dunk is gated by the body at the moment it happens (T28), but the bot's choice to go for it is not.
- At the ends of M3's range: a 1.50 m player cannot score near the rim in the sim (0/48); a 2.40 m one dunks with failures the dunk
  check flags and turns over the ball far more (16 to 19 steals a game); post-up and the jump stop break the drawn trunk at both
  ends; 1.20 m breaks the crossover hand.
