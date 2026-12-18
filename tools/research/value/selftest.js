// selftest.js: node tools/research/value/selftest.js [a track file]. Known answers for the reader, the learner and the judge; exit code 1 if one is wrong.
'use strict';
const T = require('./track'), { Pool } = require('./pool'), { fit, rng } = require('./learn'), J = require('./judge');
let bad = 0; const ok = (n, v, why = '') => { console.log((v ? 'ok   ' : 'WRONG ') + n + (why ? ' (' + why + ')' : '')); if (!v) bad++; };
// 1. the target, by hand
{ const P = [['home', 2, 0], ['away', 3, 0], ['home', 0, 1], ['home', 2, 0], ['away', 0, 0], ['home', 2, 0]].map(([team, pts, ptsOther]) => ({ team, pts, ptsOther }));
  ok('target: 2 less 3, 3 less (0 - 1 + nothing more of it), kept ball counts on, the last has no next', JSON.stringify(T.targets(P, true)) === JSON.stringify([-1, 4, 1, 2, -2, 2]), T.targets(P, true).join(' '));
  ok('target: an unfinished game has none for its last two', T.targets(P, false).slice(-2).every(v => v === null)); }
// 2. the inputs: the same whichever way the court lies, mirrored, and whichever seat is who
{ const R = rng(3), man = () => ({ x: R() * 28 - 14, z: R() * 15 - 7.5, vx: R() * 8 - 4, vz: R() * 8 - 4, feet: R() < 0.2 ? 0.4 : 0, yaw: R() * 6.28, bar: R() }); let turn = 0, mir = 0, seat = 0, n = 0;
  for (let k = 0; k < 500; k++) { const s = { shot: 12, game: 300, b: [R() * 28 - 14, 1, R() * 15 - 7.5], dribble: true, h: 2, A: [1, 2, 3, 4, 5].map(man), D: [1, 2, 3, 4, 5].map(man) }, a = T.inputs(s, 1), d = b => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
    const rot = p => ({ ...p, x: -p.x, vx: -p.vx, yaw: -p.yaw }), mi = p => ({ ...p, z: -p.z, vz: -p.vz, yaw: Math.PI - p.yaw });
    turn = Math.max(turn, d(T.inputs({ ...s, b: [-s.b[0], s.b[1], s.b[2]], A: s.A.map(rot), D: s.D.map(rot) }, -1))); mir = Math.max(mir, d(T.inputs({ ...s, b: [s.b[0], s.b[1], -s.b[2]], A: s.A.map(mi), D: s.D.map(mi) }, 1)));
    seat = Math.max(seat, d(T.inputs({ ...s, h: 0, A: [s.A[2], s.A[4], s.A[0], s.A[1], s.A[3]], D: [...s.D].reverse() }, 1))); n = a.length; }
  ok('inputs: the court turned round', turn < 1e-9, turn.toExponential(1)); ok('inputs: mirrored', mir < 1e-9, mir.toExponential(1)); ok('inputs: seats changed about', seat < 1e-9, seat.toExponential(1)); ok('inputs: one number a name', n === T.INPUTS.length, n + ' of ' + T.INPUTS.length);
  ok('inputs: no choice and no score of ours among them', !T.INPUTS.some(k => /our|leak|score|act|drawn|choice/i.test(k))); }
// 3. the learner finds a known rule, and the same on one thread as on three; 4. the judge: no rule learned from noise
(() => { const N = 30000, C = 6, R = rng(9), y = new Float32Array(N), z = new Float32Array(N), truth = new Float32Array(N), out = []; const fill = P => { const q = rng(4); for (let r = 0; r < N; r++) { for (let c = 0; c < C; c++) P.V.X[c * N + r] = 1 + Math.floor(q() * 62); } };
  const rows = [...Array(N).keys()], learn = rows.slice(0, 20000), choose = rows.slice(20000, 25000), judge = rows.slice(25000), gameOf = rows.map(r => Math.floor(r / 50));
  for (const th of [1, 3]) { const P = new Pool(N, C, th); fill(P); if (th === 1) for (let r = 0; r < N; r++) { const a = P.V.X[r], b = P.V.X[N + r]; truth[r] = (a > 30 ? 1 : 0) * (b > 20 ? 1 : -1); y[r] = truth[r] + (R() - 0.5) * 2; z[r] = (R() - 0.5) * 3; }
    const m = fit(P, { y, learn, choose, cols: [0, 1, 2, 3, 4, 5], minLeaf: 50, rate: 0.1 }), q = fit(P, { y: z, learn, choose, cols: [0, 1, 2, 3, 4, 5], minLeaf: 50, rate: 0.1 }); out.push(m.pred.slice());
    if (th === 1) { let e = 0; for (const r of judge) e += (m.pred[r] - truth[r]) ** 2; e = Math.sqrt(e / judge.length); ok('learner: finds a known rule through noise', e < 0.12, 'off by ' + e.toFixed(3) + ' of a rule worth 1'); let mz = 0; for (const r of learn) mz += z[r]; mz /= learn.length; const c = J.compare({ average: new Float32Array(N).fill(mz), v: q.pred }, z, judge, gameOf); ok('learner: nothing from noise', c.share('v') < 0.005, (100 * c.share('v')).toFixed(2) + '% explained'); }
    P.close(); }
  let d = 0; for (let r = 0; r < N; r++) d = Math.max(d, Math.abs(out[0][r] - out[1][r])); ok('learner: the same numbers on 1 and 3 threads', d === 0, 'largest difference ' + d); })();
// 5. the split: no seed on two sides, every level on each side, the same seed on two nights stays together
{ const M = []; for (let s = 1; s <= 400; s++) M.push({ seed: s, explore: [0, 0.2, 0.5, 0.5][(s - 1) % 4] }); M.push({ seed: 7, explore: 0.5 }); const S = J.split(M), n = {}; S.forEach(k => { n[k] = (n[k] || 0) + 1; }); ok('split: sizes', Math.abs(n.learn / 401 - 5 / 7) < 0.01, JSON.stringify(n)); ok('split: a seed played twice stays on one side', S[6] === S[400]);
  let once = M.map(() => 0); for (let t = 0; t < 7; t++) J.split(M, t).forEach((k, i) => { if (k === 'judge') once[i]++; }); ok('split: seven turns judge every game once', once.every(v => v === 1)); }
// 6. a real file, if one is given: the reader's positions against the file's own, and the possession points against the score
if (process.argv[2]) { const g = T.readGame(process.argv[2], { every: 1 }); ok('file: possessions add up to the score', g.meta.sumOk); ok('file: no input is missing', [...Array(g.n).keys()].every(r => T.INPUTS.every((_, c) => Number.isFinite(g.X[r * T.COLS.length + c]))), g.n + ' rows'); }
process.exit(bad ? 1 : 0);
