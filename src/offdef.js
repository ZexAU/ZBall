// offdef.js: 5v5, EVERY DEFENDER NOT ON THE BALL CHOOSES FOR HIMSELF (M97, switch P.fiveDefFree, inside P.fiveFree; 1v1 and 2v2 never come here).
// A few times a second each of the four weighs what he could do, from what he can see, and does the best of it:
//   guard   stay with his man, between him and the rim: worth more the better his man's shot is from there and the nearer the ball
//   help    the handler is past his guard: step into his way to the rim. Worth what the handler would score there, less when a team-mate is already
//           doing it and less when a team-mate is nearer to it
//   switch  trade men with a team-mate (the one guarding the ball included): worth the metres the two save, less what they lose in size and speed
//   rim     stand in front of the rim as the ball comes at it
//   back    the ball is ahead of him on the way to his rim: stand up and run
//   box     a shot is up: his body between his man and the rim (the push is src/contact.js's)
// Facts, not orders: nothing says how many may help or who must. He sees the other team late by his reaction and his IQ's defensive lag (his own team-mates he knows now,
// they talk: seeing them late too, two men each thought themselves nearer and traded back and forth every step), and weighs it through his help positioning, his rebound read and his poise, as the other bots' choices are. Every weight is a slider (Rules > 5v5 defence). A loose ball that is his to go for comes first (M91's fiveChase), and
// the throw-in limits hold (M96: ownBodyStep, helpMove). THE LIMIT: only the man in the 'help' role can jump at a finish (src/help.js), and nobody here chooses to reach: his hands count where he is (M126, src/defender.js HANDS).
'use strict';

