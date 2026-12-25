// bot.js: 1v1 bots (issue #6) on a first, small version of the bot framework (issue #5). A bot plays through the pad:
// offence() and defence() return exactly what a pad reports ({ x, y, sprint, protect, jump, rs, ... }), so it can only
// do what a person can, and its shots go through the same meter, contest and shot model (design principle 1).
//
// OFFENCE. About ten times a second the bot looks at the floor (perception, as of its reaction time ago for the
// defender) and scores what it could do as a weighted sum of named factors (docs/ai-architecture.md, section 3):
//   shoot   expected points of a shot from here: the shot model's make chance with the contest it expects, times
//           its chance of hitting the green with its timing spread, times 2 or 3; plus shot clock urgency
//   drive   expected points of a finish at the rim, scaled by how open the lane is and how far it is
//   attack  go to a spot that gives a better shot (a step away from the defender, or into its range)
//   reset   back out behind the arc to start again (when stuck close in with the lane shut)
// The best one wins, with a little hysteresis so it doesn't flicker. Every change of mind is logged under BOT with
// the top options, their scores and the factors behind the winner.
// Shooting: the right stick is held for the green's centre plus a timing error from the bot's rating (timingSd),
// so misses come from the grade like a person's. Near the rim it lays it up (stick, no R2) or dunks (R2 + stick).
//
// DEFENCE. Stand between the ball and the basket like the built-in defender: the guard spot of the handler as seen
// its reaction time ago, slide there with the stick, and press Cross to jump at a shot started within block range.
// Contests, blocks and pokes are the game's (src/defender.js) once its body is there.
'use strict';

const BOT_NEUTRAL = Object.freeze({ x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: { x: 0, y: 0, m: 0 } });
// Tendencies: the weights on each option's factors. 'balanced' is the default; more can come with issue #10.
// A tuned profile (src/botprofiles.js, docs/bot-tuning.md) can replace them and the decision values below.
// M7: could the body the bot drives dunk from here? The same test as a human's R2 in finishFor (src/finishing.js 36 and 44 to 47): the take-off
// window exists and its far edge is no more than a run-in and the gather away. No defender counts. Read-only (dunkWindow is pure).
function botBodyCanDunk() {
  if (!P.finishOn || !pl.grounded || ctl.pending || (ctl.state !== 'held' && ctl.state !== 'dribble')) return false;   // finishFor's own first line (M9): no finish at all from here
  const a = approach(), w = dunkWindowFor(a), left = a.rimDist - finishGatherTravel(a);
  return w.ok && left - w.far <= Math.max(0, a.closing) * P.finRunIn + finStretch(a);
}
// M44 (botFinishAsk on): the game's own finish check (src/finishing.js finishFor) for a press now, with R2 held or not: what the shot
// stick would give a person standing where the bot is. A bot taps for a layup or dunk only when this says it will get one.
// M77 FATIGUE (src/fatigue.js): a bot reads its own bar and maximum. A sprint that would stack a deep drain (the last one was
// recent, or the bar has not been back up since) costs maximum; a smart bot lets go of it once its bar is under
// fatDeep + fatBotRation x its IQ share, unless the play is worth it (a loose ball, transition) or a shot or finish is under
// way (R2 is the dunk's button). A low-IQ bot's line sits at the deep mark itself, so it spends freely. Nothing else stops a sprint.
function botTired(bot, o, p) {
  if (!o || !o.sprint || !fatigueOn() || !p || !p.fat || bot.shot || ctl.pending) return o;
  const F = p.fat, iq = Math.max(0, Math.min(1, ((bot.iq && bot.iq.overall) ?? 100) / 100));
  const stack = !F.armed || simTime - F.deepAt < P.fatWindow, line = P.fatDeep + P.fatBotRation * iq;
  const worth = ctl.state === 'free' || (typeof transitionNow === 'function' && transitionNow());
  const rest = stack && F.s < line && !worth;
  if (rest !== !!bot.fatRest) { bot.fatRest = rest; log('BOT', bot.name + (rest ? ': saves its legs, no sprint (bar ' + F.s.toFixed(2) + ' under ' + line.toFixed(2) + ', a deep drain now would cost maximum ' + F.c.toFixed(2) + ')' : ': sprints again')); }
  if (rest) bot.fatSaved = (bot.fatSaved || 0) + 1;
  return rest ? { ...o, sprint: false } : o;
}
// M77: a bot on the ball with over half a bar adds this to a drive when its man is tired (his penalty share, 0 to 1), x its IQ share.
function botTiredTarget(bot) {
  if (!fatigueOn() || !(P.fatBotTarget > 0)) return 0;
  const me = CTX.att, man = CTX.dfn;
  if (!me || !man || !me.fat || !man.fat || me.fat.s < P.fatPenalty || !def.on) return 0;
  const iq = Math.max(0, Math.min(1, ((bot.iq && bot.iq.overall) ?? 100) / 100));
  return P.fatBotTarget * iq * fatShare(man);
}
function botFinishFor(sprint) {
  // M50: a copy, not a write into frameInput: the pad object can be the frozen BOT_NEUTRAL (returned while ctl.pending or a dead ball), and
  // writing into it threw (found with dunkPhysics on, 2v2 seed 5); the values finishFor reads are the same as before.
  const fi = frameInput; frameInput = Object.assign({}, fi, { sprint: !!sprint });
  try { return finishFor(); } finally { frameInput = fi; }
}
const BOT_STYLES = {
  balanced: { shoot: 1, drive: 1, three: 1, attack: 1, patience: 1 },
  gunner:   { shoot: 1.25, drive: 0.85, three: 1.2, attack: 1, patience: 0.7 },
  slasher:  { shoot: 0.85, drive: 1.3, three: 0.8, attack: 1, patience: 1 },
};
// A point kept inside the lines by P.botLineRoom (rules on; in half court the half-court line counts too), so a bot
// chasing a loose ball stops at the line instead of stepping out with it.
function botInBounds(x, z) {
  if (!rules.on) return { x, z };
  const m = P.botLineRoom, lo = rules.mode === 'half' ? m : -COURT_X + m;
  return { x: Math.max(lo, Math.min(COURT_X - m, x)), z: Math.max(-COURT_Z + m, Math.min(COURT_Z - m, z)) };
}
// DECISION VALUES: every number the bot decides with, by name, so the tuner (tools/tune-bots.js) can learn them and a
// profile can carry them. These defaults are the hand-tuned bot; a profile's `k` overrides any of them.
const BOT_PARAMS = Object.freeze({
  hysteresis: 0.06,        // the current choice keeps winning unless another beats it by this much
  urgentClock: 2.5, urgentBonus: 1.5,   // shot clock under this (as it feels it): shooting gets this bonus
  lateClock: 5, lateBonus: 0.4,         // ... under this: this bonus
  moveSpeed: 2.5, moveShot: 0.6,        // faster than this (m/s) outside layup range: a shot is worth this share
  planBonus: 0.2, planMiss: 0.8,        // a shot the plan went looking for counts 1 + this (less over a hand, with shot IQ), another kind this
  smotherDist: 0.75, smother: 0.35,     // a defender this close at the release (m): a jumper is worth this share
  longTwoDist: 5.2, longTwoClock: 6, longTwo: 0.8,   // a two from past this (m) with time left is worth this share
  deepDist: 7.6, deepCost: 0,           // a shot from past this (m) costs this much per m further (0: none, the hand-tuned bot)
  driveBase: 0.45, driveLane: 0.55,     // a drive's finish value: base share plus this much more with an open lane
  driveFar: 0.04, driveTight: 0.25,     // a drive costs this per m past 3 m, and this with the defender tight in front
  driveCommit: 0.45, driveCommitTime: 1.0, drivePlanned: 0.35,   // a drive under way keeps this bonus this long; a planned one this
  attackBase: 0.55, attackEarly: 0.45,  // attack a spot: worth this, plus this more early in the shot clock
  attackStuck: 0.3, attackStuckTime: 2.5, attackClose: 0.1,      // stuck attacking this long costs this; a defender in its face adds this
  passBase: 0.75, passTight: 0.35, passLate: 0.6,   // pass to the teammate: worth this, plus this when guarded tight, minus this late
  resetBase: 0.75, resetLate: 0.4,      // back it out: worth this, times this late in the clock
  mixThree: 0.42, mixMid: 0.25, mixRim: 0.33,   // which shot an attack goes looking for (before ratings and style)
  protectDist: 1.25,       // m: protects the dribble (L2) with the defender this close
  contestLead: 0.7,        // m nearer than now it expects the defender to be at the release
  blockLoss: 0.35,         // a shot it expects to be blocked also costs this much (expected points): the ball is lost, not just missed
  blockLead: 0.3,          // m nearer than now (from the release point) it expects the defender to be at the release, on top of a closeout it sees
  blockMargin: 0.04,       // m: the path passing this far clear of the hand still counts partly as a block (the read is not exact)
  dunkRating: 70,          // dunk rating (as it reads its own) it needs before it tries dunks
  blockReach: 1,           // jumps at shots started within this share of the block range
});
// World direction -> left stick (x right, y forward), relative to the camera like a person's stick.
function botStick(wx, wz, k = 1) {
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y);
  return l > 1e-9 ? { x: x / l * k, y: y / l * k } : { x: 0, y: 0 };
}
// M56: the point to head for on the way to (gx, gz) from p, past the shoulder of the nearest other body on the floor that stands within
// R of the straight line ahead (on the side it already sits); the goal itself when nobody is in the way. Every body counts: the
// on-ball defender, the 2v2 seats, 5v5's extra seats.
function botBodiesOther() {
  const out = [];
  for (const q of players) {
    if (!playerOn(q) || q === CTX.att) continue;
    const t = q === CTX.dfn ? defBody.translation() : (q.role === 'help' || q.role === 'spot') ? q.h : q === CTX.off ? { x: mate.x, z: mate.z } : q.body ? q.body.translation() : null;
    if (t) out.push({ x: t.x, z: t.z });
  }
  // M71: the basket supports behind the baselines (src/hoop.js: the padded base, 1.0 m square, 1.6 m behind each board), which a
  // throw-in's inbounder on the baseline has to walk round. M115 (hoopBack): nothing stands there any more
  if (P.liveRestarts > 0 && !(P.hoopBack > 0)) for (const h of HOOPS) out.push({ x: h.boardX + h.s * 1.6, z: 0, r: 1.05 });   // M80: its own size: the base's corner (0.71 m from its centre) plus a body (0.3 m)
  return out;
}
function botRoundBodies(p, gx, gz, R = 0.8) {
  const ax = gx - p.x, az = gz - p.z, L = Math.hypot(ax, az); if (L < 1e-6) return { x: gx, z: gz };
  const ux = ax / L, uz = az / L;
  let best = null;
  for (const o of botBodiesOther()) {
    const ox = o.x - p.x, oz = o.z - p.z, al = ox * ux + oz * uz, sd = ox * uz - oz * ux;
    if (al <= 0 || al >= L || Math.abs(sd) >= (o.r || R)) continue;   // behind, past the ball, or off the line
    if (!best || al < best.al) best = { o, al, sd };
  }
  if (!best) return { x: gx, z: gz };
  // past its shoulder on the side it already sits, unless another body stands on the way there (two bodies side by side: 5v5's
  // corner seats); then the other side, and if both are taken the side whose way is less crowded (M71)
  const B = botBodiesOther(), Rb = best.o.r || R, side = s => ({ x: best.o.x + uz * s * Rb * 1.2, z: best.o.z - ux * s * Rb * 1.2 });
  const crowd = A => { let n = 0; for (const o of B) { if (o === best.o) continue; const vx = A.x - p.x, vz = A.z - p.z, L2 = vx * vx + vz * vz || 1, k = Math.max(0, Math.min(1, ((o.x - p.x) * vx + (o.z - p.z) * vz) / L2)), dx = p.x + vx * k - o.x, dz = p.z + vz * k - o.z; if (dx * dx + dz * dz < R * R) n++; } return n; };
  const s0 = best.sd >= 0 ? -1 : 1, a0 = side(s0), a1 = side(-s0);
  return !(P.liveRestarts > 0) || best.o.r || crowd(a0) <= crowd(a1) ? a0 : a1;   // (with liveRestarts off: the near side, as M56; round a basket support always the near side: the far one is through it, M80)
}
/* Bodies run ahead a step (bounceDies, aheadOf). guardStep: the guard g to his place, between the ball (x, z) and the rim H, P.defGuard off, or to `go`; he changes his way no faster than a body brakes. legsStep: the handler's
   own legs: a sharp turn at speed is braking steps and a plant foot (L.cut), else braking and curves are limited (src/movereal.js). */
function bodyStops(g, x, z) { const ox = g.x - x, oz = g.z - z, o = Math.hypot(ox, oz) || 1e-6; if (o < DEF_GAP) { g.x = x + ox / o * DEF_GAP; g.z = z + oz / o * DEF_GAP; const into = g.vx * ox / o + g.vz * oz / o; if (into < 0) { g.vx -= into * ox / o; g.vz -= into * oz / o; } } }
function guardStep(g, x, z, H, gTop, go, dt) {   // measured against his real place at the bounce, that took him nearest (M102)
  const hx = H.x - x, hz = H.z - z, hd = Math.hypot(hx, hz) || 1, gd = Math.max(DEF_GAP, Math.min(hd - 0.3, P.defGuard)), dx = (go ? go.x : x + hx / hd * gd) - g.x, dz = (go ? go.z : z + hz / hd * gd) - g.z, d = Math.hypot(dx, dz) || 1e-6, v = Math.min(gTop, Math.sqrt(2 * P.realDecel * d)), ax = dx / d * v - g.vx, az = dz / d * v - g.vz, u = Math.min(1, P.realDecel * dt / (Math.hypot(ax, az) || 1e-6));
  g.vx += ax * u; g.vz += az * u; g.x += g.vx * dt; g.z += g.vz * dt; bodyStops(g, x, z);
}
function legsStep(me, L, wx, wz, top, mode, S, mine, q, dt) {
  const D = P.realDecel * (1 + q), sp = Math.hypot(me.vx, me.vz), ang = sp > 0.3 ? realAng(wx, wz, me.vx, me.vz) : 0; let cut = L.cut; if (!cut && mine && sp > P.realPlantSpeed && top > 0.5 && ang > P.realCutMin) cut = L.cut = { ...realPlantFor(ang, q), t: 0 };
  if (cut && !cut.in && sp > cut.entry) { const m = Math.max(cut.entry, sp - D * dt) / sp; me.vx *= m; me.vz *= m; }
  else if (cut && cut.t < cut.dur) { if (!cut.in) { cut.in = { x: me.vx, z: me.vz }; cut.v = sp * cut.keep; } cut.t += dt; const u = Math.min(1, cut.t / cut.dur), m = u * u * (3 - 2 * u); me.vx = cut.in.x + (wx * cut.v - cut.in.x) * m; me.vz = cut.in.z + (wz * cut.v - cut.in.z) * m; }
  else {
    const m = mode === 'square' || mode === 'jog' ? dirMult(Math.atan2(wx, wz) - me.yaw, P.moveSide, P.moveBack) : 1, dx = wx * top * m - me.vx, dz = wz * top * m - me.vz;
    const a = Math.min(1, S.rate(me.vx * wx + me.vz * wz < 0, sp) * dt / (Math.hypot(dx, dz) || 1)); let ax = dx * a, az = dz * a;
    if (mine && sp > 0.3) { const ux = me.vx / sp, uz = me.vz / sp, par = Math.max(-D * dt, ax * ux + az * uz), c = Math.max(-P.realGrip * dt, Math.min(P.realGrip * dt, az * ux - ax * uz)); ax = ux * par - uz * c; az = uz * par + ux * c; }
    me.vx += ax; me.vz += az;
  }
  return sp;
}
// The way L2 turns the body from a man at (ux, uz) off him: the ball hand away from him (stepStance's own choice).
function turnedFrom(ux, uz, hand) { const a = Math.atan2(ux, uz), o = P.protectAngle * Math.PI / 180, side = y => (-Math.cos(y) * ux + Math.sin(y) * uz) * hand; return side(a + o) < side(a - o) ? a + o : a - o; }
// M159: how often a bounce he sees pass `gap` m clear of a man (aheadOf) meets one all the same, and how often a ball that meets a man is lost. Nobody knows where a man will be in half a second: his own run and
// the ball he has right to 0.1 m, a man near him only to 0.3 to 0.7. Both are measured over bot games, not chosen: node tools/dribble-away.js --games --fit --set dribbleAway=0
const BOUNCE_MEETS = [-1.2, 1.4], BOUNCE_LOST = 0.6, bounceMeets = gap => 1 / (1 + Math.exp(-(BOUNCE_MEETS[0] - BOUNCE_MEETS[1] * gap)));
// M90: expected points of q's own jump shot or finish from m, on the green, with the contest his guard's distance makes (none past 2.5 m).
function fiveShotOf(q, m, H, gap) {
  const k = q.kit.off, dist = Math.hypot(m.x - H.x, m.z - H.z), three = isThreeSpot(m, H);
  return (three ? 3 : 2) * makeChance({ dist, three, ratings: { close: k.rateClose, mid: k.rateMid, three: k.rateThree }, contest: 0.6 * Math.max(0, 1 - gap / 2.5), meter: { result: 'green' } }, P).p;
}
// M100 (P.explore, 5v5 only; 0: nothing here runs and no random number is taken): TRY ANOTHER CHOICE THAN THE FAVOURITE. Asked once for each new decision, by every 5v5 bot that picks from
// scored options (the handler, the thrower, the defender off the ball). opts: best first, as he scores them (his IQ's misreadings are already in). With chance P.explore it gives one of the
// others, likelier the higher it scores: e^(-(gap to the favourite) / (the others' average gap)), so it works the same on every scale of score. Else null: he does what he would have done.
// M103: never drawn: what he himself gives 5% or less to come off (a shot: his own make chance, less the block he sees coming), or a throw-in he reads a defender reaching first (a pass like that is
// never on his list: fivePassRead). His favourite may still be one. o.still (standing, resting off the ball): all of them together weigh no more than one place (o.place).
const botHopeless = o => o.k === 'shoot' ? o.f.make != null && o.f.make * (1 - (o.f.block || 0)) <= 0.05 : o.k === 'throwin' && o.safe <= 0;
const EXPLORED = {};   // by kind: n new decisions with more than one option, d drawn (read by tools/stall-find.js only; offDefReset empties it at the start of a 5v5 game)
function botExplore(kind, opts) {
  if (!(P.explore > 0) || !fiveFreeOn()) return null;
  opts = opts.filter((o, i) => !i || !botHopeless(o)); if (opts.length < 2) return null;
  const c = EXPLORED[kind] = EXPLORED[kind] || { n: 0, d: 0 }; c.n++; if (Math.random() >= P.explore) return null; c.d++;
  const gap = opts.slice(1).map(o => Math.max(0, opts[0].s - o.s)), mean = gap.reduce((a, g) => a + g, 0) / gap.length || 1, w = gap.map(g => Math.exp(-g / mean)), sum = f => opts.slice(1).reduce((a, o, i) => a + (f(o) ? w[i] : 0), 0);
  const places = opts.slice(1).filter(o => o.place).length, still = sum(o => o.still), cap = places ? sum(o => o.place) / places : Infinity; if (still > cap) opts.slice(1).forEach((o, i) => { if (o.still) w[i] *= cap / still; });
  let x = Math.random() * w.reduce((a, v) => a + v, 0); for (let i = 0; i < w.length; i++) if ((x -= w[i]) <= 0) return opts[i + 1];
  return opts[opts.length - 1];
}
function botGauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function botErf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }

