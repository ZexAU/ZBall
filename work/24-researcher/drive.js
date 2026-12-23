// drive.js: plays the headless copy of the game with a scripted stick, him alone, no ball, and records body and man. GAME: where the copy is.
const GAME = process.env.GAME || '/home/user/game', path = require('path');
const { Sim, NEUTRAL } = require(GAME + '/sim/sim.js');
const E = require('./ways.js');
const F = 120, DT = 1 / F, D = E.D;
// sets: tuning. plan [[second, way]], world directions as in topic 20. The stick goes over in 0.1 s
async function make(sets = {}, seed = 1) {
  const sim = await Sim.create({ seed, log: false, settings: Object.assign({ defOn: false, mateOn: false, rulesMode: 'off', manNoBall: 1 }, sets) });
  sim.run('if (P.defOn) defSetOn(false, true); if (P.mateOn) mateSetOn(false, true);'); return sim;
}
const READ = `(() => { const t = playerBody.translation(), R = CTX.att.man; return { x: t.x, y: t.y, z: t.z, vx: pl.vx, vz: pl.vz, yaw: pl.yaw, J: R && R.act ? R.J : null, off: R && R.act ? R.off : 0, lead: !!(R && R.lead), n: R && R.m ? R.m.log.length : 0, ph: pl.mvPh, places: R ? R.places : 0, st: stance.mode, last: R && R.m && R.m.log.length ? R.m.log[R.m.log.length - 1] : null }; })()`;
async function play(sets, plan, end, o = {}) {
  const sim = o.sim || await make(sets), T = [], B = [], log = []; let cur = [0, 0], from = [0, 0], k = -1, t0 = 0, seen = null, fx = 0, fz = 0;
  const rd = sim.run('(() => ' + READ + ')'), at = o.at || [0, 0];
  sim.run(`playerBody.setTranslation({ x: ${at[0]}, y: playerBody.translation().y, z: ${at[1]} }, true); playerBody.setNextKinematicTranslation({ x: ${at[0]}, y: playerBody.translation().y, z: ${at[1]} }); Object.assign(pl, { vx: 0, vz: 0, yaw: 0, rp: null }); CTX.att.man = null; `);
  for (let n = 0; n * DT <= end; n++) {
    const t = n * DT; while (k + 1 < plan.length && t >= plan[k + 1][0] - 1e-9) { k++; from = cur.slice(); t0 = plan[k][0]; }
    const to = k >= 0 ? (Array.isArray(plan[k][1]) ? plan[k][1] : D[plan[k][1]]) : cur, u = Math.min(1, (t - t0) / 0.1); cur = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u];
    const l = Math.hypot(cur[0], cur[1]), s = l > 1e-9 ? sim.stick(cur[0], cur[1]) : { x: 0, y: 0 };
    sim.api.step({ ...NEUTRAL, x: s.x * l, y: s.y * l, ...(o.more ? o.more(t) : {}) }); const r = rd(); if (r.last && r.last !== seen) { seen = r.last; log.push(Object.assign({}, seen, { t })); }
    if (o.fold && (Math.abs(r.x) > 9 || Math.abs(r.z) > 4)) { fx += r.x; fz += r.z; sim.run(`{ const X = ${r.x}, Z = ${r.z}, t = playerBody.translation(), q = { x: t.x - X, y: t.y, z: t.z - Z }; playerBody.setTranslation(q, true); playerBody.setNextKinematicTranslation(q); const R = CTX.att.man; if (R && R.m) { const k = manK(P.plHeight); R.m.x -= X / k; R.m.z -= Z / k; for (const f of R.m.foot) { f.x -= X / k; f.z -= Z / k; } R.J = R.Jp = null; } }`); }   // back to the middle, man and body together: no wall ends the run
    B.push({ x: r.x, z: r.z, y: r.y, vx: r.vx, vz: r.vz, yaw: r.yaw, off: r.off, lead: r.lead, ph: r.ph, sx: cur[0], sz: cur[1], places: r.places }); T.push(r.J);
  }
  return { T, B, log, sim };
}
module.exports = { make, play, E, F, DT, D, GAME };
if (require.main === module) (async () => { const sets = {}; for (const kv of (process.argv[2] || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); sets[k] = +v; }
  const r = await play(sets, JSON.parse(process.argv[3]), +process.argv[4]); for (let i = 0; i < r.B.length; i += 12) { const b = r.B[i], J = r.T[i]; console.log((i / F).toFixed(1), 'x', b.x.toFixed(2), 'z', b.z.toFixed(2), 'v', Math.hypot(b.vx, b.vz).toFixed(2), 'yaw', (b.yaw * 57.3).toFixed(0), b.ph, b.lead ? 'LEAD' : '', 'off', b.off.toFixed(2), J ? 'hips ' + J.pelvis.y.toFixed(2) : '-'); } console.log(r.log.length, 'changes'); })();
