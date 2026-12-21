// p6-goaltend.js: P6 (I11), the staged case for the switch goaltend. Free play, one shot from 6 m in front of the rim aimed to go in (the
// game's own test-shot aim, counted as a shot). At one moment of its flight a defender's palm meets the ball from the shooter's side (the
// game's own block bounce, defDeflect), and the case prints what the rule said: rising above the ring, at the top, coming down above the ring,
// coming down but already below the ring's height, coming down above the ring on a path wide of it, and after the ball has touched the
// ring. First the shot untouched, for its result.
//   node tools/p6-goaltend.js [--set goaltend=0]
'use strict';
const { createContext } = require('../sim/context');
const sets = {}; process.argv.forEach((x, i) => { if (x === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = +v; } });
const RUN = (when, long, side) => `(function () {
  Object.assign(P, ${JSON.stringify(sets)}); defSetOn(true, true); mateSetOn(false);
  const H = HOOPS[0], from = { x: H.x - H.s * 6, y: 2.4, z: 0.3 }, r = P.ballRadius;
  setState('free', 'staged goaltend');
  const aim = basketAim(from); aim.x += H.s * ${long}; aim.z += ${side}; aim.long = ${long}; aim.side = ${side}; ballBody.setTranslation(from, true); ballBody.setGravityScale(1, true);
  const sv = shotVelocity(from, aim, { x: 0, y: 0, z: 0 }); ballBody.setLinvel(sv.v, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  ctl.cooldown = P.pickupCooldown; def.ghost = true; defBody.setTranslation({ x: H.x - H.s * 3, y: FEET, z: 4 }, true);
  startShotTrack(from, aim, 'shot');
  const L0 = __log.lines().length; let touched = null, prevVy = sv.v.y, rimAt = null;
  for (let i = 0; i < 3 * P.hz && track; i++) {
    stepPhysics(1 / P.hz);
    if (!track) break;
    const b = ballBody.translation(), v = ballBody.linvel(), above = b.y - r - H.y;
    if (rimAt == null && track.rim) rimAt = i;
    const hit = !touched && (('${when}' === 'rising' && v.y > 0 && above > 0.05) || ('${when}' === 'top' && prevVy > 0 && v.y <= 0) || ('${when}' === 'down' && v.y < 0 && above > 0 && above < 0.25)
      || ('${when}' === 'below' && v.y < 0 && above < 0 && b.y > H.y - 0.05 && Math.hypot(b.x - H.x, b.z - H.z) > H.R + r) || ('${when}' === 'afterRim' && rimAt != null && i > rimAt + 2 && b.y > H.y));
    prevVy = v.y;
    if (hit) {   // the palm from the shooter's side, just in front of the ball
      const dx = from.x - b.x, dz = from.z - b.z, d = Math.hypot(dx, dz) || 1, c = { x: b.x + dx / d * (r + 0.02), y: b.y, z: b.z + dz / d * (r + 0.02) };
      def.yaw = Math.atan2(-dx, -dz); def.vx = def.vy = def.vz = 0;
      touched = { t: (i + 1) / P.hz, y: b.y, vy: v.y, rim: track.rim, board: track.board };
      def.sinceRel = i + 1; defDeflect(b, c, P.defBlockBounce, P.defSwat, true, 0, defArmAt(c.x, 0, c.z, def.yaw));
    }
  }
  while (track) stepPhysics(1 / P.hz);
  const L = __log.lines().slice(L0).filter(l => /MAKE|MISS|GOALTEND|BLOCK:/.test(l)).map(l => l.replace(/^\\s*[\\d.]+s /, '').slice(0, 150));
  return JSON.stringify({ touched, L });
})()`;
(async () => {
  console.log('goaltend = ' + (sets.goaltend === 0 ? 0 : 1));
  const CASES = [['none', 0, 0, 'aimed to go in'], ['rising', 0, 0, 'aimed to go in'], ['top', 0, 0, 'aimed to go in'], ['down', 0, 0, 'aimed to go in'],
    ['down', 0, 0.9, 'aimed 0.9 m wide of the ring'], ['below', -0.6, 0, 'aimed 0.6 m short'], ['afterRim', -0.2, 0, 'aimed at the front of the ring']];
  for (const [w, long, side, what] of CASES) {
    const g = await createContext({ seed: 1, log: true, settings: {} });
    const r = JSON.parse(g.run(RUN(w, long, side)));
    const T = r.touched;
    console.log('\n' + w + ', ' + what + (T ? ': palm meets it ' + (T.t * 1000).toFixed(0) + ' ms after release, ball ' + T.y.toFixed(2) + ' m high, ' + (T.vy > 0 ? 'rising ' : 'falling ') + Math.abs(T.vy).toFixed(2) + ' m/s, rim touches ' + T.rim : w === 'none' ? ': nobody touches it' : ': no touch at that moment'));
    for (const l of r.L) console.log('   ' + l);
  }
})().catch(e => { console.error(e); process.exit(1); });
