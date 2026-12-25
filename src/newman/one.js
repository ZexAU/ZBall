// one.js (M207, ?man=new): ONE AGAINST ONE WITH THE NEW MAN, on the real court. Whoever has the ball is the man of newman.js; whoever guards moves as today's guard does, drawn in the new body, and is guard M of the trial page
// "One against one 3" (lab, topics 30 and 31: work/30-researcher/duel.js, work/31-researcher/duel3.js), as CJ played him: he waits where he still has room to get up to speed (STAND), the ball is bounced farther from a near man (omShield),
// his arms ease in and out of the stance (omEase), he keeps his chest to a slow man (omSquare), he meets a man who backs in where he stands (omHold, omPush), a small help for a person who guards and runs (omBend), and a hand that
// reaches for the ball from beside or behind (omReach). The page's guesses are left as they were: M's settings are numbers here, no sliders.
// OM (src/player.js, null but in this game; in the bug log) is all its state. OM.G is the guard's NM: the two change over when the ball does (omSwap). The rules, the check ball and the score are the game's own (src/rules.js).
'use strict';
const OM_TO = 11;   // the game is to this many points, by twos and threes; there is no game clock
const D3 = Object.freeze({ lag: 0.2, push: 0.3, rest: 0.3, leave: 1.15, bend: 35, side: 60, slow: Object.freeze([2.4, 3]), fly: 2 });   // lag: s he sees late; push, rest: s, the steps of a man who backs in; leave: m; bend, side: degrees; slow: m/s; fly: m/s of his run a jump keeps
const dAng = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * 57.29578;
const omGuard = () => { const G = nmNew(); G.who = 'game'; return G; };

// its rows: beside Practice in the visit's pause menu and under Play, and in the pause menu of the game itself
const omRow = () => ({ label: '1 against 1', val: () => 'to ' + OM_TO + '  ›', action: omStart, desc: () => 'You and a bot, half court, first to ' + OM_TO + ', both men of the new kind. Whoever scores, the other one has the ball next, checked at the top.' });
const omRows = () => [...nmRows(), { label: 'Practice alone', val: () => '›', action: nmStart, desc: () => 'Back to Practice, him alone with the ball.' }];

