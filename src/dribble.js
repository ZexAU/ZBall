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
      const q = playerBody.translation(), H = dribbleHands(b, 'flight');   // the dribble hand waits over the bounce, the other hangs from its shoulder
      ctl.hit = { by: '', n: 0, fl: 0, side: stance.hand, r: H.r, l: H.l, own: false, at: simTime, t0: simTime };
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
    const by = players.find(q => q.id === ctl.hitBy), name = h.by; knockLoose({ x: 0, y: 0, z: 0 }, 'off ' + name + '\'s body, out of the dribbler\'s reach', { by: null });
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

/* M158 (P.looseHands): A DRIBBLE THAT CAME LOOSE IS HAD BY THE HAND THAT GETS TO IT FIRST. From the moment a dribble that came off a man is out of the dribbler's reach (M153), or is poked away, until somebody has it or it is dead, the question
   dribbleSave asks for the dribbler is asked of every man on the floor, him included: can a hand of his be at the ball, starting from where that hand is, at a hand's speed (dunkHandSpeed, by height), inside his
   arm's length, not behind him and not through another man? Then that hand goes, no button; when it is at the ball he has it. Nobody has it for being near, nobody is kept off it.
   He sets off once he has seen it: a bot after his own reaction, and the man a person plays after defReaction, as for a hand at a dunk (dunkLag, src/defender.js).
   He bends for a low ball, as far as a hand flat on the floor needs and no further (arm's length over it); in the air he cannot.
   LOOSE: { t0 (when it was poked, or came off the body), ball (the loose record it is about), own (the ball has been clear of the dribbler's own body), me (the dribbler), men: id -> { r, l (hands: body frame, y over his feet), wr, wl (drawn: how far
   each is out), low (m his shoulders are down, drawn) } } */
