// glass-check.js: the ball in a hand and the backboard, and how a finish leaves the floor (M131).
//
//   node tools/glass-check.js [--size 5|2|1] [--seeds 1-2] [--small 1] [--minutes 10] [--set boardSolid=0] [--drawn] [--out FILE.json]
//   node tools/glass-check.js --stage [--set boardSolid=0] [--out FILE.json]       CJ's two moments of 19 Dec (--sheet FILE.png: as pictures, off and on), staged from the rows of his bug logs (mediator/buglogs/2026-12-19-145*)
//
// Watch bots, the real game headless, every physics step. --small 1: blue 1 is CJ's 1.50 m build from those logs.
// GLASS, counted in steps with the ball in a hand (not free):
//   inside    the ball overlaps the board by more than 1 cm, its centre within the board's outline
//   behind    its centre is behind the glass within the outline (no more than 1 m), having come through it (it was in front within the outline, and has not been out of it since)
//   through   the steps in which its centre passed the face's plane within the outline, either way
//   arm       a finish's arm, shoulder to palm (the game's own, src/reach.js), passes through the board
// FINISHES: the take-off by how far inside the window's near edge it is, what it became, whether it went in, the turn and the change of speed in that one step.
'use strict';
const fs = require('fs'), path = require('path'), { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SIZE = +arg('--size', 5), [S0, S1] = (s => s.length > 1 ? s : [s[0], s[0]])(arg('--seeds', '1-2').split('-').map(Number)), SMALL = +arg('--small', 0), OUT = arg('--out', null), MIN = +arg('--minutes', 0), SET = TS.fromArgs(args).settings;
// CJ's build, as his logs have it
const CJ = { plHeight: 1.5, plWingspan: 2.5, plWeight: 38, rateStrength: 67, rateClose: 95, rateMid: 88, rateThree: 87, rateDunk: 92, rateFree: 85, rateRebound: 75, jogSpeed: 5, sprintSpeed: 7.76, jumpSpeed: 5.546, accel: 45.92, decel: 60 };
const CJD = { defPreset: 'custom', defHeight: 1.5, defWingspan: 2.5, defWeight: 38, defStrength: 67, defVertical: 1.018, defBlock: 85, defPerim: 55, defRebound: 75 };
const PROBE = `
  const logs = () => window.__log.lines();
  const r3 = v => Math.round(v * 1000) / 1000, G = { held: 0, inside: 0, behind: 0, through: 0, arm: 0, by: {} }, F = [], rows = [];
  let pq = null, came = false, cur = null;
  const armHits = () => { const pd = ctl.pending; if (!pd || !pd.finish) return false;
    const b = reachBody('you'), q = ballBody.translation(), o = P.ballRadius, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), dk = pd.finish === 'dunk', m = dk ? [0.6, 0.7] : [0.45, -0.9];
    const w = { x: q.x - fx * o * m[0], y: q.y + o * m[1], z: q.z - fz * o * m[0] }, shs = reachShoulders(b), S = shs[pd.slam && pd.slam.side || reachEnvelope(b, w).side];
    for (const h of HOOPS) { let t0 = 0, t1 = 1, hit = true; const a = [(S.x - h.boardX) * h.s, S.y, S.z], d = [(w.x - S.x) * h.s, w.y - S.y, w.z - S.z], lo = [0, BOARD.y0, -BOARD.hw], hi = [BOARD.t, BOARD.y1, BOARD.hw];
      for (let i = 0; i < 3 && hit; i++) { if (Math.abs(d[i]) < 1e-9) { if (a[i] < lo[i] || a[i] > hi[i]) hit = false; continue; } let u = (lo[i] - a[i]) / d[i], v = (hi[i] - a[i]) / d[i]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) hit = false; }
      if (hit) return true; } return false; };
  // --drawn: the arms as the skeleton draws them, every second step of a finish and for 0.6 s after it: upper arm or forearm (to the palm) through the board
  let dr = null, dn = 0, until = -1; G.drawn = 0; G.drawnAfter = 0; const dAt = [];
  if (${args.includes('--drawn')}) { const sd = skelDraw; let got = null; skelDraw = (r, pose) => { if (r === skel.you) got = pose; return sd(r, pose); };
    dr = () => { got = null; const rs = renderState(1, 2 / P.hz), pp = rs.pp, bp = { x: rs.bp.x, y: rs.bp.y, z: rs.bp.z }; let hp = playerHandPos(pp, player.rotation.y, bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawFinishArm(pp, player.rotation.y, hp); drawSkeletons(pp, player.rotation.y);
      if (!got) return; const K = got.J, on = !!(ctl.pending && ctl.pending.finish); for (const n of ['L', 'R']) if (hoopBoardHit(K['sh' + n], K['elbow' + n], 0.001) || hoopBoardHit(K['elbow' + n], K['palm' + n], 0.001)) { if (on) G.drawn++; else G.drawnAfter++; if (dAt.length < 12) dAt.push([r3(simTime), on ? ctl.pending.finish : 'after ' + (ctl.lastRelease && ctl.lastRelease.finish), n, pl.dunkGrip ? 'grip' : '']); } }; }
  const drawStep = () => { if (!dr) return; if (ctl.pending && ctl.pending.finish) until = simTime + 0.6; if (simTime < until && (dn++ & 1) === 0) dr(); };
  const glass = () => { drawStep(); const b = ballBody.translation(), q = { x: b.x, y: b.y, z: b.z }, held = ctl.state !== 'free' && ctl.state !== 'mate', r = P.ballRadius;
    const what = ctl.pending ? ctl.pending.finish || ctl.pending.kind : pl.finGather ? 'gather' : ctl.state;
    const h = hoopFor(q.x), d = (q.x - h.boardX) * h.s, inY = q.y > BOARD.y0 && q.y < BOARD.y1 && Math.abs(q.z) < BOARD.hw, add = k => { G[k]++; const o = G.by[what] = G.by[what] || {}; o[k] = (o[k] || 0) + 1; if (cur) cur[k] = (cur[k] || 0) + 1; };
    if (!inY) came = false;
    if (held) { G.held++;
      if (pq && hoopFor(pq.x) === h) { const e = (pq.x - h.boardX) * h.s; if ((e < 0) !== (d < 0)) { const u = e / (e - d), y = pq.y + (q.y - pq.y) * u, z = pq.z + (q.z - pq.z) * u; if (y > BOARD.y0 && y < BOARD.y1 && Math.abs(z) < BOARD.hw) { add('through'); came = d > 0; } } }
      if (inY && d > -r + 0.01 && d < BOARD.t + r - 0.01) add('inside');
      if (inY && came && d > 0 && d < 1) add('behind');
      if (armHits()) add('arm');
    } else came = false;
    pq = q; };
  // JUDGE (boardSolid 0 only): at each gather for a dunk as the old game starts it, what the new rule says at the same moment (reads only)
  const J = { asked: 0, still: 0, layup: 0, none: 0, why: {}, rows: [] }, rq0 = requestFinish; requestFinish = function (kind) {
    if (kind === 'dunk' && !(P.boardSolid > 0) && pl.grounded) { J.asked++; P.boardSolid = 1; const fi = frameInput; let f, w; try { frameInput = Object.assign({}, fi, { sprint: true }); f = finishFor(); w = dunkWindowFor(approach()); } finally { frameInput = fi; P.boardSolid = 0; }
      if (f === 'dunk') J.still++; else { if (f) J.layup++; else J.none++; const k = w.why || 'range'; J.why[k] = (J.why[k] || 0) + 1; } }
    return rq0.apply(this, arguments); };
  const lf0 = launchFinish; launchFinish = function (pd) { const o = pd.out, q = o.from, H = pd.plan.H; if (cur && pd.finish === 'layup') Object.assign(cur, { p: o.ch ? r3(o.ch.p) : 0, roll: !!o.made, aim: !/laid up$/.test(o.how), relD: r3(Math.hypot(q.x - H.x, q.z - H.z)), relH: r3(q.y), con: r3(o.contest || 0), how: o.how }); return lf0.apply(this, arguments); };
  const bf0 = beginFinish; beginFinish = function (kind) {
    const a = approach(), p = playerBody.translation(), H = goalFor(p.x), w = dunkWindow(p.y - PLFEET, a.speed, Math.min(1, Math.max(0, Math.max(a.closing, pl.finClosing0 || 0) / Math.max(0.1, P.sprintSpeed))), H), v0 = [pl.vx, pl.vz], asked = kind;
    const R = bf0.apply(this, arguments), pd = ctl.pending, v1 = [pl.vx, pl.vz], s0 = Math.hypot(...v0), s1 = Math.hypot(...v1);
    const turn = s0 > 0.3 && s1 > 0.05 ? Math.abs(realAng(v0[0], v0[1], v1[0], v1[1])) : 0;
    cur = { t: r3(simTime), asked, got: pd && pd.finish || (pd ? pd.kind : 'none'), bot: !!(CTX.att && CTX.att.ctrl === 'bot'), d: r3(a.rimDist), near: w.ok ? r3(w.near) : null, far: w.ok ? r3(w.far) : null, off: s0 > 0.3 ? r3(Math.acos(Math.max(-1, Math.min(1, a.closing / s0))) * 180 / Math.PI) : 0, v0: r3(s0), v1: r3(s1), turn: r3(turn), vert: pd && pd.plan ? r3(pd.plan.vert) : null, n: STATS.shots.length }; F.push(cur); return R; };
`;
const GAME = `(() => {
  ${TS.applyJs(SET)}
  ${MIN ? 'P.gameMinutes = ' + MIN + ';' : ''}
  ${SMALL ? `Object.assign(H1.kit.off, ${JSON.stringify(CJ)}); Object.assign(H1.kit.def, ${JSON.stringify(CJD)}); H1.kit.jumpFromOff = true;` : ''}
  ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : SIZE === 2 ? "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);" : "P.rulesMode = 'half'; if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
  __reseed();
  ${PROBE}
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
  let gathers = 0, g0 = null, pend = [];
  while (rules.phase !== 'over' && simTime < 2400) { D.play(1, pad); glass(); if (pl.finGather && pl.finGather !== g0) gathers++; g0 = pl.finGather;
    if (cur && !ctl.pending && !cur.done) { cur.done = 1; } }
  for (const f of F) { const s = STATS.shots[f.n]; f.kind = s && s.kind; f.made = !!(s && s.made); }
  const by = {}; for (const c of STATS.shots) { const k = by[c.kind] = by[c.kind] || [0, 0]; k[0]++; if (c.made) k[1]++; }
  return JSON.stringify({ G, F, J, dAt, by, gathers, poss: STATS.poss.length, pts: rules.box ? rules.box.home.pts + rules.box.away.pts : 0, secs: r3(simTime) });
})()`;
// The two moments: the rows of his logs at the press. me, him: x, z, vx, vz. ball: where the dribble had it.
// push: the defender follows his own path from the log (every step), so he runs into the dunker as he did.
const logPath = (file, from, n, who = 'a1') => { const { bugDecode } = require('../src/bugsummary'), d = JSON.parse(require('zlib').gunzipSync(fs.readFileSync(path.join(__dirname, '..', 'mediator/buglogs', file))).toString()), D = bugDecode(d), sim = D.col('sim');
  const i = sim.findIndex(v => v >= from), c = k => D.col(who + '.' + k); return Array.from({ length: n }, (_, j) => ['x', 'z', 'vx', 'vz'].map(k => +c(k)[i + j].toFixed(3))); };
const MOMENTS = [
  { name: 'through the glass (log 14:52, second 222.50), the defender on his logged path', ctrl: 'bot', push: ['2026-12-19-1452-dunk-through-board.json.gz', 222.49], me: [11.47, 3.33, 1.77, -6.18], him: [10.69, 3.38, 5.79, -3.88] },
  // his own body on its logged path from the take-off on (the push included), the dunk as it was planned that day: only the glass is judged
  { name: 'through the glass: his body held to its own logged path from the take-off (222.895)', ctrl: 'bot', air: ['2026-12-19-1452-dunk-through-board.json.gz', 222.895], me: [12.14, 1.04, 1.22, -4.28], him: [9, 5, 0, 0] },
  { name: 'the same, nobody in the way', ctrl: 'bot', me: [11.47, 3.33, 1.77, -6.18], him: [10.69, 3.38, 5.79, -3.88] },
  { name: 'running away (log 14:57, second 244.55)', ctrl: 'pad', me: [10.38, 1.09, -5.25, 2.19], him: [12.03, -0.26, 0.65, 2.09] }];
const STAGE = m => `(() => {
  ${TS.applyJs(SET)}
  Object.assign(P, ${JSON.stringify(CJ)}); setQuick && setQuick(P.accel); applyPlayerSize(); P.oppBot = true; defSetOn(true, true); mateSetOn(false); CTX.att.ctrl = ${JSON.stringify(m.ctrl)};
  ${PROBE}
  const step = (sprint, edges) => { frameInput = { x: 0, y: 0, sprint, protect: false }; if (edges) Object.assign(handleInput, edges); stepPhysics(1 / P.hz); readCur(); };
  const put = (b, x, y, z) => { b.setTranslation({ x, y, z }, true); b.setNextKinematicTranslation && b.setNextKinematicTranslation({ x, y, z }); };
  const M = ${JSON.stringify(m)};
  put(playerBody, M.me[0], PLFEET, M.me[1]); put(defBody, M.him[0], FEET, M.him[1]); pl.vx = pl.vz = pl.vy = 0; setState('free', 'stage'); ballBody.setTranslation({ x: M.me[0], y: 1, z: M.me[1] }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(false);
  if (ctl.state === 'held') setState('dribble', 'stage');
  for (let i = 0; i < 3; i++) step(true);
  put(playerBody, M.me[0], PLFEET, M.me[1]); put(defBody, M.him[0], FEET, M.him[1]); pl.vx = M.me[2]; pl.vz = M.me[3]; pl.vy = 0; pl.grounded = true; pl.yaw = Math.atan2(pl.vx, pl.vz); def.vx = M.him[2]; def.vz = M.him[3];
  ballBody.setTranslation({ x: M.me[0] + pl.vx * 0.05, y: 0.8, z: M.me[1] + pl.vz * 0.05 }, true);
  const n0 = logs().length, t0 = simTime; frameInput = { x: 0, y: 0, sprint: true, protect: false }; const asked = finishFor();
  let worst = { dv: 0 };
  if (M.mine) { const on = P.boardSolid; P.boardSolid = 0; setState('held', 'stage'); beginFinish('dunk'); P.boardSolid = on; }
  for (let i = 0; i < 200; i++) { const a = [pl.vx, pl.vz], g = pl.grounded, c0 = JSON.stringify(contact.pairs || 0).length; stickShot.held = i < 60; step(true, i || M.mine ? null : { stickShot: true }); glass(); if (M.mine && i < 100 && !pl.grounded) { const q = M.mine[i], y = playerBody.translation().y; put(playerBody, q[0], y, q[1]); pl.vx = q[2]; pl.vz = q[3]; } if (M.path && i < 78) { const q = M.path[i]; put(defBody, q[0], FEET, q[1]); def.vx = q[2]; def.vz = q[3]; }
    const dv = Math.hypot(pl.vx - a[0], pl.vz - a[1]); if (dv > worst.dv && i < 190) worst = { dv: r3(dv), t: r3(simTime - t0), from: r3(Math.hypot(...a)), to: r3(Math.hypot(pl.vx, pl.vz)) };
    if (globalThis.SHOT) SHOT(i, M);
    const b = ballBody.translation(), p = playerBody.translation(), q = defBody.translation(), pd = ctl.pending, H = goalFor(p.x);
    rows.push({ t: r3(simTime - t0), st: ctl.state, ph: pl.finGather ? 'gather' : pd ? (pd.finish || pd.kind) + (pd.slam ? ' slam' : '') : pl.grounded ? 'floor' : 'air', b: [r3(b.x), r3(b.y), r3(b.z)], p: [r3(p.x), r3(p.y - PLFEET), r3(p.z)], v: [r3(pl.vx), r3(pl.vz)], yaw: r3(pl.yaw), d: [r3(q.x), r3(q.z)], h: [0.5 * 0, P.plHeight] }); }
  return JSON.stringify({ G, F, dAt, asked, worst, rows, log: logs().filter(l => parseFloat(l) >= t0 - 0.02 && /FINISH|SHOT|CONTACT/.test(l)).map(l => l.slice(0, 520)) });
})()`;
(async () => {
  TS.print({ build: 'main', settings: SET });
  if (arg('--sheet', null)) {   // the moments as pictures from the real game, seen along the board: a row off, a row on
    const { open, launch, ROOT } = require('./page.js'), browser = await launch(), W = 250, H = 250, N = 9, png = [];
    for (const m of MOMENTS) { if (m.push) m.path = logPath(...m.push, 90); if (m.air) m.mine = logPath(...m.air, 110, 'h1');
      for (const on of [0, 1]) { const { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
        png.push(await page.evaluate(({ src, on, m, W, H, N }) => { P.boardSolid = on; const span = m.air ? [8, 72] : m.ctrl === 'pad' ? [1, 150] : [30, 130];
          const cv = document.createElement('canvas'); cv.width = N * W; cv.height = H + 20; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText((on ? 'ON   ' : 'OFF  ') + m.name, 6, 14);
          const cam = new THREE.PerspectiveCamera(m.ctrl === 'pad' ? 46 : 34, 1, 0.1, 80), X = m.ctrl === 'pad' ? 10.6 : 12.5; cam.position.set(X - 0.8, 2.4, 7.2); cam.lookAt(X, 2.0, 0.2); renderer.setSize(500, 500, false); let k = 0;
          globalThis.SHOT = i => { if (k >= N || i !== Math.round(span[0] + (span[1] - span[0]) * k / (N - 1))) return; snapPrev(); const { bp, pp } = renderState(1, 1 / 60); let hp = playerHandPos(pp, player.rotation.y, bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawFinishArm(pp, player.rotation.y, hp); for (let j = 0; j < 12; j++) drawSkeletons(pp, player.rotation.y);
            renderer.render(scene, cam); g.drawImage(renderer.domElement, k * W, 20, W, H); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(k * W, 20, W, 15); g.fillStyle = '#fff'; g.font = '11px sans-serif'; const p = playerBody.translation(); g.fillText((ctl.pending ? (ctl.pending.finish || ctl.pending.kind) + (ctl.pending.slam ? ' slam' : '') : pl.finGather ? 'gather' : ctl.state) + ', ' + Math.hypot(pl.vx, pl.vz).toFixed(1) + ' m/s, ball ' + ballBody.translation().y.toFixed(2) + ' m', k * W + 3, 31); k++; };
          (0, eval)(src); globalThis.SHOT = null; return cv.toDataURL('image/png').split(',')[1]; }, { src: STAGE(m), on, m, W, H, N })); await page.close(); } }
    await browser.close(); png.forEach((b, i) => fs.writeFileSync(arg('--sheet').replace(/\.png$/, '') + '-' + i + '.png', Buffer.from(b, 'base64'))); console.log('wrote ' + png.length + ' strips'); return; }
  if (args.includes('--stage')) { const all = [];
    for (const m of MOMENTS) { if (m.push) m.path = logPath(...m.push, 90); if (m.air) m.mine = logPath(...m.air, 110, 'h1'); const g = await createContext({ seed: 7 }), R = JSON.parse(g.run(STAGE(m))); all.push({ name: m.name, ...R }); const { held, by, ...n } = R.G;
      console.log('\n' + m.name + '\n  finishFor: ' + R.asked + '. Glass (steps): ' + JSON.stringify(n) + '\n  biggest change of velocity in one step: ' + JSON.stringify(R.worst)); for (const f of R.F) console.log('  ' + JSON.stringify(f)); for (const l of R.log) console.log('  ' + l); }
    if (OUT) fs.writeFileSync(OUT, JSON.stringify(all)); return; }
  const games = [], T = { held: 0, inside: 0, behind: 0, through: 0, arm: 0, drawn: 0, drawnAfter: 0 }, by = {}, kinds = {}; let gath = 0, poss = 0, pts = 0;
  for (let s = S0; s <= S1; s++) { const g = await createContext({ seed: s }), R = JSON.parse(g.run(GAME)); games.push({ seed: s, ...R }); gath += R.gathers; poss += R.poss; pts += R.pts;
    for (const k in T) T[k] += R.G[k]; for (const w in R.G.by) for (const k in R.G.by[w]) { const o = by[w] = by[w] || {}; o[k] = (o[k] || 0) + R.G.by[w][k]; } for (const k in R.by) { const o = kinds[k] = kinds[k] || [0, 0]; o[0] += R.by[k][0]; o[1] += R.by[k][1]; }
    console.log('seed ' + s + ': glass ' + JSON.stringify({ ...R.G, by: undefined }) + ' shots ' + JSON.stringify(R.by) + ' possessions ' + R.poss + ' points ' + R.pts + ' (' + Math.round(R.secs) + ' s)'); }
  if (args.includes('--drawn')) console.log('drawn through the board at ' + JSON.stringify(games.flatMap(g => g.dAt)));
  console.log('\nGLASS ' + JSON.stringify(T) + '\n  by what he was doing: ' + JSON.stringify(by) + '\nSHOTS (taken, made) ' + JSON.stringify(kinds) + '; gathers ' + gath + '; possessions ' + poss + ', points a possession ' + (pts / poss).toFixed(2));
  const A = games.flatMap(g => g.F), dk = A.filter(f => f.asked === 'dunk' && f.near != null), bin = f => f.near - f.d > 0.5 ? 'over 0.5 m inside' : f.near - f.d > 0.02 ? 'inside, under 0.5 m' : f.d <= f.far + 0.1 ? 'in the window' : 'past the far edge';
  console.log('DUNKS ASKED, by where they left the floor (asked, stayed a dunk, made; laid up, made; other)');
  for (const b of ['in the window', 'inside, under 0.5 m', 'over 0.5 m inside', 'past the far edge']) { const X = dk.filter(f => bin(f) === b), D = X.filter(f => f.got === 'dunk'), L = X.filter(f => f.got === 'layup'); console.log('  ' + b.padEnd(22) + String(X.length).padStart(4) + String(D.length).padStart(6) + String(D.filter(f => f.made).length).padStart(6) + String(L.length).padStart(6) + String(L.filter(f => f.made).length).padStart(6) + String(X.length - D.length - L.length).padStart(6)); }
  const LY = A.filter(f => f.got === 'layup' && f.p != null), avg = (a, k) => a.length ? (a.reduce((t, f) => t + f[k], 0) / a.length).toFixed(2) : '-';
  console.log('LAYUPS ' + LY.length + ': chance ' + avg(LY, 'p') + ', contest ' + avg(LY, 'con') + ', rolled in ' + LY.filter(f => f.roll).length + ', went in ' + LY.filter(f => f.made).length + ', rolled in but missed ' + LY.filter(f => f.roll && !f.made).length + '; no measured aim ' + LY.filter(f => !f.aim).length + '; let go ' + avg(LY, 'relH') + ' m up, ' + avg(LY, 'relD') + ' m from the rim');
  const deg = n => A.filter(f => f.turn > n).length; console.log('TURNED in the take-off step: over 45 deg ' + deg(45) + ', over 90 ' + deg(90) + ' of ' + A.length + '; speed lost in it, worst ' + Math.max(0, ...A.map(f => f.v0 - f.v1)).toFixed(2) + ' m/s, over 1.5 m/s ' + A.filter(f => f.v0 - f.v1 > 1.5).length);
  const JJ = games.reduce((o, g) => { for (const k of ['asked', 'still', 'layup', 'none']) o[k] = (o[k] || 0) + g.J[k]; for (const k in g.J.why) o.why[k] = (o.why[k] || 0) + g.J.why[k]; return o; }, { why: {} });
  if (JJ.asked) console.log('THE NEW RULE ON THESE GAMES\' DUNKS, at the press: ' + JSON.stringify(JJ));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(games));
})().catch(e => { console.error(e); process.exit(1); });
