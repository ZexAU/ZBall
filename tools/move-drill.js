// move-drill.js: T36 movement drills in the real page (headless Chromium), measured against docs/research/movement-realism.md.
// node tools/move-drill.js [--arcade] [--quick=75]: a stop from a sprint, cuts of 45, 90, 135 and 180 degrees at a sprint, a 505.
// Prints per drill: braking (m/s²), plant time on the foot (s), time the turn costs, and the movement log lines (MOVE).
'use strict';
const { open, launch, ROOT } = require('./page');
const arg = k => { const a = process.argv.find(s => s.startsWith('--' + k)); return a ? (a.split('=')[1] || true) : null; };
(async () => {
  const b = await launch(), res = {};
  for (const drill of ['stop', 'cut45', 'cut90', 'cut135', 'cut180']) {
  const { page } = await open(b, ROOT, { freeze: true });
  Object.assign(res, await page.evaluate(({ arcade, quick, drill }) => {
    renderer.render = () => {}; frame(performance.now());   // one frame first: the page starts up on it (opening the viewer before it, the viewer's own scenario took over)
    P.moveModel = arcade ? 'arcade' : 'real';
    animViewOpen(); AV.loop = false; AV.speed = 1; AV.cp = null; AV.idx = animViewItems().findIndex(i => i.id === 'idle');
    if (quick) ratingWrite('quick', +quick);   // after the viewer set its standard body
    const out = {}, lines = [];
    const run = (name, gen, dur) => {
      AV.gen = gen(); AV.endAt = 0; let T = performance.now(); const R = [];
      const l0 = window.__log ? window.__log.text().split('\n').length : 0;
      for (let f = 0; f < 60 * dur && AV.gen; f++) { T += 1000 / 60; frame(T); const p = playerBody.translation(); R.push({ t: simTime, x: p.x, z: p.z, vx: pl.vx, vz: pl.vz, ph: pl.mvPh || '', pt: pl.plantT || 0, ev: AV.ev }); }
      const L = window.__log ? window.__log.text().split('\n').slice(l0).filter(s => /MOVE/.test(s) && s.indexOf(' ' + CTX.att.id + ':') >= 0 && s.indexOf('defender') < 0) : [];
      out[name] = { R, L };
    };
    const heading = () => { const p = playerBody.translation(), H = HOOPS[0]; return botStick(H.x - p.x, H.z - p.z); };
    const rot = (d, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: d.x * c - d.y * s, y: d.x * s + d.y * c }; };
    const hold = function* (d, s, o) { const t0 = simTime; while (simTime - t0 < s) yield avPad(Object.assign({ x: d.x, y: d.y }, o || {})); };
    if (drill === 'stop') run('stop', () => (function* () { yield* avStart(avSpot(13.5, 15)); const d = heading(); AV.ev = 'go'; yield* hold(d, 1.6, { sprint: true }); AV.ev = 'release'; yield* hold({ x: 0, y: 0 }, 2.0); })(), 6);
    for (const a of [45, 90, 135, 180]) if (drill === 'cut' + a) {
      run('cut' + a, () => (function* () { yield* avStart(avSpot(13.5, 15)); const d = heading(); AV.ev = 'go'; yield* hold(d, 1.6, { sprint: true }); AV.ev = 'cut'; yield* hold(rot(d, a), 2.0, { sprint: true }); })(), 6);
    }
    return out;
  }, { arcade: !!arg('arcade'), quick: arg('quick'), drill }));
  await page.close();
  }
  const f2 = v => v.toFixed(2);
  for (const k in res) {
    const { R, L } = res[k], i0 = R.findIndex(r => r.ev === 'release' || r.ev === 'cut'), r0 = R[Math.max(0, i0 - 1)], v0 = Math.hypot(r0.vx, r0.vz), u = { x: r0.vx / v0, z: r0.vz / v0 };
    const after = R.slice(i0);
    const plantF = after.filter(r => r.ph === 'plant').length / 60, brakeF = after.filter(r => r.ph === 'brake').length / 60;
    if (k === 'stop') {
      const iS = after.findIndex(r => Math.hypot(r.vx, r.vz) < 0.05), ts = iS < 0 ? NaN : iS / 60, ds = iS < 0 ? NaN : (after[iS].x - r0.x) * u.x + (after[iS].z - r0.z) * u.z;
      console.log(`stop from ${f2(v0)} m/s: ${f2(ts)} s, ${f2(ds)} m, average ${f2(v0 / ts)} m/s²`);
    } else {
      const a = +k.slice(3) * Math.PI / 180;
      // new direction: the stick's, rotated from the run by the angle (either side): take the velocity's turn to find it
      const last = after[after.length - 1], nd = { x: last.vx, z: last.vz }, nl = Math.hypot(nd.x, nd.z) || 1;
      const i4 = after.findIndex(r => (r.vx * nd.x + r.vz * nd.z) / nl > 4.0);
      console.log(`${k.slice(3)}° cut from ${f2(v0)} m/s: braking ${f2(brakeF)} s, plant ${f2(plantF)} s, back to 4 m/s the new way after ${i4 < 0 ? '-' : f2(i4 / 60)} s`);
    }
    for (const l of L.slice(0, 4)) console.log('   ' + l.replace(/^.*?MOVE\]?\s*/, ''));
  }
  await b.close();
})();
