// fit.js (brief I9): reads stage.js's records and says how near each way of knowing the odds came to what happened.
//   node fit.js [dir of .jsonl, default /tmp/zb/runs/main]
// Tables (M2) are fitted on the train seeds and scored on the test seeds only; M1 and M3 are scored on the test seeds too,
// so every number in one table is on the same cases. Brier: mean (forecast - outcome)^2, lower is better (0.25 is a coin);
// "base" is the forecast that always says the overall rate (the train seeds'). Plain JS, no libraries.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || '/tmp/zb/runs/main';
const TRAIN = new Set((process.env.TRAIN || '1,2,3,4,5,6,21,22,23,24').split(',').map(Number));
const all = []; for (const f of fs.readdirSync(DIR)) if (f.endsWith('.jsonl')) for (const l of fs.readFileSync(path.join(DIR, f), 'utf8').split('\n')) if (l.trim()) all.push(JSON.parse(l));
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN, f3 = x => Number.isFinite(x) ? +x.toFixed(3) : null;
const brier = (p, y) => mean(p.map((q, i) => (q - y[i]) ** 2));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function auc(p, y) { const pos = [], neg = []; p.forEach((q, i) => (y[i] ? pos : neg).push(q)); if (!pos.length || !neg.length) return null; let s = 0; for (const a of pos) for (const b of neg) s += a > b ? 1 : a === b ? 0.5 : 0; return s / (pos.length * neg.length); }
// one-variable logistic fit by Newton's method: P(y) = 1 / (1 + e^-(a + b x))
function logit1(x, y) { let a = 0, b = 0; for (let it = 0; it < 50; it++) { let ga = 0, gb = 0, haa = 0, hab = 0, hbb = 0; for (let i = 0; i < x.length; i++) { const p = 1 / (1 + Math.exp(-(a + b * x[i]))), w = p * (1 - p) + 1e-9; ga += y[i] - p; gb += (y[i] - p) * x[i]; haa += w; hab += w * x[i]; hbb += w * x[i] * x[i]; } const det = haa * hbb - hab * hab; if (Math.abs(det) < 1e-12) break; a += (hbb * ga - hab * gb) / det; b += (haa * gb - hab * ga) / det; } return { a, b, f: v => 1 / (1 + Math.exp(-(a + b * v))) }; }
// a table: bins of one or two variables, each the train rate (with a light pull to the overall rate: n0 cases' worth)
function table(rows, keys, edges, yOf, n0 = 3) {
  const bin = (v, e) => { let i = 0; while (i < e.length && v >= e[i]) i++; return i; }, key = r => keys.map((k, j) => bin(k(r), edges[j])).join('|');
  const base = mean(rows.map(yOf)), cell = new Map(); for (const r of rows) { const k = key(r), c = cell.get(k) || { n: 0, s: 0 }; c.n++; c.s += yOf(r); cell.set(k, c); }
  return { base, cells: cell, f: r => { const c = cell.get(key(r)); return c ? (c.s + n0 * base) / (c.n + n0) : base; } };
}
function score(name, p, y, extra = {}) { return { way: name, n: y.length, brier: f3(brier(p, y)), auc: f3(auc(p, y)), meanForecast: f3(mean(p)), rate: f3(mean(y)), ...extra }; }
const ms = (rows, k) => f3(mean(rows.map(r => r.ms[k]).filter(Number.isFinite)));
const out = {};

