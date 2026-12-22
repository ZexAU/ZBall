// reach.js: REACHING FOR THE BALL. One state shared by every player (you, the teammate, the defender) and every
// reason to put a hand on the ball: a rebound, a loose ball, a pass coming in, an alley-oop, a block and a poke.
// While a player reaches, their hands go to the ball, and a ball their hands get to is secured by the hands instead
// of bouncing off the body or the head. That is how you go up for a rebound: jump, and the hands meet the ball.
//
// It is written for arm rigs. Each reach is a set of hand targets (palm centres in world metres, with a weight 0..1
// for blending in and out) and the shoulders they come from. handTargets(who) is the one thing a rig (or the stick
// skeleton) reads; the game itself reads the same reach to decide catches, so what you see is what was judged.
'use strict';

/* ============================================================
   THE ARM ENVELOPE. A sphere round each shoulder, as long as the arm. The arm length comes from the same standing
   reach fit used everywhere (0.5 x height + 0.79 x wingspan): shoulders sit at 0.82 x height, so a straight arm
   overhead ends exactly at standing reach. Balls behind the back are out of reach unless they are overhead.
   ============================================================ */
const REACH_SHOULDER_Y = 0.82, REACH_SHOULDER_W = 0.12;   // shoulder height and half width, as shares of height
const REACH_KINDS = {
  loose:   'a loose ball',
  rebound: 'a rebound',
  catch:   'a pass',
  oop:     'an alley-oop',
  block:   'a block',
  poke:    'a poke'
};
// who is reaching right now: { kind, t0, w, hands: 'both' | 'L' | 'R', target, logged }
const reachFade = { you: null, mate: null, def: null };   // a reach that ended without the ball: the hands come back down over REACH_LOWER s, not in one frame (drawn only)
const REACH_LOWER = 0.25, REACH_IN = 0.25;
let reachShotT = -9;   // when the shooter's own shot last held the arms
let reaches = { you: null, mate: null, def: null };   // src/players.js binds this to the players of the current matchup

// The body a reach comes from: feet, facing, size and speed. Every player answers the same shape.
function reachBody(who) {
  if (who === 'you') { const p = playerBody.translation(); return { x: p.x, feetY: p.y - PLFEET, z: p.z, yaw: pl.yaw, h: P.plHeight, ws: P.plWingspan, vx: pl.vx, vy: pl.grounded ? 0 : pl.vy, vz: pl.vz }; }
  if (who === 'mate') { const s = bodySize(CTX.off); return { x: mate.x, feetY: mate.jy, z: mate.z, yaw: mate.yaw, h: s.h, ws: s.ws, vx: mate.vx, vy: mate.jy > 0 ? mate.jvy : 0, vz: mate.vz }; }   // their own build off the ball too (src/players.js)
  const t = defBody.translation(); return { x: t.x, feetY: t.y - FEET, z: t.z, yaw: def.yaw, h: P.defHeight, ws: P.defWingspan, vx: def.vx, vy: def.grounded ? 0 : def.vy, vz: def.vz };
}
const reachArm = b => Math.max(0.3, 0.5 * b.h + 0.79 * b.ws - REACH_SHOULDER_Y * b.h);
function reachShoulders(b) {
  const rx = -Math.cos(b.yaw), rz = Math.sin(b.yaw), y = b.feetY + REACH_SHOULDER_Y * b.h, s = REACH_SHOULDER_W * b.h;
  return { L: { x: b.x - rx * s, y, z: b.z - rz * s }, R: { x: b.x + rx * s, y, z: b.z + rz * s } };
}
// Can this body's hands get to point q? Returns the nearer shoulder's side and how far inside the arm's length it is.
function reachEnvelope(b, q) {
  const sh = reachShoulders(b), arm = reachArm(b);
  const dL = Math.hypot(q.x - sh.L.x, q.y - sh.L.y, q.z - sh.L.z), dR = Math.hypot(q.x - sh.R.x, q.y - sh.R.y, q.z - sh.R.z);
  const side = dL < dR ? 'L' : 'R', d = Math.min(dL, dR);
  const fwd = (q.x - b.x) * Math.sin(b.yaw) + (q.z - b.z) * Math.cos(b.yaw);
  const overhead = q.y > sh.L.y + 0.3;
  const behind = !overhead && fwd < -P.reachBehind;
  return { inside: !behind && d <= arm + P.ballRadius, side, margin: arm + P.ballRadius - d, behind };
}
// The hands go up for balls above reachLow (scaled to the body's height). Below it the waist-high pickup and each
// player's own catch zone already take the ball before it can touch the body, so those stay as they were.
const reachHigh = (b, q) => q.y - b.feetY >= P.reachLow * b.h / PL_REF.h;
// Clamp a point to what the arm on that side can touch (a target out of reach gives a straight arm pointing at it).
function reachClamp(sh, q, arm) {
  const dx = q.x - sh.x, dy = q.y - sh.y, dz = q.z - sh.z, d = Math.hypot(dx, dy, dz);
  if (d <= arm) return { x: q.x, y: q.y, z: q.z };
  const k = arm / d; return { x: sh.x + dx * k, y: sh.y + dy * k, z: sh.z + dz * k };
}