/* M104 (P.laneAll, inside fiveFree): the handler reads every defender, not only his guard and the helper. */
const laneAllOn = () => P.laneAll > 0 && fiveFreeOn();
const botFoes = me => players.filter(q => playerOn(q) && q.team !== me.team).map(q => { const t = fivePos(q), v = fiveVel(q); return { q, x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; });
const botToward = (V, q) => { const t = fivePos(q), v = fiveVel(q), rx = V.p.x - t.x, rz = V.p.z - t.z; return Math.max(0, ((v.vx || 0) * rx + (v.vz || 0) * rz) / (Math.hypot(rx, rz) || 1)); };   // m/s he is coming at the handler now (closeout, for any of them)
// How far defender o gets along (ux, uz) in t s: a 0.1 s start, then his own acceleration up to his own top speed (icArrive's numbers, the other way round).
function botCover(o, ux, uz, t) { const V = ownTop(o.q), A = P.defAccel, u = Math.min(V, o.vx * ux + o.vz * uz), s = Math.max(0, t - 0.1), t1 = (V - u) / A; return Math.max(0, s < t1 ? u * s + 0.5 * A * s * s : (u + V) / 2 * t1 + V * (s - t1)); }
/* M161 (P.catchShoot): HOW NEAR A MAN CAN REALLY BE when the ball leaves the hand, T s from now. He goes as the game moves a guard (guardStep): to his place between the shooter
   at m and the rim H, P.defGuard off, at his own top speed, and he changes his way no faster than a body brakes (P.realDecel), so he is stopped when he gets there; one who comes
   too fast to stop goes on braking and is where that leaves him, never through the shooter (DEF_GAP). o: { x, z, vx, vz }, top: his top speed. Returns how far from m he is then. */
const catchShootOn = () => P.catchShoot > 0;
const BOT_SHOT_HOLD = () => { const R = shooterRelease(pl); return Math.max(0.05, R.fill * R.at); };   // s from the start of a jump shot to the release, as blockHere has it
function botNearAt(o, m, H, top, T) {
  const g = { x: o.x, z: o.z, vx: o.vx || 0, vz: o.vz || 0 }, n = Math.max(1, Math.round(T * 60)), dt = T / n;
  for (let i = 0; i < n; i++) guardStep(g, m.x, m.z, H, top, null, dt);
  return Math.hypot(g.x - m.x, g.z - m.z);
}
/* M172 (P.catchShootAll, inside catchShoot): EVERY MAN WHO CAN BE ON HIM AT THE RELEASE, not his guard alone. Where man o ({ x, z, vx, vz }, as the shooter sees him) can be T s from now,
   how far from m. Who goes where: one who is coming at the shooter (faster than a man standing, CS_STILL, on a way that takes him within a hand's contest of him, P.defContestRange), and
   one who is nearer the shooter than the man he guards (goes: the ball is his first), go for the shooter himself; the shooter's own guard otherwise to his place (guardStep's place);
   anyone else goes on the way he is going. Each speeds up as the game's defender does (P.defAccel, from the first step: measured on the staged guard, tools/catch-shoot.js --staged --m172) up to his own top speed and brakes as a body must
   (P.realDecel), so he is stopped where he gets to, never through the shooter (DEF_GAP). guard: o is the shooter's own guard. */
const catchShootAllOn = () => catchShootOn() && P.catchShootAll > 0;
const CS_STILL = 0.3;   // m/s: under this a man stands (the 'stood still' of tools/catch-shoot.js, M146): he has no way he is going
function botManAt(o, m, H, top, T, guard, goes) {
  const g = { x: o.x, z: o.z, vx: o.vx || 0, vz: o.vz || 0 }, sp = Math.hypot(g.vx, g.vz), rx = m.x - g.x, rz = m.z - g.z, n = Math.max(1, Math.round(T * 60)), dt = T / n;
  const comes = goes || (sp > CS_STILL && (g.vx * rx + g.vz * rz) > 0 && Math.abs(g.vx * rz - g.vz * rx) / sp < P.defContestRange);
  const hx = H.x - m.x, hz = H.z - m.z, hd = Math.hypot(hx, hz) || 1, gd = Math.max(DEF_GAP, Math.min(hd - 0.3, P.defGuard)), to = comes ? m : guard ? { x: m.x + hx / hd * gd, z: m.z + hz / hd * gd } : null;
  for (let i = 0; i < n; i++) {
    if (to) { const dx = to.x - g.x, dz = to.z - g.z, d = Math.hypot(dx, dz) || 1e-6, v = Math.min(top, Math.sqrt(2 * P.realDecel * d)), ax = dx / d * v - g.vx, az = dz / d * v - g.vz;
      const up = v > Math.hypot(g.vx, g.vz), lim = up ? P.defAccel : P.realDecel, u = Math.min(1, lim * dt / (Math.hypot(ax, az) || 1e-6)); g.vx += ax * u; g.vz += az * u; }
    g.x += g.vx * dt; g.z += g.vz * dt; bodyStops(g, m.x, m.z);
  }
  return Math.hypot(g.x - m.x, g.z - m.z);
}
// M172: the man defender q guards, or null (5v5: the matchup, guardOf; 2v2: the helper guards the man off the ball, the guard the man on it).
function botMarkOf(q) { if (fiveFreeOn()) return players.find(a => a.team !== q.team && playerOn(a) && guardOf(a) === q) || null; return q === CTX.dfn ? CTX.att : q === CTX.help ? CTX.off : null; }
// M172: does man q go for a shooter at m, the ball his first: he is nearer m than the man he guards (who is not the shooter).
function botGoes(q, at, m, shooter) { const a = botMarkOf(q); if (!a || a === shooter) return false; const t = fivePos(a); return Math.hypot(at.x - m.x, at.z - m.z) < Math.hypot(at.x - t.x, at.z - t.z); }
/* M129 (P.botCatchSee): THE BALL IS NEWS. A bot that gets the ball (a catch, a steal, a rebound, a loose ball) needs his reaction time plus his decision time before
   the first thing he does with it, as for any other news. The clock starts when the ball set off to him: the last hand, body, rim or glass it came off. What it was in
   the air counts, he waits out what is left, and never under botCatchHands s after it is in his hands. NEWS keeps what that needs, read off the game before each input:
   a, b: the last two things the ball came off ({ t, p }, b another one than a; p null: let go by a hand, or the rim or glass); n, p, t, off, glass: the spell on the
   ball now (its number, whose, since when, when the ball set off to him, off the rim or glass); floor: where everybody was over the last 0.9 s, 30 times a second (he
   has watched the others while the ball flew). wind (M145): when the wind-up of the pass now in the hands began. Men are kept by id, never as objects: the bug log puts saved state back by its references (src/bugstate.js). */
const NEWS = { at: -1, st: '', rim: -1, board: -1, a: { t: -9, p: null, glass: false }, b: { t: -9, p: null, glass: false }, n: 0, p: null, t: -9, off: -9, glass: false, floor: [], wind: null };
const catchSeeOn = () => P.botCatchSee > 0;
/* M145 (P.botFlightThink): HE DECIDES WHILE THE BALL IS ON ITS WAY. One rule for all news: his reaction, then his decision time, from the moment it starts, and no wait for his hands:
   where the time has gone by he acts as the ball reaches him. A pass starts with the passer's wind-up; a rebound or loose ball when the ball last changed its way; a ball out of another
   man's hands as he gets it. What he chooses then rests on the floor as it was that long before (Bot.eyes), the others run on along the way they were going. */
const flightOn = () => catchSeeOn() && P.botFlightThink > 0;
// s from now a pass of the man on the ball leaves his hands: the wind-up, and for a bot no sooner than botPassHands after he got the ball. Not a throw-in.
const passWait = () => !flightOn() || !CTX.att || CTX.att.ctrl !== 'bot' || rules.inbound || NEWS.p !== CTX.att.id ? P.passWindup : Math.max(P.passWindup, NEWS.t + P.botPassHands - simTime);
function newsOff(p, glass = false) { const N = NEWS; if (!p || N.a.p !== p) N.b = N.a; N.a = { t: simTime, p, glass }; }
/* M183 (P.placeSee, from ZBallSwarm round 3): A CHECK BALL IS NEWS. A restart that puts every man in a new place (src/rules.js rulesPlaceYou) also puts the ball in a man's hands. What a bot remembered
   from before it, where everybody stood in the dead ball and when the last shot dropped, says nothing about the floor he is on now: with it he took the man in front of him to be metres off, or behind
   him, and shot on the first step. The memory starts again from the floor as it was set up: his reaction and his decision, then he acts on what he sees. Nobody waits any longer than after a catch. */
function newsPlaced() { if (freshOn()) for (const p of players) if (p.bot) p.bot.histOf = null; if (P.placeSee > 0) Object.assign(NEWS, { floor: [], p: null, st: '', off: simTime, wind: null }); }
// A body or a hand met the ball while it was loose (src/rules.js rulesTouch).
function newsTouch(who, p) { if (catchSeeOn() && ctl.state === 'free') newsOff((p || (who === 'you' ? CTX.att : who === 'def' ? CTX.dfn : who === 'mate' ? CTX.off : CTX.help) || {}).id || null); }
function newsStep() {
  const N = NEWS; if (!catchSeeOn() || N.at === simTime) return; N.at = simTime;
  const st = ctl.state, free = st === 'free', on = st === 'held' || st === 'dribble' ? CTX.att.id : null, wasFree = N.st === 'free';
  if (free && !wasFree) { newsOff(null); if (N.wind !== null && PASS_SOURCES.includes(loose.src)) N.a.t = Math.min(N.a.t, N.wind); }   // it left a hand; M145: a pass was on its way from the first frame of its wind-up
  const pd = ctl.pending; N.wind = !flightOn() || free || !pd || pd.kind === 'shot' || pd.finish ? null : N.wind === null ? simTime - pd.t : N.wind;
  if (free && lastRimHit > N.rim) newsOff(null, true); N.rim = lastRimHit;
  if (free && track && track.board && N.board !== track.t0) { N.board = track.t0; newsOff(null, true); }
  if (on && on !== N.p) { const o = N.a.p === on ? N.b : N.a; N.n++; N.t = simTime; N.off = wasFree ? o.t : simTime; N.glass = wasFree && o.glass; }   // his own fumble on the way in starts nothing again; straight out of another man's hands: no warning
  N.p = on; N.st = st;
  const F = N.floor; if (F.length && simTime - F[F.length - 1].t < 1 / 30 - 1e-9 && simTime >= F[F.length - 1].t) return;
  F.push({ t: simTime, m: players.filter(playerOn).map(q => { const t = fivePos(q), v = fiveVel(q); return { id: q.id, x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; }) }); while (F.length > 2 && (F[1].t < simTime - 0.9 || F[0].t > simTime)) F.shift();
}

/* M179 (P.freshEyes): A NEW JOB, THE SAME EYES. What a bot acts on is where a man was his reaction time ago. He kept that in a list he only added to while he had the job, so on the first steps of a new one
   (guard on the ball, or the ball in his hands) the oldest entry was from the last time he had it, seconds ago, or of another man. Whenever he takes a job up, or his man changes, the list is made again from
   where that man really was (NEWS.floor: everybody, watched by everybody), step by step from `lag` ago to now, so he sees him exactly as late as ever. Nothing from before a man was put somewhere else
   (a check ball, a free throw, a new game: further in a step than a body runs and two bodies in each other push apart): there he has not seen him yet until a reaction has gone by, and goes on as he was going. */
const freshOn = () => P.freshEyes > 0;
const wasPut = (a, b) => Math.hypot(b.x - a.x, b.z - a.z) > 2 * PR + 12 * Math.max(1 / P.hz, b.t - a.t);
// Where the men were at every step from just over `lag` s ago to the last one: [{ t, m: [{ id, x, z, vx, vz }] }]. The floor is kept 30 times a second; between two rows, on the line between them.
function floorPast(men, lag) {
  const dt = 1 / P.hz, out = [], F = NEWS.floor, at = [{ t: simTime, m: men.map(q => { const t = fivePos(q), v = fiveVel(q); return { id: q.id, x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; }) }];
  for (let i = F.length - 1; i >= 0; i--) {
    const f = F[i], g = at[0], m = men.map(q => f.m.find(o => o.id === q.id)); if (f.t > simTime || g.t - f.t > 0.1 || !m.every((o, j) => o && !wasPut({ ...o, t: f.t }, { ...g.m[j], t: g.t }))) break;
    if (f.t < g.t) at.unshift({ t: f.t, m });
  }
  for (let n = Math.ceil(lag / dt) + 1, i = 0; n > 0; n--) {
    const t = simTime - n * dt; if (t < at[0].t - 1e-9) continue; while (i < at.length - 2 && at[i + 1].t <= t) i++;
    const a = at[i], b = at[i + 1], k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))), mix = (u, v) => u + (v - u) * k;
    out.push({ t, m: a.m.map((o, j) => { const u = b.m[j]; return { id: o.id, x: mix(o.x, u.x), z: mix(o.z, u.z), vx: mix(o.vx, u.vx), vz: mix(o.vz, u.vz) }; }) });
  }
  return out;
}
// Has he been without a look at him since `last` (the last row of a list of his), or has the man been put elsewhere since? A list is added to every step while he has the job.
const lookGap = t => simTime < t || simTime - t > (catchSeeOn() ? 2.5 / P.hz : 0.1);
const lookLost = (last, at) => !last || lookGap(last.t) || wasPut(last, { t: simTime, x: at.x, z: at.z });

/* M149 (P.passRoom): ROOM COUNTS AS FAR AS SOMEBODY COULD TAKE IT AWAY. How far a man at m is short of being left alone for the T s until he has acted (the receiver: the ball's flight, his catch, his own decision; the handler: his decision), in m, 0 when he is: for each opponent
   the ground he could cover toward him by then, from the way he is running and at his own top speed (botCover), and then within PASS_TIGHT of him, against how far off he is now; the
   worst of them. Beyond that more room is worth nothing: 9 m and 5 m are the same to a man nobody can get to. */
const PASS_TIGHT = 1.2;   // m: 'a man is on him' (the handler's own tight, passOptions)
function passClear(m, men, T) {
  let c = 0; for (const o of men) { const dx = m.x - o.x, dz = m.z - o.z, d = Math.hypot(dx, dz) || 1e-6; c = Math.min(c, d - PASS_TIGHT - botCover(o, dx / d, dz / d, T)); }
  return c;
}

// The contest and block models read the defender's build from P (the bound guard's): the same sum with another man's.
function botAsDef(q, f) { if (q === CTX.dfn || !q.kit || !q.kit.def) return f(); const was = pickKeys(DEF_KEYS); for (const k of DEF_KEYS) if (k in q.kit.def) P[k] = q.kit.def[k]; try { return f(); } finally { Object.assign(P, was); } }

/* M189 (P.guardArrive): HE ARRIVES AS A BODY CAN. A bot's stick as the guard was full until 0.45 m from his place; at 7 m/s a body needs about 4 m to stop, so he ran past his man. Now he comes as the built-in guard does
   (stepDefender, "no faster than it can stop"): over the way still to go, toward his place, no faster than his own body brakes (guardBrakes: P.realDecel by his quickness). His place moves with the man (u: how it moves, from the man as he
   sees him, a reaction late): where it runs from him he may go as fast as still lets him stop where his man would if he braked now (never slower than his man goes); where it comes at him he gives ground with it. As a share of what he can do that way as he stands now (guardCan). */
const guardArriveOn = () => P.guardArrive > 0;
// A man with the ball in his hands is stopping, however fast he was: a pivot foot (rules on), two steps at most (src/pivot.js; men who caught at a run were under 0.7 m/s 0.25 s later, two 2v2 games). Not one in the steps of a finish.
const manHeld = () => rules.on && ctl.state === 'held' && pl.grounded && !pl.finGather && !ctl.pending;
const guardBrakes = () => moveReal() ? P.realDecel * (1 + realQ(realRateDef())) : P.defAccel;
const guardCan = (vx, vz) => (P.ownSpeed > 0 ? ownTop(CTX.dfn) : P.defSpeed * fatMul(CTX.dfn, 'speed')) * (def.stance === 'open' ? 1 : (P.ownSpeed > 0 ? stanceMult : dirMult)(Math.atan2(vx, vz) - def.yaw, defSlideShare(), P.defBack));
function guardArrives(dx, dz, way, u) {   // (dx, dz): to where he heads now; way: m still to go to his place. Returns the way to push the stick and how far
  const d = Math.hypot(dx, dz) || 1e-6, ex = dx / d, ez = dz / d, on = u.x * ex + u.z * ez, r = 2 * guardBrakes() * way, v = (on > 0 ? Math.sqrt(on * on + r) : on + Math.sqrt(r)) - on, x = u.x + ex * v, z = u.z + ez * v, l = Math.hypot(x, z);
  return l < 1e-6 ? { x: 0, z: 0, k: 0 } : { x: x / l, z: z / l, k: Math.min(1, l / Math.max(0.1, guardCan(x, z))) };
}

class Bot {
  // name: for the log. timingSd: s, the spread of its shot hold time around the green's centre (default: the botTiming slider; 0.045 is the sim's
  // default shooter). react: s behind the play on defence and in reading the defender. style: a BOT_STYLES key.
  constructor(opts = {}) {
    this.name = opts.name || 'Bot';
    this.iqSpec = opts.iq ?? 100;      // basketball IQ (src/botiq.js): a number, a level name, { overall, ...traits }, or 'opp' (the menu's P.oppIQ, read live)
    this.iqForce = opts.iqForce;       // override of P.iqForce for this bot (tests and tuning)
    this.ic = { go: 0, skip: 0, sprintT: 0, st: {}, mT: {} };   // look-ahead (src/intercept.js): loose-ball chases taken and skipped, seconds of sprint (for the sim's loose-ball study), and its memory of the chase in hand
    this.tally = {};                   // how often it chose each option (shoot, drive, attack, pass, reset) and each attack plan, for the stats (src/stats.js)
    this.opts = null; this.trail = []; this.trailN = 0;   // for the live stats panel (src/live.js), written here and read only there: the options it last weighed, and its last changes of mind with how long each took
    this.configure(opts);
    this.reset();
  }
  // Its tendencies: a profile (src/botprofiles.js: style weights, decision values and a few ratings, learned by the
  // tuner) and explicit options (w, k, timingSd, react, sag, crash, crashRate), which win. IQ is separate (opts.iq).
  configure(opts = {}) {
    const prof = (opts.profile && typeof BOT_PROFILES !== 'undefined' && BOT_PROFILES[opts.profile]) || null;
    this.profile = prof ? opts.profile : null;
    const r = { ...(prof && prof.ratings || {}), ...(opts.ratings || {}) };
    this._sd = opts.timingSd ?? r.timingSd;   // unset: the botTiming slider, read live
    this.react = opts.react ?? r.react ?? 0.18;
    this.l2Stance = !!opts.l2Stance;   // defends in the L2 stance (src/defender.js defStanceStick), like a person holding L2: for studies (tools/stance-study.js)
    this.sag = opts.sag ?? r.sag ?? P.defSag;   // m of extra cushion against a drive at 4 m/s toward the rim
    this.crash = opts.crash ?? r.crash ?? 1.8;    // m from the rim it follows its own shot in to
    this.crashRate = opts.crashRate ?? r.crashRate ?? 0.35;   // share of its shots it follows in (the rest it watches from where it shot)
    this.style = opts.style || (prof && prof.style) || 'balanced';
    this.w = { ...(BOT_STYLES[this.style] || BOT_STYLES.balanced), ...(prof && prof.w || {}), ...(opts.w || {}) };
    this.k = { ...BOT_PARAMS, ...(prof && prof.k || {}), ...(opts.k || {}) };
  }
  get timingSd() { return this._sd ?? P.botTiming; }
  // Its IQ (src/botiq.js), rebuilt when the spec changes (the menu's difficulty, live).
  get iq() {
    const spec = this.iqSpec === 'opp' ? P.oppIQ : this.iqSpec;
    if (!this._iq || this._iq.spec !== spec) { this._iq = new BotIQ(spec); this._iqSaid = false; if (Object.values(this._iq.g).some(v => v > 0)) log('BOT', this.name + ': ' + this._iq.text()); }
    return this._iq;
  }
  reset() {
    this.choice = null; this.plan = null; this.thinkT = -1; this.shot = null; this.spot = null; this.since = 0;
    this.again = null; this.seenShot = -1; this.jumped = -1; this.hist = []; this.histO = null; this.histOf = null; this.defT = -9; this.rec = { on: null, cd: 0, until: -1 }; this.lastLog = ''; this.pend = null; this.got = null; this.eyes = null;
  }

  /* ---------------- OFFENCE: drives the ball handler's body (pl) ---------------- */
  // With fouls on, the ball handler doesn't run into the defender either (a charge): within botFoulRoom it takes the
  // part of its stick that points into the defender's body out, and slides by instead.
  offence() { newsStep(); if (omOn()) { const o = omBot(); if (o) { this.meter('off', o); return o; } }   // M207: with the new man's ball, the bot of the trial page (src/newman/one.js)
    const o = botTired(this, this.offenceFouls(), CTX.att); this.meter('off', o); return o; }
  offenceFouls() {
    const o = this.offenceMove();
    if (!foulsOn() || !(o.x || o.y)) return o;
    const p = playerBody.translation(), t = laneAllOn() ? botFoes(CTX.att).reduce((a, o) => !a || Math.hypot(o.x - p.x, o.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? o : a, null) || defBody.translation() : defBody.translation(), hx = t.x - p.x, hz = t.z - p.z, hd = Math.hypot(hx, hz);
    if (hd >= this.iq.foulRoom(P.botFoulRoom) || hd < 1e-6) return o;
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, wx = o.x * rx + o.y * fx, wz = o.x * rz + o.y * fz;
    const into = (wx * hx + wz * hz) / hd; if (into <= 0) return o;
    const mx = wx - into * hx / hd, mz = wz - into * hz / hd, k = Math.hypot(mx, mz);
    return { ...o, ...(k > 0.02 ? botStick(mx, mz, k) : { x: 0, y: 0 }) };
  }
  offenceMove() {
    const now = simTime, st = ctl.state, inHand = st === 'held' || st === 'dribble';
    if (rules.on && rules.phase === 'ft') return this.freeThrow(inHand);
    if (rules.on && rules.phase !== 'live') { this.choice = null; this.shot = null; this.hist = []; this.histO = null; this.thinkT = -1; return BOT_NEUTRAL; }
    if (rules.on && rules.inbound && rules.inbound.stage === 'hold' && inHand) return this.throwIn();   // M71
    if (catchSeeOn()) { const o = inHand && this.seeBall(now); if (o) return o; }   // M129
    // a new possession: size it up for a moment (reads the defender's stance) before the first decision
    if (this.thinkT < 0) { this.thinkT = now + 0.25 + Math.random() * 0.35; this.tempo = this.iq.tempo(); this.choice = { k: 'attack', s: 0, f: {} }; this.since = now; this.exNew = true; }
    if (P.passFromShot > 0 && inHand && (this.shot || ctl.pending || pl.finGather)) { const o = this.lookAgain(now); if (o) return o; }   // M130
    // a shot or finish under way: keep the right stick up for the planned hold, then let go
    if (this.shot) {
      const s = this.shot, held = now - s.t0;
      // M9 (botDunkAsk on): until the press, a dunk is asked again every step; a body that can no longer dunk from here lets go
      // of R2, as a person would, and the shot stick then gives what it gives without R2 (a layup driving in, else a jump shot)
      if (s.sprint && P.botDunkAsk > 0 && !ctl.pending && held + 1e-9 < s.hold && !botBodyCanDunk()) { s.sprint = false; log('BOT', this.name + ': lets go of R2 before the press: this body can no longer dunk from here'); }
      // M44 (botFinishAsk on): until the press (the stick passes the flick window), a finish tap asks the game again every step; if it
      // would no longer give a finish, the tap becomes a full jump-shot hold from the same tilt (the meter counts from the tilt), as a
      // person who sees the layup is gone keeps the stick up and shoots
      if (s.finish && P.botFinishAsk > 0 && !ctl.pending && held + 1e-9 < P.flickWindow && !botFinishFor(s.sprint)) {
        const R = shooterRelease(pl), target = R.fill * R.at;
        s.finish = false; s.sprint = false; s.x = 0; s.y = 0; s.hold = Math.max(0.05, target + botGauss() * this.iq.execSd(this.timingSd));
        log('BOT', this.name + ': the finish is gone before the press (' + (pl.grounded ? 'not in range or behind the rim' : 'in the air') + '): a jump shot instead, holding ' + (s.hold * 1000).toFixed(0) + ' ms (green centre ' + (target * 1000).toFixed(0) + ' ms)');
      }
      if (held + 1e-9 < s.hold) return { ...BOT_NEUTRAL, rs: { x: 0, y: 1, m: 1 }, sprint: s.sprint, x: s.x || 0, y: s.y || 0 };
      if (inHand && !ctl.pending && held > s.hold + 0.6) this.shot = null;   // it never started (lost the ball first): think again
      else if (!inHand && !ctl.pending) this.shot = null;
      return { ...BOT_NEUTRAL, sprint: s.sprint };
    }
    if (st === 'mate') return this.offBall();
    if (!inHand) {
      this.choice = null;
      if (st !== 'free') return BOT_NEUTRAL;
      const go = this.rebound(), up = jumpAllOn() && pl.grounded && ballJumpNow(CTX.att); return up ? { ...go, jump: true } : go;   // M127: the reading every body has (src/help.js)

    }
    if (ctl.pending) return BOT_NEUTRAL;
    const V = this.view();
    if (now >= this.thinkT) { this.thinkT = now + 0.1; this.decide(V); }
    // M145: his mind is made up, but his run takes him over a line before he could stop: he brakes first (M129's), then goes. A pass or a shot plants his feet anyway.
    const G = this.got; if (flightOn() && G && G.n === NEWS.n && !G.gone) {
      if (rules.on && this.choice && /^(attack|drive|reset)$/.test(this.choice.k) && V.speed > 1 && this.runsOut(V, 0)) { this.eyes = null; return BOT_NEUTRAL; }
      G.gone = true;
    }
    const out = this.toHit(V, this.away(V, this.roomy(V, this.act(V))));
    if (this.eyes) { this.eyes = null; if (out.rs && out.rs.m && now - NEWS.t < 1.5 / P.hz) return { ...out, atOnce: true }; }   // M145: the stick was up before the ball came, as a person's who shoots off the catch: no wait for a flick
    return out;
  }

  // M129 (P.botCatchSee): HE HAS JUST GOT THE BALL. Till he has seen it and made up his mind (NEWS, above) no pass, shot, drive or turn: running, he carries on along his line,
  // with a dribble if he may, and brakes if that takes him over a boundary; slow or standing he holds it, and protects it with a man near. A rebound in layup range of the
  // rim he attacks, off the rim or glass, waits for his hands only (a put-back). Then he chooses, on what he sees his reaction time before. Returns the stick, or null.
  seeBall(now) {
    const N = NEWS; let G = this.got;
    if (!G || G.n !== N.n) {
      const iq = this.iq, lag = this.react + iq.readLag(), need = lag + P.botDecide * (0.7 + 0.6 * Math.random()) + iq.decideLag(), v = Math.hypot(pl.vx, pl.vz), p = playerBody.translation(), H = rules.on ? (rules.mode === 'half' ? HOOPS[0] : attacks(roles.pl)) : goalFor(p.x);
      const fly = flightOn(), hands = fly ? N.t : N.t + P.botCatchHands, put = !fly && N.glass && Math.hypot(H.x - p.x, H.z - p.z) <= P.layupRange;
      G = this.got = { n: N.n, ready: put ? hands : Math.max(hands, N.off + need), wait: true, v, vx: pl.vx, vz: pl.vz, brake: false, need };
      if (now + 1e-9 >= G.ready && !(fly && now - N.t < 0.05)) { G.wait = false; return null; }   // he has had it since before play went on: nothing new to see
      this.choice = null; this.pend = null; this.shot = null; this.spot = null;
      const F = NEWS.floor.filter((f, i, a) => i === a.length - 1 || a[i + 1].t >= simTime - lag);   // what he has watched, as late as he sees anything
      this.hist5 = { me: CTX.att, last: simTime, s: F.map(f => ({ t: f.t, m: f.m.map(({ id, ...o }) => ({ q: players.find(q => q.id === id), ...o })).filter(o => o.q.team !== CTX.att.team) })) };
      this.hist = F.map(f => { const o = f.m.find(o => o.id === CTX.dfn.id); return o && { t: f.t, x: o.x, z: o.z }; }).filter(Boolean); if (freshOn()) this.histOf = null;   // M179: view() makes it, the others' too
      log('BOT', this.name + ': has the ball, acts in ' + (G.ready - now).toFixed(2) + ' s (' + (put ? 'under the rim off the glass: his hands only' : 'it was ' + (N.t - N.off).toFixed(2) + ' s on its way') + ')' + (v > this.k.moveSpeed ? ', carries on at ' + v.toFixed(1) + ' m/s' : ''));
    }
    if (!G.wait || ctl.pending) return null;
    if (now + 1e-9 >= G.ready) {
      G.wait = false; if (this.thinkT < 0) { this.tempo = this.iq.tempo(); this.exNew = true; }   // a new possession: he has sized it up meanwhile
      if (flightOn()) this.eyes = this.seenFloor(G.need);
      this.choice = null; this.pend = null; this.thinkT = now; return null;
    }
    const V = this.view(), near = V.dDef < this.k.protectDist, hold = { ...BOT_NEUTRAL, protect: near };
    // M145: slow or standing he does not stand dead: he squares up to the rim on his pivot foot, the ball in to him (a light stick: more of it would start the dribble)
    // M187 (P.lookStill): the stick is a step, and a turn only on the way. With a man within stanceRange the hips turn to the rim without it (the square stance, src/player.js squareUp), and
    // facing the rim there is nothing to turn: no stick then, he looks where he stands. With nobody near only the stick turns a body, a bot's or a person's: he takes it till he faces the rim. One who came in on the run and braked is as he was (M145).
    if (flightOn() && caughtBall() && (G.v <= this.k.moveSpeed || (G.brake && V.speed < 1))) return P.lookStill > 0 && G.v <= this.k.moveSpeed && ((P.stanceOn && guardedFrom()) || angDeg(Math.atan2(V.ux, V.uz) - pl.yaw) < 5) ? BOT_NEUTRAL : { ...BOT_NEUTRAL, ...botStick(V.ux, V.uz, 0.9 * P.catchDribbleStick) };
    if (G.v <= this.k.moveSpeed || deadBall()) return hold;
    if (!G.brake && rules.on) {   // where his run and then his braking take him
      if (this.runsOut(V, G.ready - now)) G.brake = true;
    }
    if (G.brake) return hold;
    if (!this.roomToCarry(V)) { G.brake = true; return hold; }   // M102
    // the speed he had, no more: R2 with the stick tilted as far as that takes (a jog's stick is a slide or a backpedal with a man near: it would slow him)
    return { ...BOT_NEUTRAL, ...botStick(G.vx, G.vz, Math.max(P.sprintMinStick, Math.min(1, G.v / (P.sprintSpeed * (P.ownSpeed > 0 ? P.ownDribbleShare : P.dribbleSpeedMult))))), sprint: true };
  }

  // Does his run, `wait` s more of it and then his braking, take him over a boundary?
  runsOut(V, wait) { const s = Math.hypot(pl.vx, pl.vz), t = wait + s / (2 * Math.max(1, P.realDecel)) + 0.1; return isOut(V.p.x + pl.vx * t, V.p.z + pl.vz * t, 0.3); }
  // M145: the floor as he had it in his eyes when he made up his mind, `age` s ago ({ age, m: [{ id, x, z, vx, vz }] }).
  seenFloor(age) { const F = NEWS.floor; let f = F[0]; for (const o of F) if (o.t <= simTime - age) f = o; return f ? { age: simTime - f.t, m: f.m } : null; }
  // Where he takes man q to be `lag` s ago (0: now): where he saw him, run on the way he was going. Only while he acts on what he saw in flight (eyes); else null.
  takes(q, lag = 0) { const E = this.eyes, o = E && E.m.find(o => o.id === q.id), t = E ? Math.max(0, E.age - lag) : 0; return o ? { x: o.x + o.vx * t, z: o.z + o.vz * t, vx: o.vx, vz: o.vz } : null; }

  // OFF THE BALL (the teammate has it): after a pass, cut to the rim and call for it back (a give-and-go: the
  // teammate's pass meets you on the run). Otherwise ask for it back after a moment. Square, at most once a second
  // (two taps within 0.32 s would be a recall).
  offBall() {
    const now = simTime, p = playerBody.translation(), H = rules.on && rules.mode !== 'half' ? attacks(roles.pl) : goalFor(p.x);
    const out = { ...BOT_NEUTRAL };
    const cutting = this.giveGo && now - this.giveGo < 2.5;
    if (cutting) {
      const dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz) || 1, want = Math.max(0, d - 1.4);
      if (want > 0.3) Object.assign(out, botStick(dx, dz), { sprint: true });
    }
    // the return pass has to get out of the teammate's hands: a defender within reach of them grabs it as it leaves,
    // so wait for it to step off them (or for the shot clock)
    const t = defBody.translation(), open = !def.on || Math.hypot(t.x - p.x, t.z - p.z) > 1.6;
    const clear = !def.on || Math.hypot(t.x - mate.x, t.z - mate.z) > 1.5, late = rules.on && P.shotClock > 0 && rules.shot < 7;
    if (now > (this.callT || 0) && (clear || late) && ((cutting && open && now - this.giveGo > 0.5) || (!cutting && now - (this.giveGo || 0) > 1.2))) {
      this.callT = now + 1; out.pass = true; log('BOT', this.name + ': calls for the ball' + (cutting ? ' on the cut' : ''));
    }
    return out;
  }

