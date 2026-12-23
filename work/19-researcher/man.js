// man.js: made by patch-man.py from Trial A's man.js and ball.js. A man steered by a stick out of the pool of recordings, with a ball.
//   const m = Man.make(); Man.step(m, { x, z }, dt) -> J, his joints in the world.   m.info: what this picture is made of (for the numbers)
// Many times a second the pool is searched for the moment that fits best how his body and feet move now, and where the stick wants him next.
// His body goes where the recording's body goes. What is ours: the choice, the fading out of the difference at a change, a slow turn towards the stick, and feet held to the floor.
'use strict';
const Man = (() => {
  const node = typeof module !== 'undefined', P = node ? require('./pool.js') : POOL_DATA, FPS = 60, K = P.keys, NK = K.length, ix = Object.fromEntries(K.map((k, i) => [k, i * 3]));
  const S = {   // every setting in one place
    wBall: 4, wBallV: 0.05, wWhen: 12, wLate: 3, wSide: 4, wPalm: 8, wNone: 8, wWant: 3, wKeep: 3, wMeet: 30, kick: 6, steer: 60, wTall: 40, wFaced: 3, balls: 1,   // the ball in the search: where it is (m²), how it goes, when it next leaves or meets a hand (s², at most wLate), a piece with the ball at the other hand, how alike the hands are (Trial A: wHand 0.5), a piece without a ball, a piece that does not bring it into the hand he wants, a piece that changes hands unasked
    jog: 4.5, up: 9, down: 8,                 // what the stick asks for: how fast, how hard he speeds up and brakes (m/s, m/s²)
    look: [0.15, 0.3, 0.5, 0.8], wGo: 1.4, wLook: [10, 8, 5, 2.5], wFace: 1.5, wSpin: 1, wRun: 2, wOut: 0.5, farFit: 4, wFar: 0.4, wAgain: 3, wBusy: 1.5, wLow: 15, busyHip: 0.78, wLiked: 0.5, wStandFace: 0,
    wFoot: 11, wFootV: 0.16, wBody: 0.8, wHip: 14, wLean: 2.5, wHand: 0.5, wDown: 0.35, wShort: 1.2, wStay: 0.7, wRot: 1.0, wOwn: 1, rotMost: 0.6,
    every: 0.12, hold: 0.18, halfLeg: 0.05, halfTop: 0.09, halfBody: 0.07, bodyMost: 6, turn: 2.6, footLeave: 0.25, over: 4, overMost: 0.6, knee: 8
  };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  /* THE POOL */
  const raw = node ? new Uint8Array(Buffer.from(P.d, 'base64')) : Uint8Array.from(atob(P.d), c => c.charCodeAt(0)), src = new Int16Array(raw.buffer, raw.byteOffset, raw.byteLength / 2);
  const N1 = P.clips.reduce((a, c) => a + c.n, 0), N = 2 * N1, clips = [];
  // what a picture is stored as, in the frame of his own hips' floor point and facing: lengths of bones are put back when he is drawn
  const DIR = [['pelvis', 'spine'], ['spine', 'mid'], ['mid', 'neck'], ['mid', 'chest'], ['shR', 'shL'], ['hipR', 'hipL'], ['neck', 'head'], ['head', 'nose']];
  for (const s of ['L', 'R']) DIR.push(['sh' + s, 'elbow' + s], ['elbow' + s, 'wrist' + s], ['wrist' + s, 'tip' + s], ['hip' + s, 'knee' + s], ['toe' + s, 'ankle' + s], ['toe' + s, 'heel' + s], ['toe' + s, 'tiptoe' + s]);
  const ND = DIR.length, NV = 1 + ND * 3, at = Object.fromEntries(DIR.map(([a, b], i) => [b === 'shL' ? 'shW' : b === 'hipL' ? 'hipW' : b, 1 + i * 3]));
  const LEN = new Float32Array(ND), V = new Float32Array(N * NV), ROOT = new Float32Array(N * 3), TOE = new Float32Array(N * 6), DOWN = new Uint8Array(N), CLIP = new Uint16Array(N);
  const smooth = (v, w) => v.map((_, i) => { let s = 0, n = 0; for (let j = -w; j <= w; j++) { const k = i + j < 0 || i + j >= v.length ? clamp(i, 0, v.length - 1) : i + j; s += v[k]; n++; } return s / n; });
  { let f0 = 0, o0 = 0; for (const c of P.clips) for (const mir of [0, 1]) {
      const p = new Float32Array(NK * 3), n = c.n, yaw = [], cd = { id: c.id, from: c.from, mir, f0, n, ready: c.tag === 'ready', p102: /^(102|06|bp)/.test(c.id), is102: c.id.startsWith('102'), inA: c.a, ev: (c.ev || []).map(e => mir ? [e[0], 1 - e[1], e[2], e[3], 1 - e[4]] : e), off3: c.off, ball: !!c.ev }, sg = mir ? -1 : 1; clips.push(cd); let last = 0;
      const get = i => { for (let k = 0; k < NK; k++) { let nm = K[k]; if (mir) nm = nm.endsWith('L') ? nm.slice(0, -1) + 'R' : nm.endsWith('R') ? nm.slice(0, -1) + 'L' : nm; const q = (o0 + i * NK) * 3 + ix[nm]; p[k * 3] = sg * src[q] / 1e3; p[k * 3 + 1] = src[q + 1] / 1e3; p[k * 3 + 2] = src[q + 2] / 1e3; } };
      const way = (a, b) => Math.atan2(-(p[ix[a] + 2] - p[ix[b] + 2]), p[ix[a]] - p[ix[b]]);
      for (let i = 0; i < n; i++) { get(i); const h = way('hipL', 'hipR'), s = way('shL', 'shR'); let y = h + wrap(s - h) / 2; if (i) y = last + wrap(y - last); yaw.push(last = y); }
      const ys = smooth(smooth(yaw, 6), 6);
      for (let i = 0; i < n; i++) { get(i); const f = f0 + i, y = ys[i], cs = Math.cos(y), sn = Math.sin(y), px = p[ix.pelvis], pz = p[ix.pelvis + 2]; ROOT[f * 3] = px; ROOT[f * 3 + 1] = pz; ROOT[f * 3 + 2] = y; V[f * NV] = p[ix.pelvis + 1]; CLIP[f] = clips.length - 1;
        DIR.forEach(([a, b], d) => { const A = ix[a], B = ix[b], x = p[B] - p[A], yy = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], q = f * NV + 1 + d * 3; V[q] = x * cs - z * sn; V[q + 1] = yy; V[q + 2] = x * sn + z * cs; if (!LEN[d]) LEN[d] = Math.hypot(x, yy, z); });
        ['toeL', 'toeR'].forEach((t, s) => { const x = p[ix[t]] - px, z = p[ix[t] + 2] - pz, q = f * 6 + s * 3; TOE[q] = x * cs - z * sn; TOE[q + 1] = p[ix[t] + 1]; TOE[q + 2] = x * sn + z * cs; });
        const d = +c.c[i]; DOWN[f] = mir ? (d >> 1) | ((d & 1) << 1) : d; }
      f0 += n; if (mir) o0 += n * NK; } }
  /* WHAT IS COMPARED. For a picture f: feet against hips (6), how the feet move over the floor (6), how the body moves (2), hips' height and its speed (2), trunk (2), hands (6), then where the body goes and faces later */
  const NP = 24, NL = S.look.length, NF = NP + NL * 4, F = new Float32Array(N * NF), LEFT = new Float32Array(N), OK = new Uint8Array(N), SLOW = new Uint8Array(N);
  const rootAt = (c, i, o) => {   // past a recording's end he goes on as he went
    if (i <= c.n - 1) { const a = Math.floor(i), f = c.f0 + a, u = i - a, g = Math.min(f + 1, c.f0 + c.n - 1); for (let k = 0; k < 3; k++) o[k] = ROOT[f * 3 + k] * (1 - u) + ROOT[g * 3 + k] * u; return o; }
    const e = c.f0 + c.n - 1, w = Math.min(9, c.n - 1), k = (i - c.n + 1) / w; o[0] = ROOT[e * 3] + (ROOT[e * 3] - ROOT[(e - w) * 3]) * k; o[1] = ROOT[e * 3 + 1] + (ROOT[e * 3 + 1] - ROOT[(e - w) * 3 + 1]) * k; o[2] = ROOT[e * 3 + 2]; return o; };
  for (const c of clips) for (let i = 0; i < c.n; i++) {
    const f = c.f0 + i, q = f * NF, a = c.f0 + Math.max(0, i - 2), b = c.f0 + Math.min(c.n - 1, i + 2), h = (b - a) / FPS, y = ROOT[f * 3 + 2], cs = Math.cos(y), sn = Math.sin(y), loc = (x, z) => [x * cs - z * sn, x * sn + z * cs], toeW = (g, s) => { const yy = ROOT[g * 3 + 2], c1 = Math.cos(yy), s1 = Math.sin(yy), x = TOE[g * 6 + s * 3], z = TOE[g * 6 + s * 3 + 2]; return [ROOT[g * 3] + x * c1 + z * s1, TOE[g * 6 + s * 3 + 1], ROOT[g * 3 + 1] - x * s1 + z * c1]; };
    for (let k = 0; k < 6; k++) F[q + k] = TOE[f * 6 + k];
    for (const s of [0, 1]) { const u = toeW(a, s), v = toeW(b, s), d = loc((v[0] - u[0]) / h, (v[2] - u[2]) / h); F[q + 6 + s * 3] = d[0]; F[q + 7 + s * 3] = (v[1] - u[1]) / h; F[q + 8 + s * 3] = d[1]; }
    const a5 = c.f0 + Math.max(0, i - 4), b5 = c.f0 + Math.min(c.n - 1, i + 4), h5 = (b5 - a5) / FPS, bv = loc((ROOT[b5 * 3] - ROOT[a5 * 3]) / h5, (ROOT[b5 * 3 + 1] - ROOT[a5 * 3 + 1]) / h5); F[q + 12] = bv[0]; F[q + 13] = bv[1]; SLOW[f] = Math.hypot(bv[0], bv[1]) < 0.5 ? 1 : 0;
    F[q + 14] = V[f * NV]; F[q + 15] = (V[b * NV] - V[a * NV]) / h; for (const [k, o] of [[16, 0], [17, 2]]) F[q + k] = V[f * NV + at.neck + o];
    ['L', 'R'].forEach((s, j) => { for (let k = 0; k < 3; k++) F[q + 18 + j * 3 + k] = V[f * NV + at['elbow' + s] + k] + V[f * NV + at['wrist' + s] + k]; });
    const r = [0, 0, 0]; S.look.forEach((t, j) => { rootAt(c, i + t * FPS, r); const d = loc(r[0] - ROOT[f * 3], r[1] - ROOT[f * 3 + 1]), w = r[2] - y; F[q + NP + j * 4] = d[0]; F[q + NP + j * 4 + 1] = d[1]; F[q + NP + j * 4 + 2] = Math.sin(w); F[q + NP + j * 4 + 3] = Math.cos(w); });
    LEFT[f] = (c.n - 1 - i) / FPS; OK[f] = LEFT[f] > 0.2 && i > 0 ? 1 : 0;
  }
  const bytes = raw.byteLength + V.byteLength + ROOT.byteLength + TOE.byteLength + F.byteLength + LEFT.byteLength + 3 * N;

  const WALK = clips.map(c => { let v = 0; for (let i = 0; i < c.n; i++) v = Math.max(v, Math.hypot(F[(c.f0 + i) * NF + 12], F[(c.f0 + i) * NF + 13])); return v < 2.6 && !c.is102 ? 1 : 0; });   // walks

  // running on: a man who already goes the stick's way at a run is looked for among the runs, not in a lunge that happens to be as fast. And the pieces CJ called good or great come first when two fit alike
  const RUNS = /^(16_(35|36|45|46)|09_|143_01|127_0[78]|102_10)/, RUN = clips.map(c => RUNS.test(c.id) ? 1 : 0), RUNB = clips.map(c => RUNS.test(c.id) || /^(102_(02|05|06|07|31)|bp013-run_)/.test(c.id) ? 1 : 0), LIKED = clips.map(c => /^102_(13|14|16|17|18|19|30|32|03|04|33|28)/.test(c.id) ? 1 : 0);

  // where each piece leads: how well the best moment still to come in it joins on to a run (0 is a perfect join). So he does not start on what ends in a corner
  const OUT = new Float32Array(N); { const runs = [], W = [], join = new Float32Array(N).fill(9); for (let k = 0; k < NP; k++) W.push(k < 6 ? S.wFoot * 1.2 : k < 12 ? S.wFootV * 0.25 : k < 14 ? S.wBody : k === 14 ? S.wHip : k === 15 ? 0.2 : k < 18 ? S.wLean : S.wHand);
    for (const c of clips) if (RUNS.test(c.id)) for (let i = 1; i < c.n - 20; i += 2) runs.push((c.f0 + i) * NF);
    for (const c of clips) { for (let i = 0; i < c.n; i += 3) { const e = (c.f0 + i) * NF; let b = 9; for (const q of runs) { let v = 0; for (let k = 12; v < b && k < 15; k++) { const d = F[e + k] - F[q + k]; v += W[k] * d * d; } for (let k = 0; v < b && k < NP; k++) if (k < 12 || k > 14) { const d = F[e + k] - F[q + k]; v += W[k] * d * d; } if (v < b) b = v; } join[c.f0 + i] = b; }
      let b = 9; for (let i = c.n - 1; i >= 0; i--) { const h = Math.min(i + 12, c.n - 1); b = Math.min(b, join[c.f0 + h]); OUT[c.f0 + i] = b; } } }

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

  /* THE MAN */
  function make(o = {}) {
    const plain = o.plain || !S.balls, c = plain ? clips.find(c => c.ready) : clips.find(c => c.id === '06_13'), i0 = plain ? 20 : Math.round((c.ev[1][3] || 1) * FPS) + 6, m = Object.assign({ x: 0, z: 0, yaw: 0 }, o, { plain }); Object.assign(m, { c, i: i0, t: 0, since: 9, searched: 0, vx: 0, vz: 0, bx: 0, bz: 0, off: new Float32Array(NV), ov: new Float32Array(NV), foot: [{}, {}], stick: { x: 0, z: 0, t: 9 }, info: {}, log: [] });
    m.foot.forEach((f, s) => { const w = mapToe(m, m.c.f0 + i0, s); Object.assign(f, { x: w[0], y: w[1], z: w[2], ox: 0, oz: 0, oy: 0, vx: 0, vz: 0, vy: 0, down: true, free: 0 }); }); if (!plain) startBall(m); return m;
  }
  const mapToe = (m, f, s) => { const c1 = Math.cos(m.yaw), s1 = Math.sin(m.yaw), x = TOE[f * 6 + s * 3], z = TOE[f * 6 + s * 3 + 2]; return [m.x + x * c1 + z * s1, TOE[f * 6 + s * 3 + 1], m.z - x * s1 + z * c1]; };
  const lerpAt = (A, w, i, k) => { const a = Math.floor(i), u = i - a; return A[a * w + k] * (1 - u) + A[Math.min(a + 1, N - 1) * w + k] * u; };
  // the same through four pictures: no kink at every picture of the recording
  const cubic = (A, w, c, i, k) => { const a = Math.floor(i), u = i - a; if (u < 1e-6) return A[a * w + k]; const lo = c.f0, hi = c.f0 + c.n - 1, p0 = A[Math.max(lo, a - 1) * w + k], p1 = A[a * w + k], p2 = A[Math.min(hi, a + 1) * w + k], p3 = A[Math.min(hi, a + 2) * w + k]; return p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); };
  // where the stick wants him: straight from how he goes now to the way asked, as hard as a man can
  function wish(m, st) {
    const out = [], h = 1 / 60; let vx = m.vx, vz = m.vz, x = 0, z = 0, t = 0, j = 0; const tx = st.x * S.jog, tz = st.z * S.jog, a = Math.hypot(tx, tz) > 0.1 ? S.up : S.down;
    for (const T of S.look) { while (t < T - 1e-6) { const dx = tx - vx, dz = tz - vz, d = Math.hypot(dx, dz), k = d > a * h ? a * h / d : 1; vx += dx * k; vz += dz * k; x += vx * h; z += vz * h; t += h; } out.push([x, z]); }
    return out;
  }
  const Q = new Float32Array(NF), HOME_A = clips.map(c => c.is102 ? 1 : 0), HOME_D = clips.map(c => c.p102 ? 1 : 0), RUN_A = RUN;
  function search(m, st, dry) {   // dry: what Trial A would take from here (its own pool, no ball); nothing is changed
    const asA = m.plain || dry, wPalm = asA ? S.wHand : S.wPalm, HOME = asA ? HOME_A : HOME_D, RUN = asA ? RUN_A : RUNB, BC = asA ? null : ballCost(m, Math.hypot(st.x, st.z) < 0.1);
    const f = m.c.f0 + Math.floor(m.i), q = f * NF, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), loc = (x, z) => [x * cs - z * sn, x * sn + z * cs];
    for (let k = 0; k < NP; k++) Q[k] = F[q + k];
    // the feet and body as they are drawn, not as the recording under them has them
    m.foot.forEach((o, s) => { const d = loc(o.x - m.x, o.z - m.z); Q[s * 3] = d[0]; Q[s * 3 + 1] = o.y; Q[s * 3 + 2] = d[1]; }); { const d = loc(m.vx, m.vz); Q[12] = d[0]; Q[13] = d[1]; } Q[14] = m.py || Q[14];
    const w = wish(m, st).map(p => loc(p[0], p[1])), mag = Math.hypot(st.x, st.z), fw = mag > 0.1 ? S.wFace * clamp((m.stick.t - 0.25) / 0.5, 0, 1) : 0, wy = mag > 0.1 ? wrap(Math.atan2(st.x, st.z) - m.yaw) : 0, ws = Math.sin(wy), wc = Math.cos(wy), stand = mag < 0.1, d0 = DOWN[f], own = S.wOwn * clamp(1 - (m.stick.t - 0.6) / 0.6, 0, 1), sp = Math.hypot(m.vx, m.vz), busy = clamp((m.stick.busy || 0) * Math.pow(0.5, (m.t - (m.stick.last || -9)) / 0.8) - 1, 0, 1), wOut = S.wOut * (1 - busy), on = mag > 0.7 && sp > 3.2 && (m.vx * st.x + m.vz * st.z) / sp / mag > 0.9 ? S.wRun : 0;
    const a = S.wFoot, b = S.wFootV, stay = m.c.f0 + m.i; let best = 1e9, bf = -1, bp = 0, br = 0;
    for (let g = 0; g < N; g++) {
      if (!OK[g] || (asA && !clips[CLIP[g]].inA)) continue; const e = g * NF, bc = BC ? BC(g) : 0; let c = bc, d;
      d = F[e + 12] - Q[12]; c += S.wBody * d * d; d = F[e + 13] - Q[13]; c += S.wBody * d * d; if (c > best) continue;
      for (let k = 0; k < 6; k++) { d = F[e + k] - Q[k]; c += (d0 >> (k > 2 ? 1 : 0) & 1 ? 1.6 : 0.8) * a * d * d; } if (c > best) continue;
      for (let k = 6; k < 12; k++) { d = F[e + k] - Q[k]; c += b * d * d * 0.25; } d = F[e + 14] - Q[14]; c += S.wHip * d * d; d = F[e + 15] - Q[15]; c += 0.2 * d * d; for (let k = 16; k < 18; k++) { d = F[e + k] - Q[k]; c += S.wLean * d * d; } for (let k = 18; k < 24; k++) { d = F[e + k] - Q[k]; c += wPalm * d * d; }
      const dd = DOWN[g] ^ d0; c += S.wDown * ((dd & 1) + (dd >> 1)); if (LEFT[g] < 0.6) c += S.wShort * (0.6 - LEFT[g]); if (!HOME[CLIP[g]]) c += stand && SLOW[g] ? 0.6 : own; if (m.seen && !stand && !RUN[CLIP[g]] && CLIP[g] < 1e4) { const u = m.t - m.seen[CLIP[g] >> 1]; if (u < 2.5) c += S.wAgain * (1 - busy) * (1 - u / 2.5); } if (mag > 0.7) c += wOut * OUT[g]; if (busy) { const y = F[e + 14] - S.busyHip; c += busy * ((HOME[CLIP[g]] ? 0 : S.wBusy) + (y > 0 ? S.wLow * y : 0)); } if (on) c += RUN[CLIP[g]] ? -own : on; else if (LIKED[CLIP[g]]) c -= S.wLiked; if (WALK[CLIP[g]] && mag > 0.7) c += own * 2 + 0.3;
      const same = g >= stay - 1 && g <= stay + 1 && CLIP[g] === CLIP[f]; if (same) c = bc + (LEFT[g] < 0.6 ? S.wShort * (0.6 - LEFT[g]) : 0) - S.wStay + (stand && SLOW[g] && !HOME[CLIP[g]] ? 1.2 : 0) + (mag > 0.7 ? wOut * OUT[g] + (busy ? busy * ((HOME[CLIP[g]] ? 0 : S.wBusy) + S.wLow * Math.max(0, F[e + 14] - S.busyHip)) : 0) : 0) + (on && !RUN[CLIP[g]] ? on * 0.5 : 0); const pc = c; if (c > S.farFit) c += S.wFar * (c - S.farFit); if (c > best) continue;
      // turned a little, the recording may go the right way: the best such turn, and what it costs
      let sd = 0, cd = 0; for (let j = 0; j < NL; j++) { const x = F[e + NP + j * 4], z = F[e + NP + j * 4 + 1]; cd += S.wLook[j] * (x * w[j][0] + z * w[j][1]); sd += S.wLook[j] * (z * w[j][0] - x * w[j][1]); }
      const rot = stand ? 0 : clamp(Math.atan2(sd, cd), -S.rotMost, S.rotMost), rc = Math.cos(rot), rs = Math.sin(rot); c += S.wRot * rot * rot;
      for (let j = 0; j < NL; j++) { const x = F[e + NP + j * 4], z = F[e + NP + j * 4 + 1], X = x * rc + z * rs - w[j][0], Z = z * rc - x * rs - w[j][1]; c += S.wGo * S.wLook[j] * (X * X + Z * Z); }
      // he turns the short way: facing outside of what lies between now and the stick's way costs
      if (!stand) for (let j = 2; j < NL; j++) { const a = Math.atan2(F[e + NP + j * 4 + 2], F[e + NP + j * 4 + 3]) + rot, o = wy >= 0 ? Math.max(0, -a - 0.45, a - wy - 0.45) : Math.max(0, a - 0.45, wy - a - 0.45); c += S.wSpin * o * o; }
      if (fw) { const j = NL - 1, fw2 = fw * (1 - busy), sa = F[e + NP + j * 4 + 2], ca = F[e + NP + j * 4 + 3], s2 = sa * rc + ca * rs, c2 = ca * rc - sa * rs; c += fw2 * (1 - (s2 * ws + c2 * wc)) * 2; }
      if (c < best) { best = c; bf = g; bp = pc; br = rot; }
    }
    if (dry) return bf;
    m.info.cost = best; m.info.poseCost = bp; m.rot = br; m.info.searched = true; if (bf < 0 || (bf >= stay - 1 && bf <= stay + 1 && CLIP[bf] === CLIP[f])) return false; m.info.lookCost = best - bp; change(m, bf); return true;
  }
  function change(m, g) {
    const f = m.c.f0 + m.i, a0 = Math.max(m.c.f0, f - 1), A = new Float32Array(NV), c = clips[CLIP[g]], b = Math.min(g + 1, c.f0 + c.n - 1);
    for (let k = 0; k < NV; k++) { const now = lerpAt(V, NV, f, k) + m.off[k], v = (lerpAt(V, NV, f, k) - lerpAt(V, NV, a0, k)) * FPS / Math.max(1e-6, f - a0) + m.ov[k], v1 = (V[b * NV + k] - V[g * NV + k]) * FPS; m.off[k] = now - V[g * NV + k]; m.ov[k] = clamp(v - v1, -9, 9); }
    m.from = { id: m.c.id, mir: m.c.mir, t: m.c.from + m.i / FPS }; m.c = c; m.i = g - c.f0; m.since = 0; m.changed = true;
    m.log.push({ t: m.t, from: m.from, to: { id: c.id, mir: c.mir, t: c.from + m.i / FPS }, pose: m.info.poseCost, look: m.info.lookCost });
    // his speed over the floor: what is left between the two recordings fades
    const q = g * NF, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), x = F[q + 12], z = F[q + 13]; m.bx = m.vx - (x * cs + z * sn); m.bz = m.vz - (-x * sn + z * cs);
    m.foot.forEach((o, s) => { const w = mapToe(m, g, s); o.ox = o.x - w[0]; o.oz = o.z - w[2]; o.oy = o.y - w[1]; if (!o.down) { const e = q + 6 + s * 3, fx = F[e] * cs + F[e + 2] * sn, fz = -F[e] * sn + F[e + 2] * cs; o.vx = clamp((o.wx || 0) - fx, -6, 6); o.vz = clamp((o.wz || 0) - fz, -6, 6); o.vy = clamp((o.wy || 0) - F[e + 1], -4, 4); } else o.vx = o.vz = o.vy = 0; });
  }
  const spring = (x, v, half, dt) => { const y = 2 * 0.69314718 / half, j = v + x * y, e = Math.exp(-y * dt); return [e * (x + j * dt), e * (v - j * y * dt)]; };   // Holden's critically damped decay (MIT)
  function step(m, stick, dt) {
    let sx = stick.x || 0, sz = stick.z || 0; const l = Math.hypot(sx, sz); if (l > 1) { sx /= l; sz /= l; } if (l < 0.12) sx = sz = 0; const st = { x: sx, z: sz };
    m.t += dt; m.since += dt; m.searched += dt; m.stick.t += dt; m.info = { rate: 1 }; (m.seen = m.seen || new Float64Array(clips.length / 2).fill(-9))[CLIP[m.c.f0] >> 1] = m.t;   // no piece is played over and over
    m.changed = false;
    const ref = m.stick, dv = Math.hypot(sx - ref.x, sz - ref.z); let now = false; if (dv > 0.35) { if (ref.t > 0.12) ref.t = 0; ref.x = sx; ref.z = sz; now = true; if (!ref.last || m.t - ref.last > 0.12) { ref.busy = Math.min(3, (ref.busy || 0) * Math.pow(0.5, (m.t - (ref.last || -9)) / 0.8) + 1); } ref.last = m.t; } ref.move = Math.hypot(sx - (ref.lx || 0), sz - (ref.lz || 0)) > 1e-4; if (ref.move) { let ex = sx + (sx - (ref.lx || 0)) / dt * 0.08, ez = sz + (sz - (ref.lz || 0)) / dt * 0.08; const e = Math.hypot(ex, ez); if (l > 0.2 && ex * sx + ez * sz <= 0) ex = ez = 0; else if (e > 1) { ex /= e; ez /= e; } st.x = ex; st.z = ez; } ref.lx = sx; ref.lz = sz; if (now) ref.due = true; if (!now && dv > 0.02) { ref.x += (sx - ref.x) * 0.1; ref.z += (sz - ref.z) * 0.1; }
    const end = m.i >= m.c.n - 1 - 0.07 * FPS, rest = m.plain && l < 0.12 && Math.hypot(m.vx, m.vz) < 0.25; const settled = ref.due && !ref.move && !now; if (settled) ref.due = false;
    if (end || (now && m.searched > 0.03) || settled || (m.searched >= S.every && m.since >= S.hold && !(rest && m.since < 1.5 && m.stick.t > 1.5))) { if (m.watch) m.watch(m, search(m, st, true), 0); search(m, st); m.searched = 0; if (m.watch) m.watch(m, m.c.f0 + m.i, 1); }
    // on by dt in the recording: his body goes as the recorded one goes
    const f0 = m.c.f0 + m.i; m.i = Math.min(m.c.n - 1.001, m.i + dt * FPS); const f1 = m.c.f0 + m.i, y0 = lerpAt(ROOT, 3, f0, 2), dy = lerpAt(ROOT, 3, f1, 2) - y0, gx = lerpAt(ROOT, 3, f1, 0) - lerpAt(ROOT, 3, f0, 0), gz = lerpAt(ROOT, 3, f1, 1) - lerpAt(ROOT, 3, f0, 1);
    let r = m.yaw - y0, rc = Math.cos(r), rs = Math.sin(r), dx = gx * rc + gz * rs, dz = gz * rc - gx * rs; { const g = Math.hypot(m.bx, m.bz), k = g < 1e-4 ? 0 : Math.max(Math.pow(0.5, dt / S.halfBody), 1 - S.bodyMost * dt / g); m.bx *= k; m.bz *= k; } dx += m.bx * dt; dz += m.bz * dt;
    // the body is drawn to where the recording has it over the foot he stands on
    { let ox = 0, oz = 0, n = 0; for (const o of m.foot) if (o.down) { ox += o.ox; oz += o.oz; n++; } if (n) { const g = Math.hypot(ox, oz) / n, k = Math.min(S.over * g, S.overMost) / (g || 1) / n; ox *= k; oz *= k; } const e = 1 - Math.pow(0.5, dt / 0.05); m.dx = (m.dx || 0) + (ox - (m.dx || 0)) * e; m.dz = (m.dz || 0) + (oz - (m.dz || 0)) * e; dx += m.dx * dt; dz += m.dz * dt; }
    m.x += dx; m.z += dz; m.yaw += dy; const pv = Math.pow(0.5, dt / 0.03); m.vx = m.vx * pv + dx / dt * (1 - pv); m.vz = m.vz * pv + dz / dt * (1 - pv);
    // turned towards the stick round the foot he stands on
    let turned = 0; if (l > 0.12) { const e = Math.floor(f1) * NF + NP + 2 * 4, x = F[e], z = F[e + 1], c1 = Math.cos(m.yaw), s1 = Math.sin(m.yaw), ax = x * c1 + z * s1, az = -x * s1 + z * c1; if (Math.hypot(ax, az) > 0.5) { const w = wish(m, st)[2]; if (Math.hypot(w[0], w[1]) > 0.4) { const er = wrap(Math.atan2(w[0], w[1]) - Math.atan2(ax, az)); if (Math.abs(er) < 1.3) { turned = clamp(er / 0.25, -S.turn, S.turn) * dt; const o = m.foot[0].down ? m.foot[0] : m.foot[1].down ? m.foot[1] : m, c2 = Math.cos(turned), s2 = Math.sin(turned), qx = m.x - o.x, qz = m.z - o.z; m.x = o.x + qx * c2 + qz * s2; m.z = o.z - qx * s2 + qz * c2; m.yaw += turned; const vx = m.vx; m.vx = vx * c2 + m.vz * s2; m.vz = -vx * s2 + m.vz * c2; } } } }
    m.info.turn = turned / dt;
    // the difference between the two recordings fades
    let left = 0; for (let k = 0; k < NV; k++) { const [x, v] = spring(m.off[k], m.ov[k], k === 0 || k >= 1 + 11 * 3 && ((k - 1) / 3 - 8) % 7 >= 3 ? S.halfLeg : S.halfTop, dt); m.off[k] = x; m.ov[k] = v; } 
    for (let d = 0; d < ND; d++) left += Math.hypot(m.off[1 + d * 3], m.off[2 + d * 3], m.off[3 + d * 3]); m.info.blend = left / ND;
    m.J = draw(m, f1, dt); if (!m.plain) stepBall(m, m.J, dt); return m.J;
  }
  /* DRAWN: the recorded picture plus what has not faded yet, bones at their own length, feet on the floor */
  // for the numbers only: the recording's own picture at this moment, put where he stands, nothing of ours in it
  function pure(m) { const k = Object.assign({}, m, { off: new Float32Array(NV), info: {}, dropped: 0, foot: m.foot.map((o, s) => { const w = mapToe(m, m.c.f0 + Math.floor(m.i), s); return Object.assign({}, o, { x: w[0], y: w[1], z: w[2], ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, down: false, own: false, free: 1, pole: null }); }) }); return draw(k, m.c.f0 + m.i, 1e-6); }
  const X = new Float32Array(NV), v3 = (x, y, z) => ({ x, y, z });
  function draw(m, f, dt) {
    for (let k = 0; k < NV; k++) X[k] = cubic(V, NV, m.c, f, k) + m.off[k]; const cs = Math.cos(m.yaw), sn = Math.sin(m.yaw);
    const dir = (n, L) => { const q = at[n], d = (q - 1) / 3, x = X[q], y = X[q + 1], z = X[q + 2], l = (L || LEN[d]) / (Math.hypot(x, y, z) || 1e-6); return v3((x * cs + z * sn) * l, y * l, (-x * sn + z * cs) * l); }, add = (a, b, k = 1) => v3(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
    const J = { feet: {}, falls: [] }, fr = Math.floor(f), dn = DOWN[fr]; let py = X[0];
    // feet first: held where they stand, or on the way back to where the recording has them
    const feet = [0, 1].map(s => { const o = m.foot[s], n = s ? 'R' : 'L', w = [0, 1, 2].map(k => cubic(TOE, 6, m.c, f, s * 3 + k)), rx = m.x + w[0] * cs + w[2] * sn, rz = m.z - w[0] * sn + w[2] * cs, ry = w[1], rec = dn >> s & 1, px = o.x, pz = o.z, pyy = o.y;
      o.free = Math.max(0, o.free - dt); const far = Math.hypot(o.x - rx, o.z - rz), hipd = Math.hypot(o.x - m.x, o.z - m.z);
      const leave = () => { const e = fr * NF + 6 + s * 3; o.down = false; o.ox = o.x - rx; o.oz = o.z - rz; o.oy = o.y - ry; o.vx = clamp(-(F[e] * cs + F[e + 2] * sn), -7, 7); o.vz = clamp(-(-F[e] * sn + F[e + 2] * cs), -7, 7); o.vy = clamp(-F[e + 1], -4, 4); };   // it stood still: it starts from that
      if (o.down && !rec) { leave(); o.own = false; }
      else if (o.down && (far > S.footLeave)) { leave(); o.own = true; o.free = 0.1; m.info.own = true; }
      if (o.down) { o.up = 0; o.oy *= Math.pow(0.5, dt / 0.03); o.y = ry + o.oy; o.ox = o.x - rx; o.oz = o.z - rz; }
      else { [o.ox, o.vx] = spring(o.ox, o.vx, 0.05, dt); [o.oz, o.vz] = spring(o.oz, o.vz, 0.05, dt); [o.oy, o.vy] = spring(o.oy, o.vy, 0.05, dt); const g = Math.hypot(o.ox, o.oz); o.x = rx + o.ox; o.z = rz + o.oz; { const w = o.own || rec ? Math.min(0.09, 0.35 * g) : 0; o.up = (o.up || 0) + clamp(w - (o.up || 0), -1.2 * dt, 1.2 * dt); } o.y = Math.max(ry + o.oy, 0.0285) + o.up; o.wx = (o.x - px) / dt; o.wz = (o.z - pz) / dt; o.wy = (o.y - pyy) / dt;
        if (rec && g < 0.05 && o.up < 0.02 && !o.free) { o.down = true; o.own = false; o.oy = o.y - ry; J.falls.push({ s: s ? -1 : 1, x: o.x, z: o.z, yaw: 0 }); } }
      m.info['far' + n] = Math.hypot(o.x - rx, o.z - rz); return o; });
    const hipHalf = LEN[(at.hipW - 1) / 3] / 2, hd = dir('hipW', hipHalf), D = LEN, len = n => D[(at[n] - 1) / 3];
    const foot = [0, 1].map(s => { const n = s ? 'R' : 'L', o = feet[s], toe = v3(o.x, o.y, o.z), ank = add(toe, dir('ankle' + n)), heel = add(toe, dir('heel' + n)); const low = Math.min(heel.y, toe.y) - 0.02; if (low < 0) { const up = -low; if (heel.y < toe.y) { heel.y += up; ank.y += up * 0.75; } else for (const p of [toe, ank, heel]) p.y += up; } return { toe, ank, heel }; });
    // a leg is as long as it is: the hips come down to it
    const thigh = len('kneeL'), shin = SHIN, most = (thigh + shin) * 0.9985; let drop = 0;
    for (const s of [0, 1]) { const g = s ? -1 : 1, hx = m.x + hd.x * g, hz = m.z + hd.z * g, a = foot[s].ank, h2 = most * most - (a.x - hx) ** 2 - (a.z - hz) ** 2, top = h2 > 0 ? a.y + Math.sqrt(h2) : a.y; drop = Math.max(drop, py + hd.y * g - top); }
    m.dropped = m.dropped || 0; const want = clamp(drop, 0, 0.16); m.dropped = want > m.dropped ? Math.min(want, m.dropped + 2.5 * dt) : Math.max(want, m.dropped - 0.8 * dt); py -= m.dropped; m.info.drop = m.dropped; m.py = py;
    const pel = J.pelvis = v3(m.x, py, m.z); J.hipL = add(pel, hd); J.hipR = add(pel, hd, -1); J.spine = add(pel, dir('spine')); J.mid = add(J.spine, dir('mid')); J.neck = add(J.mid, dir('neck')); J.chest = add(J.mid, dir('chest')); const sd = dir('shW', LEN[(at.shW - 1) / 3] / 2); J.shL = add(J.chest, sd); J.shR = add(J.chest, sd, -1); J.head = add(J.neck, dir('head')); J.nose = add(J.head, dir('nose')); J.headR = 0.107;
    [0, 1].forEach(s => { const n = s ? 'R' : 'L', hip = J['hip' + n], ft = foot[s]; let a = ft.ank, d = v3(a.x - hip.x, a.y - hip.y, a.z - hip.z), l = Math.hypot(d.x, d.y, d.z);
      const soft = 0.02; if (l > most - soft) { const to = most - soft * Math.exp(-(l - most + soft) / soft), k = (l - to) / l, b = v3(d.x * k, d.y * k, d.z * k); m.info.cut = Math.max(m.info.cut || 0, l - most); for (const p of ['toe', 'ank', 'heel']) ft[p] = add(ft[p], b, -1); a = ft.ank; d = v3(a.x - hip.x, a.y - hip.y, a.z - hip.z); l = to; }   // the last bit of a leg's stretch comes slowly, so the knee does not snap
      if (l > most) { const k = (l - most) / l, b = v3(d.x * k, d.y * k, d.z * k); m.info.cut = Math.max(m.info.cut || 0, l - most); for (const p of ['toe', 'ank', 'heel']) ft[p] = add(ft[p], b, -1); a = ft.ank; d = v3(a.x - hip.x, a.y - hip.y, a.z - hip.z); l = most; }
      const u = v3(d.x / l, d.y / l, d.z / l), kd = dir('knee' + n, 1), dt0 = kd.x * u.x + kd.y * u.y + kd.z * u.z; let p = v3(kd.x - u.x * dt0, kd.y - u.y * dt0, kd.z - u.z * dt0), pl = Math.hypot(p.x, p.y, p.z); const fw = v3(sn, 0, cs); if (pl < 0.12) { const k = (0.12 - pl) / 0.12, q = fw.x * u.x + fw.z * u.z; p = v3(p.x + (fw.x - u.x * q) * k * 0.12, p.y - u.y * q * k * 0.12, p.z + (fw.z - u.z * q) * k * 0.12); pl = Math.hypot(p.x, p.y, p.z); }
      p = v3(p.x / pl, p.y / pl, p.z / pl); pl = 1;   // which way the knee points turns no faster than a leg can
      { const o = m.foot[s], a = o.pole; if (a) { let w = v3(a.x * cs + a.z * sn, a.y, -a.x * sn + a.z * cs), k = w.x * u.x + w.y * u.y + w.z * u.z; w = v3(w.x - u.x * k, w.y - u.y * k, w.z - u.z * k); const wl = Math.hypot(w.x, w.y, w.z); if (wl > 0.05) { w = v3(w.x / wl, w.y / wl, w.z / wl); const ang = Math.atan2((w.y * p.z - w.z * p.y) * u.x + (w.z * p.x - w.x * p.z) * u.y + (w.x * p.y - w.y * p.x) * u.z, w.x * p.x + w.y * p.y + w.z * p.z), t = clamp(ang, -S.knee * dt, S.knee * dt), c1 = Math.cos(t), s1 = Math.sin(t); p = v3(w.x * c1 + (u.y * w.z - u.z * w.y) * s1, w.y * c1 + (u.z * w.x - u.x * w.z) * s1, w.z * c1 + (u.x * w.y - u.y * w.x) * s1); } } o.pole = v3(p.x * cs - p.z * sn, p.y, p.x * sn + p.z * cs); }
      const c = clamp((thigh * thigh + l * l - shin * shin) / (2 * thigh * l), -1, 1), sq = Math.sqrt(1 - c * c); J['knee' + n] = v3(hip.x + u.x * thigh * c + p.x / pl * thigh * sq, hip.y + u.y * thigh * c + p.y / pl * thigh * sq, hip.z + u.z * thigh * c + p.z / pl * thigh * sq);
      J['ankle' + n] = a; J['heel' + n] = ft.heel; J['toe' + n] = ft.toe; const tt = add(ft.toe, dir('tiptoe' + n)); tt.y = Math.max(tt.y, 0.02); J['tiptoe' + n] = tt; const yaw = Math.atan2(ft.toe.x - ft.heel.x, ft.toe.z - ft.heel.z); J.feet[s ? -1 : 1] = { st: m.foot[s].down ? 'plant' : 'swing', yaw }; for (const q of J.falls) if ((q.s > 0) === !s) q.yaw = yaw;
      const el = J['elbow' + n] = add(J['sh' + n], dir('elbow' + n)), wr = J['wrist' + n] = add(el, dir('wrist' + n)); J['tip' + n] = add(wr, dir('tip' + n)); });
    return J;
  }
  const SHIN = (() => { const p = k => [src[ix[k]] / 1e3, src[ix[k] + 1] / 1e3, src[ix[k] + 2] / 1e3], a = p('kneeL'), b = p('ankleL'); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); })();
  return { make, step, pure, change: m => { if (m.ball) { m.ball.want = 1 - (m.ball.press ? m.ball.want : m.ball.h); m.ball.press = m.ball.want !== m.ball.h; } }, S, clips, N, bytes, keys: K, seconds: N1 / FPS, at: { V, NV, NF, F, BST, BWHEN, BPOS, CLIP, DOWN, OK, palmAt, ROOT } };
})();
if (typeof module !== 'undefined') module.exports = Man;
