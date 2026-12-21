// iq-study.js: npm run iq-study -- --games 40
//
// Shows that basketball IQ (src/botiq.js) changes how a bot plays and scores on its own, apart from its ratings.
// Each row is one home bot (a shooting build and an IQ) playing half-court 1v1 games against the same opponent (a
// balanced build, 75 everywhere, IQ 70). Every row plays the same seeds, so rows differ only by the home bot.
// The table gives the home bot's points per possession, margin, shot mix, shooting, the average contest on its shots
// and its turnovers.
//
// Options: --games N (default 40) · --minutes M (default 5) · --seed S (default 1) · --threads T · --out FILE.json
// · --no-stats (every game is saved to stats/ for the dashboard, npm run stats, unless this is given)
'use strict';
const fs = require('fs');
const { runInWorkers } = require('../sim/pool');
const { openRun } = require('./stats/store');

const BUILDS = {
  poor: { label: 'Poor shooter', set: { rateClose: 75, rateMid: 40, rateThree: 30, rateDunk: 75 } },
  good: { label: 'Good shooter', set: { rateClose: 75, rateMid: 85, rateThree: 88, rateDunk: 70 } },
};
const IQS = { 20: 'IQ 20', 50: 'IQ 50', 100: 'IQ 100' };
const OPP = { iq: 70 };

function args(argv) {
  const o = { games: 40, minutes: 5, seed: 1, threads: 0, out: null };
  for (let i = 0; i < argv.length; i += 2) {
    const k = argv[i], v = argv[i + 1];
    if (k === '--games') o.games = +v; else if (k === '--minutes') o.minutes = +v; else if (k === '--seed') o.seed = +v;
    else if (k === '--threads') o.threads = +v; else if (k === '--out') o.out = v; else if (k === '--no-stats') { o.noStats = true; i--; } else throw new Error('Unknown option ' + k);
  }
  return o;
}

(async () => {
  const o = args(process.argv.slice(2));
  const rows = [];
  for (const b of Object.keys(BUILDS)) for (const q of Object.keys(IQS)) rows.push({ build: b, iq: +q });
  const jobs = [];
  for (const [ri, r] of rows.entries()) for (let g = 0; g < o.games; g++)
    jobs.push({ row: ri, seed: o.seed + g, minutes: o.minutes, rules: 'half', log: false, defBuild: 'average',
      settings: { oppBuild: 'balanced', ...BUILDS[r.build].set }, homeBot: { iq: r.iq }, awayBot: OPP });
  const run = openRun({ source: 'iq-study', label: o.games + ' games x ' + rows.length + ' bots', off: o.noStats, config: o });
  jobs.forEach(j => { j.run = run.id; j.source = 'iq-study'; j.record = !o.noStats; j.tags = { row: BUILDS[rows[j.row].build].label + ', ' + IQS[rows[j.row].iq], shooter: rows[j.row].build, homeIq: rows[j.row].iq }; });
  const t0 = Date.now();
  console.error('Playing ' + jobs.length + ' games (' + rows.length + ' bots × ' + o.games + ' seeds, ' + o.minutes + ' min each)...');
  const res = await runInWorkers(jobs, { threads: o.threads || undefined, onResult: (r, i, done, total) => { run.add(r.record); if (done % 20 === 0 || done === total) console.error('  ' + done + '/' + total + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); } });
  const out = rows.map((r, ri) => {
    const s = { pts: 0, opp: 0, poss: 0, fga: 0, fgm: 0, tpa: 0, tpm: 0, rim: 0, chance: 0, contest: 0, tov: 0, wins: 0, games: 0 };
    res.forEach((m, i) => {
      if (jobs[i].row !== ri) return;
      const h = m.box.home, a = m.box.away;
      s.games++; s.pts += h.pts; s.opp += a.pts; s.poss += h.poss; s.fga += h.fga; s.fgm += h.fgm; s.tpa += h.tpa; s.tpm += h.tpm; s.tov += h.tov; s.wins += h.pts > a.pts ? 1 : 0;
      for (const sh of m.shots) if (sh.team === 'home') { s.chance += sh.chance || 0; s.contest += sh.contest || 0; s.rim += sh.d < 3 ? 1 : 0; s.n = (s.n || 0) + 1; }
    });
    const n = s.n || 1;
    return { bot: BUILDS[r.build].label + ', ' + IQS[r.iq], build: r.build, iq: r.iq, ppp: +(s.pts / s.poss).toFixed(3), margin: +((s.pts - s.opp) / s.games).toFixed(1), winPct: +(100 * s.wins / s.games).toFixed(0),
      threeRate: +(100 * s.tpa / Math.max(1, s.fga)).toFixed(0), rimRate: +(100 * s.rim / n).toFixed(0), fgPct: +(100 * s.fgm / Math.max(1, s.fga)).toFixed(1), threePct: +(100 * s.tpm / Math.max(1, s.tpa)).toFixed(1),
      shotChance: +(100 * s.chance / n).toFixed(1), contest: +(s.contest / n).toFixed(2), tovPct: +(100 * s.tov / Math.max(1, s.poss)).toFixed(1) };
  });
  const head = ['Home bot', 'Pts/poss', 'Margin', 'Win%', '3PA share', 'Rim share', 'FG%', '3P%', 'Contest', 'TOV%'];
  const body = out.map(r => [r.bot, r.ppp.toFixed(3), r.margin, r.winPct + '%', r.threeRate + '%', r.rimRate + '%', r.fgPct + '%', r.threePct + '%', r.contest, r.tovPct + '%']);
  const w = head.map((h, i) => Math.max(h.length, ...body.map(b => String(b[i]).length)));
  const line = c => c.map((x, i) => i ? String(x).padStart(w[i]) : String(x).padEnd(w[i])).join('  ');
  console.log('\nOpponent: balanced build (75s), IQ ' + OPP.iq + '. ' + o.games + ' half-court games of ' + o.minutes + ' min per row, same seeds.\n');
  console.log([line(head), w.map(n => '-'.repeat(n)).join('  '), ...body.map(line)].join('\n'));
  console.log('\n' + ((Date.now() - t0) / 1000).toFixed(0) + ' s.');
  run.close(); if (run.file) console.log('Games saved for the stats dashboard (npm run stats): ' + run.file);
  if (o.out) { fs.writeFileSync(o.out, JSON.stringify({ games: o.games, minutes: o.minutes, seed: o.seed, opponent: OPP, rows: out }, null, 2) + '\n'); console.log('Written to ' + o.out); }
})().catch(e => { console.error(e); process.exit(1); });
