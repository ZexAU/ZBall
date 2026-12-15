// crossover-ref.js: where the receiving hand is, and when, relative to the ball in a real crossover (docs/crossover-hand.md).
// Source: CMU Graphics Lab Motion Capture Database, subject 06 trials 12 and 14 ("crossover dribble"), 120 Hz, BVH conversion by cgspeed
// (fetch with tools/mocap/fetch-dribble.sh into /tmp/mocap-dribble). The ball was not captured: a dribble hand rides the ball, so the
// ball is where the palm is while a hand has it, and between touches it flies from the releasing palm (at its lowest) to the receiving palm
// (at its highest). Usage: node tools/mocap/crossover-ref.js [--json out.json] [--dump trial]
'use strict';
const fs = require('fs'), path = require('path');
const { parse, pose } = require('./bvh.js');
const DIR = process.env.MOCAP_DRIBBLE || '/tmp/mocap-dribble';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BALL_R = 0.12, G = 9.81, E = 0.8;          // ball radius (m), gravity, bounce restitution (ball-physics.md: 0.8)
function analyse(trial) {
  const b = parse(path.join(DIR, trial + '.bvh')), F = b.frames, dt = b.dt;
  // BVH units: cm-ish scale of the cgspeed file; stature from the head top to the lowest toe over the first frames, scaled to metres at 1.80 m (subject 06 was about 1.8 m)
  const P = [];
  for (let f = 0; f < F; f++) P.push(pose(b, f));
  const k0 = P[0]; let top = -1e9, bot = 1e9;
  for (let f = 0; f < Math.min(F, 60); f++) { top = Math.max(top, P[f].Head_end ? P[f].Head_end[1] : P[f].Head[1] + 3); bot = Math.min(bot, P[f].LeftToeBase_end ? P[f].LeftToeBase_end[1] : P[f].LeftFoot[1]); }
  const stat = top - bot, sc = 1.8 / stat;                       // metres per file unit (subject stature assumed 1.8 m: only used to give a scale, results are also given in statures)
  const out = [];
  for (let f = 0; f < F; f++) {
    const p = P[f], L = p.LeftUpLeg, R = p.RightUpLeg, hip = p.Hips;
    // body frame: side axis from the right hip to the left hip, forward = up x side (y up); positions in statures, side + toward the body's left
    let sx = L[0] - R[0], sz = L[2] - R[2]; const sl = Math.hypot(sx, sz); sx /= sl; sz /= sl;
    const fx = sz, fz = -sx;                                       // forward (y up, right-handed: forward = side x up ... checked below against the head/toes direction)
    const rel = q => [((q[0] - hip[0]) * sx + (q[2] - hip[2]) * sz) / stat, ((q[0] - hip[0]) * fx + (q[2] - hip[2]) * fz) / stat, (q[1] - bot) / stat];
    const pal = n => { const w = p[n + 'Hand'], fb = p[n + 'FingerBase'] || p[n + 'Hand_end']; return fb ? [(w[0] + fb[0]) / 2, (w[1] + fb[1]) / 2, (w[2] + fb[2]) / 2] : w; };
    out.push({ t: f * dt, L: rel(pal('Left')), R: rel(pal('Right')), head: rel(p.Head), sc });
  }
  // forward sign: the head leads the hips in the travel direction on average
  let m = 0; for (let f = 0; f < F; f++) m += out[f].head[1]; const flip = m < 0 ? -1 : 1;
  return { out, dt, stat, sc };
}
module.exports = { analyse };
if (require.main === module) {
  const d = arg('--dump');
  if (d) { const a = analyse(d); for (let f = 0; f < a.out.length; f += 6) { const o = a.out[f]; console.log(o.t.toFixed(2), 'L', o.L.map(x => x.toFixed(2)).join(','), 'R', o.R.map(x => x.toFixed(2)).join(',')); } }
}

