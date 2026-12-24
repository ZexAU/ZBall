// made by make-ball29.js: change it there
// ball.js: the ball and the hand on it, for the man in man.js. Ball trial F's (lab, work/23-researcher/hand.js, version b: a hard turn waits for the ball). Works in the page and in node.
//   const Ball = BallOf(Man); const b = Ball.make(m, J, -1, { lean, wait }); each step: const K = Ball.go(b, m, stick, dt) -> his joints with the ball arm on the ball. Ball.swap(b): the other hand. b.x b.y b.z: the ball's middle
// IN THE HAND the ball is a free ball that a hand pushes: gravity, and a push that can only point away from the palm (S.cone round the way the palm faces), never lift more than S.lift, never hold up a ball that is on its way down.
// The palm lies on the ball's outer or back side as it rises, comes over the top, and pushes it down: as measured on BallPlay-M (real-hand.txt). Down is down: once the push has begun it ends at the floor.
// LET GO: it flies with the speed it has at that moment. IN THE AIR: gravity and the floor, nothing else, but for S.spin and S.air (help, counted; 0 is none).
'use strict';
const BallOf = (Man, FB) => {
  const L = Man.LEN, UA = L.elbowL, FA = L.wristL, HA = L.tipL / 2;
  const S = {
    g: 9.81, e: 0.8, r: 0.12, reach: 0.965,
    lift: 5, cone: 1.25, round: 20, ease: 0.02, sideMost: 40, downMost: 34, slap: 70, fastest: 16,      // the push: at most this much up; how far from straight out of the palm (rad); how fast the hand goes round the ball (rad/s); how soon a push changes (s, half); the most sideways, down
    met: [0.80, 0.60], up: [1.9, 2.8], upRun: -0.7, goUnder: [0.10, 0.04], raise: 0.15, out: [0.32, 0.26], ahead: [0.22, 0.32], fastAhead: 0.22, fastOut: 0.04, fastHold: 0.22, lowBusy: 0.04, metLeast: 0.36,   // standing, running: where he meets it under the shoulder, how fast it still rises, how much lower he lets go, how far out and ahead of his hips
    hold: [0.46, 0.56], after: 0.03, wFoot: 45, wHold: 5, wLeg: 60, leg: 0.2, wLift: 0.25,
    handAcc: 130, armAcc: 260, elbow: 16, turn: 16, over: 0.3, lean: 0.8, leanHalf: 0.045, early: 0.16, chest: 0.27, lose: 0.07,
    spin: 1, air: 30, back: 90, wNear: 100, waitMost: 0.2, stop: 1, save: 1, keep: 1.7, brake: 30, bow: -0.08, legOut: 0.16, wOver: 30, dip: 0.25, bent: 0.12, legK: 300, legPush: 8, meetLeg: 1, wSoon: 5, soon: 0.3, wEase: 0.0012, high: 1, wHigh: 300, wMeetHigh: 20, wPlace: 6, hard: 0.7, auto: 0, sling: [1.8, 2.8], leave: 0.8, waitFar: 0.28, wQuiet: 3, quiet: [2.6, 4],
    behind: 0.25, side: 0.16, room: 0.2, roomSoft: 0.08, freeIn: 0.03, freeOut: 0.09, freeElbow: 25   // the free arm: how far behind his hips at most (a runner's: 0.29 in the 99th of 100 pictures), how far out to its own side back there, how far from the ball's forearm; how soon the turn comes in, goes out (s, half)
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mixN = (a, b, k) => a + (b - a) * k, V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), mul = (a, k) => V(a.x * k, a.y * k, a.z * k), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), unit = a => { const l = len(a) || 1e-9; return V(a.x / l, a.y / l, a.z / l); }, cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const N = h => h > 0 ? 'L' : 'R', spin = (v, w) => { const a = len(w); if (a < 1e-7) return v; const u = unit(w), c = Math.cos(a), s = Math.sin(a), x = cross(u, v), d = dot(u, v) * (1 - c); return V(v.x * c + x.x * s + u.x * d, v.y * c + x.y * s + u.y * d, v.z * c + x.z * s + u.z * d); };
  const toward = (u, w, most) => { const c = clamp(dot(u, w), -1, 1), a = Math.acos(c); if (a <= most) return w; let x = cross(u, w); if (len(x) < 1e-4) x = Math.abs(u.y) < 0.9 ? V(-u.z, 0, u.x) : V(1, 0, 0); return unit(spin(u, mul(unit(x), most))); };
  const at = (A, p, out, fw, y) => V(p.x + out * Math.cos(A.yaw) + fw * Math.sin(A.yaw), y, p.z - out * Math.sin(A.yaw) + fw * Math.cos(A.yaw));   // from p: to his left, ahead
  const dirW = (yaw, out, up, fw) => unit(V(out * Math.cos(yaw) + fw * Math.sin(yaw), up, -out * Math.sin(yaw) + fw * Math.cos(yaw)));
  const segD = (p, a, b) => { const d = sub(b, a), t = clamp(dot(sub(p, a), d) / (dot(d, d) || 1e-9), 0, 1); return len(sub(p, add(a, d, t))); };
  const palmAt = (J, n) => V((J['wrist' + n].x + J['tip' + n].x) / 2, (J['wrist' + n].y + J['tip' + n].y) / 2, (J['wrist' + n].z + J['tip' + n].z) / 2);
  const quick = m => !m.gen ? 0 : clamp((Math.hypot(m.vx, m.vz) - 5) / 2, 0, 1), aheadOf = (m, k) => mixN(S.ahead[0], S.ahead[1], k) + S.fastAhead * quick(m), outOf = (m, k) => mixN(S.out[0], S.out[1], k) + S.fastOut * quick(m); const armLen = (UA + FA + HA) * S.reach, runs = m => clamp((Math.hypot(m.vx, m.vz) - 0.8) / 2, 0, 1), busyOf = m => clamp((m.stick.busy || 0) * Math.pow(0.5, (m.t - (m.stick.last || -9)) / 0.6) - 0.8, 0, 1);
  function make(m, J, hand = -1, o = {}) {
    m.ball = hand; const P0 = o.here && J['wrist' + N(hand)] && palmAt(J, N(hand)), A = Man.ahead(m, 0), b0 = at(A, m, hand * S.out[0], S.ahead[0], 0.8), u = dirW(m.yaw, hand * 0.7, 0.6, -0.3);
    if (P0) { u.y = 0.6; const y = clamp(P0.y - u.y * S.r, 0.45, 1); b0.x = P0.x - u.x * S.r; b0.y = y; b0.z = P0.z - u.z * S.r; } return { x: b0.x, y: b0.y, z: b0.z, vx: 0, vy: 0.6, vz: 0, hand, to: hand, state: 'hand', t: 0, u, f: V(0, 9, 0), plan: null, look: 0, p: add(b0, u, S.r), pv: V(0, 0, 0), hd: null, w: V(0, 0, 0), wv: V(0, 0, 0), want: false, info: {}, turn: [0, 0, 0, 1], sp: V(0, 0, 0), log: [], free: null, n: 0, o: Object.assign({ wait: 1 }, o), up: { x: 0, z: 0, vx: 0, vz: 0, y: 0, vy: 0 }, st: { x: 0, z: 0 }, held: null, slips: 0 };
  }
  const swap = b => { b.want = b.want && !b.asked ? true : !b.want; b.asked = b.want; b.look = 0; };

  // where the ball is t on, if nobody touches it
  function fly(b, t) { let y = b.y, v = b.vy, s = 0, n = 0, k = 1, x0 = 0; const hz = u => x0 + k * u; while (n < 6) { const q = Math.sqrt(Math.max(0, v * v + 2 * S.g * Math.max(0, y - S.r))), td = (v + q) / S.g; if (s + td > t) break; s += td; if (b.fast && b.n + n === 0) { x0 = s - S9.grip * s; k = S9.grip; } y = S.r; v = q * S.e; n++; if (v < 0.3) return { x: b.x + b.vx * hz(t), y: S.r, z: b.z + b.vz * hz(t), vx: b.vx * k, vz: b.vz * k, vy: 0, n }; } const u = t - s; return { x: b.x + b.vx * hz(t), y: y + v * u - 0.5 * S.g * u * u, z: b.z + b.vz * hz(t), vx: b.vx * k, vz: b.vz * k, vy: v - S.g * u, n }; }
  // let go at height a to be met at c, still rising at vu: how fast down, how long to the floor, how long in all
  const push = (a, c, vu) => { let u = Math.sqrt(vu * vu + 2 * S.g * Math.max(0, c - S.r)), i = u / S.e, d2 = i * i - 2 * S.g * Math.max(0, a - S.r); if (d2 < 4) { d2 = 4; i = Math.sqrt(4 + 2 * S.g * Math.max(0, a - S.r)); u = i * S.e; vu = Math.sqrt(Math.max(0, u * u - 2 * S.g * (c - S.r))); } const vd = Math.sqrt(d2), td = (i - vd) / S.g; return { vd, td, T: td + (u - vu) / S.g }; };
  // where he likes to meet it: height, how fast it rises
  const metAt = (sy, m, crossing) => { const k = runs(m), q = busyOf(m); return { y: clamp(sy - mixN(S.met[0] - S.raise, S.met[1], k) - q * S.lowBusy - (crossing ? 0.12 : 0), S.metLeast, 0.95), v: crossing ? 1.3 : mixN(S.up[0], S.up[1] + S.upRun, k) * (1 - 0.15 * q) }; };

  // THE PLAN while it is in the hand: when it goes, from where, how fast, to where. Tried against where his body, feet and arm will be
  function plan(b, m) {
    const h = b.hand, to = b.want ? -h : h, X = to !== h, k = runs(m), q = busyOf(m), best = { c: 1e9 }, down = b.vy < -0.05, slow = Math.hypot(m.vx, m.vz) < 1;
    const s0 = Man.ahead(m, 0.3).p('sh' + N(h)), M0 = metAt(Man.ahead(m, 0.6).p('sh' + N(to)).y, m, X), least = Math.max(0.24, s0.y - Math.sqrt((armLen + S.r - 0.02) ** 2 - 0.3 * 0.3) - S.bow), y0 = Math.max(0.3, least, M0.y - mixN(S.goUnder[0], S.goUnder[1], k)), ends = [];
    // how the push can go: lifted a little or stopped short as it rises, then down. down already: only how low he lets go is left
    if (!down) { const F = push(y0, M0.y, M0.v), topMost = Math.min(s0.y - 0.06, S.high); for (const A1 of [S.g - S.lift, 5.5, 6.5, 7.7, 9, S.g, 12, 15, 20, 27, 36]) { const top = b.y + b.vy * b.vy / (2 * A1); let vd = F.vd, yr = y0; if (top - yr < vd * vd / 2 / S.downMost) yr = Math.max(0.24, top - vd * vd / 2 / S.downMost); const G = yr === y0 ? F : push(yr, M0.y, M0.v); vd = Math.min(G.vd, Math.sqrt(2 * S.slap * Math.max(0.01, top - yr))); let A2 = vd * vd / 2 / Math.max(0.01, top - yr); if (A2 < S.g) { A2 = S.g; vd = Math.sqrt(2 * A2 * (top - yr)); } ends.push({ t: b.vy / A1 + vd / A2, yr, vd, A1, c: (top > topMost ? S.wHigh * (top - topMost) ** 2 + 0.3 : 0) + (A1 < S.g ? S.wLift * ((S.g - A1) / S.lift) ** 2 * 0.3 : (1 - q) * (X ? 0.1 : 0.4) * Math.min(1, (A1 - S.g) / 20) ** 2) }); } }
    else for (const dy of [0, -0.06, -0.12, 0.08]) { let yr = Math.min(b.y - 0.01, Math.max(least, y0 + dy)); { const F0 = push(yr, M0.y, M0.v), room = Math.max(0, F0.vd * F0.vd - b.vy * b.vy) / 2 / S.downMost; yr = Math.max(0.24, Math.min(yr, b.y - room)); } if (yr > b.y - 0.01) yr = b.y - 0.01; const F = push(yr, M0.y, M0.v), A2 = clamp((F.vd * F.vd - b.vy * b.vy) / 2 / Math.max(0.01, b.y - yr), S.g, S.slap), vd = Math.sqrt(b.vy * b.vy + 2 * A2 * (b.y - yr)); ends.push({ t: 2 * (b.y - yr) / (vd - b.vy), yr, vd, A1: 0, c: 3 * Math.abs(dy) }); }
    const hi = Math.max(...ends.map(e => e.t)), land = []; { let was = Man.ahead(m, 0).down; const bit = h > 0 ? 2 : 1; for (let t = 1 / 60; t < hi + 0.25; t += 1 / 60) { const A = Man.ahead(m, t); if (A.past) break; if (A.down & bit && !(was & bit)) land.push(t); was = A.down; } }
    for (const e of ends) {
      const t = e.t, A = Man.ahead(m, t), sh = A.p('sh' + N(h)), i2 = e.vd * e.vd + 2 * S.g * (e.yr - S.r), vi = Math.sqrt(i2), td = (vi - e.vd) / S.g, u0 = vi * S.e, rise = Math.max(0.3, Math.sqrt(Math.max(0.09, u0 * u0 - 2 * S.g * Math.max(0, M0.y - S.r)))), T = td + (u0 - rise) / S.g, hc = S.r + (u0 * u0 - rise * rise) / 2 / S.g;
      const C = Man.ahead(m, t + T), tb = t + td; e.c += 6 * Math.max(0, M0.y - 0.04 - hc) + 8 * Math.max(0, sh.y - e.yr - armLen * 0.97);
      for (const [jo, ja] of X ? [[0, 0], [0.1, 0], [0, 0.14], [0.1, 0.14]] : [[0, 0], [0.14, 0], [-0.1, 0.05], [0, 0.16], [0, -0.14], [0.14, -0.14], [0.14, 0.16]]) {
        // the least push that has it come up at ct: strongest at first, fading. go: where that lets it go
        const ct = at(C, C, to * (outOf(m, k) + jo), aheadOf(m, k) + ja, hc), I3 = ((T + t) ** 3 - T ** 3) / 3, I2 = T * t * t / 2 + t * t * t / 3, lx = (ct.x - b.x - b.vx * (T + t)) / I3, lz = (ct.z - b.z - b.vz * (T + t)) / I3, go = V(b.x + b.vx * t + lx * I2, e.yr, b.z + b.vz * t + lz * I2), vx = (ct.x - go.x) / T, vz = (ct.z - go.z) / T; let c = e.c + S.wSoon * Math.max(0, S.soon - m.stick.t - t) + 0.7 * Math.abs(jo) + 0.7 * Math.abs(ja);
        c += S.wEase * Math.max(0, Math.hypot(lx, lz) * (T + t) - 10) ** 2; { const d = len(sub(go, sh)) - armLen - S.r * 0.7; if (d > 0) c += 40 * d * d + 2 * d; } { const dx = go.x - A.x, dz = go.z - A.z, o = (dx * Math.cos(A.yaw) - dz * Math.sin(A.yaw)) * h - (X ? 0.1 : outOf(m, k)), f = dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw) - aheadOf(m, k); c += S.wPlace * (o * o + f * f); }
        if (land.length) { let d = 9; for (const l of land) d = Math.min(d, Math.abs(tb - l - S.after)); c += (X ? 0.15 : 1 - 0.6 * q) * S.wFoot * Math.min(0.02, d * d); }
        { const d = b.t + t - (mixN(S.hold[0], S.hold[1], k) - S.fastHold * quick(m)) * (1 - 0.3 * q); c += X ? 1.6 * t : (slow || !land.length ? S.wHold * 3 : S.wHold) * d * d; }
        for (let j = 1; j < 9; j++) { const u = T * j / 9, w = u - td, p = V(go.x + vx * u, u < td ? go.y - e.vd * u - 4.905 * u * u : S.r + u0 * w - 4.905 * w * w, go.z + vz * u), E = Man.ahead(m, t + u); for (const s of 'LR') { const kn = E.p('knee' + s), an = E.p('ankle' + s), d = Math.min(segD(p, kn, an), segD(p, an, E.p('tiptoe' + s)), segD(p, E.p('hip' + s), kn)); if (d < S.leg) c += (X ? 2 : 1) * S.wLeg * (S.leg - d) ** 2; } if (c > best.c) break; }
        if (c < best.c) Object.assign(best, { c, t, go, ct, v: V(vx, -e.vd, vz), A1: e.A1, yr: e.yr, vd: e.vd, T, to, tb });
      }
    }
    return best;
  }
  // from which side the palm comes to it: his outside and a little behind, over the top when he stands, lower on it when he runs
  // and on the side it is getting away to, if it moves against his body (rx, rz), because only from there can he stop it
  const face = (m, yaw, h, rx = 0, rz = 0) => { const k = runs(m), d = dirW(yaw, h * 0.75, mixN(0.6, 0.12, k), mixN(-0.25, -0.5, k)), l = Math.hypot(rx, rz), w = S.stop * Math.max(0, l - 0.7) / (l || 1); return w ? unit(V(d.x + rx * w, d.y, d.z + rz * w)) : d; };
  const calmOf = m => clamp((S.quiet[1] - Math.hypot(m.vx, m.vz)) / (S.quiet[1] - S.quiet[0]), 0, 1);   // 1 standing and slow, 0 in a run
  // WHERE HE MEETS IT while it is in the air: the moment at which it costs his arm and trunk least
  function meet(b, m) {
    let best = { c: 1e9 }; const h = 1 / 60, calmly = S.wQuiet * calmOf(m);   // standing and slow he lets it come up to his arm, his trunk stays where it is (M200)
    for (const to of S.save && !b.want ? [b.to, -b.to] : [b.to]) for (let t = h; t < 1.1; t += h) {   // the other hand only if his own would come much too short
      const f = fly(b, t); if (f.n + b.n < 1 || f.y < 0.27) continue; const A = Man.ahead(m, t), A2 = Man.ahead(m, t + h), nm = N(to), sh = A.p('sh' + nm); if (f.y > sh.y - 0.12) continue;
      const M0 = metAt(sh.y, m, false), u = face(m, A.yaw, to, f.vx - (A2.x - A.x) / h, f.vz - (A2.z - A.z) / h), P = add(f, u, S.r), rx = f.vx - (A2.x - A.x) / h, rz = f.vz - (A2.z - A.z) / h, sv = Math.hypot(rx, rz) / 2 / S.brake, dip = low(sub(P, sh), S.dip); const trunk = Math.max(0, len(sub(P, sh)) - armLen); sh.y -= dip; const over = Math.max(0, len(sub(add(P, V(rx, 0, rz), sv), sh)) - armLen), dx = f.x - A.x, dz = f.z - A.z, fw = dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw), out = (dx * Math.cos(A.yaw) - dz * Math.sin(A.yaw)) * to, ar = to !== b.to ? len(sub(P, add(b.q || b.p, V(m.vx, 0, m.vz), t))) / t : len(sub(P, add(b.p, V(m.vx, 0, m.vz), t))) / t;
      let c = calmly * trunk + S.wOver * over * over + S.wMeetHigh * Math.max(0, f.y + Math.max(0, f.vy) ** 2 / 2 / 14 - S.high) ** 2 + 1.5 * (f.y - M0.y) ** 2 + 0.7 * t + (f.vy < 0 ? 0.15 : 0) + (f.n + b.n > 1 ? 0.5 : 0) + 4 * Math.max(0, 0.02 - fw) ** 2 + 3 * Math.max(0, 0.05 - out) ** 2 + 0.05 * Math.max(0, ar - 4) ** 2 + (to !== b.to ? S.save * (b.crossed ? S.keep : 1) : 0);
      if (c < best.c) if (S.meetLeg) for (const s of 'LR') { const kn = A.p('knee' + s), o = S.leg - Math.min(segD(f, kn, A.p('ankle' + s)), segD(f, A.p('hip' + s), kn)); if (o > 0) c += S.wLeg * o * o; } if (b.m && Math.abs(b.m.t - t) < 0.02) c -= 0.03; if (c < best.c) best = { c, t, over, far: Math.max(0, len(sub(P, sh)) - armLen), dip, sh, f, u, P, to };
    }
    return best.c < 1e9 ? best : null;
  }
  // how far his hips go down for a ball that his trunk alone does not reach (d: from his shoulder to where the palm must be)
  const low = (d, most) => { const h = Math.hypot(d.x, d.z), R = armLen + S.bent; if (h >= R || d.y > 0) return 0; return clamp(-d.y - Math.sqrt(R * R - h * h), 0, most); };
  const drive = (p, v, q, w, t, most) => { const k = 6 / (t * t), a = V(0, 0, 0); for (const c of 'xyz') a[c] = k * (q[c] - p[c]) - (4 * v[c] + 2 * w[c]) / t; const l = len(a); return l > most ? mul(a, most / l) : a; };

  /* THE BALL AT SPEED (topic 29). In a sprint he pushes it out in front of him with a long arm and runs after it. The hand is behind it and a little above, it goes down and forward, comes up high off the floor, and he takes it again near the top of its rise.
     It is a free ball all the way: gravity, and a floor that grips it. A ball that comes down without spin loses S9.grip of its speed along the floor at its first bounce (a hollow ball, grip 0.15: Cross); that is why he can run onto it.
     Between two touches the arm swings with the other one. A stick turned or let go while it is out there is heard when he has it again */
  const S9 = { grip: 0.54, top: 1.30, meetV: -0.7, ahead: 0.55, out: 0.17, hold: 0.19, first: 0.26, reach: 0.25, low: 0.88, wait: 1.3, waitGo: 0.4, behind: 0.6, side: 0.12 };
  const sprints = (m, b) => !!FB && b.sprint !== false && !!m.gen && !(m.gen.last === 'stop' || m.gen.last === 'turn' || m.gen.last === 'ease') && m.gen.want > 5 && Math.abs(wrap9(headXZ(m.stick.lx, m.stick.lz) - headXZ(m.vx, m.vz))) < 0.3;
  const headXZ = (x, z) => Math.atan2(x || 0, z || 0), wrap9 = a => Math.atan2(Math.sin(a), Math.cos(a));
  const thOf = (td, T, fast) => fast ? td + S9.grip * (T - td) : T;
  const face9 = (m, yaw, h) => dirW(yaw, h * 0.12, 0.42, -0.9);
  function planFast(b, m) {
    const h = b.hand, to = b.want ? -h : h, best = { c: 1e9 }, v = Math.hypot(m.vx, m.vz), first = v < 3, hold = first ? S9.first : S9.hold;
    for (const H of [1.05, 1.15, 1.25, 1.35, 1.45, 1.55]) for (const yr0 of [0.72, 0.8, 0.88, 0.96, 1.04]) for (const A1 of b.vy > 0.05 ? [S.g - S.lift, 7, S.g, 15, 25, 40] : [0]) {
      const u0 = Math.sqrt(2 * S.g * (H - S.r)), vi = u0 / S.e, top = b.vy > 0.05 ? b.y + b.vy * b.vy / 2 / A1 : b.y, yr = Math.min(yr0, top - 0.06), vd = Math.sqrt(Math.max(1, vi * vi - 2 * S.g * (yr - S.r))), vy = Math.min(0, b.vy), A2 = (vd * vd - vy * vy) / 2 / Math.max(0.01, top - yr); if (A2 < S.g || A2 > S.slap) continue;
      const t = (b.vy > 0.05 ? b.vy / A1 : 0) + (vd + vy) / A2, td = (vi - vd) / S.g, A = Man.ahead(m, t), sh = A.p('sh' + N(h)), d = b.t + t - hold; let c0 = 9 * d * d + 0.0008 * Math.max(0, A2 - 38) ** 2 + 9 * (H - S9.top) ** 2 + 2 * (yr - S9.low) ** 2; if (c0 > best.c) continue;
      for (const w of [0.6, 0, -0.7, -1.3]) { const T = td + (u0 - w) / S.g, Th = thOf(td, T, true), hc = S.r + (u0 * u0 - w * w) / 2 / S.g, C = Man.ahead(m, t + T), c1 = c0 + 0.1 * (w - S9.meetV) ** 2; if (c1 > best.c) continue;
        for (const ja of [0, -0.12, 0.1]) for (const jo of [0, 0.12]) { const ct = at(C, C, to * (S9.out + jo), S9.ahead + ja, hc), n = Th + t, I3 = (n ** 3 - Th ** 3) / 3, I2 = Th * t * t / 2 + t * t * t / 3, lx = (ct.x - b.x - b.vx * n) / I3, lz = (ct.z - b.z - b.vz * n) / I3, go = V(b.x + b.vx * t + lx * I2, yr, b.z + b.vz * t + lz * I2), a = Math.hypot(lx, lz) * n; let c = c1 + 2 * Math.abs(ja) + 1.5 * jo + 0.002 * Math.max(0, a - 28) ** 2;
          { const g = add(go, face9(m, A.yaw, h), S.r), d = len(sub(g, sh)) - armLen; if (d > 0) c += 60 * d * d + 12 * d; } { const g = add(ct, face9(m, C.yaw, to), S.r), d = len(sub(g, C.p('sh' + N(to)))) - armLen; if (d > 0) c += 30 * d * d + 3 * d; }
          { const dx = go.x - A.x, dz = go.z - A.z, o = (dx * Math.cos(A.yaw) - dz * Math.sin(A.yaw)) * h, f = dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw); c += 3 * Math.max(0, 0.5 - f) ** 2 + 4 * (o - S9.out) ** 2; if (f < 0.2) c += 2; }
          if (c < best.c) Object.assign(best, { c, t, go, ct, v: V((ct.x - go.x) / Th, -vd, (ct.z - go.z) / Th), A1, yr, vd, T, Th, to, tb: t + td, fast: true, H }); } } }
    return best.c < 1e9 ? best : null; }
  // where he takes it again: as he planned it, or as near to that as his arm gets
  function meetFast(b, m) { let best = { c: 1e9 }; const h = 1 / 60; for (let t = h; t < 1.4; t += h) { const f = fly(b, t); if (f.n + b.n < 1 || f.y < 0.35) continue; const A = Man.ahead(m, t), A2 = Man.ahead(m, t + h), sh = A.p('sh' + N(b.to)); if (f.y > sh.y - 0.02) continue; const u = face9(m, A.yaw, b.to), P = add(f, u, S.r), far = Math.max(0, len(sub(P, sh)) - armLen), dx = f.x - A.x, dz = f.z - A.z, fw = dx * Math.sin(A.yaw) + dz * Math.cos(A.yaw), out = (dx * Math.cos(A.yaw) - dz * Math.sin(A.yaw)) * b.to, ar = len(sub(P, add(b.p, V(m.vx, 0, m.vz), t))) / t;
      let c = 30 * far * far + 3 * far + (b.held ? 0.8 * t : 3 * (t - b.due) ** 2) + 6 * Math.max(0, 0.25 - fw) ** 2 + 3 * Math.max(0, 0.02 - out) ** 2 + 0.05 * Math.max(0, ar - 5) ** 2 + (f.n + b.n > 1 ? 1 : 0) + (b.held ? 0 : 0.08 * Math.max(0, Math.abs(f.vy) - 1) ** 2) + 2 * Math.max(0, 0.95 - f.y) ** 2; if (b.m && Math.abs(b.m.t - t) < 0.02) c -= 0.03; if (c < best.c) best = { c, t, over: far, far, dip: 0, sh, f, u, P, to: b.to }; } return best.c < 1e9 ? best : null; }
  /* ONE STEP: the stick (it may wait for the ball), the man, the ball and the arm */
  function go(b, m, st, dt) {
    m.ball = b.state === 'hand' ? b.hand : b.to; const s = say(b, m, st, dt); let J = Man.step(m, { x: s.x, z: s.z, low: s === st || s.low === undefined ? st.low : s.low, fast: s.fast === undefined ? st.fast : s.fast, wait9: FB && !m.gen && Math.hypot(m.vx, m.vz) > 1.5 && (g => ((b.x - m.x) * Math.cos(g) - (b.z - m.z) * Math.sin(g)) * (b.state === 'air' ? b.to : b.hand) < -0.08)(s.x || s.z ? Math.atan2(s.x, s.z) : Math.atan2(m.vx, m.vz)) }, dt); if (b.o.wait) J = answer(b, m, J, st, dt); return step(b, m, J, dt);
  }
  // THE BALL'S SAY. lean: while it is out of his hand the search knows where it will be. wait: a hard turn waits until it is back, S.waitMost at most
  // how far from him the ball comes to his hand if he goes st's way from now on, as hard as he can (as in wish, man.js)
  function away(b, m, st) { const T = b.state === 'air' ? (b.m ? b.m.t : 0.3) : b.plan.t + b.plan.T, f = b.state === 'air' ? fly(b, T) : b.plan.ct, l = Math.max(1, Math.hypot(st.x, st.z)), tx = st.x / l * Man.S.jog, tz = st.z / l * Man.S.jog, a = Math.hypot(tx, tz) > 0.1 ? Man.S.up : Man.S.down, dx = tx - m.vx, dz = tz - m.vz, d = Math.hypot(dx, dz) || 1e-6, u = Math.min(T, d / a), s = a * u * (T - u / 2) / d; return Math.hypot(f.x - m.x - m.vx * T - dx * s, f.z - m.z - m.vz * T - dz * s); }
  function say(b, m, st, dt) {
    const pd = b.state === 'hand' && b.vy < -0.5 && b.plan, air = b.state === 'air' || !!pd;   // once it is on its way down it is as good as gone
    if (FB) { const l = Math.hypot(st.x, st.z); b.sprint = !!b.held9 || !!st.fast && !st.low && l > 0.7; const out = b.fast && b.state === 'air' || pd && pd.fast && b.vy < -1.5 || b.state === 'hand' && b.plan && b.plan.fast && (b.t > 0.06 || (b.vx - m.vx) * Math.sin(m.yaw) + (b.vz - m.vz) * Math.cos(m.yaw) > 1), z = m.gen && !m.gen.last;
      if (out && z && !b.held9 && (!st.fast || st.low || Math.hypot(st.x - b.st.x, st.z - b.st.z) > 0.15)) { b.held9 = { x: b.st.x, z: b.st.z, t: 0 }; b.sprint = true; }
      if (b.held9) { b.held9.t += dt; b.held = null; if (out && b.held9.t < S9.wait) { b.waits = true; m.ballIn = b.m ? b.m.t : 0.3; return { x: b.held9.x, z: b.held9.z, low: false, fast: true }; } b.waited = b.held9.t; b.held9 = null; b.sprint = !!st.fast && !st.low && l > 0.7; b.st = { x: st.x, z: st.z }; b.hardT = 0; }
      // off from a stand: he waits until he has it, then throws it ahead and goes after it
      if (st.fast && !st.low && l > 0.7 && !m.gen && Math.hypot(m.vx, m.vz) < 1.2 && (b.go9 || 0) < S9.waitGo && (b.state === 'air' || b.vy < -0.6)) { b.go9 = (b.go9 || 0) + dt; b.waits = true; return { x: 0, z: 0, low: false, fast: false }; } if (l < 0.3 || m.gen) b.go9 = 0; }
    const l = Math.hypot(st.x, st.z), g = Math.hypot(b.st.x, b.st.z), hard = Math.hypot(st.x - b.st.x, st.z - b.st.z) > S.hard; b.waits = false;
    // thrown to the side away from the ball while a hand has it: the ball goes over with him, if nobody asked for a hand
    if (S.auto && hard && !air && !b.want && b.vy > 0 && l > 0.7 && !b.held) { const out = (st.x * Math.cos(m.yaw) - st.z * Math.sin(m.yaw)) * b.hand; if (out < -0.55 && busyOf(m) > 0.15) { b.want = true; b.look = 0; } }
    // thrown right back at a run: the 180 waits by itself. It is told when the ball is back in his hand and takes the best step from then on (bestIn in man.js)
    m.ballIn = b.state === 'air' ? (b.m ? b.m.t : 0.3) : pd ? pd.t + pd.T : 0; const v = Math.hypot(m.vx, m.vz), back = !st.low && l > 0.6 && v > Man.T.min && Man.faces(m) && (st.x * m.vx + st.z * m.vz) / l / v < Math.cos(Man.T.back) || !!m.pend || m.mode === 'set'; if (back && (b.held || hard)) { b.held = null; b.st = { x: st.x, z: st.z }; b.hardT = 0; return st; }
    if (b.o.wait && !b.held && hard && air && g > 0.3 && (st.x * b.st.x + st.z * b.st.z) < 0.7 * g * Math.max(l, 0.2)) b.held = { x: b.st.x, z: b.st.z, t: 0 };
    // nor does he leave a ball behind that would then come to his hand over S.leave m away, however little the stick was turned (M200)
    if (b.o.wait && !b.held && air && !(b.state === 'air' && b.loose) && !st.low && g > 0.3 && Math.hypot(st.x - b.st.x, st.z - b.st.z) > 0.15) { const a = away(b, m, st); if (a > S.leave && away(b, m, b.st) < a - 0.05) b.held = { x: b.st.x, z: b.st.z, t: 0 }; }
    if (b.held) { b.held.t += dt; if (!air || b.held.t > S.waitMost && (b.held.t > S.waitFar || away(b, m, st) < S.leave)) { b.held = null; b.st = { x: st.x, z: st.z }; return st; } else { b.waits = true; return { x: b.held.x, z: b.held.z }; } }
    { const e = hard ? 0 : 1 - Math.pow(0.5, dt / 0.03); b.st = { x: b.st.x + (st.x - b.st.x) * e, z: b.st.z + (st.z - b.st.z) * e }; } if (hard) { b.hardT = (b.hardT || 0) + dt; if (b.hardT > 0.12 || !(b.o.wait && air)) { b.st = { x: st.x, z: st.z }; b.hardT = 0; } } else b.hardT = 0; return st;
  }
  // while he waits his head, shoulders and trunk go the new way already; as he goes himself, that fades
  function answer(b, m, J, st, dt) {
    const U = b.up, on = b.waits ? 1 : 0, l = Math.hypot(st.x, st.z) || 1, tx = on * st.x / l * 0.3, tz = on * st.z / l * 0.3; let ty = 0; if (on && Math.hypot(st.x, st.z) > 0.3) ty = clamp(Math.atan2(Math.sin(Math.atan2(st.x, st.z) - m.yaw), Math.cos(Math.atan2(st.x, st.z) - m.yaw)), -1, 1);
    const half = on ? 0.05 : 0.09, y = 2 * 0.693 / half, e = Math.exp(-y * dt), sp = (x, v, t) => { const d = x - t, j = v + d * y; return [t + e * (d + j * dt), e * (v - j * y * dt)]; }; [U.x, U.vx] = sp(U.x, U.vx, tx); [U.z, U.vz] = sp(U.z, U.vz, tz); [U.y, U.vy] = sp(U.y, U.vy, ty); b.info.answer = Math.hypot(U.x, U.z) + Math.abs(U.y);
    if (Math.hypot(U.x, U.z) + Math.abs(U.y) < 1e-3) return J; let K = lean(J, V(U.z, 0, -U.x)); const yw = V(0, U.y * 0.35, 0), c = K.mid; for (const k of ['neck', 'chest', 'head', 'nose', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR']) K[k] = add(c, spin(sub(K[k], c), yw)); K.nose = add(K.head, spin(sub(K.nose, K.head), V(0, U.y * 0.45, 0))); return K;
  }

  // a ball too near his chest is pushed off, one too far out is brought in, but only until it goes that way at S.sling (m/s against him: less from the first, none from the second). Before M200 it got as fast as 7 and he let go of it like that: slung, up to 1.6 m away
  const calm = v => clamp((S.sling[1] - v) / (S.sling[1] - S.sling[0]), 0, 1);
  function step(b, m, J, dt) {
    b.t += dt; b.look -= dt; const I = b.info = { state: b.state, steer: 0, kick: 0, waits: b.waits, answer: b.info.answer }, nm = N(b.state === 'hand' ? b.hand : b.to), sh = J['sh' + nm], vx = b.x;
    if (b.state === 'hand') {
      if (b.look <= 0 || b.lx !== m.c || !b.plan) { b.plan = sprints(m, b) && planFast(b, m) || plan(b, m); b.look = 0.05; b.lx = m.c; } const p = b.plan, h = b.hand; p.t -= dt;
      // up and down: the push as planned
      let ay; if (b.vy > 0) ay = -p.A1; else { const d = Math.max(0.004, b.y - p.yr); ay = -clamp((p.vd * p.vd - b.vy * b.vy) / 2 / d, S.g, S.slap); } if (b.vy > 0 && !p.A1) ay = -S.g;
      const tl = b.vy > 0 ? Math.max(p.t, 0.02) : Math.max(0.012, 2 * (b.y - p.yr) / (p.vd - b.vy)); p.t = tl;
      // sideways: the least push that brings it to where he will meet it, strongest at first
      const pT = p.fast ? p.Th : p.T, h3 = pT + tl, i3 = Math.max(1e-5, (h3 ** 3 - pT ** 3) / 3), a = V((p.ct.x - b.x - b.vx * h3) * h3 / i3, 0, (p.ct.z - b.z - b.vz * h3) * h3 / i3); { const l = Math.hypot(a.x, a.z); if (l > S.sideMost) { a.x *= S.sideMost / l; a.z *= S.sideMost / l; } } a.y = ay;
      { const cx = (J.pelvis.x + J.mid.x) / 2, cz = (J.pelvis.z + J.mid.z) / 2, dx = b.x - cx, dz = b.z - cz, d = Math.hypot(dx, dz) || 1e-6, o = S.chest - d; if (o > 0) { const out = ((b.vx - m.vx) * dx + (b.vz - m.vz) * dz) / d, k = 500 * o * calm(out) - 24 * Math.min(0, out); a.x += dx / d * k; a.z += dz / d * k; } }   // not through his own chest
      for (const s of 'LR') for (const [p0, p1] of [['hip', 'knee'], ['knee', 'ankle']]) { const P0 = J[p0 + s], P1 = J[p1 + s], d = sub(P1, P0), t = clamp(((b.x - P0.x) * d.x + (b.y - P0.y) * d.y + (b.z - P0.z) * d.z) / dot(d, d), 0, 1), dx = b.x - P0.x - d.x * t, dz = b.z - P0.z - d.z * t, l = Math.hypot(dx, dz) || 1e-6, o = S.legOut - Math.hypot(l, b.y - P0.y - d.y * t); if (o > 0) { const k = Math.min(S.legPush, S.legK * o); a.x += dx / l * k; a.z += dz / l * k; } }   // nor his legs, but softly: the ball may clip his own calf, it must not be kicked away by it
      { const f = V(b.x - sh.x, b.y - sh.y, b.z - sh.z), l = len(f), far = l - armLen - S.r * 0.6; if (far > 0) { const out = ((b.vx - m.vx) * f.x + (b.vz - m.vz) * f.z) / l, k = 500 * far * calm(-out) + 24 * Math.max(0, out); a.x -= f.x / l * k; a.z -= f.z / l * k; } }
      let f = V(a.x, clamp(a.y + S.g, -S.slap, S.lift), a.z); { const l = Math.hypot(f.x, f.z); if (l > S.sideMost) { f.x *= S.sideMost / l; f.z *= S.sideMost / l; } }
      if (b.vy < 0) f.y = Math.min(f.y, 0); { const e = 1 - Math.pow(0.5, dt / (p.fast ? 0.006 : S.ease)); b.f = add(b.f, sub(f, b.f), e); f = b.f; }
      // the hand goes round the ball to where that push needs it: never under it
      const fm = len(f), rest = p.fast ? face9(m, m.yaw, h) : b.vy > 0 ? face(m, m.yaw, h, b.vx - m.vx, b.vz - m.vz) : dirW(m.yaw, h * 0.35, 0.95, 0); let t = add(rest, unit(f), -(p.fast ? Math.min(0.8, fm / 40) : Math.min(2.5, fm / 5))); if (len(t) < 0.05) t = rest; t = unit(t); if (t.y < -0.12) t = unit(V(t.x, -0.12 * Math.hypot(t.x, t.z), t.z)); b.u = toward(b.u, t, (p.fast ? 9 : S.round) * dt);
      // only what that hand can push
      { const n = mul(b.u, -1), al = dot(f, n), pr = add(f, n, -al), pl = len(pr), mx = Math.tan(S.cone) * Math.max(0, al); f = al <= 0 ? V(0, 0, 0) : pl > mx ? add(mul(n, al), pr, mx / pl) : f; if (!Number.isFinite(f.x)) f = V(0, 0, 0); }
      I.push = f; b.vx += f.x * dt; b.vy += (f.y - S.g) * dt; b.vz += f.z * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      b.slip = b.apart > S.lose ? (b.slip || 0) + dt : 0;   // out of his reach, trunk and all: it is no longer his
      const late = p.fast && b.y > 0.62 && b.apart < 0.02 && Math.hypot((p.ct.x - b.x) / p.Th - b.vx, (p.ct.z - b.z) / p.Th - b.vz) > 0.35;
      if (b.vy < 0 && !late && (b.y <= p.yr + 0.002 || b.y < 0.2) || b.vy < -2 && b.apart > 0.03 || b.slip > 0.03) {
        const own = b.slip <= 0.03; b.loose = !own; if (!own) b.slips++; b.log.push({ t: m.t, k: own ? 'go' : 'slip', hand: b.hand, to: p.to, held: b.t, y: b.y, vy: b.vy }); b.goHand = b.hand; b.fast = own && !!p.fast; b.due = p.T; b.state = I.state = 'air'; b.to = p.to; b.crossed = p.to !== b.hand; if (p.to !== b.hand) { b.want = false; b.asked = false; } b.n = 0; b.t = 0; b.m = null; b.look = 0; b.slip = 0; b.free = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz };
      }
    } else {
      for (const o of [b, b.free]) { const n0 = o === b ? b.n : b.free.n || 0; o.vy -= S.g * dt; o.x += o.vx * dt; o.y += (o.vy + 0.5 * S.g * dt) * dt; o.z += o.vz * dt; if (o.y < S.r && o.vy < 0) { const vi = o.vy; o.y = S.r + (S.r - o.y) * S.e; o.vy = -vi * S.e; if (b.fast && !n0) { o.vx *= S9.grip; o.vz *= S9.grip; } if (o !== b) o.n = n0 + 1; if (o === b) { b.n++; I.bounce = true; b.look = 0; b.log.push({ t: m.t, k: 'floor', hand: b.to, n: b.n }); } } }
      if (b.lx !== m.c) b.look = 0; b.lx = m.c; if (b.m) b.m.t -= dt; b.due -= dt; if (b.look <= 0) { b.m = b.fast && meetFast(b, m) || meet(b, m); b.look = 0.03; if (b.m && b.m.to !== b.to) { b.to = b.m.to; if (b.crossed) { b.want = b.asked = true; b.crossed = false; } b.log.push({ t: m.t, k: 'other', hand: b.to }); } }
      // HELP, small and unseen (docs/design-principles.md, 11). Asked again at every step of the ball as it would fly without any (b.free): where would it be when his hand is there? Within his arm and S.over of trunk: no help, and what was given goes back.
      // Farther off: as good as lost, and it is brought only just that near: at the floor (S.spin, m/s), then on its way up (S.air, m/s²; S.back if it is far off or on its second bounce)
      const M_ = b.m; if (M_ && (S.spin || S.air) && (b.n || b.loose)) { const o = b.free, t = Math.max(M_.t, 0.02), g = V(o.x + o.vx * t + M_.P.x - M_.f.x - M_.sh.x, M_.P.y - M_.sh.y, o.z + o.vz * t + M_.P.z - M_.f.z - M_.sh.z), l = Math.hypot(g.x, g.z) || 1, far = len(g) - armLen; let dx = 0, dz = 0; I.lost = far > S.over;
        if (I.lost) { const R = armLen + S.over * 0.7, w = Math.min(l, l - Math.sqrt(Math.max(0, R * R - g.y * g.y))); dx = -g.x / l * w; dz = -g.z / l * w; }
        const ex = dx - (b.x - o.x) - (b.vx - o.vx) * t, ez = dz - (b.z - o.z) - (b.vz - o.vz) * t, e = Math.hypot(ex, ez);
        if (e > 0.005) { if (I.bounce && S.spin) { const d = Math.min(S.spin, e / Math.max(0.12, t)); b.vx += ex / e * d; b.vz += ez / e * d; I.kick = d; b.look = 0; } else if (S.air) { const d = Math.min(b.n > 1 || b.t > 0.7 || far > 0.7 ? S.back : S.air, 2 * e / t / t); b.vx += ex / e * d * dt; b.vz += ez / e * d * dt; I.steer = d; } } }
      I.stray = Math.hypot(b.x - b.free.x, b.y - b.free.y, b.z - b.free.z);
    }
    { const to = b.state === 'air' && b.n && b.m ? b.m.dip : 0, y = 2 * 0.693 / (to > (m.dip || 0) ? 0.06 : 0.12), x = (m.dip || 0) - to, j = (b.dv || 0) + x * y, e = Math.exp(-y * dt); m.dip = Math.max(0, to + e * (x + j * dt)); b.dv = e * (b.dv - j * y * dt || 0); I.dip = m.dip; }
    // THE PALM: on the ball, or on its way to where it will meet it. It is a mass too: no quicker change than S.armAcc
    const h = b.state === 'hand' ? b.hand : b.to, n2 = N(h), body = V(m.vx, 0, m.vz); if (b.arm !== h) { if (b.arm && b.dr) handBack(b, m, N(b.arm)); if (b.arm && b.dr) { const o = b.dr[n2]; b.pv = o.v; b.p = add(o.p, o.v, dt); } b.arm = h; }
    if (b.state === 'hand') { const q = b.uo && b.uo.t > m.t - dt * 1.5 ? mul(sub(b.u, b.uo.u), S.r / dt) : V(0, 0, 0); b.uo = { u: b.u, t: m.t }; track(b, add(V(b.x, b.y, b.z), b.u, S.r), V(b.vx + q.x, b.vy + q.y, b.vz + q.z), dt, S.armAcc * (b.plan && b.plan.fast ? 5 : 1.6), b.plan && b.plan.fast ? 120 : 60); if (b.plan && b.plan.fast) { const d = sub(b.p, V(b.x, b.y, b.z)), l = len(d); if (l < S.r) b.p = add(b.p, unit(d), S.r - l); } }
    else if (b.own = !!(b.fast && b.t > 0.06 && (!b.m || b.m.t > S9.reach))) { const q = palmAt(J, n2), o = b.ownP && m.t - b.ownP.t < dt * 1.5 ? b.ownP.p : q; b.ownP = { p: q, t: m.t }; track(b, q, mul(sub(q, o), 1 / dt), dt, S.armAcc * 0.8); }
    else if (b.m && (b.n || b.t > 0.05)) { const q = b.m, t = Math.max(q.t, 0.02), a = drive(b.p, b.pv, q.P, V(b.vx, clamp(q.f.vy, 0, 3) * 0.8, b.vz), Math.max(t, 0.03), S.handAcc); b.pv = add(b.pv, a, dt); b.p = add(b.p, b.pv, dt); b.u = toward(b.u, q.u, S.turn * dt); const d = sub(b.p, V(b.x, b.y, b.z)), l = len(d); if (l < S.r) b.p = add(b.p, unit(d), Math.min(S.r - l, 2.5 * dt)); }
    else { const tv = add(body, V(0, -0.2, 0)), a = mul(sub(tv, b.pv), 18), l = len(a); b.pv = add(b.pv, l > 90 ? mul(a, 90 / l) : a, dt); b.p = add(b.p, b.pv, dt); }   // he follows through
    const K = bend(b, m, J, h, dt), q0 = palmAt(K, N(-h)); freeArm(b, K, h, m, dt); { const w = b.dr, f = n => { const p = palmAt(K, n), d = armLocal(K, m, n, V(b.w.x * Math.cos(m.yaw) + b.w.z * Math.sin(m.yaw), b.w.y, -b.w.x * Math.sin(m.yaw) + b.w.z * Math.cos(m.yaw))); return { p, v: w ? mul(sub(p, w[n].p), 1 / dt) : V(0, 0, 0), d, d0: w ? w[n].d : d }; }; b.dr = { L: f('L'), R: f('R') }; b.back = null; } b.q = q0;   // as drawn
    let palm = palmAt(K, n2);
    if (b.state === 'air' && b.n && b.m) { // is his hand on it? Then he has it
      const d = sub(palm, V(b.x, b.y, b.z)), l = len(d), near = l - S.r; if (near < 0.03 && b.y > 0.25 && (b.m.t <= dt * 1.5 || near < 0.008 && Math.abs(b.m.f.y - b.y) < (b.fast ? 0.03 : 0.12)) || near < 0.05 && b.m.t <= dt) { b.hand = b.to; b.state = 'hand'; b.u = unit(d); if (b.u.y < -0.1) b.u = unit(V(b.u.x, -0.1, b.u.z)); b.f = V(0, 0, 0); b.log.push({ t: m.t, k: 'met', hand: b.hand, y: b.y, vy: b.vy, gap: near, air: b.t, n: b.n, stray: I.stray }); I.met = true; b.t = 0; b.plan = null; b.look = 0; }
      else if (b.m.t <= dt) { b.m = null; b.look = 0; } }
    { const w = b.state === 'air' ? V(b.vz / S.r * 0.8, 0, -b.vx / S.r * 0.8) : V(0, 0, 0), k = 1 - Math.pow(0.5, dt / 0.05); b.sp = add(b.sp, sub(w, b.sp), k); const a = len(b.sp) * dt / 2, u = unit(b.sp), s = Math.sin(a), c = Math.cos(a), [x, y, z, q] = b.turn, X = u.x * s, Y = u.y * s, Z = u.z * s, r = [c * x + X * q + Y * z - Z * y, c * y - X * z + Y * q + Z * x, c * z + X * y - Y * x + Z * q, c * q - X * x - Y * y - Z * z], l = Math.hypot(...r); b.turn = r.map(v => v / l); }
    I.palm = palm; I.hand = h; I.lag = len(sub(b.p, palm)); I.track = b.state === 'hand' ? len(sub(b.p, V(b.x, b.y, b.z))) - S.r : 0; b.apart = I.apart = len(sub(palm, V(b.x, b.y, b.z))) - S.r; return K;
  }
  // the palm follows its place on the ball, position and speed, no harder than an arm can
  function track(b, p, v, dt, most, w = 60) { const a = add(mul(sub(p, b.p), w * w), sub(v, b.pv), 2 * w), l = len(a), k = Math.min(1, most / (l || 1)); b.pv = add(b.pv, a, k * dt); b.p = add(b.p, b.pv, dt); }

  /* THE BODY TO THE BALL: the trunk turns over the hips as little as brings the shoulder near enough, then the arm (as in Ball trial C) */
  const UPPER = ['spine', 'mid', 'neck', 'chest', 'head', 'nose', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR'], ABOVE = { pelvis: UPPER, spine: UPPER.slice(1), mid: UPPER.slice(2) };
  function lean(J, w) { const K = Object.assign({}, J); if (len(w) < 1e-6) return K; const t = mul(w, 1 / 3), hd = sub(J.head, J.neck), ns = sub(J.nose, J.head); for (const o of ['pelvis', 'spine', 'mid']) { const c = K[o]; for (const k of ABOVE[o]) K[k] = add(c, spin(sub(K[k], c), t)); } K.head = add(K.neck, hd); K.nose = add(K.head, ns); return K; }
  function bend(b, m, J, h, dt) {
    const n = N(h), R = armLen, q = b.state === 'air' && b.n && b.m && b.m.t < S.early ? b.m : null; let T = b.p; const E = T; if (b.state === 'air' && !q) { const s0 = J['sh' + n], d = sub(T, s0), l = len(d); if (l > R) T = add(s0, d, R / l); }   // the hand that follows through does not pull the trunk down with it
    if (q) { const s0 = J['sh' + n], d = sub(q.P, q.sh); if (len(d) > len(sub(E, s0))) T = add(s0, d);
      else { const k = calmOf(m), a = sub(E, s0), l = len(a), most = Math.max(R, len(d)) + (1 - k) * 0.4; if (k > 0 && l > most) T = add(s0, a, most / l); } }   // where the hand is after it followed through can be lower than his arm reaches: his trunk goes down for the meeting, not for that (M200: his shoulder dropped after every bounce)
    let w = V(0, 0, 0), K = J;
    for (let i = 0; i < 5; i++) { const s = K['sh' + n], d = sub(T, s), l = len(d), o = l - R; if (o < 0.002) break; const a = sub(s, K.pelvis), x = cross(a, d), z = len(x) / (l * dot(a, a)); if (z < 1e-4) break; w = add(w, unit(x), Math.min(0.4, o * 1.35 / Math.max(0.3, len(x) / l))); const wl = len(w); if (wl > S.lean) { w = mul(w, S.lean / wl); K = lean(J, w); break; } K = lean(J, w); }
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw), lw = V(w.x * c - w.z * s, w.y, w.x * s + w.z * c); { const y = 2 * 0.693 / S.leanHalf, e = Math.exp(-y * dt); for (const k of 'xyz') { const x = b.w[k] - lw[k], j = b.wv[k] + x * y; b.w[k] = lw[k] + e * (x + j * dt); b.wv[k] = e * (b.wv[k] - j * y * dt); } }
    K = lean(J, V(b.w.x * c + b.w.z * s, b.w.y, -b.w.x * s + b.w.z * c)); b.info.lean = len(b.w);
    if (b.back) { const n = b.back, d = b.dr[n].d, k = V(b.w.x * c + b.w.z * s, b.w.y, -b.w.x * s + b.w.z * c), f = q => { const l = Math.hypot(...q), w = V((q[0] * c + q[2] * s) / l, q[1] / l, (-q[0] * s + q[2] * c) / l); return spin(w, k); }; K['elbow' + n] = add(K['sh' + n], f(d[0]), UA); K['wrist' + n] = add(K['elbow' + n], f(d[1]), FA); K['tip' + n] = add(K['wrist' + n], f(d[2]), 2 * HA); }
    armTo(K, J, n, E, b.own && b.state === 'air' ? null : b.u, m, h, b, dt); return K;
  }
  // an arm that lets go is the man's again (armOff in man.js): from where it is drawn, with the speed it has, it goes over into his own arm as a turn of its bones. So it is never longer than it is
  function armLocal(K, m, n, w) { const c = Math.cos(m.yaw), s = Math.sin(m.yaw), back = mul(w, -1); return [['sh', 'elbow'], ['elbow', 'wrist'], ['wrist', 'tip']].map(([p, q]) => { const d = spin(sub(K[q + n], K[p + n]), back); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; }); }
  function handBack(b, m, n) { const j = n === 'L' ? 0 : 3; if (!m.drew) return; b.back = n; const q = b.dr[n]; m.armV = m.armV || {}; for (let k = 0; k < 3; k++) { m.drew[j + k] = q.d[k].slice(); m.armV[j + k] = [q.d0[k].slice(), q.d[k].slice()]; } }
  // the ball is taken away
  function take(b, m) { const h = b.state === 'hand' ? b.hand : b.to; if (b.dr) { if (b.fr && len(b.fr.d) > 1e-4) { handBack(b, m, N(-h)); if (m.armRaw) for (let k = 0; k < 3; k++) m.armRaw[(h > 0 ? 3 : 0) + k] = true; } handBack(b, m, N(h)); } m.ball = 0; }
  /* THE FREE ARM (M200). The recordings' free arms know nothing of the ball arm: in a run the one swung across the other, and out of a turn a hand went behind his back. Its wrist is moved as little as keeps the hand
     no further back than a runner's and on its own side there, and the forearm S.room away from the ball's. b.fr: what is moved now, in the frame of his hips; it eases in and out. Only drawn: the search and the ball do not see it */
  const least = (v, lo, s) => { const x = v - lo; return x > s ? v : lo + s * Math.exp(x / s - 1); };   // v, but never under lo: bent off softly from s above it
  const between = (p1, q1, p2, q2) => { const d1 = sub(q1, p1), d2 = sub(q2, p2), w = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, w), c = dot(d1, w), k = dot(d1, d2), n = a * e - k * k; let u = n > 1e-9 ? clamp((k * f - c * e) / n, 0, 1) : 0, t = (k * u + f) / e; if (t < 0) { t = 0; u = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; u = clamp((k - c) / a, 0, 1); } return sub(add(p1, d1, u), add(p2, d2, t)); };   // from the second to the first where they come nearest
  function reachTo(K, n, w) { const s = K['sh' + n], e0 = K['elbow' + n], w0 = K['wrist' + n]; let d = sub(w, s), l = len(d); const most = (UA + FA) * 0.985, lo = 0.2; if (l > most || l < lo) { const k = clamp(l, lo, most); w = add(s, d, k / (l || 1e-6)); d = sub(w, s); l = k; } const u = unit(d), u0 = unit(sub(w0, s)); let p = sub(e0, s); { const x = cross(u0, u), a = Math.atan2(len(x), dot(u0, u)); if (len(x) > 1e-6) p = spin(p, mul(unit(x), a)); } p = add(p, u, -dot(p, u)); if (len(p) < 1e-4) return { e: e0, w: w0, t: K['tip' + n] }; p = unit(p);
    const c = clamp((UA * UA + l * l - FA * FA) / (2 * UA * l), -1, 1), e = add(add(s, u, UA * c), p, UA * Math.sqrt(1 - c * c)), f0 = unit(sub(w0, e0)), f = unit(sub(w, e)), x = cross(f0, f), hd = sub(K['tip' + n], w0); return { e, w, t: add(w, len(x) > 1e-6 ? spin(hd, mul(unit(x), Math.atan2(len(x), dot(f0, f)))) : hd) }; }
  function freeArm(b, K, h, m, dt) {
    const g = -h, n = N(g), o = N(h), P = K.pelvis, hx = K.hipL.x - K.hipR.x, hz = K.hipL.z - K.hipR.z, hl = Math.hypot(hx, hz) || 1, L = V(hx / hl, 0, hz / hl), A = V(-L.z, 0, L.x), out = v => dot(v, L) * g, ahead = v => dot(v, A), w0 = K['wrist' + n], p0 = palmAt(K, n); if (!b.fr || b.fr.n !== n) b.fr = { n, d: V(0, 0, 0), v: V(0, 0, 0) };
    // not behind his back
    const v = sub(p0, P), q9 = b.q9 = (b.q9 || 0) + ((FB && m.gen ? 1 : 0) - (b.q9 || 0)) * (1 - Math.pow(0.5, dt / 0.08)), fw = least(ahead(v), -S.behind - (S9.behind - S.behind) * q9, 0.09), k = clamp((-0.02 - fw) / 0.16, 0, 1), far = k * k * (3 - 2 * k), si = far > 0 ? out(v) + far * (least(out(v), S.side + (S9.side - S.side) * q9, 0.06) - out(v)) : out(v); let w = add(add(w0, A, fw - ahead(v)), L, g * (si - out(v)));
    // not across the ball's arm: out to its own side
    for (let i = 0; i < 6; i++) { const r = reachTo(K, n, w), c = between(r.e, r.t, K['elbow' + o], K['tip' + o]), l = len(c), need = least(l, S.room, S.roomSoft) - l; if (need < 0.002) break; const q = add(mul(L, g), c, 0.5 / Math.max(l, 0.08)); w = add(r.w, unit(q), Math.min(0.12, need * 1.3)); }
    const t0 = sub(w, w0), t = V(dot(t0, L), t0.y, dot(t0, A)), F = b.fr, half = len(t) > len(F.d) ? S.freeIn : S.freeOut, y = 2 * 0.693 / half, e = Math.exp(-y * dt); for (const c of 'xyz') { const x = F.d[c] - t[c], j = F.v[c] + x * y; F.d[c] = t[c] + e * (x + j * dt); F.v[c] = e * (F.v[c] - j * y * dt); } if (len(F.d) < 1e-5 && len(t) === 0 && !F.lag) { F.d = V(0, 0, 0); F.v = V(0, 0, 0); return; }
    const r = reachTo(K, n, add(add(add(w0, L, F.d.x), A, F.d.z), V(0, F.d.y, 0))); F.lag = false;
    { const o = b.pole && b.pole[n], s = K['sh' + n], c = Math.cos(m.yaw), z = Math.sin(m.yaw); if (o && m.t - o.t < 0.05) { const d = sub(r.w, s), u = unit(d), el = sub(r.e, s), al = dot(el, u), p = add(el, u, -al), pl = len(p); let q = V(o.x * c + o.z * z, o.y, -o.x * z + o.z * c); q = add(q, u, -dot(q, u)); if (pl > 0.01 && len(q) > 0.05) { q = unit(q); const p1 = unit(p); if (Math.acos(clamp(dot(q, p1), -1, 1)) > S.freeElbow * dt) { F.lag = true; r.e = add(add(s, u, al), unit(toward(q, p1, S.freeElbow * dt)), pl); } } } }   // the elbow does not flip to its other side
    K['elbow' + n] = r.e; K['wrist' + n] = r.w; K['tip' + n] = r.t; b.info.free = len(F.d);
    { const s = K['sh' + n], u = unit(sub(r.w, s)), z = Math.sin(m.yaw), c = Math.cos(m.yaw); let p = sub(r.e, s); p = add(p, u, -dot(p, u)); if (len(p) > 1e-3) { p = unit(p); (b.pole = b.pole || {})[n] = { x: p.x * c - p.z * z, y: p.y, z: p.x * z + p.z * c, t: m.t }; } (b.hd = b.hd || {})[n] = { d: unit(sub(r.t, r.w)), yaw: m.yaw, t: m.t }; }   // if the ball comes to this hand, it goes on from here
  }
  function armTo(K, J, n, palm, nor, m, side, b, dt, e = 1) {
    const s = K['sh' + n], own = unit(sub(K['tip' + n], K['wrist' + n])), c = Math.cos(m.yaw), z = Math.sin(m.yaw); let hd = own;
    if (nor) { let f = sub(palm, s); f = add(f, V(z, 0, c), 0.35); f = V(f.x, f.y * 0.3, f.z); hd = add(f, nor, -dot(f, nor)); hd = unit(hd); }
    { const q = (b.hd = b.hd || {})[n]; if (nor || q && m.t - q.t < 0.05) { const o = q && m.t - q.t < 0.05 ? spin(q.d, V(0, m.yaw - q.yaw, 0)) : own; hd = toward(o, hd, S.turn * dt); b.hd[n] = { d: hd, yaw: m.yaw, t: m.t }; } }
    let wr = add(palm, hd, -HA), d = sub(wr, s), l = len(d); const most = (UA + FA) * 0.992; if (nor) for (let k = 0.1, h0 = hd, line = unit(sub(palm, s)); l > most && k < 1.05; k += 0.1) { hd = unit(add(mul(h0, 1 - k), line, k)); wr = add(palm, hd, -HA); d = sub(wr, s); l = len(d); }
    if (l > most) { wr = add(s, d, most / l); d = sub(wr, s); l = most; }
    const least = 0.14; if (l < least) { d = l > 1e-4 ? mul(d, least / l) : V(0, -least, 0); l = least; wr = add(s, d); }
    const u = unit(d), el = sub(K['elbow' + n], s); let p = add(unit(el), V(c * side * 0.45 - z * 0.5, -0.1, -z * side * 0.45 - c * 0.5), nor ? 1 : 0.2); p = unit(add(p, u, -dot(p, u)));
    { const o = (b.pole = b.pole || {})[n], fresh = o && m.t - o.t < 0.05; let w = fresh ? V(o.x * c + o.z * z, o.y, -o.x * z + o.z * c) : unit(el); w = add(w, u, -dot(w, u)); if (len(w) > 0.05) { w = unit(w); p = toward(w, p, S.elbow * dt); p = unit(add(p, u, -dot(p, u))); } b.pole[n] = { x: p.x * c - p.z * z, y: p.y, z: p.x * z + p.z * c, t: m.t }; }
    const ca = clamp((UA * UA + l * l - FA * FA) / (2 * UA * l), -1, 1), sa = Math.sqrt(1 - ca * ca);
    K['elbow' + n] = add(add(s, u, UA * ca), p, UA * sa); K['wrist' + n] = wr; K['tip' + n] = add(wr, hd, 2 * HA);
  }
  return { make, go, step, swap, take, S, S9, fly, palmAt };
};
if (typeof module !== 'undefined') module.exports = BallOf;
