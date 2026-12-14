// extract.js: BVH motion capture -> a reference pose track in OUR skeleton's body frame (docs/mocap-pipeline.md).
//   node tools/mocap/extract.js CLIP.bvh OUT.json [--mirror]
// Frame: origin on the floor under the pelvis, +y up, +z the way the hips face, +x the body's LEFT (same as src/anim.js), all in
// SHARES OF STANDING HEIGHT (H = 1), so any build scales it. The shooter's turn about the vertical is taken out (the game owns facing).
// Vertical: y is measured from the lower ankle, standing ankle height = 0.04 (our skeleton's), so the jump's own height is taken out
// (the game's physics owns it) and only the crouch, leg extension and arm lift stay. --mirror flips left and right (a left-handed capture
// used for a right-handed shooter, or the other way round).
// Bones get OUR lengths: each limb keeps the capture's joint places scaled about its root so shoulder-elbow-wrist and hip-knee-ankle
// match our skeleton's bone lengths (skelBuild). A joint-by-joint comparison with the drawn skeleton is then fair.
'use strict';
const fs = require('fs'), { parse, pose } = require('./bvh');
const FPS = 120;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const len = a => Math.hypot(a[0], a[1], a[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mid = (a, b) => mul(add(a, b), 0.5), norm = a => mul(a, 1 / (len(a) || 1e-9));
// OUR proportions, shares of H (src/skeleton.js skelBuild, default wingspan 1.042 H); if skelBuild changes, rebuild and shot-compare shows it.
const reach = 0.5 + 0.79 * 1.042 - 0.82, restArm = reach - 0.06 - 0.054;
const PROP = { shY: 0.82, shHalf: 0.12, neckY: 0.865, headY: 0.935, hipY: 0.52, hipHalf: 0.085, ankleY: 0.04, thigh: 0.245, shin: 0.52 - 0.04 - 0.245 + 0.005, footLen: 0.15, upper: 0.54 * restArm, fore: 0.46 * restArm, hand: 0.108 };
// mocap joint names -> ours
const MAP = { hip: 'UpLeg', knee: 'Leg', ankle: 'Foot', toe: 'ToeBase', sh: 'Arm', elbow: 'ForeArm', wrist: 'Hand' };

function extract(file, opt = {}) {
  const b = parse(file), mirror = !!opt.mirror, Ls = mirror ? 'Right' : 'Left', Rs = mirror ? 'Left' : 'Right';
  const side = { L: Ls, R: Rs };
  const p0 = pose(b, 0), Hm = p0.Head_end[1];                      // standing height in capture units (floor is y = 0 in these files)
  const hipMid = p => mid(p.LeftUpLeg, p.RightUpLeg), stand = { hipY: hipMid(p0)[1], ankleY: Math.min(p0.LeftFoot[1], p0.RightFoot[1]) };
  const frames = [], N = Math.floor((b.frames - 1) * b.dt * FPS);
  for (let i = 0; i <= N; i++) {
    const p = pose(b, Math.min(b.frames - 1, Math.round(i / FPS / b.dt)));
    const m = n => p[n];                                           // capture joint, capture units
    const S = n => { const k = n[0] === 'L' || n[0] === 'R' ? side[n[0]] : ''; return k; }; void S;
    const J = n => m(side[n[0]] + MAP[n.slice(1)]);                 // 'LKnee' style: side letter then our joint
    let left = sub(m(Ls + 'UpLeg'), m(Rs + 'UpLeg')); left = norm([left[0], 0, left[2]]);
    const up = [0, 1, 0], front = [-left[2], 0, left[0]];           // left x up
    const hm = hipMid(p), o = [hm[0], 0, hm[2]], lowAnk = Math.min(m('LeftFoot')[1], m('RightFoot')[1]);
    const dy = lowAnk - stand.ankleY;                              // the jump's own height
    const loc = q => { const d = sub(q, o); return [dot(d, left) * (mirror ? -1 : 1), d[1] - dy, dot(d, front)]; };
    const raw = {};                                                 // capture joints in the body frame, capture units
    raw.pelvis = loc(hm);
    const shM = mid(m(Ls + 'Arm'), m(Rs + 'Arm'));
    raw.chest = loc(shM); raw.head = loc(mid(m('Head'), m('Head_end'))); raw.neck = loc(m('Neck1'));
    for (const s of ['L', 'R']) for (const j of ['hip', 'knee', 'ankle', 'toe', 'sh', 'elbow', 'wrist']) raw[j + s] = loc(J(s + j));
    for (const s of ['L', 'R']) raw['tip' + s] = loc(add(J(s + 'wrist'), mul(norm(sub(m(side[s] + 'HandIndex1'), J(s + 'wrist'))), 1)));   // direction only; length set below
    // scale to OUR bone lengths, root outwards, every length in shares of H
    const U = 1 / Hm, J2 = {}, v = n => mul(raw[n], U);
    const torso = sub(v('chest'), v('pelvis')), tl = len(torso), tScale = (PROP.shY - PROP.hipY) / tl;
    J2.pelvis = [v('pelvis')[0], v('pelvis')[1] + (PROP.hipY - stand.hipY * U), v('pelvis')[2]];   // keep the capture's own crouch: standing pelvis -> our hip height
    J2.chest = add(J2.pelvis, mul(torso, tScale));
    const upDir = norm(torso);
    J2.neck = add(J2.pelvis, mul(upDir, PROP.neckY - PROP.hipY));
    const nh = sub(v('head'), v('neck')), nl = len(nh);                // the head tilts as the capture's does (neck to head centre, our length)
    J2.head = add(J2.neck, mul(nh, (PROP.headY - PROP.neckY) / nl));
    const hw = len(sub(v('hipL'), v('hipR'))) / 2, sw = len(sub(v('shL'), v('shR'))) / 2;
    for (const s of ['L', 'R']) {
      const sg = s === 'L' ? 1 : -1;
      J2['hip' + s] = add(J2.pelvis, mul(sub(v('hip' + s), v('pelvis')), PROP.hipHalf / hw));
      J2['sh' + s] = add(J2.chest, mul(sub(v('sh' + s), v('chest')), PROP.shHalf / sw));
      const limb = (root, a, bb, la, lb, c) => {                     // two-bone limb: keep the capture's joint directions, set our lengths
        const A = sub(v(a + s), v(root + s)), B = sub(v(bb + s), v(a + s));
        const r = J2[root + s], p1 = add(r, mul(norm(A), la)), p2 = add(p1, mul(norm(B), lb)); void c; return [p1, p2];
      };
      const [kn, an] = limb('hip', 'knee', 'ankle', PROP.thigh, PROP.shin);
      J2['knee' + s] = kn; J2['ankle' + s] = an;
      const toeDir = norm(sub(v('toe' + s), v('ankle' + s))); J2['toe' + s] = add(an, mul(toeDir, PROP.footLen * 0.75));
      const [el, wr] = limb('sh', 'elbow', 'wrist', PROP.upper, PROP.fore);
      J2['elbow' + s] = el; J2['wrist' + s] = wr;
      const hd = norm(sub(raw['tip' + s], raw['wrist' + s])); J2['tip' + s] = add(wr, mul(hd, PROP.hand));
      void sg;
    }
    // the feet: the capture's ankle heights are kept (contact), so shift the legs' lengths error into the pelvis? no: keep the chain
    frames.push({ t: i / FPS, air: dy * U, J: J2 });
  }
  return { source: file.split('/').pop(), fps: FPS, srcH: Hm, frames };
}
if (require.main === module) {
  const [, , file, out, ...rest] = process.argv;
  const r = extract(file, { mirror: rest.includes('--mirror') });
  const q = x => Math.round(x * 10000) / 10000;
  for (const f of r.frames) for (const k in f.J) f.J[k] = f.J[k].map(q);
  fs.writeFileSync(out, JSON.stringify(r));
  console.log(out, r.frames.length, 'frames at', FPS, 'fps, source height', r.srcH.toFixed(2), 'units');
}
module.exports = { extract, PROP };
