// duel.js (lab, topic 30, 30-researcher; begun from topic 26's): ONE AGAINST ONE, BOTH MEN OF THE NEW KIND, in a copy of the game. Not on main. patch.py puts it in as src/newman/duel.js and hooks it up.
// The man on the ball is NM (src/newman/newman.js) as he is. The man who guards him is GM: the same kind of state, led out of stepDefender's own wishes (def.wantX, def.wantZ: a person's stick, L2 and all, or today's guard bot).
//   way 'a': he leads always; near his man he is asked for the guarding pieces with his chest to him.   way 'b': plain running is his; near his man the game's own slide has the body.   way 't': today's guard, drawn (topic 26's 'today' has no picture beside the new man).
// Rounds, no rules of the game: the ball at 7.5 m, till it is in, missed, taken or 14 s are over. Then the other man attacks (DUEL.swap).
'use strict';
const DUEL = { on: false, way: 'a', swap: true, only: null, n: 0, phase: 'ready', t: 0, s: null, say: '', pts: { home: 0, away: 0 }, spot: 0, B: null, rows: [], events: [], hold: 1.0, r2: false, keepBody: true, tell: true, ballBody: true, open: false,
  keep: 2000, cam: false, stand: 0, shield: 0, ease: 0, slide: 3.6, faceTurn: 2.2, near: [2.2, 2.8], end: 1.2, lowTop: [2.6, 3.4], out: 0.7 };
let GM = null;
const duelOn = () => DUEL.on, duelMan = () => DUEL.on && DUEL.way !== 'today';
const duelRim = () => HOOPS[0], dAng = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * 57.29578;

/* ---------- the same code for the other man: the names newman.js works with point at the guard for the length of f ---------- */
function asGuard(f) {
  const k = { NM, pl, playerBody, att: CTX.att, an: ANIM.player, PLFEET, h: P.plHeight, w: P.plWingspan }; NM = GM; pl = def; playerBody = defBody; CTX.att = CTX.dfn; ANIM.player = ANIM.def; PLFEET = FEET; P.plHeight = P.defHeight; P.plWingspan = P.defWingspan;
  try { return f(); } finally { ANIM.def = ANIM.player; NM = k.NM; pl = k.pl; playerBody = k.playerBody; CTX.att = k.att; ANIM.player = k.an; PLFEET = k.PLFEET; P.plHeight = k.h; P.plWingspan = k.w; }
}
function gmMake(x, z, yaw) { GM = nmNew(); GM.m = Man.make({ x, z, yaw }); GM.J = Man.step(GM.m, { x: 0, z: 0 }, 1 / 120); GM.low = false; GM.sw = -9; if (DUEL.way === 't') GM.who = 'game'; }

/* ---------- bodies that meet: the game's own sums (contact.js) say how the two go on together. He is told three things: how fast he really goes, that the part of the stick that goes into the other body gets no farther than the
   two go together, and that he must look for another piece now ---------- */
