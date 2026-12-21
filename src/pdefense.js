// pdefense.js: Your own defence off the ball, on the right stick. Hold it up to raise your arm (the same arm the AI
// defender raises, read by the same contest model). Push it left or right to poke with that hand: the poke only
// reaches the ball when the ball is on that side of you, within reach and not behind the handler's body, and then
// the timing (stealTiming) decides: it comes loose through knockLoose() only if the ball was out of their control at
// the moment the hand lands. No dice. Today the only other ball
// handler is the teammate (holding the ball while you are off it); bots will be the same kind of handler.
'use strict';

const plReach = () => 0.5 * P.plHeight + 0.79 * P.plWingspan;   // your standing reach, same fit as the defender's
const newPdef = () => ({ armUp: false, pokeT: -1, pokeSide: 0, pokeCd: 0, recoverT: 0, lastPoke: null, pending: null, caughtAt: null, lastState: null });
let pdef = newPdef();

const makePlArm = mat => new THREE.Mesh(new THREE.CylinderGeometry(DEF_ARM_R, DEF_ARM_R, 1, 10), mat);
let plArm = makePlArm(body.material);
plArm.castShadow = true; plArm.visible = false; scene.add(plArm);

// Who you are defending: the ball handler on the other side of the ball. Today the teammate while it holds the ball.
function pdefHandler() {
  if (ctl.state === 'mate') return { who: 'teammate', x: mate.x, z: mate.z, yaw: mate.yaw, held: true, protect: false, security: P.mateSecurity };
  return null;
}
// Arm segment for you, like defArmAt: shoulder to fingertips at standing reach, leaning out in front.
function plArmAt(x, feetY, z, yaw) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  return { a: { x: x + fx * 0.12, y: feetY + 0.82 * P.plHeight, z: z + fz * 0.12 }, b: { x: x + fx * armLean(P.plHeight, P.plWingspan), y: feetY + plReach(), z: z + fz * armLean(P.plHeight, P.plWingspan) } };
}

// CONTEST from your raised arm on a shot released at `from` (same model as the AI defender). Ready for a handler
// who shoots; today it is logged when the arm goes up so you can read what it would do.
function plContestAt(from) {
  const p = playerBody.translation(), dx = from.x - p.x, dz = from.z - p.z, d = Math.hypot(dx, dz) || 1e-6;
  const H = hoopFor(from.x), hx = H.x - from.x, hz = H.z - from.z, hl = Math.hypot(hx, hz) || 1;
  const ang = Math.acos(Math.max(-1, Math.min(1, (-dx * hx - dz * hz) / (d * hl)))) * 180 / Math.PI;
  const handY = p.y - PLFEET + plReach();
  return defContestModel({ d, ang, handY, relY: from.y, effort: !pl.grounded ? 'jump' : pdef.armUp ? 'stand' : 'late', lean: armLean(P.plHeight, P.plWingspan), closing: (pl.vx * dx + pl.vz * dz) / d });
}

/* STEAL TIMING: no dice. A poke that reaches the ball steals it only if it lands while the ball is out of the
   handler's control. The windows below are the moments a held ball is loose in the hands; a dribbled ball (bots,
   later) will be exposed while it is out of the hand. Each window is widened by your hands over their ball security
   (stealWindowPerPoint seconds a point, narrowed when they are better) and cut by stealProtectCut while they protect.
     securing a catch      the first stealCatchWindow after they catch it
     bringing it up        the last stealPassWindow before they pass it
   Returns { exposed, why, margin }: margin is how far inside (+) or outside (-) the window the contact landed, in s. */
