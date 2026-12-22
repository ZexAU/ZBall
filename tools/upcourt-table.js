// upcourt-table.js: reads what tools/upcourt-trace.js wrote and says where the time goes until the ball is over half way (round 3, job 4).
//   node tools/upcourt-table.js DIR [DIR ...]     one column a folder (the same seeds in each); prints markdown
'use strict';
const fs = require('fs'), path = require('path');
const DIRS = process.argv.slice(2), STEP = 1 / 30, SLOW = 8;
const I = { t: 0, game: 1, run: 2, st: 3, ib: 4, id: 5, bx: 6, bz: 7, px: 8, pz: 9, vx: 10, vz: 11, mode: 12, k: 13, kx: 14, kz: 15, sprint: 16, prot: 17, wait: 18, way: 19, go: 20, noroom: 21, plant: 22, move: 23, near: 24, cap: 25, pend: 26, fat: 27, shot: 28, dead: 29, hit: 30, plan: 31, ground: 32, dir: 33 };
// what is going on in one look, in the order it is asked
const KINDS = [
  ['fetch', 'Fetching the ball before a throw-in'], ['hold', 'Thrower holds it (walks out, looks for a man)'], ['flight', 'The throw-in in the air'],
  ['loose', 'Ball loose (rebound, poke, fumble)'], ['passing', 'A pass: wind-up and flight'], ['see', 'Has just caught it, not decided yet'], ['stand', 'Holds it, decided, no dribble (no room, dead ball, choosing)'],
  ['shield', 'Dribbles shielding it: a man within 1.25 m (Bot.act)'], ['between', 'Dribbles shielding it: his look at the next bounce (Bot.away)'], ['slower', 'Dribbles slower or on the spot: his look at the next bounce'],
  ['plant', 'Braking steps and plant foot of a cut'], ['speedup', 'Dribbles at a run, still under 80% of his top speed'], ['run', 'Dribbles at a run, 80% or more of it'], ['jog', 'Dribbles, stick for a jog or less'] ];