function duelStick(who, sx, sz, pace) {
  contactWant(who, sx * pace, sz * pace); if (!DUEL.tell) return { x: sx, z: sz };
  for (const k in contact.pairs) { const c = contact.pairs[k]; if (!c.on || (c.a !== who && c.b !== who)) continue; const al = sx * c.nx + sz * c.nz, v = c.v / pace, n = c.a === who ? Math.min(al, v) : Math.max(al, v); sx += (n - al) * c.nx; sz += (n - al) * c.nz; }
  return { x: sx, z: sz };
}
function duelTouch(who, m, J, x0, z0, dt) {
  const o = who === 'you' ? defBody.translation() : playerBody.nextTranslation(); let x = m.x, z = m.z, vx = (x - x0) / dt, vz = (z - z0) / dt, hit = false;
  for (const k in contact.pairs) { const c = contact.pairs[k]; if (!c.on || (c.a !== who && c.b !== who)) continue; const al = vx * c.nx + vz * c.nz, n = c.a === who ? Math.min(al, c.v) : Math.max(al, c.v); if (Math.abs(n - al) > 0.02) hit = true; vx += (n - al) * c.nx; vz += (n - al) * c.nz; }
  x = x0 + vx * dt; z = z0 + vz * dt; const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) || 1e-6, least = 2 * PR + 0.012; if (d < least && !(who === 'you' && def.ghost)) { x = o.x + dx / d * least; z = o.z + dz / d * least; }
  const ex = x - m.x, ez = z - m.z; if (!(Math.hypot(ex, ez) > 1e-7)) { m.touch = false; return; }
  m.x = x; m.z = z; for (const k in J) { const q = J[k]; if (q && q.x !== undefined) { q.x += ex; q.z += ez; } }
  const ax = clampN(ex / dt, 6), az = clampN(ez / dt, 6);
  if (DUEL.tell) { m.vx += ax; m.vz += az; m.bx += ax; m.bz += az; const l = Math.hypot(m.vx, m.vz); if (l > 7) { m.vx *= 7 / l; m.vz *= 7 / l; } if (hit && !m.touch && !m.lock && m.searched > 0.05) m.must = true; }
  m.touch = hit;
}
const clampN = (v, a) => Math.max(-a, Math.min(a, v));

/* ---------- the guard, from inside stepDefender: true, he had the body this step ---------- */
function duelNear(t) {
  const p = playerBody.translation(), R = Math.hypot(t.x - p.x, t.z - p.z), H = duelRim(), off = dAng(Math.atan2(t.x - p.x, t.z - p.z), Math.atan2(H.x - p.x, H.z - p.z)), was = GM.who === 'game';
  return ctl.state !== 'free' && R < DUEL.near[was ? 1 : 0] && off < (was ? 80 : 60);
}
function duelLead(dt, t, seen) {
  if (!duelMan() || !GM) return false; if (DUEL.way === 't') { GM.who = 'game'; return false; }
  let game = !def.grounded || def.vy > 0 || def.jumpAt >= 0 || dunkGoing(); if (!game && DUEL.way === 'b') { const n = duelNear(t); game = simTime - GM.sw < 0.25 ? GM.who === 'game' : n; }
  if (game) { if (GM.who === 'man') { GM.who = 'game'; GM.turned = true; GM.sw = simTime; asGuard(nmSeedGame); } return false; }
  if (GM.who === 'game') { asGuard(nmComeBack); GM.who = 'man'; GM.turned = true; GM.sw = simTime; GM.low = false; }
  const m = GM.m, H = duelRim(), R = Math.hypot(t.x - seen.x, t.z - seen.z), face = Math.atan2(seen.x - t.x, seen.z - t.z), off = R > 0.3 ? dAng(face + Math.PI, Math.atan2(H.x - seen.x, H.z - seen.z)) : 0, loose = ctl.state === 'free';
  if (CTX.dfn.ctrl === 'pad') { const q = defSeenOn(seen), mv = Math.hypot(q.vx, q.vz); GM.low = !!(def.input && def.input.protect) && !loose && off < 100 && R < 6 && (!DUEL.open || mv < DUEL.lowTop[GM.low ? 1 : 0]); }
  else { const g = defGuardPoint(seen, defSeenClosing(seen)), dp = Math.hypot(g.x - t.x, g.z - t.z), q = defSeenOn(seen), mv = Math.hypot(q.vx, q.vz); GM.low = !loose && (GM.low ? R < 3.4 && off < 75 && dp < DUEL.out + 0.5 && mv < DUEL.lowTop[1] : R < 2.8 && off < 55 && dp < DUEL.out && mv < DUEL.lowTop[0]); }
  const pace = GM.low ? DUEL.slide : Man.S.jog; let sx = def.wantX / pace, sz = def.wantZ / pace; { const l = Math.hypot(sx, sz); if (l > 1) { sx /= l; sz /= l; } }
  const wx = WALL_X - PR - 0.1, wz = WALL_Z - PR - 0.1; if (Math.abs(t.x) > wx && sx * t.x > 0) sx = 0; if (Math.abs(t.z) > wz && sz * t.z > 0) sz = 0;
  const s = duelStick('def', sx, sz, pace), x0 = m.x, z0 = m.z; m.near = R < 1; const J = GM.J = Man.step(m, { x: s.x, z: s.z, low: GM.low, face, pace: DUEL.slide, turn: DUEL.faceTurn }, dt); duelTouch('def', m, J, x0, z0, dt);
  { const w = nmWall(m.x, m.z); if (w.x !== m.x || w.z !== m.z) { const ex = w.x - m.x, ez = w.z - m.z; m.x = w.x; m.z = w.z; for (const k in J) { const q = J[k]; if (q && q.x !== undefined) { q.x += ex; q.z += ez; } } } }
  if (m.log.length > 40) m.log.length = 0; if (m.says && m.says.length > 40) m.says.length = 0;
  Object.assign(def, { vx: m.vx, vy: 0, vz: m.vz, yaw: Math.atan2(Math.sin(m.yaw), Math.cos(m.yaw)), grounded: true, stance: GM.low ? 'square' : 'open', rp: null, plantT: 0, mvPh: 'man', riseG: 0 });
  defBody.setNextKinematicTranslation({ x: m.x, y: FEET, z: m.z }); return true;
}
const nmWall = (x, z) => { const lx = WALL_X - PR - 0.02, lz = WALL_Z - PR - 0.02; return { x: Math.max(-lx, Math.min(lx, x)), z: Math.max(-lz, Math.min(lz, z)) }; };

