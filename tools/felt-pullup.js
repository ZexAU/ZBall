// felt-pullup.js: round 3, job 6 part b, the staged case. One man alone runs (toward the ring, away from it or across), and tilts the
// right stick out of the run for a jump shot. Printed: his speed step by step from the tilt to the floor's edge, the hardest he is braked
// (a body brakes at 6 to 8.5 m/s2, Harper 2022), and how fast he drifts in the air.
//   node tools/felt-pullup.js [--set key=value,...]
'use strict';
const { createContext } = require('../sim/context');
const i = process.argv.indexOf('--set'), SETS = {}; if (i > 0) for (const kv of process.argv[i + 1].split(',')) { const [k, v] = kv.split('='); SETS[k] = isNaN(+v) ? v : +v; }
const RUN = c => `(function () {
  const c = ${JSON.stringify(c)}; defSetOn(false, true); mateSetOn(false); if (c.quick) P.accel = 38 + (c.quick - 75) / 2.4;
  const rest = { x: 0, y: 0 }, pad = (o, up, sprint) => ({ x: o.x, y: o.y, sprint: !!sprint, protect: false, rs: { x: 0, y: up ? 1 : 0, m: up ? 1 : 0 } });
  const step = p => window.__demo.control(1, p), H = HOOPS[0], out = -H.s, u = { toward: { x: -out, z: 0 }, away: { x: out, z: 0 }, side: { x: 0, z: 1 } }[c.dir];
  const x0 = H.x + out * 7 - u.x * 4, z0 = -u.z * 4;
  playerBody.setTranslation({ x: x0, y: PLFEET, z: z0 }, true); pl.vx = pl.vz = pl.vy = 0; pl.yaw = Math.atan2(-out, 0);
  setState('free', 'reset'); ctl.cooldown = 0; ballBody.setTranslation({ x: x0, y: 1.0, z: z0 }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  for (let n = 0; n < 280; n++) step(pad(rest));
  const s = botStick(u.x, u.z), k = c.pace, go = { x: s.x * k, y: s.y * k };
  for (let n = 0; n < 600; n++) { const p = playerBody.translation(); if (Math.hypot(p.x - x0, p.z - z0) >= 4) break; step(pad(go, false, c.sprint)); }
  const v = [Math.hypot(pl.vx, pl.vz)]; let n = 0, most = 0, up = -1;
  for (; n < 60; n++) { step(pad(go, true, c.sprint)); const w = Math.hypot(pl.vx, pl.vz); if (up < 0) most = Math.max(most, (v[v.length - 1] - w) * P.hz); v.push(w); if (up < 0 && !pl.grounded) up = n + 1; if (up > 0 && n > up + 3) break; }
  return JSON.stringify({ v, most, up: up / P.hz, air: v[v.length - 1], fin: pl.finGather ? pl.finGather.kind : null });
})()`;
(async () => {
  console.log('| He runs | Speed at the tilt | On the floor after it, ms | Speed at 25 / 50 / 75 ms | Hardest braking, m/s2 | Speed in the air |\n|---|---:|---:|---|---:|---:|');
  for (const c of [{ dir: 'toward', pace: 0.6 }, { dir: 'toward', pace: 1 }, { dir: 'away', pace: 1 }, { dir: 'side', pace: 1 }, { dir: 'side', pace: 1, sprint: 1 }, { dir: 'away', pace: 1, sprint: 1 }]) {
    const g = await createContext({ seed: 1, log: true, settings: SETS }), r = JSON.parse(g.run(RUN(c)));
    console.log('| ' + [c.dir + (c.sprint ? ', sprint' : c.pace < 1 ? ', jog' : ', full stick'), r.v[0].toFixed(1), (r.up * 1000).toFixed(0), [3, 6, 9].map(n => r.v[n] === undefined ? '' : r.v[n].toFixed(1)).join(' / '), r.most.toFixed(0), r.fin || r.air.toFixed(2)].join(' | ') + ' |');
  }
})().catch(e => { console.error(e); process.exit(1); });
