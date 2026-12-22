// felt-shot.js: round 3, job 6 part a, the staged case. "jump in a direction, hold the stick to shoot, green it, it'll fall short almost
// every time" (CJ, 22 Dec). One man alone, a real pad script: he runs one way at a jog or a sprint, then either
//   run   tilts the right stick out of the run (the shot does its own hop), or
//   jump  presses Cross, and tilts the right stick some ms after he has left the floor (the shot starts in the air),
// and lets go at the green's centre plus an offset. Printed: what the game called the start (gathered or moving), his drift at the
// release, how high his feet are, and where the ball would come down at ring height with no ring or board: + long, - short,
// and to the side, in cm from the ring's centre. Then whether it went in.
//   node tools/felt-shot.js [--set key=value,...] [--off ms,ms] [--rating n]
'use strict';
const { createContext } = require('../sim/context');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const SETS = {}; for (const kv of arg('--set', '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); SETS[k] = isNaN(+v) ? v : +v; }
const OFFS = arg('--off', '0').split(',').map(Number), RATING = +arg('--rating', 75);
const RUN = c => `(function () {
  const c = ${JSON.stringify(c)}; defSetOn(false, true); mateSetOn(false); P.rateClose = P.rateMid = P.rateThree = ${RATING};
  const pad = (o, rs, more) => Object.assign({ x: o.x, y: o.y, sprint: false, protect: false, rs: rs ? { x: 0, y: 1, m: 1 } : { x: 0, y: 0, m: 0 } }, more), rest = { x: 0, y: 0 };
  const step = p => window.__demo.control(1, p), H = HOOPS[0], out = -H.s;           // out: from the ring to the court along x
  // the run: dir is the way he goes against the ring: toward, away, side. He starts so that the shot is let go about c.d m out
  const u = { toward: { x: -out, z: 0 }, away: { x: out, z: 0 }, side: { x: 0, z: 1 }, still: { x: 0, z: 0 } }[c.dir], back = c.dir === 'still' ? 0 : c.run;
  const x0 = H.x + out * c.d - u.x * back, z0 = H.z - u.z * back;
  playerBody.setTranslation({ x: x0, y: PLFEET, z: z0 }, true); pl.vx = pl.vz = pl.vy = 0; pl.yaw = Math.atan2(-out, 0);
  setState('free', 'reset'); ctl.cooldown = 0; ballBody.setTranslation({ x: x0, y: 1.0, z: z0 }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(pad(rest));
  for (let i = 0; i < 40; i++) step(pad(rest));
  const s = c.dir === 'still' ? rest : botStick(u.x, u.z), k = c.sprint ? 1 : 0.6, go = { x: s.x * k, y: s.y * k }, more = { sprint: !!c.sprint };
  for (let i = 0, a = playerBody.translation().x, b = playerBody.translation().z; i < 600 && c.dir !== 'still'; i++) { const p = playerBody.translation(); if (Math.hypot(p.x - x0, p.z - z0) >= back) break; step(pad(go, false, more)); }
  const R = { run: Math.hypot(pl.vx, pl.vz) };
  if (c.how === 'jump') { step(pad(go, false, Object.assign({ jump: true }, more))); for (let i = 0; i < Math.round(c.wait / 1000 * P.hz); i++) step(pad(go, false, more)); }
  const t0 = simTime, m0 = score.makes; let rel = null;
  const RR = shooterRelease(pl), hold = RR.fill * RR.at + c.off / 1000;
  for (let i = 0; i < 400; i++) {
    const down = simTime - t0 < hold - 1e-6;
    if (ctl.pending && ctl.pending.kind === 'shot') { R.gather = ctl.pending.gather; R.finish = ctl.pending.finish; }
    if (pl.finGather) R.finish = pl.finGather.kind;
    const pv = { vx: pl.vx, vz: pl.vz, up: playerBody.translation().y - PLFEET, g: pl.grounded, vy: pl.vy };
    step(pad(go, down, more));
    if (ctl.state === 'free') { rel = pv; break; }
  }
  if (!rel) return JSON.stringify({ ...R, none: ctl.state });
  const L = ctl.lastRelease, v = { ...L.v }, b0 = { x: L.x, z: L.z }, from = track ? track.from : null;
  // the flight on its own: the solver's own steps (shotVelocity), down to the ring's height
  const D0 = Math.hypot(H.x - L.x, H.z - L.z), ux = (H.x - L.x) / D0, uz = (H.z - L.z) / D0, vh = Math.hypot(v.x, v.z), wx = -(v.z / vh) * P.shotSpin, wz = (v.x / vh) * P.shotSpin;
  let q = { x: L.x, y: from && from.y !== undefined ? from.y : plAnchor('shoot', playerBody.translation(), pl.yaw).y, z: L.z }, dt = 1 / 240, m = P.ballMass; R.y = q.y;
  for (let i = 0; i < 1200; i++) { const sp = Math.hypot(v.x, v.y, v.z), kk = -P.airDrag * sp / m, mg = P.magnus / m;
    const ax = kk * v.x + mg * (0 * v.z - wz * v.y), ay = -P.gravity + kk * v.y + mg * (wz * v.x - wx * v.z), az = kk * v.z + mg * (wx * v.y - 0 * v.x);
    v.x += ax * dt; v.y += ay * dt; v.z += az * dt; q.x += v.x * dt; q.y += v.y * dt; q.z += v.z * dt; if (v.y < 0 && q.y <= H.y) break; }
  R.long = ((q.x - H.x) * ux + (q.z - H.z) * uz) * 100; R.aside = Math.abs(-(q.x - H.x) * uz + (q.z - H.z) * ux) * 100;
  R.drift = Math.hypot(rel.vx, rel.vz); R.up = rel.up; R.ground = rel.g; R.falling = rel.vy < 0; R.dist = D0;
  const lines = __log.lines(); for (const l of lines) { const mm = /Meter .*?: (GREEN|EARLY|LATE)/.exec(l); if (mm) R.grade = mm[1]; }
  for (let n = 0; track && n < 900; n++) step(pad(rest)); R.made = score.makes > m0;
  return JSON.stringify(R);
})()`;
(async () => {
  const rows = [], cases = [{ dir: 'still', how: 'run', d: 7 }];
  for (const dir of ['toward', 'away', 'side']) for (const sprint of [0, 1]) for (const [how, wait] of [['run', 0], ['jump', 30], ['jump', 100], ['jump', 200]]) cases.push({ dir, sprint, how, wait, d: dir === 'toward' ? 7.5 : 6 });
  console.log('| He runs | Shot | Off green, ms | Game calls it | Run, m/s | Drift at release | Feet up, m | Meter | Long (+) or short (-), cm | Aside, cm | In |\n|---|---|---:|---|---:|---:|---:|---|---:|---:|---|');
  for (const c of cases) for (const off of OFFS) {
    const g = await createContext({ seed: 1, log: true, settings: SETS });
    const r = JSON.parse(g.run(RUN({ run: c.sprint ? 5 : 3, wait: 0, ...c, off })));
    const f = (x, n = 2) => x === undefined || x === null ? '' : x.toFixed(n);
    console.log('| ' + [c.dir + (c.dir === 'still' ? '' : c.sprint ? ', sprint' : ', jog'), c.how === 'run' ? 'off the floor' : 'Cross, stick ' + c.wait + ' ms later', off, r.none ? 'no shot: ' + r.none : (r.finish || r.gather) + (r.ground ? ', back on the floor' : r.falling ? ', on the way down' : ''), f(r.run, 1), f(r.drift), f(r.up), r.grade || '', f(r.long, 0), f(r.aside, 0), r.made ? 'in' : 'miss'].join(' | ') + ' |');
  }
})().catch(e => { console.error(e); process.exit(1); });
