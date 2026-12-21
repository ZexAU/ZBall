// turn-drill.js: P3 (switch turnRateOn) staged cases, headless (sim/context.js), 120 Hz, no defender, no teammate, fatigue off.
//   node tools/turn-drill.js [--off]      (--off: the switch off, the game as it was)
// 1. Standing about-face and 90° turn: the stick pushed full that way from standing; time until the facing is within 10°,
//    the fastest facing change in one step (°/s), and how far the body went meanwhile. At quickness 50, 75 and 99.
// 2. CB1's start: standing, the stick pushed full at 90° to where the body faces; time to 1 m, 5 m and 10 m, and any plant.
// 3. A pass 135° off the facing (held ball, teammate behind): facing at the press, at the release, and the release time.
// 4. A jump shot started 120° off the rim, the stick let go at once (earliest release): facing at 0.2 s and at the release.
// Only counts: nothing here is watched.
'use strict';
const { createContext } = require('../sim/context');
const OFF = process.argv.includes('--off');
const deg = r => r * 180 / Math.PI;

const JS = (quick, off) => `(() => {
  P.turnRateOn = ${off ? 0 : 1}; P.fatigueOn = 0; P.moveModel = 'real';
  ratingWrite('quick', ${quick});
  const D = window.__demo, out = {};
  const wrapd = a => Math.atan2(Math.sin(a), Math.cos(a)) * 180 / Math.PI;
  const fwd = () => { const cy = D.camYaw(); return Math.atan2(-Math.sin(cy), -Math.cos(cy)); };   // the world heading of a stick pushed up
  const place = (yaw) => { playerBody.setTranslation({ x: -6, y: playerBody.translation().y, z: 0 }, true); playerBody.setNextKinematicTranslation({ x: -6, y: playerBody.translation().y, z: 0 }); pl.vx = pl.vz = 0; pl.yaw = yaw; pl.rp = null; D.sim(30, 0, 0); pl.yaw = pl.turnYaw = yaw; pl.turnAim = null; };   // placed facing that way (no turn to get there)
  // 1. standing turns
  for (const turn of [90, 180]) {
    const want = fwd(); place(want + (turn === 180 ? Math.PI : Math.PI / 2) - 1e-3);
    const p0 = playerBody.translation(); let t10 = -1, peak = 0, y0 = pl.yaw, dist10 = 0;
    for (let i = 1; i <= 240; i++) { D.sim(1, 0, 1); const dy = Math.abs(wrapd(pl.yaw - y0)) * ${'P.hz'}; y0 = pl.yaw; if (dy > peak) peak = dy;
      if (t10 < 0 && Math.abs(wrapd(pl.yaw - want)) <= 10) { t10 = i / P.hz; const p = playerBody.translation(); dist10 = Math.hypot(p.x - p0.x, p.z - p0.z); } }
    out['stand' + turn] = { t10, peak, dist10 };
  }
  // 2. CB1's start at 90° to the facing
  { const want = fwd(); place(want + Math.PI / 2); const p0 = playerBody.translation(); const at = {}; let plant = 0, firstDir = null;
    for (let i = 1; i <= 480; i++) { D.sim(1, 0, 1, null, { sprint: true }); const p = playerBody.translation(), d = Math.hypot(p.x - p0.x, p.z - p0.z);
      if (at[10] === undefined && (pl.mvPh === 'plant' || pl.mvPh === 'brake')) plant += 1 / P.hz;
      if (firstDir === null && Math.hypot(pl.vx, pl.vz) > 1) firstDir = Math.abs(wrapd(Math.atan2(pl.vx, pl.vz) - want));
      for (const m of [1, 5, 10]) if (at[m] === undefined && d >= m) at[m] = i / P.hz; }
    out.start90 = { t1: at[1], t5: at[5], t10: at[10], plant, firstDir }; }
  return JSON.stringify(out);
})()`;

