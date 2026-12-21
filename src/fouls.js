// fouls.js: Fouls judged from the physics, and free throws (issue #4). Rules on only: free play calls nothing.
//
// BODY CONTACT: every time an offensive player's body (you, or the teammate) first touches the defender's, the
// contact is judged from what the two bodies did in the step before they met:
//   - how hard: the closing speed along the line between them. Under foulMinClose it is incidental: no call.
//   - who moved into whom: each body's speed toward the other.
//   - legal guarding position: the defender on the floor, facing the player (within foulFaceAngle), not moving
//     toward them faster than foulSetSpeed, outside the restricted area, and all of that for foulSetTime (and, for
//     a player in the air, since before they left the floor). A legal defender who is run into draws a charge
//     (an offensive foul); anything else is a blocking foul on the defender, a shooting foul if you were shooting.
// REACH-IN: a defender's poke that lands while your hand is on the ball hits the hand, not the ball. With the rules
// on the defender reads the dribble defReaction late, so a quick dribble makes it mistime the swipe.
// No dice anywhere: the same play always gets the same call. Every decision is a FOUL line in the session log, and
// the call itself (fouls, bonus, free throws, foul-outs) is a RULES line from src/rules.js.
'use strict';

const newFouls = () => ({ touching: {}, setSince: -1, prev: null });
let fouls = newFouls();   // the defender's: src/players.js binds it
const foulsOn = () => rules.on && rules.phase === 'live' && P.foulsOn && def.on && !def.ghost;

// LEGAL GUARDING POSITION of the defender at t against a player at o, the defender moving at dv. why: what is not legal.
function defGuardState(o, t, dv) {
  const dx = o.x - t.x, dz = o.z - t.z, d = Math.hypot(dx, dz) || 1e-6, nx = dx / d, nz = dz / d;
  const face = angDeg(Math.atan2(dx, dz) - def.yaw), into = dv.x * nx + dv.z * nz;
  const H = attacks(teamOf(o.who)), ra = Math.hypot(t.x - H.x, t.z - H.z);
  // VERTICALITY: a defender in the air keeps a legal position as long as it went up, not into the player (at most foulJumpSpeed toward them: the block lunge)
  // (in the restricted area too: verticality is legal there, only a charge can't be drawn on the floor)
  const why = !def.grounded ? (into > P.foulJumpSpeed ? 'jumped into the ' + (o.who === 'you' ? 'player' : 'teammate') + ' at ' + into.toFixed(2) + ' m/s' : null) :
    face > P.foulFaceAngle ? 'turned ' + face.toFixed(0) + '° away' :
    into > P.foulSetSpeed ? 'moving into the ' + (o.who === 'you' ? 'player' : 'teammate') + ' at ' + into.toFixed(2) + ' m/s' :
    ra < P.restrictedArea ? 'in the restricted area (' + ra.toFixed(2) + ' m from the rim)' : null;
  return { legal: !why, why, face, into };
}
const defGuardInRA = (o, t) => { const H = attacks(teamOf(o.who)); return Math.hypot(t.x - H.x, t.z - H.z) < P.restrictedArea; };
// The offensive bodies the defender can run into: you, and the teammate while it is on the floor.
function foulBodies() {
  const p = playerBody.translation(), out = [{ who: 'you', x: p.x, z: p.z, feetY: p.y - PLFEET, vx: pl.vx, vz: pl.vz, grounded: pl.grounded, takeoff: pl.takeoff ?? -1e9 }];
  if (P.mateOn) out.push({ who: 'mate', x: mate.x, z: mate.z, feetY: 0, vx: mate.vx, vz: mate.vz, grounded: true, takeoff: -1e9 });
  return out;
}
// In the act of shooting: loading a shot (or a dunk or layup), or still in the air after letting one go.
function inShotAct() {
  if (ctl.pending && ctl.pending.kind === 'shot') return true;
  if (ctl.pending && ctl.pending.fromShot) return false;   // M130: he is passing now
  if (pl.finGather) return true;                  // the gather's two steps are the start of a dunk or layup (src/finishing.js)
  const lr = ctl.lastRelease;
  return !pl.grounded && !!lr && lr.kind === 'shot' && lr.t >= (pl.takeoff ?? 1e9) - 1e-9;
}