  // REBOUND: with a shot in the air, follow it in to a spot near the rim on your side (crash the glass); once it is
  // loose, run to where it will come down and jump when it will be above your standing reach and within your jump,
  // so the hands meet it (src/reach.js). A low ball is simply run down.
  rebound() {
    const tr = track, b = ballBody.translation(), v = ballBody.linvel(), p = playerBody.translation();
    // M101: out of bounds and the ball is not his to fetch (a throw-in, after a make): back in first; the man who just threw it in starts as it leaves his hands
    if (!(rules.afterMake && rules.afterMake.team === roles.pl) && !(rules.inbound && rules.inbound.stage === 'fetch')) { const g = comeIn(CTX.att); if (g) return { ...BOT_NEUTRAL, ...botStick(g.x - p.x, g.z - p.z), sprint: true }; }
    if (tr && tr.kind === 'shot' && !tr.rim && !tr.board) {
      // THE SHOT IS UP. It reads the shot from the release, a reaction and decision time late (more for low reads), then
      // either crashes or gets back. A smart shooter crashes short shots and gets back after long ones, and crashes to
      // where the rebound is likely to land: long shots bounce long, angled ones to the weak side. A low-IQ one crashes
      // at its usual rate, straight at the rim.
      const iq = this.iq, sk = 1 - iq.g.flightRead, sp = 1 - iq.g.reboundPosition, H = tr.h;
      if (this.crashT !== tr) {
        this.crashT = tr;
        const dx = p.x - H.x, dz = p.z - H.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
        const rate = this.crashRate + sk * P.iqCrashRead * ((d < 4.5 ? 0.7 : 0.15) - this.crashRate);
        this.crashing = Math.random() < rate;
        this.flightGo = tr.t0 + this.react + P.botDecide * (0.7 + 0.6 * Math.random()) + iq.decideLag();
        // the likely rebound: about 0.4 of the shot's distance out (1.5 to 3.5 m), mirrored toward the weak side
        const wl = Math.hypot(ux, uz * 0.6) || 1, far = Math.max(1.5, Math.min(3.5, 0.4 * d)), k = sp * P.iqCrashRead;
        const rx = ux / wl * far, rz = -uz * 0.6 / wl * far, nx = ux * Math.min(d, this.crash), nz = uz * Math.min(d, this.crash);
        this.crashTo = { x: H.x + nx + (rx - nx) * k, z: H.z + nz + (rz - nz) * k };
        // getting back: half court, to the top of the key area; full court, to just past half court toward its own end
        this.backTo = rules.on && rules.mode === 'full' ? { x: -H.s * 2, z: p.z * 0.5 } : { x: H.x - (H.s || 1) * 7.2, z: p.z * 0.3 };
        log('BOT', this.name + ': shot up from ' + d.toFixed(1) + ' m: ' + (this.crashing ? 'crashes the glass to ' + Math.hypot(this.crashTo.x - H.x, this.crashTo.z - H.z).toFixed(1) + ' m off the rim' : 'gets back') + ', moving in ' + ((this.flightGo - simTime) * 1000).toFixed(0) + ' ms');
      }
      if (simTime < this.flightGo) return BOT_NEUTRAL;
      if (!this.crashing) {
        const tx = this.backTo.x - p.x, tz = this.backTo.z - p.z, l = Math.hypot(tx, tz);
        return l < 0.4 ? BOT_NEUTRAL : { ...BOT_NEUTRAL, ...botStick(tx, tz, Math.min(1, l / 0.8 + 0.2)), sprint: rules.mode === 'full' && l > 3 };
      }
      // boxed out (the defender sealed on its rim side, src/contact.js): spin off the seal, to the side it is already
      // leaning, aiming past the defender's hip toward the rim
      if (def.boxing === 'you') {
        const t = defBody.translation(), sx = t.x - p.x, sz = t.z - p.z, sd = Math.hypot(sx, sz) || 1;
        if (sd < 1.1) {
          if (this.spinSide === undefined || this.spinT !== tr) { this.spinT = tr; this.spinSide = (sx * pl.vz - sz * pl.vx) >= 0 ? 1 : -1; log('BOT', this.name + ': boxed out, spins ' + (this.spinSide > 0 ? 'left' : 'right') + ' round the seal'); }
          const s = this.spinSide, gx = t.x + (sz / sd) * s * 0.9 + sx / sd * 0.3 - p.x, gz = t.z - (sx / sd) * s * 0.9 + sz / sd * 0.3 - p.z;
          return { ...BOT_NEUTRAL, ...botStick(gx, gz), sprint: false };
        }
      }
      const tx = this.crashTo.x - p.x, tz = this.crashTo.z - p.z, l = Math.hypot(tx, tz);
      return l < 0.3 ? BOT_NEUTRAL : { ...BOT_NEUTRAL, ...botStick(tx, tz, Math.min(1, l / 0.6 + 0.2)), sprint: l > 2 };
    }
    // LOOK AHEAD (src/intercept.js): chase only a ball it can reach before it is dead and before an opponent can; otherwise get back
    // M51: the free ball after a make is this team's alone (the team that scored may not take it: rules.afterMake), so no opponent can
    // get there first; the look-ahead (which counts every body) said "let it go" under the net and the game stalled (2v2 seed 1)
    if (!looseSeen(CTX.att)) { const v = Math.hypot(pl.vx, pl.vz); return v < 0.3 ? { ...BOT_NEUTRAL } : { ...BOT_NEUTRAL, ...botStick(pl.vx, pl.vz, Math.min(1, v / STANCES.jog.top())), sprint: v > STANCES.jog.top() }; }   // M158: he has not seen yet that he lost it: he goes on as he was
    const inb = rules.on && rules.inbound && rules.inbound.stage === 'fetch' && rules.inbound.team === roles.pl;   // M71: the throw-in's ball, outside the line: go and take it
    const look = (rules.on && rules.afterMake && rules.afterMake.team === roles.pl) || inb ? { go: true } : this.look('off');
    if (!look.go && look.why === 'a teammate is nearer') { const q = offFreeOn() ? offGoal(CTX.att) : fiveSpot(attacks(roles.pl), fiveSpotFor(CTX.att)), tx = q.x - p.x, tz = q.z - p.z, l = Math.hypot(tx, tz); return l < 0.4 ? { ...BOT_NEUTRAL } : { ...BOT_NEUTRAL, ...botStick(tx, tz, Math.min(1, l / 0.8 + 0.2)) }; }   // M91: 5v5, a team-mate has it: to where he wants (M98), or a spot, as the others without the ball
    if (!look.go) {
      const H = rules.on ? (rules.mode === 'half' ? HOOPS[0] : attacks(roles.pl)) : goalFor(p.x);
      const back = rules.on && rules.mode === 'full' ? { x: -H.s * 2, z: p.z * 0.5 } : { x: H.x - (H.s || 1) * 7.2, z: p.z * 0.3 };
      const tx = back.x - p.x, tz = back.z - p.z, l = Math.hypot(tx, tz);
      return l < 0.4 ? { ...BOT_NEUTRAL } : { ...BOT_NEUTRAL, ...botStick(tx, tz, Math.min(1, l / 0.8 + 0.2)), sprint: rules.mode === 'full' && l > 3 };
    }
    const g = P.gravity, reach = 0.5 * P.plHeight + 0.79 * P.plWingspan, hop = P.jumpSpeed * P.jumpSpeed / (2 * g);
    // where the ball will be when it has dropped to the top of a jump (or now, if it is already lower)
    let t = 0.2;
    const top = reach + hop * 0.8;
    if (b.y > top && v.y * v.y + 2 * g * (b.y - top) > 0) t = Math.max(0.2, (v.y + Math.sqrt(v.y * v.y + 2 * g * (b.y - top))) / g);
    // chase it only as far as the lines: a ball bouncing out is let go (a body over a line with it is a turnover)
    // M80: the inbounder takes the ball from outside the line, so it heads for a point 0.6 m beyond the ball, away from the court
    const ibOut = inb && P.liveRestarts > 0 && !rules.inbound.endLine ? (Math.abs(rules.inbound.spot.z) > COURT_Z ? { x: 0, z: Math.sign(b.z) * 0.6 } : { x: Math.sign(b.x) * 0.6, z: 0 }) : { x: 0, z: 0 };
    const to = inb ? { x: b.x + ibOut.x, z: b.z + ibOut.z } : botInBounds(b.x + v.x * t, b.z + v.z * t);
    let tx = to.x - p.x, tz = to.z - p.z; const l = Math.hypot(tx, tz);
    // M56 (inside liveAfterMake): the free ball after a make is taken by walking round the bodies in the way, not into them (a body
    // standing between the taker and the ball held the taker's stick against it for the rest of the game: M53, 2v2 seed 10; 5v5 seed 10)
    if (rules.on && ((rules.afterMake && rules.afterMake.team === roles.pl) || inb)) { const w = botRoundBodies(p, to.x, to.z); tx = w.x - p.x; tz = w.z - p.z; }
    const out = l < 0.2 ? { ...BOT_NEUTRAL } : { ...BOT_NEUTRAL, ...botStick(tx, tz), sprint: l > 1 };
    if (inb && P.inboundRead > 0 && l < 2.5 && l >= 0.2) Object.assign(out, botStick(tx, tz, Math.min(1, 0.35 + 0.26 * l)), { sprint: false });   // M89: he comes to a throw-in's ball at a speed he can stop from, or his run carries him back onto the court with it
    // jump: 0.3 s from now the ball is over the hands' reach, inside a jump, and close
    const T = 0.3, qy = b.y + v.y * T - 0.5 * g * T * T, qx = b.x + v.x * T - (p.x + pl.vx * T), qz = b.z + v.z * T - (p.z + pl.vz * T);
    if (pl.grounded && Math.hypot(qx, qz) < 0.65 && qy > reach - 0.05 && qy < reach + hop && (v.y < 1 || b.y > 3)) out.jump = true;
    return out;
  }

  // LOOK AHEAD for a loose ball (src/intercept.js): can it get there before the ball is dead and before an opponent? Its
  // anticipation (IQ, for now the overall IQ: botIq in src/botiq.js) sets how well it reads its own speed and theirs.
  look(role) {
    if (fiveFreeOn()) { const p = role === 'off' ? CTX.att : CTX.dfn, g = fiveChase(p); return { go: !!g, to: g, why: fiveChaser(p.team) !== p ? 'a teammate is nearer' : '' }; }   // M91: one man a team goes, any of the five (src/five.js)
    const st = this.ic.st[role] || (this.ic.st[role] = {}), A = icBodies(role), skill = botIq('anticipation', this);
    const d = icChase(st, A.me, A.foes, A.mates, skill, 0.6 * this.react);
    if (d.reading || d.holding) return d;
    if (st.counted !== st.t0) { st.counted = st.t0; if (d.go) this.ic.go++; else this.ic.skip++; }
    if (d.go !== st.said) { st.said = d.go; if (P.interceptOn > 0) log('BOT', this.name + ' (' + role + '): loose ball, ' + (d.go ? 'goes for it, there in ' + d.mine.t.toFixed(2) + ' s' + (d.theirs ? ' (opponent ' + d.theirs.t.toFixed(2) + ' s)' : '') : 'lets it go: ' + d.why)); }
    return d;
  }
  // Seconds of sprint, for the loose-ball study (never read by the game).
  meter(role, o) { const m = this.ic.mT, dt = Math.min(0.1, simTime - (m[role] ?? simTime)); m[role] = simTime; if (o && o.sprint) this.ic.sprintT += dt; }

