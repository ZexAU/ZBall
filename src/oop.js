// oop.js: ALLEY-OOPS. Off the ball, R1 calls for the lob: the teammate throws it up to a spot in front of the rim, timed
// to meet you there at the top of your jump. You time the jump (Cross), the hands catch it in the air through the reach
// (src/reach.js), and what you hold at the catch decides the finish: R2 is a dunk attempt, the shot stick without R2 is a
// lay-in, neither is a plain catch and you come down with it. The finish goes through the dunk model of finishing.js:
// the same reach sum, the same make chance, the same slam from wherever your hand really is.
'use strict';

/* ============================================================
   INTENT FIRST, as on the ground. R2 at the catch is a dunk attempt whatever your reach: a short player, or a jump timed
   so the ball is caught on the way down, is short of a clean dunk, and the dunk goes in less often. It never turns into
   a lay-in. Outcome first, physics after: the lob is solved backwards from the catch spot through the real flight (drag
   and spin), and once you catch it the make is rolled at the top and the release delivers it.
   ============================================================ */

// THE LOB SPOT for a cutter at p: the body spot S is dunkStandoff in front of the rim on your line in, and the ball is
// aimed oopCatchFwd further in, at the height your hand should top out (your standing reach + the take-off jump below),
// minus oopLobUnder, inside the limits around the rim. A good passer puts it where you can get it; a short player's
// spot is low and the dunk from it is short.
function oopSpot(p, sp) {
  const H = goalFor(p.x), dx = p.x - H.x, dz = p.z - H.z, d = Math.hypot(dx, dz) || 1, ox = dx / d, oz = dz / d;
  const S = { x: H.x + ox * P.dunkStandoff, z: H.z + oz * P.dunkStandoff };
  const run = Math.min(1, Math.max(0, sp / Math.max(0.1, P.sprintSpeed)));
  const peak = oopJumpH(run) + finishReach();
  const y = Math.min(H.y + P.oopLobHigh, Math.max(H.y + P.oopLobLow, peak - P.oopLobUnder));
  return { H, S, C: { x: S.x - ox * P.oopCatchFwd, y, z: S.z - oz * P.oopCatchFwd }, out: { x: ox, z: oz }, peak, d };
}
// The oop take-off: the dunk jump (dunkJumpScale of your regular jump) plus the run-up lift from your speed toward the rim.
const oopJumpH = run => finishJumpH() * P.dunkJumpScale + P.dunkRunLift * run;

// R1 off the ball while the teammate holds it.
function callForOop() {
  if (!P.oopOn || !P.mateOn) return;
  if (mate.callT >= 0) return;
  const p = playerBody.translation(), H = goalFor(p.x), d = Math.hypot(H.x - p.x, H.z - p.z);
  if (d > P.oopCallRange) { log('OOP', 'Lob called ' + d.toFixed(1) + ' m from the rim: too far out (lob range ' + P.oopCallRange + ' m), no lob'); toast('Too far out for a lob'); return; }
  mate.callT = P.mateReaction; mate.oopCall = true;
  log('OOP', 'Called for the lob ' + d.toFixed(1) + ' m from the rim (teammate throws it in ' + P.mateReaction + ' s)');
  toast('Throw it up!');
}

