// movereal.js: Realistic movement (T36, docs/research/movement-realism.md). With P.moveModel 'real' a body cannot
// stop, cut or reverse faster than a body can: braking is limited (P.realDecel, about 6 m/s² for a 75-quickness body;
// measured maximal stops average -4.4 and reach -6 late in the stop), a curve's sideways push is limited by grip
// (P.realGrip), and a change of direction sharper than P.realCutMin at speed is a PLANT: braking steps down to the
// speed that angle allows, then the plant foot is down for a contact time from the measured table (45° 0.20 s, 90°
// 0.27 s, 180° 0.45 s), and the body leaves it at a share of its speed in the new direction. The stick is read every
// frame as always; a plant once on the floor is committed (a body cannot take a plant back), and braking steps are
// cancelled if the stick goes back the old way or lets go. Quickness (the rating) makes braking harder and plants
// shorter. 'arcade' is the game as it was: none of this runs. Speeding up and turning the facing are steps to come.
// The plant is game state (B.rp, B.mvPh, B.plantT): the animation draws it (src/anim.js), the guest gets it in the
// snapshot (primitives), the bug log records it (column mv).
'use strict';

const moveReal = () => P.moveModel === 'real';
// a quickness rating as a share better (+) or worse (-) than a 75 body, kept within +-40%
const realQ = rq => Math.max(-0.4, Math.min(0.4, ((rq || 75) - 75) * P.realQuickPer));
// the quickness rating of the player on offence (P.accel) and of the defender (P.defAccel, scaled to the same 38 = 75)
const realRateYou = () => 75 + (P.accel - 38) * 2.4;
const realRateDef = () => 75 + (P.defAccel * 38 / 30 - 38) * 2.4;
// P1 (switch defOwnBody): A DEFENDER'S OWN BODY. With it on, every defender (bot or person, on the ball or off it) speeds up,
// brakes, plants and slides from his own ratings, instead of the one P.defAccel (30 m/s²) and P.defSide for everybody
// (sources in src/tuning.js):
//  - speeding up (ownBodyAccel): a force-velocity body. His push along the run is P.defStartAccel (7 m/s² at quickness 75,
//    6.3 at 50, 7.7 at 99, P.defStartQuick) at a standstill and falls in a straight line to nothing at his own top speed.
//  - braking, plants and the speed he may arrive at: P.defBrake (8.5 m/s² at 75) through realQ of his own quickness, the
//    handler's plant table; sideways in a curve no more than grip (P.realGrip), as the handler.
//  - sliding: P.defSide of his own top speed, plus or minus P.defStancePerim per 49 points of his own perimeter defence
//    (with or without L2, bot or person; before, only a person holding L2 got the perimeter share).
// Sub-switch P.offOwnBody: attackers off the ball (bots moved by ownBodyStep, src/help.js) get the same start and braking.
// Quickness lives in each player's kit as accel (the rating's face: 38 m/s² = 75), the same number the ball handler uses.
const defOwnOn = () => P.defOwnBody > 0;
const defIsDefending = p => !!p && p.team !== (rules.on ? roles.pl : 'home');   // the team without the ball (src/five.js uses the same test)
const quickOf = p => { const a = !p || p === CTX.att ? P.accel : (p.kit && p.kit.off && p.kit.off.accel) || DEFAULTS.accel; return 75 + (a - 38) * 2.4; };
const perimOf = p => { if (p === CTX.dfn) return P.defPerim; const d = p && p.kit && p.kit.def; return d && d.defPerim != null ? d.defPerim : DEFAULTS.defPerim; };
const defStartOf = p => P.defStartAccel * Math.max(0.2, 1 + P.defStartQuick * (quickOf(p) - 75) / 24);
// His top speed running upright (P1, BRIEF 13:37, CJ's choice 13:32): about 8.0 / 8.5 / 9.0 m/s at speed 50 / 75 / 99, the V0 of
// the same force-velocity studies (bodyTop, bodyTopSpeed); a slide keeps its share of his old sprint (defSide x ownTop, 4.55 m/s at 75).
const speedOf = p => { const s = !p || p === CTX.att ? P.sprintSpeed : (p.kit && p.kit.off && p.kit.off.sprintSpeed) || P.sprintSpeed; return 75 + (s - 7.0) * SPEED_PTS; };
const bodyTopOf = p => Math.max(1, P.bodyTop + P.bodyTopSpeed * (speedOf(p) - 75) / 24) * fatMul(p, 'speed');
const defBrakeOf = p => P.defBrake * (1 + realQ(quickOf(p)));
// One step of a body toward the velocity (tx, tz): along the run it speeds up by at most a0 x (1 - speed / top), the
// force-velocity line, and brakes by at most D; across the run it turns by at most grip (from a standstill, by a0).
function ownBodyAccel(B, tx, tz, dt, a0, top, D) {
  const sp = Math.hypot(B.vx, B.vz), ex = tx - B.vx, ez = tz - B.vz, el = Math.hypot(ex, ez);
  if (el < 1e-9) return;
  const moving = sp > 0.3, ux = moving ? B.vx / sp : ex / el, uz = moving ? B.vz / sp : ez / el;
  const up = a0 * Math.max(0, 1 - sp / Math.max(0.1, top));
  let par = ex * ux + ez * uz; const qx = ex - par * ux, qz = ez - par * uz, ql = Math.hypot(qx, qz);
  par = par >= 0 ? Math.min(par, up * dt) : Math.max(par, -D * dt);
  const side = (moving ? P.realGrip : up) * dt, k = ql > side ? side / ql : 1;
  B.vx += ux * par + qx * k; B.vz += uz * par + qz * k;
}
const defSlideOf = p => Math.max(0.2, Math.min(1, P.defSide * (1 + P.defStancePerim * (Math.max(0, Math.min(99, perimOf(p))) - 50) / 49)));
// What the bound on-ball defender (src/defender.js) uses: his own (P1 on) or the shared values (P1 off, as before).
const defAccelOf = p => defOwnOn() ? defStartOf(p) : P.defAccel;
const defRateOf = p => defOwnOn() ? quickOf(p) : realRateDef();
const realLerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
// The plant for a change of direction of ang degrees, for a body q better than 75: contact time (s), share of speed
// kept into the new direction, and the fastest approach the plant can take (faster brakes first: the penultimate steps).
function realPlantFor(ang, q) {
  const dur = (ang <= 90 ? realLerp(P.realCut45, P.realCut90, (ang - 45) / 45) : realLerp(P.realCut90, P.realTurn180, (ang - 90) / 90)) * (1 - 0.5 * q);
  const keep = ang <= 90 ? realLerp(P.realKeep45, P.realKeep90, (ang - 45) / 45) : realLerp(P.realKeep90, P.realKeep180, (ang - 90) / 90);
  const entry = ang <= 45 ? 99 : ang <= 90 ? realLerp(2.5 * P.realEntry90, P.realEntry90, (ang - 45) / 45) : ang < P.realRevAngle ? realLerp(P.realEntry90, P.realTurnSpeed, (ang - 90) / (P.realRevAngle - 90)) : P.realTurnSpeed;
  return { dur: Math.max(0.05, dur), keep, entry: entry * (1 + 0.5 * q) };   // finite (99 = no limit): the bug log saves state as JSON, which has no Infinity
}
const realAng = (ax, az, bx, bz) => { let d = Math.atan2(ax, az) - Math.atan2(bx, bz); d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) * 180 / Math.PI; };
// One step of the plant logic for body B (vx, vz) with the target velocity (tx, tz) the stick asks for. who: a name for
// the log. Returns true while a plant or its braking steps hold the body (the caller then does not steer it this step).
function realStep(B, who, tx, tz, dt, rq, grounded, base) {   // base: the braking at 75 (P1: P.defBrake for a defender; default P.realDecel)
  if (!moveReal()) return false;
  const q = realQ(rq), D = (base || P.realDecel) * (1 + q), sp = Math.hypot(B.vx, B.vz), tl = Math.hypot(tx, tz);
  if (!grounded) { if (B.rp) { log('MOVE', who + ': plant ended by leaving the floor'); B.rp = null; } B.mvPh = 'air'; B.plantT = 0; return false; }
  let R = B.rp;
  if (R && simTime - R.at > 0.1) { B.rp = R = null; }   // not stepped for a while (a teleport, a reset, a menu): a plant does not carry over
  if (R) R.at = simTime;
  if (R && R.phase === 'brake') {
    // braking steps: still wanted only while the stick points away from the run (a fake back, or letting go, ends them)
    if (tl < 0.5 || (sp > 0.3 && realAng(tx, tz, B.vx, B.vz) < P.realCutMin)) { log('MOVE', who + ': braking steps cancelled at ' + sp.toFixed(2) + ' m/s (' + (tl < 0.5 ? 'stick let go' : 'stick back on the line') + ')'); B.rp = R = null; }
    else {
      R.ux = tx / tl; R.uz = tz / tl;   // the plant goes where the stick points when the foot comes down
      const ang = sp > 0.3 ? realAng(tx, tz, B.vx, B.vz) : R.ang, pf = realPlantFor(ang, q); R.ang = ang; R.entry = pf.entry; R.dur = pf.dur; R.keep = pf.keep;
      const ns = Math.min(sp, Math.max(R.entry, sp - D * dt));   // never faster: a sharper angle now may allow a faster entry than the speed it has
      if (sp > 1e-6) { B.vx *= ns / sp; B.vz *= ns / sp; }
      R.bt += dt;
      if (ns <= R.entry + 1e-6) realPlantDown(B, who, R);
      B.mvPh = R.phase; B.plantT = R.phase === 'plant' ? R.dur : 0;
      return true;
    }
  }
  if (R && R.phase === 'plant') {
    R.t += dt; const u = Math.min(1, R.t / R.dur), s = u * u * (3 - 2 * u);
    B.vx = R.vin.x + (R.vout.x - R.vin.x) * s; B.vz = R.vin.z + (R.vout.z - R.vin.z) * s;
    B.plantT = Math.max(0, R.dur - R.t); B.mvPh = 'plant';
    if (u >= 1) { log('MOVE', who + ': off the plant foot at ' + Math.hypot(B.vx, B.vz).toFixed(2) + ' m/s after ' + (R.bt * 1000).toFixed(0) + ' ms braking and ' + (R.dur * 1000).toFixed(0) + ' ms on the foot'); B.rp = null; B.mvPh = 'run'; B.plantT = 0; }
    return true;
  }
  B.plantT = 0;
  // a new plant: a change of direction sharper than realCutMin at more than realPlantSpeed, with the stick pushed
  if (sp > P.realPlantSpeed && tl > 0.5) {
    const ang = realAng(tx, tz, B.vx, B.vz);
    if (ang > P.realCutMin) {
      const pf = realPlantFor(ang, q), kind = ang >= P.realRevAngle ? 'reverse' : 'cut';
      R = B.rp = { at: simTime, phase: 'brake', kind, ang, ux: tx / tl, uz: tz / tl, entry: pf.entry, dur: pf.dur, keep: pf.keep, t: 0, bt: 0, sp0: sp };
      log('MOVE', who + ': ' + (kind === 'reverse' ? 'reversal' : 'cut') + ' of ' + ang.toFixed(0) + '° at ' + sp.toFixed(2) + ' m/s (quickness ' + Math.round(rq) + ')' +
        (sp > pf.entry ? ': braking steps to ' + pf.entry.toFixed(2) + ' m/s at ' + D.toFixed(1) + ' m/s² (' + ((sp - pf.entry) / D * 1000).toFixed(0) + ' ms), then' : ':') +
        ' plant ' + (pf.dur * 1000).toFixed(0) + ' ms, out at ' + Math.round(pf.keep * 100) + '% of the speed');
      if (sp <= pf.entry) realPlantDown(B, who, R);
      B.mvPh = R.phase; B.plantT = R.phase === 'plant' ? R.dur : 0;
      return true;
    }
  }
  B.mvPh = sp > 0.2 ? 'run' : 'still';
  return false;
}
function realPlantDown(B, who, R) {
  const sp = Math.hypot(B.vx, B.vz), out = sp * R.keep;
  R.phase = 'plant'; R.t = 0; R.vin = { x: B.vx, z: B.vz }; R.vout = { x: R.ux * out, z: R.uz * out };
  log('MOVE', who + ': plant foot down at ' + sp.toFixed(2) + ' m/s' + (R.bt > 0 ? ' after ' + (R.bt * 1000).toFixed(0) + ' ms braking' : '') + ', ' + (R.dur * 1000).toFixed(0) + ' ms on the foot, out at ' + out.toFixed(2) + ' m/s');
}
// After the caller's own speed change: no faster braking than the body can, and no sharper curve than grip allows.
// (vx0, vz0) is the velocity before the caller changed it. Speeding up along the run is left as the caller set it.
function realLimit(B, vx0, vz0, dt, rq, who) {
  if (!moveReal()) return;
  const q = realQ(rq), D = P.realDecel * (1 + q), G = P.realGrip, sp0 = Math.hypot(vx0, vz0);
  if (sp0 < 0.3) return;
  const ux = vx0 / sp0, uz = vz0 / sp0, dx = B.vx - vx0, dz = B.vz - vz0, par = dx * ux + dz * uz, qx = dx - par * ux, qz = dz - par * uz, ql = Math.hypot(qx, qz);
  const p2 = Math.max(-D * dt, par), k = ql > G * dt ? G * dt / ql : 1;
  if (par < -D * dt - 1e-9 && !B.stopLogged) { B.stopLogged = true; log('MOVE', who + ': braking from ' + sp0.toFixed(2) + ' m/s at ' + D.toFixed(1) + ' m/s² (stops in about ' + (sp0 / D * 1000).toFixed(0) + ' ms, ' + (sp0 * sp0 / (2 * D)).toFixed(2) + ' m)'); }
  if (par >= 0) B.stopLogged = false;
  B.vx = vx0 + ux * p2 + qx * k; B.vz = vz0 + uz * p2 + qz * k;
}