// Called every physics step after the bodies have moved (src/loop.js).
function stepFouls() {
  const t = defBody.translation(), dv = { x: def.vx, z: def.vz }, bodies = foulBodies();
  const prev = fouls.prev; fouls.prev = { dv, v: Object.fromEntries(bodies.map(o => [o.who, { x: o.vx, z: o.vz }])) };
  if (!foulsOn()) { fouls.touching = {}; fouls.setSince = -1; return; }
  for (const o of bodies) {
    const d = Math.hypot(o.x - t.x, o.z - t.z), touch = d < 2 * PR + P.foulTouch && Math.abs(o.feetY - (t.y - FEET)) < 1;
    if (!touch) { fouls.touching[o.who] = false; continue; }
    if (fouls.touching[o.who]) continue;
    fouls.touching[o.who] = true;
    judgeContact(o, t, d, prev ? prev.dv : dv, prev && prev.v[o.who] ? prev.v[o.who] : { x: o.vx, z: o.vz });
    if (rules.phase !== 'live') return;
  }
  // the guarding position is tracked against the ball handler (or you), after the contact was judged on the old one
  const h = ctl.state === 'mate' ? bodies.find(o => o.who === 'mate') : bodies[0];
  const g = h ? defGuardState(h, t, dv) : { legal: false };
  if (!g.legal) fouls.setSince = -1; else if (fouls.setSince < 0) fouls.setSince = simTime;
}

// One contact, judged on the velocities of the step before the bodies met (the controllers stop both at the touch).
function judgeContact(o, t, d, dv, ov) {
  const nx = (o.x - t.x) / (d || 1e-6), nz = (o.z - t.z) / (d || 1e-6);
  const offInto = -(ov.x * nx + ov.z * nz), defInto = dv.x * nx + dv.z * nz, close = offInto + defInto;
  const name = whoName(o.who), dn = whoName('def'), f2 = x => x.toFixed(2);
  const speeds = 'closing ' + f2(close) + ' m/s (' + name + ' ' + f2(offInto) + ' in, ' + dn + ' ' + f2(defInto) + ' in)';
  if (close < P.foulMinClose) { if (close > 0.3) log('FOUL', 'Contact, ' + name + ' and ' + dn + ': ' + speeds + ', under ' + f2(P.foulMinClose) + ' m/s: incidental, no call'); return; }
  const g = defGuardState(o, t, dv), setFor = fouls.setSince >= 0 ? simTime - fouls.setSince : 0;
  const guarding = ctl.state === 'mate' ? o.who === 'mate' : o.who === 'you';   // the position is tracked on the player it guards
  const why = g.why || (!guarding ? 'not guarding the ' + (o.who === 'you' ? 'player' : 'teammate') + ' it met' :
    setFor < P.foulSetTime ? 'set only ' + (setFor * 1000).toFixed(0) + ' ms (needs ' + (P.foulSetTime * 1000).toFixed(0) + ')' :
    !o.grounded && fouls.setSince > o.takeoff ? 'set ' + ((fouls.setSince - o.takeoff) * 1000).toFixed(0) + ' ms after the shooter left the floor' : null);
  const hasBall = o.who === 'you' ? ctl.state === 'held' || ctl.state === 'dribble' || !!ctl.pending : ctl.state === 'mate';
  const shooting = o.who === 'you' && inShotAct(), at = { x: o.x, z: o.z };
  // a BUMP: whoever moved in did it at no more than foulBumpSpeed (a walk or a jog): the bodies push back on each other
  // and nobody gets through, but there is no whistle (a back-down, a box-out, a handler leaning on a set defender)
  const bump = (by, into) => { if (into > P.foulBumpSpeed) return false; log('FOUL', 'Contact, ' + name + ' and ' + dn + ': ' + speeds + ', ' + by + ' moved in at ' + f2(into) + ' m/s, no more than ' + f2(P.foulBumpSpeed) + ': a legal bump, no call'); return true; };
  // LOOSE BALL (a rebound, a poke, a stray pass): nobody is guarding anybody, so whoever moved into the other more fouled
  if (ctl.state === 'free' && !shooting) {
    const byYou = offInto >= defInto;
    if (bump(byYou ? name : dn, Math.max(offInto, defInto))) return;
    log('FOUL', 'Contact chasing a loose ball, ' + name + ' and ' + dn + ': ' + speeds + ': ' + (byYou ? name : dn) + ' moved into the other more: LOOSE BALL FOUL on ' + (byYou ? name : dn));
    return rulesFoul(byYou ? { by: o.who, on: 'def', kind: 'loose ball', loose: true, at } : { by: 'def', on: o.who, kind: 'loose ball', at });
  }
  // backing off or sliding away with its back or side turned, and run into from behind: the runner fouled
  if (g.why && g.face > P.foulFaceAngle && g.into <= P.foulSetSpeed && defInto <= P.foulSetSpeed && offInto > defInto && g.why.startsWith('turned') && !(defGuardInRA(o, t))) {
    if (bump(name, offInto)) return;
    log('FOUL', 'Contact, ' + name + ' into ' + dn + ' from behind: ' + speeds + '. ' + cap(dn) + ' was turned ' + g.face.toFixed(0) + '° away and not moving in: OFFENSIVE FOUL');
    return rulesFoul({ by: o.who, on: 'def', kind: hasBall ? 'charge' : 'offensive', offensive: true, at });
  }
  if (!g.why && !def.grounded && !(ctl.state === 'free' && !shooting)) {   // went up, not into the player: verticality, play on (set time doesn't apply)
    log('FOUL', 'Contact, ' + name + ' into ' + dn + ' in the air: ' + speeds + '. ' + cap(dn) + ' went up within ' + f2(P.foulJumpSpeed) + ' m/s toward the player (verticality): no call');
    return;
  }
  if (!why) {
    if (bump(name, offInto)) return;
    log('FOUL', 'Contact, ' + name + ' into ' + dn + ': ' + speeds + '. ' + cap(dn) + ' in a legal guarding position: facing ' + g.face.toFixed(0) + '°, set ' + (setFor * 1000).toFixed(0) + ' ms: ' + (hasBall ? 'CHARGE' : 'OFFENSIVE FOUL'));
    return rulesFoul({ by: o.who, on: 'def', kind: hasBall ? 'charge' : 'offensive', offensive: true, at });
  }
  const kind = shooting ? 'shooting' : 'blocking';
  if (!shooting && bump(dn, defInto)) return;   // a shooter can't brace for it: an unset defender moving in still fouls
  log('FOUL', 'Contact, ' + dn + ' and ' + name + ': ' + speeds + '. ' + cap(dn) + ' not in a legal guarding position (' + why + '): ' + kind.toUpperCase() + ' FOUL on ' + dn);
  rulesFoul({ by: 'def', on: o.who, kind, shooting, at });
}

