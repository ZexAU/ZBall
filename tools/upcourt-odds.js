// upcourt-odds.js (round 3, job 4): is a bot right about how often his next bounce would meet a man? tools/dribble-away.js's own count (--games --fit, he looks but
// does nothing about it: dribbleAway 0), kept look by look with where he is and how far off the man is, so the way up the floor can be read by itself.
//   node tools/upcourt-odds.js OUT.json SEEDFROM-SEEDTO [k=v,k=v]        play 5v5 games and save the looks
//   node tools/upcourt-odds.js --read OUT.json [OUT.json ...]            the table: what he takes the chance to be (BOUNCE_MEETS) against what happened
'use strict';
const fs = require('fs'), path = require('path'), a = process.argv.slice(2);
if (a[0] === '--read') {
  const F = a.slice(1).flatMap(f => JSON.parse(fs.readFileSync(f))), M = [-1.2, 1.4], says = g => 1 / (1 + Math.exp(-(M[0] - M[1] * g))), pc = v => isFinite(v) ? (100 * v).toFixed(0) + '%' : '-';
  const T = [['Whole floor', F], ['Own half', F.filter(f => f.own)], ['Own half, the man under 2 m off as he looks', F.filter(f => f.own && f.d < 2)], ['Own half, 2 to 3 m', F.filter(f => f.own && f.d >= 2 && f.d < 3)], ['Own half, over 3 m', F.filter(f => f.own && f.d >= 3)]];
  console.log('| Looks at the next bounce | looks | he takes it to meet a man | it did | of those he saw meeting (gap 0 or less): looks | he takes it | it did |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const [n, v] of T) { const w = v.filter(f => f.g <= 0), m = (L, k) => pc(L.reduce((s, f) => s + k(f), 0) / L.length); console.log('| ' + [n, v.length, m(v, f => says(f.g)), m(v, f => f.met), w.length, m(w, f => says(f.g)), m(w, f => f.met)].join(' | ') + ' |'); }
} else {
  let s = fs.readFileSync(path.join(__dirname, 'dribble-away.js'), 'utf8'); const rep = (x, y) => { if (!s.includes(x)) throw new Error('dribble-away.js has changed: ' + x); s = s.replace(x, () => y); };
  rep('met: 0, who: CTX.att.id }; asks.push(o)', "met: 0, who: CTX.att.id, own: V.p.x * V.H.x < 0 ? 1 : 0, d: +(t => Math.hypot(t.x - V.p.x, t.z - V.p.z))(fivePos(players.find(q => q.id === E.by))).toFixed(2) }; asks.push(o)");
  rep('  if (FIT) {', "  require('fs').writeFileSync(process.env.ODDS_OUT, JSON.stringify(S.fit));\n  if (FIT) {");
  process.env.ODDS_OUT = path.resolve(a[0]); process.argv = [process.argv[0], path.join(__dirname, 'dribble-away.js'), '--games', '--fit', '--seeds', a[1], '--set', 'dribbleAway=0' + (a[2] ? ',' + a[2] : ''), ...(process.env.SECS ? ['--secs', process.env.SECS] : [])];
  new Function('require', 'process', s)(require, process);
}
