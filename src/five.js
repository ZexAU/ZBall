// five.js: 5v5, first cut (M33; switch P.fiveOn, team size 5). Ten seats: the first four are today's players (H1, A1, H2, A2 in
// src/players.js, made at load, in the same order as always, so 1v1 and 2v2 play exactly as before); the six more are made here
// the first time 5v5 is put on, each with their own body (playerBodyAt, playerColMake: their own size with ownCapsule), kit, rig
// and meshes. The matchup table (p.guard, read by guardOf) pairs seat n of each team.
//
// Who plays what: the ball handler, their guard, one off-ball attacker and their help defender play today's 2v2 code
// unchanged (CTX.att, dfn, off, help). The other six play the role 'spot': fivePlaceholderStep below moves them. They are real
// bodies: everyone else's character controller runs into them.
//
// A seat's state while it plays 'spot' is its p.h (the same record the help defender uses), so roleMotion, roleEnter and the
// drawing read it as they read a help defender's.
'use strict';

const FIVE = { made: false, seats: [], read: { n: 0, none: 0, offered: 0, why: {} } };   // read (M95): this game's pass weighings: how many, how many with no man to pass to, why each man was ruled out (tools/stall-find.js)

// The six more seats: Blue 3 to 5 and Red 3 to 5, each guarding the other team's same seat.
function fiveMake() {
  if (FIVE.made) return;
  FIVE.made = true;
  for (const seat of [3, 4, 5]) for (const team of ['home', 'away']) {
    const spot = fiveSpot(team === 'home' ? HOOPS[0] : HOOPS[1], seat);
    const p = makePlayer({ id: team + seat, team, seat, name: (team === 'home' ? 'Blue ' : 'Red ') + seat, ...kitOf(team, seat), ctrl: 'bot', bot: null, botDefends: true,
      ...playerBodyAt(spot.x, spot.z), skel: skelRig(TEAM_BODY[team], HEAD_SHADE[team][seat - 1]), anim: animNewState(), role: null });
    p.skel.g.visible = false;
    p.o.mesh = attMeshes(p.colour, p.head);
    p.d.mesh = defMeshes(p.colour, handMesh.material, p.head); hideMeshes(p.d.mesh);
    p.f = { mate: newMate(spot.x, spot.z), mesh: offMeshes(p.colour, p.head) };
    p.d.def.on = true;
    p.h = { x: spot.x, z: spot.z, px: spot.x, pz: spot.z, vx: 0, vz: 0, yaw: 0, pyaw: 0, jy: 0, jvy: 0, jb: 0 };
    p.kit = { off: { ...A1.kit.off }, def: { ...A1.kit.def } };   // as H2 and A2 (src/rules.js rolesInit); rolesInit copies it again each game
    players.push(p); FIVE.seats.push(p);
  }
  for (const p of FIVE.seats) { p.guard = FIVE.seats.find(q => q.seat === p.seat && q.team !== p.team); roleEnter(p, 'spot'); }
  skelApplyView();   // M52: the body view (stick by default) reaches the new seats' meshes too: their head caps were left showing as discs
  log('FIVE', '5v5: six more players made (Blue 3 to 5, Red 3 to 5)');
}

// A spot on the floor for seat 3, 4 or 5 of the team attacking hoop H: the two corners and the top of the key.
function fiveSpot(H, seat) {
  const out = -H.s;                                          // from the hoop towards half court
  if (seat === 3) return { x: H.x + out * 0.9, z: 6.4 };
  if (seat === 4) return { x: H.x + out * 0.9, z: -6.4 };
  return { x: H.x + out * 7.6, z: 0 };
}

