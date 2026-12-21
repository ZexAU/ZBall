// finishing.js: Finishes at the rim: dunks and layups. Which one you get comes from your input, never from the game:
// R2 held + the shot stick near the rim is a dunk, the shot stick while driving without R2 is a layup. The take-off,
// the hand carrying the ball to the rim, the make chance (finishChance in shotmodel.js), the contest and the release.
'use strict';

/* ============================================================
   INTENT FIRST. R2 asks for a dunk, and you get one whenever your own body could dunk (the take-off window below; a
   defender never counts, CJ 15 Dec, T28). A body that cannot get over the rim from anywhere gets what the shot stick
   gives without R2 (a layup driving in, else a jump shot). A dunk short of its window still goes in less often and
   misses look like it; dunkLayupBand (0 = off) turns a dunk short by less than that into a layup.
   Outcome first, physics after, as for shots: the make is rolled at release and the release is built to deliver it.
   ============================================================ */
const finishJumpH = () => P.jumpSpeed * P.jumpSpeed / (2 * P.gravity) * fatMul(CTX.att, 'jump');   // your regular jump height (m)
const finishReach = () => 0.5 * P.plHeight + 0.79 * P.plWingspan;       // standing reach, the same fit as everywhere
// HONEST REACH AT THE RIM. Your hand has to be over the middle of the rim, not straight above your head. From the top
// of the jump (feet at feetTop, body dTop from the rim centre, horizontally) the nearer shoulder is the arm envelope's
// (src/reach.js): REACH_SHOULDER_Y x height up, REACH_SHOULDER_W x height to the side. The palm gets as high over the
// rim as the arm allows at that distance. Out of horizontal reach, it comes up short by the gap and more.
function finishHandOverRim(feetTop, dTop) {
  const b = { h: P.plHeight, ws: P.plWingspan }, arm = reachArm(b), shY = feetTop + REACH_SHOULDER_Y * b.h;
  const dh = Math.hypot(dTop, REACH_SHOULDER_W * b.h);
  return dh <= arm ? shY + Math.sqrt(arm * arm - dh * dh) : shY - (dh - arm);
}
// WHERE THE BODY STOPS on a dunk: dunkStandoff from the rim centre, chest to the front of the rim. A very tall jumper
// whose head comes up level with the rim stops further out, so the top of the body passes in front of the rim instead
// of into it (the capsule's cross-section at rim height, plus the rim's radius and tube and 8 cm: the body controller keeps a skin).
function finishStandoff(feetTop, H) {
  const ct = feetTop + P.plHeight - PR, dy = H.y - ct;          // rim height above the centre of the head's round top
  const cross = dy <= 0 ? PR : dy >= PR ? 0 : Math.sqrt(PR * PR - dy * dy);
  return cross > 0 ? Math.max(P.dunkStandoff, H.R + H.tube + cross + 0.08) : P.dunkStandoff;
}
const easeIO = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// Which finish the shot stick asks for right now: 'dunk', 'layup' or null (a jump shot as before).
function finishFor() {
  if (P.airDunk > 0 && P.finishOn && !pl.grounded && frameInput.sprint) return airDunkPlan() ? 'dunk' : null;   // M45: in the air, R2: a dunk if this flight can get the ball over the rim (airDunkPlan)
  if (!P.finishOn || !pl.grounded || ctl.pending || (ctl.state !== 'held' && ctl.state !== 'dribble')) return null;
  const a = approach(), p = playerBody.translation(), H = goalFor(p.x);
  if (H.s * p.x > H.s * H.x + 0.3) return null;                    // behind the rim: no finish from under the board
  // the range is where you TAKE OFF: the gather before it covers some ground first, so you can start that much further out
  // R2: a dunk when your own body could dunk from here (T28, CJ 15 Dec): the take-off window (dunkWindow) exists and its
  // far edge is no more than a run-in (at most finRunIn s at the run's speed) and the gather away. No defender counts.
  // Otherwise (the body cannot get over the rim at all, or not from this far out) the stick gives what it gives without
  // R2: a layup driving in, else a jump shot.
  const left = a.rimDist - finishGatherTravel(a);
  if (frameInput.sprint) {
    const w = dunkWindowFor(a);
    if (w.ok && left - w.far <= Math.max(0, a.closing) * P.finRunIn + finStretch(a)) return 'dunk';
  }
  return left <= P.layupRange && a.closing >= P.layupMinClosing ? 'layup' : null;
}

/* THE GATHER (before the take-off). A real finish is not run, run, jump: the last two steps set it up. The ball is secured in
   both hands (a dribble is picked up), the penultimate step is the longer one and the centre of mass sinks, the plant step
   brakes the run (the speed goes into the jump instead), then the take-off. Numbers: data/reference/dunk-approach.json
   (approach 3.8 m/s, pelvis lowers about 9 cm in the plant, a running jump's last two steps about 0.4 s; the shares for a
   standing start and the penultimate stride are authored). The take-off itself is unchanged: when the gather ends the
   plan (finishPlan) is made from where the body is then, so the apex, the standoff and the make roll are as before.
   The body keeps its run during the gather (it brakes by finGatherBrake of its speed), and the finish range counts where you
   take off, not where you press, so a finish is still taken from the same spot. */
/* TWO STRIDES (M147, finStride; CJ 20 Dec: "take two lengthy strides (based on player physicals) to get to the basket instead"). The gather is two steps as a run has
   them, so its time and length come from his speed and his legs. One step's time: finStrideT at finStrideV for a man of finStrideH (28 field athletes, 5 to 10 m into a
   sprint: 1.66 m, 0.126 s on the floor and 0.125 s in the air, 6.7 m/s, 1.80 m; data/reference/dunk-approach.json), carried to another speed and leg by the running
   cadence law the drawn gait uses (animPGParams: dynamic similarity; it gives 1.15 m at the same study's 0 to 5 m speed, measured 1.20). Under the speed where a walk turns into a run
   it shrinks to the standing gather, which is as it was. The plant is the second step's work: the run is kept through the first and braked over the second, so the second is the shorter one
   (1.18 to 1; measured at a slow layup 1.30 to 1.12 m, 1.16 to 1). He leaves the floor where the second one lands and has rolled over. */
const finStrideRef = { T: 0.251, V: 6.7, H: 1.80, leg: 0.53 };   // leg: hip to floor, share of height (as movement-speeds and the gait scale bodies)
const finStrideOn = () => P.finStride > 0 && P.finGather > 0;
function finStrideTime(speed, h = P.plHeight) {      // s one running step takes at this speed
  const f = (v, H) => { const L = finStrideRef.leg * H, s = v / Math.sqrt(9.81 * L); return (0.744 + 0.068 * s + 0.0407 * s * s) * Math.sqrt(9.81 / L); };
  return finStrideRef.T * P.finStrideLen * f(finStrideRef.V, finStrideRef.H) / f(speed, h);
}
const finFeet = p => finStrideOn() && pl.grounded ? Math.max(0, p.y - PLFEET) : p.y - PLFEET;   // a man on the floor has his feet on it: the controller now and then sinks one 5 to 20 cm for a moment beside another body, and he read as that much too short to dunk
const finGatherHold = () => finStrideOn() ? 0.5 : 0;  // share of the gather before the braking starts
const finGatherKeep = () => 1 - 0.5 * P.finGatherBrake * (1 - finGatherHold());   // the gather's mean speed, as a share of the run's
function finGatherPace(g, t = g.t) { const u = Math.max(0, Math.min(1, (t / g.dur - g.hold) / (1 - g.hold))); return 1 - P.finGatherBrake * u * u * (3 - 2 * u); }   // share of the run's speed at t
function finGatherPath(g, t) { const u = Math.max(0, Math.min(1, (t / g.dur - g.hold) / (1 - g.hold))); return Math.min(t, g.dur) - P.finGatherBrake * g.dur * (1 - g.hold) * (u * u * u - 0.5 * u * u * u * u); }   // its integral: seconds of the run's speed covered by t
const finStretch = a => finStrideOn() ? P.finStrideFit * finishGatherTravel(a) : 0;   // m more the two strides can reach out for, when running in is not enough
function finishGatherDur(speed) {                    // seconds: a standing start is two small steps, a run is the full two strides
  if (finStrideOn()) { const vR = 0.67 * Math.sqrt(9.81 * finStrideRef.leg * P.plHeight), two = 2 * finStrideTime(Math.max(speed, vR)); return speed >= vR ? two : P.finGatherStand + (two - P.finGatherStand) * speed / vR; }
  return P.finGatherStand + (P.finGatherRun - P.finGatherStand) * Math.min(1, speed / Math.max(0.1, P.sprintSpeed));
}
function finishGatherTravel(a) {                    // metres toward the rim the gather covers from this approach
  if (!(P.finGather > 0) || a.closing <= 0.05) return 0;
  return a.closing * finGatherKeep() * finishGatherDur(a.speed);
}
function stepFinishGather(dt) {                     // true while the gather owns the turn
  const g = pl.finGather; if (!g) return false;
  if (ctl.state !== 'held' && ctl.state !== 'dribble' || !pl.grounded) { pl.finGather = null; pl.facingLock = false; log('FINISH', 'Gather broken (' + (pl.grounded ? 'the ball is gone: ' + ctl.state : 'left the floor') + '): no finish'); return false; }
  if (typeof rules !== 'undefined' && rules.on && rules.phase !== 'live') { pl.finGather = null; pl.facingLock = false; log('FINISH', 'Gather stopped: the ball is dead (' + rules.phase + ')'); return false; }
  g.t += dt;
  const u = Math.max(0, Math.min(1, g.t / g.dur)), brake = finGatherPace(g);
  pl.vx = g.vx0 * brake; pl.vz = g.vz0 * brake;                       // the plant step takes the speed off (none yet while still running in)
  pl.yaw += Math.atan2(Math.sin(g.yaw - pl.yaw), Math.cos(g.yaw - pl.yaw)) * Math.min(1, 12 * dt);   // the hips turn square to the rim over the steps
  if (ctl.pending && ctl.pending.fromShot) {         // M130: he passes instead: the steps run on, the hands throw, and there is no take-off
    ctl.pending.t += dt; if (stepShotPass(dt)) { pl.finGather = null; pl.facingLock = false; } return true;
  }
  if (g.hold > 0 && g.t < 0 && ctl.state === 'dribble') return false;   // M147: still running in: the dribble goes on, and the ball is picked up at the first of the two steps
  if (ctl.state !== 'held') setState('held', 'gathered for a ' + g.kind);
  springTo(plAnchor('hold', playerBody.translation(), pl.yaw), 60);    // both hands bring the ball in (stiffer than a carry: it must be in the hands before the jump)
  if (g.kind === 'dunk' && dunkTouch(ballBody.translation())) return true;   // M128
  if (u >= 1) { pl.finGather = null; pl.finClosing0 = g.closing0; beginFinish(g.kind); pl.finClosing0 = null; }
  return true;
}

