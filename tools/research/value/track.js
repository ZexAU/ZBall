// track.js: reads the track files of tools/stall-find.js --track (M106) into rows a learner can use (research L1, groundwork of M108).
// One game in, for every --every-th row of LIVE PLAY WITH A MAN ON THE BALL (phase live, no throw-in, the ball held or dribbled by a man of the
// team whose possession it is):
//   y        the target: the points his team makes in this possession, less the points the other team makes in its next one
//   inputs   INPUTS below: bodies, ball and clocks only. The court is turned so the attack goes to +x and mirrored so the ball is at z >= 0;
//            men are sorted (team-mates and defenders by distance to the rim), so it does not matter which seat is who
//   extras   not inputs of the learned value: the score (a baseline), our own scores (off the game's log, a baseline), the leaks (the judge's test)
// No name of a choice and none of our scores is in INPUTS; the reader never looks at the _act and _drawn columns.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const RIM = 12.42;

const INPUTS = [
  'shotClock', 'gameClock',
  'ballX', 'ballZ', 'ballY', 'dribbling',
  'hRim', 'hX', 'hZ', 'hToRim', 'hAcross', 'hFacing', 'hFeet', 'hBar',
  'hD1', 'hD2', 'hD1ahead', 'hD1closing', 'hD1feet', 'hLane', 'hLaneN',
  ...[1, 2, 3, 4].flatMap(i => ['Rim', 'X', 'Z', 'Ball', 'D1', 'ToRim', 'Lane'].map(k => 'm' + i + k)),
  ...[1, 2, 3, 4, 5].flatMap(i => ['Rim', 'Ball', 'ToRim'].map(k => 'd' + i + k)),
  'attAhead', 'defAhead', 'openNear', 'openFar', 'attBar', 'defBar', 'attBack', 'spread'];
const OURS = ['ourBest', 'ourShoot', 'ourDrive', 'ourAttack', 'ourPass', 'ourHold', 'ourAge'];
const EXTRAS = ['scoreDiff', ...OURS, 'leakAnswer', 'leakEnd', 'leakLeft', 'leakOwn'];
const COLS = [...INPUTS, ...EXTRAS];

// distance of point p to the segment a-b, and how far along it the nearest point is (0..1)
function seg(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; let u = L > 0 ? ((px - ax) * dx + (pz - az) * dz) / L : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
  return [Math.hypot(px - ax - u * dx, pz - az - u * dz), u];
}

// s: { shot, game, b:[x,y,z], dribble, h, A:[men of the attack], D:[men of the defence] }, a man = { x, z, vx, vz, feet, yaw, bar }, already in the court's own
// axes; sx = +1 when the attack goes to +x, -1 when it goes to -x. h = index of the handler in A. Returns INPUTS in order.
function inputs(s, sx) {
  const sz = s.b[2] < 0 ? -1 : 1;
  const T = p => ({ x: p.x * sx, z: p.z * sz, vx: p.vx * sx, vz: p.vz * sz, feet: p.feet, bar: p.bar, fx: Math.sin(p.yaw) * sx, fz: Math.cos(p.yaw) * sz });
  const rd = p => Math.hypot(p.x - RIM, p.z), tr = p => { const r = rd(p) || 1e-6; return (p.vx * (RIM - p.x) - p.vz * p.z) / r; };
  const bx = s.b[0] * sx, bz = s.b[2] * sz, A = s.A.map(T), D = s.D.map(T), H = A[s.h], o = [];
  const hr = rd(H), ux = (RIM - H.x) / (hr || 1e-6), uz = -H.z / (hr || 1e-6);
  o.push(s.shot, s.game, bx, bz, s.b[1], s.dribble ? 1 : 0);
  o.push(hr, H.x, H.z, tr(H), Math.abs(H.vx * uz - H.vz * ux), H.fx * ux + H.fz * uz, H.feet, H.bar);
  const hd = D.map(q => ({ q, d: Math.hypot(q.x - H.x, q.z - H.z) })).sort((a, b) => a.d - b.d), q1 = hd[0].q, d1 = hd[0].d || 1e-6;
  let lane = 9, laneN = 0; for (const q of D) { const [d, u] = seg(q.x, q.z, H.x, H.z, RIM, 0); if (u > 0 && d < lane) lane = d; if (u > 0 && d < 1.5) laneN++; }
  o.push(hd[0].d, hd[1].d, hr - rd(q1), ((q1.vx - H.vx) * (H.x - q1.x) + (q1.vz - H.vz) * (H.z - q1.z)) / d1, q1.feet, lane, laneN);
  const M = A.filter(p => p !== H).map(p => { let n = 99, l = 9; for (const q of D) { n = Math.min(n, Math.hypot(q.x - p.x, q.z - p.z)); const [d, u] = seg(q.x, q.z, H.x, H.z, p.x, p.z); if (u > 0.05) l = Math.min(l, d); }
    return { p, r: rd(p), n, l, b: Math.hypot(p.x - H.x, p.z - H.z) }; }).sort((a, b) => a.r - b.r || a.p.x - b.p.x || a.p.z - b.p.z);
  for (const m of M) o.push(m.r, m.p.x, m.p.z, m.b, m.n, tr(m.p), m.l);
  const E = D.map(p => ({ r: rd(p), b: Math.hypot(p.x - H.x, p.z - H.z), v: tr(p) })).sort((a, b) => a.r - b.r || a.b - b.b);
  for (const e of E) o.push(e.r, e.b, e.v);
  let near = 0, far = 0; for (const m of M) { if (m.r < 8) near = Math.max(near, m.n); else if (m.r < 14) far = Math.max(far, m.n); }
  o.push(M.filter(m => m.r < hr).length, E.filter(e => e.r < hr).length, near, far);
  o.push(A.reduce((a, p) => a + p.bar, 0) / A.length, D.reduce((a, p) => a + p.bar, 0) / D.length, Math.max(...A.map(rd)));
  let sp = 0, n = 0; for (let i = 0; i < A.length; i++) for (let j = 0; j < i; j++) { sp += Math.hypot(A[i].x - A[j].x, A[i].z - A[j].z); n++; } o.push(sp / n);
  return o;
}

