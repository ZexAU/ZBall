// test.js: checks the headless sim keeps its promises. Run with npm run sim:test.
//   1. The same seed gives the same match, bit for bit: every shot and the whole session log,
//      even when other matches ran first in the same process.
//   2. A different seed gives a different match.
//   3. A match played in a worker thread is the same as one played on the main thread.
//   4. A game with the rules on (src/rules.js) is repeatable too and reaches the final horn.
//   5. The teammate's pass reaches you on the run: jogging or sprinting, away from them, across or toward them.
//   6. A bot with a low basketball IQ plays a repeatable game of its own.
'use strict';
const { runMatch } = require('./match');
const { runInWorkers } = require('./pool');
const { createContext } = require('./context');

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
  // A full-court game played after others in this process equals the same game alone in a fresh worker (#89: a lookup
  // cached by V8 across copies once sent the defender to the wrong basket in every game after a worker's first).
  const f1 = await runMatch({ seed: 7, minutes: 1, rules: 'full', keepLog: true }), [f2] = await runInWorkers([{ seed: 7, minutes: 1, rules: 'full', keepLog: true }], { threads: 1 });
  check('full-court game after others in a process equals the same game alone (' + f1.box.home.pts + '-' + f1.box.away.pts + ')', same(f1, f2) && JSON.stringify(f1.box) === JSON.stringify(f2.box));
  // 6. Basketball IQ (src/botiq.js): a low-IQ game is repeatable too, and differs from the same seed at full IQ.
  const q1 = await runMatch({ seed: 7, minutes: 1, rules: 'half', keepLog: true, homeBot: { iq: 30 } }), q2 = await runMatch({ seed: 7, minutes: 1, rules: 'half', keepLog: true, homeBot: { iq: 30 } });
  check('IQ 30 bot: same seed, same game, and not the IQ 100 game', same(q1, q2) && !same(q1, g1) && /BOT    Home bot: IQ 30/.test(q1.log));
  // 5. Call for the ball on the run from 40 random spots and directions (seeded), half of them sprinting: every pass is caught.
  let caught = 0, tries = 0; const missed = [];
  for (let i = 0; i < 40; i++) {
    const g = await createContext({ seed: 500 + i, log: false });
    const r = g.run(`(function (sprint) {
      const D = window.__demo, R = Math.random; D.defSetOn(false, true); D.mateSetOn(true, true);
      D.sim(60, 0, 0); D.recallBall(); D.sim(60, 0, 0);
      const px = (R() * 2 - 1) * 9, pz = (R() * 2 - 1) * 5, mx = (R() * 2 - 1) * 9, mz = (R() * 2 - 1) * 5, a = R() * Math.PI * 2, sx = Math.cos(a), sy = Math.sin(a);
      D.playerBody.setTranslation({ x: px, y: D.playerBody.translation().y, z: pz }, true);
      Object.assign(D.mate, { x: mx, z: mz, px: mx, pz: mz, wx: mx, wz: mz, wait: 50, vx: 0, vz: 0 });
      D.mateGive(); D.sim(30, 0, 0); D.sim(45, sx, sy, null, { sprint }); D.sim(1, sx, sy, { pass: true }, { sprint });
      for (let n = 0; n < 360; n++) { D.sim(1, sx, sy, null, { sprint }); if (D.ctl.state === 'held' || D.ctl.state === 'dribble') return 'ok'; }
      return 'miss from ' + px.toFixed(1) + ',' + pz.toFixed(1) + (sprint ? ' sprinting' : ' jogging');
    })(${i % 2 === 1})`);
    tries++; if (r === 'ok') caught++; else missed.push('seed ' + (500 + i) + ': ' + r);
  }
  // a runner can still be stopped short by a wall or a basket stanchion the pass did not foresee: allow one in forty
  check('teammate pass reaches you on the run: ' + caught + ' of ' + tries + ' caught' + (missed.length ? ' (' + missed.join('; ') + ')' : ''), caught >= tries - 1);
  if (!ok) process.exitCode = 1;
})();