const PASS = (quick, off) => `(() => {
  P.turnRateOn = ${off ? 0 : 1}; P.fatigueOn = 0;
  ratingWrite('quick', ${quick});
  const D = window.__demo, out = {};
  const wrapd = a => Math.atan2(Math.sin(a), Math.cos(a)) * 180 / Math.PI;
  // 3. a pass to the teammate 135° off the facing
  D.mateSetOn && D.mateSetOn(true, true);
  const p = playerBody.translation(); D.placeBall && 0;
  mate.x = p.x + 5 * Math.sin(0); mate.z = p.z + 5 * Math.cos(0); mate.vx = mate.vz = 0; mate.wait = 99;
  pl.yaw = Math.PI * 135 / 180; pl.vx = pl.vz = 0;
  ballBody.setTranslation(plAnchor('hold', p, pl.yaw), true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); setState('held', 'test');
  D.sim(2, 0, 0); pl.yaw = pl.turnYaw = Math.PI * 135 / 180; pl.turnAim = null;
  const want = Math.atan2(mate.x - p.x, mate.z - p.z), yaw0 = pl.yaw; let rel = -1, relYaw = null;
  { const cy = D.camYaw(), fx = -Math.sin(cy), fz = -Math.cos(cy), rx = -fz, rz = fx, wx = Math.sin(want), wz = Math.cos(want); frameInput = { x: wx * rx + wz * rz, y: wx * fx + wz * fz, sprint: false, protect: false }; }
  D.requestPass('chest');
  for (let i = 1; i <= 120 && rel < 0; i++) { D.sim(1, 0, 0); if (!ctl.pending && rel < 0) { rel = i / P.hz; relYaw = wrapd(pl.yaw - want); } }
  out.pass135 = { off0: wrapd(yaw0 - want), release: rel, offAtRelease: relYaw };
  // 4. a jump shot started 120° off the rim, standing, held ball, meter let go at 0.45 s
  { D.sim(120, 0, 0); const p = playerBody.translation(), H = goalFor(p.x), rim = Math.atan2(H.x - p.x, H.z - p.z);
    pl.vx = pl.vz = 0; pl.yaw = pl.turnYaw = rim + Math.PI * 120 / 180; pl.turnAim = null;
    ballBody.setTranslation(plAnchor('hold', p, pl.yaw), true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); setState('held', 'test'); D.sim(2, 0, 0); pl.yaw = pl.turnYaw = rim + Math.PI * 120 / 180; pl.turnAim = null;
    frameInput = { x: 0, y: 0, sprint: false, protect: false };
    D.requestShot(null, true); let rel = -1, off = null, off20 = null; const t0 = simTime;
    for (let i = 1; i <= 240 && rel < 0; i++) { if (ctl.pending && ctl.pending.held && simTime - t0 >= 0.45) ctl.pending.held = false; D.sim(1, 0, 0); if (i === 24) off20 = wrapd(pl.yaw - rim); if (!ctl.pending) { rel = i / P.hz; off = wrapd(pl.yaw - rim); } }
    out.shot120 = { release: rel, offAtRelease: off, offAt02: off20 }; }
  return JSON.stringify(out);
})()`;

(async () => {
  const rows = [];
  for (const q of [50, 75, 99]) {
    const g = await createContext({ seed: 1, log: false, settings: { rulesMode: 'off', defOn: false, mateOn: false } });
    const o = JSON.parse(g.run(JS(q, OFF))); for (const k of ['stand90', 'stand180']) if (o[k].t10 < 0) o[k].t10 = null;
    let pass = null;
    try { const g2 = await createContext({ seed: 1, log: false, settings: { rulesMode: 'off', defOn: false, mateOn: true } }); const o2 = JSON.parse(g2.run(PASS(q, OFF))); pass = o2.pass135; o.shot = o2.shot120; } catch (e) { pass = { err: String(e.message || e).slice(0, 200) }; }
    rows.push({ q, ...o, pass });
  }
  const f = (v, n = 2) => v === undefined || v === null ? '-' : (+v).toFixed(n);
  console.log('P3 turn drill, switch turnRateOn ' + (OFF ? 'OFF' : 'ON') + ' (seed 1, 120 Hz, fatigue off, Realistic movement)\n');
  console.log('| Quickness | about-face: facing within 10° | its fastest step | 90° turn: within 10° | its fastest step | start at 90° to the facing: 1 m / 5 m / 10 m | plant or braking | first heading off the stick |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (const r of rows) console.log(`| ${r.q} | ${f(r.stand180.t10)} s | ${f(r.stand180.peak, 0)} °/s | ${f(r.stand90.t10)} s | ${f(r.stand90.peak, 0)} °/s | ${f(r.start90.t1)} / ${f(r.start90.t5)} / ${f(r.start90.t10)} s | ${f(r.start90.plant)} s | ${f(r.start90.firstDir, 0)}° |`);
  console.log('\nPass to a teammate 135° off the facing (held ball):\n');
  console.log('| Quickness | off the pass at the press | ball leaves the hands | facing off the pass then |');
  console.log('|---|---|---|---|');
  for (const r of rows) console.log(r.pass && !r.pass.err ? `| ${r.q} | ${f(r.pass.off0, 0)}° | ${f(r.pass.release)} s | ${f(r.pass.offAtRelease, 0)}° |` : `| ${r.q} | error: ${r.pass && r.pass.err} |`);
  console.log('\nJump shot started 120° off the rim (held ball, standing, the stick let go at once: the earliest release the game allows):\n');
  console.log('| Quickness | facing off the rim 0.2 s in | ball leaves the hands | facing off the rim then |');
  console.log('|---|---|---|---|');
  for (const r of rows) console.log(r.shot ? `| ${r.q} | ${f(r.shot.offAt02, 0)}° | ${f(r.shot.release)} s | ${f(r.shot.offAtRelease, 0)}° |` : `| ${r.q} | - |`);
})().catch(e => { console.error(e); process.exit(1); });