const readText = f => { const b = fs.readFileSync(f); return (/\.gz$/.test(f) ? zlib.gunzipSync(b) : b).toString('utf8'); };
const END = { 'the made basket': 0, 'a defensive rebound': 1, 'a steal': 2, 'out of bounds': 3 };

// the target of every possession: own points in it, less the other side's in its next one. A possession with no true end (the game was frozen or cut
// off, in it or in the one after it) has none (null) and its rows are left out. The final horn is a true end.
function targets(P, whole, half = null) {   // half: a list to be filled with the first part alone, his own side's points
  return P.map((p, i) => {
    let own = p.pts - p.ptsOther, j = i + 1;
    while (j < P.length && P[j].team === p.team) { own += P[j].pts - P[j].ptsOther; j++; }   // kept by the same team: still his side's go
    if (!whole && j >= P.length - 1) return null;
    if (half) half[i] = own;
    return own - (j < P.length ? P[j].pts - P[j].ptsOther : 0);
  });
}

// our own scores: the handler's CHOICE lines ("12.34s CHOICE home1 ball pass x,z 0.80 top of pass=0.80,shoot=0.50"), by seat, in time
function readOurs(file) {
  const by = {};
  for (const l of readText(file).split('\n')) {
    const m = l.match(/^\s*([\d.]+)s CHOICE\s+(\S+) ball (\S+) \S+ \S+ \S+ of (\S+)/); if (!m || m[3] === 'throwin') continue;
    const o = { t: +m[1], best: -99 }; for (const kv of m[4].split(',')) { const i = kv.lastIndexOf('='), k = kv.slice(0, i), v = +kv.slice(i + 1); if (!(v === v)) continue; o.best = Math.max(o.best, v); if (o[k] == null || v > o[k]) o[k] = v; }
    (by[m[2]] = by[m[2]] || []).push(o);
  }
  return by;
}
const logOf = f => { const g = path.join(path.dirname(path.dirname(f)), 'logs', path.basename(f).replace('.tsv', '.txt')); return [g, g + '.gz', g.replace(/\.gz$/, '')].find(x => fs.existsSync(x)) || null; };

