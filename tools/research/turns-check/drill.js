// drill.js (CB1 check): the game's own numbers for a start from standing, a 10 m sprint, a 505 (180-degree turn at a sprint)
// and the plant, measured in the headless game (sim/sim.js), no defender, no ball in hand.
// usage: node drill.js [gameDir] -> one JSON line per (movement model, quickness rating)
// 505 as in Dos'Santos 2018: timed from the 10 m mark out, 5 m on to the turn line, back through the 10 m mark.
// Here the turn starts when the hips (body centre) cross 15 m; real 505s have the foot reach the line, so ours is a little generous.
const G = process.argv[2] || 'C:/Games/Claude/ZBallSwarm2/work/CB1/game';
const { Sim, NEUTRAL } = require(G + '/sim/sim.js');
async function one(quick, model) {
  const s = await Sim.create({ seed: 1, settings: { defOn: false } });
  s.run(`P.moveModel='${model}'; ratingWrite('quick', ${quick}); ballBody.setTranslation({x:-10,y:0.2,z:-6},true); ballBody.setLinvel({x:0,y:0,z:0},true);`);
  let pad = NEUTRAL;
  s.setController('you', { input: () => pad });
  s.step(60);
  const st = () => s.state().you, x0 = st().x, dt = s.dt, tGo = s.time;
  const fwd = s.stick(1, 0), back = s.stick(-1, 0);
  let mode = 'out', out = { model, quick }, tGate1 = null, tRev = null, plant = 0, brake = 0, vmax = 0;
  pad = { ...NEUTRAL, x: fwd.x, y: fwd.y, sprint: true };
  for (let i = 0; i < 120 * 10; i++) {
    s.step(1);
    const y = st(), d = y.x - x0, v = Math.hypot(y.vx, y.vz), tt = s.time - tGo;
    vmax = Math.max(vmax, v);
    if (mode === 'out') {
      for (const m of [0.05, 0.5, 1, 2.5, 5, 10]) if (out['t' + m + 'm'] === undefined && d >= m) out['t' + m + 'm'] = +tt.toFixed(3);
      if (out.tTo2ms === undefined && v >= 2) out.tTo2ms = +tt.toFixed(3);
      if (out.tTo4ms === undefined && v >= 4) out.tTo4ms = +tt.toFixed(3);
      if (tGate1 === null && d >= 10) tGate1 = tt;
      if (d >= 15) { mode = 'back'; tRev = tt; out.vAtTurn = +v.toFixed(2); pad = { ...NEUTRAL, x: back.x, y: back.y, sprint: true }; }
    } else {
      const ph = s.run('pl.mvPh||""'); if (ph === 'plant') plant += dt; if (ph === 'brake') brake += dt;
      if (out.tStopped === undefined && y.vx <= 0.05) out.tStopped = +(tt - tRev).toFixed(3);
      if (out.back4 === undefined && -y.vx >= 4) out.back4 = +(tt - tRev).toFixed(3);
      if (d <= 10) { out.t505 = +(tt - tGate1).toFixed(3); break; }
    }
  }
  out.vmax = +vmax.toFixed(2); out.brake = +brake.toFixed(3); out.plant = +plant.toFixed(3);
  out.codDeficit = out.t505 !== undefined ? +(out.t505 - out.t10m).toFixed(3) : null;
  out.moveLog = s.logText().split('\n').filter(l => /MOVE/.test(l)).slice(0, 4).map(l => l.replace(/\s+/g, ' ').trim());
  return out;
}
(async () => { for (const model of ['real', 'arcade']) for (const q of [50, 75, 99]) console.log(JSON.stringify(await one(q, model))); })();
