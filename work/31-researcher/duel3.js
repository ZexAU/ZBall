// duel3.js (lab, topic 31, 31-researcher): ONE AGAINST ONE, THIRD ROUND. Loaded after topic 30's duel.js, which it adds to. Every part has its own switch in DUEL; all at 0 it is guard L as he was.
//   DUEL.square  he keeps his chest to his man as long as a slide or a backpedal is fast enough (nothing else turned him round)
//   DUEL.chest   a man who backs in (L2 with the ball) is met where the guard stands; the bodies' own sums (contact.js) say who gives; the man's legs push in steps
//   DUEL.trust   how much ground a start deserves: he believes it fully once he has seen the man come this many metres in one push
//   DUEL.mem     he remembers how often this man's starts were no drives (counted, no dice)
//   DUEL.run     a person who runs without L2: his stick is bent toward his place, 0 to 1
//   DUEL.reach   a block from beside or behind: a hand that goes for the ball at a hand's speed, on his own arm
'use strict';
Object.assign(DUEL, { square: 0, chest: 0, trust: 0, mem: 0, run: 0, reach: 0, sv: null, g3: null, M: null, ch: null, chLog: null });
const D3 = { lag: 0.2, still: 0.4, ask: 1.5, push: 0.3, rest: 0.3, leave: 1.15, lean: 0.25, shy: 0.35, bend: 35, side: 60, slow: [2.4, 3], fly: 2 };
const g3New = () => ({ h: [], run: 0, back: 0, ep: null, n: -1 });
const memNew = () => ({ fakes: 0, drives: 0, w: 1 });
// what he sees, his reaction time late: how fast the man comes at the rim, how many metres he has come in this push, and whether he backs in
function duel3Step(dt) {
  if (!DUEL.M) DUEL.M = memNew(); if (!DUEL.g3 || DUEL.g3.n !== DUEL.n) { DUEL.g3 = g3New(); DUEL.g3.n = DUEL.n; DUEL.ch = null; } if (DUEL.phase !== 'live') return;
  const G = DUEL.g3, p = playerBody.translation(), t = defBody.translation(), H = duelRim(), d = Math.hypot(H.x - p.x, H.z - p.z) || 1e-6, has = ctl.state === 'dribble' && !ctl.pending;
  G.h.push({ t: simTime, d, v: (pl.vx * (H.x - p.x) + pl.vz * (H.z - p.z)) / d, low: has && stance.mode === 'protect', has, by: d < Math.hypot(H.x - t.x, H.z - t.z) - 0.3 });
  while (G.h.length > 1 && G.h[1].t <= simTime - D3.lag + 1e-9) G.h.shift(); const s = G.h[0]; if (s.t > simTime - D3.lag + 0.02) return;
  G.run = s.v < D3.still ? 0 : G.run + s.v * dt; G.back = s.low ? G.back + dt : 0; G.seen = s;
  // one push of his: a drive if it got him past, or near the rim; a fake if it ended farther out
  const M = DUEL.M; if (!G.ep && s.has && !s.low && s.v > D3.ask) G.ep = { d: s.d };
  if (G.ep) { const drive = s.by || s.d < 3, over = s.v < 0.3 || !s.has; if (drive || over) { if (drive) M.drives = M.drives * 0.9 + 1, M.fakes *= 0.9; else M.fakes = M.fakes * 0.9 + 1, M.drives *= 0.9; G.ep = null; M.w = Math.max(D3.shy, Math.min(1, 2 * (M.drives + 1) / (M.fakes + M.drives + 2))); } }
}
const duelW = () => DUEL.mem && DUEL.M ? DUEL.M.w : 1;
const duelBacks = () => DUEL.chest && DUEL.g3 && DUEL.g3.back > 0 && ctl.state === 'dribble' && !ctl.pending;
// how far he believes that a start goes on, 0 to 1: full once he has seen the man come DUEL.trust metres in one push (more of them for a man who has faked him, duelW). It scales the guess where the man is by now and
// the speed his place goes back with. A man who has shown fakes is also met from a little nearer
const duelBelief = () => !DUEL.trust || !DUEL.g3 ? 1 : Math.min(1, DUEL.g3.run * duelW() / DUEL.trust);
const duelNearer = () => D3.lean * (1 - duelW());
// a man who backs in gets no ground for nothing: the place is on his line to the rim, no nearer to the rim than the guard is now. Farther than `leave` from him the guard steps up as ever
function duelHold(q, h) {
  if (!duelBacks()) return q; const H = duelRim(), t = defBody.translation(), dx = H.x - h.x, dz = H.z - h.z, d = Math.hypot(dx, dz) || 1e-6, own = Math.max(0.35, Math.min(d - 0.61, ((H.x - t.x) * dx + (H.z - t.z) * dz) / d)), was = ((H.x - q.x) * dx + (H.z - q.z) * dz) / d;
  if (own < 0.36 && d > 1.5 && d - own > 3) return q; const s = d - own > D3.leave ? Math.max(own, was) : own; return { x: H.x - dx / d * s, z: H.z - dz / d * s, k: 0 };
}
// the man's legs: a hard step, then his feet come after. Only while the two touch
const duelPush = (A, wa, c) => DUEL.chest && A.who === 'you' && stance.mode === 'protect' && c.on && (simTime - c.t0) % (D3.push + D3.rest) > D3.push ? { x: 0, z: 0 } : wa;
// does he keep his chest to his man? As long as he sees him go slower than a backpedal goes, near him and not past him. Only a man who really runs turns him round
function duelSquare(t, seen) {
  if (!DUEL.square || ctl.state === 'free' || def.input && CTX.dfn.ctrl === 'pad') return false; const m = defSeenOn(seen), H = duelRim(), R = Math.hypot(t.x - seen.x, t.z - seen.z);
  return R < 3.2 && Math.hypot(m.vx, m.vz) < (def.stance === 'open' ? D3.slow[0] : D3.slow[1]) && (R < 0.3 || dAng(Math.atan2(t.x - seen.x, t.z - seen.z), Math.atan2(H.x - seen.x, H.z - seen.z)) < 80);
}
// the stick of a person who runs without L2, turned toward his place: at most D3.bend degrees, nothing when he steers away from it
function duelBend(sw, t, seen) {
  if (!(DUEL.run > 0) || !(sw.m > 0) || def.input.protect || ctl.state !== 'dribble' || ctl.pending || CTX.dfn.ctrl !== 'pad') return sw;
  const g = defGuardPoint(seen, defSeenClosing(seen)), gx = g.x - t.x, gz = g.z - t.z, d = Math.hypot(gx, gz); if (d < 0.15) return sw;
  const a = Math.atan2(sw.x, sw.z), e0 = Math.atan2(gx, gz) - a, e = Math.atan2(Math.sin(e0), Math.cos(e0)), w = Math.max(0, Math.min(1, (Math.PI / 2 - Math.abs(e)) / (Math.PI / 4))) * Math.min(1, d / 0.6), most = D3.bend * Math.PI / 180 * DUEL.run, b = Math.max(-most, Math.min(most, e * w * DUEL.run));
  return { x: Math.sin(a + b), z: Math.cos(a + b), m: sw.m };
}

