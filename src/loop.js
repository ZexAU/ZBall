// loop.js: Fixed-rate physics step order (stepPhysics), interpolation between physics states, and the per-frame loop: input, physics, rendering, HUD and the 1 s state snapshot in the log.
'use strict';

function stepPhysics(dt) {
  stepPlayer(dt);
  stepBallControl(dt);
  stepMate(dt);
  stepDefender(dt);
  stepPdef(dt);
  stepMouse();
  ballAirForces(dt);
  world.step();
  stepHoop(dt);
  if (ctl.state === 'free' && ctl.cooldown <= 0 && !mouse.drag) ballPlayerContact(); // the hand owns the ball while handling it
  defBallContact();
  ballFloorEffects(dt);
}

/* ============================================================
   INTERPOLATION: physics runs at a fixed rate, frames blend the
   last two physics states so motion is smooth at any refresh rate.
   ============================================================ */
const prev = { b: new THREE.Vector3(), bq: new THREE.Quaternion(), p: new THREE.Vector3(), yaw: 0 };
const cur = { b: new THREE.Vector3(), bq: new THREE.Quaternion(), p: new THREE.Vector3(), yaw: 0 };
function readCur() {
  const b = ballBody.translation(), q = ballBody.rotation(), p = playerBody.translation();
  cur.b.set(b.x, b.y, b.z); cur.bq.set(q.x, q.y, q.z, q.w); cur.p.set(p.x, p.y, p.z); cur.yaw = pl.yaw;
}
function snapPrev() { readCur(); prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw; }
snapPrev();

let lastPassTap = -1e9;

/* ============================================================
   MAIN LOOP
   ============================================================ */
const sv = {}; for (const id of ['bs', 'bw', 'bst', 'bh', 'pk', 'bn', 'ps', 'pg', 'st', 'in', 'cam', 'fps', 'ctl', 'rh']) sv[id] = $('s-' + id);
let acc = 0, last = performance.now(), statT = 0, frames = 0, steps = 0, snapT = 0;
const tmpQ = new THREE.Quaternion(), vTmp = new THREE.Vector3();

function handleKeysOnce() {
  if (pressed.has('KeyC')) setCamMode(camMode === 'iso' ? 'follow' : 'iso');
  if (pressed.has('KeyQ')) { if (camMode === 'iso') isoYawTarget += Math.PI / 2; }
  if (pressed.has('KeyE')) { if (camMode === 'iso') isoYawTarget -= Math.PI / 2; }
  if (pressed.has('KeyT')) { log('TEST', 'Drop test from 1.8 m (bounciness ' + P.restitution + ', gravity ' + P.gravity + ')'); placeBall(1.8, 1.2); toast('Drop test: 1.8 m'); }
  if (pressed.has('KeyL')) toggleLog();
  if (pressed.has('KeyK')) { const a = Math.random() * Math.PI * 2; knockLoose({ x: Math.cos(a) * 2.2, y: 1.2, z: Math.sin(a) * 2.2 }, 'test poke (K)'); }
  if (pressed.has('KeyV')) { velArrow.visible = spinArrow.visible = !velArrow.visible; }
  if (pressed.has('KeyH')) { gui.show(gui._hidden); }
}

