// mirror.js (M137): the real moments for the mirror, out of recorded games. tools/court/mirror.py runs it; by hand:
//
//   node tools/court/mirror.js <folder> [<folder> ...] --out <dir> [--seeds 1-400] [--games 80] [--jobs 2]
//
// The folders hold a run of tools/stall-hunt.js, as for measure.js: game-5v5-<seed>.tsv(.gz) (the track, best with its 30 rows a second round the moments, --track-fine)
// and game-5v5-<seed>.txt(.gz) (the log, read by measure.js's own reader). --games: no more than so many, spread evenly over the seeds there are.
// Writes <dir>/moments.json, one entry a moment, and <dir>/tracks.bin: for each moment and each of the ten men (home 1 to 5, away 1 to 5) where he really was at the
// start and every tenth of a second after it for STEPS tenths: x, z, feet, whole centimetres (int16).
//
// A moment: k (the kind), seed, t (s), o (what came of it in the game), ot (s until it did), by (the man it began with), side (0 home, 1 away: of the man it began with),
// b (the ball: x, z, vx, vz), v (each man's speed at the start) and, by kind:
//   pass, throwin   (arms: it was thrown out of a shot (M130), from so high) from the moment it leaves his hands. o caught, stolen, loose, out; to (where he aimed it), pace; dist, mid (the nearest opponent in its way), rec (the nearest opponent to the receiver)
//   shot            from the moment he begins it (the jump shot's start, the gather of a layup or dunk). o in, blocked, missed, none (it never left his hands); kind, dist, def (nearest opponent), front;
//                   of a miss: land (m from the ring where it is down to a raised hand), ang, fall (s from the ring until then), peak (m, how high it went after the ring), rel (s until it left his hand), con (how much the best placed hand bothers it as it leaves, by the game's own formula, height.js)
//                   how (M150), of one he never let go: passed, poked, out
//                   peak1: how high it goes after it has left the iron for the last time (what it does between two touches of the ring the court does not have)
//                   land1, fall1 (M138): the same had nobody caught it higher up: a court whose hands can do that too is held against these
//   rebound         from a miss's first touch of ring or board. o own, other, out; who; to (where it is down to a raised hand, or is caught above that), fall
//                   let: s since it left his hand (M150): he may not touch it again for a while (also of a pass that touched the floor)
//                   g: his guard as it left his hand (M150)
//                   off: the ball as it leaves the iron for the last time (M138): s after the first touch, x, y, z, vx, vy, vz; not there when somebody had it as it left
//   loose           (b: also its height and its speed up) from the moment it comes loose: how poked, floored (a pass that touched the floor), blocked. o own, other, out; who
//   dribble         a stretch of one second (or until he ended it himself: long) with the ball bouncing. o kept, lost (poked away), picked (the bounce got away: both hands), out
'use strict';
const fs = require('fs'), path = require('path'), WT = require('worker_threads');
const M = require('./measure.js'), HIGH = require('./height.js'), hyp = Math.hypot, ARMS = 0.62 * 13, STEPS = 35, r2 = x => Math.round(x * 100) / 100;
const { SEATS, full } = M;

