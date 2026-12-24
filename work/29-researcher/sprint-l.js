  /* THE SPRINT. R2 (stick.fast) held and the stick well over: from a run of SP.from he goes over into the written strides, at the moment of them that fits his body best, speeds up as a man does, and holds SP.top.
     Out of it: R2 let go, he eases off to a run and the search takes over; the stick let go or thrown to the side, he brakes first. The search and the 180 get him at SP.out, a speed the recordings know */
  const CYC = typeof SPRINT_CYCLE !== 'undefined' ? SPRINT_CYCLE : require('./cycle-data.js');
  /*STRIDE*/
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
    if (mag < 0.35) { want = 3.4; why = 'stop'; } else if (off > SP.bend) { want = 3.4; why = 'turn'; } else if (!stick.fast || stick.low) { want = 4.6; most = SP.ease; why = 'ease'; }
    g.t = why === g.why ? (g.t || 0) + dt : 0; g.why = why; const now = why && g.t < 0.05 ? g.last || '' : why; if (now !== g.last && (g.t >= 0.05 || !why)) { g.last = now; }
    if (g.last !== why && why) { want = g.want; most = g.most; } if (want !== g.want || SP.top !== g.top) { g.want = want; g.most = most; g.top = SP.top; anew(m, g); } else if (m.i > SP.keep) anew(m, g);
    if (g.last && v <= (g.last === 'ease' ? SP.easeOut : SP.out)) { leaveSprint(m, { x, z }, g.last); return step0(m, stick, dt); }
    const h = headOf(m.vx, m.vz), st = g.last && g.last !== 'ease' ? { x: Math.sin(h), z: Math.cos(h) } : { x, z }; if (m.yawLeft) { const E = u => u * u * (3 - 2 * u), a = m.yawT, b = m.yawT = Math.min(1, a + dt / 0.25); swing(m, m.yawLeft * (E(b) - E(a))); if (b >= 1) m.yawLeft = 0; }
    if (!m.mode) m.mode = 'run'; hear(m, x, z, dt); return live(m, st, dt); }
  // he leans into a bend: all of him turned round the line he runs on, at the floor
  function bank(m, J, dt) { const v = Math.hypot(m.vx, m.vz), w = m.gen ? clamp((m.info.turn || 0) * v / 9.81, -0.8, 0.8) * SP.bank : 0; m.tr = m.gen ? (m.tr || 0) + ((m.info.turn || 0) - (m.tr || 0)) * (1 - Math.pow(0.5, dt / 0.1)) : 0; m.bk1 = (m.bk1 || 0) + (w - (m.bk1 || 0)) * (1 - Math.pow(0.5, dt / 0.09)); m.bk = (m.bk || 0) + (m.bk1 - (m.bk || 0)) * (1 - Math.pow(0.5, dt / 0.09)); if (Math.abs(m.bk) < 1e-4) return J; const c = Math.cos(m.bk), s = Math.sin(m.bk), lx = Math.cos(m.yaw), lz = -Math.sin(m.yaw), K = {}; for (const k in J) { const p = J[k]; if (p && p.x !== undefined && p.y !== undefined) { const l = (p.x - m.x) * lx + (p.z - m.z) * lz, y = p.y, l2 = l * c + y * s, y2 = Math.max(k.startsWith('t') || k.startsWith('h') && k.startsWith('heel') ? 0.02 : 0, y * c - l * s); K[k] = v3(p.x + (l2 - l) * lx, y2, p.z + (l2 - l) * lz); } else K[k] = p; } return K; }
