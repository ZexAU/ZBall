// stride.js: ONE STRIDE AT ANY SPEED, two ways. Put into man.js by make-man.js (it uses his bones' lengths, LEN, SHIN and at).
//   way 'a': the recorded stride (cycle-data.js) stretched to the published numbers.   way 'b': legs worked out from the numbers alone, under the recorded trunk and arms.
//   pose(way, ph, v, acc, o) fills o: y (hips' height), toe [L, R] (x, y, z against the hips' floor point), dir {bone: unit vector}, down (1 left, 2 right). ph: 0 the left foot lands, 0.5 the right one
const Stride = (C, LEN, thigh, shin) => {
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, D = Math.PI / 180, W = C.W, frac = x => x - Math.floor(x);
  /* THE NUMBERS. Stride length and time on the ground: Dorn, Schache and Pandy 2012 (runners of 1.76 m at 3.49, 5.17, 6.96, 8.99 m/s), brought to a man of 1.90 m as runners of the same shape scale: lengths by k, times and speeds by its root */
  const k = 1.90 / 1.76, rk = Math.sqrt(k), SP = [2, 3.49, 5.17, 6.96, 8.99], SL = [1.50, 2.62, 3.42, 3.99, 4.10], CT = [0.343, 0.243, 0.188, 0.145, 0.118];
  const line = (X, Y, x) => { let i = 0; while (i < X.length - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], u = cl((x - X[i]) / h, 0, 1), m = j => j <= 0 ? (Y[1] - Y[0]) / (X[1] - X[0]) : j >= X.length - 1 ? (Y[j] - Y[j - 1]) / (X[j] - X[j - 1]) : (Y[j + 1] - Y[j - 1]) / (X[j + 1] - X[j - 1]); return Y[i] * (1 + 2 * u) * (1 - u) ** 2 + m(i) * h * u * (1 - u) ** 2 + Y[i + 1] * u * u * (3 - 2 * u) + m(i + 1) * h * u * u * (u - 1); };
  const N = {
    time: v => line(SP, SL, v / rk) * k / v,                      // of a whole stride, s
    down: v => line(SP, CT, v / rk) * rk,                         // of one foot, s
    lift: v => (0.102 * v + 0.273) / D,                           // the thigh's highest, degrees before the vertical (Clark and others 2020)
    back: v => (0.020 * v + 0.367) / D,                           // and farthest back
    knee: v => line([3.5, 5, 7, 8.2], [90, 100, 112, 118], v),    // the knee's most bend in the air: 90 running, 105 and more sprinting (Novacheck 1998); 114 at the other foot's landing at 8.2 (2025, team players)
    lean: (v, a) => (v < 5 ? 7 : 7 + Math.min(3, v - 5)) + 0.8 * Math.atan(a / 9.81) / D   // 10 at full speed, 34 on the second step
  };
  const S = { ball: 0.94, tip: 0.012, front: 0.43, arms: 1.35, armsOn: 10, hand: 25, behind: 0.56, whip: 25, led: 0.4, land: 0.4 };   // the most the ball of a foot stays under him along the floor (m): a leg of 0.95 m reaches no farther; what of the ground time he is on his toes' tips; where of it he lands
  const B = new Float64Array(2 * W + 1), basis = p => { for (let i = 1; i <= W; i++) { const a = 2 * Math.PI * i * p; B[2 * i - 1] = Math.cos(a); B[2 * i] = Math.sin(a); } B[0] = 1; }, val = c => { let s = 0; for (let i = 0; i < B.length; i++) s += c[i] * B[i]; return s; };
  const rec = (cy, n, p, m) => { basis(p); const c = cy.bones[n], v = [val(c[0]), val(c[1]), val(c[2])], l = Math.hypot(v[0], v[1], v[2]) || 1; return [m * v[0] / l, v[1] / l, v[2] / l]; };
  // hips up and down: free fall while both feet are off, a push like half a wave while one is down
  const bob = (p, T, ct) => { const h = T / 2, q = frac(p * 2) * h, fl = h - ct, g = 9.81, A = g * h / ct * Math.PI / 2, w = Math.PI / ct; if (q < ct) return -g * fl / 2 * q - g * q * q / 2 + A / w * (q - Math.sin(w * q) / w); const t = q - ct; return bob0(T, ct) + g * fl / 2 * t - g * t * t / 2; };
  const bob0 = (T, ct) => { const h = T / 2, fl = h - ct, g = 9.81; return -g * fl / 2 * ct - g * ct * ct / 2 + g * h / 2 * ct; };
  // a ring of points (phase, value) with level tops and bottoms where a turn is
  const ring = (P, p) => { const n = P.length; let i = 0; while (i < n - 1 && p >= P[i + 1][0]) i++; if (p < P[0][0]) i = n - 1; const at = j => { const q = Math.floor(j / n), r = P[((j % n) + n) % n]; return [r[0] + q, r[1]]; }, a = at(i), b = at(i + 1), x = p < P[0][0] ? p + 1 : p, m = j => { const u = at(j - 1), v = at(j), w = at(j + 1), d0 = (v[1] - u[1]) / (v[0] - u[0]), d1 = (w[1] - v[1]) / (w[0] - v[0]); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); }, h = b[0] - a[0], u = cl((x - a[0]) / h, 0, 1); return a[1] * (1 + 2 * u) * (1 - u) ** 2 + m(i) * h * u * (1 - u) ** 2 + b[1] * u * u * (3 - 2 * u) + m(i + 1) * h * u * u * (u - 1); };
  const turnX = (d, a) => { const c = Math.cos(a), s = Math.sin(a); return [d[0], d[1] * c - d[2] * s, d[1] * s + d[2] * c]; };   // forward for a > 0
  const hump = (p, c, w) => { let d = Math.abs(p - c); d = Math.min(d, 1 - d); return d >= w ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * d / w); };
  // where of the recorded stride a phase of ours lies: his foot is down for a part `own`, ours for `f`
  const warp = (p, f, own) => p < f ? p * own / f : own + (p - f) * (1 - own) / (1 - f);
  function leg(way, side, p, v, a, y, hip, f, span, front, out) {   // side 1 left, -1 right. toe against the hips' floor point; the bones' directions
    const cy = v > 5.7 && way === 'a' ? C.box : C.run, own = 0.285, pin = q => front - span * q / f, T = N.time(v);
    // the leg as it hangs from the hip at phase q: thigh and knee in degrees, then the toe
    const hang = q => {
      let th, kn, sx = 0, sl = 0, foot;
      if (way === 'a') { const mixd = n => { const w = cl((v - 5.2) / 1, 0, 1), r = warp(q, f, own), a1 = rec(C.run, n, r, side); if (w <= 0) return a1; const b1 = rec(C.box, n, r, side); return a1.map((x, i) => x * (1 - w) + b1[i] * w); };
        const t = mixd('hipknee'), s = mixd('kneeankle'); foot = mixd('ankletoe'); const heel = mixd('toeheel'), tt = mixd('toetiptoe'); th = Math.atan2(t[2], -t[1]) / D; const sh = Math.atan2(s[2], -s[1]) / D; kn = th - sh; sx = t[0]; sl = s[0];
        const up = Math.max(0, N.lift(v) - 49.5) * hump(q, 0.74, 0.34), bk = Math.min(0, 31 - N.back(v)) * hump(q, 0.34, 0.16), mk = Math.max(-6, N.knee(v) - 118) * hump(q, 0.6, 0.3), dt = up + bk, ds = dt - mk; const f2 = z => turnX(z, 0).slice();
        return fin(q, (th + dt) * D, (kn + mk) * D, sx, sl, turnBack(foot, ds * D), turnBack(heel, ds * D), turnBack(tt, ds * D)); }
      const L = N.lift(v), Bk = N.back(v), K = N.knee(v); th = ring([[0, 29], [f * 0.5, 13], [f, -Bk + 5], [f + 0.07, -Bk], [0.5, -4], [0.74, L], [0.88, L * 0.72]], q); kn = ring([[0, 24], [f * 0.42, 42], [f * 0.95, 20], [0.4, 62], [0.56, K], [0.76, 78], [0.93, 18]], q);
      // the foot: how far its sole points down from level
      const sole = ring([[0, 2], [f * 0.45, 4], [f, 46], [f + 0.08, 60], [0.5, 62], [0.72, 22], [0.9, -4]], q) * D, u = [0, Math.sin(-sole), Math.cos(sole)], rise = 0.30, cs = Math.cos(sole), sn = Math.sin(sole); foot = [0, -(FA_ * sn + FU * cs) / FL, (FA_ * cs - FU * sn) / FL];
      return fin(q, th * D, kn * D, side * -0.03, side * -0.03, foot, [0, sn, -cs], [0, q < f + 0.02 ? -sn * (1 - cl(q / f * 1.6 - 0.6, 0, 1)) : -sn, 1 - 0]); };
    const turnBack = (d, a) => { const c = Math.cos(a), s = Math.sin(a), y1 = d[1] * c + d[2] * s, z1 = -d[1] * s + d[2] * c; return [d[0], y1, z1]; };
    function fin(q, th, kn, sx, sl, foot, heel, tip) { const n = l => { const m = Math.hypot(...l) || 1; return l.map(x => x / m); }, t = [sx, -Math.cos(th) * Math.sqrt(1 - sx * sx), Math.sin(th) * Math.sqrt(1 - sx * sx)], sh = th - kn, s = [sl, -Math.cos(sh) * Math.sqrt(1 - sl * sl), Math.sin(sh) * Math.sqrt(1 - sl * sl)], fo = n(foot), h = hipAt(q, side); return { t, s, foot: fo, heel: n(heel), tip: n(tip), toe: [0, 1, 2].map(i => h[i] + t[i] * thigh + s[i] * shin + fo[i] * FL) }; }
    const hipAt = (q, sd) => out.hip(q, sd);
    const st = p < f, q = hang(p), wide = side * 0.035;
    // on the ground the toe stands still and the leg is worked out to reach it. The heel comes up as far as the leg needs it: the foot turns over the ball while he stands on it
    const over = (t, qq, fo) => { const h = hipAt(qq, side); let e = 0; const L = (thigh + shin) * 0.975, far = e => { const r = turnBack(fo, -e); return Math.hypot(t[0] - r[0] * FL - h[0], t[1] - r[1] * FL - h[1], t[2] - r[2] * FL - h[2]); }; if (far(0) <= L) return 0; let near = 0; while (e < 1.3 && far(e) > L) { e += 0.05; if (far(e) < far(near)) near = e; } if (far(e) > L) return near; let lo = e - 0.05, hi = e; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (far(m) > L) lo = m; else hi = m; } return hi; };
    const ang = d => Math.atan2(d[2], -d[1]);
    const stood = (qq, x) => { const g = x || hang(qq), t = [wide, PAD, pin(qq)], e = over(t, qq, g.foot), fo = turnBack(g.foot, -e), h = hipAt(qq, side), z = t[2] - fo[2] * FL - h[2], y = t[1] - fo[1] * FL - h[1], d = Math.min(Math.hypot(z, y), (thigh + shin) * 0.999), al = Math.atan2(z, -y), b = Math.acos(cl((thigh * thigh + d * d - shin * shin) / (2 * thigh * d), -1, 1)), kn = Math.PI - Math.acos(cl((thigh * thigh + shin * shin - d * d) / (2 * thigh * shin), -1, 1)); return { a: [al + b, kn, e], toe: t }; };
    let toe;
    if (st) { const g = stood(p, q); toe = g.toe; q.e = g.a[2]; }
    else {   // in the air: the leg's own angles, led out of those he pushed off with and into those he lands with, so that no bone is ever asked to stretch
      const h = 1 - f, e = 0.004, own = x => [ang(x.t), ang(x.t) - ang(x.s), 0], d = i => { const s = i ? 0 : f, sg = i ? 1 : -1, z = i ? 0.99999 : f + 1e-5, A = stood(s).a, A2 = stood(s + sg * e).a, H = own(hang(z)), H2 = own(hang(z - sg * e)); return [0, 1, 2].map(j => [A[j] - H[j], j === 2 ? (i ? 0 : 2) : cl((A2[j] - A[j]) / (sg * e), -S.whip, S.whip) - (H[j] - H2[j]) / (sg * e)]); }, A = d(0), Z = d(1), u = (p - f) / h, c = [0, 0, 0], wa = S.led, wz = S.land;
      for (let j = 0; j < 3; j++) { if (u < wa) { const s = u / wa; c[j] += A[j][0] * (1 + 2 * s) * (1 - s) ** 2 + A[j][1] * h * wa * s * (1 - s) ** 2; } if (u > 1 - wz) { const s = (1 - u) / wz; c[j] += Z[j][0] * (1 + 2 * s) * (1 - s) ** 2 - Z[j][1] * h * wz * s * (1 - s) ** 2; } }
      const o = own(q), th = o[0] + c[0], kn = Math.max(0.06, o[1] + c[1]), sh = th - kn, fo = turnBack(q.foot, -c[2]), H = hipAt(p, side); q.e = c[2];
      toe = [H[0] + q.t[0] * thigh + q.s[0] * shin + fo[0] * FL, H[1] - Math.cos(th) * thigh - Math.cos(sh) * shin + fo[1] * FL, H[2] + Math.sin(th) * thigh + Math.sin(sh) * shin + fo[2] * FL];
      const k = Math.max(0, 1 - u / 0.3) ** 2 + Math.max(0, 1 - (1 - u) / 0.3) ** 2; toe[0] += (wide - toe[0]) * k; toe[1] = Math.max(toe[1], PAD); }
    if (q.e) { q.foot = turnBack(q.foot, -q.e); q.heel = turnBack(q.heel, -q.e); }
    return { toe, q, st };
  }
  const PAD = 0.0285; let FL = 0.2, FA_ = 0.15, FU = 0.08;
  const setFoot = (l, fw, up) => { FL = l; FA_ = fw; FU = up; };
  function pose(way, ph, v, acc, o) {
    const T = N.time(v), ct = N.down(v), p = frac(ph), brake = cl(-acc / 6, 0, 1), push = cl(acc / 5, 0, 1), sp0 = Math.min((ct - S.tip) * v, S.ball), front = sp0 * (S.front + 0.16 * brake - 0.10 * push), span = Math.min(sp0, front + S.behind), ctB = span / v, f = ctB / T, dl = (N.lean(v, acc) - 7) * D;
    const base = 0.972 - 0.012 * cl((v - 5) / 2, -1, 1.5) - 0.03 * brake - 0.02 * push, y = q => base + bob(q, T, ct) - bob0(T, ct);
    const hipW = (q, sd) => { const h = rec(C.run, 'hipRhipL', warp(frac(q), f, 0.285), 1); return h.map(x => x * sd * LEN.hipL / 2); }; o.hip = (q, sd) => { const h = hipW(sd > 0 ? q : q - 0.5, sd); return [h[0], y(sd > 0 ? q : q - 0.5) + h[1], h[2]]; };
    o.y = y(p); o.down = 0; const r = warp(p, f, 0.285), up = n => turnX(rec(C.run, n, r, 1), dl); o.dir = o.dir || {}; const G = o.dir;
    G.spine = turnX(rec(C.run, 'pelvisspine', r, 1), dl * 0.7); G.mid = up('spinemid'); G.neck = up('midneck'); G.chest = up('midchest'); G.shL = up('shRshL'); G.hipL = rec(C.run, 'hipRhipL', r, 1); G.head = turnX(rec(C.run, 'neckhead', r, 1), dl * 0.45); G.nose = turnX(rec(C.run, 'headnose', r, 1), dl * 0.15);
    for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', q = frac(sd > 0 ? p : p + 0.5), L = leg(way, sd, q, v, acc, 0, 0, f, span, front, o); if (L.st) o.down |= sd > 0 ? 1 : 2; o['toe' + s] = L.toe; G['knee' + s] = L.q.t; G['ankle' + s] = L.q.foot.map(x => -x); G['heel' + s] = L.q.heel; G['tiptoe' + s] = L.q.tip;
      // the arms: recorded; way a: swung wider round their middle, and a little more in front
      const r2 = warp(q, f, 0.285), ua = rec(C.run, 'shelbow', r2, sd), fa = rec(C.run, 'elbowwrist', r2, sd), ha = rec(C.run, 'wristtip', r2, sd); let e = dl; if (way === 'a') { const w = cl((v - 4.5) / 2, 0, 1), a = Math.atan2(ua[2], -ua[1]) / D; e = dl * 0.6 + -((a + 37) * (S.arms - 1) + S.armsOn) * w * D; } else e = dl * 0.6;
      const tb = d => { const c = Math.cos(e), z = Math.sin(e); return [d[0], d[1] * c - d[2] * z, d[1] * z + d[2] * c]; }; G['elbow' + s] = tb(ua); const e0 = e; if (way === 'a') e += S.hand * D * cl((v - 4.5) / 2, 0, 1) * cl((Math.atan2(ua[2], -ua[1]) / D + 50) / 45, 0, 1); G['wrist' + s] = tb(fa); G['tip' + s] = tb(ha); e = e0; }
    return o;
  }
  return { pose, N, S, setFoot };
};
if (typeof module !== 'undefined') module.exports = Stride;
