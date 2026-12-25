// loop.js: Fixed-rate physics step order (stepPhysics), interpolation between physics states, and the per-frame loop: input, physics, rendering, HUD and the 1 s state snapshot in the log.
'use strict';

function stepPhysics(dt) {
  stepContact(dt);               // bodies that touch: how they push each other this step (src/contact.js)
  stepPlayer(dt);
  stepReach(dt);                 // who is reaching for the ball, and where their hands are going (src/reach.js)
  stepBallControl(dt);
  stepMate(dt);
  stepDefender(dt);
  stepHelp(dt);                  // 2v2: the off-ball defender (src/help.js)
  fivePlaceholderStep(dt);       // 5v5: the six extra seats' placeholder (src/five.js); nothing outside 5v5
  stepPdef(dt);
  stepMouse();
  ballAirForces(dt);
  world.step();
  if (nmOn() && nmKeeps()) nmBallSet(); if (omOn()) omBall();   // M178: the ball in his dribble is where he has it, while he still has it (M202)
  stepHoop(dt);
  if (ctl.state === 'free' && ctl.cooldown <= 0 && !mouse.drag && !(looseOn() && !LOOSE.own)) ballPlayerContact(); // the hand owns the ball while handling it
  if (!omOn()) dribbleMeets();                // M153: a dribbled ball against the defenders' bodies (src/dribble.js)
  defBallContact();
  mateBallContact();
  helpBallContact();
  fiveBallContact();             // 5v5 (M91): the six at a spot (src/five.js)
  ballFloorEffects(dt);
  stepFouls();
  stepRules(dt);
  stepLooseHands(dt);            // M158: a dribble knocked loose: whose hand is at it first (src/dribble.js)
  stepFatigue(dt);               // M77: every player's stamina bar and maximum (src/fatigue.js); nothing with fatigueOn 0
  if (omOn()) { omStep(dt); omPose(dt); } else if (nmOn()) nmPose(dt);        // M178: what is drawn of him, once a step (src/newman/newman.js)
  bugTick();                     // the bug log's row for this step (src/buglog.js); reads the game, never changes it
}

/* ============================================================
   INTERPOLATION: physics runs at a fixed rate, frames blend the
   last two physics states so motion is smooth at any refresh rate.
   ============================================================ */
// The ball's two states (b, bq) are one pair for everyone; each player on offence has their own body pair (p, yaw).
// src/players.js binds prev and cur to the player on offence in the current matchup.
const INTERP_BALL = { pb: new THREE.Vector3(), pbq: new THREE.Quaternion(), cb: new THREE.Vector3(), cbq: new THREE.Quaternion() };
const newInterp = () => ({ prev: { b: INTERP_BALL.pb, bq: INTERP_BALL.pbq, p: new THREE.Vector3(), yaw: 0 }, cur: { b: INTERP_BALL.cb, bq: INTERP_BALL.cbq, p: new THREE.Vector3(), yaw: 0 } });
let { prev, cur } = newInterp();
function readCur() {
  const b = ballBody.translation(), q = ballBody.rotation(), p = playerBody.translation();
  cur.b.set(b.x, b.y, b.z); cur.bq.set(q.x, q.y, q.z, q.w); cur.p.set(p.x, p.y, p.z); cur.yaw = pl.yaw;
}
function snapPrev() { readCur(); prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw; }
snapPrev();

/* ============================================================
   MAIN LOOP
   ============================================================ */
const sv = {}; for (const id of ['bs', 'bw', 'bst', 'bh', 'pk', 'bn', 'ps', 'pg', 'st', 'in', 'cam', 'fps', 'ctl', 'rh']) sv[id] = $('s-' + id);
let acc = 0, last = performance.now(), statT = 0, frames = 0, steps = 0, snapT = 0;
const tmpQ = new THREE.Quaternion(), vTmp = new THREE.Vector3();

function handleKeysOnce() {
  if (typeof animView !== 'undefined' && animView.open) return;   // the animation viewer has its own keys (Q/E cameras, L loop, ...): no admin keys leak in
  if (pressed.has('KeyC')) setCamMode(camMode === 'iso' ? 'follow' : 'iso');
  if (pressed.has('KeyQ')) { if (camMode === 'iso') isoYawTarget += Math.PI / 2; }
  if (pressed.has('KeyE')) { if (camMode === 'iso') isoYawTarget -= Math.PI / 2; }
  if (pressed.has('KeyT') && !netIsGuest()) { log('TEST', 'Drop test from 1.8 m (bounciness ' + P.restitution + ', gravity ' + P.gravity + ')'); placeBall(1.8, 1.2); toast('Drop test: 1.8 m'); }
  if (pressed.has('KeyL')) toggleLog();
  if (pressed.has('KeyK') && !netIsGuest()) { const a = Math.random() * Math.PI * 2; knockLoose({ x: Math.cos(a) * 2.2, y: 1.2, z: Math.sin(a) * 2.2 }, 'test poke (K)', { by: null }); }
  if (pressed.has('KeyV') && !netIsGuest()) { velArrow.visible = spinArrow.visible = !velArrow.visible; }
  if (pressed.has('KeyH') && !netIsGuest()) { setPanel(gui._hidden); }
}

