// rim-help-case.js: the staged case for round 3's defShotSee. One floor, the same every time: the man with the ball has beaten his guard and runs at the rim, his four team-mates stand on
// the arc and in the corners, each with his man on him. Each of the four is asked, N times (other places drawn each time), where he goes: does anybody step in front of the run?
//   node tools/rim-help-case.js [--set k=v,k=v] [--n 60]
'use strict';
const { createContext } = require('../sim/context'), a = process.argv.slice(2), opt = (k, d) => a.includes(k) ? a[a.indexOf(k) + 1] : d;
const set = Object.fromEntries(opt('--set', '').split(',').filter(Boolean).map(s => { const [k, v] = s.split('='); return [k, +v]; })), N = +opt('--n', 60);
const JS = `(() => { P.oppIQ = 100; P.explore = 0; fiveWatch(); __reseed(); const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  let n = 0; while (!(ctl.state === 'dribble' && !rules.inbound && !ctl.pending && rules.phase === 'live') && n++ < 6000) __demo.play(1, pad);
  const A = CTX.att, H = attacks(A.team), out = -H.s, at = (d, deg) => ({ x: H.x + out * d * Math.cos(deg * Math.PI / 180), z: d * Math.sin(deg * Math.PI / 180) });
  const put = (p, q, vx = 0, vz = 0) => { if (p === CTX.att) { const y = playerBody.translation().y; playerBody.setTranslation({ x: q.x, y, z: q.z }, true); pl.vx = vx; pl.vz = vz; } else if (p === CTX.dfn) { const y = defBody.translation().y; defBody.setTranslation({ x: q.x, y, z: q.z }, true); def.vx = vx; def.vz = vz; } else { const o = p === CTX.off ? mate : p.h; o.x = q.x; o.z = q.z; o.vx = vx; o.vz = vz; } };
  const mates = players.filter(q => playerOn(q) && q.team === A.team && q !== A), spots = [at(7.6, 55), at(7.6, -55), { x: H.x + out * 0.9, z: 6.7 }, { x: H.x + out * 0.9, z: -6.7 }], R = [];
  for (const d of [9, 7.5, 6]) {
    const c = at(d, 0), res = {}; let any = 0;
    for (let i = 0; i < ${N}; i++) {
      put(A, c, -out * 5, 0); put(CTX.dfn, { x: c.x + out * 1, z: 0.3 }, -out * 4.5, 0); ballBody.setTranslation({ x: c.x - out * 0.4, y: 0.8, z: 0.3 }, true);
      mates.forEach((q, j) => { const s = spots[j], g = guardOf(q), dx = H.x - s.x, dz = H.z - s.z, l = Math.hypot(dx, dz); put(q, s); put(g, { x: s.x + dx / l * 1.4, z: s.z + dz / l * 1.4 }); g.od = null; g.odEx = null; g.odSw = simTime; });
      OD.hist = []; OD.t = -1; offDefSeen(0); let hit = false;
      mates.forEach((q, j) => { const g = guardOf(q), was = offDefSwitch; window.offDefSwitch = () => {}; offDefOpenThink(g); window.offDefSwitch = was; const o = g.od && g.od.g, name = j < 2 ? 'wing man' : 'corner man', k = res[name] = res[name] || { n: 0, front: 0 }; g.od = null; k.n++;
        if (o && Math.abs(o.z) < 1.2 && (o.x - H.x) * out < d - 0.6 && (o.x - H.x) * out > -0.5) { k.front++; hit = true; } });
      if (hit) any++;
    }
    R.push({ from: d, any: any / ${N}, wing: res['wing man'].front / res['wing man'].n, corner: res['corner man'].front / res['corner man'].n });
  } return JSON.stringify(R); })()`;
(async () => { const g = await createContext({ seed: 31, log: false, settings: { ...set, fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', explore: 0, oppIQ: 100 } });
  const pc = v => Math.round(100 * v) + '%'; console.log('runner from | somebody steps in front | each wing defender | each corner defender   ' + JSON.stringify(set)); for (const r of JSON.parse(g.run(JS))) console.log(r.from + ' m | ' + pc(r.any) + ' | ' + pc(r.wing) + ' | ' + pc(r.corner)); })();
