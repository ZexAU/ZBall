  // a-set.js : the set move inside Trial A's man. It is pasted into man.js by a-patch.js and sees everything in there (F, V, ROOT, TOE, DOWN, search, change, draw ...).
  //   Man.make({ way: 'A' | 'B' | 'C' });  Man.step(m, { x, z, crouch }, dt)
  // Way in (all three): thrown back at a jog, the piece that plays runs on (at most 0.4 s) to the moment that fits the set move best, over the left or the right foot; then the set move plays, no search.
  // Before 15 %:  A  the leg finishes as a step of a jog the old way, then the search hears the stick.   B  the search hears it at once.   C  the landing of the leg that is out is worked out towards a recorded landing that leads the stick's way.
  // From 70 %:    A  the search picks what comes next, old and new are mixed for 0.25 s, the feet are not held.   B  the search picks, the leftover dies out, feet held (Trial A's own way of changing).   C  as before 15 %: the next landing is worked out.
  const SET = { early: 0.15, late: 0.7, wait: 24, fade: 0.25, gap: 0.08, min: 2.8, push: 9, lean: 0, small: false };
  const setClip = [0, 1].map(mir => clips.find(c => c.id === 'set_m1' && c.mir === mir)), low = clips.find(c => c.id === 'crouch'), ready = clips.find(c => c.ready), MK = MARKS.set_m1, headOf = (x, z) => Math.atan2(x, z);
  const POSE = (a, b, wf) => { let c = 0, d; for (let k = 0; k < 6; k++) { d = a[k] - b[k]; c += wf * S.wFoot * d * d; } for (let k = 6; k < 12; k++) { d = a[k] - b[k]; c += wf * S.wFootV * 0.25 * d * d; } d = a[14] - b[14]; c += S.wHip * d * d; for (let k = 16; k < 18; k++) { d = a[k] - b[k]; c += S.wLean * d * d; } for (let k = 18; k < 24; k++) { d = a[k] - b[k]; c += S.wHand * d * d; } return c; };
  const feat = g => F.subarray(g * NF, g * NF + NF), local = (m, x, z, y = m.yaw) => { const c = Math.cos(y), s = Math.sin(y); return [x * c - z * s, x * s + z * c]; }, world = (x, z, y) => { const c = Math.cos(y), s = Math.sin(y); return [x * c + z * s, -x * s + z * c]; };
  const say = (m, e, x) => (m.says = m.says || []).push(Object.assign({ t: m.t, e }, x));
  function swing(m, t) { const o = m.foot[0].down ? m.foot[0] : m.foot[1].down ? m.foot[1] : m, c = Math.cos(t), s = Math.sin(t), x = m.x - o.x, z = m.z - o.z; m.x = o.x + x * c + z * s; m.z = o.z - x * s + z * c; m.yaw += t; }   // turned round the foot he stands on
  const share = SET.share = m => m.mode === 'set' ? (m.i - MK.from) / (MK.to - MK.from) : null;

  function bestIn(m) {   // when, and over which foot
    let b = null; const f = m.c.f0 + Math.floor(m.i), most = Math.min(SET.wait, m.c.n - 2 - Math.floor(m.i)); for (let k = 0; k <= Math.max(0, most); k++) for (const mir of [0, 1]) for (let j = -8; j <= 2; j += 2) { const c = POSE(feat(Math.min(f + k, m.c.f0 + m.c.n - 1)), feat(setClip[mir].f0 + MK.from + j), 1) + 3 * k / 60 + 1.5 * Math.max(0, -j) / 60; if (!b || c < b.c) b = { c, k, mir, j }; } return b; }
  function enter(m, p) { const c = setClip[p.mir], g = c.f0 + MK.from + p.j, h = headOf(m.vx, m.vz), e = feat(g), y = h - headOf(e[12], e[13]); m.way0 = h; m.yawLeft = wrap(y - m.yaw); change(m, g); Object.assign(m, { mode: 'set', lock: true, still: true, plant: p.mir, gone: undefined }); say(m, 'in', { foot: p.mir ? 'R' : 'L', fit: p.c }); }
  const loose = m => { m.mode = 'run'; m.lock = m.still = false; m.yawLeft = 0; m.searched = 0; };

  // A: a plain mix of the old piece, playing on, and the new one
  function fadeFrom(m, old, i) { m.fd = { t: 0, c: old, i, feet: m.foot.map(o => [o.x, o.y, o.z]) }; m.foot.forEach(o => { o.down = false; }); }
  function fadeOff(m, f1, dt) { const d = m.fd; d.t += dt; const w = Math.min(1, d.t / SET.fade), g = d.c.f0 + Math.min(d.c.n - 1.001, d.i + d.t * FPS); for (let k = 0; k < NV; k++) { m.off[k] = (1 - w) * (lerpAt(V, NV, g, k) - lerpAt(V, NV, f1, k)); m.ov[k] = 0; } d.w = w; if (w >= 1) d.end = true; }
  // the feet while a fade or a planned step has them
  function ownFoot(m, o, s, rx, ry, rz, dt, J) {
    if (m.fd) { const w = m.fd.w || 0, a = m.fd.feet[s]; o.x = a[0] + (rx - a[0]) * w; o.y = a[1] + (ry - a[1]) * w; o.z = a[2] + (rz - a[2]) * w; o.down = false; o.ox = o.x - rx; o.oy = o.y - ry; o.oz = o.z - rz; o.vx = o.vy = o.vz = 0; o.wx = o.wy = o.wz = 0; return o; }
    const p = m.plan; if (s === p.s) { const u = Math.min(1, p.t / p.T + 1e-9), w = clamp((u - 0.04) / 0.96, 0, 1), e = w * w * (3 - 2 * w), far = Math.hypot(p.to[0] - p.from[0], p.to[2] - p.from[2]), nx = p.from[0] + (p.to[0] - p.from[0]) * e, nz = p.from[2] + (p.to[2] - p.from[2]) * e, ny = p.from[1] + (p.to[1] - p.from[1]) * e + Math.min(0.15, 0.04 + 0.12 * far) * Math.sin(Math.PI * e); o.wx = (nx - o.x) / dt; o.wz = (nz - o.z) / dt; o.wy = (ny - o.y) / dt; o.x = nx; o.y = ny; o.z = nz; o.down = false; if (u >= 1) { o.down = true; o.own = false; o.ox = o.x - rx; o.oz = o.z - rz; o.oy = o.y - ry; J.falls.push({ s: s ? -1 : 1, x: o.x, z: o.z, yaw: 0 }); } return o; }
    if (p.stand0 && !p.off && Math.hypot(o.x - m.x, o.z - m.z) < 0.8) { o.down = true; o.up = 0; o.oy *= Math.pow(0.5, dt / 0.03); o.y = p.y0 + (ry - p.y0) * Math.min(1, p.t / p.T) * (p.keep ? 1 : 0); o.ox = o.x - rx; o.oz = o.z - rz; o.oy = o.y - ry; return o; }   // the foot that pushes stays, till the leg is out of length
    if (!p.stand0 && !p.off) { p.off = true; const l = 7; o.ox = o.x - rx; o.oz = o.z - rz; o.oy = o.y - ry; o.vx = clamp((o.wx || 0) - p.v0[0], -l, l); o.vz = clamp((o.wz || 0) - p.v0[1], -l, l); o.vy = 0; }   // it was in the air already: from where it is, on into the new piece
    if (o.down) { p.off = true; o.down = false; o.ox = o.x - rx; o.oz = o.z - rz; o.oy = o.y - ry; o.vx = o.vy = o.vz = 0; } return null; }

  // C: the landing of foot s worked out. The recorded landings of that foot are looked through for one that leads where the stick wants him, that he can turn and speed up to in the time, and that looks like him
  const LAND = [[], []]; for (const c of clips) for (let i = 12; i < c.n - 24; i++) { const f = c.f0 + i; if (OK[f]) for (const s of [0, 1]) if (DOWN[f] >> s & 1 && !(DOWN[f - 1] >> s & 1)) LAND[s].push(f); }
  function planTo(m, s, st, T0) {
    const now = m.c.f0 + Math.floor(m.i), v0 = [m.vx, m.vz], other = m.foot[1 - s], stop = Math.hypot(st.x, st.z) < 0.1, dirn = headOf(st.x, st.z), Q0 = Float32Array.from(feat(now)); let b = null;
    for (const T of T0) for (const g of LAND[s]) { const e = feat(g), vl = Math.hypot(e[12], e[13]); let y1; if (stop) { if (Math.hypot(e[NP + 12], e[NP + 13]) > 0.9) continue; y1 = vl > 0.4 && Math.hypot(...v0) > 0.8 ? headOf(...v0) - headOf(e[12], e[13]) : m.yaw; } else { if (Math.hypot(e[NP + 12], e[NP + 13]) < 1.6) continue; y1 = dirn - headOf(e[NP + 12] - e[NP + 4] * 0.5, e[NP + 13] - e[NP + 5] * 0.5); }
      const dy = wrap(y1 - m.yaw), vg = world(e[12], e[13], y1); let dx = vg[0] - v0[0], dz = vg[1] - v0[1]; const need = Math.hypot(dx, dz) / T, k = Math.min(1, SET.push / (need || 1)); const v1 = [v0[0] + dx * k, v0[1] + dz * k], pT = [m.x + (v0[0] + v1[0]) / 2 * T, m.z + (v0[1] + v1[1]) / 2 * T], tl = world(e[s * 3], e[s * 3 + 2], y1), to = [pT[0] + tl[0], e[s * 3 + 1], pT[1] + tl[1]], o = m.foot[s], go = Math.hypot(to[0] - o.x, to[2] - o.z);
      const over = Math.max(0, need - SET.push), reach = Math.max(0, go / T - 5), turnV = Math.max(0, Math.abs(dy) / T - 6), side = (to[0] - other.x) * Math.cos(y1) - (to[2] - other.z) * Math.sin(y1), crossed = Math.max(0, 0.02 + side * (s ? 1 : -1));   // left is +x of his own frame
      const c = POSE(Q0, feat(Math.max(clips[CLIP[g]].f0, g - Math.round(T * FPS))), 0.15) + 0.35 * over * over + 0.3 * reach * reach + 0.5 * dy * dy + 0.4 * turnV * turnV + 25 * crossed * crossed + (RUN[CLIP[g]] || clips[CLIP[g]].p102 ? 0 : 0.6) + (stop ? 0 : S.wOut * OUT[g]) + 3 * T + (WALK[CLIP[g]] && !stop ? 2 : 0); if (!b || c < b.c) b = { c, g, T, y1, v1, pT, to }; }
    return b; }
  function planStart(m, s, b, extra) { const o = m.foot[s], p = m.foot[1 - s]; m.plan = Object.assign({ s, t: 0, T: Math.max(8, Math.round(b.T * 120)) / 120, g: b.g, x0: m.x, z0: m.z, v0: [m.vx, m.vz], v1: b.v1, pT: b.pT, y0: m.yaw, dy: b.dy === undefined ? wrap(b.y1 - m.yaw) : b.dy, to: b.to, from: [o.x, o.y, o.z], old: m.c, oi: m.i, stand0: p.down, y: 0, y0f: p.y, off0: Float32Array.from(m.off), d0: null }, extra); m.plan.y0 = m.yaw; m.plan.y0foot = p.y; m.mode = 'plan'; m.plan.yaw0 = m.yaw; m.plan.y0 = p.y; }
  function planStep(m, dt) {
    const p = m.plan; p.t += dt; m.t += dt; m.since = 0; m.stick.t += dt; m.info = { rate: 1 }; m.changed = false; const u = Math.min(1, p.t / p.T + 1e-9), T = p.T, u2 = u * u, u3 = u2 * u, e = u * u * (3 - 2 * u), h = (a, b, va, vb) => (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * T * va + (3 * u2 - 2 * u3) * b + (u3 - u2) * T * vb, dh = (a, b, va, vb) => ((6 * u2 - 6 * u) * a + (6 * u - 6 * u2) * b) / T + (3 * u2 - 4 * u + 1) * va + (3 * u2 - 2 * u) * vb;
    m.x = h(p.x0, p.pT[0], p.v0[0], p.v1[0]); m.z = h(p.z0, p.pT[1], p.v0[1], p.v1[1]); m.vx = dh(p.x0, p.pT[0], p.v0[0], p.v1[0]); m.vz = dh(p.z0, p.pT[1], p.v0[1], p.v1[1]); { const q = Math.min(1, u * 1.25); m.yaw = p.yaw0 + p.dy * q * q * (3 - 2 * q); }
    const c = clips[CLIP[p.g]], q = p.still ? p.g : Math.max(c.f0, p.g - (T - p.t) * FPS); m.c = c; m.i = Math.min(c.n - 1.001, q - c.f0); const f = c.f0 + m.i, old = p.old.f0 + Math.min(p.old.n - 1.001, p.oi + p.t * FPS); for (let k = 0; k < NV; k++) { m.off[k] = (1 - e) * (lerpAt(V, NV, old, k) + p.off0[k] * Math.pow(0.5, p.t / 0.07) - lerpAt(V, NV, f, k)); m.ov[k] = 0; }
    m.J = draw(m, f, dt);
    if (u >= 1) { const e1 = feat(p.g), vg = world(e1[12], e1[13], m.yaw); m.bx = p.still ? 0 : p.v1[0] - vg[0]; m.bz = p.still ? 0 : p.v1[1] - vg[1]; m.plan = null; m.off.fill(0); m.dx = m.dz = 0; say(m, 'landed'); if (p.hold) { m.mode = 'hold'; m.lock = m.still = true; } else loose(m); }
    return m.J; }
  function planStill(m, s, c, i) {   // to a picture he stays in: over the foot that stands
    const g = c.f0 + i, o = m.foot[1 - s], y1 = m.yaw, tl = world(TOE[g * 6 + (1 - s) * 3], TOE[g * 6 + (1 - s) * 3 + 2], y1), pT = [o.x - tl[0], o.z - tl[1]], fr = world(TOE[g * 6 + s * 3], TOE[g * 6 + s * 3 + 2], y1), T = clamp(0.3 + 0.35 * Math.hypot(pT[0] - m.x, pT[1] - m.z), 0.3, 0.5); return { T, g, y1, v1: [0, 0], pT, to: [pT[0] + fr[0], TOE[g * 6 + s * 3 + 1], pT[1] + fr[1]] }; }

  function outLate(m, st, crouch) {
    const old = m.c, i = m.i, go = Math.hypot(st.x, st.z) > 0.1, free = 1 - m.plant; say(m, 'out', { pct: share(m), kind: crouch ? 'crouch' : go ? 'go' : 'stop', speed: Math.hypot(m.vx, m.vz) });
    if (m.way === 'C') { const b = crouch ? planStill(m, free, low, 2) : go ? planTo(m, free, st, [0.24, 0.3, 0.36, 0.42]) : planStill(m, free, ready, 20); say(m, 'next', { clip: clips[CLIP[b.g]].id, at: (b.g - clips[CLIP[b.g]].f0) / FPS + clips[CLIP[b.g]].from, cost: b.c, T: b.T }); planStart(m, free, b, { hold: crouch, still: !go, keep: !go }); return true; }
    if (crouch) { change(m, low.f0 + 2); m.mode = 'hold'; m.lock = m.still = true; m.yawLeft = 0; } else { search(m, st); loose(m); m.since = 0; } say(m, 'next', { clip: m.c.id, at: m.c.from + m.i / FPS, cost: m.info.cost }); if (m.way === 'A') fadeFrom(m, old, i); return false; }
  function outEarly(m, st) {
    const go = Math.hypot(st.x, st.z) > 0.1; say(m, 'early', { pct: share(m), kind: go ? 'go' : 'stop', speed: Math.hypot(m.vx, m.vz) });
    if (m.way === 'C') { const b = planTo(m, m.plant, st, [0.16, 0.2, 0.24, 0.3]); if (b) { say(m, 'next', { clip: clips[CLIP[b.g]].id, cost: b.c, T: b.T }); planStart(m, m.plant, b, {}); return true; } }
    if (m.way === 'A') { const o = { x: Math.sin(m.way0), z: Math.cos(m.way0) }; search(m, o); loose(m); m.mode = 'finish'; m.fin = { s: m.plant, t: 0, x: o.x, z: o.z }; return false; }
    search(m, st); loose(m); m.since = 0; return false; }

  function step(m, stick, dt) {
    if (!m.mode) { m.mode = 'run'; m.way = m.way || 'B'; } let x = stick.x || 0, z = stick.z || 0; const mag = Math.hypot(x, z), on = mag > 0.35, crouch = !!stick.crouch; let st = { x, z };
    if (on) { m.last = st; m.off0 = 0; } else if (m.mode === 'set' && !crouch && m.last && (m.off0 = (m.off0 || 0) + dt) < SET.gap) st = m.last;   // a stick on its way over passes the middle
    const go = Math.hypot(st.x, st.z) > 0.35, th = go ? headOf(st.x, st.z) : 0; let J;
    if (m.fd && m.fd.end) { m.fd = null; m.foot.forEach(o => { o.free = 0; }); }
    if (m.hit) { const h = m.hit, big = Math.hypot(h.x, h.z) > 0.7; m.hit = null; m.vx += h.x; m.vz += h.z; m.bx += h.x; m.bz += h.z; say(m, 'hit', { pct: share(m), gave: big }); if (big && m.mode === 'set') { search(m, st); loose(m); m.since = 0; } }
    if (m.mode === 'run') {
      const v = Math.hypot(m.vx, m.vz), h = headOf(m.vx, m.vz); if (m.pend && (!go || Math.abs(wrap(th - m.pend.h)) < 1.2)) { m.pend = null; m.lock = m.still = false; }
      if (!m.pend && go && mag > 0.7 && !m.fd && v > SET.min && Math.abs(wrap(th - h)) > 2.4) { const b = bestIn(m); m.pend = { h, left: b.k / 60, b, x: Math.sin(h), z: Math.cos(h), t: 0 }; m.lock = m.still = true; say(m, 'ask', { wait: b.k / 60, fit: b.c }); }
      if (m.pend) { if (m.pend.left <= 1e-6) { const p = m.pend; m.pend = null; enter(m, p.b); } else { m.pend.left -= dt; return stepA(m, { x: m.pend.x, z: m.pend.z }, dt); } } }
    if (m.mode === 'finish') { m.fin.t += dt; if ((m.fin.t > 0.05 && m.foot[m.fin.s].down) || m.fin.t > 0.35) m.mode = 'run'; else return stepA(m, m.fin, dt); }
    if (m.mode === 'set') { if (mag > 0.35) m.gone = undefined; else if (m.gone === undefined) m.gone = share(m); const p = share(m), back = go && !crouch && Math.abs(wrap(th - m.way0)) > 2.4;
      if (!back && !crouch && (p <= SET.early + 1e-6 || (!go && m.gone !== undefined && m.gone <= SET.early))) outEarly(m, go ? st : { x: 0, z: 0 });
      else if (p >= SET.late && !back) outLate(m, go && !crouch ? st : { x: 0, z: 0 }, crouch);
      else { if (p >= SET.late) m.still = false; if (m.i >= MK.join - 1) { say(m, 'join', { speed: Math.hypot(m.vx, m.vz) }); loose(m); } } }
    if (m.mode === 'plan') return planStep(m, dt);
    if (m.mode === 'hold') { m.i = 2; m.bx = m.bz = 0; if (!crouch) { search(m, st); loose(m); } else { J = stepA(m, { x: 0, z: 0 }, 1e-9 + dt); m.i = 2; return J; } }
    if (m.yawLeft) { const k = Math.min(1, dt / 0.06) * m.yawLeft; m.yawLeft -= k; if (Math.abs(m.yawLeft) < 1e-4) m.yawLeft = 0; swing(m, k); }
    return stepA(m, m.mode === 'set' ? { x: st.x, z: st.z } : { x, z }, dt); }
