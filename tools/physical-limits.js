// physical-limits.js: compares the game's builds with real combine numbers (docs/physical-limits.md). Read-only: it changes nothing.
//   node tools/physical-limits.js            envelopes by height, then every preset against them
// The real numbers are data/reference/physical-limits.json. The presets are read from src/menu.js.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const REF = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/reference/physical-limits.json'), 'utf8'));
const TAB = REF.tables.combine_2000_2018, N = TAB.n_drafted_undrafted, POS = ['PG', 'SG', 'SF', 'PF', 'C'];
const G = 9.81, RIM = 3.05, CLEAR = 0.18, COURT34 = 0.75 * 28.65;   // 94 ft = 28.65 m; the combine runs three quarters of it

// pooled mean and sd of a measure across all positions, drafted and undrafted (a mixture, so the sd includes the position spread)
function pooled(m) {
  const rows = POS.flatMap((p, i) => ['drafted', 'undrafted'].map((k, j) => ({ n: N[p][j], mean: TAB.measures[m][p][k].mean, sd: TAB.measures[m][p][k].sd })))
    .filter(r => r.sd != null);
  const nn = rows.reduce((a, r) => a + r.n, 0), mean = rows.reduce((a, r) => a + r.n * r.mean, 0) / nn;
  const within = rows.reduce((a, r) => a + r.n * r.sd * r.sd, 0) / nn;   // average sd squared inside a position
  const total = within + rows.reduce((a, r) => a + r.n * (r.mean - mean) ** 2, 0) / nn;
  return { n: nn, mean, within: Math.sqrt(within), sd: Math.sqrt(total) };
}
// per position pooled over drafted and undrafted: [{ h, y, sd }] for a regression of measure m on height
function perPos(m) {
  return POS.map(p => {
    const w = N[p], a = TAB.measures[m][p], h = TAB.measures.height_cm[p], n = w[0] + w[1];
    const v = (k, t) => (w[0] * t.drafted[k] + w[1] * t.undrafted[k]) / n;
    return { p, n, h: v('mean', h) / 100, y: v('mean', a), sd: Math.sqrt((w[0] * (a.drafted.sd || a.undrafted.sd) ** 2 + w[1] * a.undrafted.sd ** 2) / n) };
  });
}
// weighted least squares y = a + b x, over the five positions (weights = n)
function fit(rows, fx = r => r.h) {
  let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const r of rows) { const w = r.n, x = fx(r); sw += w; sx += w * x; sy += w * r.y; sxx += w * x * x; sxy += w * x * r.y; }
  const b = (sw * sxy - sx * sy) / (sw * sxx - sx * sx), a = (sy - b * sx) / sw;
  return { a, b, sd: Math.sqrt(rows.reduce((q, r) => q + r.n * r.sd * r.sd, 0) / sw) };
}
const FITS = {};
for (const m of ['weight_kg', 'wingspan_cm', 'standing_reach_cm', 'max_jump_reach_cm', 'standing_vertical_cm', 'max_vertical_cm', 'lane_agility_s', 'sprint_34_court_s', 'bench_reps_83.9kg'])
  FITS[m] = fit(perPos(m));
// at height h (m): the mean and the sd of a measure
const at = (m, h) => ({ mean: FITS[m].a + FITS[m].b * h, sd: FITS[m].sd });

