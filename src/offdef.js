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
// What his man is worth now: the points of his open shot from there, times how easily the ball gets to him.
function offDefWorth(q, m, H, b) { return fiveShotOf(q, m, H, 9) * (0.35 + 0.65 * Math.max(0, 1 - Math.hypot(m.x - b.x, m.z - b.z) / 16)); }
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
    add('help', P.odHelp * past * fiveShotOf(CTX.att, { x: H.x + (a.x - H.x) / aRim * Math.min(aRim, 1.5), z: H.z + (a.z - H.z) / aRim * Math.min(aRim, 1.5) }, H, 9) * Math.max(0.1, Math.min(1.15, 1.4 - d / 6)) / (1 + P.odCrowd * helping) / (1 + P.odNearer * nearer), g);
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
  // SWITCH: the metres two men save by trading, the handler's counting for more the further he is past his guard
  let best = null;
  for (const e of mates) {
    if (!offDefCanSwitch(p, e)) continue;
    const E = guardOf(e), me2 = S.m[E.id]; if (!me2) continue;
    const we = offDefWorth(E, me2, H, b), gM = offDefSpot(m, H, b, w), gE = E === CTX.att ? { x: me2.x + (H.x - me2.x) / (aRim || 1) * Math.min(P.defGuard, aRim * 0.5), z: me2.z + (H.z - me2.z) / (aRim || 1) * Math.min(P.defGuard, aRim * 0.5) } : offDefSpot(me2, H, b, we);
    const kM = 0.5 + w, kE = (0.5 + we) * (E === CTX.att ? 1 + past : 1), save = (far(p, gM) - far(e, gM)) * kM + (far(e, gE) - far(p, gE)) * kE;
    const mis = offDefMis(p, E) + offDefMis(e, M) - offDefMis(p, M) - offDefMis(e, E), again = 3 * Math.max(0, 1 - (simTime - Math.max(p.odSw ?? -9, e.odSw ?? -9)) / 3);
    const s = P.odSwitch * (save - P.odMismatch * mis - P.odSwitchCost - again) / 3; if (!best || s > best.s) best = { s, e, E, g: gE };
  }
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
  const h = p.h; offDefSeen(0);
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