/* ============================================================
   WHO MAY REACH FOR A FREE BALL. Nobody touches a shot on its way to the rim (that is a block, decided at release)
   unless it has dropped below the rim and can no longer go in. Each player waits out their own cooldown after
   letting go of the ball, and nobody reaches through a mouse drag or while the ball is held.
   ============================================================ */
function reachFreeBall(who) {
  if (!P.reachOn || ctl.state !== 'free' || mouse.drag || (rules.on && rules.phase !== 'live')) return false;
  if (track && track.kind === 'shot' && !track.rim && !track.board) {
    const b = ballBody.translation(), v = ballBody.linvel();
    if (!(v.y < 0 && b.y < track.h.y - 0.1)) return false;
  }
  if (typeof rulesMakeKeepOff === 'function' && rulesMakeKeepOff(who)) return false;   // M51: after a make only the team scored on takes the ball
  if (who === 'you') return ctl.cooldown <= 0;
  if (who === 'mate') return P.mateOn && mate.cooldown <= 0 && !(mate.threwT !== undefined && simTime - mate.threwT < 0.15);
  return def.on && !def.ghost && rules.on && simTime - (def.touchT ?? -1e9) >= P.defSecureDelay && !passLeaving();   // the defender goes for loose balls in a game (rules on)
}
// What the reach is for, in words for the log and for a rig choosing a pose.
function reachKindFor(who, b) {
  if (who === 'you' && ctl.incoming && simTime - ctl.incoming.t < 3) {
    const H = goalFor(b.x), d = Math.hypot(H.x - b.x, H.z - b.z);
    return b.vy && d < P.dunkRange ? 'oop' : 'catch';   // caught in the air near the rim
  }
  if (who === 'mate' && mate.receiving) return 'catch';
  if (loose && (loose.src === 'Shot' || loose.src === 'Test shot')) return 'rebound';
  return 'loose';
}

// Where the ball meets the envelope in the next reachLead seconds: flight under gravity, the body carried by its
// own speed. The hands start for the ball that early, so they are there when it arrives.
function reachPredict(b) {
  const p = ballBody.translation(), v = ballBody.linvel(), g = P.gravity, r = P.ballRadius, dt = 1 / 60;
  for (let t = 0; t <= P.reachLead + 1e-9; t += dt) {
    const q = { x: p.x + v.x * t, y: p.y + v.y * t - 0.5 * g * t * t, z: p.z + v.z * t };
    if (q.y < r) return null;
    const bb = { ...b, x: b.x + b.vx * t, z: b.z + b.vz * t, feetY: Math.max(0, b.feetY + b.vy * t - (b.vy ? 0.5 * g * t * t : 0)) };
    const e = reachEnvelope(bb, q);
    if (e.inside && reachHigh(bb, q)) return { t, q, side: e.side };
  }
  return null;
}

