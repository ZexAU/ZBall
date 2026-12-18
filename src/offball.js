// offball.js: M98 (P.fiveOffFree, inside fiveFree): IN 5v5 EVERY ATTACKER WITHOUT THE BALL GOES WHERE HE WANTS.
// CJ, 17 Dec 11:52: "open up the rules to allow them to do anything rather than coding in specific off-ball movements". There is no list of spots. Every
// P.offEvery s each man looks at points anywhere on the floor (drawn by the seeded generator: some over the whole floor, some over the half his team attacks, some near him, some round the ball), where he is now and
// where he is already going, and gives each a score in expected points, from facts he can see:
//   shot    his shot's worth from there (fiveShotOf, src/bot.js: the pass choice's own number), in full if a pass would reach him there, else P.offShut of it (less the more stuck the handler is)
//   need    how much the handler needs him, if a pass would reach him there: a dead dribble, a defender on him, the 5 s running out, shared among
//           the men he can already pass to
//   room    how far the nearest defender is
//   near    a team-mate too close (where he will be on his own run when this man gets there)
//   walk    the seconds it takes to get there
//   keep    the place he is already going to
// A cut, a drift to open floor and coming back for the ball are all this one score; the names in the log only describe what was chosen. Beside it he can
// call for the ball, rest, and with a shot up crash the glass or get back. The highest score wins. His IQ reads it: laneMargin (does the pass get there),
// spotNoise (an error on every place). Every weight is a slider (Bot IQ > 5v5 off the ball).
'use strict';

const offFreeOn = () => fiveFreeOn() && P.fiveOffFree > 0 && rules.on;
const offUp = () => !!(track && track.kind === 'shot' && !track.done && ctl.state === 'free');   // a shot is in the air
const offLead = () => mate.receiving ? CTX.off : CTX.att;   // who has the ball, or is about to

