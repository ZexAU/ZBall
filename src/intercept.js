// intercept.js: LOOK-AHEAD for a loose ball. Before a bot runs after a loose ball it predicts where the ball will be
// (flight, bounces, roll, the lines) and works out the earliest time its own body can be at the ball, from where it
// stands, how fast it moves now, its acceleration and top speed. It chases only a ball it can reach before the ball goes
// dead (out of bounds) and before an opponent can; otherwise it does something useful (gets back on defence).
//
//   icPath(horizon)                the ball's future: samples { t, x, y, z, vx, vz } and deadAt (s, or null)
//   icActor(...)                   what a body can do: a position, a velocity, a top speed, an acceleration, a reach
//   icIntercept(actor, path)       the earliest { t, x, y, z } this body can meet the ball, or null: reusable by any AI decision
//   icChase(st, me, foes, mates, skill)   the chase decision: { go, why, ... } with per-chase errors scaled by the
//                                  look-ahead skill (0 to 100, the 'anticipation' IQ: botIq('anticipation', bot))
// It reads the live ball (so a deflected or blocked ball is predicted from where it really is going), uses the same
// gravity, drag, bounce and roll numbers as src/ball.js, and draws no random number at skill 100. The game's sprint
// has no energy or fatigue yet; when it does, a lower top speed and acceleration in the actor is all it takes.
'use strict';

const IC_DT = 0.05;

// Is a point in the rim and backboard zone of a hoop (the ball there bounces off iron and glass: not predicted)?
function icAtHoop(x, y, z) {
  if (y < 2.5 || y > 4.3) return false;
  for (const H of HOOPS) if ((x - H.x) * (x - H.x) + (z - H.z) * (z - H.z) < 1.21) return true;
  return false;
}

// The ball from now: gravity, quadratic air drag, bounces off the floor (P.restitution), roll resistance on the floor.
// Ends at the horizon or at the first touch of the floor outside the lines or of a wall (rules on), which is dead.
// The rim and board are not modelled: a loose ball is predicted after them, from where it flies.
// from (M95): another start than the live ball's, { b, v, w, mu }: a pass not thrown yet (src/five.js fivePassRead).
function icPath(horizon = P.interceptHorizon, from = null) {
  const b = from ? from.b : ballBody.translation(), v = from ? from.v : ballBody.linvel(), w = from ? from.w : ballBody.angvel(), r = P.ballRadius, g = P.gravity, m = P.ballMass;
  const kap = 2 / 3, mu = from ? from.mu : P.ballFriction;   // a hollow shell (src/ball.js): its spin decides how much a skip or a roll slows
  let x = b.x, y = b.y, z = b.z, vx = v.x, vy = v.y, vz = v.z, wx = w.x, wz = w.z;
  const s = [{ t: 0, x, y, z, vx, vz }]; let deadAt = null, rimAt = null;
  if (icAtHoop(x, y, z)) rimAt = 0;
  const n = Math.ceil(horizon / IC_DT), sub = 2, dt = IC_DT / sub;   // two sub-steps per sample
  // floor friction against the slip of the contact patch: an impulse j (per unit mass, capped by Coulomb's limit `cap`)
  // that slows the ball and winds its spin toward rolling (slip 0)
  const grip = (cap) => {
    const sx = vx + r * wz, sz = vz - r * wx, sl = Math.sqrt(sx * sx + sz * sz); if (sl < 1e-6) return;
    const j = Math.min(cap, sl / (1 + 1 / kap)), fx = -j * sx / sl, fz = -j * sz / sl;
    vx += fx; vz += fz; wx += -r * fz / (kap * r * r); wz += r * fx / (kap * r * r);
  };
  for (let i = 1; i <= n && deadAt === null && rimAt === null; i++) {
    for (let k = 0; k < sub; k++) {
      const c = P.airDrag * Math.sqrt(vx * vx + vy * vy + vz * vz) / m;
      vx -= c * vx * dt; vz -= c * vz * dt; vy -= (g + c * vy) * dt;
      x += vx * dt; y += vy * dt; z += vz * dt;
      if (y - r < 0) {
        y = r;
        if (vy < -0.5) { const vin = -vy; vy = vin * P.restitution; grip(mu * (1 + P.restitution) * vin); }
        else {
          vy = 0; grip(mu * g * dt);
          const hs = Math.sqrt(vx * vx + vz * vz); if (hs > 1e-5) { const q = Math.max(0, hs - P.rollResistance * dt) / hs; vx *= q; vz *= q; wx *= q; wz *= q; }
        }
      }
    }
    const t = i * IC_DT;
    s.push({ t, x, y, z, vx, vz });
    if (icAtHoop(x, y, z)) { rimAt = t; break; }   // the ring and board are not modelled: past here it is not predictable
    if (rules.on) {
      const wall = Math.abs(x) > WALL_X - r - 0.03 || Math.abs(z) > WALL_Z - r - 0.03;
      if (wall || (y - r < 0.03 && isOut(x, z, 0.025))) deadAt = t;
    }
  }
  return { s, deadAt, rimAt, horizon };
}

