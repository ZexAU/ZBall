// help.js: 2v2, THE OFF-BALL DEFENDER (role 'help', src/players.js). They guard the attacker who doesn't have the ball:
// between that player and the basket, sagging toward the ball, the way a help defender stands. A pad (or the online
// friend) moves them with the left stick instead. Their body is a real capsule like everyone's, a loose ball bounces off
// it, and one that comes within their hands is theirs: a steal or a defensive rebound, and play goes on with them on
// the ball (rules on: src/rules.js rulesGained('help')).
'use strict';

const HELP = { sag: 0.35, sagMax: 2.2, ball: 0.18, speed: 0.92, accel: 18, grab: 0.55, grabHigh: 2.3, helpIn: 5.5, beaten: 0.3, wall: 1.7 };
// Where p stands to guard their man: on the line from the man to the basket, a sag of the distance toward it, pulled a
// little toward the ball.
function helpSpot(p, man) {
  const m = man.body.translation(), H = rules.on ? attacks(roles.pl) : goalFor(m.x), b = ballBody.translation();
  // HELP: the ball handler has got past their defender (nearer the rim than them) inside HELP.helpIn. The help
  // defender leaves their man and steps into the lane, HELP.wall in front of the rim on the handler's line: a body
  // to go round. Their own man is open while they do, which is the pass.
  const iq = p.bot ? p.bot.iq : null, helpIn = HELP.helpIn * (iq ? iq.helpIn() : 1), beaten = HELP.beaten + (iq ? iq.helpBeaten() : 0);   // help positioning (IQ)
  const a = playerBody.translation(), g = defBody.translation(), aRim = Math.hypot(a.x - H.x, a.z - H.z);
  if (ctl.state !== 'free' && aRim < helpIn && aRim > 0.8 && (!def.on || Math.hypot(g.x - H.x, g.z - H.z) > aRim + beaten)) {
    const w = Math.min(HELP.wall, aRim * 0.6);
    return { x: H.x + (a.x - H.x) / aRim * w, z: H.z + (a.z - H.z) / aRim * w, helping: true };
  }
  const dx = H.x - m.x, dz = H.z - m.z, d = Math.hypot(dx, dz) || 1, sag = Math.min(HELP.sagMax, HELP.sag * d);
  return { x: m.x + dx / d * sag + (b.x - m.x) * HELP.ball, z: m.z + dz / d * sag + (b.z - m.z) * HELP.ball };
}
/* ---------------- M43 (P.ownSpeed): one speed source for every body, and the run-back option ---------------- */
// A player's own top speed upright: their build's sprint (the speed rating, src/ratings.js, capped by height: limits.js). The bound
// ball handler's build lives in P, everyone else's in their kit. Off (P.ownSpeed 0): the old fixed caps everywhere.
function ownSpeedOn() { return P.ownSpeed > 0; }
function ownTop(p) { if (!p) return P.sprintSpeed; if (p === CTX.att) return P.sprintSpeed * fatMul(p, 'speed'); return ((p.kit && p.kit.off && p.kit.off.sprintSpeed) || P.sprintSpeed) * fatMul(p, 'speed'); }   // M77: a tired body's top speed (src/fatigue.js)
function defTop() { return ownSpeedOn() ? ownTop(CTX.dfn) : P.defSpeed; }   // the on-ball defender's top speed upright
function ownJog(p) { if (!p || p === CTX.att) return P.jogSpeed; return (p.kit && p.kit.off && p.kit.off.jogSpeed) || P.jogSpeed; }
// In the stance (crouched) a body moves at a slide's or a backpedal's share of its top speed whichever way it goes, toward its facing
// included (dirMult would give a forward step the full top speed: a crouched sprint).
function stanceMult(a, side, back) { return Math.min(dirMult(a, side, back), Math.max(side, back)); }
// The rim a defender of team `team` protects, and where the ball is.
function ownRim(team) { return rules.on ? attacks(other(team)) : goalFor(ballBody.translation().x); }
// RUN BACK: one of a defender bot's options, scored beside guarding (worth 1). It is worth more the further the ball is ahead of the
// defender (nearer the rim than they are) and the nearer the ball is to that rim; P.botRunBack weighs it (0 = never). Taken while it
// scores higher than guarding; once the defender is level with the ball or past it, it scores 0 and they guard again (in their stance).
function runBackScore(team, x, z) {
  if (!ownSpeedOn() || !(P.botRunBack > 0) || !rules.on || rules.mode !== 'full' || rules.phase !== 'live') return 0;
  const H = ownRim(team), b = ballBody.translation(), bRim = Math.hypot(b.x - H.x, b.z - H.z), mRim = Math.hypot(x - H.x, z - H.z);
  const ahead = mRim - bRim;                                   // m the ball is ahead of this defender on the way to the rim
  if (ahead <= 0) return 0;
  return P.botRunBack * (ahead / 4) * (0.5 + 0.5 * Math.max(0, 1 - bRim / 28));
}
// Where a defender running back goes: between the ball and the rim, in the paint (no further out than the ball).
function runBackSpot(team) {
  const H = ownRim(team), b = ballBody.translation(), dx = b.x - H.x, dz = b.z - H.z, d = Math.hypot(dx, dz) || 1, r = Math.min(d, 2.5);
  return { x: H.x + dx / d * r, z: H.z + dz / d * r };
}
/* ---------------- M47 (P.botRimFirst): in transition, protect the rim ---------------- */
// TRANSITION: a possession that started with the ball more than 14 m from the rim it attacks (read at the first step of the possession).
const RIM_TR = { n: -1, far: false, g: null, pd: null, c0: 0 };   // M48: g, pd, c0 (finishThreat)
function transitionNow() {
  if (!rules.on || rules.mode !== 'full' || rules.phase !== 'live') return false;
  const n = rules.box.home.poss + rules.box.away.poss;
  if (n !== RIM_TR.n) { const H = attacks(roles.pl), b = ballBody.translation(); RIM_TR.n = n; RIM_TR.far = Math.hypot(b.x - H.x, b.z - H.z) > 14; }
  return RIM_TR.far;
}
// What a body can do at the rim: standing reach plus vertical (m). The defender's from their build (the bound one's from P).
function rimReachOf(p) {
  if (p === CTX.dfn) return defReach() + P.defVertical;
  const s = bodySize(p), d = p.kit && p.kit.def, v = d && d.defVertical || P.defVertical;
  return 0.5 * s.h + 0.79 * s.ws + v;
}
const attRimReach = () => 0.5 * P.plHeight + 0.79 * P.plWingspan + P.jumpSpeed * P.jumpSpeed / (2 * P.gravity);
// M48 (P.botRimGather): A GATHER IS THE FINISH COMING. The ball handler braking into his gather (src/finishing.js stepFinishGather: the
// ball secured, the hips sink, the plant) and rising for the finish is the ball arriving at the rim, not the ball stopping: what a person
// sees is the run that came into the gather and the body going down to jump. So while the handler gathers or is in the air for a dunk or
// layup, the closing speed the rim score reads is at least botRimGather x the closing speed he had when the gather began (the gather's own
// closing0, the speed the take-off is built from); a finish from the flight (M45, no gather) keeps the closing speed at its first step.
// Nothing here reads the handler's input: only his body (gathering, in the air with the ball for a finish) and his speed before it.
function finishThreat(closing) {
  const g = pl.finGather, pd = ctl.pending, fin = !!(pd && pd.finish);
  if (!(P.botRimGather > 0) || !g && !fin) { RIM_TR.g = null; RIM_TR.pd = null; return closing; }
  if (g) { RIM_TR.g = g; RIM_TR.c0 = g.closing0 || 0; RIM_TR.pd = null; }
  else if (RIM_TR.pd !== pd.start) { if (!RIM_TR.g) RIM_TR.c0 = closing; RIM_TR.g = null; RIM_TR.pd = pd.start; }
  return Math.max(closing, P.botRimGather * (RIM_TR.c0 || 0));
}
// PROTECT THE RIM, scored beside "stop the ball" (the on-ball defender's guard) and "guard my man" (the help defender's spot), each worth 1,
// and beside running back (M43). Transition only. Worth more the nearer the ball is to the rim (botRimW x (1 - distance / 28)) and the faster
// it comes (0.5 + 0.5 x closing speed / 7 m/s), the fewer of this defender's teammates are already between the ball and the rim
// (/ (1 + n)), and the more this body can do at the rim against the attacker (x (1 + botRimBody x (reach + vertical difference, m)), 0.2
// to 2); x botRimOnly when this defender is the only one who can slow the ball (nearest to it, no teammate within 3 m of it).
function rimFirstScore(p, x, z) {
  if (!(P.botRimFirst > 0) || !ownSpeedOn() || !transitionNow() || !p || p.team === roles.pl) return 0;
  const H = ownRim(p.team), b = ballBody.translation(), rx = H.x - b.x, rz = H.z - b.z, bRim = Math.hypot(rx, rz) || 1;
  const hv = ctl.state === 'held' || ctl.state === 'dribble' ? { x: pl.vx, z: pl.vz } : ballBody.linvel();
  const closing = finishThreat(Math.max(0, (hv.x * rx + hv.z * rz) / bRim));   // M48: through a gather and a finish, the run that came into it
  const mates = players.filter(q => q !== p && playerOn(q) && q.team === p.team);
  const posOf = q => q === CTX.dfn ? defBody.translation() : q.h ? { x: q.h.x, z: q.h.z } : q.body.translation();
  let between = 0, otherNear = false;
  for (const q of mates) {
    const t = posOf(q), qRim = Math.hypot(t.x - H.x, t.z - H.z), lat = Math.abs((t.x - b.x) * rz - (t.z - b.z) * rx) / bRim;
    if (qRim < bRim && lat < 2) between++;
    if (Math.hypot(t.x - b.x, t.z - b.z) < 3) otherNear = true;
  }
  const meBall = Math.hypot(x - b.x, z - b.z), nearest = mates.every(q => { const t = posOf(q); return Math.hypot(t.x - b.x, t.z - b.z) >= meBall; });
  const body = Math.max(0.2, Math.min(2, 1 + P.botRimBody * (rimReachOf(p) - attRimReach())));
  return P.botRimFirst * P.botRimW * Math.max(0, 1 - bRim / 28) * (0.5 + 0.5 * Math.min(1, closing / 7)) / (1 + between) * body * (nearest && !otherNear ? P.botRimOnly : 1);
}
// Where protecting the rim stands: in front of the rim on the ball's line (botRimDepth out), facing the ball.
function rimSpot(team) {
  const H = ownRim(team), b = ballBody.translation(), dx = b.x - H.x, dz = b.z - H.z, d = Math.hypot(dx, dz) || 1, r = Math.min(d, P.botRimDepth);
  return { x: H.x + dx / d * r, z: H.z + dz / d * r };
}
// A bot body off the ball (help defender, 5v5 placeholder) moving to g at its own speed (P.ownSpeed): squared up to the ball it slides
// and backpedals at its stance shares of its top speed (crouched); left more than defOpenDist from g in a direction its hips don't face,
// it opens up and runs upright at its top speed (as the on-ball defender does, src/defender.js), and squares up again within
// defSquareDist. A runner (attackers, a defender running back) stays upright and faces where it goes. Sets h.vx, h.vz, h.yaw, h.crouch.
// M79 (fatigueOn): it runs at most at its own jog unless it chooses to sprint (src/fatigue.js fatBotSprint; worth: the caller's say
// that this play is worth a sprint), h.sprint. With fatigue off the choice is always on and nothing changes.
function ownBodyStep(p, g, dt, run, worth, ease = 3) {   // ease: how hard he slows into the spot (m/s per m left); M91: 8 for a loose ball
  const back = comeIn(p); if (back) { g = back; run = worth = true; ease = 8; }   // M101: out of bounds: back in first
  if (rules.inbound) g = inboundGoal(p.team, p.h.x, p.h.z, g);   // M96
  const h = p.h, b = ballBody.translation(), ballYaw = Math.atan2(b.x - h.x, b.z - h.z);
  const spr = fatBotSprint(p, !!worth);
  if (spr !== !!h.sprint && fatigueOn()) log('BOT', p.name + (spr ? ': sprints (' + (ctl.state === 'free' ? 'a loose ball' : transitionNow() ? 'transition' : 'the play is worth it') + ')' : ': no sprint, runs at its jog'));
  h.sprint = spr;
  const top = ownTop(p);
  const dx = g.x - h.x, dz = g.z - h.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) - ballYaw;
  if (run) h.mode = 'run';
  else if (h.mode !== 'stance' && d < P.defSquareDist) h.mode = 'stance';
  else if (h.mode !== 'run' && d > P.defOpenDist && angDeg(a) > 60) h.mode = 'run';
  else if (!h.mode) h.mode = 'stance';
  const dfd = defOwnOn() && defIsDefending(p), own = moveReal() && (dfd || (defOwnOn() && P.offOwnBody > 0));   // P1: a defender's own body (src/movereal.js); offOwnBody: an attacker's too
  const cap0 = h.mode === 'run' ? (own ? bodyTopOf(p) : top) : top * stanceMult(a, dfd ? defSlideOf(p) : P.defSide, P.defBack), cap = spr ? cap0 : fatRunCap(p, cap0);   // M79: a slide keeps its share of the top speed, up to the jog
  let tx = 0, tz = 0;
  if (d > 0.15) { const sp = Math.min(cap, d * ease, own ? Math.sqrt(2 * defBrakeOf(p) * (d - 0.15)) : 99); tx = dx / d * sp; tz = dz / d * sp; }   // P1: no faster than his braking can stop in
  h.wantX = tx; h.wantZ = tz;
  const ex = tx - h.vx, ez = tz - h.vz, el = Math.hypot(ex, ez);
  if (own) ownBodyAccel(h, tx, tz, dt, defStartOf(p) * fatMul(p, 'accel'), bodyTopOf(p), defBrakeOf(p));   // P1: his own start and braking
  else if (el > 0) { const q = Math.min(1, P.defAccel * fatMul(p, 'accel') * dt / el); h.vx += ex * q; h.vz += ez * q; }
  const vs = Math.hypot(h.vx, h.vz);
  if (h.mode === 'run' && vs > 0.5) { let dy = Math.atan2(h.vx, h.vz) - h.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); h.yaw += dy * (1 - Math.exp(-P.turnRate * dt)); }
  else h.yaw = ballYaw;
  h.crouch = h.mode === 'run' ? 0 : 0.4; h.open = h.mode === 'run'; h.cap = cap;
}
// M48 (P.botRimJump): THE PROTECTOR GOES UP WITH THE FINISH. A help bot protecting the rim (h.rimFirst) sees the finisher leave the floor
// (a dunk or layup started: ctl.pending.finish) after its reaction time (the bot's react plus its defensive read lag, as the on-ball bot's
// shot jump). It then works out, from its own body, whether a hand can get to where the ball will be when the finisher's palm reaches it
// (the planned ball path up to the top, where the contest is read: src/finishing.js finishTimeline): it can step toward that point at its own top speed until it must
// leave the floor, then jump straight up with its own vertical (the same geometry as tools/dunk-check.js: arm = standing reach - 0.82 h,
// hand up to 0.82 h + its feet's height + sqrt(arm^2 - dh^2) at horizontal distance dh). If it can, it steps in and jumps so its top meets the
// earliest such point (never before it has seen the take-off); if it cannot, it stays down. Its own build's vertical and top speed.
function ownVert(p) { const d = p.kit && p.kit.def; return ((d && d.defVertical) || P.defVertical) * fatMul(p, 'jump'); }
function ownTakeoff(p) { return Math.sqrt(2 * P.gravity * Math.max(0, ownVert(p))); }
function rimJumpPlan(p) {
  const h = p.h, pd = ctl.pending, f = pd.plan, tl = typeof finishTimeline === 'function' ? finishTimeline(pd) : null;
  if (!f || !tl) return null;
  const bot = p.bot, lag = bot ? (bot.react || 0) + (bot.iq && bot.iq.defLag ? bot.iq.defLag() : 0) : 0.18;
  const s = bodySize(p), arm = 0.5 * s.h + 0.79 * s.ws - 0.82 * s.h, v0 = ownTakeoff(p), tUp = v0 / P.gravity, g = P.gravity;
  const feet = tau => tau <= tUp ? v0 * tau - 0.5 * g * tau * tau : v0 * tUp / 2 - 0.5 * g * P.fallMultiplier * (tau - tUp) ** 2;   // own jump, falling faster (player.js)
  const seen = lag, sp = ownTop(p), dt = 1 / 60;
  let best = null;
  // the ball along the planned finish (src/finishing.js finishTimeline) up to the top, where the contest is read: the earliest point
  // a hand can be on, stepping in on the ground until it leaves (never before it has seen the take-off), its top at that point if it can
  for (let tb = seen; tb <= tl.top + 1e-9; tb += dt) {
    const B = tl.ballAt(tb), tj = Math.max(seen, tb - tUp), tau = tb - tj;
    const dh = Math.max(0, Math.hypot(B.x - h.x, B.z - h.z) - sp * (tj - seen) - 0.15);
    const top = 0.82 * s.h + Math.max(0, feet(tau));
    const ok = dh <= arm && B.y <= top + Math.sqrt(Math.max(0, arm * arm - dh * dh));
    const gap = dh > arm ? dh - arm + Math.max(0, B.y - top) : Math.max(0, B.y - top - Math.sqrt(arm * arm - dh * dh));   // how far the hand is from the ball
    if (!best || gap < best.gap) best = { gap, dh, top, tb };
    if (ok) return { start: pd.start, seen: pd.start + seen, at: pd.start + tj, can: true, T: B, dh, top };
  }
  return { start: pd.start, seen: pd.start + seen, at: Infinity, can: false, T: null, dh: best ? best.dh : 9, gap: best ? best.gap : 9, top: best ? best.top : 0 };
}
function rimJumpNow(p) {
  const h = p.h, pd = ctl.pending;
  if (!(P.botRimJump > 0) || !(h.rimFirst || jumpAllOn()) || !pd || !pd.finish || h.jy > 0) { if (!pd || !pd.finish) h.rimJump = null; return false; }
  if (!h.rimJump || h.rimJump.start !== pd.start) h.rimJump = { start: pd.start, plan: null, done: false };
  const J = h.rimJump;
  if (J.done) return false;
  if (!J.plan) { const q = rimJumpPlan(p); if (!q) { J.done = true; return false; } if (simTime < q.seen) return false; J.plan = q;
    log('DEFEND', p.name + (q.can ? ' reads the ' + pd.finish + ': goes up with it (hand to ' + q.top.toFixed(2) + ' m, ' + q.dh.toFixed(2) + ' m from the ball after stepping in)' : ' reads the ' + pd.finish + ': cannot get a hand on its path (' + q.gap.toFixed(2) + ' m short at best, ' + q.dh.toFixed(2) + ' m out), stays down'));
    if (!q.can) { J.done = true; return false; } }
  if (simTime + 1e-9 < J.plan.at) return false;
  J.done = true; return true;
}
// Where a protecting help bot goes once it has read a finish it can reach: toward the ball's point over the rim.
function rimJumpSpot(p) { const J = p.h.rimJump; return J && J.plan && J.plan.can && !(p.h.jy > 0) ? { x: J.plan.T.x, z: J.plan.T.z } : null; }
// The stick of a pad on this screen as a direction on the court (the camera turns it).
function helpStick(inp) {
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const wx = inp.x * rx + inp.y * fx, wz = inp.x * rz + inp.y * fz, m = Math.min(1, Math.hypot(wx, wz));
  return { x: wx, z: wz, m };
}
// A JUMP FOR A BODY THAT IS NOT THE BALL HANDLER OR ITS DEFENDER (2v2: the off-ball attacker and the help defender).
// s is that body's state (jy: feet height above the floor, jvy: vertical speed, jb: jump buffer). They used to be
// ground-only, so a person in those roles pressed Cross and nothing happened. Same gravity, fall multiplier and 0.12 s
// buffer as your own jump (src/player.js); the take-off speed is the caller's (jumpSpeed off the ball, the defender's
// vertical when helping). Returns true while in the air.
function hopStep(s, press, takeoff, dt, who) {
  s.jb = press ? 0.12 : Math.max(0, (s.jb || 0) - dt);
  if (s.jb > 0 && !(s.jy > 0)) {
    s.jb = 0; s.jvy = takeoff; s.jy = 1e-6;
    log('PLAYER', who + ' jumps: ' + takeoff.toFixed(2) + ' m/s up (' + (takeoff * takeoff / (2 * P.gravity)).toFixed(2) + ' m)');
  }
  if (s.jy > 0) {
    s.jvy -= P.gravity * (s.jvy < 0 ? P.fallMultiplier : 1) * dt;
    s.jy += s.jvy * dt;
    if (s.jy <= 0) { s.jy = 0; s.jvy = 0; log('PLAYER', who + ' landed'); }
  }
  return s.jy > 0;
}
/* ---------------- M127 (P.jumpAll; 2v2 and 5v5): ANY BODY CAN JUMP ----------------
   CJ, 19 Dec 14:10: "an assigned role is just another variation of them following our instructions". A jump used to belong to a job: the man on the ball went up for
   a rebound, his guard at a shot, the helper set to the rim at a finish; nobody else left the floor. Now every bot reads the same two things, whatever he was told to do:
     a loose ball in the air   jumping now puts his hand on it sooner than waiting (jumping later or staying down), and while it is over his standing reach (ballJumpNow)
     a shot or a finish        defending: the guard's own reading of a jump shot (started within block range, his reaction late) and the rim man's of a dunk or layup (shotJumpNow)
   How high he goes is his own vertical, tired or not (ownTakeoff), the same on both sides. In the air he keeps the way he was going: no running, until he lands.
   A man in the air holds a ball that gets to his hands, as the three who reach do (airHands); a person who pressed Cross off the ball or helping has the same hands. */
