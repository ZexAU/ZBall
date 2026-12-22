// r3-step.js (R3): a defender beaten by a step. The handler stands with the ball 8 m out, the bot defender settles in front,
// then the handler sprints off at 30, 45 or 60 degrees from the line to the basket for 2 s. Prints, with ballOwnBody off and on:
// when (s) he is level with his defender on the way to the basket (nearer the hoop than him; '-' = never), how far ahead
// along that line he is at 1.0 and 2.0 s (m, + = past him), and the sideways gap between them at 1.0 s.
// node tools/r3-step.js
'use strict';
const { open, launch, ROOT } = require('./page');
(async () => {
  const b = await launch(), rows = [];
  for (const on of [0, 1]) for (const ang of [30, 45, 60]) for (const side of [1, -1]) {
    const { page } = await open(b, ROOT, { freeze: true });
    rows.push(await page.evaluate(({ on, ang, side }) => {
      renderer.render = () => {}; frame(performance.now());
      P.moveModel = 'real'; P.ballOwnBody = on;
      animViewOpen(); AV.loop = false; AV.speed = 1; AV.cp = null; AV.idx = animViewItems().findIndex(i => i.id === 'idle');
      const H = HOOPS[0], R = [];
      AV.gen = (function* () {
        yield* avStart(avSpot(8, 0), { def: true, noPoke: true }); yield* avWait(1.0);
        const p = playerBody.translation(), d = botStick(H.x - p.x, H.z - p.z), a = side * ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        const st = { x: d.x * c - d.y * s, y: d.x * s + d.y * c }, t0 = simTime;
        while (simTime - t0 < 2.0) { const q = playerBody.translation(), e = defBody.translation(); R.push({ t: simTime - t0, px: q.x, pz: q.z, dx: e.x, dz: e.z, st: ctl.state }); yield avPad({ x: st.x, y: st.y, sprint: true }); }
      })(); AV.endAt = 0;
      let T = performance.now(); for (let f = 0; f < 60 * 6 && AV.gen; f++) { T += 1000 / 60; frame(T); }
      const r0 = R[0], ux = H.x - r0.px, uz = H.z - r0.pz, ul = Math.hypot(ux, uz), u = { x: ux / ul, z: uz / ul };
      const ahead = r => (r.px - r.dx) * u.x + (r.pz - r.dz) * u.z, sideG = r => Math.abs((r.px - r.dx) * -u.z + (r.pz - r.dz) * u.x);
      const at = t => R.reduce((b, r) => Math.abs(r.t - t) < Math.abs(b.t - t) ? r : b, R[0]);
      const lv = R.find(r => ahead(r) >= 0);
      return { on, ang: ang * side, level: lv ? lv.t.toFixed(2) : '-', a1: ahead(at(1)).toFixed(2), a2: ahead(at(2)).toFixed(2), s1: sideG(at(1)).toFixed(2), d0: Math.hypot(r0.px - r0.dx, r0.pz - r0.dz).toFixed(2), state: at(2).st };
    }, { on, ang, side }));
    await page.close();
  }
  await b.close();
  console.log('ballOwnBody | angle | start gap m | level at s | ahead 1.0 s | ahead 2.0 s | sideways 1.0 s | ball at 2 s');
  for (const r of rows) console.log([r.on, r.ang, r.d0, r.level, r.a1, r.a2, r.s1, r.state].join(' | '));
})();
