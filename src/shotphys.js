// shotphys.js: P5, switch shotPhys. A jump shot, set shot, free throw and layup with no make roll.
'use strict';
/* With shotPhys on, nothing works out a chance and nothing rolls one. The shot is solved for the perfect flight (the rim
   centre, a hair long: shotAimDepth, the same solver as always, shotVelocity), and then the shooter's own release puts real
   errors into that flight. The ball flies them, and the rim, board and net decide, as a dunk already does (dunkPhysics).

   The errors, every one a slider, each from something the player can see or did:
   1. TIMING (jump shots, set shots, free throws). How far the release was from the centre of the green, in seconds, makes
      the release speed wrong by that much: late is too hard (long), early too soft (short). shotPhysTimeSpeed is the share
      of speed lost or gained per second off. The shooter's range rating sets how precise he is: the same factor that widens
      his green (shotmodel.js greenWindow, without the contest) divides his error. So the green on the meter shows where his
      release still goes in, and a better shooter's late release is less late in the ball.
   2. THE HAND IN THE WAY (every shot but a dunk). A shooter with a hand in front of him lifts the ball over it: the release
      angle goes up by shotPhysContestArc degrees at a full contest, at the same speed, so the ball lands shorter and comes in
      steeper (what tracked NBA threes do under a hand: Daly-Grafstein & Bornn 2019), and it is pushed away from the hand's
      side by shotPhysContestSide degrees. And he is rushed: his timing error goes 1 + shotPhysContestSpread x contest times
      further into the ball (tight threes spread 56% more in depth than open ones, the same paper). The lifted arc
      still shortens a late release, so a little late under a hand can drop in: the ball does what it does. How much hand there is comes from shotHandInWay() below: today it reads the game's
      contest number at the release (defender.js defContest). P4 (contestHand) makes the contest the real hand; it feeds this
      same function, and nothing else here needs to change.
   3. MOVING (a moving shot, and a layup or finish). A body's own speed goes into the ball unless the shooter takes it out.
      A moving shot (split mode, started after the gather window) keeps shotPhysDriftCarry of the drift in the ball; a layup
      keeps shotPhysLayupCarry of the run over layupSpeedFree (and of a fall, on an alley-oop lay-in), divided by the close
      rating's precision.
   The same for people and bots: a bot's meter timing is its own drawn hold (bot.js startShot, as before), and from there
   it is the same release and the same ball. No Math.random here. */

// How precise a shooter is with this rating: 1 at competent (75), more above, less below. The green's own width factor.
function shotPhysPrecision(rating) { return Math.max(0.05, greenWindow(1, rating, 0, P)); }

// THE HAND IN THE WAY: the hook P4's hand feeds. in: from (the release point), H (the hoop). out: { c, arc, side } with c 0..1
// (how much of the ball's line the hand takes), arc the angle (rad) the shooter lifts the ball by, side the angle (rad) it is
// pushed by, + to the shooter's left. Today c is the contest number at this release (shotContest, defender.js defContest) and
// the side is the side of the line to the basket the contesting man stands on (shotContestAt).
function shotHandInWay(from, H) {
  const c = Math.max(0, Math.min(1, shotContest || 0));
  if (c <= 0) return { c: 0, arc: 0, side: 0 };
  let sgn = 0;
  if (shotContestAt) {
    const hx = H.x - from.x, hz = H.z - from.z, mx = shotContestAt.x - from.x, mz = shotContestAt.z - from.z;
    const cross = hx * mz - hz * mx;            // > 0: the man stands to the shooter's left of the line to the rim
    sgn = Math.abs(cross) < 1e-6 ? 0 : cross > 0 ? -1 : 1;   // pushed away from him
  }
  return { c, arc: c * P.shotPhysContestArc * Math.PI / 180, side: sgn * c * P.shotPhysContestSide * Math.PI / 180 };
}