/* ---------- topic 30: WHERE THE GUARD STANDS (DUEL.stand), for the bot that guards and for the pull of a person's L2 alike. h: the man, led by what was seen of his speed; vc: how fast he was seen to come at the rim.
   He stands base in front of him where he can shoot; a man farther out than `far` is let go: he follows him out only `follow` of the way. Against a man who comes he keeps the room he needs to get up to that speed backwards (room + (vc - own)^2 / 2 back).
   He gives no ground nearer to the rim than `hold`: there he stands and his chest stops him ---------- */
const STAND = { base: 1.3, far: 7.3, follow: 0.35, room: 0.95, back: 4.5, most: 3.2, hold: 1.5, chest: 0.66, brake: 5.5 };
function duelStand(h, vc, t) {
  const S = STAND, H = duelRim(), dx = H.x - h.x, dz = H.z - h.z, d = Math.hypot(dx, dz) || 1e-6, ux = dx / d, uz = dz / d, own = def.vx * ux + def.vz * uz, miss = Math.max(0, vc - Math.max(0, own));
  let gd = vc > 0.3 ? Math.max(S.base, Math.min(S.most, S.room + miss * miss / (2 * S.back))) : S.base; if (d > S.far + S.base) gd = Math.max(gd, S.base + (1 - S.follow) * (d - S.far - S.base));
  const s0 = d - gd, low = Math.max(0.35, Math.min(S.hold, d - S.chest)), stop = s0 - low < own * Math.abs(own) / (2 * S.brake), s = stop ? low : Math.max(low, s0), k = stop || s0 < low ? 0 : d > S.far + S.base && gd > S.base ? S.follow : 1;
  return { x: H.x - ux * s, z: H.z - uz * s, k };   // k: how much of the man's own way along the line his place goes with him
}