// ---------------- PASS ----------------
{
  const R = all.filter(r => r.type === 'pass' && r.m1 && !r.m1.err && ['own', 'lost', 'dead'].includes(r.truth.o) && r.m1.safe !== null);
  const y = r => r.truth.o === 'own' ? 1 : 0, tr = R.filter(r => TRAIN.has(r.seed)), te = R.filter(r => !TRAIN.has(r.seed));
  const lg = logit1(tr.map(r => r.m1.safe), tr.map(y)), sigma = lg.b > 0 ? Math.PI / (Math.sqrt(3) * lg.b) : null;
  const T2 = table(tr, [r => r.m1.safe, r => r.m1.D], [[-0.1, 0, 0.1, 0.25, 0.5], [6, 10]], y);
  const ways = rs => {
    const Y = rs.map(y), m3 = rs.filter(r => r.runs.length && !r.runs.some(u => u.err)), base = mean(tr.map(y));
    const res = [
      score('base rate (train)', rs.map(() => base), Y),
      score('M1 game read, true floor: open 1 / shut 0', rs.map(r => r.m1.god === 'open' ? 1 : 0), Y),
      score('M1 game read, as the bot sees it (lag, IQ)', rs.map(r => r.m1.seen === 'open' ? 1 : 0), Y),
      score('M1 margin, meetPlan\'s ramp 0.5 + safe / 0.3', rs.map(r => clamp(0.5 + r.m1.safe / 0.3, 0, 1)), Y),
      score('M2 margin, logistic fitted on train', rs.map(r => lg.f(r.m1.safe)), Y),
      score('M2 table: margin x distance (train)', rs.map(r => T2.f(r)), Y),
    ];
    if (m3.length) { const Y3 = m3.map(y); res.push(score('M3 short runs of the real game (cases with runs)', m3.map(r => mean(r.runs.map(u => u.o === 'own' ? 1 : 0))), Y3), score('  M1 game read, same cases', m3.map(r => r.m1.god === 'open' ? 1 : 0), Y3), score('  M2 table, same cases', m3.map(r => T2.f(r)), Y3)); }
    return res;
  };
  const run = te.filter(r => r.m1.run >= 2);
  const kinds = {}; for (const r of R) kinds[r.truth.o] = (kinds[r.truth.o] || 0) + 1;
  // agreement of the runs with the truth: how often all k runs said the same as the game then did
  const agree = R.filter(r => r.runs.length && !r.runs.some(u => u.err)), same = agree.filter(r => r.runs.every(u => u.o === r.truth.o)).length, split = agree.filter(r => new Set(r.runs.map(u => u.o)).size > 1).length;
  out.pass = { cases: R.length, outcomes: kinds, train: tr.length, test: te.length, fitted: { a: f3(lg.a), b: f3(lg.b), sigmaSeconds: f3(sigma) }, allTest: ways(te), runningAtLane: { n: run.length, ways: run.length >= 10 ? ways(run) : 'too few' },
    runs: { cases: agree.length, allRunsMatchTruth: same, runsDisagreeAmongThemselves: split, failedRestore: R.length - agree.length },
    byIq: [100, 40].map(q => { const s = te.filter(r => r.iqSet === q); return { iq: q, n: s.length, rate: f3(mean(s.map(y))), seenOpenButLost: s.filter(r => r.m1.seen === 'open' && !y(r)).length, godShutButCaught: s.filter(r => r.m1.god !== 'open' && y(r)).length }; }),
    tableCells: [...T2.cells].map(([k, c]) => ({ cell: k, n: c.n, rate: f3(c.s / c.n) })),
    ms: { m1: ms(R, 'm1'), capture: ms(R, 'capture'), restore: ms(R, 'restore'), run: ms(R, 'run') } };
}
// ---------------- DRIBBLE ----------------
{
  const R = all.filter(r => r.type === 'dribble' && r.m1 && !r.m1.err && r.m1.gap !== null && !r.truth.dead);
  const y = r => r.truth.met ? 1 : 0, yl = r => r.truth.lost ? 1 : 0, tr = R.filter(r => TRAIN.has(r.seed)), te = R.filter(r => !TRAIN.has(r.seed));
  const lg = logit1(tr.map(r => r.m1.gap), tr.map(y)), T2 = table(tr, [r => r.m1.gap, r => r.m1.d], [[-0.2, 0, 0.2, 0.5, 1], [0.8, 1.2]], y);
  const ways = rs => { const Y = rs.map(y), m3 = rs.filter(r => r.runs.length && !r.runs.some(u => u.err)), base = mean(tr.map(y));
    const res = [score('base rate (train)', rs.map(() => base), Y), score('M1 look-ahead (aheadOf): meets 1 / clear 0', rs.map(r => r.m1.gap < 0 ? 1 : 0), Y), score('M2 the game\'s own fitted table (bounceMeets)', rs.map(r => r.m1.pMeet), Y),
      score('M2 logistic on the gap, refitted on train', rs.map(r => lg.f(r.m1.gap)), Y), score('M2 table: gap x defender distance (train)', rs.map(r => T2.f(r)), Y)];
    if (m3.length) { const Y3 = m3.map(y); res.push(score('M3 short runs of the real game (cases with runs)', m3.map(r => mean(r.runs.map(u => u.met ? 1 : 0))), Y3), score('  M2 bounceMeets, same cases', m3.map(r => r.m1.pMeet), Y3)); }
    return res; };
  const agree = R.filter(r => r.runs.length && !r.runs.some(u => u.err));
  out.dribble = { cases: R.length, met: R.filter(y).length, lost: R.filter(yl).length, train: tr.length, test: te.length, refit: { a: f3(lg.a), b: f3(lg.b) }, gameTable: { a: -1.2, b: -1.4 }, allTest: ways(te),
    runs: { cases: agree.length, allRunsMatchTruth: agree.filter(r => r.runs.every(u => u.met === r.truth.met)).length, runsDisagree: agree.filter(r => new Set(r.runs.map(u => u.met)).size > 1).length, failedRestore: R.length - agree.length },
    ms: { m1: ms(R, 'm1'), capture: ms(R, 'capture'), restore: ms(R, 'restore'), run: ms(R, 'run') } };
}
// ---------------- SHOT ----------------
{
  const R = all.filter(r => r.type === 'shot' && r.m1 && !r.m1.err && r.truth && r.truth.c !== null && r.truth.c !== undefined);
  const tr = R.filter(r => TRAIN.has(r.seed)), te = R.filter(r => !TRAIN.has(r.seed));
  const T2 = (() => { const t = table(tr, [r => r.m1.dDef, r => r.m1.closing], [[1, 1.5, 2, 3, 4.5], [0.5, 2, 4]], r => r.truth.c, 2); return t; })();
  const err = (rs, f) => { const e = rs.map(r => f(r) - r.truth.c); return { n: rs.length, mae: f3(mean(e.map(Math.abs))), bias: f3(mean(e)) }; };
  const ways = rs => { const m3 = rs.filter(r => r.runs.length && !r.runs.some(u => u.err) && r.runs.every(u => u.c !== null && u.c !== undefined));
    const o = { 'base (train mean contest)': err(rs, () => T2.base), 'M1 the bot\'s contest read, true floor': err(rs, r => r.m1.c), 'M1 as the bot sees it (IQ)': err(rs, r => r.m1.cSeen), 'M2 table: defender distance x closing speed (train)': err(rs, r => T2.f(r)) };
    if (m3.length) { o['M3 short runs (cases with runs)'] = err(m3, r => mean(r.runs.map(u => u.c))); o['  M1 same cases'] = err(m3, r => r.m1.c); }
    return o; };
  const made = te.filter(r => r.truth.made !== null && r.truth.p !== null && r.truth.p !== undefined), Y = made.map(r => r.truth.made ? 1 : 0);
  out.shot = { cases: R.length, train: tr.length, test: te.length, contestAtRelease: { allTest: ways(te), closeouts: (s => s.length >= 8 ? { n: s.length, ...ways(s) } : 'too few: ' + s.length)(te.filter(r => r.m1.closing >= 1)) },
    makeBrier: { n: made.length, rate: f3(mean(Y)), 'the chance the game rolled (the floor: dice)': f3(brier(made.map(r => r.truth.p), Y)), 'M1 bot read, on the green': f3(brier(made.map(r => r.m1.pGreen), Y)), 'open shot chance (no contest)': f3(brier(made.map(r => r.m1.p0), Y)) },
    runs: (() => { const a = R.filter(r => r.runs.length && !r.runs.some(u => u.err)); return { cases: a.length, contestSameInAllRuns: a.filter(r => r.runs.every(u => u.c === r.runs[0].c)).length, runsMatchTruthContest: a.filter(r => r.runs.every(u => Math.abs((u.c ?? -1) - (r.truth.c ?? -2)) < 1e-9)).length, failedRestore: R.length - a.length }; })(),
    ms: { m1: ms(R, 'm1'), capture: ms(R, 'capture'), restore: ms(R, 'restore'), run: ms(R, 'run') } };
}
console.log(JSON.stringify(out, null, 1));
