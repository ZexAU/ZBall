// dribble.js: Guided dribble: the push that returns the ball to where the hand will be, and near-miss logging (solo dribbling never loses the ball).
'use strict';

// The push: real ballistic maths so the bounce returns to where the hand will be, at hand height.
function dribblePush() {
  const g = P.gravity, r = P.ballRadius, e = Math.max(0.2, P.restitution);
  movePushed();                                              // a dribble move: the ball now goes to the catching hand
  const b = ballBody.translation(), p = playerBody.translation();
  const hand = plAnchor(playerDribbleAnchor(), p, pl.yaw);
  const h = Math.max(0.01, b.y - r);                         // fall distance to floor contact
  const rise = Math.max(0.05, hand.y - r);                   // rise needed after the bounce
  const vu = Math.sqrt(2 * g * rise) * P.dribbleReturn;      // speed needed leaving the floor
  const vimp = vu / e;                                       // speed needed arriving at the floor
  const vd = Math.sqrt(Math.max(0, vimp * vimp - 2 * g * h)); // downward push
  const tDown = (Math.sqrt(vd * vd + 2 * g * h) - vd) / g;
  const disc = Math.max(0, vu * vu - 2 * g * rise);
  const tUp = (vu - Math.sqrt(disc)) / g;
  const T = Math.max(0.1, tDown + tUp);
  // aim at where the hand will be when the ball comes back up
  const fx = hand.x + pl.vx * T, fz = hand.z + pl.vz * T;
  const vx = pl.vx + ((fx - b.x) / T - pl.vx) * P.dribbleSteer;
  const vz = pl.vz + ((fz - b.z) / T - pl.vz) * P.dribbleSteer;
  ballBody.setLinvel({ x: vx, y: -vd, z: vz }, true);
  // rolling-matched spin so the floor's friction doesn't steal the ball's travel at the bounce
  ballBody.setAngvel({ x: vz / r, y: 0, z: -vx / r }, true);
  if (ctl.lastPush) ctl.periods.push(simTime - ctl.lastPush);
  ctl.lastPush = simTime; ctl.pushes++; ctl.phase = 'flight'; ctl.bounced = false; ctl.t = 0;
  if (ctl.periods.length) ctl.rhythm = 1 / (ctl.periods.reduce((a, c) => a + c, 0) / ctl.periods.length);
  if (ctl.pushes % 10 === 0) {
    log('DRIBBLE', ctl.pushes + ' dribbles, ' + ctl.rhythm.toFixed(2) + ' bounces/s, worst hand miss ' + ctl.maxMiss.toFixed(2) + ' m, near-misses so far ' + (ctl.nearMisses || 0) + ', push ' + vd.toFixed(2) + ' m/s');
    ctl.periods = []; ctl.maxMiss = 0;
  }
}
// Solo dribbling never loses the ball (design rule): a drift that would have been a loss is
// logged as a near-miss and the hand recovers it. Only knockLoose() takes the ball away.
function nearMiss(why) {
  ctl.nearMisses = (ctl.nearMisses || 0) + 1;
  log('NEAR', 'Dribble near-miss #' + ctl.nearMisses + ': ' + why + ' (recovered)');
}

/* M153 (P.dribbleTouch): A DRIBBLE ENDS ONLY WHEN SOMEBODY TOUCHES THE BALL, OR HE CHOOSES TO PICK IT UP. A man near the bounce ends nothing. In return the ball is
   real to every defender, whoever he guards (a team-mate it still passes, as before: see M153's Results): where it meets a body (the game's own: PR round, as tall as he is) it bounces off it as a loose ball does (bumpBounce), and from
   that moment nothing steers it. What happens next is one question, asked every step: can a hand of the dribbler's be at the ball before it has bounced
   twice, with him going as he goes now and turning or braking toward it as legs can (realDecel), at a hand's speed (dunkHandSpeed), inside his arm's length (reachEnvelope's rule) and not through a man? Yes: he takes it there and
   dribbles on. No: it is loose (knockLoose), touched last by the man it came off. A ball still in his hand is held off a body, not knocked out by it.
   ctl.hit: { by (the man's name), n (touches), fl (floor contacts since the first), side (the hand that goes, +1 right), l and r (where his hands are, in the body's frame: handLocal), own (the ball has been clear of his own body),
   t0, at (the first touch, the last one), tt, gx, gz (s till a hand has it, and where he has to be by then) } */
