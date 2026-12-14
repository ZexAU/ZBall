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

const BOT_NEUTRAL = Object.freeze({ x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, rs: { x: 0, y: 0, m: 0 } });
// Tendencies: the weights on each option's factors. 'balanced' is the default; more can come with issue #10.
// A profile (src/botprofiles.js, written by the tuner, docs/bot-tuning.md) can replace them and the decision values below.
const BOT_STYLES = {
  balanced: { shoot: 1, drive: 1, three: 1, attack: 1, patience: 1 },
  gunner:   { shoot: 1.25, drive: 0.85, three: 1.2, attack: 1, patience: 0.7 },
  slasher:  { shoot: 0.85, drive: 1.3, three: 0.8, attack: 1, patience: 1 },
};
// DECISION VALUES: every number the bot decides with, by name, so the tuner (tools/tune-bots.js) can learn them and a
// profile can carry them. These defaults are the hand-tuned bot; a profile's `k` overrides any of them.
const BOT_PARAMS = Object.freeze({
  hysteresis: 0.06,        // the current choice keeps winning unless another beats it by this much
  urgentClock: 2.5, urgentBonus: 1.5,   // shot clock under this: shooting gets this bonus
  lateClock: 5, lateBonus: 0.4,         // ... under this: this bonus
  moveSpeed: 2.5, moveShot: 0.6,        // faster than this (m/s) outside layup range: a shot is worth this share
  planFit: 1.2, planMiss: 0.8,          // a shot the plan went looking for counts this much, another kind this much
  smotherDist: 0.75, smother: 0.35,     // a defender this close at the release (m): a jumper is worth this share
  longTwoDist: 5.2, longTwoClock: 6, longTwo: 0.8,   // a two from past this (m) with time left is worth this share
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
  dunkRating: 70,          // dunk rating it needs before it tries dunks
  blockReach: 1,           // jumps at shots started within this share of the block range
});
// World direction -> left stick (x right, y forward), relative to the camera like a person's stick.
function botStick(wx, wz, k = 1) {
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx;
  const x = wx * rx + wz * rz, y = wx * fx + wz * fz, l = Math.hypot(x, y);
  return l > 1e-9 ? { x: x / l * k, y: y / l * k } : { x: 0, y: 0 };
}
function botGauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function botErf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }

class Bot {
  // name: for the log. timingSd: s, the spread of its shot hold time around the green's centre (default: the botTiming slider; 0.045 is the sim's
  // default shooter). react: s behind the play on defence and in reading the defender. style: a BOT_STYLES key.
  constructor(opts = {}) {
    this.name = opts.name || 'Bot';
    this._sd = opts.timingSd;           // unset: the botTiming slider, read live
    // a profile (src/botprofiles.js): its style weights, decision values and ratings; explicit options win over it
    const prof = (opts.profile && typeof BOT_PROFILES !== 'undefined' && BOT_PROFILES[opts.profile]) || null;
    this.profile = prof ? opts.profile : null;
    // a level (BOT_LEVELS, src/botprofiles.js): the difficulty, as ratings over the profile's (timing spread, reaction time)
    const lvl = (opts.level && typeof BOT_LEVELS !== 'undefined' && BOT_LEVELS[opts.level]) || null;
    this.level = lvl ? opts.level : null;
    const r = { ...(prof && prof.ratings || {}), ...(lvl && lvl.ratings || {}), ...(opts.ratings || {}) };
    if (this._sd === undefined && r.timingSd !== undefined) this._sd = r.timingSd;
    this.react = opts.react ?? r.react ?? 0.18;
    this.sag = opts.sag ?? r.sag ?? P.defSag;   // m of extra cushion against a drive at 4 m/s toward the rim
    this.crash = opts.crash ?? r.crash ?? 1.8;    // m from the rim it follows its own shot in to
    this.crashRate = opts.crashRate ?? r.crashRate ?? 0.35;   // share of its shots it follows in (the rest it watches from where it shot)
    this.style = opts.style || (prof && prof.style) || 'balanced';
    this.w = { ...(BOT_STYLES[this.style] || BOT_STYLES.balanced), ...(prof && prof.w || {}), ...(opts.w || {}) };
    this.k = { ...BOT_PARAMS, ...(prof && prof.k || {}), ...(opts.k || {}) };
    this.reset();
  }
  get timingSd() { return this._sd ?? P.botTiming; }
  reset() {
    this.choice = null; this.plan = null; this.thinkT = -1; this.shot = null; this.spot = null; this.since = 0;
    this.seenShot = -1; this.jumped = -1; this.hist = []; this.lastLog = '';
  }

