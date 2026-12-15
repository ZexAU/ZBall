// stance.js: How the player carries themselves: square (guarded: face the basket and slide), jog (face where you move),
// sprint (R2) and protect (L2, shield the ball from the defender). Facing is its own state, separate from movement:
// speed depends on the angle between the two (forward, slide, backpedal), a sharp change of direction costs a plant,
// and the ball is in one hand (stance.hand) until a dribble move switches it. See docs/stance-and-movement.md. Each stance sets top speed, acceleration, turning, facing and where the ball hand sits. player.js asks this
// file for those numbers every step, handling.js and dribble.js ask it which hand anchor to use, and the defender asks
// it whether a poke can reach the ball. A new stance is one more entry in STANCES plus a line in pickStance().
'use strict';

// Hand anchors for the player's own stances. `stance.hand` is the side the ball is on (+1 right, -1 left), so a
// crossover can flip it later. The plain 'dribble' and 'hold' anchors stay as they are: the teammate and defender use them.
ANCHORS.dribbleSprint = () => ({ side: P.dribbleSide * stance.hand, up: P.dribbleHeight + P.sprintDribbleUp, fwd: P.dribbleForward + P.sprintDribbleFwd });
ANCHORS.dribbleProtect = () => ({ side: P.protectSide * stance.hand, up: P.protectHeight, fwd: P.protectForward });
ANCHORS.holdProtect = () => ({ side: 0.75 * P.protectSide * stance.hand, up: 1.0, fwd: 0.15 });   // ball tucked on the far hip
ANCHORS.dribbleHand = () => ({ side: P.dribbleSide * stance.hand, up: P.dribbleHeight, fwd: P.dribbleForward });   // jog: the ball hand
ANCHORS.dribbleControl = () => ({ side: P.dribbleSide * stance.hand, up: P.controlDribbleHeight, fwd: P.controlDribbleForward });   // square: low and tight

const newStance = () => ({
  mode: 'jog',        // square | defend | jog | sprint | protect
  open: false,        // square only: the hips have opened to run (stick held far from the basket)
  openT: 0,           // s the stick has been held far from the basket while square
  focusYaw: null,     // square: the facing the body turns to (the basket you attack)
  hand: 1,            // ball side: +1 right, -1 left
  since: 0,           // simTime the current stance started
  top: 0,             // fastest speed reached in this stance (logged when it ends)
  faceYaw: null       // protect: the facing the body turns to (null = keep facing)
});
let stance = newStance();

// Per stance: top speed, how fast speed changes, how fast the body turns, and the player's hand anchors.
const STANCES = {
  square: {
    top: () => P.jogSpeed,
    rate: (braking, speed) => braking ? P.decel * (speed > P.jogSpeed + 0.05 ? P.sprintDecel : 1) : P.accel,
    turn: () => P.turnRate,
    dribble: 'dribbleControl', hold: 'hold'
  },
  defend: {          // off the ball, L2 held: square to the ball and slide, like the defender
    top: () => P.jogSpeed,
    rate: (braking, speed) => braking ? P.decel * (speed > P.jogSpeed + 0.05 ? P.sprintDecel : 1) : P.accel,
    turn: () => P.turnRate,
    dribble: 'dribbleHand', hold: 'hold'
  },
  jog: {
    top: () => P.jogSpeed,
    rate: (braking, speed) => braking ? P.decel * (speed > P.jogSpeed + 0.05 ? P.sprintDecel : 1) : P.accel,
    turn: () => P.turnRate,
    dribble: 'dribbleHand', hold: 'hold'
  },
  sprint: {
    top: () => P.sprintSpeed,
    rate: (braking, speed) => braking ? P.decel * (speed > P.jogSpeed + 0.05 ? P.sprintDecel : 1) : speed < P.jogSpeed ? P.accel : P.sprintAccel,
    turn: () => P.turnRate * P.sprintTurn,
    dribble: 'dribbleSprint', hold: 'hold'
  },
  protect: {
    top: () => P.protectSpeed,
    rate: () => P.protectAccel,
    turn: () => P.protectTurn,
    dribble: 'dribbleProtect', hold: 'holdProtect'
  }
};
const curStance = () => STANCES[stance.mode];
const playerDribbleAnchor = () => (ctl.move && ctl.move.phase !== 'wait') ? 'dribbleMove' : ctl.settle && simTime - ctl.settle.at < P.handContact ? 'dribbleSettle' : curStance().dribble;
const playerHoldAnchor = () => curStance().hold;