// Every physics step (src/loop.js), after the bodies have moved their intent: start, carry and end each reach.
function stepReach(dt) {
  for (const who of ['you', 'mate', 'def']) {
    let r = reaches[who];
    const freeOk = reachFreeBall(who) && !looseOn();
    if (freeOk) {
      const b = reachBody(who), hit = reachPredict(b);
      if (hit) {
        if (!r || !r.free) {
          r = reaches[who] = { kind: reachKindFor(who, b), t0: simTime, w: 0, hands: 'both', free: true };
          log('REACH', reachName(who) + ' reach' + (who === 'you' ? '' : 'es') + ' for ' + REACH_KINDS[r.kind] + ': the ball is in reach ' + (hit.t < 1e-6 ? 'now' : 'in ' + Math.round(hit.t * 1000) + ' ms') + ', ' + hit.q.y.toFixed(2) + ' m high' + (b.vy ? ', in the air' : ''));
        }
        r.target = hit.t < 1e-6 ? ballBody.translation() : hit.q;
        r.w = Math.min(1, r.w + dt / Math.max(1e-3, P.reachHandTime));
        continue;
      }
    }
    if (r && r.free) {                                 // the ball left the reach, or someone else has it
      if (ctl.state === 'free' && r.w > 0) log('REACH', reachName(who) + ' reach' + (who === 'you' ? '' : 'es') + ' came up empty (' + REACH_KINDS[r.kind] + ')');
      if (r.w > 0.001 && r.target) { const rb = reachBody(who); reachFade[who] = { off: { x: r.target.x - rb.x, y: r.target.y - rb.feetY, z: r.target.z - rb.z }, w: r.w, kind: r.kind }; }   // the spot is kept relative to the body, so the hands come down with it, not left behind in the world
      reaches[who] = null;
    }
    const f = reachFade[who]; if (f) { f.w -= dt / REACH_LOWER; if (f.w <= 0 || (reaches[who] && reaches[who].free)) reachFade[who] = null; }
  }
}
const reachName = who => who === 'you' ? 'You' : who === 'mate' ? 'The teammate' : 'The defender';

// The hands have the ball: the reach is up (the hands got there, reachHandTime after it started), the ball is inside
// the envelope and slow enough to hold. A ball coming in faster than reachSecureSpeed is too hot: it hits the hands
// and the body as before. Read by the catch code of each player (handling.js, teammate.js, rules.js) and by the body
// bounce, which leaves a ball the hands have alone.
function reachCanSecure(who) {
  const r = reaches[who];
  if (!r || !r.free || r.w < 1 || !reachFreeBall(who)) return false;
  const b = reachBody(who), q = ballBody.translation(), e = reachEnvelope(b, q);
  if (!e.inside || !reachHigh(b, q)) return false;
  const v = ballBody.linvel(), rel = Math.hypot(v.x - b.vx, v.y - b.vy, v.z - b.vz);
  if (rel > P.reachSecureSpeed) {
    if (!r.hot) { r.hot = true; log('REACH', reachName(who) + ': ball too hot to hold, ' + rel.toFixed(1) + ' m/s against the hands (limit ' + P.reachSecureSpeed.toFixed(1) + ')'); }
    return false;
  }
  return true;
}
// The catch has happened: the reach ends and the log says how. Returns the words for the catch log line.
function reachSecured(who) {
  const r = reaches[who]; reaches[who] = null;
  if (!r) return '';
  const b = reachBody(who), q = ballBody.translation();
  const why = 'hands secured ' + REACH_KINDS[r.kind] + ' ' + (q.y).toFixed(2) + ' m high' + (b.vy ? ' in the air' : '') + ', ' + Math.round((simTime - r.t0) * 1000) + ' ms after reaching';
  return why;
}

