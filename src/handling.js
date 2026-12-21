// handling.js: Who has the ball and what they are doing with it: hand anchors, ball control state (free / held / dribble / mate), catch buffer, the knockLoose steal hook, and the per-step handler stepBallControl.
'use strict';

/* ============================================================
   BALL HANDLING
   Hand anchors are points in the player's local space
   (side = to the right, up = from the floor, fwd = in front).
   Everything below reads only these anchors, so later a sprite
   or a 3D model can supply its own hand positions per frame.
   ============================================================ */
const ANCHORS = {
  dribble: () => ({ side: P.dribbleSide, up: P.dribbleHeight, fwd: P.dribbleForward }),
  hold:    () => ({ side: 0, up: 1.2, fwd: 0.42 }),
  shoot:   () => ({ side: 0.1, up: 2.25, fwd: 0.22 })   // above the forehead, where a jump shot leaves the hand
};
const FEET = PH + PR + 0.02;
// Your hands: the same anchors scaled to your size (src/player.js). The shot release follows your standing reach.
function plAnchor(name, pos, yaw) {
  const a = ANCHORS[name](), s = plScale(), up = name === 'shoot' ? a.up * plReachScale() : a.up * s;
  const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -fz, rz = fx;
  return { x: pos.x + (rx * a.side + fx * a.fwd) * s, y: pos.y - PLFEET + up, z: pos.z + (rz * a.side + fz * a.fwd) * s };
}
function anchorWorld(name, pos, yaw) {
  const a = ANCHORS[name](), fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -fz, rz = fx; // right = facing × up
  return { x: pos.x + rx * a.side + fx * a.fwd, y: pos.y - FEET + a.up, z: pos.z + rz * a.side + fz * a.fwd };
}

// state: free | held | dribble. Dribble phase: hand (riding the ball) | flight (pushed, bouncing back)
// Each player has their own (src/players.js binds ctl to the player on offence in the current matchup): their hold on
// the ball, their cooldown after letting it go, a pass on its way to them. 'mate': a teammate has it.
const newCtl = () => ({ state: 'free', phase: 'flight', t: 0, bounced: false, cooldown: 0, pushes: 0, lastPush: 0, periods: [], maxMiss: 0, rhythm: 0, dead: false, caught: false, gather: null, pivot: null });
let ctl = newCtl();
// DEAD DRIBBLE (rules on): a dribble picked up is dead. No dribbling again (that would be a double dribble), so the
// handler passes, shoots or pivots: ctl.gather is the steps that stop the feet, ctl.pivot the planted foot (src/pivot.js).
const deadDribbleOn = () => rules.on && P.deadDribble;
const deadBall = () => ctl.dead && ctl.state === 'held' && rules.on;
// CAUGHT BALL (rules on, P.catchPivot): a catch, a rebound or a restart is a live ball in a triple threat. The same footwork
// as a dead ball (the gather steps, the pivot foot, src/pivot.js) but the handler may still start a dribble: a push of the stick
// past P.catchDribbleStick (or R2 with any move) does it, before the pivot foot lifts. A light touch only steps the free foot.
const catchOn = () => rules.on && P.deadDribble && P.catchPivot;
const caughtBall = () => ctl.caught && ctl.state === 'held' && rules.on;
const footBound = () => (ctl.dead || ctl.caught) && ctl.state === 'held' && rules.on && !(rules.inbound && rules.inbound.endLine && P.liveRestarts > 0);   // M81: the end-line throw-in after a make is a dead ball he walks out with and may run along the line   // the pivot rules apply (src/player.js, src/anim.js)
// who last let go of the ball: any make is credited to it (shot, lob, pass, mouse throw...)
const SOURCE_NAMES = { 'chest pass': 'Chest pass', 'bounce pass': 'Bounce pass', lob: 'Lob', shot: 'Shot', 'teammate passed': 'Teammate pass', 'mouse flick': 'Mouse flick', 'mouse grab': 'Mouse throw', 'test shot': 'Test shot' };
let loose = { src: 'Loose ball', from: { x: 0, y: 0, z: 0 }, below: false, prevY: 0 };
function setLoose(src) { const b = ballBody.translation(); loose = { src, from: { x: b.x, y: b.y, z: b.z }, below: false, prevY: b.y, t: simTime }; }
// A pass just out of the passer's hands: for defPassGrace s nobody on defence can take it (it is past them by then, or
// they are in its path and can still get it after). Stops a defender guarding the passer snatching it at the release.
const PASS_SOURCES = ['Chest pass', 'Bounce pass', 'Lob', 'Teammate pass'];
const passLeaving = () => ctl.state === 'free' && PASS_SOURCES.includes(loose.src) && simTime - (loose.t ?? -1e9) < P.defPassGrace;
// INPUT BUFFER: shot/pass inputs pressed while the ball is on its way are remembered for inputBuffer seconds
function bufferedAction(inp) { return inp.stickShot ? 'stickShot' : inp.shoot ? 'shoot' : inp.pass ? 'pass' : inp.bounce ? 'bounce' : inp.lob ? 'lob' : inp.dribble && ctl.incoming ? 'dribble' : null; }
function bufferInput(kind) { ctl.buffer = { kind, t: simTime }; log('INPUT', 'Buffered ' + kind + ' (no ball yet)'); }
function setState(st, why) {
  if (ctl.state === st) return;
  log('HANDLE', ctl.state + ' -> ' + st + (why ? ' (' + why + ')' : ''));
  if (st === 'free') setLoose(SOURCE_NAMES[why] || 'Loose ball');
  // picked up from a dribble: dead. Any other way into held (a catch, a rebound, a restart) is a live ball again.
  ctl.dead = st === 'held' && ctl.state === 'dribble' && deadDribbleOn(); ctl.caught = st === 'held' && ctl.state !== 'dribble' && catchOn(); ctl.pivot = null; ctl.gather = null;
  if (ctl.caught) log('RULES', 'Ball caught (' + why + '): a live ball. push the stick to dribble, a light touch pivots, or pass or shoot');
  if (ctl.dead) log('RULES', 'Dribble picked up (' + why + '): a dead ball, pass, shoot or pivot');
  ctl.state = st; ctl.t = 0; ctl.pending = null; if (ctl.took) ctl.took = false; if (ctl.hit || ctl.saved) { ctl.hit = null; ctl.saved = false; }
  if (typeof ctlShare === 'function') ctlShare(st);   // every other player's view of the ball (src/players.js)
  if (st !== 'free') rulesTouch(st === 'mate' ? 'mate' : 'you');
  ballBody.setGravityScale(st === 'held' || st === 'mate' ? 0 : 1, true);
  if (st !== 'dribble') { if (ctl.move) log('MOVE', MOVES[ctl.move.type].label + ' cut short: ' + st); ctl.move = null; ctl.pushes = 0; ctl.periods = []; ctl.maxMiss = 0; ctl.rhythm = 0; }
}
function springTo(target, stiff) {
  const b = ballBody.translation();
  let cx = (target.x - b.x) * stiff, cy = (target.y - b.y) * stiff, cz = (target.z - b.z) * stiff;
  const cl = Math.hypot(cx, cy, cz), max = 10;                // a far recovery pulls the ball in, never fires it
  if (cl > max) { cx *= max / cl; cy *= max / cl; cz *= max / cl; }
  ballBody.setLinvel({ x: pl.vx + cx, y: (ctl.state === 'held' || ctl.pending ? pl.vy : 0) + cy, z: pl.vz + cz }, true);   // rides up with a jump
  ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);   // held balls don't spin
}

