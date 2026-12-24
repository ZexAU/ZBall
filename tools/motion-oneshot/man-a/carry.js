// carry.js: HOW HE CARRIES HIMSELF, worked out (M201, way one). The recording keeps the body, the steps and the timing; the arms that have no ball, and the knees and feet as he stands, are ours. Works in the page and in node.
//   const Carry = CarryOf(Man);  after every step:  K = Carry.go(m, J, dt)   J: his joints out of man.js or ball.js. They are not changed, and nothing the man lives by is touched (only m.carry is written), so he goes the same way to the bit.
// THE ARMS swing by his own legs: an arm goes forward as the leg across from it does. So a long stride has a long swing, a short step a small one, and the timing is the recording's.
//   What the swing is mixed from: a stand (loose, hands in front), ready (a shuffle, a short step, L2: elbows off, hands low and wide, hardly a swing), a run, and on top the drive of a start, as long as he speeds up.
//   In a cut, a brake or the 180 the recorded arms stay for the most part.
// THE SPRINT (M203): there an arm with no ball is this file's alone. man.js writes a sprinter's arms into his strides, but only the ball's arm still shows them. It swings with the stride he is in, as far as that step is long:
//   small beside the short first steps, full in the long ones, less beside a ball. So the hand is never quicker than the run.
// The numbers are player 102's and ACCAD's two men at the same speeds (check-carry/table.js), not taste.
'use strict';
const CarryOf = Man => {
  const S = {   // pump: the upper arm's middle, degrees ahead of hanging; gain: how much of the legs' swing it takes; bend: the elbow, and how much more of it as the arm comes forward (degrees a degree); out: the upper arm off the trunk; inw: the forearm turned in, in front of him; w: how much is ours, the rest recorded
    stand: { pump: -2, gain: 0.3, bend: 42, more: 0.2, out: 13, inw: 16, w: 0.8 },
    ready: { pump: 10, gain: 0.35, bend: 72, more: 0.2, out: 25, inw: 4, w: 0.8 },
    run:   { pump: -26, gain: 0.78, bend: 76, more: 0.8, out: 15, inw: 8, w: 0.92 },
    drive: { pump: -14, gain: 0.55, bend: -4, out: 2 }, ballGain: 0.7,          // a start; the free arm beside a ball (102's: 34 degrees where ACCAD's men have 47)
    from: 0.9, to: 2.6, acc: [1.5, 5], cutKeep: 0.65, lowKeep: 0.75,               // m/s ahead: from here to there it is a run; m/s² ahead: from here to there a start; how much of a cut's own arms stays, of L2's (player 102's own stance)
    half: 0.07, legHalf: 0.022, take: 0.2, give: 0.28,            // s to half: from one way of carrying to another; the arm behind the leg. s in all: an arm that goes for the ball; one that comes from it
    sprint: { mid: -11, swing: 53, long: 2.0, ball: 0.8, lean: 0.7, bend: [78, 98], side: [0.10, 0.20], cross: 0.30, half: 0.07 },   // the upper arm about the trunk: its middle and how far to each side of it (degrees; 42 before, 64 behind at full speed: P's, The sprint 2) in a step of so many m; beside a ball; how much of the trunk's lean the arm goes with; the elbow's inside angle in front and behind; out behind, across in front; s to half: into it and out of it
    room: 0.21,                                   // m: his forearm from the ball arm's
    clear: -0.007, most: 40,                                         // m between an arm and the trunk of the game's full body (under 0: flesh gives that much); the upper arm goes out by so many degrees at most for it
    feet: 0.33, least: 0.30, step: 0.26, lift: 0.035, knee: 0.99     // m between the ankles as he stands (102: 27, ACCAD's men 33 cm); under this he sets a foot out, in so many s, so high; the knee's place across, of the ankle's
  };
  const L = Man.LEN, UA = L.elbowL, FA = L.wristL, HA = L.tipL, R = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const V = (x, y, z) => ({ x, y, z }), add = (a, b, k = 1) => V(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = a => Math.hypot(a.x, a.y, a.z), unit = a => { const l = len(a) || 1e-9; return V(a.x / l, a.y / l, a.z / l); }, cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const about = (v, u, a) => { const c = Math.cos(a), s = Math.sin(a), x = cross(u, v), d = dot(u, v) * (1 - c); return V(v.x * c + x.x * s + u.x * d, v.y * c + x.y * s + u.y * d, v.z * c + x.z * s + u.z * d); };
  const turned = (a, b, w) => { const x = cross(a, b), s = len(x), an = Math.atan2(s, dot(a, b)); return s < 1e-6 ? a : about(a, unit(x), an * w); };   // from a towards b, by w of the way
  const spring = (o, k, to, half, dt) => { const y = 2 * 0.69314718 / half, x = o[k] - to, j = o[k + 'v'] + x * y, e = Math.exp(-y * dt); o[k] = to + e * (x + j * dt); o[k + 'v'] = e * (o[k + 'v'] - j * y * dt); return o[k]; };
  const KEYS = ['pump', 'gain', 'bend', 'more', 'out', 'inw', 'w'];
  function make(m, J) { const c = m.carry = { on: { L: 0, R: 0 }, x: { L: 0, Lv: 0, R: 0, Rv: 0 }, leg: { L: 0, Lv: 0, R: 0, Rv: 0 }, p: {}, vf: 0, vfv: 0, af: 0, afv: 0, st: 0, stv: 0, fast: 0, fastv: 0, last: null, rest: 0, foot: [0, 1].map(() => ({ x: 0, xv: 0, z: 0, zv: 0, t: -1, x0: 0, z0: 0, x1: 0, z1: 0, up: 0, upv: 0 })) }; for (const k of KEYS) { c.p[k] = S.stand[k]; c.p[k + 'v'] = 0; } for (const n of 'LR') c.on[n] = m.ball && (m.ball > 0) === (n === 'L') ? 0 : 1; return c; }
  // nearest way between two forearms, from the second to the first
  const between = (p1, q1, p2, q2) => { const d1 = sub(q1, p1), d2 = sub(q2, p2), w = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, w), c = dot(d1, w), k = dot(d1, d2), n = a * e - k * k; let u = n > 1e-9 ? clamp((k * f - c * e) / n, 0, 1) : 0, t = (k * u + f) / e; if (t < 0) { t = 0; u = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; u = clamp((k - c) / a, 0, 1); } return len(sub(add(p1, d1, u), add(p2, d2, t))); };

  // how soon the ball is in the hand it goes to
  const soon = (m, dt) => { const b = m.ballOf; return !b || b.state === 'hand' ? dt * 4 : b.m && b.n ? Math.max(b.m.t, dt) : 1; };
  // how deep an arm lies in the trunk of the game's full body (m, under 0: clear). RING: src/charrig.js at 1.9 m, up from the hips (0) to the shoulders (1): half as wide, half as deep
  const RING = [[-0.1, 0.162, 0.11], [0, 0.171, 0.11], [0.3, 0.156, 0.105], [0.55, 0.167, 0.115], [0.8, 0.195, 0.12], [1, 0.19, 0.1]];
  function within(J, q, sh) { const top = V((J.shL.x + J.shR.x) / 2, (J.shL.y + J.shR.y) / 2, (J.shL.z + J.shR.z) / 2), a = sub(top, J.pelvis), aa = dot(a, a), s = unit(V(J.shL.x - J.shR.x, 0, J.shL.z - J.shR.z)), h = unit(V(J.hipL.x - J.hipR.x, 0, J.hipL.z - J.hipR.z)); let w = -9;
    for (const [A, B, u0, rad, n] of [[sh, q.e, 0.55, 0.045, 3], [q.e, q.w, 0, 0.036, 4], [q.w, q.t, 0, 0.02, 2]]) for (let i = 0; i <= n; i++) { const p = add(A, sub(B, A), u0 + (1 - u0) * i / n), d = sub(p, J.pelvis), u = dot(d, a) / aa; if (u < -0.1 || u > 1) continue; const e = add(d, a, -u), l = unit(add(h, sub(s, h), Math.max(0, u))), x = dot(e, l), z = Math.sqrt(Math.max(0, dot(e, e) - x * x)); let k = 0; while (k < 4 && RING[k + 1][0] < u) k++; const t = (u - RING[k][0]) / (RING[k + 1][0] - RING[k][0]), wd = RING[k][1] + (RING[k + 1][1] - RING[k][1]) * t + rad, dp = RING[k][2] + (RING[k + 1][2] - RING[k][2]) * t + rad; w = Math.max(w, (1 - Math.hypot(x / wd, z / dp)) * (Math.abs(x / wd) > Math.abs(z / dp) ? wd : dp)); }
    return w; }

  // an arm in the sprint: upper arm, forearm, hand. swing: degrees to each side; more: so much farther out (degrees)
  function fast(n, g, more, ax, ah, r, swing) {
    const X = S.sprint, cs = Math.cos(2 * Math.PI * (r.ph + (n === 'L' ? 0 : 0.5) - r.peak)), k = 0.5 + 0.5 * cs * swing / X.swing, th = (X.mid + swing * cs - X.lean * (r.lean - 2)) * R, be = th + Math.PI - (X.bend[1] + (X.bend[0] - X.bend[1]) * k) * R, ou = Math.sin(clamp(Math.asin(X.side[0] + (X.side[1] - X.side[0]) * (1 - k)) + more * R, 0, 1)), cr = 0.04 - (X.cross + 0.04) * k + Math.sin(more * R) * 0.6;
    const at = (o, a) => { const c = Math.sqrt(1 - o * o); return add(add(add(V(0, 0, 0), ax, g * o), ah, Math.sin(a) * c), V(0, 1, 0), -Math.cos(a) * c); }; return [at(ou, th), at(cr, be), at(cr, be + 0.12)];
  }

  function go(m, J, dt) {
    const c = m.carry || make(m, J), K = Object.assign({}, J), f = m.c.f0 + Math.floor(m.i), T = Man.TAG;
    // his own frame: across (the middle of hips and shoulders, to his left) and ahead
    let ax = V(J.shL.x - J.shR.x + J.hipL.x - J.hipR.x, 0, J.shL.z - J.shR.z + J.hipL.z - J.hipR.z); ax = unit(ax); const ah = V(-ax.z, 0, ax.x), Y = V(0, 1, 0);
    const v = m.vx * ah.x + m.vz * ah.z, sp = Math.hypot(m.vx, m.vz), stick = Math.hypot(m.stick.lx || 0, m.stick.lz || 0), rest = stick < 0.12 && !m.low && !m.pend && m.mode !== 'set';
    const was = c.vf; spring(c, 'vf', v, 0.04, dt); spring(c, 'af', (c.vf - was) / dt, 0.05, dt);
    // which way of carrying himself: what he does says it, not a timer
    const busy = m.low ? 1 : clamp((m.stick.busy || 0) * Math.pow(0.5, (m.t - (m.stick.last || -9)) / 0.8) - 1.2, 0, 1), drive = m.low ? 0 : (1 - busy) * ease((c.af - S.acc[0]) / (S.acc[1] - S.acc[0])) * clamp((stick - 0.55) / 0.35, 0, 1) * ease((c.vf - 0.1) / 0.6), run = Math.max(drive, (m.low ? 0 : ease((c.vf - S.from) / (S.to - S.from))) * (1 - 0.8 * busy * (1 - ease((c.vf - 3) / 1.2)))), still = (rest ? 1 - ease((sp - 0.3) / 1.2) : 0) * (1 - run), ready = 1 - run - still;   // a start is a run from its first push
    const cut = m.mode === 'set' || m.pend ? 1 : clamp(Math.max(T.cut[f] - 0.4, 0) / 0.6 + (stick < 0.12 ? 0 : 0.5 * T.stop[f]), 0, 1) * (1 - still);
    for (const k of KEYS) { let to = S.stand[k] * still + S.ready[k] * ready + S.run[k] * run; if (S.drive[k]) to += S.drive[k] * drive; if (k === 'w') to *= (1 - S.cutKeep * cut) * (m.low ? 1 - S.lowKeep : 1); spring(c.p, k, to, S.half, dt); }
    const P = c.p, thigh = n => { const d = sub(J['knee' + n], J['hip' + n]); return Math.atan2(dot(d, ah), Math.max(0.12, -d.y)) / R; }, tL = thigh('L'), tR = thigh('R'), leg = { L: clamp((tR - tL) / 2, -45, 45), R: clamp((tL - tR) / 2, -45, 45) };
    const row = Man.sprintRow(m), F = clamp(spring(c, 'fast', row ? 1 : 0, S.sprint.half, dt), 0, 1); if (row) c.row = row; const X = S.sprint, r = c.row, full = r ? X.swing * r.amp * clamp(r.step / X.long, 0, 1) : 0;
    for (const n of ['L', 'R']) {
      const g = n === 'L' ? 1 : -1, o = n === 'L' ? 'R' : 'L', has = !!m.ball && m.ball > 0 === g > 0, beside = !!m.ball && !has, sw = spring(c.leg, n, leg[n], S.legHalf, dt), on = c.on[n] = clamp(c.on[n] + (has ? -dt / Math.max(dt, Math.min(S.take, soon(m, dt))) : dt / S.give), 0, 1), W = ease(on) * P.w; if (W < 1e-3) continue;
      const sh = J['sh' + n], own = [sub(J['elbow' + n], sh), sub(J['wrist' + n], J['elbow' + n]), sub(J['tip' + n], J['wrist' + n])].map(unit), swing = P.gain * sw * (S.ballGain + (1 - S.ballGain) * ease(c.on[o])), pump = P.pump + swing;
      const arm = (out, W) => { const a = pump * R, b = out * R, u = add(add(V(0, 0, 0), ax, g * Math.sin(b)), add(V(ah.x * Math.sin(a), 0, ah.z * Math.sin(a)), Y, -Math.cos(a)), Math.cos(b)), hinge = unit(add(ax, u, -dot(ax, u))), be = clamp(P.bend + P.more * swing, 12, 125) * R; let fo = about(u, hinge, -be); fo = about(fo, u, g * P.inw * R); const ha = about(fo, unit(cross(u, fo)), 0.12), d = [u, unit(fo), unit(ha)].map((q, i) => unit(turned(own[i], q, W)));
        if (F > 1e-3) fast(n, g, out - P.out, ax, ah, r, full * (beside ? X.ball : 1)).forEach((q, i) => d[i] = unit(turned(d[i], q, F * ease(on))));
        const e = add(sh, d[0], UA), w = add(e, d[1], FA); return { e, w, t: add(w, d[2], HA) }; };
      // clear of his trunk and of the ball arm: the upper arm goes out as far as that needs
      let x = 0, q = arm(P.out, W); while (x < S.most && (within(J, q, sh) > -S.clear || beside && between(q.e, q.t, J['elbow' + o], J['tip' + o]) < S.room)) { x += 4; q = arm(P.out + x, W); } x = spring(c.x, n, x, 0.045, dt); if (x > 1e-3) q = arm(P.out + x, W);
      K['elbow' + n] = q.e; K['wrist' + n] = q.w; K['tip' + n] = q.t;
    }
    legs(m, J, K, c, dt, rest, sp);
    return K;
  }

  /* THE STAND. His feet about as wide as his shoulders, his knees over them. A foot is set out while it is in the air: on its last step as he stops, or with a small step of its own if he stands too narrow. On the floor it stays where it is */
  function legs(m, J, K, c, dt, rest, sp) {
    let hx = V(J.hipL.x - J.hipR.x, 0, J.hipL.z - J.hipR.z); hx = unit(hx); c.rest = rest && sp < 0.25 ? c.rest + dt : 0; const across = (a, b) => dot(sub(a, b), hx), n2 = ['L', 'R'];
    const gap = () => across(J.ankleL, J.ankleR) + c.foot[0].x * hx.x + c.foot[0].z * hx.z - c.foot[1].x * hx.x - c.foot[1].z * hx.z;
    c.foot.forEach((o, s) => { const g = s ? -1 : 1, up = !m.foot[s].down;
      if (up) { o.t = -1; const need = rest && sp < 1.5 ? clamp(S.feet - (gap() - g * (o.x * hx.x + o.z * hx.z)), 0, 0.09) * g : 0; spring(o, 'x', need * hx.x, 0.05, dt); spring(o, 'z', need * hx.z, 0.05, dt); o.up *= Math.pow(0.5, dt / 0.04); }
      else { o.xv = o.zv = 0; if (o.t >= 0) { o.t += dt / S.step; const u = ease(o.t); o.x = o.x0 + (o.x1 - o.x0) * u; o.z = o.z0 + (o.z1 - o.z0) * u; o.up = S.lift * Math.sin(Math.PI * clamp(o.t, 0, 1)) ** 2; if (o.t >= 1) { o.t = -1; o.up = 0; } } else o.up *= Math.pow(0.5, dt / 0.04); } });
    if (c.rest > 0.2 && c.foot.every(o => o.t < 0) && m.foot.every(o => o.down)) { const d = S.feet - gap(); if (d > S.feet - S.least) { const s = c.side ? 0 : 1, o = c.foot[s], g = s ? -1 : 1, by = d > 0.06 ? d / 2 : d; c.side = !c.side; Object.assign(o, { t: 0, x0: o.x, z0: o.z, x1: o.x + g * by * hx.x, z1: o.z + g * by * hx.z }); } }
    spring(c, 'st', rest && sp < 0.6 ? 1 : 0, 0.09, dt); const st = clamp(c.st, 0, 1);
    n2.forEach((n, s) => { const o = c.foot[s], g = s ? -1 : 1, by = V(o.x, o.up, o.z); if (st < 1e-3 && len(by) < 1e-5) return; const hip = J['hip' + n]; for (const k of ['ankle', 'heel', 'toe', 'tiptoe']) K[k + n] = add(J[k + n], by);
      const th = len(sub(J['knee' + n], hip)), sn = len(sub(J['ankle' + n], J['knee' + n])), most = (th + sn) * 0.9995; let d = sub(K['ankle' + n], hip), l = len(d); if (l > most) { const k = add(V(0, 0, 0), d, most / l - 1); for (const q of ['ankle', 'heel', 'toe', 'tiptoe']) K[q + n] = add(K[q + n], k); d = sub(K['ankle' + n], hip); l = most; }
      const u = unit(d), co = clamp((th * th + l * l - sn * sn) / (2 * th * l), -1, 1), si = Math.sqrt(1 - co * co), flat = q => unit(add(q, u, -dot(q, u))), d0 = unit(sub(J['ankle' + n], hip)), k0 = sub(J['knee' + n], hip); let p = flat(add(k0, d0, -dot(k0, d0)));
      if (st > 1e-3 && si > 0.02) { // the knee straight ahead of him or a little out, so that it stands over the foot
        const f = flat(V(-hx.z, 0, hx.x)), out = flat(V(hx.x * g, 0, hx.z * g)), base = add(hip, u, th * co), want = (dot(sub(K['ankle' + n], J.pelvis), hx) * g) * S.knee, a = Math.asin(clamp((want - dot(sub(base, J.pelvis), hx) * g) / (th * si), -0.15, 0.6)), to = unit(add(add(V(0, 0, 0), f, Math.cos(a)), out, Math.sin(a))); p = flat(turned(p, to, st)); }
      K['knee' + n] = add(add(hip, u, th * co), p, th * si); });
  }
  return { go, S };
};
if (typeof module !== 'undefined') module.exports = CarryOf;
