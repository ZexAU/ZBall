// passread.js (P2, switch P.passRead): A DEFENDER READS A PASS FROM WHAT HE CAN SEE, AS LATE AS A PERSON SEES IT.
//
// Before this, a defender went for a pass only once it had left the passer's hands, and then at once, with no time to see it go
// (research/I2-passing.md §1, I9-odds.md §1: "a defender does not go for a pass until it has left the hands"). A person on the
// sticks sees more and later than that: the passer square up to a man and bring the ball in, and only a reaction later can his legs
// answer. So, for every bot defender (any of the five in 5v5, the man on the ball and the helper in 2v2):
//   1. The sign is the wind-up as it is drawn: the passer squared to a team-mate, the ball drawn in (requestPass, passTurn in src/passing.js).
//      A pass out of a shot shows no sign until it leaves the hands: until then it looks like a shot (M130).
//   2. He sees everything his own reaction late (looseLag, src/dribble.js: a bot's react plus his IQ's read lag; P.defReaction for the man a
//      person plays): the sign, the release and the pass in the air. Not a moment sooner.
//   3. What he reads from the sign is only what was on the floor his reaction ago (NEWS.floor, the same record a bot on the ball acts on, M145):
//      the passer's facing then, the team-mate he was squared to (the nearest to that line, within P.passReadCone), where that man was and how he
//      was running. He does not know when the ball will leave the hands, so he reads it as leaving now, from where the passer was; nor that it
//      will leave at all: a wind-up that ends with the passer keeping the ball (M99's look again) has fooled him exactly as it would fool a
//      person, and he goes back to what he was doing a reaction after the sign stops.
//   4. If his own body can be at that ball before the man has it, and after the first P.defPassGrace s of its flight (the game's own rule
//      for a pass), he goes there now. One man a team goes (the soonest), as for a loose ball (M91).
//   5. Once it is in the air, the chase is the loose-ball chase it always was (fiveChase, rulesDefChase), from the moment he saw it.
//      2v2's helper had no chase of a pass at all: with P.passReadAir he gets the same read in the air (its own switch).
// What he is still given that a person only judges: the speed a pass is thrown at (P.passSpeed, every chest pass's) and its flight.
// No dice: the same floor gives the same read. The man a person plays is never moved: a person sees the same wind-up on the screen.
// His body is his body: the actor is the game's own (fiveActor), with his own first push from P1 (defOwnBody) when it is there
// (passReadActor, the one place), and the run is the run he already has (ownBodyStep, the defender's step).
'use strict';

const PREAD = { t0: -9, seenAt: -9, team: null, yaw: [], ball: [], at: -1, go: {}, said: {} };
const passReadOn = () => P.passRead > 0;
const PREAD_KINDS = ['chest', 'bounce', 'lob'];

