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
// M73: which builds the games used; an average run lists its one build once
{ const modes = [...new Set(G.map(g => (g.builds && g.builds.mode) || 'default'))], A = G.find(g => g.builds && g.builds.mode === 'average');
  console.log('\nBuilds: ' + modes.join(' and ') + (A ? ` (every seat one build, overall ${A.builds.overall} (${A.builds.exact}); ${G.filter(g => g.builds && g.builds.mode === 'average' && !(g.builds.sameKit && g.builds.sameBot)).length} games with a seat that differs)` : ' (today\'s builds)'));
  if (A) { const b = A.builds.build; console.log(`  ${b.plHeight} m, wingspan ${b.plWingspan} m, ${b.plWeight} kg; ` + Object.entries(A.builds.ratings).filter(([k]) => !['height', 'wingspan', 'weight'].includes(k)).map(([k, v]) => k + ' ' + v).join(', ') + `; sprint ${b.sprintSpeed} m/s, take-off ${b.jumpSpeed} m/s, accel ${b.accel} m/s²; bots: ${A.builds.bots.join('; ')}`); } }
// M75: IS IT REAL? First whether the night's own numbers can be trusted (the box against the shot record; two runs of one seed), then the
// signs of one play or one player taking over, against the NBA where a sourced figure exists (data/reference/nba-dunks.json).
{
  const A = G.filter(g => g.audit && g.frozen == null), sum = f => A.reduce((a, g) => a + f(g), 0), pct = (n, d) => d ? (100 * n / d).toFixed(1) + '%' : '-';
  console.log(`\n## Is it real? (${A.length} games` + (G.some(g => g.frozen != null) ? `; ${G.filter(g => g.frozen != null).length} frozen games left out, listed under Stalls)` : ')'));
  const boxN = sum(g => g.audit.box.fga), logN = sum(g => g.audit.logFga), badG = A.filter(g => g.audit.box.fga !== g.audit.logFga);
  const kinds = [...new Set(A.flatMap(g => Object.keys(g.audit.log).concat(Object.keys(g.audit.recFga))))].filter(k => k !== 'ft');
  console.log(`Attempts: box ${boxN}, shot record (every shot the log saw leave the hand, free throws out) ${logN}, difference ${logN - boxN}` +
    (badG.length ? ` in ${badG.length} games (${badG.slice(0, 6).map(g => where(g.size, g.seed)).join('; ')}): EVERY RATE BELOW IS BIASED` : ', the rates below can be trusted on this count'));
  console.log('  by kind, shot record against the box-counted stats rows: ' + kinds.map(k => `${k} ${sum(g => g.audit.log[k] || 0)} / ${sum(g => g.audit.recFga[k] || 0)}`).join(', '));
  // (f) seed 1 of each size played twice at the start of the night (repeat-a.jsonl, repeat-b.jsonl): the two must be the same
  const rd = f => { try { return fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(l => l.trim()).map(l => { const o = JSON.parse(l); delete o.t; return o; }); } catch (_) { return null; } };
  const ra = rd('repeat-a.jsonl'), rb = rd('repeat-b.jsonl');
  if (!ra || !rb) console.log('Identical runs: not played this night (no repeat-a/b.jsonl)');
  else { const diff = []; for (const a of ra) { const b = rb.find(x => x.size === a.size && x.seed === a.seed); const sa = JSON.stringify(a), sb = b && JSON.stringify(b);
      if (!b) diff.push(`${a.size}v${a.size}: second run missing`); else if (sa !== sb) { let i = 0; while (sa[i] === sb[i]) i++; diff.push(`${a.size}v${a.size} seed ${a.seed}: differ from character ${i} (${sa.slice(Math.max(0, i - 40), i + 40)} | ${sb.slice(Math.max(0, i - 40), i + 40)})`); } }
    console.log(`Identical runs (seed 1 of each size, twice): ` + (diff.length ? 'DIFFERENT: ' + diff.join('; ') : `${ra.length} pairs, no difference (score ${ra.map(a => a.size + 'v' + a.size + ' ' + a.score.join('-')).join(', ')})`)); }
  const biased = badG.length ? ' (biased)' : '';
  for (const size of [...new Set(A.map(g => g.size))].sort()) {
    const S = A.filter(g => g.size === size), s = f => S.reduce((a, g) => a + f(g), 0), fga = s(g => g.audit.mix.fga), min = s(g => g.audit.mix.minutes);
    const rim = s(g => g.audit.mix.rimK != null ? g.audit.mix.rimK : g.audit.mix.rim);
    const pl = S.flatMap(g => [g.audit.plays.home, g.audit.plays.away]).filter(x => x != null).sort((a, b) => a - b);
    const L = s(g => g.audit.possLen.n), U = s(g => g.audit.possLen.under5), med = S.map(g => g.audit.possLen.median).filter(x => x != null).sort((a, b) => a - b);
    const shares = S.flatMap(g => ['home', 'away'].flatMap(t => { const u = g.audit.usage.filter(x => x.team === t), F = u.reduce((a, x) => a + x.fga, 0), T = u.reduce((a, x) => a + x.tov, 0);
      return u.map(x => ({ at: where(g.size, g.seed) + ' ' + x.id, f: F ? x.fga / F : 0, t: T ? x.tov / T : 0 })); }));
    const top = shares.slice().sort((a, b) => b.f - a.f)[0];
    console.log(`\n### ${size}v${size}${biased}`);
    console.log(`- Plays in use (exp of the entropy of each team's first-choice mix): median ${pl.length ? pl[Math.floor(pl.length / 2)] : '-'}, lowest ${pl[0] ?? '-'}, highest ${pl[pl.length - 1] ?? '-'} (of ${pl.length} team-games)`);
    console.log(`- Shot mix of ${fga} attempts: at the rim (dunks, layups, or within 0.91 m) ${pct(rim, fga)} (NBA 22.6%, 0-3 ft, bbr-nba-2025); dunks ${pct(s(g => g.audit.mix.dunk), fga)} (NBA 6.1%, bbr-nba-2025); threes ${pct(s(g => g.audit.mix.three), fga)}; other twos ${pct(fga - rim - s(g => g.audit.mix.three), fga)}`);
    console.log(`- Pace: ${(fga / 2 / Math.max(1e-9, min)).toFixed(2)} attempts per team per game minute (NBA 1.86: 7318 FGA a team-season / 82 / 48, bbr-nba-2025); ${(s(g => g.audit.mix.poss) / Math.max(1e-9, min)).toFixed(2)} possessions and ${(s(g => g.audit.mix.pts) / Math.max(1e-9, min)).toFixed(2)} points a game minute (both teams)`);
    console.log(`- Possession length (sim seconds): median of games ${med.length ? med[Math.floor(med.length / 2)] : '-'} s, under 5 s ${pct(U, L)}`);
    console.log(`- Usage: largest share of a team's attempts ${top ? (100 * top.f).toFixed(0) + '% (' + top.at + ')' : '-'}; largest share of a team's turnovers ${(() => { const t = shares.slice().sort((a, b) => b.t - a.t)[0]; return t ? (100 * t.t).toFixed(0) + '% (' + t.at + ')' : '-'; })()}; an even split is ${(100 / (size)).toFixed(0)}% a seat${size === 5 ? ' (the placeholders never shoot: 50% for each of the two bots on a team)' : ''}`);
  }
  console.log('No sourced NBA figure in the repo, so not compared: three share, mid-range share, possessions and points a minute, possession length, usage.');
}
console.log('\n## Games');
for (const size of [...new Set(G.map(g => g.size))].sort()) {
  const g = G.filter(x => x.size === size);
  console.log(`${size}v${size}: ${g.length} games, ${g.filter(x => x.over).length} reached the final horn, ${g.filter(x => x.frozen != null).length} frozen, ${g.filter(x => !x.error && !x.over && x.frozen == null).length} did not (2400 s cap), ${g.filter(x => x.error).length} threw`);
}
// M64: THE BOTS' CHOICES (tools/stall-find.js "choices"): every decision a bot logs, per seat; each possession's first choice and its points.
const KINDS = ['offence: attack', 'offence: drive', 'offence: shoot', 'offence: pass', 'offence: hold', 'offence: reset', 'offence: cuts after the pass',
  'offence: no finish, keeps driving', 'offence: cut back', 'shot: dunk', 'shot: layup', 'shot: three', 'shot: two', 'shot: finish dropped before the shot', 'rebound: spins round the box-out', 'off the ball: call for it',
  'after a shot: crash the glass', 'after a shot: get back', 'loose ball: go', 'loose ball: let go', 'defence: reach in', 'defence: run back',
  'defence: protect the rim', 'defence: leave the rim (to the ball)', 'defence: leave the rim (to guarding)', 'defence: help',
  'defence: go up at a finish', 'defence: stay down at a finish'];