// PLACEHOLDER, to be replaced by the open action set (CJ, 17 Dec 11:52: "open up the rules to allow them to do anything rather
// than coding in specific off-ball movements"). The six extra seats only: an attacker holds their spot at the end their team
// attacks; a defender stays between their man and the basket, 1.2 m off them. They move through their own character controller
// (helpMove, src/help.js) at the defender's speed, facing the ball. This is the only off-ball movement 5v5 adds.
function fivePlaceholderStep(dt) {
  if (!five() || !FIVE.made) return;
  const b = ballBody.translation(), atk = rules.on ? roles.pl : 'home', H = attacks(atk);
  const top = P.defSpeed * HELP.speed, k = 1 - Math.exp(-HELP.accel / Math.max(1, top) * dt);
  const free = fiveFreeOn();
  for (const p of players) {
    if (p.role !== 'spot') continue;   // M90: by role, not by seat: a seat playing the ball is moved by its role's own code
    const h = p.h;
    h.px = h.x; h.pz = h.z; h.pyaw = h.yaw;
    if (h.jy > 0) hopStep(h, false, 0, dt, p.name);   // M90: he was in the air when he lost his role: he comes down
    let g;
    if (p.team === atk) g = fiveSpot(H, free ? fiveSpotFor(p) : p.seat);
    else {
      const m = free ? fivePos(guardOf(p)) : p.guard.h, dx = H.x - m.x, dz = H.z - m.z, d = Math.hypot(dx, dz) || 1, off = Math.min(1.2, d * 0.4);
      g = { x: m.x + dx / d * off, z: m.z + dz / d * off };
    }
    if (ownSpeedOn()) {   // M43: own speed; an attacker runs to their spot upright, a defender guards in their stance or runs back
      const back = p.team !== atk && runBackScore(p.team, h.x, h.z) > 1;
      if (back !== !!h.runBack) { h.runBack = back; log('DEFEND', p.name + (back ? ' runs back: stands up and runs for the paint' : ' level with the ball: back to guarding')); }
      ownBodyStep(p, back ? runBackSpot(p.team) : g, dt, back || p.team === atk, back);   // M79: running back is worth a sprint (src/fatigue.js fatBotSprint)
      helpMove(p, dt);
      continue;
    }
    const dx = g.x - h.x, dz = g.z - h.z, d = Math.hypot(dx, dz);
    let tx = 0, tz = 0;
    if (d > 0.15) { const sp = Math.min(top, d * 3); tx = dx / d * sp; tz = dz / d * sp; }
    h.wantX = tx; h.wantZ = tz;
    h.vx += (tx - h.vx) * k; h.vz += (tz - h.vz) * k;
    h.yaw = Math.atan2(b.x - h.x, b.z - h.z);
    h.crouch = p.team === atk ? 0 : 0.4; h.open = true; h.cap = top;
    helpMove(p, dt);
  }
}

/* ---------------- M90 (P.fiveFree): ANY OF THE TEN PLAYS THE BALL ----------------
   The game has four live roles (on the ball, guarding it, off the ball, helping). Which seat fills "off the ball" is chosen as play
   moves: the man a pass is for (CTX.want, bound as the pass starts: Bot.act, Bot.throwIn), then the passer once it is caught, and after a change
   of possession the team-mate nearest the ball. His guard helps (the matchup table). Everyone else plays 'spot' above. A man in the air is
   never re-bound by a pass choice (fiveCanBind); a change that has to happen (a catch, a steal) keeps his height and speed (roleEnter). */
function fiveStart() {
  CTX.free = P.fiveFree > 0; CTX.want = null; FIVE.read = { n: 0, none: 0, offered: 0, why: {} };
  for (const p of FIVE.seats) { if (CTX.free && !p.ownBot) p.ownBot = new Bot({ name: p.name + ' bot', ...(p.team === 'away' ? { iq: 'opp' } : {}) }); p.bot = CTX.free ? p.ownBot : null; }   // as Teammate bot and Away bot 2
  if (CTX.att !== H1 || CTX.off !== H2) { CTX.want = H2; bindFor(H1); }
}
// Where a seat is now, whatever it plays.
const fivePos = p => p === CTX.att ? playerBody.translation() : p === CTX.dfn ? defBody.translation() : p === CTX.off ? mate : p.h;
function fiveMate(p) {
  const ok = q => q && q !== p && q.team === p.team;
  if (ok(CTX.want)) return CTX.want;
  if (ok(CTX.att)) return CTX.att;
  if (ok(CTX.off)) return CTX.off;
  const a = fivePos(p); let best = null, bd = Infinity;
  for (const q of players) { if (!ok(q)) continue; const t = fivePos(q), d = Math.hypot(t.x - a.x, t.z - a.z); if (d < bd) { bd = d; best = q; } }
  return best;
}
const fiveCanBind = q => q === CTX.off || (!(mate.jy > 0) && !(CTX.help && CTX.help.h.jy > 0) && !(q.h.jy > 0) && !(guardOf(q).h.jy > 0));
/* M95: WOULD A PASS GET THERE. A chest pass, and if that is not open a lob over them, is flown as passTo (src/passing.js) would throw it,
   to where the receiver will be (he keeps running: his catch plan 'continue'), and it is open if he meets it before any of the five defenders can.
   A defender is read as a loose ball is (icIntercept: his speed now, top speed, acceleration, reach), with the game's own rules for a pass: in the first
   P.defPassGrace s only his body stops it, after that he takes it within his grab. No distance is too far by itself: a long flight gives them longer.
   A bounce pass is not read: it goes down the chest pass's line, slower, and a defender's hands reach to the floor, so it is never open when the chest pass is not.
   lm (laneMargin, IQ): a poor reader sees the defenders as slower and shorter. Returns { kind, t } or { why: 'out' | 'near' | 'reach' | 'guard' | 'lane' }. */
