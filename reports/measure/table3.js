// table3.js OUT NAME [NAME ...] [--seeds 31,32]: Round 3's standard table from the games round3.sh played (OUT/<NAME>/g1 and g2), the settings side by side.
// Only seeds that every named setting has played are counted, so the columns always compare the same games. Prints markdown.
//   points per 100 trips: the mean over games, with the spread (standard deviation) between single games. Luck range: two settings whose means differ by
//     less than 2 x sqrt(sdA²/n + sdB²/n) can differ that much by luck alone (against the first setting named): "can't tell".
//   open: nobody of the other team within 6 ft (1.83 m) of the shooter at the release. Contested: somebody within 4 ft (1.22 m).
//   half way: game clock from the start of the trip until the ball first crosses half way, for trips that begin in the own half and get over. It includes
//     fetching the ball and the throw-in, so it is not quite the NBA's 8 second count.
//   jump shots against the NBA (BRIEF.md Round 3, job 1: how shotPhysTimeSpeed is chosen; written before the games were read): jump shots only (kinds
//     jumper and set; no dunks, layups or free throws) in five cells, 5v5 and 2v2 together; the gap is the mean over the cells of |ours - NBA| in points
//     of percentage, each cell weighted by our attempts in it. The setting with the smallest gap wins.
'use strict';
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), si = a.indexOf('--seeds'), only = si >= 0 ? a.splice(si, 2)[1].split(',').map(Number) : null, OUT = a[0], N = a.slice(1);
const FT = 0.3048, OPEN = 6 * FT, TIGHT = 4 * FT;
// NBA: distance bands Basketball-Reference 2025-26 (research/G1-real-game.md line 18); threes by nearest defender NBA.com tracking 2025-26, 0-4 ft and 4+ ft
// added up (research/real-game/nba/def_*.json). No source splits twos of one distance by defender. 3-10 ft holds the NBA's floaters and short layups too.
const CELLS = [['under 10 ft', s => !s.three && s.d < 10 * FT, 46.3], ['10 to 16 ft', s => !s.three && s.d >= 10 * FT && s.d < 16 * FT, 44.6], ['16 ft to the arc', s => !s.three && s.d >= 16 * FT, 40.1],
  ['three, defender within 4 ft', s => s.three && s.near < TIGHT, 31.9], ['three, 4 ft or more', s => s.three && s.near >= TIGHT, 36.6]];
