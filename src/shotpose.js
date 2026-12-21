// shotpose.js: the jump shot's reference pose (src/shotref.js, built from motion capture by tools/mocap/build-shot.js) and what to do with it:
// read it at a time, retarget it onto the rig (the numbers src/anim.js feeds src/skeleton.js), and the ball path that rides on its shooting hand.
// Drawing and the ball's pre-release path only: the release point and time are untouched (docs/mocap-pipeline.md).
'use strict';

/* THE REFERENCE. SHOT_REF.tracks[joint][axis] are Hermite keys [t, v, m] over capture seconds (moves.js trackAt). Joints are in the body frame
   (+x left, +y up, +z forward, origin on the floor under the pelvis, shares of standing height H), for a RIGHT-handed shooter. */
const SHOT_TR = {};
for (const j in SHOT_REF.tracks) SHOT_TR[j] = SHOT_REF.tracks[j].map(ks => ks.map(k => ({ t: k[0], v: k[1], m: k[2] })));
const SHOT_JOINTS = Object.keys(SHOT_TR);
const SHOT_M = SHOT_REF.marks;   // dip, off (take-off), release, apex, land, end: capture seconds
const SHOT_MIRROR = { L: 'R', R: 'L' };
// the reference joints at capture time tm: { joint: { x, y, z } } in shares of H. lefty mirrors it for a left-handed shooter.
// shotRefJ: on the body that is drawn (M157, shotBodyJ). shotStickJ: on the stick figure, as SHOT_REF has it: the classic look, and the ball's path, which no switch or body may move.
const shotRefJ = (tm, lefty) => shotBodyOn() ? shotBodyJ(tm, lefty, P.plHeight, P.plWingspan) : shotStickJ(tm, lefty);
function shotStickJ(tm, lefty) {
  const J = {};
  for (const j of SHOT_JOINTS) {
    const tr = SHOT_TR[j], p = { x: trackAt(tr[0], tm), y: trackAt(tr[1], tm), z: trackAt(tr[2], tm) };
    if (lefty) { p.x = -p.x; const n = /[LR]$/.test(j) ? j.slice(0, -1) + SHOT_MIRROR[j.slice(-1)] : j; J[n] = p; } else J[j] = p;
  }
  return J;
}
// seconds the shot has left in the air at its release (the landing) and until the top of the hop (the apex), asked on the first frame after it and kept on the release record lr
function shotRem0(lr) {
  if (lr.rem0 == null) { const h = Math.max(0, player.position.y - PLFEET), vy = pl.vy, g = P.gravity; lr.rem0 = pl.grounded ? 0.02 : Math.max(0.05, (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * h))) / g); lr.apex = Math.max(0.01, Math.min(lr.rem0 - 0.02, vy / g)); }
  return lr.rem0;
}
const shotApex = lr => (shotRem0(lr), lr.apex);
/* THE CLOCK. The game's shot runs on its own timing (the take-off at the press, the release where the meter says, the top of the hop, the landing where
   the physics puts it); the capture runs on the shooter's. Marks line up piecewise: take-off -> off, release -> release, apex -> apex, landing -> land, then real time.
     before the release: uc, the share of the way to full extension (0 at the take-off, 1 at the release or where the green starts)
     after it: rel seconds since the release, rem0 the seconds left in the air at the release (landing) and apex the seconds to the top of the hop. */