/* ---------- the game ---------- */
const OM_SET = ['fatigueOn', 'oppIQ', 'oppProfile', 'oppBot'];   // what this game sets and puts back
// before a game from the menus begins (setupStart, src/menu.js): this one, or any other
function omGame(on) {
  if (OM !== null) { const o = OM; OM = null; Object.assign(P, o.was); oppBotApply(); A1.botDefends = o.bd; defSetOn(o.def, true); }
  if (on) {
    OM = { was: Object.fromEntries(OM_SET.map(k => [k, P[k]])), def: P.defOn, bd: A1.botDefends, G: omGuard(), h: [], back: 0, ch: null, sv: null, sh: 0, go: null, turn: false, B: null };
    // as on the page: nobody tires (the new man has no sprint that would cost him anything), and the bot is the game's own, untuned
    Object.assign(P, { newMan: 1, fatigueOn: 0, oppIQ: DEFAULTS.oppIQ, oppProfile: DEFAULTS.oppProfile, oppBot: true }); for (const k in SLOT_CFG) delete SLOT_CFG[k]; oppBotApply(); A1.ctrl = 'bot'; H1.ctrl = 'pad'; A1.botDefends = true;
  }
  if (nmHelpWas !== null) nmHelp();
}
const omStart = () => { setup.one = true; setup.type = 'versus'; setup.format = '1v1'; setup.court = 'half'; setup.seated = true; setup.slots.r1 = 'bot'; setupStart(); };
// both men of his recordings' size. He plays with his own ratings, the other with the page's; whoever guards is the page's guard with his own weight and strength
function omKits() {
  const size = { plHeight: NM_SIZE.h, plWingspan: NM_SIZE.w }, d = Object.fromEntries(DEF_KEYS.map(k => [k, DEFAULTS[k]])); LENT.def = A1.kit.def;
  Object.assign(H1.kit.off, size); H1.kit.def = { ...d, defHeight: NM_SIZE.h, defWingspan: NM_SIZE.w, defWeight: H1.kit.off.plWeight, defStrength: H1.kit.off.rateStrength }; H1.kit.jumpFromOff = false;
  A1.kit.off = { ...Object.fromEntries(OFF_KEYS.map(k => [k, DEFAULTS[k]])), ...size, plWeight: d.defWeight, rateStrength: d.defStrength }; A1.kit.def = { ...d, defHeight: NM_SIZE.h, defWingspan: NM_SIZE.w };
  Object.assign(P, CTX.att.kit.off, CTX.dfn.kit.def); applyPlayerSize();
}
const omWon = () => rules.phase !== 'over' && Math.max(rules.box.home.pts, rules.box.away.pts) >= OM_TO;
const omFresh = () => Object.assign(OM, { h: [], back: 0, ch: null, sv: null, sh: 0, go: null, turn: false, B: null });
// a restart has put both in their places (rulesPlaceYou, src/rules.js): both begin anew there
function omPlaced() { if (!omOn()) return; omFresh(); OM.G = omGuard(); nmReset({ ball: true }); omPose(1 / P.hz); NM.Fp = NM.F; OM.G.Fp = OM.G.F; }
// the ball has changed hands (ctxBind, src/players.js): each keeps his own body. The one who had it is the game's from here, from the pose he is drawn in; the other is the new man again in his next step (nmLead)
function omSwap() {
  const a = NM, b = OM.G; omFresh(); if (a.b) { nmBallOf.take(a.b, a.m); a.b = null; } a.ask = null; a.swap = a.low = false; a.pace = null; b.ask = null; b.swap = b.low = false; b.pace = null; NM = b; OM.G = a;
  if (a.who === 'man') { a.who = 'game'; if (a.J) asGuard(nmSeedGame); } a.turned = b.turned = true;   // the game draws a man with the ball and his guard in two ways: from one to the other each fades from how he is drawn
  const p = playerBody.translation(); if (nmAim.p) nmAim.p = { x: p.x, z: p.z };   // the picture goes over to him, it does not jump
}
// the same code for the other man: the names newman.js works with point at the guard for the length of f
function asGuard(f) {
  const k = { NM, pl, playerBody, att: CTX.att, an: ANIM.player, PLFEET, h: P.plHeight, w: P.plWingspan }; NM = OM.G; pl = def; playerBody = defBody; CTX.att = CTX.dfn; ANIM.player = ANIM.def; PLFEET = FEET; P.plHeight = P.defHeight; P.plWingspan = P.defWingspan;
  try { return f(); } finally { ANIM.def = ANIM.player; NM = k.NM; pl = k.pl; playerBody = k.playerBody; CTX.att = k.att; ANIM.player = k.an; PLFEET = k.PLFEET; P.plHeight = k.h; P.plWingspan = k.w; }
}

// what of his stick gets anywhere: the part that goes into the other body gets no farther than the two go together
function omTell(who, sx, sz, pace) {
  for (const k in contact.pairs) { const c = contact.pairs[k]; if (!c.on || (c.a !== who && c.b !== who)) continue; const al = sx * c.nx + sz * c.nz, v = c.v / pace, n = c.a === who ? Math.min(al, v) : Math.max(al, v); sx += (n - al) * c.nx; sz += (n - al) * c.nz; }
  return { x: sx, z: sz };
}
// THE FAKE BY HAND: L2 OUT OF A RUN, THE STICK THROWN BACK. His low dribble (M205) is his own, but its recordings only slide: thrown back he went on into the guard for 0.4 s, and the fake that worked on the page, where L2 was today's,
// freed nothing (with or without the bar's beat). So from the moment he goes against the stick until he goes its way at protectSpeed he stops and turns as fast as today's man does in L2 (protectAccel); what his recordings lack of that is added
// to his body, his feet stay where they stand. Never while a body touches him, so backing in is not helped. wx, wz: the way the stick wants him, m/s (omTell)
function omTurn(m, J, x0, z0, wx, wz, dt) {
  const w = Math.hypot(wx, wz); if (w < 0.2) { OM.turn = false; return; } for (const k in contact.pairs) if (contact.pairs[k].on) { OM.turn = false; return; }
  const ux = wx / w, uz = wz / w, v = ((m.x - x0) * ux + (m.z - z0) * uz) / dt, was = OM.go ? OM.go.x * ux + OM.go.z * uz : v; if (was < -0.5) OM.turn = true; else if (was > 0.95 * w) OM.turn = false; if (!OM.turn) return;
  const d = Math.min(w, was + P.protectAccel * dt) - v; if (!(d > 0)) return; const ex = ux * d * dt, ez = uz * d * dt, f = Math.max(0, v + d - m.vx * ux - m.vz * uz); m.x += ex; m.z += ez; m.vx += ux * f; m.vz += uz * f; for (const k in J) { const q = J[k]; if (q && q.x !== undefined) { q.x += ex; q.z += ez; } }
}
function omTouch(who, m, J, x0, z0, dt) {
  const o = defBody.translation(); let x = m.x, z = m.z, vx = (x - x0) / dt, vz = (z - z0) / dt, hit = false;
  for (const k in contact.pairs) { const c = contact.pairs[k]; if (!c.on || (c.a !== who && c.b !== who)) continue; const al = vx * c.nx + vz * c.nz, n = c.a === who ? Math.min(al, c.v) : Math.max(al, c.v); if (Math.abs(n - al) > 0.02) hit = true; vx += (n - al) * c.nx; vz += (n - al) * c.nz; }
  x = x0 + vx * dt; z = z0 + vz * dt; const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) || 1e-6, least = 2 * PR + 0.012; if (d < least && !def.ghost) { x = o.x + dx / d * least; z = o.z + dz / d * least; }
  const ex = x - m.x, ez = z - m.z; if (!(Math.hypot(ex, ez) > 1e-7)) { m.touch = false; return; }
  m.x = x; m.z = z; for (const k in J) { const q = J[k]; if (q && q.x !== undefined) { q.x += ex; q.z += ez; } }
  const ax = clampN(ex / dt, 6), az = clampN(ez / dt, 6);
  { m.vx += ax; m.vz += az; m.bx += ax; m.bz += az; const l = Math.hypot(m.vx, m.vz); if (l > 7) { m.vx *= 7 / l; m.vz *= 7 / l; } if (hit && !m.touch && !m.lock && m.searched > 0.05) m.must = true; }
  m.touch = hit;
}
const clampN = (v, a) => Math.max(-a, Math.min(a, v));

