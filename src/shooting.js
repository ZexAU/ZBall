// shooting.js: Shots: shot types, direction-aware drift caps, gather, the shot meter and its grading, aim spread, and the release-angle and speed solver.
'use strict';

/* SHOT TYPES. Every shot is one type, picked from the situation by pickShotType (never a menu): the free-throw line,
   a finish at the rim (src/finishing.js), an alley-oop (src/oop.js), or a jumper / set shot from the shot stick. A type
   owns how the shooter leaves the floor and lets go of the ball:
     jump        'stick': the shot stick hops (stick mode; split mode leaves jumping to Cross)
                 'never': feet stay down whatever the shot mode, and Cross does nothing until the ball is gone
                 'finish': the finish builds its own take-off (finishing.js, oop.js)
     release     s from the start to the release for a tap shot (no meter): 'hop' = shotReleaseAt of the way up the hop.
                 A metered shot leaves the hand when the stick is let go, from the 'shoot' anchor riding the body, so a
                 type that stays down releases lower than one that hops.
     lockFacing  squared to the basket from the wind-up until landing
     resolve     the type is settled at the release from where the body is (split mode: ground = set, air = jumper)
     landRecover the landing after the shot costs a recovery (shotLandRecovery): feet absorb the jump before you can
                 run or jump again, longer for a higher jump and for more drift (a fade lands off balance)
     pose        what the body does, read by anim.js through shotPose(): dip = metres the hips sink while the shot is
                 loaded, load = the dip builds with the meter instead of all at once
   The type can still change after take-off: resolve types are settled at the release, so a jump can turn into a
   different shot in the air (the hook for a later jump-then-choose dunk). Any of them but a free throw can become a pass (M130, shotPassAsk in src/handling.js).
   Adding a shot (fadeaway, floater, hook...) is a new entry plus a line in pickShotType. The make model (shotmodel.js)
   reads the spot, not the type, so a new type moves no percentages unless it is given its own. */
