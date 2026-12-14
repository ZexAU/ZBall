// build-shot.js: builds src/shotref.js, the jump shot's reference, from a motion-capture clip (docs/mocap-pipeline.md).
//   node tools/mocap/build-shot.js [CLIP.bvh]        (default: the CMU clip 124_05 fetched by tools/mocap/fetch.sh)
// Steps: extract (our skeleton's proportions, body frame, shares of H) -> name the events (dip, take-off, release, apex, landing) ->
// apply the listed FORM CORRECTIONS (the only places the reference is not the capture, each printed with its size) -> fit
// Hermite tracks to every drawn joint -> write src/shotref.js. Pure Node, deterministic.
'use strict';
const fs = require('fs'), path = require('path');
const { extract, PROP } = require('./extract'), { fit } = require('./fit'), V = require('./ik');
const CLIP = process.argv[2] || '/tmp/mocap/124_05.bvh', OUT = path.join(__dirname, '..', '..', 'src', 'shotref.js');
const T0 = 2.95, T1 = 4.25;                                   // the window kept, capture seconds
const SHIFT_Y = PROP.ankleY - (PROP.hipY - PROP.thigh - PROP.shin);   // our standing ankle height less where the chain puts it (0.005)
const ang = (a, b, c) => { const u = V.sub(a, b), v = V.sub(c, b); return Math.acos(Math.max(-1, Math.min(1, V.dot(u, v) / (V.len(u) * V.len(v))))) * 180 / Math.PI; };
const ref = extract(CLIP, {});
const F = ref.frames.filter(f => f.t >= T0 - 1e-9 && f.t <= T1 + 1e-9);
for (const f of F) for (const k in f.J) f.J[k][1] += SHIFT_Y;
// ---- marks
const kneeAng = f => (ang(f.J.hipL, f.J.kneeL, f.J.ankleL) + ang(f.J.hipR, f.J.kneeR, f.J.ankleR)) / 2;
let iDip = 0; for (let i = 0; i < F.length && F[i].air < 0.02; i++) if (F[i].J.pelvis[1] < F[iDip].J.pelvis[1]) iDip = i;
let iOff = iDip; while (F[iOff].air < 0.02) iOff++; iOff -= 1;
let iApex = iOff; for (let i = iOff; i < F.length; i++) if (F[i].air > F[iApex].air) iApex = i;
let iRel = iOff; while (ang(F[iRel].J.shR, F[iRel].J.elbowR, F[iRel].J.wristR) < 155 || ang(F[iRel].J.elbowR, F[iRel].J.wristR, F[iRel].J.tipR) < 160) iRel++;   // the arm is out and the wrist has snapped through
let iLand = iApex; while (F[iLand].air > 0.03) iLand++;
const marks = { dip: F[iDip].t, off: F[iOff].t, release: F[iRel].t, apex: F[iApex].t, land: F[iLand].t, end: F[F.length - 1].t };
console.log('marks (capture s):', JSON.stringify(marks));
// ---- form corrections
const corr = [];
// the game's fixed release point (src/handling.js ANCHORS.shoot) in shares of a 1.9 m body: the palm leaves the hand here whatever the build
// The drawn palm sits under the ball, a little behind it (src/handling.js playerHandPos: 0.9 r down, 0.45 r back, r = 0.12 m ball radius), so the palm's place is the ball's less that.
const BALL_R = 0.12, ANCHOR = { x: -0.1 / 1.9, y: (2.25 - 0.9 * BALL_R) / 1.9, z: (0.22 - 0.45 * BALL_R) / 1.9 };   // x: right of centre is -x
const SHOOT_ELBOW = [-0.05, -1, 0.15];
const GUIDE_ELBOW = [0.35, -0.9, 0.25], GUIDE_CAP = 0.02, GUIDE_SIDE = 0.14;                                            // guide palm at most this far above the head centre (share of H)
const lerp = (a, b, k) => a + (b - a) * k;
const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function rotTo(v, a, b) {   // v turned by the rotation that takes unit a to unit b (Rodrigues)
  const ax = V.cross(a, b), sn = V.len(ax), cs = V.dot(a, b);
  if (sn < 1e-9) return v;
  const k = V.mul(ax, 1 / sn);
  return V.add(V.add(V.mul(v, cs), V.mul(V.cross(k, v), sn)), V.mul(k, V.dot(k, v) * (1 - cs)));
}
function rebuildArm(f, s, T, poleOverride) {                       // put the palm on T, keeping the capture's wrist bend: the hand turns with the new forearm
  const J = f.J, sh = J['sh' + s], fo0 = V.norm(V.sub(J['wrist' + s], J['elbow' + s])), hd0 = V.norm(V.sub(J['tip' + s], J['wrist' + s]));
  const pole = poleOverride || V.sub(J['elbow' + s], sh); let hd = hd0, a;
  for (let i = 0; i < 4; i++) { a = V.ik2(sh, V.sub(T, V.mul(hd, PROP.hand * 0.5)), PROP.upper, PROP.fore, pole); hd = rotTo(hd0, fo0, V.norm(V.sub(a.end, a.mid))); }
  J['elbow' + s] = a.mid; J['wrist' + s] = a.end; J['tip' + s] = V.add(a.end, V.mul(hd, PROP.hand));
}
const palm = (f, s) => V.add(f.J['wrist' + s], V.mul(V.norm(V.sub(f.J['tip' + s], f.J['wrist' + s])), PROP.hand * 0.5));
{ // (1) the shooting palm reaches the game's release point: the correction grows from the set point to the release, holds to just after it, then fades out
  const f0 = F[iRel], d = V.sub(ANCHOR_AT(f0), palm(f0, 'R')); corr.push('release point: shooting palm moved ' + (V.len(d) * 100).toFixed(1) + ' % of height (dx ' + d[0].toFixed(3) + ', dy ' + d[1].toFixed(3) + ', dz ' + d[2].toFixed(3) + ') to the game release anchor');
  const tSet = marks.off + 0.1, tFade0 = marks.release + 0.04, tFade1 = marks.release + 0.3;
  for (const f of F) { const w = sm((f.t - tSet) / (marks.release - tSet)) * (1 - sm((f.t - tFade0) / (tFade1 - tFade0))); if (w > 1e-4) rebuildArm(f, 'R', V.add(palm(f, 'R'), V.mul(d, w))); }
}
function ANCHOR_AT() { return [ANCHOR.x, ANCHOR.y, ANCHOR.z]; }
{ // (1b) the shooting elbow stays under the ball: the capture's subject carries it 0.08 to 0.10 of height outside the shoulder-to-wrist line (a bent-out arm: the elbow
  // flare). The elbow's bend direction is turned toward down and a little forward (SHOOT_ELBOW), over the set point to just after the release, the palm unchanged.
  const tSet = marks.off + 0.05, tFade0 = marks.release + 0.04, tFade1 = marks.release + 0.3; let worst = 0;
  const flare = f => { const sh = f.J.shR, el = f.J.elbowR, wr = f.J.wristR, v = V.sub(wr, sh), l2 = V.dot(v, v) || 1, w = V.sub(el, sh), t = V.dot(w, v) / l2, px = w[0] - v[0] * t; return -px; };   // + = outside the line (right arm: -x)
  const before = F.map(flare);
  for (const f of F) { const w = sm((f.t - tSet) / (marks.release - 0.05 - tSet)) * (1 - sm((f.t - tFade0) / (tFade1 - tFade0))); if (w < 1e-4) continue;
    const cap0 = V.norm(V.sub(f.J.elbowR, f.J.shR)), pole = V.norm([lerp(cap0[0], SHOOT_ELBOW[0], w), lerp(cap0[1], SHOOT_ELBOW[1], w), lerp(cap0[2], SHOOT_ELBOW[2], w)]); rebuildArm(f, 'R', palm(f, 'R'), pole); }
  F.forEach((f, i) => { if (f.t >= marks.off + 0.1 && f.t <= marks.release + 0.1) worst = Math.max(worst, before[i] - flare(f)); });
  corr.push('shooting elbow: bend direction turned toward down and a little forward ([' + SHOOT_ELBOW.join(', ') + ']) from the set point to just after the release, palm unchanged: the elbow sits up to ' + (worst * 100).toFixed(1) + ' % of height closer to the shoulder-to-wrist line than the capture');
}
{ // (2) the guide palm never rises above the forehead: the capture's subject takes both hands overhead (a two-hand push), a real jump shot's guide hand stays beside the ball
  let worst = 0, wideMost = 0;
  for (const f of F) {
    const t = f.t, p = palm(f, 'L'), T = p.slice();
    // every correction fades in and out (no frame-to-frame jump in the arm): the height cap from the take-off on, the side limit from just before the release until 0.1 s after the landing
    const wCap = sm((t - marks.off) / 0.06), wSide = sm((t - (marks.release - 0.05)) / 0.05) * (1 - sm((t - (marks.land + 0.1)) / 0.25));
    const capY = f.J.head[1] + GUIDE_CAP * (1 - sm((t - marks.release) / 0.1));   // 0.02 above the head centre until the release, then settling to head height
    if (p[1] > capY) { worst = Math.max(worst, p[1] - (f.J.head[1] + GUIDE_CAP)); T[1] = lerp(p[1], capY, wCap); }
    if (p[0] > GUIDE_SIDE) { wideMost = Math.max(wideMost, p[0] - GUIDE_SIDE); T[0] = lerp(p[0], GUIDE_SIDE, wSide); }
    // a guide hand beside the ball at the forehead has its elbow low, out and a little forward (the capture's arm was up overhead, so its elbow pointed up)
    const wPole = sm((t - marks.off) / 0.1) * (1 - sm((t - (marks.land + 0.1)) / 0.25));
    const sh = f.J.shL, cap0 = V.norm(V.sub(f.J.elbowL, sh)), pole = V.norm([lerp(cap0[0], GUIDE_ELBOW[0], wPole), lerp(cap0[1], GUIDE_ELBOW[1], wPole), lerp(cap0[2], GUIDE_ELBOW[2], wPole)]);
    if (wPole > 0 || T[0] !== p[0] || T[1] !== p[1]) rebuildArm(f, 'L', T, pole);
  }
  corr.push('guide elbow pointed low and out (the capture had it overhead); guide hand capped at ' + GUIDE_CAP + ' of height above the head centre (capture went up to ' + worst.toFixed(3) + ' higher) and held within ' + GUIDE_SIDE + ' of the midline from the release to the landing (capture went ' + wideMost.toFixed(3) + ' wider)');
}
{ // the landing: the capture's guide arm drops about 11 m/s in two frames as the feet hit; a moving average over 0.14 s from just before the landing takes the peak down (positions only)
  const W = 8, src = F.map(f => ({ elbowL: f.J.elbowL.slice(), wristL: f.J.wristL.slice(), tipL: f.J.tipL.slice() })); let peak = 0;
  F.forEach((f, i) => { const ws = sm((f.t - (marks.land - 0.1)) / 0.1); if (ws <= 0) return;
    for (const j of ['elbowL', 'wristL', 'tipL']) { const a = [0, 0, 0]; let n = 0; for (let k = Math.max(0, i - W); k <= Math.min(F.length - 1, i + W); k++, n++) for (let c = 0; c < 3; c++) a[c] += src[k][j][c]; for (let c = 0; c < 3; c++) { const nv = a[c] / n; peak = Math.max(peak, Math.abs(nv - src[i][j][c])); f.J[j][c] = lerp(src[i][j][c], nv, ws); } } });
  corr.push('guide arm smoothed over 0.14 s from just before the landing (the capture\'s arm drops about 11 m/s in two frames at touchdown; moved by at most ' + peak.toFixed(3) + ' of height)'); }