const nmWall = (x, z) => { const lx = WALL_X - PR - 0.02, lz = WALL_Z - PR - 0.02; return { x: Math.max(-lx, Math.min(lx, x)), z: Math.max(-lz, Math.min(lz, z)) }; };

/* ---------- WHERE THE GUARD STANDS, for the bot that guards and for the pull of a person's L2 alike. h: the man, led by what was seen of his speed; vc: how fast he was seen to come at the rim.
   He stands base in front of him where he can shoot; a man farther out than `far` is let go: he follows him out only `follow` of the way. Against a man who comes he keeps the room he needs to get up to that speed backwards (room + (vc - own)^2 / 2 back).
   He gives no ground nearer to the rim than `hold`: there he stands and his chest stops him ---------- */
const STAND = { base: 1.3, far: 7.3, follow: 0.35, room: 0.95, back: 4.5, most: 3.2, hold: 1.5, chest: 0.66, brake: 5.5 };
const omStand = (h, vc) => omHold(omStand0(h, vc), h);
function omStand0(h, vc) {
  const S = STAND, H = HOOPS[0], dx = H.x - h.x, dz = H.z - h.z, d = Math.hypot(dx, dz) || 1e-6, ux = dx / d, uz = dz / d, own = def.vx * ux + def.vz * uz, miss = Math.max(0, vc - Math.max(0, own));
  let gd = vc > 0.3 ? Math.max(S.base, Math.min(S.most, S.room + miss * miss / (2 * S.back))) : S.base; if (d > S.far + S.base) gd = Math.max(gd, S.base + (1 - S.follow) * (d - S.far - S.base));
  const s0 = d - gd, low = Math.max(0.35, Math.min(S.hold, d - S.chest)), stop = s0 - low < own * Math.abs(own) / (2 * S.brake), s = stop ? low : Math.max(low, s0), k = stop || s0 < low ? 0 : d > S.far + S.base && gd > S.base ? S.follow : 1;
  return { x: H.x - ux * s, z: H.z - uz * s, k };   // k: how much of the man's own way along the line his place goes with him
}