// HAND FOUL: at the release the contesting hand is within foulHandArm of the ball as it leaves (the defender's body
// within arm's length of the release point, as the contest model measures it) and the ball's path misses the hand (no
// block). A defender who held a legal guarding position for foulSetTime before the shooter left the floor and went
// straight up walled up: verticality, legal however close. One who got there late (a closeout flying in, a help
// defender arriving at the rim, reaching from a bad position) came down on the shooter's arm: a shooting foul.
function foulOnTheArm(from) {
  const dh = def.contestDh; def.contestDh = null;
  if (!foulsOn() || P.foulHandArm <= 0 || dh == null || dh >= P.foulHandArm) return;
  const up = pl.grounded ? simTime : (pl.takeoff ?? simTime), setFor = fouls.setSince >= 0 ? up - fouls.setSince : -1;
  if (setFor >= P.foulSetTime) { log('FOUL', 'Hand ' + dh.toFixed(2) + ' m from the release, but the defender was set ' + (setFor * 1000).toFixed(0) + ' ms before the shooter went up and went straight up: verticality, no call'); return; }
  const p = playerBody.translation();
  log('FOUL', 'Hand on the shooter: the contest hand was ' + dh.toFixed(2) + ' m from the release (under ' + P.foulHandArm.toFixed(2) + ') and missed the ball, from a defender ' + (setFor < 0 ? 'not in a legal guarding position' : 'set only ' + (setFor * 1000).toFixed(0) + ' ms before the shooter went up') + ': SHOOTING FOUL on ' + whoName('def'));
  rulesFoul({ by: 'def', on: 'you', kind: 'shooting', shooting: true, at: { x: p.x, z: p.z } });
}

