// passing.js: Chest, bounce and lob passes: aim solving, bounce prediction in a scratch physics world, and passTo, which also releases shots.
'use strict';

/* ---------- PASSING ----------
   passTo(kind, target): target is a world point to deliver the ball to (a teammate's hands later).
   With no target yet, the aim point is passRange metres ahead at chest height, so the same code
   produces a flat, fast line now and will aim at real targets later without changes. */
const PASS_KINDS = { chest: 'Chest pass', bounce: 'Bounce pass', lob: 'Lob', shot: 'Shot' };
// lowest launch angle that reaches (D across, dy up) at speed s; null if out of range
function launchAngle(D, dy, s, g) {
  const disc = s ** 4 - g * (g * D * D + 2 * dy * s * s);
  if (disc < 0) return null;
  return Math.atan2(s * s - Math.sqrt(disc), g * D);
}
function stickToWorld(sx, sy) {               // camera-relative stick -> unit direction on the floor, or null
  if (Math.hypot(sx, sy) < 0.2) return null;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const x = rx * sx + fx * sy, z = rz * sx + fz * sy, l = Math.hypot(x, z);
  return { x: x / l, z: z / l };
}
function passDirection() {
  // pass where the stick/keys point if held, otherwise where the body faces
  return stickToWorld(frameInput.x, frameInput.y) || { x: Math.sin(pl.yaw), z: Math.cos(pl.yaw) };
}
function requestPass(kind, target) {
  if (typeof rulesEndLineIn === 'function' && rulesEndLineIn()) { if (rules.inbound.saidNoPass !== simTime) log('RULES', 'No pass yet: step behind the end line first'); rules.inbound.saidNoPass = simTime; return; }   // M81
  let dir = passDirection();
  if (!target && passTarget(dir) === 'mate') {     // square up to the teammate and let them know
    const p = playerBody.translation(), l = Math.hypot(mate.x - p.x, mate.z - p.z);
    dir = { x: (mate.x - p.x) / l, z: (mate.z - p.z) / l }; target = 'mate';
  }
  const wait = passWait(), yaw0 = pl.yaw, to = Math.atan2(dir.x, dir.z);
  turnFace(pl, to);                             // square the body to the pass (P3, turnRateOn: at his own rate, src/movereal.js)
  ctl.pending = { kind, target: target || null, dir, t: 0 };
  // P3: the ball is drawn in while he turns, and goes once the throw is within passTurnArms of his facing: no sooner than the wind-up
  if (turnOn()) ctl.pending.turnWait = passTurnFor(to - yaw0);   // until the throw is within passTurnArms of his facing
  if (wait > P.passWindup) { Object.assign(ctl.pending, { wait, yaw0 }); pl.yaw = yaw0; }   // M145: a bot's pass straight off a catch: the ball needs its time in his hands, and he turns to the throw in it (passTurn)
  ballBody.setGravityScale(0, true);
}

const PASS_DRAW = 0.16;   // m the ball comes in from the hold (0.42 m out): against the chest, for a 1.9 m player
// M145: that longer wind-up: he turns from where he faced at the catch to the throw, the ball drawn in to his chest (PASS_DRAW m) and out again as the arms go (the last passWindup s). Returns
// where the ball belongs now.
function passTurn(pd, p) {
  if (pd.target === 'mate') { const l = Math.hypot(mate.x - p.x, mate.z - p.z) || 1; pd.dir = { x: (mate.x - p.x) / l, z: (mate.z - p.z) / l }; }
  const u = Math.min(1, pd.t / Math.max(1e-6, pd.wait - P.passWindup)), a = Math.atan2(pd.dir.x, pd.dir.z) - pd.yaw0;
  if (turnOn()) pl.turnAim = Math.atan2(pd.dir.x, pd.dir.z);   // P3: he turns at his own rate (src/movereal.js; the cap ran in his step)
  else pl.yaw = pd.yaw0 + Math.atan2(Math.sin(a), Math.cos(a)) * u * u * (3 - 2 * u);
  const h = plAnchor('hold', p, pl.yaw), k = PASS_DRAW * plScale() * (u < 1 ? Math.sin(Math.PI / 2 * u) : Math.max(0, 1 - (pd.t - pd.wait + P.passWindup) / P.passWindup));
  return { x: h.x - Math.sin(pl.yaw) * k, y: h.y, z: h.z - Math.cos(pl.yaw) * k };
}

