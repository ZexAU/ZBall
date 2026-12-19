// dunk-window-check.js: T13 (mediator/TASKS-archive.md, docs/dunk-design.md 2). The dunk's take-off window over a sweep of bodies
// (height 1.80 to 2.25 m, wingspan +0 to +0.25 m, vertical rating 40 to 99, capped by the height's real ceiling), run
// speeds and approach angles. Each dunk is held in from well outside: R2 and the stick toward the rim from 14 m out, the
// shot stick pressed on the first step the game reads it as a dunk (finishFor), which is the earliest an input held from
// outside can start one. It records the take-off and the flight and checks the T13 pass lines:
//   1 FAR    the take-off is within 0.15 m of the window's far edge, as solved for that build at that take-off speed
//   2 MONO   at the same speed and vertical (the take-off speed after the height's ceiling), more reach never takes off nearer (0.05 m slack for the step size)
//   4 PEAK   from the near edge (a standing dunk under the rim), the palm is at most dunkClear + 0.15 m over the rim at the
//            slam; from the far edge the slam comes after the body's top
//   5 MISS   no dunk leaves from a spot where the palm's path misses the dunk point (the plan's short > 0.01 inside a window)
//   7 GATE   the horizontal speed in the air is within 10% of the speed on the gather's last step
// Line 3 (the air speed is the cited share of the run, and the logged distance is the solved one) is printed as numbers.
// Headless, deterministic. Exit code 1 on any failure.
//   node tools/dunk-window-check.js [--verbose] [--csv FILE] [--set key=value]
'use strict';
const fs = require('fs');
const { createContext } = require('../sim/context');
const verbose = process.argv.includes('--verbose');
const csvAt = process.argv.indexOf('--csv'), csvFile = csvAt > 0 ? process.argv[csvAt + 1] : null;
const sets = {}; process.argv.forEach((a, i) => { if (a === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = isNaN(+v) ? v : +v; } });
const LIM = { far: 0.15, mono: 0.05, peakNear: 0.15, short: 0.01, gate: 0.10 };

const RUN = `(function (body, sets) {
  Object.assign(P, PLAYER_PRESETS.balanced, sets, { plHeight: body.h, plWingspan: body.ws });
  P.jumpSpeed = +(4.6 + (Math.min(body.vert, ratingCeiling('vertical', body.h)) - 75) / VERT_PTS).toFixed(3);
  P.sprintSpeed = body.sprint;
  setQuick(P.accel); applyPlayerSize(); defSetOn(false, true); mateSetOn(false);
  const Hf = HOOPS[0], out = [], dt = 1 / P.hz;
  const stickTo = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const step = (x, y, sprint, edges) => { frameInput = { x, y, sprint, protect: false }; if (edges) Object.assign(handleInput, edges); stepPhysics(dt); };
  for (const mode of ['run', 'stand']) for (const ang of mode === 'run' ? [0, 40] : [0]) {
    const a = ang * Math.PI / 180, ox = -Hf.s * Math.cos(a), oz = Math.sin(a), start = mode === 'run' ? 14 : 0.75;   // 14 m (11 before M147): the two strides start from further out, and a press before full speed compares bodies at different speeds
    playerBody.setTranslation({ x: Hf.x + ox * start, y: PLFEET, z: Hf.z + oz * start }, true); pl.vx = pl.vz = pl.vy = 0;
    setState('free', 'reset'); placeBall(1.0, 1.0); const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true);
    for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(0, 0, false);
    if (ctl.state === 'free') continue;
    if (typeof fatReset === 'function') fatReset();   // M79: every approach on fresh legs (as dunk-choice-check, M77): 270 approaches in one game would tire the later bodies
    let plan = null, trig = false, t0 = 0, rec = { pressD: null, lastGroundSpeed: null, airSpeed: null, tApex: null, tSlam: null, palmSlam: null };
    for (let i = 0; i < 900; i++) {
      const p = playerBody.translation(), d = Math.hypot(Hf.x - p.x, Hf.z - p.z), s2 = stickTo(Hf.x - p.x, Hf.z - p.z);
      if (!trig && pl.grounded && ctl.state !== 'free' && (mode === 'stand' || finishFor() === 'dunk')) {
        rec.pressD = d; rec.pressSpeed = Math.hypot(pl.vx, pl.vz); stickShot.held = true; step(mode === 'run' ? s2[0] : 0, mode === 'run' ? s2[1] : 0, true, { stickShot: true }); stickShot.held = false;
        if (!pl.finGather && !(ctl.pending && ctl.pending.finish)) break;
        trig = true; continue;
      }
      if (!trig) { step(mode === 'run' ? s2[0] : 0, mode === 'run' ? s2[1] : 0, true); if (d < 0.6 || i > 600) break; continue; }
      if (!plan) {
        if (pl.finGather) rec.lastGroundSpeed = Math.hypot(pl.vx, pl.vz);
        step(0, 0, true);
        if (ctl.pending && ctl.pending.finish) { plan = ctl.pending.plan; if (ctl.pending.finish !== 'dunk') { plan = null; break; } t0 = simTime - dt; rec.airSpeed = Math.hypot(pl.vx, pl.vz); }
        else if (!pl.finGather) break;
        continue;
      }
      step(0, 0, true);
      const t = simTime - t0, pd = ctl.pending;
      if (rec.tApex === null && pl.vy <= 0) rec.tApex = t;
      if (rec.tSlam === null && pd && pd.slam) { rec.tSlam = t; rec.palmSlam = pd.slam.a.y + P.ballRadius * 0.7 - Hf.y; }
      if (t > 2.5 || pl.grounded && t > 0.2) break;
    }
    if (!plan) { out.push({ mode, ang, none: true, pressD: rec.pressD }); continue; }
    const w = plan.window;
    out.push({ mode, ang, d: plan.d, near: w && w.near, far: w && w.far, ok: !!(w && w.ok), R: w && w.R, vMax: w && w.vMax, c: w && w.c, edge: plan.edge,
      vertM: plan.vert, tA: plan.tA, tUp: plan.tUp, short: plan.short, palmPlan: plan.handPeak - Hf.y, pressD: rec.pressD, pressSpeed: rec.pressSpeed, speedIn: plan.speed,
      lastGroundSpeed: rec.lastGroundSpeed, airSpeed: rec.airSpeed, tApex: rec.tApex, tSlam: rec.tSlam, palmSlam: rec.palmSlam, reach: finishReach(), jumpSpeed: P.jumpSpeed });
  }
  return JSON.stringify(out);
})`;

