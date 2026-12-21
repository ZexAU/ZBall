// p6-shot-wait.js: P6 (F1), the staged case for the switch shotNoWait. One player alone on the court, the ball in his hands
// (held, then dribbling), 6 m out in front of the rim. The right stick goes up and stays up to the green's centre, then lets go, as a pad would.
// Printed, in ms after the tilt: when the shot starts (the game takes the shot), when the meter shows, when the body leaves the
// floor, when the ball leaves the hand (and how high: the body now jumps earlier against the release), and the meter's grade,
// which must be the same with the switch on and off.
//   node tools/p6-shot-wait.js            (both: shotNoWait 0, then 1)
'use strict';
const { createContext } = require('../sim/context');
const RUN = (noWait, dribble) => `(function () {
  P.shotNoWait = ${noWait}; defSetOn(false, true); mateSetOn(false);
  const dt = 1 / P.hz, ms = () => Math.round((simTime - t0) * 1000);
  const pad = rs => ({ x: 0, y: 0, sprint: false, protect: false, rs });
  const H = HOOPS[0]; playerBody.setTranslation({ x: H.x - H.s * 6, y: PLFEET, z: H.z }, true); pl.vx = pl.vz = pl.vy = 0;
  setState('free', 'reset'); placeBall(1.0, 1.0); { const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true); }
  for (let i = 0; i < 240 && ctl.state === 'free'; i++) window.__demo.control(1, pad({ x: 0, y: 0, m: 0 }));
  ${dribble ? "for (let i = 0; i < 40; i++) window.__demo.control(1, Object.assign(pad({ x: 0, y: 0, m: 0 }), { x: 0.6, y: 0 })); for (let i = 0; i < 90; i++) window.__demo.control(1, pad({ x: 0, y: 0, m: 0 }));" : "for (let i = 0; i < 30; i++) window.__demo.control(1, pad({ x: 0, y: 0, m: 0 }));"}
  const st0 = ctl.state, t0 = simTime, R = {}, RR = shooterRelease(pl), hold = RR.fill * RR.at; R.hold = Math.round(hold * 1000);
  let grade = null; const L0 = __log.lines().length;
  for (let i = 0; i < Math.round(hold * P.hz); i++) { window.__demo.control(1, pad({ x: 0, y: 1, m: 1 }));
    if (R.start == null && ctl.pending && ctl.pending.kind === 'shot') R.start = ms();
    if (R.meter == null && ctl.pending && ctl.pending.meter !== undefined) R.meter = ms();
    if (R.air == null && !pl.grounded) R.air = ms(); }
  for (let i = 0; i < 1.2 * P.hz; i++) { window.__demo.control(1, pad({ x: 0, y: 0, m: 0 }));
    if (R.release == null && ctl.state === 'free') { R.release = ms(); R.relY = ballBody.translation().y.toFixed(2); R.feet = (playerBody.translation().y - PLFEET).toFixed(2); } if (R.air == null && !pl.grounded) R.air = ms(); }
  for (const l of __log.lines().slice(L0)) { const m = /Meter .* at (\\d+)% \\(([\\d.]+) s\\).*?: (\\w+)/.exec(l); if (m && grade == null) grade = m[1] + '% at ' + m[2] + ' s, ' + m[3]; }
  return JSON.stringify({ state: st0, ...R, grade });
})()`;
(async () => {
  console.log('Right stick up at 0 ms, held to the green centre, then let go. Times in ms after the tilt.');
  console.log('state    shotNoWait  hold  shot starts  meter shows  leaves floor  ball leaves hand  ball height  body up  grade');
  for (const dribble of [false, true]) for (const nw of [0, 1]) {
    const g = await createContext({ seed: 1, log: true, settings: {} });
    const r = JSON.parse(g.run(RUN(nw, dribble)));
    console.log([r.state.padEnd(8), String(nw).padEnd(11), String(r.hold).padEnd(5), String(r.start).padEnd(12), String(r.meter).padEnd(12), String(r.air).padEnd(13), String(r.release).padEnd(17), (r.relY + ' m').padEnd(12), (r.feet + ' m').padEnd(8), r.grade].join(' '));
  }
})().catch(e => { console.error(e); process.exit(1); });
