// traj.js: records a move frame by frame from the DRAWN skeleton and turns it into named measure curves on a phase axis, so a move can be
// compared to a reference trajectory (tools/traj-check.js) and a deviation can be explained (tools/traj-why.js).
//
// Phase: the reference file lists marks (dip 0 ... land 1, e.g. dip, set, off, release, apex, land) as phase values. The recorder finds the time of
//   each mark in the played move (eventTimes) and curves are resampled piecewise linearly between them, so a shot that is a little faster or
//   slower still lines up.
// Channels (names are the same in data/reference/*.json):
//   angle.<joint>      included joint angle in degrees, 180 = straight (knee, hip: mean of both sides; shoot / guide arm: elbow, shoulder, wrist)
//   pos.<point>.x|y|z  body frame in stature units: x and z from the pelvis, x toward the shooting side, z forward (facing); y up from the
//                      lowest ankle. Joint names are the drawn skeleton's, with the SHOOTING side called R (a left-hander is mirrored),
//                      as in the motion-capture reference. Also pos.ball, pos.shootHand and pos.guideHand (the palms).
//   rel.<name>         a difference between two points (rel.guideBelowShoot.y = shooting palm height minus guide palm height)
// Used by traj-check.js, traj-why.js. Needs playwright (CHROMIUM_PATH picks a browser).
const { open, launch, ROOT } = require('./page');

// ---- page side: play the shot entry and keep every frame (joints, ball, the anim layer's own hand targets, the shot's marks) ----
async function record(browser, H) {
  const { page, errors } = await open(browser, ROOT, { freeze: true });
  await page.setViewportSize({ width: 900, height: 700 });
  const rec = await page.evaluate(async ({ H }) => {
    let lastNow = performance.now(); const step = () => frame(lastNow += 1000 / 60);
    let cur = null; const orig = skelDraw; skelDraw = (rig, pose) => { if (rig === skel.you) cur = pose; return orig(rig, pose); };
    frame(lastNow); gameMenu.stopBackdrop(); gameMenu.close(); animViewOpen();
    document.querySelectorAll('#menu,.menu,#title').forEach(e => e.style.display = 'none');
    P.plHeight = H; P.plWingspan = H * 1.042; applyPlayerSize();
    AV.idx = animViewItems().findIndex(i => i.id === 'jumper'); AV.cam = 'side'; AV.speed = 1; AV.loop = false; avBegin();
    const c = p => ({ x: p.x, y: p.y, z: p.z }), frames = [];
    let t0 = null, marks = null, rel = null, land = null;
    for (let i = 0; i < 1400; i++) {
      step();
      const pd = ctl.pending, lr = ctl.lastRelease;
      if (pd && pd.kind === 'shot' && !marks && pd.move) { marks = pd.move.marks; t0 = simTime - pd.t; }
      if (!pd && lr && lr.kind === 'shot' && !lr.finish && rel == null) rel = lr.t;
      if (rel != null && pl.grounded && simTime - rel > 0.3 && land == null) land = simTime;
      if (cur && marks) {
        const P0 = ANIM.player.pose, fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw), sg = stance.hand > 0 ? 1 : -1;
        frames.push({ t: simTime, J: Object.fromEntries(Object.entries(cur.J).map(([a, p]) => [a, c(p)])), ball: c(ballMesh.position), fwd: { x: fx, z: fz }, side: { x: -fz * sg, z: fx * sg },
          arm: stance.hand > 0 ? 'R' : 'L', H: cur.k ? cur.k.H : H, air: !pl.grounded, pdT: pd && pd.kind === 'shot' ? pd.t : null,
          tgt: { L: P0.handL ? c(P0.handL) : null, R: P0.handR ? c(P0.handR) : null }, held: !!ctl.hasBall });
      }
      if (land != null && simTime - land > 0.45) break;
    }
    return { frames, marks, t0, rel, land, H };
  }, { H });
  await page.close();
  return { rec, errors };
}

// ---- node side: measures ----
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const len = a => Math.hypot(a.x, a.y, a.z);
const ang = (a, b, c) => { const u = sub(a, b), v = sub(c, b), m = len(u) * len(v); return m ? Math.acos(Math.max(-1, Math.min(1, dot(u, v) / m))) * 180 / Math.PI : 0; };

// body-frame position of a point: x and z from the pelvis (x toward the shooting side, z forward), y up from the lowest ankle, stature units
function toBody(f, p) {
  const d = sub(p, f.J.pelvis), fy = Math.min(f.J.ankleL.y, f.J.ankleR.y);
  return { x: (d.x * f.side.x + d.z * f.side.z) / f.H, y: (p.y - fy) / f.H, z: (d.x * f.fwd.x + d.z * f.fwd.z) / f.H };
}

