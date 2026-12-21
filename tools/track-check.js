// track-check.js (M106): checks the track files that tools/stall-find.js --track writes (one a game, see the README.md beside them), from the files alone,
// and then (unless --no-probe) a sample of their positions against the game itself.
//
//   node tools/track-check.js <file.tsv(.gz) or folder> [--probe 100] [--no-probe] [--selftest]
//
// Per file: every line has its header's columns; the G line's counts match the file (rows, possessions); rows come every 1/rate s with no step missing
// and t never going back; every row joins to a possession (its poss number is a P line, its t inside that possession's start and the next one's; 0 only
// before the first); ten men (both teams' seats) in every row; the possessions' points add up to the final score exactly, each side.
// --probe N: N rows picked at random (seeded by the file name) are played again by tools/stall-find.js --probe (the same seed, size, builds and set) and
// every seat's x and z in those rows must be within 1 cm of the game's at that step.
// The finer rows (F, M137), when there, are checked the same way, and the probe picks from both.
// --selftest: also writes a copy of each file with one row taken out (the middle one) and checks that it fails.
// Exit code 1 if anything fails.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), os = require('os');
const { execFileSync } = require('child_process');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const TARGET = args.find((a, i) => !a.startsWith('--') && !(i > 0 && ['--probe'].includes(args[i - 1])));
const NPROBE = args.includes('--no-probe') ? 0 : +arg('--probe', 100), SELF = args.includes('--selftest');
if (!TARGET) { console.error('usage: node tools/track-check.js <file or folder> [--probe 100] [--no-probe] [--selftest]'); process.exit(2); }

const read = f => { const b = fs.readFileSync(f); return (/\.gz$/.test(f) ? zlib.gunzipSync(b) : b).toString('utf8'); };
function parse(txt) {
  const H = {}, out = { G: [], P: [], R: [], F: [], errors: [] }; let ln = 0, fine = null;
  for (const l of txt.split('\n')) { ln++; if (!l) continue; const c = l.split('\t');
    if (c[0] === 'H') { H[c[1]] = c.slice(2); continue; }
    const h = H[c[0]]; if (c[0] === 'f' && h && c.length - 1 === h.length) { for (let i = 4; i < c.length; i++) c[i] = +c[i] + +fine[i]; c[0] = 'F'; } if (c[0] === 'F') fine = c;   // M137: an f line is the differences from the line before
    if (!h) { out.errors.push(`line ${ln}: kind ${c[0]} with no header before it`); continue; }
    if (c.length - 1 !== h.length) { out.errors.push(`line ${ln}: ${c.length - 1} columns, its header has ${h.length}`); continue; }
    const o = {}; for (let i = 0; i < h.length; i++) o[h[i]] = c[0] === 'F' && i > 2 ? c[i + 1] / 100 : c[i + 1]; out[c[0]].push(o); }
  out.H = H; return out;
}

// the checks from the file alone; returns a list of failures (empty: passed) and what the probe needs
function checkText(txt) {
  const F = parse(txt), bad = [...F.errors], num = v => v === '' ? NaN : +v;
  if (F.G.length !== 1) { bad.push(`${F.G.length} G lines (want 1)`); return { bad, F }; }
  const G = F.G[0], seats = G.seats.split(','), size = +G.size, hz = +G.hz, every = Math.max(1, Math.round(hz / +G.rate));
  if (seats.length !== 2 * size) bad.push(`${seats.length} seats, want ${2 * size}`);
  if (+G.rows !== F.R.length) bad.push(`G says ${G.rows} rows, the file has ${F.R.length}`);
  if (+G.poss !== F.P.length) bad.push(`G says ${G.poss} possessions, the file has ${F.P.length}`);
  // possessions: numbered in order; the points add up to the score
  const sum = { home: 0, away: 0 };
  F.P.forEach((p, i) => { if (+p.poss !== i + 1) bad.push(`possession line ${i + 1} is numbered ${p.poss}`); const o = p.team === 'home' ? 'away' : 'home';
    if (!(p.team in sum)) bad.push(`possession ${p.poss}: team ${p.team}`); else { sum[p.team] += num(p.pts); sum[o] += num(p.ptsOther); }
    const nx = F.P[i + 1]; if (nx && String(nx.pts) !== String(p.nextPts)) bad.push(`possession ${p.poss}: nextPts ${p.nextPts}, the next one scored ${nx.pts}`);
    if (nx && p.t1 !== nx.t0) bad.push(`possession ${p.poss} ends at ${p.t1}, the next starts at ${nx.t0}`); });
  if (sum.home !== +G.home || sum.away !== +G.away) bad.push(`possession points ${sum.home}-${sum.away}, the score ${G.home}-${G.away}`);
  // rows: every `every` steps, t forward, joined to a possession, ten men
  let prev = null, tenBad = 0, joinBad = 0, jump = 0;
  for (const r of F.R) {
    const step = +r.step, t = num(r.t), k = +r.poss;
    if (prev) { if (step - prev.step !== every) bad.push(`row at step ${step}: ${step - prev.step} steps after the one before (want ${every})`); if (!(t >= prev.t)) bad.push(`row at step ${step}: t ${t} before ${prev.t}`); }
    else if (step !== every) bad.push(`first row at step ${step} (want ${every})`);
    prev = { step, t };
    if (r.seed !== G.seed) bad.push(`row at step ${step}: seed ${r.seed}`);
    const P = F.P[k - 1], N = F.P[k];
    const ok = k === 0 ? (!F.P.length || t <= num(F.P[0].t0) + 0.005) : !!P && t >= num(P.t0) - 0.005 && (!N || t <= num(N.t0) + 0.005);
    if (!ok && joinBad++ < 5) bad.push(`row at step ${step} (t ${t}): possession ${k} does not hold it`);
    const men = seats.filter(id => isFinite(num(r[id + '_x'])) && isFinite(num(r[id + '_z']))).length;
    if (men !== 2 * size && tenBad++ < 5) bad.push(`row at step ${step}: ${men} men with a position (want ${2 * size})`);
    if (!['home', 'away'].includes(r.team)) bad.push(`row at step ${step}: team ${r.team}`);
  }
  // M137: the finer rows: as many as G says, in order, none on an R row's step, in step with the game, ten men, and never a man more than 12 m/s from the row before
  if (+(G.fineRows || 0) !== F.F.length) bad.push(`G says ${G.fineRows} finer rows, the file has ${F.F.length}`);
  if (F.F.length) { const fe = Math.round(hz / +G.fine); let pf = null; for (const r of F.F) { const step = +r.step; if (step % fe || step % every === 0 || (pf && step <= +pf.step)) bad.push(`finer row at step ${step}: out of order, or not where it should be`);
    for (const id of seats) { if (!isFinite(num(r[id + '_x']))) bad.push(`finer row at step ${step}: no ${id}`); else if (pf && step - pf.step === fe && Math.hypot(r[id + '_x'] - pf[id + '_x'], r[id + '_z'] - pf[id + '_z']) > 12 * fe / hz + 0.03) jump++; } pf = r; } }
  if (joinBad > 5) bad.push(`... ${joinBad} rows in all not held by their possession`);
  if (tenBad > 5) bad.push(`... ${tenBad} rows in all without ${2 * size} men`);
  return { bad, F, G, seats, jump };
}

