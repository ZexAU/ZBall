// M36 line 4: a scripted hold. Half court, rules on, 1v1. The away team's controller defends with no input (the defender stands where
// it is). The holder holds the ball (no dribble, no pass, no shot) and only pivots with a light stick touch away from the defender,
// so the distance goes past closeGuardDist (1.8 m): the defender is put 1.5 m away when the hold starts. Prints the distance and the count each half second, and the rules log lines.
// node pivot-away.js close|held   (from the repo root)
const path = require('path');
const { Sim, NEUTRAL } = require(path.resolve('sim/sim'));
(async () => {
  const hc = process.argv[2];
  const sim = await Sim.create({ seed: 1, settings: { rulesMode: 'half', defOn: true, holdCount: hc }, logMax: 1e6 });
  const a = sim.api;
  sim.setController('away', { defends: true, input: () => NEUTRAL });
  let pivotFrom = null, t0 = null;
  sim.setController('home', { input: (s) => {
    if (a.ctl.state !== 'held' || a.rules.phase !== 'live') return NEUTRAL;
    const p = a.playerBody.translation(), d = a.defBody.translation();
    if (t0 === null) {   // the defender put 1.5 m away, on the far side from the basket, at the start of the hold (then it stands)
      t0 = a.time(); const H = s.api.hoopFor ? null : null; const ux = (d.x - p.x) / (Math.hypot(d.x - p.x, d.z - p.z) || 1), uz = (d.z - p.z) / (Math.hypot(d.x - p.x, d.z - p.z) || 1);
      s.run('defBody.setTranslation({ x: ' + (p.x + ux * 1.5) + ', y: defBody.translation().y, z: ' + (p.z + uz * 1.5) + ' }, true); def.vx = def.vz = 0;');
    }
    // a light touch away from the defender, swinging round: it only pivots (docs/rules.md), never starts a dribble
    const ang = Math.atan2(p.z - d.z, p.x - d.x) + 0.6 * Math.sin((a.time() - t0) * 2.0), st = s.stick(Math.cos(ang), Math.sin(ang));
    return { ...NEUTRAL, x: st.x * 0.3, y: st.y * 0.3 };
  } });
  sim.run('rulesStart()');
  const rows = []; let lastPrint = -1, end = null;
  for (let i = 0; i < 120 * 14 && !end; i++) {
    sim.step(1);
    const p = a.playerBody.translation(), d = a.defBody.translation(), dist = Math.hypot(p.x - d.x, p.z - d.z);
    if (t0 !== null && a.time() - lastPrint >= 0.5) { lastPrint = a.time(); rows.push('t ' + (a.time() - t0).toFixed(2) + ' s  ball ' + a.ctl.state + '  defender ' + dist.toFixed(2) + ' m  count ' + a.rules.closeT.toFixed(2) + ' s  phase ' + a.rules.phase); }
    if (t0 !== null && a.rules.phase !== 'live') end = a.time() - t0;
  }
  console.log('holdCount ' + hc + ': ' + (end === null ? 'no call in 14 s' : 'play stopped at ' + end.toFixed(3) + ' s into the hold'));
  console.log(rows.join('\n'));
  console.log(sim.logText().split('\n').filter(l => /RULES/.test(l) && /(count|5 seconds|Closely|travel|pivot)/i.test(l)).slice(0, 12).join('\n'));
})();
