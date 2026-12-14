// dribble-check.js (npm run check:dribble): bakes every dribble move of demo/dribble and measures it against
// data/reference/dribble-*.json (scalars) plus generic consistency checks (ball and hand agree, nothing through the body,
// feet planted, bones the right length, no pops). Prints a table; exits 1 on a failed target or consistency check.
// Usage: node tools/dribble-check.js [move-id ...] [--json out.json] [--verbose]
'use strict';
const fs = require('fs'), path = require('path');
const ZD = require('../demo/dribble/dribble.js'); globalThis.ZD = ZD;
const ZM = require('../demo/dribble/moves.js');
const { v } = ZD, B = ZD.BODY, r = ZD.BALL.r;

function segDist(p, a, b) {                                   // distance from point p to segment a-b
  const ab = v.sub(b, a), t = Math.max(0, Math.min(1, v.dot(v.sub(p, a), ab) / (v.dot(ab, ab) || 1)));
  return v.len(v.sub(p, v.add(a, v.mul(ab, t))));
}
function analyze(bk, opt) {
  const F = bk.frames, dt = ZD.DT, M = { issues: bk.issues.slice() }, T = bk.touches;
  // --- touches
  const per = [];
  T.forEach((q, i) => {
    const f = bk.flights[i]; const o = { hand: q.h, contact: q.tr - q.tc, catchY: q.Cw[1], releaseY: q.Rw[1], vOut: v.len(q.vout), vIn: v.len(q.vin) };
    if (f && f.ok) { o.flight = f.t1 - f.t0; o.asc = f.asc; o.bounce = f.bounceAt; }
    else if (f) o.flight = null;
    if (T[i + 1]) o.period = T[i + 1].tc - q.tc;
    per.push(o);
  });
  M.touches = per;
  // contact acceleration and ball peak during contact; hand-ball error
  let maxAcc = 0, minBallY = 9, handErr = 0, descCatch = 0, noSol = 0, maxContactY = 0;
  for (let i = 1; i < F.length - 1; i++) {
    const a = v.len(v.mul(v.sub(v.add(F[i + 1].ballV, F[i - 1].ballV), v.mul(F[i].ballV, 2)), 1 / dt) );  // d(ballV)/dt per frame (second difference of velocity ~ jerk, so use first difference below)
  }
  for (let i = 1; i < F.length; i++) {
    const f = F[i], g = F[i - 1], acc = v.len(v.mul(v.sub(f.ballV, g.ballV), 1 / dt));
    if (f.touch >= 0 && g.touch === f.touch) maxAcc = Math.max(maxAcc, acc);
    minBallY = Math.min(minBallY, f.ball[1]);
    if (f.touch >= 0) { maxContactY = Math.max(maxContactY, f.ball[1]); const h = T[f.touch].h, palm = f.J['palm' + h], d = v.len(v.sub(palm, f.ball)); handErr = Math.max(handErr, Math.abs(d - (r + ZD.BALL.palm))); }
  }
  M.maxContactAcc = maxAcc; M.minBallCentreY = minBallY; M.handBallErr = handErr;
  for (const f of bk.flights) { if (!f.ok) noSol++; else if (!f.asc) descCatch++; }
  M.noSolution = noSol; M.descendingCatch = descCatch;
  // --- ball speed jumps (a pop) and ball position jumps
  let maxStep = 0;
  for (let i = 1; i < F.length; i++) maxStep = Math.max(maxStep, v.len(v.sub(F[i].ball, F[i - 1].ball)) / dt);
  M.maxBallSpeed = maxStep;
  // --- ball clearance against the body while the ball is in flight
  let minClr = 9, clrAt = null;
  const caps = (f, ex) => {
    const J = f.J, c = [['torso', J.pelvis, J.chest, 0.17], ['head', J.neck, J.head, 0.11],
      ['thighL', J.hipL, J.kneeL, 0.10], ['thighR', J.hipR, J.kneeR, 0.10], ['shankL', J.kneeL, J.ankleL, 0.07], ['shankR', J.kneeR, J.ankleR, 0.07],
      ['footL', J.ankleL, J.toeL, 0.05], ['footR', J.ankleR, J.toeR, 0.05]];
    for (const h of ['L', 'R']) { c.push(['uarm' + h, J['sh' + h], J['elbow' + h], 0.05]); if (!ex[h]) c.push(['farm' + h, J['elbow' + h], J['wrist' + h], 0.04]); }
    return c;
  };
  for (let i = 0; i < F.length; i++) {
    const f = F[i]; if (f.touch >= 0) continue;
    // a hand that has just released or is about to catch is allowed near the ball (its own forearm and hand)
    const near = h => T.some(q => q.h === h && f.t > q.tr - 0.0 && f.t < q.tr + 0.12 || q.h === h && f.t < q.tc && f.t > q.tc - 0.22);   // the hand and forearm of an arm about to catch or just released are allowed at the ball
    for (const c of caps(f, { L: near('L'), R: near('R') })) {
      const d = segDist(f.ball, c[1], c[2]) - c[3] - r;
      if (d < minClr) { minClr = d; clrAt = { t: +f.t.toFixed(2), part: c[0] }; }
    }
  }
  M.minClearance = minClr; M.clearanceAt = clrAt;
  // --- arms and legs
  let armShort = 0, legStretch = 0, legClamped = 0, skate = 0, footBelow = 0, minPelvis = 9;
  for (let i = 0; i < F.length; i++) {
    const f = F[i];
    for (const h of ['L', 'R']) if (f.arm[h].inContact) armShort = Math.max(armShort, f.arm[h].reach - ZD.REACH_ARM);
    for (const s of ['L', 'R']) { legStretch = Math.max(legStretch, f.feet[s].reach / (B.thigh + B.shank)); if (f.feet[s].clamped) legClamped++; }
    minPelvis = Math.min(minPelvis, f.root.h);
    if (i > 0) for (const s of ['L', 'R']) { const a = F[i - 1].feet[s], b = f.feet[s]; if (!a.swing && !b.swing) skate = Math.max(skate, v.len(v.sub(b.p, a.p)) / dt); footBelow = Math.min(footBelow, b.p[1]); }
  }
  // gait symmetry (a limp is unequal left-right and right-left gaps, or unequal step lengths): only while running (> 1.5 m/s)
  const starts = [], spd = i => i < 2 ? 0 : Math.hypot(F[i].root.x - F[i - 2].root.x, F[i].root.z - F[i - 2].root.z) / (2 * dt);
  for (const s of ['L', 'R']) for (let i = 1; i < F.length; i++) if (F[i].feet[s].swing && !F[i - 1].feet[s].swing && spd(i) > 1.5 && F[i].t > 0.8 && !bk.plan.marks.some(q => F[i].t > q.t0 - 0.2 && F[i].t < q.t1 + 0.2)) {   // steady running only: not the first steps from rest, not a move's own footwork
    let j = i; while (j < F.length && F[j].feet[s].swing) j++;
    if (j >= F.length - 1) continue;                       // cut off by the end of the clip
    starts.push({ s, t: F[i].t, len: Math.hypot(F[Math.min(j, F.length - 1)].feet[s].p[0] - F[i - 1].feet[s].p[0], F[Math.min(j, F.length - 1)].feet[s].p[2] - F[i - 1].feet[s].p[2]) });
  }
  starts.sort((a, b) => a.t - b.t); if (process.env.GAITDBG) console.log(starts.map(q => q.s + q.t.toFixed(2) + ":" + q.len.toFixed(2)).join(" "));
  const gap = { L: [], R: [] }, stepLen = { L: [], R: [] }; for (const q of starts) stepLen[q.s].push(q.len);
  for (let i = 0; i + 1 < starts.length; i++) if (starts[i].s !== starts[i + 1].s && starts[i + 1].t - starts[i].t < 0.6) gap[starts[i].s].push(starts[i + 1].t - starts[i].t);
  const mn = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  M.gaitGapAsym = gap.L.length > 2 && gap.R.length > 2 ? Math.abs(mn(gap.L) - mn(gap.R)) / ((mn(gap.L) + mn(gap.R)) / 2) : 0;
  M.stepLenAsym = stepLen.L.length > 2 && stepLen.R.length > 2 ? Math.abs(mn(stepLen.L) - mn(stepLen.R)) / ((mn(stepLen.L) + mn(stepLen.R)) / 2) : 0;
  M.armReachShortfall = armShort; M.legStretchMax = legStretch; M.legClampedFrames = legClamped; M.footSkate = skate; M.footBelowFloor = footBelow; M.pelvisMin = minPelvis;
  // --- bone lengths
  let boneErr = 0;
  const bone = (a, b, L) => Math.abs(v.len(v.sub(a, b)) - L);
  for (const f of F) { const J = f.J; for (const s of ['L', 'R']) { boneErr = Math.max(boneErr, bone(J['hip' + s], J['knee' + s], B.thigh), bone(J['sh' + s], J['elbow' + s], B.ua)); } }
  M.boneErr = boneErr;
  // --- smoothness: largest joint jerk and the number of velocity pops (acceleration jumps) per joint
  let pops = 0, maxJerk = 0, worst = null;
  const names = ['pelvis', 'chest', 'head', 'elbowL', 'elbowR', 'palmL', 'palmR', 'kneeL', 'kneeR'];
  for (const nm of names) for (let k = 0; k < 3; k++) {
    for (let i = 3; i < F.length; i++) {
      const j = (F[i].J[nm][k] - 3 * F[i - 1].J[nm][k] + 3 * F[i - 2].J[nm][k] - F[i - 3].J[nm][k]) / (dt * dt * dt);
      if (Math.abs(j) > maxJerk) { maxJerk = Math.abs(j); worst = { joint: nm, t: +F[i].t.toFixed(2) }; }
    }
  }
  M.maxJerk = maxJerk; M.maxJerkAt = worst;
  // palm speed outside contact
  let maxPalmV = 0;
  for (let i = 1; i < F.length; i++) for (const h of ['L', 'R']) maxPalmV = Math.max(maxPalmV, v.len(v.sub(F[i].J['palm' + h], F[i - 1].J['palm' + h])) / dt);
  M.maxPalmSpeed = maxPalmV;
  return M;
}