// a seeded pick of n rows
function pick(R, n, key) { let h = 2166136261; for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }, I = new Set(); n = Math.min(n, R.length);
  while (I.size < n) I.add(Math.floor(rnd() * R.length)); return [...I].sort((a, b) => a - b).map(i => R[i]); }

function probe(file, c) {
  const { F, G, seats } = c, rows = pick(F.F.length ? [...F.R, ...F.F] : F.R, NPROBE, path.basename(file)), tmp = path.join(os.tmpdir(), 'track-probe-' + process.pid + '-' + G.seed + '.json');
  const set = Object.entries(JSON.parse(G.set || '{}')); if (+G.explore > 0 && !set.some(([k]) => k === 'explore')) set.push(['explore', +G.explore]);
  const a = [path.join(__dirname, 'stall-find.js'), '--sizes', G.size, '--seeds', G.seed + '-' + G.seed, '--builds', G.builds, '--probe', tmp, '--probe-steps', rows.map(r => r.step).join(','), ...(set.length ? ['--set', set.map(([k, v]) => k + '=' + v).join(',')] : [])];
  execFileSync(process.execPath, a, { cwd: path.join(__dirname, '..'), stdio: ['ignore', 'ignore', 'ignore'] });
  const P = JSON.parse(fs.readFileSync(tmp, 'utf8')).probe; fs.unlinkSync(tmp);
  const at = new Map(P.map(q => [q.step, q])); let worst = 0, n = 0; const bad = [];
  for (const r of rows) { const q = at.get(+r.step); if (!q) { bad.push(`probe: no game state at step ${r.step}`); continue; }
    for (const id of seats) { const g = q.pos[id]; if (!g) { bad.push(`probe step ${r.step}: ${id} not in the game`); continue; }
      const d = Math.max(Math.abs(+r[id + '_x'] - g[0]), Math.abs(+r[id + '_z'] - g[1])); worst = Math.max(worst, d); n++; if (!(d <= 0.01)) bad.push(`probe step ${r.step}: ${id} ${r[id + '_x']},${r[id + '_z']} in the file, ${g[0].toFixed(3)},${g[1].toFixed(3)} in the game`); } }
  return { bad, rows: rows.length, n, worst };
}

const files = fs.statSync(TARGET).isDirectory() ? fs.readdirSync(TARGET).filter(f => /\.tsv(\.gz)?$/.test(f)).sort().map(f => path.join(TARGET, f)) : [TARGET];
if (!files.length) { console.error('no track files in ' + TARGET); process.exit(1); }
let failed = 0;
for (const f of files) {
  const txt = read(f), c = checkText(txt), G = c.G || {};
  let line = `${path.basename(f)}: ${c.F.R.length} rows, ${c.F.P.length} possessions, score ${G.home}-${G.away}` + (c.F.F.length ? `, ${c.F.F.length} finer rows${c.jump ? ` (a man moved faster than 12 m/s ${c.jump} times: pushed or placed)` : ''}` : '');
  if (!c.bad.length && NPROBE > 0) { const p = probe(f, c); c.bad.push(...p.bad); line += `; probe ${p.rows} rows, ${p.n} positions, largest difference ${p.worst.toFixed(4)} m`; }
  if (SELF) { const L = txt.split('\n'), R = L.map((l, i) => l.startsWith('R\t') ? i : -1).filter(i => i >= 0), cut = L.filter((_, i) => i !== R[Math.floor(R.length / 2)]).join('\n'), s = checkText(cut);
    line += s.bad.length ? `; one row out: fails as it should (${s.bad[0]})` : '; one row out: PASSES (wrong)'; if (!s.bad.length) c.bad.push('a file with one row out passes'); }
  console.log((c.bad.length ? 'FAIL ' : 'ok   ') + line); for (const b of c.bad.slice(0, 20)) console.log('     ' + b); if (c.bad.length) failed++;
}
console.log(`${files.length - failed} of ${files.length} file(s) pass`);
process.exit(failed ? 1 : 0);