/* THE DUNK'S TAKE-OFF WINDOW (T13, docs/dunk-design.md 2). A dunk jumps only as high as it needs from where it leaves
   the floor, and how far out it can leave comes from the body: reach (height, wingspan, the arm envelope of src/reach.js),
   vertical, and the speed it carries into the air. Nothing here is a target: the distances fall out of the arc.
     R     the rise the feet need for the palm to be dunkClear over the rim with the body at the standoff
     near  the least jump (R): the top of the jump is the dunk; from closer in the body carries in slower
     far   the full jump (vMax): the top comes before the rim and the ball goes down onto it on the way down
   The body falls faster than it rises (fallMultiplier), as player.js flies it, so the way down is timed with that.
   ok false: the hand cannot get over the rim from anywhere (R > vMax); the dunk is then planned as before (full jump). */
function dunkVertMax(run) { return finishJumpH() * P.dunkJumpScale + P.dunkRunLift * run; }
function dunkCarrySpeed(speed) { return Math.min(P.finishDriftMax, Math.max(speed, P.finishStandCarry)); }
function dunkWindow(feet0, speed, run, H, c = dunkCarrySpeed(speed)) {
  const b = { h: P.plHeight, ws: P.plWingspan }, arm = reachArm(b), need = H.y + P.dunkClear, g = P.gravity, gf = g * P.fallMultiplier;
  let stand = P.dunkStandoff, F = 0;
  for (let i = 0; i < 3; i++) {                     // the standoff grows if the head comes up level with the rim (finishStandoff), which moves the hand
    const dh = Math.hypot(stand, REACH_SHOULDER_W * b.h);
    F = need - REACH_SHOULDER_Y * b.h - (dh <= arm ? Math.sqrt(arm * arm - dh * dh) : -(dh - arm));   // feet height that puts the palm there
    stand = finishStandoff(F, H);
  }
  const R = Math.max(0.05, F - feet0), vMax = dunkVertMax(run);
  const tR = Math.sqrt(2 * R / g);
  const tDown = v => Math.sqrt(2 * g * v) / g + Math.sqrt(2 * Math.max(0, v - R) / gf);   // take-off to the palm back down at the dunk height
  const ok = R <= vMax;
  return { ok, R, vMax, c, stand, feetAt: F, tR, tDown, near: stand + c * tR, far: stand + c * (ok ? tDown(vMax) : tR) };
}
// The window for a take-off at the end of the gather that starts now (a: approach()): the speed the plant leaves you is the
// run's minus finGatherBrake of it; the lift comes from the run into the plant (finishPlan).
function dunkWindowFor(a) {
  const p = playerBody.translation(), run = Math.min(1, Math.max(0, a.closing / Math.max(0.1, P.sprintSpeed)));
  if (P.boardSolid > 0) return dunkWindowReal(a, p, run);
  return dunkWindow(p.y - PLFEET, a.speed * (P.finGather > 0 ? 1 - P.finGatherBrake : 1), run, goalFor(p.x));
}
/* WHAT ONE PLANT FOOT CAN DO AT THE TAKE-OFF (M131, boardSolid; CJ 19 Dec: a dunk starts from where he really is and the way he is really
   going). The jump leaves the floor with the run's own velocity, changed by no more than the plant foot can at that speed (src/movereal.js
   realPlantFor): turned at most as far as a plant takes a body that fast, at the share of its speed that turn keeps (the gather's braking,
   finGatherBrake, is the same foot's work and counts toward it), and slower by at most what the body brakes while the foot is down.
   Under realPlantSpeed no plant is needed: any way, up to finishStandCarry, as a standing jump always could.
   sp: speed as the foot comes down to jump. ang: degrees between the run and the line to the rim. Returns the turn, and the least and most speed out. Pure. */
function finishPlant(sp, ang) {
  if (sp <= P.realPlantSpeed) return { turn: ang, ok: true, min: 0, max: Math.min(P.finishDriftMax, Math.max(sp, P.finishStandCarry)) };
  const q = realQ(realRateYou()); let turn = 180;
  while (turn > 45 && realPlantFor(turn, q).entry < sp) turn--;
  const ok = ang <= turn; turn = Math.min(ang, turn);
  const keep = turn <= 45 ? 1 - (1 - P.realKeep45) * turn / 45 : realPlantFor(turn, q).keep, max = Math.min(P.finishDriftMax, sp * Math.min(1, keep / (P.finGather > 0 ? Math.max(0.05, 1 - P.finGatherBrake) : 1)));
  return { turn, ok, min: Math.max(0, max - P.realDecel * (1 + q) * P.realCut45 * (1 - 0.5 * q)), max };
}
// How long the gather takes and where it leaves him: it ends no nearer than dMin (metres from the rim), never shorter than 0.14 s.
function finishGatherEnd(a, dMin) {
  const vbar = a.closing * finGatherKeep(); let dur = finishGatherDur(a.speed);
  if (vbar > 0.05 && a.rimDist - vbar * dur < dMin) dur = Math.max(0.14, (a.rimDist - dMin) / vbar);
  return dur;
}
// The window from a run that is not all toward the rim: the gather goes on the way he runs, so it is read from where that leaves him, at the speed
// the plant keeps when it turns him to the rim. ok false (why): he cannot turn there, or the gather leaves him too far out, or too near to have his hand up before his body is under the rim.
function dunkWindowReal(a, p, run) {
  const H = goalFor(p.x), k = P.finGather > 0 ? 1 - P.finGatherBrake : 1, feet = finFeet(p), sp = a.speed * k, ux0 = a.speed > 1e-6 ? pl.vx / a.speed : 0, uz0 = a.speed > 1e-6 ? pl.vz / a.speed : 0;
  const ang = (x, z) => a.speed > 0.05 ? realAng(ux0, uz0, H.x - x, H.z - z) : 0;
  let w = null, pt = finishPlant(sp, ang(p.x, p.z)), d = a.rimDist;
  for (let i = 0; i < 2; i++) {
    w = dunkWindow(feet, sp, run, H, pt.max);
    const m = P.finGather > 0 ? a.speed * finGatherKeep() * finishGatherEnd(a, Math.max(P.dunkStandoff + 0.25, w.near)) : 0, x = p.x + ux0 * m, z = p.z + uz0 * m;
    d = Math.hypot(H.x - x, H.z - z); pt = finishPlant(sp, ang(x, z));
  }
  w = dunkWindow(feet, sp, run, H, pt.max); w.plant = pt; w.from = d;
  w.least = w.stand + pt.min * w.tR;                  // the nearest he can leave the floor and still have his hand up in time, braking all the plant can
  const no = !w.ok ? 'the hand cannot get over the rim' : !pt.ok ? 'one plant foot cannot turn him to the rim' : d - w.far > Math.max(0, a.closing) * P.finRunIn + finStretch(a) ? 'too far out when the gather ends' : d < Math.min(w.least, w.near) - 0.05 && pt.min > 0 ? 'too near and too fast to get the hand up in time' : null;
  if (no) { w.ok = false; w.why = no; }
  return w;
}
// The jump for a dunk from distance d (rim centre to take-off): how high (vert), how fast in (carry) and when the palm is
// at the dunk point (tD). Inside the near edge: the least jump, carried in slower. Between the edges: the jump whose way
// down meets the dunk point at full carry (solved by halving; tDown grows with the jump). Past the far edge: the full jump,
// short of the rim (planned like any short dunk).
function dunkJump(w, d) {
  const need = d - w.stand;
  if (need <= w.c * w.tR) return { vert: w.R, carry: Math.max(0, need) / w.tR, tD: w.tR, edge: 'near' };
  if (need >= w.c * w.tDown(w.vMax)) return { vert: w.vMax, carry: w.c, tD: w.tDown(w.vMax), edge: 'past' };
  const T = need / w.c; let lo = w.R, hi = w.vMax;
  for (let i = 0; i < 40; i++) { const m = 0.5 * (lo + hi); if (w.tDown(m) < T) lo = m; else hi = m; }
  return { vert: 0.5 * (lo + hi), carry: w.c, tD: T, edge: 'between' };
}

/* A BOT GOES UP AS HIGH AS IT CAN (M66, dunkJumpMax; CJ 18 Dec: "allow bots to jump as high as they can for dunks ... up to highest with a
   bit of leeway as long as the shot allows it"). dunkJump above is the jump the dunk NEEDS; a bot asks for more: from the needed jump
   (dunkJumpShare 0) up to its full one (1, vMax: its own vertical and run). For a jump that high, the palm comes to the rim at the top, or
   at the first moment after it that still works: the run gets the body there (never faster than its own carry), the head keeps clear of the
   ring, and the arm's own swing from there (the same code the dunk is flown with: finishBallPath, dunkSwing) takes the ball down through the ring.
   If no moment works the jump is tried a little lower, down to dunkJumpLeeway under what it asked for; past that it is the needed jump. */
