// slide.js (CB1 check): the defender's slide in the headless game. Half-court rules, home holds the ball and stands still;
// the away defender is driven by a pad (a controller that defends): first still, then a full sideways stick (perpendicular to
// the line to the handler), with L2 (the defensive stance) or without. Prints the sideways speed over time, top speed,
// time from the stick push to 0.5 m and 1 m of travel, and the defender's ratings. usage: node slide.js [gameDir]
const G = process.argv[2] || 'C:/Games/Claude/ZBallSwarm2/work/CB1/game';
const { Sim, NEUTRAL } = require(G + '/sim/sim.js');
async function one(l2, perim, model, dur) {
  const s = await Sim.create({ seed: 1, settings: { defOn: true, foulsOn: false } });
  s.run(`window.__demo.defSetOn(true,true); P.moveModel='${model}'; P.rulesMode='half'; P.gameMinutes=4; P.defPerim=${perim}; rulesStart();`);
  let dpad = NEUTRAL;
  s.setController('home', { input: () => NEUTRAL });
  s.setController('away', { defends: true, input: (sim, role) => role === 'defence' ? dpad : NEUTRAL });
  s.step(120 * 4);
  const st0 = s.state(), you = st0.you, d0 = st0.def;
  const info = JSON.parse(s.run(`JSON.stringify({ball:ctl.state, onBall:rules.on?roles.pl:null, defTop: typeof ownTop==='function'&&CTX.dfn?ownTop(CTX.dfn):null, defRate: realRateDef(), defAccel:P.defAccel, defSide:P.defSide, stanceOn:!!def.stanceOn, stance:def.stance})`));
  // sideways: perpendicular to defender->handler, in world terms, then to the stick
  const lx = you.x - d0.x, lz = you.z - d0.z, L = Math.hypot(lx, lz), px = -lz / L, pz = lx / L;
  const sk = s.stick(px, pz);
  dpad = { ...NEUTRAL, x: sk.x, y: sk.y, protect: l2 };
  const t0 = s.time, rows = []; let vmax = 0, t05 = null, t1 = null, t2 = null, tv90 = null;
  const sp = [];
  for (let i = 0; i < 120 * dur; i++) {
    s.step(1);
    const d = s.state().def, vx = s.run('def.vx'), vz = s.run('def.vz'), side = vx * px + vz * pz, tr = (d.x - d0.x) * px + (d.z - d0.z) * pz, t = s.time - t0;
    sp.push([t, side, tr]); vmax = Math.max(vmax, side);
    if (t05 === null && tr >= 0.5) t05 = t; if (t1 === null && tr >= 1) t1 = t; if (t2 === null && tr >= 2) t2 = t;
  }
  for (const [t, v] of sp) if (tv90 === null && v >= 0.9 * vmax) tv90 = t;
  const after = JSON.parse(s.run(`JSON.stringify({stanceOn:!!def.stanceOn, stance:def.stance, cap:def.cap, ball:ctl.state})`));
  const f = x => x === null ? null : +x.toFixed(3);
  return { model, l2, perim, startDist: +L.toFixed(2), info, after, vmaxSide: f(vmax), tTo90pct: f(tv90), t05m: f(t05), t1m: f(t1), t2m: f(t2),
    trace: sp.filter((_, i) => i % 12 === 11).map(([t, v]) => t.toFixed(2) + ':' + v.toFixed(2)).join(' ') };
}
(async () => { for (const model of ['real', 'arcade']) for (const [l2, perim] of [[true, 50], [false, 50], [true, 99], [true, 0]]) console.log(JSON.stringify(await one(l2, perim, model, 1.2))); })();