// HOOK for later defender actions (steal, poke, body block): call with an impulse in N·s and a reason.
// dribbleOff (M158): a dribble that came off a body, or was poked: { by } the man whose hand it was (null: no hand). With looseHands whoever's hand gets to it first has it (src/dribble.js).
function knockLoose(impulse, reason, dribbleOff = null) {
  if (ctl.state === 'free') return false;
  const hands = !!dribbleOff && P.looseHands > 0 && ctl.state === 'dribble';
  if (hands) looseStart(dribbleOff.by);
  setState('free', 'knocked loose: ' + reason);
  ballBody.setGravityScale(1, true);
  ballBody.applyImpulse(impulse, true);
  ctl.cooldown = hands ? 0 : P.pickupCooldown * 1.5;
  if (hands) LOOSE.ball = loose;
  log('LOOSE', 'Ball knocked loose (' + reason + '), impulse ' + Math.hypot(impulse.x, impulse.y, impulse.z).toFixed(2) + ' N·s');
  toast('Ball knocked loose');
  return true;
}

// WHERE YOUR HAND IS DRAWN (pp: interpolated body centre, bp: interpolated ball). The hand marker always sits on the ball
// while the ball is in your hands: under it through a shot's wind-up and release, behind it through a pass, on top of it
// while the hand rides the dribble. Just after a shot it stays up at the release point for the follow-through.
function playerHandPos(pp, yaw, bp) {
  const r = P.ballRadius, pd = ctl.pending;
  if (pd) {
    if (pd.finish === 'dunk') return { x: bp.x - Math.sin(yaw) * r * 0.6, y: bp.y + r * 0.7, z: bp.z - Math.cos(yaw) * r * 0.6 };   // dunk: palm on top and behind the ball
    if (pd.kind === 'shot') return { x: bp.x - Math.sin(yaw) * r * 0.45, y: bp.y - r * 0.9, z: bp.z - Math.cos(yaw) * r * 0.45 };   // palm under the ball, a little behind it
    return { x: bp.x - Math.sin(yaw) * (r + 0.03), y: bp.y, z: bp.z - Math.cos(yaw) * (r + 0.03) };                               // behind the ball, pushing it out
  }
  const lr = ctl.lastRelease;
  // after a dunk the hand stays on the rim, until the time is up or your fall stretches the arm past its length
  if (P.dunkPhysics > 0 && lr && lr.finish === 'dunk') { if (pl.dunkGrip) return pl.dunkGrip.G; }   // M55: the hand is on the rim while it grips it, no set hang time
  else if (ctl.state === 'free' && lr && lr.hand && simTime - lr.t < P.dunkHang) { const sh = plShoulder(pp, yaw); if (Math.hypot(lr.hand.x - sh.x, lr.hand.y - sh.y, lr.hand.z - sh.z) <= plArmLen() * 1.1) return lr.hand; }
  if (ctl.state === 'free' && lr && lr.kind === 'shot' && !lr.hand && !lr.finish && ANIM.player.jref && simTime - lr.t < P.followThrough) {   // a jump shot: the hand is the capture's (src/shotpose.js)
    const sa = shotAnim(); if (sa) {
      const J = shotRefJ(shotClockMap(1, sa.rel, shotRem0(lr), shotApex(lr)), shotLefty()), p = shotPalm(J, shotLefty() ? 'L' : 'R'), H = P.plHeight, c = Math.cos(yaw), sn = Math.sin(yaw), fy = pp.y - PLFEET;
      return { x: pp.x + p.x * H * c + p.z * H * sn, y: fy + p.y * H, z: pp.z - p.x * H * sn + p.z * H * c };
    }
  }
  if (ctl.state === 'free' && lr && lr.kind === 'shot' && !lr.hand && simTime - lr.t < P.followThrough) {
    // FOLLOW-THROUGH: the hand chases the ball out along its launch line (followReach in followPush seconds),
    // then the wrist snaps over and down (followSnap) and holds there until followThrough is up. Rides with your body.
    const a = plAnchor('shoot', pp, yaw), t = simTime - lr.t, v = lr.v || { x: Math.sin(yaw), y: 1, z: Math.cos(yaw) }, vl = Math.hypot(v.x, v.y, v.z) || 1;
    const push = 1 - (1 - Math.min(1, t / Math.max(0.01, P.followPush))) ** 2, snap = Math.min(1, Math.max(0, (t - P.followPush) / 0.08));
    const k = P.followReach * plScale() * push, hx = v.x / vl, hz = v.z / vl, hl = Math.hypot(hx, hz) || 1;
    return { x: a.x + hx * k + hx / hl * 0.06 * snap, y: a.y + v.y / vl * k - P.followSnap * snap, z: a.z + hz * k + hz / hl * 0.06 * snap };
  }
  if (ctl.state === 'held') { const a = plAnchor(playerHoldAnchor(), pp, yaw); return ctl.took ? { x: bp.x, y: bp.y + r * 0.5, z: bp.z } : a; }   // M158: just picked up: the palm is on the ball he is bringing in
  const hp = plAnchor(ctl.state === 'dribble' ? playerDribbleAnchor() : 'dribble', pp, yaw);
  // during dribbling the hand rides on top of the ball while touching it, and follows it a little down
  // The hand follows the ball down to the release height and waits there, then comes up with the ball to the catch. The release
  // height is a share of the player's own height (P.dribbleRelease), so a tall player's hand travels as far as the body does.
  if (ctl.state === 'dribble') {
    dribbleHandTarget(hp, pp, yaw, bp, stance.hand, ctl.phase);
    if (ctl.hit && ctl.hit.r && ctl.hit.l) Object.assign(hp, handWorld(stance.hand > 0 ? ctl.hit.r : ctl.hit.l, pp, yaw));   // M153: the hand going for a ball that came off a man
    else if (ctl.phase === 'hand' && P.dribbleTouch > 0 && (ctl.saved || simTime - ctl.pin < 0.02)) { hp.x = bp.x; hp.z = bp.z; }   // the palm is on the ball he is bringing back, or that a body holds off
    if (ctl.phase === 'hand' && ctl.settle && simTime - ctl.settle.at < P.handContact) {   // just caught after a hand change: the palm is on the ball's upper outer side and comes round to the top as the ball is carried out
      const e = (q => q * q * (3 - 2 * q))(Math.min(1, (simTime - ctl.settle.at) / Math.max(1e-3, P.handContact))), o = PALM_OUT * (1 - e) * stance.hand;
      hp.x += -Math.cos(yaw) * o; hp.z += Math.sin(yaw) * o; hp.y = bp.y + PALM_UP + (P.ballRadius + 0.02 - PALM_UP) * e;
    }
  }
  // the hand is a body part: it moves smoothly (no pops where the arm-length limit or the catch switches), a little behind its target in flight
  if (ctl.state === 'dribble' && !(ctl.pending && ctl.pending.kind === 'shot')) {   // (not in a shot's gather: the ball hand goes where the shot's path puts it)
    const m = ctl.move, cross = m && m.phase === 'cross';
    // A hand change has two hands: the one that lets go and the one that takes the ball. The marker is the hand that has the ball; the other one
    // (ctl.recv) starts for its catch point when the move is called (recvHand), so when the ball is pushed it is already there and the marker
    // carries on from it, where the old marker would have had to cross the whole body in the time the ball takes to bounce.
    if (m && MOVES[m.type].swap) recvHand(pp, yaw, m);                    // wait, carry and cross: the receiving hand stays at its catch point until the ball is in it
    else ctl.recv = null;
    if (cross && ctl.recv) { hp.x = ctl.recv.p.x; hp.y = ctl.recv.p.y; hp.z = ctl.recv.p.z; }   // the marker follows the ball to the hand that will have it, at a hand's speed (glideHand), not in one jump
    glideHand('hsm', hp, ctl.phase === 'hand' ? 60 : 30, pp, yaw);
  } else { ctl.hsm = null; ctl.recv = null; }
  return hp;
}
// THE RECEIVING HAND of a hand change. Measured with the ball and hands tracked together (BallPlay-M, 12 hand switches; docs/crossover-hand.md): the
// receiving hand hangs straight down by the hip through the push and the bounce, and only about 70 ms (50 to 83) before the ball arrives does it come out
// to meet it, the palm landing on the ball's upper outer side (palm to ball centre 0.15 to 0.18 m, palm angle -16 to -58 degrees). So the hand hangs
// until the ball is RECV_LEAD from its catch point (the same flight estimate as the guided catch, stepBallControl), then goes to the catch palm point.
// ctl.recv.p is that hand; the skeleton draws it (drawSkeletons).
const PALM_OUT = 0.14, PALM_UP = 0.105, RECV_LEAD = 0.19;   // m out and up from the ball centre to the palm at the catch (0.175 m away on paper; about 0.16 m drawn, the arm bends a little, 37 degrees above the horizontal): BallPlay-M 0.15 to 0.18 m, -16 to -58 degrees
const CATCH_BELOW = 0.04;   // the ball is caught when its centre is this far under the catch height (stepBallControl: b.y >= hand.y - 0.04)
function catchTime(hy) {                                         // seconds until the pushed ball rises to height hy
  const g = P.gravity, e = Math.max(0.2, P.restitution), r = P.ballRadius, b = ballBody.translation(), v = ballBody.linvel(), rise = Math.max(0.05, hy - r);
  if (!(ctl.bounced || (v.y > 0 && b.y - r < 0.25))) { const vimp = Math.sqrt(Math.max(0, v.y * v.y + 2 * g * Math.max(0, b.y - r))), vu = e * vimp; return (vimp + v.y) / g + (vu - Math.sqrt(Math.max(0, vu * vu - 2 * g * rise))) / g; }
  const vu = Math.max(0, v.y), left = Math.max(0, hy - b.y);
  return (vu - Math.sqrt(Math.max(0, vu * vu - 2 * g * left))) / g;
}
function recvHand(pp, yaw, m) {
  const M = MOVES[m.type], hand = -m.from, a = M.catch(m.from), s = plScale(), fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -fz, rz = fx;
  const H = P.plHeight, k = skelBuild(H, P.plWingspan), sy = pp.y - PLFEET + REACH_SHOULDER_Y * H, side = REACH_SHOULDER_W * H * hand + 0.03 * H / 1.77 * hand, back = -0.04 * H / 1.77;
  let tgt = { x: pp.x + rx * side + fx * back, y: sy - (k.upper + k.fore + k.hand * 0.5) * 0.97, z: pp.z + rz * side + fz * back }, rate = 6;   // hanging by the hip, 0.03 m out of its shoulder and 0.04 m behind it (BallPlay-M: the arm hangs straight down, 0 to 0.15 out, scaled by height)
  if (m.phase === 'cross') {
    const hy = pp.y - PLFEET + a.up * s, u = Math.max(0, Math.min(1, 1 - catchTime(hy) / RECV_LEAD));
    if (u > 0) {                                                // the ball is on its way up to the catch: out to meet it, palm on its upper outer side, arriving as it does
      const c = { x: pp.x + (rx * a.side + fx * a.fwd) * s + rx * hand * PALM_OUT, y: hy - CATCH_BELOW + PALM_UP, z: pp.z + (rz * a.side + fz * a.fwd) * s + rz * hand * PALM_OUT }, e = u * u * (3 - 2 * u);
      tgt = { x: tgt.x + (c.x - tgt.x) * e, y: tgt.y + (c.y - tgt.y) * e, z: tgt.z + (c.z - tgt.z) * e }; rate = 40;
    }
  }
  if (!ctl.recv) {                                                      // starts from where that arm is drawn now (src/skeleton.js), else where it hangs standing
    ctl.recv = { hand, p: null };
    const drawn = typeof SKEL_SLEW !== 'undefined' && SKEL_SLEW.you && SKEL_SLEW.you[hand > 0 ? 'R' : 'L'];
    ctl.rsm = { t: simTime, l: handLocal(drawn || tgt, pp, yaw) };
  }
  glideHand('rsm', tgt, rate, pp, yaw); ctl.recv.p = { x: tgt.x, y: tgt.y, z: tgt.z };
}
// The dribble hand's target, in place: on top of the ball while it has it, else waiting at the release height over its catch point, with the arm
// kept bent (the hand tucks in toward the shoulder of its own side, hand: +1 right, -1 left, instead of reaching out straight).
function dribbleHandTarget(hp, pp, yaw, bp, hand, phase) {
  const r = P.ballRadius, top = bp.y + r + 0.02, hi = hp.y + r + 0.02, lo = Math.min(hi, pp.y - PLFEET + P.dribbleRelease * P.plHeight + r + 0.02);
  hp.y = phase === 'hand' ? top : Math.max(lo, Math.min(hi, top));
  if (phase !== 'hand') armCap(hp, pp, yaw, hand);
  return hp;
}
// The arm's length with the elbow kept bent: a hand target further than that from its own shoulder is pulled back toward it.
function armCap(hp, pp, yaw, hand) {
  const H = P.plHeight, sx = -Math.cos(yaw) * REACH_SHOULDER_W * H * hand, sz = Math.sin(yaw) * REACH_SHOULDER_W * H * hand;
  const shx = pp.x + sx, shy = pp.y - PLFEET + REACH_SHOULDER_Y * H, shz = pp.z + sz;
  const cap = P.dribbleArmMax * (reachArm({ h: H, ws: P.plWingspan }) - SKEL_SHRUG * H), dy0 = hp.y - shy, dy = Math.max(-cap * 0.98, dy0), dh = Math.hypot(hp.x - shx, hp.z - shz);
  hp.y = shy + dy;
  if (dh * dh + dy * dy > cap * cap) {
    const room = Math.sqrt(Math.max(0, cap * cap - dy * dy)), k = dh > 1e-6 ? room / dh : 0;
    hp.x = shx + (hp.x - shx) * k; hp.z = shz + (hp.z - shz) * k;
  }
  return hp;
}
// A hand's glide to its target: smooth, and never faster than a hand can go (P.dribbleHandSpeed, for a 1.9 m player), so a hand change sweeps across instead of jumping.
// The glide runs in the body's frame (side, forward, height from the body centre): the arm is on the body, so a hand that is done moving travels with the player
// instead of trailing behind a runner by speed / rate (0.1 m at 3 m/s). `key` names the smoothed point on ctl (hsm: the marker, rsm: the receiving hand); the point
// is rebuilt if it has not been updated for 0.1 s.
const handLocal = (q, pp, yaw) => { const dx = q.x - pp.x, dz = q.z - pp.z; return { s: -dx * Math.cos(yaw) + dz * Math.sin(yaw), f: dx * Math.sin(yaw) + dz * Math.cos(yaw), y: q.y - pp.y }; };
const handWorld = (l, pp, yaw) => ({ x: pp.x - l.s * Math.cos(yaw) + l.f * Math.sin(yaw), y: pp.y + l.y, z: pp.z + l.s * Math.sin(yaw) + l.f * Math.cos(yaw) });
function glideHand(key, hp, rate, pp, yaw) {
  const sm = ctl[key], g = handLocal(hp, pp, yaw);
  if (!sm || simTime - sm.t > 0.1) ctl[key] = { t: simTime, l: g };
  else if (sm.t !== simTime) {
    const dt = simTime - sm.t, k = 1 - Math.exp(-dt * rate), q = sm.l;
    let ds = (g.s - q.s) * k, df = (g.f - q.f) * k, dy = (g.y - q.y) * k;
    const lim = P.dribbleHandSpeed * P.plHeight / 1.9 * dt, l = Math.hypot(ds, df, dy);
    if (P.dribbleHandSpeed > 0 && l > lim) { ds *= lim / l; df *= lim / l; dy *= lim / l; }
    q.s += ds; q.f += df; q.y += dy; sm.t = simTime;
  }
  const w = handWorld(ctl[key].l, pp, yaw); hp.x = w.x; hp.y = w.y; hp.z = w.z;
}
let handleInput = {};
const newStickShot = () => ({ held: false, x: 0, y: 0, t0: null, flick: null });
let stickShot = newStickShot();   // t0: first tilt of a shot that waited out the flick window
/* M130 (P.passFromShot): A SHOT BECOMES A PASS. From the first step of a gather to the moment the ball leaves the hand (or the arm starts a dunk down), on the floor
   or in the air, Square throws it to the team-mate, for a bot and a person alike. Nobody to throw to (1v1, or he is within 1.5 m): the shot goes on.
   FROM WHERE THE HANDS ARE: the ball keeps its height; only when his own body is between it and the team-mate do the hands bring it round him first, at a hand's speed
   (dunkHandSpeed), as far round as hands reach (reachBehind). The body goes on as it was: its run through a gather, its flight in the air, facing the rim.
   AS FAST AS ARMS ALONE THROW: passArms of passSpeed. Coming down with the ball still in the hands is a travel, as for any jump with it. */
