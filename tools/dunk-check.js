// dunk-check.js: every dunk in full-court bot games, where the defenders were and what they could have done (M40, measure only).
//
//   node tools/dunk-check.js [--sizes 2,5] [--seeds 1-5] [--out FILE.json]
//
// /test/ settings (test-settings.json, M46; --build main, --fouls on), Watch bots, full court, 10-minute clock, the frame loop's control and
// physics (window.__demo.play). Each dunk is caught from the game's own log lines (bugLogTap, the hook the bug log reads every line
// through; wrapped here, nothing in src/ changes): the gather ("Gather for a dunk"), the take-off ("Dunk (... take-off"), the roll ("Dunk
// chance: ... roll ...") and the slam ("Slam: ..."). At each it keeps the ball, the rim and every defender (distance to the ball and to
// the rim, between the ball and the rim or not), and between the gather and the roll whether any defender jumped or reached.
//
// REACH TEST (no block code, geometry only): could the defender have put a hand where the ball was at the slam (or at the roll, if there
// was no slam), jumping straight up at the right time from where they stood? A defender's standing reach is 0.5 h + 0.79 wingspan (the
// game's own, src/defender.js defReach and src/intercept.js), their shoulder at 0.82 h, so the arm is reach - 0.82 h; with their vertical V
// (defVertical of their build) the hand can be at horizontal distance dh <= arm from their centre and up to shoulder + V + sqrt(arm^2 - dh^2).
//
// GROUPS: (a) no defender passes the reach test; (b) one does but no defender jumped or reached; (c) a defender jumped or reached.
'use strict';
const fs = require('fs');
const { createContext } = require('../sim/context');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const fatigueOn0 = GS => GS.some(g => (g.fatEnd || []).some(e => e.fat));   // M79: the games ran with fatigue on
const SIZES = arg('--sizes', '2,5').split(',').map(Number), [S0, S1] = arg('--seeds', '1-5').split('-').map(Number), OUT = arg('--out', null);