// Which stance the player wants this step. Stances change only on the ground: a jump keeps the stance it left with,
// so a sprinting take-off still reads as a sprint (that is what dunks will check).
function pickStance() {
  if (pl.finGather) return stance.mode;    // the two steps before a finish keep the stance the run had (src/finishing.js)
  const withBall = ctl.state === 'held' || ctl.state === 'dribble';
  const shooting = ctl.pending && ctl.pending.kind === 'shot';
  const tilt = Math.hypot(frameInput.x, frameInput.y);
  if (frameInput.protect && withBall && !ctl.pending) return 'protect';
  if (frameInput.sprint && tilt >= P.sprintMinStick && !shooting && !pl.facingLock) return 'sprint';
  if (frameInput.protect && !withBall) return 'defend';
  if (P.stanceOn && withBall && !stance.open && guardedFrom()) return 'square';
  return 'jog';
}

// GUARDED: the defender is on you and within stanceRange. Returns its position, or null.
function guardedFrom() {
  if (typeof def === 'undefined' || !def.on || def.guarding !== 'you') return null;
  const t = defBody.translation(), p = playerBody.translation();
  return Math.hypot(t.x - p.x, t.z - p.z) <= P.stanceRange ? { x: t.x, z: t.z } : null;
}
// The stick as a world direction on the floor (camera-relative, like movement), or null when it is near centre.
function wishDir() {
  const tilt = Math.hypot(frameInput.x, frameInput.y); if (tilt < 0.3) return null;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const x = rx * frameInput.x + fx * frameInput.y, z = rz * frameInput.x + fz * frameInput.y, l = Math.hypot(x, z) || 1;
  return { x: x / l, z: z / l };
}
const angDeg = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI;
// SPEED BY DIRECTION: share of top speed when moving at angle a (radians) from facing. Forward 1, sideways `side`,
// backward `back`, blended with cos in between. The same rule serves the player (moveSide, moveBack) and the defender.
function dirMult(a, side, back) {
  const c = Math.cos(a);
  return c >= 0 ? side + (1 - side) * c : side + (back - side) * -c;
}
// HIP TURN: turn yaw toward target at a fixed rate (degrees a second) that falls as speed rises. Fast bodies turn wide.
function hipTurn(yaw, target, speed, dt) {
  const rate = P.hipTurnRate * Math.PI / 180 * Math.max(0.15, 1 - P.hipTurnSpeedLoss * speed / Math.max(0.1, P.sprintSpeed));
  let d = target - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
  return yaw + Math.max(-rate * dt, Math.min(rate * dt, d));
}

// Who the ball is shielded from: the defender while it is on and guarding you.
function protectFrom() {
  if (typeof def === 'undefined' || !def.on || def.guarding !== 'you') return null;
  const t = defBody.translation(); return { x: t.x, z: t.z };
}

function stepStance(dt) {
  // OPEN THE HIPS: guarded and square, but the stick held more than stanceOpenAngle from the basket for stanceOpenTime:
  // turn and run without R2 (beaten, or just going somewhere else). Square up again once the stick comes back.
  const p0 = playerBody.translation(), H0 = goalFor(p0.x), w = wishDir(), withBall = ctl.state === 'held' || ctl.state === 'dribble';
  const b0 = ballBody.translation(), focus = withBall ? Math.atan2(H0.x - p0.x, H0.z - p0.z) : Math.atan2(b0.x - p0.x, b0.z - p0.z);
  const off = w ? angDeg(Math.atan2(w.x, w.z) - focus) : 0;
  if (!withBall || !guardedFrom() || frameInput.sprint) { if (stance.open) log('STANCE', 'Hips square again: ' + (frameInput.sprint ? 'sprinting' : 'no longer guarded')); stance.open = false; stance.openT = 0; }
  else if (!stance.open) {
    stance.openT = w && off > P.stanceOpenAngle ? stance.openT + dt : 0;
    if (stance.openT >= P.stanceOpenTime) { stance.open = true; log('STANCE', 'Hips open: stick ' + off.toFixed(0) + '° off the basket for ' + stance.openT.toFixed(2) + ' s, turning to run'); }
  } else if (!w || off < P.stanceOpenAngle - 20) { stance.open = false; stance.openT = 0; log('STANCE', 'Squared up again: stick ' + (w ? off.toFixed(0) + '° off the basket' : 'let go')); }
  stance.focusYaw = focus;
  autoHand(dt, w, withBall);
  if (pl.grounded) {
    const want = pickStance();
    if (want !== stance.mode) setStance(want);
  }
  const sp = Math.hypot(pl.vx, pl.vz);
  stance.top = Math.max(stance.top, sp);
  stance.faceYaw = null;
  if (stance.mode === 'protect') {
    const d = protectFrom();
    if (d) {
      const p = playerBody.translation(), dx = d.x - p.x, dz = d.z - p.z;
      // turn away from the defender by protectAngle, choosing the way round that puts the ball hand farthest from them
      const toDef = Math.atan2(dx, dz), off = (P.protectAngle * Math.PI / 180);
      let best = null, bestDot = Infinity;
      for (const yaw of [toDef + off, toDef - off]) {
        const rx = -Math.cos(yaw) * stance.hand, rz = Math.sin(yaw) * stance.hand, dot = rx * dx + rz * dz;
        if (dot < bestDot) { bestDot = dot; best = yaw; }
      }
      stance.faceYaw = best;
    }
  }
}

