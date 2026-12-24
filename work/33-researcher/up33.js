// up33.js: way two. Today's man (Trial A6's man.js and pool) keeps his legs, hips and answer to the stick. Everything above the hips has ONE owner here: a player's bounce (bounce.js), played in time with the ball, mixed by how fast he goes.
//   const U = UpOf(Man, BOUNCE) -> what touch.js needs of a man: step, later, balls, LEN.  w = U.make(at); w.a is the man underneath
'use strict';
const UpOf = (Man, D) => {
  const L = Man.LEN, FPS = 60, H = D.H, A = D.A, N1 = H + A, NL = 9, K = D.names.length, W = K * 3;
  const S = { up: 0.13, low: 0.08, leastLean: 0.1, off: 0.05, turn: 0, start: 0.16, waitMost: 0.22, hard: 0.7, slow: 1.3, about: 1.75, aboutStick: 0.3 };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), MIR = D.names.map(n => D.names.indexOf(n.endsWith('L') ? n.slice(0, -1) + 'R' : n.endsWith('R') ? n.slice(0, -1) + 'L' : n));
  // every kind three times on end, for either hand: pictures of the pool as touch.js reads them
  const n3 = 3 * N1, F = NL * 2 * n3, V = new Float32Array(F * W), ST = new Int8Array(F), TL = new Float32Array(F), TO = new Int8Array(F), LAY = new Float32Array(F * 3), PV = new Float32Array(F * 6), PALM = new Float32Array(F * 6), clips = [], at = [0, 0.4, 1];
  const len = { spine: L.spine, mid: L.mid, neck: L.neck, chest: L.chest, head: L.head, nose: L.nose, elbowL: L.elbowL, wristL: L.wristL, tipL: L.tipL, elbowR: L.elbowR, wristR: L.wristR, tipR: L.tipR, shW: L.shL }, ix = n => D.names.indexOf(n) * 3;
  const unit = (a, o) => { const l = Math.hypot(a[o], a[o + 1], a[o + 2]) || 1; a[o] /= l; a[o + 1] /= l; a[o + 2] /= l; };
  for (let s = 0; s < 2; s++) for (let l = 0; l < NL; l++) {
    const f0 = clips.length * n3, side = s ? -1 : 1, x = l / (NL - 1), k = x < at[1] ? 0 : 1, u = (x - at[k]) / (at[k + 1] - at[k]), ev = [], c = { id: 'bounce ' + (s ? 'R' : 'L') + l, f0, n: n3, ev, side, l, from: 0 }; clips.push(c); for (let j = 0; j < 3; j++) ev.push([j * N1 + H, side, (j + 1) * N1, side, A / FPS]);
    for (let i = 0; i < n3; i++) { const f = f0 + i, p = i % N1, a = D.kinds[k].d[p], b = D.kinds[k + 1].d[p], y = f * W; for (let j = 0; j < K; j++) { const q = (s ? MIR[j] : j) * 3; const g = s && D.names[j] !== 'shW' ? -1 : 1, g2 = s && D.names[j] === 'shW' ? -1 : 1; for (let d = 0; d < 3; d++) V[y + j * 3 + d] = (a[q + d] * (1 - u) + b[q + d] * u) * (d === 0 ? g : g2); unit(V, y + j * 3); }
      ST[f] = p < H ? side : 0; TL[f] = (p < H ? H - p : N1 - p) / FPS; TO[f] = side; const z = K * 3; for (let d = 0; d < 3; d++) LAY[f * 3 + d] = (a[z + d] * (1 - u) + b[z + d] * u) * (d === 0 ? side : 1); unit(LAY, f * 3);
      for (let j = 0; j < 2; j++) { const n = j ? 'R' : 'L', g = j ? -1 : 1; for (let d = 0; d < 3; d++) PALM[f * 6 + j * 3 + d] = V[y + ix('spine') + d] * len.spine + V[y + ix('mid') + d] * len.mid + V[y + ix('chest') + d] * len.chest + g * V[y + ix('shW') + d] * len.shW / 2 + V[y + ix('elbow' + n) + d] * L.elbowL + V[y + ix('wrist' + n) + d] * L.wristL + V[y + ix('tip' + n) + d] * L.tipL / 2; } }
    for (let i = 0; i < n3; i++) for (let k = 0; k < 6; k++) { const a = f0 + Math.max(0, i - 1), b = f0 + Math.min(n3 - 1, i + 1); PV[(f0 + i) * 6 + k] = (PALM[b * 6 + k] - PALM[a * 6 + k]) * FPS / (b - a); } }
  const lerp = (A, n, f, k) => { const i = Math.floor(f), u = f - i, j = Math.min(i + 1, F - 1); return A[i * n + k] * (1 - u) + A[j * n + k] * u; };
  function make(o = {}) { const a = Man.make(o); a.ball = -1; const J = Man.step(a, { x: 0, z: 0 }, 1 / 120), w = { a, c: clips[NL], i: N1 + 4, rate: 1, lv: 0, lvv: 0, off: new Float32Array(W), ov: new Float32Array(W), tb: { air: false, side: -1 }, st: { x: 0, z: 0 }, held: null, info: {}, py: J.pelvis.y }; copy(w); return w; }
  const copy = w => { const a = w.a; w.x = a.x; w.z = a.z; w.yaw = a.yaw; w.vx = a.vx; w.vz = a.vz; w.t = a.t; };
  // to another picture: what is between the two fades
  function to(w, c, i) { const f = w.c.f0 + w.i, g = c.f0 + i; for (let k = 0; k < W; k++) { const v = (lerp(V, W, Math.min(f + 1, w.c.f0 + n3 - 1), k) - lerp(V, W, f, k)) * FPS, v1 = (lerp(V, W, Math.min(g + 1, c.f0 + n3 - 1), k) - lerp(V, W, g, k)) * FPS; w.off[k] += lerp(V, W, f, k) - lerp(V, W, g, k); w.ov[k] = clamp(w.ov[k] + v - v1, -14, 14); } w.c = c; w.i = i; }
  // where he is k pictures on, and his palm there (0 left, 1 right)
  function later(w, k, j) { const e = Man.ahead(w.a, Math.max(0, k) / FPS / w.rate), f = Math.min(w.c.f0 + w.i + k, w.c.f0 + n3 - 1), c = Math.cos(e.yaw), s = Math.sin(e.yaw), l = lerp(PALM, 6, f, j * 3), y = lerp(PALM, 6, f, j * 3 + 1), a = lerp(PALM, 6, f, j * 3 + 2); return { x: e.x, z: e.z, yaw: e.yaw, p: { x: e.x + l * c + a * s, y: w.py + y, z: e.z - l * s + a * c } }; }
  // THE STICK. A hard throw waits until the ball is back in his hand (S.waitMost at most). From a stand to behind him: only as much stick as turns him on the spot until he sees where he goes, so he never goes off backward
  function hear(w, st, dt) {
    const b = w.tb, l = Math.hypot(st.x, st.z), hard = Math.hypot(st.x - w.st.x, st.z - w.st.z) > S.hard, v = Math.hypot(w.vx, w.vz); if (!w.held && hard && b.air && b.T < S.waitMost && v > 1) w.held = { x: w.st.x, z: w.st.z, t: 0 };
    if (w.held) { w.held.t += dt; if (b.air && w.held.t < S.waitMost) return { x: w.held.x, z: w.held.z, low: st.low }; w.held = null; } w.st = { x: st.x, z: st.z };
    return st;
  }
  function step(w, stick, dt) {
    const a = w.a, st = hear(w, stick, dt), v0x = a.vx, v0z = a.vz; a.ball = w.tb.side; a.ballIn = 0; { const to = S.low * clamp(1 - w.lv / 0.35, 0, 1); a.dip = (a.dip || 0) + clamp(to - (a.dip || 0), -0.4 * dt, 0.25 * dt); } const J = Man.step(a, st, dt); copy(w); w.info = a.info; w.py = J.pelvis.y;
    // how fast he goes, and a little of how hard he sets off: that is his lean
    const m = clamp(Math.hypot(st.x, st.z), 0, 1), v = Math.hypot(w.vx, w.vz), want = clamp((v + S.start * 60 * 0.12 * Math.max(0, m * 4 - v) / 4) / 4.2, S.leastLean, 1); { const y = 2 * 0.693 / S.up, x = w.lv - want, j = w.lvv + x * y, e = Math.exp(-y * dt); w.lv = want + e * (x + j * dt); w.lvv = e * (w.lvv - j * y * dt); }
    // on with the bounce, in step with the ball
    w.i += dt * FPS * w.rate; if (w.i >= 2 * N1) w.i -= N1; let p = w.i % N1; const side = w.tb.side, cs = side > 0 ? 0 : NL;
    let l = w.c.l; if (Math.abs(w.lv * (NL - 1) - l) > 0.6) l = Math.round(clamp(w.lv, 0, 1) * (NL - 1)); let q = p; if (w.tb.air && p < H) q = p > H / 2 ? H : p < 6 ? N1 - 0.5 : H; else if (!w.tb.air && p >= H) q = w.tb.age < 0.1 ? 0 : H - 0.5; const c = clips[cs + l]; if (c !== w.c || q !== p) to(w, c, N1 + q);
    const f = w.c.f0 + w.i, X = {}, co = Math.cos(w.yaw), si = Math.sin(w.yaw); { const y = 2 * 0.693 / S.off, e = Math.exp(-y * dt); for (let k = 0; k < W; k++) { const j = w.ov[k] + w.off[k] * y; w.off[k] = e * (w.off[k] + j * dt); w.ov[k] = e * (w.ov[k] - j * y * dt); } }
    const d = (n, len_) => { const k = ix(n), x = lerp(V, W, f, k) + w.off[k], y = lerp(V, W, f, k + 1) + w.off[k + 1], z = lerp(V, W, f, k + 2) + w.off[k + 2], l = (len_ || len[n]) / (Math.hypot(x, y, z) || 1); return { x: (x * co + z * si) * l, y: y * l, z: (-x * si + z * co) * l }; }, add = (a, b, k = 1) => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
    J.spine = add(J.pelvis, d('spine')); J.mid = add(J.spine, d('mid')); J.neck = add(J.mid, d('neck')); J.chest = add(J.mid, d('chest')); const sd = d('shW', len.shW / 2); J.shL = add(J.chest, sd); J.shR = add(J.chest, sd, -1); J.head = add(J.neck, d('head')); J.nose = add(J.head, d('nose')); for (const n of 'LR') { J['elbow' + n] = add(J['sh' + n], d('elbow' + n)); J['wrist' + n] = add(J['elbow' + n], d('wrist' + n)); J['tip' + n] = add(J['wrist' + n], d('tip' + n)); }
    return J;
  }
  return { make, step, later, balls: { ST, TL, TO, LAY, PV, PALM, FPS }, LEN: L, clips, S };
};
if (typeof module !== 'undefined') module.exports = UpOf;
