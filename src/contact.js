// contact.js: Body-on-body contact (box-outs, post-ups, drives into a set defender). Every body is a mass with legs:
// two bodies that touch move together along the line between them, and each pushes toward the speed it wants with a
// force capped by its weight, strength and stance. Nothing is canned: a heavier, stronger, lower player moves the other
// one; a lighter one gets moved. The same numbers decide a box-out, a backdown and a drive that is absorbed.
//
// THE MODEL, for two touching bodies A and B, n the unit line from A to B (on the floor):
//   - IMPACT: on the first step of contact the pair takes the momentum-weighted speed along n. A set body's feet take
//     part of the hit (it counts as brace extra body weights), so a driver into a set big mostly stops, and a driver into
//     a backpedalling guard carries them.
//   - PUSH: after that the pair moves along n at one speed v. Each body's legs push toward the speed it wants (its
//     stick, its guard spot, its bot) with force m (want - v) / pushTau, never more than its most force:
//       weight x g x (pushBase + pushStrength x strength / 99) x stance
//     where stance is 1 set (square, defending, protecting the ball, shooting), pushJog jogging or open, pushSprint
//     sprinting and pushAir in the air. v changes by the sum of both forces over both masses.
//   - SEPARATION: contact only pushes, never pulls. When either body wants to leave faster than the other follows, the
//     contact ends.
//   - Sideways (across n) each body moves as it wants, so a driver who meets a set shoulder slides off it: redirected,
//     not stopped dead.
// LEANS: a defender boxing out sits back into the opponent at boxSit, and a post defender leans into a handler backing
// in at postHold. Those are wants like any other: strength and weight decide whether they hold.
// PUSH FOULS: a body moved faster than pushFoulSpeed against its own want, for pushFoulTime, by a body pushing into it,
// was shoved: the shover is called for a push (src/rules.js rulesFoul), a loose ball foul when nobody has the ball.
// Every contact, its forces and who gave ground are CONTACT lines in the session log (design principle 8).
'use strict';

const CONTACT_GAP = 0.045;                       // m beyond two body radii that still counts as touching (controller skin)
const contact = { pairs: {}, wish: {} };
const contactLive = () => P.contactOn;

// The bodies that can touch: you, the defender, and the teammate while it walks on its own (not following a catch plan
// or a friend online, which own its path).
function contactBodies() {
  const out = [];
  const p = playerBody.translation();
  out.push({ who: 'you', x: p.x, z: p.z, feet: p.y - PLFEET, vx: pl.vx, vz: pl.vz, m: P.plWeight, str: P.rateStrength, k: contactStance('you') });
  if (def.on && !def.ghost) { const t = defBody.translation(); out.push({ who: 'def', x: t.x, z: t.z, feet: t.y - FEET, vx: def.vx, vz: def.vz, m: P.defWeight, str: P.defStrength, k: contactStance('def') }); }
  if (P.mateOn && !mate.receiving && !(typeof netDrivesMate === 'function' && netDrivesMate()))
    out.push({ who: 'mate', x: mate.x, z: mate.z, feet: 0, vx: mate.vx, vz: mate.vz, m: P.mateWeight, str: P.mateStrength, k: contactStance('mate') });
  return out;
}
// Stance share of the most push force: set and low pushes hardest, upright and moving less, in the air nothing.
function contactStance(who) {
  if (who === 'you') {
    if (!pl.grounded) return P.pushAir;
    if (ctl.pending && ctl.pending.kind === 'shot') return 1;
    const m = stance.mode;
    return m === 'sprint' ? P.pushSprint : m === 'jog' ? P.pushJog : 1;
  }
  if (who === 'def') {
    if (!def.grounded) return P.pushAir;
    return def.stance === 'open' || Math.hypot(def.vx, def.vz) > 0.8 * Math.max(1, P.defSpeed) ? P.pushJog : 1;
  }
  return Math.hypot(mate.vx, mate.vz) > 1 ? P.pushJog : 1;
}
const contactForce = b => b.m * P.gravity * (P.pushBase + P.pushStrength * b.str / 99) * b.k;
// How set a body is when it is hit (0..1): on its feet, in a strong stance, and not moving much.
const contactSet = b => b.k * Math.max(0, 1 - Math.hypot(b.vx, b.vz) / 3);

