## 1. Timing: which releases go in (ms from the green centre, + late), open, set feet

Green for a rating: half width = meterGreenSize x meterFill / 2 x the rating factor. shotPhysTimeSpeed 0.28, meter fill 0.6 s, green 0.12.

| spot | rating | green (ms) | goes in from | to | share of the green that goes in |
|---|---:|---:|---:|---:|---:|
| 1.5 m (close) | 50 | ±23 | -148 | +114 | 100% |
| 1.5 m (close) | 75 | ±36 | -150 | +150 | 100% |
| 1.5 m (close) | 99 | ±49 | -150 | +150 | 100% |
| 4.5 m | 50 | ±23 | -58 | +150 (with misses between) | 100% |
| 4.5 m | 75 | ±36 | -92 | +122 (with misses between) | 100% |
| 4.5 m | 99 | ±49 | -126 | +82 (with misses between) | 100% |
| 6 m, 45° | 50 | ±23 | -24 | +24 | 100% |
| 6 m, 45° | 75 | ±36 | -38 | +46 (with misses between) | 100% |
| 6 m, 45° | 99 | ±49 | -52 | +56 (with misses between) | 100% |
| 7 m three | 50 | ±23 | -44 | +120 (with misses between) | 91% |
| 7 m three | 75 | ±36 | -70 | +150 (with misses between) | 89% |
| 7 m three | 99 | ±49 | -94 | +44 (with misses between) | 94% |
| corner three | 50 | ±23 | -38 | +24 (with misses between) | 96% |
| corner three | 75 | ±36 | -60 | +40 (with misses between) | 95% |
| corner three | 99 | ±49 | -82 | +54 (with misses between) | 96% |
| 8.5 m deep | 50 | ±23 | -32 | +108 (with misses between) | 83% |
| 8.5 m deep | 75 | ±36 | -50 | +150 (with misses between) | 81% |
| 8.5 m deep | 99 | ±49 | -70 | +150 (with misses between) | 80% |

## 2. The hand: a release on the green centre, by contest (arc +2° and 1° aside at a full contest)

| spot | c 0 | c 0.2 | c 0.4 | c 0.5 | c 0.6 | c 0.7 | c 0.8 | c 1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1.5 m (close) | in | in | in | in | in | in | in | in |
| 4.5 m | in | in | in | in | in | in | in | in |
| 6 m, 45° | in | in | in | in | in | in | in | in |
| 7 m three | in | in | in | in | in | in | in | miss |
| corner three | in | in | in | in | in | in | in | in |
| 8.5 m deep | in | in | in | in | in | in | in | miss |

And with the release 20 ms early (rating 75; the hand rushes it x(1 + 0.56 x contest)), by contest:

| spot | c 0 | c 0.2 | c 0.4 | c 0.5 | c 0.6 | c 0.7 | c 0.8 | c 1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1.5 m (close) | in | in | in | in | in | in | in | in |
| 4.5 m | in | in | in | in | in | in | in | in |
| 6 m, 45° | in | in | in | in | in | in | miss | miss |
| 7 m three | in | in | in | in | miss | in | miss | miss |
| corner three | in | in | in | in | miss | miss | miss | miss |
| 8.5 m deep | in | in | in | miss | miss | miss | miss | miss |

And with the release 20 ms late (rating 75; the hand rushes it x(1 + 0.56 x contest)), by contest:

| spot | c 0 | c 0.2 | c 0.4 | c 0.5 | c 0.6 | c 0.7 | c 0.8 | c 1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1.5 m (close) | in | in | in | in | in | in | in | in |
| 4.5 m | in | in | in | in | in | in | in | in |
| 6 m, 45° | in | in | in | in | in | in | in | miss |
| 7 m three | in | in | in | in | in | in | miss | miss |
| corner three | in | in | in | in | in | miss | in | miss |
| 8.5 m deep | in | in | in | in | miss | miss | miss | miss |

And with the release 50 ms late (rating 75; the hand rushes it x(1 + 0.56 x contest)), by contest:

| spot | c 0 | c 0.2 | c 0.4 | c 0.5 | c 0.6 | c 0.7 | c 0.8 | c 1 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1.5 m (close) | in | in | in | in | in | in | in | in |
| 4.5 m | in | in | miss | miss | miss | miss | miss | miss |
| 6 m, 45° | miss | miss | miss | miss | miss | miss | miss | miss |
| 7 m three | miss | miss | miss | miss | miss | miss | miss | miss |
| corner three | miss | miss | miss | miss | miss | miss | miss | miss |
| 8.5 m deep | miss | miss | miss | miss | miss | miss | miss | miss |

## 3. A layup (0.8 m out, let go 3.0 m high): how fast the run, how hard the hand, by close rating

A run of r m/s keeps shotPhysLayupCarry (0.06) x r / precision in the ball; a hand c lets it go shotPhysLayupRush (0.079 s) x c early, rushed x(1 + 0.56 c), and 2° steeper and 1° aside at c 1.

| rating, contest | 0 m/s | 2 m/s | 4 m/s | 6 m/s | 8 m/s |
|---|---:|---:|---:|---:|---:|
| 50, c 0 | in | in | in | in | miss |
| 50, c 0.4 | in | in | in | in | in |
| 50, c 0.7 | in | in | in | in | in |
| 50, c 1 | in | in | in | in | in |
| 75, c 0 | in | in | in | in | in |
| 75, c 0.4 | in | in | in | in | in |
| 75, c 0.7 | in | in | in | in | in |
| 75, c 1 | in | in | in | in | in |
| 99, c 0 | in | in | in | in | in |
| 99, c 0.4 | in | in | in | in | in |
| 99, c 0.7 | in | in | in | in | in |
| 99, c 1 | in | in | in | in | in |