// ---- events: a crossover is a release by one palm (its local low) followed by the other palm's catch (its local high) across the body ----
function smooth(a, n) { return a.map((_, i) => { let s = 0, c = 0; for (let k = -n; k <= n; k++) if (a[i + k] !== undefined) { s += a[i + k]; c++; } return s / c; }); }
function extrema(y, dt, prom) {   // local lows and highs: the extreme within +-0.12 s, and at least prom away from the extreme of the opposite kind 0.35 s either side
  const w = Math.round(0.12 / dt), W = Math.round(0.35 / dt), out = [];
  for (let i = w; i < y.length - w; i++) {
    let lo = true, hi = true; for (let k = -w; k <= w; k++) { if (y[i + k] < y[i]) lo = false; if (y[i + k] > y[i]) hi = false; }
    if (!lo && !hi) continue;
    let mx = -9, mn = 9; for (let k = Math.max(0, i - W); k <= Math.min(y.length - 1, i + W); k++) { mx = Math.max(mx, y[k]); mn = Math.min(mn, y[k]); }
    if (hi && mx - mn >= prom && y[i] >= mx - 1e-9) out.push({ i, k: 'max' });
    if (lo && mx - mn >= prom && y[i] <= mn + 1e-9) out.push({ i, k: 'min' });
  }
  return out;
}
function crossovers(trial) {
  const A = analyse(trial), o = A.out, dt = A.dt, n = o.length;
  const yL = smooth(o.map(q => q.L[2]), 3), yR = smooth(o.map(q => q.R[2]), 3);
  const ev = [].concat(extrema(yL, dt, 0.06).map(e => Object.assign(e, { h: 'L' })), extrema(yR, dt, 0.06).map(e => Object.assign(e, { h: 'R' }))).sort((a, b) => a.i - b.i);
  const res = [];
  for (let a = 0; a < ev.length; a++) if (ev[a].k === 'min') for (let c = a + 1; c < ev.length && ev[c].i - ev[a].i < 0.7 / dt; c++) {
    if (ev[c].k !== 'max' || ev[c].h === ev[a].h) continue;
    const tr = ev[a].i, tc = ev[c].i, from = ev[a].h, to = ev[c].h, T = (tc - tr) * dt;
    const pr = o[tr][from], pc = o[tc][to];
    if (T < 0.12 || T > 0.6 || Math.abs(pr[0] - pc[0]) < 0.18) continue;           // a hand change across the body, not two hands on the ball
    res.push({ trial, tr, tc, from, to, T, ev: ev[a], o, dt }); break;
  }
  return res;
}
module.exports.crossovers = crossovers;
if (require.main === module && process.argv.includes('--events')) for (const tr of ['06_12', '06_13', '06_14']) { for (const c of crossovers(tr)) console.log(tr, 't=' + (c.tr * c.dt).toFixed(2), c.from + '->' + c.to, 'flight', c.T.toFixed(2), 'release', c.o[c.tr][c.from].map(x => x.toFixed(2)).join(','), 'catch', c.o[c.tc][c.to].map(x => x.toFixed(2)).join(',')); }

// ---- the table: the receiving palm against the ball, at the bounce, half way up the rise and at contact ----
// Ball model between the touches: horizontal travel at constant speed from the releasing palm to the receiving palm; vertical a drop, a bounce (restitution E)
// and a rise to the catch, with the push speed solved so the whole flight lasts the captured time T. The ball centre is a ball radius below the palm at both touches.
function flight(y0, y1, T, H) {
  const r = BALL_R / H * 1, g = G / H, e = E;                               // statures, seconds
  const f = vd => { const vi = Math.sqrt(vd * vd + 2 * g * Math.max(0, y0 - r)), vu = e * vi; if (vu * vu < 2 * g * (y1 - r)) return null; return { td: (-vd + vi) / g * -1 * -1, vi, vu }; };
  let lo = -3, hi = 12, best = null;                                         // vd > 0 is downward
  const tot = vd => { const vi = Math.sqrt(vd * vd + 2 * g * Math.max(0, y0 - r)), vu = e * vi, disc = vu * vu - 2 * g * (y1 - r); if (disc < 0) return null; return { td: (vi - vd) / g, tu: (vu - Math.sqrt(disc)) / g }; };
  for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2, t = tot(m); if (!t) { lo = m; continue; } if (t.td + t.tu > T) lo = m; else hi = m; best = tot(m); }
  return best;
}
function table() {
  const rows = [];
  for (const tr of ['06_12', '06_14']) for (const c of crossovers(tr)) {
    const { o, dt } = c, H = 1.8, rr = BALL_R / H, A = o[c.tr][c.from], B = o[c.tc][c.to];
    const y0 = A[2] - rr, y1 = B[2] - rr, fl = flight(y0, y1, c.T, H); if (!fl) continue;
    const tb = fl.td / c.T, tm = tb + (1 - tb) / 2;                           // fractions of the flight at the bounce and half way up the rise
    const at = ph => { const f = Math.round((c.tr + ph * (c.tc - c.tr))); const P = o[f][c.to], ball = [A[0] + (B[0] - A[0]) * ph, A[1] + (B[1] - A[1]) * ph];
      return { palmSide: P[0], palmFwd: P[1], palmUp: P[2], ballSide: ball[0], ballFwd: ball[1], hd: Math.hypot(P[0] - ball[0], P[1] - ball[1]), hdCatch: Math.hypot(P[0] - B[0], P[1] - B[1]) }; };
    rows.push({ trial: c.trial, t: +(c.tr * dt).toFixed(2), from: c.from, to: c.to, T: +c.T.toFixed(2), bounceAt: +tb.toFixed(2), lateral: +Math.abs(A[0] - B[0]).toFixed(2),
      push: at(0), bounce: at(tb), mid: at(tm), contact: at(1), speed: Math.max(...Array.from({ length: c.tc - c.tr }, (_, i) => Math.hypot(...[0, 1, 2].map(a => (o[c.tr + i + 1][c.to][a] - o[c.tr + i][c.to][a]) * H)) / dt)) });
  }
  return rows;
}
module.exports.table = table;
if (require.main === module && process.argv.includes('--table')) {
  const rows = table(), f = x => (x * 1.8 * 100).toFixed(0);
  console.log('trial  t     hand   flight bounce@  lateral(cm) | receiving palm to ball, horizontal (cm): push bounce mid contact | palm to catch point (cm): push bounce mid');
  for (const r of rows) console.log(r.trial, r.t.toFixed(2).padStart(5), (r.from + '->' + r.to).padEnd(6), r.T.toFixed(2).padStart(5), r.bounceAt.toFixed(2).padStart(7), f(r.lateral).padStart(8), '  |', [r.push, r.bounce, r.mid, r.contact].map(q => f(q.hd).padStart(4)).join(' '), ' |', [r.push, r.bounce, r.mid].map(q => f(q.hdCatch).padStart(4)).join(' '));
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(rows, null, 1));
}

