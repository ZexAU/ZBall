// pdefense.js: Your own defence off the ball, on the right stick. Hold it up to raise your arm (the same arm the AI
// defender raises, read by the same contest model). Push it left or right to poke with that hand: the poke only
// reaches the ball when the ball is on that side of you, within reach and not behind the handler's body, and then
// the steal model (stealChance) decides whether it comes loose through knockLoose(). Today the only other ball
// handler is the teammate (holding the ball while you are off it); bots will be the same kind of handler.
'use strict';

const PL_HEIGHT = 2 * (PH + PR), PL_WINGSPAN = 1.98;   // your body is a fixed 1.9 m capsule; a build will set these
const plReach = () => 0.5 * PL_HEIGHT + 0.79 * PL_WINGSPAN;   // standing reach, same fit as the defender's
const pdef = { armUp: false, pokeT: -1, pokeSide: 0, pokeCd: 0, recoverT: 0, lastPoke: null };

const plArm = new THREE.Mesh(new THREE.CylinderGeometry(DEF_ARM_R, DEF_ARM_R, 1, 10), body.material);
plArm.castShadow = true; plArm.visible = false; scene.add(plArm);

// Who you are defending: the ball handler on the other side of the ball. Today the teammate while it holds the ball.
function pdefHandler() {
  if (ctl.state === 'mate') return { who: 'teammate', x: mate.x, z: mate.z, yaw: mate.yaw, held: true, protect: false, security: P.mateSecurity };
  return null;
}
// Arm segment for you, like defArmAt: shoulder to fingertips at standing reach, leaning out in front.
function plArmAt(x, feetY, z, yaw) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  return { a: { x: x + fx * 0.12, y: feetY + 0.82 * PL_HEIGHT, z: z + fz * 0.12 }, b: { x: x + fx * P.defArmLean, y: feetY + plReach(), z: z + fz * P.defArmLean } };
}

// CONTEST from your raised arm on a shot released at `from` (same model as the AI defender). Ready for a handler
// who shoots; today it is logged when the arm goes up so you can read what it would do.
function plContestAt(from) {
  const p = playerBody.translation(), dx = from.x - p.x, dz = from.z - p.z, d = Math.hypot(dx, dz) || 1e-6;
  const H = hoopFor(from.x), hx = H.x - from.x, hz = H.z - from.z, hl = Math.hypot(hx, hz) || 1;
  const ang = Math.acos(Math.max(-1, Math.min(1, (-dx * hx - dz * hz) / (d * hl)))) * 180 / Math.PI;
  const handY = p.y - FEET + plReach();
  return defContestModel({ d, ang, handY, relY: from.y, effort: !pl.grounded ? 'jump' : pdef.armUp ? 'stand' : 'late' });
}

/* STEAL MODEL: one make-or-miss chance, like a shot, built from named parts in log-odds.
     hands rating vs the handler's ball security   (stealRating - security) x stealRatingLogit
     distance from your hand to the ball           0 at the hand, stealDistLogit at the edge of reach
     a held ball (not dribbled)                    + stealHeldLogit
     the handler protecting (L2)                   + stealProtectLogit
   on top of stealBaseLogit. The poke only gets here if it reached: right side, in reach, not through the body. */
function stealChance(i) {
  const parts = {
    base: P.stealBaseLogit,
    rating: (P.stealRating - i.security) * P.stealRatingLogit,
    dist: Math.min(1, i.dist / Math.max(0.05, P.stealReach)) * P.stealDistLogit,
    held: i.held ? P.stealHeldLogit : 0,
    protect: i.protect ? P.stealProtectLogit : 0
  };
  const z = parts.base + parts.rating + parts.dist + parts.held + parts.protect;
  return { p: 1 / (1 + Math.exp(-z)), z, parts };
}

