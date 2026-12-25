// newman.js (M178, P.newMan, ?man=new): THE MAN OF TRIAL A6 (M202; A5 before) ON THE REAL COURT. Loaded only in a visit with ?man=new (src/boot.js), with his own files beside this one:
//   man.js (body), arms.js, pool.js, pool-ball.js: tools/motion-oneshot/man-a on the branch motion-oneshot, commit 9fa8dbd, to the letter but for whose sines they use (maths.js); ball.js: the same, plus pick, onWay, lift and liftPalm (a ball that is not in his hand yet).
// HE LEADS: whenever the floor is his (nmLead, first thing in stepPlayer) he is stepped whole with the stick as it is, and the game's body, ball, ctl and pl are set from him. The game's own animation has the body for a jump
// shot, a layup, a dunk and a jump for the ball, nothing else (nmGameWants). The ball is his while NM.b is; asked for a shot, he gives it to the game's own code from where it is, with the speed it has (nmBall).
// GAME STATE is all in NM (declared in src/player.js, captured by the bug log), stepped with the physics and worked out with maths of its own (maths.js), so Node, every browser and a replay agree whatever the screen's speed. That holds for what is
// drawn too: his joints, the game's pose while it has the body, and the fading between the two (nmPose) run once a step; a picture only mixes the last two steps (nmDraw).
'use strict';
const nmBallOf = BallOf(Man);
Object.freeze(Man); Object.freeze(nmBallOf); Object.freeze(POOL_DATA); Object.freeze(POOL_BALL); Object.freeze(POOL_ARMS);   // constants, not state (src/bugstate.js)
bugConstOf = v => v.f0 === undefined || v.mir === undefined ? undefined : Man.clips.find(c => c.id === v.id && c.mir === v.mir && c.f0 === v.f0);   // a bug log's save points at the recordings themselves (M202)
const NM_CREDITS = 'Movement: mocap.cs.cmu.edu, and the Open Motion Project, ACCAD, The Ohio State University (CC BY 3.0); BallPlay-M, SkillMimic (Apache 2.0)';
const NM_ZOOM = 4.1;   // m of court top to bottom: at the game's camera angle he is as tall on the screen as on the trial page (4.6 m seen from 24 degrees)
/* THE VISIT'S CAMERA (M202, M205): he and the rim of his half both in the picture, as near as that allows; far from the hoop as near as NM_ZOOM. P.isoZoom at any other value was set by hand, and then it is the camera of every visit.
   come: so many m from the rim it comes into the picture, or run: so many m where he will be lead s from now as he runs at it, so that it is in before he pulls up; go: so many and it is let go again; half: over the middle line the other rim is his only once he will be so many m past it (or shoots); ease: s to half of the way over; edge: m kept free round the two;
   up: how high the ball is over the floor at the top of his shot; play: so much (m, half of top to bottom) may be more in the picture than is needed before it goes nearer again, and only after that has lasted stay s, nearer m/s: small runs to and fro do not turn the zoom;
   leap: m/s: what the aim moves more than that in one picture (a shot begins, the ball is at the top, he brakes) it goes over smoothly, half of it in fade s; lag: s the picture is behind him, and look: as much ahead of him it looks; zoom: s the zoom is behind
   left: pixels of the picture the open controls panel covers on the left: he and the rim are beside it, never behind it */
const NM_CAM = Object.freeze({ come: 11, run: 10.5, lead: 0.8, go: 13, half: 2, ease: 0.2, edge: 0.5, up: 3.4, rim: 3.05, play: 0.4, stay: 3, nearer: 2.5, leap: 6, fade: 0.22, lag: 0.143, zoom: 0.25 });
const nmAim = { p: null, side: null, up: false, left: 0, look: 0, a: null, o: null, c: null, w: [] };   // a: the aim of the last picture (hh: half of the metres top to bottom), o: what is left of its leaps, c: the picture itself; each with its speed. w: for each rim, whether it is asked for (on), how far over to it the picture is (x, 0 to 1), and the zoom it has (z)
const nmFour = f => ({ x: f('x'), y: f('y'), z: f('z'), hh: f('hh') });
// goal: moved to where the camera looks. Returns half the metres top to bottom, or null: leave it all as it is
function nmFrame(p, goal, dt) {
  if (P.isoZoom !== NM_ZOOM || camMode !== 'iso' || watch.on || five()) { nmAim.p = null; return null; }
  const two = omOn(), D = two ? defBody.translation() : null;   // M207: one against one: the rim they play at and both men, always
  // while a shot goes up the aim is kept: from the shot's beginning until the ball comes down
  const A = nmAim, C = NM_CAM, pd = ctl.pending, lr = ctl.lastRelease, flies = !pd && ctl.state === 'free' && !!lr && lr.kind === 'shot' && !lr.finish && simTime - lr.t < 3 && !ballState.bounces, up = pd ? pd.kind === 'shot' && !pd.finish : flies && ballBody.linvel().y > 0;
  const put = !A.p || Math.hypot(A.p.x - p.x, A.p.z - p.z) > Math.max(2, 10 * dt), keep = up && A.up && !put, first = up && !A.up; A.p = { x: p.x, z: p.z }; A.up = up;   // put: he was put somewhere else, the picture is there at once
  let to = keep ? A.a : null;
  if (!to) {
    const q = up ? 0.8 : C.lag, vx = pl.vx * q, vz = pl.vz * q, lx = up ? 0 : vx, lz = up ? 0 : vz, gx = goal.x, gy = goal.y, gz = goal.z; to = { x: gx, y: gy, z: gz, hh: NM_ZOOM / 2 };   // as the shot begins: room for where he drifts to; else a step ahead of him, by what the picture lags behind
    if (--A.look < 0) { A.look = 20; const r = $('help').getBoundingClientRect(); A.left = r.height > innerHeight * 0.3 && r.left < innerWidth * 0.1 && r.right < innerWidth * 0.6 ? r.right : 0; }
    // across and up the picture, from him: his feet, his hands at a shot, the rim's two sides and its net
    const c = Math.cos(camYaw), s = Math.sin(camYaw), t = THREE.MathUtils.degToRad(P.isoPitch), ct = Math.cos(t), st = Math.sin(t), across = (x, z) => x * c - z * s, high = (x, y, z) => y * ct - (x * s + z * c) * st;
    { const x = p.x + pl.vx * C.lead; if (put || up || !A.side || two || goalFor(x) !== A.side && Math.abs(x) > C.half) A.side = goalFor(put || up ? p.x : x); }
    HOOPS.forEach((H, i) => {
      const o = A.w[i] || (A.w[i] = { on: false, x: 0, v: 0, z: 0, n: 0 }), d = Math.hypot(H.x - p.x, H.z - p.z), soon = Math.hypot(H.x - p.x - pl.vx * C.lead, H.z - p.z - pl.vz * C.lead);
      o.on = o.on && flies || A.side === H && (two || (o.on ? d < C.go : d < C.come || soon < C.run));   // and the hoop stays until the shot is there
      if (put || first) { o.x = +o.on; o.v = 0; } else { o.x -= o.on; nmSpring(o, nmRate(C.ease), dt); o.x += +o.on; } const w = o.x; if (w < 1e-3) { o.z = o.n = 0; return; }
      const a = across(H.x - p.x, H.z - p.z), b = high(H.x - p.x, C.rim, H.z - p.z), e = C.edge, ax = across(vx, vz), az = high(vx, 0, vz), bx = across(lx, lz), bz = high(lx, 0, lz);
      let x0 = Math.min(Math.min(ax, bx) - 0.3, a - 0.25) - e, x1 = Math.max(Math.max(ax, bx) + 0.3, a + 0.25) + e, y0 = Math.min(az, bz, b - 0.45) - e, y1 = Math.max(Math.max(az, bz) + C.up * ct, b + 0.25) + e;
      if (two) { const gx = across(D.x - p.x, D.z - p.z), gz = high(D.x - p.x, 0, D.z - p.z); x0 = Math.min(x0, gx - 0.3 - e); x1 = Math.max(x1, gx + 0.3 + e); y0 = Math.min(y0, gz - e); y1 = Math.max(y1, gz + 2.1 * ct + e); }
      const need = Math.max(NM_ZOOM / 2, (y1 - y0) / 2, (x1 - x0) / 2 * innerHeight / (innerWidth - A.left)); o.n = need + C.play < o.z ? (o.n || 0) + dt : 0; o.z = put || !o.z || need > o.z ? need : o.n > C.stay ? Math.max(need + C.play, o.z - C.nearer * dt) : o.z;
      const X = (x0 + x1) / 2 - A.left * o.z / innerHeight, Y = (y0 + y1) / 2;
      to.x += (p.x + X * c - Y * s * st - gx) * w; to.y += (Y * ct - gy) * w; to.z += (p.z - X * s - Y * c * st - gz) * w; to.hh += (o.z - NM_ZOOM / 2) * w;
    });
  }
  if (put || !A.c) { A.o = nmFour(() => ({ x: 0, v: 0 })); A.c = nmFour(k => ({ x: to[k], v: 0 })); }
  else {
    const dx = to.x - A.a.x, dy = to.y - A.a.y, dz = to.z - A.a.z, d = Math.hypot(dx, dy, dz), k = d > C.leap * dt ? 1 - C.leap * dt / d : 0, dh = to.hh - A.a.hh, h = Math.abs(dh) > C.leap / 2 * dt ? 1 - C.leap / 2 * dt / Math.abs(dh) : 0;
    A.o.x.x -= dx * k; A.o.y.x -= dy * k; A.o.z.x -= dz * k; A.o.hh.x -= dh * h;
    for (const n of ['x', 'y', 'z', 'hh']) { const g = to[n] + nmSpring(A.o[n], nmRate(C.fade), dt), c = A.c[n]; c.x -= g; nmSpring(c, 2 / (n === 'hh' ? C.zoom : C.lag), dt); c.x += g; }
  }
  A.a = to; goal.set(A.c.x.x, A.c.y.x, A.c.z.x); return A.c.hh.x;
}
const NM_SIZE = { h: 1.9, w: 1.98 };

