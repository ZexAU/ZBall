// P4: how much a full contest should take off a green jump shot, worked out from the measurement, not tuned to a count.
// Daly-Grafstein and Bornn 2019 (arXiv 1905.00822; 50,916 NBA threes, ball tracking): tightly contested threes (nearest
// defender under 4 ft) have 56% larger variance in depth and 38% larger variance side to side than open ones (over 6 ft).
// A variance 56% larger is a spread sqrt(1.56) = 1.25 times as wide; 38% is sqrt(1.38) = 1.17 (CI7 fix 4).
// The paper also says contested shots land shorter but gives no size, so no short lean is added here.
// Method, with the game's own measured make map (src/shotmap.js) and its own reading of it (chanceFromMap, spreadForChance in
// src/shotmodel.js, side spread 0.6 of the depth spread as the game draws it): find the aim spread that gives an open green's
// chance (greenOpen) at a spot, widen it by 1.25 deep and 1.17 across, read the chance again. The difference in log-odds is
// what the paper's tight group costs against its open group, on a green there. Printed for every three-point and mid-range cell.
// The weight: the paper's groups are distances, not contests. In our games (reports/P4.md, seeds 1 to 8, 5v5, contestHand on,
// every jump or set shot's contest and nearest defender as recorded: the weight applies to jump shots only) a shot with the nearest defender under 4 ft (1.22 m) carries a mean
// contest of TIGHT, one over 6 ft (1.83 m) a mean of OPEN. So the measured cost spans TIGHT - OPEN contest units, and the
// weight of a full contest (1.0) is that cost divided by the span: matching the measurement, not a count. Pass the two means
// (--tight 0.436 --open 0.159) to print it; the same span sizes the off-green weight from a 50% base.
//
//   node tools/contest-size.js [--tight 0.436 --open 0.159]
'use strict';
const path = require('path');
const { createContext } = require(path.join(__dirname, '..', 'sim', 'context'));
const JS = `(() => {
  const grid = SHOT_MAP.grid, mu = P.shotAimDepth, C = Object.assign({}, SHOT_MODEL_DEFAULTS, P), base = C.greenOpen, KD = Math.sqrt(1.56), KS = Math.sqrt(1.38);
  const lg = p => Math.log(p / (1 - p)), out = [];
  for (const m of SHOT_MAP.maps) {
    if (m.d < 4.5) continue;
    const s = spreadForChance(m, grid, base, mu); if (s == null) { out.push({ d: m.d, ang: m.ang, h: m.h, none: true }); continue; }
    const pc = chanceFromMap(m, grid, s * KD, s * 0.6 * KS, mu);
    out.push({ d: m.d, ang: m.ang, h: m.h, s, pc, w: lg(pc) - lg(base) });
  }
  return JSON.stringify({ base, out, now: C.contestGreenLogit });
})()`;
(async () => {
  const g = await createContext({ seed: 1, log: false }), r = JSON.parse(g.run(JS)), pc = x => (x * 100).toFixed(1) + '%';
  console.log('Open green ' + pc(r.base) + '; today a full contest takes ' + r.now + ' log-odds off a green (99 shooter).\n');
  console.log('| distance | angle | release height | open aim spread deep / across (cm) | full contest: chance | log-odds |');
  console.log('|---|---|---|---|---|---|');
  const ws = [];
  for (const o of r.out) {
    if (o.none) { console.log('| ' + o.d + ' m | ' + o.ang + '° | ' + o.h + ' m | (no aim reaches ' + pc(r.base) + ') | | |'); continue; }
    ws.push(o); console.log('| ' + o.d + ' m | ' + o.ang + '° | ' + o.h + ' m | ' + (o.s * 100).toFixed(1) + ' / ' + (o.s * 60).toFixed(1) + ' | ' + pc(o.pc) + ' | ' + o.w.toFixed(2) + ' |');
  }
  const three = ws.filter(o => o.d >= 6.75 && o.d <= 7.5), mean = a => a.reduce((x, o) => x + o.w, 0) / a.length;
  const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : null; }, tight = arg('--tight') ?? 0.436, open = arg('--open') ?? 0.159, span = tight - open;
  console.log('\nThe paper\'s tight group (under 4 ft) carries contest ' + tight + ' in our games, its open group (over 6 ft) ' + open + ': a span of ' + span.toFixed(3) + '.');
  console.log('Weight of a full contest on a green, threes: ' + (mean(three) / span).toFixed(2) + ' log-odds (the measured cost ' + mean(three).toFixed(2) + ' over the span).');
  console.log('\nMean log-odds, threes (6.75 and 7.5 m): ' + mean(three).toFixed(2) + ' (range ' + Math.min(...three.map(o => o.w)).toFixed(2) + ' to ' + Math.max(...three.map(o => o.w)).toFixed(2) + '); all cells 4.5 m and out: ' + mean(ws).toFixed(2));
})();
