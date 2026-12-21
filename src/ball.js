// ball.js: The ball: mesh, height blob, rigid body and collider, air drag and Magnus spin, floor rolling and bounce bookkeeping, and placeBall (reset / drop test).
'use strict';

function ballTexture() {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#e2672c'; g.fillRect(0, 0, W, H);
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,220,180,.08)'; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
  g.strokeStyle = '#1b1310'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  for (const u of [0, 0.5, 1]) { g.beginPath(); g.moveTo(u * W, 0); g.lineTo(u * W, H); g.stroke(); }
  for (const u of [0.25, 0.75]) for (const sgn of [-1, 1]) {
    g.beginPath();
    for (let i = 0; i <= 40; i++) { const v = i / 40; const x = (u + sgn * 0.11 * Math.sin(Math.PI * v)) * W; i ? g.lineTo(x, v * H) : g.moveTo(x, v * H); }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.75 }));
ballMesh.castShadow = true; scene.add(ballMesh);

function blobTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}
// soft contact shadow under the ball: reads height clearly in the isometric view
const ballBlob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }));
ballBlob.rotation.x = -Math.PI / 2; ballBlob.renderOrder = 1; scene.add(ballBlob);

const ballBody = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 1.5, 0).setCcdEnabled(true).setAngularDamping(P.spinDamping));
let ballCol = null;
function buildBallCollider() {
  if (ballCol) world.removeCollider(ballCol, true);
  const r = P.ballRadius, m = P.ballMass, I = (2 / 3) * m * r * r; // hollow shell, like a real ball
  ballCol = world.createCollider(RAPIER.ColliderDesc.ball(r)
    .setMassProperties(m, { x: 0, y: 0, z: 0 }, { x: I, y: I, z: I }, { x: 0, y: 0, z: 0, w: 1 })
    .setRestitution(P.restitution).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Multiply)
    .setFriction(P.ballFriction).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min)
    .setCollisionGroups(groups(G_BALL, G_WORLD)), ballBody);
  ballMesh.scale.setScalar(r);
}
buildBallCollider();

const ballState = { onGround: false, slip: 0, prevVy: 0, peak: null, bounces: 0, rising: false };

function ballAirForces(dt) {
  if (ballState.onGround) return;
  const v = ballBody.linvel(), w = ballBody.angvel(), s = Math.hypot(v.x, v.y, v.z);
  const k = -P.airDrag * s;                           // quadratic drag
  const mx = w.y * v.z - w.z * v.y, my = w.z * v.x - w.x * v.z, mz = w.x * v.y - w.y * v.x; // Magnus: w × v
  ballBody.applyImpulse({ x: (k * v.x + P.magnus * mx) * dt, y: (k * v.y + P.magnus * my) * dt, z: (k * v.z + P.magnus * mz) * dt }, true);
}

function ballFloorEffects(dt) {
  const p = ballBody.translation(), v = ballBody.linvel(), w = ballBody.angvel(), r = P.ballRadius;
  const lr = ctl.lastRelease;
  if (lr && lr.kind === 'shot') {
    if (!lr.apex && v.y <= 0) { lr.apex = true; log('SHOT', 'Apex ' + p.y.toFixed(2) + ' m'); }
    if (!lr.crossed && Math.hypot(p.x - lr.x, p.z - lr.z) >= lr.aimD) { lr.crossed = true; log('SHOT', 'At ' + lr.aimD.toFixed(1) + ' m out the ball was ' + p.y.toFixed(2) + ' m high, coming ' + (v.y < 0 ? 'down' : 'up') + ' at ' + Math.abs(Math.atan2(v.y, Math.hypot(v.x, v.z)) * 180 / Math.PI).toFixed(0) + '° (rim height ' + lr.aimY.toFixed(2) + ' m)'); }
  }
  ballState.onGround = p.y - r < 0.012 && Math.abs(v.y) < 0.5;
  // slip = speed of the contact patch against the floor (0 means pure rolling)
  ballState.slip = Math.hypot(v.x + r * w.z, v.z - r * w.x);
  if (ballState.onGround) {
    const hs = Math.hypot(v.x, v.z);
    if (hs > 1e-5) {
      const k = Math.max(0, hs - P.rollResistance * dt) / hs;
      ballBody.setLinvel({ x: v.x * k, y: v.y, z: v.z * k }, true);
      const ky = Math.exp(-P.floorSpinFriction * dt);
      ballBody.setAngvel({ x: w.x * k, y: w.y * ky, z: w.z * k }, true);
    }
  }
  // bounce bookkeeping for the drop test
  if (ctl.gripRestore && (ctl.state !== 'free' || (ballState.prevVy < -0.3 && v.y > 0.3 && p.y - r < 0.05))) { ballCol.setFriction(P.ballFriction); ctl.gripRestore = false; }
  if (ballState.prevVy < -0.3 && v.y > 0.3 && p.y - r < 0.05) { ballState.bounces++; ballState.rising = true; if (ctl.lastRelease && ctl.state === 'free') { const lr = ctl.lastRelease; log('PASS', PASS_KINDS[lr.kind] + ' first hit the floor ' + Math.hypot(p.x - lr.x, p.z - lr.z).toFixed(2) + ' m away after ' + (simTime - lr.t).toFixed(2) + ' s'); ctl.lastRelease = null; }
  if (ballState.prevVy < -1 && ctl.state === 'free') log('BALL', 'Floor bounce #' + ballState.bounces + ': in ' + (-ballState.prevVy).toFixed(2) + ' m/s, out ' + v.y.toFixed(2) + ' m/s'); }
  if (ballState.rising && ballState.prevVy > 0 && v.y <= 0) { ballState.peak = p.y + r; ballState.rising = false; if (ballState.peak > r * 2 + 0.05 && ctl.state === 'free') log('BALL', 'Bounce peak ' + ballState.peak.toFixed(3) + ' m (top of ball)'); }
  // safety net: a ball that escapes or goes NaN is logged and put back
  if (!Number.isFinite(p.x + p.y + p.z + v.x + v.y + v.z) || Math.abs(p.x) > WALL_X + 1 || Math.abs(p.z) > WALL_Z + 1 || p.y < -1) { log('WARN', 'Ball escaped or broke at ' + [p.x, p.y, p.z].map(n => (+n).toFixed(2)).join(',') + ', resetting'); placeBall(1, 1); }
  ballState.prevVy = v.y;
}

/* ============================================================
   BALL RESET / DROP TEST
   ============================================================ */
function placeBall(height, ahead) {
  const p = playerBody.translation();
  const x = Math.min(Math.max(p.x + Math.sin(pl.yaw) * ahead, -WALL_X + 0.5), WALL_X - 0.5);
  const z = Math.min(Math.max(p.z + Math.cos(pl.yaw) * ahead, -WALL_Z + 0.5), WALL_Z - 0.5);
  ballBody.setTranslation({ x, y: height + P.ballRadius, z }, true);
  ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  ballBody.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
  Object.assign(ballState, { peak: null, bounces: 0, rising: false, prevVy: 0 });
  setState('free', 'ball placed');
  if (typeof track !== 'undefined' && track) { track = null; }
  if (typeof mouse !== 'undefined' && mouse.drag) { mouse.drag = false; canvas.style.cursor = ''; }
  snapPrev();
  log('BALL', 'Placed at height ' + height.toFixed(2) + ' m, ' + ahead.toFixed(1) + ' m ahead of player');
}
