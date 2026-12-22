// movereal.js: Realistic movement (T36, docs/research/movement-realism.md). With P.moveModel 'real' a body cannot
// stop, cut or reverse faster than a body can: braking is limited (P.realDecel, about 6 m/s² for a 75-quickness body;
// measured maximal stops average -4.4 and reach -6 late in the stop), a curve's sideways push is limited by grip
// (P.realGrip), and a change of direction sharper than P.realCutMin at speed is a PLANT: braking steps down to the
// speed that angle allows, then the plant foot is down for a contact time from the measured table (45° 0.20 s, 90°
// 0.27 s, 180° 0.45 s), and the body leaves it at a share of its speed in the new direction. The stick is read every
// frame as always; a plant once on the floor is committed (a body cannot take a plant back), and braking steps are
// cancelled if the stick goes back the old way or lets go. Quickness (the rating) makes braking harder and plants
// shorter. 'arcade' is the game as it was: none of this runs. Speeding up and turning the facing are steps to come.
// The plant is game state (B.rp, B.mvPh, B.plantT): the animation draws it (src/anim.js), the guest gets it in the
// snapshot (primitives), the bug log records it (column mv).
'use strict';

const moveReal = () => P.moveModel === 'real';
// a quickness rating as a share better (+) or worse (-) than a 75 body, kept within +-40%
const realQ = rq => Math.max(-0.4, Math.min(0.4, ((rq || 75) - 75) * P.realQuickPer));
// the quickness rating of the player on offence (P.accel) and of the defender (P.defAccel, scaled to the same 38 = 75)
const realRateYou = () => 75 + (P.accel - 38) * 2.4;
const realRateDef = () => 75 + (P.defAccel * 38 / 30 - 38) * 2.4;
// P1 (switch defOwnBody): A DEFENDER'S OWN BODY. With it on, every defender (bot or person, on the ball or off it) speeds up,
// brakes, plants and slides from his own ratings, instead of the one P.defAccel (30 m/s²) and P.defSide for everybody
// (sources in src/tuning.js):
//  - speeding up (ownBodyAccel): a force-velocity body. His push along the run is P.defStartAccel (7 m/s² at quickness 75,
//    6.3 at 50, 7.7 at 99, P.defStartQuick) at a standstill and falls in a straight line to nothing at his own top speed.
//  - braking, plants and the speed he may arrive at: P.defBrake (8.5 m/s² at 75) through realQ of his own quickness, the
//    handler's plant table; sideways in a curve no more than grip (P.realGrip), as the handler.
//  - sliding: P.defSide of his own top speed, plus or minus P.defStancePerim per 49 points of his own perimeter defence
//    (with or without L2, bot or person; before, only a person holding L2 got the perimeter share).
// Sub-switch P.offOwnBody: attackers off the ball (bots moved by ownBodyStep, src/help.js) get the same start and braking.
// Quickness lives in each player's kit as accel (the rating's face: 38 m/s² = 75), the same number the ball handler uses.
const defOwnOn = () => P.defOwnBody > 0;
const defIsDefending = p => !!p && p.team !== (rules.on ? roles.pl : 'home');   // the team without the ball (src/five.js uses the same test)
const quickOf = p => { const a = !p || p === CTX.att ? P.accel : (p.kit && p.kit.off && p.kit.off.accel) || DEFAULTS.accel; return 75 + (a - 38) * 2.4; };
const perimOf = p => { if (p === CTX.dfn) return P.defPerim; const d = p && p.kit && p.kit.def; return d && d.defPerim != null ? d.defPerim : DEFAULTS.defPerim; };
const defStartOf = p => P.defStartAccel * Math.max(0.2, 1 + P.defStartQuick * (quickOf(p) - 75) / 24);
// His top speed running upright (P1, BRIEF 13:37, CJ's choice 13:32): about 8.0 / 8.5 / 9.0 m/s at speed 50 / 75 / 99, the V0 of
// the same force-velocity studies (bodyTop, bodyTopSpeed); a slide keeps its share of his old sprint (defSide x ownTop, 4.55 m/s at 75).
const speedOf = p => { const s = !p || p === CTX.att ? P.sprintSpeed : (p.kit && p.kit.off && p.kit.off.sprintSpeed) || P.sprintSpeed; return 75 + (s - 7.0) * SPEED_PTS; };
const bodyTopOf = p => Math.max(1, P.bodyTop + P.bodyTopSpeed * (speedOf(p) - 75) / 24) * fatMul(p, 'speed');
const defBrakeOf = p => P.defBrake * (1 + realQ(quickOf(p)));
// One step of a body toward the velocity (tx, tz): along the run it speeds up by at most a0 x (1 - speed / top), the
// force-velocity line, and brakes by at most D; across the run it turns by at most grip (from a standstill, by a0).
function ownBodyAccel(B, tx, tz, dt, a0, top, D) {
  const sp = Math.hypot(B.vx, B.vz), ex = tx - B.vx, ez = tz - B.vz, el = Math.hypot(ex, ez);
  if (el < 1e-9) return;
  const moving = sp > 0.3, ux = moving ? B.vx / sp : ex / el, uz = moving ? B.vz / sp : ez / el;
  const up = a0 * Math.max(0, 1 - sp / Math.max(0.1, top));
  let par = ex * ux + ez * uz; const qx = ex - par * ux, qz = ez - par * uz, ql = Math.hypot(qx, qz);
  par = par >= 0 ? Math.min(par, up * dt) : Math.max(par, -D * dt);
  const side = (moving ? P.realGrip : up) * dt, k = ql > side ? side / ql : 1;
  B.vx += ux * par + qx * k; B.vz += uz * par + qz * k;
}
const defSlideOf = p => Math.max(0.2, Math.min(1, P.defSide * (1 + P.defStancePerim * (Math.max(0, Math.min(99, perimOf(p))) - 50) / 49)));
// What the bound on-ball defender (src/defender.js) uses: his own (P1 on) or the shared values (P1 off, as before).
const defAccelOf = p => defOwnOn() ? defStartOf(p) : P.defAccel;
const defRateOf = p => defOwnOn() ? quickOf(p) : realRateDef();
// R3 (switch ballOwnBody, needs Realistic movement): THE MAN WITH THE BALL GETS P1'S BODY. The player on offence that
// src/player.js moves (the ball handler) speeds up, brakes, plants and curves with the same functions as a P1 defender,
// from his own Quickness (P.accel) and Speed (P.sprintSpeed): a first push of defStartAccel (6.3 / 7.0 / 7.7 m/s² at 50 / 75 /
// 99) falling to nothing at bodyTopOf (8.0 / 8.5 / 9.0 m/s at speed 50 / 75 / 99), braking and plants at defBrake by realQ,
// sideways no more than grip. His sprint tops at bodyTopOf (the dribble share still applies); jog, square and protect keep
// their own tops. Off: the old 38 m/s² start, decel braking and 7.0 m/s sprint, untouched. Only while realOn in stepPlayer
// (grounded, not shooting, pivoting, gathering or protecting): those keep their own code.
const ballOwnOn = () => P.ballOwnBody > 0 && moveReal();
const ballTopOf = () => bodyTopOf(CTX.att) / fatMul(CTX.att, 'speed');   // the sprint's top before fatigue (player.js applies fatMul to a sprint)
// R3: what the bots' look-aheads (icActor in src/bot.js, src/intercept.js) take for the handler. icActor speeds up at one
// constant rate, so under ballOwnBody it gets his first push (defStartOf, 7 m/s² at 75, an upper bound: the real push falls
// with speed) and his own top (bodyTopOf); off, exactly the old P.accel and the caller's top.
const ballAccelPred = () => ballOwnOn() ? defStartOf(CTX.att) : P.accel;
const ballTopPred = old => ballOwnOn() ? bodyTopOf(CTX.att) * old / Math.max(1e-6, ownTop(CTX.att)) : old;   // keeps the caller's dribble share
function ballBodyAccel(B, tx, tz, dt) { ownBodyAccel(B, tx, tz, dt, defStartOf(CTX.att) * fatMul(CTX.att, 'accel'), bodyTopOf(CTX.att), defBrakeOf(CTX.att)); }
// Round 3 (switch planBody): BOTS PLAN WITH THE BODIES THEY REALLY HAVE. Every forecast of who gets where first asked for a body that starts at
// P.defAccel (30 m/s²) and tops at the old sprint speed, while the bodies above start at about 7 and fall off to nothing at 8.5. With it on, a
// forecast about man p uses the numbers his own step uses: his first push, his top speed, his braking. planBodyOf gives them, or null when he does
// not move with that body (its switch off, not Realistic movement, planBody off): the caller then keeps its old sum.
//   planDist   how far he gets in t s, starting at u m/s along the way (below 0: he brakes first), at most at `cap`
//   planTime   the other way round: when he has made d m
//   planStop / planStopDist   from standing to standing: the s for d m, and the metres in t s
// All four are the same body: speeding up at a x (1 - speed / v), as ownBodyAccel does, solved instead of stepped. No draw, no margin.
function planBodyOf(p) {
  if (!(P.planBody > 0) || !p || !moveReal()) return null;
  if (!(p === CTX.att ? ballOwnOn() : defOwnOn() && (defIsDefending(p) || P.offOwnBody > 0))) return null;
  return { a: defStartOf(p) * fatMul(p, 'accel'), v: bodyTopOf(p), D: defBrakeOf(p) };
}
// Running the wrong way (u below 0, lat m/s across): he brakes along his run and swings it round by grip at once, so the more of his speed is across
// the way, the more of the turn is grip's. Speed across the way costs nothing by itself: it turns into the run (ownBodyAccel).
const planTurn = (B, u, lat) => { if (!(u < 0)) return B; const s = Math.hypot(u, lat); return { ...B, D: (B.D * -u + P.realGrip * lat) / s }; };
// s and m to get from u to w m/s (0 <= u <= w < v)
const planUpT = (B, u, w) => B.v / B.a * Math.log((B.v - u) / (B.v - w));
const planUpD = (B, u, w) => B.v * planUpT(B, u, w) - (w - u) * B.v / B.a;
const planCap = (B, cap) => Math.min(cap, 0.995 * B.v);   // he never quite reaches his top (a force-velocity body)
function planDist(B, u, cap, t) {
  const c = planCap(B, cap); u = Math.min(u, c); if (t <= 0) return 0;
  if (u < 0) { const tb = -u / B.D; return t <= tb ? u * t + 0.5 * B.D * t * t : u * tb / 2 + planDist(B, 0, cap, t - tb); }
  const tc = planUpT(B, u, c); if (t >= tc) return planUpD(B, u, c) + c * (t - tc);
  return B.v * t - (B.v - u) * B.v / B.a * (1 - Math.exp(-B.a * t / B.v));
}
function planTime(B, u, cap, d) {
  const c = planCap(B, cap); u = Math.min(u, c); if (d <= 0) return 0;
  if (u < 0) return -u / B.D + planTime(B, 0, cap, d + u * u / (2 * B.D));
  const dc = planUpD(B, u, c); if (d >= dc) return planUpT(B, u, c) + (d - dc) / c;
  let t = (-u + Math.sqrt(u * u + 2 * B.a * d)) / B.a;   // as if the push never fell: too soon; Newton from there
  for (let i = 0; i < 5; i++) { const e = (B.v - u) * Math.exp(-B.a * t / B.v), s = B.v * t - B.v / B.a * (B.v - u - e) - d; t -= s / (B.v - e); if (Math.abs(s) < 1e-4) break; }
  return t;
}
// The fastest he gets on a way he has to be standing at the end of: f (metres or seconds up to w and down again) reaches x; slope: how f grows with w. Never past his top speed: on a long way (from about 21 m) a step could jump over it, and the sum gave no number.
function planPeak(B, x, w, f, slope) { for (let i = 0; i < 6; i++) { const e = f(w) - x; w = Math.min(0.995 * B.v, w - e / slope(w)); if (Math.abs(e) < 1e-3) break; } return Math.max(1e-3, w); }
function planStop(B, d) {
  if (d <= 0) return 0; const c = planCap(B, B.v), D = w => planUpD(B, 0, w) + w * w / (2 * B.D);
  const w = planPeak(B, d, Math.min(0.9 * c, Math.sqrt(2 * d / (1 / B.a + 1 / B.D))), D, w => w / (B.a * (1 - w / B.v)) + w / B.D); return planUpT(B, 0, w) + w / B.D + (w < c ? 0 : Math.max(0, d - D(w)) / c);   // so far that he runs at his top for a while
}
function planStopDist(B, t) {
  if (t <= 0) return 0; const c = planCap(B, B.v), T = w => planUpT(B, 0, w) + w / B.D;
  const w = planPeak(B, t, Math.min(0.9 * c, t / (1 / B.a + 1 / B.D)), T, w => 1 / (B.a * (1 - w / B.v)) + 1 / B.D); return planUpD(B, 0, w) + w * w / (2 * B.D) + (w < c ? 0 : Math.max(0, t - T(w)) * c);
}
// An icActor (src/intercept.js) of man p with his own body: share, what he keeps of his top speed (a dribble, a poor reader's misjudgement).
function planActor(a, p, share = 1) { const B = planBodyOf(p); return B ? { ...a, top: B.v * share, accel: B.a, body: B } : a; }
// The handler's own dribble run ahead (legsStep, src/bot.js): is he on his real body there, his sprint's top speed, and the braking he stops with.
const planBallOn = () => P.planBody > 0 && ballOwnOn();
const planBallTop = S => planBallOn() && S === STANCES.sprint ? ballTopOf() : S.top();
const planBrake = () => planBallOn() ? defBrakeOf(CTX.att) : P.realDecel;
const realLerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
// The plant for a change of direction of ang degrees, for a body q better than 75: contact time (s), share of speed
// kept into the new direction, and the fastest approach the plant can take (faster brakes first: the penultimate steps).
function realPlantFor(ang, q) {
  const dur = (ang <= 90 ? realLerp(P.realCut45, P.realCut90, (ang - 45) / 45) : realLerp(P.realCut90, P.realTurn180, (ang - 90) / 90)) * (1 - 0.5 * q);
  const keep = ang <= 90 ? realLerp(P.realKeep45, P.realKeep90, (ang - 45) / 45) : realLerp(P.realKeep90, P.realKeep180, (ang - 90) / 90);
  const entry = ang <= 45 ? 99 : ang <= 90 ? realLerp(2.5 * P.realEntry90, P.realEntry90, (ang - 45) / 45) : ang < P.realRevAngle ? realLerp(P.realEntry90, P.realTurnSpeed, (ang - 90) / (P.realRevAngle - 90)) : P.realTurnSpeed;
  return { dur: Math.max(0.05, dur), keep, entry: entry * (1 + 0.5 * q) };   // finite (99 = no limit): the bug log saves state as JSON, which has no Infinity
}
const realAng = (ax, az, bx, bz) => { let d = Math.atan2(ax, az) - Math.atan2(bx, bz); d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) * 180 / Math.PI; };
// One step of the plant logic for body B (vx, vz) with the target velocity (tx, tz) the stick asks for. who: a name for
// the log. Returns true while a plant or its braking steps hold the body (the caller then does not steer it this step).
function realStep(B, who, tx, tz, dt, rq, grounded, base) {   // base: the braking at 75 (P1: P.defBrake for a defender; default P.realDecel)
  if (!moveReal()) return false;
  const q = realQ(rq), D = (base || P.realDecel) * (1 + q), sp = Math.hypot(B.vx, B.vz), tl = Math.hypot(tx, tz);
  if (!grounded) { if (B.rp) { log('MOVE', who + ': plant ended by leaving the floor'); B.rp = null; } B.mvPh = 'air'; B.plantT = 0; return false; }
  let R = B.rp;
  if (R && simTime - R.at > 0.1) { B.rp = R = null; }   // not stepped for a while (a teleport, a reset, a menu): a plant does not carry over
  if (R) R.at = simTime;
  if (R && R.phase === 'brake') {
    // braking steps: still wanted only while the stick points away from the run (a fake back, or letting go, ends them)
    if (tl < 0.5 || (sp > 0.3 && realAng(tx, tz, B.vx, B.vz) < P.realCutMin)) { log('MOVE', who + ': braking steps cancelled at ' + sp.toFixed(2) + ' m/s (' + (tl < 0.5 ? 'stick let go' : 'stick back on the line') + ')'); B.rp = R = null; }
    else {
      R.ux = tx / tl; R.uz = tz / tl;   // the plant goes where the stick points when the foot comes down
      const ang = sp > 0.3 ? realAng(tx, tz, B.vx, B.vz) : R.ang, pf = realPlantFor(ang, q); R.ang = ang; R.entry = pf.entry; R.dur = pf.dur; R.keep = pf.keep;
      const ns = Math.min(sp, Math.max(R.entry, sp - D * dt));   // never faster: a sharper angle now may allow a faster entry than the speed it has
      if (sp > 1e-6) { B.vx *= ns / sp; B.vz *= ns / sp; }
      R.bt += dt;
      if (ns <= R.entry + 1e-6) realPlantDown(B, who, R);
      B.mvPh = R.phase; B.plantT = R.phase === 'plant' ? R.dur : 0;
      return true;
    }
  }
  if (R && R.phase === 'plant') {
    R.t += dt; const u = Math.min(1, R.t / R.dur), s = u * u * (3 - 2 * u);
    B.vx = R.vin.x + (R.vout.x - R.vin.x) * s; B.vz = R.vin.z + (R.vout.z - R.vin.z) * s;
    B.plantT = Math.max(0, R.dur - R.t); B.mvPh = 'plant';
    if (u >= 1) { log('MOVE', who + ': off the plant foot at ' + Math.hypot(B.vx, B.vz).toFixed(2) + ' m/s after ' + (R.bt * 1000).toFixed(0) + ' ms braking and ' + (R.dur * 1000).toFixed(0) + ' ms on the foot'); B.rp = null; B.mvPh = 'run'; B.plantT = 0; }
    return true;
  }
  B.plantT = 0;
  // a new plant: a change of direction sharper than realCutMin at more than realPlantSpeed, with the stick pushed
  if (sp > P.realPlantSpeed && tl > 0.5) {
    const ang = realAng(tx, tz, B.vx, B.vz);
    if (ang > P.realCutMin) {
      const pf = realPlantFor(ang, q), kind = ang >= P.realRevAngle ? 'reverse' : 'cut';
      R = B.rp = { at: simTime, phase: 'brake', kind, ang, ux: tx / tl, uz: tz / tl, entry: pf.entry, dur: pf.dur, keep: pf.keep, t: 0, bt: 0, sp0: sp };
      log('MOVE', who + ': ' + (kind === 'reverse' ? 'reversal' : 'cut') + ' of ' + ang.toFixed(0) + '° at ' + sp.toFixed(2) + ' m/s (quickness ' + Math.round(rq) + ')' +
        (sp > pf.entry ? ': braking steps to ' + pf.entry.toFixed(2) + ' m/s at ' + D.toFixed(1) + ' m/s² (' + ((sp - pf.entry) / D * 1000).toFixed(0) + ' ms), then' : ':') +
        ' plant ' + (pf.dur * 1000).toFixed(0) + ' ms, out at ' + Math.round(pf.keep * 100) + '% of the speed');
      if (sp <= pf.entry) realPlantDown(B, who, R);
      B.mvPh = R.phase; B.plantT = R.phase === 'plant' ? R.dur : 0;
      return true;
    }
  }
  B.mvPh = sp > 0.2 ? 'run' : 'still';
  return false;
}
function realPlantDown(B, who, R) {
  const sp = Math.hypot(B.vx, B.vz), out = sp * R.keep;
  R.phase = 'plant'; R.t = 0; R.vin = { x: B.vx, z: B.vz }; R.vout = { x: R.ux * out, z: R.uz * out };
  log('MOVE', who + ': plant foot down at ' + sp.toFixed(2) + ' m/s' + (R.bt > 0 ? ' after ' + (R.bt * 1000).toFixed(0) + ' ms braking' : '') + ', ' + (R.dur * 1000).toFixed(0) + ' ms on the foot, out at ' + out.toFixed(2) + ' m/s');
}
// After the caller's own speed change: no faster braking than the body can, and no sharper curve than grip allows.
// (vx0, vz0) is the velocity before the caller changed it. Speeding up along the run is left as the caller set it.
function realLimit(B, vx0, vz0, dt, rq, who) {
  if (!moveReal()) return;
  const q = realQ(rq), D = P.realDecel * (1 + q), G = P.realGrip, sp0 = Math.hypot(vx0, vz0);
  if (sp0 < 0.3) return;
  const ux = vx0 / sp0, uz = vz0 / sp0, dx = B.vx - vx0, dz = B.vz - vz0, par = dx * ux + dz * uz, qx = dx - par * ux, qz = dz - par * uz, ql = Math.hypot(qx, qz);
  const p2 = Math.max(-D * dt, par), k = ql > G * dt ? G * dt / ql : 1;
  if (par < -D * dt - 1e-9 && !B.stopLogged) { B.stopLogged = true; log('MOVE', who + ': braking from ' + sp0.toFixed(2) + ' m/s at ' + D.toFixed(1) + ' m/s² (stops in about ' + (sp0 / D * 1000).toFixed(0) + ' ms, ' + (sp0 * sp0 / (2 * D)).toFixed(2) + ' m)'); }
  if (par >= 0) B.stopLogged = false;
  B.vx = vx0 + ux * p2 + qx * k; B.vz = vz0 + uz * p2 + qz * k;
}