// Called from the frame loop with the right stick while you are off the ball. Up holds the arm up; left or right
// (crossing the shot threshold) pokes with the hand on that side of the screen.
function pdefInput(rs) {
  const h = pdefHandler();
  const up = rs.m > P.shotStick && rs.y > Math.abs(rs.x);
  if (up !== pdef.armUp) {
    pdef.armUp = up;
    if (up && h) { const c = plContestAt(anchorWorld('shoot', { x: h.x, y: FEET, z: h.z }, h.yaw)); log('PDEF', 'Arm up: a shot by the ' + h.who + ' now would be contested ' + c.c.toFixed(2) + ' (hand ' + c.dh.toFixed(2) + ' m from the release, ' + Math.round(c.front * 100) + '% in front, standing)'); }
    else if (up) log('PDEF', 'Arm up');
  }
  const side = rs.m > P.shotStick && Math.abs(rs.x) > rs.y && Math.abs(rs.x) > -rs.y;
  if (side && !pdef.sideHeld) pdefPoke(rs);
  pdef.sideHeld = side;
}
function pdefPoke(rs) {
  if (pdef.pokeCd > 0 || pdef.recoverT > 0) { log('PDEF', 'Poke ignored: ' + (pdef.recoverT > 0 ? 'still recovering from the last reach' : 'cooling down')); return; }
  // which hand: the stick direction on the floor against your facing
  const cfx = -Math.sin(camYaw), cfz = -Math.cos(camYaw), crx = -cfz, crz = cfx;
  const wx = crx * rs.x + cfx * rs.y, wz = crz * rs.x + cfz * rs.y;
  const rx = -Math.cos(pl.yaw), rz = Math.sin(pl.yaw), fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw);
  const s = (wx * rx + wz * rz) >= 0 ? 1 : -1, sideName = s > 0 ? 'right' : 'left';
  pdef.pokeCd = P.stealCooldown; pdef.recoverT = P.stealRecover; pdef.pokeSide = s; pdef.pokeT = simTime;
  const h = pdefHandler();
  if (!h) { log('PDEF', 'Poke with the ' + sideName + ' hand: nobody to poke (no other ball handler)'); return; }
  const p = playerBody.translation(), b = ballBody.translation();
  const hand = { x: p.x + rx * 0.35 * s + fx * 0.45, z: p.z + rz * 0.35 * s + fz * 0.45 };
  const lat = (b.x - p.x) * rx + (b.z - p.z) * rz, dist = Math.hypot(b.x - hand.x, b.z - hand.z);
  // the handler's body in the way: the line from your hand to the ball passes through their body
  const ax = b.x - hand.x, az = b.z - hand.z, l2 = ax * ax + az * az || 1e-9, k = Math.max(0, Math.min(1, ((h.x - hand.x) * ax + (h.z - hand.z) * az) / l2));
  const gap = Math.hypot(hand.x + ax * k - h.x, hand.z + az * k - h.z), shielded = gap < PR + P.offArmShield;
  let why = null;
  if (lat * s < -P.stealCentre) why = 'ball is on your ' + (s > 0 ? 'left' : 'right') + ' (' + Math.abs(lat).toFixed(2) + ' m)';
  else if (dist > P.stealReach) why = 'ball ' + dist.toFixed(2) + ' m from your hand, reach ' + P.stealReach.toFixed(2) + ' m';
  else if (shielded) why = 'the ' + h.who + '\'s body is between your hand and the ball';
  if (why) { log('PDEF', 'Poke with the ' + sideName + ' hand: whiff, ' + why); toast('Poke missed'); return; }
  const m = stealChance({ security: h.security, dist, held: h.held, protect: h.protect }), roll = Math.random();
  const pc = x => (x >= 0 ? '+' : '') + x.toFixed(2);
  const won = roll < m.p;
  log('PDEF', 'Poke with the ' + sideName + ' hand on the ' + h.who + ': chance ' + Math.round(m.p * 100) + '% (base ' + pc(m.parts.base) + ', hands ' + P.stealRating + ' vs security ' + h.security + ' ' + pc(m.parts.rating) + ', ' + dist.toFixed(2) + ' m ' + pc(m.parts.dist) + (h.held ? ', held ball ' + pc(m.parts.held) : '') + (h.protect ? ', protecting ' + pc(m.parts.protect) : '') + ') | roll ' + roll.toFixed(2) + ': ' + (won ? 'STOLEN' : 'held on'));
  pdef.lastPoke = { p: m.p, roll, won };
  if (won) {
    const l = Math.hypot(b.x - hand.x, b.z - hand.z) || 1, sp = P.defPokeForce * P.ballMass;
    mate.cooldown = P.pickupCooldown * 1.5;
    knockLoose({ x: (b.x - hand.x) / l * sp, y: 0.3 * sp, z: (b.z - hand.z) / l * sp }, 'your poke');
  } else toast('Poke: they held on');
}
function stepPdef(dt) {
  pdef.pokeCd = Math.max(0, pdef.pokeCd - dt); pdef.recoverT = Math.max(0, pdef.recoverT - dt);
  if (ctl.state !== 'mate' && (pdef.armUp || pdef.sideHeld)) { pdef.armUp = false; pdef.sideHeld = false; }
}
// a reach costs speed for stealRecover: top speed share while the arm comes back
const pdefSpeedMult = () => pdef.recoverT > 0 ? P.stealRecoverSpeed : 1;
function drawPdef(x, feetY, z, yaw) {
  plArm.visible = pdef.armUp || pdef.recoverT > 0;
  if (!plArm.visible) return;
  let a, b;
  if (pdef.armUp) { const arm = plArmAt(x, feetY, z, yaw); a = arm.a; b = arm.b; }
  else {                                            // the poking arm, reaching low to that side
    const s = pdef.pokeSide, fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -Math.cos(yaw), rz = Math.sin(yaw);
    a = { x: x + rx * 0.22 * s, y: feetY + 0.82 * PL_HEIGHT * 0.9, z: z + rz * 0.22 * s };
    b = { x: x + rx * 0.35 * s + fx * 0.6, y: feetY + 0.9, z: z + rz * 0.35 * s + fz * 0.6 };
  }
  const ax = b.x - a.x, ay = b.y - a.y, az = b.z - a.z, L = Math.hypot(ax, ay, az) || 1;
  plArm.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  plArm.scale.set(1, L, 1); plArm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax / L, ay / L, az / L));
}