// The teammate's lob: arrives at the catch spot when your run gets you there in the air. You run on at your speed (a jog at
// least), take off where the carry of the oop jump reaches the body spot at the top, and the ball meets your hands there
// (at least oopMinFlight, so it is a lob).
function mateThrowOop() {
  const p = playerBody.translation(), sp = Math.hypot(pl.vx, pl.vz);
  const o = oopSpot(p, sp), run = Math.max(sp, P.jogSpeed);
  const dS = Math.hypot(o.S.x - p.x, o.S.z - p.z);
  const tA = Math.sqrt(2 * Math.max(0.05, oopJumpH(Math.min(1, sp / Math.max(0.1, P.sprintSpeed)))) / P.gravity);
  const air = Math.min(dS, Math.min(P.finishDriftMax, run) * tA);     // the ground the jump covers
  const T = Math.min(P.oopMaxFlight, Math.max(P.oopMinFlight, (dS - air) / run + tA));
  mateFace(o.C.x, o.C.z);
  const from = anchorWorld('hold', matePos(), mate.yaw), g = P.gravity;
  // the release velocity (and backspin) that has the ball at the catch spot T seconds from now, through the real flight
  let v = { x: (o.C.x - from.x) / T, y: (o.C.y - from.y + 0.5 * g * T * T) / T, z: (o.C.z - from.z) / T }, w = { x: 0, y: 0, z: 0 };
  for (let i = 0; i < 5; i++) {
    const vh = Math.hypot(v.x, v.z) || 1; w = { x: -(v.z / vh) * P.lobBackspin, y: 0, z: (v.x / vh) * P.lobBackspin };
    const at = mateFly(from, v, w, T);
    v = { x: v.x + (o.C.x - at.x) / T, y: v.y + (o.C.y - at.y) / T, z: v.z + (o.C.z - at.z) / T };
  }
  ctl.incoming = { intent: 'continue', t: simTime, oop: { C: o.C, S: o.S, H: o.H, at: simTime + T } };
  ballBody.setTranslation(from, true);
  setState('free', 'teammate passed');
  ballBody.setLinvel(v, true); ballBody.setAngvel(w, true);
  mate.cooldown = 0.6; mate.threwT = simTime; ctl.cooldown = 0;
  ctl.lastRelease = { kind: 'lob', x: from.x, z: from.z, t: simTime };
  const s = Math.hypot(v.x, v.y, v.z), a = Math.atan2(v.y, Math.hypot(v.x, v.z));
  log('OOP', 'Teammate throws the lob: ' + s.toFixed(1) + ' m/s at ' + (a * 180 / Math.PI).toFixed(0) + '°, arrives in ' + T.toFixed(2) + ' s at ' + o.C.y.toFixed(2) + ' m high, ' +
    Math.hypot(o.C.x - o.H.x, o.C.z - o.H.z).toFixed(2) + ' m in front of the rim (your hand can top out at ' + o.peak.toFixed(2) + ' m; you are ' + dS.toFixed(1) + ' m from the take-off spot at ' + sp.toFixed(1) + ' m/s)');
}

// THE TAKE-OFF (player.js, when you jump): with a lob in the air and you within oopJumpRange of the body spot, the jump is
// the dunk take-off and the body carries to the spot on a path fixed now, no faster than your run allows (like a finish
// from the ground). Returns the take-off speed, or 0 for an ordinary jump.
function oopTakeoff() {
  const inc = ctl.incoming, o = inc && inc.oop;
  if (!P.oopOn || !o || ctl.state !== 'free' || simTime - inc.t > 3) return 0;
  const p = playerBody.translation(), dS = Math.hypot(o.S.x - p.x, o.S.z - p.z);
  if (dS > P.oopJumpRange) return 0;
  const sp = Math.hypot(pl.vx, pl.vz), hx = o.H.x - p.x, hz = o.H.z - p.z, hd = Math.hypot(hx, hz) || 1;
  const closing = Math.max(0, (pl.vx * hx + pl.vz * hz) / hd), run = Math.min(1, closing / Math.max(0.1, P.sprintSpeed));
  const vert = oopJumpH(run), vy = Math.sqrt(2 * P.gravity * Math.max(0.05, vert)), tA = vy / P.gravity;
  const cap = Math.min(P.finishDriftMax, Math.max(sp, P.finishStandCarry)), carry = Math.min(dS / tA, cap);
  const ux = (o.S.x - p.x) / (dS || 1), uz = (o.S.z - p.z) / (dS || 1);
  pl.vx = ux * carry; pl.vz = uz * carry; pl.yaw = Math.atan2(hx, hz); pl.facingLock = true;
  const early = (o.at - simTime) - tA;          // + : you will be at the top before the ball gets there
  log('OOP', 'Take-off for the lob ' + dS.toFixed(2) + ' m from the spot at ' + sp.toFixed(1) + ' m/s (' + closing.toFixed(1) + ' toward the rim): jump ' + Math.round(vert * 100) + ' cm, carry ' + carry.toFixed(1) + ' m/s' + (carry * tA < dS - 0.02 ? ' (' + Math.round((dS - carry * tA) * 100) + ' cm short of the spot)' : '') +
    ', top in ' + Math.round(tA * 1000) + ' ms, the ball gets there ' + Math.abs(Math.round(early * 1000)) + ' ms ' + (early >= 0 ? 'after' : 'before') + ' that');
  return vy;
}

