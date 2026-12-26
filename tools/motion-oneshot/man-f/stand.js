// stand.js : how Ball trial F stands with the ball (M209). F (man3.js, hand.js) does everything else and is not changed.
//   const Man = StandOf(F): F with its own step and ahead; BallOf(Man) then drives it as it drove F.
// Stick let go and nearly at rest, F's search stops and he comes into ONE stand, on the foot he has down: the pose of recording 102_20 that CJ picked ("I"), turned round for the other hand.
// It is written as F writes any picture (a frame of a recording plus a difference), so when the stick goes over F's own search finds the way out from where he is, in the same step.
// Nothing here is a step of a recording: the feet stay where they are put, and he lives by the ball he pushes, his weight and his breath.
'use strict';
const StandOf = (F, ballS = () => null) => {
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

  function stand(m, dt) {
    const ref = m.stick, b = m.ballOf; m.t += dt; m.since += dt; m.searched += dt; ref.t += dt; m.info = { rate: 1, stand: true, blend: 0, turn: 0 }; m.changed = false; (m.seen = m.seen || new Float64Array(clips.length / 2).fill(-9))[F.CLIP[m.c.f0] >> 1] = m.t;
    if (Math.hypot(ref.x, ref.z) > 0.35) { ref.t = 0; ref.last = m.t; } ref.x = ref.z = ref.lx = ref.lz = 0; ref.due = ref.move = false;
    const h = b ? (b.state === 'hand' ? b.hand : b.to) : m.st ? m.st.h : -1; if (!m.st || m.st.h !== h) enter(m, h);
    const T = m.st, B = BASE[T.h]; T.t += dt; if (b) { if (!T.next || b.state === 'hand' && T.was === 'air') T.next = bounce(T); T.was = b.state; T.next.in = Math.hypot(T.root[0], T.root[1]) < 0.03 && Math.abs(T.root[2]) < 0.04; b.still = T.next; clearOf(m, T, b, dt); }
    // the push: how low his hand is against how low it is on the average. The body hears it a little later
    if (b && b.p) { T.mean += (b.p.y - T.mean) * (1 - Math.pow(0.5, dt / 0.8)); const want = clamp(0.5 + (T.mean - b.p.y) / 0.36, 0, 1.1), y = 2 * 0.693 / C.hearHalf, a = y * y * (want - T.g) - 2 * y * T.gv; T.gv += a * dt; T.g += T.gv * dt; }
    const r = picture(T.h, T.t, T.g, T.X); if (T.open > 1e-4) { const o = T.h > 0 ? 'R' : 'L'; turn(T.X, 'elbow' + o, 0, 0, -T.h * T.open * 0.45); turn(T.X, 'wrist' + o, 0, -T.h * T.open, 0); turn(T.X, 'tip' + o, 0, -T.h * T.open, 0); }
    for (let k = 0; k < NV; k++) { const f = fade(T.err[k], T.ev[k], OFF[T.h].has(k) ? C.armHalf : TOP(k) ? C.half : C.legHalf, dt); T.err[k] = f[0]; T.ev[k] = f[1]; const o = T.X[k] + f[0] - V[B.g * NV + k]; m.ov[k] = clamp((o - m.off[k]) / dt, -9, 9); m.off[k] = o; }
    for (let k = 0; k < 3; k++) [T.root[k], T.rv[k]] = fade(T.root[k], T.rv[k], C.halfRoot, dt);
    const w = local(T.yaw, r[0], r[1]), x = T.x + w[0] + T.root[0], z = T.z + w[1] + T.root[1]; m.vx = (x - m.x) / dt; m.vz = (z - m.z) / dt; m.x = x; m.z = z; m.yaw = T.yaw0 + T.root[2]; m.i = B.g - B.c.f0;
    const E = Math.pow(0.5, dt / 0.03); m.foot.forEach((o, s) => { const q = T.foot[s]; q.t += dt; const u = ease(q.t / q.T), ox = o.x, oz = o.z, oy = o.y; o.x = q.x0 + (q.to[0] - q.x0) * u; o.z = q.z0 + (q.to[1] - q.z0) * u; const p = clamp(q.t / q.T, 0, 1), up = q.go ? q.y0 * (1 - u) + (C.lift + 0.06 * q.d) * 16 * p * p * (1 - p) * (1 - p) : q.y0 * Math.pow(0.5, q.t / 0.04); o.oy = up / E; o.wx = (o.x - ox) / dt; o.wz = (o.z - oz) / dt; o.wy = 0; o.air = q.go && q.t > 0 && q.t < q.T; o.down = true; o.own = false; o.free = 0; o.up = 0; });
    const was = FS.footLeave; FS.footLeave = 9; m.J = F.draw(m, B.g, dt); FS.footLeave = was; m.foot.forEach((o, s) => { if (o.air) m.J.feet[s ? -1 : 1].st = 'swing'; }); return m.J;
  }
  // the hand's own numbers for a man at rest are the stand's while he stands, F's again in the step he leaves
  let fOwn = null; const place = m => { const B = ballS(); if (!B) return; fOwn = fOwn || { out: B.out[0], ahead: B.ahead[0], met: B.met[0], up: B.up[0], hold: B.hold[0], round: B.round, turn: B.turn, over: B.over };
    const n = m && m.st && m.st.next, v = m && !m.st ? { ...fOwn, met: C.met, up: C.up, hold: C.hold, over: 0.1 } : m ? { out: C.ball[0], ahead: C.ball[1], met: n ? n.met : C.met, up: C.up, hold: n ? n.hold : C.hold, round: n && n.in ? C.round : fOwn.round, turn: n && n.in ? C.handTurn : fOwn.turn, over: C.over } : fOwn; for (const k in v) if (Array.isArray(B[k])) B[k][0] = v[k]; else B[k] = v[k]; };
  // his braking recordings crouch, some 20 cm deeper than he will stand, some not at all, and come up again: that was the shoulder that dropped in some stops. He is on his way to the stand, so where he would go lower than it he goes into it
  const sinks = (m, dt) => { const v = m.pyWas === undefined ? 0 : (m.py - m.pyWas) / dt; return m.rests > C.calm && Math.hypot(m.vx, m.vz) < C.restLow && m.py + Math.min(0, v) * 0.1 < BASE[1].v[0] - C.sink; };
  function step(m, st, dt) { const J = step_(m, st, dt); m.pyWas = m.pyNow; m.pyNow = m.py; return J; }
  function step_(m, st, dt) {
    const l = Math.hypot(st.x || 0, st.z || 0);
    if (l < 0.12 && (m.st || Math.hypot(m.vx, m.vz) < C.rest || sinks(m, dt))) { const J = stand(m, dt); place(m); return J; }
    m.rests = l < 0.12 ? (m.rests || 0) + dt : 0; const calm = m.rests > C.calm; place(calm ? m : null); if (m.ballOf) { m.ballOf.still = null; m.ballOf.calm = calm; }
    if (m.st) { m.st = null; m.rests = 0; m.since = m.searched = 9; m.foot.forEach(o => { if (o.air) { o.down = false; o.air = false; } }); }   // from here on it is F
    return F.step(m, st, dt);
  }
  // what the ball asks: where will he be in t seconds. Standing: here
  function ahead(m, t) {
    if (!m.st || !m.J) return F.ahead(m, t); const T = m.st, k = 1 - Math.pow(0.5, t / C.halfRoot), dx = -T.root[0] * k, dz = -T.root[1] * k, J = m.J;
    return { x: m.x + dx, z: m.z + dz, yaw: m.yaw - T.root[2] * k, down: 3, past: false, p(n) { const q = n.startsWith('palm') ? { x: (J['wrist' + n[4]].x + J['tip' + n[4]].x) / 2, y: (J['wrist' + n[4]].y + J['tip' + n[4]].y) / 2, z: (J['wrist' + n[4]].z + J['tip' + n[4]].z) / 2 } : J[n]; return { x: q.x + dx, y: q.y, z: q.z + dz }; } };
  }
  return Object.assign({}, F, { step, ahead, C, F, picture, BASE });
};
if (typeof module !== 'undefined') module.exports = StandOf;
