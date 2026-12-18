// load.js: a folder of nights into one shared table (pool.V.X: every column cut into at most 62 steps, a byte each; column by column), used by run.js and probe.js.
'use strict';
const path = require('path'), { Worker } = require('worker_threads');
const T = require('./track'), { Pool, BINS } = require('./pool');
const KEEP = ['ourBest', 'ourAge', 'scoreDiff', 'shotClock', 'leakLeft', 'leakOwn', 'hFeet'];

// read games on worker threads, in order
function readAll(files, opts, edges, take, THREADS) {
  return new Promise((res, rej) => { let next = 0, done = 0; const errs = [], keep = KEEP.map(k => T.COLS.indexOf(k)); if (!files.length) return res(errs);
    const W = Array.from({ length: Math.min(THREADS, files.length) }, () => { const w = new Worker(path.join(__dirname, 'pool.js'), { workerData: { read: true } });
      const give = () => { if (next < files.length) { const i = next++; w.postMessage({ i, file: files[i], opts, edges, keep }); } };
      w.on('message', m => { if (m.error) errs.push(files[m.i] + ': ' + m.error); else take(m.i, m); if (++done === files.length) { W.forEach(x => x.postMessage({ stop: 1 })); res(errs); } else give(); }); w.on('error', rej); give(); return w; }); });
}

async function load(DIR, { threads: THREADS, every: EVERY, games: MAXG = Infinity, withOurs: WITHOURS = true, say = () => {}, sec = () => '', mem = () => {} }) {
  let files = T.findGames(DIR).slice(0, MAXG); const C = T.COLS.length, F = Object.fromEntries(T.COLS.map((k, i) => [k, i])), opts = { every: EVERY, withOurs: WITHOURS };
  if (files.length < 14) { throw new Error('Only ' + files.length + ' games: at least 14 are needed (7 parts).'); }
  say(`${files.length} track files, ${THREADS} threads, one row in ${EVERY}`);
  // the steps every column is cut into: from up to 200 games spread over the folder, the inputs only (no target is looked at)
  const pick = files.filter((_, i) => i % Math.max(1, Math.floor(files.length / 200)) === 0).slice(0, 200), samp = [];
  let errs = await readAll(pick, opts, null, (i, m) => { samp[i] = m; }, THREADS);
  const edges = T.COLS.map((_, c) => { const v = []; for (const m of samp) if (m) for (let r = 0; r < m.n; r++) { const x = m.X[r * C + c]; if (x === x) v.push(x); } v.sort((a, b) => a - b); const E = []; for (let k = 1; k < BINS - 1; k++) { const e = v[Math.floor(k * v.length / (BINS - 1))]; if (v.length && (!E.length || e > E[E.length - 1]) && e < v[v.length - 1]) E.push(e); } return E; });
  samp.length = 0; mem(); say(`steps set from ${pick.length} games (${sec()})`);
  const G = []; errs = await readAll(files, opts, edges, (i, m) => { G[i] = m; mem(); }, THREADS);
  for (const e of errs) say('COULD NOT READ ' + e);
  const seen = new Map(), games = []; let twice = 0; G.forEach((g, i) => { if (!g) return; const k = g.meta.seed + '|' + g.meta.commit + '|' + g.meta.explore; if (seen.has(k)) { twice++; return; } seen.set(k, 1); g.file = files[i]; games.push(g); });
  const N = games.reduce((a, g) => a + g.n, 0), pool = new Pool(N, C, THREADS), X = pool.V.X, y = new Float32Array(N), gameOf = new Int32Array(N), poss = new Int32Array(N), step = new Int32Array(N), raw = Object.fromEntries(KEEP.map(k => [k, new Float32Array(N)]));
  { let o = 0; games.forEach((g, gi) => { for (let c = 0; c < C; c++) { const off = c * N + o; for (let r = 0; r < g.n; r++) X[off + r] = g.B[r * C + c]; } for (let r = 0; r < g.n; r++) { y[o + r] = g.y[r]; gameOf[o + r] = gi; poss[o + r] = g.info[2 * r]; step[o + r] = g.info[2 * r + 1]; KEEP.forEach((k, j) => { raw[k][o + r] = g.keep[r * KEEP.length + j]; }); } g.at = o; o += g.n; g.B = g.keep = g.y = g.info = null; }); }
  mem(); const metas = games.map(g => g.meta), left = {}; for (const m of metas) for (const [k, v] of Object.entries(m.left)) left[k] = (left[k] || 0) + v;
  const pid = new Int32Array(N); { let k = -1; for (let r = 0; r < N; r++) { if (!r || gameOf[r] !== gameOf[r - 1] || poss[r] !== poss[r - 1]) k++; pid[r] = k; } } const nP = N ? pid[N - 1] + 1 : 0;
  const weight = new Float32Array(N); { const c = new Int32Array(nP); for (let r = 0; r < N; r++) c[pid[r]]++; for (let r = 0; r < N; r++) weight[r] = 1 / c[pid[r]]; }
  const lv = [...new Set(metas.map(m => m.explore))].sort((a, b) => a - b);
  say(`${games.length} games (${twice} kept twice, counted once; ${errs.length} unreadable; ${metas.filter(m => m.frozen).length} frozen; ${metas.filter(m => !m.sumOk).length} whose possessions do not add up to the score; ${metas.filter(m => !m.ours).length} without a log), by explore level ${lv.map(e => e + ': ' + metas.filter(m => m.explore === e).length).join(', ')}`);
  say(`code that played them: ${[...new Set(metas.map(m => String(m.commit).slice(0, 7)))].join(', ')}; builds ${[...new Set(metas.map(m => m.builds))].join(', ')}`);
  say(`${N} rows, ${nP} possessions (${sec()}); rows left out: ${Object.entries(left).map(([k, v]) => k + ' ' + v).join(', ')}`);
  return { files, games, metas, N, nP, C, F, pool, X, y, gameOf, poss, step, raw, pid, weight, lv, edges, KEEP };
}
module.exports = { load, readAll, KEEP };
