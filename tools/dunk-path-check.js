// dunk-path-check.js: the dunk's path in numbers, over a sweep of approach angles, trigger distances, run-ups and builds
// (not only the animation viewer's one setup). For every dunk it records each physics step from the take-off until the ball
// is below the net and checks:
//   (1 is checked for dunks whose palm gets high enough over the rim for the ball to fit over the front of it: ball radius + tube + the ball's hang under the palm. Fewer than that scrapes the rim, in real life too, and is only counted.)
//   1. RIM  the ball never goes through the rim: its centre stays at least ballRadius + tube from the rim's circle (a
//      small tolerance, rimTol), and it enters the ring from above: where it crosses the rim plane going down, its centre is
//      inside the ring by the ball's radius (not through the side).
//   2. APEX the slam does not fire while the body is clearly still rising (vyRise) and not long after the apex (apexLate).
//      Loose on purpose: "at the peak or slightly after" is the intent, not a rule, so only the clear failures are caught.
//   3. BODY the body is continuous into the dunk: no step moves further than its own speed allows (no teleport), and no
//      step changes the horizontal speed by more than speedStep (a plant for the jump is allowed once, at the take-off).
//   4. BALL the ball is continuous the same way: from the gather on, no step moves the ball more than ballStep.
// Headless, deterministic. Exit code 1 on any failure (part of npm run check).
//   node tools/dunk-path-check.js [--verbose] [--bot] [--set key=value]
'use strict';
const { createContext } = require('../sim/context');
const verbose = process.argv.includes('--verbose'), BOT = process.argv.includes('--bot');
const sets = {}; process.argv.forEach((a, i) => { if (a === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = isNaN(+v) ? v : +v; } });
const P_CLEAR = 0.18;   // dunkClear (tuning.js), for the note below
const PALM_UNDER_BALL = 0.084;   // the ball hangs this far under the palm (as the hand is drawn: ball radius x 0.7)
const LIM = { rimTol: 0.01, palmSlack: 0.01, hugSteps: 2, apexLate: 0.25, vyRise: 0.5, ballStep: 0.15, bodyStepSlack: 0.02, speedStep: 4.0, entryTol: 0.0 };