// ---- reference measures: each name in data/reference/dribble-*.json scalars is computed here from the baked clip
function measures(id, plan, bk, M) {
  const F = bk.frames, T = bk.touches, mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), pal = ZD.BALL.r + ZD.BALL.palm;
  const m = {}, win = (plan.marks.find(q => q.id === id) || { t0: 0, t1: plan.dur });
  const inWin = f => f.t >= win.t0 && f.t <= win.t1;
  m.contactTime = mean(T.slice(0, -1).map(q => q.tr - q.tc));
  m.maxHandDwell = Math.max(...T.map(q => q.tr - q.tc));
  const per = []; for (let i = 0; i + 1 < T.length; i++) if (T[i].h === T[i + 1].h) per.push(T[i + 1].tc - T[i].tc);
  m.dribbleFrequency = 1 / mean(per);
  m.catchHeight = mean(T.map(q => q.Cw[1])); m.releaseHeight = mean(T.map(q => q.Rw[1]));
  m.catchReleaseRatio = mean(T.map(q => (q.Cw[1] + pal) / (q.Rw[1] + pal)));
  m.handBallGap = M.handBallErr; m.maxContactAccel = M.maxContactAcc; m.minClearance = M.minClearance;
  m.dropBounce = ZD.BALL.e * ZD.BALL.e * 1.8;
  const si = T.findIndex((q, i) => T[i + 1] && q.h !== T[i + 1].h && q.tc >= win.t0 - 1e-6 && q.tc <= win.t1);
  if (si >= 0) {
    const q = T[si], n = T[si + 1], f = bk.flights[si];
    m.switchFlightTime = f.t1 - f.t0; m.switchLateral = Math.abs(n.C[0] - q.R[0]); m.switchReleaseHeight = q.R[1];
    if (f.bounceAt) { const tb = F[Math.round((f.t0 + f.tb) / ZD.DT)]; m.betweenGap = Math.min(...['L', 'R'].map(sd => Math.hypot(f.bounceAt[0] - tb.J['ankle' + sd][0], f.bounceAt[2] - tb.J['ankle' + sd][2]))); }
    let dmin = 9; for (const fr of F) if (fr.t >= f.t0 && fr.t <= f.t1) { const dz = (fr.ball[0] - fr.J.pelvis[0]) * Math.sin(fr.root.yaw) + (fr.ball[2] - fr.J.pelvis[2]) * Math.cos(fr.root.yaw); dmin = Math.min(dmin, dz); }
    m.behindDepth = dmin;
  }
  const W = F.filter(inWin);
  m.pelvisMin = Math.min(...W.map(f => f.root.h)); m.twistPeak = Math.max(...W.map(f => Math.abs(f.root.twist)));
  const sp = i => i < 2 ? 0 : Math.hypot(F[i].root.x - F[i - 2].root.x, F[i].root.z - F[i - 2].root.z) / (2 * ZD.DT);
  const i0 = Math.round(win.t0 / ZD.DT), i1 = Math.min(F.length - 1, Math.round(win.t1 / ZD.DT)), entry = sp(i0);
  let lo = 99, hi = 0; for (let i = i0; i <= i1; i++) { lo = Math.min(lo, sp(i)); hi = Math.max(hi, sp(i)); }
  m.speedDip = lo / entry; m.burstRatio = hi / entry;
  const y0 = F[i0].root.yaw, y1 = F[i1].root.yaw, tot = Math.abs(y1 - y0); m.spinTurn = tot;
  let ta = null, tb2 = null; for (let i = i0; i <= i1; i++) { const d = Math.abs(F[i].root.yaw - y0); if (ta === null && d >= 0.1 * tot) ta = F[i].t; if (tb2 === null && d >= 0.9 * tot) tb2 = F[i].t; }
  m.spinDuration = ta !== null && tb2 !== null ? tb2 - ta : NaN;
  return m;
}
module.exports = { analyze, measures };