const SHOT_PASS_IN = 0.2;                        // m from where both hands hold it: the ball is in them
const shotPassSpeed = () => P.passSpeed * P.passArms;
function shotPassOpen() {
  const pd = ctl.pending; if (!(P.passFromShot > 0) || (ctl.state !== 'held' && ctl.state !== 'dribble')) return false;
  return pl.finGather ? !pd : !!pd && pd.kind === 'shot' && pd.shotType !== 'freeThrow' && !pd.slam && !pd.out;
}
// Where the ball is let go for a pass from a body at p (facing yaw) with the ball at q, toward the floor direction dir: { x, y, z, a, R, turn }: a, R: where round the body and how far out; turn: the angle it goes round to get there.
function shotPassFrom(p, yaw, q, dir) {
  const dx = q.x - p.x, dz = q.z - p.z, R0 = Math.hypot(dx, dz), wrap = v => Math.atan2(Math.sin(v), Math.cos(v)), a0 = R0 > 1e-3 ? wrap(Math.atan2(dx, dz) - yaw) : 0;
  if (q.y - P.ballRadius >= p.y - PLFEET + P.plHeight + 0.05) return { x: q.x, y: q.y, z: q.z, a: a0, R: R0, turn: 0 };   // over his head: nothing in its way
  const R = Math.max(R0, PR + P.ballRadius + 0.03), to = wrap(Math.atan2(dir.x, dir.z) - yaw), most = Math.PI / 2 + Math.asin(Math.min(1, P.reachBehind / R));
  const off = wrap(to - a0), a = Math.abs(off) <= Math.PI / 2 ? a0 : Math.max(-most, Math.min(most, to));   // the ball is already on that side of him: from where it is
  return { x: p.x + Math.sin(yaw + a) * R, y: q.y, z: p.z + Math.cos(yaw + a) * R, a, R, turn: a - a0 };     // a - a0, not the short way: never round his back
}
const shotPassWait = S => Math.max(passWait(), Math.abs(S.turn) * S.R / Math.max(0.5, P.dunkHandSpeed));   // s from the press to the release
function shotPassAsk() {
  if (!shotPassOpen()) return false;
  const p = playerBody.translation(), d = P.mateOn ? Math.hypot(mate.x - p.x, mate.z - p.z) : 0, g = pl.finGather;
  if (d < 1.5) { log('INPUT', 'Square in a shot: nobody to pass to, the shot goes on'); return false; }
  const was = g ? 'the gather for a ' + g.kind : 'a ' + (ctl.pending.finish || 'jump shot') + (pl.grounded ? '' : ' in the air'), b = ballBody.translation(), dir = { x: (mate.x - p.x) / d, z: (mate.z - p.z) / d };
  if (ctl.state !== 'held') setState('held', 'gathered, then a pass');   // a jump shot straight off the dribble
  ctl.pending = { kind: 'chest', target: 'mate', dir, t: 0, fromShot: was, R: null };
  pl.jumpHeld = !pl.grounded;                      // up with the ball in his hands: it has to be gone before he lands (src/player.js)
  ballBody.setGravityScale(0, true);
  log('PASS', 'Turns ' + was + ' into a pass: ' + d.toFixed(1) + ' m to the team-mate, hands ' + b.y.toFixed(2) + ' m up');
  return true;
}
// One step of it: the hands, then the throw. True when the ball is gone (or kept).
function stepShotPass(dt) {
  const pd = ctl.pending, p = playerBody.translation(), d = Math.hypot(mate.x - p.x, mate.z - p.z) || 1, dir = { x: (mate.x - p.x) / d, z: (mate.z - p.z) / d };
  if (pd.R === null) {                             // the first steps of a gather off a run: the ball is still on its way into the hands, and cannot be thrown before it is there
    const b = ballBody.translation(), h = plAnchor('hold', p, pl.yaw);
    if (pl.finGather && Math.hypot(b.x - h.x, b.y - h.y, b.z - h.z) > SHOT_PASS_IN) { springTo(h, 60); pd.t = 0; return false; }
    Object.assign(pd, { a: Math.atan2(b.x - p.x, b.z - p.z) - pl.yaw, R: Math.hypot(b.x - p.x, b.z - p.z), up: b.y - p.y });
  }
  const at = (a, R) => ({ x: p.x + Math.sin(pl.yaw + a) * R, y: p.y + pd.up, z: p.z + Math.cos(pl.yaw + a) * R });
  const S = shotPassFrom(p, pl.yaw, at(pd.a, pd.R), dir), v = P.dunkHandSpeed * dt, go = (x, to, m) => x + Math.max(-m, Math.min(m, to - x));
  const R = go(pd.R, S.R, v), a = go(pd.a, pd.a + S.turn, v / Math.max(0.1, R)), q = at(a, R), glass = hoopBoardHit(ballBody.translation(), q, P.ballRadius);
  if (!glass) { pd.a = a; pd.R = R; }
  const b = glass ? { ...q, ...glass.at } : q;
  ballBody.setTranslation(b, true); ballBody.setLinvel({ x: pl.vx, y: pl.vy, z: pl.vz }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  if (pd.t < P.passWindup || passWait() > P.passWindup || (!glass && (Math.abs(S.turn) > 0.02 && Math.abs(a - S.a) > 0.02 || Math.abs(R - S.R) > 0.01))) return false;
  if (pl.grounded && fiveKeepsPass(pd)) { setState('held', 'kept the pass'); return true; }   // M99; in the air there is nothing to keep it for: he would come down with it
  ctl.pending = null; passTo('chest', 'mate', dir, { from: { x: b.x, y: b.y, z: b.z }, speed: shotPassSpeed() }, pd.t);
  return true;
}
function stepBallControl(dt) {
  simTime += dt; ctl.t += dt; ctl.cooldown = Math.max(0, ctl.cooldown - dt);
  let inp = handleInput; handleInput = {};
  const p = playerBody.translation();
  if (ctl.hit && ctl.state === 'dribble' && !ctl.pending) return stepDribbleHit(dt, inp);   // M153: it came off a man and no hand has it (src/dribble.js)
  if (inp.pass && P.passFromShot > 0) shotPassAsk();   // M130
  if (pl.finGather && stepFinishGather(dt)) return;   // the two steps before a dunk or layup (src/finishing.js)
  if (pl.finGather) inp = {};                         // M147: running in to the first of them, the dribble goes on and nothing new starts
  if (ctl.state === 'free') {
    if (ctl.cooldown <= 0 && !looseOn() && !mouse.drag && !ballInNet() && !(typeof rulesInboundKeepOff === 'function' && rulesInboundKeepOff('you'))) {         // M80: a throw-in is taken from outside the line. auto pickup: walk into a loose ball and you have it (not a ball dead in the net, M53)
      const b = ballBody.translation();
      const d = Math.hypot(b.x - p.x, b.z - p.z) - PR, hgt = b.y - (p.y - PLFEET), rs = plReachScale();
      const inc = ctl.incoming && simTime - ctl.incoming.t < 3;
      const reach = (inc ? Math.max(P.pickupRange, P.mateCatch - PR) : P.pickupRange) * rs, top = (inc ? 2.3 : P.pickupHeight) * rs;   // longer arms catch wider and higher
      const hands = !(d <= reach && hgt < top && hgt > -0.3) && reachCanSecure('you');   // high balls: the hands go up and get it (src/reach.js)
      if (hands || (d <= reach && hgt < top && hgt > -0.3)) {
        const inc0 = ctl.incoming;
        if (hands) { setState('held', reachSecured('you')); ctl.incoming = null; oopCaught(inc0); return; }   // in the air near the rim: an alley-oop finish (src/oop.js)
        reaches.you = null;
        setState('held', (inc ? 'caught pass, intent ' + (Math.hypot(frameInput.x, frameInput.y) > 0.2 ? 'continue' : 'set') + ', moving ' + Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s, ' : 'auto pickup ') + Math.max(0, d).toFixed(2) + ' m away, ball ' + hgt.toFixed(2) + ' m high');
        ctl.incoming = null; oopCaught(inc0); return;
      }
    }
    const want = bufferedAction(inp);
    if (want) { bufferInput(want); if (!ctl.incoming) toast('Get the ball first: walk into it'); }
    return;
  }
  if (ctl.state === 'mate') { if (inp.pass) callForBall(); else if (inp.lob && P.oopOn) callForOop(); else { const want = bufferedAction(inp); if (want) bufferInput(want); } return; }
  if (ctl.pending) {                              // wind-up: bring the ball to the chest, then release
    ctl.pending.t += dt;
    if (ctl.pending.hopIn > 0) {                  // R1: a shot on the tilt: the legs load, the shot's clock waits for the take-off (src/shooting.js requestShot)
      const pdh = ctl.pending; pdh.t -= dt; pdh.hopIn -= dt;
      if (pdh.hopIn <= 1e-9) { pdh.hopIn = 0; if (pl.grounded) { shotHop(pdh.hop); capShotDrift('shot'); pl.capJump = true; } }
    }
    if (ctl.pending.fromShot) { stepShotPass(dt); return; }   // M130
    if (ctl.pending.finish) return stepFinish();     // a dunk or layup in the air (src/finishing.js)
    const pd0 = ctl.pending;
    if (pd0.held) {                               // right-stick shot: aim follows the stick until it's let go
      const m = shotMeterValue(pd0);
      pd0.meter = m;
      if ((!stickShot.held && pd0.t > 0.08) || m >= 1) {
        pd0.held = false; pd0.t = 1e9;
        const mg = !stickShot.held ? netGuestHold() : null;   // online friend shooting: their own hold time, free of lag (net.js)
        gradeMeter(mg != null ? mg : m, !stickShot.held ? (mg != null ? 'released (friend\'s own hold time)' : 'released') : 'held too long');
      }
    }
    if (pd0.kind === 'shot' && pd0.hopIn > 0) springTo(shotStart(pd0, p, pl.yaw), 40);   // R1: the legs load: the ball stays where the shot takes it from; the shot's move (its clock and marks) starts with the hop
    else if (pd0.kind === 'shot') {                    // the hands bring the ball up to the shooting pocket along the shot's move (src/shooting.js)
      const mv = pd0.move || (pd0.move = shotMove(pd0)), a = shotStart(pd0, p, pl.yaw), b = plAnchor('shoot', p, pl.yaw);
      springTo(shotPath(mv, pd0.t, a, b), 40);
    } else { const q = pd0.wait ? passTurn(pd0, p) : plAnchor('hold', p, pl.yaw); springTo(q, 40); }
    // P3 (turnRateOn): a shot or pass goes no sooner than he faces it (turnWait, src/movereal.js)
    if (!pd0.held && ctl.pending.t >= (ctl.pending.kind === 'shot' ? (pd0.turnWait && simTime - pd0.start < pd0.turnWait ? 1e10 : shotReleaseTime(ctl.pending)) : Math.max(pd0.wait || P.passWindup, pd0.turnWait || 0))) { const pd = ctl.pending; ctl.pending = null;
      if (pd.kind !== 'shot' && (fiveKeepsPass(pd) || (pd.wait && CTX.att.bot && CTX.att.bot.keeps2(pd)))) { setState('held', 'kept the pass'); return; }   // M99 (5v5 bots); M145 (2v2, off a catch)
      passTo(pd.kind, pd.target, pd.dir, null, pd.kind === 'shot' ? undefined : pd.t); }
    return;
  }
  if (ctl.buffer) {                               // an action pressed just before the catch happens on the catch
    const bf = ctl.buffer, age = simTime - bf.t; ctl.buffer = null;
    if (age <= P.inputBuffer) {
      const ms = (age * 1000).toFixed(0) + ' ms before the catch';
      if (bf.kind === 'stickShot') {
        if (stickShot.held) { log('INPUT', 'Buffered shot (right stick held from ' + ms + '): shot starts on the catch'); return requestShot(null, true); }
        log('INPUT', 'Buffered shot dropped: right stick let go before the catch');
      } else if (bf.kind === 'dribble') { log('INPUT', 'Buffered dribble from ' + ms + ': starts on the catch'); handleInput.dribble = true; }
      else { log('INPUT', 'Buffered ' + bf.kind + ' from ' + ms + ': done on the catch'); return bf.kind === 'shoot' ? requestShot() : requestPass(bf.kind === 'pass' ? 'chest' : bf.kind); }
    } else log('INPUT', 'Buffered ' + bf.kind + ' expired (' + (age * 1000).toFixed(0) + ' ms before the catch, window ' + (P.inputBuffer * 1000).toFixed(0) + ' ms)');
  }
  if (inp.stickShot) {
    // near the rim the shot stick is a finish: R2 held dunks, driving without R2 lays it up (src/finishing.js)
    const fin = finishFor();
    if (fin) { stickShot.t0 = null; return requestFinish(fin); }
    requestShot(null, true);
    // a right-stick hold that outlasted the flick window: the meter counts from the first tilt, so the grade depends on hold time only
    if (stickShot.t0 != null && ctl.pending) { ctl.pending.start = stickShot.t0; if (simTime - stickShot.t0 > 1.5 / P.hz) log('SHOT', 'Right stick held past the flick window: shot starts ' + ((simTime - stickShot.t0) * 1000).toFixed(0) + ' ms after the tilt, meter counted from the tilt'); }
    stickShot.t0 = null;
    return;
  }
  if (inp.move) { const f = flickMove(inp.move.x, inp.move.y); requestMove(f.type, 'right stick flick ' + (inp.move.ms * 1000).toFixed(0) + ' ms, ' + f.a.toFixed(0) + '° toward the ' + (f.a >= 0 ? 'empty' : 'ball') + ' hand side'); }
  if (inp.shoot) return requestShot();
  if (inp.pass) return requestPass('chest');
  if (inp.bounce) return requestPass('bounce');
  if (inp.lob) return requestPass('lob');
  const moving = Math.hypot(frameInput.x, frameInput.y) > 0.2;
  // jumping ends the dribble: the ball is gathered to the chest (no bouncing it in mid-air)
  if (ctl.state === 'dribble' && !pl.grounded && pl.vy > 0) { setState('held', 'jumped: gathered to chest'); }
  if (ctl.state === 'held') {
    const hold = plAnchor(playerHoldAnchor(), p, pl.yaw); springTo(hold, 30);
    if (ctl.took) { const q = ballBody.translation(); if (Math.hypot(q.x - hold.x, q.y - hold.y, q.z - hold.z) < 0.1) ctl.took = false; }
    // a dead ball stays dead (the stick only pivots). A caught ball is live: a push of the stick past catchDribbleStick (or
    // any move with R2 held) starts the dribble at once, first dribble before the pivot foot lifts; a lighter touch
    // pivots. Circle still works but is never needed.
    const push = Math.hypot(frameInput.x, frameInput.y), want = ctl.caught && P.autoDribble && (push >= P.catchDribbleStick || (moving && frameInput.sprint));
    const inbHold = rules.on && rules.inbound && rules.inbound.stage === 'hold' && (twoOn() || rulesEndLineIn());   // M81: 1v1 too until he is behind the end line   // M71: no dribble on a throw-in (1v1 has nobody to pass to: it steps in)
    if (!inbHold && (ctl.caught ? (want || inp.dribble) && pl.grounded : P.autoDribble && moving && pl.grounded && ctl.t > 0.15 && !ctl.dead)) {
      const took = ctl.took;                         // M158: picked up and dribbled on in one go: the palm stays on the ball till it is at the hand's place
      setState('dribble', ctl.caught ? (inp.dribble && !want ? 'dribble button, pivot foot still down' : 'stick pushed, pivot foot still down') : 'started moving');
      // carry the ball to the dribble hand, then push
      ctl.phase = 'hand'; ctl.t = 0; if (took) ctl.saved = true;
    }
    return;
  }
  // dribbling
  const b = ballBody.translation(), v = ballBody.linvel(), r = P.ballRadius;
  const hand = plAnchor(playerDribbleAnchor(), p, pl.yaw);
  const miss = Math.hypot(b.x - hand.x, b.z - hand.z);
  if (ctl.phase === 'hand') {
    ballBody.setGravityScale(0, true);
    springTo(hand, 25);
    const far = Math.hypot(b.x - hand.x, b.y - hand.y, b.z - hand.z); if (ctl.saved && far < 0.1) ctl.saved = false;
    if (ctl.move && ctl.move.phase === 'wait') moveCaught();
    if (ctl.t >= moveHold() && (far < 0.25 || ctl.t > 0.6)) { ballBody.setGravityScale(1, true); dribblePush(); }
    return;
  }
  // flight: wait for the bounce, then catch it on the way up
  if (!ctl.bounced && v.y > 0 && b.y - r < 0.25) { ctl.bounced = true; if (forcedPickup(b)) return; }
  // guided assist: estimate time until the hand meets the ball, steer toward where the hand will be then
  if (P.airSteer > 0) {
    const g = P.gravity, e = Math.max(0.2, P.restitution), rise = Math.max(0.05, hand.y - r);
    let tR;
    if (!ctl.bounced) {
      const vimp = Math.sqrt(Math.max(0, v.y * v.y + 2 * g * Math.max(0, b.y - r))), vu = e * vimp;
      tR = (vimp + v.y) / g + (vu - Math.sqrt(Math.max(0, vu * vu - 2 * g * rise))) / g;
    } else {
      const vu = Math.max(0, v.y), left = Math.max(0, hand.y - b.y);
      tR = (vu - Math.sqrt(Math.max(0, vu * vu - 2 * g * left))) / g;
    }
    tR = Math.max(0.08, tR);
    const dvx = (hand.x + pl.vx * tR - b.x) / tR, dvz = (hand.z + pl.vz * tR - b.z) / tR;
    const k = 1 - Math.exp(-P.airSteer * dt);
    const nvx = v.x + (dvx - v.x) * k, nvz = v.z + (dvz - v.z) * k;
    ballBody.setLinvel({ x: nvx, y: v.y, z: nvz }, true);
    if (!ctl.bounced) ballBody.setAngvel({ x: nvz / r, y: 0, z: -nvx / r }, true); // keep the bounce clean
  }
  if (ctl.bounced) {
    const reached = (v.y > 0 && b.y >= hand.y - 0.04) || (v.y <= 0 && b.y > 0.35);
    if (reached) {
      ctl.maxMiss = Math.max(ctl.maxMiss, miss);
      if (miss > P.dribbleReach) nearMiss('ball came up ' + miss.toFixed(2) + ' m from the hand');
      ctl.phase = 'hand'; ctl.t = 0; moveCaught();
    } else if (v.y <= 0 && b.y - r < 0.05 && Math.abs(v.y) < 0.5) { nearMiss('ball died on the floor, hand scooped it'); ctl.phase = 'hand'; ctl.t = 0; moveCaught(); }
  }
  if (ctl.phase === 'flight' && ctl.t > 2.5) { nearMiss('no catch for 2.5 s, hand recovered it'); ctl.phase = 'hand'; ctl.t = 0; moveCaught(); }
}

// FORCED PICK-UP (only with P.dribbleTouch 0; M153 took it out: nearness ends nothing): a bounce that lands right at the defender's feet has no room to come back up to the hand, so the
// handler has to pick it up (and the dribble is dead). Physical, not a roll: the bounce spot against the defender's
// body, and the body shield (protect, L2, or the off arm) keeps the ball on the far side where it can't happen.
function forcedPickup(b) {
  if (P.dribbleTouch > 0 || !deadDribbleOn() || P.pickupCrowd < 0 || !def.on || !def.grounded) return false;
  const t = defBody.translation(), d = Math.hypot(b.x - t.x, b.z - t.z), lim = PR + P.ballRadius + P.pickupCrowd;
  if (d > lim || pokeGuard(t.x, t.z, b).shielded) return false;
  setState('held', 'forced pick-up: the bounce landed ' + d.toFixed(2) + ' m from the defender (crowd ' + lim.toFixed(2) + ' m)');
  rules.box[rules.poss].forced++;
  return true;
}
