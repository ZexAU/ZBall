// off-body-case.js (P1, sub-switch offOwnBody): a person playing the 2v2 player off the ball (offPadStep, src/teammate.js) pushes
// the stick full and sprints from a standstill, then the bot team-mate runs from a standstill. Printed: speed after 0.1, 0.5, 1.0 s, switch off (0) and on (1).
//   node tools/off-body-case.js
'use strict';
const { createContext } = require('../sim/context');
(async () => { for (const on of [0, 1]) { const g = await createContext({ seed: 1, settings: {} });
  console.log(on, g.run(`(() => { P.defOwnBody = ${on}; P.fatigueOn = 0; mate.vx = mate.vz = 0; mate.jy = 0; const out = []; const inp = { x: 1, y: 0, sprint: true };
    for (let i = 1; i <= 120; i++) { offPadStep(1 / 120, inp); if (i === 12 || i === 60 || i === 120) out.push((i / 120).toFixed(2) + ' s: ' + Math.hypot(mate.vx, mate.vz).toFixed(2) + ' m/s'); } return out.join(', '); })()`)); } })();
// The same for the bot team-mate (src/teammate.js, free play): sent 10 m away at 7 m/s from a standstill.
(async () => { for (const on of [0, 1]) { const g = await createContext({ seed: 1, settings: { mateOn: true } });
  console.log('bot team-mate', on, g.run(`(() => { P.defOwnBody = ${on}; P.fatigueOn = 0; P.mateSpeed = 7; if (!P.mateOn) mateSetOn(true, true); const D = window.__demo; D.sim(60, 0, 0);
    mate.vx = mate.vz = 0; mate.wait = 0; mate.wx = mate.x + (mate.x > 0 ? -10 : 10); mate.wz = mate.z; const out = [];
    for (let i = 1; i <= 120; i++) { D.sim(1, 0, 0); mate.wait = 0; if (i === 12 || i === 60 || i === 120) out.push((i / 120).toFixed(2) + ' s: ' + Math.hypot(mate.vx, mate.vz).toFixed(2) + ' m/s'); } return out.join(', '); })()`)); } })();
