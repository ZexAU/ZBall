// p5count.js <dir>: the shot counts P5 should move, from G1's 5v5 data (real-game/data/base-seed*.json) and G2's 2v2 (small-games/results/2v2-half-s*.json)
const fs = require('fs'), path = require('path'), dir = process.argv[2];
const load = (d, re) => fs.existsSync(d) ? fs.readdirSync(d).filter(f => re.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(d, f)))) : [];
const sets = { '5v5': load(path.join(dir, 'real-game/data'), /^base-seed\d\.json$/).flatMap(g => g.shots), '2v2 half': load(path.join(dir, 'small-games/results'), /^2v2-half-s\d\.json$/).flatMap(g => g.shots) };
const pc = (a) => a.length ? (100 * a.filter(s => s.made).length / a.length).toFixed(0) + '% of ' + a.length : '-';
for (const [k, S0] of Object.entries(sets)) {
  const S = S0.filter(s => !s.ft);
  const J = S.filter(s => s.kind === 'jumper' || s.kind === 'set');
  const rows = [
    ['all field goals', S], ['jump and set shots', J], ['threes', S.filter(s => s.three)], ['layups', S.filter(s => s.kind === 'layup')], ['dunks', S.filter(s => s.kind === 'dunk')],
    ['jumpers, green', J.filter(s => s.meter === 'green')], ['jumpers, early', J.filter(s => s.meter === 'early')], ['jumpers, late', J.filter(s => s.meter === 'late')],
    ['jumpers, contest 0 to 0.1', J.filter(s => (s.contest || 0) < 0.1)], ['jumpers, contest 0.1 to 0.4', J.filter(s => s.contest >= 0.1 && s.contest < 0.4)], ['jumpers, contest 0.4 to 0.7', J.filter(s => s.contest >= 0.4 && s.contest < 0.7)], ['jumpers, contest 0.7+', J.filter(s => s.contest >= 0.7)],
    ['threes, contest under 0.4', S.filter(s => s.three && (s.contest || 0) < 0.4)], ['threes, contest 0.4+', S.filter(s => s.three && s.contest >= 0.4)],
    ['layups, contest under 0.4', S.filter(s => s.kind === 'layup' && (s.contest || 0) < 0.4)], ['layups, contest 0.4+', S.filter(s => s.kind === 'layup' && s.contest >= 0.4)],
  ];
  const blocked = S.filter(s => s.blocked || s.how === 'blocked').length;
  console.log('\n| ' + k + ' | made |\n|---|---:|');
  for (const [n, a] of rows) console.log('| ' + n + ' | ' + pc(a) + ' |');
  console.log('| blocked (all field goals) | ' + blocked + ' of ' + S.length + ' |');
  const fts = S0.filter(s => s.ft); if (fts.length) console.log('| free throws | ' + pc(fts) + ' |');
}
