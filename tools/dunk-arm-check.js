// dunk-arm-check.js: every dunk in full-court bot games, frame by drawn frame from the gather to the end of the hang: how far the drawn
// dunking arm stretches, whether contact moved the dunker after take-off, and whether the ball stays on the drawn palm (M49, measure only).
//
//   node tools/dunk-arm-check.js [--sizes 2,5] [--seeds 1-5] [--out FILE.json] [--compare DUNKCHECK.json] [--judge]
//   node tools/dunk-arm-check.js --sheet FILE.json DIR   (contact sheets, SVG, of the three worst dunks for (a), (b) and (c) of a saved run)
//
// The games are tools/dunk-check.js's (the /test/ list from test-settings.json, Watch bots, full court, 10-minute clock, window.__demo.play),
// stepped two physics steps at a time. After every two steps the frame loop's drawing runs as src/loop.js frame() does it (renderState,
// the hand marker, drawFinishArm, drawSkeletons: 60 drawn frames a second), so the skeleton measured is the one a person sees. Nothing in
// src/ changes: skelPose and skelDraw are wrapped here to read the dunker's pose (the figure drawn for `you`, the ball handler's seat).
// The drawing must not change the game: the score and dunk count of every game are printed beside tools/dunk-check.js's (pass --compare
// FILE.json, a dunk-check --out of the same games) and must be equal.
//
// PER DRAWN FRAME, for the hand that holds the ball (the skeleton's marked hand; in the hang, the hand nearest the marker):
//   (a) ARM: the palm's distance from the shoulder's place on the chest (S0, skelPose's shoulder before its "shrug", read by recomputing
//       it from the drawn chest: see shoulderRest), against the arm's own length k.reach (src/skeleton.js skelBuild, or sbSkel for the
//       planted body: "shoulder to palm centre, the game's arm length", the bones plus the shrug allowance). Also: how far the drawn
//       shoulder left its place (|S - S0|), and how far the point the game sends the hand to (the target) is past the arm.
//   (b) CONTACT: after take-off, the body's distance on the floor from the path planned at take-off (takeoff + direction x carry x t,
//       src/finishing.js beginFinish), and whether a contact pair with the dunker was live (src/contact.js contact.pairs).
//   (c) BALL: the gap between the drawn ball's surface and the drawn palm (centre distance less the ball's radius) while the move says the
//       hand holds it (the gather, and the dunk until its release mark).
// PHASES: gather (pl.finGather), rise (in the air, the hand still mostly at the hold: the move's track wh < 0.5), reach over the rim
// (wh >= 0.5, until the roll), slam (the roll made: pd.slam, the ball taken from where the hand topped out to the release point, as long as
// it actually runs), hang (after the release: on the rim, or falling after a miss).
// --judge: the judge for (c) and (a): a standing open dunk with no defender (must read 0), and the same with the arm bones cut to 0.5 x
// (a known bad case: must read high).
'use strict';
const fs = require('fs');
const { createContext } = require('../sim/context');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZES = arg('--sizes', '2,5').split(',').map(Number), [S0, S1] = arg('--seeds', '1-5').split('-').map(Number), OUT = arg('--out', null);
const TS = require('./test-settings'), RUN = TS.fromArgs(args), SET = RUN.settings;
const KEEP = 4;   // per game: the dunks with the largest arm excess and the largest contact push keep every frame's joints (for the sheets)

