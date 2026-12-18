// probe.js: trying to break the judge, and where the learned value gets what it knows (research L2; run.js is the judge itself).
//   node tools/research/value/probe.js <folder of nights> [--threads N] [--every 3] [--salts 3]
// Every figure is on games the value was not learned from (7 turns: each game judged once), explained = share of the points' spread, 95% from games drawn 200 times.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const T = require('./track'), { load } = require('./load'), { fitBest, line, rng } = require('./learn'), J = require('./judge');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, DIR = args[0], THREADS = Math.max(1, +arg('--threads', Math.max(1, os.cpus().length - 1))), EVERY = +arg('--every', 3), SALTS = +arg('--salts', 3);
const t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', say = s => console.log(s), pc = v => (100 * v).toFixed(2) + '%';
(async () => {
  const D = await load(DIR, { threads: THREADS, every: EVERY, say, sec }), { games, metas, N, nP, F, pool, y, gameOf, raw, pid, X, lv } = D, all = Int32Array.from({ length: N }, (_, r) => r), minLeaf = Math.max(60, Math.round(30 * N / nP));
  const inC = T.INPUTS.map(k => F[k]), ourC = T.OURS.map(k => F[k]), SALT = 20261219;
  // 1. nothing from later: cut a game's file after a row and read it again; every earlier row must come out the same
  { let n = 0, d = 0; for (const g of games.filter((_, i) => i % Math.ceil(games.length / 10) === 0)) { const L = T.readText(g.file).split('\n'), R = L.map((l, i) => l.startsWith('R\t') ? i : -1).filter(i => i >= 0), cut = R[Math.floor(R.length * 0.6)], f = path.join(os.tmpdir(), 'cut-' + process.pid + '.tsv'); fs.writeFileSync(f, L.slice(0, cut).join('\n') + '\n');
      const a = T.readGame(g.file, { every: EVERY, withOurs: false }), b = T.readGame(f, { every: EVERY, withOurs: false }), C = T.COLS.length; fs.unlinkSync(f); for (let r = 0; r < b.n; r++) { n++; if (a.info[2 * r + 1] !== b.info[2 * r + 1]) d++; else for (let c = 0; c < T.INPUTS.length; c++) if (a.X[r * C + c] !== b.X[r * C + c]) { d++; break; } } }
    say(`\n1. NOTHING FROM LATER: ten games cut off at 60% and read again: ${n} rows, ${d} with another input`); }
  // 2. the split
  { const S = [0, 1, 2, 3, 4, 5, 6].map(t => J.split(metas, t)); let both = 0; for (const s of S) { const by = new Map(); s.forEach((k, i) => { const q = by.get(metas[i].seed); if (q && q !== k) both++; by.set(metas[i].seed, k); }); } const c = metas.map((_, i) => S.filter(s => s[i] === 'judge').length); say(`2. SPLIT: seeds on two sides in any turn: ${both}; games judged exactly once over the 7 turns: ${c.filter(v => v === 1).length} of ${metas.length}`); }

  // out-of-part predictions over the 7 turns
  const turns = (cols, { salt = SALT, target = null, frac = 1, shapes, add = null } = {}) => { const p = new Float32Array(N), av = new Float32Array(N);
    for (let t = 0; t < 7; t++) { const S = J.split(metas, t, salt), use = new Uint8Array(metas.length); let k = 0; const R = rng(5 + t), ord = metas.map((_, i) => i).filter(i => S[i] === 'learn').map(i => [R(), i]).sort((a, b) => a[0] - b[0]); ord.forEach(([, i], j) => { if (j < Math.round(frac * ord.length)) use[i] = 1; });
      const L = [], Ch = [], Ju = []; let s = 0; for (let r = 0; r < N; r++) { const w = S[gameOf[r]]; if (w === 'learn') { if (use[gameOf[r]]) { L.push(r); s += y[r]; } } else if (w === 'choose') Ch.push(r); else Ju.push(r); }
      const m = cols === 'line' ? line(raw.ourBest, y, L) : fitBest(pool, { y: target ? target(S, t) : y, learn: Int32Array.from(L), choose: Int32Array.from(Ch), minLeaf, cols, seed: 1 + t }, shapes); for (const r of Ju) { p[r] = m.pred[r]; av[r] = s / L.length; } }
    return { p, av }; };
  const show = (name, o, rows = all) => { const Q = J.compare({ average: o.av, v: o.p }, y, rows, gameOf); return `| ${name} | ${pc(Q.share('v'))} | ${Q.shareRange('v').map(pc).join(' to ')} |`; };

  say('\n3. OTHER DEALS OF THE GAMES (the split by another shuffle), and shuffled answers\n| Deal | learned explains | 95% | our straight line explains | shuffled answers explain |\n|---|---|---|---|---|');
  const base = turns(inC), ln = turns('line');
  for (let k = 0; k < SALTS; k++) { const salt = SALT + 1000 * k, a = k ? turns(inC, { salt }) : base, l = k ? turns('line', { salt }) : ln;
    const sh = turns(inC, { salt, target: (S, t) => { const R = rng(900 + 10 * k + t), P = []; for (let r = 0; r < N; r++) if ((!r || pid[r] !== pid[r - 1]) && S[gameOf[r]] !== 'judge') P.push(r); const val = P.map(r => y[r]); for (let i = val.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [val[i], val[j]] = [val[j], val[i]]; } const to = new Float32Array(nP); P.forEach((r, i) => { to[pid[r]] = val[i]; }); const ys = y.slice(); for (let r = 0; r < N; r++) if (S[gameOf[r]] !== 'judge') ys[r] = to[pid[r]]; return ys; } });
    const q = o => J.compare({ average: o.av, v: o.p }, y, all, gameOf), A = q(a), B = q(l), Z = q(sh); say(`| ${k + 1} | ${pc(A.share('v'))} | ${A.shareRange('v').map(pc).join(' to ')} | ${pc(B.share('v'))} | ${pc(Z.share('v'))} (${Z.shareRange('v').map(pc).join(' to ')}) |`); }
  say('(' + sec() + ')');

  // 4. one input at a time: an input that alone explains more than the whole value would be a leak
  { const one = T.INPUTS.map(k => { const c = F[k], p = new Float32Array(N), av = base.av; for (let t = 0; t < 7; t++) { const S = J.split(metas, t), s = new Float64Array(64), n = new Float64Array(64); let m = 0, w = 0; for (let r = 0; r < N; r++) if (S[gameOf[r]] !== 'judge') { const b = X[c * N + r]; s[b] += y[r]; n[b]++; m += y[r]; w++; } m /= w; const q = 30 * 10; for (let r = 0; r < N; r++) if (S[gameOf[r]] === 'judge') { const b = X[c * N + r]; p[r] = (s[b] + q * m) / (n[b] + q); } }
      return [k, J.compare({ average: av, v: p }, y, all, gameOf, { draws: 2 }).share('v')]; }).sort((a, b) => b[1] - a[1]); say(`\n4. ONE INPUT AT A TIME (the mean of each step of it): the eight that explain most alone: ${one.slice(0, 8).map(([k, v]) => k + ' ' + pc(v)).join(', ')}`); }

  // 5. what it needs
  const G = re => T.INPUTS.filter(k => re.test(k)).map(k => F[k]), not = re => T.INPUTS.filter(k => !re.test(k)).map(k => F[k]);
  say('\n5. WHAT IT KNOWS IT FROM\n| Inputs | Explained | 95% |\n|---|---|---|'); say(show('all 72', base));
  for (const [n, c] of [['without the two clocks', not(/Clock/)], ['only the two clocks', G(/Clock/)], ['only the ball and the man with it, his defenders out', G(/^(ball|dribbling|hRim|hX|hZ|hTo|hAc|hFa|hFe|hBar)/)], ['the same and his nearest defenders', G(/^(ball|dribbling|h)/)], ['without fatigue', not(/Bar$/)], ['only the clocks, the ball, its man, and the defenders nearest him or in his lane', G(/Clock|^(ball|dribbling|h)/)], ['all 72 and our own scores', [...inC, ...ourC]], ['our own scores and the two clocks', [...ourC, ...G(/Clock/)]], ['our own scores alone', ourC]]) say(show(n, turns(c)));
  say('(' + sec() + ')');

  // 6. when it knows
  say('\n6. HOW LONG BEFORE THE END OF THE POSSESSION (this slicing uses the future, only to look; the value never sees it)\n| Left of it | rows | learned explains | our straight line explains |\n|---|---|---|---|');
  for (const [a, b] of [[0, 1], [1, 2], [2, 4], [4, 8], [8, 99]]) { const R = all.filter(r => raw.leakLeft[r] >= a && raw.leakLeft[r] < b), m = R.reduce((s, r) => s + y[r], 0) / R.length, av = new Float32Array(N).fill(m), q = p => pc(J.compare({ average: av, v: p }, y, R, gameOf, { draws: 2 }).share('v')); say(`| ${a} to ${b === 99 ? 'more' : b} s | ${R.length} | ${q(base.p)} | ${q(ln.p)} |`); }
  say('(against the mean of that slice, which nobody could know: figures here run low)');

  // 7. more games
  say('\n7. DO MORE GAMES HELP?\n| Games learned on | Explained | 95% |\n|---|---|---|'); const nl = J.split(metas).filter(s => s === 'learn').length; for (const f of [0.125, 0.25, 0.5]) say(show(String(Math.round(f * nl)), turns(inC, { frac: f }))); say(show(String(nl), base));

  // 8. how many judging games an answer takes
  say('\n8. HOW MANY GAMES TO JUDGE ON (each game\'s own difference in squared error, learned less the other; needed: 95% sure, and found 8 times in 10)\n| Against | better by | spread between games | judged on | games needed |\n|---|---|---|---|---|');
  for (const [n, o] of [['the average', base.av], ['our best score, straight line', ln.p], ['all our scores, freely fitted', turns(ourC).p]]) { const a = J.perGame(base.p, y, all, gameOf), b = J.perGame(o, y, all, gameOf), mean = [...a.values()].reduce((s, v) => s + v[1], 0) / a.size, d = [...a.keys()].map(g => (b.get(g)[0] - a.get(g)[0]) / mean), m = d.reduce((s, v) => s + v, 0) / d.length, sd = Math.sqrt(d.reduce((s, v) => s + (v - m) ** 2, 0) / (d.length - 1)); say(`| ${n} | ${m.toFixed(4)} | ${sd.toFixed(4)} | ${d.length} | ${m > 0 ? Math.ceil((2.8 * sd / m) ** 2) : 'never, at this size'} |`); }

  // 9. which half of the points it knows, and how far apart it and our own scores set the best and the worst positions
  const nx = new Float32Array(N); for (let r = 0; r < N; r++) nx[r] = raw.leakOwn[r] - y[r]; const free = turns(ourC);
  say('\n9. WHICH HALF IT KNOWS: ten bins of each value, what came: his side in this possession, the other side in its next\n| Tenth | learned: forecast | his side | the other side | together | our straight line: his side | the other side | together | all our scores: together |\n|---|---|---|---|---|---|---|---|---|');
  { const ord = v => [...all].sort((a, b) => v[a] - v[b] || a - b), A = ord(base.p), B = ord(ln.p), C = ord(free.p), m = (L, k, v) => { const Q = L.slice(Math.floor(k * N / 10), Math.floor((k + 1) * N / 10)); return (Q.reduce((s, r) => s + v[r], 0) / Q.length).toFixed(3); }; for (let k = 0; k < 10; k++) say(`| ${k + 1} | ${m(A, k, base.p)} | ${m(A, k, raw.leakOwn)} | ${m(A, k, nx)} | ${m(A, k, y)} | ${m(B, k, raw.leakOwn)} | ${m(B, k, nx)} | ${m(B, k, y)} | ${m(C, k, y)} |`); }

  // 10. one row a possession, so that no possession counts more for being long and no two rows share an answer
  say('\n10. ONE ROW A POSSESSION (against the mean of those rows)\n| Row | rows | learned explains | 95% | our straight line | all our scores |\n|---|---|---|---|---|---|');
  { const R = rng(77), by = new Map(); for (let r = 0; r < N; r++) (by.get(pid[r]) || by.set(pid[r], []).get(pid[r])).push(r); for (const [n, f] of [['the first', L => L[0]], ['one drawn by lot', L => L[Math.floor(R() * L.length)]], ['the last', L => L[L.length - 1]]]) { const Q = [...by.values()].map(f), m = Q.reduce((s, r) => s + y[r], 0) / Q.length, av = new Float32Array(N).fill(m), q = p => J.compare({ average: av, v: p }, y, Q, gameOf), a = q(base.p); say(`| ${n} | ${Q.length} | ${pc(a.share('v'))} | ${a.shareRange('v').map(pc).join(' to ')} | ${pc(q(ln.p).share('v'))} | ${pc(q(free.p).share('v'))} |`); } }

  // 11. the moments that would flatter it or wrong us
  say('\n11. ONLY SOME ROWS (against the mean of those rows)\n| Rows | how many | learned explains | 95% | our straight line | all our scores | learned better than all our scores by (95%) |\n|---|---|---|---|---|---|---|');
  for (const [n, f] of [['his feet on the floor (no shot under way in the air)', r => raw.hFeet[r] <= 0.02], ['his feet on the floor, more than 2 s before the end', r => raw.hFeet[r] <= 0.02 && raw.leakLeft[r] > 2], ['our score written in the last 0.1 s', r => raw.ourAge[r] <= 0.1], ...lv.map(e => ['explore ' + e, r => metas[gameOf[r]].explore === e])]) { const Q = all.filter(f), m = Q.reduce((s, r) => s + y[r], 0) / Q.length, av = new Float32Array(N).fill(m), c = J.compare({ average: av, v: base.p, l: ln.p, o: free.p }, y, Q, gameOf), b = c.better('v', 'o'); say(`| ${n} | ${Q.length} | ${pc(c.share('v'))} | ${c.shareRange('v').map(pc).join(' to ')} | ${pc(c.share('l'))} | ${pc(c.share('o'))} | ${b.diff.toFixed(3)} (${b.lo.toFixed(3)} to ${b.hi.toFixed(3)}) |`); }
  pool.close(); say('\ntime ' + sec());
})().catch(e => { console.error(e); process.exit(1); });
