// body.js: the sandbox's stand-in for the game. It moves a body as src/player.js, src/movereal.js, src/pivot.js and src/finishing.js do for the man on the
// ball (Realistic movement, a 75 body), with the numbers of src/tuning.js, and fills in the state that Motion.pose reads. It knows nothing of legs or feet.
// The drills (scripted sticks) are at the bottom. In the game none of this file is needed: the game is the body.
'use strict';
const Body = (() => {
  const P = { jogSpeed: 4.5, sprintSpeed: 7, dribble: 0.9, accel: 38, sprintAccel: 9, decel: 50, sprintDecel: 0.7, turnRate: 16, realDecel: 6, realGrip: 10, realCutMin: 40, realRevAngle: 120, realPlantSpeed: 2,
    realCut45: 0.2, realCut90: 0.27, realTurn180: 0.45, realKeep45: 0.8, realKeep90: 0.5, realKeep180: 0.1, realEntry90: 5, realTurnSpeed: 3, jumpSpeed: 4.6, gravity: 9.81, pivotRadius: 0.45, pivotCross: 0.2, pivotStepSpeed: 2.2, finGatherBrake: 0.3 };
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), L = (a, b, u) => a + (b - a) * clamp(u, 0, 1), D2 = Math.PI / 180;
  const make = o => Object.assign({ H: 1.9, W: 1.9 * 1.06, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, grounded: true, plant: null, pivot: null, gather: null, hold: false, decel: P.realDecel, t: 0, mem: null }, o);
  function plantFor(ang) {
    return { dur: ang <= 90 ? L(P.realCut45, P.realCut90, (ang - 45) / 45) : L(P.realCut90, P.realTurn180, (ang - 90) / 90), keep: ang <= 90 ? L(P.realKeep45, P.realKeep90, (ang - 45) / 45) : L(P.realKeep90, P.realKeep180, (ang - 90) / 90),
      entry: ang <= 45 ? 99 : ang <= 90 ? L(2.5 * P.realEntry90, P.realEntry90, (ang - 45) / 45) : ang < P.realRevAngle ? L(P.realEntry90, P.realTurnSpeed, (ang - 90) / (P.realRevAngle - 90)) : P.realTurnSpeed };
  }
  const angOf = (ax, az, bx, bz) => Math.abs(wrap(Math.atan2(ax, az) - Math.atan2(bx, bz))) / D2;
  function plantDown(B, R) { const out = Math.hypot(B.vx, B.vz) * R.keep; R.phase = 'plant'; R.t = 0; R.vin = { x: B.vx, z: B.vz }; R.vout = { x: R.ux * out, z: R.uz * out }; }
  // src/movereal.js realStep: true while a plant or its braking steps hold the body
  function cutStep(B, tx, tz, dt) {
    const sp = Math.hypot(B.vx, B.vz), tl = Math.hypot(tx, tz); let R = B.plant;
    if (R && R.phase === 'brake') {
      if (tl < 0.5 || (sp > 0.3 && angOf(tx, tz, B.vx, B.vz) < P.realCutMin)) B.plant = R = null;
      else { R.ux = tx / tl; R.uz = tz / tl; const ang = sp > 0.3 ? angOf(tx, tz, B.vx, B.vz) : R.ang; Object.assign(R, plantFor(ang), { ang }); const ns = Math.min(sp, Math.max(R.entry, sp - P.realDecel * dt)); if (sp > 1e-6) { B.vx *= ns / sp; B.vz *= ns / sp; } if (ns <= R.entry + 1e-6) plantDown(B, R); return true; }
    }
    if (R && R.phase === 'plant') { R.t += dt; const u = Math.min(1, R.t / R.dur), s = u * u * (3 - 2 * u); B.vx = R.vin.x + (R.vout.x - R.vin.x) * s; B.vz = R.vin.z + (R.vout.z - R.vin.z) * s; if (u >= 1) B.plant = null; return true; }
    if (sp > P.realPlantSpeed && tl > 0.5) { const ang = angOf(tx, tz, B.vx, B.vz); if (ang > P.realCutMin) { R = B.plant = Object.assign({ phase: 'brake', ang, ux: tx / tl, uz: tz / tl, t: 0 }, plantFor(ang)); if (sp <= R.entry) plantDown(B, R); return true; } }
    return false;
  }
  // src/pivot.js
  const sc = B => B.H / 1.9;
  function pivotClamp(B, n) {
    const pv = B.pivot, s = sc(B), lo = 0.1 * s, hi = P.pivotRadius * s, rx = -Math.cos(B.yaw), rz = Math.sin(B.yaw); let dx = n.x - pv.x, dz = n.z - pv.z;
    const ring = () => { const d = Math.hypot(dx, dz); if (d < 1e-6) { dx = -rx * pv.foot * lo; dz = -rz * pv.foot * lo; } else if (d > hi) { dx *= hi / d; dz *= hi / d; } else if (d < lo) { dx *= lo / d; dz *= lo / d; } };
    ring(); const over = (dx * rx + dz * rz) * pv.foot - P.pivotCross * s; if (over > 0) { dx -= rx * pv.foot * over; dz -= rz * pv.foot * over; ring(); } return { x: pv.x + dx, z: pv.z + dz };
  }
  function setPivot(B, foot) { const h = 0.16 * sc(B); B.pivot = { foot, x: B.x - Math.cos(B.yaw) * foot * h, z: B.z + Math.sin(B.yaw) * foot * h, yaw: B.yaw }; }
  const strideTime = (v, H) => { const f = (s, h) => { const l = 0.53 * h, q = s / Math.sqrt(9.81 * l); return (0.744 + 0.068 * q + 0.0407 * q * q) * Math.sqrt(9.81 / l); }; return 0.251 * f(6.7, 1.8) / f(v, H); };   // src/finishing.js finStrideTime

  // One 120 Hz step. c: { x, z: the stick in the world (0..1), sprint, walk: top speed instead of a jog, jump, finish, pivot: +1 right | -1 left | 0, face: a facing to hold, crouch }
  function step(B, c, dt) {
    if (B.rm && B.rm.drive && !B.rm.off) { c = B.rm.drive(B, c, dt); if (!c) { B.t += dt; return B; } }   // the real player under the stick (real-man.js, M191): in a start, a stop and a turn his steps carry the body, and a jog hears of a change when his step lets it
    B.t += dt; const sp = Math.hypot(B.vx, B.vz); let wx = c.x || 0, wz = c.z || 0; const m = Math.hypot(wx, wz); if (m > 1) { wx /= m; wz /= m; }
    B.crouch = c.crouch || 0; B.hold = !!(B.pivot || B.gather || c.hold || (!B.grounded && B.held));
    const top = c.walk || (c.sprint ? P.sprintSpeed : P.jogSpeed) * (c.ball === false ? 1 : P.dribble);
    if (B.gather) {   // stepFinishGather
      const g = B.gather; g.t += dt; const u = clamp((g.t / g.dur - g.hold) / (1 - g.hold), 0, 1), k = 1 - g.brake * u * u * (3 - 2 * u); B.vx = g.vx0 * k; B.vz = g.vz0 * k;
      if (g.t >= g.dur) { B.gather = null; B.vy = P.jumpSpeed; B.grounded = false; B.held = true; }
    } else if (B.grounded) {
      if (c.pivot && !B.pivot && sp < 0.4) setPivot(B, c.pivot); if (!c.pivot) B.pivot = null;
      if (c.finish && sp > 1 && !B.plant) { const v = Math.max(sp, 2.1); B.gather = { t: 0, dur: 2 * strideTime(v, B.H), hold: 0.5, brake: P.finGatherBrake, vx0: B.vx, vz0: B.vz }; }
      else if (c.jump) { B.vy = P.jumpSpeed; B.grounded = false; B.plant = null; B.pivot = null; }
      else if (!B.pivot) {
        const tx = wx * top, tz = wz * top, vx0 = B.vx, vz0 = B.vz;
        if (c.free || !cutStep(B, tx, tz, dt)) {
          const dx = tx - B.vx, dz = tz - B.vz, dl = Math.hypot(dx, dz), braking = tx * B.vx + tz * B.vz < 0 || Math.hypot(tx, tz) < sp - 1e-3;
          if (sp > P.jogSpeed + 0.05 && dl > 0) { const ux = B.vx / sp, uz = B.vz / sp, par = dx * ux + dz * uz, qx = dx - par * ux, qz = dz - par * uz, ql = Math.hypot(qx, qz), pr = (par > 0 ? P.sprintAccel : P.decel * P.sprintDecel) * dt, cr = P.decel * P.sprintDecel * dt, dp = clamp(par, -pr, pr), k = ql > cr ? cr / ql : 1; B.vx += ux * dp + qx * k; B.vz += uz * dp + qz * k; }
          else if (dl > 0) { const k = Math.min(1, (braking ? P.decel : c.accel || P.accel) * dt / dl); B.vx += dx * k; B.vz += dz * k; }
          if (sp > 0.3) { const ux = vx0 / sp, uz = vz0 / sp, ex = B.vx - vx0, ez = B.vz - vz0, par = ex * ux + ez * uz, qx = ex - par * ux, qz = ez - par * uz, ql = Math.hypot(qx, qz), p2 = Math.max(-P.realDecel * dt, par), gr = c.grip || P.realGrip, k = ql > gr * dt ? gr * dt / ql : 1; B.vx = vx0 + ux * p2 + qx * k; B.vz = vz0 + uz * p2 + qz * k; }
        }
      }
    }
    if (!B.grounded) { B.vy -= P.gravity * dt; B.y += B.vy * dt; if (B.y <= 0 && B.vy < 0) { B.y = 0; B.grounded = true; B.held = false; B.landVy = B.vy; const v = B.vy; B.vy = 0; B.pvy = v; } }
    if (B.pivot) {   // the turn swings the body round the planted foot, the stick steps it, together no faster than a step
      const pv = B.pivot, a = wrap(B.yaw - pv.yaw), dx = B.x - pv.x, dz = B.z - pv.z, cs = Math.cos(a), sn = Math.sin(a), sx = pv.x + dx * cs + dz * sn, sz = pv.z - dx * sn + dz * cs; pv.yaw = B.yaw;
      const most = P.pivotStepSpeed * dt, k = Math.max(0, 1 - Math.hypot(sx - B.x, sz - B.z) / most), n = pivotClamp(B, { x: sx + wx * most * k, z: sz + wz * most * k }); B.vx = (n.x - B.x) / dt; B.vz = (n.z - B.z) / dt; B.x = n.x; B.z = n.z;
      if (Math.hypot(wx, wz) > 0.3) { const d = wrap(Math.atan2(wx, wz) - B.yaw), r = Math.max(0.1 * sc(B), Math.hypot(B.x - pv.x, B.z - pv.z)), mx = P.pivotStepSpeed / r * dt; B.yaw += clamp(d * (1 - Math.exp(-P.turnRate * dt)), -mx, mx); }
    } else {
      B.x += B.vx * dt; B.z += B.vz * dt; const v = Math.hypot(B.vx, B.vz), t = c.face != null ? c.face : v > 0.25 ? Math.atan2(B.vx, B.vz) : null;
      if (t !== null && B.grounded) B.yaw += wrap(t - B.yaw) * (1 - Math.exp(-P.turnRate * dt));
    }
    return B;
  }

  /* THE DRILLS: who is on the floor and what each stick says at time t. stick(t, B) returns the controls. */
  const at = (deg, m = 1) => ({ x: Math.sin(deg * D2) * m, z: Math.cos(deg * D2) * m });
  const cut = (deg, o) => ({ label: deg + '° cut', secs: 2.6, start: { z: -4 }, sticks: [t => ({ ...at(t < 1.2 ? 0 : deg), ...o })], mark: 1.2, win: [0.95, 1.95] });
  const one = (label, secs, stick, more) => Object.assign({ label, secs, sticks: [stick], mark: 0, win: [0, secs], start: { z: -4 } }, more);
  const DRILLS = {
    walk: one('Walk', 4, () => ({ ...at(0), walk: 1.4 }), { win: [2, 3.1], start: { z: -3 } }),
    jog: one('Jog', 4, () => at(0), { win: [2, 2.7], start: { z: -7 } }),
    sprint: one('Sprint', 3.5, () => ({ ...at(0), sprint: true }), { win: [2.2, 2.8], start: { z: -9 } }),
    start: one('Start from standing', 1.6, t => t < 0.4 ? {} : { ...at(0), sprint: true }, { win: [0.35, 1.15], start: { z: -3 } }),
    stop: one('Stop from a sprint', 3.6, t => t < 1.6 ? { ...at(0), sprint: true } : {}, { win: [1.5, 3.0], start: { z: -7 } }),
    cut45: cut(45, {}), cut90: cut(90, {}), cut135: cut(135, {}), cut180: cut(180, {}),
    cut90s: Object.assign(cut(-90, { sprint: true }), { label: '90° cut from a sprint', start: { z: -6 } }), cut180s: Object.assign(cut(180, { sprint: true }), { label: '180° from a sprint', start: { z: -6 }, secs: 3, win: [1.1, 2.5] }),
    frontPivot: one('Front pivot', 2.6, t => t < 0.5 ? { pivot: -1 } : { ...at(Math.min(180, (t - 0.5) * 240)), pivot: -1 }, { win: [0.45, 1.75], start: { z: 0 } }),
    reversePivot: one('Reverse pivot', 2.6, t => t < 0.5 ? { pivot: -1 } : { ...at(-Math.min(180, (t - 0.5) * 240)), pivot: -1 }, { win: [0.45, 1.75], start: { z: 0 } }),
    turnSpot: one('Turn on the spot', 2.4, t => ({ face: t < 0.4 ? 0 : Math.PI * 0.9 }), { win: [0.35, 1.4], start: { z: 0 } }),
    slide: one('Defensive slide', 3.2, t => ({ ...at(t < 1.7 ? 90 : -90), walk: 2.6, face: 0, crouch: 1 }), { win: [0.9, 2.3], start: { x: -2, z: 0 } }),
    finish: one('Run, two strides, up', 3.4, t => ({ ...at(0), finish: t > 1.5 && t < 1.52, ...(t > 1.9 ? { walk: 2.2 } : {}) }), { win: [1.4, 2.9], start: { z: -7 } }),
    jump: one('Jump from standing', 2.2, t => ({ jump: t > 0.6 && t < 0.608 }), { win: [0.55, 1.95], start: { z: 0 } }),
    pair: { label: 'Two men walking, 0.3 m apart', secs: 5, starts: [{ x: -0.15, z: -3.2 }, { x: 0.15, z: -3.2, H: 2.03, W: 2.15 }], sticks: [() => ({ ...at(0), walk: 1.4 }), t => (t < 0.35 ? {} : { ...at(0), walk: 1.4 })], lock: 0.3, mark: 0, win: [2.4, 3.6] },
    pairJog: { label: 'Two men jogging, bodies touching', secs: 4, starts: [{ x: -0.31, z: -7 }, { x: 0.31, z: -7, H: 2.03, W: 2.15 }], sticks: [() => at(0), () => at(0)], lock: 0.62, mark: 0, win: [2, 2.8] },
    pairGuard: { label: 'Guard sliding with him, bodies touching', secs: 4, starts: [{ x: -2, z: 0.31 }, { x: -2, z: -0.31, H: 2.03, W: 2.15 }], sticks: [t => ({ ...at(t < 2 ? 90 : -90), walk: 2.4, face: Math.PI, crouch: 1 }), t => ({ ...at(t < 2.05 ? 90 : -90), walk: 2.4 })], mark: 0, win: [1.4, 2.8] }
  };
  // Runs one step of a drill: every body, then what each man sees of the others.
  function drill(id, o = {}) {
    const d = DRILLS[id], starts = d.starts || [d.start || {}], men = starts.map(s => make(Object.assign({}, s, o.H && !s.H ? { H: o.H, W: o.H * 1.06 } : {})));
    const see = () => { if (men.length > 1) men.forEach((A, i) => { A.near = men.filter((_, j) => j !== i).map(B => ({ x: B.x, z: B.z, vx: B.vx, vz: B.vz })); }); }; see();
    return { id, d, men, t: 0, step(dt) {
      men.forEach((B, i) => step(B, d.sticks[i](this.t, B), dt));
      if (d.lock) { const [A, B] = men; if (this.t < 0.35 && id === 'pair') { B.z = A.z; B.vx = A.vx; B.vz = A.vz; } A.x = -d.lock / 2; B.x = d.lock / 2; }   // held side by side
      see(); this.t += dt; } };
  }
  return { P, make, step, DRILLS, drill };
})();
if (typeof module !== 'undefined') module.exports = Body;
