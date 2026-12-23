// faults.js: what a referee, or CJ's eye, would call. Works on any man with a ball: rows of { t, b:{x,y,z}, held, hand (1 left, -1 right), P:{L,R} palms, px,pz hips, yaw, vx,vz } at 120 a second. The same limits are met by the real player (real-hand.txt).
'use strict';
const G = 9.81, DT = 1 / 120;
// one entry a touch: from the picture he has it to the one it leaves
function touches(R, i0 = 0) { const T = []; let s = -1; for (let i = i0; i < R.length; i++) { if (R[i].held && s < 0) s = i; if (s >= 0 && (!R[i].held || i === R.length - 1)) { if (s > i0 && !R[i].held) T.push([s, i]); s = -1; } } return T.map(([a, b]) => touch(R, a, b)); }
// speed and push of the ball over 5 pictures of 1/60 s each way, as the recordings are read: a line fitted, second order
function fit(R, i, k) { let s0 = 0, s2 = 0, y = [], j; for (j = -2; j <= 2; j++) y.push(R[Math.max(0, Math.min(R.length - 1, i + 2 * j))].b[k]); const h = 1 / 60, v = (-2 * y[0] - y[1] + y[3] + 2 * y[4]) / (10 * h), a = (2 * y[0] - y[1] - 2 * y[2] - y[3] + 2 * y[4]) / (7 * h * h); return [v, a]; }
function touch(R, a, b) {
  const o = { t: R[a].t, held: (b - a) * DT, hand: R[a].hand, pump: 0, still: 0, pull: 0, big: 0, n: b - a, under: 0, underRest: 0, free: 9, top: 0, to: b < R.length ? R[b].hand : 0 }; let st = 0, low = null, down = false, lo = 9;
  for (let i = a; i < b; i++) { const r = R[i], n = r.hand > 0 ? 'L' : 'R', q = r.hand > 0 ? 'R' : 'L', P = r.P[n], c = Math.max(a, Math.min(b - 1, i)), f = 'xyz'.split('').map(k => fit(R, i, k)), v = f.map(x => x[0]), push = [f[0][1], f[1][1] + G, f[2][1]], m = Math.hypot(...push), u = [P.x - r.b.x, P.y - r.b.y, P.z - r.b.z], l = Math.hypot(...u) || 1;
    const inner = i > a + 3 && i < b - 4;   // the fit must not look past the touch
    if (inner && m > 4) { o.big++; if (-(push[0] * u[0] + push[1] * u[1] + push[2] * u[2]) / m / l < 0) o.pull++; }
    const up = u[1] / l; if (up < -0.3) { o.under++; if (v[1] < 0.3) o.underRest++; } const rel = Math.hypot(v[0] - r.vx, v[1], v[2] - r.vz); if (rel < 0.6) { st++; o.still = Math.max(o.still, st * DT); } else st = 0;
    if (v[1] < -0.4 && inner) down = true; if (down) { lo = Math.min(lo, r.b.y); if (v[1] > 0.4 && inner) { o.pump++; down = false; } } o.top = Math.max(o.top, r.b.y); const F = r.P[q]; o.free = Math.min(o.free, Math.hypot(F.x - r.b.x, F.y - r.b.y, F.z - r.b.z)); }
  return o; }
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.round(p * (s.length - 1))] : NaN; };
function line(T) { const n = T.length, s = f => T.reduce((a, t) => a + f(t), 0), pc = v => (100 * v).toFixed(0) + '%'; return { touches: n, 'held s 50/90/most': [.5, .9, 1].map(p => q(T.map(t => t.held), p).toFixed(2)).join('/'), 'held over 0.75 s': pc(s(t => t.held > .75) / n), 'down and up again in the hand': pc(s(t => t.pump > 0) / n), 'still over 0.15 s': pc(s(t => t.still > .15) / n), 'would be a pull, of the time': pc(s(t => t.pull) / s(t => t.n)), 'hand under, not rising, of the time': pc(s(t => t.underRest) / s(t => t.n)), 'other hand within 0.25 m': pc(s(t => t.free < .25) / n), 'goes to the other hand': pc(s(t => t.to && t.to !== t.hand) / n) }; }
module.exports = { touches, line, q };
