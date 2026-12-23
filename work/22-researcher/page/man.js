// man.js: a man steered by a stick out of the pool of recordings (pool.js). Works in the page and in node.
//   const m = Man.make(); Man.step(m, { x, z }, dt) -> J, his joints in the world.   m.info: what this picture is made of (for the numbers)
// Many times a second the pool is searched for the moment that fits best how his body and feet move now, and where the stick wants him next.
// His body goes where the recording's body goes. What is ours: the choice, the fading out of the difference at a change, a slow turn towards the stick, and feet held to the floor.
'use strict';
const ManOf = (P, O = {}) => {
  const node = false, T0 = Date.now(), FPS = 60, K = P.keys, NK = K.length, ix = Object.fromEntries(K.map((k, i) => [k, i * 3]));
  const S = {   // every setting in one place
    jog: 4.5, up: 9, down: 8,                 // what the stick asks for: how fast, how hard he speeds up and brakes (m/s, m/s²)
    look: [0.15, 0.3, 0.5, 0.8], wGo: 1.4, wLook: [10, 8, 5, 2.5], wFace: 1.5, wSpin: 1, wRun: 2, wOut: 0.5, farFit: 4, wFar: 0.4, wAgain: 3, wBusy: 1.5, wLow: 15, busyHip: 0.78, wLiked: 0.5, wStandFace: 0,
    wFoot: 11, wFootV: 0.16, wBody: 0.8, wHip: 14, wLean: 2.5, wHand: 0.5, wDown: 0.35, wShort: 1.2, wStay: 0.7, wRot: 1.0, wOwn: 1, rotMost: 0.6,
    wSame: 0, every: 0.12, hold: 0.18, halfLeg: 0.05, halfTop: 0.09, halfBody: 0.07, bodyMost: 6, turn: 2.6, footLeave: 0.25, over: 4, overMost: 0.6, knee: 8
  };
  Object.assign(S, O.S || {});
  const OWN = O.own || /^102_/, isOwn = c => typeof OWN === 'function' ? OWN(c) : OWN.test(c.id);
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
      const p = new Float32Array(NK * 3), n = c.n, yaw = [], cd = { id: c.id, from: c.from, mir, f0, n, ready: c.tag === 'ready', p102: isOwn(c) }, sg = mir ? -1 : 1; clips.push(cd); let last = 0;
      const get = i => { for (let k = 0; k < NK; k++) { let nm = K[k]; if (mir) nm = nm.endsWith('L') ? nm.slice(0, -1) + 'R' : nm.endsWith('R') ? nm.slice(0, -1) + 'L' : nm; const q = (o0 + i * NK) * 3 + ix[nm]; p[k * 3] = sg * src[q] / 1e3; p[k * 3 + 1] = src[q + 1] / 1e3; p[k * 3 + 2] = src[q + 2] / 1e3; } };
      const way = (a, b) => Math.atan2(-(p[ix[a] + 2] - p[ix[b] + 2]), p[ix[a]] - p[ix[b]]);
      for (let i = 0; i < n; i++) { get(i); const h = way('hipL', 'hipR'), s = way('shL', 'shR'); let y = h + wrap(s - h) / 2; if (i) y = last + wrap(y - last); yaw.push(last = y); }
      const ys = smooth(smooth(yaw, 6), 6);
      for (let i = 0; i < n; i++) { get(i); const f = f0 + i, y = ys[i], cs = Math.cos(y), sn = Math.sin(y), px = p[ix.pelvis], pz = p[ix.pelvis + 2]; ROOT[f * 3] = px; ROOT[f * 3 + 1] = pz; ROOT[f * 3 + 2] = y; V[f * NV] = p[ix.pelvis + 1]; CLIP[f] = clips.length - 1;
        DIR.forEach(([a, b], d) => { const A = ix[a], B = ix[b], x = p[B] - p[A], yy = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], q = f * NV + 1 + d * 3; V[q] = x * cs - z * sn; V[q + 1] = yy; V[q + 2] = x * sn + z * cs; if (!LEN[d]) LEN[d] = Math.hypot(x, yy, z); });
        ['toeL', 'toeR'].forEach((t, s) => { const x = p[ix[t]] - px, z = p[ix[t] + 2] - pz, q = f * 6 + s * 3; TOE[q] = x * cs - z * sn; TOE[q + 1] = p[ix[t] + 1]; TOE[q + 2] = x * sn + z * cs; });
        const d = +c.c[i]; DOWN[f] = mir ? (d >> 1) | ((d & 1) << 1) : d; }
      f0 += n; if (mir) o0 += n * NK; } }
  const WHO = clips.map(c => c.id.split('_')[0]);
  if (O.post) { const UP = []; for (let d = 0; d < ND; d++) if ((d < 8 && d !== 5) || (d >= 8 && (d - 8) % 7 < 3)) UP.push(d); const sum = {}, tag = c => !O.post.mid && O.post.to.test(c.id) ? '*' : c.id.split('_')[0];
    // his mean carriage while he moves at 2.5 to 5.5 m/s, both sides alike (the mirrored pieces are in the count)
    for (const c of clips) for (let i = 4; i < c.n - 4; i++) { const f = c.f0 + i, v = Math.hypot(ROOT[(f + 4) * 3] - ROOT[(f - 4) * 3], ROOT[(f + 4) * 3 + 1] - ROOT[(f - 4) * 3 + 1]) / 8 * FPS; if (v < 2.5 || v > 5.5) continue; const p = sum[tag(c)] = sum[tag(c)] || { n: 0, v: new Float64Array(NV) }; p.n++; for (const d of UP) for (let k = 0; k < 3; k++) p.v[1 + d * 3 + k] += V[f * NV + 1 + d * 3 + k]; }
    const MID = { n: 1, v: new Float64Array(NV) }, ps = Object.values(sum); for (const p of ps) for (let k = 0; k < NV; k++) MID.v[k] += p.v[k] / p.n / ps.length;
    for (const c of clips) { const p = sum[tag(c)], z = O.post.mid ? MID : sum['*']; if (!p || p === z) continue; for (let i = 0; i < c.n; i++) for (const d of UP) { const q = (c.f0 + i) * NV + 1 + d * 3; let l0 = 0, l1 = 0; for (let k = 0; k < 3; k++) { l0 += V[q + k] ** 2; V[q + k] += O.post.k * (z.v[1 + d * 3 + k] / z.n - p.v[1 + d * 3 + k] / p.n); l1 += V[q + k] ** 2; } const g = Math.sqrt(l0 / l1); for (let k = 0; k < 3; k++) V[q + k] *= g; } } }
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

  const WALK = clips.map(c => { let v = 0; for (let i = 0; i < c.n; i++) v = Math.max(v, Math.hypot(F[(c.f0 + i) * NF + 12], F[(c.f0 + i) * NF + 13])); return v < 2.6 && !c.p102 ? 1 : 0; });   // walks

  // running on: a man who already goes the stick's way at a run is looked for among the runs, not in a lunge that happens to be as fast. And the pieces CJ called good or great come first when two fit alike
  const RUNS = O.runs || /^(16_(35|36|45|46)|09_|143_01|127_0[78]|102_10)/, RUN = clips.map(c => RUNS.test(c.id) ? 1 : 0), LIKES = O.liked || /^102_(13|14|16|17|18|19|30|32|03|04|33|28)/, LIKED = clips.map(c => LIKES.test(c.id) ? 1 : 0);

  // where each piece leads: how well the best moment still to come in it joins on to a run (0 is a perfect join). So he does not start on what ends in a corner
  const OUT = new Float32Array(N); { const runs = [], W = [], join = new Float32Array(N).fill(9); for (let k = 0; k < NP; k++) W.push(k < 6 ? S.wFoot * 1.2 : k < 12 ? S.wFootV * 0.25 : k < 14 ? S.wBody : k === 14 ? S.wHip : k === 15 ? 0.2 : k < 18 ? S.wLean : S.wHand);
    for (const c of clips) if (RUNS.test(c.id)) for (let i = 1; i < c.n - 20; i += 2) runs.push((c.f0 + i) * NF);
    for (const c of clips) { for (let i = 0; i < c.n; i += 3) { const e = (c.f0 + i) * NF; let b = 9; for (const q of runs) { let v = 0; for (let k = 12; v < b && k < 15; k++) { const d = F[e + k] - F[q + k]; v += W[k] * d * d; } for (let k = 0; v < b && k < NP; k++) if (k < 12 || k > 14) { const d = F[e + k] - F[q + k]; v += W[k] * d * d; } if (v < b) b = v; } join[c.f0 + i] = b; }
      let b = 9; for (let i = c.n - 1; i >= 0; i--) { const h = Math.min(i + 12, c.n - 1); b = Math.min(b, join[c.f0 + h]); OUT[c.f0 + i] = b; } } }

  /* THE MAN */
  function make(o = {}) {
    const c = clips.find(c => c.ready), m = Object.assign({ x: 0, z: 0, yaw: 0 }, o); Object.assign(m, { c, i: 20, t: 0, since: 9, searched: 0, vx: 0, vz: 0, bx: 0, bz: 0, off: new Float32Array(NV), ov: new Float32Array(NV), foot: [{}, {}], stick: { x: 0, z: 0, t: 9 }, info: {}, log: [] });
    m.foot.forEach((f, s) => { const w = mapToe(m, m.c.f0 + 20, s); Object.assign(f, { x: w[0], y: w[1], z: w[2], ox: 0, oz: 0, oy: 0, vx: 0, vz: 0, vy: 0, down: true, free: 0 }); }); return m;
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
  const Q = new Float32Array(NF), BUSY = clips.map(c => O.busy ? O.busy.test(c.id) : c.p102);
  function search(m, st, go) {
    const f = m.c.f0 + Math.floor(m.i), q = f * NF, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), loc = (x, z) => [x * cs - z * sn, x * sn + z * cs];
    for (let k = 0; k < NP; k++) Q[k] = F[q + k];
    // the feet and body as they are drawn, not as the recording under them has them
    m.foot.forEach((o, s) => { const d = loc(o.x - m.x, o.z - m.z); Q[s * 3] = d[0]; Q[s * 3 + 1] = o.y; Q[s * 3 + 2] = d[1]; }); { const d = loc(m.vx, m.vz); Q[12] = d[0]; Q[13] = d[1]; } Q[14] = m.py || Q[14];
    const w = wish(m, st).map(p => loc(p[0], p[1])), mag = Math.hypot(st.x, st.z), fw = mag > 0.1 ? S.wFace * clamp((m.stick.t - 0.25) / 0.5, 0, 1) : 0, wy = mag > 0.1 ? wrap(Math.atan2(st.x, st.z) - m.yaw) : 0, ws = Math.sin(wy), wc = Math.cos(wy), stand = mag < 0.1, d0 = DOWN[f], own = S.wOwn * clamp(1 - (m.stick.t - 0.6) / 0.6, 0, 1), sp = Math.hypot(m.vx, m.vz), busy = clamp((m.stick.busy || 0) * Math.pow(0.5, (m.t - (m.stick.last || -9)) / 0.8) - 1, 0, 1), wOut = S.wOut * (1 - busy), on = mag > 0.7 && sp > 3.2 && (m.vx * st.x + m.vz * st.z) / sp / mag > 0.9 ? S.wRun : 0;
    const a = S.wFoot, b = S.wFootV, stay = m.c.f0 + m.i; let best = 1e9, bf = -1, bp = 0, br = 0;
    for (let g = 0; g < N; g++) {
      if (!OK[g]) continue; const e = g * NF; let c = 0, d; { const x = like(m, g); if (x === null) continue; c = x; }
      d = F[e + 12] - Q[12]; c += S.wBody * d * d; d = F[e + 13] - Q[13]; c += S.wBody * d * d; if (c > best) continue;
      for (let k = 0; k < 6; k++) { d = F[e + k] - Q[k]; c += (d0 >> (k > 2 ? 1 : 0) & 1 ? 1.6 : 0.8) * a * d * d; } if (c > best) continue;
      for (let k = 6; k < 12; k++) { d = F[e + k] - Q[k]; c += b * d * d * 0.25; } d = F[e + 14] - Q[14]; c += S.wHip * d * d; d = F[e + 15] - Q[15]; c += 0.2 * d * d; for (let k = 16; k < 18; k++) { d = F[e + k] - Q[k]; c += S.wLean * d * d; } for (let k = 18; k < 24; k++) { d = F[e + k] - Q[k]; c += S.wHand * d * d; }
      const dd = DOWN[g] ^ d0; c += S.wDown * ((dd & 1) + (dd >> 1)); if (LEFT[g] < 0.6) c += S.wShort * (0.6 - LEFT[g]); if (!clips[CLIP[g]].p102) c += stand && SLOW[g] ? 0.6 : own; if (m.seen && !stand && !RUN[CLIP[g]] && CLIP[g] < 1e4) { const u = m.t - m.seen[CLIP[g] >> 1]; if (u < 2.5) c += S.wAgain * (1 - busy) * (1 - u / 2.5); } if (mag > 0.7) c += wOut * OUT[g]; if (busy) { const y = F[e + 14] - S.busyHip; c += busy * ((BUSY[CLIP[g]] ? 0 : S.wBusy) + (y > 0 ? S.wLow * y : 0)); } if (on) c += RUN[CLIP[g]] ? -own : on; else if (LIKED[CLIP[g]]) c -= S.wLiked; if (WALK[CLIP[g]] && mag > 0.7) c += own * 2 + 0.3; if (S.wSame && WHO[CLIP[g]] !== WHO[CLIP[f]]) c += S.wSame;
      const same = g >= stay - 1 && g <= stay + 1 && CLIP[g] === CLIP[f]; if (same) c = likeSame(m, g) + (LEFT[g] < 0.6 ? S.wShort * (0.6 - LEFT[g]) : 0) - S.wStay + (stand && SLOW[g] && !clips[CLIP[g]].p102 ? 1.2 : 0) + (mag > 0.7 ? wOut * OUT[g] + (busy ? busy * ((BUSY[CLIP[g]] ? 0 : S.wBusy) + S.wLow * Math.max(0, F[e + 14] - S.busyHip)) : 0) : 0) + (on && !RUN[CLIP[g]] ? on * 0.5 : 0); const pc = c; if (c > S.farFit) c += S.wFar * (c - S.farFit); if (c > best) continue;
      // turned a little, the recording may go the right way: the best such turn, and what it costs
      let sd = 0, cd = 0; for (let j = 0; j < NL; j++) { const x = F[e + NP + j * 4], z = F[e + NP + j * 4 + 1]; cd += S.wLook[j] * (x * w[j][0] + z * w[j][1]); sd += S.wLook[j] * (z * w[j][0] - x * w[j][1]); }
      const rot = stand ? 0 : clamp(Math.atan2(sd, cd), -S.rotMost, S.rotMost), rc = Math.cos(rot), rs = Math.sin(rot); c += S.wRot * rot * rot;
      for (let j = 0; j < NL; j++) { const x = F[e + NP + j * 4], z = F[e + NP + j * 4 + 1], X = x * rc + z * rs - w[j][0], Z = z * rc - x * rs - w[j][1]; c += S.wGo * S.wLook[j] * (X * X + Z * Z); }
      // he turns the short way: facing outside of what lies between now and the stick's way costs
      if (!stand) for (let j = 2; j < NL; j++) { const a = Math.atan2(F[e + NP + j * 4 + 2], F[e + NP + j * 4 + 3]) + rot, o = wy >= 0 ? Math.max(0, -a - 0.45, a - wy - 0.45) : Math.max(0, a - 0.45, wy - a - 0.45); c += S.wSpin * o * o; }
      if (fw) { const j = NL - 1, fw2 = fw * (1 - busy), sa = F[e + NP + j * 4 + 2], ca = F[e + NP + j * 4 + 3], s2 = sa * rc + ca * rs, c2 = ca * rc - sa * rs; c += fw2 * (1 - (s2 * ws + c2 * wc)) * 2; }
      if (c < best) { best = c; bf = g; bp = pc; br = rot; }
    }
    m.info.cost = best; m.info.poseCost = bp; m.rot = br; m.info.searched = true; if (bf < 0 || (bf >= stay - 1 && bf <= stay + 1 && CLIP[bf] === CLIP[f])) return false; m.info.lookCost = best - bp; m.info.fit = fitOf(bf, d0); change(m, bf); return true;
  }
  // for the numbers only: feet, hips, trunk, hands and their speeds, the search's own weights, none of its likes and dislikes
  const fitOf = (g, d0) => { const e = g * NF; let c = 0; const w = k => k < 6 ? (d0 >> (k > 2 ? 1 : 0) & 1 ? 1.6 : 0.8) * S.wFoot : k < 12 ? S.wFootV * 0.25 : k < 14 ? S.wBody : k === 14 ? S.wHip : k === 15 ? 0.2 : k < 18 ? S.wLean : S.wHand; for (let k = 0; k < NP; k++) { const d = F[e + k] - Q[k]; c += w(k) * d * d; } const dd = DOWN[g] ^ d0; return c + S.wDown * ((dd & 1) + (dd >> 1)); };
  function change(m, g) {
    const f = m.c.f0 + m.i, a0 = Math.max(m.c.f0, f - 1), A = new Float32Array(NV), c = clips[CLIP[g]], b = Math.min(g + 1, c.f0 + c.n - 1);
    for (let k = 0; k < NV; k++) { const now = lerpAt(V, NV, f, k) + m.off[k], v = (lerpAt(V, NV, f, k) - lerpAt(V, NV, a0, k)) * FPS / Math.max(1e-6, f - a0) + m.ov[k], v1 = (V[b * NV + k] - V[g * NV + k]) * FPS; m.off[k] = now - V[g * NV + k]; m.ov[k] = clamp(v - v1, -9, 9); }
    m.from = { id: m.c.id, mir: m.c.mir, t: m.c.from + m.i / FPS }; m.c = c; m.i = g - c.f0; m.since = 0; m.changed = true;
    m.log.push({ t: m.t, from: m.from, to: { id: c.id, mir: c.mir, t: c.from + m.i / FPS }, pose: m.info.poseCost, look: m.info.lookCost, fit: m.info.fit });
    // his speed over the floor: what is left between the two recordings fades
    const q = g * NF, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), x = F[q + 12], z = F[q + 13]; m.bx = m.vx - (x * cs + z * sn); m.bz = m.vz - (-x * sn + z * cs); m.log[m.log.length - 1].dv = Math.hypot(m.bx, m.bz);
    if (m.kind !== 'A2') { m.mix = null; armChange(m, g, f, a0); } m.foot.forEach((o, s) => { const w = mapToe(m, g, s); o.ox = o.x - w[0]; o.oz = o.z - w[2]; o.oy = o.y - w[1]; if (!o.down) { const e = q + 6 + s * 3, fx = F[e] * cs + F[e + 2] * sn, fz = -F[e] * sn + F[e + 2] * cs; { const L = m.kind === 'A2' ? 6 : SET.footV; o.vx = clamp((o.wx || 0) - fx, -L, L); o.vz = clamp((o.wz || 0) - fz, -L, L); } o.vy = clamp((o.wy || 0) - F[e + 1], -4, 4); } else o.vx = o.vz = o.vy = 0; });
  }
  const spring = (x, v, half, dt) => { const y = 2 * 0.69314718 / half, j = v + x * y, e = Math.exp(-y * dt); return [e * (x + j * dt), e * (v - j * y * dt)]; };   // Holden's critically damped decay (MIT)
  function stepA(m, stick, dt) {
    let sx = stick.x || 0, sz = stick.z || 0; const l = Math.hypot(sx, sz); if (l > 1) { sx /= l; sz /= l; } if (l < 0.12) sx = sz = 0; const st = { x: sx, z: sz };
    m.t += dt; m.since += dt; m.searched += dt; m.stick.t += dt; m.info = { rate: 1 }; (m.seen = m.seen || new Float64Array(clips.length / 2).fill(-9))[CLIP[m.c.f0] >> 1] = m.t;   // no piece is played over and over
    m.changed = false;
    const ref = m.stick, dv = Math.hypot(sx - ref.x, sz - ref.z); let now = false; if (dv > 0.35) { if (ref.t > 0.12) ref.t = 0; ref.x = sx; ref.z = sz; now = true; if (!ref.last || m.t - ref.last > 0.12) { ref.busy = Math.min(3, (ref.busy || 0) * Math.pow(0.5, (m.t - (ref.last || -9)) / 0.8) + 1); } ref.last = m.t; } ref.move = Math.hypot(sx - (ref.lx || 0), sz - (ref.lz || 0)) > 1e-4; if (ref.move) { let ex = sx + (sx - (ref.lx || 0)) / dt * 0.08, ez = sz + (sz - (ref.lz || 0)) / dt * 0.08; const e = Math.hypot(ex, ez); if (l > 0.2 && ex * sx + ez * sz <= 0) ex = ez = 0; else if (e > 1) { ex /= e; ez /= e; } st.x = ex; st.z = ez; } ref.lx = sx; ref.lz = sz; if (now) ref.due = true; if (!now && dv > 0.02) { ref.x += (sx - ref.x) * 0.1; ref.z += (sz - ref.z) * 0.1; }
    const end = m.i >= m.c.n - 1 - 0.07 * FPS, rest = l < 0.12 && Math.hypot(m.vx, m.vz) < 0.25; const settled = ref.due && !ref.move && !now; if (settled) ref.due = false;
    if (!m.lock) if (end || m.must || (now && m.searched > 0.03) || settled || (m.searched >= S.every && m.since >= S.hold && !(rest && m.since < 1.5 && m.stick.t > 1.5))) { m.must = false; search(m, st); m.searched = 0; }
    // on by dt in the recording: his body goes as the recorded one goes
    const f0 = m.c.f0 + m.i; m.i = Math.min(m.c.n - 1.001, m.i + dt * FPS); const f1 = m.c.f0 + m.i, y0 = lerpAt(ROOT, 3, f0, 2), dy = lerpAt(ROOT, 3, f1, 2) - y0, gx = lerpAt(ROOT, 3, f1, 0) - lerpAt(ROOT, 3, f0, 0), gz = lerpAt(ROOT, 3, f1, 1) - lerpAt(ROOT, 3, f0, 1);
    let r = m.yaw - y0, rc = Math.cos(r), rs = Math.sin(r), dx = gx * rc + gz * rs, dz = gz * rc - gx * rs; { const g = Math.hypot(m.bx, m.bz), k = g < 1e-4 ? 0 : Math.max(Math.pow(0.5, dt / S.halfBody), 1 - S.bodyMost * dt / g); m.bx *= k; m.bz *= k; } dx += m.bx * dt; dz += m.bz * dt;
    // the body is drawn to where the recording has it over the foot he stands on
    { let ox = 0, oz = 0, n = 0; for (const o of m.foot) if (o.down && !o.keep) { ox += o.ox; oz += o.oz; n++; } if (n) { const g = Math.hypot(ox, oz) / n, k = Math.min(S.over * g, S.overMost) / (g || 1) / n; ox *= k; oz *= k; } const e = 1 - Math.pow(0.5, dt / 0.05); m.dx = (m.dx || 0) + (ox - (m.dx || 0)) * e; m.dz = (m.dz || 0) + (oz - (m.dz || 0)) * e; dx += m.dx * dt; dz += m.dz * dt; }
    m.x += dx; m.z += dz; m.yaw += dy; const pv = Math.pow(0.5, dt / 0.03); m.vx = m.vx * pv + dx / dt * (1 - pv); m.vz = m.vz * pv + dz / dt * (1 - pv);
    // turned towards the stick round the foot he stands on
    let turned = 0; if (l > 0.12 && !m.still) { const e = Math.floor(f1) * NF + NP + 2 * 4, x = F[e], z = F[e + 1], c1 = Math.cos(m.yaw), s1 = Math.sin(m.yaw), ax = x * c1 + z * s1, az = -x * s1 + z * c1; if (Math.hypot(ax, az) > 0.5) { const w = wish(m, st)[2]; if (Math.hypot(w[0], w[1]) > 0.4) { const er = wrap(Math.atan2(w[0], w[1]) - Math.atan2(ax, az)); if (Math.abs(er) < 1.3) { turned = clamp(er / 0.25, -S.turn, S.turn) * dt; const o = m.foot[0].down ? m.foot[0] : m.foot[1].down ? m.foot[1] : m, c2 = Math.cos(turned), s2 = Math.sin(turned), qx = m.x - o.x, qz = m.z - o.z; m.x = o.x + qx * c2 + qz * s2; m.z = o.z - qx * s2 + qz * c2; m.yaw += turned; const vx = m.vx; m.vx = vx * c2 + m.vz * s2; m.vz = -vx * s2 + m.vz * c2; } } } }
    m.info.turn = turned / dt;
    // the difference between the two recordings fades
    let left = 0; if (m.mix) mixOff(m, f1, dt); else for (let k = 0; k < NV; k++) { const [x, v] = spring(m.off[k], m.ov[k], k === 0 || k >= 1 + 11 * 3 && ((k - 1) / 3 - 8) % 7 >= 3 ? S.halfLeg : S.halfTop, dt); m.off[k] = x; m.ov[k] = v; } 
    if (m.kind !== 'A2' && !m.mix) armOff(m, f1, dt); for (let d = 0; d < ND; d++) left += Math.hypot(m.off[1 + d * 3], m.off[2 + d * 3], m.off[3 + d * 3]); m.info.blend = left / ND;
    return m.J = draw(m, f1, dt);
  }
  /* DRAWN: the recorded picture plus what has not faded yet, bones at their own length, feet on the floor */
  // for the numbers only: the recording's own picture at this moment, put where he stands, nothing of ours in it
  function pure(m) { const k = Object.assign({}, m, { off: new Float32Array(NV), info: {}, dropped: 0, foot: m.foot.map((o, s) => { const w = mapToe(m, m.c.f0 + Math.floor(m.i), s); return Object.assign({}, o, { x: w[0], y: w[1], z: w[2], ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, down: false, own: false, free: 1, pole: null }); }) }); return draw(k, m.c.f0 + m.i, 1e-6); }
  const X = new Float32Array(NV), v3 = (x, y, z) => ({ x, y, z });
  function draw(m, f, dt) {
    for (let k = 0; k < NV; k++) X[k] = cubic(V, NV, m.c, f, k) + m.off[k]; const cs = Math.cos(m.yaw), sn = Math.sin(m.yaw);
    const dir = (n, L) => { const q = at[n], d = (q - 1) / 3, x = X[q], y = X[q + 1], z = X[q + 2], l = (L || LEN[d]) / (Math.hypot(x, y, z) || 1e-6); return v3((x * cs + z * sn) * l, y * l, (-x * sn + z * cs) * l); }, add = (a, b, k = 1) => v3(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
    const J = { feet: {}, falls: [] }, fr = Math.floor(f), dn = DOWN[fr]; let py = X[0] - (m.lowBy || 0);
    // feet first: held where they stand, or on the way back to where the recording has them
    const feet = [0, 1].map(s => { const o = m.foot[s], n = s ? 'R' : 'L', w = [0, 1, 2].map(k => cubic(TOE, 6, m.c, f, s * 3 + k)), rx = m.x + w[0] * cs + w[2] * sn, rz = m.z - w[0] * sn + w[2] * cs, ry = w[1], rec = dn >> s & 1, px = o.x, pz = o.z, pyy = o.y;
      o.free = Math.max(0, o.free - dt); const far = Math.hypot(o.x - rx, o.z - rz), hipd = Math.hypot(o.x - m.x, o.z - m.z);
      const leave = () => { const e = fr * NF + 6 + s * 3; o.down = false; o.ox = o.x - rx; o.oz = o.z - rz; o.oy = o.y - ry; o.vx = clamp(-(F[e] * cs + F[e + 2] * sn), -7, 7); o.vz = clamp(-(-F[e] * sn + F[e + 2] * cs), -7, 7); o.vy = clamp(-F[e + 1], -4, 4); };   // it stood still: it starts from that
      if (o.keep) keepFoot(m, o, s, dt, rec, far); if (o.down && o.keep) { /* he stands on it */ } else if (o.down && !rec) { leave(); o.own = false; }
      else if (o.down && (far > S.footLeave)) { leave(); o.own = true; o.free = 0.1; m.info.own = true; }
      if (o.down) { o.up = 0; o.oy *= Math.pow(0.5, dt / 0.03); o.y = ry + o.oy; o.ox = o.x - rx; o.oz = o.z - rz; }
      else { [o.ox, o.vx] = spring(o.ox, o.vx, 0.05, dt); [o.oz, o.vz] = spring(o.oz, o.vz, 0.05, dt); [o.oy, o.vy] = spring(o.oy, o.vy, 0.05, dt); const g = Math.hypot(o.ox, o.oz); o.x = rx + o.ox; o.z = rz + o.oz; { const w = o.own || rec ? Math.min(0.09, 0.35 * g) : 0; o.up = (o.up || 0) + clamp(w - (o.up || 0), -1.2 * dt, 1.2 * dt); } o.y = Math.max(ry + o.oy, 0.0285) + o.up; o.wx = (o.x - px) / dt; o.wz = (o.z - pz) / dt; o.wy = (o.y - pyy) / dt;
        if (rec && g < 0.05 && o.up < 0.02 && !o.free) { o.down = true; o.own = false; o.oy = o.y - ry; J.falls.push({ s: s ? -1 : 1, x: o.x, z: o.z, yaw: 0 }); } }
      m.info['far' + n] = Math.hypot(o.x - rx, o.z - rz); return o; });
    const hipHalf = LEN[(at.hipW - 1) / 3] / 2, hd = dir('hipW', hipHalf), D = LEN, len = n => D[(at[n] - 1) / 3];
    const foot = [0, 1].map(s => { const n = s ? 'R' : 'L', o = feet[s], toe = v3(o.x, o.y, o.z), ank = add(toe, dir('ankle' + n)), heel = add(toe, dir('heel' + n)); const low = Math.min(heel.y, toe.y) - 0.02; if (low < 0) { const up = -low; if (heel.y < toe.y) { heel.y += up; ank.y += up * 0.75; } else for (const p of [toe, ank, heel]) p.y += up; } return { toe, ank, heel }; });
    heelUp(m, foot, hd, py);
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
    // set22.js : pasted into man2.js by hooks.js; it sees everything in there (F, V, ROOT, TOE, DOWN, search, change, draw ...).
  //   make({ kind: 'A2' | 'found' | 'ordered' })   A2: Trial A2's man, only the slide (crab walk) kept short.   found: the plants lie in his pool; thrown back at a run the search leans toward one and he is held from the reaching leg to the halt.   ordered: thrown back at a run, a rule starts the 180.
  //   both: the stick is heard so that a stick on its way over is neither a stick let go nor a half-way stick; the way out is the plain mix of 0.25 s, the foot he stands on held until the next one lands, arms turned over and not drawn through themselves.
  const SET = { min: 2.8, back: 2.4, reach: 0.12, lean: 0.8, soon: 0.55, gaveUp: 0.7, crab: 0.25, crabOut: 0.35, spin: 2, goOn: 0, snap: 0.75, catchUp: 0.1, wait: 24, waitCost: 10, mix: 0.25, early: 0.15, keepMost: 0.45, rise: 0.95, wayIn: 'wait', far: 16, order: /^M1_C17x$/, stepMix: 0.18, yaw: 0.3, slerp: false, footV: 12 };
  Object.assign(SET, O.SET || {});
  const headOf = (x, z) => Math.atan2(x, z), world = (x, z, y) => { const c = Math.cos(y), s = Math.sin(y); return [x * c + z * s, -x * s + z * c]; }, feat = g => F.subarray(g * NF, g * NF + NF), say = (m, e, x) => (m.says = m.says || []).push(Object.assign({ t: m.t, e }, x));

  /* THE SLIDE: 102_23 to 28, where he goes sideways to the way he faces, or stands in that crouch between two such steps */
  const SLIDE = new Uint8Array(N); for (const c of clips) if (/^102_2[3-8]$/.test(c.id)) { for (let i = 0; i < c.n; i++) { const e = (c.f0 + i) * NF, x = F[e + 12], z = F[e + 13], v = Math.hypot(x, z); if (v > 0.5 ? Math.abs(x) > 0.5 * v : true) SLIDE[c.f0 + i] = 1; } }
  const slideAt = m => SLIDE[m.c.f0 + Math.floor(m.i)] === 1;

  /* THE PLANTS that lie in the pool: a foot comes down 25 cm or more ahead of him, he is brought to a halt on it and goes back */
  const PLANTS = [], NEXT = new Int16Array(N).fill(-1);
  { for (let ci = 0; ci < clips.length; ci++) { const c = clips[ci], vel = i => { const a = c.f0 + clamp(i - 3, 0, c.n - 1), b = c.f0 + clamp(i + 3, 0, c.n - 1), h = (b - a) / FPS; return [(ROOT[b * 3] - ROOT[a * 3]) / h, (ROOT[b * 3 + 1] - ROOT[a * 3 + 1]) / h]; }, toe = (i, s) => { const f = c.f0 + i, w = world(TOE[f * 6 + s * 3], TOE[f * 6 + s * 3 + 2], ROOT[f * 3 + 2]); return w; };
      for (const s of [0, 1]) for (let i = 12; i < c.n - 20; i++) { const f = c.f0 + i; if (!(DOWN[f] >> s & 1) || DOWN[f - 1] >> s & 1) continue; const v0 = vel(i - 10), sp = Math.hypot(...v0); if (sp < 1.2) continue; const d = [v0[0] / sp, v0[1] / sp], al = j => { const v = vel(j); return v[0] * d[0] + v[1] * d[1]; }, t = toe(i, s), ahead = t[0] * d[0] + t[1] * d[1]; if (ahead < 0.25 || al(i) < 0.5) continue;
        let h = i; while (h < c.n && DOWN[c.f0 + h] >> s & 1 && al(h) > 0.1) h++; if (h >= c.n || !(DOWN[c.f0 + h] >> s & 1)) continue; let back = false; for (let j = h; j < Math.min(c.n, h + 42); j++) if (al(j) < -1) back = true; if (!back) continue;
        let e = h; while (e < c.n && DOWN[c.f0 + e] >> s & 1) e++; const on = j => { const q = toe(j, s); return q[0] * d[0] + q[1] * d[1]; }; let a = i - 4; while (a > 1 && i - a < 40 && (on(a - 1) <= on(a) || on(a) > 0.12)) a--; if (i - a < 6 || i - a > 32 || SLIDE[c.f0 + i]) continue; let q = i; while (q > 1 && DOWN[c.f0 + q] >> (1 - s) & 1) q--; let vin = 0; for (let j = Math.max(0, i - 60); j < i; j++) vin = Math.max(vin, Math.hypot(...vel(j)));
        let low = 9; for (let j = i; j < e; j++) low = Math.min(low, V[(c.f0 + j) * NV]);
        PLANTS.push({ ci, id: c.id, mir: c.mir, s, from: a, sup: q + 1, land: i, halt: h, lift: e, way: headOf(...d), ahead, vin, vland: al(i), low }); for (let j = Math.max(0, i - Math.round(SET.soon * FPS)); j <= h; j++) { const w = NEXT[c.f0 + j]; if (w < 0 || PLANTS[w].halt < j || PLANTS[w].ahead < ahead) NEXT[c.f0 + j] = PLANTS.length - 1; } } } }
  const onPlant = m => { const p = NEXT[m.c.f0 + Math.floor(m.i)]; return p < 0 ? null : PLANTS[p]; };

  /* what the search is told: null = not to be had, otherwise what it costs or saves */
  const SPIN = clips.map(c => c.id === '102_12' ? 1 : 0);   // the back spin out of the slide: liked a little from there
  const NEW = clips.map(c => /x$/.test(c.id)), OLD17 = clips.map(c => c.id === 'M1_C17');
  function like(m, g) {
    const c = CLIP[g]; if (m.kind === 'A2' || !m.kind ? NEW[c] : OLD17[c]) return null; if (m.noSlide && SLIDE[g]) return null; let k = SPIN[c] && m.crabT > 0 && slideAt(m) ? -SET.spin : 0; 
    if (m.want) { const p = NEXT[g]; if (p >= 0) { const q = PLANTS[p], left = q.land - (g - clips[c].f0); if (left >= m.want.min) { let d = q.way - ROOT[g * 3 + 2]; d = Math.abs(wrap(d - m.want.d)); if (d < 0.7) return k - SET.lean + 2 * d * d + 4 * Math.max(0, g < clips[c].f0 + q.from ? (clips[c].f0 + q.from - g) / FPS : 0); } } } return k; }
  const likeSame = (m, g) => { const x = like(m, g); return x === null ? 50 : x + (m.goOn ? SET.goOn : 0); };

  /* THE STICK. A stick on its way through the middle is not heard until it is clear where it goes: past the middle (thrown back), off the line (aside), or resting (let go) */
  function hear(m, x, z, dt) {
    const h = m.h || (m.h = { x, z, lx: x, lz: z, t: 0 }), v = Math.hypot(x - h.lx, z - h.lz) / dt; h.lx = x; h.lz = z; const l = Math.hypot(h.x, h.z);
    if (h.go) { const a = x * h.go.x + z * h.go.z; h.go.t += dt; if (a > 0.6) { h.go = null; h.x = x; h.z = z; return { x, z }; } if (a < h.go.a - 0.02 || h.go.t > 0.08) { h.go = null; h.x = x; h.z = z; h.t = h.rest = 0; return { x, z }; } h.go.a = a; return { x: h.go.x, z: h.go.z }; }   // on its way back: taken as fully over, unless it turns round again
    if (l < 0.7) { h.x = x; h.z = z; h.t = 0; h.rest = 0; return { x, z }; }
    const ux = h.x / l, uz = h.z / l, al = x * ux + z * uz, sd = Math.abs(x * uz - z * ux); if (al > 0.85 * l && sd < 0.3) { h.t = h.rest = 0; if (v < 1) { h.x = x; h.z = z; } return { x, z }; }
    if (!h.t) m.leftAt = m.t; h.t += dt; if (Math.hypot(x, z) < 0.3 && v < 4) h.rest = (h.rest || 0) + dt; if (al < -0.3 || (al < -0.1 && v > 12 && sd < 0.25) || sd > 0.35 || h.rest > 0.015 || h.t > 0.12) { h.x = x; h.z = z; h.t = h.rest = 0; const g = Math.hypot(x, z); if (al < -0.1 && v > 4) { h.go = { x: x / g, z: z / g, a: g, t: 0 }; return { x: h.go.x, z: h.go.z }; } return { x, z }; }
    return { x: h.x, z: h.z }; }

  /* THE WAY OUT: old and new are mixed for 0.25 s. Arms are turned from the one to the other about an axis that never flips */
  const ARM = []; for (const s of [0, 1]) for (let k = 0; k < 3; k++) ARM.push(8 + s * 7 + k);
  function mixFrom(m, old, i, off, T, rate) { m.mix = { t: 0, c: old, i, T: T || SET.mix, rate: rate || 1, off, ax: [] }; }
  // at every other change of piece the arms' leftover is kept as a turn about an axis, which only gets smaller, so a hand never flips over on the way
  const turnTo = (a, b) => { const la = Math.hypot(...a) || 1e-6, lb = Math.hypot(...b) || 1e-6, n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]].map(x => x / la / lb), s = Math.hypot(...n), an = Math.atan2(s, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la / lb); if (s < 1e-5) return an < 1 ? [0, 0, 0] : [0, an, 0]; return n.map(x => x / s * an); };
  const turnBy = (a, r) => { const t = Math.hypot(...r); if (t < 1e-7) return a.slice(); const n = r.map(x => x / t), c = Math.cos(t), s = Math.sin(t), d = (n[0] * a[0] + n[1] * a[1] + n[2] * a[2]) * (1 - c); return [a[0] * c + (n[1] * a[2] - n[2] * a[1]) * s + n[0] * d, a[1] * c + (n[2] * a[0] - n[0] * a[2]) * s + n[1] * d, a[2] * c + (n[0] * a[1] - n[1] * a[0]) * s + n[2] * d]; };
  function armChange(m, g, f, a0) { const b = Math.min(g + 1, m.c.f0 + m.c.n - 1), h = Math.max(1e-6, f - a0) / FPS; m.arm = ARM.map((bn, j) => { const q = 1 + bn * 3, V3 = (F0) => [0, 1, 2].map(k => lerpAt(V, NV, F0, q + k)), now = [0, 1, 2].map(k => V[g * NV + q + k] + m.off[q + k]), L = LEN[bn], pr = m.drew ? m.drew[j] : now, w = turnTo(pr, now).map(x => x * 120), w1 = turnTo(V3(g), V3(b)).map(x => x * FPS); return { r: turnTo(V3(g), now), v: w.map((x, k) => clamp(x - w1[k], -9, 9)) }; }); }
  function armOff(m, f1, dt) { if (!m.arm) m.arm = ARM.map(() => ({ r: [0, 0, 0], v: [0, 0, 0] })); m.drew = ARM.map((bn, j) => { const q = 1 + bn * 3, o = m.arm[j]; for (let k = 0; k < 3; k++) { const [x, v] = spring(o.r[k], o.v[k], S.halfTop, dt); o.r[k] = x; o.v[k] = v; } const a = [0, 1, 2].map(k => lerpAt(V, NV, f1, q + k)), r = turnBy(a, o.r); for (let k = 0; k < 3; k++) { m.off[q + k] = r[k] - a[k]; m.ov[q + k] = 0; } return r; }); }
  function mixOff(m, f1, dt) {
    const d = m.mix; d.t += dt; const u = Math.min(1, d.t / d.T), w = d.soft ? u * u * (3 - 2 * u) : u, g = d.c.f0 + Math.min(d.c.n - 1.001, d.i + d.t * FPS * d.rate), z = Math.pow(0.5, d.t / 0.05);
    for (let k = 0; k < NV; k++) { m.off[k] = (1 - w) * (lerpAt(V, NV, g, k) + d.off[k] * z - lerpAt(V, NV, f1, k)); m.ov[k] = 0; }
    if (!SET.slerp) armOff(m, f1, dt); else ARM.forEach((b, j) => { const q = 1 + b * 3, A = [0, 1, 2].map(k => lerpAt(V, NV, f1, q + k)), B = [0, 1, 2].map(k => lerpAt(V, NV, g, q + k) + d.off[q + k] * z), la = Math.hypot(...A) || 1e-6, lb = Math.hypot(...B) || 1e-6, a = A.map(x => x / la), b1 = B.map(x => x / lb); let n = [a[1] * b1[2] - a[2] * b1[1], a[2] * b1[0] - a[0] * b1[2], a[0] * b1[1] - a[1] * b1[0]], sn = Math.hypot(...n), ang = Math.atan2(sn, a[0] * b1[0] + a[1] * b1[1] + a[2] * b1[2]); const p = d.ax[j];
      if (sn < 0.05) n = p ? p : [a[1], -a[0], 0]; { const l = Math.hypot(...n) || 1e-6; n = n.map(x => x / l); } if (p && n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < 0) { n = n.map(x => -x); ang = 2 * Math.PI - ang; } d.ax[j] = n;
      const t = (1 - w) * ang, c = Math.cos(t), s = Math.sin(t), dn = (n[0] * a[0] + n[1] * a[1] + n[2] * a[2]) * (1 - c), r = [a[0] * c + (n[1] * a[2] - n[2] * a[1]) * s + n[0] * dn, a[1] * c + (n[2] * a[0] - n[0] * a[2]) * s + n[1] * dn, a[2] * c + (n[0] * a[1] - n[1] * a[0]) * s + n[2] * dn]; for (let k = 0; k < 3; k++) m.off[q + k] = r[k] * la - A[k]; if (m.drew) m.drew[j] = r.map(x => x * la); });
    if (u >= 1) { m.mix = null; if (SET.slerp) m.arm = null; if (SET.slerp) for (const b of ARM) for (let k = 0; k < 3; k++) m.off[1 + b * 3 + k] = 0; } }
  // the foot he stands on stays where it is until the other one has landed, or the leg with its heel up is out of length
  function keepFoot(m, o, s, dt, rec, far) { o.keep += dt; const p = m.foot[1 - s]; if (!p.down) o.other = true; const hip = Math.hypot(o.x - m.x, o.z - m.z); if ((o.other && p.down) || o.keep > SET.keepMost || hip > SET.rise) { say(m, 'foot off', { after: o.keep, why: o.other && p.down ? 'landed' : hip > SET.rise ? 'length' : 'time' }); o.keep = 0; o.other = false; } }
  const keep = (m, s) => { const o = m.foot[s]; if (o.down) { o.keep = 1e-6; o.other = !m.foot[1 - s].down; } };
  // the heel of a foot that is held comes up before the leg is out of length
  function heelUp(m, foot, hd, py) { for (const s of [0, 1]) { const o = m.foot[s]; if (!o.keep && !(o.heel > 0.001)) continue; const g = s ? -1 : 1, hx = m.x + hd.x * g, hz = m.z + hd.z * g, hy = py + hd.y * g, ft = foot[s], L = (LEN[(at['knee' + (s ? 'R' : 'L')] - 1) / 3] + SHIN) * 0.985, d = a => Math.hypot(a.x - hx, a.y - hy, a.z - hz), nx = hx - ft.toe.x, nz = hz - ft.toe.z, l = Math.hypot(nx, nz) || 1e-6, turn = (p, t) => { const x = p.x - ft.toe.x, y = p.y - ft.toe.y, z = p.z - ft.toe.z, ex = ft.toe.x - ft.heel.x, ez = ft.toe.z - ft.heel.z, e = Math.hypot(ex, ez) || 1e-6, f = (x * ex + z * ez) / e, c = Math.cos(t), si = Math.sin(t), f2 = f * c + y * si, y2 = y * c - f * si; return v3(p.x + (f2 - f) * ex / e, ft.toe.y + y2, p.z + (f2 - f) * ez / e); }; let t = 0; if (o.keep) while (t < 0.9 && d(turn(ft.ank, t)) > L) t += 0.02; o.heel = (o.heel || 0) + clamp(t - (o.heel || 0), -0.08, 0.08); if (o.heel > 0.001) { const a = turn(ft.ank, o.heel), b = turn(ft.heel, o.heel); ft.ank = a; ft.heel = b; } } }

  /* ORDERED: when, and over which foot */
  const POSE = (a, b) => { let c = 0, d; for (let k = 0; k < 6; k++) { d = a[k] - b[k]; c += S.wFoot * d * d; } for (let k = 6; k < 12; k++) { d = a[k] - b[k]; c += S.wFootV * 0.25 * d * d; } d = a[14] - b[14]; c += S.wHip * d * d; for (let k = 16; k < 18; k++) { d = a[k] - b[k]; c += S.wLean * d * d; } for (let k = 18; k < 24; k++) { d = a[k] - b[k]; c += S.wHand * d * d; } return c; };
  const sets = () => { const R = String(SET.order); if (sets.of !== R) { sets.of = R; const r = typeof SET.order === 'string' ? new RegExp(SET.order) : SET.order; sets.is = PLANTS.filter(p => r.test(p.id) && !PLANTS.some(q => q.ci === p.ci && q.ahead > p.ahead)); } return sets.is; };
  function bestIn(m) { let b = null; const f = m.c.f0 + Math.floor(m.i), most = Math.min(SET.wait, m.c.n - 2 - Math.floor(m.i)); for (let k = 0; k <= Math.max(0, most); k++) for (const p of sets()) for (let j = -SET.far; j <= 4; j++) { const c = POSE(feat(Math.min(f + k, m.c.f0 + m.c.n - 1)), feat(clips[p.ci].f0 + p.from + j)) + SET.waitCost * k / 60 + SET.waitCost * Math.max(0, -j) / 60; if (!b || c < b.c) b = { c, k, p, j }; } return b; }
  // the mixed last step: at once. The foot that is down, or lands next, becomes the one he stands on while the other is kicked out; the jog's last step is mixed with the 180's own recorded one
  function stepIn(m) { const f = m.c.f0 + Math.floor(m.i), left = m.c.n - 2 - Math.floor(m.i); let b = null; for (const p of sets()) { const u = 1 - p.s, g0 = clips[p.ci].f0; 
      if (m.foot[u].down) { for (let i = p.sup; i <= p.from + 4; i++) { const c = POSE(feat(f), feat(g0 + i)) + 4 * Math.max(0, p.from - i) / 60; if (!b || c < b.c) b = { c, p, i, T: SET.stepMix, rate: 1 }; } }
      else { let k = 1; while (k < Math.min(left, 24) && !(DOWN[f + k] >> u & 1)) k++; if (k >= Math.min(left, 24)) continue; const n = Math.max(4, Math.round(k / 1.15)), i = p.sup - n; if (i < 0) continue; const c = POSE(feat(f + k), feat(g0 + p.sup)) * 0.6 + POSE(feat(f), feat(g0 + i)) * 0.4 + 8 * n / 60; if (!b || c < b.c) b = { c, p, i, T: Math.max(SET.stepMix, n / 60), rate: k / n }; } } return b; }
  function enter(m, p, i, mix) { const off = Float32Array.from(m.off), g = clips[p.ci].f0 + i, h = headOf(m.vx, m.vz), y = h - (p.way - ROOT[g * 3 + 2]), old = m.c, oi = m.i; m.yawLeft = wrap(y - m.yaw); m.yawT = 0; change(m, g); if (mix) { mixFrom(m, old, oi, off, mix.T, mix.rate); m.mix.soft = true; } hold(m, p); say(m, 'in', { foot: p.s ? 'R' : 'L', id: p.id, fit: m.info.fit, way: mix ? 'mixed' : 'waited' }); }

  function hold(m, p) { m.mode = 'set'; m.p = p; m.lock = m.still = true; m.want = null; m.noPlant = false; }
  const loose = m => { m.mode = 'run'; m.lock = m.still = false; m.p = null; m.yawLeft = 0; m.searched = 0; };
  const share = m => m.mode === 'set' ? (m.i - m.p.from) / (m.p.lift - m.p.from) : null;
  function swing(m, t) { const o = m.foot[0].down ? m.foot[0] : m.foot[1].down ? m.foot[1] : m, c = Math.cos(t), s = Math.sin(t), x = m.x - o.x, z = m.z - o.z; m.x = o.x + x * c + z * s; m.z = o.z - x * s + z * c; m.yaw += t; }
  // let out at the halt: the search picks, the old and the new are mixed, the foot he stands on is held
  function out(m, st) { const off = Float32Array.from(m.off), old = m.c, i = m.i, s = m.p.s; say(m, 'out', { pct: share(m), kind: Math.hypot(st.x, st.z) > 0.1 ? 'go' : 'stop' }); m.mix = null; m.noPlant = true; search(m, st); m.noPlant = false; loose(m); if (m.c !== old || Math.abs(m.i - i) > 1.5) { keep(m, s); mixFrom(m, old, i, off); } m.since = 0; say(m, 'next', { clip: m.c.id, at: m.c.from + m.i / FPS, fit: m.info.fit }); }

  // through a slide only as a short bridge: 0.25 s in all, and he has to have been out of it for 0.35 s before it may be used again. A stick at rest leaves him where he is
  function crab(m, st, dt) { const at_ = slideAt(m), idle = Math.hypot(st.x, st.z) < 0.12; m.idle = idle ? (m.idle || 0) + dt : 0; if (at_) { m.crabOut = 0; if (m.idle < 0.3) m.crabT = (m.crabT || 0) + dt; } else { m.crabOut = (m.crabOut || 0) + dt; if (m.crabOut > SET.crabOut) m.crabT = 0; }
    m.noSlide = m.crabT > SET.crab - 0.02 && m.idle < 0.3; if (m.noSlide && at_ && !m.lock) { m.must = true; say(m, 'slide ended'); } }

  // a pad's stick is only known to be thrown back 0.06 s after it left: up to the foot's landing he lives a little faster until that is made up
  function stepQ(m, st, dt) { const most = Math.min(SET.catchUp, Math.sqrt(6 * Math.max(0, m.late || 0))); m.quick = Math.min(most, (m.quick || 0) + 3 * dt); const x = Math.min(m.quick * dt, m.late || 0); m.late = Math.max(0, (m.late || 0) - x); const J = stepA(m, st, dt + x); m.t -= x; if (m.pend) m.pend.left -= x; return J; }

  const makeB = (o = {}) => { const m = make(o); m.kind = o.kind || 'A2'; m.mode = 'run'; return m; };
  function step(m, stick, dt) {
    const x0 = stick.x || 0, z0 = stick.z || 0; if (!SET.noCrab) crab(m, { x: x0, z: z0 }, dt); if (m.kind === 'A2') return stepA(m, { x: x0, z: z0 }, dt);
    const st = SET.rawStick ? { x: x0, z: z0 } : hear(m, x0, z0, dt), mag = Math.hypot(st.x, st.z), go = mag > 0.35, th = go ? headOf(st.x, st.z) : 0, v = Math.hypot(m.vx, m.vz), h = headOf(m.vx, m.vz);
    if (m.mode === 'run') {
      const back = go && mag > 0.6 && v > SET.min && Math.abs(wrap(th - h)) > SET.back && m.since >= 0;
      if (m.pend && (!go || Math.abs(wrap(th - m.pend.h)) < 1.2)) { m.pend = null; m.lock = m.still = false; m.must = true; }
      if (m.want && (!go || Math.abs(wrap(th - m.want.h)) < SET.back - 0.4 || m.t - m.want.t > SET.gaveUp)) m.want = null;
      if (m.kind === 'ordered') { if (!m.pend && back && !m.mix) { say(m, 'ask'); m.late = Math.max(0, m.t - (m.leftAt === undefined ? m.t : m.leftAt)); if (SET.wayIn === 'mixed') { const b = stepIn(m); if (b) enter(m, b.p, b.i, b); } if (m.mode === 'run') { const b = bestIn(m); m.pend = { h, left: b.k / 60, b, x: Math.sin(h), z: Math.cos(h) }; m.lock = m.still = true; m.quick = 0; } }
        if (m.pend) { if (m.pend.left <= 1e-6 && !(m.h && m.h.go && Math.hypot(x0, z0) < 0.45)) { /* a stick let go can spring a little past the middle: no 180 before it is well over */ const b = m.pend.b; m.pend = null; enter(m, b.p, b.p.from + b.j); } else { m.pend.left -= dt; return stepQ(m, { x: m.pend.x, z: m.pend.z }, dt); } } }
      else if (SET.lean > 0) { if (!m.want && back && !m.wasBack) { say(m, 'ask'); m.want = { h, t: m.t, d: 0, min: 5 }; m.must = true; } m.wasBack = back; if (m.want) m.want.d = wrap(m.want.h - m.yaw);
        const p = onPlant(m); if (m.want && p && Math.abs(wrap(p.way - ROOT[(m.c.f0 + Math.floor(m.i)) * 3 + 2] + m.yaw - m.want.h)) < 0.8 && m.i >= p.land - SET.reach * FPS && m.i < p.halt) { m.way0 = m.want.h; hold(m, p); say(m, 'in', { foot: p.s ? 'R' : 'L', id: p.id, fit: m.info.fit, way: 'found' }); } } }
    if (m.goOn) m.goOn = Math.max(0, m.goOn - dt);   // back up from the halt: he need not wait out the recording's own pause
    if (m.mode === 'set') { if (m.kind === 'ordered' && m.way0 === undefined) m.way0 = h; const p = m.p, back = go && Math.abs(wrap(th - m.way0)) > SET.back - 0.2;
      if (m.kind === 'ordered' && !back && m.i < p.land - SET.reach * FPS) { say(m, 'early', { pct: share(m) }); m.noPlant = true; search(m, st); m.noPlant = false; m.mix = null; loose(m); m.since = 0; }
      else if (m.i >= p.halt) { if (!back) out(m, go ? st : { x: 0, z: 0 }); else if (m.kind === 'found') { say(m, 'free'); loose(m); m.must = true; m.goOn = 0.3; } else { m.still = false; if (m.i >= Math.min(clips[p.ci].n - 14, p.lift + 16)) { say(m, 'join'); loose(m); } } } }
    else m.way0 = undefined;
    if (SET.lower && m.kind === 'ordered') { const p = m.p, w = m.mode === 'set' ? (m.i < p.halt ? clamp((m.i - p.from) / (p.land - p.from), 0, 1) : clamp(1 - (m.i - p.halt) / (p.lift - p.halt + 12), 0, 1)) : 0; m.lowBy = (m.lowBy || 0) + clamp(SET.lower * w * w * (3 - 2 * w) - (m.lowBy || 0), -0.6 * dt, 0.8 * dt); }
    if (m.yawLeft) { const E = u => u * u * (3 - 2 * u), a = m.yawT || 0, b = m.yawT = Math.min(1, a + dt / SET.yaw); swing(m, m.yawLeft * (E(b) - E(a))); if (b >= 1) m.yawLeft = m.yawT = 0; }
    // the found man's search is asked for the straight way back until he has halted; then it hears the stick itself
    if (go && !m.want && m.mode === 'run' && Math.abs(wrap(th - h)) < 1) m.held = th; const w = m.kind === 'found' && go && (m.want || m.mode === 'set') ? m.held : null; if (w !== null && w !== undefined && Math.abs(wrap(th - w)) > Math.PI - SET.snap) return stepA(m, { x: -Math.sin(w) * mag, z: -Math.cos(w) * mag }, dt);
    return m.mode === 'set' && m.kind === 'ordered' && m.i < m.p.land ? stepQ(m, st, dt) : stepA(m, st, dt); }

  return { make: makeB, step, pure, SET, PLANTS, slideAt, share, headOf, S, clips, N, bytes, keys: K, seconds: N1 / FPS, loadMs: Date.now() - T0, V, ROOT, F, NF, NV, DOWN, CLIP };
};
