// plan-body-case.js (round 3, job 2): the staged case. A help defender of the game (5v5) stands or runs, and is sent flat out to a spot by his own step
// (ownBodyStep, src/help.js); beside it, the time the bots' forecast (icArrive) gives him with planBody off and on.
//   node tools/plan-body-case.js
'use strict';
const { createContext } = require('../sim/context');
(async () => {
  const g = await createContext({ seed: 1, log: false, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', explore: 0 } });
  const R = JSON.parse(g.run(`(() => { P.fiveOn = 1; fiveWatch(); const D = window.__demo; for (let i = 0; i < 600; i++) D.play(1, { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } });
    rules.inbound = null; const p = players.find(q => playerOn(q) && q.role === 'spot' && q.team !== roles.pl), dt = 1 / P.hz, out = [], keep = { ...p.kit.off }, far = 8;
    for (const Q of [50, 75, 99]) { p.kit.off = { ...keep, accel: 38 + (Q - 75) / 2.4, sprintSpeed: 7 + (Q - 75) / SPEED_PTS }; fatReset('');
      for (const [how, v, ang] of [['standing', 0, 0], ['running at it, 4 m/s', 4, 0], ['running across, 4 m/s', 4, 90], ['running away, 4 m/s', 4, 180]]) for (const d of [1, 3, 6]) {
        const h = p.h, a = ang * Math.PI / 180; h.x = 0; h.z = 0; h.vx = v * Math.cos(a); h.vz = v * Math.sin(a); h.mode = 'run'; h.jy = 0;
        const fc = on => { P.planBody = on; const A = icFoes(roles.pl).find(o => Math.abs(o.x) < 1e-9 && Math.abs(o.z) < 1e-9); return icArrive({ ...A, grab: 0.3 }, d + 0.3, 0) - A.lag; }, off = fc(0), on = fc(1);
        let t = 0;
        for (; t < 6 && Math.hypot(d + 0.3 - h.x, h.z) > 0.3; t += dt) { const l = Math.hypot(d + 0.3 - h.x, h.z); ownBodyStep(p, { x: h.x + (d + 0.3 - h.x) / l * far, z: h.z - h.z / l * far }, dt, true, true); h.x += h.vx * dt; h.z += h.vz * dt; }
        out.push({ Q, how, d, off, on, t }); } }
    return JSON.stringify(out); })()`));
  console.log('| Quickness and Speed | He is | Distance (m) | Forecast, planBody off (s) | Forecast, on (s) | His body really takes (s) |\n|---:|---|---:|---:|---:|---:|');
  for (const r of R) console.log('| ' + [r.Q, r.how, r.d, r.off.toFixed(2), r.on.toFixed(2), r.t.toFixed(2)].join(' | ') + ' |');
  const m = k => (R.reduce((s, r) => s + Math.abs(r[k] - r.t), 0) / R.length).toFixed(2); console.log('\nMean size of the error over the ' + R.length + ' cases: off ' + m('off') + ' s, on ' + m('on') + ' s');
})().catch(e => { console.error(e); process.exit(1); });
