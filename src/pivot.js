// pivot.js: Footwork with a dead ball (rules on): the gather steps after a dribble is picked up, the pivot foot, and
// where the body may go while that foot stays on the floor. src/player.js calls it every step for the player with the
// ball (a person, a bot or the online friend: the same rules for all), src/anim.js draws the planted foot from it.
'use strict';

/* ============================================================
   THE PIVOT FOOT
   A dribble that is picked up is dead (src/handling.js). From then until the ball leaves the hands:

   1. THE GATHER. Picked up on the move, the handler has two steps to stop. The stick still steers the first one; the
      foot it lands on is the pivot foot. The second is the stopping step: the feet brake and the stick waits.
      Picked up standing, or landed from a jump (a jump stop), both feet are down together and either may be the pivot:
      the first step picks it (the foot you do not step with stays), or P.pivotFootPick fixes it. Until then the body
      may square up or turn where it stands.
   2. THE PIVOT. The pivot foot stays where it is (ctl.pivot.x, z). The stick steps with the free foot, and the body
      goes with it: the body stays between pivotMin and P.pivotRadius of the planted foot (a full stride of the free
      foot), and on the free foot's side of it, give or take P.pivotCross (a crossover step). A turn of the body is a
      turn on the planted foot: the body swings round it by the angle it turned, no faster than a step moves it, so a
      wide stance turns slower than feet together (L2, the protect stance, is a reverse pivot away from the defender).
   3. TRAVELLING. The stick can never lift the pivot foot: the step stops at full stride. Jumping lifts it, and coming
      down with the ball still in the hands is a travel (src/player.js, rulesTravel).

   All of it is positions and footfalls, no dice (design principle 9). Feet: +1 right, -1 left, like stance.hand.
   ============================================================ */
const FOOT_NAME = { '-1': 'left', '1': 'right' };
const pivotMin = () => 0.1 * plScale();           // the body can't stand on its own pivot foot
const pivotMax = () => Math.max(pivotMin(), P.pivotRadius * plScale());
const pivotHalfStance = () => 0.16 * plScale();   // standing: each foot this far either side of the body
// The length of one step at a speed (m): the same stride the drawn legs use (src/anim.js), so the footfalls match them.
const stepLength = sp => Math.max(0.25, 0.45 + 0.24 * sp) * plScale();

// FOOTFALLS: the sim's own count of steps, from the distance covered on the floor. Returns the foot that came down
// this step (+1 right, -1 left) or 0. This is the foot plant timing the gather is judged by.
function stepFootfall(dt, sp) {
  if (!pl.grounded) return 0;
  pl.stepD = (pl.stepD || 0) + sp * dt;
  if (pl.stepD < stepLength(sp)) return 0;
  pl.stepD = 0; pl.stepFoot = -(pl.stepFoot || 1);
  return pl.stepFoot;
}

// One step of dead-ball footwork for the player with the ball, on the floor. landed: the foot that came down this
// step (stepFootfall). Returns the stick the legs may act on and their top speed.
function pivotStep(sp, wx, wz, top, landed) {
  const still = { wx: 0, wz: 0, top };
  if (!ctl.pivot) {
    let g = ctl.gather;
    if (!g) {
      g = ctl.gather = { sp, first: 0, x: 0, z: 0, jump: false };
      if (sp >= 0.4) log('RULES', 'Gather at ' + sp.toFixed(2) + ' m/s: two steps to stop. The stick steers the first, and the foot it lands on is the pivot foot');
    }
    if (sp < 0.4) { pivotSet(g); return still; }
    if (g.jump || g.first || ctl.pending) return still;          // a jump stop, or the second step: the feet brake
    if (landed) {
      const p = playerBody.translation(), ux = pl.vx / sp, uz = pl.vz / sp;   // the foot lands beside the line of travel
      g.first = landed; g.x = p.x - uz * landed * 0.1 * plScale(); g.z = p.z + ux * landed * 0.1 * plScale();
      log('RULES', 'First step of the gather: the ' + FOOT_NAME[landed] + ' foot is down at ' + g.x.toFixed(2) + ', ' + g.z.toFixed(2) + ' and is the pivot foot. One more step, to stop');
      return still;
    }
    return { wx, wz, top: Math.min(top, g.sp) };                 // the first step: the stick still steers it
  }
  if (ctl.pending) return still;                                 // passing or shooting: the feet are set
  if (!ctl.pivot.foot) {                                         // both feet down: the first step picks the pivot foot
    if (Math.hypot(wx, wz) < 0.3) return still;
    pivotChoose(wx, wz, 'stepped');
  }
  return { wx, wz, top: Math.min(top, P.pivotStepSpeed) };
}

