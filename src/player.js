// player.js: The controlled player: capsule mesh, hand marker, debug arrows, kinematic body and character controller, movement and jumping (stepPlayer), and the body bumping a loose ball.
'use strict';

const PR = 0.3, PH = 0.65;            // player capsule radius and half height (1.9 m tall)
// MESHES: every player has a set of these for when they have the ball or are on offence (the capsule, its nose,
// the ring under the feet and the hand marker); src/players.js makes one per player and binds the names below to
// the set of the player on offence in the current matchup.
function plMeshes(colour, handMat, head) {
  const player = new THREE.Group(); scene.add(player);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(PR, PH * 2, 8, 20), new THREE.MeshStandardMaterial({ color: colour, roughness: 0.55 }));
  body.castShadow = true; player.add(body); headCap(player, head || colour);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: '#fbf7ef', roughness: 0.5 }));
  nose.position.set(0, 0.45, PR); nose.castShadow = true; player.add(nose);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 40), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.renderOrder = 1; scene.add(ring);
  const pointer = new THREE.Mesh(new THREE.CircleGeometry(0.16, 3), ring.material);
  pointer.rotation.x = -Math.PI / 2; pointer.renderOrder = 1; scene.add(pointer);
  // Hand: a marker for the active hand anchor. A sprite or 3D model would draw its hand here instead.
  const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), handMat || new THREE.MeshStandardMaterial({ color: '#f1c7a0', roughness: 0.6 }));
  handMesh.castShadow = true; scene.add(handMesh);
  return { player, body, nose, ring, pointer, handMesh };
}
let { player, body, nose, ring, pointer, handMesh } = plMeshes(TEAM_BODY.home, undefined, HEAD_SHADE.home[0]);

const velArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0xffd23f, 0.15, 0.1);
const spinArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1, 0x3fe0ff, 0.15, 0.1);
velArrow.visible = spinArrow.visible = false;
scene.add(velArrow, spinArrow);

let playerBody = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(-3, PH + PR + 0.05, 2));
let playerCol = world.createCollider(RAPIER.ColliderDesc.capsule(PH, PR).setCollisionGroups(groups(G_PLAYER, G_WORLD | G_PLAYER)), playerBody);
// YOUR SIZE: height and wingspan (P.plHeight, P.plWingspan). Hand anchors and catch reach are written for the
// reference body below and scale from it. At the reference size nothing is rebuilt.
const PL_REF = { h: 2 * (PH + PR), w: 1.98 };
let plPH = PH, PLFEET = PH + PR + 0.02;                     // your capsule half height, and centre to floor
const plScale = () => P.plHeight / PL_REF.h;                // body proportions: hand heights, hand distances
const plReachScale = () => (0.5 * P.plHeight + 0.79 * P.plWingspan) / (0.5 * PL_REF.h + 0.79 * PL_REF.w);   // standing reach: release point, catches
function applyPlayerSize() {
  const ph = Math.max(0.2, P.plHeight / 2 - PR);
  // the drawn capsule first: scaled, not rebuilt (a new geometry would draw on Math.random, three.js ids, in the browser
  // only), and every time, because a player's capsule goes back to the reference size while they are off the ball
  body.scale.y = (ph + PR) / (PH + PR); nose.position.y = ph + PR - 0.5; headCapFit(player, 0, body.scale.y);
  if (Math.abs(ph - plPH) < 1e-9) return;
  const t = playerBody.translation(), y = t.y + (ph - plPH);
  world.removeCollider(playerCol, false);
  playerCol = world.createCollider(RAPIER.ColliderDesc.capsule(ph, PR).setCollisionGroups(groups(G_PLAYER, G_WORLD | G_PLAYER)), playerBody);
  playerBody.setTranslation({ x: t.x, y, z: t.z }, true); playerBody.setNextKinematicTranslation({ x: t.x, y, z: t.z });
  plPH = ph; PLFEET = ph + PR + 0.02;
  if (typeof CTX !== 'undefined' && CTX.att) { CTX.att.col = playerCol; CTX.att.ph = plPH; CTX.att.feet = PLFEET; }   // the player's record keeps their live collider (src/players.js)
  log('PLAYER', 'Size: ' + P.plHeight.toFixed(2) + ' m tall, ' + P.plWingspan.toFixed(2) + ' m wingspan, standing reach ' + (0.5 * P.plHeight + 0.79 * P.plWingspan).toFixed(2) + ' m');
}
applyPlayerSize();
// one character controller per body (src/players.js binds cc to the player on offence)
function makeCC() { const c = world.createCharacterController(0.02); c.setUp({ x: 0, y: 1, z: 0 }); c.enableSnapToGround(0.2); c.setSlideEnabled(true); c.setApplyImpulsesToDynamicBodies(false); return c; }
let cc = makeCC();

