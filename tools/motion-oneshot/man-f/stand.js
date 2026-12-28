// stand.js : how Ball trial F stands with the ball (M209). F (man3.js, hand.js) does everything else and is not changed.
//   const Man = StandOf(F): F with its own step and ahead; BallOf(Man) then drives it as it drove F.
// Stick let go and nearly at rest, F's search stops and he comes into ONE stand, on the foot he has down: the pose of recording 102_20 that CJ picked ("I"), turned round for the other hand.
// It is written as F writes any picture (a frame of a recording plus a difference), so when the stick goes over F's own search finds the way out from where he is, in the same step.
// THE STOP (M210): with the stick let go he plans it once, there and then: how long, how far, which foot lands where and when, the last step the stand's own. Until then the pool of recordings is not asked again. StandOf(F, ball, { stop: false }) is the man before it, to the last digit.
// Nothing here is a step of a recording: the feet stay where they are put, and he lives by the ball he pushes, his weight and his breath.
'use strict';
const StandOf = (F, ballS = () => null, OPT = {}) => {
  const { V, NV, at, TOE, clips, S: FS } = F, C = {
    piece: '102_20', frames: [52, 76], rest: 1.2, restLow: 3.2, sink: 0.03,           // which pictures the stand is the mean of; under what speed (m/s) he comes into it; under which already if he would crouch so far (m) below it
    half: 0.2, halfRoot: 0.18, legHalf: 0.18, armHalf: 0.25,   // how soon he is in it (s, to half way): legs, hips, trunk, the free arm last
    stepT: 0.32, stepFar: 0.3, lift: 0.045, apart: 0.2, near: 0.025, turnMost: 0.5,   // a step: s, s more a metre, how high, how long after the first the second goes, what is left as it is
    low: 0.015, kneeOut: 0.045, faceDown: 0.05, headUp: 0.5,     // lower than the recording, knees out over the toes, his look, his neck
    ball: [0.27, 0.48],                                       // where it is, out from his hips and ahead of them: as in I (F alone: 0.32, 0.22)
    carry: [0.07, 0.05], vary: [0.05, 0.055, 0.055, 0.06],   // he lets it go further out and ahead than he meets it, and brings it back in his hand; no two bounces alike: side, fore, how high he meets it, how long he has it (s)
    round: 6, handTurn: 7, over: 0.05, clear: 0.09, open: 1.2, calm: 0.08,   // the hand goes round the ball and turns no faster (rad/s); how far short his arm may be before the ball helps; the free arm stays this far off the ball, and opens at most so far (rad); let go for so long (s) he is stopping
    met: 0.66, up: 1.5, hold: 0.36,                            // he takes it a little higher than F (0.80), slower, and has it for less long: his arm is then long enough, so it does not pull his shoulder down after the ball, and it is no higher or slower than in I
    give: 0.016, fold: 0.05, tip: 0.035, shift: 0.008, counter: 0.03, arm: 0.07, hearHalf: 0.05,   // the push goes through him: hips down, trunk forward, over to the ball and the other shoulder up, hips to the ball, his chest against it, the free arm
    sway: 0.03, swayFore: 0.012, swayDown: 0.008, breath: 0.018, look: 0.18, armLive: 0.09         // weight from foot to foot, breath, eyes, free arm
  }, P = {   // the stop
    calm: 0.045, least: 0.35, walk: [2.7, 3.7],                 // let go for so long (s); slower than this (m/s) he only stands; up to which speed it is a casual stop, from which the full one
    time: { casual: [0.4, 0.09], full: [0.36, 0.06], quick: [0.24, 0.062] }, half: { casual: 0.17, full: 0.13, quick: 0.085 },   // how long: s, and s more a m/s; how soon trunk and arms are in the stand (s, to half way)
    ahead: 0.4, behind: 0.5, foot: 9, step: [0.17, 0.12],       // how far from his hips a foot may stand, how fast one may go (m/s), how long a step: s, s more a metre
    back: 0.006, dip: 0.0035, braceHalf: 0.06, heel: [0.1, 1.9, 0.9], more: 0.4   // braking he sits back (rad and m for each m/s²), the heel of the foot he leaves behind comes up
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = u => { u = clamp(u, 0, 1); return u * u * u * (10 + u * (6 * u - 15)); };
  // slow and never the same twice: sines whose times do not fit together
  const slow = (t, a, b, c, p) => (Math.sin(t * 6.2832 / a + p) + 0.7 * Math.sin(t * 6.2832 / b + 2.1 * p) + 0.5 * Math.sin(t * 6.2832 / c + 3.7 * p)) / 1.6;
  const UP = ['spine', 'mid', 'neck', 'chest'];
  const BASE = {}; for (const h of [-1, 1]) { const c = clips.find(c => c.id === C.piece && c.mir === (h < 0 ? 1 : 0)), v = new Float32Array(NV), toe = [0, 0, 0, 0, 0, 0], n = C.frames[1] - C.frames[0] + 1; for (let i = C.frames[0]; i <= C.frames[1]; i++) { for (let k = 0; k < NV; k++) v[k] += V[(c.f0 + i) * NV + k] / n; for (let k = 0; k < 6; k++) toe[k] += TOE[(c.f0 + i) * 6 + k] / n; }
    v[0] -= C.low; for (const [s, g] of [['L', 1], ['R', -1]]) v[at['knee' + s]] += g * C.kneeOut;
    { const q = at.head, w = at.nose, a = Math.atan2(v[w], v[w + 2]), l = Math.hypot(v[q], v[q + 1], v[q + 2]); v[q] *= C.headUp; v[q + 2] *= C.headUp; v[q + 1] = Math.sqrt(l * l - v[q] ** 2 - v[q + 2] ** 2); v[w] = Math.sin(a) * Math.cos(C.faceDown); v[w + 1] = -Math.sin(C.faceDown); v[w + 2] = Math.cos(a) * Math.cos(C.faceDown); }
    { const o = h > 0 ? 'R' : 'L', w = at['wrist' + o], q = at['tip' + o], put = (a, x, y, z, l) => { const n = Math.hypot(x, y, z) / l; v[a] = x / n; v[a + 1] = y / n; v[a + 2] = z / n; }; put(w, h * 0.12, -0.09, 0.25, F.LEN['wrist' + o]); put(q, h * 0.11, 0.01, 0.17, F.LEN['tip' + o]); }   // ours: I has it across, on the ball
    BASE[h] = { c, g: c.f0 + (C.frames[0] + C.frames[1] >> 1), v, toe }; }
  const turn = (X, n, rx, ry, rz) => { const q = at[n]; let x = X[q], y = X[q + 1], z = X[q + 2], c, s, a; if (rx) { c = Math.cos(rx); s = Math.sin(rx); a = y * c - z * s; z = y * s + z * c; y = a; } if (rz) { c = Math.cos(rz); s = Math.sin(rz); a = x * c + y * s; y = y * c - x * s; x = a; } if (ry) { c = Math.cos(ry); s = Math.sin(ry); a = x * c + z * s; z = z * c - x * s; x = a; } X[q] = x; X[q + 1] = y; X[q + 2] = z; };

  // the picture he is in at this moment, h the side of the ball, g how far the push has gone through him (0 to 1). rx, rz: where his hips are over his feet
  function picture(h, t, g, X) {
    const w = slow(t, 6.3, 10.1, 17.3, 0.4), f = slow(t, 7.9, 12.7, 5.1, 1.9), b = Math.sin(t * 6.2832 / 3.7 + 0.8 * Math.sin(t * 0.41)), e = slow(t, 5.3, 8.9, 14.9, 2.6);
    X.set(BASE[h].v); X[0] -= C.give * g + C.swayDown * Math.abs(w);
    UP.forEach((n, i) => turn(X, n, C.fold * g + C.breath * b * (i > 1 ? -1 : -0.3) + 0.01 * f, 0, C.tip * g * h - 0.02 * w));
    turn(X, 'shW', 0, -h * C.counter * g + 0.015 * w, C.tip * 1.3 * g * h - 0.012 * w);
    turn(X, 'hipW', 0, 0, 0.012 * w);
    const o = h > 0 ? 'R' : 'L'; turn(X, 'elbow' + o, -C.arm * g + C.armLive * 0.5 * f, 0, -h * (C.arm * 0.6 * g + C.armLive * 0.5 * e)); turn(X, 'wrist' + o, -C.arm * 0.7 * g + C.armLive * e, C.armLive * f, 0); turn(X, 'tip' + o, -C.arm * g + C.armLive * 1.4 * f, 0, 0);
    turn(X, 'nose', 0, C.look * e, 0); turn(X, 'head', 0.02 * f, 0, 0.02 * w);
    return [C.sway * w + C.shift * g * h, C.swayFore * f];
  }
  const local = (yaw, x, z) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [x * c + z * s, z * c - x * s]; };

  function enter(m, h) {
    const B = BASE[h], old = m.st; F.change(m, B.g); m.i = B.g - B.c.f0; m.log.pop();
    const T = m.st = { h, t: old ? old.t : 0, g: old ? old.g : 0, gv: old ? old.gv : 0, n: old ? old.n : 0, open: old ? old.open : 0, openV: 0, off: new Float32Array(NV), X: new Float32Array(NV), err: new Float32Array(NV), ev: new Float32Array(NV), foot: [], mean: old ? old.mean : 0.7 };
    // where: on a foot he has down, turned as little and moved as little as can be
    const px = m.x + m.vx * 0.12, pz = m.z + m.vz * 0.12, feet = m.foot; let best = { c: 1e9 };
    for (let k = -10; k <= 10; k++) { const yaw = m.yaw + k / 10 * C.turnMost; for (const s of [0, 1]) { const a = local(yaw, B.toe[s * 3], B.toe[s * 3 + 2]), b = local(yaw, B.toe[3 - s * 3], B.toe[5 - s * 3]), x = feet[s].x - a[0], z = feet[s].z - a[1], far = Math.hypot(x + b[0] - feet[1 - s].x, z + b[1] - feet[1 - s].z), go = Math.hypot(x - px, z - pz), c = 0.6 * far + 1.6 * go + 0.25 * Math.abs(k / 10 * C.turnMost) + (feet[s].down ? 0 : 0.35); if (c < best.c) best = { c, s, yaw, x, z }; } }
    T.x = best.x; T.z = best.z; T.yaw = best.yaw; let wait = 0;
    for (const s of [1 - best.s, best.s]) { const a = local(T.yaw, B.toe[s * 3], B.toe[s * 3 + 2]), o = feet[s], to = [T.x + a[0], T.z + a[1]], d = Math.hypot(to[0] - o.x, to[1] - o.z); const go = d > C.near || !o.down; T.foot[s] = { x0: o.x, z0: o.z, y0: Math.max(0, o.y - TOE[B.g * 6 + s * 3 + 1]), to: go ? to : [o.x, o.z], t: go ? -wait : 9, T: C.stepT + C.stepFar * d, d, go }; if (go) wait += C.apart; }
    const r = picture(h, T.t, T.g, T.X); for (let k = 0; k < NV; k++) { T.err[k] = V[B.g * NV + k] + m.off[k] - T.X[k]; T.ev[k] = m.ov[k]; }
    const w = local(T.yaw, r[0], r[1]); T.root = [m.x - T.x - w[0], m.z - T.z - w[1], wrap(m.yaw - T.yaw)]; T.rv = [m.vx, m.vz, 0]; T.yaw0 = m.yaw - T.root[2]; m.bx = m.bz = m.dx = m.dz = 0;
  }
  const fade = (x, v, half, dt) => { const y = 2 * 0.69314718 / half, j = v + x * y, e = Math.exp(-y * dt); return [e * (x + j * dt), e * (v - j * y * dt)]; };
  const TOP = k => !(k === 0 || k >= 34 && ((k - 1) / 3 - 8) % 7 >= 3);

  const OFF = [-1, 1].reduce((o, h) => { const s = h > 0 ? 'R' : 'L', S_ = new Set(); for (const n of ['elbow', 'wrist', 'tip']) for (let k = 0; k < 3; k++) S_.add(at[n + s] + k); o[h] = S_; return o; }, {});
  const rnd = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; };
  // the next bounce: from where to where, how high, how long. Half of it drifts slowly, half is new every time
  function bounce(T) { const n = ++T.n, v = (k, a, b) => 0.5 * Math.sin(n / a + b) + 0.5 * rnd(n * 5 + k), o = v(0, 2.9, 0) * C.vary[0], f = v(1, 3.7, 1) * C.vary[1], c = 1 + 0.6 * v(2, 2.3, 2); return { go: [C.ball[0] + C.carry[0] * c + o, C.ball[1] + C.carry[1] * c + f], meet: [C.ball[0] - C.carry[0] * c + o + 0.015 * rnd(n * 5 + 4), C.ball[1] - C.carry[1] * c + f + 0.02 * rnd(n * 7 + 5)], met: C.met + v(3, 3.1, 3) * C.vary[2], hold: C.hold + v(4, 4.3, 4) * C.vary[3] }; }
  // how near the free forearm and hand come to the ball now and in the next tenth of a second, and the arm opens before it is there
  function clearOf(m, T, b, dt) { const J = m.J; if (!J || !b) return; const s = T.h > 0 ? 'R' : 'L'; let gap = 9; for (const t of [0, 0.06, 0.12]) { const x = b.x + (b.vx - m.vx) * t, z = b.z + (b.vz - m.vz) * t, y = Math.max(0.12, b.y + b.vy * t); for (const [p, q] of [['elbow', 'wrist'], ['wrist', 'tip']]) { const A = J[p + s], B = J[q + s], dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, u = clamp(((x - A.x) * dx + (y - A.y) * dy + (z - A.z) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); gap = Math.min(gap, Math.hypot(A.x + dx * u - x, A.y + dy * u - y, A.z + dz * u - z) - 0.12); } }
    const miss = C.clear - gap, want = miss > 0 ? Math.min(C.open, T.open + miss * 5) : Math.max(0, T.open + Math.max(miss, -0.1) * 1.5); const half = want > T.open ? 0.035 : 0.25, y = 2 * 0.693 / half; T.openV += (y * y * (want - T.open) - 2 * y * T.openV) * dt; T.open = clamp(T.open + T.openV * dt, 0, C.open); }

  /* THE STOP */
  // his way: from how he goes now to standing still at p1 after D s, he brakes from the first moment, so that he can go another way at any time
  const road = (p0, v0, p1, D) => { const c = [0, 1].map(k => { const d = p1[k] - p0[k]; return [(3 * d - 2 * v0[k] * D) / D ** 2, (v0[k] * D - 2 * d) / D ** 3]; }); return t => { if (t >= D) return [p1[0], p1[1], 0, 0, 0, 0]; const o = []; for (const k of [0, 1]) { const [b, a] = c[k]; o[k] = p0[k] + v0[k] * t + b * t * t + a * t ** 3; o[k + 2] = v0[k] + 2 * b * t + 3 * a * t * t; o[k + 4] = 2 * b + 6 * a * t; } return o; }; };
  const round = (y0, r0, y1, D) => { const d = y1 - y0, b = (3 * d - 2 * r0 * D) / D / D, a = (r0 * D - 2 * d) / D ** 3; return t => t >= D ? y1 : y0 + r0 * t + b * t * t + a * t ** 3; };
  // where the ball comes back up to his hand if nobody helps it: null if he has it and can still take it along
  const ballBack = b => { if (!b || b.state === 'hand' && !(b.vy < -0.5 && b.plan)) return null; if (b.state === 'hand') return { x: b.plan.ct.x, z: b.plan.ct.z, t: b.plan.t + b.plan.T, h: b.plan.to }; let y = b.y, v = b.vy, t = 0; if (!b.n) { const q = Math.sqrt(v * v + 19.62 * Math.max(0, y - 0.12)); t = (v + q) / 9.81; v = q * 0.8; y = 0.12; } if (v <= 0) return null; const top = y + v * v / 19.62, c = Math.min(0.72, top - 0.01); if (y < c) t += (v - Math.sqrt(Math.max(0, v * v - 19.62 * (c - y)))) / 9.81; return { x: b.x + b.vx * t, z: b.z + b.vz * t, t, h: b.to }; };
  // the ball's way till then, a picture every 0.04 s, so that he does not step through it
  const ballWay = (b, bb) => { const o = []; if (!bb) return o; const H = b.state === 'hand', G = H ? b.plan : null; if (H) b = { x: G.go.x - G.v.x * G.t, z: G.go.z - G.v.z * G.t, vx: G.v.x, vz: G.v.z }; let y = H ? G.go.y : b.y, v = H ? G.v.y : b.vy; for (let t = H ? G.t + 0.04 : 0.04; t < bb.t; t += 0.04) { v -= 9.81 * 0.04; y += v * 0.04; if (y < 0.12 && v < 0) { y = 0.24 - y; v = -v * 0.8; } o.push([t, b.x + b.vx * t, y, b.z + b.vz * t]); } return o; };
  function planStop(m, h, kind) {
    const B = BASE[h], p0 = [m.x, m.z], v0 = [m.vx, m.vz], v = Math.hypot(...v0), D0 = P.time[kind][0] + P.time[kind][1] * v, r0 = clamp(m.yawV || 0, -4, 4), ft = m.foot.map(o => ({ x: o.x, z: o.z, y: o.y, wx: o.wx || 0, wz: o.wz || 0, down: o.down && !o.air })), bb = ballBack(m.ballOf), way = ballWay(m.ballOf, bb), go = [v0[0] / v, v0[1] / v];
    // which foot comes first: the one in the air; both down or both up, the one further behind (or in the air the one further on)
    const on = s => (ft[s].x - m.x) * go[0] + (ft[s].z - m.z) * go[1], first = ft[0].down !== ft[1].down ? (ft[0].down ? 1 : 0) : (on(0) < on(1)) === ft[0].down ? 0 : 1;
    let best = { c: 1e9 };
    for (const kd of [0.75, 0.87, 1, 1.15]) { const D = D0 * kd; for (const k of [0.42, 0.47, 0.52, 0.57]) for (let j = -4; j <= 4; j++) {
      const yaw = m.yaw + j * 0.15, p1 = [p0[0] + v0[0] * D * k, p0[1] + v0[1] * D * k], at0 = road(p0, v0, p1, D), yawAt = round(m.yaw, r0, yaw, D), fin = [0, 1].map(s => { const a = local(yaw, B.toe[s * 3], B.toe[s * 3 + 2]); return [p1[0] + a[0], p1[1] + a[1]]; });
      let c0 = 6 * (kd - 1) ** 2 * (kd < 1 ? 1 : 6) + 8 * (k - 0.47) ** 2 + 0.35 * (j * 0.15) ** 2;
      if (bb) { const q = at0(Math.min(bb.t, D)), y = yawAt(Math.min(bb.t, D)), w = local(y, C.ball[0] * bb.h, C.ball[1]), d = Math.max(0, Math.hypot(bb.x - q[0] - w[0], bb.z - q[1] - w[1]) - 0.12); c0 += 5 * d * d; }
      if (c0 >= best.c) continue;
      for (const n of v < 1.2 ? [2] : [2, 3, 4]) for (const t1 of [0.09, 0.14, 0.2, 0.26]) for (const gap of [0.15, 0.19, 0.24, 0.29]) {
        const last = t1 + gap * (n - 1); if (last > D + 0.1 || last < D - 0.12) continue; let c = c0 + 0.12 * n + 3 * Math.max(0, last - D); const land = [], own = [[], []];
        for (let i = 0; i < n && c < best.c; i++) { const s = (first + i) % 2, t = t1 + gap * i; let to; if (i >= n - 2) to = fin[s]; else { const q = at0(t + gap * 0.6), y = yawAt(t), a = local(y, (s ? -1 : 1) * 0.1, 0), lead = 0.1; to = [q[0] + go[0] * lead + a[0], q[1] + go[1] * lead + a[1]]; }
          const L = own[s], was = L.length ? L[L.length - 1] : null, from = was ? was.to : [ft[s].x, ft[s].z], far = Math.hypot(to[0] - from[0], to[1] - from[1]), T = !was && !ft[s].down ? t : Math.min(t - (was ? was.t + 0.05 : 0), P.step[0] + P.step[1] * far); if (T < 0.08) { c = 1e9; break; }
          const top = 1.9 * far / T; c += 0.05 * Math.max(0, top - P.foot) ** 2; const e = { s, t, T, to, from, far, up: t - T }; L.push(e); land.push(e); }
        if (c >= best.c) continue;
        const stands = (s, t) => { let o = ft[s].down ? [ft[s].x, ft[s].z] : null; for (const e of own[s]) { if (t >= e.t) o = e.to; else if (t > e.up) return null; else break; } return o; };
        for (let t = 0; t < last && c < best.c; t += 0.03) { const q = at0(t), a = Math.hypot(q[4], q[5]); let any = 0, brace = 0; for (const s of [0, 1]) { const o = stands(s, t); if (!o) continue; any++; const dx = o[0] - q[0], dz = o[1] - q[1], f = dx * go[0] + dz * go[1], sd = Math.hypot(dx, dz), over = f > 0 ? sd - P.ahead : sd - P.behind; if (over > 0) c += 12 * over * over + 0.4 * over; if (f > -0.12) brace = 1; }
          if (!any) c += t < 0.12 ? 0.02 : 0.12; else if (!brace) c += 0.008 * a; }
        for (const [t, x, y, z] of way) { if (c >= best.c) break; const q = at0(t); for (const s of [0, 1]) { let o = stands(s, t); if (!o) { const e = own[s].find(e => t < e.t); if (!e) continue; const u = ease((t - Math.max(0, e.up)) / (e.t - Math.max(0, e.up))); o = [e.from[0] + (e.to[0] - e.from[0]) * u, e.from[1] + (e.to[1] - e.from[1]) * u]; } const k = y / 0.95, d = Math.hypot(o[0] + (q[0] - o[0]) * k + go[0] * 0.1 * (1 - Math.abs(2 * k - 1)) - x, o[1] + (q[1] - o[1]) * k + go[1] * 0.1 * (1 - Math.abs(2 * k - 1)) - z); if (d < 0.22 && y < 0.95) c += 6 * (0.22 - d) ** 2; } }
        // a foot does not go through the other leg
        for (const e of land) { const o = stands(1 - e.s, e.t - e.T / 2); if (o && e.far > 0.1) { const dx = e.to[0] - e.from[0], dz = e.to[1] - e.from[1], u = clamp(((o[0] - e.from[0]) * dx + (o[1] - e.from[1]) * dz) / e.far ** 2, 0, 1), d = Math.hypot(e.from[0] + dx * u - o[0], e.from[1] + dz * u - o[1]); if (d < 0.13) c += 0.25 * (0.13 - d) / 0.13; } }
        if (c < best.c) best = { c, D, k, yaw, p1, land, own, last, at: at0, yawAt, n, gap };
      } } }
    return best.c < 1e9 ? best : null;
  }
  const ARMS = new Set(['elbowL', 'wristL', 'tipL', 'elbowR', 'wristR', 'tipR'].flatMap(n => [0, 1, 2].map(k => at[n] + k)));   // the rest of him goes the way to the stand once, and not past it (P.more a second is let through)
  const LEG = ['ankle', 'heel', 'tiptoe'];
  const spinY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s]; };
  // the feet as they are drawn now, in the world
  const footNow = m => [0, 1].map(s => LEG.map(n => { const q = at[n + (s ? 'R' : 'L')], g = m.c.f0 + Math.floor(m.i); return spinY([0, 1, 2].map(k => V[g * NV + q + k] + m.off[q + k]), m.yaw); }));
  function begin(m, h, kind, old) {
    const v = Math.hypot(m.vx, m.vz), dirs = footNow(m), Q = planStop(m, h, kind); if (!Q) return false;
    const B = BASE[h], o = m.st; F.change(m, B.g); m.i = B.g - B.c.f0; m.log.pop();
    const T = m.st = { h, t: o ? o.t : 0, g: o ? o.g : 0, gv: o ? o.gv : 0, n: o ? o.n : 0, open: o ? o.open : 0, openV: 0, off: new Float32Array(NV), X: new Float32Array(NV), err: new Float32Array(NV), ev: new Float32Array(NV), foot: [], mean: o ? o.mean : 0.7, root: [0, 0, 0], rv: [0, 0, 0] };
    T.x = Q.p1[0]; T.z = Q.p1[1]; T.yaw = T.yaw0 = Q.yaw; const r = picture(h, T.t, T.g, T.X); for (let k = 0; k < NV; k++) { T.err[k] = V[B.g * NV + k] + m.off[k] - T.X[k]; T.ev[k] = m.ov[k]; if (!ARMS.has(k)) { const y = 1.386 / (P.half[kind]), x = T.err[k], lo = x > 0 ? -x * y : 0, hi = x < 0 ? -x * y : 0; T.ev[k] = clamp(T.ev[k], lo - P.more, hi + P.more); } } T.half0 = true; T.ev[0] = clamp(T.ev[0], T.err[0] < 0 ? -0.2 : -0.9, 1.2);
    const j = m.J; T.stop = { ...Q, t: 0, kind, h, v0: v, ax: o && o.stop ? o.stop.ax : 0, az: o && o.stop ? o.stop.az : 0, avx: 0, avz: 0, rel: j ? Object.fromEntries(Object.keys(j).filter(n => j[n] && j[n].x !== undefined).map(n => { const c = Math.cos(m.yaw), s = Math.sin(m.yaw), x = j[n].x - m.x, z = j[n].z - m.z; return [n, [x * c - z * s, j[n].y, x * s + z * c]]; })) : {},
      foot: [0, 1].map(s => { const f = m.foot[s], down = f.down && !f.air; return { x: f.x, z: f.z, y: Math.max(0, f.y - TOE[B.g * 6 + s * 3 + 1]), i: 0, down, dir: dirs[s], flat: dirs[s], lift: 0, l0: null, sw: down ? null : { x: f.x, z: f.z, y: Math.max(0, f.y - TOE[B.g * 6 + s * 3 + 1]), wx: clamp(f.wx || 0, -9, 9), wz: clamp(f.wz || 0, -9, 9), wy: clamp(f.wy || 0, -2, 2), t: 0 } }; }) };
    m.bx = m.bz = m.dx = m.dz = 0; return true;
  }
  const hermite = (x0, v0, x1, T, u) => { const u2 = u * u, u3 = u2 * u, u4 = u3 * u, u5 = u4 * u; return x0 * (1 - 10 * u3 + 15 * u4 - 6 * u5) + v0 * T * (u - 6 * u3 + 8 * u4 - 3 * u5) + x1 * (10 * u3 - 15 * u4 + 6 * u5); };
  // one moment of the stop: hips, feet, how he sits back against it. Fills what stand() draws from
  function stopStep(m, T, r, dt) {
    const Z = T.stop, B = BASE[T.h], t = Z.t += dt, q = Z.at(t), y = Z.yawAt(t), e = ease(t / Z.last), w = local(T.yaw, r[0], r[1]), x = q[0] + w[0] * e, z = q[1] + w[1] * e; m.vx = (x - m.x) / dt; m.vz = (z - m.z) / dt; m.x = x; m.z = z; m.yaw = y;
    const ya = 2 * 0.693 / P.braceHalf; for (const [a, v, g] of [['ax', 'avx', q[4]], ['az', 'avz', q[5]]]) { Z[v] += (ya * ya * (g - Z[a]) - 2 * ya * Z[v]) * dt; Z[a] += Z[v] * dt; }
    const sp = Math.hypot(...Z.at(0).slice(2, 4)) || 1, gx = Z.at(0)[2] / sp, gz = Z.at(0)[3] / sp;
    Z.foot.forEach((o, s) => { const list = Z.own[s]; let n = list[o.i]; const px = o.x, pz = o.z;
      if (o.down && n && t >= n.up) { o.down = false; o.sw = { x: o.x, z: o.z, y: o.y, wx: 0, wz: 0, wy: 0, t: n.up }; o.flat = o.dir; }
      const flat = LEG.map(k => { const a = at[k + (s ? 'R' : 'L')]; return spinY([B.v[a], B.v[a + 1], B.v[a + 2]], n ? Z.yawAt(n.t) : T.yaw); });
      if (!o.down && n) { const S = o.sw, TT = n.t - S.t, u = clamp((t - S.t) / TT, 0, 1); o.x = hermite(S.x, S.wx, n.to[0], TT, u); o.z = hermite(S.z, S.wz, n.to[1], TT, u); o.y = Math.max(0, hermite(S.y, S.wy, 0, TT, u)) + (C.lift + 0.07 * Math.min(1, n.far)) * 16 * u * u * (1 - u) * (1 - u) * (S.y > 0.08 ? 0.3 : 1); const k = ease(u * 1.1); o.dir = o.flat.map((a, i) => a.map((v, j) => v + (flat[i][j] - v) * k)); if (u >= 1) { o.down = true; o.x = n.to[0]; o.z = n.to[1]; o.y = 0; o.i++; o.flat = o.dir; o.l0 = null; } }
      else { // stands: the heel comes up as his hips leave it behind
        o.y *= Math.pow(0.5, dt / 0.03); const d = (m.x - o.x) * gx + (m.z - o.z) * gz, a = clamp((d - P.heel[0]) * P.heel[1], 0, P.heel[2]); if (o.l0 === null) o.l0 = o.i ? 0 : a; const want = Math.max(0, a - o.l0); o.lift += clamp(want - o.lift, -5 * dt, 7 * dt); const f = o.flat, H = Math.hypot(f[1][0], f[1][2]) || 1, ux = -f[1][0] / H, uz = -f[1][2] / H, c = Math.cos(o.lift), sn = Math.sin(o.lift); o.dir = f.map((v, i) => { if (i === 2) return v; const g = v[0] * ux + v[2] * uz, G = g * c + v[1] * sn, Y = v[1] * c - g * sn; return [v[0] + ux * (G - g), Y, v[2] + uz * (G - g)]; }); }
      o.wx = (o.x - px) / dt; o.wz = (o.z - pz) / dt; });
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw), af = Z.ax * s + Z.az * c, al = Z.ax * c - Z.az * s; UP.forEach(n => turn(T.X, n, clamp(af * P.back, -0.2, 0.2), 0, clamp(al * P.back * 0.7, -0.15, 0.15))); T.X[0] -= P.dip * Math.hypot(Z.ax, Z.az);
    if (t >= Math.max(Z.D, Z.last) && Z.foot.every((o, i) => o.i >= Z.own[i].length)) Z.over = true;
  }

  function stand(m, dt) {
    const ref = m.stick, b = m.ballOf; m.t += dt; m.since += dt; m.searched += dt; ref.t += dt; m.info = { rate: 1, stand: true, blend: 0, turn: 0 }; m.changed = false; (m.seen = m.seen || new Float64Array(clips.length / 2).fill(-9))[F.CLIP[m.c.f0] >> 1] = m.t;
    if (Math.hypot(ref.x, ref.z) > 0.35) { ref.t = 0; ref.last = m.t; } ref.x = ref.z = ref.lx = ref.lz = 0; ref.due = ref.move = false;
    const h = b ? (b.state === 'hand' ? b.hand : b.to) : m.st ? m.st.h : -1, v_ = Math.hypot(m.vx, m.vz); if (!m.st || m.st.h !== h) { if (OPT.stop === false || v_ < P.least || !begin(m, h, kindOf(m, v_))) enter(m, h); } else if (m.st.stop && m.guard && m.st.stop.kind !== 'quick' && m.st.stop.t < 0.25 && v_ > 1) begin(m, h, 'quick');
    const T = m.st, B = BASE[T.h]; T.t += dt; if (b) { if (!T.next || b.state === 'hand' && T.was === 'air') T.next = bounce(T); T.was = b.state; T.next.in = !T.stop && Math.hypot(T.root[0], T.root[1]) < 0.03 && Math.abs(T.root[2]) < 0.04; T.next.stop = !!T.stop || !!T.half0 && !T.next.in; m.braking = !!T.stop; b.still = T.next; clearOf(m, T, b, dt); }
    // the push: how low his hand is against how low it is on the average. The body hears it a little later
    if (b && b.p) { T.mean += (b.p.y - T.mean) * (1 - Math.pow(0.5, dt / 0.8)); const want = clamp(0.5 + (T.mean - b.p.y) / 0.36, 0, 1.1), y = 2 * 0.693 / C.hearHalf, a = y * y * (want - T.g) - 2 * y * T.gv; T.gv += a * dt; T.g += T.gv * dt; }
    const r = picture(T.h, T.t, T.g, T.X); if (T.open > 1e-4) { const o = T.h > 0 ? 'R' : 'L'; turn(T.X, 'elbow' + o, 0, 0, -T.h * T.open * 0.45); turn(T.X, 'wrist' + o, 0, -T.h * T.open, 0); turn(T.X, 'tip' + o, 0, -T.h * T.open, 0); }
    const Z = T.stop; if (Z) { stopStep(m, T, r, dt); const c = Math.cos(m.yaw), s = Math.sin(m.yaw); Z.foot.forEach((o, i) => LEG.forEach((n, j) => { const q = at[n + (i ? 'R' : 'L')], d = o.dir[j]; T.X[q] = d[0] * c - d[2] * s; T.X[q + 1] = d[1]; T.X[q + 2] = d[0] * s + d[2] * c; T.err[q] = T.err[q + 1] = T.err[q + 2] = T.ev[q] = T.ev[q + 1] = T.ev[q + 2] = 0; })); }
    if (T.half === undefined) T.half = Z ? P.half[Z.kind] / C.half : 1; const hk = T.half;
    for (let k = 0; k < NV; k++) { const f = fade(T.err[k], T.ev[k], (OFF[T.h].has(k) ? C.armHalf : TOP(k) ? C.half : C.legHalf) * hk, dt); T.err[k] = f[0]; T.ev[k] = f[1]; const o = T.X[k] + f[0] - V[B.g * NV + k]; m.ov[k] = clamp((o - m.off[k]) / dt, -9, 9); m.off[k] = o; }
    if (!Z) { for (let k = 0; k < 3; k++) [T.root[k], T.rv[k]] = fade(T.root[k], T.rv[k], C.halfRoot, dt);
    const w = local(T.yaw, r[0], r[1]), x = T.x + w[0] + T.root[0], z = T.z + w[1] + T.root[1]; m.vx = (x - m.x) / dt; m.vz = (z - m.z) / dt; m.x = x; m.z = z; m.yaw = T.yaw0 + T.root[2]; } m.i = B.g - B.c.f0;
    const E = Math.pow(0.5, dt / 0.03); m.foot.forEach((o, s) => { if (Z) { const q = Z.foot[s]; o.x = q.x; o.z = q.z; o.oy = q.y / E; o.wx = q.wx; o.wz = q.wz; o.wy = 0; o.air = !q.down; o.down = true; o.own = false; o.free = 0; o.up = 0; return; } const q = T.foot[s]; q.t += dt; const u = ease(q.t / q.T), ox = o.x, oz = o.z, oy = o.y; o.x = q.x0 + (q.to[0] - q.x0) * u; o.z = q.z0 + (q.to[1] - q.z0) * u; const p = clamp(q.t / q.T, 0, 1), up = q.go ? q.y0 * (1 - u) + (C.lift + 0.06 * q.d) * 16 * p * p * (1 - p) * (1 - p) : q.y0 * Math.pow(0.5, q.t / 0.04); o.oy = up / E; o.wx = (o.x - ox) / dt; o.wz = (o.z - oz) / dt; o.wy = 0; o.air = q.go && q.t > 0 && q.t < q.T; o.down = true; o.own = false; o.free = 0; o.up = 0; });
    const was = FS.footLeave; FS.footLeave = 9; m.J = F.draw(m, B.g, dt); FS.footLeave = was; m.foot.forEach((o, s) => { if (o.air) m.J.feet[s ? -1 : 1].st = 'swing'; }); if (Z && Z.over) { T.foot = Z.foot.map(o => ({ x0: o.x, z0: o.z, y0: 0, to: [o.x, o.z], t: 9, T: 1, d: 0, go: false })); LEG.forEach((n, j) => [0, 1].forEach(i => { const q = at[n + (i ? 'R' : 'L')]; for (let k = 0; k < 3; k++) T.err[q + k] = T.X[q + k] - B.v[q + k]; })); T.stop = null; } return m.J;
  }
  // casual, full or quick (L2: he is guarding the ball)
  const kindOf = (m, v) => m.guard ? 'quick' : v < P.walk[0] ? 'casual' : v < P.walk[1] ? 'full' : 'full';
  // the hand's own numbers for a man at rest are the stand's while he stands, F's again in the step he leaves
  let fOwn = null; const place = m => { const B = ballS(); if (!B) return; fOwn = fOwn || { out: B.out[0], ahead: B.ahead[0], met: B.met[0], up: B.up[0], hold: B.hold[0], round: B.round, turn: B.turn, over: B.over };
    const n = m && m.st && m.st.next, v = m && !m.st ? { ...fOwn, met: C.met, up: C.up, hold: C.hold, over: 0.1 } : m ? { out: C.ball[0], ahead: C.ball[1], met: n ? n.met : C.met, up: C.up, hold: n ? n.hold : C.hold, round: n && n.in ? C.round : fOwn.round, turn: n && n.in ? C.handTurn : fOwn.turn, over: C.over } : fOwn; for (const k in v) if (Array.isArray(B[k])) B[k][0] = v[k]; else B[k] = v[k]; };
  // his braking recordings crouch, some 20 cm deeper than he will stand, some not at all, and come up again: that was the shoulder that dropped in some stops. He is on his way to the stand, so where he would go lower than it he goes into it
  const sinks = (m, dt) => { const v = m.pyWas === undefined ? 0 : (m.py - m.pyWas) / dt; return m.rests > C.calm && Math.hypot(m.vx, m.vz) < C.restLow && m.py + Math.min(0, v) * 0.1 < BASE[1].v[0] - C.sink; };
  function step(m, st, dt) { const J = step_(m, st, dt); m.pyWas = m.pyNow; m.pyNow = m.py; return J; }
  function step_(m, st, dt) {
    const l = Math.hypot(st.x || 0, st.z || 0); m.guard = !!st.l2 && OPT.stop !== false; m.yawV = m.st ? 0 : m.yawWas === undefined ? 0 : (m.yawV || 0) * 0.8 + wrap(m.yaw - m.yawWas) / dt * 0.2; m.yawWas = m.yaw;
    if (l < 0.12 && (m.st || OPT.stop !== false && Math.hypot(m.vx, m.vz) > P.least && (m.rests || 0) > P.calm || Math.hypot(m.vx, m.vz) < (OPT.stop === false ? C.rest : P.least) || OPT.stop === false && sinks(m, dt))) { const J = stand(m, dt); place(m); return J; }
    m.rests = l < 0.12 ? (m.rests || 0) + dt : 0; const calm = m.rests > C.calm; place(calm ? m : null); if (m.ballOf) { m.ballOf.still = null; m.ballOf.calm = calm; }
    if (m.st) { m.st = null; m.braking = false; m.rests = 0; m.since = m.searched = 9; m.foot.forEach(o => { if (o.air) { o.down = false; o.air = false; } }); }   // from here on it is F
    return F.step(m, st, dt);
  }
  // what the ball asks: where will he be in t seconds. Standing: here
  function ahead(m, t) {
    if (!m.st || !m.J) return F.ahead(m, t); if (m.st.stop) return aheadStop(m, t); const T = m.st, k = 1 - Math.pow(0.5, t / C.halfRoot), dx = -T.root[0] * k, dz = -T.root[1] * k, J = m.J;
    return { x: m.x + dx, z: m.z + dz, yaw: m.yaw - T.root[2] * k, down: 3, past: false, p(n) { const q = n.startsWith('palm') ? { x: (J['wrist' + n[4]].x + J['tip' + n[4]].x) / 2, y: (J['wrist' + n[4]].y + J['tip' + n[4]].y) / 2, z: (J['wrist' + n[4]].z + J['tip' + n[4]].z) / 2 } : J[n]; return { x: q.x + dx, y: q.y, z: q.z + dz }; } };
  }
  // on his way to the stand he knows it to the step: the ball is pushed to where he will be
  function aheadStop(m, t) {
    const T = m.st, Z = T.stop, u = Z.t + t, q = Z.at(u), yaw = Z.yawAt(u), c = Math.cos(yaw), s = Math.sin(yaw), k = 1 - Math.pow(0.5, u / (1.6 * C.half * (T.half || 1))) * (1 + u / (1.6 * C.half * (T.half || 1)) * 0.7), S_ = still(T.h), foot = [0, 1].map(i => { let p = [Z.foot[i].x, Z.foot[i].z], down = Z.foot[i].down; for (const e of Z.own[i]) { if (e.t <= u) { p = e.to; down = true; } else if (e.up < u) { const w = ease((u - e.up) / e.T); p = [e.from[0] + (e.to[0] - e.from[0]) * w, e.from[1] + (e.to[1] - e.from[1]) * w]; down = false; break; } else break; } return { p, down }; });
    return { x: q[0], z: q[1], yaw, down: (foot[0].down ? 1 : 0) | (foot[1].down ? 2 : 0), past: false, p(n) {
      const i = n.endsWith('R') ? 1 : 0, leg = /^(knee|ankle|toe|tiptoe|heel)/.test(n), a = Z.rel[n], b = S_[n], g = (l) => ({ x: q[0] + l[0] * c + l[2] * s, y: l[1], z: q[1] - l[0] * s + l[2] * c });
      if (leg) { const f = foot[i].p; if (n.startsWith('knee')) { const H = g(S_['hip' + n[4]]); return { x: (H.x + f[0]) / 2 + s * 0.12, y: 0.5, z: (H.z + f[1]) / 2 + c * 0.12 }; } return { x: f[0], y: n.startsWith('ankle') ? 0.1 : 0.02, z: f[1] }; }
      if (n.startsWith('palm')) { const w = S_['wrist' + n[4]], z = S_['tip' + n[4]]; return g([(w[0] + z[0]) / 2, (w[1] + z[1]) / 2, (w[2] + z[2]) / 2]); }
      return g(a ? [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * k) : b); } };
  }
  const STILL = {}; const still = h => { if (STILL[h]) return STILL[h]; const v = BASE[h].v, L = F.LEN, J = {}, put = (n, p, q, l, g = 1) => { const a = at[q || n], d = Math.hypot(v[a], v[a + 1], v[a + 2]); J[n] = [0, 1, 2].map(k => J[p][k] + g * v[a + k] / d * (l || L[q || n])); }; J.pelvis = [0, v[0], 0]; put('hipL', 'pelvis', 'hipW', L.hipL / 2); put('hipR', 'pelvis', 'hipW', L.hipL / 2, -1); put('spine', 'pelvis'); put('mid', 'spine'); put('neck', 'mid'); put('chest', 'mid'); put('shL', 'chest', 'shW', L.shL / 2); put('shR', 'chest', 'shW', L.shL / 2, -1); put('head', 'neck'); put('nose', 'head'); for (const s of 'LR') { put('elbow' + s, 'sh' + s); put('wrist' + s, 'elbow' + s); put('tip' + s, 'wrist' + s); } return STILL[h] = J; };
  return Object.assign({}, F, { step, ahead, P, C, F, picture, BASE, place });
};
if (typeof module !== 'undefined') module.exports = StandOf;