// The measuring code, run inside the game's context. Defines MEAS (the wrappers, the per-frame reading) and returns nothing.
const MEASURE = (armScale) => `(() => {
  const r3 = v => Math.round(v * 1000) / 1000, V = p => ({ x: p.x, y: p.y, z: p.z }), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  ${armScale !== 1 ? `{ const sb = skelBuild; skelBuild = (H, W) => { const k = sb(H, W); return Object.assign({}, k, { upper: k.upper * ${armScale}, fore: k.fore * ${armScale}, hand: k.hand * ${armScale}, reach: k.reach * ${armScale} }); };
    if (typeof sbSkel === 'function') { const ss = sbSkel; sbSkel = (H, W) => { const k = ss(H, W); return Object.assign({}, k, { upper: k.upper * ${armScale}, fore: k.fore * ${armScale}, hand: k.hand * ${armScale}, reach: k.reach * ${armScale} }); }; } }` : ''}
  const M = globalThis.MEAS = { last: null, you: null };
  const sp = skelPose; skelPose = f => { const o = sp(f); M.last = { f, o }; return o; };
  const sd = skelDraw; skelDraw = (r, pose) => { if (r === skel.you && M.last && M.last.o === pose) M.you = M.last; return sd(r, pose); };
  const H2 = 2;
  M.draw = () => {   // src/loop.js frame(), the drawing part (a = 1: the state after the last step)
    M.you = null;
    const rs = renderState(1, H2 / P.hz), bp = V(rs.bp), pp = rs.pp;
    let hp = playerHandPos(pp, player.rotation.y, bp);
    if (!ctl.pending) hp = reachHandMarker('you', hp);
    handMesh.position.set(hp.x, hp.y, hp.z);
    drawFinishArm(pp, player.rotation.y, hp);
    drawSkeletons(pp, player.rotation.y);
    M.bp = bp; M.hp = V(hp);
  };
  // the shoulder's place on the chest before the shrug (S0 = chest + the chest's right x side x shHalf in skelPose): skelPose is run a second
  // time on the same frame input with no hand targets and no animated hand (the rest pose, well inside the arm: no shrug), and nothing
  // carried between frames (no slew, no elbow swivel memory), so its shoulders are the places on the chest. Only read; nothing is kept.
  M.rest = f => { const A = Object.assign({}, f.anim || {}); delete A.handL; delete A.handR; return sp(Object.assign({}, f, { hands: { L: null, R: null }, swv: null, anim: A })).J; };
  M.read = () => {
    const y = M.you; if (!y) return null;
    const { f, o } = y, J = o.J, k = o.k, hs = f.hands || {};
    let side = hs.mark || null;
    if (!side) { const a = hs.L ? dist(hs.L, M.hp) : 9, b = hs.R ? dist(hs.R, M.hp) : 9; side = a <= b ? (hs.L ? 'L' : null) : (hs.R ? 'R' : null); }
    if (!side) side = dist(J.palmL, M.hp) < dist(J.palmR, M.hp) ? 'L' : 'R';
    const R = M.rest(f), S0 = R['sh' + side], S = J['sh' + side], palm = J['palm' + side], T = hs[side] ? V(hs[side]) : null;
    return { side, k: { reach: k.reach, bones: k.upper + k.fore + k.hand * 0.5, H: f.H, W: f.W }, S0: V(S0), S: V(S), palm: V(palm), T, ball: M.bp,
      armL: dist(palm, S0), shOut: dist(S, S0), tL: T ? dist(T, S0) : null, J };
  };
})()`;