// A body that can go for the ball: x, z, vx, vz (its velocity now), top (m/s), accel (m/s²), reachTop (m: the highest the
// ball can be and still be grabbed, standing reach plus a jump), grab (m: how close to the point), lag (s before it starts).
const icActor = (x, z, vx, vz, top, accel, reachTop, grab, lag = 0) => ({ x, z, vx, vz, top, accel, reachTop, grab, lag });

// Time for a body to get within `grab` of a point: speed along the line now, accelerating at `accel` up to `top`; speed
// across the line has to be killed first (half of that cost is charged: it turns while it runs).
function icArrive(a, px, pz) {
  const dx = px - a.x, dz = pz - a.z, dist = Math.sqrt(dx * dx + dz * dz), d = Math.max(0, dist - a.grab);
  if (d <= 0) return a.lag;
  const ux = dx / dist, uz = dz / dist, u0 = a.vx * ux + a.vz * uz, lat = Math.abs(a.vx * -uz + a.vz * ux);
  if (a.body) return a.lag + planTime(planTurn(a.body, u0, lat), u0, a.top, d);   // planBody: his own body
  const A = Math.max(0.1, a.accel), V = Math.max(0.1, a.top), u = Math.min(u0, V);
  const t1 = (V - u) / A, d1 = (u + V) / 2 * t1;
  const t = d <= d1 ? (-u + Math.sqrt(Math.max(0, u * u + 2 * A * d))) / A : t1 + (d - d1) / V;
  return a.lag + t + 0.5 * lat / A;
}

// The earliest { t, x, y, z } this body meets the ball: the ball low enough to grab, not yet dead, and the body able to
// be there by then. null: it cannot (the ball dies first, or is gone before the body can arrive).
function icIntercept(a, path) {
  const r = P.ballRadius;
  for (const q of path.s) {
    if (path.deadAt !== null && q.t >= path.deadAt) break;
    if (q.y - r > a.reachTop) continue;
    if (icArrive(a, q.x, q.z) <= q.t) return { t: q.t, x: q.x, y: q.y, z: q.z };
  }
  return null;
}
// The same body with its speed and quickness misjudged by a factor (a bot's read of what it and others can do).
const icScaled = (a, k) => k === 1 ? a : { ...a, top: a.top * k, accel: a.accel * k, body: a.body && { ...a.body, a: a.body.a * k, v: a.body.v * k } };

// The look-ahead skill (0 to 100) as 0-1 misjudgement: 0 at skill 100, 1 at skill 0.
const icMiss = skill => 1 - Math.max(0, Math.min(100, skill)) / 100;

