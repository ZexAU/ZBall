// aging-delta.js: NBA aging curves by the "delta method" from Basketball-Reference season totals.
// Usage: node aging-delta.js <folder with 2005.html .. 2025.html>   (fetch with fetch-bref.sh)
// For every player seen in two seasons in a row (age a then a+1), it takes the change in each measure, weights it by
// the smaller of the two seasons' volume, and averages by age. Chaining the average changes gives a curve.
// Caveat: survivors only (players who keep a job), so the late-career decline is understated.
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const { parseSeason } = require('./bref-parse.js');
const seasons = {};
for (let y = 2005; y <= 2025; y++) { const f = path.join(dir, y + '.html'); if (fs.existsSync(f)) seasons[y] = parseSeason(fs.readFileSync(f, 'utf8')); }
const years = Object.keys(seasons).map(Number).sort();
// measures: rate = made / att (weight min att), or per-36 = count / mp * 36 (weight min mp)
const M = {
  'FT%':  { r: p => p.fta ? p.ft / p.fta : null, w: p => p.fta, min: 50 },
  '3P%':  { r: p => p.fg3a ? p.fg3 / p.fg3a : null, w: p => p.fg3a, min: 50 },
  '2P%':  { r: p => p.fg2a ? p.fg2 / p.fg2a : null, w: p => p.fg2a, min: 100 },
  '3PA/36': { r: p => p.mp ? p.fg3a / p.mp * 36 : null, w: p => p.mp, min: 500 },
  'BLK/36': { r: p => p.mp ? p.blk / p.mp * 36 : null, w: p => p.mp, min: 500 },
  'ORB/36': { r: p => p.mp ? p.orb / p.mp * 36 : null, w: p => p.mp, min: 500 },
  'DRB/36': { r: p => p.mp ? p.drb / p.mp * 36 : null, w: p => p.mp, min: 500 },
  'STL/36': { r: p => p.mp ? p.stl / p.mp * 36 : null, w: p => p.mp, min: 500 },
  'AST/36': { r: p => p.mp ? p.ast / p.mp * 36 : null, w: p => p.mp, min: 500 },
  'MP':   { r: p => p.mp, w: () => 1, min: 0, both: true },
};
const out = {};
for (const [name, m] of Object.entries(M)) {
  const acc = {};   // age -> {sw, swd, n, jumps:[]}
  for (const y of years) { const a = seasons[y], b = seasons[y + 1]; if (!b) continue;
    for (const [id, p] of a) { const q = b.get(id); if (!q || q.age !== p.age + 1) continue;
      if (m.both ? (p.mp < 500) : (m.w(p) < m.min || m.w(q) < m.min)) continue;
      const r0 = m.r(p), r1 = m.r(q); if (r0 === null || r1 === null) continue;
      const w = m.both ? 1 : Math.min(m.w(p), m.w(q)), A = acc[p.age] = acc[p.age] || { sw: 0, swd: 0, n: 0, d: [] };
      A.sw += w; A.swd += w * (r1 - r0); A.n++; A.d.push(r1 - r0);
    } }
  out[name] = acc;
}
const ages = []; for (let a = 19; a <= 37; a++) ages.push(a);
const pct = (v, k) => { const s = [...v].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(k * s.length))]; };
for (const [name, acc] of Object.entries(out)) {
  const isPct = name.endsWith('%'), f = v => isPct ? (v * 100).toFixed(1) : v.toFixed(2);
  console.log('\n' + name + (isPct ? ' (percentage points)' : '') + ': age a -> a+1, n pairs, mean change, 10th/90th percentile change, curve (sum of changes from age 20)');
  let cum = 0, peak = { a: 20, v: 0 };
  for (const a of ages) { const A = acc[a]; if (!A || A.n < 15) continue; const d = A.swd / A.sw; cum += d; if (a >= 20 && cum > peak.v) peak = { a: a + 1, v: cum };
    console.log('  ' + a + '->' + (a + 1) + '  n ' + String(A.n).padStart(4) + '  mean ' + f(d).padStart(6) + '  p10 ' + f(pct(A.d, 0.1)).padStart(6) + '  p90 ' + f(pct(A.d, 0.9)).padStart(6) + '  curve ' + f(cum).padStart(6)); }
  console.log('  peak of the chained curve: age ' + peak.a);
}
// Year-to-year reliability of 3P% and FT% (players with >= 200 attempts both years): correlation
for (const [name, k, km, lo] of [['3P%', 'fg3a', 'fg3', 200], ['FT%', 'fta', 'ft', 200]]) {
  const xs = [], ys = [];
  for (const y of years) { const a = seasons[y], b = seasons[y + 1]; if (!b) continue;
    for (const [id, p] of a) { const q = b.get(id); if (q && p[k] >= lo && q[k] >= lo) { xs.push(p[km] / p[k]); ys.push(q[km] / q[k]); } } }
  const mx = xs.reduce((s, v) => s + v, 0) / xs.length, my = ys.reduce((s, v) => s + v, 0) / ys.length;
  let sxy = 0, sxx = 0, syy = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; syy += (ys[i] - my) ** 2; });
  console.log('\n' + name + ' year-to-year correlation, >= ' + lo + ' attempts both seasons: r = ' + (sxy / Math.sqrt(sxx * syy)).toFixed(2) + ' (n ' + xs.length + ')');
}
console.log('\nseasons read: ' + years.join(' '));
