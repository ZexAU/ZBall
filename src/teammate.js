// teammate.js: The wandering teammate: catch intents and the motion plan passes lead, catching, calling for the ball, and passing back.
'use strict';

/* ============================================================
   TEAMMATE: walks between random spots, catches passes thrown near
   them, and passes back when you call for the ball. A real Rapier capsule
   like the defender's: bodies block it and loose balls bounce off it.
   ============================================================ */
/* CATCH INTENTS: what a receiver does with their feet while the ball is coming.
   Chosen before the ball arrives (AI decision, or the human's stick), so passes can lead them exactly. */
const CATCH_INTENTS = {
  continue: { label: 'Continue', speed: 1.0, decel: 0,    face: 'move' },  // keep running at full speed
  ease:     { label: 'Ease',     speed: 0.6, decel: 0.3,  face: 'move' },  // slow slightly into the catch
  set:      { label: 'Set',      speed: 0,   decel: 0.15, face: 'ball' }   // plant and square up (catch-and-shoot)
};
function mateChooseIntent() { return netDrivesMate() ? netMateIntent() : P.mateIntent === 'auto' ? 'continue' : P.mateIntent; } // AI hook: later from the play
// Commit the receiver to a motion plan: linear change from current velocity to intent speed over decel time.
function mateCommit(intent) {
  const it = CATCH_INTENTS[intent], sp = Math.hypot(mate.vx, mate.vz);
  const ux = sp > 0.05 ? mate.vx / sp : 0, uz = sp > 0.05 ? mate.vz / sp : 0;
  mate.plan = { intent, x0: mate.x, z0: mate.z, v0: sp, v1: sp * it.speed, T: it.decel, ux, uz, t0: simTime };
  mate.replanSaid = false;
}
function matePlanAt(t) {                          // where the plan puts the receiver t seconds from commit
  if (mate.plan.K) return meetAt(mate.plan, t);   // M146
  const pl0 = mate.plan, T = pl0.T;
  const dist = t <= T ? pl0.v0 * t + (pl0.v1 - pl0.v0) * t * t / (2 * (T || 1)) : (pl0.v0 + pl0.v1) / 2 * T + pl0.v1 * (t - T);
  return { x: pl0.x0 + pl0.ux * dist, z: pl0.z0 + pl0.uz * dist };
}
/* M146 (P.meetPass): A MAN A PASS IS COMING TO GOES AND GETS IT. Until P.meetReact s after the passer begins he goes on as he was. Then a bot does one of three things, the one
   worth most in points by what is on the floor:
     run    he was running (over MEET.step): he runs on
     meet   a step at the ball (MEET.step, or twice that), or who was running bends his run to it, no slower: a shorter flight, and a man in the lane beaten to it; under a lob, to where it comes down
     set    where his shot is worth more than a possession: he brakes, hops into the catch and turns to the rim, never over the arc line
   Each is worth: the chance that he has the ball (by how many seconds the nearest defender misses its flight) times the better of his own shot there once he has stopped and turned (the
   defenders run at him meanwhile) and an ordinary possession, less P.offWalk a second for the flight and the way to the rim that is left. Out of the court or into a body: not done while there is another.
   The passer flies his pass to the same plan (fivePassRead, passTo), so the ball is thrown to where he will be, and his body moves as anybody's off the ball: defAccel, no faster than his own top speed. */
