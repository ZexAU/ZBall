// translate.js: turn sourced real-world changes (a % in a body measure) into ZBall rating points, using the game's own
// rating faces (src/ratings.js) in the headless context. Prints the game's scales, then each change at Balanced (75).
// Usage: node translate.js <path to the game folder>
'use strict';
const path = require('path');
const GAME = process.argv[2];
const { createContext } = require(path.join(GAME, 'sim', 'context'));
(async () => {
  const g = await createContext({ seed: 1, logMax: 100 });
  const out = g.run(`(() => {
    const r = {}; const keep = pickBuild();
    // the scales: physical value at rating 60, 75, 99
    const face = (id, v) => { ratingWrite(id, v); return { speed: P.sprintSpeed, quick: P.accel, vertical: P.jumpSpeed }[id]; };
    for (const id of ['speed', 'quick', 'vertical']) r[id] = [50, 75, 99].map(v => +face(id, v).toFixed(3));
    Object.assign(P, keep);
    r.ceil = {}; for (const h of [1.75, 1.85, 1.95, 2.05, 2.15, 2.25]) r.ceil[h] = ['speed', 'quick', 'vertical', 'strength'].map(id => Math.floor(ratingCeiling(id, h) + 1e-6));
    r.RM = [60, 99].map(s => +(limitOneRM(s === 60 ? LIMIT_BENCH.bar.repsAtStrength60 : LIMIT_BENCH.bar.repsAtStrength99)).toFixed(1));
    r.gravity = P.gravity; r.dunkJumpScale = DEFAULTS.dunkJumpScale; r.dunkRunLift = DEFAULTS.dunkRunLift;
    return JSON.stringify(r); })()`);
  const R = JSON.parse(out);
  console.log('Scales (rating 50 / 75 / 99): speed m/s', R.speed.join(' / '), '; accel m/s2', R.quick.join(' / '), '; take-off m/s', R.vertical.join(' / '));
  console.log('Strength: one-rep max kg at 60 / 99:', R.RM.join(' / '));
  console.log('Ceilings by height (speed, quickness, vertical, strength):'); for (const [h, c] of Object.entries(R.ceil)) console.log('  ' + h + ' m: ' + c.join(', '));
  const spPerPt = (R.speed[2] - R.speed[1]) / 24, tkPerPt = (R.vertical[2] - R.vertical[1]) / 24, rmPerPt = (R.RM[1] - R.RM[0]) / 39;
  const g0 = R.gravity, dunkH = v => R.dunkJumpScale * v * v / (2 * g0) + R.dunkRunLift;
  const rows = [];
  // speed: a % change in sprint speed
  for (const [what, pct] of [['sprint speed -5.5% (a decade of masters ageing, Korhonen 2003, ages 40-88)', -5.5], ['sprint speed -0.55% (one year at that rate)', -0.55], ['sprint speed +1% (none found for trained adults; marker only)', 1]])
    rows.push([what, (R.speed[1] * pct / 100 / spPerPt).toFixed(1)]);
  // vertical: % change in jump HEIGHT -> take-off speed changes by sqrt
  for (const [what, pct] of [['jump height +8.7% (plyometric training, CMJ, Markovic 2007 meta, mostly non-elite)', 8.7], ['jump height +4.7% (squat jump, same meta)', 4.7], ['jump height -10% (anaerobic power -7 to -14% a decade, Bagley 2019, ages 37-90; height taken as falling at the same %: a guess)', -10]]) {
    const v1 = R.vertical[1] * Math.sqrt(1 + pct / 100); rows.push([what, ((v1 - R.vertical[1]) / tkPerPt).toFixed(1)]); }
  // strength: % change in one-rep max from strength 60
  for (const [what, pct] of [['bench 1RM +31% (a college career, NCAA D-III football, Hoffman 2011, n 289)', 31], ['bench 1RM +18% (4 years, D-I linemen, Jacobson 2013)', 18], ['bench 1RM +34% (4 years, D-I skill players, same)', 34]])
    rows.push([what, (R.RM[0] * pct / 100 / rmPerPt).toFixed(1)]);
  console.log('\nReal change -> rating points (from Balanced 75; strength from 60):'); for (const [w, v] of rows) console.log('  ' + v.padStart(6) + '  ' + w);
  console.log('\nper point: speed ' + spPerPt.toFixed(4) + ' m/s, take-off ' + tkPerPt.toFixed(4) + ' m/s (dunk jump at 75: ' + dunkH(R.vertical[1]).toFixed(3) + ' m, at 99: ' + dunkH(R.vertical[2]).toFixed(3) + ' m), strength ' + rmPerPt.toFixed(2) + ' kg of 1RM');
  process.exit(0);
})();