// one physics step and the state it leaves for the frame to blend (the bug log's replay runs it too)
function stepOnce(h) {
  prev.b.copy(cur.b); prev.bq.copy(cur.bq); prev.p.copy(cur.p); prev.yaw = cur.yaw;
  stepPhysics(h);
  readCur();
}
// the frame's blend of the last two physics states into the meshes, and the locomotion poses drawn from them (src/anim.js).
// a is how far the frame is between them, animDt the time the poses move on. The bug log's replay runs it too, so the feet it records are the drawn ones.
function renderState(a, animDt) {
  const bp = vTmp.copy(prev.b).lerp(cur.b, a);
  ballMesh.position.copy(bp);
  ballMesh.quaternion.copy(tmpQ.slerpQuaternions(prev.bq, cur.bq, a));
  const pp = prev.p.clone().lerp(cur.p, a);
  player.position.copy(pp);
  let dy = cur.yaw - prev.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  player.rotation.y = prev.yaw + dy * a;
  drawPdef(pp.x, pp.y - PLFEET, pp.z, player.rotation.y);
  {
    const mx = mate.px + (mate.x - mate.px) * a, mz = mate.pz + (mate.z - mate.pz) * a;
    let my = mate.yaw - mate.pyaw; my = Math.atan2(Math.sin(my), Math.cos(my)); const myaw = mate.pyaw + my * a;
    mateGroup.position.set(mx, FEET + mate.jy, mz); mateGroup.rotation.y = myaw;
    { // the capsule is as tall as the off-ball player's build, feet on the floor (children: capsule, head cap, nose)
      const H = bodySize(CTX.off).h, sc = H / PL_REF.h, up = (H - PL_REF.h) / 2, [mb, , mn] = mateGroup.children;
      mb.scale.y = sc; mb.position.y = up; mn.position.y = 0.45 + 0.737 * (H - PL_REF.h); headCapFit(mateGroup, up, sc);
    }
    mateRing.position.set(mx, 0.006, mz);
    mateRing.material.color.set(mate.callT >= 0 ? '#ffd23f' : mate.receiving ? '#7dffb2' : '#bfeaff');
    const mh = anchorWorld(ctl.state === 'mate' || mate.receiving ? 'hold' : 'dribble', { x: mx, y: FEET + mate.jy, z: mz }, myaw);
    const mr = reachHandMarker('mate', mh); mateHand.position.set(mr.x, mr.y, mr.z);
  }
  drawDefender(a);
  drawHelp(a);
  fiveDraw(a);                   // 5v5's six extra seats (src/five.js)
  fatDraw();                     // M77: the stamina bars (src/fatigue.js)
  if (!nmOn() || NM.cap) updateAnim(animDt);                                       // locomotion poses for the skeleton (visual only, src/anim.js)
  return { bp, pp };
}

// THE GAME'S STEPS in a game you play and the one behind the main menu (M124, P.inputPerStep): everybody is asked for their input before each step, as dirSteps does while
// you watch bots (src/dircam.js) and the headless sim always has, so a screen's speed decides nothing. A picture with no step asks nobody; what you pressed waits (padTake).
// The clock is the game's own, in whole ms. Returns how many steps ran.
function playSteps(h, most) {
  let n = 0;
  while (acc >= h && n < most) {
    if (n) bug.fp = null;                                        // the state moved since the last input by this picture's own step, not from outside (src/buglog.js)
    controlFrame(netPad(padTake()), Math.round(dirClock())); stepOnce(h); bugStepsEnd(); watchFrame(Math.round(dirClock()));
    acc -= h; n++;
  }
  return n;
}

