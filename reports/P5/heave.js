// heave.js: P5, the release physics from 7, 10, 14 and 19 m straight on, releases -60 to +60 ms from the green centre, rating 75, open. node reports/P5/heave.js
const { createContext } = require('../../sim/context');
(async () => { const g = await createContext({ seed: 1, log: false });
console.log(g.run(`(() => { if (def.on) defSetOn(false, true); const H = HOOPS[0]; const out = [];
for (const d of [7, 10, 14, 19]) { let n = 0, m = 0; for (let ms = -60; ms <= 60; ms += 4) { const from = { x: H.x - d, y: 3.35, z: H.z }, aim = { x: H.x + P.shotAimDepth, y: H.y, z: H.z, h: H };
 if (ctl.state !== 'free') setState('free', 's'); ctl.cooldown = 1e9; mate.cooldown = 1e9; ballBody.setTranslation(from, true); ballBody.setGravityScale(1, true);
 const v = shotPhysRelease(shotVelocity(from, aim, { x: 0, y: 0, z: 0 }).v, { speed: P.shotPhysTimeSpeed * ms / 1000, arc: 0, side: 0, carry: null }); ballBody.setLinvel(v, true);
 const vh = Math.hypot(v.x, v.z); ballBody.setAngvel({ x: -(v.z / vh) * P.shotSpin, y: 0, z: (v.x / vh) * P.shotSpin }, true); Object.assign(ballState, { peak: null, bounces: 0, rising: false });
 const m0 = score.makes; startShotTrack(from, aim, 'test'); for (let k = 0; track && k < 1500; k++) stepPhysics(1 / P.hz); if (track) endShot(false, 't'); __log.clear(); n++; if (score.makes > m0) m++; }
 out.push(d + ' m: ' + m + ' of ' + n + ' releases from -60 to +60 ms go in'); } return out.join('\\n'); })()`)); })();