/* ---------- his ball and the other man's body (dribbleTouch, M153, for a ball that is worked out). From the touch on nobody helps it: he has it again if his own hand gets there, else it is the game's free ball ---------- */
// topic 30, DUEL.shield: near a man in front of him the ball is bounced farther back and a little farther out, so that his own body is between the two; the plan of the next bounce is told where (ball.js, b.sh)
function duelShield(b) {
  const p = playerBody.translation(), t = defBody.translation(), dx = t.x - p.x, dz = t.z - p.z, R = Math.hypot(dx, dz), f = (dx * Math.sin(pl.yaw) + dz * Math.cos(pl.yaw)) / (R || 1), w = Math.max(0, Math.min(1, (1.7 - R) / 0.7)) * Math.max(0, Math.min(1, f * 1.5)) * DUEL.shield;
  if (!b.sh) b.sh = { out: 0, ahead: 0 }; b.sh.ahead = -0.4 * w; b.sh.out = 0.08 * w;
}
function duelBall() {
  const b = NM && NM.b; if (b && DUEL.shield && def.on) duelShield(b); else if (b && b.sh) b.sh = null; if (!b || !DUEL.ballBody || ctl.state !== 'dribble' || !def.on) return;
  const t = defBody.translation(), r = P.ballRadius, D = PR + r, dx = b.x - t.x, dz = b.z - t.z, d = Math.hypot(dx, dz), top = t.y - FEET + P.defHeight;
  if (d < D && d > 1e-6 && b.y < top) {
    const nx = dx / d, nz = dz / d, into = (b.vx - def.vx) * nx + (b.vz - def.vz) * nz, hand = b.state !== 'air'; b.x = t.x + nx * D; b.z = t.z + nz * D;
    if (into < 0) { const k = -(hand ? 1 : 1 + P.bumpBounce) * into; b.vx += nx * k; b.vz += nz * k; if (!hand) { if (!b.touched) { b.touched = simTime; duelSay('ball off his body'); } b.free = { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz }; b.m = null; b.look = 0; b.loose = true; } }
    nmBallSet();
  }
  if (b.touched && b.state !== 'air') b.touched = 0;
  if (b.touched && simTime - b.touched > 0.1 && (!b.m || b.m.over > 0.05 || b.n > 1)) { duelSay('loose off his body'); b.touched = 0; knockLoose({ x: 0, y: 0, z: 0 }, 'off his body, out of the dribbler\'s reach', { by: null }); }
}
function duelSay(e) { DUEL.events.push({ t: +simTime.toFixed(3), e }); if (DUEL.s) (DUEL.s.ev = DUEL.s.ev || []).push(e); }
// a hand on the loose ball that is not the attacker's
function duelGot(p) { DUEL.s.end = 'taken'; duelSay('taken'); setState('free', 'taken'); ballBody.setLinvel({ x: def.vx, y: 1, z: def.vz }, true); }

