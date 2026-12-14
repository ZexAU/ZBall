// ik.js: two-bone IK and small vector helpers for the mocap tools. The SAME maths as src/skeleton.js ik2 (shot-compare shows any drift), on plain [x, y, z] arrays.
'use strict';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), norm = a => mul(a, 1 / (len(a) || 1e-9));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function ik2(S, T, a, b, pole) {
  const d = sub(T, S), L0 = len(d) || 1e-6, u = mul(d, 1 / L0), L = Math.max(Math.abs(a - b) + 1e-3, Math.min(a + b - 1e-4, L0));
  let p = sub(pole, mul(u, dot(pole, u))), pl = len(p);
  if (pl < 1e-4) { p = Math.abs(u[1]) < 0.9 ? sub([0, 1, 0], mul(u, u[1])) : [1, 0, 0]; pl = len(p); }
  p = mul(p, 1 / pl);
  const ca = Math.max(-1, Math.min(1, (a * a + L * L - b * b) / (2 * a * L))), sa = Math.sqrt(1 - ca * ca);
  return { mid: add(S, add(mul(u, a * ca), mul(p, a * sa))), end: add(S, mul(u, L)) };
}
module.exports = { sub, add, mul, dot, len, norm, cross, ik2 };