function frame(now) {
  const rawDt = (now - last) / 1000;
  if (rawDt > 0.25 && !document.hidden) log('PERF', 'Frame hitch: ' + Math.round(rawDt * 1000) + ' ms between frames (physics time capped)');
  let dt = Math.min(rawDt, 0.1); last = now;
  // follow cam: hold Q/E to orbit
  if (camMode === 'follow') camYaw += ((keys.has('KeyQ') ? 1 : 0) - (keys.has('KeyE') ? 1 : 0)) * 2.2 * dt;
  handleKeysOnce();
  const inp = gameMenu.filter(input.sample());   // while the game menu is open: neutral input, and the game is paused
  frameInput = inp;
  if (inp.jump) pl.jumpBuf = 0.12;
  if (inp.shoot) handleInput.shoot = true;
  // right stick shot: tilt past the threshold to load the shot, let go to release it
  const rs = inp.rs || { x: 0, y: 0, m: 0 };
  // SHOT DELAY: with the ball in hand, a right stick tilt waits flickWindow before the shot starts; the meter counts from
  // the tilt, so the grade is hold time only. With flick moves on (parked, off by default), a tilt that comes back
  // within the window is a dribble move instead. Without the ball (catch and shoot) the shot starts at once.
  const fl = stickShot.flick, inHand = ctl.state === 'dribble' || ctl.state === 'held';
  if (fl) {
    if (!inHand) stickShot.flick = null;
    else if (rs.m < P.shotStick) {
      stickShot.flick = null;
      if (P.flickMoves) handleInput.move = { x: fl.x, y: fl.y, ms: simTime - fl.t0 };
      else { stickShot.held = false; stickShot.x = fl.x; stickShot.y = fl.y; stickShot.t0 = fl.t0; handleInput.stickShot = true; }   // moves off: a quick tap is still a shot
    }
    else {
      if (rs.m > fl.m) { fl.x = rs.x; fl.y = rs.y; fl.m = rs.m; }
      if (simTime - fl.t0 >= P.flickWindow) { stickShot.flick = null; stickShot.held = true; stickShot.x = rs.x; stickShot.y = rs.y; stickShot.t0 = fl.t0; handleInput.stickShot = true; }
    }
  } else if (ctl.state === 'mate' && !stickShot.held) {
    pdefInput(rs);                                   // off the ball: up raises your arm, left or right pokes (pdefense.js)
  } else if (!stickShot.held && rs.m > P.shotStick) {
    if (inHand && !ctl.pending && P.flickWindow > 0) stickShot.flick = { t0: simTime, x: rs.x, y: rs.y, m: rs.m };
    else { stickShot.held = true; stickShot.x = rs.x; stickShot.y = rs.y; stickShot.t0 = null; handleInput.stickShot = true; }
  }
  else if (stickShot.held && rs.m > P.shotStick) { stickShot.x = rs.x; stickShot.y = rs.y; }
  else if (stickShot.held && rs.m < 0.25) { stickShot.held = false; }
  if (inp.pass) {
    // double-tap Square (G): recall the ball to your feet, like right-clicking yourself. The first tap still passes/calls.
    const now = performance.now();
    if (now - (lastPassTap) < 320) { lastPassTap = -1e9; recallBall(); }
    else { lastPassTap = now; handleInput.pass = true; }
  }
  if (inp.lob) handleInput.lob = true;
  if (inp.bounce) handleInput.bounce = true;
  if (inp.reset) { log('BALL', 'Reset requested'); placeBall(1.0, 1.0); toast('Ball reset'); }

  const h = 1 / P.hz;
  acc += gameMenu.open ? 0 : dt * P.timeScale;
  let n = 0;
  while (acc >= h && n < 10) {
    prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw;
    stepPhysics(h);
    readCur();
    acc -= h; n++;
  }
  if (n === 10) { acc = 0; const tN = performance.now(); if (!frame.cap || tN - frame.cap > 2000) log('PERF', 'Physics fell behind, dropped time (slow frame or device)'); frame.cap = tN; }
  steps += n;
  const a = acc / h;

  // render interpolated state
  const bp = vTmp.copy(prev.b).lerp(cur.b, a);
  ballMesh.position.copy(bp);
  ballMesh.quaternion.copy(tmpQ.slerpQuaternions(prev.bq, cur.bq, a));
  const pp = prev.p.clone().lerp(cur.p, a);
  player.position.copy(pp);
  let dy = cur.yaw - prev.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  player.rotation.y = prev.yaw + dy * a;
  drawPdef(pp.x, pp.y - FEET, pp.z, player.rotation.y);
  {
    const mx = mate.px + (mate.x - mate.px) * a, mz = mate.pz + (mate.z - mate.pz) * a;
    let my = mate.yaw - mate.pyaw; my = Math.atan2(Math.sin(my), Math.cos(my)); const myaw = mate.pyaw + my * a;
    mateGroup.position.set(mx, FEET, mz); mateGroup.rotation.y = myaw;
    mateRing.position.set(mx, 0.006, mz);
    mateRing.material.color.set(mate.callT >= 0 ? '#ffd23f' : mate.receiving ? '#7dffb2' : '#bfeaff');
    const mh = anchorWorld(ctl.state === 'mate' || mate.receiving ? 'hold' : 'dribble', { x: mx, y: FEET, z: mz }, myaw);
    mateHand.position.set(mh.x, mh.y, mh.z);
  }
  drawDefender(a);
  ring.position.set(pp.x, 0.006, pp.z);
  {
    let hp;
    if (ctl.state === 'held') hp = anchorWorld(playerHoldAnchor(), pp, player.rotation.y);
    else {
      hp = anchorWorld(ctl.state === 'dribble' ? playerDribbleAnchor() : 'dribble', pp, player.rotation.y);
      // during dribbling the hand rides on top of the ball while touching it, and follows it a little down
      if (ctl.state === 'dribble') { const top = bp.y + P.ballRadius + 0.05; hp.y = ctl.phase === 'hand' ? top : Math.max(hp.y - 0.12, Math.min(hp.y, top)); }
    }
    handMesh.position.set(hp.x, hp.y, hp.z);
  }
  pointer.position.set(pp.x + Math.sin(player.rotation.y) * 0.64, 0.006, pp.z + Math.cos(player.rotation.y) * 0.64);
  pointer.rotation.z = player.rotation.y + Math.PI / 2;
  const r = P.ballRadius, hgt = Math.max(0, bp.y - r);
  updateNet(Math.min(dt, 1 / 30), bp);
  updateMeter(pp);
  ballBlob.visible = P.heightBlob;
  ballBlob.position.set(bp.x, 0.004, bp.z);
  ballBlob.scale.setScalar(r * 2.6 * (1 + hgt * 0.35));
  ballBlob.material.opacity = 1 / (1 + hgt * 0.9);

  const bv = ballBody.linvel(), bw = ballBody.angvel();
  if (velArrow.visible) {
    const vl = Math.hypot(bv.x, bv.y, bv.z), wl = Math.hypot(bw.x, bw.y, bw.z);
    velArrow.position.copy(bp); spinArrow.position.copy(bp);
    if (vl > 0.05) { velArrow.setDirection(new THREE.Vector3(bv.x, bv.y, bv.z).normalize()); velArrow.setLength(0.2 + vl * 0.25, 0.15, 0.1); }
    if (wl > 0.2) { spinArrow.setDirection(new THREE.Vector3(bw.x, bw.y, bw.z).normalize()); spinArrow.setLength(0.2 + wl * 0.02, 0.15, 0.1); }
  }

  const cam = updateCamera(dt, pp, bp);
  activeCam = cam;
  if (flickMark.material.opacity > 0) flickMark.material.opacity = Math.max(0, flickMark.material.opacity - dt * 1.2);
  updateWallVisibility();
  renderer.render(scene, cam);

  frames++; statT += dt;
  snapT += dt;
  if (snapT >= 1) {
    snapT = 0;
    const b = ballBody.translation(), q = playerBody.translation(), f = (n, d = 2) => (+n).toFixed(d);
    log('SNAP', 'ball pos ' + f(b.x) + ',' + f(b.y) + ',' + f(b.z) + ' vel ' + f(bv.x) + ',' + f(bv.y) + ',' + f(bv.z) + ' spin ' + Math.round(Math.hypot(bw.x, bw.y, bw.z) * 9.549) + 'rpm slip ' + f(ballState.slip) + (ballState.onGround ? ' ground' : ' air') +
      ' | player pos ' + f(q.x) + ',' + f(q.y) + ',' + f(q.z) + ' vel ' + f(pl.vx) + ',' + f(pl.vy) + ',' + f(pl.vz) + (pl.grounded ? ' grounded' : ' airborne') + ' stance ' + stance.mode + ' hand ' + (stance.hand > 0 ? 'R' : 'L') + ' face ' + Math.round(pl.yaw * 180 / Math.PI) + ' speed cap x' + (pl.dirMult || 1).toFixed(2) + ' input ' + f(frameInput.x) + ',' + f(frameInput.y) + ' | ' + sv.fps.textContent + ' cam ' + camMode + ' | ctl ' + ctl.state + ' | mate ' + f(mate.x) + ',' + f(mate.z) + (mate.receiving ? ' receiving' : '') + (def.on ? ' | def ' + f(defBody.translation().x) + ',' + f(defBody.translation().z) + (def.grounded ? '' : ' airborne') + ' guarding ' + def.guarding : ''));
    if (logOpen) refreshLog();
  }
  if (statT > 0.12) {
    const bs = Math.hypot(bv.x, bv.y, bv.z), rpm = Math.hypot(bw.x, bw.y, bw.z) * 60 / (2 * Math.PI);
    sv.bs.textContent = bs.toFixed(2) + ' m/s';
    sv.bw.textContent = Math.round(rpm) + ' rpm';
    const st = !ballState.onGround ? ['In air', 'air'] : bs < 0.03 ? ['Resting', 'rest'] : ballState.slip > 0.15 ? ['Sliding', 'slide'] : ['Rolling', 'roll'];
    sv.bst.textContent = st[0]; sv.bst.className = 'tag ' + st[1];
    sv.bh.textContent = hgt.toFixed(2) + ' m';
    sv.pk.textContent = ballState.peak == null ? '-' : ballState.peak.toFixed(2) + ' m';
    sv.bn.textContent = ballState.bounces;
    sv.ctl.textContent = ({ free: 'Loose', held: 'Holding', dribble: 'Dribbling', mate: 'Teammate' })[ctl.state];
    sv.ctl.className = 'tag ' + (ctl.state === 'free' ? 'rest' : ctl.state === 'held' ? 'air' : 'roll');
    sv.rh.textContent = ctl.state === 'dribble' && ctl.rhythm ? ctl.rhythm.toFixed(2) + ' /s' : '-';
    sv.ps.textContent = Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s';
    sv.pg.textContent = pl.grounded ? 'Grounded' : 'Airborne';
    sv.pg.className = 'tag ' + (pl.grounded ? 'roll' : 'air');
    sv.st.textContent = ({ square: 'Square', defend: 'Defend', jog: 'Jog', sprint: 'Sprint', protect: 'Protect' })[stance.mode] || stance.mode;
    sv.st.className = 'tag ' + (stance.mode === 'sprint' ? 'air' : stance.mode === 'protect' ? 'slide' : 'roll');
    sv.in.textContent = lastSource;
    sv.cam.textContent = camMode === 'iso' ? 'Isometric' : 'Follow';
    sv.fps.textContent = Math.round(frames / statT) + ' fps / ' + Math.round(steps / statT) + ' Hz';
    frames = 0; steps = 0; statT = 0;
  }
  requestAnimationFrame(frame);
}