/* ---------- who steers: the pad has home 1 (blue), a bot the other ---------- */
function duelInputs(pad) {
  if (DUEL.phase !== 'live') { const q = { ...BOT_NEUTRAL }; return q; }
  const L = LOOSE.on || DUEL.s.loose, b = ballBody.translation();
  if (CTX.dfn.ctrl !== 'pad' && ctl.state === 'free' && L && simTime - LOOSE.t0 > looseLag(CTX.dfn)) { const t = defBody.translation(), v = ballBody.linvel(), T = Math.min(0.6, Math.hypot(b.x - t.x, b.z - t.z) / 5); def.input = { ...BOT_NEUTRAL, ...botStick(b.x + v.x * T - t.x, b.z + v.z * T - t.z, 1) }; }
  return CTX.att.ctrl === 'pad' ? { ...pad, reset: false, pass: false } : duelBot();
}
// THE SIMPLE BOT WITH THE BALL. It sees the guard its reaction (0.2 s) late; goes at the rim past one of his shoulders; when he is still in front it changes hands, stops and goes, or turns right round; shoots near the rim, when left alone, or late
function duelBot() {
  const s = DUEL.s, B = DUEL.B, o = { ...BOT_NEUTRAL }, p = playerBody.translation(), t = defBody.translation(), H = duelRim(), now = simTime; B.seen.push({ t: now, x: t.x, z: t.z }); while (B.seen.length > 2 && B.seen[1].t < now - 0.2) B.seen.shift(); const g = B.seen[0];
  if (B.ask) { const pd = ctl.pending; if (!B.up && (!pd || !pd.held || shotMeterValue(pd) < shooterRelease(pl).at - 0.01) && now - B.ask < 1.6) o.rs = { x: 0, y: 1, m: 1 }; else B.up = true; if (B.up && ctl.state === 'dribble' && now - B.ask > 2) { B.ask = 0; B.up = false; } if (!pd && !B.up) { const dx = H.x - p.x, dz = H.z - p.z; Object.assign(o, botStick(dx, dz, 1)); } return o; }
  if (ctl.state === 'free') { if (now - LOOSE.t0 > 0.2) { const b = ballBody.translation(), v = ballBody.linvel(); Object.assign(o, botStick(b.x + v.x * 0.2 - p.x, b.z + v.z * 0.2 - p.z, 1)); } return o; }
  const ux0 = H.x - p.x, uz0 = H.z - p.z, d = Math.hypot(ux0, uz0), ux = ux0 / d, uz = uz0 / d, gx = g.x - p.x, gz = g.z - p.z, al = gx * ux + gz * uz, la = gx * uz - gz * ux, gd = Math.hypot(gx, gz), left = 14 - (now - s.t0);   // la: how far he stands to one side
  const inFront = al > 0.2 && al < 2 && Math.abs(la) < 0.7;
  if (d < 2.4 || d < 7 && gd > 2.2 && now - s.t0 > 2 || left < 2.5) { B.ask = now; return o; }
  if (B.kind === 'plain' && now > B.next) { B.next = now + 0.5; if (inFront && now - B.since > 0.9) { const q = Math.random(); B.kind = q < 0.4 ? 'hands' : q < 0.7 ? 'stop' : 'back'; B.at = now; B.did = false; B.side = -B.side; duelSay(B.kind); s.tries[B.kind] = (s.tries[B.kind] || 0) + 1; s.cur = B.kind; s.curT = now; } }
  if (B.kind === 'hands' && !B.did && (!nmOn() || NM.b)) { B.did = true; if (nmOn()) o.jump = true; else requestMove('cross', 'the bot changes hands'); }
  if (B.kind === 'stop' && now - B.at < 0.45) return o;
  if (B.kind === 'back' && now - B.at < 0.6) { Object.assign(o, botStick(-ux, -uz, 1)); return o; }
  if (B.kind !== 'plain' && now - B.at > (B.kind === 'hands' ? 0.5 : B.kind === 'stop' ? 0.9 : 1.2)) { B.kind = 'plain'; B.since = now; B.next = now + 0.5; }
  let ax = H.x, az = H.z; if (al > 0.1 && Math.abs(la) < 1.1) { ax = g.x + uz * B.side * 1.0 + ux * 0.2; az = g.z - ux * B.side * 1.0 + uz * 0.2; }
  Object.assign(o, botStick(ax - p.x, az - p.z, 1)); if (DUEL.r2 && !nmOn()) o.sprint = al < 0.6 || Math.abs(la) > 0.5; return o;
}