console.log(corr.join('\n'));
// ---- fit
const JOINTS = ['pelvis', 'chest', 'neck', 'head', 'shL', 'shR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'tipL', 'tipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'];
const ts = F.map(f => f.t), tr = {}; let keys = 0, worst = 0;
const q = x => Math.round(x * 10000) / 10000;
for (const j of JOINTS) for (let a = 0; a < 3; a++) {
  const r = fit(ts, F.map(f => f.J[j][a]), 0.002); keys += r.keys.length; worst = Math.max(worst, r.maxErr);
  (tr[j] || (tr[j] = []))[a] = r.keys.map(k => [q(k.t), q(k.v), q(k.m)]);
}
console.log('fitted', JOINTS.length * 3, 'tracks,', keys, 'keys, worst fit error', worst.toFixed(4), 'of height');
const body = JSON.stringify({ marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, q(v)])), tracks: tr });
fs.writeFileSync(OUT, `// shotref.js: GENERATED by tools/mocap/build-shot.js from motion capture. Do not edit by hand; rebuild instead.
// Source: Carnegie Mellon University Graphics Lab Motion Capture Database, clip 124_05 "Basketball Jump Shot" (subject 124), BVH conversion by
// cgspeed / Shriinivas. The CMU data is free to use for any purpose ("CMU places no restrictions on the use of the original dataset").
// Credit: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
// What it holds: the drawn joints of OUR skeleton over capture time, in the body frame (+x left, +y up, +z forward, origin on the floor
// under the pelvis, shares of standing height), as Hermite tracks (src/moves.js format) [t, v, m]. Form corrections (listed in
// docs/mocap-pipeline.md): ${corr.map(c => c.replace(/\*/g, '')).join('; ')}.
'use strict';
const SHOT_REF = ${body};
`);
// every joint at 60 Hz, for the strips and the docs figures (not shipped with the game)
{ const step = 2, pick = F.filter((f, i) => i % step === 0), r4 = a => a.map(x => Math.round(x * 1000) / 1000);
  fs.writeFileSync(path.join(__dirname, 'shot-ref-joints.json'), JSON.stringify({ t: pick.map(f => Math.round(f.t * 1000) / 1000), J: pick.map(f => Object.fromEntries(Object.entries(f.J).map(([k, v]) => [k, r4(v)]))) })); }