(async () => {
  const bodies = [];
  for (const h of [1.80, 1.90, 2.00, 2.10, 2.25]) for (const dws of [0, 0.1, 0.25]) for (const vert of [40, 75, 99]) for (const sprint of [6.5, 7.7])
    bodies.push({ h, ws: +(h + dws).toFixed(2), dws, vert, sprint });
  const rows = [];
  const g = await createContext({ seed: 7, settings: {} });
  for (const b of bodies) for (const r of JSON.parse(g.run(RUN)(b, sets))) rows.push(Object.assign({}, b, r));
  const fails = {}, add = (k, r, msg) => (fails[k] = fails[k] || []).push(r.h + ' m, ws ' + r.ws + ', vert ' + r.vert + ', sprint ' + r.sprint + ', ' + r.mode + ' ' + r.ang + '°: ' + msg);
  const runs = rows.filter(r => r.mode === 'run' && !r.none && r.ok), stands = rows.filter(r => r.mode === 'stand' && !r.none && r.ok);
  for (const r of runs) {
    // 1: the far edge for the speed it actually took off at (the window is re-solved there; plan.window is that solve)
    if (Math.abs(r.d - r.far) > LIM.far) add('1 FAR take-off at the far edge', r, 'took off ' + r.d.toFixed(2) + ' m out, far edge ' + r.far.toFixed(2) + ' m');
    if (r.short > LIM.short) add('5 MISS no dunk from a missing spot', r, 'palm short by ' + Math.round(r.short * 100) + ' cm from ' + r.d.toFixed(2) + ' m');
    if (r.tSlam !== null && r.tApex !== null && r.edge !== 'near' && r.tSlam < r.tApex - 0.02) add('4 PEAK far: slam after the top', r, 'slam ' + Math.round(r.tSlam * 1000) + ' ms, top ' + Math.round(r.tApex * 1000) + ' ms');
    if (r.lastGroundSpeed && Math.abs(r.airSpeed - r.lastGroundSpeed) > LIM.gate * r.lastGroundSpeed) add('7 GATE no wall, no speed gate', r, 'ground ' + r.lastGroundSpeed.toFixed(2) + ' m/s, air ' + r.airSpeed.toFixed(2) + ' m/s');
  }
  for (const r of rows.filter(r => !r.none && !r.ok)) add('5 MISS no dunk from a missing spot', r, 'a dunk with no window (T28: it should be a layup or a jump shot), palm short by ' + Math.round(r.short * 100) + ' cm');
  for (const r of stands) {
    if (r.short > LIM.short) add('5 MISS no dunk from a missing spot', r, 'palm short by ' + Math.round(r.short * 100) + ' cm');
    if (r.edge === 'near' && r.palmSlam !== null && r.palmSlam > 0.18 + LIM.peakNear) add('4 PEAK near: palm not far over the rim', r, 'palm ' + Math.round(r.palmSlam * 100) + ' cm over the rim at the slam');
  }
  // 2: at the same speed, vertical and angle, more reach never leaves nearer
  const key = r => [r.jumpSpeed, r.sprint, r.ang].join('/'), groups = {};   // the same vertical as played: a rating over the height's ceiling is capped (ratingCeiling)
  for (const r of runs) (groups[key(r)] = groups[key(r)] || []).push(r);
  for (const k in groups) {
    const gr = groups[k].sort((a, b) => a.reach - b.reach);
    for (let i = 1; i < gr.length; i++) if (gr[i].d < gr[i - 1].d - LIM.mono && gr[i].reach > gr[i - 1].reach + 1e-3) add('2 MONO more reach, further out', gr[i], 'reach ' + gr[i].reach.toFixed(2) + ' leaves ' + gr[i].d.toFixed(2) + ' m, reach ' + gr[i - 1].reach.toFixed(2) + ' left ' + gr[i - 1].d.toFixed(2) + ' m');
  }
  const noWin = rows.filter(r => !r.none && !r.ok).length, none = rows.filter(r => r.none).length;
  console.log('dunk window: ' + rows.length + ' approaches over ' + bodies.length + ' bodies (' + runs.length + ' running dunks in a window, ' + stands.length + ' standing, ' + noWin + ' with no window, ' + none + ' no dunk started)');
  let bad = 0;
  for (const k of ['1 FAR take-off at the far edge', '2 MONO more reach, further out', '4 PEAK near: palm not far over the rim', '4 PEAK far: slam after the top', '5 MISS no dunk from a missing spot', '7 GATE no wall, no speed gate']) {
    const f = fails[k] || []; bad += f.length;
    console.log((f.length ? 'FAIL ' : 'ok   ') + k + (f.length ? ': ' + f.length : ''));
    if (verbose || f.length) f.slice(0, verbose ? 99 : 5).forEach(s => console.log('       ' + s));
  }
  // line 3, as numbers: air speed against the run, and the take-off distance against the window's solve
  const ratio = runs.map(r => r.airSpeed / r.pressSpeed), dd = runs.map(r => Math.abs(r.d - r.far));
  const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(p * (s.length - 1))] : NaN; };
  console.log('line 3: air speed / run speed at the press median ' + q(ratio, 0.5).toFixed(2) + ' (range ' + q(ratio, 0).toFixed(2) + ' to ' + q(ratio, 1).toFixed(2) + '); take-off vs far edge median ' + (q(dd, 0.5) * 100).toFixed(1) + ' cm, max ' + (q(dd, 1) * 100).toFixed(1) + ' cm');
  console.log('\nbody                         sprint  near   far    took off  pressed  rise/max   air m/s');
  for (const r of runs.filter(r => r.ang === 0 && r.vert === 75)) console.log((r.h + ' m ws ' + r.ws + ' vert ' + r.vert).padEnd(29) + String(r.sprint).padEnd(8) + r.near.toFixed(2).padEnd(7) + r.far.toFixed(2).padEnd(7) + r.d.toFixed(2).padEnd(10) + r.pressD.toFixed(2).padEnd(9) + (Math.round(r.R * 100) + '/' + Math.round(r.vMax * 100) + ' cm').padEnd(11) + r.airSpeed.toFixed(2));
  if (csvFile) {
    const cols = ['h', 'ws', 'vert', 'sprint', 'mode', 'ang', 'ok', 'edge', 'pressD', 'pressSpeed', 'd', 'near', 'far', 'R', 'vMax', 'vertM', 'tUp', 'tA', 'tApex', 'tSlam', 'palmPlan', 'palmSlam', 'short', 'speedIn', 'lastGroundSpeed', 'airSpeed'];
    const val = (r, c) => { const v = r[c]; return typeof v === 'number' ? +v.toFixed(3) : v === undefined || v === null ? '' : v; };
    fs.writeFileSync(csvFile, cols.join(',') + '\n' + rows.map(r => cols.map(c => val(r, c)).join(',')).join('\n') + '\n');
    console.log('wrote ' + csvFile);
  }
  process.exit(bad ? 1 : 0);
})();
