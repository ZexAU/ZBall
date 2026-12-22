// shotphys.js: P5, switch shotPhys. A jump shot, set shot, free throw and layup with no make roll.
'use strict';
/* With shotPhys on, nothing works out a chance and nothing rolls one. The shot is solved for the perfect flight (the rim
   centre, a hair long: shotAimDepth, the same solver as always, shotVelocity), and then the shooter's own release puts real
   errors into that flight. The ball flies them, and the rim, board and net decide, as a dunk already does (dunkPhysics).

   The errors, every one a slider, each from something the player can see or did:
   1. TIMING (jump shots, set shots, free throws). How far the release was from the centre of the green, in seconds, makes
      the release speed wrong by that much: late is too hard (long), early too soft (short). shotPhysTimeSpeed is the share
      of speed lost or gained per second off. Its size is a choice of how the meter maps onto a measured body: a competent
      shooter's release at the edge of his green is one standard deviation of a real shooter's own release speed off
      (0.089 m/s of 8.71 m/s on threes, 1.0%: Slegers, Lee & Wong 2021); the green's half width at 75 is 36 ms, so 0.28 per s.
      The shooter's range rating sets how precise he is: the same factor that widens his green (shotmodel.js greenWindow,
      without the contest) divides his error.
   2. THE HAND IN THE WAY (every shot but a dunk). A shooter with a hand in front of him shoots over it: his release angle
      goes up by shotPhysContestArc degrees at a full contest, and he still aims at the rim (the solver reaches the same
      point with the steeper arc), so the hand alone never makes a shot shorter or longer. He is rushed: his timing error
      goes 1 + shotPhysContestSpread x contest times further into the ball (tight threes have 56% more variance in depth than
      open ones, about 25% more spread: Daly-Grafstein & Bornn 2019, read as CI7 fix 4 says), and the ball is pushed away from the hand's side by shotPhysContestSide degrees.
      So a hand only ever makes a mistimed release worse. How much hand there is comes from shotHandInWay() below: today it
      reads the game's contest number at the release (defender.js defContest). P4 (contestHand) makes the contest the real
      hand; it feeds this same function, and nothing else here needs to change.
   3. A LAYUP has no meter: the game times its release at the top of the finish. Under a hand the finisher lets go sooner
      than he would: shotPhysLayupRush seconds at a full contest (contested shots are let go faster: 79 ms in van Maarseveen
      & Oudejans 2018, the one lab number for a contest against no contest), and that early release is an early release
      like any other (shotPhysTimeSpeed, rushed by the spread, divided by his close rating's precision): soft and short.
   4. MOVING. A body's own speed goes into the ball unless the shooter takes it out. A moving shot (split mode, started
      after the gather window) keeps shotPhysDriftCarry of the drift in the ball; a layup keeps shotPhysLayupCarry of its
      whole run in (and of a fall, on an alley-oop lay-in), divided by the close rating's precision: a better finisher
      takes more of it out.
   The same for people and bots: a bot's meter timing is its own drawn hold (bot.js startShot, as before), and from there
   it is the same release and the same ball. No Math.random here. */

// How precise a shooter is with this rating: 1 at competent (75), more above, less below. The green's own width factor.
function shotPhysPrecision(rating) { return Math.max(0.05, greenWindow(1, rating, 0, P)); }

// THE HAND IN THE WAY: the hook P4's hand feeds. in: from (the release point), H (the hoop). out: { c, arc, side } with c 0..1
// (how much of the ball's line the hand takes), arc the angle (rad) the shooter lifts the ball by, side the angle (rad) it is
// pushed by, + to the shooter's left. arc is solved for (shotVelocity's lift): the ball still goes to the aim, only steeper. Today c is the contest number at this release (shotContest, defender.js defContest) and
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