// what the guard sees, his reaction time late: whether his man backs in (L2 with the ball), and for how long
function omStep(dt) {
  const G = OM; G.h.push({ t: simTime, low: ctl.state === 'dribble' && !ctl.pending && stance.mode === 'protect' });
  while (G.h.length > 1 && G.h[1].t <= simTime - D3.lag + 1e-9) G.h.shift(); const s = G.h[0]; if (s.t > simTime - D3.lag + 0.02) return;
  G.back = s.low ? G.back + dt : 0;
}
const omBacks = () => OM.back > 0 && ctl.state === 'dribble' && !ctl.pending;
// a man who backs in gets no ground for nothing: the place is on his line to the rim, no nearer to the rim than the guard is now. Farther than `leave` from him the guard steps up as ever
function omHold(q, h) {
  if (!omBacks()) return q; const H = HOOPS[0], t = defBody.translation(), dx = H.x - h.x, dz = H.z - h.z, d = Math.hypot(dx, dz) || 1e-6, own = Math.max(0.35, Math.min(d - 0.61, ((H.x - t.x) * dx + (H.z - t.z) * dz) / d)), was = ((H.x - q.x) * dx + (H.z - q.z) * dz) / d;
  if (own < 0.36 && d > 1.5 && d - own > 3) return q; const s = d - own > D3.leave ? Math.max(own, was) : own; return { x: H.x - dx / d * s, z: H.z - dz / d * s, k: 0 };
}
// the man's legs: a hard step, then his feet come after. Only while the two touch
const omPush = (A, wa, c) => A.who === 'you' && stance.mode === 'protect' && c.on && (simTime - c.t0) % (D3.push + D3.rest) > D3.push ? { x: 0, z: 0 } : wa;
// does he keep his chest to his man? As long as he sees him go slower than a backpedal goes, near him and not past him. Only a man who really runs turns him round
function omSquare(t, seen) {
  if (ctl.state === 'free' || def.input && CTX.dfn.ctrl === 'pad') return false; const m = defSeenOn(seen), H = HOOPS[0], R = Math.hypot(t.x - seen.x, t.z - seen.z);
  return R < 3.2 && Math.hypot(m.vx, m.vz) < (def.stance === 'open' ? D3.slow[0] : D3.slow[1]) && (R < 0.3 || dAng(Math.atan2(t.x - seen.x, t.z - seen.z), Math.atan2(H.x - seen.x, H.z - seen.z)) < 80);
}
// the stick of a person who runs without L2, turned toward his place: at most D3.bend degrees, nothing when he steers away from it
function omBend(sw, t, seen) {
  if (!(sw.m > 0) || def.input.protect || ctl.state !== 'dribble' || ctl.pending || CTX.dfn.ctrl !== 'pad') return sw;
  const g = defGuardPoint(seen, defSeenClosing(seen)), gx = g.x - t.x, gz = g.z - t.z, d = Math.hypot(gx, gz); if (d < 0.15) return sw;
  const a = Math.atan2(sw.x, sw.z), e0 = Math.atan2(gx, gz) - a, e = Math.atan2(Math.sin(e0), Math.cos(e0)), w = Math.max(0, Math.min(1, (Math.PI / 2 - Math.abs(e)) / (Math.PI / 4))) * Math.min(1, d / 0.6), most = D3.bend * Math.PI / 180, b = Math.max(-most, Math.min(most, e * w));
  return { x: Math.sin(a + b), z: Math.cos(a + b), m: sw.m };
}