const GAME = (size) => `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  __reseed();
  ${MEASURE(1)}
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, M = MEAS;
  const r3 = v => Math.round(v * 1000) / 1000, r1 = v => Math.round(v * 10) / 10;
  const dunks = []; let cur = null, hangLeft = 0;
  const orig = bugLogTap;
  bugLogTap = (tag, msg) => {
    orig(tag, msg);
    { const d = cur || dunks[dunks.length - 1]; if (d && d.phys && !d.result && (tag === 'MAKE' || tag === 'MISS')) d.result = tag; }
    if (cur && tag === 'PLAYER' && /^Blocked by wall/.test(msg)) (cur.blocked = cur.blocked || []).push(r3(simTime));
    if (cur && tag === 'CONTACT') (cur.contactLog = cur.contactLog || []).push(r3(simTime) + ' ' + msg);
    if (tag !== 'FINISH') return;
    if (/^Gather for a dunk/.test(msg)) cur = { t0: r3(simTime), att: CTX.att ? CTX.att.id : '', frames: [], result: null, contactAfter: false, plan: null };
    else if (cur && /^Dunk chance/.test(msg)) { const k = msg.match(/(MAKE|MISS|STUFF\\w*|BLOCK\\w*)/); cur.result = k ? k[1] : '?'; }
    else if (cur && /^Dunk release/.test(msg)) cur.phys = true;   // M50: the rim decides (the result is the MAKE or MISS line)
    else if (cur && /^Gather (broken|stopped)/.test(msg)) cur = null;
  };
  const youPair = () => { for (const kk in contact.pairs) { const c = contact.pairs[kk]; if (c.on && (c.a === 'you' || c.b === 'you')) return kk; } return null; };
  const close = () => { cur.t1 = r3(simTime); dunks.push(cur); cur = null; };
  while (rules.phase !== 'over' && simTime < 2400) {
    D.play(2, pad);
    M.draw();
    const pd = ctl.pending;
    if (!cur && pd && pd.finish === 'dunk' && !pd.__m49) cur = { t0: r3(simTime), att: CTX.att ? CTX.att.id : '', frames: [], result: null, contactAfter: false, plan: null, air: true };   // a dunk from the flight (M45): no gather line
    if (!cur) continue;
    if (pd && pd.finish && pd.finish !== 'dunk') { cur = null; continue; }   // the gather became a layup
    let phase, t = null;
    if (pd && pd.finish === 'dunk') {
      pd.__m49 = 1;
      if (!cur.plan) { const f = pd.plan, Hh = attacks(roles.pl); cur.plan = { start: pd.start, x: f.takeoff.x, z: f.takeoff.z, ux: f.ux, uz: f.uz, carry: f.carry, tA: f.tA, d: f.d, vert: f.vert, T: [r3(pd.T.x), r3(pd.T.y), r3(pd.T.z)], rim: [r3(Hh.x), r3(Hh.y), r3(Hh.z)] }; }
      t = simTime - pd.start;
      const tl = finishTimeline(pd);
      if (pd.slam) phase = 'slam';   // the slam as it actually runs (decideFinish: from where the hand topped out to the release point, pd.slam), not the planned one
      else if (!tl || t <= tl.top) phase = tl && moveAt(pd.move, 'wh', Math.min(1, t / tl.top)) >= 0.5 ? 'reach over the rim' : 'rise';
      else phase = 'reach over the rim';   // past the planned top, not yet decided (decideFinish runs when the carry reaches it)
      hangLeft = 0;
    } else if (pl.finGather) phase = 'gather';
    else if (cur.plan) {   // the dunk has let go: the hang (hanging on the rim), until the body is back on the floor or 1 s
      const lr = ctl.lastRelease;
      if (pl.grounded || !(lr && lr.finish) || simTime - cur.plan.start > 3) { close(); continue; }
      phase = 'hang'; t = simTime - cur.plan.start;
    } else { cur = null; continue; }
    const m = M.read(); if (!m) continue;
    const held = phase === 'gather' || ((phase === 'rise' || phase === 'reach over the rim' || phase === 'slam') && !!ctl.pending);
    const fr = { ph: phase, t: t === null ? null : r3(t), ex: r3(m.armL - m.k.reach), sh: r3(m.shOut), tx: m.tL === null ? null : r3(m.tL - m.k.reach), side: m.side };
    if (held) fr.bo = r3(Math.max(0, Math.hypot(m.ball.x - m.palm.x, m.ball.y - m.palm.y, m.ball.z - m.palm.z) - P.ballRadius));
    if (cur.plan && t !== null) {
      const kk = youPair(); if (kk) fr.c = kk;
      if (phase !== 'hang') {   // the take-off plan covers the flight to the release; in the hang the body is on the rim or falling, not on it
        const b = playerBody.translation(), px = cur.plan.x + cur.plan.ux * cur.plan.carry * t, pz = cur.plan.z + cur.plan.uz * cur.plan.carry * t;
        fr.dev = r3(Math.hypot(b.x - px, b.z - pz)); fr.v = [r3(pl.vx), r3(pl.vz)]; fr.pv = [r3(cur.plan.ux * cur.plan.carry), r3(cur.plan.uz * cur.plan.carry)]; fr.pos = [r3(b.x), r3(b.z)];
        if (kk) { const c = contact.pairs[kk]; fr.cv = [r3(c.v), r3(c.nx), r3(c.nz), c.a]; }
        if (def.on) { const q = defBody.translation(); fr.def = [r3(q.x), r3(q.z), r3(def.vx), r3(def.vz)]; }
        fr.near = players.filter(p => playerOn(p) && p !== CTX.att).map(p => { const q = p.body && p.body.translation ? p.body.translation() : null, h = p.h, x = q ? q.x : h ? h.x : null, z = q ? q.z : h ? h.z : null;
          return x === null ? null : [p.id, p.role, p.team === CTX.att.team ? 'mate' : 'opp', r3(Math.hypot(x - b.x, z - b.z)), p.col && p.col.isEnabled ? p.col.isEnabled() : null]; }).filter(n => n && n[3] < 1.2);
        if (cur.dev0 === undefined) cur.dev0 = fr.dev;   // where the body was against the plan on the first drawn frame of the flight
        if (kk) cur.contactAfter = true;
      } else if (kk) cur.contactHang = true;
    }
    fr.J = Object.fromEntries(['shL', 'shR', 'elbowL', 'elbowR', 'palmL', 'palmR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'pelvis', 'chest', 'neck'].filter(n => m.J[n]).map(n => [n, [r3(m.J[n].x), r3(m.J[n].y), r3(m.J[n].z)]]));
    fr.S0 = [r3(m.S0.x), r3(m.S0.y), r3(m.S0.z)]; fr.T = m.T ? [r3(m.T.x), r3(m.T.y), r3(m.T.z)] : null; fr.ball = [r3(m.ball.x), r3(m.ball.y), r3(m.ball.z)];
    fr.k = { reach: r3(m.k.reach), bones: r3(m.k.bones), H: m.k.H };
    fr.st = r3(simTime); if (pl.grounded) fr.gr = 1;
    { const Gs = reachShoulders(reachBody('you'))[m.side]; fr.gs = r3(Math.hypot(Gs.x - m.S0.x, Gs.y - m.S0.y, Gs.z - m.S0.z)); fr.gsy = r3(Gs.y - m.S0.y); }   // M59: the game's shoulder against the drawing's
    if (cur.plan) { const R = cur.plan.rim; fr.br = r3(Math.hypot(m.ball.x - R[0], m.ball.z - R[2])); fr.by = r3(m.ball.y - R[1]); { const b = playerBody.translation(); fr.bodyRim = r3(Math.hypot(b.x - R[0], b.z - R[2])); } }
    cur.frames.push(fr);
  }
  if (cur) close();
  // keep every frame's joints only for the worst dunks of this game; the rest keep their numbers
  const worstEx = d => Math.max(-9, ...d.frames.map(f => f.ex)), worstDev = d => Math.max(0, ...d.frames.filter(f => f.dev !== undefined).map(f => f.dev - (d.dev0 || 0))), worstBo = d => Math.max(0, ...d.frames.map(f => f.bo || 0));
  const keep = new Set([...[...dunks].sort((a, b) => worstEx(b) - worstEx(a)).slice(0, ${KEEP}), ...[...dunks].sort((a, b) => worstDev(b) - worstDev(a)).slice(0, ${KEEP}), ...[...dunks].sort((a, b) => worstBo(b) - worstBo(a)).slice(0, 2)]);
  for (const d of dunks) if (!keep.has(d)) { delete d.contactLog; for (const f of d.frames) { delete f.J; delete f.S0; delete f.T; delete f.ball; delete f.v; delete f.pv; delete f.pos; delete f.cv; delete f.def; delete f.near; } }
  return JSON.stringify({ over: rules.phase === 'over', score: [rules.box.home.pts, rules.box.away.pts], dunks });
})()`;

