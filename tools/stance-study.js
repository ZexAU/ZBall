// stance-study.js: npm run stance-study -- --games 24
//
// Checks that the L2 defensive stance (src/defender.js, defStanceStick) does not shut the offence out. Each row is the
// same home bot attacking in half-court 1v1 games against an away bot that defends three ways: as bots do (no L2: it
// slides near its guard spot and opens its hips to run when beaten), holding L2 all game (always in the stance frame:
// square, sliding, never running), and the same with perimeter defence 99. Every row plays the same seeds, so rows
// differ only by how the away bot defends. A person would let go of L2 to run when beaten, so "L2 all game" is the
// stance at its most stubborn, not at its best.
//
// Options: --games N (default 24) · --minutes M (default 5) · --seed S (default 1) · --threads T · --out FILE.json
// · --no-stats (every game is saved to stats/ for the dashboard, npm run stats, unless this is given)
'use strict';
const fs = require('fs');
const { runInWorkers } = require('../sim/pool');
const { openRun } = require('./stats/store');

const ATTACKERS = {
  balanced: { label: 'Balanced bot', bot: { style: 'balanced' } },
  slasher: { label: 'Slasher bot (drives)', bot: { style: 'slasher' } },
  runner: { label: 'Slasher, never protects', bot: { style: 'slasher', k: { protectDist: 0 } } },   // it keeps its speed up close instead of shielding the dribble at a walk
};
const DEFENCES = [
  { label: 'no L2 (bot default)', bot: {}, set: {} },
  { label: 'built-in guarding (no pad)', bot: { defends: false }, set: {} },
  { label: 'L2, stance frame off', bot: { l2Stance: true }, set: { defStance: 0 } },
  { label: 'L2 stance all game', bot: { l2Stance: true }, set: {} },
  { label: 'no L2, perimeter 99', bot: {}, set: { defPerim: 99, ratePerim: 99 } },
  { label: 'L2 stance, perimeter 99', bot: { l2Stance: true }, set: { defPerim: 99, ratePerim: 99 } },
];

function args(argv) {
  const o = { games: 24, minutes: 5, seed: 1, threads: 0, out: null };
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
  for (const a of Object.keys(ATTACKERS).filter(k => !process.env.ONLY || process.env.ONLY.split(',').includes(k))) for (const d of DEFENCES.filter(d => !process.env.DEF || d.label.includes(process.env.DEF))) rows.push({ a, d });
  const jobs = [];
  for (const [ri, r] of rows.entries()) for (let g = 0; g < o.games; g++)
    jobs.push({ row: ri, seed: o.seed + g, minutes: o.minutes, rules: 'half', log: false, defBuild: 'average', settings: { ...r.d.set }, homeBot: { ...ATTACKERS[r.a].bot }, awayBot: { ...r.d.bot } });
  const run = openRun({ source: 'stance-study', label: o.games + ' games x ' + rows.length + ' rows', off: o.noStats, config: o });
  jobs.forEach(j => { j.run = run.id; j.source = 'stance-study'; j.record = !o.noStats; j.tags = { row: ATTACKERS[rows[j.row].a].label + ' vs ' + rows[j.row].d.label, attacker: rows[j.row].a, defence: rows[j.row].d.label }; });
  const t0 = Date.now();
  console.error('Playing ' + jobs.length + ' games (' + rows.length + ' rows × ' + o.games + ' seeds, ' + o.minutes + ' min each)...');
  const res = await runInWorkers(jobs, { threads: o.threads || undefined, onResult: (r, i, done, total) => { run.add(r.record); if (done % 20 === 0 || done === total) console.error('  ' + done + '/' + total + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); } });
  const out = rows.map((r, ri) => {
    const s = { pts: 0, poss: 0, fga: 0, fgm: 0, tpa: 0, tov: 0, rim: 0, rimMade: 0, contest: 0, n: 0, blk: 0 };
    res.forEach((m, i) => {
      if (jobs[i].row !== ri) return;
      const h = m.box.home;
      s.pts += h.pts; s.poss += h.poss; s.fga += h.fga; s.fgm += h.fgm; s.tpa += h.tpa; s.tov += h.tov;
      for (const sh of m.shots) if (sh.team === 'home') { s.n++; s.contest += sh.contest || 0; s.blk += sh.blocked ? 1 : 0; if (sh.d < 3) { s.rim++; s.rimMade += sh.made ? 1 : 0; } }
    });
    const n = s.n || 1;
    return { attacker: ATTACKERS[r.a].label, defence: r.d.label, ppp: +(s.pts / Math.max(1, s.poss)).toFixed(3), fgPct: +(100 * s.fgm / Math.max(1, s.fga)).toFixed(1), rimShare: +(100 * s.rim / n).toFixed(0),
      rimPct: +(100 * s.rimMade / Math.max(1, s.rim)).toFixed(1), threeShare: +(100 * s.tpa / Math.max(1, s.fga)).toFixed(0), contest: +(s.contest / n).toFixed(2), blocked: +(100 * s.blk / n).toFixed(1), tovPct: +(100 * s.tov / Math.max(1, s.poss)).toFixed(1), poss: s.poss };
  });
  const head = ['Attacker', 'Away bot defends', 'Pts/poss', 'FG%', 'Rim share', 'Rim FG%', '3PA share', 'Contest', 'Blocked', 'TOV%', 'Poss'];
  const body = out.map(r => [r.attacker, r.defence, r.ppp.toFixed(3), r.fgPct + '%', r.rimShare + '%', r.rimPct + '%', r.threeShare + '%', r.contest, r.blocked + '%', r.tovPct + '%', r.poss]);
  const w = head.map((h, i) => Math.max(h.length, ...body.map(b => String(b[i]).length)));
  const line = c => c.map((x, i) => i > 1 ? String(x).padStart(w[i]) : String(x).padEnd(w[i])).join('  ');
  console.log('\n' + o.games + ' half-court 1v1 games of ' + o.minutes + ' min per row, same seeds. The home bot\'s offence against each way of defending.\n');
  console.log([line(head), w.map(n => '-'.repeat(n)).join('  '), ...body.map(line)].join('\n'));
  run.close(); if (run.file) console.log('Games saved for the stats dashboard (npm run stats): ' + run.file);
  if (o.out) fs.writeFileSync(o.out, JSON.stringify({ options: o, rows: out }, null, 1));
})();
