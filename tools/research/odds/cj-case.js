// cj-case.js (brief I9): CJ's case in closed form, the way passClear, meetPlan and icPassSafety work it out now.
//   node cj-case.js
// A chest pass from (0,0) to a receiver standing D m away along x. One defender starts 3 m off the line at the middle of the pass,
// already running at the line at u0 m/s. The ball: the game's pass speed (13 m/s, flown a little slower along the floor as
// fivePassRead flies it: /1.04), let go after the wind-up (0.07 s). The defender: from the moment the wind-up begins he needs his
// reaction (the "read") before he changes his run; then he speeds up at his acceleration to his top speed (icArrive's sum); he has
// the ball once it is within his grab (hand reach out from his centre); not in the first 0.25 s of the flight (defPassGrace).
// Margin = how many seconds the defender's grab is late to the best point of the ball's path (below 0: he is there first).
// The defenders below are ILLUSTRATION, not sourced ratings (that is I6's work): they show what each body number does to the margin.
// No engine, no dice: the same numbers in give the same margin out.
'use strict';
const WINDUP = 0.07, GRACE = 0.25, FLAT = 1.04;
function arrive(a, px, pz) {   // icArrive (src/intercept.js) with a start lag: time for the body to get within grab of a point
  const dx = px - a.x, dz = pz - a.z, dist = Math.hypot(dx, dz), d = Math.max(0, dist - a.grab); if (d <= 0) return a.lag;
  const ux = dx / dist, uz = dz / dist, u0 = a.vx * ux + a.vz * uz, lat = Math.abs(a.vx * -uz + a.vz * ux), A = a.accel, V = a.top, u = Math.min(u0, V);
  const t1 = (V - u) / A, d1 = (u + V) / 2 * t1, t = d <= d1 ? (-u + Math.sqrt(Math.max(0, u * u + 2 * A * d))) / A : t1 + (d - d1) / V;
  return a.lag + t + 0.5 * lat / A;
}
function margin(D, def, passSpeed = 13, u0 = 3, off = 3) {
  const s = passSpeed / FLAT, T = D / s, a = { x: D / 2, z: off, vx: 0, vz: -u0, top: def.top, accel: def.accel, grab: def.grab, lag: def.read };
  // while he has not read it yet he runs on as he was: his place when he starts is where his run has carried him
  a.z = off - u0 * Math.min(def.read, 0.6); a.lag = def.read; let best = 9, at = null;
  for (let u = GRACE; u <= T + 1e-9; u += 0.01) { const x = s * u, m = arrive({ ...a, lag: 0 }, x, 0) + def.read - (WINDUP + u); if (m < best) { best = m; at = x; } }
  return { T: WINDUP + T, m: best, at };
}
// the forecaster's uncertainty: margin -> chance the pass is caught. sigma: s. Spearman et al. (2017) fitted 0.45 s on Premier League passes;
// ZBall's own fit from staged games is in fit.js (it is far smaller: the game has no hidden noise in a body)
// ZBall's own curve, fitted by fit.js on 680 staged passes (P = 1 / (1 + e^-(2.18 + 2.37 m))): the game's defenders start later than this sum assumes
const pGame = m => 1 / (1 + Math.exp(-(2.184 + 2.374 * m)));
const pCatch = (m, sigma) => 1 / (1 + Math.exp(-Math.PI / (Math.sqrt(3) * sigma) * m));
const DEF = {
  'low (slow, short, late)':          { top: 5.0, accel: 24, grab: 0.60, read: 0.30 },
  'game default (defSpeed, defAccel)':{ top: 5.5, accel: 30, grab: 0.75, read: 0.20 },
  'high (fast, long, early)':         { top: 6.5, accel: 34, grab: 0.90, read: 0.15 },
  'high + "interceptor" badge: reads 0.1 s sooner': { top: 6.5, accel: 34, grab: 0.90, read: 0.05 },
  'high + "long arms" badge: grab +0.15 m': { top: 6.5, accel: 34, grab: 1.05, read: 0.15 },
};
const rows = [];
for (const D of [4, 8, 12, 16]) for (const [name, d] of Object.entries(DEF)) {
  const r = margin(D, d);
  rows.push({ D, def: name, flight: +r.T.toFixed(2), margin: +r.m.toFixed(3), at: +r.at.toFixed(1), pCatch_SpearmanSigma: +pCatch(r.m, 0.45).toFixed(2), pCatch_ZBallFit: +pGame(r.m).toFixed(2) });
}
console.log('CJ case: chest pass, defender 3 m off the middle of the line running at it at 3 m/s');
console.table(rows);
// the passer's side: a harder pass (passer rating as ball speed) against the default defender
const P2 = [];
for (const D of [8, 12, 16]) for (const v of [11, 13, 15, 17]) { const r = margin(D, DEF['game default (defSpeed, defAccel)'], v); P2.push({ D, passSpeed: v, margin: +r.m.toFixed(3), pCatch_ZBallFit: +pGame(r.m).toFixed(2) }); }
console.log('the passer: ball speed against the default defender'); console.table(P2);
// how fast the defender is already running at the lane
const P3 = [];
for (const u0 of [0, 2, 4, 6]) for (const D of [8, 12]) { const r = margin(D, DEF['game default (defSpeed, defAccel)'], 13, u0); P3.push({ u0, D, margin: +r.m.toFixed(3) }); }
console.log('his run at the lane when the wind-up begins'); console.table(P3);
module.exports = { margin, pCatch, arrive };
