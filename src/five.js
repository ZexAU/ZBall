// five.js: 5v5, first cut (M33; switch P.fiveOn, team size 5). Ten seats: the first four are today's players (H1, A1, H2, A2 in
// src/players.js, made at load, in the same order as always, so 1v1 and 2v2 play exactly as before); the six more are made here
// the first time 5v5 is put on, each with their own body (playerBodyAt, playerColMake: their own size with ownCapsule), kit, rig
// and meshes. The matchup table (p.guard, read by guardOf) pairs seat n of each team.
//
// Who plays what: the ball handler, their guard, one off-ball attacker and their help defender play today's 2v2 code
// unchanged (CTX.att, dfn, off, help). The other six play the role 'spot': fivePlaceholderStep below moves them. They are real
// bodies: everyone else's character controller runs into them, and with fiveFree the ball bounces off them and they catch, rebound and chase it (M91).
//
// A seat's state while it plays 'spot' is its p.h (the same record the help defender uses), so roleMotion, roleEnter and the
// drawing read it as they read a help defender's.
'use strict';

const FIVE = { made: false, seats: [], read: { n: 0, none: 0, offered: 0, why: {} }, chase: { t: -9, home: null, away: null } };   // chase (M91): who goes for a loose ball, per team; read (M95): this game's pass weighings: how many, how many with no man to pass to, why each man was ruled out (tools/stall-find.js)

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