/* ---------- a block from beside or behind ---------- */
const duelAside = () => { const p = playerBody.translation(), t = defBody.translation(), H = duelRim(); return dAng(Math.atan2(t.x - p.x, t.z - p.z), Math.atan2(H.x - p.x, H.z - p.z)) > D3.side; };
// from his jump, or from the shot if he is in the air already: is he a chaser? Then the straight arm is not used at all
function duelChase(jump) { if (!DUEL.reach || DUEL.ch || dunkGoing()) return !!DUEL.ch; const pd = ctl.pending; if (!(pd && pd.kind === 'shot') && !pl.finGather && !(jump && ctl.state === 'dribble') || !duelAside()) return false; DUEL.ch = { side: null, t0: simTime, near: 9, got: null }; return true; }
// he keeps his run when he jumps, but not more of it than a jump leaves (D3.fly m/s, a guess)
function duelFly(vx, vz) { const l = Math.hypot(vx, vz), k = l > D3.fly ? D3.fly / l : 1; def.vx = vx * k; def.vz = vz * k; }
// a man in the air with his shot is not carried along by the one who runs up behind or beside him: the body in his back stops there (today it shoves him under the rim and past it). Fouls on, running into him is one
function duelNoShove(A, B, c) {
  if (!DUEL.reach || A.who !== 'you' || B.who !== 'def') return; const pd = ctl.pending; if (!(pd && pd.kind === 'shot') || pl.grounded) { DUEL.sv = null; return; }
  if (!DUEL.sv || DUEL.sv.at !== pd.start) { const f = pd.plan; DUEL.sv = f ? { at: pd.start, x: (f.cx ?? f.ux) * f.carry, z: (f.cz ?? f.uz) * f.carry } : { at: pd.start, x: pl.vx, z: pl.vz }; }
  if (c.on && duelAside()) c.v = Math.max(c.v, DUEL.sv.x * c.nx + DUEL.sv.z * c.nz);
}
// where the ball will be s seconds from now, by what he can know: until his reaction time has passed since the shot began, only that it goes on with the man; then the way a shot of that kind goes to the hand's highest point
function duelBallAt() {
  const pd = ctl.pending, q = ballBody.translation(), v = ballBody.linvel(), A = reachBody('you');
  if (ctl.state === 'free') return s => ({ x: q.x + v.x * s, y: q.y + v.y * s - 0.5 * P.gravity * s * s, z: q.z + v.z * s });
  if (pd && pd.kind === 'shot' && simTime - pd.start >= D3.lag) { const tl = pd.finish ? finishTimeline(pd) : null, t = simTime - pd.start; if (tl) return s => tl.ballAt(Math.min(tl.release, t + s)); const e = plAnchor('shoot', playerBody.translation(), pl.yaw); return s => ({ x: e.x + A.vx * s, y: e.y + (pl.grounded ? 0 : A.vy * s - 0.5 * P.gravity * s * s), z: e.z + A.vz * s }); }
  return s => ({ x: q.x + A.vx * s, y: q.y, z: q.z + A.vz * s });
}
function duelReach(dt) {
  const k = DUEL.ch; if (!DUEL.reach) return; if (!k) { if (!def.grounded) duelChase(false); return; }
  if (def.grounded && def.jumpAt < 0 && simTime - k.t0 > 0.05 || k.got) { if (!k.end) k.end = simTime; if (simTime - k.end > REACH_LOWER) DUEL.ch = null; return; }
  const b = dunkMan(CTX.dfn), A = { ...reachBody('you'), m: P.plWeight, str: P.rateStrength }, H = goalFor(A.x), arm = reachArm(b), r = P.ballRadius + b.hr, W = duelBallAt();
  if (!k.side) { k.side = reachEnvelope(b, W(0.15)).side; dunkReady(k, b, arm); }
  let best = null; for (let i = 0; i <= 12; i++) { const s = i * 0.04, Q = W(s), B = dunkAt(b, s), S = reachShoulders(B)[k.side], ds = Math.hypot(Q.x - S.x, Q.y - S.y, Q.z - S.z) || 1, late = Math.max(0, Math.hypot(Q.x - B.x - k.x, Q.y - B.feetY - k.y, Q.z - B.z - k.z) - r - P.dunkHandSpeed * s), far = Math.max(0, ds - arm - r) + late; if (!best || far < best.far - 1e-9) best = { far, Q, B, S, ds }; if (far === 0) break; }
  const f = dunkHandLen(b) / 2 / best.ds, g = reachClamp(best.S, { x: best.Q.x + (best.Q.x - best.S.x) * f, y: best.Q.y + (best.Q.y - best.S.y) * f, z: best.Q.z + (best.Q.z - best.S.z) * f }, arm);
  dunkHandGo(k, { x: g.x - best.B.x, y: g.y - best.B.feetY, z: g.z - best.B.z }, b, A, H, arm, dt);
  const q = ballBody.translation(), pd = ctl.pending, tip = { x: b.x + k.x, y: b.feetY + k.y, z: b.z + k.z }; k.near = Math.min(k.near, Math.hypot(q.x - tip.x, q.y - tip.y, q.z - tip.z) - r);
  const flies = ctl.state === 'free' && ctl.lastRelease && ctl.lastRelease.kind === 'shot' && track && track.kind === 'shot' && !track.rim && !track.board && ballBody.linvel().y > 0; if (!(pd && pd.kind === 'shot') && !flies) return;
  const o = dunkOn(k, b, q, A, H); if (!o) return;
  const v = ballBody.linvel(), dot = u => u.x * o.n.x + u.y * o.n.y + u.z * o.n.z;
  if (flies) { if (dot(o.w) <= dot(v)) return; k.got = 'air'; duelSay('reached it in the air'); def.blockDone = false; defDeflect(q, o.c, P.defBlockBounce, P.defSwat, true, 0, { a: reachShoulders(b)[k.side], b: tip }); return; }
  // still in the shooter's hand: hand against hand, as at a dunk (dunkBehind). His palm is under and behind the ball: it holds what comes from above and in front, and only its skin's grip holds it against a push out of the hand
  const va = dot(v); if (dot(o.w) <= va) return; const l = Math.hypot(0.45, 0.9), c = -(o.n.x * Math.sin(A.yaw) * 0.45 + o.n.y * 0.9 + o.n.z * Math.cos(A.yaw) * 0.45) / l, palm = Math.max(0, Math.min(1, c + DUNK_GRIP * Math.sqrt(Math.max(0, 1 - c * c)))), bA = dot({ x: A.vx, y: A.vy, z: A.vz }), bb = dot({ x: b.vx, y: b.vy, z: b.vz });
  const a = palm * dunkBehind(A, -bA, bA - va, pd.finish ? 1 : 2), e = dunkBehind(b, bb, dot(o.w) - bb, 1); if (e <= a) { k.got = 'held'; duelSay('his hand was thrown off'); return; }
  const mA = DUNK_ARM * A.m + P.ballMass, mB = DUNK_ARM * b.m, u = Math.min(5, (e - a) / (mA + mB)), w = { x: (v.x * mA + o.w.x * mB) / (mA + mB), y: (v.y * mA + o.w.y * mB) / (mA + mB), z: (v.z * mA + o.w.z * mB) / (mA + mB) }, wn = dot(w), out = { x: w.x + o.n.x * (u - wn), y: w.y + o.n.y * (u - wn), z: w.z + o.n.z * (u - wn) };
  k.got = 'hand'; duelSay('blocked from ' + (duelAside() ? 'behind' : 'front')); defContest(q, pd.plan ? pd.plan.takeoff : undefined); ctl.pending = null; pl.facingLock = false; ballBody.setGravityScale(1, true); ballBody.setLinvel(out, true); setState('free', 'shot'); ctl.cooldown = P.pickupCooldown;
  ctl.lastRelease = { kind: 'shot', finish: pd.finish, x: q.x, z: q.z, t: simTime, v: out, hand: null, aimD: 0, aimY: H.y, apex: false, crossed: false }; Object.assign(ballState, { peak: null, bounces: 0, rising: false }); startShotTrack({ x: q.x, y: q.y, z: q.z }, { h: H }, 'shot');
  def.releaseT = simTime; def.blockDone = true; def.sinceRel = 0; def.blockStep = -1; rulesTouch('def', null); statsBlock(CTX.dfn); endShot(false, 'blocked');
}
// drawn: the hand where the game has it
function duelReachDrawn(c, feet) { const k = DUEL.ch; if (!DUEL.reach || !k || !k.side) return null; const w = k.end ? Math.max(0, 1 - (simTime - k.end) / REACH_LOWER) : Math.min(1, (simTime - k.t0) / 0.08); return { L: null, R: null, [k.side]: { x: c.x + k.x, y: c.y - feet + k.y, z: c.z + k.z, w } }; }