const CG = G.filter(g => g.choices && g.frozen == null);   // M78: frozen games left out (listed under Stalls)
if (CG.length) {
  console.log(`\n## Choices: ${CG.length} games` + (G.some(g => g.frozen != null) ? ', frozen games left out' : '') + ` (what the bots chose, from their log lines; kinds the code does not log are listed in docs/launcher.md)`);
  const pct = (n, t) => t ? (100 * n / t).toFixed(0) + '%' : '-';
  const group = (label, keyOf) => {
    const K = {};
    for (const g of CG) {
      for (const st of g.choices.seats) { const k = keyOf(g, st); if (k == null) continue; const e = K[k] = K[k] || { kinds: {}, first: {}, seats: 0 }; e.seats++;
        for (const [c, n] of Object.entries(st.kinds)) e.kinds[c] = (e.kinds[c] || 0) + n; }
      for (const p of g.choices.poss) { const k = keyOf(g, null, p); if (k == null) continue; const e = K[k] = K[k] || { kinds: {}, first: {}, seats: 0 };
        const f = e.first[p.first] = e.first[p.first] || { n: 0, pts: 0 }; f.n++; f.pts += p.pts; }
    }
    console.log(`\n### By ${label}`);
    for (const [k, e] of Object.entries(K).sort()) {
      const mix = side => { const a = Object.entries(e.kinds).filter(([c]) => c.startsWith(side)), t = a.reduce((s, [, n]) => s + n, 0);
        return a.sort((x, y) => y[1] - x[1]).map(([c, n]) => c.slice(side.length + 2) + ' ' + pct(n, t)).join(', ') || '-'; };
      console.log(`- ${k} (${e.seats} seats): offence ${mix('offence')}; shots ${mix('shot')}; defence ${mix('defence')}; loose ball ${mix('loose ball')}; rebound ${mix('rebound')}`);
      const F = Object.entries(e.first).sort((x, y) => y[1].n - x[1].n);
      if (F.length) console.log(`  points per possession by first choice: ` + F.map(([c, f]) => `${c.replace(/^offence: |^shot: /, '')} ${(f.pts / f.n).toFixed(2)} (${f.n})`).join(', '));
    }
  };
  group('size', (g) => g.size + 'v' + g.size);
  group('profile and IQ', (g, st, p) => st ? st.style + ', IQ ' + st.iq : p.by);
  const S = CG.flatMap(g => g.choices.seats.filter(st => st.style !== 'placeholder').map(st => { const v = Object.values(st.kinds), t = v.reduce((a, n) => a + n, 0);
    const top = Object.entries(st.kinds).sort((x, y) => y[1] - x[1])[0];
    return { at: `${g.size}v${g.size} seed ${g.seed} ${st.id} (${st.style}, IQ ${st.iq}, ${st.h} m)`, kinds: v.length, t, top: top ? top[0] + ' ' + pct(top[1], t) : '-' }; })).filter(x => x.t > 0)
    .sort((a, b) => a.kinds - b.kinds || b.t - a.t);
  const row = x => `- ${x.at}: ${x.kinds} kinds of ${KINDS.length}, ${x.t} choices, most used ${x.top}`;
  console.log('\n### Least varied seats'); S.slice(0, 3).forEach(x => console.log(row(x)));
  console.log('\n### Most varied seats'); S.slice(-3).reverse().forEach(x => console.log(row(x)));
  const seen = new Set(CG.flatMap(g => g.choices.seats.flatMap(st => Object.keys(st.kinds))));
  const never = KINDS.filter(k => !seen.has(k));
  console.log(`\n### Never chosen by any bot: ${never.length ? never.join(', ') : 'none'}`);
  const none = CG.reduce((a, g) => a + g.choices.poss.filter(p => p.first === '(none logged)').length, 0), all = CG.reduce((a, g) => a + g.choices.poss.length, 0);
  console.log(`Possessions with no logged first choice (a quick shot, a steal or the clock first): ${none} of ${all}`);
}
const S = G.flatMap(g => (g.stalls || []).map(s => ({ g, s })));
console.log(`\n## Stalls: ${S.length} in ${new Set(S.map(x => x.g.size + '/' + x.g.seed)).size} games, ${S.reduce((a, x) => a + x.s.len, 0).toFixed(0)} s stalled`);
// M78: frozen games (one stall past 120 s of sim time: the game was ended there), first
{ const FZ = G.filter(g => g.frozen != null);
  console.log(`Frozen games (ended after ${FZ.length ? FZ[0].frozenAfter : 120} s in one stall): ${FZ.length}`);
  for (const g of FZ) { const s = (g.stalls || []).find(x => x.frozen) || {}; console.log(`- ${where(g.size, g.seed, g.frozen)}: ${s.kind || '?'} | ${norm(causeOf(s))}`); } }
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
