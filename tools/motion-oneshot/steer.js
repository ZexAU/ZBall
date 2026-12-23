// steer.js: our man sent along a real player's own path at his own speed (M188). It only holds the stick: body.js moves him and motion.js draws him, both untouched.
//   const run = Steer.follow(frames, kind)   kind: { side: a slide in the L2 stance, pivot: 1 right | -1 left }
//          path: seconds his path is smoothed over (0.22; the steered real player gets 0.75, one stride: his own sway is in the recording that draws him, and the game's body has none)
//   Steer.track(run, n)   his joints at each of the n pictures;   Steer.flip(n)   the stick thrown from 45 degrees left to 45 right every 0.6 s, at a jog, as a person plays a zig zag
//   Steer.track(run, n, who)   who: who draws him, real-man.js in motion.js's place (M190);   Steer.by(stick), Steer.straight(v)   a run by hand
//   run.men[0], run.step(dt), run.t (0 = the capture's first picture). Before that he has 1.5 s on the same line, so that his steps are settled.
'use strict';
const Steer = (() => {
  const node = typeof module !== 'undefined', B_ = node ? require('./body.js') : Body, M = node ? require('./real-measure.js') : RealMeasure, Mo_ = node ? require('./motion.js') : Motion, F = 120;
  function plan(T, k = {}) {
    const n = T.length, px = T.map(J => J.pelvis.x), pz = T.map(J => J.pelvis.z);
    const w = k.path || 0.22, x = M.line(px, w), z = M.line(pz, w), at = (v, i) => v[Math.max(0, Math.min(n - 1, i))], vx = x.map((_, i) => (at(x, i + 1) - at(x, i - 1)) * F / (i && i < n - 1 ? 2 : 1)), vz = z.map((_, i) => (at(z, i + 1) - at(z, i - 1)) * F / (i && i < n - 1 ? 2 : 1));
    const hy = M.unwrap(T.map(J => Math.atan2(-(J.hipL.z - J.hipR.z), J.hipL.x - J.hipR.x))), cy = T.map(J => Math.atan2(-(J.shL.z - J.shR.z), J.shL.x - J.shR.x)), face = M.smooth(hy.map((v, i) => v + M.wrap(cy[i] - v) / 2), k.pivot ? 0.12 : 0.35);
    return { n, x, z, vx, vz, face };
  }
  function follow(T, k = {}) {
    const p = plan(T, k), pre = 1.5, v0 = Math.hypot(p.vx[0], p.vz[0]), roll = v0 > 0.4 && !k.pivot, B = B_.make({ H: 1.9, W: 1.9 * 1.06, x: p.x[0] - (roll ? p.vx[0] * pre : 0), z: p.z[0] - (roll ? p.vz[0] * pre : 0), vx: roll ? p.vx[0] : 0, vz: roll ? p.vz[0] : 0, yaw: k.side || k.pivot || !roll ? p.face[0] : Math.atan2(p.vx[0], p.vz[0]) });
    const want = t => { if (t < 0) return roll ? { x: p.x[0] + p.vx[0] * t, z: p.z[0] + p.vz[0] * t, vx: p.vx[0], vz: p.vz[0], f: p.face[0], i: 0 } : { x: p.x[0], z: p.z[0], vx: 0, vz: 0, f: p.face[0], i: 0 }; const i = Math.min(p.n - 1, Math.round(t * F)); return { x: p.x[i], z: p.z[i], vx: p.vx[i], vz: p.vz[i], f: p.face[i], i }; };
    if (k.pivot) { const f = T[0]['toe' + (k.pivot > 0 ? 'R' : 'L')]; B.pivot = { foot: k.pivot, x: f.x, z: f.z, yaw: B.yaw }; B.hold = true; }
    const run = { men: [B], plan: p, t: -pre, off: 0, step(dt) {
      const w = want(this.t + dt);
      if (k.pivot) {   // the foot stays, the body goes where the real one's went as far as the game lets it (0.45 m from the foot), facing where he faced
        const pv = B.pivot, s = B.H / 1.9; let dx = w.x - pv.x, dz = w.z - pv.z; const d = Math.hypot(dx, dz) || 1e-6, r = Math.max(0.1 * s, Math.min(B_.P.pivotRadius * s, d)); dx *= r / d; dz *= r / d; const nx = pv.x + dx, nz = pv.z + dz; B.vx = (nx - B.x) / dt; B.vz = (nz - B.z) / dt; const m = Math.hypot(B.vx, B.vz); if (m > 6) { B.vx *= 6 / m; B.vz *= 6 / m; } B.x += B.vx * dt; B.z += B.vz * dt; B.yaw = pv.yaw = w.f; B.t += dt;
      } else {
        const gx = w.vx + 3 * (w.x - B.x), gz = w.vz + 3 * (w.z - B.z), sp = Math.hypot(gx, gz);
        const c = sp > 0.12 ? { x: gx / sp, z: gz / sp, walk: sp, ball: false } : {}; if (k.side) { c.crouch = 1; c.face = w.f; } B_.step(B, c, dt); }
      this.t += dt; if (this.t > 0) this.off = Math.max(this.off, Math.hypot(w.x - B.x, w.z - B.z)); } };
    return run;
  }
  const copy = J => { const o = Object.assign({}, J), f = J.feet; o.feet = {}; for (const s of [1, -1]) o.feet[s] = { s, st: f[s].st, yaw: f[s].yaw }; o.falls = J.falls.map(f => Object.assign({}, f)); return o; };
  function track(run, n, who) { const Mo = who || Mo_; const B = run.men[0], O = []; O.at = []; Mo.pose(B, 1 / F); while (O.length < n) { run.step(1 / F); const J = Mo.pose(B, 1 / F); if (run.t >= -1e-6) { O.push(copy(J)); O.at.push({ H: B.H, x: B.x, z: B.z, yaw: B.yaw, v: Math.hypot(B.vx, B.vz) }); } } return O; }
  function flip() { const B = B_.make({ z: -8 }); return { men: [B], t: -1.5, off: 0, step(dt) { const a = this.t < 0 ? 0 : (Math.floor(this.t / 0.6) % 2 ? -1 : 1) * Math.PI / 4; B_.step(B, { x: Math.sin(a), z: Math.cos(a) }, dt); this.t += dt; } }; }
  // stick(t) gives { x, z, walk }: any run by hand; straight(v): straight on at v
  function by(stick, o = {}) { const B = B_.make(Object.assign({ z: -8 }, o)); return { men: [B], t: -1.5, off: 0, step(dt) { B_.step(B, Object.assign({ ball: false }, stick(this.t, B)), dt); this.t += dt; } }; }
  const straight = v => by(() => ({ x: 0, z: 1, walk: v }), { vz: v });
  // a start, a stop, the turn round: not led along the clip's path but steered as a person would, by a push, a letting go, a pull back (M191), so timed that picture i of it is picture i of the clip:
  // at (seconds of the clip): the first foot leaves the floor (start), the braking or turning landing (stop, back).  v: how fast he goes before or after.  who: real-man.js
  // GO: [when, how fast, and the seconds of the clip that are measured]
  const GO = { start: { '104_06': [0.7, 3.1, 0.6, 2.4], '104_08': [0.78, 3.3, 0.7, 2.4], '143_42': [2.17, 3, 2.0, 3.8] }, stop: { '127_20': [0.59, 4.2, 0.25, 1.75], '127_18': [0.60, 3.9, 0.25, 1.75], '16_08': [0.59, 3.6, 0.25, 1.75] }, back: { '143_42': [3.79, 3, 3.7, 6.4] } };
  function go(kind, at, v, who, lot) {
    const mk = (t0, first) => { const r = by(kind === 'start' ? t => t < t0 ? {} : { x: 0, z: 1, walk: v } : t => t < t0 ? { x: 0, z: 1, walk: v } : kind === 'stop' ? {} : { x: 0, z: -1, walk: v }, kind === 'start' ? {} : { vz: v }); if (lot) r.men[0].lot = lot; return r; };
    if (kind === 'start') return mk(at - 0.215);
    let best = null; const want = kind === 'stop' ? 'stops' : 'turns'; for (let k = 0; k < 60; k++) { const t0 = at - 0.6 + k / 100, r = mk(t0), B = r.men[0]; who.pose(B, 1 / F); let hit = null; while (r.t < at + 0.3 && hit === null) { r.step(1 / F); const J = who.pose(B, 1 / F), s = B.rm.N || B.rm.A; if (s.t === 'cut' && s.c.kind === want && J.falls.length) hit = r.t; } if (hit !== null && (!best || Math.abs(hit - at) < best[0] - 1e-9)) best = [Math.abs(hit - at), t0]; }
    return mk(best[1]);
  }
  return { follow, go, GO, plan, track, flip, by, straight };
})();
if (typeof module !== 'undefined') module.exports = Steer;