function nmNew() { return { who: 'man', m: null, b: null, J: null, F: null, Fp: null, G: null, cap: false, mix: null, turned: false, ask: null, swap: false, low: false, pace: null, deep: { x: 0, v: 0 }, asked: 0, at: simTime }; }
// He stands at (x, z), facing yaw, the ball in his right hand if it is his (as the trial page begins)
function nmReset(o = {}) {
  const t = playerBody.translation(), x = o.x ?? t.x, z = o.z ?? t.z, yaw = o.yaw ?? pl.yaw, ball = o.ball ?? (ctl.state === 'dribble' || ctl.state === 'held');
  NM = nmNew(); const m = NM.m = Man.make({ x, z, yaw }); NM.J = Man.step(m, { x: 0, z: 0 }, 1 / 120);
  playerBody.setTranslation({ x, y: PLFEET, z }, true); playerBody.setNextKinematicTranslation({ x, y: PLFEET, z });
  Object.assign(pl, newPl(), { yaw, grounded: true, coyote: P.coyoteTime });
  ctl.pending = null; ctl.move = null; ctl.recv = null;
  if (ball) { NM.b = nmBallOf.make(m, NM.J); if (ctl.state !== 'dribble') setState('dribble', 'the new man has the ball'); nmMirror(); nmBallSet(); }
  nmPose(1 / P.hz); snapPrev(); NM.Fp = NM.F;
}
// the row in the pause menu: him, or today's man, where he stands and with the ball if he has it
function nmSet(on) {
  if (on === P.newMan > 0) return; P.newMan = on ? 1 : 0;
  if (on) { if (OM !== null) OM.G = omGuard(); nmReset(); } else { const p = playerBody.translation(); NM.b = null; ctl.phase = 'hand'; ctl.t = 0; pl.grounded = true; CTX.att.anim = ANIM.player = animNewState(); placeHand(p); }
  nmHelp(); log('MAN', on ? 'The new man' : 'Today\'s man');
}
function placeHand() { if (ctl.state === 'dribble') { ballBody.setGravityScale(1, true); stance.hand = stance.hand || 1; } }
function nmStart() {   // the visit: Practice, he alone, nobody else on the floor (src/main.js)
  P.newMan = 1; P.isoZoom = NM_ZOOM; AP.animGait = 'planted'; AP.animOn = true; P.moveModel = 'real';
  P.mateOn = false; P.defOn = false; practiceStart();
  P.plHeight = NM_SIZE.h; P.plWingspan = NM_SIZE.w; applyPlayerSize();   // his recordings are on a body of 1.90 m: the visit's player is that tall, with his own ratings
  NM = nmNew(); nmReset({ ball: true }); nmHelp();
}
/* THE CONTROLS PANEL (index.html #help) says what the buttons do with him (M202); with today's man it is today's again */
const NM_HELP = Object.freeze({
  'On ball': [['Left stick', 'Run and dribble (tilt less to walk)'], ['Cross', 'The ball to the other hand'], ['Right stick', 'Hold, release in the green to shoot. At the rim: layup, with R2 a dunk'], ['L2 (hold)', 'Dribble low, slower, his side or back to a defender'], ['R2', 'No sprint yet: only asks for the dunk'], ['Square, L1, R1, Circle', 'Nothing yet']],
  'Off ball': [['Left stick', 'Run, walk into a loose ball'], ['Cross', 'Jump'], ['L2 (hold)', 'Get down low'], ['Right stick', 'Held as you get the ball: shoot'], ['Square, L1, R1, R2, Circle', 'Nothing yet']],
  'Guarding': [['Left stick', 'Move (R2 sprints)'], ['L2 (hold)', 'Get down and stay in front of him'], ['Cross', 'Jump at the shot. From beside or behind the hand goes for the ball']],   // M207: only in his one against one
  'Admin keys': { 'F / G': ['F', 'Shoot'], 'Z / X (hold)': ['Z / X (hold)', 'Ask for a dunk / protect'] }
});
let nmHelpWas = null;
function nmHelp() {
  const box = document.querySelector && document.querySelector('#help .cols'); if (!box || !box.querySelectorAll) return; if (nmHelpWas === null) nmHelpWas = box.innerHTML; else box.innerHTML = nmHelpWas; if (!(P.newMan > 0)) return;
  for (const h of box.querySelectorAll('h2')) {
    const def = /^Defending/.test(h.textContent), dl = h.nextElementSibling, w = NM_HELP[def ? 'Guarding' : h.textContent]; if (def && OM === null) { h.remove(); dl.remove(); }
    else if (Array.isArray(w)) dl.innerHTML = w.map(([a, b]) => '<dt>' + a + '</dt><dd>' + b + '</dd>').join('');
    else if (w) for (const dt of dl.querySelectorAll('dt')) { const x = w[dt.textContent]; if (x) { dt.textContent = x[0]; dt.nextElementSibling.textContent = x[1]; } }
  }
}
// the pause menu of the visit (src/menu.js): who he is, and whose movements these are
const nmRows = () => [{ label: 'Man', get: () => P.newMan > 0, opts: [[true, 'Trial A6'], [false, 'Today\'s']], set: v => { nmSet(v); menuSync(); },
  desc: () => (P.newMan > 0 ? 'The man of Trial A6. ✕ changes hands. L2 with the ball is his own low dribble, without it he gets down. R2 is no sprint: it only asks for a dunk, with the right stick. ' : 'Today\'s man, under the same stick. ') + NM_CREDITS + '.' }];
