// height.js (M138): what the fast court needs to know of height, read off the recorded games: how a miss leaves the ring, how a ball leaves a hand that knocks it away, how high a shot is let go, and what a hand near it costs.
// tools/court/measure.js calls it, game by game (collect), and once for them all (sum), and writes what it gives as "high" into numbers.json (--only high). Needs the finer rows (--track-fine).
//
// Whole cases, not averages: a miss is one row [m from the ring the shooter was, degrees off the long middle line (as rimAngle), 1 when it was a layup or a dunk, s it was on the iron (from the first touch of ring or board to the last),
// then the ball as it leaves it: x (m past the ring's middle, away from mid-court), y (its height), z (m to the shooter's side), and its speed vx, vy, vz]. Never turned round the ring: the board is on one side of it only; mirrored, so that the shooter is on one side.
'use strict';
const hyp = Math.hypot, r2 = x => Math.round(x * 100) / 100, G0 = 9.81;
// src/tuning.js and src/defender.js (defContestModel, defBlockModel, defArmAt): the game's own formula and its values, for the one build of these games
const CONTEST = { near: [0.5, 2.6], angle: [50, 100], lowHand: 0.55, fade: 0.8, stand: 0.8, late: 0.3, reaction: 0.2, closeout: 0.2, closeFull: 4, armLean: 0.35 };
const ARMS = 0.62 * 13, SCALE = { lane: 2, dist: 8, open: 3 };   // M150: src/tuning.js passArms x passSpeed, how fast a pass out of a shot goes; and the facts by which he picks the man, capped so
const JUMP_D = [0, 3, 4.5, 6, 6.75, 7.5, 8.5, 10, 20];

const handOf = k => { const h = k.defHeight, w = k.defWingspan, stand = 0.5 * h + 0.79 * w; return { h, stand, vert: k.defVertical, rate: 0.4 + 0.6 * Math.max(k.defBlock, k.defPerim) / 99, perim: 0.4 + 0.6 * k.defPerim / 99, palm: 0.06 + 0.06 * k.defBlock / 99, lean: CONTEST.armLean + Math.max(0, w - h - 0.08) }; };
// how much one defender bothers a shot: b the ball as it leaves the hand; from, where the shooter's line to the ring starts (a jump shot: the ball; a layup or dunk, let go at the ring: where he took off); a the defender
function contest(H, b, from, rim, a, reacted) {
  const C = CONTEST, lin = (x, full, none) => Math.max(0, Math.min(1, (none - x) / (none - full))), dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz) || 1e-6, hx = rim.x - from.x, hz = rim.z - from.z, lx = a.x - from.x, lz = a.z - from.z;
  const ang = Math.acos(Math.max(-1, Math.min(1, (lx * hx + lz * hz) / ((hyp(lx, lz) || 1e-6) * (hyp(hx, hz) || 1e-6))))) * 180 / Math.PI, gap = b.y - (a.feet + H.stand), close = Math.max(0, Math.min(1, (a.vx * dx + a.vz * dz) / d / C.closeFull));
  return Math.min(1, lin(Math.max(0, d - H.lean), ...C.near) * lin(ang, ...C.angle) * (gap <= 0 ? 1 : 1 - (1 - C.lowHand) * Math.min(1, gap / C.fade)) * (!reacted ? C.late : a.feet > 0.01 ? 1 : C.stand) * H.rate * (1 + C.closeout * close * H.perim));
}

