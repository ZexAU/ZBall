// ncaa-avg.js: NCAA Division I men, 2025-26 season to 7 Apr 2026 (TeamRankings stat pages, column "2025" = the season
// value as of that date), mean over every team listed.
'use strict';
const fs = require('fs'), path = require('path');
for (const f of fs.readdirSync(path.join(__dirname, 'ncaa')).filter(f => f.endsWith('.html'))) {
  const h = fs.readFileSync(path.join(__dirname, 'ncaa', f), 'utf8');
  const head = (h.match(/<thead>([\s\S]*?)<\/thead>/) || [])[1] || '', cols = [...head.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
  const body = (h.match(/<tbody>([\s\S]*?)<\/tbody>/) || [])[1] || '';
  const rows = [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => c[1].replace(/<[^>]+>/g, '').trim()));
  const i = 2, vals = rows.map(r => parseFloat(r[i])).filter(v => !isNaN(v));
  const vs = [...vals].sort((a, b) => a - b);
  console.log(f.replace('.html', ''), '| column', cols[i], '| teams', vals.length, '| mean', (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(3), '| median', vs[vs.length >> 1]);
}