// His input (applyControl, src/control.js): Square and the lobs do nothing, X changes hands with the ball and jumps without it, L2 is his own, with the ball (nmLow) and without it, R2 only asks for a dunk with the right stick
function nmInput(inp) {
  const has = !!NM.b; NM.low = !!inp.protect; if (inp.jump && has) NM.swap = true;
  // M202: asked at the tilt itself, not flickWindow later: with the ball in his hand he takes it up there and then and does not push it down once more first. Where flickWindow may still make a finish of it, it waits as ever (nmUnsure)
  return { ...inp, pass: false, lob: false, bounce: false, dribble: false, jump: inp.jump && !has, atOnce: has && !P.flickMoves && !!inp.rs && inp.rs.m > P.shotStick && !stickShot.held && !nmUnsure(inp) };
}

// Where a step to (x, z) really takes him: no nearer to a wall than today's man stands, and round another man if one is on the floor. (The floor is not asked: touching it, the game's controller now and then
// hands back a step cut short by a millimetre, and he would no longer be the man of the trial page.)
function nmStop(p, x, z) {
  const lx = WALL_X - PR - 0.02, lz = WALL_Z - PR - 0.02, o = { x: Math.max(-lx, Math.min(lx, x)), z: Math.max(-lz, Math.min(lz, z)) };
  if (players.some(q => q !== CTX.att && playerOn(q) && !(q === CTX.dfn && !def.on) && (t => Math.hypot(t.x - p.x, t.z - p.z) < 1.5)(q.body.translation()))) {
    const want = { x: o.x - p.x, y: 0, z: o.z - p.z }; cc.computeColliderMovement(playerCol, want, undefined, groups(G_PLAYER, G_WORLD | G_PLAYER)); const c = cc.computedMovement();
    if (Math.hypot(c.x - want.x, c.z - want.z) > 2e-3) { o.x = p.x + c.x; o.z = p.z + c.z; }
  }
  return o;
}

// no finish yet, but it could be one (or with R2 a dunk) flickWindow from now, when today's man is asked (finishFor, src/finishing.js)
function nmUnsure(inp) { if (!P.finishOn) return false; const f = finishFor(); if (f === 'dunk' || f && !inp.sprint) return false; if (inp.sprint) return true; const a = approach(); return a.rimDist - finishGatherTravel(a) - Math.max(0, a.closing) * P.flickWindow <= P.layupRange; }

/* ---------------- who has the body ---------------- */
const nmBallIn = () => !!NM.b || ctl.state === 'held' || ctl.state === 'dribble';
const nmGameWants = () => !!(ctl.pending || pl.finGather || !pl.grounded || pl.dunkGrip || pl.facingLock || pl.jumpBuf > 0);
// a step of the body, first thing in stepPlayer. true: he had it
function nmLead(dt) {
  if (simTime - NM.at > 3 / P.hz) nmReset();            // he was off the floor (the main menu, a game with rules): he begins where the player stands
  nmLost(); if (nmGameWants()) { if (NM.b) nmGive(); if (NM.who === 'man') { NM.who = 'game'; NM.turned = true; nmSeedGame(); } return false; }
  if (NM.who === 'game') { nmComeBack(); NM.who = 'man'; NM.turned = true; }
  if (!NM.b && !ctl.hit && (ctl.state === 'held' || ctl.state === 'dribble')) nmTake();
  const m = NM.m, b = NM.b, p = playerBody.translation(), fx = -NmMath.sin(camYaw), fz = -NmMath.cos(camYaw), rx = -fz, rz = fx;
  let sx = rx * frameInput.x + fx * frameInput.y, sz = rz * frameInput.x + fz * frameInput.y;
  // a wall right in front of him: that part of the stick is not heard, so he comes to a stand there and does not run on the spot
  const wx = WALL_X - PR - 0.1, wz = WALL_Z - PR - 0.1; if (Math.abs(p.x) > wx && sx * p.x > 0) sx = 0; if (Math.abs(p.z) > wz && sz * p.z > 0) sz = 0;
  const D0 = omOn(), x0 = m.x, z0 = m.z, st = { x: sx, z: sz, low: NM.low }, lows = b && NM.low; if (D0 && !lows) { contactWant('you', sx * Man.S.jog, sz * Man.S.jog); Object.assign(st, omTell('you', sx, sz, Man.S.jog)); }
  if (b) nmLow(m, b, st, dt); if (D0 && lows) Object.assign(st, omTell('you', st.x, st.z, Man.S.jogLow));
  if (NM.swap) { NM.swap = false; if (b) nmBallOf.swap(b); }
  const J = NM.J = b ? D0 ? omGo(b, m, st, dt) : nmBallOf.go(b, m, st, dt) : Man.step(m, st, dt);
  // the game's body goes where he goes; what stops it stops him
  if (b && NM.low) nmPace(m, J, p, dt); else NM.pace = null;
  if (D0) { if (lows) omTurn(m, J, x0, z0, st.x * Man.S.jogLow, st.z * Man.S.jogLow, dt); else OM.turn = false; omTouch('you', m, J, x0, z0, dt); OM.go = { x: (m.x - x0) / dt, z: (m.z - z0) / dt }; }
  const go = D0 ? nmWall(m.x, m.z) : nmStop(p, m.x, m.z), ex = go.x - m.x, ez = go.z - m.z, off = Math.hypot(ex, ez);
  if (off > 0) {
    m.x += ex; m.z += ez; for (const k in J) { const q = J[k]; if (q && q.x !== undefined) { q.x += ex; q.z += ez; } }
    const nx = ex / off, nz = ez / off, into = m.vx * nx + m.vz * nz; if (into < 0) { m.vx -= nx * into; m.vz -= nz * into; } const bi = m.bx * nx + m.bz * nz; if (bi < 0) { m.bx -= nx * bi; m.bz -= nz * bi; }
  }
  if (b) for (const [k, v, w] of [['x', 'vx', WALL_X], ['z', 'vz', WALL_Z]]) { const l = w - P.ballRadius; if (Math.abs(b[k]) > l) { b[k] = Math.sign(b[k]) * l; if (b[v] * b[k] > 0) b[v] = 0; } }   // nor does the ball go through a wall
  if (b && b.log.length > 40) b.log.length = 0; if (m.log.length > 40) m.log.length = 0; if (m.says && m.says.length > 40) m.says.length = 0;
  playerBody.setNextKinematicTranslation({ x: go.x, y: PLFEET, z: go.z });
  Object.assign(pl, { vx: m.vx, vy: 0, vz: m.vz, yaw: Math.atan2(Math.sin(m.yaw), Math.cos(m.yaw)), grounded: true, coyote: P.coyoteTime, jumpBuf: 0, rp: null, plantT: 0, recoverT: 0, landT: 0, mvPh: 'man', cap: P.jogSpeed, dirMult: 1, reboundJump: false, gathered: false, capJump: false, jumpHeld: false });
  pl.stompCd = Math.max(0, pl.stompCd - dt); { const w = b && NM.low ? 'protect' : 'jog'; if (stance.mode !== w) { stance.mode = w; stance.since = simTime; if (w === 'protect') log('STANCE', 'Protect on: his own low dribble, ball on the ' + (b.hand < 0 ? 'right' : 'left')); } }   // for the rest of the game he is protecting
  if (b) nmMirror();
  return true;
}
/* HIS OWN LOW DRIBBLE (M205). L2 with the ball: low to his man, no faster than protectSpeed, looking where the stick goes; with a defender on him (protectFrom) his side or back to that one and the ball on the far side, as today's man has it.
   Asked for a shot with the ball out of his hand his hips go down as well, until he has it: that is how his body answers the tilt. (Not the rest of low: turned off his way then, he would now and then leave the ball behind.) man.js keeps the way he looked as low began (m.face) and leans the longer the more to
   recordings of defence, which slide sideways; both are said here instead, before his step, and low is begun here too, or he would set it back in that step.
   hip: how high his hips are low (m; his recordings alone have them there only sliding), most: at most so much lower than recorded, half: s to half of that; under: so much lower he meets the ball; turn: rad/s round his standing foot, with a defender on him; brake: m/s² */
