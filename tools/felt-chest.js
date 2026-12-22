// felt-chest.js: round 3, job 6 part b, the second staged case. "giannis' special is through the chest, slow step then up ... the
// athleticism and strength required" (CJ, 22 Dec). A man drives at the ring for a layup or a dunk; a defender stands set on the line, on his two
// gather steps. Printed: how fast he is before and after the steps, and how far the defender is pushed, by the driver's strength.
//   node tools/felt-chest.js [--set key=value,...]
'use strict';
const { createContext } = require('../sim/context');
const i = process.argv.indexOf('--set'), SETS = {}; if (i > 0) for (const kv of process.argv[i + 1].split(',')) { const [k, v] = kv.split('='); SETS[k] = isNaN(+v) ? v : +v; }
const RUN = c => `(function () {
  const c = ${JSON.stringify(c)}, dt = 1 / P.hz; mateSetOn(false); defSetOn(true, true); P.rateStrength = c.str; P.plWeight = c.kg; P.defStrength = 75; P.defWeight = 100; P.defJumps = 'never'; P.defLunge = 0; P.defPokeReach = 0; P.dunkBlock = 0;
  const H = HOOPS[0], put = (b, x, y, z) => { b.setTranslation({ x, y, z }, true); b.setNextKinematicTranslation({ x, y, z }); }, S = 9, px = H.x - H.s * S, still = { x: 0, y: 0, m: 0, jump: false, rs: { x: 0, y: 0, m: 0 } };
  const step = (x, y, sprint, e) => { def.input = still; frameInput = { x, y, sprint, protect: false }; if (e) Object.assign(handleInput, e); stepPhysics(dt); };
  put(defBody, -H.x, FEET, -6); put(playerBody, px, PLFEET, H.z); pl.vx = pl.vz = pl.vy = 0; setState('free', 'stage'); placeBall(1, 1); ballBody.setTranslation({ x: px, y: 1, z: H.z }, true);
  for (let k = 0; k < 240 && ctl.state === 'free'; k++) step(0, 0, false);
  const s = botStick(H.s, 0), R = {}; let on = false, x0 = 0, hit = 0;
  for (let k = 0; k < 900; k++) { const p = playerBody.translation(), d = Math.abs(H.x - p.x);
    if (!on && c.man && d < 5.5) { put(defBody, H.x - H.s * c.at, FEET, H.z + 0.12); def.vx = def.vz = 0; def.yaw = Math.atan2(-H.s, 0); x0 = H.x - H.s * c.at; }
    const press = !on && (c.kind === 'dunk' ? d < 5.2 : d < 4.2) && finishFor() === c.kind; if (press) stickShot.held = true; step(s.x, s.y, c.kind === 'dunk', press ? { stickShot: true } : null); if (press) stickShot.held = false;
    if (pl.finGather && !on) { on = true; R.vin = Math.hypot(pl.vx, pl.vz); R.dur = pl.finGather.dur; R.din = d; }
    if (on) { const q = playerBody.translation(); if (Object.values(contact.pairs).some(z => z.on)) hit++; const v = Math.abs(q.x - p.x) / dt; if (pl.finGather) R.vlast = Math.hypot(pl.vx, pl.vz); if (ctl.pending || (!pl.finGather && ctl.state !== 'held')) { R.kind = ctl.pending ? ctl.pending.finish || 'jump shot' : 'lost'; R.dout = Math.abs(H.x - q.x); R.push = c.man ? Math.hypot(defBody.translation().x - x0, defBody.translation().z - H.z - 0.12) : 0; break; } } }
  R.hit = hit * dt; return JSON.stringify(R);
})()`;
(async () => {
  console.log('| Finish | Driver | Man on the line | Speed into the steps | Speed at the jump | Steps, s | Ground covered, m | In contact, s | Man pushed, m | Then |\n|---|---|---|---:|---:|---:|---:|---:|---:|---|');
  for (const kind of ['layup', 'dunk']) for (const c of [{ str: 75, kg: 95 }, { str: 25, kg: 80, man: 1 }, { str: 75, kg: 95, man: 1 }, { str: 99, kg: 120, man: 1 }]) {
    const g = await createContext({ seed: 1, log: true, settings: { ...SETS } }), r = JSON.parse(g.run(RUN({ kind, at: 2.6, ...c }))), f = (x, n = 2) => x === undefined ? '' : x.toFixed(n);
    console.log('| ' + [kind, 'strength ' + c.str + ', ' + c.kg + ' kg', c.man ? 'set' : 'nobody', f(r.vin), f(r.vlast), f(r.dur), f(r.din - r.dout), f(r.hit), f(r.push), r.kind].join(' | ') + ' |');
  }
})().catch(e => { console.error(e); process.exit(1); });
