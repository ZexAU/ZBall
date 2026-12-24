// made by make-man29.js: change it there
// man.js: a man steered by a stick out of the pool of recordings (pool.js). Works in the page and in node.
//   const m = Man.make(); Man.step(m, { x, z, low }, dt) -> J, his joints in the world. low: L2 is held.   m.info: what this picture is made of (for the numbers)
// Many times a second the pool is searched for the moment that fits best how his body and feet move now, and where the stick wants him next.
// What each part of a recording is (casual, hard, defence, stand ...) stands in clips.js. It leans the search and shuts nothing out: a part that does not fit what he is doing is dearer, and dearer still the longer he is in such parts.
// His body goes where the recording's body goes. What is ours: the choice, the fading out of the difference at a change, a slow turn towards the stick, and feet held to the floor.
'use strict';
const ManOf = (WAY, FL) => {
  const node = typeof module !== 'undefined', PARTS = node ? [require(process.env.GAME + '/tools/motion-oneshot/man-a/pool.js'), require(process.env.GAME + '/tools/motion-oneshot/man-a/pool-ball.js')] : [POOL_DATA, POOL_BALL], P = { keys: PARTS[0].keys, clips: PARTS[0].clips.concat(PARTS[1].clips) }, ARMS_ = node ? (() => { try { return require(process.env.GAME + '/tools/motion-oneshot/man-a/arms.js'); } catch (e) { return null; } })() : POOL_ARMS, FPS = 60, K = P.keys, NK = K.length, ix = Object.fromEntries(K.map((k, i) => [k, i * 3]));
  const S = {   // every setting in one place
    jog: 4.5, up: 9, down: 8,                 // what the stick asks for: how fast, how hard he speeds up and brakes (m/s, m/s²)
    look: [0.15, 0.3, 0.5, 0.8], wGo: 1.4, wLook: [10, 8, 5, 2.5], wFace: 1.5, wSpin: 1, wRun: 2, wOut: 0.5, farFit: 4, wFar: 0.6, wAgain: 2, wBusy: 0.5, wLow: 15, busyHip: 0.87, wLiked: 0.5, wStandFace: 0,
    wDef: 2.5, wCasual: 0.8, wHard: 0.2, wStand: 1.8, wLow2: 2.5, wLong: 5, longT: 0.15, ahead: 0.3, hardFor: 1.4, hardOut: 0.6, turnGentle: 50, easyGo: 0.4, easyAgain: 0.2, wEased: 0.8, wBend: 1.5, wStill: 1.5, easyRot: 1, wayTurn: 3.5, jogLow: 3, wFaceLow: 5,   // the tags' leaning: L2's defence without L2, casual, hard, his stand, L2 held; dearer with time in the wrong part; how long a thrown stick counts as hard; what still is a gentle turn (degrees); L2's pace
    wFoot: 11, wFootV: 0.16, wBody: 0.8, wHip: 14, wLean: 2.5, wHand: 0.5, wDown: 0.35, wShort: 1.2, wStay: 0.7, wRot: 1.0, wOwn: 1, rotMost: 0.6,
    wAir: 12,      // a piece of dribbling while he has no ball
    wRest: 2, stayV: 0.1, stayMin: 0.35, stayRate: 0.55, stayEase: 0.35,   // his easy stand: how still it must be (m/s), the shortest that will do (s), how fast he sways in it (of the recorded), how soon that sway turns round (s)
    wContact: 3,   // a part that only makes sense against somebody, while nobody is near him
    every: 0.12, hold: 0.18, halfLeg: 0.05, halfTop: 0.09, halfBody: 0.07, bodyMost: 6, turn: 2.6, footLeave: 0.25, over: 4, overMost: 0.6, knee: 8
  };
  const OWN = /^(102_|[MF]\d_|06_|bp)/;   // counted as the player's own: his recordings, ACCAD's turns, stops and side pushes (Trial A2), and the pieces with a ball
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  /* THE POOL */
  const bytesOf = d => node ? Uint8Array.from(Buffer.from(d, 'base64')) : Uint8Array.from(atob(d), c => c.charCodeAt(0)), raw = (() => { const a = PARTS.map(p => bytesOf(p.d)), o = new Uint8Array(a[0].length + a[1].length); o.set(a[0]); o.set(a[1], a[0].length); return o; })(), src = new Int16Array(raw.buffer);
  const N1 = P.clips.reduce((a, c) => a + c.n, 0), NG = 132, N = 2 * N1 + NG, clips = [];
  // what a picture is stored as, in the frame of his own hips' floor point and facing: lengths of bones are put back when he is drawn
  const DIR = [['pelvis', 'spine'], ['spine', 'mid'], ['mid', 'neck'], ['mid', 'chest'], ['shR', 'shL'], ['hipR', 'hipL'], ['neck', 'head'], ['head', 'nose']];
  for (const s of ['L', 'R']) DIR.push(['sh' + s, 'elbow' + s], ['elbow' + s, 'wrist' + s], ['wrist' + s, 'tip' + s], ['hip' + s, 'knee' + s], ['toe' + s, 'ankle' + s], ['toe' + s, 'heel' + s], ['toe' + s, 'tiptoe' + s]);
  const ND = DIR.length, NV = 1 + ND * 3, at = Object.fromEntries(DIR.map(([a, b], i) => [b === 'shL' ? 'shW' : b === 'hipL' ? 'hipW' : b, 1 + i * 3]));
  const LEN = new Float32Array(ND), V = new Float32Array(N * NV), ROOT = new Float32Array(N * 3), TOE = new Float32Array(N * 6), DOWN = new Uint8Array(N), CLIP = new Uint16Array(N);
  const smooth = (v, w) => v.map((_, i) => { let s = 0, n = 0; for (let j = -w; j <= w; j++) { const k = i + j < 0 || i + j >= v.length ? clamp(i, 0, v.length - 1) : i + j; s += v[k]; n++; } return s / n; });
  { let f0 = 0, o0 = 0; for (const c of P.clips) for (const mir of [0, 1]) {
      const p = new Float32Array(NK * 3), n = c.n, yaw = [], cd = { id: c.id, from: c.from, mir, f0, n, p102: OWN.test(c.id) }, sg = mir ? -1 : 1; clips.push(cd); let last = 0;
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
  const featAt = (c, i) => {
    const f = c.f0 + i, q = f * NF, a = c.f0 + Math.max(0, i - 2), b = c.f0 + Math.min(c.n - 1, i + 2), h = (b - a) / FPS, y = ROOT[f * 3 + 2], cs = Math.cos(y), sn = Math.sin(y), loc = (x, z) => [x * cs - z * sn, x * sn + z * cs], toeW = (g, s) => { const yy = ROOT[g * 3 + 2], c1 = Math.cos(yy), s1 = Math.sin(yy), x = TOE[g * 6 + s * 3], z = TOE[g * 6 + s * 3 + 2]; return [ROOT[g * 3] + x * c1 + z * s1, TOE[g * 6 + s * 3 + 1], ROOT[g * 3 + 1] - x * s1 + z * c1]; };
    for (let k = 0; k < 6; k++) F[q + k] = TOE[f * 6 + k];
    for (const s of [0, 1]) { const u = toeW(a, s), v = toeW(b, s), d = loc((v[0] - u[0]) / h, (v[2] - u[2]) / h); F[q + 6 + s * 3] = d[0]; F[q + 7 + s * 3] = (v[1] - u[1]) / h; F[q + 8 + s * 3] = d[1]; }
    const a5 = c.f0 + Math.max(0, i - 4), b5 = c.f0 + Math.min(c.n - 1, i + 4), h5 = (b5 - a5) / FPS, bv = loc((ROOT[b5 * 3] - ROOT[a5 * 3]) / h5, (ROOT[b5 * 3 + 1] - ROOT[a5 * 3 + 1]) / h5); F[q + 12] = bv[0]; F[q + 13] = bv[1]; SLOW[f] = Math.hypot(bv[0], bv[1]) < 0.5 ? 1 : 0;
    F[q + 14] = V[f * NV]; F[q + 15] = (V[b * NV] - V[a * NV]) / h; for (const [k, o] of [[16, 0], [17, 2]]) F[q + k] = V[f * NV + at.neck + o];
    ['L', 'R'].forEach((s, j) => { for (let k = 0; k < 3; k++) F[q + 18 + j * 3 + k] = V[f * NV + at['elbow' + s] + k] + V[f * NV + at['wrist' + s] + k]; });
    const r = [0, 0, 0]; S.look.forEach((t, j) => { rootAt(c, i + t * FPS, r); const d = loc(r[0] - ROOT[f * 3], r[1] - ROOT[f * 3 + 1]), w = r[2] - y; F[q + NP + j * 4] = d[0]; F[q + NP + j * 4 + 1] = d[1]; F[q + NP + j * 4 + 2] = Math.sin(w); F[q + NP + j * 4 + 3] = Math.cos(w); });
    LEFT[f] = (c.n - 1 - i) / FPS; OK[f] = LEFT[f] > 0.2 && i > 0 ? 1 : 0;
  };
  for (const c of clips) for (let i = 0; i < c.n; i++) featAt(c, i);
  // the tags of every moment, and of the next S.ahead seconds: a part that is about to end is a bridge, one that is about to begin is not free
  const TAG = {}, NEXT = {}; for (const k of ['casual', 'hard', 'run', 'cut', 'defence', 'walk', 'stand', 'stop', 'contact', 'dribble']) { const a = TAG[k] = new Float32Array(N), b = NEXT[k] = new Float32Array(N); clips.forEach((c, ci) => { const parts = P.clips[ci >> 1].tags; for (let i = 0; i < c.n; i++) { const t = c.from + i / FPS, p = parts.find(p => t < p[1]) || parts[parts.length - 1]; a[c.f0 + i] = p[2][k] || 0; } const w = Math.round(S.ahead * FPS); for (let i = 0; i < c.n; i++) { let s = 0, n = 0; for (let j = i; j <= i + w && j < c.n; j++) { s += a[c.f0 + j]; n++; } b[c.f0 + i] = s / n; } }); }
  const EASY = new Float32Array(N), HALT = new Float32Array(N); for (let f = 0; f < N; f++) { EASY[f] = NEXT.stand[f]; HALT[f] = Math.max(NEXT.stand[f], NEXT.stop[f] * (0.5 + 0.5 * NEXT.casual[f]), 0.6 * NEXT.walk[f]); }
  const bytes = raw.byteLength + V.byteLength + ROOT.byteLength + TOE.byteLength + F.byteLength + LEFT.byteLength + 3 * N;

  const WALK = clips.map(c => { let v = 0; for (let i = 0; i < c.n; i++) v = Math.max(v, Math.hypot(F[(c.f0 + i) * NF + 12], F[(c.f0 + i) * NF + 13])); return v < 2.6 && !c.p102 ? 1 : 0; });   // walks

  // (EASED: the easy ones of Trial B that CJ missed here, 24 Dec)
  // running on: a man who already goes the stick's way at a run is looked for among the runs, not in a lunge that happens to be as fast. And the pieces CJ called good or great come first when two fit alike
  const RUNS = /^(16_(35|36|45|46)|09_|143_01|127_0[78]|102_10)/, RUN = clips.map(c => RUNS.test(c.id) ? 1 : 0), EASED = clips.map(c => /^(09_|16_(08|35|36|41|43|48|5[124])|102_(01|02|29))/.test(c.id) ? 1 : 0), LIKED = clips.map(c => /^102_(13|14|16|17|18|19|30|32|03|04|33|28)/.test(c.id) ? 1 : 0);

  // where each piece leads: how well the best moment still to come in it joins on to a run (0 is a perfect join). So he does not start on what ends in a corner
  const OUT = new Float32Array(N); { const runs = [], W = [], join = new Float32Array(N).fill(9); for (let k = 0; k < NP; k++) W.push(k < 6 ? S.wFoot * 1.2 : k < 12 ? S.wFootV * 0.25 : k < 14 ? S.wBody : k === 14 ? S.wHip : k === 15 ? 0.2 : k < 18 ? S.wLean : S.wHand);
    for (const c of clips) if (RUNS.test(c.id)) for (let i = 1; i < c.n - 20; i += 2) runs.push((c.f0 + i) * NF);
    for (const c of clips) { for (let i = 0; i < c.n; i += 3) { const e = (c.f0 + i) * NF; let b = 9; for (const q of runs) { let v = 0; for (let k = 12; v < b && k < 15; k++) { const d = F[e + k] - F[q + k]; v += W[k] * d * d; } for (let k = 0; v < b && k < NP; k++) if (k < 12 || k > 14) { const d = F[e + k] - F[q + k]; v += W[k] * d * d; } if (v < b) b = v; } join[c.f0 + i] = b; }
      let b = 9; for (let i = c.n - 1; i >= 0; i--) { const h = Math.min(i + 12, c.n - 1); b = Math.min(b, join[c.f0 + h]); OUT[c.f0 + i] = b; } } }

  // the recording of the 180: played by a rule (step), never found by the search. Its marks, in its own pictures: the leg starts to reach, it lands, he is halted on it, it leaves the floor
  const M180 = { from: 51, land: 73, halt: 90, lift: 104 }, SET180 = clips.map(c => c.id === 'M1_C17x' ? 1 : 0);

  /* THE MAN */
  function make(o = {}) {
    const c = clips.find(c => c.id === '127_04' && !c.mir), m = Object.assign({ x: 0, z: 0, yaw: 0 }, o); Object.assign(m, { c, i: 5, t: 0, since: 9, searched: 0, vx: 0, vz: 0, bx: 0, bz: 0, off: new Float32Array(NV), ov: new Float32Array(NV), foot: [{}, {}], stick: { x: 0, z: 0, t: 9 }, info: {}, log: [] });
    m.foot.forEach((f, s) => { const w = mapToe(m, m.c.f0 + 5, s); Object.assign(f, { x: w[0], y: w[1], z: w[2], ox: 0, oz: 0, oy: 0, vx: 0, vz: 0, vy: 0, down: true, free: 0 }); }); return m;
  }
  const mapToe = (m, f, s) => { const c1 = Math.cos(m.yaw), s1 = Math.sin(m.yaw), x = TOE[f * 6 + s * 3], z = TOE[f * 6 + s * 3 + 2]; return [m.x + x * c1 + z * s1, TOE[f * 6 + s * 3 + 1], m.z - x * s1 + z * c1]; };
  const lerpAt = (A, w, i, k) => { const a = Math.floor(i), u = i - a; return A[a * w + k] * (1 - u) + A[Math.min(a + 1, N - 1) * w + k] * u; };
  // the same through four pictures: no kink at every picture of the recording
  const cubic = (A, w, c, i, k) => { const a = Math.floor(i), u = i - a; if (u < 1e-6) return A[a * w + k]; const lo = c.f0, hi = c.f0 + c.n - 1, p0 = A[Math.max(lo, a - 1) * w + k], p1 = A[a * w + k], p2 = A[Math.min(hi, a + 1) * w + k], p3 = A[Math.min(hi, a + 2) * w + k]; return p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); };
  // where the stick wants him: straight from how he goes now to the way asked, as hard as a man can
  function wish(m, st) {
    const out = [], h = 1 / 60; let vx = m.vx, vz = m.vz, x = 0, z = 0, t = 0, j = 0; const jog = m.low ? S.jogLow : m.fast ? SP.ask : S.jog, tx = st.x * jog, tz = st.z * jog, a = Math.hypot(tx, tz) > 0.1 ? S.up : S.down;
    for (const T of S.look) { while (t < T - 1e-6) { const dx = tx - vx, dz = tz - vz, d = Math.hypot(dx, dz), k = d > a * h ? a * h / d : 1; vx += dx * k; vz += dz * k; x += vx * h; z += vz * h; t += h; } out.push([x, z]); }
    return out;
  }
  const Q = new Float32Array(NF);
  function search(m, st, go) {
    const f = m.c.f0 + Math.floor(m.i), q = f * NF, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), loc = (x, z) => [x * cs - z * sn, x * sn + z * cs];
    for (let k = 0; k < NP; k++) Q[k] = F[q + k];
    // the feet and body as they are drawn, not as the recording under them has them
    m.foot.forEach((o, s) => { const d = loc(o.x - m.x, o.z - m.z); Q[s * 3] = d[0]; Q[s * 3 + 1] = o.y; Q[s * 3 + 2] = d[1]; }); { const d = loc(m.vx, m.vz); Q[12] = d[0]; Q[13] = d[1]; } Q[14] = m.py || Q[14];
    const w = wish(m, st).map(p => loc(p[0], p[1])), mag = Math.hypot(st.x, st.z), low = m.low, fw = low ? S.wFaceLow : mag > 0.1 ? S.wFace * clamp((m.stick.t - 0.25) / 0.5, 0, 1) : 0, wy = low ? wrap(m.face - m.yaw) : mag > 0.1 ? wrap(Math.atan2(st.x, st.z) - m.yaw) : 0, ws = Math.sin(wy), wc = Math.cos(wy), stand = mag < 0.1, d0 = DOWN[f], hard = m.hard || 0, easy = 1 - hard, long = S.wLong * Math.pow((m.wrong || 0) / S.longT, 2), own = low ? 0 : S.wOwn * hard * clamp(1 - (m.stick.t - 0.6) / 0.6, 0, 1), sp = Math.hypot(m.vx, m.vz), busy = low ? 0 : clamp((m.stick.busy || 0) * Math.pow(0.5, (m.t - (m.stick.last || -9)) / 0.8) - 1, 0, 1), wOut = low ? 0 : S.wOut * (1 - busy), on = !low && mag > 0.7 && sp > 3.2 && (m.vx * st.x + m.vz * st.z) / sp / mag > 0.9 ? S.wRun : 0;
    // what a part costs or saves by its tags. L2: the stance; standing: an easy stand; the stick held or turned gently: casual; thrown: hard. His defence without L2 costs from the first, and more with every moment he has been in it
    const bend = mag > 0.35 && sp > 1 ? S.wBend * easy * clamp((Math.abs(wrap(Math.atan2(st.x, st.z) - Math.atan2(m.vx, m.vz))) - 0.25) / 0.5, 0, 1) : 0;   // turning gently: a recorded turn rather than a straight jog that is turned
    const lean = low ? g => (S.wLow2 + long) * (1 - NEXT.defence[g]) : stand ? (sp > 1 ? g => (S.wDef + long) * NEXT.defence[g] + S.wStand * 0.5 * (1 - HALT[g]) : g => (S.wDef + long) * NEXT.defence[g] + S.wStand * (1 - EASY[g])) : g => (S.wDef + long) * NEXT.defence[g] + S.wCasual * easy * (1 - NEXT.casual[g]) + bend * Math.max(0, 1 - NEXT.cut[g] / 0.4) + S.wHard * hard * (1 - NEXT.hard[g]);
    const wC = m.near ? 0 : S.wContact, wA = m.ball ? 0 : S.wAir, tags = g => lean(g) + wC * NEXT.contact[g] + wA * NEXT.dribble[g];
    const wRot = S.wRot * (1 + S.easyRot * (stand || low ? 0 : easy)), pace = S.wGo * (stand || low ? 1 : 1 - S.easyGo * easy);   // casual: he need not keep the pace to the inch
    const a = S.wFoot, b = S.wFootV, stay = m.c.f0 + m.i; let best = 1e9, bf = -1, bp = 0, br = 0;
    for (let g = 0; g < N; g++) {
      if (!OK[g] || (SET180[CLIP[g]] && (CLIP[g] !== CLIP[f] || Math.abs(g - stay) > 1))) continue; const e = g * NF; let c = 0, d;
      d = F[e + 12] - Q[12]; c += S.wBody * d * d; d = F[e + 13] - Q[13]; c += S.wBody * d * d; if (c > best) continue;
      for (let k = 0; k < 6; k++) { d = F[e + k] - Q[k]; c += (d0 >> (k > 2 ? 1 : 0) & 1 ? 1.6 : 0.8) * a * d * d; } if (c > best) continue;
      for (let k = 6; k < 12; k++) { d = F[e + k] - Q[k]; c += b * d * d * 0.25; } d = F[e + 14] - Q[14]; c += S.wHip * d * d; d = F[e + 15] - Q[15]; c += 0.2 * d * d; for (let k = 16; k < 18; k++) { d = F[e + k] - Q[k]; c += S.wLean * d * d; } for (let k = 18; k < 24; k++) { d = F[e + k] - Q[k]; c += S.wHand * d * d; }
      const dd = DOWN[g] ^ d0; c += S.wDown * ((dd & 1) + (dd >> 1)); if (LEFT[g] < 0.6) c += S.wShort * (0.6 - LEFT[g]); if (stand && sp < 0.5) { if (LEFT[g] < 1.2) c += S.wStill * (1.2 - LEFT[g]); if (!low && !REST[g]) c += S.wRest; } if (!clips[CLIP[g]].p102 && !stand) c += own; c += tags(g); if (m.seen && !stand) { const u = m.t - m.seen[CLIP[g] >> 1]; if (u < 2.5) c += S.wAgain * (RUN[CLIP[g]] ? easy * S.easyAgain : 1) * (1 - busy) * (1 - u / 2.5); } if (mag > 0.7) c += wOut * OUT[g]; if (busy) { const y = F[e + 14] - S.busyHip; c += busy * ((clips[CLIP[g]].p102 ? 0 : S.wBusy) + (y > 0 ? S.wLow * y : 0)); } if (on) c += RUN[CLIP[g]] ? -own : on * (1 - easy * NEXT.run[g] * NEXT.casual[g]); else if (LIKED[CLIP[g]] && !low) c -= S.wLiked * hard; if (EASED[CLIP[g]] && !low && !stand) c -= S.wEased * easy; if (WALK[CLIP[g]] && mag > 0.7) c += own * 2 + 0.3;
      const same = g >= stay - 1 && g <= stay + 1 && CLIP[g] === CLIP[f]; if (same) c = (LEFT[g] < 0.6 && !(stand && REST[g] && sp < 0.5) ? S.wShort * (0.6 - LEFT[g]) : 0) - S.wStay + (stand && !low && sp < 0.5 && !REST[g] ? S.wRest : 0) + tags(g) + (mag > 0.7 ? wOut * OUT[g] + (busy ? busy * ((clips[CLIP[g]].p102 ? 0 : S.wBusy) + S.wLow * Math.max(0, F[e + 14] - S.busyHip)) : 0) : 0) + (on && !RUN[CLIP[g]] ? on * 0.5 * (1 - easy * NEXT.run[g] * NEXT.casual[g]) : 0); const pc = c; if (c > S.farFit) c += S.wFar * (c - S.farFit); if (c > best) continue;
      // turned a little, the recording may go the right way: the best such turn, and what it costs
      let sd = 0, cd = 0; for (let j = 0; j < NL; j++) { const x = F[e + NP + j * 4], z = F[e + NP + j * 4 + 1]; cd += S.wLook[j] * (x * w[j][0] + z * w[j][1]); sd += S.wLook[j] * (z * w[j][0] - x * w[j][1]); }
      const rot = stand ? 0 : clamp(Math.atan2(sd, cd), -S.rotMost, S.rotMost), rc = Math.cos(rot), rs = Math.sin(rot); c += wRot * rot * rot;
      for (let j = 0; j < NL; j++) { const x = F[e + NP + j * 4], z = F[e + NP + j * 4 + 1], X = x * rc + z * rs - w[j][0], Z = z * rc - x * rs - w[j][1]; c += pace * S.wLook[j] * (X * X + Z * Z); }
      // he turns the short way: facing outside of what lies between now and the stick's way costs
      if (!stand && !low) for (let j = 2; j < NL; j++) { const a = Math.atan2(F[e + NP + j * 4 + 2], F[e + NP + j * 4 + 3]) + rot, o = wy >= 0 ? Math.max(0, -a - 0.45, a - wy - 0.45) : Math.max(0, a - 0.45, wy - a - 0.45); c += S.wSpin * o * o; }
      if (fw) { const j = NL - 1, fw2 = fw * (1 - busy), sa = F[e + NP + j * 4 + 2], ca = F[e + NP + j * 4 + 3], s2 = sa * rc + ca * rs, c2 = ca * rc - sa * rs; c += fw2 * (1 - (s2 * ws + c2 * wc)) * 2; }
      if (c < best) { best = c; bf = g; bp = pc; br = rot; }
    }
    m.info.cost = best; m.info.poseCost = bp; m.rot = br; m.info.searched = true; if (bf < 0 || (bf >= stay - 1 && bf <= stay + 1 && CLIP[bf] === CLIP[f])) return false; m.info.lookCost = best - bp; change(m, bf); return true;
  }
  function change(m, g) {
    const f = m.c.f0 + m.i, a0 = Math.max(m.c.f0, f - 1), A = new Float32Array(NV), c = clips[CLIP[g]], b = Math.min(g + 1, c.f0 + c.n - 1);
    for (let k = 0; k < NV; k++) { const now = lerpAt(V, NV, f, k) + m.off[k], v = (lerpAt(V, NV, f, k) - lerpAt(V, NV, a0, k)) * FPS / Math.max(1e-6, f - a0) + m.ov[k], v1 = (V[b * NV + k] - V[g * NV + k]) * FPS; m.off[k] = now - V[g * NV + k]; m.ov[k] = clamp(v - v1, -9, 9); }
    m.from = { id: m.c.id, mir: m.c.mir, t: m.c.from + m.i / FPS }; m.c = c; m.i = g - c.f0; m.since = 0; m.changed = true;
    m.log.push({ t: m.t, from: m.from, to: { id: c.id, mir: c.mir, t: c.from + m.i / FPS }, pose: m.info.poseCost, look: m.info.lookCost });
    // his speed over the floor: what is left between the two recordings fades
    const q = g * NF, cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), x = F[q + 12], z = F[q + 13]; m.bx = m.vx - (x * cs + z * sn); m.bz = m.vz - (-x * sn + z * cs);
    m.mix = null; armChange(m, g, f, a0); const most = m.mode === 'set' ? T.footV : 6;
    m.foot.forEach((o, s) => { const w = mapToe(m, g, s); o.ox = o.x - w[0]; o.oz = o.z - w[2]; o.oy = o.y - w[1]; if (!o.down) { const e = q + 6 + s * 3, fx = F[e] * cs + F[e + 2] * sn, fz = -F[e] * sn + F[e + 2] * cs; o.vx = clamp((o.wx || 0) - fx, -most, most); o.vz = clamp((o.wz || 0) - fz, -most, most); o.vy = clamp((o.wy || 0) - F[e + 1], -4, 4); } else o.vx = o.vz = o.vy = 0; });
  }
  const spring = (x, v, half, dt) => { const y = 2 * 0.69314718 / half, j = v + x * y, e = Math.exp(-y * dt); return [e * (x + j * dt), e * (v - j * y * dt)]; };   // Holden's critically damped decay (MIT)
  // casual or hard, out of the stick alone. Thrown over, thrown back, or off from standing at full push: hard, at once, for as long as such a push lasts. Held, turned gently or pushed part of the way: casual
  function mood(m, st, dt) {
    const mag = Math.hypot(st.x, st.z), sp = Math.hypot(m.vx, m.vz); m.hardT = (m.hardT === undefined ? 9 : m.hardT) + dt;
    if (mag > 0.35) { const a = Math.atan2(st.x, st.z), d = m.way === undefined ? 0 : wrap(a - m.way); if (m.way === undefined ? mag > 0.85 : Math.abs(d) > S.turnGentle / 57.3) { if (mag > 0.6 || m.hardT < 0.2) { m.hardT = 0; m.way = a; } else m.way = a; } else m.way = m.way === undefined ? a : m.way + clamp(d, -S.wayTurn * dt, S.wayTurn * dt); }
    else if (sp < 0.8) m.way = undefined;
    m.hard = clamp(1 - (m.hardT - S.hardFor) / S.hardOut, 0, 1) * (mag > 0.35 ? clamp((mag - 0.5) / 0.35, 0, 1) : 1);
    const f = m.c.f0 + Math.floor(m.i), w = m.low ? 1 - TAG.defence[f] : TAG.defence[f]; m.wrong = w > 0.3 ? (m.wrong || 0) + dt * w : Math.max(0, (m.wrong || 0) - 0.5 * dt); m.info.hard = m.hard; m.info.defence = TAG.defence[f];
  }
  // HIS EASY STAND. Once he rests in one he stays in it: the still stretch of the recording he is in is played forth and back, slowly, and nothing is searched for until the stick (or L2) says something. Before, he began the same half second over and over
  const still = f => TAG.stand[f] >= 0.7 && DOWN[f] === 3 && Math.hypot(F[f * NF + 12], F[f * NF + 13]) < S.stayV;
  const REST = new Uint8Array(N); clips.forEach(c => { for (let a = c.f0, e = c.f0 + c.n - 3; a <= e; a++) if (still(a)) { let b = a; while (b < e && still(b + 1)) b++; if (b - a >= S.stayMin * FPS) for (let f = Math.max(c.f0, a - 24); f <= b; f++) REST[f] = 1; a = b; } });   // from here he comes to such a stretch within 0.4 s
  function stay(m, l, now) {
    if (l > 0 || now || m.low || m.lock || m.must || (m.mix && m.mode !== 'run')) { m.stay = null; return; } if (m.stay) return; const f = m.c.f0 + Math.floor(m.i); if (m.stick.due || m.mix || m.since < S.hold || Math.hypot(m.vx, m.vz) > 0.2 || !still(f)) return;
    let a = f, b = f; while (a > m.c.f0 && still(a - 1)) a--; while (b < m.c.f0 + m.c.n - 3 && still(b + 1)) b++; if (b - a < S.stayMin * FPS) return; m.stay = { a: a - m.c.f0, b: b - m.c.f0, v: 1, to: S.stayRate };
  }
  function sway(m, dt) { const o = m.stay, h = S.stayRate / S.stayEase, room = (o.to > 0 ? o.b - m.i : m.i - o.a) / FPS; if (room < o.v * o.v / 2 / h && o.v * o.to > 0) o.to = -o.to; o.v += clamp(o.to - o.v, -h * dt, h * dt); return clamp(m.i + o.v * dt * FPS, o.a, o.b); }
  function live(m, stick, dt) {   // he lives on by dt, the 180 not counted (that is in step, further down)
    let sx = stick.x || 0, sz = stick.z || 0; if (!!stick.low !== !!m.low) { m.low = !!stick.low; m.face = m.yaw; m.wrong = 0; m.stick.due = true; } const l = Math.hypot(sx, sz); if (l > 1) { sx /= l; sz /= l; } if (l < 0.12) sx = sz = 0; const st = { x: sx, z: sz };
    m.t += dt; m.since += dt; m.searched += dt; m.stick.t += dt; m.info = { rate: 1 }; (m.seen = m.seen || new Float64Array(clips.length).fill(-9))[CLIP[m.c.f0] >> 1] = m.t;   // no piece is played over and over
    m.changed = false;
    if (!m.ball && m.dip) m.dip = Math.max(0, m.dip - 1.2 * dt);
    const ref = m.stick, dv = Math.hypot(sx - ref.x, sz - ref.z); let now = false; if (dv > 0.35) { if (ref.t > 0.12) ref.t = 0; ref.x = sx; ref.z = sz; now = true; if (!ref.last || m.t - ref.last > 0.12) { ref.busy = Math.min(3, (ref.busy || 0) * Math.pow(0.5, (m.t - (ref.last || -9)) / 0.8) + 1); } ref.last = m.t; } ref.move = Math.hypot(sx - (ref.lx || 0), sz - (ref.lz || 0)) > 1e-4; if (ref.move) { let ex = sx + (sx - (ref.lx || 0)) / dt * 0.08, ez = sz + (sz - (ref.lz || 0)) / dt * 0.08; const e = Math.hypot(ex, ez); if (l > 0.2 && ex * sx + ez * sz <= 0) ex = ez = 0; else if (e > 1) { ex /= e; ez /= e; } st.x = ex; st.z = ez; } ref.lx = sx; ref.lz = sz; if (now) ref.due = true; mood(m, st, dt); if (!now && dv > 0.02) { ref.x += (sx - ref.x) * 0.1; ref.z += (sz - ref.z) * 0.1; }
    const end = m.i >= m.c.n - 1 - 0.07 * FPS, rest = l < 0.12 && Math.hypot(m.vx, m.vz) < 0.25; const settled = ref.due && !ref.move && !now; if (settled) ref.due = false;
    stay(m, l, now);
    if (!m.lock && !m.stay) if (end || m.must || (now && m.searched > 0.03) || settled || (m.searched >= S.every && m.since >= S.hold && !(rest && m.since < 1.5 && m.stick.t > 1.5 && (m.low ? NEXT.defence : NEXT.stand)[m.c.f0 + Math.floor(m.i)] > 0.7))) { m.must = false; search(m, st); m.searched = 0; }
    // on by dt in the recording: his body goes as the recorded one goes
    const f0 = m.c.f0 + m.i; m.i = m.stay ? sway(m, dt) : Math.min(m.c.n - 1.001, m.i + dt * FPS); const f1 = m.c.f0 + m.i, y0 = lerpAt(ROOT, 3, f0, 2), dy = lerpAt(ROOT, 3, f1, 2) - y0, gx = lerpAt(ROOT, 3, f1, 0) - lerpAt(ROOT, 3, f0, 0), gz = lerpAt(ROOT, 3, f1, 1) - lerpAt(ROOT, 3, f0, 1);
    let r = m.yaw - y0, rc = Math.cos(r), rs = Math.sin(r), dx = gx * rc + gz * rs, dz = gz * rc - gx * rs; { const g = Math.hypot(m.bx, m.bz), k = g < 1e-4 ? 0 : Math.max(Math.pow(0.5, dt / S.halfBody), 1 - S.bodyMost * dt / g); m.bx *= k; m.bz *= k; } dx += m.bx * dt; dz += m.bz * dt;
    // the body is drawn to where the recording has it over the foot he stands on
    { let ox = 0, oz = 0, n = 0; for (const o of m.foot) if (o.down && !o.keep) { ox += o.ox; oz += o.oz; n++; } if (n) { const g = Math.hypot(ox, oz) / n, k = Math.min(S.over * g, S.overMost) / (g || 1) / n; ox *= k; oz *= k; } const e = 1 - Math.pow(0.5, dt / 0.05); m.dx = (m.dx || 0) + (ox - (m.dx || 0)) * e; m.dz = (m.dz || 0) + (oz - (m.dz || 0)) * e; dx += m.dx * dt; dz += m.dz * dt; }
    m.x += dx; m.z += dz; m.yaw += dy; const pv = Math.pow(0.5, dt / 0.03); m.vx = m.vx * pv + dx / dt * (1 - pv); m.vz = m.vz * pv + dz / dt * (1 - pv);
    // turned towards the stick round the foot he stands on
    let turned = 0; if (l > 0.12 && !m.still) { const e = Math.floor(f1) * NF + NP + 2 * 4, x = F[e], z = F[e + 1], c1 = Math.cos(m.yaw), s1 = Math.sin(m.yaw), ax = x * c1 + z * s1, az = -x * s1 + z * c1; if (Math.hypot(ax, az) > 0.5) { const w = wish(m, st)[2]; if (Math.hypot(w[0], w[1]) > 0.4) { const er = wrap(Math.atan2(w[0], w[1]) - Math.atan2(ax, az)); if (Math.abs(er) < 1.3) { const tm = m.gen ? (m.foot[0].down || m.foot[1].down ? SP.grip / Math.max(3, Math.hypot(m.vx, m.vz)) : 0) : S.turn; turned = clamp(er / (m.gen ? 0.1 : 0.25), -tm, tm) * dt; const o = m.foot[0].down ? m.foot[0] : m.foot[1].down ? m.foot[1] : m, c2 = Math.cos(turned), s2 = Math.sin(turned), qx = m.x - o.x, qz = m.z - o.z; m.x = o.x + qx * c2 + qz * s2; m.z = o.z - qx * s2 + qz * c2; m.yaw += turned; const vx = m.vx; m.vx = vx * c2 + m.vz * s2; m.vz = -vx * s2 + m.vz * c2; } } } }
    m.info.turn = turned / dt;
    // the difference between the two recordings fades
    let left = 0; if (m.mix) mixOff(m, f1, dt); else for (let k = 0; k < NV; k++) { const [x, v] = spring(m.off[k], m.ov[k], k === 0 || k >= 1 + 11 * 3 && ((k - 1) / 3 - 8) % 7 >= 3 ? S.halfLeg : S.halfTop, dt); m.off[k] = x; m.ov[k] = v; } 
    armOff(m, f1, dt); for (let d = 0; d < ND; d++) left += Math.hypot(m.off[1 + d * 3], m.off[2 + d * 3], m.off[3 + d * 3]); m.info.blend = left / ND;
    return m.J = draw(m, f1, dt);
  }
  /* DRAWN: the recorded picture plus what has not faded yet, bones at their own length, feet on the floor */
  // for the numbers only: the recording's own picture at this moment, put where he stands, nothing of ours in it
  function pure(m) { const k = Object.assign({}, m, { off: new Float32Array(NV), info: {}, dropped: 0, foot: m.foot.map((o, s) => { const w = mapToe(m, m.c.f0 + Math.floor(m.i), s); return Object.assign({}, o, { x: w[0], y: w[1], z: w[2], ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, down: false, own: false, free: 1, pole: null }); }) }); return draw(k, m.c.f0 + m.i, 1e-6); }
  const X = new Float32Array(NV), v3 = (x, y, z) => ({ x, y, z });
  function draw(m, f, dt) {
    for (let k = 0; k < NV; k++) X[k] = cubic(V, NV, m.c, f, k) + m.off[k]; const cs = Math.cos(m.yaw), sn = Math.sin(m.yaw);
    const dir = (n, L) => { const q = at[n], d = (q - 1) / 3, x = X[q], y = X[q + 1], z = X[q + 2], l = (L || LEN[d]) / (Math.hypot(x, y, z) || 1e-6); return v3((x * cs + z * sn) * l, y * l, (-x * sn + z * cs) * l); }, add = (a, b, k = 1) => v3(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
    const J = { feet: {}, falls: [] }, fr = Math.floor(f), dn = DOWN[fr]; let py = X[0] - (m.dip || 0);   // m.dip: he bends his knees for a low ball (ball.js), m
    // feet first: held where they stand, or on the way back to where the recording has them
    const feet = [0, 1].map(s => { const o = m.foot[s], n = s ? 'R' : 'L', w = [0, 1, 2].map(k => cubic(TOE, 6, m.c, f, s * 3 + k)), rx = m.x + w[0] * cs + w[2] * sn, rz = m.z - w[0] * sn + w[2] * cs, ry = w[1], rec = dn >> s & 1, px = o.x, pz = o.z, pyy = o.y;
      o.free = Math.max(0, o.free - dt); const far = Math.hypot(o.x - rx, o.z - rz), hipd = Math.hypot(o.x - m.x, o.z - m.z);
      const leave = () => { const e = fr * NF + 6 + s * 3; o.down = false; o.ox = o.x - rx; o.oz = o.z - rz; o.oy = o.y - ry; o.vx = clamp(-(F[e] * cs + F[e + 2] * sn), -7, 7); o.vz = clamp(-(-F[e] * sn + F[e + 2] * cs), -7, 7); o.vy = clamp(-F[e + 1], -4, 4); if (m.gen && FL) o.vx = o.vz = o.vy = 0; };   // it stood still: it starts from that
      if (o.keep) keepFoot(m, o, s, dt); if (o.down && o.keep) { /* he stands on it */ }
      else if (o.down && !rec) { leave(); o.own = false; }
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
  /* THE ARMS AT A CHANGE. What is left between two pieces is a turn of each arm bone that only gets smaller: a hand never leaps over to the other side on its way */
  const ARM = []; for (const s of [0, 1]) for (let k = 0; k < 3; k++) ARM.push(8 + s * 7 + k);
  const turnTo = (a, b) => { const la = Math.hypot(...a) || 1e-6, lb = Math.hypot(...b) || 1e-6, n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]].map(x => x / la / lb), s = Math.hypot(...n), an = Math.atan2(s, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la / lb); if (s < 1e-5) return an < 1 ? [0, 0, 0] : [0, an, 0]; return n.map(x => x / s * an); };
  const turnBy = (a, r) => { const t = Math.hypot(...r); if (t < 1e-7) return a.slice(); const n = r.map(x => x / t), c = Math.cos(t), s = Math.sin(t), d = (n[0] * a[0] + n[1] * a[1] + n[2] * a[2]) * (1 - c); return [a[0] * c + (n[1] * a[2] - n[2] * a[1]) * s + n[0] * d, a[1] * c + (n[2] * a[0] - n[0] * a[2]) * s + n[1] * d, a[2] * c + (n[0] * a[1] - n[1] * a[0]) * s + n[2] * d]; };
    // A DRIBBLING ARM WITHOUT ITS BALL. Where a recording shows one (clips-ball.js, ARMS) there is a free arm beside it (arms.js, made by mend-arms.js): MW how much of it, MD which way its three bones point. An arm that has the ball now (m.ball: 1 left, -1 right) keeps the recorded one, because ball.js puts the hand on the ball
  const MW = new Float32Array(N * 2), MD = new Float32Array(ARMS_ ? N * 18 : 0);
  if (ARMS_) { const d = new Int8Array(bytesOf(ARMS_.d).buffer); for (const e of ARMS_.parts) clips.forEach((c, ci) => { if (ci >> 1 !== e.c) return; const s = c.mir ? 1 - e.s : e.s, sg = c.mir ? -1 : 1; for (let i = 0; i < e.n; i++) { const f = c.f0 + e.i + i, q = f * 18 + s * 9; for (let b = 0; b < 3; b++) { MD[q + b * 3] = sg * d[e.o + i * 9 + b * 3] / 127; MD[q + b * 3 + 1] = d[e.o + i * 9 + b * 3 + 1] / 127; MD[q + b * 3 + 2] = d[e.o + i * 9 + b * 3 + 2] / 127; } const u = Math.min(1, e.i > 0 ? (i + 1) / 7 : 1, e.i + e.n < c.n ? (e.n - i) / 7 : 1); MW[f * 2 + s] = u * u * (3 - 2 * u); } }); }
  // arm bone j (0 to 2 his left, 3 to 5 his right) at picture f, as it is meant to be drawn
  function armRec(f, j, raw) { const s = j < 3 ? 0 : 1, q = 1 + ARM[j] * 3, a = [0, 1, 2].map(k => lerpAt(V, NV, f, q + k)); if (raw || !ARMS_) return a; const w = lerpAt(MW, 2, f, s); if (w < 1e-3) return a; const f0 = Math.floor(f), g = MW[f0 * 2 + s] > 0 ? (MW[Math.min(N - 1, f0 + 1) * 2 + s] > 0 ? f : f0) : f0 + 1, k0 = s * 9 + (j % 3) * 3, b = [0, 1, 2].map(k => lerpAt(MD, 18, g, k0 + k)), l = Math.hypot(...a) / (Math.hypot(...b) || 1), r = turnTo(a, b); return w > 0.999 ? b.map(x => x * l) : turnBy(a, r.map(x => x * w)); }
  const ballArm = (m, j) => !!m.ball && (m.ball > 0) === (j < 3);
  function armChange(m, g, f, a0) { const b = Math.min(g + 1, m.c.f0 + m.c.n - 1); m.arm = ARM.map((bn, j) => { const q = 1 + bn * 3, rec = F0 => armRec(F0, j, m.armRaw && m.armRaw[j]), now = [0, 1, 2].map(k => V[g * NV + q + k] + m.off[q + k]), w = turnTo(m.drew ? m.drew[j] : now, now).map(x => x * 120), w1 = turnTo(rec(g), rec(b)).map(x => x * FPS); return { r: turnTo(rec(g), now), v: w.map((x, k) => clamp(x - w1[k], -9, 9)) }; }); }
  function armOff(m, f1, dt) { if (!m.arm) m.arm = ARM.map(() => ({ r: [0, 0, 0], v: [0, 0, 0] })); const was = m.armRaw || (m.armRaw = ARM.map((_, j) => ballArm(m, j))); m.drew = ARM.map((bn, j) => { const q = 1 + bn * 3, o = m.arm[j], raw = ballArm(m, j); if (raw !== was[j]) { was[j] = raw; if (m.drew) { o.r = turnTo(armRec(f1, j, raw), m.drew[j]); const w = m.armV && m.armV[j]; if (w) { o.v = turnTo(w[0], w[1]).map(x => clamp(x / dt, -12, 12)); m.armV[j] = null; } } } for (let k = 0; k < 3; k++) { const [x, v] = spring(o.r[k], o.v[k], S.halfTop, dt); o.r[k] = x; o.v[k] = v; } const a = [0, 1, 2].map(k => lerpAt(V, NV, f1, q + k)), r = turnBy(armRec(f1, j, raw), o.r); for (let k = 0; k < 3; k++) { m.off[q + k] = r[k] - a[k]; m.ov[q + k] = 0; } return r; }); }

  /* THE 180 (M196). Thrown right back at a run, he plays on to the step that fits best, kicks that leg down, stops on it and drives back out: one recording (ACCAD Male1 C17), started by this rule.
     He must look the way he runs (T.face, rad; M200): the recording comes to it running forward. Begun from a step backward he was spun half round his foot and his speed was set against the recording's the wrong way round, 6 m/s too much.
     Until 28% of it he can call it off, then he is in it to the halt (74%); there the stick is heard again. T: slowest run it starts from, how far back the stick is, how far off his way he may look, the last moment to call it off (s before the foot lands), how long he may wait for the right step and what that costs, how long at most until the ball is back in his hand (ball, s; ball.js says when, m.ballIn), the turn into the recording (s), the mix on the way out and up to a stand (s), how long and how far the foot is held, when the search takes over after it lifts (pictures) */
  const T = { min: 2.8, back: 2.4, face: 1.5, reach: 0.12, wait: 24, waitCost: 20, far: 16, turn: 0.3, mix: 0.25, rest: 0.4, keep: 0.45, rise: 0.95, on: 16, footV: 12, ball: 0.24 };
  const faces = m => Math.abs(wrap(Math.atan2(m.vx, m.vz) - m.yaw)) < T.face;
  const headOf = (x, z) => Math.atan2(x, z), feat = g => F.subarray(g * NF, g * NF + NF), say = (m, e, x) => (m.says = m.says || []).push(Object.assign({ t: m.t, e }, x));
  const SETS = clips.filter((c, i) => SET180[i]).map(c => { const a = c.f0 + M180.land - 13, b = a + 6; return { c, s: c.mir, way: headOf(ROOT[b * 3] - ROOT[a * 3], ROOT[b * 3 + 1] - ROOT[a * 3 + 1]) }; });   // the foot that is kicked down (0 his left), and the way he came
  const apart = (a, b) => { let c = 0, d; for (let k = 0; k < 12; k++) { d = a[k] - b[k]; c += (k < 6 ? S.wFoot : S.wFootV * 0.25) * d * d; } d = a[14] - b[14]; c += S.wHip * d * d; for (let k = 16; k < 24; k++) { d = a[k] - b[k]; c += (k < 18 ? S.wLean : S.wHand) * d * d; } return c; };
  // when, over which foot, and how far in: the recording's last step before the leg goes out counts too
  function bestIn(m, least = 0) { let b = null; const f = m.c.f0 + Math.floor(m.i), most = Math.max(0, Math.min(m.ball ? Math.round(T.ball * FPS) : T.wait, m.c.n - 2 - Math.floor(m.i))); for (let k = Math.min(least, most); k <= most; k++) for (const p of SETS) for (let j = -T.far; j <= 4; j++) { const c = apart(feat(f + k), feat(p.c.f0 + M180.from + j)) + T.waitCost * (k + Math.max(0, -j)) / 60; if (!b || c < b.c) b = { c, k, p, j }; } return b; }
  function enter(m, b) { const g = b.p.c.f0 + M180.from + b.j, h = headOf(m.vx, m.vz), y = h - (b.p.way - ROOT[g * 3 + 2]); m.yawLeft = wrap(y - m.yaw); m.yawT = 0; m.mode = 'set'; m.info.poseCost = apart(feat(m.c.f0 + Math.floor(m.i)), feat(g)); m.info.lookCost = 0; change(m, g); m.p = b.p; m.way0 = h; m.lock = m.still = true; say(m, 'in', { foot: b.p.s ? 'R' : 'L' }); }
  const loose = m => { m.mode = 'run'; m.lock = m.still = false; m.p = null; m.yawLeft = 0; m.searched = 0; };
  function swing(m, t) { const o = m.foot[0].down ? m.foot[0] : m.foot[1].down ? m.foot[1] : m, c = Math.cos(t), s = Math.sin(t), x = m.x - o.x, z = m.z - o.z; m.x = o.x + x * c + z * s; m.z = o.z - x * s + z * c; m.yaw += t; }   // turned round the foot he stands on
  // let out at the halt: the search picks what comes next, the old and the new are mixed for a quarter of a second (0.4 s when he comes up to stand), and the foot he stands on stays where it is
  function out(m, st) { const off = Float32Array.from(m.off), old = m.c, i = m.i, s = m.p.s, o = m.foot[s]; const go = Math.hypot(st.x, st.z) > 0.1; say(m, 'out', { go }); m.mix = null; search(m, st); loose(m); if (m.c !== old || Math.abs(m.i - i) > 1.5) { if (o.down) { o.keep = 1e-6; o.other = !m.foot[1 - s].down; } m.mix = { t: 0, c: old, i, off, T: go ? T.mix : T.rest }; } m.since = 0; }
  function mixOff(m, f1, dt) { const d = m.mix; d.t += dt; const w = Math.min(1, d.t / d.T), g = d.c.f0 + Math.min(d.c.n - 1.001, d.i + d.t * FPS), z = Math.pow(0.5, d.t / 0.05); for (let k = 0; k < NV; k++) { m.off[k] = (1 - w) * (lerpAt(V, NV, g, k) + d.off[k] * z - lerpAt(V, NV, f1, k)); m.ov[k] = 0; } if (w >= 1) m.mix = null; }
  // that foot leaves the floor once the other one has landed, or the leg is out of length with its heel up
  function keepFoot(m, o, s, dt) { o.keep += dt; const p = m.foot[1 - s]; if (!p.down) o.other = true; if ((o.other && p.down) || o.keep > T.keep || Math.hypot(o.x - m.x, o.z - m.z) > T.rise) { o.keep = 0; o.other = false; } }
  function heelUp(m, foot, hd, py) { for (const s of [0, 1]) { const o = m.foot[s]; if (!o.keep && !(o.heel > 0.001)) continue; const g = s ? -1 : 1, hx = m.x + hd.x * g, hz = m.z + hd.z * g, hy = py + hd.y * g, ft = foot[s], L = (LEN[(at['knee' + (s ? 'R' : 'L')] - 1) / 3] + SHIN) * 0.985, d = a => Math.hypot(a.x - hx, a.y - hy, a.z - hz), ex = ft.toe.x - ft.heel.x, ez = ft.toe.z - ft.heel.z, e = Math.hypot(ex, ez) || 1e-6, turn = (p, t) => { const x = p.x - ft.toe.x, y = p.y - ft.toe.y, z = p.z - ft.toe.z, f = (x * ex + z * ez) / e, c = Math.cos(t), si = Math.sin(t), f2 = f * c + y * si; return v3(p.x + (f2 - f) * ex / e, ft.toe.y + y * c - f * si, p.z + (f2 - f) * ez / e); }; let t = 0; if (o.keep) while (t < 0.9 && d(turn(ft.ank, t)) > L) t += 0.02; o.heel = (o.heel || 0) + clamp(t - (o.heel || 0), -0.08, 0.08); if (o.heel > 0.001) { const a = turn(ft.ank, o.heel), b = turn(ft.heel, o.heel); ft.ank = a; ft.heel = b; } } }
  // a stick on its way through the middle is not heard until it is clear where it goes: past the middle (thrown back), off the line (aside), or resting (let go)
  function hear(m, x, z, dt) {
    const h = m.h || (m.h = { x, z, lx: x, lz: z, t: 0 }), v = Math.hypot(x - h.lx, z - h.lz) / dt; h.lx = x; h.lz = z; const l = Math.hypot(h.x, h.z);
    if (h.go) { const a = x * h.go.x + z * h.go.z; h.go.t += dt; if (a > 0.6 || a < h.go.a - 0.02 || h.go.t > 0.08) { h.go = null; h.x = x; h.z = z; h.t = h.rest = 0; return { x, z }; } h.go.a = a; return { x: h.go.x, z: h.go.z }; }   // on its way back: taken as fully over, unless it turns round again
    if (l < 0.7) { h.x = x; h.z = z; h.t = h.rest = 0; return { x, z }; }
    const ux = h.x / l, uz = h.z / l, al = x * ux + z * uz, sd = Math.abs(x * uz - z * ux); if (al > 0.85 * l && sd < 0.3) { h.t = h.rest = 0; if (v < 1) { h.x = x; h.z = z; } return { x, z }; }
    h.t += dt; if (Math.hypot(x, z) < 0.3 && v < 4) h.rest = (h.rest || 0) + dt; if (al < -0.3 || (al < -0.1 && v > 12 && sd < 0.25) || sd > 0.35 || h.rest > 0.015 || h.t > 0.12) { h.x = x; h.z = z; h.t = h.rest = 0; const g = Math.hypot(x, z); if (al < -0.1 && v > 4) { h.go = { x: x / g, z: z / g, a: g, t: 0 }; return { x: h.go.x, z: h.go.z }; } return { x, z }; }
    return { x: h.x, z: h.z }; }
  /* THE SPRINT. R2 (stick.fast) held and the stick well over: from a run of SP.from he goes over into the written strides, at the moment of them that fits his body best, speeds up as a man does, and holds SP.top.
     Out of it: R2 let go, he eases off to a run and the search takes over; the stick let go or thrown to the side, he brakes first. The search and the 180 get him at SP.out, a speed the recordings know */
  const CYC = typeof SPRINT_CYCLE !== 'undefined' ? SPRINT_CYCLE : require('./cycle-data.js');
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
// stride29.js: THE SPRINTER'S STRIDE. Put inside Stride (stride.js) by make-man29.js; it uses that file's recorded curves and published lengths.
//   One picture is worked out from one row R of numbers (sprint29.js writes the rows). A foot on the floor stands where the row says it stands, so the body can speed up over it as hard as it likes.
//   F: what is switched on. start (the drop, the short steps), lean, arms (they pump while he drives), top (arms and trunk at full speed), out (how the effort goes out of him)
const Q = { ph: 0, v: 1, a: 2, e: 3, lean: 4, arm: 5, b: 6, x: 7, hip: 8, ts: 9, ct: 10, front: 11, t: 12, hold: 13, sb: 14, bob: 15, amp: 16, ws: 17, foot: 18 }, QF = 7, QW = 18 + 2 * QF;   // of a foot: 0 how it is (0 in the air, 1 stands, 2 steps back), 1 where it stands, 2 how far to its side, 3 and 4 the same as it left the floor (3 against the hips), 5 the phase at which it left, 6 where the step back goes
const A29 = { front: [42, 62], back: [64, 70], inFront: [74, 78], inBack: [98, 116], peak: 0.27, side: [0.10, 0.20], cross: -0.30, twist: 9 };   // arms at full speed and on the first step: upper arm before and behind the trunk (degrees; first step: Ito and others 64 and 69), the elbow's inside angle in front and behind, the phase of his own leg at which the hand is in front
const WN = [4, 3];   // as he leaves the floor the leg is nearly straight, and there a hand's breadth is a big angle: no faster than this (radians a stride)
function legN(side, q, R, o, F) {
  const k = Q.foot + (side > 0 ? 0 : QF), st = R[k], v = R[Q.v], e = R[Q.e], T = 2 * R[Q.ts], f = R[Q.ct] / T, front = R[Q.front], vl = v + (7.2 - v) * e * (v < 7.2 ? 1 : 0), f1 = Math.min(st ? f : R[k + 5], 0.42), own = 0.285, z0 = st === 0 ? 0 : R[k + 1] - R[Q.x], e0 = 0.22 * e;
  const back = (d, a) => { const c = Math.cos(a), s = Math.sin(a); return [d[0], d[1] * c + d[2] * s, -d[1] * s + d[2] * c]; }, n1 = l => { const m = Math.hypot(...l) || 1; return l.map(x => x / m); };
  const hang = p => { const w = cl((vl - 5.2) / 1, 0, 1), r = warp(p, f1, own), mx = n => { const a1 = rec(C.run, n, r, side); if (w <= 0) return a1; const b1 = rec(C.box, n, r, side); return a1.map((x, i) => x * (1 - w) + b1[i] * w); }, t = mx('hipknee'), s = mx('kneeankle'), th = Math.atan2(t[2], -t[1]) / D, sh = Math.atan2(s[2], -s[1]) / D, up = Math.max(0, N.lift(vl) - 49.5) * hump(p, 0.74, 0.34), bk = Math.min(0, 31 - N.back(v)) * hump(p, 0.34, 0.16), mk = Math.max(-6 - 14 * e, N.knee(v) - 118 - 16 * e) * hump(p, 0.6, 0.3), dt = up + bk, ds = (dt - mk) * D;
    return { th: (th + dt) * D, kn: (th - sh + mk) * D, sx: t[0], sl: s[0], foot: n1(back(mx('ankletoe'), ds)), heel: n1(back(mx('toeheel'), ds)), tip: n1(back(mx('toetiptoe'), ds)) }; };
  const bone = (a, x) => { const c = Math.sqrt(1 - x * x); return [x, -Math.cos(a) * c, Math.sin(a) * c]; }, LG = (thigh + shin) * 0.978;
  // a leg that reaches a toe at (w, y, z) from the hip at phase p: thigh, knee, how far the heel is up
  const reach = (g, p, w, y, z) => { const h = o.hip(p, side), t = [w, y, z], fo0 = back(g.foot, -e0), far = u => { const r = back(fo0, -u); return Math.hypot(t[0] - r[0] * FL - h[0], t[1] - r[1] * FL - h[1], t[2] - r[2] * FL - h[2]); }; let u = 0; if (far(0) > LG) { let near = 0; while (u < 1.3 && far(u) > LG) { u += 0.05; if (far(u) < far(near)) near = u; } if (far(u) > LG) u = near; else { let lo = u - 0.05, hi = u; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (far(m) > LG) lo = m; else hi = m; } u = hi; } }
    const fo = back(fo0, -u), Z = t[2] - fo[2] * FL - h[2], Y = t[1] - fo[1] * FL - h[1], d = Math.min(Math.hypot(Z, Y), (thigh + shin) * 0.999), al = Math.atan2(Z, -Y), be = Math.acos(cl((thigh * thigh + d * d - shin * shin) / (2 * thigh * d), -1, 1)), kn = Math.PI - Math.acos(cl((thigh * thigh + shin * shin - d * d) / (2 * thigh * shin), -1, 1)); return [al + be, kn, e0 + u]; };
  let th, kn, ex, toe, g; const wn = side * (0.035 + 0.075 * R[Q.ws]);
  if (st) { g = hang(Math.min(st === 2 ? 0.98 : q, st === 2 ? 1 : f)); const y = PAD + (st === 2 ? 0.035 * Math.sin(Math.PI * cl((q - 0.72) / 0.28, 0, 1)) : 0); toe = [R[k + 2], y, z0]; [th, kn, ex] = reach(g, q, toe[0], y, z0); }
  else { const fl = R[k + 5], h = 1 - fl, d = 0.004, vT = v * T, P = i => i ? [wn, front] : [R[k + 4], R[k + 3]], own2 = x => [x.th, x.kn, 0], end = i => { const s = i ? 0 : fl, sg = i ? 1 : -1, zq = i ? 0.99999 : fl + 1e-5, gz = hang(zq), g2 = hang(zq - sg * d), gs = hang(i ? 0 : Math.min(fl, f)), [w, z] = P(i), A = reach(gs, s, w, PAD, z), A2 = reach(gs, s + sg * d, w, PAD, z - vT * sg * d), H = own2(gz), H2 = own2(g2); return [0, 1, 2].map(j => [A[j] - H[j], j === 2 ? (i ? 0 : 2) : cl((A2[j] - A[j]) / (sg * d), -(i ? S.whip : WN[j]), i ? S.whip : WN[j]) - (H[j] - H2[j]) / (sg * d)]); };
    const A = end(0), Z = end(1), u = cl((q - fl) / h, 0, 1), c = [0, 0, 0], wa = S.led, wz = S.land; for (let j = 0; j < 3; j++) { if (u < wa) { const s = u / wa; c[j] += A[j][0] * (1 + 2 * s) * (1 - s) ** 2 + A[j][1] * h * wa * s * (1 - s) ** 2; } if (u > 1 - wz) { const s = (1 - u) / wz; c[j] += Z[j][0] * (1 + 2 * s) * (1 - s) ** 2 - Z[j][1] * h * wz * s * (1 - s) ** 2; } }
    g = hang(q); th = g.th + c[0]; kn = Math.max(0.06, g.kn + c[1]); ex = c[2]; const H = o.hip(q, side), fo = back(g.foot, -ex), a = bone(th, g.sx), s = bone(th - kn, g.sl); toe = [0, 1, 2].map(i => H[i] + a[i] * thigh + s[i] * shin + fo[i] * FL); const kk = Math.max(0, 1 - u / 0.3) ** 2 + Math.max(0, 1 - (1 - u) / 0.3) ** 2; toe[0] += ((u < 0.5 ? R[k + 4] : wn) - toe[0]) * kk; toe[1] = Math.max(toe[1], PAD); }
  return { toe, st: st === 1, t: bone(th, g.sx), foot: back(g.foot, -ex), heel: back(g.heel, -ex), tip: back(g.tip, -ex) };
}
function poseN(R, o, F) {
  const v = R[Q.v], e = R[Q.e], T = 2 * R[Q.ts], ct = R[Q.ct], f = ct / T, p = frac(R[Q.ph]), y = q => R[Q.hip] + R[Q.bob] * (bob(q, T, ct) - bob0(T, ct)), dl = (R[Q.lean] - 6) * D, fw = Math.min(f, 0.42), G = o.dir = o.dir || {};
  const hipW = (q, sd) => rec(C.run, 'hipRhipL', warp(frac(q), fw, 0.285), 1).map(x => x * sd * LEN.hipL / 2); o.hip = (q, sd) => { const h = hipW(sd > 0 ? q : q - 0.5, sd); return [h[0], y(sd > 0 ? q : q - 0.5) + h[1], h[2]]; };
  o.y = y(p); o.down = 0; const r = warp(p, fw, 0.285), up = n => turnX(rec(C.run, n, r, 1), dl);
  G.spine = turnX(rec(C.run, 'pelvisspine', r, 1), dl * 0.85); G.mid = up('spinemid'); G.neck = up('midneck'); G.chest = up('midchest'); G.hipL = rec(C.run, 'hipRhipL', r, 1); G.head = turnX(rec(C.run, 'neckhead', r, 1), dl * (0.45 + 0.3 * e)); G.nose = turnX(rec(C.run, 'headnose', r, 1), dl * (0.15 + 0.4 * e));
  const arm = R[Q.arm], tw = A29.twist * D * arm * R[Q.amp] * Math.cos(2 * Math.PI * (p - A29.peak)); { const s = rec(C.run, 'shRshL', r, 1), c = Math.cos(tw), z = Math.sin(tw); G.shL = turnX([s[0] * c - s[2] * z, s[1], s[0] * z + s[2] * c], dl); }
  for (const sd of [1, -1]) { const s = sd > 0 ? 'L' : 'R', q = frac(sd > 0 ? p : p + 0.5), L = legN(sd, q, R, o, F); if (L.st) o.down |= sd > 0 ? 1 : 2; o['toe' + s] = L.toe; G['knee' + s] = L.t; G['ankle' + s] = L.foot.map(x => -x); G['heel' + s] = L.heel; G['tiptoe' + s] = L.tip;
    // the old arms (as in stride.js, way a), and a sprinter's: they swing about the shoulder of a trunk that leans
    const r2 = warp(q, fw, 0.285), ua = rec(C.run, 'shelbow', r2, sd), fa = rec(C.run, 'elbowwrist', r2, sd), ha = rec(C.run, 'wristtip', r2, sd), wv = cl((v - 4.5) / 2, 0, 1), an = Math.atan2(ua[2], -ua[1]) / D, e1 = dl * 0.6 - ((an + 37) * (S.arms - 1) + S.armsOn) * wv * D, e2 = e1 + S.hand * D * wv * cl((an + 50) / 45, 0, 1), old = [turnX2(ua, e1), turnX2(fa, e2), turnX2(ha, e2)];
    const m2 = (a, i = e) => a[0] + (a[1] - a[0]) * i, cs = Math.cos(2 * Math.PI * (q - A29.peak)), am = R[Q.amp], fr = m2(A29.front), bk = m2(A29.back), b = R[Q.b] * (F.out ? 1 : 0), th = ((fr - bk) / 2 * am - 14 * (1 - am) + (fr + bk) / 2 * am * cs) * D - (R[Q.lean] - 2) * D, k = (cs * am + 1) / 2, inn = (m2(A29.inBack) + (m2(A29.inFront) - m2(A29.inBack)) * k + 12 * (1 - am)) * D, ou = A29.side[0] + (A29.side[1] - A29.side[0]) * (1 - k) + 0.30 * b, c1 = Math.sqrt(1 - ou * ou), fx = 0.04 + (A29.cross - 0.04) * k + 0.30 * b, c2 = Math.sqrt(1 - fx * fx), th2 = th + Math.PI - inn, nw = [[sd * ou, -Math.cos(th) * c1, Math.sin(th) * c1], [sd * fx, -Math.cos(th2) * c2, Math.sin(th2) * c2], [sd * fx, -Math.cos(th2 + 0.12) * c2, Math.sin(th2 + 0.12) * c2]];
    ['elbow', 'wrist', 'tip'].forEach((n, i) => { const w = arm, a = old[i], c = nw[i], x = [0, 1, 2].map(j => a[j] * (1 - w) + c[j] * w), l = Math.hypot(...x) || 1; G[n + s] = x.map(j => j / l); }); }
  return o;
}
function turnX2(d, e) { const c = Math.cos(e), z = Math.sin(e); return [d[0], d[1] * c - d[2] * z, d[1] * z + d[2] * c]; }
  return { pose, poseN, Q: Object.assign({ QW }, Q), N, S, A: A29, setFoot };
};

  const SP = { top: 7, from: 3.7, ask: 5.6, tau: 1.0, acc: 4, brake: 6, ease: 3, out: 4.4, easeOut: 4.9, grip: 12, bend: 0.9, jerk: 0.09, bank: 0.8, keep: 40, back: 4 };
  let STR = null; const stride = () => { if (!STR) { STR = Stride(CYC, LENS(), LEN[(at.kneeL - 1) / 3], SHIN); STR.setFoot(LEN[(at.ankleL - 1) / 3], ...FOOTAT); } return STR; }, LENS = () => Object.fromEntries(DIR.map(([a, b], i) => [b, LEN[i]]));
  const FOOTAT = (() => { let k = 0; while (!DOWN[k]) k++; const l = LEN[(at.ankleL - 1) / 3], h = 0.068; return [Math.sqrt(Math.max(0, l * l - h * h)), h]; })();
  const GC = { id: 'sprint', from: 0, mir: 0, f0: 2 * N1, n: NG, p102: false }, G0 = GC.f0, o_ = {}; const GI = clips.length; clips.push(GC); CLIP.fill(GI, G0, N);
  // one more picture of the written piece: i, out of its state [phase, speed, speeding up]
  const STB = new Float64Array(NG * 3), ST = Array.from({ length: NG }, (_, i) => STB.subarray(i * 3, i * 3 + 3)), RB = new Float64Array(NG * 40), VIEW = { V: V.subarray(G0 * NV, N * NV), ROOT: ROOT.subarray(G0 * 3, N * 3), TOE: TOE.subarray(G0 * 6, N * 6), DOWN: DOWN.subarray(G0, N), F: F.subarray(G0 * NF, N * NF), get AH() { return AH.subarray(G0 * NA, N * NA); }, STB, RB };
  // what is written ahead belongs to the man: he carries it, and a man taken out of a saved moment brings his own
  let GA = null; const sync = m => { if (!GA) GA = Object.assign({}, VIEW); if (m.gen) { if (m.GA && m.GA.V !== GA.V) for (const k in GA) GA[k].set(m.GA[k]); m.GA = GA; } else m.GA = null; };
  function write(i) { const [ph, v, a] = ST[i], f = G0 + i, q = f * NV, o = stride().pose(WAY, ph, v, a, o_); V[q] = o.y; for (const n in o.dir) { const k = n === 'shL' ? 'shW' : n === 'hipL' ? 'hipW' : n, w = at[k], l = LEN[(w - 1) / 3], d = o.dir[n]; V[q + w] = d[0] * l; V[q + w + 1] = d[1] * l; V[q + w + 2] = d[2] * l; }
    for (let k = 0; k < 3; k++) { TOE[f * 6 + k] = o.toeL[k]; TOE[f * 6 + 3 + k] = o.toeR[k]; } DOWN[f] = o.down; }
  // the next state, 1/60 s on: g.want is the speed he is after, g.most the hardest he brakes
  function next(s, g) { const h = 1 / FPS, up = g.want > s[1], w = up ? Math.min(SP.acc, (g.want + 0.5 - s[1]) / SP.tau) * clamp((g.want - s[1]) / 0.25, 0, 1) : -Math.min(g.most, (s[1] - g.want) / 0.12), a = s[2] + (w - s[2]) * (1 - Math.pow(0.5, h / SP.jerk)), v = Math.max(3.4, s[1] + a * h); return [s[0] + h / stride().N.time((s[1] + v) / 2), v, a]; }
  function fill(i0, g) { for (let i = i0; i < NG; i++) { ST[i].set(next(ST[i - 1], g)); write(i); const f = (G0 + i) * 3; ROOT[f] = 0; ROOT[f + 1] = ROOT[f - 2] + (ST[i][1] + ST[i - 1][1]) / 2 / FPS; ROOT[f + 2] = 0; } for (let i = Math.max(0, i0 - 5); i < NG; i++) { featAt(GC, i); OK[G0 + i] = 0; jointsAt(G0 + i); } }
  // he goes on in it: what is behind him is dropped, what is ahead is written anew
  function anew(m, g) { const k = Math.floor(m.i) + 2, d = Math.max(0, k - 5); if (d) { for (const [A, w] of [[V, NV], [ROOT, 3], [TOE, 6], [DOWN, 1], [F, NF], [AH, NA]]) A.copyWithin(G0 * w, (G0 + d) * w, (G0 + k) * w); for (let i = d; i < k; i++) ST[i - d].set(ST[i]); m.i -= d; } fill(k - d, g); }
  function enterSprint(m) {
    const v = Math.hypot(m.vx, m.vz), f = m.c.f0 + Math.floor(m.i), cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), Qn = Float32Array.from(feat(f)); m.foot.forEach((o, s) => { const x = o.x - m.x, z = o.z - m.z; Qn[s * 3] = x * cs - z * sn; Qn[s * 3 + 1] = o.y; Qn[s * 3 + 2] = x * sn + z * cs; }); if (m.py) Qn[14] = m.py;
    // his own stride's phases are written once at this speed and the nearest is taken
    let best = null; const T = stride().N.time(v), n = Math.round(T * FPS); ROOT[G0 * 3] = ROOT[G0 * 3 + 1] = ROOT[G0 * 3 + 2] = 0; ST[0].set([0, v, 1]); for (let i = 0; i < n + 6; i++) { ST[i].set([i / n, v, 1]); write(i); ROOT[(G0 + i) * 3] = 0; ROOT[(G0 + i) * 3 + 1] = v * i / FPS; ROOT[(G0 + i) * 3 + 2] = 0; } for (let i = 3; i < n + 3; i++) { featAt(GC, i); const c = apart(Qn, feat(G0 + i)); if (!best || c < best.c) best = { c, ph: i / n }; }
    return { ph: best.ph, c: best.c, v }; }
  function begin(m, e, g) { for (let i = 0; i < 4; i++) ST[i].set([e.ph - (3 - i) / FPS / stride().N.time(e.v), e.v, 1]); for (let i = 0; i < 4; i++) { write(i); ROOT[(G0 + i) * 3] = 0; ROOT[(G0 + i) * 3 + 1] = (i - 3) * e.v / FPS; ROOT[(G0 + i) * 3 + 2] = 0; } fill(4, g); m.info.poseCost = e.c; m.info.lookCost = 0;
    const h = headOf(m.vx, m.vz); m.yawLeft = wrap(h - m.yaw); m.yawT = 0; change(m, G0 + 3); m.gen = g; m.lock = true; m.mode = 'run'; m.pend = null; m.mix = null; say(m, 'sprint', { cost: e.c }); }
  function leaveSprint(m, st, why) { m.gen = null; m.lock = false; m.must = false; say(m, 'out of it', { why, v: Math.hypot(m.vx, m.vz) }); search(m, st); m.searched = 0; m.hardT = why === 'ease' ? 9 : 0; }
  function sprint(m, stick, dt) {
    const x = stick.x || 0, z = stick.z || 0, mag = Math.hypot(x, z), v = Math.hypot(m.vx, m.vz), want = !!stick.fast && !stick.low && mag > 0.7, off = mag > 0.35 && v > 0.5 ? Math.abs(wrap(headOf(x, z) - headOf(m.vx, m.vz))) : 0; m.fast = want;
    if (!m.gen) { if (want && (m.mode || 'run') === 'run' && !m.pend && !m.mix && v > SP.from && off < 0.5 && m.since > 0.05) { const e = enterSprint(m); m.waited = (m.waited || 0) + dt; if (e.c < 1.6 + 14 * m.waited) { m.waited = 0; begin(m, e, { want: SP.top, most: SP.brake }); return sprint2(m, stick, dt, x, z); } } else m.waited = 0; return step0(m, stick, dt); }
    return sprint2(m, stick, dt, x, z, mag, off); }
  function sprint2(m, stick, dt, x, z, mag = 1, off = 0) {
    const g = m.gen, v = ST[clamp(Math.floor(m.i), 0, NG - 1)][1]; let want = SP.top, most = SP.brake, why = '';
    // what the stick is after, heard for 0.05 s before he acts on it, so that a stick on its way over is not taken for one let go
    if (mag < 0.35) { want = FL && FL.out ? 2 : 3.4; why = 'stop'; } else if (off > SP.bend) { want = 3.4; why = 'turn'; } else if (!stick.fast || stick.low) { want = 4.6; most = SP.ease; why = 'ease'; }
    g.t = why === g.why ? (g.t || 0) + dt : 0; g.why = why; const now = why && g.t < 0.05 ? g.last || '' : why; if (now !== g.last && (g.t >= 0.05 || !why)) { g.last = now; }
    if (g.last !== why && why) { want = g.want; most = g.most; } if (want !== g.want || SP.top !== g.top) { g.want = want; g.most = most; g.top = SP.top; (FL ? anew9 : anew)(m, g); } else if (m.i > SP.keep) (FL ? anew9 : anew)(m, g);
    if (g.last && v <= (g.last === 'ease' ? SP.easeOut : FL && FL.out ? X9.out : SP.out) && !(FL && g.last === 'ease' && v < 1)) { leaveSprint(m, { x, z }, g.last); return step0(m, stick, dt); }
    const h = headOf(m.vx, m.vz), st = g.last && g.last !== 'ease' ? { x: Math.sin(h), z: Math.cos(h) } : { x, z }; if (m.yawLeft) { const E = u => u * u * (3 - 2 * u), a = m.yawT, b = m.yawT = Math.min(1, a + dt / 0.25); swing(m, m.yawLeft * (E(b) - E(a))); if (b >= 1) m.yawLeft = 0; }
    if (!m.mode) m.mode = 'run'; hear(m, x, z, dt); return live(m, st, dt); }
  // he leans into a bend: all of him turned round the line he runs on, at the floor
  function bank(m, J, dt) { const v = Math.hypot(m.vx, m.vz), w = m.gen ? clamp((m.info.turn || 0) * v / 9.81, -0.8, 0.8) * SP.bank : 0; m.tr = m.gen ? (m.tr || 0) + ((m.info.turn || 0) - (m.tr || 0)) * (1 - Math.pow(0.5, dt / 0.1)) : 0; m.bk1 = (m.bk1 || 0) + (w - (m.bk1 || 0)) * (1 - Math.pow(0.5, dt / 0.09)); m.bk = (m.bk || 0) + (m.bk1 - (m.bk || 0)) * (1 - Math.pow(0.5, dt / 0.09)); if (Math.abs(m.bk) < 1e-4) return J; const c = Math.cos(m.bk), s = Math.sin(m.bk), lx = Math.cos(m.yaw), lz = -Math.sin(m.yaw), K = {}; for (const k in J) { const p = J[k]; if (p && p.x !== undefined && p.y !== undefined) { const l = (p.x - m.x) * lx + (p.z - m.z) * lz, y = p.y, l2 = l * c + y * s, y2 = Math.max(k.startsWith('t') || k.startsWith('h') && k.startsWith('heel') ? 0.02 : 0, y * c - l * s); K[k] = v3(p.x + (l2 - l) * lx, y2, p.z + (l2 - l) * lz); } else K[k] = p; } return K; }

  /* THE SPRINT 2 (topic 29). FL: which parts of it this man has; none: he sprints as in topic 27. start: from a stand, a jog and the 180 he drops, leans and drives out with short steps that grow. lean, arms, top, out: see stride29.js
     Rows R (stride29.js, Q): one picture each, every one worked out from the one before, so that he can be asked for something else at any moment */
  const X9 = { a0: 8.6, vr: 8.25, early: 3.5, step: 0.226, tb: 0.13, stepBack: -0.30, brake: 5.5, out: 3.4, stand: 1.3, turnIn: 1.0, off: 0.6, eTop: 8, fromSet: 103 };
  const row = i => RB.subarray(i * 40, i * 40 + 40), Q9 = () => stride().Q, tab = (X, Y, x) => { if (x <= X[0]) return Y[0]; for (let i = 1; i < X.length; i++) if (x < X[i]) { const u = (x - X[i - 1]) / (X[i] - X[i - 1]); return Y[i - 1] + (Y[i] - Y[i - 1]) * u; } return Y[Y.length - 1]; };
  const half = (x, to, h, dt) => x + (to - x) * (1 - Math.pow(0.5, dt / h)), mixN = (a, b, k) => a + (b - a) * k;
  const LEANV = [0, 2, 4, 5, 6, 6.6, 7.2], LEAN = [46, 44, 39, 33, 24, 17, 11];   // the trunk from upright while he drives, over his speed (of a man whose top is 7)
  // what a row's speed and push make of the rest of it: how long a step, how long on the floor, how far ahead he lands
  function gaitOf(r, q) { const N = stride().N, v = r[q.v], w = clamp(r[q.a] / 3.2, 0, 1) * clamp(r[q.e] * 1.5, 0, 1), vn = Math.max(v, 3.2), b = r[q.b]; const slow = FL.out ? 1 - 0.14 * b : 1; r[q.ts] = mixN(N.time(vn) / 2, X9.step, w) * slow; r[q.ct] = mixN(N.down(vn), tab([2, 4.4, 5.3, 5.9, 7], [0.205, 0.187, 0.168, 0.157, 0.142], v), w); const sp = Math.min(r[q.ct] * v, 0.94); r[q.front] = mixN(sp * 0.43 + (FL.out ? 0.32 : 0.16 * sp) * b, tab([1, 2, 4, 5, 6, 7], [0.12, 0.19, 0.28, 0.31, 0.35, 0.38], v), w); r[q.front] = Math.min(r[q.front], 0.10 + Math.sqrt(Math.max(0, 0.9 ** 2 - (r[q.hip] - 0.07) ** 2))); if (sp - r[q.front] > 0.60) r[q.ct] = (r[q.front] + 0.60) / Math.max(v, 0.1); r[q.ws] = clamp((r[q.lean] - 14) / 28, 0, 1); }
  function next9(o, r, g) {   // the row 1/60 s after o
    const q = Q9(), h = 1 / FPS, W = q.QW; for (let i = 0; i < W; i++) r[i] = o[i]; const v0 = o[q.v], up = g.want > v0, vr = Math.max(X9.vr, g.want + 0.6), most = FL.start ? X9.a0 * (1 - v0 / vr) : Math.min(SP.acc, (g.want + 0.5 - v0) / SP.tau), first = r[q.t] < X9.tb && r[q.sb] >= 0;
    let w = up ? Math.min(most, (g.want - v0) / 0.2) : -Math.min(FL.out && g.most > 5 ? X9.brake : g.most, (v0 - g.want) / 0.12); if (first) w = Math.min(w, X9.early); r[q.t] += h;
    r[q.a] = half(o[q.a], w, up ? 0.03 : 0.07, h); const v = r[q.v] = Math.max(0, v0 + r[q.a] * h); r[q.x] = o[q.x] + (v + v0) / 2 * h;
    const vs = v * 7 / Math.max(5, g.want), e = !up ? 0 : first || r[q.hold] ? 1 : clamp(w / Math.max(0.5, most), 0, 1), b = up ? 0 : clamp(-r[q.a] / 5, 0, 1); r[q.e] = half(o[q.e], e, 0.07, h); r[q.b] = half(o[q.b], b, 0.05, h);
    const top = FL.top ? 8 : 7 + clamp(v - 5, 0, 3), drive = FL.lean ? tab(LEANV, LEAN, vs) : top + 0.8 * Math.atan(Math.max(0, r[q.a]) / 9.81) * 57.3, br = FL.out ? -5 : top + 0.8 * Math.atan(Math.min(0, r[q.a]) / 9.81) * 57.3; r[q.lean] = half(o[q.lean], up ? mixN(top, drive, r[q.e]) : mixN(top, br, r[q.b]), 0.055, h);
    // the effort goes out of the arms first, the legs follow
    const tired = FL.out && !up && v0 > g.want + 0.15; r[q.amp] = half(o[q.amp], tired ? 0.3 : 1, 0.06, h); r[q.arm] = half(o[q.arm], Math.max(FL.top ? 1 : 0, FL.arms ? r[q.e] : 0), 0.05, h);
    r[q.hip] = half(o[q.hip], 0.972 - 0.012 * clamp((v - 5) / 2, -1, 1.5) - (FL.start ? 0.10 : 0.02) * clamp((r[q.lean] - 9) / 35, 0, 1) - (FL.out ? 0.13 : 0.03) * r[q.b], 0.05, h); gaitOf(r, q);
    // on in the stride. The first push off the floor takes longer
    const T = 2 * (r[q.hold] ? (first ? 0.28 / 2 / X9.tb * 0 + X9.tb / 0.28 / 2 : 0.29) : r[q.ts]), ph0 = o[q.ph], ph = r[q.ph] = ph0 + h / T; if (r[q.bob] < 1) r[q.bob] = r[q.hold] ? r[q.bob] : Math.min(1, r[q.bob] + h / 0.3);
    for (const s of [0, 1]) { const k = q.foot + s * 7, f0 = (ph0 + s * 0.5) % 1, f1 = (ph + s * 0.5) % 1, wn = (s ? -1 : 1) * (0.035 + 0.075 * r[q.ws]), f = r[q.ct] / T;
      if (o[k] === 2) { const u = clamp((f1 < f0 ? 1 : (f1 - 0.72) / 0.28), 0, 1), z0 = o[k + 5]; r[k + 1] = z0 + (o[k + 6] - z0) * u * u * (3 - 2 * u); r[k + 2] += (wn - r[k + 2]) * 0.2; if (f1 < f0) { r[k] = 1; r[k + 1] = o[k + 6]; } }
      else if (o[k] === 0) { if (f1 < f0) { const u = (1 - f0) / (f1 + 1 - f0), xl = o[q.x] + (r[q.x] - o[q.x]) * u; r[k] = 1; r[k + 1] = xl + r[q.front]; r[k + 2] = wn; if (r[q.hold] && s !== r[q.sb]) r[q.hold] = 0; } }
      else { const late = r[q.hold] === 1 + s; if ((late ? f1 >= 0.55 : f1 >= f) || r[k + 1] - r[q.x] < -Math.sqrt(Math.max(0.04, 1.045 ** 2 - (r[q.hip] - 0.02) ** 2))) { r[k] = 0; r[k + 3] = r[k + 1] - r[q.x]; r[k + 4] = r[k + 2]; r[k + 5] = Math.min(f1, 0.6); } } }
    return r; }
  const O9 = {}; function write9(i) { const r = row(i), f = G0 + i, q = f * NV, o = stride().poseN(r, O9, FL); V[q] = o.y; for (const n in o.dir) { const k = n === 'shL' ? 'shW' : n === 'hipL' ? 'hipW' : n, w = at[k], l = LEN[(w - 1) / 3], d = o.dir[n]; V[q + w] = d[0] * l; V[q + w + 1] = d[1] * l; V[q + w + 2] = d[2] * l; } for (let k = 0; k < 3; k++) { TOE[f * 6 + k] = o.toeL[k]; TOE[f * 6 + 3 + k] = o.toeR[k]; } DOWN[f] = o.down; ST[i][0] = r[0]; ST[i][1] = r[1]; ST[i][2] = r[2]; const p = f * 3; ROOT[p] = 0; ROOT[p + 1] = r[Q9().x]; ROOT[p + 2] = 0; }
  const feats = (a, b) => { for (let i = Math.max(0, a); i < b; i++) { featAt(GC, i); OK[G0 + i] = 0; jointsAt(G0 + i); } };
  function fill9(i0, g) { for (let i = i0; i < NG; i++) { next9(row(i - 1), row(i), g); write9(i); } feats(i0 - 5, NG); }
  function anew9(m, g) { const k = Math.floor(m.i) + 2, d = Math.max(0, k - 5); if (d) { for (const [A, w] of [[V, NV], [ROOT, 3], [TOE, 6], [DOWN, 1], [F, NF], [AH, NA]]) A.copyWithin(G0 * w, (G0 + d) * w, (G0 + k) * w); STB.copyWithin(0, d * 3, k * 3); RB.copyWithin(0, d * 40, k * 40); m.i -= d; } fill9(k - d, g); }
  // a row out of nothing: at phase ph, speed v, driving with e
  function fresh(r, ph, v, e, g) { const q = Q9(); r.fill(0); r[q.ph] = ph; r[q.v] = v; r[q.e] = e; r[q.a] = e * X9.a0 * (1 - v / X9.vr); r[q.lean] = FL.lean ? mixN(8, tab(LEANV, LEAN, v), e) : 14; r[q.arm] = Math.max(FL.top ? 1 : 0, FL.arms ? e : 0); r[q.amp] = 1; r[q.bob] = 1; r[q.t] = 9; r[q.sb] = -1; r[q.hip] = 0.972 - 0.05 * e; gaitOf(r, q); const T = 2 * r[q.ts], f = r[q.ct] / T; for (const s of [0, 1]) { const k = q.foot + s * 7, p = (ph + s * 0.5) % 1, wn = (s ? -1 : 1) * (0.035 + 0.075 * r[q.ws]); r[k + 2] = r[k + 4] = wn; r[k + 5] = f; r[k + 3] = r[q.front] - v * T * f; if (p < f) { r[k] = 1; r[k + 1] = r[q.x] + r[q.front] - v * T * p; } } return r; }
  const shift = (r, x) => { const q = Q9(); r[q.x] += x; for (const s of [0, 1]) r[q.foot + s * 7 + 1] += x; };
  function start9(m, g, heading) {   // he goes over into it. From a stand: he drops, one foot goes back under him, and he drives off it
    const q = Q9(), v = Math.hypot(m.vx, m.vz), sn = Math.sin(heading), cs = Math.cos(heading), loc = o => { const x = o.x - m.x, z = o.z - m.z; return [x * cs - z * sn, x * sn + z * cs]; }, ft = m.foot.map(loc), fwd = m.vx * sn + m.vz * cs;
    if (v < X9.stand && m.mode !== 'set') {
      const B = ft[0][1] < ft[1][1] - 0.03 ? 0 : ft[1][1] < ft[0][1] - 0.03 ? 1 : (m.ball || -1) > 0 ? 0 : 1, A = 1 - B, r = row(3), back = ft[B][1] < -0.2; r.fill(0); r[q.v] = Math.max(0, fwd); r[q.a] = 0.5; r[q.lean] = 8; r[q.hip] = m.py || 0.96; r[q.amp] = 1; r[q.arm] = 0.3; r[q.t] = back ? 9 : 0; r[q.sb] = B; r[q.hold] = 1 + A; gaitOf(r, q); const pB = back ? 0.02 : 0.72; r[q.ph] = B ? pB + 0.5 : pB;
      for (const s of [0, 1]) { const k = q.foot + s * 7; r[k] = 1; r[k + 1] = ft[s][1]; r[k + 2] = clamp(ft[s][0], -0.2, 0.2); r[k + 4] = r[k + 2]; if (s === B && !back) { r[k] = 2; r[k + 5] = ft[s][1]; r[k + 6] = X9.stepBack; } }
      for (let i = 0; i < 3; i++) { row(i).set(r); shift(row(i), (i - 3) * r[q.v] / FPS); } for (let i = 0; i < 4; i++) write9(i);
    } else {
      const f = m.c.f0 + Math.floor(m.i), cy = Math.cos(m.yaw), sy = Math.sin(m.yaw), Qn = Float32Array.from(feat(f)); m.foot.forEach((o, s) => { const x = o.x - m.x, z = o.z - m.z; Qn[s * 3] = x * cy - z * sy; Qn[s * 3 + 1] = o.y; Qn[s * 3 + 2] = x * sy + z * cy; }); if (m.py) Qn[14] = m.py; const v1 = Math.max(1.5, v), e = clamp((g.want - v) / 1.5, 0.2, 1) * (FL.start ? 1 : 0.5); let best = null;
      fresh(row(0), 0, v1, e, g); const n = Math.max(8, Math.round(2 * row(0)[q.ts] * FPS)); for (let i = 0; i < n + 6; i++) { fresh(row(i), i / n % 1, v1, e, g); shift(row(i), v1 * i / FPS); write9(i); } for (let i = 3; i < n + 3; i++) { featAt(GC, i); let c = apart(Qn, feat(G0 + i)); for (const s of [0, 1]) if (m.foot[s].down !== !!(DOWN[G0 + i] >> s & 1)) c += 0.35; if (!best || c < best.c) best = { c, ph: (i / n) % 1 }; }
      m.info.poseCost = best.c; for (let i = 0; i < 4; i++) { const r = fresh(row(i), (best.ph - (3 - i) / n + 1) % 1, v1, e, g); if (i === 3) { r[q.lean] = clamp(Math.atan2((m.J.neck.x - m.J.pelvis.x) * sn + (m.J.neck.z - m.J.pelvis.z) * cs, m.J.neck.y - m.J.pelvis.y) * 57.3, 5, 45); r[q.hip] = m.py || r[q.hip]; r[q.v] = v; } shift(r, (i - 3) * v1 / FPS); if (i === 3) for (const s of [0, 1]) { const k = q.foot + s * 7; if (r[k] === 1 && m.foot[s].down) { r[k + 1] = ft[s][1]; r[k + 2] = clamp(ft[s][0], -0.25, 0.25); } } write9(i); } }
    fill9(4, g); m.info.lookCost = 0; if (m.mode === 'set') { loose(m); m.mix = null; } m.stay = null; m.yawLeft = wrap(heading - m.yaw); m.yawT = 0; change(m, G0 + 3); m.gen = g; m.lock = true; m.mode = 'run'; m.pend = null; m.mix = null; say(m, 'sprint', { v }); }
  function sprint9(m, stick, dt) {
    const x = stick.x || 0, z = stick.z || 0, mag = Math.hypot(x, z), v = Math.hypot(m.vx, m.vz), want = !!stick.fast && !stick.low && mag > 0.7, h = mag > 0.35 ? headOf(x, z) : 0, off = mag > 0.35 && v > 0.5 ? Math.abs(wrap(h - headOf(m.vx, m.vz))) : 0, face = Math.abs(wrap(h - m.yaw)); m.fast = want;
    if (m.gen) return sprint2(m, stick, dt, x, z, mag, off);
    m.wantT = want ? (m.wantT || 0) + dt : 0; const set = m.mode === 'set';
    const ok = want && !stick.wait9 && m.wantT > 0.03 && !m.pend && (m.foot[0].down || m.foot[1].down || v > 1.3) && (set ? m.i >= X9.fromSet && face < X9.turnIn && off < 0.7 && v > 1.2 : v < X9.stand ? face < X9.turnIn && (v < 0.4 || off < 1.2) : off < X9.off && face < 0.9 && m.since > 0.03 && !(m.mode === 'run' && m.mix));
    if (!ok) return step0(m, stick, dt); start9(m, { want: SP.top, most: SP.brake, top: SP.top }, v < X9.stand ? h : headOf(m.vx, m.vz)); hear(m, x, z, dt); return sprint2(m, stick, dt, x, z, 1, 0); }

  const bend9 = (m, u) => { const x = m.stick.lx || 0, z = m.stick.lz || 0, v = Math.hypot(m.vx, m.vz); if (m.gen.last || Math.hypot(x, z) < 0.35 || v < 1) return (m.tr || 0) * u; const e = wrap(headOf(x, z) - headOf(m.vx, m.vz)); return Math.abs(e) > 1.2 ? 0 : Math.sign(e) * Math.min(Math.abs(e), Math.max(Math.abs(m.tr || 0), Math.min(1.1, SP.grip / Math.max(3, v) * 0.55)) * u); };

  function step(m, stick, dt) { if (!WAY) return step0(m, stick, dt); sync(m); const J = (FL ? sprint9 : sprint)(m, stick, dt); if (!!m.gen !== !!m.GA) sync(m); return bank(m, J, dt); }
  function step0(m, stick, dt) {
    const x0 = stick.x || 0, z0 = stick.z || 0, low = !!stick.low, h0 = hear(m, x0, z0, dt), v = Math.hypot(m.vx, m.vz), h = headOf(m.vx, m.vz);
    const st = { x: x0, z: z0, low }, mag = Math.hypot(h0.x, h0.z), go = mag > 0.35, th = go ? headOf(h0.x, h0.z) : 0; if (!m.mode) m.mode = 'run';
    // the stick is heard at once, as ever. Only what he was in as it left is kept: if it turns out thrown back, 0.06 s later, he goes on from there and not from the stop he has begun
    const over = m.h.t > 0; if (over && !m.was) m.was = { c: m.c, i: m.i, t: m.t };
    if (m.mode === 'run') {
      if (m.pend && (!go || low || Math.abs(wrap(th - m.pend.h)) < 1.2)) { m.pend = null; m.lock = m.still = false; m.must = true; }
      if (!m.pend && !m.mix && !low && mag > 0.6 && v > T.min && faces(m) && Math.abs(wrap(th - h)) > T.back) { const w = m.was; if (w && (w.c !== m.c || Math.abs(w.i + (m.t - w.t) * FPS - m.i) > 1)) { const i = Math.round(w.i + (m.t - w.t) * FPS); if (i < w.c.n - 2) { m.info.poseCost = apart(feat(m.c.f0 + Math.floor(m.i)), feat(w.c.f0 + i)); m.info.lookCost = 0; change(m, w.c.f0 + i); } } const b = bestIn(m, m.ball ? Math.round(clamp(m.ballIn || 0, 0, T.ball) * FPS) : 0); m.pend = { h, left: b.k / 60, b, x: Math.sin(h), z: Math.cos(h) }; m.lock = m.still = true; say(m, 'ask'); }
      if (m.pend) { if (m.pend.left <= 1e-6 && !(m.h.go && Math.hypot(x0, z0) < 0.45)) { const b = m.pend.b; m.pend = null; enter(m, b); } else { m.pend.left -= dt; return live(m, { x: m.pend.x, z: m.pend.z, low }, dt); } } }   // a stick let go can spring a little past the middle: no 180 before it is well over
    if (m.mode === 'set') { const back = go && !low && Math.abs(wrap(th - m.way0)) > T.back - 0.2;
      if (!back && m.i < M180.land - T.reach * FPS) { say(m, 'early'); search(m, go ? h0 : { x: 0, z: 0 }); loose(m); m.since = 0; }
      else if (m.i >= M180.halt) { if (!back) out(m, go ? h0 : { x: 0, z: 0 }); else { m.still = false; if (m.i >= M180.lift + T.on) { say(m, 'join'); loose(m); } } } }
    if (m.yawLeft) { const E = u => u * u * (3 - 2 * u), a = m.yawT, b = m.yawT = Math.min(1, a + dt / T.turn); swing(m, m.yawLeft * (E(b) - E(a))); if (b >= 1) m.yawLeft = 0; }   // from the way he looked to the way the recording looks
    if (!over) m.was = null;
    return live(m, st, dt);
  }

  /* AHEAD, for the ball: his shoulders, knees, ankles, toes and hips t seconds on, if what he plays now plays on (an ordered 180 counts, also one he still waits for). Local: left, up, ahead of the hips' floor point. As in Ball trials C to F */
  const AK = ['shL', 'shR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'tiptoeL', 'tiptoeR', 'hipL', 'hipR'], NA = AK.length * 3, AH = new Float32Array(N * NA);
  const jointsAt = f => { const q = f * NV, d = (n, k = 1) => { const a = at[n], l = LEN[(a - 1) / 3] / (Math.hypot(V[q + a], V[q + a + 1], V[q + a + 2]) || 1) * k; return [V[q + a] * l, V[q + a + 1] * l, V[q + a + 2] * l]; }, sum = (...a) => a.reduce((u, v) => [u[0] + v[0], u[1] + v[1], u[2] + v[2]]), neg = v => v.map(x => -x), o = f * NA, put = (i, v) => { AH[o + i * 3] = v[0]; AH[o + i * 3 + 1] = v[1]; AH[o + i * 3 + 2] = v[2]; };
    const pel = [0, V[q], 0], hw = d('hipW', 0.5), chest = sum(pel, d('spine'), d('mid'), d('chest')), sw = d('shW', 0.5);
    ['L', 'R'].forEach((s, j) => { const toe = [TOE[f * 6 + j * 3], TOE[f * 6 + j * 3 + 1], TOE[f * 6 + j * 3 + 2]], hip = sum(pel, j ? neg(hw) : hw); put(j, sum(chest, j ? neg(sw) : sw)); put(2 + j, sum(hip, d('knee' + s))); put(4 + j, sum(toe, d('ankle' + s))); put(6 + j, sum(toe, d('tiptoe' + s))); put(8 + j, hip); }); };
  for (let f = 0; f < 2 * N1; f++) jointsAt(f);
  const r0 = [0, 0, 0], r1 = [0, 0, 0], ease = u => u * u * (3 - 2 * u);
  function ahead(m, t) {
    let c = m.c, i = m.i, x0 = m.x, z0 = m.z, r, left = m.yawLeft || 0, yt = m.yawT || 0, bx = m.bx, bz = m.bz, u = t; if (m.stay) u = 0;
    const go = (s) => { rootAt(c, i, r0); rootAt(c, i + s * FPS, r1); const e = left * (1 - ease(yt)), e1 = left * (1 - ease(Math.min(1, yt + s / T.turn))), w = r + e - (e + e1) / 2, cs = Math.cos(w), sn = Math.sin(w), dx = r1[0] - r0[0], dz = r1[1] - r0[1], k = S.halfBody / 0.693 * (1 - Math.pow(0.5, s / S.halfBody)); return { x: x0 + dx * cs + dz * sn + bx * k, z: z0 + dz * cs - dx * sn + bz * k, yaw: r1[2] + r + e - e1 }; };
    rootAt(c, i, r0); r = m.yaw - r0[2]; let P0, past;
    if (m.pend && t > m.pend.left) { const b = m.pend.b, a = go(Math.max(0, m.pend.left)); u = t - Math.max(0, m.pend.left); c = b.p.c; i = M180.from + b.j; x0 = a.x; z0 = a.z; { const q = (c.f0 + i) * NF, cs = Math.cos(a.yaw), sn = Math.sin(a.yaw); bx = m.vx - (F[q + 12] * cs + F[q + 13] * sn); bz = m.vz - (-F[q + 12] * sn + F[q + 13] * cs); } yt = 0; rootAt(c, i, r0); r = a.yaw - r0[2]; left = wrap(m.pend.h - b.p.way - r); }
    P0 = go(u); past = i + u * FPS > c.n - 1; if (m.gen && (m.tr || FL)) { const w = FL ? bend9(m, u) : m.tr * u, c = Math.cos(w / 2), s = Math.sin(w / 2), dx = P0.x - m.x, dz = P0.z - m.z; P0 = { x: m.x + dx * c + dz * s, z: m.z + dz * c - dx * s, yaw: P0.yaw + w }; } const cb = m.gen ? Math.cos(m.bk || 0) : 1, sb = m.gen ? Math.sin(m.bk || 0) : 0, x = P0.x, z = P0.z, yaw = P0.yaw, a = Math.cos(yaw), b = Math.sin(yaw), f = c.f0 + Math.min(c.n - 1, Math.round(i + u * FPS));
    return { x, z, yaw, down: DOWN[f], past, p(n) { const o = f * NA + AK.indexOf(n) * 3, s = AH[o] * cb + AH[o + 1] * sb, w = AH[o + 2]; return { x: x + s * a + w * b, y: AH[o + 1] * cb - AH[o] * sb, z: z - s * b + w * a }; } };
  }
  const SHIN = (() => { const p = k => [src[ix[k]] / 1e3, src[ix[k] + 1] / 1e3, src[ix[k] + 2] / 1e3], a = p('kneeL'), b = p('ankleL'); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); })();
  return { FL, X9, sync: m => WAY && sync(m), rowNow: m => m.gen && FL ? { q: Q9(), r: row(Math.floor(m.i)) } : null, SP, Str: () => STR, make, step, pure, ahead, faces, LEN: Object.fromEntries(DIR.map(([a, b], i) => [b, LEN[i]])), inside: { V, F, ROOT, DOWN, at, NV, NF, NP, ND, armRec, MW, clipOf: P.clips }, S, T, TAG, clips, N, bytes, keys: K, seconds: N1 / FPS };
};
if (typeof module !== 'undefined') module.exports = ManOf;