const RUN = `(function (build, sets) {
  Object.assign(P, PLAYER_PRESETS[build], sets); setQuick(P.accel); applyPlayerSize(); defSetOn(false, true); mateSetOn(false); if (${BOT}) CTX.att.ctrl = 'bot';   // M66: --bot, the dunker is a bot (dunkJumpMax)
  const Hf = HOOPS[0], out = [], dt = 1 / P.hz, r = P.ballRadius;
  const stickTo = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const step = (x, y, sprint, edges) => { frameInput = { x, y, sprint, protect: false }; if (edges) Object.assign(handleInput, edges); stepPhysics(dt); };
  for (const run of [true, false]) for (const at of run ? [1.4, 1.8, 2.2, 2.6, 3.0] : [0.6, 0.9, 1.2, 1.5]) for (const ang of [-60, -30, 0, 30, 60]) {
    const a = ang * Math.PI / 180, ox = -Hf.s * Math.cos(a), oz = Math.sin(a), start = run ? at + 5 : at;
    playerBody.setTranslation({ x: Hf.x + ox * start, y: PLFEET, z: Hf.z + oz * start }, true); pl.vx = pl.vz = pl.vy = 0;
    setState('free', 'reset'); placeBall(1.0, 1.0); const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true);
    for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(0, 0, false);
    if (ctl.state === 'free') continue;
    let plan = null, trig = false, t0 = 0, tSlam = null, tApex = null, prev = null; const rec = { minClear: 9, maxBall: 0, maxBody: 0, maxDv: 0, entry: null, started: false, ballJumpAt: 0 };
    for (let i = 0; i < 900; i++) {
      const p = playerBody.translation(), d = Math.hypot(Hf.x - p.x, Hf.z - p.z), s2 = stickTo(Hf.x - p.x, Hf.z - p.z);
      if (!plan && !trig && d - finishGatherTravel(approach()) < at + 0.02 && pl.grounded && ctl.state !== 'free') {
        stickShot.held = true; step(s2[0], s2[1], true, { stickShot: true }); stickShot.held = false;
        if (!pl.finGather && !(ctl.pending && ctl.pending.finish)) { plan = null; break; }   // no finish started
        trig = true; rec.gather0 = simTime;
      } else step(trig || plan ? 0 : run ? s2[0] : 0, trig || plan ? 0 : run ? s2[1] : 0, true);
      if (trig && !plan) {                       // the gather: the take-off is where the dunk's clock starts (t0)
        if (ctl.pending && ctl.pending.finish) { plan = ctl.pending.plan; if (ctl.pending.finish !== 'dunk') { plan = null; break; } t0 = simTime; prev = null; rec.speed0 = Math.hypot(pl.vx, pl.vz); }
        else if (!pl.finGather) { plan = null; break; }
      }
      if (!plan) continue;
      const q = playerBody.translation(), b = ballBody.translation(), t = simTime - t0, pd = ctl.pending;
      if (tApex === null && t > 0.02 && pl.vy <= 0) tApex = t;
      if (tSlam === null && pd && pd.slam) { tSlam = t; rec.made = !!pd.out.made; rec.vySlam = pl.vy; }
      // distance from the ball's centre to the rim's circle, less what the ball and the tube take up
      const rd = Math.hypot(b.x - Hf.x, b.z - Hf.z), clear = Math.hypot(rd - Hf.R, b.y - Hf.y) - r - Hf.tube;
      if (b.y > Hf.y - 0.6 && b.y < Hf.y + 0.6 && !(ctl.state === 'free' && !pd)) { if (Math.abs(clear) < 0.004 && pd) rec.hug = (rec.hug || 0) + 1;
      if (clear < rec.minClear) { rec.minClear = clear; rec.minAt = [+t.toFixed(3), +(rd).toFixed(3), +(b.y - Hf.y).toFixed(3), pd ? (pd.slam ? 'slam' : 'carry') : 'free']; } }
      if (pd && b.y < Hf.y && b.y > Hf.y - 0.5 && rd < Hf.R) rec.under = Math.max(rec.under || 0, Hf.y - b.y);   // under the open ring: coming up through the net
      if (prev) {
        const bs = Math.hypot(b.x - prev.b.x, b.y - prev.b.y, b.z - prev.b.z), qs = Math.hypot(q.x - prev.q.x, q.y - prev.q.y, q.z - prev.q.z);
        const vmax = Math.hypot(pl.vx, pl.vz, Math.max(Math.abs(pl.vy), P.jumpSpeed)) * dt, hs = Math.hypot(pl.vx, pl.vz);
        (rec.ser = rec.ser || []).length < 12 && rec.ser.push(+(bs*100).toFixed(1)); if (t > 0.03 && bs > rec.maxBall) { rec.maxBall = bs; rec.ballAt = [+t.toFixed(3), pd ? (pd.slam ? 'slam' : 'carry') : 'free', +(plan.tA).toFixed(3)]; }
        rec.maxBody = Math.max(rec.maxBody, qs - Math.max(vmax, prev.hs * dt) - 0.001);
        if (t > 0.03) rec.maxDv = Math.max(rec.maxDv, Math.abs(hs - prev.hs));
        if (prev.b.y > Hf.y && b.y <= Hf.y && rec.entry === null) rec.entry = Math.hypot(b.x - Hf.x, b.z - Hf.z) - (Hf.R - r - Hf.tube);
      }
      prev = { b, q, hs: Math.hypot(pl.vx, pl.vz) };
      if (ctl.state === 'free' && b.y < Hf.y - 0.5) break;
      if (t > 3) break;
    }
    if (!plan) continue;
    out.push({ made: rec.made, vySlam: rec.vySlam, run, at, ang, build, short: plan.short, palmOver: plan.handPeak - Hf.y, tA: plan.tA, tApex, tSlam, minClear: rec.minClear, minAt: rec.minAt, under: rec.under || 0, hug: rec.hug || 0, entry: rec.entry, ser: rec.ser, maxBall: rec.maxBall, ballAt: rec.ballAt, maxBody: rec.maxBody, maxDv: rec.maxDv });
  }
  return JSON.stringify(out);
})`;