/* ============================================================
   REACHES THAT ARE NOT FOR A FREE BALL: a raised arm (block or contest) and a poke. Pokes and blocks keep their
   own rules (pdefense.js, defender.js); they report their hands here so one rig reads every reach the same way.
   ============================================================ */
function reachArmUp(b, side, tip) {
  const sh = reachShoulders(b)[side], arm = reachArm(b);
  return reachClamp(sh, tip, arm);
}

// HAND TARGETS FOR A RIG. who: 'you' | 'mate' | 'def'. Returns { L, R, shoulderL, shoulderR, kind }: L and R are
// { x, y, z, w } palm centres in world metres with a blend weight, or null for the default pose.
function handTargets(who) {
  const b = reachBody(who), sh = reachShoulders(b), arm = reachArm(b), r = P.ballRadius;
  const out = { L: null, R: null, shoulderL: sh.L, shoulderR: sh.R, kind: null };
  const rx = -Math.cos(b.yaw), rz = Math.sin(b.yaw);
  const lh = looseDrawn(who === 'you' ? CTX.att : who === 'mate' ? CTX.off : CTX.dfn, b.x, b.feetY, b.z, b.yaw); if (lh) { Object.assign(out, lh); if (lh.L || lh.R) { out.kind = 'loose'; return out; } }   // M158
  // The shooter's own arms belong to the shot until its clip has played out (src/anim.js, animShotRef): no reaching for the rebound during it, and a reach that
  // is on when it ends comes up over REACH_IN s (drawn only; the game's reach and catch logic is untouched).
  const shotArms = who === 'you' && typeof ANIM !== 'undefined' && ANIM.player && (!!ANIM.player.jref || ANIM.player.exitT > 0);
  if (shotArms) reachShotT = simTime;
  const gate = who === 'you' ? Math.max(0, Math.min(1, (simTime - reachShotT) / REACH_IN)) : 1;
  const rch = shotArms ? null : reaches[who];
  if (rch && rch.free) {
    // both hands on the ball, palms either side of it, ahead of where it is coming in
    const q = rch.target || ballBody.translation(), w = rch.w * gate;
    out.L = { ...reachClamp(sh.L, { x: q.x - rx * r * 0.9, y: q.y, z: q.z - rz * r * 0.9 }, arm), w };
    out.R = { ...reachClamp(sh.R, { x: q.x + rx * r * 0.9, y: q.y, z: q.z + rz * r * 0.9 }, arm), w };
    out.kind = rch.kind; return out;
  }
  const rf = shotArms ? null : reachFade[who];
  if (rf && rf.w > 0) { const q = { x: b.x + rf.off.x, y: b.feetY + rf.off.y, z: b.z + rf.off.z }, w = rf.w * gate; out.L = { ...reachClamp(sh.L, { x: q.x - rx * r * 0.9, y: q.y, z: q.z - rz * r * 0.9 }, arm), w }; out.R = { ...reachClamp(sh.R, { x: q.x + rx * r * 0.9, y: q.y, z: q.z + rz * r * 0.9 }, arm), w }; out.kind = rf.kind; return out; }
  if (who === 'you') {
    const oh = typeof oopHands === 'function' ? oopHands(b, sh, arm) : null;   // an alley-oop finish in the air (src/oop.js)
    if (oh) { out.L = oh.L; out.R = oh.R; out.kind = oh.kind; return out; }
    if (pdef.armUp) { const a = plArmAt(b.x, b.feetY, b.z, b.yaw); out.R = { ...reachArmUp(b, 'R', armRaiseTip(a.a, a.b, armRaiseK('you', true))), w: 1 }; out.kind = 'block'; return out; }
    if (pdef.recoverT > 0 || pdef.pending) { const k = pokeHand(b); out[k.side] = k.hand; out.kind = 'poke'; return out; }
  }
  if (who === 'def' && def.on) {
    const dk = dunkDrawn(def, b.x, b.feetY, b.z, b.yaw, b.h, b.ws); if (dk !== undefined) { if (dk) { out[dk.side] = dk.p; if (dk.o) out[dk.o.side] = dk.o.p; out.kind = 'block'; } return out; }   // M128
    if (defArmUp()) { const a = defArmAt(b.x, b.feetY, b.z, b.yaw); out.R = { ...reachArmUp(b, 'R', armRaiseTip(a.a, a.b, armRaiseK('def', true))), w: 1 }; out.kind = 'block'; return out; }
    if (def.pokeT > 0) {
      const q = ballBody.translation(), e = reachEnvelope(b, q), w = Math.min(1, def.pokeT / Math.max(1e-3, P.defPokeTime));
      out[e.side] = { ...reachClamp(sh[e.side], q, arm), w }; out.kind = 'poke'; return out;
    }
  }
  return out;
}
// Your poking hand: it travels for stealHandTime toward the ball (or where the poke aims if the ball is out of reach),
// stays out while you recover, and comes back.
function pokeHand(b) {
  const s = pdef.pokeSide || 1, side = s > 0 ? 'R' : 'L', sh = reachShoulders(b)[side], arm = reachArm(b);
  const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), rx = -Math.cos(b.yaw), rz = Math.sin(b.yaw);
  const aim = { x: b.x + rx * 0.35 * s + fx * 0.6, y: b.feetY + 0.9, z: b.z + rz * 0.35 * s + fz * 0.6 };
  const bq = ballBody.translation(), toBall = Math.hypot(bq.x - aim.x, bq.z - aim.z) <= P.stealReach;
  const q = reachClamp(sh, toBall ? bq : aim, arm);
  const out = simTime - pdef.pokeT, w = Math.min(1, out / Math.max(1e-3, P.stealHandTime), pdef.recoverT > 0 || pdef.pending ? 1 : 0);
  const back = pdef.pending ? 1 : Math.min(1, pdef.recoverT / Math.max(1e-3, P.stealRecover) * 3);   // eases back in the last third
  return { side, hand: { ...q, w: Math.max(0, Math.min(w, back)) } };
}
// Where a hand marker sits for a reaching player: the reach target blended with where it would be anyway.
function reachHandMarker(who, rest) {
  const t = handTargets(who), h = t.R && t.L ? { x: (t.L.x + t.R.x) / 2, y: (t.L.y + t.R.y) / 2, z: (t.L.z + t.R.z) / 2, w: Math.max(t.L.w, t.R.w) } : t.R || t.L;
  if (!h || !t.kind || t.kind === 'block') return rest;
  return { x: rest.x + (h.x - rest.x) * h.w, y: rest.y + (h.y - rest.y) * h.w, z: rest.z + (h.z - rest.z) * h.w };
}