// The body state of the player on offence in the current matchup (each player has their own: src/players.js).
const newPl = () => ({ vx: 0, vy: 0, vz: 0, yaw: 0, grounded: false, coyote: 0, jumpBuf: 0, landVy: 0, landT: 0, stompCd: 0, stepD: 0, stepFoot: 1, finGather: null });   // stepD, stepFoot: the footfalls (src/pivot.js)
let pl = newPl();

function stepPlayer(dt) {
  // camera-relative wish direction
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw); // forward on the floor
  const rx = -fz, rz = fx;                              // right
  stepStance(dt);                                       // square, jog, sprint (R2) or protect (L2): sets speed, rates, turning and facing
  const S = curStance(), sp0 = Math.hypot(pl.vx, pl.vz), ballOwn = ballOwnOn();   // R3: the man with the ball on P1's body (src/movereal.js)
  let top = (ballOwn && stance.mode === 'sprint' ? ballTopOf() : S.top()) * (ctl.state === 'held' || ctl.state === 'dribble' ? (P.ownSpeed > 0 ? P.ownDribbleShare : P.dribbleSpeedMult) : 1);
  if (stance.mode === 'sprint') top *= fatMul(CTX.att, 'speed');   // M77: a tired body's top speed (src/fatigue.js; 1 with fatigue off or over half a bar)   // M43: the sourced dribble cost (data/reference/movement-speeds.json)
  // shooting: feet plant. No steering while the shot is loading (on the ground you stop, in the air you keep your drift)
  const shooting = (ctl.pending && ctl.pending.kind === 'shot') || pl.facingLock;   // facing lock lasts until you land
  let wx = rx * frameInput.x + fx * frameInput.y, wz = rz * frameInput.x + fz * frameInput.y;
  // SPEED BY DIRECTION: facing and movement are separate. Square or jogging, moving sideways to your facing is a slide
  // (moveSide) and moving away from it a backpedal (moveBack). A sprint always faces where it goes; protect has its own speed.
  if (pl.grounded && (stance.mode === 'square' || stance.mode === 'defend' || stance.mode === 'jog') && Math.hypot(wx, wz) > 0.05) {
    const a = Math.atan2(wx, wz) - pl.yaw, m = dirMult(a, P.moveSide, P.moveBack);
    top *= m; pl.dirMult = m;
  } else pl.dirMult = 1;
  pl.recoverT = Math.max(0, (pl.recoverT || 0) - (pl.grounded ? dt : 0));
  top *= moveSpeedMult() * pdefSpeedMult() * shotLandMult();   // shotLandMult: the landing of a jump shot (src/shooting.js)   // a dribble move, or the reach after a poke, costs speed                               // a dribble move in progress costs speed (hesitation: a near stop)
  // PLANT: a sharp change of direction at speed has to stop first. The feet are down for plantTime and the body only
  // brakes; then it goes the new way. A defender who has to reverse pays the same, which is what a crossover wins.
  if (!moveReal()) pl.plantT = Math.max(0, (pl.plantT || 0) - dt);   // Realistic movement keeps its own plant (src/movereal.js, below)
  if (!moveReal() && pl.grounded && !shooting && stance.mode !== 'protect' && pl.plantT <= 0 && P.plantTime > 0 && sp0 > P.plantSpeed && Math.hypot(wx, wz) > 0.5) {
    const turn = angDeg(Math.atan2(wx, wz) - Math.atan2(pl.vx, pl.vz));
    if (turn > P.plantAngle) { pl.plantT = P.plantTime; log('STANCE', 'Plant: ' + turn.toFixed(0) + '° change of direction at ' + sp0.toFixed(2) + ' m/s, feet down ' + (P.plantTime * 1000).toFixed(0) + ' ms, then braking ' + (sp0 / P.decel * 1000).toFixed(0) + ' ms'); }
  }
  if ((!moveReal() && pl.plantT > 0) || rulesFtLock()) { wx = 0; wz = 0; }   // free throws: feet stay on the line
  // DEAD BALL (src/pivot.js): the gather steps bring the feet to a stop, then the pivot foot stays down and the stick
  // steps with the other foot (the body is kept within a stride of the planted foot, below)
  const landed = stepFootfall(dt, sp0), dead = footBound() && pl.grounded && !pl.finGather;   // a gather's two steps are the finish's own (src/finishing.js)
  if (dead) { const f = pivotStep(sp0, wx, wz, top, landed); wx = f.wx; wz = f.wz; top = f.top; }
  pl.cap = top;                                         // this step's top speed, for the bug log (src/buglog.js)
  // R1: while the legs load for a shot that started on the tilt (hopIn, src/shooting.js) he keeps the drift he leaves the floor with, as in the air:
  // no steering and no braking. Braked here, every shot on the move went straight up (0 m/s at take-off, where the capped drift is up to 2.5).
  const loading = shooting && pl.grounded && !!ctl.pending && ctl.pending.hopIn > 0;
  const tx = loading ? pl.vx : shooting ? 0 : wx * top;
  const tz = loading ? pl.vz : shooting ? 0 : wz * top;
  // accelerate toward the target velocity; braking/reversing uses the (stronger) decel
  const dx = tx - pl.vx, dz = tz - pl.vz, dl = Math.hypot(dx, dz);
  const braking = (tx * pl.vx + tz * pl.vz) < 0 || Math.hypot(tx, tz) < Math.hypot(pl.vx, pl.vz) - 1e-3;
  let rate = S.rate(braking, sp0) * (braking ? 1 : fatMul(CTX.att, 'accel'));   // M77: speeding up, not braking
  // REALISTIC MOVEMENT (src/movereal.js): braking steps and a plant foot hold the body; otherwise the speed change below is
  // kept within what a body can brake and curve. Not while shooting, gathering, pivoting, protecting or in the air.
  const vx0 = pl.vx, vz0 = pl.vz, who = (CTX.att && CTX.att.id) || 'you';
  const realOn = moveReal() && pl.grounded && !shooting && !dead && !pl.finGather && stance.mode !== 'protect' && !rulesFtLock();
  if (moveReal() && !realOn) { if (pl.rp) log('MOVE', who + ': plant dropped (' + (!pl.grounded ? 'in the air' : shooting ? 'shooting' : dead ? 'dead ball' : pl.finGather ? 'gather' : 'protect') + ')'); pl.rp = null; pl.plantT = 0; pl.mvPh = !pl.grounded ? 'air' : 'other'; }
  const realHeld = realOn && realStep(pl, who, tx, tz, dt, realRateYou(), true, ballOwn ? P.defBrake : 0);   // R3: P1's braking for his plants
  if (!pl.grounded) rate *= shooting || (pl.reboundJump && Math.hypot(frameInput.x, frameInput.y) < 0.2) ? 0 : P.airControl;   // an assisted rebound jump keeps its take-off line unless you steer
  if (realHeld) { /* the plant or its braking steps set the velocity (src/movereal.js) */ }
  else if (ballOwn && realOn) ballBodyAccel(pl, tx, tz, dt);   // R3: P1's start (by his quickness, falling to nothing at his own top speed), braking and grip
  else if (pl.grounded && stance.mode !== 'protect' && sp0 > P.jogSpeed + 0.05 && dl > 0) {
    // faster than a jog: speeding up along your line builds at sprintAccel, while slowing down and cutting sideways
    // both use the reduced sprint braking, so a cut from a sprint is a smooth wide arc at any angle
    const ux = pl.vx / sp0, uz = pl.vz / sp0, par = dx * ux + dz * uz, qx = dx - par * ux, qz = dz - par * uz, ql = Math.hypot(qx, qz);
    const pr = (par > 0 ? P.sprintAccel * fatMul(CTX.att, 'accel') : P.decel * P.sprintDecel) * dt, cr = P.decel * P.sprintDecel * dt;
    const dp = Math.max(-pr, Math.min(pr, par)), kq = ql > cr ? cr / ql : 1;
    pl.vx += ux * dp + qx * kq; pl.vz += uz * dp + qz * kq;
  } else if (dl > 0) { const k = Math.min(1, rate * dt / dl); pl.vx += dx * k; pl.vz += dz * k; }
  if (realOn && !realHeld && !ballOwn) realLimit(pl, vx0, vz0, dt, realRateYou(), who);
  // M63 (airKeep): in the air nothing brakes the body: the stick (at airControl, its own slider, which can be 0) may bend the line or
  // add speed, but the horizontal speed never falls below what it left the floor with. Only a body contact (below) or a wall slows it.
  // Not for shots, finishes, the dunk's grip or an assisted rebound jump, which set their own air movement. A jump with the ball keeps
  // the speed it has after its own drift cap (capShotDrift at take-off, src/shooting.js: it may become a shot), which is not changed.
  if (P.airKeep > 0 && !pl.grounded && !shooting && !pl.finGather && !pl.dunkGrip && !pl.reboundJump && pl.airV0 > 0) {
    const s = Math.hypot(pl.vx, pl.vz);
    if (s < pl.airV0) { if (s > 1e-6) { pl.vx *= pl.airV0 / s; pl.vz *= pl.airV0 / s; } else { pl.vx = vx0; pl.vz = vz0; } }
  }
  if (pl.planted) { const s = Math.hypot(pl.vx, pl.vz); if (pl.grounded) pl.planted = false; else if (s > pl.airV0 && s > 1e-6) { pl.vx *= pl.airV0 / s; pl.vz *= pl.airV0 / s; } }   // 6c: there is nothing to push off in the air: the stick may bend his line, not give back the run the plant took
  { const L = typeof rulesThrowInLimit === 'function' && rules.inbound ? rulesThrowInLimit(playerBody.translation(), pl.vx, pl.vz, dt) : null; if (L) { pl.vx = L.vx; pl.vz = L.vz; }
    if (rules.inbound) { const c = inboundShort(pl.vx, pl.vz, dt); pl.vx = c.vx; pl.vz = c.vz; } }   // M80: a throw-in's thrower stays within 1 m of the spot along the line
  // BODY CONTACT (src/contact.js): touching another body, the speed along the contact is the pair's
  contactWant('you', tx, tz); { const c0 = contactVel('you', pl.vx, pl.vz), c = inboundPushed(playerBody.translation(), pl.vx, pl.vz, c0.vx, c0.vz); pl.vx = c.vx; pl.vz = c.vz; }
  if (pl.finGather) { const g = pl.finGather, br = finGatherPace(g); pl.vx = g.vx0 * br; pl.vz = g.vz0 * br; }   // the gather keeps its own run (src/finishing.js)

  // vertical: coyote time + jump buffer for forgiving, arcade-tight jumps
  pl.coyote = pl.grounded ? P.coyoteTime : Math.max(0, pl.coyote - dt);
  pl.jumpBuf = Math.max(0, pl.jumpBuf - dt);
  if (pl.jumpBuf > 0 && (shotBlocksJump() || pl.recoverT > 0)) pl.jumpBuf = 0;   // and no jumping out of a jump shot's landing   // a free throw (or any shot type that stays down): Cross does nothing
  if (pl.jumpBuf > 0 && pl.coyote > 0) { log('PLAYER', 'Jump at ' + Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s'); pl.vy = oopTakeoff() || P.jumpSpeed * fatJumpV(CTX.att); pl.jumpBuf = 0; pl.coyote = 0; pl.grounded = false; pl.takeoff = simTime; pl.gathered = false;
    { const tp = playerBody.translation(); pl.takeoffPos = { x: tp.x, z: tp.z }; }
    pl.reboundJump = false; let planted = false;
    if (ctl.state === 'free' && !(ctl.incoming && ctl.incoming.oop)) {   // a jump for a loose ball or a rebound takes off toward it (src/reach.js)
      const m = Math.min(1, Math.hypot(frameInput.x, frameInput.y)), sl = Math.hypot(wx, wz) || 1;
      if (reboundPlantOn() && reachFreeBall('you')) { const v = Math.hypot(pl.vx, pl.vz), R = reboundPlant(reachBody('you'), pl.vy); if (R.k < 1) { planted = true; pl.vx = R.vx; pl.vz = R.vz; pl.reboundJump = true; log('PLAYER', 'Planted for the ball: ' + v.toFixed(2) + ' -> ' + (v * R.k).toFixed(2) + ' m/s'); } }   // 6c (src/reach.js)
      const A = reboundAssist('you', { ...reachBody('you'), vy: 0, planted }, pl.vy, { x: wx / sl, z: wz / sl, m: pl.plantT > 0 ? 0 : m }, P.rateRebound);
      if (A) { pl.vx = A.vx; pl.vz = A.vz; pl.reboundJump = true; }
    }
    pl.jumpHeld = ctl.state === 'held' && !ctl.pending;   // up holding the ball: it has to be let go before the landing
    if ((ctl.state === 'held' || ctl.state === 'dribble') && !(P.jumpBallKeep > 0)) { pl.capJump = true; capShotDrift('jump with the ball'); }   // a jump with the ball may become a shot. M67 (jumpBallKeep on): no cap at take-off; a shot started in the air caps its own drift from that moment (src/shooting.js, capShotDrift('shot') and capJump)
    pl.planted = planted;
    pl.airV0 = Math.hypot(pl.vx, pl.vz);   // M63: the speed it leaves the floor with (after a rebound jump's assist and a jump with the ball's drift cap)
    if (ctl.pending && ctl.pending.kind === 'shot') { const sp = Math.hypot(pl.vx, pl.vz); pl.vx *= P.shotCarry; pl.vz *= P.shotCarry; pl.gathered = true; ctl.pending.gather = 'gathered'; log('PLAYER', 'Shot gather at take-off: ' + sp.toFixed(2) + ' -> ' + (sp * P.shotCarry).toFixed(2) + ' m/s'); } }
  else if (pl.grounded && pl.vy <= 0) pl.vy = 0;    // snap-to-ground keeps us on the floor; pushing down makes Rapier stall for a step
  else pl.vy -= P.gravity * (pl.vy < 0 ? P.fallMultiplier : 1) * dt;

  if (pl.capJump) { if (pl.grounded && pl.vy <= 0) pl.capJump = false; else capShotDrift('air', true); }   // the cap holds for the whole jump
  // PIVOT: the planted foot stays where it is, so the body goes only where a step of the free foot can take it (and a
  // turn of the hips swings it round the planted foot). Further would lift the pivot foot: a travel, so the step stops.
  if (pl.dunkGrip && typeof stepDunkGrip === 'function') stepDunkGrip(dt);   // M55: hanging on the rim after a dunk (dunkPhysics): the arm holds the shoulder to the grip
  const want = { x: pl.vx * dt, y: pl.vy * dt, z: pl.vz * dt }, pivoting = dead && ctl.pivot && ctl.pivot.foot;
  if (pivoting) {
    // the swing of a turn comes first, and a step shares the legs with it: together no faster than a step alone
    const tp = playerBody.translation(), sw = ctl.pending ? tp : pivotSwing(tp), most = P.pivotStepSpeed * dt;
    const k = most > 0 ? Math.max(0, 1 - Math.hypot(sw.x - tp.x, sw.z - tp.z) / most) : 0, n = pivotClamp({ x: sw.x + want.x * k, z: sw.z + want.z * k });
    want.x = n.x - tp.x; want.z = n.z - tp.z;
  }
  cc.computeColliderMovement(playerCol, want, undefined, groups(G_PLAYER, G_WORLD | G_PLAYER));   // bodies block bodies: you can't run through the defender
  const m0 = cc.computedMovement(), m = { x: m0.x, y: m0.y, z: m0.z };
  // M147: in a finish's two strides he goes no further than his own run takes him. Sliding along a man he touches, the controller hands back up to five times the step it was asked for
  // (27 cm for 5), which threw him up to 2 m past the spot his strides were planned to.
  if (pl.finGather && pl.finGather.hold > 0) { const w = Math.hypot(want.x, want.z), o = Math.hypot(m.x, m.z); if (o > w && o > 1e-9) { m.x *= w / o; m.z *= w / o; } }
  if (pivoting) { const tp = playerBody.translation(), n = pivotClamp({ x: tp.x + m.x, z: tp.z + m.z }); m.x = n.x - tp.x; m.z = n.z - tp.z; }   // a slide along another body stays within the stride too
  const wasG = pl.grounded;
  pl.grounded = cc.computedGrounded();
  if (pl.vy > 0 && pl.grounded && !wasG) pl.grounded = false; // still rising: not a landing
  if (wasG !== pl.grounded) log('PLAYER', pl.grounded ? 'Landed' : 'Left ground');
  if (pl.grounded && !wasG) pl.reboundJump = false;
  if (pl.grounded && !wasG) { if (pl.jumpHeld && ctl.state === 'held' && (!ctl.pending || ctl.pending.fromShot)) rulesTravel(ctl.pivot ? 'lifted the pivot foot (a jump) and came down still holding the ball' : 'jumped holding the ball and came down with it'); pl.jumpHeld = false; }
  // a jump from the dribble that lands with the ball is a jump stop: both feet come down together, and they stop there
  if (pl.grounded && !wasG && footBound() && !ctl.pivot && !ctl.gather) { ctl.gather = { sp: Math.hypot(pl.vx, pl.vz), first: 0, x: 0, z: 0, jump: true }; log('RULES', 'Jump stop: landed on both feet with the ball at ' + ctl.gather.sp.toFixed(2) + ' m/s'); }
  const wantH = Math.hypot(pl.vx, pl.vz);
  // what actually happened becomes the velocity (walls stop you dead, no stored speed)
  { const got = Math.hypot(m.x, m.z) / dt, k = got > wantH + 1e-6 ? wantH / got : 1; pl.vx = m.x / dt * k; pl.vz = m.z / dt * k; }   // a push out of an overlap never becomes speed
  { const c0 = contactKeep('you', pl.vx, pl.vz), c = inboundPushed(playerBody.translation(), pl.vx, pl.vz, c0.vx, c0.vz); pl.vx = c.vx; pl.vz = c.vz; }   // in contact: the pair's speed (src/contact.js)
  if (wantH > 1 && Math.hypot(pl.vx, pl.vz) < wantH * 0.5) { const tN = simTime * 1000; if (!stepPlayer.blk || tN - stepPlayer.blk > 1000) log('PLAYER', 'Blocked by wall at ' + wantH.toFixed(2) + ' m/s'); stepPlayer.blk = tN; }
  pl.landT = Math.max(0, pl.landT - dt); pl.stompCd = Math.max(0, pl.stompCd - dt);
  if (pl.grounded && !wasG && pl.vy < -1) { pl.landVy = pl.vy; pl.landT = 0.05; }
  if (pl.grounded && !wasG) shotLanded(pl.vy, Math.hypot(pl.vx, pl.vz));
  if (pl.grounded && pl.vy < 0) pl.vy = 0;
  const p = playerBody.translation();
  playerBody.setNextKinematicTranslation({ x: p.x + m.x, y: p.y + m.y, z: p.z + m.z });

  const sp = Math.hypot(pl.vx, pl.vz);
  // shot types can lock facing: the normal jump shot stays squared to the basket from wind-up until landing
  const pend = ctl.pending, st = pend && pend.kind === 'shot' ? shotTypeOf(pend) : null;
  if (pl.facingLock && pl.grounded && !pend && !pl.finGather) pl.facingLock = false;
  const locked = (st && st.lockFacing) || pl.facingLock;
  // protect: the body turns its back or shoulder to the defender whatever way you move (no defender: facing held)
  // square: the hips face the basket you attack whatever way you move, turning at hipTurnRate (defend: they face the ball)
  const squareUp = (stance.mode === 'square' || stance.mode === 'defend') && !locked && pl.grounded;
  // pivoting: the body faces where the stick steps, not where the swing round the planted foot happens to carry it
  const target = squareUp ? stance.focusYaw : stance.mode === 'protect' ? stance.faceYaw : pivoting ? (Math.hypot(wx, wz) > 0.3 ? Math.atan2(wx, wz) : null) : (sp > 0.25 ? Math.atan2(pl.vx, pl.vz) : null);
  const yaw0 = pl.yaw;
  if (squareUp) pl.yaw = hipTurn(pl.yaw, stance.focusYaw, sp, dt);
  else if (target !== null && !locked) {
    let d = target - pl.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    pl.yaw += d * (1 - Math.exp(-S.turn() * dt));
  }
  // P3 (turnRateOn): a pass on its way turns him to the throw at his own rate (src/movereal.js), not back to where he runs
  if (turnOn() && pend && pend.kind !== 'shot' && pend.dir) { pl.yaw = yaw0; pl.turnAim = Math.atan2(pend.dir.x, pend.dir.z); }
  // a turn on the pivot foot swings the body round it (next step, above), at the speed of a step. A shot or a pass
  // squares the shoulders as it always does: the feet stay where they are.
  if (pivoting && !ctl.pending) pl.yaw = pivotTurnCap(yaw0, pl.yaw, dt);
  else if (ctl.pivot) ctl.pivot.yaw = pl.yaw;
}