const dunkByBot = () => !!(CTX.att && CTX.att.ctrl === 'bot');
function dunkJumpHigh(w, d, feet, at, H, j0, vMin = 0) {
  const ask = w.R + (w.vMax - w.R) * Math.min(1, Math.max(0, P.dunkJumpShare)), least = Math.max(j0.vert, ask - w.vMax * Math.min(1, Math.max(0, P.dunkJumpLeeway)));
  if (!(ask > j0.vert + 1e-6)) return { ...j0, high: { ask, got: 'the needed jump is the full one' } };
  const g = P.gravity, gf = g * P.fallMultiplier, dt = 1 / P.hz, N = 5;
  for (let i = 0; i < (vMin > 0 ? 2 * N : N); i++) {    // M131: with a speed the plant cannot take off him (vMin) the quicker, lower jumps down to the needed one are tried too
    const vert = i < N ? ask - (ask - least) * i / (N - 1) : least - (least - w.R) * (i - N + 1) / N, vy = Math.sqrt(2 * g * vert), tUp = vy / g;
    for (let t = tUp; t <= w.tDown(vert) + 1e-9; t += 2 * dt) {
      const top = feet + vert - 0.5 * gf * (t - tUp) ** 2, stand0 = finishStandoff(top, H);
      for (let out = 0; out < 0.35; out += 0.05) {       // a head up level with the ring: further out by what the body moves on while the arm swings
        const stand = stand0 + out, carry = Math.max(0, d - stand) / t;
        if (carry > w.c + 1e-9) break;                   // the run does not get the body there by then: a later moment
        if (carry < vMin - 1e-6) break;                  // M131: he is going faster than that: his body would be past the spot
        const j = { vert, carry, tD: t, stand, edge: 'high', high: { ask, got: 'high' } }, f = dunkFlies(j, d, feet, at, H);
        if (f.ok) return j;
        if (!f.head) break;
      }
    }
  }
  return { ...j0, high: { ask, got: j0.vert >= ask - w.vMax * P.dunkJumpLeeway ? 'the needed jump, within the leeway' : 'the needed jump' } };
}
// Would the dunk j (vert, carry, tD) from distance d go down through the ring? The flight as it will be flown, step by step, nobody in the
// way: the body on its arc, the ball on the hand up to the top (finishBallPath), then the arm's swing (dunkSwing). Pure.
//   ok: the palm is dunkClear over the rim at the top, the ball crosses the ring's plane going down with all of it inside the ring, and the head is never in the ring before that
function dunkFlies(j, d, feet, at, H) {
  const g = P.gravity, gf = g * P.fallMultiplier, dt = 1 / P.hz, r = P.ballRadius, vy = Math.sqrt(2 * g * j.vert), tUp = vy / g, yaw = Math.atan2(at.ux, at.uz);
  const feetAt = t => feet + (t <= tUp ? vy * t - 0.5 * g * t * t : j.vert - 0.5 * gf * (t - tUp) ** 2);
  const body = t => ({ x: at.x + at.ux * j.carry * t, z: at.z + at.uz * j.carry * t, feetY: feetAt(t), yaw, h: P.plHeight, ws: P.plWingspan });
  const head = b => finishStandoff(b.feetY, H) > Math.max(P.dunkStandoff, Math.hypot(H.x - b.x, H.z - b.z)) + 1e-6;   // the top of the body nearer the ring than finishStandoff allows
  const hand = finishHandOverRim(feetAt(j.tD), Math.max(0, d - j.carry * j.tD)), pd = { finish: 'dunk', T: { x: H.x, y: Math.max(hand - 0.1, H.y + 0.04), z: H.z } };
  const out = { ok: false, hand: hand - H.y, why: '', off: null };
  if (hand < H.y + P.dunkClear - 1e-6) { out.why = 'the palm is not over the rim'; return out; }   // never a lower hand than the dunk needs (dunkClear)
  for (let t = dt; t < j.tD; t += dt) if (head(body(t))) { out.why = 'the head meets the ring'; out.head = true; return out; }
  let b = body(j.tD); const top = finishBallPath(pd, b, plAnchor('hold', { x: b.x, y: b.feetY + PLFEET, z: b.z }, yaw), 1, 1, 1);
  const sl = dunkSwing(top, b, H);
  for (let t = dt; t <= 0.6; t += dt) {
    b = body(j.tD + t); if (b.feetY <= 0.005) { out.why = 'lands first'; return out; }
    if (head(b)) { out.why = 'the head meets the ring'; out.head = true; return out; }
    const a = sl.last, q = dunkSwingStep(sl, b, H, t, dt, pd).q; sl.last = q;
    if (a.y >= H.y && q.y < H.y) { const k = (a.y - H.y) / (a.y - q.y); out.off = Math.hypot(a.x + (q.x - a.x) * k - H.x, a.z + (q.z - a.z) * k - H.z); out.tSlam = t; out.ok = out.off <= H.R - H.tube - r; out.why = out.ok ? 'through the ring' : 'the hand comes down past the ring'; return out; }
  }
  out.why = 'the swing ran out'; return out;
}

// The take-off: how high, how far, and where the hand will be at the top. Pure read of the current state.
function finishPlan(kind) {
  const p = playerBody.translation(), a = approach(), H = goalFor(p.x), g = P.gravity;
  const d = a.rimDist, ux = (H.x - p.x) / (d || 1), uz = (H.z - p.z) / (d || 1);
  const dunk = kind === 'dunk', run = Math.min(1, Math.max(0, Math.max(a.closing, pl.finClosing0 || 0) / Math.max(0.1, P.sprintSpeed)));   // the lift comes from the run INTO the plant (closing0, before the gather's braking), as a real running jump's does
  // approach speed shapes the take-off: only the part of your speed toward the rim (the closing speed) adds lift
  const feet = finFeet(p);
  // a dunk: the take-off window (dunkWindow) gives the jump this spot needs. tA is then when the palm is at the dunk point
  // (the top of the jump from the near edge, after it from further out), which is what the move and the slam time from.
  const solid = P.boardSolid > 0, ang = solid && a.speed > 0.05 ? realAng(pl.vx, pl.vz, ux, uz) : 0, pt = solid ? finishPlant(a.speed, ang) : null;   // M131: what the plant foot can make of the way he is going
  if (solid && !dunk) return layupPlanReal(p, a, H, d, ux, uz, run, feet, pt);
  const w = dunk ? (solid ? dunkWindow(feet, a.speed, run, H, pt.max) : dunkWindow(feet, a.speed, run, H)) : null, j0 = w && w.ok ? dunkJump(w, d) : null;
  const j = j0 && P.dunkJumpMax > 0 && dunkByBot() ? dunkJumpHigh(w, d, feet, { x: p.x, z: p.z, ux, uz }, H, j0, solid ? pt.min : 0) : j0;   // M66: a bot goes up as high as it can
  const vert = j ? j.vert : finishJumpH() * (dunk ? P.dunkJumpScale : P.layupJumpScale) + P.dunkRunLift * run * (dunk ? 1 : 0.5);
  const vy = Math.sqrt(2 * g * Math.max(0.05, vert)), tUp = vy / g;
  const stand = dunk ? (j && j.stand ? j.stand : w.ok ? w.stand : finishStandoff(feet + vert, H)) : P.layupStandoff, need = Math.max(0, d - stand);
  const tA = j ? j.tD : tUp;
  // the body carries toward the rim at what the run allows (a standing take-off still covers finishStandCarry m/s)
  const cap = solid ? pt.max : dunkCarrySpeed(a.speed), carry = j ? j.carry : Math.min(need / tA, cap);
  const gapH = need - carry * tA + Math.max(0, stand - d) * 0.5;   // left short of the spot, or too deep under the rim
  const tDn = Math.max(0, tA - tUp), feetAt = feet + (tA <= tUp ? vy * tA - 0.5 * g * tA * tA : vert - 0.5 * g * P.fallMultiplier * tDn * tDn);
  const dTop = Math.max(0, d - carry * tA);
  // a dunk: how high the palm gets OVER THE RIM from where the body is at the top (src/reach.js arm envelope); a layup:
  // straight up, since it is let go from the hand wherever it tops out
  const handPeak = dunk ? finishHandOverRim(feetAt, dTop) : feet + vert + finishReach();
  let short = dunk ? (H.y + P.dunkClear) - handPeak + Math.max(0, stand - d) * 0.5 : 0;
  if (j && Math.abs(short) < 1e-6) short = 0;      // the window's jump puts the palm exactly at dunkClear: float noise is not short
  // M131: not a dunk: he cannot be turned to the rim, his body would be past the spot before his hand is up, or his hand does not get to the rim from here
  const no = !solid ? null : !pt.ok ? 'he is going ' + ang.toFixed(0) + '° off the line and one plant foot turns him ' + pt.turn.toFixed(0) + '° at ' + a.speed.toFixed(1) + ' m/s'
    : carry < pt.min - 0.05 ? 'at ' + a.speed.toFixed(1) + ' m/s from ' + d.toFixed(2) + ' m his body is past the rim before his hand is up (' + (tA * 1000).toFixed(0) + ' ms)'
    : short > P.dunkClear ? 'his hand does not get to the rim from ' + d.toFixed(2) + ' m' : null;
  return { kind, no, takeoff: { x: p.x, z: p.z }, H, d, ux, uz, vert, vy, tA, tUp, carry, window: w, edge: j ? j.edge : null, high: j && j.high || null, gapH, handPeak, short, closing: a.closing, speed: a.speed, angle: Math.acos(Math.max(-1, Math.min(1, a.closing / Math.max(0.01, a.speed)))) * 180 / Math.PI,
    apex: { x: p.x + ux * carry * tUp, y: p.y + vert, z: p.z + uz * carry * tUp, feet: feet + vert } };
}

/* M131: THE LAYUP FROM WHERE HE IS GOING. The jump keeps the run as the plant leaves it (finishPlant). If the usual layup's jump would have his body under the
   rim before the ball is let go, he goes up quicker and lower, but not so low that it could not go in from there: it leaves the hand 15 cm under the ring or higher, if
   he can get it there. It is let go on this side of the ring, as far from it as a layup always is, he reaching back for it if he has run on, and only as far as his arm goes (finishInReach). */
function layupPlanReal(p, a, H, d, ux, uz, run, feet, pt) {
  const g = P.gravity, r = P.ballRadius, near = P.layupStandoff - P.layupReachFwd, usual = finishJumpH() * P.layupJumpScale + P.dunkRunLift * run * 0.5, tU = Math.sqrt(2 * Math.max(0.05, usual) / g);
  const need = Math.max(0, d - P.layupStandoff), carry = Math.min(pt.max, Math.max(pt.min, need / tU)), room = d - P.layupStandoff, least = Math.sqrt(2 * Math.max(0.05, H.y - 0.15 - (feet + finishReach() - 0.15)) / g);
  const tA = pt.ok && carry > 0.05 && carry * tU > room ? Math.min(tU, Math.max(least, room / carry)) : tU, vy = g * tA, vert = vy * vy / (2 * g);
  // the way he leaves the floor: to the rim, or as far round to it as the plant turns him
  let cx = ux, cz = uz;
  if (!pt.ok) { const v = Math.atan2(pl.vx, pl.vz), t = Math.atan2(ux, uz), s = Math.sign(Math.sin(t - v)) || 1, y = v + s * pt.turn * Math.PI / 180; cx = Math.sin(y); cz = Math.cos(y); }
  const B = { x: p.x + cx * carry * tA, z: p.z + cz * carry * tA }, left = (H.x - B.x) * ux + (H.z - B.z) * uz, D = Math.hypot(H.x - B.x, H.z - B.z) || 1, same = pt.ok || left <= 0, tx = same ? ux : (H.x - B.x) / D, tz = same ? uz : (H.z - B.z) / D;
  const out = Math.max(near, (same ? left : D) - P.layupReachFwd), T = { x: H.x - tx * out, y: feet + vert + finishReach() - 0.15, z: H.z - tz * out };
  if (H.s * T.x > H.s * H.boardX - r - 0.02 && Math.abs(T.z) < BOARD.hw + r) T.x = H.boardX - H.s * (r + 0.02);
  return { kind: 'layup', no: null, takeoff: { x: p.x, z: p.z }, H, d, ux, uz, cx, cz, T, vert, vy, tA, tUp: tA, carry, window: null, edge: null, high: null, gapH: need - carry * tA, handPeak: feet + vert + finishReach(), short: 0, out: D, closing: a.closing, speed: a.speed,
    angle: Math.acos(Math.max(-1, Math.min(1, a.closing / Math.max(0.01, a.speed)))) * 180 / Math.PI, apex: { x: B.x, y: p.y + vert, z: B.z, feet: feet + vert } };
}

/* AIR DUNK (M45, airDunk; CJ 17 Dec: "if the player is already in the air within range while holding R2, right stick initiates a
   dunk"). In the air (after a jump, an offensive rebound or a catch up high) with the ball in the hands and R2 held, the shot stick
   dunks when this flight, as it is now (no new jump, no push: the body keeps the speed it has), brings the palm over the rim before
   the feet are back down. The same body numbers as the take-off window: the palm over the rim from where the body is
   (finishHandOverRim, the arm envelope of src/reach.js), the chest no nearer the rim than finishStandoff, need dunkClear over the rim.
   The hand also needs the time to carry the ball from the hold up over the rim at airDunkHandSpeed. Of the moments that work it takes
   the first at or after the top of the flight (a dunk at the peak or on the way down, as the window does), else the last one before it.
   Otherwise null, and the press does what it did (a jump shot). Pure read of the state. */