  // M179: his list of where `man` was (hist), made again from the floor if it is of another job or man, he has not looked for a while, or the man was put elsewhere. True if it was.
  looksAt(job, man, lag) {
    if (!freshOn()) return false;
    const of = job + ' ' + man.id;
    if (this.histOf === of && !lookLost(this.hist[this.hist.length - 1], fivePos(man))) return false;
    this.histOf = of; this.hist = floorPast([man], lag).map(f => ({ t: f.t, ...f.m[0] })); return true;
  }
  // PERCEPTION: what a person would read off the screen. The defender is read as it was `react` seconds ago.
  view() {
    if (laneAllOn()) return this.viewAll();
    const p = playerBody.translation(), H = rules.on ? (rules.mode === 'half' ? HOOPS[0] : attacks(roles.pl)) : goalFor(p.x);
    const hx = H.x - p.x, hz = H.z - p.z, dRim = Math.hypot(hx, hz) || 1e-6, ux = hx / dRim, uz = hz / dRim;
    const t = defBody.translation();
    const lag = this.react + this.iq.readLag();
    if (this.looksAt('off', CTX.dfn, lag)) { this.hist = this.hist.map(({ t, x, z }) => ({ t, x, z })); this.histO = catchShootAllOn() ? floorPast(handsOthers(), lag) : null; }   // M179: the others in the same look
    this.hist.push({ t: simTime, x: t.x, z: t.z }); while (this.hist.length > 2 && this.hist[1].t < simTime - lag) this.hist.shift();
    if (catchShootAllOn()) { const O = this.histO || (this.histO = []); O.push({ t: simTime, m: handsOthers().map(q => ({ id: q.id, x: q.h.x, z: q.h.z, vx: q.h.vx || 0, vz: q.h.vz || 0 })) }); while (O.length > 2 && O[1].t < simTime - lag) O.shift(); }   // M172: the others as late as he sees his guard
    const q = def.on ? this.takes(CTX.dfn, lag) || this.hist[0] : null;
    let dDef = 99, along = 0, side = 0;
    if (q) { const dx = q.x - p.x, dz = q.z - p.z; dDef = Math.hypot(dx, dz); along = dx * ux + dz * uz; side = -dx * uz + dz * ux; }
    // the lane: shut when the defender is ahead of you toward the rim and close to the line
    const inLane = q && along > -0.2 && along < dRim + 0.5 && Math.abs(side) < 0.9 + 0.25 * Math.max(0, along);
    const lane = this.iq.lane(!q ? 1 : !inLane ? 1 : Math.min(1, Math.max(0, (Math.abs(side) - 0.2) / 0.9 + (along > 2.5 ? 0.25 : 0))));   // as it reads it
    // 2v2: the help defender standing in the lane shuts it the same way
    let lane2 = lane;
    if (twoOn() && CTX.help) {
      const h = this.takes(CTX.help) || CTX.help.h, dx = h.x - p.x, dz = h.z - p.z, al = dx * ux + dz * uz, sd = Math.abs(-dx * uz + dz * ux);
      if (al > -0.2 && al < dRim + 0.5 && sd < 0.9 + 0.25 * Math.max(0, al)) lane2 = Math.min(lane, this.iq.lane(Math.min(1, Math.max(0, (sd - 0.2) / 0.9 + (al > 2.5 ? 0.25 : 0)))));
    }
    const feet = { x: p.x, z: p.z }, three = isThreeSpot(feet, H);
    return { p, H, dRim, ux, uz, q, dDef, along, side, lane: lane2, three, speed: Math.hypot(pl.vx, pl.vz), closing: pl.vx * ux + pl.vz * uz };
  }
  // M104 (P.laneAll, 5v5): THE SAME VIEW WITH ALL FIVE DEFENDERS IN IT, each read as late as the guard alone was (`react` plus IQ's read lag). D: every one of
  // them ({ q, x, z, vx, vz, d, along, side }, along and side on his line to the rim). q, dDef, along, side: the nearest, whoever he is. ahead: the nearest body in front
  // of him on the way to the rim. near: how near the rim he can get before somebody is there (laneNear), as his drive read (IQ) sees it. lane: the same
  // as the 0 to 1 the rest of the bot reads: 1 he gets to the rim, 0 he is stopped outside layup range.
  viewAll() {
    const p = playerBody.translation(), H = rules.on ? (rules.mode === 'half' ? HOOPS[0] : attacks(roles.pl)) : goalFor(p.x), me = CTX.att;
    const hx = H.x - p.x, hz = H.z - p.z, dRim = Math.hypot(hx, hz) || 1e-6, ux = hx / dRim, uz = hz / dRim, lag = this.react + this.iq.readLag();
    const h = this.hist5 && this.hist5.me === me && simTime - this.hist5.last < 0.1 ? this.hist5 : (this.hist5 = { me, s: [] }); h.last = simTime;   // a new spell on the ball starts from now
    h.s.push({ t: simTime, m: botFoes(me) }); while (h.s.length > 2 && h.s[1].t < simTime - lag) h.s.shift();
    const D = h.s[0].m.map(o => ({ ...o, ...this.takes(o.q, lag) })).map(o => { const dx = o.x - p.x, dz = o.z - p.z; return { ...o, d: Math.hypot(dx, dz), along: dx * ux + dz * uz, side: -dx * uz + dz * ux }; });
    let q = null, ahead = null;
    for (const o of D) { if (!q || o.d < q.d) q = o; if (o.along > 0 && o.along < dRim + 0.5 && Math.abs(o.side) < 0.9 + 0.25 * o.along && (!ahead || o.d < ahead.d)) ahead = o; }
    const V = { p, H, dRim, ux, uz, D, q, ahead, dDef: q ? q.d : 99, along: q ? q.along : 0, side: q ? q.side : 0, three: isThreeSpot({ x: p.x, z: p.z }, H), speed: Math.hypot(pl.vx, pl.vz), closing: pl.vx * ux + pl.vz * uz };
    V.near = (1 - this.iq.lane(0)) * this.laneNear(V); V.lane = Math.max(0, 1 - V.near / P.layupRange);   // IQ: a poor read thinks he gets nearer than he will
    return V;
  }
  // How near the rim (m) he can get on the straight line before a defender is there: 0 when nobody can be. For every point of the line: can a defender's body be on
  // it (two body radii, from where he stands and how he moves, at his own top speed) by the time the handler's own body gets to it.
  laneNear(V) {
    const p = V.p, G = 2 * PR, me = V.me || this.runner();
    const A = V.D.map(o => ({ o, a: icActor(o.x, o.z, o.vx, o.vz, ownTop(o.q), P.defAccel, 0, G, 0.1) }));
    for (let r = G; r <= V.dRim; r += 0.25) {
      const x = p.x + V.ux * r, z = p.z + V.uz * r, t = icArrive(me, p.x + V.ux * (r - G), p.z + V.uz * (r - G));
      if (A.some(({ o, a }) => Math.hypot(o.x - x, o.z - z) <= G ? o.along > 0 : icArrive(a, x, z) <= t)) return V.dRim - (r - G);
    }
    return 0;
  }
  runner() { const p = playerBody.translation(); return icActor(p.x, p.z, pl.vx, pl.vz, ownTop(CTX.att) * (P.ownSpeed > 0 ? P.ownDribbleShare : P.dribbleSpeedMult), P.accel, 0, 0, 0); }   // the handler himself, dribbling at a sprint
  // M104: what a drive is worth: his best shot from the points he can get to on the way in, with the contest the five could make by then. A shot off the dribble outside
  // layup range counts K.moveShot, as the shoot option counts it.
  driveShot(V) {
    const me = V.me || this.runner(), go = V.dRim - V.near, pts = []; for (let s = go; s > 0.5; s -= 1) pts.push(s); if (!pts.length) pts.push(go);
    let best = null;
    for (const s of pts) {
      const at = { x: V.p.x + V.ux * s, z: V.p.z + V.uz * s }, left = V.dRim - s, three = isThreeSpot(at, V.H), c = this.iq.contest(this.contestThere(V, at, icArrive(me, at.x, at.z)));
      const f = this.shotValue(Math.max(1, left), three, c), v = f.ep * (three ? this.w.three : 1) * (left > P.layupRange ? this.k.moveShot : 1);
      if (!best || v > best.v) best = { v, at: left, c };
    }
    return best;
  }
  // The contest at a place t s from now: each defender as near it as he can be by then, standing with a hand up.
  contestThere(V, at, t) {
    const hx = V.H.x - at.x, hz = V.H.z - at.z; let c = 0;
    for (const o of V.D) {
      const dx = at.x - o.x, dz = at.z - o.z, d = Math.hypot(dx, dz) || 1e-6, d1 = Math.max(DEF_GAP, d - botCover(o, dx / d, dz / d, t)); if (d1 > P.defContestRange + 1) continue;
      const ang = Math.acos(Math.max(-1, Math.min(1, -(dx * hx + dz * hz) / (d * (Math.hypot(hx, hz) || 1e-6))))) * 180 / Math.PI;
      c = Math.max(c, botAsDef(o.q, () => defContestModel({ d: d1, ang, handY: defReach(), relY: this.relY(), effort: 'stand' }).c));
    }
    return c;
  }
  relY() { return playerBody.translation().y - PLFEET + 0.5 * P.plHeight + 0.79 * P.plWingspan + 0.3; }
  // The contest a shot from here would draw, through the defender's own contest model (src/defender.js).
  // How fast the defender is coming at you right now (m/s), read off its body: a closeout eats the open look.
  // M161: how near each man can really be when the ball leaves the hand (botNearAt), the nearest of them; nearOf: one man's, by his body (null: the guard).
  nearOf(V, q) {
    const T = BOT_SHOT_HOLD(), t = q ? fivePos(q) : defBody.translation(), v = q ? fiveVel(q) : def;
    return botNearAt({ x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }, V.p, V.H || goalFor(V.p.x), ownTop(q || CTX.dfn), T);
  }
  // M172: every man he sees (menSeen: as late as he sees them), each with r, how near he can be when the ball leaves the hand (botManAt).
  // Each is read from where he was when he saw him (age s ago), over that time and the shot's hold, so he is never seen sooner than he is.
  seenAtRelease(V) {
    const T = BOT_SHOT_HOLD(), H = V.H || goalFor(V.p.x), G = CTX.att && fiveFreeOn() ? guardOf(CTX.att) : CTX.dfn, lag = this.react + this.iq.readLag();
    let men;
    if (V.D) { const age = simTime - this.hist5.s[0].t; men = V.D.map(o => ({ ...o, age })); }
    else men = [...(def.on ? [CTX.dfn] : []), ...handsOthers()].map(q => { const s = this.takes(q, lag); if (s) return { q, ...s, age: lag };
      if (q === CTX.dfn && V.q) { const h = this.hist[0]; return { q, x: V.q.x, z: V.q.z, vx: def.vx, vz: def.vz, age: h ? simTime - h.t : 0 }; }
      const O = this.histO && this.histO[0], o = O && O.m.find(o => o.id === q.id); if (o) return { q, x: o.x, z: o.z, vx: o.vx, vz: o.vz, age: simTime - O.t };
      const t = fivePos(q), v = fiveVel(q); return { q, x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0, age: 0 }; });
    return men.map(o => { const r = botManAt(o, V.p, H, ownTop(o.q), T + Math.max(0, o.age), o.q === CTX.dfn || o.q === G, botGoes(o.q, o, V.p, CTX.att)), a = Math.max(0, o.age);   // where he is now, as the read has him: for the contest's angle
      return { ...o, r, x: o.x + o.vx * a, z: o.z + o.vz * a }; });
  }
  nearAtRelease(V) {
    if (catchShootAllOn()) return Math.min(99, ...this.seenAtRelease(V).map(o => o.r));
    if (V.D) return Math.min(99, ...V.D.map(o => o.d > 8 ? o.d : this.nearOf(V, o.q)));
    return def.on ? this.nearOf(V, null) : 99;
  }
  closeout(V) {
    if (!def.on) return 0;
    const t = defBody.translation(), rx = V.p.x - t.x, rz = V.p.z - t.z, d = Math.hypot(rx, rz) || 1;
    return Math.max(0, (def.vx * rx + def.vz * rz) / d);
  }
  contestHere(V, toward = 0) {
    if (catchShootAllOn()) {   // M172: every man he sees, each as near as he can really be at the release, with his own build; only the guard jumps at a jump shot
      let c = 0; for (const o of this.seenAtRelease(V)) { const dx = o.x - V.p.x, dz = o.z - V.p.z, d = Math.hypot(dx, dz) || 1e-6, dc = Math.min(d - this.k.contestLead, o.r); if (dc > P.defContestRange + 1) continue;
        const ang = Math.acos(Math.max(-1, Math.min(1, (dx * V.ux + dz * V.uz) / d))) * 180 / Math.PI, effort = o.q === CTX.dfn && d <= P.defBlockRange ? 'jump' : 'stand';
        c = Math.max(c, botAsDef(o.q, () => defContestModel({ d: Math.max(DEF_GAP + 0.1, dc), ang, handY: defReach(), relY: this.relY(), effort }).c)); }
      return c;
    }
    if (!V.q) return 0;
    if (V.D) {   // M104: the worst of the five, each with his own build and his own closeout; only the guard jumps at a jump shot
      let c = 0; for (const o of V.D) { if (o.d > P.defContestRange + 2) continue;
        const ang = Math.acos(Math.max(-1, Math.min(1, o.along / Math.max(0.01, o.d)))) * 180 / Math.PI, effort = o.q === CTX.dfn && o.d <= P.defBlockRange ? 'jump' : 'stand';
        const dc = catchShootOn() ? Math.min(o.d - this.k.contestLead, this.nearOf(V, o.q)) : o.d - this.k.contestLead - botToward(V, o.q) * 0.35;   // M161: a closeout as far as he can really come, braking
        c = Math.max(c, botAsDef(o.q, () => defContestModel({ d: Math.max(DEF_GAP + 0.1, dc), ang, handY: defReach(), relY: this.relY(), effort }).c)); }
      return c;
    }
    const relY = playerBody.translation().y - PLFEET + 0.5 * P.plHeight + 0.79 * P.plWingspan + 0.3;
    const ang = Math.acos(Math.max(-1, Math.min(1, V.along / Math.max(0.01, V.dDef)))) * 180 / Math.PI;
    const effort = V.dDef <= P.defBlockRange ? 'jump' : 'stand';
    // it closes out while the shot loads: expect it about 0.7 m nearer than now (measured against the logged contests)
    const dc = catchShootOn() && def.on ? Math.min(V.dDef - this.k.contestLead, this.nearOf(V, null)) : V.dDef - this.k.contestLead - toward * 0.35;   // M161, as above
    return defContestModel({ d: Math.max(DEF_GAP + 0.1, dc), ang, handY: defReach(), relY, effort }).c;
  }
  // BLOCK READ (issue #195): would this shot be blocked? Asks the real block model (src/defender.js defBlockModel) with the
  // defender's own height, reach, vertical and block rating, from where it expects the defender to be at the release and
  // whether it jumps (it jumps defReaction after the shot starts when inside defBlockRange). Returns 0..1: the share of a few
  // timing/distance variations in which the ball's path meets the hand (a near miss counts part). 0 when there is no defender.
  blockHere(V, toward = 0, man = null, seen = null) {   // a dunk: dunkHere, below. seen (M172): the man as he sees him, with r (seenAtRelease)
    if (!def.on || !V.q || V.dRim <= P.layupRange) return 0;
    if (catchShootAllOn() && !man) { let b = 0; for (const o of this.seenAtRelease(V)) if (o.r < 3.5) b = Math.max(b, botAsDef(o.q, () => this.blockHere(V, 0, o.q, o))); return b; }   // M172: every man who can be near at the release
    if (V.D && !man) { let b = 0; for (const o of V.D) if (o.d < 3.5) b = Math.max(b, botAsDef(o.q, () => this.blockHere(V, botToward(V, o.q), o.q))); return b; }   // M104: the worst of the five
    const pp = playerBody.translation(), t = seen || (man ? fivePos(man) : defBody.translation()), R = shooterRelease(pl), hold = Math.max(0.05, R.fill * R.at);
    // where the ball leaves the hand: the shooting pocket, plus the hop (a jump shot releases a share P.shotReleaseAt of the way up)
    const hv = P.jumpSpeed * Math.sqrt(P.shotJumpScale), ht = P.shotReleaseAt * hv / P.gravity, a = plAnchor('shoot', pp, pl.yaw);
    const from = { x: a.x, y: a.y + hv * ht - 0.5 * P.gravity * ht * ht, z: a.z };
    // the planned aim (rim centre, a hair long): not basketAim, which draws the shot's random spread and eats the meter's result
    const H = goalFor(from.x), hx = H.x - from.x, hz = H.z - from.z, hl = Math.hypot(hx, hz) || 1, aim = { x: H.x + hx / hl * P.shotAimDepth, y: H.y, z: H.z + hz / hl * P.shotAimDepth }, v = shotVelocity(from, aim, { x: 0, y: 0, z: 0 }).v;
    // where the defender will be at the release, measured from the release point like the block check does: on the line from
    // there to it now, closing out by blockLead (a bot defender tracks the handler and arrives about a third of a metre nearer
    // by the release, further for a closeout it can already be seen making), facing as now
    const dx0 = t.x - a.x, dz0 = t.z - a.z, d00 = Math.hypot(dx0, dz0) || 1, ux = dx0 / d00, uz = dz0 / d00;
    const dR = Math.max(DEF_GAP + 0.05, catchShootOn() ? Math.min(d00 - this.k.blockLead, d00 - (Math.hypot(t.x - pp.x, t.z - pp.z) - (seen ? seen.r : this.nearOf(V, man)))) : d00 - this.k.blockLead - toward * 0.35), yaw = man && man !== CTX.dfn ? fiveVel(man).yaw : def.yaw, canJump = !man || man === CTX.dfn;   // the others never jump at a jump shot; M161: dR as near as he can really come (nearOf)
    let sum = 0, n = 0;
    for (const [dd, dt] of [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.07], [0, -0.07]]) {
      const d = Math.max(DEF_GAP + 0.05, dR + dd);   // it jumps if the shot starts inside its block range, read off where it stands now
      const jumps = canJump && (P.defJumps === 'always' || (P.defJumps === 'auto' && P.defBlockRange > 0 && d00 <= P.defBlockRange * this.k.blockReach));
      const jIn = jumps ? P.defReaction + dt - hold : -1;   // s from the release to the take-off (negative: already in the air)
      let fy = 0, dvy = 0, gr = true, vx = 0, vz = 0;
      if (jumps && jIn < 0) { const tau = -jIn; dvy = defTakeoff() - P.gravity * tau; fy = defTakeoff() * tau - 0.5 * P.gravity * tau * tau; gr = fy <= 0; if (gr) { fy = 0; dvy = 0; } else { vx = -ux * P.defLunge; vz = -uz * P.defLunge; } }
      const b = defBlockModel({ from, v, shooter: { x: a.x, z: a.z }, def: { x: a.x + ux * d, z: a.z + uz * d, feetY: fy, vx, vy: dvy, vz, grounded: gr, jumpIn: jumps && jIn >= 0 ? jIn : -1, riseG: 0, yaw } });
      sum += b.step > 0 ? 1 : Math.max(0, 1 - b.clear / this.k.blockMargin); n++;
    }
    return sum / n;
  }
  // M128 (P.dunkBlock): THE SAME QUESTION FOR A DUNK. Would a hand stop it? He flies his own dunk from here (the window, the jump and the line the game would give him) and lets
  // every defender he sees near do what a defender does, with the game's own hand (src/defender.js dunkHandStep, dunkMeet): step in front of the rim as far as he can while the gather
  // lasts, go up at it if it starts in his range, his hand to the ball, each with his own body. Three goes (they jump on time, a little early, a little late). Returns 0..1.
  // 0 with nobody near, so an open dunk is judged as ever. Read again at most every 0.1 s.
  // live (M130): the same question about the dunk he has begun: from the gather or the flight he is in, with the hands and the jumps as they are by now.
  dunkHere(V, live = false) {
    if (!(P.dunkBlock > 0) || !def.on || !CTX.att) return 0;
    const C = this.dunkRead; if (!live && C && C.me === CTX.att && simTime - C.t < 0.1 - 1e-9 && simTime >= C.t) return C.p;
    const c = { me: CTX.att, t: simTime, p: 0 }; if (!live) this.dunkRead = c;
    const men = live ? this.menSeen(V) : V.D ? V.D : [...(V.q ? [{ q: CTX.dfn, x: V.q.x, z: V.q.z, vx: def.vx, vz: def.vz }] : []), ...handsOthers().map(q => ({ q, x: q.h.x, z: q.h.z, vx: q.h.vx, vz: q.h.vz }))];
    const a = approach(), H = goalFor(V.p.x), L = live ? this.dunkBegun(a, H) : null, w = live ? L : dunkWindowFor(a); if (!w || !w.ok) return 0;
    const near = men.filter(o => (o.q === CTX.dfn || P.handsAll > 0) && Math.min(Math.hypot(o.x - H.x, o.z - H.z), Math.hypot(o.x - V.p.x, o.z - V.p.z)) < 3); if (!near.length) return 0;
    // his dunk: the gather, then the jump from where it leaves him (requestFinish, finishPlan)
    const k = finGatherKeep(); let dur = !live && P.finGather > 0 ? finishGatherEnd(a, Math.max(P.dunkStandoff + 0.25, w.near)) : 0; const d0 = Math.max(P.dunkStandoff, a.rimDist - Math.max(0, a.closing) * k * dur), pre = a.closing > 1 ? Math.min(P.finRunIn, Math.max(0, d0 - w.far) / a.closing) : 0;
    const more = !L && finStrideOn() && a.closing > 1 ? Math.min(finStretch(a), Math.max(0, d0 - w.far - pre * a.closing)) : 0; if (more) dur += more / (a.closing * k);   // M147: the strides reach out as requestFinish has them
    const d = L ? L.d : Math.max(P.dunkStandoff, d0 - pre * Math.max(0, a.closing) - more), t0 = L ? L.t0 : pre + dur, g = P.gravity, p = V.p, ux = L ? L.ux : (H.x - p.x) / (a.rimDist || 1), uz = L ? L.uz : (H.z - p.z) / (a.rimDist || 1), feet = L ? L.feet : p.y - PLFEET, j = L ? L.j : dunkJump(w, d);
    const vy = Math.sqrt(2 * g * Math.max(0.05, j.vert)), tUp = vy / g, hand = H.y + P.dunkClear, yaw = Math.atan2(ux, uz), me = { yaw, h: P.plHeight, ws: P.plWingspan, m: P.plWeight, str: P.rateStrength }, stop = t0 + j.tD + 0.12, dt = 1 / 60;
    const f = { H, takeoff: { x: H.x - ux * d, z: H.z - uz * d }, ux, uz, vert: j.vert, vy, tUp, tA: j.tD, carry: j.carry, handPeak: hand, apex: { y: feet + PLFEET + j.vert } }, pd = L && L.pd ? L.pd : { finish: 'dunk', plan: f, T: { x: H.x, y: Math.max(hand - 0.1, H.y + 0.04), z: H.z } }; if (!L || !L.pd) pd.move = dunkMove(f, H);
    const lag = P.defReaction, n = Math.round(lag / dt), tl = finishTimeline(pd), run = (a.rimDist - d) / Math.max(1e-3, t0), path = [];
    for (let t = L ? -n * dt : 0; t <= stop; t += dt) {              // his body and the ball, step by step
      const s = t - t0, air = s > 0, m = air ? d - j.carry * s : a.rimDist - run * t, G = L && !air ? L.ground(t) : null, x = G ? G.x : H.x - ux * m, z = G ? G.z : H.z - uz * m, rise = !air ? 0 : s <= tUp ? vy * s - 0.5 * g * s * s : j.vert - 0.5 * g * P.fallMultiplier * (s - tUp) ** 2;
      const b = { ...me, x, z, feetY: feet + Math.max(0, rise), vx: G ? G.vx : ux * (air ? j.carry : run), vz: G ? G.vz : uz * (air ? j.carry : run), vy: !air ? 0 : s <= tUp ? vy - g * s : -g * P.fallMultiplier * (s - tUp) };
      const q = air ? tl.ballAt(s) : plAnchor('hold', { x, y: p.y, z }, yaw), u = path.length ? path[path.length - 1].q : q;
      path.push({ t, b, q, air, v: path.length ? { x: (q.x - u.x) / dt, y: (q.y - u.y) / dt, z: (q.z - u.z) / dt } : { x: b.vx, y: 0, z: b.vz } });
    }
    const at = L ? { x: H.x - ux * d, z: H.z - uz * d } : path[Math.min(path.length - 1, Math.round(t0 / dt))].b;
    const stopped = (o, off, by = 0) => {                      // does this man stop it, jumping off s later than on time?
      const M = dunkMan(o.q), K = L ? L.hand(o.q) : { side: null }, h0 = L ? fiveHigh(o.q) : 0, hv = h0 > 0.02 ? (o.q === CTX.dfn ? def.vy : roleMotion(o.q).vy) || 0 : 0, gx = at.x + ux * DEF_GAP - o.x, gz = at.z + uz * DEF_GAP - o.z, gl = Math.hypot(gx, gz) || 1, inRange = Math.hypot(o.x - at.x, o.z - at.z) <= P.defBlockRange + 1 && P.defJumps !== 'never', v0 = jumpSpeedOf(o.q), tj = t0 + lag + off, gone = L && !(h0 > 0.02) && t0 + lag < -0.07; let out = K.out || 0;   // gone (live): he would be up by now if he were going up
      for (let i = n; i < path.length; i++) {
        const c = path[i], S = path[i - n], s = c.t - tj, up = inRange && s > 0 && !gone, go = h0 > 0.02 ? 0 : Math.min(gl, botCover(o, gx / gl, gz / gl, Math.min(c.t, inRange ? tj : c.t))), th = v0 / g, hu = Math.min(c.t, Math.max(0, hv) / g), fy = h0 > 0.02 ? Math.max(0, h0 + hv * (hv > 0 ? hu : c.t) - 0.5 * g * hu * hu - 0.5 * g * P.fallMultiplier * (c.t - hu) ** 2) : !up ? 0 : s <= th ? v0 * s - 0.5 * g * s * s : Math.max(0, v0 * th / 2 - 0.5 * g * P.fallMultiplier * (s - th) ** 2);
        const b = { ...M, x: o.x + gx / gl * (go + by), z: o.z + gz / gl * (go + by), feetY: fy, vx: 0, vz: 0, vy: h0 > 0.02 ? (fy <= 0 ? 0 : hv - g * hu - g * P.fallMultiplier * (c.t - hu)) : fy > 0 ? (s <= th ? v0 - g * s : -g * P.fallMultiplier * (s - th)) : 0, grounded: !(fy > 0) }; b.yaw = Math.atan2(c.b.x - b.x, c.b.z - b.z);
        if (c.t < out) continue;
        dunkHandStep(K, b, { x: S.q.x, y: S.q.y, z: S.q.z, wx: S.v.x, wy: S.v.y, wz: S.v.z, bx: S.b.x, bz: S.b.z, feet: S.b.feetY, vx: S.b.vx, vy: S.b.vy, vz: S.b.vz, up: S.air }, lag, c.b, H, dt, c.t);
        const m = dunkMeet(K, b, c.q, c.v, c.b, H, c.air ? 1 : 2); if (!m) continue; if (m.stop) return true;
        if (dunkLost(K, m, c.t)) out = K.out;
      }
      return false;
    };
    const goes = live ? [[0, 0], [0.07, 0], [-0.07, 0], [0, 0.25], [0, -0.25]] : [[0, 0], [0.07, 0], [-0.07, 0]];   // live: and a little nearer or further than he takes them to be, as blockHere has it: by now most have jumped, and only where they are is open
    for (const [off, by] of goes) if (near.some(o => stopped(o, off, by))) c.p += 1 / goes.length;
    return c.p;
  }
  // M130: the dunk now begun, as dunkHere reads one: where he leaves the floor (d from the rim, t0 s from now, below 0 once he has), his jump, and each man's hand as it is. null: a dunk taken out of the air (an alley-oop): not read.
  dunkBegun(a, H) {
    const G = pl.finGather, pd = ctl.pending, p = playerBody.translation(), hand = q => { const k = (q === CTX.dfn ? def : q.d.def).dk; return !k || !k.side || k.end || k.id !== DUNKB.id ? { side: null } : { ...k, held: null, out: k.out - simTime, o: k.o ? { ...k.o, held: null } : k.o }; };
    if (!G) { const f = pd.plan, v = { vx: f.ux * f.speed, vz: f.uz * f.speed }, t0 = pd.start - simTime; return f.air || pd.oop || !f.apex ? null : { ok: true, d: f.d, t0, ux: f.ux, uz: f.uz, feet: f.apex.feet - f.vert, j: { vert: f.vert, carry: f.carry, tD: f.tA }, ground: t => ({ x: f.takeoff.x + v.vx * (t - t0), z: f.takeoff.z + v.vz * (t - t0), ...v }), pd, hand }; }
    // the gather goes on along his run, braking (stepFinishGather): m: how far along it he is t s from now, in seconds of its first speed
    const t0 = Math.max(0, G.dur - G.t), br = P.finGatherBrake, S = G.hold > 0 ? t => finGatherPath(G, G.t + t) : t => { const T = G.t + t, u = Math.max(0, Math.min(1, T / G.dur)); return Math.min(T, 0) + G.dur * (u - br * (u * u * u - u * u * u * u / 2)); }, m = t => S(Math.min(t, t0)) - S(0);
    const ground = t => { const k = finGatherPace(G, G.t + t); return { x: p.x + G.vx0 * m(t), z: p.z + G.vz0 * m(t), vx: G.vx0 * k, vz: G.vz0 * k }; }, at = ground(t0), dx = H.x - at.x, dz = H.z - at.z, d = Math.max(P.dunkStandoff, Math.hypot(dx, dz)), l = Math.hypot(dx, dz) || 1;
    const w = dunkWindow(p.y - PLFEET, Math.hypot(at.vx, at.vz), Math.min(1, G.closing0 / Math.max(0.1, P.sprintSpeed)), H); if (!w.ok) return null;
    return { ok: true, d, t0, ux: dx / l, uz: dz / l, feet: p.y - PLFEET, j: dunkJump(w, d), ground, pd: null, hand };
  }
  // Is the dunk still the better finish, with the hand he sees (his IQ: iq.blockSeen) in its way, than laying it up from here? An open one is never weighed.
  dunkWorth(V) {
    const b = this.iq.blockSeen(this.dunkHere(V)); if (!(b > 0)) return true;
    const ep = 2 * P.dunkOpen * (1 - b) - this.k.blockLoss * b, lay = this.shotValue(1, false, this.iq.contest(this.contestHere(V, this.closeout(V)))).ep, ok = ep >= lay;
    if (!ok && !(simTime - (this.dunkNo ?? -9) < 1)) { this.dunkNo = simTime; log('BOT', this.name + ': not the dunk: a hand would be on the ball (' + b.toFixed(2) + ', worth ' + ep.toFixed(2) + ' against ' + lay.toFixed(2) + ' for a layup)'); }
    return ok;
  }
  // Expected points of a shot from `dist` m with contest c, and the factors behind it.
  shotValue(dist, three, c, of = null) {   // of (M130): a team-mate's ratings, with his own hands' timing
    // what it believes about its own shooting (IQ: low shot IQ overrates itself)
    const R = shooterRelease(pl), rt = of || this.iq.ratings(shooterRatings(pl));
    const ch = makeChance({ dist, three, ratings: rt, contest: c, meter: { result: 'green' } }, P).p;
    const sd = Math.max(0.005, this.iq.timingSd(this.iq.execSd(this.timingSd))), half = (R.size * R.fill) / 2, pGreen = botErf(half / (sd * Math.SQRT2));
    // off the green: how far off on average (a normal's tail beyond the green's edge), as the meter grades it
    const bad = Math.min(1, Math.max(0.02, (0.8 * sd + 0.4 * sd - half * 0.5) / (P.meterFalloff * R.fill)));
    const off = makeChance({ dist, three, ratings: rt, contest: c, meter: { result: 'late', bad } }, P).p;
    const p = pGreen * ch + (1 - pGreen) * off;
    return { ep: (three ? 3 : 2) * p, p, pGreen, c };
  }

  // What a drive from this view is worth (points), and its parts.
  driveWorth(V) {
    const K = this.k, way = V.D ? this.driveShot(V) : null, fin = way ? { ep: way.v } : this.shotValue(1.0, false, V.lane > 0.6 ? 0.25 : 0.7);   // M104: his best shot from as near as he can get
    const far = Math.max(0, V.dRim - 3) * K.driveFar, tight = (V.D ? V.ahead && V.ahead.d < 0.9 : V.dDef < 0.9 && V.along > 0) ? K.driveTight : 0;
    return { way, fin, far, tight, s: fin.ep * (way ? 1 : K.driveBase + K.driveLane * V.lane) * this.w.drive - far - tight };
  }

  // DECIDE: score every option, keep the best (hysteresis: the current one gets +0.06).
  decide(V) {
    const w = this.w, K = this.k, iq = this.iq, clock = rules.on && P.shotClock > 0 ? rules.shot : 24, cleared = !rules.on || rules.mode !== 'half' || rules.cleared;
    const opts = [];
    if (!this._iqSaid) { this._iqSaid = true; if (iq.g.selfKnowledge > 0) log('BOT', this.name + ': ' + iq.selfText(shooterRatings(pl))); }
    const c = iq.contest(this.contestHere(V, this.closeout(V))), sv = this.shotValue(V.dRim, V.three, c);
    const feel = clock / iq.clockScale(), urgency = feel < K.urgentClock ? K.urgentBonus : feel < K.lateClock ? K.lateBonus : 0;   // low clock IQ feels the clock late
    const settled = V.speed < K.moveSpeed || V.dRim < P.layupRange ? 1 : K.moveShot;             // a shot on the move is harder to set up
    // discipline: a shot of the kind the plan went looking for counts a little more, another kind a little less
    // a defender right on you blocks a jumper (its hand is over the release): read off the body in front of you, now
    // and one closing out fast will be on you by the release: where it will be after the shot's hold time
    const tn = defBody.translation(), rx = V.p.x - tn.x, rz = V.p.z - tn.z, dNow = def.on ? Math.hypot(rx, rz) : 99;
    const toward = def.on && dNow > 0.01 ? Math.max(0, (def.vx * rx + def.vz * rz) / dNow) : 0, dRel = catchShootOn() ? this.nearAtRelease(V) : V.D ? Math.min(99, ...V.D.map(o => { const t = fivePos(o.q); return Math.hypot(V.p.x - t.x, V.p.z - t.z) - botToward(V, o.q) * 0.45; })) : dNow - toward * 0.45;   // M104: the nearest of the five by then; M161: where each can really be
    this.relSeen = { t: simTime, d: dRel };   // M172: what he read, for tools/catch-shoot.js (read only by tools)
    const blockSeen = iq.blockSeen(this.blockHere(V, this.closeout(V)));
    const smother = catchShootAllOn() ? 1 : iq.smother(dRel < K.smotherDist && V.dRim > P.layupRange ? K.smother : 1);   // M172: the man near the release is in the contest and the block already: counted once
    // shot IQ: a smart shooter doesn't force the shot it planned over a hand: the bonus fades with the contest it sees
    const kind = V.three ? 'three' : V.dRim < P.closeRange ? 'rim' : 'mid', fits = !this.plan || this.plan === kind ? 1 + K.planBonus * iq.planBonus(c, this.iqForce) : K.planMiss;
    // a long two (a step inside the arc) is the worst shot on the floor: worth stepping back for while the clock allows
    const longTwo = iq.longTwo(!V.three && V.dRim > K.longTwoDist && clock > K.longTwoClock ? K.longTwo : 1);
    const deep = K.deepCost ? K.deepCost * Math.max(0, V.dRim - K.deepDist) : 0;
    if (cleared) opts.push({ k: 'shoot', s: sv.ep * w.shoot * (V.three ? w.three : 1) * settled * fits * smother * longTwo * (1 - blockSeen) + urgency * smother - deep - K.blockLoss * blockSeen, f: { ep: sv.ep, block: blockSeen, make: sv.p, green: sv.pGreen, contest: c, plan: fits, smothered: smother, clock: urgency, ...(deep ? { deep } : {}) } });
    if (cleared) {
      // drive: a finish at the rim, worth more the more open the lane; long drives cost a little
      const { way, fin, far, tight, s } = this.driveWorth(V);
      // a drive under way is a commitment: it keeps going for a while even as the defender gets back in front
      const commit = this.choice && this.choice.k === 'drive' && simTime - this.since < K.driveCommitTime ? K.driveCommit : 0, planned = this.plan === 'rim' ? K.drivePlanned : 0;
      const tired = botTiredTarget(this);   // M77: a tired man is a target (src/fatigue.js)
      opts.push({ k: 'drive', s: s + commit + planned + tired, f: { finish: fin.ep, lane: V.lane, ...(way ? { near: V.near, from: way.at, contest: way.c } : {}), far, tight, commit, plan: planned, ...(fatigueOn() ? { tired } : {}) } });
    }
    // attack a spot: a pull-up spot a step or two to the side the defender isn't on, or into range from deep
    {
      // worth what a possession is worth later: about a point early in the clock, less as it runs down
      const base = cleared ? (K.attackBase + K.attackEarly * Math.min(1, clock / 16)) * w.patience : 1.2, stuck = this.choice && this.choice.k === 'attack' && simTime - this.since > K.attackStuckTime ? K.attackStuck : 0;
      opts.push({ k: 'attack', s: base * w.attack - stuck + (this.tempo || 0) + (V.dDef < 1.2 ? K.attackClose : 0), f: { base, stuck, tempo: this.tempo || 0 } });
    }
    // pass (teammate on the floor): when the defender is tight and the teammate is open, give it up and cut
    if (fiveFreeOn()) opts.push(...this.passOptions(V, sv, clock));
    else if (P.mateOn && ctl.state !== 'mate' && !(P.inboundRead > 0 && rules.on && isOut(mate.x, mate.z, 0.3))) {   // M89: a man still out of bounds (the thrower, just after his throw-in) is no receiver, as M90 in 5v5
      const { ok, hp } = this.mateLane(V.p);
      if (ok) {
        const tight = V.dDef < 1.2 ? K.passTight : 0, late = clock < 12 ? -K.passLate : 0, called = mate.calledT > simTime - 1.5 ? 0.5 : 0;   // 2v2: a person off the ball called for it
        // 2v2: the teammate is a full player who can score too, so moving the ball is worth more, and more again the
        // more open they are than the handler (their guard further from them than the handler's is from the ball)
        const share = twoOn() ? 0.45 + (hp ? 0.5 * Math.max(0, Math.min(1, (Math.hypot(hp.x - mate.x, hp.z - mate.z) - V.dDef) / 2)) : 0) : 0;
        opts.push({ k: 'pass', s: (K.passBase + tight + late + called + share) * (this.w.pass ?? 1) * iq.passValue(), f: { open: 1, tight, late, called, share } });
      }
    }
    if (V.dRim < 4.5 && V.lane < 0.4 && V.speed < 1) opts.push({ k: 'reset', s: K.resetBase * w.patience * (clock > 8 ? 1 : K.resetLate), f: { stuck: 1 } });
    if (!cleared) opts.push({ k: 'reset', s: 2, f: { clear: 1 }, rule: true });
    // DEAD BALL (the dribble was picked up, src/handling.js): no drive, no spot to go to. Shoot, pass, or hold it on the
    // pivot (body between the ball and the defender) while the teammate gets open and the closely-guarded count allows
    if (deadBall()) {
      const left = P.closeGuard > 0 ? P.closeGuard - rules.closeT : 9, shot = opts.find(o => o.k === 'shoot') || { k: 'shoot', s: sv.ep, f: { ep: sv.ep } };
      for (let i = opts.length - 1; i >= 0; i--) if (opts[i].k !== 'pass') opts.splice(i, 1);
      if (fiveFreeOn() && left < 2) for (const o of opts) { o.s += 1; o.f.dead = 1; }   // M95: a pass beats the count as well as a shot does (the shot gets the same below): a 1% heave is not worth more than an open man
      // half court, not cleared yet: a basket would not count (src/rules.js), so a shot is no option; pass it to the
      // teammate or hold it on the pivot (a dead ball can't walk out to the arc)
      if (cleared) { shot.f.dead = 1; shot.s += left < 2 ? 1 : 0; opts.push(shot); }
      if ((P.mateOn && left > 2) || !cleared) opts.push({ k: 'hold', s: 0.6 * w.patience, f: { dead: 1, left, ...(cleared ? {} : { clear: 1 }) } });
      for (const o of opts) o.rule = true;
    }
    // M102: a live ball and no way to start a dribble that lives: it is worth what he would have once it died (a pass, a shot, the ball held), and he may as well hold it now, live
    else if (this.startsDribble() && !this.finishNow(V) && !this.roomAny(V)) {
      const left = P.closeGuard > 0 ? P.closeGuard - rules.closeT : 9;
      if (left > 2) opts.push({ k: 'hold', s: 0.6 * w.patience, f: { live: 1, left } });
      const dead = Math.max(-1, ...opts.filter(o => /^(pass|shoot|hold)$/.test(o.k)).map(o => o.s));
      if (left > 2) for (const o of opts) if (/^(drive|attack|reset)$/.test(o.k)) { o.f.noRoom = o.s; o.s = Math.min(o.s, dead - 0.01); }
    }
    if (this.asksAway()) for (const o of opts) if (/^(drive|attack|reset)$/.test(o.k)) { const c = this.bodyCost(V, o.k, o.s); if (c > 0) { o.s -= c; o.f.body = c; } }   // M159: the ball run into a man is lost
    // IQ: decision noise on every judgement call (none at full poise)
    for (const o of opts) if (!o.rule) { const n = iq.noise(); if (n) { o.s += n; o.f.noise = n; } }
    opts.sort((a, b) => b.s - a.s);
    this.opts = opts;
    let best = opts[0];
    const cur = this.choice && opts.find(o => o.k === this.choice.k);
    if (cur && cur !== best && cur.s + K.hysteresis >= best.s && cur.k !== 'shoot' && cur.f.noRoom === undefined) best = cur;
    // M100: a choice he drew is carried through until it is done (the shot starts, the pass is thrown, the spot is reached, the drive is stopped, the ball held P.exploreHold s) or is no longer on offer
    const ex = this.choice && this.choice.ex, on = ex && cur && !(ex.k === 'hold' && simTime - ex.t > P.exploreHold) && !(ex.k === 'drive' && simTime - ex.t > K.driveCommitTime && V.closing < 0.5);
    if (on) { cur.ex = ex; best = cur; this.pend = null; } else if (ex) this.exNew = true;
    // A person needs a moment to see that something else is now better and act on it: the bot keeps doing what it was
    // doing for its decision time (P.botDecide, a little different each time, plus more for lower IQ) after the
    // current choice stops being the best, then switches to whatever is best by then. Rule-forced choices don't wait.
    if (this.choice && best.k !== this.choice.k && !best.rule) {
      if (!this.pend) {
        const wait = P.botDecide * (0.7 + 0.6 * Math.random()) + iq.decideLag();
        if (wait > 0) { this.pend = simTime + wait; this.thinkT = Math.min(this.thinkT, this.pend); this.pendT0 = simTime; }
      }
      if (this.pend && simTime < this.pend - 1e-9) { if (cur) this.choice = cur; return; }
    }
    // how long it took to act on the better option (the live panel's reaction graph); a wait left over from before it lost the ball doesn't count
    const waited = this.pend && simTime - this.pend < 0.3 ? simTime - this.pendT0 : 0;
    this.pend = null;
    let drawn = null;
    if (!on && (this.exNew || !this.choice || best.k !== this.choice.k)) { this.exNew = false; drawn = botExplore('ball', opts); if (drawn) { best = drawn; best.ex = { k: best.k, t: simTime }; } }   // M100: a new decision
    if (!this.choice || best.k !== this.choice.k) {
      this.since = simTime; this.spot = null;
      this.trail.push({ n: ++this.trailN, t: simTime, k: best.k, from: this.choice ? this.choice.k : null, lag: waited, rule: !!best.rule }); if (this.trail.length > 40) this.trail.shift();
      this.tally[best.k] = (this.tally[best.k] || 0) + 1;
      if (best.k === 'attack') { this.plan = this.pickPlan(); if (this.plan) this.tally['plan ' + this.plan] = (this.tally['plan ' + this.plan] || 0) + 1; }
      if (best.k === 'drive') this.cutSide = (V.ahead ? V.ahead.side : V.side) >= 0 ? -1 : 1;
      if (best.k === 'shoot' || best.k === 'reset') this.plan = null;
      const f = Object.entries(best.f).map(([k, v]) => k + ' ' + (+v).toFixed(2)).join(', ');
      log('BOT', this.name + ': ' + best.k + ' ' + best.s.toFixed(2) + ' (' + f + ')' + (opts.length > 1 ? ' over ' + opts.filter(o => o !== best).slice(0, 2).map(o => o.k + ' ' + o.s.toFixed(2)).join(', ') : '') +
        (best.k === 'attack' && this.plan ? ', looking for a ' + this.plan + ' shot' : '') + ' at ' + V.dRim.toFixed(1) + ' m, defender ' + (V.q ? V.dDef.toFixed(1) + ' m' : 'none') + (rules.on && P.shotClock > 0 ? ', shot clock ' + clock.toFixed(1) : ''));
    }
    this.choice = best;
    if (fiveFreeOn()) this.sayBall(V, opts, drawn);
  }
  // M95: the handler's CHOICE line, whatever he chose: each time he takes up another option or what is on offer changes (he weighs ten times a second: the
  // same choice from the same options is not said again). 'top' = the best score; 'kept' = he stays with what he was doing though another scores a little
  // more (the weights' hysteresis). Where: the receiver for a pass, else where he stood when he chose.
  sayBall(V, opts, drawn) {
    const b = this.choice, key = b.k + '|' + opts.map(o => o.k + (o.to ? o.to.id : '')).sort().join();
    if (key === this.ballKey && b.k !== 'pass' && !drawn) return; this.ballKey = key;
    this.sayChoice(CTX.att.id, 'ball', b.k, b.to ? fivePos(b.to) : V.p, b.s, opts, drawn ? 'drawn' : b === opts[0] ? 'top' : 'kept');
  }

  // M71: THE THROW-IN, holding the ball outside the line. 2v2 (and 5v5's four): it looks for the teammate a moment (0.8 to 2 s, never
  // near the 5 s), then passes. 1v1: it steps onto the court with the ball (the dribble starts as it moves), which puts it in play.
  throwIn() {
    const ib = rules.inbound, held = simTime - ib.holdT, p = playerBody.translation();
    this.choice = null; this.shot = null; this.thinkT = -1;
    if (ib.endLine && !ib.wasOut) {   // M81: walk out behind the end line first (round the basket support), then the throw-in as M71
      const w = botRoundBodies(p, ib.spot.x + Math.sign(ib.spot.x) * 0.5, ib.spot.z, P.inboundGuard > 0 ? P.inboundSpace : undefined), m = botStick(w.x - p.x, w.z - p.z, 1);
      return { ...BOT_NEUTRAL, ...m };
    }
    if (!twoOn()) { const m = botStick(-p.x * 0.2, -p.z, 0.8); return { ...BOT_NEUTRAL, ...m }; }
    if (ctl.pending) return BOT_NEUTRAL;
    if (P.inboundRead > 0) return this.throwInRead(ib, p, held);
    // M80: he took it just past the line; the stick that aims the pass would step him back on. Straight back first (as far as he
    // likes, FIBA 17.3.1) to 0.6 m outside, then the look and the pass
    const side = Math.abs(ib.spot.z) > COURT_Z && !ib.endLine, outD = side ? Math.abs(p.z) - COURT_Z : Math.abs(p.x) - COURT_X;
    if (P.liveRestarts > 0 && outD < 0.6 && held < 3.5) { const m = side ? botStick(0, Math.sign(p.z), 0.7) : botStick(Math.sign(p.x), 0, 0.7); return { ...BOT_NEUTRAL, ...m }; }
    if (this.ibFor !== ib.t) { this.ibFor = ib.t; this.ibWait = 0.8 + Math.random() * 1.2; }
    if (simTime - (ib.outT != null ? ib.outT : ib.holdT) < this.ibWait) return BOT_NEUTRAL;   // M81: the look starts once he is out
    if (fiveFreeOn() && this.ibSaid !== ib.t) { const O = this.inboundTo(p); if (O.length) { const d = botExplore('throw-in', O), c = d || O[0]; this.sayChoice(CTX.att.id, 'ball', 'throwin', fivePos(c.to), c.s, O, d ? 'drawn' : 'top'); this.sayPassFor('the throw-in', c.to); fiveBindOff(c.to); } }
    if (this.ibSaid !== ib.t) { this.ibSaid = ib.t; log('BOT', this.name + ': passes the throw-in to the teammate after ' + held.toFixed(2) + ' s'); }
    const m = botStick(mate.x - p.x, mate.z - p.z, 0.25);
    return { ...BOT_NEUTRAL, ...m, pass: true };
  }
  // M89 (P.inboundRead): THE THROWER READS THE PASS. Ten times a second he asks, for every team-mate he could throw to and every kind of pass, whether it
  // would arrive (icPassSafety, src/intercept.js: s by which the nearest foe misses it), and throws the safest once it is safe enough: P.inboundSafe at
  // first, falling to 0 as his 5 s run out; near the end he throws the best there is. No wait is written: an opening at once is taken at once. Until
  // then he moves along the line to where the best pass is safest (after a make as far as he likes, else within the 1 m), and stays back from it.
  // IQ: a bot with poor vision takes a pass for safer than it is.
  throwInRead(ib, p, held) {
    const side = Math.abs(ib.spot.z) > COURT_Z && !ib.endLine, me = CTX.att, outD = side ? Math.abs(p.z) - COURT_Z : Math.abs(p.x) - COURT_X, sg = side ? Math.sign(p.z) : Math.sign(p.x);
    const bound = !!(footBound() && ctl.pivot);   // a sideline throw-in is thrown off a pivot foot: a stick that turns him swings his body round it, over the line; a light one only steps
    if (this.ibFor !== ib.t) { this.ibFor = ib.t; this.ibT = -1; this.ibGo = 0; }
    const late = held > 4.35;
    if (simTime - this.ibT >= 0.1 || late) {
      this.ibT = simTime;
      const foes = icFoes(me.team), miss = 0.3 * this.iq.g.vision, O = [];
      const look = (x, z, all) => { let b = null;
        for (const q of players) {
          if (q === me || q.team !== me.team || !playerOn(q) || (fiveFreeOn() ? !fiveCanBind(q) : q !== CTX.off)) continue;
          const m = fivePos(q), v = roleMotion(q), vs = Math.hypot(v.vx, v.vz), d = Math.hypot(m.x - x, m.z - z); if (d < 1.8 || d > 14 || isOut(m.x, m.z, 0.25)) continue;
          for (const kind of ['chest', 'lob', 'bounce']) {
            const r = icPassSafety(kind, { x, z }, m, v.vx, v.vz, foes); if (!r || isOut(r.x + v.vx * vs / 16, r.z + v.vz * vs / 16, 0.3)) continue;   // he can stop inside after the catch (braking at 8 m/s²)
            const o = { k: 'throwin', to: q, kind, safe: r.safe + miss, s: Math.min(0.6, r.safe + miss) - 0.015 * d }; if (all) O.push(o); if (!b || o.s > b.s) b = o;
          }
        } return b; };
      let best = look(p.x, p.z, true); const need = P.inboundSafe * Math.max(0, 1 - held / 4);
      if (best && (best.safe >= need || late) && (outD > (bound ? 0.15 : 0.35) || held > 3.5)) {
        const d = P.explore > 0 ? botExplore('throw-in', [best, ...O.filter(o => o !== best).sort((a, b) => b.s - a.s)]) : null; if (d) best = d;   // M100
        const q = best.to; if (fiveFreeOn()) { this.sayChoice(me.id, 'ball', 'throwin', fivePos(q), best.s, O, d ? 'drawn' : 'top'); this.sayPassFor('the throw-in', q); fiveBindOff(q); }
        log('BOT', this.name + ': throws it in (' + best.kind + ') to ' + q.name + ' after ' + held.toFixed(2) + ' s: the nearest defender misses it by ' + best.safe.toFixed(2) + ' s (asked ' + need.toFixed(2) + (late ? ', time is up' : '') + ')');
        return { ...BOT_NEUTRAL, ...botStick(mate.x - p.x, mate.z - p.z, 0.25), pass: best.kind === 'chest', lob: best.kind === 'lob', bounce: best.kind === 'bounce' };
      }
      // where along the line: the place a short way off from which the best pass is safest
      let go = 0, gs = best ? best.s : -2; const al = side ? p.x : p.z, half = Math.sign(p.z) || 1;
      for (const o of side ? [-0.8, 0.8] : ib.endLine ? [-2.4, -1.2, 1.2, 2.4] : [-0.8, 0.8]) {
        const to = al + o; if (side || !ib.endLine ? Math.abs(to - (side ? ib.spot.x : ib.spot.z)) > 0.9 : (!(P.hoopBack > 0) && to * half < 1.2) || Math.abs(to) > COURT_Z - 0.3) continue;   // M115: with no base behind the board he may go across behind it too
        const b = side ? look(to, p.z) : look(p.x, to); if (b && b.s - 0.04 * Math.abs(o) > gs + 0.03) { gs = b.s - 0.04 * Math.abs(o); go = o; }
      }
      this.ibGo = go;
      if (late && !best && this.ibSaid !== ib.t) { this.ibSaid = ib.t; log('BOT', this.name + ': nobody to throw it in to, throws it to the teammate'); return { ...BOT_NEUTRAL, ...botStick(mate.x - p.x, mate.z - p.z, 0.25), pass: true }; }
    }
    const back = Math.max(-0.3, Math.min(1, (0.7 - outD) * 2.5)) * sg, run = outD < 0.5 ? 0 : Math.max(-0.7, Math.min(0.7, this.ibGo)), l = Math.hypot(back, run);
    if (l < 0.12) return BOT_NEUTRAL;
    const k = Math.min(bound ? 0.28 : 1, l);
    return { ...BOT_NEUTRAL, ...(side ? botStick(run, back, k) : botStick(back, run, k)) };
  }
  // Is the team-mate open, and the line to him (2v2's own test, M145: asked again as he lets go of a pass off a catch, keeps2)?
  mateLane(p) {
    const lm = this.iq.laneMargin(), mx = mate.x - p.x, mz = mate.z - p.z, md = Math.hypot(mx, mz), tn2 = this.takes(CTX.dfn) || defBody.translation();
    // 2v2: open means away from the teammate's own guard (the help defender) too
    const hp = CTX.help && twoOn() ? this.takes(CTX.help) || CTX.help.h : null, mOpen = (!def.on || Math.hypot(tn2.x - mate.x, tn2.z - mate.z) > 2.5 * lm) && (!hp || Math.hypot(hp.x - mate.x, hp.z - mate.z) > 1.6 * lm);
    // the passing lane: the defender's body must be well off the line to the teammate (it grabs anything in reach)
    const lx = tn2.x - p.x, lz = tn2.z - p.z, along = Math.max(0, Math.min(md, (lx * mx + lz * mz) / (md || 1))), off = Math.hypot(lx - mx / (md || 1) * along, lz - mz / (md || 1) * along);
    return { ok: md > 2 && md < P.passRange && mOpen && (!def.on || off > 1.2 * lm), hp };
  }
  // M145: 2v2, a pass straight off a catch, as he lets go: the same test on the floor as it was his reaction and decision time ago. Shut: he keeps the ball and chooses again.
  keeps2(pd) {
    if (!pd.wait || pd.kind !== 'chest' || pd.target !== 'mate' || !twoOn() || fiveFreeOn() || rules.inbound || !this.got) return false;
    this.eyes = this.seenFloor(this.got.need); const L = this.mateLane(playerBody.translation()); this.eyes = null;
    if (L.ok) return false;
    this.keepsPass(CTX.off, pd.kind, 'lane'); return true;
  }
  // M149: s from now until team-mate q could have the ball (it flies t s) and act on it: the passer's wait and the flight, or q's own reaction and decision time if that is
  // longer (M145: it runs from the wind-up).
  passActs(q, t) { const b = q.bot || this; return Math.max(passWait() + t, b.react + b.iq.readLag() + P.botDecide + b.iq.decideLag()); }
  // M90 (fiveFree): A PASS TO EACH OF THE FOUR TEAM-MATES, scored with the facts the 2v2 pass reads (is he open, does the ball get past the defenders,
  // a call), and what the pass gains: how much more room he has than the handler and how much better his shot is (P.passShot).
  passOptions(V, sv, clock) {
    const K = this.k, iq = this.iq, lm = iq.laneMargin(), out = [], me = CTX.att, foes = players.filter(q => q.team !== me.team && playerOn(q)).map(q => { const s = this.takes(q); return s ? { q, t: s, v: s } : { q, t: fivePos(q) }; });
    const tight = V.dDef < 1.2 ? K.passTight : 0, late = clock < 12 ? -K.passLate : 0;
    // M95: both against the handler himself, up or down: what the pass gains. (2v2's flat 0.45 for moving the ball made each of two men the better option to the other:
    // 42% of passes came straight back within 2 s.)
    const mine = fiveShotOf(me, V.p, V.H, V.dDef), N = FIVE.read; N.n++;
    const men = P.passRoom > 0 ? botFoes(me).map(o => ({ ...o, ...this.takes(o.q) })) : null, hold = men ? passClear(V.p, V.D || men, P.botDecide + iq.decideLag()) : 0;
    for (const q of players) {
      if (q === me || q.team !== me.team) continue;
      // M95: distance rules nobody out; whether the ball gets there decides, read from the pass's own flight against every defender (src/five.js)
      const m = fivePos(q), R = !fiveCanBind(q) ? { why: 'air' } : fivePassRead(q, foes, lm);
      if (R.why) { N.why[R.why] = (N.why[R.why] || 0) + 1; continue; }
      const gp = this.takes(guardOf(q)) || fivePos(guardOf(q)), gap = Math.hypot(gp.x - m.x, gp.z - m.z);
      const called = q.f.mate.calledT > simTime - 1.5 ? 0.5 : 0, room = men ? passClear(m, men, this.passActs(q, R.t)) - hold : gap - V.dDef;   // M149: each man's own time: the handler has it in his hands already
      const share = 0.5 * Math.max(-1, Math.min(1, room / 2));
      const shot = P.passShot * (fiveShotOf(q, m, V.H, gap) - mine);
      out.push({ k: 'pass', to: q, how: R.kind, s: (K.passBase + tight + late + called + share + shot) * (this.w.pass ?? 1) * iq.passValue(), f: { open: 1, tight, late, called, share, shot } });
    }
    N.offered += out.length; if (!out.length) N.none++;
    return out;
  }
  // The line the overnight table reads (tools/stall-hunt-sum.js): CHOICE <id> <off|def|ball> <action> <x>,<z> <score> top|kept|drawn of <action>=<score>,...
  sayChoice(id, side, act, at, score, opts, how = 'top') { log('CHOICE', id + ' ' + side + ' ' + act + ' ' + at.x.toFixed(1) + ',' + at.z.toFixed(1) + ' ' + score.toFixed(2) + ' ' + how + ' of ' + opts.map(o => o.k + '=' + o.s.toFixed(2)).join(',')); }
  sayPassFor(what, q) { log('PASS', this.name + ': ' + what + ' is for ' + q.id); }
  // M99: the lane shut as he let go (fiveKeepsPass, src/five.js): the ball is still his, he has not passed and cut, and he decides again now
  keepsPass(q, kind, why) { log('PASS', this.name + ': keeps the ball, the ' + kind + ' pass to ' + q.id + ' has shut (' + why + ')'); this.choice = null; this.giveGo = 0; this.thinkT = simTime; }
  // M90: whom a throw-in goes to: the team-mate with the most room, the clearest line and not too far (M89 replaces the read)
  inboundTo(p) {
    const foes = players.filter(q => q.team !== CTX.att.team && playerOn(q)).map(fivePos), out = [];
    for (const q of players) {
      if (q === CTX.att || q.team !== CTX.att.team || !fiveCanBind(q)) continue;
      const m = fivePos(q), md = Math.hypot(m.x - p.x, m.z - p.z); if (md < 1.5 || isOut(m.x, m.z, 0.3)) continue;
      let room = 3, line = 1.5; for (const t of foes) { room = Math.min(room, Math.hypot(t.x - m.x, t.z - m.z)); line = Math.min(line, offSegDist(t.x, t.z, p.x, p.z, m.x, m.z)); }
      out.push({ k: 'throwin', to: q, s: room / 3 + line - 0.08 * md });
    }
    return out.sort((a, b) => b.s - a.s);
  }
  // M102 (P.dribbleRoom): HE LOOKS WHETHER THE FIRST BOUNCE HAS ROOM BEFORE HE STARTS A DRIBBLE. A ball that meets the man guarding him bounces off him
  // (M153, src/dribble.js; with dribbleTouch 0 a bounce near him is picked up: forcedPickup). So he runs his own start ahead to that bounce and back up to the hand (bounceDies) and asks whether it would meet him, with the guard where he takes him to be by then.
  // Can a push of the stick start a dribble now?
  startsDribble() { return P.dribbleRoom > 0 && caughtBall() && deadDribbleOn() && (P.dribbleTouch > 0 || P.pickupCrowd >= 0) && def.on && !ctl.pending && pl.grounded && !rules.inbound; }
  finishNow(V) { return P.finishOn && V.dRim - finishGatherTravel(V) <= P.layupRange - 0.4 && V.closing >= P.layupMinClosing + 0.3; }   // he goes up from the catch: no dribble in it
  // Would the first bounce of a dribble started along (wx, wz) (a direction on the floor, sprint and L2 as the stick would have them, k how far it is pushed) die? Three bodies run ahead together:
  // his own as it can move (src/player.js, src/movereal.js), the ball from his hands to the floor (springTo, dribblePush and its steer), and the guard, seen as late as he sees anything, going
  // to where a guard goes: between him and the rim, P.defGuard off.
  bounceDies(V, wx, wz, k, sprint, protect) {
    const lag = this.react + this.iq.readLag(), F = NEWS.floor; let f = F[0]; for (const o of F) if (o.t <= simTime - lag) f = o;
    const s0 = f && f.m.find(o => o.id === CTX.dfn.id); if (!s0) return false;
    const dt = 1 / 60, g = { x: s0.x, z: s0.z, vx: s0.vx, vz: s0.vz }, gTop = ownTop(CTX.dfn), H = V.H, me = { x: V.p.x, z: V.p.z, vx: pl.vx, vz: pl.vz, yaw: pl.yaw };
    const real = moveReal(), guard = (x, z, go) => guardStep(g, x, z, H, gTop, go, dt);
    for (let t = simTime - f.t; t > 1e-6; t -= dt) guard(me.x - me.vx * t, me.z - me.vz * t);   // from when he saw him till now
    const near = Math.hypot(g.x - me.x, g.z - me.z) <= P.stanceRange, mode = protect ? 'protect' : sprint && k >= P.sprintMinStick ? 'sprint' : P.stanceOn && near ? 'square' : 'jog', S = STANCES[mode], A = ANCHORS[S.dribble](), sc = plScale();
    const top = S.top() * (P.ownSpeed > 0 ? P.ownDribbleShare : P.dribbleSpeedMult) * k, mine = real && !protect, q = realQ(realRateYou()), G = P.gravity, r = P.ballRadius, e = Math.max(0.2, P.restitution);
    const hand = () => { const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw); return { x: me.x + (-fz * A.side + fx * A.fwd) * sc, y: V.p.y - PLFEET + A.up * sc, z: me.z + (fx * A.side + fz * A.fwd) * sc }; };
    const b0 = ballBody.translation(), b = { x: b0.x, y: b0.y, z: b0.z }; const legs = { cut: null }; let v = null;
    // pokeGuard's shield, with the bodies where they will be; and a guard steps in at a slow dribble that is out on his side (reachIn)
    const shielded = () => { const ax = b.x - g.x, az = b.z - g.z, u = Math.max(0, Math.min(1, ((me.x - g.x) * ax + (me.z - g.z) * az) / (ax * ax + az * az || 1e-9))); return (protect || P.offArmShield >= 0) && Math.hypot(g.x + ax * u - me.x, g.z + az * u - me.z) < PR + (protect ? P.protectShield : P.offArmShield); };
    const steps = () => P.botSteal > 0 && Math.hypot(me.vx, me.vz) <= P.botStealMaxSpeed && (g.x - me.x) * (H.x - me.x) + (g.z - me.z) * (H.z - me.z) > 0 && Math.hypot(b.x - g.x, b.z - g.z) <= P.botStealRange && !shielded();
    const touch = P.dribbleTouch > 0, meets = () => Math.hypot(b.x - g.x, b.z - g.z) < PR + r; let met = false, at = null;   // M153
    const spot = () => { const sp = Math.hypot(me.vx, me.vz), stop = sp / (2 * Math.max(1, P.realDecel)) + 0.1; return { b: { ...b }, t: { ...g }, p: { ...me }, out: isOut(me.x + me.vx * stop, me.z + me.vz * stop, 0.3) }; };
    for (let t = 0; t < (touch ? 1.2 : 0.6); t += dt) {
      const sp = legsStep(me, legs, wx, wz, top, mode, S, mine, q, dt);
      me.x += me.vx * dt; me.z += me.vz * dt; guard(me.x, me.z, steps() ? b : null);
      if (mode === 'square') me.yaw = hipTurn(me.yaw, Math.atan2(H.x - me.x, H.z - me.z), sp, dt);
      else {
        let to = Math.hypot(me.vx, me.vz) > 0.25 ? Math.atan2(me.vx, me.vz) : me.yaw;
        if (protect) to = turnedFrom(g.x - me.x, g.z - me.z, stance.hand);
        const d = to - me.yaw; me.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-S.turn() * dt));
      }
      // the ball: carried to the dribble hand, pushed so that it comes back up to it, bent toward it on the way down
      const h = hand(), rise = Math.max(0.05, h.y - r);
      if (!v) {
        const cx = (h.x - b.x) * 25, cy = (h.y - b.y) * 25, cz = (h.z - b.z) * 25, c = Math.min(1, 10 / (Math.hypot(cx, cy, cz) || 1)); b.x += (me.vx + cx * c) * dt; b.y += cy * c * dt; b.z += (me.vz + cz * c) * dt;
        if (t + dt < P.handContact || Math.hypot(h.x - b.x, h.y - b.y, h.z - b.z) >= 0.25) continue;
        const up = Math.sqrt(2 * G * rise) * P.dribbleReturn, hit = up / e, vd = Math.sqrt(Math.max(0, hit * hit - 2 * G * Math.max(0.01, b.y - r))), T = Math.max(0.1, (hit - vd) / G + (up - Math.sqrt(Math.max(0, up * up - 2 * G * rise))) / G);
        v = { x: me.vx + (h.x - b.x) / T * P.dribbleSteer, y: -vd, z: me.vz + (h.z - b.z) / T * P.dribbleSteer }; continue;
      }
      const hit = Math.sqrt(v.y * v.y + 2 * G * Math.max(0, b.y - r)), up = e * hit, T = Math.max(0.08, (hit + v.y) / G + (up - Math.sqrt(Math.max(0, up * up - 2 * G * rise))) / G), m = 1 - Math.exp(-P.airSteer * dt);
      v.x += ((h.x + me.vx * T - b.x) / T - v.x) * m; v.z += ((h.z + me.vz * T - b.z) / T - v.z) * m; v.y -= G * dt; b.x += v.x * dt; b.y += v.y * dt; b.z += v.z * dt;
      if (touch) {                                        // M153: on to the hand again; would it meet the man on the way?
        if (meets()) { met = true; at = at || spot(); break; }
        if (at) { if (v.y <= 0 || b.y >= h.y - CATCH_BELOW) break; } else if (b.y <= r) { at = spot(); b.y = r; v.y *= -e; }
        continue;
      }
      if (b.y <= r) break;
    }
    if (touch) { this.bounceAt = at || spot(); return met; }
    const sp = Math.hypot(me.vx, me.vz), stop = sp / (2 * Math.max(1, P.realDecel)) + 0.1; this.bounceAt = { b, t: g, p: me, out: isOut(me.x + me.vx * stop, me.z + me.vz * stop, 0.3) };   // out: he could not stop inside the lines after it
    return Math.hypot(b.x - g.x, b.z - g.z) <= PR + r + P.pickupCrowd && !shielded();
  }
  // The ways he could start, nearest to (wx, wz) first: that way as he means to, then with the body between (L2), then round to the sides and away.
  starts(V, wx, wz, sprint, protect) {
    const k = Math.hypot(wx, wz) || 1, a0 = Math.atan2(wx, wz), out = [];
    for (const a of [0, 1, -1, 2, -2, 3, -3, 4]) for (const L2 of protect ? [true] : [false, true]) {
      const x = Math.sin(a0 + a * Math.PI / 4), z = Math.cos(a0 + a * Math.PI / 4); out.push({ x, z, k: a ? 1 : k, sprint: sprint && !L2, protect: L2, same: !a && L2 === !!protect });
    }
    return out;
  }
  // Has this start room? Another way than he meant also has to let him stop inside the lines.
  room(V, o) { if (this.bounceDies(V, o.x, o.z, o.k, o.sprint, o.protect)) return false; return o.same || !rules.on || !this.bounceAt || !this.bounceAt.out; }
  roomAny(V) { return this.starts(V, V.ux, V.uz, false, false).some(o => this.room(V, o)); }
  // The same for a man who runs on with the ball he has just caught (seeBall): no room, he brakes and holds it.
  roomToCarry(V) { if (!this.startsDribble()) return true; const v = Math.hypot(pl.vx, pl.vz) || 1; return !this.bounceDies(V, pl.vx / v, pl.vz / v, 1, true, false); }
  // M153: his dribble came off a man: once he has seen it (his reaction) he goes where a hand of his gets to it (ctl.hit, src/dribble.js).
  toHit(V, out) {
    const h = ctl.hit; if (!h || !(h.tt > 0) || ctl.state !== 'dribble' || simTime - h.t0 < this.react + this.iq.readLag()) return out;
    const vx = (h.gx - V.p.x) / h.tt, vz = (h.gz - V.p.z) / h.tt, v = Math.hypot(vx, vz), jog = STANCES.jog.top(), sprint = v > jog;
    return { ...out, ...botStick(vx, vz, Math.min(1, v / (sprint ? STANCES.sprint.top() : jog))), sprint, protect: false, rs: { x: 0, y: 0, m: 0 }, shoot: false, pass: false, lob: false, bounce: false };
  }
  // What he does, with that asked: as he meant when that start has room, and kept to till the bounce (a start changed half way is another bounce); else the nearest way that has; none: he holds the live ball, and looks again.
  roomy(V, out) {
    const go = this.go; if (go) { if (ctl.state === 'dribble' && !(ctl.bounced && ctl.pushes > 0) && ctl.pushes <= 1 && simTime - go.t < 0.6 && CTX.att.id === go.me && simTime >= go.t && !(rules.on && this.runsOut(V, 0)) && !out.shoot && !out.pass && !out.lob && !(out.rs && out.rs.m)) return { ...out, ...botStick(go.x, go.z, go.k), sprint: go.sprint, protect: go.protect }; if (simTime > go.t + 0.05) this.go = null; }
    if (!this.startsDribble() || out.shoot || out.pass || out.lob || out.bounce || (out.rs && out.rs.m) || !this.choice || this.choice.ex || /^(hold|shoot|pass)$/.test(this.choice.k)) return out;
    const push = Math.hypot(out.x, out.y); if (push < P.catchDribbleStick && !(out.sprint && push > 0.2)) return out;
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), wx = -fz * out.x + fx * out.y, wz = fx * out.x + fz * out.y;
    for (const o of this.starts(V, wx, wz, out.sprint, out.protect)) if (this.room(V, o)) {
      this.go = { ...o, t: simTime, me: CTX.att.id }; if (o.same) return out;
      log('BOT', this.name + ': no room for the first bounce that way, starts ' + (o.protect ? 'with his body between' : 'another way')); return { ...out, ...botStick(o.x, o.z, o.k), sprint: o.sprint, protect: o.protect };
    }
    if (P.closeGuard > 0 && P.closeGuard - rules.closeT <= 2) return out;   // the 5 s are running out: a dead dribble is better than a violation
    this.waits = simTime; const h = 0.9 * P.catchDribbleStick, m = V.q ? botStick(V.p.x - V.q.x, V.p.z - V.q.z, h) : { x: 0, y: 0 };
    return { ...BOT_NEUTRAL, ...m, protect: true };
  }
  /* M159 (P.dribbleAway): HE KEEPS HIS DRIBBLE AWAY FROM A MAN'S BODY. M102's question, asked while he dribbles: twice a dribble, as the ball comes off the floor and as it comes back to the
     hand, he runs the next bounce ahead (aheadOf) with every man near it as late as he sees them, the way he means to go and every other way he could push the stick: round the eight ways, with L2
     or without, slower, or on the spot. The hand follows from the way, as it does for a person (autoHand, src/stance.js). Each is worth what his choice is worth from where it leaves him (a drive: the
     shot he could still get, driveWorth; a spot: the later he is there the less, at what a second of the clock is worth to him), and that is lost as often as the ball would meet a man and not come back. So he
     goes into a man when that is worth more than any way round. The same price is on the drive, the spot and the reset when he weighs them against a pass or a shot (bodyCost). */
  asksAway() { return P.dribbleAway > 0 && P.dribbleTouch > 0 && ctl.state === 'dribble' && !ctl.pending && !ctl.hit && pl.grounded && !pl.finGather && !rules.inbound && def.on; }
  // The next bounce, the stick held at `o` ({ x, z: a direction on the floor, k: how far, sprint, protect }): from now till the ball of his next push is back in a hand. Everybody runs ahead as in bounceDies. Returns { gap (m: the least
  // room between the ball and a man's body on the way, below 0: they meet), at (s from now), by (whose), swap (the ball changes hands), t, me, men (where they are then), out (he could not stop inside the lines) }.
  aheadOf(V, o) {
    const lag = this.react + this.iq.readLag(), F = NEWS.floor; let f = F[0]; for (const u of F) if (u.t <= simTime - lag) f = u; if (!f) return null;
    const dt = 1 / 60, G = P.gravity, r = P.ballRadius, e = Math.max(0.2, P.restitution), sc = plScale(), q = realQ(realRateYou()), real = moveReal(), wx = o.x, wz = o.z, H = V.H, push = o.k > 0.02;
    const me = { x: V.p.x, z: V.p.z, vx: pl.vx, vz: pl.vz, yaw: pl.yaw }, men = [], legs = { cut: null };
    if (pl.rp && real) { const R = pl.rp; legs.cut = R.phase === 'plant' ? { dur: R.dur, t: R.t, keep: R.keep, entry: R.entry, in: R.vin, v: Math.hypot(R.vout.x, R.vout.z) } : { dur: R.dur, keep: R.keep, entry: R.entry, t: 0 }; }
    for (const m of f.m) { const p = players.find(p => p.id === m.id); if (!p || p.team === CTX.att.team || Math.hypot(m.x - me.x, m.z - me.z) > 6) continue; men.push({ id: m.id, x: m.x, z: m.z, vx: m.vx, vz: m.vz, top: ownTop(p), guard: p === CTX.dfn && this.goesToPlace(m, f, H) }); }
    const b0 = ballBody.translation(), v0 = ballBody.linvel(), b = { x: b0.x, y: b0.y, z: b0.z }, v = { x: v0.x, y: v0.y, z: v0.z };
    let phase = ctl.phase, t1 = ctl.t, up = ctl.bounced, hand = stance.hand, mv = ctl.move ? { ...ctl.move } : null, settle = ctl.settle && simTime - ctl.settle.at < P.handContact ? { from: ctl.settle.from, at: ctl.settle.at - simTime } : null;
    let sw = stance.switchT || 0, ref = stance.ref, open = stance.open, openT = stance.openT, pushed = false, t = 0; const out = { gap: 99, by: null, swap: false, at: 0 };
    const guardAt = () => men.find(m => m.guard), away = y => Math.abs(Math.atan2(Math.sin(y), Math.cos(y))) * 180 / Math.PI;
    const step = go => { for (const m of men) if (m.guard) guardStep(m, me.x, me.z, H, m.top, go, dt); else { m.x += m.vx * dt; m.z += m.vz * dt; bodyStops(m, me.x, me.z); } };
    for (let s = simTime - f.t; s > 1e-6; s -= dt) { const x = me.x - me.vx * s, z = me.z - me.vz * s; for (const m of men) if (m.guard) guardStep(m, x, z, H, m.top, null, dt); else { m.x += m.vx * dt; m.z += m.vz * dt; bodyStops(m, x, z); } }   // from when he saw them till now
    for (; t < 1.4; t += dt) {
      const g = guardAt(), gd = g ? Math.hypot(g.x - me.x, g.z - me.z) : 99, rim = Math.atan2(H.x - me.x, H.z - me.z), head = Math.atan2(wx, wz), near = P.stanceOn && gd <= P.stanceRange;
      if (near && !o.sprint) { const off = push && o.k >= 0.3 ? away(head - rim) : 0; if (!open) { openT = off > P.stanceOpenAngle ? openT + dt : 0; if (openT >= P.stanceOpenTime) open = true; } else if (off < P.stanceOpenAngle - 20) { open = false; openT = 0; } } else { open = false; openT = 0; }
      const mode = o.protect ? 'protect' : o.sprint && o.k >= P.sprintMinStick ? 'sprint' : near && !open ? 'square' : 'jog', S = STANCES[mode], sq = mode === 'square';
      // the hand goes with the way (autoHand, autoMoveType: src/stance.js)
      if (P.autoHand && !mv && mode !== 'protect' && push && o.k >= 0.5) {
        if (sq || ref == null) ref = sq ? me.yaw : head; const side = -wx * Math.cos(ref) + wz * Math.sin(ref), turn = away(head - ref);
        if (!sq && side * hand > 0) { ref = head; sw = 0; }
        else if (side * hand < -Math.sin(P.handSwitchAngle * Math.PI / 180) || (P.autoMoves && side * hand < 0 && turn > 90)) {
          if ((sw += dt) >= P.handSwitchTime) { const a = away(head - me.yaw), type = !P.autoMoves ? 'cross' : sq ? (a > P.autoPivotAngle && gd <= P.autoPivotRange ? 'pivot' : a > P.autoLegsAngle ? 'legs' : 'cross') : turn >= P.autoTurnAround ? (gd <= P.autoPivotRange ? 'pivot' : 'legs') : mode === 'sprint' ? 'behind' : 'cross';
            mv = { type, from: hand, phase: phase === 'hand' ? 'carry' : 'wait' }; if (phase === 'hand') t1 = 0; sw = 0; ref = head; }
        } else sw = 0;
      } else { sw = 0; ref = null; }
      const top = S.top() * (P.ownSpeed > 0 ? P.ownDribbleShare : P.dribbleSpeedMult) * o.k * (mode === 'sprint' ? fatMul(CTX.att, 'speed') : 1) * (mv && mv.phase !== 'wait' ? Math.max(0, 1 - moveCost(mv.type)) : 1);
      const ax = settle && t - settle.at < P.handContact ? settle : null, A = mv && mv.phase !== 'wait' ? (mv.phase === 'cross' ? MOVES[mv.type].catch(mv.from) : MOVES[mv.type].carry(mv.from)) : { ...ANCHORS[S.dribble]() }; if (!(mv && mv.phase !== 'wait')) A.side *= hand * stance.hand;
      if (ax && !(mv && mv.phase !== 'wait')) { const u = Math.min(1, (t - settle.at) / Math.max(1e-3, P.handContact)), c = u * u * (3 - 2 * u); for (const n of ['side', 'up', 'fwd']) A[n] = settle.from[n] + (A[n] - settle.from[n]) * c; }
      legsStep(me, legs, push ? wx : 0, push ? wz : 0, top, mode, S, real && mode !== 'protect', q, dt); me.x += me.vx * dt; me.z += me.vz * dt;
      for (const m of men) { const dx = me.x - m.x, dz = me.z - m.z, d = Math.hypot(dx, dz) || 1e-6; if (d < 2 * PR) { me.x = m.x + dx / d * 2 * PR; me.z = m.z + dz / d * 2 * PR; const n = (me.vx * dx + me.vz * dz) / d; if (n < 0) { me.vx -= n * dx / d; me.vz -= n * dz / d; } } }   // a body stops him too
      const shut = () => { const cx = b.x - g.x, cz = b.z - g.z, u = Math.max(0, Math.min(1, ((me.x - g.x) * cx + (me.z - g.z) * cz) / (cx * cx + cz * cz || 1e-9))); return (o.protect || P.offArmShield >= 0) && Math.hypot(g.x + cx * u - me.x, g.z + cz * u - me.z) < PR + (o.protect ? P.protectShield : P.offArmShield); };
      step(g && P.botSteal > 0 && Math.hypot(me.vx, me.vz) <= P.botStealMaxSpeed && (g.x - me.x) * (H.x - me.x) + (g.z - me.z) * (H.z - me.z) > 0 && Math.hypot(b.x - g.x, b.z - g.z) <= P.botStealRange && !shut() ? b : null);   // the guard steps in at a ball that is out on his side (reachIn)
      const sp = Math.hypot(me.vx, me.vz);
      if (sq) me.yaw = hipTurn(me.yaw, rim, sp, dt);
      else { let to = sp > 0.25 ? Math.atan2(me.vx, me.vz) : me.yaw; if (o.protect && g) to = turnedFrom(g.x - me.x, g.z - me.z, hand); const d = to - me.yaw; me.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-S.turn() * dt)); }
      // the ball: in the hand, pushed, steered to where the hand will be, and up to it again (stepBallControl, dribblePush)
      const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw), h = { x: me.x + (-fz * A.side + fx * A.fwd) * sc, y: V.p.y - PLFEET + A.up * sc, z: me.z + (fx * A.side + fz * A.fwd) * sc }, rise = Math.max(0.05, h.y - r); t1 += dt;
      if (phase === 'hand') {
        if (mv && mv.phase === 'wait') mv.phase = 'carry';
        const cx = (h.x - b.x) * 25, cy = (h.y - b.y) * 25, cz = (h.z - b.z) * 25, c = Math.min(1, 10 / (Math.hypot(cx, cy, cz) || 1)); b.x += (me.vx + cx * c) * dt; b.y += cy * c * dt; b.z += (me.vz + cz * c) * dt;
        if (t1 < P.handContact || (Math.hypot(h.x - b.x, h.y - b.y, h.z - b.z) >= 0.25 && t1 <= 0.6)) continue;
        let a = h; if (mv && mv.phase === 'carry') { mv.phase = 'cross'; if (MOVES[mv.type].swap) { hand = -mv.from; out.swap = true; } const C = MOVES[mv.type].catch(mv.from); a = { x: me.x + (-fz * C.side + fx * C.fwd) * sc, y: V.p.y - PLFEET + C.up * sc, z: me.z + (fx * C.side + fz * C.fwd) * sc }; }
        const R = Math.max(0.05, a.y - r), vu = Math.sqrt(2 * G * R) * P.dribbleReturn, hit = vu / e, vd = Math.sqrt(Math.max(0, hit * hit - 2 * G * Math.max(0.01, b.y - r))), T = Math.max(0.1, (hit - vd) / G + (vu - Math.sqrt(Math.max(0, vu * vu - 2 * G * R))) / G);
        v.x = me.vx + (a.x - b.x) / T * P.dribbleSteer; v.y = -vd; v.z = me.vz + (a.z - b.z) / T * P.dribbleSteer; phase = 'flight'; up = false; t1 = 0; pushed = true; continue;
      }
      let T; if (!up) { const hit = Math.sqrt(v.y * v.y + 2 * G * Math.max(0, b.y - r)), vu = e * hit; T = (hit + v.y) / G + (vu - Math.sqrt(Math.max(0, vu * vu - 2 * G * rise))) / G; } else { const vu = Math.max(0, v.y); T = (vu - Math.sqrt(Math.max(0, vu * vu - 2 * G * Math.max(0, h.y - b.y)))) / G; }
      T = Math.max(0.08, T); const m = 1 - Math.exp(-P.airSteer * dt); v.x += ((h.x + me.vx * T - b.x) / T - v.x) * m; v.z += ((h.z + me.vz * T - b.z) / T - v.z) * m; v.y -= G * dt; b.x += v.x * dt; b.y += v.y * dt; b.z += v.z * dt;
      if (b.y <= r && !up) { b.y = r; v.y *= -e; up = true; }
      for (const m of men) { const gap = Math.hypot(b.x - m.x, b.z - m.z) - PR - r; if (gap < out.gap) { out.gap = gap; out.by = m.id; out.at = t; } }
      if (up && ((v.y > 0 && b.y >= h.y - CATCH_BELOW) || (v.y <= 0 && b.y > 0.35) || (v.y <= 0 && b.y - r < 0.05))) {
        if (pushed) break;
        phase = 'hand'; t1 = 0; if (mv) { if (mv.phase === 'wait') mv.phase = 'carry'; else if (mv.phase === 'cross') { settle = MOVES[mv.type].swap ? { from: MOVES[mv.type].catch(mv.from), at: t } : null; mv = null; } }
      }
    }
    const sp = Math.hypot(me.vx, me.vz), stop = sp / (2 * Math.max(1, P.realDecel)) + 0.1;
    return { ...out, t, me, men: men.map(m => ({ id: m.id, x: m.x, z: m.z, vx: m.vx, vz: m.vz })), out: rules.on && isOut(me.x + me.vx * stop, me.z + me.vz * stop, 0.3) };
  }
  // The guard goes to a guard's place (guardStep) unless he has been seen to stand where he is for the last 0.3 s, off that place: then he is taken to go on standing, as anybody else is taken to go on as he was.
  goesToPlace(m, f, H) {
    const F = NEWS.floor, i = F.indexOf(f); let j = i; while (j > 0 && f.t - F[j].t < 0.3 - 1e-9) j--; const s = F[j].m.find(o => o.id === m.id), me = F[j].m.find(o => o.id === CTX.att.id); if (f.t - F[j].t < 0.3 - 1e-9 || !s || !me) return true;
    const g = { x: s.x, z: s.z, vx: s.vx, vz: s.vz }, still = Math.hypot(m.x - s.x, m.z - s.z); for (let t = F[j].t; t < f.t; t += 1 / 60) guardStep(g, me.x, me.z, H, ownTop(CTX.dfn), null, 1 / 60);
    return still > 0.1 || Math.hypot(g.x - m.x, g.z - m.z) <= still;   // 0.1 m: a body that stands sways and steps that much
  }
  // What choice k, worth S as he goes on, is worth the way that ends at E: less or more than at E0 (the way he means to go) for where it leaves him, and gone as often as the ball is.
  bodyOdds(E) { return bounceMeets(E.gap) * BOUNCE_LOST; }
  fromThere(V, k, E) {
    if (k === 'drive') {
      const p = { x: E.me.x, y: V.p.y, z: E.me.z }, H = V.H, hx = H.x - p.x, hz = H.z - p.z, dRim = Math.hypot(hx, hz) || 1e-6, ux = hx / dRim, uz = hz / dRim, W = { ...V, p, dRim, ux, uz, speed: Math.hypot(E.me.vx, E.me.vz), closing: E.me.vx * ux + E.me.vz * uz };
      const D = E.men.map(m => { const dx = m.x - p.x, dz = m.z - p.z; return { ...m, q: players.find(q => q.id === m.id), d: Math.hypot(dx, dz), along: dx * ux + dz * uz, side: -dx * uz + dz * ux }; }), keep = { vx: pl.vx, vz: pl.vz };
      if (V.D) {
        W.D = D; W.ahead = null; W.q = null; for (const o of D) { if (!W.q || o.d < W.q.d) W.q = o; if (o.along > 0 && o.along < dRim + 0.5 && Math.abs(o.side) < 0.9 + 0.25 * o.along && (!W.ahead || o.d < W.ahead.d)) W.ahead = o; } W.dDef = W.q ? W.q.d : 99;
        W.me = icActor(p.x, p.z, E.me.vx, E.me.vz, ownTop(CTX.att) * (P.ownSpeed > 0 ? P.ownDribbleShare : P.dribbleSpeedMult), P.accel, 0, 0, 0);
        W.near = (1 - this.iq.lane(0)) * this.laneNear(W); W.lane = Math.max(0, 1 - W.near / P.layupRange);
      } else {
        W.lane = 1; W.dDef = 99; W.along = 0; for (const o of D) { const g = o.id === CTX.dfn.id, inL = o.along > -0.2 && o.along < dRim + 0.5 && Math.abs(o.side) < 0.9 + 0.25 * Math.max(0, o.along); if (g) { W.dDef = o.d; W.along = o.along; W.side = o.side; } if (inL) W.lane = Math.min(W.lane, this.iq.lane(Math.min(1, Math.max(0, (Math.abs(o.side) - 0.2) / 0.9 + (o.along > 2.5 ? 0.25 : 0))))); }
      }
      return this.driveWorth(W).s;
    }
    const S = this.choice && this.choice.k === k && this.spot; if (!S) return 0;
    const me = icActor(E.me.x, E.me.z, E.me.vx, E.me.vz, ownTop(CTX.att) * (P.ownSpeed > 0 ? P.ownDribbleShare : P.dribbleSpeedMult), P.accel, 0, 0, 0);
    return -(E.t + icArrive(me, S.x, S.z)) * this.k.attackEarly / 16 * this.w.patience * this.w.attack;   // a second of the clock, as decide() counts it
  }
  worthThere(V, k, S, E, d0) { const v = S + this.fromThere(V, k, E) - d0, q = this.bodyOdds(E); return v - q * (Math.max(0, v) + this.k.blockLoss); }   // lost: what it was worth, and what any lost ball costs him (blockLoss)
  // Every way he could go from here, the one he means to first. Seen once for each time he asks.
  waysFrom(V, meant) {
    const A = this.ask; if (A && A.all) return A.all; const ways = [], a0 = Math.atan2(meant.x, meant.z), add = o => { const E = this.aheadOf(V, o); if (E && !E.out) ways.push({ ...o, E }); };
    for (const L2 of [false, true]) { for (let a = 0; a < 8; a++) add({ x: Math.sin(a0 + a * Math.PI / 4), z: Math.cos(a0 + a * Math.PI / 4), k: 1, sprint: false, protect: L2 }); add({ x: meant.x, z: meant.z, k: 0.5, sprint: false, protect: L2 }); add({ x: meant.x, z: meant.z, k: 0, sprint: false, protect: L2 }); }
    if (meant.sprint) for (const a of [-2, -1, 1, 2]) add({ x: Math.sin(a0 + a * Math.PI / 4), z: Math.cos(a0 + a * Math.PI / 4), k: 1, sprint: true, protect: false });
    if (A) A.all = ways; return ways;
  }
  // The points the bodies near take off choice k, which is worth S to him: 0 when the way he means to go is clear, or another is as good.
  bodyCost(V, k, S) {
    const A = this.ask; if (!A || simTime - A.t > 0.5 || A.me !== CTX.att.id) return 0;
    if (this.bodyOdds(A.meant.E) * (Math.max(0, S) + this.k.blockLoss) <= this.k.hysteresis) return 0;
    const C = A.cost[k]; if (C !== undefined) return C;
    const d0 = this.fromThere(V, k, A.meant.E); let best = this.worthThere(V, k, S, A.meant.E, d0); for (const o of this.waysFrom(V, A.meant)) best = Math.max(best, this.worthThere(V, k, S, o.E, d0));
    return A.cost[k] = Math.max(0, S - best);
  }
  away(V, out) {
    const c = this.choice; if (!this.asksAway() || !c || !/^(drive|attack|reset)$/.test(c.k) || (this.go && simTime - this.go.t < 0.6) || out.shoot || out.pass || out.lob || out.bounce || (out.rs && out.rs.m)) { this.way = null; return out; }
    const beat = ctl.pushes + (ctl.phase === 'hand' ? 0.5 : ctl.bounced ? 0.25 : 0), W = this.way;
    if (ctl.phase === 'flight' && !ctl.bounced ? !W || W.k0 !== c.k : !W || W.beat !== beat || W.k0 !== c.k) {
      const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), k = Math.hypot(out.x, out.y), wx = -fz * out.x + fx * out.y, wz = fx * out.x + fz * out.y, l = Math.hypot(wx, wz) || 1;
      const meant = { x: k > 0.02 ? wx / l : V.ux, z: k > 0.02 ? wz / l : V.uz, k: Math.min(1, k), sprint: !!out.sprint, protect: !!out.protect }; meant.E = this.aheadOf(V, meant); if (!meant.E) return out;
      const A = this.ask = { t: simTime, me: CTX.att.id, meant, all: null, cost: {}, pick: null }, S = c.s + (c.f.body || 0), h = this.k.hysteresis; let pick = null;
      if (this.bodyOdds(meant.E) * (Math.max(0, S) + this.k.blockLoss) > h) {
        const d0 = this.fromThere(V, c.k, meant.E), goes = W && W.o && W.me === CTX.att.id && simTime - W.t < 0.7 ? W.o : null;   // the way he is already going counts as his choice does (hysteresis)
        let best = this.worthThere(V, c.k, S, meant.E, d0) + h; A.went = best - h;
        for (const o of this.waysFrom(V, meant)) { o.s = this.worthThere(V, c.k, S, o.E, d0) + (goes && goes.protect === o.protect && goes.k === o.k && goes.x * o.x + goes.z * o.z > 0.92 ? h : 0); if (o.s > best) { best = o.s; pick = o; } }
      }
      A.pick = pick; if (pick) pick.how = this.wayName(meant, pick);
      if (pick && !(W && W.o && W.o.how === pick.how)) log('BOT', this.name + ': the next bounce would meet ' + (players.find(p => p.id === meant.E.by) || {}).name + ' (' + meant.E.gap.toFixed(2) + ' m clear, worth ' + A.went.toFixed(2) + '): ' + pick.how + ' (' + pick.E.gap.toFixed(2) + ' m, worth ' + pick.s.toFixed(2) + ')');
      this.way = { t: simTime, beat, k0: c.k, me: CTX.att.id, o: pick && { x: pick.x, z: pick.z, k: pick.k, sprint: pick.sprint, protect: pick.protect, how: pick.how } };
    }
    const o = this.way.o; if (!o) return out; return { ...out, ...botStick(o.x, o.z, o.k), sprint: o.sprint, protect: o.protect };
  }
  wayName(m, o) { return o.E.swap && !m.E.swap ? 'the other hand' : o.protect && !m.protect ? 'body between' : o.k < 0.9 || (m.sprint && !o.sprint && o.x * m.x + o.z * m.z > 0.9) ? 'slower' : 'another way'; }
  // EXECUTE the choice as pad input.
  act(V) {
    const k = this.choice ? this.choice.k : 'attack';
    const protect = V.dDef < this.k.protectDist && k !== 'shoot';
    if (k === 'shoot') return this.startShot(V, false);
    if (k === 'hold') { const t = V.D && V.q ? V.q : defBody.translation(), m = botStick(V.p.x - t.x, V.p.z - t.z); const h = this.startsDribble() ? Math.min(0.5, 0.9 * P.catchDribbleStick) : 0.5; return { ...BOT_NEUTRAL, x: m.x * h, y: m.y * h, protect: true }; }   // M102: a live ball: a light stick, which turns and steps but does not start the dribble
    if (k === 'pass') {
      if (this.choice.to) {
        const q = this.choice.to;
        if (!fiveCanBind(q)) { this.choice = null; this.thinkT = 0; return { ...BOT_NEUTRAL, protect }; }   // someone left the floor since he chose: think again
        this.sayPassFor('the pass (' + this.choice.how + ')', q); fiveBindOff(q);
      }
      const how = this.choice.how || 'chest';
      this.choice = null; this.giveGo = simTime; this.callT = simTime + 0.5;
      const m = botStick(mate.x - V.p.x, mate.z - V.p.z);
      log('BOT', this.name + ': passes to the teammate and cuts');
      return { ...BOT_NEUTRAL, x: m.x * 0.4, y: m.y * 0.4, pass: how === 'chest', lob: how === 'lob' };
    }
    if (k === 'drive') {
      // finish: inside layup range and closing, lay it up; inside dunk range with a good dunk rating, R2 dunk
      // M7 (botDunkAsk on): only a dunk this body could do from here, by the same test as a human's R2 (botBodyCanDunk); the rating stays its willingness
      const dunk = P.finishOn && this.iq.dunk(P.rateDunk) >= this.k.dunkRating && V.dRim - finishGatherTravel(V) <= P.dunkRange - 0.4 && V.closing > 1.5 && (!(P.botDunkAsk > 0) || botBodyCanDunk()) && this.dunkWorth(V);   // M128: and only one he believes no hand stops
      if (P.finishOn && (dunk || (V.dRim - finishGatherTravel(V) <= P.layupRange - 0.4 && V.closing >= P.layupMinClosing + 0.3))) {
        // M44 (botFinishAsk on): only when the game would give a finish for a press now; otherwise keep driving (it decides again)
        if (!(P.botFinishAsk > 0) || botFinishFor(dunk) || (dunk && botFinishFor(false))) return this.startShot(V, dunk);
        if (this.askLog !== simTime) { this.askLog = simTime; if (!this.askSaid) log('BOT', this.name + ': no finish from here (' + (pl.grounded ? 'not in range or behind the rim' : 'in the air') + '): keeps driving'); this.askSaid = true; }
      } else this.askSaid = false;
      if (!P.finishOn && V.dRim < 2.2) return this.startShot(V, false);
      // go round the defender if it is in the lane: aim past its shoulder
      // stonewalled (defender square in front and close): cross over and go the other way
      const A = V.D ? V.ahead : V.q, aD = A ? (V.D ? A.d : V.dDef) : 99, aAl = A ? (V.D ? A.along : V.along) : 0, aSd = A ? (V.D ? A.side : V.side) : 0;   // M104: the nearest body in front of him, whoever it is
      if (A && aD < 0.85 && aAl > 0 && Math.abs(aSd) < 0.35 && simTime - (this.cutT || 0) > 0.6) { this.cutSide = -(this.cutSide || 1); this.cutT = simTime; log('BOT', this.name + ': cut back the other way (defender ' + aD.toFixed(2) + ' m in front)'); }
      let ax = V.ux, az = V.uz;
      if (A && V.lane < 0.8 && aAl > 0) { const s = this.cutSide || 1; ax = V.ux - V.uz * s * 0.7; az = V.uz + V.ux * s * 0.7; }
      return { ...BOT_NEUTRAL, ...botStick(ax, az), sprint: (V.lane > 0.5 || (V.D && V.dRim - V.near > 3)) && V.dDef > 1.0, protect: protect && V.lane <= 0.5 };
    }
    // attack / reset: go to a spot
    if (!this.spot) this.spot = this.pickSpot(V, k);
    const dx = this.spot.x - V.p.x, dz = this.spot.z - V.p.z, d = Math.hypot(dx, dz);
    if (d < 0.4) { this.spot = null; this.thinkT = 0; if (this.choice && this.choice.ex) { this.choice.ex = null; this.exNew = true; } if (k === 'reset') this.choice = null; return { ...BOT_NEUTRAL, protect }; }
    const w = this.steerRound(V, this.spot.x, this.spot.z);   // walk round the defenders, not into them (issue #246)
    return { ...BOT_NEUTRAL, ...botStick(w.x - V.p.x, w.z - V.p.z, Math.min(1, d / 0.8 + 0.25)), protect, sprint: !protect && d > 3 };
  }
  // The point to head for on the way to (gx, gz): when a defender (the guard as the bot reads it, or the 2v2 help
  // defender) stands near the straight line, aim past its shoulder, on the side it already leans to, so a dribble out
  // to the arc does not bounce into a body and get force-picked-up (issue #246).
  steerRound(V, gx, gz) {
    const ax = gx - V.p.x, az = gz - V.p.z, L = Math.hypot(ax, az); if (L < 1e-6) return { x: gx, z: gz };
    const ux = ax / L, uz = az / L, R = 1.3;
    const ds = V.D ? V.D.slice() : []; if (!V.D && V.q) ds.push(V.q); if (!V.D && twoOn() && CTX.help) ds.push(CTX.help.h);
    let best = null;
    for (const o of ds) {
      const ox = o.x - V.p.x, oz = o.z - V.p.z, al = ox * ux + oz * uz, sd = ox * uz - oz * ux;
      if (al <= 0 || al >= L + R || Math.abs(sd) >= R) continue;
      if (!best || al < best.al) best = { o, al, sd };
    }
    if (!best) return { x: gx, z: gz };
    const s = best.sd >= 0 ? -1 : 1, by = k => ({ x: best.o.x + uz * k * R * 1.1, z: best.o.z - ux * k * R * 1.1 }), out = q => { const c = botInBounds(q.x, q.z); return c.x !== q.x || c.z !== q.z; };
    if (V.D && out(by(s))) return out(by(-s)) ? botInBounds(by(s).x, by(s).z) : by(-s);   // M104: there is no way round him off the floor: the other shoulder
    return by(s);
  }
  // SHOT PROFILE: which kind of shot an attack goes looking for, weighted by its ratings and tendencies (roughly a
  // league's mix: about four in ten threes, three in ten at the rim, the rest mid-range). 'rim' becomes a drive.
  pickPlan() {
    const w = this.w, K = this.k, rt = this.iq.ratings(shooterRatings(pl)), r3 = K.mixThree * w.three * rt.three / 75, rm = K.mixMid * rt.mid / 75, rr = K.mixRim * w.drive * (rt.close + this.iq.dunk(P.rateDunk)) / 150;
    const x = Math.random() * (r3 + rm + rr);
    return x < r3 ? 'three' : x < r3 + rm ? 'mid' : 'rim';
  }
  // M104: three looks at where he could pull up, and the one with the best shot from it, with the five where they could be by the time he is there.
  pickSpot(V, k) {
    if (!V.D || k === 'reset') return this.pickSpotOne(V, k);
    let best = null; const me = this.runner();
    for (let i = 0; i < 3; i++) { const sp = this.pickSpotOne(V, k), d = Math.hypot(sp.x - V.H.x, sp.z - V.H.z), three = isThreeSpot(sp, V.H), v = this.shotValue(d, three, this.iq.contest(this.contestThere(V, sp, icArrive(me, sp.x, sp.z)))).ep; if (!best || v > best.v) best = { v, sp }; }
    return best.sp;
  }
  pickSpotOne(V, k) {
    const H = V.H, s = H.s || 1, rnd = Math.random();
    let d, a;
    if (k === 'reset') {
      d = 7.4; a = (rnd - 0.5) * 60;
      if (V.q) {   // clear on the side away from the defender (issue #246)
        const cur = Math.atan2(V.p.z - H.z, -(V.p.x - H.x) * s) * 180 / Math.PI, dc = Math.atan2(V.q.z - H.z, -(V.q.x - H.x) * s) * 180 / Math.PI;
        a = Math.max(-35, Math.min(35, (cur + (cur >= dc ? 1 : -1) * 10) + (rnd - 0.5) * 20));
      }
    }
    else if (this.plan === 'three') {
      if (rnd < 0.3) { const side = V.p.z >= H.z ? 1 : -1; return { x: H.x - s * (0.3 + Math.random() * 1.4), z: H.z + side * 6.95 }; }   // the corner
      d = 7.05 + Math.random() * 0.4;
      const cur = Math.atan2((V.p.z - H.z), -(V.p.x - H.x) * s) * 180 / Math.PI, away = V.side >= 0 ? -1 : 1;
      a = Math.max(-70, Math.min(70, cur + away * (15 + Math.random() * 35)));
    }
    else {
      // a pull-up spot: between 3.5 and 7.3 m, on the side away from where the defender leans
      const away = V.side >= 0 ? -1 : 1;
      d = 3.4 + rnd * 2.6;
      const cur = Math.atan2((V.p.z - H.z), -(V.p.x - H.x) * s) * 180 / Math.PI;
      a = Math.max(-75, Math.min(75, cur + away * (20 + rnd * 30)));
    }
    const r = a * Math.PI / 180, sp = { x: H.x - s * d * Math.cos(r), z: H.z + d * Math.sin(r) };
    sp.x = Math.max(rules.mode === 'half' ? 0.8 : -COURT_X + 0.6, Math.min(COURT_X - 0.6, sp.x)); sp.z = Math.max(-COURT_Z + 0.6, Math.min(COURT_Z - 0.6, sp.z));
    return sp;
  }
  // The shot: hold the right stick for the green's centre plus the timing error. A finish is a short tap while driving.
  startShot(V, dunk) {
    const R = shooterRelease(pl);
    let finish = dunk || (P.finishOn && V.dRim - finishGatherTravel(V) <= P.layupRange && V.closing >= P.layupMinClosing);
    if (finish && P.botFinishAsk > 0) {
      // M44: the tap only if the game gives a finish for a press now. In the air (a rebound caught up high) it waits to land; on the
      // floor with no finish here it shoots a jump shot with a full hold; R2 only if the game would give the dunk.
      const g = botFinishFor(dunk) || (dunk ? botFinishFor(false) : null);
      if (!g && !pl.grounded) { if (!this.waitSaid) log('BOT', this.name + ': no finish in the air: waits to land'); this.waitSaid = true; return { ...BOT_NEUTRAL, protect: true }; }
      this.waitSaid = false;
      if (!g) { log('BOT', this.name + ': no finish from here (not in range or behind the rim): a jump shot'); finish = false; dunk = false; }
      else if (dunk && g !== 'dunk') { dunk = false; finish = true; }
    }
    const target = R.fill * R.at, hold = finish ? P.flickWindow + 0.05 : Math.max(0.05, target + botGauss() * this.iq.execSd(this.timingSd));   // composure (IQ) widens the spread
    const mv = finish ? botStick(V.ux, V.uz) : { x: 0, y: 0 };
    if (this.choice) this.choice.ex = null;   // M100: a drawn shot or drive is done as the shot starts
    this.shot = { t0: simTime, hold, sprint: dunk, x: mv.x, y: mv.y, finish };
    log('BOT', this.name + ': ' + (dunk ? 'dunk' : finish ? 'layup' : (V.three ? 'three' : 'two') + ' from ' + V.dRim.toFixed(1) + ' m, holding ' + (hold * 1000).toFixed(0) + ' ms (green centre ' + (target * 1000).toFixed(0) + ' ms)'));
    if (!finish) log('BOT', this.name + ': block read ' + this.blockHere(V, this.closeout(V)).toFixed(2));
    this.choice = null;
    return { ...BOT_NEUTRAL, rs: { x: 0, y: 1, m: 1 }, sprint: dunk, x: mv.x, y: mv.y };
  }

  /* M130 (P.passFromShot): HE LOOKS AGAIN ON THE WAY UP. From the gather to the release, ten times a second as before any choice, on what he sees his reaction time late: what this shot
     or finish is worth now, with the hands that will be there when it leaves his, against the best team-mate's own shot, for a pass that gets there (fivePassRead, with
     the arms' speed and from his hands). Nobody's hand in it (it has lost no more than any option has to win by, hysteresis): nothing is new since he chose it,
     he shoots. A better man has to stay better for his decision time (botDecide, IQ), then he presses Square. Both sides in expected points, his own timing in both, no weight added. With nobody to throw to, or nobody better, he shoots on. A shot that does not count (the clock runs out on the other man first) is worth nothing. */
  lookAgain(now) {
    const V = this.view(); let T = this.again;          // seen every step, so what he sees stays his reaction time old
    if (!shotPassOpen() || !P.mateOn) return null;
    if (!T || now - T.last > 0.1 || now < T.last) T = this.again = { last: now, next: now, go: 0 };
    T.last = now; if (now + 1e-9 < T.next) return null; T.next = now + 0.1;
    const men = this.menSeen(V), on = this.shotOn(V, men), to = this.shotPassBest(V);
    if (!to || on.open - on.s <= this.k.hysteresis || to.s <= on.s + this.k.hysteresis) { T.go = 0; return null; }
    if (!T.go) T.go = now + P.botDecide * (0.7 + 0.6 * Math.random()) + this.iq.decideLag();
    if (now + 1e-9 < T.go) { T.next = Math.min(T.next, T.go); return null; }
    log('BOT', this.name + ': passes out of the ' + on.k + ' to ' + to.q.name + ' (' + on.k + ' worth ' + on.s.toFixed(2) + ', contest ' + on.c.toFixed(2) + ', a hand on it ' + on.b.toFixed(2) + '; his shot ' + to.s.toFixed(2) + ')');
    if (fiveFreeOn()) { this.sayPassFor('the pass (out of the ' + on.k + ')', to.q); fiveBindOff(to.q); }
    this.shot = null; this.again = null; this.choice = null; this.giveGo = now; this.callT = now + 0.5;
    const m = botStick(mate.x - V.p.x, mate.z - V.p.z, 0.4); return { ...BOT_NEUTRAL, ...m, pass: true };
  }
  // Every defender as he sees them (V.D in 5v5, else the guard; the help defender): where each was a reaction time ago, carried on as he was moving then. A man running beside him is beside him, not a metre behind.
  menSeen(V) {
    const on = (o, t) => ({ ...o, x: o.x + (o.vx || 0) * t, z: o.z + (o.vz || 0) * t });
    if (V.D) { const t = simTime - this.hist5.s[0].t; return V.D.map(o => on(o, t)); }
    return [...(V.q && def.on ? [on({ q: CTX.dfn, x: V.q.x, z: V.q.z, vx: def.vx, vz: def.vz }, simTime - V.q.t)] : []), ...handsOthers().map(q => ({ q, x: q.h.x, z: q.h.z, vx: q.h.vx, vz: q.h.vz }))];
  }
  // The best team-mate for a pass out of this shot: { q, s (the points his own shot is worth when it gets there) }, or null.
  shotPassBest(V) {
    const me = CTX.att, five = fiveFreeOn(), foes = players.filter(q => q.team !== me.team && playerOn(q) && (q !== CTX.dfn || def.on)).map(q => ({ q, t: fivePos(q) })), R = shooterRelease(pl); let best = null;
    for (const q of players) {
      if (q === me || q.team !== me.team || !playerOn(q) || (five ? !fiveCanBind(q) : q !== CTX.off)) continue;
      const m = fivePos(q), H = shotPassHands(null, m), r = fivePassRead(q, foes, this.iq.laneMargin(), null, null, null, H); if (r.why) continue;
      const t = H.wait + r.t; if (rules.on && P.shotClock > 0 && rules.shot < t + P.botCatchHands + R.fill * R.at) continue;
      const v = fiveVel(q), at = { x: m.x + v.vx * t, z: m.z + v.vz * t };
      const gap = foes.reduce((a, f) => { const w = fiveVel(f.q), d = Math.hypot(at.x - f.t.x, at.z - f.t.z) || 1e-6; return Math.min(a, Math.max(0, d - botCover({ q: f.q, vx: w.vx || 0, vz: w.vz || 0 }, (at.x - f.t.x) / d, (at.z - f.t.z) / d, t))); }, 99);   // the nearest of them by the time he has it
      const k = q.kit.off, three = isThreeSpot(at, V.H), s = this.shotValue(Math.hypot(at.x - V.H.x, at.z - V.H.z), three, 0.6 * Math.max(0, 1 - gap / 2.5), { close: k.rateClose, mid: k.rateMid, three: k.rateThree }).ep; if (!best || s > best.s) best = { q, s };
    }
    return best;
  }
  // What the shot or finish in hand is worth if he goes on with it: { k, s (points), open (with no hand near it), c (the contest at the release), b (the chance a hand stops it) }.
  shotOn(V, men) {
    const g = pl.finGather, pd = ctl.pending, K = this.k, iq = this.iq, kind = g ? g.kind : pd.finish || 'shot', say = (k, pts, p, c, b) => ({ k, s: pts * p(c) * (1 - b) - K.blockLoss * b, open: pts * p(0), c, b });
    if (kind === 'dunk') { const b = iq.blockSeen(this.dunkHere(V, true)); return say('dunk', 2, () => P.dunkOpen, 0, b); }
    const p = playerBody.translation(), left0 = g ? Math.max(0, g.dur - g.t) : 0; let from, left, hold, line, me, f = null;   // me: his own body at the release
    if (kind === 'layup') {
      f = pd ? pd.plan : finishPlan('layup'); hold = f.tA; left = pd ? Math.max(0, hold - (simTime - pd.start)) : left0 + hold;
      const T = pd ? pd.T : f.T || { x: f.apex.x + f.ux * P.layupReachFwd, y: f.handPeak - 0.15, z: f.apex.z + f.uz * P.layupReachFwd };
      from = { x: T.x + pl.vx * left0, y: T.y, z: T.z + pl.vz * left0 }; line = { x: f.takeoff.x + pl.vx * left0, z: f.takeoff.z + pl.vz * left0 }; me = f.apex ? { x: f.apex.x + pl.vx * left0, z: f.apex.z + pl.vz * left0 } : { x: p.x + pl.vx * left, z: p.z + pl.vz * left };
    } else {
      const a = plAnchor('shoot', p, pl.yaw), S = this.shot; me = null; left = S ? Math.max(0, S.t0 + S.hold - simTime) : pd.held ? 0 : Math.max(0, shotReleaseTime(pd) - pd.t); hold = simTime - pd.start + left;
      from = { x: a.x + pl.vx * left, y: a.y + (pl.grounded ? 0 : pl.vy * left - 0.5 * P.gravity * (pl.vy < 0 ? P.fallMultiplier : 1) * left * left), z: a.z + pl.vz * left };
    }
    if (!me) me = { x: p.x + pl.vx * left, z: p.z + pl.vz * left };
    const H = goalFor(from.x), hx = H.x - from.x, hz = H.z - from.z, hl = Math.hypot(hx, hz) || 1, v = shotVelocity(from, { x: H.x + hx / hl * P.shotAimDepth, y: H.y, z: H.z + hz / hl * P.shotAimDepth }, { x: 0, y: 0, z: 0 }).v;
    let c = 0, b = 0;
    for (const o of men) { if (Math.hypot(o.x - from.x, o.z - from.z) > P.defContestRange + 3) continue; const r = this.handThen(o, from, v, left, hold, line, me); c = Math.max(c, r.c); b = Math.max(b, r.b); }
    c = iq.contest(c); b = iq.blockSeen(b);
    if (f) return say('layup', 2, c => finishChance({ kind: 'layup', rating: iq.ratings(shooterRatings(pl)).close, short: f.short, contest: c, speed: f.speed, fall: f.fall }, P).p, c, b);
    const feet = shotFeet(), three = isThreeSpot(feet, H); return say('shot', 1, c => this.shotValue(Math.hypot(feet.x - H.x, feet.z - H.z), three, c).ep, c, b);
  }
  // One defender as the ball leaves the hand, left s from now (hold: how long the shot takes in all): where he can be, how high, and what the game's own contest and block make of it.
  handThen(o, from, v, left, hold, line, me) {
    const q = o.q, up = fiveHigh(q), vel = fiveVel(q), dx = me.x - o.x, dz = me.z - o.z, d = Math.hypot(dx, dz) || 1e-6, ux = dx / d, uz = dz / d, g = P.gravity, near = Math.max(0, Math.min(d - DEF_GAP, up > 0.02 ? Math.max(0, (vel.vx || 0) * ux + (vel.vz || 0) * uz) * left : botCover(o, ux, uz, left)));
    let fy = 0, vy = 0, jumpIn = -1;
    const rise = (h, w, t) => { const a = w > 0 ? Math.min(t, w / g) : 0, y = h + w * a - 0.5 * g * a * a, e = t - a, z = (w > 0 ? 0 : w); fy = y + z * e - 0.5 * g * P.fallMultiplier * e * e; vy = e > 0 ? z - g * P.fallMultiplier * e : w - g * a; if (fy <= 0) { fy = 0; vy = 0; } };
    if (up > 0.02) rise(up, (q === CTX.dfn ? def.vy : roleMotion(q).vy) || 0, left);
    else if (q === CTX.dfn && d <= P.defBlockRange * this.k.blockReach && P.defJumps !== 'never') {   // his guard goes up at it a reaction after it began (as in blockHere)
      const t = left - Math.max(0, P.defReaction - (hold - left)); if (t >= 0) rise(0, jumpSpeedOf(q), t); else jumpIn = -t;
    }
    const x = o.x + ux * near, z = o.z + uz * near, yaw = up > 0.02 ? vel.yaw : Math.atan2(me.x - x, me.z - z), grounded = !(fy > 0);
    return botAsDef(q, () => {
      const c = defContestOf({ shotStart: 0, grounded, jumpAt: jumpIn >= 0 ? 0 : -1, vx: 0, vz: 0 }, x, fy, z, from, line).m.c; let b = 0;
      for (const e of [0, 0.25, -0.25]) { const k = defBlockModel({ from, v, shooter: me, def: { x: x - ux * e, z: z - uz * e, feetY: fy, vx: 0, vy, vz: 0, grounded, jumpIn, riseG: 0, yaw } }); b += (k.step > 0 ? 1 : Math.max(0, 1 - k.clear / this.k.blockMargin)) / 3; }
      return { c, b };
    });
  }

  // At the free-throw line (src/fouls.js): a breath, then the right stick for the green's centre plus its timing error.
  freeThrow(inHand) {
    const now = simTime;
    if (this.shot) {
      const s = this.shot, held = now - s.t0;
      if (held + 1e-9 < s.hold) return { ...BOT_NEUTRAL, rs: { x: 0, y: 1, m: 1 } };
      if (!inHand && !ctl.pending) this.shot = null;
      return BOT_NEUTRAL;
    }
    if (!inHand || ctl.pending || rules.restart) { this.ftAt = -1; return BOT_NEUTRAL; }   // not at the line yet
    if (!(this.ftAt > 0)) this.ftAt = now + 0.6;
    if (now < this.ftAt) return BOT_NEUTRAL;
    this.ftAt = -1;
    const R = shooterRelease(pl), target = R.fill * R.at, hold = Math.max(0.05, target + botGauss() * this.iq.execSd(this.timingSd));
    this.shot = { t0: now, hold, sprint: false, x: 0, y: 0 };
    log('BOT', this.name + ': free throw, holding ' + (hold * 1000).toFixed(0) + ' ms (green centre ' + (target * 1000).toFixed(0) + ' ms)');
    return { ...BOT_NEUTRAL, rs: { x: 0, y: 1, m: 1 } };
  }

  /* ---------------- DEFENCE: drives the defender's body (def.input) ---------------- */
  // STEAL ATTEMPT (issue #245). The defender's poke (src/defender.js) lands only when the dribble stays inside its reach,
  // and a guard standing at defGuard from the handler never gets it there (a 1.3 m guard against a 0.8 m reach). A real
  // on-ball defender watches the ball and, when it is out on his side and the handler is not coming at him, steps in and
  // swipes. So this one does too: the dribble is exposed (not shielded by the body, src/stance.js pokeGuard), within
  // botStealRange of it and the handler is slow, and it is between the handler and the rim, so a miss is not a free drive.
  // It then goes for the ball for botStealTime (its hand has to get there, and he bends for it: M155, stepPokeHand; pokeHand 0: the ball inside its reach for botStealStrike), waits
  // botStealCooldown before the next try, and a try that gets nothing leaves it slowed for botStealRecover (position lost).
  // Returns the point to go to, or null.
  reachIn(t, p) {
    const st = this.rec, on = P.botSteal > 0 && rules.on && !omOn() && ctl.state === 'dribble' && !ctl.pending && !pl.finGather && def.grounded && def.pokeCd <= 0;
    if (st.on && (!on || simTime >= st.on.until)) {
      const hit = def.pokeCd > P.defPokeCooldown - 0.5;   // it poked while going for it: no reach lost
      log('BOT', this.name + ': reach for the ball ' + (hit ? 'landed a poke' : 'got nothing, slowed ' + P.botStealRecover.toFixed(2) + ' s'));
      if (!hit) st.until = simTime + P.botStealRecover;
      st.cd = simTime + P.botStealCooldown; st.on = null;
    }
    if (!on) return null;
    const b = ballBody.translation();
    if (!st.on) {
      if (simTime < st.cd || Math.hypot(pl.vx, pl.vz) > P.botStealMaxSpeed) return null;
      const H = goalFor(p.x), hx = H.x - p.x, hz = H.z - p.z, between = (t.x - p.x) * hx + (t.z - p.z) * hz > 0;
      const d = Math.hypot(b.x - t.x, b.z - t.z);
      if (!between || d > P.botStealRange || b.y > 1.4 || pokeGuard(t.x, t.z, b).shielded) return null;
      st.on = { until: simTime + P.botStealTime };
      log('BOT', this.name + ': dribble out on its side (' + d.toFixed(2) + ' m), reaches for the ball');
    }
    def.swipeUntil = st.on.until;   // the poke is now a swipe it has chosen to throw: he goes down and out for it (M155), or with pokeHand 0 it lands botStealStrike after the ball is in reach (src/defender.js)
    return { x: b.x, z: b.z };
  }
  defence() { newsStep(); const o = this.guardNow(); this.meter('def', o); return o; }
  guardNow() { this.defT = simTime; return botTired(this, this.defenceMove(), CTX.dfn); }   // defT: when he last chose his stick as the guard (M179)
  defenceMove() {
    if (!def.on) return BOT_NEUTRAL;
    const t = defBody.translation(), p = playerBody.translation();
    const lag = this.react + this.iq.defLag();   // low defensive IQ sees the handler's moves late
    this.looksAt('def', CTX.att, lag);   // M179
    const inHands = manHeld(); this.hist.push({ t: simTime, x: p.x, z: p.z, vx: pl.vx, vz: pl.vz, held: inHands }); while (this.hist.length > 2 && this.hist[1].t < simTime - lag) this.hist.shift();
    const seen = this.hist[0];
    if (rules.on && rules.phase === 'over') return BOT_NEUTRAL;
    if (freshOn() && seen.t > simTime - lag + 1e-6) return { ...BOT_NEUTRAL, ...botStick(def.vx, def.vz, Math.min(1, Math.hypot(def.vx, def.vz) / defTop())) };   // M179: he has not seen him yet: he goes on as he was going
    // a loose ball (a miss off the rim, a poke): go and get it; a shot on its way up: stay
    // guarding: where the handler will be (seen position plus its speed over the reaction time), and give ground to a
    // drive: the faster they come at the rim, the deeper the guard spot (sag), so a sprint doesn't go straight by
    const H = goalFor(seen.x), hx = H.x - seen.x, hz = H.z - seen.z, hd = Math.hypot(hx, hz) || 1;
    const closing = Math.max(0, (seen.vx * hx + seen.vz * hz) / hd), lead = { x: seen.x + seen.vx * this.react, z: seen.z + seen.vz * this.react };
    // a shot up: box out the nearest opponent; a post-up: chest to their back (src/contact.js). Both mean contact.
    const box = boxOutSpot(t), post = box || omOn() ? null : postSpot(lead), seal = box || post;
    let g = seal ? null : rulesDefChase(this), u = { x: 0, z: 0 }; const chasing = !!g;   // u: how his place moves (M189)
    if (g) g = botInBounds(g.x, g.z);   // a loose ball: only up to the lines
    if (seal) g = box ? defAvoid(t, box, box.side > -0.2 ? box.who : null) : post;
    else if (!g) {
      // scouting (defensive IQ): sag off a poor shooter out past 6 m, crowd a great one
      const gd = Math.min(hd - 0.3, P.defGuard + this.sag * closing / 4 + (hd > 6 ? this.iq.scout(shooterRatings(pl).three) : 0) - (closing < 1 && hd > 2 ? this.iq.lunge() : 0));   // closeout discipline: a lunge at a handler who is not driving
      g = gd > DEF_GAP ? { x: lead.x + hx / hd * gd, z: lead.z + hz / hd * gd } : defGuardPoint(lead);
      const stops = seen.held ?? inHands;   // the ball in his hands, as he saw it; what he saw before he had this job tells nothing of that, but he has the job because that man has the ball
      const turn = Math.min(1, Math.max(gd, DEF_GAP) / hd), toRim = (seen.vx * hx + seen.vz * hz) / hd;   // his place is on the man's line to the rim: along it it goes as he does, across it less, the nearer the rim
      if (!stops) u = { x: seen.vx - turn * (seen.vx - toRim * hx / hd), z: seen.vz - turn * (seen.vz - toRim * hz / hd) };
      if (omOn()) { const q = omStand(lead, toRim); g = q; if (!stops) { const a = (1 - q.k) * toRim / hd; u.x -= a * hx; u.z -= a * hz; } }   // M207
    }
    // M43 (ownSpeed): RUN BACK, scored beside guarding (src/help.js runBackScore): the ball ahead of it on the way to its rim, it stands
    // up and runs for the paint (no stance, so its hips open and it runs at its own top speed); level with the ball it guards again
    const dteam = CTX.dfn ? CTX.dfn.team : 'away', rb = !seal && !chasing ? runBackScore(dteam, t.x, t.z) : 0;
    // M47 (botRimFirst): PROTECT THE RIM, scored beside stopping the ball (1) and running back (src/help.js rimFirstScore)
    const rim = !seal && !chasing ? rimFirstScore(CTX.dfn, t.x, t.z) : 0, protect = rim > 1 && rim >= rb, back = !protect && rb > 1;
    if (back !== !!this.runBack) { this.runBack = back; log('DEFEND', (CTX.dfn ? CTX.dfn.name : 'Defender') + (back ? ' runs back: stands up and runs for the paint' : ' level with the ball: back to guarding')); }
    if (protect !== !!this.rimFirst) { this.rimFirst = protect; log('DEFEND', (CTX.dfn ? CTX.dfn.name : 'Defender') + (protect ? ' protects the rim (score ' + rim.toFixed(2) + ' over stopping the ball 1)' : ' leaves the rim: back to the ball')); }
    if (back) g = runBackSpot(dteam);
    if (protect) g = rimSpot(dteam);
    if (back || protect) u = { x: 0, z: 0 };
    const gb = seal || chasing || back || protect ? null : this.reachIn(t, p);   // a dribble out on its side: step in and take a swipe at it
    if (gb) { g = gb; u = { x: seen.vx, z: seen.vz }; }   // the ball goes with the man
    if (!seal) g = inboundGoal(dteam, t.x, t.z, g);   // M96: off the man throwing it in, inside the line
    const place = g; if (!seal) g = defAvoid(t, g);   // with fouls on it goes round bodies instead of through them (src/fouls.js)
    const dx = g.x - t.x, dz = g.z - t.z, d = Math.hypot(dx, dz);
    let mx = dx, mz = dz, k = Math.min(1, d / 0.45) * (simTime < this.rec.until ? P.botStealRecoverSpeed : 1);
    const arrives = guardArriveOn() && !seal && !chasing;   // M189: every place he runs to, the ball he reaches for in a dribble too; not a loose ball, nor a body he goes to lean on (sealLimit holds that)
    if (arrives) { const A = guardArrives(dx, dz, d + Math.hypot(place.x - g.x, place.z - g.z), u); mx = A.x; mz = A.z; k = A.k * (simTime < this.rec.until ? P.botStealRecoverSpeed : 1); }
    { // with fouls on it never steps into the handler up close (that is a blocking foul): it slides and gives ground instead
      const hx = p.x - t.x, hz = p.z - t.z, hd = Math.hypot(hx, hz), ux = arrives ? mx : dx / d, uz = arrives ? mz : dz / d, into = d > 1e-6 ? (arrives ? (ux * hx + uz * hz) / (hd || 1) : (dx * hx + dz * hz) / (d * (hd || 1))) : 0;
      if (foulsOn() && !seal && hd < this.iq.foulRoom(P.botFoulRoom) && into > 0) { mx = ux - into * hx / hd; mz = uz - into * hz / hd; k *= Math.hypot(mx, mz); }
    }
    if (seal && d > 0.05) {   // into the body at no more than sealSpeed (src/contact.js): as a velocity, then back to a stick
      const l = Math.hypot(mx, mz) || 1, s = sealLimit(t, box ? box.who : 'you', mx / l * k * defTop(), mz / l * k * defTop());
      mx = s.vx; mz = s.vz; k = Math.min(1, Math.hypot(mx, mz) / defTop());
    }
    const l2 = this.l2Stance && !back && !protect;   // running back or to the rim: out of the stance
    if (l2) { const w = defStanceInput(mx, mz); mx = w.x; mz = w.z; }   // the stick that moves it that way in the stance frame
    const out = { ...BOT_NEUTRAL, ...((arrives || d > 0.05) && k > 0.02 ? botStick(mx, mz, k) : {}), protect: l2 };
    // a shot: jump once the reaction time has passed, if it started within block range
    const pd = ctl.pending;
    if (pd && pd.kind === 'shot') {
      if (this.seenShot !== pd.start) { this.seenShot = pd.start; this.jumpAt = Math.hypot(p.x - t.x, p.z - t.z) <= P.defBlockRange * this.k.blockReach && P.defJumps !== 'never' ? pd.start + lag : -1; }
      if (this.jumpAt >= 0 && simTime >= this.jumpAt) { this.jumpAt = -1; out.jump = true; }
    }
    if (jumpAllOn() && def.grounded && ballJumpNow(CTX.dfn)) out.jump = true;   // M127: he goes up for a loose ball as anybody does (src/help.js)
    return out;
  }
}

// The opponent in the browser: attacks with the ball when the rules give its team the ball (src/players.js controlFrame).
// Its IQ is the menu's difficulty (P.oppIQ, read live); its style the menu's bot style (P.oppProfile: 'hand' or a profile).
const oppBot = new Bot({ name: 'Opponent', iq: 'opp' });
function oppBotApply() {
  const prof = P.oppProfile || 'hand';
  oppBot.configure({ profile: prof === 'hand' ? undefined : prof });
  log('BOT', 'Opponent style: ' + (oppBot.profile ? BOT_PROFILES[prof].label + ' (tuned, v' + BOT_PROFILES[prof].version + ')' : 'hand-tuned'));
}
if ((P.oppProfile || 'hand') !== 'hand') oppBotApply();