// every channel for one frame
function measures(f) {
  const J = f.J, a = f.arm, g = a === 'R' ? 'L' : 'R', m = {};
  m['angle.knee'] = (ang(J.hipL, J.kneeL, J.ankleL) + ang(J.hipR, J.kneeR, J.ankleR)) / 2;
  const tu = sub(J.chest, J.pelvis);
  m['angle.hip'] = 180 - ['L', 'R'].map(S => ang(tu, { x: 0, y: 0, z: 0 }, sub(J['hip' + S], J['knee' + S]))).reduce((x, y) => x + y) / 2;
  m['angle.elbowShoot'] = ang(J['sh' + a], J['elbow' + a], J['wrist' + a]);
  m['angle.elbowGuide'] = ang(J['sh' + g], J['elbow' + g], J['wrist' + g]);
  const dn = sub(J.pelvis, J.chest);
  m['angle.shoulderShoot'] = ang(dn, { x: 0, y: 0, z: 0 }, sub(J['elbow' + a], J['sh' + a]));
  m['angle.shoulderGuide'] = ang(dn, { x: 0, y: 0, z: 0 }, sub(J['elbow' + g], J['sh' + g]));
  { const fo = sub(J['wrist' + a], J['elbow' + a]), ha = sub(J['tip' + a], J['wrist' + a]), fl = len(fo), fu = { x: fo.x / fl, y: fo.y / fl, z: fo.z / fl }, k = dot(ha, fu),
      hp = { x: ha.x - fu.x * k, y: ha.y - fu.y * k, z: ha.z - fu.z * k }, dev = 180 - ang(J['elbow' + a], J['wrist' + a], J['tip' + a]);
    m['angle.wristShoot'] = 180 + (dot(hp, { x: f.fwd.x, y: 0, z: f.fwd.z }) >= 0 ? dev : -dev); }
  m['angle.trunkTilt'] = ang(tu, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 });
  const pts = { ball: f.ball, shootHand: J['palm' + a], guideHand: J['palm' + g] }, B = {};
  const swap = n => a === 'R' ? n : n.replace(/([LR])$/, c => c === 'L' ? 'R' : 'L');   // the shooting side is always called R
  for (const [n, p] of Object.entries(J)) pts[swap(n)] = p;
  for (const [n, p] of Object.entries(pts)) { B[n] = toBody(f, p); for (const k of 'xyz') m['pos.' + n + '.' + k] = B[n][k]; }
  for (const k of 'xyz') m['rel.guideBelowShoot.' + k] = B.shootHand[k] - B.guideHand[k];
  m['rel.guideToBall.y'] = B.guideHand.y - B.ball.y;
  m['rel.guideToBall.x'] = B.guideHand.x - B.ball.x;
  return m;
}

// the time of each mark in the played move: dip (jump starts), set, off (feet leave), release, apex (pelvis highest), land (feet back)
function eventTimes(rec) {
  const F = rec.frames, E = { dip: rec.t0, set: rec.t0 + rec.marks.set, release: rec.rel != null ? rec.rel : rec.t0 + rec.marks.release };
  const off = F.find(f => f.air && f.t >= E.dip); E.off = off ? off.t : E.dip;
  let best = null; for (const f of F) if (f.t >= E.off && f.t <= (rec.land || 1e9) && (!best || f.J.pelvis.y > best.J.pelvis.y)) best = f;
  E.apex = best ? best.t : E.off; E.land = rec.land != null ? rec.land : F[F.length - 1].t;
  return E;
}

// phase of a time: piecewise linear between the reference's marks (only those the played move has, in time order)
function phaseOf(rec, refMarks) {
  const E = eventTimes(rec), pts = Object.entries(refMarks).filter(([k]) => E[k] != null).map(([k, p]) => [E[k], p]).sort((x, y) => x[0] - y[0]);
  return t => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (t - pts[i - 1][0]) / Math.max(1e-6, pts[i][0] - pts[i - 1][0]);
    return pts[pts.length - 1][1];
  };
}

// curves on the reference phase axis: { name: [N values] }, N samples from phase 0 to 1 (frames after landing are dropped)
const f_ok = (rec, f) => rec.land == null || f.t <= rec.land + 1e-9;   // frames after landing are not part of the move
function curves(rec, refMarks, N = 101) {
  const ph = phaseOf(rec, refMarks), per = rec.frames.map(f => ({ p: ph(f.t), f, m: measures(f) })).filter(x => x.p >= 0);
  const out = {}, names = Object.keys(per[0].m);
  for (const n of names) {
    const arr = new Array(N).fill(null);
    for (let i = 0; i < N; i++) {
      const p = i / (N - 1);
      let j = per.findIndex(x => x.p >= p);
      if (j < 0) continue;
      if (j === 0) { arr[i] = per[0].m[n]; continue; }
      const A = per[j - 1], Bq = per[j], k = (p - A.p) / Math.max(1e-9, Bq.p - A.p);
      arr[i] = A.m[n] + (Bq.m[n] - A.m[n]) * k;
    }
    out[n] = arr;
  }
  return { curves: out, per };
}

module.exports = { record, measures, curves, phaseOf, eventTimes, toBody, ang, launch, ROOT };
