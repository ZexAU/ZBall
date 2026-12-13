// shotmodel.js: The shooting statistics model (proposal, not loaded by the game yet) and the maths that
// ties it to the physics calibration in tools/calibrate.js. See docs/shooting-stats.md.
//
// Two halves:
//   1. makeChance(shot): who is shooting, from where, how they timed the meter, how contested and
//      how fast they were drifting -> a make chance, with every step listed so a log can explain it.
//   2. Calibration maths: given a make map measured from the real physics, how likely a given aim
//      spread is to go in, and the spread that delivers a wanted make chance.
//
// It works as a plain script in the page (its functions become shared globals, like every other
// file in src/) and as a Node module for the tools. Not in FILES in src/boot.js until approved.
'use strict';
(function (root) {

/* ============================================================
   1. THE STATS MODEL
   Everything adds up in log-odds ("logit"), the standard way to stack effects on a chance:
   a +0.4 shift moves 36% to 46% and 70% to 78%, so no combination ever leaves 0..100%.
   ============================================================ */
const logit = p => Math.log(p / (1 - p));
const fromLogit = x => 1 / (1 + Math.exp(-x));

// Base curve: an average shooter's open, on-time jump shot by distance from the rim centre (m).
// Anchored on the 2024-25 NBA league averages by distance (Basketball-Reference team shooting,
// league average row). Bucket midpoints converted to metres; see docs/shooting-stats.md.
// Points past 8 m have no league data behind them and are estimates, flagged 'est'.
const SHOT_MODEL_DEFAULTS = {
  baseCurve: [
    { d: 0.5,  p: 0.696, src: '0-3 ft, 69.6%' },
    { d: 2.0,  p: 0.461, src: '3-10 ft, 46.1%' },
    { d: 4.0,  p: 0.443, src: '10-16 ft, 44.3%' },
    { d: 6.0,  p: 0.400, src: '16 ft to the line, 40.0%' },
    { d: 6.7,  p: 0.388, src: 'corner three (6.6-6.75 m), 38.8%' },
    { d: 7.4,  p: 0.351, src: 'above-the-break three, 35.1% (derived)' },
    { d: 8.5,  p: 0.300, src: 'est: deep three' },
    { d: 10.0, p: 0.200, src: 'est: very deep' },
    { d: 14.0, p: 0.040, src: 'est: heave' },
  ],
  // Ratings: 0-99 per range, 70 = league average for that range. Each point is this much logit.
  // 0.014 puts a 95 three-point shooter near 44% from the top and a 45 near 29% (real spread).
  ratingLogitPerPoint: 0.014,
  ratingAverage: 70,
  closeRange: 3.0,           // m: under this the "close" rating applies
  // (the "three" rating applies from the three-point line out; "mid" in between)
  // Meter: what the release timing adds. Green gets meterGreenLogit; outside the green the shift falls
  // linearly from meterEdgeLogit at the edge to meterWorstLogit at the worst release.
  meterGreenLogit: 0.6,      // green on an open three: average shooter 36% -> 51%
  meterEdgeLogit: 0.0,       // just outside the green = the shooter's own average
  meterWorstLogit: -2.2,     // worst release: 36% -> 6%
  // Contest from the defender, 0 (nobody within 6 ft) .. 1 (hand in the face). NBA 2022-23 threes:
  // 38.6% wide open vs 29.3% tight is about -0.42 logit. Blocks are separate: a block is a block.
  contestLogit: -0.9,        // arcade-strength default: 2x the real gap, so a contest is felt
  // Movement: logit lost per m/s of drift on a moving (ungathered) shot.
  driftLogitPerMs: -0.25,
  minChance: 0.01, maxChance: 0.99,
};

function lerpCurve(curve, d) {
  if (d <= curve[0].d) return logit(curve[0].p);
  for (let i = 1; i < curve.length; i++) if (d <= curve[i].d) {
    const a = curve[i - 1], b = curve[i], f = (d - a.d) / (b.d - a.d);
    return logit(a.p) + (logit(b.p) - logit(a.p)) * f;
  }
  return logit(curve[curve.length - 1].p);
}

// shot = {
//   dist: m from the rim centre,  three: true if behind the line,
//   ratings: { close, mid, three } 0-99 (missing = average),
//   meter: { result: 'green' | 'early' | 'late', bad: 0..1 } (bad = 0 at the green edge, 1 at the worst),
//   contest: 0..1 from the defender (missing = open),   drift: m/s on a moving shot (0 = set or gathered)
// }
// Returns { p, parts: [{ why, logit }], range } where parts explain every step from the base chance.
function makeChance(shot, cfg) {
  const C = Object.assign({}, SHOT_MODEL_DEFAULTS, cfg || {});
  const parts = [];
  let x = lerpCurve(C.baseCurve, shot.dist);
  parts.push({ why: 'base ' + (fromLogit(x) * 100).toFixed(0) + '% from ' + shot.dist.toFixed(1) + ' m', logit: x });
  const range = shot.three ? 'three' : shot.dist < C.closeRange ? 'close' : 'mid';
  const r = shot.ratings && shot.ratings[range];
  if (r !== undefined) { const s = (r - C.ratingAverage) * C.ratingLogitPerPoint; x += s; parts.push({ why: range + ' rating ' + r, logit: s }); }
  if (shot.meter) {
    const m = shot.meter;
    const s = m.result === 'green' ? C.meterGreenLogit : C.meterEdgeLogit + (C.meterWorstLogit - C.meterEdgeLogit) * Math.min(1, Math.max(0, m.bad || 0));
    x += s; parts.push({ why: 'meter ' + m.result + (m.result === 'green' ? '' : ' (' + Math.round((m.bad || 0) * 100) + '% of the way to worst)'), logit: s });
  }
  if (shot.contest) { const s = C.contestLogit * Math.min(1, Math.max(0, shot.contest)); x += s; parts.push({ why: 'contest ' + shot.contest.toFixed(2), logit: s }); }
  if (shot.drift) { const s = C.driftLogitPerMs * shot.drift; x += s; parts.push({ why: 'drift ' + shot.drift.toFixed(2) + ' m/s', logit: s }); }
  const p = Math.min(C.maxChance, Math.max(C.minChance, fromLogit(x)));
  return { p, parts, range };
}
function explainChance(res) {
  return res.parts.map((q, i) => i === 0 ? q.why : q.why + ' ' + (q.logit >= 0 ? '+' : '') + q.logit.toFixed(2)).join(', ') + ' = ' + (res.p * 100).toFixed(0) + '%';
}

/* ============================================================
   2. CALIBRATION MATHS
   The make map: for one spot, a grid of aim points (long x side, metres from the rim centre) and
   whether a shot aimed there went in. A shot's aim is Gaussian around (mu, 0) with spreads sL, sS.
   ============================================================ */
function erf(x) {   // Abramowitz-Stegun 7.1.26, error under 1.5e-7
  const s = Math.sign(x); x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
}
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const axisOf = r => { const a = []; for (let v = r.from; v <= r.to + 1e-9; v += r.step) a.push(+v.toFixed(4)); return a; };
// share of a Gaussian (centre mu, spread s) that falls in each grid cell along one axis
function cellWeights(axis, step, mu, s) {
  s = Math.max(s, 1e-6);
  return axis.map(v => Phi((v + step / 2 - mu) / s) - Phi((v - step / 2 - mu) / s));
}
// The current game's spread: basketAim() in src/shooting.js. spread = (1 - q) * 0.32 m long, 0.6 of that across.
function spreadFromQuality(q, tuning) { const s = (1 - q) * 0.32; return { long: s, side: s * 0.6 }; }

function chanceFromMap(map, grid, sL, sS, mu) {
  const L = axisOf(grid.long), Sall = axisOf(grid.side);
  const S = map.mirror ? Sall.filter(v => v >= 0) : Sall;
  const wl = cellWeights(L, grid.long.step, mu, sL);
  let ws = cellWeights(S, grid.side.step, 0, sS);
  if (map.mirror) ws = ws.map((w, j) => S[j] === 0 ? w : 2 * w);   // the other half is the mirror image
  let p = 0;
  for (let i = 0; i < L.length; i++) {
    if (wl[i] < 1e-9) continue;
    for (let j = 0; j < S.length; j++) if (map.bits.charCodeAt(i * S.length + j) === 49) p += wl[i] * ws[j];
  }
  return p;
}
// Aim spread (long; side is 0.6 of it, as in the game) that makes `target` of shots at this spot with
// aim centre mu. Returns null if even a perfect aim can't reach the target.
function spreadForChance(map, grid, target, mu) {
  if (chanceFromMap(map, grid, 1e-6, 1e-6, mu) < target) return null;
  let lo = 0, hi = 3;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (chanceFromMap(map, grid, m, m * 0.6, mu) > target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
// Area (cm²) and long-axis extent of the make region: how forgiving the rim is from a spot.
function makeWindow(map, grid) {
  const L = axisOf(grid.long), Sall = axisOf(grid.side), S = map.mirror ? Sall.filter(v => v >= 0) : Sall;
  let cells = 0, lmin = 9, lmax = -9;
  for (let i = 0; i < L.length; i++) for (let j = 0; j < S.length; j++) if (map.bits[i * S.length + j] === '1') {
    cells += map.mirror && S[j] !== 0 ? 2 : 1;
    if (S[j] === 0 || Math.abs(S[j]) < grid.side.step / 2) { lmin = Math.min(lmin, L[i]); lmax = Math.max(lmax, L[i]); }
  }
  return { areaCm2: cells * grid.long.step * grid.side.step * 1e4, from: lmin, to: lmax };
}

/* ============================================================
   REPORT: the tables written to tools/calibration/tables.md
   ============================================================ */
function calibrationReport(data) {
  const { grid, tuning, maps } = data, mu0 = tuning.shotAimDepth;
  const pct = p => p === null ? '  —  ' : (p * 100).toFixed(0).padStart(3) + '%';
  const find = (d, ang, h) => maps.find(m => m.d === d && m.ang === ang && m.h === h);
  // spots past the sideline (court half width 7.5 m) are measured but not real shots
  const onCourt = (d, ang) => d * Math.sin(ang * Math.PI / 180) < 7.5;
  const dists = grid.dists, H = grid.heights[0];
  const row = cells => '| ' + cells.join(' | ') + ' |';
  const out = [];
  out.push('# Shot calibration tables', '',
    'Made by `npm run calibrate` on ' + data.made.slice(0, 10) + '. Every number here is measured from the game\'s real physics:',
    'one shot at every aim point on a ' + grid.long.step * 100 + ' cm grid from every spot, then exact sums over that make map.',
    'Re-run after changing anything that moves the ball in flight or off the rim.', '',
    'Tuning it was made with: release angles ' + tuning.shotAngleNear + '° near, ' + tuning.shotAngleFar + '° far, min entry ' + tuning.shotMinEntry + '°, max apex ' + tuning.shotMaxApex + ' m, spin ' + tuning.shotSpin + ' rad/s, drag ' + tuning.airDrag + ', rim bounce ' + tuning.rimBounce + ', rim grip ' + tuning.rimGrip + ', board bounce ' + tuning.boardBounce + ', aim depth ' + tuning.shotAimDepth + ' m.', '');

  out.push('## 1. What the current shot quality slider produces', '',
    'Straight-on jump shot (released ' + H + ' m high), meter bias 0, aim spread as in `basketAim()`: ' +
    '(1 - quality) x 32 cm long, 0.6 of that across. Quality 1 is a green release today; quality 0.7 is the default when there is no meter.', '');
  const qs = [1, 0.95, 0.9, 0.85, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0];
  out.push(row(['distance'].concat(qs.map(q => 'q ' + q))), row(['---'].concat(qs.map(() => '---:'))));
  for (const d of dists) { const m = find(d, 0, H); out.push(row([d + ' m'].concat(qs.map(q => { const s = spreadFromQuality(q); return pct(chanceFromMap(m, grid, s.long, s.side, mu0)); })))); }
  out.push('');

  out.push('## 2. Aim spread needed for a wanted make chance', '',
    'The inverse, which is what the stats model uses: for each distance, the long spread (cm, 1 standard deviation; across is 0.6 of it) that makes the target share of straight-on jump shots. In brackets, the shot quality that gives that spread in the current formula (negative means the slider cannot reach it today).', '');
  const targets = [0.95, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.05];
  out.push(row(['distance'].concat(targets.map(t => pct(t)))), row(['---'].concat(targets.map(() => '---:'))));
  for (const d of dists) {
    const m = find(d, 0, H);
    out.push(row([d + ' m'].concat(targets.map(t => { const s = spreadForChance(m, grid, t, mu0); return s === null ? '—' : (s * 100).toFixed(1) + ' (' + (1 - s / 0.32).toFixed(2) + ')'; }))));
  }
  out.push('');

  out.push('## 3. How forgiving the rim is from each spot', '',
    'The make region of the aim grid: its area, and the shortest and longest dead-straight aims (no side error) that still went in. Bigger = more forgiving. The make region is not always one piece: from straight on, aims far long can bank in off the glass, so the longest make can sit well past a gap of misses. "No makes" means the release solver cannot find a flight from there (a set shot released below the rim from 0.75 m), not that the rim is closed.', '');
  out.push(row(['spot'].concat(grid.heights.flatMap(h => grid.angles.map(a => a + '°, ' + h + ' m')))), row(['---'].concat(grid.heights.flatMap(h => grid.angles.map(() => '---:')))));
  for (const d of dists) out.push(row([d + ' m'].concat(grid.heights.flatMap(h => grid.angles.map(a => { if (!onCourt(d, a)) return 'off court'; const w = makeWindow(find(d, a, h), grid); return !w.areaCm2 ? 'no makes' : w.areaCm2.toFixed(0) + ' cm², ' + (w.from <= w.to ? (w.from * 100).toFixed(0) + ' to ' + (w.to * 100).toFixed(0) + ' cm' : 'only off-line'); })))));
  out.push('');

  out.push('## 4. Angle and release height at the default quality (0.7)', '',
    'Same spread from different spots. Angle 0 is straight on, 85 is nearly level with the rim (the corner three is about here). A set shot is released 2.4 m high.', '');
  out.push(row(['distance'].concat(grid.heights.flatMap(h => grid.angles.map(a => a + '°, ' + h + ' m')))), row(['---'].concat(grid.heights.flatMap(h => grid.angles.map(() => '---:')))));
  const s7 = spreadFromQuality(0.7);
  for (const d of dists) out.push(row([d + ' m'].concat(grid.heights.flatMap(h => grid.angles.map(a => onCourt(d, a) ? pct(chanceFromMap(find(d, a, h), grid, s7.long, s7.side, mu0)) : 'off court')))));
  out.push('');

  out.push('## 5. The proposed model\'s chances, delivered through this map', '',
    'makeChance() for an average shooter (ratings 70), open, by meter result, and the long spread (cm) the map says delivers it straight on.', '');
  const meters = [['green', { result: 'green' }], ['edge', { result: 'late', bad: 0 }], ['half off', { result: 'late', bad: 0.5 }], ['worst', { result: 'late', bad: 1 }]];
  out.push(row(['distance'].concat(meters.map(m => m[0]))), row(['---'].concat(meters.map(() => '---:'))));
  for (const d of dists) {
    const m = find(d, 0, H);
    out.push(row([d + ' m'].concat(meters.map(([, mt]) => { const c = makeChance({ dist: d, three: d >= 6.75, meter: mt }).p, s = spreadForChance(m, grid, c, mu0); return pct(c) + ' / ' + (s === null ? '—' : (s * 100).toFixed(1) + ' cm'); }))));
  }
  out.push('');
  return out.join('\n');
}

const api = { SHOT_MODEL_DEFAULTS, makeChance, explainChance, logit, fromLogit, spreadFromQuality, chanceFromMap, spreadForChance, makeWindow, calibrationReport };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : this);