// THE CATCH (handling.js, when your hands get a pass). In the air within dunkRange of the rim, the input held now picks
// the finish: R2 = dunk, the shot stick = lay-in, nothing = a catch. inc: the pass that was coming (ctl.incoming).
function oopCaught(inc) {
  if (!P.oopOn || !inc || pl.grounded || ctl.state !== 'held' || ctl.pending) return false;
  const p = playerBody.translation(), H = goalFor(p.x), d = Math.hypot(H.x - p.x, H.z - p.z);
  if (d > P.dunkRange || H.s * p.x > H.s * H.x + 0.3) return false;   // not near the rim, or behind the board
  const stick = stickShot.held || (ctl.buffer && ctl.buffer.kind === 'stickShot' && simTime - ctl.buffer.t <= P.inputBuffer);
  const kind = frameInput.sprint ? 'dunk' : stick ? 'layup' : null;
  const b = ballBody.translation(), y = b.y.toFixed(2);
  if (!kind) { log('OOP', 'Caught ' + (inc.oop ? 'the lob' : 'the pass') + ' in the air ' + y + ' m high, ' + d.toFixed(2) + ' m from the rim, no finish asked (R2 dunks, the shot stick lays it in): you come down with it'); return false; }
  ctl.buffer = null; stickShot.held = false;
  const f = oopPlan(kind, inc);
  pl.yaw = Math.atan2(f.ux, f.uz); pl.facingLock = true; pl.capJump = false; pl.gathered = true;
  let T;
  if (kind === 'dunk') T = { x: H.x, y: Math.max(f.handPeak - 0.1, H.y + 0.04), z: H.z };
  else T = { x: f.apex.x + f.ux * P.layupReachFwd, y: Math.max(b.y, f.handPeak - 0.15), z: f.apex.z + f.uz * P.layupReachFwd };
  ctl.pending = { kind: 'shot', finish: kind, shotType: pickShotType({ finish: kind, oop: true }), t: 0, start: simTime, held: false, gather: 'gathered', plan: f, T, oop: { off: { x: b.x - p.x, y: b.y - p.y, z: b.z - p.z } } };
  ctl.pending.move = kind === 'dunk' ? dunkMove(f, H) : layupMove(f);   // the same moves as a ground finish (src/finishing.js)
  ballBody.setGravityScale(0, true);
  const fmt = v => (v >= 0 ? '+' : '') + Math.round(v * 100) + ' cm';
  log('OOP', 'Alley-oop ' + (kind === 'dunk' ? 'dunk (R2 held)' : 'lay-in (shot stick, no R2)') + ': caught ' + y + ' m high, ' + d.toFixed(2) + ' m from the rim, ' + (pl.vy >= 0 ? 'rising ' : 'falling ') + Math.abs(pl.vy).toFixed(1) + ' m/s' +
    (inc.oop ? ' (' + Math.round(Math.abs(simTime - inc.oop.at) * 1000) + ' ms ' + (simTime <= inc.oop.at ? 'before' : 'after') + ' the lob reached its spot)' : '') +
    '; hand tops out at ' + f.handPeak.toFixed(2) + ' m' + (kind === 'dunk' ? ', a clean dunk needs ' + (H.y + P.dunkClear).toFixed(2) + (f.gapH > 0.005 ? ', ' + Math.round(f.gapH * 100) + ' cm off the body spot' : '') + ': ' + (f.short <= 0 ? 'clean, ' + fmt(-f.short) + ' to spare' : fmt(-f.short) + ', a poor dunk') : ''));
  return true;
}

