// run.js: the paper league's checks, in Node. Numbers, not pictures.
//   node run.js calib [game|real]   one season, growth off: league numbers against the calibration target
//   node run.js john [seeds]        the John A / John B experiment over several seeds (spread included)
//   node run.js crab [seasons]      style spread across the league, season by season (training-diversity.md)
//   node run.js spread [seeds]      the same league on different seeds: how much a season's numbers move by chance
'use strict';
const PL = require('./engine.js'), REAL = require('./real.js');
let GAME = null; try { GAME = require('./calib-game.js'); } catch (e) {}
const COURT = process.argv.includes('--full') ? 'full' : 'half';
if (process.argv.includes('--score')) PL.knobs.decide = 'score';
const calibOf = w => PL.autoCalibrate(PL.makeCalib(w === 'game' ? Object.assign({}, REAL, GAME) : REAL), { court: COURT });
const f = (x, d = 3) => x == null ? '-' : (+x).toFixed(d);
const KEYS = ['transition_share', 'break_share', 'push_share_of_live', 'three_rate', 'efg', 'ft_rate', 'ft_pct', 'tov_rate', 'oreb_rate', 'pts_per_poss', 'secs_per_poss', 'assist_rate', 'steal_share_of_tov'];

function calibRun(which, seed = 1) {
  const C = calibOf(which), L = PL.makeLeague(seed);
  const res = PL.playSeason(L, { calib: C, grow: false, keepLogs: true, keepBox: true, court: COURT });
  return { C, n: PL.leagueNumbers(res, L) };
}
const cmd = process.argv[2] || 'calib', arg = process.argv[3];
if (cmd === 'calib') {
  const which = arg || 'real', { C, n } = calibRun(which);
  console.log('measure'.padEnd(22), 'paper league'.padStart(13), ('target (' + which + ')').padStart(16));
  for (const k of KEYS) console.log(k.padEnd(22), f(n[k]).padStart(13), f(C.src[k]).padStart(16));
  console.log('zone'.padEnd(22), 'share  fg'.padStart(13), 'share  fg'.padStart(16));
  for (const z of ['very_tight', 'tight', 'open', 'wide_open']) console.log(z.padEnd(22), f(n.band_share[z], 2).padStart(13), f(C.src.band_share[z], 2).padStart(16));
  for (const z of ['rim', 'paint', 'short_mid', 'long_mid', 'corner3', 'above3']) console.log(z.padEnd(22), (f(n.zone_share[z], 2) + ' ' + f(n.zone_fg[z], 2)).padStart(13), (f(C.src.zone_share[z], 2) + ' ' + f(C.src.zone_fg[z], 2)).padStart(16));
}
if (cmd === 'spread') {
  const seeds = +arg || 5, rows = [];
  for (let s = 1; s <= seeds; s++) rows.push(calibRun('real', s).n);
  for (const k of KEYS) { const v = rows.map(r => r[k]); const m = v.reduce((a, b) => a + b, 0) / v.length; const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)); console.log(k.padEnd(22), 'mean', f(m), 'sd', f(sd), ' runs', v.map(x => f(x)).join(' ')); }
}
if (cmd === 'john') {
  const seeds = +arg || 6, C = calibOf(process.argv[4] || 'real');
  const rows = [];
  for (let s = 1; s <= seeds; s++) {
    const { A, B, start } = PL.johnExperiment(s, C);
    const sum = J => { const h = J.hist; const n = h.reduce((a, x) => a + x.n, 0); const dec = {}; for (const x of h) for (const k in x.dec) dec[k] = (dec[k] || 0) + x.dec[k]; return { shoot: (dec.shoot || 0) / n, pass: (dec.pass || 0) / n, fga: h.reduce((a, x) => a + x.fga, 0) / h.length, pts: h.reduce((a, x) => a + x.pts, 0) / h.length, ast: h.reduce((a, x) => a + x.ast, 0) / h.length }; };
    const d = (J, layer, k) => J[layer][k] - start[layer][k];
    rows.push({ s, a: sum(A), b: sum(B),
      tend: { A: d(A, 't', 'pass_first'), B: d(B, 't', 'pass_first'), A3: d(A, 't', 'three_point_rate'), B3: d(B, 't', 'three_point_rate'), Ar: d(A, 't', 'zone_rim'), Br: d(B, 't', 'zone_rim') },
      iq: { A: d(A, 'iq', 'pass_choice'), B: d(B, 'iq', 'pass_choice') }, rat: { A: d(A, 'r', 'pass_accuracy'), B: d(B, 'r', 'pass_accuracy'), Am: d(A, 'r', 'mid_range'), Bm: d(B, 'r', 'mid_range') } });
  }
  console.log('seed | shoot share A/B | pass share A/B | pts A/B | ast A/B || pass_first A/B | zone_rim A/B || pass_choice IQ A/B || pass_accuracy A/B | mid_range A/B');
  for (const r of rows) console.log(r.s, '|', f(r.a.shoot, 2), f(r.b.shoot, 2), '|', f(r.a.pass, 2), f(r.b.pass, 2), '|', f(r.a.pts, 1), f(r.b.pts, 1), '|', f(r.a.ast, 1), f(r.b.ast, 1), '||', f(r.tend.A, 2), f(r.tend.B, 2), '|', f(r.tend.Ar, 2), f(r.tend.Br, 2), '||', f(r.iq.A, 1), f(r.iq.B, 1), '||', f(r.rat.A, 1), f(r.rat.B, 1), '|', f(r.rat.Am, 1), f(r.rat.Bm, 1));
}
if (cmd === 'crab') {
  const seasons = +arg || 5, C = calibOf('real'), L = PL.makeLeague(1);
  console.log('season | players | sd shoot share | sd pass share | sd drive share | sd three rate');
  for (let s = 1; s <= seasons; s++) { PL.playSeason(L, { calib: C }); const sp = PL.styleSpread(L, L.season); console.log(L.season, '|', sp.players, '|', f(sp.shoot), '|', f(sp.pass), '|', f(sp.drive), '|', f(sp.three)); PL.endSeason(L); }
}