const jumpAllOn = () => P.jumpAll > 0 && twoOn();
const JUMPF = { t: -9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, at: -9, s: null };   // the loose ball's flight as it is now: at, when it began (the last thing the ball met); s, where it goes
// Where the loose ball goes from here, through the air only: { t, x, y, z, rim } every 1/60 s (rim: on the ring, in it or against the board: nobody's ball there), until it meets iron or
// glass or is under anybody's standing reach. null: nothing to jump for. src/intercept.js icPath does not read a ball near the hoop at all, and that is where rebounds are.
function jumpFlight() {
  const F = JUMPF, b = ballBody.translation(), v = ballBody.linvel(), g = P.gravity;
  if (F.t === simTime && F.x === b.x && F.y === b.y && F.z === b.z) return F.s;
  const gone = simTime - F.t;
  if (!(gone < 2.5 / P.hz) || Math.abs(v.x - F.vx) > 0.6 || Math.abs(v.z - F.vz) > 0.6 || Math.abs(v.y - F.vy + g * gone) > 0.6) F.at = simTime;   // it met something, or left a hand: a new flight, news to everybody
  Object.assign(F, { t: simTime, x: b.x, y: b.y, z: b.z, vx: v.x, vy: v.y, vz: v.z, s: null });
  if (ctl.state !== 'free' || mouse.drag || (rules.on && rules.phase !== 'live') || ballInNet() || (track && track.kind === 'shot' && !track.rim && !track.board)) return null;
  if (b.y + Math.max(0, v.y) ** 2 / (2 * g) < 2) return null;
  const s = [], dt = 1 / 60; let x = b.x, y = b.y, z = b.z, vx = v.x, vy = v.y, vz = v.z, off = false;
  for (let i = 0; i <= 90; i++) {
    const rim = hoopInWay(x, y, z);
    if (rim && (off || i > 4)) break;                          // back onto the ring or the glass: where it goes from there nobody can say
    off = off || !rim; s.push({ t: i * dt, x, y, z, rim });
    const c = P.airDrag * Math.hypot(vx, vy, vz) / P.ballMass;
    vx -= c * vx * dt; vz -= c * vz * dt; vy -= (g + c * vy) * dt; x += vx * dt; y += vy * dt; z += vz * dt;
    if (y < 2 && vy < 0) break;
  }
  return F.s = s;
}
const jumpSpeedOf = p => p === CTX.att ? P.jumpSpeed * fatJumpV(p) : p === CTX.dfn ? defTakeoff() : ownTakeoff(p);   // the jump each body has today
const jumpAir = v0 => v0 / P.gravity * (1 + 1 / Math.sqrt(P.fallMultiplier));   // s in the air
// Does bot p go up for the loose ball now? Returns where his hands meet it, or null.
function ballJumpNow(p) {
  const F = jumpFlight(); if (!F || !jumpAllOn() || p.ctrl !== 'bot') return null;
  const bot = p.bot || homeBot; if (simTime - JUMPF.at < bot.react) return null;   // he has not seen yet where it is going
  const own = p.team === roles.pl, who = p === CTX.att ? 'you' : p === CTX.dfn ? 'def' : own ? 'mate' : 'help';
  if (passLeaving() || (rules.on && rulesMakeKeepOff(who)) || (own && (mate.receiving || ctl.incoming)) || (p === CTX.off && mate.cooldown > 0) || (p === CTX.att && ctl.cooldown > 0)) return null;   // a pass of his own side is its receiver's
  const t = fivePos(p), m = fiveVel(p), z = bodySize(p), stand = 0.5 * z.h + 0.79 * z.ws, sh = REACH_SHOULDER_Y * z.h, arm = stand - sh + P.ballRadius - 0.05, g = P.gravity, v0 = jumpSpeedOf(p), up = v0 / g, T = jumpAir(v0), vx = m.vx || 0, vz = m.vz || 0, J = reboundPlant({ x: t.x, z: t.z, feetY: 0, h: z.h, ws: z.ws, vx, vz }, v0);   // J: the run he leaves the floor with (6c; all of it with reboundPlant off)
  if (Math.hypot(F[0].x - t.x, F[0].z - t.z) > 8) return null;
  // the first moment his hands are on it if he leaves the floor d s from now, going on as he is going
  const meet = (d, before) => {
    for (const q of F) {
      const a = q.t - d; if (a < P.reachHandTime) continue; if (a > T || q.t >= before) return null; if (q.rim) continue;
      const feet = a <= up ? v0 * a - 0.5 * g * a * a : v0 * up / 2 - 0.5 * g * P.fallMultiplier * (a - up) ** 2, dy = q.y - feet - sh; if (Math.abs(dy) >= arm) continue;
      if ((J.k === 1 ? Math.hypot(q.x - t.x - vx * q.t, q.z - t.z - vz * q.t) : Math.hypot(q.x - t.x - vx * d - J.vx * a, q.z - t.z - vz * d - J.vz * a)) <= Math.sqrt(arm * arm - dy * dy)) return q;
    } return null;
  };
  const q = meet(0, 9); if (!q || q.y <= stand) return null;                                             // not on this jump; or it is low enough by then to take standing
  for (let d = 0.05; d < q.t; d += 0.05) if (meet(d, q.t)) return null;                                  // a little later he meets it sooner (higher up)
  const a = planActor(icActor(t.x, t.z, vx, vz, ownTop(p), P.defAccel, stand, HELP.grab, 0.1), p); if (F.some(s => s.t < q.t && !s.rim && s.y <= stand && icArrive(a, s.x, s.z) <= s.t)) return null;   // on his feet he has it sooner
  if (rules.on && (isOut(q.x, q.z, 0) || isOut(t.x + J.vx * T, t.z + J.vz * T, 0.12))) return null;          // he would come down over the line with it
  log('REACH', p.name + ' goes up for the ball: hands on it in ' + q.t.toFixed(2) + ' s at ' + q.y.toFixed(2) + ' m (standing reach ' + stand.toFixed(2) + ' m)');
  return q;
}
// Does defender p (not the man on the ball: his own bot decides, src/bot.js) go up at the shot or the finish now?
function shotJumpNow(p) {
  const h = p.h, pd = ctl.pending; if (p.team === roles.pl || p.ctrl !== 'bot') return false;
  if (!pd || pd.kind !== 'shot') { h.rimJump = null; h.shotAt = -1; return false; }
  if (pd.finish) return rimJumpNow(p);
  const bot = p.bot || homeBot, s = playerBody.translation();
  if (h.shotSeen !== pd.start) { h.shotSeen = pd.start; const d = Math.hypot(s.x - h.x, s.z - h.z); h.shotAt = d <= P.defBlockRange * bot.k.blockReach && P.defJumps !== 'never' ? pd.start + bot.react + bot.iq.defLag() : -1;
    if (h.shotAt >= 0) log('DEFEND', p.name + ' sees the shot ' + d.toFixed(2) + ' m away: goes up at it'); }
  if (!(h.shotAt >= 0) || simTime < h.shotAt) return false;
  h.shotAt = -1; return true;
}
// 6c: after a planted jump the stick in the air may bend his line, not give back the run the plant took (as src/player.js has it for the man on the ball)
function airCapped(s) { if (s.airCap == null) return; const v = Math.hypot(s.vx, s.vz); if (v > s.airCap && v > 1e-6) { s.vx *= s.airCap / v; s.vz *= s.airCap / v; } }
// One step of the jump of a man off the ball or helping (s: his record). press: a person's Cross, or null for a bot. Returns true while he is in the air.
function jumpStep(p, s, press, takeoff, dt) {
  if (!jumpAllOn()) return hopStep(s, !!press, takeoff, dt, p.name);
  let why = press ? (ctl.state === 'free' ? 'ball' : 'shot') : null;
  if (press === null && !(s.jy > 0)) why = ballJumpNow(p) ? 'ball' : p.role !== 'off' && shotJumpNow(p) ? 'shot' : null;
  if (why && !(s.jy > 0)) { s.hop = why; s.hopT = simTime; }
  if (why === 'ball' && !(s.jy > 0) && reboundPlantOn()) { const z = bodySize(p), R = reboundPlant({ x: s.x, z: s.z, feetY: 0, h: z.h, ws: z.ws, vx: s.vx, vz: s.vz }, takeoff); s.vx = R.vx; s.vz = R.vz; s.airCap = R.k < 1 ? Math.hypot(R.vx, R.vz) : null; }   // 6c (src/reach.js)
  const air = hopStep(s, !!why, takeoff, dt, p.name);
  if (!air) { s.hop = null; s.airCap = null; }
  // his hands, for the drawing: up toward the ball (a loose one: both; a shot: one) within reachHandTime, down again over REACH_LOWER
  if (air && s.hop) { const b = ballBody.translation(); Object.assign(s, { hw: Math.min(1, (s.hw || 0) + dt / Math.max(1e-3, P.reachHandTime)), hk: s.hop, hdx: b.x - s.x, hdy: b.y - s.jy, hdz: b.z - s.z }); }
  else if (s.hw > 0) s.hw = Math.max(0, s.hw - dt / REACH_LOWER);
  return air;
}
// The hands of a man in the air off the ball or helping have a loose ball: up there since reachHandTime, the ball inside his arms' reach, slow enough to hold (src/reach.js's own measures), and not on the ring.
function airHands(p) {
  const h = p.h; if (!jumpAllOn() || !(h.jy > 0) || !(simTime - (h.hopT ?? -9) >= P.reachHandTime) || ctl.state !== 'free') return false;
  const s = bodySize(p), b = { x: h.x, feetY: h.jy, z: h.z, yaw: h.yaw, h: s.h, ws: s.ws }, q = ballBody.translation(), v = ballBody.linvel();
  return reachEnvelope(b, q).inside && reachHigh(b, q) && Math.hypot(v.x - h.vx, v.y - h.jvy, v.z - h.vz) <= P.reachSecureSpeed && !hoopInWay(q.x, q.y, q.z);
}
// The same hands as targets for the skeleton ({ L, R }, as handTargets in src/reach.js gives for the other three).
function jumpHands(p, x, y, z, yaw, H, W) {
  const lh = looseDrawn(p, x, y, z, yaw); if (lh && (lh.L || lh.R)) return lh;   // M158
  const h = p.h, arm126 = handsDrawn(p, x, y, z, yaw); if (arm126.L || arm126.R) return arm126;   // M126: his arm up at a shot, a hand out at a dribble (src/defender.js)
  const out = { L: null, R: null }; if (!(h.hw > 0)) return out;
  const b = { x, feetY: y, z, yaw, h: H, ws: W }, sh = reachShoulders(b), arm = reachArm(b), r = P.ballRadius * 0.9, rx = -Math.cos(yaw), rz = Math.sin(yaw), q = { x: x + h.hdx, y: y + h.hdy, z: z + h.hdz };
  if (h.hk === 'shot') { const l = Math.hypot(h.hdx, h.hdz) || 1; out.R = { ...reachClamp(sh.R, { x: sh.R.x + h.hdx / l * arm * 0.35, y: sh.R.y + arm * 0.94, z: sh.R.z + h.hdz / l * arm * 0.35 }, arm), w: h.hw }; return out; }
  out.L = { ...reachClamp(sh.L, { x: q.x - rx * r, y: q.y, z: q.z - rz * r }, arm), w: h.hw }; out.R = { ...reachClamp(sh.R, { x: q.x + rx * r, y: q.y, z: q.z + rz * r }, arm), w: h.hw };
  return out;
}
// In the air he goes on as he was going; on the floor, a finish he has read and can reach: he steps in under it. True: this step's move is done.
function jumpMove(p, dt, air) {
  if (!jumpAllOn()) return false;
  const h = p.h; if (air) { h.wantX = h.vx; h.wantZ = h.vz; h.crouch = 0; helpMove(p, dt); return true; }
  const g = h.rimJump && !h.rimJump.done ? rimJumpSpot(p) : null; if (!g) return false;
  ownBodyStep(p, g, dt, true, true, 8); helpMove(p, dt); return true;
}
function stepHelp(dt) {
  const p = CTX.help; if (!p || !twoOn()) return;
  const h = p.h, man = CTX.off;
  h.px = h.x; h.pz = h.z; h.pyaw = h.yaw;
  const top = P.defSpeed * HELP.speed, k = 1 - Math.exp(-HELP.accel / Math.max(1, top) * dt);
  let tx = 0, tz = 0;
  const inp = p.ctrl === 'pad' || p.ctrl === 'remote' ? CTX.helpIn : null;
  const air = jumpStep(p, h, inp ? !!inp.jump : jumpAllOn() ? null : rimJumpNow(p), inp ? defTakeoff() : ownTakeoff(p), dt);   // M48: a bot protecting the rim goes up at the finish (rimJumpNow)   // Cross: a jump (a person helping had none); gravity runs whoever drives the body
  const b = ballBody.translation(), ballYaw = Math.atan2(b.x - h.x, b.z - h.z);
  if (inp) {
    // A PERSON HELPING moves like a person guarding the ball (src/defender.js): the defender's top speed and
    // quickness, upright and facing where they run. R2 sprints. L2 is the stance: square to the ball, sliding and
    // backpedalling at the stance shares. (It used to be a jog at 4.5 m/s with a soft start, in a crouch.)
    const s = helpStick(inp), l2 = !!inp.protect && !inp.sprint;
    const own = ownSpeedOn(), mine = ownTop(p), upright = defOwnOn() && moveReal() ? bodyTopOf(p) : mine, runCap = c => fatigueOn() && !inp.sprint ? fatRunCap(p, c) : c;   // M43: your own build's top speed (the old caps: the ball handler's sprint, defSpeed); M79: without R2 at most your jog
    h.cap = own ? runCap(upright) : inp.sprint ? P.sprintSpeed : P.defSpeed;    // this step's top speed, for the bug log (src/buglog.js)
    if (s.m > 0.05) {
      const side = defOwnOn() ? defSlideOf(p) : P.defSide;   // P1: his own slide (src/movereal.js)
      const dir = Math.atan2(s.x, s.z), cap = own ? runCap(l2 ? mine * stanceMult(dir - h.yaw, side, P.defBack) : upright) : inp.sprint ? P.sprintSpeed : P.defSpeed * (l2 ? dirMult(dir - h.yaw, side, P.defBack) : 1), sp = cap * s.m;
      h.cap = cap;
      tx = s.x / s.m * sp; tz = s.z / s.m * sp;
    }
    h.wantX = tx; h.wantZ = tz;
    const ex = tx - h.vx, ez = tz - h.vz, el = Math.hypot(ex, ez);
    if (defOwnOn() && moveReal() && !air) ownBodyAccel(h, tx, tz, dt, defStartOf(p) * fatMul(p, 'accel'), bodyTopOf(p), defBrakeOf(p));   // P1: his own start and braking, as a bot helper's
    else if (el > 0) { const q = Math.min(1, P.defAccel * fatMul(p, 'accel') * dt * (air ? P.airControl : 1) / el); h.vx += ex * q; h.vz += ez * q; if (air) airCapped(h); }
    const vs = Math.hypot(h.vx, h.vz);
    if (l2 || vs < 0.5) h.yaw = hipTurn(h.yaw, ballYaw, vs, dt);
    else { let dy = Math.atan2(h.vx, h.vz) - h.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); h.yaw += dy * (1 - Math.exp(-P.turnRate * dt)); }
    h.crouch = l2 ? 0.4 : 0; h.open = !l2;
    helpMove(p, dt);
    return;
  }
  if (jumpMove(p, dt, air)) return;   // M127
  const go = fiveFreeOn() ? fiveChase(p) : passReadGo(p, true);   // P2 (passRead): in 2v2 he goes for a pass he has read (src/passread.js); M91: a loose ball that is his to go for (src/five.js)
  if (go) { h.rimFirst = h.runBack = h.helping = false; ownBodyStep(p, go, dt, true, true, 8); helpMove(p, dt); return; }
  if (offDefOn()) { offDefStep(p, dt); return; }   // M97: in 5v5 he chooses as the others do (src/offdef.js)
  if (ownSpeedOn()) {   // M43: own speed, stance or upright, and the run-back option (helpSpot is the guard option)
    const rb = runBackScore(p.team, h.x, h.z), rim = rimFirstScore(p, h.x, h.z), protect = rim > 1 && rim >= rb;   // M47: guard my man (1), run back, protect the rim
    const back = !protect && rb > 1;
    if (back !== !!h.runBack) { h.runBack = back; log('DEFEND', p.name + (back ? ' runs back: stands up and runs for the paint' : ' level with the ball: back to guarding')); }
    if (protect !== !!h.rimFirst) { h.rimFirst = protect; log('DEFEND', p.name + (protect ? ' protects the rim (score ' + rim.toFixed(2) + ' over guarding 1)' : ' leaves the rim: back to guarding')); }
    const g = protect ? (rimJumpSpot(p) || rimSpot(p.team)) : back ? runBackSpot(p.team) : helpSpot(p, man);   // M48: stepping in to go up with a finish
    if (!back && !protect && !!g.helping !== !!h.helping) { h.helping = !!g.helping; if (h.helping) log('DEFEND', p.name + ' helps: steps into the lane, leaving their player'); }
    ownBodyStep(p, g, dt, back || (protect && Math.hypot(g.x - h.x, g.z - h.z) > P.defOpenDist), back || protect || !!g.helping);   // protecting: run there upright, then the stance facing the ball; M79: running back, protecting the rim or helping is worth a sprint
    helpMove(p, dt);
    return;
  }
  {
    const g = helpSpot(p, man), dx = g.x - h.x, dz = g.z - h.z, d = Math.hypot(dx, dz);
    if (!!g.helping !== !!h.helping) { h.helping = !!g.helping; if (h.helping) log('DEFEND', p.name + ' helps: steps into the lane, leaving their player'); }
    h.cap = top;
    if (d > 0.15) { const sp = Math.min(top, d * 3); tx = dx / d * sp; tz = dz / d * sp; }
  }
  h.wantX = tx; h.wantZ = tz;
  h.vx += (tx - h.vx) * k; h.vz += (tz - h.vz) * k;
  // face the ball, the way a defender keeps it in view; a light stance only while set near their player, upright on the move
  h.yaw = ballYaw;
  { const m = man && man.body ? man.body.translation() : null, near = m ? Math.hypot(m.x - h.x, m.z - h.z) < 3 : true; h.crouch = near && Math.hypot(h.vx, h.vz) < 1.5 ? 0.4 : 0; h.open = true; }
  helpMove(p, dt);
}
const inpDrives = p => p.ctrl === 'pad' || p.ctrl === 'remote';
// Move the body through its character controller (bodies block it), as the teammate's moves (teammate.js mateMove).
function helpMove(p, dt) {
  const h = p.h, t = p.body.translation(), all = contactAllOn();
  if (all) {   // M92: pushed and pushing like the other three (src/contact.js); wantX, wantZ: what it wants, set where its velocity is
    const g = inpDrives(p) || (h.jy > 0 && jumpAllOn()) ? null : contactGiven(p.id, h, dt);   // M127: in the air he cannot step aside
    if (g) { h.vx = g.vx; h.vz = g.vz; h.wantX = g.wx; h.wantZ = g.wz; }
    contactWant(p.id, h.wantX ?? h.vx, h.wantZ ?? h.vz); h.wantX = h.wantZ = undefined;
    const c = contactVel(p.id, h.vx, h.vz); h.vx = c.vx; h.vz = c.vz;
  }
  if (rules.inbound) { const c = inboundStop(p.team, h.x, h.z, h.vx, h.vz, dt); h.vx = c.vx; h.vz = c.vz; }   // M96: off the thrower, inside the line
  if (Math.abs(t.x - h.x) > 1e-6 || Math.abs(t.z - h.z) > 1e-6) p.body.setTranslation({ x: h.x, y: FEET + h.jy, z: h.z }, true);
  p.cc.computeColliderMovement(p.col, { x: h.vx * dt, y: 0, z: h.vz * dt }, undefined, groups(G_PLAYER, G_WORLD | G_PLAYER));
  const m = p.cc.computedMovement(), want = Math.hypot(h.vx, h.vz), got = Math.hypot(m.x, m.z) / dt, s = got > want + 1e-6 ? want / got : 1;
  h.vx = m.x / dt * s; h.vz = m.z / dt * s;
  const mvx = h.vx, mvz = h.vz;                                                      // where it really goes this step
  if (all) { const c = contactKeep(p.id, h.vx, h.vz); h.vx = h.cvx = c.vx; h.vz = h.cvz = c.vz; h.cvT = simTime; }
  h.x = Math.min(Math.max(h.x + mvx * dt, -WALL_X + 0.5), WALL_X - 0.5);
  h.z = Math.min(Math.max(h.z + mvz * dt, -WALL_Z + 0.5), WALL_Z - 0.5);
  p.body.setNextKinematicTranslation({ x: h.x, y: FEET + h.jy, z: h.z });
}
// A loose ball against the help defender: within the hands it is theirs (helpSecure), otherwise it bounces off the body.
function helpBallContact() {
  const p = CTX.help; if (!p || !twoOn() || ctl.state !== 'free' || mouse.drag) return;
  const h = p.h, b = ballBody.translation(), r = P.ballRadius, y0 = PR + h.jy, y1 = 2 * (PH + PR) - PR + h.jy;
  const c = { x: h.x, y: Math.min(Math.max(b.y, y0), y1), z: h.z };
  let nx = b.x - c.x, ny = b.y - c.y, nz = b.z - c.z; const d = Math.hypot(nx, ny, nz), minD = r + PR;
  if (d >= minD) return;
  rulesTouch('help');
  if (d < 1e-6) { nx = Math.sin(h.yaw); ny = 0; nz = Math.cos(h.yaw); } else { nx /= d; ny /= d; nz /= d; }
  if (ny < 0 && b.y - r < 0.05) { const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; ny = 0; }
  ballBody.setTranslation({ x: c.x + nx * minD, y: Math.max(r, c.y + ny * minD), z: c.z + nz * minD }, true);
  const v = ballBody.linvel(), rvn = (v.x - h.vx) * nx + v.y * ny + (v.z - h.vz) * nz;
  if (rvn >= 0) return;
  const kk = -(1 + P.bumpBounce) * rvn;
  ballBody.setLinvel({ x: v.x + nx * kk, y: v.y + ny * kk, z: v.z + nz * kk }, true);
}
// Does the help defender get their hands on a loose ball? (rules: src/rules.js stepRules). Not a shot on its way up,
// and not a pass still leaving the passer's hands.
function helpSecure() {
  const p = CTX.help; if (!p || !twoOn() || ctl.state !== 'free' || mouse.drag) return false;
  if (passLeaving() || handsJustHit(p)) return false;   // M126: he has just knocked it away: not in his hands yet
  if (track && track.kind === 'shot' && !track.rim && !track.board) return false;
  const h = p.h, b = ballBody.translation();
  return Math.hypot(b.x - h.x, b.z - h.z) < HELP.grab && b.y < HELP.grabHigh + h.jy || airHands(p);   // M127: or his hands, in the air
}

