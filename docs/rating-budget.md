# Rating budget: how the prices were set

Issue #96. A build's overall is what its ratings cost (`src/ratings.js`):

    cost = weight x ((rating - costFreeBelow) / (99 - costFreeBelow)) ^ costCurve      (25 and 1.5 by default)

Speed, quickness and vertical also pay a height tax: `1 + costBodyTrade x (height - 1.90 m) / 0.30 m`.

## Measured value

`node tools/rating-value.js --games 48` plays half-court 1v1 games, your bot against the opponent's, with your build
at Balanced and then with one rating moved down and up on the same seeds. First run (December 2026, before weight,
strength and perimeter defence existed):

| Rating | Moved | Your PPP down / Balanced / up | Margin per possession vs Balanced (down, up) |
|---|---|---|---|
| Three-pointers | 55 / 95 | 0.988 / 1.150 / 1.229 | -0.160, +0.001 |
| Mid-range | 55 / 95 | 1.105 / 1.150 / 1.182 | -0.033, +0.016 |
| Free throws | 55 / 95 | 1.049 / 1.150 / 1.150 | -0.160, +0.022 |
| Close and layups | 55 / 95 | 1.118 / 1.150 / 1.188 | -0.050, +0.069 |
| Dunking | 55 / 95 | 0.998 / 1.150 / 1.127 | -0.227, -0.028 |
| Ball handling | 55 / 95 | 1.107 / 1.150 / 1.159 | -0.059, -0.026 |
| Block | 30 / 70 | 1.083 / 1.150 / 1.122 | -0.280, +0.089 |
| Height | 1.80 / 2.00 m | 1.218 / 1.150 / 1.133 | +0.107, -0.000 |
| Wingspan | 1.88 / 2.08 m | 1.067 / 1.150 / 1.165 | -0.182, +0.047 |
| Speed | 6.3 / 7.7 m/s | 1.188 / 1.150 / 1.218 | +0.160, +0.078 |
| Quickness | 30 / 46 | 1.184 / 1.150 / 1.286 | +0.083, +0.298 |
| Vertical | 4.2 / 5.0 m/s | 1.253 / 1.150 / 1.349 | +0.279, +0.353 |

The noise is large (about ±0.04 PPP a build, more on the margin), because games diverge. Three things stand out:

- **Three-pointers are worth the most** per point, about 0.006 PPP. Dunking comes next, but nearly all of its value is
  in not being bad (the shot model only penalises ratings under 75; over 75 they widen the green).
- **Free throws are worth a lot in this sim only because there are so many of them** (about 0.5 free-throw attempts a
  possession while fouls are being recalibrated, against about 0.2 in the NBA), so they are priced at the NBA rate.
- **Body and athleticism are too noisy to read from 48 games.** They are priced from judgement for now.

## Prices

Each weight is set so that one more point at Balanced costs in proportion to its value (PPP per rating point), then
everything is scaled so Balanced is 75 overall:

| Rating | Value used (PPP a point) | Weight at 99 | One more point at Balanced costs |
|---|---|---|---|
| Three-pointers | 0.0060 | 30 | 0.50 |
| Dunking | 0.0025 | 12.5 | 0.21 |
| Close and layups | 0.0022 | 11 | 0.18 |
| Mid-range | 0.0019 | 9.5 | 0.16 |
| Ball handling | 0.0013 | 6.5 | 0.11 |
| Free throws | 0.0012 | 6 | 0.10 |
| Block | 0.0020 | 14 | 0.16 |
| Perimeter defence | 0.0018 | 12.5 | 0.15 |
| Quickness, vertical | 0.0025 | 12.5 | 0.21 |
| Speed | 0.0016 | 8 | 0.13 |
| Strength | 0.0008 | 5 | 0.07 |
| Height | 0.0022 (per 0.68 cm) | 16.5 | 0.19 a cm |
| Wingspan | 0.0020 (per 0.34 cm of ape index) | 11.5 | 0.47 a cm |
| Weight | 0.0007 (per 0.68 kg) | 5.5 | 0.06 a kg |

Presets at the default prices: Balanced 75, Sharpshooter 80, Big 74, Slasher 90, Unicorn 138 (a special, over the
99 cap). Every rating at 99 on a Balanced body costs about 148.

## Re-pricing

Run `node tools/rating-value.js --games 200 --out value.json` overnight (about 3 hours on 4 cores), and set the
weights in the panel's Build budget folder (then in `DEFAULTS`) from the PPP change per rating point.
