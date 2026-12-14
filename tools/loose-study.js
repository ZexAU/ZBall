// loose-study.js: npm run loose-study -- --games 40
//
// Loose-ball look-ahead (src/intercept.js): plays the same seeds with it off (bots chase every loose ball) and on, and
// compares loose-ball results, sprint time and scoring. Rows: full-court 1v1 and half-court 1v1, each with both bots at
// IQ 100 and at IQ 30. Per row, for the home bot (and the away bot's points per possession): points per possession,
// offensive and defensive rebounds, turnovers out of bounds, chases taken and skipped, seconds of sprint per game.
// Options: --games N (default 40) · --minutes M (default 4) · --seed S · --threads T · --out FILE.json
'use strict';
const fs = require('fs');
const { runInWorkers } = require('../sim/pool');

function args(argv) {
  const o = { games: 40, minutes: 4, seed: 1, threads: 0, out: null };
  for (let i = 0; i < argv.length; i += 2) {
    const k = argv[i], v = argv[i + 1];
    if (k === '--games') o.games = +v; else if (k === '--minutes') o.minutes = +v; else if (k === '--seed') o.seed = +v;
    else if (k === '--threads') o.threads = +v; else if (k === '--out') o.out = v; else throw new Error('Unknown option ' + k);
  }
  return o;
}
(async () => {
  const o = args(process.argv.slice(2));
  const rows = [];
  for (const mode of ['full', 'half']) for (const iq of [100, 30]) for (const on of [0, 1]) rows.push({ mode, iq, on });
  const jobs = [];
  for (const [ri, r] of rows.entries()) for (let g = 0; g < o.games; g++)
    jobs.push({ row: ri, seed: o.seed + g, minutes: o.minutes, rules: r.mode, log: false, record: false, settings: { interceptOn: r.on }, homeBot: { iq: r.iq }, awayBot: { iq: r.iq } });
  console.error('Playing ' + jobs.length + ' games...');
  const t0 = Date.now();
  const res = await runInWorkers(jobs, { threads: o.threads || undefined, onResult: (r, i, done, total) => { if (done % 40 === 0 || done === total) console.error('  ' + done + '/' + total + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); } });
  const out = rows.map((r, ri) => {
    const s = { games: 0, hPts: 0, hPoss: 0, aPts: 0, aPoss: 0, oreb: 0, dreb: 0, aoreb: 0, adreb: 0, tovOut: 0, atovOut: 0, go: 0, skip: 0, sprintT: 0, asprintT: 0 };
    res.forEach((m, i) => {
      if (jobs[i].row !== ri) return;
      const h = m.box.home, a = m.box.away;
      s.games++; s.hPts += h.pts; s.hPoss += h.poss; s.aPts += a.pts; s.aPoss += a.poss - a.skipped; s.oreb += h.oreb; s.dreb += h.dreb; s.aoreb += a.oreb; s.adreb += a.dreb; s.tovOut += h.tovOut; s.atovOut += a.tovOut;
      for (const [k, side] of [['', 'home'], ['a', 'away']]) { const l = m.loose[side]; if (!l) continue; s[k + 'sprintT'] += l.sprintT; if (!k) { s.go += l.go; s.skip += l.skip; } }
    });
    return { ...r, ...s };
  });
  const f = (n, d = 2) => n.toFixed(d);
  console.log('mode  IQ  look  | PPP home/away | oreb/g home(away) dreb/g | out-of-bounds TO/g | chases go/skip /g | sprint s/g home(away)');
  for (const r of rows.map((r, i) => out[i])) {
    const g = r.games;
    console.log([r.mode.padEnd(5), String(r.iq).padEnd(3), (r.on ? 'on' : 'off').padEnd(4), '|', f(r.hPts / r.hPoss, 3) + '/' + f(r.aPts / r.aPoss, 3), '|', f(r.oreb / g) + '(' + f(r.aoreb / g) + ') ' + f(r.dreb / g), '|', f(r.tovOut / g) + '(' + f(r.atovOut / g) + ')', '|', f(r.go / g, 1) + '/' + f(r.skip / g, 1), '|', f(r.sprintT / g, 1) + '(' + f(r.asprintT / g, 1) + ')'].join(' '));
  }
  if (o.out) fs.writeFileSync(o.out, JSON.stringify(out, null, 1));
})();