// a miss let go at t and had at end: t0 its first touch of ring or board, t1 its last before it is on the floor or had (an airball: as it passes the ring), the ball just after that and its speed. false: had as it left the iron, so nobody can say
function leaves(touch, t, end, ball, gap, rim) {
  let floor = end; for (let u = t; u < end; u += 1 / 30) if (ball(u).y < 0.2) { floor = u; break; }
  const T = touch.filter(u => u >= t && u < floor - 1e-6); let t0 = null, t1; if (T.length) { t0 = T[0]; t1 = T[T.length - 1]; } else { for (let u = t; u < floor; u += 0.0334) if (gap(ball(u), rim) < 0.6) { t0 = u; break; } if (t0 === null) return null; t1 = t0; }
  const room = Math.min(end, floor) - t1 - 0.02; if (room < 0.04) return false; return { t0, t1, q: ball(t1 + 0.01), v: speedAt(ball, t1 + 0.01, Math.min(0.1, room)) };
}
const speedAt = (ball, t, d) => { const a = ball(t), b = ball(t + d); return [(b.x - a.x) / d, (b.y - a.y) / d + G0 * d / 2, (b.z - a.z) / d]; };   // the ball's speed at t, gravity taken back out
const down = (y, vy) => { const d = vy * vy + 2 * G0 * (y - 2.6); return (y <= 2.6 && vy <= 0) || d < 0 ? 0 : (vy + Math.sqrt(d)) / G0; };   // s until it is down to a raised hand
// the most any of the other side bothers a shot of `by` let go at t, begun at `began`
function bother(H, all, ball, by, began, t, kind, rim) {
  const A = all(t), b = ball(t); let from = b; if (kind !== 'jump') { from = A[by]; for (let u = began ?? t; u < t; u += 1 / 60) { const p = all(u)[by]; if (p.feet > 0.02) { from = p; break; } } }
  return Math.max(...A.map((a, j) => (j < 5) === (by < 5) ? 0 : contest(H, b, from, rim, a, began !== undefined && t - began >= CONTEST.reaction)));
}
function collect({ K, EV, next, settled, all, ball, gap, logTxt, RIM }) {
  const out = { miss: [], poke: [], block: [], shots: {}, odds: { jump: [], layup: [], dunk: [] }, leap: [], contest: [], turn: { jump: [], layup: [], dunk: [] }, pick: [], fly: { jump: [], layup: [], dunk: [] } }, kit = JSON.parse(K.G.kits)[0].kit, H = handOf(kit.def), side = i => i < 5 ? 0 : 1, rimX = i => side(i) ? -RIM : RIM;
  const touch = [], said = []; let m; for (const l of logTxt.split('\n')) { if ((m = /^ *([\d.]+)s (?:RIM|BOARD) /.exec(l))) touch.push(+m[1]); else if ((m = /^ *([\d.]+)s DEFEND Contest ([\d.]+):/.exec(l))) said.push([+m[1], +m[2]]); else if ((m = /^ *[\d.]+s PLAYER .* jumps: ([\d.]+) m\/s up/.exec(l))) out.leap.push(+m[1]); }
  const speed = (t, d) => speedAt(ball, t, d);
  const angle = (x, z, ux, uz) => Math.atan2(ux * z - uz * x, ux * x + uz * z) * 180 / Math.PI;                                              // of (x, z) off the direction (ux, uz)
  EV.forEach((e, i) => {
    if (e.k === 'free' && e.why.startsWith('knocked loose') && e.by >= 0) {   // poked: the way it goes, off the line from the nearest opponent to the man who had it
      const s = settled(i); if (!s || s.t < e.t + 0.1) return; const A = all(e.t), a = A[e.by]; let o = null; A.forEach((x, j) => { if (side(j) !== side(e.by) && (!o || gap(x, a) < gap(o, a))) o = x; }); const v = speed(e.t + 0.02, 0.05), b = ball(e.t + 0.02);
      out.poke.push([Math.round(angle(v[0], v[2], a.x - o.x, a.z - o.z)), r2(hyp(v[0], v[2])), r2(b.y), r2(v[1])]); return; }
    if (e.k === 'gather' || e.k === 'start') { const f = next(i, x => x.k === 'free' || x.k === 'gather' || x.k === 'start' || x.k === 'dead' || x.k === 'out'); if (e.by < 0 || !f || f.k !== 'free') return;
      if (/ pass$/.test(f.why) && f.y && f.aim && f.aim.to >= 0) {   // M150, a pass out of a shot: when, from how high, and which of the four he picked
        out.turn[e.k === 'start' ? 'jump' : e.kind].push([r2(f.t - e.t), f.y]); const B = all(f.t), p = B[e.by], R = mates(B, e.by, rimX(e.by)), w = R.findIndex(q => q.j === f.aim.to); if (w >= 0) out.pick.push([R.map(q => q.x), w]); return; }
      if (f.why !== 'shot') return; f.began = e.t; f.behind = all(e.t)[e.by].x * Math.sign(rimX(e.by)) > 12.8; f.kind = e.k === 'start' ? (f.finish ? f.finish.kind : 'jump') : e.kind;
      let up = null; for (let t = e.t; t < f.t; t += 1 / 60) if (all(t)[e.by].feet > 0.02) { up = t; break; } const S = out.shots[f.kind] = out.shots[f.kind] || { rise: [], feet: [], y: [], peak: [] }; if (up === null) return; let peak = 0; for (let t = up; t < up + 0.9; t += 1 / 30) { const q = all(t)[e.by].feet; if (q <= 0.001 && t > up + 0.1) break; peak = Math.max(peak, q); }
      S.rise.push(r2(f.t - up)); S.feet.push(r2(all(f.t)[e.by].feet)); S.y.push(r2(ball(f.t).y)); S.peak.push(r2(peak)); return; }
    if (e.k !== 'free' || e.why !== 'shot' || e.by < 0) return;
    const A = all(e.t), p = A[e.by], rim = { x: rimX(e.by), z: 0 }, sg = Math.sign(rim.x), d = gap(p, rim), r = next(i, x => x.k === 'result' || (x.k === 'free' && x.why === 'shot')), kind = e.kind || (e.finish ? e.finish.kind : 'jump'); if (!r || r.k !== 'result' || (e.behind ?? p.x * sg > 12.8)) return;   // M150: begun from behind the board; one let go past the ring, begun in front of it, is a layup like any other
    const c = bother(H, all, ball, e.by, e.began, e.t, kind, rim), L = said.find(x => Math.abs(x[0] - e.t) < 0.012); if (L) out.contest.push([r2(c), L[1]]);
    out.odds[kind].push([r2(d), r2(c), r.r]);
    const hit = next(i, x => (x.k === 'touch' && x.t >= e.t) || x === r); if (r.r === 0 || (r.r === 2 && hit.k === 'touch')) out.fly[kind].push([r2(d), r2(hit.t - e.t)]);
    const s = settled(i); if (!s || s.k === 'free') return;
    if (r.r === 1) { if (s.t < r.t + 0.1) return; const v = speed(r.t + 0.02, 0.05), q = ball(r.t + 0.02); out.block.push([Math.round(angle(v[0], v[2], rim.x - p.x, -p.z)), r2(hyp(v[0], v[2])), r2(q.y), r2(v[1])]); return; }
    if (r.r !== 2) return;
    const I = leaves(touch, e.t, s.t, ball, gap, rim); if (I === null) return; if (!I) { out.left = (out.left || 0) + 1; return; } const { t0, t1, q, v } = I, w = p.z < 0 ? -1 : 1, x = (p.x - rim.x) * sg;
    out.miss.push([r2(d), Math.round(Math.atan2(Math.abs(p.z), -x) * 180 / Math.PI), kind === 'jump' ? 0 : 1, r2(t1 - t0), r2((q.x - rim.x) * sg), r2(q.y), r2(q.z * w), r2(v[0] * sg), r2(v[1]), r2(v[2] * w)]); });
  return out;
}