const fiveVel = p => p === CTX.att ? pl : p === CTX.dfn ? def : p === CTX.off ? mate : p.h;
function fivePassRead(q, foes, lm) {
  // the ball leaves his hands a wind-up after he decides: he, the receiver and the defenders have all moved on by then
  const wu = P.passWindup + 1 / P.hz, b0 = playerBody.translation(), p = { x: b0.x + pl.vx * wu, y: b0.y, z: b0.z + pl.vz * wu };
  const m = fivePos(q), mv = fiveVel(q), at = t => ({ x: m.x + mv.vx * (t + wu), z: m.z + mv.vz * (t + wu) });
  if (rules.on && isOut(m.x, m.z, 0.3)) return { why: 'out' };   // a man out of bounds is no receiver
  if (Math.hypot(m.x - b0.x, m.z - b0.z) < 1.5) return { why: 'near' };   // the game aims no pass at a man this close (passTarget, src/teammate.js): it would go straight ahead
  const A = foes.map(f => { const v = fiveVel(f.q), s = bodySize(f.q), top = (ownSpeedOn() ? ownTop(f.q) : P.defSpeed) * lm, stand = 0.5 * s.h + 0.79 * s.ws;
    const hands = icActor(f.t.x, f.t.z, v.vx || 0, v.vz || 0, top, P.defAccel, stand + P.defVertical * 0.8, (f.q === CTX.dfn ? P.defSecureReach : HELP.grab) * lm, 0.1 - wu);
    return { q: f.q, hands, v, h: s.h }; });
  // his body in the way as the ball leaves: the ball's path between two samples against where he is by then
  const body = (a, S) => S.some((s, i) => { const o = S[i + 1]; if (!o || s.y - P.ballRadius > a.h) return false; const t = s.t + wu; return offSegDist(a.hands.x + (a.v.vx || 0) * t, a.hands.z + (a.v.vz || 0) * t, s.x, s.z, o.x, o.z) < (P.ballRadius + PR) * lm; });
  const g = guardOf(q); let first = null;
  for (const kind of ['chest', 'lob']) {
    const F = fivePassFlight(kind, p, at); let tr = null;
    for (const s of F.s) { const w = at(s.t); if (s.y < 2.3 && Math.hypot(s.x - w.x, s.z - w.z) < P.mateCatch) { if (!rules.on || !isOut(w.x, w.z, 0)) tr = s.t; break; } }
    if (tr === null) { first = first || 'reach'; continue; }
    const early = F.s.filter(s => s.t <= Math.min(tr, P.defPassGrace)), late = { s: F.s.filter(s => s.t >= P.defPassGrace && s.t <= tr), deadAt: null };
    const by = A.find(a => body(a, early) || icIntercept(a.hands, late));
    if (!by) return { kind, t: tr };
    first = first || (by.q === g ? 'guard' : 'lane');
    const end = F.s.find(s => s.t === tr); if (A.some(a => icArrive(a.hands, end.x, end.z) <= tr)) break;   // somebody is there by the time he would have it: a lob is slower still
  }
  return { why: first };
}
// The ball's path if it were thrown now, from the speeds and angles passTo uses.
function fivePassFlight(kind, p, at) {
  const g = P.gravity, aimY = 1.2; let from = null, q = null, ux = 0, uz = 0, D = 1;
  const face = t => { q = at(t); const yaw = Math.atan2(q.x - p.x, q.z - p.z); from = plAnchor('hold', p, yaw); const dx = q.x - from.x, dz = q.z - from.z; D = Math.hypot(dx, dz) || 1e-3; ux = dx / D; uz = dz / D; };
  const fly = (s, a, spin, mu, T) => icPath(T, { b: from, v: { x: ux * s * Math.cos(a), y: s * Math.sin(a), z: uz * s * Math.cos(a) }, w: { x: -uz * spin, y: 0, z: ux * spin }, mu });
  if (kind === 'lob') { face(0.8); const l = Math.hypot(P.lobSpeed, P.lobLift); return fly(l, Math.atan2(P.lobLift, P.lobSpeed), P.lobBackspin, P.ballFriction, 1.6); }
  let t = 0.5, a = 0;
  for (let i = 0; i < 4; i++) { face(t); a = launchAngle(D, aimY - from.y, P.passSpeed, g); if (a === null) a = Math.PI / 4; t = D / (P.passSpeed * Math.cos(a)) * 1.04; }
  face(t); return fly(P.passSpeed, a, P.passSpin, P.ballFriction, t * 1.25 + 0.2);
}
function fiveBindOff(q) { if (q !== CTX.off) { CTX.want = q; bindFor(CTX.att); } mate.cooldown = 0; }   // his hands are ready: the pass is for him (also the man who just passed it: his 0.4 s pause is for not snatching his own pass back)
// The spot an attacker without the ball goes to (until he chooses for himself): seats 3 to 5 their own, seats 1 and 2 one left empty by a seat that has the ball.
function fiveSpotFor(p) {
  if (p.seat > 2) return p.seat;
  const T = players.filter(q => q.team === p.team), left = [3, 4, 5].filter(n => T.find(q => q.seat === n).role !== 'spot'), me = T.filter(q => !(q.seat > 2) && q.role === 'spot').indexOf(p);
  return left[me] || 5;
}

