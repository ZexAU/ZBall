// felt-rebound.js: round 3, job 6 part c, the staged case. "if you're coming in at pace, you'll jump, get the rebound, then fly metres
// past the base line" (CJ, 22 Dec). One man alone with a scripted pad: the ball comes off the ring and hangs near it, he runs in at it from
// the court and presses Cross on the way. Printed: his speed before the jump and in the air, how high he gets, whether he gets the
// ball and how high, and how far past the base line (+) his body is when he lands and when he has stopped.
//   node tools/felt-rebound.js [--set key=value,...] [--who you|def] [--lead s,s]
'use strict';
const { createContext } = require('../sim/context');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const SETS = {}; for (const kv of arg('--set', '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); SETS[k] = isNaN(+v) ? v : +v; }
const RUN = c => `(function () {
  const c = ${JSON.stringify(c)}; defSetOn(false, true); mateSetOn(false);
  const pad = (o, more) => Object.assign({ x: o.x, y: o.y, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, more), rest = { x: 0, y: 0 };
  const step = p => window.__demo.control(1, p), H = HOOPS[0], out = -H.s, tj = P.jumpSpeed / P.gravity;
  const ball = { x: H.x + out * c.bx, z: H.z + c.bz };
  playerBody.setTranslation({ x: ball.x + out * 9, y: PLFEET, z: ball.z }, true); pl.vx = pl.vz = pl.vy = 0; pl.yaw = Math.atan2(-out, 0);
  if (ctl.state !== 'free') setState('free', 'staged'); ctl.cooldown = 99; ballBody.setTranslation({ x: -H.x, y: 0.2, z: 6 }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  const s = botStick(-out, 0), k = c.run === 'jog' ? 0.6 : c.run === 'stand' ? 0 : 1, go = { x: s.x * k, y: s.y * k }, more = { sprint: c.run === 'sprint' };
  if (c.run === 'stand') playerBody.setTranslation({ x: ball.x + out * 0.6, y: PLFEET, z: ball.z }, true);
  const x = () => (playerBody.translation().x - H.x) * -out, base = Math.abs(rules.on ? 14 : 14) - Math.abs(H.x);   // x: past the ring, toward the base line
  for (let i = 0; i < 600; i++) { if (c.run === 'stand' ? i > 30 : Math.hypot(playerBody.translation().x - ball.x) <= c.lead) break; step(pad(go, more)); }
  // the ball: coming down through c.by where he would meet it at the top of his jump
  ctl.cooldown = 0; const T = tj, vy = 0.5 * P.gravity * T; ballBody.setGravityScale(1, true);
  ballBody.setTranslation({ x: ball.x, y: c.by - 0.0, z: ball.z }, true); ballBody.setLinvel({ x: 0, y: vy, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  const v0 = Math.hypot(pl.vx, pl.vz), R = { v0 };
  step(pad(go, { ...more, jump: true })); R.v1 = Math.hypot(pl.vx, pl.vz); R.up = 0;
  let i = 0; for (; i < 240 && (i < 3 || !pl.grounded); i++) { const held = ctl.state === 'held'; step(pad(held ? rest : go, held ? {} : more)); if (R.got === undefined && ctl.state === 'held') { R.got = ballBody.translation().y; R.gotAt = x(); } R.up = Math.max(R.up, playerBody.translation().y - PLFEET); }
  R.land = x(); R.vland = Math.hypot(pl.vx, pl.vz); for (let n = 0; n < 240 && Math.hypot(pl.vx, pl.vz) > 0.05; n++) step(pad(rest)); R.stop = x(); R.air = i / P.hz; R.H = Math.abs(H.x);
  return JSON.stringify(R);
})()`;
module.exports = { RUN };
if (require.main === module) (async () => {
  console.log('| He comes in | Ball | Speed in, m/s | Speed in the air | Jump, m | Ball got at, m | Lands past the ring, m | Stops past the ring, m |\n|---|---|---:|---:|---:|---:|---:|---:|');
  for (const run of ['stand', 'jog', 'run', 'sprint']) for (const [bx, name] of [[1.2, '1.2 m in front of the ring'], [0, 'over the ring']]) {
    const g = await createContext({ seed: 1, log: true, settings: SETS });
    const r = JSON.parse(g.run(RUN({ run, bx, bz: +arg("--bz", 1.6), by: 2.9, lead: { stand: 0, jog: 1, run: 1.6, sprint: 2.4 }[run] })));
    const f = (v, n = 2) => v === undefined ? 'no' : v.toFixed(n);
    console.log('| ' + [run, name, f(r.v0, 1), f(r.v1, 1), f(r.up), f(r.got), f(r.land), f(r.stop)].join(' | ') + ' |' + (process.argv.includes('--log') ? '\n' + g.run("__log.lines().filter(l=>/REACH|PLAYER/.test(l)).slice(-8).join('\\n')") : ''));
    if (run === 'stand' && bx === 1.2) console.error('ring at', r.H);
  }
})().catch(e => { console.error(e); process.exit(1); });