function moments(trackTxt, logTxt) {
  const K = full(trackTxt), { R, n } = K; K.kit = JSON.parse(K.G.kits)[0].kit.def; const side = i => i < 5 ? 0 : 1, rimX = i => side(i) ? -M.RIM : M.RIM;
  const row = t => { let a = 0, b = n - 1; while (a < b) { const m = (a + b + 1) >> 1; if (R[m].t <= t + 1e-6) a = m; else b = m - 1; } return a; };
  const mix = (t, f) => { const i = row(t), j = Math.min(n - 1, i + 1), d = R[j].t - R[i].t, u = d > 0 ? Math.max(0, Math.min(1, (t - R[i].t) / d)) : 0, a = f(R[i]), b = f(R[j]); return a.map((x, k) => x + (b[k] - x) * u); };
  const all = t => SEATS.map((_, i) => { const [x, z, vx, vz, feet] = mix(t, r => r.m[i]); return { x, z, vx, vz, feet }; }), ball = t => { const [x, y, z] = mix(t, r => r.b); return { x, y, z }; }, gap = (a, b) => hyp(a.x - b.x, a.z - b.z);
  const { EV, next, settled } = M.events(K, logTxt, { q() {}, bad() {}, row, ball, all, gap }), out = [], tr = [], end = K.t[n - 1], left = {}, no = k => { left[k] = (left[k] || 0) + 1; };
  const opp = (A, i, p) => Math.min(...A.filter((_, j) => side(j) !== side(i)).map(a => gap(a, p)));
  const nearOpp = (A, i) => { let w = -1, d = 1e9; A.forEach((a, j) => { if (side(j) !== side(i) && gap(a, A[i]) < d) { d = gap(a, A[i]); w = j; } }); return w; };
  const put = (k, t, by, o, ot, b, more) => { if (t + 0.5 > end) return no(k + ': the game ended'); const A = all(t), a = new Int16Array(10 * (STEPS + 1) * 3);
    for (let s = 0; s <= STEPS; s++) { const B = all(Math.min(end, t + s / 10)); B.forEach((m, i) => { const q = (i * (STEPS + 1) + s) * 3; a[q] = Math.round(m.x * 100); a[q + 1] = Math.round(m.z * 100); a[q + 2] = Math.round(m.feet * 100); }); }
    tr.push(a); out.push({ k, seed: +K.G.seed, t: r2(t), by, side: side(by), o, ot: ot === null ? null : r2(ot), b: b.map(r2), v: A.map(m => [r2(m.vx), r2(m.vz)]), ...more }); };
  const flying = (t, end) => { const a = ball(t + 0.034), room = end - t - 0.034, d = Math.min(room, a.y < 0.6 ? 0.034 : 0.067), v = HIGH.speedAt(ball, t + 0.034, d); const k = 0.034; return d < 0.02 ? null : [a.x - v[0] * k, a.z - v[2] * k, v[0], v[2], Math.max(0.12, a.y - v[1] * k), v[1]]; };   // the ball as it left, and its speed, both read off just after; null: had at once
  const who = s => s.k === 'held' ? s.who : -1, sideOf = (s, by) => s.k !== 'held' ? 'out' : side(s.who) === side(by) ? 'own' : 'other';
  const guard = (A, i) => { let d = 1e9, w = -1; A.forEach((a, j) => { if (side(j) !== side(i) && gap(a, A[i]) < d) { d = gap(a, A[i]); w = j; } }); const rx = rimX(i) - A[i].x, rz = -A[i].z, ox = A[w].x - A[i].x, oz = A[w].z - A[i].z; return { def: r2(d), front: (rx * ox + rz * oz) / Math.max(1e-6, hyp(rx, rz) * hyp(ox, oz)) >= 0.5 ? 1 : 0 }; };
  const looseAt = (how, i, t, by, gone) => { const s = settled(i); if (!s || s.k === 'free') return no('loose: nobody had it before the next thing'); if (s.t <= t) return no('loose: had at once'); const b = flying(t, s.t); if (!b) return no('loose: had at once'); put('loose', t, by, sideOf(s, by), s.t - t, b, { how, who: who(s), speed: r2(hyp(b[2], b[3])), ...(gone === undefined ? {} : { let: r2(gone) }) }); };

  const touch = EV.filter(e => e.k === 'touch').map(e => e.t);
  EV.forEach((e, i) => {
    if (e.k === 'free' && /pass$/.test(e.why)) {   // as measure.js reads a pass
      if (e.by < 0 || !e.aim || e.aim.to < 0) return no('pass: no receiver named'); const to0 = SEATS.indexOf(K.seats[e.aim.to]), A = all(e.t), from = A[e.by], Q = A[to0], to = M.aimed(e, from, Q, ball), d = gap(from, to) || 1e-6, s = settled(i);
      if (!s) return no('pass: the game ended'); if (!e.meet || !(e.meet.T > 0.02)) return no('pass: caught in the step it left');
      let mid = 8; A.forEach((a, j) => { if (side(j) === side(e.by)) return; const u = ((a.x - from.x) * (to.x - from.x) + (a.z - from.z) * (to.z - from.z)) / d; if (u >= 0.35 && u <= d - 1) mid = Math.min(mid, hyp(a.x - from.x - (to.x - from.x) * u / d, a.z - from.z - (to.z - from.z) * u / d)); });
      const fl = next(i, f => f.k === 'floor'), floor = fl && fl.t <= s.t && e.why === 'chest pass' ? fl : null, air = s.k === 'held' && (e.why === 'chest pass' ? !floor : /caught|took|steal/.test(s.why)), o = s.k !== 'held' ? 'out' : !air ? 'loose' : side(s.who) === side(e.by) ? 'caught' : 'stolen', at = o === 'loose' ? (floor ? floor.t : s.t) : s.t;
      put(e.aim.thr ? 'throwin' : 'pass', e.t, e.by, o, at - e.t, [from.x, from.z, 0, 0], { to: [r2(to.x), r2(to.z)], pace: r2(e.meet.d / e.meet.T), dist: r2(d), mid: r2(mid), rec: r2(opp(A, e.by, Q)), who: who(s), kind: e.why, ...(e.v && Math.abs(e.v - ARMS) < 0.3 ? { arms: e.y } : {}), ...(floor ? { floor: 1 } : {}) });
      if (o === 'loose' && !e.aim.thr) looseAt('floored', i, at, e.by, at - e.t); return; }
    if (e.k === 'free' && e.why.startsWith('knocked loose')) { if (e.by >= 0) looseAt('poked', i, e.t, e.by); return; }
    if (e.k === 'gather' || e.k === 'start') {   // a shot, from where he begins it
      if (e.by < 0) return; const A = all(e.t), g = guard(A, e.by), rim = { x: rimX(e.by), z: 0 }; if (A[e.by].x * Math.sign(rim.x) > M.BOARD) return no('shot from behind the board');
      const f = next(i, x => x.k === 'free' || x.k === 'gather' || x.k === 'start' || x.k === 'dead' || x.k === 'out'), shot = f && f.k === 'free' && f.why === 'shot', more = { kind: e.k === 'start' ? 'jump' : e.kind, dist: r2(gap(A[e.by], rim)), ...g };
      if (!shot) { if (e.k === 'start' && !(f && f.t - e.t < 1.5)) return no('jump shot: begun and never let go, nothing after it'); more.how = !f || f.k !== 'free' ? 'out' : / pass$/.test(f.why) ? 'passed' : f.why.startsWith('knocked loose') ? 'poked' : 'out'; return put('shot', e.t, e.by, 'none', f ? f.t - e.t : null, [A[e.by].x, A[e.by].z, 0, 0], more); }
      if (f.finish && more.kind === 'jump') more.kind = f.finish.kind; const fi = EV.indexOf(f), r = next(fi, x => x.k === 'result' || (x.k === 'free' && x.why === 'shot')); if (!r || r.k !== 'result') return no('shot: no result in the log');
      const off = next(fi, x => (x.k === 'touch' && x.t >= f.t) || x === r), tr0 = r.r === 0 ? r.t : off && off.k === 'touch' ? off.t : null, o = ['in', 'blocked', 'missed'][r.r], p = all(f.t)[e.by]; more.rel = r2(f.t - e.t); more.con = r2(HIGH.bother(HIGH.handOf(K.kit), all, ball, e.by, e.t, f.t, more.kind, rim));
      const s = r.r === 0 ? null : settled(fi); let reb = null;
      if (o === 'missed' && s && s.k !== 'free') {   // as measure.js reads a miss: t0 off the ring (an airball: past it), t1 down to a raised hand
        let t0 = tr0 !== null && tr0 <= s.t ? tr0 : null; if (t0 === null) { t0 = f.t; for (let t = f.t; t < s.t; t += 0.05) if (gap(ball(t), rim) < 0.6) { t0 = t; break; } }
        let t1 = s.t, peak = 0; for (let t = Math.max(t0, f.t + 0.1); t < s.t; t += 0.0334) { const y = ball(t).y; peak = Math.max(peak, y); if (y < M.HAND && ball(t + 0.05).y <= y) { t1 = t; break; } }
        const b = ball(t1), w = gap(b, rim); let a = Math.abs(Math.atan2(b.z, b.x - rim.x) - Math.atan2(p.z, p.x - rim.x)) * 180 / Math.PI; if (a > 180) a = 360 - a; Object.assign(more, { land: r2(w), ang: Math.round(a), fall: r2(t1 - t0), peak: r2(Math.max(peak, ball(t0).y)) }); const I = HIGH.leaves(touch, f.t, s.t, ball, gap, rim); if (I) { const c = HIGH.down(I.q.y, I.v[1]); Object.assign(more, { land1: r2(hyp(I.q.x + I.v[0] * c - rim.x, I.q.z + I.v[2] * c)), fall1: r2(I.t1 - I.t0 + c), peak1: r2(I.q.y + Math.max(0, I.v[1]) ** 2 / 19.62) }); } reb = { t0, t1, b, s }; }
      put('shot', e.t, e.by, o, (tr0 === null || r.r === 1 ? r.t : tr0) - e.t, [A[e.by].x, A[e.by].z, 0, 0], more);
      if (reb && reb.s.t > reb.t0) { const I = HIGH.leaves(touch, f.t, reb.s.t, ball, gap, rim); put('rebound', reb.t0, e.by, sideOf(reb.s, e.by), reb.s.t - reb.t0, [rim.x, 0, 0, 0], { who: who(reb.s), to: [r2(reb.b.x), r2(reb.b.z)], fall: r2(reb.t1 - reb.t0), dist: r2(gap(p, rim)), let: r2(reb.t0 - f.t), g: nearOpp(all(f.t), e.by), ...(I ? { off: [I.t1 - reb.t0, I.q.x, I.q.y, I.q.z, ...I.v].map(x => Math.round(x * 1000) / 1000) } : {}) }); }
      if (r.r === 1) looseAt('blocked', fi, f.t + 0.2, e.by); }
  });
  // the dribble: stretches of a second, or until he ended it himself (a pass, a shot, both hands on it because he wanted to)
  for (let i = 0; i < EV.length; i++) { const e = EV[i]; if (e.k !== 'dribble') continue; const f = next(i, x => x.k === 'free' || x.k === 'held' || x.k === 'gather' || x.k === 'out' || x.k === 'dead' || x.k === 'dribble'); if (!f) continue; const by = K.has[Math.min(n - 1, row(e.t) + 1)]; if (by < 0) continue;
    const how = f.k === 'free' && f.why.startsWith('knocked loose') ? 'lost' : f.k === 'held' && f.why.startsWith('forced pick-up') ? 'picked' : f.k === 'out' || (f.k === 'free' && /out of bounds/.test(f.why)) ? 'out' : 'kept';
    for (let t = e.t; t < f.t - 0.05; t += 1) { const long = Math.min(1, f.t - t), last = f.t - t <= 1; if (long < 0.15) break; const A = all(t), r = R[row(t)]; if (r.inb !== '-' || r.phase !== 'live') continue; const g = guard(A, by);
      put('dribble', t, by, last ? how : 'kept', long, [A[by].x, A[by].z, 0, 0], { long: r2(long), def: g.def, front: g.front, speed: r2(hyp(A[by].vx, A[by].vz)) }); } }
  return { seed: +K.G.seed, commit: K.G.commit, fine: K.fine, kits: JSON.parse(K.G.kits), out, tr, left };
}

