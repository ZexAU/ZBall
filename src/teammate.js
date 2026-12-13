// teammate.js: The wandering teammate: catch intents and the motion plan passes lead, catching, calling for the ball, and passing back.
'use strict';

/* ============================================================
   TEAMMATE: walks between random spots, catches passes thrown near
   them, and passes back when you call for the ball. No collider yet.
   ============================================================ */
/* CATCH INTENTS: what a receiver does with their feet while the ball is coming.
   Chosen before the ball arrives (AI decision, or the human's stick), so passes can lead them exactly. */
const CATCH_INTENTS = {
  continue: { label: 'Continue', speed: 1.0, decel: 0,    face: 'move' },  // keep running at full speed
  ease:     { label: 'Ease',     speed: 0.6, decel: 0.3,  face: 'move' },  // slow slightly into the catch
  set:      { label: 'Set',      speed: 0,   decel: 0.15, face: 'ball' }   // plant and square up (catch-and-shoot)
};
function mateChooseIntent() { return P.mateIntent === 'auto' ? 'continue' : P.mateIntent; } // AI hook: later from the play
// Commit the receiver to a motion plan: linear change from current velocity to intent speed over decel time.
function mateCommit(intent) {
  const it = CATCH_INTENTS[intent], sp = Math.hypot(mate.vx, mate.vz);
  const ux = sp > 0.05 ? mate.vx / sp : 0, uz = sp > 0.05 ? mate.vz / sp : 0;
  mate.plan = { intent, x0: mate.x, z0: mate.z, v0: sp, v1: sp * it.speed, T: it.decel, ux, uz, t0: simTime };
}
function matePlanAt(t) {                          // where the plan puts the receiver t seconds from commit
  const pl0 = mate.plan, T = pl0.T;
  const dist = t <= T ? pl0.v0 * t + (pl0.v1 - pl0.v0) * t * t / (2 * (T || 1)) : (pl0.v0 + pl0.v1) / 2 * T + pl0.v1 * (t - T);
  return { x: pl0.x0 + pl0.ux * dist, z: pl0.z0 + pl0.uz * dist };
}
const mate = { x: 4, z: -2, vx: 0, vz: 0, yaw: Math.PI, px: 4, pz: -2, pyaw: Math.PI, wx: 4, wz: -2, wait: 1, cooldown: 0, callT: -1, receiving: false };
const mateGroup = new THREE.Group(); scene.add(mateGroup);
{
  const mb = new THREE.Mesh(new THREE.CapsuleGeometry(PR, PH * 2, 8, 20), new THREE.MeshStandardMaterial({ color: '#3fb0e0', roughness: 0.55 }));
  mb.castShadow = true; mateGroup.add(mb);
  const mn = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: '#fbf7ef', roughness: 0.5 }));
  mn.position.set(0, 0.45, PR); mateGroup.add(mn);
}
const mateRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 40), new THREE.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: 0.7, depthWrite: false }));
mateRing.rotation.x = -Math.PI / 2; mateRing.renderOrder = 1; scene.add(mateRing);
const mateHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), handMesh.material); mateHand.castShadow = true; scene.add(mateHand);
const matePos = () => ({ x: mate.x, y: FEET, z: mate.z });     // same body as the player: centre sits FEET above the floor
function mateFace(x, z) { mate.yaw = Math.atan2(x - mate.x, z - mate.z); }
function stepMate(dt) {
  mate.px = mate.x; mate.pz = mate.z; mate.pyaw = mate.yaw;
  mate.cooldown = Math.max(0, mate.cooldown - dt);
  const pp = playerBody.translation();
  const hasBall = ctl.state === 'mate';
  if (mate.receiving && mate.plan) {              // follow the committed catch plan exactly
    const t = simTime - mate.plan.t0, q = matePlanAt(t + dt), it = CATCH_INTENTS[mate.plan.intent];
    mate.vx = (q.x - mate.x) / dt; mate.vz = (q.z - mate.z) / dt;
    if (it.face === 'ball') { const b = ballBody.translation(); mateFace(b.x, b.z); }
    else if (Math.hypot(mate.vx, mate.vz) > 0.2) mate.yaw = Math.atan2(mate.vx, mate.vz);
  } else if (hasBall && mate.holdIntent === 'set') { // planted: stand and face you
    mate.vx = mate.vz = 0; mateFace(pp.x, pp.z);
  } else {
    if (!hasBall) mate.callT = -1;
    if (mate.wait > 0) { mate.wait -= dt; mate.vx *= 0.8; mate.vz *= 0.8; }
    else {
      let dx = mate.wx - mate.x, dz = mate.wz - mate.z; const d = Math.hypot(dx, dz);
      if (d < 0.3) {                              // pick a new spot away from you
        mate.wait = 0.6 + Math.random() * 1.4;
        for (let i = 0; i < 10; i++) { mate.wx = (Math.random() * 2 - 1) * 11; mate.wz = (Math.random() * 2 - 1) * 5.5; if (Math.hypot(mate.wx - pp.x, mate.wz - pp.z) > 3.5) break; }
      } else {
        const tx = dx / d * P.mateSpeed, tz = dz / d * P.mateSpeed, k = 1 - Math.exp(-6 * dt);
        mate.vx += (tx - mate.vx) * k; mate.vz += (tz - mate.vz) * k;
      }
    }
    // keep out of your way
    const ax = mate.x - pp.x, az = mate.z - pp.z, ad = Math.hypot(ax, az);
    if (ad < 1.0 && ad > 1e-3) { mate.vx += ax / ad * 3 * dt * 10; mate.vz += az / ad * 3 * dt * 10; }
    if (Math.hypot(mate.vx, mate.vz) > 0.2) mate.yaw = Math.atan2(mate.vx, mate.vz);
  }
  mate.x = Math.min(Math.max(mate.x + mate.vx * dt, -WALL_X + 0.5), WALL_X - 0.5);
  mate.z = Math.min(Math.max(mate.z + mate.vz * dt, -WALL_Z + 0.5), WALL_Z - 0.5);

  if (hasBall) {
    const h = anchorWorld('hold', matePos(), mate.yaw), b = ballBody.translation();
    ballBody.setLinvel({ x: mate.vx + (h.x - b.x) * 30, y: (h.y - b.y) * 30, z: mate.vz + (h.z - b.z) * 30 }, true);
    ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);   // held balls don't spin
    if (mate.callT >= 0) { mate.callT -= dt; if (mate.callT < 0) mateThrow(); }
    return;
  }
  // catch: a loose ball passing through the teammate's hands zone
  if (ctl.state === 'free' && mate.cooldown <= 0 && !mouse.drag) {
    const b = ballBody.translation(), v = ballBody.linvel();
    const d = Math.hypot(b.x - mate.x, b.z - mate.z), hgt = b.y;
    if (d < P.mateCatch && hgt > 0 && hgt < 2.3) {
      const sp = Math.hypot(v.x, v.y, v.z);
      const intent = mate.plan && mate.receiving ? mate.plan.intent : 'continue';
      setState('mate', 'teammate caught it at ' + sp.toFixed(2) + ' m/s, ' + hgt.toFixed(2) + ' m high, intent ' + intent + ', moving ' + Math.hypot(mate.vx, mate.vz).toFixed(2) + ' m/s, ' + d.toFixed(2) + ' m from body');
      ballBody.setGravityScale(0, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
      mate.receiving = false; mate.callT = -1; mate.holdIntent = intent; mate.plan = null;
      if (intent !== 'set') { mate.wx = mate.x + mate.vx * 3; mate.wz = mate.z + mate.vz * 3; mate.wx = Math.max(-11, Math.min(11, mate.wx)); mate.wz = Math.max(-5.5, Math.min(5.5, mate.wz)); mate.wait = 0; }
      if (ctl.gripRestore) { ballCol.setFriction(P.ballFriction); ctl.gripRestore = false; }
    }
  }
  if (mate.receiving && (ctl.state !== 'free' || simTime - mate.recvT > 3)) { mate.receiving = false; mate.plan = null; }
}
// teammate's pass to you: an outcome-first chest pass to your chest, leading you if you're moving
function mateThrow() {
  const from = anchorWorld('hold', matePos(), mate.yaw), g = P.gravity, s = P.passSpeed;
  const pp = playerBody.translation();
  const chest = { x: pp.x, y: pp.y - PLFEET + 1.2 * plScale(), z: pp.z };       // aim at your body's chest: catch works from any facing
  // your catch intent comes from the stick: held = Continue (lead you), released = Set (aim where you'll stop)
  const intent = Math.hypot(frameInput.x, frameInput.y) > 0.2 ? 'continue' : 'set';
  const sp = Math.hypot(pl.vx, pl.vz), stopD = sp * sp / (2 * Math.max(1, P.decel));
  let tx = chest.x, tz = chest.z, a = 0;
  for (let i = 0; i < 3; i++) {
    const D = Math.hypot(tx - from.x, tz - from.z);
    a = launchAngle(D, chest.y - from.y, s, g); if (a === null) a = Math.PI / 4;
    const t = D / (s * Math.cos(a)) * 1.04;
    if (intent === 'continue') { tx = chest.x + pl.vx * t * P.mateLead; tz = chest.z + pl.vz * t * P.mateLead; }
    else if (sp > 0.05) { tx = chest.x + pl.vx / sp * stopD; tz = chest.z + pl.vz / sp * stopD; }
  }
  ctl.incoming = { intent, t: simTime };
  const hx = tx - from.x, hz = tz - from.z, hl = Math.hypot(hx, hz) || 1;
  const v = { x: hx / hl * s * Math.cos(a), y: s * Math.sin(a), z: hz / hl * s * Math.cos(a) };
  ballBody.setTranslation(from, true);
  setState('free', 'teammate passed');
  ballBody.setLinvel(v, true);
  ballBody.setAngvel({ x: -(v.z / hl) * P.passSpin * hl / Math.hypot(v.x, v.z), y: 0, z: (v.x / hl) * P.passSpin * hl / Math.hypot(v.x, v.z) }, true);
  mate.cooldown = 0.6; ctl.cooldown = 0;
  ctl.lastRelease = { kind: 'chest', x: from.x, z: from.z, t: simTime };
  log('MATE', 'Passed to you (your intent: ' + intent + '): ' + s.toFixed(1) + ' m/s at ' + (a * 180 / Math.PI).toFixed(1) + '°, ' + Math.hypot(hx, hz).toFixed(1) + ' m, leading you by ' + Math.hypot(tx - chest.x, tz - chest.z).toFixed(2) + ' m');
}
function callForBall() {
  if (mate.callT >= 0) return;
  mate.callT = P.mateReaction;
  log('CALL', 'Called for the ball (teammate passes in ' + P.mateReaction + ' s)');
  toast('Ball!');
}
// does a pass in direction dir go to the teammate?
function passTarget(dir) {
  const p = playerBody.translation(), dx = mate.x - p.x, dz = mate.z - p.z, d = Math.hypot(dx, dz);
  if (d < 1.5) return null;
  const ang = Math.acos(Math.max(-1, Math.min(1, (dx * dir.x + dz * dir.z) / d))) * 180 / Math.PI;
  return ang <= P.passAssist ? 'mate' : null;
}