// M45 AIR DUNKS (airDunk 1): a scripted jump with the ball held (the body's own jump speed), and the press (R2 + the shot stick)
// rising, at the peak or falling, from a spread of distances in front of the rim and at 45°. For each press: what airDunkPlan said
// (a dunk or not), what the game did, and on its own (no hand time, no standoff) whether the rest of that flight could ever get
// the palm dunkClear over the rim (finishHandOverRim). Every dunk is followed step by step with the same path rules as above.
const RUN_AIR = `(function (build, h, sets) {
  Object.assign(P, PLAYER_PRESETS[build], sets, { airDunk: 1 });
  if (h) { const k = h / P.plHeight; P.plHeight = h; P.plWingspan = +(P.plWingspan * k).toFixed(3); }
  setQuick(P.accel); applyPlayerSize(); defSetOn(false, true); mateSetOn(false);
  const Hf = HOOPS[0], dt = 1 / P.hz, r = P.ballRadius, out = [], need = Hf.y + P.dunkClear, g = P.gravity, gf = g * P.fallMultiplier;
  const step = (sprint, edges) => { frameInput = { x: 0, y: 0, sprint, protect: false }; if (edges) Object.assign(handleInput, edges); stepPhysics(dt); };
  const tTop = P.jumpSpeed / g;
  for (const sp of [0, 2.5]) for (const phase of ['rising', 'peak', 'falling']) for (const ang of [0, 45]) for (let d0 = sp ? 1.0 : 0.3; d0 <= (sp ? 3.01 : 2.01); d0 += 0.1) {
    const a = ang * Math.PI / 180, ox = -Hf.s * Math.cos(a), oz = Math.sin(a);
    playerBody.setTranslation({ x: Hf.x + ox * d0, y: PLFEET, z: Hf.z + oz * d0 }, true); playerBody.setNextKinematicTranslation({ x: Hf.x + ox * d0, y: PLFEET, z: Hf.z + oz * d0 }); pl.vx = pl.vz = pl.vy = 0; ctl.pending = null; ctl.cooldown = 0;
    setState('free', 'reset'); placeBall(1.0, 1.0); const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true);
    for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(false);
    for (let i = 0; i < 60 && !pl.grounded; i++) step(false);
    if (ctl.state !== 'held') continue;
    pl.yaw = Math.atan2(Hf.x - playerBody.translation().x, Hf.z - playerBody.translation().z);
    pl.jumpBuf = 1; pl.coyote = 1;
    const tPress = phase === 'rising' ? 0.12 : phase === 'peak' ? tTop : tTop + 0.12;
    let t = 0; step(true); t += dt;
    if (sp) { const q = playerBody.translation(), dd = Math.hypot(Hf.x - q.x, Hf.z - q.z); pl.vx = (Hf.x - q.x) / dd * sp; pl.vz = (Hf.z - q.z) / dd * sp; }   // a running jump: this speed toward the rim in the air
    while (t + 1e-9 < tPress && !pl.grounded) { step(true); t += dt; }
    if (pl.grounded || ctl.state !== 'held') continue;
    // on its own (below, at the press): the best palm over the rim for the rest of this flight (no hand time, no standoff, no ring)
    // the press: the game reads it inside the step (after the body has moved for it), so the test and the reach are read at that
    // moment, from inside the game's own finishFor call (the same state the game decides from)
    let plan = null, best = -9, handOnly = false; const ff = finishFor;
    finishFor = function () {
      const p = playerBody.translation(), vy = pl.vy, feet0 = p.y - PLFEET, tt = Math.max(0, vy / g);
      const rise = u => vy > 0 ? (u <= tt ? vy * u - 0.5 * g * u * u : vy * vy / (2 * g) - 0.5 * gf * (u - tt) ** 2) : vy * u - 0.5 * gf * u * u;
      for (let u = 0; u < 3; u += dt) { const f = feet0 + rise(u); if (f <= 0) break; const x = p.x + pl.vx * u, z = p.z + pl.vz * u; best = Math.max(best, finishHandOverRim(f, Math.hypot(Hf.x - x, Hf.z - z))); }
      plan = airDunkPlan(); { const hs = P.airDunkHandSpeed; P.airDunkHandSpeed = 1e9; handOnly = !plan && !!airDunkPlan(); P.airDunkHandSpeed = hs; } return ff();
    };
    stickShot.held = true; step(true, { stickShot: true }); stickShot.held = false;
    finishFor = ff;
    const pd0 = ctl.pending, dunk = !!(pd0 && pd0.finish === 'dunk');
    const row = { build: build + (h ? ' ' + h + ' m' : ''), phase: phase + (sp ? ', ' + sp + ' m/s in' : ', standing'), ang, d: +d0.toFixed(2), canReach: best >= need, best: +(best - Hf.y).toFixed(3), said: !!plan, dunk, handOnly };
    if (dunk) {
      const fp = pd0.plan, t0 = pd0.start; let prev = null, tSlam = null, tApex = fp.vy <= 0 ? 0 : null;
      const rec = { minClear: 9, maxBall: 0, maxBody: 0, maxDv: 0, entry: null, hug: 0, under: 0 };
      for (let i = 0; i < 600; i++) {
        step(true);
        const q = playerBody.translation(), b = ballBody.translation(), tt2 = simTime - t0, pd = ctl.pending;
        if (tApex === null && pl.vy <= 0) tApex = tt2;
        if (tSlam === null && pd && pd.slam) { tSlam = tt2; rec.made = !!pd.out.made; rec.vySlam = pl.vy; }
        const rd = Math.hypot(b.x - Hf.x, b.z - Hf.z), clear = Math.hypot(rd - Hf.R, b.y - Hf.y) - r - Hf.tube;
        if (b.y > Hf.y - 0.6 && b.y < Hf.y + 0.6 && !(ctl.state === 'free' && !pd)) { if (Math.abs(clear) < 0.004 && pd) rec.hug++; if (clear < rec.minClear) rec.minClear = clear; }
        if (pd && b.y < Hf.y && b.y > Hf.y - 0.5 && rd < Hf.R) rec.under = Math.max(rec.under, Hf.y - b.y);
        if (prev) {
          const bs = Math.hypot(b.x - prev.b.x, b.y - prev.b.y, b.z - prev.b.z), qs = Math.hypot(q.x - prev.q.x, q.y - prev.q.y, q.z - prev.q.z);
          const vmax = Math.hypot(pl.vx, pl.vz, Math.max(Math.abs(pl.vy), P.jumpSpeed)) * dt, hs = Math.hypot(pl.vx, pl.vz);
          if (tt2 > 0.03 && bs > rec.maxBall) { rec.maxBall = bs; rec.ballAt = [+tt2.toFixed(3), pd ? (pd.slam ? 'slam' : 'carry') : 'free']; }
          rec.maxBody = Math.max(rec.maxBody, qs - Math.max(vmax, prev.hs * dt) - 0.001);
          if (tt2 > 0.03) rec.maxDv = Math.max(rec.maxDv, Math.abs(hs - prev.hs));
          if (prev.b.y > Hf.y && b.y <= Hf.y && rec.entry === null) rec.entry = Math.hypot(b.x - Hf.x, b.z - Hf.z) - (Hf.R - r - Hf.tube);
        }
        prev = { b, q, hs: Math.hypot(pl.vx, pl.vz) };
        if (ctl.state === 'free' && b.y < Hf.y - 0.5) break;
        if (tt2 > 3) break;
      }
      Object.assign(row, { air: true, run: false, at: row.d, short: fp.short, palmOver: fp.handPeak - Hf.y, tA: fp.tA, tApex, tSlam, minClear: rec.minClear, under: rec.under, hug: rec.hug, made: rec.made, vySlam: rec.vySlam, entry: rec.entry, maxBall: rec.maxBall, ballAt: rec.ballAt, maxBody: rec.maxBody, maxDv: rec.maxDv });
    }
    for (let i = 0; i < 300 && !pl.grounded; i++) step(false);
    for (let i = 0; i < 120; i++) step(false);   // the landing's recovery (a jump shot or a dunk) is over before the next jump
    out.push(row);
  }
  return JSON.stringify(out);
})`;