// Each mover reports the velocity it wants this step (before contact), for the next step's push.
function contactWant(who, vx, vz) { contact.wish[who] = { x: vx, z: vz }; }
// Each mover asks what its velocity is: the wanted one, with the part along every live contact replaced by the pair's.
function contactVel(who, vx, vz) {
  if (!contactLive()) return { vx, vz };
  for (const k in contact.pairs) {
    const c = contact.pairs[k]; if (!c.on) continue;
    if (c.a !== who && c.b !== who) continue;
    const along = vx * c.nx + vz * c.nz;
    // only ever slows a body into the other or carries it away: never pulls it back into contact
    const next = c.a === who ? Math.min(along, c.v) : Math.max(along, c.v);
    vx += (next - along) * c.nx; vz += (next - along) * c.nz;
  }
  return { vx, vz };
}

// After a mover's controller has moved it: a body in a live contact keeps the pair's speed along it even if the other
// body had not yet moved out of its way this step (the movers go one after the other), so a hit is not lost to the order.
function contactKeep(who, vx, vz) {
  if (!contactLive()) return { vx, vz };
  for (const k in contact.pairs) {
    const c = contact.pairs[k]; if (!c.on || (c.a !== who && c.b !== who)) continue;
    const along = vx * c.nx + vz * c.nz; vx += (c.v - along) * c.nx; vz += (c.v - along) * c.nz;
  }
  return { vx, vz };
}
// The lean of one body into the other along the contact (m/s added to what it wants): box-outs and post defence.
function contactLean(b, o) {
  if (b.who !== 'def') return 0;
  if (def.boxing && def.boxing === o.who) return P.boxSit;
  if (def.posting && def.posting === o.who) return P.postHold;
  return 0;
}

// Once a physics step, before anyone moves (src/loop.js): find touching pairs and work out how they move together.
function stepContact(dt) {
  if (!contactLive()) { contact.pairs = {}; return; }
  const bodies = contactBodies(), seen = {};
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    const A = bodies[i], B = bodies[j], key = A.who + '|' + B.who; seen[key] = true;
    const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz);
    let c = contact.pairs[key] || (contact.pairs[key] = { a: A.who, b: B.who, on: false, v: 0, nx: 1, nz: 0, shove: 0, gave: 0, t0: 0 });
    const touch = d < 2 * PR + CONTACT_GAP * (c.on ? 2 : 1) && d > 1e-6 && Math.abs(A.feet - B.feet) < 1;
    if (!touch) { if (c.on) contactEnd(c, A, B, 'apart'); continue; }
    const nx = dx / d, nz = dz / d; c.nx = nx; c.nz = nz;
    const wa = contact.wish[A.who] || { x: A.vx, z: A.vz }, wb = contact.wish[B.who] || { x: B.vx, z: B.vz };
    const wA = wa.x * nx + wa.z * nz + contactLean(A, B), wB = wb.x * nx + wb.z * nz - contactLean(B, A);   // + is along n (A toward B)
    const vA = A.vx * nx + A.vz * nz, vB = B.vx * nx + B.vz * nz;
    const FA = contactForce(A), FB = contactForce(B);
    if (!c.on) {
      if (vA - vB < 0.05 && wA - wB <= 0.05) continue;          // touching but neither is coming in: nothing to solve
      const mA = A.m * (1 + P.brace * contactSet(A)), mB = B.m * (1 + P.brace * contactSet(B));
      c.on = true; c.v = (mA * vA + mB * vB) / (mA + mB); c.shove = 0; c.gave = 0; c.t0 = simTime;
      if (vA - vB > 0.5 || simTime - (c.tEnd ?? -1e9) > 0.5) log('CONTACT', cap(whoName(A.who)) + ' and ' + whoName(B.who) + ' meet: ' + contactDesc(A, FA) + ' at ' + vA.toFixed(2) + ' m/s in, ' + contactDesc(B, FB) + ' at ' + (-vB).toFixed(2) +
        ' m/s in. They move together at ' + c.v.toFixed(2) + ' m/s toward ' + (c.v >= 0 ? whoName(B.who) : whoName(A.who)) + ' (set: ' + contactSet(A).toFixed(2) + ' and ' + contactSet(B).toFixed(2) + ')');
    }
    const fA = Math.max(-FA, Math.min(FA, A.m * (wA - c.v) / P.pushTau)), fB = Math.max(-FB, Math.min(FB, B.m * (wB - c.v) / P.pushTau));
    if (fA / A.m < fB / B.m - 1e-6) { contactEnd(c, A, B, 'one stepped off'); continue; }   // A would fall behind B: they separate
    c.v += (fA + fB) / (A.m + B.m) * dt; c.fA = fA; c.fB = fB; c.wA = wA; c.wB = wB;
    c.gave += c.v * dt;
    contactPushFoul(c, A, B, dt);
  }
  for (const k in contact.pairs) if (!seen[k]) delete contact.pairs[k];
}
const contactDesc = (b, F) => whoName(b.who) + ' (' + b.m.toFixed(0) + ' kg, strength ' + b.str + ', stance ' + b.k.toFixed(2) + ', up to ' + F.toFixed(0) + ' N)';
function contactEnd(c, A, B, why) {
  c.on = false; c.tEnd = simTime;
  const dur = simTime - c.t0;
  if (dur > 0.4 || Math.abs(c.gave) > 0.25) log('CONTACT', cap(whoName(A.who)) + ' and ' + whoName(B.who) + ' part (' + why + ') after ' + (dur * 1000).toFixed(0) + ' ms: ' +
    (Math.abs(c.gave) < 0.05 ? 'nobody gave ground' : (c.gave > 0 ? whoName(B.who) : whoName(A.who)) + ' gave ' + Math.abs(c.gave).toFixed(2) + ' m'));
}

