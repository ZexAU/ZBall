// dunk-sweep.js: how often each player build gets a CLEAN dunk (hand over the rim with dunkClear to spare) and how
// often open dunks go in, over a grid of approaches: trigger distance, angle to the rim and run-up (sprinting in from
// 1.4 to 2.6 m, or a standing take-off from 0.6 to 1.5 m). No defender. Prints one row per build. Headless (the sim/ context), deterministic.
//
//   node tools/dunk-sweep.js                 every build
//   node tools/dunk-sweep.js --set key=value tuning overrides (repeatable), e.g. --set dunkStandoff=0.45
'use strict';
const { createContext } = require('../sim/context');
const BUILDS = ['balanced', 'shooter', 'slasher', 'big', 'unicorn'];
const sets = {}; process.argv.forEach((a, i) => { if (a === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = isNaN(+v) ? v : +v; } });

const RUN = `(function (build, sets) {
  Object.assign(P, PLAYER_PRESETS[build], sets); setQuick(P.accel); applyPlayerSize(); defSetOn(false, true); mateSetOn(false);
  const Hf = HOOPS[0], out = [];
  const stickTo = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const step = (x, y, sprint, edges) => { frameInput = { x, y, sprint, protect: false }; if (edges) Object.assign(handleInput, edges); stepPhysics(1 / P.hz); };
  for (const run of [true, false]) for (const at of run ? [1.4, 1.8, 2.2, 2.6] : [0.6, 0.9, 1.2, 1.5]) for (const ang of [-60, -30, 0, 30, 60]) {
    const a = ang * Math.PI / 180, ox = -Hf.s * Math.cos(a), oz = Math.sin(a), start = run ? at + 4 : at;
    playerBody.setTranslation({ x: Hf.x + ox * start, y: PLFEET, z: Hf.z + oz * start }, true); pl.vx = pl.vz = pl.vy = 0;
    setState('free', 'reset'); placeBall(1.0, 1.0); const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true);
    for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(0, 0, false);
    if (ctl.state === 'free') continue;
    let plan = null, res = null, trig = false;
    for (let i = 0; i < 900; i++) {
      const p = playerBody.translation(), d = Math.hypot(Hf.x - p.x, Hf.z - p.z), s2 = stickTo(Hf.x - p.x, Hf.z - p.z);
      // the gather comes first: the finish starts (finGather) and the plan exists once it ends at the take-off
      if (trig && !plan) { if (ctl.pending && ctl.pending.finish) { plan = ctl.pending.plan; if (ctl.pending.finish !== 'dunk') { plan = null; break; } } else if (!pl.finGather) break; }
      if (!trig && !plan && d - finishGatherTravel(approach()) < at + 0.02 && pl.grounded && ctl.state !== 'free') {
        stickShot.held = true; step(s2[0], s2[1], true, { stickShot: true }); stickShot.held = false; trig = true; continue;
      }
      step(trig || plan ? 0 : run ? s2[0] : 0, trig || plan ? 0 : run ? s2[1] : 0, true);
      if (!run && !trig && !plan && i > 5) { stickShot.held = true; step(s2[0] * 0.3, s2[1] * 0.3, true, { stickShot: true }); stickShot.held = false; trig = true; }
      if (plan && ctl.state === 'free' && pl.grounded) break;
    }
    if (!plan) continue;
    const m = window.__log.lines().slice(-40).reverse().find(l => /Dunk chance/.test(l));
    out.push({ run, at, ang, short: plan.short, made: !!m && / MAKE/.test(m) });
  }
  return JSON.stringify(out);
})`;

(async () => {
  console.log('Build        Dunks  Clean   Open makes   Short (cm, median / worst)   Running clean   Standing clean');
  for (const b of BUILDS) {
    const g = await createContext({ seed: 7, settings: {} });
    const rows = JSON.parse(g.run(RUN)(b, sets));
    const pc = (a, f) => a.length ? (100 * a.filter(f).length / a.length).toFixed(0) + '%' : '-';
    const sh = rows.map(r => r.short).sort((x, y) => x - y), med = sh[Math.floor(sh.length / 2)], worst = sh[sh.length - 1];
    console.log(b.padEnd(12) + String(rows.length).padStart(5) + pc(rows, r => r.short <= 0).padStart(7) + pc(rows, r => r.made).padStart(13) +
      ((med * 100).toFixed(0) + ' / ' + (worst * 100).toFixed(0)).padStart(29) + pc(rows.filter(r => r.run), r => r.short <= 0).padStart(16) + pc(rows.filter(r => !r.run), r => r.short <= 0).padStart(17));
  }
})();