/* A SHOOTER ALLOWS FOR HIS OWN MOVEMENT (round 3, job 6a, switch shotAllow; CJ, 22 Dec: "jump in a direction, hold the stick to shoot, green it,
   it'll fall short almost every time"). Point 4 above left shotPhysDriftCarry of the drift in the ball of a shot started in the air: a green
   going away from the ring landed 35 cm short, across it 60 cm wide, toward it 90 cm long, however well it was timed. A shooter sees where he
   is going, as a passer does (his pass is solved with his run in it), so with the switch on the ball is solved for the ring from the moving
   body and nothing is left over. What moving costs him is precision: his timing error goes 1 + shotMoveSpread x drift (m/s) times as far
   into the ball, early or late alike, in every jump shot he takes on the move. A layup's run (shotPhysLayupCarry) is not touched. */
const shotAllowOn = () => P.shotAllow > 0;
// The perfect aim for a jump shot, set shot or free throw, with the errors of this release in aim.phys (read by shotPhysRelease).
function physShotAim(from) {
  const ns = nextShot; nextShot = null;
  const H = goalFor(from.x), feet = shotFeet(), rr = shotRangeRating(pl, feet, H);
  const dx = H.x - from.x, dz = H.z - from.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
  const prec = shotPhysPrecision(rr.rating), tErr = ns && ns.off !== undefined ? ns.off : 0;   // s from the green's centre, + late
  if (ns && ns.off !== undefined) shotFeelAdd(typeof CTX !== 'undefined' && CTX.att ? CTX.att.id : 'home1', tErr);   // he feels how his own release came out
  const meter = ns && ns.meter ? ns.meter : { result: 'green', bad: 0 };
  const hand = shotHandInWay(from, H);
  const drift = shotAllowOn() && !pl.grounded ? Math.hypot(pl.vx, pl.vz) : 0;   // 6a: he allows for it: none of it stays in the ball
  const carry = !shotAllowOn() && ns && ns.drift ? P.shotPhysDriftCarry : 0;
  const spread = (1 + P.shotPhysContestSpread * hand.c) * (1 + P.shotMoveSpread * drift);   // 6a: and the harder he moves, the further the same mistimed release goes wrong. Under a hand the same mistimed release goes further wrong
  const phys = { speed: P.shotPhysTimeSpeed * tErr / prec * spread, arc: hand.arc, side: hand.side, carry: carry ? { x: pl.vx * carry, y: 0, z: pl.vz * carry } : null,
    tErr, prec, contest: hand.c, rating: rr.rating, range: rr.range };
  const why = [];
  if (Math.abs(tErr) > 0.0005) why.push((tErr > 0 ? 'late ' : 'early ') + Math.round(Math.abs(tErr) * 1000) + ' ms');
  if (hand.c > 0.02) why.push('hand ' + hand.c.toFixed(2));
  if (carry || drift > 0.3) why.push('drift ' + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s');
  shotCall = { p: null, timing: meter.result === 'green' ? 'Green' : meter.result === 'early' ? 'Early' : meter.result === 'late' ? 'Late' : 'Shot', why: why.length ? ' · ' + why.join(' · ') : '', result: null, until: Infinity };
  log('SHOT', 'By physics (no roll, the rim decides), ' + (rr.three ? 'three' : rr.range) + ' from ' + rr.d.toFixed(1) + ' m: released ' + (tErr >= 0 ? '+' : '') + Math.round(tErr * 1000) + ' ms from the green centre, ' + rr.range + ' rating ' + rr.rating + ' (precision x' + prec.toFixed(2) + ')' + (hand.c > 0 ? ' x' + spread.toFixed(2) + ' rushed' : '') + (drift > 0.3 ? ', moving ' + drift.toFixed(2) + ' m/s (allowed for)' : '') + ' = speed ' + (phys.speed >= 0 ? '+' : '') + (phys.speed * 100).toFixed(1) + '%' + (hand.c > 0 ? ', hand in the way ' + hand.c.toFixed(2) + ': arc +' + (hand.arc * 180 / Math.PI).toFixed(1) + '°, ' + (hand.side * 180 / Math.PI).toFixed(1) + '° aside' : '') + (carry ? ', moving shot keeps ' + Math.round(carry * 100) + '% of ' + Math.hypot(pl.vx, pl.vz).toFixed(2) + ' m/s drift' : ''));
  return { x: H.x + ux * P.shotAimDepth, y: H.y, z: H.z + uz * P.shotAimDepth, long: P.shotAimDepth, side: 0, h: H, phys };
}

// A layup with no roll: the perfect aim, the hand in the way, and the run the finisher could not take out of the ball.
// f: the finish plan (finishing.js): f.speed over the floor at take-off, f.fall a fall at the catch (alley-oop), f.ux/uz the way in.
function physLayupAim(from, f, rating) {
  const H = f.H, dx = H.x - from.x, dz = H.z - from.z, d = Math.hypot(dx, dz), ux = d > 1e-3 ? dx / d : f.ux, uz = d > 1e-3 ? dz / d : f.uz;
  const prec = shotPhysPrecision(rating), hand = shotHandInWay(from, H);
  const run = Math.max(0, f.speed || 0), k = P.shotPhysLayupCarry / prec, fall = Math.max(0, f.fall || 0);
  const carry = { x: f.ux * run * k, y: -fall * k, z: f.uz * run * k };
  const tErr = -P.shotPhysLayupRush * hand.c, spread = 1 + P.shotPhysContestSpread * hand.c;   // rushed: let go early, s
  const phys = { speed: P.shotPhysTimeSpeed * tErr / prec * spread, arc: hand.arc, side: hand.side, carry: run > 0 || fall > 0 ? carry : null, tErr, prec, contest: hand.c, rating, range: 'close' };
  return { x: H.x + ux * P.shotAimDepth, y: H.y, z: H.z + uz * P.shotAimDepth, long: P.shotAimDepth, side: 0, h: H, phys };
}

// The release with its errors: v is the perfect release (shotVelocity), e the errors from physShotAim or physLayupAim.
// A BODY'S RANGE: how many times further a mistimed release goes wrong when the shot needs a release speed of v m/s. Up to
// shotPhysFormSpeed a jump shot keeps its form, and its precision does not change with distance (a real shooter's own release
// speed varies about as much on threes as on free throws: Slegers, Lee & Wong 2021). Past it he can only reach the speed by
// putting more of his body into it (released sooner, before the top of the jump, more jump and elbow: Okazaki & Rodacki 2012,
// where going from 4.6 to 6.4 m raised the release speed 20% and its spread 24% and took accuracy from 62% to 37%), so the
// error grows: x(1 + shotPhysFormFall x the share over). shotPhysFormSpeed 9.0 m/s is the measured three's release speed (8.71
// m/s) plus two players' standard deviations (0.14 m/s): about the fastest shot-form release that was measured. The fall-off's
// size is a choice: no study measured precision past the three. Pure.
function shotPhysForm(v) { const f = P.shotPhysFormSpeed > 0 ? Math.max(0, v / P.shotPhysFormSpeed - 1) : 0; return 1 + P.shotPhysFormFall * f; }

// v was solved with the lift (e.arc) already. Speed error (times the body's range at this speed), heading turned, then the carried
// body speed added. Pure.
function shotPhysRelease(v, e) {
  if (!e) return v;
  const vh = Math.hypot(v.x, v.z) || 1e-6, s0 = Math.hypot(vh, v.y), form = shotPhysForm(s0), s = s0 * (1 + e.speed * form), th = Math.atan2(v.y, vh);
  e.form = form;
  const hd = Math.atan2(v.x, v.z) + e.side, h = s * Math.cos(th);
  const out = { x: Math.sin(hd) * h, y: s * Math.sin(th), z: Math.cos(hd) * h };
  if (e.carry) { out.x += e.carry.x; out.y += e.carry.y; out.z += e.carry.z; }
  return out;
}

/* A BOT'S OWN GUESS (bot.js shotValue, fiveShotOf, the finish read): with shotPhys on, a bot judges a shot by what the ball
   will do, from what it can see, instead of the old make chance. What it knows: the distance, the hand it sees (its contest,
   read through its IQ as before), its own range rating and how steady its own hands are (its timing spread, through its
   self-knowledge IQ, as before). A release speed off by a share e lands about 2 x D x e long or short; the rim takes a ball
   that lands within shotPhysBotTol of the aim (0.22 m: the short edge of the make window, measured from 4.5 to 8.5 m
   straight on and in the corner by tools/shot-phys.js, section 1, rating 75). So the share of its own releases that go in
   is the share of a normal spread (its timing spread, through the same slope, precision and rush as the real ball) inside
   that window. No dice: a guess, worked out the same way every time. sd: s, its timing spread around the green's centre. */
function physShotGuess(dist, c, rating, sd) {
  const prec = shotPhysPrecision(rating), spread = 1 + P.shotPhysContestSpread * Math.max(0, Math.min(1, c || 0));
  const sDepth = 2 * Math.max(0.5, dist) * P.shotPhysTimeSpeed * Math.max(0.001, sd) * spread / prec * shotPhysForm(physShotSpeed(dist));
  const ph = z => 0.5 * (1 + botErf(z / Math.SQRT2));   // the rim takes less long than short (shotPhysBotTolLong)
  return Math.max(0.01, Math.min(0.99, ph(P.shotPhysBotTolLong / sDepth) - ph(-P.shotPhysBotTol / sDepth)));
}
/* HOW HIS RELEASES HAVE BEEN COMING OUT (CP5 second check): a shooter knows his own hands from his own shots, not from the
   number he aims for. Every jump shot's real timing error (s from the green's centre) is kept by shooter, and his guess reads the
   spread of those, started from what he aims for (its weight: shotPhysFeelPrior shots). The bots' measured hold spread in games
   is 0.048 s against the 0.03 s they aim with (seeds 1-4, 5v5), so the aim alone overrates a green. shotPhysBotHope: a shooter
   believes his spread a little smaller than it is (players lean to "it's going in", D1); its size is a choice. No dice. */
const SHOT_FEEL = new Map();
function shotFeelAdd(id, e) { const f = SHOT_FEEL.get(id) || { n: 0, ss: 0 }; f.n++; f.ss += e * e; SHOT_FEEL.set(id, f); }
function shotFeltSd(id, sd0, hope = P.shotPhysBotHope) {   // hope 0: as somebody else sees his releases (defShotOf, src/offdef.js)
  const f = SHOT_FEEL.get(id), n0 = Math.max(0, P.shotPhysFeelPrior);
  const sd = f && f.n ? Math.sqrt((n0 * sd0 * sd0 + f.ss) / (n0 + f.n)) : sd0;
  return sd * (1 - Math.max(0, Math.min(0.9, hope)));
}
// A layup's guess: its error is fixed (the run it keeps, the rush a hand makes), so it is in when that error is inside the window,
// read with the bot's uncertainty about where the hand will be (shotPhysBotTol / 4 either way).
function physLayupGuess(dist, c, rating, speed) {
  const prec = shotPhysPrecision(rating), cc = Math.max(0, Math.min(1, c || 0)), spread = 1 + P.shotPhysContestSpread * cc;
  const err = 2 * Math.max(0.5, dist) * P.shotPhysTimeSpeed * P.shotPhysLayupRush * cc * spread / prec + Math.max(0, speed || 0) * P.shotPhysLayupCarry / prec * 0.35;   // the run's share over a 0.35 s flight
  const s = P.shotPhysBotTol / 4, z = (P.shotPhysBotTol - err) / s;
  return Math.max(0.01, Math.min(0.99, 0.5 * (1 + botErf(z / Math.SQRT2))));
}

// The release speed a jump shot from dist m needs (the game's own solver, from a 3.35 m release straight on), for the bots' guess:
// worked out once per 0.25 m and kept.
const PHYS_SPEED = new Map();
function physShotSpeed(dist) {
  const k = Math.round(Math.max(0.5, Math.min(30, dist)) * 4) / 4;
  let v = PHYS_SPEED.get(k);
  if (v === undefined) { const H = HOOPS[0]; v = shotVelocity({ x: H.x - H.s * k, y: 3.35, z: H.z }, { x: H.x + H.s * P.shotAimDepth, y: H.y, z: H.z }, { x: 0, y: 0, z: 0 }).speed; PHYS_SPEED.set(k, v); }
  return v;
}
