// run.js: WHAT IS A POSITION WORTH? (research L1, the groundwork of M108; measure only.) One command over a folder of nights:
//
//   node tools/research/value/run.js <folder> [--threads N] [--every 3] [--turns 1] [--levels] [--out <folder>] [--games N] [--no-ours]
//
// <folder>: a night of tools/stall-hunt.js, or a folder of nights (every track/game-5v5-<seed>.tsv.gz below it, and logs/ beside track/ for our own scores).
// --every 3: one row in three (0.6 s apart). --turns 7: every seventh of the games is judged in turn, by a value learned without it (turn 0 is always the
// one that counts; the rest use all the games to narrow the spread). --levels: learned on each explore level, judged on each. --out: the model, the
// numbers (result.json) and every judged row's prediction (rows.json, rows.f32) for a closer look. It writes nothing else and changes no game file.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { Worker } = require('worker_threads');
const T = require('./track'), { Pool, BINS } = require('./pool'), { fit, fitBest, line, predictOne, rng } = require('./learn'), J = require('./judge');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DIR = args[0], THREADS = Math.max(1, +arg('--threads', Math.max(1, os.cpus().length - 1))), EVERY = +arg('--every', 3), TURNS = Math.min(7, Math.max(1, +arg('--turns', 1))), OUT = arg('--out', null), MAXG = +arg('--games', Infinity), LEVELS = args.includes('--levels'), WITHOURS = !args.includes('--no-ours');
const t0 = Date.now(), say = s => console.log(s), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'; let rss = 0; const mem = () => { rss = Math.max(rss, process.memoryUsage().rss); };
const KEEP = ['ourBest', 'ourAge', 'scoreDiff', 'shotClock', 'leakLeft'];

// read games on worker threads, in order
function readAll(files, opts, edges, take) {
  return new Promise((res, rej) => { let next = 0, done = 0; const errs = [], keep = KEEP.map(k => T.COLS.indexOf(k)); if (!files.length) return res(errs);
    const W = Array.from({ length: Math.min(THREADS, files.length) }, () => { const w = new Worker(path.join(__dirname, 'pool.js'), { workerData: { read: true } });
      const give = () => { if (next < files.length) { const i = next++; w.postMessage({ i, file: files[i], opts, edges, keep }); } };
      w.on('message', m => { if (m.error) errs.push(files[m.i] + ': ' + m.error); else take(m.i, m); if (++done === files.length) { W.forEach(x => x.postMessage({ stop: 1 })); res(errs); } else give(); }); w.on('error', rej); give(); return w; }); });
}

