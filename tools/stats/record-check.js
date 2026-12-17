// record-check.js: the saved shot record agrees with the rules box score (M42). Part of `npm run check`.
//
//   node tools/stats/record-check.js [--games N] [--seed S] [--minutes M] [--file STATS.jsonl] [--drop COL]
//
// Plays a small seeded batch headless (1v1 half court, 2v2 full court: fouled misses, shots dropped at a restart and no-basket makes
// all happen in it), or reads saved games with --file, and for every game and team counts from the saved record exactly as a reader
// should: a field-goal row is an attempt when its `fga` column is true, and a make when it is made and not `noBasket`; a three when
// `three` is true. Those four counts must equal the box's fga, fgm, tpa, tpm, and each player's box (src/stats.js statsPlayerBox) the
// same counts over that player's rows. Any difference fails the check (exit 1), listed.
// --drop COL blanks a column before counting (a scratch copy of the record without the flag), to show the check catches it.
'use strict';
const fs = require('fs');
const { runMatch } = require('../../sim/match');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const GAMES = +arg('--games', 2), SEED = +arg('--seed', 1), MIN = +arg('--minutes', 4), FILE = arg('--file', null), DROP = arg('--drop', null);

function count(rec) {
  const C = rec.shotCols, rows = rec.shots.map(a => Object.fromEntries(C.map((c, i) => [c, a[i]])));
  if (DROP) for (const r of rows) delete r[DROP];
  const tally = rs => { const o = { fga: 0, fgm: 0, tpa: 0, tpm: 0 };
    for (const r of rs) { if (r.kind === 'ft' || r.zone === 'ft' || !r.fga) continue; o.fga++; if (r.three) o.tpa++; if (r.made && !r.noBasket) { o.fgm++; if (r.three) o.tpm++; } }
    return o; };
  const bad = [];
  if (!C.includes('fga')) bad.push('the record has no fga column (saved before M42)');
  for (const side of ['home', 'away']) {
    const t = rec.teams[side]; if (!t || !t.box) continue;
    const got = tally(rows.filter(r => r.team === side));
    for (const k of ['fga', 'fgm', 'tpa', 'tpm']) if (got[k] !== t.box[k]) bad.push(side + ' ' + k + ': record ' + got[k] + ', box ' + t.box[k]);
    for (const p of t.players || []) { if (!p.box) continue; const g = tally(rows.filter(r => r.player === p.id));
      for (const k of ['fga', 'fgm', 'tpa', 'tpm']) if (g[k] !== p.box[k]) bad.push(side + ' ' + p.id + ' ' + k + ': record ' + g[k] + ', player box ' + p.box[k]); }
  }
  return { bad, rows: rows.length, fga: ['home', 'away'].reduce((s, k) => s + ((rec.teams[k] && rec.teams[k].box && rec.teams[k].box.fga) || 0), 0),
    fouled: rows.filter(r => r.fouled).length, dropped: rows.filter(r => /^dropped/.test(r.how || '')).length, noBasket: rows.filter(r => r.noBasket).length };
}

(async () => {
  const recs = [];
  if (FILE) { for (const l of fs.readFileSync(FILE, 'utf8').split('\n')) { if (!l.trim()) continue; const o = JSON.parse(l); if (o.type === 'game' || o.shotCols) recs.push({ name: (o.seed != null ? 'seed ' + o.seed : o.id), rec: o }); } }
  else {
    const kinds = [{ rules: 'half', teammate: false, label: '1v1 half' }, { rules: 'full', teammate: true, label: '2v2 full' }];
    for (const k of kinds) for (let i = 0; i < GAMES; i++) {
      const r = await runMatch({ seed: SEED + i, minutes: MIN, rules: k.rules, teammate: k.teammate, log: false });
      recs.push({ name: k.label + ' seed ' + (SEED + i), rec: r.record });
    }
  }
  let fails = 0; const tot = { rows: 0, fga: 0, fouled: 0, dropped: 0, noBasket: 0 };
  for (const { name, rec } of recs) {
    const c = count(rec); for (const k in tot) tot[k] += c[k];
    if (c.bad.length) { fails++; console.log('FAIL ' + name + ': ' + c.bad.join('; ')); }
  }
  console.log((fails ? 'record check FAILED: ' + fails + ' of ' + recs.length + ' games' : 'record check passed: ' + recs.length + ' games')
    + ' (' + tot.rows + ' shot rows, box FGA ' + tot.fga + '; fouled misses ' + tot.fouled + ', dropped at a restart ' + tot.dropped + ', no-basket ' + tot.noBasket + ')' + (DROP ? ', column ' + DROP + ' dropped' : ''));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