  /* ---------------- OFFENCE: drives the ball handler's body (pl) ---------------- */
  // With fouls on, the ball handler doesn't run into the defender either (a charge): within botFoulRoom it takes the
  // part of its stick that points into the defender's body out, and slides by instead.
  offence() {
    const o = this.offenceMove();
    if (!foulsOn() || !(o.x || o.y)) return o;
    const p = playerBody.translation(), t = defBody.translation(), hx = t.x - p.x, hz = t.z - p.z, hd = Math.hypot(hx, hz);
    if (hd >= P.botFoulRoom || hd < 1e-6) return o;
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, wx = o.x * rx + o.y * fx, wz = o.x * rz + o.y * fz;
    const into = (wx * hx + wz * hz) / hd; if (into <= 0) return o;
    const mx = wx - into * hx / hd, mz = wz - into * hz / hd, k = Math.hypot(mx, mz);
    return { ...o, ...(k > 0.02 ? botStick(mx, mz, k) : { x: 0, y: 0 }) };
  }
  offenceMove() {
    const now = simTime, st = ctl.state, inHand = st === 'held' || st === 'dribble';
    if (rules.on && rules.phase === 'ft') return this.freeThrow(inHand);
    if (rules.on && rules.phase !== 'live') { this.choice = null; this.shot = null; this.hist = []; this.thinkT = -1; return BOT_NEUTRAL; }
    // a new possession: size it up for a moment (reads the defender's stance) before the first decision
    if (this.thinkT < 0) { this.thinkT = now + 0.25 + Math.random() * 0.35; this.choice = { k: 'attack', s: 0, f: {} }; this.since = now; }
    // a shot or finish under way: keep the right stick up for the planned hold, then let go
    if (this.shot) {
      const s = this.shot, held = now - s.t0;
      if (held + 1e-9 < s.hold) return { ...BOT_NEUTRAL, rs: { x: 0, y: 1, m: 1 }, sprint: s.sprint, x: s.x || 0, y: s.y || 0 };
      if (inHand && !ctl.pending && held > s.hold + 0.6) this.shot = null;   // it never started (lost the ball first): think again
      else if (!inHand && !ctl.pending) this.shot = null;
      return { ...BOT_NEUTRAL, sprint: s.sprint };
    }
    if (st === 'mate') return this.offBall();
    if (!inHand) {
      this.choice = null;
      if (st !== 'free') return BOT_NEUTRAL;
      return this.rebound();

    }
    if (ctl.pending) return BOT_NEUTRAL;
    const V = this.view();
    if (now >= this.thinkT) { this.thinkT = now + 0.1; this.decide(V); }
    return this.act(V);
  }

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
    if (tr && tr.kind === 'shot' && !tr.rim && !tr.board) {
      if (this.crashT !== tr) { this.crashT = tr; this.crashing = Math.random() < this.crashRate; if (this.crashing) log('BOT', this.name + ': crashes the glass after the shot'); }
      if (!this.crashing) return BOT_NEUTRAL;
      const H = tr.h, dx = p.x - H.x, dz = p.z - H.z, d = Math.hypot(dx, dz) || 1, want = Math.min(d, this.crash);
      const tx = H.x + dx / d * want - p.x, tz = H.z + dz / d * want - p.z, l = Math.hypot(tx, tz);
      return l < 0.3 ? BOT_NEUTRAL : { ...BOT_NEUTRAL, ...botStick(tx, tz, Math.min(1, l / 0.6 + 0.2)), sprint: l > 2 };
    }
    const g = P.gravity, reach = 0.5 * P.plHeight + 0.79 * P.plWingspan, hop = P.jumpSpeed * P.jumpSpeed / (2 * g);
    // where the ball will be when it has dropped to the top of a jump (or now, if it is already lower)
    let t = 0.2;
    const top = reach + hop * 0.8;
    if (b.y > top && v.y * v.y + 2 * g * (b.y - top) > 0) t = Math.max(0.2, (v.y + Math.sqrt(v.y * v.y + 2 * g * (b.y - top))) / g);
    const tx = b.x + v.x * t - p.x, tz = b.z + v.z * t - p.z, l = Math.hypot(tx, tz);
    const out = l < 0.2 ? { ...BOT_NEUTRAL } : { ...BOT_NEUTRAL, ...botStick(tx, tz), sprint: l > 1 };
    // jump: 0.3 s from now the ball is over the hands' reach, inside a jump, and close
    const T = 0.3, qy = b.y + v.y * T - 0.5 * g * T * T, qx = b.x + v.x * T - (p.x + pl.vx * T), qz = b.z + v.z * T - (p.z + pl.vz * T);
    if (pl.grounded && Math.hypot(qx, qz) < 0.65 && qy > reach - 0.05 && qy < reach + hop && (v.y < 1 || b.y > 3)) out.jump = true;
    return out;
  }

  // PERCEPTION: what a person would read off the screen. The defender is read as it was `react` seconds ago.
  view() {
    const p = playerBody.translation(), H = rules.on ? (rules.mode === 'half' ? HOOPS[0] : attacks(roles.pl)) : goalFor(p.x);
    const hx = H.x - p.x, hz = H.z - p.z, dRim = Math.hypot(hx, hz) || 1e-6, ux = hx / dRim, uz = hz / dRim;
    const t = defBody.translation();
    this.hist.push({ t: simTime, x: t.x, z: t.z }); while (this.hist.length > 2 && this.hist[1].t < simTime - this.react) this.hist.shift();
    const q = def.on ? this.hist[0] : null;
    let dDef = 99, along = 0, side = 0;
    if (q) { const dx = q.x - p.x, dz = q.z - p.z; dDef = Math.hypot(dx, dz); along = dx * ux + dz * uz; side = -dx * uz + dz * ux; }
    // the lane: shut when the defender is ahead of you toward the rim and close to the line
    const inLane = q && along > -0.2 && along < dRim + 0.5 && Math.abs(side) < 0.9 + 0.25 * Math.max(0, along);
    const lane = !q ? 1 : !inLane ? 1 : Math.min(1, Math.max(0, (Math.abs(side) - 0.2) / 0.9 + (along > 2.5 ? 0.25 : 0)));
    const feet = { x: p.x, z: p.z }, three = isThreeSpot(feet, H);
    return { p, H, dRim, ux, uz, q, dDef, along, side, lane, three, speed: Math.hypot(pl.vx, pl.vz), closing: pl.vx * ux + pl.vz * uz };
  }
  // The contest a shot from here would draw, through the defender's own contest model (src/defender.js).
  // How fast the defender is coming at you right now (m/s), read off its body: a closeout eats the open look.
  closeout(V) {
    if (!def.on) return 0;
    const t = defBody.translation(), rx = V.p.x - t.x, rz = V.p.z - t.z, d = Math.hypot(rx, rz) || 1;
    return Math.max(0, (def.vx * rx + def.vz * rz) / d);
  }
  contestHere(V, toward = 0) {
    if (!V.q) return 0;
    const relY = playerBody.translation().y - PLFEET + 0.5 * P.plHeight + 0.79 * P.plWingspan + 0.3;
    const ang = Math.acos(Math.max(-1, Math.min(1, V.along / Math.max(0.01, V.dDef)))) * 180 / Math.PI;
    const effort = V.dDef <= P.defBlockRange ? 'jump' : 'stand';
    // it closes out while the shot loads: expect it about 0.7 m nearer than now (measured against the logged contests)
    return defContestModel({ d: Math.max(DEF_GAP + 0.1, V.dDef - this.k.contestLead - toward * 0.35), ang, handY: defReach(), relY, effort }).c;
  }
  // Expected points of a shot from `dist` m with contest c, and the factors behind it.
  shotValue(dist, three, c) {
    const R = shooterRelease(pl), rt = shooterRatings(pl);
    const ch = makeChance({ dist, three, ratings: rt, contest: c, meter: { result: 'green' } }, P).p;
    const sd = Math.max(0.005, this.timingSd), half = (R.size * R.fill) / 2, pGreen = botErf(half / (sd * Math.SQRT2));
    // off the green: how far off on average (a normal's tail beyond the green's edge), as the meter grades it
    const bad = Math.min(1, Math.max(0.02, (0.8 * sd + 0.4 * sd - half * 0.5) / (P.meterFalloff * R.fill)));
    const off = makeChance({ dist, three, ratings: rt, contest: c, meter: { result: 'late', bad } }, P).p;
    const p = pGreen * ch + (1 - pGreen) * off;
    return { ep: (three ? 3 : 2) * p, p, pGreen, c };
  }

  // DECIDE: score every option, keep the best (hysteresis: the current one gets +0.06).
  decide(V) {
    const w = this.w, K = this.k, clock = rules.on && P.shotClock > 0 ? rules.shot : 24, cleared = !rules.on || rules.mode !== 'half' || rules.cleared;
    const opts = [];
    const c = this.contestHere(V, this.closeout(V)), sv = this.shotValue(V.dRim, V.three, c);
    const urgency = clock < K.urgentClock ? K.urgentBonus : clock < K.lateClock ? K.lateBonus : 0;
    const settled = V.speed < K.moveSpeed || V.dRim < P.layupRange ? 1 : K.moveShot;             // a shot on the move is harder to set up
    // discipline: a shot of the kind the plan went looking for counts a little more, another kind a little less
    // a defender right on you blocks a jumper (its hand is over the release): read off the body in front of you, now
    // and one closing out fast will be on you by the release: where it will be after the shot's hold time
    const tn = defBody.translation(), rx = V.p.x - tn.x, rz = V.p.z - tn.z, dNow = def.on ? Math.hypot(rx, rz) : 99;
    const toward = def.on && dNow > 0.01 ? Math.max(0, (def.vx * rx + def.vz * rz) / dNow) : 0, dRel = dNow - toward * 0.45;
    const smother = dRel < K.smotherDist && V.dRim > P.layupRange ? K.smother : 1;
    const kind = V.three ? 'three' : V.dRim < P.closeRange ? 'rim' : 'mid', fits = !this.plan || this.plan === kind ? K.planFit : K.planMiss;
    // a long two (a step inside the arc) is the worst shot on the floor: worth stepping back for while the clock allows
    const longTwo = !V.three && V.dRim > K.longTwoDist && clock > K.longTwoClock ? K.longTwo : 1;
    if (cleared) opts.push({ k: 'shoot', s: sv.ep * w.shoot * (V.three ? w.three : 1) * settled * fits * smother * longTwo + urgency * smother, f: { ep: sv.ep, make: sv.p, green: sv.pGreen, contest: c, plan: fits, smothered: smother, clock: urgency } });
    if (cleared) {
      // drive: a finish at the rim, worth more the more open the lane; long drives cost a little
      const fin = this.shotValue(1.0, false, V.lane > 0.6 ? 0.25 : 0.7);
      const far = Math.max(0, V.dRim - 3) * K.driveFar, tight = V.dDef < 0.9 && V.along > 0 ? K.driveTight : 0;
      // a drive under way is a commitment: it keeps going for a while even as the defender gets back in front
      const commit = this.choice && this.choice.k === 'drive' && simTime - this.since < K.driveCommitTime ? K.driveCommit : 0, planned = this.plan === 'rim' ? K.drivePlanned : 0;
      opts.push({ k: 'drive', s: fin.ep * (K.driveBase + K.driveLane * V.lane) * w.drive - far - tight + commit + planned, f: { finish: fin.ep, lane: V.lane, far, tight, commit, plan: planned } });
    }
    // attack a spot: a pull-up spot a step or two to the side the defender isn't on, or into range from deep
    {
      // worth what a possession is worth later: about a point early in the clock, less as it runs down
      const base = cleared ? (K.attackBase + K.attackEarly * Math.min(1, clock / 16)) * w.patience : 1.2, stuck = this.choice && this.choice.k === 'attack' && simTime - this.since > K.attackStuckTime ? K.attackStuck : 0;
      opts.push({ k: 'attack', s: base * w.attack - stuck + (V.dDef < 1.2 ? K.attackClose : 0), f: { base, stuck } });
    }
    // pass (teammate on the floor): when the defender is tight and the teammate is open, give it up and cut
    if (P.mateOn && ctl.state !== 'mate') {
      const mx = mate.x - V.p.x, mz = mate.z - V.p.z, md = Math.hypot(mx, mz), tn2 = defBody.translation(), mOpen = !def.on || Math.hypot(tn2.x - mate.x, tn2.z - mate.z) > 2.5;
      // the passing lane: the defender's body must be well off the line to the teammate (it grabs anything in reach)
      const lx = tn2.x - V.p.x, lz = tn2.z - V.p.z, along = Math.max(0, Math.min(md, (lx * mx + lz * mz) / (md || 1))), off = Math.hypot(lx - mx / (md || 1) * along, lz - mz / (md || 1) * along);
      if (md > 2 && md < P.passRange && mOpen && (!def.on || off > 1.2)) {
        const tight = V.dDef < 1.2 ? K.passTight : 0, late = clock < 12 ? -K.passLate : 0;
        opts.push({ k: 'pass', s: (K.passBase + tight + late) * (this.w.pass ?? 1), f: { open: 1, tight, late } });
      }
    }
    if (V.dRim < 4.5 && V.lane < 0.4 && V.speed < 1) opts.push({ k: 'reset', s: K.resetBase * w.patience * (clock > 8 ? 1 : K.resetLate), f: { stuck: 1 } });
    if (!cleared) opts.push({ k: 'reset', s: 2, f: { clear: 1 } });
    opts.sort((a, b) => b.s - a.s);
    let best = opts[0];
    const cur = this.choice && opts.find(o => o.k === this.choice.k);
    if (cur && cur !== best && cur.s + K.hysteresis >= best.s && cur.k !== 'shoot') best = cur;
    if (!this.choice || best.k !== this.choice.k) {
      this.since = simTime; this.spot = null;
      if (best.k === 'attack') this.plan = this.pickPlan();
      if (best.k === 'drive') this.cutSide = V.side >= 0 ? -1 : 1;
      if (best.k === 'shoot' || best.k === 'reset') this.plan = null;
      const f = Object.entries(best.f).map(([k, v]) => k + ' ' + (+v).toFixed(2)).join(', ');
      log('BOT', this.name + ': ' + best.k + ' ' + best.s.toFixed(2) + ' (' + f + ')' + (opts.length > 1 ? ' over ' + opts.filter(o => o !== best).slice(0, 2).map(o => o.k + ' ' + o.s.toFixed(2)).join(', ') : '') +
        (best.k === 'attack' && this.plan ? ', looking for a ' + this.plan + ' shot' : '') + ' at ' + V.dRim.toFixed(1) + ' m, defender ' + (V.q ? V.dDef.toFixed(1) + ' m' : 'none') + (rules.on && P.shotClock > 0 ? ', shot clock ' + clock.toFixed(1) : ''));
    }
    this.choice = best;
  }

  // EXECUTE the choice as pad input.
  act(V) {
    const k = this.choice ? this.choice.k : 'attack';
    const protect = V.dDef < this.k.protectDist && k !== 'shoot';
    if (k === 'shoot') return this.startShot(V, false);
    if (k === 'pass') {
      this.choice = null; this.giveGo = simTime; this.callT = simTime + 0.5;
      const m = botStick(mate.x - V.p.x, mate.z - V.p.z);
      log('BOT', this.name + ': passes to the teammate and cuts');
      return { ...BOT_NEUTRAL, x: m.x * 0.4, y: m.y * 0.4, pass: true };
    }
    if (k === 'drive') {
      // finish: inside layup range and closing, lay it up; inside dunk range with a good dunk rating, R2 dunk
      const dunk = P.finishOn && P.rateDunk >= this.k.dunkRating && V.dRim <= P.dunkRange - 0.4 && V.closing > 1.5;
      if (P.finishOn && (dunk || (V.dRim <= P.layupRange - 0.4 && V.closing >= P.layupMinClosing + 0.3))) return this.startShot(V, dunk);
      if (!P.finishOn && V.dRim < 2.2) return this.startShot(V, false);
      // go round the defender if it is in the lane: aim past its shoulder
      // stonewalled (defender square in front and close): cross over and go the other way
      if (V.q && V.dDef < 0.85 && V.along > 0 && Math.abs(V.side) < 0.35 && simTime - (this.cutT || 0) > 0.6) { this.cutSide = -(this.cutSide || 1); this.cutT = simTime; log('BOT', this.name + ': cut back the other way (defender ' + V.dDef.toFixed(2) + ' m in front)'); }
      let ax = V.ux, az = V.uz;
      if (V.q && V.lane < 0.8 && V.along > 0) { const s = this.cutSide || 1; ax = V.ux - V.uz * s * 0.7; az = V.uz + V.ux * s * 0.7; }
      return { ...BOT_NEUTRAL, ...botStick(ax, az), sprint: V.lane > 0.5 && V.dDef > 1.0, protect: protect && V.lane <= 0.5 };
    }
    // attack / reset: go to a spot
    if (!this.spot) this.spot = this.pickSpot(V, k);
    const dx = this.spot.x - V.p.x, dz = this.spot.z - V.p.z, d = Math.hypot(dx, dz);
    if (d < 0.4) { this.spot = null; this.thinkT = 0; if (k === 'reset') this.choice = null; return { ...BOT_NEUTRAL, protect }; }
    return { ...BOT_NEUTRAL, ...botStick(dx, dz, Math.min(1, d / 0.8 + 0.25)), protect, sprint: !protect && d > 3 };
  }
  // SHOT PROFILE: which kind of shot an attack goes looking for, weighted by its ratings and tendencies (roughly a
  // league's mix: about four in ten threes, three in ten at the rim, the rest mid-range). 'rim' becomes a drive.
  pickPlan() {
    const w = this.w, K = this.k, r3 = K.mixThree * w.three * P.rateThree / 75, rm = K.mixMid * P.rateMid / 75, rr = K.mixRim * w.drive * (P.rateClose + P.rateDunk) / 150;
    const x = Math.random() * (r3 + rm + rr);
    return x < r3 ? 'three' : x < r3 + rm ? 'mid' : 'rim';
  }
  pickSpot(V, k) {
    const H = V.H, s = H.s || 1, rnd = Math.random();
    let d, a;
    if (k === 'reset') { d = 7.4; a = (rnd - 0.5) * 60; }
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
    const R = shooterRelease(pl), finish = dunk || (P.finishOn && V.dRim <= P.layupRange && V.closing >= P.layupMinClosing);
    const target = R.fill * R.at, hold = finish ? P.flickWindow + 0.05 : Math.max(0.05, target + botGauss() * this.timingSd);
    const mv = finish ? botStick(V.ux, V.uz) : { x: 0, y: 0 };
    this.shot = { t0: simTime, hold, sprint: dunk, x: mv.x, y: mv.y };
    log('BOT', this.name + ': ' + (dunk ? 'dunk' : finish ? 'layup' : (V.three ? 'three' : 'two') + ' from ' + V.dRim.toFixed(1) + ' m, holding ' + (hold * 1000).toFixed(0) + ' ms (green centre ' + (target * 1000).toFixed(0) + ' ms)'));
    this.choice = null;
    return { ...BOT_NEUTRAL, rs: { x: 0, y: 1, m: 1 }, sprint: dunk, x: mv.x, y: mv.y };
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
    const R = shooterRelease(pl), target = R.fill * R.at, hold = Math.max(0.05, target + botGauss() * this.timingSd);
    this.shot = { t0: now, hold, sprint: false, x: 0, y: 0 };
    log('BOT', this.name + ': free throw, holding ' + (hold * 1000).toFixed(0) + ' ms (green centre ' + (target * 1000).toFixed(0) + ' ms)');
    return { ...BOT_NEUTRAL, rs: { x: 0, y: 1, m: 1 } };
  }

  /* ---------------- DEFENCE: drives the defender's body (def.input) ---------------- */
  defence() {
    if (!def.on) return BOT_NEUTRAL;
    const t = defBody.translation(), p = playerBody.translation();
    this.hist.push({ t: simTime, x: p.x, z: p.z, vx: pl.vx, vz: pl.vz }); while (this.hist.length > 2 && this.hist[1].t < simTime - this.react) this.hist.shift();
    const seen = this.hist[0];
    if (rules.on && rules.phase === 'over') return BOT_NEUTRAL;
    // a loose ball (a miss off the rim, a poke): go and get it; a shot on its way up: stay
    // guarding: where the handler will be (seen position plus its speed over the reaction time), and give ground to a
    // drive: the faster they come at the rim, the deeper the guard spot (sag), so a sprint doesn't go straight by
    const H = goalFor(seen.x), hx = H.x - seen.x, hz = H.z - seen.z, hd = Math.hypot(hx, hz) || 1;
    const closing = Math.max(0, (seen.vx * hx + seen.vz * hz) / hd), lead = { x: seen.x + seen.vx * this.react, z: seen.z + seen.vz * this.react };
    let g = rulesDefChase();
    if (!g) {
      const gd = Math.min(hd - 0.3, P.defGuard + this.sag * closing / 4);
      g = gd > DEF_GAP ? { x: lead.x + hx / hd * gd, z: lead.z + hz / hd * gd } : defGuardPoint(lead);
    }
    g = defAvoid(t, g);   // with fouls on it goes round bodies instead of through them (src/fouls.js)
    const dx = g.x - t.x, dz = g.z - t.z, d = Math.hypot(dx, dz);
    let mx = dx, mz = dz, k = Math.min(1, d / 0.45);
    { // with fouls on it never steps into the handler up close (that is a blocking foul): it slides and gives ground instead
      const hx = p.x - t.x, hz = p.z - t.z, hd = Math.hypot(hx, hz), into = d > 1e-6 ? (dx * hx + dz * hz) / (d * (hd || 1)) : 0;
      if (foulsOn() && hd < P.botFoulRoom && into > 0) { mx = dx / d - into * hx / hd; mz = dz / d - into * hz / hd; k *= Math.hypot(mx, mz); }
    }
    const out = { ...BOT_NEUTRAL, ...(d > 0.05 && k > 0.02 ? botStick(mx, mz, k) : {}) };
    // a shot: jump once the reaction time has passed, if it started within block range
    const pd = ctl.pending;
    if (pd && pd.kind === 'shot') {
      if (this.seenShot !== pd.start) { this.seenShot = pd.start; this.jumpAt = Math.hypot(p.x - t.x, p.z - t.z) <= P.defBlockRange * this.k.blockReach && P.defJumps !== 'never' ? pd.start + this.react : -1; }
      if (this.jumpAt >= 0 && simTime >= this.jumpAt) { this.jumpAt = -1; out.jump = true; }
    }
    return out;
  }
}