function frame(now) {
  const rawDt = (now - last) / 1000;
  if (rawDt > 0.25 && !document.hidden) log('PERF', 'Frame hitch: ' + Math.round(rawDt * 1000) + ' ms between frames (physics time capped)');
  let dt = Math.min(rawDt, 0.1); last = now;
  const avs = animViewScale(dt);   // the animation viewer's time scale (src/animview.js); 1 when it is closed
  // follow cam: hold Q/E to orbit
  if (camMode === 'follow') camYaw += ((keys.has('KeyQ') ? 1 : 0) - (keys.has('KeyE') ? 1 : 0)) * 2.2 * dt;
  handleKeysOnce();
  const h = 1 / P.hz;
  let n = 0, a;
  if (net.role === 'guest') a = netGuestFrame();     // online as the teammate: draw the host's game, step nothing (net.js)
  else {
    gameMenu.tick();   // the main menu's background bot game starts and stops here (src/menu.js)
    const pad = gameMenu.filter(input.sample());
    dirFrame(dt);   // M110: watching bots, the pad, the mouse and the keys have the camera and the clock (src/dircam.js)
    const perStep = P.inputPerStep > 0 && !animView.open;   // the animation viewer's scenes are scripts of one input a picture: as ever
    bugPad(pad); if (perStep && !dirOn()) padKeep(pad); else padWait.pad = null;   // the director's pad flies his camera: nothing of it waits for the game
    if (!dirOn() && !perStep) controlFrame(netPad(pad), performance.now());   // who drives which player (src/players.js). While the game menu is open: neutral input, and the game is paused
    acc += gameMenu.paused || statsView.open || lobbyPaused() || netCounting() ? 0 : dt * P.timeScale * avs * (dirOn() ? dirTime() : watch.on ? watch.speed : 1);   // Watch bots can run the game faster (src/players.js)
    const nMax = 10 * (watch.on ? watch.speed : 1);
    if (dirOn()) n = dirSteps(h);
    else if (perStep) n = playSteps(h, nMax);
    else while (acc >= h && n < nMax) {
      stepOnce(h);
      acc -= h; n++;
    }
    bugStepsEnd();
    if (n === nMax && !dirOn()) { acc = 0; const tN = performance.now(); if (!frame.cap || tN - frame.cap > 2000) log('PERF', 'Physics fell behind, dropped time (slow frame or device)'); frame.cap = tN; }
    a = acc / h;
    netHostTick(dt);
    if (!dirOn() && !perStep) watchFrame(now);
  }
  steps += n;
  netPauseUi();

  // render interpolated state
  const animDt = gameMenu.paused ? 0 : dirOn() ? dirAnim(dt, n, h) : dt * avs;
  bugRenderArgs(a, animDt);                                   // the bug log keeps what the poses were drawn with (src/buglog.js)
  const { bp, pp } = renderState(a, animDt);
  ring.position.set(pp.x, 0.006, pp.z);
  {
    let hp = playerHandPos(pp, player.rotation.y, bp);
    if (!ctl.pending) hp = reachHandMarker('you', hp);   // reaching: the hand goes to the ball (src/reach.js)
    handMesh.position.set(hp.x, hp.y, hp.z);
    drawFinishArm(pp, player.rotation.y, hp);       // your arm on a dunk or layup (src/finishing.js)
  }
  if (!nmOn() || !omOn() && (P.mateOn || def.on)) drawSkeletons(pp, player.rotation.y); if (nmOn()) omOn() ? omDraw(a) : nmDraw(a);   // M178: he is drawn from his own steps
  pointer.position.set(pp.x + Math.sin(player.rotation.y) * 0.64, 0.006, pp.z + Math.cos(player.rotation.y) * 0.64);
  pointer.rotation.z = player.rotation.y + Math.PI / 2;
  const r = P.ballRadius, hgt = Math.max(0, bp.y - r);
  updateNet(Math.min(dirOn() ? animDt : dt, 1 / 30), bp);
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

  const own = animViewCam(dt) || updateCamera(dt, camFocus(pp, bp), bp), cam = dirCam(dt, own, bp) || own;   // who the camera follows (src/players.js)
  fxFrame(dt, cam);                                       // presentation: sound, callouts, arena, camera shake (src/fx.js); reads the game, never changes it
  activeCam = cam;
  liveFrame(dt, cam, pp);                                 // the live stats panel and thought bubbles (src/live.js); reads the game, never changes it
  if (flickMark.material.opacity > 0) flickMark.material.opacity = Math.max(0, flickMark.material.opacity - dt * 1.2);
  updateWallVisibility(); updateHoopVisibility(dt);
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
  bugFrame(rawDt, n);                                     // the bug log's row for this frame (src/buglog.js); reads the game, never changes it
  requestAnimationFrame(frame);
}