(async () => {
  let rows = [];
  for (const b of ['balanced', 'big', 'slasher']) {
    const g = await createContext({ seed: 7, settings: {} });
    rows = rows.concat(JSON.parse(g.run(RUN)(b, sets)));
  }
  // M45: air dunks (airDunk 1): the sweep table, and every air dunk joins the path rules below
  const airRows = [];
  for (const [b, h] of [['balanced', 0], ['big', 0], ['balanced', 1.5], ['balanced', 2.4]]) {
    const g = await createContext({ seed: 7, settings: {} });
    airRows.push(...JSON.parse(g.run(RUN_AIR)(b, h, sets)));
  }
  const airBad = [];
  console.log('air presses (R2 + the shot stick in the air, airDunk 1): ' + airRows.length);
  console.log('| build | phase | presses | the flight can reach | air dunks | dunk where the test said | no dunk where the test said no | dunks with no reach | reach but no time for the hand |');
  console.log('|---|---|---|---|---|---|---|---|---|');
  for (const b of [...new Set(airRows.map(r => r.build))]) for (const ph of [...new Set(airRows.map(r => r.phase))]) {
    const g = airRows.filter(r => r.build === b && r.phase === ph); if (!g.length) continue;
    const dk = g.filter(r => r.dunk).length, agree = g.filter(r => r.dunk === r.said), noReach = g.filter(r => r.dunk && !r.canReach).length;
    console.log('| ' + b + ' | ' + ph + ' | ' + g.length + ' | ' + g.filter(r => r.canReach).length + ' | ' + dk + ' | ' + g.filter(r => r.dunk && r.said).length + ' | ' + g.filter(r => !r.dunk && !r.said).length + ' | ' + noReach + ' | ' + g.filter(r => r.handOnly).length + ' |');
    for (const r of g) { if (r.dunk !== r.said) airBad.push('the test said ' + (r.said ? 'dunk' : 'no') + ', the game ' + (r.dunk ? 'dunked' : 'did not') + ': ' + JSON.stringify(r)); if (r.dunk && !r.canReach) airBad.push('a dunk with no reach: ' + JSON.stringify(r)); }
  }
  console.log((airBad.length ? 'FAIL ' : 'ok   ') + 'AIR the game dunks exactly where airDunkPlan says, never where the flight cannot reach' + (airBad.length ? ': ' + airBad.length : ''));
  airBad.slice(0, 4).forEach(x => console.log('       ' + x));
  const airDunks = airRows.filter(r => r.dunk); if (process.argv.includes('--air-list')) airDunks.forEach(r => console.log('air dunk: ' + r.build + ' ' + r.phase + ' ' + r.d + ' m ' + r.ang + '°, tA ' + r.tA.toFixed(3) + ' palm ' + r.palmOver.toFixed(3)));
  rows = rows.concat(airDunks);
  // A ball held under the palm only fits over the front of the rim (ball radius + tube above it) if the palm gets that far
  // over the rim; a dunk with less than that scrapes the rim, in real life too. Those are not failures of the path, only listed.
  const needPalm = 0.12 + 0.009 + PALM_UNDER_BALL, clears = r => r.palmOver >= needPalm + LIM.palmSlack;
  const fails = {}, add = (k, r, msg) => { (fails[k] = fails[k] || []).push(r.build + ' ' + (r.air ? 'air ' + r.phase : r.run ? 'run' : 'stand') + ' ' + r.at + ' m ' + r.ang + '°: ' + msg); };
  for (const r of rows) {
    if (clears(r) && r.minClear < -LIM.rimTol) add('RIM through the tube', r, 'ball ' + (-r.minClear * 100).toFixed(1) + ' cm into the rim');
    if (clears(r) && r.hug > LIM.hugSteps) add('RIM steered along the rim', r, 'ball rides the rim for ' + r.hug + ' steps (arrives sideways, not from above)');
    if (r.short <= 0 && r.under > LIM.rimTol) add('RIM up through the side', r, 'ball ' + (r.under * 100).toFixed(1) + ' cm below the rim plane inside the ring, before the slam');
    if (r.made && r.short <= 0 && (r.entry === null || r.entry > LIM.entryTol)) add('RIM enters through the side', r, r.entry === null ? 'never crossed the rim plane' : 'centre ' + (r.entry * 100).toFixed(1) + ' cm outside the ring where it crosses');
    if (r.tSlam === null || r.tApex === null) add('APEX no slam or apex', r, 'slam ' + r.tSlam + ' apex ' + r.tApex);
    else if (r.vySlam > LIM.vyRise || r.tSlam > r.tApex + LIM.apexLate) add('APEX slam not at the top', r, 'slam at ' + (r.tSlam * 1000).toFixed(0) + ' ms with the body rising at ' + r.vySlam.toFixed(1) + ' m/s, apex at ' + (r.tApex * 1000).toFixed(0) + ' ms');
    if (r.maxBody > LIM.bodyStepSlack) add('BODY teleports', r, 'a step moved ' + (r.maxBody * 100).toFixed(1) + ' cm more than its speed');
    if (r.maxDv > LIM.speedStep) add('BODY speed jump', r, 'horizontal speed changed ' + r.maxDv.toFixed(1) + ' m/s in one step');
    if (r.maxBall > LIM.ballStep) add('BALL teleports', r, 'ball moved ' + (r.maxBall * 100).toFixed(0) + ' cm in one step at ' + JSON.stringify(r.ballAt) + ' ' + JSON.stringify(r.ser));
  }
  console.log('dunk path: ' + rows.length + ' dunks (3 builds x run-ups, distances, angles; ' + airDunks.length + ' of them from the air)');
  let bad = airBad.length;
  for (const k of ['RIM through the tube', 'RIM steered along the rim', 'RIM up through the side', 'RIM enters through the side', 'APEX no slam or apex', 'APEX slam not at the top', 'BODY teleports', 'BODY speed jump', 'BALL teleports']) {
    const f = fails[k] || []; bad += f.length;
    console.log((f.length ? 'FAIL ' : 'ok   ') + k + (f.length ? ': ' + f.length + ' of ' + rows.length : ''));
    if (verbose || f.length) f.slice(0, verbose ? 99 : 4).forEach(s => console.log('       ' + s));
  }
  const graze = rows.filter(r => !clears(r) && r.short <= 0);
  console.log('note: ' + graze.length + ' clean dunks (palm ' + (P_CLEAR * 100).toFixed(0) + ' to ' + (needPalm * 100).toFixed(1) + ' cm over the rim) scrape the front of the rim by up to ' + (Math.max(0, ...graze.map(r => -r.minClear)) * 100).toFixed(1) + ' cm: the ball cannot fit over it (dunkClear is below ball + tube + hold; the slam forces it over)');
  if (verbose) for (const r of rows.slice(0, 40)) console.log(JSON.stringify(r));
  process.exit(bad ? 1 : 0);
})();