function setStance(mode) {
  const was = stance.mode, held = simTime - stance.since, sp = Math.hypot(pl.vx, pl.vz);
  if (was === 'sprint') log('STANCE', 'Sprint off after ' + held.toFixed(2) + ' s, top ' + stance.top.toFixed(2) + ' m/s, now ' + sp.toFixed(2) + ' m/s');
  if (was === 'protect') log('STANCE', 'Protect off after ' + held.toFixed(2) + ' s');
  if (mode === 'square') { const d = guardedFrom(), p = playerBody.translation(); log('STANCE', 'Square: guarded from ' + Math.hypot(d.x - p.x, d.z - p.z).toFixed(2) + ' m (within ' + P.stanceRange.toFixed(1) + '), facing the basket: slides at ' + Math.round(P.moveSide * 100) + '%, backpedal ' + Math.round(P.moveBack * 100) + '%, ball in the ' + (stance.hand > 0 ? 'right' : 'left') + ' hand, low'); }
  if (mode === 'defend') log('STANCE', 'Defensive stance (L2 off the ball): facing the ball, slides at ' + Math.round(P.moveSide * 100) + '%, backpedal ' + Math.round(P.moveBack * 100) + '%');
  if (was === 'defend') log('STANCE', 'Defensive stance off after ' + held.toFixed(2) + ' s');
  if (was === 'square' && mode === 'jog') log('STANCE', 'Jog: ' + (stance.open ? 'hips open' : 'no longer guarded') + ', facing where you move');
  stance.mode = mode; stance.since = simTime; stance.top = sp;
  if (mode === 'sprint') log('STANCE', 'Sprint on at ' + sp.toFixed(2) + ' m/s (top ' + P.sprintSpeed.toFixed(1) + ', ' + (ctl.state === 'dribble' || ctl.state === 'held' ? 'with the ball: speed dribble, ball pushed ' + P.sprintDribbleFwd.toFixed(2) + ' m further out' : 'off the ball') + ')');
  if (mode === 'protect') {
    const d = protectFrom(), p = playerBody.translation();
    log('STANCE', 'Protect on: ' + (d ? 'turning ' + P.protectAngle.toFixed(0) + '° away from the defender ' + Math.hypot(d.x - p.x, d.z - p.z).toFixed(2) + ' m away' : 'no defender on you, facing held') + ', ball on the ' + (stance.hand > 0 ? 'right' : 'left') + ' side, top speed ' + P.protectSpeed.toFixed(1) + ' m/s');
  }
}

// POKE GUARD: asked by the defender each step it is counting a poke. The body (and the off arm) shields the ball
// when the straight line from the defender to the ball passes through the body (body radius + the shield margin):
// then the poke clock does not run at all. So a ball in the hand away from the defender cannot be poked. The margin is
// offArmShield normally and protectShield in the protect stance, where an unshielded ball also takes protectPokeTime
// times as long to poke.
function pokeGuard(dx0, dz0, b) {
  const prot = stance.mode === 'protect', margin = prot ? P.protectShield : P.offArmShield;
  if (!prot && margin < 0) return { shielded: false, timeMult: 1 };
  const p = playerBody.translation(), ax = b.x - dx0, az = b.z - dz0, l2 = ax * ax + az * az || 1e-9;
  const k = Math.max(0, Math.min(1, ((p.x - dx0) * ax + (p.z - dz0) * az) / l2));
  const gap = Math.hypot(dx0 + ax * k - p.x, dz0 + az * k - p.z);
  return { shielded: gap < PR + margin, timeMult: prot ? P.protectPokeTime : 1, gap };
}