/* ---------- rounds ---------- */
function duelPlace() {
  const S = DUEL, team = S.only || (S.swap && S.n % 2 ? 'away' : 'home'); rolesSwap(team, true); duelRoom(); const H = duelRim(), a = [0, 0.7, -0.7, 0.35, -0.35][S.spot++ % 5] + 0.2 * (Math.random() - 0.5), D0 = 7 + Math.random(), x = H.x - D0 * Math.cos(a), z = D0 * Math.sin(a), yaw = Math.atan2(H.x - x, H.z - z);
  setState('free', 'a new round'); LOOSE.on = false; LOOSE.men = {}; Object.assign(ctl, { cooldown: 0, lastRelease: null, incoming: null, buffer: null, pending: null, move: null, hit: null, recv: null }); Object.assign(stickShot, newStickShot()); handleInput = {}; contact.pairs = {}; contact.wish = {};
  if (NM) { NM.b = null; } Object.assign(pl, newPl(), { yaw, grounded: true }); playerBody.setTranslation({ x, y: PLFEET, z }, true); playerBody.setNextKinematicTranslation({ x, y: PLFEET, z });
  const gx = x + (H.x - x) / D0 * 1.7, gz = z + (H.z - z) / D0 * 1.7, gy = yaw + Math.PI; defSetOn(true, true); defBody.setTranslation({ x: gx, y: FEET, z: gz }, true); defBody.setNextKinematicTranslation({ x: gx, y: FEET, z: gz }); Object.assign(def, { px: gx, py: FEET, pz: gz, yaw: gy, pyaw: gy, vx: 0, vy: 0, vz: 0, grounded: true, jumpAt: -1, pk: null, pokeCd: 0, wantX: 0, wantZ: 0, input: null });
  ballBody.setTranslation({ x: x + 0.3 * Math.sin(yaw), y: 1, z: z + 0.3 * Math.cos(yaw) }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true); setState('dribble', 'a new round'); ctl.phase = 'hand'; ctl.t = 0; stance.hand = 1;
  if (nmOn()) nmReset({ x, z, yaw, ball: true }); gmMake(gx, gz, gy); if (duelMan() && nmOn()) duelPose(1 / P.hz);
  if (CTX.att.fat || CTX.dfn.fat) { try { fatReset(); } catch (e) { /* no bar here */ } }
  S.n++; S.phase = 'ready'; S.t = 0; S.s = { n: S.n, team, way: S.way, t0: 0, by: 0, near: 0, tries: { plain: 1 }, past: {}, cur: 'plain', curT: 0, end: null, touch: 0, poke: 0, off: 0, gap: [], face: [] }; S.B = { seen: [], side: Math.random() < 0.5 ? 1 : -1, kind: 'plain', since: 0, next: 0, ask: 0, up: false };
  if (typeof duelPaint === 'function') duelPaint();
}
function duelTick(dt) {
  if (!DUEL.on) return; const S = DUEL, s = S.s; S.t += dt;
  if (S.phase === 'ready') { if (S.t >= S.hold) { S.phase = 'live'; s.t0 = s.curT = simTime; S.B.since = simTime; s.makes = score.makes; } return; }
  if (S.phase === 'over') { if (S.t >= S.end) duelPlace(); return; }
  const p = playerBody.translation(), t = defBody.translation(), H = duelRim(), b = ballBody.translation(), d = Math.hypot(H.x - p.x, H.z - p.z), g = Math.hypot(H.x - t.x, H.z - t.z), R = Math.hypot(p.x - t.x, p.z - t.z), pd = ctl.pending;
  if (ctl.state === 'dribble' && !pd) { // by him: 0.3 m nearer the rim than he is, from within 3.5 m
    s.gap.push(R); s.face.push(dAng(def.yaw, Math.atan2(p.x - t.x, p.z - t.z)));
    const by = d < g - 0.3 && R < 3.5; if (by && !s.isBy) { s.by++; s.past[s.cur] = (s.past[s.cur] || 0) + 1; duelSay('by him: ' + s.cur); } s.isBy = by || s.isBy && d < g; if (CTX.att.ctrl === 'bot' && S.B.kind === 'plain' && s.cur !== 'plain' && simTime - s.curT > 2) { s.cur = 'plain'; }
  }
  for (const k in contact.pairs) if (contact.pairs[k].on) s.touch += dt;
  if (pd && (pd.kind === 'shot' || pd.finish) && !s.shot) s.shot = { at: simTime, d: +d.toFixed(2), gap: +R.toFixed(2), kind: pd.finish || 'shot', front: g < d };
  if (ctl.state === 'free' && !pd && !s.shot && !s.loose) { s.loose = simTime; s.lost = (s.lost || 0) + 1; } if (ctl.state !== 'free') s.loose = 0;
  if (ctl.state === 'free' && s.shot && ctl.lastRelease && !s.out) s.out = simTime;
  let e = s.end; if (!e) { if (score.makes > s.makes) e = 'made'; else if (s.shot && s.out && simTime - s.out > 0.4 && b.y < 1.3) e = 'missed'; else if (s.shot && s.out && simTime - s.out > 5) e = 'missed'; else if (s.shot && !pd && !s.out && simTime - s.shot.at > 0.3 && ctl.state !== 'free') s.shot = null;
    else if (s.loose && simTime - s.loose > 3.5) e = 'nobody'; else if (Math.abs(b.z) > 7.5 || Math.abs(b.x) > 14) e = 'out'; else if (simTime - s.t0 > 14 && !s.shot) e = 'clock'; }
  if (!e) return; s.end = e; s.secs = +(simTime - s.t0).toFixed(2); const q = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0; s.gap = +q(s.gap).toFixed(2); s.face = +q(s.face).toFixed(0); S.rows.push(s); while (S.rows.length > S.keep) S.rows.shift();
  if (e === 'made') S.pts[s.team] += 1; S.phase = 'over'; S.t = 0; S.say = { made: 'It is in', missed: 'Missed', taken: 'Taken away', nobody: 'Nobody got the ball', out: 'Out', clock: 'Time is up' }[e]; if (typeof duelPaint === 'function') duelPaint();
}