function ballPlayerContact() {
  const pp = playerBody.translation(), b = ballBody.translation(), r = P.ballRadius;
  const cy = Math.min(Math.max(b.y, pp.y - plPH), pp.y + plPH);
  let nx = b.x - pp.x, ny = b.y - cy, nz = b.z - pp.z;
  const d = Math.hypot(nx, ny, nz), minD = PR + r;
  if (d >= minD) return;
  if (reachCanSecure('you')) return;                   // the hands are on it: it is caught next step, not bounced off the head
  rulesTouch('you');
  if (d < 1e-5) { nx = Math.sin(pl.yaw); ny = 0; nz = Math.cos(pl.yaw); } else { nx /= d; ny /= d; nz /= d; }
  // A ball on the floor hit from above is pinned between player and floor. The horizontal shove
  // below uses a flattened normal (no driving it into the floor); the vertical part is the stomp.
  const nyT = ny, hT = Math.hypot(nx, nz);
  const pinned = ny < 0 && b.y - r < 0.05;
  if (pinned) { const h = hT || 1; nx /= h; nz /= h; ny = 0; }
  const pen = minD - d;
  const c = { x: b.x + nx * pen, y: Math.max(b.y + ny * pen, r), z: b.z + nz * pen };
  ballBody.setTranslation(c, true);

  const m = P.ballMass, v = ballBody.linvel(), w = ballBody.angvel();
  // on the landing step the controller has already zeroed vy, so use the speed we hit with
  const vyHit = pl.landT > 0 ? Math.min(pl.vy, pl.landVy) : pl.vy;
  const pvx = pl.vx * P.bumpPush, pvy = vyHit * P.bumpPush, pvz = pl.vz * P.bumpPush;

  // STOMP: vertical closing speed along the true contact normal. The ball squirts out sideways
  // and the floor throws the downward share back up (scaled by ball bounciness).
  if (pinned && pl.stompCd <= 0) {
    const cs = Math.max(0, v.y - pvy) * -nyT;           // closing speed from the vertical motion
    if (cs > 0.3) {
      const dn = (1 + P.bumpBounce) * cs;
      const out = dn * hT, up = dn * -nyT * P.restitution;
      ballBody.applyImpulse({ x: nx * out * m, y: up * m, z: nz * out * m }, true);
      pl.stompCd = 0.15;
      log('BUMP', 'Player landed on ball at ' + (-vyHit).toFixed(2) + ' m/s down: ball out ' + out.toFixed(2) + ' m/s, up ' + up.toFixed(2) + ' m/s');
    }
  }

  const rvn = (v.x - pvx) * nx + (v.y - pvy) * ny + (v.z - pvz) * nz;
  if (rvn >= 0) return;                                // already separating
  const jn = m * (-(1 + P.bumpBounce) * rvn);          // player acts as infinite mass
  if (-rvn > 0.5) log('BUMP', 'Player hit ball at ' + (-rvn).toFixed(2) + ' m/s (player ' + Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s across, ' + pl.vy.toFixed(2) + ' m/s vertical)');
  ballBody.applyImpulse({ x: nx * jn, y: ny * jn, z: nz * jn }, true);
  // glancing friction at the contact point puts spin on the ball
  const rcx = -nx * r, rcy = -ny * r, rcz = -nz * r;
  let cvx = v.x + (w.y * rcz - w.z * rcy) - pvx, cvy = v.y + (w.z * rcx - w.x * rcz) - pvy, cvz = v.z + (w.x * rcy - w.y * rcx) - pvz;
  const cn = cvx * nx + cvy * ny + cvz * nz;
  cvx -= cn * nx; cvy -= cn * ny; cvz -= cn * nz;
  const meff = 0.4 * m;                                // hollow sphere tangential effective mass
  let jx = -cvx * meff * P.bumpGrip, jy = -cvy * meff * P.bumpGrip, jz = -cvz * meff * P.bumpGrip;
  const jl = Math.hypot(jx, jy, jz), jmax = 0.8 * jn;
  if (jl > jmax) { const s = jmax / jl; jx *= s; jy *= s; jz *= s; }
  ballBody.applyImpulseAtPoint({ x: jx, y: jy, z: jz }, { x: c.x + rcx, y: c.y + rcy, z: c.z + rcz }, true);
}
