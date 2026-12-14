// test.js: checks the headless sim keeps its promises. Run with npm run sim:test.
//   1. The same seed gives the same match, bit for bit: every shot and the whole session log,
//      even when other matches ran first in the same process.
//   2. A different seed gives a different match.
//   3. A match played in a worker thread is the same as one played on the main thread.
//   4. A game with the rules on (src/rules.js) is repeatable too and reaches the final horn.
//   5. The teammate's pass reaches you on the run: jogging or sprinting, away from them, across or toward them.
//   6. A bot with a low basketball IQ plays a repeatable game of its own.
//   7. The L2 defensive stance: a sideways stick slides round the ball handler at the same distance, square to them
//      and no faster than a slide; without L2, with R2 or with the slider at 0 the same stick runs off in a line.
//      Far from the handler, or once they are by you, L2 runs at full speed.
//   8. 2v2: a person on help defence runs at the defender's speed, upright; L2 is the stance.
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
  // 7. The L2 defensive stance frame (src/defender.js defStanceStick): a pad drives the defender around a still handler.
  {
    const g = await createContext({ seed: 3, log: false });
    const r = JSON.parse(g.run(`(function () {
      const D = window.__demo, out = {};
      D.defSetOn(true, true); D.recallBall(); D.sim(240, 0, 0);
      const run = (protect, dir, n, sprint) => {
        const t0 = defBody.translation(), p0 = playerBody.translation(), rx = t0.x - p0.x, rz = t0.z - p0.z;
        const s = dir === 'side' ? botStick(rz, -rx) : dir === 'in' ? botStick(-rx, -rz) : botStick(rx, rz), tr = [];
        def.input = { x: s.x, y: s.y, protect, sprint: !!sprint, jump: false, rs: { x: 0, y: 0, m: 0 } };
        for (let i = 0; i < n; i++) { D.sim(1, 0, 0); const t = defBody.translation(), p = playerBody.translation();
          tr.push({ R: Math.hypot(t.x - p.x, t.z - p.z), a: Math.atan2(t.x - p.x, t.z - p.z), sp: Math.hypot(def.vx, def.vz), face: angDeg(Math.atan2(p.x - t.x, p.z - t.z) - def.yaw), open: def.stance === 'open' }); }
        def.input = { x: 0, y: 0, protect: false }; D.sim(120, 0, 0); def.input = null; D.sim(240, 0, 0);
        let sweep = 0; for (let i = 1; i < tr.length; i++) { const d = tr[i].a - tr[i - 1].a; sweep += Math.atan2(Math.sin(d), Math.cos(d)); }
        return { R0: tr[0].R, Rmin: Math.min(...tr.map(q => q.R)), Rmax: Math.max(...tr.map(q => q.R)), sweep: Math.abs(sweep) * 180 / Math.PI, spMax: Math.max(...tr.map(q => q.sp)), face: Math.max(...tr.slice(30).map(q => q.face)), open: tr.some(q => q.open) };
      };
      out.slide = P.defSpeed * P.defSide;
      out.l2 = run(true, 'side', 55); out.plain = run(false, 'side', 240); out.r2 = run(true, 'side', 240, true);
      out.back = run(true, 'out', 80); out.close = run(true, 'in', 60);
      // far from the handler, or with the handler by you, L2 runs at full speed instead of sliding
      const put = (dx, dz) => { const p = playerBody.translation(), H = goalFor(p.x), ux = (H.x - p.x), uz = (H.z - p.z), l = Math.hypot(ux, uz), x = p.x + ux / l * dx - uz / l * dz, z = p.z + uz / l * dx + ux / l * dz;
        defBody.setTranslation({ x, y: FEET, z }, true); defBody.setNextKinematicTranslation({ x, y: FEET, z }); def.vx = def.vz = 0; def.input = { x: 0, y: 0, protect: false }; D.sim(60, 0, 0); };
      { const p = playerBody.translation(); playerBody.setTranslation({ x: 0, y: p.y, z: 0 }, true); playerBody.setNextKinematicTranslation({ x: 0, y: p.y, z: 0 }); pl.vx = pl.vz = 0; D.recallBall(); D.sim(60, 0, 0); }
      put(1.3, 5.5); out.far = run(true, 'side', 120);
      { const p = playerBody.translation(); playerBody.setTranslation({ x: 0, y: p.y, z: 0 }, true); playerBody.setNextKinematicTranslation({ x: 0, y: p.y, z: 0 }); pl.vx = pl.vz = 0; D.recallBall(); D.sim(60, 0, 0); }
      put(-1.5, 0); out.beaten = run(true, 'in', 100);
      { const p = playerBody.translation(); playerBody.setTranslation({ x: 0, y: p.y, z: 0 }, true); playerBody.setNextKinematicTranslation({ x: 0, y: p.y, z: 0 }); pl.vx = pl.vz = 0; D.recallBall(); D.sim(60, 0, 0); }
      put(1.3, 0); D.sim(120, 0, 0);
      P.defPerim = 99; out.l299 = run(true, 'side', 50); P.defPerim = 50;
      P.defStance = 0; out.off = run(true, 'side', 240);
      return JSON.stringify(out);
    })()`));
    const f = x => x.toFixed(2);
    check('L2 stance: a sideways stick slides round the handler (' + r.l2.sweep.toFixed(0) + '° round, ' + f(r.l2.Rmin) + ' to ' + f(r.l2.Rmax) + ' m away, top ' + f(r.l2.spMax) + ' m/s, square)',
      r.l2.sweep > 45 && r.l2.Rmin > r.l2.R0 - 0.1 && r.l2.Rmax < r.l2.R0 + 0.15 && r.l2.spMax <= r.slide + 0.1 && r.l2.face < 10 && !r.l2.open);
    check('L2 stance: stick away gives space (' + f(r.back.R0) + ' to ' + f(r.back.Rmax) + ' m), stick toward closes in (to ' + f(r.close.Rmin) + ' m), both square',
      r.back.Rmax > r.back.R0 + 1.2 && r.back.sweep < 5 && !r.back.open && r.close.Rmin < r.close.R0 - 0.3 && r.close.sweep < 5 && !r.close.open);
    check('without L2, with R2, or with the slider at 0, the same stick runs off in a line (' + f(r.plain.Rmax) + ', ' + f(r.r2.Rmax) + ', ' + f(r.off.Rmax) + ' m away)',
      [r.plain, r.r2, r.off].every(q => q.Rmax > 4 && q.open && q.sweep < 100));
    check('L2 far from the ball handler (' + f(r.far.R0) + ' m) or beaten runs at full speed (' + f(r.far.spMax) + ' and ' + f(r.beaten.spMax) + ' m/s)', r.far.spMax > 5.2 && r.far.open && r.beaten.spMax > 5.2);
    check('perimeter defence 99 slides quicker than 50, and still slower than a run (' + f(r.l299.spMax) + ' against ' + f(r.l2.spMax) + ' m/s)', r.l299.spMax > r.l2.spMax + 0.2 && r.l299.spMax < 5.5 && !r.l299.open);
  }
  // 8. 2v2: a person on help defence (off the ball) moves like a person guarding the ball, upright; L2 is the stance.
  {
    const g = await createContext({ seed: 5, log: false, settings: { rulesMode: 'half', mateOn: true, teamSize: 2 } });
    const r = JSON.parse(g.run(`(function () {
      teamSizeSet(2); window.__demo.play(240, { x: 0, y: 0, rs: { x: 0, y: 0, m: 0 } });
      const p = CTX.help, h = p.h, was = p.ctrl; p.ctrl = 'pad';
      const go = (inp, n) => { h.x = 0; h.z = 0; h.vx = h.vz = 0; let at = -1; for (let i = 0; i < n; i++) { CTX.helpIn = { x: 1, y: 0, ...inp }; stepHelp(1 / P.hz); if (at < 0 && Math.hypot(h.vx, h.vz) > 4) at = (i + 1) / P.hz; } return { sp: Math.hypot(h.vx, h.vz), at, crouch: h.crouch }; };
      const out = { run: go({}, 120), l2: go({ protect: true }, 120), r2: go({ sprint: true }, 120), def: P.defSpeed, sprint: P.sprintSpeed };
      p.ctrl = was; return JSON.stringify(out);
    })()`));
    check('2v2 help defence on a pad: runs at ' + r.run.sp.toFixed(2) + ' m/s (past 4 m/s in ' + r.run.at.toFixed(2) + ' s) upright, R2 ' + r.r2.sp.toFixed(2) + ' m/s, L2 stance ' + r.l2.sp.toFixed(2) + ' m/s',
      Math.abs(r.run.sp - r.def) < 0.05 && r.run.at > 0 && r.run.at < 0.2 && r.run.crouch === 0 && Math.abs(r.r2.sp - r.sprint) < 0.05 && r.l2.sp < r.def && r.l2.sp > 3 && r.l2.crouch > 0);
  }
  if (!ok) process.exitCode = 1;
})();
