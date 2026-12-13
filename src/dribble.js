// dribble.js: Guided dribble: the push that returns the ball to where the hand will be, and near-miss logging (solo dribbling never loses the ball).
'use strict';

// The push: real ballistic maths so the bounce returns to where the hand will be, at hand height.
function dribblePush() {
  const g = P.gravity, r = P.ballRadius, e = Math.max(0.2, P.restitution);
  movePushed();                                              // a dribble move: the ball now goes to the catching hand
  const b = ballBody.translation(), p = playerBody.translation();
  const hand = anchorWorld(playerDribbleAnchor(), p, pl.yaw);
  const h = Math.max(0.01, b.y - r);                         // fall distance to floor contact
  const rise = Math.max(0.05, hand.y - r);                   // rise needed after the bounce
  const vu = Math.sqrt(2 * g * rise) * P.dribbleReturn;      // speed needed leaving the floor
  const vimp = vu / e;                                       // speed needed arriving at the floor
  const vd = Math.sqrt(Math.max(0, vimp * vimp - 2 * g * h)); // downward push
  const tDown = (Math.sqrt(vd * vd + 2 * g * h) - vd) / g;
  const disc = Math.max(0, vu * vu - 2 * g * rise);
  const tUp = (vu - Math.sqrt(disc)) / g;
  const T = Math.max(0.1, tDown + tUp);
  // aim at where the hand will be when the ball comes back up
  const fx = hand.x + pl.vx * T, fz = hand.z + pl.vz * T;
  const vx = pl.vx + ((fx - b.x) / T - pl.vx) * P.dribbleSteer;
  const vz = pl.vz + ((fz - b.z) / T - pl.vz) * P.dribbleSteer;
  ballBody.setLinvel({ x: vx, y: -vd, z: vz }, true);
  // rolling-matched spin so the floor's friction doesn't steal the ball's travel at the bounce
  ballBody.setAngvel({ x: vz / r, y: 0, z: -vx / r }, true);
  if (ctl.lastPush) ctl.periods.push(simTime - ctl.lastPush);
  ctl.lastPush = simTime; ctl.pushes++; ctl.phase = 'flight'; ctl.bounced = false; ctl.t = 0;
  if (ctl.periods.length) ctl.rhythm = 1 / (ctl.periods.reduce((a, c) => a + c, 0) / ctl.periods.length);
  if (ctl.pushes % 10 === 0) {
    log('DRIBBLE', ctl.pushes + ' dribbles, ' + ctl.rhythm.toFixed(2) + ' bounces/s, worst hand miss ' + ctl.maxMiss.toFixed(2) + ' m, near-misses so far ' + (ctl.nearMisses || 0) + ', push ' + vd.toFixed(2) + ' m/s');
    ctl.periods = []; ctl.maxMiss = 0;
  }
}
// Solo dribbling never loses the ball (design rule): a drift that would have been a loss is
// logged as a near-miss and the hand recovers it. Only knockLoose() takes the ball away.
function nearMiss(why) {
  ctl.nearMisses = (ctl.nearMisses || 0) + 1;
  log('NEAR', 'Dribble near-miss #' + ctl.nearMisses + ': ' + why + ' (recovered)');
}
