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
function shotRefJ(tm, lefty) {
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
function shotPalm(J, side) {
  const w = J['wrist' + side], t = J['tip' + side], l = Math.hypot(t.x - w.x, t.y - w.y, t.z - w.z) || 1, h = 0.054 / l;
  return { x: w.x + (t.x - w.x) * h, y: w.y + (t.y - w.y) * h, z: w.z + (t.z - w.z) * h };
}
function shotBallRel(uc, lefty) {
  const s = lefty ? 'L' : 'R', a = shotPalm(shotRefJ(SHOT_M.off + (SHOT_M.release - SHOT_M.off) * Math.max(0, Math.min(1, uc)), lefty), s), b = shotPalm(shotRefJ(SHOT_M.release, lefty), s);
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

/* RETARGET: reference joints -> the rig's numbers (src/anim.js pose, src/skeleton.js reads them). All metres in the character's local frame for
   a body of height H. The inverse of what skelPose does, so drawing the numbers gives the reference joints back (within what the rig can show). */
function shotRig(J, H) {
  const K = skelBuild(H, H * 1.042), v = (p, s = H) => ({ x: p.x * s, y: p.y * s, z: p.z * s });
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }), len = a => Math.hypot(a.x, a.y, a.z), nrm = a => { const l = len(a) || 1e-9; return { x: a.x / l, y: a.y / l, z: a.z / l }; };
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, cl = (x, m) => Math.max(-m, Math.min(m, x));
  const spine = K.shY - K.hipY, u = sub(v(J.chest), v(J.pelvis));
  const pitch = Math.asin(cl(u.z / spine, 0.99)), roll = Math.asin(cl(-u.x / spine, 0.99));
  const tYaw = Math.atan2(J.shR.z - J.shL.z, J.shL.x - J.shR.x);
  // the head: tilts from the torso's up toward the front by hp (neck to head length is fixed)
  const nh = sub(v(J.head), v(J.neck)), hl = K.headY - K.neckY, target = cl(nh.z / hl, 0.99);
  let lo = -1.2, hi = 1.2; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (Math.sin(pitch) * Math.cos(m) + Math.sin(m) < target) lo = m; else hi = m; }
  const R = { pelvis: v(J.pelvis), torsoPitch: pitch, torsoRoll: roll, torsoYaw: tYaw, headPitch: (lo + hi) / 2 };
  const cyaw = Math.cos(tYaw), syaw = Math.sin(tYaw), tF = { x: -syaw, y: 0, z: cyaw };   // the torso's horizontal forward, in local (+x left)
  for (const s of ['L', 'R']) {
    const a = v(J['ankle' + s]); R['foot' + s] = { x: a.x, y: a.y - K.ankleY, z: a.z }; R['knee' + s] = v(J['knee' + s]);
    const w = v(J['wrist' + s]), tp = v(J['tip' + s]), hd = nrm(sub(tp, w));
    R['hand' + s] = { x: w.x + hd.x * K.hand * 0.5, y: w.y + hd.y * K.hand * 0.5, z: w.z + hd.z * K.hand * 0.5 };
    R['pole' + s] = sub(v(J['elbow' + s]), v(J['sh' + s]));
    const f1 = nrm(sub(w, v(J['elbow' + s]))), tf = dot(tF, f1), nv = nrm({ x: tF.x - f1.x * tf, y: tF.y - f1.y * tf, z: tF.z - f1.z * tf });
    R['wflex' + s] = Math.atan2(dot(hd, nv), dot(hd, f1)); R['whand' + s] = hd;
  }
  return R;
}