// THE JUDGE: a standing dunk under an open rim (free play, no defender, no teammate), 0.9 m in front, straight on, the arm as it is and
// with its bones cut to armScale. Returns the same per-frame readings.
const JUDGE = (armScale, build) => `(() => {
  ${TS.applyJs(SET)}
  ${MEASURE(armScale)}
  const M = MEAS, r3 = v => Math.round(v * 1000) / 1000;
  Object.assign(P, PLAYER_PRESETS['${build}']); setQuick(P.accel); applyPlayerSize(); defSetOn(false, true); mateSetOn(false);
  const Hf = HOOPS[0], dt = 1 / P.hz, out = [];
  const stickTo = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  let n = 0; const step = (x, y, sprint, edges) => { frameInput = { x, y, sprint, protect: false }; if (edges) Object.assign(handleInput, edges); stepPhysics(dt); readCur(); if (++n % 2 === 0) M.draw(); };
  const ox = -Hf.s, at = 0.9;
  playerBody.setTranslation({ x: Hf.x + ox * at, y: PLFEET, z: Hf.z }, true); pl.vx = pl.vz = pl.vy = 0;
  setState('free', 'reset'); placeBall(1.0, 1.0); const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true);
  for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(0, 0, false);
  const s2 = stickTo(Hf.x - p0.x, Hf.z - p0.z);
  stickShot.held = true; step(s2[0], s2[1], true, { stickShot: true }); stickShot.held = false;
  let start = null;
  for (let i = 0; i < 600; i++) {
    step(0, 0, true);
    if (n % 2) continue;
    const pd = ctl.pending, m = M.read(); if (!m) continue;
    if (pd && pd.finish && start === null) start = pd.start;
    let phase = pl.finGather ? 'gather' : pd && pd.finish ? 'air' : start !== null ? 'after' : 'before';
    if (phase === 'before') continue;
    const held = phase === 'gather' || (pd && pd.finish && simTime - pd.start <= moveMark(pd.move, 'release'));
    out.push({ mark: (M.you.f.hands || {}).mark || null, side: m.side, palm: [m.palm.x, m.palm.y, m.palm.z].map(r3), ball: [m.ball.x, m.ball.y, m.ball.z].map(r3), T: m.T && [m.T.x, m.T.y, m.T.z].map(r3), hp: [M.hp.x, M.hp.y, M.hp.z].map(r3), st: ctl.state, ph: phase, kind: pd && pd.finish, ex: r3(m.armL - m.k.reach), sh: r3(m.shOut), tx: m.tL === null ? null : r3(m.tL - m.k.reach), bo: held ? r3(Math.max(0, Math.hypot(m.ball.x - m.palm.x, m.ball.y - m.palm.y, m.ball.z - m.palm.z) - P.ballRadius)) : null });
    if (phase === 'after' && pl.grounded) break;
  }
  return JSON.stringify(out);
})()`;