async function main() {
  const av = process.argv.slice(2), VAL = ['--seeds', '--jobs', '--out', '--games'], arg = (k, d) => { const i = av.indexOf(k); return i >= 0 ? av[i + 1] : d; }, dirs = av.filter((a, i) => !a.startsWith('--') && !VAL.includes(av[i - 1])), OUT = arg('--out', null);
  if (!dirs.length || !OUT) { console.error('usage: node tools/court/mirror.js <folder> [...] --out <dir> [--seeds 1-400] [--games 80] [--jobs 2]'); process.exit(2); }
  const [lo, hi] = arg('--seeds', '1-999999').split('-').map(Number), want = +arg('--games', 1e9); let F = M.files(dirs, lo, hi); if (!F.length) { console.error('no 5v5 game there with both its track and its log'); process.exit(2); }
  if (F.length > want) F = Array.from({ length: want }, (_, i) => F[Math.floor(i * F.length / want)]);
  const G = new Array(F.length); let at = 0;
  await Promise.all(Array.from({ length: Math.min(+arg('--jobs', 2), F.length) }, () => new Promise((ok, no) => { const w = new WT.Worker(__filename, { workerData: 'mirror' }), go = () => { if (at >= F.length) { w.terminate(); ok(); return; } const i = at++; w.postMessage([i, F[i][1], F[i][2]]); }; w.on('message', ([i, g]) => { G[i] = g; go(); }); w.on('error', no); go(); })));
  fs.mkdirSync(OUT, { recursive: true }); const left = {}, kinds = {}; for (const g of G) { for (const k in g.left) left[k] = (left[k] || 0) + g.left[k]; for (const m of g.out) kinds[m.k] = (kinds[m.k] || 0) + 1; }
  const K = G[0].kits[0], o = K.kit.off, reach = +(0.5 * o.plHeight + 0.79 * o.plWingspan).toFixed(2);   // standing reach as src/player.js plReachScale has it
  const fd = fs.openSync(path.join(OUT, 'tracks.bin'), 'w'); for (const g of G) for (const a of g.tr) fs.writeSync(fd, Buffer.from(a.buffer, a.byteOffset, a.byteLength)); fs.closeSync(fd);
  fs.writeFileSync(path.join(OUT, 'moments.json'), JSON.stringify({ games: G.length, commits: [...new Set(G.map(g => g.commit))], fine: Math.min(...G.map(g => g.fine)), steps: STEPS, reach, left, moments: G.flatMap(g => g.out) }));
  console.log(`${G.length} games, ${G.reduce((a, g) => a + g.out.length, 0)} moments: ${JSON.stringify(kinds)}\nleft out: ${JSON.stringify(left)}`);
}
if (WT.workerData === 'mirror') WT.parentPort.on('message', ([i, t, l]) => WT.parentPort.postMessage([i, moments(M.readZ(t), M.readZ(l))]));
else if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