// PUSH FOUL: one body moved faster than pushFoulSpeed against its own want, by the other pushing into it, for
// pushFoulTime. Gradual backdowns and box-outs that hold (well under a metre a second) are legal.
function contactPushFoul(c, A, B, dt) {
  // who is shoving whom: v > 0 moves B away from A, v < 0 moves A away from B
  const byA = c.v > 0, shover = byA ? A : B, victim = byA ? B : A;
  const speed = Math.abs(c.v), resist = byA ? c.wB < c.v - 0.3 : c.wA > c.v + 0.3, pushing = byA ? c.fA > 0 : c.fB < 0;
  if (speed > P.pushFoulSpeed && resist && pushing) c.shove += dt; else c.shove = 0;
  if (c.shove < P.pushFoulTime || !foulsOn()) return;
  if ((shover.who === 'def') === (victim.who === 'def')) return;   // teammates bump, nobody calls it
  c.shove = -1e9;                                                    // once per contact
  const name = whoName(shover.who), vn = whoName(victim.who), at = { x: victim.x, z: victim.z };
  const why = name + ' pushed ' + vn + ' back at ' + speed.toFixed(2) + ' m/s for ' + (P.pushFoulTime * 1000).toFixed(0) + ' ms (over ' + P.pushFoulSpeed.toFixed(2) + ') against ' + vn + '\'s own ' +
    ((byA ? c.wB : -c.wA)).toFixed(2) + ' m/s; ' + Math.abs(byA ? c.fA : c.fB).toFixed(0) + ' N against ' + Math.abs(byA ? c.fB : c.fA).toFixed(0) + ' N';
  if (ctl.state === 'free' && !(victim.who === 'you' && inShotAct())) {
    log('FOUL', 'Push chasing a loose ball: ' + why + ': LOOSE BALL FOUL on ' + name);
    return rulesFoul(shover.who === 'def' ? { by: 'def', on: victim.who, kind: 'loose ball', at } : { by: shover.who, on: 'def', kind: 'loose ball', loose: true, at });
  }
  if (shover.who === 'def') {
    const shooting = victim.who === 'you' && inShotAct();
    log('FOUL', 'Push: ' + why + ': ' + (shooting ? 'SHOOTING' : 'PUSHING') + ' FOUL on ' + name);
    return rulesFoul({ by: 'def', on: victim.who, kind: shooting ? 'shooting' : 'pushing', shooting, at });
  }
  log('FOUL', 'Push-off: ' + why + ': OFFENSIVE FOUL on ' + name);
  rulesFoul({ by: shover.who, on: 'def', kind: 'offensive', offensive: true, at });
}

/* ============================================================
   BOX-OUTS AND POST DEFENCE (where the defender wants to be)
   ============================================================ */