// What moves every man who plays 'spot'. With fiveOffFree (M98) an attacker goes where he wants (offGoal, src/offball.js); the rest of this note is its off
// side and the defenders. PLACEHOLDER, to be replaced by the open action set (CJ, 17 Dec 11:52: "open up the rules to allow them to do anything rather
// than coding in specific off-ball movements"). The six extra seats only: an attacker holds their spot at the end their team
// attacks; a defender stays between their man and the basket, 1.2 m off them. They move through their own character controller
// (helpMove, src/help.js) at the defender's speed, facing the ball. This is the only off-ball movement 5v5 adds.
function fivePlaceholderStep(dt) {
  if (!five() || !FIVE.made) return;
  const b = ballBody.translation(), atk = rules.on ? roles.pl : 'home', H = attacks(atk);
  let worth = false; const top = P.defSpeed * HELP.speed, k = 1 - Math.exp(-HELP.accel / Math.max(1, top) * dt);
  const free = fiveFreeOn();
  for (const p of players) {
    if (p.role !== 'spot') continue;   // M90: by role, not by seat: a seat playing the ball is moved by its role's own code
    const h = p.h;
    h.px = h.x; h.pz = h.z; h.pyaw = h.yaw;
    if (jumpAllOn()) { if (jumpMove(p, dt, jumpStep(p, h, null, ownTakeoff(p), dt))) continue; }   // M127: he jumps as anybody does (src/help.js)
    else if (h.jy > 0) hopStep(h, false, 0, dt, p.name);   // M90: he was in the air when he lost his role: he comes down
    const go = free ? fiveChase(p) : null; let g;   // M91: a loose ball that is his to go for
    if (!go && p.team !== atk && offDefOn()) { offDefStep(p, dt); continue; }   // M97: he chooses for himself (src/offdef.js)
    if (p.od) p.od = null;
    worth = !!go;
    if (go) g = go;
    else if (p.team === atk && offFreeOn()) { g = offGoal(p); worth = g.worth; }   // M98: where he wants (src/offball.js)
    else if (p.team === atk) g = fiveSpot(H, free ? fiveSpotFor(p) : p.seat);
    else {
      const m = free ? fivePos(guardOf(p)) : p.guard.h, dx = H.x - m.x, dz = H.z - m.z, d = Math.hypot(dx, dz) || 1, off = Math.min(1.2, d * 0.4);
      g = { x: m.x + dx / d * off, z: m.z + dz / d * off };
    }
    if (ownSpeedOn()) {   // M43: own speed; an attacker runs to their spot upright, a defender guards in their stance or runs back
      const back = !go && p.team !== atk && runBackScore(p.team, h.x, h.z) > 1;
      if (back !== !!h.runBack) { h.runBack = back; log('DEFEND', p.name + (back ? ' runs back: stands up and runs for the paint' : ' level with the ball: back to guarding')); }
      ownBodyStep(p, back ? runBackSpot(p.team) : g, dt, back || !!go || p.team === atk, back || worth, go ? 8 : 3);   // M79: running back is worth a sprint (src/fatigue.js fatBotSprint)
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
  offDefReset();   // M97: the pairs as they line up
  CTX.free = P.fiveFree > 0; CTX.want = null; for (const p of players) p.offS = null; FIVE.chase = { t: -9, home: null, away: null }; FIVE.read = { n: 0, none: 0, offered: 0, why: {} };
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
// hands (M130): a pass out of a shot: { wait (s to the release), from(p, dir) (where the ball leaves his hands), speed, up (where his feet rise or fall to by then, m) }. Only the chest pass: there is no other with his arms alone.
function fivePassRead(q, foes, lm, spot = null, from = null, now = null, hands = null, gone = P.passWindup) {   // gone (M146): with now, s since he began it. now (M99): 'chest' or 'lob', the pass leaving his hands this moment: that one only, no wind-up to come. M98: spot: he stands there ({ x, z, vx, vz }) instead of where he is; from: thrown by a man there instead of by the handler
  // the ball leaves his hands a wind-up after he decides: he, the receiver and the defenders have all moved on by then
  const m0 = spot || fivePos(q), tw = hands || now || from ? 0 : passTurnTime(m0.x, m0.z);   // P3 (turnRateOn): he has to turn to him first (src/movereal.js)
  const wu = hands ? hands.wait : now ? 0 : (from ? P.passWindup : Math.max(passWait(), tw)) + 1 / P.hz, b0 = from || playerBody.translation(), bv = from || pl, p = { x: b0.x + bv.vx * wu, y: from ? playerBody.translation().y : b0.y + (hands ? hands.up : 0), z: b0.z + bv.vz * wu };
  const m = spot || fivePos(q), mv = spot || fiveVel(q), at = t => ({ x: m.x + mv.vx * (t + wu), z: m.z + mv.vz * (t + wu) });
  if (rules.on && isOut(m.x, m.z, 0.3)) return { why: 'out' };   // a man out of bounds is no receiver
  if (Math.hypot(m.x - b0.x, m.z - b0.z) < 1.5) return { why: 'near' };   // the game aims no pass at a man this close (passTarget, src/teammate.js): it would go straight ahead
  const A = foes.map(f => { const v = f.v || fiveVel(f.q), s = bodySize(f.q), top = (ownSpeedOn() ? ownTop(f.q) : P.defSpeed) * lm, stand = 0.5 * s.h + 0.79 * s.ws;
    const hands = planActor(icActor(f.t.x, f.t.z, v.vx || 0, v.vz || 0, top, P.defAccel, stand + P.defVertical * 0.8, (f.q === CTX.dfn ? P.defSecureReach : HELP.grab) * lm, 0.1 - wu), f.q, lm);
    return { q: f.q, hands, v, h: s.h }; });
  // his body in the way as the ball leaves: the ball's path between two samples against where he is by then
  const body = (a, S) => S.some((s, i) => { const o = S[i + 1]; if (!o || s.y - P.ballRadius > a.h) return false; const t = s.t + wu; return offSegDist(a.hands.x + (a.v.vx || 0) * t, a.hands.z + (a.v.vz || 0) * t, s.x, s.z, o.x, o.z) < (P.ballRadius + PR) * lm; });
  const g = guardOf(q); let first = null;
  const meet = !spot && !from && meetOn(q) ? icFoes(q.team) : null, as = at;   // M146: thrown to where he will be, going to the ball or setting his feet
  for (const kind of hands ? ['chest'] : now ? [now] : ['chest', 'lob']) {
    const mp = meet ? meetPlan(q, kind, p, wu, now ? gone : 0, hands ? hands.speed : P.passSpeed, meet) : null, at = mp ? t => meetAt(mp, t + wu) : as;
    const F = fivePassFlight(kind, p, at, hands); let tr = null;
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
/* M99: HE LOOKS ONCE MORE AS HE LETS GO. A bot's pass in play, read again by the same read as the wind-up ends, for the pass he is throwing (a chest pass that has shut is
   not saved by an open lob: he would have to choose that). Shut: he keeps the ball and chooses again (Bot.keepsPass); a dribble he picked the ball up from is dead, as
   for anybody who picks it up. His IQ is in the read (laneMargin), so a poor reader still throws some away. Not a person's pass, and not a throw-in (M89). */
function fiveKeepsPass(pd) {
  const me = CTX.att, bot = me && me.ctrl === 'bot' ? me.bot : null;
  if (!bot || !fiveFreeOn() || rules.inbound || !(pd.kind === 'chest' || pd.kind === 'lob')) return false;
  // M145: a pass straight off a catch: he acts on the floor as it was his reaction and decision time ago (Bot.takes), not on a hand that came into the lane since: that is news he has not had time for
  if (pd.wait && bot.got) bot.eyes = bot.seenFloor(bot.got.need);
  const see = o => { const s = bot.takes(o); return s ? { q: o, t: s, v: s } : { q: o, t: fivePos(o) }; }, foes = players.filter(o => o.team !== me.team && playerOn(o)).map(see); bot.eyes = null;
  const q = CTX.off, R = fivePassRead(q, foes, bot.iq.laneMargin(), null, null, pd.kind, pd.fromShot ? shotPassHands(0) : null, pd.t);
  if (!R.why) return false;
  bot.keepsPass(q, pd.kind, R.why); return true;
}
// M130: what a pass out of the shot in hand would be, let go wait s from now (null: as soon as the hands can, toward q).
function shotPassHands(wait, q = null) {
  const p = playerBody.translation(), b0 = ballBody.translation(), h = plAnchor('hold', p, pl.yaw), b = pl.finGather && Math.hypot(b0.x - h.x, b0.y - h.y, b0.z - h.z) > SHOT_PASS_IN ? h : b0, o = { x: b.x - p.x, y: b.y - p.y, z: b.z - p.z }, from = (c, dir) => shotPassFrom(c, pl.yaw, { x: c.x + o.x, y: c.y + o.y, z: c.z + o.z }, dir);
  if (wait === null) { const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz) || 1; wait = shotPassWait(from(p, { x: dx / l, z: dz / l })) + 1 / P.hz; }
  return { wait, from, speed: shotPassSpeed(), up: pl.grounded ? 0 : pl.vy * wait - 0.5 * P.gravity * (pl.vy < 0 ? P.fallMultiplier : 1) * wait * wait };
}
// The ball's path if it were thrown now, from the speeds and angles passTo uses.
function fivePassFlight(kind, p, at, hands = null) {
  const pass = hands ? hands.speed : P.passSpeed;
  const g = P.gravity, aimY = 1.2; let from = null, q = null, ux = 0, uz = 0, D = 1;
  const face = t => { q = at(t); const yaw = Math.atan2(q.x - p.x, q.z - p.z); from = hands ? hands.from(p, { x: Math.sin(yaw), z: Math.cos(yaw) }) : plAnchor('hold', p, yaw); const dx = q.x - from.x, dz = q.z - from.z; D = Math.hypot(dx, dz) || 1e-3; ux = dx / D; uz = dz / D; };
  const fly = (s, a, spin, mu, T) => icPath(T, { b: from, v: { x: ux * s * Math.cos(a), y: s * Math.sin(a), z: uz * s * Math.cos(a) }, w: { x: -uz * spin, y: 0, z: ux * spin }, mu });
  if (kind === 'lob') { face(0.8); const l = Math.hypot(P.lobSpeed, P.lobLift); return fly(l, Math.atan2(P.lobLift, P.lobSpeed), P.lobBackspin, P.ballFriction, 1.6); }
  let t = 0.5, a = 0;
  for (let i = 0; i < 4; i++) { face(t); a = launchAngle(D, aimY - from.y, pass, g); if (a === null) a = Math.PI / 4; t = D / (pass * Math.cos(a)) * 1.04; }
  face(t); return fly(pass, a, P.passSpin, P.ballFriction, t * 1.25 + 0.2);
}
function fiveBindOff(q) { if (q !== CTX.off) { CTX.want = q; bindFor(CTX.att); } mate.cooldown = 0; }   // his hands are ready: the pass is for him (also the man who just passed it: his 0.4 s pause is for not snatching his own pass back)
// With fiveOffFree off: the spot an attacker without the ball goes to: seats 3 to 5 their own, seats 1 and 2 one left empty by a seat that has the ball.
function fiveSpotFor(p) {
  if (p.seat > 2) return p.seat;
  const T = players.filter(q => q.team === p.team), left = [3, 4, 5].filter(n => T.find(q => q.seat === n).role !== 'spot'), me = T.filter(q => !(q.seat > 2) && q.role === 'spot').indexOf(p);
  return left[me] || 5;
}

/* ---------------- M91 (P.fiveFree): EVERY BODY MEETS THE BALL, AND ALL TEN GO FOR IT ----------------
   The four live roles have their own ball contact, catch and grab (player.js, defender.js, teammate.js, help.js). These give the six 'spot' men the help
   defender's: the ball bounces off the body, and a ball within HELP.grab, under HELP.grabHigh, is his. A man who takes it is bound first (an
   attacker as the man off the ball, who then catches it; a defender as the helper, who then secures it), so the catch, the rebound and the steal go through the
   code and the box score 2v2 uses. A jump for it, with the hands up, is anybody's (M127, jumpAll, src/help.js).
   THE LIMIT: on their feet, hands up for a ball over 2.3 m are still only for the man on the ball, his guard and the man off the ball (src/reach.js). */
const fiveHigh = p => p === CTX.att ? playerBody.translation().y - PLFEET : p === CTX.dfn ? defBody.translation().y - FEET : p === CTX.off ? mate.jy || 0 : p.h.jy || 0;   // his feet above the floor
// The ball against one man's body (a capsule as tall as he is), bounced as helpBallContact (src/help.js) does. Returns whether it touched him.
function fiveBounce(p) {
  const t = fivePos(p), f = fiveHigh(p), m = fiveVel(p), b = ballBody.translation(), r = P.ballRadius, y0 = PR + f, y1 = Math.max(y0, bodySize(p).h - PR + f);
  const c = { x: t.x, y: Math.min(Math.max(b.y, y0), y1), z: t.z };
  let nx = b.x - c.x, ny = b.y - c.y, nz = b.z - c.z; const d = Math.hypot(nx, ny, nz), minD = r + PR;
  if (d >= minD - 1e-9) return false;
  rulesTouch(p === CTX.att ? 'you' : p === CTX.dfn ? 'def' : p.team === roles.pl ? 'mate' : 'help', p);
  if (Math.hypot(nx, nz) < 1e-3) { const yaw = (p === CTX.att ? pl : p === CTX.dfn ? def : p === CTX.off ? mate : p.h).yaw || 0; if (ny <= 0) { nx = Math.sin(yaw); ny = 0; nz = Math.cos(yaw); } else { nx = nz = 0; ny = 1; } }   // right under him: out in front of his feet
  else { nx /= d; ny /= d; nz /= d; }
  if (ny < 0 && b.y - r < 0.05) { const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; ny = 0; }
  ballBody.setTranslation({ x: c.x + nx * minD, y: Math.max(r, c.y + ny * minD), z: c.z + nz * minD }, true);
  const v = ballBody.linvel(), rvn = (v.x - m.vx) * nx + v.y * ny + (v.z - m.vz) * nz;
  if (rvn < 0) { const k = -(1 + P.bumpBounce) * rvn; ballBody.setLinvel({ x: v.x + nx * k, y: v.y + ny * k, z: v.z + nz * k }, true); }
  return true;
}
function fiveBallContact() {
  if (!fiveFreeOn() || ctl.state !== 'free' || mouse.drag) return;
  for (const p of players) if (p.role === 'spot') fiveBounce(p);
  // The ball's centre still inside a body (it bounced off one man into the next, or it lies at the feet of the man who just lost it, whose own contact waits for
  // ctl.cooldown): out of that one too.
  const inside = p => { const c = ballBody.translation(), t = fivePos(p), f = fiveHigh(p), y = Math.min(Math.max(c.y, PR + f), bodySize(p).h - PR + f); return Math.hypot(c.x - t.x, c.y - y, c.z - t.z) < PR; };
  for (let i = 0; i < 8; i++) {
    const p = players.find(q => !(q === CTX.dfn && def.ghost) && inside(q)); if (!p) return;
    fiveBounce(p); const q = players.find(o => o !== p && !(o === CTX.dfn && def.ghost) && inside(o)); if (!q) return;
    // squeezed between two men with no room for a ball: it goes out sideways, to the nearer of the two places that clear both
    const a = fivePos(p), c = fivePos(q), dx = c.x - a.x, dz = c.z - a.z, D = Math.hypot(dx, dz) || 1e-6, w = Math.sqrt(Math.max(0, (PR + P.ballRadius) ** 2 - D * D / 4)), b = ballBody.translation();
    const s = (b.x - (a.x + c.x) / 2) * -dz + (b.z - (a.z + c.z) / 2) * dx < 0 ? -1 : 1;
    ballBody.setTranslation({ x: (a.x + c.x) / 2 - dz / D * w * s, y: b.y, z: (a.z + c.z) / 2 + dx / D * w * s }, true);
  }
}
// A loose ball within a spot man's hands (as helpSecure: not a shot on its way up, not a pass still leaving the passer's hands): the nearest takes it, unless the
// helper or the man guarding the ball is nearer to it and can have it. A defender is made the helper here and secured by the caller (stepRules, next line); an
// attacker has it at once. Returns true when an attacker has it.
function fiveTake() {
  if (!fiveFreeOn() || ctl.state !== 'free' || mouse.drag || passLeaving() || (track && track.kind === 'shot' && !track.rim && !track.board)) return false;
  const b = ballBody.translation(), far = p => { const t = fivePos(p); return Math.hypot(b.x - t.x, b.z - t.z); };
  let who = null, d = Infinity;
  for (const p of players) { if (p.role !== 'spot' || handsJustHit(p) || (who && !(far(p) < d)) || !(far(p) < HELP.grab && b.y < HELP.grabHigh + p.h.jy || airHands(p)) || rulesMakeKeepOff(p.team === roles.pl ? 'mate' : 'help')) continue; who = p; d = far(p); }
  if (!who || (helpSecure() && !rulesMakeKeepOff('help') && far(CTX.help) <= d)) return false;
  if (who.team !== roles.pl) { fiveBindOff(guardOf(who)); return false; }
  const v = ballBody.linvel(); fiveBindOff(who); mate.receiving = false; mate.plan = null;
  if (ctl.gripRestore) { ballCol.setFriction(P.ballFriction); ctl.gripRestore = false; }
  teamCatch(who.name.toLowerCase() + ' took it at ' + Math.hypot(v.x, v.y, v.z).toFixed(2) + ' m/s, ' + b.y.toFixed(2) + ' m high, ' + d.toFixed(2) + ' m from body');
  return true;
}
// WHO GOES FOR A LOOSE BALL: one man a team, the one who meets it soonest by the look-ahead (src/intercept.js: his own speed, reach and where he is); who it is
// changes only for a man at least 0.1 s sooner (icChase's own margin). He then decides as the bots on the ball do (icChase, his own IQ, against the other five):
// go, or leave it to an opponent who is sooner. Nobody for a shot on its way up, a ball that is one man's to fetch (a throw-in, after a make), or a pass on its way to
// its receiver (he is the one for his team). A defender sealing a man off the glass keeps him, and the next best goes.
function fiveActor(p) {
  const t = fivePos(p), v = fiveVel(p), s = bodySize(p), stand = 0.5 * s.h + 0.79 * s.ws, o = p.kit.off.jumpSpeed || P.jumpSpeed;
  if (jumpAllOn() && p !== CTX.att && p !== CTX.dfn) {   // M127: he can jump for it; in the air he starts when he is down
    const r = p === CTX.off ? mate : p.h, v0 = ownTakeoff(p), down = r.jy > 0 ? (Math.max(0, r.jvy) + Math.sqrt(Math.max(0, r.jvy) ** 2 + 2 * P.gravity * r.jy)) / P.gravity : 0;
    return planActor(icActor(t.x + (v.vx || 0) * down, t.z + (v.vz || 0) * down, v.vx || 0, v.vz || 0, ownTop(p), P.defAccel, stand + v0 * v0 / (2 * P.gravity) * 0.8, p === CTX.off ? P.mateCatch : HELP.grab, 0.1 + down), p);
  }
  const high = p === CTX.dfn ? stand + P.defVertical * 0.8 : p === CTX.att || p === CTX.off ? stand + o * o / (2 * P.gravity) * 0.8 : HELP.grabHigh;
  return planActor(icActor(t.x, t.z, v.vx || 0, v.vz || 0, ownTop(p), P.defAccel, high, p === CTX.att ? 0.65 : p === CTX.dfn ? P.defSecureReach : p === CTX.off ? P.mateCatch : HELP.grab, 0.1), p);
}
const fiveLoose = () => fiveFreeOn() && rules.on && rules.phase === 'live' && ctl.state === 'free' && !mouse.drag && !rules.afterMake && !(rules.inbound && rules.inbound.stage === 'fetch') && !(track && track.kind === 'shot' && !track.rim && !track.board) && !ballInNet();
function fiveChaser(team) {
  const C = FIVE.chase;
  if (!(simTime - C.t < 0.05)) {   // read again every 0.05 s
    const path = icPath(), b = ballBody.translation(); C.t = simTime;
    for (const tm of ['home', 'away']) {
      const was = C[tm]; let best = null, bt = Infinity, wt = Infinity;
      if (mate.receiving && CTX.off.team === tm) { C[tm] = CTX.off; continue; }
      for (const p of players) {
        if (p.team !== tm || !playerOn(p) || (p === CTX.dfn && (def.boxing || def.ghost)) || (p === CTX.off && mate.cooldown > 0) || (p === CTX.att && ctl.cooldown > 0)) continue;
        const a = fiveActor(p), q = path.rimAt === null ? icIntercept(a, path) : null, e = q ? q.t : 100 + Math.hypot(a.x - b.x, a.z - b.z);   // nobody can meet it: the nearest
        if (p === was) wt = e;
        if (e < bt) { bt = e; best = p; }
      }
      C[tm] = was && wt <= bt + 0.1 ? was : best;
    }
  }
  return C[team];
}
// Where a man goes for a loose ball that is his to go for: { x, z }, or null when it is not, or he leaves it to an opponent who is sooner.
function fiveChase(p) {
  const rd = passReadGo(p); if (rd) return rd;   // P2 (passRead, src/passread.js): a pass he has read from the passer's wind-up
  if (!fiveLoose() || !looseSeen(p) || !passSeen(p) || fiveChaser(p.team) !== p) return null;
  const bot = p.bot || homeBot, d = icChase(p.ic5 || (p.ic5 = {}), fiveActor(p), players.filter(q => q.team !== p.team && playerOn(q)).map(fiveActor), [], botIq('anticipation', bot), 0.6 * bot.react);
  if (!d.reading && d.go !== p.ic5.said) { p.ic5.said = d.go; log('CHASE', p.name + ': loose ball, ' + (d.go ? 'goes for it' + (d.mine ? ', there in ' + d.mine.t.toFixed(2) + ' s' : '') : 'lets it go: ' + d.why)); }
  if (!d.go) return null;
  const b = ballBody.translation(), v = ballBody.linvel(), g = d.mine ? d.mine : { x: b.x + v.x * 0.25, z: b.z + v.z * 0.25 };
  p.goesT = simTime;
  return botInBounds(g.x, g.z);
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
      skelDraw(p.skel, skelPose({ x, feetY: h.jy, z, yaw, H: Ht, W, vx: h.vx, vz: h.vz, air: h.jy > 0, crouch: fiveFreeOn() ? 0 : h.crouch || 0, gait: p.skel.gait, hands: jumpHands(p, x, h.jy, z, yaw, Ht, W), anim: fiveFreeOn() ? fiveAnimPose(p) : AP.animOn && p.anim && p.anim.stepped ? p.anim.pose : null, carry: skelCarryOn(p.skel, 'spot', '') }));   // M52: the locomotion layer's pose (src/anim.js updateAnim), as the help seat, once it has one; anim: null drew crouch x height, a deep squat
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
    desc: () => '5v5 first cut: ten bots, full court. Any of the ten can get, handle and guard the ball; the men without it go where they want, on offence and on defence.' };
  if (gameMenu.title) return [Object.assign(base, { action: go })];
  return [Object.assign(base, { head: 'This ends the current game.', sub: () => [{ label: 'Yes, watch 5v5', action: go }, { label: 'No, go back', action: () => gameMenu.back() }] })];
}