function shotClockMap(uc, rel, rem0, apex) {
  if (rel < 0) return SHOT_M.off + (SHOT_M.release - SHOT_M.off) * Math.max(0, Math.min(1, uc));
  if (!(rem0 > 0.02)) return Math.min(SHOT_M.end, SHOT_M.land + rel);
  const ap = Math.max(0.01, Math.min(rem0 - 0.02, apex || rem0 * 0.2));
  if (rel < ap) return SHOT_M.release + (SHOT_M.apex - SHOT_M.release) * rel / ap;
  if (rel < rem0) return SHOT_M.apex + (SHOT_M.land - SHOT_M.apex) * (rel - ap) / (rem0 - ap);
  return Math.min(SHOT_M.end, SHOT_M.land + (rel - rem0));
}
// the shooting palm's place relative to its place at the release, shares of H (+x left), for the ball's path before the release
function shotPalm(J, side, stick) {   // half a hand from the wrist: the drawn body's own hand (M157), or the stick figure's
  const w = J['wrist' + side], t = J['tip' + side], l = Math.hypot(t.x - w.x, t.y - w.y, t.z - w.z) || 1, h = !stick && shotBodyOn() ? 0.5 : 0.054 / l;
  return { x: w.x + (t.x - w.x) * h, y: w.y + (t.y - w.y) * h, z: w.z + (t.z - w.z) * h };
}
function shotBallRel(uc, lefty) {
  const s = lefty ? 'L' : 'R', a = shotPalm(shotStickJ(SHOT_M.off + (SHOT_M.release - SHOT_M.off) * Math.max(0, Math.min(1, uc)), lefty), s, true), b = shotPalm(shotStickJ(SHOT_M.release, lefty), s, true);
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

/* THE RECORDING ON THE BODY THAT IS DRAWN (M157, AP.shotBody). SHOT_REF is the recording on the stick figure. The body in play (src/sbody.js) has shorter arms and narrower hips and
   shoulders, and they change with height and wingspan. So the same recording (SHOT_RAW: the directions of its bones) is put on that very body by the same steps and the same form
   corrections as tools/mocap/build-shot.js, once for each body, a picture every 1/120 s. tools/mocap/shot-arm.js holds it against build-shot.js's own working.
   Only what is drawn reads it. The ball's path before the release stays on SHOT_REF (shotBallRel). */
// on: the planted look with the switch on (the classic look is the stick figure's)
const shotBodyOn = () => AP.shotBody > 0 && typeof sbOn === 'function' && sbOn();
function shotTable(H, W) {
  const key = H.toFixed(4) + '/' + W.toFixed(4); let F = shotTable.kept.get(key); if (F) return F;
  const K = sbSkel(H, W), L = {}; for (const n of ['shY', 'shHalf', 'neckY', 'headY', 'hipY', 'hipHalf', 'ankleY', 'thigh', 'shin', 'upper', 'fore', 'hand']) L[n] = K[n] / H;
  const N = SHOT_RAW.n, at = i => SHOT_RAW.t0 + i / SHOT_RAW.fps, raw = {};
  for (const j in SHOT_RAW.tracks) { const tr = SHOT_RAW.tracks[j].map(ks => ks.map(([i, v, m]) => ({ t: at(i), v, m }))); raw[j] = i => ({ x: trackAt(tr[0], at(i)), y: trackAt(tr[1], at(i)), z: trackAt(tr[2], at(i)) }); }
  F = [];
  for (let i = 0; i < N; i++) {   // his bones' directions, this body's lengths, root outwards
    const J = {}, go = (p, n, l) => vadd(p, vmul(vnorm(raw[n](i)), l)), o = raw.pelvis(i), hips = raw.hips(i), shs = raw.shs(i);
    J.pelvis = { x: o.x, y: o.y + L.ankleY + L.thigh + L.shin, z: o.z }; J.chest = go(J.pelvis, 'torso', L.shY - L.hipY); J.neck = go(J.pelvis, 'torso', L.neckY - L.hipY); J.head = go(J.neck, 'nod', L.headY - L.neckY);
    for (const [s, k] of [['L', 1], ['R', -1]]) {
      J['knee' + s] = go(vadd(J.pelvis, vmul(hips, k * L.hipHalf)), 'thigh' + s, L.thigh); J['ankle' + s] = go(J['knee' + s], 'shin' + s, L.shin);
      J['sh' + s] = vadd(J.chest, vmul(shs, k * L.shHalf)); J['elbow' + s] = go(J['sh' + s], 'upper' + s, L.upper); J['wrist' + s] = go(J['elbow' + s], 'fore' + s, L.fore); J['tip' + s] = go(J['wrist' + s], 'hand' + s, L.hand);
    }
    F.push(J);
  }
  // THE FORM CORRECTIONS, the same as build-shot.js's and in its order (docs/mocap-pipeline.md says why each is there)
  const M = SHOT_M, sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
  const palm = (J, s) => vadd(J['wrist' + s], vmul(vnorm(vsub(J['tip' + s], J['wrist' + s])), L.hand * 0.5));
  const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
  const rotTo = (v, a, b) => { const ax = cross(a, b), sn = vlen(ax), cs = vdot(a, b); if (sn < 1e-9) return v; const k = vmul(ax, 1 / sn); return vadd(vadd(vmul(v, cs), vmul(cross(k, v), sn)), vmul(k, vdot(k, v) * (1 - cs))); };
  // the palm to T, the wrist's bend kept: the hand turns with the forearm. G (the guide arm): the turn is carried on from the picture before. Worked out afresh in each picture it is
  // the shortest way round, and that flips to the other side when the corrected forearm comes to point opposite to his (the guide arm just after the landing: he flings it out wide, ours
  // stays in), which threw the hand over in one picture.
  const arm = (J, s, T, pole0, G) => {
    const sh = J['sh' + s], fo0 = vnorm(vsub(J['wrist' + s], J['elbow' + s])), hd0 = vnorm(vsub(J['tip' + s], J['wrist' + s])), pole = pole0 || vsub(J['elbow' + s], sh); let hd = hd0, a;
    const hd1 = G ? G(hd0) : hd0, fo1 = G ? vnorm(G(fo0)) : fo0; if (G) hd = hd1;
    for (let i = 0; i < 4; i++) { a = ik2(sh, vsub(T, vmul(hd, L.hand * 0.5)), L.upper, L.fore, pole); hd = rotTo(hd1, fo1, vnorm(vsub(a.end, a.mid))); }
    J['elbow' + s] = a.mid; J['wrist' + s] = a.end; J['tip' + s] = vadd(a.end, vmul(hd, L.hand));
    const f1 = vnorm(vsub(a.end, a.mid)); return G && (v => rotTo(G(v), fo1, f1));
  };
  let turn = v => v;
  const iRel = Math.round((M.release - SHOT_RAW.t0) * SHOT_RAW.fps), out = t => 1 - sm((t - (M.release + 0.04)) / 0.26);
  // (1) at the release the shooting palm is where the ball leaves it: the game's release point for this body (plAnchor: higher with longer arms), the palm under the ball as playerHandPos has it
  const a = ANCHORS.shoot(), sc = H / PL_REF.h, rs = (0.5 * H + 0.79 * W) / (0.5 * PL_REF.h + 0.79 * PL_REF.w), r = P.ballRadius;
  const d = vsub({ x: -a.side * sc / H, y: (a.up * rs - 0.9 * r) / H, z: (a.fwd * sc - 0.45 * r) / H }, palm(F[iRel], 'R'));
  F.forEach((J, i) => { const t = at(i), w = sm((t - M.off - 0.1) / (M.release - M.off - 0.1)) * out(t); if (w > 1e-4) arm(J, 'R', vadd(palm(J, 'R'), vmul(d, w))); });
  F.forEach((J, i) => { const t = at(i), w = sm((t - M.off - 0.05) / (M.release - 0.1 - M.off)) * out(t); if (w < 1e-4) return;   // (1b) the shooting elbow under the ball
    arm(J, 'R', palm(J, 'R'), vnorm(vlerp(vnorm(vsub(J.elbowR, J.shR)), { x: -0.05, y: -1, z: 0.15 }, w))); });
  F.forEach((J, i) => { const t = at(i), p = palm(J, 'L'), T = { ...p }, back = 1 - sm((t - M.land - 0.1) / 0.25);   // (2) the guide hand beside the ball, not overhead
    const cap = J.head.y + 0.02 * (1 - sm((t - M.release) / 0.1)), wPole = sm((t - M.off) / 0.1) * back;
    if (p.y > cap) T.y = mix(p.y, cap, sm((t - M.off) / 0.06)); if (p.x > 0.14) T.x = mix(p.x, 0.14, sm((t - M.release + 0.05) / 0.05) * back);
    turn = arm(J, 'L', T, vnorm(vlerp(vnorm(vsub(J.elbowL, J.shL)), { x: 0.35, y: -0.9, z: 0.25 }, wPole)), turn); });
  // the guide arm drops fast at the landing: from just before it, over 0.14 s. The wrist's way, the elbow's side and the hand's direction are averaged, and the arm is set on them, so
  // its bones keep their length (the mean of the joints' places shrank the hand to a quarter as it turned over)
  const src = F.map(J => [J.wristL, vnorm(vsub(J.elbowL, J.shL)), vnorm(vsub(J.tipL, J.wristL))]);
  F.forEach((J, i) => { const ws = sm((at(i) - M.land + 0.1) / 0.1); if (ws <= 0) return;
    const [w, pole, hd] = [0, 1, 2].map(c => { let a = { x: 0, y: 0, z: 0 }, n = 0; for (let k = Math.max(0, i - 8); k <= Math.min(N - 1, i + 8); k++, n++) a = vadd(a, src[k][c]); return vlerp(src[i][c], vmul(a, 1 / n), ws); });
    const a = ik2(J.shL, w, L.upper, L.fore, pole); J.elbowL = a.mid; J.wristL = a.end; J.tipL = vadd(a.end, vmul(vnorm(hd), L.hand)); });
  if (shotTable.kept.size > 32) shotTable.kept.clear();
  shotTable.kept.set(key, F); return F;
}
shotTable.kept = new Map();   // on the function, so the bug log does not save it at every checkpoint (src/bugstate.js skips functions): it can always be worked out again
// the joints of the drawn body at capture time tm, shares of H, as shotRefJ gives the stick figure's (a smooth curve through the pictures either side)
function shotBodyJ(tm, lefty, H, W) {
  const F = shotTable(H, W), u = Math.max(0, Math.min(F.length - 1, (tm - SHOT_RAW.t0) * SHOT_RAW.fps)), i = Math.min(F.length - 2, Math.floor(u)), k = u - i, f = n => F[Math.max(0, Math.min(F.length - 1, n))], J = {};
  const c = (a, b, d, e) => b + 0.5 * k * (d - a + k * (2 * a - 5 * b + 4 * d - e + k * (3 * (b - d) + e - a)));
  for (const j of SHOT_JOINTS) { const a = f(i - 1)[j], b = f(i)[j], d = f(i + 1)[j], e = f(i + 2)[j], n = lefty && /[LR]$/.test(j) ? j.slice(0, -1) + SHOT_MIRROR[j.slice(-1)] : j, x = c(a.x, b.x, d.x, e.x); J[n] = { x: lefty ? -x : x, y: c(a.y, b.y, d.y, e.y), z: c(a.z, b.z, d.z, e.z) }; }
  return J;
}

/* RETARGET: reference joints -> the rig's numbers (src/anim.js pose, src/skeleton.js reads them). All metres in the character's local frame for
   a body of height H. The inverse of what skelPose does, so drawing the numbers gives the reference joints back (within what the rig can show). */
function shotRig(J, H) {
  const K = shotBodyOn() ? sbSkel(H, P.plWingspan) : skelBuild(H, H * 1.042), v = (p, s = H) => ({ x: p.x * s, y: p.y * s, z: p.z * s });
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }), len = a => Math.hypot(a.x, a.y, a.z), nrm = a => { const l = len(a) || 1e-9; return { x: a.x / l, y: a.y / l, z: a.z / l }; };
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, cl = (x, m) => Math.max(-m, Math.min(m, x));
  const spine = K.shY - K.hipY, u = sub(v(J.chest), v(J.pelvis));
  const tYaw = Math.atan2(J.shR.z - J.shL.z, J.shL.x - J.shR.x);
  // skelPose leans the trunk along and across the way the shoulders face, not the hips (M157: worked out along the hips it stood up to 0.02 of his height off, and the shooting arm with it)
  const on = shotBodyOn(), yw = on ? tYaw : 0, along = q => q.x * Math.sin(yw) + q.z * Math.cos(yw), across = q => -q.x * Math.cos(yw) + q.z * Math.sin(yw);
  const pitch = Math.asin(cl(along(u) / spine, 0.99)), roll = Math.asin(cl(across(u) / spine, 0.99));
  // the head: tilts from the torso's up toward the front by hp (neck to head length is fixed)
  const nh = sub(v(J.head), v(J.neck)), hl = K.headY - K.neckY, target = cl(along(nh) / hl, 0.99);
  let lo = -1.2, hi = 1.2; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (Math.sin(pitch) * Math.cos(m) + Math.sin(m) < target) lo = m; else hi = m; }
  const R = { pelvis: v(J.pelvis), torsoPitch: pitch, torsoRoll: roll, torsoYaw: tYaw, headPitch: (lo + hi) / 2 };
  const cyaw = Math.cos(tYaw), syaw = Math.sin(tYaw), tF = { x: on ? syaw : -syaw, y: 0, z: cyaw };   // the torso's horizontal forward, in local (+x left)
  for (const s of ['L', 'R']) {
    const a = v(J['ankle' + s]); R['foot' + s] = { x: a.x, y: a.y - K.ankleY, z: a.z }; R['knee' + s] = v(J['knee' + s]);
    const w = v(J['wrist' + s]), tp = v(J['tip' + s]), hd = nrm(sub(tp, w));
    R['hand' + s] = { x: w.x + hd.x * K.hand * 0.5, y: w.y + hd.y * K.hand * 0.5, z: w.z + hd.z * K.hand * 0.5 };
    R['sho' + s] = sub(v(J['sh' + s]), v(J.chest));   // M157: the shoulder from the chest. A nearly straight arm shows every half centimetre of it in the elbow
    R['pole' + s] = sub(v(J['elbow' + s]), v(J['sh' + s]));
    const f1 = nrm(sub(w, v(J['elbow' + s]))), tf = dot(tF, f1), nv = nrm({ x: tF.x - f1.x * tf, y: tF.y - f1.y * tf, z: tF.z - f1.z * tf });
    R['wflex' + s] = Math.atan2(dot(hd, nv), dot(hd, f1)); R['whand' + s] = hd;
  }
  return R;
}
