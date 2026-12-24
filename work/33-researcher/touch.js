// touch.js: the ball, and the ONE owner of his upper body, for the man made of players (player-man.js). Works in the page and in node.
//   const T = TouchOf(Man), b = T.make(m, J);  each step: J = T.go(b, m, stick, dt);  T.swap(b): the other hand
// The recording holds his trunk, shoulders and both arms as one picture. The ball goes with the recorded palm and is pushed when and where the recorded hand pushes; from there to the next touch it is a free ball (gravity, the floor, nothing else but T.S.spin and T.S.air, counted).
// What is ours: how hard and which way it is pushed, so that it comes up where the recorded hand will be; the recording is played a little slower or faster (S.rate) so that hand and ball are there together; and the palm is moved off the recorded one by b.r, which has speed and never leaps.
'use strict';
const TouchOf = Man => {
  const L = Man.LEN, UA = L.elbowL, FA = L.wristL, HA = L.tipL / 2, B = Man.balls, FPS = B.FPS;
  const S = { g: 9.81, e: 0.8, r: 0.12, grip: 0.135, rate: [0.72, 1.3], rateHalf: 0.03, half: 0.05, lay: 7, pushT: 0.13, vd: [2.2, 6.5], high: 1.2, pushV: 3.5, metLow: 0.42, spin: 1, air: 30, back: 90, reach: 0.97, lean: 0.35, leanHalf: 0.05, handHalf: 0.022, elbow: 14, hold: 0.95 };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), mul = (a, k) => V(a.x * k, a.y * k, a.z * k), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), unit = a => { const l = len(a) || 1e-9; return V(a.x / l, a.y / l, a.z / l); }, cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const spin = (v, w) => { const a = len(w); if (a < 1e-7) return v; const u = unit(w), c = Math.cos(a), s = Math.sin(a), x = cross(u, v), d = dot(u, v) * (1 - c); return V(v.x * c + x.x * s + u.x * d, v.y * c + x.y * s + u.y * d, v.z * c + x.z * s + u.z * d); };
  const toward = (u, w, most) => { const a = Math.acos(clamp(dot(u, w), -1, 1)); if (a <= most) return w; let x = cross(u, w); if (len(x) < 1e-5) x = V(-u.z, 0, u.x + 1e-3); return unit(spin(u, mul(unit(x), most))); };
  const N = h => h > 0 ? 'L' : 'R', out = (v, y) => V(v.x * Math.cos(y) + v.z * Math.sin(y), v.y, -v.x * Math.sin(y) + v.z * Math.cos(y)), inn = (v, y) => V(v.x * Math.cos(y) - v.z * Math.sin(y), v.y, v.x * Math.sin(y) + v.z * Math.cos(y));   // from the frame of his hips to the world, and back
  const palmOf = (J, n) => V((J['wrist' + n].x + J['tip' + n].x) / 2, (J['wrist' + n].y + J['tip' + n].y) / 2, (J['wrist' + n].z + J['tip' + n].z) / 2);
  const layAt = f => V(B.LAY[f * 3], B.LAY[f * 3 + 1], B.LAY[f * 3 + 2]);
  function fly(b, t) { let y = b.y, v = b.vy, s = 0, n = 0; while (n < 6) { const q = Math.sqrt(Math.max(0, v * v + 2 * S.g * Math.max(0, y - S.r))), td = (v + q) / S.g; if (s + td > t) break; s += td; y = S.r; v = q * S.e; n++; if (v < 0.3) return { x: b.x + b.vx * t, y: S.r, z: b.z + b.vz * t, vy: 0, n }; } const u = t - s; return { x: b.x + b.vx * t, y: y + v * u - S.g / 2 * u * u, z: b.z + b.vz * t, vy: v - S.g * u, n }; }
  // let go at height a, met at height c after T: how fast down. If that cannot be, the nearest that can, and how long it then takes
  function push(a, c, T) { const q = v => { const i = Math.sqrt(v * v + 2 * S.g * Math.max(0, a - S.r)), u = i * S.e, h = Math.max(0, c - S.r), k = u * u - 2 * S.g * h; return { v, T: (i - v) / S.g + (k > 0 ? (u - Math.sqrt(k)) / S.g : u / S.g), ok: k > 0, vu: Math.sqrt(Math.max(0, k)) }; }; let lo = S.vd[0], hi = S.vd[1]; while (lo < hi && !q(lo).ok) lo += 0.05; if (q(lo).T <= T) return q(lo); if (q(hi).T >= T) return q(hi); for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; q(m).T > T ? lo = m : hi = m; } return q((lo + hi) / 2); }
  // to be at q with speed w after t: the smoothest way there
  const drive = (p, v, q, w, t, most) => { const k = 6 / (t * t), a = V(0, 0, 0); for (const c of 'xyz') a[c] = k * (q[c] - p[c]) - (4 * v[c] + 2 * w[c]) / t; const l = len(a); return l > most ? mul(a, most / l) : a; };
  // one step of dt on the smoothest way from p, v to q, w in t: it is there exactly then
  const way = (p, v, q, w, t, dt) => { t = Math.max(t, dt); const s = dt / t, s2 = s * s, s3 = s2 * s, a = 2 * s3 - 3 * s2 + 1, b = (s3 - 2 * s2 + s) * t, c = -2 * s3 + 3 * s2, d = (s3 - s2) * t, a1 = (6 * s2 - 6 * s) / t, b1 = 3 * s2 - 4 * s + 1, d1 = 3 * s2 - 2 * s, r = {}, u = {}; for (const k of 'xyz') { r[k] = a * p[k] + b * v[k] + c * q[k] + d * w[k]; u[k] = a1 * p[k] + b1 * v[k] - a1 * q[k] + d1 * w[k]; } return [r, u]; };
  const decay = (o, v, half, dt) => { const y = 2 * 0.693147 / half, e = Math.exp(-y * dt), r = {}, w = {}; for (const c of 'xyz') { const j = v[c] + o[c] * y; r[c] = e * (o[c] + j * dt); w[c] = e * (v[c] - j * y * dt); } return [r, w]; };

  function make(m, J) { const f = m.c.f0 + Math.floor(m.i), side = B.ST[f] || B.TO[f], P = palmOf(J, N(side)), l = out(layAt(f), m.yaw), p = add(P, l, S.grip); return { x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, hand: side, to: side, state: 'hand', t: 0.1, in: true, r: V(0, 0, 0), rv: V(0, 0, 0), l: layAt(f), P, Pv: V(0, 0, 0), want: false, T: 0, n: 0, kick: 0, free: null, log: [], turn: [0, 0, 0, 1], sp: V(0, 0, 0), w: V(0, 0, 0), wv: V(0, 0, 0), hd: {}, gr: S.grip, info: {}, slips: 0 }; }
  const swap = b => { b.want = !b.want; };

  // when in the air: how long until a hand can have it, between the first moment it is high enough and the last before it is too low again, as near to when the recorded hand is there as can be
  function meetT(b, tl) { let y = b.y, v = b.vy, s = 0; if (!b.n) { const q = Math.sqrt(v * v + 2 * S.g * Math.max(0, y - S.r)); s = (v + q) / S.g; y = S.r; v = q * S.e; } const top = y + Math.max(0, v) ** 2 / 2 / S.g; if (top > S.high) { const d = Math.sqrt(2 * S.g * (top - S.high)), up = y < S.high ? Math.max(0, v - d) / S.g : -1; if (tl > s + up) return Math.max(tl, s + (v + d) / S.g); } const h = Math.min(S.metLow, top - 0.03), k = Math.sqrt(Math.max(0, v * v + 2 * S.g * (y - h))), a = y >= h && v > 0 ? 0 : Math.max(0, (v - k) / S.g), z = Math.max(a, (v + k) / S.g); return clamp(tl, s + a, s + z); }

  function go(b, m, st, dt) {
    const f0 = m.c.f0 + Math.floor(m.i), side = b.state === 'hand' ? b.hand : b.to, tl0 = B.TL[f0] - (m.i % 1) / FPS;
    // what the search is told
    b.T = b.state === 'air' ? Math.max(dt, b.T - dt) : 0; const at = b.state === 'air' ? fly(b, b.T) : b;
    m.ball = side; m.tb = { air: b.state === 'air', side, T: b.T, at, age: b.t, down: b.state === 'hand' && (b.vy < -0.6 || !!b.goal), want: b.want && b.state === 'hand', p: b.P, v: b.Pv };
    let rate = 1; if (b.state === 'air' && B.ST[f0] === 0) rate = clamp(Math.max(tl0, 0.008) / Math.max(b.T, 0.008), S.rate[0], S.rate[1]); m.rate += (rate - m.rate) * (1 - Math.pow(0.5, dt / S.rateHalf));
    let J = Man.step(m, st, dt); return step(b, m, J, dt);
  }
  function step(b, m, J, dt) {
    b.t += dt; b.gr = S.grip + (b.gr - S.grip) * Math.pow(0.5, dt / 0.03); const f = m.c.f0 + Math.floor(m.i), sd = b.state === 'hand' ? b.hand : b.to, n = N(sd), P0 = palmOf(J, n), I = b.info = { state: b.state, steer: 0 }, st = B.ST[f], y = m.yaw;
    const P0v = b.P0 && b.P0s === sd ? mul(sub(P0, b.P0), 1 / dt) : V(m.vx, 0, m.vz); b.P0 = P0; b.P0s = sd;
    if (b.state === 'hand') {
      const tl = Math.max(0, (B.TL[f] - (m.i % 1) / FPS) / m.rate); if (st === sd) b.in = true;
      const u = st === sd ? clamp(b.t / (b.t + tl), 0, 1) : 1;
      if (b.goal || (st === sd && tl < S.pushT && b.t > 0.1) || b.t > S.hold) {
        // THE PUSH: on from how the ball goes now to where the recorded hand lets it go, with the speed that brings it up where the recorded hand will be
        if (!b.goal) b.goal = { t: Math.max(0.05, Math.min(tl, S.pushT)) }; const G = b.goal; if (st === sd) G.t = G.r && (G.late || G.t <= 0.045) ? G.t : clamp(tl, G.t - dt, G.t + dt); G.t = Math.max(G.t, dt); const c = m.c, to = b.want ? -sd : B.TO[f] || sd; b.next = to;
        if (!G.r || G.t > 0.045) { let e0 = null; for (const e of c.ev) if (e[0] >= m.i - 3 && e[1] === sd) { e0 = e; break; } if (e0 && e0[0] - m.i > (G.t + 0.06) * m.rate * FPS) e0 = null; const lv = e0 ? e0[0] : Math.min(c.n - 1, m.i + G.t * m.rate * FPS), k = lv - m.i, R = Man.later(m, k, sd > 0 ? 0 : 1), mk = e0 && e0[2] >= 0 && e0[3] === to ? e0[2] - m.i : -1; G.air = e0 ? e0[4] : 0.25;
        const r = add(R.p, out(layAt(c.f0 + Math.max(0, Math.round(lv) - 1)), R.yaw), S.grip); r.y = Math.max(0.2, r.y); let M; if (mk > 0) { const q = Man.later(m, mk, to > 0 ? 0 : 1), lf = c.f0 + Math.round(m.i + mk); M = add(q.p, out(layAt(lf), q.yaw), S.grip); } else { const vx = m.vx, vz = m.vz, s = out(V(to * 0.33, 0, 0.3), R.yaw); M = V(R.x + vx * G.air + s.x, clamp(r.y + 0.12, 0.5, 0.85), R.z + vz * G.air + s.z); }
        M.y = Math.max(M.y, S.metLow + 0.02); const F = push(r.y, M.y, G.air || 0.25); G.M = M; G.F = F; const w = V((M.x - r.x) / F.T, -F.v, (M.z - r.z) / F.T); { const far = len(sub(r, add(b, V(m.vx, 0, m.vz), G.t))); if (far / S.pushV > G.t + 0.01) { G.late = true; G.t = Math.min(0.2, far / S.pushV); } } G.r = r; G.w = w; } const F = G.F, r = G.r, w = G.w; const [p1, v1] = way(b, V(b.vx, b.vy, b.vz), r, w, G.t < 1.5 * dt ? dt : G.t, dt); b.x = p1.x; b.y = p1.y; b.z = p1.z; b.vx = v1.x; b.vy = v1.y; b.vz = v1.z; G.t -= dt; b.l = toward(b.l, layAt(Math.min(f, c.f0 + c.n - 1)), S.lay * dt);
        const P = sub(b, out(mul(b.l, b.gr), y)), r1 = inn(sub(P, P0), y); b.r = r1;
        if (G.t <= dt / 2) { Object.assign(b, { state: 'air', to, T: F.T, n: 0, t: 0, goal: null, free: { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz }, kick: 0, crossed: to !== sd }); if (to !== sd) { b.want = false; I.cross = true; } b.log.push({ t: m.t, k: 'go', hand: sd, to, y: b.y, vy: b.vy, T: F.T, clip: m.c.id }); }
      } else {
        // IN THE HAND: it goes with the palm, and what was left between them at the catch fades; the hand gives with it
        [b.r, b.rv] = decay(b.r, b.rv, S.half * (b.t < 0.12 ? 0.8 : 1.3), dt); if (st === sd) b.l = toward(b.l, layAt(f), S.lay * dt); const q = add(add(P0, out(b.r, y)), out(mul(b.l, b.gr), y)); q.y = Math.max(S.r, q.y); b.vx = (q.x - b.x) / dt; b.vy = (q.y - b.y) / dt; b.vz = (q.z - b.z) / dt; b.x = q.x; b.y = q.y; b.z = q.z;
      }
    } else {
      for (const o of [b, b.free]) { o.vy -= S.g * dt; o.x += o.vx * dt; o.y += (o.vy + S.g * dt / 2) * dt; o.z += o.vz * dt; if (o.y < S.r && o.vy < 0) { o.y = S.r + (S.r - o.y) * S.e; o.vy *= -S.e; if (o === b) { b.n++; I.bounce = true; if (b.n > 1 && b.vy < 3.7) { b.vy = 3.7; b.lifts = (b.lifts || 0) + 1; } b.log.push({ t: m.t, k: 'floor' }); } } }
      // where and when he meets it
      const tl = st === 0 && B.TO[f] === sd ? (B.TL[f] - (m.i % 1) / FPS) : 0.02, T = meetT(b, Math.max(tl / clamp(tl / Math.max(b.T, 0.01), S.rate[0], S.rate[1]), 0)); b.T = Math.max(T, 0.0); const t = Math.max(b.T, 0.012), g = fly(b, t), k = Math.min(t * m.rate * FPS, m.c.n - 1 - m.i), F = Man.later(m, k, sd > 0 ? 0 : 1), lf = Math.min(m.c.f0 + m.c.n - 1, Math.round(f + k)), pj = (lf * 6) + (sd > 0 ? 0 : 3), Fv = add(out(mul(V(B.PV[pj], B.PV[pj + 1], B.PV[pj + 2]), m.rate), F.yaw), V(m.vx, 0, m.vz)), want = layAt(lf);
      { const d = unit(inn(sub(b, add(P0, out(b.r, y))), y)); b.l = toward(b.l, t < 0.12 ? unit(add(mul(want, t / 0.12), d, 1 - t / 0.12)) : want, 30 * dt); if (b.l.y > -0.15) b.l = unit(V(b.l.x, -0.15, b.l.z)); }
      const sh0 = J['sh' + n], shT = add(sh0, V(m.vx, 0, m.vz), t), Rm = (UA + FA + HA) * S.reach + 0.2; let D = sub(g, out(mul(b.l, b.gr), F.yaw)); 
      { const o = b.free, q = fly(o, t), e0 = sub(sub(q, out(mul(b.l, b.gr), F.yaw)), shT), l = Math.hypot(e0.x, e0.z) || 1, far = len(e0) - Rm; I.far = far; let dx = 0, dz = 0; if (far > 0) { const w = Math.min(l, l - Math.sqrt(Math.max(0, Rm * Rm - e0.y * e0.y))); dx = -e0.x / l * w; dz = -e0.z / l * w; } const ex = dx - (b.x - o.x) - (b.vx - o.vx) * t, ez = dz - (b.z - o.z) - (b.vz - o.vz) * t, e = Math.hypot(ex, ez); if (e > 0.005) { if (I.bounce) { const d = Math.min(S.spin, e / Math.max(0.12, t)); b.vx += ex / e * d; b.vz += ez / e * d; } else if (b.n) { const d = Math.min(b.n > 1 || far > 0.7 ? S.back : S.air, 2 * e / t / t); b.vx += ex / e * d * dt; b.vz += ez / e * d * dt; I.steer = d; } } I.stray = Math.hypot(b.x - o.x, b.z - o.z); }
      if (b.n || b.t > 0.07) { const q = inn(sub(D, F.p), F.yaw), w = inn(sub(V(b.vx, g.vy, b.vz), Fv), F.yaw), [r1, v1] = way(b.r, b.rv, q, mul(w, 0.8), Math.max(t, 0.025), dt); b.r = r1; b.rv = v1; } else [b.r, b.rv] = decay(b.r, b.rv, S.half, dt);
    }
    // THE UPPER BODY, once: the recorded one, the palm moved by b.r. Within his arm the arm does it; past it the trunk goes with it
    const target = add(P0, out(b.r, y)); let K = upper(b, m, J, sd, target, dt), palm = palmOf(K, n); I.miss = len(sub(palm, target));
    for (const s of [1, -1]) if (s !== sd) { const o = b.off; if (o && o.s === s) { [o.r, o.v] = decay(o.r, o.v, 0.08, dt); if (len(o.r) < 0.001 && m.t - o.t > 0.5) b.off = null; else arm(K, N(s), add(palmOf(K, N(s)), out(o.r, y)), null, b, m, dt); } }
    if (b.state === 'hand') { const gap = sub(palm, target), l = len(gap); if (l > 0.004) { const q = add(b, gap, 1); if (l > 0.25) { b.slips++; } b.x = q.x; b.y = Math.max(S.r, q.y); b.z = q.z; b.r = inn(sub(palm, P0), y); } }
    if (b.state === 'hand' || b.t === 0) { if (b.r0 && b.rs === sd) b.rv = mul(sub(b.r, b.r0), 1 / dt); const l = len(b.rv), q = b.state === 'air' ? 1.5 : 5; if (l > q) b.rv = mul(b.rv, q / l); }
    b.r0 = b.r; b.rs = sd; if (I.cross) { hand(b, m, J, b.to, dt); return K; }
    if (b.state === 'air') { const d = sub(b, palm), l = len(d); I.gap = l - S.grip; if (b.n && b.y > 0.3 && (l < S.grip + 0.012 || b.T <= 0.016 && l < S.grip + 0.07)) { { const v = V(b.vx, b.vy, b.vz); b.log.push({ t: m.t, k: 'met', hand: b.to, y: b.y, vy: b.vy, gap: l - S.grip, air: b.t, stray: I.stray, clip: m.c.id }); Object.assign(b, { state: 'hand', hand: b.to, t: 0, in: false, goal: null, crossed: false, gr: l }); m.must = true; b.l = unit(inn(d, y)); if (b.l.y > -0.1) b.l = unit(V(b.l.x, -0.1, b.l.z)); b.r = inn(sub(sub(b, out(mul(b.l, b.gr), y)), P0), y); b.rv = inn(sub(v, P0v), y); if (B.ST[f] === 0) { for (const e of m.c.ev) if (e[2] >= m.i && e[2] - m.i < 6) { m.jump = e[2] - m.i; break; } } } } }
    b.Pv = b.Pl && b.Ps === sd ? mul(sub(palm, b.Pl), 1 / dt) : b.Pv; b.P = b.Pl = palm; b.Ps = sd;
    { const w = b.state === 'air' ? V(b.vz / S.r * 0.8, 0, -b.vx / S.r * 0.8) : V(0, 0, 0), k = 1 - Math.pow(0.5, dt / 0.05); b.sp = add(b.sp, sub(w, b.sp), k); const a = len(b.sp) * dt / 2, u = unit(b.sp), s = Math.sin(a), c = Math.cos(a), [x, yy, z, q] = b.turn, X = u.x * s, Y = u.y * s, Z = u.z * s, r = [c * x + X * q + Y * z - Z * yy, c * yy - X * z + Y * q + Z * x, c * z + X * yy - Y * x + Z * q, c * q - X * x - Y * yy - Z * z], l = Math.hypot(...r); b.turn = r.map(v => v / l); }
    return K;
  }
  // the ball goes to the other hand: that one takes over from where it is, the one that had it goes back to its own way
  function hand(b, m, J, to, dt) { const y = m.yaw; b.off = { s: -to, r: b.r, v: b.rv, t: m.t }; b.r = V(0, 0, 0); b.rv = V(0, 0, 0); }

  const UPPER = ['spine', 'mid', 'neck', 'chest', 'head', 'nose', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR'], ABOVE = { pelvis: UPPER, spine: UPPER.slice(1), mid: UPPER.slice(2) };
  function lean(J, w) { const K = Object.assign({}, J); if (len(w) < 1e-5) return K; const t = mul(w, 1 / 3), hd = sub(J.head, J.neck), ns = sub(J.nose, J.head); for (const o of ['pelvis', 'spine', 'mid']) { const c = K[o]; for (const k of ABOVE[o]) K[k] = add(c, spin(sub(K[k], c), t)); } K.head = add(K.neck, hd); K.nose = add(K.head, ns); return K; }
  function upper(b, m, J, sd, T, dt) {
    const n = N(sd), R = (UA + FA + HA) * S.reach; let w = V(0, 0, 0), K = J;
    for (let i = 0; i < 4; i++) { const s = K['sh' + n], d = sub(T, s), l = len(d), o = l - R; if (o < 0.003) break; const a = sub(s, K.pelvis), x = cross(a, d), z = len(x) / l; if (z < 0.05) break; w = add(w, unit(x), Math.min(0.3, o * 1.2 / z)); const wl = len(w); if (wl > S.lean) w = mul(w, S.lean / wl); K = lean(J, w); }
    if (b.state === 'air' && !b.n) w = V(0, 0, 0); const lw = inn(w, m.yaw); { const y = 2 * 0.693147 / S.leanHalf, e = Math.exp(-y * dt); for (const k of 'xyz') { const x = b.w[k] - lw[k], j = b.wv[k] + x * y; b.w[k] = lw[k] + e * (x + j * dt); b.wv[k] = e * (b.wv[k] - j * y * dt); } } b.info.lean = len(b.w);
    K = lean(J, out(b.w, m.yaw)); arm(K, n, T, b.l, b, m, dt); return K;
  }
  // an arm to a palm place: the elbow stays in the plane the recording has it in, turned with the line from the shoulder; the hand turns with the forearm and lies on the ball when it is there
  function arm(K, n, T, l, b, m, dt) {
    const s = K['sh' + n], e0 = K['elbow' + n], w0 = K['wrist' + n], hd0 = unit(sub(K['tip' + n], w0)); let hd = hd0; const y = m.yaw;
    const o = b.hd[n] = b.hd[n] || { c: 0, l: V(0, -1, 0), d: null, p: null, t: -9 }, old = m.t - o.t < 0.03; { const to = l ? b.state === 'hand' ? 1 : clamp(1 - (b.n ? b.T : b.t) / 0.12, 0, 1) : 0; if (!old) o.c = 0; o.c += clamp(to - o.c, -9 * dt, 14 * dt); if (l) o.l = l; if (o.c > 1e-3) { const q = out(o.l, y), t = unit(add(hd0, q, -dot(hd0, q))); hd = unit(add(mul(hd0, 1 - o.c), t, o.c)); } o.t = m.t; }
    const most = (UA + FA) * 0.992; if (len(sub(add(T, hd, -HA), s)) > most) { const z = unit(sub(T, s)); let lo = 0, hi = 1; for (let i = 0; i < 8; i++) { const k = (lo + hi) / 2; len(sub(add(T, unit(add(mul(hd, 1 - k), z, k)), -HA), s)) > most ? lo = k : hi = k; } hd = unit(add(mul(hd, 1 - hi), z, hi)); } { const g = inn(hd, y); if (old && o.d) { const [e, ev] = decay(sub(o.d, g), o.dv, S.handHalf, dt); o.d = unit(add(g, e)); o.dv = ev; hd = out(o.d, y); } else { o.d = g; o.dv = V(0, 0, 0); } } let w = add(T, hd, -HA), d = sub(w, s), L0 = len(d); const least = 0.17; const L1 = clamp(L0, least, most); if (L1 !== L0) { w = add(s, d, L1 / L0); d = sub(w, s); } const u = unit(d), u0 = unit(sub(w0, s)); let p = sub(e0, s); { const x = cross(u0, u), a = Math.atan2(len(x), dot(u0, u)); if (len(x) > 1e-6) p = spin(p, mul(unit(x), a)); } p = add(p, u, -dot(p, u)); { const k = clamp((0.06 - len(p)) / 0.06, 0, 1); if (k > 0) { let q = out(V(n === 'L' ? 0.5 : -0.5, -0.5, -0.7), y); q = add(q, u, -dot(q, u)); p = add(p, unit(q), 0.06 * k); } } p = unit(p); if (old && o.p) { let q = out(o.p, y); q = add(q, u, -dot(q, u)); if (len(q) > 0.05) { p = toward(unit(q), p, S.elbow * dt); p = unit(add(p, u, -dot(p, u))); } } o.p = inn(p, y);
    const c = clamp((UA * UA + L1 * L1 - FA * FA) / (2 * UA * L1), -1, 1); K['elbow' + n] = add(add(s, u, UA * c), p, UA * Math.sqrt(1 - c * c)); K['wrist' + n] = w; K['tip' + n] = add(w, hd, 2 * HA);
  }
  return { make, go, swap, S, fly, palmOf };
};
if (typeof module !== 'undefined') module.exports = TouchOf;