function airDunkPlan() {
  if (ctl.pending || ctl.state !== 'held') return null;
  const p = playerBody.translation(), H = goalFor(p.x);
  if (H.s * p.x > H.s * H.x + 0.3) return null;                    // behind the rim
  const g = P.gravity, gf = g * P.fallMultiplier, vy = pl.vy, need = H.y + P.dunkClear, dt = 1 / P.hz, feet0 = p.y - PLFEET;
  { const h = plAnchor('hold', p, pl.yaw); if (h.y < H.y + P.ballRadius && Math.hypot(h.x - H.x, h.z - H.z) < H.R + H.tube + P.ballRadius) return null; }   // already under the ring
  const tTop = Math.max(0, vy / g), rise = t => vy > 0 ? (t <= tTop ? vy * t - 0.5 * g * t * t : vy * vy / (2 * g) - 0.5 * gf * (t - tTop) ** 2) : vy * t - 0.5 * gf * t * t;
  const h0 = plAnchor('hold', p, pl.yaw), r = P.ballRadius, ring = H.R + H.tube + r;
  let before = null;
  for (let t = dt; t < 3; t += dt) {
    const feet = feet0 + rise(t); if (feet <= 0) break;            // back on the floor: too late
    const x = p.x + pl.vx * t, z = p.z + pl.vz * t, d = Math.hypot(H.x - x, H.z - z);
    if (H.s * x > H.s * H.x + 0.3) break;                          // the flight takes it under and past the rim
    // the ball in the hands under the ring (inside it, below the rim) cannot go up over the rim: it would come up through it
    const hb = { x: h0.x + pl.vx * t, y: h0.y + rise(t), z: h0.z + pl.vz * t };
    if (hb.y < H.y + r && Math.hypot(hb.x - H.x, hb.z - H.z) < ring) break;
    if (d < finishStandoff(feet, H)) continue;                     // the chest into the rim
    const hand = finishHandOverRim(feet, d); if (hand < need) continue;
    const T = { x: H.x, y: Math.max(hand - 0.1, H.y + 0.04), z: H.z }, carry = Math.hypot(T.x - (h0.x + pl.vx * t), T.y - (h0.y + rise(t)), T.z - (h0.z + pl.vz * t));
    if (t < carry / Math.max(0.5, P.airDunkHandSpeed)) continue;   // the hand cannot get the ball up there by then
    const c = { t, feet, d, hand, x, z, T, tTop, vy };
    if (t + 1e-9 >= tTop) return c;
    before = c;
  }
  return before;
}
function beginAirDunk(a) {
  const p = playerBody.translation(), H = goalFor(p.x), g = P.gravity, d = Math.hypot(H.x - p.x, H.z - p.z), ux = (H.x - p.x) / (d || 1), uz = (H.z - p.z) / (d || 1);
  const f = finishPlan('dunk'), vert = Math.max(0, a.vy) ** 2 / (2 * g);
  Object.assign(f, { air: true, takeoff: { x: p.x, z: p.z }, d, ux, uz, vert, vy: a.vy, tUp: a.tTop, tA: a.t, carry: pl.vx * ux + pl.vz * uz, window: null, edge: 'air',
    handPeak: a.hand, gapH: 0, short: Math.min(0, (H.y + P.dunkClear) - a.hand),
    apex: { x: p.x + pl.vx * a.tTop, y: p.y + vert, z: p.z + pl.vz * a.tTop, feet: p.y - PLFEET + vert } });
  pl.yaw = Math.atan2(ux, uz); pl.gathered = true; pl.capJump = false; pl.facingLock = true;
  ctl.pending = { kind: 'shot', finish: 'dunk', shotType: pickShotType({ finish: 'dunk' }), t: 0, start: simTime, held: false, gather: 'gathered', plan: f, T: a.T };
  { const b0 = ballBody.translation(), h0 = plAnchor('hold', p, pl.yaw); ctl.pending.lag = { x: b0.x - h0.x, y: b0.y - h0.y, z: b0.z - h0.z }; }
  ctl.pending.move = dunkMove(f, H);
  ballBody.setGravityScale(0, true);
  log('FINISH', 'Dunk in the air (R2 held): ' + d.toFixed(2) + ' m from the rim, feet ' + (p.y - PLFEET).toFixed(2) + ' m up, ' + (a.vy >= 0 ? 'rising ' : 'falling ') + Math.abs(a.vy).toFixed(2) + ' m/s; the palm gets ' + Math.round((a.hand - H.y) * 100) + ' cm over the rim in ' + (a.t * 1000).toFixed(0) + ' ms, ' + a.d.toFixed(2) + ' m out, feet ' + a.feet.toFixed(2) + ' m up');
}

// The shot stick near the rim: the gather starts now, the take-off follows when it ends (stepFinishGather).
function requestFinish(kind) {
  if (typeof rulesNoShot === 'function' && rulesNoShot()) return;   // M80: no finish on a throw-in
  if (P.airDunk > 0 && !pl.grounded && kind === 'dunk') { const a = airDunkPlan(); if (a) return beginAirDunk(a); }   // M45: from the flight it is in
  if (!(P.finGather > 0)) return beginFinish(kind);
  const p = playerBody.translation(), a = approach(), H = goalFor(p.x), stand = kind === 'dunk' ? P.dunkStandoff : P.layupStandoff;
  let dur = finishGatherDur(a.speed);
  const vbar = a.closing * finGatherKeep(), dMin = stand + 0.25;   // never gather itself past the take-off spot
  if (vbar > 0.05 && a.rimDist - vbar * dur < dMin) dur = Math.max(0.14, (a.rimDist - dMin) / vbar);
  // M131: nor through his take-off window: asked for with less room than the full gather takes, the steps are quicker and he leaves at the window's near edge
  if (P.boardSolid > 0 && kind === 'dunk') { const w = dunkWindowFor(a); if (w.ok) dur = finishGatherEnd(a, Math.max(dMin, w.near)); }
  const ux = (H.x - p.x) / (a.rimDist || 1), uz = (H.z - p.z) / (a.rimDist || 1);
  // RUN IN TO THE TAKE-OFF SPOT. A real player does not jump from where the body cannot get to the rim: they run on until the take-off
  // is a jump away (the standoff plus what the braked run carries in the air), then gather. So a finish pressed further out runs in
  // first (pre seconds at the run's own speed, no sink yet), and the gather starts there.
  // A dunk runs in to the FAR edge of its take-off window (dunkWindow): coming in from outside it leaves at the earliest
  // point it can, with its momentum (CJ, 15 Dec: "the earliest point it possibly can. with momentum, michael jordan style").
  // Pressed from nearer, the two strides (M147) carry him into the window and he leaves the floor where the second one brings him.
  let pre = 0;
  if (a.closing > 1) {
    const travel = vbar * dur, w = kind === 'dunk' ? dunkWindowFor(a) : null;
    let dT;
    if (w && w.ok) dT = Math.max(dMin, w.far);
    else { const fp = finishPlan(kind), sp1 = a.speed * (1 - P.finGatherBrake), reach = dunkCarrySpeed(sp1) * fp.tA; dT = Math.max(dMin, stand + 0.95 * reach); }
    pre = Math.min(P.finRunIn, Math.max(0, (a.rimDist - travel - dT) / a.closing));
    if (finStrideOn()) dur *= 1 + Math.min(P.finStrideFit, Math.max(0, a.rimDist - travel - dT - pre * a.closing) / travel);   // M147: run in as far as he may and still short: longer strides, up to finStrideFit
  }
  pl.finGather = { kind, t: -pre, pre, closing0: Math.max(0, a.closing), dur, hold: finGatherHold(), vx0: pl.vx, vz0: pl.vz, yaw: Math.atan2(ux, uz), depth: P.finGatherDrop * (1 + 0.5 * (1 - Math.min(1, a.speed / Math.max(0.1, P.sprintSpeed)))) };
  pl.facingLock = true;
  log('FINISH', 'Gather for a ' + kind + ': ' + (dur * 1000).toFixed(0) + ' ms (after ' + (pre * 1000).toFixed(0) + ' ms of running in) at ' + a.speed.toFixed(1) + ' m/s, ' + a.rimDist.toFixed(2) + ' m from the rim, the hips sink ' + Math.round(pl.finGather.depth * P.plHeight * 100) + ' cm');
}
function beginFinish(kind) {
  let f = finishPlan(kind);
  if (kind === 'dunk' && f.short > 0 && f.short <= P.dunkLayupBand) { log('FINISH', 'Dunk ' + Math.round(f.short * 100) + ' cm short, inside the layup band (' + Math.round(P.dunkLayupBand * 100) + ' cm): laying it up instead'); f = finishPlan('layup'); }
  if (P.boardSolid > 0) {                            // M131: decided once, here, from the real state
    if (kind === 'dunk' && !f.no && finishMeetsGlass(f)) f.no = 'the board is in the way of his arm';
    if (kind === 'dunk' && f.no) { log('FINISH', 'No dunk from here: ' + f.no); f = finishPlan('layup'); }
    if (f.kind === 'layup' && f.out > P.layupRange) {   // he is nowhere near the rim when it would leave his hand: a jump shot, as without a finish
      log('FINISH', 'No layup either: ' + f.out.toFixed(2) + ' m from the rim when the ball would leave his hand: a jump shot');
      pl.facingLock = false; return requestShot(null, true);
    }
  }
  const p = playerBody.translation(), H = f.H, r = P.ballRadius;
  if (ctl.state !== 'held') setState('held', 'gathered for a ' + f.kind);
  pl.yaw = Math.atan2(f.ux, f.uz);
  pl.vx = (f.cx ?? f.ux) * f.carry; pl.vz = (f.cz ?? f.uz) * f.carry; pl.vy = f.vy;
  pl.grounded = false; pl.coyote = 0; pl.jumpBuf = 0; pl.takeoff = simTime; pl.takeoffPos = { x: p.x, z: p.z }; pl.gathered = true; pl.capJump = false; pl.facingLock = true;
  // where the ball goes: a dunk over the middle of the rim, at least level with it (the release cheats it up there if
  // your hand is lower, and the chance has already paid for it); a layup up and out in front at the top of the jump
  let T;
  if (f.kind === 'dunk') T = { x: H.x, y: Math.max(f.handPeak - 0.1, H.y + 0.04), z: H.z };
  else T = f.T || { x: f.apex.x + f.ux * P.layupReachFwd, y: f.handPeak - 0.15, z: f.apex.z + f.uz * P.layupReachFwd };
  ctl.pending = { kind: 'shot', finish: f.kind, shotType: pickShotType({ finish: f.kind }), t: 0, start: simTime, held: false, gather: 'gathered', plan: f, T };
  { const b0 = ballBody.translation(), h0 = plAnchor('hold', p, pl.yaw); ctl.pending.lag = { x: b0.x - h0.x, y: b0.y - h0.y, z: b0.z - h0.z }; }   // where the ball is in the hands now, against the hold: the carry starts from there
  ctl.pending.move = f.kind === 'dunk' ? dunkMove(f, H) : layupMove(f);   // the finish's timeline (src/moves.js), queryable via finishTimeline(ctl.pending)
  ballBody.setGravityScale(0, true);
  const fmt = v => (v >= 0 ? '+' : '') + Math.round(v * 100) + ' cm';
  log('FINISH', (f.kind === 'dunk' ? 'Dunk' : 'Layup') + ' (' + (f.kind === 'dunk' ? 'R2 held' : frameInput.sprint ? 'R2 held, but this body cannot dunk from here: laid up' : 'no R2, driving') + '): take-off ' + f.d.toFixed(2) + ' m from the rim at ' + f.speed.toFixed(1) + ' m/s (' + f.closing.toFixed(1) + ' toward it, ' + f.angle.toFixed(0) + '° off the line), jump ' + Math.round(f.vert * 100) + ' cm, carry ' + f.carry.toFixed(1) + ' m/s, top in ' + (f.tA * 1000).toFixed(0) + ' ms' +
    (f.kind === 'dunk' && f.window && f.window.ok ? '; window ' + f.window.near.toFixed(2) + ' to ' + f.window.far.toFixed(2) + ' m (rise ' + Math.round(f.window.R * 100) + ' of ' + Math.round(f.window.vMax * 100) + ' cm), ' + ({ near: 'least jump, the top is the dunk', between: 'dunks on the way down', past: 'past the far edge', high: 'up as high as he can' })[f.edge] + ', palm at the rim ' + (f.tA * 1000).toFixed(0) + ' ms after take-off, ' + Math.round((f.tA - f.tUp) * 1000) + ' ms after the top' : '') +
    (f.kind === 'dunk' ? '; hand at the dunk point ' + f.handPeak.toFixed(2) + ' m (reach ' + finishReach().toFixed(2) + '), a clean dunk needs ' + (H.y + P.dunkClear).toFixed(2) + (f.gapH > 0.005 ? ', ' + Math.round(f.gapH * 100) + ' cm too far out' : '') + ': ' + (f.short <= 0 ? 'clean, ' + fmt(-f.short) + ' to spare' : fmt(-f.short) + ', a poor dunk') : ''));
}