// The opponent in the browser: attacks with the ball when the rules hand it the ball (src/rules.js roles).
// Its profile and level are the menu's (P.oppProfile, P.oppLevel): a change takes effect at its next possession.
let oppBot = new Bot({ name: 'Opponent' }); oppBot.key = 'hand/pro';
function oppBotFor() {
  const prof = P.oppProfile || 'hand', lvl = P.oppLevel || 'pro', key = prof + '/' + lvl;
  if (oppBot.key !== key && (!oppBot.choice || rules.phase !== 'live')) {
    oppBot = new Bot({ name: 'Opponent', profile: prof === 'hand' ? undefined : prof, level: lvl === 'pro' ? undefined : lvl }); oppBot.key = key;
    if (key !== 'hand/pro') log('BOT', 'Opponent: ' + (BOT_PROFILES[prof] ? BOT_PROFILES[prof].label : 'hand-tuned') + ', ' + (BOT_LEVELS[lvl] ? BOT_LEVELS[lvl].label : 'pro'));
  }
  return oppBot;
}
// Each frame (the browser) or step (the sim): which input drives which body. While your team has the ball the pad
// drives you and the built-in defender guards you; while the opponent has it, its bot drives the ball handler's body
// and the pad drives the defender's body, which is yours for that possession.
function routeControl(pad) {
  if (!rules.on || roles.pl === 'home') { def.input = null; return pad; }
  def.input = pad;
  return oppBotFor().offence();
}
