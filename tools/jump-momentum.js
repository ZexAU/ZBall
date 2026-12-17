// jump-momentum.js (M63): does a plain jump (no shot) keep the player's speed? In the real page (headless Chromium), through the
// animation viewer's scripted pad: run away from the near hoop at a jog (stick at 0.6) or a sprint (R2), jump (Cross), and in the air
// either keep holding the stick or let it go. With the ball (dribbling) and without it (the ball sent to a far corner).
// Prints, per case: horizontal speed at take-off and at landing, and the log lines that change speed in the air (PLAYER).
//   node tools/jump-momentum.js [--set key=value]
'use strict';
const { open, launch, ROOT } = require('./page');
const sets = {}; process.argv.forEach((a, i) => { if (a === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = isNaN(+v) ? v : +v; } });
(async () => {
  const b = await launch(), rows = [];
  const cases = []; for (const ball of [false, true]) for (const run of ['jog', 'sprint']) for (const held of [true, false]) cases.push({ ball, run, held });
  cases.push({ ball: true, run: 'sprint', held: true, shot: true });   // M67: a jump shot started in the air, 0.15 s after take-off
  for (const { ball, run, held, shot } of cases) {
    const { page } = await open(b, ROOT, { freeze: true });
    rows.push(await page.evaluate(({ ball, run, held, shot, sets }) => {
      renderer.render = () => {}; frame(performance.now());
      Object.assign(P, sets);
      animViewOpen(); AV.loop = false; AV.speed = 1; AV.cp = null; AV.idx = animViewItems().findIndex(i => i.id === 'idle');
      const R = []; let T = performance.now(), ev = '';
      const l0 = window.__log.text().split('\n').length;
      const k = run === 'jog' ? 0.6 : 1, sprint = run === 'sprint';
      AV.gen = (function* () {
        yield* avStart(avSpot(4, 0));
        if (!ball) { setState('free', 'test: no ball'); ctl.cooldown = 99; ballBody.setTranslation({ x: -13, y: 0.2, z: 7 }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); }
        const H = HOOPS[0], p = playerBody.translation(), d = botStick(p.x - H.x, p.z - H.z), pad = o => avPad(Object.assign({ x: d.x * k, y: d.y * k, sprint }, o));
        const t0 = simTime; while (simTime - t0 < 1.6) yield pad();
        ev = 'jump'; yield pad({ jump: true }); ev = 'air';
        const t1 = simTime; while (simTime - t1 < 1.2) { const a = simTime - t1; if (shot && a > 0.15 && a < 0.6) { if (ev !== 'shot') { ev = 'shot'; } yield pad({ rs: { x: 0, y: 1, m: 1 } }); } else yield held ? pad() : avPad({}); }
      })();
      AV.endAt = 0;
      for (let f = 0; f < 60 * 4 && AV.gen; f++) { T += 1000 / 60; frame(T); R.push({ t: simTime, v: Math.hypot(pl.vx, pl.vz), g: pl.grounded, ev, st: ctl.state }); }
      const iT = R.findIndex(r => r.ev !== '' && !r.g), iS = R.findIndex(r => r.ev === 'shot'), iL = iT < 0 ? -1 : R.findIndex((r, i) => i > iT && r.g);
      const L = window.__log.text().split('\n').slice(l0).filter(s => /PLAYER|Drift|SHOT  +(Shot|Moving|Gathered)/.test(s)).slice(0, 6);
      return { ball, run, held, shot, afterShot: iS > 0 && R[iS + 3] ? R[iS + 3].v : null, takeoff: iT > 0 ? R[iT - 1].v : null, firstAir: iT >= 0 ? R[iT].v : null, landing: iL > 0 ? R[iL - 1].v : null, air: iL > 0 ? R[iL].t - R[iT].t : null, state: iT >= 0 ? R[iT].st : '', L };
    }, { ball, run, held, shot, sets }));
    await page.close();
  }
  await b.close();
  const f = v => v == null ? '-' : v.toFixed(2);
  console.log('| Ball | Run | Stick in the air | Take-off m/s | Landing m/s | Change | Air s | After a shot starts m/s |\n|---|---|---|---|---|---|---|---|');
  for (const r of rows) console.log(`| ${r.ball ? 'dribbling (' + r.state + ')' : 'no ball'} | ${r.run} | ${r.shot ? 'held, then a shot in the air' : r.held ? 'held' : 'released'} | ${f(r.takeoff)} | ${f(r.landing)} | ${r.takeoff != null && r.landing != null ? (r.landing - r.takeoff >= 0 ? '+' : '') + f(r.landing - r.takeoff) : '-'} | ${f(r.air)} | ${r.shot ? f(r.afterShot) : ''} |`);
  for (const r of rows) if (r.L.length) console.log(`${r.ball ? 'ball' : 'no ball'} ${r.run} ${r.shot ? 'shot in the air' : r.held ? 'held' : 'released'}: ${r.L.map(s => s.replace(/^\s*[\d.]+s\s+PLAYER\s+/, '')).join(' / ')}`);
})();