/* ---------- drawing: both men once a step ---------- */
function duelCapture(dt) { nmGamePose0(dt); }
function duelPose(dt) {
  if (NM.who === 'game' || duelMan() && GM.who === 'game') duelCapture(dt);
  nmPose(dt); if (NM.F) duelArms(NM.F, 1, CTX.att, playerBody.translation(), PLFEET, pl.yaw, null);
  if (duelMan()) { asGuard(() => nmPose(dt)); if (GM.F && GM.who === 'man') duelArms(GM.F, -1, CTX.dfn, defBody.translation(), FEET, def.yaw, def); }
  duelBones(NM.F); if (duelMan()) { if (DUEL.ease) duelEase(GM.F); duelBones(GM.F); }
}
// topic 30, DUEL.ease: his arms go no faster than an arm does (m a step, seen from his own body) when he drops into the stance, comes out of it, or the body changes hands between the two ways of moving
function duelEase(F) {
  if (!F) return; const c = defBody.translation(), q = GM.arm && simTime - GM.arm.t < 0.02 ? GM.arm : null, most = 0.09, now = { t: simTime };
  for (const k of ['el', 'wr', 'hd']) { now[k] = {}; for (const s of [1, -1]) { const v = F[k][s].clone(); v.x -= c.x; v.y -= c.y; v.z -= c.z; if (q) { const d = v.clone().sub(q[k][s]), l = d.length(); if (l > most) v.copy(q[k][s]).addScaledVector(d, most / l); } now[k][s] = v; F[k][s] = v.clone(); F[k][s].x += c.x; F[k][s].y += c.y; F[k][s].z += c.z; } } GM.arm = now;
}
// an arm is as long as it is: a fade between two poses, or a hand out for a ball far off, may not stretch it
let BONE = null;
function duelBones(F) {
  if (!F) return; const G = [[F.sh, F.el], [F.el, F.wr], [F.wr, F.hd]]; if (!BONE) { const J = nmJoints(NM.J, sbSkel(P.plHeight, P.plWingspan).D); BONE = [J.el[1].distanceTo(J.sh[1]), J.wr[1].distanceTo(J.el[1]), J.hd[1].distanceTo(J.wr[1])]; }
  for (const s of [1, -1]) { const S = F.sh[s], W = F.wr[s], hd = F.hd[s].clone().sub(W), A = BONE[0], B = BONE[1], v = W.clone().sub(S), l = v.length() || 1e-6; v.divideScalar(l); const m = Math.max(Math.abs(A - B) + 0.01, Math.min(A + B - 1e-3, l)); if (Math.abs(F.el[s].distanceTo(S) - A) < 0.005 && Math.abs(W.distanceTo(F.el[s]) - B) < 0.005 && Math.abs(hd.length() - BONE[2]) < 0.005) continue;
    const x = (A * A + m * m - B * B) / (2 * m), y = Math.sqrt(Math.max(0, A * A - x * x)), pole = F.el[s].clone().sub(S); pole.addScaledVector(v, -pole.dot(v)); if (pole.lengthSq() < 1e-6) pole.set(0, -1, 0).addScaledVector(v, v.y); pole.normalize();
    F.el[s] = S.clone().addScaledVector(v, x).addScaledVector(pole, y); F.wr[s] = S.clone().addScaledVector(v, m); if (hd.lengthSq() < 1e-6) hd.copy(v); F.hd[s] = F.wr[s].clone().addScaledVector(hd.normalize(), BONE[2]); }
}
// a hand that is out for the ball (a poke, a loose ball) or up at a shot, on his own arm
function duelArms(F, who, p, c, feet, yaw, D) {
  let h = looseDrawn(p, c.x, c.y - feet, c.z, yaw) || (D ? pokeDrawn(D, c.x, c.y - feet, c.z, yaw) : null);
  if (D) { const up = ctl.pending && ctl.pending.kind === 'shot' && Math.hypot(c.x - playerBody.translation().x, c.z - playerBody.translation().z) < 3; GM.armUp = Math.max(0, Math.min(1, (GM.armUp || 0) + (up ? 1 : -1) / P.hz / 0.18)); if (GM.armUp > 0) { const a = defArmAt(c.x, c.y - feet, c.z, yaw); h = { L: h && h.L, R: { ...a.b, w: GM.armUp } }; } }
  if (!h) return; for (const [n, s] of [['L', 1], ['R', -1]]) { const q = h[n]; if (!q || !(q.w > 0)) continue; const S = F.sh[s], E = F.el[s], W = F.wr[s], T = F.hd[s], A = E.distanceTo(S), B = W.distanceTo(E), C = T.distanceTo(W), w = q.w * q.w * (3 - 2 * q.w);
    const tip = T.clone().lerp(new THREE.Vector3(q.x, q.y, q.z), w), u = tip.clone().sub(S), l = u.length() || 1e-6; u.divideScalar(l); const hd = T.clone().sub(W).normalize().lerp(u, w).normalize(), wr = tip.clone().addScaledVector(hd, -C), v = wr.clone().sub(S), m = Math.max(0.12, Math.min((A + B) * 0.995, v.length())); v.normalize();
    const x = (A * A + m * m - B * B) / (2 * m), y = Math.sqrt(Math.max(0, A * A - x * x)), pole = E.clone().sub(S); pole.addScaledVector(v, -pole.dot(v)); if (pole.lengthSq() < 1e-5) pole.set(0, -1, 0).addScaledVector(v, v.y); pole.normalize();
    F.el[s] = S.clone().addScaledVector(v, x).addScaledVector(pole, y); F.wr[s] = S.clone().addScaledVector(v, m); F.hd[s] = F.wr[s].clone().addScaledVector(hd, C); nmSide(F, s, sbSkel(P.defHeight, P.defWingspan).D); }
}
function duelDraw(a) { nmDraw(a); if (duelMan()) asGuard(() => nmDraw(a)); handMesh.visible = defHand.visible = defArm.visible = false; }