/* THE DUNK AS A MOVE (src/moves.js). One continuous path for the ball and the hand on it, no hover, no straight drop:
     rise  (0 to tA, the top of the jump): the hand carries the ball up and out along an arc. Up leads (the ball is lifted
           fast while the legs drive), across to the rim follows later, and both arrive at the top at the same moment with
           zero speed, which is where the slam picks up.
     slam  (tA to tA + dur): from the top down to the rim, easing in (distance = u squared) to the slam speed.
     hang  (dunkHang after the release): the hand stays on the rim.
   The tracks are weights (0 = the hold, 1 = the target T) so the path still follows a moving body and the same reach
   clamp (finishInReach). finishTimeline() gives the whole thing as numbers a block or contest can query. */
function dunkMove(f, H) {
  const tA = f.tA, slamTo = H.y + 0.03, dist = Math.max(0, f.handPeak - 0.1 - slamTo);
  const slamDur = Math.max(P.dunkSlamTime, 2 * dist / Math.max(0.5, P.dunkSlamSpeed));
  return moveMake(tA + slamDur + P.dunkHang, {
    wy: [{ t: 0, v: 0, m: 1.8 }, { t: 0.7, v: 0.97, m: 0.25 }, { t: 1, v: 1, m: 0 }], // up first, the arm straight up with the body
    wh: [{ t: 0, v: 0, m: 0 }, { t: 0.7, v: 0.1, m: 0.45 }, { t: 1, v: 1, m: 0 }],     // then across, over the rim, at the top
    ws: [{ t: 0, v: 0, m: 0 }, { t: 1, v: 1, m: 2 }]                              // the slam: starts from rest, ends at speed
  }, { top: tA, release: tA + slamDur, hangEnd: tA + slamDur + P.dunkHang });
}
/* THE LAYUP AS A MOVE. The same carry as the dunk without the slam: up leads, out to the rim follows, and the hand is
   still travelling up and forward at the release (the ball is let go off the fingertips on the way up, not after a
   hover at the top, which is what the old eased carry did for the last fifth of the jump). Same weights, same reach clamp. */
function layupMove(f) {
  return moveMake(f.tA, {
    wy: [{ t: 0, v: 0, m: 1.3 }, { t: 1, v: 1, m: 0.5 }],                          // lifted quickly while the legs drive, still rising at the release
    wh: [{ t: 0, v: 0, m: 0 }, { t: 0.55, v: 0.3, m: 0.9 }, { t: 1, v: 1, m: 0.6 }] // out to the rim later, scooping through
  }, { top: f.tA, release: f.tA, hangEnd: f.tA });
}
// The planned finish over time, from the take-off: { top, release, hangEnd, slamDur, ballAt(t) }. t in seconds since take-off.
// A pure read of the plan (the body is taken to ride at its planned carry), so a defender or a block check can ask
// "where is the ball at t" or "when does it reach the rim" before the finish happens. A layup has no slam (slamDur 0):
// it ends at the release, with the ball at the target T. null when the finish has no move.
function finishTimeline(pd) {
  const f = pd.plan, mv = pd.move; if (!mv || !f.apex) return null;
  const top = moveMark(mv, 'top'), release = moveMark(mv, 'release'), H = f.H;
  const ballAt = t => {
    const s = Math.min(1, Math.max(0, t / top));
    if (t > top && pd.finish !== 'dunk') return { x: pd.T.x, y: pd.T.y, z: pd.T.z };   // a layup is let go at the top, off the hand
    if (t > top) {                                  // the slam, from over the rim down to where it is let go
      const u = Math.min(1, (t - top) / Math.max(1e-3, release - top)), k = moveAt(mv, 'ws', u), a = pd.T;
      return { x: a.x + (H.x - a.x) * k, y: a.y + (H.y + 0.03 - a.y) * k, z: a.z + (H.z - a.z) * k };
    }
    const tU = f.tUp || f.vy / P.gravity, rise = f.air && f.vy <= 0 ? f.vy * t - 0.5 * P.gravity * P.fallMultiplier * t * t   // an air dunk started on the way down (M45)
      : t <= tU ? f.vy * t - 0.5 * P.gravity * t * t : f.vert - 0.5 * P.gravity * P.fallMultiplier * (t - tU) ** 2;   // the body falls faster than it rises (player.js)
    const hold = { x: f.takeoff.x + (f.cx ?? f.ux) * f.carry * t, y: f.apex.y - f.vert + rise + P.ballRadius * 0.5, z: f.takeoff.z + (f.cz ?? f.uz) * f.carry * t };
    const wy = moveAt(mv, 'wy', s), wh = moveAt(mv, 'wh', s), T = pd.T;
    return { x: hold.x + (T.x - hold.x) * wh, y: hold.y + (T.y - hold.y) * wy, z: hold.z + (T.z - hold.z) * wh };
  };
  return { top, release, hangEnd: moveMark(mv, 'hangEnd'), slamDur: release - top, ballAt };
}

// Each step while the finish is in the air: the hand carries the ball up first, then out over the rim at the top.
function finishBallPos(pd) {
  const p = playerBody.translation(), s = Math.min(1, (simTime - pd.start) / pd.plan.tA);
  // from the hold, or (an alley-oop, src/oop.js) from where the hands caught the ball, riding with the body
  let h = pd.oop ? { x: p.x + pd.oop.off.x, y: p.y + pd.oop.off.y, z: p.z + pd.oop.off.z } : plAnchor('hold', p, pl.yaw);
  if (pd.lag) { const k = 1 - easeIO((simTime - pd.start) / 0.1); h = { x: h.x + pd.lag.x * k, y: h.y + pd.lag.y * k, z: h.z + pd.lag.z * k }; }   // the ball was lagging the hold on the run: it closes that gap over 0.1 s, no snap
  const mv = pd.move;                              // dunk and layup both follow their move (an alley-oop layup may have none: the old eased carry)
  const wy = mv ? moveAt(mv, 'wy', s) : easeIO(s / 0.8), wh = mv ? moveAt(mv, 'wh', s) : easeIO((s - 0.45) / 0.55);
  return finishBallPath(pd, reachBody('you'), h, wy, wh, s);
}
// The ball on the hand for a body b: h is the hold, wy and wh how far up and across it is (0 to 1).
function finishBallPath(pd, b, h, wy, wh, s) {
  // the hand goes up over the head first (the ball over the body, not out in front of it), then out over the rim at the top
  const T = pd.T, bx = h.x + (b.x - h.x) * wy, bz = h.z + (b.z - h.z) * wy;
  return finishInReach(pd, { x: bx + (T.x - bx) * wh, y: h.y + (T.y - h.y) * wy, z: bz + (T.z - bz) * wh }, s, b);
}
// The ball never goes further than your hand can carry it: the palm (on top of and behind the ball for a dunk, under it
// for a layup) stays inside the arm envelope of src/reach.js, the same limit every catch and rebound uses. A rim out of
// reach is not reached by the carry; the slam or the release takes it from where your hand topped out.
function finishInReach(pd, q, s, b = reachBody('you')) {
  const r = P.ballRadius, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), dunk = pd.finish === 'dunk';
  const off = dunk ? { x: -fx * r * 0.6, y: r * 0.7, z: -fz * r * 0.6 } : { x: -fx * r * 0.45, y: -r * 0.9, z: -fz * r * 0.45 };   // ball to palm, as playerHandPos draws it
  const palm = { x: q.x + off.x, y: q.y + off.y, z: q.z + off.z }, e = reachEnvelope(b, palm);
  const c = reachClamp(reachShoulders(b)[e.side], palm, reachArm(b));
  return { x: c.x - off.x, y: c.y - off.y, z: c.z - off.z, s };
}
/* THE BOARD IS SOLID TO THE BALL IN THE HAND AND TO THE ARM (M131, boardSolid). Every step of a finish the ball goes from where it is to q only as far as the glass
   (hoopBoardHit, src/hoop.js): it stops on the face, edge or end it met and slides along it while the hand can hold it there. It cannot when it came in faster than a hand
   holds (reachSecureSpeed, the rule of every catch), when the arm does not reach it there any more, or when the arm itself meets the board: then the ball is loose, with the speed it had.
   Returns { q, loose }. The body b is where the arm comes from. */
