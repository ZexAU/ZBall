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