const LOOSE = { on: false, t0: -9, ball: null, own: true, me: null, men: {} };
const looseDead = () => rules.on && (rules.phase !== 'live' || !!rules.afterMake || !!(rules.inbound && rules.inbound.stage === 'fetch'));   // out of bounds, a whistle, or down through the ring: a throw-in's ball is nobody's loose ball
const looseOn = () => LOOSE.on && !looseDead() && ctl.state === 'free' && loose === LOOSE.ball;
const looseLag = p => p.ctrl === 'bot' ? (p.bot || homeBot).react + (p.team === roles.pl ? (p.bot || homeBot).iq.readLag() : (p.bot || homeBot).iq.defLag()) : P.defReaction;
const looseSeen = p => !looseOn() || simTime - LOOSE.t0 >= looseLag(p);
const looseMen = () => players.filter(p => playerOn(p) && !(p === CTX.dfn && (!def.on || def.ghost)) && (rules.on || p.team === roles.pl));   // with the rules off a defender takes no ball, as before
function looseBody(p) {
  const t = fivePos(p), s = bodySize(p), o = p === CTX.att ? pl : p === CTX.dfn ? def : p === CTX.off ? mate : p.h, two = p === CTX.att || p === CTX.dfn, air = two ? !o.grounded : o.jy > 0;
  return { x: t.x, z: t.z, y: fiveHigh(p), feetY: fiveHigh(p), yaw: o.yaw, h: s.h, ws: s.ws, vx: o.vx || 0, vz: o.vz || 0, vy: air ? (two ? o.vy : o.jvy) : 0, air };
}
// Where his two hands are as it comes loose: hanging from the shoulders, but for the dribbler's (dribbleHands) and the hand that has just poked it, which is at the ball.
function looseHang(B) { const sh = reachShoulders(B), y = 0.97 * reachArm(B), g = s => handLocal({ x: s.x, y: s.y - y, z: s.z }, B, B.yaw); return { r: g(sh.R), l: g(sh.L), wr: 0, wl: 0, low: 0 }; }
// The dribbler's hands, in his body's frame: the dribble hand over the bounce, the other hanging from its shoulder.
function dribbleHands(b, phase) {
  const q = playerBody.translation(), at = plAnchor(playerDribbleAnchor(), q, pl.yaw), B = reachBody('you'), sh = reachShoulders(B), s = stance.hand;
  dribbleHandTarget(at, q, pl.yaw, b, s, phase);
  const o = s > 0 ? sh.L : sh.R, hang = { x: o.x, y: o.y - 0.97 * reachArm(B), z: o.z }, A = handLocal(at, q, pl.yaw), O = handLocal(hang, q, pl.yaw);
  return { r: s > 0 ? A : O, l: s > 0 ? O : A };
}
const looseOwn = h => { const up = l => ({ s: l.s, f: l.f, y: l.y + PLFEET }); return { r: up(h.r), l: up(h.l), wr: 0, wl: 0, low: 0 }; };
// It comes loose (knockLoose, src/handling.js, before it is free). by: the man who poked it. Off a body he and the others have seen it coming since the touch.
function looseStart(by) {
  const b = ballBody.translation(), h = ctl.hit; LOOSE.men = {}; LOOSE.on = true; LOOSE.t0 = h ? h.t0 : simTime; LOOSE.me = CTX.att; LOOSE.own = h ? h.own : false;
  for (const p of looseMen()) {
    const B = looseBody(p), pk = P.pokeHand > 0 && p !== CTX.att && p.d.def.pk && simTime - p.d.def.pk.t < 0.02 ? p.d.def.pk : null;   // M155: his hands are where they were going for the dribble, the one that poked it on the ball
    const m = LOOSE.men[p.id] = p === CTX.att ? looseOwn(h || dribbleHands(b, ctl.phase)) : pk ? { r: { ...pk.r }, l: { ...pk.l }, wr: pk.wr, wl: pk.wl, low: pk.low } : looseHang(B);
    if (pk) p.d.def.pk = null;
    else if (p === by) { const sd = reachEnvelope(B, b).side, sh = reachShoulders(B)[sd]; m[sd === 'R' ? 'r' : 'l'] = handLocal(reachClamp(sh, b, reachArm(B)), B, B.yaw); }
  }
}
// The ball from now, every step for T s: the air, the floor's bounce and grip as dribbleSave reckons them.
function loosePath(T) {
  const b = ballBody.translation(), v = ballBody.linvel(), w = ballBody.angvel(), r = P.ballRadius, g = P.gravity, dt = 1 / P.hz, out = [{ x: b.x, y: b.y, z: b.z }]; let x = b.x, y = b.y, z = b.z, vx = v.x, vy = v.y, vz = v.z;
  for (let t = dt; t <= T; t += dt) {
    const c = P.airDrag * Math.hypot(vx, vy, vz) / P.ballMass; vx -= c * vx * dt; vz -= c * vz * dt; vy -= (g + c * vy) * dt; x += vx * dt; y += vy * dt; z += vz * dt;
    if (y < r) { y = r; const j0 = P.ballFriction * (1 + P.restitution) * -vy; vy = vy < -0.5 ? -vy * P.restitution : 0; const sx = vx + r * w.z, sz = vz - r * w.x, sl = Math.hypot(sx, sz); if (sl > 1e-6) { const j = Math.min(j0, sl / 2.5); vx -= j * sx / sl; vz -= j * sz / sl; } }
    out.push({ x, y, z });
  }
  return out;
}
const looseSpeed = B => P.dunkHandSpeed * B.h / 1.9;
// The first moment a hand of his can be at the ball as he goes now: { t, side, to (the palm then, in his frame), far (m that hand has to go) }, or null.
function looseMeet(p, B, m, path, men) {
  const arm = reachArm(B), r = P.ballRadius, R = r + 0.02, sp = looseSpeed(B), dt = 1 / P.hz, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), sh = reachShoulders(B), T = 2 * arm / sp;   // T: a hand crosses its whole reach in that
  for (let i = 0; i < path.length && i * dt <= T; i++) {
    const t = i * dt, q = path[i], px = B.vx * t, pz = B.vz * t, up = B.air ? Math.max(-B.feetY, B.vy * t - 0.5 * P.gravity * t * t) : 0; let best = null;
    for (const sd of ['R', 'L']) {
      const s = sh[sd], cx = s.x + px, cz = s.z + pz, top = s.y + up, cy = B.air ? top : Math.max(B.feetY + arm, Math.min(top, q.y));
      if ((q.x - B.x - px) * fx + (q.z - B.z - pz) * fz < -P.reachBehind && q.y <= top + 0.3) continue;
      const dx = q.x - cx, dy = q.y - cy, dz = q.z - cz, d = Math.hypot(dx, dy, dz) || 1e-6; if (d > arm + r) continue;
      const u = Math.min(1, R / d), to = handLocal({ x: q.x - dx * u - px, y: q.y - dy * u - up, z: q.z - dz * u - pz }, B, B.yaw), h = m[sd === 'R' ? 'r' : 'l'], far = Math.hypot(to.s - h.s, to.f - h.f, to.y - h.y);
      if (far > sp * (t + dt) || (best && best.far <= far)) continue;
      if (men.some(o => o.p !== p && offSegDist(o.B.x + o.B.vx * t, o.B.z + o.B.vz * t, cx, cz, q.x, q.z) < PR)) continue;
      best = { t, side: sd, to, far };
    }
    if (best) return best;
  }
  return null;
}
// How far his shoulders are down for that hand to be where it is.
function looseLow(B, sd, l) { const arm = reachArm(B), s = reachShoulders(B)[sd], h = handWorld(l, B, B.yaw), dh = Math.min(arm, Math.hypot(h.x - s.x, h.z - s.z)); return B.air ? 0 : Math.max(0, Math.min(s.y - B.feetY - arm, s.y - h.y - Math.sqrt(arm * arm - dh * dh))); }
// Every step, after everything has moved and the rules have looked (src/loop.js).
function stepLooseHands(dt) {
  const L = LOOSE, on = L.on && looseOn() && !mouse.drag; if (!on) L.on = false;
  if (!on && !Object.keys(L.men).length) return;
  let got = null; const go = {};
  if (on) {
    const men = looseMen().map(p => ({ p, B: looseBody(p) })), path = loosePath(Math.max(...men.map(o => 2 * reachArm(o.B) / looseSpeed(o.B))));
    if (!L.own) { const b = path[0], t = playerBody.translation(); if (Math.hypot(b.x - t.x, b.z - t.z) >= PR + P.ballRadius) L.own = true; }
    for (const o of men) {
      const { p, B } = o;
      const m = L.men[p.id] || (L.men[p.id] = looseHang(B)); if (simTime - L.t0 < looseLag(p)) continue;
      const q = looseMeet(p, B, m, path, men), sp = looseSpeed(B); if (!q) continue;
      const k = q.side === 'R' ? 'r' : 'l', h = m[k], f = Math.min(1, sp * dt / (q.far || 1)); h.s += (q.to.s - h.s) * f; h.f += (q.to.f - h.f) * f; h.y += (q.to.y - h.y) * f; go[p.id] = k;
      m['w' + k] = Math.min(1, m['w' + k] + dt / Math.max(1e-3, P.reachHandTime)); m.low = Math.max(looseLow(B, q.side, h), m.low - dt * 0.31 * B.h / REACH_LOWER);
      if (q.t === 0 && (!got || q.far / sp < got.t)) got = { p, t: q.far / sp, side: q.side };   // two in the same step: the sooner hand
    }
  }
  for (const id in L.men) {                                  // a hand that is not going comes back down (drawn), and hangs again
    const m = L.men[id], p = players.find(q => q.id === id); if (!p || !playerOn(p)) { delete L.men[id]; continue; }
    const B = looseBody(p), rest = looseHang(B), ds = looseSpeed(B) * dt;
    for (const k of ['r', 'l']) if (go[id] !== k && !(on && simTime - L.t0 < looseLag(p))) { m['w' + k] = Math.max(0, m['w' + k] - dt / REACH_LOWER); const h = m[k], d = Math.hypot(rest[k].s - h.s, rest[k].f - h.f, rest[k].y - h.y), f = Math.min(1, ds / (d || 1)); for (const c of ['s', 'f', 'y']) h[c] += (rest[k][c] - h[c]) * f; }
    if (!go[id]) m.low = Math.max(0, m.low - dt * 0.31 * B.h / REACH_LOWER);
    if (!on && !(m.wr > 0) && !(m.wl > 0) && !(m.low > 0)) delete L.men[id];
  }
  if (got) looseTake(got.p, got.side);
}
// His hand is on it: he has it, a live ball. The catch, the steal and the box score are the ones 2v2 and 5v5 use.
function looseTake(p, side) {
  const b = ballBody.translation(), wait = simTime - LOOSE.t0, how = 'a hand on the loose ball, ' + b.y.toFixed(2) + ' m up, ' + wait.toFixed(2) + ' s after it came loose', m = LOOSE.men[p.id];
  LOOSE.on = false; m.wr = m.wl = 0;                       // from here the hand is drawn on the ball he holds
  log('LOOSE', p.name + ': ' + how + ' (' + (side === 'R' ? 'right' : 'left') + ')');
  if (ctl.gripRestore) { ballCol.setFriction(P.ballFriction); ctl.gripRestore = false; }
  if (p === CTX.att) { setState('held', how); ctl.incoming = null; ctl.took = true; return; }
  if (p.team === roles.pl) {
    if (p !== CTX.off) fiveBindOff(p);
    mate.receiving = false; mate.callT = -1; mate.plan = null;
    if (twoOn()) { teamCatch(p.name.toLowerCase() + ': ' + how); ctl.took = true; return; }
    setState('mate', 'teammate: ' + how); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true); mate.holdIntent = 'set'; if (netDrivesMate()) netSwap(); return;
  }
  if (p !== CTX.dfn && p !== CTX.help) fiveBindOff(guardOf(p));   // M91: a defender at a spot is the helper from here on
  const who = p === CTX.dfn ? 'def' : 'help'; rulesTouch(who);
  rulesSay((who === 'def' ? cap(whoName('def')) : p.name) + ' got a hand on the loose ball first, ' + b.y.toFixed(2) + ' m high');
  rulesGained(who); if (ctl.state === 'held') ctl.took = true;
}
// DRAWN: the hands that are out for it, for skelPose: { L, R, low }, or null.
function looseDrawn(p, x, feetY, z, yaw) {
  const m = p && LOOSE.men[p.id]; if (!m || !(m.wr > 0 || m.wl > 0 || m.low > 0)) return null;
  const at = { x, y: feetY, z }, g = (l, w) => w > 0 ? { ...handWorld(l, at, yaw), w } : null; return { L: g(m.l, m.wl), R: g(m.r, m.wr), low: m.low };
}
