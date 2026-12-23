// ball.js: a ball for Trial A's man. He moves exactly as he does without it; the ball is a real ball and the arm (then the shoulder, then the trunk) is worked out to it. Works in the page and in node.
//   const b = Ball.make(m, J); const K = Ball.step(b, m, J, stick, dt) -> his joints with the ball arm on the ball. Ball.swap(b): the other hand. b.x b.y b.z: the ball's middle. b.info: for the numbers
// The ball is in one of two states. HAND: it goes from where it was met, up and down again, to where it is let go, as a hand moves it (one smooth push). AIR: it falls and bounces, nothing else, but for the helps named STEER.
'use strict';
const Ball = (() => {
  const M = typeof module !== 'undefined' ? require('./inject.js').Man : Man, L = M.LEN, UA = L.elbowL, FA = L.wristL, HA = L.tipL / 2;
  const S = {
    g: 9.81, e: 0.8, r: 0.12,                       // the game's own ball (src/tuning.js: gravity, restitution, ballRadius)
    reach: 0.955,                                   // how much of his arm he uses before the shoulder follows
    outGo: 0.10, aheadGo: 0.30, lowGo: 0.52,        // where he lets go, from the shoulder: to the side, ahead; the ball no lower than this
    outMet: 0.16, aheadMet: 0.16, met: [0.62, 0.98], metUnder: 0.62, upMet: 2.0,   // where he meets it: to the side, ahead; how high (this far under the shoulder, between the two); how fast it still rises
    hold: 0.36, holdLeast: 0.2, holdMost: 0.72, afterFoot: 0.03, wFoot: 45, wHold: 5, wArm: 0.6, wLeg: 60, wOver: 30,   // the push waits for the other foot's landing: the bounce comes this long after it
    leg: 0.21, clear: 0.32, under: 0.3, elbow: 14, early: 0.16, most: 0.34, bounceSteer: 1.4, airSteer: 40, lean: 0.62, leanHalf: 0.045, over: 0.28, handAcc: 110, pushAcc: 160, brake: 55
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), unit = a => { const l = len(a) || 1e-9; return V(a.x / l, a.y / l, a.z / l); }, cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const N = h => h > 0 ? 'L' : 'R', spin = (v, w) => { const a = len(w); if (a < 1e-7) return v; const u = unit(w), c = Math.cos(a), s = Math.sin(a), x = cross(u, v), d = dot(u, v) * (1 - c); return V(v.x * c + x.x * s + u.x * d, v.y * c + x.y * s + u.y * d, v.z * c + x.z * s + u.z * d); };
  const at = (A, p, out, fw, y) => V(p.x + out * Math.cos(A.yaw) + fw * Math.sin(A.yaw), y, p.z - out * Math.sin(A.yaw) + fw * Math.cos(A.yaw));   // from p: to his left, ahead
  const segD = (p, a, b) => { const d = sub(b, a), t = clamp(dot(sub(p, a), d) / (dot(d, d) || 1e-9), 0, 1); return len(sub(p, add(a, d, t))); };
  // the palm lies on the ball from above, a little from his own side of it
  const palmOn = (b, sh) => { const d = V(sh.x - b.x, 0, sh.z - b.z), l = Math.hypot(d.x, d.z) || 1e-6, k = 0.4 * Math.min(1, l / 0.25), n = unit(V(d.x / l * k, 1, d.z / l * k)); return { n, p: add(b, n, S.r) }; };
  function make(m, J, hand = -1) { const A = M.ahead(m, 0), sh = J['sh' + N(hand)], b = at(A, sh, hand * 0.1, 0.3, 0.9), P = palmOn(b, sh); return { x: b.x, y: b.y, z: b.z, vx: 0, vy: 0, vz: 0, hand, to: hand, state: 'hand', t: 0, T: 0.4, plan: null, look: 0, p: P.p, pv: V(0, 0, 0), gap: V(0, 0, 0), w: V(0, 0, 0), wv: V(0, 0, 0), want: false, info: {}, turn: [0, 0, 0, 1], sp: V(0, 0, 0), log: [], free: null }; }
  const swap = b => { if (b.want) b.want = false; else b.want = true; b.look = 0; };

  // where the ball is t on, if nobody touches it
  function fly(b, t) { let y = b.y, v = b.vy, s = 0, n = 0; while (n < 6) { const q = Math.sqrt(Math.max(0, v * v + 2 * S.g * Math.max(0, y - S.r))), td = (v + q) / S.g; if (s + td > t) break; s += td; y = S.r; v = q * S.e; n++; if (v < 0.3) return { x: b.x + b.vx * t, y: S.r, z: b.z + b.vz * t, vy: 0, n }; } const u = t - s; return { x: b.x + b.vx * t, y: y + v * u - 0.5 * S.g * u * u, z: b.z + b.vz * t, vy: v - S.g * u, n }; }

  // a push from height a that comes back up to height c still rising at vu: how fast down, how long to the floor, how long in all
  const push = (a, c, vu) => { let u = Math.sqrt(vu * vu + 2 * S.g * Math.max(0, c - S.r)), i = u / S.e, d2 = i * i - 2 * S.g * Math.max(0, a - S.r); if (d2 < 1) { d2 = 1; i = Math.sqrt(1 + 2 * S.g * Math.max(0, a - S.r)); u = i * S.e; vu = Math.sqrt(Math.max(0, u * u - 2 * S.g * (c - S.r))); } const vd = Math.sqrt(d2), td = (i - vd) / S.g; return { vd, td, T: td + (u - vu) / S.g }; };
  const arm = () => (UA + FA + HA) * S.reach;

  // THE PLAN while it is in the hand: when to let go, where, and to where it goes. Tried against where his body, feet and own arm will be
  function plan(b, m) {
    const h = b.hand, to = b.want ? -h : h, cross_ = to !== h, best = { c: 1e9 }, lo = cross_ ? Math.max(0.09, 0.14 - b.t) : Math.max(0.04, S.holdLeast - b.t), hi = Math.max(lo + 0.01, cross_ ? lo + 0.22 : S.holdMost - b.t), slow = Math.hypot(m.vx, m.vz) < 1;
    const land = []; { let was = M.ahead(m, 0).down; const bit = h > 0 ? 2 : 1; for (let t = 1 / 60; t < hi + 0.25; t += 1 / 60) { const A = M.ahead(m, t); if (A.past) break; if (A.down & bit && !(was & bit)) land.push(t); was = A.down; } }
    const step = Math.max(1 / 60, (hi - lo) / 14);
    for (let t = lo; t <= hi + 1e-6; t += step) {
      const A = M.ahead(m, t), sh = A.p('sh' + N(h)), rec = A.p('palm' + N(h));
      for (const [io, ia] of cross_ ? [[-0.12, 0.08], [-0.05, 0.16], [0.03, 0], [-0.1, 0.27]] : [[0, 0], [0.1, -0.08], [-0.05, 0.12]]) {
        const out = h * (S.outGo + io), fw = S.aheadGo + ia, R = arm(), y = Math.max(S.lowGo, sh.y - Math.sqrt(Math.max(0.05, R * R - out * out - fw * fw)) - S.r * 0.95), go = at(A, sh, out, fw, y);
        // where it comes back
        const c0 = M.ahead(m, t + 0.33), s2 = c0.p('sh' + N(to)), hc = clamp(s2.y - S.metUnder, S.met[0], S.met[1]) - (cross_ ? 0.12 : 0), F = push(y, hc, cross_ ? 1.2 : S.upMet), C = M.ahead(m, t + F.T), sc = C.p('sh' + N(to));
        for (const jo of cross_ ? [0, 0.08, 0.16] : [0, 0.12, 0.22]) for (const ja of cross_ ? [0, 0.14] : [0]) {
          const ct = at(C, sc, to * (S.outMet + jo - (cross_ ? 0.08 : 0)), S.aheadMet + (cross_ ? 0.06 : 0) + ja, hc), vx = (ct.x - go.x) / F.T, vz = (ct.z - go.z) / F.T; let c = 0;
          const tb = t + F.td; if (land.length) { let d = 9; for (const l of land) d = Math.min(d, Math.abs(tb - l - S.afterFoot)); c += (cross_ ? 0.15 : 1) * S.wFoot * Math.min(0.02, d * d); } { const d = b.t + t - S.hold; c += cross_ ? 1.6 * (t - lo) + ja : (slow || !land.length ? S.wHold * 3 : S.wHold) * d * d; }
          c += (cross_ ? 0 : S.wArm) * len(sub(go, V(rec.x, rec.y - S.r, rec.z))) ** 2 + jo * 0.7 + Math.abs(ia) * 0.3 + Math.abs(io) * 0.3;
          for (let k = 1; k < 9; k++) { const u = F.T * k / 9, p = u < F.td ? V(go.x + vx * u, go.y - F.vd * u - 4.905 * u * u, go.z + vz * u) : (() => { const w = u - F.td, v0 = (F.vd + S.g * F.td) * S.e; return V(go.x + vx * u, S.r + v0 * w - 4.905 * w * w, go.z + vz * u); })(), E = M.ahead(m, t + u); for (const q of 'LR') { const kn = E.p('knee' + q), an = E.p('ankle' + q), d = Math.min(segD(p, kn, an), segD(p, an, E.p('tiptoe' + q)), segD(p, E.p('hip' + q), kn)); if (d < S.leg) c += (cross_ ? 2 : 1) * S.wLeg * (S.leg - d) ** 2; } if (c > best.c) break; }
          if (c < best.c) Object.assign(best, { c, t, go, v: V(vx, -F.vd, vz), T: F.T, to, tb, foot: land.length ? land.reduce((a, l) => Math.abs(tb - l) < Math.abs(tb - a) ? l : a) - tb : null });
        }
      }
    }
    return best;
  }
  // WHERE HE MEETS IT while it is in the air: the moment at which it costs his arm and trunk least
  function meet(b, m, first) {
    const nm = N(b.to), R = arm(); let best = { c: 1e9 }; const h = 1 / 60;
    for (let t = h; t < 1.1; t += h) {
      const f = fly(b, t); if (f.n + b.n < 1 || f.y < 0.34) continue; const A = M.ahead(m, t), sh = A.p('sh' + nm); if (f.y > sh.y - 0.2) continue;
      const P = palmOn(f, sh), over = Math.max(0, len(sub(P.p, sh)) - R), hc = clamp(sh.y - S.metUnder, S.met[0], S.met[1]), dx = f.x - A.x, dz = f.z - A.z, fw = dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw), out = (dx * Math.cos(A.yaw) - dz * Math.sin(A.yaw)) * b.to, ar = len(sub(P.p, b.p)) / t;
      let c = S.wOver * over * over + 1.5 * (f.y - hc) ** 2 + 0.7 * t + (f.vy < 0 ? 0.15 : 0) + (f.n + b.n > 1 ? 0.5 : 0) + 4 * Math.max(0, 0.02 - fw) ** 2 + 3 * Math.max(0, 0.08 - out) ** 2 + 0.05 * Math.max(0, ar - 5) ** 2;
      if (b.m && Math.abs(b.m.t - t) < 0.02) c -= 0.03; if (c < best.c) best = { c, t, over, sh, f, A, P };
    }
    return best.c < 1e9 ? best : null;
  }
  // the smooth way from here to there in the time left (one curve of the third order): what the hand has to do now
  const drive = (p, v, q, w, t, most) => { const k = 6 / (t * t), a = V(0, 0, 0); for (const c of 'xyz') a[c] = k * (q[c] - p[c]) - (4 * v[c] + 2 * w[c]) / t; const l = len(a); return l > most ? V(a.x * most / l, a.y * most / l, a.z * most / l) : a; };

  function step(b, m, J, dt) {
    b.t += dt; b.look -= dt; const I = b.info = { state: b.state, steer: 0 }; let K;
    const nm = N(b.state === 'hand' ? b.hand : b.to), sh = J['sh' + nm];
    if (b.state === 'hand') {
      if (b.plan) b.plan.t -= dt; if (!b.plan || b.look <= 0 && b.plan.t > 0.05 || b.lx !== m.c || !b.plan.t) { if (!b.plan || b.plan.t > 0.045) { b.plan = plan(b, m); } b.look = 0.05; b.lx = m.c; }
      const p = b.plan, q = V(b.x, b.y, b.z), v = V(b.vx, b.vy, b.vz), a = drive(q, v, p.go, p.v, Math.max(p.t, 0.009), S.pushAcc);
      // not through his own chest, nor up at his shoulder, nor out of his arm's length: held off all three, softly
      { const cx = (J.pelvis.x + J.mid.x) / 2, cz = (J.pelvis.z + J.mid.z) / 2, dx = b.x - cx, dz = b.z - cz, d = Math.hypot(dx, dz) || 1e-6, o = S.clear - d; if (o > 0) { const k = 700 * o - 24 * Math.min(0, ((b.vx - m.vx) * dx + (b.vz - m.vz) * dz) / d); a.x += dx / d * k; a.z += dz / d * k; } const u = b.y - (sh.y - S.under); if (u > 0) a.y -= 700 * u + 24 * Math.max(0, b.vy); const f = V(b.x - sh.x, b.y - sh.y, b.z - sh.z), l = len(f), far = l - arm() - S.r - 0.06; if (far > 0) { const k = 900 * far + 24 * Math.max(0, ((b.vx - m.vx) * f.x + b.vy * f.y + (b.vz - m.vz) * f.z) / l); a.x -= f.x / l * k; a.y -= f.y / l * k; a.z -= f.z / l * k; } }
      b.vx += a.x * dt; b.vy += a.y * dt; b.vz += a.z * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (p.t <= dt) { // let go: from here it is a real ball
        const s = p.to === b.hand ? 0 : 1; const F = p; b.vx = F.v.x; b.vy = F.v.y; b.vz = F.v.z; b.log.push({ t: m.t, k: 'go', hand: b.hand, to: p.to, held: b.t, y: b.y }); b.state = I.state = 'air'; b.to = p.to; if (s) b.want = false; b.n = 0; b.t = 0; b.m = null; b.look = 0; b.free = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz }; b.goHand = b.hand; }
    } else {
      // the ball that nobody helps, beside ours, for the numbers
      for (const o of [b, b.free]) { o.vy -= S.g * dt; o.x += o.vx * dt; o.y += (o.vy + 0.5 * S.g * dt) * dt; o.z += o.vz * dt; if (o.y < S.r && o.vy < 0) { const vi = o.vy; o.y = S.r + (S.r - o.y) * S.e; o.vy = -vi * S.e; if (o === b) { b.n++; I.bounce = true; b.look = 0; b.log.push({ t: m.t, k: 'floor', hand: b.to, n: b.n }); } } }
      if (b.lx !== m.c) b.look = 0; b.lx = m.c; if (b.m) b.m.t -= dt;
      if (b.look <= 0) { b.m = meet(b, m); b.look = 0.03; }
      // STEER: out of reach even so? At the floor its spin may send it on another way (as much as a spinning ball can take), and as a last help it bends in the air
      const M_ = b.m; if (M_ && M_.over > S.over) { const g = sub(M_.P.p, M_.sh), l = Math.hypot(g.x, g.z) || 1, need = M_.over - S.over * 0.7, ux = -g.x / l, uz = -g.z / l;
        if (I.bounce) { const d = Math.min(S.bounceSteer, need / Math.max(0.12, M_.t)); b.vx += ux * d; b.vz += uz * d; I.kick = d; b.look = 0; }
        else if (b.n) { const d = Math.min(S.airSteer, 2 * need / Math.max(0.02, M_.t * M_.t)); b.vx += ux * d * dt; b.vz += uz * d * dt; I.steer = d; } }
      I.stray = Math.hypot(b.x - b.free.x, b.y - b.free.y, b.z - b.free.z);
      if (b.m && b.m.t <= dt && b.n && len(sub(b.p, sh)) - arm() > S.most) { b.m = null; b.look = 0; }   // not in reach after all: it stays a loose, bouncing ball until it is
      if (b.m && b.m.t <= dt && b.n) { // his hand is on it
        b.hand = b.to; b.state = 'hand'; const P = palmOn(b, sh); b.gap = sub(b.p, P.p); b.log.push({ t: m.t, k: 'met', hand: b.hand, y: b.y, vy: b.vy, gap: len(b.gap), air: b.t, n: b.n, stray: I.stray }); I.met = true; b.t = 0; b.plan = null; b.look = 0; }
    }
    // THE PALM: on the ball, or on its way to where it will meet it
    const h = b.state === 'hand' ? b.hand : b.to, n2 = N(h), s2 = J['sh' + n2];
    if (b.state === 'hand') { const P = palmOn(b, s2), k = Math.pow(0.5, dt / 0.02), o = b.p; b.gap = V(b.gap.x * k, b.gap.y * k, b.gap.z * k); b.p = add(P.p, b.gap); b.n3 = P.n; b.pv = V((b.p.x - o.x) / dt, (b.p.y - o.y) / dt, (b.p.z - o.z) / dt); }
    else {
      if (b.goHand !== b.to) { b.goHand = b.to; b.old = { p: b.p, w: 1 }; b.p = palmAt(J, n2); b.pv = b.lp ? V((b.p.x - b.lp[n2].x) / dt, (b.p.y - b.lp[n2].y) / dt, (b.p.z - b.lp[n2].z) / dt) : V(m.vx, 0, m.vz); }
      if (b.m) { const q = b.m, body = V(m.vx, 0, m.vz), rel = b.pv.y; let a = drive(b.p, b.pv, q.P.p, V(b.vx * 0.8, Math.max(-1, q.f.vy * 0.75), b.vz * 0.8), Math.max(q.t, 0.03), S.handAcc); if (rel < -0.6 && b.t < 0.12) a = V(a.x, Math.max(a.y, S.brake), a.z); b.pv = add(b.pv, a, dt); b.p = add(b.p, b.pv, dt); const P = palmOn(b, s2); b.n3 = P.n; const d = sub(b.p, V(b.x, b.y, b.z)), l = len(d); if (l < S.r) b.p = add(b.p, unit(d), S.r - l); }
    }
    K = bend(b, m, J, h, dt); b.lp = { L: palmAt(J, 'L'), R: palmAt(J, 'R') };
    // it turns: rolling out of the hand, on over the floor
    { const w = b.state === 'air' ? V(b.vz / S.r * 0.8, 0, -b.vx / S.r * 0.8) : V(0, 0, 0), k = 1 - Math.pow(0.5, dt / 0.05); b.sp = add(b.sp, sub(w, b.sp), k); const a = len(b.sp) * dt / 2, u = unit(b.sp), s = Math.sin(a), c = Math.cos(a), [x, y, z, q] = b.turn, X = u.x * s, Y = u.y * s, Z = u.z * s, r = [c * x + X * q + Y * z - Z * y, c * y - X * z + Y * q + Z * x, c * z + X * y - Y * x + Z * q, c * q - X * x - Y * y - Z * z], l = Math.hypot(...r); b.turn = r.map(v => v / l); }
    const palm = palmAt(K, n2); I.palm = palm; I.hand = h; I.apart = len(sub(palm, V(b.x, b.y, b.z))) - S.r; return K;
  }
  const palmAt = (J, n) => V((J['wrist' + n].x + J['tip' + n].x) / 2, (J['wrist' + n].y + J['tip' + n].y) / 2, (J['wrist' + n].z + J['tip' + n].z) / 2);

  /* THE BODY TO THE BALL: the trunk turns over the hips as little as brings the shoulder near enough, then the arm */
  const UPPER = ['spine', 'mid', 'neck', 'chest', 'head', 'nose', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR'], ABOVE = { pelvis: UPPER, spine: UPPER.slice(1), mid: UPPER.slice(2) }, STIFF = { head: 1, nose: 1 };
  function lean(J, w) { const K = Object.assign({}, J); if (len(w) < 1e-6) return K; const t = V(w.x / 3, w.y / 3, w.z / 3), hd = sub(J.head, J.neck), ns = sub(J.nose, J.head); for (const o of ['pelvis', 'spine', 'mid']) { const c = K[o]; for (const k of ABOVE[o]) K[k] = add(c, spin(sub(K[k], c), t)); } K.head = add(K.neck, hd); K.nose = add(K.head, ns); return K; }
  function bend(b, m, J, h, dt) {
    const n = N(h), R = arm(), q = b.state === 'air' && b.n && b.m && b.m.t < S.early ? b.m : null; let T = b.p; const E = T;
    if (q) { const s0 = J['sh' + n], d = sub(q.P.p, q.sh); if (len(d) > len(sub(E, s0))) T = add(s0, d); }   // the shoulder goes ahead of the hand: it is there when the ball comes
    let w = V(0, 0, 0), K = J;
    for (let i = 0; i < 5; i++) { const s = K['sh' + n], d = sub(T, s), l = len(d), o = l - R; if (o < 0.002) break; const a = sub(s, K.pelvis), x = cross(a, d), q = len(x) / (l * dot(a, a)); if (q < 1e-4) break; w = add(w, unit(x), Math.min(0.4, o * 1.35 / Math.max(0.3, len(x) / l) )); const wl = len(w); if (wl > S.lean) { w = V(w.x * S.lean / wl, w.y * S.lean / wl, w.z * S.lean / wl); K = lean(J, w); break; } K = lean(J, w); }
    // it comes and goes smoothly, in his own frame
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw), lw = V(w.x * c - w.z * s, w.y, w.x * s + w.z * c); { const y = 2 * 0.693 / S.leanHalf, e = Math.exp(-y * dt); for (const k of 'xyz') { const x = b.w[k] - lw[k], j = b.wv[k] + x * y; b.w[k] = lw[k] + e * (x + j * dt); b.wv[k] = e * (b.wv[k] - j * y * dt); } }
    K = lean(J, V(b.w.x * c + b.w.z * s, b.w.y, -b.w.x * s + b.w.z * c)); b.info.lean = len(b.w);
    // the hand that had the ball goes back to what his recording does with it
    if (b.old) { b.old.w -= dt / 0.28; if (b.old.w <= 0) b.old = null; }
    for (const [g, tgt, k] of [[n, E, 1], ...(b.old ? [[n === 'L' ? 'R' : 'L', null, 0]] : [])]) {
      if (k) { const was = b.has === n ? 1 : b.sw || 0; b.sw = Math.min(1, (b.has === n ? b.sw === undefined ? 1 : b.sw : 0) + dt / 0.12); b.has = n; armTo(K, J, g, tgt, b.n3 || V(0, 1, 0), m, h, b, dt); }
      else { const u = b.old.w, e = u * u * (3 - 2 * u), own = palmAt(K, g); b.old.p = add(b.old.p, V(m.vx, 0, m.vz), dt); armTo(K, J, g, add(own, sub(b.old.p, own), e), null, m, -h, b, dt, e); } }
    return K;
  }
  function armTo(K, J, n, palm, nor, m, side, b, dt, e = 1) {
    const s = K['sh' + n], own = unit(sub(K['tip' + n], K['wrist' + n])), c = Math.cos(m.yaw), z = Math.sin(m.yaw); let hd = own;
    if (nor) { let f = sub(palm, s); f = add(f, V(z, 0, c), 0.35); f = V(f.x, f.y * 0.3, f.z); hd = add(f, nor, -dot(f, nor)); hd = unit(hd); }
    let wr = add(palm, hd, -HA), d = sub(wr, s), l = len(d); const most = (UA + FA) * 0.992; if (nor) for (let k = 0.1, h0 = hd, line = unit(sub(palm, s)); l > most && k < 1.05; k += 0.1) { hd = unit(add(V(h0.x * (1 - k), h0.y * (1 - k), h0.z * (1 - k)), line, k)); wr = add(palm, hd, -HA); d = sub(wr, s); l = len(d); }   // at full stretch the hand reaches on in line with the arm
    if (l > most) { wr = add(s, d, most / l); d = sub(wr, s); l = most; }
    if (l < 0.12) { d = V(d.x, d.y - 0.12, d.z); l = len(d); wr = add(s, d); }
    const u = unit(d), el = sub(K['elbow' + n], s); let p = add(unit(el), V(c * side * 0.45 - z * 0.5, -0.1, -z * side * 0.45 - c * 0.5), nor ? 1 : 0.2); p = unit(add(p, u, -dot(p, u)));
    // the elbow swings round the arm no faster than an elbow can
    { const o = (b.pole = b.pole || {})[n], fresh = o && m.t - o.t < 0.05; let w = fresh ? V(o.x * c + o.z * z, o.y, -o.x * z + o.z * c) : unit(el); w = add(w, u, -dot(w, u)); if (len(w) > 0.05) { w = unit(w); const x = cross(w, p), g = Math.atan2(dot(x, u), dot(w, p)); p = spin(w, V(u.x * clamp(g, -S.elbow * dt, S.elbow * dt), u.y * clamp(g, -S.elbow * dt, S.elbow * dt), u.z * clamp(g, -S.elbow * dt, S.elbow * dt))); } b.pole[n] = { x: p.x * c - p.z * z, y: p.y, z: p.x * z + p.z * c, t: m.t }; }
    const ca = clamp((UA * UA + l * l - FA * FA) / (2 * UA * l), -1, 1), sa = Math.sqrt(1 - ca * ca);
    K['elbow' + n] = add(add(s, u, UA * ca), p, UA * sa); K['wrist' + n] = wr; K['tip' + n] = add(wr, hd, 2 * HA); if (e < 0.5) { const k = e * 2, o = add(s, el), q = K['elbow' + n]; K['elbow' + n] = add(s, unit(sub(add(o, sub(q, o), k), s)), UA); }
  }
  return { make, step, swap, S, fly, palmAt };
})();
if (typeof module !== 'undefined') module.exports = Ball;