/* ---------- a block from beside or behind ---------- */
const omAside = () => { const p = playerBody.translation(), t = defBody.translation(), H = HOOPS[0]; return dAng(Math.atan2(t.x - p.x, t.z - p.z), Math.atan2(H.x - p.x, H.z - p.z)) > D3.side; };
// from his jump, or from the shot if he is in the air already: is he a chaser? Then the straight arm is not used at all
function omChase(jump) { if (OM.ch || dunkGoing()) return !!OM.ch; const pd = ctl.pending; if (!(pd && pd.kind === 'shot') && !pl.finGather && !(jump && ctl.state === 'dribble') || !omAside()) return false; OM.ch = { side: null, t0: simTime, near: 9, got: null }; return true; }
// he keeps his run when he jumps, but not more of it than a jump leaves (D3.fly m/s, a guess)
function omFly(vx, vz) { const l = Math.hypot(vx, vz), k = l > D3.fly ? D3.fly / l : 1; def.vx = vx * k; def.vz = vz * k; }
// a man in the air with his shot is not carried along by the one who runs up behind or beside him: the body in his back stops there (today it shoves him under the rim and past it). Fouls on, running into him is one
function omNoShove(A, B, c) {
  if (A.who !== 'you' || B.who !== 'def') return; const pd = ctl.pending; if (!(pd && pd.kind === 'shot') || pl.grounded) { OM.sv = null; return; }
  if (!OM.sv || OM.sv.at !== pd.start) { const f = pd.plan; OM.sv = f ? { at: pd.start, x: (f.cx ?? f.ux) * f.carry, z: (f.cz ?? f.uz) * f.carry } : { at: pd.start, x: pl.vx, z: pl.vz }; }
  if (c.on && omAside()) c.v = Math.max(c.v, OM.sv.x * c.nx + OM.sv.z * c.nz);
}
// where the ball will be s seconds from now, by what he can know: until his reaction time has passed since the shot began, only that it goes on with the man; then the way a shot of that kind goes to the hand's highest point
function omBallAt() {
  const pd = ctl.pending, q = ballBody.translation(), v = ballBody.linvel(), A = reachBody('you');
  if (ctl.state === 'free') return s => ({ x: q.x + v.x * s, y: q.y + v.y * s - 0.5 * P.gravity * s * s, z: q.z + v.z * s });
  if (pd && pd.kind === 'shot' && simTime - pd.start >= D3.lag) { const tl = pd.finish ? finishTimeline(pd) : null, t = simTime - pd.start; if (tl) return s => tl.ballAt(Math.min(tl.release, t + s)); const e = plAnchor('shoot', playerBody.translation(), pl.yaw); return s => ({ x: e.x + A.vx * s, y: e.y + (pl.grounded ? 0 : A.vy * s - 0.5 * P.gravity * s * s), z: e.z + A.vz * s }); }
  return s => ({ x: q.x + A.vx * s, y: q.y, z: q.z + A.vz * s });
}
function omReach(dt) {
  const k = OM.ch; if (!k) { if (!def.grounded) omChase(false); return; }
  if (def.grounded && def.jumpAt < 0 && simTime - k.t0 > 0.05 || k.got) { if (!k.end) k.end = simTime; if (simTime - k.end > REACH_LOWER) OM.ch = null; return; }
  const b = dunkMan(CTX.dfn), A = { ...reachBody('you'), m: P.plWeight, str: P.rateStrength }, H = goalFor(A.x), arm = reachArm(b), r = P.ballRadius + b.hr, W = omBallAt();
  if (!k.side) { k.side = reachEnvelope(b, W(0.15)).side; dunkReady(k, b, arm); }
  let best = null; for (let i = 0; i <= 12; i++) { const s = i * 0.04, Q = W(s), B = dunkAt(b, s), S = reachShoulders(B)[k.side], ds = Math.hypot(Q.x - S.x, Q.y - S.y, Q.z - S.z) || 1, late = Math.max(0, Math.hypot(Q.x - B.x - k.x, Q.y - B.feetY - k.y, Q.z - B.z - k.z) - r - P.dunkHandSpeed * s), far = Math.max(0, ds - arm - r) + late; if (!best || far < best.far - 1e-9) best = { far, Q, B, S, ds }; if (far === 0) break; }
  const f = dunkHandLen(b) / 2 / best.ds, g = reachClamp(best.S, { x: best.Q.x + (best.Q.x - best.S.x) * f, y: best.Q.y + (best.Q.y - best.S.y) * f, z: best.Q.z + (best.Q.z - best.S.z) * f }, arm);
  dunkHandGo(k, { x: g.x - best.B.x, y: g.y - best.B.feetY, z: g.z - best.B.z }, b, A, H, arm, dt);
  const q = ballBody.translation(), pd = ctl.pending, tip = { x: b.x + k.x, y: b.feetY + k.y, z: b.z + k.z }; k.near = Math.min(k.near, Math.hypot(q.x - tip.x, q.y - tip.y, q.z - tip.z) - r);
  const flies = ctl.state === 'free' && ctl.lastRelease && ctl.lastRelease.kind === 'shot' && track && track.kind === 'shot' && !track.rim && !track.board && ballBody.linvel().y > 0; if (!(pd && pd.kind === 'shot') && !flies) return;
  const o = dunkOn(k, b, q, A, H); if (!o) return;
  const v = ballBody.linvel(), dot = u => u.x * o.n.x + u.y * o.n.y + u.z * o.n.z;
  if (flies) { if (dot(o.w) <= dot(v)) return; k.got = 'air'; def.blockDone = false; defDeflect(q, o.c, P.defBlockBounce, P.defSwat, true, 0, { a: reachShoulders(b)[k.side], b: tip }); return; }
  // still in the shooter's hand: hand against hand, as at a dunk (dunkBehind). His palm is under and behind the ball: it holds what comes from above and in front, and only its skin's grip holds it against a push out of the hand
  const va = dot(v); if (dot(o.w) <= va) return; const l = Math.hypot(0.45, 0.9), c = -(o.n.x * Math.sin(A.yaw) * 0.45 + o.n.y * 0.9 + o.n.z * Math.cos(A.yaw) * 0.45) / l, palm = Math.max(0, Math.min(1, c + DUNK_GRIP * Math.sqrt(Math.max(0, 1 - c * c)))), bA = dot({ x: A.vx, y: A.vy, z: A.vz }), bb = dot({ x: b.vx, y: b.vy, z: b.vz });
  const a = palm * dunkBehind(A, -bA, bA - va, pd.finish ? 1 : 2), e = dunkBehind(b, bb, dot(o.w) - bb, 1); if (e <= a) { k.got = 'held'; return; }
  const mA = DUNK_ARM * A.m + P.ballMass, mB = DUNK_ARM * b.m, u = Math.min(5, (e - a) / (mA + mB)), w = { x: (v.x * mA + o.w.x * mB) / (mA + mB), y: (v.y * mA + o.w.y * mB) / (mA + mB), z: (v.z * mA + o.w.z * mB) / (mA + mB) }, wn = dot(w), out = { x: w.x + o.n.x * (u - wn), y: w.y + o.n.y * (u - wn), z: w.z + o.n.z * (u - wn) };
  k.got = 'hand'; defContest(q, pd.plan ? pd.plan.takeoff : undefined); ctl.pending = null; pl.facingLock = false; ballBody.setGravityScale(1, true); ballBody.setLinvel(out, true); setState('free', 'shot'); ctl.cooldown = P.pickupCooldown;
  ctl.lastRelease = { kind: 'shot', finish: pd.finish, x: q.x, z: q.z, t: simTime, v: out, hand: null, aimD: 0, aimY: H.y, apex: false, crossed: false }; Object.assign(ballState, { peak: null, bounces: 0, rising: false }); startShotTrack({ x: q.x, y: q.y, z: q.z }, { h: H }, 'shot');
  def.releaseT = simTime; def.blockDone = true; def.sinceRel = 0; def.blockStep = -1; rulesTouch('def', null); statsBlock(CTX.dfn); endShot(false, 'blocked');
}
// drawn: the hand where the game has it
function omReachDrawn(c, feet) { const k = OM.ch; if (!k || !k.side) return null; const w = k.end ? Math.max(0, 1 - (simTime - k.end) / REACH_LOWER) : Math.min(1, (simTime - k.t0) / 0.08); return { L: null, R: null, [k.side]: { x: c.x + k.x, y: c.y - feet + k.y, z: c.z + k.z, w } }; }

