  /* THE BALL */
  // In the pool: for every picture of a dribble, where the ball is. In a hand it lies against the palm; from hand to floor to hand it flies as a real one does (no air drag), solved so that it is there when the recorded hand is.
  const G = 9.81, BR = 0.12, BE = 0.80, GRIP = 0.155;   // gravity, the ball's size and bounce as in the game (src/tuning.js); palm to the ball's middle
  // where the ball lies against the palm from meeting to leaving (front, up, out), measured on BallPlay-M (inhand.py)
  const LIE = [[.10, -.05, -.08], [.085, -.01, -.08], [.07, 0, -.09], [.045, -.01, -.11], [.015, -.045, -.12], [.01, -.075, -.10], [.03, -.11, -.05]];
  const lie = u => { const q = clamp(u, 0, 1) * (LIE.length - 1), a = Math.min(LIE.length - 2, Math.floor(q)), k = q - a, v = LIE[a].map((x, i) => x + (LIE[a + 1][i] - x) * k), l = Math.hypot(...v); return v.map(x => x * GRIP / l); };
  // a push from height y that is back up at height yc after T seconds: how fast it must go down. Too long a T cannot be: then it comes up just so far
  function push(y, yc, T) {
    const h = Math.max(0.005, y - BR), up = Math.max(0.03, yc - BR), low = Math.sqrt(Math.max(0, 2 * G * up / BE / BE * 1.02 - 2 * G * h)), time = v => { const f = Math.sqrt(v * v + 2 * G * h), u = BE * f; return [(f - v) / G, (u - Math.sqrt(Math.max(0, u * u - 2 * G * up))) / G, u]; };
    let a = low, b = 10; const sum = v => { const t = time(v); return t[0] + t[1]; }; if (sum(a) <= T) b = a; else if (sum(b) >= T) a = b; else for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (sum(c) > T) a = c; else b = c; }
    const v = (a + b) / 2, t = time(v); return { v, td: t[0], T: t[0] + t[1], vu: t[2] };
  }
  const flyY = (y, p, t) => t < p.td ? y - p.v * t - G * t * t / 2 : BR + p.vu * (t - p.td) - G * (t - p.td) * (t - p.td) / 2;
  // the palm in the recording's picture f, in his body's frame (front is z, left is x; height over the floor)
  const HALF = LEN[(at.shW - 1) / 3] / 2;
  function palmAt(f, s) { const q = f * NV, n = s ? 'R' : 'L', g = s ? -1 : 1, o = [0, V[q], 0]; for (const k of ['spine', 'mid', 'chest']) for (let i = 0; i < 3; i++) o[i] += V[q + at[k] + i]; for (let i = 0; i < 3; i++) o[i] += V[q + at.shW + i] / LEN[(at.shW - 1) / 3] * HALF * g + V[q + at['elbow' + n] + i] + V[q + at['wrist' + n] + i] + V[q + at['tip' + n] + i] / 2; return o; }
  const BST = new Uint8Array(N), BWHEN = new Float32Array(N).fill(9), BPOS = new Float32Array(N * 6), NEXT = new Uint8Array(N).fill(9);   // 1, 2: in the left, right hand. 3, 4: on its way to the left, right hand
  const lay = (c, i, s, u) => { if (!c.off3) return lie(u); const o = Math.round(clamp(i, 0, c.n - 1)) * 3, v = [c.off3[o], c.off3[o + 1], c.off3[o + 2]], l = Math.hypot(...v) || 1; return v.map(x => x * GRIP / l); };
  for (const c of clips) if (c.ball) {
    const pos = new Array(c.n).fill(null), wor = (i, p) => { const f = c.f0 + i, y = ROOT[f * 3 + 2], cs = Math.cos(y), sn = Math.sin(y); return [ROOT[f * 3] + p[0] * cs + p[2] * sn, p[1], ROOT[f * 3 + 1] - p[0] * sn + p[2] * cs]; };
    const held = (i, s, u) => { const p = palmAt(c.f0 + i, s), o = lay(c, i, s, u); return wor(i, [p[0] + o[2] * (s ? -1 : 1), Math.max(BR, p[1] + o[1]), p[2] + o[0]]); };
    c.ev.forEach((e, k) => {
      const r = Math.min(c.n - 1, Math.round(e[0] * FPS)), before = k ? c.ev[k - 1] : null, i0 = before ? (before[3] === null ? r : Math.round(before[3] * FPS)) : Math.max(0, r - (c.off3 ? 999 : 37)), hold = r - i0 || 1;
      for (let i = i0; i <= r; i++) { const f = c.f0 + i; BST[f] = 1 + e[1]; BWHEN[f] = (r - i) / FPS; pos[i] = held(i, e[1], i0 > 0 || before ? (i - i0) / hold : clamp(1 - (r - i) / 33, 0, 1)); }
      const last = e[3] === null, m = last ? c.n - 1 : Math.min(c.n - 1, Math.round(e[3] * FPS)), a = pos[r], b = last ? null : held(m, e[4], 0), p = push(a[1], last ? a[1] + 0.05 : b[1], last ? 0.3 : (m - r) / FPS), go = last ? (() => { const w = Math.max(0, r - 6); return [(ROOT[(c.f0 + r) * 3] - ROOT[(c.f0 + w) * 3]) / (r - w || 1), (ROOT[(c.f0 + r) * 3 + 1] - ROOT[(c.f0 + w) * 3 + 1]) / (r - w || 1)]; })() : [(b[0] - a[0]) / (m - r || 1), (b[2] - a[2]) / (m - r || 1)];
      for (let i = r + 1; i <= m - (last ? 0 : 1) && i < c.n; i++) { const t = (i - r) / FPS; if (last && t > 0.3) break; const f = c.f0 + i; BST[f] = 3 + e[4]; BWHEN[f] = last ? Math.max(0, 0.3 - t) : (m - i) / FPS; pos[i] = [a[0] + go[0] * (i - r), Math.max(BR, flyY(a[1], p, t * (last ? 1 : p.T / ((m - r) / FPS)))), a[2] + go[1] * (i - r)]; }
      if (!last && k === c.ev.length - 1) { const z = Math.min(c.n - 1, m + (c.off3 ? 999 : 33)); for (let i = m; i <= z; i++) { const f = c.f0 + i; BST[f] = 1 + e[4]; BWHEN[f] = Math.max(0.03, 0.55 - (i - m) / FPS); pos[i] = held(i, e[4], (i - m) / 33); } }
    });
    for (let i = 0; i < c.n; i++) if (pos[i]) { const f = c.f0 + i, a = pos[i - 1] && i ? i - 1 : i, b = pos[i + 1] ? i + 1 : i, y = ROOT[f * 3 + 2], cs = Math.cos(y), sn = Math.sin(y), x = pos[i][0] - ROOT[f * 3], z = pos[i][2] - ROOT[f * 3 + 1], h = (b - a) / FPS || 1, vx = (pos[b][0] - pos[a][0]) / h, vz = (pos[b][2] - pos[a][2]) / h; BPOS.set([x * cs - z * sn, pos[i][1], x * sn + z * cs, vx * cs - vz * sn, (pos[b][1] - pos[a][1]) / h, vx * sn + vz * cs], f * 6);
      for (let k = Math.min(c.n - 1, i + 36); k >= i; k--) if (BST[c.f0 + k]) { NEXT[f] = (BST[c.f0 + k] - 1) & 1; break; } }
  }
  // what the ball adds to the cost of going on at picture g
  function ballCost(m, still) {
    const b = m.ball, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), x = b.p[0] - m.x, z = b.p[2] - m.z, q = [x * cs - z * sn, b.p[1], x * sn + z * cs, b.v[0] * cs - b.v[2] * sn, b.v[1], b.v[0] * sn + b.v[2] * cs], st = (b.air ? 3 : 1) + b.h, when = b.air ? b.tc - m.t : Math.max(0, S_HOLD - b.t), asked = b.want !== b.h, tm = clamp(when, 0.05, S.look[2]), Z = b.air ? flown(b, when) : null, zx = Z ? (Z[0] - m.x) * cs - (Z[2] - m.z) * sn : 0, zz = Z ? (Z[0] - m.x) * sn + (Z[2] - m.z) * cs : 0, j1 = tm < S.look[0] ? 0 : tm < S.look[1] ? 1 : 2, l0 = j1 ? S.look[j1 - 1] : 0, uk = (tm - l0) / (S.look[j1] - l0);
    const meet = g => { if (!Z || when < 0.05) return 0; const e = g * NF + NP, x1 = F[e + j1 * 4], z1 = F[e + j1 * 4 + 1], x0 = j1 ? F[e + j1 * 4 - 4] : 0, z0 = j1 ? F[e + j1 * 4 - 3] : 0, d = Math.hypot(zx - x0 - (x1 - x0) * uk, zz - z0 - (z1 - z0) * uk) - 0.55; return d > 0 ? S.wMeet * d * d : 0; };
    const slow = clamp(1 - Math.hypot(m.vx, m.vz) / 1.5, 0, 1) * (still ? 1 : 0); if (!still || m.yaw0 === undefined || slow < 0.3) m.yaw0 = m.yaw;   // on the spot he stands with his knees bent, neither upright nor right down, and goes on facing the way he came to rest
    return g => { if (!BST[g]) return S.wNone + meet(g); let c = meet(g) + (slow ? slow * (S.wTall * Math.max(0, Math.abs(V[g * NV] - 0.88) - 0.05) + S.wFaced * Math.abs(wrap(ROOT[Math.min(g + 36, END[CLIP[g]]) * 3 + 2] - m.yaw0 + m.yaw - ROOT[g * 3 + 2]))) : 0), d; const o = g * 6; for (let k = 0; k < 3; k++) { d = BPOS[o + k] - q[k]; c += S.wBall * d * d; } for (let k = 3; k < 6; k++) { d = BPOS[o + k] - q[k]; c += S.wBallV * d * d; }
      if (BST[g] === st) { d = BWHEN[g] - when; if (!b.air) d = Math.max(0, Math.abs(d) - 0.12); c += Math.min(S.wLate, S.wWhen * d * d); } if (((BST[g] - 1) & 1) !== b.h) c += S.wSide; if (NEXT[g] !== b.want) c += asked ? S.wWant : S.wKeep; return c; };
  }
  const END = clips.map(c => c.f0 + c.n - 1);
  const S_HOLD = 0.45, S_AIR = 0.3;
  const A = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], L3 = a => Math.hypot(a[0], a[1], a[2]), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  // his hand when no recording says where it is: beside him in front, up with the ball and down again (front, height against his hips, out)
  const free3 = (s, u, cross) => [(0.33 - 0.22 * (cross || 0) * ease(u * 2 - 1)) * (s ? -1 : 1), -0.17 + 0.36 * Math.sin(Math.PI * clamp(u, 0, 1)) - 0.05 * clamp(u, 0, 1), 0.36];
  function startBall(m) { const f = m.c.f0 + Math.floor(m.i), s = (BST[f] - 1) & 1, p = palmAt(f, s), cs = Math.cos(m.yaw), sn = Math.sin(m.yaw); m.ball = { p: [m.x + p[0] * cs + p[2] * sn, p[1], m.z - p[0] * sn + p[2] * cs], v: [0, 0, 0], air: false, h: s, want: s, t: 0.1, u: 0.15, cr: 0, tc: 0, w: 1, err: [0, 0, 0], arm: [0, 1].map(() => ({ off: [0, 0, 0], res: [0, 0, 0], job: 0 })), n: 0, lost: 0, log: [], spin: 0 }; }
  // where the ball will be t from now, if nobody touches it
  function flown(b, t) { let y = b.p[1], vy = b.v[1]; const x = b.p[0] + b.v[0] * t, z = b.p[2] + b.v[2] * t; for (let n = 0; n < 3; n++) { const d = vy * vy + 2 * G * (y - BR), h = (vy + Math.sqrt(Math.max(0, d))) / G; if (t <= h) break; t -= h; y = BR; vy = BE * Math.sqrt(Math.max(0, d)); } return [x, y + vy * t - G * t * t / 2, z]; }
  // the arm drawn to where the palm has to be: upper arm and forearm at their length, the elbow on the side the recording has it
  const UA = LEN[(at.elbowL - 1) / 3], FA = LEN[(at.wristL - 1) / 3], HD = LEN[(at.tipL - 1) / 3];
  function reach(J, s, to) {
    const n = s ? 'R' : 'L', a3 = p => [p.x, p.y, p.z], sh = a3(J['sh' + n]), el = a3(J['elbow' + n]), wr = a3(J['wrist' + n]), hd = A(a3(J['tip' + n]), wr, -1), w = A(to, hd, -0.5); let d = A(w, sh, -1), l = L3(d); const most = (UA + FA) * 0.985, least = 0.16, l2 = clamp(l, least, most); const u = d.map(x => x / (l || 1)); const c = clamp((UA * UA + l2 * l2 - FA * FA) / (2 * UA * l2), -1, 1), sq = Math.sqrt(1 - c * c); let p = A(el, sh, -1); const k = p[0] * u[0] + p[1] * u[1] + p[2] * u[2]; p = A(p, u, -k); let pl = L3(p); if (pl < 0.05) { p = A(p, [0, -0.05 + 0.05 * u[1] * u[1], 0]); pl = L3(p) || 1; }
    const e = A(A(sh, u, UA * c), p, UA * sq / pl), w2 = A(sh, u, l2), v = q => ({ x: q[0], y: q[1], z: q[2] }); J['elbow' + n] = v(e); J['wrist' + n] = v(w2); J['tip' + n] = v(A(w2, hd)); return A(w2, hd, 0.5);
  }
  function stepBall(m, J, dt) {
    const b = m.ball, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), f = m.c.f0 + Math.floor(m.i), st = BST[f], when = Math.max(0, BWHEN[f] - (m.i - Math.floor(m.i)) / FPS), rec = [0, 1].map(s => { const n = s ? 'R' : 'L', a = J['wrist' + n], c = J['tip' + n]; return [(a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2]; });
    const W = (p, x = m.x, z = m.z, c = cs, s = sn) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c], hip = p => [p[0], p[1] + m.py, p[2]], LAY = (s, u) => { const o = lie(u); return [(o[2] * (s ? -1 : 1)) * cs + o[0] * sn, o[1], -(o[2] * (s ? -1 : 1)) * sn + o[0] * cs]; };
    b.t += dt; const want = [null, null], h = b.h; let fit = false, u = 0;
    if (!b.air) {   // in the hand: when does it leave?
      const same = st === 1 + h; let left = S_HOLD - b.t; if (same && when + b.t < 0.95) { left = when; fit = true; } else if (st >= 3) left = 0.2 - b.t; if (b.want !== h) left = Math.min(left, 0.42 - b.t); if (m.stick.t < 0.13 && b.t < 0.75) left = Math.max(left, 0.13 - m.stick.t); left = Math.max(left, 0.16 - b.t, (1 - b.u) * 0.1 - dt); b.u = Math.min(1, b.u + (1 - b.u) * Math.min(1, dt / Math.max(dt, left))); u = b.u; b.left = left;   // u: how far through the time in the hand he is; it only goes on, never jumps
      const cross = b.want !== h && !(fit && NEXT[f] === b.want); b.w = clamp(b.w + (fit && !cross ? 1 : -1) * dt / 0.12, 0, 1); b.cross = cross; b.cr = clamp(b.cr + (cross ? 1 : -1) * dt / 0.12, 0, 1); want[h] = mix3(W(hip(free3(h, u, b.cr))), rec[h], ease(b.w));
      want[h][1] = Math.max(want[h][1], BR - LAY(h, u)[1] + 0.03);
    } else {   // on its way: it cannot be steered. The hand it goes to comes to meet it
      if (st === 3 + h) { b.tc = m.t + when; fit = true; } b.w = clamp(b.w + (fit ? 1 : -1) * dt / 0.12, 0, 1);
      let t = Math.max(0, b.tc - m.t), q = flown(b, t);   // not before it is up at a hand's height, not after it is down again
      const low = m.py - 0.42, vy = b.v[1], fl = (vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, b.p[1] - BR))) / G, t0 = b.up ? 0 : fl, vu = b.up ? vy : BE * Math.sqrt(vy * vy + 2 * G * Math.max(0, b.p[1] - BR)), y0 = b.up ? b.p[1] : BR, top = y0 + vu * vu / 2 / G, y1 = Math.min(low, top - 0.02), k = Math.sqrt(Math.max(0, vu * vu - 2 * G * (y1 - y0))); b.first = t0 + (vu - k) / G; b.last = t0 + (vu + k) / G; t = clamp(t, Math.max(0, b.first), Math.max(0.001, b.last)); b.tc = m.t + t; q = flown(b, t);
      const near = A(A(q, LAY(h, 0), -1), [m.vx, 0, m.vz], -t), wait = mix3(W(hip(free3(h, 0))), rec[h], ease(b.w)); b.near = near; want[h] = mix3(wait, near, ease(1 - t / 0.2));
    }
    // the two arms: what the ball asks of them, and what was left from before fades
    const palm = [0, 1].map(s => { const o = b.arm[s], job = want[s] ? (b.air ? 2 : 1) : 0, d = want[s] ? A(want[s], rec[s], -1) : [0, 0, 0]; if (job !== o.job) { o.res = A(o.off, d, -1); o.job = job; } const k = Math.pow(0.5, dt / (job ? 0.045 : 0.09)); o.res = o.res.map(x => x * k); o.off = A(d, o.res); if (L3(o.off) < 0.002) return rec[s]; return reach(J, s, A(rec[s], o.off)); });
    m.info.arm = [0, 1].map(s => L3(A(palm[s], rec[s], -1))); m.info.fit = b.w; m.info.ballState = b.air ? 3 + h : 1 + h; m.info.gap = null; m.info.stray = 0;
    if (!b.air) {
      const at3 = A(palm[h], LAY(h, u)); at3[1] = Math.max(BR, at3[1]); const k = Math.pow(0.5, dt / 0.03); b.err = b.err.map(x => x * k); const p = A(at3, b.err); b.v = p.map((x, i) => (x - b.p[i]) / dt); b.p = p; m.info.gap = L3(b.err);
      if (b.left <= 0) launch(m, b, f, rec, W, hip, LAY, fit);
    } else {
      let y = b.p[1] + b.v[1] * dt - G * dt * dt / 2; b.v[1] -= G * dt; if (y < BR && b.v[1] < 0) { y = BR + (BR - y) * BE; b.v[1] *= -BE; b.floors = (b.floors || 0) + 1; b.up = true; b.floorAt = m.t; kick(m, b, rec, W, hip, LAY, S.kick); } else if (b.up) kick(m, b, rec, W, hip, LAY, S.steer * dt); b.p = [b.p[0] + b.v[0] * dt, y, b.p[2] + b.v[2] * dt]; b.dev[0] += b.dv[0] * dt; b.dev[1] += b.dv[1] * dt;
      const miss = A(b.p, A(palm[h], LAY(h, 0)), -1), d = L3(miss);
      if (b.up && (m.t >= b.tc - dt || d < 0.03 && b.p[1] > m.py - 0.42)) { if (d < 0.1 || m.t > b.tcEnd || b.last < 0.03 || b.floors > 1) { const lost = d >= 0.1; if (lost) b.lost++; b.log.push({ t: m.t, gap: d, lost, h, hand: b.from, flew: b.t, held: b.held, floor: b.floorAt, clip: m.c.id, fit: b.w, asked: b.asked, kick: b.kick || 0, by: b.by, dev: Math.hypot(b.dev[0], b.dev[1]), v: Math.hypot(m.vx, m.vz) }); b.kick = 0; b.air = false; b.t = 0; b.u = 0; b.cr = 0; b.err = miss; b.w = st === 1 + h ? b.w : 0; if (b.want === h || !b.press) { b.want = h; b.press = false; } b.asked = false; b.n++; } else b.tc = m.t + 0.02; }
    }
    J.ball = { x: b.p[0], y: b.p[1], z: b.p[2] }; J.hand = b.air ? null : h;
  }
  // what is not a real ball's: where he has gone another way since the push, the floor sends the ball after him, by no more than S.kick (m/s), and on its way up it is still drawn to the hand, by no more than S.steer (m/s²). Both counted in every number
  function kick(m, b, rec, W, hip, LAY, most) {
    const t = Math.max(0.05, b.tc - m.t), q = flown(b, t), hand = A(A(mix3(W(hip(free3(b.h, 0))), rec[b.h], ease(b.w)), LAY(b.h, 0)), [m.vx, 0, m.vz], t), dx = hand[0] - q[0], dz = hand[2] - q[2], d = Math.hypot(dx, dz), over = d - 0.22; if (over <= 0) return;
    const v = Math.min(most, over / t); b.v[0] += dx / d * v; b.v[2] += dz / d * v; b.dv[0] += dx / d * v; b.dv[1] += dz / d * v; b.kick = (b.kick || 0) + v;
  }
  // the push: where and when a hand will be there for it, and the real flight that comes back to it
  function launch(m, b, f, rec, W, hip, LAY, fit) {
    const c = m.c, i = m.i, e = fit ? c.ev.find(e => Math.abs(e[0] * FPS - i) < 6) : null, asked = b.want !== b.h; let h2 = asked ? b.want : e ? e[4] : b.h, T = S_AIR, by = false; if (e && e[3] !== null && e[4] === h2) { T = Math.max(0.12, e[3] - i / FPS); by = true; }
    const r = [0, 0, 0]; let aim, p; for (let n = 0; n < 2; n++) {   // twice: the flight may take longer than asked
      const g = c.f0 + Math.min(c.n - 1, Math.round(i + T * FPS)); rootAt(c, i + T * FPS, r); const a = [0, 0, 0]; rootAt(c, i, a); const w = m.yaw - a[2], cw = Math.cos(w), sw = Math.sin(w), dx = r[0] - a[0], dz = r[1] - a[1]; let x = dx * cw + dz * sw, z = dz * cw - dx * sw; const k = 1 / 1; x = x * k + m.bx * 0.08; z = z * k + m.bz * 0.08; const yaw = m.yaw + r[2] - a[2], c2 = Math.cos(yaw), s2 = Math.sin(yaw);
      const hand = by ? palmAt(g, h2) : hip(free3(h2, 0)), o = lie(0), q = [hand[0] + o[2] * (h2 ? -1 : 1), hand[1] + o[1], hand[2] + o[0]]; aim = W(q, m.x + x, m.z + z, c2, s2); aim[1] = Math.max(0.3, aim[1]); p = push(b.p[1], aim[1], T); T = p.T; }
    const vx = (aim[0] - b.p[0]) / T, vz = (aim[2] - b.p[2]) / T; b.held = b.t; Object.assign(b, { air: true, from: b.h, h: h2, t: 0, tc: m.t + T, tcEnd: m.t + 1.2, up: false, floors: 0, by: !!e, dv: [0, 0], dev: [0, 0], v: [vx, -p.v, vz], asked }); b.w = by ? b.w : 0;
  }