/* ---------------- drawing ---------------- */
// The help defender in their defending meshes and rig, blended between the last two steps like everyone else; and
// every player not playing a role this frame hidden.
function drawHelp(a) {
  for (const p of players) if (p !== CTX.att && p !== CTX.dfn && p !== CTX.off && p !== CTX.help) p.skel.g.visible = false;
  const p = CTX.help; if (!p) return;
  const on = twoOn(), m = p.d.mesh;
  m.defGroup.visible = m.defRing.visible = on; m.defHand.visible = false; m.defArm.visible = false; m.defReachRing.visible = false;
  p.skel.g.visible = on && VIEW.body !== 'capsule';
  if (!on) return;
  const h = p.h, x = h.px + (h.x - h.px) * a, z = h.pz + (h.z - h.pz) * a;
  let dy = h.yaw - h.pyaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const yaw = h.pyaw + dy * a;
  const { h: H, ws: W } = bodySize(p), sc = H / (2 * (PH + PR));
  m.defGroup.position.set(x, h.jy, z); m.defGroup.rotation.y = yaw;
  m.defBodyMesh.scale.set(1, sc, 1); m.defBodyMesh.position.y = H / 2; m.defNose.position.set(0, H * 0.737, PR); headCapFit(m.defGroup, H / 2, sc);
  m.defRing.position.set(x, 0.006, z);
  if (p.skel.g.visible) {
    const hands = jumpHands(p, x, h.jy, z, yaw, H, W);   // M127
    skelDraw(p.skel, skelPose({ x, feetY: h.jy, z, yaw, H, W, vx: h.vx, vz: h.vz, air: h.jy > 0, crouch: fiveFreeOn() ? 0 : 0.25, gait: p.skel.gait, hands, anim: fiveFreeOn() ? fiveAnimPose(p) : animPose('help'), carry: skelCarryOn(p.skel, 'help', '') }));   // M90: his own pose, carried over from the role he just left (ANIM.help is set after the drawing: for one frame it was empty or the last helper's)
    skelGait(p.skel, x, z, H);
  }
}