/* ---------- his ball and the other man's body (dribbleTouch, M153, for a ball that is worked out). From the touch on nobody helps it: he has it again if his own hand gets there, else it is the game's free ball ---------- */
// Near a man in front of him the ball is bounced farther back and a little farther out, so that his own body is between the two; the plan of the next bounce is told where (omGo)
function omShield() {
  const p = playerBody.translation(), t = defBody.translation(), dx = t.x - p.x, dz = t.z - p.z, R = Math.hypot(dx, dz), f = (dx * Math.sin(pl.yaw) + dz * Math.cos(pl.yaw)) / (R || 1), w = Math.max(0, Math.min(1, (1.7 - R) / 0.7)) * Math.max(0, Math.min(1, f * 1.5));
  OM.sh = w;
}
// his dribble for this step (nmLead). ball.js is not touched: its settings are other ones for the length of the call. OM.sh: how much the ball is kept away; a ball that has met the other man's body is helped by nobody till a hand has it again
const OM_BALL = nmBallOf.S, OM_KEEP = Object.freeze({ out: OM_BALL.out, ahead: OM_BALL.ahead, spin: OM_BALL.spin, air: OM_BALL.air });
function omGo(b, m, st, dt) {
  const w = OM.sh; if (w > 0) { OM_BALL.out = OM_KEEP.out.map(v => v + 0.08 * w); OM_BALL.ahead = OM_KEEP.ahead.map(v => v - 0.4 * w); } if (b.touched) OM_BALL.spin = OM_BALL.air = 0;
  try { return nmBallOf.go(b, m, st, dt); } finally { Object.assign(OM_BALL, OM_KEEP); }
}
function omBall() {
  omReach(1 / P.hz); const b = NM.b; OM.sh = 0; if (!b || !def.on) return; omShield(); if (ctl.state !== 'dribble') return;
  const t = defBody.translation(), r = P.ballRadius, D = PR + r, dx = b.x - t.x, dz = b.z - t.z, d = Math.hypot(dx, dz), top = t.y - FEET + P.defHeight;
  if (d < D && d > 1e-6 && b.y < top) {
    const nx = dx / d, nz = dz / d, into = (b.vx - def.vx) * nx + (b.vz - def.vz) * nz, hand = b.state !== 'air'; b.x = t.x + nx * D; b.z = t.z + nz * D;
    if (into < 0) { const k = -(hand ? 1 : 1 + P.bumpBounce) * into; b.vx += nx * k; b.vz += nz * k; if (!hand) { if (!b.touched) b.touched = simTime; b.free = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz }; b.m = null; b.look = 0; b.loose = true; } }
    nmBallSet();
  }
  if (b.touched && b.state !== 'air') b.touched = 0;
  if (b.touched && simTime - b.touched > 0.1 && (!b.m || b.m.over > 0.05 || b.n > 1)) { b.touched = 0; knockLoose({ x: 0, y: 0, z: 0 }, 'off his body, out of the dribbler\'s reach', { by: null }); }
}

