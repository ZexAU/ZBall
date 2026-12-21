// def-slide-case.js (P1, switch defOwnBody): a person defending holds the stick full sideways for 2 s with L2 (the slide) and without it.
// Printed: his top speed while still square, how long he stays square, his time to 0.25 m and 1 m from standing (no reaction in it), and how far he got in the first second. Perimeter 0, 50, 99, switch off and on.
//   node tools/def-slide-case.js
'use strict';
const { createContext } = require('../sim/context');
(async () => {
  console.log('| case | stance | top slide speed while square (m/s) | time square (s) | first 0.25 m (s) | first 1 m (s) | in the first second (m) |'); console.log('|---|---|---|---|---|---|---|');
  for (const [name, on, perim, q, l2] of [['off, perim 50',0,50,75,1],['off, perim 0',0,0,75,1],['off, perim 99',0,99,75,1],['on, perim 50',1,50,75,1],['on, perim 0',1,0,75,1],['on, perim 99',1,99,75,1],['off, no L2, perim 99',0,99,75,0],['on, no L2 (bot-like), perim 99',1,99,75,0],['on, no L2, perim 0',1,0,75,0],['off, no L2, quickness 50',0,50,50,0],['on, no L2, quickness 50',1,50,50,0],['on, no L2, quickness 99',1,50,99,0]]) {
    const g = await createContext({ seed: 1, settings: { defOn: true } });
    const r = g.run(`(() => { const D = window.__demo; __reseed(); P.defOwnBody=${on}; P.defPokeReach=0; P.botSteal=0; P.fatigueOn=0; P.defPerim=${perim}; CTX.dfn.kit.off.accel = 38 + (${q} - 75) / 2.4;
      if (!P.defOn) D.defSetOn(true, true); D.recallBall(); D.sim(240,0,0);
      const dfn = CTX.dfn, b0 = dfn.bot; const INP = { x: 0, y: 0, protect: ${l2} ? true : false, sprint: false };
      def.input = INP;
      for (let i = 0; i < 30; i++) { def.input = INP; D.sim(1,0,0); }
      const p = D.playerBody.translation(), t = D.defBody.translation(), lx = t.x - p.x, lz = t.z - p.z, l = Math.hypot(lx, lz), ux = -lz / l, uz = lx / l;
      const yaw = D.camYaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx; INP.x = ux * rx + uz * rz; INP.y = ux * fx + uz * fz;
      let top = 0, sq = 0, prev = { ...t }, t1 = null, t25 = null, d1s = null; const s0 = { ...t };
      for (let i = 0; i < 240; i++) { def.input = INP; D.sim(1,0,0); const n = D.defBody.translation(), v = Math.hypot(n.x - prev.x, n.z - prev.z) * P.hz; prev = { ...n }; if (def.stance !== 'open') { sq++; top = Math.max(top, v); } const dd = Math.hypot(n.x - s0.x, n.z - s0.z); if (t25 === null && dd >= 0.25) t25 = (i + 1) / P.hz; if (t1 === null && dd >= 1) t1 = (i + 1) / P.hz; if (i + 1 === P.hz) d1s = dd; }
      return JSON.stringify({ top, sq: sq / P.hz, t1, t25, d1s }); })()`);
    const o = JSON.parse(r); console.log('| ' + name + ' | ' + (l2 ? 'L2' : 'stick only') + ' | ' + o.top.toFixed(2) + ' | ' + o.sq.toFixed(2) + ' | ' + o.t25.toFixed(3) + ' | ' + o.t1.toFixed(3) + ' | ' + o.d1s.toFixed(2) + ' |');
  }
})();