// The finish plan from the air: the same fields as finishPlan (finishing.js) reads, from where you are now. The body keeps
// the path it took off on; the hand tops out tA from now (the top of the jump, or oopMinCarry if you are already past it).
function oopPlan(kind, inc) {
  const p = playerBody.translation(), H = goalFor(p.x), g = P.gravity, vy = pl.vy, dunk = kind === 'dunk';
  const tUp = vy > 0 ? vy / g : 0, tA = Math.max(P.oopMinCarry, tUp);
  const feet = p.y - PLFEET;
  const feetTop = feet + (tA <= tUp ? vy * vy / (2 * g) : vy > 0 ? vy * tUp - 0.5 * g * tUp * tUp - 0.5 * g * P.fallMultiplier * (tA - tUp) ** 2 : vy * tA - 0.5 * g * P.fallMultiplier * tA * tA);
  const top = { x: p.x + pl.vx * tA, z: p.z + pl.vz * tA }, dTop = Math.hypot(H.x - top.x, H.z - top.z);
  const d = Math.hypot(H.x - p.x, H.z - p.z), ux = (H.x - p.x) / (d || 1), uz = (H.z - p.z) / (d || 1);
  const stand = dunk ? P.dunkStandoff : P.layupStandoff;
  const gapH = Math.max(0, dTop - stand) + Math.max(0, stand - dTop) * 0.5;
  const handPeak = dunk ? finishHandOverRim(feetTop, dTop) : feetTop + finishReach();   // a dunk: over the rim, from where you are (finishing.js)
  const short = dunk ? (H.y + P.dunkClear) - handPeak + Math.max(0, stand - dTop) * 0.5 : 0;
  const to = pl.takeoffPos || { x: p.x, z: p.z }, speed = Math.hypot(pl.vx, pl.vz);
  const closing = (pl.vx * ux + pl.vz * uz);
  return { kind, oop: true, takeoff: { x: to.x, z: to.z }, H, d: Math.hypot(H.x - to.x, H.z - to.z), ux, uz, vert: feetTop, vy, tA, carry: speed, gapH, handPeak, short, closing, speed,
    fall: Math.max(0, -vy), angle: Math.acos(Math.max(-1, Math.min(1, closing / Math.max(0.01, speed)))) * 180 / Math.PI,
    apex: { x: top.x, y: feetTop + PLFEET, z: top.z, feet: feetTop } };
}

// YOUR HANDS on an alley-oop finish, for the rig (handTargets in reach.js): both palms on the ball while it comes up from
// the catch; on a dunk the right hand takes it over the top for the slam.
function oopHands(b, sh, arm) {
  const pd = ctl.pending; if (!pd || !pd.oop) return null;
  const q = ballBody.translation(), r = P.ballRadius, rx = -Math.cos(b.yaw), rz = Math.sin(b.yaw), fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
  const s = Math.min(1, (simTime - pd.start) / Math.max(1e-3, pd.plan.tA));
  if (pd.finish === 'dunk' && (pd.slam || s > 0.6)) return { L: null, R: { ...reachClamp(sh.R, { x: q.x - fx * r * 0.6, y: q.y + r * 0.7, z: q.z - fz * r * 0.6 }, arm), w: 1 }, kind: 'oop' };
  return { L: { ...reachClamp(sh.L, { x: q.x - rx * r * 0.9, y: q.y, z: q.z - rz * r * 0.9 }, arm), w: 1 }, R: { ...reachClamp(sh.R, { x: q.x + rx * r * 0.9, y: q.y, z: q.z + rz * r * 0.9 }, arm), w: 1 }, kind: 'oop' };
}