// the same reference as data/reference/jumpshot.json (shared format, tooling thread): body-frame positions in stature units, x toward the shooting side,
// 101 samples over phase 0..1 from the take-off (the game's press) to the landing; the first 20 samples are null (the game blends into the capture and gathers the ball there), marks as phases. Single capture subject, so no spread: sd 0.05 H is this repo's tolerance (about a frame of timing at the fast moments).
{ const P0 = marks.off, P1 = marks.land, at = tt => { let i = 0; while (i < F.length - 2 && F[i + 1].t < tt) i++; const a = F[i], b = F[i + 1], k = (tt - a.t) / (b.t - a.t || 1); return j => a.J[j].map((v, c) => v + (b.J[j][c] - v) * k); };
  const ch = {}, n3 = ['x', 'y', 'z'];
  for (let i = 0; i <= 100; i++) { const g = at(P0 + (P1 - P0) * i / 100); for (const j of JOINTS) { const p = g(j); n3.forEach((ax, c) => { const key = 'pos.' + j + '.' + ax; (ch[key] || (ch[key] = { unit: 'stature', plane: ax === 'z' ? 'sagittal' : ax === 'x' ? 'frontal' : '3d', source: 'cmu124_05', note: 'capture 124_05 on our proportions, body frame, shares of height (docs/mocap-pipeline.md)', sd: 0.05, mean: [] })).mean.push(i < (/^(elbow|wrist|tip)R$/.test(j) ? 30 : 20) ? null : Math.round((ax === 'x' ? -p[c] : p[c]) * 10000) / 10000); }); } }
  const ph = x => Math.round((x - P0) / (P1 - P0) * 1000) / 1000;
  fs.mkdirSync(path.join(__dirname, '..', '..', 'data', 'reference'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, '..', '..', 'data', 'reference', 'jumpshot.json'), JSON.stringify({ move: 'jumpshot', sources: ['cmu124_05'], samples: 101, entry: 'jumper', note: 'Our skeleton proportions, body frame (x toward the shooting side, y up, z forward, origin under the pelvis, y from the lowest ankle), with the form corrections listed in docs/mocap-pipeline.md applied. Positions are in shares of standing height.', marks: { dip: 0, release: ph(marks.release), apex: ph(marks.apex), land: 1 }, duration_s: Math.round((P1 - P0) * 1000) / 1000, channels: ch }));
}
console.log('wrote', OUT, (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB');