// APPROACH: the clean read a dunk or a drive will use later. Pure read, no side effects.
// sprinting: in the sprint stance (kept through a jump), sprintTime: s in it, speed: m/s across the floor,
// closing: m/s toward the rim you attack (negative = moving away), rimDist: m from the rim on the floor.
function approach() {
  const p = playerBody.translation(), H = goalFor(p.x), dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz) || 1e-6;
  return { sprinting: stance.mode === 'sprint', sprintTime: stance.mode === 'sprint' ? simTime - stance.since : 0, speed: Math.hypot(pl.vx, pl.vz), closing: (pl.vx * dx + pl.vz * dz) / d, rimDist: d, airborne: !pl.grounded };
}

/* ============================================================
   DRIBBLE MOVES: a right-stick flick (see loop.js: back under the
   shot threshold within flickWindow) is a move. Each move is a short
   path for the hand anchor while the hand rides the ball (carry),
   then one push to where the catching hand will be (cross). The push
   is dribblePush()'s usual ballistic solve, aimed at that anchor.
   Where the ball travels decides how exposed it is to a poke.
   ============================================================ */
// The crossover's catch point sits under the receiving shoulder (CMU 06: palm 0.14 H out from the hips, docs/crossover-hand.md), 0.643 of the dribble hand's side distance (0.27 m of 0.42 m), so it follows the dribbleSide slider and the body scale.
const CROSS_CATCH_SIDE = 0.27 / 0.42;
const MOVES = {
  //            carry: where the hand takes the ball before the push    catch: where the hand meets it after the bounce (s = old ball hand)
  cross:  { label: 'crossover',        swap: true,  exposed: true, cost: () => P.crossCost,  carry: s => ({ side: 0.22 * s, up: P.moveLow, fwd: 0.3 }),   catch: s => ({ side: -CROSS_CATCH_SIDE * P.dribbleSide * s, up: P.moveLow, fwd: 0.11 }) },
  legs:   { label: 'between the legs', swap: true,  cost: () => P.legsCost,   carry: s => ({ side: 0.3 * s, up: P.moveLow, fwd: 0.05 }),  catch: s => ({ side: -0.35 * s, up: P.moveLow, fwd: -0.05 }) },
  behind: { label: 'behind the back',  swap: true,  cost: () => P.behindCost, carry: s => ({ side: 0.35 * s, up: 0.65, fwd: -0.4 }),     catch: s => ({ side: -0.42 * s, up: 0.75, fwd: -0.25 }) },
  inout:  { label: 'in-and-out',       swap: false, exposed: true, cost: () => P.crossCost,  carry: s => ({ side: 0.05 * s, up: P.moveLow, fwd: 0.4 }),  catch: s => ({ side: P.dribbleSide * s, up: P.dribbleHeight, fwd: P.dribbleForward }) },
  pivot:  { label: 'body-turn hand change', swap: true, cost: () => P.pivotCost, carry: s => ({ side: 0.38 * s, up: 0.8, fwd: -0.25 }),  catch: s => ({ side: -P.dribbleSide * s, up: P.dribbleHeight, fwd: 0.1 }) },
  hesi:   { label: 'hesitation',       swap: false, cost: () => 1 - P.hesiSpeed, carry: s => ({ side: P.dribbleSide * s, up: P.dribbleHeight + 0.1, fwd: P.dribbleForward }), catch: s => ({ side: P.dribbleSide * s, up: P.dribbleHeight, fwd: P.dribbleForward }) }
};
// After a hand change the ball is caught where the receiving hand waits (the move's catch point). The hand then carries it out to the usual dribble
// place over the hand contact (P.handContact), so the ball and the palm travel the same path from the catch to the push: nothing pulls the ball away from the hand.
ANCHORS.dribbleSettle = () => {
  const a = ctl.settle.from, b = ANCHORS[curStance().dribble](), k = Math.min(1, (simTime - ctl.settle.at) / Math.max(1e-3, P.handContact)), e = k * k * (3 - 2 * k);
  return { side: a.side + (b.side - a.side) * e, up: a.up + (b.up - a.up) * e, fwd: a.fwd + (b.fwd - a.fwd) * e };
};
ANCHORS.dribbleMove = () => { const m = ctl.move, M = MOVES[m.type]; return m.phase === 'cross' ? M.catch(m.from) : M.carry(m.from); };

