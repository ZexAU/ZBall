// true-change.js: how much a shooter's real skill moves from one season to the next, once luck in the sample is taken out.
// Usage: node true-change.js <folder with Basketball-Reference season totals 2005..2025>
// For pairs of seasons in a row with >= MIN attempts in both: observed spread (sd) of the change in make rate, minus the spread
// that pure sampling would give (binomial: p(1-p)/n each season), leaves the spread of true change (sd_true^2 = sd_obs^2 - sd_luck^2).
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const { parseSeason } = require('./bref-parse.js');
const S = {}; for (let y = 2005; y <= 2025; y++) { const f = path.join(dir, y + '.html'); if (fs.existsSync(f)) S[y] = parseSeason(fs.readFileSync(f, 'utf8')); }
for (const [name, a, mk, MIN] of [['FT%', 'fta', 'ft', 150], ['3P%', 'fg3a', 'fg3', 200]]) for (const band of [[19, 23], [24, 28], [29, 40], [19, 40]]) {
  const d = [], luck = [];
  for (const y of Object.keys(S).map(Number)) { const A = S[y], B = S[y + 1]; if (!B) continue;
    for (const [id, p] of A) { const q = B.get(id); if (!q || q.age !== p.age + 1 || p.age < band[0] || p.age > band[1] || p[a] < MIN || q[a] < MIN) continue;
      const r0 = p[mk] / p[a], r1 = q[mk] / q[a], pm = (p[mk] + q[mk]) / (p[a] + q[a]);
      d.push(r1 - r0); luck.push(pm * (1 - pm) * (1 / p[a] + 1 / q[a])); } }
  if (d.length < 20) continue;
  const mean = d.reduce((s, v) => s + v, 0) / d.length, sdObs = Math.sqrt(d.reduce((s, v) => s + (v - mean) ** 2, 0) / (d.length - 1));
  const sdLuck = Math.sqrt(luck.reduce((s, v) => s + v, 0) / luck.length), sdTrue = Math.sqrt(Math.max(0, sdObs ** 2 - sdLuck ** 2));
  const big = d.filter(v => v - mean >= 0.05).length;
  console.log(name + ' ages ' + band[0] + '-' + band[1] + ' (>= ' + MIN + ' attempts both seasons): n ' + d.length + ', mean change ' + (mean * 100).toFixed(1) +
    ' pts, observed sd ' + (sdObs * 100).toFixed(1) + ', luck sd ' + (sdLuck * 100).toFixed(1) + ', true-change sd ' + (sdTrue * 100).toFixed(1) + ' pts; up 5+ pts: ' + (100 * big / d.length).toFixed(0) + '%');
}