// P3 (P.turnRateOn): FACING TURNS AT A BODY'S RATE. Whatever code sets a body's facing in a step (the chase toward where he
// runs, the square stance's hip turn, a bot's own choice), the facing he really has moves toward it no faster than turnTop
// degrees a second, scaled by his own quickness as a plant's contact time is (realPlantFor: a 99 body 15% shorter, a 50 body
// 15% longer). The cap runs right after each body's own step (src/loop.js), so nothing later in the step sees a facing he has
// not turned to yet, and once more at the end of the step for anything set later (a restart's placing); a body never turns
// more than one step's worth in a step, however often it is called. A facing asked for once (a pass or shot squaring him up:
// turnFace) is kept as his aim (B.turnAim) and reached over the next steps; the ball goes no sooner than he faces it (turnWait).
// The bots' own look-ahead turns at the same rate (turnPlan, src/bot.js; passTurnTime, src/five.js). Finishes (dunk, layup,
// the gather and the rim grip) are keyframed moves with their own timing and are left alone. Realistic movement only; off,
// nothing here runs and the game is as it was.
const TURN = { tick: 0 };   // physics steps so far: which step a body last turned in
const turnOn = () => P.turnRateOn > 0 && moveReal();
// °/s the fastest this body turns: turnTop for a 75 body, scaled like a plant's contact time by quickness rq
const turnTopFor = rq => P.turnTop / Math.max(0.2, 1 - 0.5 * realQ(rq));
// the quickness rating of whoever this is: the man on the ball and the on-ball defender as Realistic movement reads them;
// anybody else from his own kit (his accel, the same scale as the rating: src/ratings.js), else a 75 body
function turnRateOf(p) {
  if (p === CTX.att) return realRateYou();
  if (p === CTX.dfn) return realRateDef();
  const a = p && p.kit && p.kit.off && p.kit.off.accel;
  return a ? 75 + (a - 38) * 2.4 : 75;
}
// Ask body B to face yaw: with the switch on he turns to it over the next steps; off, at once (as before).
function turnFace(B, yaw) { if (turnOn()) B.turnAim = yaw; else B.yaw = yaw; }
// A plan's facing after one step of dt (the bots' look-ahead): from yaw0 toward yaw1, no faster than a body of quickness rq.
function turnPlan(yaw0, yaw1, rq, dt) {
  if (!turnOn()) return yaw1;
  const most = turnTopFor(rq) * Math.PI / 180 * dt, d = Math.atan2(Math.sin(yaw1 - yaw0), Math.cos(yaw1 - yaw0));
  return yaw0 + Math.max(-most, Math.min(most, d));
}
// s the man on the ball needs to face (x, z) from the facing he has: a pass there goes no sooner (requestPass, src/passing.js)
function passTurnTime(x, z) {
  if (!turnOn()) return 0;
  const p = playerBody.translation(); return passTurnFor(Math.atan2(x - p.x, z - p.z) - pl.yaw);
}
// s to turn a angle (radians) off the facing until a pass can go: the arms throw within passTurnArms degrees of it
function passTurnFor(a) { return Math.max(0, Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI - P.passTurnArms) / turnTopFor(realRateYou()); }
// The cap for body B (with .yaw), quickness rq: at most one step's turn in a step, whatever number of calls.
function turnBody(B, rq, dt) {
  if (!B) return;
  const k = TURN.tick;
  // first time, or not turned in the last step (a role change hands him a body that was idle, a reset): his facing is taken as it is
  if (B.turnTick === undefined || B.turnTick < k - 1 || B.turnYaw === undefined) { B.turnTick = k; B.turnYaw = B.yaw; B.turnAim = null; B.turnUsed = 0; return; }
  if (B.turnTick !== k) { B.turnTick = k; B.turnUsed = 0; }
  if (B.yaw !== B.turnYaw) B.turnAim = B.yaw;   // set since he last turned: that is where he wants to face now
  if (B.turnAim === null || B.turnAim === undefined) { B.yaw = B.turnYaw; return; }
  const most = Math.max(0, turnTopFor(rq) * Math.PI / 180 * dt - B.turnUsed), d = Math.atan2(Math.sin(B.turnAim - B.turnYaw), Math.cos(B.turnAim - B.turnYaw));
  const m = Math.max(-most, Math.min(most, d));
  B.yaw = B.turnYaw + m; B.turnYaw = B.yaw; B.turnUsed += Math.abs(m);
  if (Math.abs(d) <= most) B.turnAim = null;
}
// The bodies of one role (role: 'att' you or the man on the ball, 'dfn' his guard, 'off' the man off the ball, 'help', 'spot'
// the 5v5 men in no role), or every body (no role). src/loop.js calls it after each role's own step and once at the end.
function turnStepAll(dt, role) {
  if (!turnOn()) { pl.turnAim = null; return; }
  const finishing = pl.finGather || pl.dunkGrip || (ctl.pending && ctl.pending.finish);
  if (finishing) { pl.turnTick = TURN.tick; pl.turnYaw = pl.yaw; pl.turnAim = null; }   // a finish is a keyframed move with its own turn
  const seen = new Set();
  for (const p of players) {
    if (!playerOn(p)) continue;
    const r = p === CTX.att ? 'att' : p === CTX.dfn ? 'dfn' : p === CTX.off ? 'off' : p === CTX.help ? 'help' : 'spot';
    const B = r === 'att' ? pl : r === 'dfn' ? def : r === 'off' ? mate : p.h;
    if (!B || seen.has(B)) continue;
    seen.add(B);
    if ((role && r !== role) || (B === pl && finishing)) continue;
    turnBody(B, turnRateOf(p), dt);
  }
  if ((!role || role === 'att') && !seen.has(pl) && !finishing) turnBody(pl, realRateYou(), dt);   // free play: you, with or without a seat
  if ((!role || role === 'dfn') && typeof def !== 'undefined' && def.on && !seen.has(def)) turnBody(def, realRateDef(), dt);
  if ((!role || role === 'off') && typeof mate !== 'undefined' && P.mateOn && !seen.has(mate)) turnBody(mate, 75, dt);
}