function stealTiming(h, t) {
  const widen = (P.stealRating - h.security) * P.stealWindowPerPoint, cut = h.protect ? 1 - P.stealProtectCut : 1;
  const win = base => Math.max(0, (base + widen) * cut);
  const out = [];
  if (pdef.caughtAt != null) { const w = win(P.stealCatchWindow), since = t - pdef.caughtAt; out.push({ why: 'securing the catch (' + Math.round(since * 1000) + ' ms after it, window ' + Math.round(w * 1000) + ' ms)', margin: w - since }); }
  if (mate.callT >= 0) { const w = win(P.stealPassWindow), until = mate.callT - (t - simTime); out.push({ why: 'bringing it up to pass (' + Math.round(until * 1000) + ' ms before the pass, window ' + Math.round(w * 1000) + ' ms)', margin: w - until }); }
  const best = out.sort((a, b) => b.margin - a.margin)[0];
  return best ? { exposed: best.margin >= 0, why: best.why, margin: best.margin, widen } : { exposed: false, why: 'holding it secure', margin: null, widen };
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
  if (!pdefHandler()) { log('PDEF', 'Poke with the ' + sideName + ' hand: nobody to poke (no other ball handler)'); return; }
  pdef.pending = { at: simTime + P.stealHandTime, s, sideName };   // the hand lands stealHandTime later
}
// The poke lands: reach checks on where the ball is now, then the timing window.
function pdefContact(pk) {
  const h = pdefHandler(); if (!h) { log('PDEF', 'Poke with the ' + pk.sideName + ' hand: the ball left before the hand got there'); return; }
  const s = pk.s, rx = -Math.cos(pl.yaw), rz = Math.sin(pl.yaw), fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw);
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
  if (why) {
    log('PDEF', 'Poke with the ' + pk.sideName + ' hand: whiff, ' + why); toast('Poke missed');
    if (shielded && foulsOn()) { log('FOUL', 'Your hand went through the ' + h.who + '\'s body to the ball: REACH-IN'); rulesFoul({ by: 'you', on: h.who === 'teammate' ? 'mate' : h.who, kind: 'reach-in', at: { x: h.x, z: h.z } }); }
    return;
  }
  const tm = stealTiming(h, simTime), won = tm.exposed;
  log('PDEF', 'Poke with the ' + pk.sideName + ' hand reached the ball (' + dist.toFixed(2) + ' m) while the ' + h.who + ' was ' + tm.why + ', hands ' + P.stealRating + ' vs security ' + h.security + ' ' + (tm.widen >= 0 ? '+' : '') + Math.round(tm.widen * 1000) + ' ms' + (h.protect ? ', protecting' : '') + ': ' + (won ? 'STOLEN, ' + Math.round(tm.margin * 1000) + ' ms inside the window' : 'held on, ' + (tm.margin != null ? Math.round(-tm.margin * 1000) + ' ms outside the window' : 'nothing loose to hit')));
  pdef.lastPoke = { won, margin: tm.margin };
  if (won) {
    const l = Math.hypot(b.x - hand.x, b.z - hand.z) || 1, sp = P.defPokeForce * P.ballMass;
    mate.cooldown = P.pickupCooldown * 1.5;
    knockLoose({ x: (b.x - hand.x) / l * sp, y: 0.3 * sp, z: (b.z - hand.z) / l * sp }, 'your poke'); rulesTouch('you');
  } else toast('Poke: they held on');
}
function stepPdef(dt) {
  pdef.pokeCd = Math.max(0, pdef.pokeCd - dt); pdef.recoverT = Math.max(0, pdef.recoverT - dt);
  if (ctl.state === 'mate' && pdef.lastState !== 'mate') pdef.caughtAt = simTime;   // the teammate just got the ball
  if (ctl.state !== 'mate') pdef.caughtAt = null;
  pdef.lastState = ctl.state;
  if (pdef.pending && simTime >= pdef.pending.at) { const pk = pdef.pending; pdef.pending = null; pdefContact(pk); }
  if (ctl.state !== 'mate' && (pdef.armUp || pdef.sideHeld)) { pdef.armUp = false; pdef.sideHeld = false; }
}
// a reach costs speed for stealRecover: top speed share while the arm comes back
const pdefSpeedMult = () => pdef.recoverT > 0 ? P.stealRecoverSpeed : 1;
function drawPdef(x, feetY, z, yaw) {
  plArm.visible = pdef.armUp || pdef.recoverT > 0;
  if (!pdef.armUp) armRaiseK('you', false);
  if (!plArm.visible) return;
  let a, b;
  if (pdef.armUp) { const arm = plArmAt(x, feetY, z, yaw); a = arm.a; b = armRaiseTip(arm.a, arm.b, armRaiseK('you', true)); }
  else {                                            // the poking arm: shoulder to the reach's hand target (src/reach.js)
    const body = { x, feetY, z, yaw, h: P.plHeight, ws: P.plWingspan, vx: 0, vy: 0, vz: 0 }, k = pokeHand(body), sh = reachShoulders(body)[k.side];
    a = sh; b = { x: sh.x + (k.hand.x - sh.x) * Math.max(0.35, k.hand.w), y: sh.y + (k.hand.y - sh.y) * Math.max(0.35, k.hand.w), z: sh.z + (k.hand.z - sh.z) * Math.max(0.35, k.hand.w) };
  }
  const ax = b.x - a.x, ay = b.y - a.y, az = b.z - a.z, L = Math.hypot(ax, ay, az) || 1;
  plArm.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  plArm.scale.set(1, L, 1); plArm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax / L, ay / L, az / L));
}