// The pass being wound up this step, or null: a chest, bounce or lob pass to a team-mate, in a live game.
function passWinding() {
  const pd = ctl.pending;
  if (!pd || !PREAD_KINDS.includes(pd.kind) || pd.target !== 'mate' || !rules.on || rules.phase !== 'live' || !CTX.att || !CTX.off) return null;
  return pd;
}
// The sign: { t0 (its first frame), team, pd (the wind-up, null once the ball is in the air), seen (when it was last showing) }, or null.
// The wind-up is noted every step it shows, with the passer's facing (what a defender sees later). A defender with lag L still sees a sign
// that stopped less than L ago (a kept ball: he has not seen it stop yet). A pass in the air whose wind-up was not seen (out of a shot) showed at its release.
function passShown(lag = 0) {
  const pd = passWinding();
  if (pd) {
    const t0 = simTime - pd.t;
    if (Math.abs(t0 - PREAD.t0) > 1e-6) { PREAD.t0 = t0; PREAD.said = {}; PREAD.yaw = []; }
    if (PREAD.seenAt !== simTime) PREAD.yaw.push({ t: simTime, yaw: pl.yaw, id: CTX.att.id });
    PREAD.seenAt = simTime; PREAD.team = CTX.att.team; return { t0, team: PREAD.team, pd };
  }
  if (ctl.state === 'free' && PASS_SOURCES.includes(loose.src)) {
    const B = PREAD.ball; if (!B.length || B[0].lt !== loose.t) B.length = 0;
    if (!B.length || B[B.length - 1].t !== simTime) { const b = ballBody.translation(), v = ballBody.linvel(), w = ballBody.angvel(); B.push({ t: simTime, lt: loose.t, b: { x: b.x, y: b.y, z: b.z }, v: { x: v.x, y: v.y, z: v.z }, w: { x: w.x, y: w.y, z: w.z } }); if (B.length > 120) B.shift(); }   // the ball in the air, step by step: what a defender sees a reaction later
    const wound = PREAD.seenAt >= loose.t - 2 / P.hz && PREAD.t0 <= loose.t;   // the wind-up ran up to this release
    if (simTime - loose.t < lag && wound) return { t0: PREAD.t0, team: PREAD.team, pd: 'sign' };   // he still sees the wind-up: the release is news he has not had yet
    return { t0: wound ? PREAD.t0 : loose.t, team: wound ? PREAD.team : roles.pl, pd: null };
  }
  if (PREAD.team && simTime - PREAD.seenAt < lag && CTX.att && CTX.att.team === PREAD.team && (ctl.state === 'held' || ctl.state === 'dribble')) return { t0: PREAD.t0, team: PREAD.team, pd: 'sign' };   // kept: the sign stopped, but not yet for him
  return null;
}
// Has defender p seen this pass yet: the wind-up his reaction after it began, a pass in the air his reaction after it left the hands?
// true for anybody when there is none, and for the passer's own side (their read is M145's).
function passSeen(p) {
  if (!passReadOn()) return true;
  const s = passShown();
  return !s || p.team === s.team || simTime - (s.pd ? s.t0 : loose.t) >= looseLag(p);
}
// What his body can do, as the loose-ball look-ahead counts it (src/five.js fiveActor), started now: his reaction is already spent
// before he has seen it (passSeen), so the look-ahead's own 0.1 s start lag is not charged twice.
// His first push is his body's: with P1 (defOwnBody, branch p1-def-body) that is defStartOf(p) in src/movereal.js, the same number his run
// uses (BRIEF, 21 Dec 13:37: about 7 m/s² at 75, 6.3 / 7.7 at 50 / 99). Without P1 his run speeds up at P.defAccel, and so does this read:
// a read faster or slower than the legs that run it would send him to the wrong place.
function passReadActor(p) {
  const a = fiveActor(p), own = typeof defOwnOn === 'function' && typeof defStartOf === 'function' && defOwnOn();
  return { ...a, accel: own ? defStartOf(p) : a.accel, lag: Math.max(0, a.lag - 0.1) };
}