const pct = (a, q) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1) + 0.5))]; };
const cm = v => (v * 100).toFixed(1);

// CONTACT SHEETS (--sheet FILE.json DIR): one row per worst dunk, 12 drawn frames evenly from the gather to the end, seen from the side of the
// take-off line (across: distance along the line, up: height). Bones (white), the shoulder's place on the chest (hollow, yellow), the ball
// (orange), the point the game sends the hand (red cross), the rim (grey bar at its height), and per tile: phase, time since take-off,
// palm past the arm (ex), ball off the palm (bo) and the body off the take-off plan (dev).
function sheets(file, dir) {
  const J = JSON.parse(fs.readFileSync(file, 'utf8')), TW = 150, TH = 190, N = 12, out = [];
  fs.mkdirSync(dir, { recursive: true });
  for (const size of [...new Set(J.games.map(g => g.size))]) {
    const D = J.games.filter(g => g.size === size).flatMap(g => g.dunks.map(d => ({ seed: g.seed, ...d }))).filter(d => d.frames.length && d.frames[0].J && d.plan);
    const push = d => Math.max(0, ...d.frames.filter(f => f.dev !== undefined).map(f => f.dev - (d.dev0 || 0)));
    const sets = { a: [...D].sort((x, y) => Math.max(...y.frames.map(f => f.ex)) - Math.max(...x.frames.map(f => f.ex))).slice(0, 3),
      b: [...D].sort((x, y) => push(y) - push(x)).slice(0, 3), c: [...D].sort((x, y) => Math.max(0, ...y.frames.map(f => f.bo || 0)) - Math.max(0, ...x.frames.map(f => f.bo || 0))).slice(0, 3) };
    for (const [k, rows] of Object.entries(sets)) {
      let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${N * TW}" height="${rows.length * (TH + 18)}" font-family="monospace" font-size="9"><rect width="100%" height="100%" fill="#111"/>`;
      rows.forEach((d, ri) => {
        const y0 = ri * (TH + 18), ux = d.plan.ux, uz = d.plan.uz, R = d.plan.rim, ox = d.plan.x, oz = d.plan.z;
        const fs2 = d.frames.filter(f => f.J), pick = Array.from({ length: N }, (_, i) => fs2[Math.round(i * (fs2.length - 1) / (N - 1))]);
        svg += `<text x="4" y="${y0 + 12}" fill="#ddd">${size}v${size} seed ${d.seed}, gather ${d.t0} s, ${d.result || '?'}, take-off ${d.plan.d.toFixed(2)} m out${d.contactAfter ? ', contact in the air' : ''}</text>`;
        pick.forEach((f, i) => {
          const x0 = i * TW, along = p => (p[0] - ox) * ux + (p[2] - oz) * uz, cx = q => x0 + 10 + (along(q) + 0.4) * 32, cy = yv => y0 + 18 + TH - 8 - yv * 45;
          svg += `<rect x="${x0 + 1}" y="${y0 + 16}" width="${TW - 2}" height="${TH}" fill="#1b1b1b"/>`;
          const rimA = along(R); svg += `<line x1="${x0 + 10 + (rimA - 0.23 + 0.4) * 32}" y1="${cy(R[1])}" x2="${x0 + 10 + (rimA + 0.23 + 0.4) * 32}" y2="${cy(R[1])}" stroke="#888" stroke-width="3"/>`;
          svg += `<line x1="${x0}" y1="${cy(0)}" x2="${x0 + TW}" y2="${cy(0)}" stroke="#444"/>`;
          const Jf = f.J, bone = (a, b, c) => { if (Jf[a] && Jf[b]) svg += `<line x1="${cx(Jf[a])}" y1="${cy(Jf[a][1])}" x2="${cx(Jf[b])}" y2="${cy(Jf[b][1])}" stroke="${c}" stroke-width="2"/>`; };
          for (const [a, b] of [['pelvis', 'chest'], ['chest', 'neck'], ['shL', 'shR'], ['hipL', 'hipR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR']]) bone(a, b, '#bbb');
          for (const sd of ['L', 'R']) { const c = sd === f.side ? '#fff' : '#777'; bone('sh' + sd, 'elbow' + sd, c); bone('elbow' + sd, 'palm' + sd, c); }
          if (f.S0) svg += `<circle cx="${cx(f.S0)}" cy="${cy(f.S0[1])}" r="3" fill="none" stroke="#fd0"/>`;
          if (f.ball) svg += `<circle cx="${cx(f.ball)}" cy="${cy(f.ball[1])}" r="${0.12 * 45}" fill="none" stroke="#f80" stroke-width="2"/>`;
          if (f.T) svg += `<path d="M${cx(f.T) - 3} ${cy(f.T[1]) - 3}l6 6m0 -6l-6 6" stroke="#f33" stroke-width="1.5"/>`;
          svg += `<text x="${x0 + 4}" y="${y0 + 28}" fill="#ccc">${f.ph}${f.t !== null ? ' ' + f.t.toFixed(2) + 's' : ''}</text>`;
          svg += `<text x="${x0 + 4}" y="${y0 + 39}" fill="${f.ex > 0.01 ? '#f66' : '#8a8'}">ex ${cm(f.ex)}</text><text x="${x0 + 60}" y="${y0 + 39}" fill="${(f.bo || 0) > 0.05 ? '#f66' : '#8a8'}">bo ${f.bo === undefined ? '-' : cm(f.bo)}</text>`;
          if (f.dev !== undefined) svg += `<text x="${x0 + 4}" y="${y0 + 50}" fill="${f.dev - (d.dev0 || 0) > 0.05 ? '#f66' : '#8a8'}">dev ${(f.dev - (d.dev0 || 0)).toFixed(2)}${f.c ? ' c' : ''}</text>`;
        });
      });
      svg += '</svg>';
      const name = `${dir}/dunk-arm-${size}v${size}-${k}.svg`; fs.writeFileSync(name, svg); out.push(name);
    }
  }
  console.log('Contact sheets: ' + out.join(', '));
}