const MEET = { hold: 0.95, sure: 0.15, step: 1.5, drift: 0.8, hop: 0.16, over: 0.25, side: 75 };   // hold: points a possession, measured (M105, M146: 0.92 to 1.02); sure: s to spare that make a pass certain; step, drift: m/s; hop: s in the air (3 cm up); over: s past the catch that he still goes for it; side: degrees the ball may be off his front as he turns to the rim
const meetOn = q => P.meetPass > 0 && P.mateIntent === 'auto' && (q.ctrl === 'bot' || q.ctrl === 'ai') && !(q === CTX.off && netDrivesMate()) && !rules.inbound && !(fiveHigh(q) > 0.02);
// Where a plan has him t s after it was made: K, his speed at given moments ([t, vx, vz]), straight lines between.
function meetAt(pl0, t) {
  const K = pl0.K; let x = pl0.x0, z = pl0.z0;
  for (let i = 0; i < K.length; i++) {
    const a = K[i], b = K[i + 1]; if (t <= a[0]) break;
    const h = Math.min(t, b ? b[0] : Infinity) - a[0], f = b && b[0] > a[0] ? h / (b[0] - a[0]) : 0, vx = b ? a[1] + (b[1] - a[1]) * f : a[1], vz = b ? a[2] + (b[2] - a[2]) * f : a[2];
    x += (a[1] + vx) / 2 * h; z += (a[2] + vz) / 2 * h;
  }
  return { x, z };
}
function meetVel(pl0, t) {
  const K = pl0.K; let i = 0; while (K[i + 1] && K[i + 1][0] <= t) i++;
  const a = K[i], b = K[i + 1], f = b ? (t - a[0]) / (b[0] - a[0]) : 0; return b ? { x: a[1] + (b[1] - a[1]) * f, z: a[2] + (b[2] - a[2]) * f } : { x: a[1], z: a[2] };
}
// The plan of receiver q for a pass of this kind, let go at b wait s from now, gone s after the passer began it (as of now), at this speed (a chest pass).
function meetPlan(q, kind, b, wait, gone, speed, foes = icFoes(q.team)) {
  const m = fivePos(q), v = fiveVel(q), v0 = { x: v.vx || 0, z: v.vz || 0 }, s0 = Math.hypot(v0.x, v0.z), tr = Math.max(0, P.meetReact - gone), g = P.gravity, y0 = 1.25;
  const H = rules.on && rules.mode !== 'half' ? attacks(q.team) : rules.on ? HOOPS[0] : goalFor(m.x), top = ownTop(q), A = P.defAccel * fatMul(q, 'accel'), bx = b.x - m.x, bz = b.z - m.z, bd = Math.hypot(bx, bz) || 1, ux = bx / bd, uz = bz / bd;
  const tLob = (P.lobLift + Math.sqrt(Math.max(0, P.lobLift ** 2 - 2 * g * 0.75))) / g;   // a lob comes down to 2 m
  const flight = c => {                            // T: from the release to his hands; the ball's height on the way
    let T = 0.4, w = null, D = 1, a = 0;
    for (let i = 0; i < 3; i++) {
      w = meetAt(c, T + wait); D = Math.hypot(w.x - b.x, w.z - b.z) || 1e-3;
      if (kind === 'lob') T = tLob;
      else if (kind === 'bounce') T = D / 7.5;     // as icPassSafety reads one
      else { a = launchAngle(D, 1.2 - y0, speed, g); if (a === null) a = Math.PI / 4; T = D / (speed * Math.cos(a)) * 1.04; }
    }
    const vh = kind === 'lob' ? P.lobSpeed * 0.97 : D / T;
    return { T: Math.max(0.02, T - (kind === 'lob' ? 0 : P.mateCatch / vh)), vh, ux: (w.x - b.x) / D, uz: (w.z - b.z) / D, miss: kind === 'lob' ? Math.max(0, Math.abs(vh * T - D) - P.mateCatch) : 0,
      y: u => kind === 'lob' ? y0 + P.lobLift * u - 0.5 * g * u * u : kind === 'bounce' ? 1 : y0 + speed * Math.sin(a) * u - 0.5 * g * u * u };
  };
  const to = (k, vx, vz, acc) => { const dv = Math.hypot(vx - v0.x, vz - v0.z); return { k, x0: m.x, z0: m.z, K: [[0, v0.x, v0.z], [tr, v0.x, v0.z], [tr + Math.max(1e-3, dv / acc), vx, vz]] }; };
  const C = [];
  if (s0 > MEET.step) C.push({ k: 'run', x0: m.x, z0: m.z, K: [[0, v0.x, v0.z]] });
  if (kind === 'lob') {
    const L = bd - P.lobSpeed * 0.97 * tLob, t = Math.max(0.05, tLob + wait - tr), px = ux * L - v0.x * tr, pz = uz * L - v0.z * tr, d = Math.hypot(px, pz), sp = Math.min(top, d / t * 1.15), c = to('meet', d > 0 ? px / d * sp : 0, d > 0 ? pz / d * sp : 0, A), end = tr + (sp > 0.05 ? d / sp : 0.1);
    if (end > c.K[2][0]) c.K.push([end, c.K[2][1], c.K[2][2]]); const e = c.K[c.K.length - 1]; c.K.push([e[0] + Math.max(0.02, Math.hypot(e[1], e[2]) / A), 0, 0]); C.push(c);
  } else if (!(s0 > MEET.step) || v0.x * ux + v0.z * uz > 0) for (const sp of s0 > MEET.step ? [Math.max(s0, 2 * MEET.step)] : [MEET.step, 2 * MEET.step]) C.push(to('meet', ux * Math.min(top, sp), uz * Math.min(top, sp), A));   // a man running away from the ball does not spin round to it
  if (kind !== 'lob') {                            // set: brake, then the hop, down just before the ball is there
    const c = to('set', 0, 0, P.realDecel), t = flight(c).T + wait, stop = c.K[2][0], hop = Math.min(MEET.hop, t - 0.02 - (s0 > 0.1 ? stop : tr));
    if (hop >= 0.07) {
      const at = t - 0.02 - hop, dr = MEET.drift, p0 = meetAt(c, at), far = dr * (hop + 0.05), e = { x: p0.x + ux * far, z: p0.z + uz * far }, line = isThreeSpot(p0, H) !== isThreeSpot(e, H) || (isThreeSpot(p0, H) && !isThreeSpot({ x: e.x + (H.x - e.x) / Math.hypot(H.x - e.x, H.z - e.z) * 0.15, z: e.z - Math.sign(e.z) * 0.15 }, H)), k = line || bd - far < 1.5 ? 0 : dr;
      if (k) { if (s0 <= 0.1) c.K.length = 2; c.K = c.K.filter(a => a[0] < at); c.K.push([at, 0, 0], [at + 0.03, ux * k, uz * k], [at + hop, ux * k, uz * k], [at + hop + 0.05, 0, 0]); }
      c.hop = { at, v: g * hop / (1 + 1 / Math.sqrt(P.fallMultiplier)) };
    }
    C.push(c);
  }
  if (kind !== 'lob' && catchShootOn()) { const c = to('stay', 0, 0, P.realDecel); c.stay = true; C.push(c); }   // M161: stay: he stops (or stands) where he is, feet set, turned to the rim, no hop
  const R = q.kit && q.kit.off ? q : { kit: { off: P } }, bodies = players.filter(o => o !== q && playerOn(o) && !(o === CTX.dfn && !def.on)).map(o => ({ p: fivePos(o), v: fiveVel(o) }));
  const csAll = catchShootAllOn(), gp = csAll ? fivePos(fiveFreeOn() ? guardOf(q) : CTX.help || guardOf(q)) : null, foeOf = f => players.find(o => o.team !== q.team && playerOn(o) && fivePos(o).x === f.x && fivePos(o).z === f.z) || f;   // M172: every man as botManAt reads him; his own guard goes to his place unless he is coming
  let best = null;
  for (const c of C) {
    const F = flight(c), T = F.T + wait, at = meetAt(c, T), w = meetVel(c, T), sp = Math.hypot(w.x, w.z), stop = sp / P.realDecel, e = { x: at.x + w.x * stop / 2, z: at.z + w.z * stop / 2 };
    let safe = 9;                                  // s by which the nearest defender misses it
    for (let u = 0.03; u <= F.T + 1e-9; u += 0.03) {
      const x = b.x + F.ux * F.vh * u, z = b.z + F.uz * F.vh * u, y = F.y(u); 
      for (const f of foes) {
        if (y - P.ballRadius > f.reachTop) continue;
        if (y < f.h && Math.hypot(x - f.x - f.vx * (u + wait), z - f.z - f.vz * (u + wait)) < PR + P.ballRadius + 0.08) safe = -1;
        else if (u >= P.defPassGrace) safe = Math.min(safe, icArrive(f, x, z) - u - wait);
      }
    }
    let bad = F.miss; if (rules.on) { if (isOut(at.x, at.z, 0.1)) bad += 1; if (isOut(e.x, e.z, 0.1)) bad += 1; }
    for (const o of bodies) for (let t = 0.1; t < T + 0.05; t += 0.1) { const i = meetAt(c, t), d = Math.hypot(i.x - o.p.x - (o.v.vx || 0) * t, i.z - o.p.z - (o.v.vz || 0) * t); if (d < 2 * PR + 0.05 && d < Math.hypot(m.x - o.p.x, m.z - o.p.z) - 0.05) { bad += 0.5; break; } }
    const turn = c.k === 'set' || c.k === 'stay' ? 0 : Math.abs(Math.atan2(Math.sin(Math.atan2(b.x - e.x, b.z - e.z) - Math.atan2(H.x - e.x, H.z - e.z)), Math.cos(Math.atan2(b.x - e.x, b.z - e.z) - Math.atan2(H.x - e.x, H.z - e.z)))) / Math.PI * 4 / P.turnRate;
    const ready = T + stop + turn, cs = catchShootOn(), rel = cs ? ready + Math.max(0.05, shooterRelease(q).fill * shooterRelease(q).at) : 0;   // M161: how near each can really be when the ball leaves his hand, braking as a body must (botNearAt)
    const gap = foes.reduce((a, f) => Math.min(a, cs ? (csAll ? botManAt(f, e, H, f.top, rel, f.x === gp.x && f.z === gp.z, botGoes(foeOf(f), f, e, q)) : botNearAt(f, e, H, f.top, rel)) : Math.max(0, Math.hypot(f.x - e.x, f.z - e.z) - meetCover(f, e, ready))), 9), shot = fiveShotOf(R, e, H, gap);
    if ((c.k === 'set' || c.k === 'stay') && !bad && shot < MEET.hold && C.some(o => o !== c && o.s > -1)) continue;   // nowhere to shoot from: no setting his feet for it
    const far = cs && shot > MEET.hold ? 0 : icArrive(icActor(at.x, at.z, w.x, w.z, top, P.defAccel, 9, 1), H.x, H.z);   // M161: the way to the rim costs a possession that goes on, not a shot let go there
    c.s = bad > 0 ? -1 - bad : Math.max(0, Math.min(1, 0.5 + safe / (2 * MEET.sure))) * Math.max(shot, MEET.hold) - P.offWalk * (F.T + (cs ? stop + turn : 0) + far);   // M161: the time until he can let it go: the flight, and the stop and turn it leaves
    c.gap = gap; c.shot = shot; c.far = far; c.safe = safe;
    c.T = T; if (!best || c.s > best.s) best = c;
  }
  meetPlan.last = C; best.intent = best.k === 'set' || best.k === 'stay' ? 'set' : 'continue'; best.H = { x: H.x, z: H.z }; best.tr = tr; best.end = best.T + MEET.over;
  return best;
}
// How far a defender gets toward a point in t s: 0.1 s to start, his own acceleration, his own top speed (botCover's sum for an icActor).
function meetCover(f, q, t) { const d = Math.hypot(q.x - f.x, q.z - f.z) || 1, u = Math.min(f.top, (f.vx * (q.x - f.x) + f.vz * (q.z - f.z)) / d), s = Math.max(0, t - 0.1), t1 = (f.top - u) / Math.max(0.1, f.accel); return Math.max(0, s < t1 ? u * s + 0.5 * f.accel * s * s : (u + f.top) / 2 * t1 + f.top * (s - t1)); }
function meetCommit(c) { mate.plan = { ...c, t0: simTime }; mate.replanSaid = false; }
// One step of it: his speed, the hop, and where he faces: running on, along his run; going to the ball, at it; setting his feet, at the rim, as far round as still leaves the ball at his side.
function meetStep(dt) {
  let c = mate.plan, t = simTime - c.t0, q = meetAt(c, t + dt); const top = ownTop(CTX.off);
  if (P.matePlanCap > 0 && Math.hypot(q.x - mate.x, q.z - mate.z) / dt > top + 1e-6) {   // M72: held up by a body: the rest of the plan from where he is
    const w = meetVel(c, t); c = mate.plan = { ...c, x0: mate.x, z0: mate.z, K: [[0, w.x, w.z], ...c.K.filter(a => a[0] > t).map(a => [a[0] - t, a[1], a[2]])], hop: c.hop && { ...c.hop, at: c.hop.at - t }, tr: Math.max(0, c.tr - t), end: c.end - t, t0: simTime };
    if (!mate.replanSaid) { mate.replanSaid = true; log('MATE', CTX.off.name + ' was held up on his way to the ball: goes on from where he is'); }
    t = 0; q = meetAt(c, dt);
  }
  mate.vx = (q.x - mate.x) / dt; mate.vz = (q.z - mate.z) / dt;
  if (c.hop && !c.hop.up && t >= c.hop.at) { c.hop.up = true; if (!(mate.jy > 0)) { mate.jvy = c.hop.v; mate.jy = 1e-6; } }
  if (c.k === 'run') { if (Math.hypot(mate.vx, mate.vz) > 0.2) mate.yaw = Math.atan2(mate.vx, mate.vz); return; }
  if (t < c.tr) return;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), b = ballBody.translation(), yb = Math.atan2(b.x - mate.x, b.z - mate.z), most = MEET.side * Math.PI / 180;
  const yaw = c.k === 'set' || c.k === 'stay' ? yb + Math.max(-most, Math.min(most, wrap(Math.atan2(c.H.x - mate.x, c.H.z - mate.z) - yb))) : yb;
  mate.yaw += wrap(yaw - mate.yaw) * (1 - Math.exp(-P.turnRate * dt));
}
// The off-ball teammate's state. src/players.js binds mate (and the body and meshes below) to whichever player is off
// the ball on the attacking team; at load it is the home teammate's.
const newMate = (x = 4, z = -2) => ({ x, z, vx: 0, vz: 0, yaw: Math.PI, px: x, pz: z, pyaw: Math.PI, wx: x, wz: z, wait: 1, cooldown: 0, callT: -1, receiving: false, jy: 0, jvy: 0, jb: 0 });
let mate = newMate();
// An off-ball body's meshes: a capsule with a nose, the ring under it, and the hand that catches.
function mateMeshes(colour, handMat, head) {
  const mateGroup = new THREE.Group(); scene.add(mateGroup);
  const mb = new THREE.Mesh(new THREE.CapsuleGeometry(PR, PH * 2, 8, 20), new THREE.MeshStandardMaterial({ color: colour, roughness: 0.55 }));
  mb.castShadow = true; mateGroup.add(mb); headCap(mateGroup, head || colour);
  const mn = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: '#fbf7ef', roughness: 0.5 }));
  mn.position.set(0, 0.45, PR); mateGroup.add(mn);
  const mateRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 40), new THREE.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: 0.7, depthWrite: false }));
  mateRing.rotation.x = -Math.PI / 2; mateRing.renderOrder = 1; scene.add(mateRing);
  const mateHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), handMat); mateHand.castShadow = true; scene.add(mateHand);
  return { mateGroup, mateRing, mateHand };
}
let { mateGroup, mateRing, mateHand } = mateMeshes(TEAM_BODY.home, handMesh.material, HEAD_SHADE.home[1]);
const matePos = () => ({ x: mate.x, y: FEET + mate.jy, z: mate.z });     // same body as the player: centre sits FEET above the floor
// BODY: a kinematic capsule with its own character controller, in the player group, so you, the defender and the
// teammate cannot walk through each other. mate.x / mate.z stay the source of truth (a teleport just moves the body).
let mateBody = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(mate.x, FEET, mate.z));
let mateCol = world.createCollider(RAPIER.ColliderDesc.capsule(PH, PR).setCollisionGroups(groups(G_PLAYER, G_WORLD | G_PLAYER)), mateBody);
let mateCC = world.createCharacterController(0.02);
mateCC.setUp({ x: 0, y: 1, z: 0 }); mateCC.enableSnapToGround(0.2); mateCC.setSlideEnabled(true); mateCC.setApplyImpulsesToDynamicBodies(false);
function mateFace(x, z) { mate.yaw = Math.atan2(x - mate.x, z - mate.z); }
function stepMate(dt) {
  mate.px = mate.x; mate.pz = mate.z; mate.pyaw = mate.yaw;
  mate.cooldown = Math.max(0, mate.cooldown - dt);
  if (!P.mateOn) return;
  const pp = playerBody.translation();
  const hasBall = ctl.state === 'mate';
  let chase = null;
  if (mate.receiving && mate.plan && mate.plan.K && simTime - mate.plan.t0 > mate.plan.end) { mate.receiving = false; mate.plan = null; }   // M146: it did not get to him: a loose ball like any other
  if (mate.receiving && mate.plan && mate.plan.K) meetStep(dt);   // M146
  else if (mate.receiving && mate.plan) {              // follow the committed catch plan exactly
    let t = simTime - mate.plan.t0, q = matePlanAt(t + dt); const it = CATCH_INTENTS[mate.plan.intent];
    // M72 (matePlanCap): the plan moves at his own speed, so a step that needs more than his top speed means he was held up (a body in
    // the way); he re-plans the catch from where he is, at no more than his top speed, instead of jumping to the old plan in one step
    if (P.matePlanCap > 0) {
      const top = ownTop(CTX.off), need = Math.hypot(q.x - mate.x, q.z - mate.z) / dt;
      if (need > top + 1e-6) {
        const pl0 = mate.plan, vNow = t < pl0.T ? pl0.v0 + (pl0.v1 - pl0.v0) * t / pl0.T : pl0.v1;
        mate.plan = { ...pl0, x0: mate.x, z0: mate.z, v0: Math.min(vNow, top), v1: Math.min(pl0.v1, top), T: Math.max(0, pl0.T - t), t0: simTime };
        if (!mate.replanSaid) { mate.replanSaid = true; log('MATE', (CTX.off ? CTX.off.name : 'Teammate') + ' was held up ' + (need * dt).toFixed(2) + ' m behind the catch run: re-plans it from where he is (top speed ' + top.toFixed(1) + ' m/s)'); }
        t = 0; q = matePlanAt(dt);
      }
    }
    mate.vx = (q.x - mate.x) / dt; mate.vz = (q.z - mate.z) / dt;
    if (it.face === 'ball') { const b = ballBody.translation(); mateFace(b.x, b.z); }
    else if (Math.hypot(mate.vx, mate.vz) > 0.2) mate.yaw = Math.atan2(mate.vx, mate.vz);
  } else if (offPadIn()) {                        // 2v2: a person (this pad, or the online friend) plays the off-ball player
    offPadStep(dt, offPadIn());
  } else if (jumpAllOn() && mate.jy > 0 && CTX.off.ctrl === 'bot') {   // M127: in the air he goes on as he was going
  } else if (fiveFreeOn() && (chase = fiveChase(CTX.off))) {   // M91: 5v5, a loose ball that is his to go for (src/five.js)
    const dx = chase.x - mate.x, dz = chase.z - mate.z, d = Math.hypot(dx, dz), sp = d > 0.15 ? Math.min(ownTop(CTX.off), d * 8) : 0, k = 1 - Math.exp(-8 * dt);
    mate.sprint = true; mate.vx += ((d > 0 ? dx / d * sp : 0) - mate.vx) * k; mate.vz += ((d > 0 ? dz / d * sp : 0) - mate.vz) * k;
    if (Math.hypot(mate.vx, mate.vz) > 0.6) mate.yaw = Math.atan2(mate.vx, mate.vz); else { const b = ballBody.translation(); mateFace(b.x, b.z); }
  } else if (twoOn() && CTX.off.ctrl === 'bot' && (chase = comeIn(CTX.off))) {   // M101: out of bounds: back in first, at a run
    const dx = chase.x - mate.x, dz = chase.z - mate.z, d = Math.hypot(dx, dz) || 1, top = ownTop(CTX.off), k = 1 - Math.exp(-8 * dt);
    mate.sprint = true; mate.callT = -1; mate.vx += (dx / d * top - mate.vx) * k; mate.vz += (dz / d * top - mate.vz) * k;
    if (Math.hypot(mate.vx, mate.vz) > 0.6) mate.yaw = Math.atan2(mate.vx, mate.vz);
  } else if (offFreeOn() && !inboundWaits()) {   // M98: 5v5, where he wants (src/offball.js); a throw-in's first receiver gets open as M89 has him
    offMateStep(dt);
  } else if (twoOn() && CTX.off.ctrl === 'bot') {  // 2v2: a bot off the ball spaces the floor and cuts (offBotStep below)
    offBotStep(dt);
  } else if (netDrivesMate()) {                    // a friend online plays the teammate (net.js)
    netMateStep(dt, hasBall);
  } else if (hasBall && mate.holdIntent === 'set') { // planted: stand and face you
    mate.vx = mate.vz = 0; mateFace(pp.x, pp.z);
  } else {
    if (!hasBall) mate.callT = -1;
    if (mate.wait > 0) { mate.wait -= dt; mate.vx *= 0.8; mate.vz *= 0.8; }
    else {
      let dx = mate.wx - mate.x, dz = mate.wz - mate.z; const d = Math.hypot(dx, dz);
      if (d < 0.3) {                              // pick a new spot away from you
        mate.wait = 0.6 + Math.random() * 1.4;
        for (let i = 0; i < 10; i++) { mate.wx = (Math.random() * 2 - 1) * 11; mate.wz = (Math.random() * 2 - 1) * 5.5; if (rules.mode === 'half') mate.wx = 1.5 + Math.abs(mate.wx) * 0.85; if (Math.hypot(mate.wx - pp.x, mate.wz - pp.z) > 3.5) break; }
      } else {
        const tx = dx / d * P.mateSpeed, tz = dz / d * P.mateSpeed, k = 1 - Math.exp(-6 * dt);
        mate.vx += (tx - mate.vx) * k; mate.vz += (tz - mate.vz) * k;
      }
    }
    // keep out of your way: spacing, not a shove. The body blocks for real now, so this only steers the teammate aside,
    // never faster than its own walking speed.
    const ax = mate.x - pp.x, az = mate.z - pp.z, ad = Math.hypot(ax, az);
    if (ad < 1.0 && ad > 1e-3) {
      mate.vx += ax / ad * 3 * dt * 10; mate.vz += az / ad * 3 * dt * 10;
      const sp = Math.hypot(mate.vx, mate.vz); if (sp > P.mateSpeed) { mate.vx *= P.mateSpeed / sp; mate.vz *= P.mateSpeed / sp; }
    }
    if (Math.hypot(mate.vx, mate.vz) > 0.2) mate.yaw = Math.atan2(mate.vx, mate.vz);
  }
  { const oi = offPadIn(); const bot = !oi && jumpAllOn() && CTX.off.ctrl === 'bot'; jumpStep(CTX.off, mate, bot ? null : !!(oi && oi.jump) && !mate.receiving, bot ? ownTakeoff(CTX.off) : P.jumpSpeed * fatJumpV(CTX.off), dt); }   // M127: a bot goes up for a ball he can reach   // Cross: a jump (a person off the ball had none). Outside the branches above, so gravity runs during a catch plan and under a bot too
  mateMove(dt);

  if (hasBall) {
    const h = anchorWorld('hold', matePos(), mate.yaw), b = ballBody.translation();
    ballBody.setLinvel({ x: mate.vx + (h.x - b.x) * 30, y: (h.y - b.y) * 30, z: mate.vz + (h.z - b.z) * 30 }, true);
    ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);   // held balls don't spin
    if (mate.callT >= 0) { mate.callT -= dt; if (mate.callT < 0) { if (mate.oopCall) { mate.oopCall = false; mateThrowOop(); } else mateThrow(); } }   // R1 called a lob (src/oop.js)
    return;
  }
  // catch: a loose ball passing through the teammate's hands zone
  if (ctl.state === 'free' && !looseOn() && mate.cooldown <= 0 && !mouse.drag && !ballInNet() && !rulesInboundKeepOff('mate')) {   // M71: not the throw-in's ball   // M53: not a ball dead in the net
    const b = ballBody.translation(), v = ballBody.linvel();
    const d = Math.hypot(b.x - mate.x, b.z - mate.z), hgt = b.y;
    const hands = !(d < P.mateCatch && hgt > 0 && hgt < 2.3) && reachCanSecure('mate');   // over the head: the hands go up for it (src/reach.js)
    if (hands || (d < P.mateCatch && hgt > 0 && hgt < 2.3)) {
      const how = hands ? ', ' + reachSecured('mate') : ''; reaches.mate = null;
      const sp = Math.hypot(v.x, v.y, v.z);
      const intent = mate.plan && mate.receiving ? mate.plan.intent : 'continue';
      if (twoOn()) {                               // 2v2: the catcher is a full player: they are on the ball now (src/players.js)
        mate.receiving = false; mate.callT = -1; mate.plan = null;
        if (ctl.gripRestore) { ballCol.setFriction(P.ballFriction); ctl.gripRestore = false; }
        teamCatch(CTX.off.name.toLowerCase() + ' caught it at ' + sp.toFixed(2) + ' m/s, ' + hgt.toFixed(2) + ' m high, intent ' + intent + ', ' + d.toFixed(2) + ' m from body' + how);
        return;
      }
      setState('mate', 'teammate caught it at ' + sp.toFixed(2) + ' m/s, ' + hgt.toFixed(2) + ' m high, intent ' + intent + ', moving ' + Math.hypot(mate.vx, mate.vz).toFixed(2) + ' m/s, ' + d.toFixed(2) + ' m from body' + how);
      ballBody.setGravityScale(0, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
      mate.receiving = false; mate.callT = -1; mate.holdIntent = intent; mate.plan = null;
      if (intent !== 'set') { mate.wx = mate.x + mate.vx * 3; mate.wz = mate.z + mate.vz * 3; mate.wx = Math.max(-11, Math.min(11, mate.wx)); mate.wz = Math.max(-5.5, Math.min(5.5, mate.wz)); mate.wait = 0; }
      if (ctl.gripRestore) { ballCol.setFriction(P.ballFriction); ctl.gripRestore = false; }
      if (netDrivesMate()) netSwap();             // online: the catcher takes the ball handler's body (net.js)
    }
  }
  if (mate.receiving && (ctl.state !== 'free' || simTime - mate.recvT > 3)) { mate.receiving = false; mate.plan = null; }
}
// Move the teammate's body by its velocity through its character controller. Like the defender: it does not step into
// where you already moved this step, and a push out of an overlap never becomes speed (what happened is kept only up
// to what was asked for).
function mateMove(dt) {
  let give = null;
  if (!mate.receiving && !inpDrives(CTX.off) && !(mate.jy > 0 && jumpAllOn())) { give = contactGiven('mate', mate, dt); if (give) { mate.vx = give.vx; mate.vz = give.vz; } }   // M92: out of a team-mate's way
  if (!mate.receiving) { contactWant('mate', give ? give.wx : mate.vx, give ? give.wz : mate.vz); const c = contactVel('mate', mate.vx, mate.vz); mate.vx = c.vx; mate.vz = c.vz; }   // src/contact.js
  const t = mateBody.translation();
  if (Math.abs(t.x - mate.x) > 1e-6 || Math.abs(t.z - mate.z) > 1e-6) { mateBody.setTranslation({ x: mate.x, y: FEET + mate.jy, z: mate.z }, true); }
  mateCC.computeColliderMovement(mateCol, { x: mate.vx * dt, y: 0, z: mate.vz * dt }, undefined, groups(G_PLAYER, G_WORLD | G_PLAYER));
  const m = { ...mateCC.computedMovement() };
  { const pn = playerBody.nextTranslation(), ox = mate.x + m.x - pn.x, oz = mate.z + m.z - pn.z, od = Math.hypot(ox, oz), minD = 2 * PR + 0.01;
    if (od < minD && od > 1e-6) { const into = (m.x * ox + m.z * oz) / od; if (into < 0) { m.x -= into * ox / od; m.z -= into * oz / od; } } }
  const want = Math.hypot(mate.vx, mate.vz), got = Math.hypot(m.x, m.z) / dt, k = got > want + 1e-6 ? want / got : 1;
  if (want > 0.5 && got * k < want * 0.5) { const tN = simTime * 1000; if (!mateMove.t || tN - mateMove.t > 1000) log('MATE', 'Blocked by a body or wall at ' + want.toFixed(2) + ' m/s'); mateMove.t = tN; }
  mate.vx = m.x / dt * k; mate.vz = m.z / dt * k;
  if (!mate.receiving) { const c = contactKeep('mate', mate.vx, mate.vz); mate.vx = mate.cvx = c.vx; mate.vz = mate.cvz = c.vz; mate.cvT = simTime; }   // src/contact.js
  mate.x = Math.min(Math.max(mate.x + mate.vx * dt, -WALL_X + 0.5), WALL_X - 0.5);
  mate.z = Math.min(Math.max(mate.z + mate.vz * dt, -WALL_Z + 0.5), WALL_Z - 0.5);
  mateBody.setNextKinematicTranslation({ x: mate.x, y: FEET + mate.jy, z: mate.z });
}
// LOOSE BALL vs the teammate's body: a capsule from the feet up, bounced with the same rule as the defender's body
// (bounce bumpBounce relative to the moving body, never driving a floor ball into the floor). A ball in the hands zone
// is caught first in stepMate, so this only meets balls it cannot catch: during its cooldown or above its reach.
function mateBallContact() {
  if (ctl.state !== 'free' || mouse.drag || !P.mateOn) return;
  if (mate.threwT !== undefined && simTime - mate.threwT < 0.15) return;   // the ball the teammate just threw leaves their hands, not their body
  const b = ballBody.translation(), r = P.ballRadius, y0 = PR + mate.jy, y1 = Math.max(y0, bodySize(CTX.off).h - PR + mate.jy);   // as tall as their build
  const c = { x: mate.x, y: Math.min(Math.max(b.y, y0), y1), z: mate.z };
  let nx = b.x - c.x, ny = b.y - c.y, nz = b.z - c.z; const d = Math.hypot(nx, ny, nz), minD = r + PR;
  if (d >= minD) return;
  if (reachCanSecure('mate')) return;                 // the hands are on it: caught next step, not bounced off the head
  rulesTouch('mate');
  if (d < 1e-6) { nx = Math.sin(mate.yaw); ny = 0; nz = Math.cos(mate.yaw); } else { nx /= d; ny /= d; nz /= d; }
  if (ny < 0 && b.y - r < 0.05) { const h = Math.hypot(nx, nz) || 1; nx /= h; nz /= h; ny = 0; }
  ballBody.setTranslation({ x: c.x + nx * minD, y: Math.max(r, c.y + ny * minD), z: c.z + nz * minD }, true);
  const v = ballBody.linvel(), rvn = (v.x - mate.vx) * nx + v.y * ny + (v.z - mate.vz) * nz;
  if (rvn >= 0) return;
  const k = -(1 + P.bumpBounce) * rvn;
  ballBody.setLinvel({ x: v.x + nx * k, y: v.y + ny * k, z: v.z + nz * k }, true);
  if (-rvn > 0.5) log('BUMP', 'Ball hit the teammate at ' + (-rvn).toFixed(2) + ' m/s');
}
// teammate's pass to you: a chest pass to your chest, leading you if you're moving.
// INTERCEPT: where you will be T seconds from now is your chest + your run over T (times mateLead) for Continue, or your stopping
// spot (Set), kept inside the walls you would run into. For each arrival time T the release velocity that puts the ball
// there at T is solved through the real flight (drag and spin, as in the game), and the pass takes the earliest T that
// a throw of at most passSpeed can make: a short pass is the same flat line as always, and a pass to a runner is thrown
// on the time it really needs. A long pass may be thrown harder, up to mateFlat times the least speed that could reach
// that far at all, so the line stays flat instead of looping (a baseball pass to someone sprinting away).
function mateFly(from, v, w, T) {                 // where the ball is T seconds after release (no floor), same air as ball.js
  const dt = 1 / 240, n = Math.max(1, Math.round(T / dt)), h = T / n, m = P.ballMass, g = P.gravity, mg = P.magnus / m;
  let x = from.x, y = from.y, z = from.z, vx = v.x, vy = v.y, vz = v.z;
  for (let i = 0; i < n; i++) {
    const sp = Math.hypot(vx, vy, vz), k = -P.airDrag * sp / m;
    const ax = k * vx + mg * (w.y * vz - w.z * vy), ay = -g + k * vy + mg * (w.z * vx - w.x * vz), az = k * vz + mg * (w.x * vy - w.y * vx);
    vx += ax * h; vy += ay * h; vz += az * h; x += vx * h; y += vy * h; z += vz * h;
  }
  return { x, y, z };
}
function mateThrow() {
  const g = P.gravity;
  const pp = playerBody.translation();
  const chest = { x: pp.x, y: pp.y - PLFEET + 1.2 * plScale(), z: pp.z };       // aim at your body's chest: catch works from any facing
  // your catch intent comes from the stick: held = Continue (lead you), released = Set (aim where you'll stop)
  const intent = Math.hypot(frameInput.x, frameInput.y) > 0.2 ? 'continue' : 'set';
  const sp = Math.hypot(pl.vx, pl.vz), stopD = sp * sp / (2 * Math.max(1, P.decel));
  const lim = (c, wall) => Math.max(-wall + PR, Math.min(wall - PR, c));
  // a sprint still building toward top speed keeps building (sprintAccel) while the ball is in the air
  const top = stance.mode === 'sprint' && sp > 0.5 ? Math.max(sp, P.sprintSpeed) : sp, ramp = Math.max(0.01, P.sprintAccel);
  const runD = T => { const tr = Math.min(T, (top - sp) / ramp); return sp * tr + 0.5 * ramp * tr * tr + top * (T - tr); };
  const ux = sp > 0.05 ? pl.vx / sp : 0, uz = sp > 0.05 ? pl.vz / sp : 0;
  const youAt = T => intent === 'continue' ? { x: lim(chest.x + ux * runD(T) * P.mateLead, WALL_X), z: lim(chest.z + uz * runD(T) * P.mateLead, WALL_Z) }
    : sp > 0.05 ? { x: lim(chest.x + pl.vx / sp * stopD, WALL_X), z: lim(chest.z + pl.vz / sp * stopD, WALL_Z) } : { x: chest.x, z: chest.z };
  // square up to where you're headed before letting go, so the ball leaves from the hands in front, not through the body
  { const q = youAt(0.8); mateFace(q.x, q.z); }
  const from = anchorWorld('hold', matePos(), mate.yaw);
  // the release velocity (and backspin) that has the ball at your chest T seconds from now
  const throwFor = T => {
    const q = youAt(T), aim = { x: q.x, y: chest.y, z: q.z };
    let v = { x: (aim.x - from.x) / T, y: (aim.y - from.y + 0.5 * g * T * T) / T, z: (aim.z - from.z) / T }, w = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < 4; i++) {
      const vh = Math.hypot(v.x, v.z) || 1; w = { x: -(v.z / vh) * P.passSpin, y: 0, z: (v.x / vh) * P.passSpin };
      const at = mateFly(from, v, w, T);
      v = { x: v.x + (aim.x - at.x) / T, y: v.y + (aim.y - at.y) / T, z: v.z + (aim.z - at.z) / T };
    }
    const D = Math.hypot(aim.x - from.x, aim.z - from.z);
    return { T, v, w, q, D, s: Math.hypot(v.x, v.y, v.z), cap: Math.max(P.passSpeed, P.mateFlat * Math.sqrt(g * D)) };
  };
  let f = null, prev = null;
  for (let T = 0.1; T <= 3.0001 && !f; T += 0.05) {
    const c = throwFor(T);
    if (c.s <= c.cap) {                            // the earliest arrival in reach: narrow it down between the last two tries
      if (prev) { let lo = prev.T, hi = T; f = c; for (let i = 0; i < 12; i++) { const m = throwFor((lo + hi) / 2); if (m.s <= m.cap) { hi = m.T; f = m; } else lo = m.T; } }
      else f = c;
    }
    prev = c;
  }
  if (!f) f = prev;                                // out of reach even thrown hard (cannot happen on this court): the longest try
  const v = f.v, s = f.s, a = Math.atan2(v.y, Math.hypot(v.x, v.z));
  ctl.incoming = { intent, t: simTime };
  ballBody.setTranslation(from, true);
  setState('free', 'teammate passed');
  ballBody.setLinvel(v, true);
  ballBody.setAngvel(f.w, true);
  mate.cooldown = 0.6; mate.threwT = simTime; ctl.cooldown = 0;
  ctl.lastRelease = { kind: 'chest', x: from.x, z: from.z, t: simTime };
  log('MATE', 'Passed to you (your intent: ' + intent + '): ' + s.toFixed(1) + ' m/s at ' + (a * 180 / Math.PI).toFixed(1) + '°, ' + f.D.toFixed(1) + ' m, arrives in ' + f.T.toFixed(2) + ' s, leading you by ' + Math.hypot(f.q.x - chest.x, f.q.z - chest.z).toFixed(2) + ' m' + (s > P.passSpeed + 0.05 ? ' (thrown harder than passSpeed to reach you)' : ''));
}
/* 2v2, A BOT OFF THE BALL: space the floor, stay open, cut when the help defender loses them.
   Twice a second it scores a handful of spots around the basket its team attacks and walks to the best one:
   - spacing: far enough from the ball handler that one defender can't guard both (full marks from OFFB.space away);
   - lane: a pass from the handler gets there without going past either defender's body;
   - open: the help defender is not standing on the spot;
   - value: behind the arc is worth a little more, and a cut to the rim is worth the most when the help defender is
     further from the rim than the cutter would be (they turned to watch the ball, or sagged the wrong way) and the
     handler is not in there already;
   - near: a shorter walk, and the spot it already picked, win ties (no dithering).
   Everything is a position on the floor: the help defender answers by standing in the lane or staying home. A cut is
   run at a jog and, when it arrives open, the cutter calls for the ball (the handler's bot weighs a call, src/bot.js). */
