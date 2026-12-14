// test.js: checks the headless sim keeps its promises. Run with npm run sim:test.
//   1. The same seed gives the same match, bit for bit: every shot and the whole session log,
//      even when other matches ran first in the same process.
//   2. A different seed gives a different match.
//   3. A match played in a worker thread is the same as one played on the main thread.
//   4. A game with the rules on (src/rules.js) is repeatable too and reaches the final horn.
'use strict';
const { runMatch } = require('./match');
const { runInWorkers } = require('./pool');

const same = (a, b) => JSON.stringify(a.shots) === JSON.stringify(b.shots) && a.log === b.log;
(async () => {
  let ok = true;
  const check = (what, pass) => { console.log((pass ? 'ok   ' : 'FAIL ') + what); ok = ok && pass; };
  const a = await runMatch({ seed: 7, minutes: 1, keepLog: true });
  await runMatch({ seed: 8, minutes: 0.5 });
  const b = await runMatch({ seed: 7, minutes: 1, keepLog: true });
  check('same seed, same match (' + a.shots.length + ' shots, ' + a.log.split('\n').length + ' log lines)', same(a, b));
  const c = await runMatch({ seed: 9, minutes: 1, keepLog: true });
  check('different seed, different match', !same(a, c));
  const [w] = await runInWorkers([{ seed: 7, minutes: 1, keepLog: true }], { threads: 1 });
  check('worker thread gives the same match as the main thread', same(a, w));
  // 4. A game with the rules on is just as repeatable, and plays to the final horn.
  const g1 = await runMatch({ seed: 7, minutes: 1, rules: 'half', keepLog: true }), g2 = await runMatch({ seed: 7, minutes: 1, rules: 'half', keepLog: true });
  check('rules game: same seed, same game (' + g1.box.home.pts + ' points in ' + g1.box.home.poss + ' possessions)', same(g1, g2) && JSON.stringify(g1.box) === JSON.stringify(g2.box));
  check('rules game reaches the final horn', /RULES  Final: /.test(g1.log));
  if (!ok) process.exitCode = 1;
})();
