// cmaes.js: a small separable CMA-ES (Ros and Hansen 2008: CMA-ES with a diagonal covariance), for maximising a
// noisy score over a box. Its whole state is plain numbers, so it saves to JSON and resumes exactly.
//
//   const es = CMAES.create({ x0, sigma: 0.15, lambda: 12, seed: 1 });   // x0 in [0, 1]^n
//   const xs = CMAES.ask(es);          // lambda points (unclipped); evaluate clip(x)
//   CMAES.tell(es, xs, scores);        // higher score is better
'use strict';
const { seeded } = require('../../sim/context');

function gauss(rng) { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const clip01 = x => x.map(v => Math.min(1, Math.max(0, v)));

function create({ x0, sigma = 0.15, lambda, seed = 1 }) {
  const n = x0.length;
  lambda = lambda || 4 + Math.floor(3 * Math.log(n));
  const mu = Math.floor(lambda / 2);
  let w = Array.from({ length: mu }, (_, i) => Math.log(mu + 0.5) - Math.log(i + 1));
  const sw = w.reduce((a, b) => a + b, 0); w = w.map(v => v / sw);
  const mueff = 1 / w.reduce((a, b) => a + b * b, 0);
  const cs = (mueff + 2) / (n + mueff + 5), ds = 1 + 2 * Math.max(0, Math.sqrt((mueff - 1) / (n + 1)) - 1) + cs;
  const cc = (4 + mueff / n) / (n + 4 + 2 * mueff / n);
  const sep = (n + 2) / 3;   // the diagonal model learns faster (Ros and Hansen)
  const c1 = Math.min(1, sep * 2 / ((n + 1.3) ** 2 + mueff));
  const cmu = Math.min(1 - c1, sep * 2 * (mueff - 2 + 1 / mueff) / ((n + 2) ** 2 + mueff));
  return { n, lambda, mu, w, mueff, cs, ds, cc, c1, cmu, chiN: Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n)),
    m: x0.slice(), sigma, D: new Array(n).fill(1), ps: new Array(n).fill(0), pc: new Array(n).fill(0), gen: 0, seed };
}

// The generation's points: the same for the same state, so a run that stops mid-generation resumes with them.
function ask(es) {
  const rng = seeded(es.seed * 100003 + es.gen * 7919 + 11);
  const xs = [];
  for (let i = 0; i < es.lambda; i++) xs.push(es.m.map((m, j) => m + es.sigma * Math.sqrt(es.D[j]) * gauss(rng)));
  return xs;
}

function tell(es, xs, scores) {
  const { n, mu, w, mueff, cs, ds, cc, c1, cmu } = es;
  const order = scores.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).map(p => p[1]);
  const ys = order.slice(0, mu).map(i => xs[i].map((v, j) => (v - es.m[j]) / es.sigma));
  const yw = new Array(n).fill(0);
  ys.forEach((y, k) => y.forEach((v, j) => { yw[j] += w[k] * v; }));
  es.m = es.m.map((m, j) => m + es.sigma * yw[j]);
  es.ps = es.ps.map((p, j) => (1 - cs) * p + Math.sqrt(cs * (2 - cs) * mueff) * yw[j] / Math.sqrt(es.D[j]));
  const psn = Math.hypot(...es.ps);
  const hsig = psn / Math.sqrt(1 - (1 - cs) ** (2 * (es.gen + 1))) < (1.4 + 2 / (n + 1)) * es.chiN ? 1 : 0;
  es.pc = es.pc.map((p, j) => (1 - cc) * p + hsig * Math.sqrt(cc * (2 - cc) * mueff) * yw[j]);
  es.D = es.D.map((d, j) => {
    let rank = 0; ys.forEach((y, k) => { rank += w[k] * y[j] * y[j]; });
    return Math.max(1e-8, (1 - c1 - cmu) * d + c1 * (es.pc[j] ** 2 + (1 - hsig) * cc * (2 - cc) * d) + cmu * rank);
  });
  es.sigma *= Math.exp((cs / ds) * (psn / es.chiN - 1));
  es.sigma = Math.min(0.5, Math.max(1e-4, es.sigma));
  // keep the mean inside the box (a point outside is evaluated clipped)
  es.m = clip01(es.m);
  es.gen++;
  return order[0];
}

module.exports = { create, ask, tell, clip01 };
