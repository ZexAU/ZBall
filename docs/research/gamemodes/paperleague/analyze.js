// analyze.js: reads a pool.js run and answers, in numbers:
//   - each player's value: net points per 100 possessions with him on the floor (plus-minus; in pickup mode his
//     teammates and opponents are random, so this is his own)
//   - what his overall rating predicts, and who beat or missed that prediction (the residual)
//   - which ratings, tendencies, IQ fields, personality traits and box-score habits go with beating it
//   - a joint price for every field (ridge regression: net per 100 for one standard deviation of the field)
//   - teams mode: which teams won more than their talent says, and what they share
//   node analyze.js runs/pickup1 [--min-poss 1500]
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'runs/pool';
const minPoss = +(process.argv[process.argv.indexOf('--min-poss') + 1] || 1500) || 1500;
const P = fs.readFileSync(path.join(dir, 'players.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };
const corr = (a, b) => { const ma = mean(a), mb = mean(b); let s = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb || 1); };
const fit = (x, y) => { const mx = mean(x), my = mean(y); let s = 0, q = 0; for (let i = 0; i < x.length; i++) { s += (x[i] - mx) * (y[i] - my); q += (x[i] - mx) ** 2; } const b = s / (q || 1); return { a: my - b * mx, b }; };

// ---- per player measures
const rows = [];
for (const p of P) {
  const t = p.tot; if (t.onPoss < minPoss) continue;
  const teamPoss = t.onPoss / 2, per100 = v => v / teamPoss * 100;
  const n = t.n || 1;
  rows.push({ p,
    net: per100(t.onFor - t.onAg), ovr: p.ovr, iq: p.iq,
    stats: {
      pts_100: per100(t.pts), ast_100: per100(t.ast), reb_100: per100(t.oreb + t.dreb), stl_100: per100(t.stl), tov_100: per100(t.tov),
      ts: t.fga + 0.44 * t.fta ? t.pts / (2 * (t.fga + 0.44 * t.fta)) : 0, three_rate: t.fga ? t.tpa / t.fga : 0,
      usage_100: per100(t.fga + 0.44 * t.fta + t.tov), shoot_share: (t.dec.shoot || 0) / n, pass_share: (t.dec.pass || 0) / n,
      drive_share: (t.dec.drive || 0) / n, hold_share: (t.dec.hold || 0) / n, choice_gap: t.n ? (t.best - t.chose) / t.n : 0,
      offball_m: t.offBeats ? t.offm / t.offBeats : 0, min_per_game: t.games ? t.min / t.games : 0 },
    se: 1.25 / Math.sqrt(teamPoss) * 100 * Math.SQRT2 });     // rough standard error of net per 100 (about 1.25 points sd a possession, both ends)
}
if (!rows.length) { console.log('No player reached ' + minPoss + ' possessions on the floor; play more games or lower --min-poss.'); process.exit(0); }
const f = fit(rows.map(r => r.ovr), rows.map(r => r.net));
for (const r of rows) { r.exp = f.a + f.b * r.ovr; r.resid = r.net - r.exp; }
const fields = [];
const add = (layer, key, get) => fields.push({ layer, key, v: rows.map(get) });
for (const k of Object.keys(rows[0].p.r)) add('rating', k, r => r.p.r[k]);
for (const k of Object.keys(rows[0].p.t)) add('tendency', k, r => r.p.t[k]);
for (const k of Object.keys(rows[0].p.iqs)) add('iq', k, r => r.p.iqs[k]);
for (const k of Object.keys(rows[0].p.p)) add('personality', k, r => r.p.p[k]);
add('body', 'height', r => r.p.height);
for (const k of Object.keys(rows[0].stats)) add('stat', k, r => r.stats[k]);
const resid = rows.map(r => r.resid), net = rows.map(r => r.net);
for (const fl of fields) { fl.r_resid = corr(fl.v, resid); fl.r_net = corr(fl.v, net); }

// ---- joint price: ridge regression of net on every stored field (not the stats, which are results), standardised
const X = fields.filter(fl => fl.layer !== 'stat');
const Z = X.map(fl => { const m = mean(fl.v), s = sd(fl.v) || 1; return fl.v.map(x => (x - m) / s); });
const k = Z.length, lam = rows.length * 0.05, ym = mean(net);
const A = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => Z[i].reduce((s, x, n) => s + x * Z[j][n], 0) + (i === j ? lam : 0)));
const bvec = Z.map(z => z.reduce((s, x, n) => s + x * (net[n] - ym), 0));
// solve A w = b (Gauss-Jordan)
const M = A.map((row, i) => row.concat([bvec[i]]));
for (let c = 0; c < k; c++) { let piv = c; for (let r = c + 1; r < k; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r; [M[c], M[piv]] = [M[piv], M[c]]; const d = M[c][c] || 1e-9; for (let j = c; j <= k; j++) M[c][j] /= d; for (let r = 0; r < k; r++) if (r !== c) { const q = M[r][c]; for (let j = c; j <= k; j++) M[r][j] -= q * M[c][j]; } }
X.forEach((fl, i) => { fl.price = M[i][k]; fl.sd = sd(fl.v); });

// ---- top players and what they share
const sorted = rows.slice().sort((a, b) => b.net - a.net), top = sorted.slice(0, Math.max(10, Math.round(rows.length * 0.05)));
const over = rows.slice().sort((a, b) => b.resid - a.resid), under = over.slice().reverse();
const shared = fields.map(fl => { const all = fl.v, s = sd(all) || 1, m = mean(all); const tv = top.map(r => fl.v[rows.indexOf(r)]); return { layer: fl.layer, key: fl.key, z: (mean(tv) - m) / s }; }).sort((a, b) => Math.abs(b.z) - Math.abs(a.z));

const out = { dir, players: rows.length, minPoss, ovrFit: f, ovrR: corr(rows.map(r => r.ovr), net), netSd: sd(net), meanSe: mean(rows.map(r => r.se)),
  fields: fields.map(fl => ({ layer: fl.layer, key: fl.key, r_resid: +fl.r_resid.toFixed(3), r_net: +fl.r_net.toFixed(3), price: fl.price != null ? +fl.price.toFixed(3) : null, sd: fl.sd != null ? +fl.sd.toFixed(3) : null })),
  topShared: shared.slice(0, 25).map(x => ({ ...x, z: +x.z.toFixed(2) })),
  top: top.slice(0, 25).map(r => ({ id: r.p.id, name: r.p.name, ovr: r.ovr, iq: r.iq, label: r.p.label, net: +r.net.toFixed(2), exp: +r.exp.toFixed(2), se: +r.se.toFixed(2), stats: Object.fromEntries(Object.entries(r.stats).map(([a, b]) => [a, +b.toFixed(3)])) })),
  overachievers: over.slice(0, 15).map(r => ({ id: r.p.id, name: r.p.name, ovr: r.ovr, net: +r.net.toFixed(2), resid: +r.resid.toFixed(2), label: r.p.label })),
  underachievers: under.slice(0, 15).map(r => ({ id: r.p.id, name: r.p.name, ovr: r.ovr, net: +r.net.toFixed(2), resid: +r.resid.toFixed(2), label: r.p.label })) };

// ---- teams mode
const tf = path.join(dir, 'teams.jsonl');
if (fs.existsSync(tf)) {
  const T = fs.readFileSync(tf, 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(t => t.g > 0);
  const byId = {}; for (const p of P) byId[p.id] = p;
  const feat = t => { const ps = t.ids.map(id => byId[id]).sort((a, b) => b.ovr - a.ovr).slice(0, 5);
    return { ovr5: mean(ps.map(p => p.ovr)), shooters: ps.filter(p => p.r.three_point >= 78).length, pass_first: mean(ps.map(p => p.t.pass_first)), iq: mean(ps.map(p => p.iq)),
      shoot_tend_spread: sd(ps.map(p => p.t.three_point_rate + p.t.zone_rim)), handlers: ps.filter(p => p.r.handle_control >= 78).length, bigs: ps.filter(p => p.r.rim_contest >= 78).length, team_first: mean(ps.map(p => p.p.team_first)) }; };
  const tr = T.map(t => ({ t, f: feat(t), margin: (t.pf - t.pa) / t.g }));
  const tfit = fit(tr.map(x => x.f.ovr5), tr.map(x => x.margin));
  for (const x of tr) x.resid = x.margin - (tfit.a + tfit.b * x.f.ovr5);
  out.teams = { n: tr.length, ovrFit: tfit, ovrR: corr(tr.map(x => x.f.ovr5), tr.map(x => x.margin)),
    features: Object.keys(tr[0].f).map(k => ({ key: k, r_resid: +corr(tr.map(x => x.f[k]), tr.map(x => x.resid)).toFixed(3), r_margin: +corr(tr.map(x => x.f[k]), tr.map(x => x.margin)).toFixed(3) })) };
}
fs.writeFileSync(path.join(dir, 'analysis.json'), JSON.stringify(out, null, 1));

// ---- print
const pr = (x, d = 2) => (x >= 0 ? ' ' : '') + x.toFixed(d);
console.log('Players with ' + minPoss + '+ possessions on the floor: ' + rows.length + '. Net per 100: spread (sd) ' + out.netSd.toFixed(2) + ', typical noise per player (se) ' + out.meanSe.toFixed(2) + '.');
console.log('Overall rating explains r = ' + out.ovrR.toFixed(2) + ' of value: each overall point is worth ' + f.b.toFixed(2) + ' net per 100.\n');
console.log('What goes with beating your overall (correlation with the residual), top 20:');
for (const fl of fields.slice().sort((a, b) => Math.abs(b.r_resid) - Math.abs(a.r_resid)).slice(0, 20)) console.log('  ' + (fl.layer + ' ' + fl.key).padEnd(40) + pr(fl.r_resid));
console.log('\nPrice of one standard deviation of each stored field, all fields at once (net per 100), top 20:');
for (const fl of X.slice().sort((a, b) => Math.abs(b.price) - Math.abs(a.price)).slice(0, 20)) console.log('  ' + (fl.layer + ' ' + fl.key).padEnd(40) + pr(fl.price) + '   (1 sd = ' + fl.sd.toFixed(2) + ')');
console.log('\nWhat the top ' + top.length + ' players share (z against the pool), top 12:');
for (const x of shared.slice(0, 12)) console.log('  ' + (x.layer + ' ' + x.key).padEnd(40) + pr(x.z));
if (out.teams) { console.log('\nTeams: ' + out.teams.n + ', best-5 overall explains r = ' + out.teams.ovrR.toFixed(2) + ' of margin. Beyond talent (correlation with the residual):'); for (const x of out.teams.features) console.log('  ' + x.key.padEnd(24) + pr(x.r_resid)); }
console.log('\nWrote ' + path.join(dir, 'analysis.json'));
