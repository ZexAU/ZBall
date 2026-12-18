// learn.js: the simple learner: boosted trees on squared error (each tree fits what the ones before it left over), in plain JavaScript, no packages.
'use strict';
const { CTL, MAXN } = require('./pool');

function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// fit(pool, { y, learn, choose, cols, ... }): learn and choose are lists of rows; cols the columns it may look at. Stops when the error on `choose` has not
// fallen for `patience` trees and goes back to the best. Returns the prediction for EVERY row, so the judge reads the rows it kept apart.
function fit(pool, { y, learn, choose, cols, depth = 4, rate = 0.05, minLeaf = 300, lambda = 100, share = 0.5, patience = 60, maxTrees = 1500, seed = 1 }) {
  const V = pool.V, c = V.ctl, R = rng(seed), nRow = V.nRow; V.y.set(y); V.feats.set(cols); c[CTL.NFEAT] = cols.length; c[CTL.MINLEAF] = minLeaf; V.par[0] = lambda;
  let m0 = 0; for (const r of learn) m0 += y[r]; m0 /= learn.length;
  V.pred.fill(m0); V.node.fill(0); for (let r = 0; r < nRow; r++) V.g[r] = y[r] - m0;
  const err = () => { let s = 0; for (let i = 0; i < choose.length; i++) { const d = V.pred[choose[i]] - y[choose[i]]; s += d * d; } return s / choose.length; };
  let best = err(), bestAt = 0, bestPred = Float32Array.from(V.pred), gain = new Float64Array(cols.length), bestGain = gain.slice(); const trees = []; const start = best;
  for (let k = 1; k <= maxTrees && k - bestAt <= patience; k++) {
    let n = 0; for (let i = 0; i < learn.length; i++) if (R() < share) V.idx[n++] = learn[i]; c[CTL.NIDX] = n;
    let nn = 1; const val = [0]; const tree = [];
    for (let d = 0; d < depth; d++) {
      c[CTL.NNODE] = nn; pool.run(1); const next = [], lev = []; let any = false;
      for (let q = 0; q < nn; q++) { let bf = -1, bg = 1e-9, o; for (let f = 0; f < cols.length; f++) { const w = (f * MAXN + q) * 6; if (V.best[w] > bg) { bg = V.best[w]; bf = f; } }
        V.split[q * 3 + 2] = next.length;
        if (bf < 0) { V.split[q * 3] = -1; const w = q * 6; next.push(V.best[w + 4] / (V.best[w + 5] + lambda)); lev.push([-1, 0, next.length - 1]); }
        else { any = true; o = (bf * MAXN + q) * 6; const b = V.best; gain[bf] += bg; V.split[q * 3] = cols[bf]; V.split[q * 3 + 1] = b[o + 1]; lev.push([cols[bf], b[o + 1], next.length]); next.push(b[o + 2] / (b[o + 3] + lambda), (b[o + 4] - b[o + 2]) / (b[o + 5] - b[o + 3] + lambda)); } }
      if (!any) break; pool.run(2); tree.push(lev); val.length = 0; val.push(...next); nn = next.length;
    }
    if (!tree.length) break; for (let q = 0; q < val.length; q++) V.leaf[q] = val[q] * rate; pool.run(3); trees.push({ lev: tree, leaf: val.map(v => v * rate) });
    const e = err(); if (e < best) { best = e; bestAt = k; bestPred.set(V.pred); bestGain = gain.slice(); }
  }
  return { pred: bestPred, trees: trees.slice(0, bestAt), base: m0, chooseErr: best, chooseErr0: start, gain: Object.fromEntries(cols.map((f, i) => [f, bestGain[i]])), shape: { depth, minLeaf, rate, trees: bestAt } };
}
// a row of binned values through the kept trees (to check, or to use the value elsewhere)
function predictOne(model, get) { let v = model.base; for (const t of model.trees) { let q = 0; for (const lev of t.lev) { const [f, b, n] = lev[q]; q = f < 0 ? n : n + (get(f) > b ? 1 : 0); } v += t.leaf[q]; } return v; }

// several shapes, the one with the least error on the choosing games (never the judging ones)
const SHAPES = [{ depth: 3 }, { depth: 4 }, { depth: 6 }];
function fitBest(pool, o, shapes = SHAPES) { let b = null; for (const s of shapes) { const m = fit(pool, { ...o, ...s }); if (!b || m.chooseErr < b.chooseErr) b = m; } return b; }

// the straight line from one number to points (least squares on the learning rows); rows without the number get the learning rows' mean of such rows
function line(x, y, learn) { let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, mn = 0, ms = 0; for (const r of learn) { const v = x[r]; if (!(v === v)) { mn++; ms += y[r]; continue; } n++; sx += v; sy += y[r]; sxx += v * v; sxy += v * y[r]; }
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n, miss = mn ? ms / mn : (sy / n), pred = new Float32Array(x.length); for (let r = 0; r < x.length; r++) pred[r] = x[r] === x[r] ? a + b * x[r] : miss;
  return { pred, a, b, miss, nMiss: mn }; }
module.exports = { fit, fitBest, line, predictOne, rng, SHAPES };