/* ============================================================
   REBOUND JUMP ASSIST. A jump for a loose ball or a rebound takes off toward where the hands can meet it, the way a
   player reads the ball before leaving the floor. Shared by every jumper: you, a bot (it presses the same Cross) and
   a controlled defender.
   - Outcome first: the ball's flight is looked ahead over the jump's own air time, and the take-off is nudged toward
     the point where the ball comes into the hands' reach (src/reach.js envelope) with the least change of speed.
   - Physically plausible: the push adds at most reboundAssistMax m/s to the take-off, the ball has to be within
     reboundRange of the take-off, and nothing steers in the air (an assisted jump keeps its line with the stick let go).
   - Your input decides (principle 6): a clear stick away from the ball (more than reboundRespect degrees off the
     correction) gets no assist at all. Assist, not override.
   - The rating scales it: rebounding 0 gets 25% of the correction, 99 all of it (times reboundAssist).
   who: 'you' | 'def'; b: reachBody(who); vy: the take-off speed; stick: { x, z, m } world direction and tilt 0..1;
   rating: 0..99. Returns { vx, vz } to take off with, or null (no assist: the jump goes where it would have).
   ============================================================ */
/* THE PLANT BEFORE A JUMP FOR THE BALL (round 3, job 6c, switch reboundPlant; CJ, 22 Dec: "if you're coming in at pace, you'll jump, get the
   rebound, then fly metres past the base line"). A jump kept all of the run, as if nobody ever planted. The feet that push him up also
   stop him: in a two-foot jump off three steps the body comes into the plant at 2.9 to 3.1 m/s and leaves the floor at 1.5 to 1.7
   (Gutierrez-Davila, Campos & Navarro, two landing styles), so the plant leaves him reboundPlantKeep of his run. The dunk's take-off does
   the same (M131, finishPlant). He takes off with the least of his run that still gets his hands to the ball, between that share and all
   of it: a ball he can only reach at full speed he still goes for at full speed. Under realPlantSpeed there is no plant, as everywhere.
   Every body, person or bot. b: { x, z, feetY, h, ws, vx, vz }; vy: the take-off speed. Returns the run he leaves the floor with. Pure. */