const FOREARM_R = 0.04;
function finishPalm(pd, q, b) { const r = P.ballRadius, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw); return pd.finish === 'dunk' ? { x: q.x - fx * r * 0.6, y: q.y + r * 0.7, z: q.z - fz * r * 0.6 } : { x: q.x - fx * r * 0.45, y: q.y - r * 0.9, z: q.z - fz * r * 0.45 }; }   // ball to palm, as finishInReach has it
function finishGlass(pd, q, dt) {
  if (!(P.boardSolid > 0)) return { q, loose: null };
  const a = ballBody.translation(), b = reachBody('you'), w = pd.glassQ || a, v = { x: (q.x - w.x) / dt, y: (q.y - w.y) / dt, z: (q.z - w.z) / dt };   // the hand's own speed: from where it wanted to be a step ago, not from where the glass holds the ball
  pd.glassQ = { x: q.x, y: q.y, z: q.z };
  let at = q; const hit = hoopBoardHit(a, q, P.ballRadius); if (hit) at = { ...q, ...hit.at };
  const palm = finishPalm(pd, at, b), sh = reachShoulders(b)[pd.slam && pd.slam.side || reachEnvelope(b, palm).side];
  const why = hit && hit.speed(v) > P.reachSecureSpeed ? 'it hit the glass at ' + hit.speed(v).toFixed(1) + ' m/s'
    : hit && Math.hypot(palm.x - sh.x, palm.y - sh.y, palm.z - sh.z) > reachArm(b) + 0.01 ? 'the glass holds it out of his reach'
    : hoopBoardHit(sh, palm, FOREARM_R) ? 'his arm met the board' : null;
  if (hit && !pd.glass) { pd.glass = simTime; log('FINISH', 'The ball in his hand meets the glass ' + at.y.toFixed(2) + ' m high at ' + hit.speed(v).toFixed(1) + ' m/s into it' + (why ? '' : ': it stops there, still in his hand')); }
  if (!why) return { q: at, loose: null };
  // a step back along the path when the arm is what met it: the ball was clear where it was
  const p0 = hit ? at : { x: a.x, y: a.y, z: a.z }, s = Math.hypot(v.x, v.y, v.z), k = s > P.reachSecureSpeed ? P.reachSecureSpeed / s : 1;
  return { q: p0, loose: { why, v: { x: v.x * k, y: v.y * k, z: v.z * k } } };
}
function finishLoose(pd, at, l) {
  log('FINISH', 'The ' + pd.finish + ' is lost: ' + l.why);
  if (pd.finish === 'dunk') { if (pd.slam) pd.slam.why = l.why; return launchDunkPhys(pd, { x: at.x, y: at.y, z: at.z }, l.v); }
  pd.out = { made: false, from: { x: at.x, y: at.y, z: at.z }, v: l.v, aim: { h: pd.plan.H, planned: false }, how: l.why };
  launchFinish(pd);
}
// Would the planned dunk have to pass the board on the way up? The ball and the arm along the plan (finishTimeline), to the top.
function finishMeetsGlass(f) {
  const H = f.H, T = { x: H.x, y: Math.max(f.handPeak - 0.1, H.y + 0.04), z: H.z }, pd = { finish: f.kind, plan: f, T, move: dunkMove(f, H) }, tl = finishTimeline(pd), yaw = Math.atan2(f.ux, f.uz);
  let was = null;
  for (let i = 0; i <= 24; i++) {
    const t = tl.top * i / 24, q = tl.ballAt(t), tU = f.tUp, feet = f.apex.feet - f.vert + (t <= tU ? f.vy * t - 0.5 * P.gravity * t * t : f.vert - 0.5 * P.gravity * P.fallMultiplier * (t - tU) ** 2);
    const b = { x: f.takeoff.x + f.ux * f.carry * t, z: f.takeoff.z + f.uz * f.carry * t, feetY: feet, yaw, h: P.plHeight, ws: P.plWingspan }, c = finishInReach(pd, q, 1, b), palm = finishPalm(pd, c, b);
    if (was && hoopBoardHit(was, c, P.ballRadius) || hoopBoardHit(reachShoulders(b)[reachEnvelope(b, palm).side], palm, FOREARM_R)) return true;
    was = c;
  }
  return false;
}
function stepFinish() {
  const pd = ctl.pending;
  if (pd.slam && pd.slam.phys) { stepDunkPhysSlam(pd); return; }   // M50: the hand pushes the ball as far as the arm goes (dunkPhysics)
  if (pd.slam) {                                    // the last push: the hand takes the ball from over the rim to where it is let go
    // ease-in: the ball starts from wherever your hand topped out and speeds up into the rim, arriving at the release speed
    const u = Math.min(1, (simTime - pd.slam.t0) / pd.slam.dur), k = pd.move ? moveAt(pd.move, 'ws', u) : u * u, a = pd.slam.a, o = pd.out.from;
    ballBody.setTranslation({ x: a.x + (o.x - a.x) * k, y: a.y + (o.y - a.y) * k, z: a.z + (o.z - a.z) * k }, true);
    ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    if (dunkTouch(ballBody.translation())) return;   // M128
    if (u >= 1) launchFinish(pd);
    return;
  }
  const b0 = finishBallPos(pd), gl = finishGlass(pd, b0, 1 / P.hz), b = gl.q;
  if (gl.loose) return finishLoose(pd, b, gl.loose);
  ballBody.setTranslation({ x: b.x, y: b.y, z: b.z }, true);
  ballBody.setLinvel({ x: pl.vx, y: pl.vy, z: pl.vz }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  if (dunkTouch(b)) return;                        // M128
  if (b.s >= 1 || (pl.grounded && simTime - pd.start > 0.1)) decideFinish(pd, b);
}

// At the top: read the contest, roll the make, and build the release that delivers it.
function decideFinish(pd, at) {
  if (pd.finish === 'dunk' && P.dunkPhysics) return decideDunkPhys(pd, at);   // M50: no roll for a dunk; the hand and the rim decide
  const f = pd.plan, H = f.H, r = P.ballRadius, dunk = pd.finish === 'dunk';
  const from = { x: at.x, y: at.y, z: at.z };
  defContest(from, f.takeoff);                      // the contest at the rim, measured along your line in from the take-off (logged by defender.js)
  const rating = dunk ? P.rateDunk : P.rateClose;
  if (!dunk && P.shotPhys) return decideLayupPhys(pd, from, rating);   // P5: no roll for a layup either (src/shotphys.js)
  const ch = finishChance({ kind: pd.finish, rating, short: f.short, contest: shotContest, speed: f.speed, fall: f.fall }, P);
  const roll = Math.random(), made = roll < ch.p;
  const stuffed = dunk && !made && shotContest >= P.dunkStuffAt;
  const ox = -f.ux, oz = -f.uz;                    // back out from the rim toward where you took off
  const out = { ch, roll, made, stuffed, contest: shotContest, from };
  if (dunk) {
    // make: pushed down through the middle. Miss: thrown onto the outside of the front rim, which kicks it out.
    // Stuffed: the defender's hand sends it back the way it came. Every release starts clear of the rim tube.
    if (made) { out.how = 'slammed through'; out.from = { x: H.x, y: H.y + 0.03, z: H.z }; out.v = { x: -ox * 0.3, y: -P.dunkSlamSpeed, z: -oz * 0.3 }; out.aim = { h: H, planned: true, long: 0, side: 0 }; }
    else if (stuffed) { out.how = 'stuffed'; out.v = { x: ox * 4, y: 1.5, z: oz * 4 }; out.aim = { h: H, planned: false }; }
    else { out.how = 'rimmed out off the front'; out.from = { x: H.x + ox * (H.R + 0.03), y: H.y + 0.15, z: H.z + oz * (H.R + 0.03) }; out.v = { x: ox * 1.2, y: -P.dunkSlamSpeed * 0.8, z: oz * 1.2 }; out.aim = { h: H, planned: false, long: -(H.R + 0.03), side: 0 }; }
  } else {
    const fr = spotFrame(from, H), pa = planAim(SHOT_MAP, { d: fr.d, ang: fr.ang, h: from.y }, made, { result: made ? 'green' : Math.random() < 0.5 ? 'early' : 'late', bad: made ? 0 : 0.2 }, P.shotAimDepth, Math.random);
    const long = pa ? pa.long : made ? P.shotAimDepth : -0.3, side = pa ? pa.side * fr.sideSign : 0;
    out.aim = { x: H.x - ox * long + oz * side, y: H.y, z: H.z - oz * long - ox * side, long, side, h: H, planned: made };
    if (!pa) log('WARN', 'No measured aim point for a layup ' + (made ? 'make' : 'miss') + ' from ' + fr.d.toFixed(2) + ' m, ' + from.y.toFixed(2) + ' m high: aiming ' + (made ? 'at the rim' : 'at the front rim'));
    out.v = shotVelocity(from, out.aim, { x: 0, y: 0, z: 0 }).v;
    out.how = 'laid up' + (pa ? ', aim picked from the ' + pa.maps.join(' / ') + ' map' + (pa.maps.length > 1 ? 's' : '') : '');
  }
  pd.out = out;
  shotCall = { p: ch.p, timing: dunk ? 'Dunk' : 'Layup', why: (dunk && f.short > 0 ? ' · ' + Math.round(f.short * 100) + ' cm short' : '') + (shotContest > 0.02 ? ' · contest ' + shotContest.toFixed(2) : ''), result: null, until: Infinity };
  log('FINISH', (dunk ? 'Dunk' : 'Layup') + ' chance: ' + explainChance(ch) + ' | roll ' + roll.toFixed(2) + ': ' + (made ? 'MAKE' : 'MISS') + ', ' + out.how + ', let go ' + out.from.y.toFixed(2) + ' m high');
  if (dunk) {                                       // the hand on the rim checks your flight: you come down in front of it
    const tall = finishStandoff(playerBody.translation().y - PLFEET, H) > P.dunkStandoff + 1e-6;   // head up level with the rim
    const k = tall ? 0 : P.dunkAfterCarry; pl.vx *= k; pl.vz *= k;   // a tall dunker hangs: no drift on into the rim with the head
  }
  if (dunk && !stuffed) {
    // the slam: from the top of your reach down to the rim, as long as it takes to get there at the slam speed
    const dist = Math.hypot(out.from.x - from.x, out.from.y - from.y, out.from.z - from.z), dur = Math.max(P.dunkSlamTime, 2 * dist / Math.max(0.5, P.dunkSlamSpeed));
    pd.slam = { a: from, t0: simTime, dur };
    log('FINISH', 'Slam: hand ' + from.y.toFixed(2) + ' m high takes the ball ' + dist.toFixed(2) + ' m down to the rim in ' + (dur * 1000).toFixed(0) + ' ms');
  } else launchFinish(pd);
}

// P5 (shotPhys): A LAYUP WITH NO ROLL. The ball leaves the hand at the top, solved for the perfect flight to the rim (as every layup is),
// with the hand in the way and the run the finisher could not take out of it (physLayupAim, src/shotphys.js). The rim decides.
function decideLayupPhys(pd, from, rating) {
  const f = pd.plan, H = f.H, aim = physLayupAim(from, f, rating), e = aim.phys;
  const out = { made: null, phys: true, contest: shotContest, from, aim, how: 'laid up (no roll, the rim decides)' };
  out.v = shotPhysRelease(shotVelocity(from, aim, { x: 0, y: 0, z: 0 }, e.arc).v, e);
  pd.out = out;
  const why = [];
  if (e.tErr < -0.0005) why.push('rushed ' + Math.round(-e.tErr * 1000) + ' ms');
  if (e.carry) why.push('run ' + Math.hypot(e.carry.x, e.carry.y, e.carry.z).toFixed(2) + ' m/s in the ball');
  if (e.contest > 0.02) why.push('hand ' + e.contest.toFixed(2));
  shotCall = { p: null, timing: 'Layup', why: why.length ? ' · ' + why.join(' · ') : '', result: null, until: Infinity };
  log('FINISH', 'Layup by physics (no roll, the rim decides): close rating ' + rating + ' (precision x' + e.prec.toFixed(2) + '), take-off ' + (f.speed || 0).toFixed(1) + ' m/s' + (e.carry ? ', keeps ' + e.carry.x.toFixed(2) + ', ' + e.carry.y.toFixed(2) + ', ' + e.carry.z.toFixed(2) + ' m/s of the run and fall' : '') + (e.contest > 0 ? ', hand in the way ' + e.contest.toFixed(2) + ': let go ' + Math.round(-e.tErr * 1000) + ' ms early (speed ' + (e.speed * 100).toFixed(1) + '%), arc +' + (e.arc * 180 / Math.PI).toFixed(1) + '°, ' + (e.side * 180 / Math.PI).toFixed(1) + '° aside' : '') + ', let go ' + from.y.toFixed(2) + ' m high');
  launchFinish(pd);
}

// M116: the call-out of a dunk the physics decides: the words and no chance (p null), because nobody knows one. The live panel takes p from here too (src/stats.js).
function dunkCall(f) { shotCall = { p: null, timing: 'Dunk', why: (f.short > 0 ? ' · ' + Math.round(f.short * 100) + ' cm short' : '') + (shotContest > 0.02 ? ' · contest ' + shotContest.toFixed(2) : ''), result: null, until: Infinity }; }
/* M50 (P.dunkPhysics): A DUNK GOES IN ONLY IF THE REAL HAND GETS THE BALL THERE. No make roll and no placed release point. At the top
   (where today's dunk rolls) the hand, which has carried the ball up on the arm's own length the whole way (finishBallPos, finishInReach),
   starts the slam from where it really is: it pushes toward the release point over the rim's centre (the same point a made dunk is let go
   from today, H.y + 0.03) along the move's slam curve, every step held inside the arm's reach from the shoulder where the body really is
   (finishInReach: a stopped or pushed body takes its hand with it). At the end of the slam the ball leaves the hand where the hand is, with
   the hand's own velocity over the last step (the slam's push down included), and the ball, rim, board and net physics decide whether it
   goes in; it counts as any ball through the hoop counts (src/scoring.js). The contest is still read (defContest: logged and recorded) but
   decides nothing here; no block check (as today for dunks: def.blockDone). Layups, jump shots, the bot's choice and the R2 body test as today. */
function decideDunkPhys(pd, at) {
  const f = pd.plan, H = f.H;
  const from = { x: at.x, y: at.y, z: at.z };
  defContest(from, f.takeoff);                      // the contest at the rim: read and logged as today, it no longer rolls anything
  const off = Math.hypot(from.x - H.x, from.z - H.z);
  pd.out = { made: null, phys: true, contest: shotContest, from, how: 'the hand drives it from where it is' };
  log('FINISH', 'Dunk release (no roll, the rim decides): hand has the ball ' + off.toFixed(2) + ' m from the rim centre, ' + (from.y - H.y >= 0 ? '+' : '') + (from.y - H.y).toFixed(2) + ' m against the rim, contest ' + shotContest.toFixed(2) + (pl.grounded ? ', already back on the floor' : ''));
  // M55: no speed cut at the dunk (dunkAfterCarry is not used with dunkPhysics): the body keeps its own momentum; the rim stops it only
  // through the hand's grip (stepDunkGrip) or a collision (the character controller, src/player.js)
  // M54: THE SLAM IS A DRIVE. The arm swings the ball about the shoulder (where the body is now, src/reach.js reachShoulders, every step) in
  // the plane from where the hand is toward the rim's centre (M55: re-aimed every step from the shoulder where it is then), speeding up (angular acceleration set so that a quarter swing reaches
  // dunkSlamSpeed at the ball: the hand's speed, a feel value), the ball at its own distance from the shoulder (never past the arm). It
  // lets go when the ball goes down through the rim's plane, when the swing has passed the rim's direction, or when the body is about to
  // land, whichever comes first, with the hand's velocity (the swing plus the body's own motion). Nothing steers it after that.
  const sl = dunkSwing(from, reachBody('you'), H), { r, thT } = sl;
  pd.slam = { phys: true, t0: simTime, ...sl, hist: [{ x: from.x, y: from.y, z: from.z, t: simTime }] };
  if (pl.grounded) { sl0why(pd, 'the body is landing'); return launchDunkPhys(pd, from, { x: pl.vx, y: 0, z: pl.vz }); }   // M59: already down at the top: let go now, never a slam on the floor
  log('FINISH', 'Slam: the arm drives the ball from ' + from.y.toFixed(2) + ' m high, ' + r.toFixed(2) + ' m from the shoulder, toward the rim (' + (thT * 180 / Math.PI).toFixed(0) + ' degrees of swing to point at it)');
}
// The swing's start for a body b with the ball at from: the shoulder, the radius, the plane and the angular acceleration. Pure.
function dunkSwing(from, b, H) {
  const shs = reachShoulders(b), side = Math.hypot(from.x - shs.L.x, from.y - shs.L.y, from.z - shs.L.z) < Math.hypot(from.x - shs.R.x, from.y - shs.R.y, from.z - shs.R.z) ? 'L' : 'R';
  const S = shs[side], rv = { x: from.x - S.x, y: from.y - S.y, z: from.z - S.z }, r = Math.max(0.2, Math.hypot(rv.x, rv.y, rv.z));
  const d0 = { x: rv.x / r, y: rv.y / r, z: rv.z / r }, tv = { x: H.x - S.x, y: H.y - S.y, z: H.z - S.z }, tl = Math.hypot(tv.x, tv.y, tv.z) || 1, dT = { x: tv.x / tl, y: tv.y / tl, z: tv.z / tl };
  let n = { x: d0.y * dT.z - d0.z * dT.y, y: d0.z * dT.x - d0.x * dT.z, z: d0.x * dT.y - d0.y * dT.x }, nl = Math.hypot(n.x, n.y, n.z);
  if (nl < 1e-4) { const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw); n = { x: fz, y: 0, z: -fx }; nl = 1; }   // already pointing at it: swing forward and down
  n = { x: n.x / nl, y: n.y / nl, z: n.z / nl };
  const w = { x: n.y * d0.z - n.z * d0.y, y: n.z * d0.x - n.x * d0.z, z: n.x * d0.y - n.y * d0.x };   // in the plane, 90 degrees on from d0 toward the rim
  const thT = Math.acos(Math.max(-1, Math.min(1, d0.x * dT.x + d0.y * dT.y + d0.z * dT.z)));
  const alpha = P.dunkSlamSpeed * P.dunkSlamSpeed / (Math.PI * r * r);
  return { side, r, d0, w, thT, alpha, last: { x: from.x, y: from.y, z: from.z } };
}
const sl0why = (pd, why) => { pd.slam.why = why; };
// One step of the swing for a body b, t s after it began: where the ball is (q), the angle swung (om) and what was left to the rim (ang).
function dunkSwingStep(sl, b, H, t, dt, pd) {
  const S = reachShoulders(b)[sl.side], om = sl.alpha * t * dt;   // the angle this step
  let d = { x: sl.last.x - S.x, y: sl.last.y - S.y, z: sl.last.z - S.z }; const dl = Math.hypot(d.x, d.y, d.z) || 1; d = { x: d.x / dl, y: d.y / dl, z: d.z / dl };
  let T = { x: H.x - S.x, y: H.y - S.y, z: H.z - S.z }; const tl = Math.hypot(T.x, T.y, T.z) || 1; T = { x: T.x / tl, y: T.y / tl, z: T.z / tl };
  const ang = Math.acos(Math.max(-1, Math.min(1, d.x * T.x + d.y * T.y + d.z * T.z)));
  let n = { x: d.y * T.z - d.z * T.y, y: d.z * T.x - d.x * T.z, z: d.x * T.y - d.y * T.x }, nl = Math.hypot(n.x, n.y, n.z);
  if (nl < 1e-5) { n = sl.n || { x: -Math.cos(b.yaw), y: 0, z: Math.sin(b.yaw) }; nl = 1; }
  n = { x: n.x / nl, y: n.y / nl, z: n.z / nl }; sl.n = n;
  const w = { x: n.y * d.z - n.z * d.y, y: n.z * d.x - n.x * d.z, z: n.x * d.y - n.y * d.x }, c = Math.cos(om), sn = Math.sin(om);
  const q = finishInReach(pd, { x: S.x + sl.r * (d.x * c + w.x * sn), y: S.y + sl.r * (d.y * c + w.y * sn), z: S.z + sl.r * (d.z * c + w.z * sn) }, 1, b);   // M59: the palm, not just the ball, stays on the arm
  return { q, om, ang };
}
function stepDunkPhysSlam(pd) {
  // M55: the swing turns toward the rim from where the shoulder is NOW (the body keeps its own speed, so the aim of the swing follows the
  // body: moving on under the rim, the arm drives the ball down and back through it), at the swing's angular speed (alpha x t)
  const sl = pd.slam, H = pd.plan.H, dt = 1 / P.hz, t = simTime - sl.t0 + dt, { q: q0, om, ang } = dunkSwingStep(sl, reachBody('you'), H, t, dt, pd);
  const gl = finishGlass(pd, q0, dt), q = gl.q; if (gl.loose) return finishLoose(pd, q, gl.loose);   // M131
  sl.swung = (sl.swung || 0) + om;
  const v = { x: (q.x - sl.last.x) / dt, y: (q.y - sl.last.y) / dt, z: (q.z - sl.last.z) / dt };
  const down = sl.last.y >= H.y && q.y < H.y;
  if (down && Math.hypot(q.x - H.x, q.z - H.z) < H.R - H.tube) sl.crossed = true;   // the hand took it down through the ring
  sl.last = { x: q.x, y: q.y, z: q.z }; sl.v = v; sl.hist.push({ x: q.x, y: q.y, z: q.z, t: simTime }); if (sl.hist.length > 16) sl.hist.shift();
  ballBody.setTranslation({ x: q.x, y: q.y, z: q.z }, true);
  ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  if (dunkTouch(q)) return;                        // M128
  const feet = playerBody.translation().y - PLFEET, landing = pl.grounded || (pl.vy < 0 && feet + pl.vy * dt * 2 <= 0.005);
  const why = down ? 'down through the rim plane' : om > ang + 0.6 ? 'swung past the rim' : landing ? 'the body is landing' : t > 0.6 ? 'the swing ran out' : null;
  if (why) { sl.why = why; launchDunkPhys(pd, q, v); }
}
/* M128 (P.dunkBlock): IS A HAND ON THE BALL? Each step of a dunk, from the gather to the moment it leaves his hand, once the ball is where it is for that step: every defender's
   hand against it (src/defender.js dunkHands). Stopped: the ball is loose with the speed the two hands have together. In the air that is a blocked shot; in the gather, feet still
   on the floor, a ball knocked loose. True: the dunk is over. */