// the four he can pass to, as he sees them: how clear the way is (m from it to the nearest of the other side), how far, how open, how far from the ring
function mates(A, i, rx) { const p = A[i], gap = (a, b) => hyp(a.x - b.x, a.z - b.z), o = A.filter((_, j) => (j < 5) !== (i < 5)), C = SCALE;
  return A.map((a, j) => ({ a, j })).filter(q => q.j !== i && (q.j < 5) === (i < 5)).map(({ a, j }) => { const d = Math.max(1e-6, gap(a, p)), lane = Math.min(...o.map(b => { const u = Math.max(0, Math.min(1, ((b.x - p.x) * (a.x - p.x) + (b.z - p.z) * (a.z - p.z)) / d / d)); return hyp(b.x - p.x - (a.x - p.x) * u, b.z - p.z - (a.z - p.z) * u); }));
    return { j, x: [Math.min(lane, C.lane), Math.min(d, C.dist), Math.min(...o.map(b => gap(a, b)), C.open), hyp(a.x - rx, a.z)] }; }); }
// how much each of those counts for him: the odds of a man go as e to the sum of them (fitted to whom they really picked)
function picks(rows) { const n = 4, w = new Array(n).fill(0); for (let it = 0; it < 3000; it++) { const g = w.map(x => -x * 1e-3); for (const [X, k] of rows) { const u = X.map(x => x.reduce((a, b, i) => a + b * w[i], 0)), m = Math.max(...u), e = u.map(x => Math.exp(x - m)), s = e.reduce((a, b) => a + b, 0); for (let i = 0; i < n; i++) { g[i] += X[k][i]; X.forEach((x, j) => { g[i] -= x[i] * e[j] / s; }); } } for (let i = 0; i < n; i++) w[i] += 0.15 * g[i] / Math.max(1, rows.length); }
  const hit = rows.filter(([X, k]) => { const u = X.map(x => x.reduce((a, b, i) => a + b * w[i], 0)); return u[k] >= Math.max(...u) - 1e-9; }).length; return { lane: r2(w[0]), dist: r2(w[1]), open: r2(w[2]), rim: r2(w[3]), caps: SCALE, n: rows.length, 'names the man he picked': r2(hit / Math.max(1, rows.length)) }; }
