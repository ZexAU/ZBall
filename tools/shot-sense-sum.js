// shot-sense-sum.js FILE...: the tables from tools/shot-sense.js's games (one side per --label): believed against made, and which part of the read is wrong.
'use strict';
const fs = require('fs'), G = process.argv.slice(2).map(f => JSON.parse(fs.readFileSync(f)));
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f2 = x => Number.isFinite(x) ? x.toFixed(2) : '-', pc = x => Number.isFinite(x) ? Math.round(100 * x) + '%' : '-';
for (const size of [2, 5]) {
  const games = G.filter(g => g.size === size); if (!games.length) continue;
  for (const g of games) for (const s of g.shots) { s.ckAge = Math.min(99, ...g.ck.filter(t => t <= s.t + 0.02).map(t => s.t - t)); s.made = !!s.made && !s.noBasket; }
  const all = games.flatMap(g => g.shots).filter(s => !s.ft && s.fga !== false), S = all.filter(s => s.seen && s.real);
  const T = games.reduce((o, g) => { for (const t of ['home', 'away']) { o.pts += g.box[t].pts; o.poss += g.box[t].poss; } return o; }, { pts: 0, poss: 0 }), per = games.map(g => 100 * (g.box.home.pts + g.box.away.pts) / (g.box.home.poss + g.box.away.poss));
  const J = all.filter(s => s.kind === 'jumper' || s.kind === 'set'), rate = a => pc(mean(a.map(s => +s.made))) + ' of ' + a.length, pt = a => f2(mean(a.map(s => s.made ? (s.three ? 3 : 2) : 0)));
  const sd = Math.sqrt(mean(per.map(x => (x - mean(per)) ** 2)) * per.length / Math.max(1, per.length - 1)), ck = all.filter(s => s.ckAge <= 1);
  console.log(`\n## ${size}v${size}, ${games.length} games (seeds ${games.map(g => g.seed).join(' ')})\n`);
  console.log(`points per 100 possessions ${(100 * T.pts / T.poss).toFixed(1)} (one game's spread ${sd.toFixed(1)}, so this mean is good to about ±${(2 * sd / Math.sqrt(per.length)).toFixed(0)}); possessions ${T.poss}; shots ${all.length}, made ${rate(all)}, points a shot ${pt(all)}; jump shots ${rate(J)}; threes ${pc(all.filter(s => s.three).length / all.length)} of shots, ${rate(all.filter(s => s.three))}; dunks ${rate(all.filter(s => s.kind === 'dunk'))}; layups ${rate(all.filter(s => s.kind === 'layup'))}; passes a possession ${(games.reduce((a, g) => a + g.passes, 0) / T.poss).toFixed(2)}` + (size === 2 ? `; within 1 s of the check ball ${pc(ck.length / all.length)} of shots, ${rate(ck)}, ${pt(ck)} a shot; all others ${pt(all.filter(s => s.ckAge > 1))}` : ''));
  const row = (n, a) => { if (!a.length) return; const men = s => s.real.men.reduce((b, m) => !b || m.c > b.c ? m : b, null);
    // the same man, as he was read when the shot started
    const pair = a.map(s => { const r = men(s); return r && r.c > 0.05 ? { r, b: s.seen.men.find(m => m.id === r.id) } : null; }).filter(Boolean), q = pair.filter(p => p.b);
    console.log(`| ${n} | ${a.length} | ${f2(mean(a.map(s => s.seen.c)))} | ${f2(mean(a.map(s => s.real.c)))} | ${pc(mean(a.map(s => s.seen.old)))} | ${pc(mean(a.map(s => s.seen.phys)))} | ${pc(mean(a.map(s => +s.made)))} | ${pair.length - q.length} | ${f2(mean(q.map(p => p.b.seenD)))} / ${f2(mean(q.map(p => p.b.nowD)))} / ${f2(mean(q.map(p => p.r.d)))} | ${f2(mean(q.map(p => p.b.seenAng)))} / ${f2(mean(q.map(p => p.b.nowAng)))} / ${f2(mean(q.map(p => p.r.ang)))} | ${f2(mean(q.map(p => p.b.near)))} / ${f2(mean(q.map(p => p.r.near)))} | ${f2(mean(q.map(p => p.b.front)))} / ${f2(mean(q.map(p => p.r.front)))} | ${f2(mean(q.map(p => p.b.high)))} / ${f2(mean(q.map(p => p.r.high)))} |`); };
  console.log('\n| Jump shots | n | contest expected | contest there was | make: old guess | make: physics guess | went in | man not read at all | distance: seen / really then / at release, m | angle off the line: seen / really then / at release | near: read / real | in front: read / real | height: read / real |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  row('all', S); if (size === 2) { row('within 1 s of the check ball', S.filter(s => s.ckAge <= 1)); row('all others', S.filter(s => s.ckAge > 1)); }
  const rest = size === 2 ? S.filter(s => s.ckAge > 1) : S;
  for (const [n, lo, hi] of [['contest under 0.2', -1, 0.2], ['0.2 to 0.4', 0.2, 0.4], ['0.4 to 0.6', 0.4, 0.6], ['0.6 and over', 0.6, 2]]) row((size === 2 ? 'others, ' : '') + n, rest.filter(s => s.real.c >= lo && s.real.c < hi));
  for (const m of ['green', 'early', 'late']) row('released ' + m, S.filter(s => s.meter === m));
  row('threes', S.filter(s => s.three)); row('under 6 m, twos', S.filter(s => !s.three && s.d < 6));
  // what the read would be with one part put right: the real part in place of the read one, for the shots where the man was read
  const fix = k => mean(rest.map(s => { const r = s.real.men.reduce((b, m) => !b || m.c > b.c ? m : b, null), b = r && s.seen.men.find(m => m.id === r.id); return b ? Math.abs(Math.min(1, (k === 'near' ? r : b).near * (k === 'front' ? r : b).front * (k === 'high' ? r : b).high) - r.c) : Math.abs((r ? r.c : 0)); }));
  console.log(`\nMean miss of the read on ${size === 2 ? 'the others' : 'all'}: ${f2(fix(''))}; with the real nearness ${f2(fix('near'))}, the real side ${f2(fix('front'))}, the real height ${f2(fix('high'))}.`);
  // each choice against what the rest of the possession brought
  const by = {}; for (const g of games) for (const c of g.ch) { const end = g.shots.filter(s => s.t >= c.t && s.team === c.team), nx = g.poss.find((p, i) => i >= c.poss), t1 = nx ? nx.t : 1e9; const pts = end.filter(s => s.t <= t1 && s.made && !s.ft).reduce((a, s) => a + (s.three ? 3 : 2), 0); (by[c.k] = by[c.k] || []).push({ s: c.s, ep: c.ep, pts }); }
  console.log('\n| Choice | n | score it was given | its own expected points | points in the rest of the possession |\n|---|---|---|---|---|'); for (const k in by) console.log(`| ${k} | ${by[k].length} | ${f2(mean(by[k].map(o => o.s)))} | ${f2(mean(by[k].map(o => o.ep).filter(x => x != null)))} | ${f2(mean(by[k].map(o => o.pts)))} |`);
}
