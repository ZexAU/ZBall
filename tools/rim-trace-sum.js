// rim-trace-sum.js: sorts the dunks in tools/rim-trace.js's files. node tools/rim-trace-sum.js FILE.json ... [--list] [--json OUT]
//
// THE RUN: from the dunker's take-off back through the time he was coming at the rim (over 1 m/s toward it, gaps to 0.25 s allowed). Its start is when anybody could first
// have seen it; for a man who was passed the ball on the way, not before the pass left (until then he was his own guard's).
// COULD HE: his real body (his own first push, top speed and braking, as src/movereal.js moves it, from where he really was and how he was really moving) gets it standing on the
// line the dunker really ran, 0.15 s before he comes by, leaving at that moment. LAST CHANCE: the last moment that was still true, along what he really did.
//   none     nobody could, from the moment he sees it (his own lag)            -> could not get there
//   late     somebody could at the start, nobody after his lag and his next look (odThink)       -> saw it late
//   chose    somebody still could then: what he did instead is his choice at his last chance
'use strict';
const fs = require('fs'), a = process.argv.slice(2), jo = a.includes('--json') ? a[a.indexOf('--json') + 1] : null, files = a.filter(f => f.endsWith('.json') && f !== jo), list = a.includes('--list');
const OPEN = 1.829, PR = 0.3, THINK = 0.2, EARLY = 0.15, hyp = Math.hypot;
// s for this body to stand at (px, pz), from (x, z, vx, vz)
function arrive(B, x, z, vx, vz, px, pz, most) {
  const dt = 0.025;
  for (let t = 0; t <= most; t += dt) {
    const dx = px - x, dz = pz - z, d = hyp(dx, dz); if (d < 2 * PR) return t;
    const sp0 = Math.min(B.top, Math.sqrt(2 * B.D * d)), tx = dx / d * sp0, tz = dz / d * sp0, sp = hyp(vx, vz), ex = tx - vx, ez = tz - vz, el = hyp(ex, ez) || 1e-9, mv = sp > 0.3, ux = mv ? vx / sp : ex / el, uz = mv ? vz / sp : ez / el, up = B.a0 * Math.max(0, 1 - sp / B.top);
    let par = ex * ux + ez * uz; const qx = ex - par * ux, qz = ez - par * uz, ql = hyp(qx, qz); par = par >= 0 ? Math.min(par, up * dt) : Math.max(par, -B.D * dt);
    const side = (mv ? 9 : up) * dt, k = ql > side ? side / ql : 1; vx += ux * par + qx * k; vz += uz * par + qz * k; x += vx * dt; z += vz * dt;
  } return Infinity;
}
const ROWS = [], RUNS = [];
let games = 0, shots = 0, dunks = 0, trips = 0;
for (const f of files) {
  const o = JSON.parse(fs.readFileSync(f)); games++; const body = Object.fromEntries(o.body.map(b => [b.id, b])); for (const q of o.RUNS || []) { const s = o.shots.find(s => !s.ft && s.team === q.team && s.t >= q.t && s.t <= q.t + 3); q.shot = s ? s.kind : null; q.pts = s && s.made && !s.noBasket ? (s.three ? 3 : 2) : 0; q.rim = !!s && (s.kind === 'dunk' || s.kind === 'layup'); RUNS.push(q); } trips += o.poss.filter(p => !p.skipped).length;
  for (const s of o.shots) {
    if (s.ft || s.fouled || s.noBasket) continue; shots++; if (s.kind !== 'dunk') continue; dunks++;
    const C = o.CLIPS[s.clip], H = C.H, F = C.F, me = q => q.p.find(p => p[0] === s.player), rim = p => hyp(p[1] - H.x, p[2] - H.z), team = body[s.player].team;
    let up = F.length - 1; while (up > 0 && me(F[up])[5] > 0.02) up--;                       // last look with his feet down
    const clo = i => { const p = me(F[i]), d = rim(p) || 1; return ((H.x - p[1]) * p[3] + (H.z - p[2]) * p[4]) / d; };
    let i0 = up, gap = 0; for (let i = up; i >= 0; i--) { if (clo(i) > 1) { i0 = i; gap = 0; } else if (++gap > 5) break; }
    let ic = up; while (ic > 0 && F[ic - 1].on === s.player) ic--;                             // when he got the ball
    let ip = ic; while (ip > 0 && F[ip - 1].on === null && F[ip - 1].st === 'free') ip--;      // when it left the hand before
    const from = ic > 0 && F[ip - 1] && F[ip - 1].on ? F[ip - 1].on : null, passed = from && body[from].team === team && F[ip].src !== 'Shot';
    const how = ic === 0 ? 'held it' : passed ? 'pass' : F[ip].src === 'Shot' ? 'rebound' : 'steal or loose ball';
    const start = Math.max(i0, ic > i0 ? ip : i0), t0 = F[start].t, D = o.body.filter(b => b.team !== team), age = s.poss0 ? s.t - s.poss0.t : 99;
    const ballD = i => hyp(F[i].b[0] - H.x, F[i].b[2] - H.z), goal = i => F[i].p.filter(p => body[p[0]].team !== team && rim(p) < ballD(i)).length;
    const men = D.map(B => {
      const at = i => F[i].p.find(p => p[0] === B.id), can = i => { const p = at(i); if (p[5] > 0.05) return false; for (let j = up; j > i; j -= 2) { const q = me(F[j]); if (hyp(p[1] - q[1], p[2] - q[2]) > B.top * (F[j].t - F[i].t) + 1) continue; if (arrive(B, p[1], p[2], p[3], p[4], q[1], q[2], F[j].t - F[i].t) <= F[j].t - F[i].t - EARLY) return true; } return false; };
      const C1 = []; for (let i = start; i < up; i++) C1.push(can(i)); const see = Math.round((B.lag) * 20), look = Math.round((B.lag + THINK) * 20); let last = -1; C1.forEach((c, k) => { if (c) last = k; });
      const own = at(up)[8] === s.player, onBall = F[Math.max(start, ic)].p.find(p => p[0] === B.id)[9] === 2;
      return { id: B.id, start: !!C1[0], see: C1.slice(see).some(Boolean), look: C1.slice(look).some(Boolean), last, at: last >= 0 ? at(start + last) : null, t: last >= 0 ? F[start + last].t : null, gathered: last >= 0 && F[start + last].ga, own, onBall, d0: hyp(at(start)[1] - me(F[start])[1], at(start)[2] - me(F[start])[2]), rim0: rim(at(start)), man: at(start)[8] };
    });
    const kind = !men.some(m => m.start || m.see) || !men.some(m => m.see) ? (men.some(m => m.start) ? 'late' : 'none') : men.some(m => m.look) ? 'chose' : 'late';
    const best = men.filter(m => m.look).sort((x, y) => y.last - x.last)[0] || null;
    let think = null; if (best) { think = C.T.filter(t => t.id === best.id && t.t <= best.t + 0.05 && t.t >= t0).pop() || null; }
    ROWS.push({ seed: o.seed, t: +s.t.toFixed(2), who: s.player, made: s.made, near: s.nearDef, open: s.nearDef > OPEN, how, age: +age.toFixed(1), poss: s.poss0 && s.poss0.how, run: +(F[up].t - t0).toFixed(2), len: +rim(me(F[start])).toFixed(1), goal0: goal(start), fast: age < 8, kind, n: men.filter(m => m.look).length, best, think, men });
  }
}
const R = ROWS.filter(r => r.open), pc = (n, d) => d ? n + ' (' + Math.round(100 * n / d) + '%)' : '0', tab = (h, rows) => { console.log('| ' + h.join(' | ') + ' |\n|' + h.map(() => '---').join('|') + '|'); for (const r of rows) console.log('| ' + r.join(' | ') + ' |'); console.log(''); };
const count = (L, f) => { const m = {}; for (const r of L) { const k = f(r); m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((x, y) => y[1] - x[1]); }, med = L => { const s = [...L].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
console.log(`${games} games, ${trips} trips, ${shots} shots, ${dunks} dunks (${Math.round(100 * dunks / shots)}%), nobody within 6 ft: ${R.length} (${R.filter(r => r.made).length} made)\n`);
const S = [['first 8 s', R.filter(r => r.fast)], ['set', R.filter(r => !r.fast)], ['all', R]];
tab(['Open dunks', 'n', 'could not get there', 'saw it late', 'chose something else', 'median run at the rim, s', 'from, m', 'men nearer the rim than the ball as it began'], S.map(([n, L]) => [n, L.length, ...['none', 'late', 'chose'].map(k => pc(L.filter(r => r.kind === k).length, L.length)), med(L.map(r => r.run)), med(L.map(r => r.len)), med(L.map(r => r.goal0))]));
tab(['How he got the ball', ...S.map(s => s[0])], ['held it', 'pass', 'rebound', 'steal or loose ball'].map(h => [h, ...S.map(([, L]) => pc(L.filter(r => r.how === h).length, L.length))]));
const K = R.filter(r => r.kind === 'chose');
console.log('The man who could longest, at his last chance (' + K.length + ' dunks):'); tab(['his job then', 'n'], count(K, r => r.best.at[6]).map(([k, n]) => [k, pc(n, K.length)]));
tab(['who he was', 'n'], count(K, r => r.best.onBall ? 'guarding the ball' : r.best.own ? 'the dunker\'s own man' : 'another man\'s guard').map(([k, n]) => [k, pc(n, K.length)]));
console.log('last chance after the ball was picked up for the finish: ' + pc(K.filter(r => r.best.gathered).length, K.length) + '; median s from the run starting to the last chance: ' + (med(K.map(r => r.best.last)) / 20).toFixed(2) + '; men who could: ' + med(K.map(r => r.n)));
const T = K.filter(r => r.think); if (T.length) { const m = f => med(T.map(f)).toFixed(2); console.log(`what he believed then (${T.length}): the run at the rim with nobody there ${m(r => r.think.fin)} points, still worth ${m(r => r.think.onVal)} past his team-mates, his own man ${m(r => r.think.man[1])} (open ${m(r => r.think.manOpen)}); the best place at the rim scored ${m(r => r.think.s - r.think.rimS)} below the one he took; fin 0 in ${T.filter(r => r.think.fin === 0).length}`); }
const V = K.map(r => r.think && r.think.v).filter(Boolean); if (V.length) tab(['One belief changed, at his last chance', 'median margin of the rim over the place he took, points', 'he would have gone'], Object.keys(V[0]).map(k => [k, med(V.map(v => v[k])).toFixed(2), pc(V.filter(v => v[k] > 0).length, V.length)]));
if (RUNS.length) { console.log('Runs at the rim: the man with the ball crosses 6 m, dribbling, at 2 m/s or more (' + RUNS.length + '). What came of them within 3 s, by the bodies in front of him then:'); tab(['in front', 'runs', 'a dunk or layup', 'made', 'points a run'], [['none', q => q.ahead === 0], ['one', q => q.ahead === 1], ['two or more', q => q.ahead > 1]].map(([n, f]) => { const L = RUNS.filter(f); return [n, L.length, pc(L.filter(q => q.rim).length, L.length), pc(L.filter(q => q.rim && q.pts).length, L.length), (L.reduce((x, q) => x + q.pts, 0) / (L.length || 1)).toFixed(2)]; })); }
if (list) for (const r of R) console.log([r.seed, r.t, r.who, r.how, 'age ' + r.age, 'run ' + r.run + 's from ' + r.len + 'm', 'goal ' + r.goal0, r.kind, r.best ? r.best.id + ' ' + r.best.at[6] + ' at -' + (r.t - r.best.t).toFixed(2) + (r.best.gathered ? ' ga' : '') : '', r.think ? 'fin ' + r.think.fin + ' onVal ' + r.think.onVal + ' man ' + r.think.man[1] + '/' + r.think.manOpen + ' margin ' + (r.think.s - r.think.rimS).toFixed(2) : ''].join(' | '));
if (jo) fs.writeFileSync(jo, JSON.stringify(ROWS));