/* Prediction: fly a copy of the ball in a scratch physics world (same engine, same floor, same
   ball settings, same air drag and spin), so passes that bounce can be solved exactly, including
   the speed the floor's friction takes off at the bounce. */
function predictFlight(from, v, w, ux, uz, D, grip = 1) {
  const pw = new RAPIER.World({ x: 0, y: -P.gravity, z: 0 }); pw.timestep = 1 / P.hz;
  const fb = pw.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  pw.createCollider(RAPIER.ColliderDesc.cuboid(200, 0.5, 200).setTranslation(0, -0.5, 0).setFriction(1).setRestitution(1), fb);
  const r = P.ballRadius, m = P.ballMass, I = (2 / 3) * m * r * r;
  const bb = pw.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(from.x, from.y, from.z).setCcdEnabled(true).setAngularDamping(P.spinDamping));
  pw.createCollider(RAPIER.ColliderDesc.ball(r).setMassProperties(m, { x: 0, y: 0, z: 0 }, { x: I, y: I, z: I }, { x: 0, y: 0, z: 0, w: 1 })
    .setRestitution(P.restitution).setRestitutionCombineRule(RAPIER.CoefficientCombineRule.Multiply)
    .setFriction(P.ballFriction * grip).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min), bb);
  bb.setLinvel(v, true); bb.setAngvel(w, true);
  const dt = 1 / P.hz; let out = { y: -1, before: 0, after: 0 }, prevVy = v.y, prevH = Math.hypot(v.x, v.z);
  for (let i = 0; i < P.hz * 3; i++) {
    const lv = bb.linvel(), av = bb.angvel(), sp = Math.hypot(lv.x, lv.y, lv.z), k = -P.airDrag * sp;
    if (bb.translation().y - r > 0.012) bb.applyImpulse({ x: (k * lv.x + P.magnus * (av.y * lv.z - av.z * lv.y)) * dt, y: (k * lv.y + P.magnus * (av.z * lv.x - av.x * lv.z)) * dt, z: (k * lv.z + P.magnus * (av.x * lv.y - av.y * lv.x)) * dt }, true);
    pw.step();
    const t = bb.translation(), nv = bb.linvel();
    if (!out.after && prevVy < -0.3 && nv.y > 0) { out.before = prevH; out.after = Math.hypot(nv.x, nv.z); }
    prevVy = nv.y; prevH = Math.hypot(nv.x, nv.z);
    if ((t.x - from.x) * ux + (t.z - from.z) * uz >= D) { out.y = t.y; out.t = (i + 1) * dt; break; }
  }
  pw.free();
  return out;
}
// Bounce pass: pick the release speed (and the angle that hits the bounce spot) so that, after the
// real bounce, the ball reaches the receiver at waist height.
function solveBounce(from, dir, target, inh, spin) {
  const g = P.gravity, r = P.ballRadius;
  const aim = target || { x: from.x + dir.x * P.passRange, y: (playerBody.translation().y - PLFEET) + P.bounceArrive, z: from.z + dir.z * P.passRange };
  const tx = aim.x - from.x, tz = aim.z - from.z, D = Math.hypot(tx, tz) || 1, ux = tx / D, uz = tz / D;
  const Db = D * P.bounceAt;
  const fire = s => {
    let a = launchAngle(Db, r - from.y, s, g); if (a === null) a = -0.2;
    const vx = ux * s * Math.cos(a) + inh.x, vz = uz * s * Math.cos(a) + inh.z, vh = Math.hypot(vx, vz) || 1;
    const v = { x: vx, y: s * Math.sin(a), z: vz }, w = { x: -(vz / vh) * spin, y: 0, z: (vx / vh) * spin };
    const f = predictFlight(from, v, w, ux, uz, D, P.bounceGrip);
    return { v, a, err: f.y - aim.y, f, s };
  };
  // arrival height isn't monotonic in speed, so scan sensible speeds, then refine around the best
  let best = null;
  // prefer the gentlest speed that gets there (within 5 cm), like a real passer would
  for (let sp = 6; sp <= 16; sp += 1) { const f = fire(sp); if (!best || Math.abs(f.err) < Math.abs(best.err)) best = f; if (Math.abs(f.err) < 0.05) { best = f; break; } }
  for (let d = 0.5; d >= 0.125; d /= 2) for (const sp of [best.s - d, best.s + d]) { const f = fire(sp); if (Math.abs(f.err) < Math.abs(best.err)) best = f; }
  const r1 = best, s1 = best.s;
  if (Math.abs(r1.err) > 0.15) log('WARN', 'Bounce pass can only reach ' + r1.f.y.toFixed(2) + ' m at the receiver with these settings (wanted ' + aim.y.toFixed(2) + ')');
  return { v: r1.v, speed: s1, angle: r1.a, arrive: r1.f.y, D, before: r1.f.before, after: r1.f.after, t: r1.f.t || 1 };
}
// hands (M130): { from, speed }: a pass out of a shot, from where the ball is and as fast as arms alone throw
function passTo(kind, target, dir, hands = null, gone = P.passWindup) {   // gone (M146): s since the passer began it
  const pass = hands ? hands.speed : P.passSpeed;
  const g = P.gravity, p = playerBody.translation();
  if (target === 'mate') {                         // receiver commits to a catch intent; the pass leads that plan
    const from0 = hands ? hands.from : plAnchor('hold', p, pl.yaw), chestY = 1.2, meet = meetOn(CTX.off) ? meetPlan(CTX.off, kind, from0, 0, gone, pass) : null;   // M146
    const intent = meet ? meet.intent : mateChooseIntent();
    if (meet) meetCommit(meet); else mateCommit(intent);
    mate.receiving = true; mate.recvT = simTime;
    let t = 0.5, q = matePlanAt(t);
    for (let i = 0; i < 4; i++) {
      q = matePlanAt(t);
      const D = Math.hypot(q.x - from0.x, q.z - from0.z);
      if (kind === 'bounce') {
        const l = D || 1, sol = solveBounce(from0, { x: (q.x - from0.x) / l, z: (q.z - from0.z) / l }, { x: q.x, y: P.bounceArrive, z: q.z }, { x: 0, y: 0, z: 0 }, P.bounceSpin);
        t = sol.t;
      } else {
        let a = launchAngle(D, chestY - from0.y, pass, g); if (a === null) a = Math.PI / 4;
        t = D / (pass * Math.cos(a)) * 1.04;      // small allowance for air drag
      }
    }
    target = { x: q.x, y: kind === 'bounce' ? P.bounceArrive : chestY, z: q.z };
    const l = Math.hypot(q.x - p.x, q.z - p.z) || 1; dir = { x: (q.x - p.x) / l, z: (q.z - p.z) / l };
    log('PASS', 'Passing to teammate: intent ' + intent + (meet ? ' (' + { run: 'runs on', meet: 'goes to meet it', set: 'sets his feet' }[meet.k] + ')' : '') + ', they move ' + Math.hypot(q.x - mate.x, q.z - mate.z).toFixed(2) + ' m during the ' + t.toFixed(2) + ' s flight, meeting point ' + l.toFixed(1) + ' m away');
  }
  const from = hands ? hands.from : plAnchor(kind === 'shot' ? 'shoot' : 'hold', p, pl.yaw);
  ballBody.setTranslation(from, true);
  const inh = { x: pl.vx * P.passInherit, y: Math.max(0, pl.vy) * P.passInherit, z: pl.vz * P.passInherit };
  let v, aim, angle, speed, spin;
  if (kind === 'shot') {
    const si = { x: pl.vx * P.shotInherit, y: 0, z: pl.vz * P.shotInherit };
    defContest(from);                              // the defender's contest at release, read before the aim is drawn
    aim = target || (P.shotPhys ? physShotAim(from) : P.shotStats ? modelShotAim(from) : basketAim(from));   // P5 shotPhys: no roll (src/shotphys.js)
    const sv = shotVelocity(from, aim, si, aim.phys ? aim.phys.arc : 0);
    v = aim.phys ? shotPhysRelease(sv.v, aim.phys) : sv.v; speed = sv.speed; angle = sv.angle; spin = P.shotSpin;
  } else if (kind === 'lob') {
    speed = Math.hypot(P.lobSpeed, P.lobLift); angle = Math.atan2(P.lobLift, P.lobSpeed); spin = P.lobBackspin;
    v = { x: dir.x * P.lobSpeed + inh.x, y: P.lobLift + inh.y, z: dir.z * P.lobSpeed + inh.z };
  } else {
    const feet = p.y - PLFEET;
    if (target) aim = { x: target.x, y: target.y, z: target.z };
    else if (kind === 'chest') aim = { x: from.x + dir.x * P.passRange, y: feet + 1.2 + P.passArc, z: from.z + dir.z * P.passRange };
    else aim = { x: from.x + dir.x * P.passRange * P.bounceAt, y: feet + P.ballRadius, z: from.z + dir.z * P.passRange * P.bounceAt };
    speed = kind === 'chest' ? pass : P.bounceSpeed;
    spin = kind === 'chest' ? P.passSpin : P.bounceSpin;
    // aim off for inherited momentum so a real target would still be hit (one refinement pass)
    let ax = aim.x, az = aim.z;
    for (let i = 0; i < 2; i++) {
      const D = Math.hypot(ax - from.x, az - from.z);
      angle = launchAngle(D, aim.y - from.y, speed, g);
      if (angle === null) angle = Math.PI / 4;   // out of range: throw at max-distance angle
      const tFlight = D / Math.max(0.1, speed * Math.cos(angle));
      ax = aim.x - inh.x * tFlight; az = aim.z - inh.z * tFlight;
    }
    const hx = ax - from.x, hz = az - from.z, hl = Math.hypot(hx, hz) || 1;
    v = { x: hx / hl * speed * Math.cos(angle) + inh.x, y: speed * Math.sin(angle), z: hz / hl * speed * Math.cos(angle) + inh.z };
  }
  let note = '';
  if (kind === 'bounce') {
    const sol = solveBounce(from, dir, target, inh, spin);
    ballCol.setFriction(P.ballFriction * P.bounceGrip); ctl.gripRestore = true;
    if (sol) { v = sol.v; speed = sol.speed; angle = sol.angle; note = ', arrives ' + sol.arrive.toFixed(2) + ' m high at ' + sol.D.toFixed(1) + ' m, ' + sol.before.toFixed(1) + ' -> ' + sol.after.toFixed(1) + ' m/s through the bounce'; }
  }
  ballBody.setGravityScale(1, true);
  ballBody.setLinvel(v, true);
  const vh = Math.hypot(v.x, v.z) || 1;            // backspin axis: the thrower's right-hand side of travel
  ballBody.setAngvel({ x: -(v.z / vh) * spin, y: 0, z: (v.x / vh) * spin }, true);
  setState('free', PASS_KINDS[kind].toLowerCase());
  ctl.cooldown = P.pickupCooldown;
  if (kind === 'shot' && !pl.grounded) shotLandArm('jumper');   // released in the air: a jump shot (resolve types settle by height)
  if (kind === 'shot' && !pl.grounded && pl.takeoffPos) { const off = Math.hypot(p.x - pl.takeoffPos.x, p.z - pl.takeoffPos.z); log('SHOT', 'Released ' + off.toFixed(2) + ' m from take-off spot, ' + (p.y - PLFEET).toFixed(2) + ' m off the floor, drift ' + Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s'); }
  if (kind === 'shot') { startShotTrack(from, aim, 'shot'); defShotReleased(from, v); }
  ctl.lastRelease = { kind, x: from.x, z: from.z, t: simTime, v: { x: v.x, y: v.y, z: v.z }, aimD: aim ? Math.hypot(aim.x - from.x, aim.z - from.z) : 0, aimY: aim ? aim.y : 0, apex: false, crossed: false };
  Object.assign(ballState, { peak: null, bounces: 0, rising: false });
  log(kind === 'shot' ? 'SHOT' : 'PASS', PASS_KINDS[kind] + ' from ' + from.y.toFixed(2) + ' m high: ' + Math.hypot(v.x, v.y, v.z).toFixed(2) + ' m/s at ' + (angle * 180 / Math.PI).toFixed(1) + '°, ' + Math.abs(spin) + ' rad/s ' + (spin >= 0 ? 'backspin' : 'topspin') + ', player ' + Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s (inherited ' + Math.hypot(inh.x, inh.z).toFixed(2) + '), ' + (target ? 'to target' : 'aim ' + (aim ? Math.hypot(aim.x - from.x, aim.z - from.z).toFixed(1) + ' m ahead' : 'free')) + note);
}
