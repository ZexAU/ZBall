// fair505.js (CB1 check): a 505 where the stick reverses early enough that the body's furthest point is the 15 m turn line
// (a real runner knows where the line is and brakes into it). Bisects the reversal point. Also prints a 180-degree turn of the
// facing from standing (stick flicked from +x to -x at walking tilt, then full tilt), time until the yaw is within 10 degrees.
// usage: node fair505.js [gameDir]
const G = process.argv[2] || 'C:/Games/Claude/ZBallSwarm2/work/CB1/game';
const { Sim, NEUTRAL } = require(G + '/sim/sim.js');
async function run(quick, revAt, model) {
  const s = await Sim.create({ seed: 1, settings: { defOn: false } });
  s.run(`P.moveModel='${model}'; ratingWrite('quick', ${quick}); ballBody.setTranslation({x:-10,y:0.2,z:-6},true);`);
  let pad = NEUTRAL; s.setController('you', { input: () => pad }); s.step(60);
  const x0 = s.state().you.x, tGo = s.time, f = s.stick(1, 0), b = s.stick(-1, 0);
  pad = { ...NEUTRAL, x: f.x, y: f.y, sprint: true };
  let mode = 'out', t10 = null, maxD = 0, tRev = null, t505 = null, plant = 0, brake = 0;
  for (let i = 0; i < 1200; i++) {
    s.step(1); const y = s.state().you, d = y.x - x0, tt = s.time - tGo; maxD = Math.max(maxD, d);
    if (t10 === null && d >= 10) t10 = tt;
    if (mode === 'out') { if (d >= revAt) { mode = 'back'; tRev = tt; pad = { ...NEUTRAL, x: b.x, y: b.y, sprint: true }; } }
    else { const ph = s.run('pl.mvPh||""'); if (ph === 'plant') plant += s.dt; if (ph === 'brake') brake += s.dt; if (t10 !== null && d <= 10) { t505 = tt - t10; break; } }
  }
  return { maxD, t505, t10, brake, plant };
}
async function facing(model) {
  const s = await Sim.create({ seed: 1, settings: { defOn: false } });
  s.run(`P.moveModel='${model}'; ballBody.setTranslation({x:-10,y:0.2,z:-6},true);`);
  let pad = NEUTRAL; s.setController('you', { input: () => pad }); s.step(60);
  const f = s.stick(1, 0), b = s.stick(-1, 0), out = {};
  for (const tilt of [0.3, 1]) {
    pad = { ...NEUTRAL, x: f.x * 0.3, y: f.y * 0.3 }; s.step(120);   // walk +x, facing +x
    pad = NEUTRAL; s.step(60);                                         // stand
    const yaw0 = s.state().you.yaw; pad = { ...NEUTRAL, x: b.x * tilt, y: b.y * tilt }; const t0 = s.time; let t = null;
    for (let i = 0; i < 240; i++) { s.step(1); const dy = Math.abs(Math.atan2(Math.sin(s.state().you.yaw - yaw0), Math.cos(s.state().you.yaw - yaw0))) * 180 / Math.PI; if (t === null && dy >= 170) { t = s.time - t0; break; } }
    out['tilt' + tilt] = t === null ? null : +t.toFixed(3);
    pad = NEUTRAL; s.step(60);
  }
  return out;
}
(async () => {
  for (const model of ['real', 'arcade']) for (const q of [50, 75, 99]) {
    let lo = 5, hi = 15, best = null;
    for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2, r = await run(q, m, model); if (r.maxD > 15) hi = m; else { lo = m; best = { revAt: m, ...r }; } }
    const r = best; console.log(JSON.stringify({ model, quick: q, reverseStickAt_m: +r.revAt.toFixed(2), furthest_m: +r.maxD.toFixed(2), t10m: +r.t10.toFixed(3), t505: +r.t505.toFixed(3), codDeficit: +(r.t505 - r.t10).toFixed(3), brake_s: +r.brake.toFixed(3), plant_s: +r.plant.toFixed(3) }));
  }
  for (const model of ['real', 'arcade']) console.log('facing 180 from standing (s until within 10 deg)', model, JSON.stringify(await facing(model)));
})();