// The feet have stopped: the pivot foot is the first one down in the gather. Both down together (standing, or a jump
// stop): either foot, picked by the first step or by P.pivotFootPick.
function pivotSet(g) {
  const p = playerBody.translation();
  ctl.gather = null;
  if (!g.first) {
    ctl.pivot = { foot: 0, x: p.x, z: p.z };
    const pick = P.pivotFootPick === 'left' ? -1 : P.pivotFootPick === 'right' ? 1 : 0;
    if (pick) return pivotChoose(0, 0, 'set in the tuning panel', pick);
    log('RULES', 'Both feet down together at ' + p.x.toFixed(2) + ', ' + p.z.toFixed(2) + (g.jump ? ' (a jump stop)' : '') + ': either foot can be the pivot. The foot you do not step with stays');
    return;
  }
  // the first foot down, brought within a stride of where the body stopped and onto its own side of the hips
  const s = plScale(), rx = -Math.cos(pl.yaw), rz = Math.sin(pl.yaw);
  let dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz);
  if (d < pivotMin()) { dx = rx * g.first * pivotHalfStance(); dz = rz * g.first * pivotHalfStance(); }
  else if (d > pivotMax()) { dx *= pivotMax() / d; dz *= pivotMax() / d; }
  const short = -P.pivotCross * s - (dx * rx + dz * rz) * g.first;
  if (short > 0) { dx += rx * g.first * short; dz += rz * g.first * short; }
  ctl.pivot = { foot: g.first, x: p.x + dx, z: p.z + dz, yaw: pl.yaw };
  log('RULES', 'Pivot foot down: the ' + FOOT_NAME[g.first] + ' foot at ' + ctl.pivot.x.toFixed(2) + ', ' + ctl.pivot.z.toFixed(2) + ' (the first foot down after the gather). The stick steps with the ' + FOOT_NAME[-g.first] + ' foot, up to ' + pivotMax().toFixed(2) + ' m');
}

// Both feet are down and one has to become the pivot. A step to one side is taken with that side's foot, so the other
// stays; a step straight ahead or back is taken with the ball-side foot. foot: a fixed choice (P.pivotFootPick).
function pivotChoose(wx, wz, why, foot) {
  const p = playerBody.translation(), rx = -Math.cos(pl.yaw), rz = Math.sin(pl.yaw), tilt = Math.hypot(wx, wz);
  if (!foot) {
    const pick = P.pivotFootPick === 'left' ? -1 : P.pivotFootPick === 'right' ? 1 : 0;
    const lat = tilt > 1e-6 ? (wx * rx + wz * rz) / tilt : 0;
    foot = pick || -(Math.abs(lat) > 0.3 ? Math.sign(lat) : stance.hand);
  }
  ctl.pivot = { foot, x: p.x + rx * foot * pivotHalfStance(), z: p.z + rz * foot * pivotHalfStance(), yaw: pl.yaw };
  log('RULES', 'Pivot foot: the ' + FOOT_NAME[foot] + ' foot at ' + ctl.pivot.x.toFixed(2) + ', ' + ctl.pivot.z.toFixed(2) + ' (' + why + '). The stick steps with the ' + FOOT_NAME[-foot] + ' foot, up to ' + pivotMax().toFixed(2) + ' m');
}

// Where the body may be while the pivot foot stays down: the nearest allowed spot to n ({ x, z }).
function pivotClamp(n) {
  const pv = ctl.pivot;
  if (!pv || !pv.foot) return n;
  const s = plScale(), lo = pivotMin(), hi = pivotMax(), rx = -Math.cos(pl.yaw), rz = Math.sin(pl.yaw);
  let dx = n.x - pv.x, dz = n.z - pv.z;
  const ring = () => {
    const d = Math.hypot(dx, dz);
    if (d < 1e-6) { dx = -rx * pv.foot * lo; dz = -rz * pv.foot * lo; }
    else if (d > hi) { dx *= hi / d; dz *= hi / d; }
    else if (d < lo) { dx *= lo / d; dz *= lo / d; }
  };
  ring();
  // the pivot foot stays on its own side of the hips: the body may lean across it by a crossover step, no more
  const over = (dx * rx + dz * rz) * pv.foot - P.pivotCross * s;
  if (over > 0) { dx -= rx * pv.foot * over; dz -= rz * pv.foot * over; ring(); }
  return { x: pv.x + dx, z: pv.z + dz };
}

// TURNING ON THE PIVOT FOOT. The body is rigid over its planted foot, so turning it by an angle carries it round the
// foot by the same angle. pivotTurnCap limits a turn to what the legs can do (the body moves round the foot at
// pivotStepSpeed at most); pivotSwing returns where that turn puts the body (p: where it is now).
function pivotTurnCap(from, to, dt) {
  const pv = ctl.pivot, p = playerBody.translation(), d = Math.max(pivotMin(), Math.hypot(p.x - pv.x, p.z - pv.z));
  const most = P.pivotStepSpeed / d * dt, a = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.max(-most, Math.min(most, a));
}
function pivotSwing(p) {
  const pv = ctl.pivot, a = Math.atan2(Math.sin(pl.yaw - pv.yaw), Math.cos(pl.yaw - pv.yaw));
  pv.yaw = pl.yaw;
  if (Math.abs(a) < 1e-9) return { x: p.x, z: p.z };
  const dx = p.x - pv.x, dz = p.z - pv.z, c = Math.cos(a), s = Math.sin(a);
  return { x: pv.x + dx * c + dz * s, z: pv.z - dx * s + dz * c };
}
