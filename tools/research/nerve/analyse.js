// analyse.js: does ZBall's own shooting have a hot hand, or a choke? Reads the shot lines collect.js wrote.
// Usage: node analyse.js [--kind=jumper] [--noblock] shots.jsonl [more.jsonl ...]
//   --kind=K keeps only field goals of that kind (free throws kept); --noblock drops blocked shots (a block comes after the roll)
// Tests (field goals that carry a make chance p, i.e. jumpers and layups; dunks are decided by physics and carry none):
//  1. After a make vs after a miss, by the same player in the same game: the plain difference (biased, as Miller and
//     Sanjurjo show), and the same difference in "made minus p" (what was made beyond what the game said it would).
//  2. The null: redraw every shot as made with its own p (no hot hand by construction), 2000 times, and compute the same
//     plain difference. If the game is streak-free, the real difference sits inside this spread.
//  3. Late and close: make rate and mean p in the last 120 s of game clock with the score within 5, against the rest.
'use strict';
const fs = require('fs');
const args = process.argv.slice(2), opt = args.filter(a => a.startsWith('--')), kind = (opt.find(a => a.startsWith('--kind=')) || '').slice(7), noBlock = opt.includes('--noblock');
const S = args.filter(a => !a.startsWith('--')).flatMap(f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))).filter(s => s.ft || ((!kind || s.kind === kind) && !(noBlock && s.how === 'blocked')));
if (opt.length) console.log('filters: ' + opt.join(' '));
const games = [...new Set(S.map(s => s.seed))];
console.log('games', games.length, 'shots', S.length, 'free throws', S.filter(s => s.ft).length, 'with a make chance', S.filter(s => s.p != null).length);
// running score at each shot (from the makes before it; a make the box did not count is left out)
const byGame = {}; for (const s of S) (byGame[s.seed] = byGame[s.seed] || []).push(s);
for (const g of Object.values(byGame)) { g.sort((a, b) => a.t - b.t); const sc = { home: 0, away: 0 }; for (const s of g) { s.margin = Math.abs(sc.home - sc.away); if (s.made && !s.noBasket) sc[s.team] += s.ft ? 1 : s.three ? 3 : 2; } }
// sequences: each player's chance-carrying field goals in one game, in order
const seqs = {}; for (const s of S) if (!s.ft && s.p != null) (seqs[s.seed + '/' + s.player] = seqs[s.seed + '/' + s.player] || []).push(s);
const L = Object.values(seqs).map(q => q.sort((a, b) => a.t - b.t));
function stat(L, mk) {        // mk(s) is 1 or 0; returns the per-sequence-averaged diff (GVT way) and the pooled diff
  let d = 0, nd = 0, aH = 0, nH = 0, aM = 0, nM = 0;
  for (const q of L) { let h = 0, hn = 0, m = 0, mn = 0; for (let i = 1; i < q.length; i++) { const x = mk(q[i], i); if (mk(q[i - 1], i - 1)) { h += x; hn++; } else { m += x; mn++; } }
    aH += h; nH += hn; aM += m; nM += mn; if (hn && mn) { d += h / hn - m / mn; nd++; } }
  return { avgDiff: d / nd, nd, pooledAfterMake: aH / nH, pooledAfterMiss: aM / nM, nH, nM };
}
const real = stat(L, s => s.made ? 1 : 0);
// residual (made - p) after a make vs after a miss, pooled
let rH = 0, rHn = 0, rM = 0, rMn = 0, pH = 0, pM = 0;
for (const q of L) for (let i = 1; i < q.length; i++) { const r = (q[i].made ? 1 : 0) - q[i].p; if (q[i - 1].made) { rH += r; rHn++; pH += q[i].p; } else { rM += r; rMn++; pM += q[i].p; } }
const pc = v => (100 * v).toFixed(1);
console.log('\n1. Same player, same game, field goals with a chance (' + L.length + ' sequences, ' + (real.nH + real.nM) + ' shots that follow another)');
console.log('   pooled make rate after a make ' + pc(real.pooledAfterMake) + '% (n ' + real.nH + '), after a miss ' + pc(real.pooledAfterMiss) + '% (n ' + real.nM + ')');
console.log('   mean chance p of the next shot: after a make ' + pc(pH / rHn) + '%, after a miss ' + pc(pM / rMn) + '%');
console.log('   made minus p: after a make ' + pc(rH / rHn) + ' points, after a miss ' + pc(rM / rMn) + ' points');
console.log('   per-sequence averaged difference (the GVT way): ' + pc(real.avgDiff) + ' points over ' + real.nd + ' sequences with both');
// null by redrawing each shot from its own p
let s0 = 12345; const rnd = () => { s0 = (s0 + 0x6D2B79F5) >>> 0; let t = s0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = 2000, avg = [], pool = [];
for (let r = 0; r < R; r++) { const z = L.map(q => q.map(s => (rnd() < s.p ? 1 : 0))); const st = stat(z.map(q => q.map((v, i) => ({ v }))), s => s.v); if (st.nd) avg.push(st.avgDiff); pool.push(st.pooledAfterMake - st.pooledAfterMiss); }
const q = (a, f) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(f * (b.length - 1))]; };
const realPool = real.pooledAfterMake - real.pooledAfterMiss;
console.log('\n2. Null (every shot redrawn from its own chance, ' + R + ' times):');
console.log('   per-sequence averaged difference: null mean ' + pc(avg.reduce((a, b) => a + b) / avg.length) + ', middle 95% ' + pc(q(avg, .025)) + ' to ' + pc(q(avg, .975)) + '; real ' + pc(real.avgDiff) + ' (share of null at or above real: ' + (avg.filter(v => v >= real.avgDiff).length / avg.length).toFixed(3) + ')');
console.log('   pooled difference: null mean ' + pc(pool.reduce((a, b) => a + b) / R) + ', middle 95% ' + pc(q(pool, .025)) + ' to ' + pc(q(pool, .975)) + '; real ' + pc(realPool) + ' (share of null at or above real: ' + (pool.filter(v => v >= realPool).length / R).toFixed(3) + ')');
// late and close
const late = s => s.game != null && s.game <= 120 && s.margin <= 5;
for (const [name, f] of [['field goals with a chance', s => !s.ft && s.p != null], ['free throws', s => s.ft]]) {
  const A = S.filter(f), a = A.filter(late), b = A.filter(s => !late(s));
  const mr = X => X.length ? pc(X.filter(s => s.made).length / X.length) + '%' : '-', mp = X => X.filter(s => s.p != null).length ? pc(X.filter(s => s.p != null).reduce((t, s) => t + s.p, 0) / X.filter(s => s.p != null).length) + '%' : '-';
  console.log('\n3. ' + name + ': last 2 min, score within 5: ' + a.length + ' shots, made ' + mr(a) + ', mean chance ' + mp(a) + ' | the rest: ' + b.length + ', made ' + mr(b) + ', mean chance ' + mp(b));
}
