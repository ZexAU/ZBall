// blow-by.js (I3): the first step. A bot defender guards a dribbler who stands, then sprints past his right side. How far ahead is the dribbler
// 1.0 s later (along his run), and does the defender stay level? Varies the defender's own speed, his quickness (kit accel), perimeter defence, and the defAccel slider.
//   node blow-by.js <unpacked game folder>
'use strict';
const path = require('path'), ZB = path.resolve(process.argv[2] || '.');
const { createContext } = require(path.join(ZB, 'sim/context'));
const STAGE = (c) => `(() => { const c = ${JSON.stringify(c)};
  P.rulesMode = 'half'; P.gameMinutes = 30; P.shotClock = 0; P.finishOn = false; P.botSteal = 0; P.defPokeReach = 0; P.dribbleTouch = 0;
  Object.assign(P, c.set || {});
  const D = window.__demo, NO = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  const play = (n, pad) => { for (let i = 0; i < n; i++) D.play(1, { ...NO, ...pad }); };
  defSetOn(true, true); D.rulesStart(); rules.inbound = null; play(5);
  if (CTX.dfn && CTX.dfn.kit && CTX.dfn.kit.off) Object.assign(CTX.dfn.kit.off, c.kit || {});
  playerBody.setTranslation({ x: 5, y: playerBody.translation().y, z: 0 }, true); pl.vx = pl.vz = 0; ctl.state = 'free'; setState('held', 'staged'); rules.phase = 'live'; play(5); play(30, { y: 0.3 }); play(150);
  const p0 = playerBody.translation(), t0 = defBody.translation(), gx = t0.x - p0.x, gz = t0.z - p0.z, gl = Math.hypot(gx, gz);
  // run: past the defender's side, 40 degrees off the line to him, at a sprint, in camera terms the stick is turned so the world direction is that
  const a = Math.atan2(gx, gz) + c.ang * Math.PI / 180, wx = Math.sin(a), wz = Math.cos(a);
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx; const sx = wx * rx + wz * rz, sy = wx * fx + wz * fz;
  let lead = null, maxSep = 0;
  for (let k = 0; k < 1.0 * P.hz; k++) { play(1, { x: sx, y: sy, sprint: true }); }
  const p = playerBody.translation(), t = defBody.translation();
  const along = (q) => (q.x - p0.x) * wx + (q.z - p0.z) * wz;
  return { guard: +gl.toFixed(2), ran: +along(p).toFixed(2), defAlong: +along(t).toFixed(2), ahead: +(along(p) - along(t)).toFixed(2), gap: +Math.hypot(p.x - t.x, p.z - t.z).toFixed(2), defTop: +defTop().toFixed(2), kitAccel: CTX.dfn && CTX.dfn.kit && CTX.dfn.kit.off ? CTX.dfn.kit.off.accel : null };
})()`;
const CASES = [{ name: 'default' }, { name: 'def kit sprint 6.0', kit: { sprintSpeed: 6.0 } }, { name: 'def kit sprint 8.0', kit: { sprintSpeed: 8.0 } },
  { name: 'def kit quickness low (accel 28)', kit: { accel: 28, decel: 37 } }, { name: 'def kit quickness high (accel 48)', kit: { accel: 48, decel: 63 } },
  { name: 'defPerim 0', set: { defPerim: 0 } }, { name: 'defPerim 99', set: { defPerim: 99 } },
  { name: 'slider defAccel 20', set: { defAccel: 20 } }, { name: 'slider defAccel 45', set: { defAccel: 45 } },
  { name: 'attacker quickness 99 (accel 48)', set: { accel: 48, decel: 63 } }, { name: 'attacker speed 8.0', set: { sprintSpeed: 8.0 } }];
(async () => { for (const c0 of CASES) for (const ang of (process.argv[3] || "35").split(",").map(Number)) { const c = { ...c0, ang }; const g = await createContext({ seed: 1, logMax: 1e4, settings: { mateOn: false, defOn: true, rulesMode: 'half' } }); const r = g.run(STAGE(c)); console.log(JSON.stringify({ ...c, ...(typeof r === 'string' ? JSON.parse(r) : r) })); } })();