// the game's side
function gameBuilds() {
  const src = fs.readFileSync(path.join(ROOT, 'src/menu.js'), 'utf8'), i = src.indexOf('const PLAYER_PRESETS = {'), j = src.indexOf('\n};', i);
  const P = vm.runInNewContext('(' + src.slice(i + 'const PLAYER_PRESETS = '.length, j + 2) + ')');
  const D = fs.readFileSync(path.join(ROOT, 'src/panel.js'), 'utf8'), k = D.indexOf('const DEF_PRESETS = {'), l = D.indexOf('\n};', k);
  const DP = vm.runInNewContext('(' + D.slice(k + 'const DEF_PRESETS = '.length, l + 2) + ')');
  const out = Object.entries(P).map(([id, b]) => ({ id, ...b }));
  for (const [id, b] of Object.entries(DP)) out.push({ id: 'def-' + id, label: b.label, plHeight: b.defHeight, plWingspan: b.defWingspan, plWeight: b.defWeight, rateStrength: b.defStrength, jumpSpeed: Math.sqrt(2 * G * b.defVertical), sprintSpeed: 5.5 / 0.8, defender: true });
  return out;
}
// strength: bench reps at 83.9 kg -> one-rep max by Epley (1RM = load x (1 + reps/30)) -> per body weight, against body weight
function strengthRows() {
  return POS.map(p => { const w = N[p], B = TAB.measures['bench_reps_83.9kg'][p], W = TAB.measures.weight_kg[p], n = w[0] + w[1];
    const reps = (w[0] * B.drafted.mean + w[1] * B.undrafted.mean) / n, kg = (w[0] * W.drafted.mean + w[1] * W.undrafted.mean) / n, sdReps = Math.sqrt((w[0] * B.drafted.sd ** 2 + w[1] * B.undrafted.sd ** 2) / n);
    return { p, n, kg, h: kg, y: 83.9 * (1 + reps / 30) / kg, sd: 83.9 * (sdReps / 30) / kg }; });
}
const STRENGTH = fit(strengthRows(), r => r.kg);   // relative 1RM (x body weight) = a + b kg
const reach = (h, ws) => 0.5 * h + 0.79 * ws;                      // the game's standing reach (src/player.js)
const jumpH = v => v * v / (2 * G);                                 // your regular jump
// how high the palm gets over the rim at the top of a full-run dunk (src/finishing.js finishPlan + finishHandOverRim, standoff 0.45)
function dunkPalm(b) {
  const vert = jumpH(b.jumpSpeed) * 0.65 + 0.2, feetTop = vert, h = b.plHeight, arm = Math.max(0.3, reach(h, b.plWingspan) - 0.82 * h);
  const dh = Math.hypot(0.45, 0.12 * h), shY = feetTop + 0.82 * h;
  return { vert, palm: dh <= arm ? shY + Math.sqrt(arm * arm - dh * dh) : shY - (dh - arm) };
}
// three-quarter court time in the game: a ramp at accel to sprintSpeed, then flat
const game34 = (v, a) => { const d = v * v / (2 * a); return d >= COURT34 ? Math.sqrt(2 * COURT34 / a) : (COURT34 - d) / v + v / a; };
// what the dunk geometry costs: the palm over the rim is lower than straight up by this much (the body stops 0.45 m out)
function dunkLoss(h, ws) {
  const arm = Math.max(0.3, reach(h, ws) - 0.82 * h), dh = Math.hypot(0.45, 0.12 * h);
  return reach(h, ws) - (0.82 * h + Math.sqrt(arm * arm - dh * dh));
}
// the game sprint speed (m/s, at accel 38) whose three-quarter court time is t seconds
function speedFor(t, a = 38) { let lo = 3, hi = 14; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (game34(m, a) > t) lo = m; else hi = m; } return (lo + hi) / 2; }
// CAPS: the all-time best, moved along the trend with height. The margin is how far the record sits from the pooled mean.
const REC_V = 1.219, REC_SPRINT = 2.87;
const capVertical = h => Math.min(REC_V, at('max_vertical_cm', h).mean / 100 + (REC_V - pooled('max_vertical_cm').mean / 100));   // m
const capSprint = h => Math.max(REC_SPRINT, at('sprint_34_court_s', h).mean - (pooled('sprint_34_court_s').mean - REC_SPRINT));  // s
const z = (x, m) => ((x - m.mean) / m.sd);
const f = (x, d = 2) => x.toFixed(d);

