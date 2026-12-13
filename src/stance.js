// stance.js: How the player carries themselves: jog (default), sprint (R2) and protect (L2, shield the ball from the
// defender). Each stance sets top speed, acceleration, turning, facing and where the ball hand sits. player.js asks this
// file for those numbers every step, handling.js and dribble.js ask it which hand anchor to use, and the defender asks
// it whether a poke can reach the ball. A new stance (for example a lateral defensive slide) is one more entry in
// STANCES plus a line in pickStance().
'use strict';

// Hand anchors for the player's own stances. `stance.hand` is the side the ball is on (+1 right, -1 left), so a
// crossover can flip it later. The plain 'dribble' and 'hold' anchors stay as they are: the teammate and defender use them.
ANCHORS.dribbleSprint = () => ({ side: P.dribbleSide * stance.hand, up: P.dribbleHeight + P.sprintDribbleUp, fwd: P.dribbleForward + P.sprintDribbleFwd });
ANCHORS.dribbleProtect = () => ({ side: P.protectSide * stance.hand, up: P.protectHeight, fwd: P.protectForward });
ANCHORS.holdProtect = () => ({ side: 0.75 * P.protectSide * stance.hand, up: 1.0, fwd: 0.15 });   // ball tucked on the far hip

const stance = {
  mode: 'jog',        // jog | sprint | protect
  hand: 1,            // ball side: +1 right, -1 left
  since: 0,           // simTime the current stance started
  top: 0,             // fastest speed reached in this stance (logged when it ends)
  faceYaw: null       // protect: the facing the body turns to (null = keep facing)
};

// Per stance: top speed, how fast speed changes, how fast the body turns, and the player's hand anchors.
const STANCES = {
  jog: {
    top: () => P.jogSpeed,
    rate: (braking, speed) => braking ? P.decel * (speed > P.jogSpeed + 0.05 ? P.sprintDecel : 1) : P.accel,
    turn: () => P.turnRate,
    dribble: 'dribble', hold: 'hold'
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
const playerDribbleAnchor = () => curStance().dribble;
const playerHoldAnchor = () => curStance().hold;

// Which stance the player wants this step. Stances change only on the ground: a jump keeps the stance it left with,
// so a sprinting take-off still reads as a sprint (that is what dunks will check).
function pickStance() {
  const withBall = ctl.state === 'held' || ctl.state === 'dribble';
  const shooting = ctl.pending && ctl.pending.kind === 'shot';
  const tilt = Math.hypot(frameInput.x, frameInput.y);
  if (frameInput.protect && withBall && !ctl.pending) return 'protect';
  if (frameInput.sprint && tilt >= P.sprintMinStick && !shooting && !pl.facingLock) return 'sprint';
  return 'jog';
}

// Who the ball is shielded from: the defender while it is on and guarding you.
function protectFrom() {
  if (typeof def === 'undefined' || !def.on || def.guarding !== 'you') return null;
  const t = defBody.translation(); return { x: t.x, z: t.z };
}

function stepStance(dt) {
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
  stance.mode = mode; stance.since = simTime; stance.top = sp;
  if (mode === 'sprint') log('STANCE', 'Sprint on at ' + sp.toFixed(2) + ' m/s (top ' + P.sprintSpeed.toFixed(1) + ', ' + (ctl.state === 'dribble' || ctl.state === 'held' ? 'with the ball: speed dribble, ball pushed ' + P.sprintDribbleFwd.toFixed(2) + ' m further out' : 'off the ball') + ')');
  if (mode === 'protect') {
    const d = protectFrom(), p = playerBody.translation();
    log('STANCE', 'Protect on: ' + (d ? 'turning ' + P.protectAngle.toFixed(0) + '° away from the defender ' + Math.hypot(d.x - p.x, d.z - p.z).toFixed(2) + ' m away' : 'no defender on you, facing held') + ', ball on the ' + (stance.hand > 0 ? 'right' : 'left') + ' side, top speed ' + P.protectSpeed.toFixed(1) + ' m/s');
  }
}

// POKE GUARD: asked by the defender each step it is counting a poke. In the protect stance the body shields the ball
// when the straight line from the defender to the ball passes through the body (body radius + protectShield): then
// the poke clock does not run at all. An unshielded ball in the protect stance takes protectPokeTime times as long.
function pokeGuard(dx0, dz0, b) {
  if (stance.mode !== 'protect') return { shielded: false, timeMult: 1 };
  const p = playerBody.translation(), ax = b.x - dx0, az = b.z - dz0, l2 = ax * ax + az * az || 1e-9;
  const k = Math.max(0, Math.min(1, ((p.x - dx0) * ax + (p.z - dz0) * az) / l2));
  const gap = Math.hypot(dx0 + ax * k - p.x, dz0 + az * k - p.z);
  return { shielded: gap < PR + P.protectShield, timeMult: P.protectPokeTime, gap };
}

// APPROACH: the clean read a dunk or a drive will use later. Pure read, no side effects.
// sprinting: in the sprint stance (kept through a jump), sprintTime: s in it, speed: m/s across the floor,
// closing: m/s toward the rim you attack (negative = moving away), rimDist: m from the rim on the floor.
function approach() {
  const p = playerBody.translation(), H = hoopFor(p.x), dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz) || 1e-6;
  return { sprinting: stance.mode === 'sprint', sprintTime: stance.mode === 'sprint' ? simTime - stance.since : 0, speed: Math.hypot(pl.vx, pl.vz), closing: (pl.vx * dx + pl.vz * dz) / d, rimDist: d, airborne: !pl.grounded };
}
