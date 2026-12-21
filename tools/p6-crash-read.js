// p6-crash-read.js: P6 (CD1), the staged case for the switch crashRead. Free play, the shooter and one defender. A shot goes up from 2, 4, 5.5
// and 7 m in front of the rim (the game's own aim), the defender either 1 m in front of the shooter (a closeout) or 1.5 m off the rim (sagging),
// and the shooter's choice is asked the way a bot asks it after his release: crashCanGet (src/bot.js); each man starts when he could read the
// flight (crashSeeT) and runs with a real body's first push and top speed. Printed: crash or get back, and why. Run twice: nothing is drawn.
//   node tools/p6-crash-read.js
'use strict';
const { createContext } = require('../sim/context');
const RUN = (d, defAt) => `(function () {
  defSetOn(true, true); mateSetOn(false); setState('free', 'staged crash');
  const H = HOOPS[0], p0 = { x: H.x - H.s * ${d}, z: 0.2 };
  playerBody.setTranslation({ x: p0.x, y: PLFEET, z: p0.z }, true); pl.vx = pl.vz = 0;
  const dz = ${defAt === 'close' ? `{ x: p0.x + H.s * 1.0, z: p0.z }` : `{ x: H.x - H.s * 1.5, z: 0.3 }`};
  defBody.setTranslation({ x: dz.x, y: FEET, z: dz.z }, true); def.vx = def.vz = 0;
  for (let i = 0; i < 2; i++) stepPhysics(1 / P.hz);
  const from = { x: p0.x, y: 2.5, z: p0.z }, aim = basketAim(from), sv = shotVelocity(from, aim, { x: 0, y: 0, z: 0 });
  ballBody.setTranslation(from, true); ballBody.setLinvel(sv.v, true);
  // the likely rebound spot, as rebound() reads it with full reads (iqCrashRead 1, reboundPosition read 1)
  const dx = p0.x - H.x, dzz = p0.z - H.z, dd = Math.hypot(dx, dzz) || 1, ux = dx / dd, uz = dzz / dd, wl = Math.hypot(ux, uz * 0.6) || 1, far = Math.max(1.5, Math.min(3.5, 0.4 * dd));
  const to = { x: H.x + ux / wl * far, z: H.z - uz * 0.6 / wl * far };
  const dd2 = defBody.translation(), c = crashCanGet(to, simTime + crashSeeT(CTX.att), [{ q: CTX.dfn, x: dd2.x, z: dd2.z }]);
  return JSON.stringify({ go: c.go, why: c.why, spot: Math.hypot(to.x - H.x, to.z - H.z).toFixed(1) });
})()`;
(async () => {
  for (const run of [1, 2]) {
    console.log('run ' + run);
    for (const defAt of ['close', 'sag']) for (const d of [2, 4, 5.5, 7]) {
      const g = await createContext({ seed: 1, log: false, settings: {} });
      const r = JSON.parse(g.run(RUN(d, defAt)));
      console.log('  shot from ' + String(d).padEnd(3) + ' m, defender ' + (defAt === 'close' ? 'closing out' : 'sagging   ') + ', rebound spot ' + r.spot + ' m off the rim: ' + (r.go ? 'CRASHES' : 'gets back') + r.why);
    }
  }
})().catch(e => { console.error(e); process.exit(1); });