const NM_LOW = Object.freeze({ hip: 0.79, most: 0.16, half: 0.1, under: 0.2, turn: 5, brake: 6 }), nmTurn = a => NmMath.atan2(NmMath.sin(a), NmMath.cos(a));
function nmLow(m, b, st, dt) {
  if (st.low) {
    const d = protectFrom(); if (!m.low) { m.low = true; m.face = m.yaw; m.stick.due = true; } m.wrong = 0;
    if (d) m.face = nmShield(m, b, d); else if (NmMath.hypot(st.x, st.z) > 0.3) m.face = NmMath.atan2(st.x, st.z);
    const k = P.protectSpeed / Man.S.jogLow; st.x *= k; st.z *= k; contactWant('you', st.x * Man.S.jogLow, st.z * Man.S.jogLow);
    // with a defender on him he does not wait for a recording that turns: he is turned round the foot he stands on as well, as man.js turns him to the stick
    if (d) { const e = nmTurn(m.face - m.yaw), t = Math.sign(e) * Math.min(Math.max(0, Math.abs(e) - 0.35) * 10, NM_LOW.turn) * dt, o = m.foot[0].down ? m.foot[0] : m.foot[1].down ? m.foot[1] : m, c = NmMath.cos(t), s = NmMath.sin(t), x = m.x - o.x, z = m.z - o.z, vx = m.vx;
      if (t) { m.x = o.x + x * c + z * s; m.z = o.z - x * s + z * c; m.yaw += t; m.vx = vx * c + m.vz * s; m.vz = -vx * s + m.vz * c; } }
  }
  // his hips down, and with them where he meets the ball
  const o = NM.deep, to = st.low || NM.ask && NM.ask.start === null && !finishFor() ? Math.max(0, Math.min(NM_LOW.most, NM.J.pelvis.y + (m.dip || 0) - NM_LOW.hip)) : 0; if (!o.x && !to) { m.under = 0; return; }
  const y = 2 * 0.69314718 / NM_LOW.half, x = o.x - to, j = o.v + x * y, e = NmMath.exp(-y * dt); o.x = to + e * (x + j * dt); o.v = e * (o.v - j * y * dt); if (!to && o.x < 1e-4) o.x = o.v = 0;
  m.under = o.x + NM_LOW.under * Math.min(1, o.x / 0.05); if (o.x > (m.dip || 0)) m.dip = o.x;
}
// side or back to him: of the two ways round the one that has the ball farther from him
function nmShield(m, b, d) {
  const dx = d.x - m.x, dz = d.z - m.z, to = NmMath.atan2(dx, dz), off = P.protectAngle * Math.PI / 180, h = b.state === 'air' ? b.to : b.hand, near = y => (NmMath.cos(y) * dx - NmMath.sin(y) * dz) * h; return near(to + off) < near(to - off) ? to + off : to - off;
}
// Low with the ball: what a recorded step is over protectSpeed is taken off it (from a run he comes down to it by his own steps, NM_LOW.brake at the least), and another body pushes him as it pushes today's man in L2 (src/contact.js; in his one against one omTouch does that, src/newman/one.js: he is told how fast he really goes)
function nmPace(m, J, p, dt) {
  NM.pace = Math.max(P.protectSpeed, (NM.pace === null ? NmMath.hypot(m.vx, m.vz) : NM.pace) - NM_LOW.brake * dt);
  const dx = m.x - p.x, dz = m.z - p.z, v = NmMath.hypot(dx, dz) / dt, k = v > NM.pace ? NM.pace / v : 1, vx = dx * k / dt, vz = dz * k / dt, c = omOn() ? { vx, vz } : contactVel('you', vx, vz), ex = c.vx * dt - dx, ez = c.vz * dt - dz; if (NmMath.hypot(ex, ez) < 1e-9) return;
  m.x += ex; m.z += ez; for (const n in J) { const q = J[n]; if (q && q.x !== undefined) { q.x += ex; q.z += ez; } } const w = NmMath.hypot(m.vx, m.vz); if (w > NM.pace) { m.vx *= NM.pace / w; m.vz *= NM.pace / w; }
}
// To a millionth. What the game's own code hands to him (its sines are the browser's own) is rounded as it comes in, at the changes of hands; between them he is worked out with src/newman/maths.js, the same everywhere
const nmR = v => Math.round(v * 1e6) / 1e6;