const TS = require('./test-settings'), RUN = TS.fromArgs(args), SET = RUN.settings;   // M46: the /test/ list (test-settings.json); --build main, --fouls on|off, --set k=v,...
const GAME = size => `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  const dunks = []; let cur = null;
  const r3 = v => Math.round(v * 1000) / 1000;
  // a defender's body now, reach and vertical (the bound defender from P, everyone else from their own build)
  const body = p => {
    if (p === CTX.dfn) { const t = defBody.translation(); return { x: t.x, z: t.z, feet: t.y - FEET, h: P.defHeight, ws: P.defWingspan, V: P.defVertical }; }
    const s = bodySize(p), V = (p.kit && p.kit.def && p.kit.def.defVertical) || P.defVertical;
    if (p.role === 'help' || p.role === 'spot') return { x: p.h.x, z: p.h.z, feet: p.h.jy, h: s.h, ws: s.ws, V };
    const t = p.body.translation(); return { x: t.x, z: t.z, feet: 0, h: s.h, ws: s.ws, V };
  };
  const canReach = (b, B) => { const sr = 0.5 * b.h + 0.79 * b.ws, sh = 0.82 * b.h, arm = sr - sh, dh = Math.hypot(B.x - b.x, B.z - b.z);
    return dh <= arm && B.y <= sh + b.V + Math.sqrt(Math.max(0, arm * arm - dh * dh)); };
  const snap = what => {
    const bt = ballBody.translation(), B = { x: bt.x, y: bt.y, z: bt.z }, H = attacks(roles.pl), a = CTX.att, at = playerBody.translation();
    const rx = H.x - B.x, rz = H.z - B.z, rl = Math.hypot(rx, rz) || 1;
    return { what, t: r3(simTime), ball: [r3(B.x), r3(B.y), r3(B.z)], att: a.id, attXZ: [r3(at.x), r3(at.z)], rimDist: r3(rl),
      defs: players.filter(p => playerOn(p) && p.team !== a.team).map(p => { const b = body(p), dx = b.x - B.x, dz = b.z - B.z, u = (dx * rx + dz * rz) / (rl * rl), lat = Math.abs(dx * rz - dz * rx) / rl;
        return { id: p.id, role: p.role, dBall: r3(Math.hypot(dx, dz)), dRim: r3(Math.hypot(b.x - H.x, b.z - H.z)), between: u > 0 && u < 1 && lat < 1.0, air: b.feet > 0.02, reach: canReach(b, B), h: b.h, ws: b.ws, V: b.V }; }) };
  };
  // M53: every time the ball is taken (a HANDLE line "free -> ...") while it is inside a net (below the ring, within the ring's radius,
  // above the net's bottom): geometry only, whatever the scorer thought
  // fromAbove: the ball went down through a ring (sampled every 3 steps, the swept line between samples crossing the ring's plane inside
  // the ring) and has not left that net since; a take while fromAbove is "taken out of the net after crossing" (M53's pass line), a take
  // in the net without it is a ball that got into the net another way (from below)
  const netTakes = []; let fromAbove = null, nbPrev = null;
  const inNet = () => { const b = ballBody.translation(); return HOOPS.some(h => Math.hypot(b.x - h.x, b.z - h.z) < h.R && b.y < h.y && b.y > h.y - NET.depth - 0.05); };
  const netSample = () => { const b = ballBody.translation(), q = { x: b.x, y: b.y, z: b.z };
    if (fromAbove && !inNet()) fromAbove = null;
    if (nbPrev && ctl.state === 'free') for (const h of HOOPS) if (nbPrev.y >= h.y && q.y < h.y) { const f = (nbPrev.y - h.y) / (nbPrev.y - q.y), cx = nbPrev.x + (q.x - nbPrev.x) * f, cz = nbPrev.z + (q.z - nbPrev.z) * f;
      if (Math.hypot(cx - h.x, cz - h.z) < h.R) fromAbove = h; }
    nbPrev = q; };
  // M55: the dunker's body after the release, step by step until the feet are down (or 3 s): speed, grip, what it ran into (the character
  // controller's collisions this step: rim, board, a player, or the post and support), frames with the body inside the rim, board, post,
  // arm or base (capsule geometry, 2 cm slack), and changes of horizontal speed over 0.05 m/s in a step that no collision, grip or body
  // contact (src/contact.js) explains.
  const postStart = () => {
    const b = ballBody.translation(), H = hoopFor(b.x), v = Math.hypot(pl.vx, pl.vz) || 1;
    cur.post = { grip: cur.gripAt != null ? { t: cur.gripAt } : undefined, t0: simTime, H, ux: pl.vx / v, uz: pl.vz / v, vRel: r3(Math.hypot(pl.vx, pl.vy, pl.vz)), vRelH: r3(Math.hypot(pl.vx, pl.vz)), coll: {}, inside: 0, insideWhat: {}, unexpl: 0, maxUnexpl: 0, pv: { x: pl.vx, z: pl.vz }, done: false };
  };
  const colName = c => { for (const h of HOOPS) { if (h.rimCols.some(x => x.handle === c.handle)) return 'rim'; if (h.boardCols.some(x => x.handle === c.handle)) return 'board'; }
    for (const p of players) if (p.col && p.col.handle === c.handle) return 'player'; if (typeof defCol !== 'undefined' && defCol && defCol.handle === c.handle) return 'player'; if (typeof mateCol !== 'undefined' && mateCol && mateCol.handle === c.handle) return 'player'; return 'post, support or wall'; };
  const insideOf = H => {
    const t = playerCol.translation(), hh = playerCol.halfHeight(), r = playerCol.radius(), y0 = t.y - hh, y1 = t.y + hh, x = t.x, z = t.z, out = [];
    const box = (n, x0, x1, ya, yb, z0, z1) => { const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1), dy = Math.max(ya - y1, 0, y0 - yb); if (Math.hypot(dx, dy, dz) < r - 0.02) out.push(n); };
    const BX = H.boardX, s2 = H.s, bx0 = Math.min(BX, BX + s2 * BOARD.t), bx1 = Math.max(BX, BX + s2 * BOARD.t);
    box('board', bx0, bx1, BOARD.y0, BOARD.y1, -BOARD.hw, BOARD.hw);
    if (P.hoopBack > 0) { const A = HOOP_ARM, d = (x - BX) * s2, ya = A.y0 - (d - A.d0) * Math.tan(A.a); if (d > 0 && d < A.d1 && Math.hypot(z, Math.max(ya - y1, 0, y0 - ya)) < r + A.r - 0.02) out.push('arm'); }   // M115: the arm alone is over the floor
    else { box('arm', BX + s2 * 0.66 - 0.6, BX + s2 * 0.66 + 0.6, 3.49, 3.61, -0.06, 0.06);
    box('base', BX + s2 * 1.6 - 0.5, BX + s2 * 1.6 + 0.5, 0, 0.9, -0.5, 0.5);
    { const px = BX + s2 * 1.3, d = Math.max(0, Math.hypot(x - px, z) - 0.11), dy = Math.max(0 - y1, 0, y0 - 3.6); if (Math.hypot(d, dy) < r - 0.02) out.push('post'); } }
    { const d = Math.abs(Math.hypot(x - H.x, z - H.z) - H.R), dy = Math.max(H.y - y1, 0, y0 - H.y); if (Math.hypot(d, dy) < r + H.tube - 0.02) out.push('rim'); }
    return out;
  };
  const postStep = () => {
    const q = cur.post; if (!q || q.done) return;
    let hit = false; for (let i = 0; i < cc.numComputedCollisions(); i++) { const c = cc.computedCollision(i); if (!c || !c.collider) continue; const n = c.normal1 || { y: 0 }; const k = colName(c.collider); if (k === 'post, support or wall' && Math.abs(n.y) > 0.7) continue; q.coll[k] = (q.coll[k] || 0) + 1; hit = true; }
    const ins = insideOf(q.H); if (ins.length) { q.inside++; for (const n of ins) q.insideWhat[n] = (q.insideWhat[n] || 0) + 1; }
    const dv = Math.hypot(pl.vx - q.pv.x, pl.vz - q.pv.z), gNow = !!(pl.dunkGrip && pl.dunkGrip.taut), grip = gNow || q.gPrev, _g = (q.gPrev = gNow), cont = Object.values(contact.pairs).some(c => c.on && (c.a === 'you' || c.b === 'you'));
    if (dv > 0.05 && !hit && !grip && !cont && !pl.grounded) { q.unexpl++; q.maxUnexpl = Math.max(q.maxUnexpl, dv); if ((q.ux_ = q.ux_ || []).length < 3) q.ux_.push([r3(simTime - q.t0), r3(dv), cc.numComputedCollisions(), !!pl.dunkGrip, r3(pl.vy), r3(Math.hypot(frameInput.x || 0, frameInput.y || 0))]); }
    q.pv = { x: pl.vx, z: pl.vz };
    if (pl.grounded || simTime - q.t0 > 3) { const b = playerBody.translation(); q.done = true; q.vLand = r3(Math.hypot(pl.vx, pl.vy, pl.vz)); q.vLandH = r3(Math.hypot(pl.vx, pl.vz)); q.past = r3((b.x - q.H.x) * q.ux + (b.z - q.H.z) * q.uz); q.tAir = r3(simTime - q.t0); delete q.H; delete q.pv; }
  };
  const orig = bugLogTap;
  bugLogTap = (tag, msg) => {
    orig(tag, msg);
    if (tag === 'HANDLE' && /^free -> (?!free)/.test(msg) && inNet()) netTakes.push({ t: r3(simTime), above: !!fromAbove, how: msg.replace(/^free -> /, '').slice(0, 80) });
    if (cur && cur.phys && !cur.result && (tag === 'MAKE' || tag === 'MISS')) { cur.result = tag; cur.how = msg.split(' from ')[0]; cur.crossed = /entry angle/.test(msg); cur.why = (msg.match(/\\(([^)]*)\\) \\|/) || [])[1] || ''; }   // M50: the rim decided
    if (cur && tag === 'CONTACT' && / meet: /.test(msg) && /^You /.test(msg) && cur.takeoff && !cur.roll) cur.contactUp = true;   // contact on the way up (take-off to the release)
    if (tag !== 'FINISH') return;
    if (/^Gather for a dunk/.test(msg)) { cur = { gather: snap('gather'), tried: {}, defLog: [], poss: (STATS.poss[STATS.poss.length - 1] || {}).how || '', possT: (STATS.poss[STATS.poss.length - 1] || {}).t, size: ${size} }; }
    else if (cur && /^Dunk \\(/.test(msg) && /take-off/.test(msg)) { cur.takeoff = snap('takeoff'); const f = ctl.pending && ctl.pending.plan, w = f && f.window; cur.jump = w && w.ok ? { vert: r3(f.vert), full: r3(w.vMax), need: r3(dunkJump(w, f.d).vert), d: r3(f.d), far: r3(w.far), near: r3(w.near), edge: f.edge, got: f.high ? f.high.got : '', carry: r3(f.carry), run: r3(w.c), tA: r3(f.tA), tUp: r3(f.tUp) } : null; }
    else if (cur && /^Dunk chance/.test(msg)) { cur.roll = snap('roll'); cur.fat = fatNow(CTX.att); const m = msg.match(/contest ([\\d.]+)/), q = msg.match(/= (\\d+)%/), k = msg.match(/(MAKE|MISS|STUFF\\w*|BLOCK\\w*)/); cur.contest = m ? +m[1] : 0; cur.p = q ? +q[1] / 100 : null; cur.result = k ? k[1] : msg.slice(-40); }
    else if (cur && /^Dunk release/.test(msg)) { cur.roll = snap('roll'); cur.fat = fatNow(CTX.att); cur.phys = true; const m = msg.match(/contest ([\\d.]+)/), o = msg.match(/ball ([\\d.]+) m from the rim centre, ([+-][\\d.]+) m/); cur.contest = m ? +m[1] : 0; cur.p = null; cur.handOff = o ? [+o[1], +o[2]] : null; }   // M50: no roll
    else if (cur && /^Dunk let go/.test(msg)) { const o = msg.match(/go ([\\d.]+) m from the rim centre, ([+-][\\d.]+) m against the rim, at ([\\d.]+) m\\/s \\(([-\\d.]+)/); cur.letGo = o ? o.slice(1, 5).map(Number) : null; const hv = msg.match(/hand ([\\d.]+) m\\/s over/), why = msg.match(/\\(([a-z ]+)\\)$/); cur.handV = hv ? +hv[1] : null; cur.letWhy = why ? why[1] : null; postStart(); }
    else if (cur && /^Grips the rim/.test(msg)) cur.gripAt = r3(simTime);   // logged just before the release line (launchDunkPhys)
    else if (cur && cur.post && /^Lets go of the rim/.test(msg)) { const m = msg.match(/after (\\d+) ms \\(([^)]*)\\)/); if (cur.post.grip) { cur.post.grip.ms = m ? +m[1] : null; cur.post.grip.why = m ? m[2] : ''; } }
    else if (cur && /^Slam:/.test(msg)) { cur.slam = snap('slam'); }
    else if (cur && /^Gather (broken|stopped)/.test(msg)) cur = null;
  };
  const logs = () => window.__log.lines();
  // M43: transition plays. A possession that starts more than 14 m from the rim it attacks: for its first 3 s each defender's mode (stance
  // or running upright) and heading (toward their own rim, away, across, still), sampled every 3 steps; then whether a defender reached
  // the paint before or with the ball (until the ball gets there, the possession ends, or 10 s).
  const trans = []; let tr = null, nPoss = STATS.poss.length;
  // M47: once a defender is in the paint before the ball (the rim protected), what the ball handler does first: a shot (pull-up: a jumper
  // or set shot; at the rim: a dunk or layup), a pass (the ball handler changes), or the possession ends; and whether he slowed (speed 1 s
  // later under 60% of the speed then).
  const prots = []; let prot = null;
  const protStep = () => {
    if (!prot) return;
    if (prot.v1 === null && simTime - prot.t >= 1) prot.v1 = Math.hypot(pl.vx, pl.vz);
    if (prot.first) { if (prot.v1 !== null) { prots.push(prot); prot = null; } return; }
    if (STATS.shots.length > prot.nShots) { const k = STATS.shots[STATS.shots.length - 1].kind; prot.first = k === 'dunk' || k === 'layup' ? 'went at the rim (' + k + ')' : 'pull-up (' + k + ')'; }
    else if (roles.pl !== prot.team || STATS.poss.length !== prot.nPoss) prot.first = 'possession over first';
    else if (CTX.att && CTX.att.id !== prot.att) prot.first = 'pass';
    if (prot.first && prot.v1 === null && roles.pl !== prot.team) { prot.v1 = -1; }
  };
  const inPaint = (x, z, H) => Math.abs(x - H.x) < 4.2 && Math.abs(z - H.z) < 2.45;
  const modeOf = p => p === CTX.dfn ? (def.stance === 'open' ? 'run' : 'stance') : (p.h && p.h.crouch > 0 ? 'stance' : 'run');
  const posOf = p => { if (p === CTX.dfn) { const t = defBody.translation(); return { x: t.x, z: t.z, vx: def.vx, vz: def.vz }; } return { x: p.h.x, z: p.h.z, vx: p.h.vx, vz: p.h.vz }; };
  const sampleTrans = () => {
    if (STATS.poss.length !== nPoss) { nPoss = STATS.poss.length; if (tr) { trans.push(tr); tr = null; }
      const H = attacks(roles.pl), b = ballBody.translation();
      if (rules.phase === 'live' && Math.hypot(b.x - H.x, b.z - H.z) > 14) tr = { t0: simTime, how: (STATS.poss[STATS.poss.length - 1] || {}).how || '', team: roles.pl, modes: {}, heads: {}, tBall: null, tDef: null, H: { x: H.x, z: H.z } }; }
    if (!tr) return;
    const H = tr.H, b = ballBody.translation(), dt = simTime - tr.t0;
    if (roles.pl !== tr.team || dt > 10) { trans.push(tr); tr = null; return; }
    const defs = players.filter(p => playerOn(p) && p.team !== tr.team && (p === CTX.dfn || p.h));
    if (dt <= 3) for (const p of defs) { const q = posOf(p), m = modeOf(p), v = Math.hypot(q.vx, q.vz), rx = H.x - q.x, rz = H.z - q.z, rl = Math.hypot(rx, rz) || 1, c = v > 0.5 ? (q.vx * rx + q.vz * rz) / (v * rl) : null;
      const hd = c === null ? 'still' : c > 0.5 ? 'toward rim' : c < -0.5 ? 'away' : 'across';
      tr.modes[m] = (tr.modes[m] || 0) + 1; tr.heads[hd] = (tr.heads[hd] || 0) + 1; }
    if (tr.tDef === null && defs.some(p => { const q = posOf(p); return inPaint(q.x, q.z, H); })) { tr.tDef = dt;
      if (tr.tBall === null && !prot) prot = { t: simTime, team: tr.team, att: CTX.att ? CTX.att.id : '', nShots: STATS.shots.length, nPoss: STATS.poss.length, v0: Math.hypot(pl.vx, pl.vz), v1: null, first: null }; }
    if (tr.tBall === null && inPaint(b.x, b.z, H)) { tr.tBall = dt; trans.push(tr); tr = null; }
  };
  // M77: sprints, counted the same way with fatigue on or off: a player's speed going over their own jog speed + 0.15 m/s (src/fatigue.js's
  // sprint), sampled every step this loop takes (3 or 1 physics steps), one sprint per rising edge, every seat on the floor
  // M79: the same count by seat kind (sprK), and the sprints that drain (drK: the sprint choice on and faster than the jog, src/fatigue.js
  // F.spr; fatigue on only), rising edges, by the seat the player holds at that moment
  const sprintOn = {}, drOn = {}, sprK = {}, drK = {}; let sprints = 0;
  const seatKind = p => p === CTX.att ? 'ball handler' : p === CTX.dfn ? 'on-ball defender' : p === CTX.help ? 'help' : p === CTX.off ? 'off-ball' : 'extra';
  const sprintSample = () => { if (typeof fatMotion !== 'function') return; for (const p of players) { if (!playerOn(p)) { sprintOn[p.id] = false; drOn[p.id] = false; continue; }
    const m = fatMotion(p); if (!m) continue; const on = Math.hypot(m.vx, m.vz) > fatJogOf(p) + 0.15, k = seatKind(p); if (on && !sprintOn[p.id]) { sprints++; sprK[k] = (sprK[k] || 0) + 1; } sprintOn[p.id] = on;
    const dn = fatigueOn() && !!(p.fat && p.fat.spr); if (dn && !drOn[p.id]) drK[k] = (drK[k] || 0) + 1; drOn[p.id] = dn; } };
  const fatNow = p => (typeof fatigueOn === 'function' && fatigueOn() && p && p.fat) ? [r3(p.fat.s), r3(p.fat.c)] : null;
  while (rules.phase !== 'over' && simTime < 2400) {
    if (cur && cur.post && !cur.post.done) { D.play(1, pad); postStep(); } else { D.play(3, pad); netSample(); sampleTrans(); protStep(); }
    sprintSample();
    if (cur) {
      // did a defender jump or reach while the dunk was on (gather to the roll, and the slam; M50: not after it, while the rim decides)
      if (!(cur.roll && (cur.slam || simTime - cur.roll.t > 0.4))) {
      if (!def.grounded || def.jumpAt >= 0) cur.tried[CTX.dfn.id] = cur.tried[CTX.dfn.id] || { jump: r3(simTime) };
      if (reaches.def && reaches.def.w > 0.01) cur.tried[CTX.dfn.id] = cur.tried[CTX.dfn.id] || { reach: r3(simTime), kind: reaches.def.kind };
      for (const p of players) if (playerOn(p) && p.team !== CTX.att.team && (p.role === 'help' || p.role === 'spot') && p.h.jy > 0.02) cur.tried[p.id] = cur.tried[p.id] || { jump: r3(simTime) };
      }
      if (cur.roll && (cur.slam || simTime - cur.roll.t > 0.4) && (!cur.phys || cur.result || simTime - cur.roll.t > 4) && (!cur.post || cur.post.done)) {
        const t0 = cur.gather.t; cur.defLog = logs().filter(l => parseFloat(l) >= t0 - 0.05 && parseFloat(l) <= simTime && /DEFEND|BOT .*(def|Home bot:|Opponent:)|HELP/.test(l)).map(l => l.replace(/^\\s*[\\d.]+s /, '').replace(/\\s+/g, ' ')).slice(0, 12);
        // was there a pass caught in this possession before the gather
        cur.passes = logs().filter(l => parseFloat(l) >= (cur.possT || 0) && parseFloat(l) <= t0 && /caught it at/.test(l)).length;
        dunks.push(cur); cur = null;
      }
    }
  }
  if (tr) trans.push(tr);
  if (prot) prots.push(prot);
  const byKind = {}; for (const c of STATS.shots) { const k = byKind[c.kind] = byKind[c.kind] || [0, 0]; k[0]++; if (c.made) k[1]++; }
  // M77: every seat at the final horn: its bot's IQ, bar and maximum
  const fatEnd = players.filter(p => playerOn(p)).map(p => ({ id: p.id, kind: seatKind(p), iq: p.bot && p.bot.iq ? p.bot.iq.overall : null, fat: fatNow(p) }));
  return JSON.stringify({ over: rules.phase === 'over', score: [rules.box.home.pts, rules.box.away.pts], dunks, trans, prots, netTakes, byKind, sprints, sprK, drK, poss: STATS.poss.length, mins: r3(simTime / 60), clockMin: P.gameMinutes, fatEnd });
})()`;

