// fit.js: fits a Hermite keyframe track (src/moves.js format: { t, v, m }) to a sampled series. Greedy: start with the two ends,
// keep adding a key where the curve is furthest from the data until every sample is within tol. Slopes come from the data
// (central difference over a short span), so the keys are real samples of the capture, not an arbitrary spline.
'use strict';
function hermite(a, b, t) { const h = b.t - a.t, s = (t - a.t) / h, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * a.v + (s3 - 2 * s2 + s) * h * a.m + (-2 * s3 + 3 * s2) * b.v + (s3 - s2) * h * b.m; }
function fit(ts, vs, tol, span = 3) {
  const n = ts.length, slope = i => { const a = Math.max(0, i - span), b = Math.min(n - 1, i + span); return (vs[b] - vs[a]) / (ts[b] - ts[a] || 1); };
  const keys = [0, n - 1], mk = i => ({ t: ts[i], v: vs[i], m: slope(i) });
  const curve = () => { const ks = keys.map(mk), out = new Array(n); let k = 0; for (let i = 0; i < n; i++) { while (k < ks.length - 2 && ts[i] > ks[k + 1].t) k++; out[i] = hermite(ks[k], ks[k + 1], ts[i]); } return out; };
  for (let it = 0; it < 200; it++) {
    const c = curve(); let worst = -1, we = tol;
    for (let i = 0; i < n; i++) { const e = Math.abs(c[i] - vs[i]); if (e > we) { we = e; worst = i; } }
    if (worst < 0) break;
    keys.push(worst); keys.sort((a, b) => a - b);
  }
  const c = curve(); let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(c[i] - vs[i]));
  return { keys: keys.map(mk), maxErr: mx };
}
module.exports = { fit };