// Which move a flick is: its direction relative to your facing and ball hand. 0° = straight ahead, + = toward the
// empty hand. Ahead: in-and-out. Toward the empty hand: crossover (forward of 75°), between the legs (to 120°),
// behind the back (further back). Toward the ball hand or straight back: hesitation.
function flickMove(fx, fy) {
  const cfx = -Math.sin(camYaw), cfz = -Math.cos(camYaw), crx = -cfz, crz = cfx;
  const wx = crx * fx + cfx * fy, wz = crz * fx + cfz * fy;
  const bf = wx * Math.sin(pl.yaw) + wz * Math.cos(pl.yaw), br = -wx * Math.cos(pl.yaw) + wz * Math.sin(pl.yaw);
  const a = Math.atan2(br * -stance.hand, bf) * 180 / Math.PI;   // + toward the empty hand
  const type = Math.abs(a) <= 30 ? 'inout' : a > 30 && a <= 75 ? 'cross' : a > 75 && a <= 120 ? 'legs' : a > 120 && a < 170 ? 'behind' : 'hesi';
  return { type, a };
}
function requestMove(type, why) {
  if (ctl.state !== 'dribble' || ctl.pending) { log('MOVE', 'Flick ignored: ' + (ctl.state === 'held' ? 'holding the ball, not dribbling' : ctl.pending ? 'a shot or pass is on' : 'no ball')); return false; }
  if (ctl.move) { log('MOVE', 'Flick ignored: ' + MOVES[ctl.move.type].label + ' still going'); return false; }
  ctl.move = { type, from: stance.hand, at: simTime, phase: ctl.phase === 'hand' ? 'carry' : 'wait' };
  if (ctl.move.phase === 'carry') ctl.t = 0;
  log('MOVE', MOVES[type].label + ' (' + why + ') from the ' + (stance.hand > 0 ? 'right' : 'left') + ' hand' + (ctl.move.phase === 'wait' ? ', starts when the ball comes back up' : '') + ', speed x' + (1 - moveCost(type)).toFixed(2) + (P.rateHandle !== 75 ? ' (handling ' + P.rateHandle + ')' : ''));
  return true;
}
// called by stepBallControl: the hand has the ball again (catch), and by dribblePush: the ball is leaving the hand
function moveCaught() {
  const m = ctl.move; if (!m) return;
  if (m.phase === 'wait') { m.phase = 'carry'; return; }
  if (m.phase === 'cross') { ctl.settle = MOVES[m.type].swap ? { from: MOVES[m.type].catch(m.from), at: simTime } : null; log('MOVE', MOVES[m.type].label + ' done in ' + ((simTime - m.at) * 1000).toFixed(0) + ' ms, ball in the ' + (stance.hand > 0 ? 'right' : 'left') + ' hand'); ctl.move = null; }
}
function movePushed() {
  const m = ctl.move; if (!m || m.phase !== 'carry') return;
  m.phase = 'cross';
  if (MOVES[m.type].swap) stance.hand = -m.from;
}
// hand contact needed before the push: a hesitation holds the ball longer
const moveHold = () => ctl.move && ctl.move.phase === 'carry' && ctl.move.type === 'hesi' ? P.hesiHold : P.handContact;
// share of top speed while a move is on. A hesitation is a near stop only while the hand holds the ball; once it is
// pushed, the burst is just the normal acceleration back to full speed.
const moveSpeedMult = () => !ctl.move || ctl.move.phase === 'wait' || (ctl.move.type === 'hesi' && ctl.move.phase !== 'carry') ? 1 : Math.max(0, 1 - moveCost(ctl.move.type));
// BALL HANDLING (rateHandle, 0-99, 75 = competent and the tuned default): a better handler keeps more speed through a move
// (handleCostPerPoint of the loss per point) and gives a poke less time while the ball crosses in front of them
// (handleExposePerPoint of the poke time per point). At 75 both are exactly the slider values.
const handleOver = () => P.rateHandle - 75;
const moveCost = type => { const c = MOVES[type].cost(); return type === 'hesi' ? c : Math.max(0, Math.min(1, c * (1 - handleOver() * P.handleCostPerPoint))); };
// Poke time multiplier while a move has the ball crossing in front of the body (front crossover, in-and-out): under 1
// for a handler under 75, so a poke lands sooner. 1 when no exposed move is on.
const moveExposeMult = () => ctl.move && ctl.move.phase !== 'wait' && MOVES[ctl.move.type].exposed ? Math.max(0.2, 1 + handleOver() * P.handleExposePerPoint) : 1;

