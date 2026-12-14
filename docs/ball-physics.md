# Ball physics: the real numbers

Status: **in play** (14 December 2026). Every value below is in `src/tuning.js` and the tuning panel.
`npm run bench` (`tools/physics-bench.js`) runs the tests in the headless game and prints `ok` or `OFF`
next to each, so a change can be checked against the spec instead of by eye.

## What the ball is tested against

| Test | Real requirement | Source | Game (bench) |
|---|---|---|---|
| Ball dropped on the floor from 1.80 m (bottom of the ball) | bounces 1.035-1.085 m (bottom of the ball) | FIBA Basketball Equipment 2026, 2.4 | 1.064 m |
| Ball dropped on the glass from 1.8 m | at least 50% rebound | FIBA Basketball Equipment 2026, 1.1.9 (Level 1) | 53% |
| Ball on the ring | ring and support absorb 35-50% of the impact energy | FIBA Basketball Equipment 2026, 1.2.7 | ring keeps 58% (absorbs 42%) on top of the ball's own loss |
| Ring size | 450-459 mm inside, 16-20 mm tube | FIBA Basketball Equipment 2026, 1.2.1 | 451 mm, 18 mm |
| Net length | 400-450 mm | FIBA Basketball Equipment 2026, 1.3.1 | 420 mm |
| Air drag | Cd 0.54 | Okubo & Hubbard, as used in [arXiv 1606.08145](https://arxiv.org/pdf/1606.08145) | `airDrag` 0.0147 = ½ρ·Cd·A |
| Spin lift (Magnus) | lift coefficient about equal to the spin parameter rω/v at shot speeds | sphere lift data (Sawicki, Hubbard & Stronge model: CL ≈ 0.09 + 0.6 S for S over 0.1) | `magnus` 0.003 = ½ρ·A·r; 3 Hz backspin lifts a 7 m shot about 16 cm at the rim |
| Ball on the rim, friction | μ about 1 | Antali, Havas, Hogan & Stepan, Nonlinear Dynamics 2021 (from Alaways & Krumenacker 2012) | `rimGrip` 1.0 |
| Backspin at the rim | takes energy off rim bounces and helps capture, about +10% makes | Okubo & Hubbard, [ISB 2005 abstract](https://media.isbweb.org/images/conf/2005/abstracts/0990.pdf) | 3 Hz backspin: front-rim bounce 4.31 → 4.02 m/s |
| Backspin on the glass | drives the ball down off the board | same | 3 Hz: leaves the glass at 3.86 m/s down instead of 2.84 |

Ball size, mass and inertia were already right: radius 0.12 m, 0.62 kg, a thin shell (I = ⅔mr²).
Shot backspin `shotSpin` 19 rad/s is 3 Hz, the usual coached free-throw spin.

## What changed on 14 December 2026

- **Floor bounce** 0.78 → 0.80. At 0.78 the FIBA drop bounced 1.022 m, just under the minimum, because air drag
  also takes a little.
- **Board** 0.85 → 0.92. At 0.85 the glass returned 43% of the drop, under FIBA's 50% minimum, so banks died on the
  glass.
- **Rim bounce** 0.70 → 0.76. The ring kept 49% of the energy, the edge of what FIBA allows; now the middle (58%).
- **Rim grip** 0.5 → 1.0, and it now really applies. The ball's friction combines with Min, so any rim grip above
  the ball's own 0.6 was silently ignored. The rim now combines with Max (`applyHoopMaterials` in `src/hoop.js`);
  the panel slider starts at 0.6 for that reason. For a straight hit the contact sticks either way, so this mostly
  matters for balls rolling on the ring.
- **Ring** 443 mm inside with a 22 mm tube → 451 mm inside with an 18 mm tube (FIBA 450-459 and 16-20).
- **Drag** 0.013 → 0.0147 (Cd 0.48 → 0.54) and **Magnus** 0.002 → 0.003. The release solver already flies the
  ball with both, so aim is unchanged; the arc is a touch higher and spin lift a touch stronger.

The make map was measured again (`npm run calibrate`) because all of these change what an aim point does.

## Not measured yet

- **Net drag** (`netDrag` 5): no published measurement found. It only slows a ball already through the ring.
- **Glass friction** (`boardGrip` 0.35): Okubo & Hubbard identified it from video (Procedia Engineering 2, 2010,
  3281-3286) but the value is behind a paywall.
- **Floor spin**: Rapier's contact is Coulomb friction with no tangential spring, so a spinning ball can stop
  sliding but not grip and kick back the way a real ball does. Close enough for dribbles and bounce passes.
