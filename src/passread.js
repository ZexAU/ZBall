// passread.js (P2, switch P.passRead): A DEFENDER READS A PASS FROM WHAT HE CAN SEE.
//
// Before this, a defender went for a pass only once it had left the passer's hands, and then at once, with no time to see it go
// (research/I2-passing.md §1, I9-odds.md §1: "a defender does not go for a pass until it has left the hands"). A person on the
// sticks sees more and later than that: the passer square up to a man and bring the ball to his chest, and only a reaction later
// can his legs answer. So, for every bot defender (any of the five in 5v5, the man on the ball and the helper in 2v2):
//   1. A pass shows from the first frame of its wind-up (the passer turning to his man, the ball drawn in: requestPass, passTurn in
//      src/passing.js). A pass out of a shot shows only as it leaves the hands: until then it looks like a shot (M130).
//   2. He sees it his own reaction later, the same lag he has for a ball that comes loose (looseLag, src/dribble.js: his react plus
//      his IQ's read lag; the man a person plays, P.defReaction). Not a moment sooner, before or after the release.
//   3. Seen during the wind-up, he reads where it is going as a person would: thrown the usual way (fivePassFlight, src/five.js, the
//      speeds passTo throws with) at the man the passer has squared up to, who runs on as he is running. If his own body can be at the
//      ball before that man has it, and after the first P.defPassGrace s of its flight (the game's own rule for a pass), he goes there now,
//      before the ball has left the hands. One man a team goes (the soonest), as for a loose ball (M91). If the passer keeps the ball, the
//      read ends and he is back to what he was doing: a pass faked is a read that cost him.
//   4. Once it is in the air, the chase is the loose-ball chase it always was (fiveChase, rulesDefChase), from the moment he saw it.
// No dice: the same floor gives the same read. Nothing here gives a bot what a person could not see: a person defending sees the same
// wind-up on the screen and can go as early as his own hands. His body is his body: the actor and the run are the game's own
// (fiveActor, ownBodyStep), so a defender's own acceleration (P1, defOwnBody) reaches this read with no change here: passReadActor is the one place.
'use strict';

const PREAD = { t0: -9, seenAt: -9, team: null, at: -1, path: null, go: {}, said: {} };
const passReadOn = () => P.passRead > 0;
const PREAD_KINDS = ['chest', 'bounce', 'lob'];

// The pass being wound up this step, or null: a chest, bounce or lob pass to a team-mate, in a live game.
function passWinding() {
  const pd = ctl.pending;
  if (!pd || !PREAD_KINDS.includes(pd.kind) || pd.target !== 'mate' || !rules.on || rules.phase !== 'live' || !CTX.att || !CTX.off) return null;
  return pd;
}
// When the pass now winding up, or now in the air, first showed: { t0, team }, or null when there is none. The wind-up is noted every
// step it is seen; a pass in the air whose wind-up was not seen (out of a shot) showed at its release.
function passShown() {
  const pd = passWinding();
  if (pd) { const t0 = simTime - pd.t; if (Math.abs(t0 - PREAD.t0) > 1e-6) { PREAD.t0 = t0; PREAD.said = {}; } PREAD.seenAt = simTime; PREAD.team = CTX.att.team; return { t0, team: PREAD.team, pd }; }
  if (ctl.state !== 'free' || !PASS_SOURCES.includes(loose.src)) return null;
  const wound = PREAD.seenAt >= loose.t - 2 / P.hz && PREAD.t0 <= loose.t;   // the wind-up ran up to this release
  return { t0: wound ? PREAD.t0 : loose.t, team: wound ? PREAD.team : roles.pl, pd: null };
}
// Has defender p seen this pass yet? true for anybody when there is no pass, and for the passer's own side (their read is M145's).
function passSeen(p) {
  if (!passReadOn()) return true;
  const s = passShown();
  return !s || p.team === s.team || simTime - s.t0 >= looseLag(p);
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

// The pass as a defender reads it from the wind-up: the ball's path from its release (times from now), and when the receiver has it.
function passReadPath(pd) {
  const left = Math.max(0, (pd.wait || P.passWindup) - pd.t), b0 = playerBody.translation(), p = { x: b0.x + pl.vx * left, y: b0.y, z: b0.z + pl.vz * left };
  const at = t => ({ x: mate.x + (mate.vx || 0) * (t + left), z: mate.z + (mate.vz || 0) * (t + left) });
  const F = fivePassFlight(pd.kind === 'lob' ? 'lob' : 'chest', p, at);   // a bounce pass goes down the chest pass's line (as fivePassRead reads it)
  let tr = null;
  for (const s of F.s) { const w = at(s.t); if (s.y < 2.3 && Math.hypot(s.x - w.x, s.z - w.z) < P.mateCatch) { tr = s.t; break; } }
  if (tr === null) tr = F.s[F.s.length - 1].t;
  return { s: F.s.filter(s => s.t >= P.defPassGrace && s.t <= tr).map(s => ({ ...s, t: s.t + left })), deadAt: null, rimAt: null, left, tr };
}
// In the air (2v2's helper, who has no loose-ball chase of his own): the live ball's path from now, past the grace, until the receiver has it.
function passFlightPath() {
  const path = icPath(), tr = icIntercept(fiveActor(CTX.off), path), from = P.defPassGrace - (simTime - loose.t);
  return { s: path.s.filter(s => s.t >= from && (!tr || s.t <= tr.t)), deadAt: path.deadAt, rimAt: path.rimAt };
}

// Where bot defender p goes for the pass he has read: { x, z }, or null. Read once a step for every defender: the soonest goes.
// flight: also in the air (for a defender with no chase of his own then); else only while it is being wound up.
function passReadGo(p, flight = false) {
  if (!passReadOn() || p.ctrl !== 'bot' && p !== CTX.dfn) return null;
  const s = passShown();
  if (!s || p.team === s.team || (!s.pd && !flight) || !passSeen(p)) return null;
  if (PREAD.at !== simTime) {
    PREAD.at = simTime; PREAD.go = {};
    const path = s.pd ? passReadPath(s.pd) : passFlightPath();
    let best = null;
    for (const q of players) {
      if (q.team === s.team || !playerOn(q) || !passSeen(q) || (q === CTX.dfn && (def.ghost || !def.on || def.input))) continue;
      const hit = path.s.length ? icIntercept(passReadActor(q), path) : null;
      if (hit && (!best || hit.t < best.hit.t)) best = { q, hit };
    }
    if (best) PREAD.go[best.q.id] = best.hit;
  }
  const g = PREAD.go[p.id]; if (!g) return null;
  if (!PREAD.said[p.id]) { PREAD.said[p.id] = true; log('DEFEND', p.name + ' reads the pass ' + (s.pd ? 'from ' + CTX.att.name + "'s wind-up, " + (simTime - s.t0).toFixed(2) + ' s after it began' : 'in the air') + ': goes for the lane, hands on it in ' + g.t.toFixed(2) + ' s'); }
  p.goesT = simTime;
  return botInBounds(g.x, g.z);
}