// The perfect aim for a jump shot, set shot or free throw, with the errors of this release in aim.phys (read by shotPhysRelease).
function physShotAim(from) {
  const ns = nextShot; nextShot = null;
  const H = goalFor(from.x), feet = shotFeet(), rr = shotRangeRating(pl, feet, H);
  const dx = H.x - from.x, dz = H.z - from.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const prec = shotPhysPrecision(rr.rating), tErr = ns && ns.off !== undefined ? ns.off : 0;   // s from the green's centre, + late
  const meter = ns && ns.meter ? ns.meter : { result: 'green', bad: 0 };
  const hand = shotHandInWay(from, H);
  const carry = ns && ns.drift ? P.shotPhysDriftCarry : 0;
  const spread = 1 + P.shotPhysContestSpread * hand.c;   // under a hand the same mistimed release goes further wrong
  const phys = { speed: P.shotPhysTimeSpeed * tErr / prec * spread, arc: hand.arc, side: hand.side, carry: carry ? { x: pl.vx * carry, y: 0, z: pl.vz * carry } : null,
    tErr, prec, contest: hand.c, rating: rr.rating, range: rr.range };
  const why = [];
  if (Math.abs(tErr) > 0.0005) why.push((tErr > 0 ? 'late ' : 'early ') + Math.round(Math.abs(tErr) * 1000) + ' ms');
  if (hand.c > 0.02) why.push('hand ' + hand.c.toFixed(2));
  if (carry) why.push('drift ' + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s');
  shotCall = { p: null, timing: meter.result === 'green' ? 'Green' : meter.result === 'early' ? 'Early' : meter.result === 'late' ? 'Late' : 'Shot', why: why.length ? ' · ' + why.join(' · ') : '', result: null, until: Infinity };
  log('SHOT', 'By physics (no roll, the rim decides), ' + (rr.three ? 'three' : rr.range) + ' from ' + rr.d.toFixed(1) + ' m: released ' + (tErr >= 0 ? '+' : '') + Math.round(tErr * 1000) + ' ms from the green centre, ' + rr.range + ' rating ' + rr.rating + ' (precision x' + prec.toFixed(2) + ')' + (hand.c > 0 ? ' x' + spread.toFixed(2) + ' rushed' : '') + ' = speed ' + (phys.speed >= 0 ? '+' : '') + (phys.speed * 100).toFixed(1) + '%' + (hand.c > 0 ? ', hand in the way ' + hand.c.toFixed(2) + ': arc +' + (hand.arc * 180 / Math.PI).toFixed(1) + '°, ' + (hand.side * 180 / Math.PI).toFixed(1) + '° aside' : '') + (carry ? ', moving shot keeps ' + Math.round(carry * 100) + '% of ' + Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s drift' : ''));
  return { x: H.x + ux * P.shotAimDepth, y: H.y, z: H.z + uz * P.shotAimDepth, long: P.shotAimDepth, side: 0, h: H, phys };
}

// A layup with no roll: the perfect aim, the hand in the way, and the run the finisher could not take out of the ball.
// f: the finish plan (finishing.js): f.speed over the floor at take-off, f.fall a fall at the catch (alley-oop), f.ux/uz the way in.
function physLayupAim(from, f, rating) {
  const H = f.H, dx = H.x - from.x, dz = H.z - from.z, d = Math.hypot(dx, dz), ux = d > 1e-3 ? dx / d : f.ux, uz = d > 1e-3 ? dz / d : f.uz;
  const prec = shotPhysPrecision(rating), hand = shotHandInWay(from, H);
  const over = Math.max(0, (f.speed || 0) - P.layupSpeedFree), k = P.shotPhysLayupCarry / prec;
  const carry = { x: f.ux * over * k, y: -Math.max(0, f.fall || 0) * k, z: f.uz * over * k };
  const phys = { speed: 0, arc: hand.arc, side: hand.side, carry: over > 0 || f.fall > 0 ? carry : null, tErr: 0, prec, contest: hand.c, rating, range: 'close' };
  return { x: H.x + ux * P.shotAimDepth, y: H.y, z: H.z + uz * P.shotAimDepth, long: P.shotAimDepth, side: 0, h: H, phys };
}

// The release with its errors: v is the perfect release (shotVelocity), e the errors from physShotAim or physLayupAim.
// Speed scaled, the angle lifted at the same speed, the heading turned, then the carried body speed added. Pure.
function shotPhysRelease(v, e) {
  if (!e) return v;
  const vh = Math.hypot(v.x, v.z) || 1e-6, s = Math.hypot(vh, v.y) * (1 + e.speed), th = Math.atan2(v.y, vh) + e.arc;
  const hd = Math.atan2(v.x, v.z) + e.side, h = s * Math.cos(th);
  const out = { x: Math.sin(hd) * h, y: s * Math.sin(th), z: Math.cos(hd) * h };
  if (e.carry) { out.x += e.carry.x; out.y += e.carry.y; out.z += e.carry.z; }
  return out;
}