/* ---------------- the ball ---------------- */
// what everybody reads: ctl and the hand it is in (his: +1 left; the game: +1 right)
function nmMirror() { const b = NM.b, air = b.state === 'air'; if (ctl.phase !== (air ? 'flight' : 'hand')) { ctl.phase = air ? 'flight' : 'hand'; ctl.t = 0; if (air) { ctl.pushes++; ctl.lastPush = simTime; } } ctl.bounced = air && b.n > 0; stance.hand = -(air ? b.to : b.hand); }
function nmBallSet() { const b = NM.b; ballBody.setTranslation({ x: b.x, y: b.y, z: b.z }, true); ballBody.setLinvel({ x: b.vx, y: b.vy, z: b.vz }, true); ballBody.setAngvel({ x: b.sp.x, y: b.sp.y, z: b.sp.z }, true); ballBody.setRotation({ x: b.turn[0], y: b.turn[1], z: b.turn[2], w: b.turn[3] }, true); }
// a ball that came into his hands by the game's rules (walked into, caught, brought down): his from where it is, with the speed it has
function nmTake() {
  const q = ballBody.translation(), v = ballBody.linvel(), m = NM.m, J = NM.J, side = (q.x - m.x) * NmMath.cos(m.yaw) - (q.z - m.z) * NmMath.sin(m.yaw), h = side > 0.05 ? 1 : side < -0.05 ? -1 : -stance.hand || -1, r = ballBody.rotation();
  const b = NM.b = nmBallOf.make(m, J, h); nmBallOf.pick(b, m, J, { x: nmR(q.x), y: nmR(q.y), z: nmR(q.z), vx: nmR(v.x), vy: nmR(v.y), vz: nmR(v.z), hand: h }); b.turn = [r.x, r.y, r.z, r.w];
  if (ctl.state === 'dribble' && ctl.phase === 'flight') nmBallOf.onWay(b, m, J, ctl.bounced ? 1 : 0, -stance.hand);   // out of the game's own dribble, between two touches: it bounces up to his hand
  const bf = ctl.buffer; ctl.buffer = null; if (ctl.state !== 'dribble') setState('dribble', 'his own dribble'); ctl.took = ctl.saved = false; nmMirror();
  if (bf && simTime - bf.t <= P.inputBuffer && (bf.kind === 'shoot' || bf.kind === 'stickShot' && stickShot.held)) NM.ask = { kind: bf.kind, t: simTime, tilt: simTime, start: simTime, m: null, next: null };   // caught and shot: the meter starts on the catch, as with today's man
}
// the game has the body while the ball is his (a jump asked for the moment he got it): its own dribble goes on with it as it is, in the hand or on its way
function nmGive() {
  const b = NM.b, air = b.state === 'air'; nmMirror(); nmBallSet(); nmBallOf.take(b, NM.m); NM.b = null; NM.ask = null; ctl.t = 0; ctl.saved = !air; ballBody.setGravityScale(air ? 1 : 0, true);
}
// placed, knocked away, or off another man's body (ctl.hit, src/dribble.js): it is not his any more, and goes as it goes
const nmKeeps = () => !!NM.b && ctl.state === 'dribble' && !ctl.hit;
function nmLost() { if (NM.b && !nmKeeps()) { nmBallOf.take(NM.b, NM.m); NM.b = null; NM.ask = null; } }
// in his hand, and not on its way down out of it: he can take it up from here
const nmHas = () => { const b = NM.b; return b.state === 'lift' ? b.t >= b.T1 : b.state === 'hand' && !(b.vy < -0.5); };
/* ASKED FOR A SHOT (M202, M205). NM.ask: { kind, t: when the shot was asked for, tilt: when the stick was tilted, start: when its meter began (null: not yet), m: the meter where it was let go, next: its grade }.
   He takes the ball up as soon as his hand has it, at the tilt itself if it is there. The bar begins NM_BEAT after the tilt, or when he has the ball if that is later, and he leaves the floor with it; until then he is on the floor and gathers.
   Off a catch it begins on the catch (nmTake). The grade is given where the stick is let go, or the meter is full; before the bar is there it is a shot let go far too early (0). */
const nmMeterAt = a => (simTime - a.start) / Math.max(0.05, shooterRelease(pl).fill);
const nmMeter = () => { const a = NM.ask; return a && a.kind === 'stickShot' && a.start !== null && a.m === null && !finishFor() ? nmMeterAt(a) : null; };   // what the meter shows while he waits for the ball (updateMeter, src/shooting.js)
function nmGrade(a, how) { gradeMeter(a.m, how, a.start ?? simTime); a.next = nextShot; nextShot = null; }
function nmAskStep() {
  const a = NM.ask; if (!a || a.kind !== 'stickShot' || a.m !== null) return; const m = a.start === null ? 0 : nmMeterAt(a), go = !stickShot.held && simTime - a.t > 0.08;
  if (!go && m < 1) return; a.m = m; a.how = go ? 'released' : 'held too long'; if (!finishFor()) nmGrade(a, a.how + ' before he had the ball');   // near the rim it is a finish, and those have no meter
}
// what is left of the beat now that he has the ball: the bar begins NM_BEAT after the tilt, or now if that is over. A shot off a catch has none, its bar began on the catch
const NM_BEAT = 0.2, nmBeat = a => a.start === null ? Math.max(0, a.tilt + NM_BEAT - simTime) : 0;
// the game's own shot, with the meter and the grade it has. up: when his arm is up: the green's middle as ever, less what he waited, but no sooner than the body brings a ball up (a tap shot's time, shotReleaseTime)
function nmShoot(a) {
  const beat = nmBeat(a); requestShot(null, true, beat); const pd = ctl.pending; if (!pd) return; pd.start = a.start ?? simTime + beat; const R = shooterRelease(pl), least = shotReleaseTime(pd); pd.up = Math.max(least, R.fill * R.at + pd.start - simTime);
  if (a.m === null) return; if (!a.next) nmGrade(a, a.how); pd.held = false; pd.up = least; pd.next = a.next; if (shotTypeOf(pd).resolve) pd.shotType = pl.grounded ? 'set' : 'jumper';
}
// in place of stepBallControl while the ball is his. true: it was
function nmBall(dt) {
  { const pd = ctl.pending; if (pd && pd.beat && pl.grounded && simTime + dt >= pd.start - 1e-6 && pd.hop > 0) { shotHop(pd.hop); pl.capJump = true; pd.hop = 0; } }   // the beat is over: he leaves the floor as the bar begins
  nmLost(); if (!NM.b) { NM.ask = null; return false; }
  simTime += dt; ctl.t += dt; ctl.cooldown = Math.max(0, ctl.cooldown - dt); const inp = handleInput; handleInput = {};
  if ((inp.stickShot || inp.shoot) && !(NM.ask && NM.ask.m !== null)) NM.ask = { kind: inp.stickShot ? 'stickShot' : 'shoot', t: simTime, tilt: inp.stickShot && stickShot.t0 !== null ? stickShot.t0 : simTime - dt, start: null, m: null, next: null };   // a grade given stands, whatever the stick does after it
  nmAskStep(); if (!NM.ask || !nmHas()) return true;
  const a = NM.ask; NM.ask = null; nmBallSet(); nmBallOf.take(NM.b, NM.m); NM.b = null; ctl.phase = 'hand'; stickShot.t0 = null; NM.asked = simTime - a.t;
  if (NM.asked > 0.02) log('MAN', 'Asked for a shot with the ball out of his hand: he had it ' + (NM.asked * 1000).toFixed(0) + ' ms later');
  if (a.kind === 'shoot') { requestShot(null, false, nmBeat(a)); return true; }
  const fin = finishFor(); if (fin) { setState('held', 'gathered for a ' + fin); requestFinish(fin); } else nmShoot(a);
  return true;
}

