// fatigue-case.js: M77 pass line 2 (mediator/TASKS.md), CJ's case scripted in the headless sim, measure only.
// One player with the ball on an empty full court (no defender, no teammate, no rules), driven by the stick and R2 as a pad would:
//   A  two court-length sprints in one possession (there and back), 5 s still for the next play's start, then the next play: one sprint
//   B  one court-length sprint, a 20 s rest, then the next play: one sprint (the maximum must be untouched)
//   C  the spammer: R2 held for every possession, 10 possessions (each: there and back sprinting, then 5 s still for the restart)
// Printed for each: the bar, the maximum, the top speed the bar allows (P.sprintSpeed x the speed penalty) and the top speed run.
//   node tools/fatigue-case.js [--set key=value ...]
'use strict';
const { createContext } = require('../sim/context');
const sets = {}; process.argv.forEach((x, i) => { if (x === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = isNaN(+v) ? v : +v; } });

const RUN = `(function (which) {
  defSetOn(false, true); mateSetOn(false);
  const dt = 1 / P.hz, out = [];
  const step = (x, y, sprint) => { frameInput = { x, y, sprint, protect: false }; stepPhysics(dt); };
  const stickTo = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const H0 = HOOPS[0], H1 = HOOPS[1];
  const spot = H => ({ x: H.x - H.s * 1.6, z: H.z });   // just in front of the rim, inside the baseline
  // start under hoop 0 with the ball
  const s0 = spot(H0); playerBody.setTranslation({ x: s0.x, y: PLFEET, z: s0.z }, true); pl.vx = pl.vz = pl.vy = 0;
  setState('free', 'reset'); placeBall(1.0, 1.0); { const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true); }
  for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(0, 0, false);
  fatReset('fatigue-case start');
  const F = () => CTX.att.fat, r2 = v => Math.round(v * 100) / 100;
  const sprintTo = H => { const t = spot(H); let top = 0, n = 0;
    for (; n < 900; n++) { const p = playerBody.translation(), dx = t.x - p.x, dz = t.z - p.z; if (Math.hypot(dx, dz) < 1.5) break; const s = stickTo(dx, dz); step(s[0], s[1], true); top = Math.max(top, Math.hypot(pl.vx, pl.vz)); }
    for (let i = 0; i < 60; i++) step(0, 0, false);   // stop
    return { top: r2(top), secs: r2(n * dt) }; };
  const still = secs => { for (let i = 0; i < secs * P.hz; i++) step(0, 0, false); };
  const now = (what, run) => out.push({ what, bar: r2(F().s), max: r2(F().c), cap: r2(P.sprintSpeed * fatMul(CTX.att, 'speed')), top: run ? run.top : null, secs: run ? run.secs : null, stacked: F().stacked });
  if (which === 'A') {
    now('fresh'); let r = sprintTo(H1); now('after sprint 1 (court length)', r); r = sprintTo(H0); now('after sprint 2 (back)', r);
    still(5); now('next play starts (5 s still)'); r = sprintTo(H1); now('next play: one sprint', r);
  } else if (which === 'B') {
    now('fresh'); let r = sprintTo(H1); now('after one sprint', r); still(20); now('after a 20 s rest'); r = sprintTo(H0); now('next play: one sprint', r);
  } else {
    for (let k = 1; k <= 10; k++) { const a = sprintTo(H1); const b = sprintTo(H0); out.push({ what: 'possession ' + k, top: Math.max(a.top, b.top), barLow: r2(F().minS) }); now('end of possession ' + k, a); still(5); F().minS = F().s; }
  }
  return JSON.stringify(out);
})`;

(async () => {
  for (const which of ['A', 'B', 'C']) {
    const g = await createContext({ seed: 7, settings: { ...sets } });
    const rows = JSON.parse(g.run(RUN)(which));
    console.log('\n' + { A: 'A: two court-length sprints in one possession, then the next play', B: 'B: one sprint and a rest, then the next play', C: 'C: the spammer, R2 held every possession' }[which]);
    for (const q of rows) if (q.bar !== undefined) console.log('  ' + q.what.padEnd(34) + ' bar ' + q.bar.toFixed(2) + '  maximum ' + q.max.toFixed(2) + '  top allowed ' + q.cap.toFixed(2) + ' m/s' + (q.top !== null ? '  top run ' + q.top.toFixed(2) + ' m/s in ' + q.secs + ' s' : '') + '  stacked deep drains ' + q.stacked);
  }
})().catch(e => { console.error(e); process.exit(1); });