// THE CHASE DECISION. st is the caller's memory (one per body that chases): a new chase starts when the last call was
// more than 0.4 s ago, and draws its errors then (how fast it thinks it and the others are), so the read is steady
// through the chase and a low skill is sometimes wrong, in either direction, but never flickers. Like a person it takes
// `read` seconds to read a loose ball before it decides (it goes for it meanwhile, as bots always did), and once going it
// gives up only on a ball that has been out of reach for 0.2 s.
//   me, foes, mates   icActors; mates are the other bodies on its side that also chase (best intercept goes)
//   skill             the anticipation trait, 0 to 100
// Returns { go, why, mine, theirs, dead, reading } with mine/theirs the intercepts (t in s) it believed.
function icChase(st, me, foes, mates, skill, read = 0.12, now = simTime) {
  if (!(P.interceptOn > 0)) return { go: true, why: 'look-ahead off' };
  if (now - (st.last ?? -9) > 0.4 || !st.k) {
    const m = icMiss(skill), e = () => m > 0 ? Math.max(0.4, 1 + m * P.interceptNoise * iqGauss()) : 1;
    st.k = { me: e(), foe: e() }; st.t0 = now; st.go = null; st.nogo = null;
  }
  st.last = now;
  if (now - st.t0 < read) return { go: true, why: 'reading it', reading: true };
  const path = icPath();
  if (path.rimAt !== null) return { go: true, why: 'the ball is at the rim', reading: true };   // it will come off iron or glass: no read until it does (a bot crashes the glass as before)
  const mine = icIntercept(icScaled(me, st.k.me), path);
  let theirs = null; for (const f of foes) { const q = icIntercept(icScaled(f, st.k.foe), path); if (q && (!theirs || q.t < theirs.t)) theirs = q; }
  let mate = null; for (const f of mates || []) { const q = icIntercept(f, path); if (q && (!mate || q.t < mate.t)) mate = q; }
  const out = { go: false, why: '', mine, theirs, dead: path.deadAt };
  if (!mine) out.why = path.deadAt !== null ? 'the ball is dead before it can get there' : 'it cannot get there';
  else if (mate && mate.t < mine.t - 0.1) out.why = 'a teammate is nearer';
  else if (theirs && theirs.t + P.interceptMargin < mine.t) out.why = 'an opponent is there ' + (mine.t - theirs.t).toFixed(2) + ' s sooner';
  else out.go = true;
  if (out.go) st.nogo = null;
  else if (st.go === true) { if (st.nogo === null) st.nogo = now; if (now - st.nogo < 0.2) { out.go = true; out.holding = true; } }
  st.go = out.go;
  return out;
}

// The bodies in a chase as icActors: role 'off' is the ball handler's body (your side), 'def' the defender's. foes are the
// other side's bodies that can take the ball (the help defender and the teammate in 2v2); mates are the same side's bodies
// that also chase. (5v5 with fiveFree picks one chaser a team from all five: src/five.js fiveChase, which does not read this.) Nobody but the two bots chases a loose ball today (the teammate and the help defender hold their spots
// and only take a ball that comes to them), so mates is empty; when they do chase, list them here and the best intercept goes.
function icBodies(role) {
  const g = P.gravity, hop = P.jumpSpeed * P.jumpSpeed / (2 * g), standing = 0.5 * P.plHeight + 0.79 * P.plWingspan;
  const p = playerBody.translation(), t = defBody.translation();
  const you = planActor(icActor(p.x, p.z, pl.vx, pl.vz, ballOwnOn() ? bodyTopOf(CTX.att) : P.sprintSpeed * fatMul(CTX.att, 'speed'), ballAccelPred(), standing + hop * 0.8, 0.65, 0.1), CTX.att);
  const dfn = planActor(icActor(t.x, t.z, def.vx, def.vz, defTop(), P.defAccel, defReach() + P.defVertical * 0.8, P.defSecureReach, 0.1), CTX.dfn);
  const two = typeof twoOn === 'function' && twoOn();
  // M56 (inside liveAfterMake): the help defender and the teammate do not chase a loose ball (above): counted as bodies that stand where
  // they are and take only a ball that comes within their grab, not as runners at their top speed. Counted as runners, the help seat
  // "got there first" and the ball handler's bot let a ball lie that nobody went for (5v5 seed 1, 448 s).
  const still = P.liveAfterMake > 0;
  const help = two && CTX.help ? planActor(icActor(CTX.help.h.x, CTX.help.h.z, still ? 0 : CTX.help.h.vx, still ? 0 : CTX.help.h.vz, still ? 0 : ownSpeedOn() ? ownTop(CTX.help) : P.defSpeed * HELP.speed, still ? 0 : P.defAccel, HELP.grabHigh, HELP.grab, 0.1), still ? null : CTX.help) : null;
  const mt = two ? planActor(icActor(mate.x, mate.z, still ? 0 : mate.vx, still ? 0 : mate.vz, still ? 0 : ownSpeedOn() ? ownTop(CTX.off) : P.sprintSpeed, still ? 0 : P.accel, standing + hop * 0.8, P.mateCatch, 0.1), still ? null : CTX.off) : null;
  if (P.takerFailsafe > 0) {   // M92: a foe who has not moved for 1 s is no runner: counted as a body that stands (M56's way), not as "there sooner"
    const stand = (a, p) => { if (a && p && p.still && simTime - p.still.t > 1) { a.vx = a.vz = 0; a.top = a.accel = 0; a.body = null; } };
    if (role === 'off') { stand(dfn, CTX.dfn); stand(help, CTX.help); } else { stand(you, CTX.att); stand(mt, CTX.off); }
  }
  if (role === 'off') return { me: you, foes: [def.on && !def.ghost ? dfn : null, help].filter(Boolean), mates: [] };
  return { me: dfn, foes: [you, mt].filter(Boolean), mates: [] };
}

