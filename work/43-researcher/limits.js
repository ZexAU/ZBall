// limits.js IN OUT.json : one upper limit for each measure and situation, from people only.
//   Half-second blocks, the highest value in each. For each person: what 99 of 100 of his blocks stay under (under 100 blocks: his second highest, so that once is not enough).
//   The limit is the second highest of these people, plus a tenth: at least two people do it, each more than once. For the ball a "person" is one take, because one man made nearly all of them.
//   A situation with under 40 blocks (ball: 10) or 3 people has no limit of its own: it takes its neighbour's (from), or cannot judge. A situation with under 200 blocks takes the loosest of its own and its neighbours' limits. The ball has one limit for all situations.
//   Split "b" is never looked at here.
'use strict';
const fs = require('fs'), IN = process.argv[2], R = fs.readdirSync(IN).flatMap(f => JSON.parse(fs.readFileSync(IN + '/' + f, 'utf8'))).filter(e => e.who !== process.env.LEAVE);   // LEAVE: one person left out, for leave.js
const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
const out = {}, sec = {};
for (const e of R) { const s = sec[e.split] = sec[e.split] || { sec: 0, cs: new Array(8).fill(0), who: {} }; s.sec += e.sec; e.cs.forEach((x, i) => s.cs[i] += x); s.who[e.who] = 1; }
for (const s in sec) sec[s].who = Object.keys(sec[s].who).length;
const top = a => a.length >= 100 ? q(a, .99) : a[Math.max(0, a.length - 2)];
const P = {}; for (const e of R) if (e.split !== 'b') for (const k in e.b) { if (/^BallPlay/.test(e.who) && /^(ANGLE ankle|SINK|SLIDE)/.test(k)) continue; for (const c0 in e.b[k]) { const c = k.startsWith('BALL') ? 0 : c0, g = ((P[k] = P[k] || {})[c] = P[k][c] || {}), w = k.startsWith('BALL') ? e.id : e.who; const h = g[w] = g[w] || []; for (const x of e.b[k][c0]) h.push(x); } }
for (const k in P) { out[k] = {}; for (let c = 0; c < 8; c++) { const g = P[k][c]; if (!g) continue; const v = [], all = []; for (const w in g) { g[w].sort((x, y) => x - y); if (g[w].length >= 2) v.push([top(g[w]), w]); all.push(...g[w]); } v.sort((x, y) => y[0] - x[0]); if (all.length < (k.startsWith('BALL') ? 10 : 40) || v.length < 3) continue; all.sort((x, y) => x - y); const x = v[1][0]; out[k][c] = { lim: x + Math.max(Math.abs(x) * .1, .1), n: all.length, people: v.length, by: v[1][1], mid: q(all, .5) }; } if (k.startsWith('BALL')) { for (let c = 1; c < 8; c++) if (out[k][0]) out[k][c] = { ...out[k][0], from: 0 }; continue; }
  { const own = { ...out[k] }; for (const c in own) if (own[c].n < 200) for (const m of [c ^ 4, c - 1, (c ^ 4) - 1]) if (own[m] && own[m].lim > out[k][c].lim && !(c == 4 && m == 3) && !(c == 0)) out[k][c] = { ...out[k][c], lim: own[m].lim, from: m }; }
  for (let c = 0; c < 8; c++) if (!out[k][c]) { const m = [c ^ 4, c - 1, c + 1, (c ^ 4) - 1].find(x => out[k][x] && !out[k][x].from && x >= 0); if (m !== undefined) out[k][c] = { ...out[k][m], from: m }; } }
// a limb does not grow: 1.5 cm is allowed for rounding. People on our skeleton have 0
for (const k in out) if (k.startsWith('BONE')) for (let c = 0; c < 8; c++) out[k][c] = { lim: 1.5, n: 0, mid: 0 };
// rules, not people: a ball in the air falls at 9.81 and nothing else (5 m/s2 is allowed for the reckoning); a dribble goes on after a touch, and after a hold it is a second dribble: 0.87 s, the longest touch between two bounces of players 102, 06 and BallPlay's man (0.79, hold.js) and a tenth
for (const [k, v] of [['BALL bent with no hand near', 5], ['BALL second dribble', .87]]) { out[k] = {}; for (let c = 0; c < 8; c++) out[k][c] = { lim: v, n: 0, mid: 0 }; }
// a floor is hard: 2.5 cm for the flesh of a foot. The recordings' own floors are up to 19 cm off and say nothing here
for (let c = 0; c < 8; c++) out['SINK foot under the floor'][c] = { lim: 2.5, n: 0, mid: 0 };
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify({ made: 'limits.js', sec, limits: out }));
module.exports = { R, out };
if (require.main === module) { for (const s in sec) console.log(s, sec[s].who + ' people', (sec[s].sec / 60).toFixed(1) + ' min', sec[s].cs.map(x => x.toFixed(0)).join(' ')); const f = x => x === undefined ? '-' : Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(1); for (const k in out) console.log(k.padEnd(40), [...Array(8).keys()].map(c => out[k][c] ? (f(out[k][c].mid) + '>' + f(out[k][c].lim) + (out[k][c].from !== undefined ? '*' : '')).padStart(12) : '-'.padStart(12)).join('')); }