const reboundPlantOn = () => P.reboundPlant > 0 && moveReal();
function reboundPlant(b, vy) {
  const sp = Math.hypot(b.vx, b.vz), all = { vx: b.vx, vz: b.vz, k: 1 };
  if (!reboundPlantOn() || sp <= P.realPlantSpeed) return all;
  const p = ballBody.translation(), v = ballBody.linvel(), g = P.gravity, r = P.ballRadius;
  const tUp = vy / g, hop = vy * vy / (2 * g), T = tUp + Math.sqrt(2 * hop / (g * P.fallMultiplier)), arm = reachArm(b) + r, shY = REACH_SHOULDER_Y * b.h, shW = REACH_SHOULDER_W * b.h;
  const least = Math.max(P.reboundPlantKeep, P.realPlantSpeed / sp);
  const meets = (k, edge) => {                                 // do his hands get to the ball on this jump, at this share of his run
    for (let t = P.reachHandTime; t <= T + 1e-9; t += 1 / 60) {
      const y = p.y + v.y * t - 0.5 * g * t * t; if (y < r) return false;
      const feet = b.feetY + (t <= tUp ? vy * t - 0.5 * g * t * t : hop - 0.5 * g * P.fallMultiplier * (t - tUp) ** 2), dy = y - feet - shY;
      if (y - feet < P.reachLow * b.h / PL_REF.h || Math.abs(dy) >= arm) continue;
      if (Math.hypot(p.x + v.x * t - b.x - b.vx * k * t, p.z + v.z * t - b.z - b.vz * k * t) <= Math.sqrt(arm * arm - dy * dy) * 0.8 + edge) return true;
    }
    return false;
  };
  const find = edge => { for (let k = least; ; k = Math.min(1, k + 0.05)) { if (meets(k, edge)) return k; if (k >= 1) return null; } };
  let k = find(0) ?? find(shW);                                // the least of his run that is sure of the ball; failing that, that reaches it at all (reboundAssist's own edge)
  if (k === null) {                                            // out of his reach at any speed: a ball the way he runs he plants for all the same, one behind him is not what he jumps at
    if ((p.x - b.x) * b.vx + (p.z - b.z) * b.vz <= 0) return all;
    k = least;
  }
  return { vx: b.vx * k, vz: b.vz * k, k, far: k > least, v0: sp };   // far: he needs more of his run than the plant leaves
}
function reboundAssist(who, b, vy, stick, rating) {
  if (!P.reboundAssist || !reachFreeBall(who)) return null;
  const g = P.gravity, r = P.ballRadius, p = ballBody.translation(), v = ballBody.linvel();
  const tUp = vy / g, hop = vy * vy / (2 * g), T = tUp + Math.sqrt(2 * hop / (g * P.fallMultiplier));
  const arm = reachArm(b) + r, shW = REACH_SHOULDER_W * b.h;
  let best = null;
  for (let t = 1 / 15; t <= T + 1e-9; t += 1 / 60) {
    const q = { x: p.x + v.x * t, y: p.y + v.y * t - 0.5 * g * t * t, z: p.z + v.z * t };
    if (q.y < r) break;                                        // on the floor by then: a jump is not how to get it
    const feet = b.feetY + (t <= tUp ? vy * t - 0.5 * g * t * t : hop - 0.5 * g * P.fallMultiplier * (t - tUp) ** 2);
    if (q.y - feet < P.reachLow * b.h / PL_REF.h) continue;    // low ball: the waist-high pickup's, not the jump's
    const dy = q.y - (feet + REACH_SHOULDER_Y * b.h);
    if (Math.abs(dy) >= arm) continue;
    // how far out the hands get at that height: the edge decides whether the jump can get there at all, and the push
    // aims well inside it, so a partial assist (a lower rating) still gets the hands there
    const side = Math.sqrt(arm * arm - dy * dy), rEdge = side * 0.8 + shW, rAim = side * 0.4 + shW;
    const ex = q.x - (b.x + b.vx * t), ez = q.z - (b.z + b.vz * t), el = Math.hypot(ex, ez) || 1e-6;
    const dv = Math.max(0, el - rEdge) / t, aim = Math.max(0, el - rAim) / t;
    if (!best || dv < best.dv - 1e-9) best = { t, q, ux: ex / el, uz: ez / el, dv, aim, far: Math.hypot(q.x - b.x, q.z - b.z) };
  }
  const name = reachName(who);
  if (!best) return null;                                      // never in reach on this jump
  if (best.far > P.reboundRange) { log('REACH', name + ' jump: the ball meets the jump ' + best.far.toFixed(2) + ' m away, past the ' + P.reboundRange.toFixed(1) + ' m rebound range, no assist'); return null; }
  if (best.aim < 0.05) return null;                            // already on its line
  if (stick && stick.m > 0.5) {
    const ang = Math.acos(Math.max(-1, Math.min(1, stick.x * best.ux + stick.z * best.uz))) * 180 / Math.PI;
    if (ang > P.reboundRespect) { log('REACH', name + ' jump: the stick points ' + Math.round(ang) + '° away from the ball, no assist (your input decides)'); return null; }
  }
  if (best.dv > P.reboundAssistMax) { log('REACH', name + ' jump: the ball needs ' + best.dv.toFixed(1) + ' m/s more toward it than a take-off can add (' + P.reboundAssistMax.toFixed(1) + '), no assist'); return null; }
  const k = P.reboundAssist * (0.25 + 0.75 * Math.max(0, Math.min(99, rating)) / 99);
  const push = Math.min(P.reboundAssistMax, best.aim * k), out = { vx: b.vx + best.ux * push, vz: b.vz + best.uz * push };
  if (b.planted) {                                             // 6c: the plant has just taken this much off his run (reboundPlant): the push may bend his line, not give it back
    const sp = Math.hypot(b.vx, b.vz) || 1, ux = b.vx / sp, uz = b.vz / sp, room = b.planted.far ? b.planted.v0 - sp : 0, back = Math.max(0, (best.ux * ux + best.uz * uz) * push - room);   // a ball he had to keep more of his run for: up to all of it
    out.vx -= ux * back; out.vz -= uz * back;
  }
  // never faster than the body can run (principle 9): the take-off stays within its top speed
  const top = Math.max(Math.hypot(b.vx, b.vz), who === 'def' ? defTop() : P.sprintSpeed), os = Math.hypot(out.vx, out.vz);
  if (os > top) { out.vx *= top / os; out.vz *= top / os; }
  log('REACH', name + ' jump toward the ball: take-off ' + Math.hypot(b.vx, b.vz).toFixed(2) + ' -> ' + Math.hypot(out.vx, out.vz).toFixed(2) + ' m/s, pushed ' + push.toFixed(2) + ' m/s toward it (' + Math.round(k * 100) + '% at rebounding ' + rating + '; ' + best.dv.toFixed(2) + ' m/s gets the fingertips there), the ball ' + best.q.y.toFixed(2) + ' m high ' + Math.round(best.t * 1000) + ' ms after take-off');
  return out;
}