if (require.main === module) {
  console.log('POOLED (all positions, drafted + undrafted, n=3610)');
  for (const m of ['height_cm', 'weight_kg', 'wingspan_cm', 'standing_reach_cm', 'max_vertical_cm', 'sprint_34_court_s']) { const p = pooled(m); console.log('  ' + m.padEnd(20) + 'mean ' + f(p.mean, 2) + '  sd ' + f(p.sd, 2) + '  (within a position ' + f(p.within, 2) + ')'); }
  console.log('\nREGRESSION on height in metres, five position means (y = a + b h; sd = within position)');
  for (const [m, r] of Object.entries(FITS)) console.log('  ' + m.padEnd(22) + 'a ' + f(r.a, 2).padStart(8) + '  b ' + f(r.b, 2).padStart(8) + ' per metre  sd ' + f(r.sd, 2));
  console.log('\nSTRENGTH (bench 1RM by Epley, per body weight): y = ' + f(STRENGTH.a, 3) + ' + ' + f(STRENGTH.b, 4) + ' per kg, sd ' + f(STRENGTH.sd, 2) + ' BW');
  for (const kg of [70, 85, 95, 110, 130]) { const m = STRENGTH.a + STRENGTH.b * kg; console.log('  ' + kg + ' kg: mean ' + f(m) + ' BW  range ' + f(m - 2 * STRENGTH.sd) + '-' + f(m + 2 * STRENGTH.sd) + '  cap ' + f(m + 3.5 * STRENGTH.sd) + ' BW  (' + f(m * kg, 0) + ' kg lifted, cap ' + f((m + 3.5 * STRENGTH.sd) * kg, 0) + ')  game pushes ' + f(0.55 + 0.65 * 60 / 99) + ' BW at strength 60, ' + f(1.2) + ' at 99'); }
  console.log('  record: 27 reps at 83.9 kg = ' + f(83.9 * (1 + 27 / 30), 0) + ' kg by Epley');
  console.log('\nENVELOPE BY HEIGHT (max vertical in cm, 3/4 sprint in s; cap = the record, moved along the trend)');
  console.log('  height  reach  | max vertical: mean  range(2sd)    cap  | dunk needs (cm, incl. geometry) | % who clear | sprint: mean  range  cap');
  for (const h of [1.65, 1.75, 1.85, 1.95, 2.05, 2.15, 2.25]) {
    const rch = at('standing_reach_cm', h).mean / 100, v = at('max_vertical_cm', h), sp = at('sprint_34_court_s', h), ws = at('wingspan_cm', h).mean / 100;
    const need = (RIM + CLEAR - rch + dunkLoss(h, ws)) * 100, vcap = capVertical(h) * 100, pct = 100 * (1 - cdf((need - v.mean) / v.sd));
    console.log('  ' + f(h).padEnd(7) + f(rch).padEnd(6) + ' |  ' + f(v.mean, 0).padStart(5) + '   ' + f(v.mean - 2 * v.sd, 0) + '-' + f(v.mean + 2 * v.sd, 0) + '   ' + f(vcap, 0).padStart(6) + '  | ' + f(need, 0).padStart(6) + ' cm  | ' + f(pct, 1).padStart(8) + '    | ' + f(sp.mean) + '  ' + f(sp.mean - 2 * sp.sd) + '-' + f(sp.mean + 2 * sp.sd) + '  ' + f(capSprint(h)));
  }
  console.log('  (heights under 1.86 m or over 2.08 m are outside the five position means: extrapolated)');
  console.log('\nSPRINT SPEED the game needs for those times (accel 38): typical, 2 sd range, cap');
  for (const h of [1.65, 1.75, 1.85, 1.95, 2.05, 2.15, 2.25]) { const sp = at('sprint_34_court_s', h), cap = capSprint(h); console.log('  ' + f(h) + ' m: typical ' + f(speedFor(sp.mean), 1) + ' m/s (' + f(sp.mean) + ' s), range ' + f(speedFor(sp.mean + 2 * sp.sd), 1) + '-' + f(speedFor(sp.mean - 2 * sp.sd), 1) + ', cap ' + f(speedFor(cap), 1) + ' m/s (' + f(cap) + ' s)'); }
  console.log('\nTHE GAME\'S BUILDS (regular jump = jumpSpeed^2/2g; dunk palm = highest the palm gets over a full-run dunk)');
  console.log('  build'.padEnd(20) + 'h     ws    reach  expRch  jump   dunkJump palm   needs  sprint  3/4s   expect  z(sprint)  z(jump)');
  for (const b of gameBuilds()) {
    if (b.defender) continue;
    const dp = dunkPalm(b), rch = reach(b.plHeight, b.plWingspan), e = at('standing_reach_cm', b.plHeight), sp = at('sprint_34_court_s', b.plHeight), v = at('max_vertical_cm', b.plHeight);
    const t = game34(b.sprintSpeed, b.accel), tm = at('max_jump_reach_cm', b.plHeight), touch = rch + jumpH(b.jumpSpeed);
    const dv = dunkPalm(b).vert, flags = [dv > capVertical(b.plHeight) ? 'DUNK JUMP OVER CAP ' + f(capVertical(b.plHeight)) : '', t < capSprint(b.plHeight) ? 'SPRINT OVER CAP ' + f(capSprint(b.plHeight)) + ' s' : '', jumpH(b.jumpSpeed) > REC_V ? 'REGULAR JUMP PAST RECORD ' + REC_V : ''].filter(Boolean).join(', ');
    console.log('  ' + b.id.padEnd(18) + f(b.plHeight).padEnd(6) + f(b.plWingspan).padEnd(6) + f(rch).padEnd(7) + f(e.mean / 100).padEnd(7) + f(jumpH(b.jumpSpeed)).padEnd(7) + f(dp.vert).padEnd(9) + f(dp.palm).padEnd(7) + f(RIM + CLEAR).padEnd(7) + f(b.sprintSpeed, 1).padEnd(7) + f(t).padEnd(7) + f(sp.mean).padEnd(8) + f(z(t, sp), 1).padEnd(11) + f(z(jumpH(b.jumpSpeed) * 100, v), 1) + '   regular-jump touch ' + f(touch) + ' (real ' + f(tm.mean / 100) + ' +-' + f(2 * tm.sd / 100) + ', z ' + f(z(touch * 100, tm), 1) + ')   dunk-jump z ' + f(z(dp.vert * 100, v), 1) + '  ' + 'wt z ' + f(z(b.plWeight, at('weight_kg', b.plHeight)), 1) + '  ws z ' + f(z(b.plWingspan * 100, at('wingspan_cm', b.plHeight)), 1) + (flags ? '   <<< ' + flags : ''));
  }
}
function cdf(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }
module.exports = { REF, pooled, FITS, at, gameBuilds, game34, dunkPalm, jumpH, reach, capVertical, capSprint, speedFor };
