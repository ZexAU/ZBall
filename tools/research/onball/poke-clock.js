// poke-clock.js (I3): a man stands beside a dribbler who dribbles on the spot. Does the poke come, and when?
//   node poke-clock.js <unpacked game folder>     one JSON line a case
// Varies: the man's distance from the ball, his build (height, wingspan, perimeter defence), the dribbler's handling, and a front crossover.
'use strict';
const path = require('path'), ZB = path.resolve(process.argv[2] || '.');
const { createContext } = require(path.join(ZB, 'sim/context'));
const STAGE = (c) => `(() => { const c = ${JSON.stringify(c)};
  P.defSpeed = 0; P.defJumps = 'never'; P.oppBot = false; P.closeGuard = 0; P.rulesMode = 'half'; P.gameMinutes = 30; P.shotClock = 0; P.finishOn = false; P.dribbleRoom = 0; P.botSteal = 0;
  Object.assign(P, c.set || {});
  const D = window.__demo, NO = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  let pokes = []; const kl = knockLoose; knockLoose = function (imp, why) { if (ctl.state === 'dribble') pokes.push({ t: simTime, why: String(why).slice(0, 30) }); return kl.apply(this, arguments); };
  const play = (n, pad) => { for (let i = 0; i < n; i++) D.play(1, { ...NO, ...pad }); };
  const put = (x, z) => { defBody.setTranslation({ x, y: defBody.translation().y, z }, true); defBody.setNextKinematicTranslation({ x, y: defBody.translation().y, z }); def.vx = def.vz = 0; };
  defSetOn(true, true); D.rulesStart(); rules.inbound = null; play(5);
  playerBody.setTranslation({ x: 5, y: playerBody.translation().y, z: 0 }, true); pl.vx = pl.vz = 0; put(13, 6); ctl.state = 'free'; setState('held', 'staged'); rules.phase = 'live'; play(5); play(60, { y: 1 }); play(60);
  // the dribble hand's spot, then the man c.d m from it, straight out to that side (beside the bounce, facing it)
  const p = playerBody.translation(), h = plAnchor(playerDribbleAnchor(), p, pl.yaw), ux = h.x - p.x, uz = h.z - p.z, ul = Math.hypot(ux, uz) || 1;
  const sx = -Math.cos(pl.yaw) * stance.hand, sz = Math.sin(pl.yaw) * stance.hand;   // the ball side
  put(h.x + sx * c.d, h.z + sz * c.d); def.yaw = Math.atan2(p.x - (h.x + sx * c.d), p.z - (h.z + sz * c.d));
  pokes = []; const t0 = simTime; let minD = 9, moves = 0;
  for (let k = 0; k < c.secs * P.hz && ctl.state === 'dribble'; k++) {
    if (c.cross && k % 60 === 0 && !ctl.move) { requestMove('cross', 'staged'); moves++; }
    play(1); const b = ballBody.translation(), t = defBody.translation(); minD = Math.min(minD, Math.hypot(b.x - t.x, b.z - t.z));
  }
  return { first: pokes.length ? +(pokes[0].t - t0).toFixed(3) : null, why: pokes.length ? pokes[0].why : '', state: ctl.state, closest: +minD.toFixed(2), moves };
})()`;
const CASES = [];
for (const d of [0.3, 0.45, 0.6, 0.75, 0.9]) CASES.push({ name: 'distance', d, secs: 4 });
const builds = { small: { defHeight: 1.85, defWingspan: 1.93, defPerim: 65 }, big: { defHeight: 2.11, defWingspan: 2.24, defPerim: 40 }, perim0: { defPerim: 0 }, perim99: { defPerim: 99 }, longArms: { defWingspan: 2.40 } };
for (const [k, s] of Object.entries(builds)) CASES.push({ name: 'build ' + k, d: 0.45, secs: 4, set: s });
for (const hd of [40, 75, 99]) CASES.push({ name: 'handling ' + hd + ', crossovers', d: 0.45, secs: 4, cross: true, set: { rateHandle: hd } });
for (const hd of [40, 99]) CASES.push({ name: 'handling ' + hd + ', no move', d: 0.45, secs: 4, set: { rateHandle: hd } });
(async () => { for (const c of CASES) { const g = await createContext({ seed: 1, logMax: 1e4, settings: { mateOn: false, defOn: true, rulesMode: 'half' } }); console.log(JSON.stringify({ ...c, ...(r => typeof r === "string" ? JSON.parse(r) : r)(g.run(STAGE(c))) })); } })();