const mid = (a, q = 0.5) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(q * (s.length - 1))] : null; };
const even = (a, most) => a.length <= most ? a : Array.from({ length: most }, (_, i) => a[Math.floor(i * a.length / most)]);   // no more than so many, spread over all the games
function odds(rows, edges, of, outs, want) {   // a table over `edges`, cells joined to a neighbour until each has `want` cases (or 1 is left)
  const bin = v => { let i = 0; while (i < edges.length - 2 && v >= edges[i + 1]) i++; return i; }, n = edges.length - 1, N = Array.from({ length: n }, () => outs.map(() => 0)); for (const r of rows) N[bin(of(r))][outs.indexOf(r[2])] += outs.includes(r[2]) ? 1 : 0;
  const g = N.map((x, i) => ({ c: [i], x: x.slice() })), sum = x => x.reduce((a, b) => a + b, 0); for (;;) { const k = g.findIndex(q => sum(q.x) < want); if (k < 0 || g.length === 1) break; const to = k === 0 ? 1 : k === g.length - 1 ? k - 1 : sum(g[k - 1].x) < sum(g[k + 1].x) ? k - 1 : k + 1, a = Math.min(k, to); g[a] = { c: [...g[a].c, ...g[a + 1].c], x: g[a].x.map((v, o) => v + g[a + 1].x[o]) }; g.splice(a + 1, 1); }
  const p = Array(n); for (const q of g) for (const c of q.c) p[c] = q.x.map(v => v / Math.max(1, sum(q.x))); return { p, n: N.map(sum) };
}
// how long a shot is on its way, by how far: the game's arc leaves little to chance (9 in 10 jump shots within 0.04 s of the middle one for their distance)
function arc(rows, E) { const at = [], s = []; for (let i = 0; i + 1 < E.length; i++) { const q = rows.filter(r => r[0] >= E[i] && r[0] < E[i + 1]).map(r => r[1]); if (q.length >= 4) { at.push((E[i] + E[i + 1]) / 2); s.push(mid(q)); } } return at.length ? { at, s } : { at: [0], s: [0] }; }
// in or missed, of the shots nobody blocked, by how far and how much the best placed hand bothers them: one line in the log of the odds for the contest (the game's own form: contestLogitMax, contestGreenLogit), one height a distance
function shape(rows, E = JUMP_D) {
  const X = rows.filter(r => r[2] !== 1), D = E.slice(0, -1).map((_, i) => X.filter(r => r[0] >= E[i] && r[0] < E[i + 1])); let k = -3; const a = D.map(() => 0), f = x => 1 / (1 + Math.exp(-x));
  for (let it = 0; it < 60; it++) { D.forEach((R, i) => { for (let j = 0; j < 8; j++) { let g = -a[i] * 0.1, h = 0.1; for (const r of R) { const p = f(a[i] + k * r[1]); g += (r[2] === 0) - p; h += p * (1 - p); } a[i] += g / h; } }); let g = 0, h = 1e-6; D.forEach((R, i) => { for (const r of R) { const p = f(a[i] + k * r[1]); g += ((r[2] === 0) - p) * r[1]; h += p * (1 - p) * r[1] * r[1]; } }); k += g / h; }
  return { edges: E, open: a.map(r2), hand: r2(k), n: D.map(x => x.length) };
}
// hands, from the game's code: near, how far from his middle a pass is taken (src/tuning.js mateCatch 0.65, src/help.js HELP.grab 0.55); free, a ball that is nobody's (defSecureReach 0.75; the man on the ball pickupRange 0.5 + his 0.3: the game has a number a role, the court one for all. Of 0.6 to 0.75
// two (M150): the man on the ball and his guard get their hands up for a ball over their heads standing too, at once (src/reach.js stepReach: you, def), the others only in the air.
// near and free picked the man who really had it most often, with the real ball and the real men: 99.7% of 5,149 passes, 85% of 473 rebounds, 91% of 345 loose balls); high: HELP.grabHigh; raised, up, hold: reachLow, reachHandTime, reachSecureSpeed; grace: defPassGrace; again, after a throw or a shot: pickupCooldown; lost, after a poke: 1.5 of it (knockLoose); poker: defSecureDelay
function sum(G, kit) {
  const A = G.filter(x => x), cat = f => A.flatMap(f), H = handOf(kit.def), shots = {}; for (const k of ['jump', 'layup', 'dunk']) { const S = A.map(x => x.shots[k]).filter(x => x), q = f => mid(S.flatMap(s => s[f])); shots[k] = { rise: q('rise'), y: q('y'), up: r2(Math.sqrt(2 * G0 * (q('peak') || 0.5))), n: S.reduce((a, s) => a + s.rise.length, 0) }; }
  const lay = cat(x => x.odds.layup).filter(r => r[2] !== 1), dk = cat(x => x.odds.dunk), E = [0, 0.3, 0.5, 0.6, 0.65, 0.7, 1], con = cat(x => x.contest);
  return { of: 'M138, by tools/court/height.js, which says what each is', man: { height: kit.def.defHeight, reach: r2(H.stand), vertical: kit.def.defVertical }, hands: { near: 0.65, free: 0.75, high: 2.3, raised: 1.56, up: 0.1, hold: 14, grace: 0.25, again: 0.6, lost: 0.9, poker: 0.25, two: 1 }, turn: { speed: ARMS, jump: even(cat(x => x.turn.jump), 500), layup: even(cat(x => x.turn.layup), 500), dunk: even(cat(x => x.turn.dunk), 500), pick: picks(even(cat(x => x.pick), 3000)) }, contest: { ...CONTEST, rate: +H.rate.toFixed(3), perim: +H.perim.toFixed(3), palm: +H.palm.toFixed(3), lean: r2(H.lean) },
    shots, fly: { jump: arc(cat(x => x.fly.jump), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16]), layup: arc(cat(x => x.fly.layup), [0, 0.5, 1, 1.5, 2, 3]), dunk: arc(cat(x => x.fly.dunk), [0, 4]) }, jumpIn: shape(cat(x => x.odds.jump)), layupIn: shape(lay, [0, 20]), dunk: { edges: E, ...odds(dk, E, r => r[1], [0, 1, 2], 40) }, 'contest, against the log': { n: con.length, 'middle difference': r2(mid(con.map(x => Math.abs(x[0] - x[1])))), 'one in ten over': r2(mid(con.map(x => Math.abs(x[0] - x[1])), 0.9)) },
    miss: even(cat(x => x.miss), 4000), poke: even(cat(x => x.poke), 1500), block: even(cat(x => x.block), 1500), left: { 'misses caught as they left the iron': cat(x => [x.left || 0]).reduce((a, b) => a + b, 0) } };
}
module.exports = { bother, down, leaves, speedAt, collect, sum, contest, handOf, CONTEST };
