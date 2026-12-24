// shape.js: how he carries himself, in numbers, from joints alone. one(J) -> cm and degrees; gather(list of { J, v }) -> elbow, swing, knees
// elbow out: elbow from its shoulder, along the line of the shoulders, + away from the trunk. hand fw: hand's middle ahead of the hips. pump: the upper arm's angle fore (+) and aft from hanging. bend: the elbow's bend, 0 straight
'use strict';
const D = 180 / Math.PI, sub = (a, b) => [a.x - b.x, a.y - b.y, a.z - b.z], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
const lineOf = J => { let x = J.shL.x - J.shR.x + J.hipL.x - J.hipR.x, z = J.shL.z - J.shR.z + J.hipL.z - J.hipR.z; const l = Math.hypot(x, z) || 1; return [x / l, 0, z / l]; };
function one(J) {
  const L = lineOf(J), A = [-L[2], 0, L[0]], S = sub(J.shL, J.shR), sl = Math.hypot(S[0], S[2]) || 1, W = [S[0] / sl, 0, S[2] / sl], r = {};
  for (const n of ['L', 'R']) { const g = n === 'L' ? 1 : -1, u = sub(J['elbow' + n], J['sh' + n]), f = sub(J['wrist' + n], J['elbow' + n]), h = { x: (J['wrist' + n].x + J['tip' + n].x) / 2, y: (J['wrist' + n].y + J['tip' + n].y) / 2, z: (J['wrist' + n].z + J['tip' + n].z) / 2 }, p = sub(h, J.pelvis);
    r[n] = { out: 100 * g * dot(u, W), hand: 100 * dot(p, A), side: 100 * g * dot(p, L), y: 100 * h.y, pump: D * Math.atan2(dot(u, A), -u[1]), bend: D * Math.acos(Math.max(-1, Math.min(1, dot(u, f) / len(u) / len(f)))), p: h }; }
  const w = (a, b) => 100 * Math.abs(dot(sub(J[a], J[b]), [1, 0, 0].map((_, i) => { const x = J.hipL.x - J.hipR.x, z = J.hipL.z - J.hipR.z, l = Math.hypot(x, z) || 1; return [x / l, 0, z / l][i]; })));
  r.knees = w('kneeL', 'kneeR'); r.ankles = w('ankleL', 'ankleR'); r.hips = w('hipL', 'hipR'); r.sho = 100 * Math.hypot(S[0], S[2]);
  r.flex = ['L', 'R'].map(n => D * Math.acos(Math.max(-1, Math.min(1, dot(sub(J['knee' + n], J['hip' + n]), sub(J['ankle' + n], J['knee' + n])) / len(sub(J['knee' + n], J['hip' + n])) / len(sub(J['ankle' + n], J['knee' + n])))))).reduce((a, b) => a + b) / 2;
  return r;
}
const q = (a, p) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + .5))] : NaN; }, r3 = (a, d = 0) => [.1, .5, .9].map(p => q(a, p).toFixed(d)).join(' / ');
module.exports = { one, q, r3 };