// The floor as it was age s ago (NEWS.floor, src/bot.js; the live floor when that record is off): id -> { x, z, vx, vz }.
function passFloor(age) {
  const F = typeof NEWS !== 'undefined' ? NEWS.floor : []; let f = null;
  for (const o of F) if (o.t <= simTime - age + 1e-9) f = o;
  const m = {};
  if (f) for (const q of f.m) m[q.id] = q;
  else for (const q of players) if (playerOn(q)) { const t = fivePos(q), v = fiveVel(q); m[q.id] = { x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; }
  return m;
}
// The pass as a defender with this lag reads it from the sign: the ball's path from now (as if it left the hands now, from where the passer
// was his lag ago, at the team-mate the passer was squared to then, running on as he ran then), cut to after the grace and before that man has it. null: no read.
function passReadPath(lag) {
  let y = null; for (const o of PREAD.yaw) if (o.t <= simTime - lag + 1e-9) y = o;
  if (!y) return null;
  const F0 = passFloor(lag), me = F0[y.id]; if (!me) return null;
  let to = null, best = P.passReadCone * Math.PI / 180;
  for (const q of players) {
    const o = F0[q.id]; if (!o || q.id === y.id || q.team !== PREAD.team || !playerOn(q)) continue;
    const a = Math.atan2(o.x - me.x, o.z - me.z) - y.yaw, off = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (off <= best) { best = off; to = o; }
  }
  if (!to) return null;
  const at = t => ({ x: to.x + to.vx * (t + lag), z: to.z + to.vz * (t + lag) });   // where that man has got to by then, running on
  const F = fivePassFlight('chest', { x: me.x, y: playerBody.translation().y, z: me.z }, at);   // read as the common pass, the chest pass (a bounce pass goes down its line, as fivePassRead reads it); a lob's wind-up is not told apart
  let tr = null;
  for (const s of F.s) { const w = at(s.t); if (s.y < 2.3 && Math.hypot(s.x - w.x, s.z - w.z) < P.mateCatch) { tr = s.t; break; } }
  if (tr === null) tr = F.s[F.s.length - 1].t;
  return { s: F.s.filter(s => s.t >= P.defPassGrace && s.t <= tr), deadAt: null, rimAt: null };
}
// In the air (2v2's helper, who has no loose-ball chase of his own: P.passReadAir): the ball as he saw it his lag ago, flown on from there
// (icPath from that state), and the receiver as he saw him then, running on: times from now, past the grace, until the receiver can have it.
// He reaches this only once he has seen the release (passShown with his lag). With no record of the ball (a pass he was not watching), the ball now.
function passFlightPath(lag) {
  let o = null; for (const s of PREAD.ball) if (s.lt === loose.t && s.t <= simTime - lag + 1e-9) o = o && o.t > s.t ? o : s;
  const age = o ? simTime - o.t : 0, path = o ? icPath(P.interceptHorizon, { b: o.b, v: o.v, w: o.w, mu: P.ballFriction }) : icPath();
  const r = passFloor(lag)[CTX.off.id], from = P.defPassGrace - (simTime - loose.t);
  const S = path.s.map(s => ({ ...s, t: s.t - age })).filter(s => s.t >= Math.max(0, from));
  let end = S.length; if (r) for (let i = 0; i < S.length; i++) { const s = S[i], t = s.t + age; if (s.y < 2.3 && Math.hypot(s.x - r.x - r.vx * (t + (lag - age)), s.z - r.z - r.vz * (t + (lag - age))) < P.mateCatch) { end = i + 1; break; } }
  return { s: S.slice(0, end), deadAt: path.deadAt === null ? null : path.deadAt - age, rimAt: path.rimAt === null ? null : path.rimAt - age };
}

// Where bot defender p goes for the pass he has read: { x, z }, or null. Read once a step for every defender: the soonest goes.
// air: also in the air (2v2's helper, with P.passReadAir); else only while he sees the sign.
function passReadGo(p, air = false) {
  if (!passReadOn() || p.ctrl !== 'bot' && p !== CTX.dfn) return null;
  if (!passShown(1)) return null;
  if (PREAD.at !== simTime) {
    PREAD.at = simTime; PREAD.go = {};
    const paths = {}; let best = null;
    for (const q of players) {
      if (q.team === PREAD.team || !playerOn(q) || (q === CTX.dfn && (def.ghost || !def.on || def.input))) continue;
      const lag = looseLag(q), s = passShown(lag);
      if (!s || q.team === s.team || simTime - s.t0 < lag) continue;   // not seen yet
      const inAir = !s.pd; if (inAir && !(q === CTX.help && !fiveFreeOn() && P.passReadAir > 0)) continue;   // in the air: the others have their own chase
      const k = (inAir ? 'air' : '') + lag.toFixed(4), path = paths[k] !== undefined ? paths[k] : (paths[k] = inAir ? passFlightPath(lag) : passReadPath(lag));
      const hit = path && path.s.length ? icIntercept(passReadActor(q), path) : null;
      if (hit && (!best || hit.t < best.hit.t)) best = { q, hit, inAir };
    }
    if (best) PREAD.go[best.q.id] = best;
  }
  const g = PREAD.go[p.id]; if (!g || (g.inAir && !air)) return null;
  if (!PREAD.said[p.id]) { PREAD.said[p.id] = true; log('DEFEND', p.name + ' reads a pass ' + (g.inAir ? 'in the air' : 'from the wind-up, ' + (simTime - PREAD.t0).toFixed(2) + ' s after it began') + ': goes for the lane, hands there in ' + g.hit.t.toFixed(2) + ' s'); }
  p.goesT = simTime;
  return botInBounds(g.hit.x, g.hit.z);
}