/* ---------------- the body: over to the game and back ---------------- */
// The game's planted gait begins on his feet: the one that stands stays where it stands, the other goes on from where it is
function nmSeedGame() {
  const S = CTX.att.anim = ANIM.player = animNewState(), J = NM.J, kb = animKB(P.plHeight), rig = CTX.att.skel; SKEL_SLEW.you = undefined; rig.swv = {}; rig.last = null; nmSeedArms(rig, J); ctl.hsm = ctl.rsm = ctl.recv = null; NM.G = null; S.pgT = 0; S.pgLastLift = 0; S.pgMove = Math.hypot(pl.vx, pl.vz) > 0.35;
  S.pf = [1, -1].map(side => {
    const n = side > 0 ? 'L' : 'R', a = J['ankle' + n], h = J['heel' + n], t = J['toe' + n], up = NM.m.foot[side > 0 ? 0 : 1].down, y = up ? 0 : Math.max(0, a.y - kb.ankleY), yaw = Math.atan2(t.x - h.x, t.z - h.z), pitch = up ? 0 : Math.atan2(t.y - h.y, Math.hypot(t.x - h.x, t.z - h.z));
    const L = kb.D.ball, x = up ? t.x - Math.sin(yaw) * L : a.x, z = up ? t.z - Math.cos(yaw) * L : a.z;   // the foot he stands on: by the ball of it, which stays where it is if his heel is up
    return { side, st: up ? 'plant' : 'swing', x, z, y, yaw, pitch, t: 0, dur: 0.2, fx: x, fz: z, fy: y, fyaw: yaw, fp: pitch, h: 0.03 * P.plHeight, prevP: 0, tdT: -0.2, idle: false, p0: null, down: null };
  });
  S.lastPelY = J.pelvis.y; S.pgDrawn = null;
}
// and its arms on his: where his palms are and which way his elbows bend (M160's memory of drawn hands, src/skeleton.js skelCarry)
function nmSeedArms(rig, J) {
  const t = playerBody.translation(), o = _v(t.x, t.y - PLFEET, t.z), f = { yaw: pl.yaw }, m = rig.arms = { t: simTime - 1 / P.hz, dt: 1 / P.hz, who: 'you', act: 'the new man', L: null, R: null, pL: null, pR: null, goL: true, goR: true, swap: false, fresh: true };
  for (const n of ['L', 'R']) { const S = J['sh' + n], W = J['wrist' + n], T = J['tip' + n], q = _v((W.x + T.x) / 2, (W.y + T.y) / 2, (W.z + T.z) / 2), ax = vnorm(vsub(q, S)), e = vsub(J['elbow' + n], S), b = vsub(e, vmul(ax, vdot(e, ax))); m[n] = skelToBody(f, vsub(q, o)); if (vlen(b) > 1e-3) m['p' + n] = skelToBody(f, vnorm(b)); }
}
// Back in him: the moment of his recordings whose feet, speed and height are nearest to how he is drawn now, his feet where the game's are. From there he plays on by himself
function nmComeBack() {
  const q0 = playerBody.translation(), t = { x: nmR(q0.x), z: nmR(q0.z) }, F = NM.F, yaw = nmR(nmYaw(F)), vx = nmR(pl.vx), vz = nmR(pl.vz), I = Man.inside, m = NM.m = Man.make({ x: t.x, z: t.z, yaw }), c = NmMath.cos(yaw), s = NmMath.sin(yaw), loc = (x, z) => [x * c - z * s, x * s + z * c];
  m.vx = vx; m.vz = vz;
  const r3 = p => ({ x: nmR(p.x), y: nmR(p.y), z: nmR(p.z) }), L = r3(F.ball[1]), R = r3(F.ball[-1]), hip = nmR(F.P0.y), l = loc(L.x - t.x, L.z - t.z), r = loc(R.x - t.x, R.z - t.z), v = loc(vx, vz), Q = [l[0], L.y, l[1], r[0], R.y, r[1]]; let best = 1e9, bc = null, bi = 0;
  for (const k of Man.clips) { if (k.id === 'M1_C17x') continue; for (let i = 1; i < k.n - 15; i++) { const e = (k.f0 + i) * I.NF; let q = 0, d; for (let j = 0; j < 6; j++) { d = I.F[e + j] - Q[j]; q += 11 * d * d; } if (q > best) continue; d = I.F[e + 12] - v[0]; q += 0.8 * d * d; d = I.F[e + 13] - v[1]; q += 0.8 * d * d; d = I.F[e + 14] - hip; q += 14 * d * d; if (q < best) { best = q; bc = k; bi = i; } } }
  m.c = bc; m.i = bi; m.searched = 9; const f = bc.f0 + bi, dn = I.DOWN[f];
  m.foot.forEach((o, j) => { const q = j ? R : L, w = I.F, e = f * I.NF + j * 3, x = m.x + w[e] * c + w[e + 2] * s, z = m.z - w[e] * s + w[e + 2] * c; Object.assign(o, { x: q.x, y: Math.max(0.0285, q.y), z: q.z, ox: q.x - x, oy: 0, oz: q.z - z, vx: 0, vy: 0, vz: 0, down: q.y < 0.06, free: 0 }); });
  NM.J = Man.step(m, { x: 0, z: 0 }, 1e-6);
}