// M89 (P.inboundRead): WOULD THIS PASS ARRIVE? The flight of a pass (chest, bounce or lob: the same speeds and angles src/passing.js throws with) from
// `from` to a receiver who runs on at (vx, vz), against every foe with the look-ahead's own arrival time (icArrive). Returns { safe, t, x, z }: safe is
// the seconds by which the nearest foe misses the ball (under 0: he is there first; -1: a body stands in its way), x, z where it is caught; null when
// that pass does not reach him. foes: icFoes().
function icPassSafety(kind, from, m, vx, vz, foes) {
  const g = P.gravity, y0 = 1.25, at = t => ({ x: m.x + vx * t, z: m.z + vz * t });
  let t = 0.4, q, D, s, a = 0;
  for (let i = 0; i < 3; i++) {
    q = at(t + P.passWindup); D = Math.hypot(q.x - from.x, q.z - from.z) || 1e-6;
    if (kind === 'chest') { a = launchAngle(D, 1.2 - y0, P.passSpeed, g); if (a === null) return null; s = P.passSpeed * Math.cos(a) / 1.04; t = D / s; }
    else if (kind === 'bounce') { s = 7.5; t = D / s; }
    else { s = P.lobSpeed; t = (P.lobLift + Math.sqrt(P.lobLift * P.lobLift + 2 * g * (y0 - 1.6))) / g; }
  }
  if (kind === 'lob' && Math.abs(s * t * 0.97 - D) > 0.45) return null;     // a lob carries one distance: he has to be there
  const ux = (q.x - from.x) / D, uz = (q.z - from.z) / D;
  const yAt = u => kind === 'chest' ? y0 + P.passSpeed * Math.sin(a) * u - 0.5 * g * u * u : kind === 'lob' ? y0 + P.lobLift * u - 0.5 * g * u * u
    : u < t * P.bounceAt ? y0 + (P.ballRadius - y0) * (u / (t * P.bounceAt)) : P.ballRadius + (P.bounceArrive - P.ballRadius) * (u - t * P.bounceAt) / (t * (1 - P.bounceAt));
  let safe = 9;
  for (let u = 0.02; u <= t + 1e-9; u += 0.02) {
    const x = from.x + ux * s * u, z = from.z + uz * s * u, y = yAt(u);
    if (P.hoopBack > 0) { if (hoopInWay(x, y, z)) return { safe: -1, t, x: q.x, z: q.z }; }   // M115: the board, the rim or the arm over him
    else if (y < 2.2 && HOOPS.some(h => Math.abs(x - h.boardX - h.s * 1.6) < 0.62 && Math.abs(z) < 0.62)) return { safe: -1, t, x: q.x, z: q.z };   // the basket support
    for (const f of foes) {
      if (y - P.ballRadius > f.reachTop) continue;
      if (Math.hypot(x - f.x - f.vx * u, z - f.z - f.vz * u) < PR + P.ballRadius + 0.08 && y < f.h) return { safe: -1, t, x: q.x, z: q.z };
      safe = Math.min(safe, icArrive(f, x, z) - u - P.passWindup);
    }
  }
  return { safe, t, x: q.x, z: q.z };
}
// Every foe of `team` on the floor as a body that can go for a pass: their own build's speed and reach.
function icFoes(team) {
  const out = [];
  for (const p of players) {
    if (!playerOn(p) || p.team === team || (p === CTX.dfn && def.ghost)) continue;
    const t = fivePos(p), v = roleMotion(p), s = bodySize(p);
    out.push({ ...planActor(icActor(t.x, t.z, v.vx, v.vz, ownTop(p), P.defAccel, 0.5 * s.h + 0.79 * s.ws + 0.2, p === CTX.dfn ? P.defSecureReach : HELP.grab, 0.12), p), h: s.h });
  }
  return out;
}