function dunkTouch(at) {
  if (!dunkGoing()) return false;
  const q = { x: at.x, y: at.y, z: at.z }, hit = dunkHands(q, 1 / P.hz); if (!hit) return false;
  const { p, m } = hit, pd = ctl.pending, bound = p === CTX.dfn, touch = () => { rulesTouch(bound ? 'def' : 'help', bound ? null : p); p.d.def.touchT = simTime; };
  if (!pd) {
    pl.finGather = null; pl.facingLock = false;
    knockLoose({ x: 0, y: 0, z: 0 }, p.name + '\'s hand in the gather'); ballBody.setLinvel(m.v, true); touch(); statsCredit(p, 'poke'); return true;
  }
  const f = pd.plan, H = f.H;
  if (!pd.out) defContest(q, f.takeoff);            // for the record: the contest is otherwise read at the top
  ctl.pending = null; pl.dunkGrip = null;
  ballBody.setTranslation(q, true); ballBody.setGravityScale(1, true); ballBody.setLinvel(m.v, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  setState('free', 'shot'); ctl.cooldown = P.pickupCooldown;
  ctl.lastRelease = { kind: 'shot', finish: 'dunk', x: q.x, z: q.z, t: simTime, v: m.v, hand: null, aimD: 0, aimY: H.y, apex: false, crossed: false };
  Object.assign(ballState, { peak: null, bounces: 0, rising: false });
  dunkCall(f); startShotTrack(q, { h: H }, 'shot'); if (track) track.dist = f.d;
  def.releaseT = simTime; def.blockDone = true; def.sinceRel = 0; def.blockStep = -1;
  touch(); statsBlock(p); endShot(false, 'blocked');
  return true;
}
function launchDunkPhys(pd, at, v) {
  const f = pd.plan, H = f.H, r = P.ballRadius;
  ctl.pending = null;
  ballBody.setTranslation(at, true); ballBody.setGravityScale(1, true); ballBody.setLinvel(v, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  setState('free', 'shot');
  ctl.cooldown = P.pickupCooldown;
  const handAt = { x: at.x + f.ux * -0.08, y: at.y + r * 0.8, z: at.z + f.uz * -0.08 };
  ctl.lastRelease = { kind: 'shot', finish: 'dunk', x: at.x, z: at.z, t: simTime, v, hand: handAt, aimD: 0, aimY: H.y, apex: false, crossed: false };
  Object.assign(ballState, { peak: null, bounces: 0, rising: false });
  dunkCall(f); startShotTrack(at, { h: H }, 'shot'); if (track) track.dist = f.d;
  if (track && pd.slam && pd.slam.crossed) track.prevY = H.y;   // it went down through the ring in the hand: the scorer counts the crossing (src/scoring.js) if it is still inside, going down
  def.releaseT = simTime; def.blockDone = true; def.sinceRel = 0; def.blockStep = -1;
  dunkGripTake(H, handAt, pd.slam && pd.slam.side); fxDunkGo(!!pl.dunkGrip);   // the sound only (src/fx.js)
  const hs = pd.slam && pd.slam.hist, h0 = hs && hs.find(p => simTime - p.t <= 0.1 + 1e-9) || at, hv = hs ? Math.hypot(at.x - h0.x, at.y - h0.y, at.z - h0.z) / Math.max(1 / P.hz, simTime - (h0.t || simTime)) : 0;
  log('FINISH', 'Dunk let go ' + Math.hypot(at.x - H.x, at.z - H.z).toFixed(2) + ' m from the rim centre, ' + (at.y - H.y >= 0 ? '+' : '') + (at.y - H.y).toFixed(2) + ' m against the rim, at ' + Math.hypot(v.x, v.y, v.z).toFixed(1) + ' m/s (' + v.y.toFixed(1) + ' down/up), hand ' + hv.toFixed(1) + ' m/s over the last 0.1 s' + (pd.slam && pd.slam.why ? ' (' + pd.slam.why + ')' : ''));
}

/* M55 (inside dunkPhysics): THE DUNKER'S MOMENTUM AFTER THE DUNK. Nothing cuts the body's speed at the release, and there is no set hang
   time. If the dunking hand lets go within reach of the ring (the ring within a hand's length of the palm, the ring within the arm's length
   of the shoulder), it grips the rim there: from then on the shoulder is held within the arm's length of the grip, so the body swings on the
   arm under gravity (the part of its velocity that would stretch the arm is taken off each step, nothing else) and slows as a hang does. It
   lets go when the swing has stopped carrying it on (its speed along its run-in line is no longer forward), when the feet are down, or
   when the hand would have to stretch past the arm. Without a grip the body simply flies on, and the post, the board, the rim and other
   players stop it through the character controller (src/player.js) like anything else. */
function dunkGripTake(H, hand, side) {
  pl.dunkGrip = null;
  const dx = hand.x - H.x, dz = hand.z - H.z, d = Math.hypot(dx, dz) || 1, G = { x: H.x + dx / d * H.R, y: H.y, z: H.z + dz / d * H.R };
  const gap = Math.hypot(hand.x - G.x, hand.y - G.y, hand.z - G.z), b = reachBody('you'), sh = reachShoulders(b)[side || 'R'], arm = reachArm(b);
  const dS = Math.hypot(G.x - sh.x, G.y - sh.y, G.z - sh.z);
  // the fingers reach the ring from the palm: a hand's length (0.108 x height, skelBuild)
  if (gap > 0.108 * b.h + H.tube || dS > arm || pl.grounded) { log('FINISH', 'No grip on the rim (hand ' + gap.toFixed(2) + ' m off the ring, ring ' + dS.toFixed(2) + ' m from the shoulder, arm ' + arm.toFixed(2) + '): the body flies on at ' + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s'); return; }
  if (P.boardSolid > 0 && hoopBoardHit(sh, G, FOREARM_R)) { log('FINISH', 'No grip on the rim: the board is between it and his shoulder'); return; }   // M131
  const v = Math.hypot(pl.vx, pl.vz) || 1;
  pl.dunkGrip = { G, side: side || 'R', t: simTime, att: CTX.att, ux: pl.vx / v, uz: pl.vz / v, v0: Math.hypot(pl.vx, pl.vz), taut: false };
  log('FINISH', 'Grips the rim: the body hangs on the arm from ' + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s');
}
// Each physics step before the body moves (src/player.js): hold the shoulder within the arm's length of the grip.
function stepDunkGrip(dt) {
  const g = pl.dunkGrip; if (!g) return;
  const end = why => { log('FINISH', 'Lets go of the rim after ' + ((simTime - g.t) * 1000).toFixed(0) + ' ms (' + why + '), moving at ' + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s'); pl.dunkGrip = null; };
  if (!(P.dunkPhysics > 0) || CTX.att !== g.att) { pl.dunkGrip = null; return; }
  if (pl.grounded) return end('the feet are down');
  const b = reachBody('you'), S = reachShoulders(b)[g.side], arm = reachArm(b);
  const rx = S.x - g.G.x, ry = S.y - g.G.y, rz = S.z - g.G.z, r = Math.hypot(rx, ry, rz) || 1;
  if (r > arm * 1.02 && g.taut) return end('the arm would stretch past its length');
  if (P.boardSolid > 0 && hoopBoardHit(S, g.G, FOREARM_R)) return end('his arm met the board');   // M131
  const nx = rx / r, ny = ry / r, nz = rz / r;
  const nxt = Math.hypot(rx + pl.vx * dt, ry + pl.vy * dt, rz + pl.vz * dt);
  if (nxt >= arm) {   // taut: take off the part of the velocity that stretches the arm (outward along it); the rest swings
    const out = pl.vx * nx + pl.vy * ny + pl.vz * nz;
    if (out > 0) { pl.vx -= out * nx; pl.vy -= out * ny; pl.vz -= out * nz; }
    g.taut = true;
  }
  const fwd = pl.vx * g.ux + pl.vz * g.uz;
  if (g.taut && fwd <= 0.05) return end('the swing has stopped carrying him on');
  if (simTime - g.t > 1.5) return end('1.5 s');
}

function launchFinish(pd) {
  const f = pd.plan, H = f.H, r = P.ballRadius, dunk = pd.finish === 'dunk', o = pd.out, from = o.from, v = o.v;
  ctl.pending = null;
  ballBody.setTranslation(from, true); ballBody.setGravityScale(1, true); ballBody.setLinvel(v, true);
  const vh = Math.hypot(v.x, v.z) || 1, spin = dunk ? 0 : P.layupSpin;
  ballBody.setAngvel({ x: -(v.z / vh) * spin, y: 0, z: (v.x / vh) * spin }, true);
  setState('free', 'shot');
  ctl.cooldown = P.pickupCooldown;
  const handAt = dunk ? { x: from.x + f.ux * -0.08, y: from.y + r * 0.8, z: from.z + f.uz * -0.08 } : null;
  ctl.lastRelease = { kind: 'shot', finish: pd.finish, x: from.x, z: from.z, t: simTime, v, hand: handAt, aimD: 0, aimY: H.y, apex: false, crossed: false };
  Object.assign(ballState, { peak: null, bounces: 0, rising: false });
  startShotTrack(from, o.aim, 'shot'); if (track) track.dist = f.d;   // counted from the take-off spot
  if (dunk) {
    def.releaseT = simTime; def.blockDone = true; def.sinceRel = 0; def.blockStep = -1;   // the roll decided it: no separate block check
    if (o.made) H.flex.v -= P.dunkRimFlex;
    fxDunkGo(o.made);                               // the sound only (src/fx.js): a made one has the hand on the rim (dunkHang)
    if (o.stuffed) endShot(false, 'stuffed');
  } else defShotReleased(from, v);                 // layups can be blocked, by the same final check as jump shots
}

// YOUR ARM on a finish: shoulder to hand while you carry the ball up, slam it, and hang on the rim. Drawn with the same
// arm mesh as your off-ball defence (src/pdefense.js). Returns true when it drew the arm.
const plShoulder = (pp, yaw) => ({ x: pp.x - Math.cos(yaw) * 0.2, y: pp.y - PLFEET + 0.82 * P.plHeight, z: pp.z + Math.sin(yaw) * 0.2 });
const plArmLen = () => finishReach() - 0.82 * P.plHeight;
function drawFinishArm(pp, yaw, hp) {
  const pd = ctl.pending, lr = ctl.lastRelease;
  const after = ctl.state === 'free' && lr && lr.finish && (lr.hand ? hp === lr.hand : simTime - lr.t < P.followThrough);   // hanging on the rim, or a layup's follow-through
  if (!(pd && pd.finish) && !after) return false;
  const a = plShoulder(pp, yaw), ax = hp.x - a.x, ay = hp.y - a.y, az = hp.z - a.z, L = Math.hypot(ax, ay, az) || 1;
  plArm.visible = true;
  plArm.position.set((a.x + hp.x) / 2, (a.y + hp.y) / 2, (a.z + hp.z) / 2);
  plArm.scale.set(1, L, 1); plArm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ax / L, ay / L, az / L));
  return true;
}