// M90: his own pose, carried over from the role he just left; null only before his first frame (then he is drawn standing, not in skelPose's legacy crouch).
const fiveAnimPose = p => AP.animOn && p.anim && p.anim.lastYaw !== null ? p.anim.pose : null;

// Each drawn frame: the six extra seats in their defending meshes and rig, blended between the last two steps (as drawHelp).
function fiveDraw(a) {
  if (!FIVE.made) return;
  const on = five();
  for (const p of players) {
    if (p.role !== 'spot') continue;
    const m = p.d.mesh;
    m.defGroup.visible = m.defRing.visible = on; m.defHand.visible = false; m.defArm.visible = false; m.defReachRing.visible = false;
    p.skel.g.visible = on && VIEW.body !== 'capsule';
    if (!on) continue;
    const h = p.h, x = h.px + (h.x - h.px) * a, z = h.pz + (h.z - h.pz) * a;
    let dy = h.yaw - h.pyaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const yaw = h.pyaw + dy * a;
    const { h: Ht, ws: W } = bodySize(p), sc = Ht / (2 * (PH + PR));
    m.defGroup.position.set(x, h.jy, z); m.defGroup.rotation.y = yaw;
    m.defBodyMesh.scale.set(1, sc, 1); m.defBodyMesh.position.y = Ht / 2; m.defNose.position.set(0, Ht * 0.737, PR); headCapFit(m.defGroup, Ht / 2, sc);
    m.defRing.position.set(x, 0.006, z);
    if (p.skel.g.visible) {
      skelDraw(p.skel, skelPose({ x, feetY: h.jy, z, yaw, H: Ht, W, vx: h.vx, vz: h.vz, air: h.jy > 0, crouch: fiveFreeOn() ? 0 : h.crouch || 0, gait: p.skel.gait, hands: { L: null, R: null }, anim: fiveFreeOn() ? fiveAnimPose(p) : AP.animOn && p.anim && p.anim.stepped ? p.anim.pose : null }));   // M52: the locomotion layer's pose (src/anim.js updateAnim), as the help seat, once it has one; anim: null drew crouch x height, a deep squat
      skelGait(p.skel, x, z, Ht);
    }
  }
}

// Tools > Watch 5v5: a full-court bot game, ten players, the camera on the ball. Stopping watching goes back to the team size
// it came from (watchSet in src/players.js).
function fiveWatch() {
  if (watch.on) watchSet(false, true);
  const was = P.teamSize, mode = P.rulesMode, defWas = P.defOn;
  P.rulesMode = 'full';
  if (!P.defOn) defSetOn(true, true);
  teamSizeSet(5);
  watchSet(true);
  Object.assign(watch.saved, { fiveFrom: was === 5 ? 1 : was, rulesMode: mode, defOn: defWas });
  log('FIVE', 'Watch 5v5: full court, ten players');
}
function fiveRow() {
  if (!P.fiveOn) return [];
  const go = () => { gameMenu.stopBackdrop(); gameMenu.close(); fiveWatch(); };
  const base = { label: 'Watch 5v5', val: () => '›', off: () => net.role !== 'off', offWhy: 'Not while playing online. ',
    desc: () => '5v5 first cut: ten bots, full court. Four play the 2v2 game; the other six hold a spot or stay with their man.' };
  if (gameMenu.title) return [Object.assign(base, { action: go })];
  return [Object.assign(base, { head: 'This ends the current game.', sub: () => [{ label: 'Yes, watch 5v5', action: go }, { label: 'No, go back', action: () => gameMenu.back() }] })];
}