// His arms go no faster than an arm does (m a step, seen from his own body) when he drops into the stance, comes out of it, or the body changes hands between the two ways of moving
function omEase(F) {
  if (!F) return; const c = defBody.translation(), q = OM.G.arm && simTime - OM.G.arm.t < 0.02 ? OM.G.arm : null, most = 0.09, now = { t: simTime };
  for (const k of ['el', 'wr', 'hd']) { now[k] = {}; for (const s of [1, -1]) { const v = F[k][s].clone(); v.x -= c.x; v.y -= c.y; v.z -= c.z; if (q) { const d = v.clone().sub(q[k][s]), l = d.length(); if (l > most) v.copy(q[k][s]).addScaledVector(d, most / l); } now[k][s] = v; F[k][s] = v.clone(); F[k][s].x += c.x; F[k][s].y += c.y; F[k][s].z += c.z; } } OM.G.arm = now;
}

// an arm is as long as it is: a fade between two poses, or a hand out for a ball far off, may not stretch it
function omBones(F) {
  if (!F) return; const L = Man.LEN, A = L.elbowL, B = L.wristL, C = L.tipL;
  for (const s of [1, -1]) { const S = F.sh[s], W = F.wr[s], hd = F.hd[s].clone().sub(W), v = W.clone().sub(S), l = v.length() || 1e-6; v.divideScalar(l); const m = Math.max(Math.abs(A - B) + 0.01, Math.min(A + B - 1e-3, l)); if (Math.abs(F.el[s].distanceTo(S) - A) < 0.005 && Math.abs(W.distanceTo(F.el[s]) - B) < 0.005 && Math.abs(hd.length() - C) < 0.005) continue;
    const x = (A * A + m * m - B * B) / (2 * m), y = Math.sqrt(Math.max(0, A * A - x * x)), pole = F.el[s].clone().sub(S); pole.addScaledVector(v, -pole.dot(v)); if (pole.lengthSq() < 1e-6) pole.set(0, -1, 0).addScaledVector(v, v.y); pole.normalize();
    F.el[s] = S.clone().addScaledVector(v, x).addScaledVector(pole, y); F.wr[s] = S.clone().addScaledVector(v, m); if (hd.lengthSq() < 1e-6) hd.copy(v); F.hd[s] = F.wr[s].clone().addScaledVector(hd.normalize(), C); }
}

// a hand that is out for the ball (a loose ball, or his block from behind), on his own arm
function omArms(F, h) {
  if (!h) return; for (const [n, s] of [['L', 1], ['R', -1]]) { const q = h[n]; if (!q || !(q.w > 0)) continue; const S = F.sh[s], E = F.el[s], W = F.wr[s], T = F.hd[s], A = E.distanceTo(S), B = W.distanceTo(E), C = T.distanceTo(W), w = q.w * q.w * (3 - 2 * q.w);
    const tip = T.clone().lerp(new THREE.Vector3(q.x, q.y, q.z), w), u = tip.clone().sub(S), l = u.length() || 1e-6; u.divideScalar(l); const hd = T.clone().sub(W).normalize().lerp(u, w).normalize(), wr = tip.clone().addScaledVector(hd, -C), v = wr.clone().sub(S), m = Math.max(0.12, Math.min((A + B) * 0.995, v.length())); v.normalize();
    const x = (A * A + m * m - B * B) / (2 * m), y = Math.sqrt(Math.max(0, A * A - x * x)), pole = E.clone().sub(S); pole.addScaledVector(v, -pole.dot(v)); if (pole.lengthSq() < 1e-5) pole.set(0, -1, 0).addScaledVector(v, v.y); pole.normalize();
    F.el[s] = S.clone().addScaledVector(v, x).addScaledVector(pole, y); F.wr[s] = S.clone().addScaledVector(v, m); F.hd[s] = F.wr[s].clone().addScaledVector(hd, C); nmSide(F, s, sbSkel(P.plHeight, P.plWingspan).D); }
}


