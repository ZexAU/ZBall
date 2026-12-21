// nba-avg.js: league average (mean of the 30 teams) of every numeric column of each fetched NBA.com table.
'use strict';
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'nba'); const out = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'avg.json')) {
  const j = JSON.parse(fs.readFileSync(path.join(dir, f))); const rs = (j.resultSets && (j.resultSets[0] || j.resultSets)) || j.resultSet;
  const H = rs.headers, R = rs.rowSet; const o = { n: R.length, season: (j.parameters && (j.parameters.Season || j.parameters.SeasonYear)) || '' };
  H.forEach((h, i) => { if (R.length && typeof R[0][i] === 'number' && !/ID|RANK/.test(h)) o[h] = +(R.reduce((s, r) => s + r[i], 0) / R.length).toFixed(4); });
  out[f.replace('.json', '')] = o;
}
fs.writeFileSync(path.join(dir, 'avg.json'), JSON.stringify(out, null, 1));
for (const [k, o] of Object.entries(out)) console.log(k, JSON.stringify(o));