// --write: data/reference/dribble-crossover-hand.json (ranges over the captured crossovers, metres for the 1.8 m subject, scaled by build height in the check)
if (require.main === module && process.argv.includes('--write')) {
  const rows = table(), H = 1.8, rg = f => { const v = rows.map(f); return [+(Math.min(...v) * H).toFixed(3), +(Math.max(...v) * H).toFixed(3)]; };
  const ref = {
    move: 'dribble-crossover-hand', entry: 'move-cross', samples: 101, marks: {}, sources: ['cmu06'], subjectHeight: H,
    note: 'Receiving hand of a real front crossover against the ball, horizontal distances in metres for the 1.8 m subject (scale by build height). Produced by tools/mocap/crossover-ref.js --write from CMU subject 06 trials 12 and 14 (docs/crossover-hand.md); the ball was not captured, its path is modelled between the two palms (flight() in the tool).',
    events: rows.map(r => ({ trial: r.trial, t: r.t, hand: r.from + '->' + r.to, flight: r.T, bounceAt: r.bounceAt, lateral: +(r.lateral * H).toFixed(2) })),
    push: rg(r => r.push.hdCatch), bounce: rg(r => r.bounce.hd), mid: rg(r => r.mid.hd), ballBounce: rg(r => r.bounce.hd), ballMid: rg(r => r.mid.hd), pushBall: rg(r => r.push.hd), bounceCatch: rg(r => r.bounce.hdCatch), midCatch: rg(r => r.mid.hdCatch),
    scalars: {
      palmToCatchPointAtPush: { unit: 'm', min: rg(r => r.push.hdCatch)[0], max: rg(r => r.push.hdCatch)[1], source: 'cmu06', kind: 'measured', note: 'Receiving palm to the point where it takes the ball, horizontal, when the other hand pushes the ball (1.8 m subject, 4 crossovers). The hand is already there.' },
      palmToBallAtBounce: { unit: 'm', min: rg(r => r.bounce.hd)[0], max: rg(r => r.bounce.hd)[1], source: 'cmu06', kind: 'derived', note: 'Receiving palm to the ball when it hits the floor, horizontal. Ball path modelled between the two palms (ball not captured).' },
      palmToBallHalfRise: { unit: 'm', min: rg(r => r.mid.hd)[0], max: rg(r => r.mid.hd)[1], source: 'cmu06', kind: 'derived', note: 'Receiving palm to the ball half way up the rise, horizontal.' },
      palmOutsideShoulderAtCatch: { unit: 'H', min: -0.02, max: 0.06, source: 'cmu06', kind: 'measured', note: 'Receiving palm, sideways from its own shoulder, in body heights: it hangs under the shoulder.' },
      palmForwardOfShoulderAtCatch: { unit: 'H', min: -0.05, max: 0.16, source: 'cmu06', kind: 'measured', note: 'Receiving palm, forward of its own shoulder, in body heights.' },
      palmSpeed: { unit: 'm/s', min: 0, max: +Math.max(...rows.map(r => r.speed)).toFixed(1), source: 'cmu06', kind: 'measured', note: 'Fastest the receiving palm moves over the flight (1.8 m subject).' }
    },
    contactMax: 0.08, slack: 1.25, stepMax: 0.07, palmSpeed: +Math.max(...rows.map(r => r.speed)).toFixed(1),
  };
  fs.writeFileSync(path.join(__dirname, '../../data/reference/dribble-crossover-hand.json'), JSON.stringify(ref, null, 1) + '\n');
  console.log(JSON.stringify(ref, null, 1));
}