// His guard as he would be if the man went to q: he follows, a step behind or ahead by how the two runs compare (never closer than 0.6 m), on the rim side.
function offGuardAt(p, q, H) {
  const g = guardOf(p), t = fivePos(g), m = fivePos(p), dg = Math.hypot(q.x - t.x, q.z - t.z), dm = Math.hypot(q.x - m.x, q.z - m.z);
  const gap = Math.max(0.6, dg - dm * ownTop(g) / Math.max(1, ownTop(p))), hx = H.x - q.x, hz = H.z - q.z, l = Math.hypot(hx, hz) || 1, k = Math.min(gap, Math.max(0.6, l));
  return { q: g, t: { x: q.x + hx / l * k, z: q.z + hz / l * k }, v: { vx: 0, vz: 0 }, gap };
}
// Where a team-mate will be t seconds from now, on his way to where he is going.
function offAlong(o, c, t) {
  const m = fivePos(o), g = o !== c && o.offS && o.offS.to && o.offS.to.team === o.team ? o.offS.to : null; if (!g) return m;
  const dx = g.x - m.x, dz = g.z - m.z, d = Math.hypot(dx, dz), k = d > 0 ? Math.min(1, ownTop(o) * t / d) : 0; return { x: m.x + dx * k, z: m.z + dz * k };
}
// How much the handler needs a man to pass to, 0 up, before it is shared out.
function offNeed(c) {
  const t = fivePos(guardOf(c)), m = fivePos(c), d = Math.hypot(t.x - m.x, t.z - m.z), thrower = !!rules.inbound;
  return thrower ? 1 : P.offNeedDead * (c === CTX.att && deadBall() ? 1 : 0) + P.offNeedPress * Math.max(0, 1 - d / 1.5) + P.offNeedClock * Math.min(1, rules.closeT / Math.max(1, P.closeGuard));
}
function offThink(p) {
  // M100: a choice he drew is carried through: until he is there, or for P.exploreHold s if it has no place to get to; a shot going up (or his run taking twice its time) ends it
  const ex = p.offS.ex; p.offS.ex = null;
  if (ex && ex.to === p.offS.to && simTime < ex.until && ex.up === offUp() && !(ex.go && Math.hypot(ex.to.x - fivePos(p).x, ex.to.z - fivePos(p).z) < 0.5)) { p.offS.ex = ex; return; }
  const S = p.offS, bot = p.bot || homeBot, iq = bot.iq, lm = iq.laneMargin(), H = attacks(p.team), me = fivePos(p), c = offLead(), cp = fivePos(c), top = ownTop(p);
  const foes = players.filter(q => q.team !== p.team && playerOn(q)), pals = players.filter(q => q.team === p.team && q !== p && playerOn(q)), bar = p.fat && fatigueOn() ? p.fat.s : 1;
  const up = offUp(), old = S.to, opts = []; let places = null;
  if (up) {
    // THE SHOT IS UP: crash (worth more the fewer defenders are nearer the rim than he is) or get back (worth more the fewer team-mates are behind the ball)
    const h = track.h, dr = Math.hypot(me.x - h.x, me.z - h.z), ahead = foes.filter(q => { const t = fivePos(q); return Math.hypot(t.x - h.x, t.z - h.z) < dr; }).length;
    const back = pals.filter(q => Math.hypot(fivePos(q).x - h.x, fivePos(q).z - h.z) > 9).length, ux = (me.x - h.x) / (dr || 1), uz = (me.z - h.z) / (dr || 1), r = Math.min(dr, 1.6);
    opts.push({ k: 'crash', x: h.x + ux * r, z: h.z + uz * r, s: P.offCrash * (1 - ahead / 5) * Math.max(0, 1 - dr / 9) + iq.spotNoise() });
    opts.push({ k: 'back', ...runBackSpot(other(p.team)), x: -h.s * 2, z: me.z * 0.5, s: P.offBack / (1 + back) + iq.spotNoise() });
  } else {
    const thrower = !!rules.inbound, from = c === CTX.att ? null : { x: cp.x, z: cp.z, vx: 0, vz: 0 };
    const reach = (q, x, z, vx, vz, g) => !fivePassRead(q, foes.map(f => g && f === g.q ? { q: f, t: g.t, v: g.v } : { q: f, t: fivePos(f) }), lm, { x, z, vx, vz }, from).why;
    // need is shared among the men the handler could pass to now (a thrower's: M89's man is still getting open too)
    let others = 0; const raw = offNeed(c); if (raw > 0.05) for (const q of pals) if (q !== c) { const t = fivePos(q), v = fiveVel(q); if (reach(q, t.x, t.z, v.vx || 0, v.vz || 0)) others++; }
    const stuck = Math.min(1, raw) / (1 + others), need = P.offNeed * stuck, shut = P.offShut * (1 - stuck);   // a good place no pass can reach is worth less the more stuck the handler is: the ball is not getting there
    const C = [{ x: me.x, z: me.z, stay: true }]; if (old) C.push({ x: old.x, z: old.z, keep: true });
    const X = COURT_X - 0.6, Z = COURT_Z - 0.6, n = Math.max(2, Math.round(P.offPoints / 4)), put = (x, z) => C.push({ x: Math.max(-X, Math.min(X, x)), z: Math.max(-Z, Math.min(Z, z)) });
    for (let i = 0; i < n; i++) put((Math.random() * 2 - 1) * X, (Math.random() * 2 - 1) * Z);
    for (let i = 0; i < n; i++) put(H.s * Math.random() * X, (Math.random() * 2 - 1) * Z);
    for (let i = 0; i < n; i++) { const a = Math.random() * 2 * Math.PI, r = 5 * Math.sqrt(Math.random()); put(me.x + Math.cos(a) * r, me.z + Math.sin(a) * r); }
    for (let i = 0; i < n; i++) { const a = Math.random() * 2 * Math.PI, r = 2 + 7 * Math.sqrt(Math.random()); put(cp.x + Math.cos(a) * r, cp.z + Math.sin(a) * r); }   // round the ball: without these a man 12 m off hardly ever looked at a place a pass could reach
    for (const q of C) {
      const g = offGuardAt(p, q, H); let room = g.gap; for (const f of foes) if (f !== g.q) { const t = fivePos(f); room = Math.min(room, Math.hypot(t.x - q.x, t.z - q.z)); }
      // a team-mate too close: against where he will be by then on his own run (not only where it ends), half way there and on arrival
      const walk = Math.hypot(q.x - me.x, q.z - me.z) / Math.max(1, top);
      let near = 0; for (const o of pals) for (const f of [0.5, 1]) { const t = offAlong(o, c, walk * f); near = Math.max(near, 1 - Math.hypot(t.x - me.x - (q.x - me.x) * f, t.z - me.z - (q.z - me.z) * f) / P.offSpaceDist); }
      q.g = g; q.shot = fiveShotOf(p, q, H, room);
      q.low = P.offRoom * Math.min(1, room / 3) - P.offSpace * near - P.offWalk * walk + (q.keep ? P.offKeep : 0) + P.offShot * shut * q.shot + iq.spotNoise();
      q.gain = P.offShot * (1 - shut) * q.shot + need;   // what a pass that gets there adds
    }
    // the dear part, the pass's flight, is read only for places it could still make the best: best first, until none left can win
    C.sort((a, b) => b.low + b.gain - a.low - a.gain); let best = null;
    for (const q of C) { if (best && q.low + q.gain <= best.s && !q.stay) continue; q.open = reach(p, q.x, q.z, 0, 0, q.stay ? null : q.g); q.s = q.low + (q.open ? q.gain : 0); if (!best || q.s > best.s) best = q; }
    const here = C.find(q => q.stay), rim = q => Math.hypot(q.x - H.x, q.z - H.z), ball = q => Math.hypot(q.x - cp.x, q.z - cp.z);
    const name = q => q.stay || Math.hypot(q.x - me.x, q.z - me.z) < 0.5 ? 'stay' : need > 0.3 && ball(me) - ball(q) > 1.5 ? 'come' : rim(q) < 3 && rim(me) - rim(q) > 1.5 ? 'cut' : 'move';
    const bk = name(best); opts.push({ k: bk, x: best.x, z: best.z, s: best.s });
    if (bk !== 'stay') opts.push({ k: 'stay', x: me.x, z: me.z, s: here.s });
    if (bar < 1) opts.push({ k: 'rest', x: me.x, z: me.z, s: here.s + P.offRest * (1 - bar) });
    // call for it: he could have it now, and his shot is better than the handler's or the handler needs him
    if (here.open && !thrower && !(p.f.mate.calledT > simTime - 2.5)) { const cg = fivePos(guardOf(c)); opts.push({ k: 'call', x: me.x, z: me.z, s: here.s + P.offCall * (here.shot - fiveShotOf(c, cp, H, Math.hypot(cg.x - cp.x, cg.z - cp.z)) + need) }); }
    S.need = need;
    // M103 (P.explore only): what he could try instead of fav: the best place of each other kind, and two more at least 3 m from fav and from every place listed
    places = fav => {
      for (const q of C) if (q.s == null) { q.open = reach(p, q.x, q.z, 0, 0, q.stay ? null : q.g); q.s = q.low + (q.open ? q.gain : 0); }
      const L = C.map(q => ({ k: name(q), x: q.x, z: q.z, s: q.s, place: true })).filter(o => o.k !== 'stay').sort((a, b) => b.s - a.s), out = [];
      for (const k of ['move', 'cut', 'come']) if (k !== fav.k) { const o = L.find(o => o.k === k && !opts.some(v => v.k === k)); if (o) out.push(o); }
      let n = 0; for (const o of L) if (n < 2 && [fav, ...out].every(v => Math.hypot(v.x - o.x, v.z - o.z) >= 3)) { out.push(o); n++; }
      for (const o of opts) { if (o.k === 'stay' || o.k === 'rest') o.still = true; else if (o.k !== 'call') o.place = true; }
      opts.push(...out);
    };
  }
  let b = opts[0]; for (const o of opts) if (o.s > b.s) b = o;
  const same = o => old && old.k === o.k && Math.hypot(old.x - o.x, old.z - o.z) < 1; if (P.explore > 0 && places && (ex || !same(b))) places(b);
  const d = ex || !same(b) ? botExplore('off', [b, ...opts.filter(o => o !== b)]) : null; if (d) b = d;   // M100: a new decision may be another than the favourite
  if (b.k === 'call') { p.f.mate.calledT = simTime; log('CALL', p.name + ' is open and calls for the ball'); }
  const kept = !d && same(b);
  S.to = kept ? old : { k: b.k, x: b.x, z: b.z, team: p.team };
  if (!kept) bot.sayChoice(p.id, 'off', b.k, S.to, b.s, opts, d ? 'drawn' : 'top');
  if (d) { const l = Math.hypot(b.x - me.x, b.z - me.z); S.ex = { to: S.to, up, go: l >= 0.5, until: simTime + (l >= 0.5 ? 2 * l / Math.max(1, top) + 0.5 : P.exploreHold) }; }
}
// Where he is going: { x, z, worth } (worth: is it worth a sprint), thought over every P.offEvery s, each man at his own moment.
function offGoal(p) {
  const S = p.offS || (p.offS = { t: -9, to: null, team: null });
  if (S.team !== p.team || S.poss !== roles.pl || S.t > simTime) { S.team = p.team; S.poss = roles.pl; S.to = null; S.t = -9; }   // his team just won the ball, or a new game
  if (!S.to || simTime - S.t >= P.offEvery) { S.t = simTime - (S.to ? 0 : Math.random() * P.offEvery); offThink(p); }
  return { x: S.to.x, z: S.to.z, worth: S.to.k === 'cut' || S.to.k === 'come' || S.to.k === 'crash' || S.to.k === 'back', k: S.to.k };
}
// The man bound as 'off the ball' is moved by his own record (mate); the rest by ownBodyStep (src/five.js).
function offMateStep(dt) {
  const p = CTX.off, g = offGoal(p), dx = g.x - mate.x, dz = g.z - mate.z, d = Math.hypot(dx, dz), spr = fatBotSprint(p, g.worth), k = 1 - Math.exp(-8 * dt);
  if (spr !== !!mate.sprint && fatigueOn()) log('MATE', p.name + (spr ? ': sprints' : ': no sprint, runs at their jog'));
  mate.sprint = spr; mate.callT = -1;
  const top = ownTop(p), sp = d > 0.25 ? Math.min(spr ? top : fatRunCap(p, top), d * 3) : 0;
  mate.vx += ((d > 0 ? dx / d * sp : 0) - mate.vx) * k; mate.vz += ((d > 0 ? dz / d * sp : 0) - mate.vz) * k;
  if (Math.hypot(mate.vx, mate.vz) > 0.6) mate.yaw = Math.atan2(mate.vx, mate.vz); else { const t = ballBody.translation(); mateFace(t.x, t.z); }
}