const groupOf = d => { const at = d.slam || d.roll, reach = at.defs.some(x => x.reach), tried = Object.keys(d.tried).length > 0;
  return tried ? 'c' : reach ? 'b' : 'a'; };

(async () => {
  TS.print(RUN);
  const FROM = arg('--from', null);   // --from FILE.json: report again from a saved run, no games played
  const games = FROM ? JSON.parse(fs.readFileSync(FROM, 'utf8')).games : [];
  if (!FROM) for (const size of SIZES) for (let seed = S0; seed <= S1; seed++) {
    const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    const o = JSON.parse(g.run(GAME(size)));
    games.push({ size, seed, ...o });
    console.error(size + 'v' + size + ' seed ' + seed + ': ' + o.dunks.length + ' dunks, ' + o.score.join('-'));
  }
  const L = [];
  for (const size of SIZES) {
    const D = games.filter(g => g.size === size).flatMap(g => g.dunks.map(d => ({ seed: g.seed, ...d })));
    const made = d => d.result === 'MAKE';
    L.push('', '## ' + size + 'v' + size + ': ' + D.length + ' dunks, made ' + (100 * D.filter(made).length / D.length).toFixed(1) + '%', '',
      '| Group | Dunks | Share | Made | Mean contest | Mean make chance |', '|---|---|---|---|---|---|');
    const names = { a: '(a) no defender could reach the ball', b: '(b) a defender could have reached it, nobody tried', c: '(c) a defender jumped or reached' };
    for (const k of ['a', 'b', 'c']) { const G = D.filter(d => groupOf(d) === k), n = G.length;
      L.push('| ' + names[k] + ' | ' + n + (n < 30 ? ' (under 30)' : '') + ' | ' + (100 * n / D.length).toFixed(1) + '% | ' + (n ? (100 * G.filter(made).length / n).toFixed(1) + '%' : '-') + ' | ' + (n ? (G.reduce((s, d) => s + d.contest, 0) / n).toFixed(2) : '-') + ' | ' + (n ? (100 * G.reduce((s, d) => s + (d.p || 0), 0) / n).toFixed(1) + '%' : '-') + ' |'); }
    // M50 (dunkPhysics): no roll, the rim decided. Every miss by cause: the hand let the ball go short of the rim (more than the rim's radius
    // plus the ball's from the rim's centre on the floor, or below the rim), or off the rim / board (the rest), and whether contact with
    // the dunker began on the way up (take-off to the release).
    // M53: balls taken out of a net (all shots, the whole game) and every shot kind's attempts and makes (STATS.shots)
    const G = games.filter(g => g.size === size), NT = G.flatMap(g => (g.netTakes || []).filter(x => x.above).map(x => x.how.replace(/[\d.]+/g, '#'))), NB = G.flatMap(g => (g.netTakes || []).filter(x => !x.above));
    const BK = {}; for (const g of G) for (const [k, v] of Object.entries(g.byKind || {})) { BK[k] = BK[k] || [0, 0]; BK[k][0] += v[0]; BK[k][1] += v[1]; }
    L.push('', 'Balls taken out of a net after going down through the ring (every shot, M53): ' + NT.length + (NT.length ? ' (' + Object.entries(NT.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {})).map(([k, v]) => k + ' ' + v).join('; ') + ')' : '') +
      '; taken from inside a net it had not come down through (got in from below): ' + NB.length + (NB.length ? ' (at ' + G.flatMap(g => (g.netTakes || []).filter(x => !x.above).map(x => 'seed ' + g.seed + ' ' + x.t + ' s')).join(', ') + ')' : ''),
      'Shots by kind, made / attempts: ' + Object.entries(BK).sort().map(([k, v]) => k + ' ' + v[1] + '/' + v[0] + ' (' + (100 * v[1] / v[0]).toFixed(1) + '%)').join(', '));
    const PH = D.filter(d => d.phys);
    if (PH.length) {
      const miss = PH.filter(d => d.result !== 'MAKE'), shortOf = d => d.letGo && d.letGo[0] > 0.225 + 0.12;   // M54: let go further from the rim's centre than its radius plus the ball's (on the floor)
      L.push('', 'Dunks by physics (no roll): ' + PH.length + ', made ' + (100 * PH.filter(made).length / PH.length).toFixed(1) + '%; misses ' + miss.length + ': hand let it go short of the rim ' + miss.filter(shortOf).length +
        ', off the rim or board ' + miss.filter(d => !shortOf(d) && d.result === 'MISS').length + ', no result in 4 s ' + miss.filter(d => d.result !== 'MISS').length + '; contact on the way up in ' + miss.filter(d => d.contactUp).length + ' of the misses (' + PH.filter(d => d.contactUp).length + ' of all, made ' + PH.filter(d => d.contactUp && made(d)).length + ')' +
        '; misses that went down through the ring first (the scorer saw the crossing) and were then taken out of the net: ' + miss.filter(d => d.crossed).length + ' (' + Object.entries(miss.filter(d => d.crossed).reduce((o, d) => (o[d.why || '?'] = (o[d.why || '?'] || 0) + 1, o), {})).map(([k, v]) => k + ' ' + v).join(', ') + '); made with those counted: ' + (100 * PH.filter(d => made(d) || d.crossed).length / PH.length).toFixed(1) + '%' +
        '; how the misses ended: ' + Object.entries(miss.reduce((o, d) => (o[d.how || '?'] = (o[d.how || '?'] || 0) + 1, o), {})).map(([k, v]) => k + ' ' + v).join(', '));
      const PO = PH.filter(d => d.post && d.post.done);
      if (PO.length) { const q = (a, f) => { a = [...a].sort((x, y) => x - y); return a.length ? a[Math.floor(f * (a.length - 1))] : NaN; }, G = PO.filter(d => d.post.grip), C = {};
        for (const d of PO) for (const [k, v] of Object.entries(d.post.coll)) { C[k] = C[k] || { dunks: 0, steps: 0 }; C[k].dunks++; C[k].steps += v; }
        L.push('After the release (M55), ' + PO.length + ' dunks to the landing: horizontal speed at the release median ' + q(PO.map(d => d.post.vRelH), 0.5).toFixed(1) + ' m/s (max ' + Math.max(...PO.map(d => d.post.vRelH)).toFixed(1) + '), at the landing median ' + q(PO.map(d => d.post.vLandH), 0.5).toFixed(1) + ' (max ' + Math.max(...PO.map(d => d.post.vLandH)).toFixed(1) + '); landed past the rim centre (along the run-in) median ' + q(PO.map(d => d.post.past), 0.5).toFixed(2) + ' m (' + Math.min(...PO.map(d => d.post.past)).toFixed(2) + ' to ' + Math.max(...PO.map(d => d.post.past)).toFixed(2) + ')' +
          '; grips ' + G.length + ' (held median ' + q(G.filter(d => d.post.grip.ms != null).map(d => d.post.grip.ms), 0.5) + ' ms; let go: ' + Object.entries(G.reduce((o, d) => (o[d.post.grip.why || '?'] = (o[d.post.grip.why || '?'] || 0) + 1, o), {})).map(([a, b]) => a + ' ' + b).join(', ') + ')' +
          '; collisions after the release: ' + (Object.entries(C).map(([k, v]) => k + ' in ' + v.dunks + ' dunks (' + v.steps + ' steps)').join(', ') || 'none') +
          '; steps with the body inside the rim, board, post, arm or base: ' + PO.reduce((a, d) => a + d.post.inside, 0) + ' (' + Object.entries(PO.reduce((o, d) => { for (const [k, v] of Object.entries(d.post.insideWhat)) o[k] = (o[k] || 0) + v; return o; }, {})).map(([k, v]) => k + ' ' + v).join(', ') + ')' +
          '; horizontal speed changes over 0.05 m/s in a step not explained by a collision, the grip or body contact: ' + PO.reduce((a, d) => a + d.post.unexpl, 0) + ' steps in ' + PO.filter(d => d.post.unexpl).length + ' dunks (largest ' + Math.max(0, ...PO.map(d => d.post.maxUnexpl)).toFixed(2) + ' m/s)'); }
      const lg = PH.filter(d => d.letGo).map(d => d.letGo);
      if (lg.length) { const q = (a, f) => { a = [...a].sort((x, y) => x - y); return a[Math.floor(f * (a.length - 1))]; };
        for (const [k, G] of [['open (a)', PH.filter(d => groupOf(d) === 'a')], ['contested (b, c)', PH.filter(d => groupOf(d) !== 'a')]]) { const g = G.filter(d => d.letGo);
          if (g.length) L.push('Release, ' + k + ', ' + g.length + ' dunks: down speed median ' + (-q(g.map(d => d.letGo[3]), 0.5)).toFixed(1) + ' m/s (range ' + (-Math.max(...g.map(d => d.letGo[3]))).toFixed(1) + ' to ' + (-Math.min(...g.map(d => d.letGo[3]))).toFixed(1) + '), total median ' + q(g.map(d => d.letGo[2]), 0.5).toFixed(1) + ' (' + Math.min(...g.map(d => d.letGo[2])).toFixed(1) + ' to ' + Math.max(...g.map(d => d.letGo[2])).toFixed(1) + '), hand over the last 0.1 s median ' + q(g.filter(d => d.handV != null).map(d => d.handV), 0.5).toFixed(1) + ' m/s; why let go: ' + Object.entries(g.reduce((o, d) => (o[d.letWhy || '?'] = (o[d.letWhy || '?'] || 0) + 1, o), {})).map(([a, b]) => a + ' ' + b).join(', ')); }
        L.push('Let go: from the rim centre median ' + q(lg.map(x => x[0]), 0.5).toFixed(2) + ' m (90th ' + q(lg.map(x => x[0]), 0.9).toFixed(2) + '), height against the rim median ' + q(lg.map(x => x[1]), 0.5).toFixed(2) + ' m, speed median ' + q(lg.map(x => x[2]), 0.5).toFixed(1) + ' m/s, vertical median ' + q(lg.map(x => x[3]), 0.5).toFixed(1) + ' m/s.'); }
    }
    // (a): how the attacker got there
    const A = D.filter(d => groupOf(d) === 'a'), how = {};
    for (const d of A) {
      const start = /made basket|made free throw/.test(d.poss) ? 'after a make' : /rebound/.test(d.poss) ? 'after a rebound' : /steal/.test(d.poss) ? 'after a steal' : /out of bounds|violation/.test(d.poss) ? 'after a turnover' : 'other';
      const dfn = d.gather.defs.find(x => x.role === 'dfn'), beaten = dfn && !dfn.between ? 'on-ball defender not between the ball and the rim at the gather' : 'on-ball defender between';
      const k = start + '; ' + (d.passes ? 'a pass caught before the gather' : 'no pass') + '; ' + beaten; how[k] = (how[k] || 0) + 1;
    }
    L.push('', 'Group (a), how the attacker got there (start of the possession; a pass; the on-ball defender at the gather):', '', '| How | Dunks | Share of (a) |', '|---|---|---|');
    for (const [k, v] of Object.entries(how).sort((p, q) => q[1] - p[1])) L.push('| ' + k + ' | ' + v + ' | ' + (100 * v / A.length).toFixed(1) + '% |');
    const nearest = A.map(d => Math.min(...(d.slam || d.roll).defs.map(x => x.dBall)));
    nearest.sort((p, q) => p - q);
    // first to the rim: the ball was closer to the rim at the gather than every defender; time from the start of the possession
    const first = A.filter(d => d.gather.defs.every(x => x.dRim > d.gather.rimDist)).length, tg = A.filter(d => d.possT != null).map(d => d.gather.t - d.possT).sort((p, q) => p - q);
    L.push('', 'Group (a): ball closer to the rim than every defender at the gather in ' + first + ' of ' + A.length + ' (' + (100 * first / (A.length || 1)).toFixed(1) + '%)' + (tg.length ? '; time from the start of the possession to the gather: median ' + tg[Math.floor(tg.length / 2)].toFixed(2) + ' s, quartiles ' + tg[Math.floor(tg.length / 4)].toFixed(2) + ' / ' + tg[Math.floor(3 * tg.length / 4)].toFixed(2) + ' s.' : '.'));
    if (nearest.length) L.push('', 'Group (a), nearest defender to the ball at the slam: median ' + nearest[Math.floor(nearest.length / 2)].toFixed(2) + ' m.');
    // (b): who could have reached, and what they were doing
    const B = D.filter(d => groupOf(d) === 'b'), who = {}, doing = {};
    for (const d of B) {
      for (const x of (d.slam || d.roll).defs.filter(x => x.reach)) who[x.role] = (who[x.role] || 0) + 1;
      const lines = d.defLog.length ? d.defLog : ['(no defender log line)'];
      for (const l of new Set(lines.map(l => l.replace(/[\d.]+/g, '#')))) doing[l] = (doing[l] || 0) + 1;
    }
    L.push('', 'Group (b), the roles of the defenders who could have reached it: ' + JSON.stringify(who) + '. Log lines between the gather and the roll (numbers as #), in how many (b) dunks:', '', '| Line | Dunks |', '|---|---|');
    for (const [k, v] of Object.entries(doing).sort((p, q) => q[1] - p[1]).slice(0, 12)) L.push('| ' + k.replace(/\|/g, '/') + ' | ' + v + ' |');
    // M66: the jump each dunk took as a share of the dunker's full one, and the palm over the rim at the top (where the swing starts: the
    // ball's height then plus 0.7 of its radius, as finishInReach holds it); the open ones (a) made
    { const J = D.filter(d => d.jump), q = (a, f) => { a = [...a].sort((x, y) => x - y); return a.length ? a[Math.floor(f * (a.length - 1))] : NaN; }, sh = d => d.jump.vert / d.jump.full, got = {}, A = D.filter(d => groupOf(d) === 'a'), PO = J.filter(d => d.handOff);
      for (const d of J) { const k = d.jump.got || 'not asked (switch off)'; got[k] = (got[k] || 0) + 1; }
      L.push('', 'Jump (M66), ' + J.length + ' dunks with a take-off window (' + (D.length - J.length) + ' without): share of the full jump median ' + q(J.map(sh), 0.5).toFixed(2) + ', 10th percentile ' + q(J.map(sh), 0.1).toFixed(2) + ', lowest ' + q(J.map(sh), 0).toFixed(2) + '; rise median ' + q(J.map(d => d.jump.vert), 0.5).toFixed(2) + ' m; palm over the rim at the top median ' + q(PO.map(d => d.handOff[1] + 0.084), 0.5).toFixed(2) + ' m (10th to 90th ' + q(PO.map(d => d.handOff[1] + 0.084), 0.1).toFixed(2) + ' to ' + q(PO.map(d => d.handOff[1] + 0.084), 0.9).toFixed(2) +
        '); at or under the leeway (0.90 of full or less) ' + J.filter(d => sh(d) <= 0.9 + 1e-9).length + '; in from the far edge (within 0.1 m of it) ' + J.filter(d => d.jump.d > d.jump.far - 0.1).length + '; carried at under 0.6 of the run ' + J.filter(d => d.jump.carry < 0.6 * d.jump.run).length + '; how it was chosen: ' + Object.entries(got).map(([k, n]) => k + ' ' + n).join(', ') + '; open (a) made ' + A.filter(made).length + ' of ' + A.length + '.'); }
    // (c)
    const C = D.filter(d => groupOf(d) === 'c'), triedBy = {};
    for (const d of C) for (const [id, w] of Object.entries(d.tried)) { const k = (w.jump !== undefined ? 'jump' : 'reach ' + w.kind); triedBy[k] = (triedBy[k] || 0) + 1; }
    L.push('', 'Group (c), what they tried: ' + JSON.stringify(triedBy) + '.');
    // M43: transition plays
    const T = games.filter(g => g.size === size).flatMap(g => g.trans || []);
    if (T.length) {
      const sum = k => { const o = {}; for (const t of T) for (const [a, n] of Object.entries(t[k])) o[a] = (o[a] || 0) + n; const tot = Object.values(o).reduce((x, y) => x + y, 0) || 1; return Object.entries(o).sort((x, y) => y[1] - x[1]).map(([a, n]) => a + ' ' + (100 * n / tot).toFixed(1) + '%').join(', '); };
      const reached = T.filter(t => t.tBall !== null), first = reached.filter(t => t.tDef !== null && t.tDef <= t.tBall + 1e-6);
      L.push('', 'Transition plays (a possession starting over 14 m from its rim): ' + T.length + ', dunks per game ' + (D.length / games.filter(g => g.size === size).length).toFixed(1) + '.',
        'Defenders in the first 3 s (samples): mode ' + sum('modes') + '; heading ' + sum('heads') + '.',
        'The ball reached the paint in ' + reached.length + '; a defender was in the paint before or with it in ' + first.length + ' (' + (100 * first.length / (reached.length || 1)).toFixed(1) + '%).');
      const PR = games.filter(g => g.size === size).flatMap(g => g.prots || []);
      if (PR.length) { const by = {}; for (const q of PR) by[q.first || 'nothing yet'] = (by[q.first || 'nothing yet'] || 0) + 1;
        const slowed = PR.filter(q => q.v1 !== null && q.v1 >= 0 && q.v0 > 1 && q.v1 < 0.6 * q.v0).length;
        L.push('Rim protected first (a defender in the paint before the ball): ' + PR.length + '. The ball handler\'s first action: ' + Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n + ' (' + (100 * n / PR.length).toFixed(1) + '%)').join(', ') + '; slowed to under 60% within 1 s: ' + slowed + ' (' + (100 * slowed / PR.length).toFixed(1) + '%).'); } }
    // M77 fatigue (src/fatigue.js): the counts M77's pass line 3 asks for, the same way with fatigueOn on or off
    { const GS = games.filter(g => g.size === size), n = GS.length || 1, att = GS.reduce((t, g) => t + Object.values(g.byKind || {}).reduce((a, v) => a + v[0], 0), 0),
        dk = GS.reduce((t, g) => t + ((g.byKind || {}).dunk || [0])[0], 0), sp = GS.reduce((t, g) => t + (g.sprints || 0), 0), po = GS.reduce((t, g) => t + (g.poss || 0), 0),
        pts = GS.reduce((t, g) => t + g.score[0] + g.score[1], 0), cm = GS.reduce((t, g) => t + (g.clockMin || 10), 0);
      const med = a => { if (!a.length) return '-'; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1].toFixed(2); };
      const FD = D.filter(d => d.fat), byIq = {};
      for (const g of GS) for (const e of g.fatEnd || []) if (e.fat) { const k = e.iq == null ? 'seat with no Bot (5v5 extra seats)' : 'IQ ' + (Math.floor(e.iq / 10) * 10) + 's'; (byIq[k] = byIq[k] || []).push(e.fat[1]); }
      L.push('', 'Fatigue (M77): dunks a game ' + (D.length / n).toFixed(1) + '; dunk share of attempts ' + (100 * dk / (att || 1)).toFixed(1) + '% (' + dk + ' of ' + att + ' field-goal attempts); sprints a possession ' + (sp / (po || 1)).toFixed(2) + ' (' + sp + ' sprints, ' + po + ' possessions, every seat); points a clock minute ' + (pts / cm).toFixed(2) + ' (' + pts + ' points, ' + cm + ' clock minutes)' +
        (FD.length ? '; at each dunk (median of ' + FD.length + '): bar ' + med(FD.map(d => d.fat[0])) + ', maximum ' + med(FD.map(d => d.fat[1])) : '; bar and maximum: fatigue off') +
        (Object.keys(byIq).length ? '; maximum at the final horn by bot IQ (median, seats): ' + Object.entries(byIq).sort().map(([k, v]) => k + ' ' + med(v) + ' (' + v.length + ', lowest ' + Math.min(...v).toFixed(2) + ')').join(', ') : '') + '.');
      // M79: by seat kind (the seat held at that moment): sprints a possession (faster than the jog, as above), the sprints that drained
      // (the sprint choice on: R2 or a bot's choice), and the maximum at the final horn (median)
      const KS = ['ball handler', 'on-ball defender', 'help', 'off-ball', 'extra'], sum = key => { const o = {}; for (const g of GS) for (const [k, v] of Object.entries(g[key] || {})) o[k] = (o[k] || 0) + v; return o; };
      const SK = sum('sprK'), DK = sum('drK'), byK = {}; for (const g of GS) for (const e of g.fatEnd || []) if (e.fat && e.kind) (byK[e.kind] = byK[e.kind] || []).push(e.fat[1]);
      L.push('By seat kind (M79): ' + KS.filter(k => SK[k] || DK[k] || byK[k]).map(k => k + ': runs over the jog a possession ' + ((SK[k] || 0) / (po || 1)).toFixed(2) + ', drained sprints a possession ' + (fatigueOn0(GS) ? ((DK[k] || 0) / (po || 1)).toFixed(2) : '-') + ', maximum at the horn ' + (byK[k] ? med(byK[k]) : '-')).join('; ') + '.'); }
  }
  const text = L.join('\n');
  console.log(text);
  if (OUT && !FROM) fs.writeFileSync(OUT, JSON.stringify({ games, text }, null, 1) + '\n');
})().catch(e => { console.error(e); process.exit(1); });