// one game. every: keep one row in so many. withOurs: read the log beside it too.
function readGame(file, { every = 3, withOurs = true } = {}) {
  const L = readText(file).split('\n'); let G = null, gh, ph, rh; const P = [], rows = [];
  for (const l of L) { const k = l.slice(0, 2); if (k === 'R\t') { rows.push(l); continue; } const c = l.split('\t');
    if (c[0] === 'H') { if (c[1] === 'G') gh = c.slice(2); else if (c[1] === 'P') ph = c.slice(2); else rh = c.slice(2); }
    else if (c[0] === 'G') G = Object.fromEntries(gh.map((n, i) => [n, c[i + 1]])); else if (c[0] === 'P') { const o = Object.fromEntries(ph.map((n, i) => [n, c[i + 1]])); for (const n of ['poss', 'pts', 'ptsOther', 't0', 't1']) o[n] = +o[n]; P.push(o); } }
  const ix = Object.fromEntries(rh.map((n, i) => [n, i + 1])), seats = G.seats.split(','), at = seats.map(id => ix[id + '_x']), whole = G.frozen !== '1' && G.over === '1', OWN = [], Y = targets(P, whole, OWN);
  const meta = { seed: +G.seed, explore: +G.explore, commit: G.commit, builds: G.builds, size: +G.size, home: +G.home, away: +G.away, frozen: G.frozen === '1', poss: P.length, rows: rows.length, left: {} };
  const score = []; { let h = 0, a = 0; for (const p of P) { score.push(h - a); const d = p.pts - p.ptsOther; if (p.team === 'home') h += d; else h -= d; } meta.sumOk = h - a === meta.home - meta.away; }
  const lf = withOurs ? logOf(file) : null, ours = lf ? readOurs(lf) : null; meta.ours = !!ours;
  const X = [], y = [], info = [], skip = k => { meta.left[k] = (meta.left[k] || 0) + 1; };
  let hid = null, since = 0, lastT = 0, dead = 0, deadPoss = -1;
  for (let r = 0; r < rows.length; r++) {
    const c = rows[r].split('\t', ix[seats[seats.length - 1] + '_bar'] + 1), t = +c[ix.t], has = c[ix.has], pi = +c[ix.poss] - 1;
    if (has !== hid) { hid = has; since = lastT; } lastT = t;
    if (c[ix.phase] !== 'live') { dead = 1; deadPoss = pi; }   // points may have been made already in this possession (free throws): the rest of it is left out
    if (r % every) continue;
    if (c[ix.phase] !== 'live') { skip('not live'); continue; } if (c[ix.inbound] !== '-') { skip('throw-in'); continue; } if (has === '-') { skip('nobody has it'); continue; }
    const p = P[pi], hs = seats.indexOf(has); if (!p || !has.startsWith(p.team) || c[ix.team] !== p.team) { skip('between two possessions'); continue; }
    if (dead && deadPoss === pi) { skip('after a stop in the same possession'); continue; } if (Y[pi] == null) { skip('no true end'); continue; }
    const man = i => { const a = at[i], bar = c[a + 6]; return { x: +c[a], z: +c[a + 1], vx: +c[a + 2], vz: +c[a + 3], feet: +c[a + 4], yaw: +c[a + 5], bar: bar === '' ? 1 : +bar }; };
    const A = [], D = []; let h = 0, ok = true; for (let i = 0; i < seats.length; i++) { if (c[at[i]] === '') { ok = false; break; } if (seats[i].startsWith(p.team)) { if (i === hs) h = A.length; A.push(man(i)); } else D.push(man(i)); } if (!ok) { skip('a man missing'); continue; }
    const sx = p.team === 'home' ? 1 : -1, v = inputs({ shot: +c[ix.shot], game: +c[ix.game], b: [+c[ix.bx], +c[ix.by], +c[ix.bz]], dribble: c[ix.bstate] === 'dribble', h, A, D }, sx);
    let o = null; if (ours && ours[has]) { const Q = ours[has]; for (let i = Q.length - 1; i >= 0; i--) if (Q[i].t <= t + 0.005) { if (Q[i].t >= since - 0.005) o = Q[i]; break; } }
    const nn = x => x == null ? NaN : x;
    v.push(score[pi] * sx, ...(o ? [o.best, nn(o.shoot), nn(o.drive), nn(o.attack), nn(o.pass), nn(o.hold), t - o.t] : [NaN, NaN, NaN, NaN, NaN, NaN, NaN]));
    v.push(Y[pi], END[p.end] == null ? 4 : END[p.end], p.t1 - t, OWN[pi]);
    for (const q of v) X.push(q); y.push(Y[pi]); info.push(pi + 1, +c[ix.step]);
  }
  return { meta, n: y.length, X: Float32Array.from(X), y: Float32Array.from(y), info: Int32Array.from(info) };
}

// every track file under a folder (a night, or a folder of nights), one per seed and commit: the same game kept twice is one game
function findGames(dir) {
  const out = []; const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/^game-5v5-\d+\.tsv(\.gz)?$/.test(e.name)) out.push(f); } }; walk(dir);
  return out.sort();
}
module.exports = { INPUTS, OURS, EXTRAS, COLS, RIM, inputs, targets, readGame, readOurs, findGames, logOf, readText };