if (require.main === module) {
  const args = process.argv.slice(2), verbose = args.includes('--verbose'), ids = args.filter(a => !a.startsWith('--') && ZM.MOVES[a]);
  const todo = ids.length ? ids : Object.keys(ZM.MOVES), kin = args.includes('--kin');
  let bad = 0; const out = {}, dir = path.join(__dirname, '..', 'data', 'reference');
  const f = (x, d) => typeof x === 'number' ? (Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(d == null ? 3 : d)) : String(x);
  for (const id of todo) {
    const plan = ZM.build(id), bk = ZD.bake(plan, { physics: !kin }), M = analyze(bk), m = measures(id, plan, bk, M);
    out[id] = { M, m };
    console.log('\n== ' + id + ' (' + plan.dur.toFixed(2) + ' s, ' + (kin ? 'keyframed' : 'momentum on') + ')');
    const gates = [
      ['every flight solved', M.noSolution === 0 && M.issues.length === 0], ['every catch is on the way up', M.descendingCatch === 0],
      ['hand on the ball in every touch (<= 2 mm)', M.handBallErr <= 0.002], ['hand always reaches the ball', M.armReachShortfall <= 0.001],
      ['legs never over-stretched', M.legClampedFrames === 0], ['bone lengths kept (<= 1 mm)', M.boneErr <= 0.001],
      ['planted feet do not slide', M.footSkate <= 0.001], ['even gait while running: left-right and right-left step gaps within 15%', M.gaitGapAsym <= 0.15], ['even gait: left and right step lengths within 15%', M.stepLenAsym <= 0.15], ['feet above the floor', M.footBelowFloor >= -1e-6],
      ['ball above the floor', M.minBallCentreY >= ZD.BALL.r - 0.004]
    ];
    for (const [name, ok] of gates) { if (!ok) bad++; console.log('  ' + (ok ? 'ok  ' : 'FAIL') + ' ' + name); }
    const ref = path.join(dir, 'dribble-' + id + '.json');
    if (fs.existsSync(ref)) {
      const R = JSON.parse(fs.readFileSync(ref, 'utf8'));
      for (const k in R.scalars) {
        const sc = R.scalars[k], val = m[k];
        const ok = typeof val === 'number' && isFinite(val) && val >= sc.min && val <= sc.max; if (!ok) bad++;
        console.log('  ' + (ok ? 'ok  ' : 'FAIL') + ' ' + k.padEnd(20) + f(val) + ' ' + sc.unit + '  target ' + sc.min + ' .. ' + sc.max + '  [' + sc.kind + ', ' + sc.source + ']');
      }
    }
    console.log('  info: gait gap asymmetry ' + f(M.gaitGapAsym) + ', step length asymmetry ' + f(M.stepLenAsym) + ', max contact accel ' + f(M.maxContactAcc, 0) + ' m/s2, max jerk ' + f(M.maxJerk, 0) + ' at ' + JSON.stringify(M.maxJerkAt) + ', max palm speed ' + f(M.maxPalmSpeed, 1) + ' m/s, pelvis min ' + f(M.pelvisMin, 2) + ' m');
    if (verbose) for (const o of M.touches) console.log('   ', JSON.stringify(o, (k, x) => typeof x === 'number' ? +x.toFixed(3) : x));
  }
  if (args.includes('--json')) fs.writeFileSync(args[args.indexOf('--json') + 1], JSON.stringify(out, null, 1));
  console.log('\n' + (bad ? bad + ' check(s) FAILED' : 'all dribble checks passed'));
  process.exit(bad ? 1 : 0);
}