const OD = { hist: [], t: -1, n: 0 };                     // hist: where everyone was, the last second; n: switches this game
const offDefOn = () => fiveFreeOn() && P.fiveDefFree > 0 && rules.on;
function offDefReset() { OD.hist = []; OD.t = -1; OD.n = 0; for (const k in EXPLORED) delete EXPLORED[k]; for (const p of players) { p.odGuard = null; p.od = null; p.odEx = null; } }
// The floor as it was `lag` s ago.
function offDefSeen(lag) {
  if (OD.t !== simTime) {
    OD.t = simTime; const m = {}; for (const p of players) if (playerOn(p)) { const t = fivePos(p), v = fiveVel(p); m[p.id] = { x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; }
    const b = ballBody.translation(); OD.hist.push({ t: simTime, m, b: { x: b.x, z: b.z } }); while (OD.hist.length > 1 && OD.hist[0].t < simTime - 1) OD.hist.shift();
  }
  const H = OD.hist; let s = H[0]; for (let i = H.length - 1; i >= 0; i--) if (H[i].t <= simTime - lag) { s = H[i]; break; } return s;
}
const offDefIq = p => (p.bot || homeBot).iq;
const offDefLag = p => Math.min(0.9, (p.bot || homeBot).react * 0.5 + offDefIq(p).defLag());
const offDefLive = () => ctl.state === 'held' || ctl.state === 'dribble';
// Where a man stands to guard m: on the line to the rim, off him by a share of his distance from it (tighter the better his shot), pulled toward the ball.
function offDefSpot(m, H, b, worth) {
  const dx = H.x - m.x, dz = H.z - m.z, d = Math.hypot(dx, dz) || 1, sag = Math.min(P.odSag, HELP.sag * d) * (1 - P.odTight * Math.min(1, worth / 1.2)), off = Math.max(Math.min(0.9, d * 0.4), sag);
  return { x: m.x + dx / d * off + (b.x - m.x) * P.odBall, z: m.z + dz / d * off + (b.z - m.z) * P.odBall };
}
// Round 3 (P.defShotSee, with shotPhys): WHAT A DEFENDER THINKS A JUMP SHOT IS WORTH. fiveShotOf (src/bot.js) counts every one as let go on the green, so an open three was 2.85 points
// and an open dunk 1.96: he stayed with a shooter and let the run at the rim go. With it on he judges a jump shot by what the ball does (physShotGuess, src/shotphys.js): the distance, the
// hand, the shooter's rating, and how far off the green his releases have really been (shotFeltSd; everybody on the floor sees them), so it follows shotPhysTimeSpeed by itself. Only what
// a defender off the ball believes: the shooter's and the passer's own read is fiveShotOf still. Under closeRange (a finish) it is fiveShotOf too.
function defShotOf(q, m, H, gap) {
  const dist = Math.hypot(m.x - H.x, m.z - H.z); if (!(P.defShotSee > 0 && P.shotPhys > 0) || dist < P.closeRange) return fiveShotOf(q, m, H, gap);
  const three = isThreeSpot(m, H), k = q.kit.off; return (three ? 3 : 2) * physShotGuess(dist, 0.6 * Math.max(0, 1 - gap / 2.5), three ? k.rateThree : k.rateMid, shotFeltSd(q.id, P.botTiming, 0));
}
// What his man is worth now: the points of his open shot from there, times how easily the ball gets to him.
function offDefWorth(q, m, H, b) { return defShotOf(q, m, H, 9) * (0.35 + 0.65 * Math.max(0, 1 - Math.hypot(m.x - b.x, m.z - b.z) / 16)); }
// How far past his guard the handler is, 0 to 1 (0: the guard is still nearer the rim than he is).
function offDefPast(S, H, iq) {
  const a = S.m[CTX.att.id], g = S.m[CTX.dfn.id]; if (!a || !g || !offDefLive() || rules.inbound) return 0;
  const by = Math.hypot(g.x - H.x, g.z - H.z) - Math.hypot(a.x - H.x, a.z - H.z) - HELP.beaten - iq.helpBeaten();
  return by <= 0 ? 0 : Math.min(1, 0.5 + by);
}
// Where the shot will come down: past the rim, on the far side from the shooter, further the longer the shot; a poor rebound read leaves it at the rim.
function offDefLanding(iq) {
  const H = track.h, f = track.from || playerBody.translation(), dx = H.x - f.x, dz = H.z - f.z, d = Math.hypot(dx, dz) || 1, l = (0.8 + 0.12 * d) * (1 - iq.g.reboundPosition);
  return { x: H.x + dx / d * l, z: H.z + dz / d * l };
}
const offDefMis = (d, o) => { const a = bodySize(o), b = bodySize(d); return 3 * Math.max(0, a.h - b.h) + 0.5 * Math.max(0, ownTop(o) - ownTop(d)); };   // m: what a man gives away in size and speed
// Can these two trade men now? Nobody in the air, and the man on the ball not in the middle of contesting, sealing or jumping.
const offDefCanSwitch = (p, e) => !fiveInAir(p) && !fiveInAir(e) && !ctl.pending && !rules.inbound && !(CTX.help && CTX.help.h.jy > 0) && !(mate.jy > 0) && (e !== CTX.dfn || (offDefLive() && !def.boxing && !def.ghost && def.jumpAt < 0));
const fiveInAir = p => p === CTX.dfn ? !def.grounded : p.h.jy > 0;

// SWITCH: the best man to trade with, or null: the metres two men save by trading, the handler's counting for more the further he is past his guard
function offDefBestSwitch(p, mates, S, H, b, m, M, w, past, aRim, far) {
  let best = null;
  for (const e of mates) {
    if (!offDefCanSwitch(p, e)) continue;
    const E = guardOf(e), me2 = S.m[E.id]; if (!me2) continue;
    const we = offDefWorth(E, me2, H, b), gM = offDefSpot(m, H, b, w), gE = E === CTX.att ? { x: me2.x + (H.x - me2.x) / (aRim || 1) * Math.min(P.defGuard, aRim * 0.5), z: me2.z + (H.z - me2.z) / (aRim || 1) * Math.min(P.defGuard, aRim * 0.5) } : offDefSpot(me2, H, b, we);
    const kM = 0.5 + w, kE = (0.5 + we) * (E === CTX.att ? 1 + past : 1), save = (far(p, gM) - far(e, gM)) * kM + (far(e, gE) - far(p, gE)) * kE;
    const mis = offDefMis(p, E) + offDefMis(e, M) - offDefMis(p, M) - offDefMis(e, E), again = 3 * Math.max(0, 1 - (simTime - Math.max(p.odSw ?? -9, e.odSw ?? -9)) / 3);
    const s = P.odSwitch * (save - P.odMismatch * mis - P.odSwitchCost - again) / 3; if (!best || s > best.s) best = { s, e, E, g: gE };
  }
  return best;
}

function offDefOptions(p) {
  const iq = offDefIq(p), S = offDefSeen(offDefLag(p)), H = ownRim(p.team), b = S.b, me = fivePos(p), M = guardOf(p), m = S.m[M.id], O = [], mates = players.filter(q => q !== p && q.team === p.team && playerOn(q)), free = mates.filter(q => q !== CTX.dfn);
  const at = q => fivePos(q), far = (q, g) => { const t = at(q); return Math.hypot(t.x - g.x, t.z - g.z); }, add = (k, s, g, x) => O.push({ k, s: s + iq.noise(), g, ...x });
  const doing = k => free.filter(q => q.od && q.od.k === k && simTime - q.od.at < 2).length, helping = doing('help') + doing('rim');
  const up = !!boxOutPhase(), w = up ? 0 : offDefWorth(M, m, H, b), past = offDefPast(S, H, iq), a = S.m[CTX.att.id], aRim = Math.hypot(a.x - H.x, a.z - H.z), bRim = Math.hypot(b.x - H.x, b.z - H.z), live = offDefLive() && !rules.inbound;
  const guard = P.odGuard * (0.5 + w); add('guard', guard, offDefSpot(m, H, b, w));
  // (a shot in the air: his man has no shot to take, so staying with him is worth only being near him)
  // HELP
  if (live && past > 0 && aRim < P.odHelpIn * iq.helpIn() && aRim > 0.8) {
    const r = Math.min(HELP.wall, aRim * 0.6), g = { x: H.x + (a.x - H.x) / aRim * r, z: H.z + (a.z - H.z) / aRim * r }, d = far(p, g), nearer = free.filter(q => far(q, g) < d - 0.3).length;
    add('help', P.odHelp * past * defShotOf(CTX.att, { x: H.x + (a.x - H.x) / aRim * Math.min(aRim, 1.5), z: H.z + (a.z - H.z) / aRim * Math.min(aRim, 1.5) }, H, 9) * Math.max(0.1, Math.min(1.15, 1.4 - d / 6)) / (1 + P.odCrowd * helping) / (1 + P.odNearer * nearer), g);
  }
  // PROTECT THE RIM: the ball coming at it, nobody between, my reach there; in transition M47's own score, whichever is more
  if (live) {
    const ax = H.x - a.x, az = H.z - a.z, cl = finishThreat(Math.max(0, (a.vx * ax + a.vz * az) / (aRim || 1))), g = rimSpot(p.team), d = far(p, g);
    const between = mates.filter(q => { const t = at(q), qr = Math.hypot(t.x - H.x, t.z - H.z); return qr < aRim && Math.abs((t.x - a.x) * az - (t.z - a.z) * ax) / (aRim || 1) < 1.5; }).length, nearer = free.filter(q => far(q, g) < d - 0.3).length;
    const body = Math.max(0.2, Math.min(2, 1 + P.botRimBody * (rimReachOf(p) - attRimReach())));
    add('rim', Math.max(P.odRim * Math.max(0, 1 - aRim / 14) * (0.3 + 0.7 * Math.min(1, cl / 5)) * body / (1 + between), P.odBack * rimFirstScore(p, me.x, me.z)) / (1 + P.odCrowd * helping) / (1 + P.odNearer * nearer), g);
  }
  // RUN BACK: M43's own score; to the rim side of his own man's line, not all to one point
  const rb = rules.inbound ? 0 : runBackScore(p.team, me.x, me.z);
  if (rb > 0) { const r = runBackSpot(p.team), g = offDefSpot(m, H, b, w); add('back', P.odBack * rb, { x: g.x + (r.x - g.x) * P.odPaint, z: g.z + (r.z - g.z) * P.odPaint }); }
  const best = offDefBestSwitch(p, mates, S, H, b, m, M, w, past, aRim, far);   // SWITCH
  if (best) add('switch', guard + best.s, best.g, { e: best.e, E: best.E });
  // BOX OUT: a shot up and not yet at the rim
  if (up) {
    const L = offDefLanding(iq), n = fivePos(M), dr = Math.hypot(H.x - n.x, H.z - n.z) || 1, ux = (H.x - n.x) / dr, uz = (H.z - n.z) / dr, v = fiveVel(M), near = Math.max(0, 1 - Math.hypot(n.x - L.x, n.z - L.z) / P.odBoxZone), coming = Math.max(0, Math.min(1, ((v.vx || 0) * ux + (v.vz || 0) * uz) / 4));
    if (dr > 0.9) add('box', P.odBox * (near + 0.4 * coming) * Math.max(0.2, 1 - Math.hypot(n.x - me.x, n.z - me.z) / 6), { x: n.x + ux * (2 * PR + 0.01), z: n.z + uz * (2 * PR + 0.01) });
  }
  return O;
}
// The choice: the best option, but the one he is on is kept unless another beats it by odKeep (he does not dither).
function offDefThink(p) {
  const O = offDefOptions(p).sort((a, b) => b.s - a.s), was = p.od && O.find(o => o.k === p.od.k && o.k !== 'switch'), top = O[0]; let c = was && top !== was && top.s < was.s + P.odKeep ? was : top, d = null;
  if (P.explore > 0) {   // M100: a drawn choice is carried through while it is on offer, for P.exploreHold s (a stand has no end of its own); then, or when he would change, it is a new decision
    const ex = p.odEx, o = ex && simTime - ex.t < P.exploreHold && O.find(q => q.k === ex.k);
    if (o) c = o; else { p.odEx = null; if (ex || !p.od || c.k !== p.od.k) { d = botExplore('def', O); if (d) { c = d; if (d.k !== 'switch') p.odEx = { k: d.k, t: simTime }; } } }
  }
  if (c.k === 'switch') { offDefSay(p, c, O, d); offDefSwitch(p, c.e); return; }
  if (!p.od || p.od.k !== c.k || d) { offDefSay(p, c, O, d); p.od = { k: c.k, at: simTime }; }
  p.od.at = simTime; p.od.g = c.g;
  p.odNext = simTime + P.odThink + offDefIq(p).decideLag() * 0.5;
}
function offDefSay(p, c, O, d) { (p.bot || homeBot).sayChoice(p.id, 'def', c.k, c.g, c.s, O, d ? 'drawn' : c === O[0] ? 'top' : 'kept'); }
// p and e trade men. The pairs are the matchup table's (guardOf, src/players.js): whoever has the ball after that is guarded by his new man at once.
function offDefSwitch(p, e) {
  const M = guardOf(p), E = guardOf(e);
  p.odEx = e.odEx = null; p.odGuard = E; E.odGuard = p; e.odGuard = M; M.odGuard = e; p.odSw = e.odSw = simTime; OD.n++;
  log('DEFEND', p.name + ' and ' + e.name + ' switch: ' + p.name + ' takes ' + E.name + ', ' + e.name + ' takes ' + M.name);
  if (guardOf(CTX.att) !== CTX.dfn || guardOf(CTX.off) !== CTX.help) {
    const on = guardOf(CTX.att) !== CTX.dfn; CTX.want = CTX.off; bindFor(CTX.att);
    if (on) Object.assign(def, { jumpAt: -1, pokeT: 0, pokeCd: Math.max(def.pokeCd || 0, 0.3), shotStart: -1, blockDone: true, ghost: false, guarding: 'you', boxing: null, posting: null, hist: [] });
  }
  for (const q of [p, e]) { const m = fivePos(guardOf(q)); q.od = { k: 'guard', at: simTime, g: { x: m.x, z: m.z } }; q.odNext = simTime + P.odThink + offDefIq(q).decideLag() * 0.5; }   // he goes to him, and looks again after that
}
// One step of one defender (src/five.js, src/help.js). He does what he last chose; where that is moves with what he sees.
function offDefStep(p, dt) {
  const h = p.h; offDefSeen(0); if (offDefOpenOn()) { offDefOpenStep(p, dt); return; }
  if (!p.od || !p.od.g || simTime >= (p.odNext ?? -1)) { offDefThink(p); if (p === CTX.dfn) return; if (!p.od.g) offDefThink(p); if (p === CTX.dfn) return; }
  const k = p.od.k, S = offDefSeen(offDefLag(p)), H = ownRim(p.team), M = guardOf(p), m = S.m[M.id], v = { x: m.x + m.vx * offDefLag(p), z: m.z + m.vz * offDefLag(p) }; let g = p.od.g;
  if (k === 'guard') g = offDefSpot(v, H, S.b, offDefWorth(M, m, H, S.b));
  else if (k === 'rim') g = rimJumpSpot(p) || rimSpot(p.team);
  else if (k === 'box') { const n = fivePos(M), dr = Math.hypot(H.x - n.x, H.z - n.z) || 1, r = 2 * PR + 0.01; g = { x: n.x + (H.x - n.x) / dr * r, z: n.z + (H.z - n.z) / dr * r }; }
  h.rimFirst = k === 'rim'; h.runBack = k === 'back'; h.helping = k === 'help';
  const d = Math.hypot(g.x - h.x, g.z - h.z);
  ownBodyStep(p, g, dt, k === 'back' || ((k === 'help' || k === 'rim' || k === 'box') && d > P.defOpenDist), k !== 'guard' || d > P.odRush, k === 'box' ? 6 : 3);   // a sprint for anything but staying with his man, and for getting back to him from far
  helpMove(p, dt);
}

/* ---------------- M105 (P.fiveDefOpen, inside fiveDefFree): ANY POINT ON THE FLOOR ----------------
   CJ, 19 Dec: "free". No list of what a defender may do. A few times a second each man off the ball looks at places (drawn by the seeded generator: some over the whole
   floor, some near him, some round his man, some between the ball and the rim, some round where he is already going) and gives each a score in expected points:
     - what the other side gets next with him there (offDefGets): every attacker's shot once the ball has flown to him and whoever is nearest has closed out, or his run at
       the rim past everybody who can get in front of it first; how easily the ball gets to him, and whether somebody stands in the pass; the best of it counts most, as the
       man with the ball picks it. His team-mates count as they stand, so a job already done is worth nothing twice, and a man nobody covers is worth a lot
     - with a shot up instead: who gets the rebound, his man's way to it blocked by his body
     + what it gives his own side if the ball changes hands (offDefBrings): how likely that is now, and how far ahead of every opponent he would be on the way to the other rim,
       if a pass can reach him there
     - the way there (more on an empty bar), and his error of judgement
   Staying with his man, helping, protecting the rim, running back, boxing out, shutting a lane, sagging off and leaking out are places with a good score, not options: the
   names in the log (offDefName) only describe what was chosen. Who answers for which man (guardOf) is a fact: a team-mate in front of a man who is not his own counts for
   P.odTrust of it, for he goes where his own man goes. The pairs can be traded as in M97. The weights are sliders (5v5 defence). */
const offDefOpenOn = () => offDefOn() && P.fiveDefOpen > 0;
const odStep01 = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// A man who has to be standing when he gets there (in front of a shooter, or of a run) speeds up and brakes as the game lets a body (P.defAccel, P.realDecel): the metres he makes in t s, and the s for d m.
const odAcc = () => 1 / (1 / P.defAccel + 1 / P.realDecel);
// planBody: B, his own body (planBodyOf, src/movereal.js): his own start, top speed and braking. odGoIn: the s to run d m from standing, not stopping.
const odRunIn = (t, top, B) => { if (B) return planStopDist(B, t); if (t <= 0) return 0; const a = odAcc(), t0 = top / a; return t < t0 ? a * t * t / 2 : top * (t - t0 / 2); };
const odGoIn = (d, top, B) => B ? planTime(B, 0, B.v, d) : d / top;
const odStopIn = (d, top, B) => { if (B) return planStop(B, d); const a = odAcc(), t0 = top / a; return d < top * t0 / 2 ? Math.sqrt(2 * d / a) : t0 / 2 + d / top; };
const OD_CATCH = 0.4, OD_REACT = 0.25;   // s from a catch to the ball leaving his hands; s before a defender moves at what he sees

// What p sees and knows, once a look: the attackers (late), his team-mates (now), and what those team-mates already cover.
function offDefFacts(p) {
  const iq = offDefIq(p), lag = offDefLag(p), S = offDefSeen(lag), H = ownRim(p.team), G = attacks(p.team), lead = offLead(), up = !!(track && track.kind === 'shot' && !track.done && ctl.state === 'free'), loose = ctl.state === 'free' && !mate.receiving && !up;
  const ahead = lag + 0.25, b = S.b, M = guardOf(p), mates = players.filter(q => q !== p && q.team === p.team && playerOn(q)), thrower = !!rules.inbound;
  const A = players.filter(q => q.team !== p.team && playerOn(q)).map(q => {
    const s = S.m[q.id], on = q === lead && !loose, x = Math.max(-COURT_X, Math.min(COURT_X, s.x + s.vx * ahead)), z = Math.max(-COURT_Z, Math.min(COURT_Z, s.z + s.vz * ahead)), m = { x, z }, dr = Math.hypot(H.x - x, H.z - z) || 1, db = on ? 0 : Math.hypot(x - b.x, z - b.z);
    const top = ownTop(q), v = top * P.ownDribbleShare, tb = on ? 0 : P.passWindup + db / P.passSpeed, e = { x: H.x - (H.x - x) / dr * Math.min(dr, 1.2), z: H.z - (H.z - z) / dr * Math.min(dr, 1.2) };
    const B = planBodyOf(q), u = B ? (s.vx * (H.x - x) + s.vz * (H.z - z)) / dr : 0, path = [0.1, 0.4, 0.7, 1].map(k => { const r = Math.max(0, dr - 0.8) * k; return { x: x + (H.x - x) / dr * r, z: z + (H.z - z) / dr * r, t: tb + (B ? planTime(B, u, B.v * P.ownDribbleShare, r) : r / v) }; });
    return { q, x, z, vx: s.vx, vz: s.vz, on, dr, tb, top, path, open: defShotOf(q, m, H, 9), tight: defShotOf(q, m, H, 0), fin: on && deadBall() ? 0 : defShotOf(q, e, H, 1.5),
      ease: on ? (thrower ? 0 : 1) : db > 16 ? 0.1 : 0.35 + 0.65 * (1 - db / 16), line: on || db < 1 ? [] : [0.35, 0.65, 0.9].map(k => ({ x: b.x + (x - b.x) * k, z: b.z + (z - b.z) * k, t: P.passWindup + db * k / P.passSpeed })), gap: 9, past: 1, lane: 1 };
  });
  const F = { p, iq, S, H, G, b, M, lead, up, loose, mates, A, top: ownTop(p), body: planBodyOf(p), me: fivePos(p), bar: p.fat && fatigueOn() ? p.fat.s : 1 };
  // the team-mates, where they will be a moment from now on their way; each one's cover of each man
  F.D = mates.map(q => { const t = fivePos(q), v = fiveVel(q), g = q.od && q !== CTX.dfn ? q.od.g : null, r = ownTop(q) * 0.4; let x = t.x + (v.vx || 0) * 0.25, z = t.z + (v.vz || 0) * 0.25; if (g) { const d = Math.hypot(g.x - t.x, g.z - t.z), k = d > 0 ? Math.min(1, r / d) : 0; x = t.x + (g.x - t.x) * k; z = t.z + (g.z - t.z) * k; } return { q, x, z, g: g || t, top: ownTop(q), body: planBodyOf(q) }; });
  for (const d of F.D) for (const a of A) { const c = offDefCover(d, a, a.q === guardOf(d.q) ? 1 : P.odTrust, offDefWall(d.q)); a.gap = Math.min(a.gap, c.gap); a.past *= c.past; a.lane *= c.lane; }
  F.wall = offDefWall(p);
  // what changing hands brings: who is how far from the other rim, and how likely it is
  F.foeG = Math.min(...A.map(a => Math.hypot(a.x - G.x, a.z - G.z) / a.top)); F.finG = defShotOf(p, { x: G.x - G.s * 1.2, z: 0 }, G, 1.5);
  if (up) {
    const f = track.from || playerBody.translation(), three = isThreeSpot(f, H), L = offDefLanding(iq), gd = fivePos(CTX.dfn), at = playerBody.translation();
    F.L = L; F.miss = 1 - Math.min(1, defShotOf(CTX.att, { x: f.x, z: f.z }, H, Math.hypot(gd.x - at.x, gd.z - at.z)) / (three ? 3 : 2)); F.from = L;
    const w = (x, z, top) => Math.exp(-Math.max(0, Math.hypot(x - L.x, z - L.z) - HELP.grab) / Math.max(1, top) / 0.3); F.w = w;
    F.ours = F.D.reduce((s, d) => s + w(d.x, d.z, d.top), 0); for (const a of A) a.w = w(a.x, a.z, a.top); F.theirs = A.reduce((s, a) => s + a.w, 0);
  } else { F.from = b; F.lose = loose ? 0.5 : thrower ? P.odLose : Math.min(0.5, P.odLose * (1 + offNeed(lead))); }
  F.led = Math.max(0, ...F.D.map(d => offDefAhead(F, d, d.top)));
  return F;
}
// How much of a run at the rim his body stops if he is in front of it: more for one who reaches higher than the man with the ball.
const offDefWall = q => P.odStop * Math.max(0.7, Math.min(1.3, 1 + 0.5 * P.botRimBody * (rimReachOf(q) - attRimReach())));
// What a defender at d does to attacker a: gap, m between them as the shot would leave; past, the chance a gets to the rim past him; lane, the chance a pass to a gets by him.
function offDefCover(d, a, trust, wall) {
  const dd = (o, r) => Math.max(0, Math.hypot(d.x - o.x, d.z - o.z) - r);
  let first = -9; for (const o of a.path) first = Math.max(first, o.t - OD_REACT * 0.5 - odStopIn(dd(o, 2 * PR), d.top, d.body));
  let cut = -9; for (const o of a.line) cut = Math.max(cut, o.t - OD_REACT * 0.5 - odGoIn(dd(o, HELP.grab), d.top, d.body));
  return { gap: Math.max(0.5, Math.hypot(d.x - a.x, d.z - a.z) - odRunIn(a.tb + OD_CATCH - OD_REACT, d.top, d.body)) + (1 - trust) * 2, past: 1 - Math.min(0.95, wall) * trust * odStep01(first, -0.25, 0.25), lane: 1 - P.odLane * trust * odStep01(cut, -0.15, 0.1) };
}
// The points the other side gets next with him at g: the soft best of every man's chance, and keeping the ball (P.odWait).
function offDefGets(F, g, top) {
  let sum = Math.exp(P.odWait / P.odPick), steal = 0;
  for (const a of F.A) {
    let gap = a.gap, past = a.past, lane = a.lane, mine = 0;
    if (g) { const c = offDefCover(g, a, a.q === F.M ? 1 : F.iq.helpIn(), F.wall); gap = Math.min(gap, c.gap); past *= 1 - (1 - c.past) * g.own; mine = (1 - c.lane) * g.own; lane *= 1 - mine; }
    const v = Math.max(a.tight + (a.open - a.tight) * Math.min(1, gap / 2.5), a.fin * past), e = a.ease * Math.exp(v / P.odPick);
    sum += e * lane; steal += e * mine;
  }
  return { pts: P.odPick * Math.log(sum), steal: steal / (steal + sum) };
}
// 0 to 1: how clear of everybody a man at d would be on the way to the other rim, if the ball changed hands now and a pass could reach him there.
function offDefAhead(F, d, top) {
  if (F.G === F.H) return 0;
  const l = F.foeG - Math.hypot(d.x - F.G.x, d.z - F.G.z) / top, r = Math.hypot(d.x - F.from.x, d.z - F.from.z); return odStep01(l, 0, 1) * (1 - odStep01(r, 14, 18));   // no pass in the game goes over about 16 m (M95)
}
// What he brings his own side there, in points over an ordinary possession, if it has the ball next; nothing for what a team-mate already offers.
const offDefBrings = (F, g) => Math.max(0, offDefAhead(F, g, F.top) - F.led) * Math.max(0, F.finG - 1);
function offDefScore(F, q) {
  const g = { x: q.x, z: q.z, top: F.top, body: F.body }, walk = Math.hypot(q.x - F.me.x, q.z - F.me.z) / Math.max(1, F.top);
  let near = 0; for (const d of F.D) near = Math.max(near, 1 - Math.min(Math.hypot(q.x - d.x, q.z - d.z), Math.hypot(q.x - d.g.x, q.z - d.g.z)) / P.odTwice);
  g.own = 1 - near;   // standing where a team-mate stands stops nothing he does not stop already
  let s;
  if (F.up) {
    // his man shut out: the body is between him and the landing, close enough to hold him off
    const m = F.A.find(a => a.q === F.M), dl = Math.hypot(m.x - F.L.x, m.z - F.L.z) || 1, along = ((q.x - m.x) * (F.L.x - m.x) + (q.z - m.z) * (F.L.z - m.z)) / dl, off = Math.abs((q.x - m.x) * (F.L.z - m.z) - (q.z - m.z) * (F.L.x - m.x)) / dl, held = along > 0 && along < dl ? Math.max(0, 1 - Math.max(0, along - 2 * PR) / 1.2) * Math.max(0, 1 - off / 0.8) : 0;
    const ours = F.ours + F.w(q.x, q.z, F.top), theirs = F.theirs - m.w * 0.8 * held, share = ours / (ours + theirs);
    s = F.miss * (share * (P.odBall1 + offDefBrings(F, g)) - (1 - share) * P.odSecond);
  } else { const r = offDefGets(F, g, F.top); q.steal = r.steal; s = -r.pts + P.odSteal * r.steal * (P.odBall1 + r.pts) + F.lose * offDefBrings(F, g); }
  return s - P.odWalk * walk * (2 - F.bar) + (q.keep ? P.odStay : 0) + F.iq.noise();
}
// TRADING MEN, in the same points: what the other side gets as everybody stands now, with the pairs as they are and with his and a team-mate's the other way round (each counts in full for
// his own man, P.odTrust for another's), less what the two give away in size and speed (M97's metres, P.odMismatch) and P.odTrade; again and again within 3 s costs more.
function offDefTrade(F) {
  const p = F.p, all = [{ q: p, x: F.me.x, z: F.me.z, top: F.top, body: F.body }, ...F.D], gets = own => { let sum = Math.exp(P.odWait / P.odPick);
    for (const a of F.A) { let gap = 9, past = 1, lane = 1; for (const d of all) { const c = offDefCover(d, a, own(d.q) === a.q ? 1 : P.odTrust, P.odStop); gap = Math.min(gap, c.gap); past *= c.past; lane *= c.lane; } sum += a.ease * lane * Math.exp(Math.max(a.tight + (a.open - a.tight) * Math.min(1, gap / 2.5), a.fin * past) / P.odPick); }
    return P.odPick * Math.log(sum); };
  let best = null, now = null; if (F.up) return null;
  for (const e of F.mates) {
    if (!offDefCanSwitch(p, e)) continue; if (now === null) now = gets(guardOf);
    const E = guardOf(e), mis = offDefMis(p, E) + offDefMis(e, F.M) - offDefMis(p, F.M) - offDefMis(e, E), again = Math.max(0, 1 - (simTime - Math.max(p.odSw ?? -9, e.odSw ?? -9)) / 3);
    const s = P.odSwitch * (now - gets(q => q === p ? E : q === e ? F.M : guardOf(q))) - P.odTrade * (1 + P.odMismatch * mis + 3 * again); if (!best || s > best.s) { const t = fivePos(E); best = { s, e, g: { x: t.x, z: t.z } }; }
  }
  return best;
}
// A word for the log and the tables, from where the place is: it decides nothing.
function offDefName(F, q) {
  const m = F.A.find(a => a.q === F.M), dm = Math.hypot(q.x - m.x, q.z - m.z), c = F.A.find(a => a.on), dH = Math.hypot(q.x - F.H.x, q.z - F.H.z), w = F.up ? 0 : offDefWorth(F.M, m, F.H, F.b), gs = offDefSpot(m, F.H, F.b, w);
  if (F.H !== F.G && q.x * F.G.s > 0 && (q.x - F.b.x) * F.G.s > 0 && (q.x - m.x) * F.G.s > 0) return 'leak';   // past half court, ahead of the ball and of his own man
  if (F.up) return dm < 1.5 && dH < m.dr ? 'box' : Math.hypot(q.x - F.L.x, q.z - F.L.z) < 2 ? 'glass' : 'move';
  if (Math.hypot(q.x - gs.x, q.z - gs.z) < 1) return 'guard';
  if (c && c.q !== F.M && Math.min(...c.path.map(o => Math.hypot(q.x - o.x, q.z - o.z))) < 1.2 && offDefPast(F.S, F.H, F.iq) > 0) return 'help';
  if (dH < 2.5) return 'rim';
  if (m.dr - dH > 0 && dm < 5) return 'sag';
  if (Math.hypot(F.me.x - F.H.x, F.me.z - F.H.z) - dH > 4) return 'back';
  return q.steal > 0.1 ? 'lane' : 'move';
}
function offDefOpenThink(p) {
  const ex = p.odEx, up0 = offUp(), me = fivePos(p); p.odNext = simTime + P.odThink + offDefIq(p).decideLag() * 0.5;
  if (p.od && ex && ex.to && simTime < ex.until && ex.up === up0 && !(ex.go && Math.hypot(ex.to.x - me.x, ex.to.z - me.z) < 0.5)) { p.od.at = simTime; return; } p.odEx = null;   // M100: a drawn place is carried through
  const F = offDefFacts(p), old = p.od && p.od.g, X = COURT_X - 0.6, Z = COURT_Z - 0.6, n = Math.max(1, Math.round(P.odPoints / 5)), m = F.A.find(a => a.q === F.M), C = [{ x: me.x, z: me.z, still: true }];
  const put = (x, z) => C.push({ x: Math.max(-X, Math.min(X, x)), z: Math.max(-Z, Math.min(Z, z)) }), round = (o, r) => { const a = Math.random() * 2 * Math.PI, d = r * Math.sqrt(Math.random()); put(o.x + Math.cos(a) * d, o.z + Math.sin(a) * d); };
  if (old) C.push({ x: old.x, z: old.z, keep: true });
  for (let i = 0; i < n; i++) { put((Math.random() * 2 - 1) * X, (Math.random() * 2 - 1) * Z); round(me, 5); round(m, 3); const k = Math.random(); round({ x: F.b.x + (F.H.x - F.b.x) * k, z: F.b.z + (F.H.z - F.b.z) * k }, 2); round(old || me, 1.2); }
  for (const q of C) q.s = offDefScore(F, q);
  C.sort((a, b) => b.s - a.s); for (const q of C.slice(0, 1)) q.k = offDefName(F, q);
  const top = C[0], here = C.find(q => q.still), opts = [{ k: top.k, s: top.s, g: { x: top.x, z: top.z }, x: top.x, z: top.z, still: top.still, place: !top.still }];
  if (here !== top) opts.push({ k: 'stay', s: here.s, g: { x: me.x, z: me.z }, x: me.x, z: me.z, still: true });
  const sw = offDefTrade(F);   // trading men
  if (sw) opts.push({ k: 'switch', s: top.s + sw.s, g: sw.g, e: sw.e });
  const moved = p.od && p.od.said ? Math.hypot(p.od.said.x - top.x, p.od.said.z - top.z) : 99, fresh = moved > 3 || (moved > 1.5 && p.od.k !== top.k); let c = sw && sw.s > 0 ? opts[opts.length - 1] : opts[0], d = null;
  if (P.explore > 0 && (ex || fresh || c.k === 'switch')) {   // M100, M103: what else he could try: the best place of each other name, and two more at least 3 m from every place listed
    for (const q of C) q.k = q.k || offDefName(F, q);
    const out = []; for (const q of C) if (!q.still && !opts.some(o => o.k === q.k) && !out.some(o => o.k === q.k)) out.push({ k: q.k, s: q.s, g: { x: q.x, z: q.z }, x: q.x, z: q.z, place: true });
    let k = 0; for (const q of C) if (k < 2 && !q.still && [...opts, ...out].every(o => Math.hypot(o.g.x - q.x, o.g.z - q.z) >= 3)) { out.push({ k: q.k, s: q.s, g: { x: q.x, z: q.z }, x: q.x, z: q.z, place: true }); k++; }
    opts.push(...out); d = botExplore('def', [c, ...opts.filter(o => o !== c).sort((u, v) => v.s - u.s)]); if (d) c = d;
  }
  const O = [c, ...opts.filter(o => o !== c)];
  if (c.k === 'switch') { offDefSay(p, c, O, d); offDefSwitch(p, c.e); return; }
  if (d) { const l = Math.hypot(c.x - me.x, c.z - me.z); p.odEx = { to: c.g, up: up0, go: l >= 0.5, until: simTime + (l >= 0.5 ? 2 * l / Math.max(1, F.top) + 0.5 : P.exploreHold) }; }
  const say = d || ex || fresh, was = p.od; if (say) offDefSay(p, c, O, d);
  p.od = { k: c.k, at: simTime, g: c.g, said: say ? c.g : was.said, hurry: c.s - here.s };
}
function offDefOpenStep(p, dt) {
  const h = p.h; if (!p.od || !p.od.g || simTime >= (p.odNext ?? -1)) { offDefOpenThink(p); if (p === CTX.dfn) return; }
  const g = rimJumpSpot(p) || p.od.g, d = Math.hypot(g.x - h.x, g.z - h.z), now = d > P.odRush || p.od.hurry > P.odSprint;   // a sprint where being there is worth it, or it is far
  h.rimFirst = p.od.k === 'rim'; h.runBack = p.od.k === 'back'; h.helping = p.od.k === 'help';
  ownBodyStep(p, g, dt, d > P.odRush || (now && d > 2 * P.defOpenDist), now, offUp() ? 6 : 3);
  helpMove(p, dt);
}
