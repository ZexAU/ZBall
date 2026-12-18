// pool.js: worker threads that share one memory. As a worker it runs whatever job it is told; the same numbers come out whatever the thread count
// (a job is split by column for the sums, and by row only where rows do not touch each other).
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const BINS = 64, MAXN = 64;   // bins a column; leaves at most (depth 6)
const CTL = { GO: 0, LEFT: 1, CMD: 2, NROW: 3, NIDX: 4, NNODE: 5, NFEAT: 6, NEXT: 7, MINLEAF: 8 };

function views(m) {
  const { nRow, nCol } = m;
  return { ctl: new Int32Array(m.ctl), par: new Float64Array(m.par), X: new Uint8Array(m.X), node: new Uint8Array(m.node), g: new Float32Array(m.g), y: new Float32Array(m.y), pred: new Float32Array(m.pred), idx: new Int32Array(m.idx),
    feats: new Int32Array(m.feats), best: new Float64Array(m.best), split: new Int32Array(m.split), leaf: new Float64Array(m.leaf), nRow, nCol };
}
const CHUNK = 1 << 16;
// the best split of every leaf-to-be on one column: best[(f * MAXN + node) * 5] = gain, bin, left sum, left count, (all sum, all count are the main thread's)
function sumsOf(V, hist, fi) {
  const c = V.ctl, nn = c[CTL.NNODE], nIdx = c[CTL.NIDX], off = V.feats[fi] * V.nRow, { X, node, g, idx, best } = V, lam = V.par[0], minL = c[CTL.MINLEAF];
  hist.fill(0, 0, nn * BINS * 2);
  for (let i = 0; i < nIdx; i++) { const r = idx[i], k = (node[r] * BINS + X[off + r]) * 2; hist[k] += g[r]; hist[k + 1]++; }
  for (let n = 0; n < nn; n++) {
    let G = 0, N = 0; const b = n * BINS * 2; for (let k = 0; k < BINS; k++) { G += hist[b + 2 * k]; N += hist[b + 2 * k + 1]; }
    let gl = 0, nl = 0, bg = 0, bb = -1, bs = 0, bn = 0; const base = G * G / (N + lam);
    for (let k = 0; k < BINS - 1; k++) { if (!hist[b + 2 * k + 1]) continue; gl += hist[b + 2 * k]; nl += hist[b + 2 * k + 1]; if (nl < minL) continue; if (N - nl < minL) break;
      const gain = gl * gl / (nl + lam) + (G - gl) * (G - gl) / (N - nl + lam) - base; if (gain > bg) { bg = gain; bb = k; bs = gl; bn = nl; } }
    const o = (fi * MAXN + n) * 6; best[o] = bg; best[o + 1] = bb; best[o + 2] = bs; best[o + 3] = bn; best[o + 4] = G; best[o + 5] = N;
  }
}
// rows a..b: go down one level (split[n*3] = column or -1, bin, first child), or add the leaves to the prediction
function route(V, a, b) { const { X, node, split, nRow } = V; for (let r = a; r < b; r++) { const n = node[r] * 3, f = split[n]; node[r] = f < 0 ? split[n + 2] : split[n + 2] + (X[f * nRow + r] > split[n + 1] ? 1 : 0); } }
function addLeaves(V, a, b) { const { node, leaf, pred, g, y } = V; for (let r = a; r < b; r++) { pred[r] += leaf[node[r]]; g[r] = y[r] - pred[r]; node[r] = 0; } }
function work(V, hist) {
  const c = V.ctl, cmd = c[CTL.CMD];
  for (;;) { const k = Atomics.add(c, CTL.NEXT, 1);
    if (cmd === 1) { if (k >= c[CTL.NFEAT]) return; sumsOf(V, hist, k); }
    else { const a = k * CHUNK; if (a >= V.nRow) return; const b = Math.min(V.nRow, a + CHUNK); if (cmd === 2) route(V, a, b); else addLeaves(V, a, b); } }
}

if (!isMainThread && workerData && workerData.shared) {
  const V = views(workerData.shared), hist = new Float64Array(MAXN * BINS * 2); let seen = 0;
  for (;;) { Atomics.wait(V.ctl, CTL.GO, seen); const now = Atomics.load(V.ctl, CTL.GO); if (now === seen) continue; seen = now; if (V.ctl[CTL.CMD] === 9) break;
    work(V, hist); if (Atomics.sub(V.ctl, CTL.LEFT, 1) === 1) Atomics.notify(V.ctl, CTL.LEFT); }
} else if (!isMainThread && workerData && workerData.read) {   // reading games: a list of files in, rows out
  const T = require('./track');
  parentPort.on('message', m => {
    if (m.stop) return process.exit(0);
    let g; try { g = T.readGame(m.file, m.opts); } catch (e) { return parentPort.postMessage({ i: m.i, error: String(e && e.stack || e).split('\n').slice(0, 3).join(' | ') }); }
    if (!m.edges) return parentPort.postMessage({ i: m.i, meta: g.meta, n: g.n, X: g.X, y: g.y, info: g.info });
    const C = T.COLS.length, B = new Uint8Array(g.n * C); for (let c = 0; c < C; c++) for (let r = 0; r < g.n; r++) B[r * C + c] = bin(m.edges[c], g.X[r * C + c]);
    const keep = new Float32Array(g.n * m.keep.length); for (let r = 0; r < g.n; r++) m.keep.forEach((c, k) => { keep[r * m.keep.length + k] = g.X[r * C + c]; });
    parentPort.postMessage({ i: m.i, meta: g.meta, n: g.n, B, keep, y: g.y, info: g.info });
  });
}
// 0: no value; otherwise 1 + how many edges lie below it
function bin(E, v) { if (!(v === v)) return 0; let a = 0, b = E.length; while (a < b) { const m = (a + b) >> 1; if (E[m] < v) a = m + 1; else b = m; } return a + 1; }

class Pool {
  constructor(nRow, nCol, threads) {
    const S = n => new SharedArrayBuffer(n);
    this.mem = { nRow, nCol, ctl: S(64), par: S(64), X: S(nRow * nCol), node: S(nRow), g: S(4 * nRow), y: S(4 * nRow), pred: S(4 * nRow), idx: S(4 * nRow), feats: S(4 * nCol), best: S(8 * 6 * MAXN * nCol), split: S(4 * 3 * MAXN), leaf: S(8 * MAXN) };
    this.V = views(this.mem); this.hist = new Float64Array(MAXN * BINS * 2); this.W = [];
    for (let i = 1; i < threads; i++) this.W.push(new Worker(__filename, { workerData: { shared: this.mem } }));
  }
  run(cmd) { const c = this.V.ctl; c[CTL.CMD] = cmd; c[CTL.NEXT] = 0; Atomics.store(c, CTL.LEFT, this.W.length); Atomics.add(c, CTL.GO, 1); Atomics.notify(c, CTL.GO);
    work(this.V, this.hist); for (;;) { const l = Atomics.load(c, CTL.LEFT); if (l === 0) break; Atomics.wait(c, CTL.LEFT, l); } }
  close() { const c = this.V.ctl; c[CTL.CMD] = 9; Atomics.add(c, CTL.GO, 1); Atomics.notify(c, CTL.GO); }
}
module.exports = { Pool, CTL, BINS, MAXN, bin };