// The rebound fight is on: a shot in the air that has not yet hit the rim or board. Rules games only. Once it comes off,
// the seal has done its work and the defender goes for the ball (src/rules.js rulesDefChase).
function boxOutPhase() {
  if (!P.boxOut || !rules.on || rules.phase !== 'live' || ctl.state !== 'free' || !def.on || def.ghost) return null;
  if (track && track.kind === 'shot' && !track.rim && !track.board) return { H: track.h };
  return null;
}
// Where the defender seals: touching the nearest opponent within boxRange who is a threat for the rebound (coming at the
// rim, or already within boxZone of it), on their side toward the rim. null: no box-out (no shot, nobody close or
// coming, or the opponent still in the air from the shot). A shooter who stays out is left alone: the defender plays
// the ball from its guard spot instead of pinning itself far from the rim.
function boxOutSpot(t) {
  const ph = boxOutPhase(); if (!ph) return null;
  let best = null;
  for (const o of foulBodies()) {
    if (!o.grounded) continue;
    const d = Math.hypot(o.x - t.x, o.z - t.z), dr = Math.hypot(ph.H.x - o.x, ph.H.z - o.z);
    const coming = (o.vx * (ph.H.x - o.x) + o.vz * (ph.H.z - o.z)) / (dr || 1);
    if (d > P.boxRange || dr < 0.9 || (dr > P.boxZone && coming < 1 && def.boxing !== o.who)) continue;
    if (!best || d < best.d) best = { o, d, dr };
  }
  if (!best) return null;
  const { o, dr } = best, ux = (ph.H.x - o.x) / dr, uz = (ph.H.z - o.z) / dr, gap = 2 * PR + 0.01;
  // a step sideways is read defReaction late (like its guarding), so a quick spin off the seal can beat it
  const lat = -o.vx * uz + o.vz * ux, sx = o.x - uz * lat * P.defReaction, sz = o.z + ux * lat * P.defReaction;
  // side: how far the defender already is on the rim side of them (m); from beside them on it goes straight to the seal
  return { who: o.who, x: sx + ux * gap, z: sz + uz * gap, H: ph.H, ux, uz, side: (t.x - o.x) * ux + (t.z - o.z) * uz };
}
// Each step (src/defender.js): is the defender boxing someone out now (goal side of them and close), or playing a
// post-up chest to back? Sets def.boxing / def.posting to who, for the lean and the facing.
function boxOutUpdate(t) {
  const was = def.boxing, wasP = def.posting;
  const s = boxOutSpot(t);
  def.boxing = null; def.posting = null;
  if (s) {
    const o = s.who === 'you' ? playerBody.translation() : { x: mate.x, z: mate.z }, rx = t.x - o.x, rz = t.z - o.z;
    if (Math.hypot(rx, rz) < 2 * PR + 0.35 && rx * s.ux + rz * s.uz > 0.3) { def.boxing = s.who; def.boxH = s.H; }
  }
  const post = postUpBy();
  if (!def.boxing && post) { const o = playerBody.translation(); if (Math.hypot(t.x - o.x, t.z - o.z) < 2 * PR + 0.35) def.posting = post; }
  if (def.boxing !== was) log('CONTACT', def.boxing ? 'Defender boxes out ' + whoName(def.boxing) + ': back to them, facing the rim, sitting into them at ' + P.boxSit.toFixed(2) + ' m/s' : 'Defender lets go of the box-out' + (track && track.rim ? ' and goes for the ball' : ''));
  if (def.posting !== wasP) log('CONTACT', def.posting ? 'Post-up: the defender plays ' + whoName(def.posting) + ' chest to back, holding at ' + P.postHold.toFixed(2) + ' m/s' : 'Post-up over');
}
// A post-up: you have the ball, protecting it (L2) with your back or shoulder to the defender, within postRange of the
// rim you attack. Returns 'you' or null.
// It starts once you have backed in close (within a metre, centre to centre): a protect stance at a distance is not a post-up.
function postUpBy() {
  if (!(ctl.state === 'held' || ctl.state === 'dribble') || stance.mode !== 'protect' || !def.on) return null;
  const p = playerBody.translation(), t = defBody.translation(), H = rules.on ? attacks(roles.pl) : goalFor(p.x);
  const near = Math.hypot(t.x - p.x, t.z - p.z) < (def.posting ? 1.4 : 1.0);
  return near && Math.hypot(H.x - p.x, H.z - p.z) < P.postRange ? 'you' : null;
}
// MEETING THE BODY: going for a seal, the defender comes into the opponent at no more than sealSpeed once within
// 1.2 m (it meets them and holds; running into them would be its foul). Velocity in, velocity out.
function sealLimit(t, who, vx, vz) {
  const o = who === 'mate' ? { x: mate.x, z: mate.z } : playerBody.translation(), dx = o.x - t.x, dz = o.z - t.z, d = Math.hypot(dx, dz);
  if (d > 1.2 || d < 1e-6) return { vx, vz };
  const into = (vx * dx + vz * dz) / d;
  if (into <= P.sealSpeed) return { vx, vz };
  return { vx: vx - (into - P.sealSpeed) * dx / d, vz: vz - (into - P.sealSpeed) * dz / d };
}
// Where a post defender stands: chest to the handler's back, on the line to the rim.
function postSpot(h) {
  if (!postUpBy()) return null;
  const H = rules.on ? attacks(roles.pl) : goalFor(h.x), dx = H.x - h.x, dz = H.z - h.z, d = Math.hypot(dx, dz) || 1, gap = 2 * PR + 0.01;
  return { x: h.x + dx / d * gap, z: h.z + dz / d * gap };
}