(async () => {
  if (!DIR || !fs.existsSync(DIR)) { console.error('run.js <folder of nights>'); process.exit(1); }
  let files = T.findGames(DIR).slice(0, MAXG); const C = T.COLS.length, F = Object.fromEntries(T.COLS.map((k, i) => [k, i])), opts = { every: EVERY, withOurs: WITHOURS };
  if (files.length < 14) { console.error('Only ' + files.length + ' games: at least 14 are needed (7 parts).'); process.exit(1); }
  say(`${files.length} track files, ${THREADS} threads, one row in ${EVERY}`);
  // the steps every column is cut into: from up to 200 games spread over the folder, the inputs only (no target is looked at)
  const pick = files.filter((_, i) => i % Math.max(1, Math.floor(files.length / 200)) === 0).slice(0, 200), samp = [];
  let errs = await readAll(pick, opts, null, (i, m) => { samp[i] = m; });
  const edges = T.COLS.map((_, c) => { const v = []; for (const m of samp) if (m) for (let r = 0; r < m.n; r++) { const x = m.X[r * C + c]; if (x === x) v.push(x); } v.sort((a, b) => a - b); const E = []; for (let k = 1; k < BINS - 1; k++) { const e = v[Math.floor(k * v.length / (BINS - 1))]; if (v.length && (!E.length || e > E[E.length - 1]) && e < v[v.length - 1]) E.push(e); } return E; });
  samp.length = 0; mem(); say(`steps set from ${pick.length} games (${sec()})`);
  const G = []; errs = await readAll(files, opts, edges, (i, m) => { G[i] = m; mem(); });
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
  const inC = T.INPUTS.map(k => F[k]), clock = ['shotClock', 'gameClock', 'scoreDiff'].map(k => F[k]), ourC = T.OURS.map(k => F[k]), hasOurs = WITHOURS && metas.some(m => m.ours);
  const rowsOf = (S, want, lev = null) => { const L = []; for (let r = 0; r < N; r++) { const g = gameOf[r]; if (S[g] === want && (lev == null || metas[g].explore === lev)) L.push(r); } return Int32Array.from(L); };
  const minLeaf = Math.max(60, Math.round(30 * N / nP));   // a leaf holds about 30 possessions' worth of rows at least
  const avgOf = L => { let s = 0; for (const r of L) s += y[r]; return s / L.length; }, f3 = v => (v < 0 ? '' : ' ') + v.toFixed(3), pc = v => (100 * v).toFixed(2) + '%';
  const res = { games: games.length, rows: N, possessions: nP, levels: lv, turns: [] };

  const learnedAll = new Float32Array(N), lineAll = new Float32Array(N), oursAll = new Float32Array(N), clockAll = new Float32Array(N), avgAll = new Float32Array(N); let model0 = null, judge0 = null;
  for (let turn = 0; turn < TURNS; turn++) {
    const S = J.split(metas, turn), learn = rowsOf(S, 'learn'), choose = rowsOf(S, 'choose'), judge = rowsOf(S, 'judge'), o = { learn, choose, minLeaf, seed: 1 + turn };
    const M = { learned: fitBest(pool, { ...o, y, cols: inC }), clock: fitBest(pool, { ...o, y, cols: clock }) }, avg = avgOf(learn);
    if (hasOurs) { M.line = line(raw.ourBest, y, learn); M.ours = fitBest(pool, { ...o, y, cols: ourC }); }
    for (const r of judge) { learnedAll[r] = M.learned.pred[r]; clockAll[r] = M.clock.pred[r]; avgAll[r] = avg; if (hasOurs) { lineAll[r] = M.line.pred[r]; oursAll[r] = M.ours.pred[r]; } } mem();
    if (turn) { say(`turn ${turn}: the learned value explains ${pc(1 - J.total(J.perGame(M.learned.pred, y, judge, gameOf)) / J.total(J.perGame(avg, y, judge, gameOf)))} of the points on its unseen games (${sec()})`); continue; }
    model0 = M.learned; judge0 = judge; const cnt = k => new Set(S.map((s, i) => s === k ? i : -1).filter(i => i >= 0)).size;
    say(`\nSPLIT by seed: ${cnt('learn')} games to learn (${learn.length} rows), ${cnt('choose')} to choose (${choose.length}), ${cnt('judge')} to judge once (${judge.length})`);
    // THE JUDGE FIRST
    const sh = []; for (let k = 0; k < 5; k++) { const R = rng(100 + k), P = Array.from({ length: nP }, (_, i) => i), val = new Float32Array(nP), ys = new Float32Array(N); for (let r = 0; r < N; r++) val[pid[r]] = y[r];
      const isJ = new Uint8Array(nP); for (const r of judge) isJ[pid[r]] = 1; const Q = P.filter(p => !isJ[p]); for (let i = Q.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [Q[i], Q[j]] = [Q[j], Q[i]]; } const to = val.slice(); { const src = P.filter(p => !isJ[p]); src.forEach((p, i) => { to[p] = val[Q[i]]; }); }
      for (let r = 0; r < N; r++) ys[r] = to[pid[r]]; sh.push(fitBest(pool, { ...o, y: ys, cols: inC, seed: 50 + k }).pred); }
    const V = { average: new Float32Array(N).fill(avg), 'shuffled answers': sh[0], 'leak: the answer itself': fitBest(pool, { ...o, y, cols: [...inC, F.leakAnswer] }).pred, 'leak: how the possession ends': fitBest(pool, { ...o, y, cols: [...inC, F.leakEnd] }).pred, 'leak: how long is left of it': fitBest(pool, { ...o, y, cols: [...inC, F.leakLeft] }).pred, 'learned value': M.learned.pred };
    let Q = J.compare(V, y, judge, gameOf); const al = k => Q.share(k) > J.ALARM ? 'ALARM' : 'no alarm';
    say(`\nTHE JUDGE FIRST (share of the points' spread explained on the judging games; 0 = no better than the average; alarm above ${pc(J.ALARM)})`);
    const shS = sh.map(p => 1 - J.total(J.perGame(p, y, judge, gameOf)) / Q.mse.average); say('| Value | Error (mean square) | Explained | 95% of 200 draws | Judge says |\n|---|---|---|---|---|');
    for (const k of Object.keys(V)) say(`| ${k} | ${Q.mse[k].toFixed(4)} | ${pc(Q.share(k))} | ${Q.shareRange(k).map(pc).join(' to ')} | ${al(k)} |`);
    say(`five shuffles: ${shS.map(pc).join(', ')}`);
    const okJ = shS.every(s => s < 0.005) && Q.share('leak: the answer itself') > 0.95 && al('learned value') === 'no alarm'; say(okJ ? 'JUDGE OK' : 'THE JUDGE FAILED: nothing below counts'); res.judge = { ok: okJ, shuffled: shS, share: Object.fromEntries(Object.keys(V).map(k => [k, Q.share(k)])) }; mem();
    say(`\nshapes chosen: learned ${JSON.stringify(M.learned.shape)}, clock and score ${JSON.stringify(M.clock.shape)}` + (hasOurs ? `, ours freely fitted ${JSON.stringify(M.ours.shape)}; our straight line: points = ${M.line.a.toFixed(3)} + ${M.line.b.toFixed(3)} x best score` : '') + ` (${sec()})`);
  }
  // THE TABLE
  const table = (title, rows, key) => { if (!rows.length) return; const V = { average: avgAll, 'score and clock': clockAll, ...(hasOurs ? { 'our best score, straight line': lineAll, 'all our scores, freely fitted': oursAll } : {}), 'learned value': learnedAll }, Q = J.compare(V, y, rows, gameOf), W = J.compare(V, y, rows, gameOf, { weight });
    say(`\n${title}: ${Q.games} games, ${Q.rows} rows\n| Value | Error (mean square) | Root, points | Explained | 95% of 200 draws | Explained, every possession counted once |\n|---|---|---|---|---|---|`); for (const k of Object.keys(V)) say(`| ${k} | ${Q.mse[k].toFixed(4)} | ${Math.sqrt(Q.mse[k]).toFixed(4)} | ${pc(Q.share(k))} | ${Q.shareRange(k).map(pc).join(' to ')} | ${pc(W.share(k))} |`);
    const R = {}; for (const k of Object.keys(V)) if (k !== 'learned value') { const b = Q.better('learned value', k), w = W.better('learned value', k); R[k] = b; say(`learned against ${k}: ${b.diff > 0 ? 'better' : 'worse'} by${f3(b.diff)} (95% of draws${f3(b.lo)} to${f3(b.hi)}; better in ${(100 * b.wins).toFixed(0)}% of draws; each possession once:${f3(w.diff)},${f3(w.lo)} to${f3(w.hi)}): ${b.lo > 0 ? 'MORE THAN CHANCE' : b.hi < 0 ? 'WORSE THAN CHANCE' : 'NOT MORE THAN CHANCE'}`); } res[key] = { mse: Q.mse, against: R, share: Object.fromEntries(Object.keys(V).map(k => [k, Q.share(k)])) }; };
  table('THE ONE THAT COUNTS (the judging games, looked at once)', judge0, 'turn0');
  if (hasOurs) table('the same, only rows where our own score was written in the last 0.5 s', judge0.filter(r => raw.ourAge[r] <= 0.5), 'turn0fresh');
  const all = TURNS === 7 ? Int32Array.from({ length: N }, (_, r) => r) : null; if (all) { table('ALL GAMES, each judged by a value learned without it (7 turns)', all, 'turns7'); if (hasOurs) table('the same, only rows where our own score was written in the last 0.5 s', all.filter(r => raw.ourAge[r] <= 0.5), 'turns7fresh'); }
  const B = J.bins(learnedAll, y, all || judge0, gameOf); res.bins = B; say(`\nTEN BINS of the learned value (${all ? 'all games, unseen' : 'judging games'})\n| Predicted | Came | 95% of draws | Rows | Games |\n|---|---|---|---|---|`); for (const b of B) say(`|${f3(b.pred)} |${f3(b.real)} |${f3(b.lo)} to${f3(b.hi)} | ${b.n} | ${b.games} |`);
  const gs = Object.entries(model0.gain).map(([f, g]) => [T.COLS[f], g]).sort((a, b) => b[1] - a[1]), tot = gs.reduce((a, q) => a + q[1], 0) || 1; say(`\nwhat the learned value looks at most: ${gs.slice(0, 15).map(([k, g]) => k + ' ' + (100 * g / tot).toFixed(0) + '%').join(', ')}`);
  if (LEVELS) { say(`\nBY EXPLORE LEVEL: learned on one level (its learn and choose games), judged on each level's judging games${all ? ', 7 turns' : ''}; explained, 95% of draws\n| Learned on | games | ${lv.map(e => 'judged on ' + e).join(' | ')} |\n|---|---|${lv.map(() => '---|').join('')}`); res.byLevel = {};
    for (const a of [...lv, 'all']) { const p = new Float32Array(N), av = new Float32Array(N), J2 = []; let ng = 0;
      for (let turn = 0; turn < TURNS; turn++) { const S = J.split(metas, turn), lev = a === 'all' ? null : a, learn = rowsOf(S, 'learn', lev), choose = rowsOf(S, 'choose', lev), judge = rowsOf(S, 'judge'); ng = S.filter((s, i) => s === 'learn' && (lev == null || metas[i].explore === lev)).length; const m = a === 'all' ? null : fitBest(pool, { y, learn, choose, minLeaf, cols: inC, seed: 1 + turn });
        const mean = new Map(lv.map(e => [e, avgOf(rowsOf(S, 'learn', e))])); for (const r of judge) { p[r] = m ? m.pred[r] : learnedAll[r]; av[r] = mean.get(metas[gameOf[r]].explore); J2.push(r); } }
      say(`| ${a} | ${ng} | ${lv.map(e => { const R = J2.filter(r => metas[gameOf[r]].explore === e), Q = J.compare({ average: av, v: p }, y, R, gameOf); (res.byLevel[a] = res.byLevel[a] || {})[e] = [Q.share('v'), ...Q.shareRange('v')]; return pc(Q.share('v')) + ' (' + Q.shareRange('v').map(pc).join(' to ') + ')'; }).join(' | ')} |`); mem(); }
    say('(the average it is set against is that level\'s own)'); }
  // the kept trees give the same number row by row as the fast way
  { let d = 0; for (let i = 0; i < 200; i++) { const r = judge0[Math.floor(i * judge0.length / 200)]; d = Math.max(d, Math.abs(predictOne(model0, f => X[f * N + r]) - model0.pred[r])); } say(`\nthe saved trees against the fast run on 200 rows: largest difference ${d.toExponential(1)}`); }
  if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'model.json'), JSON.stringify({ cols: T.COLS, edges, ...model0, pred: undefined })); fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify(res, null, 1));
    const cols = { y, learned: learnedAll, line: lineAll, ours: oursAll, clock: clockAll, average: avgAll, game: Float32Array.from(gameOf), poss: Float32Array.from(poss), step: Float32Array.from(step), ...raw }; fs.writeFileSync(path.join(OUT, 'rows.json'), JSON.stringify({ n: N, cols: Object.keys(cols), judged: all ? 'all' : 'turn 0', part: J.split(metas, 0), games: games.map(g => ({ file: g.file, seed: g.meta.seed, explore: g.meta.explore })) })); const fd = fs.openSync(path.join(OUT, 'rows.f32'), 'w'); for (const k of Object.keys(cols)) fs.writeSync(fd, Buffer.from(cols[k].buffer, cols[k].byteOffset, cols[k].byteLength)); fs.closeSync(fd); }
  mem(); pool.close(); say(`\ntime ${sec()}, memory at most ${(rss / 1e9).toFixed(2)} GB (${(rss / games.length / 1e6).toFixed(2)} MB a game)`);
})();