/* ---------- start ---------- */
// how far off he plays: way a needs 1.8 m and 1.6 m more at a fast man (his feet have no quick way back); way b and today the game's own 1.3 and 0.8
function duelRoom() { const a = duelMan() && DUEL.way === 'a'; P.defGuard = DUEL.guard || (a ? 1.8 : 1.3); P.defSag = a && !DUEL.guard ? 1.6 : 0.8; }
function duelStart(o = {}) {
  Object.assign(DUEL, o); P.defOn = true; DUEL.guard = o.guard || 0; duelRoom(); P.fatigueOn = 0; for (const p of [H1, A1]) { p.botDefends = true; if (!p.bot) p.bot = new Bot({ name: 'the other one' }); }
  Object.assign(P, { plHeight: NM_SIZE.h, plWingspan: NM_SIZE.w, defHeight: NM_SIZE.h, defWingspan: NM_SIZE.w }); applyPlayerSize(); ctxSave();
  H1.kit.off = pickKeys(OFF_KEYS); H1.kit.def = pickKeys(DEF_KEYS); A1.kit.off = { ...H1.kit.off }; A1.kit.def = { ...H1.kit.def }; if (o.kits) o.kits(H1, A1); Object.assign(P, CTX.att.kit.off, CTX.dfn.kit.def);
  DUEL.on = true; DUEL.n = 0; DUEL.rows = []; DUEL.pts = { home: 0, away: 0 }; duelPlace();
}