function kinds(S) {   // a free ball is a pass if the last thing before it was a pass's wind-up
  let last = '';
  return S.map(s => {
    const st = s[I.st];
    if (s[I.ib] === 'fetch') return 'fetch'; if (s[I.ib] === 'hold') return 'hold'; if (s[I.ib] === 'pass') return 'flight';
    if (st === 'free' || st === 'mate' || !s[I.id]) return last === 'passing' ? 'passing' : 'loose';
    let k;
    if (/chest|lob|bounce/.test(s[I.pend])) k = 'passing';
    else if (s[I.wait]) k = 'see';
    else if (st === 'held') k = 'stand';
    else if (s[I.mode] === 'protect') k = s[I.way] ? 'between' : 'shield';
    else if (s[I.plant]) k = 'plant';
    else if (s[I.way] === 'slower') k = 'slower';
    else if (s[I.mode] === 'sprint') k = Math.hypot(s[I.vx], s[I.vz]) >= 0.8 * s[I.cap] ? 'run' : 'speedup';
    else k = 'jog';
    last = k; return k;
  });
}
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; }, f = (v, d = 1) => isFinite(v) ? v.toFixed(d) : '-';
const se = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1) / a.length); };
function read(dir) {
  const R = { dir, games: 0, trips: [], front: 0, lost: 0, seeds: [], pts: [], perGame: [] };
  for (const n of fs.readdirSync(dir).filter(n => /^seed\d+\.json$/.test(n)).sort()) {
    const g = JSON.parse(fs.readFileSync(path.join(dir, n))); if (!g.over) { console.error('NOT OVER ' + n); continue; } R.games++; R.seeds.push(g.seed); const mine = [];
    R.pts.push(g.box.home.pts + g.box.away.pts); R.poss = (R.poss || 0) + g.box.home.poss + g.box.away.poss - g.box.home.skipped - g.box.away.skipped;
    for (const t of g.TRIPS) { if (t.front) { R.front++; continue; } t.seed = g.seed; t.clock = t.game0 - t.game1; t.sim = t.t1 - t.t0; t.nba = 24 - t.shot1; t.K = kinds(t.S);
      t.by = {}; t.go = {}; t.K.forEach((k, i) => { t.by[k] = (t.by[k] || 0) + STEP; const a = t.S[i], b = t.S[i + 1]; if (b) t.go[k] = (t.go[k] || 0) + b[I.bx] - a[I.bx]; });
      if (t.how === 'over') { R.trips.push(t); mine.push(t.clock); } else if (t.how === 'lost') R.lost++; }
    R.perGame.push(mean(mine));
  }
  R.slow = R.trips.filter(t => t.clock > SLOW); R.quick = R.trips.filter(t => t.clock <= SLOW); return R;
}
const RS = DIRS.map(read), row = (n, ...c) => console.log('| ' + [n, ...c].join(' | ') + ' |'), head = (n, c) => { console.log(); row(n, ...c); row('---', ...c.map(() => '---:')); };
const sumBy = (T, k, w = 'by') => T.reduce((a, t) => a + (t[w][k] || 0), 0);
module.exports = { read, I, kinds, KINDS };
if (require.main === module) {
  head('', RS.map(r => path.basename(r.dir)));
  row('Games (seeds)', ...RS.map(r => r.games + ' (' + r.seeds[0] + ' to ' + r.seeds[r.seeds.length - 1] + ')'));
  row('Trips that began in the own half and got over', ...RS.map(r => r.trips.length)); row('Lost before half way', ...RS.map(r => r.lost)); row('Began in the front half (left out)', ...RS.map(r => r.front));
  row('Game clock to half way: mean s (spread between games, standard error)', ...RS.map(r => f(mean(r.trips.map(t => t.clock)), 2) + ' (± ' + f(se(r.perGame), 2) + ')'));
  row('median s', ...RS.map(r => f(med(r.trips.map(t => t.clock)))));
  row('Over 8 s of game clock', ...RS.map(r => r.slow.length + ' (' + f(100 * r.slow.length / r.trips.length, 0) + '%)'));
  row('Over 8 s by the shot clock (the NBA count: from the first touch inside)', ...RS.map(r => { const n = r.trips.filter(t => t.nba > 8).length; return n + ' (' + f(100 * n / r.trips.length, 0) + '%)'; }));
  row('Points a game, both teams', ...RS.map(r => f(mean(r.pts))));
  row('Points per 100 trips', ...RS.map(r => f(100 * r.pts.reduce((a, b) => a + b, 0) / r.poss, 0)));
  for (const r of RS) {
    head(path.basename(r.dir) + ': seconds a trip, sim time', ['all', 'over 8 s', '8 s or less', 'difference', 'share of it', 'm/s up the floor']);
    const all = mean(r.slow.map(t => t.sim)) - mean(r.quick.map(t => t.sim));
    for (const [k, n] of KINDS) { const a = sumBy(r.trips, k) / r.trips.length, s = sumBy(r.slow, k) / r.slow.length, q = sumBy(r.quick, k) / r.quick.length; row(n, f(a, 2), f(s, 2), f(q, 2), f(s - q, 2), f(100 * (s - q) / all, 0) + '%', f(sumBy(r.trips, k, 'go') / sumBy(r.trips, k), 1)); }
    row('**Total**', f(mean(r.trips.map(t => t.sim)), 2), f(mean(r.slow.map(t => t.sim)), 2), f(mean(r.quick.map(t => t.sim)), 2), f(all, 2), '', '');
  }
}
// the first folder against each of the others, seed by seed: the change in the mean time to half way, and its standard error
if (require.main === module && RS.length > 1) {
  head('Against ' + path.basename(RS[0].dir) + ', seed by seed', ['mean s', 'change, s (± standard error)', 'quicker in', 'over 8 s', 'over 8 s, NBA count', 'lost before half way', 'shielding, s a trip', 'passes ahead or back, s a trip', 'under 80% of top speed, s a trip']);
  for (const r of RS) { const D = r.perGame.map((x, i) => x - RS[0].perGame[i]); if (r.seeds.join() !== RS[0].seeds.join()) { console.error('seeds differ: ' + r.dir); continue; } const n = r.trips.length;
    row(path.basename(r.dir), f(mean(r.trips.map(t => t.clock)), 2), r === RS[0] ? '-' : f(mean(D), 2) + ' (± ' + f(se(D), 2) + ')', r === RS[0] ? '-' : D.filter(d => d < 0).length + ' of ' + D.length, f(100 * r.slow.length / n, 0) + '%', f(100 * r.trips.filter(t => t.nba > 8).length / n, 0) + '%', f(100 * r.lost / (n + r.lost), 0) + '%', f((sumBy(r.trips, 'shield') + sumBy(r.trips, 'between')) / n, 2), f(sumBy(r.trips, 'passing') / n, 2), f(sumBy(r.trips, 'speedup') / n, 2)); }
}