(async () => {
  if (args.includes('--sheet')) { const i = args.indexOf('--sheet'); return sheets(args[i + 1], args[i + 2] || 'dunk-arm-sheets'); }
  TS.print(RUN);
  const L = [];
  if (args.includes('--judge')) {
    const JL = [];
    for (const build of ['big', 'unicorn']) for (const sc of [1, 0.5]) {
      const g = await createContext({ seed: 1, logMax: 1e5, settings: { rulesMode: 'off' } });
      const fr = JSON.parse(g.run(JUDGE(sc, build))); JL.push({ build, sc, fr });
      const held = fr.filter(f => f.bo !== null), air = fr.filter(f => f.ph === 'air');
      L.push(`judge ${build}, arm bones x${sc}: ${fr.length} drawn frames (${air.length} in the air, kind ${[...new Set(fr.map(f => f.kind).filter(Boolean))].join('/') || '-'}), ` +
        `ball off the palm while held: ${held.filter(f => f.bo > 0.05).length} of ${held.length} frames over 5 cm (max ${cm(Math.max(0, ...held.map(f => f.bo)))} cm); ` +
        `palm past the arm: ${fr.filter(f => f.ex > 0.01).length} frames over 1 cm (max ${cm(Math.max(...fr.map(f => f.ex)))} cm); target past the arm: max ${cm(Math.max(...fr.map(f => f.tx === null ? -9 : f.tx)))} cm`);
    }
    console.log(L.join('\n'));
    if (OUT) fs.writeFileSync(OUT, JSON.stringify(JL, null, 1));
    return;
  }
  const games = [];
  for (const size of SIZES) for (let seed = S0; seed <= S1; seed++) {
    const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    const o = JSON.parse(g.run(GAME(size)));
    games.push({ size, seed, ...o });
    console.error(size + 'v' + size + ' seed ' + seed + ': ' + o.dunks.length + ' dunks, ' + o.score.join('-'));
  }
  const CMP = arg('--compare', null);
  if (CMP) {
    const ref = JSON.parse(fs.readFileSync(CMP, 'utf8')).games;
    L.push('', '## Drawing changes nothing: score and dunk count against ' + CMP, '');
    for (const g of games) { const r = ref.find(x => x.size === g.size && x.seed === g.seed), mine = new Set(g.dunks.map(d => d.t0.toFixed(3))), miss = r ? r.dunks.filter(d => !mine.has(d.gather.t.toFixed(3))).length : -1;
      L.push(`${g.size}v${g.size} seed ${g.seed}: ${g.score.join('-')}, ${g.dunks.length} dunks; dunk-check ${r ? r.score.join('-') + ', ' + r.dunks.length + ' dunks, ' + miss + ' of its gathers not found here' : '-'}${r && r.score.join() === g.score.join() && miss === 0 ? ' (same game)' : ' (DIFFERENT)'}`); }
  }
  for (const size of SIZES) {
    const D = games.filter(g => g.size === size).flatMap(g => g.dunks.map(d => ({ seed: g.seed, size, ...d })));
    const F = D.flatMap(d => d.frames.map(f => ({ d, ...f })));
    L.push('', `## ${size}v${size}: ${D.length} dunks measured (${D.filter(d => d.air).length} from the flight), ${F.length} drawn frames`, '');
    // (a)
    const over = F.filter(f => f.ex > 0.01), dOver = new Set(over.map(f => f.d));
    const exs = over.map(f => f.ex);
    L.push(`(a) Palm further from the shoulder's place on the chest than the arm's own length (k.reach) by over 1 cm: ${over.length} of ${F.length} frames, ${dOver.size} of ${D.length} dunks;` +
      ` largest ${over.length ? cm(Math.max(...exs)) : '0'} cm, 95th percentile of those frames ${over.length ? cm(pct(exs, 0.95)) : '-'} cm, median ${over.length ? cm(pct(exs, 0.5)) : '-'} cm.`);
    const byPh = {}; for (const f of over) byPh[f.ph] = (byPh[f.ph] || 0) + 1;
    const allPh = {}; for (const f of F) allPh[f.ph] = (allPh[f.ph] || 0) + 1;
    L.push('    where: ' + Object.keys(allPh).map(p => `${p} ${byPh[p] || 0} of ${allPh[p]}`).join(', '));
    const shs = F.map(f => f.sh), tx = F.filter(f => f.tx !== null && f.tx > 0.01);
    L.push(`    the drawn shoulder off its place on the chest: max ${cm(Math.max(...shs))} cm, 95th percentile ${cm(pct(shs, 0.95))} cm; frames over 10 cm ${F.filter(f => f.sh > 0.1).length}`);
    L.push(`    the hand's target past the arm's length: ${tx.length} frames, ${new Set(tx.map(f => f.d)).size} dunks, max ${tx.length ? cm(Math.max(...tx.map(f => f.tx))) : '0'} cm` +
      ` (by phase: ${Object.entries(tx.reduce((o, f) => (o[f.ph] = (o[f.ph] || 0) + 1, o), {})).map(([p, n]) => p + ' ' + n).join(', ') || '-'})`);
    { const g = F.filter(f => f.ph === 'slam' && f.gr); L.push(`(a2) Slam frames with the dunker's feet already down (the ball still in the hand): ${g.length}, in ${new Set(g.map(f => f.d)).size} dunks; ball off the palm over 5 cm in the slam: ${F.filter(f => f.ph === 'slam' && f.bo > 0.05).length} frames`); }
    // (b) the body's distance from the take-off plan, from take-off to the release, less where it was on the first drawn frame of the flight
    const P2 = D.filter(d => d.plan), push = d => Math.max(0, ...d.frames.filter(f => f.dev !== undefined).map(f => f.dev - (d.dev0 || 0)));
    const C = P2.filter(d => d.contactAfter), N = P2.filter(d => !d.contactAfter), allDev = P2.map(push);
    L.push(`(b) Contact with the dunker live in the air (take-off to the release): ${C.length} of ${P2.length} dunks; made ${C.filter(d => d.result === 'MAKE').length} of ${C.length} (without contact: ${N.filter(d => d.result === 'MAKE').length} of ${N.length}).` +
      ` Body off the take-off plan (growth from the first frame): with contact max ${C.length ? Math.max(...C.map(push)).toFixed(3) : '-'} m, median ${C.length ? pct(C.map(push), 0.5).toFixed(3) : '-'} m, over 5 cm ${C.filter(d => push(d) > 0.05).length};` +
      ` without contact max ${N.length ? Math.max(...N.map(push)).toFixed(3) : '-'} m, over 5 cm ${N.filter(d => push(d) > 0.05).length}. Offset on the first frame: max ${Math.max(0, ...P2.map(d => d.dev0 || 0)).toFixed(3)} m. Contact live in the hang: ${P2.filter(d => d.contactHang).length} dunks.`);
    { const pushOn = P2.filter(d => push(d) > 0.05 && d.contactAfter); L.push(`    pushed over 5 cm with contact: ${pushOn.length} dunks, made ${pushOn.filter(d => d.result === 'MAKE').length}`); }
    // (c)
    const H = F.filter(f => f.bo !== undefined), Hb = H.filter(f => f.bo > 0.05);
    const early = f => f.ph === 'gather' && f.st - f.d.t0 <= 0.1 + 1e-6;   // the gather's first 0.1 s: the ball still coming into the hands from the dribble
    L.push(`(c) Ball more than 5 cm off the drawn palm while held: ${Hb.length} of ${H.length} frames, ${new Set(Hb.map(f => f.d)).size} dunks; max ${H.length ? cm(Math.max(...H.map(f => f.bo))) : '-'} cm` +
      ` (by phase: ${Object.entries(Hb.reduce((o, f) => (o[f.ph] = (o[f.ph] || 0) + 1, o), {})).map(([p, n]) => p + ' ' + n).join(', ') || '-'}); in the gather's first 0.1 s ${Hb.filter(early).length}, after it ${Hb.filter(f => !early(f)).length}` +
      ` (max ${cm(Math.max(0, ...Hb.filter(f => !early(f)).map(f => f.bo)))} cm, in ${new Set(Hb.filter(f => !early(f)).map(f => f.d)).size} dunks)`);
    { const hg = F.filter(f => f.ph === 'hang'); const out = r => hg.filter(f => f.d.result === r && f.ex > 0.01).length;
      L.push(`(hang) after the release: palm past the arm in ${out('MAKE')} frames of made dunks and ${out('MISS')} of missed ones; target past the arm in ${hg.filter(f => f.tx > 0.01).length} of ${hg.length} hang frames (made ${hg.filter(f => f.tx > 0.01 && f.d.result === 'MAKE').length}, missed ${hg.filter(f => f.tx > 0.01 && f.d.result !== 'MAKE').length}); shoulder off over 20 cm ${hg.filter(f => f.sh > 0.2).length}`); }
    // worst cases
    const worst = (key, n) => [...D].sort((a, b) => key(b) - key(a)).slice(0, n);
    const wEx = worst(d => Math.max(...d.frames.map(f => f.ex)), 3), wDev = worst(push, 3);
    L.push('', 'Worst (a), arm:');
    for (const d of wEx) { const f = d.frames.reduce((a, b) => b.ex > a.ex ? b : a); L.push(`  seed ${d.seed} t ${f.st} s (gather ${d.t0}): ${cm(f.ex)} cm past the arm in the ${f.ph}${f.t !== null ? ' (' + f.t + ' s after take-off)' : ''}, shoulder off ${cm(f.sh)} cm, target ${f.tx === null ? '-' : cm(f.tx) + ' cm'} past, ${d.result || '?'}${d.plan ? ', take-off ' + d.plan.d.toFixed(2) + ' m out, jump ' + Math.round(d.plan.vert * 100) + ' cm' : ''}${d.air ? ', from the flight' : ''}`); }
    L.push('Worst (b), contact:');
    for (const d of wDev) { const f = d.frames.reduce((a, b) => (b.dev || 0) > (a.dev || 0) ? b : a); L.push(`  seed ${d.seed} t ${f.st} s (gather ${d.t0}): ${((f.dev || 0) - (d.dev0 || 0)).toFixed(3)} m further off the planned path than at take-off, ${f.t} s after it (${f.ph}), contact ${d.contactAfter ? 'live (' + [...new Set(d.frames.map(x => x.c).filter(Boolean))].join(', ') + ')' : 'none'}, ${d.result || '?'}`); }
  }
  console.log(L.join('\n'));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ text: L.join('\n'), games }, null, 1));
})();