const OFFB = { every: 0.5, space: 5.5, lane: 1.7, open: 2.8, arc: 7.3, mid: 4.6, cut: 1.5, stay: 0.45, walk: 0.1 };
function offBotSpots(H) {
  const inX = H.x > 0 ? -1 : 1, out = [];   // the court side of the basket
  for (const deg of [-78, -45, -15, 15, 45, 78]) {
    const a = deg * Math.PI / 180;
    out.push({ x: H.x + inX * Math.cos(a) * OFFB.arc, z: H.z + Math.sin(a) * OFFB.arc, kind: 'arc' });
    if (Math.abs(deg) !== 78 && Math.abs(deg) !== 15) out.push({ x: H.x + inX * Math.cos(a) * OFFB.mid, z: H.z + Math.sin(a) * OFFB.mid, kind: 'mid' });
  }
  for (const sz of [-1, 1]) out.push({ x: H.x + inX * 0.9, z: H.z + sz * OFFB.cut, kind: 'cut' });
  for (const q of out) { q.x = Math.max(-COURT_X + 0.6, Math.min(COURT_X - 0.6, q.x)); q.z = Math.max(-COURT_Z + 0.6, Math.min(COURT_Z - 0.6, q.z)); }
  return out;
}
const offSegDist = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
function offBotPick() {
  const pp = playerBody.translation(), H = rules.on ? attacks(roles.pl) : goalFor(pp.x), d = defBody.translation(), hp = CTX.help ? CTX.help.h : null;
  const hRim = Math.hypot(pp.x - H.x, pp.z - H.z), helpRim = hp ? Math.hypot(hp.x - H.x, hp.z - H.z) : 99;
  const iq = CTX.off && CTX.off.bot ? CTX.off.bot.iq : null;   // off-ball movement (IQ): a bot with a build-in IQ (the red side follows the difficulty)
  let best = null;
  for (const q of offBotSpots(H)) {
    const fromH = Math.hypot(q.x - pp.x, q.z - pp.z); if (fromH < 2.5 || fromH > P.passRange - 0.6) continue;   // a pass has to reach
    const lane = Math.min(def.on ? offSegDist(d.x, d.z, pp.x, pp.z, q.x, q.z) : 9, hp ? offSegDist(hp.x, hp.z, pp.x, pp.z, q.x, q.z) : 9);
    const open = hp ? Math.hypot(hp.x - q.x, hp.z - q.z) : 9, qRim = Math.hypot(q.x - H.x, q.z - H.z);
    let val = q.kind === 'arc' ? 0.25 : q.kind === 'mid' ? 0.1 : 0;
    if (q.kind === 'cut') { if (hRim < 3.5 || helpRim < qRim + 1.2) continue; val = 0.9; }   // the lane is taken, or the help is home
    const same = mate.spot && Math.hypot(mate.spot.x - q.x, mate.spot.z - q.z) < 0.3;
    const sc = Math.min(1, fromH / OFFB.space) + 1.0 * Math.min(1, lane / OFFB.lane) + 0.8 * Math.min(1, open / OFFB.open) + val
      - OFFB.walk * Math.hypot(q.x - mate.x, q.z - mate.z) + (same ? OFFB.stay : 0) - (lane < 0.9 ? 1 : 0) + (iq ? iq.spotNoise() : 0);   // behind a defender is no spot at all
    if (!best || sc > best.sc) best = { ...q, sc };
  }
  return best;
}
// M101 (P.throwerIn): A BOT WITHOUT THE BALL WHO IS OUT OF BOUNDS IN LIVE PLAY GOES IN, at once and at a run, whatever else he has in mind: a man with a foot
// outside is no receiver (the 0.3 m the pass choices ask, src/bot.js and fivePassRead). Above all the man who just threw the ball in. The nearest point 0.8 m
// inside the line, round a body in the way; null when he is in (or it is not live play, or the ball is his to fetch: src/bot.js rebound asks that).
function comeIn(p) {
  if (!(P.throwerIn > 0) || !rules.on || rules.phase !== 'live' || !twoOn() || rules.mode !== 'full') return null;
  const t = fivePos(p); if (!isOut(t.x, t.z, 0.3)) return null;
  const X = COURT_X - 0.8, Z = COURT_Z - 0.8, g = { x: Math.max(-X, Math.min(X, t.x)), z: Math.max(-Z, Math.min(Z, t.z)) };
  if (isOut(t.x, t.z, 0) && p.inT !== rules.inbound) { p.inT = rules.inbound; log('MATE', p.name + ' is out of bounds: runs back in'); }
  return botRoundBodies(t, g.x, g.z);
}
// M101: 2v2, NO SPOT ROUND THE BASKET IS IN A PASS'S REACH (the handler is far up the floor): the floor near him and near the ball, with the spots' own factors (a clear
// line, room, the walk, keeping his mind made up). What a place he can be passed to at is worth grows with the handler's trouble (pressed, a dead dribble); while the handler is free it is the way up the court that counts.
function offBotPickNear() {
  const b = playerBody.translation(), H = attacks(roles.pl), iq = CTX.off.bot ? CTX.off.bot.iq : null, foes = icFoes(roles.pl), dd = defBody.translation(), gap = def.on ? Math.hypot(dd.x - b.x, dd.z - b.z) : 9;
  const trouble = deadBall() ? 2 : gap < 1.5 ? 1 : 0, range = P.passRange - 0.6, rim = (x, z) => Math.hypot(x - H.x, z - H.z), hr = rim(b.x, b.z);
  const out = [{ x: mate.x, z: mate.z }]; if (mate.spot && mate.spot.kind === 'near') out.push({ x: mate.spot.x, z: mate.spot.z, same: true });
  for (let i = 0; i < 12; i++) { const c = Math.cos(i * Math.PI / 6), s = Math.sin(i * Math.PI / 6); for (const r of [2, 5]) out.push({ x: mate.x + c * r, z: mate.z + s * r }); for (const r of [3.5, 5.5]) out.push({ x: b.x + c * r, z: b.z + s * r }); }
  let best = null;
  for (const q of out) {
    if (isOut(q.x, q.z, 0.6)) continue;
    const d = Math.hypot(q.x - b.x, q.z - b.z); if (d < 2.5) continue;
    let lane = 9, open = 9; for (const f of foes) { lane = Math.min(lane, offSegDist(f.x, f.z, b.x, b.z, q.x, q.z)); open = Math.min(open, Math.hypot(f.x + f.vx * 0.2 - q.x, f.z + f.vz * 0.2 - q.z)); }
    const sc = (Math.min(1, lane / OFFB.lane) + 0.8 * Math.min(1, open / OFFB.open) - (lane < 0.9 ? 1 : 0)) * (d < range ? 1 : 0.3) + (d < range ? 1 + trouble : 0) + (trouble ? 0 : 0.8 * Math.max(-1, Math.min(1, (hr - rim(q.x, q.z)) / 5)))
      - OFFB.walk * Math.hypot(q.x - mate.x, q.z - mate.z) + (q.same ? OFFB.stay : 0) + (iq ? iq.spotNoise() : 0);
    if (!best || sc > best.sc) best = { x: q.x, z: q.z, kind: 'near', sc, run: trouble > 0 };
  }
  return best;
}
// M89 (P.inboundRead): HIS TEAM HAS A THROW-IN TO TAKE. The spots above stand round the basket he attacks, so after a make (the thrower 25 m away)
// none is in a pass's reach and he stood still. While the throw-in waits he weighs, with the same factors (a clear line, room, the walk, keeping
// his mind made up), the floor round him instead: anywhere a few steps away, or where he is.
const inboundWaits = () => P.inboundRead > 0 && rules.on && !!rules.inbound && rules.inbound.stage !== 'pass' && twoOn() && CTX.off.team === rules.inbound.team;
function offBotPickInbound() {
  const ib = rules.inbound, pp = playerBody.translation(), from = ib.stage === 'hold' && isOut(pp.x, pp.z, 0) ? pp : ib.spot, iq = CTX.off.bot ? CTX.off.bot.iq : null, foes = icFoes(ib.team);
  const out = [{ x: mate.x, z: mate.z }]; if (mate.spot && mate.spot.kind === 'throw-in') out.push({ x: mate.spot.x, z: mate.spot.z, same: true });
  for (let i = 0; i < 12; i++) for (const r of [1.5, 3, 5]) out.push({ x: mate.x + Math.cos(i * Math.PI / 6) * r, z: mate.z + Math.sin(i * Math.PI / 6) * r });
  let best = null;
  for (const q of out) {
    if (isOut(q.x, q.z, 0.9)) continue;
    const d = Math.hypot(q.x - from.x, q.z - from.z); if (d < 2.2) continue;
    let lane = 9, open = 9; for (const f of foes) { lane = Math.min(lane, offSegDist(f.x, f.z, from.x, from.z, q.x, q.z)); open = Math.min(open, Math.hypot(f.x + f.vx * 0.2 - q.x, f.z + f.vz * 0.2 - q.z)); }
    const sc = 1.0 * Math.min(1, lane / OFFB.lane) + 0.8 * Math.min(1, open / OFFB.open) - 0.12 * Math.max(0, d - 6) - OFFB.walk * Math.hypot(q.x - mate.x, q.z - mate.z) + (q.same ? OFFB.stay * 0.5 : 0) - (lane < 0.9 ? 1 : 0) + (iq ? iq.spotNoise() : 0);
    if (!best || sc > best.sc) best = { x: q.x, z: q.z, kind: 'throw-in', sc };
  }
  return best;
}
function offBotStep(dt) {
  mate.callT = -1;
  if (!(mate.pickT > simTime - OFFB.every) || !mate.spot) {
    mate.pickT = simTime;
    const q = inboundWaits() ? offBotPickInbound() : offBotPick() || (P.throwerIn > 0 && rules.on && rules.mode === 'full' && !fiveFreeOn() && (ctl.state === 'held' || ctl.state === 'dribble') ? offBotPickNear() : null);
    if (q && (!mate.spot || Math.hypot(q.x - mate.spot.x, q.z - mate.spot.z) > 0.3)) {
      if (q.kind === 'cut') log('MATE', CTX.off.name + ' cuts to the rim: the help defender lost them');
      mate.spot = { x: q.x, z: q.z, kind: q.kind, run: q.run };
    }
  }
  const q = mate.spot, k = 1 - Math.exp(-8 * dt);
  let tx = 0, tz = 0;
  if (q) {
    const dx = q.x - mate.x, dz = q.z - mate.z, d = Math.hypot(dx, dz), jog = ownSpeedOn() ? ownJog(CTX.off) : P.jogSpeed;
    // M79 (fatigueOn): faster than the jog is a sprint, a choice (src/fatigue.js fatBotSprint): a cut is worth one; a long relocation
    // sprints only in transition or for a loose ball, otherwise it jogs. With fatigue off the choice is always on: as before.
    const spr = fatBotSprint(CTX.off, q.kind === 'cut' || q.run);
    if (spr !== !!mate.sprint && fatigueOn()) log('MATE', CTX.off.name + (spr ? ': sprints' : ': no sprint, runs at their jog'));
    mate.sprint = spr;
    const top = spr && (q.kind === 'cut' || d > 3.5) ? jog * 1.25 : jog;   // a cut and a long relocation are run; M43: their own build's jog
    if (d > 0.25) { const sp = Math.min(top, d * 3); tx = dx / d * sp; tz = dz / d * sp; }
    else if (q.kind === 'cut' && !(mate.calledT > simTime - 1.5)) { mate.calledT = simTime; log('CALL', CTX.off.name + ' is open at the rim and calls for the ball'); }
  }
  mate.vx += (tx - mate.vx) * k; mate.vz += (tz - mate.vz) * k;
  if (Math.hypot(mate.vx, mate.vz) > 0.6) mate.yaw = Math.atan2(mate.vx, mate.vz);
  else { const pp = playerBody.translation(); mateFace(pp.x, pp.z); }   // standing: face the ball, hands ready
}
// 2v2: the input of a person playing the off-ball player (src/players.js controlFrame), or null for the AI.
const offPadIn = () => twoOn() && (CTX.off.ctrl === 'pad' || CTX.off.ctrl === 'remote') ? CTX.offIn : null;
// The left stick moves them (R2 sprints), Square calls for the ball: the ball handler's bot hears it (src/bot.js).
function offPadStep(dt, inp) {
  const s = helpStick(inp), own = ownSpeedOn(), top = inp.sprint ? (own ? ownTop(CTX.off) : P.sprintSpeed) : (own ? ownJog(CTX.off) : P.jogSpeed);   // M43: their own build's speeds
  const tx = s.m > 0.05 ? s.x / s.m * top * s.m : 0, tz = s.m > 0.05 ? s.z / s.m * top * s.m : 0, k = (1 - Math.exp(-10 * dt)) * (mate.jy > 0 ? P.airControl : 1);   // in the air the stick steers a little (airControl), like your own jump
  mate.vx += (tx - mate.vx) * k; mate.vz += (tz - mate.vz) * k;
  if (Math.hypot(mate.vx, mate.vz) > 0.2) mate.yaw = Math.atan2(mate.vx, mate.vz);
  if (inp.pass) { inp.pass = false; if (!(mate.calledT > simTime - 1)) { mate.calledT = simTime; toast('Ball!'); log('CALL', CTX.off.name + ' called for the ball'); } }
}
function callForBall() {
  if (mate.callT >= 0) return;
  mate.callT = P.mateReaction; mate.oopCall = false;
  log('CALL', 'Called for the ball (teammate passes in ' + P.mateReaction + ' s)');
  toast('Ball!');
}
// M175 (P.passAlwaysMate; CJ 22 Dec: "it should always target your ally"): a person has the ball (the pad here, or the online friend): his pass goes to the team-mate whatever the stick or his facing
// says, however near or far he is. A bot's pass is read as it always was.
const yourPass = () => P.passAlwaysMate > 0 && !!CTX.att && inpDrives(CTX.att);
// does a pass in direction dir go to the teammate?
function passTarget(dir) {
  if (!P.mateOn) return null;
  if (yourPass()) return 'mate';
  const p = playerBody.translation(), dx = mate.x - p.x, dz = mate.z - p.z, d = Math.hypot(dx, dz);
  if (d < 1.5) return null;
  const ang = Math.acos(Math.max(-1, Math.min(1, (dx * dir.x + dz * dir.z) / d))) * 180 / Math.PI;
  return ang <= P.passAssist ? 'mate' : null;
}

// ON AND OFF THE FLOOR: off (1v1) the teammate stands on the sideline, takes no passes and has no body on the court.
function mateSetOn(on, quiet) {
  P.mateOn = !!on;
  mateCol.setEnabled(P.mateOn);
  mateGroup.visible = mateRing.visible = mateHand.visible = P.mateOn;
  if (!P.mateOn) {
    if (ctl.state === 'mate') { ctl.state = 'held'; setState('free', 'teammate left the floor'); }
    Object.assign(mate, { x: 0, z: -WALL_Z + 0.6, px: 0, pz: -WALL_Z + 0.6, vx: 0, vz: 0, receiving: false, plan: null, callT: -1 });
    mateBody.setTranslation({ x: mate.x, y: FEET, z: mate.z }, true);
  }
  if (!quiet) log('MATE', 'Teammate ' + (P.mateOn ? 'on the floor' : 'off the floor (1v1)'));
}
if (!P.mateOn) mateSetOn(false, true);