// PATHING with fouls on: a defender whose straight line to where it is going passes through an offensive player's body
// would run into them (a blocking foul), so it heads for a point beside them instead, on the side it is already on.
function defAvoid(t, g, except) {
  if (!foulsOn()) return g;
  const ax = g.x - t.x, az = g.z - t.z, L = Math.hypot(ax, az); if (L < 1e-6) return g;
  const ux = ax / L, uz = az / L, R = 2 * PR + P.foulTouch + P.defAvoidGap;
  for (const o of foulBodies()) {
    if (o.who === except) continue;                // the body it means to meet (a box-out)
    const ox = o.x - t.x, oz = o.z - t.z, along = ox * ux + oz * uz, side = ox * uz - oz * ux;   // side: + when the body is to the right of the line
    if (along <= 0 || along >= L + R || Math.abs(side) >= R) continue;
    const s = side >= 0 ? -1 : 1;                 // pass on the left of a body to the right, and the other way
    const w = { x: o.x + uz * s * R * 1.05, z: o.z - ux * s * R * 1.05 };
    if (!defAvoid.on) log('FOUL', 'Defender goes round ' + whoName(o.who) + ' instead of through (' + Math.abs(side).toFixed(2) + ' m off its line)');
    defAvoid.on = true;
    return w;
  }
  defAvoid.on = false;
  return g;
}

// The defender's poke is due (src/defender.js). With fouls on it reads the dribble as it saw it defReaction ago and
// waits while that ball was in your hand. Returns 'wait', 'reach' (a reach-in was called) or 'poke' (go ahead).
function defPokeCall(man = null) {   // man (M126): another defender than the one on the ball
  if (!foulsOn() || P.reachInHand <= 0 || ctl.state !== 'dribble') return 'poke';
  const seen = defSeen();
  if (seen.bh != null && seen.bh < P.reachInHand) return 'wait';
  const now = ballHandDist();
  if (now == null || now >= P.reachInHand) return 'poke';
  log('FOUL', (man ? man.name : 'Defender') + '\'s poke mistimed: it saw the ball ' + f2c(seen.bh) + ' m from the handler\'s hand ' + (P.defReaction * 1000).toFixed(0) + ' ms ago, but the swipe landed with the ball ' + now.toFixed(2) + ' m from the hand (under ' + P.reachInHand.toFixed(2) + '): REACH-IN');
  rulesFoul({ by: man ? 'help' : 'def', man, on: 'you', kind: 'reach-in', at: (({ x, z }) => ({ x, z }))(playerBody.translation()) });
  return 'reach';
}
const f2c = x => x == null ? '-' : x.toFixed(2);
// How far the ball is from your dribble hand (m), or null when you are not dribbling.
function ballHandDist() {
  if (ctl.state !== 'dribble') return null;
  const b = ballBody.translation(), h = plAnchor(playerDribbleAnchor(), playerBody.translation(), pl.yaw);
  return Math.hypot(b.x - h.x, b.y - h.y, b.z - h.z);
}

/* ============================================================
   FREE THROWS: you at the line with the ball, everyone else on
   the lane, the clocks stopped. Shoot with the normal shot meter;
   the shot stats read it like any other shot, uncontested.
   ============================================================ */
const FT_DIST = 4.225;   // m from the rim centre to the free-throw line (4.57 m from the board)
function ftSetup() {
  const F = rules.ft, H = attacks(F.team), at = { x: H.x - H.s * FT_DIST, z: 0 };
  if (roles.pl !== F.team) rolesSwap(F.team);   // the shooter is on the ball handler's body
  rulesPlaceYou(at, H, 'Free throw');
  if (def.on) {
    defSetOn(true, true);
    const dx = H.x - H.s * 2.0, dz = 1.95;
    defBody.setTranslation({ x: dx, y: FEET, z: dz }, true); defBody.setNextKinematicTranslation({ x: dx, y: FEET, z: dz });
    Object.assign(def, { px: dx, pz: dz, vx: 0, vz: 0, yaw: Math.atan2(at.x - dx, at.z - dz) }); def.pyaw = def.yaw;
  }
  if (P.mateOn) { const mx = H.x - H.s * 2.0, mz = -1.95; Object.assign(mate, { x: mx, z: mz, px: mx, pz: mz, wx: mx, wz: mz, vx: 0, vz: 0, wait: 3, receiving: false, plan: null, callT: -1, cooldown: 3 }); }
  if (typeof snapPrev === 'function') snapPrev();
  const n = F.total - F.left + 1;
  rulesSay('Free throw ' + n + ' of ' + F.total + ' for ' + TEAM_NAME[F.team].toLowerCase() + (F.who === 'mate' ? ' (the teammate was fouled; you shoot it)' : '') + ' after ' + F.why + '. ' + scoreText(), 'Free throw ' + n + ' of ' + F.total);
}