const dribbleMen = () => players.filter(p => p.team !== CTX.att.team && playerOn(p) && !(p === CTX.dfn && (!def.on || def.ghost)));
// Every step after the world has moved (src/loop.js): the dribbled ball against the bodies.
function dribbleMeets() {
  if (!(P.dribbleTouch > 0) || ctl.state !== 'dribble' || ctl.pending || mouse.drag) return;
  const r = P.ballRadius, minD = PR + r, H0 = ctl.hit;
  const men = dribbleMen();
  for (const p of H0 ? [...men, CTX.att] : men) {
    const b = ballBody.translation(), t = fivePos(p), dx = b.x - t.x, dz = b.z - t.z; if (dx * dx + dz * dz >= minD * minD) { if (p === CTX.att) H0.own = true; continue; }
    const f = fiveHigh(p), c = Math.min(Math.max(b.y, f), f + bodySize(p).h - PR);   // a man stands on the floor: level with him the ball meets his side
    let nx = dx, ny = b.y - c, nz = dz; const d = Math.hypot(nx, ny, nz);
    if (d >= minD) { if (p === CTX.att) H0.own = true; continue; }
    if (p === CTX.att && !H0.own) continue;                // touched while it was going under or round him (a move): not pushed out of him
    if (d < 1e-6) { nx = Math.sin(pl.yaw); nz = Math.cos(pl.yaw); } else { nx /= d; ny /= d; nz /= d; }
    const to = { x: b.x + nx * (minD - d), y: Math.max(r, b.y + ny * (minD - d)), z: b.z + nz * (minD - d) };
    if (p === CTX.att && men.some(m => { const q = fivePos(m); return Math.hypot(to.x - q.x, to.z - q.z) < minD; })) { H0.own = false; continue; }   // pressed between the two: the defender's body holds it out, his own gives till it is clear of him
    ballBody.setTranslation(to, true);
    const m = fiveVel(p), v = ballBody.linvel(), into = (v.x - m.vx) * nx + v.y * ny + (v.z - m.vz) * nz, hand = ctl.phase === 'hand';
    if (hand) ctl.pin = simTime; else if (H0) H0.at = simTime;
    if (into >= 0) continue;
    const k = -(hand ? 1 : 1 + P.bumpBounce) * into; ballBody.setLinvel({ x: v.x + nx * k, y: v.y + ny * k, z: v.z + nz * k }, true);
    if (hand || p === CTX.att) continue;
    if (!ctl.hit) {
      const q = playerBody.translation(), at = plAnchor(playerDribbleAnchor(), q, pl.yaw), B = reachBody('you'), sh = reachShoulders(B), s = stance.hand;
      dribbleHandTarget(at, q, pl.yaw, b, s, 'flight');    // the dribble hand waits over the bounce, the other hangs from its shoulder
      const o = s > 0 ? sh.L : sh.R, hang = { x: o.x, y: o.y - 0.97 * reachArm(B), z: o.z }, A = handLocal(at, q, pl.yaw), O = handLocal(hang, q, pl.yaw);
      ctl.hit = { by: '', n: 0, fl: 0, side: s, r: s > 0 ? A : O, l: s > 0 ? O : A, own: false, at: simTime, t0: simTime };
      const g = Math.hypot(b.x - q.x, b.z - q.z); if (g >= minD) ctl.hit.own = true;
    }
    ctl.hit.n++; ctl.hit.at = simTime; ctl.hit.by = p.name; ctl.hitBy = p.id;
    log('DRIBBLE', 'The dribble came off ' + p.name + '\'s body, ' + b.y.toFixed(2) + ' m up, met at ' + (-into).toFixed(1) + ' m/s: nothing steers it now');
    rulesTouch(p === CTX.dfn ? 'def' : 'help', p);
  }
}
// Where and when a hand of his can take it: { t, side, x, y, z }, or null. The time nearest to when a dribble is taken: up at the hand's height, or at the top of its bounce.
function dribbleSave(handY) {
  const h = ctl.hit, B = reachBody('you'), sh = reachShoulders(B), arm = reachArm(B), r = P.ballRadius, g = P.gravity, dt = 1 / P.hz, sp = P.dunkHandSpeed * P.plHeight / 1.9, turn = P.realDecel * (1 + realQ(realRateYou())), air = !pl.grounded, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
  const q0 = playerBody.translation(), hw = { 1: handWorld(h.r, q0, B.yaw), [-1]: handWorld(h.l, q0, B.yaw) }, S = { 1: sh.R, [-1]: sh.L };
  const men = dribbleMen().map(p => { const t = fivePos(p), v = fiveVel(p); return { x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; });
  const b = ballBody.translation(), v = ballBody.linvel(), w = ballBody.angvel(), can = [];
  let x = b.x, y = b.y, z = b.z, vx = v.x, vy = v.y, vz = v.z, up = ctl.bounced, fl = h.fl, tn = null, ox = 0, oz = 0;
  for (let t = 0; t < 2.5; t += dt) {                       // 2.5 s: where the dribble's own flight gives up; the second bounce ends it long before
    if (up) {
      if (tn === null && (vy <= 0 || y >= handY - CATCH_BELOW)) tn = t;
      const lift = B.feetY > 0 ? Math.max(-B.feetY, B.vy * t - 0.5 * g * t * t) : 0, give = air ? 0 : 0.5 * turn * t * t, R = r + 0.02;
      for (const s of [stance.hand, -stance.hand]) {
        // his body leans his run toward the ball as far as legs can change it by then, and no further than he needs
        const hx = hw[s].x + ox, hz = hw[s].z + oz, ax = x - hx, az = z - hz, al = Math.hypot(ax, az) || 1e-6, lean = Math.min(give, al) / al, into = lean && men.some(m => { const mx = B.x + ox - m.x - m.vx * t, mz = B.z + oz - m.z - m.vz * t; return Math.hypot(mx + ax * lean, mz + az * lean) < Math.min(DEF_GAP, Math.hypot(mx, mz)); }), k = into ? 0 : lean, px = ox + ax * k, pz = oz + az * k;
        if ((x - B.x - px) * fx + (z - B.z - pz) * fz < -P.reachBehind && y <= S[1].y + lift + 0.3) continue;
        const cx = S[s].x + px, cy = S[s].y + lift, cz = S[s].z + pz, dx = x - cx, dy = y - cy, dz = z - cz, d = Math.hypot(dx, dy, dz) || 1e-6; if (d > arm + r) continue;
        const u = R / d, far = Math.hypot(x - dx * u - hw[s].x - px, y - dy * u - hw[s].y - lift, z - dz * u - hw[s].z - pz); if (far > sp * (t + dt)) continue;
        if (men.some(m => offSegDist(m.x + m.vx * t, m.z + m.vz * t, cx, cz, x, z) < PR)) continue;
        can.push({ t, side: s, x, y, z, ox: px, oz: pz }); break;
      }
    }
    const ox0 = ox, oz0 = oz; ox += B.vx * dt; oz += B.vz * dt;
    for (const m of men) {                                  // a man in his way stops him, as he does in the game
      const ex = B.x + ox - m.x - m.vx * (t + dt), ez = B.z + oz - m.z - m.vz * (t + dt), e = Math.hypot(ex, ez) || 1e-6, gap = Math.min(DEF_GAP, Math.hypot(B.x + ox0 - m.x - m.vx * t, B.z + oz0 - m.z - m.vz * t));
      if (e < gap) { ox += ex / e * (gap - e); oz += ez / e * (gap - e); }
    }
    const c = P.airDrag * Math.hypot(vx, vy, vz) / P.ballMass; vx -= c * vx * dt; vz -= c * vz * dt; vy -= (g + c * vy) * dt; x += vx * dt; y += vy * dt; z += vz * dt;
    if (y < r) {
      if (++fl > 1 || vy > -0.5 || (rules.on && isOut(x, z, 0.025))) break;
      y = r; const j0 = P.ballFriction * (1 + P.restitution) * -vy; vy *= -P.restitution; up = true;   // the floor takes hold of it as icPath reckons (src/intercept.js)
      const sx = vx + r * w.z, sz = vz - r * w.x, sl = Math.hypot(sx, sz); if (sl > 1e-6) { const j = Math.min(j0, sl / 2.5); vx -= j * sx / sl; vz -= j * sz / sl; }
    }
  }
  if (!can.length) return null;
  const at = tn === null ? can[can.length - 1].t : tn; return can.reduce((a, o) => Math.abs(o.t - at) < Math.abs(a.t - at) - 1e-9 ? o : a);
}
// One step of a ball that came off a man: the hand goes for it. What he presses meanwhile waits for the catch, as for a pass on its way.
function stepDribbleHit(dt, inp) {
  const h = ctl.hit, b = ballBody.translation(), v = ballBody.linvel(), p = playerBody.translation(), want = bufferedAction(inp), g = pl.finGather;
  if (want) bufferInput(want);
  if (g) { if (g.hold > 0 && g.t + dt < 0) stepFinishGather(dt); else { pl.finGather = null; pl.facingLock = false; log('FINISH', 'Gather broken (the ball came off ' + h.by + '): no finish'); } }
  if (v.y > 0 && b.y - P.ballRadius < 0.25 && !h.up) { ctl.bounced = true; h.up = true; if (h.n > 0) h.fl++; } else if (v.y < 0) h.up = false;
  const s = dribbleSave(plAnchor(curStance().dribble, p, pl.yaw).y);
  if (!s) {
    const by = players.find(q => q.id === ctl.hitBy), name = h.by; knockLoose({ x: 0, y: 0, z: 0 }, 'off ' + name + '\'s body, out of the dribbler\'s reach');
    if (by) rulesTouch(by === CTX.dfn ? 'def' : 'help', by); return;
  }
  h.side = stance.hand = s.side; h.tt = s.t; h.gx = p.x + s.ox; h.gz = p.z + s.oz;
  const sh = reachShoulders(reachBody('you'))[s.side > 0 ? 'R' : 'L'], k = (P.ballRadius + 0.02) / (Math.hypot(s.x - sh.x - s.ox, s.y - sh.y, s.z - sh.z - s.oz) || 1);
  const to = { x: s.x - s.ox, y: s.y, z: s.z - s.oz }, key = s.side > 0 ? 'r' : 'l', T = handLocal({ x: to.x + (sh.x - to.x) * k, y: to.y + (sh.y - to.y) * k, z: to.z + (sh.z - to.z) * k }, p, pl.yaw), q = h[key];
  const ds = T.s - q.s, df = T.f - q.f, dy = T.y - q.y, l = Math.hypot(ds, df, dy), m = Math.min(1, P.dunkHandSpeed * P.plHeight / 1.9 * dt / (l || 1)); q.s += ds * m; q.f += df * m; q.y += dy * m;
  if (s.t > 0) return;
  log('DRIBBLE', 'Off ' + h.by + ' and back in the ' + (s.side > 0 ? 'right' : 'left') + ' hand, ' + b.y.toFixed(2) + ' m up: he dribbles on');
  ctl.hit = null; ctl.saved = true; ctl.settle = null; ctl.phase = 'hand'; ctl.t = 0; rulesTouch('you');
  if (ctl.move && ctl.move.phase === 'cross') { log('MOVE', MOVES[ctl.move.type].label + ' broken: the ball came off a man'); ctl.move = null; } else moveCaught();
}
