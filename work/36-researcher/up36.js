// up36.js : V's head and off arm, laid over his joints after his own step. Nothing here goes back into the man or the ball, so legs, trunk, ball and ball arm are V's to the last digit.
//   const U = Up36(Man); const K = U.go(m, J, stick, dt, { head: true, arm: true })   J: his joints as V has them. The state is kept in m.u36
// HEAD: he looks where the stick sends him; standing, at the rim in front of him. The neck has a speed, a limit against the chest, and the head does not go round through his back.
// OFF ARM: upper arm, forearm and hand are three weights on springs, hung from the shoulder as it moves. One pull decides them: legs and trunk while he goes, a ready hand while he stands, the ball when a hand change is asked for.
// The arm that has the ball, or is to meet it, is V's; from loose to V's it goes over smoothly, and is there before the ball is.
'use strict';
const Up36 = Man => {
  const S = {
    rims: [[12.425, 3.05, 0], [-12.425, 3.05, 0]], rimSide: 1.1, eye: 0.06, down: 0.07, downRun: 0.09, half: 1.2, w: 18, most: 9.5, acc: 170, wPitch: 11, neck: 0.95, roll: 0.2, ballDown: 0.62, ballLook: 0.3,
    wArm: [10.5, 12, 14], follow: 0.75, pull: [0.9, 0.6], pullMost: 18,
    stand: { fl: -12, out: 15, el: 38, in: 0 }, ready: { fl: 4, out: 9, el: 72, in: -24 }, run: { fl: -15, out: 7, el: 56, in: -9 }, swing: 88, give: [2.8, 0.5], wide: [6, 28], tip: [1.1, 0.8, 1.1], swingEl: 0.55, elLeast: 18, elMost: 98, over: 0.3, thigh: 0.2
  };
  const R = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v, V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), mul = (a, k) => V(a.x * k, a.y * k, a.z * k), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), unit = a => { const l = len(a) || 1e-9; return V(a.x / l, a.y / l, a.z / l); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, turnY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return V(v.x * c + v.z * s, v.y, v.z * c - v.x * s); };
  const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x), spin = (v, w) => { const a = len(w); if (a < 1e-7) return v; const q = unit(w), c = Math.cos(a), s = Math.sin(a), x = cross(q, v), d = dot(q, v) * (1 - c); return V(v.x * c + x.x * s + q.x * d, v.y * c + x.y * s + q.y * d, v.z * c + x.z * s + q.z * d); },
    arc = (a, b) => { const x = cross(a, b), l = len(x); return l < 1e-6 ? V(0, 0, 0) : mul(x, Math.atan2(l, dot(a, b)) / l); };   // the turn that brings a to b
  const yawOf = J => Math.atan2(-(J.shL.z - J.shR.z), J.shL.x - J.shR.x), PARTS = [['sh', 'elbow'], ['elbow', 'wrist'], ['wrist', 'tip']], dirs = (J, n) => PARTS.map(([a, b]) => unit(sub(J[b + n], J[a + n])));
  const make = (m, J) => { const y = yawOf(J), arm = n => ({ role: '', d: dirs(J, n), v: [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)], off: null, sh: J['sh' + n], sv: V(0, 0, 0), sa: V(0, 0, 0) }), g = unit(sub(J.nose, J.head)); return { cy: y, y: Math.atan2(g.x, g.z), vy: 0, p: Math.asin(-g.y), vp: 0, side: 0, ball: 0, L: arm('L'), R: arm('R'), go: 0, rdy: 0 }; };

  function head(u, m, J, K, st, dt) {
    const b = m.ballOf, cy = yawOf(J), sp = Math.hypot(m.vx, m.vz), l = Math.hypot(st.x, st.z), I = u.info; const dc = wrap(cy - u.cy); u.cy = cy;
    let ty, tp; const go = smooth(l > 0.25 ? 1 : (sp - 0.8) / 1.2); u.go += (go - u.go) * (1 - Math.pow(0.5, dt / 0.05));
    if (l > 0.25) { ty = Math.atan2(st.x, st.z); u.last = ty; tp = S.down + (S.downRun - S.down) * clamp(sp / 4, 0, 1); }
    else if (sp > 0.9) { ty = Math.atan2(m.vx, m.vz); tp = S.downRun; }
    else { let best = null, bd = S.rimSide + (u.rim === undefined ? 0 : 0.25); S.rims.forEach((q, i) => { const a = Math.atan2(q[0] - J.head.x, q[2] - J.head.z), d = Math.abs(wrap(a - m.yaw)) + (u.rim === i ? 0 : 0.25); if (d < bd) { bd = d; best = [i, a, Math.atan2(q[1] - J.head.y, Math.hypot(q[0] - J.head.x, q[2] - J.head.z))]; } }); u.rim = best ? best[0] : undefined; ty = best ? best[1] : m.yaw; tp = S.down - (best ? 0.4 * Math.min(best[2], 0.3) : 0); }
    if (l > 0.25) u.rim = undefined;
    // the ball only when it nearly got away
    if (b.state === 'air' && (b.loose || b.n > 1 || b.t > 0.75 || b.m && b.m.far > 0.55) && m.t - (u.looked === undefined ? -9 : u.looked) > (u.ball > 0 ? -1 : 1)) { if (!(u.ball > 0)) u.since = m.t; u.ball = m.t - u.since < 0.5 ? S.ballLook : u.ball - dt; if (u.ball <= 0) u.looked = m.t; } else if (u.ball > 0) { u.ball -= dt; if (u.ball <= 0) { u.ball = 0; u.looked = m.t; } }
    if (u.ball > 0) { const d = sub(V(b.x, b.y, b.z), J.head); ty = Math.atan2(d.x, d.z); tp = Math.min(S.ballDown, Math.atan2(-d.y, Math.hypot(d.x, d.z)) * 0.7); I.ball = true; }
    // against the chest: the short way round, or, when it is nearly behind him, the way his body is about to turn
    let rt = wrap(ty - cy); if (Math.abs(rt) > 2.2) { const a = wrap(Man.ahead(m, 0.4).yaw - m.yaw); if (Math.abs(a) > (u.side ? 0.45 : 0.12)) u.side = Math.sign(a); else if (!u.side) u.side = Math.sign(rt); rt = Math.abs(rt) * u.side; } else u.side = 0;
    rt = clamp(rt, -S.half, S.half); const hr = wrap(u.y - cy);
    let a = S.w * S.w * (rt - hr) - 2 * S.w * (u.vy - 0.7 * dc / dt); a = clamp(a, -S.acc, S.acc); u.vy = clamp(u.vy + a * dt, -S.most, S.most); u.y += u.vy * dt; { const e = wrap(u.y - cy), x = Math.abs(e) - 1.4; if (x > 0) u.y -= Math.sign(e) * x; }
    { const w = S.wPitch; u.vp += (w * w * (tp - u.p) - 2 * w * u.vp) * dt; u.p += u.vp * dt; }
    const sy = Math.sin(u.y), c = Math.cos(u.y), sn = Math.sin(u.p), cp = Math.cos(u.p), f = V(sy * cp, -sn, c * cp), side = V(c, 0, -sy), T = unit(sub(J.neck, J.mid)); let up = V(sy * sn, cp, c * sn); up = unit(add(up, side, S.roll * dot(T, side)));
    // a neck bends back only so far against the trunk
    { const q = clamp(dot(up, T), -1, 1), a = Math.acos(q); if (a > S.neck) { const t = unit(add(up, T, -q)); up = add(mul(T, Math.cos(S.neck)), t, Math.sin(S.neck)); I.neck = a - S.neck; } }
    const g = unit(add(f, up, -dot(f, up))); K.head = add(J.neck, up, len(sub(J.head, J.neck))); K.nose = add(K.head, g, len(sub(J.nose, J.head)));
  }

  // where the arm would hang: from the shoulder line (F ahead, X out to this arm's side) and the plumb line
  const pose = (F, X, o) => { const fl = o.fl * R, el = o.el * R, ou = o.out * R, i = o.in * R, q = (a, s) => V(F.x * Math.sin(a) * Math.cos(s) + X.x * Math.sin(s), -Math.cos(a) * Math.cos(s), F.z * Math.sin(a) * Math.cos(s) + X.z * Math.sin(s)); return [q(fl, ou), q(fl + el, i), q(fl + el * 1.12, i * 0.8)]; }, mixP = (a, b, k) => { const o = {}; for (const n in a) o[n] = a[n] + (b[n] - a[n]) * k; return o; };
  const seg = (p, a, b) => { const d = sub(b, a), t = clamp(dot(sub(p, a), d) / (dot(d, d) || 1e-9), 0, 1); return sub(p, add(a, d, t)); };
  function arms(u, m, J, K, dt, dyaw) {
    const b = m.ballOf, ballArm = (b.state === 'hand' ? b.hand : b.to) > 0 ? 'L' : 'R', sp = Math.hypot(m.vx, m.vz), y = yawOf(J), F = V(Math.sin(y), 0, Math.cos(y)), run = smooth((sp - 0.5) / 2), trunk = sub(J.neck, J.pelvis), lean = Math.atan2(dot(trunk, F), trunk.y) / R;
    { const k = 1 - Math.pow(0.5, dt / 0.5); u.slow = u.slow === undefined ? lean : u.slow + (lean - u.slow) * k; } const dev = clamp(lean - u.slow, -14, 14);
    u.spin = (u.spin || 0) + (Math.abs(dyaw) / dt - (u.spin || 0)) * (1 - Math.pow(0.5, dt / 0.06));
    u.rdy += ((b.want ? 1 : 0) - u.rdy) * (1 - Math.pow(0.5, dt / 0.07));
    for (const n of ['L', 'R']) { const A = u[n], sg = n === 'L' ? 1 : -1, o = n === 'L' ? 'R' : 'L', mine = dirs(J, n), was = A.d, sh = J['sh' + n];
      // how the shoulder is thrown about
      { const v = mul(sub(sh, A.sh), 1 / dt), k = 1 - Math.pow(0.5, dt / 0.03), a = mul(sub(v, A.sv), 1 / dt); A.sh = sh; A.sv = v; A.sa = add(A.sa, sub(a, A.sa), A.first ? k : 0); A.first = true; }
      const role = n === ballArm ? 'ball' : 'off';
      const left = b.state === 'air' ? b.m ? Math.max(b.m.t * 0.85, dt) : S.over : 0.06;
      if (role !== A.role) { if (A.role && role === 'ball') { const T = clamp(left, 0.06, S.over); A.off = { x: 0, r: 1 / T, T, o: A.d.map((d, i) => arc(mine[i], d)), v: A.v.map((v, i) => cross(A.d[i], sub(v, mul(sub(mine[i], (A.m || mine)[i]), 1 / dt)))) }; } else if (A.role) A.off = null; A.role = role; }
      if (role === 'ball') { let d = mine;   // from where it is, with the speed it has, over to V's arm, in the time the ball leaves
        if (A.off) { const q = A.off, want = (1 - q.x) / clamp(left, 0.03, S.over); q.r += clamp(want - q.r, -300 * dt, 300 * dt); q.x += q.r * dt; if (q.x >= 1) A.off = null; else { const x = q.x, h0 = 1 - 10 * x ** 3 + 15 * x ** 4 - 6 * x ** 5, h1 = (x - 6 * x ** 3 + 8 * x ** 4 - 3 * x ** 5) * q.T; d = mine.map((w, i) => spin(w, add(mul(q.o[i], h0), q.v[i], h1))); u.info.blend = h0; } }
        A.v = d.map((w, i) => mul(sub(w, was[i]), 1 / dt)); A.d = d; A.m = mine; if (!A.off) continue; }
      else { const X = V(F.z * sg, 0, -F.x * sg), foot = dot(sub(J['ankle' + n], J['ankle' + o]), F) / 2, sw = -S.swing * foot * clamp(sp / 1.2, 0, 1), fl = S.run.fl - 0.9 * lean + sw;
        let P = mixP(Object.assign({}, S.stand, { fl: S.stand.fl - S.give[0] * dev, el: S.stand.el + S.give[1] * dev }), Object.assign({}, S.run, { fl, el: clamp(S.run.el + S.swingEl * sw, S.elLeast, S.elMost) }), run); P = mixP(P, S.ready, u.rdy * 0.85);
        { const tip = clamp((Math.asin(clamp(dot(unit(sub(J['sh' + n], J['sh' + o])), V(0, 1, 0)), -1, 1)) - 0.4 * Math.asin(clamp(dot(unit(trunk), X), -1, 1))) / R, -15, 38); P.out += S.tip[0] * tip + Math.min(S.wide[1], S.wide[0] * Math.max(0, u.spin - 1.5)); P.in += S.tip[1] * tip; P.el += S.tip[2] * tip * (1 - run) * (1 - u.rdy); }   // tips he over to the ball, the free arm goes out against it, and in a quick turn too
        { const a = pose(F, X, P), p = add(add(add(sh, a[0], len(sub(J['elbow' + n], sh))), a[1], len(sub(J['wrist' + n], J['elbow' + n]))), a[2], 0.09), d = seg(p, J['hip' + n], J['knee' + n]), miss = S.thigh - len(d); if (miss > 0) { P.out += 70 * miss; P.in += 90 * miss; } }
        const T = pose(F, X, P); { const d = sub(V(b.x, b.y, b.z), J['wrist' + n]); T[2] = unit(add(T[2], unit(d), 0.22)); }
        const L = [0.33, 0.27, 0.2]; let push = mul(A.sa, -1); { const q = len(push); if (q > S.pullMost) push = mul(push, S.pullMost / q); }
        A.d = A.d.map((d0, i) => { let d = turnY(d0, S.follow * dyaw), v = turnY(A.v[i], S.follow * dyaw); const w = S.wArm[i]; let a = add(mul(sub(T[i], d), w * w), v, -2 * w * 0.85); if (i < 2) { const p = add(push, d, -dot(push, d)); a = add(a, p, S.pull[i] / L[i]); } v = add(v, a, dt); v = add(v, d, -dot(v, d)); d = unit(add(d, v, dt)); A.v[i] = v; return d; });
        A.m = mine; }
      const E = K['elbow' + n] = add(sh, A.d[0], len(sub(J['elbow' + n], sh))), W = K['wrist' + n] = add(E, A.d[1], len(sub(J['wrist' + n], J['elbow' + n]))); K['tip' + n] = add(W, A.d[2], len(sub(J['tip' + n], J['wrist' + n]))); }
  }
  function go(m, J, st, dt, o) { if (!o || !o.head && !o.arm) return J; const u = m.u36 = m.u36 || make(m, J); u.info = {}; const K = Object.assign({}, J), y = yawOf(J), dyaw = u.ay === undefined ? 0 : wrap(y - u.ay); u.ay = y; if (o.head) head(u, m, J, K, st, dt); if (o.arm) arms(u, m, J, K, dt, dyaw); return K; }
  return { go, S };
};
if (typeof module !== 'undefined') module.exports = Up36;