const SHOT_TYPES = {
  jumper:    { label: 'Jump shot',  jump: 'stick',  release: 'hop', lockFacing: true, resolve: true, landRecover: true, pose: { dip: 0.05 } },
  set:       { label: 'Set shot',   jump: 'stick',  release: 'hop', lockFacing: true, resolve: true, pose: { dip: 0.05 } },
  freeThrow: { label: 'Free throw', jump: 'never',  release: 0.32, lockFacing: true, pose: { dip: 0.13, load: true } },
  dunk:      { label: 'Dunk',       jump: 'finish', lockFacing: true, pose: { dip: 0 } },
  layup:     { label: 'Layup',      jump: 'finish', lockFacing: true, pose: { dip: 0 } },
  oopDunk:   { label: 'Alley-oop dunk',  jump: 'finish', lockFacing: true, pose: { dip: 0 } },
  oopLayup:  { label: 'Alley-oop layup', jump: 'finish', lockFacing: true, pose: { dip: 0 } }
};
// Which type a shot is, from the situation: { finish: 'dunk' | 'layup', oop: true } for finishes, nothing for the shot stick.
function pickShotType(c) {
  c = c || {};
  if (c.finish) return c.oop ? (c.finish === 'dunk' ? 'oopDunk' : 'oopLayup') : c.finish;
  if (typeof rulesFtLock === 'function' && rulesFtLock()) return 'freeThrow';
  return 'jumper';
}
const shotTypeOf = pd => SHOT_TYPES[(pd && pd.shotType) || 'jumper'] || SHOT_TYPES.jumper;
// Cross is ignored while a shot that never leaves the floor is on, and on the free-throw line
function shotBlocksJump() { const pd = ctl.pending; return (pd && pd.kind === 'shot' && shotTypeOf(pd).jump === 'never') || (typeof rulesFtLock === 'function' && rulesFtLock()); }
// The pose of the shot right now for anim.js: { dip } in metres (for a 1.9 m body). Zero when no shot is loading.
function shotPose() {
  const pd = ctl.pending;
  if (!pd || pd.kind !== 'shot' || !pl.grounded) return { dip: 0, max: 0 };
  const ps = shotTypeOf(pd).pose;
  return { dip: ps.dip, max: ps.dip };
}
// LANDING RECOVERY: a jump shot's landing has to be absorbed before the shooter can run or jump again, so nobody can
// shoot and chase their own miss every time. Set at the release (shotLandArm), started on landing (shotLanded), and
// read by stepPlayer as a speed share (shotLandMult) that eases back to full. Humans and bots share the body, so both pay it.
function shotLandArm(type) { if (P.shotLandRecover > 0 && SHOT_TYPES[type] && SHOT_TYPES[type].landRecover) pl.shotLand = { type }; }
function shotLanded(vy, drift) {
  if (!pl.shotLand) return;
  pl.shotLand = null;
  const g = P.gravity, ref = Math.sqrt(2 * g * P.fallMultiplier * P.jumpSpeed * P.jumpSpeed / (2 * g));   // landing speed of a full jump
  const hk = Math.min(1.3, Math.abs(vy) / Math.max(0.1, ref)), T = P.shotLandRecover * (0.4 + 0.6 * hk) + P.shotLandDrift * drift;
  pl.recoverT = pl.recoverT0 = T;
  log('PLAYER', 'Jump shot landing: recovering ' + (T * 1000).toFixed(0) + ' ms (' + Math.round(hk * 100) + '% of a full jump, drift ' + drift.toFixed(2) + ' m/s), speed back from ' + Math.round(P.shotLandSpeed * 100) + '%');
}
// share of top speed right now: shotLandSpeed at the moment of landing, easing back to 1 by the end of the recovery
function shotLandMult() { return pl.recoverT > 0 ? P.shotLandSpeed + (1 - P.shotLandSpeed) * (1 - pl.recoverT / Math.max(1e-3, pl.recoverT0)) ** 2 : 1; }
// DRIFT CAP: shots must stay predictable for blocks, so horizontal drift is hard-capped by direction relative to the
// basket: least falling away, more sideways, most toward it. Applied at take-off with the ball, and again on any shot.
function capShotDrift(why, quiet) {
  const p = playerBody.translation(), H = goalFor(p.x), dl = Math.hypot(H.x - p.x, H.z - p.z) || 1, ux = (H.x - p.x) / dl, uz = (H.z - p.z) / dl;
  let f = pl.vx * ux + pl.vz * uz, l = -pl.vx * uz + pl.vz * ux;              // toward-basket and sideways parts
  const f0 = f, l0 = l;
  f = f < 0 ? Math.max(f, -P.driftAway) : Math.min(f, P.driftToward);
  l = Math.max(-P.driftSide, Math.min(P.driftSide, l));
  if (Math.abs(f - f0) < 1e-3 && Math.abs(l - l0) < 1e-3) return;
  pl.vx = f * ux - l * uz; pl.vz = f * uz + l * ux;
  if (!quiet) log('PLAYER', 'Drift capped (' + why + '): ' + Math.hypot(f0, l0).toFixed(2) + ' -> ' + Math.hypot(f, l).toFixed(2) + ' m/s (' + (f >= 0 ? 'toward ' : 'away ') + Math.abs(f).toFixed(2) + ', side ' + Math.abs(l).toFixed(2) + ')');
}
/* JUMP-SHOT HOP (P4, with contestHand and shotHopBody both on): one body, one jump. The Cross jump (jumpSpeed 4.6 m/s)
   rises 1.08 m, while the same legs defend with 0.70 m (kitVertical, src/players.js) and the draft combine's standing
   vertical is 0.71 to 0.77 m (DraftExpress averages; docs/physical-limits.md). So a jump shot leaves the floor at the
   take-off of the shooter's own standing vertical (kitVertical of his jumpSpeed), times shotJumpScale as before.
   Off: the Cross jump, as before. Returns the take-off speed in m/s. */
function shotHopSpeed() {
  if (P.contestHand > 0 && P.shotHopBody > 0) return Math.sqrt(2 * P.gravity * kitVertical(P) * P.shotJumpScale);
  return P.jumpSpeed * Math.sqrt(P.shotJumpScale);
}
/* THE LOAD BRAKES HIM AS A BODY BRAKES (round 3, job 6b, switch shotLoadBody; with shotNoWait and Realistic movement). A shot on the tilt loads
   the legs for shotLoadTime with the feet down, and a man who is shooting on the floor was braked at P.decel (50 m/s²): every jump shot off a run
   stopped dead first, whoever took it. Now the load takes off his run only what his own legs can brake in that time (defBrakeOf, the brakes he runs
   with: 8.5 m/s² at quickness 75, more for a quicker man), and the hop takes what is left, under the drift caps as ever. */