/* ---------- drawn: both men, once a step ---------- */
function omPose(dt) {
  nmCapture(dt); nmPose(dt); if (NM.F) { const p = playerBody.translation(); omArms(NM.F, looseDrawn(p, p.x, p.y - PLFEET, p.z, pl.yaw)); omBones(NM.F); }
  asGuard(() => nmPose(dt)); const F = OM.G.F; if (F) { asGuard(() => omArms(F, omReachDrawn(defBody.translation(), FEET))); omEase(F); omBones(F); }
}
function omDraw(a) { nmDraw(a); asGuard(() => nmDraw(a)); handMesh.visible = defHand.visible = defArm.visible = false; }

/* ---------- THE BOT WITH THE BALL: the page's own, which is what CJ guarded. It sees the guard 0.2 s late, goes at the rim past one of his shoulders; when he is still in front it changes hands, stops and goes, or turns back;
   shoots near the rim, when left alone, or late. New here: free throws, and a ball it took over is brought out behind the arc first. null: the game's own bot decides (a loose ball, a dead one) ---------- */
function omBot() {
  const now = simTime, o = { ...BOT_NEUTRAL }, has = ctl.state === 'dribble' || ctl.state === 'held', ft = rules.phase === 'ft'; if (!has && !ctl.pending || rules.phase !== 'live' && !ft) { OM.B = null; return null; }
  const B = OM.B || (OM.B = { seen: [], side: Math.random() < 0.5 ? 1 : -1, kind: 'plain', since: now, next: 0, ask: 0, up: false, t0: now, at: 0, did: false }), p = playerBody.translation(), t = defBody.translation(), H = HOOPS[0]; B.seen.push({ t: now, x: t.x, z: t.z }); while (B.seen.length > 2 && B.seen[1].t < now - 0.2) B.seen.shift(); const g = B.seen[0];
  if (B.ask) { const pd = ctl.pending; if (!B.up && (!pd || !pd.held || shotMeterValue(pd) < shooterRelease(pl).at - 0.01) && now - B.ask < 1.6) o.rs = { x: 0, y: 1, m: 1 }; else B.up = true; if (B.up && ctl.state === 'dribble' && now - B.ask > 2) { B.ask = 0; B.up = false; } if (!pd && !B.up && !ft) Object.assign(o, botStick(H.x - p.x, H.z - p.z, 1)); return o; }
  if (ft) { if (now - B.t0 > 0.6 && !rules.restart) B.ask = now; return o; }
  if (!rules.cleared) { B.t0 = B.since = now; return Object.assign(o, botStick(H.x - 7.8 - p.x, Math.max(-3, Math.min(3, p.z)) - p.z, 1)); }
  const ux0 = H.x - p.x, uz0 = H.z - p.z, d = Math.hypot(ux0, uz0), ux = ux0 / d, uz = uz0 / d, gx = g.x - p.x, gz = g.z - p.z, al = gx * ux + gz * uz, la = gx * uz - gz * ux, gd = Math.hypot(gx, gz), left = Math.min(14 - (now - B.t0), rules.shot);   // la: how far he stands to one side
  const inFront = al > 0.2 && al < 2 && Math.abs(la) < 0.7;
  if (d < 2.4 || d < 7 && gd > 2.2 && now - B.t0 > 2 || left < 2.5) { B.ask = now; return o; }
  if (B.kind === 'plain' && now > B.next) { B.next = now + 0.5; if (inFront && now - B.since > 0.9) { const q = Math.random(); B.kind = q < 0.4 ? 'hands' : q < 0.7 ? 'stop' : 'back'; B.at = now; B.did = false; B.side = -B.side; } }
  if (B.kind === 'hands' && !B.did && NM.b) { B.did = true; o.jump = true; }
  if (B.kind === 'stop' && now - B.at < 0.45) return o;
  if (B.kind === 'back' && now - B.at < 0.6) return Object.assign(o, botStick(-ux, -uz, 1));
  if (B.kind !== 'plain' && now - B.at > (B.kind === 'hands' ? 0.5 : B.kind === 'stop' ? 0.9 : 1.2)) { B.kind = 'plain'; B.since = now; B.next = now + 0.5; }
  let ax = H.x, az = H.z; if (al > 0.1 && Math.abs(la) < 1.1) { ax = g.x + uz * B.side * 1.0 + ux * 0.2; az = g.z - ux * B.side * 1.0 + uz * 0.2; }
  return Object.assign(o, botStick(ax - p.x, az - p.z, 1));
}