/* ---------------- what is drawn, once a step ---------------- */
const NM_PTS = ['sb', 'mid', 'nb', 'nt', 'head'], NM_ARM = ['sh', 'el', 'wr', 'hd'], NM_LEG = ['ank', 'heel', 'ball', 'toeA', 'tip'], NM_DIR = ['PL', 'PU', 'CL', 'CU'], NM_QS = ['cq', 'qL', 'hq'];
const nmYaw = F => Math.atan2(-F.PL.z, F.PL.x);
const nmV = (a, b) => new THREE.Vector3(a.x - b.x, a.y - b.y, a.z - b.z);
// his joints as the joint object the game's body is hung on (src/sbody.js, src/charrig.js)
function nmJoints(G, D) {
  const J = { hip: {}, knee: {}, ank: {}, heel: {}, ball: {}, toeA: {}, tip: {}, fl: {}, sh: {}, el: {}, wr: {}, hd: {}, side: {} }, X = q => new THREE.Vector3(1, 0, 0).applyQuaternion(q), Y = q => new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  J.P0 = _SV(G.pelvis); const trunk = nmV(G.neck, G.pelvis), pq = sbFrame(nmV(G.hipL, G.hipR), nmV(G.spine, G.pelvis).normalize().multiplyScalar(0.5).add(trunk.normalize().multiplyScalar(0.5))), cq = sbFrame(nmV(G.shL, G.shR), nmV(G.neck, G.mid));
  J.PL = X(pq); J.PU = Y(pq); J.cq = cq; J.CL = X(cq); J.CU = Y(cq); const CF = new THREE.Vector3(0, 0, 1).applyQuaternion(cq); J.qL = pq.clone().slerp(cq, 0.5);
  J.sb = J.P0.clone().addScaledVector(J.PU, D.spineB);
  J.mid = _SV(G.shL).add(_SV(G.shR)).multiplyScalar(0.5).addScaledVector(J.CU, -D.shY).addScaledVector(CF, 0.01 * D.H); J.nb = J.mid.clone().addScaledVector(J.CU, D.thor);
  const hf = nmV(G.nose, G.head), hu = nmV(G.head, G.neck).normalize(); J.hq = sbFrame(new THREE.Vector3().crossVectors(hu, hf), hu);
  J.nt = J.nb.clone().add(new THREE.Vector3(0, D.neck, 0).applyQuaternion(J.hq)); J.head = J.nt.clone().add(new THREE.Vector3(0, D.headCY, D.headCZ).applyQuaternion(J.hq));
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R'; J.hip[s] = _SV(G['hip' + n]); J.knee[s] = _SV(G['knee' + n]); J.ank[s] = _SV(G['ankle' + n]); J.heel[s] = _SV(G['heel' + n]); J.ball[s] = _SV(G['toe' + n]); J.toeA[s] = J.ball[s].clone(); J.toeA[s].y -= 0.004 * D.H; J.tip[s] = _SV(G['tiptoe' + n]);
    J.fl[s] = new THREE.Vector3().crossVectors(_SUP, nmV(G['toe' + n], G['heel' + n]).setY(0)).normalize();
    J.sh[s] = _SV(G['sh' + n]); J.el[s] = _SV(G['elbow' + n]); J.wr[s] = _SV(G['wrist' + n]); J.hd[s] = _SV(G['tip' + n]); nmSide(J, s, D);
  }
  return J;
}
function nmSide(J, s, D) { const d = new THREE.Vector3().crossVectors(nmV(J.el[s], J.sh[s]), nmV(J.wr[s], J.el[s])).negate(); J.side[s] = d.lengthSq() > 1e-6 * D.H * D.H ? d.normalize() : J.CL.clone(); }
// The game's pose for this step, while it has the body: the same drawing as ever, kept instead of drawn (src/sbody.js sbDraw)
const nmGamePose = dt => omOn() ? NM.G : nmCapture(dt);   // M207: with two men one capture has both (omPose)
function nmCapture(dt) {
  readCur(); NM.cap = true;
  try { const { bp, pp } = renderState(1, dt); let hp = playerHandPos(pp, player.rotation.y, bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawFinishArm(pp, player.rotation.y, hp); drawSkeletons(pp, player.rotation.y); } finally { NM.cap = false; }
  return NM.G;
}
const nmSpring = (o, y, dt) => { const j = o.v + o.x * y, e = Math.exp(-y * dt); o.x = e * (o.x + j * dt); o.v = e * (o.v - j * y * dt); return o.x; };
const NM_HALF = { game: { body: 0.07, yaw: 0.09, leg: 0.07, hand: 0.15 }, man: { body: 0.15, yaw: 0.13, leg: 0.06, hand: 0 } };   // s to half of the difference, over to the game and back to him; hand: s until the hands are where the game has them
const nmRate = h => 2 * 0.69314718 / h;
// one step of what is drawn: his joints or the game's; after a change of hands the difference fades: the trunk and arms round the hips, the feet over the floor
function nmPose(dt) {
  const D = sbSkel(P.plHeight, P.plWingspan).D, src = NM.who === 'game' ? nmGamePose(dt) : nmJoints(NM.J, D); if (!src) return;
  NM.at = simTime; if (NM.turned && NM.F) { NM.mix = nmDiff(NM.F, NM.Fp || NM.F, src, dt); } NM.turned = false;
  NM.Fp = NM.F; NM.F = NM.mix ? nmMix(src, NM.mix, dt, D) : src; if (!NM.Fp) NM.Fp = NM.F;
  if (NM.who === 'man') { const S = ANIM.player; S.feetW = [1, -1].map(s => { const f = NM.F.ank[s]; return { x: f.x, y: Math.max(0, f.y - D.ankle), z: f.z }; }); S.ftOn = NM.m.foot.map(f => +f.down); S.ftSlip = [0, 0]; }   // his feet, for the bug log's columns
}
const nmIn = (p, R) => { const x = p.x - R.x, z = p.z - R.z, c = Math.cos(R.yaw), s = Math.sin(R.yaw); return { x: x * c - z * s, y: p.y, z: x * s + z * c }; };
const nmOut = (p, R) => { const c = Math.cos(R.yaw), s = Math.sin(R.yaw); return new THREE.Vector3(R.x + p.x * c + p.z * s, p.y, R.z - p.x * s + p.z * c); };
const nmRoot = F => ({ x: F.P0.x, z: F.P0.z, yaw: nmYaw(F) }), nmWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function nmDiff(F, Fp, S, dt) {
  const A = nmRoot(F), B = nmRoot(Fp), C = nmRoot(S), one = (x, v) => ({ x, v }), M = { t: 0, h: NM_HALF[NM.who], keep: NM.who === 'game', yaw: C.yaw, was: NM.mix ? Object.fromEntries(Object.entries(NM.mix.was).filter(([k]) => /^(el|knee)d/.test(k))) : {}, pole: NM.mix ? NM.mix.pole : {}, root: {}, pt: {}, leg: {}, old: {} };
  const vx = (A.x - B.x) / dt, vz = (A.z - B.z) / dt; M.root.x = one(A.x + vx * dt - C.x, 0); M.root.z = one(A.z + vz * dt - C.z, 0); M.root.yaw = one(nmWrap(A.yaw - C.yaw), Math.max(-12, Math.min(12, nmWrap(A.yaw - B.yaw) / dt)));
  const loc = (n, f, fp, s) => { const a = nmIn(f, A), b = nmIn(fp, B), c = nmIn(s, C), o = M.pt[n] = {}; for (const k of ['x', 'y', 'z']) { const v = Math.max(-8, Math.min(8, (a[k] - b[k]) / dt)); o[k] = one(a[k] - c[k], v); } };
  loc('P0', F.P0, Fp.P0, S.P0); for (const n of NM_PTS) loc(n, F[n], Fp[n], S[n]);
  for (const s of [1, -1]) { for (const n of ['hip', 'knee', ...NM_ARM]) loc(n + s, F[n][s], Fp[n][s], S[n][s]); for (const n of NM_LEG) { const a = F[n][s], c = S[n][s]; M.leg[n + s] = { x: one(a.x - c.x, 0), y: one(a.y - c.y, 0), z: one(a.z - c.z, 0) }; } }
  const q = new THREE.Quaternion().setFromAxisAngle(_SUP, -A.yaw); for (const n of NM_DIR) M.old[n] = F[n].clone().applyQuaternion(q); for (const n of NM_QS) M.old[n] = q.clone().multiply(F[n]); for (const s of [1, -1]) M.old['fl' + s] = F.fl[s].clone();
  return M;
}
// What the source itself leaps in one step (the game's shot turns him round to the rim in one, an elbow of its flips over) goes into the difference too, over what a quick arm or a turn can do, and fades with it
const NM_MOST = { yaw: 12, body: 8, arm: 16, hand: 20, leg: 14 };   // rad/s, m/s
function nmEat(M, n, c, o, most) { const w = M.was[n]; if (w) { const x = c.x - w.x, y = c.y - w.y, z = c.z - w.z, d = Math.hypot(x, y, z); if (d > most) { const k = 1 - most / d; o.x.x -= x * k; o.y.x -= y * k; o.z.x -= z * k; } } M.was[n] = { x: c.x, y: c.y, z: c.z }; }
// The middle joint of a limb as long as it is, bent toward where the faded one is; which way it bends turns no faster than a limb can
function nmLimb(M, key, a, e, guess, A, B, R, dt, turn) {
  const u = nmV(e, a), l = Math.max(1e-3, u.length()); u.divideScalar(l); const p = nmV(guess, a); p.addScaledVector(u, -p.dot(u)); const f = p.length(), w = M.pole[key], c = Math.cos(R.yaw), z = Math.sin(R.yaw);
  let q = null; if (w) { q = new THREE.Vector3(w.x * c + w.z * z, w.y, -w.x * z + w.z * c).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(w.ux * c + w.uz * z, w.uy, -w.ux * z + w.uz * c), u)); q.addScaledVector(u, -q.dot(u)).normalize(); }   // carried along as the limb swings
  if (f < 1e-4) { if (q) p.copy(q); else { p.set(z, 0.01, c); p.addScaledVector(u, -p.dot(u)).normalize(); } }
  else { p.divideScalar(f); if (q) { const ang = Math.atan2(new THREE.Vector3().crossVectors(q, p).dot(u), q.dot(p)), most = turn * dt; if (Math.abs(ang) > most) p.copy(q).applyAxisAngle(u, Math.sign(ang) * most); } }
  M.pole[key] = { x: p.x * c - p.z * z, y: p.y, z: p.x * z + p.z * c, ux: u.x * c - u.z * z, uy: u.y, uz: u.x * z + u.z * c };
  if (l >= A + B) return a.clone().addScaledVector(u, l * A / (A + B)); const x = Math.max(-A, Math.min(A, (A * A + l * l - B * B) / (2 * l))); return a.clone().addScaledVector(u, x).addScaledVector(p, Math.sqrt(Math.max(0, A * A - x * x)));
}
function nmMix(S, M, dt, D) {
  M.t += dt; const C = nmRoot(S), yB = nmRate(M.h.body), yL = nmRate(M.h.leg); { const d = nmWrap(C.yaw - M.yaw), m = NM_MOST.yaw * dt; if (Math.abs(d) > m) M.root.yaw.x = nmWrap(M.root.yaw.x - (d - Math.sign(d) * m)); M.yaw = C.yaw; }
  const R = { x: C.x + nmSpring(M.root.x, yB, dt), z: C.z + nmSpring(M.root.z, yB, dt), yaw: C.yaw + nmSpring(M.root.yaw, nmRate(M.h.yaw), dt) }, F = { hip: {}, knee: {}, ank: {}, heel: {}, ball: {}, toeA: {}, tip: {}, fl: {}, sh: {}, el: {}, wr: {}, hd: {}, side: {} };
  let most = Math.abs(M.root.yaw.x) + Math.hypot(M.root.x.x, M.root.z.x);
  const loc = (n, s, v = NM_MOST.body) => { const c = nmIn(s, C), o = M.pt[n]; nmEat(M, n, c, o, v * dt); for (const k of ['x', 'y', 'z']) { c[k] += nmSpring(o[k], yB, dt); most = Math.max(most, Math.abs(o[k].x)); } return nmOut(c, R); };
  F.P0 = loc('P0', S.P0); for (const n of NM_PTS) F[n] = loc(n, S[n]);
  const w = (1 + yB * M.t) * Math.exp(-yB * M.t), q = new THREE.Quaternion().setFromAxisAngle(_SUP, R.yaw), d = new THREE.Quaternion().setFromAxisAngle(_SUP, R.yaw - C.yaw);
  for (const n of NM_DIR) F[n] = S[n].clone().applyQuaternion(d).lerp(M.old[n].clone().applyQuaternion(q), w).normalize(); for (const n of NM_QS) F[n] = d.clone().multiply(S[n]).slerp(q.clone().multiply(M.old[n]), w);
  for (const s of [1, -1]) {
    F.hip[s] = loc('hip' + s, S.hip[s]); for (const n of ['knee', ...NM_ARM]) F[n][s] = loc(n + s, S[n][s], n === 'sh' ? NM_MOST.body : NM_MOST.arm);
    if (M.h.hand) { const k = Math.min(1, M.t / M.h.hand), e = k * k * (3 - 2 * k); for (const n of ['wr', 'hd']) { const p = S[n][s], o = M.leg[n + s] || (M.leg[n + s] = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, z: { x: 0, v: 0 } }), y = nmRate(0.04); nmEat(M, 'w' + n + s, p, o, NM_MOST.hand * dt); F[n][s].lerp(new THREE.Vector3(p.x + nmSpring(o.x, y, dt), p.y + nmSpring(o.y, y, dt), p.z + nmSpring(o.z, y, dt)), e); } }   // the hands are at the ball after that long, wherever the trunk still turns
    for (const n of NM_LEG) { const o = M.leg[n + s], p = S[n][s]; nmEat(M, n + s, p, o, NM_MOST.leg * dt); F[n][s] = new THREE.Vector3(p.x + nmSpring(o.x, yL, dt), p.y + nmSpring(o.y, yL, dt), p.z + nmSpring(o.z, yL, dt)); most = Math.max(most, Math.abs(o.x.x), Math.abs(o.z.x)); }
    F.fl[s] = S.fl[s].clone().lerp(M.old['fl' + s], w); if (F.fl[s].lengthSq() < 1e-4) F.fl[s].copy(S.fl[s]); F.fl[s].normalize();
    F.knee[s] = nmLimb(M, 'k' + s, F.hip[s], F.ank[s], F.knee[s], nmV(S.knee[s], S.hip[s]).length(), nmV(S.ank[s], S.knee[s]).length(), R, dt, 12);
    F.el[s] = nmLimb(M, 'e' + s, F.sh[s], F.wr[s], F.el[s], nmV(S.el[s], S.sh[s]).length(), nmV(S.wr[s], S.el[s]).length(), R, dt, 16);
    for (const [n, v] of [['el', 13], ['knee', 13]]) { const c = nmIn(F[n][s], R), k = n + 'd' + s, w = M.was[k]; if (w) { const d = Math.hypot(c.x - w.x, c.y - w.y, c.z - w.z), m = v * dt; if (d > m) { const e = m / d; c.x = w.x + (c.x - w.x) * e; c.y = w.y + (c.y - w.y) * e; c.z = w.z + (c.z - w.z) * e; F[n][s] = nmOut(c, R); } } M.was[k] = c; }   // a hand that passes close by its own shoulder would throw the elbow round: it gets there a few steps later
    nmSide(F, s, D);
  }
  if (!M.keep && most < 1e-4 && M.t > 0.5) NM.mix = null;
  return F;
}
// a picture: the last two steps mixed, on the game's own body
function nmDraw(a) {
  const rig = CTX.att.skel, A = NM.Fp, B = NM.F; skel.mate.g.visible = P.mateOn; skel.def.g.visible = def.on; if (!A || !B) return; const F = {}, v = (p, q) => p.clone().lerp(q, a);
  for (const n in B) { const p = A[n], q = B[n]; F[n] = q.isQuaternion ? p.clone().slerp(q, a) : q.isVector3 ? v(p, q) : { 1: v(p[1], q[1]), [-1]: v(p[-1], q[-1]) }; }
  handMesh.visible = false; for (const n of NM_DIR) F[n].normalize(); for (const n of ['fl', 'side']) for (const s of [1, -1]) F[n][s].normalize();
  sbBodyFor(rig, sbSkel(P.plHeight, P.plWingspan)).update(F);
}
