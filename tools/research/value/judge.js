// judge.js: the split by game, the error, and how sure it is. Nothing in here knows what a value was learned from.
'use strict';
const { rng } = require('./learn');
// LEAK ALARM: nobody can know a rebound before it bounces. A value that explains more than this share of the points on unseen games has seen the answer.
const ALARM = 0.30;
// Games drawn again from a handful of games give a spread that is far too narrow (found on 3 judging games, 19 Dec: "more than chance" that 18 games took back).
const FEW = 20;

// SPLIT BY SEED (a game, and the same seed played again on another night, is wholly on one side), 7 parts dealt out within each explore level:
// 5 to learn, 1 to choose, 1 to judge (71, 14, 14%). turn 0 is the one that counts; turns 1 to 6 judge the other parts.
function split(metas, turn = 0, salt = 20261219) {
  const seeds = new Map(); metas.forEach(m => { if (!seeds.has(m.seed)) seeds.set(m.seed, m.explore); });
  const by = new Map(); for (const [s, e] of [...seeds].sort((a, b) => a[0] - b[0])) (by.get(e) || by.set(e, []).get(e)).push(s);
  const part = new Map(), R = rng(salt); let k = 0; for (const [, L] of [...by].sort((a, b) => a[0] - b[0])) { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } for (const s of L) part.set(s, k++ % 7); }
  return metas.map(m => { const p = (part.get(m.seed) + turn) % 7; return p === 0 ? 'judge' : p === 1 ? 'choose' : 'learn'; });
}

// sums of squared error a game: rows = the rows judged, gameOf[r] = the row's game
function perGame(pred, y, rows, gameOf, weight) { const s = new Map(); for (const r of rows) { const g = gameOf[r], w = weight ? weight[r] : 1; let q = s.get(g); if (!q) s.set(g, q = [0, 0]); const d = (typeof pred === 'number' ? pred : pred[r]) - y[r]; q[0] += w * d * d; q[1] += w; } return s; }
const total = s => { let a = 0, n = 0; for (const [e, w] of s.values()) { a += e; n += w; } return a / n; };

// every value against every other on the same games, the games drawn again `draws` times (with putting back): the middle 95%
function compare(values, y, rows, gameOf, { draws = 200, seed = 7, weight = null } = {}) {
  const names = Object.keys(values), S = names.map(n => perGame(values[n], y, rows, gameOf, weight)), games = [...S[0].keys()], R = rng(seed), E = names.map(() => []);
  for (let d = 0; d < draws; d++) { const a = new Float64Array(names.length); let w = 0; for (let i = 0; i < games.length; i++) { const g = games[Math.floor(R() * games.length)]; w += S[0].get(g)[1]; for (let k = 0; k < names.length; k++) a[k] += S[k].get(g)[0]; } for (let k = 0; k < names.length; k++) E[k].push(a[k] / w); }
  const q = (L, p) => { const s = [...L].sort((a, b) => a - b), i = p * (s.length - 1), f = Math.floor(i); return s[f] + (s[Math.min(s.length - 1, f + 1)] - s[f]) * (i - f); };
  const mse = Object.fromEntries(names.map((n, k) => [n, total(S[k])]));
  return { games: games.length, rows: rows.length, mse, better: (a, b) => { const i = names.indexOf(a), j = names.indexOf(b), D = E[i].map((v, d) => E[j][d] - v), m = D.reduce((x, v) => x + v, 0) / D.length, sd = Math.sqrt(D.reduce((x, v) => x + (v - m) * (v - m), 0) / (D.length - 1)); return { diff: mse[b] - mse[a], lo: q(D, 0.025), hi: q(D, 0.975), sd, wins: D.filter(v => v > 0).length / D.length }; },
    share: (a, base = 'average') => 1 - mse[a] / mse[base], shareRange: (a, base = 'average') => { const i = names.indexOf(a), j = names.indexOf(base), L = E[i].map((v, d) => 1 - v / E[j][d]); return [q(L, 0.025), q(L, 0.975)]; } };
}
// ten equal bins by what was predicted: predicted mean against what came, with the spread of the bin's mean from games (not rows) drawn again
function bins(pred, y, rows, gameOf, { n = 10, draws = 200, seed = 11 } = {}) {
  const L = [...rows].sort((a, b) => pred[a] - pred[b] || a - b), out = [], R = rng(seed);
  for (let b = 0; b < n; b++) { const Q = L.slice(Math.floor(b * L.length / n), Math.floor((b + 1) * L.length / n)); if (!Q.length) continue; const g = new Map(); let p = 0, a = 0; for (const r of Q) { p += pred[r]; a += y[r]; let q = g.get(gameOf[r]); if (!q) g.set(gameOf[r], q = [0, 0]); q[0] += y[r]; q[1]++; }
    const G = [...g.values()], M = []; for (let d = 0; d < draws; d++) { let s = 0, w = 0; for (let i = 0; i < G.length; i++) { const q = G[Math.floor(R() * G.length)]; s += q[0]; w += q[1]; } M.push(s / w); } M.sort((x, v) => x - v);
    out.push({ n: Q.length, games: G.length, pred: p / Q.length, real: a / Q.length, lo: M[Math.floor(0.025 * draws)], hi: M[Math.ceil(0.975 * draws) - 1] }); }
  return out;
}
module.exports = { ALARM, FEW, split, perGame, total, compare, bins };
