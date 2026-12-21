// def-body-case.js (P1, switch defOwnBody): the staged case "a defender beaten by a step".
// The bot defender stands on his guard spot in front of you holding the ball (practice, no rules). You sprint for 1.0 s
// at 70° (and 35°) off the line to him, then jogs 1.0 s at 90° (no sprint), where he can stay square and slide. Pokes are off (defPokeReach 0) so only the feet count. Printed per case: how far each man
// got along your run, how far ahead you were, the defender's time to 1 m along it and his top speed in that second.
// Cases vary the defender's own quickness, speed and perimeter defence, with the switch off and on.
//   node tools/def-body-case.js
'use strict';
const { createContext } = require('../sim/context');
const CASES = [
  ['off, default (q75, speed 7.0, perim 50)', 0, {}],
  ['off, quickness 50', 0, { q: 50 }],
  ['off, quickness 99', 0, { q: 99 }],
  ['off, perimeter 99', 0, { perim: 99 }],
  ['on, default (q75, speed 7.0, perim 50)', 1, {}],
  ['on, quickness 50', 1, { q: 50 }],
  ['on, quickness 99', 1, { q: 99 }],
  ['on, perimeter 0', 1, { perim: 0 }],
  ['on, perimeter 99', 1, { perim: 99 }],
  ['on, speed 6.0 m/s', 1, { speed: 6.0 }],
  ['on, speed 8.0 m/s', 1, { speed: 8.0 }],
  ['on, start slider 30 (= old defAccel)', 1, { start: 30 }],
];
(async () => {
  for (const [ang, spr] of [[70, true], [35, true], [90, false]]) {
    console.log('\nDrive at ' + ang + '° off the line to the defender, 1.0 s, ' + (spr ? 'sprint held' : 'no sprint (a jog: he can stay square and slide)'));
    console.log('| case | you ran (m) | defender went (m) | you ahead by (m) | defender to 1 m (s) | defender top speed (m/s) | square (s) |');
    console.log('|---|---|---|---|---|---|---|');
    for (const [name, on, o] of CASES) {
      const g = await createContext({ seed: 1, settings: { defOn: true } });
      const r = JSON.parse(g.run(`(() => {
        const D = window.__demo; __reseed();
        P.defOwnBody = ${on}; P.defPokeReach = 0; P.botSteal = 0; P.fatigueOn = 0;
        ${o.start ? 'P.defStartAccel = ' + o.start + ';' : ''}
        ${o.perim != null ? 'P.defPerim = ' + o.perim + ';' : ''}
        const k = CTX.dfn.kit.off;
        ${o.q != null ? 'k.accel = 38 + (' + o.q + ' - 75) / 2.4;' : ''}
        ${o.speed != null ? 'k.sprintSpeed = ' + o.speed + ';' : ''}
        if (!P.defOn) D.defSetOn(true, true);
        D.recallBall(); D.sim(240, 0, 0);
        const P0 = { ...D.playerBody.translation() }, D0 = { ...D.defBody.translation() };
        const lx = D0.x - P0.x, lz = D0.z - P0.z, l = Math.hypot(lx, lz), a = ${ang} * Math.PI / 180;
        const ux = (lx * Math.cos(a) - lz * Math.sin(a)) / l, uz = (lx * Math.sin(a) + lz * Math.cos(a)) / l;
        const yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx, sx = ux * rx + uz * rz, sy = ux * fx + uz * fz;
        let t1 = null, top = 0, prev = { ...D0 }, sq = 0;
        for (let i = 1; i <= P.hz; i++) {
          D.sim(1, sx, sy, null, { sprint: ${spr} });
          const t = D.defBody.translation(), dd = (t.x - D0.x) * ux + (t.z - D0.z) * uz;
          top = Math.max(top, Math.hypot(t.x - prev.x, t.z - prev.z) * P.hz); prev = { ...t };
          if (t1 === null && dd >= 1) t1 = i / P.hz;
          if (def.stance !== 'open') sq++;
        }
        const p = D.playerBody.translation(), t = D.defBody.translation();
        const yr = (p.x - P0.x) * ux + (p.z - P0.z) * uz, dr = (t.x - D0.x) * ux + (t.z - D0.z) * uz;
        return JSON.stringify({ yr, dr, t1, top, gap: l, sq: sq / P.hz });
      })()`));
      console.log('| ' + name + ' | ' + r.yr.toFixed(2) + ' | ' + r.dr.toFixed(2) + ' | ' + (r.yr - r.dr).toFixed(2) + ' | ' + (r.t1 === null ? '>1.0' : r.t1.toFixed(3)) + ' | ' + r.top.toFixed(2) + ' | ' + r.sq.toFixed(2) + ' |');
    }
  }
})();