const KINDS = ['dunk', 'layup', 'jumper'];
const sum = x => x.reduce((p, q) => p + q, 0), mean = x => x.length ? sum(x) / x.length : NaN, sd = x => { const m = mean(x); return x.length > 1 ? Math.sqrt(sum(x.map(v => (v - m) ** 2)) / (x.length - 1)) : NaN; }, med = x => { const s = [...x].sort((p, q) => p - q); return s.length ? s[s.length >> 1] : NaN; };
const f = (x, n = 1) => Number.isFinite(x) ? x.toFixed(n) : '-', pc = (p, q) => q ? (100 * p / q).toFixed(0) + '%' : '-', made = S => S.filter(s => s.made).length, cell = S => `${S.length}, ${pc(made(S), S.length)}`;
const file = (n, s, g) => path.join(OUT, n, g === 'g1' ? `g1/data/base-seed${s}.json` : `g2/results/2v2-half-s${s}.json`);
const seedsOf = g => { const d = n => { try { return fs.readdirSync(path.dirname(file(n, 0, g))).filter(x => x.endsWith('.json') && /s(eed)?\d+\.json$/.test(x)).map(x => +/(\d+)\.json$/.exec(x)[1]); } catch (e) { return []; } }; let s = d(N[0]); for (const n of N) { const q = d(n); s = s.filter(x => q.includes(x)); } return s.filter(x => !only || only.includes(x)).sort((p, q) => p - q); };
function game(n, s, g) {
  const r = JSON.parse(fs.readFileSync(file(n, s, g))), b = r.box, two = ['home', 'away'], o = {};
  const poss = sum(two.map(t => b[t].poss - (g === 'g1' ? b[t].skipped : 0))), S = r.shots.filter(x => !x.ft && !x.fouled && !x.noBasket && x.fga !== false);
  for (const x of S) { const nn = g === 'g2' && r.near.find(q => Math.abs(q[0] - x.t) < 0.01); x.near = g === 'g1' ? x.nearDef : nn ? nn[1] : x.defDist; x.made = !!x.made; x.k = x.kind === 'set' ? 'jumper' : x.kind; }
  o.S = S; o.poss = poss; o.pts = sum(two.map(t => b[t].pts)); o.stl = sum(two.map(t => b[t].stl)); o.tov = sum(two.map(t => b[t].tov)); o.pass = g === 'g1' ? r.TOUCH.filter(t => t.endSt === 'free' && /^(Chest pass|Bounce pass|Lob|Teammate pass)$/.test(t.endSrc)).length : r.passes.length;
  o.p100 = 100 * o.pts / poss; o.half = [];
  if (g === 'g1') { const P = r.poss.filter(p => !p.skipped), H = r.EV.filter(e => e.e === 'half');
    P.forEach((p, i) => { const end = P[i + 1] ? P[i + 1].t : r.sim, ev = H.filter(e => e.poss === p.team && e.t >= p.t - 1e-6 && e.t < end); if (!ev.length || (ev[0].side === 1 && ev[0].t - p.t < 0.05)) return; const c = ev.find(e => e.side === 1); if (c) o.half.push(p.game - c.game); }); }
  else { const ck = [...new Set(r.handle.filter(h => /^free -> held \(given the ball: check ball/.test(h[1])).map(h => h[0]))]; o.check = S.filter(x => ck.some(t => t <= x.t + 1e-6 && x.t - t <= 1)); for (const x of o.check) x.ck = true; }
  return o;
}
const all = {};
for (const g of ['g1', 'g2']) {
  const seeds = seedsOf(g); if (!seeds.length) continue;
  const G = N.map(n => seeds.map(s => game(n, s, g))); all[g] = G;
  console.log(`\n### ${g === 'g1' ? '5v5 full court' : '2v2 half court'}, ${seeds.length} games a setting (seeds ${seeds.join(', ')})\n`);
  console.log('| | ' + N.join(' | ') + ' |\n|---|' + N.map(() => '---:|').join(''));
  const row = (t, fn) => console.log(`| ${t} | ${G.map(fn).join(' | ')} |`), S = R => R.flatMap(o => o.S), tot = (R, k) => sum(R.map(o => o[k]));
  row('Trips a team, a game', R => f(tot(R, 'poss') / R.length / 2)); row('Points per 100 trips', R => f(mean(R.map(o => o.p100)))); row('Spread between single games', R => '± ' + f(sd(R.map(o => o.p100))));
  if (N.length > 1) { const A = G[0].map(o => o.p100); row(`Points against ${N[0]} (luck range)`, (R, i) => { if (!i) return ''; const B = R.map(o => o.p100), d = mean(B) - mean(A), l = 2 * Math.sqrt(sd(A) ** 2 / A.length + sd(B) ** 2 / B.length); return `${d > 0 ? '+' : ''}${f(d)} (${f(l)})${Math.abs(d) < l ? " can't tell" : ''}`; }); }
  row('Steals per 100 trips', R => f(100 * tot(R, 'stl') / tot(R, 'poss'))); row('Turnovers per 100 trips', R => f(100 * tot(R, 'tov') / tot(R, 'poss'))); row('Passes per trip', R => f(tot(R, 'pass') / tot(R, 'poss'), 2));
  row('Shots, made', R => cell(S(R)));
  for (const k of KINDS) row(`${k === 'jumper' ? 'Jump shots' : k === 'dunk' ? 'Dunks' : 'Layups'}: share of shots, made`, R => { const q = S(R).filter(s => s.k === k); return `${q.length} (${pc(q.length, S(R).length)}), ${pc(made(q), q.length)}`; });
  row('Open dunks (nobody within 6 ft), made', R => cell(S(R).filter(s => s.k === 'dunk' && s.near >= OPEN)));
  row('Threes: share of shots, made', R => { const q = S(R).filter(s => s.three); return `${q.length} (${pc(q.length, S(R).length)}), ${pc(made(q), q.length)}`; });
  row('Jump shots, open (6 ft or more), made', R => cell(S(R).filter(s => s.k === 'jumper' && s.near >= OPEN))); row('Jump shots, somebody within 4 ft, made', R => cell(S(R).filter(s => s.k === 'jumper' && s.near < TIGHT)));
  if (g === 'g1') { row('Ball over half way, s: mean / median', R => { const h = R.flatMap(o => o.half); return f(mean(h)) + ' / ' + f(med(h)); }); row('Trips that took over 8 s to cross', R => { const h = R.flatMap(o => o.half), q = h.filter(x => x > 8).length; return `${q} of ${h.length} (${pc(q, h.length)})`; }); }
  else row('Shots within 1 s of the check ball, made', R => { const q = R.flatMap(o => o.check); return `${q.length} (${pc(q.length, S(R).length)}), ${pc(made(q), q.length)}`; });
}
const J = N.map((n, i) => Object.values(all).flatMap(G => G[i]).flatMap(o => o.S).filter(s => s.k === 'jumper'));
console.log('\n### Jump shots against the NBA, 5v5 and 2v2 together (dunks and layups left out)\n\n| Range | NBA | ' + N.join(' | ') + ' |\n|---|---:|' + N.map(() => '---:|').join(''));
for (const [t, w, nba] of CELLS) console.log(`| ${t} | ${nba}% | ${J.map(s => cell(s.filter(w))).join(' | ')} |`);
const gap = S => { let w = 0, d = 0; for (const [, c, nba] of CELLS) { const q = S.filter(c); if (q.length) { w += q.length; d += Math.abs(100 * made(q) / q.length - nba) * q.length; } } return d / w; };
console.log(`| **Gap to the NBA, points** | | ${J.map(s => `**${f(gap(s))}**`).join(' | ')} |`);
console.log(`| the same, without the 2v2 shots within 1 s of the check ball | | ${J.map(s => f(gap(s.filter(x => !x.ck)))).join(' | ')} |`);
for (const g in all) console.log(`| the same, ${g === 'g1' ? '5v5' : '2v2'} alone | | ${all[g].map(R => f(gap(R.flatMap(o => o.S).filter(s => s.k === 'jumper')))).join(' | ')} |`);
if (all.g2) { console.log(`| 2v2 alone, without them | | ${all.g2.map(R => f(gap(R.flatMap(o => o.S).filter(s => s.k === 'jumper' && !s.ck)))).join(' | ')} |`);
  console.log('\nWithout the 2v2 shots within 1 s of the check ball:\n\n| Range | NBA | ' + N.join(' | ') + ' |\n|---|---:|' + N.map(() => '---:|').join('')); for (const [t, w, nba] of CELLS) console.log(`| ${t} | ${nba}% | ${J.map(s => cell(s.filter(x => w(x) && !x.ck))).join(' | ')} |`); }
