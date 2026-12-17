// stall-hunt-sum.js: the morning summary of an overnight stall hunt (M60).
//
//   node tools/stall-hunt-sum.js stall-runs/<date>
//
// Reads every games-*.jsonl in the folder (tools/stall-hunt.js). Prints: games played (by size, how many reached the final horn), the stalls
// by kind (stall-find.js: loose, held, mate) and by cause (the line that kept it going: a bot letting a loose ball go, the rules line at its
// start), errors by message and WARN lines by text, each with the seeds and sim times to replay it
// (node tools/stall-find.js --sizes S --seeds N-N), and (M62) the placements (a body moved more than 0.5 m in one physics step) by kind.
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
if (!dir || !fs.existsSync(dir)) { console.log('Usage: node tools/stall-hunt-sum.js stall-runs/<date>'); process.exit(1); }
const G = [];
for (const f of fs.readdirSync(dir).filter(f => /^games-.*\.jsonl$/.test(f)).sort())
  for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) if (l.trim()) { try { G.push(JSON.parse(l)); } catch (_) { /* a line cut off by a stop */ } }
for (const f of fs.readdirSync(dir).filter(f => /^run-.*\.txt$/.test(f)).sort()) console.log(fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').join(' | '));
const strip = s => String(s || '').replace(/^\s*[\d.]+s\s+/, '').replace(/\s+/g, ' ').trim();
const norm = s => strip(s).replace(/-?\d+(\.\d+)?/g, '#').slice(0, 150);
// the line that kept a stall going: a bot letting the loose ball go, else the last rules / bot line at its start
const causeOf = s => (s.letGo && s.letGo[0]) ? strip(s.letGo[0]) : (s.logs || []).map(strip).filter(l => /^(RULES|BOT|DEFEND|MATE|HELP)/.test(l)).slice(-1)[0] || '(no line)';
const where = (size, seed, t) => `${size}v${size} seed ${seed}${t != null ? ' at ' + t + ' s' : ''}`;
const list = a => a.slice(0, 8).join('; ') + (a.length > 8 ? '; +' + (a.length - 8) + ' more' : '');
console.log('\n## Games');
for (const size of [...new Set(G.map(g => g.size))].sort()) {
  const g = G.filter(x => x.size === size);
  console.log(`${size}v${size}: ${g.length} games, ${g.filter(x => x.over).length} reached the final horn, ${g.filter(x => !x.error && !x.over).length} did not (2400 s cap), ${g.filter(x => x.error).length} threw`);
}
const S = G.flatMap(g => (g.stalls || []).map(s => ({ g, s })));
console.log(`\n## Stalls: ${S.length} in ${new Set(S.map(x => x.g.size + '/' + x.g.seed)).size} games, ${S.reduce((a, x) => a + x.s.len, 0).toFixed(0)} s stalled`);
const by = {};
for (const { g, s } of S) { const k = s.kind + ' | ' + norm(causeOf(s)); (by[k] = by[k] || []).push({ g, s }); }
for (const [k, L] of Object.entries(by).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`- ${L.length}x, ${L.reduce((a, x) => a + x.s.len, 0).toFixed(0)} s: ${k}`);
  console.log('    ' + list(L.map(x => where(x.g.size, x.g.seed, x.s.start.sim) + ' (' + x.s.len + ' s)')));
}
const E = {};
for (const g of G.filter(x => x.error)) (E[g.error] = E[g.error] || []).push(g);
console.log(`\n## Errors: ${G.filter(x => x.error).length}`);
for (const [m, L] of Object.entries(E).sort((a, b) => b[1].length - a[1].length)) { console.log(`- ${L.length}x: ${m}`); console.log('    ' + list(L.map(g => where(g.size, g.seed)))); const st = L[0].stack && L[0].stack.split('\n').slice(1, 3).map(s => s.trim()).join(' / '); if (st) console.log('    ' + st); }
const W = {};
for (const g of G) for (const [k, v] of Object.entries(g.warns || {})) { (W[k] = W[k] || { n: 0, at: [] }).n += v.n; W[k].at.push(where(g.size, g.seed, v.first)); }
console.log(`\n## WARN and ERROR log lines: ${Object.keys(W).length} kinds`);
for (const [k, v] of Object.entries(W).sort((a, b) => b[1].n - a[1].n)) { console.log(`- ${v.n}x in ${v.at.length} games: ${k}`); console.log('    ' + list(v.at)); }
// M62: placements (stall-find.js: a body moved more than 0.5 m in one physics step), by kind: at a restart (an inbound or check ball given
// in that step, and what it was for) or in play (then the last RULES line before it), the role (and a role change in that step), with seeds
// and sim times
const PL = G.flatMap(g => (g.places || []).map(q => ({ g, q }))), plN = G.reduce((a, g) => a + (g.placeN || 0), 0);
console.log(`\n## Placements over 0.5 m in one step: ${plN} in ${G.filter(g => g.placeN).length} games (${G.reduce((a, g) => a + (g.placeInPlay || 0), 0)} in play, the rest at restarts), largest ${G.reduce((a, g) => Math.max(a, g.placeMax || 0), 0).toFixed(2)} m` + (plN > PL.length ? ` (${PL.length} listed: at most 40 a game are kept, those in play first)` : ''));
const PK = {};
for (const { g, q } of PL) { const k = (q.restart ? 'at a restart (' + norm(q.restart).replace(/ at #, #$/, '') + ')' : 'in play, no restart') + (q.afterMake ? ', ball free after a make' : '') + ' | ' + (q.rolePrev !== q.role ? 'role ' + q.rolePrev + ' to ' + q.role : 'role ' + q.role) + (q.restart ? '' : ' | after: ' + norm(q.after)); (PK[k] = PK[k] || []).push({ g, q }); }
for (const [k, L] of Object.entries(PK).sort((a, b) => b[1].length - a[1].length)) {
  console.log(`- ${L.length}x, largest ${Math.max(...L.map(x => x.q.d)).toFixed(2)} m: ${k}`);
  console.log('    ' + list(L.map(x => where(x.g.size, x.g.seed, x.q.sim) + ' ' + x.q.id + ' ' + x.q.d + ' m' + (x.q.sinceMake != null && x.q.sinceMake < 30 ? ' (' + x.q.sinceMake + ' s after a make)' : ''))));
}
console.log('\nReplay one: node tools/stall-find.js --sizes S --seeds N-N --out FILE.json (the stall\'s state and log lines are in the file).');