/* AUTO HAND: the ball goes to the hand on the side you are moving to. Square (or defending), that is the stick's side
   of your facing. Jogging or sprinting, where facing follows movement, it is the way you turn: a turn of more than
   handSwitchAngle away from the ball side since the hand was last set crosses over. The stick has to stay past the
   angle for handSwitchTime, so small wobbles never cross the ball over. The crossover itself is the front crossover
   move: one dribble carried low across the body to the other hand. */
function autoHand(dt, w, withBall) {
  if (!P.autoHand || !withBall || ctl.state !== 'dribble' || ctl.move || ctl.pending || !pl.grounded || stance.mode === 'protect' || !w || Math.hypot(frameInput.x, frameInput.y) < 0.5) { stance.switchT = 0; stance.ref = null; return; }
  const heading = Math.atan2(w.x, w.z), sq = stance.mode === 'square' || stance.mode === 'defend';
  if (sq || stance.ref == null) stance.ref = sq ? pl.yaw : (stance.ref == null ? heading : stance.ref);
  const ref = stance.ref, rx = -Math.cos(ref), rz = Math.sin(ref);       // right of the reference direction
  const side = w.x * rx + w.z * rz;                                       // + right, - left of it
  const lim = Math.sin(P.handSwitchAngle * Math.PI / 180);
  if (!sq && side * stance.hand > 0) { stance.ref = heading; stance.switchT = 0; return; }   // turning toward the ball side: follow it
  // past 90° the sideways share shrinks again, so a turn-around counts by its angle (autoMoves): any turn past 90° toward
  // the empty hand side changes hands
  if (side * stance.hand < -lim || (P.autoMoves && side * stance.hand < 0 && angDeg(heading - ref) > 90)) {
    stance.switchT = (stance.switchT || 0) + dt;
    if (stance.switchT >= P.handSwitchTime) {
      const pick = autoMoveType(sq, heading, angDeg(heading - ref));
      if (requestMove(pick.type, 'moving ' + (side > 0 ? 'right' : 'left') + (sq ? ' of your facing' : ', turned ' + angDeg(heading - ref).toFixed(0) + '°') + ' for ' + (stance.switchT * 1000).toFixed(0) + ' ms' + pick.why)) { stance.switchT = 0; stance.ref = heading; }
    }
  } else stance.switchT = 0;
}

/* WHICH HAND CHANGE (autoMoves): the way you move with the left stick picks how the ball changes hands. No button.
   Square to the basket: going across in front of you is a front crossover; going across and back (the stick more than
   autoLegsAngle from your facing) takes the ball through the legs, which keeps it behind your front foot; turning your
   back (past autoPivotAngle) with the defender within autoPivotRange is a body-turn hand change.
   Jogging or sprinting: a turn of autoTurnAround or more from the line you were on when the hand was last set (turning around) takes the ball
   through the legs as you plant, or with the defender within autoPivotRange, turns your back to them and brings the
   ball round your hip into the other hand (body-turn hand change). A smaller turn at a sprint goes behind the back, which
   keeps your speed; at a jog it is a front crossover. Off: every hand change is a front crossover. */
function autoMoveType(sq, heading, turn) {
  if (!P.autoMoves) return { type: 'cross', why: '' };
  if (sq) {
    const a = angDeg(heading - pl.yaw), d = protectFrom(), p = playerBody.translation(), dd = d ? Math.hypot(d.x - p.x, d.z - p.z) : Infinity;
    if (a > P.autoPivotAngle && dd <= P.autoPivotRange) return { type: 'pivot', why: ', turning your back (' + a.toFixed(0) + '° from your facing) with the defender ' + dd.toFixed(2) + ' m away' };
    return a > P.autoLegsAngle ? { type: 'legs', why: ', going back across (' + a.toFixed(0) + '° from your facing)' } : { type: 'cross', why: ', across in front (' + a.toFixed(0) + '° from your facing)' };
  }
  if (turn >= P.autoTurnAround) {
    const d = protectFrom(), p = playerBody.translation(), dd = d ? Math.hypot(d.x - p.x, d.z - p.z) : Infinity;
    return dd <= P.autoPivotRange ? { type: 'pivot', why: ', turning around ' + turn.toFixed(0) + '° with the defender ' + dd.toFixed(2) + ' m away' } : { type: 'legs', why: ', turning around ' + turn.toFixed(0) + '°' };
  }
  return stance.mode === 'sprint' ? { type: 'behind', why: ', a ' + turn.toFixed(0) + '° cut at a sprint' } : { type: 'cross', why: ', a ' + turn.toFixed(0) + '° turn' };
}
