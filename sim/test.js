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
//   9. The pivot foot (src/pivot.js): with a dead ball one foot stays planted and the body within a stride of it; the
//      gather steps, the crossover limit, the L2 reverse pivot and the travel for lifting the foot.
//   10. Bots obey the same footwork over whole games.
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
        if (typeof fatReset === 'function') fatReset();   // M77: each measured run on fresh legs (the runs before would tire the defender)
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
  // 8b. 2v2: a person off the ball or on help defence can jump (Cross). They once had no jump at all, so Cross did nothing
  // whenever the other player had the ball (CJ's "I can't jump", bug log 14 Dec). Up to the build's own height, back down, again.
  {
    const g = await createContext({ seed: 5, log: false, settings: { rulesMode: 'half', mateOn: true, teamSize: 2 } });
    const r = JSON.parse(g.run(`(function () {
      teamSizeSet(2); window.__demo.play(240, { x: 0, y: 0, rs: { x: 0, y: 0, m: 0 } });
      const out = {}, dt = 1 / P.hz, none = { x: 0, y: 0 };
      const hop = (st, step, press, mid) => {   // press Cross for one step, then watch the flight; true height of the feet and the floor again after
        let apex = 0, air = 0;
        for (let i = 0; i < 4 * P.hz; i++) { press(i === 0); step(); const y = st.jy || 0; if (y > 0) air++; apex = Math.max(apex, y); if (i > 5 && y === 0) break; }
        return { apex, air: air * dt, end: st.jy || 0, vy: st.jvy || 0 };
      };
      { const p = CTX.help, h = p.h, was = p.ctrl; p.ctrl = 'pad'; h.x = 2; h.z = 0; h.vx = h.vz = 0;
        const run = () => hop(h, () => stepHelp(dt), on => { CTX.helpIn = { ...none, jump: on }; });
        out.help = run(); out.help2 = run();
        // the seat flips to a bot mid-jump (an online friend dropping): gravity still runs and the body lands
        CTX.helpIn = { ...none, jump: true }; stepHelp(dt); p.ctrl = 'bot'; for (let i = 0; i < 2 * P.hz; i++) stepHelp(dt); out.helpBot = h.jy; p.ctrl = 'pad'; out.helpWant = defTakeoff() ** 2 / (2 * P.gravity); p.ctrl = was; }
      { const p = CTX.off, was = p.ctrl; p.ctrl = 'pad'; Object.assign(mate, { x: -3, z: 2, vx: 0, vz: 0, wait: 50 }); P.mateOn = true;
        const run = () => hop(mate, () => stepMate(dt), on => { CTX.offIn = { ...none, jump: on }; });
        out.off = run(); out.off2 = run(); out.offWant = P.jumpSpeed ** 2 / (2 * P.gravity); p.ctrl = was; }
      return JSON.stringify(out);
    })()`));
    const f = x => x.toFixed(2), up = (q, want) => Math.abs(q.apex - want) < 0.12 && q.air > 0.3 && q.end === 0 && q.vy === 0;
    check('2v2 help defence on a pad: Cross jumps ' + f(r.help.apex) + ' m (build ' + f(r.helpWant) + ' m), lands, and jumps again (' + f(r.help2.apex) + ' m)', up(r.help, r.helpWant) && up(r.help2, r.helpWant));
    check('2v2 help defence: a jump in the air when the seat flips to a bot still lands (' + f(r.helpBot) + ' m after 2 s)', r.helpBot === 0);
    check('2v2 off the ball on a pad: Cross jumps ' + f(r.off.apex) + ' m (build ' + f(r.offWant) + ' m), lands, and jumps again (' + f(r.off2.apex) + ' m)', up(r.off, r.offWant) && up(r.off2, r.offWant));
  }
  // 9. The pivot foot (src/pivot.js): half court against a defender standing still, no pokes, no 5-second count.
  {
    const g = await createContext({ seed: 5, log: false });
    const r = JSON.parse(g.run(`(function () {
      const D = window.__demo, out = {};
      const stick = (wx, wz) => { const yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
      const putDef = (x, z) => { const y = defBody.translation().y; defBody.setTranslation({ x, y, z }, true); defBody.setNextKinematicTranslation({ x, y, z }); };
      const pos = () => playerBody.translation(), right = () => ({ x: -Math.cos(pl.yaw), z: Math.sin(pl.yaw) });
      // push the stick a world direction for n steps; track the planted foot and how far the body gets from it
      const push = (wx, wz, n, hold) => {
        const st = stick(wx, wz), f0 = ctl.pivot && ctl.pivot.foot ? { x: ctl.pivot.x, z: ctl.pivot.z } : null, p0 = { x: pos().x, z: pos().z };
        let far = 0, near = 9, moved = 0, cross = -9, sp = 0, travel = 0, q = p0;
        for (let i = 0; i < n; i++) {
          D.sim(1, st[0], st[1], null, hold);
          const pv = ctl.pivot; if (!pv || !pv.foot) continue;
          const p = pos(), r = right(), d = Math.hypot(p.x - pv.x, p.z - pv.z);
          far = Math.max(far, d); near = Math.min(near, d); cross = Math.max(cross, ((p.x - pv.x) * r.x + (p.z - pv.z) * r.z) * pv.foot);
          if (f0) moved = Math.max(moved, Math.hypot(pv.x - f0.x, pv.z - f0.z));
          sp = Math.max(sp, Math.hypot(p.x - q.x, p.z - q.z) * P.hz); q = { x: p.x, z: p.z }; travel = Math.max(travel, Math.hypot(p.x - p0.x, p.z - p0.z));
        }
        return { far, near, moved, cross, sp, travel, foot: ctl.pivot ? ctl.pivot.foot : null, state: ctl.state, dead: ctl.dead };
      };
      const start = () => { D.mateSetOn(false, true); D.defSetOn(true, true); P.defSpeed = 0; P.defJumps = 'never'; P.defPokeReach = 0; P.pickupCrowd = -0.01; P.oppBot = false; P.rulesMode = 'half'; P.gameMinutes = 4; P.closeGuard = 0;
        D.rulesStart(); D.sim(30, 0, 0); putDef(12, 6); D.sim(10, 0, 0); };
      const jumpStop = () => { const st = stick(0, 1); D.sim(80, st[0], st[1]); pl.jumpBuf = 0.12; D.sim(150, 0, 0); };
      P.catchPivot = false;   // this block walks off a restart with the stick to dribble; the catch rules are tested in 9b
      out.max = pivotMax(); out.crossMax = P.pivotCross * plScale();
      // A. jump stop: both feet down, either may be the pivot. A step to the right leaves the left foot down.
      start(); jumpStop();
      out.bothDown = !!ctl.pivot && ctl.pivot.foot === 0 && ctl.dead;
      { const r = right(); out.stepRight = push(r.x, r.z, 60); }
      { const p = pos(), pv = ctl.pivot; out.backLeft = push(pv.x - p.x, pv.z - p.z, 200); }     // back across the planted foot, as far as it goes
      out.rest = push(0, 0, 60);                                                                   // stick let go: the body stays where the step put it
      // B. guarded and square (hips on the basket): the body can't get past its own pivot foot by more than a crossover
      // step. L2 turns the back to the defender: the body swings round the planted foot, which stays.
      { const p = pos(), H = goalFor(p.x), l = Math.hypot(H.x - p.x, H.z - p.z); putDef(p.x + (H.x - p.x) / l * 1.3, p.z + (H.z - p.z) / l * 1.3); D.sim(60, 0, 0); }
      out.stance = stance.mode;
      { const y0 = pl.yaw, p0 = { x: pos().x, z: pos().z }; out.protect = push(0, 0, 120, { protect: true }); out.protectTurn = angDeg(pl.yaw - y0);
        out.protectBack = push(0, 0, 120); out.protectHome = Math.hypot(pos().x - p0.x, pos().z - p0.z); }
      { const r = right(), f = ctl.pivot.foot; out.across = push(r.x * f, r.z * f, 150); out.acrossYawOff = angDeg(stance.focusYaw - pl.yaw); }
      // C. lifting the pivot foot: a jump that comes down with the ball is a travel
      { const v0 = rules.box.home.tovViol; pl.jumpBuf = 0.12; D.sim(150, 0, 0); out.travel = rules.box.home.tovViol - v0; }
      // D. picked up on the move: the stick steers one more step, the foot it lands on is the pivot, the next step stops
      start();
      { const st = stick(0, 1); D.sim(120, st[0], st[1]); const p0 = { x: pos().x, z: pos().z }, v0 = Math.hypot(pl.vx, pl.vz); setState('held', 'test: picked up on the move');
        let first = 0, steps = 0, atFirst = null;
        for (let i = 0; i < 240 && !ctl.pivot; i++) { D.sim(1, st[0], st[1]); steps++; if (!first && ctl.gather && ctl.gather.first) { first = ctl.gather.first; atFirst = Math.hypot(pos().x - p0.x, pos().z - p0.z); } }
        const p = pos(), pv = ctl.pivot;
        out.gather = { v0, first, foot: pv ? pv.foot : null, steps, atFirst, stopAt: Math.hypot(p.x - p0.x, p.z - p0.z), toFoot: pv ? Math.hypot(p.x - pv.x, p.z - pv.z) : -1, stepLen: stepLength(v0) };
        out.gatherThen = push(0, 1, 200); }
      // E. the fixed choice: both feet down always pivots on the right foot
      P.pivotFootPick = 'right'; start(); jumpStop(); out.fixed = ctl.pivot ? ctl.pivot.foot : null; P.pivotFootPick = 'auto';
      return JSON.stringify(out);
    })()`));
    const f = x => x.toFixed(2), eps = 1e-6, held = q => q.state === 'held' && q.dead;
    check('pivot: a jump stop leaves both feet down, and a step to the right plants the left foot (body ' + f(r.stepRight.far) + ' m from it, stride ' + f(r.max) + ' m)',
      r.bothDown && r.stepRight.foot === -1 && held(r.stepRight) && r.stepRight.far > r.max - 0.02 && r.stepRight.far <= r.max + eps);
    check('pivot: the planted foot never moves and the body stays within a stride of it (' + f(r.backLeft.near) + ' to ' + f(r.backLeft.far) + ' m, top ' + f(r.backLeft.sp) + ' m/s), never dribbling again',
      [r.stepRight, r.backLeft, r.rest, r.across, r.protect, r.protectBack].every(q => q.moved < eps && q.far <= r.max + eps && q.near >= 0.1 - 1e-3 && held(q)) && r.backLeft.sp <= 2.2 + 0.05 && r.rest.travel < 0.02);
    check('pivot: guarded and square, the body gets ' + f(r.across.cross) + ' m across its own pivot foot (a crossover step, ' + f(r.crossMax) + ' m) and no further',
      r.stance === 'square' && r.across.cross <= r.crossMax + 1e-3 && r.across.cross > r.crossMax - 0.03 && r.acrossYawOff < 5);
    check('pivot: L2 turns the back to the defender (' + r.protectTurn.toFixed(0) + '°) round the planted foot: the body swings ' + f(r.protect.travel) + ' m at ' + f(r.protect.sp) + ' m/s at most, and back when L2 is let go',
      r.protectTurn > 120 && r.protect.travel > 0.15 && r.protect.sp <= 2.2 + 0.05 && r.protectHome < 0.03);
    check('pivot: jumping off the pivot foot and landing with the ball is a travel', r.travel === 1);
    check('pivot: picked up at ' + f(r.gather.v0) + ' m/s, the stick steers one more step (' + f(r.gather.atFirst) + ' m), that foot is the pivot, and the feet stop ' + f(r.gather.stopAt - r.gather.atFirst) + ' m on',
      r.gather.first !== 0 && r.gather.foot === r.gather.first && r.gather.atFirst <= r.gather.stepLen + 0.05 && r.gather.stopAt - r.gather.atFirst < 0.6 && r.gather.toFoot <= r.max + eps &&
      r.gatherThen.moved < eps && r.gatherThen.far <= r.max + eps && held(r.gatherThen));
    check('pivot: with the pivot foot fixed to the right in the panel, a jump stop pivots on the right foot', r.fixed === 1);
  }
  // 9b. A caught ball (src/handling.js, pivot.js): a catch, a rebound or a restart is a live ball with a pivot foot. The stick
  // only steps the free foot; the dribble button (Circle) starts a dribble while the pivot foot is down.
  {
    const g = await createContext({ seed: 5, log: false });
    const r = JSON.parse(g.run(`(function () {
      const D = window.__demo, out = {};
      const stick = (wx, wz) => { const yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
      const putDef = (x, z) => { const y = defBody.translation().y; defBody.setTranslation({ x, y, z }, true); defBody.setNextKinematicTranslation({ x, y, z }); };
      const pos = () => playerBody.translation();
      const start = () => { D.mateSetOn(false, true); D.defSetOn(true, true); P.defSpeed = 0; P.defJumps = 'never'; P.defPokeReach = 0; P.pickupCrowd = -0.01; P.oppBot = false; P.rulesMode = 'half'; P.gameMinutes = 4; P.closeGuard = 0;
        D.rulesStart(); D.sim(30, 0, 0); putDef(12, 6); D.sim(10, 0, 0); };
      const st = stick(0, 1), lt = st.map(v => v * 0.3);   // lt: a light touch, under catchDribbleStick
      // A. standing catch: a light touch steps round the pivot foot and never dribbles; a push dribbles
      P.catchPivot = true; start();
      out.aCaught = ctl.caught && ctl.state === 'held';
      { const p0 = { x: pos().x, z: pos().z }; D.sim(200, lt[0], lt[1]); const p = pos();
        out.aStick = { state: ctl.state, foot: ctl.pivot ? ctl.pivot.foot : null, dead: ctl.dead, far: Math.hypot(p.x - p0.x, p.z - p0.z), max: pivotMax() }; }
      D.sim(30, st[0], st[1]); out.aDribble = { state: ctl.state, pivot: ctl.pivot, moved: 0 };
      // B. caught on the run: two steps to stop, the first foot down is the pivot; the stick does not dribble
      start(); D.knockLoose({ x: 0, y: 0, z: 0 }, 'test: drop'); D.ctl.cooldown = 99; D.sim(120, st[0], st[1]);
      { const p0 = { x: pos().x, z: pos().z }, v0 = Math.hypot(pl.vx, pl.vz); ctl.cooldown = 0; setState('held', 'test: caught on the move');
        let first = 0; for (let i = 0; i < 240 && !ctl.pivot; i++) { D.sim(1, 0, 0); if (ctl.gather && ctl.gather.first) first = ctl.gather.first; }
        D.sim(60, 0, 0); const p = pos();
        out.bStop = { v0, state: ctl.state, first, foot: ctl.pivot ? ctl.pivot.foot : null, ran: Math.hypot(p.x - p0.x, p.z - p0.z), caught: ctl.caught }; }
      // C. Circle straight after a catch on the run: the dribble goes on at speed
      start(); D.knockLoose({ x: 0, y: 0, z: 0 }, 'test: drop'); D.ctl.cooldown = 99; D.sim(120, st[0], st[1]);
      { const v0 = Math.hypot(pl.vx, pl.vz); ctl.cooldown = 0; setState('held', 'test: caught on the move'); D.sim(61, st[0], st[1]);
        out.cRun = { v0, state: ctl.state, v: Math.hypot(pl.vx, pl.vz) }; }
      // D. a caught ball is never a dead one: with Catch pivot off the stick starts the dribble as before
      P.catchPivot = false; start(); D.sim(60, st[0], st[1]); out.dOff = ctl.state;
      return JSON.stringify(out);
    })()`));
    const f = x => x.toFixed(2);
    check('catch: a ball given on the court is a live caught ball; a light touch steps ' + f(r.aStick.far) + ' m round the pivot foot (stride ' + f(r.aStick.max) + ' m) and does not start a dribble',
      r.aCaught && r.aStick.state === 'held' && !r.aStick.dead && r.aStick.foot !== 0 && r.aStick.far <= r.aStick.max + 1e-3);
    check('catch: a stick push starts the dribble and frees the pivot foot', r.aDribble.state === 'dribble' && !r.aDribble.pivot);
    check('catch: on the run (' + f(r.bStop.v0) + ' m/s) the gather stops it in ' + f(r.bStop.ran) + ' m, first foot down is the pivot, still holding the live ball',
      r.bStop.state === 'held' && r.bStop.first !== 0 && r.bStop.foot === r.bStop.first && r.bStop.caught && r.bStop.ran < 2.5);
    check('catch: a push at the catch on the run keeps the dribble going (' + f(r.cRun.v) + ' of ' + f(r.cRun.v0) + ' m/s)', r.cRun.state === 'dribble' && r.cRun.v > 3);
    check('catch: Catch pivot off, the stick starts the dribble from a restart as before', r.dOff === 'dribble');
  }
  // 9c. Movement starts the dribble (CJ, 15 Dec: "movement starts the dribble always", after a bug log where a person on
  // the ball in 2v2 was locked in the pivot). Through the pad path (controlFrame, as the browser does it), one and two
  // physics steps a frame, in 1v1 and 2v2: a light touch pivots with the foot fixed; a push, or R2 with a move, starts the
  // dribble within two frames at any moment (frame 1 to 60); no Circle is ever needed; after a pick-up the push only pivots.
  for (const team of [1, 2]) {
    const g = await createContext({ seed: 5, log: false, settings: { rulesMode: 'half', mateOn: team === 2, teamSize: team } });
    const r = JSON.parse(g.run(`(function () {
      teamSizeSet(${team}); const D = window.__demo, out = { runs: [] };
      const pad = o => Object.assign({ x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: { x: 0, y: 0, m: 0 } }, o);
      const start = () => { D.mateSetOn(${team === 2}, true); D.defSetOn(true, true); P.defSpeed = 0; P.defJumps = 'never'; P.defPokeReach = 0; P.oppBot = false; P.closeGuard = 0; P.pickupCrowd = -0.01; P.rulesMode = 'half'; P.gameMinutes = 4; D.rulesStart(); for (let i = 0; i < 20; i++) D.play(1, pad({})); };
      const frame = (spf, o) => { controlFrame(pad(o), simTime * 1000); for (let s = 0; s < spf; s++) { stepPhysics(1 / P.hz); readCur(); } };
      for (const spf of [1, 2]) for (const pushAt of [1, 10, 40, 60]) for (const how of ['push', 'sprint']) {
        start(); let foot = null, moved = 0, early = ctl.state, yaw0 = pl.yaw, yawTurn = 0;
        for (let f = 0; f < pushAt; f++) {   // a light touch toward the side until the push
          frame(spf, { x: 0.3, y: 0.1 }); const pv = ctl.pivot && ctl.pivot.foot ? { x: ctl.pivot.x, z: ctl.pivot.z } : null;
          if (pv) { if (!foot) foot = pv; else moved = Math.max(moved, Math.hypot(pv.x - foot.x, pv.z - foot.z)); }
          if (ctl.state !== 'held') { early = ctl.state; break; }
        }
        yawTurn = Math.abs(Math.atan2(Math.sin(pl.yaw - yaw0), Math.cos(pl.yaw - yaw0)));
        let n = 0; for (; n < 4 && ctl.state !== 'dribble'; n++) frame(spf, how === 'push' ? { x: 0.7, y: 0.7 } : { x: 0.3, y: 0.1, sprint: true });
        const pushed = ctl.state;
        // after the dribble is picked up the same push only pivots
        for (let f = 0; f < 5; f++) frame(spf, { x: 0.7, y: 0.7 });
        setState('held', 'test: picked up'); let foot2 = null, moved2 = 0, dribbled = false;
        for (let f = 0; f < 120; f++) { frame(spf, { x: 0.7, y: 0.7 }); if (ctl.state === 'dribble') dribbled = true; const pv = ctl.pivot && ctl.pivot.foot ? { x: ctl.pivot.x, z: ctl.pivot.z } : null; if (pv) { if (!foot2) foot2 = pv; else moved2 = Math.max(moved2, Math.hypot(pv.x - foot2.x, pv.z - foot2.z)); } }
        out.runs.push({ spf, pushAt, how, early, pushed, frames: n, moved, yawTurn, dead: ctl.dead, dribbled, moved2, att: CTX.att.id + ' ' + CTX.att.ctrl });
      }
      return JSON.stringify(out);
    })()`));
    const bad = r.runs.filter(q => q.early !== 'held' || q.pushed !== 'dribble' || q.frames > 2 || q.moved > 0.01 || q.dribbled || !q.dead || q.moved2 > 0.01 || q.att !== 'home1 pad');
    check(team + 'v' + team + ' on the pad: no Circle needed: a light touch pivots (foot moved under 1 cm), a push or R2 with a move dribbles within 2 frames at frames 1 to 60, after a pick-up it only pivots (' + r.runs.length + ' runs, ' + bad.length + ' bad)', bad.length === 0);
    if (bad.length) console.log(JSON.stringify(bad.slice(0, 3)));
  }
  // 10. Bots obey the same footwork: over bot games, a body with a planted pivot foot is never further than a stride from
  // it, and the foot never moves until the ball is gone.
  {
    const { Sim } = require('./sim'), { BotController } = require('./controllers');
    let n = 0, bad = 0, worst = 0, pivots = 0, travels = 0;
    for (const seed of [11, 12, 13, 14, 15]) {
      const sim = await Sim.create({ seed, settings: { rulesMode: 'half', gameMinutes: 2, mateOn: false }, log: false });
      sim.run(`(() => { const step = stepPlayer, w = window.__pv = { n: 0, bad: 0, worst: 0, pivots: 0, last: null, x: 0, z: 0 };
        stepPlayer = function (dt) {
          const pv = footBound() && pl.grounded && ctl.pivot && ctl.pivot.foot ? ctl.pivot : null;
          if (pv) { const p = playerBody.translation(), d = Math.hypot(p.x - pv.x, p.z - pv.z) - pivotMax();
            if (pv !== w.last) { w.pivots++; w.last = pv; w.x = pv.x; w.z = pv.z; }
            w.n++; w.worst = Math.max(w.worst, d); if (d > 1e-3 || pv.x !== w.x || pv.z !== w.z) w.bad++; }
          return step(dt);
        }; })()`);
      sim.setController('home', new BotController({ name: 'Home bot' })); sim.setController('away', new BotController({ name: 'Away bot' }));
      const a = sim.api; while (a.rules.phase !== 'over' && a.time() < 600) sim.step(12);
      const w = JSON.parse(sim.run('JSON.stringify(window.__pv)'));
      n += w.n; bad += w.bad; worst = Math.max(worst, w.worst); pivots += w.pivots; travels += a.rules.box.home.tovViol + a.rules.box.away.tovViol;
    }
    check('bots: ' + pivots + ' pivots over 5 games (' + n + ' steps on a planted foot), never past the stride (worst ' + (worst * 1000).toFixed(1) + ' mm over), ' + travels + ' violations', pivots > 0 && bad === 0);
  }
  // 11. Loose-ball look-ahead (src/intercept.js): a ball skipping out of bounds far from everyone is let go, one dropping
  // beside the player is chased, and the predicted path of a ball shot along the floor matches where the real ball goes.
  {
    const g = await createContext({ seed: 11, log: false });
    const r = JSON.parse(g.run(`(function () {
      const D = window.__demo; D.defSetOn(true, true); D.recallBall(); D.sim(60, 0, 0);
      P.rulesMode = 'full'; rulesStart(); D.sim(30, 0, 0); const out = {};
      const set = (x, y, z, vx, vy, vz) => { ballBody.setTranslation({ x, y, z }, true); ballBody.setLinvel({ x: vx, y: vy, z: vz }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true); };
      const p = playerBody.translation(), look = () => { const A = icBodies('off'); return icChase({}, A.me, A.foes, A.mates, 100, 0); };
      set(p.x + 0.8, 1.5, p.z, 0, 0, 0); out.near = look().go;
      set(p.x + 12, 0.6, p.z + 3, 7, 0, 0.5); out.far = look().go;
      const path = icPath(); out.dead = path.deadAt !== null;
      playerBody.setTranslation({ x: -10, y: playerBody.translation().y, z: 6 }, true); D.defSetOn(false, true); set(0, 0.12, 0, 5, 0, 1); setState('free', 'test'); const pr = icPath(2), q = pr.s[pr.s.length - 1];
      D.sim(240, 0, 0); const b = ballBody.translation(); out.err = Math.hypot(q.x - b.x, q.z - b.z);
      return JSON.stringify(out);
    })()`));
    check('look-ahead: chases a ball beside it, lets go a ball skipping out far away, sees it die, predicts a rolling ball to ' + (r.err * 100).toFixed(0) + ' cm', r.near === true && r.far === false && r.dead && r.err < 0.25);
  }
  // 12. The half-court clear (src/rules.js, src/bot.js): after every kind of change of possession on a live ball (a
  // defensive rebound, a steal) the new offence has to take the ball behind the arc before scoring. A bot must not shoot
  // before it is cleared (a dead ball after a forced pick-up used to skip the clear), so no basket is ever wiped out for it.
  {
    let reb = 0, stl = 0, early = 0, wiped = 0;
    for (const mate of [false, true]) for (let seed = 1; seed <= 8; seed++) {
      const g = await runMatch({ seed, minutes: 3, rules: 'half', teammate: mate, keepLog: true });
      let pending = false;
      for (const l of g.log.split('\n')) {
        if (/RULES  Defensive rebound, /.test(l)) reb++; else if (/RULES  Steal by /.test(l)) stl++;
        if (/must clear the ball behind the arc/.test(l)) pending = true;
        else if (/RULES  (Ball cleared|Check ball|Inbound for)/.test(l)) pending = false;
        if (/No basket: .*never cleared/.test(l)) wiped++;
        if (pending && /BOT .*(two|three) from .*holding|PLAYER Jump shot hop|BOT .*(layup|dunk)/.test(l)) early++;
      }
    }
    check('half court clear: ' + reb + ' defensive rebounds and ' + stl + ' steals over 16 games, ' + early + ' shots before the clear, ' + wiped + ' baskets wiped for not clearing', reb > 0 && early === 0 && wiped === 0);
  }
  // Every way the ball changes hands on a live ball flags the clear: a defensive rebound and a steal, by the defender and by the help defender.
  {
    const g = await createContext({ seed: 12, log: false, settings: { rulesMode: 'half', mateOn: true, teamSize: 2 } });
    const r = JSON.parse(g.run(`(function () {
      const D = window.__demo; teamSizeSet(2); D.defSetOn(true, true); P.rulesMode = 'half'; rulesStart(); D.sim(30, 0, 0); const out = [];
      for (const who of ['def', 'help']) for (const reb of [true, false]) {
        rules.poss = 'home'; rules.cleared = true; rules.reb = reb; rulesGained(who);
        out.push([who, reb, rules.poss, rules.cleared]);
        rulesStart(); D.sim(30, 0, 0);
      }
      return JSON.stringify(out);
    })()`));
    check('half court clear flagged on every change of possession (' + r.map(x => x[0] + (x[1] ? ' rebound' : ' steal')).join(', ') + ')', r.length === 4 && r.every(x => x[2] === 'away' && x[3] === false));
  }
  if (!ok) process.exitCode = 1;
})();