const shotLoadOn = () => P.shotLoadBody > 0 && moveReal();
function shotHop(hop) { pl.vy = hop; pl.grounded = false; pl.coyote = 0; pl.takeoff = simTime; pl.gathered = true; { const tp = playerBody.translation(); pl.takeoffPos = { x: tp.x, z: tp.z }; } log('PLAYER', 'Jump shot hop'); }
function requestShot(target, held) {
  if (typeof rulesNoShot === 'function' && rulesNoShot()) { if (rules.inbound.saidNoShot !== true) { rules.inbound.saidNoShot = true; log('RULES', 'No shot on a throw-in: pass it in'); } return; }   // M80
  const pp0 = playerBody.translation(), H = goalFor(pp0.x), bl = Math.hypot(H.x - pp0.x, H.z - pp0.z) || 1;
  const dir = { x: (H.x - pp0.x) / bl, z: (H.z - pp0.z) / bl };   // shots go at the basket on your half
  const yaw0 = pl.yaw, to = Math.atan2(dir.x, dir.z);
  turnFace(pl, to);   // P3: with turnRateOn he turns to the rim at his own rate (src/movereal.js); off, at once
  const type = pickShotType(), T = SHOT_TYPES[type];
  const hop = T.jump === 'stick' ? shotHopSpeed() : 0;   // sqrt: the scale is a share of jump HEIGHT
  const split = P.shotMode === 'split' && held;     // split mode: the stick never jumps, Cross does
  // gather: a shot turns running speed into a mostly vertical jump; only shotCarry of it drifts on
  // Momentum is decided at take-off. Split mode: a shot started within gatherWindow of take-off counts as part of
  // the take-off (gathered jumper, low drift). Started later, the jump keeps its drift: a moving shot, less accurate.
  const sinceTO = pl.takeoff !== undefined ? simTime - pl.takeoff : 1e9;
  let gather = 'set';
  if (!pl.grounded) gather = pl.gathered ? 'gathered' : split && sinceTO <= P.gatherWindow ? 'gather' : 'moving';
  else if (!split && hop > 0) gather = 'gather';
  if (gather === 'gather') { const sp = Math.hypot(pl.vx, pl.vz); pl.vx *= P.shotCarry; pl.vz *= P.shotCarry; pl.gathered = true; gather = 'gathered'; if (sp > 0.5) log('PLAYER', 'Shot gather: ' + sp.toFixed(2) + ' -> ' + (sp * P.shotCarry).toFixed(2) + ' m/s'); }
  // R1 (shotNoWait): a right-stick shot that starts on the tilt. The meter counts from the tilt, as it always did; the shot's own clock (the drawn
  // shot, the ball's path, the release) and the hop were made for a take-off flickWindow after the tilt (the old wait), which puts a green release on
  // the way up. Taken off at the tilt, the same green came past the top of the hop and the drawn follow-through and landing were squeezed into the
  // air left (the elbow flipping 0.85 s after the release). So the shot starts at once (the ball, the meter, the gather) and the legs load before
  // they leave the floor: hopIn, the shot's clock waiting with them (handling.js). How long: P.shotLoadTime, the capture's own dip to take-off (0.083 s).
  const hopIn = held && !split && pl.grounded && hop > 0 && stickShot.t0 != null && typeof shotStartsAtOnce === 'function' && shotStartsAtOnce() ? P.shotLoadTime : 0;
  if (!split && pl.grounded && hop > 0 && !(hopIn > 0)) shotHop(hop);
  if (!(hopIn > 0 && shotLoadOn())) capShotDrift('shot'); if (!pl.grounded) pl.capJump = true;   // 6b: the drift cap is the take-off's (stepBallControl), not the load's
  ctl.pending = { kind: 'shot', shotType: type, target: target || null, dir, t: 0, held: !!held, start: simTime, gather, from: shotFromLocal() };
  if (hopIn > 0) { ctl.pending.hopIn = hopIn; ctl.pending.hop = hop; }
  if (turnOn()) ctl.pending.turnWait = Math.abs(Math.atan2(Math.sin(to - yaw0), Math.cos(to - yaw0))) * 180 / Math.PI / turnTopFor(realRateYou());   // P3: the ball goes no sooner than he faces the rim
  if (split && !pl.grounded) log('SHOT', (gather === 'gathered' ? 'Gathered jumper' : 'Moving shot') + ': started ' + (sinceTO * 1000).toFixed(0) + ' ms after take-off (window ' + (P.gatherWindow * 1000).toFixed(0) + ' ms), drift ' + Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s');
  if (type === 'freeThrow') log('SHOT', 'Free throw: a set shot, feet stay on the floor (' + (P.shotMode === 'split' ? 'split' : 'stick') + ' mode)');
  if (T.lockFacing) pl.facingLock = true;
  ballBody.setGravityScale(0, true);
}
// SHOT METER: hold the right stick, it fills over meterFill seconds; let go in the green.
// The release grade feeds the aim error (quality) and an early-short / late-long bias. Physics after release is real.
// The meter is pure hold timing, the same on the ground or in the air. Jump timing only changes release
// height (which will matter for blocks). Each shooter can carry their own release: pl.shooter overrides the panel.
function shooterRelease(who) {
  const o = (who && who.shooter) || {}, size = o.meterGreenSize ?? P.meterGreenSize;
  const R = { fill: o.meterFill ?? P.meterFill, at: o.meterGreenAt ?? P.meterGreenAt, size, baseSize: size };
  // Shot stats: the shooter's rating for this range widens or narrows the green, and a contest shrinks it (live,
  // so the green visibly tightens as a defender closes out and jumps).
  if (P.shotStats && who === pl) {
    const pp = playerBody.translation(), H = goalFor(pp.x), r = shotRangeRating(who, pp, H);
    R.contest = defContestLive(); R.rating = r.rating; R.range = r.range;
    R.size = greenWindow(size, r.rating, R.contest, P);
  }
  return R;
}
// SHOT STATS: ratings and the three-point line. Ratings are 0-99 per range; pl.shooter.ratings overrides the panel.
// A free throw is a mid-range shot priced on its own rating (rateFree), so it stands in for the mid-range one at the line.
function shooterRatings(who) {
  const o = (who && who.shooter && who.shooter.ratings) || {}, ft = typeof rulesFtLock === 'function' && rulesFtLock();
  return { close: o.close ?? P.rateClose, mid: ft ? (o.free ?? P.rateFree) : (o.mid ?? P.rateMid), three: o.three ?? P.rateThree };
}
// a three if the feet (the take-off spot for a jump shot) are outside the 6.75 m arc or the 6.6 m corner lines
function isThreeSpot(feet, H) { const dz = Math.abs(feet.z - H.z); return Math.hypot(feet.x - H.x, dz) >= 6.75 || dz >= 6.6; }
function shotFeet() { const p = playerBody.translation(); return !pl.grounded && pl.takeoffPos ? pl.takeoffPos : { x: p.x, z: p.z }; }
function shotRangeRating(who, feet, H) {
  const d = Math.hypot(feet.x - H.x, feet.z - H.z), three = isThreeSpot(feet, H);
  const range = three ? 'three' : d < P.closeRange ? 'close' : 'mid';
  return { range, rating: shooterRatings(who)[range], three, d };
}
function shotMeterValue(pd) { return (simTime - pd.start) / Math.max(0.05, shooterRelease(pl).fill); }
function airTiming() {
  if (pl.grounded) return 'on the ground';
  const g = P.gravity, t = pl.vy >= 0 ? pl.vy / g : -pl.vy / (g * P.fallMultiplier);
  return (pl.vy >= 0 ? (t * 1000).toFixed(0) + ' ms before' : (t * 1000).toFixed(0) + ' ms after') + ' the top of the jump, ' + (simTime - (pl.takeoff || simTime)).toFixed(2) + ' s after take-off';
}
let meterShow = null;  // { m, result, until }
function gradeMeter(m, how) {
  const R = shooterRelease(pl), half = R.size / 2, off = m - R.at, err = Math.max(0, Math.abs(off) - half);
  const bad = Math.min(1, err / Math.max(0.01, P.meterFalloff));       // 0 in the green, 1 at the worst
  const vmove = Math.abs(pl.grounded ? 0 : pl.vy) / Math.max(0.1, P.jumpSpeed);   // 0 at the top of a jump, 1 at take-off speed
  const vpen = P.vertPenalty * vmove;                                  // optional: shooting while rising/falling fast
  const drift = pl.grounded ? 0 : Math.hypot(pl.vx, pl.vz), moving = ctl.pending && ctl.pending.gather === 'moving';
  const dpen = moving ? P.driftPenalty * drift : 0;                    // moving shot: accuracy drops with drift speed
  const q = Math.max(0, (err === 0 ? 1 : 0.85 * (1 - bad)) - vpen - dpen);    // green = perfect aim, outside fades fast
  const bias = err === 0 ? 0 : Math.sign(off) * bad * P.meterMiss;
  const result = err === 0 ? 'green' : off < 0 ? 'early' : 'late';
  nextShot = { q, bias, meter: { result, bad }, drift: moving ? drift : 0, off: off * R.fill };   // off: s from the green's centre, + late (P5 shotPhys)
  if (ctl.pending && shotTypeOf(ctl.pending).resolve) ctl.pending.shotType = pl.grounded ? 'set' : 'jumper';
  log('SHOT', (P.shotMode === 'split' ? 'Split mode' : 'Stick mode') + ': ' + (ctl.pending ? shotTypeOf(ctl.pending) : SHOT_TYPES[pl.grounded ? 'set' : 'jumper']).label + ', released ' + airTiming());
  meterShow = { m: Math.min(1, m), result, until: performance.now() + 700 };
  statsMeter(m);
  log('SHOT', 'Meter ' + how + ' at ' + (m * 100).toFixed(0) + '% (' + ((simTime - (ctl.pending ? ctl.pending.start : simTime))).toFixed(2) + ' s), green ' + ((R.at - half) * 100).toFixed(0) + '-' + ((R.at + half) * 100).toFixed(0) + '%: ' + result.toUpperCase() + (err ? ', ' + (err * R.fill * 1000).toFixed(0) + ' ms ' + result : '') + (vpen > 0.005 ? ', vertical motion -' + vpen.toFixed(2) : '') + (dpen > 0.005 ? ', moving shot drift ' + drift.toFixed(2) + ' m/s -' + dpen.toFixed(2) : '') + (P.shotStats ? ', green ' + (R.size / R.baseSize * 100).toFixed(0) + '% wide (' + R.range + ' rating ' + R.rating + (R.contest > 0.005 ? ', contest ' + R.contest.toFixed(2) : '') + ')' : ', quality ' + q.toFixed(2)) + (!P.shotStats && bias ? ', ' + (bias > 0 ? '+' : '') + bias.toFixed(2) + ' m ' + (bias > 0 ? 'long' : 'short') : ''));
}
const meterEl = document.getElementById('meter'), meterG = meterEl.querySelector('.g'), meterF = meterEl.querySelector('.f');
const _mv = new THREE.Vector3();
// SHOT CALL-OUT: the make chance next to the shooter from release until shortly after the result.
const callEl = document.getElementById('shotcall'), callP = callEl.querySelector('.p'), callR = callEl.querySelector('.r'), callT = callEl.querySelector('.t'), callW = callEl.querySelector('.w');
const CALL_GREEN = '#2fd26e', CALL_AMBER = '#ffb04a', CALL_RED = '#ff5a1f';
let shotCall = null;   // { p, timing, why, result, until }; p null: a dunk by physics, no chance to show (M116, src/finishing.js dunkCall)
// The percentage is coloured by the chance itself (callHigh and up green, under callLow red, amber between);
// the meter timing word keeps its own colour (Green green, Early/Late amber).
function showShotCall(ch, meter, contest) {
  const timing = meter.result === 'green' ? 'Green' : meter.result === 'early' ? 'Early' : meter.result === 'late' ? 'Late' : 'Shot';
  const bits = [];
  if (contest > 0.02) bits.push('contest ' + contest.toFixed(2));
  for (const q of ch.parts) if (/^deep|^drift|rating/.test(q.why)) bits.push(q.why.split(' (')[0]);
  shotCall = { p: ch.p, timing, why: bits.length ? ' · ' + bits.join(' · ') : '', result: null, until: Infinity };
}
function shotCallResult(made, why) { if (!shotCall || shotCall.result) return; shotCall.result = made ? 'MAKE' : why === 'blocked' ? 'BLOCKED' : why === 'stuffed' ? 'STUFFED' : 'MISS'; shotCall.until = performance.now() + 1800; }
// M141: a call-out still waiting for its result when no shot of the game is in the air goes away. One exception: the rolled dunk (dunkPhysics 0) shows it from the roll, and the hand still has the ball down to the rim.
function shotCallDrop() { if (shotCall && !shotCall.result && !(ctl.pending && ctl.pending.out)) shotCall = null; }
function updateShotCall(pp) {
  if (!shotCall || performance.now() > shotCall.until) { callEl.style.display = 'none'; return; }
  _mv.set(pp.x, 0, pp.z).project(activeCam);
  callEl.style.display = 'block';
  callEl.style.transform = 'translate(' + ((_mv.x * 0.5 + 0.5) * innerWidth + 66).toFixed(0) + 'px,' + ((-_mv.y * 0.5 + 0.5) * innerHeight - 78).toFixed(0) + 'px)';
  const c = shotCall;
  callP.textContent = c.p == null ? '' : Math.round(c.p * 100) + '%';
  callP.style.color = c.p >= P.callHigh ? CALL_GREEN : c.p < P.callLow ? CALL_RED : CALL_AMBER;
  callR.textContent = c.result || '';
  callR.style.color = c.result === 'MAKE' ? CALL_GREEN : CALL_RED;
  callT.textContent = c.timing;
  callT.style.color = c.timing === 'Green' ? CALL_GREEN : c.timing === 'Shot' ? '' : CALL_AMBER;
  callW.textContent = c.why;
}
function updateMeter(pp) {
  updateShotCall(pp);
  const pd = ctl.pending, live = pd && pd.kind === 'shot' && pd.meter !== undefined && pd.held;
  const lm = netGuestMeter();                    // online friend shooting: the meter runs on their own clock (net.js)
  const show = lm != null ? { m: Math.min(1, lm), result: null } : live ? { m: Math.min(1, pd.meter), result: null } : meterShow && performance.now() < meterShow.until ? meterShow : null;
  if (!show) { meterEl.style.display = 'none'; return; }
  _mv.set(pp.x, 0, pp.z).project(activeCam);   // floor point under the player: the meter never rises with the jump
  meterEl.style.display = 'block';
  meterEl.style.transform = 'translate(' + ((_mv.x * 0.5 + 0.5) * innerWidth + 40).toFixed(0) + 'px,' + ((-_mv.y * 0.5 + 0.5) * innerHeight - 78).toFixed(0) + 'px)';
  const R = shooterRelease(pl), half = R.size / 2;
  meterG.style.bottom = ((R.at - half) * 100) + '%'; meterG.style.height = (R.size * 100) + '%';
  meterF.style.height = (show.m * 100) + '%';
  meterF.style.background = show.result === 'green' ? '#2fd26e' : show.result ? '#ff5a1f' : '#fbf7ef';
}
// release time: a set share of the way up the hop, so it stays in sync when jump speed is tuned
/* THE JUMP SHOT AS A MOVE (src/moves.js). The ball path is body-relative and runs on the shot's own clock; marks name the events:
     dip      the ball at its lowest, in the hip pocket, as the legs load (the drawn dip: anim.js)
     set      the set point: the ball above the forehead, elbow under it (the gather ends, w = 1)
     catapult the elbow extends and the wrist snaps: the ball reaches the shooting anchor (a metered shot: where the green starts)
     release  the ball lets go (a tap shot: the same moment as the catapult; a metered shot: the green's centre)
   Tracks: w (hold to the set point), d (the dip bump), x (the catapult: 0 at the set point, 1 at the release, speeding up so
   the ball leaves the hand fast). A metered shot is timed to the centre of the green (fill x green-at), so a release a
   little early or late shows as a partly or fully extended arm; the release time and point themselves are unchanged
   (the anchor and shotReleaseTime), as is every number the make roll and the contest read. shotTimeline(pd) gives
   { ramp, release, marks, ballAt(t) } from the current body for a block or a contest: where the ball is t seconds from now. */
function shotRefTime(pd) { if (pd.held) { const R = shooterRelease(pl); return Math.max(0.12, R.fill * R.at); } return shotReleaseTime(pd); }
const shotMove = pd => { const rel = shotRefTime(pd), ramp = Math.max(0.06, Math.min(P.shotGatherTime, rel * 0.55));
  const R = shooterRelease(pl), cat = pd.held ? Math.max(ramp + 0.05, rel * Math.max(0.5, (R.at - R.baseSize / 2) / R.at)) : rel;   // fully extended where the green starts, so a release in the green is always from the anchor
  return moveMake(rel, {
    w: [{ t: 0, v: 0, m: 0 }, { t: ramp, v: 1, m: 0 }],
    d: [{ t: 0, v: 0, m: 0 }, { t: ramp * 0.4, v: 1, m: 0 }, { t: ramp, v: 0, m: 0 }],
    x: [{ t: 0, v: 0, m: 0 }, { t: ramp, v: 0, m: 0 }, { t: cat, v: 1, m: 2.6 / Math.max(0.05, cat - ramp) }]
  }, { dip: ramp * 0.4, set: ramp, catapult: cat, release: rel }); };
// the ball relative to the body at time t of the move: from the hold anchor a to the shooting anchor b by way of the hip pocket and the set point
// the shooting hand: every primary shot is shot from it (P.shootHand, default right), whichever hand was dribbling
const shotLefty = () => P.shootHand < 0;
// where the ball is when a shot starts, in the player's frame (side, forward, up), so the gather brings the ball from where it IS (the dribbling hand, low and to the side)
// up to the pocket: no step from the dribble to the hold point. shotStart gives it back in the world, riding the body.
function shotFromLocal() {
  const p = playerBody.translation(), b = ballBody.translation(), fx = Math.sin(pl.yaw), fz = Math.cos(pl.yaw), rx = -fz, rz = fx, dx = b.x - p.x, dz = b.z - p.z;
  return { side: dx * rx + dz * rz, fwd: dx * fx + dz * fz, up: b.y - (p.y - PLFEET) };
}
function shotStart(pd, p, yaw) {
  const f = pd && pd.from; if (!f) return plAnchor(playerHoldAnchor(), p, yaw);
  const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -fz, rz = fx;
  return { x: p.x + rx * f.side + fx * f.fwd, y: p.y - PLFEET + f.up, z: p.z + rz * f.side + fz * f.fwd };
}
function shotPath(mv, t, a, b) {
  // The ball rides the capture's shooting hand (src/shotpose.js): the hand's path before the release, hung off the game's release point b so the
  // release is exactly where it always was. w blends it in from the hold anchor a over the gather (hold at the chest, then up to the set point).
  const w = moveAt(mv, 'w', t), H = P.plHeight, c = Math.cos(pl.yaw), sn = Math.sin(pl.yaw);
  const r = shotBallRel(Math.min(1, t / Math.max(0.05, mv.marks.catapult)), shotLefty()), rx = r.x * H, ry = r.y * H, rz = r.z * H;
  const q = { x: b.x + rx * c + rz * sn, y: b.y + ry, z: b.z - rx * sn + rz * c };
  return { x: a.x + (q.x - a.x) * w, y: a.y + (q.y - a.y) * w, z: a.z + (q.z - a.z) * w };
}
function shotTimeline(pd) {
  const mv = pd.move || (pd.move = shotMove(pd)), p = playerBody.translation(), g = P.gravity;
  const a = shotStart(pd, p, pl.yaw), b = plAnchor('shoot', p, pl.yaw);
  const ballAt = t => { const q = shotPath(mv, t, a, b), dy = pl.grounded ? 0 : pl.vy * t - 0.5 * g * t * t;
    return { x: q.x + pl.vx * t, y: q.y + dy, z: q.z + pl.vz * t }; };
  return { ramp: moveMark(mv, 'set'), release: moveMark(mv, 'release'), marks: mv.marks, ballAt };
}
// What the body shows of a shot, for anim.js (drawn only): { u, rel } with u the shot clock as a share of the release
// (0 at the start, 1 at the release or the green centre) and rel the seconds since the release (-1 before it). Null otherwise.
function shotAnim() {
  const pd = ctl.pending, lr = ctl.lastRelease;
  if (pd && pd.kind === 'shot' && !pd.finish && pd.hopIn > 0) return null;   // R1: the legs load for the hop on the tilt: drawn as he stood, as the old wait drew him
  if (pd && pd.kind === 'shot' && !pd.finish) { const rt = Math.max(0.05, shotRefTime(pd)); return { u: Math.min(1.6, pd.t / rt), uc: pd.t / Math.max(0.05, pd.move ? pd.move.marks.catapult : rt), rel: -1, jump: !pl.grounded }; }   // uc: the share of the way to full extension (1 where the arm is out: the release, or where the green starts)
  if (ctl.state === 'free' && lr && lr.kind === 'shot' && !lr.finish && simTime - lr.t < 1.2) return { u: 1, uc: 1, rel: simTime - lr.t, jump: !pl.grounded };
  return null;
}
function shotReleaseTime(pd) { const T = shotTypeOf(pd); if (typeof T.release === 'number') return T.release; const hop = shotHopSpeed(); return hop > 0.05 ? Math.max(0.1, P.shotReleaseAt * hop / P.gravity) + fatRelease(CTX.att) : 0.24; }   // M77: a tired jump shot is slower to release (src/fatigue.js)
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
// Where a shot aims: the rim centre (a hair long), spread by shot quality. Later, quality will come from
// the shooter's form, timing and defence; the physics after release stays real.
let nextShot = null;   // { q, bias, meter, drift } from the shot meter for the next shot, else shotQuality is used
// SHOT STATS (src/shotmodel.js, docs/shooting-stats.md): outcome first. The make chance comes from the range, the
// shooter's rating, the meter, the defender's contest and drift. It is rolled, then the aim is picked from the measured
// make map (src/shotmap.js) so the real flight does exactly what was rolled: a make aims where shots from here always
// go in, a miss where they always miss (short if early, long if late).
function modelShotAim(from) {
  const ns = nextShot; nextShot = null;
  const H = goalFor(from.x), feet = shotFeet(), rr = shotRangeRating(pl, feet, H);
  const meter = ns && ns.meter ? ns.meter : { result: 'green', bad: 0 };       // no meter (admin F key) = on time
  const ch = makeChance({ dist: rr.d, three: rr.three, ratings: shooterRatings(pl), meter, contest: shotContest, drift: ns ? ns.drift : 0 }, P);
  { const fm = fatMul(CTX.att, 'shot'); if (fm < 1) { const p0 = ch.p; ch.p = p0 * fm; ch.parts.push({ why: 'tired (bar ' + CTX.att.fat.s.toFixed(2) + ', make x' + fm.toFixed(2) + ')', logit: Math.log(ch.p / (1 - ch.p)) - Math.log(p0 / (1 - p0)) }); } }   // M77 (src/fatigue.js)
  const roll = Math.random(), made = roll < ch.p;
  const f = spotFrame(from, H), pa = planAim(SHOT_MAP, { d: f.d, ang: f.ang, h: from.y }, made, meter, P.shotAimDepth, Math.random);
  showShotCall(ch, meter, shotContest);
  log('SHOT', 'Chance (' + (rr.three ? 'three' : rr.range) + ' from ' + rr.d.toFixed(1) + ' m): ' + explainChance(ch) + ' | roll ' + roll.toFixed(2) + ': ' + (made ? 'MAKE' : 'MISS') + (pa ? ', aim picked from the ' + pa.maps.join(' / ') + ' map' + (pa.maps.length > 1 ? 's' : '') : ''));
  if (!pa) {
    log('WARN', 'No measured aim point for a ' + (made ? 'make' : 'miss') + ' from ' + f.d.toFixed(1) + ' m, ' + f.ang.toFixed(0) + '°, ' + from.y.toFixed(2) + ' m high: using the spread aim instead');
    nextShot = { q: made ? 1 : 0.2, bias: meter.result === 'early' ? -0.3 : meter.result === 'late' ? 0.3 : 0 };
    return basketAim(from);
  }
  const dx = H.x - from.x, dz = H.z - from.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, side = pa.side * f.sideSign;
  return { x: H.x + ux * pa.long - uz * side, y: H.y, z: H.z + uz * pa.long + ux * side, long: pa.long, side, h: H, planned: made, chance: ch.p };
}
function basketAim(from) {
  const ns = nextShot; nextShot = null;
  const H = goalFor(from.x), dx = H.x - from.x, dz = H.z - from.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const spread = (1 - (ns ? ns.q : P.shotQuality)) * 0.32;
  const long = P.shotAimDepth + (ns ? ns.bias : 0) + gauss() * spread, side = gauss() * spread * 0.6;
  return { x: H.x + ux * long - uz * side, y: H.y, z: H.z + uz * long + ux * side, long, side, h: H };
}
// SHOT: classic release-angle model. Given the angle, solve the speed that drops the ball through
// the aim point (a 3.05 m rim height at shotRange). A real hoop just becomes the target later.
// Release angle from distance: interpolate near -> far, then raise it if needed so the ball drops into
// the rim at least shotMinEntry steep (parabola: tan(entry) = tan(release) - 2*rise/D), then cap the apex.
function shotAngleFor(D, dy) {
  const g = P.gravity, f = Math.min(1, Math.max(0, (D - 1.5) / (7 - 1.5)));
  let th = (P.shotAngleNear + (P.shotAngleFar - P.shotAngleNear) * f) * Math.PI / 180;
  th = Math.max(th, Math.atan(Math.tan(P.shotMinEntry * Math.PI / 180) + 2 * dy / Math.max(0.3, D)));
  for (let i = 0; i < 40; i++) {                  // apex cap: lower the angle until the peak fits
    const den = 2 * Math.cos(th) ** 2 * (D * Math.tan(th) - dy); if (den <= 0) break;
    const v2 = g * D * D / den, apexRise = v2 * Math.sin(th) ** 2 / (2 * g);
    if (aimFromY + apexRise <= P.shotMaxApex || th < 0.6) break;
    th -= 0.01;
  }
  return Math.min(th, 80 * Math.PI / 180);
}
let aimFromY = 2.4;
function shotVelocity(from, aim, inh, lift = 0) {   // lift (rad, P5 shotPhys): a steeper release over a hand, still solved to reach the aim
  aimFromY = from.y;
  const g = P.gravity, th = Math.min(80 * Math.PI / 180, shotAngleFor(Math.hypot(aim.x - from.x, aim.z - from.z), aim.y - from.y) + lift);
  let ax = aim.x, az = aim.z, spd = 8, D = 0;
  for (let i = 0; i < 2; i++) {
    D = Math.hypot(ax - from.x, az - from.z);
    const den = 2 * Math.cos(th) ** 2 * (D * Math.tan(th) - (aim.y - from.y));
    spd = den > 0 ? Math.sqrt(g * D * D / den) : 12;
    const t = D / (spd * Math.cos(th));
    ax = aim.x - inh.x * t; az = aim.z - inh.z * t;
  }
  const hx = ax - from.x, hz = az - from.z, hl = Math.hypot(hx, hz) || 1;
  const make = s => ({ x: hx / hl * s * Math.cos(th) + inh.x, y: s * Math.sin(th) + inh.y, z: hz / hl * s * Math.cos(th) + inh.z });
  // The formula ignores air. Fly the ball forward with the same drag and spin the game uses, and
  // nudge the speed (secant method) until it really arrives at aim height at the aim distance.
  const tx = aim.x - from.x, tz = aim.z - from.z, TD = Math.hypot(tx, tz) || 1, ux = tx / TD, uz = tz / TD;
  const bx = -uz * P.shotSpin, bz = ux * P.shotSpin;   // backspin vector, as set on release
  const heightAt = s => {
    const v0 = make(s); let vx = v0.x, vy = v0.y, vz = v0.z, x = 0, y = from.y, z = 0; const dt = 1 / 240, m = P.ballMass;   // plain numbers, no object a step (M34: speed only, the same arithmetic)
    for (let i = 0; i < 1200; i++) {
      const sp = Math.hypot(vx, vy, vz), k = -P.airDrag * sp / m, mg = P.magnus / m;
      const ax2 = k * vx + mg * (0 * vz - bz * vy), ay2 = -g + k * vy + mg * (bz * vx - bx * vz), az2 = k * vz + mg * (bx * vy - 0 * vx);
      vx = vx + ax2 * dt; vy = vy + ay2 * dt; vz = vz + az2 * dt;
      x += vx * dt; y += vy * dt; z += vz * dt;
      if (x * ux + z * uz >= TD) return y;
      if (y < 0) return y - 5;
    }
    return -10;
  };
  let s0 = spd, s1 = spd * 1.08, e0 = heightAt(s0) - aim.y, e1 = heightAt(s1) - aim.y;
  for (let i = 0; i < 8 && Math.abs(e1) > 0.005 && e1 !== e0; i++) {
    const s2 = Math.min(30, Math.max(1, s1 - e1 * (s1 - s0) / (e1 - e0)));
    s0 = s1; e0 = e1; s1 = s2; e1 = heightAt(s1) - aim.y;
  }
  if (Math.abs(e1) < 0.2) spd = s1;
  return { v: make(spd), speed: spd, angle: th };
}
